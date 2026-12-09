#!/usr/bin/env python3
"""Le bouton unique du master qualité : lance les séries choisies, puis fait le bilan, une ligne par test.

    python3 qualite/tests.py [rapide|complete] [tout|ile|jeux|commun|atelier] ...      (depuis n'importe où)
    ex.  python3 qualite/tests.py complete tout        (≈ 1 h)
         python3 qualite/tests.py rapide ile jeux      (≈ 15 min)

  ile     = l'île (le lobby, atelier/)         rapide : ./vite.sh   complète : ./tout.sh + tous les tests qui n'y sont pas
  jeux    = L'Île des Cinq et Dernier Toit     rapide : ./vite.sh, tests/tout.js vite   complète : ./tout.sh (+ les autres), tests/tout.js
  commun  = les modules communs                l'ATH commun (ath/test.js), l'écran de fin (commun/test-fin.js)
  atelier = l'Atelier du dessinateur (dessin/) rapide : modèles et interface   complète : node dessin/test.js (≈ 16 min)

Le garde-fou (qualite/garde-fou.py) passe toujours en premier. Une série à la fois (2 processeurs).
Chaque test rouge est relancé seul une fois : « vert seul » = test fragile (à réparer quand même), « rouge seul » = vraie erreur.
En complète avec l'île, le poids du jeu est mesuré à la fin (qualite/poids.js, sans rien écrire : ajoute « note » pour l'inscrire).
Bilan : /tmp/qualite/bilan.txt ; journaux complets : /tmp/qualite/*.log. Code de sortie 1 s'il reste du rouge.
"""
import os, re, subprocess, sys, time, datetime

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = '/tmp/qualite'
os.makedirs(T, exist_ok=True)
os.makedirs(T + '/ile', exist_ok=True)
E = dict(os.environ)
# (ménage du 09/12) /opt/npm-tools (sharp, esbuild) s'ajoute même quand NODE_PATH existe déjà (sinon ecrans.js plantait : « Cannot find module 'sharp' »)
_np = [q for q in E.get('NODE_PATH', '').split(':') if q]
if '/opt/npm-tools/node_modules' not in _np:
    _np.append('/opt/npm-tools/node_modules')
E['NODE_PATH'] = ':'.join(_np)
if os.path.isdir('/opt/node22/bin'):
    E['PATH'] = '/opt/node22/bin:' + E['PATH']
E['ILE_TMP'] = T + '/ile'

args = [a.lower() for a in sys.argv[1:]]
MODE = 'complete' if ('complete' in args or 'complète' in args) else 'rapide'
PARTS = [a for a in args if a in ('tout', 'ile', 'île', 'jeux', 'commun', 'atelier')] or ['tout']
PARTS = ['commun', 'ile', 'jeux', 'atelier'] if 'tout' in PARTS else ['ile' if p == 'île' else p for p in PARTS]
NOTE = 'note' in args

DOSSIER = {'ile': 'atelier', 'ileDC': 'jeux/ile', 'dt': 'jeux/dt', 'commun': 'atelier', 'atelier': '.'}
NOM = {'ile': "l'île", 'ileDC': "L'Île des Cinq", 'dt': 'Dernier Toit', 'commun': 'modules communs', 'atelier': "l'Atelier", 'garde': 'garde-fou', 'poids': 'poids'}
resultats = []  # (partie, test, vert, ligne)
t_debut = time.time()


def lancer(cmd, cwd, journal):
    """lance une commande, montre ses lignes au fur et à mesure, les garde dans le journal ; rend (code, lignes)"""
    print('\n▶ %s   (%s)' % (cmd, cwd), flush=True)
    lignes = []
    with open(os.path.join(T, journal), 'w') as j:
        p = subprocess.Popen(cmd, shell=True, cwd=os.path.join(R, cwd), env=E, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors='replace')
        for l in p.stdout:
            j.write(l)
            l = l.rstrip('\n')
            lignes.append(l)
            print('  ' + l, flush=True)
        p.wait()
    return p.returncode, lignes


def lire(l):
    """une ligne de bilan d'une série → (test, vert) ; None si ce n'est pas une ligne de bilan"""
    m = re.match(r'^([\w-]+) : (\d+) raté\(s\)(.*)$', l)
    if m:
        return m.group(1), int(m.group(2)) == 0 and 'PLANTÉ' not in m.group(3)
    m = re.match(r'^(OK|banc|RATÉ|PLANTÉ)\s+([\w-]+)\s', l)
    if m:
        return m.group(2), m.group(1) in ('OK', 'banc')
    if l.startswith('mise en forme :'):
        return 'mise en forme', 'bonne' in l
    if l.startswith('règles :'):
        return 'règles (simulation)', 'identique' in l
    if l.startswith('fichiers communs :'):
        return 'copies des modules communs', 'RATÉ' not in l
    m = re.match(r'^commentaires : (\d+)', l)
    if m:
        return 'commentaires avalés', m.group(1) == '0'
    m = re.match(r'^NOMS MANQUANTS : (\d+)', l)
    if m:
        return 'noms manquants', m.group(1) == '0'
    if l.startswith('PLANTÉ syntaxe'):
        return 'syntaxe', False
    return None


def serie(partie, cmd, cwd, journal, syntaxe=False):
    t0 = time.time()
    code, lignes = lancer(cmd, cwd, journal)
    vus = 0
    for l in lignes:
        r = lire(l)
        if r:
            vus += 1
            resultats.append((partie, r[0], r[1], l))
    if syntaxe and not any(l.strip() == 'syntaxe ok' for l in lignes):
        resultats.append((partie, 'syntaxe', False, 'la page ne s\'assemble pas : voir ' + T + '/' + journal))
    if not vus:
        resultats.append((partie, journal[:-4], code == 0, 'série sans ligne de bilan, code %d : voir %s/%s' % (code, T, journal)))
    print('  · %s : %d s' % (journal[:-4], time.time() - t0), flush=True)


def seul(partie, cwd, test, journal=None, env=None):
    """un test lancé seul : (vert, ligne)"""
    t0 = time.time()
    j = journal or ('seul-%s-%s.log' % (partie, os.path.basename(test).replace('.js', '')))
    e = dict(E, **(env or {}))
    with open(os.path.join(T, j), 'w') as f:
        p = subprocess.run('node ' + test, shell=True, cwd=os.path.join(R, cwd), env=e, stdout=f, stderr=subprocess.STDOUT)
    out = open(os.path.join(T, j), errors='replace').read()
    rates = len(re.findall(r'^RATÉ', out, re.M))
    m = re.search(r'(\d+) OK, (\d+) ratés', out)
    if m:
        rates = max(rates, int(m.group(2)))
    plante = 'triggerUncaughtException' in out or (p.returncode != 0 and rates == 0)
    vert = rates == 0 and not plante
    nom = os.path.basename(test).replace('.js', '')
    return vert, '%s : %d raté(s) · %d s%s' % (nom, rates, time.time() - t0, ' · PLANTÉ, voir %s/%s' % (T, j) if plante else '')


def autres(dossier, script):
    """les tests run*.js d'un dossier qui ne sont pas dans sa série complète"""
    texte = open(os.path.join(R, dossier, script)).read()
    return sorted(f[:-3] for f in os.listdir(os.path.join(R, dossier, 'tests')) if re.match(r'run\w+\.js$', f) and not re.search(r'\b' + f[:-3] + r'\b', texte))


# ---------------------------------------------------------------- départ
commit = subprocess.run('git rev-parse --short HEAD', shell=True, cwd=R, capture_output=True, text=True).stdout.strip()
print('Master qualité · %s · %s · commit %s' % (MODE, ', '.join(PARTS), commit), flush=True)

code, lignes = lancer('python3 qualite/garde-fou.py', '.', 'garde-fou.log')
for l in lignes:
    m = re.match(r'^(ok|RATÉ)\s+(.+?)(?: · .*)?$', l)
    if m:
        resultats.append(('garde', m.group(2), m.group(1) == 'ok', l))

if 'commun' in PARTS:
    for nom, test in (('ath', 'ath/test.js'), ('fin', 'commun/test-fin.js')):
        v, l = seul('commun', 'atelier', test, 'commun-%s.log' % nom)
        print('  ' + l, flush=True)
        resultats.append(('commun', nom, v, l))

if 'ile' in PARTS:
    if MODE == 'rapide':
        serie('ile', 'sh vite.sh', 'atelier', 'ile-vite.log', syntaxe=True)
    else:
        serie('ile', 'sh tout.sh', 'atelier', 'ile-tout.log', syntaxe=True)
        for t in autres('atelier', 'tout.sh'):
            v, l = seul('ile', 'atelier', 'tests/%s.js' % t)
            print('  ' + l, flush=True)
            resultats.append(('ile', t, v, l))

if 'jeux' in PARTS:
    if MODE == 'rapide':
        serie('ileDC', 'sh vite.sh', 'jeux/ile', 'ile5-vite.log', syntaxe=True)
        serie('dt', 'python3 build.py | tail -1 && node tests/tout.js vite', 'jeux/dt', 'dt-vite.log')
    else:
        serie('ileDC', 'sh tout.sh', 'jeux/ile', 'ile5-tout.log', syntaxe=True)
        for t in autres('jeux/ile', 'tout.sh'):
            v, l = seul('ileDC', 'jeux/ile', 'tests/%s.js' % t)
            print('  ' + l, flush=True)
            resultats.append(('ileDC', t, v, l))
        serie('dt', 'python3 build.py | tail -1 && node tests/tout.js', 'jeux/dt', 'dt-tout.log')

if 'atelier' in PARTS:
    env = {} if MODE == 'complete' else {'SEUL': 'modeles,interface'}
    print('\n▶ node dessin/test.js %s' % ('(complet, ≈ 16 min)' if MODE == 'complete' else '(modèles et interface)'), flush=True)
    v, l = seul('atelier', '.', 'dessin/test.js', 'atelier.log', env)
    print('  ' + l, flush=True)
    out = open(T + '/atelier.log', errors='replace').read()
    for r in re.findall(r'^RATÉ.*$', out, re.M)[:12]:
        print('    ' + r[:200], flush=True)
    resultats.append(('atelier', 'dessin/test.js', v, l))

# ---------------------------------------------------------------- les rouges, relancés seuls une fois
RELANCE = {'ile': 'atelier', 'ileDC': 'jeux/ile', 'dt': 'jeux/dt'}
fragiles, rouges = [], []
for i, (partie, test, vert, ligne) in enumerate(resultats):
    if vert:
        continue
    f = os.path.join(R, RELANCE.get(partie, '-'), 'tests', test + '.js')
    if partie in RELANCE and os.path.exists(f) and partie + '/' + test not in [p + '/' + t for p, t, _, _ in fragiles + rouges]:
        print('\n▶ relancé seul : %s (%s)' % (test, NOM[partie]), flush=True)
        v, l = seul(partie, RELANCE[partie], 'tests/%s.js' % test)
        print('  ' + l, flush=True)
        (fragiles if v else rouges).append((partie, test, ligne, l))
    else:
        rouges.append((partie, test, ligne, ''))

# ---------------------------------------------------------------- le poids du jeu
poids = ''
if MODE == 'complete' and 'ile' in PARTS:
    code, lignes = lancer('node qualite/poids.js' + (' note' if NOTE else ''), '.', 'poids.log')
    poids = '\n'.join(lignes)

# ---------------------------------------------------------------- le bilan
verts = sum(1 for r in resultats if r[2])
duree = int(time.time() - t_debut)
B = ['Bilan du master qualité · %s · %s · commit %s · %s · %d min' % (MODE, ', '.join(PARTS), commit, datetime.datetime.now().strftime('%d/%m %H:%M'), duree // 60)]
B.append('VERT : %d sur %d' % (verts, len(resultats)))
B.append('FRAGILES (rouges dans la série, verts seuls) : %d' % len(fragiles))
B += ['  - %s · %s · série : %s' % (NOM[p], t, l1.strip()[:150]) for p, t, l1, l2 in fragiles]
B.append('ROUGES : %d' % len(rouges))
B += ['  - %s · %s · %s' % (NOM[p], t, (l2 or l1).strip()[:200]) for p, t, l1, l2 in rouges]
if poids:
    B.append('POIDS :')
    B += ['  ' + l for l in poids.splitlines() if l.strip()]
B.append('Journaux : %s/*.log' % T)
open(T + '/bilan.txt', 'w').write('\n'.join(B) + '\n')
print('\n' + '\n'.join(B), flush=True)
sys.exit(1 if rouges else 0)
