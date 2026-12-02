// =====================================================================================================================
// RAIE D'ORAGE (inspi.raie) : un visuel d'inspiration fait par le Claude du dessinateur le 02/12 (sa demande : « ajoute
// 2 ou 3 visuels créés par l'agent IA, pour l'inspiration »). Ce n'est pas une entité du jeu, ni un dessin du dessinateur.
// Type élec : une raie géante qui nage dans le ciel. Dos violet nuit rayé d'éclairs jaunes (qui brillent), ventre crème,
// yeux jaunes, cornes de tête recourbées, longue queue fouet qui finit en éclair, trois étincelles qui flottent autour.
// Les ailes ondulent en vague (deux morceaux par aile, le bout suit avec un temps de retard), la queue fouette, le corps
// monte et descend doucement. Environ 5,8 m d'envergure, 6,7 m de long, à 2,6 m du sol. Rendu cel shading.
// =====================================================================================================================
{
  const H = 2.6;
  const C = {
    dos: 0x3b2a6b,
    dos2: 0x55409a,
    ventre: 0xf3e6c8,
    eclair: 0xffd93b,
    eclair2: 0xffee8c,
    oeil: 0xfff3a0,
    noir: 0x1c2127
  };
  // une surface en triangles [a, b, c, dehors] : chaque triangle est retourné s'il le faut pour regarder vers « dehors »
  const surface = T => {
    const v = [];
    for (const t of T) {
      let [a, b, c] = t;
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
        n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      if (Math.hypot(n[0], n[1], n[2]) < 1e-10) continue;
      if (n[0] * t[3][0] + n[1] * t[3][1] + n[2] * t[3][2] < 0) [b, c] = [c, b];
      v.push(...a, ...b, ...c);
    }
    return { v, n: null };
  };
  // l'aile droite (x > 0), de u0 à u1 de l'envergure : bord d'attaque bombé, bord de fuite qui recule, pointe au bout ;
  // épaisse devant et vers le corps, fine au bout. dessus = la face du dos (true) ou du ventre (false)
  const X0 = 0.55,
    X1 = 2.9;
  const bordA = u => 1.0 - 1.6 * u + 0.28 * Math.sin(Math.PI * u),
    bordF = u => -1.2 + 0.6 * u - 0.2 * Math.sin(Math.PI * u),
    ep = u => 0.22 * Math.pow(1 - u, 0.8) + 0.012;
  const pt = (u, v, haut) => {
    const zA = bordA(u),
      zF = bordF(u),
      f = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.7);
    return [X0 + (X1 - X0) * u, H + (haut ? 0.62 : -0.38) * ep(u) * f, zA + (zF - zA) * v];
  };
  const aile = (u0, u1, haut) => {
    const T = [],
      N = 8,
      M = 10;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const ua = u0 + ((u1 - u0) * i) / N,
          ub = u0 + ((u1 - u0) * (i + 1)) / N,
          va = j / M,
          vb = (j + 1) / M;
        const a = pt(ua, va, haut),
          b = pt(ub, va, haut),
          c = pt(ub, vb, haut),
          d = pt(ua, vb, haut),
          dehors = [0, haut ? 1 : -1, 0];
        T.push([a, b, c, dehors], [a, c, d, dehors]);
      }
    return surface(T);
  };
  // un éclair en zigzag posé sur le dessus de l'aile (le long de v ≈ v0)
  const zigzag = (u0, u1, v0, amp) => {
    const P = [];
    for (let i = 0; i <= 6; i++) {
      const u = u0 + ((u1 - u0) * i) / 6,
        p = pt(u, v0 + (i % 2 ? amp : -amp), true);
      P.push([p[0], p[1] + 0.025, p[2]]);
    }
    return K.tube(P, 0.032, 4);
  };
  // un éclair plat (contour dans le plan XZ, épaisseur h)
  const BOLT = [
    [0.05, 0.5],
    [0.22, 0.5],
    [0.06, 0.1],
    [0.2, 0.1],
    [-0.12, -0.5],
    [-0.02, -0.08],
    [-0.16, -0.08]
  ];
  MODELS['inspi.raie'] = () => {
    const corps = K.make(31),
      queue = K.make(32);
    // le corps : un galet aplati, dos violet, ventre crème (dégradé du bas vers le haut)
    corps.add(K.sph(1, 18, 12), { p: [0, H, 0.05], s: [0.86, 0.36, 1.38], c: C.ventre, c2: C.dos });
    // la tête : un peu plus large devant, la bouche en fente sombre dessous
    corps.add(K.sph(1, 14, 9), { p: [0, H - 0.02, 0.95], s: [0.72, 0.27, 0.5], c: C.ventre, c2: C.dos2 });
    corps.add(K.box(0.62, 0.05, 0.08), { p: [0, H - 0.13, 1.4], c: C.noir });
    corps.sym(s => {
      // les yeux jaunes, sur les côtés de la tête, et leur arcade sombre
      corps.add(K.sph(0.085, 10, 8), { p: [0.6 * s, H + 0.04, 1.06], c: C.oeil, ch: 'g' });
      corps.add(K.sph(0.035, 8, 6), { p: [0.66 * s, H + 0.045, 1.1], c: C.noir, ch: 'g' });
      corps.add(K.box(0.24, 0.05, 0.08, 0.6, 1), { p: [0.55 * s, H + 0.13, 1.05], r: [0, 0, -0.35 * s], c: C.dos });
      // les cornes de tête, recourbées vers l'intérieur, au bout jaune
      const cor = K.curve(
        [
          [0.36 * s, H - 0.02, 1.2],
          [0.48 * s, H - 0.02, 1.55],
          [0.44 * s, H - 0.1, 1.82],
          [0.3 * s, H - 0.22, 1.88]
        ],
        10
      );
      corps.add(K.tube(cor, [0.13, 0.11, 0.08, 0.05], 7), { c: C.dos2 });
      corps.add(K.sph(0.06, 8, 6), { p: cor[cor.length - 1], c: C.eclair, ch: 'g' });
      // les fentes des branchies, sous le ventre
      for (let i = 0; i < 5; i++)
        corps.add(K.box(0.22, 0.02, 0.035), {
          p: [0.34 * s, H - 0.31, 0.45 - i * 0.14],
          r: [0, 0.25 * s, 0],
          c: K.shade(C.ventre, 0.55)
        });
    });
    // l'éclair du dos
    corps.add(K.prism(BOLT, 0.05), { p: [0, H + 0.33, -0.15], r: [0, 0, 0], s: [1.4, 1, 1.4], c: C.eclair, ch: 'g' });
    // la queue fouet, et l'éclair au bout
    const q = K.curve(
      [
        [0, H, -1.15],
        [0, H - 0.04, -2.2],
        [0.08, H - 0.18, -3.3],
        [0.22, H - 0.1, -4.4],
        [0.28, H + 0.18, -5.3]
      ],
      16
    );
    queue.add(K.tube(q, [0.16, 0.1, 0.07, 0.045, 0.03], 6), { c: C.dos });
    queue.add(K.prism(BOLT, 0.06), {
      p: [0.3, H + 0.3, -5.55],
      r: [Math.PI / 2, 0, 0.2],
      s: [1.5, 1, 1.5],
      c: C.eclair,
      ch: 'g'
    });
    // les ailes : deux morceaux par côté (le bout suit avec un temps de retard : la vague)
    const parts = [
      {
        name: 'body',
        b: corps,
        anim: [
          { k: 'pos', axis: 'y', amp: 0.16, sp: 1.2 },
          { k: 'rot', axis: 'x', amp: 0.035, sp: 1.2, ph: 1.2 }
        ]
      }
    ];
    const U = 0.45,
      xU = X0 + (X1 - X0) * U;
    for (const s of [1, -1]) {
      const a1 = K.make(40 + s),
        a2 = K.make(50 + s),
        m = { s: [s, 1, 1] };
      a1.add(aile(0, U, true), Object.assign({ c: C.dos }, m));
      a1.add(aile(0, U, false), Object.assign({ c: C.ventre }, m));
      a1.add(zigzag(0.08, U, 0.3, 0.06), Object.assign({ c: C.eclair, ch: 'g' }, m));
      a2.add(aile(U, 1, true), Object.assign({ c: C.dos }, m));
      a2.add(aile(U, 1, false), Object.assign({ c: C.ventre }, m));
      a2.add(zigzag(U, 0.9, 0.34, 0.05), Object.assign({ c: C.eclair, ch: 'g' }, m));
      a2.add(zigzag(U + 0.05, 0.8, 0.66, 0.045), Object.assign({ c: C.eclair2, ch: 'g' }, m));
      const n = s > 0 ? 'D' : 'G';
      parts.push(
        {
          name: 'aile' + n,
          b: a1,
          parent: 'body',
          pivot: [X0 * s, H, 0],
          anim: [{ k: 'rot', axis: 'z', amp: 0.26 * s, sp: 2.2, base: 0.04 * s }]
        },
        {
          name: 'bout' + n,
          b: a2,
          parent: 'aile' + n,
          pivot: [xU * s, H, 0],
          anim: [{ k: 'rot', axis: 'z', amp: 0.34 * s, sp: 2.2, ph: -0.9 }]
        }
      );
    }
    parts.push({
      name: 'queue',
      b: queue,
      parent: 'body',
      pivot: [0, H, -1.15],
      anim: [
        { k: 'rot', axis: 'y', amp: 0.28, sp: 1.6 },
        { k: 'rot', axis: 'x', amp: 0.06, sp: 1.6, ph: 0.8 }
      ]
    });
    // trois étincelles qui flottent autour
    [
      [1.6, H + 0.9, 1.2, 0],
      [-1.9, H + 0.5, -0.6, 2],
      [0.9, H - 0.8, -2.4, 4]
    ].forEach((e, i) => {
      const b = K.make(60 + i);
      b.add(K.oct(0.12), { p: [e[0], e[1], e[2]], s: [0.7, 1.4, 0.7], c: C.eclair2, ch: 'g' });
      parts.push({
        name: 'etincelle' + i,
        b,
        pivot: [e[0], e[1], e[2]],
        anim: [
          { k: 'pos', axis: 'y', amp: 0.22, sp: 1.9, ph: e[3] },
          { k: 'rot', axis: 'y', amp: 1, sp: 2.5, spin: true }
        ]
      });
    });
    return { parts, bake: { ground: 0 } };
  };
  MODELS['inspi.raie'].nom = 'Raie d’orage, type élec (inspiration)';
  MODELS['inspi.raie'].inspiration = true;
  MODELS['inspi.raie'].az = 38;
  MODELS['inspi.raie'].el = 22;
  MODELS['inspi.raie'].cel = true;
}
