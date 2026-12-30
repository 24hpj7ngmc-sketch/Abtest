#!/usr/bin/env python3
# Allumer son panneau, puis dire chaque étape (26/12, « tu es censé l'ajouter tout seul ») : la toute première commande d'une conversation.
#   python3 dessin/chantier.py "Ville de Hennebont" "Commencé : j'allège la ville, puis je l'agrandis."
#   python3 dessin/chantier.py "Ville de Hennebont" "Je lis comment les maisons sont dessinées."
# Le panneau et la phrase partent tout de suite, sans photo ni code. Si ce travail a déjà montré un écran, il revient seul juste après.
# Plusieurs choses en même temps (28/12) : une tâche, un panneau à elle, qui ne suit que ses fichiers ; ils se regardent ensemble (« Diviser » au centre).
#   python3 dessin/chantier.py "Premier jour sur Mars" "Je sculpte le crabe." --tache "Les monstres" --suivre jeux/mars/monstres --page jeux/mars/monstres.html --ecran premier
#   python3 dessin/chantier.py "Premier jour sur Mars" "Les huit monstres sont faits." --tache "Les monstres" --fin
# Où il en est vraiment (les étapes faites sur le total) : --avance 60, avec n'importe quelle étape ; son vaisseau se remplit au centre (29/12).
# Le reste se passe à direct_blender.py : --nouveau, --ou atelier, --en-ligne… ; changer d'écran : direct_blender.py --chantier … --page … --ecran …
import fcntl, os, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from direct_blender import Firestore, lire_json, meme, sac_du_chantier


def ecran_retenu(titre, suivi):
    if suivi.get('page'):
        return suivi
    try:
        L = [f for f in Firestore().panneaux() if meme(f.get('titre', '')) == meme(titre) and f.get('page')]
    except (OSError, ValueError):
        return {}
    return max(L, key=lambda f: f['heure'], default={})


def mort(sac):
    # la machine a redémarré, ou il s'est arrêté : plus personne ne regarde les fichiers, et rien ne part vers le centre (30/12, « mon Synapse, il bouge pas »)
    try:
        with open(os.path.join(sac, 'suivi.verrou')) as v:
            fcntl.flock(v, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return True
    except OSError:
        return False


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1].startswith('--'):
        sys.exit('Direct : python3 dessin/chantier.py "Titre du grand travail" "ce que je fais, en une phrase simple"')
    titre, phrase, reste = sys.argv[1], sys.argv[2], sys.argv[3:]
    # une tâche : son nom s'ajoute au titre, et son panneau a sa mémoire à lui
    entier, tache = titre, []
    if '--tache' in reste[:-1]:
        i = reste.index('--tache')
        tache = reste[i:i + 2]
        del reste[i:i + 2]
        entier = titre + ' · ' + tache[1].strip()
    depot, blend = sac_du_chantier(entier)
    os.chdir(depot)
    suivi = lire_json(blend + '.direct/suivi.json', {})
    eteint = (not suivi or suivi.get('fini')) and not {'--en-ligne', '--fin', '--page', '--dossier'} & set(reste)
    ecran = ecran_retenu(entier, suivi) if eteint else {}
    # un guetteur arrêté est relancé à l'étape suivante, sur les mêmes fichiers et le même écran
    perdu = not eteint and suivi.get('page') and not {'--en-ligne', '--fin', '--page', '--dossier'} & set(reste) and mort(blend + '.direct')
    lance = lambda *o: subprocess.run([sys.executable, os.path.join(ICI, 'direct_blender.py'), '--chantier', titre, *tache, *o]).returncode
    if lance('--note', phrase, *reste):
        sys.exit(1)
    print('Direct : le panneau « %s » est allumé.' % entier if eteint else 'Direct : étape affichée.', flush=True)
    if perdu:
        chemins = [os.path.relpath(c, depot) for c in suivi.get('chemins') or []]
        lance('--page', suivi['page'], '--avant', suivi.get('avant') or '', *(['--couche'] if suivi.get('couche') else []), *(['--suivre', *chemins] if chemins and chemins != ['.'] else []))
        print('Direct : le guetteur s’était arrêté, il est relancé.')
    if ecran and lance('--page', ecran['page'], '--avant', ecran.get('avant') or '', *(['--couche'] if ecran.get('couche') else [])):
        print('Direct : l’écran d’avant n’a pas pu être photographié, donne le tien (--page … --ecran …).')
    elif eteint and not ecran and not tache:
        print('Direct : dès que tu sais quel écran tu travailles : direct_blender.py --chantier "%s" --page … --ecran "#bouton".' % titre)
