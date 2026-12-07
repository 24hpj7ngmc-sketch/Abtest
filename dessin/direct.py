#!/usr/bin/env python3
# Le Direct de l'Atelier (commande de Grand Dieu tout-puissant du 07/12) : montre en direct, dans l'onglet « Direct » de l'Atelier
# (dessin/src/js/12-direct.js, en ligne : https://24hpj7ngmc-sketch.github.io/Abtest/dessin/#direct), le modèle sur lequel tu travailles.
# À lancer par TOUT Claude du projet à chaque étape d'un modèle (LISEZMOI de dessin/, § 12 ; CLAUDE.md) :
#
#   python3 dessin/direct.py etape <fichier du modèle> <clé> "ce que tu fais, en une phrase" [--nom "Dragon de feu"] [--qui "Claude du dessinateur"]
#                                  [--page index.html|toit.html|ile.html] [--ctx '{"lvl":3,"el":"eau"}']
#   python3 dessin/direct.py fin "Le dragon est publié"      (le travail est fini : l'onglet dit « Terminé », puis « Aucun travail en cours »)
#   python3 dessin/direct.py voir                             (ce que montre le Direct en ce moment)
#
# Le script pousse sur main SEULEMENT dessin/direct/ (direct.json et la copie du fichier du modèle, dessin/direct/etapes/<n>.js ; les
# cinq dernières étapes sont gardées) : un commit fait à part (git commit-tree, sur le main du dépôt en ligne), sans toucher ta branche,
# tes fichiers ni ton index. Il marche donc aussi depuis une branche de travail (master prod) : ton modèle se voit avant d'être publié.
# Il ne change ni le jeu, ni les pages de l'Atelier, ni son numéro de version (fabriquer.py numero() ne compte pas dessin/direct/).
# Le fichier du modèle doit se suffire avec les modèles de son île déjà publiés (kit K, SH, MODELS) : c'est lui qui est copié, tel quel.
import argparse, datetime, json, os, re, shutil, subprocess, sys, tempfile, time

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
DOSSIER = 'dessin/direct'
GARDE = 5


def git(*a, env=None, entree=None):
    r = subprocess.run(['git', *a], cwd=RACINE, capture_output=True, text=True, env=env, input=entree, timeout=120)
    if r.returncode:
        raise RuntimeError('git %s : %s' % (a[0], (r.stderr or r.stdout).strip()))
    return r.stdout


def maintenant():
    return datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat().replace('+00:00', 'Z')


def page_de(chemin):
    # l'île du modèle, d'après son dossier
    c = chemin.replace(os.sep, '/')
    if '/toit/' in c or c.startswith('jeux/dt/') or '/jeux/dt/' in c:
        return 'toit.html'
    if '/modeles/ile/' in c or c.startswith('jeux/ile/') or '/jeux/ile/' in c:
        return 'ile.html'
    return 'index.html'


def nom_de(texte, cle):
    # le nom donné dans le fichier (MODELS['clé'].nom = '…'), sinon la clé
    m = re.search(r"MODELS\[['\"]" + re.escape(cle) + r"['\"]\]\.nom\s*=\s*(['\"])(.+?)\1", texte)
    return m.group(2) if m else cle


def lire_distant(base, rel):
    try:
        return git('show', base + ':' + rel)
    except RuntimeError:
        return None


def pousser(construire, message, essai=False):
    # construire(base, actuel) → (données de direct.json, {chemin: texte}, [chemins à enlever]) ; recommencé si main a bougé entre-temps
    for n in range(6):
        git('fetch', '-q', 'origin', 'main')
        base = git('rev-parse', 'FETCH_HEAD').strip()
        t = lire_distant(base, DOSSIER + '/direct.json')
        try:
            actuel = json.loads(t) if t else None
        except ValueError:
            actuel = None
        data, fichiers, enlever = construire(base, actuel)
        fichiers = dict(fichiers)
        fichiers[DOSSIER + '/direct.json'] = json.dumps(data, ensure_ascii=False, indent=1) + '\n'
        if essai:
            print(fichiers[DOSSIER + '/direct.json'])
            print('(essai : rien poussé ; fichiers : %s ; enlevés : %s)' % (', '.join(sorted(fichiers)), ', '.join(enlever) or 'aucun'))
            return data
        tmp = tempfile.mkdtemp()
        try:
            env = dict(os.environ, GIT_INDEX_FILE=os.path.join(tmp, 'index'))
            git('read-tree', base, env=env)
            for rel, texte in fichiers.items():
                blob = git('hash-object', '-w', '--stdin', entree=texte).strip()
                git('update-index', '--add', '--cacheinfo', '100644,%s,%s' % (blob, rel), env=env)
            for rel in enlever:
                git('update-index', '--force-remove', rel, env=env)
            arbre = git('write-tree', env=env).strip()
            commit = git('commit-tree', arbre, '-p', base, '-m', message).strip()
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
        try:
            git('push', '-q', 'origin', commit + ':refs/heads/main')
            print('Direct : étape poussée sur main (%s). Elle apparaît dans l’onglet Direct en moins d’une minute (souvent bien plus vite).' % commit[:9])
            return data
        except RuntimeError as e:
            print('Direct : main a bougé ou le réseau a raté (%s) ; nouvel essai…' % str(e)[:160])
            time.sleep(2 * (n + 1))
    sys.exit('Direct : impossible de pousser sur main après 6 essais.')


def etape(a):
    chemin = os.path.abspath(a.fichier)
    if not os.path.isfile(chemin):
        sys.exit('Direct : fichier introuvable : ' + a.fichier)
    texte = open(chemin, encoding='utf-8').read()
    if not re.search(r"MODELS\[['\"]" + re.escape(a.cle) + r"['\"]\]\s*=", texte):
        sys.exit('Direct : la clé « %s » n’est pas définie dans %s (MODELS[\'%s\'] = …).' % (a.cle, a.fichier, a.cle))
    if shutil.which('node'):
        r = subprocess.run(['node', '--check', chemin], capture_output=True, text=True)
        if r.returncode:
            sys.exit('Direct : faute de syntaxe dans le fichier, rien poussé :\n' + r.stderr.strip()[-600:])
    ctx = None
    if a.ctx:
        try:
            ctx = json.loads(a.ctx)
            assert isinstance(ctx, dict)
        except Exception:
            sys.exit('Direct : --ctx doit être un objet JSON, par exemple \'{"lvl":3}\'.')
    rel = os.path.relpath(chemin, RACINE).replace(os.sep, '/')
    page = a.page or page_de(rel)
    nom = a.nom or nom_de(texte, a.cle)
    qui = a.qui or os.environ.get('DIRECT_QUI') or 'Claude'
    heure = maintenant()

    def construire(base, actuel):
        etapes = list((actuel or {}).get('etapes') or [])
        n = max([int(e.get('n', 0)) for e in etapes] + [int((actuel or {}).get('n', 0) or 0)]) + 1
        e = {'n': n, 'fichier': 'etapes/%d.js' % n, 'heure': heure, 'phrase': a.phrase, 'cle': a.cle, 'page': page, 'nom': nom, 'source': rel}
        if ctx:
            e['ctx'] = ctx
        etapes = (etapes + [e])[-GARDE:]
        gardes = {DOSSIER + '/' + x['fichier'] for x in etapes}
        enlever = []
        for l in git('ls-tree', '-r', '--name-only', base, '--', DOSSIER + '/etapes').splitlines():
            if l not in gardes:
                enlever.append(l)
        data = {'v': 1, 'etat': 'encours', 'n': n, 'cle': a.cle, 'page': page, 'nom': nom, 'qui': qui, 'phrase': a.phrase, 'heure': heure, 'source': rel, 'etapes': etapes}
        if ctx:
            data['ctx'] = ctx
        return data, {DOSSIER + '/etapes/%d.js' % n: texte}, enlever

    pousser(construire, 'Direct : %s — %s' % (nom, a.phrase), a.essai)


def fin(a):
    heure = maintenant()

    def construire(base, actuel):
        if not actuel:
            sys.exit('Direct : rien en cours.')
        d = dict(actuel)
        d.update({'etat': 'fini', 'heure': heure, 'phrase': a.phrase or 'Terminé'})
        if a.qui:
            d['qui'] = a.qui
        return d, {}, []

    pousser(construire, 'Direct : fini — %s' % (a.phrase or 'Terminé'), a.essai)


def voir(a):
    git('fetch', '-q', 'origin', 'main')
    t = lire_distant(git('rev-parse', 'FETCH_HEAD').strip(), DOSSIER + '/direct.json')
    print(t or 'Direct : rien (pas encore de dessin/direct/direct.json sur main).')


def main():
    p = argparse.ArgumentParser(description='Le Direct de l’Atelier : montrer le modèle en cours (dessin/LISEZMOI.md, § 12).')
    s = p.add_subparsers(dest='quoi', required=True)
    e = s.add_parser('etape', help='pousser une étape du modèle')
    e.add_argument('fichier')
    e.add_argument('cle')
    e.add_argument('phrase')
    e.add_argument('--nom')
    e.add_argument('--qui', help='qui travaille (« Claude du dessinateur », « master prod »…) ; sinon $DIRECT_QUI, sinon « Claude »')
    e.add_argument('--page', choices=['index.html', 'toit.html', 'ile.html'])
    e.add_argument('--ctx', help='les réglages du modèle à montrer, en JSON : {"lvl":3,"el":"eau","arme":1}')
    e.add_argument('--essai', action='store_true', help='montrer sans pousser')
    f = s.add_parser('fin', help='le travail est fini')
    f.add_argument('phrase', nargs='?', default='')
    f.add_argument('--qui')
    f.add_argument('--essai', action='store_true')
    s.add_parser('voir', help='ce que montre le Direct')
    a = p.parse_args()
    {'etape': etape, 'fin': fin, 'voir': voir}[a.quoi](a)


if __name__ == '__main__':
    main()
