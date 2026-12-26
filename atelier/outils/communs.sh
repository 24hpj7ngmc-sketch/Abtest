#!/bin/sh
# Les modèles communs n'ont qu'UN original ; les autres fichiers en sont des copies identiques.
#   - les six héros : atelier/gfx/models/{braise,roc,sylve,volt,ondine,zephyr}.js -> jeux/dt/gfx/models/ et jeux/ile/gfx/models/
#   - les armes en main : jeux/dt/gfx/models/mains.js -> jeux/ile/gfx/armes/mains.js et atelier/gfx/models/armes.js
#   - l'ATH commun (l'écran de jeu) : atelier/ath/ath.js -> jeux/ile/src/interface/ath.js et jeux/dt/interface/ath.js (le lobby lit l'original ; Dernier Toit ne le branche qu'en phase 2)
#   - le menu de la grande carte (V16.1) : atelier/commun/carte-menu.js -> jeux/ile/src/interface/carte-menu.js et jeux/dt/interface/carte-menu.js
#   - le déplacement commun (V15.1) : atelier/commun/marche.js -> jeux/ile/src/interface/marche.js et jeux/dt/interface/marche.js (le lobby le lit à l'original ; les jeux le branchent en phase 2)
#   - la cadence (60 images par seconde au plus) : atelier/commun/cadence.js -> jeux/ile/src/interface/cadence.js et jeux/dt/interface/cadence.js
#   - l'écran de fin (Squelette) : atelier/commun/fin.js -> jeux/ile/src/interface/fin.js et jeux/dt/interface/fin.js ; le pont vers le lobby : atelier/commun/pont.js -> .../pont.js (mêmes dossiers)
#   - les effets d'une partie (effets) : atelier/commun/effets.js -> jeux/ile/src/interface/effets.js et jeux/dt/interface/effets.js
# usage (depuis atelier/ ou n'importe où) :  outils/communs.sh            recopie les originaux sur les copies
#                                            outils/communs.sh --verifie   ne copie rien ; code de sortie 1 si une copie diffère (appelé par tout.sh)
cd "$(dirname "$0")/.." || exit 1
J=../jeux
PAIRES=""
for h in braise roc sylve volt ondine zephyr; do
  PAIRES="$PAIRES gfx/models/$h.js:$J/dt/gfx/models/$h.js gfx/models/$h.js:$J/ile/gfx/models/$h.js"
done
PAIRES="$PAIRES $J/dt/gfx/models/mains.js:$J/ile/gfx/armes/mains.js $J/dt/gfx/models/mains.js:gfx/models/armes.js"
PAIRES="$PAIRES ath/ath.js:$J/ile/src/interface/ath.js ath/ath.js:$J/dt/interface/ath.js"
PAIRES="$PAIRES commun/marche.js:$J/ile/src/interface/marche.js commun/marche.js:$J/dt/interface/marche.js"
PAIRES="$PAIRES commun/cadence.js:$J/ile/src/interface/cadence.js commun/cadence.js:$J/dt/interface/cadence.js"
PAIRES="$PAIRES commun/carte-menu.js:$J/ile/src/interface/carte-menu.js commun/carte-menu.js:$J/dt/interface/carte-menu.js"
PAIRES="$PAIRES commun/fin.js:$J/ile/src/interface/fin.js commun/fin.js:$J/dt/interface/fin.js"
PAIRES="$PAIRES commun/pont.js:$J/ile/src/interface/pont.js commun/pont.js:$J/dt/interface/pont.js"
PAIRES="$PAIRES commun/effets.js:$J/ile/src/interface/effets.js commun/effets.js:$J/dt/interface/effets.js"
bad=0
for p in $PAIRES; do
  o=${p%%:*}
  c=${p#*:}
  if cmp -s "$o" "$c"; then continue; fi
  if [ "$1" = "--verifie" ]; then
    echo "RATÉ copie différente de son original : $c (original $o)"
    bad=1
  else
    cp "$o" "$c" && echo "copié : $o -> $c"
  fi
done
[ "$1" = "--verifie" ] && [ $bad = 0 ] && echo "fichiers communs : copies identiques"
exit $bad
