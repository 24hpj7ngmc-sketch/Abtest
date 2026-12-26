// HENNEBONT (MODELS['ville.hennebont']) : la vraie ville (56700), aux vraies mesures, 1 unité = 1 m. Demande de Grand Dieu tout-puissant, 26/12/2026.
// Le plan (rues, maisons, Blavet, relief) vient de hennebont-plan.js. Remparts, basilique, porte Broërec'h, viaduc et ponts sont dessinés ici.
{
  const PI = Math.PI,
    TAU = PI * 2,
    EAU = 1;
  // tout ce qui est commun aux morceaux : le plan, la hauteur du sol, des triangles posés à la main
  const lirePlan = () => {
    const D = MODELS['hennebont.plan'](),
      { x0, z0, pas, nx, nz, H } = D;
    const sol = (x, z) => {
      const u = Math.min(Math.max((x - x0) / pas, 0), nx - 1e-6),
        v = Math.min(Math.max((z - z0) / pas, 0), nz - 1e-6),
        i = Math.floor(u),
        j = Math.floor(v),
        a = u - i,
        b = v - j,
        q = (m, n) => H[n * (nx + 1) + m] / 10,
        A = q(i, j),
        C = q(i + 1, j + 1);
      return a >= b ? A + (q(i + 1, j) - A) * a + (C - q(i + 1, j)) * b : A + (C - q(i, j + 1)) * a + (q(i, j + 1) - A) * b;
    };
    return { D, sol };
  };
  const tri = (v, a, b, c) => v.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]),
    carre = (v, a, b, c, d) => (tri(v, a, b, c), tri(v, a, c, d));

  const T = [];
  T.push(['le sol et les rues', (b, V) => {
    //: Je pose le vrai relief de Hennebont et ses vraies rues : la ville haute à droite, la vallée du Blavet au milieu.
    const { D, sol } = V,
      C = { route: 0x5b5f66, place: 0xd9c39a, chemin: 0xcdb68c, trottoir: 0xb9b6ae, ballast: 0x857a6e, parking: 0x7b7f86, bois: 0x4f8a45, herbe: 0x86bd58, gravier: 0xb5b3a4, paves: 0xc4bba6, jardin: 0x93b86a };
    for (const n in D.sol) {
      const v = [];
      for (const i of D.sol[n]) {
        const x = D.V[i * 2] / 10,
          z = D.V[i * 2 + 1] / 10;
        v.push(x, sol(x, z), z);
      }
      b.add({ v, n: null }, { c: C[n], jit: 0 });
    }
    // la tranche du socle, tout autour
    const v = [];
    for (let i = 0; i < D.nx; i++) for (const [z, s] of [[D.z0, 1], [D.z1, 0]]) {
      const p = D.x0 + i * D.pas, q = p + D.pas, A = [s ? q : p, 0, z], B = [s ? p : q, 0, z];
      carre(v, [A[0], -14, z], [B[0], -14, z], [B[0], sol(B[0], z), z], [A[0], sol(A[0], z), z]);
    }
    for (let i = 0; i < D.nz; i++) for (const [x, s] of [[D.x0, 0], [D.x1, 1]]) {
      const p = D.z0 + i * D.pas, q = p + D.pas, a = s ? q : p, c = s ? p : q;
      carre(v, [x, -14, a], [x, -14, c], [x, sol(x, c), c], [x, sol(x, a), a]);
    }
    b.add({ v, n: null }, { c: 0x8a6a4a, jit: 0.04 });
  }]);

  T.push(['le Blavet', (b, V) => {
    //: Le Blavet traverse la ville, avec ses quais de granit.
    const { D, sol } = V,
      v = [],
      q = [];
    for (const i of D.eau) v.push(D.V[i * 2] / 10, EAU, D.V[i * 2 + 1] / 10);
    b.add({ v, n: null }, { c: 0x3f86ad, jit: 0, ch: 'eau' });
    for (const L of D.quais) for (let i = 0; i + 1 < L.length; i++) {
      const [ax, az] = L[i].map(t => t / 10), [bx, bz] = L[i + 1].map(t => t / 10), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 13)),
        bord = [D.x0, D.x1].some(x => Math.abs(ax - x) < 0.2 && Math.abs(bx - x) < 0.2) || [D.z0, D.z1].some(z => Math.abs(az - z) < 0.2 && Math.abs(bz - z) < 0.2);
      if (bord) continue;
      for (let k = 0; k < n; k++) {
        const P = t => [ax + (bx - ax) * t, az + (bz - az) * t], [x, z] = P(k / n), [X, Y] = P((k + 1) / n), h = sol(x, z) + 0.05, g = sol(X, Y) + 0.05;
        carre(q, [x, -1, z], [X, -1, Y], [X, g, Y], [x, h, z]);
        carre(q, [X, -1, Y], [x, -1, z], [x, h, z], [X, g, Y]);
      }
    }
    b.add({ v: q, n: null }, { c: 0x9a9486, jit: 0.05 });
  }]);
  // les bâtiments, quartier par quartier : murs clairs, granit dans la ville close, toits d'ardoise
  const quartier = k => (k[0] & 4 ? 0 : k[0] & 16 ? (k[3][0] < 1500 ? 1 : 2) : k[3][0] < 700 - Math.max(0, 1500 - k[3][1]) * 0.6 || (k[3][1] > 1500 && k[3][0] < 1500) ? (k[3][1] < 2200 ? 3 : 4) : k[3][1] < 0 ? 5 : 6);
  ['la ville close', 'le centre', 'autour de la basilique', 'la rive droite', 'le quartier de la gare', 'le haut de la ville', 'la rive gauche au sud'].forEach((nomQ, iq) => T.push([nomQ, (b, V) => {
    const { D } = V,
      MURS = [0xf2ece0, 0xeae0cc, 0xe6e3dc, 0xf6f1e6, 0xddd0b8, 0xe9d9c4, 0xd8d6cf],
      GRANIT = [0xb3aca0, 0xa79f92, 0xc0b8a8],
      ARD = [0x4a5260, 0x545c6a, 0x414955, 0x5b6270],
      VOL = [0x4f6f8f, 0x7a3b34, 0x4d6b52, 0xe8e4da],
      F = [], // les fenêtres et vitrines (elles s'allument la nuit)
      P = [[], [], [], []], // portes et volets
      Z = new Map(),
      seau = c => Z.get(c) || (Z.set(c, []), Z.get(c));
    D.bat.forEach(([k, y0, y1, L, t], n) => {
      if (quartier(D.bat[n]) !== iq) return;
      const r = K.rng(n * 7 + 3), type = k & 3, vieux = k & 4, mairie = k & 8, ville = k & 16,
        mur = seau(type === 2 || mairie ? 0xc9c0ae : vieux && r() < 0.6 ? GRANIT[Math.floor(r() * 3)] : ville && r() < 0.25 ? GRANIT[2] : MURS[Math.floor(r() * 7)]),
        toit = seau(type ? ARD[Math.floor(r() * 4)] : r() < 0.5 ? 0x9a9a98 : 0x83868a),
        N = L.length / 3, pt = i => [L[i * 3] / 10, L[i * 3 + 2] / 10, L[i * 3 + 1] / 10], b0 = y0 / 10, eg = y1 / 10, h = eg - b0 - 0.9,
        et = Math.max(1, Math.round(h / 2.9));
      for (let i = 0; i < N; i++) {
        const A = pt(i), B = pt((i + 1) % N), l = Math.hypot(B[0] - A[0], B[2] - A[2]);
        carre(mur, [B[0], b0, B[2]], [A[0], b0, A[2]], A, B);
        if (l < 2.4 || h < 2.2) continue;
        const ux = (B[0] - A[0]) / l, uz = (B[2] - A[2]) / l, m = Math.max(1, Math.floor(l / 3.1)), e = 0.06;
        const rect = (v, s, y, w, H, d) => {
          const x = A[0] + ux * s + uz * d, z = A[2] + uz * s - ux * d;
          carre(v, [x + ux * w / 2, y, z + uz * w / 2], [x - ux * w / 2, y, z - uz * w / 2], [x - ux * w / 2, y + H, z - uz * w / 2], [x + ux * w / 2, y + H, z + uz * w / 2]);
        };
        const porte = l > 4 && r() < 0.45 ? Math.floor(r() * m) : -1, vol = P[Math.floor(r() * 4)], magasin = ville && l > 5 && !vieux && r() < 0.4;
        for (let f = 0; f < et; f++) for (let j = 0; j < m; j++) {
          const s = (l * (j + 0.5)) / m, y = eg - h + (f * h) / et;
          if (!f && j === porte) rect(vol, s, y + 0.05, 1, 2.1, e);
          else if (!f && magasin) rect(F, s, y + 0.5, Math.min(2.6, l / m - 0.4), 1.7, e);
          else if (r() < 0.86) {
            rect(F, s, y + 0.95, 0.95, 1.25, e);
          }
        }
      }
      for (let i = 0; i < t.length; i += 3) tri(toit, pt(t[i]), pt(t[i + 1]), pt(t[i + 2]));
      // une ou deux cheminées sur le faîte
      if (type === 1 && N > 4) {
        let c = [...Array(N).keys()].map(pt).filter(p => p[1] > eg + 1.2);
        for (const q of c.slice(0, 2)) {
          const g = c.reduce((a, p) => [a[0] + p[0] / c.length, a[1] + p[2] / c.length], [0, 0]), d = Math.hypot(g[0] - q[0], g[1] - q[2]) || 1, x = q[0] + ((g[0] - q[0]) / d) * 0.7, z = q[2] + ((g[1] - q[2]) / d) * 0.7, w = 0.42;
          for (const [a, c2] of [[[1, 1], [-1, 1]], [[1, -1], [1, 1]], [[-1, -1], [1, -1]], [[-1, 1], [-1, -1]]])
            carre(seau(0xb08d74), [x + a[0] * w, q[1] - 1, z + a[1] * w], [x + c2[0] * w, q[1] - 1, z + c2[1] * w], [x + c2[0] * w, q[1] + 0.9, z + c2[1] * w], [x + a[0] * w, q[1] + 0.9, z + a[1] * w]);
          const y = q[1] + 0.9;
          carre(seau(0x6b5a50), [x - w, y, z - w], [x - w, y, z + w], [x + w, y, z + w], [x + w, y, z - w]);
        }
      }
    });
    for (const [c, v] of Z) if (v.length) b.add({ v, n: null }, { c, jit: 0.03 });
    b.add({ v: F, n: null }, { c: 0x4c5f73, jit: 0.12, ch: 'fen' });
    P.forEach((v, i) => v.length && b.add({ v, n: null }, { c: VOL[i], jit: 0.03 }));
  }]));
  // un pont de pierre : A → B, arches (ouvertures en mètres), piles entre elles ; tab(s) = hauteur du tablier, pied(x, z) = le bas des piles
  const pont = (v, A, B, larg, travees, pile, tab, montee, pied, dess, garde = 1) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, w = larg / 2,
      P = (s, y, q) => [A[0] + ux * s - uz * q, y, A[1] + uz * s + ux * q],
      face = (s0, y0, Y0, s1, y1, Y1) => { carre(v, P(s0, y0, w), P(s1, y1, w), P(s1, Y1, w), P(s0, Y0, w)); carre(v, P(s1, y1, -w), P(s0, y0, -w), P(s0, Y0, -w), P(s1, Y1, -w)); };
    let s = 0;
    const tot = travees.reduce((a, t) => a + t, 0), p = pile || (L - tot) / (travees.length + 1);
    const bloc = (a, c) => {
      const m = P((a + c) / 2, 0, 0), y = pied(m[0], m[2]);
      face(a, y, tab(a) + garde, c, y, tab(c) + garde);
      carre(v, P(a, y, -w), P(a, y, w), P(a, tab(a), w), P(a, tab(a), -w));
      carre(v, P(c, y, w), P(c, y, -w), P(c, tab(c), -w), P(c, tab(c), w));
    };
    for (const t of travees) {
      bloc(s, s + p);
      s += p;
      const h = montee(t), c0 = Math.min(tab(s), tab(s + t)) - 1.3 - h, n = t > 14 ? 12 : 8, arc = u => c0 + h * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
      for (let i = 0; i < n; i++) {
        const a = i / n, c = (i + 1) / n, S = s + a * t, E = s + c * t;
        face(S, arc(a), tab(S) + garde, E, arc(c), tab(E) + garde);
        carre(v, P(S, arc(a), -w), P(E, arc(c), -w), P(E, arc(c), w), P(S, arc(a), w));
      }
      s += t;
    }
    bloc(s, L);
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (L * i) / n, c = (L * (i + 1)) / n;
      carre(dess, P(a, tab(a), w), P(c, tab(c), w), P(c, tab(c), -w), P(a, tab(a), -w));
      for (const q of [w - 0.35, 0.35 - w]) {
        const e = q > 0 ? 1 : -1;
        const G = [P(a, tab(a), q), P(c, tab(c), q), P(c, tab(c) + garde, q), P(a, tab(a) + garde, q)];
        e > 0 ? carre(v, G[1], G[0], G[3], G[2]) : carre(v, ...G);
        const H = [P(a, tab(a) + garde, w * e), P(c, tab(c) + garde, w * e), P(c, tab(c) + garde, q), P(a, tab(a) + garde, q)];
        e > 0 ? carre(v, ...H) : carre(v, H[1], H[0], H[3], H[2]);
      }
    }
  };
  const VIA = { A: [16.5, 569], B: [231.5, 624] },
    yRail = x => (x < 17 ? 20 + ((x + 490) / 507) * 4 : 24 + ((x - 17) / 215) * 1.5),
    JEH = { A: [-23.4, 170], B: [-13.9, 96], l: 14, f: s => 4.15 + 2.1 * Math.sin(PI * Math.min(1, Math.max(0, s / 74.6))) },
    FOR = { A: [-205.8, 63], B: [-190.2, -11], l: 3.2, f: s => 4.2 + 2.6 * Math.sin(PI * Math.min(1, Math.max(0, s / 75.6))) };
  // la hauteur où l'on marche et où l'on roule : le sol, ou le tablier d'un pont
  const surPont = (P, x, z) => {
    const L = Math.hypot(P.B[0] - P.A[0], P.B[1] - P.A[1]), ux = (P.B[0] - P.A[0]) / L, uz = (P.B[1] - P.A[1]) / L, s = (x - P.A[0]) * ux + (z - P.A[1]) * uz, q = Math.abs((z - P.A[1]) * ux - (x - P.A[0]) * uz);
    return s > 0 && s < L && q < P.l / 2 + 0.3 ? P.f(s) : -99;
  };

  T.push(['les remparts', (b, V) => {
    //: Les remparts de la ville close et la tour Saint-Nicolas, en granit, avec leurs créneaux.
    const { D, sol } = V, v = [], cr = [];
    const creneaux = (A, B) => {
      const l = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.floor(l / 1.9);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        b.add(K.box(1, 1, 0.5), { p: [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + 0.5, A[2] + (B[2] - A[2]) * t], r: [0, -Math.atan2(B[2] - A[2], B[0] - A[0]), 0], c: 0xb0a898, jit: 0.05 });
      }
    };
    for (const [R, t] of D.ramp) {
      const P = R.map(([x, z]) => [x / 10, sol(x / 10, z / 10) + 6.5, z / 10]);
      P.forEach((A, i) => {
        const B = P[(i + 1) % P.length];
        carre(v, [B[0], sol(B[0], B[2]) - 3, B[2]], [A[0], sol(A[0], A[2]) - 3, A[2]], A, B);
        if (Math.hypot(B[0] - A[0], B[2] - A[2]) > 6) creneaux(A, B);
      });
      for (let i = 0; i < t.length; i += 3) tri(v, P[t[i]], P[t[i + 1]], P[t[i + 2]]);
    }
    for (const L of D.murs) for (let i = 0; i + 1 < L.length; i++) {
      const A = L[i].map(q => q / 10), B = L[i + 1].map(q => q / 10), l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(l / 10));
      if (l < 1) continue;
      for (let k = 0; k < n; k++) {
        const p = [A[0] + ((B[0] - A[0]) * k) / n, A[1] + ((B[1] - A[1]) * k) / n], q = [A[0] + ((B[0] - A[0]) * (k + 1)) / n, A[1] + ((B[1] - A[1]) * (k + 1)) / n], y = Math.min(sol(...p), sol(...q)), h = Math.abs(sol(...p) - sol(...q)) + 8;
        b.add(K.box(l / n + 0.1, h, 1.6), { p: [(p[0] + q[0]) / 2, y - 3 + h / 2, (p[1] + q[1]) / 2], r: [0, -Math.atan2(q[1] - p[1], q[0] - p[0]), 0], c: 0xa59c8b, jit: 0.05 });
      }
    }
    b.add({ v, n: null }, { c: 0xa9a090, jit: 0.07 });
    const tour = (x, z, r, h, c = 0xa9a090) => {
      const y = sol(x, z) - 3;
      b.add(K.cyl(r, r * 1.08, h + 3, 16), { p: [x, y + (h + 3) / 2, z], c, jit: 0.06 });
      b.add(K.cyl(r * 1.12, r, 1, 16), { p: [x, y + h + 3.2, z], c: 0xb7ae9e });
      for (let i = 0; i < 12; i++) b.add(K.box(1.2, 1, 0.5), { p: [x + Math.sin((i / 12) * TAU) * r * 1.05, y + h + 4.2, z + Math.cos((i / 12) * TAU) * r * 1.05], r: [0, (i / 12) * TAU, 0], c: 0xb7ae9e });
      return y + h + 3.7;
    };
    tour(-73, -79, 6.5, 11);
    // la porte Broërec'h : deux grosses tours, le passage voûté entre elles, un toit d'ardoise en pointe sur chacune
    for (const [x, z] of [[-3.4, -198], [-0.5, -181]]) {
      const y = tour(x, z, 5.2, 13, 0xb2a898);
      b.add(K.cone(4.7, 5.5, 16), { p: [x, y + 2.7, z], c: 0x4a5260, jit: 0.04 });
      for (const [dx, h] of [[5.3, 5], [5.3, 9]]) b.add(K.box(0.2, 1.4, 0.35), { p: [x + dx, sol(x, z) + h, z], c: 0x2c2a28 });
    }
    b.group({ p: [-3.4, sol(-3, -189.5) - 0.5, -189.6], r: [0, 0.17, 0] }, b => {
      b.add(K.box(8, 5, 7.5), { p: [0, 9.5, 0], c: 0xada393, jit: 0.05 });
      for (const q of [1, -1]) b.add(K.box(8, 7.5, 1.8), { p: [0, 3.7, q * 3], c: 0xa59c8b });
      b.add(K.box(8.4, 0.5, 7.9), { p: [0, 12.2, 0], c: 0xb7ae9e });
    });
  }]);

  T.push(['la basilique', (b, V) => {
    //: La basilique Notre-Dame-de-Paradis : le clocher de granit et sa flèche de 65 mètres, qu'on voit de toute la ville.
    const G = 0xb9b0a0, G2 = 0xa89f8f, A = 0x4a5260, VI = 0x3a4f78;
    b.group({ p: [246, V.sol(246, -145) - 0.4, -145.6], r: [0, -0.249, 0] }, b => {
      // la nef et ses bas-côtés sous un seul grand toit, le chœur plus haut
      const nef = (x0, x1, l, eg, fa) => {
        b.add(K.box(x1 - x0, eg, l), { p: [(x0 + x1) / 2, eg / 2, 0], c: G, jit: 0.04 });
        const v = [], w = l / 2 + 0.4, a = [x0, eg, -w], c = [x1, eg, -w], d = [x1, eg, w], e = [x0, eg, w], f = [x0, fa, 0], g = [x1, fa, 0];
        carre(v, e, d, g, f); carre(v, c, a, f, g);
        b.add({ v, n: null }, { c: A, jit: 0.03 });
        const p = []; tri(p, a, e, f); tri(p, d, c, g);
        b.add({ v: p, n: null }, { c: G });
      };
      nef(-17, 9, 17.5, 8.5, 19);
      nef(8, 22, 12, 13.5, 22);
      b.add(K.cyl(6, 6, 13.5, 8, { a0: PI / 8 }), { p: [22, 6.75, 0], c: G });
      b.add(K.cone(6.4, 8.5, 8, { a0: PI / 8 }), { p: [22, 17.7, 0], c: A });
      const vitrail = (x, z, h, l, q) => {
        const v = [], y = 2.6, F = [[x - l / 2, y], [x + l / 2, y], [x + l / 2, y + h * 0.7], [x, y + h], [x - l / 2, y + h * 0.7]];
        const P = i => [F[i][0], F[i][1], z];
        for (let i = 1; i < 4; i++) q > 0 ? tri(v, P(0), P(i), P(i + 1)) : tri(v, P(0), P(i + 1), P(i));
        b.add({ v, n: null }, { c: VI, ch: 'fen' });
      };
      b.sym(q => {
        for (let i = 0; i < 5; i++) {
          const x = -15 + i * 5.6;
          b.add(K.box(1.1, 9.5, 2), { p: [x, 4.7, q * 9.4], c: G2 });
          b.add(K.cone(0.75, 4, 4, { a0: PI / 4 }), { p: [x, 11.4, q * 9.4], c: G });
          if (i < 4) vitrail(x + 2.8, q * 8.82, 5, 2.4, q);
        }
        for (const x of [11, 15.5, 20]) { b.add(K.box(1, 14, 1.8), { p: [x, 7, q * 6.6], c: G2 }); b.add(K.cone(0.7, 4, 4, { a0: PI / 4 }), { p: [x, 16, q * 6.6], c: G }); }
        for (const x of [13.2, 17.7]) vitrail(x, q * 6.08, 9, 2.4, q);
        // les deux tourelles d'escalier et leurs petits arcs vers le clocher
        b.add(K.cyl(1.5, 1.7, 19, 8), { p: [-18, 9.5, q * 8.6], c: G });
        b.add(K.cone(1.7, 7, 8), { p: [-18, 22.5, q * 8.6], c: G2 });
        b.add(K.box(0.9, 0.9, 6), { p: [-20.5, 19.6, q * 6], r: [q * -0.5, 0, 0], c: G2 });
      });
      // le clocher-porche
      b.group({ p: [-22.5, 0, 0] }, b => {
        b.add(K.box(8.6, 27, 8.6), { p: [0, 13.5, 0], c: G, jit: 0.05 });
        for (const x of [1, -1]) for (const z of [1, -1]) {
          b.add(K.box(2.2, 25, 2.2, 0.75, 0.75), { p: [x * 4.4, 12.5, z * 4.4], c: G2 });
          b.add(K.cone(1.1, 6, 4, { a0: PI / 4 }), { p: [x * 4, 28, z * 4], c: G });
          b.add(K.cone(0.8, 6.5, 6), { p: [x * 3, 42, z * 3], c: G });
        }
        b.add(K.box(0.3, 13, 4), { p: [-4.25, 6.5, 0], c: 0x3b3630 });
        b.add(K.box(9.4, 0.8, 9.4), { p: [0, 27.2, 0], c: G2 });
        b.add(K.box(6.8, 12, 6.8), { p: [0, 33, 0], c: G, jit: 0.05 });
        for (const [x, z, r] of [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]]) {
          for (const s of [-1.4, 1.4]) b.add(K.box(r ? 0.2 : 1.3, 7, r ? 1.3 : 0.2), { p: [x * 3.4 + (r ? 0 : s), 33.5, z * 3.4 + (r ? s : 0)], c: 0x2f2c2a });
          b.add(K.cyl(1.4, 1.4, 0.3, 16), { p: [x * 4.35, 23, z * 4.35], r: r ? [0, 0, PI / 2] : [PI / 2, 0, 0], c: 0xf4ecd8, ch: 'lum' });
        }
        b.add(K.box(7.6, 0.7, 7.6), { p: [0, 39.2, 0], c: G2 });
        b.add(K.cone(3.5, 26, 8, { a0: PI / 8 }), { p: [0, 52.5, 0], c: 0xb0a797, jit: 0.05 });
        b.add(K.box(0.15, 2, 0.15), { p: [0, 66, 0], c: 0x3b3630 });
        b.add(K.box(1, 0.15, 0.15), { p: [0, 66.4, 0], c: 0x3b3630 });
      });
    });
  }]);

  T.push(['le viaduc et les ponts', (b, V) => {
    //: Le viaduc du train, 222 mètres et 11 arches, puis le pont Jehanne-la-Flamme et la passerelle des Forges.
    const { D, sol } = V, v = [], d = [], v2 = [], d2 = [], pied = (x, z) => Math.min(sol(x, z) - 2, 0);
    pont(v, VIA.A, VIA.B, 8.6, [11, 11, 11, 11, 11, 11, 22, 22, 22, 22, 22], 0, s => 24 + (s / 222) * 1.5, t => t / 2, pied, d);
    b.add({ v, n: null }, { c: 0xb4ab9b, jit: 0.07 });
    b.add({ v: d, n: null }, { c: 0x857a6e });
    pont(v2, JEH.A, JEH.B, JEH.l, [20, 20, 20], 0, JEH.f, () => 2.6, () => -1, d2);
    b.add({ v: v2, n: null }, { c: 0xc2b9a9, jit: 0.05 });
    b.add({ v: d2, n: null }, { c: 0x5b5f66 });
    // la passerelle des Forges : un tablier de métal sur des poteaux
    const L = Math.hypot(FOR.B[0] - FOR.A[0], FOR.B[1] - FOR.A[1]), n = 14, a = -Math.atan2(FOR.B[1] - FOR.A[1], FOR.B[0] - FOR.A[0]);
    for (let i = 0; i < n; i++) {
      const s = (L * (i + 0.5)) / n, x = FOR.A[0] + ((FOR.B[0] - FOR.A[0]) * s) / L, z = FOR.A[1] + ((FOR.B[1] - FOR.A[1]) * s) / L, y = FOR.f(s), p = Math.atan2(FOR.f(s + 1) - FOR.f(s - 1), 2);
      b.group({ p: [x, y, z], r: [0, a, 0] }, b => b.group({ r: [0, 0, p] }, b => {
        b.add(K.box(L / n + 0.05, 0.3, 3.2), { p: [0, -0.15, 0], c: 0x8d8272 });
        b.sym(q => { b.add(K.box(L / n + 0.05, 0.1, 0.1), { p: [0, 1.1, q * 1.5], c: 0x3f5f6f }); b.add(K.box(0.1, 1.1, 0.1), { p: [0, 0.55, q * 1.5], c: 0x3f5f6f }); });
      }));
      if (i % 4 === 1) b.add(K.cyl(0.4, 0.4, y + 1, 8), { p: [x, (y - 1) / 2, z], c: 0x6f7478 });
    }
    // les rails, posés sur la voie
    const r = [];
    for (const R of D.rails) for (let i = 0; i + 3 < R.length; i += 2) {
      const A = [R[i] / 10, R[i + 1] / 10], B = [R[i + 2] / 10, R[i + 3] / 10], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l, nz = (B[0] - A[0]) / l, m = Math.max(1, Math.round(l / 13));
      if (A[0] < -470 && B[0] < -470 && R.length < 14) continue;
      for (let k = 0; k < m; k++) for (const q of [0.75, -0.75]) {
        const P = (t, w) => { const x = A[0] + (B[0] - A[0]) * t + nx * (q + w), z = A[1] + (B[1] - A[1]) * t + nz * (q + w); return [x, x > 17 && x < 232 ? yRail(x) + 0.2 : sol(x, z) + 0.2, z]; };
        carre(r, P(k / m, 0.09), P((k + 1) / m, 0.09), P((k + 1) / m, -0.09), P(k / m, -0.09));
      }
    }
    b.add({ v: r, n: null }, { c: 0x6a5648, jit: 0 });
  }]);

  T.push(['les arbres', (b, V) => {
    //: 1 831 arbres : ceux du vrai plan le long des quais, les bois au bord du Blavet, et les jardins.
    const { D, sol } = V, r = K.rng(91), tr = [], Q = [[], [], [], []], C = [0x4f8a45, 0x5f9a4c, 0x3f7a42, 0x7ba650];
    for (const [X, Z, k] of D.arb) {
      const x = X / 10, z = Z / 10, y = sol(x, z), h = (k === 1 ? 7 : k ? 3.4 : 5) * (0.75 + r() * 0.6), w = h * (0.32 + r() * 0.1), t = r() * TAU, q = Q[Math.floor(r() * 4)];
      const A = i => [x + Math.sin(t + (i * TAU) / 3) * 0.22, y - 0.4, z + Math.cos(t + (i * TAU) / 3) * 0.22], H = [x, y + h * 0.7, z];
      for (let i = 0; i < 3; i++) tri(tr, A(i), A(i + 1), H);
      // une boule à facettes : pointe, deux ceintures de cinq, dessous
      const n = 5, P = (i, R, u) => [x + Math.sin(t + ((i + u) * TAU) / n) * w * R, 0, z + Math.cos(t + ((i + u) * TAU) / n) * w * R], ha = y + h * 1.12, h1 = y + h * 0.88, h2 = y + h * 0.5, bas = y + h * 0.3;
      for (let i = 0; i < n; i++) {
        const a = P(i, 0.72, 0), c = P(i + 1, 0.72, 0), d = P(i, 1, 0.5), e = P(i + 1, 1, 0.5);
        a[1] = c[1] = h1; d[1] = e[1] = h2;
        tri(q, a, c, [x, ha, z]); tri(q, a, d, c); tri(q, c, d, e); tri(q, e, d, [x, bas, z]);
      }
    }
    b.add({ v: tr, n: null }, { c: 0x6f5338 });
    Q.forEach((v, i) => b.add({ v, n: null }, { c: C[i], jit: 0.12 }));
  }]);
  /*SUITE*/

  MODELS['ville.hennebont'] = () => {
    const V = lirePlan(),
      b = K.make(56700),
      parts = [{ name: 'body', b }],
      morceaux = [];
    for (const [nom, f] of T) {
      morceaux.push([nom, b.items.length]);
      f(b, V, parts);
    }
    return { nom: 'Hennebont', parts, morceaux };
  };
  // pour la vie (vie.js) : le plan, la hauteur des ponts et de la voie
  MODELS['ville.hennebont'].outils = { lirePlan, surPont, JEH, FOR, VIA, yRail, EAU };
}
