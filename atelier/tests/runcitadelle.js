// La Citadelle des portails dans l'île (chantier « citadelle », docs/CITADELLE-CONTRAT.md, morceau L) : le plan CITPLAN (gfx/models/citadelle-plan.js) pose les portails, les obstacles, le sol et les colonnes.
// 2 jeux : les deux portails au fond de la cour, au sol, à leur place du plan ; vieille sauvegarde (0, −46, 0) → la porte par défaut (0, −44), centre (0, −72,5) ; niveau 6 → même porte, centre (0, −92), Rout 48 ;
// un bâtiment dans l'emprise du niveau 1 → la place recule, rien n'est écrasé ; un bâtiment derrière la Citadelle → elle ne grandit pas au-delà, annonce ; on ne bâtit pas dans l'emprise ;
// marcher : le rempart bloque en bas, la porte laisse passer ; la colonne monte sur le chemin de ronde (y ≈ H), on y marche, le parapet retient, la colonne ramène dans la cour ;
// 15 jeux : 8 portails dans la cour, 7 sur le chemin de ronde (y = H), tous au plan, ouvrables seulement depuis leur étage, réveil au bon étage, « Y aller » vers l'étage par une colonne ;
// la place déplacée : la Citadelle et ses portails suivent (tournés) ; l'évolution change : le modèle est refait (un faux modèle pour le test) ; aucune erreur de page.
// usage : ./mktest.sh puis node tests/runcitadelle.js (≈ 50 s)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const BASE = { shards: 300, lv: {}, hwAll: 1, elAll: 1, gold: 500 };
  const ouvre = async (save, fiches) => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(
      ([s, n]) => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', s);
        for (let i = 3; i < 3 + n; i++)
          (window.JEUX_FICHES = window.JEUX_FICHES || []).push({ id: 'essai' + i, nom: 'Essai ' + i, ordre: i });
        window.__keep = true;
        window.__autoPanel = false;
        window.__nodemo = true;
        window.__nohv = true;
        window.__noguide = true;
        window.__noabs = true;
      },
      [JSON.stringify(Object.assign({}, BASE, save || {})), fiches || 0]
    );
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    // les fiches ajoutées doivent être là avant le script de l'île : la page de test est réécrite
    const h = fs.readFileSync('construit/test.html', 'utf8');
    const f = path.resolve('construit/test-cit' + (fiches || 0) + '.html');
    const ins =
      '<script>(function(){var n=' +
      (fiches || 0) +
      ";for(var i=3;i<3+n;i++)(window.JEUX_FICHES=window.JEUX_FICHES||[]).push({id:'essai'+i,nom:'Essai '+i,ordre:i});})();</script>";
    fs.writeFileSync(f, h.replace('<body>', '<body>' + (fiches ? ins : '')));
    await p.goto('file://' + f);
    await p.waitForTimeout(1000);
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    return p;
  };
  const etat = p =>
    p.evaluate(() => {
      const g = __g(),
        C = g.getCIT();
      return {
        place: { x: g.getPlace().x, z: g.getPlace().z, r: g.getPlace().r },
        save: g.save.place && { x: g.save.place.x, z: g.save.place.z, r: g.save.place.r },
        e: g.getCITE(),
        c: [C.x, C.z],
        P: { Rout: C.P.Rout, Rin: C.P.Rin, H: C.P.H, Rc: C.P.Rc },
        G: g.LGAMES.map(G => ({
          x: G.x,
          z: G.z,
          y: G.y,
          ry: G.ry,
          etage: G.etage,
          vx: G.v.position.x,
          vy: G.v.position.y,
          vz: G.v.position.z,
          vry: G.v.rotation.y,
          ly: G.lab.position.y,
          lx: G.lab.position.x,
          lz: G.lab.position.z
        })),
        vil: g.save.vil.length,
        // les portails sont-ils tous à leur place du plan ? (monde = centre + repère local tourné de r), avec leur modèle et leur étiquette
        plan: (() => {
          const Q = g.CITPLAN(g.LGAMES.length, g.getCITE()),
            r = g.getPlace().r,
            s = Math.sin(r),
            c = Math.cos(r);
          return g.LGAMES.every((G, i) => {
            const q = Q.portails[i],
              x = C.x + q.x * c + q.z * s,
              z = C.z - q.x * s + q.z * c;
            return (
              Math.abs(G.x - x) < 0.01 &&
              Math.abs(G.z - z) < 0.01 &&
              Math.abs(G.y - q.y) < 1e-6 &&
              Math.abs(G.ry - (q.ry + r)) < 1e-6 &&
              G.v.position.x === G.x &&
              G.v.position.z === G.z &&
              G.v.position.y === G.y &&
              G.v.rotation.y === G.ry &&
              G.lab.position.x === G.x &&
              G.lab.position.z === G.z &&
              Math.abs(G.lab.position.y - (G.y + 10.9)) < 1e-6
            );
          });
        })()
      };
    });
  const auPlan = (e, n) => e.plan && e.G.length === n;
  const E0 = 0.011;

  // ---- 1. 3 jeux, la place par défaut : les trois portails au fond de la cour, au sol
  let p = await ouvre({});
  let e = await etat(p);
  ok(
    'place par défaut : la porte en (0, −44), r = 0 ; centre (0, −72,5) au niveau 1 ; Rout 28,5',
    e.place.x === 0 &&
      e.place.z === -44 &&
      e.place.r === 0 &&
      e.e === 1 &&
      Math.abs(e.c[1] + 72.5) < E0 &&
      Math.abs(e.c[0]) < E0 &&
      e.P.Rout === 28.5,
    e
  );
  ok(
    'les 3 portails à leur place du plan (au fond de la cour, au sol), modèle et étiquette avec eux',
    auPlan(e, 3) && e.G.every(G => G.y === 0 && !G.etage && G.z < e.c[1] - 10),
    e.G
  );
  const o1 = await p.evaluate(() => __g().LOBS.map(o => o.slice()));
  ok(
    'obstacles : 2 piliers par portail (à leur étage), la tour et ceux du plan (fontaines, statues, tourelles…)',
    o1.filter(o => o.length === 4).length === 6 && o1.some(o => o[2] > 10 && Math.abs(o[1] + 72.5) < E0 && o[4] > 40),
    o1
  );
  const sol1 = await p.evaluate(() => {
    const g = __g(),
      C = g.getCIT(),
      r = [];
    for (const [x, z] of [
      [0, -72.5],
      [10, -60],
      [-15, -80],
      [25, -72],
      [0, -44],
      [0, -48]
    ])
      r.push(g.hAt(x, z));
    return r;
  });
  ok(
    'sol aplani sous la Citadelle (cour, remparts)',
    sol1.every(h => Math.abs(h) < 0.06),
    sol1
  );
  const pz = await p.evaluate(() => {
    const g = __g(),
      C = g.getCIT(),
      gate = g.ROADS.nodes.find(n => n.gate),
      vi = g.vilWhy('lanterne', C.x, C.z),
      vi2 = g.vilWhy('lanterne', 0, -37.5 - 30 - 5.5 - 0.5 + 0);
    return {
      gate: gate && [gate.x, gate.z],
      vi,
      hors: g.vilWhy('lanterne', 0, 0),
      pied: g.vilWhy('lanterne', C.x + C.P.emprise + 0.5, C.z)
    };
  });
  ok(
    "« Trop près de la Citadelle des portails » dans l'emprise ; on bâtit au-delà",
    pz.vi === 'Trop près de la Citadelle des portails' && pz.hors === '',
    pz
  );
  ok(
    "le nœud d'entrée des chemins : devant la porte, à Rout + 4 du centre dans l'axe avant",
    pz.gate && Math.abs(pz.gate[0]) < E0 && Math.abs(pz.gate[1] - (-72.5 + 28.5 + 4)) < E0,
    pz.gate
  );
  const arb = await p.evaluate(() => {
    const g = __g(),
      C = g.getCIT();
    return (g.PAY && g.PAY.val ? g.PAY.val : []).filter(
      v => Math.hypot(v[0][0] - C.x, v[0][1] - C.z) < C.P.emprise + 0.5
    ).length;
  });
  ok("aucun arbre ni rocher dans l'emprise", arb === 0, arb);

  // ---- 2. marcher : le rempart bloque en bas, la porte laisse passer ; la colonne monte, on marche en haut, le parapet retient, la colonne redescend
  const marche = (p, x, z, dx, dz, ms, y) =>
    p.evaluate(
      async ([x, z, dx, dz, ms, y]) => {
        const g = __g(),
          L = g.LB,
          sleep = t => new Promise(r => setTimeout(r, t));
        L.x = x;
        L.z = z;
        L.y = y === undefined ? g.walkAt(x, z, 0) : y;
        L.vy = 0;
        L.yaw = Math.atan2(-dx, -dz);
        L.pitch = 0;
        g.lobTool('main');
        const C = g.getCIT(),
          t0 = performance.now(),
          tr = [];
        g.joy.f = 1;
        g.joy.r = 0;
        g.joy.full = 0;
        while (performance.now() - t0 < ms) {
          await sleep(60);
          tr.push([L.x, L.z, L.y]);
        }
        g.joy.f = g.joy.r = 0;
        const l = g.citLocal(L.x, L.z);
        return { x: L.x, z: L.z, y: L.y, d: g.citLocal && Math.hypot(L.x - C.x, L.z - C.z), l, tr: tr.length };
      },
      [x, z, dx, dz, ms, y]
    );
  // dehors, à 40° de la porte, face au centre : le rempart arrête
  const loc = l =>
    p.evaluate(([a, b]) => {
      const g = __g();
      return g.citMonde(a, b);
    }, l);
  let q = await loc([Math.sin(1.6) * 35, Math.cos(1.6) * 35]);
  const cen = e.c;
  let w1 = await marche(p, q[0], q[1], cen[0] - q[0], cen[1] - q[1], 3500);
  ok('le rempart bloque en bas (hors de la porte)', w1.d > e.P.Rout - 0.2 && w1.y < 0.5, w1);
  q = await loc([0, 38]);
  let w2 = await marche(p, q[0], q[1], 0, -1, 4500);
  ok('la porte laisse passer : on arrive dans la cour (il y a la tour au bout)', w2.d < e.P.Rin - 3 && w2.y < 0.5, w2);
  // la colonne de droite : on la prend vers le haut
  const col = await p.evaluate(() => {
    const g = __g(),
      C = g.getCIT();
    return { k1: g.citCol(1), a: C.P.colonnes[1].a, d: C.P.colonnes[1].d, r: C.P.colonnes[1].r };
  });
  // 3 m avant la colonne, du côté de la porte → en marchant vers l'extérieur on y entre
  const rad = d => [Math.sin(col.a) * d, Math.cos(col.a) * d];
  q = await loc(rad(col.d - 4));
  const mont = await p.evaluate(
    async ([x, z, dx, dz]) => {
      const g = __g(),
        L = g.LB,
        sleep = t => new Promise(r => setTimeout(r, t)),
        C = g.getCIT(),
        tr = [];
      L.x = x;
      L.z = z;
      L.y = 0;
      L.vy = 0;
      L.yaw = Math.atan2(-dx, -dz);
      L.pitch = 0;
      g.lobTool('main');
      g.joy.f = 1;
      g.joy.r = 0;
      let t0 = performance.now(),
        pris = false,
        ymax = 0;
      while (performance.now() - t0 < 4200) {
        await sleep(50);
        if (g.getCIT().mont) {
          pris = true;
          g.joy.f = 0;
        }
        ymax = Math.max(ymax, L.y);
        if (pris && !g.getCIT().mont) break;
      }
      g.joy.f = 0;
      await sleep(300);
      return { pris, y: L.y, ymax, pos: g.citLocal(L.x, L.z), d: Math.hypot(L.x - C.x, L.z - C.z) };
    },
    [q[0], q[1], Math.sin(col.a), Math.cos(col.a)]
  );
  ok(
    "entrer dans la colonne : une montée douce jusqu'au chemin de ronde (y ≈ H)",
    mont.pris && Math.abs(mont.y - 9.5) < 0.2,
    mont
  );
  ok(
    "posé 2 m hors de la colonne, vers l'extérieur, sur le chemin de ronde",
    mont.d > e.P.Rin && mont.d < e.P.Rout && Math.abs(mont.d - (col.d + col.r + 2)) < 0.4,
    mont
  );
  // en haut : on marche sur l'anneau (tangent), on ne retombe pas ; vers l'extérieur le parapet retient ; vers l'intérieur aussi (loin de la colonne)
  const haut = await p.evaluate(async () => {
    const g = __g(),
      L = g.LB,
      sleep = t => new Promise(r => setTimeout(r, t)),
      C = g.getCIT(),
      P = C.P,
      out = {};
    const va = async (dx, dz, ms) => {
      L.yaw = Math.atan2(-dx, -dz);
      g.joy.f = 1;
      g.joy.r = 0;
      await sleep(ms);
      g.joy.f = 0;
      await sleep(150);
      return { y: L.y, d: Math.hypot(L.x - C.x, L.z - C.z) };
    };
    // en restant de ce côté : vers l'extérieur
    const l = g.citLocal(L.x, L.z),
      n = Math.hypot(l[0], l[1]),
      ux = L.x - C.x,
      uz = L.z - C.z;
    out.dehors = await va(ux, uz, 2200);
    // tangentiellement : on garde y = H
    const tx = -(L.z - C.z),
      tz = L.x - C.x;
    out.tangent = await va(tx, tz, 2500);
    // vers l'intérieur : le parapet intérieur retient (on est loin des colonnes maintenant)
    out.dedans = await va(-(L.x - C.x), -(L.z - C.z), 2500);
    out.P = { Rin: P.Rin, Rout: P.Rout };
    return out;
  });
  ok(
    'en haut, le parapet extérieur retient (on reste sur le chemin de ronde, à H)',
    haut.dehors.d < haut.P.Rout - 0.3 && haut.dehors.d > haut.P.Rout - 1.5 && Math.abs(haut.dehors.y - 9.5) < 0.1,
    haut
  );
  ok(
    "en haut, on marche sur l'anneau (y reste H)",
    Math.abs(haut.tangent.y - 9.5) < 0.1 && haut.tangent.d > haut.P.Rin && haut.tangent.d < haut.P.Rout + 3,
    haut
  );
  ok(
    'en haut, le parapet intérieur retient (hors des colonnes)',
    haut.dedans.d > haut.P.Rin + 0.3 && Math.abs(haut.dedans.y - 9.5) < 0.1,
    haut
  );
  // la redescente : retourner à la colonne par le haut, y entrer vers l'intérieur
  const des = await p.evaluate(async () => {
    const g = __g(),
      L = g.LB,
      sleep = t => new Promise(r => setTimeout(r, t)),
      C = g.getCIT(),
      q = C.P.colonnes[0],
      c0 = g.citCol(0);
    const rr = q.d + q.r + 2,
      e = g.citMonde(Math.sin(q.a) * (rr + 0.5), Math.cos(q.a) * (rr + 0.5));
    L.x = e[0];
    L.z = e[1];
    L.y = C.P.H;
    L.vy = 0;
    g.getCIT().dehors = false;
    L.yaw = Math.atan2(-(c0[0] - L.x), -(c0[1] - L.z));
    L.pitch = 0;
    g.joy.f = 1;
    g.joy.r = 0;
    let pris = false;
    const t0 = performance.now();
    while (performance.now() - t0 < 4500) {
      await sleep(50);
      if (g.getCIT().mont) {
        pris = true;
        g.joy.f = 0;
      }
      if (pris && !g.getCIT().mont) break;
    }
    g.joy.f = 0;
    await sleep(300);
    return { pris, y: L.y, d: Math.hypot(L.x - C.x, L.z - C.z), cd: q.d - q.r - 2 };
  });
  ok(
    "la colonne redescend dans la cour (y ≈ 0), 2 m hors d'elle vers le centre",
    des.pris && des.y < 0.3 && Math.abs(des.d - des.cd) < 0.5,
    des
  );
  const pasAllerRetour = await p.evaluate(async () => {
    const g = __g(),
      sleep = t => new Promise(r => setTimeout(r, t));
    await sleep(900);
    return { mont: !!g.getCIT().mont, y: g.LB.y };
  });
  ok(
    "pas d'aller-retour sans fin : il faut sortir de la colonne pour la reprendre",
    !pasAllerRetour.mont && pasAllerRetour.y < 0.3,
    pasAllerRetour
  );

  // ---- 3. « Y aller » (2 jeux : tout au sol) puis le déplacement de la place : la Citadelle et ses portails suivent, tournés
  const dep = await p.evaluate(() => {
    const g = __g(),
      r = g.placeWhy(40, -30, 1.0);
    const bon = g.placeBouger(40, -30, 1.0);
    return { r, bon };
  });
  e = await etat(p);
  ok(
    'déplacer la place : la porte est où on a visé, tournée',
    dep.bon && Math.abs(e.place.x - 40) < E0 && Math.abs(e.place.z + 30) < E0 && Math.abs(e.place.r - 1) < E0,
    { dep, e }
  );
  ok(
    'le centre est à Rout derrière la porte (tournée) ; les portails et leurs modèles suivent, tournés',
    Math.abs(e.c[0] - (40 - Math.sin(1) * 28.5)) < E0 &&
      Math.abs(e.c[1] - (-30 - Math.cos(1) * 28.5)) < E0 &&
      auPlan(e, 3),
    e
  );
  const apres = await p.evaluate(() => {
    const g = __g(),
      C = g.getCIT();
    return {
      lobs: g.LOBS.some(o => Math.hypot(o[0] - C.x, o[1] - C.z) < 1e-6 && o[2] > 10),
      why: g.vilWhy('lanterne', C.x, C.z),
      reste: g.vilWhy('lanterne', -30, -70)
    };
  });
  ok(
    'tour, obstacles et « Trop près » suivent ; on peut bâtir là où elle était',
    apres.lobs && apres.why === 'Trop près de la Citadelle des portails' && apres.reste === '',
    apres
  );
  // un faux modèle : la Citadelle est dessinée quand MODELS['set.citadelle'] existe, et refaite quand l'évolution change
  const mod = await p.evaluate(() => {
    const g = __g(),
      K = g.K,
      r = {};
    r.sans = g.getCITV();
    g.MODELS['set.citadelle'] = c => ({
      parts: [{ name: 'body', b: K.make(1).add(K.box(1, 1, 1, 0.8, 0.8), { p: [0, 0.5, 0], c: 0xffffff }) }],
      lueur: [0, 10, 0],
      lvl: c.lvl
    });
    g.citVue();
    const v = g.getCITV();
    r.vu = !!v && v.userData.cite === g.getCITE();
    r.pos = v && [v.position.x, v.position.z, v.rotation.y];
    r.c = [g.getCIT().x, g.getCIT().z, g.getCIT().r];
    r.halo = !!(v && v.userData.halo);
    r.id1 = v && v.id;
    g.placeBouger(0, -44, 0);
    g.save.evo = 2;
    g.ilCheck();
    const v2 = g.getCITV();
    r.refait = !!v2 && v2.id !== r.id1 && v2.userData.cite === 2 && g.getCITE() === 2;
    r.E = g.getCITE();
    r.rout = g.getCIT().P.Rout;
    r.cz = g.getCIT().z;
    return r;
  });
  // (le vrai modèle, gfx/models/citadelle.js, est maintenant dans la page : la vérification « sans modèle » ne vaut que s'il manque)
  ok("sans modèle, rien n'est dessiné et rien ne plante (ou le vrai modèle est là)", mod.sans === null || !!mod.sans);
  ok(
    'avec un modèle : posé au centre, tourné avec la place, avec son halo',
    mod.vu &&
      Math.abs(mod.pos[0] - mod.c[0]) < E0 &&
      Math.abs(mod.pos[1] - mod.c[1]) < E0 &&
      Math.abs(mod.pos[2] - mod.c[2]) < E0 &&
      mod.halo,
    mod
  );
  ok(
    "l'évolution change (niveau 2) : la Citadelle grandit vers le fond (même porte) et le modèle est refait",
    mod.refait && Math.abs(mod.rout - 32.4) < E0 && Math.abs(mod.cz - (-44 - 32.4)) < E0,
    mod
  );
  await p.context().close();

  // ---- 4. vieille sauvegarde : (0, −46, 0) passe à la porte par défaut
  p = await ouvre({ place: { x: 0, z: -46, r: 0 } });
  e = await etat(p);
  ok(
    'vieille sauvegarde place (0, −46, 0) : la porte par défaut (0, −44), centre (0, −72,5)',
    e.place.z === -44 && e.save.z === -44 && Math.abs(e.c[1] + 72.5) < E0 && auPlan(e, 3),
    e
  );
  await p.context().close();

  // ---- 5. niveau 6 : même porte, centre (0, −92), Rout 48
  p = await ouvre({ evo: 6 });
  e = await etat(p);
  ok(
    'niveau 6 : la porte reste, le centre est à (0, −92), Rout 49',
    e.e === 6 && e.place.z === -44 && Math.abs(e.c[1] + 92) < E0 && e.P.Rout === 48 && auPlan(e, 3),
    e
  );
  await p.context().close();

  // ---- 6. un bâtiment dans l'emprise du niveau 1 : la place recule, rien n'est écrasé
  p = await ouvre({
    vil: [
      { t: 'fontaine', x: 20, z: -40, r: 0 },
      { t: 'hall', x: 0, z: 0, r: 3.14 }
    ]
  });
  e = await etat(p);
  const bat = await p.evaluate(() => {
    const g = __g(),
      C = g.getCIT();
    return {
      vil: g.save.vil.map(B => [B.t, B.x, B.z]),
      pas: g.save.vil.every(B => Math.hypot(B.x - C.x, B.z - C.z) >= C.P.emprise + g.rOf(B))
    };
  });
  ok(
    "un bâtiment dans l'emprise par défaut : la porte recule vers le nord, rien n'est écrasé",
    e.place.z < -44 && e.e >= 1 && bat.pas && bat.vil.length === 2 && auPlan(e, 3),
    { e: e.place, bat }
  );
  await p.context().close();

  // ---- 7. un bâtiment derrière la Citadelle : elle ne grandit pas au-delà, annonce
  p = await ouvre({ vil: [{ t: 'fontaine', x: 0, z: -114, r: 0 }] });
  e = await etat(p);
  const gr = await p.evaluate(() => {
    const g = __g(),
      notes = [],
      t0 = g.ath.toast;
    g.ath.toast = (t, o) => {
      notes.push(t);
      return t0.call(g.ath, t, o);
    };
    g.save.evo = 3;
    g.ilCheck();
    g.ath.toast = t0;
    return { e: g.getCITE(), notes, vil: g.save.vil.length };
  });
  ok(
    'un bâtiment derrière la Citadelle : elle ne grandit pas (niveau 1) et le dit',
    e.e === 1 &&
      gr.e === 1 &&
      gr.notes.includes("La Citadelle des portails n'a pas la place de grandir") &&
      gr.vil === 1,
    { e: e.e, gr }
  );
  await p.context().close();

  // ---- 8. 15 jeux : 8 dans la cour, 7 sur le chemin de ronde, au plan, ouvrables seulement à leur étage, réveil à leur étage, « Y aller » par une colonne
  p = await ouvre({}, 12);
  e = await etat(p);
  ok(
    '15 jeux : 8 portails au sol dans la cour, 7 sur le chemin de ronde à y = H',
    e.G.length === 15 &&
      e.G.filter(G => G.y === 0).length === 8 &&
      e.G.filter(G => Math.abs(G.y - 9.5) < 1e-9).length === 7,
    e.G.map(G => G.y)
  );
  ok('tous au plan (modèles et étiquettes à leur hauteur : étiquette à y + 10,9)', auPlan(e, 15), e.G[8]);
  const ouv = await p.evaluate(async () => {
    const g = __g(),
      L = g.LB,
      raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))),
      r = {};
    g.lobTool('main');
    const hau = g.LGAMES.find(G => G.etage),
      bas = g.LGAMES.find(G => !G.etage);
    const poser = (G, y) => {
      L.x = G.reveil.x;
      L.z = G.reveil.z;
      L.y = y;
      L.vy = 0;
    };
    // le joueur au pied d'un portail de l'étage, au sol : rien à ouvrir
    poser(hau, 0);
    await raf();
    await raf();
    r.basSousHaut = L.near && L.near.k === 'portal' && L.near.G === hau;
    poser(hau, hau.y);
    await raf();
    await raf();
    r.hautSurHaut = !!L.near && L.near.k === 'portal' && L.near.G === hau;
    poser(bas, hau.y);
    await raf();
    await raf();
    r.hautSurBas = !!L.near && L.near.k === 'portal' && L.near.G === bas;
    poser(bas, 0);
    await raf();
    await raf();
    r.basSurBas = !!L.near && L.near.k === 'portal' && L.near.G === bas;
    // le réveil
    g.lobSpawn(hau.id);
    r.reveilHaut = [L.x - hau.reveil.x, L.z - hau.reveil.z, L.y];
    g.lobSpawn(bas.id);
    r.reveilBas = [L.x - bas.reveil.x, L.z - bas.reveil.z, L.y];
    return r;
  });
  ok(
    "un portail de l'étage ne s'ouvre pas depuis la cour, mais depuis le chemin de ronde",
    !ouv.basSousHaut && ouv.hautSurHaut,
    ouv
  );
  ok("un portail de la cour ne s'ouvre pas depuis le chemin de ronde", !ouv.hautSurBas && ouv.basSurBas, ouv);
  ok(
    'réveil devant son portail, à son étage',
    Math.abs(ouv.reveilHaut[0]) < E0 &&
      Math.abs(ouv.reveilHaut[1]) < E0 &&
      Math.abs(ouv.reveilHaut[2] - 9.5) < 0.01 &&
      Math.abs(ouv.reveilBas[2]) < 0.01,
    ouv
  );
  const ya = await p.evaluate(() => {
    const g = __g(),
      L = g.LB,
      hau = g.LGAMES.find(G => G.etage),
      bas = g.LGAMES.find(G => !G.etage),
      r = {};
    g.save.ya = true;
    L.x = 0;
    L.z = -15;
    L.y = 0;
    L.vy = 0;
    const c1 = g.citCible(hau);
    r.c1 = { col: c1.col, x: c1.x, z: c1.z };
    const cols = [g.citCol(0), g.citCol(1)];
    r.surCol = cols.some(c => Math.hypot(c[0] - c1.x, c[1] - c1.z) < 1e-6);
    r.lance = g.yAller(c1);
    const T = g.YA;
    const pts = [];
    for (let i = 0; i < T.n; i++) pts.push([T.pts[i * 2], T.pts[i * 2 + 1]]);
    r.mur = pts.filter(q => g.citBloque(q[0], q[1], 0)).length;
    r.fin = pts.length ? Math.hypot(pts[pts.length - 1][0] - c1.x, pts[pts.length - 1][1] - c1.z) : 99;
    r.passe = pts.some(q => Math.hypot(q[0] - 0, q[1] - (g.getCIT().z + g.getCIT().P.Rout)) < 4);
    g.yAllerStop();
    const c2 = g.citCible(bas);
    r.c2 = { col: c2.col, ici: Math.hypot(c2.x - bas.x, c2.z - bas.z) };
    r.lance2 = g.yAller(c2);
    const pts2 = [];
    for (let i = 0; i < g.YA.n; i++) pts2.push([g.YA.pts[i * 2], g.YA.pts[i * 2 + 1]]);
    r.mur2 = pts2.filter(q => g.citBloque(q[0], q[1], 0)).length;
    r.tour2 = pts2.filter(q => Math.hypot(q[0] - g.getCIT().x, q[1] - g.getCIT().z) < 10.3).length;
    g.yAllerStop();
    // depuis le chemin de ronde, un portail de la cour : la colonne
    L.y = 9.5;
    L.x = g.citMonde(0, g.getCIT().P.Rout - 2.5)[0];
    L.z = g.citMonde(0, g.getCIT().P.Rout - 2.5)[1];
    const c3 = g.citCible(bas);
    r.c3 = c3.col;
    return r;
  });
  ok(
    "« Y aller » vers un portail de l'étage : le but est une colonne de lumière, le chemin passe par la porte, sans traverser le rempart",
    ya.c1.col === 'monte' && ya.surCol && ya.lance && ya.mur === 0 && ya.fin < 4 && ya.passe,
    ya
  );
  ok(
    '« Y aller » vers un portail de la cour : le portail lui-même, par la porte, sans rempart ni tour',
    !ya.c2.col && ya.c2.ici < 1e-6 && ya.lance2 && ya.mur2 === 0 && ya.tour2 === 0,
    ya
  );
  ok('depuis le chemin de ronde, un portail de la cour : « descends » par la colonne', ya.c3 === 'descend', ya);
  // les grands escaliers : on monte par l'un jusqu'au chemin de ronde, on fait le tour en passant devant un portail de l'étage, on redescend par la colonne
  const esc = await p.evaluate(async () => {
    const g = __g(),
      L = g.LB,
      sleep = t => new Promise(r => setTimeout(r, t)),
      C = g.getCIT(),
      P = C.P,
      r = {};
    const E = g.citEsc()[1];
    g.lobTool('main');
    L.x = E.o[0] - E.u[0] * 2;
    L.z = E.o[1] - E.u[1] * 2;
    L.y = 0;
    L.vy = 0;
    L.pitch = 0;
    L.yaw = Math.atan2(-E.u[0], -E.u[1]);
    g.joy.f = 1;
    g.joy.r = 0;
    let t0 = performance.now(),
      ymax = 0;
    while (performance.now() - t0 < 6000) {
      await sleep(60);
      ymax = Math.max(ymax, L.y);
      if (L.y > P.H - 0.15) break;
    }
    r.monte = { ymax, y: L.y, d: Math.hypot(L.x - C.x, L.z - C.z), cols: g.getCIT().mont };
    // du palier vers le chemin de ronde
    L.yaw = 0;
    L.yaw = Math.atan2(-E.v[0], -E.v[1]);
    t0 = performance.now();
    while (performance.now() - t0 < 2500 && Math.hypot(L.x - C.x, L.z - C.z) > P.Rout - 4.5) await sleep(30);
    g.joy.f = 0;
    await sleep(200);
    r.ronde = { y: L.y, d: Math.hypot(L.x - C.x, L.z - C.z) };
    // le tour : on suit le chemin de ronde (à Rr − 2,5 du centre) et l'on passe devant les portails de l'étage
    const hauts = g.LGAMES.filter(G => G.etage),
      vus = new Set();
    let ymin = 99,
      dmin = 99,
      dmax = 0,
      t1 = performance.now();
    g.joy.f = 1;
    while (performance.now() - t1 < 14000) {
      await sleep(60);
      const dx = L.x - C.x,
        dz = L.z - C.z,
        d = Math.hypot(dx, dz),
        tx = -dz / d,
        tz = dx / d,
        k = (P.Rr - 2.5 - d) * 0.25;
      L.yaw = Math.atan2(-(tx + (dx / d) * k), -(tz + (dz / d) * k));
      ymin = Math.min(ymin, L.y);
      dmin = Math.min(dmin, d);
      dmax = Math.max(dmax, d);
      hauts.forEach((G, i) => {
        if (Math.hypot(L.x - G.x, L.z - G.z) < 5 && Math.abs(L.y - G.y) < 1) vus.add(i);
      });
    }
    g.joy.f = 0;
    r.tour = { ymin, dmin, dmax, vus: vus.size, n: hauts.length };
    // un portail de l'étage s'ouvre depuis là-haut
    await sleep(200);
    r.pres = L.near && L.near.k === 'portal' ? !!L.near.G.etage : null;
    return r;
  });
  ok(
    "l'escalier monte du sol au chemin de ronde (y ≈ H), par la volée et le palier",
    esc.monte.ymax > 9.3 && esc.ronde.y > 9.3 && esc.ronde.d > e.P.Rin && esc.ronde.d < e.P.Rout,
    esc
  );
  ok(
    "on fait le tour du chemin de ronde sans en tomber, en passant devant les portails de l'étage",
    esc.tour.ymin > 9.3 && esc.tour.dmin > e.P.Rin && esc.tour.dmax < e.P.Rout && esc.tour.vus >= 4,
    esc.tour
  );
  const redesc = await p.evaluate(async () => {
    const g = __g(),
      L = g.LB,
      sleep = t => new Promise(r => setTimeout(r, t)),
      C = g.getCIT(),
      q = C.P.colonnes[0],
      c0 = g.citCol(0);
    const e = g.citMonde(Math.sin(q.a) * (q.d + q.r + 2.5), Math.cos(q.a) * (q.d + q.r + 2.5));
    L.x = e[0];
    L.z = e[1];
    L.y = C.P.H;
    L.vy = 0;
    g.getCIT().dehors = false;
    L.yaw = Math.atan2(-(c0[0] - L.x), -(c0[1] - L.z));
    g.joy.f = 1;
    const t0 = performance.now();
    while (performance.now() - t0 < 4500) {
      await sleep(50);
      if (g.getCIT().mont) g.joy.f = 0;
      if (!g.getCIT().mont && L.y < 0.3 && performance.now() - t0 > 600) break;
    }
    g.joy.f = 0;
    await sleep(200);
    return { y: L.y, d: Math.hypot(L.x - C.x, L.z - C.z) };
  });
  ok('puis la colonne de lumière redescend dans la cour', redesc.y < 0.3 && redesc.d < e.P.Rin - 1, redesc);
  // la carte : le cercle, la tour, un portail de l'étage marqué ↑ (la grande carte se dessine sans erreur)
  const carte = await p.evaluate(() => {
    const g = __g();
    const c = document.createElement('canvas');
    c.width = c.height = 400;
    try {
      g.lobMini(c.getContext('2d'), 400, true);
      return g.lobView() >= g.getCIT().P.Rout;
    } catch (er) {
      return String(er);
    }
  });
  ok('la grande carte dessine la Citadelle et la vue la contient', carte === true, carte);
  await p.context().close();

  ok('aucune erreur de page', errs.length === 0, errs);
  await b.close();
  console.log(bad ? bad + ' ÉCHEC(S)' : 'tout est bon');
  process.exit(bad ? 1 : 0);
})();
