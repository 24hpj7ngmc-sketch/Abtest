// LA BASE DE MARS : les coffres et les établis de Premier jour sur Mars (28/12/2026, demande de Grand Dieu tout-puissant : « des crafts, des trucs »). Blanc, acier et orange, comme la fusée et l'abri.
// Mesures en mètres, posés au sol, la face vers +Z. `ctx.marche` (0 ou 1) : allumé quand il travaille. Le jeu (jeux/mars) lit CE fichier, le seul original.
{
  const PI = Math.PI,
    { sin, cos } = Math,
    C = { blanc: 0xe9ecef, gris: 0x9aa3ad, fonce: 0x3a414c, noir: 0x23272e, or: 0xffb02e, cyan: 0x58e0ff, orange: 0xff7a2a, vert: 0x58e08a, rouge: 0xff4030, roc: 0x8a3f2c, roc2: 0xc9744c, bois: 0xa9744a, bois2: 0xc89565, cuir: 0x8a5230, cuivre: 0xc9773f },
    fiche = (k, nom) => Object.assign(MODELS[k], { nom, categorie: 'Décors et nature', origine: { de: 'claude' } }),
    FAITS = {},
    M = (k, nom, fait) => {
      FAITS[k] = fait;
      MODELS[k] = ctx => {
        const b = K.make(k.length * 7 + 3);
        fait(b, ctx || {});
        return { parts: [{ name: 'body', b }], bake: { ground: 0.25, groundH: 0.5, jit: 0.04 } };
      };
      fiche(k, nom);
    },
    // une plaque vissée, aux coins coupés
    plaque = (b, w, h, d, p, c, r) => b.add(K.box(w, h, d, 0.96, 0.96), { p, r, c, c2: K.mix(c, 0xffffff, 0.18) }),
    vis = (b, L, z, c = C.gris) => L.forEach(q => b.add(K.cyl(0.028, 0.028, 0.03, 6), { p: [q[0], q[1], z], r: [PI / 2, 0, 0], c, ch: 's' })),
    pied = (b, x, z, h, c = C.fonce) => {
      b.add(K.box(0.1, h, 0.1, 0.8, 0.8), { p: [x, h / 2, z], c, ch: 's' });
      b.add(K.cyl(0.09, 0.11, 0.05, 8), { p: [x, 0.025, z], c: C.noir });
    };

  // ---- l'établi : un plateau épais, un étau, des outils accrochés au panneau
  M('mars.etabli', 'L’établi de Mars', b => {
    b.sym(s => {
      pied(b, s * 0.92, 0.34, 0.86);
      pied(b, s * 0.92, -0.34, 0.86);
      b.add(K.box(0.06, 0.08, 0.7), { p: [s * 0.92, 0.3, 0], c: C.gris, ch: 's' });
    });
    b.add(K.box(1.8, 0.06, 0.62), { p: [0, 0.26, 0], c: C.gris, ch: 's' });
    // le plateau : cinq planches et son bord d'acier
    for (let i = 0; i < 5; i++) b.add(K.box(2.14, 0.11, 0.176, 0.99, 0.94), { p: [0, 0.92, -0.37 + i * 0.185], c: i % 2 ? C.bois : C.bois2, jit: 0.07 });
    b.add(K.box(2.2, 0.07, 0.05), { p: [0, 0.91, 0.48], c: C.orange });
    // les tiroirs
    for (const x of [-0.5, 0.5]) {
      plaque(b, 0.86, 0.24, 0.5, [x, 0.72, 0.1], C.blanc);
      b.add(K.box(0.26, 0.04, 0.05), { p: [x, 0.74, 0.38], c: C.fonce, ch: 's' });
    }
    // le panneau du fond, ses outils
    b.sym(s => b.add(K.box(0.09, 1.02, 0.09), { p: [s * 0.98, 1.46, -0.46], c: C.fonce, ch: 's' }));
    plaque(b, 1.9, 0.86, 0.05, [0, 1.5, -0.47], C.gris);
    vis(b, [[-0.88, 1.14], [0.88, 1.14], [-0.88, 1.86], [0.88, 1.86]], -0.43);
    b.group({ p: [-0.62, 1.52, -0.42], r: [0, 0, 0.18] }, b => {
      b.add(K.cyl(0.028, 0.034, 0.52, 7), { p: [0, -0.06, 0], c: C.bois });
      b.add(K.box(0.3, 0.12, 0.1, 0.9, 0.9), { p: [0, 0.23, 0], c: C.fonce, ch: 's' });
    });
    b.group({ p: [-0.12, 1.5, -0.42], r: [0, 0, -0.12] }, b => {
      b.add(K.cyl(0.03, 0.03, 0.46, 7), { p: [0, 0, 0], c: C.orange });
      b.add(K.torus(0.085, 0.028, 5, 10, PI * 1.5), { p: [0, 0.29, 0], r: [0, 0, PI * 0.75], c: C.gris, ch: 's' });
    });
    b.group({ p: [0.46, 1.52, -0.42] }, b => {
      b.add(K.cyl(0.24, 0.24, 0.02, 14), { r: [PI / 2, 0, 0], c: C.gris, ch: 's' });
      for (let i = 0; i < 12; i++) b.add(K.box(0.07, 0.07, 0.02, 0.2, 1), { p: [cos((i * PI) / 6) * 0.25, sin((i * PI) / 6) * 0.25, 0], r: [0, 0, (i * PI) / 6 - 0.9], c: C.gris, ch: 's' });
      b.add(K.cyl(0.06, 0.06, 0.05, 10), { r: [PI / 2, 0, 0], c: C.orange });
    });
    // l'étau, une pierre taillée, des clous, une lampe
    b.group({ p: [0.72, 0.98, 0.26] }, b => {
      b.add(K.cyl(0.13, 0.16, 0.08, 10), { p: [0, 0.04, 0], c: C.fonce, ch: 's' });
      b.add(K.box(0.2, 0.18, 0.1, 0.9, 0.9), { p: [0, 0.17, -0.06], c: C.orange });
      b.add(K.box(0.2, 0.18, 0.08, 0.9, 0.9), { p: [0, 0.17, 0.11], c: C.orange });
      b.add(K.cyl(0.022, 0.022, 0.34, 7), { p: [0, 0.13, 0.12], r: [PI / 2, 0, 0], c: C.gris, ch: 's' });
      b.add(K.cyl(0.014, 0.014, 0.22, 6), { p: [0, 0.13, 0.28], r: [0, 0, PI / 2], c: C.gris, ch: 's' });
    });
    b.add(K.rock(0.13, 9, 1, 0.3), { p: [-0.2, 1.08, 0.12], c: C.roc, c2: C.roc2 });
    b.add(K.oct(0.09), { p: [-0.42, 1.09, 0.2], s: [0.7, 1.5, 0.7], r: [0.5, 0, 1.2], c: C.cyan, c2: 0xe8fbff, ch: 's' });
    for (let i = 0; i < 4; i++) b.add(K.cyl(0.01, 0.006, 0.11, 5), { p: [0.12 + i * 0.07, 0.985, 0.3 + (i % 2) * 0.05], r: [PI / 2, 0, i * 0.7], c: C.gris, ch: 's' });
    b.add(K.tube(K.curve([[-0.9, 0.97, -0.3], [-0.92, 1.3, -0.24], [-0.78, 1.52, 0]], 8), 0.022, 6), { c: C.fonce, ch: 's' });
    b.add(K.cone(0.13, 0.16, 12), { p: [-0.74, 1.48, 0.06], r: [0.5, 0, 0.2], c: C.blanc });
    b.add(K.sph(0.055, 8, 6), { p: [-0.75, 1.42, 0.09], c: 0xffe2a0, ch: 'g' });
  });

  // ---- le coffre : une malle blindée, ses sangles, son verrou lumineux
  M('mars.coffre', 'Le coffre de Mars', b => {
    b.add(K.box(1.24, 0.52, 0.76, 0.98, 0.98), { p: [0, 0.34, 0], c: C.blanc, c2: 0xffffff });
    b.add(K.box(1.3, 0.12, 0.82), { p: [0, 0.1, 0], c: C.fonce, ch: 's' });
    // le couvercle bombé
    b.group({ p: [0, 0.6, 0] }, b => {
      b.add(K.cyl(0.38, 0.38, 1.24, 14, { a0: 0, arc: PI }), { r: [0, 0, PI / 2], s: [0.62, 1, 1], c: C.blanc });
      b.add(K.box(1.28, 0.07, 0.82), { p: [0, 0.01, 0], c: C.orange });
      b.sym(s => b.add(K.torus(0.385, 0.045, 5, 12, PI), { p: [s * 0.4, 0, 0], r: [0, PI / 2, 0], s: [1, 0.64, 1], c: C.fonce, ch: 's' }));
    });
    b.sym(s => {
      b.add(K.box(0.11, 0.5, 0.05), { p: [s * 0.4, 0.34, 0.39], c: C.fonce, ch: 's' });
      b.add(K.torus(0.1, 0.022, 5, 10, PI), { p: [s * 0.65, 0.4, 0], r: [0, PI / 2, 0], c: C.gris, ch: 's' });
      for (const z of [-0.33, 0.33]) b.add(K.box(0.14, 0.14, 0.14, 0.8, 0.8), { p: [s * 0.58, 0.14, z], c: C.orange });
    });
    b.add(K.box(0.3, 0.22, 0.08, 0.92, 0.92), { p: [0, 0.54, 0.41], c: C.fonce, ch: 's' });
    b.add(K.cyl(0.05, 0.05, 0.03, 12), { p: [0, 0.55, 0.46], r: [PI / 2, 0, 0], c: C.cyan, ch: 'g' });
    vis(b, [[-0.55, 0.52], [0.55, 0.52], [-0.12, 0.3], [0.12, 0.3]], 0.39);
  });

  // ---- le réchaud : un foyer de pierres, une grille, la marmite
  M('mars.rechaud', 'Le réchaud de Mars', (b, x) => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * PI * 2;
      b.add(K.rock(0.19, 30 + i, 1, 0.24), { p: [sin(a) * 0.5, 0.13, cos(a) * 0.5], s: [1, 0.9, 1], c: C.roc, c2: C.roc2, jit: 0.08 });
    }
    b.add(K.cyl(0.42, 0.46, 0.08, 14), { p: [0, 0.05, 0], c: C.noir });
    for (let i = 0; i < 7; i++) b.add(K.rock(0.09, 50 + i, 0, 0.3), { p: [sin(i * 2.4) * 0.05 * i, 0.12, cos(i * 2.4) * 0.05 * i], c: i % 2 ? 0xff5a1e : 0x2a2320, ch: i % 2 ? 'g' : 'm' });
    if (x.marche !== 0) for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      b.add(K.cone(0.1 - (i % 2) * 0.03, 0.42 + (i % 3) * 0.1, 6), { p: [sin(a) * 0.17, 0.33, cos(a) * 0.17], r: [cos(a) * 0.14, 0, -sin(a) * 0.14], c: 0xff7a1e, c2: 0xffe27a, ch: 'g' });
    }
    // le trépied et la grille
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + 0.5;
      b.add(K.tube([[sin(a) * 0.62, 0, cos(a) * 0.62], [sin(a) * 0.4, 0.66, cos(a) * 0.4]], 0.028, 6), { c: C.fonce, ch: 's' });
    }
    b.add(K.torus(0.42, 0.024, 5, 18), { p: [0, 0.65, 0], r: [PI / 2, 0, 0], c: C.fonce, ch: 's' });
    for (let i = -3; i <= 3; i++) b.add(K.cyl(0.013, 0.013, 2 * Math.sqrt(0.176 - i * i * 0.0132), 5), { p: [i * 0.115, 0.65, 0], r: [PI / 2, 0, 0], c: C.gris, ch: 's' });
    // la marmite, sa cuillère, la viande qui grille
    b.group({ p: [-0.1, 0.67, -0.06] }, b => {
      b.add(K.lathe([[0.14, 0], [0.23, 0.05], [0.26, 0.17], [0.235, 0.29], [0.26, 0.31]], 14, { capB: true }), { c: C.cuivre, c2: 0xe8a36a, ch: 's' });
      b.add(K.cyl(0.225, 0.225, 0.02, 14), { p: [0, 0.255, 0], c: 0xb5431f, c2: 0xe8803a });
      for (let i = 0; i < 4; i++) b.add(K.sph(0.045, 6, 5), { p: [cos(i * 1.7) * 0.12, 0.27, sin(i * 1.7) * 0.12], c: i % 2 ? 0x8fc25a : 0xf0b85a });
      b.add(K.torus(0.24, 0.018, 5, 12, PI), { p: [0, 0.3, 0], c: C.fonce, ch: 's' });
      b.add(K.cyl(0.014, 0.018, 0.42, 6), { p: [0.13, 0.42, 0.03], r: [0, 0, -0.5], c: C.bois });
    });
    b.group({ p: [0.24, 0.72, 0.16], r: [0, 0.6, 0] }, b => {
      b.add(K.sph(0.11, 9, 7), { s: [1.25, 0.62, 0.95], c: 0x9a4526, c2: 0xc9703a, ch: 's' });
      b.add(K.cyl(0.02, 0.02, 0.16, 6), { p: [0.17, 0, 0], r: [0, 0, PI / 2], c: 0xf3e6cf });
      b.add(K.sph(0.032, 6, 5), { p: [0.25, 0, 0.018], c: 0xf3e6cf });
    });
  });

  // ---- la forge : le fourneau de pierre et sa bouche de feu, l'enclume, le bac d'eau
  M('mars.forge', 'La forge de Mars', (b, x) => {
    const feu = x.marche !== 0;
    b.group({ p: [-0.3, 0, -0.35] }, b => {
      for (let e = 0; e < 5; e++) for (let i = 0; i < 9; i++) {
        const a = ((i + (e % 2) * 0.5) / 9) * PI * 2,
          r = 0.72 - e * 0.055;
        if (e > 0 && e < 3 && Math.abs(Math.atan2(sin(a), cos(a))) < 0.5) continue; // la bouche
        b.add(K.box(0.5 - e * 0.03, 0.27, 0.26, 0.93, 0.9), { p: [sin(a) * r, 0.14 + e * 0.265, cos(a) * r], r: [0, a, 0], c: (i + e) % 3 ? C.roc : 0x74412f, c2: C.roc2, jit: 0.09 });
      }
      b.add(K.cyl(0.62, 0.62, 1.2, 12), { p: [0, 0.62, -0.06], c: 0x2a1a16 });
      b.add(K.torus(0.33, 0.07, 6, 12, PI), { p: [0, 0.6, 0.72], c: C.fonce, ch: 's' });
      b.sym(s => b.add(K.box(0.14, 0.34, 0.14), { p: [s * 0.33, 0.44, 0.72], c: C.fonce, ch: 's' }));
      b.add(K.sph(0.3, 10, 7), { p: [0, 0.5, 0.5], s: [1, 0.9, 0.5], c: feu ? 0xff5a14 : 0x3a2018, c2: feu ? 0xffd35a : 0x5a3020, ch: feu ? 'g' : 'm' });
      for (let i = 0; i < 6; i++) b.add(K.rock(0.09, 70 + i, 0, 0.3), { p: [-0.24 + i * 0.095, 0.34, 0.69 + (i % 2) * 0.05], c: i % 2 && feu ? 0xff7a2a : 0x2a2320, ch: i % 2 && feu ? 'g' : 'm' });
      // la hotte et sa cheminée
      b.add(K.lathe([[0.62, 0], [0.56, 0.12], [0.26, 0.46], [0.22, 0.54]], 12), { p: [0, 1.34, 0], c: C.fonce, c2: C.gris, ch: 's' });
      b.add(K.cyl(0.19, 0.21, 0.76, 12), { p: [0, 2.2, 0], c: C.gris, ch: 's' });
      b.add(K.torus(0.2, 0.035, 5, 14), { p: [0, 2.02, 0], r: [PI / 2, 0, 0], c: C.orange });
      b.add(K.cone(0.33, 0.17, 12), { p: [0, 2.72, 0], c: C.fonce, ch: 's' });
      for (let i = 0; i < 3; i++) b.add(K.cyl(0.014, 0.014, 0.12, 5), { p: [sin(i * 2.1) * 0.17, 2.6, cos(i * 2.1) * 0.17], c: C.fonce });
    });
    // l'enclume sur son billot
    b.group({ p: [0.78, 0, 0.42], r: [0, -0.5, 0] }, b => {
      b.add(K.cyl(0.25, 0.28, 0.46, 11), { p: [0, 0.23, 0], c: C.bois, c2: C.bois2, jit: 0.08 });
      b.add(K.torus(0.262, 0.022, 4, 14), { p: [0, 0.34, 0], r: [PI / 2, 0, 0], c: C.fonce, ch: 's' });
      b.add(K.box(0.36, 0.1, 0.24, 0.72, 0.72), { p: [0, 0.51, 0], c: C.fonce, ch: 's' });
      b.add(K.box(0.2, 0.12, 0.14), { p: [0, 0.61, 0], c: C.fonce, ch: 's' });
      b.add(K.box(0.44, 0.13, 0.2, 1, 1), { p: [0.02, 0.73, 0], c: C.gris, c2: 0xc6ced8, ch: 's' });
      b.add(K.cone(0.085, 0.3, 9), { p: [-0.33, 0.745, 0], r: [0, 0, PI / 2], c: C.gris, ch: 's' });
      b.add(K.box(0.2, 0.05, 0.075, 0.8, 0.8), { p: [0.08, 0.82, 0], c: feu ? 0xff7a1e : C.gris, c2: feu ? 0xffd35a : C.gris, ch: feu ? 'g' : 's' });
      b.group({ p: [0.12, 0.86, 0.02], r: [0.1, 0.9, 1.35] }, b => {
        b.add(K.cyl(0.02, 0.024, 0.42, 6), { p: [0, -0.2, 0], c: C.bois });
        b.add(K.box(0.2, 0.09, 0.09, 0.9, 0.9), { p: [0, 0.03, 0], c: C.fonce, ch: 's' });
      });
    });
    // les lingots qui refroidissent
    b.group({ p: [0.95, 0, -0.55], r: [0, 0.3, 0] }, b => {
      for (const [q, y, z] of [[-0.11, 0.05, 0], [0.11, 0.05, 0], [0, 0.14, 0]]) b.add(K.box(0.19, 0.09, 0.42, 0.76, 0.88), { p: [q, y, z], c: 0xb9c4d0, c2: 0xe4ebf2, ch: 's' });
    });
  });

  // ---- l'extracteur : une cuve de verre, ses bulles, deux bouteilles d'oxygène en remplissage
  const bouteille = (b, p, k = 1) =>
    b.group({ p, s: k }, b => {
      b.add(K.lathe([[0.1, 0], [0.13, 0.03], [0.13, 0.42], [0.09, 0.5], [0.045, 0.53]], 12, { capB: true, capT: true }), { c: C.blanc });
      b.add(K.cyl(0.133, 0.133, 0.09, 12), { p: [0, 0.3, 0], c: C.cyan });
      b.add(K.cyl(0.035, 0.035, 0.07, 8), { p: [0, 0.56, 0], c: C.gris, ch: 's' });
      b.add(K.torus(0.045, 0.014, 5, 8), { p: [0, 0.61, 0], r: [PI / 2, 0, 0], c: C.orange });
    });
  M('mars.extracteur', 'L’extracteur d’oxygène', (b, x) => {
    b.add(K.box(1.5, 0.22, 0.96, 0.95, 0.93), { p: [0, 0.11, 0], c: C.fonce, ch: 's' });
    plaque(b, 1.36, 0.1, 0.84, [0, 0.26, 0], C.blanc);
    b.group({ p: [-0.32, 0.3, -0.05] }, b => {
      b.add(K.cyl(0.36, 0.39, 0.14, 16), { p: [0, 0.07, 0], c: C.orange });
      b.add(K.cyl(0.31, 0.31, 0.86, 16), { p: [0, 0.57, 0], c: 0x2f86b8, c2: 0x8fe6ff, ch: 's' });
      for (let i = 0; i < 11; i++) b.add(K.sph(0.024 + (i % 3) * 0.012, 6, 5), { p: [sin(i * 2.4) * 0.315, 0.24 + i * 0.065, cos(i * 2.4) * 0.315], c: 0xe8fbff, ch: x.marche === 0 ? 's' : 'g' });
      for (let i = 0; i < 4; i++) b.add(K.box(0.045, 0.9, 0.045), { p: [sin(i * PI / 2 + 0.78) * 0.345, 0.57, cos(i * PI / 2 + 0.78) * 0.345], c: C.gris, ch: 's' });
      b.add(K.cyl(0.36, 0.36, 0.12, 16), { p: [0, 1.06, 0], c: C.blanc });
      b.add(K.sph(0.3, 14, 6, { t1: PI / 2 }), { p: [0, 1.11, 0], s: [1, 0.55, 1], c: C.gris, c2: 0xd6dde6, ch: 's' });
      b.add(K.cyl(0.05, 0.05, 0.12, 8), { p: [0, 1.31, 0], c: C.orange });
    });
    b.add(K.tube(K.curve([[-0.32, 1.38, -0.05], [-0.05, 1.56, -0.05], [0.3, 1.4, -0.05], [0.36, 1.04, 0]], 14), 0.04, 7), { c: C.gris, ch: 's' });
    // le coffret : son cadran, son voyant
    plaque(b, 0.44, 0.3, 0.3, [0.4, 0.92, -0.2], C.blanc);
    b.add(K.cyl(0.09, 0.09, 0.03, 14), { p: [0.33, 0.94, -0.04], r: [PI / 2, 0, 0], c: C.noir });
    b.add(K.box(0.015, 0.07, 0.015), { p: [0.345, 0.96, -0.02], r: [0, 0, -0.6], c: C.orange, ch: 'g' });
    b.add(K.sph(0.03, 8, 6), { p: [0.52, 0.98, -0.04], c: x.marche === 0 ? C.rouge : C.vert, ch: 'g' });
    b.add(K.box(0.12, 0.52, 0.2), { p: [0.4, 0.53, -0.25], c: C.fonce, ch: 's' });
    bouteille(b, [0.26, 0.31, 0.2]);
    bouteille(b, [0.56, 0.31, 0.2]);
    b.add(K.tube(K.curve([[0.26, 0.94, 0.2], [0.24, 1.04, 0.1], [0.32, 0.96, -0.08]], 8), 0.016, 5), { c: C.noir });
    b.add(K.tube(K.curve([[0.56, 0.94, 0.2], [0.6, 1.05, 0.1], [0.5, 0.96, -0.08]], 8), 0.016, 5), { c: C.noir });
    // un bloc de glace attend dans l'entonnoir
    b.add(K.oct(0.13), { p: [-0.32, 1.47, 0.02], s: [0.8, 1.2, 0.8], r: [0.3, 0, 0.5], c: 0x9fe4ff, c2: 0xf0fcff, ch: 's' });
  });

  // ---- la couture : la machine, les rouleaux de peau, la combinaison en cours sur son mannequin
  M('mars.couture', 'L’établi de couture', b => {
    b.sym(s => {
      pied(b, s * 0.72, 0.26, 0.76, C.gris);
      pied(b, s * 0.72, -0.26, 0.76, C.gris);
    });
    b.add(K.box(1.7, 0.09, 0.74, 0.99, 0.98), { p: [0, 0.8, 0], c: C.blanc });
    b.add(K.box(1.74, 0.045, 0.78), { p: [0, 0.755, 0], c: C.orange });
    // la machine
    b.group({ p: [-0.42, 0.85, 0] }, b => {
      b.add(K.box(0.62, 0.07, 0.24, 0.96, 0.9), { p: [0, 0.035, 0], c: C.fonce, ch: 's' });
      b.add(K.box(0.14, 0.3, 0.17, 0.92, 0.92), { p: [0.22, 0.21, 0], c: C.orange });
      b.add(K.box(0.56, 0.13, 0.17, 0.96, 0.85), { p: [0.02, 0.41, 0], c: C.orange, c2: 0xffa25a });
      b.add(K.box(0.11, 0.14, 0.13), { p: [-0.22, 0.29, 0], c: C.fonce, ch: 's' });
      b.add(K.cyl(0.008, 0.004, 0.13, 5), { p: [-0.22, 0.16, 0], c: 0xe4ebf2, ch: 's' });
      b.add(K.torus(0.1, 0.022, 5, 14), { p: [0.33, 0.36, 0], r: [0, PI / 2, 0], c: C.gris, ch: 's' });
      b.add(K.cyl(0.04, 0.04, 0.1, 8), { p: [0.08, 0.53, 0], c: C.cyan });
      b.add(K.box(0.4, 0.015, 0.3), { p: [-0.26, 0.08, 0.06], r: [0, 0.2, 0.02], c: C.cuir, c2: 0xb06d42 });
    });
    // les rouleaux : cuir, fourrure, fibre
    [[C.cuir, 0.09], [0xe0a35a, 0.105], [0x7fae5c, 0.08]].forEach(([c, r], i) =>
      b.group({ p: [0.36 + i * 0.2, 0.86 + r, -0.12], r: [PI / 2 - 0.25, 0, 0] }, b => {
        b.add(K.cyl(r, r, 0.42, 12), { c, c2: K.mix(c, 0xffffff, 0.25), jit: 0.07 });
        b.add(K.cyl(0.03, 0.03, 0.48, 7), { c: C.bois });
      })
    );
    // le mannequin et la combinaison
    b.group({ p: [0.52, 0, -0.62] }, b => {
      b.add(K.cyl(0.03, 0.03, 0.98, 7), { p: [0, 0.49, 0], c: C.fonce, ch: 's' });
      b.add(K.cyl(0.2, 0.23, 0.05, 12), { p: [0, 0.025, 0], c: C.fonce, ch: 's' });
      b.add(K.lathe([[0.17, 0], [0.21, 0.12], [0.18, 0.32], [0.25, 0.56], [0.2, 0.7], [0.09, 0.76]], 14, { capB: true, capT: true }), { p: [0, 0.94, 0], s: [1.12, 1, 0.82], c: C.cuir, c2: 0xb06d42, jit: 0.06 });
      b.sym(s => {
        b.add(K.sph(0.105, 9, 7), { p: [s * 0.27, 1.55, 0], s: [1, 0.85, 1], c: C.gris, ch: 's' });
        b.add(K.tube([[s * 0.28, 1.5, 0], [s * 0.34, 1.2, 0.03]], [0.085, 0.065], 8), { c: C.cuir, c2: 0xb06d42 });
      });
      b.add(K.torus(0.12, 0.045, 6, 14), { p: [0, 1.7, 0], r: [PI / 2, 0, 0], c: 0xe0a35a, jit: 0.1 });
      b.add(K.box(0.44, 0.06, 0.36), { p: [0, 1.13, 0], c: C.fonce, ch: 's' });
      b.add(K.box(0.09, 0.08, 0.05), { p: [0, 1.13, 0.19], c: C.or, ch: 's' });
      b.add(K.sph(0.09, 10, 8), { p: [0, 1.8, 0], c: C.bois2 });
    });
  });

  // ---- l'infirmerie : la civière, l'armoire à croix, la potence
  M('mars.infirmerie', 'L’infirmerie', (b, x) => {
    b.sym(s => {
      pied(b, s * 0.78, 0.24, 0.5, C.gris);
      pied(b, s * 0.78, -0.12, 0.5, C.gris);
    });
    b.add(K.box(1.8, 0.07, 0.62), { p: [0, 0.53, 0.06], c: C.gris, ch: 's' });
    b.add(K.box(1.72, 0.13, 0.56, 0.97, 0.9), { p: [0, 0.62, 0.06], c: 0x7fc7c4, c2: 0xb8e8e2 });
    b.add(K.box(0.36, 0.1, 0.44, 0.82, 0.82), { p: [-0.62, 0.72, 0.06], c: C.blanc });
    b.add(K.box(0.7, 0.05, 0.6, 0.97, 0.97), { p: [0.44, 0.69, 0.06], c: C.blanc, c2: 0xffffff });
    b.add(K.box(0.72, 0.055, 0.08), { p: [0.2, 0.69, 0.06], r: [0, PI / 2, 0], c: C.orange });
    // l'armoire
    b.sym(s => b.add(K.box(0.07, 1.3, 0.07), { p: [0.35 + s * 0.42, 0.65, -0.42], c: C.fonce, ch: 's' }));
    plaque(b, 0.96, 0.72, 0.3, [0.35, 1.36, -0.42], C.blanc);
    b.add(K.box(0.02, 0.66, 0.02), { p: [0.35, 1.36, -0.26], c: C.gris });
    b.add(K.box(0.09, 0.3, 0.03), { p: [0.35, 1.38, -0.255], c: C.rouge, ch: 's' });
    b.add(K.box(0.3, 0.09, 0.032), { p: [0.35, 1.38, -0.255], c: C.rouge, ch: 's' });
    for (const [q, c] of [[0.02, 0x9be86a], [0.16, C.cyan], [0.62, 0xff8a7a]]) {
      b.add(K.cyl(0.045, 0.05, 0.13, 9), { p: [q, 1.79, -0.4], c, ch: 's' });
      b.add(K.cyl(0.025, 0.025, 0.05, 8), { p: [q, 1.87, -0.4], c: C.blanc });
    }
    // la potence et sa poche
    b.add(K.cyl(0.02, 0.02, 1.75, 7), { p: [-0.72, 0.9, -0.34], c: C.gris, ch: 's' });
    b.add(K.tube([[-0.86, 1.74, -0.34], [-0.72, 1.78, -0.34], [-0.58, 1.74, -0.34]], 0.016, 6), { c: C.gris, ch: 's' });
    b.add(K.cyl(0.16, 0.2, 0.04, 10), { p: [-0.72, 0.02, -0.34], c: C.fonce });
    b.add(K.box(0.15, 0.24, 0.06, 0.85, 0.8), { p: [-0.58, 1.58, -0.34], c: 0x6fdcff, c2: 0xd8f6ff, ch: 's' });
    b.add(K.tube(K.curve([[-0.58, 1.46, -0.34], [-0.52, 1.1, -0.26], [-0.44, 0.78, -0.04]], 10), 0.009, 5), { c: 0xd8f6ff });
    b.add(K.sph(0.028, 7, 5), { p: [0.75, 1.62, -0.25], c: x.marche === 0 ? C.rouge : C.vert, ch: 'g' });
  });

  // ---- les sept ensemble, en rond, comme dans une vraie base (pour les regarder dans l'Atelier)
  M('mars.sept', 'Les sept postes de la base', (b, x) => {
    b.add(K.cyl(5.1, 5.3, 0.12, 28), { p: [0, -0.07, 0], c: 0x8f98a6, c2: 0xaab2bf });
    ['forge', 'etabli', 'couture', 'infirmerie', 'extracteur', 'rechaud', 'coffre'].forEach((k, i) => {
      const a = PI + (i - 1.5) * 0.86;
      b.group({ p: [sin(a) * 3.4, 0, cos(a) * 3.4], r: [0, a + PI, 0] }, b => FAITS['mars.' + k](b, x));
    });
  });
}
