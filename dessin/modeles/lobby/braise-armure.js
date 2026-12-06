// =====================================================================================================================
// BRAISE EN ARMURE (hero.braise.armure) : la fiche FB49CD, envoyée par le dessinateur le 06/12 (« Faire en 3D… »), d'après
// son dessin au crayon (divers/fiche-FB49CD-braise.png) : le même guerrier en armure que Gg (hero.gg, fiche F3XXSF) : casque
// à deux cornes, visière à fente, grandes épaulières en pointe, plastron aux pointes en V, brassards, gantelets évasés, ceinture.
// La forme reprend celle de gg.js ; ce qui change, ce sont les choix validés sur les croquis du 06/12 (faits par Claude, le
// dessinateur a dit « choisis », puis « je valide ») : armure noir charbon fissurée de braises orange, yeux qui rougeoient,
// cornes noircies au bout incandescent, bord des épaulières en braise, un cœur de braise dans le dos, des bottes posées au sol
// (il ne flotte pas). Ce qui bouge : il respire, ses yeux et le cœur de son dos pulsent, des étincelles montent autour de lui.
// Interface d'un héros (comme gg.js) : origine au sol sous lui, regarde vers −Z ; pièces body, armL, armR (pivots aux épaules),
// puis lueur (halo des yeux), coeur (halo du dos) et etincelles : ces trois-là seulement pour l'Atelier.
// ctx.el : l'élément choisi colore yeux, fissures, cœur et étincelles (sans élément : le feu). ctx.arme : bras le long du corps.
// =====================================================================================================================
{
  const { PAL } = K,
    PI = Math.PI,
    VOL = 0,
    BL = 0x5a4e49,
    BL_D = 0x463c39,
    BL_L = 0x74665f,
    OR = 0x8a4a2a,
    OR_D = 0x5e2e1a,
    SOUS = 0x3c3736,
    SOUS_D = 0x2d2829;
  // l'accent (yeux, fissures, cœur, étincelles) : l'élément choisi, sinon le feu
  const accent = (el) => {
    const E = K.EL[el && el !== "neutre" && K.EL[el] ? el : "feu"];
    return { c: E.main, g: E.glow, l: E.light, d: E.dark };
  };
  // plaque : polygone [[x, y], …] dans le plan de face, épaisseur ep vers l'avant (−Z) à partir de o.p (comme roc.js)
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0], s: o.s || 1 }, (b) =>
      b.add(K.prism(pts, ep, { taper: o.taper }), {
        r: [-PI / 2, 0, 0],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit === undefined ? 0.03 : o.jit,
      }),
    );
  // un polygone de face symétrique : la moitié droite (de haut en bas, x ≥ 0) → le polygone entier
  const miroir = (D) => {
    const R = D.filter((p) => p[0] > 0),
      L = R.map((p) => [-p[0], p[1]]).reverse(),
      bas = D.filter((p) => p[0] === 0 && p[1] < 0);
    return [...R, ...bas, ...L];
  };
  // vecteurs
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    cr = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // un solide fait de triangles : chacun est tourné pour regarder à l'opposé de son point intérieur o
  const solide = (T) => {
    const v = [];
    for (const [a, b, c, o] of T) {
      const n = cr(sub(b, a), sub(c, a)),
        m = [
          (a[0] + b[0] + c[0]) / 3 - o[0],
          (a[1] + b[1] + c[1]) / 3 - o[1],
          (a[2] + b[2] + c[2]) / 3 - o[2],
        ];
      if (dot(n, n) < 1e-14) continue;
      if (dot(n, m) >= 0) v.push(...a, ...b, ...c);
      else v.push(...a, ...c, ...b);
    }
    return { v, n: null };
  };
  const bez = (a, c, b, u) => [
    (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0],
    (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1],
  ];
  // l'épaulière en pointe (côté sd) : une lame à section en losange, épaisse sur l'épaule, fine à la pointe ;
  // bord du haut en arc, bord du bas presque droit, la pointe un peu tirée vers l'arrière. Renvoie la forme et ses deux bords.
  const lame = (sd) => {
    const N = 8,
      A = [0.27, 1.82],
      CA = [0.63, 2.01],
      TIP = [0.95, 1.8],
      B = [0.47, 1.57],
      CB = [0.69, 1.69],
      haut = [],
      bas = [],
      av = [],
      ar = [],
      mil = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N,
        t = bez(A, CA, TIP, u),
        m = bez(B, CB, TIP, u),
        z = 0.07 * u * u,
        d = 0.15 * Math.pow(1 - u, 0.85) + 0.008,
        my = (t[1] + m[1]) / 2 + 0.015 * (1 - u),
        mx = (t[0] + m[0]) / 2;
      haut.push([sd * t[0], t[1], z]);
      bas.push([sd * m[0], m[1], z]);
      av.push([sd * mx, my, z - d]);
      ar.push([sd * mx, my, z + d]);
      mil.push([sd * mx, my, z]);
    }
    const T = [];
    for (let k = 0; k < N; k++) {
      const o = mil[k];
      for (const [P, Q] of [
        [haut, av],
        [av, bas],
        [bas, ar],
        [ar, haut],
      ]) {
        T.push([P[k], P[k + 1], Q[k + 1], o], [P[k], Q[k + 1], Q[k], o]);
      }
    }
    // le bout côté cou
    T.push([haut[0], av[0], bas[0], mil[1]], [haut[0], bas[0], ar[0], mil[1]]);
    return { forme: solide(T), haut, bas };
  };

  MODELS["hero.braise.armure"] = (ctx) => {
    const A = accent(ctx && ctx.el),
      arme = !!(ctx && ctx.arme && ctx.arme !== "0"),
      b = K.make(3401),
      aL = K.make(3402),
      aR = K.make(3403),
      lu = K.make(3404),
      co = K.make(3405),
      et = K.make(3406);
    const gemme = (bb, p, r, o = {}) =>
      bb.add(K.oct(r), {
        p,
        r: o.r,
        s: o.s || [0.8, 1.2, 0.55],
        c: A.c,
        c2: A.g,
        ch: "g",
        jit: 0,
      });
    // une fissure de braise : un fil lumineux qui suit une ligne brisée (points [x, y, z])
    const fissure = (bb, pts, r = 0.009) =>
      bb.add(K.tube(pts, r, 4), { c: A.c, c2: A.l, ch: "g", jit: 0 });
    // --- jambes (les premiers objets de body) : botte et son bout, grève, galon cuivré, genouillère et son disque de braise,
    // cuisse de la sous-couche, cuissard charbon
    b.sym((sd) => {
      const x = sd * 0.165;
      b.add(K.box(0.13, 0.13, 0.22, 0.8, 0.75), {
        p: [x, 0.08, -0.01],
        c: BL_D,
        c2: BL,
      });
      b.add(K.box(0.13, 0.08, 0.1, 0.85, 0.6), {
        p: [x, 0.04, -0.15],
        c: BL_D,
        c2: BL,
      });
      b.add(K.cyl(0.088, 0.07, 0.42, 8), { p: [x, 0.37, 0], c: BL_D, c2: BL });
      b.add(K.cyl(0.095, 0.095, 0.04, 8), { p: [x, 0.58, 0], c: OR, ch: "s" });
      b.add(K.ico(0.082, 0), {
        p: [x, 0.635, -0.035],
        s: [1, 0.95, 0.9],
        c: BL,
        c2: BL_L,
      });
      b.add(K.cyl(0.042, 0.042, 0.02, 8), {
        p: [x, 0.635, -0.11],
        r: [PI / 2, 0, 0],
        c: A.c,
        c2: A.g,
        ch: "g",
        jit: 0,
      });
      b.add(K.cyl(0.108, 0.088, 0.44, 8), {
        p: [x, 0.88, 0],
        c: SOUS_D,
        c2: SOUS,
      });
      b.add(K.box(0.17, 0.3, 0.07, 0.85, 1), {
        p: [x, 0.9, -0.08],
        r: [0.06, 0, 0],
        c: BL_D,
        c2: BL,
      });
    });
    const jambes = b.items.length;
    // --- fissures des cuissards et des grèves
    b.sym((sd) => {
      fissure(
        b,
        [
          [sd * 0.14, 1.0, -0.12],
          [sd * 0.18, 0.93, -0.125],
          [sd * 0.16, 0.85, -0.122],
        ],
        0.007,
      );
      fissure(
        b,
        [
          [sd * 0.15, 0.5, -0.088],
          [sd * 0.18, 0.42, -0.082],
          [sd * 0.165, 0.3, -0.08],
        ],
        0.007,
      );
    });
    // --- bassin : sous-couche, tassettes en jupe (ourlet cuivré), plaque de devant et son triangle de braise
    b.add(K.cyl(0.26, 0.25, 0.22, 8), {
      p: [0, 1.12, 0],
      s: [1, 1, 0.75],
      c: SOUS_D,
    });
    b.add(K.cyl(0.285, 0.37, 0.25, 8), {
      p: [0, 1.07, 0],
      s: [1, 1, 0.7],
      c: BL_D,
      c2: BL,
    });
    b.add(K.cyl(0.374, 0.378, 0.03, 8), {
      p: [0, 0.955, 0],
      s: [1, 1, 0.71],
      c: OR,
      ch: "s",
    });
    plaque(
      b,
      [
        [-0.09, 0],
        [0.09, 0],
        [0.07, -0.24],
        [0, -0.29],
        [-0.07, -0.24],
      ],
      0.03,
      { p: [0, 1.19, -0.235], r: [0.1, 0, 0], c: BL, c2: BL_L },
    );
    plaque(
      b,
      [
        [-0.04, 0],
        [0.04, 0],
        [0, -0.09],
      ],
      0.012,
      { p: [0, 1.07, -0.258], r: [0.1, 0, 0], c: A.c, c2: A.g, ch: "g" },
    );
    // --- ventre : sous-couche, trois rangs de plaques, une fissure qui les traverse
    b.add(K.cyl(0.25, 0.28, 0.3, 8), {
      p: [0, 1.34, 0],
      s: [1, 1, 0.72],
      c: SOUS_D,
      c2: SOUS,
    });
    b.sym((sd) => {
      [1.43, 1.36, 1.29].forEach((y, i) =>
        b.add(K.box(0.15, 0.06, 0.04, 0.92, 1), {
          p: [sd * 0.085, y, -0.19 - 0.004 * i],
          c: BL_D,
          c2: BL,
        }),
      );
    });
    fissure(
      b,
      [
        [0.05, 1.46, -0.213],
        [0.1, 1.4, -0.215],
        [0.07, 1.33, -0.217],
        [0.11, 1.27, -0.219],
      ],
      0.007,
    );
    // --- ceinture cuivrée, boucle charbon et sa gemme de braise
    b.add(K.cyl(0.33, 0.33, 0.075, 8), {
      p: [0, 1.205, 0],
      s: [1, 1, 0.72],
      c: OR_D,
      c2: OR,
      ch: "s",
    });
    b.add(K.box(0.15, 0.12, 0.04), { p: [0, 1.205, -0.245], c: BL, c2: BL_L });
    gemme(b, [0, 1.205, -0.27], 0.04);
    // --- le plastron (contour du dessin, pointes en V) : bloc, plaque de devant, galon cuivré, arête, gemme de braise,
    // fissures sur les pectoraux ; derrière : plaque du dos, son arête, deux galons et le cœur de braise, d'où partent des fissures
    const TORSE = miroir([
      [0, 0.19],
      [0.295, 0.19],
      [0.42, 0.125],
      [0.395, -0.085],
      [0.29, -0.19],
      [0.19, -0.12],
      [0.04, -0.228],
      [0, -0.184],
    ]);
    plaque(b, TORSE, 0.36, { p: [0, 1.64, 0.17], c: BL_D, c2: BL });
    plaque(b, TORSE, 0.05, {
      p: [0, 1.64, -0.19],
      s: [0.95, 0.95, 1],
      taper: 0.88,
      c: BL,
      c2: BL_L,
    });
    b.add(K.box(0.74, 0.024, 0.03), { p: [0, 1.65, -0.226], c: OR, ch: "s" });
    b.add(K.box(0.016, 0.33, 0.012), { p: [0, 1.63, -0.232], c: BL_D });
    gemme(b, [0, 1.65, -0.25], 0.055, { s: [0.9, 1.15, 0.6] });
    b.sym((sd) => {
      fissure(b, [
        [sd * 0.1, 1.79, -0.242],
        [sd * 0.16, 1.73, -0.244],
        [sd * 0.13, 1.69, -0.245],
      ]);
      fissure(b, [
        [sd * 0.2, 1.62, -0.243],
        [sd * 0.26, 1.56, -0.24],
        [sd * 0.22, 1.5, -0.236],
      ]);
    });
    plaque(b, TORSE, 0.04, {
      p: [0, 1.64, 0.21],
      s: [0.92, 0.92, 1],
      c: BL_D,
      c2: BL,
    });
    b.add(K.box(0.06, 0.32, 0.04), { p: [0, 1.64, 0.225], c: BL_D, c2: BL });
    [1.76, 1.5].forEach((y) =>
      b.add(K.box(0.6, 0.022, 0.02), { p: [0, y, 0.222], c: OR_D, ch: "s" }),
    );
    b.add(K.cyl(0.1, 0.1, 0.04, 8), {
      p: [0, 1.63, 0.25],
      r: [PI / 2, 0, 0],
      c: A.d,
      ch: "s",
    });
    b.add(K.oct(0.075), {
      p: [0, 1.63, 0.27],
      s: [1, 1, 0.6],
      c: A.c,
      c2: A.g,
      ch: "g",
      jit: 0,
    });
    b.sym((sd) => {
      fissure(b, [
        [sd * 0.08, 1.68, 0.255],
        [sd * 0.17, 1.74, 0.252],
        [sd * 0.24, 1.72, 0.248],
        [sd * 0.3, 1.8, 0.24],
      ]);
      fissure(b, [
        [sd * 0.08, 1.58, 0.255],
        [sd * 0.15, 1.52, 0.253],
        [sd * 0.22, 1.54, 0.248],
        [sd * 0.27, 1.47, 0.24],
      ]);
    });
    // --- col montant, ses deux rabats cuivrés, le cou
    b.add(K.cyl(0.19, 0.245, 0.14, 8), {
      p: [0, 1.87, 0],
      s: [1, 1, 0.88],
      c: BL_D,
      c2: BL,
    });
    b.sym((sd) =>
      b.add(K.box(0.08, 0.15, 0.13, 1, 0.6), {
        p: [sd * 0.17, 1.93, -0.07],
        r: [0, sd * 0.35, -sd * 0.28],
        c: OR_D,
        c2: OR,
        ch: "s",
      }),
    );
    b.add(K.cyl(0.085, 0.095, 0.1, 8), { p: [0, 1.95, 0], c: SOUS_D });
    // --- le casque : bas, dôme, bandeau cuivré, crête, visière noire, nez-de-garde, yeux de braise, mentonnière en V
    b.add(K.cyl(0.165, 0.15, 0.13, 8), {
      p: [0, 1.985, 0],
      s: [1, 1, 1.08],
      c: BL_D,
      c2: BL,
    });
    b.add(K.dome(0.166, 8, 4), {
      p: [0, 2.05, 0],
      s: [1, 0.92, 1.08],
      c: BL,
      c2: BL_L,
    });
    b.add(K.cyl(0.173, 0.173, 0.03, 8), {
      p: [0, 2.05, 0],
      s: [1, 1, 1.09],
      c: OR,
      ch: "s",
    });
    b.add(
      K.tube(
        K.curve(
          [
            [0, 2.06, -0.17],
            [0, 2.17, -0.12],
            [0, 2.212, 0],
            [0, 2.17, 0.12],
            [0, 2.07, 0.17],
          ],
          8,
        ),
        0.02,
        5,
      ),
      { c: OR_D, c2: OR, ch: "s" },
    );
    plaque(
      b,
      [
        [-0.12, 0],
        [0.12, 0],
        [0.1, -0.07],
        [0.04, -0.1],
        [0, -0.13],
        [-0.04, -0.1],
        [-0.1, -0.07],
      ],
      0.03,
      { p: [0, 2.035, -0.168], c: 0x141011, jit: 0 },
    );
    b.add(K.box(0.032, 0.12, 0.03), { p: [0, 1.98, -0.2], c: BL, c2: BL_L });
    b.sym((sd) =>
      b.add(K.box(0.072, 0.024, 0.02), {
        p: [sd * 0.057, 2.005, -0.2],
        r: [0, 0, sd * 0.13],
        c: K.mix(A.c, A.g, 0.45),
        ch: "g",
        jit: 0,
      }),
    );
    plaque(
      b,
      [
        [-0.15, 0],
        [-0.1, 0],
        [-0.04, -0.03],
        [0, -0.06],
        [0.04, -0.03],
        [0.1, 0],
        [0.15, 0],
        [0.11, -0.08],
        [0, -0.135],
        [-0.11, -0.08],
      ],
      0.08,
      {
        p: [0, 1.965, -0.11],
        c: BL_D,
        c2: BL,
      },
    );
    // --- les cornes noircies, au bout incandescent : elles partent des côtés du casque, vers l'extérieur puis vers le haut
    b.sym((sd) => {
      const P = K.curve(
        [
          [sd * 0.13, 2.1, 0],
          [sd * 0.24, 2.11, 0],
          [sd * 0.31, 2.19, 0.02],
          [sd * 0.305, 2.33, 0.045],
        ],
        8,
      );
      b.add(
        K.tube(
          P,
          P.map((_, i) => 0.055 * (1 - i / (P.length - 1)) + 0.001),
          6,
        ),
        { c: 0x1e1a1a, c2: BL_L },
      );
      const Q = P.slice(-3);
      b.add(
        K.tube(
          Q,
          Q.map((_, i) => 0.02 * (1 - i / (Q.length - 1)) + 0.001),
          6,
        ),
        { c: A.c, c2: A.g, ch: "g", jit: 0 },
      );
    });
    // --- les grandes épaulières en pointe : charbon, bord du haut cuivré, bord du bas en braise, une fissure dessus
    b.sym((sd) => {
      const L = lame(sd);
      b.add(L.forme, { p: [0, 0, 0], c: BL_D, c2: BL_L, jit: 0.035 });
      b.add(
        K.tube(
          L.haut,
          L.haut.map((_, i) => 0.024 * (1 - i / L.haut.length) + 0.006),
          4,
        ),
        { c: OR, ch: "s" },
      );
      b.add(
        K.tube(
          L.bas,
          L.bas.map((_, i) => 0.02 * (1 - i / L.bas.length) + 0.005),
          4,
        ),
        { c: A.c, c2: A.l, ch: "g", jit: 0 },
      );
    });
    // --- bras (pièces animées) : épaule, bras de la sous-couche, brassard à deux anneaux cuivrés, coude,
    // gantelet évasé (rebord cuivré, gemme de braise, fissure, poignet), poing ganté
    const bras = (a, sd) => {
      const ex = arme ? 0.47 : 0.5,
        G = [sd * (arme ? 0.475 : 0.51), 1.1, arme ? 0 : -0.01],
        H = [sd * (arme ? 0.48 : 0.53), 0.86, arme ? 0 : -0.02],
        rz = arme ? sd * 0.02 : sd * 0.07;
      a.add(K.ico(0.12, 1), { p: [sd * 0.44, 1.7, 0], c: BL_D, c2: BL });
      a.add(
        K.tube(
          [
            [sd * 0.45, 1.66, 0],
            [sd * ex, 1.32, 0],
          ],
          [0.075, 0.07],
          6,
        ),
        { c: SOUS_D, c2: SOUS },
      );
      a.add(K.cyl(0.092, 0.088, 0.13, 8), {
        p: [sd * 0.468, 1.52, 0],
        r: [0, 0, sd * 0.08],
        c: BL_D,
        c2: BL,
      });
      [1.565, 1.48].forEach((y) =>
        a.add(K.cyl(0.096, 0.096, 0.018, 8), {
          p: [sd * (0.46 + (1.6 - y) * 0.08), y, 0],
          r: [0, 0, sd * 0.08],
          c: OR,
          ch: "s",
        }),
      );
      a.add(K.ico(0.07, 0), { p: [sd * ex, 1.3, 0], c: BL, c2: BL_L });
      a.group({ p: G, r: [0, 0, rz] }, (a) => {
        a.add(K.cyl(0.118, 0.064, 0.32, 8), { c: BL_D, c2: BL });
        a.add(K.torus(0.112, 0.02, 4, 10), {
          p: [0, 0.155, 0],
          r: [PI / 2, 0, 0],
          c: OR,
          ch: "s",
        });
        a.add(K.cyl(0.07, 0.07, 0.03, 8), {
          p: [0, -0.15, 0],
          c: OR_D,
          ch: "s",
        });
        gemme(a, [sd * 0.058, 0.02, -0.075], 0.036, { r: [0, -sd * 0.65, 0] });
        fissure(
          a,
          [
            [-sd * 0.03, 0.12, -0.103],
            [-sd * 0.05, 0.04, -0.094],
            [-sd * 0.025, -0.05, -0.082],
          ],
          0.007,
        );
      });
      a.group({ p: H, r: [0, 0, rz] }, (a) => {
        a.add(K.box(0.12, 0.14, 0.13, 0.85, 0.85), { c: BL_D, c2: BL });
        a.add(K.box(0.126, 0.035, 0.05), {
          p: [0, 0.03, -0.055],
          c: OR,
          ch: "s",
        });
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    const mainD = aR.items.length;
    // --- halo des yeux (il pulse), halo du cœur dans le dos (il pulse), étincelles qui montent (lueurs de l'élément)
    lu.sym((sd) =>
      lu.add(K.oct(0.05), {
        p: [sd * 0.057, 2.005, -0.215],
        s: [1.6, 0.55, 0.3],
        c: K.mix(A.c, A.l, 0.3),
        ch: "x",
        jit: 0,
      }),
    );
    co.add(K.oct(0.13), {
      p: [0, 1.63, 0.29],
      s: [1, 1, 0.35],
      c: K.mix(A.c, A.l, 0.3),
      ch: "x",
      jit: 0,
    });
    [
      [0.62, 1.95, 0.05],
      [-0.58, 2.1, -0.08],
      [0.38, 2.4, 0.12],
      [-0.3, 2.5, 0.05],
      [0.12, 2.65, -0.1],
      [-0.7, 1.7, 0.15],
      [0.75, 1.55, -0.05],
    ].forEach((p, i) =>
      et.add(K.oct(0.018 + 0.006 * (i % 3)), {
        p,
        r: [i, i * 2, 0],
        c: i % 2 ? A.g : A.l,
        ch: "g",
        jit: 0,
      }),
    );
    const souffle = { k: "pos", axis: "y", amp: 0.02, sp: 1.7 };
    const halo = (sp, amp) =>
      ["x", "y", "z"].map((axis) => ({ k: "scl", axis, amp, sp }));
    const parts = [
      { name: "body", b, anim: [souffle] },
      {
        name: "armL",
        b: aL,
        parent: "body",
        pivot: [-0.43, 1.7, 0],
        anim: [{ k: "rot", axis: "x", amp: 0.06, sp: 1.7, ph: 0.6 }],
      },
      {
        name: "armR",
        b: aR,
        parent: "body",
        pivot: [0.43, 1.7, 0],
        anim: [{ k: "rot", axis: "x", amp: 0.06, sp: 1.7, ph: 0.6 + PI }],
      },
      {
        name: "lueur",
        b: lu,
        parent: "body",
        pivot: [0, 2.005, -0.215],
        anim: halo(3.4, 0.35),
      },
      {
        name: "coeur",
        b: co,
        parent: "body",
        pivot: [0, 1.63, 0.29],
        anim: halo(2.2, 0.3),
      },
      {
        name: "etincelles",
        b: et,
        parent: "body",
        pivot: [0, 2, 0],
        anim: [
          { k: "pos", axis: "y", amp: 0.18, sp: 1.3 },
          { k: "rot", axis: "y", spin: true, sp: 0.5 },
        ],
      },
    ];
    return {
      parts,
      bake: { ground: 0.2, map: { s: "m" } },
      scale: 1,
      labelY: 2.6,
      jambes,
      pas: 0.9,
      mainD,
    };
  };
  MODELS["hero.braise.armure"].nom = "Braise en armure";
  MODELS["hero.braise.armure"].court = "Braise";
  // un héros dans l'Atelier : réglages Élément et Armé (02-catalogue.js) ; il s'ouvre en feu
  MODELS["hero.braise.armure"].heros = true;
  MODELS["hero.braise.armure"].el0 = "feu";
  MODELS["hero.braise.armure"].az = 205;
  MODELS["hero.braise.armure"].cel = true;
  MODELS["hero.braise.armure"].depuis = "hero.gg";
  // d'où il vient (LISEZMOI § 2, points 6 à 8) : la fiche FB49CD, dessinée dans l'appli
  MODELS["hero.braise.armure"].fiche = "FB49CD";
  MODELS["hero.braise.armure"].origine = {
    de: "app",
    dessin: "divers/fiche-FB49CD-braise.png",
  };
  MODELS["hero.braise.armure"].categorie = "Créatures";
}
