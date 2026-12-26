#!/usr/bin/env python3
# Fabrique centre/index.html (l'appli « Centre de contrôle ») avec ce dossier seulement : src/page.html, src/style.css, src/three-lite.js et src/js/.
import glob, hashlib, json, os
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
print('centre/index.html : %d Ko' % (len(h.encode()) // 1024))
