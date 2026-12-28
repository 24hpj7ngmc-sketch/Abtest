#!/usr/bin/env python3
"""Le contrôle avant publication (≈ 1 min) : à lancer par tout master et par le legendarymaster avant de pousser.

    python3 qualite/garde-fou.py          (depuis n'importe où dans le dépôt)

Il ne lance aucune partie de jeu : il vérifie que rien n'est cassé à la lecture.
Syntaxe des trois pages assemblées, mise en forme, commentaires qui avalent du code, noms manquants,
copies des modules communs, lexique, jeux collés dans le lobby à jour, page publiée (index.html) à jour,
numéro de version cohérent, pages de l'Atelier à jour, restes de fusion, « debugger » oublié.
Finit par « garde-fou : OK » (code 0) ou « garde-fou : N RATÉ(S) » (code 1), avec quoi faire pour chacun.
Il ne modifie aucun fichier suivi par git (les pages de l'Atelier refaites pour le contrôle sont remises comme avant).
"""
import os, subprocess, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('NODE_PATH', '/opt/npm-tools/node_modules')
if os.path.isdir('/opt/node22/bin'):
    os.environ['PATH'] = '/opt/node22/bin:' + os.environ['PATH']
rates = []
n = 0


def sh(cmd, cwd=R):
    p = subprocess.run(cmd, shell=True, cwd=os.path.join(R, cwd), capture_output=True, text=True)
    return p.returncode, (p.stdout + p.stderr).strip()


def controle(nom, bon, detail='', quoi=''):
    global n
    n += 1
    if bon:
        print('ok    ' + nom)
    else:
        rates.append(nom)
        print('RATÉ  ' + nom + (' · ' + detail.replace('\n', ' | ')[:300] if detail else ''))
        if quoi:
            print('      → ' + quoi)


# 1. restes de fusion et « debugger » oublié (fichiers suivis)
c, o = sh("git grep -nE '^(<<<<<<<|>>>>>>>) ' -- ':!*.md' ':!*.png' ':!*.jpg'")
controle('pas de reste de fusion (<<<<<<< / >>>>>>>)', c != 0, o, 'finir la fusion dans ces fichiers')
c, o = sh(r"git grep -nwE 'debugger' -- '*.js' ':!*/construit/*' ':!dessin/lots/*'")
controle('pas de « debugger » oublié', c != 0, o, 'retirer la ligne')

# 2. les trois pages s'assemblent et se lisent
c, o = sh('./mktest.sh', 'atelier')
controle("l'île s'assemble (syntaxe)", c == 0 and 'syntaxe ok' in o, o[-300:], 'cd atelier && ./mktest.sh')
c, o = sh('./mktest.sh', 'jeux/ile')
controle("L'Île des Cinq s'assemble (syntaxe)", c == 0 and 'syntaxe ok' in o, o[-300:], 'cd jeux/ile && ./mktest.sh')
c, o = sh('python3 build.py && node --check regles.js && node --check dt-pour-lobby.js', 'jeux/dt')
controle("Dernier Toit s'assemble (syntaxe)", c == 0, o[-300:], 'cd jeux/dt && python3 build.py')

# 3. mise en forme, commentaires qui avalent du code, noms manquants
for nom, cwd, cmd in [
    ("l'île", 'atelier', 'prettier --check "src/**/*.js" src/page/style.css'),
    ("L'Île des Cinq", 'jeux/ile', 'prettier --check "src/**/*.js" "!src/interface/ath.js" src/page/style.css'),
]:
    c, o = sh(cmd + ' >/dev/null 2>&1', cwd)
    controle('mise en forme : ' + nom, c == 0, '', 'cd %s && prettier --write %s' % (cwd, cmd.split('--check ', 1)[1]))
for nom, cwd in [("l'île", 'atelier'), ("L'Île des Cinq", 'jeux/ile')]:
    c, o = sh('python3 outils/lintcom.py | tail -1', cwd)
    controle('commentaires qui avalent du code : ' + nom, ' 0 ligne' in o, o, 'cd %s && python3 outils/lintcom.py' % cwd)
c, o = sh('python3 outils/noms.py manquants | head -3', 'jeux/ile')
controle("noms manquants : L'Île des Cinq", 'MANQUANTS : 0' in o, o, 'cd jeux/ile && python3 outils/noms.py manquants')

# 4. modules communs, lexique
c, o = sh('sh outils/communs.sh --verifie | tail -3', 'atelier')
controle('copies des modules communs identiques', 'RATÉ' not in o and c == 0, o, 'cd atelier && sh outils/communs.sh (recopie), puis reconstruire et republier les jeux')
c, o = sh('python3 atelier/outils/lexique.py | tail -3')
controle('lexique (aucun ancien mot)', o.startswith('0 texte') or '\n0 texte' in o, o, 'python3 atelier/outils/lexique.py : remplacer le mot, ou « // lexique: ok » si la ligne ne se voit pas')

# 5. jeux collés dans le lobby = jeux construits ; page publiée = sources
for nom, a, b, quoi in [
    ('Dernier Toit collé dans le lobby à jour', 'jeux/dt/dt-pour-lobby.js', 'atelier/dt/dt-pour-lobby.js', 'cp jeux/dt/dt-pour-lobby.js atelier/dt/'),
    ('Dernier Toit : LOBBY.md recopié', 'jeux/dt/LOBBY.md', 'atelier/dt/LOBBY.md', 'cp jeux/dt/LOBBY.md atelier/dt/'),
    ("L'Île des Cinq collée dans le lobby à jour", 'jeux/ile/construit/ile-pour-lobby.js', 'atelier/ile/ile-pour-lobby.js', 'cp jeux/ile/construit/ile-pour-lobby.js atelier/ile/'),
    ("L'Île des Cinq : LOBBY.md recopié", 'jeux/ile/LOBBY.md', 'atelier/ile/LOBBY.md', 'cp jeux/ile/LOBBY.md atelier/ile/'),
]:
    c, o = sh('cmp "%s" "%s"' % (a, b))
    controle(nom, c == 0, o, quoi + ' puis cd atelier && ./publier.sh')
if os.path.exists('/opt/npm-tools/node_modules/.bin/esbuild'):
    # Mars n'a aucune copie : on le refabrique, rien ne doit bouger
    MARS = 'cat jeux/mars/index.html atelier/mars/mars-pour-lobby.js | sha1sum'
    avant = sh(MARS)[1]
    c, o = sh('python3 jeux/mars/build.py')
    controle('Premier jour sur Mars à jour (page seule et dans le lobby)', c == 0 and sh(MARS)[1] == avant, o, 'python3 jeux/mars/build.py puis cd atelier && ./publier.sh')
sh('./mktest.sh', 'atelier')  # avec les jeux collés tels qu'ils sont dans le dépôt
c, o = sh('cmp atelier/construit/publie.html index.html')
controle('index.html (la page publiée) = les sources', c == 0, o, 'cd atelier && ./publier.sh, puis committer index.html')

# 6. numéro de version de l'île : VERSION, titre de la page publiée, NOTES
v = open(os.path.join(R, 'atelier/VERSION')).read().strip()
page = open(os.path.join(R, 'index.html'), encoding='utf8').read(20000)
controle('numéro de version : V%s dans le titre de index.html' % v, ('<title>Abtest. V%s' % v) in page, '', 'atelier/VERSION et le titre doivent dire la même chose : ./publier.sh')
notes = open(os.path.join(R, 'atelier/NOTES.md'), encoding='utf8').read(4000)
controle('numéro de version : V%s en tête de atelier/NOTES.md' % v, ('V' + v) in notes or (' ' + v) in notes, '', 'mettre à jour la ligne « Version courante » des NOTES')

# 7. pages de l'Atelier (dessin/) à jour : seulement avec tout l'historique (sinon son numéro de version tombe)
c, o = sh('git rev-parse --is-shallow-repository')
if os.environ.get('GITHUB_ACTIONS') == 'true':
    print("—     pages de l'Atelier : pas contrôlées sur GitHub (sa compression zlib n'est pas celle des sessions Claude : les pages diffèrent toujours)")
elif o.strip() == 'true':
    print("—     pages de l'Atelier : pas contrôlées (clone partiel ; git fetch --unshallow origin main pour les contrôler)")
else:
    c0, avant = sh('git status --porcelain -- dessin')
    if avant:
        print("—     pages de l'Atelier : pas contrôlées (dessin/ a déjà des changements non committés)")
    else:
        c, o = sh('python3 dessin/fabriquer.py')
        c2, apres = sh('git status --porcelain -- dessin')
        controle("pages de l'Atelier = ses sources (fabriquer.py ne change rien)", c == 0 and not apres, (o[-150:] + ' · ' + apres)[:300], "après ton commit : python3 dessin/fabriquer.py puis git commit --amend -a (les dates des modèles viennent des commits)")
        if apres:  # remettre comme avant : ce contrôle ne change rien au dépôt
            sh('git checkout -- dessin')
            for l in apres.splitlines():
                if l.startswith('?? '):
                    sh('rm -rf -- "%s"' % l[3:])

print('\ngarde-fou : ' + ('OK (%d contrôles)' % n if not rates else '%d RATÉ(S) sur %d : %s' % (len(rates), n, ' ; '.join(rates))))
sys.exit(1 if rates else 0)
