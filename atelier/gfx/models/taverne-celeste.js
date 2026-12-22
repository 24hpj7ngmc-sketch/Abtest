// MAQUETTE (master créa, 5/12/2026) : LA TAVERNE CÉLESTE (MODELS['cel.taverne']) — la Taverne refaite aussi imposante que la Citadelle des portails.
// Deux fois plus grande que l'ancienne (≈ 34 m de large), céleste (marbre blanc, or, vitraux violets) mais elle garde sa touche de taverne :
// les tonneaux géants cerclés d'or, l'enseigne à la chope qui se balance, la grande cheminée, le comptoir, la roue à aubes qui tourne sous le filet d'hydromel.
// On y entre (la grande porte côté +Z) et on y monte : un grand escalier dehors (côté +X) mène à la terrasse du toit.
// GÉANTS : g = 1 + 0,1 × (niveau − 1) (GEANT_G.taverne), s = 8/7 × g : ≈ 40 m au niveau 1, ≈ 60 m au niveau 6. Les masses suivent s ; les colonnes, fenêtres, tonneaux, tables, marches (0,3 m)
// et balustres gardent leur taille et se multiplient. Praticable : col, marche (escalier côté +X jusqu'à la terrasse), et ce que le jeu lit : defis, records, voir, trophees.
// ctx.lvl (1 à 6) — chaque niveau ajoute quelque chose :
//   1 le socle, la grande salle et son portique à six colonnes, la terrasse à balustres, le grand escalier, les tonneaux géants, la roue, l'enseigne
//   2 la tonnelle à la vigne et les lampions sur la terrasse
//   3 la tour de la brasserie, sa cuve d'or qui fume et l'aqueduc qui verse l'hydromel sur la roue
//   4 le pavillon des records sur la terrasse (rotonde à colonnes, dôme doré)
//   5 le dôme de la tour et ses bannières violettes
//   6 tout l'or (chapiteaux, frise), le lustre, le cristal qui flotte au-dessus du pavillon avec son anneau
// ctx.coupe = 1 : sans la façade ni le plafond, pour voir la salle (maquette seulement).
{
  const PI = Math.PI,
    TWO = 2 * PI;
  const MAR = 0xf6f0e4,
    MARD = 0xddd6c9,
    MARB = 0xc9c1b2,
    DOR = 0xe6b84a,
    DORL = 0xffd970,
    VIT = 0x9c6bff,
    VITL = 0xd6bcff,
    NUIT = 0x2a2f5a,
    NUITL = 0x3a3f72,
    BOIS = 0xe9d9b8,
    BOISD = 0xcdb68c,
    HYD = 0xffb347,
    HYDL = 0xffe2a0,
    FEU = 0xff7a2a,
    FEUL = 0xffd36b,
    VIG = 0x4f8a55,
    VIGD = 0x2f5e3a,
    RAISIN = 0x7a4fd6,
    FUM = 0xc9ccd6,
    FUML = 0xf2f3f7;
  const arc = (cx, cy, r, t0, t1, n) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    return o;
  };
  const plat = (b, poly, z0, d, o) =>
    b.add(
      K.prism(
        poly.map(p => [p[0], -p[1]]),
        d,
        { y0: z0 }
      ),
      Object.assign({ r: [PI / 2, 0, 0] }, o)
    );
  const archP = (hw, hh, n) =>
    [
      [-hw, 0],
      [hw, 0]
    ].concat(arc(0, hh, hw, 0, PI, n));
  const colonne = (b, p, h, r, or) =>
    b.group({ p }, b => {
      b.add(K.box(r * 2.7, 0.34, r * 2.7), { p: [0, 0.17, 0], c: MARD, jit: 0.02 });
      b.add(K.cyl(r * 1.05, r * 1.18, 0.22, 10), { p: [0, 0.45, 0], c: or ? DOR : MAR, ch: or ? 's' : 'm', jit: 0 });
      b.add(K.cyl(r * 0.86, r, h - 0.96, 10, { open: true }), {
        p: [0, 0.56 + (h - 0.96) / 2, 0],
        c: MARD,
        c2: MAR,
        jit: 0.02
      });
      b.add(K.cyl(r * 1.3, r * 0.88, 0.26, 10), {
        p: [0, h - 0.53, 0],
        c: or ? DOR : MAR,
        c2: or ? DORL : undefined,
        ch: or ? 's' : 'm',
        jit: 0
      });
      b.add(K.box(r * 2.8, 0.3, r * 2.8), {
        p: [0, h - 0.15, 0],
        c: or ? DOR : MAR,
        c2: or ? DORL : undefined,
        ch: or ? 's' : 'm',
        jit: 0.02
      });
    });
  // une rangée de balustres de (x0, z0) à (x1, z1) à la hauteur y (main courante dorée si or)
  const balustrade = (b, x0, z0, x1, z1, y, or) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(2, Math.round(L / 0.75)),
      a = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      b.add(K.cyl(0.07, 0.11, 0.85, 5), { p: [x0 + (x1 - x0) * t, y + 0.5, z0 + (z1 - z0) * t], c: MAR, jit: 0 });
    }
    b.add(K.box(0.3, 0.14, L + 0.3), {
      p: [(x0 + x1) / 2, y + 1.0, (z0 + z1) / 2],
      r: [0, a, 0],
      c: or ? DOR : MAR,
      c2: or ? DORL : undefined,
      ch: or ? 's' : 'm',
      jit: 0
    });
    b.add(K.box(0.36, 0.12, L + 0.3), { p: [(x0 + x1) / 2, y + 0.06, (z0 + z1) / 2], r: [0, a, 0], c: MARD, jit: 0 });
  };
  // une fenêtre en plein cintre (dans le plan XY local, face +Z)
  const fenetre = (b, p, ry, hw, hh, or) =>
    b.group({ p, r: [0, ry || 0, 0] }, g => {
      plat(g, archP(hw + 0.22, hh + 0.2, 8), 0, 0.12, {
        p: [0, -0.1, 0],
        c: or ? DOR : MARD,
        ch: or ? 's' : 'm',
        jit: 0
      });
      plat(g, archP(hw, hh, 8), 0.1, 0.05, { c: VIT, c2: VITL, ch: 'g', jit: 0 });
      g.add(K.box(0.07, hh + hw - 0.1, 0.05), { p: [0, (hh + hw) / 2, 0.17], c: or ? DOR : MARD, jit: 0 });
      g.add(K.box(hw * 2 - 0.1, 0.07, 0.05), { p: [0, hh * 0.62, 0.17], c: or ? DOR : MARD, jit: 0 });
    });
  // un tonneau couché, axe le long de Z (ry pour tourner), cerclé d'or
  const tonneau = (b, p, R, L, ry, cel, lo) =>
    b.group({ p, r: [0, ry || 0, 0] }, g => {
      const prof = [
        [R * 0.84, -L / 2],
        [R * 0.96, -L / 4],
        [R, 0],
        [R * 0.96, L / 4],
        [R * 0.84, L / 2]
      ];
      g.add(
        K.lathe(
          prof.map(q => [q[0], q[1]]),
          lo ? 10 : 14
        ),
        { r: [PI / 2, 0, 0], c: cel ? BOISD : 0x9b6b3f, c2: cel ? BOIS : 0xb98450, jit: 0.02 }
      );
      for (const t of lo ? [-0.3, 0.3] : [-0.42, -0.2, 0.2, 0.42])
        g.add(K.torus(R * (Math.abs(t) > 0.3 ? 0.9 : 0.985), R * 0.05, lo ? 3 : 4, lo ? 10 : 16), {
          p: [0, 0, t * L],
          c: DOR,
          c2: DORL,
          ch: 's',
          jit: 0
        });
      for (const s of [-1, 1])
        g.add(K.cyl(R * 0.8, R * 0.8, 0.06, 14), {
          p: [0, 0, (s * L) / 2],
          r: [PI / 2, 0, 0],
          c: cel ? BOIS : 0xb98450,
          jit: 0
        });
      g.add(K.cyl(R * 0.1, R * 0.12, R * 0.3, 6), {
        p: [0, -R * 0.35, L / 2 + R * 0.12],
        r: [PI / 2, 0, 0],
        c: DOR,
        ch: 's',
        jit: 0
      });
      if (cel) g.add(K.oct(R * 0.12), { p: [0, R * 0.3, L / 2 + 0.06], c: VIT, ch: 'g', jit: 0 });
    });
  // une chope (pour l'enseigne et le fronton), dans le plan XY, haute de h
  const chope = (b, p, h, c, cl) =>
    b.group({ p }, g => {
      g.add(K.cyl(h * 0.34, h * 0.3, h, 10), { p: [0, h / 2, 0], c, c2: cl, ch: 's', jit: 0 });
      g.add(K.torus(h * 0.24, h * 0.06, 5, 10, PI), {
        p: [h * 0.33, h * 0.5, 0],
        r: [0, 0, -PI / 2],
        c,
        ch: 's',
        jit: 0
      });
      for (const [dx, dy, r] of [
        [0, 1.02, 0.3],
        [0.16, 0.98, 0.2],
        [-0.16, 0.99, 0.22]
      ])
        g.add(K.ico(h * r, 1), { p: [dx * h, dy * h, 0], s: [1, 0.6, 1], c: 0xfff6e0, c2: 0xffffff, jit: 0.03 });
    });
  const dome = (b, y, R, ner, crist) => {
    const Q = R * 0.22,
      prof = [
        [R, y - 0.05],
        [R * 0.99, y + 0.5 * Q],
        [R * 0.9, y + 1.5 * Q],
        [R * 0.7, y + 2.7 * Q],
        [R * 0.45, y + 3.5 * Q],
        [R * 0.2, y + 3.9 * Q],
        [0.2 * R, y + 4.0 * Q]
      ];
    b.add(K.lathe(prof, 16), { c: DOR, c2: DORL, ch: 's', jit: 0.03 });
    if (ner)
      for (let j = 0; j < 8; j++) {
        const t = (j * TWO) / 8;
        b.add(
          K.tube(
            prof
              .slice(1)
              .map(q => [Math.sin(t) * (q[0] * 1.03 + 0.04), q[1] + 0.03, Math.cos(t) * (q[0] * 1.03 + 0.04)]),
            0.06,
            3
          ),
          { c: DORL, ch: 's', jit: 0 }
        );
      }
    b.add(K.cyl(0.2 * R, 0.24 * R, 1.4 * Q, 8), { p: [0, y + 4.7 * Q, 0], c: MAR, jit: 0.02 });
    b.add(K.cone(0.28 * R, 0.9 * Q, 8), { p: [0, y + 5.8 * Q, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
    if (crist) b.add(K.oct(0.16 * R), { p: [0, y + 6.6 * Q, 0], s: [1, 1.6, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
    return y + 6.3 * Q;
  };
  const banniere = (b, p, ry, h) =>
    b.group({ p, r: [0, ry || 0, 0] }, g => {
      g.add(K.box(1.5, 0.1, 0.1), { p: [0, 0, 0.15], c: DOR, ch: 's', jit: 0 });
      plat(
        g,
        [
          [-0.65, 0],
          [0.65, 0],
          [0.65, -h],
          [0, -h - 0.5],
          [-0.65, -h]
        ],
        0.12,
        0.06,
        { c: 0x6a3fd0, c2: VIT, jit: 0 }
      );
      g.add(K.oct(0.22), { p: [0, -h * 0.45, 0.22], c: DORL, ch: 's', jit: 0 });
    });

  MODELS['cel.taverne'] = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.1,
      s = (8 / 7) * g,
      r2 = Math.sqrt(s),
      or = L >= 6,
      coupe = +ctx.coupe === 1,
      b = K.make(811),
      d = K.make(817),
      parts = [];
    // ---- mesures ----
    const F = 1.2 + 0.4 * s, // le sol de la salle (haut du socle)
      X = 11 * s, // demi-largeur de la salle
      ZB = -10 * s, // le fond
      ZF = 5 * s, // la façade
      HW = 9.5 * s, // hauteur des murs
      T = F + HW + 0.9, // le sol de la terrasse (haut de la corniche)
      ZP = 11.3 * s, // l'avant du portique
      XS = X + 1.2, // l'escalier dehors commence là (côté +X)
      DW = 2.6 * r2, // demi-largeur de la porte
      DH = 6.6 * r2, // hauteur de la porte
      nPer = Math.max(2, Math.ceil(F / 0.35)), // les marches du perron (0,35 m)
      ZS = 12.4 * s, // le bord avant du socle
      ZPer = ZS + nPer * 0.75, // le pied du perron
      RX = -X - 2.2 * s, // la roue à aubes (côté −X, vers le fond)
      RY = F + 3.4 * s,
      RZ = -5.5 * s,
      RR = 3.0 * s,
      zc = (ZF + ZB) / 2; // le milieu de la salle
    // ---- le socle : trois gradins, le grand perron ----
    {
      const h1 = F * 0.36,
        h2 = F * 0.36,
        h3 = F - h1 - h2;
      b.add(K.box(35 * s, h1, 29 * s), { p: [0, h1 / 2, -0.5 * s], c: MARB, c2: MARD, jit: 0.02 });
      b.add(K.box(33.4 * s, h2, 27.4 * s), { p: [0, h1 + h2 / 2, -0.5 * s], c: MARD, c2: MAR, jit: 0.02 });
      b.add(K.box(31.8 * s, h3, 25.8 * s), { p: [0, h1 + h2 + h3 / 2, -0.5 * s], c: MAR, jit: 0.02 });
      for (const q of [-1, 1]) {
        b.add(K.box(32 * s, 0.1, 0.3), { p: [0, F - 0.01, -0.5 * s + q * 12.95 * s], c: DOR, ch: 's', jit: 0 }); // le liseré d'or du socle
        b.add(K.box(0.3, 0.1, 26.2 * s), { p: [q * 15.95 * s, F - 0.01, -0.5 * s], c: DOR, ch: 's', jit: 0 });
      }
      for (let i = 0; i < nPer; i++)
        b.add(K.box(14 * s + i * 0.8, F - (i * F) / nPer, 0.75), {
          p: [0, (F - (i * F) / nPer) / 2, ZS + 0.38 + i * 0.75],
          c: i % 2 ? MARD : MAR,
          jit: 0.02
        });
    }
    // ---- la grande salle ----
    b.add(K.box(2 * X, 0.12, ZF - ZB), { p: [0, F + 0.06, zc], c: MARD, c2: MAR, jit: 0.02 }); // dallage
    b.add(K.cyl(3.2 * s, 3.2 * s, 0.03, 16), { p: [0, F + 0.14, zc], c: DOR, c2: DORL, ch: 's', jit: 0 }); // la rose d'or au sol
    b.add(K.cyl(2.6 * s, 2.6 * s, 0.04, 16), { p: [0, F + 0.15, zc], c: MAR, jit: 0 });
    b.add(K.oct(0.6 * s), { p: [0, F + 0.2, zc], s: [1, 0.15, 1], c: VIT, ch: 'g', jit: 0 });
    b.add(K.box(2 * X, HW, 0.6), { p: [0, F + HW / 2, ZB + 0.3], c: MARD, c2: MAR, jit: 0.02 }); // le mur du fond
    const nfw = Math.round(3 * s);
    for (const q of [-1, 1]) {
      b.add(K.box(0.6, HW, ZF - ZB), { p: [q * (X - 0.3), F + HW / 2, zc], c: MARD, c2: MAR, jit: 0.02 });
      for (let i = 0; i < nfw; i++)
        fenetre(
          b,
          [q * (X + 0.02), F + 2.6 * r2, ZB + ((ZF - ZB) * (i + 0.5)) / nfw],
          (q * PI) / 2,
          1.0 * r2,
          3.6 * r2,
          or
        ); // fenêtres des côtés
      for (const z of [ZB, ZF]) b.add(K.box(1.1, HW + 0.2, 1.1), { p: [q * X, F + HW / 2, z], c: MAR, jit: 0.02 }); // chaînes d'angle
    }
    if (!coupe) {
      // la façade : deux pans, le linteau et la lunette au-dessus de la porte
      for (const q of [-1, 1]) {
        b.add(K.box(X - DW, HW, 0.6), {
          p: [q * (DW + (X - DW) / 2), F + HW / 2, ZF - 0.3],
          c: MARD,
          c2: MAR,
          jit: 0.02
        });
        fenetre(b, [q * (DW + (X - DW) / 2), F + 2.6 * r2, ZF + 0.02], 0, 1.1 * r2, 3.8 * r2, or);
        b.add(K.box(0.7, DH, 0.3), { p: [q * (DW + 0.15), F + DH / 2, ZF + 0.12], c: DOR, c2: DORL, ch: 's', jit: 0 }); // piédroits dorés
      }
      b.add(K.box(2 * DW + 0.2, HW - DH, 0.6), {
        p: [0, F + DH + (HW - DH) / 2, ZF - 0.3],
        c: MARD,
        c2: MAR,
        jit: 0.02
      });
      const lr = Math.min(DW * 0.65, HW - DH - 0.6);
      b.group({ p: [0, F + DH, ZF + 0.02] }, gg => {
        plat(
          gg,
          [
            [-lr, 0],
            [lr, 0]
          ].concat(arc(0, 0, lr, 0, PI, 10)),
          0,
          0.06,
          { c: VIT, c2: VITL, ch: 'g', jit: 0 }
        );
        gg.add(K.torus(lr + 0.15, 0.16, 4, 18, PI), { p: [0, 0, 0.1], c: DOR, c2: DORL, ch: 's', jit: 0 });
      });
      b.add(K.box(2 * X + 1.2, 0.9, ZF - ZB + 1.2), { p: [0, F + HW + 0.45, zc], c: MAR, jit: 0.02 }); // la corniche = le plafond
      b.add(K.box(2 * X + 1.3, 0.22, ZF - ZB + 1.3), { p: [0, F + HW + 0.2, zc], c: DOR, c2: DORL, ch: 's', jit: 0 });
    }
    // ---- dedans : le comptoir et les tonneaux à gauche, la cheminée au fond, les tables à droite ----
    const CX = -6.8 * s,
      nch = Math.round(4 * s);
    d.add(K.box(1.3, 1.25, 9 * s), { p: [CX, F + 0.62, zc], c: MARD, c2: MAR, jit: 0.02 });
    d.add(K.box(1.6, 0.14, 9 * s + 0.3), { p: [CX, F + 1.32, zc], c: DOR, c2: DORL, ch: 's', jit: 0.02 });
    for (let i = 0; i < nch; i++) chope(d, [CX, F + 1.39, zc + (i - (nch - 1) / 2) * 2.2], 0.35, DOR, DORL);
    const nb = Math.min(Math.floor((ZF - ZB - 4) / 2.2), Math.round(5 * s));
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < nb; i++)
        tonneau(d, [-X + 1.4, F + 0.75 + r * 1.42, zc + (i - (nb - 1) / 2) * 2.2], 0.68, 1.5, PI / 2, true, true);
    d.add(K.box(0.3, 3, nb * 2.2 + 1), { p: [-X + 2.4, F + 1.5, zc], c: BOISD, jit: 0 });
    // la grande cheminée de marbre, le mur des records au-dessus, le manteau (la place des trophées)
    d.add(K.box(7 * s, 5.6 * s, 1.4 * s), { p: [0, F + 2.8 * s, ZB + 1.3 * s], c: MAR, c2: 0xfffaf0, jit: 0.02 });
    plat(d, archP(2.2 * s, 1.5 * s, 10), ZB + 2.0 * s, 0.1, { p: [0, F, 0], c: 0x3b2a2a, jit: 0 });
    d.add(K.ico(0.9 * s, 1), {
      p: [-0.5 * s, F + 0.6 * s, ZB + 1.7 * s + 0.4],
      s: [1, 1.4, 0.8],
      c: FEU,
      c2: FEUL,
      ch: 'g',
      jit: 0.08
    });
    d.add(K.ico(0.7 * s, 1), {
      p: [0.6 * s, F + 0.5 * s, ZB + 1.7 * s + 0.4],
      s: [1, 1.5, 0.8],
      c: FEU,
      c2: FEUL,
      ch: 'g',
      jit: 0.08
    });
    d.add(K.box(7.8 * s, 0.3, 1.9 * s), { p: [0, F + 4.2 * s, ZB + 1.5 * s], c: DOR, c2: DORL, ch: 's', jit: 0 }); // le manteau
    plat(
      d,
      [
        [-3.2 * s, 0],
        [3.2 * s, 0],
        [3.2 * s, 2.6 * s],
        [-3.2 * s, 2.6 * s]
      ],
      ZB + 0.62,
      0.05,
      { p: [0, F + 5.8 * s, 0], c: NUIT, c2: NUITL, jit: 0 }
    ); // le mur des records
    d.add(K.box(6.6 * s, 0.14, 0.08), { p: [0, F + 5.8 * s - 0.04, ZB + 0.72], c: DORL, ch: 's', jit: 0 });
    d.add(K.box(6.6 * s, 0.14, 0.08), { p: [0, F + 8.4 * s + 0.04, ZB + 0.72], c: DORL, ch: 's', jit: 0 });
    // les tables : deux colonnes, autant de rangées qu'il en tient
    const TXs = [2.6 * s, 6.0 * s],
      nr = Math.max(2, Math.round(2.6 * s)),
      TZ0 = ZB + 4.2 * s,
      TZ1 = ZF - 3.2,
      TB = [];
    for (const x of TXs) for (let i = 0; i < nr; i++) TB.push([x, TZ0 + ((TZ1 - TZ0) * i) / (nr - 1)]);
    for (const [x, z] of TB) {
      d.add(K.cyl(0.9, 0.9, 0.12, 12), { p: [x, F + 1.0, z], c: MAR, c2: 0xfffaf0, jit: 0 });
      d.add(K.cyl(0.92, 0.92, 0.05, 12), { p: [x, F + 1.07, z], c: DOR, ch: 's', jit: 0 });
      d.add(K.cyl(0.14, 0.3, 0.95, 6), { p: [x, F + 0.47, z], c: MARD, jit: 0 });
      for (let k = 0; k < 3; k++) {
        const a = (k * TWO) / 3 + 0.4;
        d.add(K.cyl(0.32, 0.26, 0.62, 8), {
          p: [x + Math.sin(a) * 1.35, F + 0.31, z + Math.cos(a) * 1.35],
          c: BOISD,
          c2: BOIS,
          jit: 0
        });
      }
      chope(d, [x + 0.3, F + 1.1, z], 0.3, DOR, DORL);
    }
    // le tableau des défis (mur de droite, vu de dedans) : un cadre de bois doré, la toile est peinte par le jeu
    const DEF = { x: X - 0.7, y: F + 3.4, z: zc, ry: -PI / 2, w: 4.8, h: 2.4 },
      REC = { x: 0, y: F + 7.1 * s, z: ZB + 0.78, ry: 0, w: 5.6 * s, h: 2.6 * s - 0.1 };
    d.add(K.box(0.14, DEF.h + 0.5, DEF.w + 0.5), { p: [X - 0.67, DEF.y, zc], c: DOR, c2: DORL, ch: 's', jit: 0 });
    if (or) {
      d.add(K.torus(1.6 * r2, 0.1, 4, 18), {
        p: [0, F + 7.2 * s, zc],
        r: [PI / 2, 0, 0],
        c: DOR,
        c2: DORL,
        ch: 's',
        jit: 0
      });
      for (let k = 0; k < 8; k++) {
        const a = (k * TWO) / 8;
        d.add(K.oct(0.16), {
          p: [Math.sin(a) * 1.6 * r2, F + 7.45 * s, zc + Math.cos(a) * 1.6 * r2],
          s: [1, 1.6, 1],
          c: FEUL,
          ch: 'g',
          jit: 0
        });
      }
      d.add(K.oct(0.45), { p: [0, F + 6.6 * s, zc], s: [1, 1.8, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
      d.add(K.cyl(0.04, 0.04, 1.8 * s, 4), { p: [0, F + 8.4 * s + 0.9, zc], c: DOR, jit: 0 });
    }
    // ---- le portique : des colonnes tous les ≈ 3,8 m, l'entablement, le fronton à la chope d'or ----
    const nCol = Math.round((2 * X - 2) / 3.8) + 1;
    if (!coupe) {
      for (let i = 0; i < nCol; i++)
        colonne(b, [-X + 1 + ((2 * X - 2) * i) / (nCol - 1), F, ZP - 0.9], HW, 0.55 * r2, or);
      b.add(K.box(2 * X + 1.2, 0.9, ZP - ZF + 0.6), { p: [0, F + HW + 0.45, (ZP + ZF) / 2], c: MAR, jit: 0.02 });
      b.add(K.box(2 * X + 1.3, 0.3, 0.3), { p: [0, F + HW + 0.15, ZP + 0.2], c: DOR, c2: DORL, ch: 's', jit: 0 });
      const yf = T,
        hf = 3.4 * s;
      plat(
        b,
        [
          [-X - 0.6, 0],
          [X + 0.6, 0],
          [0, hf]
        ],
        ZP - 0.7,
        0.8,
        { p: [0, yf, 0], c: MAR, c2: 0xfffaf0, jit: 0.02 }
      );
      plat(
        b,
        [
          [-X + 0.6, 0.35],
          [X - 0.6, 0.35],
          [0, hf - 0.6]
        ],
        ZP + 0.1,
        0.05,
        { p: [0, yf, 0], c: NUIT, c2: NUITL, jit: 0 }
      );
      b.add(K.box(2 * (X + 0.7), 0.25, 1.1), { p: [0, yf + 0.12, ZP - 0.3], c: DOR, c2: DORL, ch: 's', jit: 0 });
      for (const q of [-1, 1])
        b.add(K.box(Math.hypot(X + 0.6, hf) + 0.2, 0.25, 1.0), {
          p: [(q * (X + 0.6)) / 2, yf + hf / 2, ZP - 0.3],
          r: [0, 0, -q * Math.atan2(hf, X + 0.6)],
          c: DOR,
          c2: DORL,
          ch: 's',
          jit: 0
        });
      chope(b, [-0.2, yf + 0.55, ZP + 0.2], 1.7 * s, DOR, DORL);
      for (const q of [-1, 1]) b.add(K.oct(0.3), { p: [q * 3.2 * s, yf + 1.2, ZP + 0.2], c: VIT, ch: 'g', jit: 0 });
      b.add(K.oct(0.45), { p: [0, yf + hf + 0.4, ZP - 0.3], s: [1, 1.5, 1], c: DOR, c2: DORL, ch: 's', jit: 0 });
      for (const q of [-1, 1])
        b.add(K.cone(0.35, 1.0, 6), { p: [q * (X + 0.5), yf + 0.75, ZP - 0.3], c: DOR, ch: 's', jit: 0 });
    }
    // ---- la terrasse : la balustrade (ouverte sur l'escalier, à l'angle arrière droit) ----
    if (!coupe) {
      balustrade(b, -X - 0.5, ZB - 0.5, -X - 0.5, ZP - 0.9, T, or);
      balustrade(b, -X - 0.5, ZB - 0.5, X - 3.2 * s, ZB - 0.5, T, or);
      balustrade(b, X + 0.5, ZB + 3.2 * s, X + 0.5, ZP - 0.9, T, or);
      for (const [x, z] of [
        [-X - 0.5, ZB - 0.5],
        [X + 0.5, ZB + 3.2 * s],
        [X - 3.2 * s, ZB - 0.5]
      ]) {
        b.add(K.box(0.6, 1.4, 0.6), { p: [x, T + 0.7, z], c: MAR, jit: 0 });
        b.add(K.oct(0.25), { p: [x, T + 1.65, z], c: or ? DORL : VIT, ch: or ? 's' : 'g', jit: 0 });
      }
    }
    // ---- le grand escalier dehors (côté +X) : du perron jusqu'à la terrasse, vers le fond (marches de 0,3 m) ----
    const SZ0 = 7.5 * s,
      SZ1 = ZB + 2.2,
      SW = 3;
    {
      const n = Math.round((T - F) / 0.32);
      for (let i = 0; i < n; i++) {
        const y = F + ((T - F) * (i + 1)) / n,
          z = SZ0 + ((SZ1 - SZ0) * (i + 0.5)) / n;
        b.add(K.box(SW, y - F, Math.abs(SZ1 - SZ0) / n + 0.02), {
          p: [XS + SW / 2, (y + F) / 2, z],
          c: i % 2 ? MAR : MARD,
          jit: 0
        });
      }
      b.add(K.box(SW + 0.4, T - F, 2.2), { p: [XS + SW / 2, (F + T) / 2, SZ1 - 1.1], c: MARD, c2: MAR, jit: 0.02 }); // le palier sur sa pile
      b.add(K.box(SW + 0.6, 0.3, 2.4), { p: [XS + SW / 2, T - 0.15, SZ1 - 1.1], c: MAR, jit: 0 });
      b.add(K.box(XS - X + 0.5, 0.3, 2.4), { p: [(X - 0.5 + XS) / 2, T - 0.15, SZ1 - 1.1], c: MAR, jit: 0 }); // le pont jusqu'à la terrasse
      b.add(
        K.tube(
          [
            [XS + SW + 0.1, F + 1.0, SZ0],
            [XS + SW + 0.1, T + 1.0, SZ1],
            [XS + SW + 0.1, T + 1.0, SZ1 - 2.2]
          ],
          0.07,
          4
        ),
        { c: DOR, ch: 's', jit: 0 }
      );
      const nm = Math.round(Math.abs(SZ1 - SZ0) / 1.8);
      for (let i = 0; i <= nm; i++) {
        const t = i / nm;
        b.add(K.cyl(0.05, 0.05, 1.0, 4), {
          p: [XS + SW + 0.1, F + (T - F) * t + 0.5, SZ0 + (SZ1 - SZ0) * t],
          c: DOR,
          jit: 0
        });
      }
      b.add(K.box(0.6, 1.6, 0.6), { p: [XS + SW + 0.1, F + 0.8, SZ0 + 0.3], c: MAR, jit: 0 });
      b.add(K.oct(0.3), { p: [XS + SW + 0.1, F + 1.9, SZ0 + 0.3], c: VIT, ch: 'g', jit: 0 });
    }
    // ---- les tonneaux géants de chaque côté du perron (à gauche ; à droite, c'est l'escalier), et des petits autour ----
    const GX = -13.4 * s;
    for (const dz of [0, 6]) {
      b.add(K.box(3.6 * s, 0.6, 0.6), { p: [GX, F + 0.3, (7.2 - dz) * s - 1.6 * s], c: MARD, jit: 0 });
      b.add(K.box(3.6 * s, 0.6, 0.6), { p: [GX, F + 0.3, (7.2 - dz) * s + 1.6 * s], c: MARD, jit: 0 });
      tonneau(b, [GX, F + 0.6 + 1.4 * s, (7.2 - dz) * s], 1.75 * s, 4.4 * s, 0, true);
    }
    for (let i = 0; i < Math.round(3 * s); i++)
      tonneau(b, [GX - 0.5 - i * 1.7, F + 0.7, 11.4 * s], 0.68, 1.5, PI / 2, true, true);
    tonneau(b, [XS + 1.5, F + 1.0, ZS - 0.5], 0.95, 2.0, PI / 2, true); // un tonneau au pied de l'escalier
    // ---- l'enseigne : une chope d'or pendue à une potence, qui se balance ----
    {
      const px = -X - 0.6,
        py = F + HW - 0.6 * s,
        pz = ZP - 0.2,
        k = r2;
      b.add(K.box(3.2 * k, 0.22, 0.22), { p: [px - 1.5 * k, py, pz], c: DOR, c2: DORL, ch: 's', jit: 0 });
      b.add(
        K.tube(
          [
            [px - 0.1, py - 1.6 * k, pz],
            [px - 1.4 * k, py - 0.1, pz]
          ],
          0.08,
          4
        ),
        { c: DOR, ch: 's', jit: 0 }
      );
      const e = K.make(812),
        ex = px - 2.6 * k;
      e.group({ p: [ex, py, pz], s: [k, k, k] }, q => {
        q.add(K.cyl(0.04, 0.04, 0.9, 4), { p: [-0.4, -0.45, 0], c: DOR, jit: 0 });
        q.add(K.cyl(0.04, 0.04, 0.9, 4), { p: [0.4, -0.45, 0], c: DOR, jit: 0 });
        plat(
          q,
          [
            [-1.1, 0],
            [1.1, 0],
            [1.1, 1.9],
            [-1.1, 1.9]
          ],
          -0.08,
          0.16,
          { p: [0, -2.9, 0], c: NUIT, c2: NUITL, jit: 0 }
        );
        plat(
          q,
          [
            [-1.25, 0],
            [1.25, 0],
            [1.25, 2.1],
            [-1.25, 2.1]
          ],
          -0.04,
          0.08,
          { p: [0, -3.0, 0], c: DOR, ch: 's', jit: 0 }
        );
        chope(q, [-0.15, -2.6, 0.16], 1.2, DORL, 0xffffff);
      });
      parts.push({
        name: 'enseigne',
        b: e,
        parent: 'body',
        pivot: [ex, py, pz],
        anim: [{ k: 'rot', axis: 'x', amp: 0.12, sp: 1.3 }]
      });
    }
    // ---- la roue à aubes sous le filet d'hydromel, et son bassin ----
    {
      b.add(K.box(2.4, 1.0, 8 * s), { p: [RX, F + 0.2, RZ], c: MARD, c2: MAR, jit: 0.02 }); // le bassin
      b.add(K.box(1.9, 0.1, 7.5 * s), { p: [RX, F + 0.65, RZ], c: HYD, c2: HYDL, ch: 'g', jit: 0 });
      for (const q of [-1, 1])
        b.add(K.box(0.5, RY - F + 0.3, 0.5), { p: [RX + q * 0.95, (F + RY) / 2 + 0.1, RZ], c: MAR, jit: 0 });
      const w = K.make(813),
        na = Math.round(12 * s);
      w.add(K.torus(RR, 0.14, 4, 28), { p: [RX + 0.45, RY, RZ], r: [0, PI / 2, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
      w.add(K.torus(RR, 0.14, 4, 28), { p: [RX - 0.45, RY, RZ], r: [0, PI / 2, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
      w.add(K.torus(RR * 0.5, 0.1, 4, 16), { p: [RX, RY, RZ], r: [0, PI / 2, 0], c: DOR, ch: 's', jit: 0 });
      for (let i = 0; i < na; i++) {
        const a = (i * TWO) / na;
        w.add(K.box(1.1, 0.12, 0.7), {
          p: [RX, RY + Math.sin(a) * (RR + 0.1), RZ + Math.cos(a) * (RR + 0.1)],
          r: [a, 0, 0],
          c: MAR,
          c2: 0xfffaf0,
          jit: 0
        });
        if (i % 2 === 0) w.add(K.box(0.12, 0.1, RR * 2), { p: [RX, RY, RZ], r: [a, 0, 0], c: DOR, ch: 's', jit: 0 });
      }
      w.add(K.cyl(0.4, 0.4, 1.4, 10), { p: [RX, RY, RZ], r: [0, 0, PI / 2], c: DORL, ch: 's', jit: 0 });
      w.add(K.oct(0.25), { p: [RX - 0.75, RY, RZ], c: VIT, ch: 'g', jit: 0 });
      parts.push({
        name: 'roue',
        b: w,
        parent: 'body',
        pivot: [RX, RY, RZ],
        anim: [{ k: 'rot', axis: 'x', spin: true, sp: -0.6 }]
      });
      if (L < 3) {
        // au niveau 1 et 2 : une gargouille dorée dans le mur verse l'hydromel
        b.add(K.cone(0.45, 1.6, 6), {
          p: [-X - 0.6, F + 7.6 * s, RZ + RR - 0.4],
          r: [0, 0, PI / 2],
          c: DOR,
          c2: DORL,
          ch: 's',
          jit: 0
        });
        b.add(
          K.tube(
            [
              [-X - 1.4, F + 7.6 * s, RZ + RR - 0.4],
              [-X - 1.9, F + 7.0 * s, RZ + RR - 0.3],
              [RX + 0.2, RY + RR, RZ + 1.6]
            ],
            0.16,
            5
          ),
          { c: HYD, c2: HYDL, ch: 'g', jit: 0 }
        );
      }
    }
    // ---- niveau 2 : la tonnelle et les lampions sur la terrasse ----
    if (L >= 2 && !coupe) {
      const x0 = -9.5 * s,
        x1 = -1 * s,
        z0 = ZB + 1,
        z1 = -1 * s,
        nx = Math.max(2, Math.round((x1 - x0) / 4));
      for (let i = 0; i <= nx; i++)
        for (const z of [z0, z1]) {
          const x = x0 + ((x1 - x0) * i) / nx;
          b.add(K.cyl(0.18, 0.2, 3.4, 6), { p: [x, T + 1.7, z], c: MAR, jit: 0 });
          b.add(K.box(0.5, 0.2, 0.5), { p: [x, T + 3.45, z], c: DOR, ch: 's', jit: 0 });
        }
      for (const z of [z0, z1])
        b.add(K.box(x1 - x0 + 0.6, 0.22, 0.25), { p: [(x0 + x1) / 2, T + 3.6, z], c: DOR, c2: DORL, ch: 's', jit: 0 });
      for (let i = 0; i <= nx * 2; i++)
        b.add(K.box(0.14, 0.14, z1 - z0 + 0.8), {
          p: [x0 + ((x1 - x0) * i) / (nx * 2), T + 3.75, (z0 + z1) / 2],
          c: DOR,
          ch: 's',
          jit: 0
        });
      const nv = Math.round(26 * s * s);
      for (let i = 0; i < nv; i++) {
        const u = (i * 0.618) % 1,
          v = (i * 0.37 + 0.13) % 1;
        b.add(K.ico(0.75 + (0.3 * ((i * 7) % 3)) / 2, 0), {
          p: [x0 + (x1 - x0) * u, T + 3.95, z0 + (z1 - z0) * v],
          s: [1.2, 0.5, 1.2],
          c: VIGD,
          c2: VIG,
          jit: 0.15
        });
        if (i % 3 === 0)
          b.add(K.ico(0.22, 0), {
            p: [x0 + (x1 - x0) * u, T + 3.35, z0 + (z1 - z0) * v],
            s: [1, 1.5, 1],
            c: RAISIN,
            ch: 'g',
            jit: 0.1
          });
      }
      for (const [x, z] of [
        [-7.5 * s, -7 * s],
        [-3 * s, -7 * s],
        [-7.5 * s, -3.5 * s],
        [-3 * s, -3.5 * s]
      ]) {
        tonneau(b, [x, T + 0.62, z], 0.6, 1.0, 0, true);
        b.add(K.cyl(0.55, 0.55, 0.05, 10), { p: [x, T + 1.2, z], c: DOR, ch: 's', jit: 0 });
        for (const dx of [-1, 1])
          b.add(K.cyl(0.26, 0.22, 0.5, 6), { p: [x + dx * 1.0, T + 0.25, z], c: BOISD, c2: BOIS, jit: 0 });
      }
      // les lampions : deux guirlandes en travers de la terrasse
      const LC = [0xffb347, 0xb07cff, 0x5fd1ff, 0xff7aa8];
      for (const [a, c] of [
        [
          [-X - 0.5, T + 1.6, 3 * s],
          [X + 0.5, T + 1.6, -1 * s]
        ],
        [
          [-X - 0.5, T + 1.6, 8.5 * s],
          [X + 0.5, T + 1.6, 4 * s]
        ]
      ]) {
        const pts = [],
          nl = Math.round(10 * s);
        for (let i = 0; i <= nl; i++) {
          const t = i / nl;
          pts.push([a[0] + (c[0] - a[0]) * t, a[1] - Math.sin(t * PI) * 1.1 + 0.9, a[2] + (c[2] - a[2]) * t]);
        }
        b.add(K.tube(pts, 0.03, 3), { c: DOR, jit: 0 });
        pts
          .slice(1, -1)
          .forEach((q, i) =>
            b.add(K.ico(0.22, 0), { p: [q[0], q[1] - 0.25, q[2]], s: [1, 1.3, 1], c: LC[i % 4], ch: 'g', jit: 0 })
          );
      }
      for (const q of [-1, 1])
        b.add(K.cyl(0.08, 0.08, 2.6, 4), { p: [q * (X + 0.5), T + 1.3, q > 0 ? 1.5 * s : 5.8 * s], c: DOR, jit: 0 });
    }
    // ---- niveau 3 : la tour de la brasserie (angle arrière gauche), sa cuve d'or qui fume, l'aqueduc ----
    let yTour = 0;
    const TX = -X + 0.5,
      TZ = ZB + 0.5,
      TR = 3.6 * s,
      HT = 22 * s;
    if (L >= 3) {
      b.add(K.cyl(TR + 0.5, TR + 0.7, 1.2, 16), { p: [TX, F + 0.6, TZ], c: MARD, jit: 0.02 });
      b.add(K.cyl(TR, TR + 0.15, HT - F, 16), { p: [TX, F + (HT - F) / 2, TZ], c: MARD, c2: MAR, jit: 0.02 });
      for (const y of [T, HT - 0.3])
        b.add(K.cyl(TR + 0.25, TR + 0.25, 0.35, 16), { p: [TX, y, TZ], c: DOR, c2: DORL, ch: 's', jit: 0 });
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4 + PI / 4;
        fenetre(
          b,
          [TX + Math.sin(a) * (TR + 0.02), T + 2.2 * r2, TZ + Math.cos(a) * (TR + 0.02)],
          a,
          0.7 * r2,
          2.6 * r2,
          or
        );
      }
      b.add(K.cyl(TR + 0.6, TR + 0.6, 0.5, 16), { p: [TX, HT + 0.25, TZ], c: MAR, jit: 0 });
      b.add(
        K.lathe(
          [
            [TR - 0.2, 0],
            [TR + 0.1, 0.6],
            [TR + 0.2, 2.2],
            [TR, 3.4],
            [TR * 0.6, 4.2],
            [0.6, 4.6]
          ],
          18
        ),
        { p: [TX, HT + 0.5, TZ], c: 0xd08a3a, c2: DOR, ch: 's', jit: 0.02 }
      );
      for (const y of [1.0, 2.6])
        b.add(K.torus(TR + 0.2, 0.09, 4, 22), {
          p: [TX, HT + 0.5 + y, TZ],
          r: [PI / 2, 0, 0],
          c: DORL,
          ch: 's',
          jit: 0
        });
      b.add(K.cyl(0.45, 0.55, 2.6, 8), { p: [TX, HT + 6.0, TZ], c: DOR, ch: 's', jit: 0 });
      yTour = HT + 7.3;
      const fu = K.make(814);
      for (let i = 0; i < 5; i++)
        fu.add(K.ico(0.7 + i * 0.25, 1), {
          p: [TX + i * 0.35, yTour + 0.4 + i * 1.2, TZ - i * 0.2],
          c: FUM,
          c2: FUML,
          jit: 0.06
        });
      parts.push({
        name: 'fumee',
        b: fu,
        parent: 'body',
        pivot: [TX, yTour, TZ],
        anim: [
          { k: 'pos', axis: 'y', amp: 0.6, sp: 0.5 },
          { k: 'scl', axis: 'y', amp: 0.08, sp: 0.7 }
        ]
      });
      // l'aqueduc : de la cuve à la roue
      const ay = HT - 3,
        a0 = [TX - TR - 0.3, ay, TZ + 1.5],
        a1 = [RX, ay - 4, RZ + RR - 1.2];
      b.add(K.box(1.2, 0.6, Math.hypot(a1[0] - a0[0], a1[2] - a0[2]) + 1), {
        p: [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, (a0[2] + a1[2]) / 2],
        r: [0, Math.atan2(a1[0] - a0[0], a1[2] - a0[2]), 0],
        c: MAR,
        jit: 0
      });
      b.add(K.tube([a0, a1], 0.32, 6), { c: DOR, c2: DORL, ch: 's', jit: 0 });
      b.add(K.box(0.7, a1[1] - F, 0.7), { p: [a1[0], (a1[1] + F) / 2, a1[2] + 0.5], c: MAR, jit: 0 });
      b.add(
        K.tube(
          [
            [a1[0], a1[1] - 0.1, a1[2]],
            [a1[0] + 0.1, a1[1] - 1.5, a1[2] - 0.6],
            [RX + 0.1, RY + RR + 0.1, RZ + 1.2]
          ],
          0.2,
          5
        ),
        { c: HYD, c2: HYDL, ch: 'g', jit: 0 }
      );
    }
    // ---- niveau 4 : le pavillon des records sur la terrasse (rotonde, dôme doré) ----
    let yPav = 0;
    const PX = 5 * s,
      PZ = -4.5 * s,
      PR = 3.4 * s,
      PH = 4.6 * s;
    if (L >= 4 && !coupe) {
      const npc = Math.round(8 * s);
      b.add(K.cyl(PR + 0.7, PR + 0.9, 0.6, 16), { p: [PX, T + 0.3, PZ], c: MARD, c2: MAR, jit: 0.02 });
      for (let k = 0; k < npc; k++) {
        const a = (k * TWO) / npc + PI / npc;
        colonne(b, [PX + Math.sin(a) * PR, T + 0.6, PZ + Math.cos(a) * PR], PH, 0.32 * r2, or);
      }
      b.add(K.cyl(PR + 0.6, PR + 0.6, 0.7, 16), { p: [PX, T + PH + 0.95, PZ], c: MAR, jit: 0.02 });
      b.add(K.cyl(PR + 0.65, PR + 0.65, 0.2, 16), { p: [PX, T + PH + 0.7, PZ], c: DOR, ch: 's', jit: 0 });
      b.group({ p: [PX, 0, PZ] }, gg => (yPav = dome(gg, T + PH + 1.3, PR + 0.4, true, false)));
      b.add(K.cyl(1.0 * r2, 1.2 * r2, 1.1, 10), { p: [PX, T + 1.15, PZ], c: MAR, jit: 0 }); // le socle du grand trophée
      chope(b, [PX - 0.2, T + 1.7, PZ], 1.4 * s, DOR, DORL);
    }
    // ---- niveau 5 : le dôme de la tour, ses bannières ----
    if (L >= 5) {
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4;
        banniere(b, [TX + Math.sin(a) * (TR + 0.3), HT - 1.0, TZ + Math.cos(a) * (TR + 0.3)], a, 4.2);
      }
      for (const q of [-1, 1]) banniere(b, [q * 6.6 * s, F + HW - 0.4, ZF + 0.35], 0, 2.4 * r2);
      b.add(K.cyl(1.3, 1.3, 0.4, 10), { p: [TX, yTour - 0.1, TZ], c: MAR, jit: 0 });
      const y0 = yTour;
      b.group({ p: [TX, 0, TZ] }, gg => (yTour = dome(gg, y0 + 0.1, 1.5, true, true)));
    }
    // ---- niveau 6 : le cristal qui flotte au-dessus du pavillon, son anneau ----
    if (L >= 6 && !coupe) {
      const cy = yPav + 2.4,
        cr = K.make(815),
        an = K.make(816);
      cr.add(K.oct(0.9), { p: [PX, cy, PZ], s: [1, 1.7, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4;
        cr.add(K.oct(0.25), {
          p: [PX + Math.sin(a) * 1.5, cy, PZ + Math.cos(a) * 1.5],
          s: [1, 1.5, 1],
          c: VITL,
          ch: 'g',
          jit: 0
        });
      }
      an.add(K.torus(2.4, 0.09, 4, 30), {
        p: [PX, cy, PZ],
        r: [PI / 2 + 0.35, 0, 0],
        c: DOR,
        c2: DORL,
        ch: 's',
        jit: 0
      });
      an.add(K.torus(2.1, 0.07, 4, 28), { p: [PX, cy, PZ], r: [PI / 2 - 0.5, 0.4, 0], c: DORL, ch: 's', jit: 0 });
      parts.push({
        name: 'cristal',
        b: cr,
        parent: 'body',
        pivot: [PX, cy, PZ],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 0.5 },
          { k: 'pos', axis: 'y', amp: 0.25, sp: 1.1 }
        ]
      });
      parts.push({
        name: 'anneau',
        b: an,
        parent: 'body',
        pivot: [PX, cy, PZ],
        anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.7 }]
      });
    }
    // ---- autour : lanternes de cristal sur le perron ----
    for (const q of [-1, 1]) {
      const x = q * 7.6 * s,
        z = ZS + 1.2;
      b.add(K.box(0.7, 0.5, 0.7), { p: [x, F + 0.25, z], c: MAR, jit: 0 });
      b.add(K.cyl(0.07, 0.09, 2.2, 6), { p: [x, F + 1.6, z], c: or ? DOR : MARD, ch: or ? 's' : 'm', jit: 0 });
      b.add(K.oct(0.28), { p: [x, F + 2.9, z], s: [1, 1.5, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
      b.add(K.torus(0.25, 0.04, 4, 10), { p: [x, F + 2.9, z], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    }
    // ---- praticable : les murs, la colonnade, le mobilier, la balustrade (cercles à étage) ; le sol, le perron, la terrasse, l'escalier ----
    const col = [],
      marche = [],
      y0 = F - 0.3,
      y1 = T - 0.6;
    AUT.mur(col, -X, ZB + 0.3, X, ZB + 0.3, 0.9, y0, y1);
    for (const q of [-1, 1]) {
      AUT.mur(col, q * (X - 0.3), ZB, q * (X - 0.3), ZF, 0.9, y0, y1);
      AUT.mur(col, q * (DW + 0.1), ZF - 0.3, q * X, ZF - 0.3, 0.9, y0, y1);
    }
    for (let i = 0; i < nCol; i++) col.push([-X + 1 + ((2 * X - 2) * i) / (nCol - 1), ZP - 0.9, 0.95 * r2, y0, F + HW]);
    AUT.mur(col, CX, zc - 4.5 * s, CX, zc + 4.5 * s, 0.9, y0, F + 2);
    AUT.mur(col, -X + 1.4, zc - (nb * 2.2) / 2, -X + 1.4, zc + (nb * 2.2) / 2, 1.0, y0, F + 3);
    AUT.mur(col, -3.5 * s, ZB + 1.2 * s, 3.5 * s, ZB + 1.2 * s, 1.0, y0, F + 4);
    for (const [x, z] of TB) col.push([x, z, 1.0, y0, F + 1.6]);
    if (L >= 3) col.push([TX, TZ, TR + 0.3, y0, T + 40 * s]);
    for (const dz of [0, 6]) col.push([GX, (7.2 - dz) * s, 1.9 * s, y0 - 0.2, F + 4 * s]);
    AUT.mur(col, RX, RZ - 4 * s, RX, RZ + 4 * s, 1.2, -1, F + 1.2);
    AUT.mur(col, -X - 0.5, ZB - 0.5, -X - 0.5, ZP - 0.9, 0.45, T - 0.1, T + 1.1);
    AUT.mur(col, -X - 0.5, ZB - 0.5, X - 3.2 * s, ZB - 0.5, 0.45, T - 0.1, T + 1.1);
    AUT.mur(col, X + 0.5, ZB + 3.2 * s, X + 0.5, ZP - 0.9, 0.45, T - 0.1, T + 1.1);
    AUT.mur(col, -X, ZP - 0.35, X, ZP - 0.35, 0.8, T - 0.1, T + 3.4 * s);
    if (L >= 4) {
      const npc = Math.round(8 * s);
      for (let k = 0; k < npc; k++) {
        const a = (k * TWO) / npc + PI / npc;
        col.push([PX + Math.sin(a) * PR, PZ + Math.cos(a) * PR, 0.6, T - 0.1, T + PH + 2]);
      }
      col.push([PX, PZ, 1.3 * r2, T - 0.1, T + 3]);
    }
    marche.push([-15.9 * s, 15.9 * s, -13.4 * s, ZS, F, F]);
    marche.push(AUT.perron(ZS, 14 * s, F));
    AUT.socle(col, marche, -15.9 * s, 15.9 * s, -13.4 * s, ZS, F, 14 * s, 0.8 * s, F * 0.36, F * 0.72);
    marche.push([-X - 0.5, X + 0.5, ZB - 0.5, ZP - 0.9, T, T]);
    marche.push(...AUT.escalier({ s: 1, xi: XS, xb: X - 0.5, w: SW, z0: SZ0, z1: SZ1, y0: F, y1: T }));
    return {
      parts: [
        { name: 'body', b },
        { name: 'dedans', b: d, parent: 'body' }
      ].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      marche,
      defis: DEF,
      records: REC,
      voir: [0, 1, 2]
        .map(i => ({ k: 'defi', i, a: [X - 1.95, DEF.z + (i - 1) * (DEF.w / 3)], r: 1.1 }))
        .concat([{ k: 'record', a: [0, ZB + 4.3 * s], r: 1.6 }]),
      trophees: [0, F + 4.2 * s + 0.15, ZB + 1.5 * s],
      porte: [0, ZPer + 0.6],
      lab: [0, Math.max(T + 4.5 * s, yTour, yPav) + 2, -2 * s],
      rad: 17.5 * s
    };
  };
  MODELS['vil.taverne'] = MODELS['cel.taverne'];
}
