// captures de la boutique du Marchand (V13.7) dans le village d'exemple, à la taille du téléphone (966 × 366), la bourse pas encore prête, un héros en Élec.
//   usage : node tests/marchandshot.js <préfixe> [niveau=6] [vues=dehors,loin,porte,interieur,objet,bourse]   (après ./mktest.sh ; ≈ 5 s par vue)
//   une vue = l'œil et le point regardé dans le repère du Marchand (la porte côté +Z) ; l'œil est posé sur le sol où l'on marche (marches, perron, plancher)
const { chromium } = require('playwright');
const path = require('path');
const VUES = {
  dehors: { o: [-6.8, 0, 12.5], c: [0.6, 5.0, -1] },
  dehors2: { o: [8.5, 0, 15], c: [0, 4.6, 0] },
  loin: { o: [-26, 6, 30], c: [0, 5, 0] },
  pres: { o: [2.5, 0, 9.5], c: [0, 3.2, 3] },
  troisq: { o: [7.5, 0, 11.5], c: [0, 4.2, -0.5] },
  troisg: { o: [-8, 0, 11], c: [0, 4.2, -0.5] },
  porte: { o: [0, 0, 8.6], c: [0, 2.0, -3] },
  interieur: { o: [1.6, 0, 2.7], c: [-0.6, 1.5, -3.2] },
  objet: { o: [-1.0, 0, 1.0], c: [-3.3, 1.25, 1.65] },
  objet2: { o: [1.85, 0, -0.3], c: [3.3, 1.35, 0.2] },
  bourse: { o: [0.15, 0, -0.85], c: [0.3, 1.2, -2.4] },
  plafond: { o: [0.6, 0, 2.5], c: [0, 3.6, -1] },
  cote: { o: [17, 0, -1], c: [0, 4, -1] },
  gauche: { o: [-17, 0, 1], c: [0, 4, 0] },
  arriere: { o: [-9, 0, -15], c: [0, 5, -2] },
  haut: { o: [16, 20, 22], c: [0, 3, 0] }
};
(async () => {
  const pre = process.argv[2] || 'shots3d/mar-',
    niv = +process.argv[3] || 6,
    vues = (process.argv[4] || 'dehors,loin,porte,interieur,objet,bourse').split(',');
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
    const B = g.save.vil.find(B => B.t === 'marchand'),
      H = g.save.vil.find(B => B.t === 'hall');
    H.l = Math.max(H.l || 1, niv);
    g.vilRe(H);
    B.l = niv;
    g.vilRe(B);
    g.save.boost = 0;
    // V14.0 : tous les éléments ouverts (Hall des éléments)
    g.save.elAll = 1;
    g.setHEl('feu', 'elec');
    g.lobSync();
    const v = g.vilV.get(B.id);
    let me = 0;
    v.traverse(o => {
      if (o.isMesh || o.isSprite) me++;
    });
    const pr = v.userData.m.userData.prep;
    return {
      tris: pr.tris,
      ch: pr.parts.map(q => Object.keys(q.gs).join('')).join(','),
      objets: me,
      cols: v.userData.cols.length,
      articles: v.userData.articles.length
    };
  }, niv);
  console.log('Marchand niveau', niv, '·', JSON.stringify(info));
  await p.addStyleTag({ content: '#toast,#gBub{display:none!important}' });
  for (const n of vues) {
    const V = VUES[n];
    if (!V) continue;
    await p.evaluate(V => {
      const g = __g(),
        L = g.LB,
        B = g.save.vil.find(B => B.t === 'marchand'),
        o = g.vilMonde(B, V.o[0], V.o[2]),
        c = g.vilMonde(B, V.c[0], V.c[2]);
      clearInterval(window.__hold);
      window.__hold = setInterval(() => {
        L.x = o[0];
        L.z = o[1];
        L.y = g.walkAt(o[0], o[1], 1e9) + V.o[1];
        // le temps de la vue, on traverse tout (les vues de haut ou de loin)
        L.vy = 0;
        L.yaw = Math.atan2(o[0] - c[0], o[1] - c[1]);
        L.pitch = Math.atan2(B.y + V.c[1] - (L.y + 1.7), Math.hypot(o[0] - c[0], o[1] - c[1]));
      }, 8);
    }, V);
    await p.waitForTimeout(1600);
    await p.screenshot({ path: pre + n + '.png' });
  }
  const lab = await p.evaluate(() => (document.querySelector('#wheelL') || {}).textContent || '');
  console.log('étiquette :', lab, '· erreurs', errs.length, [...new Set(errs)].slice(0, 6).join('\n'));
  await b.close();
})();
