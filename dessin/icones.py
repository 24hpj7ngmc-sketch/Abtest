# Dessine les icônes de l'appli « Atelier » (un crayon sur le fond du jeu) : icon-180.png, icon-192.png, icon-512.png.
# À lancer une fois (python3 dessin/icones.py) ; les PNG sont gardés dans le dépôt.
import os
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))

def dessine(n):
    S = 4  # on dessine en grand puis on réduit (bords lisses)
    m = n * S
    im = Image.new('RGB', (m, m), (13, 42, 55))
    d = ImageDraw.Draw(im)
    # fond : un dégradé sobre bleu nuit vers bleu-vert, comme l'icône du jeu
    for y in range(m):
        t = y / m
        d.line([(0, y), (m, y)], fill=(int(13 + 22 * t), int(42 + 50 * t), int(55 + 58 * t)))
    u = m / 100.0
    P = lambda x, y: (x * u, y * u)
    # trois traits de construction (une vue filaire) derrière le crayon
    for k, a in enumerate((0.55, 0.4, 0.28)):
        c = (int(95 + 60 * a), int(208 * a + 40), int(104 * a + 60))
        d.line([P(14, 78 - k * 9), P(56, 78 - k * 9)], fill=c, width=int(2.2 * u))
    # le crayon, incliné à 45 degrés : corps jaune, bande de métal, gomme rouge, mine sombre
    def pt(l, w):  # l le long du crayon (0 = pointe), w en travers ; repère tourné de 45 degrés
        x0, y0 = 22, 80
        return P(x0 + (l + w) * 0.7071, y0 - (l - w) * 0.7071)
    L0, L1, L2, L3, L4 = 0, 16, 26, 74, 84
    H = 9
    d.polygon([pt(L0, 0), pt(L1, -H), pt(L1, H)], fill=(240, 205, 160))        # bois taillé
    d.polygon([pt(L0, 0), pt(7, -3.4), pt(7, 3.4)], fill=(40, 46, 54))         # mine
    d.polygon([pt(L1, -H), pt(L3, -H), pt(L3, H), pt(L1, H)], fill=(255, 207, 90))  # corps
    d.polygon([pt(L1, 0), pt(L3, 0), pt(L3, H), pt(L1, H)], fill=(224, 170, 50))    # côté ombré
    d.polygon([pt(L3, -H), pt(L3 + 6, -H), pt(L3 + 6, H), pt(L3, H)], fill=(170, 180, 189))  # virole
    d.polygon([pt(L3 + 6, -H), pt(L4 + 4, -H + 1), pt(L4 + 4, H - 1), pt(L3 + 6, H)], fill=(217, 80, 63))  # gomme
    return im.resize((n, n), Image.LANCZOS)

for n in (180, 192, 512):
    dessine(n).save(os.path.join(ICI, 'icon-%d.png' % n))
    print('icon-%d.png' % n)
