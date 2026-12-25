// L'HORLOGE DES SIX (MODELS['map.horloge']) : la map d'un futur mini-jeu. Une horloge géante cassée flotte dans le ciel ; autour du cadran, six îles,
// une par champion et par élément. Demande de Grand Dieu tout-puissant, 25/12/2026 (imagination libre). Rien n'est branché au jeu.
// Mesures en mètres : le cadran a 16 m de rayon (sol à y = 0) ; les îles, 13 m de rayon, sont à 46 m du centre ; 118 m d'un bord à l'autre.
// La grande aiguille est un pont à deux bouts (33 m de chaque côté) : elle relie toujours deux îles opposées. La petite porte le coffre d'armes.
// Une île se dessine dans son repère : +Z vers le large, −Z vers le cadran (les champions regardent vers −Z).
{
  const PI = Math.PI,
    TAU = PI * 2,
    PAL = K.PAL,
    EL = K.EL,
    mix = K.mix,
    LOIN = 46,
    ILES = ['feu', 'vent', 'eau', 'bois', 'terre', 'elec'],
    ang = i => (i * PI) / 3,
    pol = (r, a, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r],
    OR = PAL.gold,
    ORD = PAL.goldD,
    NUIT = 0x2b3f7a,
    NUITL = 0x46619f,
    IVOIRE = 0xf1e8d2;
  // des anneaux de points cousus du haut vers le bas : [[rayon, y, bosse], …] ; le même hasard pour un même bord
  const bord = (r, n, g, k) => Array.from({ length: n }, (_, i) => r * (1 + k * K.hash3(i, g, 3, 5)));
  const peau = (A, n, g, bouts) => {
    const v = [],
      t = (a, b, c) => v.push(...a, ...b, ...c),
      R = A.map(([r, y, k = 0.08, dy = 0], j) => bord(r, n, g + (r > 6 ? 0 : j), k).map((q, i) => pol(q, (i / n) * TAU, y + dy * K.hash3(i, j, g, 9))));
    for (let j = 0; j + 1 < R.length; j++)
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        t(R[j][i], R[j + 1][i], R[j + 1][k]);
        t(R[j][i], R[j + 1][k], R[j][k]);
      }
    if (bouts) for (let i = 0; i < n; i++) t([0, A[0][1], 0], R[0][i], R[0][(i + 1) % n]);
    return { v, n: null };
  };
  // un bloc de sol volant : le dessus, la lèvre, la roche qui descend en pointe
  const rocher = (b, r, h, g, sol, sol2, roche, roche2, n = 22) => {
    b.add(peau([[r * 0.5, 0, 0.05], [r, 0, 0.07]], n, g, true), { c: sol, jit: 0.07 });
    b.add(peau([[r, 0, 0.07], [r * 1.015, -0.7, 0.07], [r * 0.93, -1.5, 0.07, 0.4]], n, g), { c: sol2, jit: 0.1 });
    b.add(peau([[r * 1.005, -0.72, 0.07], [r * 0.84, -h * 0.28, 0.1, 0.9], [r * 0.56, -h * 0.55, 0.16, 1.2], [r * 0.27, -h * 0.82, 0.2, 1.2], [0.02, -h, 0]], n, g), { c: roche2, c2: roche, jit: 0.16 });
  };
  // un modèle du jeu, posé tel quel (toutes ses parts, au repos)
  const poser = (b, nom, ctx, o) => {
    const r = MODELS[nom](Object.assign({ el: 'feu', P: EL[ctx.el || 'feu'] }, ctx));
    for (const p of r.items ? [{ b: r }] : r.parts) b.use(p.b, o);
  };
  const surIle = (b, i, f) => b.group({ p: pol(LOIN, ang(i)), r: [0, ang(i), 0] }, f);
  const barre = (b, x0, z0, x1, z1, l, y, h, c, o = {}) => b.add(K.box(l, h, Math.hypot(x1 - x0, z1 - z0)), Object.assign({ p: [(x0 + x1) / 2, y, (z0 + z1) / 2], r: [0, Math.atan2(x1 - x0, z1 - z0), 0], c }, o));

  // LE CHANTIER : une ligne par morceau, f(b, parts)
  const T = [],
    SCENES = [];

  T.push(['le cadran', (b) => {
    //: Je pose le grand cadran : une horloge cassée qui flotte dans le ciel. C'est le centre de la map, là où tout le monde se croise.
    b.add(K.cyl(16, 15.4, 1.2, 48), { p: [0, -0.6, 0], c: IVOIRE, jit: 0.02 });
    b.add(K.lathe([[13, -4.4], [15.6, -3.2], [16.9, -1.4], [16.9, 0.16], [16.5, 0.3], [15.9, 0.3], [15.9, -0.1]], 48), { c: ORD, c2: OR, ch: 's', jit: 0.03 });
    b.add(K.cyl(13.2, 7, 3.2, 24), { p: [0, -5.6, 0], c: PAL.stoneD, c2: PAL.stoneL, jit: 0.1 });
    // les anneaux d'émail et l'étoile à six rayons, un par élément
    const plat = (r0, r1, y, c, n = 48) => b.add(K.lathe([[r1, y - 0.03], [r1, y], [r0, y], [r0, y - 0.03]], n), { c, jit: 0.02 });
    plat(11.6, 15.2, 0.03, NUIT);
    plat(11.2, 11.6, 0.06, OR);
    plat(15.2, 15.5, 0.06, OR);
    ILES.forEach((e, i) => {
      b.group({ r: [0, ang(i), 0] }, b => {
        b.add(K.prism([[-1.9, 4.6], [0, 11], [1.9, 4.6]], 0.05), { c: EL[e].main, jit: 0.02 });
        b.add(K.prism([[-0.9, 4.6], [0, 9], [0.9, 4.6]], 0.08), { c: EL[e].light, jit: 0.02 });
      });
    });
  }]);

  T.push(['les heures', (b) => {
    //: Les douze heures en or, gravées dans l'émail bleu, et douze bornes au bord : de quoi se cacher quand ça tire.
    const X = { I: 1, V: 1, X: 1 },
      signe = { I: b => barre(b, 0, -0.95, 0, 0.95, 0.3, 0.1, 0.1, OR), V: b => (barre(b, -0.5, -0.95, 0, 0.95, 0.28, 0.1, 0.1, OR), barre(b, 0.5, -0.95, 0, 0.95, 0.28, 0.1, 0.1, OR)), X: b => (barre(b, -0.5, -0.95, 0.5, 0.95, 0.28, 0.1, 0.1, OR), barre(b, 0.5, -0.95, -0.5, 0.95, 0.28, 0.1, 0.1, OR)) },
      large = { I: 0.55, V: 1.25, X: 1.3 };
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((h, i) => {
      const a = (i / 12) * TAU,
        L = [...h].reduce((s, c) => s + large[c], 0);
      let x = -L / 2;
      b.group({ p: pol(13.4, a), r: [0, a, 0] }, b => {
        for (const c of h) {
          b.group({ p: [x + large[c] / 2, 0, 0] }, signe[c]);
          x += large[c];
        }
      });
      // les bornes, décalées d'une demi-heure pour laisser passer les aiguilles
      const u = a + PI / 12;
      b.group({ p: pol(14.3, u), r: [0, u, 0] }, b => {
        b.add(K.box(2.1, 0.3, 1.1, 0.95, 0.9), { p: [0, 0.15, 0], c: PAL.stoneL });
        b.add(K.box(1.8, 1.05, 0.75, 0.9, 0.85), { p: [0, 0.8, 0], c: IVOIRE, ao: 0.15 });
        b.add(K.box(1.95, 0.18, 0.9), { p: [0, 1.4, 0], c: OR, ch: 's' });
        b.add(K.oct(0.26), { p: [0, 1.78, 0], s: [1, 1.4, 1], c: EL[ILES[Math.floor((i + 1) / 2) % 6]].main, ch: 'g' });
      });
    });
  }]);

  T.push(['le sablier géant', (b, parts) => {
    //: Au centre, un sablier haut comme quatre étages. C'est lui qu'on se dispute : le retourner, c'est voler du temps à l'autre équipe.
    b.add(K.lathe([[4.5, 0], [4.5, 0.5], [3.9, 0.55], [3.9, 1], [3.3, 1.05]], 24, { capT: true }), { c: PAL.stoneL, c2: IVOIRE, jit: 0.05 });
    const s = K.make(77),
      v = K.make(78);
    // le bâti : deux plateaux d'or et six colonnes torses, aux couleurs des six
    for (const [y, q] of [[2, 1], [13.6, -1]]) {
      s.add(K.cyl(2.9, 3.2, 0.6, 12), { p: [0, y, 0], r: [q < 0 ? PI : 0, 0, 0], c: ORD, c2: OR, ch: 's' });
      s.add(K.cyl(2.5, 2.7, 0.4, 12), { p: [0, y + 0.45 * q, 0], r: [q < 0 ? PI : 0, 0, 0], c: NUIT });
    }
    ILES.forEach((e, i) => {
      const a = ang(i) + PI / 6,
        [x, , z] = pol(2.55, a);
      s.add(K.cyl(0.17, 0.17, 11, 6), { p: [x, 7.8, z], c: IVOIRE });
      s.add(K.oct(0.42), { p: [x, 7.8, z], s: [1, 1.5, 1], c: EL[e].main, ch: 'g' });
      for (const y of [3, 12.6]) s.add(K.torus(0.24, 0.1, 5, 8), { p: [x, y, z], r: [PI / 2, 0, 0], c: OR, ch: 's' });
    });
    // le verre : des nervures claires, pour voir le sable au travers
    const prof = [[0.35, 2.7], [1.7, 3.2], [2.05, 4.4], [1.75, 5.8], [0.95, 7], [0.36, 7.8], [0.95, 8.6], [1.75, 9.8], [2.05, 11.2], [1.7, 12.4], [0.35, 12.9]];
    for (let i = 0; i < 12; i++) s.add(K.tube(K.curve(prof.map(([r, y]) => pol(r, (i / 12) * TAU, y)), 20), 0.055, 4), { c: 0xd8f3ff, ch: 's', jit: 0 });
    for (const y of [4.4, 7.8, 11.2]) s.add(K.torus(y === 7.8 ? 0.4 : 2.06, 0.08, 5, 18), { p: [0, y, 0], r: [PI / 2, 0, 0], c: OR, ch: 's' });
    // le sable de temps
    v.add(K.lathe([[0.05, 7.9], [0.9, 8.7], [1.6, 9.8], [1.75, 10.5], [0.2, 10.2]], 14), { c: 0xffb03a, c2: 0xffe08a, ch: 'g', jit: 0.05 });
    v.add(K.lathe([[0.4, 2.8], [1.55, 3.2], [1.75, 4.2], [0.9, 4.9], [0, 5.5]], 14), { c: 0xffb03a, c2: 0xffe08a, ch: 'g', jit: 0.05 });
    v.add(K.cyl(0.07, 0.11, 3.2, 6), { p: [0, 6.7, 0], c: 0xffe08a, ch: 'g' });
    parts.push({ name: 'sablier', b: s, pivot: [0, 7.8, 0] }, { name: 'sable', b: v, parent: 'sablier', pivot: [0, 7.8, 0] });
    // le cœur du temps, tout en haut
    const c = K.make(79);
    c.add(K.ico(0.95, 0), { p: [0, 16.6, 0], s: [1, 1.35, 1], c: 0xffffff, c2: 0xffe08a, ch: 'g', jit: 0.12 });
    ILES.forEach((e, i) => c.add(K.oct(0.34), { p: pol(2, ang(i), 16.6), s: [1, 1.5, 1], c: EL[e].main, ch: 'g' }));
    c.add(K.torus(2, 0.07, 5, 30), { p: [0, 16.6, 0], r: [PI / 2, 0, 0], c: OR, ch: 's' });
    parts.push({ name: 'coeur', b: c, pivot: [0, 16.6, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.6 }, { k: 'pos', axis: 'y', amp: 0.3, sp: 1.4 }] });
  }]);

  // une aiguille ajourée, couchée au sol, du centre vers +Z
  const aiguille = (b, L, l, c, cl) => {
    const y = 0.32;
    b.add(K.box(l, 0.26, L - 4.6), { p: [0, y - 0.05, (L + 4.6) / 2 - 1.6], c, jit: 0.04 });
    for (const x of [-1, 1]) {
      b.add(K.box(0.26, 0.62, L - 4.6), { p: [x * (l / 2), y + 0.12, (L + 4.6) / 2 - 1.6], c: ORD, c2: OR, ch: 's' });
      for (let z = 7; z < L - 3; z += 3.2) b.add(K.oct(0.24), { p: [x * (l / 2), y + 0.66, z], c: cl, ch: 'g' });
    }
    for (let z = 6; z < L - 3.4; z += 1.6) b.add(K.prism([[-l * 0.36, 0], [0, 0.8], [l * 0.36, 0], [0, 0.3]], 0.05), { p: [0, y + 0.07, z], c: cl, jit: 0.02 });
    // la quille : une poutre en dessous, l'aiguille se voit aussi d'en bas
    b.add(K.box(l * 0.5, 1, L - 20, 1, 1), { p: [0, y - 0.65, L / 2 + 7], c: PAL.stoneDD, c2: c });
  };
  T.push(['les aiguilles', (b, parts) => {
    //: Les aiguilles sont des ponts qui tournent. La grande a deux bouts, soleil et lune : elle relie toujours deux îles face à face, une par équipe.
    const g = K.make(91),
      p = K.make(92);
    aiguille(g, 32, 3.6, NUITL, 0xffd98a);
    g.group({ r: [0, PI, 0] }, b => aiguille(b, 32, 3.6, NUIT, 0xbfe0ff));
    // le bout soleil, le bout lune
    g.add(K.cyl(2.6, 2.6, 0.3, 20), { p: [0, 0.27, 30], c: OR, ch: 's' });
    for (let i = 0; i < 12; i++) if (i % 6) g.add(K.prism([[-0.5, 0], [0, 1.7], [0.5, 0]], 0.26), { p: [Math.sin((i * PI) / 6) * 2.5, 0.12, 30 + Math.cos((i * PI) / 6) * 2.5], r: [0, (i * PI) / 6, 0], c: ORD, c2: OR, ch: 's' });
    g.add(K.cyl(1.7, 1.7, 0.1, 20), { p: [0, 0.45, 30], c: 0xffe9a8 });
    g.add(K.cyl(3.1, 3.1, 0.3, 20), { p: [0, 0.27, -30], c: 0xc8d6ea, ch: 's' });
    g.add(K.cyl(2.2, 2.2, 0.1, 20), { p: [0.7, 0.46, -30], c: NUIT });
    // la petite aiguille, plus haute d'un cheveu, porte le coffre
    aiguille(p, 25, 2.8, 0xa8324a, 0xffd0d8);
    p.add(K.cyl(2.5, 2.1, 0.35, 8), { p: [0, 0.35, 25], c: ORD, c2: OR, ch: 's' });
    p.group({ p: [0, 0.52, 25] }, b => {
      b.add(K.box(1.7, 0.75, 1.1), { p: [0, 0.38, 0], c: PAL.wood });
      b.add(K.cyl(0.55, 0.55, 1.7, 8, { arc: PI, a0: 0 }), { p: [0, 0.76, 0], r: [0, 0, PI / 2], c: PAL.woodL });
      for (const x of [-0.7, 0, 0.7]) b.add(K.box(0.16, 0.82, 1.2), { p: [x, 0.4, 0], c: OR, ch: 's' });
      b.add(K.oct(0.2), { p: [0, 0.8, -0.65], c: 0xffe08a, ch: 'g' });
    });
    parts.push({ name: 'grande', b: g, pivot: [0, 0, 0] }, { name: 'petite', b: p, pivot: [0, 0, 0] });
  }]);

  // une roue dentée couchée
  const roue = (b, r, n, h, y, c, c2) => {
    b.add(K.lathe([[r * 0.8, y - h / 2], [r, y - h / 2], [r, y + h / 2], [r * 0.8, y + h / 2], [r * 0.8, y - h / 2]], n), { c, c2, ch: 's', jit: 0.05 });
    for (let i = 0; i < n; i++) b.add(K.box(((TAU * r) / n) * 0.52, h * 0.92, r * 0.13, 1, 1), { p: pol(r * 1.05, (i / n) * TAU, y), r: [0, (i / n) * TAU, 0], c: c2, ch: 's' });
    for (let i = 0; i < 6; i++) b.add(K.box(r * 0.13, h * 0.7, r * 0.72), { p: pol(r * 0.46, ang(i), y), r: [0, ang(i), 0], c });
    b.add(K.cyl(r * 0.2, r * 0.2, h * 1.5, 12), { p: [0, y, 0], c: c2, ch: 's' });
  };
  T.push(['les rouages', (b, parts) => {
    //: Sous le cadran, la mécanique : des rouages géants qui tournent dans le vide et un balancier. On les voit depuis toutes les îles.
    const A = K.make(95),
      B = K.make(96),
      C = K.make(97),
      P = K.make(98);
    roue(A, 19, 36, 1.5, -9, ORD, PAL.bronzeL);
    roue(B, 9, 18, 1.5, -11.4, PAL.bronze, PAL.bronzeL);
    roue(C, 6, 12, 1.4, -14, PAL.steel, 0xdfe7ee);
    b.add(K.cyl(1.3, 0.9, 14, 10), { p: [0, -13.6, 0], c: PAL.ironL, c2: PAL.steel, ch: 's' });
    parts.push({ name: 'rouageA', b: A, pivot: [0, -9, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.1 }] });
    parts.push({ name: 'rouageB', b: B, pivot: [0, -11.4, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.2 }] });
    parts.push({ name: 'rouageC', b: C, pivot: [0, -14, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.35 }] });
    P.add(K.cyl(0.3, 0.3, 17, 8), { p: [0, -28, 0], c: OR, ch: 's' });
    P.add(K.cyl(3.6, 3.6, 0.8, 24), { p: [0, -38, 0], r: [PI / 2, 0, 0], c: ORD, c2: OR, ch: 's' });
    P.add(K.cyl(2.7, 2.7, 1, 24), { p: [0, -38, 0], r: [PI / 2, 0, 0], c: NUIT });
    for (const z of [0.55, -0.55]) P.add(K.oct(1.5), { p: [0, -38, z], s: [1, 1.3, 0.3], c: 0xffe08a, ch: 'g' });
    parts.push({ name: 'balancier', b: P, pivot: [0, -20, 0], anim: [{ k: 'rot', axis: 'z', amp: 0.42, sp: 1.05 }] });
  }]);

  // le sol des îles : couleur du dessus, de la lèvre, de la roche
  const SOL = {
    feu: [0x5b4a4e, 0x3d2f36, 0x4a3b45, 0x8a4a3a],
    vent: [0x9fd8b4, 0x6fb79a, 0x9fb4bd, 0xd5dfe2],
    eau: [0xf0dca6, 0xd9b978, 0x4f8fa8, 0x9fd0d8],
    bois: [0x6fb851, 0x4b8a3c, 0x6b5138, 0x9a7a55],
    terre: [0xcf9a62, 0xa8713f, 0x8a5a38, 0xd09a62],
    elec: [0x6c7488, 0x4c5468, 0x434a60, 0x8a90a8]
  };
  T.push(['les six îles', (b) => {
    //: Les six îles se posent autour du cadran, à la même distance : personne n'est avantagé au départ.
    ILES.forEach((e, i) => surIle(b, i, b => {
      rocher(b, 13, 19, 11 + i, ...SOL[e]);
      // le quai où l'aiguille vient s'arrêter, face au cadran
      b.add(K.box(6.4, 0.5, 3.4), { p: [0, -0.02, -12.4], c: PAL.stoneL, ao: 0.2 });
      b.add(K.box(5.2, 0.1, 2.4), { p: [0, 0.27, -12.4], c: EL[e].main });
      b.sym(q => {
        b.add(K.cyl(0.34, 0.42, 2.4, 6), { p: [q * 3, 1.2, -12.2], c: PAL.stone, c2: IVOIRE });
        b.add(K.cyl(0.5, 0.4, 0.3, 6), { p: [q * 3, 2.5, -12.2], c: OR, ch: 's' });
        SH.motif(b, e, { p: [q * 3, 2.6, -12.2], s: 1.6 });
      });
    }));
  }]);

  T.push(['les ponts de pierre', (b) => {
    //: Entre deux îles, des passages plus lents mais toujours ouverts : des dalles qui flottent, et un îlot à mi-chemin pour se cacher.
    const D = LOIN * Math.sin(PI / 6), R = LOIN * Math.cos(PI / 6);
    ILES.forEach((e, i) => b.group({ p: pol(R, ang(i) + PI / 6), r: [0, ang(i) + PI / 6, 0] }, b => {
      // dans ce repère, l'île i est à −X et la suivante à +X
      rocher(b, 4.6, 8, 40 + i, 0x83b86a, 0x5d9a4c, PAL.stoneD, PAL.stoneL, 14);
      b.sym(q => {
        for (let k = 0; k < 4; k++) {
          const x = q * (5.4 + k * 1.75);
          b.add(K.rock(1, 60 + i * 9 + k + (q > 0 ? 40 : 0), 1, 0.16), { p: [x, -0.42 + 0.12 * Math.sin(k * 2 + i), 0.25 * Math.sin(k * 3 + i)], s: [1.02, 0.42, 1.5], c: PAL.stone, c2: PAL.stoneL });
        }
        // la corde et ses piquets, d'un seul côté : on peut tomber de l'autre
        b.add(K.tube(K.curve([[q * 4.2, 1.1, 1.7], [q * 8, 0.55, 1.75], [q * 11.8, 1.1, 1.7]], 8), 0.06, 4), { c: PAL.rope });
        for (const x of [4.2, 11.8]) b.add(K.cyl(0.1, 0.13, 1.5, 5), { p: [q * x, 0.5, 1.7], c: PAL.woodD });
      });
      poser(b, i % 2 ? 'nat.pin3' : 'nat.arbre1', {}, { p: [0.6, 0, 2.6], s: 0.72, r: [0, i, 0] });
      poser(b, 'nat.rocher1', {}, { p: [-1.6, 0, -2], s: 1.3, r: [0, i * 2, 0] });
      poser(b, 'nat.buisson1', {}, { p: [2.2, 0, -2.2], s: 1.1, r: [0, i, 0] });
      poser(b, 'set.lanterne', {}, { p: [-2.9, 0, 1.6], r: [0, i, 0] });
    }));
  }]);

  T.push(['île du feu', (b, parts) => surIle(b, 0, b => {
    //: L'île de Braise : un volcan. Quand l'aiguille le montre, la lave monte et le sol brûle.
    b.add(peau([[2.3, 8.6, 0.12, 0.7], [3.1, 6.6, 0.12, 0.4], [4.8, 3.4, 0.12, 0.6], [7.4, 0, 0.1]], 16, 71), { c: 0x3a2b33, c2: 0x7a4a42, jit: 0.16, p: [0, 0, 4] });
    b.add(peau([[1.6, 6.9, 0.08], [2.3, 8.5, 0.12, 0.7]].reverse(), 16, 71), { c: 0x9a2f14, c2: 0xff6a3d, r: [0, 0, 0], p: [0, 0, 4] });
    b.add(K.cyl(2.1, 1.8, 0.4, 14), { p: [0, 7.5, 4], c: 0xff8a2e, c2: 0xffd35a, ch: 'g', jit: 0.12 });
    // les coulées : elles descendent du cratère et tombent dans le vide
    const coulee = P => {
      const C = K.curve(P, 14), v = [];
      for (let k = 0; k + 1 < C.length; k++) {
        const [a, c] = [C[k], C[k + 1]], dx = c[0] - a[0], dz = c[2] - a[2], l = Math.hypot(dx, dz) || 1, w = 0.55 + 0.4 * (k / 14), n = [(-dz / l) * w, 0, (dx / l) * w];
        const p = [[a[0] - n[0], a[1], a[2] - n[2]], [c[0] - n[0], c[1], c[2] - n[2]], [c[0] + n[0], c[1], c[2] + n[2]], [a[0] + n[0], a[1], a[2] + n[2]]];
        for (const t of [[0, 1, 2], [0, 2, 3], [0, 2, 1], [0, 3, 2]]) for (const q of t) v.push(...p[q]);
      }
      b.add({ v, n: null }, { c: 0xff6a1e, c2: 0xffc24a, ch: 'g', jit: 0.1 });
    };
    coulee([[1.6, 8.6, 3], [2.9, 6.8, 2.4], [4.6, 3.9, 1.6], [6.9, 0.7, 0.4], [9.4, 0.13, -0.6], [12.9, 0.1, -1.4], [13.9, -0.8, -1.7], [14.1, -9, -1.8]]);
    coulee([[-1.4, 8.6, 5.2], [-3, 6.7, 6], [-4.6, 3.9, 7], [-6.4, 0.7, 8.2], [-7.8, 0.14, 9.2], [-9, -0.9, 10.6], [-9.2, -8, 11]]);
    // orgues de basalte : les murets de l'île
    const L = K.rng(5);
    for (const [x, z, n] of [[-6.6, -4.6, 5], [6, -5.4, 5], [-9.6, 1, 4], [3.2, -8.2, 3]])
      for (let k = 0; k < n; k++) {
        const h = 1 + L() * 1.7;
        b.add(K.cyl(0.52, 0.55, h, 6), { p: [x + (k % 3) * 0.95 - 0.9, h / 2, z + Math.floor(k / 3) * 0.85 + (k % 2) * 0.3], c: 0x33272f, c2: 0x6b5660 });
      }
    for (const [x, z, s] of [[-3.4, -8.6, 1.5], [8.8, -5.6, 1.7], [-10.4, -2.6, 1.6], [4.6, 10.6, 1.8]]) SH.flame(b, { p: [x, 0.05, z], s });
    // la forge : l'enclume et son bac
    b.add(K.box(1.7, 0.5, 0.7, 1.15, 1), { p: [-4.6, 1.15, -6.9], c: PAL.iron, ch: 's' }).add(K.box(0.8, 0.9, 0.6), { p: [-4.6, 0.45, -6.9], c: PAL.woodD });
    // la fumée du cratère
    const f = K.make(105);
    [[0, 11, 4, 1.3], [0.9, 13.2, 4.4, 1.7], [0.1, 15.8, 5, 2.2]].forEach(([x, y, z, r], k) => f.group({ r: [0, 0, 0], p: pol(LOIN, 0) }, f => f.add(K.ico(r, 1), { p: [x, y, z], s: [1, 0.8, 1], c: 0x6a5a62, c2: 0xb8a8a8, jit: 0.06 })));
    parts.push({ name: 'fumee', b: f, pivot: [0, 9, 50], anim: [{ k: 'pos', axis: 'y', amp: 0.7, sp: 0.8 }, { k: 'rot', axis: 'y', amp: 0.3, sp: 0.5 }] });
  })]);

  T.push(['île du vent', (b, parts) => surIle(b, 1, b => {
    //: L'île de Zéphyr : deux moulins et des colonnes d'air. On saute dans les anneaux et on s'envole d'une île à l'autre.
    const moulin = (x, z, s, nom) => {
      b.group({ p: [x, 0, z], s }, b => {
        b.add(K.cyl(1.5, 2.3, 6.4, 8), { p: [0, 3.2, 0], c: 0xe9e4d6, c2: 0xffffff });
        b.add(K.cyl(2.45, 2.6, 0.7, 8), { p: [0, 0.35, 0], c: PAL.stone });
        b.add(K.cyl(1.95, 1.75, 0.35, 8), { p: [0, 6.5, 0], c: PAL.wood });
        b.add(K.cone(2, 2.4, 8), { p: [0, 7.9, 0], c: EL.vent.dark, c2: EL.vent.main });
        b.add(K.box(1.1, 1.9, 0.3, 0.9, 1), { p: [0, 1, -2.15], c: PAL.woodD });
        for (const a of [2.4, -2.4, PI]) b.add(K.box(0.6, 0.8, 0.2), { p: pol(1.95, a, 4), r: [0, a, 0], c: 0xffe08a, ch: 'g' });
        b.add(K.cyl(0.2, 0.2, 1.4, 6), { p: [0, 6.1, -1.9], r: [PI / 2, 0, 0], c: PAL.iron });
      });
      const w = K.make(106);
      // les ailes, droites autour de leur axe ; la part les oriente (rotation y fixe) et les fait tourner (z)
      const C = pol(LOIN, ang(1)), a = ang(1), H = [C[0] + x * Math.cos(a) + (z - 2.65 * s) * Math.sin(a), 6.1 * s, C[2] - x * Math.sin(a) + (z - 2.65 * s) * Math.cos(a)];
      w.group({ p: H, s }, w => {
        w.add(K.oct(0.45), { p: [0, 0, -0.1], c: OR, ch: 's' });
        for (let k = 0; k < 4; k++) w.group({ r: [0, 0, (k * PI) / 2 + 0.4] }, w => {
          w.add(K.box(0.16, 4.3, 0.14), { p: [0, 2.2, 0], c: PAL.woodD });
          w.add(K.box(1.15, 3.2, 0.06), { p: [0.62, 2.6, 0], c: k % 2 ? 0xffffff : EL.vent.main });
          for (const y of [1.2, 2.6, 4]) w.add(K.box(1.3, 0.1, 0.12), { p: [0.55, y, 0], c: PAL.wood });
        });
      });
      parts.push({ name: nom, b: w, pivot: H, anim: [{ k: 'rot', axis: 'y', amp: 0, base: a }, { k: 'rot', axis: 'z', spin: true, sp: s > 1 ? 0.9 : 1.4 }] });
    };
    moulin(-5.2, 4.6, 1.15, 'ailesA');
    moulin(6, 6.4, 0.85, 'ailesB');
    // les anneaux d'air
    const an = K.make(107);
    an.group({ p: pol(LOIN, ang(1)), r: [0, ang(1), 0] }, an => {
      for (const [x, z] of [[-9, -3.4], [8.6, -3.8]]) for (let k = 0; k < 5; k++) an.add(K.torus(1.25 - k * 0.1, 0.1, 5, 18), { p: [x, 0.8 + k * 1.5, z], r: [PI / 2 + 0.12 * Math.sin(k), 0, 0], c: k % 2 ? EL.vent.main : 0xffffff, ch: 'g', jit: 0 });
    });
    parts.push({ name: 'souffles', b: an, anim: [{ k: 'pos', axis: 'y', amp: 0.5, sp: 2 }] });
    for (const [x, z] of [[-9, -3.4], [8.6, -3.8]]) b.add(K.cyl(1.5, 1.7, 0.3, 12), { p: [x, 0.15, z], c: OR, ch: 's' }).add(K.cyl(1.2, 1.2, 0.1, 12), { p: [x, 0.33, z], c: EL.vent.main });
    // le perchoir du tireur : des dalles qui montent dans les airs
    for (let k = 0; k < 6; k++) b.add(K.rock(1, 120 + k, 1, 0.14), { p: [1.8 + 1.9 * Math.sin(k * 0.95), 0.5 + k * 0.85, 0.6 + 1.9 * Math.cos(k * 0.95)], s: [1, 0.3, 1], c: 0xb9cfc8, c2: 0xffffff });
    b.add(K.rock(1, 131, 1, 0.12), { p: [0.6, 5.2, 0.5], s: [2.3, 0.6, 2.3], c: 0x9fb4bd, c2: 0xffffff });
    for (const [x, z, h] of [[-3.6, -8, 1.2], [3.8, -7.6, 1.2], [-7.4, -7, 1], [9.6, 1.4, 1.3]]) b.add(K.box(2.4, h, 0.8, 0.94, 0.8), { p: [x, h / 2, z], r: [0, x * 0.06, 0], c: 0xb9cfc8, c2: 0xffffff });
    for (const [x, z] of [[-1.4, -10], [11, -1], [-11, 2]]) SH.banner(b, { p: [x, 0, z], h: 3.4, w: 0.9, l: 1.5, c: EL.vent.dark });
  })]);

  // un point d'une île (son repère) dans le repère de la map : pour les parts qui bougent
  const monde = (i, x, y, z) => {
    const a = ang(i), C = pol(LOIN, a);
    return [C[0] + x * Math.cos(a) + z * Math.sin(a), y, C[2] - x * Math.sin(a) + z * Math.cos(a)];
  };
  // une part posée sur une île : dessinée droite autour de son pivot, tournée comme l'île par sa première anim
  const surPart = (parts, nom, i, x, y, z, f, anim = []) => {
    const p = K.make(200 + parts.length), H = monde(i, x, y, z);
    p.group({ p: H }, f);
    parts.push({ name: nom, b: p, pivot: H, anim: [{ k: 'rot', axis: 'y', amp: 0, base: ang(i) }, ...anim] });
  };
  T.push(['île de l’eau', (b, parts) => surIle(b, 2, b => {
    //: L'île d'Ondine : un lagon, un coquillage géant et sa perle. Quand son heure sonne, le requin saute par-dessus le quai.
    // le lagon et ses cascades
    b.add(peau([[4, 0.13, 0.05], [7, 0.12, 0.14], [7.3, 0.02, 0.14]], 20, 82, true), { c: 0x2fc4d8, c2: 0x6fe3e6, ch: 's', jit: 0.06, p: [0.5, 0, 0.6] });
    b.add(peau([[2, 0.17, 0.05], [4.2, 0.16, 0.12]], 16, 83, true), { c: 0x1f8fc4, ch: 's', jit: 0.06, p: [0.5, 0, 0.6] });
    for (const [a, l] of [[1.9, 2.6], [-2.1, 2], [0.5, 2.3]]) b.group({ r: [0, a, 0] }, b => {
      b.add(K.box(l, 0.12, 7), { p: [0, 0.09, 9.6], c: 0x4fd3e0, jit: 0.02 });
      for (let k = 0; k < 4; k++) b.add(K.box(l * 0.24, 11 + 3 * (k % 2), 0.3, 1, 1), { p: [(k - 1.5) * l * 0.25, -5.4 - 1.5 * (k % 2), 13.3 + 0.12 * (k % 3)], c: k % 2 ? 0xe8fbff : 0x8fe0f0, c2: 0x5fd0e4 });
      for (let k = 0; k < 4; k++) b.add(K.ico(0.6 + 0.2 * (k % 2), 0), { p: [(k - 1.5) * l * 0.3, -11.6 - (k % 2), 13.4], c: 0xffffff });
    });
    // le coquillage : deux valves en éventail, la perle au milieu
    b.group({ p: [0.5, 0, 6.2], s: 1.25 }, b => {
      for (let k = 0; k < 9; k++) {
        const a = (k - 4) * 0.27, h = 5.2 - Math.abs(k - 4) * 0.35;
        b.add(K.tube(K.curve([[0, 0.5, 0.9], [Math.sin(a) * h * 0.5, 0.5 + Math.cos(a) * h * 0.52, 2], [Math.sin(a) * h, 0.4 + Math.cos(a) * h, 1.1]], 7), [0.18, 0.34, 0.48, 0.6, 0.68, 0.72, 0.66, 0.3], 6), { c: k % 2 ? 0xffb3a6 : 0xffd9cc, c2: 0xffffff, jit: 0.03 });
        b.add(K.tube(K.curve([[0, 0.3, 0.8], [Math.sin(a) * h * 0.45, 0.25, 0.8 - Math.cos(a) * h * 0.45], [Math.sin(a) * h * 0.8, 0.75, 0.9 - Math.cos(a) * h * 0.8]], 6), [0.16, 0.3, 0.42, 0.5, 0.56, 0.5, 0.2], 6), { c: k % 2 ? 0xff9f92 : 0xffc7ba, jit: 0.03 });
      }
      b.add(K.sph(0.95, 14, 10), { p: [0, 1.6, -0.4], c: 0xfff4f8, c2: 0xffffff, ch: 's', flat: false, jit: 0 });
    });
    // les coraux : les murets de l'île
    const corail = (x, z, s, c, g) => {
      const h = K.rng(g);
      b.group({ p: [x, 0, z], s }, b => {
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * TAU, l = 1.1 + h(), d = 0.5 + h() * 0.5;
          b.add(K.tube(K.curve([[0, 0, 0], [Math.sin(a) * d * 0.5, l * 0.5, Math.cos(a) * d * 0.5], [Math.sin(a) * d, l, Math.cos(a) * d], [Math.sin(a + 0.5) * d * 1.3, l * 1.35, Math.cos(a + 0.5) * d * 1.3]], 5), [0.24, 0.22, 0.2, 0.17, 0.15, 0.13], 5), { c, c2: mix(c, 0xffffff, 0.45) });
        }
        b.add(K.rock(0.7, g, 1), { s: [1.3, 0.5, 1], c: PAL.stone });
      });
    };
    corail(-7.4, -5.2, 1.3, 0xff5f7a, 1);
    corail(6.8, -6.8, 1.2, 0xff9a3d, 2);
    corail(-10, 2.4, 1.2, 0xb06ae0, 3);
    corail(10.2, 1.4, 1.3, 0xff5f9a, 4);
    corail(-4, -9, 0.9, 0xffc23d, 5);
    poser(b, 'nat.palmier', {}, { p: [-7.6, 0, 6.6], s: 1.15, r: [0, 2.4, 0] });
    poser(b, 'nat.palmier', {}, { p: [9, 0, 5.4], s: 0.95, r: [0, 0.4, 0] });
    poser(b, 'nat.palmier', {}, { p: [-9.6, 0, 5], s: 0.8, r: [0, 3.6, 0] });
    // le requin du dessinateur attend dans le lagon
    surPart(parts, 'requin', 2, 0.5, 0, -1.2, p => poser(p, 'requin.eau', { el: 'eau' }, { p: [0, -1.5, 0], r: [0, PI, 0], s: 1.7 }), [{ k: 'pos', axis: 'y', amp: 0.18, sp: 1.6 }]);
  })]);

  T.push(['île du bois', (b, parts) => surIle(b, 3, b => {
    //: L'île de Sylve : l'arbre-monde. On entre dans le tronc, on grimpe par les champignons, et on domine la moitié de la map.
    const E = 0x7a5636, EC = 0x9c7347;
    // le tronc creux : des côtes d'écorce, une ouverture vers le cadran
    for (let k = 0; k < 13; k++) {
      const a = PI + ((k + 1.2) / 14.4) * TAU, tw = 0.5;
      b.add(K.tube(K.curve([pol(7.4, a, -0.3), pol(4.4, a + 0.08, 1.2), pol(3.1, a + 0.25, 4.5), pol(2.7, a + tw, 8.5), pol(3.5, a + tw + 0.2, 11.5)].map(p => [p[0], p[1], p[2] + 3]), 9), [0.35, 0.6, 0.85, 0.95, 0.95, 0.92, 0.9, 0.85, 0.8, 0.7], 6), { c: k % 2 ? E : EC, c2: k % 3 ? EC : E, jit: 0.1 });
    }
    b.add(K.torus(1.9, 0.42, 6, 14, PI), { p: [0, 1.6, -0.5], c: PAL.woodL });
    b.add(K.cyl(3.4, 2.8, 0.5, 14), { p: [0, 7.4, 3], c: PAL.plank });
    // la terrasse, à mi-hauteur
    b.add(K.cyl(5, 4.7, 0.35, 16), { p: [0, 7.7, 3], c: PAL.woodL, c2: PAL.plank });
    for (let k = 0; k < 16; k++) {
      const [x, , z] = pol(4.8, (k / 16) * TAU);
      if (k !== 3) b.add(K.cyl(0.09, 0.09, 1.1, 5), { p: [x, 8.4, 3 + z], c: PAL.woodD });
    }
    b.add(K.torus(4.8, 0.09, 5, 24), { p: [0, 8.95, 3], r: [PI / 2, 0, 0], c: PAL.wood });
    // les champignons en escalier
    for (let k = 0; k < 9; k++) {
      const a = 2.6 - k * 0.42, [x, , z] = pol(5.3 - k * 0.03, a), y = 0.8 + k * 0.85;
      b.group({ p: [x, y, z + 3] }, b => {
        b.add(K.sph(1.05, 10, 4, { t1: PI / 2 }), { p: [0, -0.12, 0], s: [1, 0.4, 1], c: k % 2 ? 0xe2513f : 0xffa23d, jit: 0.04 });
        b.add(K.cyl(1.02, 0.5, 0.3, 10), { p: [0, -0.26, 0], c: 0xfff0d8 });
        b.add(K.cyl(0.2, 0.3, 1.6, 6), { p: [-x * 0.13, -0.9, -z * 0.13], r: [0, 0, 0], c: 0xf3e6c8 });
        for (let j = 0; j < 4; j++) b.add(K.cyl(0.13, 0.13, 0.05, 6), { p: pol(0.6, j * 1.6 + k, 0.24), c: 0xffffff });
      });
    }
    // la ramure
    const R = K.rng(8);
    [[0, 15.4, 3, 4.6], [-5.2, 13.4, 1.4, 3.3], [5, 13.8, 1.6, 3.4], [-3, 13.6, 7.4, 3.3], [3.8, 13.4, 7, 3.2], [0.4, 13.2, -1.6, 3], [-0.4, 18.6, 3.4, 3], [-7.4, 11.6, 5, 2], [7.6, 11.8, 5, 2.1]].forEach(([x, y, z, r], k) => b.add(K.rock(r, 90 + k, 2, 0.16), { p: [x, y, z], s: [1, 0.72, 1], c: k % 2 ? 0x3f9a45 : 0x57b04a, c2: k % 2 ? 0x8fd65f : 0xb4e56a, jit: 0.12 }));
    for (let k = 0; k < 12; k++) {
      const a = R() * TAU, d = 3 + R() * 4.6, y = 8.2 + R() * 2;
      b.add(K.cyl(0.025, 0.025, 3.4, 3), { p: pol(d, a, y + 1.9).map((q, i) => q + (i === 2 ? 3 : 0)), c: PAL.leafD });
      b.add(K.oct(0.27), { p: pol(d, a, y).map((q, i) => q + (i === 2 ? 3 : 0)), s: [1, 1.4, 1], c: k % 2 ? 0xffe27a : EL.bois.glow, ch: 'g' });
    }
    // souches, fougères, rondins : de quoi se cacher
    for (const [x, z, r] of [[-7, -5.6, 1.1], [6.6, -6.4, 1.2], [-3.2, -8.2, 0.8], [9.8, 0.6, 1]]) b.add(K.cyl(r * 0.9, r * 1.15, 1.25, 9), { p: [x, 0.62, z], c: E, c2: EC }).add(K.cyl(r * 0.8, r * 0.8, 0.06, 9), { p: [x, 1.27, z], c: PAL.woodL });
    b.add(K.cyl(0.65, 0.7, 4.4, 9), { p: [-9.6, 0.62, -0.6], r: [PI / 2, 0.4, 0], c: E, c2: EC });
    for (const [x, z, s] of [[-8.6, -3.4, 1.4], [8, -4.4, 1.5], [3.4, -8.8, 1.2], [-10.4, 4, 1.4], [10.4, 4.4, 1.3]]) poser(b, 'nat.buisson1', {}, { p: [x, 0, z], s, r: [0, x, 0] });
    for (let k = 0; k < 14; k++) poser(b, 'nat.fleur' + (1 + (k % 3)), {}, { p: pol(8.6 + R() * 2.8, k * 0.45 + 0.3), s: 1.5 });
  })]);

  T.push(['île de la terre', (b, parts) => surIle(b, 4, b => {
    //: L'île de Roc : un colosse de pierre à moitié enterré. Sa main ouverte sert de plateforme ; à son heure, il se redresse et la lève.
    const P1 = 0xb98a5c, P2 = 0xe0b684, P3 = 0x8a5f3c, MO = 0x7fae4a;
    const pierre = (q, r, g, p, s, o = {}) => q.add(K.rock(r, g, 1, 0.13), Object.assign({ p, s, c: P1, c2: P2, jit: 0.1 }, o));
    // le trou d'où il sort, et la terre soulevée
    for (let k = 0; k < 13; k++) b.add(K.rock(1, 300 + k, 1, 0.3), { p: pol(5.9, (k / 13) * TAU).map((q, i) => q + (i === 2 ? 4 : 0)), s: [1.3, 0.75 + 0.5 * (k % 2), 1.1], c: P3, c2: P1 });
    b.add(K.cyl(5.2, 5.2, 0.12, 16), { p: [0, 0.05, 4], c: 0x5c3a24 });
    surPart(parts, 'colosse', 4, 0, 0, 4, q => {
      pierre(q, 3.6, 310, [0, 1.2, 0.3], [1.15, 0.95, 0.85]);
      pierre(q, 1.9, 311, [-3.7, 3, 0], [1.1, 0.9, 1]);
      pierre(q, 1.9, 312, [3.7, 3, 0], [1.1, 0.9, 1]);
      for (const x of [-3.7, 3.7]) q.add(K.rock(1.5, 313, 1, 0.2), { p: [x, 4.3, 0.1], s: [1.2, 0.4, 1.1], c: MO, c2: 0xa6d060 });
      // la tête : front, mâchoire, nez, sourcils, yeux d'ambre
      q.add(K.box(3.4, 3.2, 3, 0.86, 0.86), { p: [0, 5.8, -0.5], c: P1, c2: P2, jit: 0.1 });
      q.add(K.box(3.9, 1, 3.3, 0.9, 0.9), { p: [0, 7.2, -0.6], c: P3, c2: P1, jit: 0.1 });
      q.add(K.box(3, 1.2, 2.7, 1.1, 1.1), { p: [0, 4.3, -0.85], c: P2, jit: 0.1 });
      q.add(K.box(0.9, 1.5, 0.9, 0.6, 0.5), { p: [0, 5.6, -2.05], c: P2 });
      q.add(K.box(1.9, 0.18, 0.2), { p: [0, 4.75, -2.25], c: 0x3c2618 });
      for (const x of [-1, 1]) {
        q.add(K.box(0.95, 0.5, 0.3), { p: [x * 0.98, 6.1, -1.86], c: 0x3c2618 });
        q.add(K.box(0.6, 0.32, 0.3), { p: [x * 0.98, 6.1, -1.96], c: 0xffc24a, ch: 'g' });
        q.add(K.box(1.3, 0.42, 0.7), { p: [x * 1, 6.62, -1.95], r: [0, 0, x * 0.16], c: P3 });
        q.add(K.box(0.6, 1.3, 1), { p: [x * 1.85, 5.7, -0.3], c: P3 });
      }
      q.add(K.rock(1.7, 320, 1, 0.2), { p: [0, 7.8, -0.4], s: [1.15, 0.35, 1], c: MO, c2: 0xa6d060 });
      poser(q, 'nat.arbre3', {}, { p: [0.4, 8.1, 0], s: 0.55 });
      SH.crystal(q, { p: [-1.1, 7.9, -0.6], s: 1.7 });
      SH.crystal(q, { p: [-3.8, 4.5, 0.2], s: 2.2, r: [0, 0, 0.3] });
    });
    // le bras droit : la main ouverte, une plateforme pour deux
    surPart(parts, 'main', 4, 4.4, 2.6, 3.6, q => {
      pierre(q, 1.25, 330, [1, -0.4, -1.6], [1, 1, 1.5]);
      pierre(q, 1.4, 331, [1.8, -0.8, -4.2], [0.95, 0.9, 1.5]);
      q.add(K.box(3.5, 0.9, 3.4, 0.95, 0.95), { p: [2, -0.75, -7.3], c: P1, c2: P2, jit: 0.1 });
      for (let k = 0; k < 4; k++) {
        const x = 0.65 + k * 0.92;
        q.add(K.box(0.78, 0.75, 1.5, 0.92, 0.92), { p: [x, -0.65, -9.5], r: [0.18, 0, 0], c: P2, jit: 0.1 });
        q.add(K.box(0.7, 0.68, 1.1, 0.85, 0.85), { p: [x, -0.15, -10.6], r: [0.65, 0, 0], c: P1, jit: 0.1 });
      }
      q.add(K.box(0.85, 0.8, 1.7, 0.85, 0.85), { p: [-0.2, -0.45, -7.5], r: [0.25, 0.5, 0], c: P2 });
    });
    // le bras gauche, posé sur l'île : un grand muret
    pierre(b, 1.4, 340, [-5.4, 1.6, 2], [1, 1.1, 1.3]);
    pierre(b, 1.35, 341, [-7, 0.9, -0.9], [1, 0.9, 1.5]);
    b.add(K.box(2.7, 1.7, 2.4, 0.85, 0.85), { p: [-7.6, 0.75, -4], c: P1, c2: P2, jit: 0.1 });
    for (let k = 0; k < 4; k++) b.add(K.box(0.6, 0.8, 1.5, 0.85, 0.85), { p: [-8.6 + k * 0.68, 0.35, -5.7], r: [0.2, 0, 0], c: P2 });
    // pierres levées et cristaux d'ambre
    for (const [x, z, h, a] of [[-3, -8.4, 1.7, 0.2], [3.4, -9, 1.5, -0.3], [-10.8, 1.6, 2.4, 0.9], [9.8, 2.6, 2.6, -0.5], [10.6, -1.6, 1.8, 1]]) b.add(K.box(1.5, h, 0.8, 0.75, 0.8), { p: [x, h / 2, z], r: [0, a, 0.05], c: P3, c2: P2, jit: 0.1 });
    for (const [x, z, s] of [[-9.4, 4.8, 3], [9, 6, 3.4], [-1.2, -9.6, 1.6], [7.6, -7.4, 1.8]]) SH.crystal(b, { p: [x, 0, z], s });
  })]);

  T.push(['île de l’élec', (b, parts) => surIle(b, 5, b => {
    //: L'île de Volt : une tour à éclairs et trois bobines. À son heure, la foudre saute d'une bobine à l'autre : passer au bon moment, ou griller.
    const CU = 0xd9803a, CUL = 0xf4b06a, AC = 0x59647c, ACL = 0x9aa8c4;
    // les plaques de métal du sol
    for (const [x, z, a] of [[0, -7, 0], [-5, -5, 0.5], [5, -5, -0.5], [-8, 1, 1.1], [8, 1, -1.1], [0, 9.6, 0]]) b.add(K.box(3.4, 0.14, 3, 0.95, 0.95), { p: [x, 0.06, z], r: [0, a, 0], c: AC, c2: ACL, ch: 's' }).add(K.box(0.3, 0.05, 2.6), { p: [x, 0.16, z], r: [0, a, 0], c: EL.elec.main, ch: 'g' });
    // la grande tour
    b.group({ p: [0, 0, 4] }, b => {
      b.add(K.cyl(3.6, 4.2, 0.9, 8), { p: [0, 0.45, 0], c: AC, c2: ACL });
      for (let k = 0; k < 4; k++) {
        const a = PI / 4 + (k * PI) / 2;
        b.add(K.tube([pol(3.1, a, 0.8), pol(1.7, a, 6), pol(1.15, a, 11.4)], 0.24, 5), { c: PAL.iron, c2: ACL, ch: 's' });
        for (const [y0, y1, r0, r1] of [[1.2, 4.2, 3, 2.15], [4.2, 7.2, 2.15, 1.55], [7.2, 10, 1.55, 1.27]]) {
          b.add(K.tube([pol(r0, a, y0), pol(r1, a + PI / 2, y1)], 0.09, 4), { c: ACL, ch: 's' });
          b.add(K.tube([pol(r0, a + PI / 2, y0), pol(r1, a, y1)], 0.09, 4), { c: ACL, ch: 's' });
        }
      }
      b.add(K.cyl(0.85, 0.95, 10, 10), { p: [0, 5.8, 0], c: 0x2f3850 });
      for (let k = 0; k < 13; k++) b.add(K.torus(1.02, 0.17, 5, 14), { p: [0, 1.7 + k * 0.66, 0], r: [PI / 2, 0, 0], c: CU, c2: CUL, ch: 's' });
      b.add(K.cyl(1.7, 1.3, 0.5, 12), { p: [0, 11.6, 0], c: AC, c2: ACL, ch: 's' });
      b.add(K.torus(1.9, 0.62, 8, 20), { p: [0, 12.6, 0], r: [PI / 2, 0, 0], c: CU, c2: CUL, ch: 's' });
      b.add(K.sph(1.25, 14, 9), { p: [0, 13.4, 0], c: 0xffe98a, c2: 0xffffff, ch: 'g', flat: false, jit: 0 });
      b.add(K.cone(0.22, 2.4, 6), { p: [0, 15.6, 0], c: OR, ch: 's' });
    });
    // les trois bobines
    for (const [x, z] of [[-8.2, -3.4], [8.2, -3.4], [0, -8.2]]) b.group({ p: [x, 0, z] }, b => {
      b.add(K.cyl(1, 1.25, 0.5, 8), { p: [0, 0.25, 0], c: AC, c2: ACL });
      b.add(K.cyl(0.35, 0.4, 3.2, 8), { p: [0, 2, 0], c: 0x2f3850 });
      for (let k = 0; k < 6; k++) b.add(K.torus(0.46, 0.12, 5, 10), { p: [0, 0.8 + k * 0.4, 0], r: [PI / 2, 0, 0], c: CU, c2: CUL, ch: 's' });
      b.add(K.torus(0.62, 0.2, 6, 14), { p: [0, 3.5, 0], r: [PI / 2, 0, 0], c: CUL, ch: 's' });
      b.add(K.sph(0.42, 10, 6), { p: [0, 3.85, 0], c: 0xfff3b0, ch: 'g', flat: false, jit: 0 });
    });
    // les arcs : trois parts, que les scènes font clignoter
    const H = K.rng(9), S = [0, 13.4, 4], G = [-8.2, 3.9, -3.4], D = [8.2, 3.9, -3.4];
    [[S, G], [S, D], [G, [0, 3.9, -8.2], D]].forEach((L, n) => {
      surPart(parts, 'arc' + n, 5, 0, 0, 0, q => {
        for (let j = 0; j + 1 < L.length; j++) {
          const P = Array.from({ length: 10 }, (_, k) => L[j].map((v, i) => v + (L[j + 1][i] - v) * (k / 9) + (k % 9 ? (H() - 0.5) * 1.5 : 0)));
          q.add(K.tube(P, 0.13, 4), { c: 0xfff6b8, ch: 'g', jit: 0 });
          for (const k of [3, 6]) q.add(K.tube([1, 2, 3].map(m => P[k].map((v, i) => v + (m - 1) * ((H() - 0.5) * 1.6 - (i === 1 ? 0.8 : 0)))), [0.09, 0.06, 0], 4), { c: 0xffe23d, ch: 'g', jit: 0 });
        }
      });
    });
    // tôles et caisses : les abris
    for (const [x, z, a] of [[-4.4, -8, 0.3], [4.6, -7.8, -0.3], [-10, 2.6, 1.2], [10.2, 2.4, -1.1]]) b.add(K.box(2.3, 1.3, 0.35, 0.95, 1), { p: [x, 0.65, z], r: [0, a, 0], c: AC, c2: ACL, ch: 's' }).add(K.box(2.35, 0.2, 0.45), { p: [x, 1.05, z], r: [0, a, 0], c: EL.elec.main });
    for (const [x, z] of [[-7, 7.6], [6.8, 8], [9.6, 6]]) poser(b, 'set.caisses', {}, { p: [x, 0, z], s: 1.1, r: [0, x, 0] });
    for (const [x, z, s] of [[-11, -1.4, 2], [11, -1.2, 2], [3.4, 10.8, 1.8]]) SH.bolt(b, { p: [x, 0, z], s });
  })]);

  const CHAMPIONS = ['braise', 'zephyr', 'ondine', 'sylve', 'roc', 'volt'],
    ARMES = ['vm.lance', 'vm.sniper', 'vm.assaut', 'vm.fusil', 'vm.pompe', 'vm.masse'];
  T.push(['les champions', (b, parts) => {
    //: Tes six champions prennent place, chacun sur le quai de son île. Trois pour le Soleil, trois pour la Lune, une île sur deux.
    CHAMPIONS.forEach((h, i) => surPart(parts, h, i, 0, 0.3, -11.6, q => poser(q, 'hero.' + h, { el: ILES[i] }, { s: 1.25 }), [{ k: 'pos', axis: 'y', amp: 0.05, sp: 2 + i * 0.13 }]));
  }]);

  T.push(['les armes', (b, parts) => {
    //: Une arme de ton arsenal attend sur chaque île. Celui qui tient l'île tient son arme.
    ARMES.forEach((a, i) => {
      surIle(b, i, b => {
        b.add(K.cyl(0.62, 0.8, 0.75, 8), { p: [2.2, 0.37, -10.4], c: PAL.stoneL, c2: IVOIRE });
        b.add(K.cyl(0.7, 0.62, 0.16, 8), { p: [2.2, 0.82, -10.4], c: OR, ch: 's' });
        b.add(K.cyl(0.5, 0.5, 0.06, 8), { p: [2.2, 0.92, -10.4], c: EL[ILES[i]].light, ch: 'g' });
      });
      const q = K.make(260 + i), H = monde(i, 2.2, 1.75, -10.4);
      q.group({ p: H, r: [0.25, 0, 0], s: 2 }, q => poser(q, a, { el: ILES[i] }, {}));
      parts.push({ name: 'arme' + i, b: q, pivot: H, anim: [{ k: 'rot', axis: 'y', spin: true, sp: 1.1 }, { k: 'pos', axis: 'y', amp: 0.12, sp: 2.2 }] });
    });
  }]);

  T.push(['le ciel', (b, parts) => {
    //: Des nuages passent dessous et des éclats de cadran flottent tout autour : on doit sentir le vide.
    const n = K.make(280), R = K.rng(44);
    [[34, 58, 0.4], [-52, 30, 0.9], [-30, -62, 2.2], [60, -34, 2.8], [4, 4, 0]].forEach(([x, z, r], k) => poser(n, k % 2 ? 'nat.nuage2' : 'nat.nuage1', {}, { p: [x, -30 - (k % 3) * 5, z], r: [0, r, 0], s: 1.5 }));
    parts.push({ name: 'nuages', b: n, pivot: [0, -30, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.02 }] });
    for (let k = 0; k < 12; k++) {
      const p = pol(24 + R() * 5, k * 0.52 + 0.28, -5 - R() * 8);
      b.add(K.rock(0.7 + R() * 0.9, 400 + k, 0, 0.3), { p, c: PAL.stoneD, c2: PAL.stoneL });
      if (k % 3 === 0) b.add(K.box(2.6, 0.5, 1.8), { p: pol(25.5, k * 0.52 + 0.45, -1.5 - k * 0.4), r: [0.4, k, 0.5], c: IVOIRE, c2: OR });
    }
  }]);

  // LES MOUVEMENTS (le Direct les joue ; le mini-jeu a les siens)
  const doux = x => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x)),
    bosse = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(((t - a) / d) * PI));
  //: L'heure tourne : les ponts changent d'îles, chaque île se réveille à son tour, puis le temps se rembobine d'un coup.
  SCENES.push({
    nom: "L'heure tourne",
    duree: 28,
    pose: t => {
      const g = (PI / 3) * (doux((t - 3) / 3) + doux((t - 10) / 3) + doux((t - 17) / 3) - 3 * doux((t - 24) / 3)),
        saut = bosse(t, 11, 2.6),
        [x0, , z0] = monde(2, 0, 0, 0),
        [x1, , z1] = monde(2, 0, 0, -9),
        u = Math.max(0, Math.min(1, (t - 11) / 2.6)) * 2 * PI,
        leve = doux((t - 14) / 2) - doux((t - 21) / 2),
        fl = k => (t > 18 && t < 25 && Math.sin(t * (9 + k * 2.3) + k) > -0.2 ? [1, 1, 1] : [0, 0, 0]),
        P = {
          grande: { r: [0, g, 0] },
          petite: { r: [0, g + PI / 3, 0] },
          sablier: { r: [doux((t - 24) / 3) * 0, 0, 0] },
          requin: { p: [((x1 - x0) * (1 - Math.cos(u))) / 2, 9 * saut, ((z1 - z0) * (1 - Math.cos(u))) / 2], r: [0, 0, 0.5 * Math.sin(u)] },
          colosse: { p: [0, 1.6 * leve, 0] },
          main: { p: [0, 4.2 * leve, 0] },
          fumee: { s: [1 + bosse(t, 3, 5), 1 + 1.4 * bosse(t, 3, 5), 1 + bosse(t, 3, 5)] }
        };
      for (const k of [0, 1, 2]) P['arc' + k] = { s: fl(k) };
      return P;
    }
  });

  // ICI LA SUITE
  // ctx.jeu : la map seule, pour le mini-jeu (les champions et les armes sont posés par les règles)
  const DECOR = ['les champions', 'les armes'];
  MODELS['map.horloge'] = (ctx = {}) => {
    const b = K.make(1225),
      parts = [{ name: 'body', b }],
      morceaux = [];
    if (!MODELS['hero.roc'] || !MODELS['vm.sniper'] || !MODELS['nat.pin1']) throw new Error('la map a besoin des autres modèles');
    for (const [nom, f] of T) {
      if (ctx.jeu && DECOR.includes(nom)) continue;
      morceaux.push([nom, b.items.length]);
      f(b, parts);
    }
    return { parts, morceaux, scenes: SCENES.length && !ctx.jeu ? SCENES : undefined, nom: "L'Horloge des Six" };
  };
  MODELS['map.horloge'].nom = "L'Horloge des Six";
  MODELS['map.horloge'].categorie = 'Décors et nature';
  MODELS['map.horloge'].studio = {"id":"SHORLG","nom":"L'Horloge des Six","etape":5,"qui":"claude","sert":"Une map pour un futur mini-jeu. Demande du 25/12 : « une map pour un jeu, qui laisse libre cours à son imagination, d’une taille cohérente, il a le droit d’utiliser tout l’écosystème », puis les règles et une partie à regarder.","taille":145,"element":"","budget":0,"jeu":"lobby","notes":{"commande":"Demandée à la voix le 25/12, carte blanche, construite en direct. Aucun budget de triangles n’a été choisi.","concept":"Étape sautée : pas de croquis. L’idée retenue : remonter le temps. Une horloge géante dans le ciel, six îles d’éléments autour. Les aiguilles sont des ponts qui changent d’îles toutes les minutes.","modele":"Construite île par île dans le Direct, en code, sans Blender : 92 279 triangles. Posée ici d’un bloc : ses pièces se changent dans le code.","animation":"Ce qui bouge sur la map : les aiguilles, le sablier, les rouages, les ailes des moulins, le requin, les éclairs.","jeu":"Une vraie partie enregistrée, jouée par six robots avec les règles du mini-jeu : trois contre trois, 3 min 51, Lune gagne 3 réparations à 2. Les champions sont dessinés deux fois plus grands. Pas encore validée. Pas dans le jeu, et pas de version à jouer au doigt, à ta demande."},"modif":1798204000000,"faitpar":{"jeu":{"t":1798204000000,"ok":0}},"modele":{"v":1,"pieces":[{"id":"p1","nom":"L'Horloge des Six","f":"modele","k":"map.horloge","p":[0,0,0],"r":[0,0,0],"s":[1,1,1],"c":"#cccccc","mat":"pierre","niv":1}],"groupes":[],"parties":[]}};
  MODELS['map.horloge'].origine = { de: 'claude' };
}
