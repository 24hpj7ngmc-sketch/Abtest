#!/usr/bin/env python3
# Les mémoires du projet dans le centre de contrôle (28/12) : l'historique de ce qui vient d'être fait et les bulles de mémoire du cerveau. À la fin d'un travail :
#   python3 dessin/memoire.py --titre "L'île du jeu" --chantier "L'Île des Cinq" --etat pause --ou "V26.3 en ligne." --suite "Les murs de la Forge." \
#       --but "…" --decide "…" --decide "…" --refuse "…" --reste "…" --pas-verifie "…"
#   --fait "Le suivi est passé en haut" (seul avec --chantier, ou avec le reste) : une ligne de l'historique en haut du centre, à chaque chose finie et en ligne
#   python3 dessin/memoire.py --fichier fiches.json   (une liste)   ·   --oter "Titre"   ·   --voir
# Une ligne par sujet, remplacée en entier. Le contenu part dans la base du Direct, JAMAIS dans le dépôt (public) ; l'associé la lit aussi :
# ni code, ni adresse ou zone de livraison, ni numéro, ni détail personnel. Ce qui y ressemble est refusé.
import argparse, json, os, re, sys, urllib.error, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from direct_blender import Firestore, maintenant

ETATS = ('encours', 'attend', 'pause', 'fini')
HISTO = 'Historique'
LISTES = ('decide', 'refuse', 'reste', 'verifie')
INTERDIT = (('un code', r'(?=[\w-]*\d)(?=[\w-]*[A-Z])(?=[\w-]*[a-z])[\w-]{20,}'), ('une adresse mail', r'\S+@\S+\.\w+'), ('un numéro de téléphone', r'(?:\+33|\b0)[ .]?[1-9](?:[ .]?\d\d){4}\b'),
            ('une adresse', r'(?i)\b\d+,? (?:bis,? )?(?:rue|avenue|impasse|chemin|boulevard|allée|place) '))


def verifier(f):
    if not f.get('titre') or f.get('etat') not in ETATS:
        sys.exit('Mémoire : il faut un titre et un état (%s).' % ', '.join(ETATS))
    t = json.dumps(f, ensure_ascii=False)
    for nom, r in INTERDIT:
        if re.search(r, t) or (os.environ.get('DIRECT_CODE') or '\0') in t:
            sys.exit('Mémoire refusée (%s) : on dirait qu’il y a %s dedans.' % (f['titre'], nom))


def requete(u, corps=None):
    return json.loads(urllib.request.urlopen(urllib.request.Request(u, corps and json.dumps(corps).encode(), {'Content-Type': 'application/json'}), timeout=30).read())


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    for k in ('titre', 'chantier', 'etat', 'ou', 'suite', 'but', 'fichier', 'oter', 'fait'):
        a.add_argument('--' + k)
    for k in ('decide', 'refuse', 'reste'):
        a.add_argument('--' + k, action='append', default=[])
    a.add_argument('--pas-verifie', dest='verifie', action='append', default=[])
    a.add_argument('--voir', action='store_true')
    a = a.parse_args()
    b = Firestore()
    doc = b.doc + '/memoire/tout'
    try:
        M = json.loads(requete(b.url[:b.url.index('/v1/') + 4] + doc)['fields']['d']['stringValue'])
    except urllib.error.HTTPError as e:
        if e.code != 404:
            raise
        M = []
    if a.voir:
        sys.exit(print(json.dumps(M, ensure_ascii=False, indent=1)))
    if a.fichier:
        with open(a.fichier, encoding='utf-8') as f:
            N = json.load(f)
    elif a.titre:
        N = [{k: v for k, v in vars(a).items() if v and k in ('titre', 'chantier', 'etat', 'ou', 'suite', 'but') + LISTES}]
    else:
        N = []
    if not N and not a.oter and not a.fait:
        sys.exit('Mémoire : --fait …, --titre …, --fichier …, --oter … ou --voir')
    t = maintenant()
    for f in N:
        verifier(f)
        f['maj'] = t
        M = [x for x in M if x['titre'] != f['titre']] + [f]
    M = [x for x in M if x['titre'] != a.oter]
    if a.fait:
        # une fiche à part, « Historique » : les anciennes copies de cet outil la gardent telle quelle
        H = next((x for x in M if x['titre'] == HISTO), {'titre': HISTO, 'etat': 'fini', 'faits': []})
        if len(a.fait) > 60:
            sys.exit('Mémoire : une ligne courte, 60 lettres au plus (%d).' % len(a.fait))
        H['faits'] = [{'t': a.fait, 'c': a.chantier or a.titre or '', 'h': t}] + [x for x in H['faits'] if x['t'] != a.fait][:19]
        verifier(H)
        H['maj'] = t
        M = [x for x in M if x['titre'] != HISTO] + [H]
    champs = {'heure': {'stringValue': t}, 'd': {'stringValue': json.dumps(M, ensure_ascii=False)}}
    requete(b.url, {'writes': [{'update': {'name': doc, 'fields': champs}}]})
    print('Mémoire : %d fiche(s) dans le centre de contrôle.' % len(M))
