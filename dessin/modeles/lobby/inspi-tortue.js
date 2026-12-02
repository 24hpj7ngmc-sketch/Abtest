// =====================================================================================================================
// TORTUE-BOSQUET (inspi.tortue) : un visuel d'inspiration fait par le Claude du dessinateur le 02/12 (sa demande : « ajoute
// 2 ou 3 visuels créés par l'agent IA, pour l'inspiration »). Ce n'est pas une entité du jeu, ni un dessin du dessinateur.
// Type bois : une très vieille tortue qui porte un petit bois sur sa carapace. Carapace en plaques hexagonales brunes et
// moussues, bord en écailles, ventre crème ; tête basse au bec crochu, sourcils et barbe de mousse, yeux mi-clos ; quatre
// pattes en piliers aux ongles d'os. Sur le dos : un tapis d'herbe, deux arbres ronds, un pin, un petit sanctuaire de
// pierre au cristal vert qui brille, des champignons, des fleurs, des lianes qui pendent ; deux graines lumineuses
// flottent autour. Elle marche lentement (pattes croisées), hoche la tête, les arbres se balancent.
// Environ 5,4 m de long, 3,4 m de large, 4 m de haut avec les arbres. Rendu cel shading.
// =====================================================================================================================
{
  const C = {
    peau: 0x93a06a,
    peauD: 0x6f7c4e,
    plaque: 0x7a5a3a,
    plaque2: 0x6a4b2f,
    joint: 0x5a4128,
    ventre: 0xe3d3a8,
    bec: 0xd4b06a,
    ongle: K.PAL.boneD,
    mousse: K.PAL.moss,
    herbe: K.PAL.grass,
    herbeL: K.PAL.grassL,
    pierre: 0xa89c86,
    pierreL: 0xcbbfa6,
    toit: 0x9a3b2f,
    cristal: 0xa8ff6a,
    noir: K.PAL.black
  };
  // la carapace : un ellipsoïde (demi-axes A, B, Cz) centré à Y0
  const A = 1.6,
    B = 0.95,
    Cz = 1.95,
    Y0 = 1.35;
  const surCarapace = (th, ph, plus) => {
    const x = A * Math.sin(th) * Math.cos(ph),
      y = B * Math.cos(th),
      z = Cz * Math.sin(th) * Math.sin(ph);
    let n = [x / (A * A), y / (B * B), z / (Cz * Cz)];
    const l = Math.hypot(n[0], n[1], n[2]);
    n = [n[0] / l, n[1] / l, n[2] / l];
    return { p: [x + n[0] * plus, Y0 + y + n[1] * plus, z + n[2] * plus], n };
  };
  // la rotation qui couche l'axe Y d'une pièce le long de la normale n (ordre XYZ)
  const versNormale = n => [Math.atan2(n[2], n[1]), 0, -Math.asin(Math.max(-1, Math.min(1, n[0])))];
  // un arbre rond : tronc un peu tordu, houppier en trois boules facettées
  const arbreRond = (b, h, r) => {
    const tr = K.curve(
      [
        [0, -0.05, 0],
        [0.05, h * 0.45, 0.03],
        [-0.04, h, -0.02]
      ],
      6
    );
    b.add(K.tube(tr, [0.12, 0.09, 0.06], 6), { c: K.PAL.bark });
    b.add(K.ico(r, 1), { p: [0, h + r * 0.55, 0], c: K.PAL.leaf, c2: K.PAL.leafL, jit: 0.06 });
    b.add(K.ico(r * 0.72, 1), { p: [r * 0.62, h + r * 0.2, r * 0.25], c: K.PAL.leafD, c2: K.PAL.leaf, jit: 0.06 });
    b.add(K.ico(r * 0.66, 1), { p: [-r * 0.55, h + r * 0.3, -r * 0.3], c: K.PAL.leaf, c2: K.PAL.leafL, jit: 0.06 });
  };
  MODELS['inspi.tortue'] = () => {
    const corps = K.make(71),
      tete = K.make(72);
    // la carapace : le fond sombre (il fait les joints entre les plaques)
    corps.add(K.sph(1, 20, 12, { t1: Math.PI * 0.55 }), { p: [0, Y0, 0], s: [A, B, Cz], c: C.joint });
    // les plaques hexagonales, en trois anneaux sous le tapis d'herbe ; quelques-unes portent une tache de mousse
    [
      [0.98, 9],
      [1.2, 12],
      [1.43, 14]
    ].forEach(([th, n], k) => {
      for (let i = 0; i < n; i++) {
        const ph = ((i + (k % 2) * 0.5) / n) * Math.PI * 2,
          q = surCarapace(th, ph, 0.015),
          r = 0.34 - k * 0.02;
        corps.group({ p: q.p, r: versNormale(q.n) }, g => {
          g.add(K.cyl(r * 0.86, r, 0.1, 6), {
            r: [0, corps.rnd() * 1, 0],
            c: (i + k) % 3 ? C.plaque : C.plaque2,
            c2: K.shade(C.plaque, 1.25),
            jit: 0.05
          });
          if (corps.rnd() < 0.3) g.add(K.ico(r * 0.45, 0), { p: [0.05, 0.06, 0], s: [1, 0.35, 1], c: C.mousse });
        });
      }
    });
    // le bord : une couronne d'écailles qui penchent vers le bas
    for (let i = 0; i < 18; i++) {
      const ph = (i / 18) * Math.PI * 2,
        psi = Math.atan2(Math.sin(ph) / Cz, Math.cos(ph) / A);
      corps.group(
        { p: [(A + 0.06) * Math.cos(ph), Y0 - 0.04, (Cz + 0.06) * Math.sin(ph)], r: [0, Math.PI / 2 - psi, 0] },
        g =>
          g.add(K.box(0.6, 0.12, 0.34, 0.9, 0.8), {
            r: [0.38, 0, 0],
            c: i % 2 ? C.plaque : C.plaque2,
            c2: K.shade(C.plaque, 1.2)
          })
      );
    }
    // le ventre crème, dessous
    corps.add(K.sph(1, 14, 8), { p: [0, Y0 - 0.42, 0], s: [A * 0.84, 0.32, Cz * 0.86], c: 0xc29a52, c2: C.ventre });
    // le tapis d'herbe sur le dos, au bord irrégulier (touffes de mousse)
    corps.add(K.sph(1, 16, 8, { t1: Math.PI / 2 }), {
      p: [0, 2.0, -0.05],
      s: [1.12, 0.37, 1.4],
      c: C.herbe,
      c2: C.herbeL,
      jit: 0.05
    });
    for (let i = 0; i < 16; i++) {
      const ph = (i / 16) * Math.PI * 2 + corps.rnd() * 0.2,
        q = surCarapace(0.86, ph, 0.02);
      corps.add(K.ico(0.13 + corps.rnd() * 0.08, 0), {
        p: q.p,
        s: [1.3, 0.55, 1.3],
        r: versNormale(q.n),
        c: i % 2 ? C.mousse : C.herbe
      });
    }
    // le petit sanctuaire de pierre, devant à gauche : socle, niche sombre, toit rouge moussu, cristal vert qui brille
    corps.group({ p: [-0.42, 2.3, 0.6], r: [0, 0.35, 0] }, g => {
      g.add(K.box(0.62, 0.12, 0.52), { p: [0, 0.02, 0], c: C.pierre, c2: C.pierreL });
      g.add(K.box(0.44, 0.38, 0.36), { p: [0, 0.27, -0.02], c: C.pierreL, c2: 0xe0d6c0 });
      g.add(K.box(0.26, 0.26, 0.04), { p: [0, 0.26, 0.17], c: C.noir });
      g.add(K.oct(0.075), { p: [0, 0.27, 0.19], s: [1, 1.6, 1], c: C.cristal, ch: 'g' });
      g.add(K.box(0.66, 0.16, 0.58, 0.5, 0.45), { p: [0, 0.54, -0.02], c: C.toit, c2: K.shade(C.toit, 1.2) });
      g.add(K.ico(0.12, 0), { p: [0.1, 0.63, -0.05], s: [1.6, 0.5, 1.4], c: C.mousse });
      g.add(K.oct(0.05), { p: [0, 0.7, -0.02], s: [1, 1.5, 1], c: K.PAL.gold, ch: 's' });
      // deux pierres plates en chemin, devant
      g.add(K.cyl(0.1, 0.11, 0.04, 7), { p: [0.05, -0.02, 0.42], c: C.pierreL });
      g.add(K.cyl(0.08, 0.09, 0.04, 7), { p: [-0.08, -0.04, 0.64], c: C.pierreL });
    });
    // champignons et fleurs dans l'herbe
    [
      [0.3, 2.3, 0.95, 0.07, 0xd9503f],
      [0.42, 2.27, 1.03, 0.05, 0xd9503f],
      [-0.85, 2.2, -0.2, 0.06, 0xf3e6c8],
      [0.82, 2.18, -0.35, 0.05, 0xd9503f]
    ].forEach(([x, y, z, r, c]) => {
      corps.add(K.cyl(r * 0.35, r * 0.45, r * 1.3, 6), { p: [x, y + r * 0.55, z], c: C.ventre });
      corps.add(K.dome(r, 8, 3), { p: [x, y + r * 1.15, z], s: [1, 0.75, 1], c, c2: K.shade(c, 1.15) });
    });
    [
      [0.05, 2.33, 1.15, 0xffd93b],
      [-0.1, 2.34, 0.95, 0xffffff],
      [0.68, 2.25, 0.62, 0xff9ec4],
      [-0.65, 2.27, -0.75, 0xffd93b],
      [0.2, 2.36, -0.15, 0xff9ec4],
      [-0.25, 2.35, 0.1, 0xffffff]
    ].forEach(([x, y, z, c]) => {
      corps.add(K.cyl(0.008, 0.01, 0.12, 4), { p: [x, y + 0.04, z], c: K.PAL.leafD });
      corps.add(K.oct(0.04), { p: [x, y + 0.11, z], s: [1, 0.55, 1], c });
    });
    // les lianes qui pendent par-dessus le bord, avec leurs feuilles
    [0.35, 1.25, 2.3, 2.95, 3.6, 4.4, 5.3, 5.85].forEach((ph, i) => {
      const P = [0.88, 1.08, 1.28, 1.48].map(th => surCarapace(th, ph, 0.06).p),
        bas = P[P.length - 1];
      P.push([bas[0] * 1.02, bas[1] - 0.25 - (i % 3) * 0.12, bas[2] * 1.02]);
      const ch = K.curve(P, 10);
      corps.add(K.tube(ch, [0.028, 0.024, 0.02, 0.012], 4), { c: K.PAL.leafD });
      for (let j = 2; j < ch.length; j += 2)
        corps.add(K.oct(0.07), {
          p: ch[j],
          s: [1, 0.35, 0.55],
          r: [0, ph + j, 0.5],
          c: j % 4 ? K.PAL.leaf : K.PAL.leafL
        });
    });
    // la queue, courte et pointue
    corps.add(
      K.tube(
        K.curve(
          [
            [0, 1.05, -1.75],
            [0, 0.92, -2.15],
            [0.06, 0.7, -2.42]
          ],
          6
        ),
        [0.2, 0.12, 0.02],
        7
      ),
      { c: C.peau, c2: C.peauD }
    );
    // la tête : cou épais et ridé, tête basse et allongée, plaques sur le front, bec crochu couleur de corne, yeux mi-clos
    // sous des sourcils de mousse, barbe de mousse
    const cou = K.curve(
      [
        [0, 1.22, 1.4],
        [0, 1.16, 1.9],
        [0, 1.06, 2.25]
      ],
      6
    );
    tete.add(K.tube(cou, [0.36, 0.31, 0.27], 9), { c: C.peauD, c2: C.peau });
    for (let i = 0; i < 2; i++)
      tete.add(K.torus(0.31 - i * 0.03, 0.03, 5, 12), {
        p: [0, 1.17 - i * 0.05, 1.86 + i * 0.2],
        r: [0.1, 0, 0],
        c: C.peauD
      });
    tete.group({ p: [0, 1.06, 2.3], r: [0.12, 0, 0] }, g => {
      // le crâne, large, et le museau
      g.add(K.sph(1, 14, 10), { p: [0, 0.04, 0.28], s: [0.36, 0.3, 0.44], c: C.peauD, c2: C.peau });
      g.add(K.sph(1, 10, 8), { p: [0, 0, 0.62], s: [0.25, 0.22, 0.2], c: C.peau });
      // les plaques du front
      [
        [0, 0.31, 0.3, 0.12],
        [0.14, 0.27, 0.2, 0.09],
        [-0.14, 0.27, 0.2, 0.09],
        [0, 0.27, 0.48, 0.09]
      ].forEach(([x, y, z, r]) =>
        g.add(K.cyl(r * 0.85, r, 0.05, 6), {
          p: [x, y, z],
          r: [0.15, 0, -x * 1.8],
          c: C.plaque,
          c2: K.shade(C.plaque, 1.25)
        })
      );
      // le bec crochu (pointe vers le bas) et la mâchoire
      g.add(K.box(0.3, 0.15, 0.16, 0.85, 0.6), { p: [0, 0, 0.78], c: C.bec, c2: K.shade(C.bec, 1.15) });
      g.add(K.cone(0.075, 0.16, 6), { p: [0, -0.12, 0.84], r: [Math.PI, 0, 0], c: C.bec });
      g.add(K.box(0.26, 0.08, 0.14, 1, 0.75), { p: [0, -0.14, 0.7], c: K.shade(C.bec, 0.85) });
      for (const s of [1, -1]) {
        // la fente de la bouche et la narine
        g.add(K.box(0.025, 0.025, 0.34), { p: [0.2 * s, -0.08, 0.58], r: [0, 0.3 * s, 0], c: C.noir });
        g.add(K.sph(0.02, 6, 4), { p: [0.06 * s, 0.1, 0.8], c: C.noir });
        // l'œil mi-clos : la bille sombre, un reflet, la paupière lourde
        g.add(K.sph(0.085, 10, 8), { p: [0.27 * s, 0.1, 0.46], c: 0x2b2012, flat: false });
        g.add(K.sph(0.022, 6, 4), { p: [0.33 * s, 0.13, 0.52], c: 0xffffff, ch: 'g' });
        g.add(K.sph(0.1, 10, 6, { t1: Math.PI / 2 }), { p: [0.27 * s, 0.1, 0.46], r: [0.5, 0, -0.35 * s], c: C.peau });
        // les sourcils broussailleux en mousse, qui retombent vers l'arrière
        for (let i = 0; i < 4; i++)
          g.add(K.ico(0.09 - i * 0.012, 0), {
            p: [(0.22 + i * 0.08) * s, 0.24 - i * 0.04, 0.5 - i * 0.13],
            s: [1.3, 0.7, 1.3],
            c: i % 2 ? C.mousse : C.herbeL
          });
      }
      // la barbe de mousse sous le menton
      [
        [0, -0.18, 0.62, 0.42],
        [0.09, -0.17, 0.56, 0.34],
        [-0.09, -0.17, 0.56, 0.34],
        [0.17, -0.15, 0.46, 0.26],
        [-0.17, -0.15, 0.46, 0.26],
        [0.04, -0.2, 0.42, 0.3],
        [-0.05, -0.2, 0.4, 0.28]
      ].forEach(([x, y, z, h], i) =>
        g.add(K.cone(0.06, h, 6), {
          p: [x, y - h / 2, z],
          r: [Math.PI + 0.2, 0, x * 0.9],
          c: i % 2 ? C.mousse : C.herbe,
          c2: K.PAL.leafD
        })
      );
    });
    const parts = [
      { name: 'body', b: corps, anim: [{ k: 'pos', axis: 'y', amp: 0.035, sp: 2.6, abs: true }] },
      {
        name: 'tete',
        b: tete,
        parent: 'body',
        pivot: [0, 1.2, 1.5],
        anim: [
          { k: 'rot', axis: 'x', amp: 0.07, sp: 1.3, ph: 0.6 },
          { k: 'rot', axis: 'y', amp: 0.16, sp: 0.45 }
        ]
      }
    ];
    // les quatre pattes : des piliers à plis, trois ongles d'os ; elles avancent en croisé (avant droite avec arrière gauche)
    [
      [1, 1, 0],
      [-1, 1, Math.PI],
      [1, -1, Math.PI],
      [-1, -1, 0]
    ].forEach(([sx, sz, ph], i) => {
      const b = K.make(80 + i),
        x = 1.08 * sx,
        z = 1.12 * sz;
      b.add(K.cyl(0.33, 0.4, 1.15, 9), { p: [x, 0.62, z], c: C.peauD, c2: K.shade(C.peau, 1.1) });
      b.add(K.torus(0.36, 0.05, 5, 12), { p: [x, 0.5, z], r: [Math.PI / 2, 0, 0], c: C.peauD });
      b.add(K.torus(0.34, 0.045, 5, 12), { p: [x, 0.78, z], r: [Math.PI / 2, 0, 0], c: C.peauD });
      b.add(K.cyl(0.44, 0.46, 0.1, 9), { p: [x, 0.05, z], c: C.peauD });
      for (let k = -1; k <= 1; k++) {
        const a = k * 0.5 + (sz > 0 ? 0 : Math.PI);
        b.add(K.box(0.11, 0.1, 0.16, 0.7, 0.6), {
          p: [x + Math.sin(a) * 0.42, 0.05, z + Math.cos(a) * 0.42],
          r: [0, a, 0],
          c: C.ongle,
          c2: K.PAL.bone
        });
      }
      parts.push({
        name: 'patte' + i,
        b,
        parent: 'body',
        pivot: [x, 1.15, z],
        anim: [{ k: 'rot', axis: 'x', amp: 0.13, sp: 1.3, ph }]
      });
    });
    // les arbres : deux ronds et un pin, qui se balancent chacun à leur rythme
    const arbres = [
      [-0.35, 2.3, -0.5, b => arbreRond(b, 1.0, 0.5), 0.9, 0],
      [0.62, 2.22, -0.85, b => arbreRond(b, 0.75, 0.38), 1.1, 1.7],
      [
        0.55,
        2.26,
        0.28,
        b => {
          b.add(K.cyl(0.05, 0.08, 0.5, 6), { p: [0, 0.2, 0], c: K.PAL.barkD });
          [
            [0.36, 0.55, 0.62],
            [0.28, 0.5, 0.95],
            [0.18, 0.42, 1.25]
          ].forEach(([r, h, y], k) =>
            b.add(K.cone(r, h, 7), { p: [0, y, 0], r: [0, k * 0.4, 0], c: K.PAL.pineD, c2: K.PAL.pineL, jit: 0.05 })
          );
        },
        1.3,
        3.1
      ]
    ];
    arbres.forEach(([x, y, z, fn, sp, ph], i) => {
      const b = K.make(90 + i);
      b.group({ p: [x, y, z] }, fn);
      parts.push({
        name: 'arbre' + i,
        b,
        parent: 'body',
        pivot: [x, y, z],
        anim: [
          { k: 'rot', axis: 'z', amp: 0.045, sp, ph },
          { k: 'rot', axis: 'x', amp: 0.03, sp: sp * 0.7, ph: ph + 1 }
        ]
      });
    });
    // deux graines lumineuses qui flottent autour
    [
      [1.7, 2.9, 0.9, 0],
      [-1.5, 3.3, -1.1, 2.4]
    ].forEach((e, i) => {
      const b = K.make(95 + i);
      b.add(K.ico(0.07, 0), { p: [e[0], e[1], e[2]], c: 0xd8ff9a, ch: 'g' });
      b.add(K.oct(0.06), { p: [e[0] + 0.07, e[1] + 0.04, e[2]], s: [1.6, 0.25, 0.7], c: K.PAL.leafL });
      parts.push({
        name: 'graine' + i,
        b,
        pivot: [e[0], e[1], e[2]],
        anim: [
          { k: 'pos', axis: 'y', amp: 0.2, sp: 1.4, ph: e[3] },
          { k: 'rot', axis: 'y', amp: 1, sp: 1.2, spin: true }
        ]
      });
    });
    return { parts, bake: { ground: 0.35 } };
  };
  MODELS['inspi.tortue'].nom = 'Tortue-bosquet, type bois (inspiration)';
  MODELS['inspi.tortue'].inspiration = true;
  MODELS['inspi.tortue'].az = 40;
  MODELS['inspi.tortue'].el = 20;
  MODELS['inspi.tortue'].cel = true;
}
