#!/usr/bin/env python3
# Les bêtes de Mars sculptées avec Blender (28/12) : chaque corps est une seule peau, fondue à partir de volumes, puis allégée par Blender (moins de triangles).
#   <python avec bpy, numpy, scikit-image> jeux/mars/outils/sculpte.py [nom…]      (python3 -m venv, puis pip install bpy scikit-image ; ≈ 5 s par bête)
# Écrit les peaux dans le bloc « PEAUX » de dessin/modeles/lobby/mars-betes.js ; les yeux, les dents, les cristaux et les mouvements sont dans ce fichier, à la main.
import base64, json, os, re, sys
import numpy as np
import bpy
from skimage.measure import marching_cubes

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', '..', '..', 'dessin', 'modeles', 'lobby', 'mars-betes.js')


def hexa(c):
    return np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float)


# un volume : e = ellipsoïde (centre, rayons, rotation x), t = tube (points, rayons). sub : creuse. k : fondu avec le reste
def e(c, r, col, rx=0, rz=0, k=.12, sub=False):
    return dict(g='e', c=c, r=r, col=col, rx=rx, rz=rz, k=k, sub=sub)


def t(p, r, col, k=.1, sub=False):
    return dict(g='t', p=p, r=r, col=col, k=k, sub=sub)


def deux(*L):  # la même chose des deux côtés
    out = list(L)
    for q in L:
        q = dict(q)
        if q['g'] == 'e':
            q['c'] = (-q['c'][0],) + tuple(q['c'][1:])
            q['rz'] = -q['rz']
        else:
            q['p'] = [(-a, b, c) for a, b, c in q['p']]
        out.append(q)
    return out


def dist(q, P):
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
        if q['g'] == 'e':
            c, r = np.array(q['c'], float), max(q['r'])
            r = np.full(3, r) if q['rx'] or q['rz'] else np.array(q['r'])
            a, b = np.minimum(a, c - r), np.maximum(b, c + r)
        else:
            for p, r in zip(q['p'], q['r']):
                a, b = np.minimum(a, np.array(p) - r), np.maximum(b, np.array(p) + r)
    return a - .12, b + .12


def peau(L, tris, nuance=None):
    a, b = boite(L)
    pas = max(.018, float((np.prod(b - a) / 500000) ** (1 / 3)))
    n = np.ceil((b - a) / pas).astype(int) + 1
    G = np.stack(np.meshgrid(*[a[i] + pas * np.arange(n[i]) for i in range(3)], indexing='ij'), -1)
    V, T, _, _ = marching_cubes(champ(L, G), 0, spacing=(pas,) * 3)
    V = V + a
    # Blender : on lisse, puis on allège
    me = bpy.data.meshes.new('p')
    me.from_pydata(V.tolist(), [], T.tolist())
    ob = bpy.data.objects.new('p', me)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new('l', 'SMOOTH')
    m.iterations = 3
    m = ob.modifiers.new('d', 'DECIMATE')
    m.ratio = min(1, tris / len(T))
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg).to_mesh()
    ev.calc_loop_triangles()
    V = np.array([v.co[:] for v in ev.vertices])
    T = np.array([x.vertices[:] for x in ev.loop_triangles])
    bpy.data.objects.remove(ob)
    # le sens des faces : vers le dehors
    A, B, C = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
    N = np.cross(B - A, C - A)
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
    M = (A + B + C) / 3
    if np.mean(champ(L, M + N * .01) > champ(L, M - N * .01)) < .5:
        T, N = T[:, ::-1], -N
    # la couleur de chaque face : celle du volume le plus proche, fondue
    W = np.zeros((len(M), 3))
    S = np.zeros((len(M), 1))
    for q in L:
        d = dist(q, M)[:, None]
        w = np.exp(-np.abs(d) / .035) * (1.6 if q['sub'] else 1)
        W += w * hexa(q['col'])
        S += w
    W /= S + 1e-9
    if nuance:
        W = nuance(M, N, W)
    W *= (.93 + .12 * np.clip(N[:, 1:2], -1, 1))
    W = np.clip(np.round(W / 14) * 14, 0, 255).astype(int)
    cle = (W[:, 0] << 16) | (W[:, 1] << 8) | W[:, 2]
    o = np.argsort(cle, kind='stable')
    cles, nb = np.unique(cle[o], return_counts=True)
    v16 = np.round(V * 4000).astype('<i2').tobytes()
    f16 = T[o].astype('<u2').tobytes()
    return dict(n=len(T), v=base64.b64encode(v16).decode(), f=base64.b64encode(f16).decode(), c=[[int(x), int(y)] for x, y in zip(cles, nb)])


# le ventre clair, le dos sombre
def degrade(haut, y0, y1, force=.75):
    def f(M, N, W):
        u = np.clip((M[:, 1:2] - y0) / (y1 - y0), 0, 1) * np.clip(.55 + N[:, 1:2] * .6 - N[:, 2:3] * .35, 0, 1) * force
        return W * (1 - u) + hexa(haut) * u
    return f


BETES = {}
# ---- le rôdeur : une grosse gueule sur deux pattes, qui traîne ses longs bras
R, RV, RS = 0xD4633D, 0xF6BE86, 0x6E2A35
BETES['rodeur'] = {
    'corps': ([e((0, 1.02, 0), (.6, .62, .54), R), e((0, 1.42, -.12), (.44, .36, .42), R, k=.2), e((0, .84, .2), (.44, .4, .38), RV),
               e((0, 1.17, .4), (.46, .13, .2), R, k=.1), *deux(e((.27, 1.5, .26), (.23, .22, .2), R, k=.09)),
               e((0, .9, .56), (.4, .15, .34), 0x4A1420, k=.05, sub=True), t([(0, .75, -.42), (0, .62, -.72), (0, .78, -.98)], [.18, .1, .03], RS)], 900, degrade(RS, 1.0, 1.75)),
    'machoire': ([e((0, .74, .34), (.47, .19, .36), R), e((0, .66, .38), (.4, .16, .3), RV), e((0, .87, .38), (.36, .1, .28), 0x4A1420, k=.04, sub=True)], 260, None),
    'brasG': ([t([(.5, 1.18, 0), (.82, .86, .02), (.8, .44, .2)], [.15, .12, .15], R), e((.8, .32, .26), (.19, .17, .2), RS),
               *[t([(.8 + x, .28, .36), (.8 + x * 1.5, .15, .5)], [.065, .045], RS, k=.04) for x in (-.11, 0, .11)]], 300, None),
    'brasD': ([t([(-.5, 1.18, 0), (-.82, .86, .02), (-.8, .44, .2)], [.15, .12, .15], R), e((-.8, .32, .26), (.19, .17, .2), RS),
               *[t([(-.8 + x, .28, .36), (-.8 + x * 1.5, .15, .5)], [.065, .045], RS, k=.04) for x in (-.11, 0, .11)]], 300, None),
    'jambeG': ([t([(.27, .62, 0), (.31, .3, .04), (.3, .14, 0)], [.2, .13, .13], R), e((.31, .1, .12), (.17, .1, .26), RS)], 170, None),
    'jambeD': ([t([(-.27, .62, 0), (-.31, .3, .04), (-.3, .14, 0)], [.2, .13, .13], R), e((-.31, .1, .12), (.17, .1, .26), RS)], 170, None),
}
# ---- le coureur : un renard des dunes, tout en pattes et en oreilles
C, CV, CS = 0xF0B25E, 0xFFE9C4, 0x5B3570


def patte(x, z, dz):
    return [t([(x, .86, z), (x * 1.15, .55, z + dz), (x * 1.1, .28, z - dz * .5), (x * 1.1, .08, z + .06)], [.16, .085, .06, .07], C), e((x * 1.1, .07, z + .12), (.085, .07, .13), CS, k=.06),
            e((x * 1.1, .2, z), (.07, .14, .07), CS, k=.06)]


BETES['coureur'] = {
    'corps': ([e((0, .95, .28), (.27, .32, .36), C), t([(0, .98, .1), (0, .98, -.4)], [.22, .2], C), e((0, .82, .34), (.2, .24, .28), CV), t([(0, 1.12, .45), (0, 1.38, .68)], [.18, .15], C)], 420, degrade(CS, .95, 1.35)),
    'tete': ([e((0, 1.5, .74), (.27, .23, .26), C), t([(0, 1.44, .9), (0, 1.36, 1.22)], [.14, .06], CV, k=.12), *deux(e((.17, 1.38, .78), (.13, .1, .16), CV, k=.08)),
              e((0, 1.34, 1.1), (.13, .018, .2), 0x4A1420, k=.02, sub=True), e((0, 1.4, 1.27), (.055, .045, .05), 0x2B1730, k=.02),
              *deux(t([(.17, 1.64, .7), (.36, 2.02, .6), (.46, 2.3, .5)], [.13, .13, .02], C, k=.06), e((.33, 1.95, .7), (.07, .22, .07), 0xE8806A, rz=-.45, k=.03, sub=True))], 620, degrade(CS, 1.7, 2.3)),
    'queue': ([t([(0, 1.0, -.45), (0, 1.12, -.8), (0, 1.42, -1.08), (0, 1.8, -1.1)], [.1, .15, .2, .03], C)], 200, degrade(CS, 1.0, 1.3, .5)),
    'pattesA': (patte(.2, .38, .05) + patte(-.2, -.42, -.12), 300, None),
    'pattesB': (patte(-.2, .38, .05) + patte(.2, -.42, -.12), 300, None),
}
# ---- le cracheur : un crapaud dont la gorge se gonfle d'acide
B, BV, BS = 0x3F8F86, 0xCFE8A8, 0x3A2C63
BETES['cracheur'] = {
    'corps': ([e((0, .66, -.08), (.68, .5, .66), B), e((0, .92, .2), (.56, .32, .46), B, k=.16), e((0, .5, .24), (.55, .34, .46), BV), *deux(e((.36, 1.24, .22), (.23, .23, .22), B, k=.1)),
               e((0, .86, .66), (.52, .055, .34), 0x3A1030, k=.03, sub=True), *deux(e((.42, .86, -.3), (.14, .12, .14), BS, k=.06), e((.2, 1.06, -.34), (.11, .1, .11), BS, k=.06), e((.52, .62, -.36), (.1, .1, .1), BS, k=.06))], 900, degrade(BS, .85, 1.45, .7)),
    'gorge': ([e((0, .5, .46), (.38, .3, .3), 0xB9F24A), *deux(e((.2, .44, .58), (.14, .12, .13), 0xE9FF9A, k=.06))], 160, None),
    'pattesG': ([t([(.5, .55, -.2), (.86, .62, -.12), (.8, .16, .02)], [.24, .17, .09], B), e((.82, .07, .16), (.2, .06, .24), BS), t([(.46, .5, .34), (.68, .32, .46), (.62, .1, .56)], [.12, .09, .07], B), e((.62, .06, .66), (.15, .05, .17), BS)], 340, None),
    'pattesD': ([t([(-.5, .55, -.2), (-.86, .62, -.12), (-.8, .16, .02)], [.24, .17, .09], B), e((-.82, .07, .16), (.2, .06, .24), BS), t([(-.46, .5, .34), (-.68, .32, .46), (-.62, .1, .56)], [.12, .09, .07], B), e((-.62, .06, .66), (.15, .05, .17), BS)], 340, None),
}
# ---- le gonfleur : un ballon inquiet, prêt à éclater
G, GV, GS = 0xE86A7C, 0xFFD9A8, 0x8C2F5C
BETES['gonfleur'] = {
    'corps': ([e((0, 1.02, 0), (.84, .82, .8), G), e((0, .84, .26), (.62, .58, .6), GV), *deux(e((.42, 1.02, .58), (.23, .19, .2), G, k=.1)), e((0, 1.86, -.06), (.17, .17, .17), G, k=.14), e((0, 2.02, -.06), (.1, .1, .1), GS, k=.03, sub=True),
               e((0, .92, .84), (.15, .07, .12), 0x4A1030, k=.03, sub=True), *[e((.8 * np.cos(a) * np.cos(b), 1.02 + .78 * np.sin(b), .76 * np.sin(a) * np.cos(b)), (r, r, r), 0xFFB03A, k=.05) for a, b, r in ((3.6, .3, .17), (4.4, .75, .2), (5.3, .2, .15), (4.7, -.1, .2), (5.9, .62, .16), (3.3, -.25, .13), (2.9, .72, .15), (.05, -.3, .13))]], 1250, degrade(GS, 1.2, 2.0, .7)),
    'mainG': ([t([(.72, .92, .2), (.98, .8, .34)], [.12, .08], G), e((1.02, .78, .38), (.11, .1, .11), GS)], 90, None),
    'mainD': ([t([(-.72, .92, .2), (-.98, .8, .34)], [.12, .08], G), e((-1.02, .78, .38), (.11, .1, .11), GS)], 90, None),
    'piedG': ([t([(.32, .4, .02), (.34, .14, .06)], [.18, .13], G), e((.35, .09, .16), (.18, .09, .24), GS)], 130, None),
    'piedD': ([t([(-.32, .4, .02), (-.34, .14, .06)], [.18, .13], G), e((-.35, .09, .16), (.18, .09, .24), GS)], 130, None),
}
# ---- le fouisseur : une taupe en armure, le nez en étoile
F, FV, FS = 0x5A5F8C, 0xD8C6C8, 0x2E2A4A
BETES['fouisseur'] = {
    'corps': ([e((0, .78, -.06), (.56, .7, .52), F), e((0, 1.36, .1), (.4, .36, .4), F, k=.2), e((0, .7, .22), (.42, .5, .36), FV), t([(0, 1.3, .4), (0, 1.24, .68)], [.2, .1], FV, k=.12), t([(0, .4, -.45), (0, .22, -.78)], [.13, .03], 0xE89AA0)], 720, degrade(FS, .9, 1.7)),
    'casque': ([e((0, 1.5, .02), (.46, .32, .46), 0xA85A3C), e((0, 1.3, .08), (.5, .22, .52), 0xA85A3C, k=.05, sub=True), t([(0, 1.74, .3), (0, 1.84, 0), (0, 1.66, -.34)], [.05, .1, .05], 0xD98A54, k=.05)], 260, None),
    'griffeG': ([t([(.45, 1.0, .05), (.76, .86, .2), (.78, .74, .42)], [.17, .15, .16], F), e((.78, .7, .5), (.25, .13, .2), FS), *[t([(.78 + x, .68, .6), (.78 + x * 1.25, .6, .84), (.78 + x * 1.2, .46, 1.0)], [.065, .055, .012], 0xF3E6C8, k=.03) for x in (-.18, -.06, .06, .18)]], 440, None),
    'griffeD': ([t([(-.45, 1.0, .05), (-.76, .86, .2), (-.78, .74, .42)], [.17, .15, .16], F), e((-.78, .7, .5), (.25, .13, .2), FS), *[t([(-.78 + x, .68, .6), (-.78 + x * 1.25, .6, .84), (-.78 + x * 1.2, .46, 1.0)], [.065, .055, .012], 0xF3E6C8, k=.03) for x in (-.18, -.06, .06, .18)]], 440, None),
    'pieds': (deux(t([(.26, .32, 0), (.28, .1, .08)], [.17, .11], F), e((.29, .07, .18), (.14, .07, .2), 0xE89AA0)), 200, None),
}
# ---- le volant : une raie des sables, un seul œil, qui rame dans l'air
V, VV, VS = 0x7A55C7, 0x9FF0E4, 0x33206B
BETES['volant'] = {
    'corps': ([e((0, 1.0, .05), (.36, .27, .52), V), e((0, .9, .1), (.3, .2, .44), VV), e((0, 1.1, .36), (.28, .26, .26), V, k=.12), *deux(t([(.16, 1.02, .5), (.24, 1.0, .82), (.16, .96, 1.0)], [.09, .055, .02], VS, k=.06)),
               e((0, .84, .5), (.2, .05, .2), 0x3A1040, k=.03, sub=True), t([(0, 1.0, -.4), (0, 1.02, -.8), (.04, 1.1, -1.2), (0, 1.3, -1.5)], [.13, .07, .045, .015], V)], 620, degrade(VS, 1.0, 1.4)),
    'aileG': ([t([(.26, 1.02, .12), (.72, 1.12, .02), (1.24, 1.0, -.22)], [.13, .1, .015], V, k=.1), t([(.26, 1.0, -.12), (.62, 1.05, -.3), (.92, .98, -.52)], [.12, .08, .012], V, k=.16), t([(.3, 1.0, 0), (.8, 1.08, -.16)], [.12, .06], VV, k=.16)], 300, degrade(VS, 1.0, 1.15, .6)),
    'aileD': ([t([(-.26, 1.02, .12), (-.72, 1.12, .02), (-1.24, 1.0, -.22)], [.13, .1, .015], V, k=.1), t([(-.26, 1.0, -.12), (-.62, 1.05, -.3), (-.92, .98, -.52)], [.12, .08, .012], V, k=.16), t([(-.3, 1.0, 0), (-.8, 1.08, -.16)], [.12, .06], VV, k=.16)], 300, degrade(VS, 1.0, 1.15, .6)),
    'filaments': (deux(t([(.12, .8, .1), (.16, .5, .02), (.12, .26, -.1)], [.05, .035, .012], VV), t([(.2, .84, -.16), (.28, .58, -.26), (.22, .4, -.4)], [.045, .03, .01], VV)), 160, None),
}
# ---- la brute : un gorille de roche, minuscule tête, poings énormes
S_, SV, SS = 0x7C8796, 0xE8A05C, 0x3B3F4F


def bras(s):
    return [e((s * .72, 1.72, .02), (.36, .36, .36), S_), t([(s * .82, 1.6, .04), (s * 1.06, 1.1, .12), (s * 1.02, .68, .3)], [.25, .2, .24], S_), e((s * 1.02, .42, .36), (.36, .34, .36), SS, k=.1),
            *[e((s * 1.02 + x, .32, .64), (.1, .14, .1), SS, k=.03) for x in (-.21, 0, .21)]]


BETES['brute'] = {
    'corps': ([e((0, 1.55, -.06), (.72, .56, .5), S_), e((0, .98, 0), (.46, .42, .4), S_, k=.2), e((0, 1.3, .24), (.46, .46, .3), SV, k=.08), e((0, 1.92, -.3), (.6, .36, .4), SS, k=.12)], 620, degrade(SS, 1.5, 2.2, .8)),
    'tete': ([e((0, 1.72, .54), (.3, .27, .28), S_), e((0, 1.86, .7), (.31, .09, .13), SS, k=.06), e((0, 1.56, .68), (.3, .15, .22), SV, k=.08), e((0, 1.66, .86), (.22, .035, .14), 0x3A1420, k=.02, sub=True)], 380, None),
    'brasG': (bras(1), 520, None),
    'brasD': (bras(-1), 520, None),
    'jambeG': ([t([(.3, .8, 0), (.36, .3, .02)], [.27, .2], S_), e((.37, .12, .1), (.24, .13, .32), SS)], 180, None),
    'jambeD': ([t([(-.3, .8, 0), (-.36, .3, .02)], [.27, .2], S_), e((-.37, .12, .1), (.24, .13, .32), SS)], 180, None),
}
# ---- le géant : une montagne cornue, une fournaise dans le ventre
T_, TV, TS = 0x9E2F38, 0xE8794A, 0x35172B


def brasg(s):
    return [e((s * .92, 2.42, 0), (.4, .4, .4), T_), t([(s * 1.0, 2.3, 0), (s * 1.36, 1.6, .1), (s * 1.24, .95, .4)], [.29, .22, .26], T_), e((s * 1.22, .78, .48), (.3, .26, .3), TS),
            *[t([(s * 1.22 + x, .68, .68), (s * 1.22 + x * 1.2, .46, .9)], [.1, .04], 0xF3E6C8, k=.04) for x in (-.2, 0, .2)]]


BETES['geant'] = {
    'corps': ([e((0, 2.1, -.1), (.92, .74, .64), T_), e((0, 1.3, .02), (.8, .68, .66), T_, k=.25), e((0, 2.6, -.34), (.7, .4, .46), TS, k=.2), e((0, 1.36, .62), (.56, .34, .46), 0xFF9A2E, k=.07, sub=True), e((0, 1.86, .5), (.5, .14, .2), TV, k=.1), e((0, .86, .5), (.52, .16, .2), TV, k=.1),
               t([(0, .95, -.5), (0, .6, -1.0), (0, .75, -1.5)], [.34, .2, .04], TS)], 1100, degrade(TS, 1.6, 2.9, .8)),
    'tete': ([e((0, 2.62, .5), (.4, .36, .38), T_), e((0, 2.76, .74), (.42, .11, .16), TS, k=.07), t([(0, 2.5, .72), (0, 2.42, .96)], [.24, .19], TV, k=.1), e((0, 2.36, 1.0), (.26, .05, .2), 0x3A1010, k=.03, sub=True),
              *deux(t([(.34, 2.84, .42), (.72, 3.04, .4), (.96, 3.4, .6), (.86, 3.72, .82)], [.16, .14, .09, .012], 0xEAD9B4, k=.05))], 720, None),
    'brasG': (brasg(1), 520, None),
    'brasD': (brasg(-1), 520, None),
    'jambeG': ([t([(.42, .95, 0), (.52, .34, .04)], [.38, .27], T_), e((.53, .14, .16), (.32, .15, .42), TS)], 220, None),
    'jambeD': ([t([(-.42, .95, 0), (-.52, .34, .04)], [.38, .27], T_), e((-.53, .14, .16), (.32, .15, .42), TS)], 220, None),
}


def ecrit(P):
    s = open(SORTIE, encoding='utf-8').read()
    a, b = s.index('/*PEAUX*/'), s.index('/*FIN PEAUX*/')
    L = ',\n'.join('  %s: %s' % (n, json.dumps(P[n], separators=(',', ':'))) for n in P)
    open(SORTIE, 'w', encoding='utf-8').write(s[:a] + '/*PEAUX*/ const PEAUX = {\n' + L + '\n};\n' + s[b:])


if __name__ == '__main__':
    s = open(SORTIE, encoding='utf-8').read()
    m = re.search(r'/\*PEAUX\*/ const PEAUX = \{\n(.*?)\n\};\n/\*FIN PEAUX\*/', s, re.S)
    P = json.loads('{' + re.sub(r'^  (\w+):', r'"\1":', m.group(1), flags=re.M) + '}') if m and m.group(1).strip() else {}
    for n in sys.argv[1:] or BETES:
        P[n] = {k: peau(*v) for k, v in BETES[n].items()}
        print(n, sum(q['n'] for q in P[n].values()), 'triangles', flush=True)
        ecrit(P)
