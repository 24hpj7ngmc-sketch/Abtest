#!/usr/bin/env python3
# Fabrique donnees/carte.json : les rues, bâtiments, eau et verdure de Hennebont, en décimètres autour du magasin.
#   python3 fabriquer_carte.py <dossier des extraits>   (pip install shapely numpy ; extraits : telecharger.py)
# Source : Overture Maps, © contributeurs OpenStreetMap (ODbL).
import glob, json, math, os, sys
import numpy as np, shapely
from shapely.geometry import shape, box
from shapely.ops import substring

DOSSIER = sys.argv[1]
O = (-3.27821102, 47.80433772)  # le magasin, d'après Overture Maps
KX, KY = 111320 * math.cos(math.radians(O[1])) * 10, 1111950
CLASSES = ['trunk', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service', 'unknown', 'pedestrian', 'footway', 'path', 'steps']
ROULE = range(1, 7)  # là où un scooter de livraison peut passer
# la zone de livraison et sa marge : les morceaux de 800 m de la ville (dessin/hennebont/morceaux, repère de la ville : x est, z sud, depuis X0, Z0 ; le magasin y est en 21.6, -37.5)
X0, Z0, COTE = -4000, -7200, 800
CASES = [tuple(map(int, os.path.basename(f)[:-3].split('_'))) for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../dessin/hennebont/morceaux/*.js'))]
ZONE = shapely.unary_union([box((X0 + i * COTE - 21.6) * 10, (-37.5 - Z0 - (j + 1) * COTE) * 10, (X0 + (i + 1) * COTE - 21.6) * 10, (-37.5 - Z0 - j * COTE) * 10) for i, j in CASES])
shapely.prepare(ZONE)


def lire(n):
    return json.load(open(f'{DOSSIER}/{n}.json'))


def metres(g):
    return shapely.transform(shape(g), lambda a: np.c_[(a[:, 0] - O[0]) * KX, (a[:, 1] - O[1]) * KY])


def polygones(g):
    if g.geom_type == 'Polygon':
        return [g] if g.area > 200 else []
    return [p for h in getattr(g, 'geoms', []) for p in polygones(h)]


def triangles(g):
    # [x, y, …] trois points par triangle
    return [round(v) for p in polygones(g) for t in shapely.constrained_delaunay_triangles(p).geoms for c in list(t.exterior.coords)[:3] for v in c]


def interdit(r, sens):
    for a in r.get('access_restrictions') or []:
        q = a.get('when') or {}
        if a['access_type'] == 'denied' and not q.get('mode') and not q.get('during') and not q.get('vehicle') and q.get('heading') in (None, sens):
            # « denied » sans condition, puis « allowed » pour les riverains : on laisse passer, un livreur est attendu
            return q.get('heading') is not None or not any(b['access_type'] == 'allowed' for b in r['access_restrictions'])
    return False


noms, index, carrefours, points, rues = [], {}, {}, [], []


def nom(n):
    if not n:
        return -1
    n = n.replace('Plasenn ar Marichal Foch', 'Place Maréchal Foch')  # OpenStreetMap ne donne que le nom breton
    if n not in index:
        index[n] = len(noms)
        noms.append(n)
    return index[n]


def carrefour(i, c):
    if i not in carrefours:
        carrefours[i] = len(points) // 2
        points.extend((round(c[0]), round(c[1])))
    return carrefours[i]


for r in lire('segment'):
    r['class'] = {'primary': 'secondary'}.get(r['class'], r['class'])  # même vitesse et même dessin
    if r['subtype'] != 'road' or r['class'] not in CLASSES:
        continue
    g, k = metres(r['geometry']), CLASSES.index(r['class'])
    if not g.intersects(ZONE):
        continue
    sens = (0 if interdit(r, 'forward') else 1) + (0 if interdit(r, 'backward') else 2) if k in ROULE else 0
    cs = sorted(r['connectors'], key=lambda c: c['at'])
    for a, b in zip(cs, cs[1:]):
        p = substring(g, a['at'], b['at'], normalized=True)
        if p.geom_type != 'LineString' or p.length < 1:
            continue
        c = [round(v) for q in p.simplify(3).coords for v in q]
        # [classe, nom, sens (1 aller, 2 retour, 3 les deux), carrefour de départ, d'arrivée, x, y, …]
        rues.append([k, nom(r['n']), sens, carrefour(a['connector_id'], p.coords[0]), carrefour(b['connector_id'], p.coords[-1])] + c)

batiments = []
for b in lire('building'):
    h = round((b.get('height') or (b.get('num_floors') or 0) * 3 or 6.5) * 10)
    for p in polygones(metres(b['geometry']).simplify(5)):
        if not p.intersects(ZONE):
            continue
        p = shapely.geometry.polygon.orient(shapely.Polygon(p.exterior))
        c = [(round(x), round(y)) for x, y in p.exterior.coords[:-1]]
        rang = {q: i for i, q in enumerate(c)}
        t = [rang.get((round(x), round(y)), 0) for t in shapely.constrained_delaunay_triangles(p).geoms for x, y in list(t.exterior.coords)[:3]]
        batiments.append([h, len(c)] + [v for q in c for v in q] + t)

aire = lambda L: triangles(shapely.unary_union([metres(r['geometry']).buffer(0).intersection(ZONE).simplify(8) for r in L if r['geometry']['type'].endswith('Polygon')]))
VERT = ('grass', 'park', 'pitch', 'forest', 'wood', 'meadow', 'cemetery', 'garden')
carte = {'noms': noms, 'points': points, 'rues': rues, 'batiments': batiments, 'eau': aire(lire('water')),
         'vert': aire([r for r in lire('land_use') + lire('land') if r['class'] in VERT])}
s = json.dumps(carte, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../donnees/carte.json'), 'w').write(s)
print(len(s) // 1000, 'Ko', {k: len(v) for k, v in carte.items()})
