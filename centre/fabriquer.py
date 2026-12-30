#!/usr/bin/env python3
# Fabrique centre/index.html (l'appli « Centre de contrôle ») avec ce dossier seulement : src/page.html, src/style.css, src/three-lite.js et src/js/.
import collections, glob, hashlib, json, os, subprocess
ICI = os.path.dirname(os.path.abspath(__file__))


def lire(*p):
    with open(os.path.join(ICI, 'src', *p), encoding='utf-8') as f:
        return f.read()


code = '(() => {\n' + '\n'.join(lire('js', os.path.basename(f)) for f in sorted(glob.glob(os.path.join(ICI, 'src', 'js', '*.js')))) + '\n})();'
h = lire('page.html')
for tag, val in (('/*@STYLE@*/', lire('style.css')), ('/*@MOTEUR@*/', lire('three-lite.js')), ('/*@CODE@*/', code)):
    assert h.count(tag) == 1 and '</script' not in val, tag
    h = h.replace(tag, val)
# la version : l'appli ouverte relit version.json et passe seule à la nouvelle
v = hashlib.sha1(h.encode()).hexdigest()[:12]
assert h.count('@VERSION@') == 1
h = h.replace('@VERSION@', v)
with open(os.path.join(ICI, 'version.json'), 'w', encoding='utf-8') as f:
    json.dump({'v': v}, f)
with open(os.path.join(ICI, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(h)
# le dossier de chaque fichier dont le nom n'existe qu'une fois (6-vue.js) ; une liste un peu ancienne ne gêne rien
F = [f for f in subprocess.run(['git', '-C', os.path.dirname(ICI), 'ls-files'], capture_output=True, text=True).stdout.split('\n')
     if f.endswith(('.js', '.py', '.css', '.md', '.html', '.sh', '.json')) and not f.startswith('dessin/direct/')]
fois, D = collections.Counter(os.path.basename(f) for f in F), {}
for f in F:
    if fois[os.path.basename(f)] == 1:
        D.setdefault(os.path.dirname(f) or '.', []).append(os.path.basename(f))
if D:
    with open(os.path.join(ICI, 'dossiers.json'), 'w', encoding='utf-8') as f:
        json.dump(D, f, ensure_ascii=False, separators=(',', ':'))
# la vraie taille de chaque fichier du dépôt, en octets : celle des bulles (6-arbre.js, tailleBulle)
P, RAC = {}, os.path.dirname(ICI)
for f in subprocess.run(['git', '-C', RAC, 'ls-files'], capture_output=True, text=True).stdout.split('\n'):
    if f and not f.startswith(('dessin/direct/', 'centre/index.html', 'centre/poids.json', 'centre/arbre.json')) and os.path.isfile(os.path.join(RAC, f)):
        P.setdefault(os.path.dirname(f) or '.', {})[os.path.basename(f)] = os.path.getsize(os.path.join(RAC, f))
if P:
    with open(os.path.join(ICI, 'poids.json'), 'w', encoding='utf-8') as f:
        json.dump(P, f, ensure_ascii=False, separators=(',', ':'))
# tout le dépôt, dossier par dossier : la suite des chemins de l'arbre (6-arbre.js, prolonger)
T = {}
for f in F:
    T.setdefault(os.path.dirname(f) or '.', []).append(os.path.basename(f))
if T:
    with open(os.path.join(ICI, 'arbre.json'), 'w', encoding='utf-8') as f:
        json.dump(T, f, ensure_ascii=False, separators=(',', ':'))
print('centre/index.html : %d Ko' % (len(h.encode()) // 1024))
