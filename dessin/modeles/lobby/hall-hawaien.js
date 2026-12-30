// LE HALL DES HÉROS HAWAÏEN (MODELS['cel.hall-hawaien']) : une grande case à toit de palmes, un dragon de jade couché sur le faîte.
// Demande de Grand Dieu tout-puissant, 30/12/2026 : le Hall des héros dans un style hawaïen, « mais toujours un petit peu dragon ».
// Mêmes places que la cathédrale (vil.hall) : porte vers +Z, les six socles, l'emprise de 10,6 m. On y entre à pied.
// ctx.lvl (1 à 6) : 1 la case, les tikis et le dragon · 2 les six couleurs, les colliers de fleurs · 3 les palmiers et les planches de surf
//   · 4 les ailes du dragon, les grands tikis-dragons · 5 la lave autour de la terrasse · 6 l'or et les six cristaux.
// En plus de la recette : spots (les six socles), col (cercles [x, z, r] au sol), porte, lab, rad, comme vil.hall.
{
  const { PAL, TAU } = K,
    PI = Math.PI;
  const LAVE = 0x4a4550,
    LAVEL = 0x6d6672,
    LAVED = 0x37333d,
    KOA = 0x9a5a30,
    KOAL = 0xc07a42,
    KOAD = 0x6b3b20,
    BAMB = 0xd9b866,
    BAMBD = 0xb08a3e,
    PAILLE = 0xc99a4e,
    PAILLEL = 0xe6c274,
    PAILLED = 0x94692f,
    KAPA = 0xf3e3c0,
    ROUGE = 0xc2402c,
    JADE = 0x1f9a83,
    JADEL = 0x5fd0ae,
    JADED = 0x12685e,
    OR = PAL.gold,
    ORD = PAL.goldD,
    CHAUD = 0xff7a1e;
  // les mesures reprises de la cathédrale : sol, demi-largeur, façade, fond, niches
  const Y0 = 0.12,
    W = 4.85,
    ZF = 7.0,
    ZB = -8.0,
    SX = 3.4,
    NZ = [4.2, 1.0, -2.2],
    PZ = [ZF, 2.6, -0.6, -3.9, ZB],
    QUI = [
      ["feu", 1, 0],
      ["eau", -1, 0],
      ["bois", 1, 1],
      ["terre", -1, 1],
      ["elec", 1, 2],
      ["vent", -1, 2],
    ];
  // nappe de triangles tournés du côté du point rendu par vers() ; G = grille de points [i][j]
  const nappe = (G, vers) => {
    const v = [],
      tri = (a, b, c) => {
        const u = b.map((q, i) => q - a[i]),
          w = c.map((q, i) => q - a[i]),
          n = [
            u[1] * w[2] - u[2] * w[1],
            u[2] * w[0] - u[0] * w[2],
            u[0] * w[1] - u[1] * w[0],
          ],
          m = vers([0, 1, 2].map((i) => (a[i] + b[i] + c[i]) / 3));
        if (
          n[0] * (m[0] - a[0]) + n[1] * (m[1] - a[1]) + n[2] * (m[2] - a[2]) >=
          0
        )
          v.push(...a, ...b, ...c);
        else v.push(...a, ...c, ...b);
      };
    for (let i = 0; i < G.length - 1; i++)
      for (let j = 0; j < G[i].length - 1; j++) {
        tri(G[i][j], G[i + 1][j], G[i + 1][j + 1]);
        tri(G[i][j], G[i + 1][j + 1], G[i][j + 1]);
      }
    return { v, n: null };
  };
  // un poteau sculpté : un visage de tiki tourné vers +Z, haut de h, large de r
  const tiki = (b, h, r, c, fin) => {
    b.add(K.cyl(r * 0.92, r * 1.08, h, 8, { a0: PI / 8 }), {
      p: [0, h / 2, 0],
      c: K.shade(c, 0.75),
      c2: c,
      jit: 0.05,
    });
    for (const y of [0.05, 0.95])
      b.add(K.cyl(r * 1.18, r * 1.18, h * 0.035, 8, { a0: PI / 8 }), {
        p: [0, h * y, 0],
        c: BAMBD,
        jit: 0.03,
      });
    const f = Math.min(h * 0.4, r * 4.2),
      y = h * 0.52;
    b.add(K.box(r * 2.1, f * 0.13, r * 0.7), {
      p: [0, y + f * 0.86, r * 0.75],
      r: [0.25, 0, 0],
      c: K.shade(c, 1.2),
      jit: 0,
    });
    b.add(K.box(r * 0.5, f * 0.4, r * 0.6, 0.6, 0.5), {
      p: [0, y + f * 0.6, r * 1.02],
      c: K.shade(c, 1.15),
      jit: 0,
    });
    b.sym((k) => {
      b.add(K.cyl(r * 0.34, r * 0.34, r * 0.25, fin ? 8 : 6), {
        p: [k * r * 0.5, y + f * 0.65, r * 0.93],
        r: [PI / 2, 0, 0],
        c: KAPA,
        jit: 0,
      });
      b.add(K.cyl(r * 0.16, r * 0.16, r * 0.3, fin ? 6 : 4), {
        p: [k * r * 0.5, y + f * 0.65, r * 0.96],
        r: [PI / 2, 0, 0],
        c: 0x2a1a14,
        jit: 0,
      });
    });
    b.add(K.box(r * 1.6, f * 0.26, r * 0.4), {
      p: [0, y + f * 0.22, r * 0.88],
      c: 0x5a1c16,
      jit: 0,
    });
    for (let i = 0; i < 4; i++)
      for (const q of fin ? [0.29, 0.15] : [0.22])
        b.add(K.box(r * 0.3, f * 0.1, r * 0.2), {
          p: [(i - 1.5) * r * 0.38, y + f * q, r * 1.06],
          c: KAPA,
          jit: 0,
        });
  };

  // une fleur d'hibiscus : une coupe à cinq pétales et son cœur
  const FL = [0xff5f8a, 0xffd34d, 0xffffff, 0xff8a3c, 0xe8447a];
  const fleur = (b, p, t, i, rot) =>
    b.group({ p, r: rot || [0, 0, 0] }, (b) => {
      b.add(K.cyl(t, t * 0.25, t * 0.6, 5, { a0: i }), {
        c: K.shade(FL[i % 5], 0.8),
        c2: FL[i % 5],
        jit: 0.04,
      });
      b.add(K.oct(t * 0.3), {
        p: [0, t * 0.42, 0],
        c: i % 5 === 1 ? 0xd4572a : 0xffe27a,
        jit: 0,
      });
    });
  // la tête du dragon, tournée vers +Z, la nuque à l'origine ; gueule entrouverte
  const tete = (b, corne, ch) => {
    // des anneaux à huit points, d'avant en arrière : z, demi-largeur, dessous, dessus
    const peau = (S, c, c2, dy) => {
      const A = S.map(([z, w, bas, haut]) =>
          Array.from({ length: 9 }, (_, i) => {
            const t = (i / 8) * TAU + PI / 8,
              x = Math.cos(t) / Math.cos(PI / 8),
              y = Math.sin(t) / Math.cos(PI / 8);
            return [
              Math.max(-1, Math.min(1, x)) * w,
              dy +
                (bas + haut) / 2 +
                (Math.max(-1, Math.min(1, y)) * (haut - bas)) / 2,
              z,
            ];
          }),
        ),
        m = (i) =>
          [0, 1, 2].map(
            (e) => A[i].slice(0, 8).reduce((q, p) => q + p[e], 0) / 8,
          );
      b.add(
        nappe(A, (p) => [p[0] * 9, dy + (p[1] - dy) * 9, p[2]]),
        { c, c2, jit: 0.04 },
      );
      for (const [i, d] of [
        [0, -9],
        [A.length - 1, 9],
      ])
        b.add(
          nappe([A[i], A[i].map(() => m(i))], (p) => [p[0], p[1], p[2] + d]),
          { c, c2, jit: 0.03 },
        );
    };
    peau(
      [
        [-0.7, 0.62, -0.5, 0.55],
        [0, 0.82, -0.35, 0.72],
        [0.7, 0.72, -0.2, 0.62],
        [1.5, 0.5, -0.12, 0.36],
        [2.2, 0.46, -0.12, 0.34],
        [2.6, 0.3, -0.05, 0.22],
      ],
      JADE,
      JADEL,
      0.1,
    );
    b.group({ p: [0, -0.2, 0], r: [0.34, 0, 0] }, (b) => {
      const g = b;
      g.add(K.box(1.1, 0.26, 2.2, 1, 1), {
        p: [0, -0.16, 1.05],
        c: JADED,
        c2: JADE,
        jit: 0.03,
      });
      g.add(K.box(0.8, 0.1, 1.9), {
        p: [0, -0.01, 1.1],
        c: 0xd8405a,
        jit: 0.02,
      });
      g.add(K.box(0.72, 0.24, 0.5, 0.7, 0.6), {
        p: [0, -0.14, 2.3],
        c: JADED,
        c2: JADE,
        jit: 0.03,
      });
      g.sym((k) => {
        for (let i = 0; i < 4; i++)
          g.add(K.cone(0.075, 0.26, 4), {
            p: [k * 0.44, 0.08, 0.75 + i * 0.46],
            c: KAPA,
            jit: 0,
          });
      });
      // la barbe de feuilles
      for (let i = -1; i < 2; i++)
        g.add(K.cone(0.15, 0.9 - Math.abs(i) * 0.25, 4), {
          p: [i * 0.24, -0.62, 2.0 - Math.abs(i) * 0.25],
          r: [PI - 0.3, 0, i * 0.2],
          c: PAL.leafL,
          c2: PAL.leaf,
        });
    });
    b.sym((k) => {
      for (let i = 0; i < 4; i++)
        b.add(K.cone(0.08, 0.32, 4), {
          p: [k * 0.4, -0.14, 0.95 + i * 0.44],
          r: [PI, 0, 0],
          c: KAPA,
          jit: 0,
        });
      // l'œil sous son arcade, la narine
      b.add(K.sph(0.25, 9, 7), {
        p: [k * 0.6, 0.58, 0.82],
        c: 0xffc23a,
        ch: "g",
        flat: false,
        jit: 0,
      });
      b.add(K.box(0.075, 0.32, 0.1), {
        p: [k * 0.72, 0.58, 1.02],
        r: [0, k * 0.55, 0],
        c: 0x221014,
        jit: 0,
      });
      b.add(K.box(0.44, 0.16, 0.85, 0.75, 0.8), {
        p: [k * 0.56, 0.81, 0.72],
        r: [0.3, k * 0.2, k * 0.18],
        c: JADED,
        c2: JADE,
        jit: 0,
      });
      b.add(K.cone(0.13, 0.2, 5), {
        p: [k * 0.24, 0.42, 2.25],
        r: [-0.5, 0, 0],
        c: JADEL,
        jit: 0,
      });
      // les cornes, les oreilles en feuilles, la moustache
      b.add(
        K.tube(
          K.curve(
            [
              [k * 0.42, 0.7, -0.1],
              [k * 0.75, 1.3, -0.8],
              [k * 1.05, 1.6, -1.7],
              [k * 1.0, 2.2, -2.4],
            ],
            7,
          ),
          [0.22, 0.2, 0.17, 0.14, 0.1, 0.06, 0],
          6,
        ),
        { c: K.shade(corne, 0.75), c2: corne, ch, jit: 0.02 },
      );
      for (let i = 0; i < 3; i++)
        b.add(
          K.prism(
            [
              [0, -0.05],
              [0.24, 0.45],
              [0, 1.25 - i * 0.2],
              [-0.2, 0.45],
            ],
            0.05,
          ),
          {
            p: [k * 0.76, 0.3 - i * 0.24, -0.3],
            r: [PI / 2 - 0.35 + i * 0.2 + PI, k * (0.75 - i * 0.12), k * 0.4],
            c: i % 2 ? CHAUD : ROUGE,
            c2: 0xffb648,
            jit: 0.02,
          },
        );
      b.add(
        K.tube(
          K.curve(
            [
              [k * 0.38, 0.12, 2.35],
              [k * 0.95, 0.0, 2.7],
              [k * 1.35, 0.35, 2.2],
              [k * 1.8, 0.25, 1.6],
            ],
            6,
          ),
          [0.06, 0.055, 0.05, 0.04, 0.03, 0],
          4,
        ),
        { c: 0xffc23a, jit: 0 },
      );
    });
    for (let i = 0; i < 3; i++)
      b.add(K.cone(0.14, 0.5 - i * 0.08, 4), {
        p: [0, 0.9 - i * 0.17, 0.05 + i * 0.6],
        r: [-0.5, 0, 0],
        c: corne,
        ch,
        jit: 0,
      });
  };

  // un palmier : tronc courbe à anneaux, neuf palmes qui retombent, deux noix ; dx, dz : vers où il penche
  const palmier = (b, x, z, h, dx, dz) => {
    const P = K.curve(
        [
          [x, 0, z],
          [x + dx * 0.15, h * 0.35, z + dz * 0.15],
          [x + dx * 0.5, h * 0.7, z + dz * 0.5],
          [x + dx, h, z + dz],
        ],
        7,
      ),
      c = P[P.length - 1];
    b.add(
      K.tube(
        P,
        P.map((_, i) => 0.32 - (0.15 * i) / (P.length - 1)),
        6,
      ),
      { c: 0x8a6238, c2: 0xb58d58, jit: 0.1 },
    );
    b.add(K.ico(0.4, 0), { p: c, c: PAL.leafD });
    for (let i = 0; i < 2; i++)
      b.add(K.ico(0.24, 0), {
        p: [c[0] + (i ? 0.3 : -0.28), c[1] - 0.3, c[2] + (i ? 0.2 : -0.15)],
        c: 0x7a4a24,
      });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + x,
        l = 2.4 + (i % 3) * 0.3,
        m = i % 2 ? 0.75 : 0.35,
        s = [Math.sin(a), Math.cos(a)],
        pt = (t, w) => {
          const y =
              c[1] + 0.25 + m * Math.sin(t * PI * 0.75) * 1.4 - t * t * 1.9,
            g = 0.62 * Math.sin(Math.min(1, t * 1.15 + 0.08) * PI) * w;
          return [
            c[0] + s[0] * l * t + s[1] * g,
            y - Math.abs(w) * 0.22,
            c[2] + s[1] * l * t - s[0] * g,
          ];
        },
        T = [0, 0.25, 0.5, 0.75, 1];
      for (const v of [30, -30])
        b.add(
          nappe(
            T.map((t) => [pt(t, -1), pt(t, 0), pt(t, 1)]),
            (p) => [p[0], p[1] + v, p[2]],
          ),
          {
            c: i % 2 ? PAL.leaf : PAL.leafD,
            c2: i % 2 ? PAL.leafL : PAL.leaf,
            jit: 0.1,
          },
        );
    }
  };
  // une torche : un bambou, une coupe tressée, la flamme
  const torche = (b, x, z, h, s) => {
    b.add(K.cyl(0.07, 0.1, h, 6), { p: [x, h / 2, z], c: BAMBD, c2: BAMB });
    for (const y of [0.35, 0.7])
      b.add(K.cyl(0.12, 0.12, 0.08, 6), {
        p: [x, h * y, z],
        c: PAILLED,
        jit: 0,
      });
    b.add(K.cyl(0.3 * s, 0.12 * s, 0.42 * s, 7), {
      p: [x, h + 0.15 * s, z],
      c: KOAD,
      c2: KOAL,
    });
    SH.flame(b, { p: [x, h + 0.32 * s, z], s: 1.35 * s });
  };
  // un buisson d'hibiscus
  const buisson = (b, x, z, t, i) => {
    b.add(K.ico(0.55 * t, 0), {
      p: [x, 0.35 * t, z],
      s: [1.25, 0.9, 1.1],
      c: PAL.leafD,
      c2: PAL.leaf,
      jit: 0.08,
    });
    b.add(K.ico(0.4 * t, 0), {
      p: [x + 0.45 * t, 0.28 * t, z + 0.2 * t],
      c: PAL.leaf,
      c2: PAL.leafL,
      jit: 0.08,
    });
    for (let j = 0; j < 4; j++)
      fleur(
        b,
        [
          x + Math.sin(j * 1.7 + i) * 0.5 * t,
          0.62 * t + (j % 2) * 0.16,
          z + Math.cos(j * 1.7 + i) * 0.45 * t,
        ],
        0.2 * t,
        i + j,
        [Math.cos(j * 1.7 + i) * 0.7, 0, -Math.sin(j * 1.7 + i) * 0.7],
      );
  };

  const hall = (ctx) => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(730),
      spots = [],
      col = [],
      dor = L >= 6,
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++)
          cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };

    const morceaux = [],
      piece = (nom) => morceaux.push([nom, b.items.length]);
    // ---- la terrasse : blocs de pierre de lave tout autour, plancher de koa, marches, natte tressée
    piece("la terrasse");
    b.add(K.box(12.4, Y0, 17.6), {
      p: [0, Y0 / 2, -0.6],
      c: LAVED,
      c2: LAVE,
      jit: 0.04,
    });
    const bloc = (x, z) =>
      b.add(K.rock(0.56, Math.floor(b.rnd() * 900), 0, 0.2), {
        p: [x, 0.1, z],
        s: [1.05, 0.5 + b.rnd() * 0.25, 1.05],
        c: LAVED,
        c2: LAVEL,
        jit: 0.06,
      });
    for (let z = -9.2; z < 8.2; z += 0.98)
      for (const k of [1, -1]) bloc(k * 6.15, z);
    for (let x = -5.2; x < 5.4; x += 0.98) {
      bloc(x, -9.3);
      if (Math.abs(x) > 2.7) bloc(x, 8.1);
    }
    for (let i = 0; i < 12; i++)
      b.add(K.box(0.76, 0.05, 15.4), {
        p: [-4.4 + i * 0.8, Y0 + 0.005, -0.5],
        c: K.shade(i % 2 ? KOA : KOAL, 0.9 + b.rnd() * 0.15),
        jit: 0.03,
      });
    b.add(K.box(5, Y0, 1.1), { p: [0, Y0 / 2, 8.5], c: LAVE, c2: LAVEL });
    b.add(K.box(5.8, Y0 / 2, 0.9), { p: [0, Y0 / 4, 9.3], c: LAVED, c2: LAVE });
    piece("la natte");
    b.add(K.box(1.9, 0.03, 15.6), {
      p: [0, Y0 + 0.045, 0.2],
      c: KAPA,
      jit: 0.02,
    });
    for (let i = 0; i < 19; i++)
      b.group({ p: [0, Y0 + 0.062, -7.1 + i * 0.82] }, (b) =>
        b.sym((k) =>
          b.add(
            K.prism(
              [
                [0, -0.36],
                [0.8, 0],
                [0, 0.36],
              ],
              0.012,
            ),
            {
              p: [k * 0.06, 0, 0],
              s: [k, 1, 1],
              c: i % 2 ? ROUGE : JADED,
              jit: 0,
            },
          ),
        ),
      );

    // ---- les poteaux tikis, et entre eux des murets de pierre de lave
    for (const k of [1, -1]) {
      piece(k > 0 ? "les tikis de droite" : "les tikis de gauche");
      for (const z of PZ) {
        b.group(
          { p: [k * W, Y0, z], r: [0, z === ZF ? 0 : (k * PI) / 2, 0] },
          (b) => tiki(b, 5.3, 0.34, KOA),
        );
        cerc(k * W, z, 0.55);
      }
      b.group({ p: [k * 2.45, Y0, ZF] }, (b) => tiki(b, 6.6, 0.4, KOAL, 1));
      cerc(k * 2.45, ZF, 0.6);
      for (let i = 0; i < 4; i++) {
        const d = PZ[i] - PZ[i + 1] - 0.7;
        SH.blockWall(b, {
          p: [k * W, Y0, (PZ[i] + PZ[i + 1]) / 2],
          r: [0, PI / 2, 0],
          w: d,
          h: 1.05,
          d: 0.5,
          rows: 3,
          cols: Math.round(d / 0.75),
          c: LAVEL,
        });
        b.add(K.box(0.62, 0.1, d), {
          p: [k * W, Y0 + 1.1, (PZ[i] + PZ[i + 1]) / 2],
          c: KOAL,
          jit: 0.03,
        });
      }
      SH.blockWall(b, {
        p: [k * 3.65, Y0, ZF],
        w: 1.7,
        h: 1.05,
        d: 0.5,
        rows: 3,
        cols: 2,
        c: LAVEL,
      });
      b.add(K.box(1.7, 0.1, 0.62), {
        p: [k * 3.65, Y0 + 1.1, ZF],
        c: KOAL,
        jit: 0.03,
      });
      chaine(k * W, ZB, k * W, ZF, 0.55);
      chaine(k * 2.5, ZF, k * W, ZF, 0.55);
      b.add(K.cyl(0.2, 0.2, 15.8, 7), {
        p: [k * W, 5.45, (ZF + ZB) / 2],
        r: [PI / 2, 0, 0],
        c: BAMBD,
        c2: BAMB,
      });
    }
    piece("le fond de bambou");
    SH.blockWall(b, {
      p: [0, Y0, ZB],
      w: 9,
      h: 1.05,
      d: 0.5,
      rows: 3,
      cols: 11,
      c: LAVEL,
    });
    chaine(-W, ZB, W, ZB, 0.55);
    // le fond : un paravent de bambous
    for (let i = 0; i < 26; i++)
      b.add(K.cyl(0.15, 0.16, 5 + b.rnd() * 0.3, 6), {
        p: [-4.4 + i * 0.352, 2.7, ZB],
        c: i % 3 ? BAMBD : PAILLED,
        c2: i % 3 ? BAMB : PAILLEL,
        jit: 0.03,
      });
    for (const z of [ZF, ZB])
      b.add(K.cyl(0.2, 0.2, 10.4, 7), {
        p: [0, 5.45, z],
        r: [0, 0, PI / 2],
        c: BAMBD,
        c2: BAMB,
      });
    // ---- le toit : deux grands pans creusés, huit rangs de palmes qui se recouvrent, le faîte relevé comme une proue à chaque bout
    const YF = 12,
      zc = -0.4,
      // un point du toit : u de 0 (le faîte) à 1 (le bord), v de -1 (le fond) à 1 (la porte), h au-dessus de la charpente
      toit = (k, u, v, h) => {
        const x = 6.5 * u,
          bout = 10.4 - 1.5 * u,
          y =
            4.15 +
            (YF - 4.15) * (u < 1 ? Math.pow(1 - u, 1.28) : (1 - u) * 0.5) +
            2.1 * Math.pow(Math.abs(v), 2.6) * (1 - 0.75 * u);
        return [k * (x + h * 0.7), y + h * 0.75, zc + v * bout];
      };
    piece("la charpente");
    for (const k of [1, -1]) {
      const G = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) =>
        Array.from({ length: 9 }, (_, i) => toit(k, u, i / 4 - 1, 0)),
      );
      b.add(
        nappe(G, (p) => [0, p[1] - 6, p[2]]),
        { c: PAILLED, c2: PAILLE, jit: 0.05 },
      );
      for (const v of [-0.96, -0.62, -0.3, 0.02, 0.34, 0.66, 0.96])
        b.add(
          K.tube(
            [0.02, 0.3, 0.6, 0.98].map((u) => toit(k, u, v, -0.14)),
            0.11,
            5,
          ),
          { c: BAMBD, c2: BAMB },
        );
    }
    for (const k of [1, -1]) {
      piece(k > 0 ? "les palmes de droite" : "les palmes de gauche");
      for (let j = 7; j >= 0; j--) {
        const n = 26,
          u0 = Math.max(0, j / 8 - 0.02),
          haut = [],
          bas = [];
        for (let i = 0; i <= n; i++) {
          const v = (i / n) * 2 - 1;
          haut.push(toit(k, u0, v, 0.1));
          bas.push(
            toit(
              k,
              (j + 1) / 8 + 0.035 + (i % 2) * 0.03 + b.rnd() * 0.012,
              v * 1.012,
              0.4 - (i % 2) * 0.1,
            ),
          );
        }
        b.add(
          nappe([haut, bas], (p) => [p[0] + k * 4, p[1] + 6, p[2]]),
          {
            c: j % 2 ? PAILLE : K.mix(PAILLE, PAILLED, 0.35),
            c2: j % 2 ? PAILLEL : PAILLE,
            jit: 0.13,
          },
        );
        // la tranche, qui fait l'ombre sous chaque rang
        b.add(
          nappe(
            [
              bas,
              haut.map((p, i) => toit(k, (j + 1) / 8, (i / n) * 2 - 1, 0.02)),
            ],
            (p) => [p[0] + k, p[1] - 5, p[2]],
          ),
          { c: PAILLED, jit: 0.06 },
        );
      }
    }
    // les rives : une planche peinte de triangles, qui suit chaque bout du toit
    for (const v of [1, -1]) {
      piece(v > 0 ? "la proue" : "la poupe");
      for (const k of [1, -1]) {
        const U = [0, 0.17, 0.34, 0.51, 0.68, 0.85, 1.03],
          e = (u, h, d) =>
            ((p) => [p[0], p[1], p[2] + v * d])(toit(k, u, v, h));
        b.add(
          nappe(
            [U.map((u) => e(u, 0.5, 0.24)), U.map((u) => e(u, -0.28, 0.24))],
            (p) => [p[0], p[1], p[2] + v * 5],
          ),
          { c: KOAD, c2: KOA, jit: 0.02 },
        );
        b.add(
          nappe(
            [U.map((u) => e(u, 0.5, -0.2)), U.map((u) => e(u, 0.5, 0.24))],
            (p) => [p[0] + k * 2, p[1] + 5, p[2]],
          ),
          { c: KOAL, jit: 0.02 },
        );
        b.add(
          nappe(
            [U.map((u) => e(u, -0.28, -0.2)), U.map((u) => e(u, -0.28, 0.24))],
            (p) => [p[0] - k, p[1] - 5, p[2]],
          ),
          { c: KOAD, jit: 0.02 },
        );
        for (let i = 0; i < 9; i++) {
          const u = 0.06 + i * 0.107;
          b.add(
            nappe(
              [
                [e(u, 0.36, 0.27), e(u + 0.08, 0.36, 0.27)],
                [e(u + 0.04, -0.16, 0.27), e(u + 0.04, -0.16, 0.27)],
              ],
              (p) => [p[0], p[1], p[2] + v * 5],
            ),
            { c: i % 2 ? ROUGE : KAPA, jit: 0 },
          );
        }
      }
    }
    // les deux pignons : des bambous debout, sous la pente
    for (const [z, v] of [
      [ZF, 1],
      [ZB, -1],
    ]) {
      piece(v > 0 ? "le pignon de la porte" : "le pignon du fond");
      const q = (z - zc) / 10;
      for (let i = -14; i <= 14; i++) {
        const x = i * 0.33,
          h = toit(1, Math.abs(x) / 6.5, q, 0)[1] - 5.5;
        if (h > 0.2)
          b.add(K.box(0.3, h, 0.2), {
            p: [x, 5.5 + h / 2, z],
            c: i % 2 ? BAMBD : BAMB,
            c2: i % 2 ? BAMB : PAILLEL,
            jit: 0.04,
          });
      }
    }
    // ---- le dragon de jade, couché sur le faîte : la queue s'enroule au fond, le cou se dresse au-dessus de la porte
    {
      const C = [
          [1.3, 16.9, -8.9],
          [0.9, 18, -9.3],
          [0.1, 17.9, -10.2],
          [-0.2, 16.4, -10.7],
          [0, 14.7, -9.7],
          [0.2, 13.2, -6.6],
          [-0.3, 12.7, -3.2],
          [0.3, 12.5, 0.3],
          [-0.2, 12.9, 3.8],
          [0, 13.9, 7],
          [0, 15.6, 8.7],
          [0, 17.5, 8.7],
          [0, 18.9, 9.2],
        ],
        R = [
          0.03, 0.14, 0.24, 0.34, 0.5, 0.68, 0.84, 0.92, 0.9, 0.8, 0.68, 0.6,
          0.56,
        ],
        n = 48,
        P = K.curve(C, n),
        q = P.length - 1,
        ray = P.map((_, i) =>
          ((t = (i / q) * (R.length - 1), a = Math.floor(t)) =>
            R[a] + ((R[a + 1] || R[a]) - R[a]) * (t - a))(),
        ),
        corne = dor ? OR : KAPA,
        ch = dor ? "s" : "m";
      piece("le corps du dragon");
      b.add(K.tube(P, ray, 9), { c: JADED, c2: JADE, jit: 0.06 });
      piece("les écailles et la crête");
      for (let i = 1; i < q; i++) {
        const a = P[i - 1],
          c = P[i + 1],
          d = c.map((x, e) => x - a[e]),
          l = Math.hypot(...d),
          t = d.map((x) => x / l),
          // vers le haut du dos, à angle droit du corps
          h0 = [0, 1, 0].map((x, e) => x - t[e] * t[1]),
          haut =
            Math.hypot(...h0) > 0.25
              ? h0
              : [0, 0, i > q / 2 ? -1 : 1].map(
                  (x, e) => x - t[e] * t[2] * (i > q / 2 ? -1 : 1),
                ),
          lh = Math.hypot(...haut),
          u = haut.map((x) => x / lh),
          w = [
            u[1] * t[2] - u[2] * t[1],
            u[2] * t[0] - u[0] * t[2],
            u[0] * t[1] - u[1] * t[0],
          ],
          r = ray[i],
          pt = (an, k, av) =>
            P[i].map(
              (x, e) =>
                x +
                (u[e] * Math.cos(an) + w[e] * Math.sin(an)) * r * k -
                t[e] * av,
            );
        if (r > 0.3)
          for (let j = -2; j <= 2; j++) {
            const an = (j + (i % 2) * 0.5 - 0.25) * 0.62,
              s = r * 0.62;
            b.add(
              nappe(
                [
                  [pt(an, 1.0, -s * 0.7), pt(an + 0.34, 1.03, 0)],
                  [pt(an - 0.34, 1.03, 0), pt(an, 1.2, s * 0.95)],
                ],
                (p) => p.map((x, e) => P[i][e] + (x - P[i][e]) * 6),
              ),
              { c: j % 2 ? JADE : JADEL, jit: 0.1 },
            );
          }
        if (i % 2 && r > 0.12) {
          const s = r * 1.05;
          b.add(
            nappe(
              [
                [pt(0, 0.95, -s * 0.5), pt(0, 0.95, s * 0.5)],
                [pt(0.02, 1 + 0.95, s * 0.75), pt(0.02, 1 + 0.95, s * 0.75)],
              ],
              () => pt(9.42 / 6, 9, 0),
            ),
            { c: ROUGE, c2: corne, ch, jit: 0 },
          );
          b.add(
            nappe(
              [
                [pt(0, 0.95, -s * 0.5), pt(0, 0.95, s * 0.5)],
                [pt(-0.02, 1 + 0.95, s * 0.75), pt(-0.02, 1 + 0.95, s * 0.75)],
              ],
              () => pt(-9.42 / 6, 9, 0),
            ),
            { c: ROUGE, c2: corne, ch, jit: 0 },
          );
        }
      }
      // le bout de la queue : une touffe de feuilles
      for (let i = 0; i < 4; i++)
        b.add(K.cone(0.16, 1.1, 4), {
          p: [
            1.45 + i * 0.05,
            16.55 - (i % 2) * 0.15,
            -8.75 + (i - 1.5) * 0.16,
          ],
          r: [(i - 1.5) * 0.4, 0, PI + 0.5 + i * 0.1],
          c: i % 2 ? CHAUD : ROUGE,
          c2: 0xffb648,
        });
      piece("la tête du dragon");
      b.group({ p: [0, 19.35, 9.5], r: [0.22, 0, 0], s: 1.35 }, (b) =>
        tete(b, corne, ch),
      );
      piece("les pattes et le collier");
      b.sym((k) => {
        b.add(
          K.tube(
            K.curve(
              [
                [k * 0.4, 14.3, 7.4],
                [k * 1.35, 14.5, 8.2],
                [k * 1.5, 13.4, 9.3],
                [k * 1.35, 12.9, 10.1],
              ],
              7,
            ),
            [0.42, 0.42, 0.36, 0.3, 0.26, 0.26, 0.3],
            7,
          ),
          { c: JADED, c2: JADEL, jit: 0.05 },
        );
        for (let i = -1; i < 2; i++)
          b.add(K.cone(0.11, 0.55, 5), {
            p: [k * 1.35 + i * 0.24, 12.6, 10.35],
            r: [PI - 0.15, 0, i * 0.15],
            c: corne,
            ch,
            jit: 0,
          });
      });
      // le lei : un collier d'hibiscus autour du cou
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * TAU;
        fleur(
          b,
          [
            Math.sin(a) * 0.95,
            16.75 - Math.cos(a) * 0.32,
            8.72 + Math.cos(a) * 0.98,
          ],
          0.34,
          i,
          [Math.cos(a) * 1.35, 0, -Math.sin(a) * 1.35],
        );
      }
      // niveau 4 : les ailes, comme de grandes feuilles rouges ; niveau 5, grandes ouvertes
      if (L >= 4) {
        const e = L >= 5 ? 1 : 0.68;
        for (const k of [1, -1]) {
          piece(k > 0 ? "l’aile droite" : "l’aile gauche");
          const o = [k * 0.5, 13.4, 3.4],
            v = (x, y, z) => [o[0] + k * x * e, o[1] + y * e, o[2] + z * e],
            coude = v(3.4, 4.6, 0.4),
            D = [
              v(8.6, 8.2, -1.6),
              v(8.9, 4.6, -3.4),
              v(7.0, 1.9, -4.8),
              v(3.6, 0.6, -5.4),
              v(0, 0.1, -4.2),
            ];
          b.add(
            K.tube(
              K.curve([o, v(1.4, 2.6, 0.7), coude], 5),
              [0.4, 0.34, 0.28, 0.24, 0.24],
              6,
            ),
            { c: JADED, c2: JADE },
          );
          b.add(K.cone(0.14, 0.8, 5), {
            p: [coude[0], coude[1] + 0.45, coude[2] + 0.1],
            c: corne,
            ch,
            jit: 0,
          });
          for (const d of D.slice(0, 4))
            b.add(
              K.tube(
                [
                  coude,
                  d.map(
                    (x, i) => (x + coude[i]) / 2 + (i === 1 ? 0.35 * e : 0),
                  ),
                  d,
                ],
                [0.18, 0.12, 0.03],
                5,
              ),
              { c: JADE, c2: JADEL },
            );
          for (let i = 0; i < 4; i++) {
            const [p, r2] = [D[i], D[i + 1]],
              m = (a, c, t) => a.map((x, j) => x + (c[j] - x) * t),
              creux = m(m(p, r2, 0.5), coude, 0.24),
              ar = (c, t) =>
                ((x) => [x[0], x[1] + 1.4 * e * t * (1 - t), x[2]])(
                  m(coude, c, t),
                ),
              G = [0.02, 0.35, 0.7, 1].map((t) => [
                ar(p, t),
                ar(creux, t),
                ar(r2, t),
              ]);
            for (const s of [40, -40])
              b.add(
                nappe(G, (p) => [
                  p[0] + (s > 0 ? k * 6 : -k * 6),
                  p[1] + s,
                  p[2] + s * 0.4,
                ]),
                {
                  c: i % 2 ? CHAUD : 0xf0603a,
                  c2: i % 2 ? 0xffb648 : 0xff8f3a,
                  jit: 0.05,
                },
              );
          }
          b.add(
            nappe(
              [
                [o, o],
                [coude, D[4]],
              ],
              (p) => [p[0], p[1] + 30, p[2]],
            ),
            { c: ROUGE, jit: 0 },
          );
          b.add(
            nappe(
              [
                [o, o],
                [coude, D[4]],
              ],
              (p) => [p[0], p[1] - 30, p[2]],
            ),
            { c: ROUGE, jit: 0 },
          );
        }
      }
    }
    const coul = (el) =>
        L >= 2 ? K.EL[el].main : K.mix(KOAL, K.EL[el].main, 0.25),
      clair = (el) => (L >= 2 ? K.EL[el].light : KAPA);

    // ---- les six places des héros : tenture de kapa, socle de lave et de koa, plaque, lei tendu entre trois bambous
    for (const [el, sd, j] of QUI) {
      const z = NZ[j],
        x = sd * SX;
      piece(
        "la place " +
          {
            feu: "du Feu",
            eau: "de l’Eau",
            bois: "de la Nature",
            terre: "de la Terre",
            elec: "de l’Élec",
            vent: "du Vent",
          }[el],
      );
      b.group({ p: [sd * 4.42, 0, z], r: [0, (-sd * PI) / 2, 0] }, (b) => {
        b.add(K.cyl(0.07, 0.07, 2.5, 6), {
          p: [0, 4.72, 0],
          r: [0, 0, PI / 2],
          c: BAMB,
        });
        b.add(K.box(2.1, 3.3, 0.05), {
          p: [0, 3.05, 0],
          c: K.mix(coul(el), 0x2a1a14, 0.35),
          c2: coul(el),
          jit: 0.02,
        });
        for (const y of [1.55, 4.5])
          for (let i = 0; i < 5; i++)
            b.add(
              K.prism(
                [
                  [-0.2, -0.16],
                  [0.2, -0.16],
                  [0, 0.2],
                ],
                0.03,
              ),
              {
                p: [(i - 2) * 0.42, y, 0.02],
                r: [PI / 2, 0, 0],
                s: [1, 1, y < 3 ? 1 : -1],
                c: KAPA,
                jit: 0,
              },
            );
        b.add(K.cyl(0.74, 0.74, 0.05, 10), {
          p: [0, 3.05, 0.04],
          r: [PI / 2, 0, 0],
          c: dor ? OR : KAPA,
          ch: dor ? "s" : "m",
          jit: 0,
        });
        b.add(K.cyl(0.6, 0.6, 0.07, 10), {
          p: [0, 3.05, 0.05],
          r: [PI / 2, 0, 0],
          c: K.shade(coul(el), 0.55),
          jit: 0,
        });
        SH.motif(b, el, { p: [0, 2.72, 0.12], s: 1.05 });
      });
      b.add(K.box(1.6, 0.16, 1.6), {
        p: [x, Y0 + 0.08, z],
        c: LAVED,
        c2: LAVEL,
        jit: 0.03,
      });
      b.add(K.cyl(0.62, 0.7, 0.42, 8, { a0: PI / 8 }), {
        p: [x, Y0 + 0.37, z],
        c: KOAD,
        c2: KOA,
        jit: 0.04,
      });
      b.add(K.cyl(0.74, 0.74, 0.1, 8, { a0: PI / 8 }), {
        p: [x, Y0 + 0.63, z],
        c: KOAL,
        jit: 0.02,
      });
      b.add(K.torus(0.745, 0.035, 3, 12), {
        p: [x, Y0 + 0.66, z],
        r: [PI / 2, 0, 0],
        c: coul(el),
        jit: 0,
      });
      b.add(K.box(0.04, 0.28, 0.66), {
        p: [x - sd * 0.62, Y0 + 0.37, z],
        r: [0, 0, -sd * 0.19],
        c: OR,
        ch: "s",
        jit: 0,
      });
      const Q = [-1, 0, 1].map((k) => [
        x - sd * 1.12 * Math.cos(k),
        z + 1.12 * Math.sin(k),
      ]);
      for (const q of Q)
        b.add(K.cyl(0.045, 0.06, 0.95, 5), {
          p: [q[0], Y0 + 0.5, q[1]],
          c: BAMBD,
          c2: BAMB,
        });
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 5; i++) {
          const u = (i + 0.5) / 5;
          b.add(K.oct(0.085), {
            p: [
              Q[k][0] + (Q[k + 1][0] - Q[k][0]) * u,
              Y0 + 0.92 - Math.sin(u * PI) * 0.2,
              Q[k][1] + (Q[k + 1][1] - Q[k][1]) * u,
            ],
            c: i % 2 ? KAPA : clair(el),
            jit: 0,
          });
        }
      cerc(x, z, 1.28);
      const dx = -sd * Math.cos(0.32),
        dz = Math.sin(0.32);
      spots.push({
        el,
        x,
        y: Y0 + 0.68,
        z,
        ry: Math.atan2(-dx, -dz),
        plaque: [x - sd * 0.655, Y0 + 0.37, z, -sd * (PI / 2)],
      });
    }

    // ---- au fond : un autel de lave et ses braises, un grand soleil de kapa ; des lanternes sous le toit
    piece("l’autel et les lanternes");
    b.add(K.box(2.6, 0.9, 1, 0.86, 0.8), {
      p: [0, Y0 + 0.45, ZB + 0.95],
      c: LAVED,
      c2: LAVEL,
      jit: 0.05,
    });
    b.add(K.cyl(0.62, 0.36, 0.4, 9), {
      p: [0, Y0 + 1.1, ZB + 0.95],
      c: KOAD,
      c2: KOAL,
    });
    SH.flame(b, { p: [0, Y0 + 1.26, ZB + 0.95], s: 1.9 });
    chaine(-1.1, ZB + 0.95, 1.1, ZB + 0.95, 0.65);
    b.add(K.cyl(1.15, 1.15, 0.08, 16), {
      p: [0, 3.9, ZB + 0.24],
      r: [PI / 2, 0, 0],
      c: 0xffb648,
      jit: 0.02,
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      b.add(
        K.prism(
          [
            [-0.2, 1.2],
            [0.2, 1.2],
            [0, i % 2 ? 1.6 : 1.95],
          ],
          0.05,
        ),
        {
          p: [0, 3.9, ZB + 0.24],
          r: [-PI / 2, a, 0],
          s: [1, 1, 1],
          c: i % 2 ? ROUGE : KAPA,
          jit: 0,
        },
      );
    }
    for (const z of [5.6, 0.2, -5]) {
      b.add(K.cyl(0.03, 0.03, 4.4, 4), { p: [0, 9.3, z], c: PAL.rope });
      b.add(
        K.lathe(
          [
            [0.2, 0],
            [0.46, 0.3],
            [0.46, 0.6],
            [0.2, 0.95],
          ],
          8,
        ),
        { p: [0, 6.2, z], c: 0xffa83a, c2: 0xffe08a, ch: "g", jit: 0.04 },
      );
      for (const y of [6.18, 7.15])
        b.add(K.cyl(0.26, 0.26, 0.1, 8), { p: [0, y, z], c: KOAD });
    }

    // ---- le grand masque de la porte : un dragon-tiki, et les six couleurs autour (niveau 2)
    piece("le masque de la porte");
    b.group({ p: [0, 8.35, ZF + 0.16], s: 1.15 }, (b) => {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU;
        b.group({ r: [0, 0, a] }, (b) =>
          b.add(
            K.prism(
              [
                [-0.24, 1.2],
                [0.24, 1.2],
                [0, i % 2 ? 1.75 : 2.05],
              ],
              0.08,
            ),
            {
              p: [0, 0, 0.1],
              r: [-PI / 2, 0, 0],
              c: i % 2 ? CHAUD : ROUGE,
              jit: 0,
            },
          ),
        );
      }
      b.add(K.cyl(1.38, 1.38, 0.16, 18), {
        p: [0, 0, 0.06],
        r: [PI / 2, 0, 0],
        c: dor ? OR : KOAD,
        ch: dor ? "s" : "m",
        jit: 0,
      });
      b.add(K.cyl(1.2, 1.24, 0.2, 18), {
        p: [0, 0, 0.1],
        r: [PI / 2, 0, 0],
        c: KOA,
        jit: 0.02,
      });
      QUI.forEach(([el], i) => {
        const a = ((i + 0.5) / 6) * TAU;
        b.add(K.oct(0.2), {
          p: [Math.sin(a) * 1.0, Math.cos(a) * 1.0, 0.24],
          s: [1, 1, 0.7],
          c: coul(el),
          c2: clair(el),
          ch: L >= 2 ? "g" : "m",
          jit: 0,
        });
      });
      b.add(K.box(0.95, 0.24, 0.24), { p: [0, 0.42, 0.3], c: JADED, c2: JADE });
      b.add(K.box(0.3, 0.6, 0.34, 0.6, 0.5), {
        p: [0, 0.1, 0.32],
        c: JADE,
        c2: JADEL,
      });
      b.add(K.box(0.86, 0.34, 0.16), { p: [0, -0.42, 0.24], c: 0x5a1c16 });
      b.sym((k) => {
        b.add(K.cyl(0.19, 0.19, 0.14, 8), {
          p: [k * 0.36, 0.14, 0.24],
          r: [PI / 2, 0, 0],
          c: 0xffd34d,
          ch: "g",
          jit: 0,
        });
        b.add(K.box(0.06, 0.24, 0.05), {
          p: [k * 0.36, 0.14, 0.33],
          c: 0x221014,
          jit: 0,
        });
        b.add(K.cone(0.09, 0.34, 4), {
          p: [k * 0.3, -0.38, 0.36],
          c: KAPA,
          jit: 0,
        });
        b.add(K.cone(0.07, 0.26, 4), {
          p: [k * 0.1, -0.33, 0.36],
          r: [PI, 0, 0],
          c: KAPA,
          jit: 0,
        });
      });
    });

    // ---- les fleurs : guirlandes à l'entrée, buissons au pied de la terrasse
    piece("les guirlandes de fleurs");
    for (const [x0, x1, creux] of [
      [-2.1, 2.1, 0.75],
      [2.8, 4.6, 0.4],
      [-4.6, -2.8, 0.4],
    ]) {
      const n = x1 - x0 > 3 ? 13 : 6;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        fleur(
          b,
          [x0 + (x1 - x0) * u, 5.5 - Math.sin(u * PI) * creux, ZF + 0.42],
          0.2,
          i,
          [PI / 2 - 0.3, 0, 0],
        );
      }
    }
    piece("les buissons d’hibiscus");
    for (const k of [1, -1]) {
      buisson(b, k * 3.5, 8.9, 1, k > 0 ? 0 : 2);
      cerc(k * 3.5, 8.9, 0.6);
      if (L >= 2)
        for (const z of [2.6, -0.6, -5.6])
          (buisson(b, k * 7.2, z, 0.9, z > 0 ? 1 : 3), cerc(k * 7.2, z, 0.55));
    }
    piece("les torches");
    for (const k of [1, -1]) {
      torche(b, k * 2.9, 9.9, 2.7, 1);
      cerc(k * 2.9, 9.9, 0.3);
      if (L >= 3) (torche(b, k * 6.4, 8.3, 3.1, 1), cerc(k * 6.4, 8.3, 0.3));
    }

    // ---- niveau 3 : les palmiers, et une planche de surf par héros, plantée devant sa place
    if (L >= 3) {
      for (const k of [1, -1]) {
        piece(k > 0 ? "les palmiers de droite" : "les palmiers de gauche");
        palmier(b, k * 7.6, 6.6, 8.2, k * 1.3, 0.8);
        cerc(k * 7.6, 6.6, 0.5);
        if (L >= 4)
          (palmier(b, k * 7.4, -7.2, 9.6, k * 1.4, -0.9),
            cerc(k * 7.4, -7.2, 0.5));
      }
      piece("les planches de surf");
      for (const [el, sd, j] of QUI) {
        const S = [
          [0, -1.5],
          [0.3, -1.25],
          [0.42, -0.5],
          [0.42, 0.3],
          [0.3, 1.0],
          [0, 1.55],
          [-0.3, 1.0],
          [-0.42, 0.3],
          [-0.42, -0.5],
          [-0.3, -1.25],
        ];
        b.group({ p: [sd * 7.15, 1.5, NZ[j]], r: [0, (sd * PI) / 2, 0] }, (b) =>
          b.group({ r: [PI / 2 - 0.14, 0, 0], s: [1, 1, -1] }, (b) => {
            b.add(K.prism(S, 0.11), {
              c: K.EL[el].main,
              c2: K.EL[el].light,
              jit: 0.02,
            });
            b.add(
              K.prism(
                S.map((q) => [q[0] * 0.24, q[1] * 0.96]),
                0.14,
              ),
              { p: [0, -0.015, 0], c: KAPA, jit: 0 },
            );
            for (const y of [-0.6, 0.55])
              b.add(
                K.prism(
                  [
                    [-0.4, y - 0.1],
                    [0, y + 0.12],
                    [0.4, y - 0.1],
                    [0.4, y + 0.08],
                    [0, y + 0.3],
                    [-0.4, y + 0.08],
                  ],
                  0.15,
                ),
                { p: [0, -0.02, 0], c: K.EL[el].dark, jit: 0 },
              );
          }),
        );
        cerc(sd * 7.15, NZ[j], 0.45);
      }
    }

    // ---- niveau 4 : deux grands tikis-dragons gardent les marches
    if (L >= 4) {
      piece("les deux gardiens");
      for (const k of [1, -1]) {
        b.group({ p: [k * 4.9, 0, 9.1], r: [0, -k * 0.25, 0] }, (b) => {
          b.add(K.cyl(0.85, 1, 0.4, 8), {
            p: [0, 0.2, 0],
            c: LAVED,
            c2: LAVEL,
          });
          b.group({ p: [0, 0.4, 0] }, (b) =>
            tiki(b, 3, 0.62, K.mix(KOA, JADE, 0.45), 1),
          );
          b.sym((q) => {
            b.add(
              K.tube(
                K.curve(
                  [
                    [q * 0.4, 3.2, 0],
                    [q * 0.95, 3.6, -0.1],
                    [q * 1.0, 4.3, 0.1],
                  ],
                  5,
                ),
                [0.18, 0.16, 0.13, 0.08, 0],
                5,
              ),
              {
                c: dor ? ORD : BAMBD,
                c2: dor ? OR : KAPA,
                ch: dor ? "s" : "m",
              },
            );
            b.add(
              K.tube(
                [
                  [q * 0.6, 1.6, 0.1],
                  [q * 0.85, 1.15, 0.45],
                  [q * 0.3, 1.0, 0.75],
                ],
                [0.17, 0.16, 0.14],
                5,
              ),
              { c: KOAD, c2: JADE },
            );
          });
          for (let i = 0; i < 9; i++)
            fleur(
              b,
              [
                Math.sin((i / 9) * TAU) * 0.74,
                1.72,
                Math.cos((i / 9) * TAU) * 0.74,
              ],
              0.2,
              i,
              [
                Math.cos((i / 9) * TAU) * 1.2,
                0,
                -Math.sin((i / 9) * TAU) * 1.2,
              ],
            );
        });
        cerc(k * 4.9, 9.1, 0.95);
      }
    }

    // ---- niveau 5 : la lave coule autour de la terrasse, entre des croûtes noires
    if (L >= 5) {
      piece("la rivière de lave");
      const T = [
        [6.62, 7.7],
        [6.62, -9.75],
        [-6.62, -9.75],
        [-6.62, 7.7],
      ];
      for (let i = 0; i < 3; i++) {
        const [a, c] = [T[i], T[i + 1]],
          l = Math.hypot(c[0] - a[0], c[1] - a[1]),
          m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2],
          long = i !== 1;
        b.add(K.box(long ? 0.62 : l + 0.6, 0.1, long ? l : 0.62), {
          p: [m[0], 0.05, m[1]],
          c: 0xff5a14,
          c2: 0xffa22e,
          ch: "g",
          jit: 0.06,
        });
        for (let j = 0; j < l / 1.15; j++) {
          const u = ((j + 0.5) * 1.15) / l,
            d = j % 2 ? 0.2 : -0.18,
            p = [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u];
          b.add(K.ico(0.2 + b.rnd() * 0.1, 0), {
            p: [p[0] + (long ? d : 0), 0.09, p[1] + (long ? 0 : d)],
            s: [1, 0.35, 1.3],
            c: LAVED,
            c2: LAVE,
          });
        }
      }
    }

    // ---- niveau 6 : un cristal par héros brille sur le toit, dans son anneau d'or
    if (L >= 6) {
      piece("les six cristaux");
      for (const [el, sd, j] of QUI) {
        const p = toit(sd, 0.66, (NZ[j] - 0.4) / 8.2, 1.25);
        b.add(K.oct(0.62), {
          p,
          s: [1, 1.6, 1],
          c: K.shade(K.EL[el].main, 0.85),
          c2: K.EL[el].light,
          ch: "g",
          jit: 0.05,
        });
        b.add(K.torus(0.8, 0.09, 4, 14), {
          p,
          r: [PI / 2 - 0.25, 0, 0],
          c: OR,
          ch: "s",
          jit: 0,
        });
        b.add(K.cone(0.42, 0.7, 6), {
          p: toit(sd, 0.66, (NZ[j] - 0.4) / 8.2, 0.42),
          c: ORD,
          c2: OR,
          ch: "s",
        });
      }
    }
    return {
      parts: [{ name: "body", b }],
      bake: { ground: 0.12, groundH: 0.6 },
      morceaux,
      spots,
      col,
      porte: [0, ZF + 2.4],
      lab: [0, 22.6, ZF],
      rad: 10.6,
    };
  };
  MODELS["cel.hall-hawaien"] = hall;
  MODELS["cel.hall-hawaien"].nom = "Hall des héros hawaïen";
  MODELS["cel.hall-hawaien"].categorie = "Bâtiments";
  MODELS["cel.hall-hawaien"].exemplaires = 6;
  MODELS["cel.hall-hawaien"].origine = { de: "claude" };
}
