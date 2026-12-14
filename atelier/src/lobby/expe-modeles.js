// [lobby/expe-modeles.js] (le livre, lot 5) Les modèles du lot, fabriqués avec le kit (gfx/kit.js) ; ici et pas dans gfx/models/ : l'Atelier ne bouge pas (comme les lots 1 à 4).
// PROVISOIRES : les vrais modèles viendront du dessinateur.
// MODELS['l5.port'] : le Port des nuages bâti, fait pour SA place. ctx = { L : la longueur du quai (m), pil : [[z, y]] le sol sous chaque paire de pieux (y relatif ; null : le vide),
//   niv : le niveau du Port (1 à 6 : des lanternes, une grue, un phare de quai en plus) }. Le devant (vers le village) est vers +Z ; le quai part vers -Z, au-dessus du vide.
//   Une esplanade ronde de pierre, la capitainerie (toit bleu, girouette), des caisses et des tonneaux, le ponton sur pilotis, ses lanternes, le mât d'amarrage au bout.
// MODELS['l5.bateau'] : le bateau volant (la proue vers +Z, l'origine sous la quille) : une coque de bois, un mât et sa voile crème, deux ailes de toile qui battent,
//   une hélice à l'arrière, une lanterne à la proue, le fanion du crew.
const L5_DECK = 1.15; // la hauteur du ponton au-dessus de l'esplanade
{
  const PI = Math.PI,
    BOIS = 0x8f6236,
    BOIS2 = 0xa87a48,
    SOMBRE = 0x6e4f33,
    PIERRE = 0xd8dde6,
    PIERRE2 = 0xc4cddb,
    CREME = 0xf3e6c8,
    BLEU = 0x4f86c6,
    BLEU2 = 0x6fa6de,
    LUEUR = 0xffd98a;
  const lanterne = (b, x, y, z) => {
    b.add(K.box(0.42, 0.08, 0.42), { p: [x, y + 0.62, z], c: SOMBRE, jit: 0 });
    b.add(K.box(0.3, 0.5, 0.3), { p: [x, y + 0.3, z], c: LUEUR, ch: 'g', jit: 0 });
    b.add(K.cone(0.3, 0.3, 4), { p: [x, y + 0.82, z], r: [0, PI / 4, 0], c: SOMBRE, jit: 0 });
  };
  MODELS['l5.port'] = ctx => {
    const L = Math.max(12, (ctx && ctx.L) || 20),
      pil = (ctx && ctx.pil) || [],
      niv = Math.max(1, Math.min(6, (ctx && ctx.niv) || 1)),
      b = K.make(7501),
      parts = [{ name: 'body', b }],
      P = K.PAL,
      d = L5_DECK;
    // ---- l'esplanade : un rond de dalles, un muret bas côté village laissé ouvert
    b.add(K.cyl(8.2, 8.8, 1.6, 18), { p: [0, -0.55, 0], c: 0x9c958a, c2: 0xb3aa9b, jit: 0.04 });
    b.add(K.cyl(7.6, 7.6, 0.14, 18), { p: [0, 0.3, 0], c: 0xb8ad98, c2: 0xa39882, jit: 0.05 });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 2 * PI;
      if (Math.abs(Math.sin(a / 2)) < 0.3 || Math.cos(a) < -0.86) continue; // l'entrée côté village, le départ du quai
      b.add(K.box(2.4, 0.5, 0.5), {
        p: [Math.sin(a) * 8.1, 0.55, Math.cos(a) * 8.1],
        r: [0, a, 0],
        c: PIERRE2,
        c2: PIERRE,
        jit: 0.04
      });
    }
    // ---- la capitainerie (à gauche en regardant le quai)
    const cx = -4.4,
      cz = 2.2;
    b.add(K.box(4.2, 3.2, 3.8), { p: [cx, 1.95, cz], c: CREME, c2: 0xe2d2ad, jit: 0.02 });
    b.add(K.box(4.5, 0.35, 4.1), { p: [cx, 0.5, cz], c: PIERRE2, jit: 0.03 });
    b.add(K.cone(3.5, 2.2, 4), {
      p: [cx, 4.65, cz],
      r: [0, PI / 4, 0],
      s: [1, 1, 0.92],
      c: BLEU,
      c2: BLEU2,
      jit: 0.03
    });
    b.add(K.box(1.1, 1.9, 0.16), { p: [cx + 0.6, 1.3, cz + 1.95], c: 0x5e3f22, c2: 0x7a5330 });
    b.add(K.sph(0.07, 6, 4), { p: [cx + 0.95, 1.3, cz + 2.06], c: P.gold, jit: 0 });
    // un hublot éclairé de chaque côté
    b.sym(sd => {
      b.add(K.cyl(0.42, 0.42, 0.14, 10), { p: [cx + sd * 2.12, 2.3, cz], r: [0, 0, PI / 2], c: SOMBRE, jit: 0 });
      b.add(K.cyl(0.3, 0.3, 0.16, 10), { p: [cx + sd * 2.13, 2.3, cz], r: [0, 0, PI / 2], c: LUEUR, ch: 'g', jit: 0 });
    });
    b.add(K.cyl(0.42, 0.42, 0.14, 10), { p: [cx - 0.9, 2.5, cz + 1.95], r: [PI / 2, 0, 0], c: SOMBRE, jit: 0 });
    b.add(K.cyl(0.3, 0.3, 0.16, 10), { p: [cx - 0.9, 2.5, cz + 1.96], r: [PI / 2, 0, 0], c: LUEUR, ch: 'g', jit: 0 });
    // la girouette : un petit bateau au bout d'une tige
    b.add(K.cyl(0.05, 0.05, 1.6, 5), { p: [cx, 6.4, cz], c: SOMBRE });
    const g = K.make(7502);
    g.add(K.box(0.9, 0.18, 0.28), { p: [cx, 7.15, cz], c: P.gold, jit: 0 });
    g.add(K.box(0.05, 0.5, 0.36), { p: [cx, 7.45, cz], c: P.gold, jit: 0 });
    parts.push({ name: 'girouette', b: g, pivot: [cx, 7.1, cz], anim: [{ k: 'rot', axis: 'y', amp: 0.6, sp: 0.35 }] });
    // ---- caisses, tonneaux, sacs (à droite)
    [
      [4.6, 2.6, 1.1, 0.3],
      [5.5, 1.2, 0.9, 0.9],
      [4.8, 1.5, 0.7, 0.2]
    ].forEach((q, i) =>
      b.add(K.box(q[2], q[2], q[2]), {
        p: [q[0], 0.37 + q[2] / 2 + (i === 2 ? 1.0 : 0), q[1]],
        r: [0, q[3], 0],
        c: BOIS2,
        c2: BOIS,
        jit: 0.04
      })
    );
    [
      [3.2, 4.4],
      [3.9, 5.0],
      [2.7, 5.3]
    ].forEach(q => {
      b.add(K.cyl(0.42, 0.42, 1.05, 10), { p: [q[0], 0.9, q[1]], c: 0x7a5330, c2: BOIS2, jit: 0.03 });
      b.add(K.cyl(0.45, 0.45, 0.08, 10), { p: [q[0], 0.7, q[1]], c: 0x4a4f58, jit: 0 });
      b.add(K.cyl(0.45, 0.45, 0.08, 10), { p: [q[0], 1.15, q[1]], c: 0x4a4f58, jit: 0 });
    });
    // ---- le quai : planches, pieux qui descendent jusqu'au sol (ou pendent dans le vide), garde-corps, lanternes
    const z0 = -6.8,
      z1 = z0 - L,
      zm = (z0 + z1) / 2;
    b.add(K.box(4.6, 0.3, L + 0.6), { p: [0, d, zm], c: BOIS2, c2: BOIS, jit: 0.04 });
    for (let z = z0 - 0.6; z > z1; z -= 1.3) b.add(K.box(4.7, 0.06, 0.08), { p: [0, d + 0.17, z], c: SOMBRE, jit: 0 });
    b.add(K.box(3.4, 0.5, 2.2), { p: [0, 0.55, z0 + 0.6], c: PIERRE2, c2: PIERRE, jit: 0.03 }); // la marche entre l'esplanade et le ponton
    for (const q of pil) {
      const z = q[0],
        sol = q[1],
        bas = sol === null ? -3.2 : Math.min(-0.4, sol - 0.4),
        h = d - bas;
      b.sym(sd => {
        b.add(K.cyl(0.22, 0.26, h, 7), { p: [sd * 2.05, bas + h / 2, z], c: SOMBRE, c2: BOIS });
        if (sol === null) b.add(K.cone(0.26, 0.7, 7), { p: [sd * 2.05, bas - 0.33, z], r: [PI, 0, 0], c: SOMBRE });
      });
      if (h > 2.4) b.add(K.box(4.1, 0.16, 0.16), { p: [0, bas + h * 0.45, z], r: [0, 0, 0.42], c: BOIS, jit: 0 });
    }
    for (let z = z0 - 1; z > z1 + 0.5; z -= 2.6)
      b.sym(sd => b.add(K.cyl(0.08, 0.09, 1.05, 5), { p: [sd * 2.15, d + 0.65, z], c: SOMBRE }));
    b.sym(sd => b.add(K.box(0.12, 0.1, L - 1.2), { p: [sd * 2.15, d + 1.14, zm + 0.2], c: BOIS2, jit: 0 }));
    const nl = Math.min(2 + niv, 8);
    for (let i = 0; i < nl; i++) {
      const z = z0 - 2 - ((L - 5) * i) / Math.max(1, nl - 1),
        sd = i % 2 ? -1 : 1;
      b.add(K.cyl(0.08, 0.1, 2.2, 5), { p: [sd * 2.35, d + 1.1, z], c: SOMBRE });
      lanterne(b, sd * 2.35, d + 2.15, z);
    }
    // ---- au bout : le mât d'amarrage, son anneau, sa lanterne, deux bittes
    const zb = z1 + 0.9;
    b.add(K.cyl(0.24, 0.32, 7.2, 8), { p: [1.4, d + 3.6, zb], c: SOMBRE, c2: BOIS });
    b.add(K.cyl(0.62, 0.62, 0.14, 12), { p: [1.4, d + 6.2, zb], r: [PI / 2, 0, 0], c: P.gold, jit: 0 });
    b.add(K.box(1.4, 0.14, 0.14), { p: [0.8, d + 7.0, zb], c: SOMBRE, jit: 0 });
    lanterne(b, 0.25, d + 6.0, zb);
    b.sym(sd => b.add(K.cyl(0.22, 0.26, 0.6, 8), { p: [sd * 1.5, d + 0.45, zb + 1.8], c: 0x4a4f58, c2: 0x5b616b }));
    // ---- la grue (niveau 2) : un mât, une flèche, un filet de caisses
    if (niv >= 2) {
      b.add(K.cyl(0.2, 0.26, 5.6, 7), { p: [-3.2, 3.1, -5.2], c: SOMBRE, c2: BOIS });
      b.add(K.box(0.24, 0.24, 4.6), { p: [-3.2, 5.6, -7.2], r: [0.12, 0, 0], c: BOIS, jit: 0 });
      b.add(K.cyl(0.02, 0.02, 2.0, 4), { p: [-3.2, 4.3, -9.3], c: 0x3d2c1c });
      b.add(K.box(0.9, 0.8, 0.9), { p: [-3.2, 2.9, -9.3], c: BOIS2, c2: BOIS, jit: 0.05 });
    }
    // ---- le phare de quai (niveau 4) : une petite tour ronde, rayée, à droite du départ du ponton
    if (niv >= 4) {
      b.add(K.cyl(0.8, 1.05, 4.8, 10), { p: [3.6, 2.6, -5.4], c: CREME, c2: 0xe2d2ad, jit: 0.02 });
      b.add(K.cyl(0.95, 0.95, 0.5, 10), { p: [3.6, 3.0, -5.4], c: BLEU, jit: 0 });
      b.add(K.cyl(0.7, 0.7, 0.9, 8), { p: [3.6, 5.45, -5.4], c: LUEUR, ch: 'g', jit: 0 });
      b.add(K.cone(0.95, 0.8, 8), { p: [3.6, 6.3, -5.4], c: BLEU, c2: BLEU2, jit: 0 });
    }
    // ---- le grand drapeau (niveau 6) : bleu et or, au-dessus de la capitainerie
    if (niv >= 6) {
      b.add(K.cyl(0.06, 0.06, 3.2, 5), { p: [cx + 1.7, 5.4, cz - 1.5], c: SOMBRE });
      const f = K.make(7503);
      f.add(K.box(0.05, 0.9, 1.6), { p: [cx + 1.7, 6.5, cz - 2.35], c: BLEU, c2: BLEU2, jit: 0 });
      f.add(K.box(0.06, 0.25, 1.6), { p: [cx + 1.7, 6.5, cz - 2.35], c: P.gold, jit: 0 });
      parts.push({
        name: 'drapeau',
        b: f,
        pivot: [cx + 1.7, 6.5, cz - 1.5],
        anim: [{ k: 'rot', axis: 'y', amp: 0.25, sp: 1.6 }]
      });
    }
    return { parts, bake: { ground: 0.1, groundH: 0.6 } };
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // le bateau volant : la proue vers +Z, l'origine sous la quille
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // (lot A) ctx.voile = 'zephyr' : la voile bleu ciel de Zéphyr et son emblème de vent ; ctx.epave = 1 : l'épave (voile en lambeaux, mât cassé, ailes déchirées)
  MODELS['l5.bateau'] = ctx => {
    ctx = ctx || {};
    const ZV = ctx.voile === 'zephyr',
      EP = !!ctx.epave,
      V1 = ZV ? 0x9fd4f2 : CREME,
      V2 = ZV ? 0x7fbfe6 : 0xe2d2ad,
      V3 = ZV ? 0xc8e8fa : 0xfaf1dc;
    const b = K.make(7511),
      parts = [{ name: 'body', b }],
      P = K.PAL;
    // la coque : trois rangs de planches qui se resserrent vers la quille, une proue en pointe, une poupe relevée
    b.add(K.box(0.5, 0.5, 6.2), { p: [0, 0.25, 0], c: SOMBRE, jit: 0.02 });
    b.add(K.box(1.7, 0.6, 7.0), { p: [0, 0.75, 0], c: 0x7a5330, c2: BOIS, jit: 0.03 });
    b.add(K.box(2.6, 0.7, 7.6), { p: [0, 1.35, 0], c: BOIS, c2: BOIS2, jit: 0.03 });
    b.add(K.box(2.9, 0.22, 7.9), { p: [0, 1.78, 0], c: CREME, jit: 0 }); // le liseré
    b.add(K.oct(1.0), { p: [0, 1.25, 4.15], s: [1.25, 0.95, 1.6], c: BOIS, c2: BOIS2, jit: 0.02 });
    b.add(K.box(2.6, 1.1, 1.4), { p: [0, 2.35, -3.4], c: BOIS2, c2: BOIS, jit: 0.03 }); // la poupe
    b.add(K.box(2.8, 0.14, 1.6), { p: [0, 2.95, -3.4], c: SOMBRE, jit: 0 });
    b.add(K.box(2.4, 0.12, 6.8), { p: [0, 1.85, 0.2], c: 0xc9a46a, c2: 0xb58652, jit: 0.03 }); // le pont
    // le bastingage
    b.sym(sd => {
      b.add(K.box(0.1, 0.5, 6.4), { p: [sd * 1.32, 2.2, 0.4], c: BOIS2, jit: 0 });
      for (let z = -2.4; z <= 3.2; z += 1.4)
        b.add(K.box(0.12, 0.6, 0.12), { p: [sd * 1.32, 2.1, z], c: SOMBRE, jit: 0 });
    });
    // des hublots dorés
    b.sym(sd => {
      for (const z of [-1.6, 0, 1.6])
        b.add(K.cyl(0.2, 0.2, 0.1, 8), { p: [sd * 1.32, 1.3, z], r: [0, 0, PI / 2], c: P.gold, jit: 0 });
    });
    // la lanterne de proue, la figure de proue (une étoile)
    b.add(K.cyl(0.05, 0.05, 1.2, 5), { p: [0, 2.6, 4.4], r: [0.6, 0, 0], c: SOMBRE });
    lanterne(b, 0, 2.75, 4.85);
    b.add(K.oct(0.32), { p: [0, 1.6, 5.35], s: [0.6, 1, 1], c: P.gold, jit: 0 });
    // le mât, la vergue, la voile crème gonflée, la hune, le fanion
    if (EP) {
      // l'épave : le mât cassé à mi-hauteur, la vergue pendante, des lambeaux de voile grise
      b.add(K.cyl(0.13, 0.17, 3.2, 7), { p: [0, 3.4, 0.6], c: SOMBRE, c2: BOIS });
      b.add(K.cyl(0.11, 0.13, 2.6, 6), { p: [0.9, 4.6, 0.9], r: [0.3, 0, -0.9], c: SOMBRE });
      b.add(K.cyl(0.07, 0.07, 3.4, 5), { p: [0.3, 3.0, 0.7], r: [0, 0.3, PI / 2 - 0.5], c: SOMBRE });
      for (let i = 0; i < 5; i++)
        b.add(K.box(0.5 + (i % 3) * 0.35, 0.9 + (i % 2) * 0.6, 0.06), {
          p: [-1.2 + i * 0.6, 2.4 + (i % 2) * 0.4, 0.85],
          r: [-0.1, 0.2 * (i - 2), 0.3 * (i % 2 ? 1 : -1)],
          c: 0xb9ad94,
          c2: 0x8e8474,
          jit: 0.05
        });
      b.add(K.box(1.4, 0.3, 1.1), { p: [1.0, 1.9, -1.2], r: [0.2, 0.4, 0.3], c: 0x2a2026, jit: 0.05 }); // le trou noirci du pont
    } else {
      b.add(K.cyl(0.13, 0.17, 6.4, 7), { p: [0, 5.0, 0.6], c: SOMBRE, c2: BOIS });
      b.add(K.cyl(0.07, 0.07, 3.8, 5), { p: [0, 6.9, 0.65], r: [0, 0, PI / 2], c: SOMBRE });
      b.add(K.cyl(0.07, 0.07, 3.2, 5), { p: [0, 3.6, 0.65], r: [0, 0, PI / 2], c: SOMBRE });
      b.add(K.box(3.5, 3.1, 0.1), { p: [0, 5.25, 0.82], r: [-0.08, 0, 0], c: V1, c2: V2, jit: 0.02 });
      b.add(K.box(2.6, 2.4, 0.1), { p: [0, 5.25, 0.95], c: V3, jit: 0 });
      if (ZV) {
        // l'emblème du vent : trois volutes blanches
        for (let i = 0; i < 3; i++)
          b.add(K.torus(0.32 - i * 0.07, 0.05, 4, 10, PI * 1.4), {
            p: [-0.25 + i * 0.25, 5.65 - i * 0.4, 1.03],
            r: [0, 0, i * 0.6],
            c: 0xffffff,
            jit: 0
          });
      } else b.add(K.box(1.0, 1.0, 0.12), { p: [0, 5.3, 1.02], r: [0, 0, PI / 4], c: BLEU, jit: 0 });
      b.add(K.cyl(0.45, 0.35, 0.4, 8), { p: [0, 7.6, 0.6], c: BOIS2, c2: BOIS });
    }
    if (!EP) {
      const f = K.make(7512);
      f.add(K.box(0.04, 0.5, 1.0), { p: [0, 8.35, 0.1], c: BLEU, c2: BLEU2, jit: 0 });
      parts.push({ name: 'fanion', b: f, pivot: [0, 8.35, 0.6], anim: [{ k: 'rot', axis: 'y', amp: 0.3, sp: 2.2 }] });
      b.add(K.cyl(0.04, 0.04, 1.1, 4), { p: [0, 8.2, 0.6], c: SOMBRE });
      // deux ailes de toile, de chaque côté, qui battent doucement
      for (const sd of [-1, 1]) {
        const w = K.make(7520 + sd);
        w.group({ p: [sd * 1.35, 1.7, 0.3], r: [0, 0, 0] }, () => {
          w.add(K.box(3.2, 0.1, 0.18), { p: [sd * 1.6, 0.25, 0.9], r: [0, 0, sd * 0.15], c: SOMBRE, jit: 0 });
          w.add(K.box(3.0, 0.06, 1.7), {
            p: [sd * 1.55, 0.2, 0.0],
            r: [0, 0, sd * 0.15],
            c: V1,
            c2: V2,
            jit: 0.02
          });
          w.add(K.box(2.2, 0.06, 1.0), { p: [sd * 1.2, 0.17, -1.2], r: [0, 0, sd * 0.15], c: V3, jit: 0 });
          for (let i = 0; i < 3; i++)
            w.add(K.box(0.05, 0.08, 2.6), {
              p: [sd * (0.7 + i * 0.9), 0.24, -0.25],
              r: [0, 0, sd * 0.15],
              c: SOMBRE,
              jit: 0
            });
        });
        parts.push({
          name: 'aile' + sd,
          b: w,
          pivot: [sd * 1.35, 1.7, 0.3],
          anim: [{ k: 'rot', axis: 'z', amp: 0.22 * sd, sp: 2.4 }]
        });
      }
    }
    // l'hélice, à la poupe
    b.add(K.cyl(0.1, 0.1, 0.8, 6), { p: [0, 1.3, -4.3], r: [PI / 2, 0, 0], c: 0x4a4f58 });
    const h = K.make(7513);
    h.add(K.sph(0.18, 7, 5), { p: [0, 1.3, -4.75], c: P.gold, jit: 0 });
    for (let i = 0; i < 3; i++)
      h.group({ p: [0, 1.3, -4.75], r: [0, 0, (i * 2 * PI) / 3] }, () =>
        h.add(K.box(0.28, 1.1, 0.06), { p: [0, 0.6, 0], r: [0, 0.4, 0], c: BOIS2, jit: 0 })
      );
    parts.push({ name: 'helice', b: h, pivot: [0, 1.3, -4.75], anim: [{ k: 'rot', axis: 'z', spin: true, sp: 9 }] });
    return { parts };
  };
}
