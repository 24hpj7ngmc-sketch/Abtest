// test « géants, autres 2 » : la Mairie, le Camp et le Sanctuaire célestes, à chacun de leurs 5 niveaux.
// Pour chacun : le rayon du modèle = RADS du socle ; ce que l'ancien modèle rendait au jeu est là (porte, lab, voir, troupes, lueur) ;
// on marche de la porte jusqu'au milieu de l'intérieur (ou devant l'autel), puis on monte sur la terrasse / le chemin de ronde par l'escalier dehors,
// avec les vraies collisions du jeu (lobCercles : cercles à hauteur, walkAt : sols) rejouées comme dans la boucle (essai complet, puis glissement en x, puis en z).
// Les marches ne doivent pas arrêter (un mur du rez-de-chaussée ne barre pas la terrasse) ; l'Action devant le coffre ouvre le coffre du jour ; devant la table du conseil, la Mairie ; devant l'estrade, le Camp.
//   usage : ./mktest.sh puis node tests/rungautres2.js (≈ 30 s) ; SHOT=1 : les captures shots/geants-*.png (la Mairie, le Camp, le Sanctuaire au niveau 5, à hauteur d'homme)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"elAll":1}');
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    window.__noguide = true;
  });
  await p.goto('file://' + path.resolve(process.env.SHOT ? 'construit/test3d.html' : 'construit/test.html'));
  await p.waitForTimeout(800);
  const G = (f, a) => p.evaluate(f, a),
    ok = (n, c, d) => {
      if (!c) bad++;
      console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
    };
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  // pose le bâtiment t au niveau L, seul, à (0, 0) ; rend ce que le modèle donne
  const poser = (t, L) =>
    G(
      ([t, L]) => {
        const g = __g();
        g.save.dev = true;
        for (const B of g.save.vil.slice()) g.vilDel(B);
        g.TH.fill(0); // le sol à plat, comme vilDemo
        g.terraPlan();
        g.terrDraw();
        g.HTT.fill(0); // (le cœur plat du village : pas de relief autour du bâtiment)
        const B = { t, x: 0, z: 0, r: 0, l: L };
        g.save.vil.push(B);
        g.vilAdd(B);
        g.vilGround();
        const u = g.vilV.get(B.id).userData,
          pr = u.m.userData.prep;
        return {
          rad: pr.rad,
          rOf: g.rOf(B),
          RADS: g.RADS[t](L),
          porte: pr.porte,
          lab: pr.lab,
          voir: pr.voir,
          troupes: pr.troupes && pr.troupes.length,
          lueur: pr.lueur,
          ncol: pr.col.length,
          nmar: pr.marche.length,
          cols: u.cols.length,
          y: B.y
        };
      },
      [t, L]
    );
  // marche (comme la boucle du lobby) d'un point à un autre du repère du bâtiment : { fin: [x, z, y relatif], coince }
  const aller = (route, t) =>
    G(
      ([route, t]) => {
        const g = __g(),
          B = g.save.vil.find(B => B.t === t),
          cer = g.lobCercles(),
          Lb = { x: 0, z: 0, y: 0 };
        const hit = (x, z) => {
          for (const o of cer)
            if (
              Math.hypot(x - o[0], z - o[1]) < o[2] &&
              Math.hypot(Lb.x - o[0], Lb.z - o[1]) >= o[2] &&
              !(o.length > 4 && !(Lb.y < o[4] && Lb.y + 1.8 > o[3]))
            )
              return true;
          return false;
        };
        const a0 = g.vilMonde(B, route[0][0], route[0][1]);
        Lb.x = a0[0];
        Lb.z = a0[1];
        Lb.y = g.walkAt(Lb.x, Lb.z, 1e9);
        const rep = [];
        for (const w of route.slice(1)) {
          const T = g.vilMonde(B, w[0], w[1]);
          let n = 0;
          while (Math.hypot(T[0] - Lb.x, T[1] - Lb.z) > 0.4 && n++ < 600) {
            const d = Math.hypot(T[0] - Lb.x, T[1] - Lb.z),
              mx = ((T[0] - Lb.x) / d) * Math.min(0.3, d),
              mz = ((T[1] - Lb.z) / d) * Math.min(0.3, d);
            if (!hit(Lb.x + mx, Lb.z + mz)) {
              Lb.x += mx;
              Lb.z += mz;
            } else if (!hit(Lb.x + mx, Lb.z)) Lb.x += mx;
            else if (!hit(Lb.x, Lb.z + mz)) Lb.z += mz;
            Lb.y = g.walkAt(Lb.x, Lb.z, Lb.y);
          }
          rep.push({ w, ok: n < 600, y: +(Lb.y - B.y).toFixed(2) });
        }
        return rep;
      },
      [route, t]
    );
  const routeOk = (nom, rep, ys) => {
    const bien = rep.every((r, i) => r.ok && (ys[i] === undefined || Math.abs(r.y - ys[i]) < 0.6));
    ok(nom, bien, rep);
  };

  for (let L = 1; L <= 5; L++) {
    // ---- la Mairie
    {
      const r = await poser('mairie', L),
        g = 1 + 0.125 * (L - 1),
        F = 1 + 0.6 * g,
        X = 11.5 * g,
        ZB = -8 * g,
        ZF = 5 * g,
        T = F + 9 * g + 0.9,
        ZP = ZF + 3 + 2 * g,
        z1 = ZB + 1.5,
        z0 = Math.min(ZP, ZB + 1.5 + (T - F) * 1.45);
      ok(
        'Mairie niv. ' +
          L +
          ' : rad = RADS (' +
          r.rad.toFixed(2) +
          ') et ce que le jeu lit y est (porte, lab, voir, col, marche)',
        Math.abs(r.rad - r.RADS) < 1e-6 &&
          r.rOf === r.RADS &&
          r.porte &&
          r.lab &&
          r.voir &&
          r.voir.length === 1 &&
          r.ncol > 40 &&
          r.nmar >= 8 &&
          r.cols === r.ncol,
        r
      );
      routeOk(
        'Mairie niv. ' +
          L +
          ' : de la route au pied du perron, en haut du perron, par la porte, au pied de la table du conseil',
        await aller(
          [
            [0, ZP + 12],
            [0, ZP + 6],
            [0, ZP + 1],
            [0, ZF + 1],
            [0, 0],
            [0, -3 * g + 2.2]
          ],
          'mairie'
        ),
        [undefined, F, F, F + 0.12, F + 0.12]
      );
      routeOk(
        'Mairie niv. ' + L + " : l'escalier du côté −X, le pont, la terrasse, jusqu'au milieu du toit",
        await aller(
          [
            [0, ZP + 1],
            [-X - 2.3, ZP + 1],
            [-X - 2.3, z0 - 1],
            [-X - 2.3, z1 - 1.1],
            [-X - 0.7, z1 - 1.1],
            [-X + 3, ZB + 3],
            [0, ZF - 3]
          ],
          'mairie'
        ),
        [F, undefined, T, T, T, T]
      );
      // dedans, pas de mur au milieu de la salle : on traverse de la porte au fond de gauche à droite
      routeOk(
        'Mairie niv. ' + L + " : la salle se traverse (devant la table, d'un mur à l'autre)",
        await aller(
          [
            [0, ZF + 1],
            [0, ZF - 1.6],
            [-X + 2, ZF - 1.6],
            [X - 2, ZF - 1.6]
          ],
          'mairie'
        ),
        [F, F + 0.12, F + 0.12, F + 0.12]
      );
    }
    // ---- le Camp
    {
      const r = await poser('camp', L),
        g = 1 + 0.125 * (L - 1),
        sg = Math.sqrt(g),
        F = 1.0,
        RA = 15 * g,
        RO = RA + 1.1,
        HM = 5.6 * sg + (L >= 2 ? 4.4 * sg : 0),
        y1 = F + HM + 0.5,
        zs0 = HM * 0.7,
        zs1 = -HM * 0.7,
        a = 2.2,
        xr = Math.sqrt((RA + 0.6) ** 2 - (zs1 - 1.1) ** 2);
      ok(
        'Camp niv. ' +
          L +
          ' : rad = RADS (' +
          r.rad.toFixed(2) +
          ') ; porte, lab, voir, ' +
          (2 + L) +
          ' troupes à placer (7 places)',
        Math.abs(r.rad - r.RADS) < 1e-6 &&
          r.rOf === r.RADS &&
          r.porte &&
          r.lab &&
          r.voir &&
          r.troupes === 7 &&
          r.cols === r.ncol,
        r
      );
      routeOk(
        'Camp niv. ' +
          L +
          " : de la route par le perron et la porte d'honneur, jusqu'à l'estrade, puis devant (l'estrade lève de 50 cm)",
        await aller(
          [
            [0, RA + 14],
            [0, RA + 6],
            [0, RA + 1],
            [0, 6],
            [0, 1],
            [0, 1 + 4.6 * g + 0.9]
          ],
          'camp'
        ),
        [undefined, F, F + 0.1, F + 0.5, F + 0.1]
      );
      routeOk(
        'Camp niv. ' + L + " : dehors, l'escalier du côté +X, le pont, puis le chemin de ronde sur les arcades",
        await aller(
          [
            [0, RA + 14],
            [RO + 2.3, RA + 5],
            [RO + 2.0, zs0 + 1],
            [RO + 2.0, zs1 - 1.1],
            [RO + 0.15, zs1 - 1.1],
            [xr - 0.1, zs1 - 1.1],
            ...[125, 140, 150].map(d => [
              Math.sin((d * Math.PI) / 180) * (RA + 0.6),
              Math.cos((d * Math.PI) / 180) * (RA + 0.6)
            ])
          ],
          'camp'
        ),
        [undefined, F, y1, y1, y1, y1, y1, y1]
      );
      // les mannequins (niveau 1 : un râtelier de quatre) : la place des troupes est libre (on peut s'y tenir)
      const libre = await G(() => {
        const g = __g(),
          B = g.save.vil.find(B => B.t === 'camp'),
          pr = g.vilV.get(B.id).userData.m.userData.prep,
          cer = g.lobCercles();
        return pr.troupes.map(q => {
          const w = g.vilMonde(B, q[0], q[1]);
          return cer.some(
            o =>
              Math.hypot(w[0] - o[0], w[1] - o[1]) < o[2] &&
              !(o.length > 4 && !(B.y + 0.1 < o[4] && B.y + 0.1 + 1.8 > o[3]))
          );
        });
      });
      ok(
        'Camp niv. ' + L + ' : aucune place de troupe dans un obstacle',
        libre.every(v => !v),
        libre
      );
    }
    // ---- le Sanctuaire
    {
      const r = await poser('sanct', L),
        g = 1.45 * (1 + 0.125 * (L - 1)),
        Fg = 4.2 * g,
        R = 12 * g,
        nP = Math.ceil(Fg / 0.35),
        zb = R + 0.755 + 0.75 * nP;
      ok(
        'Sanctuaire niv. ' + L + ' : rad = RADS (' + r.rad.toFixed(2) + ') ; porte, lab, voir, lueur [x, y, z, taille]',
        Math.abs(r.rad - r.RADS) < 1e-6 &&
          r.rOf === r.RADS &&
          r.porte &&
          r.lab &&
          r.voir &&
          r.lueur &&
          r.lueur.length === 4 &&
          r.cols === r.ncol,
        r
      );
      routeOk(
        'Sanctuaire niv. ' +
          L +
          ' : de la route, le grand escalier (' +
          nP +
          " marches), le haut du socle, devant l'autel",
        await aller(
          [
            [0, zb + 6],
            [0, zb + 1],
            [0, R + 1],
            [0, R - 3],
            [0, 6 * g],
            [0, 2.9 * g + 1.8],
            [-3 * g, 2.9 * g + 1.8],
            [3 * g, 2.9 * g + 1.8]
          ],
          'sanct'
        ),
        [0, Fg, Fg, Fg, Fg, Fg, Fg]
      );
    }
  }
  // l'Action devant le coffre, devant la table du conseil, devant l'estrade : la bonne page
  for (const [t, L, pt, k] of [
    ['sanct', 3, [0, 2.9 * 1.45 * 1.25 + 1.8], 'sanct'],
    ['mairie', 4, [0, -3 * 1.375 + 2.2], 'mairie'],
    ['camp', 2, [0, 1 + 4.6 * 1.125 + 0.9], 'camp']
  ]) {
    await poser(t, L);
    const q = await G(
      async ([t, pt]) => {
        const g = __g(),
          B = g.save.vil.find(B => B.t === t),
          w = g.vilMonde(B, pt[0], pt[1]);
        g.LB.on = true;
        g.LB.tool = 'main';
        g.LB.x = w[0];
        g.LB.z = w[1];
        g.LB.y = g.walkAt(w[0], w[1], 1e9);
        await new Promise(r => setTimeout(r, 400));
        return g.LB.near && g.LB.near.k;
      },
      [t, pt]
    );
    ok('Action dedans (' + t + ' niv. ' + L + ') : le jeu voit « ' + k + ' »', q === k, q);
  }
  // le coffre du jour : la lueur est posée sur le coffre (le halo est dans le bâtiment à l'endroit de `lueur`)
  {
    await poser('sanct', 5);
    const q = await G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'sanct'),
        u = g.vilV.get(B.id).userData;
      return {
        glow: !!(u.sanct && u.sanct.glow),
        k: u.sanct && u.sanct.k,
        pos: u.sanct && u.sanct.glow.position.toArray().map(v => +v.toFixed(1))
      };
    });
    ok(
      "Sanctuaire : le halo du coffre prêt est posé au-dessus de l'autel (taille suivant le coffre)",
      q.glow && q.k > 2 && q.pos[1] > 10,
      q
    );
  }
  // les captures (SHOT=1, page 3D) : un seul bâtiment par image, au niveau 5, la caméra du joueur à 1,7 m, de la route devant la porte
  if (process.env.SHOT) {
    const vues = { mairie: [0, 64, 0, 14, 0.35], camp: [0, 62, 0, 4, 0.25], sanct: [0, 78, 0, 14, 0.35] };
    for (const t of ['mairie', 'camp', 'sanct']) {
      await poser(t, 5);
      const v = vues[t];
      await G(
        ([t, v]) => {
          const g = __g(),
            B = g.save.vil.find(B => B.t === t);
          g.LB.on = true;
          g.LB.tool = 'main';
          g.LB.x = v[0];
          g.LB.z = v[1];
          g.LB.y = g.walkAt(v[0], v[1], 1e9);
          g.LB.yaw = Math.atan2(v[0] - v[2], v[1] - v[3]);
          g.LB.pitch = v[4];
          clearInterval(window.__hold);
          window.__hold = setInterval(() => {
            g.LB.x = v[0];
            g.LB.z = v[1];
            g.LB.y = g.walkAt(v[0], v[1], 1e9);
            g.LB.yaw = Math.atan2(v[0] - v[2], v[1] - v[3]);
            g.LB.pitch = v[4];
          }, 8);
        },
        [t, v]
      );
      await p.waitForTimeout(2500);
      await p.screenshot({ path: 'shots/geants-' + t + '.png' });
    }
  }
  // les triangles et la taille de chaque niveau (la préparation du modèle)
  const tri = await G(() => {
    const g = __g(),
      o = {};
    for (const t of ['mairie', 'camp', 'sanct']) {
      o[t] = [];
      for (let L = 1; L <= 5; L++) {
        for (const B of g.save.vil.slice()) g.vilDel(B);
        const B = { t, x: 0, z: 0, r: 0, l: L };
        g.save.vil.push(B);
        const m = g.vilAdd(B).userData.m;
        let n = 0;
        m.traverse(q => {
          if (q.geometry && q.geometry.index) n += q.geometry.index.count / 3;
          else if (q.geometry && q.geometry.attributes && q.geometry.attributes.position)
            n += q.geometry.attributes.position.count / 3;
        });
        o[t].push(Math.round(n));
      }
    }
    return o;
  });
  console.log('triangles (vue du jeu, par niveau) : ' + JSON.stringify(tri));
  console.log('ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
