#!/bin/sh
# un test du lobby, résumé sur une ligne avec sa durée (lancé par tout.sh / vite.sh, quelques-uns à la fois : 20 pages chargées en même temps sur 2 processeurs dépassent les 30 s de chargement)
# (ménage du 09/12) un test qui s'arrête sur une erreur (code de sortie non nul, ex. « Cannot find module ») est marqué PLANTÉ même sans ligne « RATÉ »
t=$1
d=$(date +%s)
node tests/$t.js > /tmp/tout-$t.log 2>&1
c=$?
echo "$t : $(grep -c '^RATÉ' /tmp/tout-$t.log) raté(s) · $(( $(date +%s) - d )) s · $(grep -i 'erreurs' /tmp/tout-$t.log | tail -1 | cut -c1-90)$( (grep -q triggerUncaughtException /tmp/tout-$t.log || [ $c -ne 0 ]) && echo ' · PLANTÉ (code '$c'), voir /tmp/tout-'$t'.log')"
