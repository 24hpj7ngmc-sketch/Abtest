#!/usr/bin/env python3
# (socle des packs, master prod 7) Convertit un FBX binaire (Quaternius, Blender) en GLB : maillages triangulés, normales, UV, une matière par nom
# (texture = <texdir>/<nom de matière>.jpg|.png si elle existe, référencée par son nom : texuri + fichier).
# D'après le convertisseur du master créa (claude/idee-graphismes-kit.md), amélioré : sommets dédoublonnés et indexés (un arbre passe de ≈ 1 Mo à quelques centaines de Ko).
# Usage : fbx2glb.py entree.fbx sortie.glb texdir texuri_prefix   (ou import : convert(src, dst, texdir, texuri, couleurs={matière: [r, g, b]}))
import struct, zlib, sys, json, os, math


def read_fbx(path):
    b = open(path, 'rb').read()
    assert b[:20] == b'Kaydara FBX Binary  ', 'pas un FBX binaire'
    ver = struct.unpack_from('<I', b, 23)[0]
    big = ver >= 7500

    def prop(o):
        t = chr(b[o])
        o += 1
        if t == 'Y':
            return struct.unpack_from('<h', b, o)[0], o + 2
        if t == 'C':
            return b[o] != 0, o + 1
        if t == 'I':
            return struct.unpack_from('<i', b, o)[0], o + 4
        if t == 'F':
            return struct.unpack_from('<f', b, o)[0], o + 4
        if t == 'D':
            return struct.unpack_from('<d', b, o)[0], o + 8
        if t == 'L':
            return struct.unpack_from('<q', b, o)[0], o + 8
        if t in 'fdlib':
            n, enc, cl = struct.unpack_from('<III', b, o)
            o += 12
            raw = b[o:o + cl]
            o += cl
            if enc == 1:
                raw = zlib.decompress(raw)
            fmt = {'f': 'f', 'd': 'd', 'l': 'q', 'i': 'i', 'b': 'B'}[t]
            return list(struct.unpack('<%d%s' % (n, fmt), raw[:n * struct.calcsize(fmt)])), o
        if t in 'SR':
            n = struct.unpack_from('<I', b, o)[0]
            o += 4
            v = b[o:o + n]
            o += n
            return (v.decode('utf8', 'replace') if t == 'S' else v), o
        raise ValueError('type ' + t)

    def node(o):
        if big:
            end, np_, pl = struct.unpack_from('<QQQ', b, o)
            o += 24
        else:
            end, np_, pl = struct.unpack_from('<III', b, o)
            o += 12
        nl = b[o]
        o += 1
        if end == 0:
            return None, o
        name = b[o:o + nl].decode()
        o += nl
        props = []
        for _ in range(np_):
            v, o = prop(o)
            props.append(v)
        kids = []
        while o < end:
            k, o2 = node(o)
            if k is None:
                o = o2
                break
            kids.append(k)
            o = o2
        return {'n': name, 'p': props, 'c': kids}, end

    o = 27
    top = []
    while o < len(b) - 200:
        k, o2 = node(o)
        if k is None:
            break
        top.append(k)
        o = o2
    return top


def child(nd, name):
    for c in nd['c']:
        if c['n'] == name:
            return c
    return None


def props70(nd):
    r = {}
    p = child(nd, 'Properties70')
    if p:
        for c in p['c']:
            if c['n'] == 'P':
                r[c['p'][0]] = c['p'][4:]
    return r


def euler_mat(rx, ry, rz):
    # FBX : rotation XYZ (degrés), appliquée X puis Y puis Z => M = Rz * Ry * Rx
    rx, ry, rz = [math.radians(a) for a in (rx, ry, rz)]
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    Rx = [[1, 0, 0], [0, cx, -sx], [0, sx, cx]]
    Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]
    Rz = [[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]
    mm = lambda A, B: [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return mm(Rz, mm(Ry, Rx))


def convert(src, dst, texdir, texuri, couleurs=None):
    couleurs = couleurs or {}
    top = read_fbx(src)
    objs = next(t for t in top if t['n'] == 'Objects')
    conns = next(t for t in top if t['n'] == 'Connections')
    gs = next((t for t in top if t['n'] == 'GlobalSettings'), None)
    unit = 1.0
    if gs:
        unit = (props70(gs).get('UnitScaleFactor') or [1.0])[0] or 1.0
    geos, models, mats = {}, {}, {}
    for o in objs['c']:
        if o['n'] == 'Geometry':
            geos[o['p'][0]] = o
        elif o['n'] == 'Model':
            models[o['p'][0]] = o
        elif o['n'] == 'Material':
            mats[o['p'][0]] = o['p'][1].split('\x00')[0]
    geo_of, mats_of, parent = {}, {}, {}
    for c in conns['c']:
        if c['n'] != 'C' or c['p'][0] != 'OO':
            continue
        a, bb = c['p'][1], c['p'][2]
        if a in geos and bb in models:
            geo_of[bb] = a
        elif a in mats and bb in models:
            mats_of.setdefault(bb, []).append(mats[a])
        elif a in models:
            parent[a] = bb

    def world(mid):
        chain = []
        while mid in models:
            P = props70(models[mid])
            t = P.get('Lcl Translation', [0, 0, 0])
            r = P.get('Lcl Rotation', [0, 0, 0])
            s = P.get('Lcl Scaling', [1, 1, 1])
            pr = P.get('PreRotation', [0, 0, 0])
            R = euler_mat(*r)
            PR = euler_mat(*pr)
            R = [[sum(PR[i][k] * R[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
            chain.append((t, R, s))
            mid = parent.get(mid)

        def apply(v, isn=False):
            x = list(v)
            for t, R, s in chain:
                if isn:
                    x = [x[0] / s[0], x[1] / s[1], x[2] / s[2]]
                else:
                    x = [x[0] * s[0], x[1] * s[1], x[2] * s[2]]
                x = [sum(R[i][k] * x[k] for k in range(3)) for i in range(3)]
                if not isn:
                    x = [x[i] + t[i] for i in range(3)]
            return x

        return apply

    # nom de matière -> { clé du sommet: indice }, sommets (pos, nrm, uv), indices
    prims = {}
    for mid, gid in geo_of.items():
        g = geos[gid]
        V = child(g, 'Vertices')['p'][0]
        PI = child(g, 'PolygonVertexIndex')['p'][0]
        ln = child(g, 'LayerElementNormal')
        lu = child(g, 'LayerElementUV')
        lm = child(g, 'LayerElementMaterial')

        def layer(L, dname, iname):
            if not L:
                return None
            data = child(L, dname)['p'][0]
            mt = child(L, 'MappingInformationType')['p'][0]
            rt = child(L, 'ReferenceInformationType')['p'][0]
            idx = child(L, iname)['p'][0] if child(L, iname) else None
            return data, mt, rt, idx

        N = layer(ln, 'Normals', 'NormalsIndex')
        U = layer(lu, 'UV', 'UVIndex')
        Mi = child(lm, 'Materials')['p'][0] if lm else [0]
        Mmap = child(lm, 'MappingInformationType')['p'][0] if lm else 'AllSame'
        names = mats_of.get(mid, ['default'])
        f = world(mid)

        def get(L, vi, pv, size):
            if not L:
                return [0] * size
            data, mt, rt, idx = L
            j = pv if mt == 'ByPolygonVertex' else vi
            if rt == 'IndexToDirect' and idx is not None:
                j = idx[j]
            return data[j * size:(j + 1) * size]

        poly, pi, pvi = [], 0, 0
        for k, raw in enumerate(PI):
            vi = raw if raw >= 0 else ~raw
            poly.append((vi, pvi))
            pvi += 1
            if raw < 0:
                mname = names[(Mi[pi] if Mmap == 'ByPolygon' else Mi[0]) % len(names)]
                D = prims.setdefault(mname, {'cle': {}, 'P': [], 'N': [], 'U': [], 'I': []})
                for a in range(1, len(poly) - 1):
                    for (vv, pv) in (poly[0], poly[a], poly[a + 1]):
                        q = f(V[vv * 3:vv * 3 + 3])
                        p = (q[0] * unit / 100.0, q[2] * unit / 100.0, -q[1] * unit / 100.0)  # en mètres, Y en haut
                        nn = f(get(N, vv, pv, 3), True)
                        l = math.sqrt(sum(c * c for c in nn)) or 1
                        n = (nn[0] / l, nn[2] / l, -nn[1] / l)
                        uu = get(U, vv, pv, 2)
                        u = (uu[0], 1 - uu[1])
                        # le dédoublonnage : même place, même normale, même UV (arrondis) = un seul sommet
                        key = (round(p[0], 4), round(p[1], 4), round(p[2], 4), round(n[0], 3), round(n[1], 3), round(n[2], 3), round(u[0], 4), round(u[1], 4))
                        i = D['cle'].get(key)
                        if i is None:
                            i = len(D['P']) // 3
                            D['cle'][key] = i
                            D['P'].extend(p)
                            D['N'].extend(n)
                            D['U'].extend(u)
                        D['I'].append(i)
                poly = []
                pi += 1
    bin_ = bytearray()
    views, accs, meshes_p, materials, images, textures = [], [], [], [], [], []

    def addview(arr, fmt, target):
        data = struct.pack('<%d%s' % (len(arr), fmt), *arr)
        while len(bin_) % 4:
            bin_.append(0)
        views.append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(data), 'target': target})
        bin_.extend(data)
        return len(views) - 1

    tri = 0
    for mname, D in prims.items():
        P_, N_, U_, I_ = D['P'], D['N'], D['U'], D['I']
        n = len(P_) // 3
        mn = [min(P_[i::3]) for i in range(3)]
        mx = [max(P_[i::3]) for i in range(3)]
        vp = addview(P_, 'f', 34962)
        # les normales en octets (KHR_mesh_quantization) : 4 octets par sommet au lieu de 12
        NQ = []
        for i in range(0, len(N_), 3):
            NQ.extend([max(-127, min(127, round(N_[i + k] * 127))) for k in range(3)] + [0])
        vn = addview(NQ, 'b', 34962)
        views[vn]['byteStride'] = 4
        vu = addview(U_, 'f', 34962)
        big = n > 65535
        vi = addview(I_, 'I' if big else 'H', 34963)
        accs.append({'bufferView': vp, 'componentType': 5126, 'count': n, 'type': 'VEC3', 'min': mn, 'max': mx})
        accs.append({'bufferView': vn, 'componentType': 5120, 'normalized': True, 'count': n, 'type': 'VEC3'})
        accs.append({'bufferView': vu, 'componentType': 5126, 'count': n, 'type': 'VEC2'})
        accs.append({'bufferView': vi, 'componentType': 5125 if big else 5123, 'count': len(I_), 'type': 'SCALAR'})
        tri += len(I_) // 3
        tex = None
        for cand in (mname, mname + 's', mname.replace('Leaf', 'Leaves')):
            for ext in ('.jpg', '.png'):
                if not tex and os.path.exists(os.path.join(texdir, cand + ext)):
                    tex = cand + ext
        mat = {'name': mname, 'doubleSided': True, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 1}}
        if tex:
            if tex not in [im['uri'][len(texuri):] for im in images]:
                images.append({'uri': texuri + tex})
                textures.append({'source': len(images) - 1})
            ti = [im['uri'] for im in images].index(texuri + tex)
            mat['pbrMetallicRoughness']['baseColorTexture'] = {'index': ti}
            if tex.endswith('.png'):
                mat['alphaMode'] = 'MASK'
                mat['alphaCutoff'] = 0.5
        else:
            c = couleurs.get(mname, [0.6, 0.6, 0.6])
            mat['pbrMetallicRoughness']['baseColorFactor'] = [c[0], c[1], c[2], 1]
        materials.append(mat)
        meshes_p.append({'attributes': {'POSITION': len(accs) - 4, 'NORMAL': len(accs) - 3, 'TEXCOORD_0': len(accs) - 2}, 'indices': len(accs) - 1, 'material': len(materials) - 1})
    j = {
        'asset': {'version': '2.0', 'generator': 'fbx2glb (Abtest, socle des packs)'},
        'scene': 0,
        'scenes': [{'nodes': [0]}],
        'nodes': [{'mesh': 0}],
        'meshes': [{'primitives': meshes_p}],
        'accessors': accs,
        'bufferViews': views,
        'buffers': [{'byteLength': len(bin_)}],
        'materials': materials,
        'extensionsUsed': ['KHR_mesh_quantization'],
        'extensionsRequired': ['KHR_mesh_quantization'],
    }
    if images:
        j['images'] = images
        j['textures'] = textures
    ecrire_glb(dst, j, bin_)
    return {'mats': list(prims.keys()), 'tri': tri, 'sommets': sum(len(D['P']) // 3 for D in prims.values()), 'unit': unit}


def ecrire_glb(dst, j, bin_):
    js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    bin_ = bytearray(bin_)
    while len(bin_) % 4:
        bin_.append(0)
    out = struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(bin_)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bin_), b'BIN\x00') + bytes(bin_)
    open(dst, 'wb').write(out)


if __name__ == '__main__':
    print(convert(*sys.argv[1:5]))
