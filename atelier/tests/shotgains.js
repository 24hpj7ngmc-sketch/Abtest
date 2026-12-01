// deux captures de contrôle des gains qui volent (rendu : construit/test3d.html, 844 × 390, ×2) : shots/gains-vol.png (pièces en l'air, compteur allumé « +150 »)
// et shots/gains-depense.png (« −600 » rouge). Le temps est figé à l'instant voulu (performance.now) pour que la capture tienne.
//   usage : ./mktest.sh puis node tests/shotgains.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__keep = true;
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(2500);
  const W = ms => p.waitForTimeout(ms);
  await p.evaluate(() => {
    const g = __g();
    g.vilDemo();
    g.save.gold = 1000;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    const B = g.save.vil.find(B => B.t === 'mine') || g.save.vil[0],
      L = g.LB;
    // on regarde le bâtiment de 25 m, un peu de côté (comme tests/lobshot.js)
    L.x = B.x + 8;
    L.z = B.z + 24;
    L.y = g.hAt(L.x, L.z);
    L.yaw = Math.atan2(L.x - B.x, L.z - B.z);
    L.pitch = 0.05;
  });
  // le rendu 3D est lent (quelques images par seconde) : on pilote l'horloge de la page (performance.now) pour poser la capture à l'instant voulu
  await p.evaluate(() => {
    const g = __g();
    g.save.gold = 1000;
    window.__T = performance.now() + 6000;
    const rel = performance.now.bind(performance);
    window.__rel = rel;
    performance.now = () => window.__T;
    window.__T = rel();
  });
  await W(6000); // le compteur rattrape 1000 (avec l'horloge figée, plus rien ne bouge)
  const tic = ms => p.evaluate(ms => (window.__T += ms), ms);
  await tic(3000);
  await W(3000);
  // le vol : 690 ms après le départ, les premières pièces sont arrivées (le compteur monte, « +150 »), les dernières volent encore
  await p.evaluate(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mine') || g.save.vil[0];
    g.save.gold += 150;
    g.gainsVol({ de: B, or: 150 });
  });
  await tic(690);
  await W(1100);
  await p.screenshot({ path: 'shots/gains-vol.png' });
  await tic(4000);
  await W(2500);
  // la dépense : « −600 » rouge, le compteur descend (pas de pièces)
  await p.evaluate(() => {
    __g().save.gold -= 600;
  });
  await tic(100);
  await W(1500);
  await p.screenshot({ path: 'shots/gains-depense.png' });
  await b.close();
})();
