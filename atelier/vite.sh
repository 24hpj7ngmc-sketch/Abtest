#!/bin/sh
# la série RAPIDE du lobby (≈ 2 min) : syntaxe, mise en forme, modèles communs, tables lues dans les jeux, sauvegarde et arbres, rôles, Guide, ATH, portails (Île, Toit), déblocages, multi de base.
# À lancer après chaque petit changement. La série complète (./tout.sh, ≈ 9 min) : pour un gros chantier, avant de publier un changement de bâtiment, de multi ou d'écran de jeu.
./mktest.sh | tail -1
prettier --check "src/**/*.js" src/page/style.css >/dev/null 2>&1 && echo "mise en forme : bonne" || echo "mise en forme : À REFAIRE (prettier --write \"src/**/*.js\" src/page/style.css)"
outils/communs.sh --verifie | tail -3
python3 outils/lintcom.py | tail -3
printf "%s\n" runtables runarm runcamp runpanneau runroles runguide runath runtoit runile runpaie rundeblocage rundevok runfaux runvol runcartemenu | xargs -P 4 -n 1 sh outils/un-test.sh
sh outils/un-test.sh runmulti   # le multi de base (deux téléphones simulés), seul : ses délais de réseau ratent quand la machine est chargée
sh outils/un-test.sh runmultiok   # le multi agréable (pseudos, pings, mini-carte, saut auto), seul aussi
sh outils/un-test.sh runcombat   # le tir, les compétences et les mannequins du lobby (V15.4), seul aussi (deux téléphones)
sh outils/un-test.sh runneutre   # V16.2 (Neutre) : héros et armes neutres, éléments achetés, ce qui part aux jeux, captures
