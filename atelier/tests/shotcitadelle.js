// captures de la Citadelle des portails dans l'île (rendu : construit/test3d.html) : de face depuis le village, dans la cour, sur le chemin de ronde, d'en haut ; niveau d'évolution 1 puis 6.
//   usage : ./mktest.sh puis node tests/shotcitadelle.js [préfixe]   (défaut shots/cit-) ; ≈ 1 min
const { chromium } = require('playwright');
const path = require('path');
const pre = process.argv[2] || 'shots/cit-';
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save'))
      localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"last":"eau","gold":500}');
    window.__keep = true;
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__noabs = true;
    window.__nodragon = true;
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    const s = document.createElement('style');
    s.textContent = '.ath,#hud{display:none!important}';
    document.head.appendChild(s);
  });
  // la caméra : (x, z) où l'on est, (tx, tz) où l'on regarde, pitch, hauteur au-dessus du sol (y : on y reste)
  const vue = async (nom, x, z, tx, tz, pitch, y) => {
    await p.evaluate(
      ([x, z, yaw, pitch, y]) => {
        const g = __g(),
          L = g.LB;
        L.x = x;
        L.z = z;
        L.yaw = yaw;
        L.pitch = pitch;
        window.__hold && clearInterval(window.__hold);
        L.y = g.hAt(x, z) + y;
        L.vy = 0;
        window.__hold = setInterval(() => {
          L.x = x;
          L.z = z;
          L.y = g.hAt(x, z) + y;
          L.vy = 0;
        }, 8);
      },
      [x, z, Math.atan2(x - tx, z - tz), pitch || 0, y || 0]
    );
    await p.waitForTimeout(1500);
    await p.screenshot({ path: pre + nom + '.png' });
  };
  const serie = async n => {
    const c = await p.evaluate(() => {
      const C = __g().getCIT();
      return { x: C.x, z: C.z, r: C.r, Rout: C.P.Rout, Rin: C.P.Rin, H: C.P.H, e: __g().getCITE() };
    });
    const f = [Math.sin(c.r), Math.cos(c.r)]; // vers la porte
    const at = d => [c.x + f[0] * d, c.z + f[1] * d];
    let q = at(c.Rout + 45);
    await vue(n + '-village', q[0], q[1], c.x, c.z, 0.28, 2);
    // dans la cour, sur le côté, vers les portails du fond (la tour à droite)
    {
      const P = await p.evaluate(() => {
        const C = __g().getCIT();
        return { Rc: C.P.Rc };
      });
      const a = c.r + 1.25,
        d = Math.max(12.5, P.Rc - 4),
        cx = c.x + Math.sin(a) * d,
        cz = c.z + Math.cos(a) * d,
        b = c.r + Math.PI;
      await vue(n + '-cour', cx, cz, c.x + Math.sin(b) * P.Rc, c.z + Math.cos(b) * P.Rc, 0.12, 0);
    }
    // sur le chemin de ronde, à 60° de la porte, en regardant le long du rempart
    const a = c.r + 1.05,
      rr = (c.Rin + c.Rout) / 2 - 1.5,
      wx = c.x + Math.sin(a) * rr,
      wz = c.z + Math.cos(a) * rr,
      a2 = c.r + 1.6;
    await vue(n + '-remparts', wx, wz, c.x + Math.sin(a2) * rr, c.z + Math.cos(a2) * rr, 0.05, c.H);
    q = at(c.Rout + 30);
    await vue(n + '-haut', q[0], q[1], c.x, c.z, -0.55, 45);
    return c;
  };
  const c1 = await serie('niv1');
  // niveau 6 : l'île évolue, la Citadelle grandit vers l'arrière
  await p.evaluate(() => {
    const g = __g();
    g.save.evo = 6;
    g.ilCheck();
  });
  await p.waitForTimeout(1500);
  const c6 = await serie('niv6');
  console.log('niveau 1', JSON.stringify(c1), 'niveau 6', JSON.stringify(c6));
  console.log('erreurs', errs.length, errs.slice(0, 4).join(' | '));
  await b.close();
})();
