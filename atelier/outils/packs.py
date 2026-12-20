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


# (V25.3, l'île vue de près) packs/nat-neige/ : les sapins enneigés du pack gratuit de flo-bit (https://github.com/flo-bit/low-poly-asset-packs, nature-pack/glb, CC0),
# relus du GLB d'origine : transformations des nœuds cuites, une primitive par matière, sommets soudés (indexés), normales en octets (KHR_mesh_quantization), sans UV
#   python3 outils/packs.py --neige <low-poly-asset-packs/nature-pack/glb> [../packs]
NEIGE = ['pine_tree_1_snow', 'pine_tree_2_snow', 'pine_tree_3_snow', 'common_tree_1_snow']


def neige(src, out):
    os.makedirs(out, exist_ok=True)
    CT = {5126: ('f', 4), 5123: ('H', 2), 5125: ('I', 4), 5121: ('B', 1), 5122: ('h', 2), 5120: ('b', 1)}
    NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

    def mmul(a, b):
        return [sum(a[r + 4 * k] * b[k + 4 * c] for k in range(4)) for c in range(4) for r in range(4)]

    def trs(n):
        if 'matrix' in n:
            return n['matrix']
        t = n.get('translation', [0, 0, 0])
        x, y, z, w = n.get('rotation', [0, 0, 0, 1])
        sx, sy, sz = n.get('scale', [1, 1, 1])
        R = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]
        return [R[0] * sx, R[1] * sx, R[2] * sx, 0, R[3] * sy, R[4] * sy, R[5] * sy, 0, R[6] * sz, R[7] * sz, R[8] * sz, 0, t[0], t[1], t[2], 1]

    res = {}
    for nom in NEIGE:
        b = open(os.path.join(src, nom + '.glb'), 'rb').read()
        ln = struct.unpack_from('<I', b, 12)[0]
        j = json.loads(b[20:20 + ln])
        bo = 20 + ln + 8

        def acc(i):
            a = j['accessors'][i]
            v = j['bufferViews'][a['bufferView']]
            f, sz = CT[a['componentType']]
            k = NC[a['type']]
            st = v.get('byteStride') or sz * k
            o = bo + v.get('byteOffset', 0) + a.get('byteOffset', 0)
            return [struct.unpack_from('<%d%s' % (k, f), b, o + q * st) for q in range(a['count'])]

        prims = {}

        def walk(ni, M):
            n = j['nodes'][ni]
            W = mmul(M, trs(n))
            if 'mesh' in n:
                for p in j['meshes'][n['mesh']]['primitives']:
                    mi = p.get('material', -1)
                    D = prims.setdefault(mi, {'P': [], 'N': [], 'I': [], 'cle': {}})
                    P = acc(p['attributes']['POSITION'])
                    N = acc(p['attributes']['NORMAL'])
                    I = [t[0] for t in acc(p['indices'])] if 'indices' in p else list(range(len(P)))
                    for q in I:
                        x, y, z = P[q]
                        nx, ny, nz = N[q]
                        wp = [W[0] * x + W[4] * y + W[8] * z + W[12], W[1] * x + W[5] * y + W[9] * z + W[13], W[2] * x + W[6] * y + W[10] * z + W[14]]
                        wn = [W[0] * nx + W[4] * ny + W[8] * nz, W[1] * nx + W[5] * ny + W[9] * nz, W[2] * nx + W[6] * ny + W[10] * nz]
                        l = max(1e-9, (wn[0] ** 2 + wn[1] ** 2 + wn[2] ** 2) ** 0.5)
                        wn = [c / l for c in wn]
                        key = tuple(round(c, 4) for c in wp) + tuple(round(c * 127) for c in wn)
                        i = D['cle'].get(key)
                        if i is None:
                            i = len(D['P']) // 3
                            D['cle'][key] = i
                            D['P'].extend(wp)
                            D['N'].extend(wn)
                        D['I'].append(i)
            for c in n.get('children', []):
                walk(c, W)

        for r in j['scenes'][j.get('scene', 0)]['nodes']:
            walk(r, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
        bin_ = bytearray()
        views, accs, ps, mats = [], [], [], []

        def addview(arr, fmt, target):
            data = struct.pack('<%d%s' % (len(arr), fmt), *arr)
            while len(bin_) % 4:
                bin_.append(0)
            views.append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(data), 'target': target})
            bin_.extend(data)
            return len(views) - 1

        tri = som = 0
        for mi, D in prims.items():
            P_, N_, I_ = D['P'], D['N'], D['I']
            n = len(P_) // 3
            vp = addview(P_, 'f', 34962)
            NQ = []
            for i in range(0, len(N_), 3):
                NQ.extend([max(-127, min(127, round(N_[i + k] * 127))) for k in range(3)] + [0])
            vn = addview(NQ, 'b', 34962)
            views[vn]['byteStride'] = 4
            big = n > 65535
            vi = addview(I_, 'I' if big else 'H', 34963)
            accs.append({'bufferView': vp, 'componentType': 5126, 'count': n, 'type': 'VEC3', 'min': [min(P_[i::3]) for i in range(3)], 'max': [max(P_[i::3]) for i in range(3)]})
            accs.append({'bufferView': vn, 'componentType': 5120, 'normalized': True, 'count': n, 'type': 'VEC3'})
            accs.append({'bufferView': vi, 'componentType': 5125 if big else 5123, 'count': len(I_), 'type': 'SCALAR'})
            m0 = j['materials'][mi] if mi >= 0 else {'name': 'mat'}
            c = m0.get('pbrMetallicRoughness', {}).get('baseColorFactor', [0.6, 0.6, 0.6, 1])
            mats.append({'name': m0.get('name', 'mat'), 'pbrMetallicRoughness': {'baseColorFactor': c, 'metallicFactor': 0, 'roughnessFactor': 1}})
            ps.append({'attributes': {'POSITION': len(accs) - 3, 'NORMAL': len(accs) - 2}, 'indices': len(accs) - 1, 'material': len(mats) - 1})
            tri += len(I_) // 3
            som += n
        g = {'asset': {'version': '2.0', 'generator': 'packs.py --neige (Abtest, V25.3)'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0}],
             'meshes': [{'primitives': ps}], 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}], 'materials': mats,
             'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization']}
        ecrire_glb(os.path.join(out, nom + '.glb'), g, bin_)
        res[nom] = (tri, som, [m['name'] for m in mats])
    return res


if __name__ == '__main__':
    if sys.argv[1] == '--neige':
        racine = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'packs')
        for k, v in neige(sys.argv[2], os.path.join(racine, 'nat-neige')).items():
            print(k, v)
        sys.exit(0)
    kd, nd = sys.argv[1], sys.argv[2]
    racine = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'packs')
    print('kit', kit(kd, os.path.join(racine, 'kit')))
    for k, v in nat(nd, os.path.join(racine, 'nat')).items():
        print(k, v)
