#!/bin/sh
# un test du lobby, résumé sur une ligne (lancé par tout.sh, quelques-uns à la fois : 20 pages chargées en même temps sur 2 processeurs dépassent les 30 s de chargement)
t=$1
node tests/$t.js > /tmp/tout-$t.log 2>&1
echo "$t : $(grep -c '^RATÉ' /tmp/tout-$t.log) raté(s) · $(grep -i 'erreurs' /tmp/tout-$t.log | tail -1 | cut -c1-90)$(grep -q triggerUncaughtException /tmp/tout-$t.log && echo ' · PLANTÉ, voir /tmp/tout-'$t'.log')"
