# Les images dessinées des ouvertures 13 à 15 : détourées en grand, aquarelle et son crayon, bande dessinée.
# python3 dessins.py <dossier des détourés A_*.png> <image de la plage> <image du magasin>
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N
A, PLAGE, MAG = sys.argv[1:4]; D = '../dessins/'; rng = np.random.default_rng(4)
G = lambda a, s: N.gaussian_filter(a, (s, s, 0) if a.ndim == 3 else s)
def bruit(h, w, l):
    o = np.zeros((h, w))
    for s, p in l: b = N.gaussian_filter(rng.standard_normal((h // max(1, s // 3) + 8, w // max(1, s // 3) + 8)), 3 if s > 2 else .6); b = np.asarray(Image.fromarray(b.astype('f4')).resize((w, h), Image.BICUBIC)); o += p * b / b.std()
    return o
def ouvre(id): i = Image.open(f'{A}/A_{id}.png').convert('RGBA'); return i.crop(i.getbbox())
for id in ['tomates', 'baguette', 'citrons', 'glaces']:
    i = ouvre(id); i.thumbnail((620, 620), Image.LANCZOS); i.save(D + id + '.webp', quality=86, method=6)
# --- bande dessinée : aplats, trame de points dans les ombres, gros trait noir
def trame(rgb, pas=6, n=5, sat=1.45):
    h, w, _ = rgb.shape; a = np.stack([N.median_filter(rgb[..., k], 5) for k in range(3)], -1); g = a.mean(-1, keepdims=True); a = np.clip(g + (a - g) * sat, 0, 1); a = np.round(a * n) / n
    y, x = np.mgrid[:h, :w]; u, v = (x + y) / 1.414, (x - y) / 1.414; d = np.hypot((u % pas) - pas / 2, (v % pas) - pas / 2); L = N.gaussian_filter(rgb.mean(-1), 2); r = np.clip((.62 - L) * 1.5, 0, 1) ** .6 * pas * .5; m = np.clip(r - d + .5, 0, 1)[..., None]; return a * (1 - m * .55)
def bords(rgb, k=1.): L = N.gaussian_filter(rgb.mean(-1), 1.2); e = np.hypot(N.sobel(L, 0), N.sobel(L, 1)); return np.clip((e - .16) * 4 * k, 0, 1)[..., None]
for id in ['batonnets', 'baguette', 'citronnade', 'tomates', 'chips', 'camembert', 'glaces', 'oeufs']:
    i = ouvre(id); i.thumbnail((440, 440), Image.LANCZOS); p = 14; c = Image.new('RGBA', (i.width + 2 * p, i.height + 2 * p)); c.paste(i, (p, p)); a = np.asarray(c).astype(float) / 255; al = a[..., 3]; rgb = a[..., :3] * al[..., None] + (1 - al[..., None])
    b = trame(np.clip(rgb * 1.08, 0, 1)); b = b * (1 - bords(rgb) * .85); s = np.clip(N.gaussian_filter(N.grey_dilation((al > .5).astype(float), footprint=np.hypot(*np.mgrid[-6:7, -6:7]) <= 6), .8) * 1.5 - .25, 0, 1); o = np.dstack([b * al[..., None] + np.array([.06, .05, .09]) * (1 - al[..., None]), np.maximum(al, s)]); Image.fromarray((np.clip(o, 0, 1) * 255).astype('u1')).save(D + 'bd-' + id + '.webp', quality=80, method=6)
i = Image.open(MAG).convert('RGB'); w, h = i.size; i = i.crop((0, int(h * .3), w, h)).resize((720, int(720 * h * .7 / w)), Image.LANCZOS); i = i.crop((0, 0, 720, int(i.height * .6))); a = np.asarray(i).astype(float) / 255; a = np.clip(a * 1.35, 0, 1); b = trame(a, 7, 5, 1.5) * (1 - bords(a, .8)); Image.fromarray((np.clip(b, 0, 1) * 255).astype('u1')).save(D + 'bd-magasin.webp', quality=74, method=6)
# --- aquarelle : on déforme, on lisse par zones, le pigment s'accumule au bord, le papier ressort
i = Image.open(PLAGE).convert('RGB'); W = 840; H = round(i.height * W / i.width); a = np.asarray(i.resize((W, H), Image.LANCZOS)).astype(float) / 255
y, x = np.mgrid[:H, :W].astype(float); dx, dy = bruit(H, W, [(26, 3.2), (90, 4)]), bruit(H, W, [(26, 3.2), (90, 4)]); q = np.stack([N.map_coordinates(a[..., k], [y + dy, x + dx], order=1, mode='reflect') for k in range(3)], -1)
for _ in range(3): # lissage qui garde les bords (Kuwahara)
    r = 4; m = [], []; f = [N.uniform_filter(q, (r + 1, r + 1, 1), origin=(oy, ox, 0)) for oy in (-2, 2) for ox in (-2, 2)]; f2 = [N.uniform_filter(q * q, (r + 1, r + 1, 1), origin=(oy, ox, 0)) - g * g for (oy, ox), g in zip([(-2, -2), (-2, 2), (2, -2), (2, 2)], f)]; k = np.argmin(np.stack([v.sum(-1) for v in f2]), 0); q = np.take_along_axis(np.stack(f), k[None, ..., None], 0)[0]
g = q.mean(-1, keepdims=True); q = np.clip(g + (q - g) * 1.3, 0, 1); dens = 1 - q; e = np.clip(N.gaussian_filter(q.mean(-1), 1.5) - N.gaussian_filter(q.mean(-1), 7), -1, 1)[..., None]
lave = bruit(H, W, [(60, .10), (180, .13), (12, .035)])[..., None]; grain = bruit(H, W, [(1, .5), (4, .8)])[..., None]; dens = dens * (.86 + lave) - e * 1.3 * dens + grain * .035 * (dens + .1); papier = np.array([.995, .985, .955]) - (grain * .008)
eau = np.clip(papier * (1 - np.clip(dens, 0, 1) * .97), 0, 1); Image.fromarray((eau * 255).astype('u1')).save(D + 'aquarelle.webp', quality=78, method=6)
L = N.gaussian_filter(q.mean(-1), 1); tr = N.gaussian_filter(np.hypot(N.sobel(L, 0), N.sobel(L, 1)), .8); tr = np.clip(tr * 3.2 - .12, 0, 1) * np.clip(.75 + grain[..., 0] * .3, 0, 1.2); hach = (np.sin((x + y * .8) * .9 + dx * .5) > .25) * np.clip(.42 - L, 0, 1) * .9 * np.clip(.7 + grain[..., 0] * .4, 0, 1)
c = papier * (1 - np.clip(tr * .72 + hach * .5, 0, .85)[..., None] * np.array([.72, .68, .6])); Image.fromarray((np.clip(c, 0, 1) * 255).astype('u1')).save(D + 'crayon.webp', quality=66, method=6)
