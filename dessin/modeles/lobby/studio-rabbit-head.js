// Lapin roi (studio.rabbit-head) : la création « Rabbit head » du Studio (carte SQRVK3), faite par le Claude du dessinateur (07/12).
// La tête suit son dessin de face (dessin/images/divers/studio-SQRVK3-concept-face.png) ; le corps et les habits de roi sont improvisés (sa demande).
// À quoi ça sert : une statue du village, le Lapin roi debout sur son socle : couronne, grande cape rouge bordée d'hermine, sceptre d'or et globe.
// Un modèle de code ordinaire (cape drapée, robe tournée) : il n'a pas de ligne « .studio » ; sa ligne « .pourCarte » le rend à la carte
// SQRVK3 du Studio, où il arrive posé d'un bloc (étape Modèle).
// Face vers +Z, posé sur y = 0, environ 4,2 m de large (le socle) et 6 m de haut.
{
  const FOURRURE = 0xf4ecdc,
    ROSE = 0xf5a9bf,
    OR = 0xe0b34a,
    ROUGE = 0xb3263a,
    ROUGE_DEDANS = 0x6e1424,
    BLEU = 0x2d4a9e,
    HERMINE = 0xfbfbf7,
    NOIR = 0x22232a,
    MARBRE = 0xece6da,
    PIERRE = 0x8b93a1,
    RUBIS = 0xd42a4a,
    SAPHIR = 0x3d7be0,
    EMERAUDE = 0x2fae6a;
  const fou = { c: FOURRURE, ch: 's', jit: 0.03 },
    dor = { c: OR, ch: 's', jit: 0.04 },
    tis = c => ({ c, jit: 0.02 }),
    gem = c => ({ c, ch: 's', jit: 0 });
  // une pièce allongée d'un point à un autre (sa hauteur locale Y suit le segment)
  const entre = (a, b) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      L = Math.hypot(d[0], d[1], d[2]),
      u = d.map(x => x / L),
      rz = -Math.asin(u[0]),
      cz = Math.cos(rz);
    return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: [Math.atan2(u[2] / cz, u[1] / cz), 0, rz], L };
  };
  // la cape : une étoffe épaisse qui tombe des épaules en s'évasant, avec des plis ; ouverte devant
  const cape = () => {
    const th0 = 0.5,
      th1 = 2 * Math.PI - 0.5,
      N = 36,
      M = 10,
      ep = 0.07,
      yH = 3.12,
      yB = 0.92;
    const pt = (i, j, dedans) => {
      const t = 1 - j / M,
        a = th0 + (i / N) * (th1 - th0),
        // plus large en bas ; les plis se creusent vers le bas, et le bas des pans de devant s'écarte un peu
        devant = Math.cos(a) > 0 ? Math.cos(a) * 0.12 * t : 0,
        r = 0.74 + 0.72 * Math.pow(t, 0.85) + 0.07 * t * Math.sin(a * 9) + devant - ep * (dedans || 0),
        y = yH + (yB - yH) * t;
      return [r * Math.sin(a), y, r * Math.cos(a) * 0.92];
    };
    // un triangle, tourné pour que sa face regarde du côté n
    const tri = (v, A, B, C, n) => {
        const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
          e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]],
          x = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        if (x[0] * n[0] + x[1] * n[1] + x[2] * n[2] < 0) v.push(...A, ...C, ...B);
        else v.push(...A, ...B, ...C);
      },
      quad = (v, A, B, C, D, n) => {
        tri(v, A, B, C, n);
        tri(v, A, C, D, n);
      },
      dehors = (i, s) => {
        const a = th0 + ((i + 0.5) / N) * (th1 - th0);
        return [s * Math.sin(a), 0, s * Math.cos(a)];
      };
    const ext = [],
      int = [],
      bords = [];
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        quad(ext, pt(i, j, 0), pt(i + 1, j, 0), pt(i + 1, j + 1, 0), pt(i, j + 1, 0), dehors(i, 1));
        quad(int, pt(i, j, 1), pt(i + 1, j, 1), pt(i + 1, j + 1, 1), pt(i, j + 1, 1), dehors(i, -1));
      }
    // les tranches : le bas, le haut, les deux bords de devant
    for (let i = 0; i < N; i++) {
      quad(bords, pt(i, 0, 0), pt(i + 1, 0, 0), pt(i + 1, 0, 1), pt(i, 0, 1), [0, -1, 0]);
      quad(bords, pt(i, M, 0), pt(i + 1, M, 0), pt(i + 1, M, 1), pt(i, M, 1), [0, 1, 0]);
    }
    for (let j = 0; j < M; j++) {
      quad(bords, pt(0, j, 0), pt(0, j + 1, 0), pt(0, j + 1, 1), pt(0, j, 1), [Math.cos(th0), 0, -Math.sin(th0)]);
      quad(bords, pt(N, j, 0), pt(N, j + 1, 0), pt(N, j + 1, 1), pt(N, j, 1), [-Math.cos(th1), 0, Math.sin(th1)]);
    }
    // le chemin de la bordure d'hermine : bord gauche (du haut vers le bas), le bas, bord droit (du bas vers le haut)
    const bord = [];
    for (let j = M; j >= 0; j--) bord.push(pt(0, j, 0.5));
    for (let i = 1; i <= N; i++) bord.push(pt(i, 0, 0.5));
    for (let j = 1; j <= M; j++) bord.push(pt(N, j, 0.5));
    return { dehors: { v: ext, n: null }, dedans: { v: int, n: null }, tranches: { v: bords, n: null }, bord };
  };
  // la robe : un profil tourné (rayon, hauteur), du bas vers le haut
  const ROBE = [
    [0.92, 0.95],
    [1.0, 1.25],
    [1.02, 1.8],
    [0.98, 2.2],
    [0.88, 2.6],
    [0.68, 2.95],
    [0.42, 3.18]
  ];
  MODELS['studio.rabbit-head'] = ctx => {
    const b = K.make(11),
      D = Math.PI / 180;
    // ---------------------------------------------------------------- le socle
    // Socle : trois marches, de la pierre au marbre, un filet d'or et une plaque d'or devant
    b.add(K.cyl(2.1, 2.15, 0.3, 20), { p: [0, 0.15, 0], c: PIERRE, jit: 0.08 });
    b.add(K.cyl(1.85, 1.9, 0.3, 20), { p: [0, 0.45, 0], c: MARBRE, ch: 's', jit: 0.03 });
    b.add(K.cyl(1.65, 1.68, 0.3, 20), { p: [0, 0.75, 0], c: MARBRE, ch: 's', jit: 0.03 });
    b.add(K.torus(1.67, 0.04, 4, 32), { p: [0, 0.89, 0], r: [90 * D, 0, 0], ...dor });
    b.add(K.box(1.3, 0.2, 0.06), { p: [0, 0.45, 1.88], r: [-4 * D, 0, 0], ...dor });
    b.add(K.box(1.1, 0.06, 0.04), { p: [0, 0.45, 1.915], r: [-4 * D, 0, 0], c: 0xb8862f, jit: 0 });
    // ---------------------------------------------------------------- le corps et la robe
    // Pieds (fourrure), qui dépassent sous la robe
    for (const s of [1, -1]) b.add(K.sph(0.5, 12, 8), { p: [0.4 * s, 1.03, 0.5], s: [0.5, 0.3, 0.95], ...fou });
    // Robe bleu roi, ovale
    b.add(K.lathe(ROBE, 24, { capB: true, capT: true }), { s: [1, 1, 0.85], ...tis(BLEU) });
    // Galon d'or du bas, ceinture d'or, sa boucle et sa pierre
    b.add(K.torus(0.93, 0.05, 4, 32), { p: [0, 0.99, 0], r: [90 * D, 0, 0], s: [1, 0.85, 1], ...dor });
    b.add(K.torus(1.02, 0.07, 4, 32), { p: [0, 1.85, 0], r: [90 * D, 0, 0], s: [1, 0.85, 1], ...dor });
    b.add(K.box(0.34, 0.28, 0.08), { p: [0, 1.85, 0.9], ...dor });
    b.add(K.sph(0.08, 8, 6), { p: [0, 1.85, 0.95], s: [1, 1, 0.6], ...gem(RUBIS) });
    // Bande d'or devant la robe (du col à l'ourlet), et trois boutons d'or
    b.add(K.box(0.16, 0.85, 0.04), { p: [0, 1.4, 0.875], ...dor });
    for (const [y, z] of [
      [2.28, 0.82],
      [2.52, 0.77],
      [2.76, 0.66]
    ])
      b.add(K.sph(0.055, 8, 6), { p: [0, y, z], ...dor });
    // Bras du sceptre (manche bleue, poignet d'hermine, main), le bras droit du lapin (+X)
    {
      const e = entre([0.62, 2.88, 0.05], [1.18, 2.3, 0.45]);
      b.add(K.cyl(0.16, 0.19, e.L, 10), { p: e.p, r: e.r, ...tis(BLEU) });
      b.add(K.torus(0.15, 0.07, 6, 12), { p: [1.2, 2.28, 0.47], r: [e.r[0] + 90 * D, 0, e.r[2]], c: HERMINE, jit: 0.04 });
      b.add(K.sph(0.17, 10, 8), { p: [1.27, 2.2, 0.5], ...fou });
    }
    // Bras du globe : le bras gauche (−X), plié, la main tient le globe devant le ventre
    {
      const e = entre([-0.62, 2.88, 0.05], [-0.78, 2.3, 0.62]);
      b.add(K.cyl(0.16, 0.19, e.L, 10), { p: e.p, r: e.r, ...tis(BLEU) });
      b.add(K.torus(0.15, 0.07, 6, 12), { p: [-0.79, 2.28, 0.64], r: [e.r[0] + 90 * D, 0, e.r[2]], c: HERMINE, jit: 0.04 });
      b.add(K.sph(0.17, 10, 8), { p: [-0.78, 2.2, 0.72], s: [1, 0.85, 1], ...fou });
    }
    // Globe d'or dans la main gauche : la boule, son cerclage, la croix et une émeraude
    b.add(K.sph(0.24, 14, 10), { p: [-0.78, 2.5, 0.78], ...dor });
    b.add(K.torus(0.245, 0.03, 4, 20), { p: [-0.78, 2.5, 0.78], r: [90 * D, 0, 0], c: 0xb8862f, ch: 's', jit: 0 });
    b.add(K.torus(0.245, 0.03, 4, 20), { p: [-0.78, 2.5, 0.78], c: 0xb8862f, ch: 's', jit: 0 });
    b.add(K.sph(0.05, 8, 6), { p: [-0.78, 2.5, 1.02], ...gem(EMERAUDE) });
    b.add(K.box(0.06, 0.28, 0.06), { p: [-0.78, 2.86, 0.78], ...dor });
    b.add(K.box(0.18, 0.06, 0.06), { p: [-0.78, 2.9, 0.78], ...dor });
    // Sceptre d'or planté sur le socle : la hampe, ses anneaux, la coupe, le gros rubis et la pointe
    b.add(K.cyl(0.055, 0.065, 3.35, 10), { p: [1.27, 2.58, 0.5], ...dor });
    for (const y of [1.0, 1.6, 3.2, 3.9]) b.add(K.torus(0.075, 0.03, 4, 12), { p: [1.27, y, 0.5], r: [90 * D, 0, 0], ...dor });
    b.add(K.cyl(0.2, 0.06, 0.22, 12), { p: [1.27, 4.32, 0.5], ...dor });
    for (let k = 0; k < 4; k++) {
      const a = (k * 90 + 45) * D;
      b.add(K.cyl(0, 0.05, 0.22, 6), { p: [1.27 + 0.17 * Math.sin(a), 4.5, 0.5 + 0.17 * Math.cos(a)], ...dor });
    }
    b.add(K.sph(0.15, 12, 8), { p: [1.27, 4.55, 0.5], ...gem(RUBIS) });
    b.add(K.cyl(0, 0.05, 0.22, 6), { p: [1.27, 4.8, 0.5], ...dor });
    b.add(K.sph(0.035, 6, 4), { p: [1.27, 4.92, 0.5], ...dor });
    // ---------------------------------------------------------------- la cape
    {
      const C = cape();
      // Cape rouge (dehors vif, dedans sombre)
      b.add(C.dehors, { c: ROUGE, jit: 0.02 });
      b.add(C.dedans, { c: ROUGE_DEDANS, jit: 0.02 });
      b.add(C.tranches, { c: ROUGE_DEDANS, jit: 0 });
      // Bordure d'hermine tout autour (devant et en bas), et ses mouchetures noires
      b.add(K.tube(C.bord, 0.1, 8), { c: HERMINE, jit: 0.04 });
      for (let k = 2; k < C.bord.length - 1; k += 3) {
        const q = C.bord[k],
          r = Math.hypot(q[0], q[2] / 0.92) + 0.08;
        const a = Math.atan2(q[0], q[2] / 0.92);
        b.add(K.box(0.05, 0.12, 0.05), { p: [r * Math.sin(a), q[1] + 0.03, r * Math.cos(a) * 0.92], r: [0, a, 0], c: NOIR, jit: 0 });
      }
    }
    // Grand col d'hermine sur les épaules (il tient la cape), ses mouchetures, et l'agrafe d'or
    b.add(K.torus(0.62, 0.2, 8, 24), { p: [0, 3.1, -0.05], r: [90 * D, 0, 0], s: [1.05, 0.95, 1], c: HERMINE, jit: 0.04 });
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + 0.3;
      b.add(K.box(0.05, 0.1, 0.05), { p: [0.84 * Math.sin(a) * 1.05, 3.16, 0.84 * Math.cos(a) * 0.95 - 0.05], r: [0, a, 0], c: NOIR, jit: 0 });
    }
    // Chaîne d'or sur la poitrine, et son médaillon au rubis (à la place du nœud papillon du dessin)
    b.add(K.torus(0.5, 0.035, 4, 24), { p: [0, 2.88, 0.32], r: [62 * D, 0, 0], s: [1.1, 1, 1], ...dor });
    b.add(K.cyl(0.17, 0.17, 0.06, 14), { p: [0, 2.58, 0.8], r: [72 * D, 0, 0], ...dor });
    b.add(K.sph(0.08, 8, 6), { p: [0, 2.6, 0.85], s: [1, 1, 0.6], ...gem(RUBIS) });
    // ---------------------------------------------------------------- la tête (le dessin de face)
    // Cou
    b.add(K.cyl(0.45, 0.48, 0.6, 12), { p: [0, 3.35, -0.05], ...fou });
    // Arrière de la tête, crâne, joues
    b.add(K.sph(0.5, 14, 10), { p: [0, 4.15, -0.3], s: [2.0, 1.55, 1.25], ...fou });
    b.add(K.sph(0.5, 14, 10), { p: [0, 4.45, 0], s: [1.25, 1.6, 1.3], ...fou });
    for (const s of [1, -1]) b.add(K.sph(0.5, 14, 10), { p: [0.9 * s, 4.05, 0.15], s: [1.35, 1.2, 1.1], ...fou });
    // Museau, nez rose, et les deux dents
    b.add(K.sph(0.5, 12, 10), { p: [0, 3.6, 0.45], s: [0.72, 0.85, 0.62], ...fou });
    b.add(K.sph(0.5, 10, 8), { p: [0, 4.0, 0.68], s: [0.28, 0.2, 0.16], c: 0xf08aa6, ch: 's', jit: 0 });
    for (const s of [1, -1]) b.add(K.box(0.09, 0.14, 0.04), { p: [0.05 * s, 3.62, 0.75], r: [-12 * D, 0, 0], c: 0xffffff, ch: 's', jit: 0 });
    // Yeux en amande (blanc, pupille, reflet) et paupières mi-closes : le regard du roi
    for (const s of [1, -1]) {
      b.add(K.sph(0.5, 12, 10), { p: [0.3 * s, 4.42, 0.5], s: [0.3, 0.62, 0.16], c: 0xfbfbf7, ch: 's', jit: 0 });
      b.add(K.sph(0.5, 10, 8), { p: [0.29 * s, 4.32, 0.57], s: [0.15, 0.34, 0.08], c: NOIR, ch: 's', jit: 0 });
      b.add(K.sph(0.03, 6, 4), { p: [0.27 * s, 4.42, 0.61], c: 0xffffff, jit: 0 });
      b.add(K.sph(0.5, 12, 8), { p: [0.3 * s, 4.62, 0.52], s: [0.36, 0.42, 0.2], ...fou });
      // Sourcil fier, légèrement penché
      b.add(K.box(0.3, 0.05, 0.06), { p: [0.3 * s, 4.86, 0.57], r: [0, 0, -14 * s * D], c: 0xd8cfbd, jit: 0 });
    }
    // Moustaches : trois de chaque côté, fines et claires
    for (const s of [1, -1])
      for (const [ang, y0] of [
        [20, 3.9],
        [2, 3.82],
        [-18, 3.74]
      ]) {
        const a = ang * D,
          e = entre([0.3 * s, y0, 0.66], [(0.3 + 1.6 * Math.cos(a)) * s, y0 + 1.6 * Math.sin(a), 0.6]);
        b.add(K.cyl(0.012, 0.025, e.L, 5), { p: e.p, r: e.r, c: 0xcfc6b4, jit: 0 });
      }
    // Oreilles : elles montent puis retombent sur les côtés (le dessin), dos en fourrure, dedans rose
    for (const s of [1, -1]) {
      const e1 = entre([0.46 * s, 4.95, 0], [0.98 * s, 5.68, 0]),
        e2 = entre([1.72 * s, 5.2, 0], [0.84 * s, 5.66, 0]),
        f1 = entre([0.5 * s, 5.0, 0.08], [0.96 * s, 5.62, 0.08]),
        f2 = entre([1.62 * s, 5.22, 0.07], [0.88 * s, 5.6, 0.07]);
      b.add(K.sph(0.5, 12, 8), { p: e1.p, r: e1.r, s: [0.46, e1.L, 0.2], ...fou });
      b.add(K.sph(0.5, 12, 8), { p: e2.p, r: e2.r, s: [0.42, e2.L, 0.18], ...fou });
      b.add(K.sph(0.5, 10, 6), { p: f1.p, r: f1.r, s: [0.26, f1.L, 0.1], c: ROSE, jit: 0 });
      b.add(K.sph(0.5, 10, 6), { p: f2.p, r: f2.r, s: [0.24, f2.L, 0.1], c: ROSE, jit: 0 });
    }
    // ---------------------------------------------------------------- la couronne
    // Velours rouge dedans, bandeau d'or et son liseré d'hermine en bas
    b.add(K.dome(0.44, 14, 5), { p: [0, 5.3, 0], c: ROUGE, jit: 0.02 });
    b.add(K.cyl(0.5, 0.48, 0.3, 16, { open: true }), { p: [0, 5.3, 0], ...dor });
    b.add(K.cyl(0.47, 0.45, 0.3, 16, { open: true }), { p: [0, 5.3, 0], c: 0xb8862f, ch: 's', jit: 0 });
    b.add(K.torus(0.5, 0.07, 6, 20), { p: [0, 5.15, 0], r: [90 * D, 0, 0], c: HERMINE, jit: 0.04 });
    // Huit fleurons : grands et petits en alternance, une perle au bout
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2,
        h = k % 2 ? 0.2 : 0.34;
      b.add(K.cyl(0, 0.09, h, 4), { p: [0.48 * Math.sin(a), 5.45 + h / 2, 0.48 * Math.cos(a)], r: [0, a, 0], ...dor });
      b.add(K.sph(0.04, 6, 4), { p: [0.48 * Math.sin(a), 5.47 + h, 0.48 * Math.cos(a)], c: 0xfff6e0, ch: 's', jit: 0 });
    }
    // Pierres du bandeau : un saphir devant, des rubis sur les côtés, une émeraude derrière
    for (const [a, c] of [
      [0, SAPHIR],
      [60, RUBIS],
      [-60, RUBIS],
      [180, EMERAUDE]
    ])
      b.add(K.sph(0.07, 8, 6), { p: [0.5 * Math.sin(a * D), 5.3, 0.5 * Math.cos(a * D)], s: [1, 1, 0.6], r: [0, a * D, 0], ...gem(c) });
    // Arceaux d'or et petit globe à la croix sur le dessus
    b.add(K.torus(0.42, 0.03, 4, 16, Math.PI), { p: [0, 5.45, 0], c: OR, ch: 's', jit: 0 });
    b.add(K.torus(0.42, 0.03, 4, 16, Math.PI), { p: [0, 5.45, 0], r: [0, 90 * D, 0], c: OR, ch: 's', jit: 0 });
    b.add(K.sph(0.08, 8, 6), { p: [0, 5.92, 0], ...dor });
    b.add(K.box(0.04, 0.18, 0.04), { p: [0, 6.07, 0], ...dor });
    b.add(K.box(0.12, 0.04, 0.04), { p: [0, 6.09, 0], ...dor });
    return b;
  };
  MODELS['studio.rabbit-head'].nom = 'Lapin roi';
  MODELS['studio.rabbit-head'].origine = { de: 'app', dessin: 'divers/studio-SQRVK3-concept-face.png' };
  MODELS['studio.rabbit-head'].categorie = 'Studio';
  MODELS['studio.rabbit-head'].pourCarte = 'SQRVK3';
}
