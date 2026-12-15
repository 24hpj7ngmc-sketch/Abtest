// [lobby/gardien-modeles.js] (lot C, V22.25) LE GARDIEN DES NUAGES, un modèle à part, facile à remplacer (par celui du dessinateur : même nom, mêmes pièces).
// Un colosse de nuages blancs, un masque de pierre grise aux yeux dorés, un grand anneau d'or derrière la tête, deux bras de nuage, le poing droit d'orage.
// L'origine : sous le milieu du torse ; le devant vers +Z ; ≈ 46 m de haut, affiché × LC_T.taille. Les pièces : 'body', 'tete', 'brasG', 'brasD' (le poing d'orage).
// ctx.fendu : le masque fendu (phase 3).
MODELS['lc.gardien'] = ctx => {
  const PI = Math.PI,
    B = 0xc9d2de, // (un blanc un peu gris : au soleil, le blanc pur éblouit)
    B2 = 0xe4e9f0,
    GR = 0x8a9099,
    GR2 = 0xa9aeb5,
    OR = 0xe8b83a,
    OR2 = 0xf5d36a,
    ORAGE = 0x4a5466,
    ORAGE2 = 0x6a7486,
    fendu = !!(ctx && ctx.fendu),
    b = K.make(8101),
    parts = [{ name: 'body', b }],
    // un nuage : des boules serrées autour d'un point
    nuage = (m, x, y, z, r, n, seed, c, c2) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed,
          q = Math.sqrt((i + 0.5) / n),
          ry = (((i * 37 + seed * 11) % 10) / 10 - 0.5) * r * 0.9;
        m.add(K.sph(r * (0.5 + 0.35 * (1 - q)), 9, 7), {
          p: [x + Math.cos(a) * q * r * 0.9, y + ry, z + Math.sin(a) * q * r * 0.9],
          c: c || B,
          c2: c2 || B2,
          ch: 's',
          jit: 0.04
        });
      }
    };
  // le torse : une colonne de nuages qui s'élargit vers les épaules, sa base se perd dans la mer de nuages
  nuage(b, 0, 0, 0, 9, 14, 1);
  nuage(b, 0, 8, 0, 10, 16, 2);
  nuage(b, 0, 16, 0, 11, 18, 3);
  nuage(b, 0, 23, -1, 9, 12, 4);
  for (const s of [-1, 1]) nuage(b, s * 12, 23, 0, 5.5, 8, 5 + s);
  // la tête : le masque, les yeux d'or, l'anneau
  const t = K.make(8102);
  nuage(t, 0, 31, -3, 6.5, 9, 7);
  t.add(K.sph(5.4, 14, 11), { p: [0, 32, 1.2], s: [1, 1.22, 0.62], c: GR, c2: GR2, jit: 0.03 });
  t.add(K.box(8.6, 1.1, 2.0), { p: [0, 34.2, 4.1], c: GR, c2: GR2, jit: 0.02 }); // le front
  t.add(K.box(1.4, 3.6, 1.8), { p: [0, 31.6, 4.6], c: GR2, c2: GR, jit: 0.02 }); // le nez
  t.add(K.box(4.4, 0.5, 0.8), { p: [0, 28.6, 4.3], c: 0x2a2e36, ch: 's', jit: 0 }); // la bouche, une fente
  for (const x of [-2.2, 2.2]) {
    t.add(K.box(2.4, 1.0, 0.6), { p: [x, 32.9, 4.25], c: 0x2a2e36, ch: 's', jit: 0 });
    t.add(K.sph(0.75, 10, 8), { p: [x, 32.9, 4.6], s: [1.3, 0.8, 0.6], c: 0xffd23a, ch: 'g', jit: 0 });
  }
  if (fendu) {
    // la fente : un trait sombre en zigzag, un éclat qui manque
    t.add(K.box(0.4, 4.2, 0.6), { p: [1.0, 34, 4.5], r: [0, 0, 0.35], c: 0x1a1e26, ch: 's', jit: 0 });
    t.add(K.box(0.4, 3.6, 0.6), { p: [0.2, 30.4, 4.6], r: [0, 0, -0.3], c: 0x1a1e26, ch: 's', jit: 0 });
    t.add(K.box(1.6, 1.4, 0.4), { p: [3.4, 35.2, 4.2], r: [0, 0, 0.4], c: 0x1a1e26, ch: 's', jit: 0 });
  }
  t.add(K.torus(10.5, 0.7, 8, 40), { p: [0, 32, -4.5], c: OR, c2: OR2, ch: 's', jit: 0 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * PI;
    t.add(K.oct(0.9), { p: [Math.sin(a) * 10.5, 32 + Math.cos(a) * 10.5, -4.5], c: OR2, ch: 'g', jit: 0 });
  }
  parts.push({ name: 'tete', b: t, pivot: [0, 26, 0], anim: [{ k: 'rot', axis: 'z', amp: 0.035, sp: 0.7 }] });
  // les bras : des chaînes de nuages, de l'épaule à la main ; le droit finit en poing d'orage
  for (const s of [-1, 1]) {
    const a = K.make(8110 + s),
      L = [
        [s * 13, 22, 1, 5],
        [s * 16, 17, 3, 4.4],
        [s * 18, 11, 5.5, 4],
        [s * 18.5, 5, 8, 3.8]
      ];
    L.forEach((q, i) => nuage(a, q[0], q[1], q[2], q[3], 6, 10 + i + s));
    if (s > 0) {
      nuage(a, s * 18.5, 0.5, 10, 4.6, 10, 20, ORAGE, ORAGE2);
      for (let i = 0; i < 4; i++)
        a.add(K.box(0.4, 3.2, 0.4), {
          p: [s * 18.5 + Math.sin(i * 1.6) * 3.4, 0.5 + Math.cos(i * 1.6) * 2, 10 + 3],
          r: [0, 0, i * 0.8],
          c: 0xfff2a0,
          ch: 'g',
          jit: 0
        });
    } else nuage(a, s * 18.5, 1, 9.5, 4, 8, 21);
    parts.push({
      name: s > 0 ? 'brasD' : 'brasG',
      b: a,
      pivot: [s * 12, 22, 0],
      anim: [{ k: 'rot', axis: 'x', amp: 0.07, sp: 0.6 + (s > 0 ? 0.1 : 0) }]
    });
  }
  return { parts, bake: { ground: 0, groundH: 0 } };
};
