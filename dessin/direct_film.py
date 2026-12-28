#!/usr/bin/env python3
# Montrer une partie en mouvement dans le Direct (28/12, « je veux voir le direct de sa simulation ») : quelques secondes d'images, avec leur phrase.
#   python3 dessin/direct_film.py "Premier jour sur Mars" /tmp/images "Le robot forge son premier lingot." --pas 133
# Le dossier contient des JPEG dans l'ordre de leurs noms (480 points de large, une cinquantaine : 480 Ko au plus en tout).
# Le film tourne à la place de la 3D, dans l'onglet Direct et au centre de contrôle, jusqu'au suivant. Le jeu de Mars s'en sert dans jeux/mars/outils/film.js.
import base64, glob, os, sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from direct_blender import LIMITE, ajouter_ligne, lancer_facteur, maintenant, sac_du_chantier


def film(titre, images, phrase, pas=133):
    L = ['data:image/jpeg;base64,' + base64.b64encode(b).decode() for b in images]
    # trop lourd pour un envoi : une image sur deux, deux fois plus longtemps
    while sum(map(len, L)) > LIMITE - 5000 and len(L) > 8:
        L, pas = L[::2], pas * 2
    sac = sac_du_chantier(titre)[1] + '.direct'
    if not os.path.exists(os.path.join(sac, 'lignes')):
        return print('Direct : ce chantier n’est pas allumé, lancer dessin/chantier.py d’abord.')
    ajouter_ligne(sac, 'G', {'t': maintenant(), 'no': phrase, 'o': [{'o': 'img', 'src': L[0], 'film': L, 'pas': pas, 'suite': 1}]})
    lancer_facteur(sac, {})
    print('Direct : %d images, %d Ko — %s' % (len(L), sum(map(len, L)) // 1024, phrase))


if __name__ == '__main__':
    a = sys.argv[1:]
    pas = int(a[a.index('--pas') + 1]) if '--pas' in a else 133
    I = []
    for f in sorted(glob.glob(os.path.join(a[1], '*.jpg'))):
        with open(f, 'rb') as x:
            I.append(x.read())
    if len(I) < 2:
        sys.exit('Direct : pas d’images dans ' + a[1])
    film(a[0], I, a[2], pas)
