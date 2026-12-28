// PREMIER JOUR SUR MARS : le labo enterré (MODELS['mars.labo']) et son cœur d'énergie (MODELS['mars.coeur']), demande de Grand Dieu tout-puissant, 28/12/2026.
// Quatre salles sous la trappe rouge : le sas, le couloir, la réserve (à gauche) et les cuves (à droite), puis la salle du cœur. Le héros arrive en (0, 5.5) et regarde vers −Z.
// Le jeu lit CE fichier, le seul original : `boites` ([x, z, demi-largeur, demi-profondeur]) et `solides` ([x, z, rayon]) servent aux règles ; les caisses, les bêtes et le cœur, c'est le jeu qui les pose.
{
  const PI = Math.PI,
    TAU = PI * 2,
    PAL = K.PAL,
    { sin, cos } = Math,
    C = { mur: 0x5a6577, mur2: 0x7f8ca0, bas: 0x39414f, sol: 0x4c5564, sol2: 0x5a6474, fonce: 0x262c37, gris: 0x9aa3ad, blanc: 0xe9ecef, orange: 0xff7a2a, or: 0xffb02e, rouge: 0xff4030, vert: 0x58e08a, cyan: 0x58e0ff, violet: 0x9b5cff };
  const H = 4.6,
    HC = 7.4; // la salle du cœur est plus haute
  // les murs : [x, z, demi-largeur, demi-profondeur, hauteur]
  const MURS = [[0, 8.3, 4.6, 0.3, H], [0, -32.3, 10.6, 0.3, HC]];
  for (const s of [-1, 1])
    MURS.push([s * 4.3, 4, 0.3, 4, H], [s * 3.55, -0.3, 1.05, 0.3, H], [s * 2.8, -3.55, 0.3, 2.95, H], [s * 2.8, -11.75, 0.3, 2.25, H], [s * 14.3, -8, 0.3, 4.6, H], [s * 8.55, -12.3, 5.45, 0.3, H], [s * 8.55, -3.7, 5.45, 0.3, H], [s * 6.1, -14.3, 4.5, 0.3, HC], [s * 10.3, -23.3, 0.3, 8.7, HC]);
  const RAYONS = [[-13.2, -8, 0.6, 3], [-8, -11.4, 3.4, 0.5]], // les étagères de la réserve
    CUVES = [[6, -10.6], [9, -10.6], [12, -10.6], [12.4, -6], [9.2, -5.2]],
    PILIERS = [[-6, -19], [6, -19], [-6, -28.5], [6, -28.5]],
    COEUR = [0, -24];
  const salle = (b, x0, x1, z0, z1, h) => {
    const l = 2;
    for (let i = 0; x0 + i * l < x1; i++)
      for (let j = 0; z0 + j * l < z1; j++) {
        const a = Math.min(l, x1 - x0 - i * l),
          c = Math.min(l, z1 - z0 - j * l);
        b.add(K.box(a - 0.05, 0.12, c - 0.05), { p: [x0 + i * l + a / 2, -0.06, z0 + j * l + c / 2], c: (i + j) % 2 ? C.sol : C.sol2, jit: 0.05 });
      }
    b.add(K.box(x1 - x0, 0.1, z1 - z0), { p: [(x0 + x1) / 2, -0.16, (z0 + z1) / 2], c: C.fonce });
    b.add(K.box(x1 - x0 + 0.6, 0.3, z1 - z0 + 0.6), { p: [(x0 + x1) / 2, h + 0.15, (z0 + z1) / 2], c: C.fonce });
  };
  const murs = b =>
    MURS.forEach(([x, z, a, c, h]) => {
      b.add(K.box(a * 2, h, c * 2), { p: [x, h / 2, z], c: C.mur, c2: C.mur2, jit: 0.03 });
      b.add(K.box(a * 2 + 0.12, 0.5, c * 2 + 0.12), { p: [x, 0.25, z], c: C.bas });
      b.add(K.box(a * 2 + 0.1, 0.1, c * 2 + 0.1), { p: [x, 1.35, z], c: C.orange });
      b.add(K.box(a * 2 + 0.08, 0.07, c * 2 + 0.08), { p: [x, h - 0.5, z], c: C.rouge, ch: 'g' });
      // les montants, tous les trois mètres
      const L = Math.max(a, c) * 2,
        n = Math.floor(L / 3);
      for (let i = 0; i <= n; i++) {
        const t = n ? (i / n - 0.5) * (L - 0.4) : 0;
        b.add(K.box(a > c ? 0.3 : a * 2 + 0.24, h, a > c ? c * 2 + 0.24 : 0.3), { p: [x + (a > c ? t : 0), h / 2, z + (a > c ? 0 : t)], c: C.bas });
      }
    });
  // l'encadrement d'une porte ouverte, rayé jaune et noir ; r : quart de tour
  const cadre = (b, x, z, l, r) =>
    b.group({ p: [x, 0, z], r: [0, r, 0] }, b => {
      b.sym(s => {
        b.add(K.box(0.34, 3.2, 0.9), { p: [s * (l + 0.1), 1.6, 0], c: C.fonce });
        for (let i = 0; i < 5; i++) b.add(K.box(0.38, 0.26, 0.94), { p: [s * (l + 0.1), 0.4 + i * 0.56, 0], c: C.or });
      });
      b.add(K.box(l * 2 + 0.6, 1.4, 0.8), { p: [0, 3.9, 0], c: C.bas });
      b.add(K.box(l * 1.4, 0.16, 0.86), { p: [0, 3.36, 0], c: C.cyan, ch: 'g' });
    });
  const neon = (b, x, z, l, h, c) => {
    b.add(K.box(0.5, 0.16, l + 0.2), { p: [x, h - 0.06, z], c: C.bas });
    b.add(K.box(0.24, 0.1, l), { p: [x, h - 0.16, z], c: c || 0xdff2ff, ch: 'g' });
  };
  const cuve = (b, x, z, i) =>
    b.group({ p: [x, 0, z] }, b => {
      b.add(K.cyl(1.15, 1.3, 0.6, 14), { p: [0, 0.3, 0], c: C.fonce, c2: C.mur });
      b.add(K.cyl(1.05, 1.2, 0.5, 14), { p: [0, 3.5, 0], c: C.fonce, c2: C.mur });
      b.add(K.cyl(0.4, 0.4, 0.9, 8), { p: [0, 4.2, 0], c: C.gris });
      b.add(K.torus(1.12, 0.07, 6, 22), { p: [0, 0.66, 0], r: [PI / 2, 0, 0], c: C.vert, ch: 'g' });
      if (i === 2) {
        // celle-ci est cassée : ce qu'elle gardait est sorti
        for (let k = 0; k < 7; k++) b.add(K.cone(0.22, 0.5 + (k % 3) * 0.35, 4), { p: [cos((k / 7) * TAU) * 0.95, 0.85, sin((k / 7) * TAU) * 0.95], c: 0x9fe8c0, ch: 's' });
        for (let k = 0; k < 8; k++) b.add(K.box(0.25, 0.04, 0.18), { p: [sin(k * 2.1) * 2, 0.04, 1 + cos(k * 1.7) * 1.4], r: [0, k, 0], c: 0x9fe8c0, ch: 's' });
        b.add(K.cyl(1.5, 1.7, 0.03, 12), { p: [0.2, 0.03, 1.4], c: 0x3fae68, ch: 's' });
        return;
      }
      for (let k = 0; k < 4; k++) b.add(K.cyl(0.06, 0.06, 2.7, 5), { p: [cos(k * 1.571 + 0.4) * 1.02, 1.95, sin(k * 1.571 + 0.4) * 1.02], c: C.gris });
      b.add(K.cyl(0.92, 0.92, 2.6, 16), { p: [0, 1.95, 0], c: 0x2f9a5c, c2: 0x8af0b4, ch: 'g' });
      // la forme sombre qui dort dedans, contre la vitre
      b.add(K.sph(0.5, 9, 7), { p: [0, 1.7 + (i % 2) * 0.3, z < -8 ? 0.5 : -0.5], s: [1, 1.3, 1], c: 0x1f4a34 });
      b.sym(s => b.add(K.sph(0.09, 6, 5), { p: [s * 0.17, 1.95 + (i % 2) * 0.3, z < -8 ? 0.96 : -0.96], c: C.or, ch: 'g' }));
    });
  const reserve = b => {
    RAYONS.forEach(([x, z, a, c], r) => {
      const long = a > c;
      for (let h = 0; h < 4; h++) {
        b.add(K.box(a * 2, 0.09, c * 2), { p: [x, 0.25 + h * 0.95, z], c: C.gris });
        for (let i = 0; i < 6; i++) {
          if ((i * 7 + h * 3 + r) % 5 === 0) continue;
          const t = (i / 5 - 0.5) * (Math.max(a, c) * 2 - 0.9),
            g = 0.4 + ((i + h) % 3) * 0.14;
          b.add(K.box(0.62, g, 0.6), { p: [x + (long ? t : 0), 0.3 + h * 0.95 + g / 2, z + (long ? 0 : t)], c: [C.blanc, C.orange, C.gris, 0x3f86e8, C.vert][(i * 3 + h) % 5], jit: 0.06 });
        }
      }
      for (const s of [-1, 1]) for (const t of [-1, 1]) b.add(K.box(0.1, 3.4, 0.1), { p: [x + s * (a - 0.05), 1.7, z + t * (c - 0.05)], c: C.fonce });
    });
    // un bureau et son écran
    b.add(K.box(2.4, 0.1, 1), { p: [-6.4, 0.95, -4.7], c: C.blanc });
    b.sym(s => b.add(K.box(0.1, 0.95, 0.9), { p: [-6.4 + s * 1.1, 0.47, -4.7], c: C.gris }));
    b.add(K.box(1.1, 0.7, 0.08), { p: [-6.4, 1.45, -4.4], c: C.fonce });
    b.add(K.box(1, 0.6, 0.04), { p: [-6.4, 1.45, -4.46], c: C.cyan, ch: 'g' });
  };
  const coeur = b => {
    const [X, Z] = COEUR;
    b.add(K.cyl(4.6, 4.9, 0.1, 24), { p: [X, 0.05, Z], c: C.bas, c2: C.mur });
    b.add(K.torus(4.3, 0.1, 6, 40), { p: [X, 0.12, Z], r: [PI / 2, 0, 0], c: C.violet, ch: 'g' });
    b.add(K.cyl(1.2, 1.6, 0.9, 12), { p: [X, 0.45, Z], c: C.fonce, c2: C.mur2 });
    b.add(K.cyl(1.3, 0.9, 0.9, 12), { p: [X, HC - 0.45, Z], c: C.fonce, c2: C.mur2 });
    for (let i = 0; i < 4; i++) {
      const a = i * (PI / 2) + PI / 4;
      b.add(K.tube(K.curve([[X + cos(a) * 1.2, HC - 0.5, Z + sin(a) * 1.2], [X + cos(a) * 4, HC - 0.7, Z + sin(a) * 4], [X + cos(a) * 6.6, HC - 1.6, Z + sin(a) * 6.6]], 8), 0.22, 7), { c: C.gris });
      b.add(K.box(0.2, 0.06, 4.2), { p: [X + cos(a) * 2.9, 0.12, Z + sin(a) * 2.9], r: [0, -a + PI / 2, 0], c: C.violet, ch: 'g' });
    }
    PILIERS.forEach(([x, z]) => {
      b.add(K.cyl(0.75, 0.9, HC, 10), { p: [x, HC / 2, z], c: C.mur, c2: C.mur2 });
      for (let i = 0; i < 3; i++) b.add(K.torus(0.84, 0.09, 6, 16), { p: [x, 1.4 + i * 1.9, z], r: [PI / 2, 0, 0], c: C.violet, ch: 'g' });
    });
    // le mur du fond : trois grands écrans, une carte de Mars au milieu
    [-6, 0, 6].forEach((x, i) => {
      b.add(K.box(4, 2.5, 0.16), { p: [x, 3.4, -31.9], c: C.fonce });
      b.add(K.box(3.7, 2.2, 0.06), { p: [x, 3.4, -31.8], c: i === 1 ? 0x7a2f1c : 0x14384a, ch: 'g' });
      if (i === 1) b.add(K.cyl(0.85, 0.85, 0.06, 20), { p: [x, 3.4, -31.75], r: [PI / 2, 0, 0], c: C.orange, ch: 'g' });
      else for (let k = 0; k < 5; k++) b.add(K.box(0.36, 0.3 + ((k * 5 + i) % 4) * 0.4, 0.04), { p: [x - 1.3 + k * 0.64, 2.7 + ((k * 5 + i) % 4) * 0.2, -31.75], c: C.cyan, ch: 'g' });
      b.add(K.box(3.4, 0.16, 0.9), { p: [x, 1.05, -31.3], r: [0.25, 0, 0], c: C.gris });
    });
  };
  const labo = b => {
    salle(b, -4, 4, 0, 8, H);
    salle(b, -2.5, 2.5, -14, 0, H);
    salle(b, -14, -2.5, -12, -4, H);
    salle(b, 2.5, 14, -12, -4, H);
    salle(b, -10, 10, -32, -14, HC);
    murs(b);
    cadre(b, 0, -0.3, 2.4, 0);
    cadre(b, -2.8, -8, 1.5, PI / 2);
    cadre(b, 2.8, -8, 1.5, PI / 2);
    cadre(b, 0, -14.3, 1.6, 0);
    // la porte du sas, derrière soi : la sortie
    b.add(K.box(3, 3.2, 0.2), { p: [0, 1.6, 7.95], c: C.gris, c2: C.blanc });
    b.add(K.box(0.1, 3, 0.26), { p: [0, 1.6, 7.92], c: C.fonce });
    b.add(K.box(2, 0.24, 0.24), { p: [0, 3.5, 7.92], c: C.vert, ch: 'g' });
    // les tuyaux et les néons du couloir
    [-1.9, -1.5, 1.7].forEach((x, i) => b.add(K.cyl(0.13 + i * 0.03, 0.13 + i * 0.03, 14, 7), { p: [x, 4.2, -7], r: [PI / 2, 0, 0], c: [C.orange, C.gris, C.gris][i] }));
    neon(b, 0, 4, 4, H);
    neon(b, 0, -4, 3, H, C.rouge);
    neon(b, 0, -11, 3, H, C.rouge);
    neon(b, -8.4, -8, 5, H);
    neon(b, 8.4, -8, 5, H, C.vert);
    reserve(b);
    CUVES.forEach((q, i) => cuve(b, q[0], q[1], i));
    coeur(b);
  };
  MODELS['mars.labo'] = () => {
    const b = K.make(3);
    labo(b);
    return {
      parts: [{ name: 'body', b }],
      bake: {},
      scale: 1,
      boites: MURS.concat(RAYONS).concat([[-6.4, -4.7, 1.2, 0.5]]).map(q => q.slice(0, 4)),
      solides: CUVES.map(q => [q[0], q[1], 1.25]).concat(PILIERS.map(q => [q[0], q[1], 0.95]), [[COEUR[0], COEUR[1], 1.6]]),
      coeur: COEUR,
      entree: [0, 5.2]
    };
  };
  MODELS['mars.labo'].nom = 'Le labo enterré';
  MODELS['mars.labo'].categorie = 'Décors et nature';
  MODELS['mars.labo'].origine = { de: 'claude' };
  // le cœur : un cristal violet dans ses anneaux, au-dessus de son socle (y = 0 : le sol)
  MODELS['mars.coeur'] = () => {
    const c = K.make(4),
      a = K.make(5);
    c.add(K.oct(0.75), { p: [0, 2.5, 0], s: [0.8, 1.6, 0.8], c: 0x7a3cff, c2: 0xe6d0ff, ch: 'g' });
    for (let i = 0; i < 5; i++) c.add(K.oct(0.22), { p: [cos((i / 5) * TAU) * 0.8, 2.3 + (i % 2) * 0.5, sin((i / 5) * TAU) * 0.8], s: [0.8, 1.7, 0.8], c: C.violet, c2: 0xe6d0ff, ch: 'g' });
    a.add(K.torus(1.35, 0.06, 6, 36), { p: [0, 2.5, 0], r: [PI / 2 + 0.35, 0, 0], c: C.or, ch: 's' });
    a.add(K.torus(1.6, 0.05, 6, 36), { p: [0, 2.5, 0], r: [PI / 2 - 0.5, 0.4, 0], c: C.gris, ch: 's' });
    return { parts: [{ name: 'body', b: c, pivot: [0, 2.5, 0] }, { name: 'anneaux', b: a, pivot: [0, 2.5, 0] }], bake: {}, scale: 1 };
  };
  MODELS['mars.coeur'].nom = 'Le cœur du labo';
  MODELS['mars.coeur'].categorie = 'Décors et nature';
  MODELS['mars.coeur'].origine = { de: 'claude' };
}
