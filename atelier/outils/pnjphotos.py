#!/usr/bin/env python3
# (île vivante) Fabrique gfx/pnj-photos.js : les villageois en pied, un par métier (PNJPHOTO : libre, pioche, marteau, balance, sac, garde, troupe), tirés du modèle pnj.villageois
# par l'outil d'aperçu, pour les lignes de la Mairie (lobby/metiers.js). Fond transparent, 48 × 72 px, 32 couleurs.   usage : python3 outils/pnjphotos.py
import base64, io, os, subprocess, tempfile
from PIL import Image

OUTILS = [('libre', '', 0), ('pioche', 'pioche', 0), ('marteau', 'marteau', 2), ('balance', 'balance', 1), ('sac', 'sac', 0), ('garde', 'garde', 2), ('troupe', 'troupe', 1)]
W, H, COULEURS = 48, 72, 32
D = tempfile.mkdtemp()
out = []
for cle, o, v in OUTILS:
    p = os.path.join(D, cle + '.png')
    a = ['node', 'gfx/preview.js', p, 'gfx/models/shared.js,gfx/models/pnj.js', 'pnj.villageois', 'v=%d' % v, 'views=tete', 'ty=1.0', 'dabs=2.6', 'ref=0', 'ground=0', 'bg=ff00ff', 'tw=240', 'th=360', 'cols=1']
    if o:
        a.insert(5, 'o=' + o)
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL)
    im = Image.open(p).convert('RGBA')
    w, h = im.size
    im = im.crop((0, 18, w, h))
    px = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r, g, b, _ = px[x, y]
            if r > 180 and b > 180 and g < 100:
                px[x, y] = (0, 0, 0, 0)
    im = im.crop(im.getbbox())
    k = min(W / im.size[0], H / im.size[1])
    im = im.resize((max(1, round(im.size[0] * k)), max(1, round(im.size[1] * k))), Image.LANCZOS)
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    c.paste(im, ((W - im.size[0]) // 2, H - im.size[1]))
    c = c.quantize(COULEURS, method=Image.Quantize.FASTOCTREE)
    b = io.BytesIO()
    c.save(b, 'PNG', optimize=True)
    out.append("%s:'data:image/png;base64,%s'" % (cle, base64.b64encode(b.getvalue()).decode()))
open('gfx/pnj-photos.js', 'w').write("// (île vivante) les villageois en pied, un par métier, pour les lignes de la Mairie (faits par outils/pnjphotos.py, ne pas éditer)\nconst PNJPHOTO={" + ','.join(out) + "};\n")
print('gfx/pnj-photos.js', os.path.getsize('gfx/pnj-photos.js'), 'octets ·', D)
