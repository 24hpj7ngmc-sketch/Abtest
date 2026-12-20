// [lobby/batis-cel.js] (19/12, master créa) Les bâtiments des places refaits dans la famille des grands bâtiments de l'Atelier (kit CEL, gfx/models/cel-commun.js),
// comme les Temples, les Tours de garde, la Forge et les Bains (lobby/batis-modeles.js) : la Bibliothèque-Observatoire, l'École, le Coffre, l'Auberge,
// l'Atelier de couture, le Théâtre (une salle et son portique), le Grand Marché (une halle à colonnes), l'Arène et le Colisée (des anneaux d'arcades),
// le Nid, la Tour des défis, le Phare (des tours rondes) et le Jardin du souvenir. Tous grandissent avec le niveau (ctx.lvl, 1 à 6) :
//   g = 1,3 × k × (1 + 0,1 × (niveau − 1)) ; 2 les lanternes · 3 et 4 leur touche à eux (4 : une pièce qui tourne) · 5 les bannières · 6 tout l'or, le cristal.
// Chacun range ses mesures dans L6_MES[id].lay(niveau) (W, z0, zp : le socle et le perron ; lobby/batis-monde.js en tire le sol, la place gardée,
// les obstacles, l'entrée) ; obs(Y) : ses obstacles à lui quand on entre dedans (Marché, Arène, Colisée, Jardin).
// ---------------------------------------------------------------------------------------------------------------------------------------------
{
  const { PI, TWO, C } = CEL,
    MES = window.L6_MES || (window.L6_MES = {}),
    EAU = 0x5fb8d8,
    EAU2 = 0x9adcf0,
    BOIS = 0x6e4f33,
    BOISF = 0x5e3f22,
    SABLE = 0xe8d6a0,
    SABLE2 = 0xf3e6bc,
    niv = L => Math.max(1, Math.min(6, L | 0 || 1)),
    gOf = (L, k) => 1.3 * (k || 1) * (1 + 0.1 * (L - 1)),
    nPer = F => Math.max(2, Math.ceil(F / 0.35)),
    fin = (b, parts) => ({ parts: [{ name: 'body', b }].concat(parts), bake: { ground: 0.15, groundH: 0.9 } });
  // ---- une salle et son portique : les mesures (k : l'échelle, x : la demi-largeur, zb, zf : le fond et la façade, h : la hauteur, en g)
  const layHall = o => L => {
    L = niv(L);
    const g = gOf(L, o.k),
      F = 1.2 + g,
      X = o.x * g,
      ZB = o.zb * g,
      ZF = o.zf * g,
      ZP = ZF + 3 + 1.5 * g,
      z0 = ZB - 2,
      z1 = ZP + 2;
    return { L, g, F, X, ZB, ZF, ZP, H: o.h * g, W: 2 * X + 7, z0, z1, zp: z1 + nPer(F) * 0.75 };
  };
  // le corps commun : le socle, la salle et ses vitraux (glow), le portique au fronton coloré (tympan), le médaillon d'or et son emblème,
  // le toit-terrasse ; 2 les lanternes du perron ; 5 les bannières de la façade. Renvoie { T (le toit), pw, yM, zc }
  const hall = (b, Y, o) => {
    const { L, g, F, X, ZB, ZF, ZP, H, W, z0, z1 } = Y,
      or = L >= 6,
      pw = 3.2 + g,
      ph = 4.6 + 1.1 * g,
      hf = 3.2 * g;
    CEL.socle(b, W, z1 - z0, (z1 + z0) / 2, F, pw + 2);
    const T = CEL.salle(b, {
      X,
      zb: ZB,
      zf: ZF,
      F,
      H,
      pw,
      ph,
      nf: Math.round(2.4 * g),
      or,
      glow: o.glow[0],
      glowl: o.glow[1]
    });
    CEL.portique(b, {
      X,
      zf: ZF,
      zp: ZP,
      F,
      H,
      n: X > 8.5 * g ? 6 : 4,
      or,
      tympan: o.tympan,
      hf,
      r: 0.55 * Math.pow(g, 0.7)
    });
    const yM = F + H + 0.9 + hf * 0.38;
    b.add(K.cyl(1.2 * g, 1.2 * g, 0.3, 16), {
      p: [0, yM, ZP + 0.35],
      r: [PI / 2, 0, 0],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    b.group({ p: [0, yM, ZP + 0.55], s: [g, g, g] }, q => {
      if (o.embleme) o.embleme(q);
      else q.add(K.oct(0.55), { s: [1, 1.4, 0.4], c: o.glow[1], c2: o.glow[0], ch: 'g', jit: 0 });
    });
    if (o.terrasse !== false) CEL.terrasse(b, -X - 0.5, X + 0.5, ZB - 0.5, ZP - 0.5, T, or);
    if (L >= 2) for (const sx of [-1, 1]) CEL.lanterne(b, [sx * (pw / 2 + 1.4), F, z1 - 0.8], or);
    if (L >= 5)
      for (const sx of [-1, 1])
        b.group({ p: [sx * (pw / 2 + 1.6), F + H - 1.4, ZF + 0.25], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 4.2, o.tympan)
        );
    return { T, pw, ph, yM, zc: (ZB + ZF) / 2, or };
  };
  // ---- un bâtiment rond sur son socle rond (Nid, Tour des défis, Phare) : les mesures (R : le rayon du socle, en g)
  const layRond = o => L => {
    L = niv(L);
    const g = gOf(L, o.k),
      F = 1 + 0.8 * g,
      R = o.R * g,
      e = R + 1.6;
    return { L, g, F, R, W: 2 * e, z0: -e, zp: e + nPer(F) * 0.75 };
  };
  const socleR = (b, Y) => CEL.socleRond(b, Y.R, Y.F, 3 + Y.g);
  // un anneau de [x, z, r] (trou : l'angle laissé libre devant, en radians de part et d'autre)
  const anneau = (R, n, r, trou) => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TWO;
      if (trou && Math.abs(((a + PI) % TWO) - PI) < trou) continue;
      L.push([Math.sin(a) * R, Math.cos(a) * R, r]);
    }
    return L;
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LA BIBLIOTHÈQUE-OBSERVATOIRE : la salle aux vitraux violets (le livre d'or au fronton bleu nuit), la tour de l'observatoire sur le toit,
  // sa coupole d'ardoise qui pivote avec la grande lunette (la pièce 'coupole'). 3 la sphère armillaire d'or sur le toit · 4 l'anneau d'étoiles qui tourne
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.biblio = { lay: layHall({ k: 1, x: 8, zb: -7, zf: 2, h: 8 }) };
  MODELS['l6.biblio'] = ctx => {
    const Y = MES.biblio.lay(ctx && ctx.lvl),
      { L, g, X, ZB } = Y,
      b = K.make(7621),
      parts = [];
    const { T, zc, or } = hall(b, Y, {
      glow: [C.VIT, C.VITL],
      tympan: C.NUIT,
      embleme: q => {
        for (const s of [-1, 1])
          q.add(K.box(0.9, 1.1, 0.12), { p: [s * 0.45, 0, 0], r: [0, s * 0.35, 0], c: C.BLANC, c2: C.DORL, jit: 0 });
        q.add(K.box(0.1, 1.2, 0.2), { c: C.DOR, ch: 's', jit: 0 });
      }
    });
    // la tour de l'observatoire, au fond à droite
    const tx = X - 3.2 * g,
      tz = ZB + 3.2 * g,
      Rt = 2.6 * g,
      Ht = T + 7 * g;
    CEL.tour(b, { x: tx, z: tz, R: Rt, y0: T, H: Ht, or, nf: 4, yf: [T + 3.5 * g], bands: [Ht - 0.3] });
    b.add(K.cyl(Rt + 0.6, Rt + 0.6, 0.5, 18), { p: [tx, Ht + 0.25, tz], c: C.MAR, jit: 0 });
    {
      // la coupole (pièce 'coupole', elle pivote) : l'ardoise, la fente bleu nuit, la lunette d'or qui en sort
      const c = K.make(7622),
        y = Ht + 0.5;
      c.group({ p: [tx, 0, tz] }, q => {
        q.add(
          K.lathe(
            [
              [Rt + 0.3, y],
              [Rt + 0.25, y + 0.8 * Rt],
              [Rt * 0.75, y + 1.35 * Rt],
              [0.1, y + 1.6 * Rt]
            ],
            18
          ),
          { c: C.ARD, c2: C.ARDL, jit: 0.02 }
        );
        q.add(K.box(0.9 * g, 1.2 * Rt, 0.5), { p: [0, y + 1.0 * Rt, Rt * 0.78], r: [-0.6, 0, 0], c: C.NUIT, jit: 0 });
        q.add(K.cyl(0.28 * g, 0.42 * g, 2.2 * Rt, 10), {
          p: [0, y + 1.5 * Rt, Rt * 1.1],
          r: [1.0, 0, 0],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
      });
      parts.push({
        name: 'coupole',
        b: c,
        parent: 'body',
        pivot: [tx, y, tz],
        anim: [{ k: 'rot', axis: 'y', amp: 0.6, sp: 0.35 }]
      });
    }
    // niveau 3 : la sphère armillaire d'or sur le toit, devant la tour
    if (L >= 3)
      b.group({ p: [-X * 0.45, T, zc], s: [g, g, g] }, q => {
        q.add(K.cyl(0.9, 1.1, 1.2, 10), { p: [0, 0.6, 0], c: C.MAR, jit: 0 });
        q.add(K.sph(0.45, 10, 8), { p: [0, 2.9, 0], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0 });
        for (let k = 0; k < 3; k++)
          q.add(K.torus(1.5, 0.07, 4, 28), { p: [0, 2.9, 0], r: [k * 0.9, k * 0.6, 0.4], c: C.DOR, ch: 's', jit: 0 });
      });
    // niveau 4 : l'anneau d'étoiles qui tourne autour de la coupole
    if (L >= 4) {
      const p = [tx, Ht + 1.2 * Rt, tz];
      CEL.tourne(parts, 7624, 'etoiles', p, 'y', 0.35, w => {
        const Ra = Rt + 2.2;
        w.add(K.torus(Ra, 0.06 * g, 4, 32), { p, r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
        for (let k = 0; k < 6; k++) {
          const a = (k * TWO) / 6;
          w.add(K.oct(0.35 * g), {
            p: [p[0] + Math.sin(a) * Ra, p[1], p[2] + Math.cos(a) * Ra],
            s: [1, 1.5, 1],
            c: C.VITL,
            ch: 'g',
            jit: 0
          });
        }
      });
    }
    if (or) CEL.cristalFl(parts, 7625, [tx, Ht + 2.2 * Rt + 2 * g, tz], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // L'ÉCOLE DES HÉROS : la salle aux vitraux dorés, le fronton vert et son étoile, le clocher sur le toit (une rotonde, la cloche d'or)
  // 3 les mannequins d'entraînement sous le portique · 4 la cloche se balance (la pièce 'cloche')
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.ecole = { lay: layHall({ k: 1, x: 8, zb: -6, zf: 2, h: 7 }) };
  MODELS['l6.ecole'] = ctx => {
    const Y = MES.ecole.lay(ctx && ctx.lvl),
      { L, g, F, X, ZF, ZP, ZB } = Y,
      b = K.make(7641),
      parts = [];
    const { T, or } = hall(b, Y, {
      glow: [0xffb84a, 0xffe0a0],
      tympan: 0x2f7a4a,
      embleme: q => q.add(K.oct(0.6), { s: [1, 1, 0.35], r: [0, 0, PI / 4], c: C.DORL, c2: C.DOR, ch: 's', jit: 0 })
    });
    // le clocher : un massif carré, la rotonde, la cloche
    const zk = ZB + 3 * g,
      Hk = T + 4 * g,
      cw = 2.4 * g;
    const Tk = CEL.bloc(b, -cw, cw, zk - cw, zk + cw, T, Hk - T, { fen: false, or, frise: 0x2f7a4a });
    const top = CEL.rotonde(b, { x: 0, z: zk, R: 1.6 * g, y0: Tk, h: 3.4 * g, or, n: 6 });
    {
      const yc = Tk + 0.6 + 3.4 * g * 0.72,
        c = K.make(7642);
      c.add(
        K.lathe(
          [
            [0.05, 0.9],
            [0.45, 0.85],
            [0.6, 0.2],
            [0.95, -0.6],
            [0.05, -0.55]
          ],
          14
        ),
        { p: [0, yc, zk], s: [g, g, g], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
      );
      parts.push({
        name: 'cloche',
        b: c,
        parent: 'body',
        pivot: [0, yc + 0.9 * g, zk],
        anim: L >= 4 ? [{ k: 'rot', axis: 'x', amp: 0.35, sp: 1.1 }] : []
      });
    }
    // niveau 3 : trois mannequins d'entraînement sous le portique, à gauche
    if (L >= 3)
      for (let i = 0; i < 3; i++)
        b.group({ p: [-X * 0.75 + i * 2.2, F, (ZF + ZP) / 2], s: [1.2, 1.2, 1.2] }, q => {
          q.add(K.cyl(0.08, 0.1, 1.9, 6), { p: [0, 0.95, 0], c: BOISF, jit: 0 });
          q.add(K.cyl(0.35, 0.3, 0.9, 8), { p: [0, 1.5, 0], c: 0xc8a070, c2: 0xe0c090, jit: 0.04 });
          q.add(K.sph(0.26, 8, 6), { p: [0, 2.2, 0], c: 0xc8a070, jit: 0 });
          q.add(K.box(1.2, 0.12, 0.12), { p: [0, 1.65, 0], c: BOIS, jit: 0 });
        });
    if (or) CEL.cristalFl(parts, 7645, [0, top + 4 * g, zk], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LE COFFRE DU CREW : une petite salle forte (vitraux d'or, fronton de bronze et sa clé), la porte ronde de la chambre forte, le grand coffre
  // sur le toit ; 3 le coffre s'ouvre sur l'or qui brille · 4 la clé d'or qui tourne au-dessus
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.coffre = { lay: layHall({ k: 0.85, x: 6.5, zb: -5, zf: 1.5, h: 6.5 }) };
  MODELS['l6.coffre'] = ctx => {
    const Y = MES.coffre.lay(ctx && ctx.lvl),
      { L, g, F, ZF } = Y,
      b = K.make(7661),
      parts = [];
    const cle = q => {
      q.add(K.torus(0.35, 0.09, 4, 12), { p: [0, 0.45, 0], c: C.DORL, ch: 's', jit: 0 });
      q.add(K.box(0.14, 1.0, 0.1), { p: [0, -0.3, 0], c: C.DORL, ch: 's', jit: 0 });
      q.add(K.box(0.35, 0.12, 0.1), { p: [0.15, -0.65, 0], c: C.DORL, ch: 's', jit: 0 });
    };
    const { T, ph, zc, or } = hall(b, Y, { glow: [C.DOR, C.DORL], tympan: 0x7a5a2a, embleme: cle });
    // la porte ronde de la chambre forte, dans la porte de la salle
    {
      const r = ph * 0.42,
        y = F + r + 0.2;
      b.add(K.cyl(r, r, 0.4, 24), { p: [0, y, ZF + 0.25], r: [PI / 2, 0, 0], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      b.add(K.torus(r * 0.7, 0.09 * g, 4, 24), { p: [0, y, ZF + 0.5], c: 0x8a6a2a, ch: 's', jit: 0 });
      for (let k = 0; k < 6; k++)
        b.add(K.box(0.12 * g, r * 1.3, 0.1), {
          p: [0, y, ZF + 0.52],
          r: [0, 0, (k * PI) / 6],
          c: 0x8a6a2a,
          ch: 's',
          jit: 0
        });
    }
    // le grand coffre sur le toit
    const s = g,
      yc = T;
    b.group({ p: [0, yc, zc], s: [s, s, s] }, q => {
      q.add(K.box(4.2, 2.2, 2.8), { p: [0, 1.1, 0], c: BOISF, c2: BOIS, jit: 0.03 });
      for (const x of [-1.5, 0, 1.5]) q.add(K.box(0.3, 2.3, 2.9), { p: [x, 1.1, 0], c: C.DOR, ch: 's', jit: 0 });
      q.add(K.box(0.7, 0.8, 0.2), { p: [0, 1.6, 1.45], c: C.DORL, ch: 's', jit: 0 });
      if (L >= 3) {
        q.add(K.box(3.8, 0.3, 2.4), { p: [0, 2.15, 0], c: C.DORL, c2: 0xfff0a0, ch: 'g', jit: 0 });
        for (let k = 0; k < 7; k++)
          q.add(K.cyl(0.3, 0.3, 0.08, 10), {
            p: [-1.3 + (k % 4) * 0.85, 2.35 + (k > 3 ? 0.12 : 0), -0.5 + (k > 3 ? 0.7 : 0)],
            r: [0.3, 0, 0.2],
            c: C.DOR,
            ch: 's',
            jit: 0
          });
        q.group({ p: [0, 2.2, -1.4], r: [-1.1, 0, 0] }, w => {
          w.add(K.cyl(1.4, 1.4, 4.2, 12, { open: false }), {
            p: [0, 0, 0.0],
            r: [0, 0, PI / 2],
            s: [1, 1, 1],
            c: BOISF,
            c2: BOIS,
            jit: 0.03
          });
        });
      } else
        q.add(K.cyl(1.4, 1.4, 4.2, 12), {
          p: [0, 2.2, 0],
          r: [0, 0, PI / 2],
          s: [1, 0.55, 1],
          c: BOISF,
          c2: BOIS,
          jit: 0.03
        });
    });
    if (L >= 4) {
      const p = [0, yc + 6 * g, zc];
      CEL.tourne(parts, 7662, 'cle', p, 'y', 0.6, w => w.group({ p, s: [1.6 * g, 1.6 * g, 1.6 * g] }, cle));
    }
    if (or) CEL.cristalFl(parts, 7665, [0, yc + 9.5 * g, zc], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // L'AUBERGE : la salle aux fenêtres chaudes, le fronton lie-de-vin et sa chope d'or, l'enseigne qui se balance au portique (la pièce 'enseigne'),
  // la cheminée et la tonnelle d'or sur le toit ; 3 les tables et les parasols du toit · 4 la girouette qui tourne sur la cheminée
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.auberge = { lay: layHall({ k: 1, x: 8, zb: -7, zf: 2, h: 8 }) };
  MODELS['l6.auberge'] = ctx => {
    const Y = MES.auberge.lay(ctx && ctx.lvl),
      { L, g, F, X, ZB, ZP, H } = Y,
      b = K.make(7681),
      parts = [];
    const chope = q => {
      q.add(K.cyl(0.4, 0.35, 0.9, 10), { c: C.DORL, c2: C.DOR, ch: 's', jit: 0 });
      q.add(K.torus(0.25, 0.07, 4, 10), { p: [0.45, 0, 0], c: C.DORL, ch: 's', jit: 0 });
      q.add(K.cyl(0.42, 0.42, 0.15, 10), { p: [0, 0.5, 0], c: C.BLANC, jit: 0 });
    };
    const { T, zc, or } = hall(b, Y, { glow: [0xffb84a, 0xffe0a0], tympan: 0x7a2a4a, embleme: chope });
    // l'enseigne : une potence d'or au coin du portique, le panneau qui se balance
    {
      const x = X + 0.4,
        y = F + H * 0.7,
        z = ZP + 0.4;
      b.add(K.box(2.6 * g, 0.18, 0.18), { p: [x + 1.3 * g, y, z], c: C.DOR, ch: 's', jit: 0 });
      const e = K.make(7682);
      e.group({ p: [x + 1.9 * g, y - 1.1 * g, z], s: [g, g, g] }, q => {
        q.add(K.box(1.6, 1.2, 0.14), { c: 0x7a2a4a, c2: 0x9a4a6a, jit: 0 });
        q.add(K.box(1.75, 1.35, 0.08), { c: C.DOR, ch: 's', jit: 0 });
        q.group({ p: [0, -0.1, 0.12], s: [0.7, 0.7, 0.7] }, chope);
      });
      parts.push({
        name: 'enseigne',
        b: e,
        parent: 'body',
        pivot: [x + 1.9 * g, y, z],
        anim: [{ k: 'rot', axis: 'z', amp: 0.08, sp: 0.9 }]
      });
    }
    // la cheminée (à gauche au fond) et la tonnelle d'or (au milieu du toit)
    const cx = -X + 2.2 * g,
      cz = ZB + 2.2 * g,
      Tc = CEL.bloc(b, cx - 1.2 * g, cx + 1.2 * g, cz - 1.2 * g, cz + 1.2 * g, T, 5 * g, {
        fen: false,
        or,
        pil: false
      });
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1]
    ])
      b.add(K.box(0.3, 3.4 * g, 0.3), { p: [x * 3 * g, T + 1.7 * g, zc + z * 2.4 * g], c: C.DOR, ch: 's', jit: 0 });
    for (const z of [-1, 0, 1])
      b.add(K.box(6.4 * g, 0.2, 0.25), { p: [0, T + 3.4 * g, zc + z * 2.4 * g], c: C.DORL, ch: 's', jit: 0 });
    if (L >= 3)
      for (const sx of [-1, 1])
        b.group({ p: [sx * 2 * g, T, zc], s: [g, g, g] }, q => {
          q.add(K.cyl(0.8, 0.8, 0.12, 10), { p: [0, 0.9, 0], c: BOIS, jit: 0 });
          q.add(K.cyl(0.1, 0.14, 0.9, 6), { p: [0, 0.45, 0], c: BOISF, jit: 0 });
          q.add(K.cyl(0.05, 0.05, 2.0, 5), { p: [0, 1.8, 0], c: C.MAR, jit: 0 });
          q.add(K.cone(1.3, 0.6, 8), { p: [0, 2.9, 0], c: sx > 0 ? 0xc84a5a : 0xf0d060, c2: C.BLANC, jit: 0 });
        });
    if (L >= 4) {
      const p = [cx, Tc + 1.6 * g, cz];
      b.add(K.cyl(0.05, 0.05, 1.6 * g, 5), { p: [cx, Tc + 0.8 * g, cz], c: C.DOR, ch: 's', jit: 0 });
      CEL.tourne(parts, 7683, 'girouette', p, 'y', 0.5, w => {
        w.add(K.box(1.6 * g, 0.08, 0.08), { p, c: C.DORL, ch: 's', jit: 0 });
        w.add(K.cone(0.25 * g, 0.5 * g, 4), {
          p: [p[0] + 0.9 * g, p[1], p[2]],
          r: [0, 0, -PI / 2],
          c: C.DORL,
          ch: 's',
          jit: 0
        });
        w.add(K.box(0.05, 0.5 * g, 0.5 * g), { p: [p[0] - 0.8 * g, p[1], p[2]], c: C.DORL, ch: 's', jit: 0 });
      });
    }
    if (or) CEL.cristalFl(parts, 7685, [0, T + 7 * g, zc], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // L'ATELIER DE COUTURE : la salle aux vitraux roses, le fronton prune (l'aiguille d'or et son fil), la grande bobine sur le toit (la pièce 'bobine'),
  // le mannequin en robe sous le portique ; 3 les rouleaux de tissu · 4 la bobine tourne
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.couture = { lay: layHall({ k: 0.9, x: 7, zb: -6, zf: 2, h: 7 }) };
  MODELS['l6.couture'] = ctx => {
    const Y = MES.couture.lay(ctx && ctx.lvl),
      { L, g, F, X, ZF, ZP } = Y,
      b = K.make(7701),
      parts = [];
    const { T, zc, or } = hall(b, Y, {
      glow: [0xff7ac0, 0xffc8e8],
      tympan: 0x9a3a7a,
      embleme: q => {
        q.add(K.box(0.08, 1.3, 0.08), { r: [0, 0, 0.5], c: C.DORL, ch: 's', jit: 0 });
        q.add(K.torus(0.4, 0.04, 4, 14), { p: [0.15, 0.1, 0], c: 0xff7ac0, ch: 'g', jit: 0 });
      }
    });
    // le mannequin en robe, à droite sous le portique
    b.group({ p: [X * 0.5, F, (ZF + ZP) / 2], s: [1.3, 1.3, 1.3] }, q => {
      q.add(K.cyl(0.06, 0.06, 0.6, 6), { p: [0, 0.3, 0], c: C.DOR, ch: 's', jit: 0 });
      q.add(K.cone(0.9, 1.6, 12), { p: [0, 1.3, 0], c: 0xc04a8a, c2: 0xe08ab8, jit: 0.02 });
      q.add(K.cyl(0.3, 0.38, 0.6, 10), { p: [0, 2.3, 0], c: 0xc04a8a, jit: 0 });
      q.add(K.sph(0.18, 8, 6), { p: [0, 2.75, 0], c: C.MARB, jit: 0 });
    });
    // la grande bobine du toit : deux joues d'or, le fil
    {
      const p = [0, T + 2.4 * g, zc],
        w = K.make(7702);
      for (const s of [-1, 1])
        w.add(K.cyl(2.2 * g, 2.2 * g, 0.4, 18), {
          p: [s * 2.4 * g, p[1], zc],
          r: [0, 0, PI / 2],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
      w.add(K.cyl(1.5 * g, 1.5 * g, 4.6 * g, 16), { p, r: [0, 0, PI / 2], c: 0xc04a8a, c2: 0xe08ab8, jit: 0.02 });
      parts.push({
        name: 'bobine',
        b: w,
        parent: 'body',
        pivot: p,
        anim: L >= 4 ? [{ k: 'rot', axis: 'x', spin: true, sp: 0.4 }] : []
      });
      for (const s of [-1, 1]) b.add(K.box(0.4, 2.4 * g, 0.6), { p: [s * 3 * g, T + 1.2 * g, zc], c: C.MAR, jit: 0 });
    }
    // niveau 3 : les rouleaux de tissu, à gauche sous le portique
    if (L >= 3)
      [0x4a7ad0, 0xf0c040, 0x4ab08a, 0xe05a5a].forEach((c, i) =>
        b.add(K.cyl(0.35, 0.35, 2.4, 10), {
          p: [-X * 0.5 + (i % 2) * 0.8, F + 0.4 + Math.floor(i / 2) * 0.7, (ZF + ZP) / 2],
          r: [0, 0, PI / 2],
          c,
          jit: 0
        })
      );
    if (or) CEL.cristalFl(parts, 7705, [0, T + 7 * g, zc], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LE THÉÂTRE : une salle d'opéra (vitraux rouges, fronton pourpre, les deux masques d'or), le rideau rouge dans la porte, la grande coupole d'or
  // sur son tambour ; 3 la lyre d'or au sommet · 4 la couronne d'étoiles qui tourne
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.theatre = { lay: layHall({ k: 1.05, x: 9, zb: -8, zf: 2, h: 8.5 }) };
  MODELS['l6.theatre'] = ctx => {
    const Y = MES.theatre.lay(ctx && ctx.lvl),
      { L, g, F, ZF } = Y,
      b = K.make(7721),
      parts = [];
    const { T, pw, ph, zc, or } = hall(b, Y, {
      glow: [0xff5a6a, 0xffc0c8],
      tympan: 0x8a1f35,
      embleme: q => {
        for (const s of [-1, 1]) {
          q.add(K.sph(0.42, 10, 8), {
            p: [s * 0.4, 0, 0],
            s: [1, 1.2, 0.4],
            r: [0, 0, s * 0.25],
            c: s < 0 ? C.DORL : C.BLANC,
            ch: 's',
            jit: 0
          });
        }
      }
    });
    b.add(K.box(pw - 0.2, ph - 0.2, 0.3), { p: [0, F + ph / 2, ZF - 0.3], c: 0x9a1a2a, c2: 0xc03a4a, jit: 0.03 });
    // la coupole d'or sur son tambour aux vitraux
    const Rd = 4.2 * g;
    let top = 0;
    b.group({ p: [0, 0, zc] }, q => {
      q.add(K.cyl(Rd + 0.5, Rd + 0.7, 2.6 * g, 20), { p: [0, T + 1.3 * g, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
      for (let k = 0; k < 8; k++) {
        const a = (k * TWO) / 8;
        q.add(K.box(0.7, 1.4 * g, 0.2), {
          p: [Math.sin(a) * (Rd + 0.68), T + 1.3 * g, Math.cos(a) * (Rd + 0.68)],
          r: [0, a, 0],
          c: 0xff5a6a,
          c2: 0xffc0c8,
          ch: 'g',
          jit: 0
        });
      }
      top = CEL.dome(q, T + 2.6 * g, Rd, true, false);
    });
    if (L >= 3)
      b.group({ p: [0, top + 0.2, zc], s: [g, g, g] }, q => {
        q.add(K.torus(0.9, 0.1, 4, 16, PI), { p: [0, 1.2, 0], r: [0, 0, PI], c: C.DORL, ch: 's', jit: 0 });
        for (const s of [-1, 1]) q.add(K.box(0.14, 1.6, 0.14), { p: [s * 0.85, 1.2, 0], c: C.DORL, ch: 's', jit: 0 });
        q.add(K.box(1.9, 0.14, 0.14), { p: [0, 2.0, 0], c: C.DORL, ch: 's', jit: 0 });
        for (let k = -1; k <= 1; k++) q.add(K.box(0.03, 1.4, 0.03), { p: [k * 0.3, 1.3, 0], c: C.BLANC, jit: 0 });
      });
    if (L >= 4) {
      const p = [0, top - 1.2 * g, zc];
      CEL.tourne(parts, 7722, 'couronne', p, 'y', 0.3, w => {
        const Ra = 2.6 * g;
        w.add(K.torus(Ra, 0.06 * g, 4, 32), { p, r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
        for (let k = 0; k < 8; k++) {
          const a = (k * TWO) / 8;
          w.add(K.oct(0.3 * g), {
            p: [p[0] + Math.sin(a) * Ra, p[1], p[2] + Math.cos(a) * Ra],
            s: [1, 1.5, 1],
            c: 0xffc0c8,
            ch: 'g',
            jit: 0
          });
        }
      });
    }
    if (or) CEL.cristalFl(parts, 7725, [0, top + 5 * g, zc], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LE GRAND MARCHÉ : une halle de marbre à colonnes sur un socle bas (on entre dedans), le toit-terrasse et sa rotonde au dôme d'or ;
  // dedans les étals aux auvents de couleur autour de la fontaine. 3 le jet de la fontaine · 4 l'anneau d'or qui tourne au-dessus du dôme
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.marche = {
    lay: L => {
      L = niv(L);
      const g = gOf(L, 1),
        X = 10 * g,
        Z = 7 * g,
        F = 0.3;
      return { L, g, F, X, Z, H: 7 * g, W: 2 * X + 4, z0: -Z - 2, zp: Z + 4, nx: L >= 4 ? 7 : 6, nz: 4 };
    },
    obs: Y => {
      const L = [],
        { X, Z, nx, nz, g } = Y;
      for (let i = 0; i < nx; i++) {
        const x = -X + (2 * X * i) / (nx - 1);
        for (const z of [-Z, Z]) if (!(z > 0 && Math.abs(x) < 2 * g)) L.push([x, z, 0.8 * g]);
      }
      for (let i = 1; i < nz - 1; i++) for (const x of [-X, X]) L.push([x, -Z + (2 * Z * i) / (nz - 1), 0.8 * g]);
      L.push([0, 0, 2.4 * g]);
      for (const [x, z] of l6Etals(Y)) L.push([x, z, 1.4 * g]);
      if (Y.L >= 2) for (const s of [-1, 1]) L.push([s * 2.6 * g, Z + 1.4, 0.6]); // (20/12) les lanternes de l'entrée
      return L;
    }
  };
  const l6Etals = Y => {
    const { X, Z } = Y,
      L = [];
    for (const s of [-1, 1]) for (const z of [-Z * 0.55, 0, Z * 0.45]) L.push([s * X * 0.72, z]);
    return L;
  };
  MODELS['l6.marche'] = ctx => {
    const Y = MES.marche.lay(ctx && ctx.lvl),
      { L, g, F, X, Z, H, nx, nz } = Y,
      or = L >= 6,
      b = K.make(7741),
      parts = [],
      r = 0.55 * Math.pow(g, 0.7);
    b.add(K.box(2 * X + 4, F, 2 * Z + 4), { p: [0, F / 2, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
    b.add(K.box(2 * X + 4.1, 0.1, 2 * Z + 4.1), { p: [0, F - 0.04, 0], c: C.DOR, ch: 's', jit: 0 });
    b.add(K.box(2 * X + 2, 0.06, 2 * Z + 2), { p: [0, F + 0.02, 0], c: C.MARB, c2: C.MAR, jit: 0.02 });
    // les colonnes du tour (l'entrée au milieu de la façade reste libre)
    for (let i = 0; i < nx; i++) {
      const x = -X + (2 * X * i) / (nx - 1);
      for (const z of [-Z, Z]) if (!(z > 0 && Math.abs(x) < 2 * g)) CEL.colonne(b, [x, F, z], H, r, or); // (20/12) la colonne du milieu (niveau 4+) bouchait l'entrée
    }
    for (let i = 1; i < nz - 1; i++)
      for (const x of [-X, X]) CEL.colonne(b, [x, F, -Z + (2 * Z * i) / (nz - 1)], H, r, or);
    // l'entablement, la frise bleu nuit, le toit-terrasse
    const yE = F + H;
    b.add(K.box(2 * X + 1.6, 1.1, 2 * Z + 1.6), { p: [0, yE + 0.55, 0], c: C.MAR, jit: 0.02 });
    b.add(K.box(2 * X + 1.7, 0.5, 2 * Z + 1.7), { p: [0, yE + 0.6, 0], c: C.NUIT, c2: C.NUITL, jit: 0 });
    b.add(K.box(2 * X + 1.75, 0.14, 2 * Z + 1.75), { p: [0, yE + 0.3, 0], c: C.DOR, ch: 's', jit: 0 });
    const T = yE + 1.1;
    CEL.terrasse(b, -X - 0.8, X + 0.8, -Z - 0.8, Z + 0.8, T, or);
    const top = CEL.rotonde(b, { x: 0, z: 0, R: 3.2 * g, y0: T, h: 4 * g, or, n: 8 });
    // la fontaine au milieu
    b.group({ p: [0, F, 0], s: [g, g, g] }, q => {
      q.add(K.cyl(2.2, 2.4, 0.7, 18), { p: [0, 0.35, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
      q.add(K.cyl(1.95, 1.95, 0.08, 18), { p: [0, 0.68, 0], c: EAU, c2: EAU2, ch: 's', jit: 0 });
      q.add(K.cyl(0.25, 0.35, 1.6, 8), { p: [0, 1.4, 0], c: C.MAR, jit: 0 });
      q.add(
        K.lathe(
          [
            [0.02, 2.1],
            [0.8, 2.15],
            [1.1, 2.5],
            [0.95, 2.6],
            [0.02, 2.4]
          ],
          14
        ),
        { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
      );
      if (L >= 3) q.add(K.cone(0.3, 1.5, 8), { p: [0, 3.3, 0], c: EAU2, c2: EAU, ch: 'g', jit: 0 });
    });
    // les étals : le comptoir, l'auvent de couleur, les marchandises
    const cols = [0xe05a5a, 0xf0c040, 0x4a9ad0, 0x5ab07a, 0xc06ad0, 0xf08a40];
    l6Etals(Y).forEach(([x, z], i) =>
      b.group({ p: [x, F, z], r: [0, x > 0 ? -PI / 2 : PI / 2, 0], s: [g, g, g] }, q => {
        q.add(K.box(2.6, 1.0, 1.0), { p: [0, 0.5, 0], c: BOIS, c2: 0x8a6a48, jit: 0.03 });
        for (const s of [-1, 1]) q.add(K.box(0.12, 2.4, 0.12), { p: [s * 1.25, 1.2, -0.45], c: BOISF, jit: 0 });
        q.add(K.box(2.9, 0.1, 1.6), { p: [0, 2.45, 0.2], r: [0.3, 0, 0], c: cols[i % 6], c2: C.BLANC, jit: 0 });
        for (let k = 0; k < 4; k++)
          q.add(K.sph(0.2, 6, 5), { p: [-0.9 + k * 0.6, 1.15, 0.1], c: cols[(i + k + 1) % 6], jit: 0 });
      })
    );
    if (L >= 2)
      for (const s of [-1, 1]) {
        CEL.lanterne(b, [s * 2.6 * g, F, Z + 1.4], or);
        b.group({ p: [s * (X - (X / (nx - 1)) * 0.5), yE - 0.2, Z + 0.4], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 3.6, 0x2a3a7a)
        );
      }
    if (L >= 4) {
      const p = [0, top + 1.2 * g, 0];
      CEL.tourne(parts, 7742, 'anneau', p, 'y', 0.4, w => {
        w.add(K.torus(2.4 * g, 0.07 * g, 4, 32), { p, r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
        for (let k = 0; k < 6; k++) {
          const a = (k * TWO) / 6;
          w.add(K.cyl(0.35 * g, 0.35 * g, 0.1, 10), {
            p: [Math.sin(a) * 2.4 * g, p[1], Math.cos(a) * 2.4 * g],
            r: [PI / 2, a, 0],
            c: C.DORL,
            ch: 's',
            jit: 0
          });
        }
      });
    }
    if (L >= 5)
      for (const s of [-1, 1])
        b.group({ p: [s * X * 0.4, yE - 0.2, Z + 0.4], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 3.2, 0xb03a3a)
        );
    if (or) CEL.cristalFl(parts, 7745, [0, top + 4.5 * g, 0], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // L'ARÈNE et LE COLISÉE : un anneau d'arcades de marbre (une ou deux rangées, l'attique et sa frise), les gradins dedans, le sable ; devant,
  // la grande porte au fronton (on entre). Arène : 3 les poteaux d'entraînement · 4 la couronne d'or qui tourne au-dessus de la porte.
  // Colisée : plus grand, deux rangées (trois au niveau 4) ; ctx.masque : le masque du gardien des nuages au milieu (lot C)
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  const layAnneau = (k, Rg) => L => {
    L = niv(L);
    const g = gOf(L, k),
      R = Rg * g;
    return { L, g, R, F: 0.3, W: 2 * R + 4, z0: -R - 2, zp: R + 5 };
  };
  // les gradins : 42 tronçons, le passage de la porte = 4 tronçons (± 2π/21 ≈ la porte des arcades, trou 0,3)
  const GR_N = 42,
    GR_TROU = (2 * TWO) / GR_N; // le bord du passage (0,299)
  // (20/12) le mur d'arcades, la bande des gradins (ronds de 2 m, sauf dans le passage), les pylônes et les lanternes de la porte
  const obsAnneau = Y => {
    const { R, L } = Y,
      O = anneau(R - 0.6, Math.round((TWO * Y.R) / 3.4), 2.2, 0.32),
      rc = R - 2.05,
      d0 = GR_TROU + 1 / rc, // le premier rond avance d'un mètre dans le passage : le coin des marches reste couvert
      n = Math.ceil(((TWO - 2 * d0) * rc) / 1.9);
    for (let i = 0; i <= n; i++) {
      const a = d0 + ((TWO - 2 * d0) * i) / n;
      O.push([Math.sin(a) * rc, Math.cos(a) * rc, 2]);
    }
    const wg = 2 * R * Math.sin(0.3) + 1,
      zg = R + 0.4;
    for (const s of [-1, 1]) {
      O.push([s * (wg / 2 + 0.6), zg, 1.6]);
      if (L >= 2) O.push([s * (wg / 2 + 2.6), zg + 2.2, 0.6]);
    }
    return O;
  };
  MES.arene = {
    lay: layAnneau(1, 11),
    obs: Y =>
      obsAnneau(Y).concat(
        Y.L >= 3
          ? [
              [-3 * Y.g, -Y.g, 0.6],
              [3 * Y.g, -Y.g, 0.6]
            ]
          : []
      ) // les poteaux d'entraînement
  };
  MES.colisee = { lay: layAnneau(1, 15), obs: obsAnneau };
  const amphi = (b, parts, Y, o) => {
    const { L, g, R, F } = Y,
      or = L >= 6,
      n = Math.round((TWO * R) / 4.2),
      hT = 4.6 * g, // la hauteur d'une rangée d'arcades
      nt = o.tiers + (o.plus && L >= 4 ? 1 : 0),
      trou = 0.3;
    // le sol de sable, le liseré de marbre, les gradins (trois marches tout autour, en dedans du mur)
    b.add(K.cyl(R + 1.2, R + 1.4, F, 32), { p: [0, F / 2, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
    b.add(K.cyl(R - 3.6, R - 3.6, 0.08, 32), { p: [0, F + 0.04, 0], c: SABLE, c2: SABLE2, jit: 0.03 });
    b.add(K.torus(R - 3.6, 0.12, 4, 48), { p: [0, F + 0.06, 0], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
    // (20/12) en 42 tronçons, coupés devant la grande porte (on entrait dans un mur de marches) ; obsAnneau les couvre
    for (let s = 0; s < 3; s++) {
      const r0 = R - 3.6 + s * 1.1,
        r1 = R - 0.4,
        h = 0.9 * (s + 1);
      for (let i = 0; i < GR_N; i++) {
        const a = ((i + 0.5) / GR_N) * TWO;
        if (Math.abs(((a + PI) % TWO) - PI) < GR_TROU) continue;
        b.add(K.box(2 * r1 * Math.tan(PI / GR_N) + 0.02, h, r1 - r0), {
          p: [(Math.sin(a) * (r0 + r1)) / 2, F + h / 2, (Math.cos(a) * (r0 + r1)) / 2],
          r: [0, a, 0],
          c: s % 2 ? C.MARD : C.MAR,
          jit: 0.02
        });
      }
    }
    // les arcades : piliers, arcs, une corniche dorée par rangée
    for (let t = 0; t < nt; t++) {
      const y0 = F + t * hT;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TWO;
        if (Math.abs(((a + PI) % TWO) - PI) < trou) continue;
        b.add(K.box(1.3, hT, 1.4), {
          p: [Math.sin(a) * R, y0 + hT / 2, Math.cos(a) * R],
          r: [0, a, 0],
          c: C.MAR,
          c2: C.BLANC,
          jit: 0.02
        });
        const a2 = a + PI / n;
        if (Math.abs(((a2 + PI) % TWO) - PI) < trou) continue;
        b.group({ p: [Math.sin(a2) * R, y0, Math.cos(a2) * R], r: [0, a2, 0] }, q => {
          const w = (TWO * R) / n - 1.3;
          q.add(K.box(w + 0.2, 0.9, 1.2), { p: [0, hT - 0.45, 0], c: C.MAR, jit: 0 });
          q.add(K.torus(w / 2, 0.32, 4, 10, PI), { p: [0, hT - 0.9 - w / 2, 0], s: [1, 1, 3], c: C.MARD, jit: 0 });
        });
      }
      b.add(K.cyl(R + 0.9, R + 0.9, 0.35, 40, { open: true }), { p: [0, y0 + hT, 0], c: C.DOR, ch: 's', jit: 0 });
    }
    // l'attique : un muret plein et sa frise bleu nuit (ouvert devant)
    const yA = F + nt * hT;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TWO + PI / n;
      if (Math.abs(((a + PI) % TWO) - PI) < trou) continue;
      b.add(K.box((TWO * R) / n + 0.1, 1.6, 1.2), {
        p: [Math.sin(a) * R, yA + 0.8, Math.cos(a) * R],
        r: [0, a, 0],
        c: C.MAR,
        jit: 0
      });
      b.add(K.box((TWO * R) / n + 0.1, 0.6, 1.25), {
        p: [Math.sin(a) * R, yA + 0.9, Math.cos(a) * R],
        r: [0, a, 0],
        c: C.NUIT,
        jit: 0
      });
    }
    // la grande porte : deux pylônes, l'arche, le fronton coloré
    const zg = R + 0.4,
      wg = 2 * R * Math.sin(trou) + 1,
      hg = yA + 1.6;
    for (const s of [-1, 1])
      b.add(K.box(2.4, hg + 1.2, 2.4), {
        p: [s * (wg / 2 + 0.6), (hg + 1.2) / 2, zg],
        c: C.MAR,
        c2: C.MARD,
        jit: 0.02
      });
    b.add(K.box(wg + 4.2, 1.4, 2.6), { p: [0, hg + 0.5, zg], c: C.MAR, jit: 0 });
    b.add(K.box(wg + 4.3, 0.2, 2.7), { p: [0, hg - 0.2, zg], c: C.DOR, ch: 's', jit: 0 });
    CEL.plat(
      b,
      [
        [-wg / 2 - 2.4, hg + 1.2],
        [wg / 2 + 2.4, hg + 1.2],
        [0, hg + 1.2 + 2.6 * g]
      ],
      zg - 0.8,
      1.6,
      { c: o.tympan, c2: K.mix(o.tympan, 0xffffff, 0.2), jit: 0 }
    );
    b.add(K.cyl(0.9 * g, 0.9 * g, 0.3, 14), {
      p: [0, hg + 2.1 * g, zg + 0.9],
      r: [PI / 2, 0, 0],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    if (L >= 2)
      for (const s of [-1, 1]) {
        CEL.lanterne(b, [s * (wg / 2 + 2.6), F, zg + 2.2], or);
        b.group({ p: [s * (wg / 2 + 0.6), hg - 0.5, zg + 1.25], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 3.8, o.tympan)
        );
      }
    if (L >= 4 && o.couronne) {
      const p = [0, hg + 3.4 * g + 1.2, zg];
      CEL.tourne(parts, o.seed + 2, 'couronne', p, 'y', 0.45, w => {
        w.add(K.torus(1.3 * g, 0.12 * g, 4, 24), { p, r: [PI / 2, 0, 0], c: C.DORL, ch: 's', jit: 0 });
        for (let k = 0; k < 6; k++) {
          const a = (k * TWO) / 6;
          w.add(K.cone(0.22 * g, 0.7 * g, 4), {
            p: [Math.sin(a) * 1.3 * g, p[1] + 0.4 * g, p[2] + Math.cos(a) * 1.3 * g],
            c: C.DORL,
            ch: 's',
            jit: 0
          });
        }
      });
    }
    if (L >= 5)
      for (let k = 0; k < 6; k++) {
        const a = PI / 2 + (k * PI) / 5 + PI / 2;
        b.group({ p: [Math.sin(a) * (R + 0.7), yA + 1.5, Math.cos(a) * (R + 0.7)], r: [0, a, 0], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 3.4, o.tympan)
        );
      }
    if (or) CEL.cristalFl(parts, o.seed + 5, [0, yA + 9 * g, 0], g);
    return { yA, hg };
  };
  MODELS['l6.arene'] = ctx => {
    const Y = MES.arene.lay(ctx && ctx.lvl),
      { L, g, F } = Y,
      b = K.make(7761),
      parts = [];
    amphi(b, parts, Y, { tiers: 1, tympan: 0xb03a2a, couronne: true, seed: 7761 });
    if (L >= 3)
      for (const s of [-1, 1])
        b.group({ p: [s * 3 * g, F, -1 * g], s: [1.3, 1.3, 1.3] }, q => {
          q.add(K.cyl(0.18, 0.22, 2.4, 8), { p: [0, 1.2, 0], c: BOIS, jit: 0 });
          q.add(K.box(1.4, 0.16, 0.16), { p: [0, 1.7, 0], c: BOISF, jit: 0 });
          q.add(K.cyl(0.3, 0.3, 0.1, 10), { p: [0.7, 1.7, 0.1], r: [PI / 2, 0, 0], c: 0xb03a2a, c2: C.DOR, jit: 0 });
        });
    return fin(b, parts);
  };
  MODELS['l6.colisee'] = ctx => {
    const Y = MES.colisee.lay(ctx && ctx.lvl),
      b = K.make(7781),
      parts = [];
    amphi(b, parts, Y, { tiers: 2, plus: true, tympan: 0x6a2a8a, couronne: true, seed: 7781 });
    if (ctx && ctx.masque) {
      // le masque de pierre fendu du gardien des nuages, sur un socle au milieu
      b.add(K.cyl(1.4, 1.6, 1.4, 10), { p: [0, 1.0, 0], c: C.MAR, c2: C.MARD });
      b.add(K.sph(1.6, 12, 9), { p: [0, 3.4, 0], s: [1, 1.25, 0.55], c: 0x8a9099, c2: 0xa9aeb5, ch: 's', jit: 0.03 });
      for (const x of [-0.6, 0.6]) b.add(K.sph(0.28, 8, 6), { p: [x, 3.8, 0.82], c: 0xffd23a, ch: 'g', jit: 0 });
      b.add(K.box(0.12, 2.6, 0.3), { p: [0.3, 3.4, 0.9], r: [0, 0, 0.3], c: 0x2a2e36, ch: 's', jit: 0 });
      b.add(K.torus(2.4, 0.16, 6, 24), { p: [0, 3.5, -0.4], c: C.DOR, ch: 's' });
    }
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LE NID DE DRAGONS : sur le socle rond, la tour de marbre crénelée qui porte le grand nid d'or tressé et ses œufs (ctx.oeufs, ctx.cs : leurs éléments) ;
  // 3 les deux arches de perchoir · 4 l'anneau de plumes qui tourne au-dessus du nid
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.nid = { lay: layRond({ k: 1, R: 7 }) };
  MODELS['l6.nid'] = ctx => {
    const Y = MES.nid.lay(ctx && ctx.lvl),
      { L, g, F, R } = Y,
      or = L >= 6,
      b = K.make(7801),
      parts = [],
      n = Math.max(0, Math.min(6, (ctx && ctx.oeufs) | 0)),
      cs = (ctx && ctx.cs) || [],
      Rt = 4.4 * g,
      Ht = F + 7 * g;
    socleR(b, Y);
    const top = CEL.tour(b, {
      x: 0,
      z: 0,
      R: Rt,
      y0: F,
      H: Ht,
      or,
      nf: 4,
      yf: [F + 3.6 * g],
      bands: [F + 1.6 * g, Ht - 0.3],
      toit: 'creneaux'
    });
    // le nid : une couronne tressée d'or et de bois, le creux, les œufs
    b.add(
      K.lathe(
        [
          [Rt * 0.3, top - 0.6],
          [Rt * 0.95, top - 0.2],
          [Rt * 1.05, top + 0.9 * g],
          [Rt * 0.8, top + 1.3 * g],
          [Rt * 0.6, top + 0.5],
          [0.1, top + 0.3]
        ],
        20
      ),
      {
        c: 0x8a6a3a,
        c2: C.DOR,
        ch: 's',
        jit: 0.05
      }
    );
    for (let k = 0; k < 10; k++) {
      const a = (k * TWO) / 10;
      b.add(K.cyl(0.12 * g, 0.12 * g, 2.2 * g, 5), {
        p: [Math.sin(a) * Rt * 0.92, top + 0.7 * g, Math.cos(a) * Rt * 0.92],
        r: [0.5, a, 0.4],
        c: 0x6a4a2a,
        jit: 0
      });
    }
    for (let i = 0; i < n; i++) {
      const a = (i / Math.max(1, n)) * TWO,
        cc = (window.L6_ELC && L6_ELC[cs[i]]) || [0xf3ecdc, 0xffffff],
        d = n > 1 ? Rt * 0.35 : 0;
      b.add(K.sph(0.7 * g, 10, 8), {
        p: [Math.sin(a) * d, top + 0.9 + 0.3 * g, Math.cos(a) * d],
        s: [1, 1.3, 1],
        c: cc[0],
        c2: cc[1],
        ch: 's',
        jit: 0
      });
    }
    if (L >= 2)
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4 + PI / 4;
        CEL.lanterne(b, [Math.sin(a) * (R - 0.6), F, Math.cos(a) * (R - 0.6)], or);
      }
    if (L >= 3)
      for (const s of [-1, 1])
        b.group({ p: [s * (Rt + 1.6), F, 0], r: [0, PI / 2, 0], s: [g, g, g] }, q => {
          for (const x of [-1.4, 1.4]) q.add(K.box(0.6, 5.5, 0.6), { p: [x, 2.75, 0], c: C.MAR, jit: 0 });
          q.add(K.torus(1.4, 0.3, 6, 16, PI), { p: [0, 5.5, 0], c: C.MAR, c2: C.MARD, jit: 0 });
          q.add(K.box(0.35, 0.35, 1.6), { p: [0, 6.9, 0], c: C.DOR, ch: 's', jit: 0 });
        });
    if (L >= 4) {
      const p = [0, top + 3.2 * g, 0];
      CEL.tourne(parts, 7802, 'plumes', p, 'y', 0.5, w => {
        for (let k = 0; k < 8; k++) {
          const a = (k * TWO) / 8;
          w.add(K.cone(0.25 * g, 1.2 * g, 4), {
            p: [Math.sin(a) * Rt * 0.8, p[1], Math.cos(a) * Rt * 0.8],
            r: [0, a, 1.2],
            c: C.VIT,
            c2: C.VITL,
            ch: 'g',
            jit: 0
          });
        }
      });
    }
    if (L >= 5)
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4;
        b.group({ p: [Math.sin(a) * (Rt + 0.1), Ht - 0.8, Math.cos(a) * (Rt + 0.1)], r: [0, a, 0], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 3.8, 0x8a2a2a)
        );
      }
    if (or) CEL.cristalFl(parts, 7805, [0, top + 7 * g, 0], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LA TOUR DES DÉFIS : six étages de marbre qui rétrécissent, chacun sur son balcon doré ; le bandeau d'un étage réussi cette semaine luit (ctx.n) ;
  // le coffre d'or au sommet. 3 les braseros des balcons · 4 l'anneau qui tourne autour du sommet
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.tourdefis = { lay: layRond({ k: 1, R: 6 }) };
  MODELS['l6.tourdefis'] = ctx => {
    const Y = MES.tourdefis.lay(ctx && ctx.lvl),
      { L, g, F, R } = Y,
      or = L >= 6,
      b = K.make(7821),
      parts = [],
      n = Math.max(0, Math.min(6, (ctx && ctx.n) | 0)),
      hE = 3.6 * g;
    socleR(b, Y);
    let y = F,
      Re = 4.4 * g;
    for (let e = 0; e < 6; e++) {
      CEL.tour(b, { x: 0, z: 0, R: Re, y0: y, H: y + hE, or, nf: e < 3 ? 6 : 4, yf: [y + hE * 0.32], bands: [] });
      b.add(K.cyl(Re + 0.9, Re + 0.6, 0.4, 20), { p: [0, y + hE + 0.2, 0], c: C.MAR, jit: 0 });
      b.add(K.cyl(Re + 0.95, Re + 0.95, 0.3, 20, { open: true }), {
        p: [0, y + hE - 0.25, 0],
        c: e < n ? C.VIT : C.DOR,
        c2: e < n ? C.VITL : C.DORL,
        ch: e < n ? 'g' : 's',
        jit: 0
      });
      if (L >= 3 && e % 2 === 1)
        for (let k = 0; k < 2; k++) {
          const a = k * PI + e;
          b.add(K.cyl(0.4, 0.25, 0.4, 8), {
            p: [Math.sin(a) * (Re + 0.5), y + hE + 0.6, Math.cos(a) * (Re + 0.5)],
            c: C.DOR,
            ch: 's',
            jit: 0
          });
          b.add(K.cone(0.3, 0.9, 6), {
            p: [Math.sin(a) * (Re + 0.5), y + hE + 1.2, Math.cos(a) * (Re + 0.5)],
            c: C.VIT,
            c2: C.VITL,
            ch: 'g',
            jit: 0
          });
        }
      y += hE + 0.4;
      Re *= 0.86;
    }
    // le coffre d'or au sommet
    b.group({ p: [0, y, 0], s: [g, g, g] }, q => {
      q.add(K.box(2.2, 1.2, 1.5), { p: [0, 0.6, 0], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      q.add(K.cyl(0.75, 0.75, 2.2, 10), {
        p: [0, 1.2, 0],
        r: [0, 0, PI / 2],
        s: [1, 0.6, 1],
        c: C.DORL,
        ch: 's',
        jit: 0
      });
      q.add(K.oct(0.25), { p: [0, 0.8, 0.8], c: C.VIT, ch: 'g', jit: 0 });
    });
    if (L >= 2)
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4 + PI / 4;
        CEL.lanterne(b, [Math.sin(a) * (R - 0.6), F, Math.cos(a) * (R - 0.6)], or);
      }
    if (L >= 4) {
      const p = [0, y + 2.4 * g, 0];
      CEL.tourne(parts, 7822, 'anneau', p, 'y', 0.5, w => {
        w.add(K.torus(2 * g, 0.08 * g, 4, 28), { p, r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
        for (let k = 0; k < 6; k++) {
          const a = (k * TWO) / 6;
          w.add(K.oct(0.3 * g), { p: [Math.sin(a) * 2 * g, p[1], Math.cos(a) * 2 * g], c: C.VITL, ch: 'g', jit: 0 });
        }
      });
    }
    if (L >= 5)
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4;
        b.group(
          {
            p: [Math.sin(a) * (4.4 * g + 0.1), F + hE - 0.6, Math.cos(a) * (4.4 * g + 0.1)],
            r: [0, a, 0],
            s: [g, g, 1]
          },
          q => CEL.banniere(q, [0, 0, 0], 0, 3, 0x2a3a7a)
        );
      }
    if (or) CEL.cristalFl(parts, 7825, [0, y + 6 * g, 0], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LE PHARE : sur le socle rond, la haute tour de marbre aux bandeaux d'or, la galerie à balustrade, la chambre de verre et son dôme d'or ;
  // la pièce 'feu' (le grand faisceau qui tourne) n'est allumée que la nuit (lobby/batis-monde.js). 3 le toit d'ardoise bleue · 4 l'anneau qui tourne
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.phare = { lay: layRond({ k: 1, R: 5 }) };
  MODELS['l6.phare'] = ctx => {
    const Y = MES.phare.lay(ctx && ctx.lvl),
      { L, g, F, R } = Y,
      or = L >= 6,
      b = K.make(7841),
      parts = [],
      Rt = 3 * g,
      Ht = F + 16 * g;
    socleR(b, Y);
    CEL.tour(b, {
      x: 0,
      z: 0,
      R: Rt,
      y0: F,
      H: Ht,
      or,
      nf: 3,
      yf: [F + 5 * g, F + 10 * g],
      bands: [F + 2.5 * g, F + 7.5 * g, F + 12.5 * g, Ht - 0.3]
    });
    // la galerie
    b.add(K.cyl(Rt + 1.4, Rt, 1.2, 20), { p: [0, Ht + 0.1, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
    b.add(K.cyl(Rt + 1.5, Rt + 1.5, 0.3, 20), { p: [0, Ht + 0.8, 0], c: C.MARD, jit: 0 });
    {
      const nb = Math.round((TWO * (Rt + 1.3)) / 0.9);
      for (let k = 0; k < nb; k++) {
        const a = (k * TWO) / nb;
        b.add(K.box(0.18, 1.0, 0.18), {
          p: [Math.sin(a) * (Rt + 1.3), Ht + 1.45, Math.cos(a) * (Rt + 1.3)],
          c: C.MAR,
          jit: 0
        });
      }
      b.add(K.torus(Rt + 1.3, 0.1, 4, 32), {
        p: [0, Ht + 2.0, 0],
        r: [PI / 2, 0, 0],
        c: or ? C.DORL : C.DOR,
        ch: 's',
        jit: 0
      });
    }
    // la chambre de verre, le dôme
    const Rv = Rt * 0.72,
      yv = Ht + 0.95,
      hv = 3.4 * g;
    b.add(K.cyl(Rv, Rv, hv, 12), { p: [0, yv + hv / 2, 0], c: 0xfff0b0, c2: 0xfffadc, ch: 'g', jit: 0 });
    for (let k = 0; k < 6; k++) {
      const a = (k * TWO) / 6;
      b.add(K.box(0.2, hv, 0.2), {
        p: [Math.sin(a) * (Rv + 0.05), yv + hv / 2, Math.cos(a) * (Rv + 0.05)],
        c: C.DOR,
        ch: 's',
        jit: 0
      });
    }
    let top = yv + hv;
    if (L >= 3) {
      b.add(K.cyl(Rv + 0.4, Rv + 0.4, 0.4, 14), { p: [0, top + 0.2, 0], c: C.MAR, jit: 0 });
      b.add(K.cone(Rv + 0.6, Rv * 1.8, 14), { p: [0, top + 0.4 + Rv * 0.9, 0], c: C.ARD, c2: C.ARDL, jit: 0.02 });
      top += 0.4 + Rv * 1.8;
    } else b.group({ p: [0, 0, 0] }, q => (top = CEL.dome(q, top, Rv + 0.3, true, false)));
    b.add(K.cone(0.25, 1.4, 6), { p: [0, top + 0.6, 0], c: C.DOR, ch: 's', jit: 0 });
    // le faisceau qui tourne (la nuit)
    {
      const f = K.make(7842),
        yf = yv + hv / 2;
      for (const s of [-1, 1])
        f.add(K.cone(1.4 * g, 14 * g, 10), {
          p: [s * 7.4 * g, yf, 0],
          r: [0, 0, (s * PI) / 2],
          c: 0xfff2b0,
          c2: 0xfffadc,
          ch: 'g',
          jit: 0
        });
      f.add(K.sph(Rv * 0.6, 10, 8), { p: [0, yf, 0], c: 0xfff2b0, ch: 'g', jit: 0 });
      parts.push({
        name: 'feu',
        b: f,
        parent: 'body',
        pivot: [0, yf, 0],
        anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.8 }]
      });
    }
    if (L >= 2)
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4 + PI / 4;
        CEL.lanterne(b, [Math.sin(a) * (R - 0.6), F, Math.cos(a) * (R - 0.6)], or);
      }
    if (L >= 4) {
      const p = [0, Ht - 3 * g, 0];
      CEL.tourne(parts, 7843, 'anneau', p, 'y', -0.4, w => {
        w.add(K.torus(Rt + 2.2, 0.07 * g, 4, 32), { p, r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
        for (let k = 0; k < 6; k++) {
          const a = (k * TWO) / 6;
          w.add(K.oct(0.32 * g), {
            p: [Math.sin(a) * (Rt + 2.2), p[1], Math.cos(a) * (Rt + 2.2)],
            s: [1, 1.5, 1],
            c: C.VIT,
            c2: C.VITL,
            ch: 'g',
            jit: 0
          });
        }
      });
    }
    if (L >= 5)
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4;
        b.group({ p: [Math.sin(a) * (Rt + 0.1), Ht - 0.8, Math.cos(a) * (Rt + 0.1)], r: [0, a, 0], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 3.6, 0x2a3a7a)
        );
      }
    if (or) CEL.cristalFl(parts, 7845, [0, top + 4 * g, 0], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LE JARDIN DU SOUVENIR : un dallage rond à peine surélevé (on entre), sa balustrade de marbre ouverte aux quatre allées, les haies en couronne,
  // l'arbre d'or au milieu ; ctx.n socles portent chacun le souvenir d'un chapitre (une pierre qui luit). 3 les cyprès · 4 l'anneau de pétales qui tourne
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MES.jardin = {
    lay: L => {
      L = niv(L);
      const g = gOf(L, 1),
        R = 10 * g;
      return { L, g, R, F: 0.25, W: 2 * R + 3, z0: -R - 1.5, zp: R + 1.5 };
    },
    obs: Y => {
      const { R, g } = Y,
        L = [[0, 0, 1.6 * g]];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TWO + PI / 5;
        L.push([Math.sin(a) * 4.6 * g, Math.cos(a) * 4.6 * g, 0.9]);
      }
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TWO + PI / 16;
        if (Math.abs(Math.sin(2 * a)) < 0.35) continue;
        L.push([Math.sin(a) * R * 0.72, Math.cos(a) * R * 0.72, 1.45]);
      }
      // (20/12) la balustrade du tour et ses piliers (ouverte aux allées), les lanternes (2), les cyprès (3)
      for (let q = 0; q < 4; q++) {
        const a0 = (q * PI) / 2 + 0.16,
          a1 = ((q + 1) * PI) / 2 - 0.16,
          n = Math.ceil(((a1 - a0) * R) / 1.1);
        for (let i = 0; i <= n; i++) {
          const a = a0 + ((a1 - a0) * i) / n;
          L.push([Math.sin(a) * R, Math.cos(a) * R, 0.7]);
        }
        const a = (q * PI) / 2;
        if (Y.L >= 2)
          for (const s of [-1, 1])
            L.push([Math.sin(a + s * 0.24) * (R + 0.2), Math.cos(a + s * 0.24) * (R + 0.2), 0.6]);
      }
      if (Y.L >= 3)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TWO + PI / 8;
          L.push([Math.sin(a) * (R - 1.4), Math.cos(a) * (R - 1.4), 0.8]);
        }
      if (Y.L >= 5)
        for (let q = 0; q < 4; q++) {
          const a = (q * PI) / 2 + PI / 4; // les vasques fleuries
          L.push([Math.sin(a) * (R - 3), Math.cos(a) * (R - 3), 1.05 * g]);
        }
      return L;
    }
  };
  MODELS['l6.jardin'] = ctx => {
    const Y = MES.jardin.lay(ctx && ctx.lvl),
      { L, g, R, F } = Y,
      or = L >= 6,
      b = K.make(7861),
      parts = [],
      n = Math.max(0, Math.min(5, (ctx && ctx.n) | 0)),
      HAIE = 0x3f8a4a,
      HAIE2 = 0x5aa860;
    b.add(K.cyl(R + 1, R + 1.2, F, 32), { p: [0, F / 2, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
    b.add(K.torus(R + 0.9, 0.1, 4, 48), { p: [0, F, 0], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
    b.add(K.cyl(R - 0.6, R - 0.6, 0.05, 32), { p: [0, F + 0.02, 0], c: 0x7ac06a, c2: 0x9ad088, jit: 0.03 });
    // les quatre allées de marbre, le rond du milieu
    for (let k = 0; k < 2; k++)
      b.add(K.box(k ? 2.4 : 2 * R - 1, 0.07, k ? 2 * R - 1 : 2.4), {
        p: [0, F + 0.05, 0],
        c: C.MARB,
        c2: C.MAR,
        jit: 0.02
      });
    b.add(K.cyl(3 * g, 3 * g, 0.08, 24), { p: [0, F + 0.06, 0], c: C.MARB, c2: C.MAR, jit: 0.02 });
    // la balustrade du tour, ouverte aux allées
    for (let q = 0; q < 4; q++) {
      const a0 = (q * PI) / 2 + 0.18,
        a1 = ((q + 1) * PI) / 2 - 0.18,
        m = 6;
      for (let i = 0; i < m; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5)) / m,
          lg = ((a1 - a0) / m) * R + 0.05;
        b.add(K.box(lg, 0.16, 0.4), {
          p: [Math.sin(a) * R, F + 1.05, Math.cos(a) * R],
          r: [0, a + PI / 2, 0],
          c: or ? C.DORL : C.MAR,
          jit: 0
        });
        b.add(K.box(lg, 0.25, 0.5), {
          p: [Math.sin(a) * R, F + 0.12, Math.cos(a) * R],
          r: [0, a + PI / 2, 0],
          c: C.MARD,
          jit: 0
        });
        for (let j = 0; j < 3; j++) {
          const aj = a - ((a1 - a0) / m) * 0.5 + (((a1 - a0) / m) * (j + 0.5)) / 3;
          b.add(K.cyl(0.1, 0.14, 0.8, 6), { p: [Math.sin(aj) * R, F + 0.6, Math.cos(aj) * R], c: C.MAR, jit: 0 });
        }
      }
      for (const a of [a0 - 0.02, a1 + 0.02])
        b.add(K.box(0.55, 1.5, 0.55), { p: [Math.sin(a) * R, F + 0.75, Math.cos(a) * R], c: C.MAR, c2: C.DOR, jit: 0 });
    }
    // les haies en couronne (ouvertes aux allées)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TWO + PI / 16;
      if (Math.abs(Math.sin(2 * a)) < 0.35) continue;
      b.add(K.box(2.6, 1.2, 1.2), {
        p: [Math.sin(a) * R * 0.72, F + 0.6, Math.cos(a) * R * 0.72],
        r: [0, a + PI / 2, 0],
        c: HAIE,
        c2: HAIE2,
        jit: 0.06
      });
    }
    // l'arbre d'or
    b.group({ p: [0, F, 0], s: [g, g, g] }, q => {
      q.add(K.cyl(0.45, 0.7, 4.4, 8), { p: [0, 2.2, 0], c: 0x8a6a3a, c2: C.DOR, jit: 0.04 });
      for (let k = 0; k < 3; k++)
        q.add(K.cyl(0.14, 0.22, 2.2, 6), {
          p: [Math.sin(k * 2.1) * 0.9, 4.6, Math.cos(k * 2.1) * 0.9],
          r: [Math.cos(k * 2.1) * 0.6, 0, -Math.sin(k * 2.1) * 0.6],
          c: 0x8a6a3a,
          jit: 0
        });
      [
        [0, 6.6, 0, 2.2],
        [1.6, 5.8, 0.4, 1.5],
        [-1.5, 5.9, -0.3, 1.6],
        [0.2, 5.6, 1.6, 1.4],
        [-0.3, 5.7, -1.6, 1.4]
      ].forEach(([x, y, z, r], k) =>
        q.add(K.ico ? K.ico(r) : K.sph(r, 8, 6), {
          p: [x, y, z],
          c: k % 2 ? C.DOR : 0xe8c84a,
          c2: C.DORL,
          ch: 's',
          jit: 0.05
        })
      );
    });
    // les socles des souvenirs (ctx.n)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TWO + PI / 5,
        x = Math.sin(a) * 4.6 * g,
        z = Math.cos(a) * 4.6 * g;
      b.add(K.cyl(0.55, 0.7, 1.1, 8), { p: [x, F + 0.55, z], c: C.MAR, c2: C.MARD, jit: 0 });
      if (i < n) b.add(K.oct(0.38), { p: [x, F + 1.55, z], s: [1, 1.5, 1], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0 });
    }
    if (L >= 2)
      for (let q = 0; q < 4; q++) {
        const a = (q * PI) / 2;
        for (const s of [-1, 1])
          CEL.lanterne(b, [Math.sin(a + s * 0.24) * (R + 0.2), F, Math.cos(a + s * 0.24) * (R + 0.2)], or);
      }
    if (L >= 3)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TWO + PI / 8;
        CEL.cypres(b, Math.sin(a) * (R - 1.4), F, Math.cos(a) * (R - 1.4), 0.9 + 0.1 * g);
      }
    if (L >= 4) {
      const p = [0, F + 9 * g, 0];
      CEL.tourne(parts, 7862, 'petales', p, 'y', 0.3, w => {
        for (let k = 0; k < 10; k++) {
          const a = (k * TWO) / 10;
          w.add(K.oct(0.3 * g), {
            p: [Math.sin(a) * 3.4 * g, p[1] + Math.sin(k * 1.7) * 0.4, Math.cos(a) * 3.4 * g],
            s: [1.6, 0.4, 1],
            c: 0xffb0d0,
            c2: 0xffe0ee,
            ch: 'g',
            jit: 0
          });
        }
      });
    }
    if (L >= 5)
      for (let q = 0; q < 4; q++) {
        const a = (q * PI) / 2 + PI / 4;
        b.group({ p: [Math.sin(a) * (R - 3), F, Math.cos(a) * (R - 3)], s: [g, g, g] }, w => {
          w.add(K.cyl(0.6, 0.7, 0.6, 10), { p: [0, 0.3, 0], c: C.MAR, jit: 0 });
          w.add(
            K.lathe(
              [
                [0.02, 0.6],
                [0.6, 0.65],
                [0.9, 1.1],
                [0.8, 1.2],
                [0.02, 1.0]
              ],
              12
            ),
            { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
          );
          w.add(K.sph(0.6, 8, 6), { p: [0, 1.3, 0], s: [1, 0.6, 1], c: 0xff8ab0, c2: 0xffc0d8, jit: 0.05 });
        });
      }
    if (or) CEL.cristalFl(parts, 7865, [0, F + 12 * g, 0], g);
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LE MOULIN (lot 3, refait le 19/12 ; il était provisoire) : sur le socle rond, la tour de marbre aux bandeaux d'or et son toit d'ardoise bleue,
  // les quatre grandes ailes d'or et de toile qui tournent (la pièce 'ailes'), les sacs de grain et la meule d'or au pied. Pas de niveaux.
  // L3_MES.moulin : les mesures (socle, perron, où poser l'étiquette) pour lobby/bientot-monde.js (lmBatiment)
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  const L3M = window.L3_MES || (window.L3_MES = {});
  L3M.moulin = { lay: layRond({ k: 1, R: 5.5 }) };
  MODELS['l3.moulin'] = () => {
    const Y = L3M.moulin.lay(1),
      { g, F, R } = Y,
      b = K.make(7881),
      parts = [],
      Rt = 3.4 * g,
      Ht = F + 10 * g;
    socleR(b, Y);
    CEL.tour(b, {
      x: 0,
      z: 0,
      R: Rt,
      y0: F,
      H: Ht,
      nf: 4,
      yf: [F + 4 * g],
      bands: [F + 2 * g, Ht - 0.3],
      toit: 'cone'
    });
    // la porte d'or, face au perron
    b.group({ p: [0, F, Rt - 0.05] }, q => {
      CEL.plat(q, CEL.archP(1.4, 2.4, 8), 0, 0.5, { c: C.MARD, jit: 0 });
      CEL.plat(q, CEL.archP(1.05, 2.1, 8), 0.3, 0.3, { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    });
    // les ailes : le moyeu d'or, quatre bras, leurs toiles
    {
      const yA = Ht - 1.2 * g,
        zA = Rt + 0.9,
        a = K.make(7882),
        La = 8.5 * g;
      a.add(K.cyl(0.7 * g, 0.7 * g, 1.2, 12), {
        p: [0, yA, zA],
        r: [PI / 2, 0, 0],
        c: C.DOR,
        c2: C.DORL,
        ch: 's',
        jit: 0
      });
      for (let k = 0; k < 4; k++) {
        const t = (k * PI) / 2 + PI / 4;
        a.group({ p: [0, yA, zA + 0.3], r: [0, 0, t] }, q => {
          q.add(K.box(0.3, La, 0.25), { p: [0, La / 2, 0], c: C.DOR, ch: 's', jit: 0 });
          q.add(K.box(1.9 * g, La * 0.78, 0.08), {
            p: [0.95 * g + 0.15, La * 0.56, 0.05],
            c: C.BLANC,
            c2: 0xf3ecdc,
            jit: 0
          });
          for (let j = 1; j < 5; j++)
            q.add(K.box(1.9 * g, 0.1, 0.12), {
              p: [0.95 * g + 0.15, La * (0.17 + j * 0.155), 0.1],
              c: C.DORL,
              ch: 's',
              jit: 0
            });
        });
      }
      b.add(K.box(1.2 * g, 1.2 * g, 1.4), { p: [0, yA, Rt + 0.2], c: C.MAR, jit: 0 });
      parts.push({
        name: 'ailes',
        b: a,
        parent: 'body',
        pivot: [0, yA, zA],
        anim: [{ k: 'rot', axis: 'z', spin: true, sp: 0.45 }]
      });
    }
    // au pied : la meule d'or, les sacs de grain
    b.add(K.cyl(1.3, 1.3, 0.5, 14), {
      p: [-R * 0.62, F + 0.25, R * 0.25],
      r: [PI / 2, 0.6, 0],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    for (let k = 0; k < 4; k++)
      b.add(K.sph(0.55, 8, 6), {
        p: [R * 0.55 + (k % 2) * 0.9, F + 0.45 + (k > 1 ? 0.7 : 0), R * 0.3 + (k > 1 ? 0.4 : 0)],
        s: [1, 1.2, 0.9],
        c: 0xe8d6a8,
        c2: 0xf3e6c8,
        jit: 0.05
      });
    for (let k = 0; k < 4; k++) {
      const a = (k * TWO) / 4 + PI / 4;
      CEL.lanterne(b, [Math.sin(a) * (R - 0.6), F, Math.cos(a) * (R - 0.6)], false);
    }
    return fin(b, parts);
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LA SERRE CÉLESTE (lot 3, refaite le 19/12) : sur le socle rond, une rotonde de colonnes sous sa coupole de verre bleu ; dedans, le jardin de cristaux
  // qui pousse (la pièce 'eclats' respire) ; dehors, les jardinières d'or et leurs petits cristaux. Pas de niveaux.
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  L3M.serre = { lay: layRond({ k: 1, R: 6.5 }) };
  MODELS['l3.serre'] = () => {
    const Y = L3M.serre.lay(1),
      { g, F, R } = Y,
      b = K.make(7891),
      parts = [],
      Rr = 4.6 * g;
    socleR(b, Y);
    CEL.rotonde(b, { x: 0, z: 0, R: Rr, y0: F, h: 5.5 * g, n: 10, col: 0x8fc4ee, coll: 0xd8eefc });
    // le jardin de cristaux, au milieu
    b.add(K.cyl(Rr * 0.6, Rr * 0.65, 0.7, 16), { p: [0, F + 0.95, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
    b.add(K.cyl(Rr * 0.55, Rr * 0.55, 0.1, 16), { p: [0, F + 1.32, 0], c: 0x7ac06a, c2: 0x9ad088, jit: 0.03 });
    {
      const f = K.make(7892),
        Y0 = F + 1.35;
      const cols = [
        [C.VIT, C.VITL],
        [0x4fb8e8, 0xbfeaff],
        [0x5ad08a, 0xc0f0d0]
      ];
      for (let k = 0; k < 9; k++) {
        const a = (k * TWO) / 9,
          d = k ? Rr * 0.32 : 0,
          h = k ? 1.2 + (k % 3) * 0.5 : 2.6,
          cc = cols[k % 3];
        f.add(K.oct(0.45 * (k ? 1 : 1.5)), {
          p: [Math.sin(a) * d, Y0 + h * 0.6, Math.cos(a) * d],
          s: [1, h, 1],
          c: cc[0],
          c2: cc[1],
          ch: 'g',
          jit: 0
        });
      }
      parts.push({
        name: 'eclats',
        b: f,
        parent: 'body',
        pivot: [0, Y0, 0],
        anim: [{ k: 'scl', axis: 'y', amp: 0.03, sp: 1.6 }]
      });
    }
    // dehors : quatre jardinières d'or et leurs cristaux
    for (let k = 0; k < 4; k++) {
      const a = (k * TWO) / 4 + PI / 4,
        x = Math.sin(a) * (R - 0.9),
        z = Math.cos(a) * (R - 0.9);
      b.add(
        K.lathe(
          [
            [0.02, 0],
            [0.6, 0.05],
            [0.8, 0.7],
            [0.7, 0.8],
            [0.02, 0.7]
          ],
          12
        ),
        { p: [x, F, z], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
      );
      b.add(K.oct(0.3), {
        p: [x, F + 1.2, z],
        s: [1, 1.8, 1],
        c: k % 2 ? C.VIT : 0x4fb8e8,
        c2: C.VITL,
        ch: 'g',
        jit: 0
      });
    }
    return fin(b, parts);
  };
}
