// LE SANCTUAIRE — le coffre du jour du lobby (MODELS['vil.sanct']) : l'arche à runes de l'île (set.arche, monde.js) posée sur un socle de pierre rond, le coffre au milieu (bois, ferrures dorées).
// ctx.lvl (1 à 5, le niveau du bâtiment) : 1 le coffre de bois · 2 deux lanternes de chemin de chaque côté (set.lanterne) et un coffre plus gros · 3 le coffre doré · 4 un anneau de runes lumineuses
// incrusté dans le socle · 5 un cristal d'or qui tourne lentement au-dessus de l'arche. Chaque niveau grossit un peu le coffre (il est « plus gros chaque jour »).
// La lueur dorée « coffre prêt » n'est pas dans le modèle : elle change à chaque minute, c'est un halo (sprite) que le village allume (lobby/village.js, sanctTick) à l'endroit donné par `lueur`.
// En plus de la recette : col (obstacles au sol : cercles [x, z, r]), porte [x, z], lab [x, y, z], lueur [x, y, z] (le centre du coffre), rad.
{
  const { PAL } = K,
    PI = Math.PI;
  const PIERRE = 0xa9aab8,
    PIERRED = 0x80818f,
    BOIS = 0x9a5b2c,
    BOISL = 0xb87a40,
    BOISD = 0x6b3b1b,
    OR = 0xe3a92f,
    ORL = 0xffd25a,
    ORD = 0xa8741a,
    DORE = 0xe8760c,
    DOREL = 0xffa826,
    DORED = 0xa84c06;
  // le coffre : origine au sol, centré, la face avant (le cadenas) vers +Z ; s = sa taille, dore = le coffre doré du niveau 3
  const coffre = (b, o) =>
    b.group({ p: o.p, s: o.s }, b => {
      const W = 1.12,
        H = 0.5,
        D = 0.7,
        R = D / 2,
        c1 = o.dore ? DORED : BOISD,
        cb = o.dore ? DORE : BOIS,
        cl = o.dore ? DOREL : BOISL,
        fer = o.dore ? 0xffc61a : OR,
        ferL = o.dore ? 0xfff0a0 : ORL;
      b.add(K.box(W + 0.06, 0.07, D + 0.06), { p: [0, 0.035, 0], c: c1 }); // le pied
      b.add(K.box(W, H - 0.07, D, 0.98, 0.98), { p: [0, 0.07 + (H - 0.07) / 2, 0], c: cb, c2: cl, jit: 0.04 }); // le corps
      // le couvercle : un demi-cylindre couché le long de x
      b.add(K.cyl(R, R, W, 12, { arc: PI }), { p: [0, H, 0], r: [0, 0, PI / 2], c: cb, c2: cl, jit: 0.04 });
      b.add(K.cyl(R, R, W, 12, { arc: PI, open: true }), { p: [0, H, 0], r: [0, 0, PI / 2], c: cl, jit: 0 });
      // les ferrures : deux bandes qui font le tour, une bande horizontale au joint, les coins
      for (const sx of [-1, 1]) {
        b.add(K.box(0.1, H - 0.07, D + 0.03), { p: [sx * 0.37, 0.07 + (H - 0.07) / 2, 0], c: fer, c2: ferL, ch: 's', jit: 0 });
        b.add(K.cyl(R + 0.02, R + 0.02, 0.1, 12, { arc: PI }), { p: [sx * 0.37, H, 0], r: [0, 0, PI / 2], c: fer, c2: ferL, ch: 's', jit: 0 });
      }
      b.add(K.box(W + 0.03, 0.07, D + 0.03), { p: [0, H, 0], c: fer, c2: ferL, ch: 's', jit: 0 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(K.box(0.1, 0.16, 0.1), { p: [sx * (W / 2 - 0.02), 0.1, sz * (D / 2 - 0.02)], c: fer, ch: 's', jit: 0 });
      // le cadenas : une plaque d'or, son trou
      b.add(K.box(0.2, 0.22, 0.05), { p: [0, H - 0.04, D / 2 + 0.03], c: ferL, c2: fer, ch: 's', jit: 0 });
      b.add(K.box(0.05, 0.08, 0.03), { p: [0, H - 0.05, D / 2 + 0.065], c: ORD, jit: 0 });
    });
  // un anneau de runes, à plat sur le socle (y = hauteur du socle)
  const anneau = (b, y, R) => {
    const GL = [
      [[[0, -0.5], [0, 0.5], [0.34, 0.2]], [[0, 0.08], [0.34, -0.22]]],
      [[[-0.28, -0.5], [-0.28, 0.5], [0.28, 0.12], [0.28, -0.5]]],
      [[[0.26, 0.5], [-0.26, 0], [0.26, -0.5]]],
      [[[-0.3, -0.5], [0.3, 0.5]], [[-0.3, 0.5], [0.3, -0.5]]],
      [[[0, 0.5], [0.3, 0.15], [0, -0.2], [-0.3, 0.15], [0, 0.5]], [[-0.3, -0.5], [0, -0.2], [0.3, -0.5]]]
    ];

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2,
        g = GL[i % GL.length];
      b.group({ p: [Math.sin(a) * R, y, Math.cos(a) * R], r: [0, a, 0] }, b => {
        // le glyphe est dans le plan XY : on le couche sur le socle, le haut du glyphe vers l'extérieur
        b.group({ r: [-PI / 2, 0, 0], s: 0.62 }, b => {
          for (const L of g)
            for (let k = 0; k < L.length - 1; k++) {
              const x0 = L[k][0],
                y0 = L[k][1],
                x1 = L[k + 1][0],
                y1 = L[k + 1][1],
                l = Math.hypot(x1 - x0, y1 - y0) || 1,
                w = 0.16,
                nx = (-(y1 - y0) / l) * w / 2,
                ny = ((x1 - x0) / l) * w / 2;
              b.add(K.face([[x0 - nx, y0 - ny, 0], [x1 - nx, y1 - ny, 0], [x1 + nx, y1 + ny, 0], [x0 + nx, y0 + ny, 0]], { dbl: true }), { c: PAL.rune, ch: 'g', jit: 0 });
            }
        });
      });
    }
  };
  const sanct = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      b = K.make(471),
      HS = 0.16, // la hauteur du socle
      S = [1.3, 1.42, 1.55, 1.68, 1.8][L - 1]; // la taille du coffre
    // le socle de pierre rond : deux assises et un liseré
    b.add(K.cyl(3.45, 3.6, HS, 28), { p: [0, HS / 2, 0], c: PIERRED, c2: PIERRE, jit: 0.04 });
    b.add(K.cyl(3.3, 3.45, 0.05, 28), { p: [0, HS + 0.02, 0], c: PIERRE, jit: 0.03 });
    b.add(K.torus(3.12, 0.028, 3, 40), { p: [0, HS + 0.05, 0], r: [PI / 2, 0, 0], c: PIERRED, jit: 0 });
    // l'arche à runes de l'île, au fond du socle
    b.use(MODELS['set.arche']({}), { p: [0, HS, -1.25] });
    // le coffre, devant l'arche
    coffre(b, { p: [0, HS + 0.03, 1.35], s: S, dore: L >= 3 });
    if (L >= 2) {
      // deux lanternes de chemin, de chaque côté du socle, qui regardent vers le coffre
      b.use(MODELS['set.lanterne']({}).parts[0].b, { p: [-3.55, 0, 0.9] });
      b.use(MODELS['set.lanterne']({}).parts[0].b, { p: [3.55, 0, 0.9], r: [0, PI, 0] });
    }
    if (L >= 4) anneau(b, HS + 0.055, 2.55);
    const parts = [{ name: 'body', b }];
    if (L >= 5) {
      // un cristal d'or au-dessus du linteau, qui tourne
      const cr = K.make(472);
      cr.add(K.oct(0.3), { s: [0.8, 1.5, 0.8], c: DORE, c2: ORL, ch: 's', jit: 0 });
      cr.add(K.oct(0.17), { p: [0, 0, 0], s: [0.8, 1.5, 0.8], c: 0xfff0a0, ch: 'g', jit: 0 });
      parts.push({ name: 'cristal', b: cr, parent: 'body', pivot: [0, 5.0, -1.25], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.6 }] });
    }
    const R = (1.12 * S) / 2;
    return {
      parts,
      bake: { ground: 0.15, groundH: 0.9 },
      // les piliers de l'arche (±1,5 ; z = −1,25) et le coffre sont pleins ; le socle se traverse
      col: [
        [-1.5, -1.25, 0.55],
        [1.5, -1.25, 0.55],
        [0, 1.35, Math.max(0.5, R * 0.95)]
      ],
      porte: [0, 3.6],
      lab: [0, 5.5, -1],
      lueur: [0, HS + 0.03 + 0.6 * S, 1.1],
      rad: 3.6
    };
  };
  MODELS['vil.sanct'] = sanct;
}
