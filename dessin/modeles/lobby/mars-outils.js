// PREMIER JOUR SUR MARS : ce que l'astronaute tient (demandes de Grand Dieu tout-puissant, 28/12/2026) : la pioche, la pelle, le marteau, et la main vide ; plus le trou de la pelle.
// Le poing et le bras sont ceux du marteau du jeu ('vm.marteau', aux couleurs du héros par ctx.H) : seuls les outils sont nouveaux, d'une même famille
// (manche blanc, caoutchouc noir, anneaux orange, un trait de lumière). Le manche suit +Y, l'avant de l'outil regarde −Z. ctx.seul : l'outil sans la main (vignettes de la roue).
{
  const PI = Math.PI,
    C = {
      acier: 0x59626d,
      clair: 0xb4bec8,
      vif: 0xe6edf2,
      orange: 0xff7a2a,
      noir: 0x1d2023,
      blanc: 0xe3e7ea,
      cyan: 0x58e0ff
    },
    couleur = c => (typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c);
  // la main du marteau, et le repère de son manche (retrouvé depuis sa première pièce)
  const main = ctx => {
    const src = MODELS['vm.marteau'](ctx).parts[0].b.items,
      gant = couleur((ctx && ctx.H && ctx.H.glove) || 0x6b655b);
    const O = K.mul(src[0].m, K.trs([0, -0.075, 0])),
      items = src.slice(src.findIndex(i => i.o.c === gant)),
      // la manche continue jusqu'au coude : sans elle, on en voyait le bout coupé pendant les grands gestes
      bout = K.make(67),
      q = d => [0.018 + 0.19 * d, -0.004 - 0.67 * d, 0.08 + 0.72 * d];
    bout.add(K.tube([q(0.13), q(0.3), q(0.8)], [0.038, 0.058, 0.072], 8), {
      c: couleur((ctx && ctx.H && ctx.H.sleeve) || 0x3a4047),
      jit: 0.05
    });
    items.push(Object.assign({}, bout.items[0], { m: K.mul(O, bout.items[0].m) }));
    return { O, items };
  };
  const rend = (b, hold) => ({ parts: [{ name: 'body', b }], bake: { ground: 0, jit: 0.04 }, hold });
  const enMain = (ctx, b, hold) => {
    if (ctx && ctx.seul) return rend(b, hold);
    const m = main(ctx);
    for (const i of b.items) i.m = K.mul(m.O, i.m);
    b.items.push(...m.items);
    return rend(b, hold);
  };
  // le manche commun, jusqu'à la hauteur h
  const manche = (b, h) => {
    b.add(K.cyl(0.0145, 0.0165, h + 0.1, 8), { p: [0, h / 2 - 0.05, 0], c: C.blanc, c2: 0xc3cad0, jit: 0.03 });
    b.add(K.cyl(0.0185, 0.0195, 0.17, 8), { p: [0, 0.004, 0], c: C.noir, c2: 0x2b2f33, jit: 0.04 });
    for (let i = -2; i < 3; i++) b.add(K.cyl(0.0199, 0.0199, 0.006, 8), { p: [0, i * 0.032, 0], c: 0x121416, jit: 0 });
    b.add(K.cyl(0.021, 0.024, 0.024, 8), { p: [0, -0.098, 0], c: C.orange });
    b.add(K.cyl(0.0172, 0.0172, 0.022, 8), { p: [0, h * 0.5, 0], c: C.orange });
    b.add(K.cyl(0.0172, 0.0172, 0.008, 8), { p: [0, h * 0.5 + 0.022, 0], c: C.cyan, ch: 'g', jit: 0 });
  };
  const fiche = (cle, nom) => Object.assign(MODELS[cle], { nom, categorie: 'Armes', origine: { de: 'claude' } });

  // ---- la pioche : une longue pointe courbe devant, une panne plate derrière
  MODELS['vm.pioche'] = ctx => {
    const b = K.make(62),
      Y = 0.4;
    manche(b, Y);
    b.add(K.cyl(0.021, 0.0185, 0.05, 8), { p: [0, Y - 0.036, 0], c: C.noir });
    b.add(K.box(0.044, 0.05, 0.074, 0.9, 0.9), { p: [0, Y, 0], c: C.orange, c2: 0xffa050, jit: 0.03 });
    b.add(K.box(0.05, 0.016, 0.05), { p: [0, Y, 0], c: C.acier, ch: 's' });
    b.add(K.cyl(0.013, 0.017, 0.018, 8), { p: [0, Y + 0.032, 0], c: C.acier, ch: 's' });
    const arc = [
      [0, Y + 0.004, -0.03],
      [0, Y, -0.085],
      [0, Y - 0.018, -0.145],
      [0, Y - 0.05, -0.198],
      [0, Y - 0.082, -0.232]
    ];
    b.add(K.tube(arc, [0.021, 0.0185, 0.015, 0.0105, 0.007], 6), { c: C.acier, c2: C.clair, ch: 's', jit: 0.04 });
    b.add(K.tube([arc[4], [0, Y - 0.104, -0.25]], [0.007, 0.0012], 6), { c: C.vif, ch: 's', jit: 0 });
    b.add(
      K.tube(
        [
          [0, Y + 0.004, 0.03],
          [0, Y, 0.075],
          [0, Y - 0.014, 0.12]
        ],
        [0.021, 0.018, 0.013],
        6
      ),
      { c: C.acier, c2: C.clair, ch: 's', jit: 0.04 }
    );
    b.group({ p: [0, Y - 0.026, 0.142], r: [0.45, 0, 0] }, b => {
      b.add(K.box(0.05, 0.016, 0.06), { c: C.acier, c2: C.clair, ch: 's' });
      b.add(K.box(0.058, 0.006, 0.018), { p: [0, 0, 0.034], c: C.vif, ch: 's', jit: 0 });
    });
    for (const s of [-1, 1])
      b.add(K.cyl(0.007, 0.007, 0.006, 6), { p: [s * 0.0235, Y, 0], r: [0, 0, PI / 2], c: C.clair, ch: 's' });
    return enMain(ctx, b, { p: [0.62, -0.36, -0.62], r: [-0.05, -0.12, -0.1] });
  };
  fiche('vm.pioche', 'La pioche de Mars');

  // ---- la pelle : une lame creuse à deux pans, le bord poli par le sable, un peu de terre rouge dessus
  MODELS['vm.pelleMars'] = ctx => {
    const b = K.make(63),
      Y = 0.36;
    manche(b, Y);
    b.add(K.cyl(0.024, 0.019, 0.075, 8), { p: [0, Y, 0], c: C.orange, c2: 0xffa050 });
    b.add(K.cyl(0.0255, 0.0255, 0.01, 8), { p: [0, Y + 0.036, 0], c: C.noir });
    const bord = [
      [0, 0],
      [0.074, 0.006],
      [0.088, 0.03],
      [0.086, 0.12],
      [0.07, 0.172],
      [0.036, 0.214],
      [0, 0.232]
    ];
    b.group({ p: [0, Y + 0.03, 0], r: [0, -1.35, 0.1] }, b => {
      for (const s of [-1, 1])
        b.group({ r: [0, s * 0.24, 0], s: [s, 1, 1] }, b => {
          b.add(K.prism(bord, 0.004), { r: [PI / 2, 0, 0], s: [1, 1, -1], c: C.vif, ch: 's', jit: 0.02 });
          b.add(
            K.prism(
              bord.map(q => [q[0] * 0.88, 0.006 + q[1] * 0.9]),
              0.009
            ),
            { p: [0, 0, 0.0025], r: [PI / 2, 0, 0], s: [1, 1, -1], c: C.acier, c2: C.clair, jit: 0.05 }
          );
          b.add(K.box(0.066, 0.009, 0.02), { p: [0.044, 0.004, 0.004], c: C.noir });
        });
      b.add(
        K.tube(
          [
            [0, 0, 0.004],
            [0, 0.07, 0.009],
            [0, 0.15, 0.003]
          ],
          [0.014, 0.01, 0.003],
          6
        ),
        { c: C.clair, ch: 's' }
      );
      for (const q of [
        [0.03, 0.15, 0.017],
        [-0.034, 0.12, 0.014],
        [0.012, 0.19, 0.012],
        [-0.02, 0.17, 0.016],
        [0.05, 0.1, 0.01]
      ])
        b.add(K.ico(q[2], 0), { p: [q[0], q[1], 0.007], s: [1.2, 1, 0.5], c: 0xb5512d, jit: 0.12 });
    });
    return enMain(ctx, b, { p: [0.62, -0.37, -0.64], r: [-0.12, 0.1, -0.06] });
  };
  fiche('vm.pelleMars', 'La pelle de Mars');

  // ---- le marteau : une grosse tête d'acier, une face de frappe orange, un arrache-clou derrière
  MODELS['vm.marteauMars'] = ctx => {
    const b = K.make(64),
      Y = 0.29;
    manche(b, Y);
    b.add(K.cyl(0.021, 0.0185, 0.04, 8), { p: [0, Y - 0.036, 0], c: C.noir });
    b.add(K.box(0.046, 0.054, 0.08, 0.92, 0.92), { p: [0, Y, 0], c: C.acier, c2: C.clair, ch: 's', jit: 0.03 });
    b.add(K.cyl(0.023, 0.026, 0.05, 8), { p: [0, Y, -0.06], r: [PI / 2, 0, 0], c: C.acier, ch: 's' });
    b.add(K.cyl(0.032, 0.032, 0.03, 8), { p: [0, Y, -0.092], r: [PI / 2, 0, 0], c: C.orange, c2: 0xffa050 });
    b.add(K.cyl(0.027, 0.027, 0.008, 8), { p: [0, Y, -0.11], r: [PI / 2, 0, 0], c: C.vif, ch: 's', jit: 0 });
    for (const s of [-1, 1])
      b.add(
        K.tube(
          [
            [s * 0.011, Y + 0.012, 0.034],
            [s * 0.012, Y + 0.004, 0.074],
            [s * 0.014, Y - 0.018, 0.108],
            [s * 0.016, Y - 0.046, 0.126]
          ],
          [0.0135, 0.0115, 0.008, 0.003],
          5
        ),
        { c: C.acier, c2: C.clair, ch: 's', jit: 0.02 }
      );
    for (const s of [-1, 1])
      b.add(K.cyl(0.008, 0.008, 0.006, 6), { p: [s * 0.024, Y, 0], r: [0, 0, PI / 2], c: C.cyan, ch: 'g', jit: 0 });
    return enMain(ctx, b, { p: [0.64, -0.33, -0.6], r: [-0.08, -0.12, -0.1] });
  };
  fiche('vm.marteauMars', 'Le marteau de Mars');

  // ---- la main vide : le poing ganté, sans rien dedans
  MODELS['vm.poing'] = ctx => {
    const b = K.make(65);
    b.items.push(...main(ctx).items);
    return rend(b, { p: [0.6, -0.4, -0.66], r: [0.05, -0.1, -0.05] });
  };
  fiche('vm.poing', 'La main de l’astronaute');

  // ---- le trou de la pelle : une couronne de terre remuée ; ctx.glace : la glace trouvée au fond
  MODELS['mars.trou'] = ctx => {
    const b = K.make(66);
    b.add(K.cyl(0.62, 0.5, 0.06, 9), { p: [0, 0.03, 0], c: 0x5a2416, jit: 0.05 });
    b.add(K.cyl(0.42, 0.34, 0.03, 9), { p: [0, 0.055, 0], c: 0x32130c, jit: 0.05 });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * 2 * PI + b.rnd() * 0.3,
        r = 0.6 + b.rnd() * 0.14,
        t = 0.13 + b.rnd() * 0.1;
      b.add(K.ico(t, 0), {
        p: [Math.cos(a) * r, 0.05, Math.sin(a) * r],
        s: [1.25, 0.75, 1],
        r: [0, a, 0],
        c: 0xb5512d,
        c2: 0xd2703f,
        jit: 0.1
      });
    }
    if (!ctx || ctx.glace !== false)
      for (const q of [
        [0, 0, 0.17, 0.2],
        [0.17, 0.1, 0.11, -0.4],
        [-0.15, 0.08, 0.12, 0.5],
        [0.03, -0.18, 0.1, 0.1]
      ])
        b.add(K.oct(q[2]), {
          p: [q[0], 0.1, q[1]],
          s: [0.7, 1.5, 0.7],
          r: [q[3], q[3] * 3, 0],
          c: 0x9fe4ff,
          c2: 0xe8fbff,
          ch: 's',
          jit: 0.05
        });
    return { parts: [{ name: 'body', b }], bake: { ground: 0, jit: 0.05 } };
  };
  Object.assign(MODELS['mars.trou'], {
    nom: 'Trou de pelle et sa glace',
    categorie: 'Décors et nature',
    origine: { de: 'claude' }
  });
}
