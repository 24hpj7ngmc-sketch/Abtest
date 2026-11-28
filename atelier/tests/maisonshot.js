// captures de la Maison dans le village d'exemple, à la taille du téléphone (966 × 366), son activé, mode dev activé (la lampe de l'établi), un peu de relief.
//   usage : node tests/maisonshot.js <préfixe> [niveau=6] [vues=dehors,loin,porte,interieur,objet,lit]   (après ./mktest.sh ; ≈ 5 s par vue)
//   une vue = l'œil et le point regardé dans le repère de la Maison (la porte côté +Z) ; l'œil est posé sur le sol où l'on marche (plancher, marches)
const { chromium } = require('playwright');
const path = require('path');
const VUES = {
  dehors: { o: [8, 1.5, 15], c: [-0.5, 4.2, 0] },
  dehors2: { o: [-9, 1.5, 14], c: [0, 4.2, 0] },
  loin: { o: [-24, 6, 28], c: [0, 5, 0] },
  pres: { o: [5.5, 0.6, 11.5], c: [-0.8, 4.6, 0] },
  porte: { o: [0, 0, 6.2], c: [0, 1.8, -3] },
  interieur: { o: [0.6, 0, 2.9], c: [-0.2, 1.4, -3.2] },
  objet: { o: [0, 0, 2.0], c: [0, 0.9, 0.5] },
  maquette: { o: [0.25, 0.25, 1.55], c: [0, 1.25, 0.7] },
  lit: { o: [-1.3, 0, -0.6], c: [-3.6, 1.4, -2.2] },
  coffre: { o: [-1.9, 0, -0.1], c: [-3.4, 0.6, -0.6] },
  etabli: { o: [2.0, 0, -1.2], c: [3.8, 1.5, -2.4] },
  phono: { o: [1.9, 0, 1.9], c: [3.6, 1.2, 1.3] },
  porteint: { o: [-0.5, 0, -1.6], c: [0.5, 1.6, 3.6] },
  cote: { o: [14, 0, 2], c: [0, 3.5, 0] },
  arriere: { o: [-9, 0, -12], c: [0, 4, 0] },
  haut: { o: [14, 16, 18], c: [0, 2, 0] }
};
(async () => {
  const pre = process.argv[2] || 'shots3d/mai-',
    niv = +process.argv[3] || 6,
    vues = (process.argv[4] || 'dehors,loin,porte,interieur,objet,lit').split(',');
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
    const B = g.save.vil.find(B => B.t === 'maison'),
      H = g.save.vil.find(B => B.t === 'hall');
    H.l = Math.max(H.l || 1, niv);
    g.vilRe(H);
    B.l = niv;
    g.vilRe(B);
    g.save.dev = true;
    g.save.snd = true;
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
      dessines: me,
      cols: v.userData.cols.length,
      objets: v.userData.chez.C.length
    };
  }, niv);
  console.log('Maison niveau', niv, '·', JSON.stringify(info));
  await p.addStyleTag({ content: '#toast,#gBub{display:none!important}' });
  for (const n of vues) {
    const V = VUES[n];
    if (!V) continue;
    await p.evaluate(V => {
      const g = __g(),
        L = g.LB,
        B = g.save.vil.find(B => B.t === 'maison'),
        o = g.vilMonde(B, V.o[0], V.o[2]),
        c = g.vilMonde(B, V.c[0], V.c[2]);
      clearInterval(window.__hold);
      window.__hold = setInterval(() => {
        L.x = o[0];
        L.z = o[1];
        L.y = g.walkAt(o[0], o[1], 1e9) + V.o[1];
        // le temps de la vue, on traverse tout (les vues de haut ou de loin)
        L.vy = 0;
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
