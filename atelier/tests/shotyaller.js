// captures de contrôle de « Y aller » (absence, V17.3), rendues par le moteur d'aperçu local, à comparer à /home/claude/maquettes/portail-ya1.png et portail-ya2.png :
//   shots/yaller-carte.png (la grande carte, la bulle « Y ALLER › ») et shots/yaller-chemin.png (le chemin au sol, le point doré de la mini-carte, l'annonce « En route… »)
//   usage : ./mktest.sh puis node tests/shotyaller.js   (844 × 390, deviceScaleFactor 2)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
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
  fs.mkdirSync('shots', { recursive: true });
  await p.evaluate(() => {
    const g = __g(),
      s = g.save;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    g.vilDemo();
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
    s.vil.find(B => B.t === 'armes').l = 2;
    s.gold = 1400;
    s.hv.t = Date.now();
    for (const k in g.HV) s.hv.s[k] = 0;
    g.GV.aff.or = g.GV.f.or = s.gold;
    delete g.GV.d.or;
    document.getElementById('toast').textContent = '';
    clearInterval(window.__hold);
    window.__hold = setInterval(() => {
      g.LB.x = window.__sx;
      g.LB.z = window.__sz;
      g.LB.y = g.hAt(g.LB.x, g.LB.z);
      g.LB.vy = 0;
      g.LB.yaw = window.__yaw;
      g.LB.pitch = -0.12;
    }, 8);
    window.__sx = 44;
    window.__sz = 30;
    window.__yaw = Math.atan2(-(22 - 44), -(0 - 30)) + 0.35;
  });
  await p.waitForTimeout(600);
  // 1. la grande carte et la bulle
  await p.touchscreen.tap(40, 40);
  await p.waitForTimeout(700);
  const q = await p.evaluate(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'armes'),
      r = document.getElementById('mapC').getBoundingClientRect(),
      k = 104 / g.lobView();
    return { x: r.left + ((104 + B.x * k) / 208) * r.width, y: r.top + ((104 + B.z * k) / 208) * r.height };
  });
  await p.touchscreen.tap(q.x, q.y);
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'shots/yaller-carte.png' });
  // 2. le chemin au sol
  const bt = await p.evaluate(() => {
    const r = document.querySelector('#yaBulle button').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await p.touchscreen.tap(bt.x, bt.y);
  await p.waitForTimeout(1800);
  await p.screenshot({ path: 'shots/yaller-chemin.png' });
  console.log(
    'captures : shots/yaller-carte.png, shots/yaller-chemin.png · erreurs',
    errs.length,
    errs.slice(0, 3).join('\n')
  );
  await b.close();
})();
