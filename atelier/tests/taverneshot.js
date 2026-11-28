// captures de la Taverne dans le village d'exemple (posée sur sa parcelle), à la taille du téléphone (966 × 366), avec des défis en cours (un réussi) et des records.
//   usage : node tests/taverneshot.js <préfixe> [niveau=6] [vues=dehors,porte,salle,defis,records]   (après ./mktest.sh ; ≈ 5 s par vue)
//   une vue = l'œil et le point regardé dans le repère de la Taverne (la porte côté +Z) ; l'œil est posé sur le sol où l'on marche (plancher, terrasse)
const { chromium } = require('playwright');
const path = require('path');
const VUES = {
  dehors: { o: [6.0, 0, 12.8], c: [0, 5.2, -0.5] },
  dehors2: { o: [-7, 0, 14.5], c: [-0.5, 4.8, 0] },
  face: { o: [3.5, 0, 17.5], c: [0, 5.2, 0] },
  loin: { o: [-28, 8, 30], c: [0, 6, 0] },
  droite: { o: [15, 0, 10], c: [3, 4.5, -1] },
  gauche: { o: [-16, 0, 6], c: [-4, 3.5, -1] },
  arriere: { o: [-8, 0, -17], c: [0, 5, 0] },
  porte: { o: [0, 0, 8.5], c: [0, 2.2, -4] },
  salle: { o: [1.45, 0, 3.4], c: [-0.3, 1.95, -4.3] },
  comptoir: { o: [0.6, 0, 1.4], c: [-3.4, 1.6, -0.8] },
  defis: { o: [2.7, 0, -0.1], c: [4.3, 1.75, -0.1] },
  records: { o: [0.9, 0, -1.25], c: [0.9, 2.45, -4.35] },
  haut: { o: [20, 26, 26], c: [0, 3, 0] }
};
(async () => {
  const pre = process.argv[2] || 'shots3d/tav-',
    niv = +process.argv[3] || 6,
    vues = (process.argv[4] || 'dehors,porte,salle,defis,records').split(',');
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({
    viewport: { width: 966, height: 366 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1
  });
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
  await p.waitForTimeout(2000);
  const info = await p.evaluate(niv => {
    const g = __g();
    g.vilDemo();
    const d0 = g.save.dev,
      P = g.PLOTS[2];
    g.save.dev = true;
    g.vilPlace('taverne', P.x, P.z, -P.a);
    g.save.dev = d0;
    const B = g.save.vil.find(B => B.t === 'taverne'),
      H = g.save.vil.find(B => B.t === 'hall');
    H.l = Math.max(H.l || 1, niv);
    g.vilRe(H);
    B.l = niv;
    g.vilRe(B);
    g.terraPlan();
    g.terrDraw();
    g.vilGround();
    g.save.q = [
      { k: 'kills', n: 150, g: 130, p: 96 },
      { k: 'hero', n: 2, g: 120, p: 2, el: 'eau' },
      { k: 'jours', n: 8, g: 130, p: 3 }
    ];
    g.save.qd = 7;
    g.save.rec = { normal: 14, toit: 5 };
    g.lobSync();
    const v = g.vilV.get(B.id);
    let me = 0;
    v.traverse(o => {
      if (o.isMesh || o.isSprite) me++;
    });
    const pr = v.userData.m.userData.prep;
    return {
      tris: pr.tris,
      ch: pr.parts.map(q => q.name + ':' + Object.keys(q.gs).join('')).join(','),
      objets: me,
      cols: v.userData.cols.length
    };
  }, niv);
  console.log('Taverne niveau', niv, '·', JSON.stringify(info));
  await p.addStyleTag({ content: '#toast,#gBub{display:none!important}' });
  for (const n of vues) {
    const V = VUES[n];
    if (!V) continue;
    await p.evaluate(V => {
      const g = __g(),
        L = g.LB,
        B = g.save.vil.find(B => B.t === 'taverne'),
        o = g.vilMonde(B, V.o[0], V.o[2]),
        c = g.vilMonde(B, V.c[0], V.c[2]);
      clearInterval(window.__hold);
      window.__hold = setInterval(() => {
        L.x = o[0];
        L.z = o[1];
        L.y = g.walkAt(o[0], o[1], 1e9) + V.o[1];
        L.vy = 0;
        L.yaw = Math.atan2(o[0] - c[0], o[1] - c[1]);
        L.pitch = Math.atan2(B.y + V.c[1] - (L.y + 1.7), Math.hypot(o[0] - c[0], o[1] - c[1]));
      }, 8);
    }, V);
    await p.waitForTimeout(1600);
    await p.screenshot({ path: pre + n + '.png' });
  }
  const lab = await p.evaluate(() => (document.querySelector('#aLab b') || {}).textContent || '');
  console.log('étiquette :', lab, '· erreurs', errs.length, [...new Set(errs)].slice(0, 6).join('\n'));
  await b.close();
})();
