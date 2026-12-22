// MAQUETTE v3 (master créa, 6/12/2026) : LE MUSÉE CÉLESTE (MODELS['cel.musee']) — tes artefacts, un grand musée de marbre.
// Son choix : les 7 « autres » font ≈ 60 m et grandissent : g = 1 + 0,1 × (niveau − 1), ≈ 40 m au niveau 1, ≈ 60 m au niveau 6 (les ailes en plus).
// Les masses suivent g ; les détails restent à taille d'homme et se multiplient (colonnes, travées, rangs de fenêtres).
// Sa touche : le grand perron, la colonnade (8 puis 12 colonnes), le tympan pourpre à la coupe d'or, la verrière en dôme de vitrail,
// les vitrines dedans et l'artefact d'or qui tourne au milieu, les statues du toit. On monte : l'escalier dehors (côté +X) jusqu'au toit-terrasse.
// ctx.lvl (1 à 6) : 1 le musée, la colonnade, le perron, les vitrines · 2 les lanternes, les cyprès, les vasques · 3 la verrière en dôme
//   4 les deux ailes basses · 5 les statues aux angles du toit, les bannières · 6 tout l'or, le cristal qui flotte
{
  // les mesures du musée selon le niveau, et les quinze places de ce qu'il expose (le jeu les lit : pieces) ; mus.pieces les relit selon ctx.l
  const lay = L => {
    const g = 1 + (L - 1) * 0.1,
      F = 1.4 + g,
      X = 14 * g,
      ZB = -12 * g,
      ZF = 5 * g,
      H = 11 * g,
      az = (ZB + ZF) / 2,
      vx = X - 3.2,
      zs0 = ZB + 3.5,
      dz = (ZF - ZB - 7) / 3,
      sp = 2.6 * g + 1,
      PI = Math.PI,
      P = [],
      GAU = ['feu', 'bois', 'elec', 'relique'],
      DRO = ['eau', 'terre', 'vent', 'sceau'];
    for (const sd of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const z = zs0 + j * dz;
        P.push({
          k: (sd < 0 ? GAU : DRO)[j],
          x: sd * vx,
          y: F + 0.92,
          z,
          ry: -sd * (PI / 2),
          plaque: [sd * (vx - 1.15), F + 0.72, z, -sd * (PI / 2), 0.62],
          a: [[sd * (vx - 2.3), z]]
        });
      }
    const rc = 1.8 * g;
    P.push({
      k: 'couronne',
      x: 0,
      y: F + 1.2 * g,
      z: az,
      ry: 0,
      plaque: [0, F + 0.85, az + rc + 0.6, 0, 0.6],
      a: [
        [0, az + rc + 2.1],
        [0, az - rc - 2.1]
      ]
    });
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * sp;
      P.push({
        et: i,
        x,
        y: F + 2.4,
        z: ZB + 1.3,
        ry: 0,
        plaque: [x, F + 0.9, ZB + 1.65, 0, 0.55],
        a: [[x, ZB + 3.2]]
      });
    }
    return { g, F, X, ZB, ZF, H, az, vx, rc, P, T: F + H + 0.9, sp };
  };
  MODELS['cel.musee'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.1,
      or = L >= 6,
      coupe = +ctx.coupe === 1,
      b = K.make(941),
      d = K.make(943),
      parts = [],
      G = (p, k, fn) => b.group({ p, s: [k, k, k] }, fn);
    const F = 1.4 + g,
      X = 14 * g,
      ZB = -12 * g,
      ZF = 5 * g,
      H = 11 * g,
      ZP = ZF + 3.5 + 2 * g,
      XA = X + 7 * g, // le bord des ailes
      HA = 7 * g,
      POUR = 0x8a2a3a,
      pw = 4 + g,
      ph = 6 + 1.5 * g;
    CEL.socle(b, L >= 4 ? 2 * XA + 9 : 2 * X + 9, ZP + 2 - (ZB - 2), (ZP + 2 + ZB - 2) / 2, F, 2 * X - 6);
    const T = CEL.salle(b, { X, zb: ZB, zf: ZF, F, H, pw, ph, nf: Math.round(4 * g), or, coupe, cotes: L < 4 });
    if (!coupe) {
      CEL.portique(b, {
        X,
        zf: ZF,
        zp: ZP,
        F,
        H,
        n: 2 * Math.round(4 * g),
        or,
        tympan: POUR,
        hf: 4.4 * g,
        r: 0.55 * Math.pow(g, 0.7)
      });
      CEL.terrasse(b, -X - 0.5, X + 0.5, ZB - 0.5, ZP - 0.5, T, or, 'd');
      CEL.balustrade(b, X + 0.5, ZB + 3, X + 0.5, ZP - 0.5, T, or);
      G([0, T + 0.5, ZP + 0.2], g, q => {
        q.add(
          K.lathe(
            [
              [0.02, 0],
              [0.6, 0],
              [0.2, 0.3],
              [0.2, 0.9],
              [0.9, 1.4],
              [1.1, 2.2],
              [0.02, 2.0]
            ],
            12
          ),
          { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
        );
        for (const s of [-1, 1]) q.add(K.oct(0.4), { p: [s * 3.6, 0.8, 0], c: C.VIT, ch: 'g', jit: 0 });
        for (const s of [-1, 1]) q.add(K.oct(0.25), { p: [s * 6.6, 0.4, 0], c: C.DORL, ch: 's', jit: 0 });
      });
      if (L >= 4)
        for (const s of [-1, 1])
          CEL.mur(b, s > 0 ? 'd' : 'g', ZB, ZF, s * X, F + HA + 0.9, H - HA - 0.9, { or, pil: false, rows: 1 });
    }
    // dedans : les huit vitrines (les places du butin) le long des murs, la Couronne au centre sur son socle, les six niches des étoiles au fond, le tapis rouge, des bancs
    const LY = lay(L),
      PV = LY.P,
      az = LY.az;
    for (const P of PV) {
      if (P.et !== undefined) {
        d.add(K.box(1.7, 0.8, 1.2), { p: [P.x, F + 0.4, ZB + 1.25], c: C.MARD, jit: 0 });
        d.add(K.box(1.8, 0.1, 1.3), { p: [P.x, F + 0.82, ZB + 1.25], c: C.DOR, ch: 's', jit: 0 });
        continue;
      }
      if (P.k === 'couronne') continue;
      const sd = Math.sign(P.x);
      d.add(K.box(1.6, 0.9, 1.7), { p: [P.x, F + 0.45, P.z], c: C.MARD, jit: 0 });
      d.add(K.box(1.7, 0.1, 1.8), { p: [P.x, F + 0.92, P.z], c: C.DOR, ch: 's', jit: 0 });
      d.add(K.box(0.4, 0.55, 0.9), { p: [sd * (Math.abs(P.x) - 1.15), F + 0.28, P.z], c: C.MARD, jit: 0 });
    }
    d.add(K.box(3.2, 0.06, ZF - ZB - 1.4), { p: [0, F + 0.09, az], c: 0x8a2a3a, c2: 0xa83a4c, jit: 0 });
    for (let i = 0; i < Math.round(3 * g); i++)
      for (const s of [-1, 1])
        d.add(K.box(0.9, 0.5, 2.4), {
          p: [s * (4.4 + 0.8 * g), F + 0.25, az - 1.5 + (i - 1) * (4.5 + g)],
          c: C.BOISD,
          jit: 0
        });
    d.group({ p: [0, F, az], s: [g, g, g] }, q => {
      q.add(K.cyl(1.6, 1.8, 1.2, 16), { p: [0, 0.6, 0], c: C.MAR, jit: 0 });
      q.add(K.torus(1.6, 0.08, 4, 20), { p: [0, 1.2, 0], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
    });
    d.add(K.box(1.0, 0.55, 0.6), { p: [0, F + 0.28, az + LY.rc + 0.6], c: C.MARD, jit: 0 });
    // l'artefact d'or qui tourne, suspendu au-dessus de la Couronne
    CEL.tourne(parts, 942, 'artefact', [0, F + 6 * g, az], 'y', 0.6, q => {
      q.add(K.oct(0.9 * g), { p: [0, F + 6 * g, az], s: [1, 1.5, 1], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      q.add(K.torus(1.2 * g, 0.06 * g, 4, 20), {
        p: [0, F + 6 * g, az],
        r: [PI / 2 + 0.4, 0, 0],
        c: C.VIT,
        ch: 'g',
        jit: 0
      });
    });
    // le perron : lanternes ; niveau 2 : cyprès et vasques fleuries
    const nl = Math.round(2 * g);
    for (const s of [-1, 1])
      for (let i = 0; i < nl; i++) {
        CEL.lanterne(b, [s * (pw / 2 + 2 + i * 4.5), F, ZP + 1.2], or);
        if (L >= 2) {
          b.add(K.cyl(1.1, 0.6, 0.9, 12), { p: [s * (pw / 2 + 4.2 + i * 4.5), F + 0.45, ZP + 1.2], c: C.MAR, jit: 0 });
          b.add(K.ico(0.9, 0), {
            p: [s * (pw / 2 + 4.2 + i * 4.5), F + 1.1, ZP + 1.2],
            s: [1, 0.5, 1],
            c: C.VIG,
            jit: 0.1
          });
        }
      }
    if (L >= 2) for (const s of [-1, 1]) CEL.cypres(b, s * ((L >= 4 ? XA : X) + 2.4), F, ZF + 2, 2.2 * Math.sqrt(g));
    // niveau 3 : la verrière en dôme de vitrail
    let topD = T;
    if (L >= 3 && !coupe) {
      const RD = 7 * g;
      b.add(K.cyl(RD + 0.6, RD + 0.8, 1.6 * g, 24), { p: [0, T + 0.8 * g, az], c: C.MAR, jit: 0.02 });
      for (let k = 0; k < Math.round(12 * g); k++) {
        const a = (k * TWO) / Math.round(12 * g);
        b.add(K.box(0.6, 1.0 * g, 0.2), {
          p: [Math.sin(a) * (RD + 0.72), T + 0.8 * g, az + Math.cos(a) * (RD + 0.72)],
          r: [0, a, 0],
          c: C.VIT,
          c2: C.VITL,
          ch: 'g',
          jit: 0
        });
      }
      b.add(K.cyl(RD + 0.7, RD + 0.7, 0.25, 24), { p: [0, T + 1.6 * g - 0.05, az], c: C.DOR, ch: 's', jit: 0 });
      b.group({ p: [0, 0, az] }, q => (topD = CEL.dome(q, T + 1.6 * g + 0.1, RD, true, L < 6, C.VIT, C.VITL)));
    }
    // niveau 4 : les deux ailes basses, leurs toits d'ardoise
    if (L >= 4 && !coupe)
      for (const s of [-1, 1]) {
        const x0 = s > 0 ? X : -XA,
          x1 = s > 0 ? XA : -X,
          z0 = ZB + 1,
          z1 = ZF - 2 * g,
          ta = CEL.bloc(b, x0, x1, z0, z1, F, HA, { faces: 'fa' + (s > 0 ? 'd' : 'g'), or });
        b.group({ p: [0, ta, (z0 + z1) / 2] }, q =>
          CEL.plat(
            q,
            [
              [x0 - 0.3, 0],
              [x1 + 0.3, 0],
              [(x0 + x1) / 2, 2.4 * g]
            ],
            -(z1 - z0) / 2 - 0.3,
            z1 - z0 + 0.6,
            { c: C.ARD, c2: C.ARDL, jit: 0.02 }
          )
        );
        b.add(K.box(0.4, 0.4, z1 - z0 + 0.8), {
          p: [(x0 + x1) / 2, ta + 2.4 * g, (z0 + z1) / 2],
          c: C.DOR,
          ch: 's',
          jit: 0
        });
      }
    // niveau 5 : les statues aux angles du toit, les bannières entre les colonnes
    if (L >= 5 && !coupe) {
      for (const [x, z] of [
        [-X - 0.5, ZB - 0.5],
        [X + 0.5, ZB - 0.5],
        [-X - 0.5, ZP - 0.5],
        [X + 0.5, ZP - 0.5]
      ])
        G([x, T + 1.3, z], Math.sqrt(g) * 1.2, q => {
          q.add(K.box(1.2, 1.2, 1.2), { p: [0, 0.6, 0], c: C.MAR, jit: 0 });
          q.add(K.cyl(0.35, 0.5, 2.2, 8), { p: [0, 2.3, 0], c: C.MARD, c2: C.MAR, jit: 0.03 });
          q.add(K.ico(0.38, 1), { p: [0, 3.7, 0], c: C.MAR, jit: 0 });
          q.add(K.cone(0.6, 1.8, 6), { p: [0.5, 3.3, 0], r: [0, 0, -0.5], c: C.DOR, ch: 's', jit: 0 });
        });
      for (const s of [-1, 1])
        b.group({ p: [s * (pw / 2 + 2.6), F + H - 1.6, ZF + 0.45], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 4.5, POUR)
        );
    }
    {
      const xi = (L >= 4 ? XA : X) + 1.2,
        z1 = ZB + 1.8,
        rise = T - F;
      b.add(K.box(8, F, rise * 1.5 + 6), { p: [xi + 2.6, F / 2, z1 + rise * 0.7], c: C.MAR, c2: C.MARD, jit: 0.02 });
      CEL.monte(b, { s: 1, xi, xb: X + 0.5, w: 2.8, z0: Math.min(ZP - 1, z1 + rise * 1.45), z1, y0: F, y1: T });
    }
    if (L >= 6) CEL.cristalFl(parts, 945, [0, topD + 3.6, az], 1.6);
    // ---- praticable : les murs, la colonnade, les vitrines, la balustrade de la terrasse (cercles à étage) ; le sol, le perron, la terrasse, l'escalier (rectangles)
    const col = [],
      marche = [],
      WS = L >= 4 ? 2 * XA + 9 : 2 * X + 9,
      DS = ZP + 2 - (ZB - 2),
      zc = (ZP + 2 + ZB - 2) / 2,
      y0 = F - 0.3,
      y1 = T - 0.6;
    AUT.mur(col, -X, ZB + 0.3, X, ZB + 0.3, 0.9, y0, y1);
    for (const s of [-1, 1]) {
      AUT.mur(col, s * (X - 0.3), ZB, s * (X - 0.3), ZF, 0.9, y0, y1);
      AUT.mur(col, s * (pw / 2 + 0.1), ZF - 0.3, s * X, ZF - 0.3, 0.9, y0, y1);
    }
    const nc = 2 * Math.round(4 * g);
    for (let i = 0; i < nc; i++)
      col.push([-X + 1 + ((2 * X - 2) * i) / (nc - 1), ZP - 0.9, 0.55 * Math.pow(g, 0.7) * 1.5, y0, F + H]);
    for (const P of PV) {
      if (P.et !== undefined) continue;
      if (P.k === 'couronne') col.push([0, az, LY.rc + 0.3, y0, F + 3]);
      else col.push([P.x, P.z, 1.15, y0, F + 2.5]);
    }
    AUT.mur(col, -X - 0.5, ZB - 0.5, X + 0.5, ZB - 0.5, 0.45, T - 0.1, T + 1.1);
    AUT.mur(col, -X - 0.5, ZP - 0.5, X + 0.5, ZP - 0.5, 0.45, T - 0.1, T + 1.1);
    AUT.mur(col, -X - 0.5, ZB - 0.5, -X - 0.5, ZP - 0.5, 0.45, T - 0.1, T + 1.1);
    AUT.mur(col, X + 0.5, ZB + 3, X + 0.5, ZP - 0.5, 0.45, T - 0.1, T + 1.1);
    if (L >= 4)
      for (const s of [-1, 1])
        AUT.cadre(col, s > 0 ? X : -XA, s > 0 ? XA : -X, ZB + 1, ZF - 2 * g, 0.9, y0, F + HA + 1, s > 0 ? 'g' : 'd');
    if (L >= 3) col.push([0, az, 7 * g + 0.8, T - 0.1, T + 60]);
    marche.push([-WS / 2, WS / 2, zc - DS / 2, zc + DS / 2, F, F]);
    marche.push(AUT.perron(zc + DS / 2, 2 * X - 6, F));
    AUT.socle(col, marche, -WS / 2, WS / 2, zc - DS / 2, zc + DS / 2, F, 2 * X - 6, 0.8, F / 2.4, F / 1.2);
    marche.push([-X - 0.5, X + 0.5, ZB - 0.5, ZP - 0.5, T, T]);
    {
      const xi = (L >= 4 ? XA : X) + 1.2,
        z1 = ZB + 1.8,
        rise = T - F;
      marche.push(
        ...AUT.monte({ s: 1, xi, xb: X + 0.5, w: 2.8, z0: Math.min(ZP - 1, z1 + rise * 1.45), z1, y0: F, y1: T })
      );
    }
    return {
      parts: [
        { name: 'body', b },
        { name: 'dedans', b: d, parent: 'body' }
      ].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      marche,
      pieces: PV,
      porte: [0, ZP + 8],
      lab: [0, Math.max(topD, T + 5) + 2, -3],
      rad: (L >= 4 ? 23 : 19) * g
    };
  };

  // vu de l'ancien « mus.pieces » (gfx/models/musee.js), refait pour le musée céleste : mêmes places (lay), cônes de lumière jusqu'au plafond
  MODELS['mus.pieces'] = ctx => {
    const { PI, C } = CEL,
      LY = lay(Math.max(1, Math.min(6, Math.round(+ctx.l || 1)))),
      { F, H, ZB } = LY,
      b = K.make(621),
      et = K.make(622),
      vus = new Set(ctx.f || []),
      st = ctx.st || [],
      voile = [
        [0.3, 0],
        [0.33, 0.06],
        [0.3, 0.26],
        [0.24, 0.5],
        [0.15, 0.68],
        [0.05, 0.77],
        [0, 0.78]
      ],
      PCOL = {
        feu: K.EL.feu.main,
        eau: K.EL.eau.main,
        bois: K.EL.bois.main,
        terre: K.EL.terre.main,
        elec: K.EL.elec.main,
        vent: K.EL.vent.main,
        relique: 0xffcf5a,
        couronne: 0xffe08a,
        sceau: 0xff9d5c
      },
      cone = (x, y0, y1, z, r, c) =>
        b.add(K.cyl(0.08, r, y1 - y0, 12, { open: true }), {
          p: [x, (y0 + y1) / 2, z],
          c: K.shade(c, 0.12),
          c2: K.shade(c, 0.3),
          ch: 'x',
          jit: 0
        }),
      etoile = (r1, r2, n) => {
        const o = [];
        for (let i = 0; i < 2 * n; i++)
          o.push([
            Math.cos(PI / 2 + (i * PI) / n) * (i % 2 ? r2 : r1),
            Math.sin(PI / 2 + (i * PI) / n) * (i % 2 ? r2 : r1)
          ]);
        return o;
      },
      plaque = (g, contour, th, o) =>
        g.group({ p: o.p }, q =>
          q.add(K.prism(contour, th), {
            p: [0, 0, -th / 2],
            r: [PI / 2, 0, 0],
            s: [1, 1, -1],
            c: o.c,
            c2: o.c2,
            ch: o.ch,
            jit: o.jit
          })
        );
    for (const P of LY.P) {
      if (P.et !== undefined) {
        const S = st[P.et] || ['feu', 0],
          E = K.EL[S[0]] || K.EL.feu,
          on = !!S[1];
        b.add(
          K.face([
            [P.x - 1.2, P.y - 2.3, ZB + 0.63],
            [P.x + 1.2, P.y - 2.3, ZB + 0.63],
            [P.x + 1.2, P.y + 1.3, ZB + 0.63],
            [P.x - 1.2, P.y + 1.3, ZB + 0.63]
          ]),
          { c: on ? E.deep : 0x24202c, c2: on ? E.dark : 0x3a3444, jit: 0 }
        );
        if (on) {
          plaque(et, etoile(0.5, 0.22, 5), 0.12, { p: [P.x, P.y, P.z], c: E.main, c2: E.light, ch: 's', jit: 0 });
          et.add(K.oct(0.14), { p: [P.x, P.y, P.z + 0.08], c: E.glow, ch: 'g', jit: 0 });
          et.add(K.torus(0.68, 0.025, 3, 8), { p: [P.x, P.y, P.z - 0.04], c: E.light, ch: 'g', jit: 0 });
          cone(P.x, F + 0.85, F + H - 0.1, P.z, 0.6, E.main);
        } else plaque(et, etoile(0.46, 0.2, 5), 0.1, { p: [P.x, P.y, P.z], c: 0x8a847a, c2: 0xaaa498, jit: 0 });
        continue;
      }
      const c = PCOL[P.k] || 0xffcf5a;
      if (vus.has(P.k)) {
        const r = MODELS['lob.butin']({ kind: P.k });
        b.use(r.parts[0].b, { p: [P.x, P.y, P.z], r: [0, P.ry, 0] });
        cone(P.x, P.y - 0.05, F + H - 0.1, P.z, P.k === 'couronne' ? 0.75 : 0.52, c);
        b.add(K.cyl(0.36, 0.36, 0.01, 8), { p: [P.x, P.y + 0.01, P.z], c: K.shade(c, 0.3), ch: 'x', jit: 0 });
      } else {
        b.add(K.lathe(voile, 8), { p: [P.x, P.y, P.z], c: 0x45365e, c2: 0x7d6c9e, jit: 0.04 });
        b.add(K.torus(0.215, 0.022, 3, 8), {
          p: [P.x, P.y + 0.52, P.z],
          r: [PI / 2, 0, 0],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
      }
    }
    return {
      parts: [
        { name: 'body', b },
        {
          name: 'etoiles',
          b: et,
          parent: 'body',
          pivot: [0, F + 2.4, ZB + 1.3],
          anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.3 }]
        }
      ],
      bake: {},
      vus: [...vus]
    };
  };
  MODELS['vil.musee'] = MODELS['cel.musee'];
}
