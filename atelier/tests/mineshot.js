// captures de la Mine d'étoiles (V13.7) dans le village d'exemple, posée sur sa parcelle, à la taille du téléphone (966 × 366), le wagonnet de la réserve aux deux tiers.
//   usage : node tests/mineshot.js <préfixe> [niveau=6] [vues=dehors,loin,porte,galerie,salle,filon,wagon]   (après ./mktest.sh ; ≈ 5 s par vue)
//   une vue = l'œil et le point regardé dans le repère de la Mine (la porte côté +Z) ; l'œil est posé sur le sol où l'on marche (carreau, galerie)
const { chromium } = require('playwright');
const path = require('path');
const VUES = {
  dehors: { o: [-6.2, 0, 13.2], c: [0, 6.4, -1.8] },
  gauche: { o: [-15, 0, 6], c: [0, 5, -2] },
  loin: { o: [-26, 8, 30], c: [0, 6, 0] },
  pres: { o: [4.5, 0, 11], c: [0, 3.5, 2] },
  porte: { o: [0.4, 0, 9.6], c: [0, 1.9, 0] },
  galerie: { o: [0.3, 0, 3.4], c: [0, 1.7, -6] },
  salle: { o: [1.0, 0, -1.9], c: [-0.2, 1.5, -7] },
  filon: { o: [1.1, 0, -5.2], c: [0, 1.5, -7] },
  wagon: { o: [1.9, 0, 8.1], c: [0, 0.7, 5.9] },
  objet: { o: [1.4, 0, 6.4], c: [-0.45, 0.35, 5.0] },
  geants: { o: [0.9, 0, -3.6], c: [-4.6, 1.0, -2.4] },
  cote: { o: [17, 0, 3], c: [0, 5, -1] },
  arriere: { o: [-12, 0, -14], c: [0, 5, -2] },
  haut: { o: [16, 20, 22], c: [0, 5, -1] }
};
(async () => {
  const pre = process.argv[2] || 'shots3d/mine-',
    niv = +process.argv[3] || 6,
    vues = (process.argv[4] || 'dehors,loin,porte,galerie,salle,filon,wagon').split(',');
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
      q = g.PLOTS[3];
    g.save.dev = true;
    g.vilPlace('mine', q.x, q.z, -q.a);
    g.save.dev = d0;
    const B = g.save.vil.find(B => B.t === 'mine'),
      H = g.save.vil.find(B => B.t === 'hall');
    H.l = Math.max(H.l || 1, niv);
    g.vilRe(H);
    B.l = niv;
    g.vilRe(B);
    g.save.hv.s.mine = Math.round(g.hvCap('mine', niv) * 0.66);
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
  console.log('Mine niveau', niv, '·', JSON.stringify(info));
  await p.addStyleTag({ content: '#toast,#gBub{display:none!important}' });
  for (const n of vues) {
    const V = VUES[n];
    if (!V) continue;
    await p.evaluate(V => {
      const g = __g(),
        L = g.LB,
        B = g.save.vil.find(B => B.t === 'mine'),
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
  const lab = await p.evaluate(() => (document.querySelector('#wheelL') || {}).textContent || '');
  console.log('étiquette :', lab, '· erreurs', errs.length, [...new Set(errs)].slice(0, 6).join('\n'));
  await b.close();
})();
