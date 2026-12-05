// LA MAIRIE et LE CAMP — île vivante (déc. 2026, croquis portail-ma1). Deux bâtiments de l'île, unique chacun, déplaçables au marteau, 5 niveaux (ctx.lvl).
// vil.mairie : un petit hôtel de ville sur un socle de pierre, perron de trois marches, portique à quatre colonnes et fronton, toit de tuiles bleues, un drapeau.
//   2 : la tour de l'horloge · 3 : des bannières bleues aux colonnes · 4 : le toit de la tour en or, deux lanternes · 5 : la cloche dorée et deux bacs de fleurs.
// vil.camp : le camp d'entraînement : une aire de terre battue, une palissade de rondins à l'arrière, une tente, des râteliers d'armes et des mannequins de paille.
//   Les troupes s'entraînent devant les mannequins (leurs places : `troupes`, dans le repère du camp, face aux mannequins vers −Z) ;
//   2 : un 3e mannequin, un 2e râtelier, l'étendard · 3 : la tour de guet · 4 : une 2e tente · 5 : l'étendard doré et deux braseros.
// Comme le Sanctuaire : col (obstacles au sol : cercles [x, z, r]), porte [x, z] (d'où l'on ouvre le panneau), lab [x, y, z] (l'étiquette), rad ; la face avant regarde +Z.
{
  const { PAL } = K,
    PI = Math.PI;
  const PIERRE = 0xb9b4a8,
    PIERRED = 0x8c877c,
    MUR = 0xf1e6c8,
    MURL = 0xfbf3df,
    TUILE = 0x3f5fa8,
    TUILEL = 0x5878c0,
    BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    OR = PAL.gold,
    ORD = PAL.goldD,
    VITRE = 0x6fb8e0,
    BLEU = 0x3a5aa8,
    ROUGE = 0xd9503f;
  // un drapeau sur son mât (origine au pied du mât)
  const drapeau = (b, p, h, c) => {
    b.add(K.cyl(0.05, 0.06, h, 5), { p: [p[0], p[1] + h / 2, p[2]], c: BOISD, jit: 0 });
    b.add(K.oct(0.08), { p: [p[0], p[1] + h + 0.05, p[2]], c: OR, jit: 0 });
    b.add(K.box(0.9, 0.55, 0.03), { p: [p[0] + 0.48, p[1] + h - 0.35, p[2]], c, c2: K.shade(c, 1.2), jit: 0.03 });
  };
  const lanterne = (b, p) => {
    b.add(K.cyl(0.05, 0.07, 1.5, 5), { p: [p[0], 0.75 + p[1], p[2]], c: PAL.iron, jit: 0 });
    b.add(K.box(0.24, 0.3, 0.24), { p: [p[0], 1.62 + p[1], p[2]], c: 0xffe6a0, ch: 'g', jit: 0 });
    b.add(K.cone(0.2, 0.18, 4), { p: [p[0], 1.86 + p[1], p[2]], r: [0, PI / 4, 0], c: PAL.iron, jit: 0 });
  };
  MODELS['vil.mairie'] = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      b = K.make(481),
      HS = 0.36, // le socle
      W = 6.2,
      D = 4.4,
      H = 3.1,
      zf = 0.2 + D / 2; // la façade
    // le socle et le perron
    b.add(K.box(7.4, HS, 6.2), { p: [0, HS / 2, 0.2], c: PIERRED, c2: PIERRE, jit: 0.04 });
    for (let i = 0; i < 3; i++)
      b.add(K.box(3.4 - i * 0.3, 0.12, 0.42), { p: [0, 0.06 + i * 0.12, 3.5 - i * 0.3], c: PIERRE, c2: 0xd2cec4, jit: 0.03 });
    // le corps du bâtiment, ses chaînes d'angle, la corniche
    b.add(K.box(W, H, D), { p: [0, HS + H / 2, 0.2], c: MUR, c2: MURL, jit: 0.03 });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        b.add(K.box(0.36, H, 0.36), { p: [sx * (W / 2 - 0.1), HS + H / 2, 0.2 + sz * (D / 2 - 0.1)], c: PIERRE, jit: 0.03 });
    b.add(K.box(W + 0.3, 0.2, D + 0.3), { p: [0, HS + H + 0.1, 0.2], c: PIERRE, jit: 0.02 });
    // la porte (double, bois sombre) et les fenêtres
    b.add(K.box(1.2, 1.9, 0.08), { p: [0, HS + 0.95, zf + 0.02], c: BOISD, c2: BOIS, jit: 0.02 });
    b.add(K.box(1.4, 0.14, 0.12), { p: [0, HS + 1.95, zf + 0.04], c: PIERRE, jit: 0 });
    for (const sx of [-1, 1]) {
      b.add(K.box(0.8, 1.1, 0.06), { p: [sx * 2.05, HS + 1.75, zf + 0.02], c: VITRE, c2: 0xa8dcf2, jit: 0 });
      b.add(K.box(0.95, 0.12, 0.14), { p: [sx * 2.05, HS + 1.16, zf + 0.05], c: PIERRE, jit: 0 });
      for (const z of [-0.9, 1.1]) b.add(K.box(0.06, 1.1, 0.75), { p: [sx * (W / 2 + 0.01), HS + 1.75, z], c: VITRE, jit: 0 });
    }
    // le portique : quatre colonnes, l'entablement, le fronton triangulaire
    for (const x of [-1.65, -0.55, 0.55, 1.65]) {
      b.add(K.cyl(0.17, 0.2, H - 0.1, 8), { p: [x, HS + (H - 0.1) / 2, zf + 0.95], c: MURL, c2: 0xffffff, flat: false, jit: 0 });
      b.add(K.box(0.48, 0.14, 0.48), { p: [x, HS + 0.07, zf + 0.95], c: PIERRE, jit: 0 });
      b.add(K.box(0.48, 0.14, 0.48), { p: [x, HS + H - 0.07, zf + 0.95], c: PIERRE, jit: 0 });
    }
    b.add(K.box(4.4, 0.3, 1.4), { p: [0, HS + H + 0.12, zf + 0.6], c: PIERRE, c2: MURL, jit: 0.02 });
    b.add(K.face([[-2.3, 0, 0], [2.3, 0, 0], [0, 1.05, 0]], { dbl: true }), { p: [0, HS + H + 0.27, zf + 1.31], c: MURL, jit: 0 });
    b.add(K.face([[-1.3, 0, 0], [1.3, 0, 0], [0, 0.55, 0]], { dbl: true }), { p: [0, HS + H + 0.42, zf + 1.33], c: OR, ch: 's', jit: 0 });
    for (const sd of [1, -1])
      b.add(K.box(2.55, 0.12, 1.5), { p: [sd * 1.08, HS + H + 0.78, zf + 0.6], r: [0, 0, -sd * 0.43], c: TUILE, c2: TUILEL, jit: 0.02 });
    // le toit à deux pans, de tuiles bleues
    for (const sd of [1, -1])
      b.add(K.box(3.75, 0.16, D + 0.6), { p: [sd * 1.62, HS + H + 0.85, 0.2], r: [0, 0, -sd * 0.42], c: TUILE, c2: TUILEL, jit: 0.03 });
    b.add(K.box(0.2, 0.2, D + 0.7), { p: [0, HS + H + 1.6, 0.2], c: OR, c2: ORD, jit: 0 });
    for (const sz of [-1, 1])
      b.add(K.face([[-3.25, 0, 0], [3.25, 0, 0], [0, 1.45, 0]], { dbl: true }), { p: [0, HS + H + 0.2, 0.2 + sz * (D / 2)], c: MUR, jit: 0 });
    // le panneau « MAIRIE » au-dessus de la porte
    b.add(K.box(1.7, 0.36, 0.06), { p: [0, HS + 2.35, zf + 0.04], c: BLEU, jit: 0 });
    b.add(K.box(1.5, 0.08, 0.07), { p: [0, HS + 2.35, zf + 0.05], c: OR, ch: 's', jit: 0 });
    const parts = [];
    let haut = HS + H + 1.8;
    if (L >= 2) {
      // la tour de l'horloge, derrière le faîte
      const tz = -0.6,
        ty = HS + H + 0.6;
      b.add(K.box(1.7, 2.3, 1.7), { p: [0, ty + 1.15, tz], c: MUR, c2: MURL, jit: 0.03 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(K.box(0.2, 2.3, 0.2), { p: [sx * 0.8, ty + 1.15, tz + sz * 0.8], c: PIERRE, jit: 0 });
      b.add(K.cyl(0.52, 0.52, 0.08, 16), { p: [0, ty + 1.45, tz + 0.86], r: [PI / 2, 0, 0], c: 0xfffbea, jit: 0 });
      b.add(K.torus(0.52, 0.05, 4, 16), { p: [0, ty + 1.45, tz + 0.88], c: OR, ch: 's', jit: 0 });
      b.add(K.box(0.05, 0.36, 0.03), { p: [0, ty + 1.6, tz + 0.92], c: 0x222222, jit: 0 });
      b.add(K.box(0.26, 0.05, 0.03), { p: [0.11, ty + 1.45, tz + 0.92], c: 0x222222, jit: 0 });
      b.add(K.box(1.95, 0.16, 1.95), { p: [0, ty + 2.38, tz], c: PIERRE, jit: 0 });
      b.add(K.cone(1.45, 1.5, 4), { p: [0, ty + 3.2, tz], r: [0, PI / 4, 0], c: L >= 4 ? OR : TUILE, c2: L >= 4 ? 0xfff0a0 : TUILEL, ch: L >= 4 ? 's' : 'm', jit: 0 });
      haut = ty + 4;
      drapeau(b, [0, ty + 3.9, tz], 1.4, BLEU);
      if (L >= 5) {
        // la cloche dorée, sous le toit de la tour
        b.add(K.cyl(0.22, 0.38, 0.5, 10), { p: [0, ty + 2.05, tz], c: OR, c2: 0xfff0a0, ch: 's', flat: false, jit: 0 });
      }
    } else drapeau(b, [0, HS + H + 1.65, 0.2], 1.6, BLEU);
    if (L >= 3)
      for (const x of [-1.65, 1.65]) {
        b.add(K.box(0.42, 1.2, 0.03), { p: [x, HS + H - 0.85, zf + 1.17], c: BLEU, c2: 0x4a6ac8, jit: 0 });
        b.add(K.oct(0.08), { p: [x, HS + H - 0.8, zf + 1.19], c: OR, jit: 0 });
      }
    if (L >= 4) for (const sx of [-1, 1]) lanterne(b, [sx * 2.2, 0, 3.5]);
    if (L >= 5)
      for (const sx of [-1, 1]) {
        b.add(K.box(0.9, 0.45, 0.6), { p: [sx * 3.0, HS + 0.22, 3.0], c: PIERRE, jit: 0.03 });
        for (let i = 0; i < 4; i++)
          b.add(K.ico(0.17, 0), { p: [sx * 3.0 + (i - 1.5) * 0.2, HS + 0.55, 3.0 + (i % 2) * 0.1], c: [0xff6a8a, 0xffd25a, 0xff9d5c, 0xb88aff][i], jit: 0.05 });
      }
    parts.unshift({ name: 'body', b });
    return {
      parts,
      bake: { ground: 0.15, groundH: 0.9 },
      col: [
        [-1.7, 0.2, 2.35],
        [1.7, 0.2, 2.35],
        [0, -0.6, 2.2]
      ],
      porte: [0, 4.3],
      lab: [0, haut + 1.4, 0],
      rad: 4.6
    };
  };

  // ---------------------------------------------------------------- le camp
  const mannequin = (b, x, z) => {
    b.add(K.cyl(0.06, 0.07, 1.7, 5), { p: [x, 0.85, z], c: BOISD, jit: 0.03 });
    b.add(K.box(1.0, 0.09, 0.09), { p: [x, 1.35, z], c: BOIS, jit: 0.03 });
    b.add(K.cyl(0.24, 0.28, 0.7, 7), { p: [x, 1.15, z], c: 0xd9b56a, c2: 0xe8cc8a, jit: 0.06 });
    for (const y of [0.9, 1.4]) b.add(K.cyl(0.29, 0.29, 0.05, 7, { open: true }), { p: [x, y, z], c: 0x8a5a2b, jit: 0 });
    b.add(K.sph(0.19, 6, 4), { p: [x, 1.72, z], c: 0xd9b56a, jit: 0.05 });
    b.add(K.box(0.3, 0.3, 0.02), { p: [x, 1.15, z + 0.27], c: ROUGE, jit: 0 }); // la cible peinte
    b.add(K.cyl(0.07, 0.07, 0.025, 8), { p: [x, 1.15, z + 0.29], r: [PI / 2, 0, 0], c: 0xffffff, jit: 0 });
  };
  const ratelier = (b, x, z, ry) =>
    b.group({ p: [x, 0, z], r: [0, ry, 0] }, b => {
      for (const sx of [-1, 1]) b.add(K.box(0.12, 1.4, 0.12), { p: [sx * 0.8, 0.7, 0], c: BOISD, jit: 0.03 });
      b.add(K.box(1.8, 0.1, 0.14), { p: [0, 1.25, 0], c: BOIS, jit: 0.03 });
      b.add(K.box(1.8, 0.1, 0.3), { p: [0, 0.25, 0.1], c: BOIS, jit: 0.03 });
      for (let i = 0; i < 4; i++) {
        const x = -0.55 + i * 0.37;
        if (i % 2) {
          b.add(K.cyl(0.025, 0.025, 1.8, 4), { p: [x, 0.95, 0.06], r: [0.12, 0, 0], c: BOISL, jit: 0 });
          b.add(K.cone(0.05, 0.2, 4), { p: [x, 1.92, -0.05], r: [0.12, 0, 0], c: PAL.steel, jit: 0 });
        } else {
          b.add(K.box(0.07, 1.0, 0.02), { p: [x, 0.85, 0.08], r: [0.1, 0, 0], c: PAL.steel, c2: 0xe8eef2, ch: 's', jit: 0 });
          b.add(K.box(0.22, 0.04, 0.06), { p: [x, 0.36, 0.13], c: OR, jit: 0 });
        }
      }
    });
  const tente = (b, x, z, ry, c) =>
    b.group({ p: [x, 0, z], r: [0, ry, 0] }, b => {
      b.add(K.cone(1.45, 2.1, 6), { p: [0, 1.05, 0], c, c2: K.shade(c, 1.25), jit: 0.03 });
      b.add(K.cone(0.55, 1.25, 3), { p: [0, 0.6, 1.0], r: [0, PI, 0], s: [1, 1, 0.4], c: 0x3b2a16, jit: 0 });
      b.add(K.cyl(0.04, 0.04, 0.6, 4), { p: [0, 2.3, 0], c: BOISD, jit: 0 });
      b.add(K.box(0.4, 0.22, 0.02), { p: [0.2, 2.45, 0], c: OR, jit: 0 });
    });
  MODELS['vil.camp'] = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      b = K.make(491),
      col = [];
    // l'aire de terre battue, un liseré de pierres
    b.add(K.cyl(4.9, 5.05, 0.08, 24), { p: [0, 0.04, 0], c: 0x9a7a52, c2: 0xb08c60, jit: 0.04 });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * PI * 2;
      if (Math.cos(a) > 0.82) continue; // l'entrée, devant
      b.add(K.ico(0.2, 0), { p: [Math.sin(a) * 4.95, 0.1, Math.cos(a) * 4.95], c: PAL.stone, jit: 0.08 });
    }
    // la palissade de rondins, à l'arrière (un arc)
    for (let i = 0; i <= 14; i++) {
      const a = PI * 0.62 + (i / 14) * PI * 0.76,
        x = Math.sin(a) * 4.7,
        z = Math.cos(a) * 4.7,
        h = 1.6 + ((i * 7) % 3) * 0.12;
      b.add(K.cyl(0.15, 0.17, h, 5), { p: [x, h / 2, z], c: BOIS, c2: BOISL, jit: 0.04 });
      b.add(K.cone(0.15, 0.28, 5), { p: [x, h + 0.14, z], c: BOISL, jit: 0.03 });
    }
    b.add(K.box(6.4, 0.1, 0.1), { p: [0, 1.1, -4.55], c: BOISD, jit: 0 });
    // la tente, le râtelier, les mannequins (devant eux, les troupes)
    tente(b, -2.6, -2.4, 0.5, 0xf3ead2);
    col.push([-2.6, -2.4, 1.35]);
    ratelier(b, 2.5, -2.9, -0.45);
    col.push([2.5, -2.9, 0.9]);
    const mq = L >= 2 ? [-1.7, 0, 1.7] : [-0.9, 0.9];
    for (const x of mq) {
      mannequin(b, x, -0.6);
      col.push([x, -0.6, 0.38]);
    }
    if (L >= 2) {
      ratelier(b, 3.6, -0.6, -1.35);
      col.push([3.6, -0.6, 0.9]);
      // l'étendard du camp, au fond
      b.add(K.cyl(0.06, 0.07, 3.4, 5), { p: [0, 1.7, -3.7], c: BOISD, jit: 0 });
      b.add(K.box(0.9, 1.3, 0.03), { p: [0, 2.7, -3.68], c: L >= 5 ? OR : BLEU, c2: L >= 5 ? 0xfff0a0 : 0x4a6ac8, ch: L >= 5 ? 's' : 'm', jit: 0 });
      b.add(K.oct(0.12), { p: [0, 3.5, -3.7], c: OR, jit: 0 });
    }
    if (L >= 3) {
      // la tour de guet : quatre poteaux, une plate-forme, un garde-corps, un petit toit
      const tx = 3.2,
        tz = -3.0;
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) b.add(K.cyl(0.09, 0.11, 3.2, 5), { p: [tx + sx * 0.6, 1.6, tz + sz * 0.6], c: BOISD, jit: 0.03 });
      b.add(K.box(1.6, 0.14, 1.6), { p: [tx, 3.1, tz], c: BOIS, jit: 0.03 });
      for (const [dx, dz, w, d] of [[0, 0.75, 1.6, 0.08], [0, -0.75, 1.6, 0.08], [0.75, 0, 0.08, 1.6], [-0.75, 0, 0.08, 1.6]])
        b.add(K.box(w, 0.5, d), { p: [tx + dx, 3.4, tz + dz], c: BOISL, jit: 0.03 });
      b.add(K.cone(1.25, 0.9, 4), { p: [tx, 4.2, tz], r: [0, PI / 4, 0], c: ROUGE, c2: 0xe86a4f, jit: 0 });
      col.push([tx, tz, 1.0]);
    }
    if (L >= 4) {
      tente(b, -3.4, 0.4, -0.9, 0xd9503f);
      col.push([-3.4, 0.4, 1.3]);
    }
    if (L >= 5)
      for (const sx of [-1, 1]) {
        const x = sx * 2.4,
          z = 2.4;
        b.add(K.cyl(0.32, 0.18, 0.5, 7), { p: [x, 0.25, z], c: PAL.iron, jit: 0 });
        b.add(K.cone(0.28, 0.5, 6), { p: [x, 0.7, z], c: 0xff9d3c, c2: 0xffe08a, ch: 'g', jit: 0 });
        col.push([x, z, 0.35]);
      }
    // les places des troupes : deux rangs face aux mannequins (vers −Z), sur l'aire
    const troupes = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) troupes.push([(i - 1.5) * 1.15 + r * 0.55, 1.4 + r * 1.2]);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      porte: [0, 4.6],
      lab: [0, L >= 3 ? 5.6 : 4.4, -1],
      troupes,
      mannequins: mq.map(x => [x, -0.6]),
      rad: 5.0
    };
  };
}
