// [lobby/batis-modeles.js] (lot B, V22.24) Les modèles des bâtiments qui s'ouvrent, faits avec le kit comme le Moulin et la Serre. La pierre (canal 'm') prend la matière
// de l'île (n° 17, pksMatiere : lobby/batis-monde.js) ; le bois, les toits, les tissus, l'eau, le métal (canal 's') gardent leurs couleurs ; 'g' : ce qui luit.
// Le devant est vers +Z (vers le cœur du village), l'origine au sol, au milieu. Chacun tient dans le cœur de sa place (S.rc : 3,4 à 12 m).
// Places et formes : celles du croquis du livre (L3_BAT, LE_LIVRE 3.1) ; les planches de croquis du lot n'étaient pas jointes à la commande.
{
  const PI = Math.PI,
    ST = 0xc4cddb,
    ST2 = 0xd8dde6,
    STF = 0x9aa1ab,
    STF2 = 0xb9c0c8,
    BOIS = 0x6e4f33,
    BOIS2 = 0x8f6236,
    BOISF = 0x5e3f22,
    TUILE = 0xa8482f,
    TUILE2 = 0xc9603a,
    ARD = 0x3a4a6a,
    ARD2 = 0x50628a,
    OR = 0xe0b04a,
    LUEUR = 0xffd98a,
    FER = 0x4a4f58,
    FER2 = 0x6a707a,
    EAU = 0x5fb8d8,
    EAU2 = 0x9adcf0;
  // les couleurs d'un élément (les temples, le Nid, la Place des trophées)
  const L6_ELC = {
    feu: [0xd9503f, 0xff9a4a],
    eau: [0x3f8fd9, 0x8fd0ff],
    bois: [0x2f8a5c, 0x7fd08a],
    terre: [0x9a6a3a, 0xd9a55a],
    elec: [0xc9a21f, 0xffe46a],
    vent: [0x5fb8a8, 0xc8f4e8]
  };
  window.L6_ELC = L6_ELC;
  const bake = { ground: 0.1, groundH: 0.6 };
  // ---- de petites pièces qui servent partout
  const colonne = (b, x, z, h, r, y0) => {
      y0 = y0 || 0;
      b.add(K.box(r * 2.6, 0.3, r * 2.6), { p: [x, y0 + 0.15, z], c: STF, c2: STF2 });
      b.add(K.cyl(r, r * 1.08, h - 0.6, 10), { p: [x, y0 + 0.3 + (h - 0.6) / 2, z], c: ST, c2: ST2, jit: 0.02 });
      b.add(K.box(r * 2.5, 0.3, r * 2.5), { p: [x, y0 + h - 0.15, z], c: STF, c2: STF2 });
    },
    porte = (b, x, y, z, ry, w, h) => {
      b.group({ p: [x, y, z], r: [0, ry || 0, 0] }, () => {
        b.add(K.box(w + 0.4, h + 0.25, 0.3), { p: [0, h / 2, 0], c: STF, c2: STF2 });
        b.add(K.box(w, h, 0.32), { p: [0, h / 2 - 0.05, 0.03], c: BOISF, c2: BOIS, ch: 's' });
        b.add(K.sph(0.07, 6, 4), { p: [w * 0.3, h * 0.45, 0.22], c: OR, ch: 's', jit: 0 });
      });
    },
    fenetre = (b, x, y, z, ry, w, h) => {
      b.group({ p: [x, y, z], r: [0, ry || 0, 0] }, () => {
        b.add(K.box(w + 0.18, h + 0.18, 0.12), { p: [0, 0, 0], c: BOIS, ch: 's', jit: 0 });
        b.add(K.box(w, h, 0.14), { p: [0, 0, 0.01], c: LUEUR, ch: 'g', jit: 0 });
      });
    },
    // un toit à deux pans (le faîte selon X) : largeur w, profondeur d, hauteur h, au-dessus de y
    toit2 = (b, y, w, d, h, c, c2) => {
      // (le prisme : profil dans (x, z), tiré selon y ; couché par r = −π/2 sur X, puis tourné d'un quart de tour : le faîte selon X)
      b.group({ p: [0, y, 0], r: [0, PI / 2, 0] }, () =>
        b.add(
          K.prism(
            [
              [-d / 2 - 0.3, 0],
              [d / 2 + 0.3, 0],
              [0, h]
            ],
            w + 0.6
          ),
          {
            p: [0, 0, (w + 0.6) / 2],
            r: [-PI / 2, 0, 0],
            c: c || TUILE,
            c2: c2 || TUILE2,
            ch: 's',
            jit: 0.03
          }
        )
      );
    },
    fanion = (b, parts, x, y, z, c, seed) => {
      b.add(K.cyl(0.06, 0.07, 2.2, 5), { p: [x, y + 1.1, z], c: BOISF, ch: 's' });
      const f = K.make(seed);
      f.add(K.box(1.1, 0.6, 0.04), { p: [x + 0.58, y + 1.85, z], c, ch: 's', jit: 0.02 });
      parts.push({
        name: 'fanion' + seed,
        b: f,
        pivot: [x, y + 1.85, z],
        anim: [{ k: 'rot', axis: 'y', amp: 0.25, sp: 1.6 }]
      });
    },
    caisse = (b, x, y, z, s, r) =>
      b.add(K.box(s, s, s), { p: [x, y + s / 2, z], r: [0, r || 0, 0], c: BOIS2, c2: 0xa87a48, ch: 's', jit: 0.05 });
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LA FORGE (refaite le 19/12 dans la famille des grands bâtiments ; kit CEL) : le socle à gradins et son perron, la salle de marbre aux vitraux de braise,
  // le portique ouvert où l'on forge (le foyer sous sa hotte, l'enclume, le râtelier d'armes, le baquet), le fronton rouge et son marteau d'or,
  // la grande cheminée carrée sur le toit-terrasse, sa bouche rougeoyante. Elle grandit comme les Temples : g = 1,3 × (1 + 0,1 × (niveau − 1)).
  // ctx.lvl : 1 la forge · 2 les lanternes du perron, les épées du portique · 3 le creuset d'or sur le toit · 4 la grande roue dentée qui tourne sur la cheminée
  //   5 les bannières de braise · 6 tout l'or, le cristal qui flotte. L6_FORGE_M.lay : les mesures, partagées avec les collisions, le sol, les étincelles, la fumée
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  const L6_FORGE_M = {
    lay: L => {
      L = Math.max(1, Math.min(6, L | 0 || 1));
      const g = 1.3 * (1 + 0.1 * (L - 1)),
        F = 1.2 + g,
        X = 8 * g,
        ZB = -7 * g,
        ZF = 2 * g,
        ZP = ZF + 3 + 1.5 * g,
        H = 8 * g,
        z0 = ZB - 2,
        z1 = ZP + 2,
        nP = Math.max(2, Math.ceil(F / 0.35)),
        cw = 1.9 * g,
        cx = -X + cw + 1,
        cz = ZB + cw + 1,
        T = F + H + 0.9;
      return {
        L,
        g,
        F,
        X,
        ZB,
        ZF,
        ZP,
        H,
        W: 2 * X + 7,
        z0,
        z1,
        zp: z1 + nP * 0.75,
        cw,
        cx,
        cz,
        T,
        foyer: [-X * 0.45, F + 1.5, (ZF + ZP) / 2],
        fumee: [cx, T + 9 * g + 1.6, cz]
      };
    }
  };
  window.L6_FORGE_M = L6_FORGE_M;
  MODELS['l6.forge'] = ctx => {
    const { PI, TWO, C } = CEL,
      Y = L6_FORGE_M.lay(ctx && ctx.lvl),
      { L, g, F, X, ZB, ZF, ZP, H, W, z0, z1, cw, cx, cz } = Y,
      or = L >= 6,
      b = K.make(7601),
      parts = [],
      BR = 0xff6a1a, // la braise
      BRL = 0xffb860,
      ROUGE = 0x9a3422,
      pw = 3.2 + g,
      ph = 4.6 + 1.1 * g,
      hf = 3.2 * g;
    CEL.socle(b, W, z1 - z0, (z1 + z0) / 2, F, 2 * X - 6);
    const T = CEL.salle(b, { X, zb: ZB, zf: ZF, F, H, pw, ph, nf: Math.round(2.4 * g), or, glow: BR, glowl: BRL });
    CEL.portique(b, { X, zf: ZF, zp: ZP, F, H, n: 4, or, tympan: ROUGE, hf, r: 0.6 * Math.pow(g, 0.7) });
    // le marteau d'or sur son médaillon, au fronton
    const yM = F + H + 0.9 + hf * 0.38;
    b.add(K.cyl(1.25 * g, 1.25 * g, 0.3, 16), {
      p: [0, yM, ZP + 0.35],
      r: [PI / 2, 0, 0],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    b.group({ p: [0, yM, ZP + 0.55], r: [0, 0, -0.6], s: [g, g, 1] }, q => {
      q.add(K.box(0.22, 1.5, 0.2), { p: [0, -0.15, 0], c: BOISF, jit: 0 });
      q.add(K.box(0.9, 0.42, 0.3), { p: [0, 0.62, 0], c: BRL, c2: BR, ch: 'g', jit: 0 });
    });
    // le toit-terrasse ; la grande cheminée carrée (marbre, frise de braise), sa bouche qui rougeoie
    CEL.terrasse(b, -X - 0.5, X + 0.5, ZB - 0.5, ZP - 0.5, T, or);
    const Tc = CEL.bloc(b, cx - cw, cx + cw, cz - cw, cz + cw, T, 9 * g, { fen: false, or, frise: ROUGE });
    b.add(K.box(2 * cw - 0.4, 0.5, 2 * cw - 0.4), { p: [cx, Tc + 0.2, cz], c: BR, c2: BRL, ch: 'g', jit: 0 });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        b.add(K.cone(0.35 * g, 1.4 * g, 4), {
          p: [cx + sx * (cw + 0.2), Tc + 0.7 * g, cz + sz * (cw + 0.2)],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
    // sous le portique : le foyer et sa hotte, l'enclume sur son billot d'or, le râtelier, le baquet
    const [fx, , fz] = Y.foyer,
      s = 1 + 0.3 * g;
    b.group({ p: [fx, F, fz], s: [s, s, s] }, q => {
      q.add(K.box(2.6, 1.0, 1.8), { p: [0, 0.5, 0], c: C.MARD, c2: C.MAR, jit: 0.02 });
      q.add(K.box(2.7, 0.12, 1.9), { p: [0, 1.02, 0], c: C.DOR, ch: 's', jit: 0 });
      q.add(K.box(2.2, 0.16, 1.4), { p: [0, 1.1, 0], c: BR, c2: BRL, ch: 'g', jit: 0 });
      for (let i = 0; i < 6; i++)
        q.add(K.oct(0.18), {
          p: [-0.6 + (i % 3) * 0.6, 1.28, -0.3 + Math.floor(i / 3) * 0.6],
          c: BRL,
          ch: 'g',
          jit: 0
        });
      q.add(K.cone(1.9, 1.8, 4), { p: [0, 3.1, 0], r: [0, PI / 4, 0], c: C.MAR, c2: C.MARD, jit: 0 });
      q.add(K.cyl(0.4, 0.4, 8, 8), { p: [0, 7.9, 0], c: C.MARD, jit: 0 });
      q.add(K.box(1.0, 0.5, 0.7), { p: [-1.9, 0.8, 0.4], r: [0, 0.5, 0.2], c: 0x7a4a2a, c2: 0x9a6a3a, ch: 's' });
    });
    b.group({ p: [X * 0.4, F, fz], s: [s, s, s] }, q => {
      q.add(K.cyl(0.5, 0.58, 0.8, 10), { p: [0, 0.4, 0], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      q.add(K.box(0.5, 0.3, 0.35), { p: [0, 0.95, 0], c: FER, ch: 's' });
      q.add(K.box(1.2, 0.34, 0.5), { p: [0, 1.27, 0], c: FER, c2: FER2, ch: 's' });
      q.add(K.cone(0.24, 0.6, 6), { p: [0.9, 1.3, 0], r: [0, 0, -PI / 2], c: FER, ch: 's' });
      q.add(K.cyl(0.5, 0.42, 0.6, 9), { p: [1.6, 0.3, 0.9], c: BOIS, ch: 's' });
      q.add(K.cyl(0.43, 0.43, 0.06, 9), { p: [1.6, 0.58, 0.9], c: EAU, c2: EAU2, ch: 's', jit: 0 });
    });
    // le râtelier d'armes contre la façade, à droite de la porte : deux épées, une hache, le bouclier rouge et or
    b.group({ p: [X * 0.62, F, ZF + 0.1], s: [s, s, 1] }, q => {
      q.add(K.box(2.6, 0.15, 0.3), { p: [0, 0.9, 0.1], c: C.DOR, ch: 's', jit: 0 });
      [-0.8, -0.2].forEach(x => {
        q.add(K.box(0.12, 1.6, 0.06), { p: [x, 2.0, 0.12], c: 0xd8dde6, ch: 's', jit: 0 });
        q.add(K.box(0.5, 0.1, 0.1), { p: [x, 1.2, 0.12], c: C.DOR, ch: 's', jit: 0 });
      });
      q.add(K.cyl(0.5, 0.5, 0.1, 12), { p: [0.8, 2.0, 0.15], r: [PI / 2, 0, 0], c: ROUGE, c2: C.DOR, ch: 's' });
      q.add(K.torus(0.5, 0.05, 4, 14), { p: [0.8, 2.0, 0.22], c: C.DOR, ch: 's', jit: 0 });
    });
    // niveau 2 : les lanternes du perron, les grandes épées d'or croisées entre les colonnes du milieu
    if (L >= 2) {
      for (const sx of [-1, 1]) CEL.lanterne(b, [sx * (pw / 2 + 2.2), F, ZP + 1.2], or);
      b.group({ p: [0, F + H * 0.62, ZP - 0.6], s: [g, g, g] }, q => {
        for (const sx of [-1, 1]) {
          q.add(K.box(0.18, 3.2, 0.1), { p: [0, 0, 0], r: [0, 0, sx * 0.6], c: 0xe8ecf2, ch: 's', jit: 0 });
          q.add(K.box(0.9, 0.16, 0.16), { p: [sx * 0.85, -1.2, 0], r: [0, 0, sx * 0.6], c: C.DOR, ch: 's', jit: 0 });
        }
      });
    }
    // niveau 3 : le creuset d'or sur le toit, plein de métal en fusion, sur son trépied de marbre
    if (L >= 3)
      b.group({ p: [X * 0.35, T, (ZB + ZF) / 2], s: [g, g, g] }, q => {
        q.add(K.cyl(2.2, 2.5, 0.8, 16), { p: [0, 0.4, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
        for (let k = 0; k < 3; k++) {
          const a = (k * TWO) / 3;
          q.add(K.box(0.3, 1.8, 0.3), { p: [Math.sin(a) * 1.3, 1.7, Math.cos(a) * 1.3], c: C.MARD, jit: 0 });
        }
        q.add(
          K.lathe(
            [
              [0.02, 2.4],
              [1.0, 2.4],
              [1.6, 2.9],
              [1.8, 3.8],
              [1.65, 3.9],
              [0.02, 3.6]
            ],
            16
          ),
          { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
        );
        q.add(K.cyl(1.55, 1.55, 0.12, 16), { p: [0, 3.7, 0], c: BRL, c2: BR, ch: 'g', jit: 0 });
      });
    // niveau 4 : la grande roue dentée d'or qui tourne sur la face avant de la cheminée
    if (L >= 4) {
      const p = [cx, T + 5 * g, cz + cw + 0.35];
      CEL.tourne(parts, 7602, 'roue', p, 'z', 0.4, w => CEL.engrenage(w, p, 1.5 * g, 10, 'z', 0.2));
    }
    // niveau 5 : les bannières de braise sur la façade, de part et d'autre de la porte
    if (L >= 5)
      for (const sx of [-1, 1])
        b.group({ p: [sx * (pw / 2 + 1.6), F + H - 1.4, ZF + 0.25], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 4.6, ROUGE)
        );
    if (or) CEL.cristalFl(parts, 7605, [cx, Tc + 5 * g, cz], g);
    return { parts: [{ name: 'body', b }].concat(parts), bake: { ground: 0.15, groundH: 0.9 } };
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // LES BAINS THERMAUX (refaits le 19/12 dans la famille des grands bâtiments ; kit CEL) : le socle à gradins et son perron, la salle de marbre aux vitraux d'eau,
  // le portique au fronton bleu (la goutte d'or), la grande coupole de verre bleu sur le toit-terrasse, et devant, de part et d'autre de l'allée, les deux bassins
  // fumants. Ils grandissent comme les Temples : g = 1,3 × (1 + 0,1 × (niveau − 1)). ctx.lvl : 1 les Bains · 2 les lanternes, les vasques d'or aux coins des bassins
  //   3 les fontaines au milieu des bassins · 4 l'anneau de gouttes qui tourne autour du lanternon · 5 les bannières bleues · 6 tout l'or, le cristal qui flotte
  // L6_BAINS_M.lay : les mesures, partagées avec les collisions, le sol, la vapeur (vap)
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  const L6_BAINS_M = {
    lay: L => {
      L = Math.max(1, Math.min(6, L | 0 || 1));
      const g = 1.3 * (1 + 0.1 * (L - 1)),
        F = 1.2 + g,
        X = 9 * g,
        ZB = -8 * g,
        ZF = 2 * g,
        ZP = ZF + 3 + 1.5 * g,
        H = 7 * g,
        zq = ZP + 1.5 + 2.6 * g, // le milieu des bassins
        z0 = ZB - 2,
        z1 = ZP + 3 + 5.2 * g,
        nP = Math.max(2, Math.ceil(F / 0.35));
      return {
        L,
        g,
        F,
        X,
        ZB,
        ZF,
        ZP,
        H,
        zq,
        W: 2 * X + 7,
        z0,
        z1,
        zp: z1 + nP * 0.75,
        vap: [X / 2 + 0.6, F + 0.8, zq]
      };
    }
  };
  window.L6_BAINS_M = L6_BAINS_M;
  MODELS['l6.bains'] = ctx => {
    const { PI, TWO, C } = CEL,
      Y = L6_BAINS_M.lay(ctx && ctx.lvl),
      { L, g, F, X, ZB, ZF, ZP, H, zq, W, z0, z1 } = Y,
      or = L >= 6,
      b = K.make(7611),
      parts = [],
      BL = 0x3a7ab8, // le bleu des Bains
      VB = 0x8fc4ee, // le verre de la coupole
      VBL = 0xd8eefc,
      pw = 3.2 + g,
      ph = 4.4 + 1.1 * g,
      hf = 3 * g;
    CEL.socle(b, W, z1 - z0, (z1 + z0) / 2, F, pw + 2);
    const T = CEL.salle(b, {
      X,
      zb: ZB,
      zf: ZF,
      F,
      H,
      pw,
      ph,
      nf: Math.round(2.6 * g),
      or,
      glow: 0x4fb8e8,
      glowl: 0xbfeaff
    });
    CEL.portique(b, { X, zf: ZF, zp: ZP, F, H, n: 6, or, tympan: BL, hf, r: 0.5 * Math.pow(g, 0.7) });
    // la goutte d'or du fronton
    const yM = F + H + 0.9 + hf * 0.38;
    b.add(K.cyl(1.2 * g, 1.2 * g, 0.3, 16), {
      p: [0, yM, ZP + 0.35],
      r: [PI / 2, 0, 0],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    b.add(K.oct(0.7 * g), { p: [0, yM, ZP + 0.6], s: [1, 1.5, 0.5], c: VB, c2: VBL, ch: 'g', jit: 0 });
    // le toit-terrasse, la grande coupole de verre bleu sur son tambour de marbre
    CEL.terrasse(b, -X - 0.5, X + 0.5, ZB - 0.5, ZP - 0.5, T, or);
    const zc = (ZB + ZF) / 2,
      Rd = 5 * g;
    let top = 0;
    b.group({ p: [0, 0, zc] }, q => {
      q.add(K.cyl(Rd + 0.6, Rd + 0.8, 2.2 * g, 20), { p: [0, T + 1.1 * g, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
      q.add(K.torus(Rd + 0.7, 0.12, 4, 32), { p: [0, T + 2.2 * g, 0], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
      top = CEL.dome(q, T + 2.2 * g, Rd, true, false, VB, VBL);
    });
    // les deux bassins fumants de part et d'autre de l'allée : margelle de marbre, liseré d'or, l'eau
    const lq = X - 2.4,
      pq = 5.2 * g;
    for (const sx of [-1, 1]) {
      const x = sx * (X / 2 + 0.6);
      b.add(K.box(lq, 0.7, pq), { p: [x, F + 0.35, zq], c: C.MAR, c2: C.MARD, jit: 0.02 });
      b.add(K.box(lq + 0.1, 0.12, pq + 0.1), { p: [x, F + 0.72, zq], c: C.DOR, ch: 's', jit: 0 });
      b.add(K.box(lq - 0.9, 0.1, pq - 0.9), { p: [x, F + 0.76, zq], c: EAU, c2: EAU2, ch: 's', jit: 0 });
    }
    // niveau 2 : les lanternes du perron, les vasques d'or aux coins extérieurs des bassins
    if (L >= 2)
      for (const sx of [-1, 1]) {
        CEL.lanterne(b, [sx * (pw / 2 + 1.4), F, z1 - 0.8], or);
        for (const dz of [-1, 1]) {
          const x = sx * (X / 2 + 0.6 + lq / 2 - 0.3),
            z = zq + dz * (pq / 2 - 0.3);
          b.add(K.cyl(0.3, 0.45, 1.0, 8), { p: [x, F + 1.2, z], c: C.MAR, jit: 0 });
          b.add(
            K.lathe(
              [
                [0.02, 0],
                [0.5, 0.05],
                [0.8, 0.5],
                [0.7, 0.6],
                [0.02, 0.45]
              ],
              12
            ),
            { p: [x, F + 1.7, z], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
          );
        }
      }
    // niveau 3 : la fontaine au milieu de chaque bassin (colonnette, vasque d'or, le jet d'eau)
    if (L >= 3)
      for (const sx of [-1, 1])
        b.group({ p: [sx * (X / 2 + 0.6), F + 0.7, zq], s: [g, g, g] }, q => {
          q.add(K.cyl(0.25, 0.35, 1.6, 8), { p: [0, 0.8, 0], c: C.MAR, jit: 0 });
          q.add(
            K.lathe(
              [
                [0.02, 1.6],
                [0.9, 1.7],
                [1.2, 2.1],
                [1.05, 2.2],
                [0.02, 2.0]
              ],
              14
            ),
            { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
          );
          q.add(K.cone(0.35, 1.6, 8), { p: [0, 2.9, 0], c: VBL, c2: VB, ch: 'g', jit: 0 });
        });
    // niveau 4 : l'anneau de gouttes qui tourne autour du lanternon de la coupole
    if (L >= 4) {
      const p = [0, top + 0.6 * g, zc];
      CEL.tourne(parts, 7612, 'gouttes', p, 'y', 0.45, w => {
        const Ra = 2.6 * g;
        w.add(K.torus(Ra, 0.06 * g, 4, 32), { p, r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
        for (let k = 0; k < 8; k++) {
          const a = (k * TWO) / 8;
          w.add(K.oct(0.32 * g), {
            p: [Math.sin(a) * Ra, p[1], zc + Math.cos(a) * Ra],
            s: [1, 1.5, 1],
            c: VB,
            c2: VBL,
            ch: 'g',
            jit: 0
          });
        }
      });
    }
    // niveau 5 : les bannières bleues sur la façade
    if (L >= 5)
      for (const sx of [-1, 1])
        b.group({ p: [sx * (pw / 2 + 1.6), F + H - 1.4, ZF + 0.25], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 4.2, BL)
        );
    if (or) CEL.cristalFl(parts, 7615, [0, top + 4 * g, zc], g);
    return { parts: [{ name: 'body', b }].concat(parts), bake: { ground: 0.15, groundH: 0.9 } };
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // UN TEMPLE (refait le 18/12 dans la famille des grands bâtiments de l'Atelier : Musée, Taverne, Hall ; kit CEL, gfx/models/cel-commun.js) :
  // le socle à trois gradins et son perron, la salle de marbre aux vitraux de l'élément, la colonnade et son fronton (tympan de l'élément, médaillon d'or),
  // le toit-terrasse à balustrade et l'escalier dehors (côté +X). Sa touche : le grand foyer de l'élément sur le toit (vasque d'or, cristal qui flotte).
  // Il grandit : g = 1,3 × (1 + 0,1 × (niveau − 1)) (l'échelle du Musée) ; ≈ 39 m de haut au niveau 1, ≈ 57 m au niveau 6 (sa place : 44 m de rayon).
  // ctx.el, ctx.lvl (1 à 6) : 1 le temple, le foyer · 2 les lanternes et les vasques à flamme du perron · 3 les flammes aux coins du fronton
  //   4 l'anneau de runes qui tourne autour du cristal · 5 les bannières de la façade · 6 tout l'or, huit colonnes
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  const L6_TEMPLE_M = {
    lay: L => {
      L = Math.max(1, Math.min(6, L | 0 || 1));
      const g = 1.3 * (1 + 0.1 * (L - 1)), // (18/12 : × 1,3, l'échelle du Musée)
        F = 1.2 + g,
        X = 10 * g,
        ZB = -9 * g,
        ZF = 3 * g,
        ZP = ZF + 3 + 1.5 * g,
        z0 = ZB - 2,
        z1 = ZP + 2,
        nP = Math.max(2, Math.ceil(F / 0.35));
      return { L, g, F, X, ZB, ZF, ZP, H: 10 * g, W: 2 * X + 9, z0, z1, zp: z1 + nP * 0.75, xs: X + 1.2 + 6.6 };
    }
  };
  window.L6_TEMPLE_M = L6_TEMPLE_M;
  MODELS['l6.temple'] = ctx => {
    const { PI, TWO, C } = CEL,
      el = (ctx && ctx.el) || 'feu',
      E = L6_ELC[el] || L6_ELC.feu,
      Y = L6_TEMPLE_M.lay(ctx && ctx.lvl),
      { L, g, F, X, ZB, ZF, ZP, H, W, z0, z1 } = Y,
      or = L >= 6,
      b = K.make(7731 + Object.keys(L6_ELC).indexOf(el)),
      parts = [],
      pw = 3.5 + g,
      ph = 5 + 1.2 * g,
      hf = 3.6 * g;
    CEL.socle(b, W, z1 - z0, (z1 + z0) / 2, F, 2 * X - 6);
    const T = CEL.salle(b, { X, zb: ZB, zf: ZF, F, H, pw, ph, nf: Math.round(3 * g), or, glow: E[0], glowl: E[1] });
    CEL.portique(b, { X, zf: ZF, zp: ZP, F, H, n: or ? 8 : 6, or, tympan: E[0], hf, r: 0.55 * Math.pow(g, 0.7) });
    // le médaillon d'or du fronton et la pierre de l'élément
    const yM = F + H + 0.9 + hf * 0.38;
    b.add(K.cyl(1.3 * g, 1.3 * g, 0.3, 16), {
      p: [0, yM, ZP + 0.35],
      r: [PI / 2, 0, 0],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    b.add(K.oct(0.75 * g), { p: [0, yM, ZP + 0.6], s: [1, 1.3, 0.5], c: E[1], c2: E[0], ch: 'g', jit: 0 });
    // le toit-terrasse, sa balustrade (ouverte côté +X, où arrive l'escalier)
    CEL.terrasse(b, -X - 0.5, X + 0.5, ZB - 0.5, ZP - 0.5, T, or, 'd');
    CEL.balustrade(b, X + 0.5, ZB + 3, X + 0.5, ZP - 0.5, T, or);
    // l'escalier dehors, côté +X, jusqu'au toit
    {
      const xi = X + 1.2,
        za = ZB + 1.8,
        rise = T - F;
      b.add(K.box(8, F, rise * 1.5 + 6), { p: [xi + 2.6, F / 2, za + rise * 0.7], c: C.MAR, c2: C.MARD, jit: 0.02 });
      CEL.monte(b, { s: 1, xi, xb: X + 0.5, w: 2.8, z0: Math.min(ZP - 1, za + rise * 1.45), z1: za, y0: F, y1: T });
    }
    // le foyer : un tambour de marbre, la grande vasque d'or, les petits cristaux autour ; le grand cristal flotte au-dessus
    const zc = (ZB + ZF) / 2;
    b.group({ p: [0, T, zc], s: [g, g, g] }, q => {
      q.add(K.cyl(3.0, 3.4, 1.6, 20), { p: [0, 0.8, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
      q.add(K.torus(3.05, 0.1, 4, 28), { p: [0, 1.6, 0], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
      q.add(
        K.lathe(
          [
            [0.02, 1.6],
            [1.2, 1.6],
            [0.9, 2.2],
            [1.1, 2.9],
            [3.0, 3.6],
            [3.6, 4.4],
            [3.3, 4.5],
            [0.02, 3.9]
          ],
          18
        ),
        { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
      );
      for (let k = 0; k < 6; k++) {
        const a = (k * TWO) / 6;
        q.add(K.oct(0.45), {
          p: [Math.sin(a) * 2.4, 4.6, Math.cos(a) * 2.4],
          s: [1, 1.8, 1],
          c: E[1],
          ch: 'g',
          jit: 0
        });
      }
      // niveau 2 : rien sur le toit ; niveau 3 : les flammes des coins du fronton (plus bas, hors du groupe)
    });
    {
      const yc = T + 8.2 * g,
        cr = K.make(7741);
      cr.add(K.oct(1.7 * g), { p: [0, yc, zc], s: [1, 1.8, 1], c: E[0], c2: E[1], ch: 'g', jit: 0 });
      if (or)
        cr.add(K.torus(2.6 * g, 0.09 * g, 4, 28), {
          p: [0, yc, zc],
          r: [PI / 2 + 0.35, 0, 0],
          c: C.DORL,
          ch: 's',
          jit: 0
        });
      parts.push({
        name: 'cristal',
        b: cr,
        parent: 'body',
        pivot: [0, yc, zc],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 0.4 },
          { k: 'pos', axis: 'y', amp: 0.3 * g, sp: 1.1 }
        ]
      });
      // niveau 4 : l'anneau de runes de l'élément qui tourne autour du cristal
      if (L >= 4)
        CEL.tourne(parts, 7742, 'runes', [0, yc, zc], 'y', -0.3, w => {
          const R = 4.2 * g;
          w.add(K.torus(R, 0.07 * g, 4, 36), { p: [0, yc, zc], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
          for (let k = 0; k < 10; k++) {
            const a = (k * TWO) / 10;
            w.add(K.box(0.8 * g, 1.0 * g, 0.1), {
              p: [Math.sin(a) * R, yc + 0.2 * g, zc + Math.cos(a) * R],
              r: [0, a, 0],
              c: E[0],
              c2: E[1],
              ch: 'g',
              jit: 0
            });
          }
        });
    }
    // le perron : les lanternes ; niveau 2 : les vasques d'or à flamme de l'élément
    for (const s of [-1, 1]) {
      CEL.lanterne(b, [s * (pw / 2 + 2.2), F, ZP + 1.2], or);
      if (L >= 2) {
        const x = s * (pw / 2 + 5.4);
        b.add(K.cyl(0.35, 0.45, 1.2, 8), { p: [x, F + 0.6, ZP + 1.2], c: C.MAR, jit: 0 });
        b.add(K.cyl(1.0, 0.45, 0.6, 12), { p: [x, F + 1.5, ZP + 1.2], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
        b.add(K.cone(0.7, 1.8, 7), { p: [x, F + 2.7, ZP + 1.2], c: E[0], c2: E[1], ch: 'g', jit: 0.04 });
      }
    }
    // niveau 3 : les flammes de l'élément aux coins et au sommet du fronton
    if (L >= 3) {
      const yb = F + H + 0.9;
      for (const [x, y] of [
        [-X - 0.3, yb],
        [X + 0.3, yb],
        [0, yb + hf]
      ]) {
        b.add(K.cyl(0.5 * g, 0.6 * g, 0.5 * g, 8), { p: [x, y + 0.25 * g, ZP], c: C.DOR, ch: 's', jit: 0 });
        b.add(K.cone(0.5 * g, 1.6 * g, 6), { p: [x, y + 1.3 * g, ZP], c: E[0], c2: E[1], ch: 'g', jit: 0.04 });
      }
    }
    // niveau 5 : les bannières de l'élément sur la façade
    if (L >= 5)
      for (const s of [-1, 1])
        b.group({ p: [s * (pw / 2 + 2.6), F + H - 1.6, ZF + 0.45], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 4.5, E[0])
        );
    return { parts: [{ name: 'body', b }].concat(parts), bake: { ground: 0.15, groundH: 0.9 } };
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // UNE TOUR DE GARDE (refaite le 19/12 dans la famille des grands bâtiments ; kit CEL) : le socle à gradins et son perron, la grande tour ronde de marbre
  // (bandeaux d'or, vitraux violets, la porte d'or), le chemin de ronde crénelé sur ses consoles, la tourelle et son toit d'ardoise bleue (comme le Hall).
  // Sa touche : le feu de guet violet qui veille sur le bord de l'île. Elle grandit : g = 1,3 × (1 + 0,1 × (niveau − 1)) (l'échelle des Temples) ;
  // ≈ 39 m de haut au niveau 1, ≈ 57 m au niveau 6 (sa place : 28 m de rayon). ctx.lvl (1 à 6) : 1 la tour, la tourelle · 2 les lanternes du socle, les bannières
  //   3 les quatre braseros du chemin de ronde · 4 l'anneau du guet qui tourne autour de la tourelle · 5 les deux échauguettes · 6 tout l'or, le cristal qui flotte
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  const L6_GARDE_M = {
    lay: L => {
      L = Math.max(1, Math.min(6, L | 0 || 1));
      const g = 1.3 * (1 + 0.1 * (L - 1)),
        F = 1 + 0.8 * g,
        R = 4 * g,
        W = 8 * g + 7,
        nP = Math.max(2, Math.ceil(F / 0.35));
      return { L, g, F, R, W, H: F + 16 * g, z0: -W / 2, zp: W / 2 + nP * 0.75 };
    }
  };
  window.L6_GARDE_M = L6_GARDE_M;
  MODELS['l6.garde'] = ctx => {
    const { PI, TWO, C } = CEL,
      Y = L6_GARDE_M.lay(ctx && ctx.lvl),
      { L, g, F, R, W, H } = Y,
      or = L >= 6,
      b = K.make(7761),
      parts = [],
      r2 = R * 0.62, // la tourelle
      H2 = H + 1.2 + 6 * g;
    CEL.socle(b, W, W, 0, F, 3 + g);
    // la grande tour, ses deux rangs de vitraux
    CEL.tour(b, { x: 0, z: 0, R, y0: F, H, or, nf: 4, yf: [F + 6 * g, F + 11.5 * g], bands: [F + 3.2 * g, H - 0.3] });
    // la porte d'or, face au perron
    b.group({ p: [0, F, R - 0.05] }, q => {
      CEL.plat(q, CEL.archP(1.6 + 0.3 * g, 2.6 + 0.6 * g, 8), 0, 0.5, { c: C.MARD, jit: 0 });
      CEL.plat(q, CEL.archP(1.2 + 0.3 * g, 2.3 + 0.6 * g, 8), 0.3, 0.3, { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    });
    // le chemin de ronde : les consoles, le plancher plus large que la tour, les créneaux, le filet d'or
    b.add(K.cyl(R + 1.6, R, 1.4, 20), { p: [0, H + 0.1, 0], c: C.MAR, c2: C.MARD, jit: 0.02 });
    b.add(K.cyl(R + 1.7, R + 1.7, 0.5, 20), { p: [0, H + 1.0, 0], c: C.MARD, jit: 0 });
    b.add(K.torus(R + 1.75, 0.1, 4, 32), {
      p: [0, H + 1.25, 0],
      r: [PI / 2, 0, 0],
      c: or ? C.DORL : C.DOR,
      ch: 's',
      jit: 0
    });
    {
      const nc = Math.round((TWO * (R + 1.4)) / 1.7);
      for (let k = 0; k < nc; k++) {
        const a = (k * TWO) / nc;
        b.add(K.box(0.9, 1.2, 0.6), {
          p: [Math.sin(a) * (R + 1.45), H + 1.85, Math.cos(a) * (R + 1.45)],
          r: [0, a, 0],
          c: C.MAR,
          jit: 0
        });
      }
    }
    // la tourelle et son toit d'ardoise ; le feu de guet violet sous la flèche d'or
    const top = CEL.tour(b, {
      x: 0,
      z: 0,
      R: r2,
      y0: H + 1.2,
      H: H2,
      or,
      nf: 4,
      yf: [H + 1.2 + 3.2 * g],
      toit: 'cone'
    });
    {
      const yf = (H + 1.2 + H2) / 2 + 0.6 * g,
        f = K.make(7762);
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4 + PI / 4;
        f.add(K.oct(0.55 * g), {
          p: [Math.sin(a) * (r2 + 0.3), yf, Math.cos(a) * (r2 + 0.3)],
          s: [1, 1.6, 1],
          c: C.VIT,
          c2: C.VITL,
          ch: 'g',
          jit: 0
        });
      }
      f.add(K.oct(0.7 * g), { p: [0, top + 1.2 * g, 0], s: [1, 1.7, 1], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0 });
      parts.push({
        name: 'guet',
        b: f,
        parent: 'body',
        pivot: [0, top, 0],
        anim: [{ k: 'pos', axis: 'y', amp: 0.1 * g, sp: 1.4 }]
      });
    }
    // niveau 2 : les lanternes aux coins du socle, les bannières sous le chemin de ronde
    if (L >= 2) {
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) CEL.lanterne(b, [sx * (W / 2 - 1.2), F, sz * (W / 2 - 1.2)], or);
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4 + PI / 4;
        b.group({ p: [Math.sin(a) * (R + 0.1), H - 0.6, Math.cos(a) * (R + 0.1)], r: [0, a, 0], s: [g, g, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 4.2, 0x2a3a7a)
        );
      }
    }
    // niveau 3 : les quatre braseros d'or du chemin de ronde, leur flamme violette
    if (L >= 3)
      for (let k = 0; k < 4; k++) {
        const a = (k * TWO) / 4,
          x = Math.sin(a) * (R + 0.6),
          z = Math.cos(a) * (R + 0.6);
        b.add(K.cyl(0.7, 0.35, 0.6, 10), { p: [x, H + 1.6, z], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
        b.add(K.cone(0.5, 1.4, 6), { p: [x, H + 2.6, z], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0.04 });
      }
    // niveau 4 : l'anneau du guet qui tourne autour de la tourelle
    if (L >= 4) {
      const p = [0, (H + 1.2 + H2) / 2, 0];
      CEL.tourne(parts, 7763, 'anneau', p, 'y', 0.5, w => {
        const Ra = r2 + 1.6;
        w.add(K.torus(Ra, 0.07 * g, 4, 32), { p, r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
        for (let k = 0; k < 8; k++) {
          const a = (k * TWO) / 8;
          w.add(K.box(0.6 * g, 0.8 * g, 0.08), {
            p: [Math.sin(a) * Ra, p[1], Math.cos(a) * Ra],
            r: [0, a, 0],
            c: C.VIT,
            c2: C.VITL,
            ch: 'g',
            jit: 0
          });
        }
      });
    }
    // niveau 5 : les deux échauguettes du chemin de ronde, côtés ±X
    if (L >= 5)
      for (const s of [-1, 1]) {
        const x = s * (R + 1.2);
        b.add(K.cyl(1.2, 0.4, 1.6, 12), { p: [x, H - 0.4, 0], c: C.MAR, jit: 0 });
        CEL.tour(b, { x, z: 0, R: 1.1, y0: H + 0.4, H: H + 4.2, or, nf: 2, yf: [H + 2.4], toit: 'cone' });
      }
    if (or) CEL.cristalFl(parts, 7765, [0, top + 5 * g, 0], g);
    return { parts: [{ name: 'body', b }].concat(parts), bake: { ground: 0.15, groundH: 0.9 } };
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // UNE STATUE DE LA PLACE DES TROPHÉES (sur son socle déjà posé) : un héros de pierre et l'emblème doré de l'exploit. ctx.i : quel exploit
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MODELS['l6.statue'] = ctx => {
    const i = (ctx && ctx.i) | 0,
      b = K.make(7771 + i),
      parts = [{ name: 'body', b }],
      G = 0xb9c0c8,
      G2 = 0xd8dde6;
    b.add(K.cyl(0.35, 0.5, 1.4, 8), { p: [0, 0.7, 0], c: G, c2: G2 });
    b.add(K.cyl(0.38, 0.3, 0.9, 8), { p: [0, 1.85, 0], c: G, c2: G2 });
    b.add(K.sph(0.32, 8, 6), { p: [0, 2.6, 0], c: G, c2: G2 });
    b.add(K.box(0.16, 0.9, 0.16), { p: [0.45, 2.3, 0], r: [0, 0, -0.4], c: G, c2: G2 });
    // l'emblème, levé : une forme par exploit
    const em = [
      K.oct(0.25),
      K.ico(0.25),
      K.box(0.4, 0.3, 0.05),
      K.box(0.08, 0.8, 0.06),
      K.cyl(0.22, 0.22, 0.4, 6),
      K.torus(0.22, 0.06, 5, 10),
      K.oct(0.3),
      K.sph(0.28, 8, 6)
    ][i % 8];
    b.add(em, { p: [0.65, 2.95, 0], c: OR, c2: 0xf5d36a, ch: 's', jit: 0 });
    return { parts, bake: { ground: 0, groundH: 0 } };
  };
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  // UN BÉBÉ DRAGON (le Nid) : petit, rond, aux couleurs de son œuf ; ctx.el, ctx.g (0 à 1 : il grandit avec ses repas)
  // ---------------------------------------------------------------------------------------------------------------------------------------------
  MODELS['l6.bebe'] = ctx => {
    const el = (ctx && ctx.el) || 'feu',
      C = L6_ELC[el] || L6_ELC.feu,
      b = K.make(7781),
      parts = [{ name: 'body', b }];
    b.add(K.sph(0.42, 10, 8), { p: [0, 0.55, 0], s: [1, 0.9, 1.2], c: C[0], c2: C[1], ch: 's', jit: 0.02 });
    b.add(K.sph(0.3, 10, 8), { p: [0, 0.95, 0.38], c: C[0], c2: C[1], ch: 's', jit: 0.02 });
    b.add(K.sph(0.17, 8, 6), { p: [0, 0.88, 0.62], s: [1, 0.8, 1], c: C[1], ch: 's', jit: 0 });
    for (const x of [-0.12, 0.12]) {
      b.add(K.sph(0.06, 6, 4), { p: [x, 1.05, 0.62], c: 0x1a1e26, ch: 's', jit: 0 });
      b.add(K.cone(0.05, 0.18, 5), { p: [x, 1.25, 0.3], r: [-0.4, 0, 0], c: 0xf3ecdc, ch: 's', jit: 0 });
    }
    b.add(K.cone(0.12, 0.6, 6), { p: [0, 0.5, -0.65], r: [-1.9, 0, 0], c: C[0], ch: 's' });
    for (const x of [-0.22, 0.22]) b.add(K.cyl(0.08, 0.1, 0.3, 5), { p: [x, 0.15, 0.05], c: C[0], ch: 's' });
    const a = K.make(7782);
    for (const s of [-1, 1])
      a.add(K.box(0.5, 0.04, 0.32), { p: [s * 0.42, 0.85, -0.05], r: [0, 0, s * 0.4], c: C[1], ch: 's', jit: 0 });
    parts.push({ name: 'ailes', b: a, pivot: [0, 0.85, 0], anim: [{ k: 'scl', axis: 'x', amp: 0.25, sp: 3 }] });
    return { parts, bake: { ground: 0, groundH: 0 } };
  };
}
