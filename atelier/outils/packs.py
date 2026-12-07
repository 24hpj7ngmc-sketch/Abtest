#!/usr/bin/env python3
# (socle des packs, master prod 7) Fabrique le dossier packs/ à la racine du dépôt depuis les deux packs gratuits clonés à côté :
#   python3 outils/packs.py <medieval-village-megakit/glTF> <ultimate-stylized-nature/sources> [../packs]
# Sources : https://github.com/J-Ponzo/gltf-medieval-village-megakit (glTF, CC0)
#           https://github.com/walterpalladino/godot-quaternius-ultimate-stylized-nature (FBX + textures de Quaternius)
# packs/kit/ : les pièces du Medieval Village MegaKit dont se sert le Marchand (kit.js) : un .glb chacune (couleur de base seulement) + leurs textures en JPEG 1024 px
# packs/nat/ : les modèles d'Ultimate Stylized Nature de la forêt (packs.js) : un .glb chacun (fbx2glb.py, sommets indexés) + textures 512 px (PNG avec transparence : feuillages, fleurs ; JPEG sinon)
# Les .glb référencent leurs textures par leur nom (même dossier) : une texture sert à plusieurs modèles, chargée une fois.
import sys, os, json, struct, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fbx2glb import convert, ecrire_glb
from PIL import Image

KIT = ['Wall_UnevenBrick_Door_Round', 'Wall_UnevenBrick_Window_Wide_Round', 'Wall_UnevenBrick_Window_Thin_Round', 'Wall_UnevenBrick_Straight',
       'Wall_Plaster_WoodGrid', 'Wall_Plaster_Window_Wide_Round', 'Wall_Plaster_Window_Thin_Round', 'Wall_Plaster_Straight',
       'Corner_Exterior_Brick', 'Corner_Exterior_Wood', 'Roof_RoundTiles_8x14', 'Roof_Front_Brick8', 'Roof_Tower_RoundTiles',
       'Floor_WoodDark', 'Floor_UnevenBrick', 'Balcony_Cross_Straight', 'Prop_Support', 'Prop_Chimney', 'Prop_Wagon', 'Prop_Crate', 'Prop_Vine1',
       'Window_Wide_Round1', 'Window_Thin_Round1', 'Door_2_Round']
NAT = ['NormalTree_1', 'NormalTree_2', 'NormalTree_3', 'NormalTree_4', 'BirchTree_1', 'BirchTree_2', 'BirchTree_3', 'PineTree_1', 'PineTree_2', 'PineTree_3',
       'Rock_1', 'Rock_2', 'Rock_3', 'Rock_4', 'Rock_5', 'Bush', 'Bush_Flowers', 'Bush_Large', 'Bush_Small',
       'Flower_1_Clump', 'Flower_2_Clump', 'Flower_3_Clump', 'Flower_4_Clump', 'Plant_Flowers', 'Plant_1', 'Grass_Large', 'Grass_Small']


def tex_jpg(src, dst, px):
    im = Image.open(src).convert('RGB')
    if im.size[0] > px:
        im = im.resize((px, px), Image.LANCZOS)
    im.save(dst, 'JPEG', quality=82, optimize=True, progressive=False)


def tex_png(src, dst, px):
    im = Image.open(src).convert('RGBA')
    if im.size[0] > px:
        im = im.resize((px, px), Image.LANCZOS)
    im.save(dst, 'PNG', optimize=True)


def kit(src, out):
    os.makedirs(out, exist_ok=True)
    texs = set()
    tri = 0
    for nom in KIT:
        j = json.load(open(os.path.join(src, nom + '.gltf')))
        b = open(os.path.join(src, j['buffers'][0]['uri']), 'rb').read()
        CT = {5126: ('f', 4), 5123: ('H', 2), 5125: ('I', 4), 5121: ('B', 1)}
        NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

        def acc(i):
            a = j['accessors'][i]
            v = j['bufferViews'][a['bufferView']]
            f, sz = CT[a['componentType']]
            k = NC[a['type']]
            st = v.get('byteStride') or sz * k
            o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
            r = []
            for q in range(a['count']):
                r.extend(struct.unpack_from('<%d%s' % (k, f), b, o + q * st))
            return r

        bin_ = bytearray()
        views, accs, prims, mats, images, textures = [], [], [], [], [], []

        def addview(arr, fmt, target):
            data = struct.pack('<%d%s' % (len(arr), fmt), *arr)
            while len(bin_) % 4:
                bin_.append(0)
            views.append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(data), 'target': target})
            bin_.extend(data)
            return len(views) - 1

        # les nœuds : le kit pose chaque pièce sur un nœud (transformations cuites par le chargeur) ; on garde l'arbre des nœuds tel quel
        mesh_new = {}
        for mi, M in enumerate(j['meshes']):
            pp = []
            for p in M['primitives']:
                P = acc(p['attributes']['POSITION'])
                N = acc(p['attributes']['NORMAL'])
                U = acc(p['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in p['attributes'] else [0.0] * (len(P) // 3 * 2)
                I = acc(p['indices'])
                n = len(P) // 3
                vp, vn, vu = addview(P, 'f', 34962), addview(N, 'f', 34962), addview(U, 'f', 34962)
                big = n > 65535
                vi = addview(I, 'I' if big else 'H', 34963)
                mn = [min(P[i::3]) for i in range(3)]
                mx = [max(P[i::3]) for i in range(3)]
                accs += [
                    {'bufferView': vp, 'componentType': 5126, 'count': n, 'type': 'VEC3', 'min': mn, 'max': mx},
                    {'bufferView': vn, 'componentType': 5126, 'count': n, 'type': 'VEC3'},
                    {'bufferView': vu, 'componentType': 5126, 'count': n, 'type': 'VEC2'},
                    {'bufferView': vi, 'componentType': 5125 if big else 5123, 'count': len(I), 'type': 'SCALAR'},
                ]
                tri += len(I) // 3
                m = j['materials'][p['material']]
                pb = m.get('pbrMetallicRoughness', {})
                nm = {'name': m.get('name', ''), 'doubleSided': bool(m.get('doubleSided')), 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 1}}
                if 'baseColorFactor' in pb:
                    nm['pbrMetallicRoughness']['baseColorFactor'] = pb['baseColorFactor']
                if 'baseColorTexture' in pb:
                    uri = j['images'][j['textures'][pb['baseColorTexture']['index']]['source']]['uri']
                    png = 'VineLeaf' in uri
                    t = uri if png else uri.rsplit('.', 1)[0] + '.jpg'
                    texs.add((uri, t))
                    if t not in [x['uri'] for x in images]:
                        images.append({'uri': t})
                        textures.append({'source': len(images) - 1})
                    nm['pbrMetallicRoughness']['baseColorTexture'] = {'index': [x['uri'] for x in images].index(t)}
                for k in ('alphaMode', 'alphaCutoff'):
                    if k in m:
                        nm[k] = m[k]
                mats.append(nm)
                pp.append({'attributes': {'POSITION': len(accs) - 4, 'NORMAL': len(accs) - 3, 'TEXCOORD_0': len(accs) - 2}, 'indices': len(accs) - 1, 'material': len(mats) - 1})
            mesh_new[mi] = len(prims)
            prims.append({'primitives': pp, 'name': M.get('name', '')})
        nodes = []
        for nd in j['nodes']:
            o = {k: nd[k] for k in ('translation', 'rotation', 'scale', 'matrix', 'children', 'mesh', 'name') if k in nd}
            if 'mesh' in o:
                o['mesh'] = mesh_new[o['mesh']]
            nodes.append(o)
        g = {'asset': {'version': '2.0', 'generator': 'packs.py (Abtest)'}, 'scene': 0, 'scenes': j['scenes'], 'nodes': nodes, 'meshes': prims,
             'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}], 'materials': mats}
        if images:
            g['images'] = images
            g['textures'] = textures
        ecrire_glb(os.path.join(out, nom + '.glb'), g, bin_)
    for uri, t in sorted(texs):
        s = os.path.join(src, uri)
        if t.endswith('.png'):
            tex_png(s, os.path.join(out, t), 512)
        else:
            tex_jpg(s, os.path.join(out, t), 1024)
    return {'pieces': len(KIT), 'textures': len(texs), 'triangles': tri}


def nat(src, out):
    os.makedirs(out, exist_ok=True)
    T = os.path.join(src, 'Textures')
    # les textures d'abord, au nom de leur matière (le convertisseur cherche <matière>.jpg / .png à côté)
    for f in os.listdir(T):
        if not f.endswith('.png') or f.endswith('_Normal.png') or f.startswith(('Maple', 'Palm', 'Leaves_BW', 'Rocks_', 'NormalTree_Leaves_Dark')):
            continue
        im = Image.open(os.path.join(T, f))
        a = im.getchannel('A').getextrema()[0] < 250 if im.mode == 'RGBA' else False
        if a:
            tex_png(os.path.join(T, f), os.path.join(out, f), 512)
        else:
            tex_jpg(os.path.join(T, f), os.path.join(out, f[:-4] + '.jpg'), 512)
    r = {}
    for n in NAT:
        r[n] = convert(os.path.join(src, 'FBX', n + '.fbx'), os.path.join(out, n + '.glb'), out, '', {'PineTree_Leaves': [0.145, 0.275, 0.068]})
    # les textures que plus aucun modèle ne lit
    lues = set()
    for n in NAT:
        b = open(os.path.join(out, n + '.glb'), 'rb').read()
        ln = struct.unpack_from('<I', b, 12)[0]
        j = json.loads(b[20:20 + ln])
        for im in j.get('images', []):
            lues.add(im['uri'])
    for f in os.listdir(out):
        if f.endswith(('.png', '.jpg')) and f not in lues:
            os.remove(os.path.join(out, f))
    return {n: (v['tri'], v['sommets'], v['mats']) for n, v in r.items()}


if __name__ == '__main__':
    kd, nd = sys.argv[1], sys.argv[2]
    racine = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'packs')
    print('kit', kit(kd, os.path.join(racine, 'kit')))
    for k, v in nat(nd, os.path.join(racine, 'nat')).items():
        print(k, v)
