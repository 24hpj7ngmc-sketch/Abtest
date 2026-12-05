// Les quatre bâtiments « autres » du chantier géants (Taverne, Musée, Marchand, Mine d'étoiles) à chacun de leurs six niveaux : le rayon de la recette = RADS du socle,
// les champs que le jeu lit existent (pieces, articles, defis, records, voir, trophees, wagon, plaque, filon, npc…), et on marche : de la porte jusqu'à chaque endroit d'où l'on regarde
// quelque chose, et jusqu'à la terrasse (le sommet) par l'escalier — avec les vraies règles du jeu (cercles à étage de lobCercles, walkAt). Recherche en largeur sur une grille de 0,6 m.
//   usage : ./mktest.sh puis node tests/runautres.js (≈ 1 min)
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
  const p = await ctx.newPage();
  p.on('pageerror', e =>
    errs.push(
      'ERREUR ' + e.message.slice(0, 240) + ' ' + (e.stack || '').split('\n').slice(1, 3).join('|').slice(0, 200)
    )
  );
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.addInitScript(() => {
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    window.__noguide = true;
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(900);
  await p.evaluate(() => __g().vilDemo()); // un relief plat
  const TOUS = (process.argv[2] || 'taverne,musee,marchand,mine').split(',');
  for (const t of TOUS)
    for (let L = 1; L <= 6; L++) {
      const r = await p.evaluate(
        ([t, L]) => {
          const g = __g();
          g.save.dev = true;
          g.vilClear();
          for (const B of g.save.vil.slice()) g.vilDel(B);
          const B = g.vilPlace(t, 0, 70, 0);
          if (!B) return { err: 'pose refusée : ' + g.vilWhy(t, 0, 70) };
          B.l = L;
          g.vilRe(B);
          g.vilGround();
          const v = g.vilV.get(B.id),
            U = v.userData,
            pr = U.m.userData.prep;
          const out = { rad: pr.rad, rads: g.RADS[t](L), lvl: g.lvOf(B) };
          out.champs = {
            pieces: (U.pieces || []).length,
            articles: (U.articles || []).length,
            defis: !!pr.defis,
            records: !!pr.records,
            voir: (U.voir || []).length,
            mineV: (U.mineV || []).length,
            trophees: !!pr.trophees,
            wagon: !!pr.wagon,
            plaque: !!pr.plaque,
            filon: !!pr.filon,
            npc: !!pr.npc,
            cols: (U.cols || []).length,
            marche: (U.marche || []).length
          };
          // les endroits à rejoindre (repère du bâtiment)
          const A = [];
          for (const P of U.pieces || []) for (const q of P.a) A.push(['piece ' + P.k, q]);
          for (const P of U.articles || []) for (const q of P.a) A.push(['article ' + P.k, q]);
          for (const V of U.voir || []) A.push(['voir ' + V.k + (V.i === undefined ? '' : V.i), V.a]);
          for (const V of U.mineV || []) for (const q of V.a) A.push(['mine ' + V.k, q]);
          const cos = Math.cos(B.r),
            sin = Math.sin(B.r),
            toW = (x, z) => [B.x + x * cos + z * sin, B.z - x * sin + z * cos],
            toL = (x, z) => {
              const dx = x - B.x,
                dz = z - B.z;
              return [dx * cos - dz * sin, dx * sin + dz * cos];
            };
          const R = pr.rad + 14,
            S = 0.6,
            N = Math.ceil((2 * R) / S),
            cer = g.lobCercles(true).filter(o => Math.hypot(o[0] - B.x, o[1] - B.z) < R + 40);
          const hit = (x, z, ox, oz, y) => {
            for (const o of cer)
              if (
                Math.hypot(x - o[0], z - o[1]) < o[2] &&
                Math.hypot(ox - o[0], oz - o[1]) >= o[2] &&
                !(o.length === 4 && Math.abs(y - o[3]) > 3) &&
                !(o.length > 4 && !(y < o[4] && y + 1.8 > o[3]))
              )
                return true;
            return false;
          };
          const sp = U.porte,
            st = toW(sp[0], sp[1]);
          const key = (x, z, y) => Math.round((x + R) / S) + ',' + Math.round((z + R) / S) + ',' + Math.floor(y);
          const seen = new Map(),
            Q = [];
          const y0 = g.walkAt(st[0], st[1], 1e9);
          Q.push([st[0], st[1], y0]);
          seen.set(key(st[0] - B.x, st[1] - B.z, y0), 1);
          let maxY = y0;
          const pts = [[st[0], st[1], y0]];
          for (let h = 0; h < Q.length && Q.length < 400000; h++) {
            const [x, z, y] = Q[h];
            for (const [dx, dz] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
              [1, 1],
              [1, -1],
              [-1, 1],
              [-1, -1]
            ]) {
              const nx = x + dx * S,
                nz = z + dz * S;
              if (Math.hypot(nx - B.x, nz - B.z) > R) continue;
              if (hit(nx, nz, x, z, y)) continue;
              const ny = g.walkAt(nx, nz, y);
              if (ny - y > 1.0) continue;
              const k = key(nx - B.x, nz - B.z, ny);
              if (seen.has(k)) continue;
              seen.set(k, 1);
              Q.push([nx, nz, ny]);
              if (ny > maxY) maxY = ny;
            }
          }
          // la terrasse : la hauteur la plus grande des rectangles de marche (moins le bord)
          let hm = 0;
          for (const q of U.marche || []) hm = Math.max(hm, q[4], q[5]);
          out.haut = +(maxY - B.y).toFixed(2);
          out.hm = +hm.toFixed(2);
          out.cases = Q.length;
          // chaque endroit : une case atteinte à moins de 0,9 m, à hauteur de sol (pas sur la terrasse)
          const loin = [];
          for (const [nom, q] of A) {
            const w = toW(q[0], q[1]);
            let best = 1e9;
            for (const c of Q)
              if (c[2] - B.y < hm - 2 || hm < 4) best = Math.min(best, Math.hypot(c[0] - w[0], c[1] - w[1]));
            if (best > 0.9) loin.push(nom + ' ' + best.toFixed(1));
          }
          out.loin = loin;
          out.nA = A.length;
          return out;
        },
        [t, L]
      );
      const et = t + ' niveau ' + L;
      if (r.err) {
        ok(et + ' : posé', false, r.err);
        continue;
      }
      ok(et + ' : rad de la recette = RADS du socle', Math.abs(r.rad - r.rads) < 0.01, [r.rad, r.rads]);
      const c = r.champs,
        att = {
          taverne: c.defis && c.records && c.voir === 4 && c.trophees,
          musee: c.pieces === 15,
          marchand: c.articles === 7 && c.npc,
          mine: c.wagon && c.plaque && c.filon && c.mineV === 2
        }[t];
      ok(
        et + ' : les champs que le jeu lit existent, ' + c.cols + ' cercles, ' + c.marche + ' sols',
        !!att && c.cols > 30 && c.marche >= 4,
        c
      );
      ok(
        et + ' : de la porte, on rejoint les ' + r.nA + ' endroits où l’on regarde quelque chose',
        r.loin.length === 0,
        r.loin
      );
      ok(
        et + ' : on monte par l’escalier jusqu’à la terrasse (' + r.haut + ' m sur ' + r.hm + ')',
        r.haut >= r.hm - 0.6 && r.hm > 4,
        r
      );
    }
  ok('aucune erreur de page', errs.length === 0, errs.slice(0, 5));
  console.log(bad ? bad + ' RATÉ sur ' + n : 'tout est bon (' + n + ')');
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
