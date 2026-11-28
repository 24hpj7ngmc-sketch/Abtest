// LE MUSÉE — le musée du lobby (MODELS['vil.musee']) : un grand musée classique de marbre blanc, sur un soubassement, avec ses grandes marches.
// On y entre à pied : la porte (côté +Z) est ouverte, la grande galerie est praticable (dallage de marbre, murs rouges, verrière ou coupole) ;
// le butin du joueur y est exposé comme dans un vrai musée : huit artefacts dans leurs vitrines le long des murs, la Couronne au centre sous sa cloche de verre,
// les six Étoiles des héros dans leurs niches au fond (la Salle des Étoiles). Le modèle ne change jamais de place.
// ctx.lvl (1 à 6, le niveau du bâtiment) : 1 le cabinet de curiosités (stuc, tuiles, vitrines de bois) · 2 le marbre, la colonnade et le fronton sculpté, cordons rouges
//   · 3 les deux ailes et la galerie de peinture · 4 la coupole (tambour à huit pans, lanterne) · 5 les statues, les bassins et les bosquets · 6 les dorures, six bannières, le quadrige d'or.
// En plus de la recette : pieces (les quinze places : k = clé du butin ou et = n° de l'étoile, x, y, z, ry, plaque [x, y, z, ry, inclinaison], a = points d'où on la regarde),
//   col (obstacles au sol : cercles [x, z, r]), marche (sols où l'on marche : [x0, x1, z0, z1, hauteur en z0, hauteur en z1]), porte [x, z], lab [x, y, z], rad.
// MODELS['mus.pieces'] : ce qui est exposé (ctx.f = les clés trouvées, ctx.st = [élément, trouvée] des six étoiles, ctx.h = 1 sous la coupole) : artefacts ou voiles, étoiles, cônes de lumière.
{
  const { PAL } = K,
    PI = Math.PI;
  const MARB = 0xeee8dc,
    MARBL = 0xfbf8f1,
    MARBD = 0xd3cab9,
    MARBDD = 0xa9a092,
    STUC = 0xead7b2,
    STUCD = 0xcdb68e,
    TUIL = 0xb5553a,
    TUILL = 0xd27350,
    ARDO = 0x56657a,
    ARDOL = 0x7a8ba2,
    VERT = 0x4f9c8c,
    VERTL = 0x86c9b6,
    ROUGE = 0x7a2629,
    ROUGEL = 0x9c3634,
    VELOURS = 0x8e1f2a,
    BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    FER = PAL.iron,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    OR = PAL.gold,
    ORD = PAL.goldD,
    VERRE = 0x0c1a22,
    VITRE = 0xffd58a,
    CIEL = 0xd8ecff,
    EAU = 0x3f8fd0,
    BUIS = 0x3f7d3a,
    BUISL = 0x5c9c48;
  const ELK = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  // les mesures (repère du modèle, la porte côté +Z) : soubassement FY, demi-largeur intérieure W, murs T, façade ZF, fond ZB, hauteur des murs HM,
  // le soubassement (PW, PZ0, PZ1), les marches (SW, jusqu'en ZS), la porte (DP, DH), la colonnade (ZC), le centre de la coupole (ZD, demi-côté RD, tambour DRH)
  const FY = 0.75,
    W = 4.6,
    T = 0.6,
    WC = W + T / 2,
    WO = W + T,
    ZF = 4.6,
    ZI = ZF - T / 2,
    ZO = ZF + T / 2,
    ZB = -6.0,
    ZJ = ZB + T / 2,
    ZBO = ZB - T / 2,
    HM = 6.4,
    YC = FY + HM,
    PW = 5.45,
    PZ0 = -6.5,
    PZ1 = 6.7,
    SW = 2.6,
    ZS = PZ1 + 2.0,
    DP = 1.3,
    DH = 4.3,
    ZC = 6.05,
    ZD = -1.0,
    RD = 3.3,
    DRH = 4.1,
    HP = 2.0;
  // les quinze places : quatre vitrines le long de chaque mur, la Couronne au centre, les six étoiles au fond
  const VX = 3.6,
    VZ = [3.1, 1.3, -0.5, -2.3],
    GAU = ['feu', 'bois', 'elec', 'relique'],
    DRO = ['eau', 'terre', 'vent', 'sceau'],
    NX = [-4.0, -2.4, -0.8, 0.8, 2.4, 4.0],
    EZ = -5.05,
    EY = FY + 1.6,
    PIECES = [];
  for (const sd of [-1, 1])
    VZ.forEach((z, j) =>
      PIECES.push({
        k: (sd < 0 ? GAU : DRO)[j],
        x: sd * VX,
        y: FY + 0.96,
        z,
        ry: -sd * (PI / 2),
        plaque: [sd * (VX - 0.56), FY + 0.66, z, -sd * (PI / 2), 0.62],
        a: [[sd * (VX - 1.45), z]]
      })
    );
  PIECES.push({
    k: 'couronne',
    x: 0,
    y: FY + 1.2,
    z: ZD,
    ry: 0,
    plaque: [0, FY + 0.97, ZD + 1.26, 0, 0.6],
    a: [
      [0, ZD + 2.1],
      [0, ZD - 2.1]
    ]
  });
  NX.forEach((x, i) =>
    PIECES.push({ et: i, x, y: EY, z: EZ, ry: 0, plaque: [x, FY + 0.93, EZ + 0.33, 0, 0.55], a: [[x, -3.85]] })
  );
  // la couleur de chaque artefact (lumière, halo)
  const PCOL = {
    feu: K.EL.feu.main,
    eau: K.EL.eau.main,
    bois: K.EL.bois.main,
    terre: K.EL.terre.main,
    elec: K.EL.elec.main,
    vent: K.EL.vent.main,
    relique: 0xffcf5a,
    couronne: 0xffe08a,
    sceau: 0xff9d5c
  };
  // pièce plate dans le plan d'un mur : contour [x, y] extrudé sur l'épaisseur th, centré sur le plan ; ry tourne le mur (0 = façade)
  const plaque = (b, contour, th, o) =>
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
    );
  // un panneau plat (deux triangles) de largeur w et hauteur h, tourné vers +Z puis par ry (π/2 : vers +X) ; rx = π/2 : vers le bas (plafond)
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
  // un dallage vu d'en haut : x0..x1, z0..z1 à la hauteur y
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
  // une colonne ionique : base, fût cannelé (douze pans), chapiteau à volutes ; h = hauteur totale
  const colonne = (b, x, y, z, h, r, o) => {
    b.add(K.box(r * 2.6, 0.16, r * 2.6), { p: [x, y + 0.08, z], c: MARBD, jit: 0 });
    b.add(K.cyl(r * 1.12, r * 1.18, 0.1, 10), { p: [x, y + 0.21, z], c: MARB, jit: 0 });
    b.add(K.cyl(r * 0.9, r, h - 0.62, 10), { p: [x, y + 0.24 + (h - 0.62) / 2, z], c: MARBD, c2: MARBL, jit: 0.015 });
    b.add(K.box(r * 2.5, 0.12, r * 2.0), { p: [x, y + h - 0.32, z], c: o.cap, c2: o.cap2, ch: o.ch, jit: 0 });
    for (const sd of [1, -1])
      b.add(K.cyl(0.11, 0.11, r * 2.0, 6), {
        p: [x + sd * r * 1.15, y + h - 0.42, z],
        r: [PI / 2, 0, 0],
        c: o.cap,
        c2: o.cap2,
        ch: o.ch,
        jit: 0
      });
    b.add(K.box(r * 2.7, 0.14, r * 2.7), { p: [x, y + h - 0.07, z], c: MARB, c2: MARBL, jit: 0 });
  };
  // une figure de marbre (ou d'or) en robe : socle à part ; bras levé si br
  const figure = (b, x, y, z, ry, c, c2, ch, br) =>
    b.group({ p: [x, y, z], r: [0, ry, 0] }, b => {
      b.add(K.lathe([[0.3, 0], [0.27, 0.5], [0.19, 0.95], [0.16, 1.05]], 8), { c, c2, ch, jit: 0 });
      b.add(K.box(0.36, 0.42, 0.22, 0.85, 0.85), { p: [0, 1.25, 0], c, c2, ch, jit: 0 });
      b.add(K.ico(0.12, 0), { p: [0, 1.58, 0], c: c2, ch, jit: 0 });
      b.add(K.box(0.09, 0.5, 0.09), { p: [0.24, br ? 1.6 : 1.12, 0.03], r: [0, 0, br ? -0.35 : 0.12], c, c2, ch, jit: 0 });
      b.add(K.box(0.09, 0.48, 0.09), { p: [-0.23, 1.12, 0.05], r: [0.3, 0, -0.12], c, c2, ch, jit: 0 });
      if (br) b.add(K.torus(0.11, 0.025, 3, 8), { p: [0.33, 1.9, 0.03], c: c2, ch, jit: 0 });
    });
  // un lion couché, regardant devant lui (+Z)
  const lion = (b, x, y, z, c, c2, ch) =>
    b.group({ p: [x, y, z], r: [0, 0, 0] }, b => {
      b.add(K.box(0.5, 0.36, 1.05, 0.85, 0.9), { p: [0, 0.22, -0.1], c, c2, ch, jit: 0 });
      b.add(K.ico(0.3, 1), { p: [0, 0.48, 0.32], s: [1.1, 1.05, 0.95], c, c2, ch, jit: 0 });
      b.add(K.box(0.26, 0.24, 0.3, 0.9, 0.8), { p: [0, 0.48, 0.55], c: c2, ch, jit: 0 });
      for (const sd of [1, -1]) b.add(K.box(0.13, 0.1, 0.42), { p: [sd * 0.16, 0.05, 0.5], c, c2, ch, jit: 0 });
      b.add(K.tube([[0, 0.25, -0.62], [0.15, 0.12, -0.75], [0.25, 0.06, -0.55]], [0.05, 0.04, 0.03], 4), { c, ch, jit: 0 });
    });

  const musee = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(611),
      d = K.make(612),
      je = K.make(613),
      col = [],
      marb = L >= 2,
      dor = L >= 6,
      YP = marb ? YC + 0.6 : YC + 0.1,
      WL = marb ? MARBD : STUCD,
      WL2 = marb ? MARB : STUC,
      TR = dor ? OR : LAI,
      TR2 = dor ? 0xfff2c4 : LAIL,
      CAP = dor ? OR : MARB,
      CAP2 = dor ? 0xfff2c4 : MARBL,
      CAPch = dor ? 's' : 'm',
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };

    // ---- le soubassement de pierre (on y marche, à FY), sa corniche, les grandes marches et leurs deux socles
    b.add(K.box(2 * PW, FY, PZ1 - PZ0), { p: [0, FY / 2, (PZ1 + PZ0) / 2], c: MARBDD, c2: marb ? MARBD : 0xb9ab92, jit: 0.02 });
    b.add(K.box(2 * PW + 0.12, 0.1, PZ1 - PZ0 + 0.12), {
      p: [0, FY - 0.05, (PZ1 + PZ0) / 2],
      c: marb ? MARB : STUC,
      jit: 0
    });
    b.add(K.box(2 * PW + 0.16, 0.16, PZ1 - PZ0 + 0.16), { p: [0, 0.08, (PZ1 + PZ0) / 2], c: MARBDD, jit: 0 });
    for (let k = 0; k < 4; k++) {
      const h = FY - 0.15 * (k + 1);
      b.add(K.box(2 * SW, h, 0.5), { p: [0, h / 2, PZ1 + 0.25 + k * 0.5], c: MARBD, c2: marb ? MARBL : MARB, jit: 0.02 });
    }
    for (const sd of [1, -1]) {
      // les murs d'échiffre des marches, et le socle du bas (lion au niveau 5, curiosité au niveau 1)
      b.add(K.box(0.5, FY + 0.12, ZS - PZ1 - 0.6), {
        p: [sd * (SW + 0.25), (FY + 0.12) / 2, PZ1 + (ZS - PZ1 - 0.6) / 2],
        c: MARBD,
        c2: marb ? MARB : STUC,
        jit: 0.02
      });
      b.add(K.box(0.8, 0.95, 0.8), { p: [sd * (SW + 0.35), 0.475, ZS - 0.4], c: MARBD, c2: marb ? MARBL : STUC, jit: 0.02 });
      b.add(K.box(0.9, 0.1, 0.9), { p: [sd * (SW + 0.35), 0.98, ZS - 0.4], c: marb ? MARB : STUCD, jit: 0 });
      chaine(sd * (SW + 0.25), PZ1 + 0.1, sd * (SW + 0.25), ZS - 0.8, 0.3);
      cerc(sd * (SW + 0.35), ZS - 0.4, 0.55);
    }

    // ---- les murs : stuc (niv. 1) ou marbre, plinthe, cordon, corniche ; façade percée de la porte
    for (const sd of [1, -1]) {
      b.add(K.box(T, HM, ZO - ZBO), { p: [sd * WC, FY + HM / 2, (ZO + ZBO) / 2], c: WL, c2: WL2, jit: 0.02 });
      b.add(K.box(T + 0.16, 0.7, ZO - ZBO + 0.16), { p: [sd * WC, FY + 0.35, (ZO + ZBO) / 2], c: MARBDD, c2: MARBD, jit: 0.02 });
      b.add(K.box(T + 0.36, 0.34, ZO - ZBO + 0.36), {
        p: [sd * WC, YC - 0.12, (ZO + ZBO) / 2],
        c: dor ? ORD : MARBD,
        c2: dor ? OR : MARBL,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      b.add(K.box(T + 0.1, 0.12, ZO - ZBO + 0.1), { p: [sd * WC, YC - 0.75, (ZO + ZBO) / 2], c: WL2, jit: 0 });
      // dehors, le long des murs : pilastres (marbre) ou fenêtres aveugles à volets (stuc) ; les ailes (niv. 3) en cachent le milieu
      for (const z of [3.9, 1.5, -0.9, -3.3, -5.6]) {
        if (L >= 3 && z > -3.9 && z < 3.3) continue;
        if (marb) {
          b.add(K.box(0.14, HM - 1.3, 0.55), { p: [sd * (WO + 0.07), FY + 0.7 + (HM - 1.3) / 2, z], c: MARBD, c2: MARBL, jit: 0 });
          b.add(K.box(0.2, 0.25, 0.7), { p: [sd * (WO + 0.1), YC - 0.95, z], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
        }
      }
      for (const z of [2.7, 0.3, -2.1, -4.5]) {
        if (L >= 3 && z > -3.9 && z < 3.3) continue;
        plaque(b, baie(1.0, 1.7, 6), 0.1, {
          p: [sd * (WO + 0.02), FY + 1.9, z],
          ry: PI / 2,
          c: marb ? MARBDD : 0x6e5a40,
          c2: marb ? MARBD : 0x8a7454,
          jit: 0
        });
        if (!marb)
          for (const k of [1, -1])
            b.add(K.box(0.06, 2.0, 0.5), { p: [sd * (WO + 0.05), FY + 2.95, z + k * 0.78], c: 0x4f7a5a, c2: 0x6f9a70, jit: 0 });
      }
      chaine(sd * WC, ZBO + 0.1, sd * WC, ZO - 0.1, 0.5);
      // façade : un trumeau de chaque côté de la porte
      b.add(K.box(WO - DP, HM, T), { p: [sd * (DP + (WO - DP) / 2), FY + HM / 2, ZF], c: WL, c2: WL2, jit: 0.02 });
      b.add(K.box(WO - DP + 0.08, 0.7, T + 0.16), { p: [sd * (DP + (WO - DP) / 2 + 0.04), FY + 0.35, ZF], c: MARBDD, c2: MARBD, jit: 0.02 });
      chaine(sd * (DP + 0.5), ZF, sd * WO, ZF, 0.5);
    }
    b.add(K.box(2 * WO, HM, T), { p: [0, FY + HM / 2, ZB], c: WL, c2: WL2, jit: 0.02 });
    b.add(K.box(2 * WO + 0.16, 0.7, T + 0.16), { p: [0, FY + 0.35, ZB], c: MARBDD, c2: MARBD, jit: 0.02 });
    b.add(K.box(2 * WO + 0.36, 0.34, T + 0.36), {
      p: [0, YC - 0.12, ZB],
      c: dor ? ORD : MARBD,
      c2: dor ? OR : MARBL,
      ch: dor ? 's' : 'm',
      jit: 0
    });
    chaine(-WC, ZB, WC, ZB, 0.5);
    // au-dessus de la porte : le linteau, l'imposte vitrée (lumière chaude), l'encadrement mouluré, la corniche (et son petit fronton, dès le marbre)
    {
      const zf = ZO + 0.04;
      b.add(K.box(2 * DP, HM - DH, T), { p: [0, FY + DH + (HM - DH) / 2, ZF], c: WL, c2: WL2, jit: 0.02 });
      pan(b, [0, FY + DH + 0.55, zf + 0.01], 2 * DP - 0.3, 0.8, { c: VITRE, c2: 0xfff0c8, ch: 'g' });
      for (let i = 1; i < 5; i++) b.add(K.box(0.05, 0.8, 0.05), { p: [-DP + 0.15 + i * ((2 * DP - 0.3) / 5), FY + DH + 0.55, zf + 0.03], c: dor ? OR : FER, ch: 's', jit: 0 });
      for (const sd of [1, -1]) b.add(K.box(0.28, DH + 1.1, 0.16), { p: [sd * (DP + 0.14), FY + (DH + 1.1) / 2, zf], c: MARB, c2: MARBL, jit: 0 });
      b.add(K.box(2 * DP + 0.56, 0.24, 0.18), { p: [0, FY + DH + 1.12, zf], c: MARB, c2: MARBL, jit: 0 });
      b.add(K.box(2 * DP + 0.9, 0.18, 0.4), { p: [0, FY + DH + 1.33, zf + 0.12], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
      if (marb)
        plaque(
          b,
          [
            [-DP - 0.45, 0],
            [DP + 0.45, 0],
            [0, 0.6]
          ],
          0.3,
          { p: [0, FY + DH + 1.42, zf + 0.1], c: MARB, c2: MARBL, jit: 0 }
        );
      for (const sd of [1, -1]) b.add(K.box(0.1, DH, T), { p: [sd * (DP - 0.05), FY + DH / 2, ZF], c: MARBD, jit: 0 });
    }
    // les deux battants de la porte, ouverts à fond contre le mur de dedans (bois, puis bronze ; or au niveau 6)
    for (const sd of [1, -1]) {
      const x = sd * (DP + DP / 2 + 0.02),
        z = ZI - 0.08,
        c = marb ? (dor ? ORD : 0x6e4a26) : BOISD,
        c2 = marb ? (dor ? OR : LAI) : BOIS;
      d.add(K.box(DP - 0.04, DH - 0.06, 0.1), { p: [x, FY + DH / 2, z], c, c2, ch: marb ? 's' : 'm', jit: 0.02 });
      for (const y of [1.2, 2.6]) d.add(K.box(DP - 0.36, 1.0, 0.04), { p: [x, FY + y, z - 0.06], c: c2, ch: marb ? 's' : 'm', jit: 0 });
      d.add(K.torus(0.1, 0.025, 3, 8), { p: [x - sd * 0.4, FY + 1.9, z - 0.08], c: TR, ch: 's', jit: 0 });
    }

    // ---- le toit à deux pans (tuiles, puis ardoise), le pignon ; dès le marbre il s'avance jusqu'au fronton.
    // Sous la coupole (niv. 4), le corps du musée prend un toit-terrasse percé pour le tambour, bordé d'un parapet : le toit à deux pans ne couvre plus que la colonnade
    const zt = marb ? ZC + 0.45 : ZO + 0.45,
      zb = L >= 4 ? ZF - 0.3 : ZBO - 0.35,
      ex = WO + 0.4,
      al = Math.atan2(HP, ex),
      sl = Math.hypot(ex, HP);
    for (const sd of [1, -1]) {
      b.add(K.box(sl + 0.2, 0.26, zt - zb), {
        p: [(sd * ex) / 2, YP + HP / 2, (zt + zb) / 2],
        r: [0, 0, -sd * al],
        c: marb ? ARDO : TUIL,
        c2: marb ? ARDOL : TUILL,
        jit: 0.03
      });
      for (let i = 0; i < 4; i++) {
        const u = (i + 0.5) / 4.4;
        b.add(K.box(0.08, 0.1, zt - zb + 0.02), {
          p: [sd * ex * (1 - u) + sd * Math.sin(al) * 0.13, YP + HP * u + Math.cos(al) * 0.13, (zt + zb) / 2],
          r: [0, 0, -sd * al],
          c: marb ? 0x46546a : 0x9a4430,
          jit: 0
        });
      }
    }
    b.add(K.box(0.3, 0.3, zt - zb + 0.1), { p: [0, YP + HP + 0.05, (zt + zb) / 2], r: [0, 0, PI / 4], c: dor ? OR : marb ? FER : TUIL, ch: dor ? 's' : 'm', jit: 0 });
    if (L >= 4) {
      const a = RD + 0.45,
        y = YP + 0.1,
        z0 = ZBO - 0.1,
        z1 = ZF;
      b.add(K.box(2 * WO + 0.2, 0.2, ZD - a - z0), { p: [0, y, (z0 + ZD - a) / 2], c: MARBD, c2: 0xbdb4a4, jit: 0.02 });
      b.add(K.box(2 * WO + 0.2, 0.2, z1 - ZD - a), { p: [0, y, (z1 + ZD + a) / 2], c: MARBD, c2: 0xbdb4a4, jit: 0.02 });
      for (const sd of [1, -1]) b.add(K.box(WO + 0.1 - a, 0.2, 2 * a), { p: [(sd * (WO + 0.1 + a)) / 2, y, ZD], c: MARBD, c2: 0xbdb4a4, jit: 0.02 });
      const tg = a * Math.tan(PI / 8);
      for (let k = 0; k < 4; k++)
        b.group({ p: [0, 0, ZD], r: [0, (k * PI) / 2, 0] }, b =>
          b.add(
            K.face([
              [a, y + 0.1, tg],
              [tg, y + 0.1, a],
              [a, y + 0.1, a]
            ]),
            { c: 0xbdb4a4, jit: 0 }
          )
        );
      // le parapet du toit-terrasse (filet d'or au niveau 6)
      for (const sd of [1, -1]) b.add(K.box(0.3, 0.6, z1 - z0), { p: [sd * (WO - 0.05), y + 0.4, (z0 + z1) / 2], c: MARB, c2: MARBL, jit: 0 });
      b.add(K.box(2 * WO, 0.6, 0.3), { p: [0, y + 0.4, z0 + 0.15], c: MARB, c2: MARBL, jit: 0 });
      if (dor) {
        for (const sd of [1, -1]) b.add(K.box(0.34, 0.06, z1 - z0), { p: [sd * (WO - 0.05), y + 0.72, (z0 + z1) / 2], c: OR, ch: 's', jit: 0 });
        b.add(K.box(2 * WO, 0.06, 0.34), { p: [0, y + 0.72, z0 + 0.15], c: OR, ch: 's', jit: 0 });
      }
    }
    // les pignons : le fond, et la façade (stuc au niv. 1 ; dès le marbre, le fronton de la colonnade)
    if (marb) {
      for (const sd of [1, -1]) b.add(K.box(T, YP - YC, ZO - ZBO), { p: [sd * WC, (YC + YP) / 2, (ZO + ZBO) / 2], c: MARB, c2: MARBL, jit: 0 });
      for (const z of [ZF, ZB]) b.add(K.box(2 * WO, YP - YC, T), { p: [0, (YC + YP) / 2, z], c: MARB, c2: MARBL, jit: 0 });
    }
    for (const z of L >= 4 ? [ZF] : [ZB, ZF])
      plaque(
        b,
        [
          [-WO - 0.2, 0],
          [WO + 0.2, 0],
          [0, HP + 0.05]
        ],
        T,
        { p: [0, YP, z], c: WL, c2: WL2, jit: 0.02 }
      );
    if (!marb) {
      // niveau 1 : le cabinet de curiosités — un œil-de-bœuf au pignon, l'enseigne pendue, l'auvent de bois et les deux lanternes de la porte
      b.add(K.cyl(0.55, 0.55, 0.12, 12), { p: [0, YP + 0.85, ZO + 0.02], r: [PI / 2, 0, 0], c: MARBD, jit: 0 });
      b.add(K.cyl(0.42, 0.42, 0.14, 12), { p: [0, YP + 0.85, ZO + 0.03], r: [PI / 2, 0, 0], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
      for (const sd of [1, -1]) {
        b.add(K.box(0.1, 0.1, 1.2), { p: [sd * 1.75, FY + DH + 1.75, ZO + 0.6], r: [0.5, 0, 0], c: BOISD, jit: 0 });
        b.add(K.cyl(0.1, 0.13, 0.4, 6), { p: [sd * 1.85, FY + 2.6, ZO + 0.22], c: FER, ch: 's', jit: 0 });
        b.add(K.cyl(0.08, 0.08, 0.28, 6), { p: [sd * 1.85, FY + 2.6, ZO + 0.22], c: VITRE, ch: 'g', jit: 0 });
      }
      b.add(K.box(2 * DP + 1.4, 0.12, 1.4), { p: [0, FY + DH + 1.95, ZO + 0.62], r: [0.42, 0, 0], c: BOIS, c2: BOISL, jit: 0.03 });
      b.add(K.box(1.8, 0.7, 0.08), { p: [WO + 0.75, FY + 3.6, ZO - 0.3], c: BOISD, c2: BOIS, jit: 0.02 });
      b.add(K.box(1.2, 0.08, 0.08), { p: [WO + 0.55, FY + 4.2, ZO - 0.3], c: FER, jit: 0 });
      plaque(b, etoile(0.26, 0.11, 5), 0.1, { p: [WO + 0.75, FY + 3.6, ZO - 0.3], c: OR, ch: 's', jit: 0 });
      // les curiosités au pied des marches : une grande ammonite sur son présentoir, un globe céleste
      b.add(K.cyl(0.32, 0.4, 0.7, 6), { p: [-(SW + 0.35), 1.38, ZS - 0.4], c: BOISD, c2: BOIS, jit: 0.02 });
      b.group({ p: [-(SW + 0.35), 2.15, ZS - 0.4], r: [0, 0.5, 0] }, b => {
        for (let i = 0; i < 9; i++) {
          const a = i * 0.75,
            r = 0.08 + i * 0.045;
          b.add(K.torus(r, 0.03 + i * 0.012, 4, 8, 0.8), { r: [0, 0, a], c: 0xc9a77a, c2: 0xe8cfa2, jit: 0 });
        }
      });
      b.add(K.cyl(0.04, 0.06, 0.8, 5), { p: [SW + 0.35, 1.43, ZS - 0.4], c: LAI, ch: 's', jit: 0 });
      b.add(K.sph(0.36, 10, 7), { p: [SW + 0.35, 2.15, ZS - 0.4], c: 0x2c4a7a, c2: 0x5a8acb, jit: 0.04 });
      b.add(K.torus(0.42, 0.025, 3, 14), { p: [SW + 0.35, 2.15, ZS - 0.4], r: [0.4, 0, 0.3], c: LAIL, ch: 's', jit: 0 });
    }

    // ---- niveau 2 : la colonnade (six colonnes ioniques), l'entablement, le fronton sculpté et ses acrotères ; deux candélabres au pied des marches
    if (marb) {
      const XC = [-4.65, -3.1, -1.55, 1.55, 3.1, 4.65],
        hc = YC - FY - 0.55;
      for (const x of XC) {
        colonne(b, x, FY, ZC, hc, 0.27, { cap: CAP, cap2: CAP2, ch: CAPch });
        cerc(x, ZC, 0.42);
      }
      for (const sd of [1, -1])
        b.add(K.box(0.5, hc, 0.4), { p: [sd * (WO - 0.1), FY + hc / 2, ZO + 0.2], c: MARBD, c2: MARBL, jit: 0 });
      const ye = FY + hc;
      b.add(K.box(2 * PW, 0.42, 1.8), { p: [0, ye + 0.21, (ZC + ZO) / 2 + 0.25], c: MARBD, c2: MARB, jit: 0 });
      b.add(K.box(2 * PW + 0.1, 0.5, 0.3), { p: [0, ye + 0.67, ZC + 0.2], c: MARB, c2: MARBL, jit: 0 });
      b.add(K.box(2 * PW + 0.3, 0.22, 0.5), { p: [0, ye + 1.03, ZC + 0.25], c: dor ? OR : MARBD, c2: dor ? 0xfff2c4 : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      // la frise : des rosaces (d'or au niveau 6)
      for (let i = 0; i < 9; i++)
        b.add(K.cyl(0.11, 0.11, 0.06, 8), { p: [-4.8 + i * 1.2, ye + 0.67, ZC + 0.37], r: [PI / 2, 0, 0], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
      // le fronton : rampants, tympan creusé, son bas-relief (médaillon à l'étoile aux six gemmes, deux figures couchées, guirlandes)
      const yf = ye + 1.14,
        zf = ZC + 0.32;
      plaque(
        b,
        [
          [-PW - 0.15, 0],
          [PW + 0.15, 0],
          [0, YP + HP + 0.25 - yf]
        ],
        0.5,
        { p: [0, yf, zf - 0.1], c: MARB, c2: MARBL, jit: 0 }
      );
      plaque(
        b,
        [
          [-PW + 0.6, 0],
          [PW - 0.6, 0],
          [0, YP + HP - 0.25 - yf]
        ],
        0.1,
        { p: [0, yf + 0.18, zf + 0.12], c: 0xc9bfae, c2: MARBD, jit: 0 }
      );
      {
        const ym = yf + 0.95,
          zr = zf + 0.22;
        b.add(K.cyl(0.55, 0.55, 0.12, 14), { p: [0, ym, zr], r: [PI / 2, 0, 0], c: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
        plaque(b, etoile(0.42, 0.18, 6), 0.08, { p: [0, ym, zr + 0.06], c: dor ? 0xfff2c4 : MARB, ch: dor ? 's' : 'm', jit: 0 });
        ELK.forEach((el, i) => {
          const a = (i * PI) / 3;
          b.add(K.oct(0.07), { p: [Math.sin(a) * 0.42, ym + Math.cos(a) * 0.42, zr + 0.12], c: K.EL[el].main, ch: 'g', jit: 0 });
        });
        for (const sd of [1, -1]) {
          b.group({ p: [sd * 2.1, yf + 0.38, zr], r: [0, 0, -sd * 0.18] }, b => {
            b.add(K.box(1.5, 0.26, 0.2, 0.7, 1), { p: [sd * 0.2, 0, 0], c: MARBL, jit: 0 });
            b.add(K.sph(0.14, 8, 6), { p: [-sd * 0.62, 0.24, 0], c: MARBL, jit: 0 });
            b.add(K.box(0.5, 0.3, 0.18), { p: [-sd * 0.4, 0.18, 0], r: [0, 0, sd * 0.4], c: MARBL, jit: 0 });
          });
          b.add(K.torus(0.5, 0.06, 3, 8, PI), { p: [sd * 1.0, ym - 0.05, zr], r: [0, 0, PI], c: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
          b.add(K.box(0.42, 0.3, 0.16, 0.7, 1), { p: [sd * 3.6, yf + 0.25, zr], c: MARBL, jit: 0 });
        }
      }
      // les acrotères : palmettes au sommet et aux angles
      const palm = [
        [-0.3, 0],
        [0.3, 0],
        [0.24, 0.3],
        [0.12, 0.5],
        [0, 0.62],
        [-0.12, 0.5],
        [-0.24, 0.3]
      ];
      plaque(b, palm, 0.12, { p: [0, YP + HP + 0.28, zf], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
      for (const sd of [1, -1]) plaque(b, palm, 0.12, { p: [sd * PW, yf, zf], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
      // deux grands candélabres au pied des marches (lanternes allumées)
      for (const sd of [1, -1]) {
        const x = sd * 4.15,
          z = 7.75;
        b.add(K.box(0.5, 0.4, 0.5), { p: [x, 0.2, z], c: MARBD, jit: 0 });
        b.add(K.cyl(0.07, 0.1, 2.6, 6), { p: [x, 1.7, z], c: dor ? OR : FER, ch: 's', jit: 0 });
        b.add(K.box(0.36, 0.5, 0.36, 1.25, 1.25), { p: [x, 3.2, z], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
        b.add(K.cone(0.3, 0.32, 4), { p: [x, 3.62, z], r: [0, PI / 4, 0], c: dor ? OR : FER, ch: 's', jit: 0 });
        cerc(x, z, 0.4);
      }
    }

    // ---- dedans : le dallage de marbre (damier), la plinthe de marbre, les murs rouges (ocre au niveau 1), la frise, les pilastres, les appliques
    {
      const nx = 8,
        nz = 8,
        dx = (2 * W) / nx,
        dz = (ZI - ZJ) / nz;
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++)
          dalle(d, -W + i * dx, -W + (i + 1) * dx, ZJ + j * dz, ZJ + (j + 1) * dz, FY + 0.02, (i + j) % 2 ? 0xbfb3a0 : MARBL, 0.02);
      // la rosace du centre, sous la coupole (une étoile de marbre sombre et d'or)
      d.add(K.prism(etoile(1.4, 0.6, 8), 0.02), { p: [0, FY + 0.02, ZD], c: dor ? OR : 0x8a7a68, ch: dor ? 's' : 'm', jit: 0 });
      const mur = marb ? ROUGE : 0xb08850,
        mur2 = marb ? ROUGEL : 0xc9a066,
        yh = FY + 1.1,
        yt = YC - 0.8;
      for (const sd of [1, -1]) {
        pan(d, [sd * (W - 0.01), (yh + yt) / 2, (ZI + ZJ) / 2], ZI - ZJ, yt - yh, { ry: -sd * (PI / 2), c: mur, c2: mur2 });
        d.add(K.box(0.06, 1.1, ZI - ZJ), { p: [sd * (W - 0.03), FY + 0.55, (ZI + ZJ) / 2], c: marb ? MARBD : BOISD, c2: marb ? MARB : BOIS, jit: 0 });
        d.add(K.box(0.1, 0.7, ZI - ZJ), { p: [sd * (W - 0.05), YC - 0.4, (ZI + ZJ) / 2], c: MARB, c2: MARBL, jit: 0 });
        d.add(K.box(0.14, 0.06, ZI - ZJ), { p: [sd * (W - 0.07), YC - 0.78, (ZI + ZJ) / 2], c: dor ? OR : 0xd9b46a, ch: 's', jit: 0 });
        // les pilastres entre les vitrines, une applique allumée sur chacun
        for (const z of [4.0, 2.2, 0.4, -1.4, -3.2, -5.4]) {
          d.add(K.box(0.14, HM - 1.5, 0.45), { p: [sd * (W - 0.07), FY + 1.1 + (HM - 1.9) / 2, z], c: MARBD, c2: MARBL, jit: 0 });
          d.add(K.box(0.2, 0.22, 0.58), { p: [sd * (W - 0.1), YC - 0.9, z], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
          if (z > -5)
            d.add(K.cone(0.09, 0.22, 5), { p: [sd * (W - 0.22), FY + 2.95, z], r: [PI, 0, 0], c: TR, ch: 's', jit: 0 }).add(K.oct(0.07), {
              p: [sd * (W - 0.22), FY + 3.15, z],
              s: [1, 1.5, 1],
              c: VITRE,
              ch: 'g',
              jit: 0
            });
        }
      }
      pan(d, [0, (yh + yt) / 2, ZJ + 0.01], 2 * W, yt - yh, { c: mur, c2: mur2 });
      d.add(K.box(2 * W, 1.1, 0.06), { p: [0, FY + 0.55, ZJ + 0.02], c: marb ? MARBD : BOISD, c2: marb ? MARB : BOIS, jit: 0 });
      for (const z of [ZJ + 0.04, ZI - 0.04]) d.add(K.box(2 * W, 0.7, 0.1), { p: [0, YC - 0.4, z], c: MARB, c2: MARBL, jit: 0 });
      // le mur de la façade, vu de dedans : de part et d'autre de la porte, et au-dessus
      for (const sd of [1, -1]) {
        const wx = W - DP - 0.28;
        pan(d, [sd * (W - wx / 2), (yh + yt) / 2, ZI - 0.01], wx, yt - yh, { ry: PI, c: mur, c2: mur2 });
        d.add(K.box(wx, 1.1, 0.06), { p: [sd * (W - wx / 2), FY + 0.55, ZI - 0.02], c: marb ? MARBD : BOISD, c2: marb ? MARB : BOIS, jit: 0 });
        d.add(K.box(0.28, DH + 0.3, 0.1), { p: [sd * (DP + 0.14), FY + (DH + 0.3) / 2, ZI - 0.04], c: MARB, c2: MARBL, jit: 0 });
      }
      pan(d, [0, (FY + DH + 0.3 + yt) / 2, ZI - 0.01], 2 * DP + 0.56, yt - FY - DH - 0.3, { ry: PI, c: mur, c2: mur2 });
      d.add(K.box(2 * DP + 0.56, 0.22, 0.1), { p: [0, FY + DH + 0.35, ZI - 0.04], c: MARB, c2: MARBL, jit: 0 });
      // le plafond à caissons ; sous la coupole (niv. 4) il s'ouvre en carré, les quatre pendentifs ferment les angles du tambour à huit pans
      const yp = YC - 0.02,
        cie = { rx: PI / 2, c: marb ? 0xe9dfc9 : 0xd8c49e };
      if (L >= 4) {
        pan(d, [0, yp, (ZD + RD + ZI) / 2], 2 * W, ZI - ZD - RD, cie);
        pan(d, [0, yp, (ZD - RD + ZJ) / 2], 2 * W, ZD - RD - ZJ, cie);
        for (const sd of [1, -1]) pan(d, [sd * (W + RD) / 2, yp, ZD], W - RD, 2 * RD, cie);
        const tg = RD * Math.tan(PI / 8);
        for (let k = 0; k < 4; k++)
          d.group({ p: [0, 0, ZD], r: [0, (k * PI) / 2, 0] }, b =>
            b.add(
              K.face([
                [RD, yp, tg],
                [RD, yp, RD],
                [tg, yp, RD]
              ]),
              { c: marb ? 0xe2d6bd : 0xd8c49e, jit: 0 }
            )
          );
      } else {
        pan(d, [0, yp, (ZI + ZJ) / 2], 2 * W, ZI - ZJ, cie);
        // la verrière du plafond : un grand panneau de lumière du jour, sa résille de fer
        pan(d, [0, yp - 0.06, ZD], 4.4, 5.4, { rx: PI / 2, c: CIEL, c2: 0xffffff, ch: 'g' });
        for (let i = 0; i <= 4; i++) d.add(K.box(0.06, 0.08, 5.4), { p: [-2.2 + i * 1.1, yp - 0.1, ZD], c: dor ? OR : FER, ch: 's', jit: 0 });
        for (let i = 0; i <= 5; i++) d.add(K.box(4.4, 0.08, 0.06), { p: [0, yp - 0.1, ZD - 2.7 + i * 1.08], c: dor ? OR : FER, ch: 's', jit: 0 });
      }
      for (const z of [ZD + RD, ZD - RD]) d.add(K.box(2 * W, 0.4, 0.3), { p: [0, yp - 0.2, z], c: MARB, c2: MARBL, jit: 0 });
      for (const sd of [1, -1]) d.add(K.box(0.3, 0.4, 2 * RD), { p: [sd * RD, yp - 0.2, ZD], c: MARB, c2: MARBL, jit: 0 });
    }

    // ---- les huit vitrines le long des murs : meuble (bois au niveau 1, marbre ensuite), cloche de verre cerclée de laiton, coussin de velours, pupitre de la plaque
    for (const P of PIECES) {
      if (P.et !== undefined || P.k === 'couronne') continue;
      const { x, z } = P,
        sd = Math.sign(x),
        y0 = FY + 0.02,
        mb = marb ? MARBD : BOISD,
        mb2 = marb ? MARB : BOIS,
        fr = marb ? TR : BOISD,
        fch = marb ? 's' : 'm';
      d.add(K.box(0.9, 0.84, 0.9), { p: [x, y0 + 0.42, z], c: mb, c2: mb2, jit: 0.02 });
      d.add(K.box(0.98, 0.07, 0.98), { p: [x, y0 + 0.86, z], c: fr, ch: fch, jit: 0 });
      d.add(K.box(0.98, 0.1, 0.98), { p: [x, y0 + 0.05, z], c: marb ? MARBDD : BOISD, jit: 0 });
      d.add(K.box(0.5, 0.06, 0.5), { p: [x, y0 + 0.92, z], c: VELOURS, c2: 0xb83a40, jit: 0 });
      for (const ax of [1, -1])
        for (const az of [1, -1]) d.add(K.box(0.05, 1.12, 0.05), { p: [x + ax * 0.45, y0 + 1.45, z + az * 0.45], c: fr, ch: fch, jit: 0 });
      d.add(K.box(0.98, 0.09, 0.98), { p: [x, y0 + 2.04, z], c: fr, c2: marb ? TR2 : BOIS, ch: fch, jit: 0 });
      d.add(K.box(0.86, 1.1, 0.86), { p: [x, y0 + 1.46, z], c: VERRE, c2: 0x1c3a48, ch: 'x', jit: 0 });
      // le pupitre de la plaque, incliné vers l'allée
      d.add(K.box(0.05, 0.34, 0.62), { p: [x - sd * 0.52, y0 + 0.64, z], r: [0, 0, -sd * 0.62], c: fr, ch: fch, jit: 0 });
      d.add(K.box(0.12, 0.3, 0.3), { p: [x - sd * 0.5, y0 + 0.4, z], c: mb, jit: 0 });
      cerc(x, z, 0.65);
    }
    // ---- la Couronne au centre : estrade ronde à deux marches, colonne cannelée, cloche de verre ; le pupitre de sa plaque devant
    {
      const y0 = FY + 0.02;
      d.add(K.cyl(1.05, 1.1, 0.14, 16), { p: [0, y0 + 0.07, ZD], c: MARBD, c2: MARB, jit: 0 });
      d.add(K.cyl(0.82, 0.85, 0.12, 16), { p: [0, y0 + 0.2, ZD], c: marb ? MARB : MARBD, c2: MARBL, jit: 0 });
      d.add(K.cyl(0.86, 0.86, 0.03, 16, { open: true }), { p: [0, y0 + 0.25, ZD], c: TR, ch: 's', jit: 0 });
      d.add(K.cyl(0.28, 0.32, 0.72, 12), { p: [0, y0 + 0.62, ZD], c: MARBD, c2: MARBL, jit: 0.01 });
      d.add(K.cyl(0.42, 0.36, 0.12, 12), { p: [0, y0 + 1.04, ZD], c: TR, c2: TR2, ch: 's', jit: 0 });
      d.add(K.box(0.56, 0.08, 0.56), { p: [0, y0 + 1.14, ZD], c: VELOURS, c2: 0xb83a40, jit: 0 });
      d.add(K.cyl(0.5, 0.5, 0.82, 14, { open: true }), { p: [0, y0 + 1.55, ZD], c: VERRE, c2: 0x1c3a48, ch: 'x', jit: 0 });
      d.add(K.dome(0.5, 14, 3), { p: [0, y0 + 1.96, ZD], c: 0x1c3a48, ch: 'x', jit: 0 });
      d.add(K.cyl(0.52, 0.52, 0.06, 14, { open: true }), { p: [0, y0 + 1.96, ZD], c: TR, ch: 's', jit: 0 });
      d.add(K.oct(0.08), { p: [0, y0 + 2.52, ZD], s: [1, 1.5, 1], c: TR, ch: 's', jit: 0 });
      d.add(K.box(0.07, 0.8, 0.07), { p: [0, y0 + 0.4, ZD + 1.32], c: TR, ch: 's', jit: 0 });
      d.add(K.box(0.6, 0.05, 0.36), { p: [0, y0 + 0.86, ZD + 1.3], r: [0.6, 0, 0], c: TR, ch: 's', jit: 0 });
      cerc(0, ZD, marb ? 1.5 : 1.15);
      if (!marb) cerc(0, ZD + 1.32, 0.3);
    }
    // ---- la Salle des Étoiles, au fond : six niches de marbre (leur fond prend la couleur du héros), six colonnettes ; l'inscription d'or au-dessus
    NX.forEach(x => {
      const y0 = FY + 0.02;
      for (const sd of [1, -1]) d.add(K.box(0.16, 2.7, 0.2), { p: [x + sd * 0.62, y0 + 1.35, ZJ + 0.1], c: MARB, c2: MARBL, jit: 0 });
      plaque(d, [...cintre(0.7, 0, 6), [0.78, 0], [0.78, 0.8], [-0.78, 0.8], [-0.78, 0]], 0.22, { p: [x, y0 + 2.7, ZJ + 0.1], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
      d.add(K.box(0.55, 0.16, 0.55), { p: [x, y0 + 0.08, EZ], c: MARBDD, jit: 0 });
      d.add(K.cyl(0.18, 0.22, 0.75, 8), { p: [x, y0 + 0.53, EZ], c: MARBD, c2: MARBL, jit: 0 });
      d.add(K.cyl(0.28, 0.2, 0.1, 8), { p: [x, y0 + 0.95, EZ], c: TR, c2: TR2, ch: 's', jit: 0 });
      d.add(K.box(0.5, 0.05, 0.22), { p: [x, y0 + 0.9, EZ + 0.33], r: [0.55, 0, 0], c: TR, ch: 's', jit: 0 });
      d.add(K.cyl(0.1, 0.1, 0.03, 6), { p: [x, YC - 0.04, EZ], c: 0xfff2c4, ch: 'g', jit: 0 });
      cerc(x, EZ, 0.42);
    });
    d.add(K.box(2 * W - 0.4, 0.16, 0.08), { p: [0, FY + 3.95, ZJ + 0.06], c: TR, c2: TR2, ch: 's', jit: 0 });
    if (marb) plaque(d, etoile(0.55, 0.24, 6), 0.08, { p: [0, FY + 5.0, ZJ + 0.06], c: TR, c2: TR2, ch: 's', jit: 0 });
    // les spots du plafond, au-dessus de chaque vitrine et de la Couronne
    for (const P of PIECES)
      if (P.et === undefined && !(P.k === 'couronne' && L >= 4))
        d.add(K.cyl(0.12, 0.08, 0.14, 6), { p: [P.x, YC - 0.08, P.z], c: 0xfff2c4, c2: TR, ch: 'g', jit: 0 });

    // ---- niveau 2 : les cordons de velours rouge (poteaux de laiton) devant les vitrines, autour de la Couronne, devant les étoiles
    if (marb) {
      const poteau = (x, z) => {
          d.add(K.box(0.24, 0.05, 0.24), { p: [x, FY + 0.05, z], c: TR, ch: 's', jit: 0 });
          d.add(K.box(0.05, 0.9, 0.05), { p: [x, FY + 0.5, z], c: TR, ch: 's', jit: 0 });
          d.add(K.oct(0.06), { p: [x, FY + 0.97, z], c: TR, ch: 's', jit: 0 });
        },
        corde = (x0, z0, x1, z1) =>
          d.add(K.tube(K.curve([[x0, FY + 0.88, z0], [(x0 + x1) / 2, FY + 0.7, (z0 + z1) / 2], [x1, FY + 0.88, z1]], 3), 0.028, 3, { open: true }), {
            c: VELOURS,
            c2: 0xc04048,
            jit: 0
          });
      for (const sd of [1, -1]) {
        const xr = sd * 2.85,
          ZR = [3.95, 2.2, 0.4, -1.4, -3.1];
        ZR.forEach((z, i) => {
          poteau(xr, z);
          if (i) corde(xr, ZR[i - 1], xr, z);
        });
        chaine(xr, -3.1, xr, 3.95, 0.3);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4 + PI / 8,
          a1 = ((i + 1) * PI) / 4 + PI / 8;
        poteau(Math.sin(a) * 1.45, ZD + Math.cos(a) * 1.45);
        corde(Math.sin(a) * 1.45, ZD + Math.cos(a) * 1.45, Math.sin(a1) * 1.45, ZD + Math.cos(a1) * 1.45);
      }
      const XR = [-4.45, -3.2, -1.6, 0, 1.6, 3.2, 4.45];
      XR.forEach((x, i) => {
        poteau(x, -4.45);
        if (i) corde(XR[i - 1], -4.45, x, -4.45);
      });
      chaine(-4.45, -4.45, 4.45, -4.45, 0.3);
    }

    // ---- niveau 3 : les deux ailes de part et d'autre de la galerie (fenêtres cintrées allumées, balustrade, vases) ; dedans, la galerie de peinture
    if (L >= 3) {
      const x0 = WO,
        x1 = 8.25,
        z0 = -3.75,
        z1 = 3.15,
        hw = 5.2,
        xm = (x0 + x1) / 2,
        zm = (z0 + z1) / 2;
      for (const sd of [1, -1]) {
        b.add(K.box(x1 - x0 + 0.1, 0.6, z1 - z0 + 0.1), { p: [sd * xm, 0.3, zm], c: MARBDD, c2: MARBD, jit: 0.02 });
        b.add(K.box(x1 - x0, hw, z1 - z0), { p: [sd * xm, hw / 2, zm], c: MARBD, c2: MARB, jit: 0.02 });
        b.add(K.box(x1 - x0 + 0.3, 0.3, z1 - z0 + 0.3), { p: [sd * xm, hw + 0.1, zm], c: dor ? ORD : MARBD, c2: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
        // la balustrade du toit-terrasse : main courante, balustres, vases aux angles
        for (const [ax, az, len, ry] of [
          [sd * (x1 - 0.1), zm, z1 - z0, PI / 2],
          [sd * xm, z1 - 0.1, x1 - x0, 0],
          [sd * xm, z0 + 0.1, x1 - x0, 0]
        ]) {
          b.group({ p: [ax, hw + 0.25, az], r: [0, ry, 0] }, b => {
            b.add(K.box(len, 0.1, 0.24), { p: [0, 0.65, 0], c: MARB, c2: MARBL, jit: 0 });
            const n = Math.round(len / 0.75);
            for (let i = 0; i < n; i++) b.add(K.box(0.12, 0.5, 0.12, 0.6, 0.6), { p: [-len / 2 + (i + 0.5) * (len / n), 0.35, 0], c: MARB, jit: 0 });
          });
        }
        for (const z of [z0 + 0.1, z1 - 0.1])
          b.add(K.lathe([[0.1, 0], [0.22, 0.12], [0.2, 0.36], [0.12, 0.44], [0.18, 0.56]], 8), {
            p: [sd * (x1 - 0.1), hw + 1.0, z],
            c: dor ? OR : MARB,
            ch: dor ? 's' : 'm',
            jit: 0
          });
        // trois hautes fenêtres sur le côté, une sur la façade de l'aile (lumière chaude), leurs encadrements
        for (const z of [-2.1, -0.3, 1.5]) {
          plaque(b, baie(1.05, 2.0, 6), 0.1, { p: [sd * (x1 + 0.02), 0.95, z], ry: PI / 2, c: marb ? MARBL : MARB, jit: 0 });
          plaque(b, baie(0.8, 1.9, 6), 0.14, { p: [sd * (x1 + 0.03), 1.0, z], ry: PI / 2, c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
          b.add(K.box(0.18, 0.1, 1.2), { p: [sd * (x1 + 0.08), 0.92, z], c: MARBL, jit: 0 });
        }
        plaque(b, baie(1.1, 2.2, 6), 0.1, { p: [sd * xm, 0.95, z1 + 0.02], c: MARBL, jit: 0 });
        plaque(b, baie(0.85, 2.1, 6), 0.14, { p: [sd * xm, 1.0, z1 + 0.03], c: L >= 5 ? 0x8a7f72 : VITRE, c2: L >= 5 ? 0xa89c8c : 0xfff0c8, ch: L >= 5 ? 'm' : 'g', jit: 0 });
        chaine(sd * (x1 - 0.25), z0 + 0.25, sd * (x1 - 0.25), z1 - 0.25, 0.45);
        chaine(sd * (x0 + 0.3), z1 - 0.25, sd * (x1 - 0.25), z1 - 0.25, 0.45);
        chaine(sd * (x0 + 0.3), z0 + 0.25, sd * (x1 - 0.25), z0 + 0.25, 0.45);
      }
      // dedans, la galerie de peinture : un tableau au-dessus de chaque vitrine (ciel, mer de nuages, une île, un astre), cadre d'or
      PIECES.forEach((P, i) => {
        if (P.et !== undefined || P.k === 'couronne') return;
        const sd = Math.sign(P.x),
          xw = sd * (W - 0.06),
          y = FY + 4.15,
          SK = [
            [0x2c3a78, 0xff9d6c],
            [0x4a86c8, 0xcfe6ff],
            [0x1c2553, 0x6a4fb3],
            [0x6ab0e0, 0xfff0c8]
          ][i % 4];
        d.group({ p: [xw, y, P.z], r: [0, -sd * (PI / 2), 0] }, b => {
          b.add(K.box(1.32, 1.52, 0.08), { p: [0, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          pan(b, [0, 0.12, 0.05], 1.1, 1.06, { c: SK[1], c2: SK[0] });
          pan(b, [0, -0.5, 0.05], 1.1, 0.26, { c: 0xe8eef6, c2: 0xc9d6e6 });
          b.add(K.box(0.5 + (i % 3) * 0.12, 0.3, 0.02, 0.6, 1), { p: [(i % 2 ? -0.18 : 0.15), -0.28, 0.06], c: i % 2 ? 0x4f9a4c : 0x7a6a58, c2: 0x9be27a, jit: 0 });
          b.add(K.oct(0.11), { p: [(i % 2 ? 0.3 : -0.28), 0.36, 0.06], s: [1, 1, 0.2], c: i % 3 ? 0xfff2c4 : 0xffd27a, ch: 'g', jit: 0 });
        });
      });
    }

    // ---- niveau 4 : la coupole — tambour à huit pans percé de fenêtres, coupole côtelée de cuivre vert, lanterne ; dedans, la coupole à caissons et son oculus
    let haut = YP + HP + 0.3;
    if (L >= 4) {
      const ap = RD + 0.225,
        cote = 2 * (RD + 0.45) * Math.tan(PI / 8),
        y1 = YC + DRH,
        Rc = (RD + 0.45) / Math.cos(PI / 8) + 0.05;
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4;
        b.group({ p: [0, 0, ZD], r: [0, a, 0] }, b => {
          b.add(K.box(cote, DRH + 0.05, 0.45), { p: [0, YC - 0.05 + (DRH + 0.05) / 2, ap], c: MARBD, c2: MARB, jit: 0.02 });
          plaque(b, baie(0.7, 1.15, 6), 0.06, { p: [0, YC + 2.5, ap + 0.24], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
          plaque(b, baie(0.7, 1.15, 6), 0.06, { p: [0, YC + 2.5, ap - 0.24], c: CIEL, c2: 0xffffff, ch: 'g', jit: 0 });
          b.add(K.box(cote - 0.1, 0.12, 0.08), { p: [0, YC + 2.2, ap - 0.26], c: TR, ch: 's', jit: 0 });
          b.add(K.box(0.2, DRH, 0.2), { p: [cote / 2, YC + DRH / 2, ap + 0.18], r: [0, PI / 8, 0], c: MARB, c2: MARBL, jit: 0 });
        });
      }
      b.add(K.cyl(Rc + 0.15, Rc + 0.15, 0.28, 8, { a0: PI / 8, open: true }), { p: [0, y1 + 0.1, ZD], c: dor ? OR : MARB, c2: dor ? 0xfff2c4 : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      // la coupole (dehors) et ses huit côtes
      const prof = [
        [Rc, 0],
        [Rc * 0.98, 0.6],
        [Rc * 0.9, 1.3],
        [Rc * 0.74, 2.0],
        [Rc * 0.5, 2.6],
        [Rc * 0.26, 2.95],
        [0.85, 3.0]
      ];
      b.add(K.lathe(prof, 8, { a0: PI / 8 }), { p: [0, y1 + 0.24, ZD], c: VERT, c2: VERTL, jit: 0.02 });
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4 + PI / 8;
        for (let i = 0; i < prof.length - 1; i += 2) {
          const [r0, h0] = prof[i],
            [r1, h1] = prof[Math.min(prof.length - 1, i + 2)],
            ln = Math.hypot(r1 - r0, h1 - h0);
          b.group({ p: [0, y1 + 0.24, ZD], r: [0, a, 0] }, b =>
            b.add(K.box(0.14, ln + 0.05, 0.14), {
              p: [0, (h0 + h1) / 2, (r0 + r1) / 2 + 0.05],
              r: [Math.atan2(r1 - r0, h1 - h0), 0, 0],
              c: dor ? OR : MARBL,
              ch: dor ? 's' : 'm',
              jit: 0
            })
          );
        }
      }
      // la lanterne : huit colonnettes, sa petite coupole, l'épi
      const yl = y1 + 3.24;
      b.add(K.cyl(0.95, 0.95, 0.12, 8, { a0: PI / 8 }), { p: [0, yl, ZD], c: MARB, jit: 0 });
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4 + PI / 8;
        b.add(K.box(0.12, 1.1, 0.12), { p: [Math.sin(a) * 0.78, yl + 0.6, ZD + Math.cos(a) * 0.78], c: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      }
      b.add(K.cyl(0.62, 0.62, 1.0, 8), { p: [0, yl + 0.6, ZD], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
      b.add(K.cyl(1.0, 1.0, 0.12, 8, { a0: PI / 8 }), { p: [0, yl + 1.2, ZD], c: MARB, jit: 0 });
      b.add(K.dome(0.85, 8, 3), { p: [0, yl + 1.26, ZD], c: dor ? OR : VERT, c2: dor ? 0xfff2c4 : VERTL, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(0.05, 0.08, 0.7, 6), { p: [0, yl + 2.35, ZD], c: dor ? OR : LAI, ch: 's', jit: 0 });
      b.add(K.sph(0.16, 8, 6), { p: [0, yl + 2.75, ZD], c: OR, ch: 's', jit: 0 });
      haut = yl + 2.9;
      // dedans : la coupole à caissons (bandes crème et bleu nuit, filets d'or), l'oculus ouvert sur la lanterne
      const Ri = RD / Math.cos(PI / 8),
        pin = [
          [Ri, 0],
          [Ri * 0.97, 0.7],
          [Ri * 0.86, 1.4],
          [Ri * 0.66, 2.05],
          [Ri * 0.4, 2.55],
          [0.62, 2.8]
        ];
      for (let i = 0; i < pin.length - 1; i++) {
        d.add(K.lathe([pin[i + 1], pin[i]], 8, { a0: PI / 8 }), {
          p: [0, y1, ZD],
          c: i % 2 ? 0x2a3670 : 0xcdbf9f,
          c2: i % 2 ? 0x3c4c96 : 0xe6dcc4,
          ch: 'g',
          jit: 0
        });
        // des étoiles d'or sur les bandes bleu nuit
        if (i % 2)
          for (let k = 0; k < 8; k++) {
            const a = (k * PI) / 4,
              r = (pin[i][0] + pin[i + 1][0]) / 2 - 0.12;
            d.add(K.oct(0.09), { p: [Math.sin(a) * r, y1 + (pin[i][1] + pin[i + 1][1]) / 2, ZD + Math.cos(a) * r], c: OR, ch: 'g', jit: 0 });
          }
      }
      for (let i = 1; i < pin.length - 1; i++)
        d.add(K.torus(pin[i][0] - 0.04, 0.035, 3, 8), { p: [0, y1 + pin[i][1], ZD], r: [PI / 2, PI / 8, 0], c: TR, ch: 's', jit: 0 });
      d.add(K.cyl(0.6, 0.6, 0.02, 8), { p: [0, y1 + 3.1, ZD], c: CIEL, c2: 0xffffff, ch: 'g', jit: 0 });
    }

    // ---- niveau 5 : les lions des marches, deux bassins à jet d'eau, deux bosquets (haies taillées, ifs en cône, une statue), deux bustes dedans
    if (L >= 5) {
      for (const sd of [1, -1]) {
        lion(b, sd * (SW + 0.35), 1.03, ZS - 0.62, dor ? ORD : MARB, dor ? OR : MARBL, dor ? 's' : 'm');
        // le bassin rond, sa margelle, la vasque et le jet (pièce animée)
        const x = sd * 6.55,
          z = 5.0;
        b.add(K.cyl(1.0, 1.05, 0.4, 12), { p: [x, 0.2, z], c: MARBD, c2: MARB, jit: 0 });
        b.add(K.cyl(0.86, 0.86, 0.05, 12), { p: [x, 0.38, z], c: EAU, c2: 0x8fd2ff, ch: 's', jit: 0 });
        b.add(K.lathe([[0.1, 0], [0.12, 0.5], [0.36, 0.62], [0.4, 0.72]], 8), { p: [x, 0.4, z], c: MARB, c2: MARBL, jit: 0 });
        b.add(K.cyl(0.34, 0.34, 0.03, 8), { p: [x, 1.1, z], c: EAU, c2: 0x8fd2ff, ch: 's', jit: 0 });
        je.add(K.cyl(0.03, 0.09, 0.9, 6), { p: [x, 1.55, z], c: 0x9fd8ff, c2: 0xffffff, ch: 'x', jit: 0 });
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * PI) / 5;
          je.add(K.oct(0.04), { p: [x + Math.sin(a) * 0.25, 1.7 - i * 0.04, z + Math.cos(a) * 0.25], c: 0xcfeeff, ch: 'x', jit: 0 });
        }
        cerc(x, z, 1.05);
        // le bosquet, à l'arrière : une haie de buis en cercle, deux ifs taillés en cône, une statue de marbre (d'or au niveau 6) sur son socle
        const bx = sd * 6.55,
          bz = -5.05;
        for (let i = 0; i < 7; i++) {
          const a = (i * 2 * PI) / 8 + PI / 8;
          b.add(K.box(0.5, 0.5, 0.3), { p: [bx + Math.sin(a) * 0.75, 0.25, bz + Math.cos(a) * 0.75], r: [0, a, 0], c: BUIS, c2: BUISL, jit: 0.05 });
        }
        b.add(K.box(0.5, 0.7, 0.5), { p: [bx, 0.35, bz], c: MARBD, jit: 0 });
        figure(b, bx, 0.7, bz, sd * 0.6 + PI * 0.15, dor ? ORD : MARB, dor ? OR : MARBL, dor ? 's' : 'm', sd > 0);
        for (const [tx, tz] of [
          [sd * 5.95, -6.6],
          [sd * 7.85, -4.3]
        ]) {
          b.add(K.cyl(0.12, 0.14, 0.4, 6), { p: [tx, 0.2, tz], c: PAL.bark, jit: 0 });
          b.add(K.cone(0.42, 1.5, 8), { p: [tx, 1.1, tz], c: BUIS, c2: BUISL, jit: 0.05 });
          cerc(tx, tz, 0.45);
        }
        cerc(bx, bz, 0.95);
        // dedans, de part et d'autre de la porte : un buste sur sa gaine
        d.add(K.box(0.4, 1.3, 0.4, 0.8, 0.8), { p: [sd * 4.15, FY + 0.67, 4.0], c: MARBD, c2: MARB, jit: 0 });
        d.add(K.box(0.42, 0.36, 0.26, 0.7, 0.8), { p: [sd * 4.15, FY + 1.5, 4.0], c: MARB, c2: MARBL, jit: 0 });
        d.add(K.ico(0.15, 0), { p: [sd * 4.15, FY + 1.82, 4.0], c: MARBL, jit: 0 });
        cerc(sd * 4.15, 4.0, 0.35);
        // une statue dans la niche de la façade de chaque aile
        figure(b, sd * 6.72, 1.0, 3.25, 0, dor ? ORD : MARB, dor ? OR : MARBL, dor ? 's' : 'm', sd < 0);
      }
    }

    // ---- niveau 6 : six bannières des éléments (entre les colonnes et sur les ailes), le quadrige d'or sur le fronton, la Victoire d'or sur la lanterne
    if (dor) {
      const ban = (x, y, z, el, h) => {
        const E = K.EL[el];
        b.add(K.box(1.0, 0.07, 0.07), { p: [x, y + 0.04, z], c: OR, ch: 's', jit: 0 });
        b.add(K.box(0.86, h, 0.04), { p: [x, y - h / 2, z], c: E.dark, c2: E.main, jit: 0.02 });
        b.add(
          K.prism(
            [
              [-0.43, 0],
              [0.43, 0],
              [0.43, -0.5],
              [0, -0.25],
              [-0.43, -0.5]
            ],
            0.04
          ),
          { p: [x, y - h, z - 0.02], r: [PI / 2, 0, 0], s: [1, 1, -1], c: E.dark, jit: 0 }
        );
        b.add(K.oct(0.13), { p: [x, y - h * 0.35, z + 0.04], c: E.glow, ch: 'g', jit: 0 });
        b.add(K.box(0.86, 0.06, 0.05), { p: [x, y - h * 0.08, z + 0.02], c: OR, ch: 's', jit: 0 });
      };
      const yb = YC - 0.55;
      [-3.88, -2.33, 2.33, 3.88].forEach((x, i) => ban(x, yb, ZC, ELK[[0, 1, 4, 5][i]], 2.6));
      ban(-6.72, 5.15, 3.2, 'bois', 1.8);
      ban(6.72, 5.15, 3.2, 'terre', 1.8);
      // le quadrige : quatre chevaux cabrés, le char, l'aurige qui lève sa couronne
      const yq = YP + HP + 0.3,
        zq = ZC - 0.1;
      b.add(K.box(2.0, 0.3, 1.2), { p: [0, yq + 0.15, zq], c: MARB, c2: MARBL, jit: 0 });
      for (let i = 0; i < 4; i++) {
        const x = -0.66 + i * 0.44,
          ext = i === 0 || i === 3;
        b.group({ p: [x, yq + 0.3, zq + 0.15], r: [ext ? -0.25 : -0.1, (i - 1.5) * 0.12, 0] }, b => {
          b.add(K.box(0.2, 0.26, 0.62, 0.9, 0.9), { p: [0, 0.62, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          b.add(K.box(0.13, 0.4, 0.16), { p: [0, 0.9, 0.3], r: [-0.5, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          b.add(K.box(0.12, 0.12, 0.3), { p: [0, 1.1, 0.46], r: [0.3, 0, 0], c: OR, ch: 's', jit: 0 });
          for (const lz of [0.24, -0.24])
            for (const lx of [0.06, -0.06])
              b.add(K.box(0.05, 0.5, 0.05), {
                p: [lx, lz > 0 && ext ? 0.55 : 0.25, lz + (lz > 0 && ext ? 0.12 : 0)],
                r: [lz > 0 && ext ? -1.1 : 0, 0, 0],
                c: ORD,
                c2: OR,
                ch: 's',
                jit: 0
              });
          b.add(K.cone(0.05, 0.36, 4), { p: [0, 0.6, -0.36], r: [-2.4, 0, 0], c: ORD, ch: 's', jit: 0 });
        });
      }
      b.add(K.box(0.7, 0.4, 0.4, 1, 0.8), { p: [0, yq + 0.6, zq - 0.45], c: ORD, c2: OR, ch: 's', jit: 0 });
      for (const sd of [1, -1]) b.add(K.torus(0.24, 0.04, 3, 10), { p: [sd * 0.38, yq + 0.55, zq - 0.45], r: [0, PI / 2, 0], c: OR, ch: 's', jit: 0 });
      figure(b, 0, yq + 0.55, zq - 0.5, 0, ORD, OR, 's', true);
      haut = Math.max(haut, yq + 2.6);
      // la Victoire ailée sur la lanterne de la coupole
      const yv = YC + DRH + 3.24 + 2.85 - 0.05;
      figure(b, 0, yv, ZD, 0, ORD, OR, 's', true);
      for (const sd of [1, -1])
        plaque(
          b,
          [
            [0, 0],
            [sd * 0.75, 0.35],
            [sd * 0.9, 0.85],
            [sd * 0.4, 0.55],
            [0, 0.4]
          ],
          0.04,
          { p: [sd * 0.08, yv + 1.05, ZD - 0.12], ry: sd * 0.35, c: ORD, c2: 0xfff2c4, ch: 's', jit: 0 }
        );
      haut = Math.max(haut, yv + 2.0);
    }

    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' }
    ];
    if (L >= 5) parts.push({ name: 'jets', b: je, parent: 'body', pivot: [0, 1.1, 5.0], anim: [{ k: 'scl', axis: 'y', amp: 0.18, sp: 3.1 }] });
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      pieces: PIECES,
      col,
      marche: [
        [-PW, PW, PZ0, PZ1, FY + 0.02, FY + 0.02],
        [-SW, SW, PZ1, ZS, FY, 0]
      ],
      porte: [0, ZS + 0.9],
      lab: [0, haut + 1.6, ZF],
      rad: 9.4
    };
  };
  MODELS['vil.musee'] = musee;

  // ce qui est exposé : un artefact trouvé (le modèle lob.butin) sur le coussin de sa vitrine, sous un cône de lumière de sa couleur, un halo à ses pieds ;
  // pas encore trouvé : une forme voilée de drap gris, sans lumière. Les étoiles : celle d'un héros prend la couleur de son élément, flotte devant le fond
  // de sa niche teint de la même couleur ; pas encore gagnée : une étoile de pierre éteinte devant un fond sombre.
  MODELS['mus.pieces'] = ctx => {
    const b = K.make(621),
      et = K.make(622),
      vus = new Set(ctx.f || []),
      st = ctx.st || [],
      voile = [
        [0.3, 0],
        [0.33, 0.06],
        [0.3, 0.26],
        [0.24, 0.5],
        [0.15, 0.68],
        [0.05, 0.77],
        [0, 0.78]
      ],
      cone = (x, y0, y1, z, r, c) =>
        b.add(K.cyl(0.08, r, y1 - y0, 12, { open: true }), {
          p: [x, (y0 + y1) / 2, z],
          c: K.shade(c, 0.12),
          c2: K.shade(c, 0.3),
          ch: 'x',
          jit: 0
        });
    for (const P of PIECES) {
      if (P.et !== undefined) {
        const S = st[P.et] || ['feu', 0],
          E = K.EL[S[0]] || K.EL.feu,
          on = !!S[1];
        pan(b, [P.x, FY + 1.6, ZJ + 0.03], 1.08, 2.5, { c: on ? E.deep : 0x24202c, c2: on ? E.dark : 0x3a3444 });
        if (on) {
          plaque(et, etoile(0.32, 0.14, 5), 0.1, { p: [P.x, P.y, P.z], c: E.main, c2: E.light, ch: 's', jit: 0 });
          et.add(K.oct(0.09), { p: [P.x, P.y, P.z + 0.07], c: E.glow, ch: 'g', jit: 0 });
          et.add(K.torus(0.44, 0.018, 3, 8), { p: [P.x, P.y, P.z - 0.04], c: E.light, ch: 'g', jit: 0 });
          cone(P.x, P.y - 0.55, YC - 0.1, P.z, 0.55, E.main);
          b.add(K.cyl(0.26, 0.26, 0.01, 8), { p: [P.x, FY + 1.03, P.z], c: K.shade(E.main, 0.22), ch: 'x', jit: 0 });
        } else plaque(et, etoile(0.3, 0.13, 5), 0.08, { p: [P.x, P.y, P.z], c: 0x8a847a, c2: 0xaaa498, jit: 0 });
        continue;
      }
      const c = PCOL[P.k] || 0xffcf5a,
        hy = P.k === 'couronne' && ctx.h ? YC + DRH + 2.75 : YC - 0.12;
      if (vus.has(P.k)) {
        const r = MODELS['lob.butin']({ kind: P.k });
        b.use(r.parts[0].b, { p: [P.x, P.y, P.z], r: [0, P.ry, 0] });
        cone(P.x, P.y - 0.05, hy, P.z, P.k === 'couronne' ? 0.75 : 0.52, c);
        b.add(K.cyl(0.36, 0.36, 0.01, 8), { p: [P.x, P.y + 0.01, P.z], c: K.shade(c, 0.3), ch: 'x', jit: 0 });
      } else {
        b.add(K.lathe(voile, 8), { p: [P.x, P.y, P.z], c: 0x45365e, c2: 0x7d6c9e, jit: 0.04 });
        b.add(K.torus(0.215, 0.022, 3, 8), { p: [P.x, P.y + 0.52, P.z], r: [PI / 2, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
      }
    }
    return {
      parts: [
        { name: 'body', b },
        { name: 'etoiles', b: et, parent: 'body', pivot: [0, EY, EZ], anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.3 }] }
      ],
      bake: {},
      vus: [...vus]
    };
  };
}
