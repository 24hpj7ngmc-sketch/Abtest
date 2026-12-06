// capture de contrôle des pastilles (V17.0) : l'île avec les trois sortes (une bulle « à récupérer », des flèches vertes, un NEW), rendue par le moteur d'aperçu local ;
// à comparer à /home/claude/maquettes/portail-stcd.png.   usage : ./mktest.sh puis node tests/shotpastilles.js   → shots/pastilles-ile.png (844 × 390, deviceScaleFactor 2)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const ctx = await b.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true
  });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    window.__noguide = true;
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200));
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    const g = __g(),
      s = g.save;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    g.vilDemo();
    s.dev = false;
    const d0 = s.dev;
    s.dev = true;
    for (const [t, i] of [
      ['taverne', 2],
      ['mine', 3]
    ])
      g.vilPlace(t, ...g.planPlace(t)); // (qualité) leur place du plan (géants) : les parcelles d'avant tombent dans les géants
    s.dev = d0;
    g.terraPlan();
    g.terrDraw();
    g.vilGround();
    // pour la capture : les trois bâtiments de devant sont rapprochés de la ligne de visée (le village d'exemple les met à 30 m les uns des autres)
    for (const [t, x, z] of [
      ['taverne', 17, 27],
      ['mine', -17, 27],
      ['marchand', -8, 19]
    ]) {
      const B = s.vil.find(B => B.t === t);
      B.x = x;
      B.z = z;
      B.r = Math.atan2(x, 40 - z);
      g.vilRe(B);
    }
    g.vilGround();
    s.hv.t = Date.now();
    for (const k in g.HV) s.hv.s[k] = 0;
    s.hv.s.mine = 200; // une récolte pleine
    s.q = [
      { k: 'kills', n: 150, g: 130, p: 150 }, // un défi réussi
      { k: 'hero', n: 2, g: 120, p: 0, el: 'eau' },
      { k: 'jours', n: 8, g: 130, p: 3 }
    ];
    s.gold = 99999; // de quoi améliorer
    g.GV.aff.or = g.GV.f.or = s.gold; // l'or affiché saute au total (sans « +99 699 » qui monte pendant la capture)
    delete g.GV.d.or;
    s.vil.find(B => B.t === 'hall').l = 3;
    delete s.pv;
    g.pastMaj();
    s.evo = 3; // une évolution de plus : nouveau bâtiment sur le Hall
    g.pastMaj();
    document.getElementById('toast').textContent = '';
    // le joueur devant les bâtiments, face au nord
    clearInterval(window.__hold);
    window.__hold = setInterval(() => {
      g.LB.x = 2;
      g.LB.z = 44;
      g.LB.y = g.hAt(2, 44);
      g.LB.vy = 0;
      g.LB.yaw = 0;
      g.LB.pitch = 0.2;
    }, 8);
  });
  await p.waitForTimeout(1500);
  // les annonces d'apparition (pilules sous le bandeau) sont retirées pour la capture de l'île : on la compare à la maquette portail-stcd
  const sansAnnonces = () => p.evaluate(() => document.querySelectorAll('.ath-alertes > div').forEach(d => d.remove()));
  await sansAnnonces();
  await p.waitForTimeout(400);
  await p.screenshot({ path: 'shots/pastilles-ile.png' });
  // (fusion des trois chantiers) la bulle de la mine touchée, vrai geste : les pièces volent vers le compteur d'or, l'annonce ✓ arrive (maquette portail-ga1)
  const bulle = await p.evaluate(() => {
    const e = document.querySelector('#pastC .past-b[data-k=mine]');
    if (!e) return null;
    const q = e.getBoundingClientRect();
    return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
  });
  if (bulle) {
    // le rendu 3D est lent ici (quelques images par seconde) : on fige l'horloge de la page (performance.now) et on la pose à 300 ms après le toucher
    await p.evaluate(() => {
      window.__rel = performance.now.bind(performance);
      window.__T = window.__rel();
      performance.now = () => window.__T;
    });
    await p.touchscreen.tap(bulle.x, bulle.y);
    await p.evaluate(() => (window.__T += 300));
    await p.waitForTimeout(1500);
    await p.screenshot({ path: 'shots/pastilles-bulle-vol.png' });
    await p.evaluate(() => (performance.now = window.__rel));
  }
  await p.waitForTimeout(3000);
  // un panneau d'aujourd'hui avec ses marques : les défis réussis de la Taverne (✓)
  await p.evaluate(() => {
    const g = __g();
    g.save.q[1].p = g.save.q[1].n;
    g.pastMaj();
    g.tavOpen();
    g.batAller('defis'); // V17.0 : la page Défis du panneau commun
  });
  await p.waitForTimeout(800);
  await p.screenshot({ path: 'shots/pastilles-panneau.png' });
  // la grande carte : les marques à la place des bâtiments, et le menu
  await p.evaluate(() => {
    const g = __g();
    g.batFermer();
    g.lobMapOpen();
  });
  await p.waitForTimeout(800);
  await p.screenshot({ path: 'shots/pastilles-carte.png' });
  console.log(
    'shots/pastilles-ile.png, pastilles-bulle-vol.png, pastilles-panneau.png, pastilles-carte.png',
    bulle ? '' : '(bulle de la mine introuvable)',
    errs.length ? errs : 'sans erreur'
  );
  await b.close();
})();
