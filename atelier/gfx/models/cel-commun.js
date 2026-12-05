// MAQUETTE (master créa, 5/12/2026) : LES AIDES CÉLESTE communes aux bâtiments du village refaits « aussi imposants que la Citadelle ».
// Même famille que la Citadelle et la Taverne céleste : marbre blanc, or, vitraux violets, toits d'ardoise bleue, dômes dorés.
// Toutes les mesures sont en mètres, dans le repère du modèle (origine au sol, au centre ; la porte vers +Z).
const CEL = (() => {
  const PI = Math.PI,
    TWO = 2 * PI;
  const C = {
    MAR: 0xf6f0e4,
    MARD: 0xddd6c9,
    MARB: 0xc9c1b2,
    BLANC: 0xfffaf0,
    DOR: 0xe6b84a,
    DORL: 0xffd970,
    VIT: 0x9c6bff,
    VITL: 0xd6bcff,
    NUIT: 0x2a2f5a,
    NUITL: 0x3a3f72,
    ARD: 0x3f5d8a,
    ARDL: 0x5b7fb3,
    FEU: 0xff7a2a,
    FEUL: 0xffd36b,
    FUM: 0xc9ccd6,
    FUML: 0xf2f3f7,
    VIG: 0x4f8a55,
    VIGD: 0x2f5e3a,
    AMB: 0xffc46b,
    AMBL: 0xfff0c8,
    BOIS: 0xe9d9b8,
    BOISD: 0xcdb68c
  };
  const arc = (cx, cy, r, t0, t1, n) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    return o;
  };
  // une pièce plate (polygone du plan XY local), épaisse de d à partir de z0
  const plat = (b, poly, z0, d, o) =>
    b.add(
      K.prism(
        poly.map(p => [p[0], -p[1]]),
        d,
        { y0: z0 }
      ),
      Object.assign({ r: [PI / 2, 0, 0] }, o)
    );
  const archP = (hw, hh, n) =>
    [
      [-hw, 0],
      [hw, 0]
    ].concat(arc(0, hh, hw, 0, PI, n));
  const orc = or => (or ? { c: C.DOR, c2: C.DORL, ch: 's' } : { c: C.MAR, ch: 'm' });
  const colonne = (b, p, h, r, or) =>
    b.group({ p }, b => {
      b.add(K.box(r * 2.7, 0.34, r * 2.7), { p: [0, 0.17, 0], c: C.MARD, jit: 0.02 });
      b.add(K.cyl(r * 1.05, r * 1.18, 0.22, 10), Object.assign({ p: [0, 0.45, 0], jit: 0 }, orc(or)));
      b.add(K.cyl(r * 0.86, r, h - 0.96, 10, { open: true }), {
        p: [0, 0.56 + (h - 0.96) / 2, 0],
        c: C.MARD,
        c2: C.MAR,
        jit: 0.02
      });
      b.add(K.cyl(r * 1.3, r * 0.88, 0.26, 10), Object.assign({ p: [0, h - 0.53, 0], jit: 0 }, orc(or)));
      b.add(K.box(r * 2.8, 0.3, r * 2.8), Object.assign({ p: [0, h - 0.15, 0], jit: 0.02 }, orc(or)));
    });
  const balustrade = (b, x0, z0, x1, z1, y, or) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(2, Math.round(L / 0.8)),
      a = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      b.add(K.cyl(0.07, 0.11, 0.85, 5), { p: [x0 + (x1 - x0) * t, y + 0.5, z0 + (z1 - z0) * t], c: C.MAR, jit: 0 });
    }
    b.add(
      K.box(0.3, 0.14, L + 0.3),
      Object.assign({ p: [(x0 + x1) / 2, y + 1.0, (z0 + z1) / 2], r: [0, a, 0], jit: 0 }, orc(or))
    );
    b.add(K.box(0.36, 0.12, L + 0.3), { p: [(x0 + x1) / 2, y + 0.06, (z0 + z1) / 2], r: [0, a, 0], c: C.MARD, jit: 0 });
  };
  // une fenêtre en plein cintre, face vers +Z local (ry pour l'orienter) ; glow : la couleur du vitrail
  const fenetre = (b, p, ry, hw, hh, or, glow, glowl) =>
    b.group({ p, r: [0, ry || 0, 0] }, g => {
      plat(
        g,
        archP(hw + 0.22, hh + 0.2, 8),
        0,
        0.12,
        Object.assign({ p: [0, -0.1, 0], jit: 0 }, or ? orc(1) : { c: C.MARD })
      );
      plat(g, archP(hw, hh, 8), 0.1, 0.05, { c: glow || C.VIT, c2: glowl || C.VITL, ch: 'g', jit: 0 });
      g.add(K.box(0.07, hh + hw - 0.1, 0.05), { p: [0, (hh + hw) / 2, 0.17], c: or ? C.DOR : C.MARD, jit: 0 });
      g.add(K.box(hw * 2 - 0.1, 0.07, 0.05), { p: [0, hh * 0.62, 0.17], c: or ? C.DOR : C.MARD, jit: 0 });
    });
  // un dôme (or par défaut ; col pour une autre teinte) centré en x = z = 0, posé à y ; renvoie le haut
  const dome = (b, y, R, ner, crist, col, coll) => {
    const Q = R * 0.22,
      prof = [
        [R, y - 0.05],
        [R * 0.99, y + 0.5 * Q],
        [R * 0.9, y + 1.5 * Q],
        [R * 0.7, y + 2.7 * Q],
        [R * 0.45, y + 3.5 * Q],
        [R * 0.2, y + 3.9 * Q],
        [0.2 * R, y + 4.0 * Q]
      ];
    b.add(K.lathe(prof, 18), { c: col || C.DOR, c2: coll || C.DORL, ch: col && col !== C.DOR ? 'g' : 's', jit: 0.03 });
    if (ner)
      for (let j = 0; j < 8; j++) {
        const t = (j * TWO) / 8;
        b.add(
          K.tube(
            prof
              .slice(1)
              .map(q => [Math.sin(t) * (q[0] * 1.03 + 0.04), q[1] + 0.03, Math.cos(t) * (q[0] * 1.03 + 0.04)]),
            Math.max(0.05, R * 0.015),
            3
          ),
          { c: C.DORL, ch: 's', jit: 0 }
        );
      }
    b.add(K.cyl(0.2 * R, 0.24 * R, 1.4 * Q, 8), { p: [0, y + 4.7 * Q, 0], c: C.MAR, jit: 0.02 });
    b.add(K.cone(0.28 * R, 0.9 * Q, 8), { p: [0, y + 5.8 * Q, 0], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    if (crist)
      b.add(K.oct(0.16 * R), { p: [0, y + 6.6 * Q, 0], s: [1, 1.6, 1], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0 });
    return y + 6.3 * Q;
  };
  const banniere = (b, p, ry, h, col) =>
    b.group({ p, r: [0, ry || 0, 0] }, g => {
      g.add(K.box(1.5, 0.1, 0.1), { p: [0, 0, 0.15], c: C.DOR, ch: 's', jit: 0 });
      plat(
        g,
        [
          [-0.65, 0],
          [0.65, 0],
          [0.65, -h],
          [0, -h - 0.5],
          [-0.65, -h]
        ],
        0.12,
        0.06,
        { c: col || 0x6a3fd0, c2: col ? K.mix(col, 0xffffff, 0.3) : C.VIT, jit: 0 }
      );
      g.add(K.oct(0.22), { p: [0, -h * 0.45, 0.22], c: C.DORL, ch: 's', jit: 0 });
    });
  const lanterne = (b, p, or) => {
    b.add(K.box(0.7, 0.5, 0.7), { p: [p[0], p[1] + 0.25, p[2]], c: C.MAR, jit: 0 });
    b.add(K.cyl(0.07, 0.09, 2.2, 6), {
      p: [p[0], p[1] + 1.6, p[2]],
      c: or ? C.DOR : C.MARD,
      ch: or ? 's' : 'm',
      jit: 0
    });
    b.add(K.oct(0.28), { p: [p[0], p[1] + 2.9, p[2]], s: [1, 1.5, 1], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0 });
    b.add(K.torus(0.25, 0.04, 4, 10), { p: [p[0], p[1] + 2.9, p[2]], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
  };
  const cypres = (b, x, y, z, s) => {
    b.add(K.cyl(0.42 * s, 0.36 * s, 0.5 * s, 8), { p: [x, y + 0.25 * s, z], c: C.MARD, c2: C.MAR, jit: 0.02 });
    b.add(K.cyl(0.44 * s, 0.44 * s, 0.07, 8), { p: [x, y + 0.5 * s, z], c: C.DOR, ch: 's', jit: 0 });
    b.add(
      K.lathe(
        [
          [0.02, 0],
          [0.32, 0.3],
          [0.36, 1.0],
          [0.28, 1.8],
          [0.14, 2.5],
          [0.02, 2.9]
        ].map(q => [q[0] * s, q[1] * s]),
        8
      ),
      { p: [x, y + 0.5 * s, z], c: C.VIGD, c2: C.VIG, jit: 0.05 }
    );
  };
  // un engrenage d'or (axe 'z' : face vers +Z ; 'x' : face vers ±X ; 'y' : à plat)
  const engrenage = (b, c, R, n, axe, ep, teinte) =>
    b.group({ p: c, r: axe === 'x' ? [0, PI / 2, 0] : axe === 'y' ? [PI / 2, 0, 0] : [0, 0, 0] }, g => {
      const CC = teinte || C.DOR,
        CL = teinte ? K.mix(teinte, 0xffffff, 0.35) : C.DORL,
        e = ep || 0.15,
        td = Math.max(0.1, R * 0.2);
      g.add(K.torus(R - td * 0.25, td * 0.55, 4, Math.max(16, n * 2)), { c: CC, c2: CL, ch: 's', jit: 0 });
      for (let i = 0; i < n; i++) {
        const a = (i * TWO) / n;
        g.add(K.box(td * 1.1, td * 0.9, e), {
          p: [Math.cos(a) * (R + td * 0.35), Math.sin(a) * (R + td * 0.35), 0],
          r: [0, 0, a],
          c: CC,
          c2: CL,
          ch: 's',
          jit: 0
        });
      }
      const ns = R > 0.6 ? 6 : 4;
      for (let i = 0; i < ns; i++)
        g.add(K.box(R * 1.9, td * 0.45, e * 0.8), { r: [0, 0, (i * PI) / ns], c: CC, ch: 's', jit: 0 });
      g.add(K.cyl(R * 0.22, R * 0.22, e * 1.6, 10), { r: [PI / 2, 0, 0], c: CL, ch: 's', jit: 0 });
      g.add(K.oct(R * 0.12), { p: [0, 0, e * 0.9], c: C.VIT, ch: 'g', jit: 0 });
    });
  // une pièce qui tourne sur elle-même (axe, vitesse) : la géométrie dans le repère du modèle, le pivot en p
  const tourne = (parts, seed, name, p, axis, sp, fn) => {
    const g = K.make(seed);
    fn(g);
    parts.push({ name, b: g, parent: 'body', pivot: p, anim: [{ k: 'rot', axis, spin: true, sp }] });
  };
  // le cristal violet qui flotte, et son anneau doré qui tourne (au plus haut niveau)
  const cristalFl = (parts, seed, p, s) => {
    const cr = K.make(seed),
      an = K.make(seed + 1);
    cr.add(K.oct(0.9 * s), { p, s: [1, 1.7, 1], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0 });
    for (let k = 0; k < 4; k++) {
      const a = (k * TWO) / 4;
      cr.add(K.oct(0.25 * s), {
        p: [p[0] + Math.sin(a) * 1.5 * s, p[1], p[2] + Math.cos(a) * 1.5 * s],
        s: [1, 1.5, 1],
        c: C.VITL,
        ch: 'g',
        jit: 0
      });
    }
    an.add(K.torus(2.4 * s, 0.09 * s, 4, 30), { p, r: [PI / 2 + 0.35, 0, 0], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    an.add(K.torus(2.1 * s, 0.07 * s, 4, 28), { p, r: [PI / 2 - 0.5, 0.4, 0], c: C.DORL, ch: 's', jit: 0 });
    parts.push({
      name: 'cristal',
      b: cr,
      parent: 'body',
      pivot: p,
      anim: [
        { k: 'rot', axis: 'y', spin: true, sp: 0.5 },
        { k: 'pos', axis: 'y', amp: 0.25, sp: 1.1 }
      ]
    });
    parts.push({
      name: 'anneau',
      b: an,
      parent: 'body',
      pivot: p,
      anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.7 }]
    });
  };
  // l'habillage d'une face de mur droite (le mur lui-même n'est pas dessiné) : plinthe, pilastres entre les travées, frise bleu nuit à clous d'or,
  // denticules sous la corniche, un ou deux rangs de fenêtres en plein cintre. face : 'f' (+Z), 'a' (−Z), 'd' (+X), 'g' (−X) ; u0…u1 : l'étendue le long du mur ;
  // w : la coordonnée du plan du mur ; du sol y0 sur H. o : n (travées) ou pas, fen (false : sans fenêtres), rows, sauf (travées sans fenêtre), or, glow, frise
  const mur = (b, face, u0, u1, w, y0, H, o) => {
    o = o || {};
    const al = face === 'f' || face === 'a',
      sg = face === 'f' || face === 'd' ? 1 : -1,
      ry = face === 'f' ? 0 : face === 'a' ? PI : face === 'd' ? PI / 2 : -PI / 2,
      Lg = u1 - u0,
      n = o.n || Math.max(1, Math.round(Lg / (o.pas || 4.6))),
      d = Lg / n,
      um = (u0 + u1) / 2,
      P = (u, y, off) => (al ? [u, y, w + sg * off] : [w + sg * off, y, u]),
      B = (lu, h, t) => (al ? K.box(lu, h, t) : K.box(t, h, lu)),
      sauf = o.sauf || [];
    b.add(B(Lg + 0.4, 0.9, 0.36), { p: P(um, y0 + 0.45, 0.1), c: C.MAR, jit: 0.02 });
    b.add(B(Lg + 0.4, 0.12, 0.42), { p: P(um, y0 + 0.94, 0.1), c: C.DOR, ch: 's', jit: 0 });
    if (o.pil !== false)
      for (let i = 0; i <= n; i++) {
        const u = u0 + d * i;
        b.add(B(0.75, H - 2.1, 0.3), { p: P(u, y0 + 0.95 + (H - 2.1) / 2, 0.12), c: C.MAR, c2: C.BLANC, jit: 0 });
        b.add(B(0.95, 0.4, 0.44), Object.assign({ p: P(u, y0 + H - 1.3, 0.14), jit: 0 }, orc(o.or)));
      }
    b.add(B(Lg, 0.75, 0.16), {
      p: P(um, y0 + H - 0.62, 0.06),
      c: o.frise || C.NUIT,
      c2: o.frise ? K.mix(o.frise, 0xffffff, 0.2) : C.NUITL,
      jit: 0
    });
    b.add(B(Lg + 0.2, 0.1, 0.26), { p: P(um, y0 + H - 1.04, 0.08), c: C.DOR, ch: 's', jit: 0 });
    const nd = Math.round(Lg / 0.95);
    for (let i = 0; i < nd; i++)
      b.add(B(0.42, 0.3, 0.38), { p: P(u0 + (Lg * (i + 0.5)) / nd, y0 + H - 0.12, 0.14), c: C.MAR, jit: 0 });
    for (let i = 0; i < n; i++)
      b.add(K.oct(0.22), { p: P(u0 + d * (i + 0.5), y0 + H - 0.62, 0.18), c: C.DORL, ch: 's', jit: 0 });
    if (o.fen !== false) {
      const nr = o.rows || (H > 12.5 ? (H > 21 ? 3 : 2) : 1),
        hb = (H - 2.6) / nr,
        hw = Math.min(o.hw || 1.15, d * 0.26),
        hh = Math.max(1.2, Math.min(o.fh || 4.4, hb - 2.3 - hw));
      for (let r = 0; r < nr; r++) {
        for (let i = 0; i < n; i++)
          if (!(r === 0 && sauf.includes(i))) {
            fenetre(b, P(u0 + d * (i + 0.5), y0 + 1.7 + r * hb, 0.02), ry, hw, hh, o.or, o.glow, o.glowl);
            b.add(B(hw * 2 + 0.7, 0.2, 0.4), { p: P(u0 + d * (i + 0.5), y0 + 1.5 + r * hb, 0.14), c: C.MAR, jit: 0 });
          }
        if (r > 0)
          b.add(B(Lg + 0.2, 0.24, 0.3), { p: P(um, y0 + 1.0 + r * hb, 0.1), c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      }
    }
  };
  // un bloc plein habillé (aile, pavillon, donjon) : de x0 à x1, z0 à z1, du sol y0 sur H ; faces : celles à habiller ('fadg') ; renvoie le dessus de la corniche
  const bloc = (b, x0, x1, z0, z1, y0, H, o) => {
    o = o || {};
    b.add(K.box(x1 - x0, H, z1 - z0), {
      p: [(x0 + x1) / 2, y0 + H / 2, (z0 + z1) / 2],
      c: C.MARD,
      c2: C.MAR,
      jit: 0.02
    });
    for (const f of o.faces || 'fadg') {
      const al = f === 'f' || f === 'a';
      mur(
        b,
        f,
        al ? x0 : z0,
        al ? x1 : z1,
        f === 'f' ? z1 : f === 'a' ? z0 : f === 'd' ? x1 : x0,
        y0,
        H,
        Object.assign({}, o, { n: 0, sauf: (o.sauf || {})[f] })
      );
    }
    if (o.corniche === false) return y0 + H;
    b.add(K.box(x1 - x0 + 1.2, 0.9, z1 - z0 + 1.2), {
      p: [(x0 + x1) / 2, y0 + H + 0.45, (z0 + z1) / 2],
      c: C.MAR,
      jit: 0.02
    });
    b.add(K.box(x1 - x0 + 1.3, 0.22, z1 - z0 + 1.3), {
      p: [(x0 + x1) / 2, y0 + H + 0.2, (z0 + z1) / 2],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    return y0 + H + 0.9;
  };
  // un parapet crénelé de (x0, z0) à (x1, z1) posé à y : le parapet, les merlons, et dessous les corbeaux des mâchicoulis (o.mach)
  const creneaux = (b, x0, z0, x1, z1, y, o) => {
    o = o || {};
    const Lg = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(1, Math.round(Lg / 1.8)),
      a = Math.atan2(x1 - x0, z1 - z0);
    b.add(K.box(0.7, 1.0, Lg), { p: [(x0 + x1) / 2, y + 0.5, (z0 + z1) / 2], r: [0, a, 0], c: C.MAR, jit: 0 });
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      b.add(K.box(0.8, 1.1, 0.95), {
        p: [x0 + (x1 - x0) * t, y + 1.55, z0 + (z1 - z0) * t],
        r: [0, a, 0],
        c: C.MAR,
        c2: C.BLANC,
        jit: 0
      });
      if (o.or)
        b.add(K.box(0.9, 0.12, 1.05), {
          p: [x0 + (x1 - x0) * t, y + 2.16, z0 + (z1 - z0) * t],
          r: [0, a, 0],
          c: C.DOR,
          ch: 's',
          jit: 0
        });
    }
    if (o.mach) {
      const m = n * 2;
      for (let i = 0; i <= m; i++) {
        const t = i / m;
        b.add(K.box(0.9, 0.9, 0.4, 1, 1), {
          p: [x0 + (x1 - x0) * t, y - 0.55, z0 + (z1 - z0) * t],
          r: [0, a, 0],
          c: C.MARD,
          jit: 0
        });
      }
      b.add(K.box(0.9, 0.2, Lg), {
        p: [(x0 + x1) / 2, y - 0.05, (z0 + z1) / 2],
        r: [0, a, 0],
        c: C.DOR,
        ch: 's',
        jit: 0
      });
    }
  };
  // le socle : trois gradins W × D centrés en (0, zc), dessus à F, liseré d'or ; le perron (largeur pw) devant, côté +Z
  const socle = (b, W, D, zc, F, pw) => {
    const t = F / 3;
    b.add(K.box(W + 3.2, t * 1.25, D + 3.2), { p: [0, t * 0.625, zc], c: C.MARB, c2: C.MARD, jit: 0.02 });
    b.add(K.box(W + 1.6, t * 1.25, D + 1.6), { p: [0, t * 1.875, zc], c: C.MARD, c2: C.MAR, jit: 0.02 });
    b.add(K.box(W, F - t * 2.5, D), { p: [0, t * 2.5 + (F - t * 2.5) / 2, zc], c: C.MAR, jit: 0.02 });
    for (const s of [-1, 1]) {
      b.add(K.box(W, 0.1, 0.3), { p: [0, F - 0.01, zc + s * (D / 2 - 0.15)], c: C.DOR, ch: 's', jit: 0 });
      b.add(K.box(0.3, 0.1, D), { p: [s * (W / 2 - 0.15), F - 0.01, zc], c: C.DOR, ch: 's', jit: 0 });
    }
    const n = Math.max(2, Math.ceil(F / 0.35)),
      h = F / n;
    for (let i = 0; i < n; i++)
      b.add(K.box(pw + i * 0.8, F - i * h, 0.75), {
        p: [0, (F - i * h) / 2, zc + D / 2 + 0.38 + i * 0.75],
        c: i % 2 ? C.MARD : C.MAR,
        jit: 0.02
      });
  };
  const socleRond = (b, R, F, pw) => {
    const t = F / 3;
    b.add(K.cyl(R + 1.4, R + 1.6, t * 1.25, 28), { p: [0, t * 0.625, 0], c: C.MARB, c2: C.MARD, jit: 0.02 });
    b.add(K.cyl(R + 0.7, R + 0.8, t * 1.25, 28), { p: [0, t * 1.875, 0], c: C.MARD, c2: C.MAR, jit: 0.02 });
    b.add(K.cyl(R, R, F - t * 2.5, 28), { p: [0, t * 2.5 + (F - t * 2.5) / 2, 0], c: C.MAR, jit: 0.02 });
    b.add(K.torus(R - 0.15, 0.12, 4, 40), { p: [0, F - 0.02, 0], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
    if (pw) {
      const n = Math.max(2, Math.ceil(F / 0.35)),
        h = F / n;
      for (let i = 0; i < n; i++)
        b.add(K.box(pw + i * 0.8, F - i * h, 0.75 + 1.6), {
          p: [0, (F - i * h) / 2, R + 0.38 + i * 0.75 - 0.8],
          c: i % 2 ? C.MARD : C.MAR,
          jit: 0.02
        });
    }
  };
  // la salle : murs de marbre de x = −X à X, z = zb à zf, du sol F sur H ; porte (pw × ph) au milieu de la façade (+Z) ;
  // nf fenêtres par côté ; chaînes d'angle ; la corniche (= le plafond) ; renvoie T, le sol de la terrasse. o.coupe : sans façade ni plafond
  const salle = (b, o) => {
    const { X, zb, zf, F, H } = o,
      pw = o.pw || 5,
      ph = o.ph || 6.6,
      nf = o.nf || 3,
      or = o.or,
      gl = o.glow,
      gll = o.glowl,
      fh = o.fh || Math.min(3.8, H * 0.4),
      D = zf - zb,
      deco = o.deco !== false;
    b.add(K.box(2 * X, 0.12, D), { p: [0, F + 0.06, (zf + zb) / 2], c: C.MARD, c2: C.MAR, jit: 0.02 });
    b.add(K.box(2 * X, H, 0.6), { p: [0, F + H / 2, zb + 0.3], c: C.MARD, c2: C.MAR, jit: 0.02 });
    for (const s of [-1, 1]) {
      b.add(K.box(0.6, H, D), { p: [s * (X - 0.3), F + H / 2, (zf + zb) / 2], c: C.MARD, c2: C.MAR, jit: 0.02 });
      if (deco && !o.fy && o.cotes !== false)
        mur(b, s > 0 ? 'd' : 'g', zb, zf, s * X, F, H, { n: nf, or, glow: gl, glowl: gll, rows: o.rows });
      else if (o.cotes !== false)
        for (let i = 0; i < nf; i++)
          fenetre(
            b,
            [s * (X + 0.02), F + (o.fy || 2.4), zb + (D * (i + 0.5)) / nf],
            (s * PI) / 2,
            1.0,
            fh,
            or,
            gl,
            gll
          );
      for (const z of [zb, zf]) b.add(K.box(1.1, H + 0.2, 1.1), { p: [s * X, F + H / 2, z], c: C.MAR, jit: 0.02 });
    }
    if (deco && !o.fy && o.fond !== false) mur(b, 'a', -X, X, zb, F, H, { or, glow: gl, glowl: gll, rows: o.rows });
    if (o.fenFond) for (const x of o.fenFond) fenetre(b, [x, F + 2.4, zb - 0.02], PI, 1.0, fh, or, gl, gll);
    if (!o.coupe) {
      const wp = pw / 2 + 0.1;
      for (const s of [-1, 1]) {
        b.add(K.box(X - wp, H, 0.6), {
          p: [s * (wp + (X - wp) / 2), F + H / 2, zf - 0.3],
          c: C.MARD,
          c2: C.MAR,
          jit: 0.02
        });
        if (deco && !o.fy && X - wp > 4)
          mur(b, 'f', s > 0 ? wp + 0.9 : -X, s > 0 ? X : -wp - 0.9, zf, F, H, {
            or,
            glow: gl,
            glowl: gll,
            rows: o.rows,
            fen: o.fenFace !== false
          });
        else if (X - wp > 5 && o.fenFace !== false)
          fenetre(b, [s * (wp + (X - wp) / 2), F + 2.4, zf + 0.02], 0, 1.1, fh, or, gl, gll);
        b.add(K.box(0.7, ph, 0.3), {
          p: [s * (wp + 0.15), F + ph / 2, zf + 0.12],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
      }
      b.add(K.box(pw + 0.2, H - ph, 0.6), { p: [0, F + ph + (H - ph) / 2, zf - 0.3], c: C.MARD, c2: C.MAR, jit: 0.02 });
      const lr = Math.min(pw / 2 - 0.6, H - ph - 0.5);
      if (lr > 0.6)
        b.group({ p: [0, F + ph, zf + 0.02] }, g => {
          plat(
            g,
            [
              [-lr, 0],
              [lr, 0]
            ].concat(arc(0, 0, lr, 0, PI, 10)),
            0,
            0.06,
            { c: gl || C.VIT, c2: gll || C.VITL, ch: 'g', jit: 0 }
          );
          g.add(K.torus(lr + 0.15, 0.16, 4, 18, PI), { p: [0, 0, 0.1], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
        });
      b.add(K.box(2 * X + 1.2, 0.9, D + 1.2), { p: [0, F + H + 0.45, (zf + zb) / 2], c: C.MAR, jit: 0.02 });
      b.add(K.box(2 * X + 1.3, 0.22, D + 1.3), {
        p: [0, F + H + 0.2, (zf + zb) / 2],
        c: C.DOR,
        c2: C.DORL,
        ch: 's',
        jit: 0
      });
    }
    return F + H + 0.9;
  };
  // le portique : n colonnes de −X+1 à X−1 en z = zp − 0.9, l'entablement de zf à zp, le fronton (tympan) si o.fronton ; renvoie le haut du fronton
  const portique = (b, o) => {
    const { X, zf, zp, F, H, n, or } = o;
    for (let i = 0; i < n; i++) colonne(b, [-X + 1 + ((2 * X - 2) * i) / (n - 1), F, zp - 0.9], H, o.r || 0.55, or);
    b.add(K.box(2 * X + 1.2, 0.9, zp - zf + 0.6), { p: [0, F + H + 0.45, (zp + zf) / 2], c: C.MAR, jit: 0.02 });
    b.add(K.box(2 * X + 1.3, 0.3, 0.3), { p: [0, F + H + 0.15, zp + 0.2], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    const yf = F + H + 0.9;
    if (o.fronton === false) return yf;
    const hf = o.hf || Math.min(4.2, X * 0.3);
    plat(
      b,
      [
        [-X - 0.6, 0],
        [X + 0.6, 0],
        [0, hf]
      ],
      zp - 0.7,
      0.8,
      { p: [0, yf, 0], c: C.MAR, c2: C.BLANC, jit: 0.02 }
    );
    plat(
      b,
      [
        [-X + 0.6, 0.35],
        [X - 0.6, 0.35],
        [0, hf - 0.6]
      ],
      zp + 0.1,
      0.05,
      { p: [0, yf, 0], c: o.tympan || C.NUIT, c2: o.tympan ? K.mix(o.tympan, 0xffffff, 0.2) : C.NUITL, jit: 0 }
    );
    b.add(K.box(2 * (X + 0.7), 0.25, 1.1), { p: [0, yf + 0.12, zp - 0.3], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    for (const s of [-1, 1]) {
      b.add(K.box(Math.hypot(X + 0.6, hf) + 0.2, 0.25, 1.0), {
        p: [(s * (X + 0.6)) / 2, yf + hf / 2, zp - 0.3],
        r: [0, 0, -s * Math.atan2(hf, X + 0.6)],
        c: C.DOR,
        c2: C.DORL,
        ch: 's',
        jit: 0
      });
      b.add(K.cone(0.35, 1.0, 6), { p: [s * (X + 0.5), yf + 0.75, zp - 0.3], c: C.DOR, ch: 's', jit: 0 });
    }
    b.add(K.oct(0.45), { p: [0, yf + hf + 0.4, zp - 0.3], s: [1, 1.5, 1], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    return yf + hf;
  };
  // la balustrade autour d'un rectangle ; sans : les côtés à laisser ouverts ('g' x0, 'd' x1, 'f' z1, 'a' z0)
  const terrasse = (b, x0, x1, z0, z1, y, or, sans) => {
    sans = sans || '';
    if (!sans.includes('a')) balustrade(b, x0, z0, x1, z0, y, or);
    if (!sans.includes('f')) balustrade(b, x0, z1, x1, z1, y, or);
    if (!sans.includes('g')) balustrade(b, x0, z0, x0, z1, y, or);
    if (!sans.includes('d')) balustrade(b, x1, z0, x1, z1, y, or);
    for (const [x, z] of [
      [x0, z0],
      [x1, z0],
      [x0, z1],
      [x1, z1]
    ]) {
      b.add(K.box(0.6, 1.4, 0.6), { p: [x, y + 0.7, z], c: C.MAR, jit: 0 });
      b.add(K.oct(0.25), { p: [x, y + 1.65, z], c: or ? C.DORL : C.VIT, ch: or ? 's' : 'g', jit: 0 });
    }
  };
  // le grand escalier dehors, le long d'un côté (s = +1 : côté +X, −1 : côté −X) : de (z0, y0) à (z1, y1), largeur w, son bord intérieur en x = xi ;
  // marches pleines, palier sur sa pile au bout, pont jusqu'au bâtiment (bord en x = xb), main courante dorée
  const escalier = (b, o) => {
    const { s, xi, xb, w, z0, z1, y0, y1 } = o,
      n = Math.max(6, Math.round((y1 - y0) / 0.32)),
      xc = xi + (s * w) / 2,
      dz = Math.sign(z1 - z0),
      yb = o.yb === undefined ? y0 : o.yb;
    for (let i = 0; i < n; i++) {
      const y = y0 + ((y1 - y0) * (i + 1)) / n,
        z = z0 + ((z1 - z0) * (i + 0.5)) / n;
      const yq = o.leger ? y - 0.7 : yb;
      b.add(K.box(w, y - yq + 0.02, Math.abs(z1 - z0) / n + 0.02), {
        p: [xc, (y + yq) / 2, z],
        c: i % 2 ? C.MAR : C.MARD,
        jit: 0
      });
    }
    if (o.leger) {
      // une volée portée : des piles carrées et des arcs dorés dessous, au lieu d'un massif plein
      const np = Math.max(1, Math.round(Math.abs(z1 - z0) / 6));
      for (let i = 1; i <= np; i++) {
        const t = i / (np + 1),
          yt = y0 + (y1 - y0) * t - 0.7;
        b.add(K.box(w * 0.8, yt - yb, 1.0), {
          p: [xc, (yt + yb) / 2, z0 + (z1 - z0) * t],
          c: C.MARD,
          c2: C.MAR,
          jit: 0.02
        });
        b.add(K.box(w * 0.9, 0.3, 1.2), { p: [xc, yt - 0.15, z0 + (z1 - z0) * t], c: C.DOR, ch: 's', jit: 0 });
      }
    }
    b.add(K.box(w + 0.4, y1 - yb, 2.2), { p: [xc, (yb + y1) / 2, z1 + dz * 1.1], c: C.MARD, c2: C.MAR, jit: 0.02 });
    b.add(K.box(w + 0.6, 0.3, 2.4), { p: [xc, y1 - 0.15, z1 + dz * 1.1], c: C.MAR, jit: 0 });
    if (xb !== undefined)
      b.add(K.box(Math.abs(xi - xb) + 0.2, 0.3, 2.4), {
        p: [(xi + xb) / 2, y1 - 0.15, z1 + dz * 1.1],
        c: C.MAR,
        jit: 0
      });
    if (o.rampe === false) return;
    const xr = xi + s * (w + 0.1);
    b.add(
      K.tube(
        [
          [xr, y0 + 1.0, z0],
          [xr, y1 + 1.0, z1],
          [xr, y1 + 1.0, z1 + dz * 2.2]
        ],
        0.07,
        4
      ),
      { c: C.DOR, ch: 's', jit: 0 }
    );
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      b.add(K.cyl(0.05, 0.05, 1.0, 4), { p: [xr, y0 + (y1 - y0) * t + 0.5, z0 + (z1 - z0) * t], c: C.DOR, jit: 0 });
    }
    b.add(K.box(0.6, 1.6, 0.6), { p: [xr, y0 + 0.8, z0], c: C.MAR, jit: 0 });
    b.add(K.oct(0.3), { p: [xr, y0 + 1.9, z0], c: C.VIT, ch: 'g', jit: 0 });
  };
  // deux volées côte à côte (aller, palier, retour) pour les grandes hauteurs : la 1re contre le bâtiment, la 2e dehors ; le pont part du bout de la 2e
  const escalier2 = (b, o) => {
    const { s, xi, w, z0, z1, y0, y1 } = o,
      ym = (y0 + y1) / 2,
      dz = Math.sign(z1 - z0);
    escalier(b, { s, xi, w, z0, z1, y0, y1: ym, rampe: false });
    b.add(K.box(w + 0.4, ym - y0, 2.2), {
      p: [xi + s * (w + 0.3) + (s * w) / 2, (y0 + ym) / 2, z1 + dz * 1.1],
      c: C.MARD,
      c2: C.MAR,
      jit: 0.02
    });
    escalier(b, { s, xi: xi + s * (w + 0.3), xb: o.xb, w, z0: z1, z1: z0, y0: ym, y1, yb: y0, leger: true });
  };
  // l'escalier qu'il faut : une volée si la pente reste douce, sinon deux
  const monte = (b, o) => ((o.y1 - o.y0) / Math.abs(o.z1 - o.z0) > 0.8 ? escalier2 : escalier)(b, o);
  // une tour ronde de rayon R en (x, z), du sol y0 jusqu'à H ; bandeaux d'or, nf fenêtres ; toit : 'dome' | 'cone' | 'creneaux' | rien ; renvoie le haut
  const tour = (b, o) => {
    const { x, z, R, y0, H, or } = o,
      nf = o.nf || 4,
      col = o.col || C.MARD;
    b.add(K.cyl(R + 0.5, R + 0.7, 1.2, 18), { p: [x, y0 + 0.6, z], c: C.MARD, jit: 0.02 });
    b.add(K.cyl(R, R + 0.15, H - y0, 18), { p: [x, y0 + (H - y0) / 2, z], c: col, c2: C.MAR, jit: 0.02 });
    const bands = o.bands || [H - 0.3];
    for (const y of bands)
      b.add(K.cyl(R + 0.25, R + 0.25, 0.35, 18), { p: [x, y, z], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    const yf = o.yf || [y0 + (H - y0) * 0.55];
    for (const y of yf)
      for (let k = 0; k < nf; k++) {
        const a = (k * TWO) / nf + PI / nf;
        fenetre(
          b,
          [x + Math.sin(a) * (R + 0.02), y, z + Math.cos(a) * (R + 0.02)],
          a,
          Math.min(0.75, R * 0.22),
          Math.min(2.6, R * 0.7),
          or,
          o.glow
        );
      }
    let top = H;
    if (o.toit === 'creneaux') {
      b.add(K.cyl(R + 0.5, R + 0.5, 0.6, 18), { p: [x, H + 0.3, z], c: C.MAR, jit: 0 });
      const nc = Math.round((TWO * R) / 1.6);
      for (let k = 0; k < nc; k++) {
        const a = (k * TWO) / nc;
        b.add(K.box(0.8, 1.1, 0.6), {
          p: [x + Math.sin(a) * (R + 0.2), H + 1.15, z + Math.cos(a) * (R + 0.2)],
          r: [0, a, 0],
          c: C.MAR,
          jit: 0
        });
      }
      top = H + 1.7;
    } else if (o.toit === 'cone') {
      b.add(K.cyl(R + 0.5, R + 0.5, 0.5, 18), { p: [x, H + 0.25, z], c: C.MAR, jit: 0 });
      b.add(K.cone(R + 0.7, R * 2.2, 18), {
        p: [x, H + 0.5 + R * 1.1, z],
        c: o.toitCol || C.ARD,
        c2: C.ARDL,
        jit: 0.02
      });
      b.add(K.cone(0.25, 1.4, 6), { p: [x, H + 0.5 + R * 2.2 + 0.7, z], c: C.DOR, ch: 's', jit: 0 });
      top = H + 0.5 + R * 2.2 + 1.4;
    } else if (o.toit === 'dome') {
      b.add(K.cyl(R + 0.5, R + 0.5, 0.5, 18), { p: [x, H + 0.25, z], c: C.MAR, jit: 0 });
      b.group({ p: [x, 0, z] }, g => (top = dome(g, H + 0.5, R + 0.2, true, !!o.crist)));
    }
    return top;
  };
  // une rotonde : n colonnes sur un cercle R en (x, z), du sol y0 sur h, un tambour et un dôme ; renvoie le haut
  const rotonde = (b, o) => {
    const { x, z, R, y0, h, or } = o,
      n = o.n || 8;
    b.add(K.cyl(R + 0.7, R + 0.9, 0.6, 18), { p: [x, y0 + 0.3, z], c: C.MARD, c2: C.MAR, jit: 0.02 });
    for (let k = 0; k < n; k++) {
      const a = (k * TWO) / n + PI / n;
      colonne(b, [x + Math.sin(a) * R, y0 + 0.6, z + Math.cos(a) * R], h, Math.max(0.3, R * 0.1), or);
    }
    b.add(K.cyl(R + 0.6, R + 0.6, 0.7, 18), { p: [x, y0 + h + 0.95, z], c: C.MAR, jit: 0.02 });
    b.add(K.cyl(R + 0.65, R + 0.65, 0.2, 18), { p: [x, y0 + h + 0.7, z], c: C.DOR, ch: 's', jit: 0 });
    let top;
    b.group({ p: [x, 0, z] }, g => (top = dome(g, y0 + h + 1.3, R + 0.4, true, !!o.crist, o.col, o.coll)));
    return top;
  };
  return {
    PI,
    TWO,
    C,
    arc,
    plat,
    archP,
    colonne,
    balustrade,
    fenetre,
    dome,
    banniere,
    lanterne,
    cypres,
    engrenage,
    tourne,
    cristalFl,
    socle,
    socleRond,
    salle,
    portique,
    terrasse,
    escalier,
    escalier2,
    monte,
    tour,
    rotonde,
    mur,
    bloc,
    creneaux
  };
})();
