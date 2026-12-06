// MAQUETTE v2 (master créa, 5/12/2026) : L'ARSENAL CÉLESTE, GÉANT (MODELS['cel.armes']) — la salle d'armes : une forteresse de marbre.
// Son choix : un des 5 géants (≈ 90 m), et « les géants grandissent » : g = 1 + 0,2 × (niveau − 1), ≈ 42 m de large au niveau 1, ≈ 85 m au niveau 6.
// Les masses suivent g ; les détails restent à taille d'homme et se multiplient avec g (merlons, mâchicoulis, travées, rangs de fenêtres des tours).
// Sa touche : les créneaux et les mâchicoulis, le châtelet d'entrée (deux tours, la herse d'or, l'emblème aux deux épées croisées sur un bouclier),
// le donjon, la forge et sa cheminée qui crache du feu, la grande meule qui tourne, l'enclume ; dedans les six armes sur leurs râteliers.
// On monte : l'escalier dehors (côté +X) jusqu'au chemin de ronde.
// ctx.lvl (1 à 6) : 1 la halle crénelée, le châtelet et l'emblème, deux tours d'angle, la forge · 2 la meule qui tourne, l'enclume, la herse d'or, les braseros
//   3 les deux tours arrière et le donjon · 4 les tours montent sous leurs toits d'ardoise, le donjon s'élève · 5 les bannières, les torchères du chemin de ronde,
//   la baliste d'or du donjon · 6 tout l'or, le cristal qui flotte
{
  MODELS['cel.armes'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.2,
      or = L >= 6,
      coupe = +ctx.coupe === 1,
      b = K.make(951),
      parts = [];
    const F = 1.2 + 0.5 * g,
      X = 13 * g,
      ZB = -11 * g,
      ZF = 5 * g,
      H = 10 * g,
      RT = 3.4 * g,
      pw = Math.min(8, 4 + 2 * g),
      ph = Math.min(11, 5 + 3 * g),
      ACIER = 0xe8eef8;
    CEL.socle(
      b,
      2 * X + 2 * RT + 16,
      ZF + 2.4 * g + 6 - (ZB - RT - 2),
      (ZF + 2.4 * g + 6 + ZB - RT - 2) / 2,
      F,
      pw + 8
    );
    const RG0 = 2.3 * g;
    const T = CEL.salle(b, {
      X,
      zb: ZB,
      zf: ZF,
      F,
      H,
      pw,
      ph,
      nf: Math.round(3 * g),
      or,
      coupe,
      fenFace: false,
      frise: C.ARD
    });
    // le talus au pied des murs (le fruit de la forteresse)
    for (const s of [-1, 1])
      b.add(K.box(1.6, 2.2 * Math.sqrt(g), ZF - ZB, 0.4, 1), {
        p: [s * (X + 0.5), F + 1.1 * Math.sqrt(g), (ZF + ZB) / 2],
        c: C.MAR,
        c2: C.MARD,
        jit: 0.02
      });
    b.add(K.box(2 * X, 2.2 * Math.sqrt(g), 1.6, 1, 0.4), {
      p: [0, F + 1.1 * Math.sqrt(g), ZB - 0.5],
      c: C.MAR,
      c2: C.MARD,
      jit: 0.02
    });
    if (!coupe) {
      // le chemin de ronde : créneaux et mâchicoulis tout autour
      CEL.creneaux(b, -X - 0.4, ZB - 0.4, X + 0.4, ZB - 0.4, T, { mach: 1, or });
      CEL.creneaux(b, -X - 0.4, ZF + 0.4, X + 0.4, ZF + 0.4, T, { mach: 1, or });
      CEL.creneaux(b, -X - 0.4, ZB - 0.4, -X - 0.4, ZF + 0.4, T, { mach: 1, or });
      CEL.creneaux(b, X + 0.4, ZB + RT + 4.4, X + 0.4, ZF + 0.4, T, { mach: 1, or });
      // ---- le châtelet d'entrée : deux tours, l'arc, la herse d'or, l'emblème ----
      const RG = 2.3 * g,
        xg = pw / 2 + RG + 0.2,
        zg = ZF + RG * 0.7,
        HG = T + (L >= 4 ? 5 : 2.5) * g,
        yfg = [];
      for (let y = F + 3.5; y < HG - 4; y += 6.5) yfg.push(y);
      for (const s of [-1, 1])
        CEL.tour(b, {
          x: s * xg,
          z: zg,
          R: RG,
          y0: F,
          H: HG,
          nf: 3,
          yf: yfg,
          bands: [T, HG - 0.3],
          toit: L >= 4 ? 'cone' : 'creneaux',
          or
        });
      b.add(K.box(pw + 0.6, T + 1.4 * g - F - ph, RG * 1.4), {
        p: [0, F + ph + (T + 1.4 * g - F - ph) / 2, zg - RG * 0.1],
        c: C.MARD,
        c2: C.MAR,
        jit: 0.02
      });
      CEL.creneaux(b, -pw / 2 - 0.3, zg + RG * 0.6, pw / 2 + 0.3, zg + RG * 0.6, T + 1.4 * g, { mach: 1, or });
      const zf2 = zg + RG * 0.6 + 0.05;
      for (let k = 0; k < 3; k++)
        b.add(K.torus(pw / 2 + 0.3 + k * 0.4, 0.2, 4, 18, PI), {
          p: [0, F + ph - 0.3, zf2 + 0.1 + k * 0.1],
          c: k % 2 ? C.MAR : C.DOR,
          c2: C.DORL,
          ch: k % 2 ? 'm' : 's',
          jit: 0
        });
      // la herse à demi levée (en or au niveau 2)
      const HER = L >= 2 ? { c: C.DOR, c2: C.DORL, ch: 's' } : { c: 0x5a6070, c2: 0x8a90a0, ch: 's' },
        nh = Math.round(pw / 0.75);
      for (let i = 0; i <= nh; i++) {
        const x = -pw / 2 + 0.2 + ((pw - 0.4) * i) / nh;
        b.add(K.box(0.14, ph * 0.42, 0.14), Object.assign({ p: [x, F + ph - ph * 0.21, zf2 - 0.5], jit: 0 }, HER));
        b.add(
          K.cone(0.12, 0.4, 4),
          Object.assign({ p: [x, F + ph * 0.58 - 0.2, zf2 - 0.5], r: [PI, 0, 0], jit: 0 }, HER)
        );
      }
      for (let k = 0; k < 3; k++)
        b.add(
          K.box(pw - 0.3, 0.14, 0.14),
          Object.assign({ p: [0, F + ph - 0.5 - k * ph * 0.13, zf2 - 0.5], jit: 0 }, HER)
        );
      // l'emblème : le bouclier d'ardoise et les deux épées croisées
      const ye = F + ph + (T + 1.4 * g - F - ph) * 0.52,
        se = Math.min(g, (T + 1.4 * g - F - ph) / 6.2);
      b.group({ p: [0, ye, zf2 + 0.1], s: [se, se, 1] }, q => {
        q.add(K.cyl(1.7, 1.7, 0.3, 18), { r: [PI / 2, 0, 0], c: C.ARD, c2: C.ARDL, jit: 0 });
        q.add(K.torus(1.7, 0.16, 4, 22), { p: [0, 0, 0.15], c: C.DOR, ch: 's', jit: 0 });
        q.add(K.oct(0.5), { p: [0, 0, 0.25], s: [1, 1.3, 0.5], c: C.VIT, ch: 'g', jit: 0 });
        for (const s of [-1, 1])
          q.group({ p: [0, 0, 0.4], r: [0, 0, s * 0.75] }, e => {
            e.add(K.box(0.4, 5.2, 0.12), { p: [0, 0.6, 0], c: ACIER, c2: 0xffffff, ch: 's', jit: 0 });
            e.add(K.cone(0.28, 0.6, 4), { p: [0, 3.5, 0], c: ACIER, ch: 's', jit: 0 });
            e.add(K.box(1.6, 0.25, 0.25), { p: [0, -2.0, 0], c: C.DOR, ch: 's', jit: 0 });
            e.add(K.cyl(0.13, 0.13, 1.0, 6), { p: [0, -2.6, 0], c: C.DOR, jit: 0 });
            e.add(K.oct(0.22), { p: [0, -3.2, 0], c: C.DORL, ch: 's', jit: 0 });
          });
      });
      // niveau 2 : les braseros du châtelet
      if (L >= 2)
        for (const s of [-1, 1]) {
          const x = s * (xg + RG + 1.6),
            z = zg + 1.5;
          b.add(K.cyl(0.3, 0.4, 1.6, 6), { p: [x, F + 0.8, z], c: C.MAR, jit: 0 });
          b.add(K.cyl(1.0, 0.45, 0.8, 10), { p: [x, F + 2.0, z], c: C.DOR, ch: 's', jit: 0 });
          b.add(K.ico(0.65, 1), { p: [x, F + 2.8, z], s: [1, 1.4, 1], c: C.FEU, c2: C.FEUL, ch: 'g', jit: 0.1 });
        }
    }
    // dedans : les six présentoirs des armes du joueur (comme l'ancien Arsenal : le jeu y pose chaque arme, spots), et les râteliers le long des murs ; tout est dans la part « dedans »
    const Y0 = F + 0.12,
      d = K.make(956),
      so = K.make(957),
      col = [],
      marche = [],
      spots = [],
      TR = C.DOR,
      QUI = [
        ['pistolet', 1, 0],
        ['assaut', 1, 1],
        ['sniper', 1, 2],
        ['fusil', -1, 0],
        ['pompe', -1, 1],
        ['lance', -1, 2]
      ];
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const z = ZB + (ZF - ZB) * (0.2 + i * 0.28),
          x = s * (X - 1.4);
        d.add(K.box(0.6, 3.4 * g, 3 * g), { p: [x, Y0 + 1.7 * g, z], c: C.BOISD, jit: 0 });
        d.add(K.box(0.3 * g, 2.6 * g, 0.3 * g), {
          p: [x - s * 0.5, Y0 + 1.9 * g, z],
          c: [ACIER, C.DOR, 0x5fd1ff][i],
          ch: 's',
          jit: 0
        });
        d.add(K.oct(0.3 * g), { p: [x - s * 0.6, Y0 + 3.4 * g, z], c: C.VIT, ch: 'g', jit: 0 });
      }
    for (const [w, sd, j] of QUI) {
      const x = sd * X * 0.5,
        z = ZB + (ZF - ZB) * (0.22 + j * 0.27),
        yt = Y0 + 0.88;
      d.add(K.box(1.25, 0.14, 1.25), { p: [x, Y0 + 0.07, z], c: C.MARD, jit: 0.02 });
      d.add(K.cyl(0.46, 0.52, 0.18, 8), { p: [x, Y0 + 0.23, z], c: C.MARD, c2: C.MAR, jit: 0.02 });
      d.add(K.cyl(0.27, 0.33, 0.48, 8), { p: [x, Y0 + 0.56, z], c: C.BOISD, c2: C.BOIS, jit: 0.02 });
      d.add(K.cyl(0.64, 0.4, 0.12, 10), { p: [x, yt - 0.06, z], c: C.BOISD, c2: C.BOISL, jit: 0 });
      d.add(K.torus(0.64, 0.03, 3, 14), { p: [x, yt, z], r: [PI / 2, 0, 0], c: TR, ch: 's', jit: 0 });
      // le pupitre de la plaque, incliné vers l'allée
      d.add(K.box(0.07, 0.5, 0.07), { p: [x - sd * 0.8, Y0 + 0.25, z], c: 0x5a6070, ch: 's', jit: 0 });
      d.add(K.box(0.05, 0.3, 0.64), { p: [x - sd * 0.82, Y0 + 0.55, z], r: [0, 0, sd * 0.55], c: TR, ch: 's', jit: 0 });
      PRAT.rond(col, x, z, 0.75);
      PRAT.rond(col, x - sd * 0.8, z, 0.35);
      spots.push({ w, x, y: yt + 0.42, z, sd, plaque: [x - sd * 0.845, Y0 + 0.565, z, -sd * (PI / 2), 0.55] });
    }
    // ---- la forge (côté −X) : l'atelier voûté, le foyer, la cheminée carrée qui crache du feu ----
    let topF = 0,
      sPiv = [0, F + 0.8, 0],
      forge = [0, F + 1.3, 0];
    {
      const fx0 = -X - RT - 5 * g,
        fx1 = -X - 0.2,
        fz0 = ZB + RT + 1.2,
        fz1 = fz0 + 6 * g,
        hf = 4.2 * g,
        cx = fx0 + 1.6 * g,
        cz = fz0 + 1.6 * g,
        hc = T + (L >= 4 ? 8 : 4) * g,
        wc = 2.6 * Math.sqrt(g);
      CEL.bloc(b, fx0, fx1, fz0, fz1, F, hf, { faces: 'ga', or, frise: C.ARD, fen: false });
      CEL.mur(b, 'f', fx0, fx1, fz1, F, hf, { or, frise: C.ARD, fen: false, n: 2 });
      for (const t of [0.27, 0.73]) {
        const xa = fx0 + (fx1 - fx0) * t,
          wa = Math.min(1.9, (fx1 - fx0) * 0.17);
        CEL.plat(b, CEL.archP(wa, hf * 0.45, 8), fz1 + 0.04, 0.06, { p: [xa, F + 0.3, 0], c: 0x3b2a2a, jit: 0 });
        b.add(K.torus(wa + 0.15, 0.14, 4, 12, PI), {
          p: [xa, F + 0.3 + hf * 0.45, fz1 + 0.15],
          c: C.DOR,
          ch: 's',
          jit: 0
        });
        b.add(K.ico(wa * 0.6, 1), {
          p: [xa, F + 0.9, fz1 - 0.2],
          s: [1, 1.2, 0.5],
          c: C.FEU,
          c2: C.FEUL,
          ch: 'g',
          jit: 0.1
        });
      }
      b.add(K.box(wc, hc - F, wc), { p: [cx, (hc + F) / 2, cz], c: C.MARD, c2: C.MAR, jit: 0.02 });
      for (let y = F + hf + 3; y < hc - 1; y += 4.5)
        b.add(K.box(wc + 0.3, 0.3, wc + 0.3), { p: [cx, y, cz], c: C.DOR, ch: 's', jit: 0 });
      b.add(K.box(wc + 0.8, 0.7, wc + 0.8), { p: [cx, hc + 0.35, cz], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      const fe = K.make(952),
        sf = Math.sqrt(g);
      fe.add(K.ico(0.9 * sf, 1), {
        p: [cx, hc + 1.3 * sf, cz],
        s: [1, 1.5, 1],
        c: C.FEU,
        c2: C.FEUL,
        ch: 'g',
        jit: 0.12
      });
      fe.add(K.ico(0.6 * sf, 1), {
        p: [cx + 0.3, hc + 2.6 * sf, cz - 0.2],
        s: [1, 1.6, 1],
        c: C.FEUL,
        ch: 'g',
        jit: 0.12
      });
      for (let i = 0; i < 4; i++)
        fe.add(K.ico((0.8 + i * 0.3) * sf, 1), {
          p: [cx + i * 0.4, hc + (3.8 + i * 1.3) * sf, cz],
          c: C.FUM,
          c2: C.FUML,
          jit: 0.06
        });
      parts.push({
        name: 'feu',
        b: fe,
        parent: 'body',
        pivot: [cx, hc + 1, cz],
        anim: [
          { k: 'scl', axis: 'y', amp: 0.15, sp: 2.2 },
          { k: 'pos', axis: 'y', amp: 0.3, sp: 0.6 }
        ]
      });
      topF = hc + 8 * sf;
      // le soufflet de la forge (il se gonfle), devant l'arche de gauche ; le foyer rougeoie au milieu des deux arches
      so.add(K.box(1.5 * sf, 0.7 * sf, 1.0 * sf), {
        p: [fx0 + 1.2 * sf, F + 0.55 * sf, fz1 + 0.9],
        c: C.BOISD,
        c2: C.BOIS,
        jit: 0.02
      });
      so.add(K.box(1.2 * sf, 0.5 * sf, 0.8 * sf), {
        p: [fx0 + 1.2 * sf, F + 1.0 * sf, fz1 + 0.9],
        c: 0x7a4a2a,
        jit: 0.03
      });
      so.add(K.cone(0.2 * sf, 0.9, 5), {
        p: [fx0 + 1.2 * sf + 0.9 * sf, F + 0.55 * sf, fz1 + 0.4],
        r: [0, 0, -PI / 2],
        c: 0x5a6070,
        ch: 's',
        jit: 0
      });
      forge = [(fx0 + fx1) / 2, F + 1.3, fz1 + 0.5];
      sPiv = [fx0 + 1.2 * sf, F + 0.8 * sf, fz1 + 0.9];
      PRAT.cadre(col, fx0, fx1, fz0, fz1, 1.3);
      PRAT.rond(col, fx0 + 1.2 * sf, fz1 + 0.9, 0.9 * sf);
      // niveau 2 : la grande meule qui tourne devant la forge, l'enclume et le marteau
      if (L >= 2) {
        const mx = (fx0 + fx1) / 2,
          rm = 2.0 * g,
          my = F + rm + 0.6,
          mz = fz1 + 3.2 + rm * 0.3;
        for (const dx of [-1, 1])
          b.add(K.box(0.6, my - F + 0.4, 0.8), {
            p: [mx + dx * (0.5 * g + 0.5), F + (my - F + 0.4) / 2, mz],
            c: C.MAR,
            jit: 0
          });
        b.add(K.box(1.6 * g + 1, 0.4, 0.4), { p: [mx, my, mz], c: C.DOR, ch: 's', jit: 0 });
        CEL.tourne(parts, 953, 'meule', [mx, my, mz], 'x', 0.9, q => {
          q.add(K.cyl(rm, rm, 0.7 * g, 24), {
            p: [mx, my, mz],
            r: [0, 0, PI / 2],
            c: 0xb8b2c8,
            c2: 0xd8d4e6,
            jit: 0.02
          });
          for (const dx of [-1, 1]) {
            q.add(K.torus(rm, 0.12, 4, 26), {
              p: [mx + dx * 0.36 * g, my, mz],
              r: [0, PI / 2, 0],
              c: C.DOR,
              ch: 's',
              jit: 0
            });
            for (let k = 0; k < 6; k++)
              q.add(K.box(0.08, rm * 1.9, 0.12), {
                p: [mx + dx * 0.37 * g, my, mz],
                r: [(k * PI) / 6, 0, 0],
                c: C.DOR,
                jit: 0
              });
          }
        });
        PRAT.rond(col, mx, mz, rm + 0.5);
        const ax = fx0 + 1.5,
          az = fz1 + 2.5;
        b.add(K.box(1.4 * g, 0.8 * g, 0.9 * g), { p: [ax, F + 0.4 * g, az], c: C.MARD, jit: 0 });
        b.add(K.box(2.0 * g, 0.6 * g, 0.9 * g), {
          p: [ax, F + 1.1 * g, az],
          c: 0x5a6070,
          c2: 0x8a90a0,
          ch: 's',
          jit: 0
        });
        b.add(K.cone(0.45 * g, 0.8 * g, 4), {
          p: [ax - 1.2 * g, F + 1.15 * g, az],
          r: [0, 0, PI / 2],
          c: 0x5a6070,
          ch: 's',
          jit: 0
        });
        b.add(K.box(0.15 * g, 1.6 * g, 0.15 * g), {
          p: [ax + 0.5 * g, F + 1.9 * g, az],
          r: [0, 0, -0.5],
          c: C.BOISD,
          jit: 0
        });
        b.add(K.box(0.7 * g, 0.45 * g, 0.45 * g), { p: [ax + 0.9 * g, F + 2.6 * g, az], c: C.DOR, ch: 's', jit: 0 });
        PRAT.rond(col, ax, az, 1.3 * g);
      }
    }
    // ---- les tours d'angle : deux devant, puis deux derrière (niveau 3) ; elles montent au niveau 4 sous leurs toits d'ardoise ----
    const HT = T + (L >= 4 ? 7 : 3) * g;
    let topT = 0;
    const yft = [];
    for (let y = F + 3.5; y < HT - 4; y += 6.5) yft.push(y);
    for (const [x, z] of [
      [-X, ZF],
      [X, ZF]
    ].concat(
      L >= 3
        ? [
            [-X, ZB],
            [X, ZB]
          ]
        : []
    ))
      topT = Math.max(
        topT,
        CEL.tour(b, {
          x,
          z,
          R: RT,
          y0: F,
          H: HT,
          nf: Math.round(4 * Math.sqrt(g)),
          yf: yft,
          bands: [T].concat(
            yft.slice(1).map(y => y - 0.9),
            [HT - 0.3]
          ),
          toit: L >= 4 ? 'cone' : 'creneaux',
          or
        })
      );
    // ---- niveau 3 : le donjon, sur la halle, au fond ----
    let topD = T;
    const dz = ZB + 5.5 * g,
      DW = 4.6 * g;
    if (L >= 3 && !coupe) {
      const HD = (L >= 4 ? 13 : 8) * g;
      topD = CEL.bloc(b, -DW, DW, dz - DW, dz + DW, T, HD, { or, frise: C.ARD, hw: 0.8, fh: 3.2 });
      for (const [a, c] of [
        [
          [-DW - 0.3, dz - DW - 0.3],
          [DW + 0.3, dz - DW - 0.3]
        ],
        [
          [-DW - 0.3, dz + DW + 0.3],
          [DW + 0.3, dz + DW + 0.3]
        ],
        [
          [-DW - 0.3, dz - DW - 0.3],
          [-DW - 0.3, dz + DW + 0.3]
        ],
        [
          [DW + 0.3, dz - DW - 0.3],
          [DW + 0.3, dz + DW + 0.3]
        ]
      ])
        CEL.creneaux(b, a[0], a[1], c[0], c[1], topD, { mach: 1, or });
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          b.add(K.cyl(0.9 * Math.sqrt(g), 0.9 * Math.sqrt(g), 3.2, 8), {
            p: [sx * DW, topD + 1.2, dz + sz * DW],
            c: C.MAR,
            jit: 0
          });
          b.add(K.cone(1.2 * Math.sqrt(g), 2.6 * Math.sqrt(g), 8), {
            p: [sx * DW, topD + 2.8 + 1.3 * Math.sqrt(g), dz + sz * DW],
            c: C.ARD,
            c2: C.ARDL,
            jit: 0
          });
        }
      // le mât et le grand étendard
      const hm = 7 * Math.sqrt(g);
      b.add(K.cyl(0.12, 0.16, hm, 6), { p: [0, topD + hm / 2, dz], c: C.DOR, ch: 's', jit: 0 });
      CEL.plat(
        b,
        [
          [0, 0],
          [3.6 * Math.sqrt(g), -0.5],
          [3.0 * Math.sqrt(g), -1.3 * Math.sqrt(g)],
          [3.6 * Math.sqrt(g), -2.2 * Math.sqrt(g)],
          [0, -2.4 * Math.sqrt(g)]
        ],
        dz - 0.04,
        0.08,
        { p: [0.12, topD + hm - 0.2, 0], c: 0x6a3fd0, c2: C.VIT, jit: 0 }
      );
      b.add(K.oct(0.3), { p: [0, topD + hm + 0.3, dz], c: C.DORL, ch: 's', jit: 0 });
      // niveau 5 : la baliste d'or du donjon
      if (L >= 5)
        b.group({ p: [0, topD + 0.2, dz + DW * 0.45], s: [Math.sqrt(g), Math.sqrt(g), Math.sqrt(g)] }, q => {
          q.add(K.box(0.5, 0.9, 3.4), { p: [0, 0.7, 0], c: C.BOISD, jit: 0 });
          q.add(K.box(0.2, 0.2, 4.2), { p: [0, 1.3, 0.5], r: [-0.12, 0, 0], c: C.DOR, ch: 's', jit: 0 });
          q.add(
            K.tube(
              [
                [-2.2, 1.3, 0.2],
                [0, 1.5, 1.6],
                [2.2, 1.3, 0.2]
              ],
              0.09,
              4
            ),
            { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
          );
          q.add(K.cone(0.16, 0.7, 4), { p: [0, 1.6, 3.0], r: [PI / 2 - 0.12, 0, 0], c: ACIER, ch: 's', jit: 0 });
          for (const s of [-1, 1])
            q.add(K.cyl(0.5, 0.5, 0.14, 10), {
              p: [s * 0.45, 0.5, -0.8],
              r: [0, 0, PI / 2],
              c: C.DOR,
              ch: 's',
              jit: 0
            });
        });
      topD += hm + 0.6;
    }
    // ---- niveau 5 : les bannières des murs, les torchères du chemin de ronde ----
    if (L >= 5 && !coupe) {
      const nb = Math.round(3 * g);
      for (const s of [-1, 1])
        for (let i = 0; i < nb; i++) {
          const z = ZB + ((ZF - ZB) * (i + 0.5)) / nb;
          if (s > 0 && z < ZB + RT + 6) continue;
          b.group({ p: [s * (X + 0.5), T - 1.6, z], r: [0, (s * PI) / 2, 0], s: [Math.sqrt(g), Math.sqrt(g), 1] }, q =>
            CEL.banniere(q, [0, 0, 0], 0, 4.2, i % 2 ? C.ARD : 0x6a3fd0)
          );
          b.add(K.cyl(0.08, 0.1, 2.2, 5), { p: [s * (X - 0.6), T + 1.1, z + 1.5], c: C.DOR, jit: 0 });
          b.add(K.ico(0.35, 1), {
            p: [s * (X - 0.6), T + 2.5, z + 1.5],
            s: [1, 1.4, 1],
            c: C.FEU,
            c2: C.FEUL,
            ch: 'g',
            jit: 0.1
          });
        }
    }
    // ---- l'escalier dehors (côté +X) jusqu'au chemin de ronde ; les lanternes de l'allée ----
    // (géants) l'escalier part du socle devant la façade et longe le mur est jusqu'au chemin de ronde, en une volée (dans la maquette il arrivait contre la tour d'angle)
    const esc = { s: 1, xi: X + RT + 0.8, xb: X + 0.4, w: 3, z0: ZF + 6, z1: ZB + RT + 3.2, y0: F, y1: T };
    CEL.monte(b, esc);
    for (const s of [-1, 1])
      for (let i = 0; i < Math.round(2 * g); i++)
        CEL.lanterne(b, [s * (pw / 2 + 1.2), F, ZF + 2.4 * g + 2.5 + i * 3.2 - (Math.round(2 * g) - 1) * 1.6], or);
    if (L >= 6) CEL.cristalFl(parts, 955, [0, Math.max(topD, T + 8) + 4.5, L >= 3 ? dz : -3 * g], 2);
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
    // ---- praticable : le socle, la halle, le chemin de ronde sur le toit par l'escalier (côté +X), le châtelet
    const ZP = ZF + 2.4 * g + 6,
      HWp = X + RT + 8,
      per = PRAT.perron(marche, F, pw + 8, ZP);
    PRAT.sol(marche, -HWp, HWp, ZB - RT - 2, ZP, F);
    PRAT.sol(marche, -X + 0.6, X - 0.6, ZB + 0.6, ZF - 0.6, Y0);
    PRAT.sol(marche, -X - 0.4, X + 0.4, ZB - 0.4, ZF + 0.4, T);
    PRAT.monte(col, marche, esc);
    PRAT.cadre(
      col,
      -HWp - 0.8,
      HWp + 0.8,
      ZB - RT - 2.8,
      ZP + 0.8,
      1.6,
      [-3, F - 0.3],
      (x, z) => z > ZF + 3 && Math.abs(x) < per.hw + 1.6
    );
    // les murs de la halle (le mur et son talus) arrêtent d'en bas ; le toit se marche
    PRAT.mur(col, -X, ZB, X, ZB, 1.5, [-3, T - 0.3]);
    for (const sd of [-1, 1]) PRAT.mur(col, sd * X, ZB, sd * X, ZF, 1.5, [-3, T - 0.3]);
    PRAT.mur(col, -X, ZF, X, ZF, 1.3, [-3, T - 0.3], (x, z) => Math.abs(x) < pw / 2 + 0.2);
    // le parapet du chemin de ronde (ouvert là où le pont arrive, à l'est, vers le fond)
    PRAT.cadre(
      col,
      -X - 0.4,
      X + 0.4,
      ZB - 0.4,
      ZF + 0.4,
      0.7,
      [T - 0.5, T + 1.5],
      (x, z) => x > 0 && z < ZB + RT + 4.4 && z > ZB + RT,
      'd'
    );
    PRAT.mur(col, X + 0.4, ZB + RT + 4.4, X + 0.4, ZF + 0.4, 0.7, [T - 0.5, T + 1.5]);
    for (const sd of [-1, 1]) PRAT.rond(col, sd * X, ZF, RT + 0.8);
    if (L >= 3) for (const sd of [-1, 1]) PRAT.rond(col, sd * X, ZB, RT + 0.8);
    for (const sd of [-1, 1]) PRAT.rond(col, sd * (pw / 2 + RG0 + 0.2), ZF + RG0 * 0.7, RG0 + 0.5);
    if (L >= 2)
      for (const sd of [-1, 1]) PRAT.rond(col, sd * (pw / 2 + RG0 + 0.2 + RG0 + 1.6), ZF + RG0 * 0.7 + 1.5, 0.8);
    if (L >= 3) PRAT.rond(col, 0, ZB + 5.5 * g, 4.6 * g * 1.3, [T - 0.5, T + 40]);
    return {
      parts: [
        { name: 'body', b },
        { name: 'dedans', b: d, parent: 'body' },
        { name: 'soufflet', b: so, parent: 'body', pivot: sPiv, anim: [{ k: 'rot', axis: 'z', amp: 0.09, sp: 2.2 }] }
      ].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      spots,
      col,
      marche,
      forge,
      porte: [0, ZF + 2.4 * g + 4],
      lab: [0, Math.max(topT, topF, topD, T + 8) + 2, -3],
      essai: {
        esc,
        haut: T - 0.3,
        dedans: [-X + 2, X - 2, ZB + 2, ZF - 2],
        chemin: cheminSimple(esc, [X - 3, ZB + RT + 8]),
        porte: [0, ZF + 2.4 * g + 4]
      },
      rad: 21 * g
    };
  };
  MODELS['vil.armes'] = MODELS['cel.armes'];
}
