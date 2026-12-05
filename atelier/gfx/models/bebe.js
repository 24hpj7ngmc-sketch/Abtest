// LE BÉBÉ DRAGON (MODELS['cel.bebe']) : le dragon du ciel (gfx/models/dragon.js) en miniature, allégé (≈ 2 000 triangles contre 47 000), pour les bandes de bébés dragons (lobby/bebes.js).
// Même allure que le grand : un long corps de serpent, une tête claire aux cornes et à la crête de flamme, de petites pattes avant, une queue qui ondule et finit en flamme ; en plus, deux petites ailes qui battent
// (le grand n'en a pas : sur un si petit corps, elles font lire « dragon » d'un coup d'œil). Environ 2,2 m de long.
// ctx.col : 'vert' (courant) | 'bleu' (rare) | 'violet' (épique) | 'dore' (très rare) = la couleur du corps, du ventre, de la crête ; la forme ne change pas.
// Pièces animées (K.pose) : tete (hoche), aileG / aileD (battent), queue1 … queue3 (ondulent, en chaîne), flammeQueue (vacille). Nuque à (0, 0.06, 0.62), vers +Z.
{
  const PAL = {
    vert: { c: 0x4fae5a, d: 0x2f7d45, v: 0xe9d884, m: 0xff8a3a, a: 0x6fcf72, h: 0xcfe6a0 },
    bleu: { c: 0x3f8fe0, d: 0x24569e, v: 0xd3ebff, m: 0x7fe9ff, a: 0x7fbfff, h: 0xdff2ff },
    violet: { c: 0x8a52d6, d: 0x55309a, v: 0xeed3ff, m: 0xff6ad8, a: 0xb98cf0, h: 0xf0dcff },
    dore: { c: 0xe6b030, d: 0xa8741a, v: 0xfff1b8, m: 0xff6a1a, a: 0xffd45a, h: 0xfff6d0 }
  };
  MODELS['cel.bebe'] = ctx => {
    const P = PAL[ctx && ctx.col] || PAL.vert,
      OEIL = 0xff3b2a,
      CORNE = 0x2b2a2e,
      GRIFFE = 0x2a2a2e,
      parts = [];
    // le corps : un tube de la nuque au bassin, le ventre clair dessous, les pattes avant, la crête de dos
    const b = K.make(951);
    b.add(
      K.tube(
        K.curve(
          [
            [0, 0.04, 0.6],
            [0, 0.03, 0.3],
            [0, 0.0, 0],
            [0, -0.02, -0.3]
          ],
          6
        ),
        [0.15, 0.2, 0.2, 0.15],
        8
      ),
      { c: P.c, flat: false, jit: 0.03 }
    );
    b.add(K.sph(0.17, 8, 6), { p: [0, -0.07, 0.05], s: [0.85, 0.55, 2.4], c: P.v, flat: false, jit: 0.02 });
    for (const s of [-1, 1]) {
      b.add(K.cyl(0.04, 0.05, 0.22, 5), { p: [s * 0.15, -0.17, 0.4], r: [0, 0, s * 0.25], c: P.d, jit: 0.02 });
      b.add(K.box(0.1, 0.04, 0.12), { p: [s * 0.17, -0.29, 0.43], c: P.d, jit: 0.02 });
      for (const q of [-1, 0, 1])
        b.add(K.cone(0.016, 0.07, 4), { p: [s * 0.17 + q * 0.03, -0.3, 0.5], r: [1.4, 0, 0], c: GRIFFE, jit: 0 });
    }
    for (let i = 0; i < 5; i++)
      b.add(K.cone(0.05, 0.16 - i * 0.015, 4), { p: [0, 0.21 - i * 0.01, 0.42 - i * 0.18], c: P.m, ch: 'g', jit: 0 });
    parts.push({ name: 'corps', b, anim: [{ k: 'pos', axis: 'y', amp: 0.02, sp: 9 }] });
    // la tête : crâne, museau, mâchoire, yeux rouges, cornes noires, crête de flamme
    const t = K.make(952);
    t.add(K.sph(0.19, 9, 7), { p: [0, 0.03, 0.1], s: [1, 0.92, 1.1], c: P.h, c2: P.c, flat: false, jit: 0.02 });
    t.add(K.box(0.2, 0.12, 0.3, 0.75, 0.7), { p: [0, 0.01, 0.31], c: P.h, jit: 0.02 });
    t.add(K.box(0.18, 0.05, 0.27, 0.75, 0.7), { p: [0, -0.08, 0.3], c: P.v, jit: 0.02 });
    for (const s of [-1, 1]) {
      t.add(K.sph(0.035, 5, 4), { p: [s * 0.13, 0.09, 0.22], c: OEIL, ch: 'g', jit: 0 });
      t.add(K.cyl(0.015, 0.045, 0.3, 5), { p: [s * 0.1, 0.17, -0.05], r: [-0.9, 0, s * 0.35], c: CORNE, jit: 0 });
      t.add(K.cone(0.02, 0.07, 4), { p: [s * 0.05, 0.015, 0.47], r: [1.57, 0, 0], c: 0xffffff, jit: 0 });
    }
    for (let i = 0; i < 3; i++)
      t.add(K.cone(0.04, 0.17 - i * 0.03, 4), {
        p: [0, 0.2, 0.17 - i * 0.1],
        r: [-0.3, 0, 0],
        c: P.m,
        ch: 'g',
        jit: 0
      });
    parts.push({
      name: 'tete',
      b: t,
      parent: 'corps',
      pivot: [0, 0.06, 0.62],
      anim: [{ k: 'rot', axis: 'x', amp: 0.12, sp: 3 }]
    });
    // les ailes : un bras (os) et une membrane, qui battent ensemble
    for (const s of [-1, 1]) {
      const w = K.make(953 + s);
      w.add(
        K.tube(
          [
            [0, 0, 0],
            [s * 0.3, 0.12, -0.04],
            [s * 0.62, 0.12, -0.2]
          ],
          [0.035, 0.028, 0.012],
          5
        ),
        { c: P.d, jit: 0 }
      );
      for (const [A, B, C] of [
        [
          [0, 0, 0],
          [s * 0.3, 0.12, -0.04],
          [s * 0.1, 0, -0.45]
        ],
        [
          [s * 0.3, 0.12, -0.04],
          [s * 0.62, 0.12, -0.2],
          [s * 0.34, 0, -0.55]
        ],
        [
          [s * 0.3, 0.12, -0.04],
          [s * 0.34, 0, -0.55],
          [s * 0.1, 0, -0.45]
        ]
      ])
        w.add(K.face(s > 0 ? [A, B, C] : [A, C, B], { dbl: true }), { c: P.a, c2: P.c, jit: 0.02 });
      parts.push({
        name: s > 0 ? 'aileG' : 'aileD',
        b: w,
        parent: 'corps',
        pivot: [s * 0.1, 0.17, 0.3],
        anim: [{ k: 'rot', axis: 'z', amp: s * 0.75, sp: 10, base: s * 0.1 }]
      });
    }
    // la queue : trois tronçons en chaîne qui ondulent, puis la flamme
    const Z = [-0.3, -0.7, -1.05, -1.4];
    for (let i = 0; i < 3; i++) {
      const q = K.make(960 + i),
        r0 = [0.15, 0.1, 0.06, 0.02];
      q.add(
        K.tube(
          [
            [0, 0, Z[i]],
            [0, 0, (Z[i] + Z[i + 1]) / 2],
            [0, 0, Z[i + 1]]
          ],
          [r0[i], (r0[i] + r0[i + 1]) / 2, r0[i + 1]],
          6
        ),
        { c: P.c, flat: false, jit: 0.03 }
      );
      if (i < 2)
        q.add(K.cone(0.04, 0.12, 4), { p: [0, r0[i + 1] + 0.05, (Z[i] + Z[i + 1]) / 2], c: P.m, ch: 'g', jit: 0 });
      parts.push({
        name: 'queue' + (i + 1),
        b: q,
        parent: i ? 'queue' + i : 'corps',
        pivot: [0, 0, Z[i]],
        anim: [{ k: 'rot', axis: 'y', amp: 0.34, sp: 4, ph: -i * 0.8 }]
      });
    }
    const f = K.make(970);
    f.add(K.cone(0.07, 0.3, 5), { p: [0, 0, Z[3] - 0.13], r: [-1.57, 0, 0], c: P.m, c2: 0xffe08a, ch: 'g', jit: 0 });
    parts.push({
      name: 'flammeQueue',
      b: f,
      parent: 'queue3',
      pivot: [0, 0, Z[3]],
      anim: [{ k: 'scl', axis: 'z', amp: 0.25, sp: 9 }]
    });
    return { parts, bake: {}, scale: 1 };
  };
}
