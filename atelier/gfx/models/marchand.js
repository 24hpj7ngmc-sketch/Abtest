// LE MARCHAND — la boutique du Marchand céleste (MODELS['vil.marchand']) : une échoppe où l'on entre, posée sur un socle de pierre, son perron sous un auvent rayé.
// On y entre à pied : la porte (côté +Z) est grande ouverte, rideaux relevés ; dedans, le Marchand derrière son comptoir, ses étagères chargées au fond,
// et ce qu'il vend est exposé : les éclats de chacun des six héros dans un coffret ouvert sur son étal (trois le long de chaque mur), la bourse de départ sur le comptoir.
// ctx.lvl (1 à 6, le niveau du bâtiment) : 1 l'échoppe de planches, l'étal sous auvent · 2 la maison à colombages, l'enseigne pendue, le tapis
//   · 3 les vitrines, l'étage, les balances et les coffres · 4 la halle couverte et ses lanternes · 5 la caravane, l'entrepôt, les ballots, les tapis suspendus
//   · 6 le grand bazar doré : coupole, lustre, dorures, bannières des six éléments.
// En plus de la recette : articles (les sept places : h = n° du héros ou k = 'boost', x, y, z, plaque [x, y, z, ry, inclinaison], a = points d'où on le regarde),
//   col (obstacles au sol : cercles [x, z, r]), marche (sols où l'on marche : [x0, x1, z0, z1, hauteur en z0, hauteur en z1]), porte [x, z], npc [x, z, y] (le Marchand), lab [x, y, z], rad.
// MODELS['mar.articles'] : ce qui est exposé (ctx.st = l'élément des six héros, ctx.bo = 1 si la bourse est prête) : éclats et cristal flottant, bourse, cônes de lumière.
{
  const { PAL } = K,
    PI = Math.PI;
  const BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    PLAN = PAL.plank,
    POU = 0x4a3220,
    POUL = 0x6b4a2c,
    END = 0xeedfc0,
    ENDL = 0xfaf1dc,
    PIE = PAL.stone,
    PIEL = PAL.stoneL,
    PIED = PAL.stoneD,
    BRIQ = 0x9a5a44,
    BRIQL = 0xb8735a,
    TUIL = 0xb5553a,
    TUILL = 0xd27350,
    TUILD = 0x8f3f2a,
    BARD = 0x77654f,
    BARDL = 0x9a876c,
    NUIT = 0x2c3a78,
    NUITL = 0x4a5aa8,
    ROUGE = PAL.cloth,
    ROUGED = PAL.clothD,
    CREME = PAL.cream,
    VIO = PAL.purple,
    VIOD = PAL.purpleD,
    VERT = 0x3f7d5a,
    VERTL = 0x5f9d72,
    OR = PAL.gold,
    ORD = PAL.goldD,
    ORL = 0xfff2c4,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    FER = PAL.iron,
    VITRE = 0xffd58a,
    VITREL = 0xfff0c8,
    VERRE = 0x0c1a22,
    VERREL = 0x1c3a48,
    TOILE = 0xb9a27a,
    TOILEL = 0xd8c69c,
    CORDE = PAL.rope,
    VELOURS = 0x8e1f2a,
    TAPIS = [
      [0x7a1f2a, 0xc0443c, 0xf0c070],
      [0x1f2f6a, 0x3f62b8, 0xf3e6c8],
      [0x24563c, 0x4f9a5c, 0xffcf5a],
      [0x4b2a6b, 0x8a5cc0, 0xf3e6c8]
    ];
  const ELK = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  // les mesures (repère du modèle, la porte côté +Z) : plancher FY, demi-largeur intérieure W, murs T, façade ZF (dedans) / ZO (dehors), fond ZB / ZBO,
  // hauteur des murs HM, porte (DP, DH), baies d'étal de la façade (BX0..BX1, BY0..BY1), socle et perron (PX, ZP), marches (SW, ZS), étage HE, toit HP, faîtage ZR
  const FY = 0.3,
    W = 4.0,
    T = 0.35,
    WC = W + T / 2,
    WO = W + T,
    ZF = 3.0,
    ZFC = ZF + T / 2,
    ZO = ZF + T,
    ZB = -3.6,
    ZBC = ZB - T / 2,
    ZBO = ZB - T,
    HM = 3.6,
    YC = FY + HM,
    DP = 0.95,
    DH = 2.6,
    BX0 = 1.75,
    BX1 = 3.45,
    BY0 = FY + 0.85,
    BY1 = FY + 2.3,
    PX = 4.6,
    PZ0 = ZBO - 0.25,
    ZP = 5.4,
    SW = 1.5,
    ZS = ZP + 0.9,
    HE = 2.3,
    HP = 2.2,
    ZR = (ZO + ZBO) / 2;
  // les sept articles : six étals d'éclats (trois le long de chaque mur, un par héros), la bourse de départ sur le comptoir, devant le Marchand
  const EX = 3.3,
    EZ = [1.6, 0.05, -1.5],
    ETY = FY + 0.8,
    CZ = -2.2,
    CY = FY + 1.0,
    NPC = [0, -2.9, FY],
    ARTICLES = [];
  for (let i = 0; i < 6; i++) {
    const sd = i < 3 ? -1 : 1,
      z = EZ[i % 3];
    ARTICLES.push({
      h: i,
      x: sd * EX,
      y: ETY,
      z,
      plaque: [sd * (EX - 0.53), FY + 0.6, z, -sd * (PI / 2), 0.62],
      a: [[sd * 1.95, z]]
    });
  }
  ARTICLES.push({ k: 'boost', x: 0.55, y: CY, z: CZ, plaque: [0.55, CY + 0.12, CZ + 0.31, 0, 0.9], a: [[0.4, -1.1]] });

  // pièce plate dans le plan d'un mur : contour [x, y] extrudé sur l'épaisseur th, centré sur le plan ; ry tourne le mur (0 = façade, π/2 = vers +X)
  const plaque = (b, contour, th, o) =>
    b.group({ p: o.p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
      b.add(K.prism(contour, th), { p: [0, 0, -th / 2], r: [PI / 2, 0, 0], s: [1, 1, -1], c: o.c, c2: o.c2, ch: o.ch, jit: o.jit })
    );
  // un panneau plat (deux triangles) de largeur w et hauteur h, tourné vers +Z puis par ry ; rx = π/2 : vers le bas (plafond)
  const pan = (b, p, w, h, o) =>
    b.group({ p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
      b.add(
        K.face([
          [-w / 2, -h / 2, 0],
          [w / 2, -h / 2, 0],
          [w / 2, h / 2, 0],
          [-w / 2, h / 2, 0]
        ]),
        { c: o.c, c2: o.c2, ch: o.ch, jit: o.jit === undefined ? 0 : o.jit }
      )
    );
  // un sol vu d'en haut : x0..x1, z0..z1 à la hauteur y
  const dalle = (b, x0, x1, z0, z1, y, c, jit) =>
    b.add(
      K.face([
        [x0, y, z1],
        [x1, y, z1],
        [x1, y, z0],
        [x0, y, z0]
      ]),
      { c, jit: jit || 0 }
    );
  const cintre = (r, y0, n) => {
    const P = [];
    for (let i = 0; i <= n; i++) {
      const t = PI - (PI * i) / n;
      P.push([r * Math.cos(t), y0 + r * Math.sin(t)]);
    }
    return P;
  };
  const baie = (w, hs, n) => [[w / 2, 0], ...cintre(w / 2, hs, n).reverse(), [-w / 2, 0]];
  const etoile = (r1, r0, n) => {
    const S = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i * PI) / n,
        r = i % 2 ? r0 : r1;
      S.push([Math.sin(a) * r, Math.cos(a) * r]);
    }
    return S;
  };
  // ---- les marchandises et le mobilier : tonneau, caisse, sac, ballot ficelé, fiole, pot, lanterne pendue, guirlande de lanternes, tapis
  const tonneau = (b, x, y, z, s, c) => {
    b.add(K.lathe([[0.27, 0], [0.33, 0.22], [0.35, 0.42], [0.33, 0.62], [0.27, 0.84], [0, 0.84]], 9), { p: [x, y, z], s: [s, s, s], c: c || BOISD, c2: BOIS, jit: 0.04 });
    for (const h of [0.15, 0.69]) b.add(K.cyl(0.335, 0.335, 0.05, 9, { open: true }), { p: [x, y + h * s, z], s: [s, 1, s], c: FER, jit: 0 });
  };
  const caisse = (b, x, y, z, a, ry, c) =>
    b.group({ p: [x, y, z], r: [0, ry || 0, 0] }, b => {
      b.add(K.box(a, a, a), { p: [0, a / 2, 0], c: c || PLAN, c2: BOISL, jit: 0.05 });
      for (const sd of [1, -1]) b.add(K.box(a + 0.02, 0.06, a + 0.02), { p: [0, a / 2 + sd * a * 0.32, 0], c: BOISD, jit: 0 });
    });
  const sac = (b, x, y, z, s, c) =>
    b.add(K.lathe([[0.22, 0], [0.3, 0.12], [0.3, 0.32], [0.2, 0.5], [0.08, 0.58], [0.11, 0.66], [0, 0.68]], 7), {
      p: [x, y, z],
      s: [s, s, s],
      c: c || TOILE,
      c2: TOILEL,
      jit: 0.06
    });
  const ballot = (b, x, y, z, w, h, d, ry, c) =>
    b.group({ p: [x, y, z], r: [0, ry || 0, 0] }, b => {
      b.add(K.box(w, h, d), { p: [0, h / 2, 0], c: c || TOILE, c2: TOILEL, jit: 0.05 });
      b.add(K.box(w + 0.03, h + 0.03, 0.05), { p: [0, h / 2, 0], c: CORDE, jit: 0 });
      b.add(K.box(0.05, h + 0.03, d + 0.03), { p: [0, h / 2, 0], c: CORDE, jit: 0 });
    });
  const fiole = (b, x, y, z, s, c, ch) => {
    b.add(K.lathe([[0.05, 0], [0.066, 0.06], [0.022, 0.14], [0.022, 0.2], [0, 0.2]], 5), {
      p: [x, y, z],
      s: [s, s, s],
      c,
      c2: K.mix(c, 0xffffff, 0.5),
      ch: ch || 's',
      jit: 0
    });
    b.add(K.box(0.05, 0.05, 0.05), { p: [x, y + 0.22 * s, z], s: [s, s, s], c: PLAN, jit: 0 });
  };
  const pot = (b, x, y, z, s, c, c2) =>
    b.add(K.lathe([[0.12, 0], [0.2, 0.1], [0.22, 0.22], [0.14, 0.34], [0.1, 0.38], [0.13, 0.42], [0, 0.42]], 7), {
      p: [x, y, z],
      s: [s, s, s],
      c,
      c2: c2 || K.mix(c, 0xffffff, 0.3),
      jit: 0.03
    });
  // lanterne de fer pendue à son crochet (x, y, z) ; le verre allumé est 0,47 m plus bas (à l'échelle s)
  const lanterne = (b, x, y, z, s, c, cf) =>
    b.group({ p: [x, y, z], s: [s, s, s] }, b => {
      b.add(K.box(0.03, 0.2, 0.03), { p: [0, -0.1, 0], c: cf || FER, jit: 0 });
      b.add(K.cone(0.17, 0.14, 4), { p: [0, -0.27, 0], r: [0, PI / 4, 0], c: cf || FER, ch: 's', jit: 0 });
      b.add(K.box(0.2, 0.26, 0.2), { p: [0, -0.47, 0], c: c || VITRE, c2: VITREL, ch: 'g', jit: 0 });
      b.add(K.box(0.25, 0.04, 0.25), { p: [0, -0.62, 0], c: cf || FER, jit: 0 });
    });
  // guirlande : une corde qui pend entre A et B (flèche sag), n lanternes de papier de couleur
  const LANT = [0xffb347, 0xff6a5c, 0x8fe6dc, 0xffe08a, 0xc89cff, 0x9be27a];
  const guirlande = (b, A, B, sag, n, k0) => {
    const P = [],
      at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sag * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t];
    for (let i = 0; i <= 6; i++) P.push(at(i / 6));
    b.add(K.tube(P, 0.015, 3, { open: true }), { c: CORDE, jit: 0 });
    for (let i = 1; i <= n; i++) {
      const q = at(i / (n + 1));
      b.add(K.oct(0.12), { p: [q[0], q[1] - 0.17, q[2]], s: [1, 1.3, 1], c: LANT[(i + (k0 || 0)) % LANT.length], ch: 'g', jit: 0 });
    }
  };
  // un tapis pendu (w × h, tourné par ry, face vers +Z) : bordure, champ, médaillon en losange, franges ; dbl : il se voit des deux côtés
  const tapis = (b, x, y, z, w, h, ry, k, dbl) =>
    b.group({ p: [x, y, z], r: [0, ry || 0, 0] }, b => {
      const [c0, c1, c2] = TAPIS[k % TAPIS.length];
      b.add(K.box(w, h, 0.03), { c: c0, jit: 0.02 });
      for (const sd of dbl ? [1, -1] : [1])
        b.group({ r: [0, sd > 0 ? 0 : PI, 0] }, b => {
          pan(b, [0, 0, 0.017], w - 0.16, h - 0.16, { c: c1, c2: K.shade(c1, 0.85), jit: 0.03 });
          b.add(
            K.face([
              [0, -h * 0.28, 0],
              [w * 0.3, 0, 0],
              [0, h * 0.28, 0],
              [-w * 0.3, 0, 0]
            ]),
            { p: [0, 0, 0.02], c: c2, jit: 0 }
          );
          b.add(
            K.face([
              [0, -h * 0.13, 0],
              [w * 0.14, 0, 0],
              [0, h * 0.13, 0],
              [-w * 0.14, 0, 0]
            ]),
            { p: [0, 0, 0.023], c: c0, jit: 0 }
          );
          for (const sy of [1, -1]) pan(b, [0, sy * (h / 2 - 0.2), 0.02], w - 0.3, 0.05, { c: c2 });
        });
      for (let i = 0; i < 5; i++) b.add(K.box(0.03, 0.1, 0.02), { p: [-w / 2 + 0.1 + (i * (w - 0.2)) / 4, -h / 2 - 0.05, 0], c: CREME, jit: 0 });
    });
  // un mur vu dans son repère (u le long du mur, y vers le haut, +z vers dehors ; o.p, o.ry le posent) : colombage (poteaux, lisses, écharpes)
  // ou, pour l'échoppe de planches, des couvre-joints verticaux
  const pans = (b, o, fn) => b.group({ p: o.p, r: [0, o.ry, 0] }, fn);
  const poteau = (b, u, y0, y1, c, ch) => b.add(K.box(0.15, y1 - y0, 0.07), { p: [u, (y0 + y1) / 2, 0.035], c, ch, jit: 0.03 });
  const lisse = (b, u0, u1, y, c, ch) => b.add(K.box(u1 - u0, 0.14, 0.07), { p: [(u0 + u1) / 2, y, 0.035], c, ch, jit: 0.03 });
  const echarpe = (b, u0, y0, u1, y1, c, ch) => {
    const l = Math.hypot(u1 - u0, y1 - y0);
    b.add(K.box(0.12, l, 0.06), { p: [(u0 + u1) / 2, (y0 + y1) / 2, 0.03], r: [0, 0, -Math.atan2(u1 - u0, y1 - y0)], c, ch, jit: 0.03 });
  };
  const lattes = (b, u0, u1, y0, y1, c) => {
    for (let u = u0 + 0.22; u < u1 - 0.1; u += 0.46) b.add(K.box(0.07, y1 - y0, 0.04), { p: [u, (y0 + y1) / 2, 0.02], c, jit: 0.04 });
  };
  // un pan de colombage plein de u0 à u1, de y0 à y1 : poteaux tous les 1,4 m environ, lisse d'allège, écharpes (croix de Saint-André dans l'allège)
  const colombage = (b, u0, u1, y0, y1, c, ch) => {
    const n = Math.max(1, Math.round((u1 - u0) / 1.4)),
      ya = y0 + (y1 - y0) * 0.36;
    for (let i = 0; i <= n; i++) poteau(b, u0 + 0.075 + (i * (u1 - u0 - 0.15)) / n, y0, y1, c, ch);
    lisse(b, u0, u1, y0 + 0.07, c, ch);
    lisse(b, u0, u1, y1 - 0.07, c, ch);
    lisse(b, u0, u1, ya, c, ch);
    for (let i = 0; i < n; i++) {
      const a = u0 + 0.075 + (i * (u1 - u0 - 0.15)) / n,
        e = u0 + 0.075 + ((i + 1) * (u1 - u0 - 0.15)) / n;
      if (i % 2 === 0) {
        echarpe(b, a, y0 + 0.12, e, ya - 0.06, c, ch);
        echarpe(b, e, y0 + 0.12, a, ya - 0.06, c, ch);
      } else echarpe(b, a, ya + 0.06, e, y1 - 0.12, c, ch);
    }
  };

  const marchand = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(711),
      d = K.make(712),
      en = K.make(713),
      col = [],
      cob = L >= 2,
      etg = L >= 3,
      dor = L >= 6,
      YR = etg ? YC + HE : YC,
      MUR = cob ? END : BOIS,
      MUR2 = cob ? ENDL : BOISL,
      BO = dor ? ORD : POU,
      BO2 = dor ? OR : POUL,
      BOch = dor ? 's' : 'm',
      TR = dor ? OR : LAI,
      TR2 = dor ? ORL : LAIL,
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };

    // ---- le socle de pierre (on y marche, à FY) et sa corniche, le plancher du perron, les deux marches
    b.add(K.box(2 * PX, FY, ZP - PZ0), { p: [0, FY / 2, (ZP + PZ0) / 2], c: PIED, c2: PIE, jit: 0.03 });
    b.add(K.box(2 * PX + 0.1, 0.07, ZP - PZ0 + 0.1), { p: [0, FY - 0.035, (ZP + PZ0) / 2], c: cob ? PIEL : PIE, jit: 0 });
    for (let i = 0; i < 8; i++) {
      const x0 = -PX + (i * 2 * PX) / 8;
      dalle(b, x0 + 0.02, x0 + (2 * PX) / 8 - 0.02, ZO, ZP - 0.04, FY + 0.005, i % 2 ? PLAN : K.shade(PLAN, 0.88), 0.03);
    }
    b.add(K.box(2 * SW, 0.2, 0.45), { p: [0, 0.1, ZP + 0.225], c: PIED, c2: PIEL, jit: 0.03 });
    b.add(K.box(2 * SW, 0.1, 0.45), { p: [0, 0.05, ZP + 0.675], c: PIED, c2: PIEL, jit: 0.03 });

    // ---- les murs : planches (niv. 1) ou colombage (dès le niv. 2) ; la façade percée de la porte et des deux baies d'étal
    const mur = (x, y, z, w, h, dz) => b.add(K.box(w, h, dz), { p: [x, y, z], c: MUR, c2: MUR2, jit: cob ? 0.015 : 0.05 });
    for (const sd of [1, -1]) {
      mur(sd * WC, FY + HM / 2, (ZO + ZBO) / 2, T, HM, ZO - ZBO);
      // façade : trumeau de la porte, allège et linteau de la baie, pile d'angle
      mur(sd * (DP + BX0) / 2, FY + HM / 2, ZFC, BX0 - DP, HM, T);
      mur(sd * (BX0 + BX1) / 2, (FY + BY0) / 2, ZFC, BX1 - BX0, BY0 - FY, T);
      mur(sd * (BX0 + BX1) / 2, (BY1 + YC) / 2, ZFC, BX1 - BX0, YC - BY1, T);
      mur(sd * (BX1 + WO) / 2, FY + HM / 2, ZFC, WO - BX1, HM, T);
      chaine(sd * WC, ZBC, sd * WC, ZFC, 0.5);
      chaine(sd * (DP + 0.42), ZFC, sd * WC, ZFC, 0.45);
    }
    mur(0, FY + HM / 2, ZBC, 2 * WO, HM, T);
    mur(0, (FY + DH + YC) / 2, ZFC, 2 * DP, YC - FY - DH, T);
    chaine(-WC, ZBC, WC, ZBC, 0.5);
    // dehors : planches et couvre-joints (niv. 1), ou le colombage sur l'enduit
    const LG = ZO - ZBO,
      murs = [
        { p: [0, 0, ZBO], ry: PI },
        { p: [WO, 0, ZR], ry: PI / 2 },
        { p: [-WO, 0, ZR], ry: -PI / 2 }
      ];
    for (const o of murs)
      pans(b, o, b => {
        const u = o.ry === PI ? WO : LG / 2;
        if (cob) colombage(b, -u, u, FY, YC, BO, BOch);
        else {
          lattes(b, -u, u, FY, YC, BOISD);
          for (const s of [1, -1]) poteau(b, s * (u - 0.08), FY, YC + 0.05, POU);
          lisse(b, -u, u, YC - 0.07, POU);
        }
      });
    pans(b, { p: [0, 0, ZO], ry: 0 }, b => {
      if (cob) {
        for (const u of [-WO + 0.075, -BX1 - 0.07, -BX0 + 0.07, -DP - 0.07, DP + 0.07, BX0 - 0.07, BX1 + 0.07, WO - 0.075]) poteau(b, u, FY, YC, BO, BOch);
        lisse(b, -WO, WO, YC - 0.07, BO, BOch);
        lisse(b, -DP - 0.14, DP + 0.14, FY + DH + 0.07, BO, BOch);
        for (const s of [1, -1]) {
          lisse(b, s > 0 ? DP : -WO, s > 0 ? WO : -DP, FY + 0.07, BO, BOch);
          lisse(b, s * BX0 - (s > 0 ? 0 : BX1 - BX0), s * BX0 + (s > 0 ? BX1 - BX0 : 0), BY0 - 0.07, BO, BOch);
          lisse(b, s * BX0 - (s > 0 ? 0 : BX1 - BX0), s * BX0 + (s > 0 ? BX1 - BX0 : 0), BY1 + 0.07, BO, BOch);
          echarpe(b, s * (BX1 + 0.08), FY + 0.14, s * (WO - 0.08), BY0 - 0.14, BO, BOch);
          echarpe(b, s * (BX1 + 0.08), YC - 0.14, s * (WO - 0.08), BY1 + 0.14, BO, BOch);
        }
      } else {
        for (const s of [1, -1]) {
          lattes(b, s > 0 ? BX1 : -WO, s > 0 ? WO : -BX1, FY, YC, BOISD);
          lattes(b, s > 0 ? DP : -BX0, s > 0 ? BX0 : -DP, FY, YC, BOISD);
          lattes(b, s > 0 ? BX0 : -BX1, s > 0 ? BX1 : -BX0, FY, BY0, BOISD);
          poteau(b, s * (WO - 0.08), FY, YC + 0.05, POU);
          poteau(b, s * (DP + 0.08), FY, FY + DH + 0.1, POU);
        }
        lisse(b, -WO, WO, YC - 0.07, POU);
        lisse(b, -DP - 0.15, DP + 0.15, FY + DH + 0.07, POU);
      }
    });
    // la porte : son encadrement, les rideaux relevés (rouge et crème, violet et or au niveau 6), le lambrequin
    {
      const zf = ZO + 0.05,
        R1 = dor ? VIO : ROUGE,
        R2 = dor ? OR : CREME;
      for (const sd of [1, -1]) {
        b.add(K.box(0.2, DH + 0.1, 0.12), { p: [sd * (DP + 0.04), FY + DH / 2, zf], c: BO, c2: BO2, ch: BOch, jit: 0 });
        d.add(K.box(0.36, DH - 0.1, 0.1), { p: [sd * (DP - 0.12), FY + DH / 2 + 0.05, ZF - 0.1], s: [1, 1, 1], c: R1, c2: K.shade(R1, 1.15), jit: 0.04 });
        d.add(K.torus(0.13, 0.025, 3, 8), { p: [sd * (DP - 0.12), FY + 1.25, ZF - 0.1], r: [PI / 2, 0, 0], c: TR, ch: 's', jit: 0 });
      }
      b.add(K.box(2 * DP + 0.5, 0.18, 0.16), { p: [0, FY + DH + 0.12, zf], c: BO, c2: BO2, ch: BOch, jit: 0 });
      for (let i = 0; i < 6; i++)
        d.add(K.face([[-0.17, 0, 0], [0.17, 0, 0], [0.17, -0.16, 0], [0, -0.26, 0], [-0.17, -0.16, 0]], { dbl: true }), {
          p: [-DP + 0.17 + (i * (2 * DP - 0.34)) / 5, FY + DH, ZF - 0.04],
          c: i % 2 ? R2 : R1,
          jit: 0
        });
    }
    // l'enseigne peinte au-dessus de l'auvent : la pièce d'or, la gemme, la fiole (dorée au niveau 6)
    b.group({ p: [0, FY + DH + 0.72, ZO + 0.06], r: [0.06, 0, 0] }, b => {
      b.add(K.box(2.3, 0.62, 0.06), { c: dor ? ORD : cob ? 0x2c3a78 : BOISL, c2: dor ? OR : cob ? 0x3c4c96 : BOISL, ch: dor ? 's' : 'm', jit: 0.04 });
      b.add(K.box(2.4, 0.07, 0.08), { p: [0, 0.31, 0], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.box(2.4, 0.07, 0.08), { p: [0, -0.31, 0], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(0.21, 0.21, 0.04, 12), { p: [0, 0, 0.04], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
      plaque(b, etoile(0.13, 0.06, 5), 0.03, { p: [0, 0, 0.065], c: ORD, ch: 's', jit: 0 });
      b.add(K.oct(0.13), { p: [-0.72, 0, 0.05], s: [1, 1.4, 0.5], c: PAL.crystal, c2: 0xffffff, ch: 's', jit: 0 });
      fiole(b, 0.72, -0.2, 0.05, 1.7, VIO);
    });
    // les baies d'étal de la façade : planche d'étal et volet relevé (niv. 1 et 2), puis vitrines en saillie (dès le niv. 3), marchandises dessus ou dedans
    for (const sd of [1, -1]) {
      const xc = (sd * (BX0 + BX1)) / 2,
        bw = BX1 - BX0;
      if (!etg) {
        b.add(K.box(bw + 0.2, 0.07, 0.6), { p: [xc, BY0 + 0.02, ZO + 0.27], c: PLAN, c2: BOISL, jit: 0.04 });
        for (const k of [-1, 1])
          b.add(K.box(0.06, 0.6, 0.06), { p: [xc + k * (bw / 2 - 0.1), BY0 - 0.24, ZO + 0.2], r: [0.75, 0, 0], c: BOISD, jit: 0 });
        b.group({ p: [xc, BY1 + 0.03, ZO + 0.02], r: [-1.92, 0, 0] }, b =>
          b.add(K.box(bw + 0.1, 0.62, 0.05), { p: [0, -0.31, 0], c: cob ? (sd > 0 ? VERT : 0x3f5f8d) : BOIS, c2: cob ? (sd > 0 ? VERTL : 0x5f7fad) : BOISL, jit: 0.03 })
        );
        // sur la planche : paniers de fruits d'un côté, pots et fioles de l'autre
        if (sd < 0) {
          for (let i = 0; i < 3; i++) {
            const x = xc - 0.55 + i * 0.55;
            b.add(K.cyl(0.2, 0.15, 0.14, 8, { open: true }), { p: [x, BY0 + 0.13, ZO + 0.3], c: CORDE, jit: 0.03 });
            for (let k = 0; k < 4; k++)
              b.add(K.ico(0.075, 0), {
                p: [x + Math.sin(k * 1.6) * 0.09, BY0 + 0.21 + (k === 3 ? 0.06 : 0), ZO + 0.3 + Math.cos(k * 1.6) * 0.09],
                c: [0xd9503f, 0xffb347, 0x9be27a][i],
                jit: 0.05
              });
          }
        } else {
          pot(b, xc - 0.55, BY0 + 0.06, ZO + 0.3, 0.8, 0xb5653a);
          pot(b, xc + 0.55, BY0 + 0.06, ZO + 0.3, 0.65, 0x3f6f9a);
          fiole(b, xc - 0.12, BY0 + 0.06, ZO + 0.33, 1.6, K.EL.eau.main);
          fiole(b, xc + 0.15, BY0 + 0.06, ZO + 0.25, 1.4, K.EL.feu.main);
        }
      } else {
        // la vitrine en saillie : soubassement, cadre, petits bois, auvent de cuivre ; dedans, des gemmes et des fioles qui brillent
        const z0 = ZO,
          z1 = ZO + 0.5,
          zm = (z0 + z1) / 2,
          y0 = BY0 - 0.15,
          y1 = BY1 + 0.15;
        b.add(K.box(bw + 0.3, 0.3, 0.6), { p: [xc, y0, zm], c: BO, c2: BO2, ch: BOch, jit: 0 });
        b.add(K.box(bw + 0.4, 0.12, 0.7), { p: [xc, y1 + 0.06, zm + 0.02], c: BO, c2: BO2, ch: BOch, jit: 0 });
        b.add(K.box(bw + 0.5, 0.06, 0.82), { p: [xc, y1 + 0.2, zm + 0.08], r: [0.25, 0, 0], c: dor ? OR : 0x5f9d8a, c2: dor ? ORL : 0x86c9b6, ch: 's', jit: 0 });
        pan(b, [xc, (y0 + y1) / 2 + 0.07, z1], bw, y1 - y0 - 0.15, { c: VERRE, c2: VERREL, ch: 'x' });
        for (const k of [-1, 1]) pan(b, [xc + k * (bw / 2), (y0 + y1) / 2 + 0.07, zm], 0.5, y1 - y0 - 0.15, { ry: k * (PI / 2), c: VERRE, c2: VERREL, ch: 'x' });
        for (let i = 0; i <= 3; i++) b.add(K.box(0.05, y1 - y0, 0.05), { p: [xc - bw / 2 + (i * bw) / 3, (y0 + y1) / 2, z1 + 0.01], c: BO, ch: BOch, jit: 0 });
        b.add(K.box(bw, 0.05, 0.05), { p: [xc, (y0 + y1) / 2 + 0.25, z1 + 0.01], c: BO, ch: BOch, jit: 0 });
        b.add(K.box(bw - 0.1, 0.05, 0.4), { p: [xc, y0 + 0.17, zm], c: VELOURS, c2: 0xb83a40, jit: 0 });
        for (let i = 0; i < 4; i++) {
          const x = xc - bw / 2 + 0.25 + i * ((bw - 0.5) / 3);
          if (i % 2) SH.gem(b, { p: [x, y0 + 0.32, zm], s: 0.2, c: K.EL[ELK[(i + (sd > 0 ? 3 : 0)) % 6]].main });
          else fiole(b, x, y0 + 0.2, zm, 1.7, K.EL[ELK[(i + (sd > 0 ? 2 : 5)) % 6]].main, 'g');
        }
      }
      // la planche d'étal, la vitrine : on ne la traverse pas en longeant la façade
      chaine(sd * (BX0 + 0.12), ZO + 0.22, sd * (BX1 - 0.12), ZO + 0.22, 0.36);
    }

    // ---- l'auvent rayé du perron (rouge et crème ; violet et or au niveau 6), son lambrequin, ses deux mâts ; un tonneau, des caisses, des sacs
    {
      const ya = FY + DH + 0.32,
        yb = 2.62,
        za = ZO + 0.02,
        zb = ZP + 0.12,
        l = Math.hypot(zb - za, ya - yb),
        th = Math.atan2(ya - yb, zb - za),
        n = 11,
        wb = (2 * PX - 0.1) / n,
        R1 = dor ? VIO : ROUGE,
        R2 = dor ? OR : CREME;
      for (let i = 0; i < n; i++)
        b.add(K.box(wb + 0.005, 0.04, l), {
          p: [-PX + 0.05 + (i + 0.5) * wb, (ya + yb) / 2, (za + zb) / 2],
          r: [th, 0, 0],
          c: i % 2 ? R2 : R1,
          ch: dor && i % 2 ? 's' : 'm',
          jit: 0.03
        });
      for (let i = 0; i < n; i++)
        b.add(K.face([[-wb / 2, 0, 0], [wb / 2, 0, 0], [wb / 2, -0.14, 0], [0, -0.27, 0], [-wb / 2, -0.14, 0]], { dbl: true }), {
          p: [-PX + 0.05 + (i + 0.5) * wb, yb - 0.01, zb + 0.01],
          c: i % 2 ? R1 : R2,
          jit: 0
        });
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.06, 0.075, yb + 0.25 - FY, 6), { p: [sd * (PX - 0.15), (FY + yb + 0.25) / 2, ZP - 0.05], c: BO, c2: BO2, ch: BOch, jit: 0 });
        if (dor) {
          b.add(K.lathe([[0.1, 0], [0.17, 0.1], [0.12, 0.24], [0.04, 0.36], [0, 0.42]], 8), { p: [sd * (PX - 0.15), yb + 0.25, ZP - 0.05], c: ORD, c2: ORL, ch: 's', jit: 0 });
        } else b.add(K.oct(0.08), { p: [sd * (PX - 0.15), yb + 0.3, ZP - 0.05], c: OR, ch: 's', jit: 0 });
        cerc(sd * (PX - 0.15), ZP - 0.05, 0.25);
      }
      // la poutre qui porte l'auvent contre la façade
      b.add(K.box(2 * PX, 0.12, 0.12), { p: [0, ya + 0.03, ZO + 0.06], c: BO, ch: BOch, jit: 0 });
    }
    tonneau(b, -PX + 0.42, FY, ZP - 0.5, 0.95);
    caisse(b, -PX + 0.45, FY, ZO + 0.75, 0.6, 0.2);
    caisse(b, -PX + 0.42, FY + 0.6, ZO + 0.73, 0.42, -0.3, BOISL);
    sac(b, PX - 0.45, FY, ZP - 0.45, 1.0);
    sac(b, PX - 0.38, FY, ZO + 0.75, 0.85, 0xa08a62);
    for (const [x, z] of [
      [-PX + 0.43, ZP - 0.5],
      [-PX + 0.45, ZO + 0.75],
      [PX - 0.42, ZP - 0.45],
      [PX - 0.4, ZO + 0.75]
    ])
      cerc(x, z, 0.4);
    // le tuyau de poêle (niv. 1) : la fumée du thé à la menthe
    if (!cob) {
      b.add(K.cyl(0.11, 0.11, 2.4, 7), { p: [2.6, YR + 1.2, -2.2], c: FER, c2: 0x5a646d, jit: 0 });
      b.add(K.cone(0.22, 0.2, 7), { p: [2.6, YR + 2.5, -2.2], c: FER, jit: 0 });
    }

    // ---- niveau 2 : l'enseigne pendue (pièce animée) sur sa potence de fer forgé, à l'angle gauche ; deux lanternes au pied des marches ; un banc ; des fleurs
    if (cob) {
      const xh = -WO - 0.05,
        yh = YC - 0.35,
        zh = ZO - 0.35;
      b.add(K.box(1.45, 0.07, 0.07), { p: [xh - 0.7, yh, zh], c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.box(0.06, 0.9, 0.06), { p: [xh - 0.3, yh - 0.35, zh], r: [0, 0, -0.85], c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.torus(0.18, 0.025, 3, 10), { p: [xh - 0.95, yh + 0.17, zh], c: dor ? OR : FER, ch: 's', jit: 0 });
      en.group({ p: [xh - 0.95, yh, zh] }, en => {
        for (const sx of [-0.42, 0.42]) en.add(K.box(0.03, 0.22, 0.03), { p: [sx, -0.11, 0], c: dor ? OR : FER, jit: 0 });
        en.add(K.box(1.1, 0.78, 0.07), { p: [0, -0.6, 0], c: dor ? ORD : 0x2c3a78, c2: dor ? OR : 0x3c4c96, ch: dor ? 's' : 'm', jit: 0.03 });
        en.add(K.box(1.18, 0.06, 0.09), { p: [0, -0.21, 0], c: dor ? OR : BOISD, ch: 's', jit: 0 });
        en.add(K.box(1.18, 0.06, 0.09), { p: [0, -0.99, 0], c: dor ? OR : BOISD, ch: 's', jit: 0 });
        for (const sz of [1, -1]) {
          en.add(K.cyl(0.22, 0.22, 0.03, 12), { p: [0, -0.6, sz * 0.05], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
          en.group({ r: [0, sz > 0 ? 0 : PI, 0] }, en => plaque(en, etoile(0.14, 0.06, 5), 0.02, { p: [0, -0.6, 0.075], c: ORD, ch: 's', jit: 0 }));
        }
      });
      // deux lanternes sur leur poteau au pied des marches, deux pots de fleurs
      for (const sd of [1, -1]) {
        const x = sd * (SW + 0.35),
          z = ZS - 0.35;
        b.add(K.box(0.32, 0.3, 0.32), { p: [x, 0.15, z], c: PIED, c2: PIE, jit: 0 });
        b.add(K.cyl(0.05, 0.07, 1.9, 6), { p: [x, 1.25, z], c: dor ? OR : FER, ch: 's', jit: 0 });
        b.add(K.box(0.28, 0.36, 0.28, 1.2, 1.2), { p: [x, 2.35, z], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        b.add(K.cone(0.26, 0.24, 4), { p: [x, 2.65, z], r: [0, PI / 4, 0], c: dor ? OR : FER, ch: 's', jit: 0 });
        cerc(x, z, 0.3);
        const zp = ZP - 0.3;
        pot(b, x, FY, zp, 0.9, 0xb5653a);
        for (let k = 0; k < 5; k++)
          b.add(K.ico(0.09, 0), { p: [x + Math.sin(k * 1.3) * 0.12, FY + 0.45 + (k % 2) * 0.06, zp + Math.cos(k * 1.3) * 0.12], c: [0xff6a5c, 0xffe08a, 0xc89cff][k % 3], jit: 0 });
        b.add(K.ico(0.15, 0), { p: [x, FY + 0.42, zp], c: 0x4f9a4c, jit: 0.05 });
        cerc(x, zp, 0.25);
      }
    }

    // ---- niveau 3 : l'étage en encorbellement (colombage, fenêtres allumées à volets, jardinières), ses consoles ; deux coffres sur le perron ; la girouette
    if (etg) {
      const ze = ZO + 0.25,
        zme = (ze + ZBO) / 2,
        LE = ze - ZBO;
      b.add(K.box(2 * WO + 0.1, HE, LE), { p: [0, YC + HE / 2, zme], c: END, c2: ENDL, jit: 0.015 });
      b.add(K.box(2 * WO + 0.2, 0.16, LE + 0.12), { p: [0, YC + 0.06, zme], c: BO, c2: BO2, ch: BOch, jit: 0 });
      for (let i = 0; i < 6; i++) b.add(K.box(0.14, 0.24, 0.34), { p: [-WO + 0.3 + (i * (2 * WO - 0.6)) / 5, YC - 0.1, ZO + 0.1], c: BO, ch: BOch, jit: 0 });
      const fen = (b, u, y) => {
        b.add(K.box(0.86, 1.06, 0.06), { p: [u, y, 0.06], c: BO, ch: BOch, jit: 0 });
        b.add(K.box(0.7, 0.9, 0.04), { p: [u, y, 0.09], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        b.add(K.box(0.05, 0.9, 0.05), { p: [u, y, 0.11], c: BO, ch: BOch, jit: 0 });
        b.add(K.box(0.7, 0.05, 0.05), { p: [u, y + 0.1, 0.11], c: BO, ch: BOch, jit: 0 });
        for (const k of [-1, 1]) b.add(K.box(0.4, 0.98, 0.05), { p: [u + k * 0.66, y, 0.07], c: 0x3f6f5a, c2: 0x5f8f72, jit: 0.03 });
        b.add(K.box(0.9, 0.18, 0.22), { p: [u, y - 0.6, 0.13], c: BOISD, jit: 0 });
        for (let k = 0; k < 5; k++) b.add(K.oct(0.085), { p: [u - 0.32 + k * 0.16, y - 0.47, 0.15], c: [0xff6a5c, 0xffe08a, 0xc89cff, 0xff9ad0, 0x9be27a][k], jit: 0 });
      };
      const y0 = YC + 0.08,
        y1 = YC + HE;
      pans(b, { p: [0, 0, ze + LE * 0], ry: 0 }, b => {
        colombage(b, -WO - 0.05, WO + 0.05, y0, y1, BO, BOch);
        for (const u of [-2.6, 0, 2.6]) fen(b, u, YC + 1.2);
      });
      for (const o of [
        { p: [0, 0, ZBO], ry: PI, u: WO + 0.05, f: [-1.8, 1.8] },
        { p: [WO + 0.05, 0, zme], ry: PI / 2, u: LE / 2, f: [-1.7, 1.7] },
        { p: [-WO - 0.05, 0, zme], ry: -PI / 2, u: LE / 2, f: [-1.7, 1.7] }
      ])
        pans(b, o, b => {
          colombage(b, -o.u, o.u, y0, y1, BO, BOch);
          for (const u of o.f) fen(b, u, YC + 1.2);
        });
      // un coffre ouvert sur son or, sur le perron
      {
        const x = -3.7,
          z = ZP - 0.5;
        b.add(K.box(0.7, 0.42, 0.46), { p: [x + 0.9, FY + 0.21, z], c: BOISD, c2: BOIS, jit: 0.03 });
        b.add(K.box(0.72, 0.06, 0.48), { p: [x + 0.9, FY + 0.12, z], c: TR, ch: 's', jit: 0 });
        b.group({ p: [x + 0.9, FY + 0.42, z - 0.23], r: [-1.9, 0, 0] }, b => b.add(K.box(0.7, 0.06, 0.46), { p: [0, 0.03, 0.23], c: BOISD, c2: BOIS, jit: 0 }));
        b.add(K.dome(0.3, 8, 2), { p: [x + 0.9, FY + 0.36, z], s: [1, 0.5, 0.7], c: ORD, c2: OR, ch: 's', jit: 0 });
        cerc(x + 0.9, z, 0.42);
      }
    }

    // ---- le toit à deux pans : bardeaux (niv. 1), tuiles (2 à 5), ardoise bleu nuit (6) ; le faîtage, les pignons, la cheminée de briques (dès le niv. 2)
    const zfr = etg ? ZO + 0.25 : ZO,
      zE = zfr + 0.45,
      zEb = ZBO - 0.45,
      RC = dor ? NUIT : cob ? TUIL : BARD,
      RC2 = dor ? NUITL : cob ? TUILL : BARDL,
      xl = WO + 0.45;
    for (const sd of [1, -1]) {
      const ze = sd > 0 ? zE : zEb,
        dz = Math.abs(ze - ZR),
        th = sd * Math.atan2(HP, dz),
        ln = Math.hypot(dz, HP);
      b.add(K.box(2 * xl, 0.22, ln + 0.05), { p: [0, YR + HP / 2, (ze + ZR) / 2], r: [th, 0, 0], c: RC, c2: RC2, jit: 0.035 });
      for (let i = 0; i < 5; i++) {
        const u = (i + 0.5) / 5.4,
          nz = Math.sin(Math.abs(th)) * sd,
          ny = Math.cos(th);
        b.add(K.box(2 * xl + 0.02, 0.07, 0.1), {
          p: [0, YR + HP * u + ny * 0.12, ze + (ZR - ze) * u + nz * 0.12],
          r: [th, 0, 0],
          c: dor ? 0x223060 : cob ? TUILD : 0x5f5040,
          jit: 0
        });
      }
      b.add(K.box(2 * xl + 0.06, 0.16, 0.08), { p: [0, YR - 0.06, ze + sd * 0.02], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
    }
    b.add(K.box(2 * xl + 0.1, 0.26, 0.26), { p: [0, YR + HP + 0.06, ZR], r: [PI / 4, 0, 0], c: dor ? OR : cob ? TUILD : BOISD, ch: dor ? 's' : 'm', jit: 0 });
    for (const sd of [1, -1])
      plaque(
        b,
        [
          [-(zfr - ZR), 0],
          [ZR - ZBO, 0],
          [ZR - ZBO, 0.22],
          [0, HP - 0.05],
          [-(zfr - ZR), 0.22]
        ],
        T,
        { p: [sd * WC, YR, ZR], ry: PI / 2, c: MUR, c2: MUR2, jit: 0.02 }
      );
    if (cob) {
      // les pignons à colombage : poinçon et deux arbalétriers
      for (const sd of [1, -1])
        pans(b, { p: [sd * (WC + T / 2), 0, ZR], ry: sd * (PI / 2) }, b => {
          poteau(b, 0, YR, YR + HP - 0.15, BO, BOch);
          for (const s of [1, -1]) echarpe(b, s * 1.6, YR + 0.1, 0, YR + HP - 0.3, BO, BOch);
        });
      b.add(K.box(0.62, HP + 1.0, 0.62), { p: [2.4, YR + (HP + 1.0) / 2 + 0.2, -2.3], c: BRIQ, c2: BRIQL, jit: 0.05 });
      b.add(K.box(0.78, 0.14, 0.78), { p: [2.4, YR + HP + 1.25, -2.3], c: dor ? OR : PIED, ch: dor ? 's' : 'm', jit: 0 });
    }
    let haut = YR + HP + 0.25;
    // la girouette (dès le niveau 3) : la pièce d'or et la flèche, sur le faîtage
    if (etg) {
      b.add(K.cyl(0.03, 0.04, 1.2, 5), { p: [-2.6, YR + HP + 0.7, ZR], c: FER, jit: 0 });
      b.add(K.cyl(0.2, 0.2, 0.03, 12), { p: [-2.6, YR + HP + 1.25, ZR], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
      b.add(K.box(0.9, 0.04, 0.04), { p: [-2.6, YR + HP + 0.95, ZR], c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.cone(0.08, 0.18, 4), { p: [-2.15, YR + HP + 0.95, ZR], r: [0, 0, -PI / 2], c: dor ? OR : FER, ch: 's', jit: 0 });
      haut = YR + HP + 1.5;
    }

    // ---- dedans : le plancher, le tapis (dès le niv. 2), le plafond à solives, les lanternes ; les murs de dedans (planches ou enduit)
    for (let i = 0; i < 10; i++) {
      const x0 = -W + (i * 2 * W) / 10;
      dalle(d, x0 + 0.01, x0 + (2 * W) / 10 - 0.01, ZB, ZF, FY + 0.01, i % 2 ? PLAN : K.shade(PLAN, 0.86), 0.03);
    }
    if (cob) {
      const [c0, c1, c2] = TAPIS[0];
      dalle(d, -1.25, 1.25, -1.6, 2.7, FY + 0.02, c0);
      dalle(d, -1.1, 1.1, -1.45, 2.55, FY + 0.025, c1);
      d.add(K.face([[0, FY + 0.03, 1.9], [0.75, FY + 0.03, 0.55], [0, FY + 0.03, -0.8], [-0.75, FY + 0.03, 0.55]]), { c: c2, jit: 0 });
      d.add(K.face([[0, FY + 0.035, 1.25], [0.35, FY + 0.035, 0.55], [0, FY + 0.035, -0.15], [-0.35, FY + 0.035, 0.55]]), { c: c0, jit: 0 });
    }
    {
      const yp = YC - 0.03;
      pan(d, [0, yp, (ZF + ZB) / 2], 2 * W, ZF - ZB, { rx: PI / 2, c: dor ? NUIT : cob ? 0xe2d2b0 : PLAN, c2: dor ? NUITL : undefined });
      for (let i = 0; i < 5; i++) d.add(K.box(0.18, 0.24, ZF - ZB), { p: [-W + 0.8 + i * 1.6, yp - 0.12, (ZF + ZB) / 2], c: BO, c2: BO2, ch: BOch, jit: 0.03 });
      d.add(K.box(2 * W, 0.3, 0.26), { p: [0, yp - 0.15, 0.2], c: BO, c2: BO2, ch: BOch, jit: 0.03 });
      if (dor)
        for (let i = 0; i < 18; i++)
          d.add(K.oct(0.07), { p: [-3.4 + (i % 6) * 1.36, yp - 0.02, -2.9 + Math.floor(i / 6) * 2.2 + (i % 2) * 0.5], s: [1, 0.3, 1], c: OR, ch: 'g', jit: 0 });
      // les lanternes pendues aux solives (colorées dès la halle, niv. 4)
      const LP = [
        [-1.6, 1.4],
        [1.6, 1.4],
        [-1.6, -1.0],
        [1.6, -1.0]
      ];
      LP.forEach((q, i) => {
        if (!cob && i > 1) return;
        lanterne(d, q[0], yp - 0.24, q[1], 1.1, L >= 4 ? LANT[i + 1] : VITRE, dor ? OR : FER);
      });
    }
    // dedans, un lambris bas le long des murs (planches sombres) et sa cimaise
    for (const sd of [1, -1]) {
      d.add(K.box(0.05, 0.9, ZF - ZB), { p: [sd * (W - 0.025), FY + 0.45, (ZF + ZB) / 2], c: BOISD, c2: BOIS, jit: 0.03 });
      d.add(K.box(0.08, 0.07, ZF - ZB), { p: [sd * (W - 0.04), FY + 0.93, (ZF + ZB) / 2], c: BO, ch: BOch, jit: 0 });
    }

    // ---- le comptoir (planches, puis peint, puis doré), son chemin violet à médaillon (dès le niv. 2) ; la balance et la cassette (dès le niv. 3)
    {
      const cw = 5.4;
      d.add(K.box(cw, 0.94, 0.56), { p: [0, FY + 0.47, CZ], c: cob ? 0x3b2a5b : BOISD, c2: cob ? 0x5a4488 : BOIS, jit: 0.03 });
      d.add(K.box(cw + 0.16, 0.08, 0.72), { p: [0, CY - 0.04, CZ + 0.02], c: dor ? OR : BOISL, c2: dor ? ORL : PLAN, ch: dor ? 's' : 'm', jit: 0.03 });
      d.add(K.box(cw + 0.06, 0.1, 0.6), { p: [0, FY + 0.05, CZ + 0.02], c: BO, ch: BOch, jit: 0 });
      if (!cob) for (let i = 0; i < 9; i++) d.add(K.box(0.05, 0.88, 0.03), { p: [-cw / 2 + 0.3 + i * ((cw - 0.6) / 8), FY + 0.47, CZ + 0.29], c: POU, jit: 0 });
      if (cob) {
        for (let i = 0; i < 4; i++) d.add(K.box(1.0, 0.6, 0.03), { p: [-2.0 + i * 1.33, FY + 0.5, CZ + 0.29], c: 0x2a1d44, c2: 0x4a3a78, jit: 0 });
        for (let i = 0; i < 4; i++)
          plaque(d, etoile(0.12, 0.05, 5), 0.02, { p: [-2.0 + i * 1.33, FY + 0.5, CZ + 0.31], c: TR, ch: 's', jit: 0 });
        d.add(K.box(1.2, 0.02, 0.74), { p: [0, CY + 0.01, CZ + 0.02], c: VIO, c2: VIOD, jit: 0 });
        d.add(K.box(1.2, 0.22, 0.02), { p: [0, CY - 0.1, CZ + 0.39], c: VIO, jit: 0 });
        d.add(K.box(1.22, 0.04, 0.03), { p: [0, CY - 0.2, CZ + 0.4], c: OR, ch: 's', jit: 0 });
      }
      if (etg) {
        // la balance de laiton : une gemme d'un côté, des pièces de l'autre
        d.group({ p: [1.7, CY, CZ - 0.05], r: [0, -0.3, 0] }, b => {
          b.add(K.cyl(0.1, 0.14, 0.04, 8), { p: [0, 0.02, 0], c: TR, ch: 's', jit: 0 });
          b.add(K.cyl(0.02, 0.025, 0.55, 5), { p: [0, 0.3, 0], c: TR, ch: 's', jit: 0 });
          b.add(K.box(0.76, 0.025, 0.025), { p: [0, 0.55, 0], r: [0, 0, 0.1], c: TR2, ch: 's', jit: 0 });
          for (const sd of [-1, 1]) {
            const yy = 0.55 + sd * 0.037 - 0.3;
            b.add(K.cyl(0.006, 0.006, 0.28, 3), { p: [sd * 0.37, yy + 0.15, 0], c: TR2, ch: 's', jit: 0 });
            b.add(K.cyl(0.14, 0.08, 0.04, 8), { p: [sd * 0.37, yy, 0], c: TR, ch: 's', jit: 0 });
            if (sd < 0) b.add(K.oct(0.07), { p: [-0.37, yy + 0.07, 0], s: [1, 1.4, 1], c: PAL.crystal, ch: 's', jit: 0 });
            else for (let k = 0; k < 3; k++) b.add(K.cyl(0.045, 0.045, 0.015, 6), { p: [0.37 + (k - 1) * 0.03, yy + 0.03 + k * 0.016, 0], c: OR, ch: 's', jit: 0 });
          }
        });
        // la cassette : petit coffre cerclé de laiton, couvercle bombé
        d.add(K.box(0.42, 0.24, 0.3), { p: [-1.7, CY + 0.12, CZ - 0.05], c: BOISD, c2: BOIS, jit: 0 });
        d.add(K.cyl(0.15, 0.15, 0.42, 8, { a0: 0 }), { p: [-1.7, CY + 0.24, CZ - 0.05], r: [0, 0, PI / 2], s: [1, 1, 1], c: BOISD, c2: BOIS, jit: 0 });
        for (const k of [-1, 1]) d.add(K.box(0.04, 0.42, 0.32), { p: [-1.7 + k * 0.15, CY + 0.2, CZ - 0.05], c: TR, ch: 's', jit: 0 });
      }
      // des piles de pièces sur le comptoir
      for (let k = 0; k < 5; k++) d.add(K.cyl(0.05, 0.05, 0.016, 7), { p: [-0.95 + (k % 2) * 0.02, CY + 0.01 + k * 0.016, CZ + 0.12], c: OR, ch: 's', jit: 0 });
      for (let k = 0; k < 3; k++) d.add(K.cyl(0.05, 0.05, 0.016, 7), { p: [-0.8, CY + 0.01 + k * 0.016, CZ - 0.06], c: OR, ch: 's', jit: 0 });
      chaine(-cw / 2 - 0.05, CZ, cw / 2 + 0.05, CZ, 0.45);
    }
    // ---- derrière le comptoir : les tonneaux des deux bouts, le grand buffet et ses étagères chargées (fioles, pots, gemmes, livres, rouleaux, sacs)
    for (const sd of [1, -1]) {
      tonneau(d, sd * 3.4, FY, -2.45, 1.0);
      d.add(K.cyl(0.34, 0.34, 0.05, 9), { p: [sd * 3.4, FY + 0.85, -2.45], c: BOISL, jit: 0 });
      fiole(d, sd * 3.3, FY + 0.87, -2.4, 1.6, sd > 0 ? K.EL.bois.main : K.EL.terre.main);
      cerc(sd * 3.4, -2.45, 0.5);
      sac(d, sd * 3.5, FY, -3.25, 0.9);
    }
    {
      const zs = ZB + 0.18,
        xs = 3.3;
      d.add(K.box(2 * xs, 0.95, 0.4), { p: [0, FY + 0.475, zs + 0.02], c: BOISD, c2: BOIS, jit: 0.03 });
      d.add(K.box(2 * xs + 0.08, 0.06, 0.46), { p: [0, FY + 0.98, zs + 0.03], c: BOISL, jit: 0 });
      for (let i = 0; i < 4; i++) d.add(K.box(1.4, 0.7, 0.03), { p: [-2.4 + i * 1.6, FY + 0.47, zs + 0.23], c: BOIS, c2: BOISL, jit: 0.03 });
      for (const sd of [1, -1]) d.add(K.box(0.08, 2.4, 0.36), { p: [sd * xs, FY + 2.15, zs], c: BOISD, jit: 0 });
      d.add(K.box(0.08, 2.4, 0.36), { p: [0, FY + 2.15, zs], c: BOISD, jit: 0 });
      d.add(K.box(2 * xs, 2.4, 0.04), { p: [0, FY + 2.15, ZB + 0.02], c: dor ? 0x3b2a5b : BOISD, c2: dor ? 0x5a4488 : BOIS, jit: 0.02 });
      const ys = [FY + 1.6, FY + 2.25, FY + 2.9];
      for (const y of ys) d.add(K.box(2 * xs, 0.05, 0.36), { p: [0, y, zs], c: dor ? OR : BOISL, ch: dor ? 's' : 'm', jit: 0 });
      d.add(K.box(2 * xs + 0.1, 0.1, 0.42), { p: [0, FY + 3.35, zs], c: BO, ch: BOch, jit: 0 });
      // ce qu'il y a sur les étagères : un motif qui se répète, décalé d'une planche à l'autre
      const YS = [FY + 1.0, ...ys];
      YS.forEach((y, j) => {
        for (let i = 0; i < 10; i++) {
          const x = -xs + 0.3 + i * ((2 * xs - 0.6) / 9),
            k = (i + j * 5) % 7;
          if (Math.abs(x) < 0.12) continue;
          if (j === 0 && Math.abs(x) < 0.9) continue;
          if (k === 0 || k === 3) fiole(d, x, y + 0.025, zs, 1.5 + (i % 3) * 0.25, K.EL[ELK[(i + j) % 6]].main, j > 1 ? 'g' : 's');
          else if (k === 1) pot(d, x, y + 0.025, zs, 0.6, [0xb5653a, 0x3f6f9a, 0x6a8a4a][(i + j) % 3]);
          else if (k === 2) SH.gem(d, { p: [x, y + 0.12, zs], s: 0.16, c: K.EL[ELK[(i * 2 + j) % 6]].main });
          else if (k === 4)
            for (let q = 0; q < 3; q++) d.add(K.box(0.07, 0.3 - q * 0.03, 0.22), { p: [x - 0.08 + q * 0.08, y + 0.17 - q * 0.015, zs], r: [0, 0, q === 2 ? -0.25 : 0], c: [ROUGED, 0x2f6a4a, VIOD][q], jit: 0 });
          else if (k === 5)
            for (let q = 0; q < 3; q++) d.add(K.cyl(0.04, 0.04, 0.3, 5), { p: [x, y + 0.07 + (q === 2 ? 0.07 : 0), zs - 0.08 + q * 0.07 - (q === 2 ? 0.035 : 0)], r: [0, 0, PI / 2], c: CREME, jit: 0 });
          else d.add(K.box(0.22, 0.16, 0.16), { p: [x, y + 0.105, zs], c: BOISD, c2: TR, jit: 0 });
        }
      });
    }

    // ---- les six étals d'éclats le long des murs : table (tréteaux, puis nappe), coffret ouvert (cerclé de fer, de laiton dès le niv. 3, d'or au niv. 6), pupitre de la plaque ;
    // dès le niveau 3, un dosseret et sa petite étagère au-dessus de chaque étal ; au niveau 5, un tapis pendu derrière
    for (const A of ARTICLES) {
      if (A.k) continue;
      const { x, z } = A,
        sd = Math.sign(x),
        cf = etg ? TR : FER,
        cfc = etg ? 's' : 'm';
      d.add(K.box(0.86, 0.06, 1.15), { p: [x, ETY - 0.03, z], c: BOISL, c2: PLAN, jit: 0.03 });
      for (const ax of [-1, 1])
        for (const az of [-1, 1]) d.add(K.box(0.07, ETY - FY - 0.06, 0.07), { p: [x + ax * 0.36, (FY + ETY - 0.06) / 2, z + az * 0.5], c: BOISD, jit: 0 });
      if (cob) {
        const nc = [ROUGE, 0x3f6fae, 0x2f7a4c, 0xcf9a5c, 0xc8a020, 0x3f8f88][A.h];
        d.add(K.box(0.03, 0.46, 1.17), { p: [x - sd * 0.445, ETY - 0.25, z], c: K.shade(nc, 0.75), c2: nc, jit: 0.03 });
        d.add(K.box(0.035, 0.05, 1.18), { p: [x - sd * 0.45, ETY - 0.47, z], c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
      }
      // le coffret ouvert : son couvercle penche vers le mur
      d.add(K.box(0.44, 0.26, 0.66), { p: [x, ETY + 0.13, z], c: BOISD, c2: BOIS, jit: 0.03 });
      for (const az of [-1, 1]) d.add(K.box(0.46, 0.27, 0.04), { p: [x, ETY + 0.135, z + az * 0.24], c: cf, ch: cfc, jit: 0 });
      d.add(K.box(0.46, 0.04, 0.68), { p: [x, ETY + 0.25, z], c: cf, ch: cfc, jit: 0 });
      d.group({ p: [x + sd * 0.22, ETY + 0.26, z], r: [0, 0, -sd * 1.95] }, b => {
        b.add(K.box(0.44, 0.06, 0.66), { p: [-sd * 0.22, 0.03, 0], c: BOISD, c2: BOIS, jit: 0 });
        for (const az of [-1, 1]) b.add(K.box(0.45, 0.07, 0.04), { p: [-sd * 0.22, 0.035, az * 0.24], c: cf, ch: cfc, jit: 0 });
      });
      // le pupitre de la plaque, incliné vers l'allée
      d.add(K.box(0.05, 0.32, 0.6), { p: [x - sd * 0.49, FY + 0.6, z], r: [0, 0, -sd * 0.62], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      if (etg) {
        d.add(K.box(0.05, 1.3, 1.2), { p: [sd * (W - 0.05), FY + 1.75, z], c: BO, c2: BO2, ch: BOch, jit: 0.02 });
        d.add(K.box(0.3, 0.05, 1.1), { p: [sd * (W - 0.2), FY + 2.25, z], c: BOISL, jit: 0 });
        fiole(d, sd * (W - 0.2), FY + 2.28, z - 0.3, 1.5, K.EL[ELK[(A.h + 2) % 6]].main, 'g');
        pot(d, sd * (W - 0.2), FY + 2.28, z + 0.25, 0.5, [0xb5653a, 0x3f6f9a, 0x6a8a4a][A.h % 3]);
      }
      if (L >= 5) tapis(d, sd * (W - 0.04), FY + 3.0, z, 1.25, 0.95, -sd * (PI / 2), A.h, false);
      chaine(x, z - 0.35, x, z + 0.35, 0.55);
    }

    // ---- niveau 4 : la halle couverte à droite (poteaux, appentis de tuiles, deux étals de marché, lanternes), les guirlandes de lanternes de papier
    if (L >= 4) {
      const x0 = WO,
        x1 = 7.0,
        z0 = -3.3,
        z1 = 2.6,
        yh0 = YC + 0.15,
        yh1 = 2.95,
        xm = (x0 + x1) / 2,
        th = Math.atan2(yh0 - yh1, x1 + 0.25 - x0),
        ln = Math.hypot(x1 + 0.25 - x0, yh0 - yh1);
      b.add(K.box(ln + 0.1, 0.18, z1 - z0 + 0.6), { p: [(x0 + x1 + 0.25) / 2, (yh0 + yh1) / 2 + 0.05, (z0 + z1) / 2], r: [0, 0, -th], c: RC, c2: RC2, jit: 0.035 });
      for (let i = 0; i < 4; i++) {
        const u = (i + 0.5) / 4.2;
        b.add(K.box(0.08, 0.06, z1 - z0 + 0.62), { p: [x0 + (x1 + 0.25 - x0) * u, yh0 + (yh1 - yh0) * u + 0.16, (z0 + z1) / 2], c: dor ? 0x223060 : TUILD, jit: 0 });
      }
      b.add(K.box(0.16, 0.22, z1 - z0 + 0.3), { p: [x1 - 0.05, yh1 - 0.12, (z0 + z1) / 2], c: BO, c2: BO2, ch: BOch, jit: 0 });
      b.add(K.box(0.14, 0.18, z1 - z0 + 0.3), { p: [x0 + 0.08, yh0 - 0.2, (z0 + z1) / 2], c: BO, ch: BOch, jit: 0 });
      const PZ = [2.45, 0.0, -2.0, -3.15];
      for (const z of PZ) {
        b.add(K.box(0.2, yh1 - 0.05, 0.2), { p: [x1 - 0.05, (yh1 - 0.05) / 2, z], c: BO, c2: BO2, ch: BOch, jit: 0.02 });
        b.add(K.box(0.32, 0.2, 0.32), { p: [x1 - 0.05, 0.1, z], c: PIED, jit: 0 });
        b.add(K.box(0.1, 0.9, 0.1), { p: [x1 - 0.35, yh1 - 0.45, z], r: [0, 0, -0.75], c: BO, ch: BOch, jit: 0 });
        cerc(x1 - 0.05, z, 0.25);
      }
      for (const z of [z1 - 0.15, z0 + 0.15]) b.add(K.box(x1 - x0, 0.16, 0.14), { p: [xm, yh1 - 0.1 + (yh0 - yh1) * 0.2, z], c: BO, ch: BOch, jit: 0 });
      // deux étals de marché : fruits et légumes, poteries et rouleaux d'étoffe
      for (const [z, k] of [
        [1.2, 0],
        [-1.55, 1]
      ]) {
        const x = x1 - 0.75;
        b.add(K.box(0.85, 0.07, 1.6), { p: [x, 0.82, z], c: BOISL, c2: PLAN, jit: 0.03 });
        for (const ax of [-1, 1]) for (const az of [-1, 1]) b.add(K.box(0.07, 0.8, 0.07), { p: [x + ax * 0.35, 0.4, z + az * 0.7], c: BOISD, jit: 0 });
        if (k === 0)
          for (let i = 0; i < 4; i++) {
            const zz = z - 0.6 + i * 0.4;
            b.add(K.cyl(0.18, 0.14, 0.14, 8, { open: true }), { p: [x, 0.93, zz], c: CORDE, jit: 0.03 });
            for (let q = 0; q < 4; q++)
              b.add(K.ico(0.07, 0), {
                p: [x + Math.sin(q * 1.6) * 0.08, 0.99 + (q === 3 ? 0.06 : 0), zz + Math.cos(q * 1.6) * 0.08],
                c: [0xd9503f, 0xffb347, 0x9be27a, 0xc89cff][i],
                jit: 0.05
              });
          }
        else {
          pot(b, x - 0.15, 0.86, z - 0.5, 0.9, 0xb5653a);
          pot(b, x + 0.1, 0.86, z - 0.1, 0.7, 0x3f6f9a);
          for (let q = 0; q < 3; q++) b.add(K.cyl(0.11, 0.11, 0.75, 7), { p: [x - 0.05, 0.97 + (q === 2 ? 0.19 : 0), z + 0.3 + q * 0.2 - (q === 2 ? 0.3 : 0)], r: [0, 0, PI / 2], c: [VIO, ROUGE, 0x3f8f88][q], c2: K.mix([VIO, ROUGE, 0x3f8f88][q], 0xffffff, 0.25), jit: 0.03 });
        }
        chaine(x, z - 0.6, x, z + 0.6, 0.5);
        lanterne(b, x - 0.6, yh1 + 0.35, z, 1.1, LANT[k * 2]);
      }
      // les guirlandes : devant l'auvent, le long de la halle
      guirlande(b, [-PX + 0.15, 2.85, ZP - 0.05], [PX - 0.15, 2.85, ZP - 0.05], 0.4, 11, 0);
      guirlande(b, [x1 - 0.05, yh1, z1 - 0.05], [x1 - 0.05, yh1, z0 + 0.1], 0.35, 7, 3);
      guirlande(b, [PX - 0.15, 2.85, ZP - 0.05], [x1 - 0.05, yh1, z1 - 0.05], 0.25, 3, 1);
    }

    // ---- niveau 5 : la caravane à gauche (roulotte peinte, quatre roues, timon), l'entrepôt derrière à droite (palan, ballot pendu), ballots, tonneaux, tapis suspendus
    if (L >= 5) {
      const cx = -6.2,
        cz0 = -2.3,
        cz1 = 1.1,
        cw = 1.8,
        ya = 0.85,
        yb = 2.45,
        czm = (cz0 + cz1) / 2;
      b.add(K.box(cw + 0.1, 0.14, cz1 - cz0 + 0.2), { p: [cx, ya - 0.04, czm], c: BOISD, jit: 0 });
      b.add(K.box(cw, yb - ya, cz1 - cz0), { p: [cx, (ya + yb) / 2, czm], c: dor ? VIOD : ROUGED, c2: dor ? VIO : ROUGE, jit: 0.03 });
      for (const y of [ya + 0.12, yb - 0.08]) b.add(K.box(cw + 0.06, 0.08, cz1 - cz0 + 0.06), { p: [cx, y, czm], c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(cw / 2 + 0.12, cw / 2 + 0.12, cz1 - cz0 + 0.4, 10, { a0: 0 }), { p: [cx, yb, czm], r: [PI / 2, 0, 0], s: [1, 1, 0.62], c: dor ? 0x2c3a78 : 0x3f6f5a, c2: dor ? NUITL : 0x5f9d72, jit: 0.03 });
      for (let i = 0; i < 4; i++) b.add(K.torus(cw / 2 + 0.13, 0.03, 3, 10, PI), { p: [cx, yb, cz0 - 0.1 + i * ((cz1 - cz0 + 0.2) / 3)], s: [1, 0.62, 1], c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
      // la fenêtre allumée, l'étoile peinte, la porte de derrière et son escalier, le siège du cocher, le timon, le tuyau de poêle
      for (const sd of [1, -1]) {
        const xs = cx + sd * (cw / 2 + 0.02);
        b.group({ p: [xs, 0, czm], r: [0, sd * (PI / 2), 0] }, b => {
          b.add(K.box(0.6, 0.55, 0.04), { p: [0.55, 1.75, 0], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          b.add(K.box(0.7, 0.65, 0.03), { p: [0.55, 1.75, -0.01], c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
          plaque(b, etoile(0.28, 0.12, 5), 0.03, { p: [-0.75, 1.65, 0.02], c: OR, ch: 's', jit: 0 });
        });
      }
      b.add(K.box(0.7, 1.3, 0.05), { p: [cx, ya + 0.7, cz0 - 0.02], c: BOISD, c2: BOIS, jit: 0.03 });
      for (let k = 0; k < 3; k++) b.add(K.box(0.6, 0.05, 0.25), { p: [cx, ya - 0.25 - k * 0.22, cz0 - 0.18 - k * 0.2], c: BOIS, jit: 0 });
      b.add(K.box(1.2, 0.1, 0.5), { p: [cx, ya + 0.85, cz1 + 0.25], c: BOIS, jit: 0 });
      b.add(K.box(1.2, 0.5, 0.08), { p: [cx, ya + 1.1, cz1 + 0.03], c: BOISD, jit: 0 });
      b.add(K.box(0.08, 0.08, 1.6), { p: [cx, 0.55, cz1 + 0.8], r: [0.18, 0, 0], c: BOISD, jit: 0 });
      b.add(K.cyl(0.07, 0.07, 0.9, 6), { p: [cx + 0.5, yb + 0.8, cz0 + 0.6], c: FER, jit: 0 });
      for (const [wz, s] of [
        [cz0 + 0.55, 1],
        [cz1 - 0.6, 0.85]
      ])
        for (const sd of [1, -1]) {
          const wx = cx + sd * (cw / 2 + 0.1),
            r = 0.5 * s;
          b.add(K.torus(r, 0.05, 3, 12), { p: [wx, r, wz], r: [0, PI / 2, 0], c: dor ? OR : 0xb5653a, ch: dor ? 's' : 'm', jit: 0 });
          for (let k = 0; k < 3; k++) b.add(K.box(0.04, 2 * r, 0.05), { p: [wx, r, wz], r: [(k * PI) / 3, 0, 0], c: BOISD, jit: 0 });
          b.add(K.cyl(0.08, 0.08, 0.14, 6), { p: [wx, r, wz], r: [0, 0, PI / 2], c: FER, jit: 0 });
        }
      chaine(cx, cz0 - 0.3, cx, cz1 + 0.2, 1.0);
      cerc(cx, cz1 + 1.4, 0.25);
      // le porte-tapis devant la caravane : deux poteaux, la barre, deux tapis pendus ; deux tapis roulés contre la roulotte
      {
        const zt = 2.55,
          xa = -7.15,
          xb = -5.0;
        for (const x of [xa, xb]) {
          b.add(K.cyl(0.06, 0.07, 2.5, 6), { p: [x, 1.25, zt], c: BOISD, jit: 0 });
          cerc(x, zt, 0.22);
        }
        b.add(K.box(xb - xa + 0.2, 0.07, 0.07), { p: [(xa + xb) / 2, 2.45, zt], c: BOISD, jit: 0 });
        tapis(b, xa + 0.55, 1.6, zt, 0.95, 1.6, 0, 1, true);
        tapis(b, xb - 0.55, 1.6, zt, 0.95, 1.6, 0, 3, true);
        for (let k = 0; k < 2; k++)
          b.add(K.cyl(0.14, 0.14, 1.9, 8), { p: [cx + 0.95 + k * 0.08, 0.95, cz1 - 0.5 - k * 0.32], r: [0.25, 0, -0.18], c: TAPIS[k * 2][1], c2: TAPIS[k * 2][2], jit: 0.03 });
      }
      // l'entrepôt : deux niveaux de planches, toit de tuiles, porte charretière, porte haute et son palan, un ballot pendu
      {
        const ex0 = 2.0,
          ex1 = 5.2,
          ez0 = -6.0,
          ez1 = ZBO,
          eh = 6.4,
          exm = (ex0 + ex1) / 2,
          ezm = (ez0 + ez1) / 2;
        b.add(K.box(ex1 - ex0, eh, ez1 - ez0), { p: [exm, eh / 2, ezm], c: BOIS, c2: BOISL, jit: 0.04 });
        for (const o of [
          { p: [exm, 0, ez0], ry: PI, u: (ex1 - ex0) / 2 },
          { p: [ex1, 0, ezm], ry: PI / 2, u: (ez1 - ez0) / 2 }
        ])
          pans(b, o, b => {
            lattes(b, -o.u, o.u, 0.1, eh, BOISD);
            lisse(b, -o.u, o.u, eh / 2, POU);
          });
        for (const sd of [1, -1]) {
          const hd = (ez1 - ez0) / 2 + 0.2;
          b.add(K.box(ex1 - ex0 + 0.4, 0.18, Math.hypot(hd, 1.2) + 0.05), { p: [exm, eh + 0.6, ezm + (sd * hd) / 2], r: [sd * Math.atan2(1.2, hd), 0, 0], c: RC, c2: RC2, jit: 0.035 });
        }
        b.add(K.box(ex1 - ex0 + 0.45, 0.2, 0.2), { p: [exm, eh + 1.25, ezm], r: [PI / 4, 0, 0], c: dor ? OR : TUILD, ch: dor ? 's' : 'm', jit: 0 });
        plaque(b, [[-(ez1 - ezm), 0], [ez1 - ezm, 0], [0, 1.2]], 0.3, { p: [ex1 - 0.15, eh, ezm], ry: PI / 2, c: BOIS, c2: BOISL, jit: 0.03 });
        b.add(K.box(0.06, 2.4, 1.9), { p: [ex1 + 0.02, 1.25, ezm], c: BOISD, c2: BOIS, jit: 0.03 });
        b.add(K.box(0.07, 0.1, 2.0), { p: [ex1 + 0.04, 1.25, ezm], r: [0.9, 0, 0], c: POU, jit: 0 });
        for (const y of [3.4, eh - 1.45]) {
          b.add(K.box(0.05, 1.22, 1.12), { p: [ex1 + 0.005, y, ezm], c: POU, jit: 0 });
          b.add(K.box(0.04, 1.06, 0.96), { p: [ex1 + 0.02, y, ezm], c: 0x2a1d14, jit: 0 });
        }
        b.add(K.box(1.1, 0.16, 0.16), { p: [ex1 + 0.5, eh + 0.35, ezm], c: POU, jit: 0 });
        b.add(K.box(0.1, 0.7, 0.1), { p: [ex1 + 0.3, eh, ezm], r: [0, 0, 0.8], c: POU, jit: 0 });
        b.add(K.cyl(0.12, 0.12, 0.08, 8), { p: [ex1 + 0.95, eh + 0.2, ezm], r: [PI / 2, 0, 0], c: FER, jit: 0 });
        b.add(K.cyl(0.015, 0.015, 1.4, 3), { p: [ex1 + 1.0, eh - 0.55, ezm], c: CORDE, jit: 0 });
        ballot(b, ex1 + 1.0, eh - 1.85, ezm, 0.6, 0.6, 0.6, 0.3);
        if (dor) b.add(K.lathe([[0.12, 0], [0.2, 0.12], [0.14, 0.3], [0.05, 0.42], [0, 0.5]], 8), { p: [exm, eh + 1.25, ezm], c: ORD, c2: ORL, ch: 's', jit: 0 });
        chaine(ex0, ez0 + 0.4, ex1 - 0.4, ez0 + 0.4, 0.5);
        chaine(ex1 - 0.4, ez0 + 0.4, ex1 - 0.4, ez1, 0.5);
        // les ballots et les tonneaux au pied de l'entrepôt
        ballot(b, ex1 + 0.6, 0, ez1 - 0.45, 0.8, 0.6, 0.65, 0.2);
        ballot(b, ex1 + 0.55, 0.6, ez1 - 0.47, 0.6, 0.5, 0.55, -0.15, 0xa08a62);
        ballot(b, ex1 + 0.55, 0, ez1 - 1.3, 0.7, 0.55, 0.6, -0.3, 0xa08a62);
        tonneau(b, ex0 - 0.4, 0, ez0 + 0.35, 1.0);
        tonneau(b, ex0 - 1.05, 0, ez0 + 0.55, 0.9);
        for (const [x, z] of [
          [ex1 + 0.6, ez1 - 0.45],
          [ex1 + 0.55, ez1 - 1.3],
          [ex0 - 0.4, ez0 + 0.35],
          [ex0 - 1.05, ez0 + 0.55]
        ])
          cerc(x, z, 0.5);
      }
      // des ballots sur le perron et devant la halle
      ballot(b, 2.8, FY, ZP - 0.45, 0.75, 0.5, 0.55, 0.1);
      ballot(b, PX + 0.65, 0, 3.15, 0.8, 0.55, 0.6, -0.25);
      ballot(b, PX + 0.6, 0.55, 3.15, 0.6, 0.45, 0.5, 0.2, 0xa08a62);
      cerc(2.8, ZP - 0.45, 0.4);
      cerc(PX + 0.65, 3.15, 0.45);
      // deux tapis pendus au bord de la halle, côté dehors
      if (L >= 4) {
        tapis(b, 7.08, 2.05, 1.25, 1.0, 1.5, PI / 2, 2, true);
        tapis(b, 7.08, 2.05, -1.0, 1.0, 1.5, PI / 2, 0, true);
      }
    }

    // ---- niveau 6 : la coupole d'or sur son tambour à huit pans (fenêtres allumées), le croissant et l'étoile ; six bannières des éléments sur l'étage ; le lustre
    if (dor) {
      const yr = YR + HP,
        rt = 1.3,
        y0 = yr - 1.0,
        y1 = yr + 1.0;
      b.add(K.cyl(rt, rt, y1 - y0, 8, { a0: PI / 8 }), { p: [0, (y0 + y1) / 2, ZR], c: END, c2: ENDL, jit: 0.02 });
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4,
          ap = rt * Math.cos(PI / 8);
        b.group({ p: [0, 0, ZR], r: [0, a, 0] }, b => {
          plaque(b, baie(0.46, 0.55, 5), 0.06, { p: [0, yr + 0.05, ap + 0.01], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          b.add(K.box(0.12, y1 - y0, 0.12), { p: [rt * Math.sin(PI / 8), (y0 + y1) / 2, ap], r: [0, PI / 8, 0], c: OR, ch: 's', jit: 0 });
        });
      }
      b.add(K.cyl(rt + 0.15, rt + 0.15, 0.2, 8, { a0: PI / 8 }), { p: [0, y1 + 0.05, ZR], c: OR, c2: ORL, ch: 's', jit: 0 });
      const prof = [
        [rt + 0.02, 0],
        [rt + 0.28, 0.4],
        [rt + 0.22, 0.85],
        [rt * 0.8, 1.35],
        [0.5, 1.8],
        [0.22, 2.15],
        [0.08, 2.45],
        [0, 2.55]
      ];
      b.add(K.lathe(prof, 12), { p: [0, y1 + 0.15, ZR], c: ORD, c2: ORL, ch: 's', jit: 0.03 });
      for (let k = 0; k < 6; k++) {
        const a = (k * PI) / 3;
        b.add(K.tube(prof.slice(0, 7).map(q => [Math.sin(a) * (q[0] + 0.02), y1 + 0.15 + q[1], ZR + Math.cos(a) * (q[0] + 0.02)]), 0.035, 3, { open: true }), { c: ORL, ch: 's', jit: 0 });
      }
      const yf = y1 + 0.15 + 2.55;
      b.add(K.cyl(0.035, 0.05, 0.9, 6), { p: [0, yf + 0.4, ZR], c: OR, ch: 's', jit: 0 });
      b.add(K.sph(0.13, 8, 6), { p: [0, yf + 0.3, ZR], c: OR, ch: 's', jit: 0 });
      b.add(K.torus(0.28, 0.05, 3, 10, PI * 1.35), { p: [0, yf + 1.05, ZR], r: [0, 0, PI * 0.82], c: ORL, ch: 's', jit: 0 });
      plaque(b, etoile(0.14, 0.06, 5), 0.04, { p: [0, yf + 1.5, ZR], c: ORL, ch: 'g', jit: 0 });
      haut = yf + 1.7;
      // six bannières des éléments, entre les fenêtres de l'étage
      const ban = (x, y, z, el) => {
        const E = K.EL[el];
        b.add(K.box(0.6, 0.06, 0.06), { p: [x, y + 0.03, z], c: OR, ch: 's', jit: 0 });
        b.add(K.box(0.5, 1.4, 0.03), { p: [x, y - 0.7, z], c: E.dark, c2: E.main, jit: 0.02 });
        b.add(K.prism([[-0.25, 0], [0.25, 0], [0.25, -0.32], [0, -0.16], [-0.25, -0.32]], 0.03), { p: [x, y - 1.4, z - 0.015], r: [PI / 2, 0, 0], s: [1, 1, -1], c: E.dark, jit: 0 });
        b.add(K.oct(0.09), { p: [x, y - 0.5, z + 0.03], c: E.glow, ch: 'g', jit: 0 });
      };
      [-3.85, -1.3, 1.3, 3.85].forEach((x, i) => ban(x, YC + HE - 0.15, ZO + 0.36, ELK[[0, 1, 4, 5][i]]));
      ban(-WO - 0.12, YC + HE - 0.15, -1.6, 'bois');
      ban(WO + 0.12, YC + HE - 0.15, -1.6, 'terre');
      // le lustre : couronne d'or à deux étages de bougies, au-dessus de l'allée
      {
        const lx = 0,
          lz = 0.4,
          ly = YC - 1.05;
        d.add(K.cyl(0.02, 0.02, 0.75, 4), { p: [lx, ly + 0.62, lz], c: OR, ch: 's', jit: 0 });
        d.add(K.torus(0.62, 0.035, 3, 14), { p: [lx, ly, lz], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
        d.add(K.torus(0.36, 0.03, 3, 10), { p: [lx, ly + 0.3, lz], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
        d.add(K.lathe([[0.05, -0.3], [0.12, -0.15], [0.1, 0.05], [0.04, 0.3], [0, 0.32]], 8), { p: [lx, ly, lz], c: ORD, c2: ORL, ch: 's', jit: 0 });
        for (let k = 0; k < 4; k++) d.add(K.box(1.24, 0.025, 0.025), { p: [lx, ly, lz], r: [0, (k * PI) / 4, 0], c: OR, ch: 's', jit: 0 });
        for (const [n, r, y] of [
          [10, 0.62, ly],
          [6, 0.36, ly + 0.3]
        ])
          for (let k = 0; k < n; k++) {
            const a = (k * 2 * PI) / n,
              x = lx + Math.sin(a) * r,
              z = lz + Math.cos(a) * r;
            d.add(K.cyl(0.035, 0.035, 0.14, 5), { p: [x, y + 0.08, z], c: CREME, jit: 0 });
            d.add(K.oct(0.045), { p: [x, y + 0.2, z], s: [1, 1.6, 1], c: 0xffe08a, ch: 'g', jit: 0 });
          }
      }
    }

    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' }
    ];
    if (cob) parts.push({ name: 'enseigne', b: en, parent: 'body', pivot: [-WO - 1.0, YC - 0.35, ZO - 0.35], anim: [{ k: 'rot', axis: 'x', amp: 0.07, sp: 1.7 }] });
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      articles: ARTICLES,
      col,
      marche: [
        [-PX, PX, PZ0, ZP, FY + 0.01, FY + 0.01],
        [-SW, SW, ZP, ZS, FY, 0]
      ],
      porte: [0, ZS + 0.9],
      npc: NPC,
      lab: [0, haut + 1.5, ZR],
      rad: 8.5
    };
  };
  MODELS['vil.marchand'] = marchand;

  // ce qui est exposé : dans chaque coffret, un tas d'éclats à la couleur de l'élément choisi du héros, un grand cristal qui flotte au-dessus, un cône de lumière ;
  // sur le comptoir, la bourse de départ : ouverte, pleine de pièces, sur son plateau de velours ; prête (on l'emporte à la prochaine partie), fermée d'un cordon d'or
  MODELS['mar.articles'] = ctx => {
    const b = K.make(721),
      fl = K.make(722),
      st = ctx.st || [],
      cone = (x, y0, y1, z, r, c, op) =>
        b.add(K.cyl(0.08, r, y1 - y0, 12, { open: true }), { p: [x, (y0 + y1) / 2, z], c: K.shade(c, op || 0.12), c2: K.shade(c, (op || 0.12) * 2.4), ch: 'x', jit: 0 });
    for (const A of ARTICLES) {
      if (A.k) continue;
      const E = K.EL[st[A.h]] || K.EL.feu,
        { x, z } = A,
        y = ETY + 0.24;
      [
        [0, 0, 0.12, 0, 0],
        [0.1, 0.16, 0.09, 0.35, 0.2],
        [-0.08, -0.15, 0.1, -0.3, -0.25],
        [0.08, -0.05, 0.07, 0.5, 0.4],
        [-0.1, 0.12, 0.08, -0.45, 0.1],
        [0.02, 0.24, 0.06, 0.2, -0.5],
        [0.0, -0.25, 0.065, -0.2, 0.45]
      ].forEach((q, i) =>
        b.add(K.oct(q[2]), { p: [x + q[0], y + q[2] * 0.9, z + q[1]], r: [q[3], i, q[4]], s: [0.65, 1.7, 0.65], c: i % 3 ? E.main : E.dark, c2: i % 2 ? E.glow : E.light, ch: i === 0 ? 'g' : 's', jit: 0 })
      );
      for (let i = 0; i < 5; i++) b.add(K.oct(0.035), { p: [x + Math.sin(i * 2.4) * 0.14, y + 0.02, z + Math.cos(i * 2.4) * 0.22], c: E.light, ch: 'g', jit: 0 });
      fl.add(K.oct(0.15), { p: [x, ETY + 0.95, z], s: [0.72, 1.9, 0.72], c: E.main, c2: E.glow, ch: 's', jit: 0 });
      fl.add(K.oct(0.07), { p: [x, ETY + 0.95, z], s: [1, 1.6, 1], c: E.glow, ch: 'g', jit: 0 });
      fl.add(K.torus(0.28, 0.014, 3, 10), { p: [x, ETY + 0.95, z], r: [PI / 2 + 0.35, 0, 0.2], c: E.light, ch: 'g', jit: 0 });
      cone(x, ETY + 0.2, YC - 0.15, z, 0.62, E.main, 0.065);
      b.add(K.cyl(0.34, 0.34, 0.01, 10), { p: [x, ETY + 0.005, z], c: K.shade(E.main, 0.25), ch: 'x', jit: 0 });
    }
    // la bourse
    {
      const A = ARTICLES[6],
        x = A.x,
        y = CY,
        z = CZ - 0.06,
        cuir = 0x8a5a30,
        cuirL = 0xb07a44;
      b.add(K.box(0.8, 0.05, 0.44), { p: [x, y + 0.035, z], c: VELOURS, c2: 0xb83a40, jit: 0 });
      b.add(K.box(0.84, 0.02, 0.48), { p: [x, y + 0.02, z], c: OR, ch: 's', jit: 0 });
      // le pupitre de sa plaque, devant elle
      b.add(K.box(0.56, 0.04, 0.24), { p: [A.plaque[0], A.plaque[1] - 0.02, A.plaque[2] - 0.03], r: [0.9, 0, 0], c: ORD, ch: 's', jit: 0 });
      b.add(K.box(0.06, 0.12, 0.06), { p: [A.plaque[0], CY + 0.05, A.plaque[2] - 0.08], c: ORD, ch: 's', jit: 0 });
      if (!ctx.bo) {
        b.add(K.lathe([[0.16, 0], [0.25, 0.08], [0.27, 0.2], [0.22, 0.32], [0.17, 0.38], [0.2, 0.44], [0.23, 0.46]], 9), { p: [x, y + 0.05, z], c: cuir, c2: cuirL, jit: 0.05 });
        b.add(K.dome(0.2, 9, 2), { p: [x, y + 0.45, z], s: [1, 0.55, 1], c: ORD, c2: OR, ch: 's', jit: 0.05 });
        for (let k = 0; k < 9; k++) {
          const a = k * 0.7 + 0.3,
            r = 0.3 + (k % 3) * 0.04;
          b.add(K.cyl(0.05, 0.05, 0.014, 7), { p: [x + Math.sin(a) * r, y + 0.06 + (k % 2) * 0.012, z + Math.cos(a) * r * 0.55], r: [0.15 * (k % 3), 0, 0.2 * ((k + 1) % 2)], c: OR, ch: 's', jit: 0 });
        }
        b.add(K.torus(0.25, 0.022, 3, 10), { p: [x, y + 0.5, z], r: [PI / 2, 0, 0], c: CORDE, jit: 0 });
        cone(x, y + 0.1, YC - 0.15, z, 0.6, 0xffcf5a, 0.06);
      } else {
        b.add(K.lathe([[0.15, 0], [0.26, 0.1], [0.28, 0.24], [0.2, 0.38], [0.08, 0.46], [0.07, 0.5], [0.14, 0.58], [0.1, 0.62], [0, 0.6]], 9), { p: [x, y + 0.05, z], c: cuir, c2: cuirL, jit: 0.05 });
        b.add(K.torus(0.085, 0.03, 3, 8), { p: [x, y + 0.53, z], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
        for (const sd of [1, -1]) b.add(K.box(0.04, 0.22, 0.02), { p: [x + sd * 0.09, y + 0.42, z + 0.09], r: [0.2, 0, sd * 0.4], c: OR, ch: 's', jit: 0 });
        b.add(K.box(0.16, 0.1, 0.02), { p: [x + 0.13, y + 0.3, z + 0.25], r: [0.1, 0.3, 0.1], c: CREME, jit: 0 });
        b.add(K.cyl(0.13, 0.13, 0.03, 12), { p: [x, y + 0.24, z + 0.26], r: [PI / 2 - 0.2, 0, 0], c: OR, ch: 's', jit: 0 });
        plaque(b, etoile(0.08, 0.035, 5), 0.02, { p: [x, y + 0.24, z + 0.285], rx: -0.2, c: ORD, ch: 's', jit: 0 });
        cone(x, y + 0.1, YC - 0.15, z, 0.65, 0xffcf5a, 0.12);
      }
    }
    return {
      parts: [
        { name: 'body', b },
        { name: 'eclats', b: fl, parent: 'body', pivot: [0, ETY + 0.95, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.4 }] }
      ],
      bake: {}
    };
  };
}
