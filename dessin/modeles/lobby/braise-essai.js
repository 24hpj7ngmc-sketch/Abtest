// =====================================================================================================================
// BRAISE ESSAI (hero.braise.essai) : la fiche FWQQNQ (catégorie Héros), envoyée par le dessinateur le 06/12, d'après son dessin
// de face en couleurs (heros/fiche-FWQQNQ-braise-essai.png) et son profil en couleurs (heros/braise-essai-profil.jpg), et ses gros plans du casque, du torse, du plastron et du protège-bassin.
// C'est Braise en armure (braise-armure.js, qui reste tel quel) avec ses modifications : armure argentée ; liserés dorés
// (ouverture du casque, motif du front, bord des épaulières, haut des brassards, trait du milieu de la poitrine et du dos) ;
// un anneau doré au col et une bande rouge dessous, sous le menton ; la mentonnière percée comme une grille d'aération ;
// les cornes noires dans un anneau doré ; le casque arrondi : de profil, le dessus monte vers l'arrière et finit sur un coin
// arrondi (plus de pièce en pointe) ; des poings fermés, gantés comme son gant (anneaux, bande des jointures, losanges en or).
// Ses choix : 1,70 m ; symétrique ; l'armure ne bouge pas ; rendu lisse, une petite touche dessin animé (contour fin, ombres
// douces). L'emblème (losange et flamme) : plus tard. Les pieds : d'après son croquis du pied (comme Braise en armure).
// Interface d'un héros : origine au sol sous lui, regarde vers −Z ; pièces body, armL, armR (pivots aux épaules).
// Recette : jambes (les premiers objets de body : jambe droite x > 0, puis la gauche), mainD (tout le bras droit), labelY, pas.
// =====================================================================================================================
{
  const { PAL } = K,
    PI = Math.PI,
    GR = 0xa3abb3,
    GR_D = 0x5f676f,
    GR_L = 0xc2c8ce,
    ROUGE = 0xc4505a,
    ROUGE_D = 0x9c3a42,
    NOIR = 0x17181c,
    NOIR_L = 0x3a3e46,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    PEAU = 0xe6c59b,
    BLANC = 0xfbfbf8,
    TRAIT = 0x141414;
  const metal = { c: GR_D, c2: GR_L, ch: "m", jit: 0, ao: 0.3 };
  const rond = { ...metal, flat: false };
  const dore = { c: OR_D, c2: OR, ch: "s", flat: false, jit: 0 };
  // plaque : polygone [[x, y], …] dans le plan de face, épaisseur ep vers l'avant (−Z) à partir de o.p
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0], s: o.s || 1 }, (b) =>
      b.add(K.prism(pts, ep, { taper: o.taper }), {
        r: [-PI / 2, 0, 0],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit === undefined ? 0.02 : o.jit,
      }),
    );
  // un polygone de face symétrique : la moitié droite (de haut en bas, x > 0) → le polygone entier
  const miroir = (D) => [
    ...D,
    ...D.slice()
      .reverse()
      .map((p) => [-p[0], p[1]]),
  ];
  // un solide fait de triangles : chacun est tourné pour regarder à l'opposé de son point intérieur o
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    cr = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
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
    // normales lissées : chaque sommet prend la moyenne des faces qui le touchent, sauf au-delà d'un angle de 50° (les arêtes
    // voulues, comme le bord d'une plaque, restent nettes)
    const F = [],
      cle = (i) =>
        Math.round(v[i] * 1e5) +
        "," +
        Math.round(v[i + 1] * 1e5) +
        "," +
        Math.round(v[i + 2] * 1e5),
      M = new Map();
    for (let i = 0; i < v.length; i += 9) {
      const A = [v[i], v[i + 1], v[i + 2]],
        f = cr(
          sub([v[i + 3], v[i + 4], v[i + 5]], A),
          sub([v[i + 6], v[i + 7], v[i + 8]], A),
        ),
        l = Math.hypot(f[0], f[1], f[2]) || 1;
      F.push([f[0] / l, f[1] / l, f[2] / l]);
      for (let k = 0; k < 3; k++) {
        const c = cle(i + 3 * k);
        if (!M.has(c)) M.set(c, []);
        M.get(c).push(F.length - 1);
      }
    }
    const n = [];
    for (let i = 0; i < v.length; i += 3) {
      const f = F[Math.floor(i / 9)],
        s = [0, 0, 0];
      for (const j of M.get(cle(i)))
        if (dot(F[j], f) > 0.3) for (let q = 0; q < 3; q++) s[q] += F[j][q];
      const l = Math.hypot(s[0], s[1], s[2]) || 1;
      n.push(s[0] / l, s[1] / l, s[2] / l);
    }
    return { v, n };
  };
  // un solide fait de sections (anneaux de points) mises bout à bout, fermé aux deux bouts
  const loft = (S) => {
    const T = [],
      ctr = (R) =>
        R.reduce(
          (s, p) => [
            s[0] + p[0] / R.length,
            s[1] + p[1] / R.length,
            s[2] + p[2] / R.length,
          ],
          [0, 0, 0],
        );
    for (let i = 0; i < S.length - 1; i++) {
      const A = S[i],
        B = S[i + 1],
        o = ctr([...A, ...B]);
      for (let j = 0; j < A.length; j++) {
        const j1 = (j + 1) % A.length;
        T.push([A[j], B[j], B[j1], o], [A[j], B[j1], A[j1], o]);
      }
    }
    for (const R of [S[0], S[S.length - 1]]) {
      const c = ctr(R),
        o = ctr(
          S.flat().length
            ? [...S[0], ...S[S.length - 1], ...S[Math.floor(S.length / 2)]]
            : R,
        );
      for (let j = 0; j < R.length; j++)
        T.push([c, R[j], R[(j + 1) % R.length], o]);
    }
    return solide(T);
  };
  // un contour resserré vers l'intérieur de « dedans » (chaque bord recule parallèlement à lui-même, coins compris)
  const resserre = (pts, dedans) => {
    const n = pts.length;
    let aire = 0;
    for (let i = 0; i < n; i++)
      aire += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
    const sg = aire > 0 ? 1 : -1,
      nor = (p, q) => {
        const dx = q[0] - p[0],
          dy = q[1] - p[1],
          l = Math.hypot(dx, dy) || 1;
        return [(-dy / l) * sg, (dx / l) * sg];
      };
    return pts.map((p, i) => {
      const a = nor(pts[(i - 1 + n) % n], p),
        b = nor(p, pts[(i + 1) % n]),
        m = [a[0] + b[0], a[1] + b[1]],
        lm = Math.hypot(m[0], m[1]) || 1,
        u = [m[0] / lm, m[1] / lm],
        k = Math.min(3, 1 / Math.max(0.2, u[0] * a[0] + u[1] * a[1]));
      return [p[0] + u[0] * dedans * k, p[1] + u[1] * dedans * k];
    });
  };
  // galette : un contour de face [[x, y], …] épais de d (de z0 − d à z0), bords arrondis en quart de cercle de rayon r ;
  // les faces avant et arrière restent planes (on y pose liserés et motifs)
  const galette = (pts, z0, d, r, n = 2) => {
    const S = [],
      zf = z0 - d,
      bord = (t, z) =>
        S.push(resserre(pts, r * (1 - Math.cos(t))).map(([x, y]) => [x, y, z]));
    for (let k = n; k >= 0; k--)
      bord((k / n) * (PI / 2), z0 - r + r * Math.sin((k / n) * (PI / 2)));
    for (let k = 0; k <= n; k++)
      bord((k / n) * (PI / 2), zf + r - r * Math.sin((k / n) * (PI / 2)));
    return loft(S);
  };
  // l'épaulière (côté sd) : de face une pointe (bord du haut presque droit, bord du bas qui remonte vers la pointe) ;
  // de profil un dôme (dessus arrondi, dessous plat) ; dessous, son rebord noir, en V vers le bas (comme sur le profil)
  const epauliere = (sd) => {
    const N = 7,
      M = 5,
      dome = [],
      rebord = [],
      arete = [],
      basAv = [],
      basAr = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N,
        x = sd * (0.17 + 0.27 * u),
        yt = 1.452 - 0.012 * Math.sin(PI * u),
        yb = 1.29 + 0.15 * Math.pow(u, 1.25),
        rz = 0.115 * Math.pow(1 - u, 0.55) + 0.004,
        R = [];
      for (let j = 0; j <= M; j++) {
        const t = (j / M) * PI;
        R.push([x, yb + (yt - yb) * Math.sin(t), -rz * Math.cos(t)]);
      }
      dome.push(R);
      arete.push([x, yt + 0.002, 0]);
      basAv.push([x, yb + 0.004, -rz - 0.002]);
      basAr.push([x, yb + 0.004, rz + 0.002]);
      if (u <= 0.5)
        rebord.push([
          [x, yb, -rz],
          [x, yb, rz],
          [x, yb - 0.028, rz],
          [x, yb - 0.048, 0],
          [x, yb - 0.028, -rz],
        ]);
    }
    return {
      dome: loft(dome),
      rebord: loft(rebord),
      arete,
      bord: [...basAv, ...basAr.slice().reverse()],
    };
  };

  MODELS["hero.braise.essai"] = (ctx) => {
    const arme = !!(ctx && ctx.arme && ctx.arme !== "0"),
      b = K.make(3801),
      aL = K.make(3802),
      aR = K.make(3803);
    // --- jambes (les premiers objets de body) : bottes (provisoires), tibia, genou rond, cuisse ; jambes écartées comme
    // sur le dessin (des hanches vers les genoux, puis vers les pieds)
    b.sym((sd) => {
      const H = [sd * 0.095, 0.8, 0],
        G = [sd * 0.17, 0.4, 0],
        P = [sd * 0.2, 0.105, 0];
      b.group({ p: [P[0] - 0.055, 0, 0], r: [0, 0, -PI / 2] }, (g) =>
        g.add(
          K.prism(
            [
              [0, 0.065],
              [-0.11, 0.065],
              [-0.075, -0.035],
              [-0.038, -0.185],
              [0, -0.185],
            ],
            0.11,
          ),
          { ...metal },
        ),
      );
      b.add(K.sph(0.058, 8, 5), { ...rond, p: P });
      b.add(K.tube([P, G], [0.05, 0.078], 7), rond);
      b.add(K.sph(0.078, 8, 5), { ...rond, p: G, s: [1, 1, 0.95] });
      b.add(K.tube([G, H], [0.07, 0.085], 7), rond);
    });
    const jambes = b.items.length;
    // --- d'après son dessin du torse (06/12) : de haut en bas, le plastron argenté (il finit en pointe vers le haut, avec des
    // marches de chaque côté), la sous-couche rouge qui passe dessous, la plaque du ventre gris foncé (pointe vers le haut, un
    // V gravé, en bas une encoche au milieu et un liseré doré), la taille, le bassin gris foncé et ses bords rouges
    const GM = 0x6b7078,
      GM_D = 0x4b4f56,
      fonce = { c: GM_D, c2: GM, ch: "m", flat: false, jit: 0 };
    // (06/12 : le corps affiné, il est fin : la poitrine fait 1,7 fois la largeur du casque, environ 35 cm)
    const LX = 0.82,
      fin = (P) => P.map(([x, y]) => [x * LX, y]);
    // le protège-bassin (son nom, 06/12) : une seule pièce argentée, posée sur la plaque du ventre (deux pièces séparées), du rouge jusqu'à l'entrejambe : en haut un chevron avec un V
    // gravé, au milieu le liseré doré et son encoche, en bas une pointe arrondie ; la sous-couche rouge dépasse sous ses bords du bas
    const PB = miroir([
      [0.01, 1.1],
      [0.156, 1.006],
      [0.168, 0.985],
      [0.122, 0.945],
      [0.122, 0.9],
      [0.15, 0.893],
      [0.15, 0.865],
      [0.142, 0.86],
      [0.147, 0.79],
      [0.04, 0.672],
      [0.01, 0.662],
    ]);
    // la plaque du ventre : une pièce à part, gris foncé, dessous (derrière) le protège-bassin
    b.add(
      galette(
        miroir([
          [0.01, 1.09],
          [0.15, 1.01],
          [0.15, 0.86],
          [0.12, 0.8],
          [0.01, 0.78],
        ]),
        0.075,
        0.15,
        0.012,
        1,
      ),
      fonce,
    );
    b.add(galette(PB, 0.09, 0.18, 0.014, 1), {
      c: 0x7c828a,
      c2: GR_L,
      ch: "m",
      flat: false,
      jit: 0,
    });
    b.add(
      K.tube(
        [
          [-0.122, 0.953, -0.0905],
          [0, 1.027, -0.0905],
          [0.122, 0.953, -0.0905],
        ],
        0.003,
        3,
      ),
      { c: 0x2e3136, jit: 0 },
    );
    b.add(
      K.tube(
        [
          [-0.148, 0.879],
          [-0.06, 0.879],
          [-0.045, 0.905],
          [0.045, 0.905],
          [0.06, 0.879],
          [0.148, 0.879],
        ].map(([x, y]) => [x, y, -0.0905]),
        0.0055,
        3,
      ),
      dore,
    );
    // le body rouge (06/12 : tout le rouge est une seule combinaison sous l'armure) : le tronc, du cou à l'entrejambe ;
    // on ne le voit que dans les espaces de l'armure (entre le plastron et le protège-bassin, sous le protège-bassin)
    b.add(
      galette(
        miroir([
          [0.01, 1.45],
          [0.15, 1.44],
          [0.172, 1.3],
          [0.17, 1.03],
          [0.13, 0.9],
          [0.135, 0.8],
          [0.045, 0.652],
          [0.01, 0.648],
        ]),
        0.055,
        0.11,
        0.025,
        1,
      ),
      {
        c: ROUGE_D,
        c2: ROUGE,
        flat: false,
        jit: 0,
      },
    );
    const TORSE = miroir(
      fin([
        [0.13, 1.455],
        [0.205, 1.42],
        [0.215, 1.3],
        [0.215, 1.106],
        [0.161, 1.058],
        [0.099, 1.086],
        [0.11, 1.121],
        [0.01, 1.1925],
      ]),
    );
    b.add(galette(TORSE, 0.1, 0.2, 0.014, 1), rond);
    b.add(K.box(0.01, 0.12, 0.008), { ...dore, p: [0, 1.37, -0.103] });
    // --- le dos : une plaque à arête
    b.add(K.box(0.25, 0.3, 0.02), { ...metal, p: [0, 1.28, 0.105] });
    b.add(K.box(0.01, 0.3, 0.008), { ...dore, p: [0, 1.28, 0.117] });
    // --- le cou
    // le col de l'armure : un col court qui se tient debout autour du cou (plus bas devant, plus haut derrière), doré ; dedans, la sous-couche rouge sous le menton
    b.group({ p: [0, 1.447, 0.005], r: [-0.14, 0, 0] }, (g) => {
      g.add(K.cyl(0.118, 0.124, 0.05, 12, { open: true }), { ...dore });
      g.add(K.cyl(0.104, 0.11, 0.05, 12, { open: true }), { ...dore });
      g.add(K.torus(0.112, 0.008, 3, 12), {
        ...dore,
        p: [0, 0.025, 0],
        r: [PI / 2, 0, 0],
      });
    });
    b.add(K.cyl(0.092, 0.095, 0.05, 12), {
      c: ROUGE,
      flat: false,
      jit: 0,
      p: [0, 1.465, 0],
    });
    // --- les épaulières (dans body : l'armure ne bouge pas), leur rebord noir
    b.sym((sd) => {
      const E = epauliere(sd);
      b.add(E.dome, rond);
      b.add(E.rebord, { c: NOIR, c2: NOIR_L, ch: "s", flat: false, jit: 0 });
      b.add(K.tube(E.arete, 0.007, 3), dore);
      b.add(K.tube(E.bord, 0.006, 3), dore);
    });
    // --- le casque (de face : haut et anguleux, il se rétrécit vers le menton) : le bloc, puis un cadre devant, percé de
    // l'ouverture du visage (large en haut, deux pointes qui descendent de part et d'autre de la mentonnière)
    const CASQUE = miroir([
      [0.01, 1.7],
      [0.05, 1.7],
      [0.088, 1.675],
      [0.106, 1.62],
      [0.103, 1.555],
      [0.078, 1.49],
      [0.046, 1.466],
      [0.01, 1.462],
    ]);
    const sections = [];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4,
        z = -0.095 + 0.205 * t,
        monte = 0.05 * Math.sin((PI / 2) * Math.min(1, t / 0.8)),
        coin = t > 0.75 ? Math.sin((PI / 2) * ((t - 0.75) / 0.25)) : 0;
      sections.push(
        CASQUE.slice()
          .reverse()
          .map(([x, y]) => {
            const haut = Math.max(0, (y - 1.56) / 0.14);
            return [
              x * (1 - 0.1 * coin * haut),
              y + monte * haut - 0.035 * coin * haut * haut,
              z,
            ];
          }),
      );
    }
    b.add(loft(sections), rond);
    plaque(
      b,
      [
        [-0.046, 1.466],
        [-0.078, 1.49],
        [-0.103, 1.555],
        [-0.106, 1.62],
        [-0.088, 1.675],
        [-0.05, 1.7],
        [0.05, 1.7],
        [0.088, 1.675],
        [0.106, 1.62],
        [0.103, 1.555],
        [0.078, 1.49],
        [0.046, 1.466],
        [0.037, 1.481],
        [0.062, 1.519],
        [0.068, 1.572],
        [-0.068, 1.572],
        [-0.062, 1.519],
        [-0.037, 1.481],
      ],
      0.014,
      { p: [0, 0, -0.095], c: GR_D, c2: GR_L, ch: "s" },
    );
    // la mentonnière, entre les deux pointes ; le V gravé et le trait du front
    plaque(
      b,
      [
        [-0.032, 1.466],
        [0.032, 1.466],
        [0.037, 1.481],
        [0.024, 1.499],
        [-0.024, 1.499],
        [-0.037, 1.481],
      ],
      0.02,
      { p: [0, 0, -0.095], c: GR, c2: GR_L, ch: "s" },
    );
    // le motif doré du front : un trait en vague qui plonge au milieu, croisé par un trait vertical
    b.add(
      K.tube(
        [
          [-0.05, 1.646, -0.108],
          [-0.034, 1.656, -0.109],
          [-0.015, 1.646, -0.11],
          [0, 1.636, -0.11],
          [0.015, 1.646, -0.11],
          [0.034, 1.656, -0.109],
          [0.05, 1.646, -0.108],
        ],
        0.0035,
        3,
      ),
      dore,
    );
    b.add(
      K.tube(
        [
          [0, 1.69, -0.106],
          [0, 1.632, -0.11],
        ],
        0.0035,
        3,
      ),
      dore,
    );
    // le liseré doré autour de l'ouverture du visage
    const OUV = [
      [0.024, 1.499],
      [0.037, 1.481],
      [0.062, 1.519],
      [0.068, 1.572],
      [-0.068, 1.572],
      [-0.062, 1.519],
      [-0.037, 1.481],
      [-0.024, 1.499],
    ];
    b.add(
      K.tube(
        OUV.map(([x, y]) => [x, y, -0.11]),
        0.0035,
        3,
      ),
      dore,
    );
    // la grille d'aération de la mentonnière : de petits trous sombres
    [
      [-0.008, 1.493],
      [0.008, 1.493],
      [-0.014, 1.481],
      [0.014, 1.481],
      [0, 1.47],
    ].forEach(([x, y]) =>
      b.add(K.cyl(0.0045, 0.0045, 0.004, 6), {
        ...dore,
        p: [x, y, -0.1155],
        r: [PI / 2, 0, 0],
      }),
    );
    b.sym((sd) =>
      [1.5, 1.485, 1.47].forEach((y) =>
        b.add(K.cyl(0.004, 0.004, 0.004, 6), {
          ...dore,
          p: [sd * 0.079, y, -0.075],
          r: [0, 0, PI / 2],
        }),
      ),
    );
    // dans l'ouverture : la peau beige, les yeux blancs, les pupilles, les gros sourcils noirs froncés, l'arête du nez
    plaque(
      b,
      miroir([
        [0.068, 1.572],
        [0.062, 1.519],
        [0.037, 1.481],
        [0.024, 1.499],
      ]),
      0.004,
      { p: [0, 0, -0.093], c: PEAU, jit: 0 },
    );
    b.sym((sd) => {
      const oeil = [
        [-0.0585, 1.5545],
        [-0.015, 1.5425],
        [-0.0165, 1.5275],
        [-0.0525, 1.529],
      ].map((p) => [sd * -p[0], p[1]]);
      plaque(b, sd > 0 ? oeil.slice().reverse() : oeil, 0.002, {
        p: [0, 0, -0.097],
        c: BLANC,
        jit: 0,
      });
      b.add(K.cyl(0.0085, 0.0085, 0.002, 6), {
        c: TRAIT,
        p: [sd * 0.026, 1.538, -0.0995],
        r: [PI / 2, 0, 0],
        jit: 0,
      });
      b.add(K.box(0.054, 0.008, 0.004), {
        c: TRAIT,
        p: [sd * 0.043, 1.56, -0.1],
        r: [0, 0, sd * 0.45],
        jit: 0,
      });
    });
    b.add(K.box(0.004, 0.026, 0.004), {
      c: 0xc9a47a,
      p: [0, 1.515, -0.097],
      jit: 0,
    });
    // --- les cornes noir brillant, plantées dans leur disque en or, sur le haut des côtés du casque ; vers le haut et dehors
    b.sym((sd) => {
      const D = [sd * 0.098, 1.655, 0.01],
        r = [0, 0, -sd * 0.78];
      b.add(K.cyl(0.032, 0.034, 0.014, 8), { ...dore, p: D, r });
      b.group({ p: D, r }, (g) =>
        g.add(K.cone(0.02, 0.11, 8), {
          c: NOIR,
          c2: NOIR_L,
          ch: "s",
          flat: false,
          jit: 0,
          p: [0, 0.062, 0],
        }),
      );
    });
    // --- bras (pièces animées) : bras rouge, brassard gris évasé, bande rouge, gantelet gris, poing provisoire
    const bras = (a, sd) => {
      const x0 = sd * 0.215,
        x1 = sd * (arme ? 0.23 : 0.25),
        x2 = sd * (arme ? 0.24 : 0.27);
      a.add(
        K.tube(
          [
            [x0, 1.36, 0],
            [x1, 1.16, 0],
          ],
          [0.062, 0.058],
          20,
        ),
        { c: ROUGE_D, c2: ROUGE, flat: false, jit: 0 },
      );
      a.add(K.cyl(0.08, 0.068, 0.14, 10), { ...rond, p: [x1, 1.12, 0] });
      a.add(K.cyl(0.084, 0.084, 0.014, 10), { ...dore, p: [x1, 1.19, 0] });
      a.add(K.cyl(0.058, 0.058, 0.045, 10), {
        flat: false,
        c: ROUGE,
        p: [x2, 1.03, 0],
      });
      a.add(K.cyl(0.078, 0.058, 0.27, 10), { ...rond, p: [x2, 0.875, 0] });
      a.add(K.cyl(0.082, 0.082, 0.014, 10), {
        c: GR_L,
        ch: "s",
        p: [x2, 1.005, 0],
      });
      // le poing ganté (d'après son gant et la Main en 3D) : la main fermée, quatre doigts repliés devant, le pouce en travers,
      // un anneau à chaque pli, la bande des jointures dehors et ses quatre losanges en or
      a.group({ p: [x2, 0.705, 0] }, (h) => {
        h.add(K.box(0.06, 0.09, 0.085), { ...rond, p: [0, 0.005, 0] });
        [-0.03, -0.01, 0.01, 0.03].forEach((z, i) => {
          h.add(K.cyl(0.011, 0.011, 0.05, 5), {
            ...rond,
            p: [-sd * 0.004, -0.04 + 0.006 * Math.abs(i - 1.5), z],
            r: [0, 0, PI / 2],
          });
          h.add(K.cyl(0.0125, 0.0125, 0.004, 4), {
            c: GR_D,
            ch: "s",
            flat: false,
            jit: 0,
            p: [sd * 0.012, -0.04 + 0.006 * Math.abs(i - 1.5), z],
            r: [0, 0, PI / 2],
          });
          h.add(K.oct(0.0085), {
            ...dore,
            p: [sd * 0.034, -0.012, z * 1.05],
            s: [0.45, 1.4, 0.75],
          });
        });
        h.add(K.box(0.008, 0.012, 0.09), {
          c: GR_D,
          ch: "s",
          flat: false,
          jit: 0,
          p: [sd * 0.031, -0.012, 0],
        });
        h.add(K.cyl(0.011, 0.011, 0.055, 5), {
          ...rond,
          p: [-sd * 0.02, -0.025, -0.045],
          r: [PI / 2, 0, 0.5 * sd],
        });
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    const mainD = aR.items.length;
    const parts = [
      { name: "body", b },
      { name: "armL", b: aL, parent: "body", pivot: [-0.215, 1.36, 0] },
      { name: "armR", b: aR, parent: "body", pivot: [0.215, 1.36, 0] },
    ];
    return {
      parts,
      bake: { ground: 0.2, map: { s: "m" } },
      scale: 1,
      labelY: 2.0,
      jambes,
      pas: 0.9,
      mainD,
    };
  };
  MODELS["hero.braise.essai"].nom = "Braise essai";
  MODELS["hero.braise.essai"].court = "Braise";
  // un héros dans l'Atelier : réglages Élément et Armé (02-catalogue.js) ; l'élément ne change rien pour l'instant
  MODELS["hero.braise.essai"].heros = true;
  MODELS["hero.braise.essai"].el0 = "feu";
  MODELS["hero.braise.essai"].az = 205;
  // (06/12 : de dos, il paraissait plat, tout dans une seule teinte d'ombre) : le seuil plus bas éclaire aussi les flancs tournés
  // de côté, les creux entre les pièces s'assombrissent davantage ; avec l'ombre douce au bas de chaque pièce (ao), le relief revient
  MODELS["hero.braise.essai"].cel = {
    seuil: -0.45,
    ombre: [0.66, 0.68, 0.8],
    creux: 0.7,
    contour: 1.5,
  };
  MODELS["hero.braise.essai"].dessins = [
    "heros/fiche-FWQQNQ-braise-essai.png",
    "heros/braise-essai-profil.jpg",
    "heros/braise-essai-casque.jpg",
    "heros/braise-essai-torse.jpg",
    "heros/braise-essai-plastron.jpg",
    "heros/braise-essai-protege-bassin.jpg",
  ];
  // d'où il vient (LISEZMOI § 2, points 6 à 8) : la fiche FWQQNQ, dessinée dans l'appli
  MODELS["hero.braise.essai"].fiche = "FWQQNQ";
  MODELS["hero.braise.essai"].origine = {
    de: "app",
    dessin: "heros/fiche-FWQQNQ-braise-essai.png",
  };
  MODELS["hero.braise.essai"].categorie = "Héros";
}
