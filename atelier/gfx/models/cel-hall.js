// MAQUETTE v2 (master créa, 5/12/2026) : LE HALL DES HÉROS CÉLESTE, GÉANT (MODELS['cel.hall']) — la cathédrale des héros, face à la Citadelle des portails.
// Son choix : c'est un des 5 géants (≈ 90 m, la taille de la Citadelle) et « les géants grandissent » : petit au début, il grossit à chaque niveau,
// quand l'île a grandi avec l'évolution. Largeur ≈ 45 m au niveau 1, 54, 63, 72, 81, puis ≈ 90 m au niveau 6 (g = 1 à 2).
// Les masses suivent g ; les détails restent à taille d'homme (marches de 30 cm, balustres d'1 m, portes où l'on passe) et se multiplient avec g.
// Sa touche : la cathédrale (nef haute au toit d'ardoise bleue, bas-côtés, deux clochers), la rosace aux six couleurs des héros, les six héros en statues
// dans leurs niches de la façade et dedans sur leurs socles. On monte : le grand escalier dehors (côté +X) jusqu'aux terrasses des bas-côtés.
// ctx.lvl (1 à 6) : 1 la nef, les bas-côtés, la façade, les six statues, deux clochers · 2 statues dorées à halos, galerie d'arcades sous le pignon, lanternes, cyprès
//   3 le grand dôme doré à la croisée, les portails latéraux · 4 les clochers montent, deux cloches d'or qui se balancent
//   5 les arcs-boutants et leurs pinacles, les bannières · 6 tout l'or, le cristal qui flotte au-dessus du dôme avec son anneau
{
  const HEROS = [0xff6a3a, 0x4aa8ff, 0x5ccf6a, 0xffd84a, 0xbfefff, 0xb08a5a]; // Braise, Ondine, Sylve, Volt, Zéphyr, Roc
  const statue = (b, p, h, col, or, ry) =>
    b.group({ p, r: [0, ry || 0, 0] }, g => {
      const { C } = CEL;
      g.add(K.cyl(h * 0.19, h * 0.22, h * 0.3, 10), { p: [0, h * 0.15, 0], c: C.MAR, jit: 0 });
      g.add(K.cyl(h * 0.21, h * 0.21, 0.08, 10), { p: [0, h * 0.31, 0], c: C.DOR, ch: 's', jit: 0 });
      g.add(K.cyl(h * 0.16, h * 0.24, h * 0.62, 8), {
        p: [0, h * 0.32 + h * 0.31, 0],
        c: K.mix(col, 0x222244, 0.25),
        c2: col,
        jit: 0.03
      });
      g.add(K.box(h * 0.5, h * 0.1, h * 0.14), { p: [0, h * 0.32 + h * 0.6, 0], c: col, jit: 0 });
      g.add(K.box(h * 0.09, h * 0.5, h * 0.09), {
        p: [h * 0.3, h * 0.32 + h * 0.4, h * 0.1],
        c: CEL.C.DOR,
        ch: 's',
        jit: 0
      });
      g.add(K.ico(h * 0.12, 1), { p: [0, h * 0.32 + h * 0.76, 0], c: 0xf0d6c0, jit: 0 });
      if (or) g.add(K.torus(h * 0.17, 0.05, 4, 14), { p: [0, h * 0.32 + h * 0.86, -0.05], c: C.DORL, ch: 'g', jit: 0 });
    });
  MODELS['cel.hall'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.2,
      or = L >= 6,
      coupe = +ctx.coupe === 1,
      b = K.make(901),
      parts = [];
    const F = 1.6 + 0.6 * g,
      X = 13 * g,
      ZB = -16 * g,
      ZF = 8 * g,
      H = 13 * g,
      XA = X + 6 * g,
      HA = 7.5 * g,
      ZA = ZF - 4 * g,
      nb = Math.round(4 * g), // travées
      dzb = (ZA - ZB) / nb,
      pw = Math.min(9, 6 * g),
      ph = Math.min(13, 8.4 * g * 0.85);
    const pwP = Math.max(14, 2 * X - 2);
    CEL.socle(b, 2 * XA + 6, ZF + 8 - (ZB - 3), (ZF + 8 + ZB - 3) / 2, F, pwP);
    // la nef : fenêtres hautes (au-dessus des bas-côtés), pilastres dorés entre les travées
    const T = CEL.salle(b, {
      X,
      zb: ZB,
      zf: ZF,
      F,
      H,
      pw,
      ph,
      nf: Math.round(6 * g),
      fy: HA + 1.4,
      fh: Math.min(5.5, H - HA - 3.4),
      or,
      coupe,
      fenFace: false,
      deco: false
    });
    b.add(K.box(1.4, 0.04, ZF - ZB - 2), { p: [0, F + 0.14, (ZF + ZB) / 2], c: C.DOR, ch: 's', jit: 0 });
    for (const s of [-1, 1])
      for (let i = 0; i <= Math.round(6 * g); i++) {
        const z = ZB + ((ZF - ZB) * i) / Math.round(6 * g);
        b.add(K.box(0.5, H - HA - 0.6, 0.9), {
          p: [s * (X + 0.2), F + HA + 0.6 + (H - HA - 0.6) / 2, z],
          c: C.MAR,
          jit: 0
        });
        b.add(K.box(0.6, 0.4, 1.0), { p: [s * (X + 0.2), F + H - 0.2, z], c: C.DOR, ch: 's', jit: 0 });
      }
    // le toit d'ardoise bleue, sa crête d'or, ses lucarnes ; le pignon de façade
    const hr = 7.5 * g;
    if (!coupe) {
      CEL.plat(
        b,
        [
          [-X - 0.7, 0],
          [X + 0.7, 0],
          [0, hr]
        ],
        ZB - 0.7,
        ZF - ZB + 0.9,
        { p: [0, T, 0], c: C.ARD, c2: C.ARDL, jit: 0.02 }
      );
      b.add(K.box(0.6, 0.6, ZF - ZB + 1), { p: [0, T + hr, (ZF + ZB) / 2], c: C.DOR, ch: 's', jit: 0 });
      for (let i = 0; i < nb + 1; i++)
        b.add(K.cone(0.35, 1.6, 5), { p: [0, T + hr + 1.0, ZB + ((ZF - ZB) * i) / nb], c: C.DORL, ch: 's', jit: 0 });
      for (const s of [-1, 1]) {
        b.add(K.box(0.5, 0.5, ZF - ZB + 1), { p: [s * (X + 0.7), T + 0.2, (ZF + ZB) / 2], c: C.DOR, ch: 's', jit: 0 });
        for (let i = 0; i < nb; i++) {
          const z = ZB + dzb * (i + 0.5) + (ZF - ZA) * 0.5;
          b.group({ p: [s * X * 0.52, T + hr * 0.48, z], r: [0, (s * PI) / 2, 0] }, q => {
            q.add(K.box(2.2, 2.4, 2.2), { p: [0, 0.2, -0.6], c: C.MAR, jit: 0 });
            CEL.plat(q, CEL.archP(0.7, 1.0, 6), 0.52, 0.05, { p: [0, -0.4, 0], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0 });
            q.add(K.cone(1.7, 1.4, 4), { p: [0, 2.1, -0.6], r: [0, PI / 4, 0], c: C.ARD, jit: 0 });
          });
        }
      }
      const zg = ZF + 0.2;
      CEL.plat(
        b,
        [
          [-X - 0.2, 0],
          [X + 0.2, 0],
          [0, hr + 0.6]
        ],
        zg,
        0.6,
        { p: [0, T - 0.1, 0], c: C.MAR, c2: C.BLANC, jit: 0.02 }
      );
      for (const s of [-1, 1])
        b.add(K.box(Math.hypot(X + 0.4, hr + 0.6), 0.35, 0.9), {
          p: [(s * (X + 0.2)) / 2, T + (hr + 0.6) / 2 + 0.1, zg + 0.3],
          r: [0, 0, -s * Math.atan2(hr + 0.6, X + 0.2)],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
      b.add(K.oct(0.7 * g), { p: [0, T + hr + 1.4, zg + 0.3], s: [1, 1.6, 1], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      // la rosace aux six couleurs : couronne d'or, pétales, remplage
      const rr = 2.7 * g,
        yr = T + hr * 0.36;
      b.add(K.cyl(rr, rr, 0.2, 28), { p: [0, yr, zg + 0.65], r: [PI / 2, 0, 0], c: C.NUIT, jit: 0 });
      b.add(K.torus(rr + 0.05, 0.22 * g, 4, 30), { p: [0, yr, zg + 0.75], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      b.add(K.torus(rr * 0.42, 0.1 * g, 4, 20), { p: [0, yr, zg + 0.8], c: C.DOR, ch: 's', jit: 0 });
      HEROS.forEach((col, i) => {
        const a = (i * TWO) / 6;
        b.add(K.oct(0.75 * g), {
          p: [Math.sin(a) * rr * 0.62, yr + Math.cos(a) * rr * 0.62, zg + 0.8],
          s: [0.7, 1.2, 0.25],
          r: [0, 0, -a],
          c: col,
          ch: 'g',
          jit: 0
        });
        b.add(K.box(0.12, rr * 0.58, 0.1), {
          p: [Math.sin(a + PI / 6) * rr * 0.7, yr + Math.cos(a + PI / 6) * rr * 0.7, zg + 0.82],
          r: [0, 0, -a - PI / 6],
          c: C.DOR,
          ch: 's',
          jit: 0
        });
      });
      b.add(K.oct(0.55 * g), { p: [0, yr, zg + 0.85], s: [1, 1, 0.4], c: C.VITL, ch: 'g', jit: 0 });
      // niveau 2 : la galerie d'arcades sous le pignon
      if (L >= 2) {
        const na = Math.round(7 * g);
        for (let i = 0; i < na; i++) {
          const x = -X + 1.6 + ((2 * X - 3.2) * i) / (na - 1);
          CEL.plat(b, CEL.archP(0.55, 1.5, 6), ZF + 0.02, 0.06, {
            p: [x, F + H - 3.0, 0],
            c: C.NUIT,
            c2: C.NUITL,
            jit: 0
          });
          b.add(K.cyl(0.14, 0.16, 2.2, 6), {
            p: [x + (2 * X - 3.2) / (na - 1) / 2, F + H - 2.0, ZF + 0.25],
            c: C.MAR,
            jit: 0
          });
        }
        b.add(K.box(2 * X - 1, 0.3, 0.5), { p: [0, F + H - 3.3, ZF + 0.3], c: C.DOR, ch: 's', jit: 0 });
        b.add(K.box(2 * X - 1, 0.3, 0.5), { p: [0, F + H - 0.7, ZF + 0.3], c: C.DOR, ch: 's', jit: 0 });
      }
      // le grand portail : voussures d'or, tympan ; les six héros dans leurs niches, trois de chaque côté
      for (let k = 0; k < 3; k++)
        b.add(K.torus(pw / 2 + 0.5 + k * 0.45, 0.2, 4, 18, PI), {
          p: [0, F + ph, ZF + 0.25 + k * 0.12],
          c: k % 2 ? C.MAR : C.DOR,
          c2: C.DORL,
          ch: k % 2 ? 'm' : 's',
          jit: 0
        });
      const hs = 2.9 * g,
        dn = (X - pw / 2 - 2.2) / 3;
      HEROS.forEach((col, i) => {
        const s = i < 3 ? -1 : 1,
          x = s * (pw / 2 + 1.5 + dn * 0.5 + (i % 3) * dn);
        CEL.plat(b, CEL.archP(dn * 0.38, hs * 1.12, 8), ZF + 0.02, 0.06, {
          p: [x, F + 0.6, 0],
          c: C.NUIT,
          c2: C.NUITL,
          jit: 0
        });
        b.add(K.torus(dn * 0.38 + 0.08, 0.1, 4, 12, PI), {
          p: [x, F + 0.6 + hs * 1.12, ZF + 0.12],
          c: C.DOR,
          ch: 's',
          jit: 0
        });
        statue(b, [x, F, ZF + 0.7], hs, col, L >= 2);
      });
      // niveau 3 : les deux portails latéraux (dans les bas-côtés) et leurs gâbles
      if (L >= 3)
        for (const s of [-1, 1]) {
          const x = (s * (X + XA)) / 2 + s * 1.0 * g;
          CEL.plat(b, CEL.archP(1.3, 3.4, 8), ZA + 0.02, 0.06, { p: [x, F, 0], c: 0x14162a, jit: 0 });
          b.add(K.torus(1.5, 0.18, 4, 14, PI), { p: [x, F + 3.4, ZA + 0.12], c: C.DOR, ch: 's', jit: 0 });
          CEL.plat(
            b,
            [
              [-2.2, 0],
              [2.2, 0],
              [0, 2.4]
            ],
            ZA + 0.05,
            0.3,
            { p: [x, F + 5.2, 0], c: C.MAR, jit: 0 }
          );
        }
    }
    // dedans : les six héros du joueur, chacun sur son socle devant sa niche, derrière un cordon de velours (le jeu y pose le vrai héros : spots, comme l'ancien Hall)
    const spots = [],
      col = [],
      marche = [],
      Y0 = F + 0.12,
      QUI = [
        ['feu', 1, 0],
        ['eau', -1, 0],
        ['bois', 1, 1],
        ['terre', -1, 1],
        ['elec', 1, 2],
        ['vent', -1, 2]
      ];
    QUI.forEach(([el, sd, j], i) => {
      const z = ZB + (ZF - ZB) * (0.2 + j * 0.25),
        x = sd * (X - 3.4),
        E = K.EL[el],
        hn = Math.min(9, 3.2 + 1.7 * g),
        wn = Math.min(2.8, 1.5 + 0.6 * g);
      // la niche dans le mur de la nef : arche d'or, fond bleu nuit, l'étoile de l'élément
      b.group({ p: [sd * (X - 0.62), Y0, z], r: [0, (-sd * PI) / 2, 0] }, q => {
        CEL.plat(q, CEL.archP(wn + 0.25, hn + 0.3, 10), 0.0, 0.1, {
          c: or ? C.DOR : C.MAR,
          ch: or ? 's' : 'm',
          jit: 0
        });
        CEL.plat(q, CEL.archP(wn, hn, 10), 0.05, 0.06, { c: C.NUIT, c2: K.mix(C.NUITL, E.dark, 0.35), jit: 0.02 });
        q.add(K.oct(0.3 + 0.1 * g), { p: [0, hn + 0.1, 0.12], s: [0.6, 1.4, 0.5], c: E.main, ch: 'g', jit: 0 });
        q.add(K.box(wn * 2 + 0.5, 0.25, 0.5), { p: [0, 0.1, 0.1], c: C.MAR, jit: 0 });
      });
      // le socle (huit pans, filet d'or) et sa plaque inclinée côté nef
      b.add(K.box(1.7, 0.16, 1.7), { p: [x, Y0 + 0.08, z], c: C.MARD, jit: 0.02 });
      b.add(K.cyl(0.64, 0.72, 0.42, 8), { p: [x, Y0 + 0.37, z], c: C.MARD, c2: C.MAR, jit: 0.02 });
      b.add(K.cyl(0.76, 0.76, 0.1, 8), { p: [x, Y0 + 0.63, z], c: C.MAR, jit: 0 });
      b.add(K.torus(0.77, 0.03, 3, 12), { p: [x, Y0 + 0.69, z], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
      b.add(K.box(0.04, 0.28, 0.66), {
        p: [x - sd * 0.64, Y0 + 0.37, z],
        r: [0, 0, -sd * 0.19],
        c: C.DOR,
        ch: 's',
        jit: 0
      });
      // le cordon : trois potelets dorés en arc, deux longueurs de velours
      const pts = [-1, 0, 1].map(k => [x - sd * 1.14 * Math.cos(k), z + 1.14 * Math.sin(k)]);
      for (const q of pts) {
        b.add(K.cyl(0.14, 0.17, 0.05, 5), { p: [q[0], Y0 + 0.025, q[1]], c: C.DOR, ch: 's', jit: 0 });
        b.add(K.cyl(0.03, 0.035, 0.92, 4), { p: [q[0], Y0 + 0.5, q[1]], c: C.DOR, ch: 's', jit: 0 });
        b.add(K.oct(0.06), { p: [q[0], Y0 + 0.98, q[1]], c: C.DORL, ch: 's', jit: 0 });
      }
      for (let k = 0; k < 2; k++) {
        const a = pts[k],
          c = pts[k + 1],
          P = [];
        for (let u = 0; u <= 5; u++)
          P.push([
            a[0] + ((c[0] - a[0]) * u) / 5,
            Y0 + 0.9 - Math.sin((u / 5) * PI) * 0.2,
            a[1] + ((c[1] - a[1]) * u) / 5
          ]);
        b.add(K.tube(P, 0.032, 4), { c: 0xa82a45, c2: 0x7a1430, jit: 0 });
      }
      PRAT.rond(col, x, z, 0.8);
      const dx = -sd * Math.cos(0.32),
        dz = Math.sin(0.32);
      spots.push({
        el,
        x,
        y: Y0 + 0.68,
        z,
        ry: Math.atan2(-dx, -dz),
        plaque: [x - sd * 0.655, Y0 + 0.37, z, -sd * (PI / 2)]
      });
    });
    // le tapis d'or de la nef
    // les bas-côtés : murs à contreforts, deux rangs de fenêtres quand ils sont hauts, terrasses à balustres
    for (const s of [-1, 1]) {
      b.add(K.box(0.6, HA, ZA - ZB), {
        p: [s * (XA - 0.3), F + HA / 2, (ZA + ZB) / 2],
        c: C.MARD,
        c2: C.MAR,
        jit: 0.02
      });
      b.add(K.box(XA - X, HA, 0.6), { p: [(s * (X + XA)) / 2, F + HA / 2, ZB + 0.3], c: C.MARD, jit: 0.02 });
      b.add(K.box(XA - X, HA, 0.6), { p: [(s * (X + XA)) / 2, F + HA / 2, ZA - 0.3], c: C.MARD, jit: 0.02 });
      for (let i = 0; i < nb; i++) {
        const z = ZB + dzb * (i + 0.5);
        if (HA > 11) {
          CEL.fenetre(b, [s * (XA + 0.02), F + 1.4, z], (s * PI) / 2, Math.min(1.2, dzb * 0.2), 3.2, or);
          CEL.fenetre(b, [s * (XA + 0.02), F + HA * 0.55, z], (s * PI) / 2, Math.min(1.2, dzb * 0.2), HA * 0.26, or);
        } else CEL.fenetre(b, [s * (XA + 0.02), F + 1.6, z], (s * PI) / 2, Math.min(1.0, dzb * 0.2), HA * 0.45, or);
      }
      for (let i = 0; i <= nb; i++) {
        const z = ZB + dzb * i;
        b.add(K.box(1.3, HA * 0.6, 1.0, 0.6, 1), { p: [s * (XA + 0.5), F + HA * 0.3, z], c: C.MAR, jit: 0.02 }); // contrefort
        b.add(K.box(0.8, HA * 0.4 + 0.2, 0.9), { p: [s * (XA + 0.3), F + HA * 0.8, z], c: C.MAR, jit: 0 });
      }
      b.add(K.box(0.25, 0.3, ZA - ZB), {
        p: [s * (XA + 0.05), F + HA * 0.47, (ZA + ZB) / 2],
        c: C.DOR,
        ch: 's',
        jit: 0
      });
      b.add(K.box(XA - X + 0.6, 0.6, ZA - ZB + 0.6), {
        p: [(s * (X + XA)) / 2, F + HA + 0.3, (ZA + ZB) / 2],
        c: C.MAR,
        jit: 0.02
      });
      b.add(K.box(XA - X + 0.7, 0.18, ZA - ZB + 0.7), {
        p: [(s * (X + XA)) / 2, F + HA + 0.1, (ZA + ZB) / 2],
        c: C.DOR,
        ch: 's',
        jit: 0
      });
      CEL.terrasse(b, s < 0 ? -XA : X, s < 0 ? -X : XA, ZB, ZA, F + HA + 0.6, or, s < 0 ? 'd' : 'gd');
      if (s > 0) CEL.balustrade(b, XA, ZB + 3.2, XA, ZA, F + HA + 0.6, or);
    }
    // les deux clochers en façade : un rang de fenêtres tous les 7 m, bandeaux d'or
    const HT = (L >= 4 ? 31 : 23) * g + F;
    let topT = 0;
    for (const s of [-1, 1]) {
      const x = s * (X + 2.8 * g),
        z = ZF - 0.4 * g,
        R = 3.8 * g,
        yf = [],
        bands = [T];
      for (let y = F + 3; y < HT - 5; y += 7) yf.push(y);
      for (let y = F + 6.3; y < HT - 2; y += 7) bands.push(y);
      bands.push(HT - 0.3);
      topT = CEL.tour(b, { x, z, R, y0: F, H: HT, nf: Math.round(4 * Math.sqrt(g)), yf, bands, toit: 'cone', or });
      if (L >= 4) {
        const cl = K.make(910 + (s > 0 ? 1 : 0)),
          yb = HT - 3.6 * g,
          zb = z + R + 0.1,
          rc = 1.0 * g;
        CEL.plat(b, CEL.archP(1.3 * g, 2.4 * g, 8), z + R - 0.08, 0.1, { p: [x, yb - 1.6 * g, 0], c: C.NUIT, jit: 0 });
        cl.add(
          K.lathe(
            [
              [0.02, 0],
              [rc, 0],
              [rc * 0.95, rc * 0.25],
              [rc * 0.7, rc * 0.9],
              [rc * 0.55, rc * 1.6],
              [rc * 0.3, rc * 1.9],
              [0.02, rc * 1.95]
            ],
            12
          ),
          { p: [x, yb - 1.4 * g, zb], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
        );
        cl.add(K.box(0.2, 0.6 * g, 0.2), { p: [x, yb + 0.75 * g, zb], c: C.DOR, jit: 0 });
        parts.push({
          name: 'cloche' + (s > 0 ? 1 : 0),
          b: cl,
          parent: 'body',
          pivot: [x, yb + 1.0 * g, zb],
          anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 1.6 * (s > 0 ? 1 : 1.13) }]
        });
      }
    }
    // le grand escalier dehors (côté +X) jusqu'à la terrasse du bas-côté
    const esc = {
      s: 1,
      xi: XA + 1.4,
      xb: XA,
      w: 3.2,
      z0: Math.min(ZA - 1.5, ZB + 1.2 + (HA + 0.6) * 1.5),
      z1: ZB + 1.2,
      y0: F,
      y1: F + HA + 0.6
    };
    CEL.escalier(b, esc);
    // niveau 3 : le grand dôme doré à la croisée
    let topD = T + hr;
    const ZD = -6 * g;
    if (L >= 3) {
      const RD = 6.2 * g,
        y0 = T + hr - 1.6 * g,
        hd = 4.6 * g;
      b.add(K.cyl(RD + 0.5, RD + 0.5, 0.5, 24), { p: [0, y0 - 0.25, ZD], c: C.MAR, jit: 0 });
      b.add(K.cyl(RD, RD, hd, 24), { p: [0, y0 + hd / 2, ZD], c: C.MARD, c2: C.MAR, jit: 0.02 });
      const nw = Math.round(8 * g);
      for (let k = 0; k < nw; k++) {
        const a = (k * TWO) / nw + PI / nw;
        CEL.fenetre(b, [Math.sin(a) * (RD + 0.02), y0 + 0.9, ZD + Math.cos(a) * (RD + 0.02)], a, 0.75, hd - 2.4, or);
        b.add(K.cyl(0.22, 0.26, hd, 6), {
          p: [Math.sin(a + PI / nw) * (RD + 0.25), y0 + hd / 2, ZD + Math.cos(a + PI / nw) * (RD + 0.25)],
          c: C.MAR,
          jit: 0
        });
      }
      b.add(K.cyl(RD + 0.45, RD + 0.45, 0.35, 24), { p: [0, y0 + hd, ZD], c: C.DOR, ch: 's', jit: 0 });
      b.group({ p: [0, 0, ZD] }, q => (topD = CEL.dome(q, y0 + hd + 0.15, RD + 0.3, true, L < 6)));
    }
    // niveau 5 : les arcs-boutants et les pinacles ; les bannières
    if (L >= 5) {
      for (const s of [-1, 1]) {
        for (let i = 0; i <= nb; i++) {
          const z = ZB + dzb * i;
          b.add(
            K.tube(
              [
                [s * (XA - 0.3), F + HA + 2.0, z],
                [s * (X + 3.0 * g), F + HA + 4.2 * g, z],
                [s * (X + 0.3), T - 1.4, z]
              ],
              0.3,
              5
            ),
            { c: C.MAR, c2: C.BLANC, jit: 0 }
          );
          b.add(K.box(1.0, 3.2, 1.0), { p: [s * (XA - 0.3), F + HA + 2.2, z], c: C.MAR, jit: 0 });
          b.add(K.cone(0.6, 2.6, 6), { p: [s * (XA - 0.3), F + HA + 5.1, z], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
        }
        CEL.banniere(b, [s * (pw / 2 + 1.3), F + ph + 3.6, ZF + 0.5], 0, 3.2);
      }
    }
    // autour : lanternes le long du perron, cyprès
    const nl = Math.round(2 * g);
    for (const s of [-1, 1])
      for (let i = 0; i < nl; i++) {
        CEL.lanterne(b, [s * (pw / 2 + 2 + i * 5), F, ZF + 7], or);
        if (L >= 2) CEL.cypres(b, s * (XA + 1.5), F, ZF + 5.5 - i * 5, 2.2);
      }
    // niveau 6 : le cristal qui flotte au-dessus du dôme
    if (L >= 6) CEL.cristalFl(parts, 920, [0, topD + 4, ZD], 2);
    const cheminSimple = (e, fin) => {
      const dz = Math.sign(e.z1 - e.z0),
        xc = e.xi + (e.s * e.w) / 2;
      return [
        [e.xi + e.s * 0.3, e.z0 - dz * 1.5],
        [xc, e.z0 - dz * 0.2],
        [xc, e.z1],
        [xc, e.z1 + dz * 1.1],
        [e.xb - e.s * 1.5, e.z1 + dz * 1.1],
        fin
      ];
    };
    // ---- praticable : le socle, la nef, la terrasse du bas-côté (côté +X) par le grand escalier ; murs, tours et garde-corps arrêtent
    const TW = F + HA + 0.6,
      wp = pw / 2 + 0.1;
    PRAT.sol(marche, -(XA + 3), XA + 3, ZB - 3, ZF + 8, F);
    const per = PRAT.perron(marche, F, pwP, ZF + 8);
    PRAT.sol(marche, -X + 0.6, X - 0.6, ZB + 0.6, ZF - 0.6, F + 0.12);
    PRAT.sol(marche, X, XA, ZB, ZA, TW);
    PRAT.monte(col, marche, esc);
    // le bord du socle (arrête ceux d'en bas seulement), sauf devant le perron
    PRAT.cadre(
      col,
      -(XA + 3.8),
      XA + 3.8,
      ZB - 3.8,
      ZF + 8.8,
      1.6,
      [-3, F - 0.3],
      (x, z) => z > ZF && Math.abs(x) < per.hw + 1.6
    );
    // la nef : fond, côtés, façade (la porte reste ouverte)
    PRAT.mur(col, -X, ZB + 0.3, X, ZB + 0.3, 1.1);
    for (const sd of [-1, 1]) PRAT.mur(col, sd * (X - 0.3), ZB, sd * (X - 0.3), ZF, 1.1);
    PRAT.mur(col, -X, ZF - 0.3, X, ZF - 0.3, 1.1, null, (x, z) => Math.abs(x) < wp);
    // les bas-côtés : leur corps (d'en bas) et, sur la terrasse +X, le garde-corps (sauf là où le pont arrive)
    for (const sd of [-1, 1])
      PRAT.cadre(
        col,
        sd > 0 ? X : -XA,
        sd > 0 ? XA : -X,
        ZB + 0.5,
        ZA - 0.5,
        1.0,
        [-3, TW - 0.3],
        null,
        sd > 0 ? 'g' : 'd'
      );
    PRAT.cadre(
      col,
      X,
      XA - 0.5,
      ZB + 0.5,
      ZA - 0.5,
      0.7,
      [TW - 0.5, TW + 1.5],
      (x, z) => (x > XA - 1 && z < ZB + 3.6) || (z < ZB + 1 && x > XA - 3),
      'g'
    );
    // les deux clochers
    for (const sd of [-1, 1]) PRAT.rond(col, sd * (X + 2.8 * g), ZF - 0.4 * g, 3.8 * g + 0.8);
    // le haut des tourelles et le reste ne se marchent pas
    return {
      parts: [{ name: 'body', b }].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      spots,
      col,
      marche,
      porte: [0, ZF + 3],
      lab: [0, Math.max(topD, topT) + 2, -2],
      essai: {
        esc,
        haut: TW - 0.3,
        dedans: [-X + 2, X - 2, ZB + 2, ZF - 2],
        chemin: cheminSimple(esc, [(X + XA) / 2, ZB + 5]),
        porte: [0, ZF + 3]
      },
      rad: 23 * g
    };
  };
  MODELS['vil.hall'] = MODELS['cel.hall'];
}
