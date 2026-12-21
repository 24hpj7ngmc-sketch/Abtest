// (menu DEV en onglets, 14/12 ; menu DEV clair, V25.5 ; lobby/dev.js) ≈ 1 min : ./mktest.sh puis node tests/rundevmenu.js
// BASE=1 : écrit la liste des data-a du menu dans tests/devmenu-ids.json ; sinon compare et teste les onglets, la recherche, les favoris, le rouge, la visite, les joueurs, les messages du réseau.
// SHOT=dossier : captures en paysage iPhone (chaque onglet, la recherche, chez un autre, les joueurs).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..');
const IDS = path.join(__dirname, 'devmenu-ids.json');
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (!v && d !== undefined ? ' · ' + JSON.stringify(d).slice(0, 400) : ''));
};
(async () => {
  const page = fs.readFileSync(
    path.join(RACINE, 'atelier/construit/' + (process.env.SHOT ? 'test3d' : 'test') + '.html'),
    'utf8'
  );
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: process.env.SHOT ? 2 : 1,
      hasTouch: true,
      isMobile: true
    }),
    p = await ctx.newPage(),
    errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 300)));
  await p.route('http://jv.test/**', r => {
    const u = new URL(r.request().url()).pathname;
    if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
    r.fulfill({ status: 404, body: '' });
  });
  await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
  const S = { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true };
  await p.addInitScript(
    ([init]) => {
      if (!localStorage.getItem('ile5-nom')) {
        localStorage.setItem('ile5-nom', 'Fred');
        for (const [k, v] of Object.entries(init))
          localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      }
      window.__nuage = false;
      window.__nosel = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = true;
      window.__nopacks = true;
      window.__novisiteur = true;
    },
    [
      {
        'ile5-save': S,
        'ile5-essais': [{ id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1', cree: Date.now() }],
        'ile5-actif': 'e1',
        'ile5-slot/vraie/ile5-save': S,
        'ile5-apres': { max: 1 }
      }
    ]
  );
  await p.goto('http://jv.test/jeu.html');
  await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
  await p.evaluate(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  // tous les data-a du menu : l'ancien les montre d'un coup ; le nouveau les donne par ldevIds() (toutes les pages)
  const ids = await p.evaluate(() => {
    const g = __g();
    document.getElementById('lDevP').hidden = false;
    g.ldevDraw();
    if (typeof g.ldevIds === 'function') return g.ldevIds();
    return [...document.querySelectorAll('#lDevP [data-a]')].map(x => x.dataset.a);
  });
  if (process.env.BASE) {
    fs.writeFileSync(IDS, JSON.stringify(ids.sort(), null, 0));
    console.log(ids.length + ' boutons écrits dans ' + IDS);
    await b.close();
    return;
  }
  const avant = JSON.parse(fs.readFileSync(IDS, 'utf8'));
  // (V25.5, menu DEV clair) les doublons fondus : un bouton d'avant → celui qui le fait maintenant
  const remplace = {
    'mat:az': ['mat'],
    'mat:mb': ['mat'],
    fast: ['vit:2', 'vit:4'],
    'l3:finir': ['chfin'],
    'lb:finir': ['chfin'],
    'lb:max': ['bmax'],
    'l3:jour': ['jour'],
    'lb:jour': ['jour'],
    'la:chE': ['qt:chE'],
    'rn:mom': ['mom:nuit'],
    'qt:l2': ['sw:quetes'],
    'la:la': ['sw:quetes'],
    'l3:l3': ['sw:bat'],
    'lb:lb': ['sw:bat']
  };
  const manque = avant.filter(
    a => !ids.includes(a) && a !== 'x' && !(remplace[a] && remplace[a].every(b => ids.includes(b)))
  );
  ok(
    'aucun bouton d’avant ne manque (' + avant.length + ' avant, ' + ids.length + ' maintenant)',
    !manque.length,
    manque
  );
  const T = require('./devmenu-cas.js');
  await T(p, ok, process.env.SHOT);
  ok('aucune erreur dans la page', !errs.length, errs);
  await b.close();
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  process.exit(rate ? 1 : 0);
})();
