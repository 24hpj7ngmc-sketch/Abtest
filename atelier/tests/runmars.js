// Premier jour sur Mars, depuis l'île : son portail, son menu (nos menus communs), JOUER, le vrai jeu dans son cadre, la fin, la paie, le retour devant le portail.   node tests/runmars.js   (≈ 15 s)
// three.js vient de jeux/mars/construit/three.min.js (0.128.0, pas dans le dépôt).
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs');
(async () => {
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const p = await (
    await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  ).newPage();
  p.on('pageerror', e => errs.push(e.message.slice(0, 300)));
  const trois = path.resolve('../jeux/mars/construit/three.min.js');
  await p.route('**/three-mars.js', r =>
    r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(trois, 'utf8') })
  );
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
    window.__nohv = true;
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nomount = true;
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(900);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ph = async n => process.env.PHOTOS && p.screenshot({ path: process.env.PHOTOS + '/' + n + '.png' });
  const A = await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    const g = __g(),
      E = g.LGAMES.find(o => o.id === 'mars');
    JourSurMars.troisJs = 'https://test.invalid/three-mars.js';
    return { n: E && E.n, or: g.save.gold, x: E && Math.hypot(E.x, E.z), v: JourSurMars.version };
  });
  ok('le portail de Mars est sur la place', A.n === 'PREMIER JOUR SUR MARS' && A.x > 1, A);
  await G(() => __g().portailOpen('mars', 0));
  await W(500);
  await ph('menu');
  const M = await G(() =>
    [...document.querySelectorAll('.veil')]
      .filter(v => !v.hidden)
      .map(v => v.textContent)
      .join(' ')
  );
  ok(
    'le menu commun s’ouvre avec sa phrase et sa version',
    M.includes('Respire, creuse') && M.includes(A.v),
    M.slice(0, 300)
  );
  await p.locator('#marsGo').tap();
  const cadre = async () => {
    for (let i = 0; i < 80; i++) {
      const f = p.frames().find(f => f !== p.mainFrame() && f.url() === 'about:srcdoc');
      if (f && (await f.evaluate(() => !!window.__mars).catch(() => false))) return f;
      await W(150);
    }
  };
  const f = await cadre();
  ok('JOUER ouvre le jeu', !!f);
  if (f) {
    await W(700);
    const o = await f.evaluate(() => ({
      t: __mars.S.t,
      el: __mars.S.el,
      mode: __mars.S.mode,
      armes: Object.keys(MARS_LOBBY.elements || {}).length,
      sos: 0
    }));
    ok('la partie tourne avec le héros et les armes de l’île', o.t > 0 && o.armes > 0, o);
    await f.evaluate(() => (window.__sansDessin = true));
    await ph('jeu');
    await f.evaluate(() => {
      const S = __mars.S;
      __mars.REGLES.nuit(S);
      S.st.tues = 40;
      Object.assign(S, { geant: true, vt: __mars.REGLES.B.nuit - 0.3, betes: [] });
    });
    await W(3600);
    const t = await f.evaluate(() => document.body.innerText);
    await ph('fin');
    ok('l’écran de fin montre la paie de l’île', /victoire/i.test(t) && /éclats/i.test(t), t.slice(-400));
    // « Continuer » : le jour 2 est une partie de plus, payée elle aussi, et la base est gardée
    const or1 = await G(() => __g().save.gold);
    await f.evaluate(() =>
      [...document.querySelectorAll('button')].find(q => /Continuer : jour 2/.test(q.textContent)).click()
    );
    await W(400);
    const j2 = await f.evaluate(() => {
      const S = __mars.S,
        r = { jour: S.jour, phase: S.phase, garde: !!__mars.lisJour(S.mode) };
      __mars.REGLES.nuit(S);
      S.st.tues = 40;
      Object.assign(S, { geant: true, vt: __mars.REGLES.B.nuit - 0.3, betes: [] });
      return r;
    });
    await W(3000);
    const or2 = await G(() => __g().save.gold);
    ok(
      '« Continuer » : jour 2, base gardée, payé une fois de plus',
      j2.jour === 2 && j2.phase === 'jour' && j2.garde && or2 > or1,
      [j2, or1, or2]
    );
    await f.evaluate(() =>
      [...document.querySelectorAll('button')].find(q => /Retour sur l'île/i.test(q.textContent)).click()
    );
    await W(700);
    const R = await G(() => {
      const g = __g(),
        E = g.LGAMES.find(o => o.id === 'mars');
      return {
        ouvert: JourSurMars.ouvert,
        or: g.save.gold,
        rec: g.save.rec.mars,
        d: Math.hypot(g.LB.x - E.x, g.LB.z - E.z)
      };
    });
    ok('retour devant le portail, or gagné, record gardé', !R.ouvert && R.or > A.or && R.rec === 5 && R.d < 14, [A, R]);
  }
  ok('aucune erreur', !errs.length, errs.slice(0, 3));
  await b.close();
  console.log('runmars : ratés ' + bad + ' · erreurs ' + errs.length);
  process.exit(bad ? 1 : 0);
})();
