// Compile les mondes 3D de « Votre magasin » : node fabrique/faire.cjs (esbuild, three et cannon-es trouvés par NODE_PATH, aucun à installer dans le dépôt).
// ../trois.js porte ce que tous les mondes partagent (three, objets.js, socle.js), une seule fois ; chaque ../mondesN.js ne contient que son monde.
const { buildSync, build } = require('esbuild'), { readFileSync, readdirSync } = require('node:fs'), { join } = require('node:path');
const ICI = __dirname, lire = f => readFileSync(join(ICI, f), 'utf8'), mondes = readdirSync(ICI).filter(f => /^mondes\d*\.js$/.test(f));
// seulement les noms de three vraiment utilisés par un monde
const noms = [...new Set(mondes.flatMap(f => [...lire(f).matchAll(/\bT\.([A-Za-z]\w*)/g)].map(m => m[1])))].sort();
const commun = { bundle: true, minify: true, charset: 'utf8', legalComments: 'eof', target: 'es2022', format: 'iife', nodePaths: (process.env.NODE_PATH || '').split(':').filter(Boolean), absWorkingDir: ICI };
buildSync({ ...commun, stdin: { contents: `import { ${noms} } from 'three'; import * as objets from './objets.js'; import * as socle from './socle.js'; window.TROIS = { three: { ${noms} }, objets, socle };`, resolveDir: ICI }, outfile: '../trois.js' });
const partage = { name: 'partage', setup(b) {
  b.onResolve({ filter: /^three$|^\.\/(objets|socle)\.js$/ }, a => ({ path: a.path.replace(/^\.\/|\.js$/g, ''), namespace: 'partage' }));
  b.onLoad({ filter: /.*/, namespace: 'partage' }, a => ({ contents: `module.exports = TROIS.${a.path}`, loader: 'js' }));
} };
Promise.all(mondes.map(f => build({ ...commun, entryPoints: [f], outfile: '../' + f, plugins: [partage] }))).then(async () => {
  // les deux mers (ouvertures 5 et 6) ont leur propre three : elles se servent d'outils que les mondes n'ont pas
  await build({ ...commun, entryPoints: ['mer.js'], outfile: '../mer.js', loader: { '.glb': 'binary' } });
  console.log(`trois.js, mer.js et ${mondes.length} mondes`);
});
