// Les êtres et les véhicules de Hennebont, au kit K : ETRES.voiture(genre), .habitant(), .chien()… Avant = +Z, sol = 0, en mètres.
// Le blanc pur (0xffffff) prend la teinte de chacun. o.jambe = 1 ou -1 : la pièce balance quand il marche.
var ETRES = (() => {
  const B = 0xffffff, VI = 0x27323d, N = 0x1d1f22, PI = Math.PI;
  const roues = (b, l, z0, z1) => { for (const x of [l, -l]) for (const z of [z0, z1]) b.add(K.cyl(0.33, 0.33, 0.24, 10), { p: [x, 0.33, z], r: [0, 0, PI / 2], c: N }); };
  // une caisse vue de côté (z, y) étirée en largeur ; o : le haut plus étroit
  const profil = (b, P, w, c, k = 1) => {
    if (P.reduce((s, [z, y], i) => { const [Z, Y] = P[(i + 1) % P.length]; return s + z * Y - Z * y; }, 0) < 0) P = P.slice().reverse();
    const v = [], t = (a, d, e) => v.push(...a, ...d, ...e), n = P.length, ym = Math.min(...P.map(p => p[1])), yM = Math.max(...P.map(p => p[1])),
      A = s => P.map(([z, y]) => [s * w * (1 - ((1 - k) * (y - ym)) / (yM - ym || 1)), y, z]), G = A(1), D = A(-1);
    for (let i = 1; i + 1 < n; i++) { t(G[0], G[i + 1], G[i]); t(D[0], D[i], D[i + 1]); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; t(G[i], G[j], D[j]); t(G[i], D[j], D[i]); }
    b.add({ v, n: null }, { c, jit: 0 });
  };
  const E = {
    voiture(g) {
      const b = K.make(3);
      if (g === 'bus') {
        profil(b, [[-9.6, 0.45], [-9.6, 2.9], [1.3, 2.9], [1.5, 1.4], [1.5, 0.45]], 1.25, 0xf3f4f2);
        profil(b, [[-9.62, 0.44], [-9.62, 1.1], [1.52, 1.1], [1.52, 0.44]], 1.27, 0x1f9d8a);
        for (const x of [1.262, -1.262]) b.add(K.box(0.02, 1.05, 9.8), { p: [x, 2.05, -4.2], c: VI });
        b.add(K.box(2.2, 1.4, 0.06), { p: [0, 1.95, 1.44], r: [-0.12, 0, 0], c: VI });
        roues(b, 1.12, 0, -6.6);
        b.add(K.box(2, 0.25, 0.05), { p: [0, 2.72, 1.36], c: 0xffb84a });
      } else {
        const h = g === 'utilitaire' ? 0.55 : g === 'suv' ? 0.2 : 0, z = 0.9;
        profil(b, [[-3.45, 0.32], [-3.5, 0.95 + h * 0.4], [z - 0.25, 0.92 + h * 0.4], [z, 0.72 + h * 0.3], [z, 0.32]], 0.88, B);
        if (g === 'utilitaire') { profil(b, [[-3.48, 0.9], [-3.4, 1.95], [-0.7, 1.95], [0.1, 1.1]], 0.86, B, 0.92); profil(b, [[-1.5, 1.2], [-1.5, 1.8], [-0.68, 1.8], [-0.12, 1.2]], 0.875, VI, 0.94); b.add(K.box(1.4, 0.65, 0.04), { p: [0, 1.5, -0.27], r: [-0.76, 0, 0], c: VI }); }
        else { profil(b, [[-3.35, 0.9 + h * 0.4], [-2.85, 1.42 + h], [-1.25, 1.44 + h], [-0.3, 0.9 + h * 0.4]], 0.84, VI, 0.8); profil(b, [[-2.9, 1.4 + h], [-2.8, 1.47 + h], [-1.3, 1.49 + h], [-1.2, 1.42 + h]], 0.69, B); }
        roues(b, 0.8, 0.05, -2.6);
        for (const x of [0.6, -0.6]) { b.add(K.box(0.34, 0.16, 0.05), { p: [x, 0.68 + h * 0.3, z], c: 0xfdf6dc }); b.add(K.box(0.3, 0.16, 0.05), { p: [x, 0.8 + h * 0.3, -3.5], c: 0xc22a22 }); }
      }
      return b;
    },
    habitant() {
      const b = K.make(5);
      for (const j of [1, -1]) { b.add(K.box(0.15, 0.82, 0.17, 1.15, 1.15), { p: [j * 0.1, 0.45, 0], c: 0x38425c, jambe: j }); b.add(K.box(0.15, 0.09, 0.28), { p: [j * 0.1, 0.045, 0.05], c: 0x2a2523, jambe: j }); b.add(K.box(0.11, 0.6, 0.13), { p: [j * 0.29, 1.12, 0], r: [0, 0, j * 0.09], c: B, jambe: -j * 0.7 }); b.add(K.box(0.09, 0.12, 0.1), { p: [j * 0.32, 0.78, 0], c: 0xe0ac88, jambe: -j * 0.7 }); }
      b.add(K.box(0.4, 0.62, 0.24, 1.15, 1), { p: [0, 1.14, 0], c: B });
      b.add(K.sph(0.135, 7, 5), { p: [0, 1.62, 0.01], c: 0xe6b592 });
      b.add(K.sph(0.15, 7, 4, { t1: PI * 0.55 }), { p: [0, 1.65, -0.02], c: 0x4a3426 });
      return b;
    },
    chien() {
      const b = K.make(6);
      b.add(K.box(0.2, 0.22, 0.52), { p: [0, 0.42, 0], c: B });
      b.add(K.box(0.17, 0.18, 0.2), { p: [0, 0.6, 0.32], c: B });
      b.add(K.box(0.1, 0.1, 0.13), { p: [0, 0.56, 0.47], c: 0x3a2d25 });
      for (const j of [1, -1]) { b.add(K.box(0.04, 0.13, 0.08), { p: [j * 0.09, 0.7, 0.28], c: 0x4a382c }); for (const z of [0.2, -0.2]) b.add(K.box(0.06, 0.34, 0.07), { p: [j * 0.075, 0.17, z], c: B, jambe: j * Math.sign(z) * 0.6 }); }
      b.add(K.box(0.05, 0.24, 0.05), { p: [0, 0.6, -0.29], r: [-0.6, 0, 0], c: B });
      return b;
    },
    chat() { return K.make(8).use(E.chien(), { s: [0.6, 0.6, 0.62] }); },
    goeland(blanc = 0xf7f8f8, dos = 0x9aa5ae) {
      const b = K.make(9);
      b.add(K.oct(0.2), { p: [0, 0, 0], s: [0.7, 0.65, 1.7], c: blanc });
      b.add(K.oct(0.1), { p: [0, 0.08, 0.36], c: blanc });
      b.add(K.cone(0.04, 0.16, 4), { p: [0, 0.07, 0.5], r: [PI / 2, 0, 0], c: 0xe8a23a });
      for (const j of [1, -1]) b.add(K.face([[j * 0.08, 0.04, 0.16], [j * 0.62, 0.1, 0.14], [j * 0.95, 0.03, -0.08], [j * 0.5, 0.06, -0.12], [j * 0.08, 0.04, -0.14]], { dbl: true }), { c: dos, aile: j });
      return b;
    },
    pigeon() { return K.make(10).use(E.goeland(0x7d8794, 0x5f6976), { s: 0.55, p: [0, 0.14, 0] }); },
    nageur(g) {
      const b = K.make(11), k = g === 'cygne' ? 1 : 0.5, c = g === 'cygne' ? 0xf8f8f5 : 0x7a5a3c;
      b.add(K.oct(0.42 * k), { p: [0, 0.14 * k, 0], s: [0.8, 0.7, 1.5], c });
      b.add(K.box(0.1 * k, (g === 'cygne' ? 0.75 : 0.35) * k, 0.1 * k), { p: [0, (g === 'cygne' ? 0.6 : 0.4) * k, 0.52 * k], c: g === 'cygne' ? c : 0x2f7a4a });
      b.add(K.box(0.14 * k, 0.15 * k, 0.24 * k), { p: [0, (g === 'cygne' ? 1 : 0.6) * k, 0.6 * k], c: g === 'cygne' ? c : 0x2f7a4a });
      b.add(K.box(0.08 * k, 0.07 * k, 0.16 * k), { p: [0, (g === 'cygne' ? 0.97 : 0.57) * k, 0.78 * k], c: 0xe8912f });
      return b;
    },
    train(tete) {
      const b = K.make(12), L = 9.4;
      b.add(K.box(2.8, 2.7, L * 2 - (tete ? 1.8 : 0)), { p: [0, 2.05, tete ? -0.9 : 0], c: 0xf1f3f4, jit: 0 });
      b.add(K.box(2.84, 0.7, L * 2 - (tete ? 1.8 : 0)), { p: [0, 1.05, tete ? -0.9 : 0], c: 0x1f5fae, jit: 0 });
      b.add(K.box(2.86, 0.85, L * 2 - (tete ? 3 : 1)), { p: [0, 2.35, tete ? -1.2 : 0], c: VI, jit: 0, ch: 'fen' });
      b.add(K.box(2.5, 0.35, L * 2 - 2.5), { p: [0, 3.55, -0.6], c: 0xc3c9cf });
      if (tete) { profil(b, [[7.5, 0.7], [7.5, 3.4], [8.1, 3.2], [9.3, 1.5], [9.3, 0.7]], 1.4, 0x1f5fae); b.add(K.box(2.2, 1.35, 0.05), { p: [0, 2.45, 8.72], r: [-0.62, 0, 0], c: VI }); }
      for (const z of [-6.5, 6.5]) b.add(K.box(2, 0.6, 2.6), { p: [0, 0.4, z], c: 0x3a3d42 });
      return b;
    },
    bateau(g) {
      const b = K.make(13);
      if (g === 'kayak') { b.add(K.oct(1), { p: [0, 0.12, 0], s: [0.36, 0.2, 2.1], c: B }); b.add(K.box(0.4, 0.55, 0.28), { p: [0, 0.55, -0.1], c: 0xe25b3a }); b.add(K.sph(0.14, 6, 4), { p: [0, 0.98, -0.1], c: 0xe6b592 }); b.add(K.box(2.1, 0.05, 0.06), { p: [0, 0.62, 0.25], r: [0, 0, 0.35], c: 0x2a2523 }); }
      else { b.add(K.prism([[-1.2, -3.4], [1.2, -3.4], [1.25, 1], [0.7, 2.7], [0, 3.6], [-0.7, 2.7], [-1.25, 1]], 0.95, { y0: -0.2 }), { c: 0xf4f4f0 }); b.add(K.box(2.54, 0.2, 4.4), { p: [0, 0.6, -1.15], c: 0x2a6f9f }); b.add(K.box(1.7, 1.2, 2, 0.85, 0.8), { p: [0, 1.3, 0], c: B }); b.add(K.box(1.62, 0.5, 2.02, 0.92, 0.9), { p: [0, 1.45, 0], c: VI }); }
      return b;
    },
    lampadaire(h) { const b = K.make(14); b.add(K.cyl(0.05, 0.09, h, 5), { p: [0, h / 2, 0], c: 0x3b4650 }); b.add(K.box(0.07, 0.07, 1), { p: [0, h, 0.45], c: 0x3b4650 }); b.add(K.box(0.24, 0.09, 0.5), { p: [0, h - 0.05, 0.9], c: 0xfff2cf }); return b; }
  };
  E.CARROS = [0xf4f5f5, 0xf4f5f5, 0xd5d8da, 0xa9aeb3, 0x6d747b, 0x2c3034, 0x2c3034, 0x23508e, 0x4d86c4, 0xb3262b, 0xd9552e, 0x2f6b4a, 0xe6d9b8];
  E.HABITS = [0xd9483b, 0x2f6fb5, 0xf2c14b, 0x3f9a6a, 0x7c4fa3, 0xf0efe9, 0x36404c, 0xe58bab, 0x4fb3bf, 0xc96f34, 0x8a94a0, 0x203a5f];
  E.POILS = [0x8a5a34, 0xd9b98a, 0x2b2726, 0xf0ebe2, 0xb5763f, 0x7c7c80];
  return E;
})();
