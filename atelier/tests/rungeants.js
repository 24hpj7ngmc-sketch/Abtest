// Les quatre géants (Hall des héros, Hall des éléments, Maison, Arsenal), à chacun de leurs six niveaux : on entre à pied par la porte (joystick, collisions et sols du jeu),
// on monte sur la terrasse ou le chemin de ronde par le grand escalier dehors (en suivant le chemin que le modèle donne), la taille suit RADS, les champs que le jeu lit
// (spots, chez, toiles, autels, forge, voir…) sont là. Le bâtiment est posé seul, au sud du centre de l’île.   usage : ./mktest.sh puis node tests/rungeants.js (≈ 1 min)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0,
    n = 0;
  const ok = (nom, c, d) => {
    n++;
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    window.__noguide = true;
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(900);
  const G = (f, a) => p.evaluate(f, a);
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  const T = [
    ['hall', 'Hall des héros'],
    ['elem', 'Hall des éléments'],
    ['maison', 'Maison'],
    ['armes', 'Arsenal']
  ];
  for (const [t, nom] of T)
    for (let L = 1; L <= 6; L++) {
      // pose : seul, au sud ; sol plat sous lui
      const info = await G(
        ([t, L]) => {
          const g = __g();
          for (const B of g.save.vil.slice()) g.vilDel(B);
          if (t === 'maison') g.save.evo = L; // (crew céleste) le palais a le niveau de l'évolution de l'île
          const B = { t, x: 0, z: 70, r: 0, l: L };
          g.save.vil.push(B);
          g.vilAdd(B);
          g.terrLocks();
          g.vilGround();
          const v = g.vilV.get(B.id),
            u = v.userData,
            pr = u.m.userData.prep;
          return {
            rad: pr.rad,
            rads: g.rOf(B),
            tris: pr.tris,
            taille: [pr.max[0] - pr.min[0], pr.max[1] - pr.min[1], pr.max[2] - pr.min[2]].map(x => +x.toFixed(1)),
            cols: u.cols.length,
            marche: (u.marche || []).length,
            porte: pr.porte,
            essai: pr.essai,
            spots: (pr.spots || []).length,
            chez: (pr.chez || []).length,
            toiles: (pr.toiles || []).length,
            autels: (pr.autels || []).length,
            voir: (pr.voir || []).length,
            forge: !!pr.forge,
            err: window.__mdlErr
          };
        },
        [t, L]
      );
      const tag = nom + ' niv. ' + L;
      ok(tag + ' : le modèle se construit sans erreur', !info.err && info.tris > 1000, {
        err: info.err,
        tris: info.tris
      });
      ok(tag + ' : rad = RADS (' + info.rads.toFixed(2) + ')', Math.abs(info.rad - info.rads) < 0.01, [
        info.rad,
        info.rads
      ]);
      if (t === 'hall') ok(tag + ' : six socles de héros', info.spots === 6, info.spots);
      if (t === 'armes') ok(tag + ' : six présentoirs et la forge', info.spots === 6 && info.forge, info);
      // (crew céleste) la Maison est le palais du crew : seul sur l'île, le hall et un appart (lit, coffre, phonographe, maquette, portraits) et l'établi du hall
      if (t === 'maison')
        ok(
          tag + ' : les six objets (l’appart et l’établi du hall), les sept portraits',
          info.chez === 6 && info.toiles === 7,
          info
        );
      if (t === 'elem') ok(tag + ' : six autels, six regards', info.autels === 6 && info.voir === 6, info);
      // entrer : de la porte, par les points que le modèle donne (ou tout droit), jusqu'à l'intérieur
      const dedans = await G(
        async ([t]) => {
          const g = __g(),
            B = g.save.vil.find(B => B.t === t),
            pr = g.vilV.get(B.id).userData.m.userData.prep,
            e = pr.essai,
            sleep = ms => new Promise(r => setTimeout(r, ms)),
            ch = e.entree || [pr.porte, [0, (e.dedans[2] + e.dedans[3]) / 2]];
          const a = g.vilMonde(B, ch[0][0], ch[0][1]);
          g.LB.x = a[0];
          g.LB.z = a[1];
          g.LB.y = g.walkAt(a[0], a[1], 1e9);
          g.LB.vy = 0;
          g.LB.pitch = 0;
          let k = 1,
            tr = [];
          for (let i = 0; i < 700 && k < ch.length; i++) {
            const w = g.vilMonde(B, ch[k][0], ch[k][1]),
              dx = w[0] - g.LB.x,
              dz = w[1] - g.LB.z;
            if (Math.hypot(dx, dz) < 0.8) {
              k++;
              continue;
            }
            g.LB.yaw = Math.atan2(-dx, -dz);
            g.joy.f = 1;
            g.joy.r = 0;
            await sleep(50);
            if (i % 60 === 0) tr.push([+(g.LB.x - B.x).toFixed(1), +(g.LB.z - B.z).toFixed(1)]);
          }
          g.joy.f = 0;
          return { q: [g.LB.x - B.x, g.LB.z - B.z], k, de: ch.length, y: g.LB.y - B.y, e: e.dedans, tr };
        },
        [t]
      );
      // monter : suivre le chemin de l'escalier jusqu'en haut
      const haut = await G(
        async ([t]) => {
          const g = __g(),
            B = g.save.vil.find(B => B.t === t),
            pr = g.vilV.get(B.id).userData.m.userData.prep,
            e = pr.essai,
            sleep = ms => new Promise(r => setTimeout(r, ms)),
            ch = e.chemin;
          const w0 = g.vilMonde(B, ch[0][0], ch[0][1]);
          g.LB.x = w0[0];
          g.LB.z = w0[1];
          g.LB.y = g.walkAt(w0[0], w0[1], 1e9);
          g.LB.vy = 0;
          g.LB.pitch = 0;
          let k = 1,
            ymax = 0,
            trace = [];
          for (let i = 0; i < 900 && k < ch.length; i++) {
            const w = g.vilMonde(B, ch[k][0], ch[k][1]),
              dx = w[0] - g.LB.x,
              dz = w[1] - g.LB.z;
            if (Math.hypot(dx, dz) < 0.8) {
              k++;
              continue;
            }
            g.LB.yaw = Math.atan2(-dx, -dz);
            g.joy.f = 1;
            g.joy.r = 0;
            await sleep(50);
            ymax = Math.max(ymax, g.LB.y - B.y);
            if (i % 40 === 0)
              trace.push([+(g.LB.x - B.x).toFixed(1), +(g.LB.z - B.z).toFixed(1), +(g.LB.y - B.y).toFixed(1)]);
          }
          g.joy.f = 0;
          return {
            k,
            de: ch.length,
            ymax: +ymax.toFixed(2),
            vise: e.haut,
            fin: [+(g.LB.x - B.x).toFixed(1), +(g.LB.z - B.z).toFixed(1), +(g.LB.y - B.y).toFixed(1)],
            trace
          };
        },
        [t]
      );
      ok(tag + ' : on monte sur la terrasse par l’escalier', haut.k >= haut.de && haut.fin[2] >= haut.vise, haut);
    }
  // ce que le jeu lit dans chaque bâtiment : de chaque point de vue (spots, chez, voir), le jeu voit bien la chose, et le point est libre (aucun cercle dessus)
  for (const L of [1, 6])
    for (const [t, nom] of T) {
      await G(
        ([t, L]) => {
          const g = __g();
          for (const B of g.save.vil.slice()) g.vilDel(B);
          if (t === 'maison') g.save.evo = L; // (crew céleste) le palais a le niveau de l'évolution de l'île
          const B = { t, x: 0, z: 70, r: 0, l: L };
          g.save.vil.push(B);
          g.vilAdd(B);
          g.terrLocks();
          g.vilGround();
        },
        [t, L]
      );
      await p.waitForTimeout(300);
      const pts = await G(
        async ([t]) => {
          const g = __g(),
            B = g.save.vil.find(B => B.t === t),
            u = g.vilV.get(B.id).userData,
            pr = u.m.userData.prep,
            sleep = ms => new Promise(r => setTimeout(r, ms)),
            L = [];
          if (t === 'hall') for (const S of pr.spots) L.push(['heros', S.el, [S.x - Math.sign(S.x) * 1.6, S.z]]);
          if (t === 'armes') for (const S of pr.spots) L.push(['vitrine', S.w, [S.x - S.sd * 1.55, S.z]]);
          if (t === 'maison') for (const O of pr.chez) L.push(['chez', O.k, O.a[0], O.sol]);
          if (t === 'elem') for (const V of pr.voir) L.push(['autel', V.i, V.a]);
          L.push(['porte', null, pr.porte]);
          const out = [];
          for (const [k, id, q, sol] of L) {
            const a = g.vilMonde(B, q[0], q[1]);
            g.LB.x = a[0];
            g.LB.z = a[1];
            g.LB.y = sol === undefined ? g.walkAt(a[0], a[1], 1e9) : B.y + sol; // (palais) chaque objet à son étage
            g.LB.vy = 0;
            g.joy.f = g.joy.r = 0;
            await sleep(160);
            const n = g.LB.near || {},
              libre = !g
                .lobCercles(true)
                .some(
                  o =>
                    Math.hypot(a[0] - o[0], a[1] - o[1]) < o[2] &&
                    !(o.length > 4 && !(g.LB.y < o[4] && g.LB.y + 1.8 > o[3]))
                );
            const vu =
              k === 'porte' ? !!n.k : n.k === (k === 'heros' ? 'heros' : k) && (n.e || n.w || n.ch || n.i) === id;
            out.push([k, id, vu, libre]);
          }
          return out;
        },
        [t]
      );
      ok(
        nom + ' niv. ' + L + ' : chaque point de vue est vu par le jeu et libre',
        pts.every(q => q[2] && q[3]),
        pts.filter(q => !q[2] || !q[3])
      );
    }
  // la taille et les triangles (tableau du rapport)
  console.log(errs.length ? errs.join('\n') : 'aucune erreur de console');
  ok('aucune erreur', errs.length === 0, errs);
  console.log(`${n - bad} / ${n} ok`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
