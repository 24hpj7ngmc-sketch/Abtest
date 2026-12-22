// MAQUETTE v3 (master créa, 6/12/2026) : LE MARCHAND CÉLESTE (MODELS['cel.marchand']) — le grand comptoir du Marchand céleste.
// Sa touche : les auvents rayés violet et blanc, le grand chapiteau rayé sur le toit, la pièce d'or géante qui tourne au-dessus de la porte,
// les coffres et les sacs d'or ; au niveau 4, son navire volant amarré au mât de la terrasse, qui se balance. Dedans : le comptoir et les étagères.
// Son choix : ≈ 60 m et il grandit : g = 1 + 0,1 × (niveau − 1), ≈ 38 m au niveau 1, ≈ 57 m au niveau 6 ; les détails restent à taille d'homme.
// On monte : l'escalier dehors (côté −X) jusqu'à la terrasse. ctx.lvl (1 à 6) :
//   1 le comptoir de marbre, les auvents, la pièce d'or qui tourne · 2 les étals dehors, coffres et sacs d'or · 3 le grand chapiteau rayé
//   4 le mât d'amarrage et le navire volant · 5 les fanions, les lanternes dorées · 6 tout l'or, le cristal qui flotte
{
  // les mesures du marchand selon le niveau et ses sept articles (le jeu les lit : articles) ; mar.articles les relit selon ctx.l
  const lay = L => {
    const g = 1 + (L - 1) * 0.1,
      F = 0.9 + 0.5 * g,
      X = 11 * g,
      ZB = -9 * g,
      ZF = 5 * g,
      H = 8.5 * g,
      zc = -3 * g,
      ex = X - 2.4,
      zs = [ZB + 3.5, (ZB + ZF) / 2, ZF - 3.5],
      ETY = F + 0.8,
      CY = F + 1.0,
      A = [];
    for (let i = 0; i < 6; i++) {
      const sd = i < 3 ? -1 : 1,
        z = zs[i % 3];
      A.push({
        h: i,
        x: sd * ex,
        y: ETY,
        z,
        plaque: [sd * (ex - 1.05), F + 0.62, z, -sd * (Math.PI / 2), 0.62],
        a: [[sd * (ex - 2.2), z]]
      });
    }
    A.push({ k: 'boost', x: 0.55, y: CY, z: zc, plaque: [0.55, CY + 0.12, zc + 0.31, 0, 0.9], a: [[0.4, zc + 1.3]] });
    return { g, F, X, ZB, ZF, H, zc, ex, ETY, CY, CZ: zc, A, T: F + H + 0.9 };
  };
  MODELS['cel.marchand'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.1,
      or = L >= 6,
      coupe = +ctx.coupe === 1,
      b = K.make(961),
      d = K.make(966),
      parts = [];
    const F = 0.9 + 0.5 * g,
      X = 11 * g,
      ZB = -9 * g,
      ZF = 5 * g,
      H = 8.5 * g,
      zc = -3 * g,
      pw = 4 + 2 * g,
      ph = 4.4 + 2 * g,
      VI = 0x7a4fd6,
      VIL = 0xb79cff;
    CEL.socle(b, 2 * X + 16, ZF - ZB + 12, (ZF + ZB) / 2 + 1, F, pw + 4);
    const T = CEL.salle(b, { X, zb: ZB, zf: ZF, F, H, pw, ph, nf: Math.round(3 * g), or, coupe, fenFace: false });
    // un auvent rayé (n bandes alternées) de largeur w, en pente vers l'avant (+Z local), posé en p, tourné de ry
    const auvent = (p, ry, w, d, n) =>
      b.group({ p, r: [0, ry || 0, 0] }, g => {
        for (let i = 0; i < n; i++)
          g.add(K.box(w / n, 0.1, d), {
            p: [-w / 2 + (w * (i + 0.5)) / n, 0, d / 2],
            r: [0.32, 0, 0],
            c: i % 2 ? C.BLANC : VI,
            c2: i % 2 ? undefined : VIL,
            jit: 0
          });
        for (let i = 0; i < n; i++)
          g.add(K.cone(w / n / 2, 0.4, 3), {
            p: [-w / 2 + (w * (i + 0.5)) / n, -0.5, d * 0.95],
            r: [PI, 0, 0],
            c: i % 2 ? C.BLANC : VI,
            jit: 0
          });
      });
    if (!coupe) {
      const na = Math.round(2 * g),
        wa = (X - pw / 2 - 1.2) / na;
      for (const s of [-1, 1])
        for (let i = 0; i < na; i++) {
          const x = s * (pw / 2 + 0.9 + wa * (i + 0.5));
          auvent([x, F + 5.2, ZF + 0.3], 0, wa - 0.5, 2.6, 5);
          CEL.fenetre(b, [x, F + 1.4, ZF + 0.02], 0, Math.min(1.3, wa * 0.3), 2.4, or);
          if (H > 11) CEL.fenetre(b, [x, F + 6.6, ZF + 0.02], 0, Math.min(1.1, wa * 0.26), H - 10.4, or);
        }
      auvent([0, F + ph + 0.9, ZF + 0.3], 0, pw + 0.6, 1.8, 6);
      CEL.terrasse(b, -X - 0.5, X + 0.5, ZB - 0.5, ZF + 0.5, T, or, 'g');
      CEL.balustrade(b, -X - 0.5, ZB + 3, -X - 0.5, ZF + 0.5, T, or);
      // la pièce d'or géante qui tourne au-dessus de la porte
      const py = T + 1.2 + 2.0 * g;
      b.add(K.box(0.3, py - T, 0.3), { p: [0, (py + T) / 2, ZF + 0.2], c: C.DOR, ch: 's', jit: 0 });
      CEL.tourne(parts, 962, 'piece', [0, py, ZF + 0.2], 'y', 0.8, q => {
        q.add(K.cyl(1.9 * g, 1.9 * g, 0.35, 24), {
          p: [0, py, ZF + 0.2],
          r: [PI / 2, 0, 0],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
        q.add(K.torus(1.6 * g, 0.1, 4, 24), { p: [0, py, ZF + 0.4], c: C.DORL, ch: 's', jit: 0 });
        q.add(K.torus(1.6 * g, 0.1, 4, 24), { p: [0, py, ZF], c: C.DORL, ch: 's', jit: 0 });
        q.add(K.oct(0.6 * g), { p: [0, py, ZF + 0.2], s: [1, 1.3, 0.7], c: C.VIT, ch: 'g', jit: 0 });
      });
    }
    // dedans : le comptoir, les six étals des éclats le long des murs (un par héros), les étagères chargées au fond
    const LY = lay(L);
    d.add(K.box(7 * g, 1.0, 1.2), { p: [0, F + 0.5, zc], c: C.MARD, c2: C.MAR, jit: 0 });
    d.add(K.box(7 * g + 0.2, 0.1, 1.4), { p: [0, F + 1.02, zc], c: C.DOR, ch: 's', jit: 0 });
    d.add(K.box(0.5, 0.5, 0.3), { p: [0.55, F + 0.88, zc + 0.75], c: C.MARD, jit: 0 });
    for (const A of LY.A) {
      if (A.k) continue;
      const sd = Math.sign(A.x);
      d.add(K.box(1.6, 0.8, 1.4), { p: [A.x, F + 0.4, A.z], c: C.MARD, jit: 0 });
      d.add(K.box(1.7, 0.08, 1.5), { p: [A.x, F + 0.82, A.z], c: C.DOR, ch: 's', jit: 0 });
      d.add(K.box(0.4, 0.5, 0.8), { p: [sd * (Math.abs(A.x) - 1.05), F + 0.25, A.z], c: C.MARD, jit: 0 });
    }
    d.add(K.box(3.4, 0.05, ZF - ZB - 1.6), { p: [0, F + 0.08, (ZF + ZB) / 2], c: 0x7a2a3a, c2: 0x9a3a4c, jit: 0 });
    for (let r = 0; r < 3; r++) {
      d.add(K.box(16 * g, 0.18, 1.2), { p: [0, F + 1.4 + r * 1.6, ZB + 1.2], c: C.BOISD, jit: 0 });
      for (let i = 0; i < Math.round(9 * g); i++)
        d.add(i % 3 ? K.oct(0.32) : K.cyl(0.3, 0.3, 0.6, 8), {
          p: [-7 * g + i * 1.75, F + 1.85 + r * 1.6, ZB + 1.2],
          c: [C.DOR, 0x5fd1ff, C.VIT, 0xff7aa8][(i + r) % 4],
          ch: 'g',
          jit: 0
        });
    }
    // niveau 2 : les étals dehors, coffres et sacs d'or
    if (L >= 2 && !coupe)
      for (const s of [-1, 1]) {
        const x = s * (X + 2.6);
        b.add(K.box(3.4, 1.0, 5), { p: [x, F + 0.5, 0], c: C.MARD, jit: 0 });
        auvent([x, F + 3.4, -2.4], 0, 3.6, 2.4, 4);
        for (const zz of [-2.2, 2.2])
          b.add(K.cyl(0.08, 0.08, 3.4, 4), { p: [x + s * 1.6, F + 1.7, zz], c: C.DOR, jit: 0 });
        for (let k = 0; k < 3; k++)
          b.add(K.ico(0.45, 1), { p: [x, F + 1.3, -1.5 + k * 1.5], s: [1, 1.2, 1], c: C.BOIS, c2: C.DORL, jit: 0.05 });
        b.add(K.box(1.8, 1.2, 1.2), { p: [x, F + 0.6, 4.2], c: 0x8a5a3a, jit: 0 });
        b.add(K.box(1.9, 0.2, 1.3), { p: [x, F + 1.25, 4.2], c: C.DOR, ch: 's', jit: 0 });
        b.add(K.ico(0.45, 0), { p: [x, F + 1.5, 4.2], s: [1.6, 0.5, 1], c: C.DORL, ch: 'g', jit: 0.1 });
      }
    // niveau 3 : le grand chapiteau rayé sur la terrasse
    let topC = T;
    if (L >= 3 && !coupe) {
      const RC = 7.5 * g,
        y0 = T + 3.6 * g,
        n = 16;
      for (let k = 0; k < n; k++) {
        b.add(K.cyl(0.4, RC, 6.5 * g, 2, { a0: (k * TWO) / n, arc: TWO / n }), {
          p: [0, y0 + 3.25 * g, zc],
          c: k % 2 ? C.BLANC : VI,
          c2: k % 2 ? undefined : VIL,
          jit: 0
        });
        b.add(K.cyl(RC, RC, 3.6 * g, 2, { a0: (k * TWO) / n, arc: TWO / n }), {
          p: [0, T + 1.8 * g, zc],
          c: k % 2 ? VI : C.BLANC,
          c2: k % 2 ? VIL : undefined,
          jit: 0
        });
      }
      b.add(K.torus(RC, 0.12, 4, 32), { p: [0, y0, zc], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
      b.add(K.cyl(0.15, 0.15, 3, 6), { p: [0, y0 + 6.5 * g + 1.3, zc], c: C.DOR, jit: 0 });
      CEL.plat(
        b,
        [
          [0, 0],
          [1.8, -0.5],
          [0, -1.0]
        ],
        zc - 0.03,
        0.06,
        { p: [0.1, y0 + 6.5 * g + 2.7, 0], c: VI, ch: 'g', jit: 0 }
      );
      topC = y0 + 6.5 * g + 2.8;
    }
    // niveau 4 : le mât d'amarrage et le navire volant (il se balance)
    let topN = 0;
    if (L >= 4 && !coupe) {
      const mx = 8 * g,
        mz = ZB + 2,
        hm = 12 * g;
      b.add(K.cyl(0.35, 0.45, hm, 8), { p: [mx, T + hm / 2, mz], c: C.MAR, jit: 0 });
      for (const t of [0.33, 0.66, 0.97])
        b.add(K.torus(0.5, 0.1, 4, 12), { p: [mx, T + hm * t, mz], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
      const nv = K.make(963),
        nx = mx - 7 * g,
        ny = T + hm + 1,
        nz = mz - 1;
      nv.group({ p: [nx, ny, nz], s: [g, g, g] }, q => {
        q.add(
          K.lathe(
            [
              [0.02, -3.6],
              [0.9, -3.0],
              [1.4, -1.5],
              [1.5, 0],
              [1.4, 1.6],
              [1.0, 3.0],
              [0.02, 3.8]
            ],
            12
          ),
          { p: [0, 0, 0], r: [PI / 2, 0, PI / 2], s: [1, 1, 0.7], c: 0x8a5a3a, c2: 0xb98450, jit: 0.02 }
        );
        q.add(K.box(6.4, 0.2, 2.2), { p: [0, 0.75, 0], c: C.BOIS, jit: 0 });
        q.add(K.box(6.8, 0.2, 0.2), { p: [0, 0.4, 1.05], c: C.DOR, ch: 's', jit: 0 });
        q.add(K.ico(2.2, 1), { p: [0, 4.4, 0], s: [1.9, 1, 1], c: VI, c2: VIL, jit: 0.03 });
        for (const dx of [-2.6, 0, 2.6])
          q.add(K.torus(1.35 * (dx ? 0.8 : 1.05), 0.08, 4, 16), {
            p: [dx, 4.4, 0],
            r: [0, PI / 2, 0],
            s: [1, 1.05, 1],
            c: C.DOR,
            ch: 's',
            jit: 0
          });
        for (const [dx, dz] of [
          [-2, -0.8],
          [2, -0.8],
          [-2, 0.8],
          [2, 0.8]
        ])
          q.add(K.cyl(0.03, 0.03, 2.6, 3), { p: [dx, 2.1, dz], c: C.DOR, jit: 0 });
      });
      nv.add(
        K.tube(
          [
            [nx + 3.3 * g, ny + 0.8 * g, nz],
            [mx - 0.3, T + hm - 1, mz]
          ],
          0.05,
          3
        ),
        { c: C.DOR, jit: 0 }
      );
      parts.push({
        name: 'navire',
        b: nv,
        parent: 'body',
        pivot: [mx, T + hm - 1, mz],
        anim: [
          { k: 'pos', axis: 'y', amp: 0.35, sp: 0.7 },
          { k: 'rot', axis: 'z', amp: 0.04, sp: 0.9 }
        ]
      });
      topN = ny + 6.6 * g;
    }
    // niveau 5 : fanions sur des guirlandes, lanternes dorées
    if (L >= 5 && !coupe) {
      const FA = [VI, C.DORL, 0x5fd1ff, 0xff7aa8];
      for (const [a, c] of [
        [
          [-X - 0.5, T + 1.6, ZF + 0.5],
          [-1, topC - 2, zc]
        ],
        [
          [X + 0.5, T + 1.6, ZF + 0.5],
          [1, topC - 2, zc]
        ]
      ]) {
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8;
          pts.push([
            a[0] + (c[0] - a[0]) * t,
            a[1] + (c[1] - a[1]) * t - Math.sin(t * PI) * 0.8,
            a[2] + (c[2] - a[2]) * t
          ]);
        }
        b.add(K.tube(pts, 0.03, 3), { c: C.DOR, jit: 0 });
        pts.slice(1, -1).forEach((q, i) =>
          CEL.plat(
            b,
            [
              [-0.25, 0],
              [0.25, 0],
              [0, -0.6]
            ],
            q[2] - 0.03,
            0.06,
            { p: [q[0], q[1], 0], c: FA[i % 4], ch: 'g', jit: 0 }
          )
        );
      }
    }
    CEL.monte(b, {
      s: -1,
      xi: -X - (L >= 2 ? 4.8 : 1.0),
      xb: -X - 0.5,
      w: 2.6,
      z0: Math.min(ZF + 2.4, ZB + 1.5 + (T - F) * 1.45),
      z1: ZB + 1.5,
      y0: F,
      y1: T
    });
    for (const s of [-1, 1])
      for (let i = 0; i < Math.round(2 * g); i++)
        CEL.lanterne(b, [s * (pw / 2 + 1.4 + i * 4.2), F, ZF + 4.6], or || L >= 5);
    if (L >= 6) CEL.cristalFl(parts, 965, [-5 * g, Math.max(topC, T) + 3.5, zc], 1.5);
    const col = [],
      marche = [],
      WS = 2 * X + 16,
      DS = ZF - ZB + 12,
      zcs = (ZF + ZB) / 2 + 1,
      y0 = F - 0.3,
      y1 = T - 0.6;
    AUT.mur(col, -X, ZB + 0.3, X, ZB + 0.3, 0.9, y0, y1);
    for (const s of [-1, 1]) {
      AUT.mur(col, s * (X - 0.3), ZB, s * (X - 0.3), ZF, 0.9, y0, y1);
      AUT.mur(col, s * (pw / 2 + 0.1), ZF - 0.3, s * X, ZF - 0.3, 0.9, y0, y1);
    }
    AUT.mur(col, -3.5 * g, zc, 3.5 * g, zc, 0.8, y0, F + 2);
    for (const A of LY.A) if (!A.k) col.push([A.x, A.z, 1.1, y0, F + 2]);
    if (L >= 2) for (const s of [-1, 1]) AUT.mur(col, s * (X + 2.6), -2.4, s * (X + 2.6), 2.4, 1.0, F - 0.3, F + 2);
    AUT.mur(col, -X - 0.5, ZB - 0.5, X + 0.5, ZB - 0.5, 0.45, T - 0.1, T + 1.1);
    AUT.mur(col, -X - 0.5, ZF + 0.5, X + 0.5, ZF + 0.5, 0.45, T - 0.1, T + 1.1);
    AUT.mur(col, X + 0.5, ZB - 0.5, X + 0.5, ZF + 0.5, 0.45, T - 0.1, T + 1.1);
    AUT.mur(col, -X - 0.5, ZB + 3, -X - 0.5, ZF + 0.5, 0.45, T - 0.1, T + 1.1);
    if (L >= 3) col.push([0, zc, 7.5 * g + 0.2, T - 0.1, T + 60]);
    marche.push([-WS / 2, WS / 2, zcs - DS / 2, zcs + DS / 2, F, F]);
    marche.push(AUT.perron(zcs + DS / 2, pw + 4, F));
    AUT.socle(col, marche, -WS / 2, WS / 2, zcs - DS / 2, zcs + DS / 2, F, pw + 4, 0.8, F / 2.4, F / 1.2);
    marche.push([-X - 0.5, X + 0.5, ZB - 0.5, ZF + 0.5, T, T]);
    marche.push(
      ...AUT.monte({
        s: -1,
        xi: -X - (L >= 2 ? 4.8 : 1.0),
        xb: -X - 0.5,
        w: 2.6,
        z0: Math.min(ZF + 2.4, ZB + 1.5 + (T - F) * 1.45),
        z1: ZB + 1.5,
        y0: F,
        y1: T
      })
    );
    return {
      parts: [
        { name: 'body', b },
        { name: 'dedans', b: d, parent: 'body' }
      ].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      marche,
      articles: LY.A,
      npc: [0, zc - 1.5, F],
      porte: [0, ZF + 8],
      lab: [0, Math.max(topC, topN, T + 5) + 2, -3],
      rad: 19 * g
    };
  };

  MODELS['mar.articles'] = ctx => {
    const LY = lay(Math.max(1, Math.min(6, Math.round(+ctx.l || 1)))),
      { PI } = CEL,
      OR = CEL.C.DORL,
      ORD = CEL.C.DOR,
      CREME = 0xfff0c8,
      CORDE = 0xb89a5a,
      VELOURS = 0x8e1f2a,
      plaque = (b, contour, th, o) =>
        b.group({ p: o.p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
          b.add(K.prism(contour, th), {
            p: [0, 0, -th / 2],
            r: [PI / 2, 0, 0],
            s: [1, 1, -1],
            c: o.c,
            c2: o.c2,
            ch: o.ch,
            jit: o.jit
          })
        ),
      etoile = (r1, r0, n) => {
        const S = [];
        for (let i = 0; i < n * 2; i++) {
          const a = (i * PI) / n,
            r = i % 2 ? r0 : r1;
          S.push([Math.sin(a) * r, Math.cos(a) * r]);
        }
        return S;
      };
    const b = K.make(721),
      fl = K.make(722),
      st = ctx.st || [],
      cone = (x, y0, y1, z, r, c, op) =>
        b.add(K.cyl(0.08, r, y1 - y0, 12, { open: true }), {
          p: [x, (y0 + y1) / 2, z],
          c: K.shade(c, op || 0.12),
          c2: K.shade(c, (op || 0.12) * 2.4),
          ch: 'x',
          jit: 0
        });
    for (const A of LY.A) {
      if (A.k) continue;
      const E = K.EL[st[A.h]] || K.EL.feu,
        { x, z } = A,
        y = LY.ETY + 0.24;
      [
        [0, 0, 0.12, 0, 0],
        [0.1, 0.16, 0.09, 0.35, 0.2],
        [-0.08, -0.15, 0.1, -0.3, -0.25],
        [0.08, -0.05, 0.07, 0.5, 0.4],
        [-0.1, 0.12, 0.08, -0.45, 0.1],
        [0.02, 0.24, 0.06, 0.2, -0.5],
        [0.0, -0.25, 0.065, -0.2, 0.45]
      ].forEach((q, i) =>
        b.add(K.oct(q[2]), {
          p: [x + q[0], y + q[2] * 0.9, z + q[1]],
          r: [q[3], i, q[4]],
          s: [0.65, 1.7, 0.65],
          c: i % 3 ? E.main : E.dark,
          c2: i % 2 ? E.glow : E.light,
          ch: i === 0 ? 'g' : 's',
          jit: 0
        })
      );
      for (let i = 0; i < 5; i++)
        b.add(K.oct(0.035), {
          p: [x + Math.sin(i * 2.4) * 0.14, y + 0.02, z + Math.cos(i * 2.4) * 0.22],
          c: E.light,
          ch: 'g',
          jit: 0
        });
      fl.add(K.oct(0.15), { p: [x, LY.ETY + 0.95, z], s: [0.72, 1.9, 0.72], c: E.main, c2: E.glow, ch: 's', jit: 0 });
      fl.add(K.oct(0.07), { p: [x, LY.ETY + 0.95, z], s: [1, 1.6, 1], c: E.glow, ch: 'g', jit: 0 });
      fl.add(K.torus(0.28, 0.014, 3, 10), {
        p: [x, LY.ETY + 0.95, z],
        r: [PI / 2 + 0.35, 0, 0.2],
        c: E.light,
        ch: 'g',
        jit: 0
      });
      cone(x, LY.ETY + 0.2, LY.F + LY.H - 0.15, z, 0.62, E.main, 0.065);
      b.add(K.cyl(0.34, 0.34, 0.01, 10), { p: [x, LY.ETY + 0.005, z], c: K.shade(E.main, 0.25), ch: 'x', jit: 0 });
    }
    // la bourse
    {
      const A = LY.A[6],
        x = A.x,
        y = LY.CY,
        z = LY.CZ - 0.06,
        cuir = 0x8a5a30,
        cuirL = 0xb07a44;
      b.add(K.box(0.8, 0.05, 0.44), { p: [x, y + 0.035, z], c: VELOURS, c2: 0xb83a40, jit: 0 });
      b.add(K.box(0.84, 0.02, 0.48), { p: [x, y + 0.02, z], c: OR, ch: 's', jit: 0 });
      // le pupitre de sa plaque, devant elle
      b.add(K.box(0.56, 0.04, 0.24), {
        p: [A.plaque[0], A.plaque[1] - 0.02, A.plaque[2] - 0.03],
        r: [0.9, 0, 0],
        c: ORD,
        ch: 's',
        jit: 0
      });
      b.add(K.box(0.06, 0.12, 0.06), { p: [A.plaque[0], LY.CY + 0.05, A.plaque[2] - 0.08], c: ORD, ch: 's', jit: 0 });
      if (!ctx.bo) {
        b.add(
          K.lathe(
            [
              [0.16, 0],
              [0.25, 0.08],
              [0.27, 0.2],
              [0.22, 0.32],
              [0.17, 0.38],
              [0.2, 0.44],
              [0.23, 0.46]
            ],
            9
          ),
          { p: [x, y + 0.05, z], c: cuir, c2: cuirL, jit: 0.05 }
        );
        b.add(K.dome(0.2, 9, 2), { p: [x, y + 0.45, z], s: [1, 0.55, 1], c: ORD, c2: OR, ch: 's', jit: 0.05 });
        for (let k = 0; k < 9; k++) {
          const a = k * 0.7 + 0.3,
            r = 0.3 + (k % 3) * 0.04;
          b.add(K.cyl(0.05, 0.05, 0.014, 7), {
            p: [x + Math.sin(a) * r, y + 0.06 + (k % 2) * 0.012, z + Math.cos(a) * r * 0.55],
            r: [0.15 * (k % 3), 0, 0.2 * ((k + 1) % 2)],
            c: OR,
            ch: 's',
            jit: 0
          });
        }
        b.add(K.torus(0.25, 0.022, 3, 10), { p: [x, y + 0.5, z], r: [PI / 2, 0, 0], c: CORDE, jit: 0 });
        cone(x, y + 0.1, LY.F + LY.H - 0.15, z, 0.6, 0xffcf5a, 0.06);
      } else {
        b.add(
          K.lathe(
            [
              [0.15, 0],
              [0.26, 0.1],
              [0.28, 0.24],
              [0.2, 0.38],
              [0.08, 0.46],
              [0.07, 0.5],
              [0.14, 0.58],
              [0.1, 0.62],
              [0, 0.6]
            ],
            9
          ),
          { p: [x, y + 0.05, z], c: cuir, c2: cuirL, jit: 0.05 }
        );
        b.add(K.torus(0.085, 0.03, 3, 8), { p: [x, y + 0.53, z], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
        for (const sd of [1, -1])
          b.add(K.box(0.04, 0.22, 0.02), {
            p: [x + sd * 0.09, y + 0.42, z + 0.09],
            r: [0.2, 0, sd * 0.4],
            c: OR,
            ch: 's',
            jit: 0
          });
        b.add(K.box(0.16, 0.1, 0.02), { p: [x + 0.13, y + 0.3, z + 0.25], r: [0.1, 0.3, 0.1], c: CREME, jit: 0 });
        b.add(K.cyl(0.13, 0.13, 0.03, 12), {
          p: [x, y + 0.24, z + 0.26],
          r: [PI / 2 - 0.2, 0, 0],
          c: OR,
          ch: 's',
          jit: 0
        });
        plaque(b, etoile(0.08, 0.035, 5), 0.02, { p: [x, y + 0.24, z + 0.285], rx: -0.2, c: ORD, ch: 's', jit: 0 });
        cone(x, y + 0.1, LY.F + LY.H - 0.15, z, 0.65, 0xffcf5a, 0.12);
      }
    }
    return {
      parts: [
        { name: 'body', b },
        {
          name: 'eclats',
          b: fl,
          parent: 'body',
          pivot: [0, LY.ETY + 0.95, 0],
          anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.4 }]
        }
      ],
      bake: {}
    };
  };
  MODELS['vil.marchand'] = MODELS['cel.marchand'];
}
