// PREMIER JOUR SUR MARS (MODELS['map.mars']) : la map du mini-jeu de survie, demande de Grand Dieu tout-puissant, 28/12/2026. Rien n'est branché au jeu.
// Vue dans les yeux du héros (il regarde vers −Z), 1,70 m d'œil. Mesures en mètres : 124 m d'un bord à l'autre, le sol de la base à y = 0.
// LIEUX dit où est chaque lieu et le rayon plat autour : les règles du jeu pourront s'en servir.
{
  const PI = Math.PI,
    TAU = PI * 2,
    PAL = K.PAL,
    { sin, cos, hypot, min, max } = Math,
    mix = K.mix,
    // les couleurs de Mars et de la base
    C = { sol: 0xb5583a, sable: 0xd98a5a, roc: 0x8a3f2c, roc2: 0xc9744c, blanc: 0xe9ecef, gris: 0x9aa3ad, fonce: 0x3a414c, or: 0xffb02e, cyan: 0x58e0ff, orange: 0xff7a2a, vert: 0x58e08a, rouge: 0xff4030, violet: 0x9b5cff },
    LIEUX = { base: [0, 0, 15], fusee: [-31, 10, 10], glacier: [35, -12, 12], mine: [-27, -33, 9], labo: [22, -40, 10], nid: [33, 28, 10] },
    R = 62;
  // la hauteur du sol : des dunes, plates autour des lieux, qui montent vers les falaises
  const haut = (x, z) => {
    const d = hypot(x, z);
    let k = 1;
    for (const n in LIEUX) {
      const [a, c, r] = LIEUX[n];
      k = min(k, max(0, (hypot(x - a, z - c) - r) / 9));
    }
    return (sin(x * 0.13 + 1) * cos(z * 0.11) * 1.1 + sin(x * 0.05 + z * 0.07) * 1.3) * min(1, k) + max(0, d - 48) * 0.22;
  };
  // le sol : une grille de triangles, rangés par teinte (six ajouts seulement)
  const sol = b => {
    const S = 2.6,
      N = 25,
      T = Array.from({ length: 6 }, () => []),
      p = (i, j) => {
        const x = (i + (j % 2 ? 0.3 : 0)) * S,
          z = j * S;
        return [x, haut(x, z), z];
      };
    for (let i = -N; i < N; i++)
      for (let j = -N; j < N; j++) {
        if (hypot(i * S, j * S) > R) continue;
        const q = T[min(5, max(0, Math.floor(3 + (sin(i * 0.5 + 1) * cos(j * 0.4) + sin(i * 0.23 - j * 0.31)) * 1.7)))];
        q.push(...p(i, j), ...p(i, j + 1), ...p(i + 1, j + 1), ...p(i, j), ...p(i + 1, j + 1), ...p(i + 1, j));
      }
    T.forEach((v, i) => v.length && b.add({ v, n: null }, { c: mix(C.sol, C.sable, i / 5), jit: 0.05 }));
  };
  // un gros rocher de Mars et son petit
  const roc = (b, x, z, s, h, g) =>
    b.group({ p: [x, haut(x, z) - 0.3 * s, z], r: [0, g * 1.3, 0], s }, b => {
      b.add(K.rock(1, 20 + g, 1, 0.34), { p: [0, 0.75, 0], s: [1.2, h, 1], c: C.roc, c2: C.roc2, jit: 0.08 });
      b.add(K.rock(0.5, 40 + g, 1, 0.3), { p: [1.1, 0.25, 0.4], c: C.roc, c2: C.roc2, jit: 0.08 });
    });
  // les falaises, tout autour : on ne sort pas de la map
  const falaises = b => {
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * TAU,
        r = 57 + (i % 3) * 2.6;
      roc(b, sin(a) * r, cos(a) * r, 5 + (i % 4) * 1.1, 1.5 + ((i * 7) % 5) * 0.32, i);
    }
    [[-13, 22, 2.2], [14, 23, 1.7], [-17, -19, 2.4], [18, -21, 2], [-42, -12, 3], [44, 8, 2.6], [5, 38, 3], [-20, 38, 2.6], [1, -30, 2.7], [-9, -45, 2.4]].forEach((q, i) => roc(b, q[0], q[1], q[2], 1.3 + (i % 3) * 0.3, 60 + i));
  };
  // des cristaux sur leur rocher (un filon à creuser)
  const filon = (b, x, z, c, g, s = 1) =>
    b.group({ p: [x, haut(x, z), z], r: [0, g, 0], s }, b => {
      b.add(K.rock(0.9, g, 1, 0.3), { p: [0, 0.3, 0], s: [1.2, 0.8, 1], c: C.roc, c2: C.roc2 });
      for (let i = 0; i < 7; i++) {
        const a = i * 0.95,
          r = 0.25 + (i % 3) * 0.25;
        b.add(K.oct(0.3), { p: [cos(a) * r, 0.95 + (i % 3) * 0.12, sin(a) * r], s: [0.65, 1.7 + (i % 2) * 0.7, 0.65], r: [sin(a) * 0.5, a, -cos(a) * 0.5], c, c2: mix(c, 0xffffff, 0.65), ch: 's' });
        b.add(K.oct(0.09), { p: [cos(a) * (r + 0.5), 0.7, sin(a) * (r + 0.5)], c: mix(c, 0xffffff, 0.4), ch: 'g' });
      }
    });
  const caisse = (b, x, z, a, c, y = haut(x, z)) =>
    b.group({ p: [x, y, z], r: [0, a, 0] }, b => {
      b.add(K.box(1.3, 0.8, 0.9, 0.96, 0.94), { p: [0, 0.4, 0], c: C.blanc });
      b.add(K.box(1.34, 0.2, 0.94), { p: [0, 0.74, 0], c });
      b.sym(s => b.add(K.box(0.12, 0.86, 0.96), { p: [s * 0.45, 0.42, 0], c: C.fonce }));
      b.add(K.box(0.22, 0.14, 0.04), { p: [0, 0.5, 0.47], c: C.cyan, ch: 'g' });
    });
  // la fusée écrasée : couchée au bout de sa traînée, une aile arrachée, des débris à ramasser
  const fusee = b => {
    const [X, , ] = LIEUX.fusee,
      Z = LIEUX.fusee[1];
    // la traînée dans le sable
    for (let i = 0; i < 9; i++) b.sym(s => b.add(K.rock(0.9, 70 + i, 0, 0.35), { p: [X + 6 + i * 1.15 + s * 1.2, 0.05, Z + 2 + i * 0.75 - s * 2], s: [1.3, 0.45, 0.8], c: C.roc2, c2: C.sable }));
    b.group({ p: [X, 1.9, Z], r: [0.12, 0.58, 1.42], s: 1.25 }, b => {
      b.add(K.lathe([[0, -4.4], [1.5, -4.1], [2, -2.6], [2.05, 1.4], [1.6, 3.4], [0.7, 4.9], [0, 5.3]], 16), { c: C.blanc, jit: 0.05 });
      b.add(K.cyl(2.1, 2.1, 0.7, 16), { p: [0, -1.6, 0], c: C.orange });
      b.add(K.cyl(2.08, 2.08, 0.25, 16), { p: [0, 0.8, 0], c: C.fonce });
      [0.6, 2.2, 3.8].forEach(a => b.group({ r: [0, a, 0] }, b => b.add(K.box(0.2, 2.6, 1.9, 1, 0.35), { p: [0, -3.4, 2.4], c: C.orange, c2: C.rouge })));
      for (let i = 0; i < 4; i++)
        b.group({ r: [0, i * 1.57 + 0.4, 0] }, b => {
          b.add(K.torus(0.5, 0.11, 6, 14), { p: [0, 2.1, 1.92], r: [-0.12, 0, 0], c: C.gris });
          b.add(K.cyl(0.46, 0.46, 0.1, 14), { p: [0, 2.1, 1.9], r: [PI / 2 - 0.12, 0, 0], c: C.cyan, ch: 'g' });
        });
      b.add(K.cyl(0.9, 1.35, 1, 12), { p: [0, -4.8, 0], c: C.fonce });
      // les tôles brûlées
      for (let i = 0; i < 9; i++) b.add(K.box(0.55 + (i % 3) * 0.2, 0.7, 0.08), { p: [cos(i * 0.72) * 2.07, -0.6 + (i % 4) * 0.8, sin(i * 0.72) * 2.07], r: [0, -i * 0.72 + PI / 2, 0.3], c: K.shade(C.fonce, 0.8 + (i % 2) * 0.4) });
    });
    b.add(K.box(0.25, 3, 2.2, 1, 0.35), { p: [X + 8.5, 0.6, Z - 3], r: [0.5, 0.4, 0.9], c: C.orange, c2: C.rouge });
    for (let i = 0; i < 14; i++) b.add(K.box(0.5 + (i % 3) * 0.3, 0.07, 0.35 + (i % 2) * 0.3), { p: [X + 4 + cos(i * 2.1) * (3 + (i % 4) * 1.6), 0.12, Z - 1 + sin(i * 2.1) * (3 + (i % 5))], r: [0.2, i, 0.15], c: i % 3 ? C.fonce : C.gris });
    caisse(b, X + 6.5, Z + 0.5, 0.5, C.orange, 0);
    caisse(b, X + 5.4, Z - 1.4, -0.4, C.cyan, 0);
    // la fumée du réacteur
    for (let i = 0; i < 8; i++) b.add(K.ico(0.5 + i * 0.2, 1), { p: [X - 6.6 - i * 0.35, 2.4 + i * 1.1, Z - 3.4 - i * 0.3], c: K.shade(0x6a4a44, 1 + i * 0.05), jit: 0.05 });
  };
  const filons = b => [[-15, -5, C.cyan], [-19, 27, C.or], [16, 13, C.cyan], [10, -25, C.or], [-38, -10, C.cyan], [44, -26, C.violet], [2, 30, C.cyan], [22, 40, C.violet], [-7, -36, C.or], [-46, 24, C.or]].forEach((q, i) => filon(b, q[0], q[1], q[2], 14 + i, 1.1 + (i % 3) * 0.25));
  // une porte de base, sas compris (devant : +Z)
  const sas = (b, z) => {
    b.add(K.box(1.9, 2.3, 1.5, 0.9, 1), { p: [0, 1.15, z], c: C.gris, c2: C.blanc });
    b.add(K.box(1.25, 1.85, 0.1), { p: [0, 0.98, z + 0.75], c: C.fonce });
    b.add(K.box(1, 0.09, 0.12), { p: [0, 2.02, z + 0.77], c: C.vert, ch: 'g' });
  };
  // l'abri : on y dort, on y réapparaît
  const abri = (b, R = 3.2) => {
    b.add(K.cyl(R, R * 1.05, 0.7, 18), { p: [0, 0.35, 0], c: C.gris, c2: C.blanc });
    b.add(K.torus(R, 0.12, 6, 28), { p: [0, 0.74, 0], r: [PI / 2, 0, 0], c: C.orange });
    b.add(K.dome(R * 0.95, 16, 8), { p: [0, 0.7, 0], s: [1, 0.9, 1], c: C.blanc, jit: 0.05 });
    for (let i = 1; i < 7; i++)
      b.group({ r: [0, (i / 7) * TAU, 0] }, b => {
        b.add(K.cyl(0.5, 0.5, 0.14, 12), { p: [0, 1.95, R * 0.86], r: [PI / 2 - 0.42, 0, 0], c: C.fonce });
        b.add(K.cyl(0.38, 0.38, 0.18, 12), { p: [0, 1.96, R * 0.87], r: [PI / 2 - 0.42, 0, 0], c: 0xffe09a, ch: 'g' });
      });
    b.add(K.cyl(0.05, 0.05, 1.8, 5), { p: [0, R * 0.9 + 1.5, 0], c: C.fonce });
    b.add(K.sph(0.13, 7, 5), { p: [0, R * 0.9 + 2.4, 0], c: C.rouge, ch: 'g' });
    sas(b, R * 1.02);
  };
  // la serre : la nourriture
  const serre = (b, R = 2.8) => {
    b.add(K.cyl(R, R * 1.05, 0.7, 18), { p: [0, 0.35, 0], c: C.gris, c2: C.blanc });
    b.add(K.torus(R, 0.12, 6, 28), { p: [0, 0.74, 0], r: [PI / 2, 0, 0], c: C.vert });
    for (let i = 0; i < 6; i++) b.add(K.torus(R * 0.97, 0.05, 5, 22, PI), { p: [0, 0.72, 0], r: [0, (i / 6) * PI, 0], c: 0xf4f8fa });
    for (let h = 1; h < 3; h++) b.add(K.torus(R * 0.97 * cos(h * 0.48), 0.05, 5, 26), { p: [0, 0.72 + R * 0.97 * sin(h * 0.48), 0], r: [PI / 2, 0, 0], c: 0xf4f8fa });
    b.add(K.cyl(R * 0.9, R * 0.9, 0.1, 18), { p: [0, 0.74, 0], c: 0x5a3422 });
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = R * 0.82 * Math.sqrt(i / 26);
      b.add(K.cone(0.26, 0.85 + (i % 4) * 0.3, 6), { p: [cos(a) * r, 1.2, sin(a) * r], c: PAL.leafD, c2: PAL.leafL });
      if (i % 4 === 0) b.add(K.sph(0.15, 6, 5), { p: [cos(a) * r + 0.2, 1.4, sin(a) * r], c: 0xff5040 });
    }
    sas(b, R * 1.02);
  };
  // la machine à oxygène
  const oxygene = b => {
    b.add(K.box(2.4, 0.3, 1.9), { p: [0, 0.15, 0], c: C.fonce });
    b.add(K.box(1.7, 1.9, 1.4, 0.9, 0.9), { p: [0, 1.25, 0], c: C.blanc, c2: C.gris });
    b.sym(s => {
      b.add(K.cyl(0.32, 0.32, 2.4, 10), { p: [s * 1.15, 1.35, 0], c: C.cyan });
      b.add(K.dome(0.32, 10, 4), { p: [s * 1.15, 2.55, 0], c: C.blanc });
      b.add(K.tube(K.curve([[s * 1.15, 2.8, 0], [s * 0.7, 3.1, 0], [s * 0.3, 2.3, 0]], 6), 0.07, 5), { c: C.fonce });
    });
    b.add(K.box(0.95, 0.5, 0.06), { p: [0, 1.4, 0.72], c: C.cyan, ch: 'g' });
  };
  const solaire = b => {
    b.add(K.cyl(0.1, 0.16, 1.4, 6), { p: [0, 0.7, 0], c: C.gris });
    b.group({ p: [0, 1.5, 0], r: [0.55, 0, 0] }, b => {
      b.add(K.box(3.3, 0.1, 1.9), { c: C.blanc });
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) b.add(K.box(0.58, 0.05, 0.54), { p: [-1.28 + i * 0.64, 0.07, -0.6 + j * 0.6], c: 0x1f4fa8, c2: 0x3f86e8, ch: 's', jit: 0.08 });
    });
  };
  // un mur de 3 m ; niveau 1 : des blocs de Mars, niveau 2 : du métal
  const mur = (b, x, z, a, niv) =>
    b.group({ p: [x, 0, z], r: [0, a, 0] }, b => {
      b.add(K.box(3, 0.35, 0.7), { p: [0, 0.17, 0], c: C.roc, c2: C.roc2 });
      if (niv > 1) {
        b.add(K.box(2.9, 1.7, 0.32), { p: [0, 1.1, 0], c: C.gris, c2: C.blanc, jit: 0.03 });
        b.add(K.box(3, 0.16, 0.46), { p: [0, 1.98, 0], c: C.orange });
        for (let i = -1; i < 2; i++) b.add(K.box(0.7, 0.9, 0.38), { p: [i, 1.1, 0], c: K.shade(C.gris, 0.85) });
      } else for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) b.add(K.box(0.7, 0.42, 0.5, 0.94, 0.94), { p: [-1.1 + i * 0.73 + (j % 2) * 0.05, 0.55 + j * 0.43, 0], c: C.roc, c2: C.roc2, jit: 0.1 });
      b.sym(s => b.add(K.box(0.3, 2.25, 0.62), { p: [s * 1.5, 1.1, 0], c: C.fonce }));
    });
  const rover = b => {
    b.add(K.box(2.1, 0.5, 3.6, 0.95, 0.95), { p: [0, 0.95, 0], c: C.blanc });
    b.add(K.box(2.16, 0.14, 3.66), { p: [0, 0.78, 0], c: C.orange });
    b.add(K.box(1.7, 0.9, 1.5, 0.8, 0.7), { p: [0, 1.6, -0.5], c: 0x2f6f9a, c2: C.cyan, ch: 's' });
    b.add(K.box(1.8, 0.12, 1.4), { p: [0, 2.08, -0.5], c: C.blanc });
    b.add(K.box(1.6, 0.5, 1.1), { p: [0, 1.42, 1.15], c: C.gris });
    b.sym(s => {
      [-1.25, 0, 1.25].forEach(z => {
        b.add(K.cyl(0.52, 0.52, 0.42, 12), { p: [s * 1.25, 0.52, z], r: [0, 0, PI / 2], c: C.fonce });
        b.add(K.cyl(0.24, 0.24, 0.46, 8), { p: [s * 1.25, 0.52, z], r: [0, 0, PI / 2], c: C.orange });
      });
      b.add(K.box(0.36, 0.2, 0.08), { p: [s * 0.65, 1.05, -1.82], c: 0xfff2b0, ch: 'g' });
    });
    b.add(K.cyl(0.04, 0.04, 1.2, 5), { p: [0.6, 2.3, 1.2], c: C.fonce });
    b.add(K.sph(0.1, 6, 5), { p: [0.6, 2.95, 1.2], c: C.rouge, ch: 'g' });
  };
  // la base : 18 × 15 m, deux trous dans les murs (l'entrée au sud, une brèche à l'est)
  const dalles = b => {
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) b.add(K.box(1.94, 0.12, 1.94), { p: [-8 + i * 2, 0.06, -6 + j * 2], c: (i + j) % 2 ? 0x7d8694 : 0x929baa, jit: 0.04 });
  };
  const murs = b => {
    for (let i = 0; i < 6; i++) {
      mur(b, -7.5 + i * 3, -7.4, 0, 2);
      if (i !== 3) mur(b, -7.5 + i * 3, 7.4, 0, i < 3 ? 2 : 1);
    }
    for (let i = 0; i < 5; i++) {
      mur(b, -9.3, -5.9 + i * 2.95, PI / 2, i < 3 ? 2 : 1);
      if (i !== 3) mur(b, 9.3, -5.9 + i * 2.95, PI / 2, i ? 1 : 2);
    }
  };
  const vie = b => {
    b.group({ p: [-5, 0.1, -3.4] }, abri);
    b.group({ p: [1.8, 0.1, -3.8] }, serre);
    b.group({ p: [6.8, 0.1, -4.6] }, oxygene);
    caisse(b, -8, 3.6, PI / 2, C.orange, 0.12);
    caisse(b, -8, 5.1, PI / 2, C.cyan, 0.12);
    caisse(b, -6.3, 6, 0, C.vert, 0.12);
  };
  const dehors = b => {
    b.group({ p: [-12.6, 0, -4.4] }, solaire);
    b.group({ p: [-12.6, 0, -0.6] }, solaire);
    b.group({ p: [6.5, 0, 11.6], r: [0, 2.2, 0] }, rover);
  };
  // le glacier : l'eau
  const glacier = b => {
    const [X, Z] = LIEUX.glacier;
    b.add(K.cyl(10, 11, 0.5, 14), { p: [X, 0.05, Z], c: 0xbfe4f0, c2: 0xf2fbff, jit: 0.05 });
    b.add(K.cyl(3.6, 3.6, 0.1, 12), { p: [X - 3, 0.32, Z + 3], c: 0x3f9fd0, c2: 0x7fd4f0, ch: 's' });
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4,
        r = 2 + 8 * Math.sqrt(i / 24);
      if (hypot(cos(a) * r + 3, sin(a) * r - 3) < 4.4) continue;
      b.add(K.oct(0.9), { p: [X + cos(a) * r, 1 + (i % 4) * 0.5, Z + sin(a) * r], s: [0.8, 1.8 + (i % 4) * 0.9, 0.8], r: [sin(a) * 0.25, a, -cos(a) * 0.25], c: 0x58b8f0, c2: 0xf4fdff, ch: 's' });
    }
  };
  // la mine : un tunnel étayé dans la roche, un wagonnet, des cristaux au fond
  const mine = b => {
    const [X, Z] = LIEUX.mine;
    b.group({ p: [X, 0, Z], r: [0, 0.68, 0] }, b => {
      for (let i = 0; i < 7; i++) {
        const a = PI * (i / 6);
        b.add(K.rock(2.6, 90 + i, 1, 0.3), { p: [cos(a) * 4.6, 0.6 + sin(a) * 4, -4 - (i % 2)], s: [1, 1.15, 1.5], c: C.roc, c2: C.roc2, jit: 0.08 });
      }
      b.add(K.box(6.4, 5, 0.3), { p: [0, 2.4, -5.6], c: 0x1a0d10 });
      [0, -1.8, -3.6].forEach(z => {
        b.sym(s => b.add(K.box(0.36, 3.5, 0.36), { p: [s * 1.95, 1.75, z], r: [0, 0, s * 0.06], c: PAL.wood, c2: PAL.woodL }));
        b.add(K.box(4.6, 0.38, 0.42), { p: [0, 3.6, z], c: PAL.woodL });
      });
      b.add(K.box(0.4, 0.5, 0.4), { p: [1.6, 3.1, 0.2], c: C.or, ch: 'g' });
      b.sym(s => b.add(K.box(0.12, 0.12, 11), { p: [s * 0.6, 0.16, 0.6], c: PAL.iron }));
      for (let i = 0; i < 10; i++) b.add(K.box(1.8, 0.1, 0.32), { p: [0, 0.07, -4.4 + i * 1.1], c: PAL.woodD });
      b.add(K.box(1.5, 0.85, 1.9, 1.15, 1.1), { p: [0, 0.95, 2.6], c: PAL.iron, c2: C.gris });
      b.sym(s => [2, 3.2].forEach(z => b.add(K.cyl(0.3, 0.3, 0.16, 10), { p: [s * 0.66, 0.42, z], r: [0, 0, PI / 2], c: C.fonce })));
      for (let i = 0; i < 6; i++) b.add(K.oct(0.32), { p: [-0.4 + (i % 3) * 0.4, 1.5, 2.1 + (i % 2) * 0.8], s: [0.8, 1.5, 0.8], r: [i, i, 0], c: C.or, c2: 0xfff0b0, ch: 's' });
    });
    [[-4.5, 3], [5.6, 2]].forEach((q, i) => filon(b, X + q[0], Z + q[1], C.or, 34 + i, 1.2));
  };
  // l'entrée du labo enterré : une trappe blindée, le rouge du danger
  const labo = b => {
    const [X, Z] = LIEUX.labo;
    b.group({ p: [X, 0, Z], r: [0, -0.5, 0] }, b => {
      b.add(K.cyl(6.2, 6.8, 0.6, 8), { p: [0, 0.2, 0], c: C.fonce, c2: 0x596272 });
      b.add(K.torus(5.4, 0.12, 6, 32), { p: [0, 0.54, 0], r: [PI / 2, 0, 0], c: C.rouge, ch: 'g' });
      b.add(K.box(6, 3.9, 4.6, 0.8, 0.7), { p: [0, 2.4, -1.4], c: 0x4a5363, c2: 0x6b7688 });
      b.add(K.box(3.4, 3, 0.5), { p: [0, 1.95, 0.95], c: C.fonce });
      b.sym(s => b.add(K.box(1.3, 2.6, 0.2), { p: [s * 0.68, 1.8, 1.2], c: 0x7b8798, c2: 0x9aa7b8 }));
      b.add(K.box(0.08, 2.6, 0.24), { p: [0, 1.8, 1.2], c: C.rouge, ch: 'g' });
      b.add(K.cyl(0.42, 0.42, 0.2, 12), { p: [0, 2, 1.35], r: [PI / 2, 0, 0], c: C.rouge, ch: 'g' });
      b.add(K.torus(0.5, 0.1, 6, 14), { p: [0, 2, 1.38], c: C.fonce });
      b.sym(s => {
        b.add(K.cyl(0.12, 0.2, 5.4, 6), { p: [s * 4.2, 3, -2.6], c: C.fonce });
        b.add(K.sph(0.24, 8, 6), { p: [s * 4.2, 5.8, -2.6], c: C.rouge, ch: 'g' });
        for (let i = 0; i < 3; i++) b.add(K.box(0.5, 1.2, 0.5, 0.5, 0.5), { p: [s * (3.4 + i * 0.9), 1, 3.4 - i * 1.6], c: i % 2 ? C.or : C.fonce });
      });
    });
  };
  // le nid des bêtes : des œufs qui luisent sous de grandes côtes
  const nid = b => {
    const [X, Z] = LIEUX.nid;
    b.add(K.cyl(8, 9, 0.3, 14), { p: [X, 0.04, Z], c: 0x5a2f56, c2: 0x7a4270, jit: 0.1 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3;
      b.add(K.tube(K.curve([[X + cos(a) * 7.2, 0, Z + sin(a) * 7.2], [X + cos(a) * 7.6, 3, Z + sin(a) * 7.6], [X + cos(a) * 4.6, 5.6, Z + sin(a) * 4.6]], 7), [0.55, 0.5, 0.45, 0.38, 0.3, 0.2, 0.1, 0], 6), { c: PAL.boneD, c2: PAL.bone });
    }
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        r = 5 * Math.sqrt(i / 15);
      b.add(K.sph(0.55, 9, 7), { p: [X + cos(a) * r, 0.65, Z + sin(a) * r], s: [1, 1.35 + (i % 3) * 0.2, 1], c: 0x5a2a5a, c2: i % 3 ? 0xa050a8 : C.vert, ch: i % 3 ? 's' : 'g' });
    }
  };
  MODELS['map.mars'] = () => {
    const b = K.make(1);
    const M = [['le sol', 0]],
      lieu = (nom, fn) => (M.push([nom, b.items.length]), fn(b));
    sol(b);
    lieu('les falaises', falaises);
    lieu('la fusée écrasée', fusee);
    lieu('les filons', filons);
    lieu('les dalles de la base', dalles);
    lieu('les murs', murs);
    lieu('l’abri, la serre, l’oxygène', vie);
    lieu('le rover et les panneaux', dehors);
    lieu('le glacier', glacier);
    lieu('la mine', mine);
    lieu('l’entrée du labo', labo);
    lieu('le nid', nid);
    return { parts: [{ name: 'map', b }], bake: {}, scale: 1, lieux: LIEUX, morceaux: M };
  };
  MODELS['map.mars'].origine = { de: 'claude' };
}
