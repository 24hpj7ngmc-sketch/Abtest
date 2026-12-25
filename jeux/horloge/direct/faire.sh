#!/bin/sh
# Une partie de robots, à regarder : sh jeux/horloge/direct/faire.sh <graine> [dossier]
# → <dossier>/partie.js pour le Direct (clé partie.horloge ; la map doit être à côté), et dessin/modeles/lobby/partie-horloge.js pour le Studio.
cd "$(dirname "$0")" || exit 1
R=../regles; S=${2:-/tmp/partie/sortie}; mkdir -p "$S"; cp ../../../dessin/modeles/lobby/map-horloge.js "$S/"
{ cat tete.js; for f in $(cat $R/ordre.txt); do cat $R/$f; done; sed '/^return { HOR/,/^})();/!d' queue.js; cat corps.js; sed "1,/^})();/d;s/GRAINE/$1/" queue.js; } > "$S/partie.js"
node enregistre.js "$S/partie.js"
