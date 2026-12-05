// Lance les tests et fait le bilan.
//   node tests/tout.js        la série complète (règles + page + images au pixel près), pour les gros chantiers
//   node tests/tout.js vite   la série rapide : syntaxe, empreinte des règles, contrat avec le lobby, ATH, reprise de partie, multi de base
// Un test « vérifie » s'il finit par « N OK, M ratés » ; « erreurs 0 » = aucune erreur dans la page ; les autres sont des bancs qui affichent des chiffres.
const { spawnSync } = require('child_process'),
  path = require('path'),
  fs = require('fs');
const R = path.join(__dirname, '..');
// règles seules (Node) ; la série rapide ne prend que les courts
const REGLES_VITE = [
  'empreinte',
  'fuitetest',
  'herotest',
  'v39sim',
  'geotest',
  'stairtest',
  'v47regles',
  'v48regles',
  'v49regles',
  'v56regles',
  'deplacement'
];
const REGLES_PLUS = ['v15test', 'baltest', 'insidetest', 'multiregles'];
// dans la page de test (Chromium + moteur d'aperçu) : d'abord ceux de la série rapide
const PAGE_VITE = [
  'lobbytest',
  'neutretest',
  'touchetest',
  'arsenaltest',
  'athtest',
  'reprisetest',
  'retraitstest',
  'multitest',
  'multiagreable',
  'faux',
  'cartemenu',
  'fintest',
  'effetstest'
];
const PAGE_PLUS = [
  'v15ui',
  'armes2',
  'armesposs',
  'athsujet',
  'devtest',
  'menutest',
  'herofx',
  'climbtest',
  'shoptest',
  'ziptest',
  'v37test',
  'variantes',
  'portee',
  'sndtest',
  'sprinttest',
  'images',
  'ecrans',
  'synchrotest',
  'guidetest',
  'joueurstest',
  'grappintest',
  'rolestest',
  'couleurarme',
  'elheros',
  'elsorts',
  'v56page'
];
const vite = process.argv.includes('vite'),
  liste = vite ? REGLES_VITE.concat(PAGE_VITE) : REGLES_VITE.concat(REGLES_PLUS, PAGE_VITE, PAGE_PLUS);
// syntaxe : la page construite et les règles doivent se lire (python3 build.py avant)
for (const f of ['regles.js', 'dt-pour-lobby.js']) {
  const r = spawnSync('node', ['--check', path.join(R, f)], { encoding: 'utf8' });
  if (r.status !== 0) {
    console.log('PLANTÉ syntaxe ' + f + '\n' + r.stderr.slice(0, 300));
    process.exit(1);
  }
}
console.log('OK    syntaxe (regles.js, dt-pour-lobby.js)');
let bilan = [],
  echec = 0;
for (const t of liste) {
  const t0 = Date.now(),
    r = spawnSync('node', [path.join(__dirname, t + '.js')], { cwd: R, encoding: 'utf8', timeout: 600000 });
  const out = (r.stdout || '') + (r.stderr || ''),
    m = out.match(/(\d+) OK, (\d+) ratés/),
    er = out.match(/erreurs (\d+)/),
    pageErr = /erreurs 0/.test(out) ? 0 : er ? +er[1] : null;
  const rates = out.split('\n').filter(l => l.startsWith('RATÉ'));
  let etat;
  if (r.status !== 0 && !m) etat = 'PLANTÉ';
  else if (m) etat = +m[2] === 0 && pageErr !== 1 ? 'ok' : 'RATÉ';
  else etat = pageErr === 0 || pageErr === null ? 'banc' : 'RATÉ';
  if (etat === 'PLANTÉ' || etat === 'RATÉ') echec++;
  bilan.push(
    (etat === 'ok' ? 'OK   ' : etat === 'banc' ? 'banc ' : etat.padEnd(5)) +
      ' ' +
      t.padEnd(12) +
      (m ? m[1] + ' OK ' + m[2] + ' ratés' : '') +
      (er ? ' · erreurs ' + er[1] : '') +
      ' · ' +
      ((Date.now() - t0) / 1000).toFixed(0) +
      ' s'
  );
  for (const l of rates) bilan.push('        ' + l);
  if (etat === 'PLANTÉ') bilan.push('        ' + out.split('\n').filter(Boolean).slice(-3).join(' | ').slice(0, 300));
  console.log(bilan.slice(-1 - rates.length - (etat === 'PLANTÉ' ? 1 : 0)).join('\n'));
}
console.log('\n' + (echec ? echec + ' test(s) en échec' : 'tout passe') + ' — ' + liste.length + ' tests');
process.exit(echec ? 1 : 0);
