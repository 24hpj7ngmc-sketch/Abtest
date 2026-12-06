#!/bin/sh
# la série COMPLÈTE du lobby, quatre à la fois (≈ 9 min ; la rapide : ./vite.sh) : ./tout.sh      (les tests des règles et de la partie de chaque mini-jeu vivent dans l'atelier du mini-jeu)
# À lancer une seule fois, à la fin d'un changement. Pendant le travail : ./mktest.sh && node tests/runarm.js (3 s) ou le test du sujet touché.
./mktest.sh | tail -1
prettier --check "src/**/*.js" src/page/style.css >/dev/null 2>&1 && echo "mise en forme : bonne" || echo "mise en forme : À REFAIRE (prettier --write \"src/**/*.js\" src/page/style.css)"
outils/communs.sh --verifie | tail -3   # les modèles communs (héros, armes) n'ont qu'un original : une copie qui diffère donne « RATÉ » (outils/communs.sh recopie)
python3 outils/lintcom.py | tail -3   # un « // » ajouté en milieu de ligne avale le code qui suit : zéro ligne suspecte attendue
L="runath runtables runpanneau runroles runhel runcath runarsenal runmusee runmaison runtaverne runmarchand runmine runelem runarm runarme runcamp runtoit runsync runguide runile rundeblocage rundevok runfaux runvol runcartemenu runvitrine runbatiments runfiches runfenetres"
printf "%s\n" $L | xargs -P 4 -n 1 sh outils/un-test.sh
# les tests à plusieurs téléphones simulés tournent ensuite, à trois seulement : leurs délais de réseau ratent quand la machine est chargée
printf "%s\n" runmq runmulti runmultiok runtoitm runilem runcrew runcrewpanne runceleste runregles rundeco runpalais | xargs -P 3 -n 1 sh outils/un-test.sh
# le test du lobby tourne seul, après les autres : ses appuis sont chronométrés et ratent quand la machine est chargée
node ath/test.js > /tmp/tout-ath.log 2>&1; echo "ath : $(grep -c '^RATÉ' /tmp/tout-ath.log) raté(s) · $(tail -1 /tmp/tout-ath.log)"   # l'ATH commun (atelier/ath/), sur sa page d'essai
node tests/runlob.js > /tmp/tout-runlob.log 2>&1; echo "runlob : $(grep -c '^RATÉ' /tmp/tout-runlob.log) raté(s) · $(grep -i 'erreurs' /tmp/tout-runlob.log | tail -1 | cut -c1-90)$(grep -q triggerUncaughtException /tmp/tout-runlob.log && echo ' · PLANTÉ, voir /tmp/tout-runlob.log')"
