#!/bin/sh
# Fabrique la page « Hennebont vivante » en un seul fichier : sh fabriquer.sh <sortie.html>. Il faut three et esbuild (NPM = leur dossier node_modules).
set -e
cd "$(dirname "$0")"; S=${1:?sortie}; N=${NPM:?NPM=…/node_modules}; T=$(mktemp -d)
NODE_PATH="$N" "$N/.bin/esbuild" page.js --bundle --minify --format=iife --target=safari15 --log-level=warning --outfile="$T/page.js"
python3 - "$S" "$T/page.js" <<'P'
import sys
L=lambda f:open(f,encoding='utf-8').read()
D='../'
js=[L('../../../../atelier/gfx/kit.js'),'var MODELS={};',L(D+'hennebont-plan.js'),L(D+'hennebont.js'),L(D+'vie.js'),L(D+'etres.js'),L('loin.js'),L(sys.argv[2])]
open(sys.argv[1],'w',encoding='utf-8').write(L('page.html').replace('<!--SCRIPTS-->','\n'.join('<script>'+j.replace('</script','<\\/script')+'</script>' for j in js)))
P
rm -r "$T"; ls -la "$S"
