#!/bin/sh
# SÉRIE RAPIDE de L'Île des Cinq (≈ 1 à 2 min) : ./vite.sh — à lancer après chaque petit changement.
# Couvre : syntaxe et assemblage, mise en forme, commentaires avalés, noms manquants, règles identiques (simulation de référence),
# le jeu seul (démarrage), le contrat avec le lobby (runpartie + le fichier à coller runpont), le multi de base (runmulti), le multi agréable (runmultiping : pseudos, pings, saut auto), les armes et l’ATH en partie (runjeu), le Neutre (runneutre : héros et armes sans élément, elArmes), l’écran de fin commun, les stats et rejoindre en cours de partie (runfin), le retour de touche et le tir dans la tête (runtouche), les effets (runeffets : orbe, choix, chrono, règles, fin, faux coéquipier, réseau).
# La série complète (tous les chantiers) : ./tout.sh
T=/tmp/ile-$(basename "$(dirname "$(dirname "$PWD")")")-vite; mkdir -p "$T"; export ILE_TMP="$T"
./mktest.sh | tail -1
prettier --check "src/**/*.js" "!src/interface/ath.js" src/page/style.css >/dev/null 2>&1 && echo "mise en forme : bonne" || echo "mise en forme : À REFAIRE (prettier --write \"src/**/*.js\" \"!src/interface/ath.js\" src/page/style.css)"
python3 outils/lintcom.py | tail -1
python3 outils/noms.py manquants | head -1
for t in run1 runpartie runjeu; do (node tests/$t.js > $T/$t.log 2>&1; c=$?; echo "$t : $(grep -c '^RATÉ' $T/$t.log) raté(s) · $(grep -i 'erreurs' $T/$t.log | tail -1 | cut -c1-90)$( (grep -q triggerUncaughtException $T/$t.log || [ $c -ne 0 ]) && echo ' · PLANTÉ (code '$c'), voir '$T/$t.log)") & done
(rm -f $T/sim.txt; python3 outils/simbal.py >/dev/null && node $T/sim_new.js > $T/sim.txt 2>&1; cmp -s $T/sim.txt tests/sim-ref.out && echo "règles : simulation identique à la référence" || echo "règles : LA SIMULATION A CHANGÉ (diff $T/sim.txt tests/sim-ref.out)") &
wait
# le fichier à coller et le multi (deux téléphones simulés) : l'un après l'autre, leurs délais ratent quand la machine est chargée
for t in runpont runarsenal runmulti runmultiping runfaux runcartemenu runneutre runfin runtouche runeffets; do node tests/$t.js > $T/$t.log 2>&1; c=$?; echo "$t : $(grep -c '^RATÉ' $T/$t.log) raté(s) · $(grep -i 'erreurs' $T/$t.log | tail -1 | cut -c1-90)$( (grep -q triggerUncaughtException $T/$t.log || [ $c -ne 0 ]) && echo ' · PLANTÉ (code '$c'), voir '$T/$t.log)"; done
