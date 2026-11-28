// captures du Musée (V13.6) dans le village d'exemple, à la taille du téléphone (966 × 366), avec tout le butin sauf trois pièces (voilées).
//   usage : node tests/museeshot.js <préfixe> [niveau=6] [vues=dehors,loin,porte,galerie,piece,etoiles]   (après ./mktest.sh ; ≈ 5 s par vue)
//   une vue = l'œil et le point regardé dans le repère du Musée (la porte côté +Z) ; l'œil est posé sur le sol où l'on marche (marches, soubassement)
const { chromium } = require('playwright');
const path = require('path');
const VUES = {
  dehors: { o: [-7.5, 0, 19], c: [0, 6.5, 0] },
  loin: { o: [-30, 7, 32], c: [0, 7, 0] },
  pres: { o: [3, 0, 11], c: [0, 5, 4] },
  porte: { o: [0, 0, 9.6], c: [0, 3.0, -4] },
  galerie: { o: [0.4, 0, 4.0], c: [0, 3.2, -5.5] },
  piece: { o: [-2.05, 0, 3.7], c: [-3.6, 1.75, 2.95] },
  piece2: { o: [2.1, 0, -0.05], c: [3.6, 2.15, -0.65] },
  couronne: { o: [0.9, 0, 1.3], c: [0, 2.4, -1.0] },
  etoiles: { o: [0.3, 0, -2.4], c: [0, 2.6, -5.6] },
  coupole: { o: [1.6, 0, 1.4], c: [-0.6, 12, -2.2] },
  cote: { o: [18, 0, -2], c: [0, 5, -1] },
  arriere: { o: [-13, 0, -16], c: [0, 6, 0] },
  haut: { o: [20, 24, 28], c: [0, 4, 0] }
};
(async () => {
  const pre = process.argv[2] || 'shots3d/mus-',
    niv = +process.argv[3] || 6,
    vues = (process.argv[4] || 'dehors,loin,porte,galerie,piece,etoiles').split(',');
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
    const B = g.save.vil.find(B => B.t === 'musee'),
      H = g.save.vil.find(B => B.t === 'hall');
    H.l = Math.max(H.l || 1, niv);
    g.vilRe(H);
    B.l = niv;
    g.vilRe(B);
    for (const L of g.LOOT) g.save.loot[L[0]] = L[0] === 'feu' ? 3 : 1;
    for (const e of g.HEROS) g.save.loot['etoile_' + e] = 1;
    delete g.save.loot.sceau;
    delete g.save.loot.bois;
    delete g.save.loot.etoile_vent;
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
      pieces: v.userData.pieces.length
    };
  }, niv);
  console.log('Musée niveau', niv, '·', JSON.stringify(info));
  await p.addStyleTag({ content: '#toast,#gBub{display:none!important}' });
  for (const n of vues) {
    const V = VUES[n];
    if (!V) continue;
    await p.evaluate(V => {
      const g = __g(),
        L = g.LB,
        B = g.save.vil.find(B => B.t === 'musee'),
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
