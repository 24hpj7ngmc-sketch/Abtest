// Captures des quatre géants, à hauteur d'homme (la caméra du joueur), un seul bâtiment par image, rendues par le moteur d'aperçu local.
//   usage : ./mktest.sh puis node tests/shotgeants.js   → shots/geants-hall-n1.png, -n3, -n6 (le Hall des héros du même endroit : devant la porte de la Citadelle, regard vers lui),
//   geants-hall-dedans.png (la nef et ses six héros), geants-terrasse.png (la terrasse de la Maison), geants-elem.png, geants-maison.png, geants-armes.png (au niveau 6)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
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
  });
  const p = await ctx.newPage(),
    errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    const g = __g();
    // pose seule : le bâtiment t au niveau L en (x, z), tourné de r
    window.__pose = (t, L, x, z, r) => {
      for (const B of g.save.vil.slice()) g.vilDel(B);
      const B = { t, x, z, r, l: L };
      g.save.vil.push(B);
      g.vilAdd(B);
      g.terrLocks();
      g.vilGround();
      return B;
    };
    // le joueur en (x, z) du repère du bâtiment (ou du monde si B absent), regard yaw, pitch ; tenu à chaque image
    window.__vue = (x, z, yaw, pitch) => {
      clearInterval(window.__hold);
      const f = () => {
        g.LB.x = x;
        g.LB.z = z;
        g.LB.y = g.walkAt(x, z, 1e9);
        g.LB.vy = 0;
        g.LB.yaw = yaw;
        g.LB.pitch = pitch;
        if (g.GUIDE.g) g.GUIDE.g.visible = false;
      };
      f();
      window.__hold = setInterval(f, 8);
    };
  });
  const photo = async nom => {
    await p.waitForTimeout(2200);
    await p.evaluate(() => {
      document.querySelectorAll('.ath-alertes > div').forEach(d => d.remove());
      const c = document.getElementById('pastC');
      if (c) c.style.display = 'none';
    });
    await p.waitForTimeout(400);
    await p.screenshot({ path: 'shots/' + nom + '.png' });
  };
  // le Hall des héros du même endroit : devant la porte de la Citadelle (0, −44), regard vers lui (face à la Citadelle : tourné de π)
  for (const [L, pitch] of [
    [1, 0.12],
    [3, 0.3],
    [6, 0.42]
  ]) {
    await p.evaluate(
      ([L, pitch]) => {
        window.__pose('hall', L, 0, 15, Math.PI);
        window.__vue(0, -44, Math.PI, pitch);
      },
      [L, pitch]
    );
    await photo('geants-hall-n' + L);
  }
  // dedans : la nef et ses six héros (de la porte, vers le fond)
  await p.evaluate(() => {
    const g = __g(),
      B0 = window.__pose('hall', 6, 0, 0, Math.PI),
      B = window.__pose('hall', 6, 0, -24 + g.vilV.get(B0.id).userData.m.userData.prep.max[2], Math.PI),
      pr = g.vilV.get(B.id).userData.m.userData.prep,
      e = pr.essai,
      a = g.vilMonde(B, 0, e.dedans[3] - 1);
    window.__vue(a[0], a[1], Math.PI, 0.05);
  });
  await photo('geants-hall-dedans');
  // la terrasse de la Maison : au bout de l'escalier, regard vers le corps de logis
  await p.evaluate(() => {
    const B = window.__pose('maison', 6, 0, 70, 0),
      g = __g(),
      e = g.vilV.get(B.id).userData.m.userData.prep.essai,
      q = e.chemin[e.chemin.length - 1],
      a = g.vilMonde(B, q[0] + 5, q[1] + 10);
    window.__vue(a[0], a[1], Math.PI / 2 + 0.5, 0.05);
  });
  await photo('geants-terrasse');
  // les trois autres, au niveau 6, de face à 70 m... (la caméra du joueur, 1,70 m)
  for (const [t, d, pitch] of [
    ['elem', 60, 0.5],
    ['maison', 75, 0.4],
    ['armes', 70, 0.4]
  ]) {
    await p.evaluate(
      ([t, d, pitch]) => {
        window.__pose(t, 6, 0, 0, 0);
        window.__vue(0, d, 0, pitch);
      },
      [t, d, pitch]
    );
    await photo('geants-' + (t === 'armes' ? 'armes' : t));
  }
  console.log(errs.length ? errs : 'sans erreur');
  await b.close();
})();
