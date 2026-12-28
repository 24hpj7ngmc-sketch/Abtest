// LES OBJETS DE MARS : tout ce qui tient dans le sac de Premier jour sur Mars (28/12/2026), un petit modèle par objet, photographié par le jeu pour ses cases ; et ce qui traîne par terre (pierres, plante, tas).
// Mesures en mètres, posés au sol, taille d'une main ou d'un bras. Les noms sont ceux de SURVIE.OBJETS (jeux/mars/src/survie.js) : `objet.<nom>`. Le jeu lit CE fichier, le seul original.
{
  const PI = Math.PI,
    { sin, cos } = Math,
    mix = K.mix,
    C = { blanc: 0xe9ecef, gris: 0x9aa3ad, fonce: 0x3a414c, noir: 0x23272e, or: 0xffb02e, cyan: 0x58e0ff, orange: 0xff7a2a, vert: 0x58e08a, rouge: 0xff4030, roc: 0x8a3f2c, roc2: 0xc9744c, bois: 0xa9744a, bois2: 0xc89565, cuir: 0x8a5230, cuir2: 0xb8764a, violet: 0x9b5cff, acier: 0xb9c4d0, acier2: 0xe8eff6 },
    O = (k, nom, fait) => {
      MODELS['objet.' + k] = () => {
        const b = K.make(k.length * 5 + 2);
        fait(b);
        return { parts: [{ name: 'body', b }], bake: { ground: 0.12, groundH: 0.3, jit: 0.04 } };
      };
      Object.assign(MODELS['objet.' + k], { nom, categorie: 'Décors et nature', origine: { de: 'claude' } });
    },
    tour = (n, f) => {
      for (let i = 0; i < n; i++) f((i / n) * PI * 2, i);
    },
    eclat = (b, p, s, r, c, c2, ch = 's') => b.add(K.oct(0.2), { p, s, r, c, c2, ch });

  O('pierre', 'Pierre de Mars', b => {
    b.add(K.rock(0.26, 3, 1, 0.26), { p: [-0.12, 0.2, 0], s: [1.15, 0.85, 1], c: C.roc, c2: C.roc2, jit: 0.07 });
    b.add(K.rock(0.19, 8, 1, 0.26), { p: [0.24, 0.15, 0.1], c: C.roc, c2: C.roc2, jit: 0.07 });
    b.add(K.rock(0.13, 5, 1, 0.26), { p: [0.03, 0.1, 0.29], c: 0x74412f, c2: C.roc2, jit: 0.07 });
  });
  O('fibre', 'Botte de fibres', b => {
    tour(16, (a, i) => {
      const r = 0.05 + (i % 3) * 0.035,
        x = sin(a) * r,
        z = cos(a) * r;
      b.add(K.tube(K.curve([[x * 1.9, 0.02, z * 1.9], [x, 0.26, z], [x * 1.5, 0.5, z * 1.5], [x * 3.4, 0.74 - (i % 4) * 0.05, z * 3.4]], 8), [0.022, 0.024, 0.024, 0.022, 0.02, 0.018, 0.014, 0.008, 0], 5), { c: i % 2 ? 0x6f9c4a : 0x9cc466, c2: 0xd6e08a });
    });
    b.add(K.torus(0.115, 0.03, 5, 14), { p: [0, 0.27, 0], r: [PI / 2, 0, 0], c: C.orange });
    b.add(K.torus(0.11, 0.026, 5, 14), { p: [0, 0.32, 0], r: [PI / 2 + 0.12, 0, 0], c: C.orange });
  });
  O('fer', 'Minerai de fer', b => {
    b.add(K.rock(0.29, 12, 1, 0.26), { p: [0, 0.24, 0], s: [1.15, 0.95, 1], c: 0x5a4038, c2: 0x8a675a, jit: 0.06 });
    [[0.16, 0.36, 0.17], [-0.17, 0.33, 0.18], [0.02, 0.19, 0.29], [-0.27, 0.17, 0.06], [0.28, 0.2, 0.06], [-0.02, 0.5, 0.03], [0.12, 0.1, 0.25]].forEach((p, i) => b.add(K.rock(0.075 + (i % 3) * 0.014, 20 + i, 0, 0.2), { p, c: 0xe08a2a, c2: 0xffd27a, ch: 's' }));
  });
  O('charbon', 'Charbon', b => {
    [[-0.15, 0.15, 0, 0.2], [0.17, 0.13, 0.06, 0.17], [0, 0.1, 0.24, 0.13], [0.02, 0.34, 0, 0.16], [-0.06, 0.12, -0.2, 0.14]].forEach((q, i) => b.add(K.rock(q[3], 30 + i, 0, 0.3), { p: q.slice(0, 3), c: 0x1d1f24, c2: 0x4a4f5a, ch: 's', jit: 0.03 }));
  });
  O('cristal', 'Cristal de Mars', b => {
    b.add(K.rock(0.2, 6, 1, 0.3), { p: [0, 0.07, 0], s: [1.3, 0.5, 1.1], c: C.roc, c2: C.roc2 });
    eclat(b, [0, 0.36, 0], [0.75, 1.75, 0.75], [0, 0.4, 0.06], 0x2f9fd8, 0xc8f6ff);
    eclat(b, [0.19, 0.26, 0.05], [0.5, 1.2, 0.5], [0.1, 1, -0.45], 0x3fb4e6, 0xd8faff);
    eclat(b, [-0.18, 0.25, 0.07], [0.52, 1.15, 0.52], [0.1, 0.2, 0.5], 0x3fb4e6, 0xd8faff);
    eclat(b, [0.04, 0.2, 0.18], [0.42, 0.85, 0.42], [0.55, 0, 0], C.violet, 0xe2ceff);
  });
  O('glace', 'Bloc de glace', b => {
    b.add(K.box(0.42, 0.36, 0.36, 0.86, 0.9), { p: [-0.05, 0.18, 0], r: [0, 0.35, 0], c: 0x7fd0f0, c2: 0xf0fcff, ch: 's' });
    b.add(K.box(0.24, 0.2, 0.22, 0.8, 0.8), { p: [0.25, 0.1, 0.17], r: [0, -0.4, 0], c: 0x9fe4ff, c2: 0xffffff, ch: 's' });
    b.add(K.box(0.2, 0.17, 0.18, 0.75, 0.75), { p: [-0.02, 0.44, 0.02], r: [0, 0.9, 0.12], c: 0x9fe4ff, c2: 0xffffff, ch: 's' });
    for (let i = 0; i < 5; i++) b.add(K.sph(0.018, 5, 4), { p: [-0.16 + i * 0.06, 0.1 + ((i * 3) % 5) * 0.045, 0.185 - i * 0.022], c: 0xffffff });
  });
  O('graine', 'Graines', b => {
    b.add(K.lathe([[0.13, 0], [0.21, 0.06], [0.23, 0.17], [0.17, 0.29], [0.2, 0.35]], 14, { capB: true }), { c: C.cuir2, c2: 0xd8a878, jit: 0.05 });
    b.add(K.torus(0.178, 0.022, 5, 14), { p: [0, 0.285, 0], r: [PI / 2, 0, 0], c: C.orange });
    tour(9, (a, i) => b.add(K.sph(0.052, 7, 5), { p: [sin(a) * (i % 3) * 0.055, 0.35 + (i % 2) * 0.03, cos(a) * (i % 3) * 0.055], s: [0.8, 1.2, 0.6], r: [a, a, 0], c: 0xe0c060, c2: 0xfff0b0 }));
    b.add(K.tube(K.curve([[0, 0.38, 0], [0.01, 0.48, 0], [0.03, 0.55, 0.01]], 6), 0.014, 5), { c: 0x6fae4a });
    for (const s of [1, -1]) b.add(K.sph(0.07, 7, 5), { p: [0.03 + s * 0.07, 0.57, 0], s: [1.1, 0.3, 0.7], r: [0, 0, s * 0.5], c: 0x6fae4a, c2: 0xb8e07a });
    for (const p of [[0.3, 0.03, 0.1], [0.24, 0.03, 0.2], [-0.27, 0.03, 0.14]]) b.add(K.sph(0.05, 7, 5), { p, s: [1.2, 0.6, 0.8], c: 0xe0c060, c2: 0xfff0b0 });
  });
  const cotelette = (b, c, c2, gras) => {
    b.add(K.sph(0.26, 14, 9), { p: [-0.05, 0.16, 0], s: [1.15, 0.55, 0.92], c, c2, ch: 's', jit: 0.05 });
    b.add(K.torus(0.235, 0.045, 6, 16, PI * 1.25), { p: [-0.05, 0.17, 0], r: [PI / 2, 0, 1.2], s: [1.12, 0.9, 1], c: gras });
    b.add(K.cyl(0.042, 0.042, 0.3, 8), { p: [0.32, 0.17, 0], r: [0, 0, PI / 2], c: 0xf3e6cf });
    for (const s of [1, -1]) b.add(K.sph(0.062, 8, 6), { p: [0.48, 0.17, s * 0.042], c: 0xf3e6cf, c2: 0xffffff });
  };
  O('viande', 'Viande crue', b => {
    cotelette(b, 0xb5283a, 0xe8596a, 0xf6d3c0);
    for (const q of [[-0.14, 0.05], [0.02, -0.06], [-0.03, 0.12]]) b.add(K.tube([[q[0] - 0.07, 0.297, q[1]], [q[0], 0.303, q[1] + 0.02], [q[0] + 0.07, 0.293, q[1]]], 0.011, 4), { c: 0xf6d3c0 });
  });
  O('cuir', 'Cuir de rôdeur', b => {
    for (const [i, y] of [[0, 0.07], [1, 0.19]]) {
      b.add(K.cyl(0.085, 0.085, 0.62, 12), { p: [-0.09 + i * 0.1, y, (i - 0.5) * 0.06], r: [0, 0.12 - i * 0.2, PI / 2], c: C.cuir, c2: C.cuir2, jit: 0.08 });
      for (const s of [1, -1]) b.add(K.torus(0.048, 0.018, 5, 10), { p: [-0.09 + i * 0.1 + s * 0.312, y, (i - 0.5) * 0.06 - s * (i ? 0.025 : -0.037)], r: [0, PI / 2, 0], c: 0xe0b088 });
    }
    b.add(K.cyl(0.085, 0.085, 0.6, 12), { p: [-0.1, 0.07, 0.17], r: [0, 0.05, PI / 2], c: 0x9a5f38, c2: C.cuir2, jit: 0.08 });
    for (const x of [-0.24, 0.12]) b.add(K.torus(0.175, 0.016, 5, 16), { p: [x, 0.13, 0.05], r: [0, PI / 2, 0], s: [1, 0.85, 1], c: C.fonce });
  });
  O('fourrure', 'Fourrure de coureur', b => {
    b.add(K.sph(0.28, 14, 8), { p: [0, 0.13, 0], s: [1.15, 0.45, 0.95], c: 0xd98a35, c2: 0xf6c27a });
    for (let i = 0; i < 60; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i / 60);
      b.add(K.cone(0.036, 0.17, 4), { p: [sin(a) * r * 0.29, 0.15 + (1 - r * r) * 0.1, cos(a) * r * 0.24], r: [cos(a) * r * 1.3, 0, -sin(a) * r * 1.3], c: i % 4 ? 0xe09a45 : 0xb5642a, c2: 0xffe2b0 });
    }
    tour(4, (a, i) => b.add(K.cone(0.045, 0.16, 5), { p: [sin(a + 0.7) * 0.36, 0.07, cos(a + 0.7) * 0.3], r: [cos(a + 0.7) * 1.45, 0, -sin(a + 0.7) * 1.45], c: 0x6a3a68 }));
  });
  const fiole = (b, c, c2, haut = 0.34, r = 0.17) => {
    b.add(K.lathe([[r * 0.8, 0], [r, 0.04], [r, haut * 0.55], [r * 0.45, haut], [r * 0.42, haut + 0.09], [r * 0.55, haut + 0.11]], 14, { capB: true }), { c, c2, ch: 's' });
    b.add(K.cyl(r * 0.4, r * 0.44, 0.09, 10), { p: [0, haut + 0.13, 0], c: C.bois2 });
    b.add(K.torus(r * 0.47, 0.018, 5, 12), { p: [0, haut + 0.02, 0], r: [PI / 2, 0, 0], c: C.fonce, ch: 's' });
  };
  O('acide', 'Fiole d’acide', b => {
    fiole(b, 0x7fc21e, 0xe2ff7a);
    for (const q of [[0.09, 0.12, 0.13], [-0.06, 0.2, 0.145], [0.02, 0.07, 0.165], [-0.13, 0.1, 0.1]]) b.add(K.sph(0.024, 6, 5), { p: q, c: 0xf4ffc0, ch: 'g' });
    b.add(K.cone(0.075, 0.12, 3), { p: [0, 0.15, 0.172], s: [1, 1, 0.12], c: C.or });
  });
  O('gaz', 'Poche de gaz', b => {
    b.add(K.sph(0.24, 14, 10), { p: [0, 0.25, 0], s: [1, 0.95, 1], c: 0xd0506a, c2: 0xffb0b8, ch: 's' });
    for (const [x, y, z, r] of [[0.15, 0.32, 0.14, 0.05], [-0.16, 0.2, 0.13, 0.042], [0.03, 0.13, 0.19, 0.035], [-0.09, 0.4, 0.12, 0.036]]) b.add(K.sph(r, 8, 6), { p: [x, y, z], c: 0xf0d868, c2: 0xfff6b0, ch: 'g' });
    b.add(K.cyl(0.05, 0.08, 0.09, 9), { p: [0, 0.5, 0], c: 0xa83a52 });
    b.add(K.torus(0.056, 0.02, 5, 10), { p: [0, 0.52, 0], r: [PI / 2, 0, 0], c: C.orange });
    for (const [x, y, r] of [[0.03, 0.63, 0.045], [0.08, 0.73, 0.032]]) b.add(K.sph(r, 7, 5), { p: [x, y, 0], c: 0x9ab85a, c2: 0xd8e8a0 });
  });
  O('membrane', 'Membrane d’aile', b => {
    const P = [[0.02, 0.05, 0], [-0.36, 0.3, 0.02], [-0.24, 0.58, 0], [0.06, 0.68, -0.02], [0.36, 0.5, 0]];
    for (let i = 1; i < 4; i++) {
      const m = [(P[i][0] + P[i + 1][0]) * 0.42, (P[i][1] + P[i + 1][1]) * 0.42 + 0.02, 0];
      b.add(K.face([P[0], P[i + 1], m, P[i]], { dbl: true }), { c: 0x7a3ac8, c2: 0xc89aff });
      b.add(K.face([P[0], P[i + 1], m], { dbl: true }), { c: 0x6a2ab8, c2: 0xb888ff });
    }
    for (let i = 1; i < 5; i++) b.add(K.tube([P[0], P[i]], [0.028, 0.012], 6), { c: 0x45206e, ch: 's' });
    b.add(K.sph(0.055, 8, 6), { p: P[0], c: 0x45206e });
  });
  O('dent', 'Dents de requin', b => {
    [[-0.17, 0, 0.36, 0.1], [0.16, 0.05, 0.3, -0.25], [0, 0.2, 0.25, 0.5]].forEach(([x, z, h, r]) =>
      b.group({ p: [x, 0, z], r: [-0.12, r, r * 0.5] }, b => {
        b.add(K.prism([[-0.13, -0.035], [0.13, -0.035], [0.11, 0.035], [-0.11, 0.035]], h, { taper: 0.03, y0: 0.08 }), { c: 0xf2ead8, c2: 0xffffff, ch: 's' });
        b.add(K.box(0.27, 0.11, 0.095, 0.95, 0.8), { p: [0, 0.055, 0], c: 0xc8a888 });
      })
    );
  });
  O('ecaille', 'Écailles de dragon', b => {
    [[-0.15, 0.02, 0.35, 0], [0.16, 0.05, -0.3, 0.02], [0, 0.2, 0, 0.06]].forEach(([x, z, r, y], i) =>
      b.group({ p: [x, y, z], r: [-0.35, r, r * 0.4] }, b => {
        b.add(K.prism([[-0.14, 0], [0, -0.045], [0.14, 0], [0, 0.045]], 0.42, { taper: 0.05, y0: 0.03 }), { c: i === 1 ? 0xd8582a : 0x1f7a5a, c2: i === 1 ? 0xffb05a : 0x7ae0b0, ch: 's' });
        b.add(K.tube([[0, 0.03, 0.05], [0, 0.42, 0.006]], [0.018, 0.004], 5), { c: C.or, ch: 's' });
      })
    );
  });
  const lingot = (b, p, r = 0) => b.group({ p, r: [0, r, 0] }, b => {
    b.add(K.box(0.5, 0.14, 0.22, 0.86, 0.68), { p: [0, 0.07, 0], c: C.acier, c2: C.acier2, ch: 's' });
    b.add(K.box(0.22, 0.012, 0.07), { p: [0, 0.142, 0], c: C.gris, ch: 's' });
  });
  O('lingot', 'Lingots', b => {
    lingot(b, [0, 0, -0.13]);
    lingot(b, [0.02, 0, 0.13]);
    lingot(b, [0, 0.145, 0], 0.12);
  });
  O('plaque', 'Plaque de métal', b => {
    for (let i = 0; i < 2; i++)
      b.group({ p: [i * 0.05, 0.03 + i * 0.05, i * 0.03], r: [0, i * 0.16, 0] }, b => {
        b.add(K.box(0.66, 0.045, 0.48, 0.97, 0.97), { c: C.acier, c2: C.acier2, ch: 's' });
        for (const x of [-0.27, 0.27]) for (const z of [-0.18, 0.18]) b.add(K.cyl(0.026, 0.026, 0.025, 6), { p: [x, 0.03, z], c: C.orange, ch: 's' });
        b.add(K.box(0.4, 0.012, 0.03), { p: [0, 0.026, 0.05], c: C.gris, ch: 's' });
        b.add(K.box(0.4, 0.012, 0.03), { p: [0, 0.026, -0.05], c: C.gris, ch: 's' });
      });
  });
  O('clou', 'Clous', b => {
    for (let i = 0; i < 9; i++)
      b.group({ p: [((i % 3) - 1) * 0.13, 0.035 + ((i / 3) | 0) * 0.055, (((i * 7) % 3) - 1) * 0.1], r: [PI / 2 - 0.05, 0, i * 1.9] }, b => {
        b.add(K.cyl(0.021, 0.021, 0.34, 6), { c: C.acier, c2: C.acier2, ch: 's' });
        b.add(K.cone(0.021, 0.06, 6), { p: [0, -0.2, 0], r: [PI, 0, 0], c: C.acier, ch: 's' });
        b.add(K.cyl(0.052, 0.045, 0.026, 8), { p: [0, 0.18, 0], c: C.gris, ch: 's' });
      });
    b.group({ p: [0.1, 0, 0.25], r: [0.08, 0, -0.06] }, b => {
      b.add(K.cyl(0.024, 0.024, 0.34, 6), { p: [0, 0.23, 0], c: C.acier, c2: C.acier2, ch: 's' });
      b.add(K.cone(0.024, 0.07, 6), { p: [0, 0.035, 0], r: [PI, 0, 0], c: C.acier, ch: 's' });
      b.add(K.cyl(0.062, 0.052, 0.03, 8), { p: [0, 0.41, 0], c: C.gris, ch: 's' });
    });
  });
  O('legume', 'Légume de la serre', b => {
    b.add(K.lathe([[0.02, 0], [0.1, 0.12], [0.16, 0.28], [0.13, 0.37], [0.05, 0.4]], 14, { capT: true }), { p: [-0.02, 0, 0], r: [0, 0, 0.08], c: 0xe8642a, c2: 0xffa04a });
    for (const y of [0.14, 0.21, 0.28]) b.add(K.torus(0.075 + y * 0.27, 0.007, 4, 14, PI), { p: [-0.02 - y * 0.08, y, 0], r: [PI / 2, 0, 0], c: 0xb8481a });
    tour(7, (a, i) => b.add(K.tube(K.curve([[-0.05, 0.38, 0], [-0.05 + sin(a) * 0.06, 0.54, cos(a) * 0.06], [-0.05 + sin(a) * 0.17, 0.62 - (i % 2) * 0.05, cos(a) * 0.17]], 6), [0.016, 0.03, 0.036, 0.036, 0.03, 0.018, 0], 5), { c: 0x4f9a3a, c2: 0xa8dc6a }));
    b.add(K.sph(0.1, 10, 8), { p: [0.24, 0.1, 0.1], c: 0xd8405a, c2: 0xff8a90 });
    b.add(K.tube([[0.24, 0.19, 0.1], [0.27, 0.27, 0.1]], 0.012, 5), { c: 0x4f9a3a });
  });
  O('repas', 'Repas chaud', b => {
    b.add(K.lathe([[0.2, 0], [0.33, 0.05], [0.37, 0.09], [0.35, 0.095], [0.2, 0.05]], 18), { c: C.blanc, c2: 0xffffff });
    b.add(K.cyl(0.24, 0.24, 0.02, 16), { p: [0, 0.055, 0], c: 0xd8cfc0 });
    b.group({ p: [-0.02, 0.05, 0.02], s: 0.72 }, b => cotelette(b, 0x7a3218, 0xc8743a, 0xe8b070));
    for (let i = -1; i < 2; i++) b.add(K.box(0.02, 0.012, 0.24), { p: [-0.05 + i * 0.09, 0.263 - Math.abs(i) * 0.02, 0.02], r: [0, 0.4, 0], c: 0x3a1a10 });
    b.add(K.sph(0.05, 8, 6), { p: [0.14, 0.11, 0.2], c: 0x8fc25a, c2: 0xc8f08a });
    b.add(K.sph(0.045, 8, 6), { p: [0.2, 0.1, 0.13], c: 0x8fc25a, c2: 0xc8f08a });
    b.add(K.sph(0.055, 8, 6), { p: [-0.2, 0.11, 0.18], c: 0xe8642a, c2: 0xffa04a });
    for (const x of [-0.1, 0.06]) b.add(K.tube(K.curve([[x, 0.36, 0], [x + 0.05, 0.44, 0], [x - 0.02, 0.52, 0], [x + 0.03, 0.6, 0]], 9), 0.014, 5), { c: 0xffffff, ch: 'g' });
  });
  O('gourde', 'Gourde d’eau', b => {
    b.add(K.lathe([[0.13, 0], [0.18, 0.04], [0.19, 0.3], [0.14, 0.42], [0.07, 0.46], [0.07, 0.52]], 16, { capB: true, capT: true }), { c: 0x2f7fd0, c2: 0x8fd0ff, ch: 's' });
    b.add(K.cyl(0.193, 0.193, 0.07, 16), { p: [0, 0.2, 0], c: C.blanc });
    b.add(K.cyl(0.085, 0.085, 0.07, 10), { p: [0, 0.55, 0], c: C.orange });
    b.add(K.torus(0.07, 0.016, 5, 10, PI), { p: [0, 0.58, 0], c: C.fonce });
    b.add(K.tube(K.curve([[-0.15, 0.38, 0], [-0.32, 0.46, 0.04], [-0.33, 0.16, 0.1], [-0.19, 0.08, 0.08]], 12), 0.02, 5), { c: C.cuir });
    b.add(K.sph(0.05, 9, 7), { p: [0, 0.195, 0.185], s: [0.9, 1.25, 0.3], c: C.cyan });
  });
  O('bouteille', 'Bouteille d’oxygène', b => {
    b.add(K.lathe([[0.12, 0], [0.16, 0.035], [0.16, 0.46], [0.11, 0.57], [0.05, 0.61]], 16, { capB: true, capT: true }), { c: C.blanc, c2: 0xffffff });
    b.add(K.cyl(0.164, 0.164, 0.11, 16), { p: [0, 0.32, 0], c: C.cyan });
    b.add(K.cyl(0.164, 0.164, 0.025, 16), { p: [0, 0.23, 0], c: C.orange });
    b.add(K.cyl(0.04, 0.04, 0.09, 8), { p: [0, 0.65, 0], c: C.gris, ch: 's' });
    b.add(K.torus(0.065, 0.018, 5, 10), { p: [0, 0.71, 0], r: [PI / 2, 0, 0], c: C.orange });
    b.add(K.tube(K.curve([[0.03, 0.66, 0], [0.2, 0.68, 0.03], [0.27, 0.48, 0.05], [0.22, 0.34, 0.08]], 10), 0.018, 6), { c: C.noir });
    b.add(K.sph(0.065, 10, 7), { p: [0.21, 0.3, 0.1], s: [1, 0.85, 0.6], c: C.fonce, ch: 's' });
    b.add(K.cyl(0.042, 0.042, 0.02, 10), { p: [0.05, 0.655, 0.05], r: [PI / 2, 0, 0], c: C.blanc });
  });
  O('bandage', 'Bandage', b => {
    b.add(K.cyl(0.19, 0.19, 0.3, 18), { p: [-0.05, 0.19, 0], r: [PI / 2, 0, 0], c: 0xf3ece0, c2: 0xffffff });
    for (const r of [0.15, 0.1, 0.05]) b.add(K.torus(r, 0.009, 4, 16), { p: [-0.05, 0.19, 0.152], c: 0xc8bfb0 });
    b.add(K.box(0.36, 0.018, 0.3), { p: [0.13, 0.012, 0], c: 0xf3ece0, c2: 0xffffff });
    b.add(K.box(0.05, 0.02, 0.18), { p: [0.2, 0.014, 0], c: C.rouge });
    b.add(K.box(0.18, 0.02, 0.05), { p: [0.2, 0.016, 0], c: C.rouge });
  });
  O('antidote', 'Antidote', b => {
    b.group({ p: [0, 0.16, 0], r: [0, 0.3, 0.5] }, b => {
      b.add(K.cyl(0.09, 0.09, 0.36, 12), { c: 0x3fc8b8, c2: 0xb8fff0, ch: 's' });
      for (const y of [-0.12, 0, 0.12]) b.add(K.torus(0.091, 0.009, 4, 12), { p: [0, y, 0], r: [PI / 2, 0, 0], c: C.blanc });
      b.add(K.cyl(0.1, 0.1, 0.035, 12), { p: [0, 0.19, 0], c: C.blanc });
      b.add(K.cyl(0.028, 0.028, 0.16, 8), { p: [0, 0.28, 0], c: C.gris, ch: 's' });
      b.add(K.cyl(0.08, 0.08, 0.03, 12), { p: [0, 0.36, 0], c: C.orange });
      b.add(K.cone(0.05, 0.09, 10), { p: [0, -0.22, 0], r: [PI, 0, 0], c: C.blanc });
      b.add(K.cyl(0.007, 0.004, 0.17, 5), { p: [0, -0.34, 0], c: C.acier2, ch: 's' });
      b.add(K.box(0.035, 0.11, 0.02), { p: [0, 0, 0.09], c: C.rouge });
      b.add(K.box(0.11, 0.035, 0.02), { p: [0, 0, 0.09], c: C.rouge });
    });
  });
  // la tête et le manche d'un outil, de pierre ou de fer ; couché en travers, posé debout
  const manche = (b, fer) => {
    b.add(K.tube(K.curve([[0, 0, 0], [0.012, 0.4, 0], [0, 0.86, 0]], 8), 0.034, 7), { c: fer ? C.orange : C.bois, c2: fer ? 0xffa060 : C.bois2 });
    for (const y of [0.1, 0.16, 0.22]) b.add(K.torus(0.038, 0.012, 4, 8), { p: [0.004, y, 0], r: [PI / 2, 0, 0], c: fer ? C.noir : C.cuir });
  };
  const lien = (b, y) => { for (const r of [0.6, -0.6]) b.add(K.torus(0.062, 0.016, 5, 10), { p: [0, y, 0], r: [PI / 2, r, 0], c: 0xd8c08a }); };
  const incline = fait => b => b.group({ p: [-0.22, 0.02, 0], r: [0, 0, -0.5] }, fait);
  const tete = { pierre: { c: 0x74412f, c2: 0xd08a68, jit: 0.07 }, fer: { c: C.acier, c2: C.acier2, ch: 's' } };
  for (const [k, fer] of [['', 0], ['F', 1]]) {
    const T = fer ? tete.fer : tete.pierre;
    O('pioche' + k, fer ? 'Pioche de fer' : 'Pioche', incline(b => {
      manche(b, fer);
      for (const s of [1, -1]) b.add(K.tube(K.curve([[0, 0.8, 0], [s * 0.18, 0.79, 0], [s * 0.38, 0.66, 0]], 7), [0.075, 0.07, 0.066, 0.056, 0.045, 0.032, 0.017, 0], 5), T);
      fer ? b.add(K.box(0.12, 0.15, 0.13, 0.9, 0.9), { p: [0, 0.8, 0], c: C.fonce, ch: 's' }) : lien(b, 0.76);
    }));
    O('pelle' + k, fer ? 'Pelle de fer' : 'Pelle', incline(b => {
      manche(b, fer);
      b.add(K.prism([[-0.15, -0.02], [0.15, -0.02], [0.13, 0.03], [-0.13, 0.03]], 0.3, { y0: 0.74, taper: 1.08 }), T);
      b.add(K.prism([[-0.16, -0.02], [0.16, -0.02], [0.14, 0.032], [-0.14, 0.032]], 0.16, { y0: 1.04, taper: 0.2 }), T);
      b.add(K.tube([[0, 0.7, 0.02], [0, 0.94, 0.045]], [0.045, 0.012], 6), fer ? { c: C.fonce, ch: 's' } : T);
      if (!fer) lien(b, 0.72);
    }));
  }
  O('marteau', 'Marteau', incline(b => {
    manche(b, 0);
    b.add(K.box(0.36, 0.17, 0.17, 0.93, 0.93), { p: [0, 0.82, 0], c: C.fonce, c2: C.gris, ch: 's' });
    b.add(K.box(0.06, 0.19, 0.19), { p: [0.16, 0.82, 0], c: C.orange });
    b.add(K.cyl(0.04, 0.04, 0.02, 8), { p: [0, 0.915, 0], c: C.bois2 });
  }));
  // une combinaison, posée comme sur un cintre
  const combi = (b, c, c2, blinde) => {
    b.add(K.lathe([[0.13, 0.36], [0.17, 0.44], [0.15, 0.55], [0.21, 0.76], [0.17, 0.86], [0.075, 0.9]], 14, { capB: true, capT: true }), { s: [1.1, 1, 0.75], c, c2, jit: 0.05 });
    for (const s of [1, -1]) {
      b.add(K.tube(K.curve([[s * 0.19, 0.8, 0], [s * 0.29, 0.62, 0.02], [s * 0.31, 0.44, 0.05]], 6), [0.085, 0.08, 0.072, 0.066, 0.062, 0.06, 0.058], 8), { c, c2 });
      b.add(K.sph(0.06, 8, 6), { p: [s * 0.31, 0.4, 0.055], c: C.fonce });
      b.add(K.tube([[s * 0.085, 0.42, 0], [s * 0.1, 0.12, 0]], [0.095, 0.075], 9), { c, c2 });
      b.add(K.box(0.15, 0.1, 0.23, 0.85, 0.75), { p: [s * 0.1, 0.05, 0.03], c: C.fonce });
      if (blinde) {
        b.add(K.sph(0.12, 10, 7), { p: [s * 0.24, 0.8, 0], s: [1, 0.75, 1], c: C.acier, c2: C.acier2, ch: 's' });
        b.add(K.box(0.12, 0.13, 0.05, 0.85, 0.85), { p: [s * 0.1, 0.24, 0.085], c: C.acier, c2: C.acier2, ch: 's' });
      }
    }
    b.add(K.box(0.38, 0.05, 0.29), { p: [0, 0.44, 0], c: C.fonce, ch: 's' });
    b.add(K.box(0.08, 0.065, 0.03), { p: [0, 0.44, 0.155], c: C.or, ch: 's' });
    b.add(K.torus(0.095, 0.04, 6, 14), { p: [0, 0.9, 0], r: [PI / 2, 0, 0], c: blinde ? 0xe0a35a : C.orange });
    if (blinde) {
      b.add(K.box(0.3, 0.28, 0.08, 0.86, 0.7), { p: [0, 0.68, 0.12], c: C.acier, c2: C.acier2, ch: 's' });
      b.add(K.box(0.05, 0.2, 0.02), { p: [0, 0.68, 0.165], c: C.orange });
      tour(12, (a, i) => b.add(K.cone(0.035, 0.11, 5), { p: [sin(a) * 0.12, 0.94, cos(a) * 0.12], r: [cos(a) * 1.1, 0, -sin(a) * 1.1], c: i % 2 ? 0xe09a45 : 0xb5642a, c2: 0xffe2b0 }));
    } else for (const y of [0.56, 0.64, 0.72]) b.add(K.box(0.1, 0.012, 0.012), { p: [0, y, 0.135 + (y - 0.56) * 0.12], c: 0xf3e6cf });
  };
  O('combi', 'Combinaison de cuir', b => combi(b, C.cuir, C.cuir2, false));
  O('combiF', 'Combinaison blindée', b => combi(b, C.fonce, 0x6a7484, true));
  const sac = (b, c, c2, grand) => {
    b.add(K.box(0.42, 0.5, 0.26, 0.9, 0.84), { p: [0, 0.27, 0], c, c2, jit: 0.05 });
    b.add(K.sph(0.23, 14, 8, { t1: PI / 2 }), { p: [0, 0.48, 0], s: [0.95, 0.65, 0.66], c, c2 });
    b.add(K.box(0.3, 0.2, 0.09, 0.9, 0.85), { p: [0, 0.17, 0.155], c: K.mix(c, 0, 0.18), c2 });
    for (const s of [1, -1]) {
      b.add(K.box(0.04, 0.42, 0.025), { p: [s * 0.12, 0.36, 0.135], r: [-0.08, 0, 0], c: C.fonce });
      b.add(K.box(0.055, 0.045, 0.03), { p: [s * 0.12, 0.31, 0.15], c: C.or, ch: 's' });
      b.add(K.tube(K.curve([[s * 0.13, 0.5, -0.12], [s * 0.2, 0.38, -0.24], [s * 0.15, 0.08, -0.13]], 9), 0.024, 5), { c: C.fonce });
      if (grand) {
        b.add(K.cyl(0.085, 0.085, 0.26, 10), { p: [s * 0.25, 0.18, 0.02], c: K.mix(c, 0, 0.18), c2 });
        b.add(K.cyl(0.088, 0.088, 0.03, 10), { p: [s * 0.25, 0.3, 0.02], c: C.orange });
      }
    }
    if (grand) {
      b.add(K.cyl(0.085, 0.085, 0.52, 12), { p: [0, 0.7, 0], r: [0, 0, PI / 2], c: 0x6f9c4a, c2: 0xa8cc7a });
      for (const s of [1, -1]) b.add(K.torus(0.09, 0.014, 5, 12), { p: [s * 0.15, 0.7, 0], r: [0, PI / 2, 0], c: C.fonce });
    }
  };
  O('sacoche', 'Sac à dos', b => sac(b, C.cuir, C.cuir2, false));
  O('grandSac', 'Grand sac', b => b.group({ s: 1.12 }, b => sac(b, 0x4a5464, 0x8a98ac, true)));

  // ---- par terre : la plante à fibres, et le tas qu'une bête (ou le héros) laisse
  O('plante', 'Plante de Mars', b => {
    tour(13, (a, i) => {
      const r = 0.24 + (i % 3) * 0.12,
        h = 0.62 - (i % 3) * 0.13;
      b.add(K.tube(K.curve([[sin(a) * 0.05, 0, cos(a) * 0.05], [sin(a) * r * 0.45, h * 0.8, cos(a) * r * 0.45], [sin(a) * r * 1.35, h, cos(a) * r * 1.35]], 7), [0.03, 0.036, 0.038, 0.036, 0.03, 0.022, 0.012, 0], 4), { c: i % 2 ? 0x4f8a4a : 0x7fb45a, c2: 0xe0e88a });
    });
    for (const [x, y, z] of [[0.04, 0.74, 0.02], [-0.13, 0.62, 0.08], [0.12, 0.58, -0.1]]) {
      b.add(K.tube([[x * 0.3, 0.05, z * 0.3], [x, y, z]], 0.012, 4), { c: 0x7fb45a });
      b.add(K.sph(0.055, 7, 6), { p: [x, y, z], s: [1, 1.3, 1], c: 0xff8a3d, c2: 0xffe08a, ch: 'g' });
    }
  });
  O('butin', 'Butin', b => {
    b.add(K.lathe([[0.2, 0], [0.31, 0.09], [0.32, 0.24], [0.2, 0.42], [0.13, 0.46], [0.19, 0.54]], 14, { capB: true }), { c: C.cuir2, c2: 0xe0b088, jit: 0.07 });
    b.add(K.torus(0.145, 0.03, 5, 14), { p: [0, 0.45, 0], r: [PI / 2, 0, 0], c: C.orange });
    b.add(K.sph(0.15, 9, 6), { p: [0, 0.5, 0], s: [1, 0.35, 1], c: 0x4a2a1a });
    b.add(K.box(0.05, 0.16, 0.02), { p: [0, 0.2, 0.32], c: 0xf3e6cf });
    b.add(K.box(0.16, 0.05, 0.02), { p: [0, 0.2, 0.322], c: 0xf3e6cf });
  });
}
