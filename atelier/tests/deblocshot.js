// captures de la règle des places (V14.1), à la taille du téléphone (966 × 366) : le choix du premier héros (shots/debloc-choix.png) et la cathédrale
// avec des héros sous leur drap (shots/debloc-cathedrale.png), dans le village d'exemple.   usage : node tests/deblocshot.js [préfixe=shots/debloc-]   (après ./mktest.sh)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const pre = process.argv[2] || 'shots/debloc-';
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 966, height: 366 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message.slice(0, 220)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.addInitScript(() => {
    window.__keep = true;
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(2500);
  // 1. le choix du premier héros : une sauvegarde neuve, à sa première arrivée (Braise touchée)
  await p.addStyleTag({ content: '#toast,#gBub{display:none!important}' });
  await p.evaluate(() => {
    document.querySelector('#premB .pick[data-el=terre]').click();
  });
  await p.waitForTimeout(500);
  await p.screenshot({ path: pre + 'choix.png' });
  // 2. la cathédrale : Ondine à toi, les cinq autres sous un drap, vue depuis l'allée devant Roc
  await p.evaluate(() => {
    const g = __g();
    document.getElementById('premV').hidden = true;
    g.hStart('eau');
    g.vilDemo();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    g.save.evo = 2;
    g.save.gold = 1200;
  });
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    const g = __g(),
      L = g.LB,
      B = g.save.vil.find(B => B.t === 'hall'),
      o = g.vilMonde(B, 0.9, 5.1),
      c = g.vilMonde(B, 3.4, 4.1);
    clearInterval(window.__hold);
    window.__hold = setInterval(() => {
      L.x = o[0];
      L.z = o[1];
      L.y = g.walkAt(o[0], o[1], 1e9);
      L.vy = 0;
      L.yaw = Math.atan2(o[0] - c[0], o[1] - c[1]);
      L.pitch = Math.atan2(B.y + 1.9 - (L.y + 1.7), Math.hypot(o[0] - c[0], o[1] - c[1]));
    }, 8);
  });
  await p.waitForTimeout(1800);
  await p.screenshot({ path: pre + 'cathedrale.png' });
  const lab = await p.evaluate(() => (document.querySelector('#wheelL') || {}).textContent || '');
  console.log('étiquette :', lab, '· erreurs', errs.length, [...new Set(errs)].slice(0, 6).join('\n'));
  await b.close();
})();
