// MAQUETTE v3 (master créa, 6/12/2026) : LE CAMP CÉLESTE (MODELS['cel.camp']) — le camp d'entraînement des troupes : une arène de marbre à deux rangs d'arcades.
// Son choix : ≈ 60 m et il grandit : g = 1 + 0,125 × (niveau − 1), ≈ 40 m au niveau 1, ≈ 58 m au niveau 5 ; les travées passent de 24 à 36. Sa touche : l'arène ronde au sable clair, ses arcades éclairées de l'intérieur,
// la porte d'honneur entre deux tours, les gradins, l'estrade de combat à l'étoile d'or, les mannequins dorés, les cibles, les tentes rayées.
// Les troupes s'entraînent face aux mannequins (vers −Z). On monte : l'escalier dehors (côté +X) jusqu'au chemin de ronde, en haut des arcades.
// ctx.lvl (1 à 5) : 1 l'arène à un rang d'arcades, la porte d'honneur, l'estrade, les mannequins, la tente · 2 le deuxième rang d'arcades, les gradins, les cibles
//   3 les deux tours de la porte montent, la tour de guet sous son toit d'ardoise · 4 les bannières et les mâts tout autour, la deuxième tente, les braseros
//   5 tout l'or, le cristal qui flotte
// (géants) Praticable : col = cercles [x, z, r, y0, y1] (hauteurs du repère : le mur du bas ne barre pas le chemin de ronde), marche = sols [x0, x1, z0, z1, y0, y1], [x, z, R, y] (disque), [x, z, r0, r1, y] (couronne) :
//   les trois gradins du socle, le perron, le sable, l'estrade, la plate-forme et l'escalier du côté +X, le pont, le chemin de ronde (couronne en haut des arcades, arrêté par les tours). porte [0, RA + 7] ;
//   voir : au pied de l'estrade (k 'camp') ; troupes : 7 places (2 + niveau), à leur hauteur (l'estrade les lève). Les gradins du fond sont des couronnes en escalier (et non des parts de tarte pleines).
{
  MODELS['cel.camp'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.125,
      sg = Math.sqrt(g),
      or = L >= 5,
      b = K.make(1021),
      parts = [];
    const F = 1.0,
      RA = 15 * g,
      RO = RA + 1.1, // le nu extérieur du mur
      n = 4 * Math.round(6 * g), // 24 travées, puis jusqu'à 36
      H1 = 5.6 * sg, // le rang du bas
      H2 = L >= 2 ? 4.4 * sg : 0,
      HM = H1 + H2,
      SAB = 0xf0e2c0,
      SABL = 0xfaf0d8,
      VI = 0x7a4fd6,
      VIL = 0xb79cff,
      OMB = 0x1b1d3a;
    CEL.socleRond(b, RA + 2.6, F, 9);
    b.add(K.cyl(RA - 0.4, RA - 0.4, 0.1, 32), { p: [0, F + 0.05, 0], c: SAB, c2: SABL, jit: 0.02 });
    // ---- le mur de l'arène : n travées, ouvert vers +Z (la porte) ; un ou deux rangs d'arcades, pilastres, bandeaux d'or, corniche, merlons ----
    for (let k = 1; k < n - 1; k++) {
      const a0 = (k * TWO) / n,
        a = a0 + TWO / n / 2,
        sx = Math.sin(a),
        cz = Math.cos(a),
        wl = 2 * RO * Math.sin(PI / n);
      b.add(K.cyl(RO, RO, HM, 1, { a0, arc: TWO / n, open: true }), {
        p: [0, F + HM / 2, 0],
        c: C.MARD,
        c2: C.MAR,
        jit: 0.02
      });
      b.add(K.cyl(RA, RA, HM, 1, { a0, arc: TWO / n, open: true }), { p: [0, F + HM / 2, 0], c: C.MAR, jit: 0 });
      b.add(K.box(wl + 0.5, 0.5, 1.9), {
        p: [sx * (RA + 0.55), F + HM + 0.25, cz * (RA + 0.55)],
        r: [0, a, 0],
        c: C.MAR,
        jit: 0
      });
      // l'arcade du bas : l'ombre, une lueur dedans, l'archivolte d'or ; celle du haut, plus petite
      b.group({ p: [sx * RO * Math.cos(PI / n), F, cz * RO * Math.cos(PI / n)], r: [0, a, 0] }, q => {
        CEL.plat(q, CEL.archP(wl * 0.3, H1 - 2.6, 8), 0.03, 0.05, { p: [0, 0.5, 0], c: OMB, c2: 0x2a2f5a, jit: 0 });
        q.add(
          K.torus(wl * 0.3 + 0.12, 0.13, 4, 12, PI),
          Object.assign({ p: [0, H1 - 2.1, 0.12], jit: 0 }, or ? { c: C.DOR, c2: C.DORL, ch: 's' } : { c: C.MAR })
        );
        q.add(K.oct(0.3), { p: [0, 1.9, 0.12], s: [1, 1.5, 0.5], c: k % 2 ? C.VIT : C.AMB, ch: 'g', jit: 0 });
        q.add(K.box(wl * 0.6 + 0.5, 0.25, 0.4), { p: [0, 0.45, 0.14], c: C.MAR, jit: 0 });
        if (H2) {
          CEL.plat(q, CEL.archP(wl * 0.22, H2 - 2.6, 6), 0.03, 0.05, {
            p: [0, H1 + 0.7, 0],
            c: OMB,
            c2: 0x2a2f5a,
            jit: 0
          });
          q.add(K.torus(wl * 0.22 + 0.1, 0.1, 4, 10, PI), { p: [0, H1 + H2 - 1.9, 0.1], c: C.DOR, ch: 's', jit: 0 });
        }
        q.add(K.box(0.4, 0.35, 0.4), { p: [0, HM - 0.2, 0.12], c: C.DORL, ch: 's', jit: 0 });
      });
      // le pilastre entre deux travées, son chapiteau
      const xp = Math.sin(a0) * (RO + 0.05),
        zp = Math.cos(a0) * (RO + 0.05);
      b.add(K.box(0.8, HM, 0.5), { p: [xp, F + HM / 2, zp], r: [0, a0, 0], c: C.MAR, c2: C.BLANC, jit: 0 });
      b.add(
        K.box(1.0, 0.4, 0.65),
        Object.assign({ p: [xp, F + H1 - 0.5, zp], r: [0, a0, 0], jit: 0 }, or ? { c: C.DOR, ch: 's' } : { c: C.MARD })
      );
      // les merlons du chemin de ronde
      for (const t of [0.25, 0.75]) {
        const am = a0 + (TWO / n) * t;
        b.add(K.box(0.9, 1.1, 0.6), {
          p: [Math.sin(am) * (RO + 0.1), F + HM + 1.05, Math.cos(am) * (RO + 0.1)],
          r: [0, am, 0],
          c: C.MAR,
          c2: C.BLANC,
          jit: 0
        });
      }
    }
    for (const y of [F + 0.7, F + H1, F + HM - 0.55])
      b.add(K.torus(RO + 0.08, 0.13, 4, 56), {
        p: [0, y, 0],
        r: [PI / 2, 0, 0],
        c: C.DOR,
        c2: C.DORL,
        ch: 's',
        jit: 0
      });
    b.add(K.cyl(RO + 0.3, RO + 0.3, 0.35, n, { open: true }), {
      p: [0, F + HM - 0.18, 0],
      c: C.NUIT,
      c2: C.NUITL,
      jit: 0
    });
    // ---- la porte d'honneur : deux tours, l'arc, le fronton aux lances croisées ----
    const xg = Math.sin(TWO / n) * RO + 0.4 + 1.2 * sg,
      zg = RA + 0.6,
      HG = HM + (L >= 3 ? 7 : 2.5) * sg,
      pw = 5.2,
      ph = Math.min(HM - 0.6, 6.6);
    for (const s of [-1, 1])
      CEL.tour(b, {
        x: s * xg,
        z: zg,
        R: 2.4 * sg,
        y0: F,
        H: F + HG,
        nf: 3,
        yf: HG > 12 ? [F + 3.5, F + 9.5] : [F + 3.5],
        bands: [F + HM, F + HG - 0.3],
        toit: L >= 3 ? 'cone' : 'creneaux',
        or
      });
    b.add(K.box(2 * xg - 3, HM + 1.6 - ph, 2.6), {
      p: [0, F + ph + (HM + 1.6 - ph) / 2, zg],
      c: C.MARD,
      c2: C.MAR,
      jit: 0.02
    });
    for (let k = 0; k < 3; k++)
      b.add(K.torus(pw / 2 - 0.2 + k * 0.4, 0.18, 4, 16, PI), {
        p: [0, F + ph - 0.2, zg + 1.35 + k * 0.1],
        c: k % 2 ? C.MAR : C.DOR,
        c2: C.DORL,
        ch: k % 2 ? 'm' : 's',
        jit: 0
      });
    CEL.creneaux(b, -xg + 1.8, zg + 1.3, xg - 1.8, zg + 1.3, F + HM + 1.6, { mach: 1, or });
    b.group({ p: [0, F + ph + (HM + 1.6 - ph) * 0.55, zg + 1.36], s: [0.55, 0.55, 1] }, q => {
      q.add(K.cyl(1.5, 1.5, 0.25, 16), { r: [PI / 2, 0, 0], c: VI, c2: VIL, jit: 0 });
      q.add(K.torus(1.5, 0.15, 4, 20), { p: [0, 0, 0.12], c: C.DOR, ch: 's', jit: 0 });
      for (const s of [-1, 1])
        q.group({ p: [0, 0, 0.3], r: [0, 0, s * 0.7] }, e => {
          e.add(K.cyl(0.09, 0.09, 6.2, 5), { p: [0, 0.3, 0], c: C.DOR, ch: 's', jit: 0 });
          e.add(K.cone(0.26, 0.9, 4), { p: [0, 3.85, 0], c: 0xe8eef8, ch: 's', jit: 0 });
        });
    });
    // ---- dedans : l'estrade de combat à l'étoile d'or, les mannequins dorés, la grande tente ----
    b.add(K.cyl(4.6 * g, 4.6 * g + 0.3, 0.5, 24), { p: [0, F + 0.25, 1], c: C.MAR, jit: 0 });
    b.add(K.torus(4.6 * g, 0.1, 4, 28), { p: [0, F + 0.5, 1], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
    for (let k = 0; k < 6; k++)
      b.add(K.box(0.4 * g, 0.05, 3.2 * g), { p: [0, F + 0.52, 1], r: [0, (k * PI) / 6, 0], c: C.DOR, ch: 's', jit: 0 });
    b.add(K.oct(0.5), { p: [0, F + 0.7, 1], s: [1, 0.4, 1], c: C.VIT, ch: 'g', jit: 0 });
    const mann = (x, z) =>
      b.group({ p: [x, F, z] }, q => {
        q.add(K.cyl(0.5, 0.6, 0.3, 10), { p: [0, 0.15, 0], c: C.MARD, jit: 0 });
        q.add(K.cyl(0.1, 0.1, 2.2, 6), { p: [0, 1.1, 0], c: C.DOR, jit: 0 });
        q.add(K.cyl(0.45, 0.38, 1.3, 8), { p: [0, 1.9, 0], c: C.BOIS, c2: C.BOISD, jit: 0.03 });
        q.add(K.box(2.0, 0.2, 0.2), { p: [0, 2.3, 0], c: C.DOR, ch: 's', jit: 0 });
        q.add(K.ico(0.38, 1), { p: [0, 2.9, 0], c: C.BOIS, jit: 0.03 });
        q.add(K.torus(0.45, 0.06, 4, 12), { p: [0, 1.9, 0], r: [PI / 2, 0, 0], c: C.DORL, ch: 's', jit: 0 });
      });
    for (let i = 0; i < Math.round(4 * g); i++) mann((-5.2 + (10.4 * i) / (Math.round(4 * g) - 1)) * g, -8.2 * g);
    const tente = (x, z, R, h) => {
      const nn = 12;
      for (let k = 0; k < nn; k++) {
        b.add(K.cyl(0.3, R, h, 2, { a0: (k * TWO) / nn, arc: TWO / nn }), {
          p: [x, F + 2.6 + h / 2, z],
          c: k % 2 ? C.BLANC : VI,
          c2: k % 2 ? undefined : VIL,
          jit: 0
        });
        b.add(K.cyl(R, R, 2.6, 2, { a0: (k * TWO) / nn, arc: TWO / nn, open: true }), {
          p: [x, F + 1.3, z],
          c: k % 2 ? VI : C.BLANC,
          jit: 0
        });
      }
      b.add(K.cyl(0.08, 0.08, 2.4, 4), { p: [x, F + 2.6 + h + 1.0, z], c: C.DOR, jit: 0 });
      CEL.plat(
        b,
        [
          [0, 0],
          [1.6, -0.45],
          [0, -0.9]
        ],
        z - 0.03,
        0.06,
        { p: [x + 0.08, F + 2.6 + h + 2.2, 0], c: VI, ch: 'g', jit: 0 }
      );
    };
    tente(-8.6 * g, -3.5 * g, 3.0 * sg, 3.4 * sg);
    // ---- niveau 2 : les gradins contre le mur du fond, les cibles, les râteliers ----
    if (L >= 2) {
      // les gradins du fond : trois marches de 80 cm en couronne, contre le mur (le dessus sert de sièges)
      for (let r = 0; r < 3; r++) {
        const pts = [];
        for (let k = 0; k <= 10; k++)
          pts.push([Math.sin(PI * (0.72 + 0.056 * k)) * (RA - 0.2), Math.cos(PI * (0.72 + 0.056 * k)) * (RA - 0.2)]);
        for (let k = 10; k >= 0; k--)
          pts.push([
            Math.sin(PI * (0.72 + 0.056 * k)) * (RA - 3.4 + 1.1 * r),
            Math.cos(PI * (0.72 + 0.056 * k)) * (RA - 3.4 + 1.1 * r)
          ]);
        b.add(K.prism(pts, 0.8 * (r + 1), { y0: F }), { c: r % 2 ? C.MARD : C.MAR, jit: 0 });
      }
      for (const [x, z] of [
        [9.5 * g, 2.5 * g],
        [8 * g, 7 * g]
      ]) {
        b.add(K.cyl(1.3, 1.3, 0.3, 18), { p: [x, F + 2.2, z], r: [PI / 2, 0, 0], c: 0xffffff, jit: 0 });
        b.add(K.torus(0.9, 0.18, 4, 16), { p: [x, F + 2.2, z + 0.18], c: VI, jit: 0 });
        b.add(K.cyl(0.35, 0.35, 0.34, 10), { p: [x, F + 2.2, z + 0.02], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
        for (const dx of [-0.8, 0.8])
          b.add(K.box(0.15, 2.2, 0.15), { p: [x + dx, F + 1.1, z - 0.4], r: [0.25, 0, 0], c: C.BOISD, jit: 0 });
      }
      b.add(K.box(3.6, 2.4, 0.4), { p: [-9.5 * g, F + 1.2, 6.5 * g], r: [0, -0.9, 0], c: C.BOISD, jit: 0 });
      for (let i = 0; i < 4; i++)
        b.add(K.box(0.12, 2.2, 0.12), {
          p: [-9.5 * g + Math.cos(-0.9) * (-1.2 + i * 0.8), F + 1.4, 6.5 * g + Math.sin(0.9) * (-1.2 + i * 0.8) + 0.3],
          c: [0xe8eef8, C.DOR][i % 2],
          ch: 's',
          jit: 0
        });
    }
    // ---- niveau 3 : la tour de guet, au fond, sous son toit d'ardoise ----
    let top = F + HG + 5;
    if (L >= 3)
      top = Math.max(
        top,
        CEL.tour(b, {
          x: 0,
          z: -RA - 1.2,
          R: 3.2 * sg,
          y0: F,
          H: F + HM + 11 * sg,
          nf: 5,
          yf: [F + 4, F + 10, F + 16.5].concat(g > 1.3 ? [F + 23] : []),
          bands: [F + HM, F + HM + 5.4 * sg, F + HM + 11 * sg - 0.3],
          toit: 'cone',
          or
        })
      );
    // ---- niveau 4 : les mâts et les bannières tout autour, la deuxième tente, les braseros de la porte ----
    if (L >= 4) {
      for (let k = 2; k < n - 2; k += 2) {
        const a = (k * TWO) / n;
        if (Math.abs(a - PI) < 0.3) continue;
        const x = Math.sin(a) * (RO + 0.1),
          z = Math.cos(a) * (RO + 0.1);
        b.add(K.cyl(0.07, 0.09, 4.2, 5), { p: [x, F + HM + 2.6, z], c: C.DOR, ch: 's', jit: 0 });
        b.group({ p: [x, F + HM + 4.6, z], r: [0, a + PI / 2, 0] }, q =>
          CEL.plat(
            q,
            [
              [0, 0],
              [2.0, -0.35],
              [1.6, -0.8],
              [2.0, -1.25],
              [0, -1.4]
            ],
            -0.03,
            0.06,
            { c: k % 4 ? VI : C.ARD, c2: k % 4 ? VIL : C.ARDL, jit: 0 }
          )
        );
        CEL.banniere(
          b,
          [Math.sin(a + TWO / n / 2) * (RO + 0.35), F + H1 - 0.9, Math.cos(a + TWO / n / 2) * (RO + 0.35)],
          a + TWO / n / 2,
          2.4,
          k % 4 ? VI : C.ARD
        );
      }
      tente(8.8 * g, -4.2 * g, 2.4 * sg, 3.0 * sg);
      for (const s of [-1, 1]) {
        b.add(K.cyl(0.3, 0.4, 1.6, 6), { p: [s * (xg + 3.6), 0.8, zg + 2.4], c: C.MAR, jit: 0 });
        b.add(K.cyl(1.0, 0.45, 0.8, 10), { p: [s * (xg + 3.6), 2.0, zg + 2.4], c: C.DOR, ch: 's', jit: 0 });
        b.add(K.ico(0.65, 1), {
          p: [s * (xg + 3.6), 2.8, zg + 2.4],
          s: [1, 1.4, 1],
          c: C.FEU,
          c2: C.FEUL,
          ch: 'g',
          jit: 0.1
        });
      }
    }
    // ---- l'escalier dehors (côté +X) jusqu'au chemin de ronde ; les lanternes de la porte ----
    b.add(K.box(4.6, F, HM * 1.4 + 6.5), { p: [RO + 2.4, F / 2, -1.1], c: C.MAR, c2: C.MARD, jit: 0.02 });
    CEL.escalier(b, { s: 1, xi: RO + 0.7, xb: RO - 0.4, w: 2.6, z0: HM * 0.7, z1: -HM * 0.7, y0: F, y1: F + HM + 0.5 });
    for (const s of [-1, 1]) CEL.lanterne(b, [s * 3.4, 0, RA + 5.2], or);
    // (géants) le pont rejoint le chemin de ronde : le mur est rond, plus l'escalier monte loin de l'axe, plus le pont doit s'allonger vers lui
    const zpt = -HM * 0.7 - 1.1,
      xw = Math.sqrt(Math.max(0, (RA + 0.6) ** 2 - zpt * zpt)) - 0.4;
    if (xw < RO - 0.5)
      b.add(K.box(RO - 0.4 - xw, 0.3, 2.4), { p: [(xw + RO - 0.4) / 2, F + HM + 0.5 - 0.15, zpt], c: C.MAR, jit: 0 });
    // ---- (géants) praticable
    const col = [],
      marche = [],
      rd = v => +v.toFixed(2),
      cer = (x, z, r, y0, y1) => col.push([rd(x), rd(z), r, rd(y0), rd(y1)]),
      file = (x0, z0, x1, z1, r, y0, y1) => {
        const m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (r * 1.4)));
        for (let i = 0; i <= m; i++) cer(x0 + ((x1 - x0) * i) / m, z0 + ((z1 - z0) * i) / m, r, y0, y1);
      },
      sol = (x0, x1, z0, z1, ya, yb) =>
        marche.push([rd(x0), rd(x1), rd(z0), rd(z1), rd(ya), rd(yb === undefined ? ya : yb)]),
      rampe = (x0, x1, za, ya, zb, yb, h) =>
        za < zb ? sol(x0, x1, za, zb, ya + h / 2, yb) : sol(x0, x1, zb, za, yb, ya + h / 2);
    {
      const t3 = F / 3,
        R0 = RA + 2.6,
        nP = Math.max(2, Math.ceil(F / 0.35)),
        y1 = F + HM + 0.5,
        zs0 = HM * 0.7,
        zs1 = -HM * 0.7,
        nE = Math.max(6, Math.round((y1 - F) / 0.32)),
        zp = 0.7 * HM + 3.25;
      marche.push(
        [0, 0, R0 + 1.4, rd(1.25 * t3)],
        [0, 0, R0 + 0.7, rd(2.5 * t3)],
        [0, 0, R0, F],
        [0, 0, RA - 0.4, F + 0.1],
        [0, 1, 4.6 * g, F + 0.5]
      );
      sol(-4.5, 4.5, R0, R0 + 0.755, F);
      rampe(-4.5, 4.5, R0 + 0.755 + 0.75 * nP, 0, R0 + 0.755, F, F / nP);
      sol(RO + 0.1, RO + 4.7, -1.1 - zp, -1.1 + zp, F);
      rampe(RO + 0.7, RO + 3.3, zs0, F, zs1, y1, (y1 - F) / nE);
      sol(RO + 0.5, RO + 3.5, zs1 - 2.2, zs1, y1);
      sol(Math.min(xw, RO - 0.5), RO + 0.8, zs1 - 2.3, zs1 + 0.1, y1);
      marche.push([0, 0, RA - 0.3, RA + 1.7, rd(y1)]);
      // le mur de l'arène (ne barre que ceux d'en bas), la porte d'honneur laissée ouverte entre ses deux tours
      const NB = Math.ceil((TWO * (RA + 0.6)) / 1.6);
      for (let k = 0; k < NB; k++) {
        const a = (k * TWO) / NB,
          x = Math.sin(a) * (RA + 0.6),
          z = Math.cos(a) * (RA + 0.6);
        if (!(z > 0 && Math.abs(x) < xg)) cer(x, z, 1.2, F - 0.5, F + HM - 0.3);
      }
      // le bord extérieur du chemin de ronde (sauf là où le pont arrive)
      const NC = Math.ceil((TWO * (RA + 1.9)) / 1.6);
      for (let k = 0; k < NC; k++) {
        const a = (k * TWO) / NC,
          x = Math.sin(a) * (RA + 1.9),
          z = Math.cos(a) * (RA + 1.9);
        if (!(x > 0 && z > zs1 - 3.8 && z < zs1 + 2)) cer(x, z, 0.9, F + HM - 0.3, F + HM + 4);
      }
      for (const sx of [-1, 1]) cer(sx * xg, zg, 2.4 * sg + 0.7, F - 0.5, F + HG + 8);
      if (L >= 3) cer(0, -RA - 1.2, 3.2 * sg + 0.7, F - 0.5, F + HM + 40);
      // dedans : les mannequins, les tentes, et (niveau 2) les gradins, les cibles, le râtelier
      for (let i = 0; i < Math.round(4 * g); i++)
        cer((-5.2 + (10.4 * i) / (Math.round(4 * g) - 1)) * g, -8.2 * g, 0.8, F - 0.5, F + 3.5);
      cer(-8.6 * g, -3.5 * g, 3 * sg + 0.2, F - 0.5, F + 10);
      if (L >= 4) cer(8.8 * g, -4.2 * g, 2.4 * sg + 0.2, F - 0.5, F + 10);
      if (L >= 2) {
        for (let k = 0; k <= 16; k++) {
          const a = PI * (0.72 + (0.56 * k) / 16);
          cer(Math.sin(a) * (RA - 3.4), Math.cos(a) * (RA - 3.4), 0.9, F - 0.5, F + 3.4);
        }
        for (const t of [0.72, 1.28])
          file(
            Math.sin(PI * t) * (RA - 3.4),
            Math.cos(PI * t) * (RA - 3.4),
            Math.sin(PI * t) * (RA - 0.2),
            Math.cos(PI * t) * (RA - 0.2),
            0.9,
            F - 0.5,
            F + 3.4
          );
        for (const [x, z] of [
          [9.5 * g, 2.5 * g],
          [8 * g, 7 * g]
        ])
          cer(x, z, 1.0, F - 0.5, F + 4);
        for (const u of [-1, 1]) cer(-9.5 * g + 0.62 * u, 6.5 * g + 0.78 * u, 1.0, F - 0.5, F + 3.5);
      }
      // devant la porte : les lanternes (au sol) et, au niveau 4, les braseros
      for (const s of [-1, 1]) cer(s * 3.4, RA + 5.2, 0.5, 0, 4);
      if (L >= 4) for (const s of [-1, 1]) cer(s * (xg + 3.6), zg + 2.4, 0.7, 0, 4);
    }
    if (L >= 5) CEL.cristalFl(parts, 1025, [0, F + HM + 8, 1], 1.6);
    return {
      parts: [{ name: 'body', b }].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      marche,
      porte: [0, RA + 7],
      voir: [{ k: 'camp', a: [0, 1 + 4.6 * g + 0.9], r: 3.4 }],
      lab: [0, top + 2, 0],
      rad: RA + 4,
      troupes: [
        [-5, -3],
        [-2, -3],
        [2, -3],
        [6, -3],
        [-4, 1],
        [0, 1],
        [4, 1]
      ].map(q => [q[0] * g, q[1] * g])
    };
  };
}
MODELS['vil.camp'] = MODELS['cel.camp'];
