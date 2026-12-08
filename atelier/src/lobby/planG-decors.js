// [lobby/planG-decors.js] (V21.9, plan G du village, étape 4) Les modèles des décors des coins à découvrir (lobby/planG-coins.js) : le ponton et la barque,
// recopiés de L'Île des Cinq (jeux/ile/gfx/models/monde.js ; le jeu n'est pas touché), la rambarde, le banc et le muret brisé, nouveaux.
// Ici et non dans gfx/models/ : la visionneuse de l'Atelier (dessin/) lit gfx/models/, et l'Atelier ne bouge pas. Mêmes aides que gfx/models/monde.js.
{
  const { PAL } = K,
    PI = Math.PI,
    SOL = { ground: 0.18, groundH: 0.8 }, // ombre de contact de tout ce qui est posé au sol
    fixe = b => {
      const cuire = b.bake;
      b.bake = o => cuire(Object.assign({}, SOL, o));
      return b;
    },
    CALC = K.mix(PAL.stoneL, PAL.sand, 0.36),
    CALCD = K.mix(PAL.stone, PAL.sand, 0.24),
    PIERRES = [PAL.stone, PAL.stoneL, CALC, CALCD],
    mousse = (b, p, s, g) =>
      b.add(K.rock(1, g || 3, 0, 0.3), {
        p,
        s: [s, s * 0.28, s * 0.8],
        r: [0, (g || 3) * 1.7, 0],
        c: PAL.moss,
        c2: K.mix(PAL.moss, PAL.leafL, 0.5),
        jit: 0.08
      });
  // ponton de bois sur pilotis : 10 m le long de z (de −5 à +5), tablier à y = 0,5, pilotis jusqu'à y = −2
  MODELS['set.ponton'] = ctx => {
    const b = K.make(99);
    for (let i = 0; i < 22; i++) {
      const j = b.rnd();
      b.add(K.box(2.36 + j * 0.1, 0.06, 0.42), {
        p: [(j - 0.5) * 0.05, 0.5 + (i % 3) * 0.004, -4.773 + i * 0.4545],
        r: [0, (b.rnd() - 0.5) * 0.03, 0],
        c: K.shade(i % 4 === 1 ? PAL.woodL : PAL.plank, 0.86 + j * 0.22),
        jit: 0.04
      });
    } // planches du tablier
    for (const sx of [-1, 1]) {
      b.add(K.box(0.12, 0.14, 9.9), { p: [sx * 0.95, 0.4, 0], c: PAL.woodD });
      [-4.6, -2.3, 0, 2.3, 4.6].forEach((z, k) => {
        b.add(K.cyl(0.1, 0.125, 2.95 + (k % 2) * 0.14, 6), {
          p: [sx * 1.07, -0.525 + (k % 2) * 0.07, z],
          r: [0, k * 0.4, sx * 0.015],
          c: PAL.barkD,
          c2: PAL.wood,
          jit: 0.06
        }); // pilotis
        if (k % 2 === 0) b.add(K.cyl(0.115, 0.115, 0.07, 6, { open: true }), { p: [sx * 1.07, 0.72, z], c: PAL.rope });
      });
    }
    [-4.6, -2.3, 0, 2.3, 4.6].forEach(z => b.add(K.box(2.2, 0.1, 0.1), { p: [0, 0.32, z], c: PAL.woodD })); // traverses
    [
      [0.82, 3.5],
      [-0.82, -1.2]
    ].forEach(q => {
      b.add(K.cyl(0.085, 0.105, 0.4, 6), { p: [q[0], 0.73, q[1]], c: PAL.iron }).add(K.cyl(0.14, 0.11, 0.07, 6), {
        p: [q[0], 0.96, q[1]],
        c: PAL.ironL
      });
    }); // bittes d'amarrage
    b.add(K.torus(0.24, 0.055, 4, 8), { p: [-0.55, 0.585, 3.9], r: [PI / 2, 0, 0], c: PAL.rope }); // glène de cordage
    b.add(
      K.tube(
        K.curve(
          [
            [0.82, 0.82, 3.5],
            [1, 0.7, 3.9],
            [1.1, 0.55, 4.3],
            [1.07, 0.75, 4.6]
          ],
          6
        ),
        0.028,
        3,
        { open: true }
      ),
      { c: PAL.rope }
    ); // amarre
    return fixe(b);
  };
  // barque de pêche : 3,6 m le long de z (proue en +z), origine à la ligne de flottaison
  MODELS['set.barque'] = ctx => {
    const b = K.make(100),
      Z = [-1.75, -1.2, -0.4, 0.5, 1.25, 1.8],
      GW = [0.42, 0.62, 0.72, 0.66, 0.4, 0],
      GY = [0.42, 0.36, 0.33, 0.36, 0.46, 0.62],
      CW = [0.3, 0.46, 0.54, 0.48, 0.26, 0],
      CY = [-0.05, -0.12, -0.14, -0.12, -0.04, 0.14],
      KY = [-0.12, -0.2, -0.22, -0.2, -0.1, 0.14];
    for (let i = 0; i < 5; i++)
      for (const sd of [1, -1]) {
        const j = b.rnd(); // coque : fond et bordé, visibles dedans et dehors
        b.add(
          K.face(
            [
              [0, KY[i], Z[i]],
              [0, KY[i + 1], Z[i + 1]],
              [sd * CW[i + 1], CY[i + 1], Z[i + 1]],
              [sd * CW[i], CY[i], Z[i]]
            ],
            { dbl: true }
          ),
          { c: K.shade(PAL.woodD, 1 + j * 0.2), jit: 0.05 }
        );
        b.add(
          K.face(
            [
              [sd * CW[i], CY[i], Z[i]],
              [sd * CW[i + 1], CY[i + 1], Z[i + 1]],
              [sd * GW[i + 1], GY[i + 1], Z[i + 1]],
              [sd * GW[i], GY[i], Z[i]]
            ],
            { dbl: true }
          ),
          { c: K.shade(i % 2 ? PAL.wood : PAL.plank, 0.9 + j * 0.2), jit: 0.05 }
        );
      }
    b.add(
      K.face(
        [
          [0, KY[0], Z[0]],
          [CW[0], CY[0], Z[0]],
          [GW[0], GY[0], Z[0]],
          [-GW[0], GY[0], Z[0]],
          [-CW[0], CY[0], Z[0]]
        ],
        { dbl: true }
      ),
      { c: PAL.wood, jit: 0.05 }
    ); // tableau arrière
    for (const sd of [1, -1])
      b.add(
        K.tube(
          Z.map((z, i) => [sd * GW[i], GY[i] + 0.01, z]),
          0.04,
          4
        ),
        { c: PAL.woodL }
      ); // plat-bord
    b.add(K.box(0.08, 0.52, 0.1), { p: [0, 0.44, 1.8], r: [0.35, 0, 0], c: PAL.woodD }).add(K.box(0.07, 0.1, 3.4), {
      p: [0, -0.2, -0.05],
      c: PAL.woodD
    }); // étrave et quille
    b.add(K.box(1.3, 0.05, 0.26), { p: [0, 0.2, -0.62], c: PAL.plank })
      .add(K.box(1.22, 0.05, 0.26), { p: [0, 0.22, 0.58], c: PAL.plank })
      .add(K.box(0.62, 0.05, 0.3), { p: [0, 0.28, -1.5], c: PAL.woodL })
      .add(K.box(0.74, 0.03, 2.5), { p: [0, -0.1, -0.2], c: PAL.plank }); // bancs et plancher
    [
      [0.36, 0.3, 0.12, -0.1],
      [-0.2, 0.26, -0.08, 0.06]
    ].forEach((q, i) =>
      b.group({ p: [q[0], q[1], -0.1], r: [q[2], q[3], 0] }, b => {
        b.add(K.cyl(0.024, 0.024, 2.3, 4), { r: [PI / 2, 0, 0], c: PAL.woodL });
        b.add(K.box(0.15, 0.02, 0.5), { p: [0, 0, 1.3], c: PAL.plank });
      })
    ); // rames
    b.sym(sd => b.add(K.box(0.05, 0.12, 0.05), { p: [sd * 0.71, 0.4, -0.2], c: PAL.iron })); // tolets
    b.add(K.torus(0.15, 0.04, 3, 6), { p: [0, -0.04, 1.05], r: [PI / 2, 0, 0], c: PAL.rope }).add(
      K.cyl(0.2, 0.16, 0.2, 6),
      { p: [0.2, 0.02, -1.1], c: PAL.rope, c2: PAL.cream }
    ); // cordage et panier
    return fixe(b);
  };
  // rambarde en pierre de 4 m (le long de x), le vide côté +z : socle, balustres, main courante, un pilier à chaque bout
  MODELS['set.rambarde'] = ctx => {
    const b = K.make(9101);
    b.add(K.box(4.1, 0.24, 0.56, 0.96, 0.96), { p: [0, 0.12, 0], c: CALCD, jit: 0.05 });
    for (let i = 0; i < 8; i++) {
      const x = -1.62 + i * 0.463;
      b.add(
        K.lathe(
          [
            [0.1, 0.24],
            [0.13, 0.32],
            [0.07, 0.5],
            [0.11, 0.7],
            [0.075, 0.84]
          ],
          6,
          { capT: true }
        ),
        { p: [x, 0, 0], c: i % 3 ? PAL.stoneL : CALC, jit: 0.05 }
      );
    }
    b.add(K.box(4.2, 0.13, 0.46, 0.96, 0.96), { p: [0, 0.92, 0], c: PAL.stoneL, jit: 0.04 });
    b.sym(sd => {
      b.add(K.box(0.42, 1.12, 0.52, 0.94, 0.94), { p: [sd * 2, 0.56, 0], c: CALC, jit: 0.05 }).add(
        K.box(0.5, 0.1, 0.6),
        { p: [sd * 2, 1.17, 0], c: PAL.stoneL }
      );
    });
    mousse(b, [-1.2, 0.25, 0.25], 0.22, 4);
    return fixe(b);
  };
  // banc de pierre et de bois, assis vers +z (le dossier côté −z)
  MODELS['set.banc'] = ctx => {
    const b = K.make(9102);
    b.sym(sd =>
      b.add(K.box(0.32, 0.46, 0.5, 0.9, 0.9), { p: [sd * 0.78, 0.23, 0], c: K.shade(CALCD, 0.95), jit: 0.05 })
    );
    for (let i = 0; i < 3; i++)
      b.add(K.box(1.95, 0.07, 0.15), {
        p: [0, 0.5, -0.17 + i * 0.17],
        c: K.shade(i % 2 ? PAL.plank : PAL.wood, 0.95 + b.rnd() * 0.1),
        jit: 0.04
      });
    b.sym(sd => b.add(K.box(0.09, 0.5, 0.08), { p: [sd * 0.78, 0.74, -0.24], r: [-0.18, 0, 0], c: PAL.woodD }));
    for (let i = 0; i < 2; i++)
      b.add(K.box(1.95, 0.13, 0.05), {
        p: [0, 0.72 + i * 0.2, -0.26 - i * 0.035],
        r: [-0.18, 0, 0],
        c: i ? PAL.woodL : PAL.wood,
        jit: 0.04
      });
    return fixe(b);
  };
  // muret brisé de ≈ 3 m (le long de x) : trois rangs de moellons, le haut cassé, un bloc tombé, de la mousse
  MODELS['set.muret'] = ctx => {
    const b = K.make(9103);
    [5, 4, 2].forEach((n, r) => {
      for (let i = 0; i < n; i++) {
        const w = 0.58 + b.rnd() * 0.12,
          x = -1.25 + i * 0.62 + (r % 2) * 0.3;
        b.add(K.box(w, 0.34, 0.5, 0.94, 0.94), {
          p: [x, 0.17 + r * 0.35, (b.rnd() - 0.5) * 0.05],
          r: [0, (b.rnd() - 0.5) * 0.08, 0],
          c: K.shade(PIERRES[(i + r) % 4], 0.9 + b.rnd() * 0.15),
          jit: 0.05
        });
      }
    });
    b.add(K.box(0.5, 0.3, 0.46, 0.94, 0.94), { p: [0.95, 0.15, 0.75], r: [0.2, 0.6, 0.1], c: CALCD, jit: 0.05 }).add(
      K.rock(0.22, 3, 0, 0.3),
      { p: [-0.6, 0.1, 0.6], c: PAL.stone }
    );
    mousse(b, [-0.95, 1.05, 0], 0.24, 4);
    mousse(b, [0.4, 0.7, 0.2], 0.2, 7);
    return fixe(b);
  };
}
