// captures des bâtiments « autres » (géants) : un seul bâtiment par image, à hauteur d'homme (la caméra du joueur, 1,7 m).
//   usage : ./mktest.sh puis node tests/shotautres.js <taverne|musee|marchand|mine> [niveau=6] [distance=] [tangage=0.2] [sortie=shots/geants-<bâtiment>.png] [dedans=x,z] [lat=0]
//   dedans=x,z : le joueur à ce point du repère du bâtiment (intérieur), tourné vers le fond
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [t, L = '6', dist = '', tang = '0.2', out, dedans, lat = '0'] = process.argv.slice(2);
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
    window.__nohv = true;
    window.__noguide = true;
    window.__nodemo = true;
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(2500);
  await p.evaluate(
    ([t, L, dist, tang, dedans, lat]) => {
      const g = __g();
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      g.save.dev = true;
      g.vilDemo();
      for (const B of g.save.vil.slice()) g.vilDel(B);
      const B = g.vilPlace(t, 0, 95, Math.PI);
      B.l = +L;
      g.vilRe(B);
      const rad = g.rOf(B);
      const cos = Math.cos(B.r),
        sin = Math.sin(B.r),
        mon = (x, z) => [B.x + x * cos + z * sin, B.z - x * sin + z * cos];
      let a, yaw;
      if (dedans) {
        const [x, z] = dedans.split(',').map(Number);
        a = mon(x, z);
        yaw = B.r;
      } else {
        a = mon(+lat, +dist || rad * 1.5 + 10);
        yaw = B.r;
      }
      if (g.GUIDE.g) g.GUIDE.g.visible = false;
      clearInterval(window.__hold);
      window.__hold = setInterval(() => {
        g.LB.x = a[0];
        g.LB.z = a[1];
        g.LB.y = g.walkAt(a[0], a[1], B.y + 3.5);
        g.LB.vy = 0;
        g.LB.yaw = yaw;
        g.LB.pitch = +tang;
        if (g.GUIDE.g) g.GUIDE.g.visible = false;
      }, 8);
    },
    [t, L, dist, tang, dedans || '', lat]
  );
  await p.waitForTimeout(2500);
  await p.screenshot({ path: out || 'shots/geants-' + t + '.png' });
  await b.close();
})();
