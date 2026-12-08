// (forêt allégée) la mesure rapide de la forêt de l'essai des packs (≈ 2 min) : triangles et appels de dessin dans 6 vues, sans les autres contrôles de runpacks.js
//   ./mktest.sh puis node tests/mesureforet.js ; R128=1 THREE_R128=<three.min.js> : avec le vrai three.js r128 ; SHOT=1 : shots/foret-*.png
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
  console.log(JSON.stringify(await A.evaluate(() => [__g().PKS.err, __g().PKS.info])));
  if (process.env.VIL)
    console.log(
      'bâtiments',
      JSON.stringify(
        await A.evaluate(() =>
          __g()
            .save.vil.map(B => [B.t, Math.round(B.x), Math.round(B.z), Math.round(__g().rOf(B))])
            .concat([['citadelle', Math.round(__g().getCIT().x), Math.round(__g().getCIT().z), __g().getCITE()]])
        )
      )
    ); // VIL=1 : la place des bâtiments (pour choisir les vues)
  // les triangles dans la forêt, vue la plus chargée (debout dans la forêt, vers le cœur ; du village vers la forêt)
  const vues = [
    ['foret', [236, 32, 232, -20]],
    ['lisiere', [178, 10, 250, 10]],
    ['chemin', [205, 18, 258, 26]],
    ['village', [138, 28, 230, 15]],
    ['haut', [200, -40, 240, 30]],
    ['bosquet', [240, 0, 250, -12]],
    ['centre', [75, 70, 0, 0]],
    ['place', [-40, 95, 10, 20]],
    ['ouest', [-150, 40, -220, 0]],
    ['sud', [20, 170, -40, 260]],
    ['nord', [-60, -150, 0, -260]],
    ['collines', [-150, -60, -230, -120]],
    ['vallee', [150, 215, 215, 245]],
    ['est', [215, -70, 250, 40]],
    ['loin-ouest', [-330, 40, -420, -20]],
    ['loin-nord', [60, -300, 0, -420]],
    ['bord', [-250, -250, -100, -100]]
  ];
  if (process.env.VUES_PLUS) vues.push(...JSON.parse(process.env.VUES_PLUS)); // des vues en plus : [["nom",[x,z,versX,versZ]],…]
  if (process.env.NU)
    await A.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important}' }); // NU=1 : la capture sans l'interface
  if (process.env.JS) await A.evaluate(process.env.JS); // JS : du code lancé dans la page avant les vues (une photo du Marteau en main…)
  if (process.env.VUES) vues.splice(0, vues.length, ...vues.filter(v => process.env.VUES.split(',').includes(v[0])));
  if (process.env.VUEJS) vues.splice(0, vues.length, [process.env.VUENOM || 'js', await A.evaluate(process.env.VUEJS)]);
  if (process.env.VUEJS) console.log('vue', JSON.stringify(vues[0][1])); // VUEJS : la vue calculée dans la page ([x, z, versX, versZ, pente])
  const TR = {};
  for (const [n, v] of vues) {
    await A.evaluate(v => {
      const g = __g(),
        [x, z, tx, tz] = v;
      clearInterval(window.__camI);
      window.__camI = setInterval(() => {
        g.LB.x = x;
        g.LB.z = z;
        g.LB.y = g.hAt(x, z) + (v[5] || 0); // (V19.22) v[5] : en vol, à tant de mètres au-dessus du sol
        g.LB.vy = 0;
        g.LB.yaw = Math.atan2(-(tx - x), -(tz - z));
        g.LB.pitch = v[4] === undefined ? -0.04 : v[4];
      }, 16);
    }, v);
    // la page de test est lente : on laisse passer au moins 12 images à la nouvelle place
    const f0 = await A.evaluate(() => window.__lframes);
    await A.waitForFunction(f0 => window.__lframes > f0 + 12, f0, { timeout: 30000 }).catch(() => {});
    TR[n] = await A.evaluate(() => {
      const R = __g().renderer.info.render;
      return {
        tri: R.triangles,
        appels: R.calls,
        tuiles: __g().PKS.info.tuilesVues,
        foret: __g().PKS.info.triVus,
        touffes: __g().PKS.herbe ? __g().PKS.herbe.n : 0
      };
    });
    if (SHOT) await A.screenshot({ path: 'shots/foret-' + n + (R128 ? '-r128' : '') + '.png' });
  }
  console.log('triangles dessinés', JSON.stringify(TR));
  ok(
    'le compte des triangles est lu dans chaque vue',
    Object.values(TR).every(o => o.tri > 0),
    TR
  );
  console.log('erreurs', JSON.stringify(E.errs));
  await b.close();
})();
