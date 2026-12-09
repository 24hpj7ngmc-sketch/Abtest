// (V19.20) Les paliers de l'île (lobby/paliers.js) sur une île d'essai « au maximum » : le palier 6 au départ, l'aperçu des paliers 1 et 6 (taille de l'île, montagne, neige,
// rivières, lac, ciel, îlots), rien n'est sauvegardé pendant l'aperçu ; sur une vraie île : le paysage d'avant (palN = 0).
//   ./mktest.sh puis node tests/runpaliers.js   (≈ 1 min 30)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..'),
  R128 = process.env.R128 === '1',
  SHOT = process.env.SHOT === '1',
  TY = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.glb': 'model/gltf-binary',
    '.jpg': 'image/jpeg',
    '.png': 'image/png'
  };
let rate = 0,
  nb = 0;
const ok = (nom, v, d) => {
  nb++;
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d) : ''));
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const t0 = Date.now();
  let page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  if (R128) {
    const lite = '<script>' + fs.readFileSync(path.join(RACINE, 'atelier/gfx/three-lite.js'), 'utf8') + '</script>';
    if (!page.includes(lite)) throw new Error('three-lite introuvable dans test3d.html');
    page = page.replace(lite, '<script src="/three.min.js"></script>');
  }
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  if (SHOT) fs.mkdirSync('shots', { recursive: true });
  const mk = async (nm, init) => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: SHOT ? 2 : 1,
      hasTouch: true,
      isMobile: true
    });
    const p = await ctx.newPage(),
      errs = [],
      lus = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
    p.on(
      'console',
      m =>
        m.type() === 'error' &&
        !/favicon|net::ERR|Failed to load resource/.test(m.text()) &&
        errs.push(m.text().slice(0, 200))
    );
    await p.route('http://jv.test/**', r => {
      const u = new URL(r.request().url()).pathname;
      if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
      if (u === '/three.min.js')
        return r.fulfill({
          status: 200,
          contentType: 'text/javascript',
          body: fs.readFileSync(process.env.THREE_R128)
        });
      const f = path.join(RACINE, decodeURIComponent(u));
      if (u.startsWith('/packs/')) lus.push(u);
      if (!f.startsWith(RACINE) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({
        status: 200,
        contentType: TY[path.extname(f)] || 'application/octet-stream',
        body: fs.readFileSync(f)
      });
    });
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    await p.addInitScript(
      ([nm, init, kit]) => {
        if (!localStorage.getItem('ile5-nom')) {
          localStorage.setItem('ile5-nom', nm);
          for (const [k, v] of Object.entries(init))
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
        window.__nuage = false;
        window.__nosel = true;
        window.__nohv = true;
        window.__noabs = true;
        window.__nobebes = true;
        window.__nodragon = true;
        window.__packsURL = '/packs/';
        window.__pkKit = kit === 1;
        window.__pkLisse = kit === 2;
      },
      [nm, init, process.env.KIT ? 1 : process.env.LISSE ? 2 : 0]
    );
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 120000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true; // l'écran d'accueil de la page de test (comme les autres tests)
    });
    return { p, errs, lus };
  };
  // ---- 1. une île d'essai « au maximum » à soi : l'essai s'allume tout seul
  const E = await mk('Fred', {
    'ile5-save': { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true },
    'ile5-essais': [
      { id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1 · au maximum', cree: Date.now() }
    ],
    'ile5-actif': 'e1',
    'ile5-slot/vraie/ile5-save': { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true },
    'ile5-apres': { max: 1 }
  });
  const A = E.p;
  await A.waitForFunction(() => __g().PKS.on && __g().PKS.foret && (!window.__pkKit || __g().PKS.info.marchand), null, {
    timeout: 120000
  });

  const G = f => A.evaluate(f);
  // (ménage du 09/12) après un changement de palier, le paysage est refait quelques images plus tard (PAY.dirty, PKS.refaire) : sur une machine lente, plus de 2,5 s
  const pret = async () => {
    await A.waitForFunction(() => !(__g().PAY && __g().PAY.dirty > 0) && !(__g().PKS.refaire > 0), null, {
      timeout: 90000
    });
    await A.waitForTimeout(600);
  };
  const image = () => A.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const etat = () =>
    G(() => {
      const g = __g();
      let neige = 0;
      for (let q = 0; q < g.NV; q += 7) if (g.HTT[q] > 22) neige++;
      return {
        n: g.palN(),
        R: g.getRI(),
        mont: Math.round(g.MASS.h),
        riv: g.PAY ? g.PAY.riv.length : -1,
        ciel: g.LB.envP,
        ilots: !!(g.PALI.ilots && g.PALI.ilots.visible),
        haut: neige,
        sauve: localStorage.getItem('ile5-save').length
      };
    });
  await A.waitForTimeout(1500);
  const e6 = await etat();
  ok('île d’essai au maximum : palier 6, 450 m, nuit d’aurores', e6.n === 6 && e6.R === 450 && e6.ciel === 'p6', e6);
  await G(() => __g().palVoir(1));
  await pret();
  const e1 = await etat();
  ok(
    'aperçu palier 1 : 225 m, l’aube, une colline, pas de rivière',
    e1.n === 1 && e1.R === 225 && e1.ciel === 'p1' && e1.riv === 0 && e1.mont < e6.mont / 2,
    e1
  );
  ok('palier 1 : pas d’îlots', !e1.ilots, e1);
  const s = await G(() => {
    const a = localStorage.getItem('ile5-save');
    __g().save.gold += 5;
    __g().persist();
    return a === localStorage.getItem('ile5-save');
  });
  ok('pendant l’aperçu, rien n’est sauvegardé', s);
  await G(() => __g().palVoir(4));
  await pret();
  const e4 = await etat();
  ok('palier 4 : 360 m, deux rivières, l’après-midi', e4.R === 360 && e4.riv === 2 && e4.ciel === 'p4', e4);
  await G(() => __g().palVoir(6));
  await pret();
  const e6b = await etat();
  ok('aperçu palier 6 : 450 m, trois rivières, les îlots', e6b.R === 450 && e6b.riv === 3 && e6b.ilots, e6b);
  // (V19.21) « l'île grandit sous tes yeux » : 5 → 6
  await G(() => __g().palVoir(5));
  await pret();
  const c0 = await G(() => {
    const g = __g();
    g.palVoir(6, true);
    const M = __g().PALM;
    return { on: M.on, R0: M.R0, R1: M.R1, cache: document.body.classList.contains('palCine') };
  });
  ok(
    'l’île grandit : la cinématique part (405 → 450 m), les boutons s’effacent',
    c0.on && c0.R0 === 405 && c0.R1 === 450 && c0.cache,
    c0
  );
  await A.waitForTimeout(1500);
  // (ménage du 09/12) la caméra n'est placée qu'à l'image suivante : on règle l'heure de la cinématique, puis on attend deux images (une machine lente n'a pas encore décollé à 1,5 s)
  await G(() => (__g().PALM.t = 2));
  await image();
  const c1 = await G(() => {
    const g = __g(),
      P = g.terrM.geometry.getAttribute('position').array;
    let mx = 0,
      mh = 0;
    for (let k = 1; k < P.length; k += 3) mx = Math.max(mx, P[k]);
    for (const h of g.HTT) mh = Math.max(mh, h);
    return { mx, mh, camY: g.lcam.position.y };
  });
  ok('au début, le relief est à plat et la caméra est haute', c1.mx < c1.mh * 0.3 && c1.camY > 40, c1);
  await G(() => (__g().PALM.t = 30));
  await A.waitForTimeout(800);
  const c2 = await G(() => {
    const g = __g(),
      P = g.terrM.geometry.getAttribute('position').array;
    let mx = 0;
    for (let k = 1; k < P.length; k += 3) mx = Math.max(mx, P[k]);
    return { on: g.PALM.on, mx, cache: document.body.classList.contains('palCine'), ciel: g.LB.envP };
  });
  ok(
    'à la fin : le relief entier, les boutons reviennent, le ciel du palier 6',
    !c2.on && c2.mx > 40 && !c2.cache && c2.ciel === 'p6',
    c2
  );
  ok('aucune erreur dans la page', !E.errs.length, E.errs);
  // une vraie île : le paysage d'avant
  const V = await mk('Fred', { 'ile5-save': { shards: 300, lv: {}, hwAll: 1, dev: true } });
  await V.p.waitForTimeout(1500);
  const v = await V.p.evaluate(() => ({ n: __g().palN(), R: __g().getRI(), env: __g().LB.envP }));
  ok('vraie île : palN = 0, 200 m, le ciel d’avant', v.n === 0 && v.R === 200 && !String(v.env).startsWith('p'), v);
  console.log(rate ? rate + ' raté(s) sur ' + nb : 'tout est bon (' + nb + ')');
  await b.close();
  process.exit(rate ? 1 : 0);
})();
