#!/usr/bin/env python3
# la preuve que « Nouveau rendu : non » redonne le jeu d'avant : après  AVANT=1 PREUVE=1 node tests/rendushot.js place
# compare shots/preuve-A.png (avant d'allumer), -A2 (40 images plus tard, sans rien toucher) et -B (après avoir allumé puis éteint).
# Un point « diffère » si une de ses trois couleurs bouge de plus de 2 niveaux sur 255.
from PIL import Image, ImageChops
def diff(a, b):
    d = ImageChops.difference(Image.open(a).convert('RGB'), Image.open(b).convert('RGB'))
    r, g, b = d.split()
    h = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v > 2 else 0).histogram()
    return 100.0 * h[255] / (d.size[0] * d.size[1]), max(x[1] for x in d.getextrema())
for nom, a, b in (('sans rien toucher (A, A2)', 'A', 'A2'), ('allumé (A, N)', 'A', 'N'), ('allumé puis éteint (A, B)', 'A', 'B')):
    p, m = diff('shots/preuve-%s.png' % a, 'shots/preuve-%s.png' % b)
    print('%-28s : %6.3f %% des points diffèrent, écart le plus grand %d / 255' % (nom, p, m))
