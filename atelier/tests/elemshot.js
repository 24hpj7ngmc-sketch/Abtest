// captures du Hall des éléments (V14.0) dans le village de départ, sur sa parcelle (celle de l'ancien Verger), à la taille du téléphone (966 × 366).
//   usage : node tests/elemshot.js <préfixe> [niveau=6] [vues=dehors,loin,porte,interieur,autel] [maîtrises=eau:10,feu:6,bois:3,vent:8,terre:1,elec:0]   (après ./mktest.sh ; ≈ 5 s par vue)
//   une vue = l'œil et le point regardé dans le repère du Hall des éléments (la porte côté +Z) ; l'œil est posé sur le sol où l'on marche. Maîtrise 0 = scellé.
const { chromium } = require('playwright');
const path = require('path');
const VUES = {
  dehors: { o: [8.2, 0, 12.6], c: [0, 5.4, 0] },
  loin: { o: [-24, 8, 30], c: [0, 5, 0] },
  pres: { o: [4.5, 0, 11.5], c: [0, 3, 2] },
  porte: { o: [0, 0, 10.6], c: [0, 2.2, 0] },
  interieur: { o: [0.7, 0, 4.85], c: [0, 1.9, -4] },
  coupole: { o: [0.4, 0, 4.4], c: [0, 9, -1] },
  autel: { o: [0.38, 0, -1.85], c: [1.85, 1.25, -3.2] },
  autel2: { o: [-1.1, 0, -1.9], c: [-1.85, 1.2, -3.2] },
  autels: { o: [3.9, 0, 3.4], c: [-2.5, 1.3, -1.8] },
  cote: { o: [17, 0, 3], c: [0, 5, 0] },
  arriere: { o: [-12, 0, -14], c: [0, 5, 0] },
  haut: { o: [16, 20, 22], c: [0, 5, 0] }
};
(async () => {
  const pre = process.argv[2] || 'shots3d/elem-',
    niv = +process.argv[3] || 6,
    vues = (process.argv[4] || 'dehors,loin,porte,interieur,autel').split(','),
    ma = {};
  for (const q of (process.argv[5] || 'eau:10,feu:6,bois:3,vent:8,terre:1,elec:0').split(',')) {
    const [k, n] = q.split(':');
    ma[k] = +n;
  }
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
  await p.waitForTimeout(2000);
  const info = await p.evaluate(
    ([niv, ma]) => {
      const g = __g();
      g.vilDemo();
      g.save.elAll = 0;
      for (const e of g.HEROS) g.save.ma[e] = ma[e] || 0;
      const B = g.save.vil.find(B => B.t === 'elem'),
        H = g.save.vil.find(B => B.t === 'hall');
      H.l = Math.max(H.l || 1, niv);
      g.vilRe(H);
      B.l = niv;
      g.vilRe(B);
      g.lobSync();
      const v = g.vilV.get(B.id);
      g.elemExpo(v.userData.elem);
      let me = 0;
      v.traverse(o => {
        if (o.isMesh || o.isSprite) me++;
      });
      const pr = v.userData.m.userData.prep;
      return {
        tris: pr.tris,
        autels: v.userData.elem.m.userData.prep.tris,
        ch: pr.parts.map(q => q.name + ':' + Object.keys(q.gs).join('')).join(','),
        objets: me,
        cols: v.userData.cols.length
      };
    },
    [niv, ma]
  );
  console.log('Hall des éléments niveau', niv, '·', JSON.stringify(info));
  await p.addStyleTag({ content: '#toast,#gBub{display:none!important}' });
  for (const n of vues) {
    const V = VUES[n];
    if (!V) continue;
    await p.evaluate(V => {
      const g = __g(),
        L = g.LB,
        B = g.save.vil.find(B => B.t === 'elem'),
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
