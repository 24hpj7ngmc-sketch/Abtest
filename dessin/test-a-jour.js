// La mise à jour toute seule (src/js/12-a-jour.js), en quelques secondes : node dessin/test-a-jour.js (après python3 dessin/fabriquer.py).
// Un petit serveur « publie » une nouvelle version pendant que la page est ouverte, sur un iPhone 13 simulé (Chromium).
// Ne vérifie pas : le vrai iPhone (l'appli posée sur l'écran d'accueil, en veille), le délai de GitHub Pages.
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  { chromium, devices } = require('playwright');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' },
  EMP = JSON.parse(fs.readFileSync(path.join(__dirname, 'a-jour.json'), 'utf8')),
  t0 = Date.now();
let ok = 0,
  rates = 0;
const dit = (n, v, vu) => (v ? ok++ : (rates++, console.log('RATÉ', n, vu === undefined ? '' : JSON.stringify(vu))));
// une « publication » par essai : annonce (a-jour.json) et page (le HTML servi) peuvent se décaler, comme chez GitHub
function site() {
  const pub = { annonce: '', page: '' },
    srv = http.createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0]).slice(1),
        f = path.join(__dirname, u);
      if (!f.startsWith(__dirname + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
      r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' });
      if (u === 'a-jour.json') return r.end(JSON.stringify(Object.fromEntries(Object.entries(EMP).map(([k, v]) => [k, pub.annonce || v]))));
      if (EMP[u] && pub.page) return r.end(fs.readFileSync(f, 'utf8').replace("EMPREINTE_PAGE = '" + EMP[u] + "'", "EMPREINTE_PAGE = '" + pub.page + "'"));
      fs.createReadStream(f).pipe(r);
    });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok({ pub, srv, url: 'http://127.0.0.1:' + srv.address().port + '/' })));
}
async function ouvrir(nav, page, pret) {
  const s = await site(),
    c = await nav.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }),
    p = await c.newPage();
  let charges = 0;
  p.on('pageerror', e => dit(page + ' : aucune erreur', false, e.message));
  p.on('load', () => charges++);
  await p.goto(s.url + page);
  await p.waitForFunction(pret, null, { timeout: 40000 });
  return {
    p,
    pub: v => Object.assign(s.pub, v),
    charges: () => charges,
    // revenir dans l'appli : la page revérifie tout de suite
    retour: () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))),
    // a-t-elle rechargé (avant ms) ?
    async recharge(ms = 15000) {
      const n = charges,
        fin = Date.now() + ms;
      while (charges === n && Date.now() < fin) await p.waitForTimeout(50);
      if (charges === n) return false;
      await p.waitForFunction(pret, null, { timeout: 40000 });
      return true;
    },
    async fin() {
      await c.close();
      s.srv.close();
    }
  };
}
const ATELIER = () => window.VIS && VIS.info && VIS.ecran.ECRAN.pret;
async function accueil(nav) {
  const a = await ouvrir(nav, 'index.html', ATELIER);
  await a.retour();
  dit('même version : rien ne bouge', !(await a.recharge(2500)));
  await a.p.tap('#astudio');
  await a.p.waitForFunction(() => document.body.classList.contains('studio'));
  // l'annonce arrive avant la page
  a.pub({ annonce: 'nouvelle1' });
  await a.retour();
  dit('page pas encore arrivée : on attend', !(await a.recharge(2500)));
  a.pub({ page: 'nouvelle1' });
  await a.retour();
  dit('nouvelle version : la page passe dessus toute seule', await a.recharge());
  dit('sur le même écran', await a.p.evaluate(() => document.body.classList.contains('studio')));
  dit('c’est bien la nouvelle', (await a.p.content()).includes("EMPREINTE_PAGE = 'nouvelle1'"));
  await a.retour();
  dit('pas de boucle', !(await a.recharge(2500)));
  // le Direct en plein écran : même en revenant dans l'appli, on attend d'en sortir
  await a.p.evaluate(() => document.querySelector('#adirect').click());
  await a.p.waitForFunction(() => document.body.classList.contains('direct'));
  await a.p.evaluate(() => document.querySelector('#diplein').click());
  a.pub({ annonce: 'nouvelle2', page: 'nouvelle2' });
  await a.retour();
  dit('Direct en plein écran : on attend', !(await a.recharge(3000)) && (await a.p.evaluate(() => VIS.ajour.prete === 'nouvelle2')));
  await a.p.evaluate(() => document.querySelector('#diplein').click());
  await a.retour();
  dit('sorti du plein écran : elle passe seule', await a.recharge());
  dit('toujours dans le Direct', await a.p.evaluate(() => document.body.classList.contains('direct')));
  await a.fin();
}
async function occupe(nav) {
  const a = await ouvrir(nav, 'index.html', ATELIER),
    ev = f => a.p.evaluate(f);
  a.pub({ annonce: 'n1', page: 'n1' });
  await ev(() => (VIS.page3.ouvrirEditeur(), VIS.accueil.fermer()));
  await a.retour();
  dit('éditeur ouvert : on attend', !(await a.recharge(3000)));
  dit('la nouvelle est prête', await ev(() => VIS.ajour.prete === 'n1'));
  await ev(() => VIS.page3.fermerEditeur());
  dit('éditeur fermé : elle passe seule', await a.recharge());
  // un champ où l'on écrit
  a.pub({ annonce: 'n2', page: 'n2' });
  await ev(() => {
    const i = document.createElement('input');
    i.id = 'essaichamp';
    document.body.appendChild(i);
    i.focus();
  });
  await a.retour();
  dit('en train d’écrire : on attend', !(await a.recharge(2500)));
  await ev(() => document.activeElement.blur());
  dit('écriture finie : elle passe seule', await a.recharge());
  // une étape du Studio ouverte, sans revenir dans l'appli : la vérification de chaque minute
  a.pub({ annonce: 'n3', page: 'n3' });
  await a.p.evaluate(() => document.querySelector('#astudio').click());
  await a.p.waitForFunction(() => document.body.classList.contains('studio'));
  await ev(() => (VIS.studio.etape('STMOUL', 3), VIS.ajour.verifier()));
  dit('étape du Studio ouverte : on attend', !(await a.recharge(3000)) && (await ev(() => VIS.ajour.prete === 'n3')));
  await a.fin();
}
async function planche(nav) {
  const pret = () => document.querySelector('#gal') && document.querySelector('#p3defile') && document.readyState === 'complete',
    a = await ouvrir(nav, 'planche.html', pret);
  await a.p.waitForTimeout(800);
  await a.p.tap('#p3nouv');
  await a.p.waitForTimeout(500);
  a.pub({ annonce: 'd1', page: 'd1' });
  await a.retour();
  dit('2D, feuille ouverte : on attend', !(await a.recharge(2500)));
  await a.p.evaluate(() => document.querySelector('#mmferme').click());
  dit('2D, feuille fermée : elle passe seule', await a.recharge());
  await a.p.waitForTimeout(800);
  // un dessin ouvert
  await a.p.goto(a.p.url().split('?')[0] + '?neuf=essaiajour&titre=Essai&dossier=');
  await a.p.waitForFunction(() => document.querySelector('#gal').hidden && document.querySelector('#busy').hidden, null, { timeout: 15000 });
  a.pub({ annonce: 'd2', page: 'd2' });
  await a.retour();
  dit('2D, dessin ouvert : on attend', !(await a.recharge(3000)));
  await a.fin();
}
(async () => {
  const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    await Promise.all([accueil(nav), occupe(nav), planche(nav)]);
  } catch (e) {
    dit('STOP', false, e.message.slice(0, 400));
  }
  await nav.close();
  console.log('Mise à jour toute seule : ' + ok + ' OK, ' + rates + ' ratés, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  process.exit(rates ? 1 : 0);
})();
