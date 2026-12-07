// =====================================================================================================================
// LE CAMION EN FEU (camion.feu) : demande du dessinateur du 07/12 (« Fais-moi un camion en feu »), sans dessin : idée de son Claude.
// Pour Dernier Toit : un camion de livraison accidenté au milieu de la ville envahie, qui brûle.
// Cabine rouge à l'avant (+Z), caisse de marchandises derrière, toit de la caisse crevé par l'incendie, une porte arrière arrachée,
// pneu avant gauche éclaté (le camion penche un peu), flammes à la cabine, au moteur et par le trou de la caisse, colonne de fumée.
// Environ 7,6 m de long, 2,5 m de large, 3,4 m de haut sans les flammes (le joueur : 1,70 m).
// Animé : les flammes dansent (trois foyers), la fumée monte et redescend doucement.
// =====================================================================================================================
{
  const PI = Math.PI;
  // couleurs
  const ROUGE = 0xb5352b,
    ROUGE_BRULE = 0x5a2420,
    CAISSE = 0xd9d2c3,
    SUIE = 0x2b2725,
    NOIR = 0x1b1a19,
    PNEU = 0x1c1e21,
    ACIER = 0x6b7078,
    VERRE = 0x2e3a44;
  const F = K.EL.feu;
  // une langue de flamme (cône effilé, du rouge sombre au presque blanc, lumineux)
  const langue = (b, p, h, r, ry, rx, rz, sombre) =>
    b.add(K.cone(r, h, 5), {
      p: [p[0], p[1] + h / 2, p[2]],
      r: [rx, ry, rz],
      c: sombre ? F.dark : F.main,
      c2: F.glow,
      ch: 'g',
      jit: 0
    });
  // un foyer : plusieurs langues autour d'un point, la plus haute au centre ; taille = hauteur de la grande langue
  const foyer = (b, p, taille, graine, large = 1) => {
    const R = K.rng(graine);
    langue(b, p, taille, 0.22 * taille * large, 0, 0, 0, true);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI + R() * 0.6,
        d = (0.18 + R() * 0.22) * taille * large,
        h = taille * (0.45 + R() * 0.45);
      langue(
        b,
        [p[0] + Math.cos(a) * d, p[1], p[2] + Math.sin(a) * d],
        h,
        0.13 * taille * large,
        a,
        Math.sin(a) * 0.25,
        -Math.cos(a) * 0.25,
        i % 3 === 0
      );
    }
    // braises au pied du foyer
    b.add(K.ico(0.2 * taille * large, 0), { p: [p[0], p[1] + 0.05, p[2]], c: F.dark, ch: 'g', jit: 0.1 });
  };

  MODELS['camion.feu'] = ctx => {
    const b = K.make(4207);
    // ---- le sol brûlé sous le camion (tache de suie irrégulière, flaque d'huile)
    b.add(
      K.prism(
        [
          [-2.2, -3.6],
          [-0.6, -4.4],
          [1.6, -4.0],
          [2.6, -2.2],
          [2.3, 0.6],
          [2.8, 2.6],
          [1.4, 4.6],
          [-1.2, 4.4],
          [-2.7, 2.4],
          [-2.4, -0.4]
        ],
        0.02
      ),
      { p: [0, 0.005, 0], c: 0x262422, jit: 0.04 }
    );
    b.add(K.cyl(1.1, 1.1, 0.02, 9), { p: [0.9, 0.012, 3.9], s: [1, 1, 0.7], c: 0x141414, ch: 's', jit: 0 });

    // ---- tout le camion penche un peu vers l'avant gauche (pneu éclaté)
    b.group({ p: [0, 0, 0], r: [0.025, 0, 0.035] }, b => {
      // châssis et longerons
      b.add(K.box(1.9, 0.32, 7.3), { p: [0, 0.82, -0.05], c: 0x2a2c30 });
      b.sym(s => b.add(K.box(0.14, 0.42, 7.5), { p: [s * 0.88, 0.78, -0.05], c: SUIE }));
      // roues : une à l'avant de chaque côté, deux à l'arrière ; l'avant gauche est à plat (jante sur le sol)
      for (const [x, z, plat] of [
        [1.05, 2.55, true],
        [-1.05, 2.55, false],
        [1.05, -1.75, false],
        [-1.05, -1.75, false],
        [1.05, -2.85, false],
        [-1.05, -2.85, false]
      ]) {
        const ry = plat ? 0.38 : 0.5;
        b.add(K.cyl(0.5, 0.5, 0.38, 12), {
          p: [x, ry, z],
          r: [0, 0, PI / 2],
          s: plat ? [0.76, 1, 1] : 1,
          c: PNEU
        });
        b.add(K.cyl(0.26, 0.26, 0.4, 8), { p: [x * 1.01, ry, z], r: [0, 0, PI / 2], c: plat ? 0x4a4644 : ACIER, ch: 's' });
        b.add(K.cyl(0.08, 0.08, 0.44, 6), { p: [x * 1.02, ry, z], r: [0, 0, PI / 2], c: NOIR });
      }
      // garde-boue au-dessus des roues arrière
      b.sym(s => b.add(K.box(0.42, 0.1, 2.3), { p: [s * 1.05, 1.08, -2.3], c: SUIE }));

      // ---- la cabine (avant, +Z), rouge, noircie vers le haut par le feu
      b.add(K.box(2.3, 1.95, 1.85, 0.97, 0.94), { p: [0, 1.98, 2.78], c: ROUGE, c2: ROUGE_BRULE, ao: 0.15 });
      // marchepied et bas de caisse
      b.add(K.box(2.36, 0.3, 1.9), { p: [0, 0.98, 2.78], c: 0x3a3a3c });
      b.sym(s => b.add(K.box(0.18, 0.08, 0.5), { p: [s * 1.2, 0.78, 3.2], c: ACIER, ch: 's' }));
      // pare-brise éclaté (vitre sombre et des éclats)
      b.add(K.box(1.95, 0.8, 0.06), { p: [0, 2.42, 3.71], r: [-0.08, 0, 0], c: VERRE, ch: 's' });
      b.add(K.box(0.07, 0.85, 0.08), { p: [0, 2.42, 3.72], r: [-0.08, 0, 0], c: NOIR });
      for (let i = 0; i < 5; i++) {
        const R = b.rnd() - 0.5;
        b.add(K.tet(0.12 + b.rnd() * 0.08), {
          p: [R * 1.6, 2.1 + b.rnd() * 0.6, 3.74],
          r: [b.rnd() * 3, b.rnd() * 3, 0],
          s: [1, 1, 0.2],
          c: 0x8fb4c4,
          ch: 's',
          jit: 0
        });
      }
      // vitres des portières (brisées : sombres)
      b.sym(s => {
        b.add(K.box(0.05, 0.65, 1.05), { p: [s * 1.16, 2.45, 2.95], c: 0x1e2226, ch: 's' });
        b.add(K.box(0.04, 0.9, 0.04), { p: [s * 1.16, 1.75, 2.35], c: NOIR });
        // poignée
        b.add(K.box(0.04, 0.05, 0.2), { p: [s * 1.17, 1.9, 3.0], c: ACIER, ch: 's' });
        // rétroviseur, celui de droite pend, cassé
        b.group({ p: [s * 1.3, 2.4, 3.45], r: s > 0 ? [0, 0, 0] : [0.6, 0, -0.5] }, b => {
          b.add(K.box(0.24, 0.05, 0.05), { p: [-s * 0.1, 0, 0], c: NOIR });
          b.add(K.box(0.08, 0.42, 0.24), { p: [s * 0.04, -0.05, 0], c: 0x2a2a2c });
        });
      });
      // calandre (lames) et pare-chocs tordu
      b.add(K.box(1.5, 0.55, 0.08), { p: [0, 1.45, 3.72], c: 0x26282b });
      for (let i = 0; i < 4; i++) b.add(K.box(1.45, 0.05, 0.06), { p: [0, 1.25 + i * 0.13, 3.76], c: ACIER, ch: 's', jit: 0 });
      b.add(K.box(2.45, 0.26, 0.24), { p: [0.05, 1.0, 3.82], r: [0, 0.07, -0.06], c: ACIER, ch: 's' });
      // phares : celui de droite brille encore, celui de gauche est cassé
      b.add(K.box(0.36, 0.2, 0.06), { p: [-0.8, 1.48, 3.74], c: 0xfff3c4, ch: 'g', jit: 0 });
      b.add(K.box(0.36, 0.2, 0.06), { p: [0.8, 1.48, 3.74], c: 0x2a2826 });
      // un petit bandeau de logo sur le front de la cabine
      b.add(K.box(1.1, 0.16, 0.04), { p: [0, 2.94, 3.66], c: 0xe8c54a, jit: 0 });
      // pare-soleil et gyrophare orange sur le toit
      b.add(K.box(2.1, 0.08, 0.35), { p: [0, 2.98, 3.62], r: [0.25, 0, 0], c: SUIE });
      b.add(K.cyl(0.11, 0.13, 0.16, 8), { p: [0.6, 3.02, 2.4], c: 0xe8862a, ch: 's' });
      // tuyau d'échappement vertical derrière la cabine
      b.add(K.cyl(0.08, 0.08, 1.9, 8), { p: [-1.05, 2.1, 1.75], c: SUIE, ch: 's' });

      // ---- la caisse (derrière), panneaux crème couverts de suie, avec un grand trou dans le toit
      const ZC = -1.02,
        LC = 5.3,
        Y0 = 1.02,
        HC = 2.55;
      // plancher et intérieur calciné
      b.add(K.box(2.4, 0.12, LC), { p: [0, Y0, ZC], c: 0x3c3632 });
      b.add(K.box(2.2, 0.5, 2.0), { p: [0, Y0 + 0.3, ZC + 0.4], c: 0x241c18, c2: 0x7a2a14, jit: 0.1 });
      // parois : gauche et droite, avant (contre la cabine)
      b.sym(s =>
        b.add(K.box(0.07, HC, LC), {
          p: [s * 1.2, Y0 + HC / 2, ZC],
          c: CAISSE,
          c2: K.shade(SUIE, 1.3),
          ao: 0.1,
          jit: 0.05
        })
      );
      b.add(K.box(2.4, HC, 0.07), { p: [0, Y0 + HC / 2, ZC + LC / 2], c: CAISSE, c2: SUIE });
      // nervures d'acier verticales le long des parois
      b.sym(s => {
        for (let i = 0; i <= 6; i++)
          b.add(K.box(0.05, HC, 0.07), { p: [s * 1.24, Y0 + HC / 2, ZC - LC / 2 + 0.1 + i * ((LC - 0.2) / 6)], c: 0x8a8d92, c2: SUIE, ch: 's' });
        // bandes de rive en haut et en bas
        b.add(K.box(0.08, 0.1, LC), { p: [s * 1.24, Y0 + HC, ZC], c: 0x5d6066, ch: 's' });
        b.add(K.box(0.08, 0.12, LC), { p: [s * 1.24, Y0 + 0.06, ZC], c: 0x5d6066, ch: 's' });
      });
      // grande trace de suie au-dessus du trou, sur chaque paroi
      b.sym(s => b.add(K.box(0.02, 1.3, 2.2), { p: [s * 1.245, Y0 + HC - 0.6, ZC + 0.4], c: SUIE, jit: 0.1 }));
      // inscription sur la paroi droite (bande jaune), à moitié brûlée
      b.add(K.box(0.02, 0.35, 1.8), { p: [1.25, Y0 + 1.0, ZC - 1.5], c: 0xe8c54a, jit: 0 });
      b.add(K.box(0.02, 0.35, 0.5), { p: [1.25, Y0 + 1.0, ZC - 0.35], c: 0x6a5a2a, jit: 0 });
      // toit en deux morceaux : le trou entre les deux, bords tordus et noircis
      const ZT = Y0 + HC;
      b.add(K.box(2.4, 0.07, 2.1), { p: [0, ZT, ZC - LC / 2 + 1.05], c: CAISSE, c2: SUIE });
      b.add(K.box(2.4, 0.07, 1.1), { p: [0, ZT, ZC + LC / 2 - 0.55], c: SUIE });
      b.add(K.box(1.0, 0.06, 0.9), { p: [0.75, ZT + 0.25, ZC - 0.3], r: [0.5, 0.2, -0.5], c: NOIR });
      b.add(K.box(1.2, 0.06, 0.7), { p: [-0.6, ZT + 0.2, ZC + 1.35], r: [-0.6, -0.1, 0.3], c: NOIR });
      // arrière : porte droite fermée, porte gauche arrachée qui pend grande ouverte
      const ZA = ZC - LC / 2;
      b.add(K.box(1.18, HC - 0.1, 0.06), { p: [0.6, Y0 + HC / 2, ZA], c: CAISSE, c2: K.shade(SUIE, 1.4) });
      b.add(K.box(0.06, HC - 0.2, 0.08), { p: [0.6, Y0 + HC / 2, ZA - 0.05], c: ACIER, ch: 's' });
      b.group({ p: [-1.2, Y0 + HC / 2 - 0.1, ZA], r: [0, 1.9, 0.08] }, b => {
        b.add(K.box(1.18, HC - 0.2, 0.06), { p: [0.6, 0, 0], c: CAISSE, c2: K.shade(SUIE, 1.4) });
        b.add(K.box(0.06, HC - 0.3, 0.08), { p: [0.6, 0, -0.05], c: ACIER, ch: 's' });
      });
      // feux arrière et pare-chocs arrière
      b.sym(s => b.add(K.box(0.25, 0.14, 0.06), { p: [s * 0.95, 0.85, ZA - 0.03], c: 0x8a1a14, jit: 0 }));
      b.add(K.box(2.2, 0.16, 0.16), { p: [0, 0.62, ZA - 0.05], c: SUIE });
    });

    // ---- débris par terre : un carton qui fume, un pneu, des morceaux de tôle, des braises
    b.add(K.box(0.6, 0.45, 0.5), { p: [-2.0, 0.22, -3.6], r: [0, 0.5, 0], c: 0x8a6a44, c2: SUIE });
    b.add(K.box(0.5, 0.35, 0.45), { p: [-1.7, 0.18, -4.3], r: [0.1, -0.3, 0.2], c: 0x9a7a52 });
    b.add(K.torus(0.4, 0.15, 6, 12), { p: [2.2, 0.15, -3.2], r: [PI / 2, 0, 0.3], c: PNEU });
    b.add(K.box(0.8, 0.04, 0.5), { p: [1.9, 0.03, 4.3], r: [0, 0.8, 0.05], c: ROUGE_BRULE });
    b.add(K.box(0.5, 0.04, 0.3), { p: [-1.8, 0.03, 3.9], r: [0, -0.4, 0.1], c: ACIER, ch: 's' });
    for (let i = 0; i < 9; i++) {
      const a = b.rnd() * 2 * PI,
        d = 1.9 + b.rnd() * 1.2;
      b.add(K.ico(0.06 + b.rnd() * 0.05, 0), {
        p: [Math.cos(a) * d, 0.04, Math.sin(a) * d * 1.4],
        c: i % 2 ? F.main : F.dark,
        ch: 'g',
        jit: 0
      });
    }

    // ---- les trois foyers (pièces animées : les flammes grandissent et rapetissent)
    // 1. la caisse : grand feu qui sort du trou du toit
    const feuCaisse = K.make(4210);
    foyer(feuCaisse, [0, 3.0, -0.6], 3.2, 11, 1.0);
    foyer(feuCaisse, [0.5, 3.0, 0.4], 2.3, 12);
    foyer(feuCaisse, [-0.5, 3.0, -1.4], 2.1, 13);
    // 2. la cabine : flammes par le pare-brise et les vitres
    const feuCabine = K.make(4211);
    foyer(feuCabine, [0, 2.1, 2.9], 1.9, 21, 1.1);
    foyer(feuCabine, [1.05, 2.2, 2.95], 0.9, 22);
    foyer(feuCabine, [-1.05, 2.2, 2.95], 1.0, 23);
    foyer(feuCabine, [0, 3.0, 2.7], 1.6, 24);
    // 3. le moteur (sous la cabine, devant) et la roue éclatée
    const feuMoteur = K.make(4212);
    foyer(feuMoteur, [0.2, 0.9, 3.95], 1.2, 31, 1.1);
    foyer(feuMoteur, [1.25, 0.15, 2.55], 0.8, 32);

    // ---- la fumée : grosses boules grises qui montent et partent vers l'arrière
    const fumee = K.make(4213);
    for (let i = 0; i < 11; i++) {
      const t = i / 10,
        r = 0.7 + t * 1.1;
      fumee.add(K.ico(r, 1), {
        p: [Math.sin(i * 1.7) * 0.4 * (1 + t), 6.6 + t * 5.5, -0.9 - t * 3.4 + Math.cos(i * 2.3) * 0.3],
        r: [i, i * 2, 0],
        c: K.mix(0x4a4644, 0x9c9894, t),
        jit: 0.06
      });
    }

    return {
      parts: [
        { name: 'body', b },
        {
          name: 'feuCaisse',
          b: feuCaisse,
          parent: 'body',
          pivot: [0, 3.0, -0.6],
          anim: [
            { k: 'scl', axis: 'y', amp: 0.16, sp: 7.5 },
            { k: 'rot', axis: 'y', amp: 0.08, sp: 3.1 }
          ]
        },
        {
          name: 'feuCabine',
          b: feuCabine,
          parent: 'body',
          pivot: [0, 2.1, 2.9],
          anim: [
            { k: 'scl', axis: 'y', amp: 0.18, sp: 8.7, ph: 1.3 },
            { k: 'rot', axis: 'z', amp: 0.04, sp: 4.1 }
          ]
        },
        {
          name: 'feuMoteur',
          b: feuMoteur,
          parent: 'body',
          pivot: [0.6, 0.5, 3.4],
          anim: [{ k: 'scl', axis: 'y', amp: 0.22, sp: 10, ph: 2.4 }]
        },
        {
          name: 'fumee',
          b: fumee,
          parent: 'body',
          pivot: [0, 6.6, -0.9],
          anim: [
            { k: 'pos', axis: 'y', amp: 0.35, sp: 0.9 },
            { k: 'scl', axis: 'x', amp: 0.06, sp: 0.7 }
          ]
        }
      ],
      bake: { ground: 0.2, groundH: 0.6 }
    };
  };
  MODELS['camion.feu'].nom = 'Camion en feu';
  MODELS['camion.feu'].az = 40;
  MODELS['camion.feu'].el = 14;
  MODELS['camion.feu'].origine = { de: 'claude' };
  MODELS['camion.feu'].categorie = 'Véhicules';
  MODELS['camion.feu'].categorieIcone = 'boite';
}
