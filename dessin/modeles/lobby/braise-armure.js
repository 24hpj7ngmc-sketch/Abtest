// =====================================================================================================================
// BRAISE EN ARMURE (hero.braise.armure), version 2 : la fiche FB49CD, refaite le 06/12 d'après les nouveaux dessins à la main
// du dessinateur : de face (divers/braise-face.jpg, avec ses couleurs), de profil (divers/braise-profil.jpg), deux gros plans
// du casque, et ses dessins coloriés par Claude sur ses traits (divers/braise-face-couleurs.jpg, braise-profil-couleurs.jpg).
// Ses choix : armure gris métallisé ; le rouge de son dessin (bras entre l'épaule et le brassard, entre le brassard et le
// gantelet, chevron de la poitrine, bords du bassin ; de profil : la plaque devant la taille) ; épaulières en dôme (de profil)
// et en pointe (de face), leur rebord du bas noir ; cornes noir brillant plantées dans des disques en or ; dans l'ouverture du
// casque, la peau beige et les yeux en colère ; 1,70 m (haut du casque) comme tous les personnages ; l'armure ne bouge pas.
// Provisoire : les mains (des poings gris) : il dessine encore leur armure. Les pieds : d'après son croquis du 06/12. Les yeux qui
// clignent (il est d'accord) ne sont pas faits : les animations de l'Atelier ne font que des va-et-vient réguliers.
// Interface d'un héros : origine au sol sous lui, regarde vers −Z ; pièces body, armL, armR (pivots aux épaules).
// Recette : jambes (les premiers objets de body : jambe droite x > 0, puis la gauche), mainD (tout le bras droit), labelY, pas.
// =====================================================================================================================
{
  const { PAL } = K,
    PI = Math.PI,
    GR = 0x8a939b,
    GR_D = 0x646d75,
    GR_L = 0xaab3bb,
    ROUGE = 0xc4505a,
    ROUGE_D = 0x9c3a42,
    NOIR = 0x17181c,
    NOIR_L = 0x3a3e46,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    PEAU = 0xe6c59b,
    BLANC = 0xfbfbf8,
    TRAIT = 0x141414;
  const metal = { c: GR_D, c2: GR_L, ch: "s", jit: 0.02 };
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
    return { v, n: null };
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
  // l'épaulière (côté sd) : de face une pointe (bord du haut presque droit, bord du bas qui remonte vers la pointe) ;
  // de profil un dôme (dessus arrondi, dessous plat) ; dessous, son rebord noir, en V vers le bas (comme sur le profil)
  const epauliere = (sd) => {
    const N = 10,
      M = 8,
      dome = [],
      rebord = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N,
        x = sd * (0.2 + 0.29 * u),
        yt = 1.452 - 0.012 * Math.sin(PI * u),
        yb = 1.29 + 0.15 * Math.pow(u, 1.25),
        rz = 0.115 * Math.pow(1 - u, 0.55) + 0.004,
        R = [];
      for (let j = 0; j <= M; j++) {
        const t = (j / M) * PI;
        R.push([x, yb + (yt - yb) * Math.sin(t), -rz * Math.cos(t)]);
      }
      dome.push(R);
      if (u <= 0.5)
        rebord.push([
          [x, yb, -rz],
          [x, yb, rz],
          [x, yb - 0.028, rz],
          [x, yb - 0.048, 0],
          [x, yb - 0.028, -rz],
        ]);
    }
    return { dome: loft(dome), rebord: loft(rebord) };
  };

  MODELS["hero.braise.armure"] = (ctx) => {
    const arme = !!(ctx && ctx.arme && ctx.arme !== "0"),
      b = K.make(3701),
      aL = K.make(3702),
      aR = K.make(3703);
    // --- jambes (les premiers objets de body) : le pied (d'après son croquis du 06/12 : talon droit derrière, semelle plate,
    // le dessus qui descend en pente vers un bout coupé droit), la boule de la cheville (l'articulation), le tibia qui
    // s'affine vers la cheville, le genou rond, la cuisse ; jambes écartées comme sur le dessin
    b.sym((sd) => {
      const H = [sd * 0.115, 0.8, 0],
        G = [sd * 0.2, 0.4, 0],
        P = [sd * 0.235, 0.105, 0];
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
      b.add(K.sph(0.058, 12, 8), { ...metal, p: P });
      b.add(K.tube([P, G], [0.05, 0.078], 10), metal);
      b.add(K.sph(0.078, 10, 7), { ...metal, p: G, s: [1, 1, 0.95] });
      b.add(K.tube([G, H], [0.08, 0.1], 10), metal);
    });
    const jambes = b.items.length;
    // --- bassin : un V de face (pointe à l'entrejambe), ses deux bords rouges ; la ceinture à encoche
    plaque(
      b,
      miroir([
        [0.19, 0.92],
        [0.17, 0.85],
        [0.01, 0.648],
      ]),
      0.2,
      { p: [0, 0, 0.1], ...metal },
    );
    b.sym((sd) => {
      const A = [sd * 0.18, 0.895, -0.104],
        B = [sd * 0.018, 0.662, -0.104];
      b.add(K.tube([A, B], 0.011, 5), { c: ROUGE, ch: "m", jit: 0 });
    });
    plaque(
      b,
      miroir([
        [0.165, 0.95],
        [0.165, 0.915],
        [0.05, 0.915],
        [0.035, 0.93],
        [0.01, 0.93],
      ]),
      0.21,
      { p: [0, 0, 0.105], c: GR_D, c2: GR, ch: "s" },
    );
    // --- le ventre : sous la poitrine, deux rangs de plaques
    plaque(
      b,
      miroir([
        [0.15, 1.1],
        [0.15, 0.95],
      ]),
      0.2,
      { p: [0, 0, 0.1], ...metal },
    );
    b.sym((sd) =>
      [1.06, 0.99].forEach((y) =>
        b.add(K.box(0.12, 0.05, 0.02), { ...metal, p: [sd * 0.07, y, -0.105] }),
      ),
    );
    // --- la poitrine : le plastron (contour du dessin), l'arête du milieu, le chevron rouge à encoches
    const TORSE = miroir([
      [0.13, 1.455],
      [0.205, 1.42],
      [0.215, 1.3],
      [0.2, 1.16],
      [0.16, 1.1],
      [0.1, 1.14],
      [0.01, 1.09],
    ]);
    plaque(b, TORSE, 0.25, { p: [0, 0, 0.12], ...metal });
    b.add(K.box(0.012, 0.13, 0.01), { c: GR_D, p: [0, 1.36, -0.132] });
    plaque(
      b,
      miroir([
        [0.01, 1.255],
        [0.205, 1.16],
        [0.2, 1.115],
        [0.13, 1.145],
        [0.11, 1.12],
        [0.01, 1.19],
      ]),
      0.012,
      { p: [0, 0, -0.128], c: ROUGE_D, c2: ROUGE, jit: 0.02 },
    );
    // --- le dos : une plaque à arête
    b.add(K.box(0.3, 0.3, 0.02), { ...metal, p: [0, 1.28, 0.13] });
    // --- le col montant, arrondi comme une coupe sous le menton
    b.add(K.cyl(0.115, 0.1, 0.09, 12, { open: true }), {
      ...metal,
      p: [0, 1.445, 0],
    });
    b.add(K.cyl(0.1, 0.1, 0.06, 12), { c: GR_D, p: [0, 1.46, 0] });
    // --- les épaulières (dans body : l'armure ne bouge pas), leur rebord noir
    b.sym((sd) => {
      const E = epauliere(sd);
      b.add(E.dome, { ...metal, jit: 0.015 });
      b.add(E.rebord, { c: NOIR, c2: NOIR_L, ch: "s", jit: 0 });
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
    plaque(b, CASQUE, 0.2, { p: [0, 0, 0.105], ...metal });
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
    b.add(K.box(0.004, 0.03, 0.004), { c: GR_D, p: [0, 1.665, -0.11] });
    b.sym((sd) =>
      b.add(K.box(0.028, 0.004, 0.004), {
        c: GR_D,
        p: [sd * 0.012, 1.647, -0.11],
        r: [0, 0, sd * 0.45],
      }),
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
      b.add(K.cyl(0.0055, 0.0055, 0.002, 8), {
        c: TRAIT,
        p: [sd * 0.024, 1.537, -0.0995],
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
    // le haut du casque et sa pointe vers l'arrière (de profil)
    b.add(K.box(0.19, 0.05, 0.12, 0.9, 0.5), {
      ...metal,
      p: [0, 1.71, 0.05],
      r: [-0.25, 0, 0],
    });
    // --- les cornes noir brillant, plantées dans leur disque en or, sur le haut des côtés du casque ; vers le haut et dehors
    b.sym((sd) => {
      const D = [sd * 0.098, 1.655, 0.01],
        r = [0, 0, -sd * 0.78];
      b.add(K.cyl(0.032, 0.034, 0.014, 14), {
        c: OR_D,
        c2: OR,
        ch: "s",
        jit: 0,
        p: D,
        r,
      });
      b.group({ p: D, r }, (g) =>
        g.add(K.cone(0.02, 0.11, 10), {
          c: NOIR,
          c2: NOIR_L,
          ch: "s",
          jit: 0,
          p: [0, 0.062, 0],
        }),
      );
    });
    // --- bras (pièces animées) : bras rouge, brassard gris évasé, bande rouge, gantelet gris, poing provisoire
    const bras = (a, sd) => {
      const x0 = sd * 0.255,
        x1 = sd * (arme ? 0.27 : 0.29),
        x2 = sd * (arme ? 0.28 : 0.31);
      a.add(
        K.tube(
          [
            [x0, 1.36, 0],
            [x1, 1.16, 0],
          ],
          [0.062, 0.058],
          10,
        ),
        { c: ROUGE_D, c2: ROUGE, jit: 0.02 },
      );
      a.add(K.cyl(0.08, 0.068, 0.14, 12), { ...metal, p: [x1, 1.12, 0] });
      a.add(K.cyl(0.084, 0.084, 0.014, 12), {
        c: GR_L,
        ch: "s",
        p: [x1, 1.19, 0],
      });
      a.add(K.cyl(0.058, 0.058, 0.045, 10), { c: ROUGE, p: [x2, 1.03, 0] });
      a.add(K.cyl(0.078, 0.058, 0.27, 12), { ...metal, p: [x2, 0.875, 0] });
      a.add(K.cyl(0.082, 0.082, 0.014, 12), {
        c: GR_L,
        ch: "s",
        p: [x2, 1.005, 0],
      });
      a.add(K.box(0.075, 0.085, 0.09, 0.9, 0.9), { ...metal, p: [x2, 0.7, 0] });
    };
    bras(aL, -1);
    bras(aR, 1);
    const mainD = aR.items.length;
    const parts = [
      { name: "body", b },
      { name: "armL", b: aL, parent: "body", pivot: [-0.255, 1.36, 0] },
      { name: "armR", b: aR, parent: "body", pivot: [0.255, 1.36, 0] },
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
  MODELS["hero.braise.armure"].nom = "Braise en armure";
  MODELS["hero.braise.armure"].court = "Braise";
  // un héros dans l'Atelier : réglages Élément et Armé (02-catalogue.js) ; l'élément ne change rien pour l'instant
  MODELS["hero.braise.armure"].heros = true;
  MODELS["hero.braise.armure"].el0 = "feu";
  MODELS["hero.braise.armure"].az = 205;
  MODELS["hero.braise.armure"].cel = true;
  MODELS["hero.braise.armure"].dessins = [
    "divers/braise-face.jpg",
    "divers/braise-face-couleurs.jpg",
    "divers/braise-profil.jpg",
    "divers/braise-profil-couleurs.jpg",
    "divers/braise-casque-face.jpg",
    "divers/braise-casque-profil.jpg",
    "divers/braise-pied.jpg",
    "divers/fiche-FB49CD-braise.png",
  ];
  // d'où il vient (LISEZMOI § 2, points 6 à 8) : la fiche FB49CD ; cette version : ses dessins à la main
  MODELS["hero.braise.armure"].fiche = "FB49CD";
  MODELS["hero.braise.armure"].origine = {
    de: "main",
    dessin: "divers/braise-face.jpg",
  };
  MODELS["hero.braise.armure"].categorie = "Créatures";
}
