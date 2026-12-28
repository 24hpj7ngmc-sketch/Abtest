#!/usr/bin/env python3
# Les bêtes de Mars sculptées avec Blender (28/12) : chaque corps est une seule peau, fondue à partir de volumes, puis allégée par Blender (moins de triangles).
#   <python avec bpy, numpy, scikit-image> jeux/mars/outils/sculpte.py [nom…]      (python3 -m venv, puis pip install bpy scikit-image ; ≈ 5 s par bête)
# Écrit les peaux dans le bloc « PEAUX » de dessin/modeles/lobby/mars-betes.js ; les yeux, les dents, les cristaux et les mouvements sont dans ce fichier, à la main.
import base64, json, os, re, sys
import numpy as np
import bpy
from skimage.measure import marching_cubes

ICI = os.path.dirname(os.path.abspath(__file__))
PEAUX = '/tmp/peaux'
SORTIE = os.path.join(ICI, '..', '..', '..', 'dessin', 'modeles', 'lobby', 'mars-betes.js')


def hexa(c):
    return np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float)


# un volume : e = ellipsoïde (centre, rayons, rotation x), t = tube (points, rayons). sub : creuse. k : fondu avec le reste
def e(c, r, col, rx=0, rz=0, k=.12, sub=False):
    return dict(g='e', c=c, r=r, col=col, rx=rx, rz=rz, k=k, sub=sub)


def t(p, r, col, k=.1, sub=False, plat=None):
    # plat = (direction, épaisseur) : le tube écrasé dans cette direction (une nageoire, une flamme)
    return dict(g='t', p=p, r=r, col=col, k=k, sub=sub, plat=plat)


def deux(*L):  # la même chose des deux côtés
    out = list(L)
    for q in L:
        q = dict(q)
        if q['g'] == 'p':
            q.update(c=(-q['c'][0],) + tuple(q['c'][1:]), w=-q['w'], lacet=-q['lacet'], tri=q['tri'] and [(-a, b) for a, b in q['tri'][::-1]])
        elif q['g'] == 'e':
            q['c'] = (-q['c'][0],) + tuple(q['c'][1:])
            q['rz'] = -q['rz']
        else:
            q['p'] = [(-a, b, c) for a, b, c in q['p']]
            if q['plat']:
                (a, b, c), f = q['plat']
                q['plat'] = ((-a, b, c), f)
        out.append(q)
    return out


def dist(q, P):
    if q['g'] == 'p':
        d = P - np.array(q['c'], float)
        r = q['r']
        c, s = np.cos(-q['lacet']), np.sin(-q['lacet'])
        x, z = c * d[..., 0] + s * d[..., 2], -s * d[..., 0] + c * d[..., 2]
        c, s = np.cos(-q['w']), np.sin(-q['w'])
        x, y = c * x - s * d[..., 1], s * x + c * d[..., 1]
        R = np.linalg.norm(d, axis=-1)
        a = 1 - .55 * np.clip(x / r, -1, 1) ** 2  # l'ouverture en amande
        libre = np.minimum(np.minimum(q['haut'] * r * a - y, y - q['bas'] * r * a), z)
        if q['tri']:  # une ouverture en triangle, sommets dans l'ordre inverse des aiguilles
            libre = z
            for (ax, ay), (bx, by) in zip(q['tri'], q['tri'][1:] + q['tri'][:1]):
                l = np.hypot(bx - ax, by - ay)
                libre = np.minimum(libre, ((bx - ax) * (y - ay * r) - (by - ay) * (x - ax * r)) / l)
        return np.maximum(np.maximum(R - r * 1.2, r * .97 - R), libre)
    if q['g'] == 'e':
        d = P - np.array(q['c'], float)
        for a, (i, j) in ((q['rz'], (0, 1)), (q['rx'], (1, 2))):
            if a:
                c, s = np.cos(-a), np.sin(-a)
                x, y = d[..., i].copy(), d[..., j].copy()
                d[..., i], d[..., j] = c * x - s * y, s * x + c * y
        r = np.array(q['r'], float)
        k0 = np.linalg.norm(d / r, axis=-1)
        k1 = np.linalg.norm(d / (r * r), axis=-1) + 1e-9
        return k0 * (k0 - 1) / k1
    m = None
    if q.get('plat'):
        n, f = np.array(q['plat'][0], float), q['plat'][1]
        n /= np.linalg.norm(n)
        h = ((P - np.array(q['p'][0], float)) @ n)[..., None]
        P = P + n * h * (1 / f - 1)
        for a, b, ra, rb in zip(q['p'], q['p'][1:], q['r'], q['r'][1:]):
            a, b = np.array(a, float), np.array(b, float)
            u = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
            v = P - (a + u[..., None] * (b - a))
            l = np.linalg.norm(v, axis=-1) + 1e-9
            w = (v @ n) / l
            d = (l - (ra + (rb - ra) * u)) / np.sqrt(1 + w * w * (1 / (f * f) - 1))
            m = d if m is None else np.minimum(m, d)
        return m
    for a, b, ra, rb in zip(q['p'], q['p'][1:], q['r'], q['r'][1:]):
        a, b = np.array(a, float), np.array(b, float)
        u = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        d = np.linalg.norm(P - (a + u[..., None] * (b - a)), axis=-1) - (ra + (rb - ra) * u)
        m = d if m is None else np.minimum(m, d)
    return m


def champ(L, P):
    F = None
    for q in L:
        d, k = dist(q, P), q['k']
        if F is None:
            F = d
        elif q['sub']:
            h = np.clip(.5 - .5 * (F + d) / k, 0, 1)
            F = F * (1 - h) - d * h + k * h * (1 - h)
        else:
            h = np.clip(.5 + .5 * (d - F) / k, 0, 1)
            F = d * (1 - h) + F * h - k * h * (1 - h)
    return F


def boite(L):
    a, b = np.full(3, 9e9), np.full(3, -9e9)
    for q in L:
        if q['sub']:
            continue
        if q['g'] == 'p':
            a, b = np.minimum(a, np.array(q['c']) - q['r'] * 1.2), np.maximum(b, np.array(q['c']) + q['r'] * 1.2)
        elif q['g'] == 'e':
            c, r = np.array(q['c'], float), max(q['r'])
            r = np.full(3, r) if q['rx'] or q['rz'] else np.array(q['r'])
            a, b = np.minimum(a, c - r), np.maximum(b, c + r)
        else:
            for p, r in zip(q['p'], q['r']):
                a, b = np.minimum(a, np.array(p) - r), np.maximum(b, np.array(p) + r)
    return a - .12, b + .12


# ---- la matière : bruit, cellules (écailles), plis
G_ = np.random.default_rng(5).random((64, 64, 64)).astype(np.float32)


def bruit(P, f, d=0.):
    # un bruit doux, 0 à 1
    from scipy.ndimage import map_coordinates
    Q = P * f + 17.3 + d
    i = np.floor(Q)
    u = Q - i
    return map_coordinates(G_, (i + u * u * (3 - 2 * u)).T, order=1, mode='grid-wrap')


def nuage(P, f, n=4, d=0.):
    s = a = 0
    for k in range(n):
        s = s + bruit(P, f * 2 ** k, d + k * 9.1) / 2 ** k
        a += 1 / 2 ** k
    return s / a


def cellules(P, f, jeu=.8, d=0):
    # le pavage des écailles : distance au centre, au bord (0 = le sillon), et un nombre par écaille. Une graine par case, seulement près de la peau
    from scipy.spatial import cKDTree
    c = np.unique(np.floor(P * f).astype(np.int32), axis=0)
    V = np.stack(np.meshgrid(*[[-1, 0, 1]] * 3, indexing='ij'), -1).reshape(-1, 3)
    c = np.unique((c[:, None] + V[None]).reshape(-1, 3), axis=0)
    r = lambda k: G_[(c[:, 0] + 7 * k + 13 * d) % 64, (c[:, 1] + 23 * k) % 64, (c[:, 2] + 41 * k + 5 * d) % 64]
    A = cKDTree(c + .5 + (np.stack([r(1), r(2), r(3)], -1) - .5) * jeu)
    D, I = A.query(P * f, k=2)
    return D[:, 0], np.clip(D[:, 1] - D[:, 0], 0, 1), r(4)[I[:, 0]].astype(float)


def lisse(a, b, x):
    u = np.clip((x - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def mele(A, B, u):
    return A * (1 - u[:, None]) + (hexa(B) if np.isscalar(B) else B) * u[:, None]


def maille(L, tris):
    a, b = boite(L)
    pas = max(.012, float((np.prod(b - a) / 1500000) ** (1 / 3)))
    n = np.ceil((b - a) / pas).astype(int) + 1
    G = np.stack(np.meshgrid(*[a[i] + pas * np.arange(n[i]) for i in range(3)], indexing='ij'), -1)
    V, T, _, _ = marching_cubes(champ(L, G), 0, spacing=(pas,) * 3)
    me = bpy.data.meshes.new('p')
    me.from_pydata((V + a).tolist(), [], T.tolist())
    ob = bpy.data.objects.new('p', me)
    bpy.context.collection.objects.link(ob)
    m = ob.modifiers.new('l', 'SMOOTH')
    m.iterations = 2
    m = ob.modifiers.new('d', 'DECIMATE')
    m.ratio = min(1, tris / len(T))
    return ob


def etaler(P):
    # Blender : toutes les pièces d'une bête dans une seule planche de texture
    bpy.ops.object.select_all(action='DESELECT')
    for k, (ob, _) in P.items():
        ob.select_set(True)
    bpy.context.view_layer.objects.active = next(iter(P.values()))[0]
    bpy.ops.object.convert(target='MESH')
    for i, (ob, _) in enumerate(P.values()):
        ob.data.attributes.new('piece', 'INT', 'FACE').data.foreach_set('value', [i] * len(ob.data.polygons))
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=.004)
    bpy.ops.object.mode_set(mode='OBJECT')
    me = ob.data
    me.calc_loop_triangles()
    V = np.array([v.co[:] for v in me.vertices])
    U = np.array([d.uv[:] for d in me.uv_layers.active.data])
    q = me.attributes['piece'].data
    T = np.array([x.vertices[:] for x in me.loop_triangles])
    TU = np.array([x.loops[:] for x in me.loop_triangles])
    TP = np.array([q[x.polygon_index].value for x in me.loop_triangles])
    bpy.data.objects.remove(ob)
    return V, U[TU], T, TP


def pente(f, P, h=.004):
    # la pente d'une fonction (quatre points autour)
    K = np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], float)
    return sum(k * f(P + k * h)[:, None] for k in K) / (4 * h)


def cuire(nom, pieces, matiere, S=1024):
    """les pièces → une peau : triangles + trois images (couleur, relief dans le repère de la pièce, brillance et lueur)"""
    import io
    from PIL import Image
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    noms = list(pieces)
    V, U, T, TP = etaler({k: (maille(*pieces[k][:2]), k) for k in noms})
    tout = [q for k in noms for q in pieces[k][0]]
    ID = np.full((S, S), -1)
    B = np.zeros((S, S, 3))
    for t, u in enumerate(U * S - .5):
        x0, y0 = np.maximum(np.floor(u.min(0)).astype(int), 0)
        x1, y1 = np.minimum(np.ceil(u.max(0)).astype(int) + 1, S)
        if x1 <= x0 or y1 <= y0:
            continue
        X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
        a, b, c = u
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9:
            continue
        w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d
        w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d
        m = (w1 >= -.02) & (w2 >= -.02) & (w1 + w2 <= 1.02)
        ID[Y[m], X[m]] = t
        B[Y[m], X[m]] = np.stack([1 - w1[m] - w2[m], w1[m], w2[m]], -1)
    plein = ID >= 0
    t, w = ID[plein], B[plein]
    P0 = (V[T[t]] * w[..., None]).sum(1)
    C, N, M = np.zeros((len(t), 3)), np.zeros((len(t), 3)), np.zeros((len(t), 3))
    for i, k in enumerate(noms):
        z = np.flatnonzero(TP[t] == i)
        L = pieces[k][0]
        F = lambda Q: champ(L, Q)
        P = P0[z].copy()
        g = pente(F, P)
        for _ in range(2):  # chaque point revient sur la vraie forme
            P -= F(P)[:, None] * g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
        g = pente(F, P)
        g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9
        # sa couleur : les volumes les plus proches, fondus
        W, s = 0, 0
        for q in L:
            u = np.exp(-np.abs(dist(q, P)) / .03)[:, None] * (1.8 if q['sub'] else 1)
            W, s = W + u * hexa(q['col']), s + u
        W /= s + 1e-9
        H = lambda Q: matiere(k, Q, g, W)[0]
        h, col, brille, lueur = matiere(k, P, g, W)
        n = g - pente(H, P, .0022)
        n /= np.linalg.norm(n, axis=1, keepdims=True)
        # l'ombre des creux : la place libre devant chaque point, toutes pièces comprises ; et les sillons du relief
        o = np.zeros(len(P))
        for d in (.03, .07, .14, .28):
            o += (np.clip(d - champ(L, P + g * d), 0, d) + .3 * np.clip(d - champ(tout, P + g * d), 0, d)) / d * (.9 if d < .1 else .6)
        ombre = np.clip(1 - .34 * o, .3, 1)
        sol = 1 if nom == 'dragon' else .72 + .28 * lisse(0, .5, P[:, 1])  # le dragon vole : pas d'ombre du sol
        C[z] = col * (ombre * sol)[:, None]
        N[z] = n
        M[z] = np.stack([brille * ombre, lueur, np.zeros(len(P))], -1)

    def image(A, taille, q):
        I = np.zeros((S, S, 3))
        I[plein] = A
        k = distance_transform_edt(~plein, return_distances=False, return_indices=True)
        I = np.clip(I[tuple(k)], 0, 255).astype(np.uint8)[::-1]
        im = Image.fromarray(I)
        if taille != S:
            im = im.resize((taille, taille), Image.LANCZOS)
        o = io.BytesIO()
        im.save(o, 'WEBP', quality=q, method=6)
        return base64.b64encode(o.getvalue()).decode()
    # les sommets : un par couple (point, place dans la planche)
    K = np.concatenate([np.repeat(TP, 3)[:, None], np.round(V[T].reshape(-1, 3) * 6000), np.round(U.reshape(-1, 2) * 65535)], 1).astype(int)
    u, inv = np.unique(K, axis=0, return_inverse=True)
    F_ = inv.reshape(-1, 3)
    o = np.argsort(TP, kind='stable')
    b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    # la couleur moyenne à chaque sommet : pour ce qui dessine sans texture
    I = np.zeros((S, S, 3))
    I[plein] = C
    I = I[tuple(distance_transform_edt(~plein, return_distances=False, return_indices=True))]
    I = np.stack([gaussian_filter(I[..., c], 3) for c in range(3)], -1)
    xy = np.clip((u[:, 4:] / 65535 * S).astype(int), 0, S - 1)
    r = dict(n=[int((TP == i).sum()) for i in range(len(noms))], k=noms, v=b64(u[:, 1:4].astype('<i2')), u=b64(u[:, 4:].astype('<u2')), f=b64(F_[o].astype('<u2')),
             s=b64(np.clip(I[xy[:, 1], xy[:, 0]], 0, 255).astype(np.uint8)), c=image(C, S, 62), r=image(N * 127.5 + 127.5, S // 2, 74), m=image(M * 255, S // 4, 60))
    print(nom, len(T), 'triangles ·', ' '.join('%s %d Ko' % (x, len(r[x]) // 1024) for x in 'vufscrm'), flush=True)
    return r


# une paupière charnue autour d'un œil : c = centre, r = rayon de l'œil, haut et bas = l'ouverture (part du rayon), w = penchée
def paupiere(c, r, col, haut=.35, bas=-.5, w=0, lacet=0, k=.03, tri=None):
    return dict(g='p', tri=tri, c=c, r=r, col=col, haut=haut, bas=bas, w=w, lacet=lacet, k=k, sub=False)


degrade = lambda *a: None  # (les bêtes pas encore refaites)
BETES = {}
MATIERES = {}
YEUX = {}


def cuir(P, N, W, dos, y0, y1, ec=9., grosse=.02, teinte=.16, tache=None):
    """une peau de reptile : grosses écailles sur le dos, plis sur le ventre, grain partout → relief, couleur, brillance, part du dos"""
    d = lisse(y0, y1, P[:, 1] - .35 * N[:, 2] * (y1 - y0) + .12 * (nuage(P, 3) - .5)) * lisse(-.35, .35, N[:, 1] - .8 * N[:, 2] + .35)
    m = nuage(P, 2.6, 3)
    r1, b1, a1 = cellules(P, ec)
    r2, b2, a2 = cellules(P, ec * 2.6, d=1)
    e1 = np.sqrt(lisse(0, .42, b1))
    e2 = np.sqrt(lisse(0, .5, b2))
    plis = 1 - np.abs(2 * nuage(P * np.array([.5, 2.2, .5]), 5.5, 3, 4.) - 1) ** .6
    grain = bruit(P, 95)
    h = (m - .5) * .04 + d * (e1 * (.5 + .7 * a1)) * grosse + (1 - .6 * d) * e2 * grosse * .28 - (1 - d) * lisse(.45, .95, plis) * grosse * .9 + grain * .0011
    C = W * (.95 + .5 * m)[:, None]
    C = mele(C, dos, d * .85)
    C = C * (1 - teinte + 2 * teinte * np.where(d > .4, a1, a2))[:, None]
    sillon = d * (1 - e1) + (1 - d) * (.5 * (1 - e2) + .7 * lisse(.45, .95, plis))
    C = C * (1 - .5 * np.clip(sillon, 0, 1))[:, None]
    if tache is not None:
        q = lisse(.56, .62, nuage(P, 5.2, 3, 30)) * lisse(.1, .5, d + .25)
        C = mele(C, tache, q * .6)
    return h, C, np.clip(.22 + .35 * d * e1 + .12 * a2, 0, 1), d


# ---- le rôdeur : une grosse gueule sur deux pattes, qui traîne ses longs bras
R, RV, RS = 0xE0602C, 0xF7C48C, 0x5A2030
YEUX['rodeur'] = [((.27, 1.53, .36), .2, .3, -.62, .22), ((-.27, 1.5, .37), .16, .05, -.55, -.25)]


def bras_r(s):
    return [t([(s * .5, 1.18, 0), (s * .7, 1.0, .02), (s * .84, .84, .02)], [.17, .145, .1], R), e((s * .66, 1.08, .02), (.17, .15, .15), R, rz=s * -.7, k=.06),
            t([(s * .84, .86, .0), (s * .82, .6, .13), (s * .8, .42, .22)], [.105, .15, .11], R, k=.06), e((s * .86, .85, -.07), (.075, .09, .08), R, k=.05),
            e((s * .8, .31, .27), (.18, .16, .2), RS, k=.06), t([(s * .66, .36, .3), (s * .6, .24, .42)], [.065, .05], RS, k=.04),
            *[x for a in (-.11, 0, .11) for x in (t([(s * .8 + a, .28, .38), (s * .8 + a * 1.4, .21, .5), (s * .8 + a * 1.5, .1, .55)], [.07, .062, .05], RS, k=.03),
                                                    t([(s * .8 + a * 1.5, .12, .57), (s * .8 + a * 1.55, .05, .64), (s * .8 + a * 1.55, -.02, .65)], [.04, .026, .006], 0x1E1418, k=.012))]]


def jambe_r(s):
    return [t([(s * .27, .64, 0), (s * .32, .4, .06)], [.21, .16], R), t([(s * .32, .4, .07), (s * .3, .14, -.02)], [.14, .11], R, k=.06), e((s * .31, .1, .1), (.17, .1, .24), RS),
            *[t([(s * .31 + a, .08, .28), (s * .31 + a * 1.2, .05, .4)], [.06, .012], 0x1E1418, k=.02) for a in (-.1, 0, .1)]]


BETES['rodeur'] = {
    'corps': ([e((0, 1.02, 0), (.6, .62, .54), R), e((0, 1.42, -.12), (.44, .36, .42), R, k=.2), e((0, .84, .2), (.44, .4, .38), RV),
               # la lèvre et ses plis, les narines, les arcades
               t([(-.44, 1.02, .34), (-.24, 1.12, .52), (0, 1.15, .58), (.24, 1.12, .52), (.44, 1.02, .34)], [.07, .1, .11, .1, .07], R, k=.07),
               e((.07, 1.27, .56), (.075, .06, .07), R, k=.05), e((-.07, 1.27, .56), (.075, .06, .07), R, k=.05), e((.075, 1.27, .63), (.026, .02, .04), RS, k=.015, sub=True), e((-.075, 1.27, .63), (.026, .02, .04), RS, k=.015, sub=True),
               e((.27, 1.5, .22), (.25, .24, .2), R, k=.08), e((-.27, 1.47, .23), (.21, .2, .19), R, k=.08), t([(.08, 1.63, .47), (.3, 1.76, .42), (.48, 1.68, .28)], [.05, .075, .04], R, k=.05), t([(-.08, 1.55, .5), (-.29, 1.63, .45), (-.46, 1.55, .28)], [.05, .07, .04], R, k=.05),
               # les épaules, les pectoraux, l'échine
               *deux(e((.42, 1.2, -.02), (.22, .2, .22), R, k=.12), t([(.12, 1.7, -.25), (.2, 1.35, -.48), (.16, .95, -.5)], [.08, .11, .08], R, k=.09)), t([(0, 1.78, -.2), (0, 1.5, -.5), (0, 1.0, -.55)], [.06, .07, .06], RS, k=.05),
               e((0, .9, .56), (.4, .15, .34), 0x7A1826, k=.04, sub=True), t([(0, .75, -.42), (0, .62, -.72), (0, .78, -.98)], [.18, .1, .03], RS),
               e((.27, 1.53, .36), (.2, .2, .2), 0x2A1016, k=.01, sub=True), e((-.27, 1.5, .37), (.16, .16, .16), 0x2A1016, k=.01, sub=True),
               paupiere((.27, 1.53, .36), .2, R, .3, -.62, .22), paupiere((-.27, 1.5, .37), .16, R, .05, -.55, -.25)], 3000),
    'machoire': ([e((0, .74, .34), (.47, .19, .36), R), e((0, .66, .38), (.4, .16, .3), RV), t([(-.4, .85, .4), (-.24, .87, .6), (0, .87, .67), (.24, .87, .6), (.4, .85, .4)], [.05, .06, .065, .06, .05], R, k=.05), e((0, .88, .38), (.35, .1, .27), 0x7A1826, k=.035, sub=True),
                  t([(0, .8, .2), (0, .84, .42), (.03, .83, .58)], [.12, .12, .07], 0xC8445A, k=.03)], 1100),
    'brasG': (bras_r(1), 1000), 'brasD': (bras_r(-1), 1000), 'jambeG': (jambe_r(1), 420), 'jambeD': (jambe_r(-1), 420),
}


def chair(W, rouge=0x7A1826):
    # l'intérieur de la gueule : mouillé, sans écailles
    return lisse(70, 25, np.linalg.norm(W - hexa(rouge), axis=1))


def m_rodeur(k, P, N, W):
    h, C, g, d = cuir(P, N, W, 0x8A2436, 1.0, 1.75, tache=0xFFB04A)
    if k == 'machoire':
        d = d * 0
        h2, C2, g2, _ = cuir(P, N, W, R, 5, 6)
        h, C, g = h2, C2, g2
    b = np.maximum(chair(W), lisse(70, 25, np.linalg.norm(W - hexa(0xC8445A), axis=1)))
    griffe = lisse(40, 12, np.linalg.norm(W - hexa(0x1E1418), axis=1))
    v = nuage(P, 26, 3)
    C = mele(C, W * (.7 + .6 * v)[:, None], b)
    C = mele(C, np.outer(.7 + .7 * bruit(P * np.array([1, .1, 1]), 40), hexa(0x3A2A2E)), griffe)
    lis = np.maximum(b, griffe)
    return h * (1 - .8 * lis) + b * v * .008, C, np.maximum(g * (1 - lis), .95 * lis), np.zeros(len(P))


MATIERES['rodeur'] = m_rodeur
def pres(W, c, a=75, b=28):
    # ce qui a cette couleur de base
    return lisse(a, b, np.linalg.norm(W - hexa(c), axis=1))


def os_(P, W, axe=1):
    # corne, griffe, dent : stries en longueur, base sombre
    e_ = np.array([1., 1., 1.])
    e_[axe] = .12
    v = nuage(P * e_, 34, 3)
    return v * .007, W * (.62 + .62 * v)[:, None]


def poil(P, N, W, sens, f=70, fort=.011):
    # une fourrure : des mèches couchées dans le sens donné, qui ondulent
    F = np.array(sens, float)
    F = F / np.linalg.norm(F)
    F = F - (N @ F)[:, None] * N
    F /= np.linalg.norm(F, axis=1, keepdims=True) + 1e-6
    Q = P + .03 * (np.stack([nuage(P, 5, 2, k) for k in (0, 7, 13)], -1) - .5)
    # la mèche : le bruit est étiré le long du sens du poil (chaque point lit un peu en amont et en aval)
    s = sum(bruit(Q + F * q, f) for q in (-.045, -.03, -.015, 0, .015, .03, .045)) / 7
    g = sum(bruit(Q + F * q, f * .32, 40) for q in (-.09, -.06, -.03, 0, .03, .06, .09)) / 7
    s, g = np.clip((s - .5) * 2.6 + .5, 0, 1), np.clip((g - .5) * 2.4 + .5, 0, 1)
    h = fort * (.55 * s + 1.1 * g)
    return h, W * (.58 + .42 * s + .36 * g)[:, None], .1 + .16 * s


def finir(P, h, C, g, zones):
    # zones : [(part, relief, couleur, brillance)] posées par-dessus la peau
    for u, h2, C2, g2 in zones:
        h = h * (1 - u) + h2 * u
        C = C * (1 - u)[:, None] + C2 * u[:, None]
        g = g * (1 - u) + g2 * u
    return h, C, g


GUEULE, GRIFFE = 0x7A1826, 0x1E1418


def commun(P, W, h, C, g):
    v = nuage(P, 26, 3)
    a, b = pres(W, GUEULE, 60, 20), pres(W, GRIFFE, 40, 12)
    ho, Co = os_(P, W + 18)
    return finir(P, h, C, g, [(a, v * .008, W * (.7 + .6 * v)[:, None], .95), (b, ho, Co, .9)])


# ---- le coureur : un renard des dunes, tout en pattes et en oreilles
C, CV, CS = 0xF0A24A, 0xFFE9C4, 0x4A2A5E
NEZ = 0x1A1016
YEUX['coureur'] = [((.15, 1.53, .9), .115, .42, -.6, .42, .45)]


def patte(x, z, dz):
    a = z > 0
    q = [t([(x, .92, z), (x * 1.15, .55, z + dz)], [.15, .085], C), e((x * 1.02, .82, z - .03), (.13, .2, .17), C, k=.06), t([(x * 1.15, .56, z + dz), (x * 1.1, .3, z - dz * .7), (x * 1.1, .09, z + .04)], [.075, .05, .055], CS if not a else CS, k=.05),
         e((x * 1.1, .07, z + .1), (.08, .065, .11), CS, k=.05)]
    for o in (-.045, 0, .045):
        q += [e((x * 1.1 + o, .055, z + .2), (.03, .038, .05), CS, k=.02), t([(x * 1.1 + o, .06, z + .235), (x * 1.1 + o, .02, z + .285)], [.016, .004], GRIFFE, k=.006)]
    return q


BETES['coureur'] = {
    'corps': ([e((0, .95, .28), (.26, .32, .36), C), t([(0, .98, .1), (0, 1.0, -.4)], [.2, .2], C), e((0, .82, .34), (.2, .24, .28), CV), t([(0, 1.12, .45), (0, 1.38, .68)], [.18, .15], C), e((0, 1.08, .56), (.17, .22, .16), CV, k=.08),
               *deux(e((.17, 1.0, .3), (.13, .22, .18), C, k=.06), e((.14, 1.0, -.36), (.13, .2, .18), C, k=.06))], 1000),
    'tete': ([e((0, 1.5, .74), (.27, .23, .26), C), t([(0, 1.45, .9), (0, 1.37, 1.22)], [.13, .055], CV, k=.1), t([(0, 1.55, .9), (0, 1.43, 1.2)], [.07, .045], C, k=.06), *deux(e((.17, 1.38, .78), (.13, .1, .16), CV, k=.07), t([(.05, 1.63, .92), (.2, 1.68, .86), (.28, 1.62, .76)], [.035, .05, .03], C, k=.04)),
              e((0, 1.33, 1.1), (.13, .02, .2), GUEULE, k=.02, sub=True), e((0, 1.41, 1.28), (.06, .048, .05), NEZ, k=.015), *deux(e((.028, 1.405, 1.325), (.014, .012, .02), GUEULE, k=.008, sub=True)),
              *deux(t([(.17, 1.64, .7), (.36, 2.02, .6), (.46, 2.32, .5)], [.13, .13, .015], C, k=.06), e((.335, 1.95, .7), (.075, .23, .07), 0xE8806A, rz=-.45, k=.025, sub=True)),
              *deux(e((.15, 1.53, .9), (.115, .115, .115), 0x1A1016, k=.01, sub=True), paupiere((.15, 1.53, .9), .115, C, .42, -.6, .42, .45, k=.02))], 1700),
    'queue': ([t([(0, 1.0, -.45), (0, 1.1, -.8), (0, 1.38, -1.08), (0, 1.8, -1.12)], [.09, .17, .23, .03], C), t([(0, 1.5, -1.12), (0, 1.86, -1.1)], [.16, .015], CS, k=.08)], 460),
    'pattesA': (patte(.2, .38, .05) + patte(-.2, -.42, -.12), 900), 'pattesB': (patte(-.2, .38, .05) + patte(.2, -.42, -.12), 900),
}


def m_coureur(k, P, N, W):
    sens = {'queue': (0, 1, -.6), 'tete': (0, .35, -1)}.get(k, (0, -.8, -.6) if k == 'corps' else (0, -1, -.1))
    dos = lisse(1.02, 1.2, P[:, 1] + .08 * (nuage(P, 6) - .5)) * lisse(.2, .8, N[:, 1]) if k == 'corps' else lisse(1.72, 2.1, P[:, 1]) * lisse(.2, -.2, N[:, 2]) if k == 'tete' else np.zeros(len(P))
    W = mele(W, CS, np.clip(dos, 0, 1) * .85)
    # des rayures de sable sur les flancs
    if k in ('corps', 'queue'):
        r = lisse(.25, .6, np.sin(P[:, 2] * 26 + 5 * nuage(P, 4))) * lisse(.72, .95, P[:, 1])
        W = mele(W, 0xB8562A, r * .55)
    h, C_, g = poil(P, N, W, sens, 85 if k == 'tete' else 62, .007 if k == 'tete' else .014)
    v = nuage(P, 30, 3)
    h, C_, g = finir(P, h, C_, g, [(pres(W, 0xE8806A), v * .004, W * (.75 + .5 * v)[:, None], .3), (pres(W, NEZ, 50, 20) * (k == 'tete'), cellules(P, 60)[0] * -.002, W + 14, 1.)])
    h, C_, g = commun(P, W, h, C_, g)
    return h, C_, g, np.zeros(len(P))


MATIERES['coureur'] = m_coureur
# ---- le cracheur : un crapaud dont la gorge se gonfle d'acide
B, BV, BS = 0x1F9C86, 0xDDF0A8, 0x35246B
ACID = 0xB9F24A
YEUX['cracheur'] = [((.38, 1.29, .32), .19, .42, -.62, .16, .3)]


def pattes_c(s):
    q = [t([(s * .5, .55, -.2), (s * .74, .66, -.16)], [.22, .2], B), t([(s * .74, .68, -.14), (s * .92, .48, -.1), (s * .78, .16, .0)], [.19, .13, .085], B, k=.06), e((s * .8, .06, .08), (.12, .05, .16), BS, k=.05),
         t([(s * .46, .52, .32), (s * .7, .36, .42)], [.13, .1], B), t([(s * .7, .37, .42), (s * .62, .1, .52)], [.1, .06], B, k=.05), e((s * .62, .05, .58), (.1, .04, .11), BS, k=.04)]
    for a in (-.5, 0, .5):
        q += [t([(s * .8, .05, .16), (s * .82 + np.sin(a) * .22, .035, .14 + np.cos(a) * .24)], [.045, .03], BS, k=.03), e((s * .82 + np.sin(a) * .23, .04, .14 + np.cos(a) * .25), (.045, .03, .045), ACID, k=.015),
              t([(s * .62, .05, .62), (s * .63 + np.sin(a) * .17, .03, .6 + np.cos(a) * .18)], [.035, .024], BS, k=.025), e((s * .63 + np.sin(a) * .18, .035, .6 + np.cos(a) * .19), (.036, .026, .036), ACID, k=.012)]
    return q


BETES['cracheur'] = {
    'corps': ([e((0, .66, -.08), (.68, .5, .66), B), e((0, .92, .2), (.56, .32, .46), B, k=.16), e((0, .5, .24), (.55, .34, .46), BV), *deux(e((.37, 1.24, .2), (.24, .24, .22), B, k=.09), t([(.18, 1.1, .5), (.1, 1.0, .64)], [.05, .04], B, k=.05), e((.09, 1.02, .665), (.02, .016, .03), GUEULE, k=.01, sub=True)),
               t([(-.52, .84, .3), (-.3, .9, .56), (0, .93, .65), (.3, .9, .56), (.52, .84, .3)], [.05, .06, .06, .06, .05], B, k=.05), e((0, .86, .66), (.52, .05, .34), GUEULE, k=.02, sub=True),
               *deux(e((.42, .9, -.3), (.16, .13, .16), BS, k=.06), e((.2, 1.08, -.34), (.13, .11, .13), BS, k=.06), e((.56, .64, -.38), (.12, .11, .12), BS, k=.06), e((.44, 1.0, .0), (.09, .06, .12), BS, k=.05)),
               *deux(e((.38, 1.29, .32), (.19, .19, .19), 0x1A1016, k=.01, sub=True), paupiere((.38, 1.29, .32), .19, B, .42, -.62, .16, .3, k=.025))], 2500),
    'gorge': ([e((0, .5, .46), (.38, .3, .3), ACID), *deux(e((.2, .44, .58), (.14, .12, .13), 0xD8FF7A, k=.06))], 400),
    'pattesG': (pattes_c(1), 1150), 'pattesD': (pattes_c(-1), 1150),
}


def m_cracheur(k, P, N, W):
    d = lisse(.55, 1.0, P[:, 1] + .15 * N[:, 1]) if k == 'corps' else lisse(-.3, .5, N[:, 1])
    r, b, a = cellules(P, 11)
    verrue = np.clip(1 - (r / .62) ** 2, 0, 1) ** .7 * np.where(a > .35, 1, .35) * d
    r2, b2, a2 = cellules(P, 34, d=1)
    m = nuage(P, 3, 3)
    h = verrue * .021 + np.sqrt(lisse(0, .5, b2)) * .0035 + (m - .5) * .03
    C_ = W * (.85 + .4 * m)[:, None]
    # les grandes taches cerclées d'or
    q = nuage(P, 3.3, 2, 21) + .06 * (nuage(P, 14) - .5)
    u = np.clip(d + .15, 0, 1) * (1 - pres(W, BV, 110, 60))
    C_ = mele(C_, 0x1A2E66, lisse(.55, .575, q) * u * .92)
    C_ = mele(C_, 0xF4D34A, lisse(.525, .545, q) * lisse(.575, .555, q) * u)
    C_ = mele(C_, 0xF2A24A, verrue * .3)
    g = .55 + .35 * a2
    lu = np.zeros(len(P))
    z = np.maximum(pres(W, ACID, 90, 40), pres(W, 0xD8FF7A, 90, 40))
    v = 1 - np.abs(2 * nuage(P, 6, 3, 3) - 1)
    ve = lisse(.86, .95, v)
    C2 = mele(mele(W * (.75 + .5 * nuage(P, 9))[:, None], 0x3F8F2A, ve * .75), 0xF4FFC0, lisse(.6, .85, 1 - r / .8) * .35)
    h, C_, g = finir(P, h, C_, g, [(z, ve * .007, C2, 1.)])
    lu = z * (.55 - .4 * ve)
    h, C_, g = commun(P, W, h, C_, g)
    return h, C_, g, lu


MATIERES['cracheur'] = m_cracheur
# ---- le gonfleur : un ballon inquiet, prêt à éclater
G, GV, GS = 0xE2566E, 0xFFD2A0, 0x7E2352
YEUX['gonfleur'] = [((.2, 1.24, .72), .17, .55, -.62, -.3, .2), ((-.2, 1.24, .72), .145, .45, -.55, .3, -.2)]
BUBONS = [(3.6, .3, .17), (4.4, .75, .2), (5.3, .2, .15), (4.7, -.1, .2), (5.9, .62, .16), (3.3, -.25, .13), (2.9, .72, .15), (.05, -.3, .13)]


def main_g(s):
    return [t([(s * .72, .92, .2), (s * .98, .8, .34)], [.12, .075], G), e((s * 1.02, .78, .38), (.1, .09, .1), GS, k=.04), *[t([(s * 1.02 + a * .6, .78, .44), (s * 1.02 + a, .74, .55)], [.042, .032], GS, k=.025) for a in (-.07, 0, .07)]]


def pied_g(s):
    return [t([(s * .32, .4, .02), (s * .34, .14, .06)], [.18, .12], G), e((s * .35, .09, .14), (.17, .09, .2), GS, k=.05), *[e((s * .35 + a, .06, .33), (.055, .05, .06), GS, k=.025) for a in (-.1, 0, .1)]]


BETES['gonfleur'] = {
    'corps': ([e((0, 1.02, 0), (.84, .82, .8), G), e((0, .84, .26), (.62, .58, .6), GV), *deux(e((.42, 1.0, .58), (.23, .19, .2), G, k=.1)), e((0, 1.86, -.06), (.17, .17, .17), G, k=.14), e((0, 2.02, -.06), (.1, .1, .1), GUEULE, k=.03, sub=True), t([(-.12, 1.98, -.06), (0, 2.0, .06), (.12, 1.98, -.06), (0, 2.0, -.18), (-.12, 1.98, -.06)], [.035] * 5, GS, k=.03),
               t([(-.14, .96, .84), (0, .99, .87), (.14, .96, .84), (.1, .86, .84), (0, .84, .86), (-.1, .86, .84), (-.14, .96, .84)], [.035] * 7, 0xB03A5A, k=.04), e((0, .92, .88), (.13, .06, .14), GUEULE, k=.02, sub=True),
               t([(.06, 1.44, .74), (.22, 1.42, .72), (.36, 1.32, .66)], [.03, .045, .03], G, k=.04), t([(-.06, 1.44, .74), (-.2, 1.44, .73), (-.36, 1.36, .66)], [.03, .045, .03], G, k=.04),
               *[e((.82 * np.cos(a) * np.cos(b), 1.02 + .8 * np.sin(b), .78 * np.sin(a) * np.cos(b)), (r, r, r), 0xFFB03A, k=.05) for a, b, r in BUBONS],
               e((.2, 1.24, .72), (.17, .17, .17), 0x1A1016, k=.01, sub=True), e((-.2, 1.24, .72), (.145, .145, .145), 0x1A1016, k=.01, sub=True),
               paupiere((.2, 1.24, .72), .17, G, .55, -.62, -.3, .2, k=.025), paupiere((-.2, 1.24, .72), .145, G, .45, -.55, .3, -.2, k=.025)], 3200),
    'mainG': (main_g(1), 420), 'mainD': (main_g(-1), 420), 'piedG': (pied_g(1), 420), 'piedD': (pied_g(-1), 420),
}


def m_gonfleur(k, P, N, W):
    m = nuage(P, 2.4, 3)
    r2, b2, a2 = cellules(P, 30, d=1)
    v = 1 - np.abs(2 * nuage(P, 3.6, 4, 3) - 1)
    ve = lisse(.9, .975, v)
    v2 = lisse(.9, .97, 1 - np.abs(2 * nuage(P, 9, 3, 8) - 1)) * .5
    h = ve * .013 + v2 * .004 + np.sqrt(lisse(0, .5, b2)) * .002 + (m - .5) * .03 + bruit(P, 95) * .001
    C_ = W * (.86 + .4 * m)[:, None]
    haut = lisse(1.25, 1.9, P[:, 1]) * (k == 'corps')
    C_ = mele(C_, GS, haut * .55)
    C_ = mele(C_, 0x6A1F66, np.maximum(ve * .75, v2 * .6))
    q = lisse(.6, .66, nuage(P, 6.5, 2, 21)) * .5
    C_ = mele(C_, 0xFFE0B8, q * lisse(1.0, 1.5, P[:, 1]))
    g = .7 + .25 * a2
    z = pres(W, 0xFFB03A, 95, 45)
    r, b, a = cellules(P, 16, d=2)
    C2 = mele(W * (.7 + .5 * nuage(P, 12))[:, None], 0xFFF6B0, np.clip(1 - r / .6, 0, 1))
    h, C_, g = finir(P, h, C_, g, [(z, np.clip(1 - (r / .7) ** 2, 0, 1) * .012, C2, 1.)])
    h, C_, g = commun(P, W, h, C_, g)
    return h, C_, g, z * .8


MATIERES['gonfleur'] = m_gonfleur
# ---- le fouisseur : une taupe en armure, le nez en étoile
F, FV, FS = 0x5D6296, 0xE0C8C4, 0x2E2A4A
FER, OSS, ROSE = 0xB05A34, 0xF0DFBC, 0xE8909A
YEUX['fouisseur'] = [((.2, 1.42, .43), .085, .4, -.6, .35, .3)]


def griffe_f(s):
    return [t([(s * .45, 1.0, .05), (s * .72, .9, .14)], [.17, .15], F), t([(s * .72, .9, .14), (s * .79, .76, .4)], [.13, .15], F, k=.05), e((s * .78, .7, .5), (.24, .12, .19), FS, k=.06), e((s * .78, .66, .44), (.17, .06, .14), ROSE, k=.04),
            *[t([(s * .78 + x, .69, .6), (s * .78 + x * 1.25, .62, .8), (s * .78 + x * 1.3, .5, .96), (s * .78 + x * 1.2, .36, 1.05)], [.062, .058, .038, .004], OSS, k=.018) for x in (-.18, -.06, .06, .18)]]


BETES['fouisseur'] = {
    'corps': ([e((0, .78, -.06), (.56, .7, .52), F), e((0, 1.36, .1), (.4, .36, .4), F, k=.2), e((0, .7, .22), (.42, .5, .36), FV), t([(0, 1.3, .4), (0, 1.24, .7)], [.2, .11], ROSE, k=.09), t([(0, .4, -.45), (0, .22, -.7), (0, .3, -.95)], [.13, .07, .02], ROSE),
               e((0, 1.13, .5), (.11, .025, .12), GUEULE, k=.02, sub=True), *deux(e((.04, 1.25, .8), (.02, .022, .03), GUEULE, k=.01, sub=True), t([(.09, 1.5, .5), (.2, 1.53, .48), (.3, 1.46, .38)], [.03, .04, .025], F, k=.03),
                                                                                e((.2, 1.42, .43), (.085, .085, .085), 0x1A1016, k=.01, sub=True), paupiere((.2, 1.42, .43), .085, F, .4, -.6, .35, .3, k=.015))], 1900),
    'casque': ([e((0, 1.5, .02), (.47, .33, .47), FER), e((0, 1.3, .08), (.5, .2, .52), FER, k=.03, sub=True), t([(0, 1.7, .38), (0, 1.86, 0), (0, 1.66, -.38)], [.045, .085, .045], OSS, k=.03), *deux(t([(.3, 1.6, .28), (.34, 1.7, 0), (.3, 1.6, -.28)], [.03, .045, .03], FER, k=.03)),
                t([(-.42, 1.47, .22), (0, 1.5, .5), (.42, 1.47, .22)], [.045, .05, .045], FER, k=.03),
                *[t([(x, 1.76 - abs(x) * .45, z), (x * 1.2, 1.8 - abs(x) * .4 + h * .5, z - .05), (x * 1.5, 1.8 - abs(x) * .4 + h, z - .14)], [.065, .045, .005], OSS, k=.02) for x, z, h in ((0, .02, .32), (-.25, -.04, .24), (.25, -.04, .24))]], 1100),
    'griffeG': (griffe_f(1), 1050), 'griffeD': (griffe_f(-1), 1050),
    'pieds': (deux(t([(.26, .32, 0), (.28, .1, .08)], [.17, .1], F), e((.29, .07, .16), (.13, .065, .17), ROSE, k=.04), *[t([(.29 + a, .06, .3), (.29 + a * 1.2, .02, .4)], [.035, .006], OSS, k=.015) for a in (-.08, 0, .08)]), 600),
}


def m_fouisseur(k, P, N, W):
    d = lisse(.2, .9, N[:, 1] - .7 * N[:, 2] + .3)
    h, C_, g = poil(P, N, mele(W, FS, d * .55 * pres(W, F, 110, 60)), (0, -1, -.35), 58, .013)
    m = nuage(P, 22, 3)
    r, b, a = cellules(P, 26, d=2)
    h, C_, g = finir(P, h, C_, g, [(pres(W, ROSE, 80, 40), np.sqrt(lisse(0, .4, b)) * .006, W * (.75 + .5 * m)[:, None], .7), (pres(W, FS, 40, 15) * ('griffe' in k), np.sqrt(lisse(0, .4, b)) * .008, W * (.8 + .7 * a)[:, None], .5)])
    # le casque : du fer martelé, rouillé, fendu
    r, b, a = cellules(P, 6.5, d=3)
    r2, b2, _ = cellules(P, 24, d=1)
    fente = lisse(.05, .0, b)
    rouille = lisse(.42, .62, nuage(P, 7, 4))
    Cf = mele(mele(np.outer(.75 + .5 * m, hexa(0x7A6E78)), 0xB8501E, rouille * .85) * (.8 + .4 * a)[:, None], 0x2A1420, fente * .8)
    ho, Co = os_(P, W)
    h, C_, g = finir(P, h, C_, g, [(pres(W, FER, 90, 40), -fente * .014 + r2 * .006 + rouille * m * .006, Cf, .95 - .75 * rouille), (pres(W, OSS, 70, 25), ho, Co, .75)])
    h, C_, g = commun(P, W, h, C_, g)
    return h, C_, g, np.zeros(len(P))


MATIERES['fouisseur'] = m_fouisseur
# ---- le volant : une raie des sables, un seul œil, qui rame dans l'air
V, VV, VS = 0x7A48D8, 0x9FF0E4, 0x2A1862
YEUX['volant'] = [((0, 1.15, .52), .2, .45, -.6, 0, 0)]


def aile(s):
    return [t([(s * .26, 1.02, .12), (s * .72, 1.12, .02), (s * 1.28, 1.0, -.24)], [.12, .075, .012], V, k=.07), t([(s * .26, 1.0, -.12), (s * .62, 1.05, -.3), (s * .98, .96, -.56)], [.1, .06, .01], V, k=.07),
            t([(s * .26, 1.0, -.02), (s * .7, 1.09, -.13), (s * 1.12, .99, -.4)], [.1, .055, .01], V, k=.07), t([(s * .24, .99, -.25), (s * .45, 1.0, -.45), (s * .6, .95, -.68)], [.08, .05, .01], V, k=.09)]


BETES['volant'] = {
    'corps': ([e((0, 1.0, .05), (.36, .27, .52), V), e((0, .9, .1), (.3, .2, .44), VV), e((0, 1.1, .36), (.28, .26, .26), V, k=.12), *deux(t([(.16, 1.02, .5), (.24, 1.0, .82), (.16, .96, 1.0)], [.09, .055, .008], VS, k=.05), t([(.1, 1.24, .1), (.13, 1.2, -.2), (.08, 1.08, -.5)], [.035, .045, .02], V, k=.06), e((.27, .97, .32), (.02, .06, .015), GUEULE, k=.02, sub=True), e((.29, .97, .24), (.02, .055, .015), GUEULE, k=.02, sub=True)),
               e((0, .84, .5), (.2, .05, .2), GUEULE, k=.025, sub=True), t([(0, 1.0, -.4), (0, 1.02, -.8), (.04, 1.1, -1.2), (0, 1.32, -1.52)], [.13, .07, .045, .012], V),
               e((0, 1.15, .52), (.2, .2, .2), 0x1A1016, k=.01, sub=True), paupiere((0, 1.15, .52), .2, V, .45, -.6, 0, 0, k=.025)], 1900),
    'aileG': (aile(1), 760), 'aileD': (aile(-1), 760),
    'filaments': (deux(t([(.12, .8, .1), (.17, .62, .06), (.15, .42, .0), (.1, .22, -.1)], [.045, .03, .03, .006], VV), t([(.2, .84, -.16), (.28, .64, -.22), (.27, .46, -.34), (.2, .34, -.44)], [.04, .026, .026, .006], VV)), 460),
}


def m_volant(k, P, N, W):
    m = nuage(P, 4, 3)
    r2, b2, a2 = cellules(P, 40, d=1)
    dos = lisse(-.1, .6, N[:, 1])
    C_ = mele(W * (.8 + .5 * m)[:, None], VS, dos * lisse(.45, .6, nuage(P, 4.5, 3, 5)) * .8)
    h = np.sqrt(lisse(0, .5, b2)) * .003 + m * .015
    g = .5 + .4 * a2
    # les membranes : des nervures ; partout sur le dos, des points et des lignes qui luisent
    v = 1 - np.abs(2 * nuage(P * np.array([.6, 1, 1.6]), 9, 3, 3) - 1)
    ve = lisse(.88, .96, v) * (1. if 'aile' in k else .35)
    h = h + ve * .006
    C_ = mele(C_, 0xC05AD8, ve * .6)
    r, b, a = cellules(P, 13, d=4)
    pt = lisse(.3, .18, r) * np.where(a > .55, 1, 0) * dos
    x = np.abs(P[:, 0])
    ligne = lisse(.018, .006, np.abs(x - .2 - .05 * np.sin(P[:, 2] * 14))) * dos * (k == 'corps') * lisse(.2, .0, P[:, 2])
    lu = np.clip(pt + ligne, 0, 1)
    C_ = mele(C_, 0x6CFFF0, lu)
    ventre = pres(W, VV, 120, 60)
    C_ = mele(C_, W * (.7 + .5 * nuage(P, 14))[:, None], ventre * (1 - lu) * .6)
    lu = np.maximum(lu, .35 * ventre * (k == 'filaments'))
    h, C_, g = commun(P, W, h, C_, g)
    return h, C_, g, lu


MATIERES['volant'] = m_volant
# ---- la brute : un gorille de roche, minuscule tête, poings énormes
S_, SV, SS = 0x8A94A6, 0xD98A4A, 0x3E4256
YEUX['brute'] = [((.135, 1.76, .78), .075, .3, -.6, .5, .1)]


def bras(s):
    q = [e((s * .72, 1.72, .02), (.37, .36, .36), S_), e((s * .82, 1.92, -.02), (.3, .16, .3), SS, k=.05), t([(s * .84, 1.6, .04), (s * 1.06, 1.12, .12)], [.25, .17], S_), e((s * .96, 1.42, .16), (.2, .24, .18), S_, k=.06), t([(s * 1.06, 1.16, .1), (s * 1.02, .68, .3)], [.19, .27], S_, k=.05), e((s * 1.14, .92, .16), (.17, .24, .2), SS, k=.05),
         e((s * 1.02, .45, .36), (.34, .3, .32), SS, k=.08)]
    for i, x in enumerate((-.24, -.08, .08, .24)):
        q += [e((s * 1.02 + x, .42, .62), (.09, .12, .11), SS, k=.025), e((s * 1.02 + x, .26, .58), (.082, .09, .12), SS, k=.025)]
    return q + [t([(s * .74, .42, .5), (s * .82, .3, .66)], [.1, .075], SS, k=.03)]


def jambe_b(s):
    return [t([(s * .3, .8, 0), (s * .37, .5, .06)], [.28, .23], S_), t([(s * .37, .5, .05), (s * .36, .22, .0)], [.21, .2], S_, k=.05), e((s * .38, .5, .22), (.14, .13, .08), SS, k=.05), e((s * .37, .13, .08), (.24, .13, .28), SS, k=.06), *[e((s * .37 + a, .09, .34), (.09, .085, .1), SS, k=.025) for a in (-.15, 0, .15)]]


BETES['brute'] = {
    'corps': ([e((0, 1.55, -.06), (.72, .56, .5), S_), e((0, .98, 0), (.46, .42, .4), S_, k=.2), *deux(e((.2, 1.5, .36), (.24, .2, .14), SV, k=.05)), *[x for y in (1.22, 1.04, .88) for x in deux(e((.13, y, .33), (.14, .095, .1), SV, k=.035))], e((0, 1.92, -.3), (.6, .36, .4), SS, k=.1), *deux(e((.42, 1.98, -.1), (.24, .18, .26), SS, k=.05), e((.3, 1.5, -.42), (.24, .34, .16), S_, k=.06)), e((0, .66, .1), (.3, .16, .3), SS, k=.06)], 1900),
    'tete': ([e((0, 1.72, .54), (.3, .27, .28), S_), t([(-.27, 1.84, .7), (0, 1.86, .82), (.27, 1.84, .7)], [.075, .09, .075], SS, k=.04), e((0, 1.93, .52), (.13, .14, .26), SS, k=.06), e((0, 1.56, .68), (.3, .16, .24), SV, k=.07), e((0, 1.72, .87), (.09, .07, .07), S_, k=.04), *deux(e((.04, 1.71, .94), (.024, .02, .03), GUEULE, k=.012, sub=True), e((.28, 1.7, .5), (.05, .08, .06), SV, k=.03)),
              e((0, 1.63, .88), (.23, .035, .16), GUEULE, k=.02, sub=True), *deux(e((.135, 1.76, .78), (.075, .075, .075), 0x1A1016, k=.01, sub=True), paupiere((.135, 1.76, .78), .075, S_, .3, -.6, .5, .1, k=.012))], 1500),
    'brasG': (bras(1), 1300), 'brasD': (bras(-1), 1300), 'jambeG': (jambe_b(1), 460), 'jambeD': (jambe_b(-1), 460),
}


def m_brute(k, P, N, W):
    # des plaques de roche fendues ; au fond des fentes, une lueur violette
    r, b, a = cellules(P + .05 * (np.stack([nuage(P, 7, 2, q) for q in (0, 7, 13)], -1) - .5), 4.6, d=3)
    m, f_ = nuage(P, 9, 4), nuage(P, 30, 3)
    roc = np.maximum(pres(W, S_, 90, 40), pres(W, SS, 70, 30))
    creux = lisse(.13, .0, b)
    cr2 = lisse(.93, .985, 1 - np.abs(2 * nuage(P, 6, 3, 9) - 1))
    h = (a - .5) * .03 * lisse(.04, .16, b) - creux * .03 + m * .02 + f_ * .006 - cr2 * .012
    C_ = W * (.68 + .3 * m + .3 * f_)[:, None] * (.8 + .45 * a)[:, None]
    lichen = lisse(.6, .68, nuage(P, 7, 3, 33)) * lisse(-.1, .5, N[:, 1])
    C_ = mele(C_, 0xD99A3E, lichen * .55)
    C_ = mele(C_, 0x1C1626, np.maximum(creux, cr2 * .8) * .9)
    lu = lisse(.045, .0, b) * lisse(.45, .6, nuage(P, 2.5, 2, 50))
    C_ = mele(C_, 0xB46BFF, lu)
    g = .12 + .22 * f_
    # le ventre et le museau : un cuir épais
    h2, C2, g2, _ = cuir(P, N, W, 0x7A3E22, 9, 10)
    h, C_, g = h * roc + h2 * (1 - roc), C2 * (1 - roc)[:, None] + C_ * roc[:, None], g * roc + g2 * (1 - roc)
    h, C_, g = commun(P, W, h, C_, g)
    return h, C_, g, lu * roc


MATIERES['brute'] = m_brute
# ---- le géant : une montagne cornue, une fournaise dans le ventre
T_, TV, TS = 0xB02430, 0xE8794A, 0x35172B
LAVE = 0xFF9A2E
YEUX['geant'] = [((.18, 2.64, .82), .095, .3, -.6, .55, .15)]


def brasg(s):
    return [e((s * .92, 2.42, 0), (.42, .4, .4), T_), e((s * 1.0, 2.62, -.02), (.34, .2, .34), TS, k=.06), t([(s * 1.02, 2.3, 0), (s * 1.34, 1.66, .08)], [.29, .19], T_), e((s * 1.24, 2.02, .14), (.22, .3, .2), T_, k=.07), t([(s * 1.34, 1.7, .06), (s * 1.24, .98, .38)], [.21, .26], T_, k=.06), e((s * 1.42, 1.36, .14), (.17, .32, .2), TS, k=.07), e((s * 1.22, .8, .48), (.29, .22, .27), TS, k=.08),
            *[x for i, a in enumerate((-.24, -.08, .08, .24)) for x in (t([(s * 1.22 + a, .74, .66), (s * 1.22 + a * 1.15, .58, .8)], [.1, .085], TS, k=.03), t([(s * 1.22 + a * 1.15, .56, .83), (s * 1.22 + a * 1.2, .42, .98), (s * 1.22 + a * 1.2, .26, 1.02)], [.07, .045, .005], OSS, k=.015))]]


def jambe_g(s):
    return [t([(s * .42, .95, 0), (s * .52, .6, .1)], [.4, .31], T_), t([(s * .52, .6, .08), (s * .52, .24, -.02)], [.28, .24], T_, k=.06), e((s * .54, .62, .34), (.17, .15, .1), TS, k=.05), e((s * .53, .14, .12), (.31, .15, .36), TS, k=.07),
            *[t([(s * .53 + a, .12, .42), (s * .53 + a * 1.15, .07, .58), (s * .53 + a * 1.15, .01, .66)], [.09, .06, .006], OSS, k=.02) for a in (-.18, 0, .18)]]


BETES['geant'] = {
    'corps': ([e((0, 2.1, -.1), (.92, .74, .64), T_), e((0, 1.3, .02), (.8, .68, .66), T_, k=.25), e((0, 2.6, -.34), (.7, .4, .46), TS, k=.18), *deux(e((.33, 2.18, .42), (.36, .26, .2), T_, k=.06), e((.62, 1.5, .3), (.16, .5, .3), T_, k=.09), e((.45, 1.9, -.55), (.32, .5, .2), T_, k=.08)),
               e((0, 1.36, .62), (.56, .34, .5), LAVE, k=.05, sub=True), t([(-.6, 1.5, .42), (-.4, 1.74, .6), (0, 1.82, .68), (.4, 1.74, .6), (.6, 1.5, .42)], [.08, .1, .11, .1, .08], TV, k=.05), t([(-.6, 1.3, .42), (-.4, 1.0, .6), (0, .92, .68), (.4, 1.0, .6), (.6, 1.3, .42)], [.08, .1, .11, .1, .08], TV, k=.05),
               t([(0, .95, -.5), (0, .6, -1.0), (0, .62, -1.35), (0, .85, -1.6)], [.34, .2, .12, .02], TS)], 2500),
    'tete': ([e((0, 2.62, .5), (.4, .36, .38), T_), t([(-.36, 2.74, .7), (-.14, 2.73, .9), (0, 2.76, .93), (.14, 2.73, .9), (.36, 2.74, .7)], [.08, .1, .09, .1, .08], TS, k=.045), t([(0, 2.5, .72), (0, 2.44, .98)], [.24, .18], TV, k=.08), e((0, 2.55, 1.08), (.13, .07, .1), T_, k=.05), *deux(e((.07, 2.55, 1.15), (.032, .028, .05), GUEULE, k=.015, sub=True), e((.33, 2.52, .62), (.1, .16, .16), T_, k=.06)),
              e((0, 2.38, 1.04), (.25, .055, .22), GUEULE, k=.025, sub=True), t([(-.12, 2.3, 1.06), (0, 2.24, 1.12), (.12, 2.3, 1.06)], [.05, .06, .05], TV, k=.04),
              *deux(t([(.3, 2.84, .42), (.54, 2.95, .34), (.8, 3.1, .4), (.97, 3.38, .58), (.9, 3.62, .78), (.8, 3.74, .9)], [.17, .155, .125, .09, .05, .006], OSS, k=.04), e((.18, 2.64, .82), (.095, .095, .095), 0x1A1016, k=.01, sub=True), paupiere((.18, 2.64, .82), .095, T_, .3, -.6, .55, .15, k=.015))], 2100),
    'brasG': (brasg(1), 1300), 'brasD': (brasg(-1), 1300), 'jambeG': (jambe_g(1), 560), 'jambeD': (jambe_g(-1), 560),
}


def m_geant(k, P, N, W):
    h, C_, g, d = cuir(P, N, W, TS, .3, .9 if 'jambe' in k else 2.6, ec=5.5, grosse=.034)
    # la lave sous la peau : des fissures qui rougeoient, plus vives près du ventre
    v = 1 - np.abs(2 * nuage(P, 2.6, 4, 9) - 1)
    pres_f = np.exp(-(np.linalg.norm(P - np.array([0, 1.45, .4]), axis=1) / .95) ** 2)
    s = .975 - .05 * pres_f
    fi = lisse(s, s + .018, v) * (1 - pres(W, OSS, 90, 50))
    h = h - fi * .03
    C_ = mele(C_, 0x2A0A10, lisse(s - .06, s, v) * .6 * (1 - pres(W, OSS, 90, 50)))
    C_ = mele(C_, 0xFF8A1E, fi)
    lu = fi
    # la corne : des anneaux
    ho, Co = os_(P, W)
    L_ = np.linalg.norm(P - np.array([0, 2.84, .42]) * np.array([1, 1, 1]), axis=1)
    an = .5 + .5 * np.sin(L_ * 62 + 4 * nuage(P, 6))
    bout = lisse(.75, 1.15, L_) if k == 'tete' else np.zeros(len(P))
    z = pres(W, OSS, 80, 30)
    h, C_, g = finir(P, h, C_, g, [(z, ho + (an * .012 if k == 'tete' else 0), mele(Co * (.72 + .28 * an)[:, None], 0x2A1A1C, bout * .8), .7)])
    r, b, a = cellules(P, 9, d=6)
    f = pres(W, LAVE, 40, 18)
    braise = lisse(.0, .35, b)
    C2 = mele(np.outer(1.1 - .3 * r, hexa(0xFFC24A)), 0x5A1410, braise * .75)
    h, C_, g = finir(P, h, C_, g, [(f, braise * .02, C2, .4)])
    lu = np.maximum(lu, f * (1 - .8 * braise))
    h, C_, g = commun(P, W, h, C_, g)
    return h, C_, g, lu


MATIERES['geant'] = m_geant


# la planche des yeux : 4 × 2 cases ; iris (dedans, dehors), blanc de l'œil, pupille fendue ou ronde, lueur
IRIS = [(0xFFE27A, 0xC2570E, 0xE9C9A0, .30, .55), (0xB8FBFF, 0x1A7FB0, 0xF3EADB, .22, .8), (0xFFD16A, 0xC0450A, 0x9FB07A, .2, .6), (0xD6F7FF, 0x2F86B8, 0xFFF1E6, 1, .3),
        (0xFFB0B8, 0xA3122E, 0x3A2A34, 1, .7), (0xFFE9A0, 0xB8640A, 0xF6EBDD, 1, .5), (0xFFC46A, 0xA8480A, 0x5A5148, 1, .9), (0xFFF0A0, 0xE0500A, 0x40181A, .25, 1.),
        (0xFFFFFF, 0xE8F2F6, 0xFFFFFF, 0, .35), (0xFF7A3A, 0xB80E14, 0xF2C23A, .22, 1.)]  # 8 : le requin (blanc, sans pupille) ; 9 : le dragon


# ---- le requin bleu de l'associé : debout sur sa queue, la grande gueule en dents de scie, les yeux en triangle, la cicatrice recousue
B, BB, BF = 0x2E86CF, 0xDDE9EE, 0x174C86
OEIL_R = [(-.72, -.36), (.5, -.7), (.62, .62)]


def nage(s):
    return [t([(s * .28, 1.08, -.06), (s * .6, 1.07, -.14), (s * .9, 1.0, -.34), (s * 1.15, .92, -.62)], [.21, .2, .12, .012], B, k=.08, plat=((0, 1, .12), .26))]


BETES['requin'] = {
    'corps': ([e((0, 1.68, -.02), (.5, .38, .62), B), e((0, 1.58, .42), (.43, .27, .4), B, k=.16), e((0, 1.5, -.3), (.42, .46, .42), B, k=.2),
               t([(0, 1.4, -.24), (0, 1.05, -.16), (0, .72, -.13)], [.4, .33, .24], B, k=.16), e((0, 1.06, .02), (.2, .36, .2), BB, k=.08),
               # le museau et ses narines, la lèvre, les arcades en colère, l'échine
               e((0, 1.6, .76), (.2, .12, .1), B, k=.12), *deux(e((.13, 1.55, .815), (.032, .02, .03), GUEULE, k=.02, sub=True, rz=.5),
                    t([(.04, 1.4, .79), (.24, 1.4, .7), (.4, 1.38, .48), (.44, 1.36, .26)], [.05, .055, .05, .03], B, k=.05),
                    t([(.1, 1.63, .74), (.27, 1.76, .62), (.44, 1.84, .4)], [.03, .05, .03], B, k=.07),
                    # les ouïes, la cicatrice et ses bords gonflés
                    *[t([(.4 - i * .012, 1.28 - i * .02, -.1 - i * .09), (.455 - i * .03, 1.14, -.13 - i * .09), (.36 - i * .02, .98, -.12 - i * .08)], [.012, .02, .01], BF, k=.025, sub=True) for i in range(4)],
                    t([(.5, 1.66, .2), (.53, 1.68, .0), (.51, 1.7, -.22)], [.03, .04, .03], B, k=.04), t([(.515, 1.66, .23), (.565, 1.68, .0), (.535, 1.7, -.25)], [.008, .022, .008], GUEULE, k=.02, sub=True),
                    e((.27, 1.6, .45), (.25, .25, .25), BF, k=.01, sub=True), paupiere((.27, 1.6, .45), .25, B, w=.08, lacet=.5, k=.035, tri=OEIL_R)),
               e((0, 1.26, .42), (.41, .13, .46), GUEULE, k=.03, sub=True),
               # l'aileron du dos, la nageoire de la nuque
               t([(0, 1.98, .02), (0, 2.18, -.1), (0, 2.36, -.24), (0, 2.5, -.33)], [.2, .15, .08, .01], B, k=.09, plat=((1, 0, 0), .24)),
               t([(0, 1.62, -.58), (0, 1.84, -.74), (0, 2.1, -.95)], [.17, .11, .01], B, k=.09, plat=((1, 0, 0), .3))], 4200),
    'machoire': ([t([(-.42, 1.24, .02), (-.4, 1.15, .4), (-.22, 1.13, .68), (0, 1.13, .76), (.22, 1.13, .68), (.4, 1.15, .4), (.42, 1.24, .02)], [.05, .075, .08, .085, .08, .075, .05], BB, k=.05), e((0, 1.07, .34), (.38, .13, .4), BB), e((0, 1.2, .34), (.33, .1, .36), GUEULE, k=.035, sub=True),
                  t([(0, 1.12, .1), (0, 1.16, .36), (.02, 1.17, .56)], [.12, .13, .07], 0xC8445A, k=.03)], 1300),
    'queue': ([t([(0, .86, -.13), (0, .55, -.1), (0, .28, -.06)], [.275, .18, .085], B, k=.1), e((0, .62, .05), (.12, .3, .09), BB, k=.07),
               *deux(t([(.02, .3, -.06), (.2, .2, -.06), (.38, .08, -.02), (.54, -.0, .05)], [.09, .1, .065, .008], B, k=.06, plat=((0, .5, 1), .34)), t([(.12, .5, -.1), (.24, .44, -.14), (.36, .4, -.24)], [.085, .06, .006], B, k=.05, plat=((.3, 1, 0), .35)))], 1300),
    'nageoireG': (nage(1), 620), 'nageoireD': (nage(-1), 620),
}


def m_requin(k, P, N, W):
    ble, bla, bor = pres(W, B, 110, 60), pres(W, BB, 90, 40), pres(W, BF, 45, 12)
    m, f = nuage(P, 3.2, 4), nuage(P, 11, 3)
    # la peau de requin : un grain serré couché vers l'arrière, des plis autour de la gueule, des marbrures sombres sur le dos
    r, b, a = cellules(P * np.array([1.2, 1.5, .7]), 46)
    grain = np.sqrt(lisse(0, .5, b))
    dos = lisse(-.1, .75, N[:, 1] + .5 * (m - .5) + .25 * lisse(1.5, 2.2, P[:, 1]))
    marbre = lisse(.5, .6, nuage(P * np.array([1, .8, 1.5]), 4.2, 4, 20))
    plis = lisse(.72, .97, 1 - np.abs(2 * nuage(P * np.array([.8, 2.6, .8]), 4.5, 3, 4) - 1)) * lisse(.35, .1, np.abs(P[:, 1] - 1.34)) * ('nage' not in k)
    C_ = W * (.86 + .3 * f)[:, None]
    C_ = mele(C_, 0x5FB8EC, ble * lisse(.6, .1, dos) * .45)
    C_ = mele(C_, BF, ble * np.clip(.5 * dos + .34 * marbre * (.3 + dos), 0, .75))
    C_ = mele(C_, 0x9DB4C0, bla * lisse(.5, .7, f) * .45)
    C_ = C_ * (.86 + .16 * grain + .08 * a)[:, None] * (1 - .4 * plis)[:, None]
    # de vieilles griffures pâles
    q = np.abs(np.sin(P[:, 0] * 9 + P[:, 1] * 23 + P[:, 2] * 7 + 3 * nuage(P, 2.5, 2, 50)))
    raie = lisse(.985, .999, 1 - q * .12) * lisse(.6, .66, nuage(P, 3.4, 2, 70)) * ble
    C_ = mele(C_, 0xB9DCEB, raie * .7)
    h = (m - .5) * .03 + grain * .0035 - plis * .009 - raie * .006
    g = .55 + .3 * grain * (1 - .4 * marbre)
    v = nuage(P, 30, 3)
    h, C_, g = finir(P, h, C_, g, [(bor, v * .003, W * (.35 + .3 * v)[:, None], .9), (pres(W, 0xC8445A, 45, 20), v * .01, W * (.7 + .6 * v)[:, None], .95)])
    h, C_, g = commun(P, W, h, C_, g)
    return h, C_, g, np.zeros(len(P))


MATIERES['requin'] = m_requin


# ---- le dragon de l'île, en petit : la tête et les pattes sculptées ; le corps (un anneau, 16 fois) et la crinière, peints (dragon_peint)
D, DF, PE, IV = 0x2F9A78, 0x123F36, 0xF2CDAB, 0xDCBF86
OEIL_D = [(-.86, -.42), (.1, -.62), (.8, .1), (.55, .42)]


def patte_d(s):
    P_ = lambda L: [(s * a, b, c) for a, b, c in L]
    return [t(P_([(.36, -.24, -1.4), (.62, -.6, -1.88), (.7, -.86, -2.25)]), [.34, .27, .17], D, k=.1), t(P_([(.7, -.86, -2.22), (.75, -.8, -2.5), (.75, -.62, -2.8)]), [.13, .075, .006], GRIFFE, k=.05),
            t(P_([(.7, -.88, -2.24), (.73, -1.02, -1.8), (.72, -1.18, -1.15)]), [.17, .19, .12], D, k=.08), e((s * .72, -1.22, -.95), (.21, .12, .24), PE, k=.08),
            *[x for a in (-.17, 0, .17) for x in (t(P_([(.72 + a * .7, -1.22, -.85), (.72 + a * 1.2, -1.15, -.64), (.72 + a * 1.35, -1.28, -.48)]), [.09, .085, .065], PE, k=.03), t(P_([(.72 + a * 1.35, -1.27, -.49), (.72 + a * 1.45, -1.34, -.36), (.72 + a * 1.45, -1.52, -.28)]), [.062, .042, .004], GRIFFE, k=.015))],
            t(P_([(.72, -1.26, -1.1), (.6, -1.36, -1.2), (.56, -1.52, -1.16)]), [.07, .05, .004], GRIFFE, k=.03)]


BETES['dragon'] = {
    'tete': ([e((0, .32, -.04), (.55, .44, .5), D), e((0, .3, .42), (.52, .33, .42), D, k=.2), t([(0, .28, .6), (0, .21, 1.2), (0, .19, 1.75)], [.36, .27, .23], D, k=.18), e((0, .2, 1.9), (.29, .17, .2), D, k=.12),
              t([(0, .7, .55), (0, .5, 1.0), (0, .42, 1.5), (0, .36, 1.85)], [.05, .07, .055, .05], D, k=.09),
              *deux(e((.16, .33, 1.99), (.115, .1, .11), D, k=.07), e((.185, .345, 2.08), (.05, .042, .06), GUEULE, k=.03, sub=True, rz=.5),
                    # les arcades en V, le casque, les pommettes, les lèvres noires
                    t([(.05, .57, 1.06), (.24, .7, .9), (.48, .84, .6), (.7, .93, .16), (.86, 1.0, -.3)], [.05, .11, .14, .1, .008], D, k=.07), t([(.16, .74, .5), (.3, .86, .1), (.34, .84, -.3)], [.1, .17, .1], D, k=.12),
                    t([(.34, .22, 1.05), (.54, .22, .72), (.6, .2, .2)], [.05, .14, .16], D, k=.12), t([(.62, .16, .3), (.72, .12, 0), (.86, .1, -.34)], [.1, .07, .005], IV, k=.05), t([(.58, -.02, .36), (.67, -.1, .08), (.76, -.16, -.18)], [.08, .055, .005], IV, k=.05),
                    t([(0, .03, 2.05), (.22, .02, 1.95), (.31, .05, 1.5), (.36, .06, 1.0), (.47, .1, .5)], [.055, .065, .055, .055, .03], DF, k=.045), t([(.1, .36, 1.75), (.27, .27, 1.55), (.32, .17, 1.35)], [.02, .035, .02], D, k=.04), t([(.12, .42, 1.45), (.3, .32, 1.25), (.36, .19, 1.05)], [.02, .04, .02], D, k=.04),
                    # les cornes : un tronc qui se courbe, une branche, usées
                    t([(.32, .82, -.08), (.4, .94, -.14)], [.18, .15], D, k=.08), t([(.36, .86, -.1), (.6, 1.2, -.26), (.94, 1.6, -.36), (1.24, 1.86, -.3), (1.5, 2.02, -.14)], [.125, .115, .09, .055, .006], IV, k=.02), t([(.7, 1.32, -.29), (.74, 1.56, -.5), (.68, 1.76, -.74)], [.08, .055, .005], IV, k=.03),
                    e((.33, .5, .76), (.2, .2, .2), DF, k=.01, sub=True), paupiere((.33, .5, .76), .2, D, w=.5, lacet=.75, k=.04, tri=OEIL_D)),
              e((0, -.1, 1.15), (.27, .13, .95), GUEULE, k=.04, sub=True), t([(0, .8, .5), (0, 1.02, .4), (0, 1.3, .16)], [.1, .06, .005], GRIFFE, k=.05), *[t([(0, .74 - i * .11, .78 + i * .24), (0, .84 - i * .12, .74 + i * .24)], [.05 - i * .006, .006], GRIFFE, k=.03) for i in range(3)]], 6200),
    'machoire': ([*deux(t([(0, -.2, 1.86), (.19, -.2, 1.74), (.27, -.22, 1.25), (.36, -.2, .7), (.44, -.08, .16)], [.1, .1, .1, .13, .13], D), t([(0, -.1, 1.88), (.19, -.1, 1.77), (.28, -.1, 1.25), (.37, -.06, .7), (.43, .0, .4)], [.04, .05, .045, .045, .02], DF, k=.03), t([(.16, -.32, 1.0), (.2, -.44, .86), (.2, -.56, .6)], [.07, .045, .005], IV, k=.05)),
                  e((0, -.27, 1.0), (.3, .11, .85), PE, k=.1), e((0, -.13, 1.1), (.21, .09, .7), GUEULE, k=.04, sub=True), t([(0, -.2, .5), (0, -.17, 1.05), (.03, -.12, 1.5)], [.13, .12, .05], 0xC8445A, k=.03), t([(0, -.28, 1.78), (0, -.42, 1.76), (0, -.56, 1.62)], [.09, .055, .005], IV, k=.05)], 1700),
    'patteAvG': (patte_d(1), 1300), 'patteAvD': (patte_d(-1), 1300),
}


def m_dragon(k, P, N, W):
    v, p = pres(W, D, 90, 40), pres(W, PE, 60, 25)
    m, f = nuage(P, 2.4, 3), nuage(P, 24, 3)
    # les écailles : grandes sur le crâne et les pattes, fines sur le museau ; chacune bombée, au bord doré
    gros = lisse(1.2, .75, P[:, 2]) if 'patte' not in k else np.ones(len(P))
    r1, b1, a1 = cellules(P, 9.5)
    r2, b2, a2 = cellules(P, 24, d=1)
    e1, e2 = np.sqrt(lisse(0, .4, b1)), np.sqrt(lisse(0, .45, b2))
    ec = gros * e1 + (1 - gros) * e2
    al = np.where(gros > .5, a1, a2)
    haut = lisse(-.3, .8, N[:, 1])
    C_ = W * (1.08 + .4 * m)[:, None]
    C_ = mele(C_, DF, v * np.clip(haut * .36 + .24 * lisse(.5, .62, nuage(P, 3.6, 3, 9)), 0, .75))
    C_ = mele(C_, 0x7FE0B0, v * lisse(.35, .1, np.where(gros > .5, r1, r2)) * .3)
    C_ = mele(C_, 0xE0B050, v * lisse(.42, .2, np.where(gros > .5, b1, b2)) * lisse(.04, .16, np.where(gros > .5, b1, b2)) * .32)
    C_ = C_ * (.86 + .28 * al)[:, None] * (1 - .55 * v * (1 - ec))[:, None]
    plis = lisse(.6, .95, 1 - np.abs(2 * nuage(P * np.array([1, 1, 2.2]), 4, 3, 4) - 1))
    C_ = C_ * (1 - .4 * p * plis)[:, None]
    h = (m - .5) * .03 + v * ec * (.007 + .014 * gros) - p * plis * .012 + f * .002
    g = .3 + .55 * v * ec
    # les cornes : des anneaux, des rayures, la base sombre
    c = pres(W, IV, 60, 22)
    d = P[:, 1] + .25 * np.abs(P[:, 0])
    an = np.abs(np.sin(d * 34 + 3 * m)) ** .5
    st = nuage(P, 30, 3)
    Cc = mele(W * (.62 + .5 * st)[:, None], 0x4A2E18, np.clip(.85 * (1 - an) + .7 * lisse(1.15, .8, P[:, 1]) * lisse(-.6, -.5, P[:, 1]) * 0, 0, 1))
    Cc = mele(Cc, 0xFFF6DC, lisse(1.6, 2.0, P[:, 1]) * .6)
    n = pres(W, DF, 38, 10)
    h, C_, g = finir(P, h, C_, g, [(n, f * .004, W * (.5 + .4 * f)[:, None], .95), (c, an * .009 + st * .004, Cc, .6), (pres(W, 0xC8445A, 45, 20), f * .01, W * (.7 + .6 * f)[:, None], .95)])
    h, C_, g = commun(P, W, h, C_, g)
    return h, C_, g, np.zeros(len(P))


MATIERES['dragon'] = m_dragon


def webp(A, t, q):
    import io
    from PIL import Image
    o = io.BytesIO()
    Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)[::-1]).resize(t, Image.LANCZOS).save(o, 'WEBP', quality=q, method=6)
    return base64.b64encode(o.getvalue()).decode()


def dragon_peint():
    """le corps : la peau d'un anneau déroulé (u : le tour, depuis le milieu du ventre ; v : de l'avant à l'arrière), qui se raccorde à lui-même ; la crinière : une mèche bleue
    aux bords de flamme (premier tiers), une flamme jaune (joues), une flamme rouge (crête), v du pied à la pointe"""
    from scipy.ndimage import gaussian_filter
    LA, HA, R, L = 1024, 512, .66, .95
    v, u = np.mgrid[0:HA, 0:LA].astype(float)
    u, v = (u + .5) / LA, (v + .5) / HA
    th = u * 2 * np.pi
    # un bruit qui se raccorde dans la longueur
    q0 = lambda f, n=3, d=0.: (lambda A, B: A * (1 - v) + B * v)(*(nuage(np.stack([np.cos(th) * R, np.sin(th) * R, (v - k) * L], -1).reshape(-1, 3), f, n, d).reshape(HA, LA) for k in (0, 1)))
    m, f = q0(3), q0(30)
    n_, tour = 6, 26
    y = v * n_
    i0 = np.floor(y)
    haut = np.zeros((HA, LA))
    bord, num, cx = np.zeros((HA, LA)), np.zeros((HA, LA)), np.zeros((HA, LA))
    fait = np.zeros((HA, LA), bool)
    for d in (1, 0):  # la rangée de devant recouvre la suivante
        i = i0 - d
        a = u * tour + .5 * (i % 2)
        j = np.floor(a)
        a = a - j - .5
        T = 1 + .72 * (1 - np.abs(2 * a) ** 2.3)
        b = y - i
        ok = (~fait) & ((b <= T) | (d == 0))
        haut[ok] = (.25 + .75 * (b / T) ** 1.4 + .28 * np.exp(-(a / .07) ** 2) * (b / T) - .5 * np.abs(a) ** 2)[ok]
        bord[ok] = (T - b)[ok]
        cx[ok] = a[ok]
        num[ok] = G_[((i % n_) * 7).astype(int) % 64, (j % tour).astype(int), 11][ok]
        fait |= ok
    ligne = lisse(.0, .1, bord)
    dos = np.abs(u - .5) * 2  # 0 : le dos, 1 : le ventre
    ventre = lisse(.755, .775, dos)
    # les plaques du ventre : larges, bombées, une par demi-écaille de long
    yb = v * 4
    fb = yb - np.floor(yb)
    plaque = np.sqrt(np.clip(1 - (2 * np.abs(fb - .5)) ** 5, 0, 1))
    lisiere = np.exp(-((dos - .765) / .012) ** 2)
    h = (1 - ventre) * haut * .042 + ventre * (plaque * .03 + fb * .012) + lisiere * .02 + (m - .5) * .02 + f * .0025
    h = gaussian_filter(h, 1.1, mode='wrap')
    du = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2 * LA / (2 * np.pi * R)
    dv = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2 * HA / L
    # u=0 en bas : direction (-sin, -cos) ; v va vers -z
    rad = np.stack([-np.sin(th), -np.cos(th), 0 * th], -1)
    tan = np.stack([-np.cos(th), np.sin(th), 0 * th], -1)
    N = rad - tan * du[..., None] - np.array([0, 0, -1.]) * dv[..., None]
    N /= np.linalg.norm(N, axis=-1, keepdims=True)
    X = lambda c: hexa(c)[None, None]
    mx = lambda A, B_, k: A * (1 - k[..., None]) + B_ * k[..., None]
    C_ = mx(X(D) * np.ones((HA, LA, 1)), X(DF), np.clip(lisse(.5, .02, dos) * .5 + .28 * lisse(.48, .6, q0(4, 3, 9)), 0, .85))
    C_ = mx(C_, X(0x58D0A8), lisse(.45, .72, dos) * .4)
    C_ = mx(C_, X(0xBDF5D0), np.exp(-(cx / .1) ** 2) * lisse(.2, 1.2, haut) * .18)
    C_ = mx(C_, X(0xE8B850), lisse(.26, .12, bord) * lisse(.02, .1, bord) * .5)
    C_ = C_ * (.95 + .5 * num)[..., None] * (.3 + .7 * ligne * (.45 + .55 * lisse(0, .9, haut)))[..., None]
    Cv = mx(X(PE) * np.ones((HA, LA, 1)), X(0xB97A4E), np.clip(.55 * lisse(.35, .0, fb) + .3 * lisse(.45, .7, f), 0, .7)) * (.5 + .68 * plaque)[..., None]
    C_ = mx(C_, Cv, ventre) * (.85 + .3 * m)[..., None] * (1 - .35 * lisiere)[..., None]
    M = np.stack([(1 - ventre) * (.35 + .6 * ligne * lisse(.2, 1, haut)) + ventre * .35 * plaque, 0 * u, 0 * u], -1)
    corps = dict(c=webp(C_, (LA, HA), 66), r=webp(N * 127.5 + 127.5, (LA, HA), 76), m=webp(M * 255, (LA // 2, HA // 2), 60))
    # la crinière
    S = 512
    v, u = np.mgrid[0:S, 0:S].astype(float)
    u, v = (u + .5) / S, (v + .5) / S
    feu, rouge = u > 1 / 3, u > 2 / 3
    a = (u * 3) % 1
    Q = np.stack([a * 3 + feu * 7 + rouge * 7 + .12 * np.sin(v * 9 + a * 4), v * .55, 0 * u], -1).reshape(-1, 3)
    s1, s2 = nuage(Q, 9, 3).reshape(S, S), nuage(Q * np.array([1, .5, 1]), 30, 2, 5).reshape(S, S)
    meche_ = np.clip((s1 - .5) * 2.4 + .5, 0, 1) * .6 + np.clip((s2 - .5) * 2.4 + .5, 0, 1) * .4
    bd = np.abs(a - .5) * 2 + (s1 - .5) * .5  # 1 : le bord
    mx = lambda A, c, k: A * (1 - k[..., None]) + hexa(c) * k[..., None]
    B_ = mx(np.zeros((S, S, 3)) + hexa(0x1C5E9C), 0x74C4EF, lisse(.05, .6, v + .3 * (s1 - .5)))
    B_ = mx(B_, 0xE6FAFF, lisse(.7, 1, v) * .7) * (.45 + .8 * meche_)[..., None]
    lb = lisse(.62, .92, bd + .25 * lisse(.75, 1, v)) * lisse(.0, .15, v)
    B_ = mx(B_, 0xFF8A2A, lb)
    F_ = mx(np.zeros((S, S, 3)) + hexa(0xFFE76A), 0xFF9A2A, lisse(.25, .7, bd * .7 + v * .45))
    F_ = mx(F_, 0xE0401A, lisse(.7, 1.15, bd * .75 + v * .5)) * (.6 + .55 * meche_)[..., None]
    R_ = mx(np.zeros((S, S, 3)) + hexa(0xFFB23E), 0xF0582C, lisse(.0, .4, bd * .5 + v * .55))
    R_ = mx(R_, 0xA81C14, lisse(.62, 1.1, bd * .75 + v * .55)) * (.6 + .55 * meche_)[..., None]
    C_ = np.where(rouge[..., None], R_, np.where(feu[..., None], F_, B_))
    M = np.stack([(.25 + .6 * meche_) * np.where(feu, .4, 1), np.where(feu, .45 * lisse(1.2, .4, bd), .55 * lb + .16 * lisse(.6, 1, v)), 0 * u], -1)
    return corps, dict(c=webp(C_, (S, S), 78), m=webp(M * 255, (S // 2, S // 2), 70))


def yeux(S=256):
    import io
    from PIL import Image
    y, x = np.mgrid[0:S, 0:S].astype(float)
    x, y = (x + .5) / S * 2 - 1, 1 - (y + .5) / S * 2
    x, y = x / .94, y / .94
    r, a = np.hypot(x, y), np.arctan2(y, x)
    C, M = np.zeros((S * 3, S * 4, 3)), np.zeros((S * 3, S * 4, 3))
    for n, (c1, c2, bl, fente, lu) in enumerate(IRIS):
        P = np.stack([np.cos(a) * 3, np.sin(a) * 3, r * .35 + n], -1).reshape(-1, 3)
        fib = nuage(P, 6, 4, n).reshape(S, S)
        col = np.zeros((S, S, 3)) + hexa(bl)
        veines = lisse(.52, .57, 1 - np.abs(2 * nuage(np.stack([x, y, r * 0 + n], -1).reshape(-1, 3), 5, 3).reshape(S, S) - 1) * 1.2) * lisse(.6, .95, r)
        col = col * (1 - .5 * veines[..., None]) + hexa(0xB02A2A) * .5 * veines[..., None]
        col *= (1 - .55 * lisse(.72, 1.0, r))[..., None]
        ri = .66
        u = np.clip(r / ri, 0, 1)
        iris = hexa(c1) * (1 - u[..., None] ** 1.3) + hexa(c2) * u[..., None] ** 1.3
        iris = iris * (.55 + .95 * fib)[..., None] * (1 - .85 * lisse(.86, 1.0, u))[..., None]
        d = lisse(ri + .025, ri - .025, r)[..., None]
        col = col * (1 - d) + iris * d
        pup = lisse(1.08, .92, np.hypot(x / (.30 * fente + 1e-9), y / (.30 if fente == 1 else .52)))[..., None] * (fente > 0)
        col = col * (1 - pup) + 8 * pup
        i, j = (n // 4) * S, (n % 4) * S
        C[i:i + S, j:j + S] = col
        M[i:i + S, j:j + S, 0] = 255
        M[i:i + S, j:j + S, 1] = (d * (1 - pup))[..., 0] * lu * 200

    def im(A, t):
        o = io.BytesIO()
        Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).resize(t, Image.LANCZOS).save(o, 'WEBP', quality=80, method=6)
        return base64.b64encode(o.getvalue()).decode()
    return dict(c=im(C, (1024, 768)), m=im(M, (512, 384)))


def assembler():
    s = open(SORTIE, encoding='utf-8').read()
    m = re.search(r'/\*PEAUX\*/ const PEAUX = \{\n(.*?)\n\};\n/\*FIN PEAUX\*/', s, re.S)
    P = json.loads('{' + re.sub(r'^  (\w+):', r'"\1":', m.group(1), flags=re.M) + '}')
    for f in sorted(os.listdir(PEAUX)):
        P[f[:-5]] = json.load(open(os.path.join(PEAUX, f)))
    L = ',\n'.join('  %s: %s' % (n, json.dumps(P[n], separators=(',', ':'))) for n in P)
    open(SORTIE + '.neuf', 'w', encoding='utf-8').write(s[:m.start()] + '/*PEAUX*/ const PEAUX = {\n' + L + '\n};\n/*FIN PEAUX*/' + s[m.end():])
    os.replace(SORTIE + '.neuf', SORTIE)


if __name__ == '__main__':
    A = [x for x in sys.argv[1:] if not x.isdigit()]
    S = next((int(x) for x in sys.argv[1:] if x.isdigit()), 1024)
    os.makedirs(PEAUX, exist_ok=True)
    json.dump(yeux(), open(os.path.join(PEAUX, 'yeux.json'), 'w'))
    for n in A or MATIERES:
        r = cuire(n, BETES[n], MATIERES[n], S)
        # chaque peau dans son fichier : plusieurs bêtes peuvent se cuire en même temps ; mars-betes.js les réunit (assembler)
        json.dump(r, open(os.path.join(PEAUX, n + '.json'), 'w'), separators=(',', ':'))
        if n == 'dragon':
            for q, r in zip(('dragoncorps', 'crin'), dragon_peint()):
                json.dump(r, open(os.path.join(PEAUX, q + '.json'), 'w'))
    assembler()
