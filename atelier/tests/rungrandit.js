// (V26.0) « L'île grandit sous tes yeux » sur une vraie île (chez soi, et chez un pote où l'on est en visite), et la cadence de 60 images par seconde sur un écran à 120 Hz.
// L'horloge des images est tenue par le test : rien ne dépend de la vitesse de la machine.
//   ./mktest.sh puis node tests/rungrandit.js   (≈ 30 s ; SHOT=1 : captures shots/grandit-*.png)
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..'),
  SHOT = process.env.SHOT === '1';
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d) : ''));
};
(async () => {
  const page = fs.readFileSync(path.join(RACINE, 'atelier/construit', SHOT ? 'test3d.html' : 'test.html'), 'utf8'),
    b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(),
    errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.route('http://jv.test/**', r =>
    new URL(r.request().url()).pathname === '/jeu.html'
      ? r.fulfill({ status: 200, contentType: 'text/html', body: page })
      : r.fulfill({ status: 404, body: '' })
  );
  await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
  await p.addInitScript(() => {
    localStorage.setItem('ile5-nom', 'Pote');
    localStorage.setItem('ile5-save', JSON.stringify({ shards: 300, lv: {}, hwAll: 1 }));
    for (const k of ['__nosel', '__nohv', '__noabs', '__nobebes', '__nodragon']) window[k] = true;
    window.__nuage = false;
    // l'écran du test : une image à la demande
    let Q = [],
      t = performance.now();
    window.requestAnimationFrame = f => Q.push(f);
    window.__pas = (n, ms) => {
      for (let i = 0; i < n; i++) {
        const L = Q;
        Q = [];
        t += ms;
        for (const f of L) f(t);
      }
    };
  });
  await p.goto('http://jv.test/jeu.html');
  await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 60000 });
  const e0 = await p.evaluate(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __pas(60, 50);
    const g = __g();
    return { essai: !!ESSAI.essai(), grande: g.ILG, evo: g.save.evo, R: g.RI, on: g.LB.on };
  });
  ok('une vraie île, petite, au niveau 1', !e0.essai && !e0.grande && e0.evo === 1 && e0.on, e0);
  const film = async nom => {
    const T = [];
    for (const s of [0.5, 3, 5, 7, 9, 13]) {
      T.push(
        await p.evaluate(s => {
          let n = 0;
          while (__g().PALM.on && __g().PALM.t < s && n++ < 400) __pas(1, 50);
          const g = __g();
          return [+(g.PALM.t || 0).toFixed(1), +g.PAY.root.scale.y.toFixed(2), g.PALM.on];
        }, s)
      );
      if (SHOT) await p.screenshot({ path: `shots/grandit-${nom}-${s}.png` });
    }
    return T;
  };
  if (SHOT) fs.mkdirSync('shots', { recursive: true });
  // ---- 1. chez soi : le Hall passe au niveau 2
  const a = await p.evaluate(() => {
    const g = __g(),
      H = g.save.vil.find(B => B.t === 'hall');
    if (!H) return { hall: false };
    H.l = 2;
    g.ilCheck();
    return {
      hall: true,
      on: __g().PALM.on,
      ban: (document.getElementById('palBan') || {}).textContent,
      evo: __g().save.evo
    };
  });
  ok("chez soi, l'île grandit sous mes yeux", a.on && a.evo === 2 && a.ban === 'L’ÎLE GRANDITNIVEAU 2', a);
  // la cadence : un écran à 120 Hz pendant une seconde
  const im = await p.evaluate(() => {
    let n = 0,
      v = __g().PALM.t;
    for (let i = 0; i < 120; i++) {
      __pas(1, 1000 / 120);
      if (__g().PALM.t !== v) n++;
      v = __g().PALM.t;
    }
    return n;
  });
  ok('écran à 120 Hz : 60 images dessinées en une seconde', im >= 59 && im <= 61, im);
  const F = await film('chez-soi');
  ok('le décor pousse avec le sol, puis tout est à sa taille', F[1][1] < 0.3 && F[5][1] === 1 && !F[5][2], F);
  const fin = await p.evaluate(() => {
    const g = __g();
    __pas(40, 50);
    return {
      cine: document.body.classList.contains('palCine'),
      petits: [...g.vilV.values()].filter(v => Math.abs(v.scale.x - 1) > 0.01).length,
      R: g.RI
    };
  });
  ok(
    'après : les boutons reviennent, les bâtiments sont entiers, l’île est plus grande',
    !fin.cine && !fin.petits && fin.R > e0.R,
    fin
  );
  // ---- 2. en visite : le chef améliore son Hall pendant que je suis chez lui
  const v = await p.evaluate(() => {
    const g = __g(),
      P = JSON.parse(JSON.stringify(g.islPack()));
    g.CREW.on = true; // membre d'un crew : on reste sur l'île du chef (sinon le jeu, sans réseau, me ramène chez moi)
    g.islVisit('chef', P, 'Chef');
    __pas(20, 50);
    const arrive = __g().PALM.on;
    g.islVisit('chef', P, 'Chef'); // rien de neuf
    const pareil = __g().PALM.on;
    P.e = 3;
    for (const q of P.v) if (q[0] === 'hall') q[4] = 3;
    g.islVisit('chef', P, 'Chef');
    return { arrive, pareil, monte: __g().PALM.on };
  });
  ok('en visite : rien en arrivant, l’animation quand le chef passe au niveau 3', !v.arrive && !v.pareil && v.monte, v);
  const F2 = await film('visite');
  ok('en visite : finie, tout est à sa taille', F2[5][1] === 1 && !F2[5][2], F2[5]);
  const petit = await p.evaluate(() => {
    const g = __g();
    __pas(40, 50);
    return { R: g.RI, petits: [...g.vilV.values()].filter(v => Math.abs(v.scale.x - 1) > 0.01).length };
  });
  ok('en visite : l’île du chef est à sa nouvelle taille, bâtiments entiers', petit.R === 240 && !petit.petits, petit);
  // ---- 3. je rentre chez moi pendant l'animation : elle s'arrête, mon île est normale
  const ret = await p.evaluate(() => {
    const g = __g(),
      P = JSON.parse(JSON.stringify(g.islPack()));
    P.e = 4;
    g.islVisit('chef', P, 'Chef');
    __pas(60, 50);
    const pendant = __g().PALM.on;
    g.CREW.on = false;
    g.islHome();
    __pas(60, 50);
    return {
      pendant,
      on: __g().PALM.on,
      R: __g().RI,
      sol: __g().PAY.root.scale.y,
      cine: document.body.classList.contains('palCine')
    };
  });
  ok(
    'rentrer pendant l’animation l’arrête proprement',
    ret.pendant && !ret.on && ret.R === 220 && ret.sol === 1 && !ret.cine,
    ret
  );
  ok('aucune erreur', !errs.length, errs);
  console.log(rate + ' raté(s)');
  await b.close();
  process.exit(rate ? 1 : 0);
})();
