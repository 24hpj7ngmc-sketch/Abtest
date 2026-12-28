#!/usr/bin/env python3
"""PREMIER JOUR SUR MARS : assemble le jeu.   python3 jeux/mars/build.py
Les modules communs et les modèles sont lus à leur ORIGINAL (atelier/, jeux/ile, jeux/dt, dessin/modeles) : ce jeu n'en garde aucune copie.
  →  jeux/mars/index.html (la page seule, en ligne : /Abtest/jeux/mars/), construit/test.html (three.js local, pour les tests), construit/mars-pour-lobby.js, recopié dans atelier/mars/ (collé dans l'île par sa fiche atelier/jeux/mars.js)
"""
import hashlib, glob, json, os, re, shutil, subprocess, sys

D = os.path.dirname(os.path.abspath(__file__))
R = os.path.dirname(os.path.dirname(D))
lire = lambda p: open(os.path.join(R, p), encoding='utf8').read()
ENV = '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"></head><body>'
MODELES = ['jeux/ile/gfx/models/' + f for f in ('shared.js', 'defenses.js')] + ['jeux/dt/gfx/models/mains.js', 'dessin/modeles/lobby/map-mars.js', 'dessin/modeles/lobby/mars-labo.js', 'dessin/modeles/lobby/mars-outils.js', 'dessin/modeles/lobby/mars-betes.js']
COMMUNS = ['atelier/dt/photos.js', 'atelier/commun/charte.js', 'atelier/ath/ath.js', 'atelier/commun/marche.js', 'atelier/commun/cadence.js', 'atelier/commun/carte-menu.js', 'atelier/commun/roue.js', 'atelier/commun/effets.js', 'atelier/commun/fin.js', 'atelier/commun/pont.js']
JEU = ['jeux/mars/src/' + f for f in ('regles.js', 'son.js', 'scene.js', 'jeu.js')]

kit = lire('atelier/gfx/kit.js').replace("if(typeof module!=='undefined')module.exports=K;", '')
js = [kit, 'const MODELS={};']
# le requin et le dragon de l'Atelier (75 000 triangles, 3 s de calcul) : leur code part en texte, un programme à part les prépare pendant le jeu (scene.js, « atelier »)
ESB = next((p for p in ('/opt/npm-tools/node_modules/.bin/esbuild', shutil.which('esbuild')) if p and os.path.exists(p)), None)
lourd = '\n;\n'.join([kit, 'const MODELS={};', lire('jeux/ile/gfx/models/shared.js').replace('var SH=', 'const SH=', 1)] + [lire(p) for p in ('atelier/gfx/models/requin.js', 'atelier/gfx/models/requin-lisse.js', 'atelier/gfx/models/dragon.js')] + [lire('dessin/modeles/lobby/mars-betes.js').split('/*PEAUX*/')[0] + 'const PEAUX={};' + lire('dessin/modeles/lobby/mars-betes.js').split('/*FIN PEAUX*/')[1], lire('jeux/mars/src/atelier.js')])
if ESB:
    lourd = subprocess.run([ESB, '--minify', '--charset=utf8', '--target=es2019', '--legal-comments=none'], input='(function(){' + lourd + '\n})();', capture_output=True, text=True, check=True).stdout.strip()
js.append('const ATELIER_SRC=' + json.dumps(lourd, ensure_ascii=False) + ';')
for p in MODELES + COMMUNS + JEU:
    s = lire(p)
    if p.endswith('mars-betes.js'):
        # les peaux (2,5 Mo d'images) partent dans leur fichier, chargé à l'ouverture du jeu : le lobby ne les porte pas
        a, b = s.split('/*PEAUX*/')[0], s.split('/*FIN PEAUX*/')
        peaux = 'window.MARS_PEAUX=' + b[0].split('const PEAUX = ', 1)[1].strip().rstrip(';') + ';'
        s = a + 'const PEAUX=window.MARS_PEAUX||{};' + b[1]
    if p.endswith('shared.js'):
        s = s.replace('var SH=', 'const SH=', 1)
    js.append(s)
js = '(function(){\n' + '\n;\n'.join(js) + '\n})();'
# les commentaires et les retraits partent (esbuild) ; sans lui, la page marche pareil, en plus gros
esb = ESB
if esb:
    q = subprocess.run([esb, '--minify', '--charset=utf8', '--target=es2019', '--legal-comments=none'], input=js, capture_output=True, text=True)
    if q.returncode:
        sys.exit(q.stderr[:2000])
    js = q.stdout.strip()
else:
    print('  ! esbuild absent (/opt/npm-tools) : page non réduite')
js = js.replace('</script', '<\\/script')
v = lire('jeux/mars/VERSION').strip()
page = ENV + lire('jeux/mars/src/page.html').replace('/*@STYLE@*/', lire('jeux/mars/src/style.css')).replace('/*@JS@*/', js) + '</body></html>'
page = page.replace('@VERSION@', v)
open(D + '/peaux.js', 'w', encoding='utf8').write(peaux)
h = hashlib.sha1(peaux.encode()).hexdigest()[:8]
ici = lambda ou: page.replace('@PEAUX@', ou + 'peaux.js?v=' + h)
os.makedirs(D + '/construit', exist_ok=True)
open(D + '/index.html', 'w', encoding='utf8').write(ici(''))
open(D + '/construit/test.html', 'w', encoding='utf8').write(re.sub(r'https://cdnjs[^"]*three\.min\.js', 'three.min.js', ici('../').replace('peaux.js?v=' + h, 'peaux.js')))
s = json.dumps(ici('jeux/mars/'), ensure_ascii=False).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
pont = lire('jeux/mars/src/pont-lobby.js')
for a, val in (("/*@MARS_VERSION@*/ ''", json.dumps('V' + v)), ("/*@MARS_PAGE@*/ ''", s)):
    assert pont.count(a) == 1, a
    pont = pont.replace(a, val)
assert '</script' not in pont.lower()
os.makedirs(R + '/atelier/mars', exist_ok=True)
for p in (D + '/construit/mars-pour-lobby.js', R + '/atelier/mars/mars-pour-lobby.js'):
    open(p, 'w', encoding='utf8').write(pont)
print('ok jeux/mars/index.html', len(page.encode()) // 1024, 'Ko · mars-pour-lobby.js', len(pont.encode()) // 1024, 'Ko · V' + v)
