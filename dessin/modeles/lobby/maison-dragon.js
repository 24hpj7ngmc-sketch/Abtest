// LA MAISON DU DRAGON (MODELS['cel.maison-dragon']) : la maison du joueur EST un dragon couché. On entre par sa gueule ouverte, ses yeux sont les fenêtres
// de la façade, la grande salle est dans son ventre (côtes d'os, foyer, lit, table, coffre). Demande de Grand Dieu tout-puissant, 25/12/2026.
// Mesures en mètres, porte vers +Z ; g = 1 + 0,2 × (niveau − 1), comme les autres géants du village : tout tient dans 21 × g autour du centre.
// ctx.lvl : 1 le dragon endormi (tête, corps d'écailles, queue) · 2 il pose ses pattes, le nid et ses œufs, les braseros · 3 les ailes repliées, le trésor,
//   les narines qui fument · 4 la tour sur son dos, les bannières · 5 les ailes ouvertes, la lave, le bébé dragon · 6 les trois têtes, l'or, le cœur de feu.
{
  const KIT = K;
  {
  // le lissage : une normale par sommet, moyenne des faces voisines qui se plient de moins de 62° ; les vraies arêtes (cube, croc) restent nettes
  const PLI = Math.cos((62 * Math.PI) / 180);
  const lisser = shape => {
    const v = shape.v,
      N = v.length / 9,
      fn = [],
      par = new Map(),
      cle = i => Math.round(v[i] * 2000) + ',' + Math.round(v[i + 1] * 2000) + ',' + Math.round(v[i + 2] * 2000),
      n = new Array(v.length);
    for (let t = 0; t < N; t++) {
      const i = t * 9,
        [a, b, c] = [v[i + 3] - v[i], v[i + 4] - v[i + 1], v[i + 5] - v[i + 2]],
        [d, e, f] = [v[i + 6] - v[i], v[i + 7] - v[i + 1], v[i + 8] - v[i + 2]],
        q = [b * f - c * e, c * d - a * f, a * e - b * d],
        l = Math.hypot(...q) || 1;
      fn.push([q[0] / l, q[1] / l, q[2] / l, l]);
      for (let k = 0; k < 9; k += 3) {
        const c2 = cle(i + k);
        if (!par.has(c2)) par.set(c2, []);
        par.get(c2).push(t);
      }
    }
    for (let i = 0; i < v.length; i += 3) {
      const f = fn[(i / 9) | 0],
        o = [0, 0, 0];
      for (const t of par.get(cle(i))) {
        const h = fn[t];
        if (f[0] * h[0] + f[1] * h[1] + f[2] * h[2] < PLI) continue;
        for (let k = 0; k < 3; k++) o[k] += h[k] * h[3];
      }
      const l = Math.hypot(...o) || 1;
      for (let k = 0; k < 3; k++) n[i + k] = o[k] / l;
    }
    return { v, n };
  };
  // le kit, en version lisse : les mêmes formes, un peu plus rondes, chaque pièce lissée, et les teintes presque unies comme les murs du village
  const K = Object.assign(Object.create(KIT), {
    cone: (a, h, n = 8, o) => KIT.cone(a, h, Math.max(n, 8), o),
    tube: (c, q, n = 8, o) => KIT.tube(c, q, Math.max(n, 9), o),
    sph: (a, w = 10, h = 7, o) => KIT.sph(a, Math.max(w, 10), Math.max(h, 7), o),
    make: g => {
      const b = KIT.make(g),
        poser = b.add;
      b.add = (f, o = {}) => poser(lisser(f), Object.assign({}, o, { flat: false, jit: (o.jit === undefined ? 0.05 : o.jit) * 0.25 }));
      return b;
    }
  });
  const PI = Math.PI;
  // une peau à facettes : les anneaux de points A[i][j] cousus l'un à l'autre (o.tour : l'anneau se referme ; o.bouts : les deux bouts sont fermés)
  const coudre = (A, o = {}) => {
    const v = [],
      t = (a, b, c) => v.push(...a, ...b, ...c),
      n = A[0].length,
      m = o.tour ? n : n - 1;
    for (let i = 0; i < A.length - 1; i++)
      for (let j = 0; j < m; j++) {
        const k = (j + 1) % n,
          [a, b, c, d] = [A[i][j], A[i][k], A[i + 1][k], A[i + 1][j]];
        if (o.dedans) t(a, c, b), t(a, d, c);
        else t(a, b, c), t(a, c, d);
      }
    if (o.bouts)
      for (const [R, s] of [
        [A[0], 1],
        [A[A.length - 1], 0]
      ])
        for (let j = 1; j < n - 1; j++) s ? t(R[0], R[j + 1], R[j]) : t(R[0], R[j], R[j + 1]);
    return { v, n: null };
  };
  // une écaille bombée au bout arrondi : E le haut (caché), A et C les côtés, D la pointe ; elle regarde du côté de `n`, bombée de h
  const ecaille = (v, E, A, D, C, n, h) => {
    const m = (a, b, t, k) => a.map((x, i) => x + (b[i] - x) * t + n[i] * h * k),
      ventre = m(m(A, C, 0.5, 0), D, 0.3, 1),
      R = [E, A, m(m(A, D, 0.55, 0), m(E, D, 0.62, 0), -0.3, 0.25), D, m(m(C, D, 0.55, 0), m(E, D, 0.62, 0), -0.3, 0.25), C],
      [a, b, c] = [R[1], R[2], ventre],
      u = b.map((x, i) => x - a[i]),
      w = c.map((x, i) => x - a[i]),
      s = (u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2];
    for (let i = 0; i < 6; i++) {
      const [q, k] = s > 0 ? [R[i], R[(i + 1) % 6]] : [R[(i + 1) % 6], R[i]];
      v.push(...ventre, ...q, ...k);
    }
  };
  // les écailles d'un tube (chemin c, rayons rc), nb par tour ; sens = 1 : la pointe vers la fin du chemin ; choix() rend le paquet où ranger chacune
  const ecailler = (c, rc, nb, sens, choix, de = 0, a = c.length - 1) => {
    const T = c[c.length - 1].map((x, i) => Math.abs(x - c[0][i])),
      ref = T[2] <= T[0] && T[2] <= T[1] ? [0, 0, 1] : T[0] <= T[1] ? [1, 0, 0] : [0, 1, 0],
      x3 = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
      nz = p => {
        const l = Math.hypot(...p) || 1;
        return p.map(x => x / l);
      };
    for (let i = de; i < a; i++) {
      const f = c[i + 1].map((x, k) => x - c[i][k]),
        u = nz(f),
        m = nz(x3(u, ref)),
        n = x3(m, u);
      for (let j = 0; j < nb; j++) {
        const an = ((j + (i % 2) / 2) / nb) * 2 * PI,
          h = PI / nb,
          dir = t => m.map((x, k) => x * Math.sin(t) + n[k] * Math.cos(t)),
          pt = (t, k, d) => {
            const q = dir(t);
            return c[i].map((x, e) => x + f[e] * 0.5 + q[e] * rc[i] * k + f[e] * d * sens);
          };
        ecaille(choix(), pt(an, 1.02, -0.75), pt(an - h * 1.22, 1.01, -0.05), pt(an, 1.13, 1.02), pt(an + h * 1.22, 1.01, -0.05), dir(an), rc[i] * 0.09);
      }
    }
  };
  // un feu qui monte le long de +Y : un cœur clair, et n langues qui s'enroulent autour ; h la hauteur, w la largeur, seed le dessin
  const feu = (b, h, w, n, seed) => {
    const q = KIT.rng(seed),
      G = { ch: 'g', jit: 0 },
      f = [0.55, 0.95, 1.15, 1.1, 0.9, 0.66, 0.42, 0.2, 0];
    b.add(K.tube(K.curve([[0, 0, 0], [0.12 * w, h * 0.3, 0.06 * w], [-0.1 * w, h * 0.55, 0], [0.05 * w, h * 0.78, 0]], 8), f.map(x => x * w * 0.62), 10), Object.assign({ c: 0xfff6c0, c2: 0xffb030 }, G));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI + q() * 0.5,
        l = h * (0.62 + 0.42 * q()),
        t = 0.9 + 0.7 * q(),
        P = [0, 0.25, 0.5, 0.75, 1].map(k => {
          const e = a + t * k,
            o = w * (0.38 + 0.52 * Math.sin(Math.min(1, k * 1.25) * PI * 0.62)) * (1 - 0.35 * k);
          return [Math.cos(e) * o, l * k, Math.sin(e) * o];
        });
      b.add(K.tube(K.curve(P, 8), f.map(x => x * w * (0.24 + 0.1 * q())), 8), Object.assign({ c: i % 3 ? 0xffa028 : 0xffc848, c2: i % 2 ? 0xf03a0c : 0xff6418 }, G));
    }
    for (let i = 0; i < n; i++) {
      const a = q() * 2 * PI,
        o = w * (0.5 + 0.6 * q());
      b.add(K.oct(w * (0.05 + 0.06 * q())), Object.assign({ p: [Math.cos(a) * o, h * (0.45 + 0.75 * q()), Math.sin(a) * o], c: 0xffd860, c2: 0xff7a20 }, G));
    }
  };
  // les teintes : la terre cuite du petit dragon devient rouge rubis, puis rubis et or
  const TON = [
    null,
    { e: 0xa8503c, e2: 0xc26a4c, f: 0x6e3328, corne: 0xcbbd9c },
    { e: 0xb04434, e2: 0xcc5e44, f: 0x6e2c26, corne: 0xd6c8a4 },
    { e: 0xb83a30, e2: 0xd6543c, f: 0x6c2424, corne: 0xe2d4ae },
    { e: 0xbe3030, e2: 0xe04c3a, f: 0x641e24, corne: 0xeaddb8 },
    { e: 0xc22630, e2: 0xea463a, f: 0x5a1822, corne: 0xf2e6c2 },
    { e: 0xb81c30, e2: 0xf0443c, f: 0x4c1220, corne: 0xffcf5a }
  ];
  // les teintes du village (CEL) : marbre, or, ardoise bleue, bleu nuit, vitrail violet
  const ROC = 0xddd6c9,
    ROCL = 0xfffaf0,
    ARD = 0x3f5d8a,
    ARDL = 0x5b7fb3,
    NUIT = 0x2a2f5a,
    NUITL = 0x3a3f72,
    VIT = 0x9c6bff,
    VITL = 0xd6bcff,
    CREME = 0xe8c890,
    OR = 0xe6b84a,
    ORL = 0xffd970,
    AMB = 0xffb040,
    BOIS = 0x7a4c2c;
  // une tête de dragon, tournée vers +Z, la charnière de la gueule en z = 0, longue de 12 ; o.ouvre : l'angle de la mâchoire du bas (0 : à plat, la gueule grande ouverte)
  const SECT = [
    // z, dessous, dessus, demi-largeur
    [-2.6, 3.4, 9.2, 4.3],
    [0.2, 3.9, 10.2, 4.9],
    [2.9, 4.3, 10, 4.3],
    [4.1, 4.4, 7.9, 3.7],
    [7.6, 5, 7.6, 2.9],
    [9.9, 5.2, 8.3, 2.8],
    [11.4, 5.6, 7.3, 1.9]
  ];
  const KFIN = K;
  const tete = (b, T, o) => {
    const K = o.maison ? KFIN : KIT; // les petites têtes, vues de loin : moins de facettes (le lissage reste)
    const { L, noeud } = o,
      anneau = ([z, y0, y1, w]) => {
        const h = y1 - y0,
          D = [[0.72, 0], [1, 0.22], [0.92, 0.62], [0.42, 1]];
        return D.map(([x, y]) => [x * w, y0 + y * h, z]).concat(D.slice().reverse().map(([x, y]) => [-x * w, y0 + y * h, z]));
      };
    noeud('la mâchoire du haut');
    const sect = [];
    for (const [i, c] of K.curve(SECT.map(q => [q[0], q[1], q[2]]), o.maison ? 24 : 14).entries()) sect.push([...c, K.curve(SECT.map(q => [q[3], 0, 0]), o.maison ? 24 : 14)[i][0]]);
    const rond = R => {
      // l'anneau (fermé) adouci deux fois : chaque coin est coupé au quart, comme une courbe
      let q = R;
      for (let t = 0; t < (o.maison ? 2 : 1); t++) q = q.flatMap((a, i) => [0.25, 0.75].map(k => a.map((x, j) => x + (q[(i + 1) % q.length][j] - x) * k)));
      return q;
    };
    b.add(coudre(sect.map(S => rond(anneau(S))), { tour: true, bouts: true }), { c: T.e, c2: T.e2, jit: 0.1 });
    noeud('la mâchoire du bas');
    b.group({ r: [o.ouvre || 0, 0, 0] }, () => {
      const J = [[-2.6, 4.4], [1, 4.2], [4, 3.7], [7.6, 3], [9.8, 2.5], [10.8, 1.5]].map(([z, w]) => [[w * 0.8, 0, z], [w, 0.35, z], [w * 0.9, 0.72, z], [-w * 0.9, 0.72, z], [-w, 0.35, z], [-w * 0.8, 0, z]]);
      b.add(coudre(J, { tour: true, bouts: true }), { c: CREME, c2: T.e, jit: 0.08 });
      const lg = K.curve([[-2.6, 0.62, 1.8], [2, 0.7, 1.7], [6, 0.78, 1.5], [9, 0.72, 1.25], [11, 0.5, 1]], 14).map(([z, y, w]) =>
        Array.from({ length: 13 }, (_, j) => {
          const t = (j / 12) * PI,
            x = Math.cos(t);
          return [x * w, y + 0.2 * Math.pow(Math.sin(t), 0.6) - 0.17 * Math.exp(-x * x * 26), z];
        })
      );
      b.add(coudre(lg), { c: 0xc8344e, c2: 0xf07a8c, jit: 0.02 });
      for (const s of [1, -1]) b.add(K.tube(K.curve([[s * 0.42, 0.5, 10.8], [s * 0.62, 0.4, 12], [s * 1.05, 0.22, 13], [s * 1.7, 0.42, 13.7]], 9), [0.56, 0.54, 0.5, 0.45, 0.39, 0.32, 0.24, 0.16, 0.08, 0], 9), { c: 0xc8344e, c2: 0xf07a8c, jit: 0.02 });
      for (const s of [1, -1])
        for (let i = 0; i < 6; i++) {
          const z = 2.6 + i * 1.35,
            w = 3.62 - i * 0.26;
          b.add(K.cone(0.3, 1, 5), { p: [s * w, 1.1, z], r: [0, 0, s * 0.12], s: [1, i === 5 ? 1.7 : 0.9 + 0.2 * (i % 2), 1], c: 0xf6eedb, c2: 0xfffaf0, jit: 0.03 });
        }
    });
    noeud('les rides et les cicatrices');
    const anneaux = sect.map(S => rond(anneau(S))),
      NA = anneaux[0].length,
      // un point de la peau : z le long de la tête, p le tour (0 la lèvre droite, 2 la joue, 3,5 le dessus, 7 la lèvre gauche)
      peauT = (z, p) => {
        let i = 0;
        while (i < sect.length - 2 && sect[i + 1][0] < z) i++;
        const t = Math.max(0, Math.min(1, (z - sect[i][0]) / (sect[i + 1][0] - sect[i][0]))),
          q = (((p - 0.375) / 8) * NA + NA) % NA,
          j = Math.floor(q),
          f = R => R[j].map((x, k) => x + (R[(j + 1) % NA][k] - x) * (q - j)),
          [a, c] = [f(anneaux[i]), f(anneaux[i + 1])];
        return a.map((x, k) => x + (c[k] - x) * t);
      },
      trait = (P, ep, op) => {
        const c = K.curve(P.map(q => [q[0], q[1], 0]), 9).map(q => peauT(q[0], q[1]));
        b.add(KIT.tube(c, c.map((_, i) => ep * Math.pow(Math.sin((0.06 + 0.88 * (i / 9)) * PI), 0.7)), 5), op);
      },
      RIDE = { c: K.mix(T.f, T.e, 0.35), jit: 0 },
      VEINE = { c: K.mix(T.f, 0x4a1040, 0.45), jit: 0 };
    for (const m of [p => p, p => 7 - p]) {
      for (let i = 0; i < 6; i++) trait([[5 + i * 0.8, m(1.75 + 0.05 * i)], [5.35 + i * 0.8, m(2.45)], [5.05 + i * 0.8, m(3.15)]], 0.13, RIDE);
      trait([[10.4, m(2.2)], [9.4, m(1.75)], [8.2, m(1.2)]], 0.15, RIDE);
      for (let i = 0; i < 3; i++) trait([[0.7 + i * 0.75, m(0.75)], [1.35 + i * 0.75, m(1.25)], [1.05 + i * 0.75, m(1.8)]], 0.15, RIDE);
      trait([[-1, m(0.3)], [3, m(0.3)], [7, m(0.32)], [11, m(0.4)]], 0.24, { c: K.mix(T.f, 0x8a2038, 0.4), c2: K.mix(T.e2, 0xe07080, 0.3), jit: 0 });
      trait([[-1.8, m(2.75)], [-0.6, m(2.3)], [0.8, m(2.2)], [2.2, m(1.7)]], 0.12, VEINE);
      if (!o.maison) continue; // les petites têtes, vues de loin, s'arrêtent là
      trait([[-0.6, m(2.3)], [0, m(1.8)], [0.2, m(1.2)]], 0.09, VEINE);
      trait([[0.8, m(2.2)], [1.4, m(2.6)], [2, m(2.65)]], 0.08, VEINE);
      trait([[7.6, m(2)], [6.6, m(1.6)], [5.4, m(1.5)], [4.4, m(1.1)]], 0.085, VEINE);
      trait([[6.6, m(1.6)], [6.2, m(1.15)], [5.4, m(0.9)]], 0.07, VEINE);
    }
    if (o.maison)
      for (let i = 0; i < 4; i++) {
        // trois griffures sur la joue droite, et une vieille coupure en travers du museau
        const P = i < 3 ? [[6.3 + i * 0.75, 2.35], [5.5 + i * 0.75, 1.65], [5 + i * 0.75, 0.85]] : [[9, 4.9], [8.4, 3.9], [7.4, 2.9]];
        trait(P.map(q => [q[0] - 0.13, q[1] - 0.05]), 0.17, { c: K.mix(T.f, 0x2a0810, 0.35), jit: 0 });
        trait(P, 0.2, { c: 0xe89a88, c2: 0xf8c8b4, jit: 0 });
      }
    if (!o.maison) b.add(K.sph(1, 14, 10), { p: [0, 6.3, -2.4], s: [3.35, 2.95, 1.9], c: T.e, c2: T.e2, jit: 0.04 });
    noeud('les joues et les crocs');
    for (const s of [1, -1]) {
      b.add(K.sph(1, 14, 10), { p: [s * 3.85, 2.9, -0.8], s: [1.15, 3.3, 2.1], c: T.f, c2: T.e, jit: 0.04 });
      b.add(coudre([[[s * 4, 0.6, 0.6], [s * 3.9, 2.4, 1.3], [s * 4.1, 4.6, 0.6]], [[s * 3.8, 0.6, 2.6], [s * 3.3, 2.4, 1.4], [s * 3.9, 4.6, 2.8]]]), { c: 0xb8465a, jit: 0.05 });
      b.add(coudre([[[s * 3.8, 0.6, 2.6], [s * 3.3, 2.4, 1.4], [s * 3.9, 4.6, 2.8]], [[s * 4, 0.6, 0.6], [s * 3.9, 2.4, 1.3], [s * 4.1, 4.6, 0.6]]]), { c: 0xb8465a, jit: 0.05 });
      for (let i = 0; i < 7; i++) {
        const z = 3.2 + i * 1.12,
          w = K.mix([3.0, 0, 0], [1.85, 0, 0], i / 6)[0],
          h = i === 5 ? 2.3 : 0.9 + 0.25 * (i % 2);
        b.add(K.cone(i === 5 ? 0.42 : 0.28, h, 5), { p: [s * w, 4.35 + 0.135 * z - h / 2 + 0.1, z], r: [PI, 0, 0], c: 0xf6eedb, c2: 0xfffaf0, jit: 0.03 });
      }
      b.add(K.cone(0.22, 0.75, 5), { p: [s * 0.6, 5.2, 11], r: [PI, 0, 0], c: 0xfffaf0, jit: 0.03 });
    }
    noeud('les yeux');
    for (const s of [1, -1]) {
      b.group({ p: [s * 2.75, 8.5, 3.62], r: [-0.32, s * 0.5, s * 0.22] }, () => {
        b.add(K.sph(1, 10, 6), { s: [1.42, 0.92, 0.42], c: 0x2a1418, jit: 0 });
        b.add(K.sph(1, 10, 6), { p: [0, 0, 0.14], s: [1.2, 0.7, 0.4], c: 0xff9a20, c2: 0xffdf70, ch: 'g', jit: 0 });
        b.add(K.sph(1, 6, 6), { p: [0, 0, 0.32], s: [0.17, 0.66, 0.28], c: 0x1c0a0c, jit: 0 });
        // les cernes
        for (const [R, q] of [[1.36, 0.14], [1.62, 0.11]]) b.add(KIT.torus(R, q, 6, 14, PI), { p: [0, 0.02, 0], r: [0.15, 0, PI], s: [1.05, 0.72, 1], c: K.mix(T.f, T.e, 0.35), jit: 0 });
        // l'arcade : une grosse plaque qui lui donne l'air fier ; au niveau 1, il dort à moitié (la paupière est basse)
        b.add(K.sph(1, 14, 8), { s: [1.85, 0.44, 0.8], p: [0, 1.02 - (L < 2 && o.maison ? 0.3 : 0), 0.25], r: [0.25, 0, 0], c: T.f, c2: T.e2, jit: 0.06 });
      });
      // les narines
      b.add(K.sph(1, 8, 5), { p: [s * 1.15, 7.75, 10.35], r: [0.5, s * 0.3, 0], s: [0.62, 0.5, 0.6], c: T.e2, jit: 0.05 });
      b.add(K.sph(1, 8, 5), { p: [s * 1.2, 7.78, 10.72], r: [0.5, s * 0.3, 0], s: [0.36, 0.3, 0.36], c: 0x2a1014, jit: 0 });
    }
    noeud('les cornes');
    const c = 0.72 + 0.1 * L,
      or = L >= 6;
    for (const s of [1, -1]) {
      const corne = (p, d, r) =>
        b.add(KIT.tube(K.curve(p, 18), Array.from({ length: 19 }, (_, i) => r * (1 - i / 18) * (i > 1 && i < 14 && i % 2 ? 1.13 : 1)), o.maison ? 9 : 7), { c: K.mix(T.corne, T.f, 0.45), c2: or ? ORL : T.corne, ch: or ? 's' : 'm', jit: 0.05 });
      corne([[s * 2.3, 9.6, 0.4], [s * (2.6 + c), 10.4 + 1.6 * c, -1.4 * c], [s * (2.8 + 2.4 * c), 10.6 + 3.4 * c, -4.2 * c], [s * (2.4 + 2.6 * c), 11 + 5.4 * c, -5 * c]], 0, 0.95);
      if (L >= 3) corne([[s * 4.2, 8, -0.4], [s * (4.4 + 1.2 * c), 8.2 + 0.5 * c, -1.4 * c], [s * (4.6 + 2.2 * c), 8.4 + 1.9 * c, -2.6 * c]], 0, 0.6);
      for (let i = 0; i < 3; i++)
        b.add(K.cone(0.5, 1, 4), { p: [s * (4.7 + 0.5 * c), 6.7 - i * 1.7, -1.4 - 0.25 * i], r: [-0.7, 0, -s * (1.15 + 0.2 * i)], s: [1, (2.5 - 0.45 * i) * c, 0.55], c: T.f, c2: T.corne, jit: 0.05 });
    }
    // les plaques du museau et du front
    for (let i = 0; i < 5; i++) {
      const z = 4.9 + i * 1.12;
      b.add(K.sph(1, 12, 7), { s: [0.82 - i * 0.07, 0.3, 0.72], p: [0, 7.85 + (i > 3 ? 0.35 : 0), z], r: [-0.12, 0, 0], c: T.e, c2: T.e2, jit: 0.1 });
    }
    for (let i = 0; i < 3; i++) b.add(K.box(0.5, 1.7, 1.5, 0.1, 0.05), { p: [0, 10.7, 2 - i * 1.6], r: [-0.5, 0, 0], s: 0.75 + 0.2 * i, c: T.f, c2: T.corne, jit: 0.05 });
    if (o.paupieres)
      for (const s of [1, -1])
        o.paupieres(q => q.group({ p: [s * 2.75, 8.5, 3.62], r: [-0.32, s * 0.5, s * 0.22] }, () => {
          q.add(K.sph(1, 14, 9), { p: [0, 0, 0.17], s: [1.36, 0.84, 0.54], c: T.e, c2: T.e2, jit: 0.04 });
          q.add(KIT.torus(1.02, 0.1, 5, 12, PI), { p: [0, -0.2, 0.36], r: [0.35, 0, PI], s: [1.05, 0.42, 1], c: K.mix(T.f, 0x2a0810, 0.4), jit: 0 });
        }));
  };
  MODELS['cel.maison-dragon'] = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.2,
      T = TON[L],
      b = K.make(77),
      parts = [],
      morceaux = [],
      TROIS = [[T.e, T.e2], [K.mix(T.e, T.f, 0.45), K.mix(T.e2, T.f, 0.4)], [K.mix(T.e, T.e2, 0.7), K.mix(T.e2, 0xffc090, 0.22)]], // les trois rouges des écailles
      ecaillesDe = fn => {
        const l = TROIS.map(() => ({ v: [], n: null }));
        fn(() => l[Math.floor(rnd() * 3)].v);
        l.forEach((e, i) => b.add(e, { c: TROIS[i][0], c2: TROIS[i][1], jit: 0.04 }));
      },
      piece = nom => morceaux.push([nom, b.items.length]),
      F = 0.8 * g, // le plancher
      ZH = 4 * g, // la charnière de la gueule
      rnd = K.rng(41);
    // ---- le rocher où il dort ----
    piece('le socle');
    b.add(K.lathe([[19, 0], [19, 0.1], [18.5, 0.1], [18.5, 0.2], [18, 0.2], [18, 0.3], [0.01, 0.3]].map(q => q.map(x => x * g)), 56), { c: ROC, c2: ROCL, jit: 0 });
    b.add(K.torus(18, 0.13, 6, 56), { p: [0, 0.3 * g, 0], r: [PI / 2, 0, 0], s: g, c: OR, c2: ORL, ch: 's', jit: 0 });
    if (L >= 2) // des cyprès tout autour, un peu plus à chaque niveau
      for (const [k, a] of [-0.62, 0.62, -2.62, 2.62, -1.95, 1.75].entries())
        if (k < L + 1) {
          const h = (2.6 + 0.35 * (k % 3)) * g;
          b.add(K.lathe([[0.5, 0], [0.5, 0.5], [0.42, 0.55]], 10, { capT: true }), { p: [Math.sin(a) * 17 * g, 0.3 * g, Math.cos(a) * 17 * g], s: g, c: ROC, c2: ROCL, jit: 0.02 });
          b.add(K.lathe([[0.01, 0], [0.24, 0.12], [0.27, 0.35], [0.16, 0.75], [0.01, 1]], 10), { p: [Math.sin(a) * 17 * g, 0.75 * g, Math.cos(a) * 17 * g], s: [2.3 * g, h, 2.3 * g], c: 0x2f5e3a, c2: 0x4f8a55, jit: 0.06 });
        }
    // ---- le corps : une voûte d'écailles, u de 0 (le cou) à 1 (la naissance de la queue), a de 0 (côté +X) à π ----
    const ZA = ZH - 1.2 * g,
      ZQ = -14 * g,
      interp = (t, L) => {
        let i = 0;
        while (i < L.length - 2 && t > L[i + 1][0]) i++;
        const [p, q] = [L[i], L[i + 1]],
          k = Math.max(0, Math.min(1, (t - p[0]) / (q[0] - p[0]))),
          s = k * k * (3 - 2 * k);
        return p[1] + (q[1] - p[1]) * s;
      },
      WU = u => g * interp(u, [[0, 5.6], [0.4, 9], [0.72, 7.6], [1, 2.2]]),
      HU = u => g * interp(u, [[0, 8.6], [0.4, 10.6], [0.72, 8], [1, 2.4]]),
      corps = (u, a, k = 1) => {
        const s = Math.max(0, Math.sin(a));
        return [WU(u) * k * Math.cos(a) * (1 + 0.1 * s), 0.25 * g + HU(u) * k * Math.pow(s, 0.8), ZA + (ZQ - ZA) * u];
      },
      normale = (u, a) => {
        const p = corps(u, a),
          q = corps(u + 0.01, a),
          r = corps(u, a + 0.02),
          d = q.map((x, i) => x - p[i]),
          e = r.map((x, i) => x - p[i]),
          n = [e[1] * d[2] - e[2] * d[1], e[2] * d[0] - e[0] * d[2], e[0] * d[1] - e[1] * d[0]],
          l = Math.hypot(...n) * (n[0] * p[0] + n[1] * (p[1] - 2 * g) < 0 ? -1 : 1);
        return n.map(x => x / l);
      };
    piece('le corps');
    const peau = Array.from({ length: 17 }, (_, i) => Array.from({ length: 17 }, (_, j) => corps(i / 16, (j / 16) * PI)));
    b.add(coudre(peau.map(R => R.slice().reverse())), { c: T.f, jit: 0.05 });
    piece('les écailles');
    const ecailles = [0, 1, 2].map(() => ({ v: [], n: null })),
      claires = { v: [], n: null },
      dos = [0]; // la longueur du dos depuis le cou : les rangées sont à pas égal, même là où le corps descend vers la queue
    for (let i = 1; i <= 100; i++) {
      const [p, q] = [corps((i - 1) / 100, PI / 2), corps(i / 100, PI / 2)];
      dos.push(dos[i - 1] + Math.hypot(q[1] - p[1], q[2] - p[2]));
    }
    const NR = Math.round(19 + 2 * g),
      ici = k => {
        const l = (Math.max(0, Math.min(NR, k)) / NR) * dos[100];
        let i = 0;
        while (i < 99 && dos[i + 1] < l) i++;
        return (i + (l - dos[i]) / (dos[i + 1] - dos[i])) / 100;
      };
    for (let i = 0; i < NR; i++) {
      const u = ici(i + 0.3),
        nb = Math.max(7, Math.round((PI * (WU(u) + HU(u)) * 0.5) / (1.5 * Math.sqrt(g))));
      for (let j = 0; j <= nb; j++) {
        const a = ((j + (i % 2 ? 0.5 : 0)) / nb) * PI;
        if (a < 0.02 || a > PI - 0.02) continue;
        const h = PI / nb / 2,
          n = normale(Math.min(0.97, u), a),
          up = (q, d) => q.map((x, k) => x + n[k] * d),
          A = up(corps(ici(i + 0.6), a - h * 1.25), 0.05 * g),
          C = up(corps(ici(i + 0.6), a + h * 1.25), 0.05 * g),
          D = up(corps(ici(i + 2), a), 0.28 * g),
          E = up(corps(ici(i - 0.2), a), 0.04 * g),
          dest = rnd() < (L >= 6 ? 0.2 : 0.12) ? claires : ecailles[Math.floor(rnd() * 3)];
        ecaille(dest.v, E, A, D, C, n, 0.2 * g);
      }
    }
    ecailles.forEach((e, i) => b.add(e, { c: TROIS[i][0], c2: TROIS[i][1], jit: 0.04 }));
    b.add(claires, L >= 6 ? { c: OR, c2: ORL, jit: 0.05 } : { c: T.e2, c2: K.mix(T.e2, 0xffd08a, 0.35), jit: 0.08 });
    piece('la crête');
    for (let i = 0; i < 11; i++) {
      const u = 0.1 + i * 0.083,
        p = corps(u, PI / 2),
        s = g * (0.75 + 0.55 * Math.sin((i / 10) * PI)) * (0.8 + 0.08 * L);
      if (L >= 4 && u > 0.3 && u < 0.62) continue; // la place de la tour
      b.add(K.lathe([[0.86, -1.3], [0.8, -0.5], [0.52, 0.4], [0.2, 1.1], [0.01, 1.5]], 12), { p: [0, p[1] + (i > 4 ? 1.95 : 1.45) * s, p[2] - 0.35 * s], r: [-0.5, 0, 0], s: [s * 0.3, s, s], c:K.mix(T.corne, T.f, 0.35), c2: T.corne, jit: 0.05 });
    }
    piece('la queue');
    const chQ = K.curve(
        [[0, 1.3, -13.2], [2.4, 1.3, -16.3], [10, 1.1, -13.4], [14, 1, -8], [15.2, 0.85, -1.5], [14.8, 0.75, 4.5], [13.6, 0.9, 8.6], [13.2, 1.7, 10.6]].map(p => p.map(x => x * g)),
        26
      ),
      rQ = chQ.map((_, i) => g * (2.25 * Math.pow(1 - i / 27.5, 0.8) + 0.12) * (i < 2 ? 0.7 + 0.2 * i : 1));
    const epines = (de, a) => chQ.forEach((p, i) => {
      if (i < de || i >= a) return;
      const q = chQ[i + 1],
        ry = Math.atan2(q[0] - p[0], q[2] - p[2]),
        r = rQ[i];
      b.add(K.cone(0.3, 1.1, 4), { p: [p[0], p[1] + r + 0.25 * g, p[2]], r: [0, ry, 0], s: [0.5 * g, 0.9 * g * (0.5 + r / (2.4 * g)), g], c: T.corne, jit: 0.05 });
      });
    const QB = 17;
    b.add(K.tube(chQ.slice(0, QB + 2), rQ.slice(0, QB + 2), 9), { c: T.f, c2: T.e, jit: 0.1 });
    epines(1, QB);
    ecaillesDe(ch => ecailler(chQ, rQ, 9, 1, ch, 1, QB));
    piece('le bout de la queue');
    b.add(K.tube(chQ.slice(QB), rQ.slice(QB), 9), { c: T.f, c2: T.e, jit: 0.1 });
    epines(QB, 25);
    ecaillesDe(ch => ecailler(chQ, rQ, 9, 1, ch, QB, 25));
    b.group({ p: chQ[26], r: [-0.9, -0.35, 0], s: g }, () =>
      b.add(K.prism([[0, 3], [1.5, 0.2], [0.5, 0.5], [0, -0.4], [-0.5, 0.5], [-1.5, 0.2]], 0.3, { y0: -0.15 }), { c: T.corne, jit: 0.05 })
    );
    const pp = K.make(130),
      PT = [0, 6.25 * g, ZH - g]; // la nuque : la tête tourne autour
    b.group({ p: [0, 0.25 * g, ZH], s: g }, () => tete(b, T, { L, noeud: piece, maison: true, paupieres: fn => pp.group({ p: [0, 0.25 * g, ZH], s: g }, () => fn(pp)) }));
    parts.push({ name: 'paupieres', b: pp, parent: 'tete', pivot: [0, 9.6 * g, ZH + 3.7 * g] });
    piece('le collier');
    const col0 = Array.from({ length: 21 }, (_, j) => {
        const a = (j / 20) * PI,
          q = Math.max(0, Math.sin(a));
        return [Math.cos(a) * 5.15 * g * (1 + 0.06 * q), 0.25 * g + 10.15 * g * Math.pow(q, 0.66), ZH - 0.9 * g];
      }),
      col2 = col0.map((_, j) => corps(0.2, (j / 20) * PI, 1.035)),
      col1 = col0.map((q, j) => [(q[0] + col2[j][0]) * 0.52, 0.25 * g + (q[1] + col2[j][1] - 0.5 * g) * 0.525, (q[2] + col2[j][2]) / 2]);
    b.add(coudre([col0, col1, col2].map(R => R.slice().reverse())), { c: T.f, c2: T.e2, jit: 0.04 });
    const surCol = (t, a) => {
        const q = (a / PI) * 20,
          j = Math.min(19, Math.floor(q)),
          [R, S, k] = t < 0.5 ? [col0, col1, t * 2] : [col1, col2, t * 2 - 1],
          f = X => X[j].map((x, i) => x + (X[j + 1][i] - x) * (q - j));
        return f(R).map((x, i) => x + (f(S)[i] - x) * k);
      },
      surLeCou = (P, ep, op) => {
        const c = K.curve(P.map(q => [q[0], q[1], 0]), 10).map(q => surCol(q[0], q[1]));
        b.add(KIT.tube(c, c.map((_, i) => ep * g * Math.pow(Math.sin((0.05 + 0.9 * (i / 10)) * PI), 0.7)), 5), op);
      };
    for (const m of [a => a, a => PI - a]) {
      for (let i = 0; i < 4; i++) surLeCou([[0.2 + i * 0.2, m(0.2)], [0.27 + i * 0.2, m(0.6)], [0.18 + i * 0.2, m(1.05)]], 0.15, { c: K.mix(T.f, T.e, 0.3), jit: 0 });
      for (let i = 0; i < 3; i++) {
        const P = [[0.24 + i * 0.17, m(1.28 - i * 0.05)], [0.42 + i * 0.17, m(1.02 - i * 0.05)], [0.5 + i * 0.17, m(0.72 - i * 0.05)]];
        surLeCou(P.map(q => [q[0] + 0.03, q[1] - 0.012]), 0.19, { c: K.mix(T.f, 0x2a0810, 0.35), jit: 0 });
        surLeCou(P, 0.22, { c: 0xe89a88, c2: 0xf8c8b4, jit: 0 });
      }
    }
    b.add(K.tube(col0, 0.34 * g, 9), { c: OR, c2: ORL, ch: 's', jit: 0.02 });
    for (const j of [4, 7, 10, 13, 16]) b.add(K.oct(0.5 * g), { p: [col0[j][0] * 1.02, col0[j][1] + 0.05 * g, col0[j][2] + 0.25 * g], s: [0.8, 1.1, 0.7], c: 0x9c6bff, c2: 0xd6bcff, ch: 'g', jit: 0 });
    piece('la gorge');
    const mg = { v: [], n: null },
      cd = [];
    for (let j = 0; j <= 16; j++) {
      const a = (j / 16) * PI,
        ext = corps(0, a, 0.99),
        s = Math.sin(a);
      cd.push([[Math.cos(a) * 3.3 * g, 0.25 * g + Math.pow(s, 0.45) * 4.5 * g, ZA], ext]);
    }
    for (let j = 0; j < 16; j++) {
      const [i0, e0] = cd[j],
        [i1, e1] = cd[j + 1];
      mg.v.push(...e0, ...e1, ...i1, ...e0, ...i1, ...i0, ...e0, ...i1, ...e1, ...e0, ...i0, ...i1);
    }
    b.add(mg, { c: T.f, jit: 0.05 });
    b.add(K.tube(cd.filter((_, j) => j % 2 === 0).map(c => [c[0][0], c[0][1], ZA + 0.15 * g]), 0.28 * g, 6), { c: OR, c2: ORL, ch: 's', jit: 0.06 });
    const d = K.make(78);
    const pl = [];
    for (let i = 0; i <= 14; i++) pl.push([WU((i / 14) * 0.93) * 0.95, ZA + (ZQ - ZA) * (i / 14) * 0.93]);
    d.add(K.prism(pl.concat(pl.slice().reverse().map(([x, z]) => [-x, z])), 0.12, { y0: F - 0.1 }), { c: 0x5e3a24, c2: 0x8a5a36, jit: 0.05 });
    for (let i = 1; i < 14; i++) {
      const w = pl[i][0] * 0.97;
      d.add(K.box(2 * w, 0.03, 0.07), { p: [0, F + 0.03, pl[i][1]], c: 0x4a2c1a, jit: 0 });
    }
    d.add(coudre(peau.map((R, i) => R.map((_, j) => corps(i / 16, (j / 16) * PI, 0.95)))), { c: 0xcdb68c, c2: 0xf6f0e4, jit: 0.02 });
    for (let i = 0; i < 6; i++) {
      const u = 0.1 + i * 0.145;
      d.add(K.tube(Array.from({ length: 13 }, (_, j) => corps(u, (j / 12) * PI, 0.92)), 0.24 * g, 6), { c: OR, c2: ORL, ch: 's', jit: 0.02 });
    }
    const fond = Array.from({ length: 17 }, (_, j) => corps(0.93, (j / 16) * PI, 0.98));
    d.add(K.face(fond, { dbl: true }), { c: 0xcdb68c, jit: 0 });
    parts.push({ name: 'dedans', b: d, parent: 'body' });
    const ZF = -9.2 * g;
    d.group({ p: [0, F, ZF], s: 0.75 + 0.25 * g }, () => {
      d.add(K.box(5, 0.5, 2.2), { p: [0, 0.25, 0], c: ROC, c2: ROCL, jit: 0.08 });
      for (const s of [1, -1]) {
        d.add(K.box(1, 2.8, 1.5, 0.85, 0.9), { p: [s * 1.8, 1.8, -0.1], c: ROC, c2: ROCL, jit: 0.1 });
        d.add(K.cone(0.22, 1.5, 5), { p: [s * 2.1, 4.4, 0.4], r: [0.3, 0, -s * 0.5], c: T.corne, jit: 0.05 });
      }
      d.add(K.box(5, 0.7, 1.9, 0.9, 0.9), { p: [0, 3.5, 0], c: BOIS, jit: 0.06 });
      d.add(K.box(3.2, 1.6, 1.3, 0.35, 0.6), { p: [0, 4.6, -0.4], c: ROC, c2: ROCL, jit: 0.1 });
      d.add(K.box(2.5, 2.5, 0.2), { p: [0, 1.7, -0.7], c: 0x2a1614, jit: 0 });
      for (let i = 0; i < 4; i++) d.add(K.cyl(0.16, 0.16, 1.7, 6), { p: [(i - 1.5) * 0.35, 0.68 + (i % 2) * 0.16, 0], r: [0, (i - 1.5) * 0.3, PI / 2], c: 0x4a2c1a, jit: 0.1 });
    });
    const fe = K.make(79);
    fe.group({ p: [0, F + 0.7, ZF], s: 0.75 + 0.25 * g }, () => {
      feu(fe, 2.1, 0.85, 7, 3);
    });
    parts.push({ name: 'feu', b: fe, parent: 'body', pivot: [0, F + 0.7, ZF], anim: [{ k: 'scl', axis: 'y', amp: 0.14, sp: 10 }] });
    d.add(K.cyl(2.6 * g, 2.6 * g, 0.05, 20), { p: [0, F + 0.05, -4 * g], s: [1, 1, 1.35], c: 0x8a1f3a, jit: 0.02 });
    d.add(K.cyl(2.1 * g, 2.1 * g, 0.05, 20), { p: [0, F + 0.08, -4 * g], s: [1, 1, 1.35], c: OR, jit: 0.02 });
    d.add(K.cyl(1.8 * g, 1.8 * g, 0.05, 20), { p: [0, F + 0.11, -4 * g], s: [1, 1, 1.35], c: 0xb02a44, jit: 0.02 });
    d.group({ p: [-5.2 * g, F, -6 * g], r: [0, 0.5, 0], s: 0.8 + 0.2 * g }, () => {
      d.add(K.torus(1.75, 0.42, 6, 14), { p: [0, 0.45, 0], r: [PI / 2, 0, 0], c: BOIS, c2: 0x9a6a3c, jit: 0.16 });
      d.add(K.cyl(1.6, 1.5, 0.5, 14), { p: [0, 0.5, 0], c: 0xf3e6c8, jit: 0.02 });
      d.add(K.cyl(1.62, 1.66, 0.16, 14, { arc: PI, a0: -PI / 2 }), { p: [0, 0.8, 0.1], c: 0xb02a44, c2: 0xd8405a, jit: 0.04 });
      d.add(K.box(1.4, 0.35, 0.7, 0.8, 0.7), { p: [0, 0.9, -0.85], c: 0xfffaf0, jit: 0.02 });
      for (let i = 0; i < 5; i++) d.add(K.cone(0.2, 1.5 + 0.7 * Math.sin((i / 4) * PI), 4), { p: [(i - 2) * 0.62, 1.2, -1.95 + Math.abs(i - 2) * 0.22], r: [-0.12, 0, 0], c: T.corne, jit: 0.05 });
    });
    d.group({ p: [4.7 * g, F, -3.4 * g] }, () => {
      d.add(K.cyl(1.35, 1.35, 0.14, 12), { p: [0, 0.95, 0], c: BOIS, c2: 0x9a6a3c, jit: 0.05 });
      d.add(K.cyl(0.18, 0.5, 0.9, 6), { p: [0, 0.45, 0], c: T.corne, jit: 0.05 });
      for (const a of [0.6, 2.6, 4.6]) d.add(K.cyl(0.36, 0.3, 0.55, 8), { p: [Math.cos(a) * 1.9, 0.28, Math.sin(a) * 1.9], c: BOIS, c2: 0xb02a44, jit: 0.05 });
      d.add(K.cyl(0.14, 0.1, 0.32, 7), { p: [0.4, 1.18, 0.2], c: OR, ch: 's', jit: 0 });
      d.add(K.sph(0.3, 8, 5), { p: [-0.35, 1.15, -0.1], s: [1.2, 0.7, 1], c: 0xd99a50, jit: 0.05 });
    });
    d.group({ p: [4.9 * g, F, -7.6 * g], r: [0, -0.7, 0] }, () => {
      d.add(K.box(1.7, 0.75, 1), { p: [0, 0.38, 0], c: BOIS, jit: 0.05 });
      d.add(K.cyl(0.5, 0.5, 1.7, 10, { arc: PI, a0: -PI / 2 }), { p: [0, 0.75, 0], r: [0, 0, PI / 2], c: 0x9a6a3c, jit: 0.05 });
      for (const x of [-0.6, 0.6]) d.add(K.box(0.14, 0.8, 1.06), { p: [x, 0.4, 0], c: OR, ch: 's', jit: 0 });
      d.add(K.oct(0.2), { p: [0, 0.72, 0.54], c: 0xff5a4a, ch: 'g', jit: 0 });
    });
    for (let i = 0; i < 4; i++)
      for (const s of [1, -1]) {
        const p = corps(0.1 + 0.145 * (i + 1), PI / 2 - s * 0.62, 0.9);
        d.add(K.cyl(0.03, 0.03, 1.4, 4), { p: [p[0], p[1] - 0.7, p[2]], c: 0x3a2a24, jit: 0 });
        d.add(K.oct(0.34), { p: [p[0], p[1] - 1.6, p[2]], s: [0.8, 1.3, 0.8], c: AMB, c2: 0xfff0c0, ch: 'g', jit: 0 });
      }
    piece('les fenêtres');
    const hublots = L < 3 ? [0.26, 0.5] : [0.2, 0.38, 0.56];
    for (const s of [1, -1])
      for (const u of hublots) {
        const a = L < 2 ? 0.45 : 0.8, // plus haut dès qu'il a ses pattes
          p = corps(u, a, 1.065),
          n = normale(u, a);
        b.group({ p: [s * p[0], p[1], p[2]], r: [0, 0, s * Math.asin(n[1])] }, () =>
          b.group({ r: [0, (s * PI) / 2, 0], s: 0.7 + 0.3 * g }, () => {
            b.add(K.cyl(1.02, 1.02, 0.5, 12), { p: [0, 0, 0.1], r: [PI / 2, 0, 0], c: AMB, c2: 0xffe0a0, ch: 'g', jit: 0 });
            b.add(K.torus(1.1, 0.24, 6, 12), { p: [0, 0, 0.32], c: OR, c2: ORL, ch: 's', jit: 0.06 });
            b.add(K.box(0.14, 2, 0.14), { p: [0, 0, 0.38], c: OR, ch: 's', jit: 0 });
            b.add(K.box(2, 0.14, 0.14), { p: [0, 0, 0.38], c: OR, ch: 's', jit: 0 });
            for (let i = 0; i < 3; i++) b.add(K.cone(0.24, 0.9, 4), { p: [(i - 1) * 0.75, 1.55 - Math.abs(i - 1) * 0.3, 0.4], r: [0.35, 0, -(i - 1) * 0.5], c: T.corne, jit: 0.05 });
          })
        );
      }
    piece('la cheminée');
    const pc = corps(0.72, 1.95);
    b.group({ p: [pc[0], pc[1] - 0.15 * g, pc[2]], s: g }, () => {
      for (let i = 0; i < 4; i++) b.add(K.cyl(0.78 - i * 0.05, 0.85 - i * 0.05, 1.1, 7), { p: [-0.1 * i * i * 0.6, 0.55 + i * 1.02, 0], r: [0, i * 0.4, 0.05 * i], c: ROC, c2: ROCL, jit: 0.12 });
      b.add(K.cyl(0.95, 0.8, 0.4, 7), { p: [-0.55, 4.5, 0], r: [0, 0, 0.15], c: ROC, c2: ROCL, jit: 0.1 });
    });
    const fm = K.make(80),
      hf = [pc[0] - 0.6 * g, pc[1] + 4.4 * g, pc[2]];
    for (let i = 0; i < 4; i++) fm.add(K.ico((0.4 + 0.2 * i) * g, 1), { p: [hf[0] - 0.35 * i * i * 0.5 * g, hf[1] + i * 0.95 * g, hf[2]], c: 0xc9ccd6, c2: 0xf2f3f7, jit: 0.04 });
    parts.push({ name: 'fumee', b: fm, parent: 'body', pivot: hf, anim: [{ k: 'pos', axis: 'y', amp: 0.25, sp: 1.1 }, { k: 'rot', axis: 'z', amp: 0.06, sp: 0.8 }] });
    const patte = (s, P, r, qui) => {
      // une patte : la cuisse, l'avant-bras, le pied et ses quatre griffes ; P : épaule, coude, poignet (en g)
      const [A, B2, C] = P.map(p => [s * p[0] * g, p[1] * g, p[2] * g]),
        n = [r * 1.75, r * 1.5, r * 0.95, r * 0.8, r * 0.95].map(x => x * g);
      const nr = K.curve(n.map(x => [x, 0, 0]), 10).map(q => q[0]);
      b.add(K.tube(K.curve([A, B2, C], 10), nr, 12), { c: T.f, c2: T.e2, jit: 0.05 });
      const cp = K.curve([A, B2, C], 10);
      ecaillesDe(ch => {
        ecailler(cp, nr, 9, 1, ch, 1, 10);
        // l'épaule, ou la cuisse : une boule d'écailles
        const tq = Array.from({ length: 9 }, (_, i) => -0.55 + i * 0.185);
        ecailler(tq.map(t => [A[0] - s * 0.8 * g + s * r * 2.1 * g * t, A[1] + 0.1 * g, A[2]]), tq.map(t => r * 2.2 * g * Math.sqrt(Math.max(0.03, 1 - t * t))), 13, -1, ch);
      });
      b.add(K.sph(1, 14, 9), { p: [A[0] - s * 0.8 * g, A[1] + 0.1 * g, A[2]], s: [r * 2.1 * g, r * 2.2 * g, r * 2.2 * g], c: T.f, c2: T.e2, jit: 0.05 });
      b.add(K.cone(0.34, 1.7, 4), { p: [B2[0] + s * 0.9 * g, B2[1] + r * g, B2[2] - 0.9 * g], r: [-0.9, 0, -s * 0.5], s: g, c: T.corne, jit: 0.05 });
      b.group({ p: [C[0], 0.25 * g, C[2]], s: g * r }, () => {
        b.add(K.sph(1, 14, 8), { p: [0, 0.5, 0.6], s: [1.35, 0.85, 1.6], c: T.f, c2: T.e2, jit: 0.1 });
        for (let i = 0; i < 4; i++) {
          const x = (i - 1.5) * 0.72;
          for (const z of [1.5, 1.95, 2.4]) b.add(KIT.torus(0.36, 0.09, 5, 10, PI), { p: [x * 1.15 + (z - 1.95) * x * 0.25, 0.42, z], s: [1.05, 1.15, 1], c: T.f, jit: 0 });
          b.add(K.sph(1, 10, 7), { p: [x * 1.15, 0.4, 1.95], s: [0.4, 0.42, 1.05], r: [0, x * 0.25, 0], c: T.e, c2: T.e2, jit: 0.1 });
          b.add(K.tube([[x * 1.25, 0.5, 2.7], [x * 1.4, 0.62, 3.4], [x * 1.5, 0.05, 4]], [0.27, 0.2, 0], 5), { c: K.mix(T.corne, T.f, 0.3), c2: 0xfffaf0, jit: 0.04 });
        }
      });
    };
    if (L >= 2) {
      piece('les pattes');
      for (const s of [1, -1]) {
        patte(s, [[8.4, 5, -0.5], [10, 3.4, 0.5], [8.3, 1, 7]], 1);
        patte(s, [[8.9, 4.2, -7.6], [10.2, 4.6, -5.6], [10, 1, -4.6]], 1.05);
      }
    }
    if (L >= 2) {
      piece('le nid et ses œufs');
      b.group({ p: [-13 * g, 0.3 * g, 1.6 * g], s: 0.8 * g }, () => {
        for (let i = 0; i < 26; i++) {
          const a = (i / 26) * 2 * PI,
            k = i % 3;
          b.add(K.cyl(0.09, 0.13, 2.5, 5), { p: [Math.cos(a) * (2.1 + 0.15 * k), 0.3 + k * 0.32, Math.sin(a) * (2.1 + 0.15 * k)], r: [0, -a + (rnd() - 0.5) * 0.5, 0.12 * (k - 1)], c: k ? BOIS : 0x9a6a3c, jit: 0.15 });
          b.add(K.cyl(0.08, 0.12, 2.3, 5), { p: [Math.cos(a) * (2.15 + 0.12 * k), 0.35 + k * 0.3, Math.sin(a) * (2.15 + 0.12 * k)], r: [PI / 2, 0, a + (rnd() - 0.5) * 0.4], c: k ? 0x8f6236 : 0x5e3f22, jit: 0.15 });
        }
        b.add(K.cyl(1.9, 1.6, 0.3, 12), { p: [0, 0.35, 0], c: 0xd8b86a, jit: 0.1 });
        [[0.75, 0.3, 0x5ac8b0, 0xb8f4e0], [-0.8, 0.35, 0xe06a4a, 0xffc090], [0, -0.75, 0x9a6ae0, 0xd8c0ff]].forEach(([x, z, c, c2], i) => {
          const eclos = i === 0 && L >= 5; // il ne reste que la coquille du bébé
          b.add(K.lathe(eclos ? [[0.01, 0], [0.55, 0.22], [0.75, 0.75], [0.7, 0.95], [0.6, 0.7], [0.01, 0.3]] : [[0.01, 0], [0.55, 0.22], [0.75, 0.75], [0.62, 1.35], [0.3, 1.8], [0.01, 1.95]], 10), { p: [x, 0.45, z], r: [0.12 * (i - 1), 0, -0.14 * x], c, c2, ch: 's', jit: 0.03 });
          for (let q = 0; q < (eclos ? 1 : 6); q++) b.add(K.sph(0.14, 6, 4), { p: [x + Math.cos(q * 2.4) * 0.66, 0.95 + q * 0.16, z + Math.sin(q * 2.4) * 0.66], c: c2, jit: 0 });
        });
      });
    }
    const flamme = (p, s, n) => {
      const f = K.make(81 + n);
      f.group({ p, s }, () => {
        feu(f, 1.9, 0.62, 6, 20 + n);
      });
      parts.push({ name: 'flamme' + n, b: f, parent: 'body', pivot: p, anim: [{ k: 'scl', axis: 'y', amp: 0.16, sp: 9 + n }] });
    };
    if (L >= 2) {
      piece('les braseros');
      [1, -1].forEach((s, k) => {
        const p = [s * 5.6 * g, 0.3 * g, 14.6 * g],
          m = 0.7 + 0.3 * g;
        b.group({ p, s: m }, () => {
          b.add(K.cyl(0.5, 0.85, 0.5, 8), { p: [0, 0.25, 0], c: ROC, c2: ROCL, jit: 0.1 });
          b.add(K.cyl(0.2, 0.32, 2.2, 7), { p: [0, 1.5, 0], c: ROC, c2: ROCL, jit: 0.02 });
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * 2 * PI + PI / 4;
            b.add(K.tube(K.curve([[0, 2.4, 0], [Math.cos(a) * 0.9, 2.7, Math.sin(a) * 0.9], [Math.cos(a) * 0.95, 3.5, Math.sin(a) * 0.95], [Math.cos(a) * 0.6, 4, Math.sin(a) * 0.6]], 6), [0.2, 0.19, 0.17, 0.14, 0.1, 0.06, 0], 5), { c: OR, c2: ORL, ch: 's', jit: 0.05 });
          }
          b.add(K.lathe([[0.1, 2.5], [0.62, 2.75], [0.8, 3.15]], 8, { capT: true }), { c: OR, c2: ORL, ch: 's', jit: 0.05 });
        });
        flamme([p[0], p[1] + 3.1 * m, p[2]], m, k);
      });
    }
    // une aile : l'épaule, le coude, le poignet, puis le bout des quatre doigts (en g) ; la peau est tendue entre les doigts, visible des deux côtés
    const aile = (s, P, D, ep) => {
      const q = p => [s * p[0] * g, p[1] * g, p[2] * g],
        [A, B2, C] = P.map(q),
        doigts = D.map(q),
        os = { c: T.f, c2: T.e, jit: 0.08 },
        m = (a, b2, t, y) => a.map((x, i) => x + (b2[i] - x) * t + (i === 1 ? y * g : 0)),
        peauA = { v: [], n: null },
        t3 = (a, b2, c) => peauA.v.push(...a, ...b2, ...c, ...a, ...c, ...b2);
      b.add(K.tube(K.curve([A, B2, C], 8), [1.25, 1.1, 0.95, 0.8, 0.85, 0.7, 0.62, 0.56, 0.6].map(x => x * ep * g), 7), { c: T.f, c2: T.e2, jit: 0.12 });
      b.add(K.tube([C, m(C, [C[0] + s * 1.2 * g, C[1] + 2.6 * g, C[2] + 1.4 * g], 0.6, 0), [C[0] + s * 0.8 * g, C[1] + 2.8 * g, C[2] + 2 * g]], [0.45 * ep * g, 0.3 * ep * g, 0], 5), { c: T.corne, jit: 0.05 });
      const lignes = doigts.map((E, i) => {
        const c = K.curve([C, m(C, E, 0.5, 1.1 - 0.2 * i), E], 6);
        b.add(K.tube(c, c.map((_, k) => (0.36 - 0.05 * k) * ep * g), 5), os);
        b.add(K.cone(0.2 * ep * g, 1.1 * ep * g, 4), { p: E, r: [PI, 0, 0], c: T.corne, jit: 0 });
        return c;
      });
      const veines = { c: K.mix(T.f, 0x3a0a1c, 0.35), c2: K.mix(T.e, T.f, 0.4), jit: 0 };
      for (let i = 0; i < lignes.length - 1; i++) {
        const mil = k => m(lignes[i][k], lignes[i + 1][k], 0.5, -0.12);
        b.add(KIT.tube([1, 2, 3, 4, 5].map(mil), [0.17, 0.14, 0.11, 0.08, 0].map(x => x * ep * g), 5), veines);
        for (let k = 1; k < 5; k++)
          for (const [o, a, t] of [[mil(k + (k < 5 ? 1 : 0)), lignes[i][k], 0.72], [mil(k), lignes[i + 1][k + 1], 0.72]]) {
            const f = m(o, a, t, 0);
            b.add(KIT.tube([o, m(o, a, t / 2, 0.03), f], [0.09 * ep * g, 0.065 * ep * g, 0], 5), veines);
          }
      }
      const cote = K.curve([B2, m(B2, doigts[3], 0.5, 0), doigts[3]], 6);
      cote[0] = C; // la dernière voile revient au bras
      for (let i = 0; i < lignes.length - 1; i++)
        for (let k = 0; k < 6; k++) {
          const [a, b2, c, e] = [lignes[i][k], lignes[i][k + 1], lignes[i + 1][k + 1], lignes[i + 1][k]],
            creux = k === 5 ? m(m(b2, c, 0.5, 0), a, 0.55, 0) : m(m(b2, c, 0.5, 0), a, 0, -0.12),
            mil = m(a, e, 0.5, -0.12);
          t3(a, b2, creux);
          t3(a, creux, mil);
          t3(mil, creux, c);
          t3(mil, c, e);
        }
      // du dernier doigt au corps
      const F4 = lignes[3],
        bas = m(A, doigts[3], 0.45, -0.6);
      for (let k = 0; k < 6; k++) t3(F4[k], F4[k + 1], k < 3 ? B2 : bas);
      t3(F4[3], bas, B2);
      t3(B2, bas, A);
      b.add(peauA, { c: K.mix(T.f, 0x2a1020, 0.25), c2: L >= 5 ? 0xff8a4a : K.mix(T.e2, 0xffa060, 0.35), jit: 0.06 });
    };
    if (L >= 3) {
      for (const s of [1, -1])
        if (L < 5) piece('aile' + s), aile(s, [[4.6, 9, -0.5], [8.4, 13.4, -4.5], [9.2, 14.2, 1.6]], [[13, 9.8, -4.5], [12.6, 9.4, -9.5], [10, 9.2, -14], [6, 9, -15.5]], 0.8);
    }
    if (L >= 3) {
      piece('le trésor');
      const n = L - 2; // il grossit à chaque niveau
      b.group({ p: [-12.4 * g, 0.3 * g, 8.6 * g], s: (0.62 + 0.09 * n) * g }, () => {
        b.add(K.lathe([[2.9, 0], [2.3, 0.5], [1.4, 1.15], [0.5, 1.7], [0.01, 1.85]], 12), { c: 0xc9952a, c2: ORL, ch: 's', jit: 0.16 });
        for (let i = 0; i < 40; i++) {
          const a = rnd() * 2 * PI,
            r = 0.3 + rnd() * 2.8;
          b.add(K.cyl(0.24, 0.24, 0.07, 7), { p: [Math.cos(a) * r, Math.max(0.06, 1.85 - r * 0.68) + 0.05, Math.sin(a) * r], r: [rnd() * 0.9 - 0.45, 0, rnd() * 0.9 - 0.45], c: rnd() < 0.5 ? OR : ORL, ch: 's', jit: 0.05 });
        }
        for (let i = 0; i < 5 + n; i++) {
          const a = i * 2.4 + 0.5,
            r = 0.9 + 0.35 * (i % 4);
          b.add(K.oct(0.3), { p: [Math.cos(a) * r, 1.98 - r * 0.68, Math.sin(a) * r], r: [0.4, a, 0.3], s: [1, 1.3, 1], c: [0xff4a6a, 0x4ad0ff, 0x6af08a, 0xc07aff][i % 4], c2: 0xffffff, ch: 'g', jit: 0 });
        }
        b.add(K.lathe([[0.34, 0], [0.08, 0.14], [0.08, 0.5], [0.42, 0.8], [0.46, 1.25]], 9), { p: [0.9, 1.25, 0.8], r: [0.2, 0, -0.35], c: OR, c2: ORL, ch: 's', jit: 0 });
        // l'épée d'un chevalier qui n'est pas revenu
        b.group({ p: [-0.35, 1.5, 0], r: [0.12, 0.4, 0.16] }, () => {
          b.add(K.box(0.26, 2, 0.08), { p: [0, 1, 0], c: 0xaab4bd, c2: 0xe8eef4, ch: 's', jit: 0 });
          b.add(K.box(1, 0.16, 0.2), { p: [0, 2.05, 0], c: OR, ch: 's', jit: 0 });
          b.add(K.cyl(0.08, 0.08, 0.6, 6), { p: [0, 2.4, 0], c: 0x6a2430, jit: 0 });
          b.add(K.sph(0.15, 7, 5), { p: [0, 2.75, 0], c: 0xff4a6a, ch: 'g', jit: 0 });
        });
      });
    }
    if (L >= 3) {
      // les narines qui fument
      const nf = K.make(90);
      for (const s of [1, -1])
        for (let i = 0; i < 4; i++) nf.add(K.ico((0.26 + 0.16 * i) * g, 1), { p: [s * (1.25 + 0.28 * i) * g, (8.4 + 0.75 * i) * g, ZH + (11.1 + 0.3 * i) * g], c: 0xb8bcc8, c2: 0xf2f3f7, jit: 0.04 });
      parts.push({ name: 'souffle', b: nf, parent: 'tete', pivot: [0, 8 * g, ZH + 11 * g], anim: [{ k: 'pos', axis: 'y', amp: 0.3, sp: 1.3 }] });
    }
    // la tour sur le dos : (TX, TZ) son centre, YT son pied ; toutes ses pièces sont dans son repère, en g
    const TZ = ZA + (ZQ - ZA) * 0.46,
      YT = 9.7 * g,
      autour = (n, a0, fn) => {
        for (let i = 0; i < n; i++) {
          const a = a0 + (i / n) * 2 * PI;
          b.group({ r: [0, a, 0] }, () => fn(i, a)); // +Z local : vers le dehors
        }
      },
      surTour = fn => b.group({ p: [0, YT, TZ], s: g }, fn);
    if (L >= 4) {
      piece('le fût de la tour');
      surTour(() => {
        b.add(K.lathe([[3, 0], [2.75, 1.2], [2.45, 2], [2.35, 6.6], [3.1, 7.5], [3.1, 7.9]], 14, { capT: true, capB: true }), { c: ROC, c2: ROCL, jit: 0.1 });
        // des pierres qui ressortent, pour casser le mur lisse
        for (let i = 0; i < 26; i++) {
          const a = rnd() * 2 * PI,
            y = 2.2 + rnd() * 4.2;
          b.add(K.box(0.75, 0.4, 0.22), { p: [Math.sin(a) * 2.4, y, Math.cos(a) * 2.4], r: [0, a, 0], c: rnd() < 0.5 ? ROCL : ROC, jit: 0.1 });
        }
        for (const y of [2.05, 6.5]) b.add(K.torus(y < 3 ? 2.5 : 2.42, 0.16, 5, 18), { p: [0, y, 0], r: [PI / 2, 0, 0], c: OR, c2: ORL, ch: 's', jit: 0.03 });
        autour(8, PI / 8, () => b.add(K.tube(K.curve([[0, -0.6, 4.3], [0, 1, 3.7], [0, 2.4, 2.75], [0, 3.5, 2.5]], 6), [0.42, 0.42, 0.38, 0.33, 0.25, 0.14, 0], 6), { c: K.mix(T.corne, T.f, 0.35), c2: T.corne, jit: 0.05 }));
      });
    }
    if (L >= 4) {
      piece('les fenêtres de la tour');
      surTour(() => {
        const ogive = [[-0.42, 0], [0.42, 0], [0.42, 1], [0.24, 1.38], [0, 1.62], [-0.24, 1.38], [-0.42, 1]],
          plaque = (k, z) => ogive.map(([x, y]) => [x * k, 0.8 + (y - 0.8) * k, z]);
        autour(5, 0, i => {
          for (const y of [2.6, 4.7])
            b.group({ p: [0, y, 0], r: [0, y > 4 ? PI / 5 : 0, 0] }, () => {
              b.add(coudre([plaque(1.4, 2.2), plaque(1.4, 2.56)], { tour: true, bouts: true }), { c: OR, c2: ORL, ch: 's', jit: 0.05 });
              b.add(coudre([plaque(1, 2.3), plaque(1, 2.62)], { tour: true, bouts: true }), { c: AMB, c2: 0xffe8b0, ch: 'g', jit: 0 });
              b.add(K.box(0.08, 1.5, 0.08), { p: [0, 0.75, 2.64], c: OR, ch: 's', jit: 0 });
              b.add(K.cone(0.2, 0.8, 4), { p: [0, 2.15, 2.6], r: [0.25, 0, 0], c: T.corne, jit: 0.04 });
            });
        });
      });
    }
    if (L >= 4) {
      piece('le chemin de ronde');
      surTour(() => {
        autour(12, 0, () => {
          b.add(K.box(0.42, 0.9, 0.8, 1, 0.4), { p: [0, 7, 2.72], r: [PI, 0, 0], c: ROC, c2: ROCL, jit: 0.08 });
          b.add(K.box(1.45, 0.75, 0.3), { p: [0, 8.2, 3.02], c: ROCL, c2: ROCL, jit: 0.08 });
        });
        autour(12, PI / 12, () => b.add(K.cone(0.36, 1.25, 5), { p: [0, 9.1, 3], c: K.mix(T.corne, T.f, 0.25), c2: T.corne, jit: 0.05 }));
        // la chambre du guetteur, sous le toit
        b.add(K.cyl(1.75, 1.75, 2.5, 12), { p: [0, 9.1, 0], c: ROC, c2: ROCL, jit: 0.08 });
        autour(6, 0, () => {
          b.add(K.box(0.7, 1.3, 0.2), { p: [0, 9.1, 1.68], c: AMB, c2: 0xffe8b0, ch: 'g', jit: 0 });
          b.add(K.box(0.95, 0.16, 0.34), { p: [0, 9.84, 1.7], c: OR, ch: 's', jit: 0.04 });
        });
      });
    }
    // un toit pointu couvert d'écailles : rayon R au pied, hauteur H, posé en y (en g, dans le repère courant)
    const toitDragon = (y, R, H, rangs) => {
      const pt = (t, a, d) => {
          const r = Math.max(0, R * Math.pow(1 - t, 0.85)) + d;
          return [Math.sin(a) * r, y + H * t, Math.cos(a) * r];
        },
        e = { v: [], n: null };
      b.add(K.lathe(Array.from({ length: 7 }, (_, i) => [R * Math.pow(1 - i / 6, 0.85), y + (H * i) / 6]), 14, { capB: true }), { c: 0x2f466b, jit: 0.02 });
      for (let i = 0; i < rangs; i++) {
        const t = 1 - (i + 1) / (rangs + 0.4),
          n = Math.max(5, Math.round(((1 - t) * 2 * PI * R) / 0.85)),
          dt = 1 / rangs;
        for (let j = 0; j < n; j++) {
          const a = ((j + (i % 2) / 2) / n) * 2 * PI,
            h = PI / n,
            E = pt(Math.min(1, t + dt * 0.7), a, 0.08),
            D = pt(Math.max(-0.05, t - dt * 0.75), a, 0.24),
            A = pt(t, a - h * 1.05, 0.05),
            C = pt(t, a + h * 1.05, 0.05);
          e.v.push(...E, ...A, ...D, ...E, ...D, ...C);
        }
      }
      b.add(e, { c: ARD, c2: ARDL, jit: 0.13 });
    };
    if (L >= 4) {
      piece('le toit de la tour');
      surTour(() => {
        toitDragon(10.1, 2.75, 5.4, 8);
        autour(4, PI / 4, () => b.add(K.tube(K.curve([[0, 10.3, 2.5], [0, 10.7, 3.4], [0, 11.8, 3.8]], 5), [0.26, 0.24, 0.19, 0.13, 0.07, 0], 5), { c: K.mix(T.corne, T.f, 0.4), c2: T.corne, jit: 0.05 }));
        b.add(K.sph(0.34, 8, 6), { p: [0, 15.6, 0], c: OR, c2: ORL, ch: 's', jit: 0 });
        b.add(K.cyl(0.06, 0.08, 3, 5), { p: [0, 17, 0], c: OR, ch: 's', jit: 0 });
      });
      const dr = K.make(95);
      dr.add(coudre([[[0, 0, 0.03], [0, 1.5, 0.03]], [[-1.1, 0.12, 0.2], [-1.1, 1.5, 0.2]], [[-2.2, 0.25, -0.1], [-2.2, 1.35, -0.1]], [[-3.4, 0.75, 0.05], [-3.4, 0.8, 0.05]]].map(R => R.map(p => [p[0] * g, YT + (16.9 + p[1]) * g, TZ + p[2] * g]))), { c: NUIT, c2: VIT, jit: 0.03 });
      dr.add(coudre([[[0, 1.5, 0.02], [0, 0, 0.02]], [[-1.1, 1.5, 0.19], [-1.1, 0.12, 0.19]], [[-2.2, 1.35, -0.11], [-2.2, 0.25, -0.11]], [[-3.4, 0.8, 0.04], [-3.4, 0.75, 0.04]]].map(R => R.map(p => [p[0] * g, YT + (16.9 + p[1]) * g, TZ + p[2] * g]))), { c: NUIT, c2: VIT, jit: 0.03 });
      parts.push({ name: 'drapeau', b: dr, parent: 'body', pivot: [0, YT + 17 * g, TZ], anim: [{ k: 'rot', axis: 'y', amp: 0.35, sp: 1.6 }] });
    }
    if (L >= 4) {
      piece('les bannières');
      for (const s of [1, -1])
        b.group({ p: [s * 8.4 * g, 0.3 * g, 13.4 * g], r: [0, s * 0.25, 0], s: 0.8 * g }, () => {
          b.add(K.cyl(0.13, 0.2, 7.4, 6), { p: [0, 3.7, 0], c: ROC, c2: ROCL, jit: 0.05 });
          b.add(K.cyl(0.09, 0.09, 2.7, 5), { p: [0, 6.7, 0.1], r: [0, 0, PI / 2], c: OR, ch: 's', jit: 0.04 });
          b.add(K.cone(0.24, 1.1, 5), { p: [0, 7.9, 0], c: OR, c2: ORL, ch: 's', jit: 0 });
          for (const x of [1, -1]) b.add(K.cone(0.14, 0.6, 5), { p: [x * 1.6, 6.7, 0.1], r: [0, 0, -x * PI / 2], c: T.corne, jit: 0 });
          const toile = (k, z) => [[-1.15, 6.6], [-1.15, 2.6], [-0.58, 1.9], [0, 2.5], [0.58, 1.9], [1.15, 2.6], [1.15, 6.6]].map(([x, y]) => [x * k, 4.4 + (y - 4.4) * k, z]);
          for (const [k, z, c, c2] of [[1, 0.16, OR, ORL], [0.88, 0.2, NUIT, NUITL]]) {
            const p = toile(k, z);
            const bande = [[p[0], p[1], p[2], p[3]], [p[6], p[5], p[4], p[3]]];
            b.add(coudre(bande), { c, c2, jit: 0.03 });
            b.add(coudre(bande.slice().reverse().map(R => R.map(q => [q[0], q[1], 0.2 - q[2]]))), { c, c2, jit: 0.03 });
          }
          b.add(K.sph(1, 10, 5), { p: [0, 4.7, 0.2], s: [0.74, 0.46, 0.08], c: 0xff9a20, c2: 0xffdf70, ch: 'g', jit: 0 });
          b.add(K.sph(1, 6, 5), { p: [0, 4.7, 0.25], s: [0.12, 0.42, 0.08], c: 0x1c0a0c, jit: 0 });
        });
      // dedans : le lustre, sous la tour
      d.group({ p: [0, YT, TZ], s: g }, () => {
        d.add(K.cyl(2.2, 2.2, 0.2, 14), { p: [0, -0.05, 0], c: BOIS, jit: 0.04 });
        d.add(K.cyl(0.05, 0.05, 2.2, 4), { p: [0, -1.1, 0], c: 0x3a2a24, jit: 0 });
        d.add(K.torus(1.3, 0.1, 5, 14), { p: [0, -2.2, 0], r: [PI / 2, 0, 0], c: OR, c2: ORL, ch: 's', jit: 0 });
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * 2 * PI;
          d.add(K.oct(0.18), { p: [Math.cos(a) * 1.3, -1.95, Math.sin(a) * 1.3], s: [0.8, 1.6, 0.8], c: AMB, c2: 0xfff0c0, ch: 'g', jit: 0 });
          if (i % 2) d.add(K.cyl(0.03, 0.03, 1.75, 3), { p: [Math.cos(a) * 0.65, -1.55, Math.sin(a) * 0.65], r: [0, -a, 0.85], c: 0x3a2a24, jit: 0 });
        }
      });
    }
    if (L >= 5) {
      for (const s of [1, -1]) piece('aile' + s), aile(s, [[5, 9.4, -0.5], [10, 16.5, -3.5], [15, 22.5, -2.5]], [[19.8, 16.5, -3.5], [19.2, 11, -6], [15.5, 8.2, -9], [9.5, 7.2, -10.5]], 1);
    }
    // un ruban de lave posé au sol, le long de points [x, z, demi-largeur] (en g)
    const coulee = (P, y) => {
      const c = K.curve(P, P.length * 4),
        bord = k => c.map((p, i) => {
          const q = c[Math.min(c.length - 1, i + 1)],
            o = c[Math.max(0, i - 1)],
            dx = q[0] - o[0],
            dz = q[1] - o[1],
            l = Math.hypot(dx, dz) || 1;
          return [1, -1].map(s => [(p[0] + (s * k * p[2] * dz) / l) * g, 0, (p[1] - (s * k * p[2] * dx) / l) * g]);
        });
      for (const [k, h, c1, ch] of [[1.35, 0, OR, 's'], [1, 0.03, 0xff5a14, 'g'], [0.45, 0.06, 0xffc040, 'g']])
        b.add(coudre(bord(k).map(R => R.map(p => [p[0], y * g + h * g, p[2]]))), { c: c1, ch, jit: 0 });
    };
    if (L >= 5) {
      piece('la lave');
      coulee([[-9.8, -12.5, 0.2], [-12, -9, 1.5], [-13.6, -5.5, 1.7], [-15, -2.5, 0.9], [-17.6, -1, 0.7]], 0.33);
      coulee([[-10.5, -9, 0.15], [-8.5, -13, 0.6], [-6, -15.8, 0.9], [-5.6, -18, 0.6]], 0.33);
      coulee([[10.6, 1.5, 0.15], [12, -1, 0.6], [12.1, -4.5, 0.75], [11.2, -8.5, 0.6], [8.4, -11.6, 0.15]], 0.33);
      coulee([[-4.5, 8.6, 0.1], [-6.2, 10.8, 0.4], [-5.6, 13, 0.5], [-7.4, 15.4, 0.3]], 0.33);
    }
    if (L >= 5) {
      const po = [0, 8.15 * g, ZH + 6.3 * g],
        bb = K.make(96),
        c = 0x3fb8a4,
        cl = 0x8ff0d8,
        kb = 1.45 * g;
      bb.group({ p: po, s: kb }, () => {
        bb.add(K.sph(1, 10, 7), { p: [0, 0.85, 0], s: [0.62, 0.8, 0.6], c, c2: cl, jit: 0.06 });
        bb.add(K.sph(1, 8, 6), { p: [0, 0.8, 0.2], s: [0.44, 0.64, 0.46], c: 0xf6e8c0, jit: 0.03 });
        bb.add(K.sph(1, 10, 7), { p: [0, 1.95, 0.12], s: [0.6, 0.52, 0.56], c, c2: cl, jit: 0.06 });
        bb.add(K.sph(1, 12, 8), { s: [0.34, 0.23, 0.38], p: [0, 1.8, 0.66], c: cl, jit: 0.05 });
        for (const s of [1, -1]) {
          bb.add(K.sph(0.17, 8, 6), { p: [s * 0.36, 2.08, 0.55], c: 0xffd850, ch: 'g', jit: 0 });
          bb.add(K.sph(0.085, 6, 5), { p: [s * 0.38, 2.08, 0.69], c: 0x141018, jit: 0 });
          bb.add(K.cone(0.12, 0.55, 5), { p: [s * 0.3, 2.55, -0.1], r: [-0.35, 0, -s * 0.3], c: T.corne, jit: 0.04 });
          bb.add(K.sph(1, 7, 5), { p: [s * 0.52, 0.4, 0.16], s: [0.27, 0.36, 0.4], c, jit: 0.06 });
          bb.add(K.sph(1, 10, 7), { s: [0.21, 0.14, 0.36], p: [s * 0.55, 0.13, 0.42], c: cl, jit: 0.05 });
          bb.add(K.tube([[s * 0.5, 1.15, 0.2], [s * 0.72, 0.95, 0.5], [s * 0.6, 1.02, 0.75]], [0.13, 0.11, 0.07], 5), { c, jit: 0.05 });
        }
        bb.add(K.tube(K.curve([[0, 0.45, -0.4], [0.5, 0.25, -1], [1.1, 0.35, -0.9], [1.35, 0.8, -0.6]], 8), [0.34, 0.3, 0.26, 0.22, 0.18, 0.14, 0.1, 0.06, 0], 6), { c, c2: cl, jit: 0.06 });
        for (let i = 0; i < 4; i++) bb.add(K.cone(0.13, 0.4, 4), { p: [0, 2.45 - i * 0.5, -0.42 - (i > 0 ? 0.12 : 0)], r: [-0.8, 0, 0], c: 0xffb060, jit: 0.04 });
      });
      parts.push({ name: 'bebe', b: bb, parent: 'tete', pivot: po, anim: [{ k: 'rot', axis: 'z', amp: 0.09, sp: 2.2 }, { k: 'pos', axis: 'y', amp: 0.12 * g, sp: 4.4, abs: true }] });
      for (const s of [1, -1]) {
        const ab = K.make(97),
          pv = [po[0] + s * 0.35 * kb, po[1] + 1.3 * kb, po[2] - 0.4 * kb],
          q = (x, y, z) => [pv[0] + s * x * kb, pv[1] + y * kb, pv[2] + z * kb],
          bout = [q(1.15, 0.95, -0.2), q(1.5, 0.2, -0.3), q(1.05, -0.2, -0.35), q(0.45, -0.35, -0.2)];
        ab.add(K.face([q(0, 0, 0)].concat(bout), { dbl: true }), { c: 0xffa860, c2: 0xffd890, jit: 0.04 });
        ab.add(K.tube([q(0, 0, 0), bout[0], q(1.2, 1.15, -0.15)], [0.09 * kb, 0.06 * kb, 0], 5), { c, jit: 0 });
        parts.push({ name: s > 0 ? 'aileD' : 'aileG', b: ab, parent: 'bebe', pivot: pv, anim: [{ k: 'rot', axis: 'z', amp: 0.45, sp: 7, ph: s > 0 ? 0 : PI }] });
      }
    }
    if (L >= 5) {
      for (const [x, z, r] of [[-3.9, -9.6, 1.5], [3.6, -9.8, 1.2]])
        d.group({ p: [x * g, F, z * g], s: r * g * 0.62 }, () => {
          d.add(K.lathe([[1.6, 0], [1.2, 0.45], [0.6, 0.95], [0.01, 1.2]], 10), { c: 0xc9952a, c2: ORL, ch: 's', jit: 0.16 });
          for (let i = 0; i < 12; i++) {
            const a = i * 2.4,
              q = 0.3 + 0.1 * i;
            d.add(K.cyl(0.2, 0.2, 0.06, 6), { p: [Math.cos(a) * q, 1.22 - q * 0.75, Math.sin(a) * q], r: [0.4 * Math.sin(a * 3), 0, 0.4 * Math.cos(a * 2)], c: ORL, ch: 's', jit: 0.04 });
          }
          for (let i = 0; i < 4; i++) d.add(K.oct(0.22), { p: [Math.cos(i * 1.7) * 0.7, 0.95, Math.sin(i * 1.7) * 0.7], c: [0xff4a6a, 0x4ad0ff, 0x6af08a, 0xc07aff][i], c2: 0xffffff, ch: 'g', jit: 0 });
        });
    }
    // les deux cous du niveau 6 : leur chemin (en g), puis le bout où s'attache la tête
    const cou = s => K.curve([[4, 8.4, 0], [7.6, 12.2, 3.4], [10.4, 16.4, 2.4], [10.6, 21, 2.6]].map(p => [s * p[0] * g, p[1] * g, p[2] * g]), 12);
    if (L >= 6) {
      for (const s of [1, -1]) {
        const c = cou(s),
          rc = c.map((_, i) => (2.1 - 0.075 * i) * g),
          eo = { v: [], n: null };
        for (let q = 0; q < 3; q++) {
          const de = q * 4,
            a = de + 4;
          piece('cou' + (s > 0 ? 'D' : 'G') + (q + 1));
          b.add(K.tube(c.slice(de, Math.min(13, a + 2)), rc.slice(de, Math.min(13, a + 2)), 9), { c: T.f, c2: T.e, jit: 0.1 });
          if (q) b.add(K.sph(rc[de] * 1.02, 12, 8), { p: c[de], c: T.f, c2: T.e, jit: 0.04 });
          ecaillesDe(ch => ecailler(c, rc, 11, -1, () => (rnd() < 0.2 ? eo.v : ch()), de, a));
          b.add({ v: eo.v.splice(0), n: null }, { c: OR, c2: ORL, jit: 0.04 });
          for (let i = Math.max(2, de); i < a; i++) b.add(K.cone(0.32, 1.5, 8), { p: [c[i][0], c[i][1] + 0.5 * g, c[i][2] - rc[i] * 1.05], r: [-1.1, 0, 0], s: g, c: T.f, c2: ORL, jit: 0.05 });
        }
      }
    }
    if (L >= 6) {
      for (const s of [1, -1]) {
        const t = K.make(100 + s),
          pj = K.make(130 + s),
          noms = [],
          c = cou(s)[12],
          k = 0.44 * g;
        t.group({ p: c, r: [0.16, s * 0.32, 0], s: k }, () => t.group({ p: [0, -6.2, 1.2] }, () => tete(t, T, { L, noeud: n => noms.push([n, t.items.length]), ouvre: -0.1, paupieres: fn => pj.group({ p: c, r: [0.16, s * 0.32, 0], s: k }, () => pj.group({ p: [0, -6.2, 1.2] }, () => fn(pj))) })));
        const im = noms.findIndex(n => n[0] === 'la mâchoire du bas'),
          mj = K.make(140 + s),
          cote = s > 0 ? 'D' : 'G',
          bouge = t.items.splice(noms[im][1], noms[im + 1][1] - noms[im][1]);
        mj.items.push(...bouge);
        parts.push({ name: 'machoire' + cote, b: mj, parent: 'tete' + cote, pivot: [3, 7, 11].map(i => bouge[0].m[i]) });
        parts.push({ name: 'paupieres' + cote, b: pj, parent: 'tete' + cote, pivot: [c[0] + s * 0.32 * 4.9 * k, c[1] + 2.5 * k, c[2] + 5 * k] });
        parts.push({ name: s > 0 ? 'teteD' : 'teteG', b: t, parent: 'cou' + cote + '3', pivot: c, anim: [{ k: 'rot', axis: 'y', amp: 0.13, sp: 0.8, ph: s }, { k: 'rot', axis: 'x', amp: 0.05, sp: 1.1, ph: s * 2 }] });
      }
    }
    if (L >= 6) {
      for (const s of [1, -1]) {
        const fj = K.make(110 + s),
          c = cou(s)[12],
          k = 0.44 * g,
          pv = [c[0] + s * 0.32 * 9 * k, c[1] - 3.6 * k, c[2] + 9.6 * k];
        fj.group({ p: pv, r: [0.24, s * 0.32, 0], s: g }, () => {
          fj.group({ r: [PI / 2, 0, 0] }, () => feu(fj, 6.6, 1.15, 9, 5 + s));
        });
        parts.push({ name: s > 0 ? 'feuD' : 'feuG', b: fj, parent: s > 0 ? 'teteD' : 'teteG', pivot: pv, anim: [{ k: 'scl', axis: 'z', amp: 0.2, sp: 11, ph: s }, { k: 'scl', axis: 'x', amp: 0.1, sp: 14 }] });
      }
    }
    if (L >= 6) {
      piece('la couronne');
      b.group({ p: [0, 10.5 * g, ZH + 1.5 * g], s: g }, () => {
        b.add(K.cyl(2.15, 1.95, 0.9, 16, { open: true }), { c: OR, c2: ORL, ch: 's', jit: 0.03 });
        b.add(K.cyl(1.9, 1.75, 0.9, 16), { p: [0, -0.06, 0], c: NUITL, jit: 0.03 });
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * 2 * PI,
            h = i % 9 === 0 ? 2.5 : i % 2 ? 1.5 : 1.9;
          b.add(K.cone(0.34, h, 4), { p: [Math.sin(a) * 2.12, 0.4 + h / 2, Math.cos(a) * 2.12], r: [0, a, 0], s: [1, 1, 0.6], c: OR, c2: ORL, ch: 's', jit: 0 });
          b.add(K.oct(0.26), { p: [Math.sin(a) * 2.14, 0.05, Math.cos(a) * 2.14], c: i % 3 ? 0xff4a6a : 0x4ad0ff, c2: 0xffffff, ch: 'g', jit: 0 });
        }
      });
    }
    if (L >= 6) {
      const ch = [0, YT + 23 * g, TZ],
        cf = K.make(120);
      cf.add(K.oct(1.7 * g), { p: ch, s: [0.85, 1.35, 0.85], c: 0xff4a10, c2: 0xffe070, ch: 'g', jit: 0 });
      cf.add(K.ico(2.5 * g, 1), { p: ch, s: [1, 1.25, 1], c: 0x3a1204, ch: 'x', jit: 0 });
      parts.push({ name: 'coeur', b: cf, parent: 'body', pivot: ch, anim: [{ k: 'rot', axis: 'y', sp: 0.7, spin: true }, { k: 'pos', axis: 'y', amp: 0.35 * g, sp: 1.2 }] });
      [[3.4, 0.35, 0.9], [4.2, -0.5, -0.6]].forEach(([r, inc, sp], i) => {
        const an = K.make(121 + i);
        an.group({ p: ch, r: [PI / 2 + inc, 0, 0], s: g }, () => {
          an.add(K.torus(r, 0.15, 5, 30), { c: OR, c2: ORL, ch: 's', jit: 0 });
          for (let q = 0; q < 6; q++) an.add(K.oct(0.32), { p: [Math.cos((q / 6) * 2 * PI) * r, Math.sin((q / 6) * 2 * PI) * r, 0], c: 0xffb040, c2: 0xfff4c0, ch: 'g', jit: 0 });
        });
        parts.push({ name: 'anneau' + i, b: an, parent: 'body', pivot: ch, anim: [{ k: 'rot', axis: 'y', sp, spin: true }] });
      });
      piece('les cristaux');
      for (const [x, z, t] of [[-16.2, 6, 1], [15.6, 11, 0.9], [16.8, -8, 1.1], [-15.6, -9.4, 1.2], [10.6, 15, 0.8], [-10.8, 14.4, 0.85], [0, -18, 1.1]])
        b.group({ p: [x * g, 0.2 * g, z * g], s: t * g }, () => {
          for (const [dx, dz, h, r, w] of [[0, 0, 3.6, 0.55, 0], [0.7, 0.3, 2.2, 0.4, -0.35], [-0.65, 0.2, 2.5, 0.42, 0.3], [0.1, -0.6, 1.8, 0.36, 0.1]])
            b.group({ p: [dx, 0, dz], r: [0, 0, w] }, () => {
              b.add(K.cyl(r, r * 0.7, h * 0.7, 6), { p: [0, h * 0.35, 0], c: 0x6a3fd0, c2: VIT, ch: 'g', jit: 0.12 });
              b.add(K.cone(r, h * 0.3, 6), { p: [0, h * 0.85, 0], c: VIT, c2: VITL, ch: 'g', jit: 0.08 });
            });
        });
    }
    // ---- les pièces qui bougent : on les sort du corps, chacune autour de son articulation ----
    const mobiles = {
      'la mâchoire du bas': ['machoire', 'body', [0, 0.25 * g, ZH - 2.6 * g]],
      'le bout de la queue': ['queue', 'body', chQ[QB]]
    };
    for (const n of ['la mâchoire du haut', 'les rides et les cicatrices', 'les joues et les crocs', 'les yeux', 'les cornes', 'la couronne']) mobiles[n] = ['tete', 'body', PT];
    if (L >= 6)
      for (const s of [1, -1])
        for (let q = 0; q < 3; q++) {
          const n = 'cou' + (s > 0 ? 'D' : 'G');
          mobiles[n + (q + 1)] = [n + (q + 1), q ? n + q : 'body', cou(s)[q * 4]];
        }
    if (L >= 3) for (const s of [1, -1]) mobiles['aile' + s] = [s > 0 ? 'voileD' : 'voileG', 'body', (L < 5 ? [4.6, 9, -0.5] : [5, 9.4, -0.5]).map((x, i) => x * g * (i ? 1 : s))];
    const garde = [],
      restent = [],
      sorties = {};
    morceaux.forEach(([nom, de], i) => {
      const items = b.items.slice(de, i + 1 < morceaux.length ? morceaux[i + 1][1] : b.items.length),
        M = mobiles[nom];
      if (!M) return restent.push([nom, garde.length]), garde.push(...items);
      if (!sorties[M[0]]) parts.unshift((sorties[M[0]] = { name: M[0], b: K.make(150), parent: M[1], pivot: M[2] }));
      sorties[M[0]].b.items.push(...items);
    });
    b.items.splice(0, b.items.length, ...garde);
    morceaux.splice(0, morceaux.length, ...restent);
    // ---- la vie du dragon : vie(e) rend la pose de chaque pièce, { nom: { r, p, s, a } } (r et p s'ajoutent au repos, s multiplie, a : la force des petits mouvements `anim`)
    // e.eveil  0 le joueur est hors ligne, il dort · 1 en ligne, il est réveillé      e.gueule  0 fermée · 1 ouverte, on peut entrer (le repos)
    // e.souffle −1…1 la respiration · e.clin 1 les yeux fermés un instant · e.regard [gauche/droite, haut/bas] · e.queue −1…1 · e.ailes 0…1 déployées · e.feu 0…1 · e.saut 0…1 le bébé
    // Rien n'est branché au jeu. À faire là-bas : `eveil` suit la présence, `gueule` la distance (ouvrir dès 14 m de la gueule, fermer après 20 m, jamais si quelqu'un est dedans).
    const doux = x => {
        const k = Math.max(0, Math.min(1, x));
        return k * k * (3 - 2 * k);
      },
      entre = (x, a, b2) => doux((x - a) / (b2 - a)), // 0 avant a, 1 après b
      vie = e => {
        const { eveil = 1, gueule = 1, souffle = 0, clin = 0, regard = [0, 0], queue = 0, ailes = 0, feu: braise = 1, saut = 0 } = e,
          q = 1 - gueule,
          dort = 1 - eveil,
          yeux = v => {
            const f = Math.max(clin, 1 - entre(v, 0.15, 0.6));
            return { s: f < 0.02 ? [0, 0, 0] : [1, f, 1] };
          },
          R = {
            tete: { r: [0.27 * q + 0.012 * souffle - 0.03 * regard[1] * gueule, 0.09 * regard[0], 0], p: [0, (-1.05 * q + 0.1 * souffle) * g, 0] },
            machoire: { r: [-0.13 * q, 0, 0] },
            paupieres: yeux(eveil),
            queue: { r: [0, 0.2 * queue, 0] },
            souffle: { s: [1, 1, 1].map(x => x * (1 + 0.25 * souffle)) },
            bebe: { r: [0.95 * dort, 0, 0.25 * dort], p: [0, (-0.1 * dort + 1.6 * saut) * g, 0.3 * dort * g], s: [1, 1 - 0.12 * dort + 0.04 * souffle * dort, 1], a: eveil },
            aileD: { a: eveil },
            aileG: { a: eveil },
            coeur: { s: [1, 1, 1].map(x => x * (0.65 + 0.35 * eveil)) }
          };
        for (const [n, s, retard] of [['D', 1, 0], ['G', -1, 0.22]]) {
          // la tête de droite se réveille la première, l'autre la suit
          const v = entre(eveil, retard, 0.78 + retard),
            d = 1 - v;
          R['voile' + n] = { r: [0, 0, s * (-0.3 * d + 0.16 * ailes + 0.015 * souffle)] };
          R['cou' + n + 1] = { r: [1.12 * d + 0.015 * souffle, 0, s * (0.1 * d)] };
          R['cou' + n + 2] = { r: [0.62 * d - 0.05 * regard[1] * v, 0.16 * regard[0] * v, 0] };
          R['cou' + n + 3] = { r: [0.2 * d, 0.16 * regard[0] * v, 0] };
          R['tete' + n] = { r: [-1.75 * d - 0.22 * regard[1] * v, 0.25 * regard[0] * v, 0], a: 0.15 + 0.85 * v };
          R['machoire' + n] = { r: [-0.36 * (1 - v * Math.min(1, 0.25 + braise)), 0, 0] };
          R['paupieres' + n] = yeux(v);
          R['feu' + n] = { s: [1, 1, 1].map(x => x * braise * entre(v, 0.7, 1)) };
        }
        return R;
      },
      onde = (t, T, ph = 0) => Math.sin((2 * PI * t) / T + ph),
      cligne = (t, ...L2) => Math.max(0, ...L2.map(x => 1 - Math.abs(t - x) / 0.16)),
      scenes = [
        // Il dort : la gueule fermée, les deux têtes couchées, il respire lentement.
        { nom: 'Il dort', duree: 8, pose: t => vie({ eveil: 0, gueule: 0, souffle: onde(t, 4), queue: 0.15 * onde(t, 8), feu: 0 }) },
        // Tu te connectes : la grande tête ouvre les yeux, puis une tête se lève, puis l'autre, et elles crachent le feu.
        {
          nom: 'Tu te connectes',
          duree: 16,
          pose: t => {
            const v = Math.min((t - 1) / 4.5, (15.5 - t) / 3.5),
              eveil = Math.max(0, Math.min(1, v));
            return vie({ eveil, gueule: entre(t, 5, 6.2) - entre(t, 11, 12.4), souffle: onde(t, 4), ailes: entre(t, 4.5, 6) - entre(t, 8, 10), feu: (entre(t, 5.6, 6.4) - entre(t, 9.5, 11)) * (1 + 0.35 * Math.max(0, onde(t, 2))), clin: cligne(t, 5.2, 8.6), queue: (entre(t, 6, 7) - entre(t, 9, 10)) * onde(t, 1), saut: Math.max(0, onde(t, 1)) * 0.4 * (entre(t, 6.5, 7) - entre(t, 8.5, 9)) });
          }
        },
        // Il veille : les têtes regardent autour, elles clignent des yeux, le feu va et vient.
        {
          nom: 'Il veille',
          duree: 16,
          pose: t => vie({ souffle: onde(t, 4), regard: [1.1 * onde(t, 16) + 0.3 * onde(t, 16 / 3), 0.5 * onde(t, 8, 1)], clin: cligne(t, 2.5, 6.8, 7.3, 12.4), queue: 0.35 * onde(t, 4), ailes: 0.3 + 0.3 * onde(t, 8), feu: 0.25 + 0.75 * doux(0.5 + 0.9 * onde(t, 8)) })
        },
        // Tu t'éloignes : il te suit des yeux, puis la gueule se ferme. Tu reviens : elle se rouvre.
        {
          nom: 'Tu t’en vas',
          duree: 12,
          pose: t => vie({ gueule: 1 - entre(t, 1.5, 3) + entre(t, 7, 8), souffle: onde(t, 4), regard: [0.5 * onde(t, 12), -0.4 * (entre(t, 0.5, 2) - entre(t, 9, 11))], clin: cligne(t, 4.5, 8.3), queue: 0.2 * onde(t, 4), feu: 0.2 + 0.8 * (entre(t, 0, 0.5) * 0 + entre(t, 7.4, 8.2) - entre(t, 9.5, 11.5)) })
        },
        // Quand tu rentres, il te fait la fête. Il baisse les têtes vers toi, remue la queue, et le bébé saute.
        {
          nom: 'Il fait la fête',
          duree: 8,
          pose: t => {
            const f = entre(t, 0.4, 1.6) - entre(t, 6, 7.6);
            return vie({ souffle: onde(t, 4), regard: [0.25 * f * onde(t, 2), -1.5 * f], queue: f * onde(t, 1), ailes: f * (0.5 + 0.5 * onde(t, 2)), saut: f * Math.abs(onde(t, 2)), clin: cligne(t, 2, 5.2), feu: 1 - 0.85 * f });
          }
        }
      ];
    return {
      parts: [{ name: 'body', b }].concat(parts),
      morceaux,
      vie,
      scenes,
      bake: { ground: 0.15, groundH: 0.9 },
      porte: [0, 17 * g],
      rad: 21 * g
    };
  };
  MODELS['cel.maison-dragon'].nom = 'Maison du dragon';
  MODELS['cel.maison-dragon'].categorie = 'Bâtiments';
  MODELS['cel.maison-dragon'].exemplaires = 6;
  MODELS['cel.maison-dragon'].studio = {"id":"SDRAGN","nom":"Maison du dragon","etape":5,"qui":"claude","sert":"La maison du joueur, du niveau 1 au niveau 6, dans le thème fantastique dragon. Demande du 25/12 : « tu vas me générer de toi-même, sans me demander d’accord, sans faire de croquis, la maison du level 1 au niveau 6 ».","taille":80,"element":"feu","budget":0,"jeu":"lobby","notes":{"commande":"Demandée à la voix le 25/12, construite en direct. Taille : 38 m de large au niveau 1, 80 m au niveau 6. Aucun budget de triangles n’a été choisi.","concept":"Étape sautée : pas de croquis, à ta demande. L’idée retenue : la maison est un dragon couché, on entre par la gueule. Chaque niveau ajoute : 1 le dragon, 2 les pattes, le nid et les braseros, 3 les ailes et le trésor, 4 la tour et les bannières, 5 les ailes ouvertes, la lave et le bébé dragon, 6 deux têtes de plus, la couronne et le cœur de feu.","maquette":"Étape sautée : pas de maquette avant le modèle. Ces blocs sont les grands volumes, relevés après coup sur le modèle fini, au niveau 6.","modele":"Construit pièce par pièce dans le Direct, en code, sans Blender. Deux reprises à ta demande : le lissage et les teintes du village, puis les écailles, le feu, les veines, les rides et les cicatrices. Ici, le modèle est posé d’un bloc : ses pièces se changent dans le code.","animation":"Cinq mouvements faits et montrés dans le Direct : il dort, il se réveille, il veille, la gueule se ferme et se rouvre, il fait la fête. La frise du Studio ne sait pas les rejouer ; ils sont dans le fichier du modèle (scenes).","jeu":"Pas dans le jeu, à ta demande. Avant de l’y mettre : les collisions et les appartements manquent, et le niveau 6 fait 91 170 triangles contre 48 668 pour le palais actuel. Pas essayé dans le jeu."},"modif":1798172786000,"modele":{"v":1,"pieces":[{"id":"p1","nom":"Maison du dragon","f":"modele","k":"cel.maison-dragon","p":[0,0,0],"r":[0,0,0],"s":[1,1,1],"c":"#cccccc","mat":"pierre","niv":1}],"groupes":[],"parties":[]},"maquette":{"v":1,"pieces":[{"id":"m1","nom":"Socle","f":"cylindre","p":[0,0.3,0],"r":[0,0,0],"s":[76,0.6,76],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m2","nom":"Corps","f":"boule","p":[0,9,-10],"r":[0,0,0],"s":[36,24,36],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m3","nom":"Tête","f":"cube","p":[0,14,19],"r":[0,0,0],"s":[16,10,24],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m4","nom":"Mâchoire","f":"cube","p":[0,1.2,19],"r":[0,0,0],"s":[16,1.4,24],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m5","nom":"Queue","f":"cube","p":[28,2.4,-6],"r":[0,0,0],"s":[6,4,40],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m6","nom":"Queue, derrière","f":"cube","p":[14,2.4,-30],"r":[0,0,0],"s":[26,4,6],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m7","nom":"Tour","f":"cylindre","p":[0,30,-10],"r":[0,0,0],"s":[10,22,10],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m8","nom":"Toit de la tour","f":"cone","p":[0,46,-10],"r":[0,0,0],"s":[12,12,12],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m9","nom":"Cou, droite","f":"cylindre","p":[17,29,4],"r":[0,0,0],"s":[7,24,7],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m10","nom":"Tête, droite","f":"cube","p":[21,44,10],"r":[0,0,0],"s":[7,6,14],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m11","nom":"Aile, droite","f":"cube","p":[28,30,-9],"r":[0,0,0],"s":[22,22,1],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m12","nom":"Cou, gauche","f":"cylindre","p":[-17,29,4],"r":[0,0,0],"s":[7,24,7],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m13","nom":"Tête, gauche","f":"cube","p":[-21,44,10],"r":[0,0,0],"s":[7,6,14],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m14","nom":"Aile, gauche","f":"cube","p":[-28,30,-9],"r":[0,0,0],"s":[22,22,1],"c":"#cccccc","mat":"pierre","niv":1}],"groupes":[]}};
  MODELS['cel.maison-dragon'].origine = { de: 'claude' };
  }
}
