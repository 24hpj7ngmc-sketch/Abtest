// LA TAVERNE — la taverne des défis du lobby (MODELS['vil.taverne']) : une vraie auberge de pierre et de colombages, où l'on entre.
// On y entre à pied : la porte (côté +Z) est ouverte, la salle est praticable (plancher, poutres, lambris) : le comptoir et l'aubergiste à gauche,
// les tonneaux au fond, la grande cheminée au fond avec le mur des records au-dessus et les trophées sur le manteau, les tables et les bancs,
// et sur le mur de droite le tableau des défis (les trois affiches des défis en cours). Le modèle ne change jamais de place.
// ctx.lvl (1 à 6, le niveau du bâtiment) : 1 la buvette (rez-de-chaussée de pierre, toit de bardeaux, auvent rayé, tonneaux-tables)
//   · 2 l'auberge à colombages (pignon à colombages, toit de tuiles, enseigne pendue, jardinières, lanternes) · 3 l'étage des chambres en encorbellement,
//   le balcon, les lucarnes · 4 la terrasse de planches, la tonnelle à la vigne, les lampions · 5 la brasserie (cuves de cuivre, grande cheminée qui fume),
//   la cheminée de la salle s'élargit (broche) · 6 les dorures, le lustre à bougies, six bannières des éléments, la girouette.
// En plus de la recette : defis (le tableau : x, y, z, ry, w, h), records (le mur des records, mêmes champs), voir (les places d'où l'on regarde :
//   k = 'defi' et i = n° de l'affiche, ou k = 'record' ; a = [x, z], r = rayon), trophees [x, y, z] (le milieu du manteau), col (obstacles au sol : cercles [x, z, r]),
//   marche (sols où l'on marche : [x0, x1, z0, z1, hauteur en z0, hauteur en z1]), porte [x, z], lab [x, y, z], rad.
// MODELS['tav.trophees'] : les quatre trophées du manteau (ctx.t = quatre 0/1 : île en Normal, île en Difficile, Dernier Toit, défis) : gagnés en métal, sinon en pierre grise.
{
  const { PAL } = K,
    PI = Math.PI;
  const PIER = 0xcdbfa4,
    PIERL = 0xe6dcc6,
    PIERD = 0xa3957c,
    PIERDD = 0x7a6e5c,
    CREPI = 0xf1e6cc,
    CREPID = 0xdacaa8,
    BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    CHENE = 0x4a3020,
    CHENEL = 0x6a4a30,
    BARD = 0x7d6650,
    BARDL = 0xa38a6a,
    TUIL = 0x9a3d2c,
    TUILL = 0xc25a3e,
    FER = PAL.iron,
    FERL = PAL.ironL,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    OR = PAL.gold,
    ORD = PAL.goldD,
    CUIV = 0xb8652e,
    CUIVL = 0xf0a060,
    BRIQ = 0x9c4a34,
    BRIQL = 0xc4704e,
    VITRE = 0xffbf62,
    VITREL = 0xffe6b0,
    TOILE = 0xb8382f,
    TOILEL = 0xf1e4c4,
    VERT = 0x3d6e4a,
    VERTL = 0x5f9468,
    FEUIL = 0x3f7d36,
    FEUILL = 0x76b04e,
    RAISIN = 0x5a2e78,
    RAISINL = 0x9a63c0,
    BIERE = 0xe8a33a,
    MOUSSE = 0xfff4dc;
  const ELK = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  // les mesures (repère du modèle, la porte côté +Z) : plancher Y0, hauteur du rez-de-chaussée HM, demi-largeur intérieure W, murs T, façade ZF, fond ZB,
  // la porte (demi-largeur DP, hauteur DH), l'étage (plancher Y2, hauteur H2, encorbellement J), la cheminée de la salle (XF), la terrasse (XD, ZD, YD)
  const Y0 = 0.12,
    HM = 4.0,
    W = 4.3,
    T = 0.5,
    WC = W + T / 2,
    WO = W + T,
    ZF = 4.0,
    ZI = ZF - T / 2,
    ZO = ZF + T / 2,
    ZB = -4.6,
    ZJ = ZB + T / 2,
    ZBO = ZB - T / 2,
    DP = 0.85,
    DH = 2.65,
    Y2 = HM + 0.25,
    H2 = 2.7,
    YT = Y2 + H2,
    J = 0.4,
    WO2 = WO + J,
    ZO2 = ZO + J,
    XF = 0.9,
    XD = 4.5,
    ZD = 6.9,
    YD = 0.22;
  // le tableau des défis (mur de droite) et le mur des records (au-dessus de la cheminée) : là où le lobby pose leurs toiles peintes
  const DEF = { x: W - 0.15, y: Y0 + 1.72, z: -0.1, ry: -PI / 2, w: 2.8, h: 1.4 },
    REC = { x: XF, y: Y0 + 2.97, z: ZJ + 0.78, ry: 0, w: 2.2, h: 1.1 },
    VOIR = [0, 1, 2].map(i => ({ k: 'defi', i, a: [W - 1.35, DEF.z + (i - 1) * 0.93], r: 1.1 })).concat([{ k: 'record', a: [XF, -2.15], r: 1.3 }]),
    TRO = [XF, Y0 + 1.66, ZJ + 0.93];
  // pièce plate dans le plan d'un mur : contour [x, y] extrudé sur l'épaisseur th, centré sur le plan ; ry tourne le mur (0 = façade)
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
  // une poutre droite de a = [x, y, z] à c, de section s (à plat, perpendiculaire) × e (dans le plan vertical de la poutre)
  const poutre = (b, a, c, s, e, o) => {
    const dx = c[0] - a[0],
      dy = c[1] - a[1],
      dz = c[2] - a[2],
      l = Math.hypot(dx, dy, dz),
      h = Math.hypot(dx, dz);
    b.add(K.box(l, e, s), {
      p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2],
      r: [0, h > 1e-6 ? Math.atan2(-dz, dx) : 0, Math.atan2(dy, h)],
      c: o.c,
      c2: o.c2,
      ch: o.ch,
      jit: o.jit === undefined ? 0.03 : o.jit
    });
  };
  // une chope : gobelet de bois cerclé (ou d'étain), anse, mousse ; posée sur y
  const chope = (b, x, y, z, ry, c, plein) =>
    b.group({ p: [x, y, z], r: [0, ry, 0] }, b => {
      b.add(K.cyl(0.075, 0.08, 0.17, 6), { p: [0, 0.085, 0], c: c || BOIS, c2: c ? K.mix(c, 0xffffff, 0.3) : BOISL, ch: c ? 's' : 'm', jit: 0 });
      b.add(K.box(0.035, 0.12, 0.035), { p: [0.11, 0.09, 0], c: c || BOISD, ch: c ? 's' : 'm', jit: 0 });
      if (plein) b.add(K.cyl(0.08, 0.075, 0.04, 6), { p: [0, 0.18, 0], c: MOUSSE, jit: 0 });
    });
  // un tonneau couché (axe le long de Z) ou debout (axe vertical) : douelles, trois cercles de fer
  const tonneau = (b, x, y, z, r, l, debout, ry) =>
    b.group({ p: [x, y, z], r: debout ? [0, ry || 0, 0] : [PI / 2, 0, ry || 0] }, b => {
      b.add(K.lathe([[r * 0.86, -l / 2], [r, -l / 4], [r * 1.04, 0], [r, l / 4], [r * 0.86, l / 2]], 8), { c: BOIS, c2: BOISL, jit: 0.04 });
      for (const t of [-0.33, 0.33]) b.add(K.cyl(r * 1.02, r * 1.02, 0.06, 8, { open: true }), { p: [0, t * l, 0], c: FER, ch: 's', jit: 0 });
      for (const sd of [1, -1]) b.add(K.cyl(r * 0.84, r * 0.84, 0.02, 8), { p: [0, (sd * l) / 2, 0], c: BOISD, c2: BOIS, jit: 0 });
    });
  // une fenêtre vue de dehors (tournée vers +Z puis par ry) : vitre allumée, croisée, encadrement, appui, volets ouverts ; jardinière fleurie si fl
  const fenetre = (b, p, ry, w, h, o) =>
    b.group({ p, r: [0, ry, 0] }, b => {
      pan(b, [0, 0, 0.02], w, h, { c: VITRE, c2: VITREL, ch: 'g' });
      b.add(K.box(0.06, h, 0.1), { p: [0, 0, 0.03], c: o.cad || CHENE, jit: 0 });
      if (h > 0.7) b.add(K.box(w, 0.06, 0.1), { p: [0, h * 0.12, 0.03], c: o.cad || CHENE, jit: 0 });
      for (const sd of [1, -1]) {
        b.add(K.box(0.12, h + 0.12, 0.12), { p: [sd * (w / 2 + 0.03), 0, 0.03], c: o.cad || CHENE, jit: 0 });
        if (o.vol) b.add(K.box(w / 2, h, 0.05), { p: [sd * (w * 0.72 + 0.12), 0, 0.2], r: [0, sd * 0.5, 0], c: o.vol, c2: K.mix(o.vol, 0xffffff, 0.22), jit: 0.03 });
      }
      b.add(K.box(w + 0.24, 0.12, 0.12), { p: [0, h / 2 + 0.06, 0.03], c: o.cad || CHENE, jit: 0 });
      b.add(K.box(w + 0.3, 0.1, 0.24), { p: [0, -h / 2 - 0.05, 0.08], c: o.app || PIERL, jit: 0 });
      if (o.fl) {
        b.add(K.box(w + 0.1, 0.22, 0.26), { p: [0, -h / 2 - 0.2, 0.22], c: BOISD, c2: BOIS, jit: 0.03 });
        const n = Math.round(w / 0.24);
        for (let i = 0; i < n; i++)
          b.add(K.oct(0.1), {
            p: [-w / 2 + 0.11 + (i * (w - 0.22)) / Math.max(1, n - 1), -h / 2 - 0.05 + (i % 2) * 0.04, 0.24],
            c: [0xff7aa0, 0xffe27a, 0xffffff, 0xb7a0ff, 0xff9a5a][i % 5],
            jit: 0.05
          });
        b.add(K.box(w, 0.08, 0.2), { p: [0, -h / 2 - 0.1, 0.18], c: FEUIL, c2: FEUILL, jit: 0.04 });
      }
    });
  // un pignon : ce qui ferme le toit entre le mur (yb) et le faîtage, sur la demi-largeur x ; y(x) suit le dessous du toit
  const pignon = (x, yb, y0, yR, ex) => {
    const yx = y0 + (yR - y0) * (1 - x / ex) - 0.12;
    return [
      [-x, yb],
      [x, yb],
      [x, yx],
      [0, yR - 0.14],
      [-x, yx]
    ];
  };
  // un toit à deux pans, faîtage le long de Z, égout à la hauteur y0 en x = ±ex, faîtage à yR, de z0 à z1 ; rangs de tuiles (ou de bardeaux), faîtière
  const toit = (b, y0, yR, ex, z0, z1, c, c2, rang, fa) => {
    const HP = yR - y0,
      al = Math.atan2(HP, ex),
      sl = Math.hypot(ex, HP);
    for (const sd of [1, -1]) {
      b.add(K.box(sl + 0.2, 0.24, z1 - z0), { p: [(sd * ex) / 2, y0 + HP / 2, (z0 + z1) / 2], r: [0, 0, -sd * al], c, c2, jit: 0.03 });
      const n = Math.max(3, Math.round(sl / 0.55));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / (n + 0.3);
        b.add(K.box(0.07, 0.09, z1 - z0 + 0.02), {
          p: [sd * ex * (1 - u) + sd * Math.sin(al) * 0.12, y0 + HP * u + Math.cos(al) * 0.12, (z0 + z1) / 2],
          r: [0, 0, -sd * al],
          c: rang,
          jit: 0
        });
      }
    }
    b.add(K.box(0.32, 0.32, z1 - z0 + 0.1), { p: [0, yR + 0.04, (z0 + z1) / 2], r: [0, 0, PI / 4], c: fa || rang, ch: fa === OR ? 's' : 'm', jit: 0 });
  };
  // les rives (planches de bord du toit) d'un pignon en z, dorées au niveau 6 ; un épi de faîtage
  const rives = (b, y0, yR, ex, z, dor) => {
    for (const sd of [1, -1]) poutre(b, [sd * (ex + 0.05), y0 - 0.05, z], [0, yR + 0.12, z], 0.2, 0.14, { c: dor ? OR : CHENE, ch: dor ? 's' : 'm', jit: 0 });
    b.add(K.cyl(0.06, 0.09, 0.5, 6), { p: [0, yR + 0.42, z], c: dor ? OR : FER, ch: 's', jit: 0 });
    b.add(K.oct(0.12), { p: [0, yR + 0.75, z], s: [1, 1.5, 1], c: dor ? OR : FERL, ch: 's', jit: 0 });
  };
  // les colombages d'un mur : (u0..u1, v0..v1) dans le plan du mur (tourné par ry, à la position p) ; poteaux tous les pas,
  // sablières, croix de Saint-André dans les travées qui ne sont pas dans `trou` (les fenêtres : [u0, u1])
  const colomb = (b, p, ry, u0, u1, v0, v1, pas, trou, c, dor) =>
    b.group({ p, r: [0, ry, 0] }, b => {
      const n = Math.max(1, Math.round((u1 - u0) / pas)),
        du = (u1 - u0) / n,
        o = { c: c || CHENE, c2: CHENEL, jit: 0.04 };
      for (let i = 0; i <= n; i++) b.add(K.box(0.16, v1 - v0, 0.08), { p: [u0 + i * du, (v0 + v1) / 2, 0], c: o.c, c2: o.c2, jit: 0.04 });
      b.add(K.box(u1 - u0 + 0.16, 0.18, 0.1), { p: [(u0 + u1) / 2, v0 + 0.09, 0.01], c: o.c, jit: 0.03 });
      b.add(K.box(u1 - u0 + 0.16, 0.18, 0.1), { p: [(u0 + u1) / 2, v1 - 0.09, 0.01], c: dor ? ORD : o.c, c2: dor ? OR : undefined, ch: dor ? 's' : 'm', jit: 0.03 });
      for (let i = 0; i < n; i++) {
        const a = u0 + i * du,
          m = a + du / 2;
        if ((trou || []).some(t => m > t[0] && m < t[1])) continue;
        poutre(b, [a + 0.08, v0 + 0.18, 0], [a + du - 0.08, v1 - 0.18, 0], 0.07, 0.13, o);
        poutre(b, [a + du - 0.08, v0 + 0.18, 0], [a + 0.08, v1 - 0.18, 0], 0.07, 0.13, o);
      }
    });

  const taverne = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(711),
      d = K.make(712),
      fe = K.make(713),
      fu = K.make(714),
      pa = K.make(715),
      br = K.make(716),
      gi = K.make(717),
      col = [],
      dor = L >= 6,
      tuile = L >= 2,
      etage = L >= 3,
      terr = L >= 4,
      bras = L >= 5,
      yd = terr ? YD : 0,
      TR = dor ? OR : LAI,
      TR2 = dor ? 0xfff2c4 : LAIL,
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };
    let haut = 0;

    // ---- le rez-de-chaussée de pierre : plinthe, murs, chaînages d'angle de pierre claire, sablière de chêne ; la façade percée de la porte
    for (const sd of [1, -1]) {
      b.add(K.box(0.16, 0.35, ZO - ZBO + 0.32), { p: [sd * (WO + 0.06), 0.17, (ZO + ZBO) / 2], c: PIERDD, c2: PIERD, jit: 0.03 });
      b.add(K.box(WO - DP - 0.2, 0.35, 0.16), { p: [sd * (DP + 0.2 + (WO - DP - 0.2) / 2), 0.17, ZO + 0.06], c: PIERDD, c2: PIERD, jit: 0.03 });
    }
    b.add(K.box(2 * WO + 0.32, 0.35, 0.16), { p: [0, 0.17, ZBO - 0.06], c: PIERDD, c2: PIERD, jit: 0.03 });
    for (const sd of [1, -1]) {
      b.add(K.box(T, HM, ZO - ZBO), { p: [sd * WC, HM / 2, (ZO + ZBO) / 2], c: PIERD, c2: PIER, jit: 0.04 });
      b.add(K.box(WO - DP, HM, T), { p: [sd * (DP + (WO - DP) / 2), HM / 2, ZF], c: PIERD, c2: PIER, jit: 0.04 });
      chaine(sd * WC, ZBO + 0.1, sd * WC, ZO - 0.1, 0.5);
      chaine(sd * (DP + 0.5), ZF, sd * WO, ZF, 0.5);
      // les chaînages d'angle : pierres de taille claires, une sur deux en boutisse
      for (const z of [ZO, ZBO])
        for (let k = 0; k < 7; k++) {
          const y = 0.4 + k * 0.52,
            lx = k % 2 ? 0.8 : 0.5,
            lz = k % 2 ? 0.5 : 0.8;
          b.add(K.box(lx, 0.46, lz), { p: [sd * (WO - lx / 2 + 0.03), y + 0.23, z - Math.sign(z) * (lz / 2 - 0.03)], c: PIERL, jit: 0.05 });
        }
    }
    b.add(K.box(2 * WO, HM, T), { p: [0, HM / 2, ZB], c: PIERD, c2: PIER, jit: 0.04 });
    chaine(-WC, ZB, WC, ZB, 0.5);
    b.add(K.box(2 * DP, HM - DH, T), { p: [0, DH + (HM - DH) / 2, ZF], c: PIERD, c2: PIER, jit: 0.04 });
    // la sablière qui coiffe le rez-de-chaussée (chêne ; dorée au niveau 6 sur la façade)
    for (const sd of [1, -1]) b.add(K.box(0.3, 0.24, ZO - ZBO + 0.3), { p: [sd * (WO - 0.05), HM - 0.05, (ZO + ZBO) / 2], c: CHENE, c2: CHENEL, jit: 0.03 });
    for (const z of [ZO, ZBO]) b.add(K.box(2 * WO + 0.3, 0.24, 0.3), { p: [0, HM - 0.05, z - Math.sign(z) * 0.05], c: dor && z > 0 ? ORD : CHENE, c2: dor && z > 0 ? OR : CHENEL, ch: dor && z > 0 ? 's' : 'm', jit: 0.03 });
    // la porte : piédroits de pierre, gros linteau de chêne, seuil ; les deux battants ouverts à fond contre le mur de dedans
    {
      for (const sd of [1, -1]) b.add(K.box(0.3, DH, T + 0.1), { p: [sd * (DP + 0.1), DH / 2, ZF], c: PIERL, c2: 0xf2ebdc, jit: 0.03 });
      b.add(K.box(2 * DP + 0.9, 0.36, T + 0.16), { p: [0, DH + 0.18, ZF], c: CHENE, c2: CHENEL, jit: 0.03 });
      b.add(K.box(2 * DP, Y0, T), { p: [0, Y0 / 2, ZF], c: PIERL, jit: 0 });
      for (const sd of [1, -1]) {
        const x = sd * (DP + DP / 2 + 0.04),
          z = ZI - 0.08;
        d.add(K.box(DP - 0.04, DH - 0.1, 0.1), { p: [x, Y0 + (DH - 0.1) / 2, z], c: CHENE, c2: CHENEL, jit: 0.03 });
        for (const y of [0.5, 1.4, 2.2]) d.add(K.box(DP - 0.1, 0.08, 0.04), { p: [x, Y0 + y, z - 0.06], c: FER, ch: 's', jit: 0 });
        d.add(K.torus(0.07, 0.02, 3, 8), { p: [x - sd * 0.28, Y0 + 1.2, z - 0.09], c: dor ? OR : FER, ch: 's', jit: 0 });
      }
    }
    // les fenêtres du rez-de-chaussée (volets verts), vues de dehors : deux en façade, une de chaque côté vers l'avant, une petite au fond
    for (const sd of [1, -1]) {
      fenetre(b, [sd * 2.75, 1.85, ZO + 0.04], 0, 1.0, 1.25, { vol: VERT, fl: tuile });
      fenetre(b, [sd * (WO + 0.04), 1.85, 2.55], (sd * PI) / 2, 0.9, 1.2, { vol: VERT, fl: tuile });
    }
    fenetre(b, [-1.55, 2.0, ZBO - 0.04], PI, 0.7, 0.9, { vol: VERT });

    // ---- le toit et les pignons : bardeaux (niv. 1), puis tuiles et pignon à colombages (niv. 2) ; l'étage des chambres en encorbellement (niv. 3)
    let y0, yR, ex, zr0, zr1;
    if (!etage) {
      y0 = HM + 0.06;
      yR = tuile ? HM + 3.7 : HM + 2.3;
      ex = WO + 0.5;
      zr0 = ZBO - 0.45;
      zr1 = ZO + 0.55;
      toit(b, y0, yR, ex, zr0, zr1, tuile ? TUIL : BARD, tuile ? TUILL : BARDL, tuile ? 0x7a2e22 : 0x5e4a38);
      for (const z of [ZF, ZB]) plaque(b, pignon(WO, HM + 0.07, y0, yR, ex), T, { p: [0, 0, z], c: tuile ? CREPID : BOISD, c2: tuile ? CREPI : BOIS, jit: 0.02 });
      for (const z of [zr1, zr0]) rives(b, y0, yR, ex, z, false);
      if (tuile) {
        // niveau 2 : le pignon à colombages (poteaux, entrait, croix), une fenêtre de grenier allumée, et deux petites
        const yp = x => y0 + (yR - y0) * (1 - Math.abs(x) / ex) - 0.2;
        b.group({ p: [0, 0, ZO + 0.03], r: [0, 0, 0] }, b => {
          b.add(K.box(2 * WO, 0.2, 0.1), { p: [0, HM + 0.2, 0], c: CHENE, jit: 0.03 });
          for (const x of [-3.4, -1.9, 1.9, 3.4]) {
            const h = yp(x) - HM - 0.1;
            b.add(K.box(0.16, h, 0.08), { p: [x, HM + 0.1 + h / 2, 0], c: CHENE, c2: CHENEL, jit: 0.04 });
          }
          for (const sd of [1, -1]) {
            poutre(b, [sd * 1.9, HM + 0.3, 0], [sd * 3.4, yp(3.4) - 0.1, 0], 0.07, 0.14, { c: CHENE });
            poutre(b, [sd * 3.4, HM + 0.3, 0], [sd * 4.6, yp(4.6) - 0.05, 0], 0.07, 0.14, { c: CHENE });
            b.add(K.box(0.14, yp(0.75) - HM - 0.3, 0.08), { p: [sd * 0.75, (yp(0.75) + HM + 0.3) / 2, 0], c: CHENE, jit: 0.04 });
          }
        });
        fenetre(b, [0, HM + 1.35, ZO + 0.06], 0, 0.95, 1.05, { cad: CHENE });
        for (const sd of [1, -1]) fenetre(b, [sd * 2.65, HM + 0.85, ZO + 0.06], 0, 0.45, 0.55, { cad: CHENE });
      }
      haut = yR + 0.9;
    } else {
      // l'étage : plancher qui déborde, murs de torchis blanc, colombages, consoles sous l'encorbellement
      b.add(K.box(2 * WO2, 0.26, ZO2 - ZBO), { p: [0, HM + 0.12, (ZO2 + ZBO) / 2], c: CHENE, c2: CHENEL, jit: 0.03 });
      b.add(K.box(2 * WO2 - 0.04, H2, ZO2 - ZBO - 0.02), { p: [0, Y2 + H2 / 2, (ZO2 + ZBO) / 2], c: CREPID, c2: CREPI, jit: 0.02 });
      for (let i = 0; i < 8; i++) {
        const x = -WO + 0.4 + (i * (2 * WO - 0.8)) / 7;
        poutre(b, [x, HM - 0.7, ZO + 0.02], [x, HM - 0.02, ZO2 - 0.05], 0.18, 0.16, { c: CHENE });
      }
      for (const sd of [1, -1])
        for (let i = 0; i < 7; i++) {
          const z = ZBO + 0.4 + (i * (ZO - ZBO - 0.8)) / 6;
          poutre(b, [sd * (WO + 0.02), HM - 0.7, z], [sd * (WO2 - 0.05), HM - 0.02, z], 0.18, 0.16, { c: CHENE });
        }
      const FEN = [-2.9, 0, 2.9],
        FES = [2.1, -2.4];
      colomb(b, [0, 0, ZO2 + 0.01], 0, -WO2 + 0.08, WO2 - 0.08, Y2, YT, 1.2, FEN.map(x => [x - 0.6, x + 0.6]), null, dor);
      colomb(b, [0, 0, ZBO - 0.01], PI, -WO2 + 0.08, WO2 - 0.08, Y2, YT, 1.2, [[-2.6, -1.4], [1.4, 2.6]], null, false);
      for (const sd of [1, -1])
        b.group({ p: [sd * (WO2 + 0.01), 0, (ZO2 + ZBO) / 2], r: [0, (sd * PI) / 2, 0] }, g => {
          const hl = (ZO2 - ZBO) / 2 - 0.08;
          colomb(g, [0, 0, 0], 0, -hl, hl, Y2, YT, 1.25, FES.map(z => [-sd * (z - (ZO2 + ZBO) / 2) - 0.6, -sd * (z - (ZO2 + ZBO) / 2) + 0.6]), null, false);
        });
      // les fenêtres des chambres (volets rouges, jardinières) ; au milieu de la façade, la porte-fenêtre du balcon
      for (const x of FEN)
        if (x) fenetre(b, [x, Y2 + 1.45, ZO2 + 0.06], 0, 0.95, 1.2, { vol: 0x8e3a2c, fl: true });
      fenetre(b, [0, Y2 + 1.2, ZO2 + 0.06], 0, 1.0, 1.95, { cad: CHENE });
      for (const sd of [1, -1]) for (const z of FES) fenetre(b, [sd * (WO2 + 0.06), Y2 + 1.45, z], (sd * PI) / 2, 0.9, 1.15, { vol: 0x8e3a2c, fl: true });
      for (const x of [-2.0, 2.0]) fenetre(b, [x, Y2 + 1.45, ZBO - 0.06], PI, 0.9, 1.15, { vol: 0x8e3a2c });
      // le toit de tuiles, le pignon à colombages de la façade (fenêtre de grenier ronde), deux lucarnes de chaque côté
      y0 = YT + 0.05;
      ex = WO2 + 0.45;
      yR = YT + 3.4;
      zr0 = ZBO - 0.4;
      zr1 = ZO2 + 0.5;
      toit(b, y0, yR, ex, zr0, zr1, TUIL, TUILL, 0x7a2e22, dor ? OR : null);
      for (const z of [ZO2 - 0.25, ZBO + 0.25]) plaque(b, pignon(WO2, YT, y0, yR, ex), 0.5, { p: [0, 0, z], c: CREPID, c2: CREPI, jit: 0.02 });
      for (const z of [zr1, zr0]) rives(b, y0, yR, ex, z, dor);
      {
        const yp = x => y0 + (yR - y0) * (1 - Math.abs(x) / ex) - 0.2;
        b.group({ p: [0, 0, ZO2 + 0.03] }, b => {
          for (const x of [-3.6, -2.0, 2.0, 3.6]) {
            const h = yp(x) - YT - 0.05;
            b.add(K.box(0.16, h, 0.08), { p: [x, YT + 0.05 + h / 2, 0], c: CHENE, c2: CHENEL, jit: 0.04 });
          }
          for (const sd of [1, -1]) {
            poutre(b, [sd * 2.0, YT + 0.2, 0], [sd * 3.6, yp(3.6) - 0.1, 0], 0.07, 0.14, { c: CHENE });
            poutre(b, [sd * 3.6, YT + 0.2, 0], [sd * 4.9, yp(4.9) - 0.05, 0], 0.07, 0.14, { c: CHENE });
          }
        });
        b.add(K.cyl(0.55, 0.55, 0.12, 12), { p: [0, YT + 1.35, ZO2 + 0.05], r: [PI / 2, 0, 0], c: dor ? OR : CHENE, ch: dor ? 's' : 'm', jit: 0 });
        b.add(K.cyl(0.43, 0.43, 0.14, 12), { p: [0, YT + 1.35, ZO2 + 0.06], r: [PI / 2, 0, 0], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        for (const a of [0, PI / 2]) b.add(K.box(0.86, 0.05, 0.05), { p: [0, YT + 1.35, ZO2 + 0.14], r: [0, 0, a], c: CHENE, jit: 0 });
        const yx = x => y0 + (yR - y0) * (1 - Math.abs(x) / ex);
        for (const sd of [1, -1])
          for (const z of [1.3, -2.2]) {
            const xf = sd * 3.8,
              yb = yx(3.8) - 0.1,
              yh = yb + 1.25;
            b.add(K.box(1.9, 1.25, 1.3), { p: [sd * 2.85, yb + 0.62, z], c: CREPID, c2: CREPI, jit: 0.02 });
            fenetre(b, [xf + sd * 0.03, yb + 0.6, z], (sd * PI) / 2, 0.6, 0.75, { cad: CHENE });
            for (const s2 of [1, -1])
              b.add(K.box(2.0, 0.16, 0.95), { p: [sd * 2.85, yh + 0.32, z + s2 * 0.38], r: [s2 * 0.62, 0, 0], c: TUIL, c2: TUILL, jit: 0.03 });
            b.add(K.box(2.05, 0.18, 0.18), { p: [sd * 2.85, yh + 0.62, z], r: [PI / 4, 0, 0], c: 0x7a2e22, jit: 0 });
          }
      }
      haut = yR + 0.9;
      // le balcon sur la porte : plancher sur consoles, deux poteaux jusqu'au sol, balustrade (main courante dorée au niveau 6)
      {
        const zb = ZO2 + 1.3,
          xb = 2.45;
        b.add(K.box(2 * xb, 0.18, zb - ZO2), { p: [0, Y2 - 0.04, (zb + ZO2) / 2], c: BOIS, c2: BOISL, jit: 0.03 });
        for (const sd of [1, -1]) {
          b.add(K.box(0.24, Y2 - yd, 0.24), { p: [sd * (xb - 0.2), yd + (Y2 - yd) / 2 - 0.1, zb - 0.2], c: CHENE, c2: CHENEL, jit: 0.03 });
          b.add(K.box(0.4, 0.12, 0.4), { p: [sd * (xb - 0.2), yd + 0.06, zb - 0.2], c: PIERD, jit: 0 });
          poutre(b, [sd * (xb - 0.2), Y2 - 1.0, zb - 0.2], [sd * (xb - 0.9), Y2 - 0.15, zb - 0.2], 0.14, 0.14, { c: CHENE });
          cerc(sd * (xb - 0.2), zb - 0.2, 0.22);
        }
        const rail = (x0, z0, x1, z1) => {
          const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.4));
          for (let i = 0; i <= n; i++) b.add(K.box(0.07, 0.85, 0.07), { p: [x0 + ((x1 - x0) * i) / n, Y2 + 0.48, z0 + ((z1 - z0) * i) / n], c: BOISD, jit: 0 });
          poutre(b, [x0, Y2 + 0.93, z0], [x1, Y2 + 0.93, z1], 0.12, 0.1, { c: dor ? OR : CHENE, ch: dor ? 's' : 'm', jit: 0 });
        };
        rail(-xb, zb, xb, zb);
        for (const sd of [1, -1]) rail(sd * xb, ZO2, sd * xb, zb);
        // deux pots de fleurs et un petit banc sur le balcon
        for (const sd of [1, -1]) {
          b.add(K.cyl(0.2, 0.15, 0.3, 7), { p: [sd * 1.9, Y2 + 0.2, zb - 0.35], c: 0xb0603a, jit: 0.04 });
          b.add(K.ico(0.26, 0), { p: [sd * 1.9, Y2 + 0.48, zb - 0.35], c: FEUIL, c2: FEUILL, jit: 0.06 });
          for (let i = 0; i < 4; i++) b.add(K.oct(0.07), { p: [sd * 1.9 + Math.sin(i * 1.7) * 0.18, Y2 + 0.62, zb - 0.35 + Math.cos(i * 1.7) * 0.18], c: [0xff7aa0, 0xffe27a, 0xffffff, 0xff9a5a][i], jit: 0 });
        }
        // niveau 6 : les six bannières des éléments pendues à la balustrade
        if (dor)
          ELK.forEach((el, i) => {
            const x = -2.0 + i * 0.8,
              E = K.EL[el];
            b.add(K.box(0.56, 1.15, 0.04), { p: [x, Y2 + 0.32, zb + 0.08], c: E.dark, c2: E.main, jit: 0 });
            plaque(b, [[-0.28, 0], [0.28, 0], [0, -0.28]], 0.04, { p: [x, Y2 - 0.25, zb + 0.08], c: E.dark, jit: 0 });
            b.add(K.box(0.62, 0.06, 0.08), { p: [x, Y2 + 0.92, zb + 0.08], c: OR, ch: 's', jit: 0 });
            b.add(K.cyl(0.17, 0.17, 0.04, 8), { p: [x, Y2 + 0.38, zb + 0.11], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
            b.add(K.oct(0.12), { p: [x, Y2 + 0.38, zb + 0.14], s: [1, 1.3, 0.5], c: E.glow, c2: E.light, ch: 'g', jit: 0 });
          });
      }
    }
    // la cheminée de la salle, adossée au mur du fond (pierre), qui dépasse le faîtage ; son couronnement
    {
      const yc = yR + 0.7,
        zc = ZBO - 0.32;
      b.add(K.box(1.3, yc, 0.7, 0.92, 0.9), { p: [XF, yc / 2, zc], c: PIERD, c2: PIER, jit: 0.04 });
      b.add(K.box(1.35, 0.22, 0.85), { p: [XF, yc + 0.05, zc + 0.05], c: PIERL, jit: 0 });
      b.add(K.box(0.7, 0.18, 0.4), { p: [XF, yc + 0.22, zc + 0.05], c: 0x2a2320, jit: 0 });
      cerc(XF, zc, 0.6);
      if (!bras)
        for (let i = 0; i < 5; i++) {
          const a = i * 1.3,
            r = 0.1 + i * 0.1;
          fu.add(K.ico(0.25 + i * 0.09, 0), { p: [XF + Math.sin(a) * r, yc + 0.5 + i * 0.6, zc + Math.cos(a) * r], r: [i, i * 2, 0], c: K.mix(0x8a8790, 0xe8e6ee, i / 5), jit: 0.05 });
        }
      haut = Math.max(haut, yc + 0.3);
    }

    // ---- devant la porte : la buvette. Auvent rayé sur deux poteaux (niv. 1-2 ; le balcon le remplace), enseigne peinte au-dessus de la porte, banc, tonneaux-tables, ardoise
    if (!etage) {
      const za = ZO + 2.1;
      for (let i = 0; i < 9; i++) {
        const x = -2.6 + (i + 0.5) * (5.2 / 9);
        poutre(b, [x, HM - 0.25, ZO + 0.1], [x, HM - 0.95, za + 0.25], 5.2 / 9 + 0.01, 0.06, { c: i % 2 ? TOILEL : TOILE, jit: 0.02 });
      }
      for (let i = 0; i < 9; i++) {
        const x = -2.6 + (i + 0.5) * (5.2 / 9);
        plaque(b, [[-5.2 / 18, 0], [5.2 / 18, 0], [0, -0.22]], 0.02, { p: [x, HM - 0.97, za + 0.27], c: i % 2 ? TOILEL : TOILE, jit: 0 });
      }
      for (const sd of [1, -1]) {
        b.add(K.box(0.16, HM - 0.9, 0.16), { p: [sd * 2.45, (HM - 0.9) / 2, za], c: CHENE, c2: CHENEL, jit: 0.03 });
        poutre(b, [sd * 2.45, HM - 1.6, za], [sd * 2.45, HM - 1.0, za - 0.6], 0.12, 0.12, { c: CHENE });
        cerc(sd * 2.45, za, 0.2);
      }
      poutre(b, [-2.6, HM - 0.92, za], [2.6, HM - 0.92, za], 0.14, 0.14, { c: CHENE });
    }
    // l'enseigne peinte au-dessus de la porte : une planche, une chope d'or en relief
    {
      const ze = ZO + 0.08,
        ye = DH + 0.75;
      b.add(K.box(2.2, 0.62, 0.08), { p: [0, ye, ze], c: dor ? 0x3b2716 : BOISD, c2: dor ? 0x5a3a22 : BOIS, jit: 0.03 });
      b.add(K.box(2.3, 0.08, 0.1), { p: [0, ye + 0.33, ze], c: TR, ch: 's', jit: 0 });
      b.add(K.box(2.3, 0.08, 0.1), { p: [0, ye - 0.33, ze], c: TR, ch: 's', jit: 0 });
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.11, 0.12, 0.26, 8), { p: [sd * 0.62, ye, ze + 0.08], c: ORD, c2: OR, ch: 's', jit: 0 });
        b.add(K.cyl(0.12, 0.11, 0.06, 8), { p: [sd * 0.62, ye + 0.15, ze + 0.08], c: MOUSSE, jit: 0 });
        b.add(K.torus(0.07, 0.022, 3, 6, PI), { p: [sd * 0.62 + 0.12, ye, ze + 0.08], r: [0, 0, -PI / 2], c: OR, ch: 's', jit: 0 });
      }
      for (let i = 0; i < 3; i++) b.add(K.box(0.18, 0.05, 0.04), { p: [-0.25 + i * 0.25, ye + 0.02 * (i % 2), ze + 0.07], r: [0, 0, 0.3 - i * 0.3], c: TR2, ch: 's', jit: 0 });
    }
    // le banc contre la façade, les tonneaux-tables et leurs chopes, l'ardoise du jour
    {
      const xb = -2.75;
      b.add(K.box(1.9, 0.08, 0.42), { p: [xb, yd + 0.48, ZO + 0.32], c: BOISL, jit: 0.03 });
      for (const k of [-0.75, 0.75]) b.add(K.box(0.08, 0.46, 0.36), { p: [xb + k, yd + 0.23, ZO + 0.32], c: BOISD, jit: 0 });
      chaine(xb - 0.8, ZO + 0.35, xb + 0.8, ZO + 0.35, 0.3);
      for (const q of terr ? [[2.45, ZO + 0.65]] : [[2.45, ZO + 0.65], [3.9, ZO + 0.7]]) {
        tonneau(b, q[0], yd + 0.5, q[1], 0.36, 1.0, true, q[0]);
        chope(b, q[0] - 0.1, yd + 1.0, q[1] + 0.08, 0.4, null, true);
        chope(b, q[0] + 0.14, yd + 1.0, q[1] - 0.1, 2.2, null, false);
        cerc(q[0], q[1], 0.48);
      }
      b.group({ p: [1.25, yd, ZO + 1.55], r: [0, -0.35, 0] }, g => {
        g.add(K.box(0.62, 0.86, 0.05), { p: [0, 0.75, 0.13], r: [-0.17, 0, 0], c: 0x2d3330, jit: 0 });
        g.add(K.box(0.7, 0.94, 0.05), { p: [0, 0.75, 0.11], r: [-0.17, 0, 0], c: BOIS, jit: 0 });
        g.add(K.box(0.66, 0.94, 0.05), { p: [0, 0.75, -0.13], r: [0.17, 0, 0], c: BOISD, jit: 0 });
        for (let i = 0; i < 4; i++) g.add(K.box(0.38 - (i % 2) * 0.12, 0.035, 0.02), { p: [-0.04, 0.98 - i * 0.14, 0.175 + i * 0.024], r: [-0.17, 0, 0], c: 0xf2efe4, jit: 0 });
      });
      cerc(1.25, ZO + 1.55, 0.35);
    }
    // ---- niveau 2 : l'enseigne pendue à sa potence de fer forgé (une chope d'or), les deux lanternes de la porte
    if (tuile) {
      const xs = 3.9,
        ys = etage ? Y2 - 0.65 : HM - 0.75,
        zs = ZO + (etage ? 0.45 : 0.05);
      poutre(b, [xs, ys, zs], [xs, ys, zs + 1.5], 0.07, 0.07, { c: dor ? OR : FER, ch: 's', jit: 0 });
      poutre(b, [xs, ys - 0.6, zs], [xs, ys, zs + 0.9], 0.05, 0.05, { c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.torus(0.18, 0.025, 3, 10), { p: [xs, ys - 0.2, zs + 0.35], r: [0, PI / 2, 0], c: dor ? OR : FER, ch: 's', jit: 0 });
      for (const z of [zs + 0.75, zs + 1.35]) b.add(K.box(0.03, 0.22, 0.03), { p: [xs, ys - 0.12, z], c: FER, ch: 's', jit: 0 });
      b.add(K.box(0.12, 0.8, 0.82), { p: [xs, ys - 0.62, zs + 1.05], c: dor ? 0x3b2716 : BOISD, c2: dor ? 0x5a3a22 : BOIS, jit: 0.03 });
      b.add(K.box(0.08, 0.9, 0.92), { p: [xs, ys - 0.62, zs + 1.05], c: TR, ch: 's', jit: 0 });
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.14, 0.15, 0.34, 8), { p: [xs + sd * 0.07, ys - 0.66, zs + 1.0], s: [0.5, 1, 1], c: ORD, c2: OR, ch: 's', jit: 0 });
        b.add(K.cyl(0.15, 0.14, 0.07, 8), { p: [xs + sd * 0.07, ys - 0.46, zs + 1.0], s: [0.5, 1, 1], c: MOUSSE, jit: 0 });
        b.add(K.torus(0.09, 0.025, 3, 6, PI), { p: [xs + sd * 0.07, ys - 0.66, zs + 1.15], r: [0, -PI / 2, -PI / 2], c: OR, ch: 's', jit: 0 });
      }
      for (const sd of [1, -1]) {
        b.add(K.box(0.08, 0.08, 0.4), { p: [sd * 1.35, 2.75, ZO + 0.2], c: FER, ch: 's', jit: 0 });
        b.add(K.box(0.24, 0.34, 0.24), { p: [sd * 1.35, 2.52, ZO + 0.38], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        b.add(K.cone(0.2, 0.18, 4), { p: [sd * 1.35, 2.78, ZO + 0.38], r: [0, PI / 4, 0], c: TR, ch: 's', jit: 0 });
      }
    }

    // ---- niveau 4 : la terrasse de planches devant la façade (garde-corps, petites tables), les lampions ; la tonnelle couverte de vigne à gauche
    if (terr) {
      b.add(K.box(2 * XD, YD, ZD - ZO), { p: [0, YD / 2, (ZD + ZO) / 2], c: BOISD, c2: BOIS, jit: 0.02 });
      for (let i = 0; i < 12; i++) dalle(b, -XD, XD, ZO + (i * (ZD - ZO)) / 12, ZO + ((i + 0.92) * (ZD - ZO)) / 12, YD + 0.005, i % 2 ? BOISL : PAL.plank, 0.03);
      const rail = (x0, z0, x1, z1) => {
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.9));
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n,
            z = z0 + ((z1 - z0) * i) / n;
          b.add(K.box(0.12, 0.85, 0.12), { p: [x, YD + 0.42, z], c: CHENE, jit: 0.03 });
        }
        poutre(b, [x0, YD + 0.86, z0], [x1, YD + 0.86, z1], 0.12, 0.1, { c: dor ? OR : BOISL, ch: dor ? 's' : 'm', jit: 0 });
        poutre(b, [x0, YD + 0.45, z0], [x1, YD + 0.45, z1], 0.07, 0.07, { c: BOISD, jit: 0 });
        chaine(x0, z0, x1, z1, 0.2);
      };
      for (const sd of [1, -1]) {
        rail(sd * XD, ZD - 0.06, sd * 1.25, ZD - 0.06);
        rail(sd * XD, ZO + 0.6, sd * XD, ZD - 0.06);
      }
      // deux petites tables rondes et leurs tabourets
      for (const sd of [1, -1]) {
        const x = sd * 3.45,
          z = 6.05;
        b.add(K.cyl(0.45, 0.45, 0.06, 10), { p: [x, YD + 0.78, z], c: BOISL, jit: 0.03 });
        b.add(K.cyl(0.06, 0.18, 0.75, 6), { p: [x, YD + 0.38, z], c: BOISD, jit: 0 });
        for (const k of [1, -1]) b.add(K.cyl(0.18, 0.16, 0.48, 7), { p: [x + k * 0.68, YD + 0.24, z], c: BOIS, c2: BOISL, jit: 0.03 });
        chope(b, x - 0.12, YD + 0.81, z + 0.1, 1, null, true);
        chope(b, x + 0.16, YD + 0.81, z - 0.08, 3, null, true);
        cerc(x, z, 0.75);
      }
      // les lampions : deux poteaux aux coins de la terrasse, une guirlande qui pend de l'un à l'autre devant le balcon, deux qui rejoignent la façade
      const LAMP = [0xff6a4a, 0xffd25a, 0x7ee07a, 0x6ac8ff, 0xff9ad8, 0xffa040],
        guirlande = (a, c, n, f) => {
          const P = [];
          for (let i = 0; i <= 8; i++) {
            const t = i / 8;
            P.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - f * Math.sin(PI * t), a[2] + (c[2] - a[2]) * t]);
          }
          b.add(K.tube(P, 0.012, 3, { open: true }), { c: 0x2a2320, jit: 0 });
          for (let i = 1; i < n; i++) {
            const t = i / n,
              x = a[0] + (c[0] - a[0]) * t,
              y = a[1] + (c[1] - a[1]) * t - f * Math.sin(PI * t),
              z = a[2] + (c[2] - a[2]) * t;
            b.add(K.oct(0.13), { p: [x, y - 0.13, z], s: [1, 1.25, 1], r: [0, i, 0], c: LAMP[i % LAMP.length], ch: 'g', jit: 0 });
          }
        };
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.07, 0.09, 3.2, 6), { p: [sd * (XD - 0.05), YD + 1.6, ZD - 0.08], c: CHENE, c2: CHENEL, jit: 0 });
        b.add(K.oct(0.1), { p: [sd * (XD - 0.05), YD + 3.25, ZD - 0.08], c: dor ? OR : FER, ch: 's', jit: 0 });
        guirlande([sd * (XD - 0.05), YD + 3.1, ZD - 0.08], [sd * (WO - 0.1), HM - 0.2, ZO + 0.08], 7, 0.35);
      }
      guirlande([-(XD - 0.05), YD + 3.1, ZD - 0.08], [XD - 0.05, YD + 3.1, ZD - 0.08], 13, 0.55);
      // la tonnelle, à gauche : six poteaux, longerons, traverses, la vigne (ceps tordus, feuillage, grappes), une longue table et ses bancs, des lampions
      const X0 = -WO - 0.25,
        X1 = -7.55,
        ZT = [1.75, -0.6, -2.95],
        yt = 2.75;
      for (const x of [X0, X1])
        for (const z of ZT) {
          b.add(K.box(0.18, yt, 0.18), { p: [x, yt / 2, z], c: CHENE, c2: CHENEL, jit: 0.03 });
          cerc(x, z, 0.2);
        }
      for (const x of [X0, X1]) b.add(K.box(0.18, 0.2, ZT[0] - ZT[2] + 0.4), { p: [x, yt + 0.08, (ZT[0] + ZT[2]) / 2], c: CHENE, jit: 0.03 });
      for (let i = 0; i < 9; i++) b.add(K.box(X0 - X1 + 0.4, 0.12, 0.12), { p: [(X0 + X1) / 2, yt + 0.24, ZT[2] - 0.1 + (i * (ZT[0] - ZT[2] + 0.2)) / 8], c: BOIS, jit: 0.03 });
      for (const q of [[X1, ZT[0]], [X1, ZT[2]], [X0, ZT[1]]])
        b.add(K.tube(K.curve([[q[0], 0, q[1]], [q[0] + 0.12, 0.8, q[1] + 0.1], [q[0] - 0.1, 1.6, q[1] - 0.08], [q[0] + 0.05, yt + 0.2, q[1]]], 6), [0.09, 0.08, 0.07, 0.06, 0.06, 0.05, 0.05], 4, { open: true }), { c: PAL.barkD, c2: PAL.bark, jit: 0.06 });
      for (let i = 0; i < 16; i++) {
        const x = X1 + 0.35 + ((i * 0.37) % 1) * (X0 - X1 - 0.6),
          z = ZT[2] + 0.1 + ((i * 0.61) % 1) * (ZT[0] - ZT[2] - 0.2);
        b.add(K.ico(0.42 + (i % 3) * 0.08, 0), { p: [x, yt + 0.38, z], s: [1.2, 0.5, 1.2], r: [0, i, 0], c: FEUIL, c2: FEUILL, jit: 0.07 });
      }
      for (let i = 0; i < 9; i++) {
        const x = X1 + 0.5 + ((i * 0.43) % 1) * (X0 - X1 - 0.9),
          z = ZT[2] + 0.4 + ((i * 0.71) % 1) * (ZT[0] - ZT[2] - 0.8);
        b.add(K.cone(0.13, 0.32, 5), { p: [x, yt - 0.02, z], r: [PI, i, 0], c: RAISIN, c2: RAISINL, jit: 0.05 });
      }
      // la longue table et ses bancs
      {
        const xt = (X0 + X1) / 2,
          zt0 = ZT[2] + 0.55,
          zt1 = ZT[0] - 0.55;
        b.add(K.box(0.85, 0.08, zt1 - zt0), { p: [xt, 0.78, (zt0 + zt1) / 2], c: BOISL, jit: 0.03 });
        for (const z of [zt0 + 0.3, zt1 - 0.3]) b.add(K.box(0.7, 0.74, 0.08), { p: [xt, 0.37, z], c: BOISD, jit: 0 });
        for (const sd of [1, -1]) {
          b.add(K.box(0.34, 0.07, zt1 - zt0 - 0.2), { p: [xt + sd * 0.72, 0.46, (zt0 + zt1) / 2], c: BOIS, jit: 0.03 });
          for (const z of [zt0 + 0.4, zt1 - 0.4]) b.add(K.box(0.3, 0.44, 0.07), { p: [xt + sd * 0.72, 0.22, z], c: BOISD, jit: 0 });
        }
        for (let i = 0; i < 5; i++) chope(b, xt + (i % 2 ? 0.2 : -0.22), 0.82, zt0 + 0.5 + i * ((zt1 - zt0 - 1) / 4), i, null, i % 2 === 0);
        chaine(xt, zt0, xt, zt1, 0.75);
      }
      for (const z of [ZT[0], ZT[2]]) guirlande([X1, yt + 0.05, z], [X0, yt + 0.05, z], 5, 0.25);
      guirlande([X1, yt + 0.05, ZT[2]], [X1, yt + 0.05, ZT[0]], 9, 0.35);
    }

    // ---- niveau 5 : la brasserie à droite. Une halle ouverte (poteaux, toit de tuiles en appentis), deux grandes cuves de cuivre sur leurs foyers de brique,
    // une petite, les tuyaux qui rentrent dans la taverne, sacs de malt et tonneaux ; la grande cheminée de brique qui fume
    if (bras) {
      const X0 = WO + 0.2,
        X1 = 7.3,
        Z0 = -3.25,
        Z1 = 1.6,
        ya = HM - 0.35,
        yb = 2.75;
      for (const x of [X1])
        for (const z of [Z0, (Z0 + Z1) / 2, Z1]) {
          b.add(K.box(0.2, yb, 0.2), { p: [x, yb / 2, z], c: CHENE, c2: CHENEL, jit: 0.03 });
          cerc(x, z, 0.22);
        }
      for (const z of [Z0, Z1]) b.add(K.box(0.2, ya, 0.2), { p: [X0, ya / 2, z], c: CHENE, jit: 0.03 });
      poutre(b, [X1, yb, Z0 - 0.1], [X1, yb, Z1 + 0.1], 0.22, 0.22, { c: CHENE });
      {
        const al = Math.atan2(yb - ya, X1 - X0),
          l = Math.hypot(X1 - X0 + 0.25, ya - yb);
        b.add(K.box(l, 0.2, Z1 - Z0 + 0.3), { p: [(X0 + X1 + 0.25) / 2, (ya + yb) / 2 + 0.12, (Z0 + Z1) / 2], r: [0, 0, al], c: TUIL, c2: TUILL, jit: 0.03 });
        for (let i = 0; i < 4; i++) {
          const u = (i + 0.5) / 4;
          b.add(K.box(0.07, 0.09, Z1 - Z0 + 0.32), { p: [X0 + (X1 - X0) * u + 0.1, ya + (yb - ya) * u + 0.24, (Z0 + Z1) / 2], r: [0, 0, al], c: 0x7a2e22, jit: 0 });
        }
      }
      dalle(b, X0, X1 + 0.1, Z0 - 0.1, Z1 + 0.1, 0.03, PIERD, 0.05);
      // les cuves : foyer de brique (braises), cuve de cuivre, dôme, trappe, col de cygne
      const cuve = (x, z, r, h) => {
        b.add(K.cyl(r + 0.12, r + 0.16, 0.55, 10), { p: [x, 0.28, z], c: BRIQ, c2: BRIQL, jit: 0.05 });
        b.add(K.box(0.4, 0.26, 0.1), { p: [x, 0.25, z + r + 0.13], c: 0xff7a2e, c2: 0xffd27a, ch: 'g', jit: 0 });
        b.add(K.cyl(r, r * 0.96, h, 12), { p: [x, 0.55 + h / 2, z], c: CUIV, c2: CUIVL, ch: 's', jit: 0.02 });
        b.add(K.dome(r, 12, 3), { p: [x, 0.55 + h, z], c: CUIV, c2: CUIVL, ch: 's', jit: 0 });
        for (const t of [0.2, 0.8]) b.add(K.cyl(r + 0.02, r + 0.02, 0.05, 12, { open: true }), { p: [x, 0.55 + h * t, z], c: dor ? OR : LAIL, ch: 's', jit: 0 });
        b.add(K.cyl(0.14, 0.14, 0.1, 8), { p: [x, 0.58 + h + r * 0.98, z], c: LAIL, ch: 's', jit: 0 });
        b.add(K.tube(K.curve([[x, 0.6 + h + r, z], [x, 1.05 + h + r, z], [x - 0.5, 1.2 + h + r, z], [X0 - 0.45, ya - 0.5, z]], 8), 0.07, 5, { open: true }), { c: CUIV, c2: CUIVL, ch: 's', jit: 0 });
        cerc(x, z, r + 0.2);
      };
      cuve(6.2, -1.95, 0.75, 1.35);
      cuve(6.25, 0.3, 0.68, 1.15);
      // sacs de malt, tonneaux empilés, une pelle à brasser
      for (let i = 0; i < 4; i++) b.add(K.box(0.5, 0.42, 0.36, 0.8, 0.8), { p: [X0 + 0.45 + (i % 2) * 0.5, 0.21 + Math.floor(i / 2) * 0.38, Z1 - 0.3 - (i % 2) * 0.05], r: [0, i * 0.3, 0], c: 0xc9b07a, c2: 0xe3d0a0, jit: 0.05 });
      cerc(X0 + 0.7, Z1 - 0.3, 0.5);
      tonneau(b, 6.85, 0.4, 1.2, 0.36, 0.9, false, 0);
      tonneau(b, 6.7, 0.4, Z0 + 0.5, 0.36, 0.9, false, PI / 2);
      poutre(b, [X0 + 0.25, 0.1, Z0 + 1.0], [X0 + 0.55, 2.2, Z0 + 0.9], 0.06, 0.06, { c: BOISL, jit: 0 });
      // la grande cheminée de brique, carrée, cerclée ; elle fume (pièce animée)
      {
        const xc = 6.55,
          zc = -3.6,
          hc = 12.4;
        b.add(K.box(1.0, hc, 1.0, 0.82, 0.82), { p: [xc, hc / 2, zc], c: BRIQ, c2: BRIQL, jit: 0.04 });
        for (const y of [hc * 0.35, hc * 0.7]) b.add(K.box(0.98 - (y / hc) * 0.17, 0.12, 0.98 - (y / hc) * 0.17), { p: [xc, y, zc], c: dor ? OR : FER, ch: 's', jit: 0 });
        b.add(K.box(1.05, 0.35, 1.05), { p: [xc, hc + 0.1, zc], c: PIERL, jit: 0 });
        b.add(K.box(0.6, 0.12, 0.6), { p: [xc, hc + 0.3, zc], c: 0x2a2320, jit: 0 });
        cerc(xc, zc, 0.6);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.1,
            r = 0.15 + i * 0.12;
          fu.add(K.ico(0.3 + i * 0.11, 0), { p: [xc + Math.sin(a) * r, hc + 0.7 + i * 0.7, zc + Math.cos(a) * r], r: [i, i * 2, 0], c: K.mix(0x8a8790, 0xe8e6ee, i / 6), jit: 0.05 });
        }
        haut = Math.max(haut, hc + 0.5);
      }
    }

    // ---- niveau 6 : la girouette (une chope d'or et sa flèche, pièce qui tourne au vent) sur le faîtage de la façade
    let gp = null;
    if (dor) {
      gp = [0, yR + 1.1, zr1 - 0.25];
      gi.add(K.cyl(0.03, 0.03, 0.7, 5), { p: [gp[0], gp[1] + 0.1, gp[2]], c: OR, ch: 's', jit: 0 });
      gi.add(K.box(1.4, 0.05, 0.05), { p: [gp[0], gp[1] + 0.25, gp[2]], c: OR, ch: 's', jit: 0 });
      gi.add(K.cone(0.1, 0.25, 4), { p: [gp[0] + 0.78, gp[1] + 0.25, gp[2]], r: [0, 0, -PI / 2], c: OR, ch: 's', jit: 0 });
      plaque(gi, [[0, 0.2], [-0.32, 0.06], [-0.32, -0.06], [0, -0.2]], 0.03, { p: [gp[0] - 0.62, gp[1] + 0.25, gp[2]], c: OR, ch: 's', jit: 0 });
      gi.add(K.cyl(0.15, 0.16, 0.34, 8), { p: [gp[0], gp[1] + 0.62, gp[2]], c: ORD, c2: OR, ch: 's', jit: 0 });
      gi.add(K.cyl(0.16, 0.15, 0.07, 8), { p: [gp[0], gp[1] + 0.82, gp[2]], c: 0xfff2c4, ch: 's', jit: 0 });
      gi.add(K.torus(0.09, 0.025, 3, 6, PI), { p: [gp[0] + 0.16, gp[1] + 0.63, gp[2]], r: [0, 0, -PI / 2], c: OR, ch: 's', jit: 0 });
      b.add(K.cyl(0.07, 0.1, 0.3, 6), { p: [gp[0], gp[1] - 0.15, gp[2]], c: OR, ch: 's', jit: 0 });
      haut = Math.max(haut, gp[1] + 1.0);
    }

    // ---- dedans : le plancher, le lambris, les murs chaulés et leurs poteaux, le plafond à solives et ses deux grosses poutres
    {
      const n = 20,
        dx = (2 * W) / n;
      for (let i = 0; i < n; i++) dalle(d, -W + i * dx, -W + (i + 1) * dx, ZJ, ZI + 0.25, Y0 + 0.005, i % 3 === 0 ? BOIS : i % 3 === 1 ? PAL.plank : 0x9a6c3e, 0.04);
      const yl = Y0 + 1.05,
        yh = HM - 0.32,
        mur = (p, w, ry) => {
          pan(d, [p[0], (yl + yh) / 2, p[1]], w, yh - yl, { ry, c: CREPID, c2: CREPI });
          d.group({ p: [p[0], 0, p[1]], r: [0, ry, 0] }, g => {
            g.add(K.box(w, yl - Y0, 0.06), { p: [0, (yl + Y0) / 2, 0.02], c: BOISD, c2: BOIS, jit: 0.03 });
            g.add(K.box(w, 0.08, 0.1), { p: [0, yl, 0.04], c: CHENE, jit: 0 });
            const m = Math.max(1, Math.round(w / 1.4));
            for (let i = 0; i <= m; i++) g.add(K.box(0.16, yh - yl, 0.06), { p: [-w / 2 + 0.08 + (i * (w - 0.16)) / m, (yl + yh) / 2, 0.03], c: CHENE, c2: CHENEL, jit: 0.04 });
          });
        };
      for (const sd of [1, -1]) mur([sd * (W - 0.01), (ZI + ZJ) / 2], ZI - ZJ, (-sd * PI) / 2);
      mur([0, ZJ + 0.01], 2 * W, 0);
      for (const sd of [1, -1]) {
        const wx = W - DP - 0.2;
        mur([sd * (W - wx / 2), ZI - 0.01], wx, PI);
      }
      pan(d, [0, (DH + 0.36 + yh) / 2, ZI - 0.01], 2 * DP + 0.4, yh - DH - 0.36, { ry: PI, c: CREPID, c2: CREPI });
      d.add(K.box(2 * DP + 0.9, 0.34, 0.1), { p: [0, DH + 0.18, ZI - 0.04], c: CHENE, c2: CHENEL, jit: 0.03 });
      // le plafond de planches, les solives, les deux grosses poutres et leurs corbeaux
      pan(d, [0, HM - 0.1, (ZI + ZJ) / 2], 2 * W, ZI - ZJ, { rx: PI / 2, c: 0x7a5434 });
      for (let i = 0; i < 11; i++) d.add(K.box(2 * W, 0.18, 0.14), { p: [0, HM - 0.2, ZJ + 0.3 + (i * (ZI - ZJ - 0.6)) / 10], c: CHENE, c2: CHENEL, jit: 0.04 });
      for (const x of [-1.7, 2.55]) {
        d.add(K.box(0.3, 0.32, ZI - ZJ), { p: [x, HM - 0.42, (ZI + ZJ) / 2], c: CHENE, c2: CHENEL, jit: 0.03 });
        for (const z of [ZI - 0.2, ZJ + 0.2]) poutre(d, [x, HM - 1.0, z], [x, HM - 0.55, z - Math.sign(z) * 0.5], 0.2, 0.18, { c: CHENE });
      }
      // les fenêtres vues de dedans (petits carreaux allumés)
      const fd = (p, ry, w, h) =>
        d.group({ p, r: [0, ry, 0] }, g => {
          g.add(K.box(w, h, 0.04), { c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          g.add(K.box(w + 0.2, 0.12, 0.2), { p: [0, -h / 2 - 0.06, 0.06], c: BOISL, jit: 0 });
          for (const a of [0, 1]) g.add(K.box(a ? 0.05 : w, a ? h : 0.05, 0.06), { p: [0, 0, 0.03], c: CHENE, jit: 0 });
          for (const sd of [1, -1]) g.add(K.box(0.1, h + 0.1, 0.08), { p: [sd * (w / 2 + 0.05), 0, 0.03], c: CHENE, jit: 0 });
        });
      for (const sd of [1, -1]) {
        fd([sd * 2.75, 1.85, ZI - 0.09], PI, 1.0, 1.25);
        fd([sd * (W - 0.09), 1.85, 2.55], (-sd * PI) / 2, 0.9, 1.2);
      }
      fd([-1.55, 2.0, ZJ + 0.09], 0, 0.7, 0.9);
      // les lanternes murales (verre allumé, potence de fer)
      for (const q of [[-1.45, ZI - 0.05, PI], [1.45, ZI - 0.05, PI], [-W + 0.05, -2.95, PI / 2], [W - 0.05, 1.75, -PI / 2]])
        d.group({ p: [q[0], Y0 + 2.45, q[1]], r: [0, q[2], 0] }, g => {
          g.add(K.box(0.06, 0.06, 0.3), { p: [0, 0.18, 0.15], c: FER, ch: 's', jit: 0 });
          g.add(K.box(0.2, 0.28, 0.2), { p: [0, 0, 0.3], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          g.add(K.cone(0.17, 0.14, 4), { p: [0, 0.2, 0.3], r: [0, PI / 4, 0], c: TR, ch: 's', jit: 0 });
        });
    }

    // ---- le comptoir à gauche : caisson de chêne à panneaux, dessus de bois clair, barre de laiton, tireuses, chopes ; derrière, les étagères de bouteilles
    {
      const xc = -2.85,
        z0 = -2.3,
        z1 = 1.3,
        lc = z1 - z0,
        zm = (z0 + z1) / 2;
      d.add(K.box(0.6, 1.0, lc), { p: [xc, Y0 + 0.5, zm], c: CHENE, c2: CHENEL, jit: 0.03 });
      for (let i = 0; i < 5; i++) d.add(K.box(0.04, 0.6, lc / 5 - 0.16), { p: [xc + 0.31, Y0 + 0.5, z0 + (i + 0.5) * (lc / 5)], c: BOISD, c2: BOIS, jit: 0.03 });
      d.add(K.box(0.78, 0.08, lc + 0.12), { p: [xc + 0.05, Y0 + 1.04, zm], c: BOISL, c2: 0xd2a26a, jit: 0.02 });
      d.add(K.cyl(0.03, 0.03, lc, 6), { p: [xc + 0.42, Y0 + 0.16, zm], r: [PI / 2, 0, 0], c: TR, c2: TR2, ch: 's', jit: 0 });
      // trois tireuses de laiton, des chopes pleines, un torchon, une coupe de pommes
      for (const z of [-2.0, -1.6, -1.2]) {
        d.add(K.cyl(0.05, 0.07, 0.45, 6), { p: [xc - 0.1, Y0 + 1.3, z], c: TR, c2: TR2, ch: 's', jit: 0 });
        d.add(K.box(0.05, 0.22, 0.05), { p: [xc - 0.1, Y0 + 1.62, z], r: [0, 0, 0.3], c: CHENE, jit: 0 });
        d.add(K.box(0.14, 0.04, 0.06), { p: [xc + 0.02, Y0 + 1.42, z], c: TR, ch: 's', jit: 0 });
      }
      chope(d, xc + 0.18, Y0 + 1.08, 0.2, 0.5, null, true);
      chope(d, xc + 0.15, Y0 + 1.08, 0.5, 2.0, LAI, true);
      chope(d, xc + 0.2, Y0 + 1.08, -2.0, 1.2, null, true);
      d.add(K.cyl(0.2, 0.12, 0.1, 8), { p: [xc + 0.05, Y0 + 1.13, 0.95], c: BOISD, jit: 0 });
      for (let i = 0; i < 4; i++) d.add(K.ico(0.055, 0), { p: [xc + 0.05 + Math.sin(i * 1.6) * 0.09, Y0 + 1.2 + (i > 2 ? 0.06 : 0), 0.95 + Math.cos(i * 1.6) * 0.09], c: i % 2 ? 0xd8402e : 0x8cc04a, jit: 0.04 });
      chaine(xc, z0, xc, z1, 0.38);
      cerc(xc, z1 + 0.1, 0.38);
      // les étagères de bouteilles contre le mur, des chopes pendues à une poutre au-dessus du comptoir
      for (const y of [1.35, 1.85, 2.35]) {
        d.add(K.box(0.34, 0.06, lc), { p: [-W + 0.18, Y0 + y, zm], c: BOIS, c2: BOISL, jit: 0.03 });
        for (let i = 0; i < 6; i++) {
          const z = z0 + 0.2 + i * ((lc - 0.4) / 5),
            c = [0x2f6a3a, 0x7a2e40, 0x3a5a8a, 0x9a7a2a, 0x5a3a7a][(i + y * 3) % 5 | 0];
          d.add(K.cyl(0.055, 0.06, 0.24, 5), { p: [-W + 0.2, Y0 + y + 0.15, z], c, c2: K.mix(c, 0xffffff, 0.35), ch: 's', jit: 0 });
          d.add(K.cone(0.04, 0.12, 4), { p: [-W + 0.2, Y0 + y + 0.33, z], c, ch: 's', jit: 0 });
        }
      }
      d.add(K.box(0.14, 0.14, lc + 0.4), { p: [xc + 0.05, HM - 1.15, zm], c: CHENE, jit: 0.03 });
      for (const z of [z0 + 0.1, z1 - 0.1]) d.add(K.box(0.04, 0.95, 0.04), { p: [xc + 0.05, HM - 0.65, z], c: FER, jit: 0 });
      for (let i = 0; i < 5; i++) {
        const z = z0 + 0.3 + i * ((lc - 0.6) / 4);
        d.add(K.box(0.02, 0.1, 0.02), { p: [xc + 0.05, HM - 1.27, z], c: FER, jit: 0 });
        chope(d, xc + 0.05, HM - 1.49, z, i * 0.9, i % 3 === 1 ? LAI : null, false);
      }
      // deux jambons et une tresse d'ail pendus près des tonneaux
      for (const q of [[-3.6, -2.75], [-3.2, -2.75]]) {
        d.add(K.box(0.02, 0.4, 0.02), { p: [q[0], HM - 0.6, q[1]], c: PAL.rope, jit: 0 });
        d.add(K.sph(0.13, 7, 5), { p: [q[0], HM - 1.0, q[1]], s: [1, 1.7, 1], c: 0x9a4a2e, c2: 0xc87a50, jit: 0.04 });
      }
    }
    // ---- les tonneaux du fond, couchés sur leur chantier, un troisième par-dessus ; robinets de laiton
    {
      const zt = -3.8;
      for (const x of [-3.85, -2.95]) {
        tonneau(d, x, Y0 + 0.62, zt, 0.42, 0.95, false, 0);
        d.add(K.cyl(0.03, 0.03, 0.16, 5), { p: [x, Y0 + 0.5, zt + 0.55], r: [PI / 2, 0, 0], c: TR, ch: 's', jit: 0 });
        d.add(K.box(0.05, 0.12, 0.05), { p: [x, Y0 + 0.43, zt + 0.62], c: TR, ch: 's', jit: 0 });
      }
      tonneau(d, -3.4, Y0 + 1.36, zt, 0.38, 0.9, false, 0);
      for (const sd of [1, -1]) d.add(K.box(1.95, 0.14, 0.12), { p: [-3.4, Y0 + 0.14, zt + sd * 0.32], c: CHENE, jit: 0 });
      cerc(-3.4, zt, 0.95);
      cerc(-2.75, zt + 0.1, 0.55);
      tonneau(d, -1.3, Y0 + 0.45, -3.85, 0.33, 0.85, true, 0);
      chope(d, -1.3, Y0 + 0.88, -3.85, 0.3, null, false);
      cerc(-1.3, -3.85, 0.45);
    }
    // ---- l'aubergiste derrière son comptoir (pièce animée : il se balance ; son bras essuie une chope) : tablier, gilet, crâne chauve, grosse moustache
    {
      const SK = PAL.skin;
      pa.group({ p: [-3.6, Y0, -0.5], r: [0, PI / 2, 0] }, g => {
        for (const sd of [1, -1]) g.add(K.cyl(0.1, 0.09, 0.8, 6), { p: [sd * 0.12, 0.4, 0], c: 0x3b3a44, jit: 0 });
        g.add(K.sph(0.36, 9, 7), { p: [0, 1.02, 0.02], s: [1, 1.15, 0.9], c: 0xf2eee2, c2: 0xffffff, jit: 0 });
        g.add(K.box(0.62, 0.5, 0.08, 1, 1), { p: [0, 1.15, 0.27], c: 0x5a3a24, c2: 0x7a5232, jit: 0.03 });
        g.add(K.box(0.56, 0.75, 0.06, 1.05, 1), { p: [0, 0.68, 0.33], c: 0xf3ead6, c2: 0xe8dcc0, jit: 0.02 });
        g.add(K.box(0.6, 0.06, 0.38), { p: [0, 0.98, 0.1], c: 0xe8dcc0, jit: 0 });
        g.add(K.cyl(0.11, 0.12, 0.12, 7), { p: [0, 1.46, 0], c: SK, jit: 0 });
        g.add(K.sph(0.2, 9, 7), { p: [0, 1.66, 0.01], s: [1, 1.05, 1], c: SK, c2: K.mix(SK, 0xffffff, 0.15), flat: false, jit: 0 });
        g.add(K.sph(0.06, 6, 4), { p: [0, 1.64, 0.2], c: 0xe0866a, flat: false, jit: 0 });
        for (const sd of [1, -1]) {
          g.add(K.box(0.04, 0.05, 0.02), { p: [sd * 0.075, 1.72, 0.185], c: 0x1c2127, jit: 0 });
          g.add(K.box(0.09, 0.03, 0.03), { p: [sd * 0.08, 1.77, 0.18], r: [0, 0, sd * 0.2], c: 0x6a4a30, jit: 0 });
          g.add(K.cone(0.04, 0.17, 5), { p: [sd * 0.1, 1.585, 0.185], r: [0.25, 0, -sd * 2.2], c: 0x5a3a22, c2: 0x7a5a38, jit: 0 });
          g.add(K.ico(0.08, 0), { p: [sd * 0.17, 1.7, -0.04], s: [0.7, 1.2, 1], c: 0x6a4a30, jit: 0.05 });
          g.add(K.ico(0.05, 0), { p: [sd * 0.2, 1.66, 0.02], c: SK, jit: 0 });
        }
        g.add(K.tube([[0.27, 1.32, 0], [0.4, 1.05, 0.12], [0.3, 1.0, 0.33]], [0.09, 0.08, 0.075], 5), { c: 0xf2eee2, jit: 0 });
        g.add(K.ico(0.07, 0), { p: [0.27, 1.02, 0.38], c: SK, jit: 0 });
      });
      br.group({ p: [-3.6, Y0, -0.5], r: [0, PI / 2, 0] }, g => {
        g.add(K.tube([[-0.27, 1.32, 0], [-0.38, 1.08, 0.15], [-0.18, 1.12, 0.36]], [0.09, 0.08, 0.075], 5), { c: 0xf2eee2, jit: 0 });
        g.add(K.ico(0.07, 0), { p: [-0.14, 1.13, 0.4], c: PAL.skin, jit: 0 });
        chope(g, -0.1, 1.0, 0.44, 0, LAI, false);
        g.add(K.box(0.16, 0.18, 0.03), { p: [-0.02, 1.16, 0.44], r: [0.2, 0.3, 0.4], c: 0xf3ead6, jit: 0 });
      });
      cerc(-3.6, -0.5, 0.38);
    }
    // ---- la grande cheminée du fond : jambages et linteau de pierre, foyer noirci, chenets et bûches, flammes (pièce animée) ;
    // la marmite pendue à sa crémaillère (niv. 1-4), la broche et son rôti (niv. 5-6, la cheminée s'élargit) ; le manteau de chêne, la hotte
    {
      const FW = bras ? 3.0 : 2.5,
        zf = ZJ + 0.45,
        yo = 1.2;
      for (const sd of [1, -1]) d.add(K.box(0.4, yo + 0.33, 0.9), { p: [XF + sd * (FW / 2 - 0.2), Y0 + (yo + 0.33) / 2, ZJ + 0.45], c: PIERD, c2: PIERL, jit: 0.04 });
      d.add(K.box(FW, 0.34, 0.9), { p: [XF, Y0 + yo + 0.16, ZJ + 0.45], c: PIERD, c2: PIER, jit: 0.03 });
      d.add(K.box(FW - 0.8, yo, 0.05), { p: [XF, Y0 + yo / 2, ZJ + 0.03], c: 0x221c1a, c2: 0x3a302a, jit: 0.03 });
      for (const sd of [1, -1]) d.add(K.box(0.05, yo, 0.85), { p: [XF + sd * (FW / 2 - 0.42), Y0 + yo / 2, ZJ + 0.45], c: 0x2a221e, jit: 0 });
      d.add(K.box(FW + 0.4, 0.1, 0.65), { p: [XF, Y0 + 0.05, ZJ + 1.15], c: PIERL, c2: 0xece2cc, jit: 0.03 });
      d.add(K.box(FW - 0.8, 0.12, 0.8), { p: [XF, Y0 + 0.08, zf], c: 0x3a2e28, jit: 0 });
      d.add(K.box(FW - 0.9, 0.08, 0.6), { p: [XF, Y0 + 0.16, zf], c: 0xff7a2e, c2: 0xffb060, ch: 'g', jit: 0.05 });
      for (const sd of [1, -1]) {
        d.add(K.box(0.05, 0.4, 0.05), { p: [XF + sd * 0.45, Y0 + 0.3, zf + 0.25], c: FER, ch: 's', jit: 0 });
        d.add(K.oct(0.06), { p: [XF + sd * 0.45, Y0 + 0.52, zf + 0.25], c: TR, ch: 's', jit: 0 });
      }
      for (let i = 0; i < 3; i++) d.add(K.cyl(0.09, 0.1, FW - 1.3, 6), { p: [XF, Y0 + 0.3 + (i === 2 ? 0.14 : 0), zf - 0.05 + (i - 0.5) * 0.18 * (i === 2 ? 0 : 1)], r: [0, i * 0.2 - 0.2, PI / 2], c: PAL.barkD, c2: PAL.bark, jit: 0.05 });
      for (let i = 0; i < (bras ? 5 : 4); i++) {
        const x = XF - (FW - 1.3) / 2 + 0.15 + (i * (FW - 1.6)) / ((bras ? 5 : 4) - 1);
        fe.add(K.cone(0.16 - (i % 2) * 0.04, 0.6 - (i % 2) * 0.18, 5), { p: [x, Y0 + 0.68 - (i % 2) * 0.09, zf + 0.02], r: [0, i, 0], c: 0xff7a2e, c2: 0xffe08a, ch: 'g', jit: 0 });
      }
      if (!bras) {
        d.add(K.box(0.04, 0.6, 0.04), { p: [XF, Y0 + yo - 0.3, zf - 0.05], c: FER, jit: 0 });
        d.add(K.lathe([[0.0, 0], [0.22, 0.02], [0.27, 0.16], [0.24, 0.32], [0.26, 0.35]], 9), { p: [XF, Y0 + 0.5, zf - 0.05], c: 0x262a2e, c2: 0x4a5058, ch: 's', jit: 0 });
        d.add(K.torus(0.24, 0.015, 3, 8, PI), { p: [XF, Y0 + 0.86, zf - 0.05], c: FER, jit: 0 });
      } else {
        for (const sd of [1, -1]) d.add(K.box(0.06, 0.8, 0.06), { p: [XF + sd * 1.05, Y0 + 0.4, zf + 0.3], c: FER, ch: 's', jit: 0 });
        d.add(K.cyl(0.025, 0.025, 2.3, 5), { p: [XF, Y0 + 0.78, zf + 0.3], r: [0, 0, PI / 2], c: FERL, ch: 's', jit: 0 });
        d.add(K.ico(0.24, 1), { p: [XF, Y0 + 0.78, zf + 0.3], s: [1.7, 0.9, 0.95], c: 0x8a3e1e, c2: 0xd07a3a, jit: 0.04 });
        d.add(K.box(0.04, 0.3, 0.04), { p: [XF + 1.15, Y0 + 0.65, zf + 0.3], c: FER, ch: 's', jit: 0 });
      }
      // le manteau de chêne (étagère des trophées), la hotte qui monte au plafond (le mur des records y est accroché), son bandeau
      d.add(K.box(FW + 0.5, 0.14, 0.45), { p: [XF, Y0 + 1.59, ZJ + 0.92], c: CHENE, c2: CHENEL, jit: 0.03 });
      for (const sd of [1, -1]) poutre(d, [XF + sd * (FW / 2 + 0.05), Y0 + 1.15, ZJ + 0.82], [XF + sd * (FW / 2 + 0.05), Y0 + 1.52, ZJ + 1.05], 0.12, 0.12, { c: CHENE });
      d.add(K.box(FW - 0.1, HM - 0.1 - Y0 - 1.53, 0.7), { p: [XF, (Y0 + 1.53 + HM - 0.1) / 2, ZJ + 0.35], c: PIERD, c2: PIER, jit: 0.03 });
      // le cadre du mur des records : planche de chêne, moulure dorée (or au niveau 6), deux clous forgés
      d.add(K.box(REC.w + 0.22, REC.h + 0.22, 0.06), { p: [REC.x, REC.y, REC.z - 0.04], c: CHENE, c2: CHENEL, jit: 0.02 });
      for (const sd of [1, -1]) {
        d.add(K.box(REC.w + 0.24, 0.06, 0.08), { p: [REC.x, REC.y + sd * (REC.h / 2 + 0.1), REC.z], c: TR, ch: 's', jit: 0 });
        d.add(K.box(0.06, REC.h + 0.24, 0.08), { p: [REC.x + sd * (REC.w / 2 + 0.1), REC.y, REC.z], c: TR, ch: 's', jit: 0 });
      }
      cerc(XF - FW / 2 + 0.3, ZJ + 0.6, 0.55);
      cerc(XF, ZJ + 0.55, 0.75);
      cerc(XF + FW / 2 - 0.3, ZJ + 0.6, 0.55);
      if (bras) cerc(XF, ZJ + 0.9, 0.6);
    }
    // ---- le tableau des défis (mur de droite) : cadre de chêne, liège (la toile peinte par le lobby s'y pose), fronton sculpté à la chope, deux lanternes
    {
      const x = W - 0.07;
      d.add(K.box(0.1, DEF.h + 0.24, DEF.w + 0.24), { p: [x - 0.02, DEF.y, DEF.z], c: CHENE, c2: CHENEL, jit: 0.02 });
      for (const sd of [1, -1]) {
        d.add(K.box(0.1, 0.1, DEF.w + 0.3), { p: [x - 0.04, DEF.y + sd * (DEF.h / 2 + 0.1), DEF.z], c: dor ? OR : CHENEL, ch: dor ? 's' : 'm', jit: 0 });
        d.add(K.box(0.1, DEF.h + 0.3, 0.1), { p: [x - 0.04, DEF.y, DEF.z + sd * (DEF.w / 2 + 0.1)], c: dor ? OR : CHENEL, ch: dor ? 's' : 'm', jit: 0 });
      }
      plaque(d, [[-0.75, 0], [0.75, 0], [0.55, 0.32], [0, 0.42], [-0.55, 0.32]], 0.08, { p: [x - 0.04, DEF.y + DEF.h / 2 + 0.15, DEF.z], ry: -PI / 2, c: CHENE, c2: CHENEL, jit: 0 });
      d.add(K.cyl(0.11, 0.12, 0.24, 8), { p: [x - 0.14, DEF.y + DEF.h / 2 + 0.36, DEF.z], c: TR, c2: TR2, ch: 's', jit: 0 });
      d.add(K.cyl(0.12, 0.11, 0.06, 8), { p: [x - 0.14, DEF.y + DEF.h / 2 + 0.5, DEF.z], c: MOUSSE, jit: 0 });
      // la petite étagère sous le tableau : craies, un encrier et sa plume
      d.add(K.box(0.2, 0.05, 1.3), { p: [x - 0.1, DEF.y - DEF.h / 2 - 0.18, DEF.z], c: BOIS, jit: 0 });
      d.add(K.cyl(0.05, 0.06, 0.08, 6), { p: [x - 0.12, DEF.y - DEF.h / 2 - 0.11, DEF.z + 0.55], c: 0x1c2127, ch: 's', jit: 0 });
      poutre(d, [x - 0.12, DEF.y - DEF.h / 2 - 0.09, DEF.z + 0.55], [x - 0.13, DEF.y - DEF.h / 2 + 0.02, DEF.z + 0.68], 0.02, 0.04, { c: 0xf4f1e8, jit: 0 });
      for (let i = 0; i < 3; i++) d.add(K.box(0.03, 0.03, 0.12), { p: [x - 0.1, DEF.y - DEF.h / 2 - 0.14, DEF.z - 0.3 + i * 0.07], r: [0, 0.2 * i, 0], c: 0xf4f1e8, jit: 0 });
    }
    // ---- l'escalier de meunier qui monte aux chambres (fond à droite), sa rampe
    {
      const xs = W - 0.45,
        zb = -2.05,
        zh = ZJ + 0.05,
        n = 11;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          y = Y0 + 0.2 + t * (HM - 0.5 - Y0),
          z = zb + (zh - zb) * t;
        d.add(K.box(0.85, 0.07, 0.3), { p: [xs, y, z], c: BOISL, c2: 0xd2a26a, jit: 0.03 });
      }
      for (const sd of [1, -1]) poutre(d, [xs + sd * 0.45, Y0 + 0.05, zb + 0.1], [xs + sd * 0.45, HM - 0.25, zh], 0.07, 0.28, { c: CHENE });
      for (let i = 0; i < 6; i++) {
        const t = i / 5,
          y = Y0 + 0.2 + t * (HM - 1.2 - Y0),
          z = zb + (zh - zb) * t * 0.82;
        d.add(K.box(0.05, 0.9, 0.05), { p: [xs - 0.47, y + 0.45, z], c: BOISD, jit: 0 });
      }
      poutre(d, [xs - 0.47, Y0 + 1.1, zb], [xs - 0.47, HM - 0.3, zb + (zh - zb) * 0.82], 0.08, 0.08, { c: dor ? OR : CHENEL, ch: dor ? 's' : 'm', jit: 0 });
      chaine(xs, zb - 0.1, xs, zh + 0.3, 0.48);
      d.add(K.box(0.5, 1.0, 0.04), { p: [xs, HM - 0.75, ZJ + 0.04], c: 0x1c1410, jit: 0 });
    }
    // ---- les tables : la longue table au milieu (tréteaux, bancs), deux tables rondes près de la porte (tabourets) ; chopes, assiettes, pain, chandelle, dés
    {
      const xt = 0.2,
        zt = -0.5,
        lt = 2.2;
      d.add(K.box(lt, 0.09, 0.9), { p: [xt, Y0 + 0.78, zt], c: BOISL, c2: 0xc89a62, jit: 0.02 });
      for (const sd of [1, -1]) {
        d.add(K.box(0.1, 0.72, 0.7), { p: [xt + sd * (lt / 2 - 0.3), Y0 + 0.37, zt], c: CHENE, jit: 0 });
        d.add(K.box(lt - 0.1, 0.07, 0.32), { p: [xt, Y0 + 0.46, zt + sd * 0.72], c: BOIS, c2: BOISL, jit: 0.03 });
        for (const k of [-0.8, 0.8]) d.add(K.box(0.07, 0.43, 0.26), { p: [xt + k, Y0 + 0.22, zt + sd * 0.72], c: BOISD, jit: 0 });
      }
      d.add(K.box(lt - 0.8, 0.08, 0.08), { p: [xt, Y0 + 0.22, zt], c: CHENE, jit: 0 });
      for (let i = 0; i < 4; i++) {
        const x = xt - 0.75 + i * 0.5,
          z = zt + (i % 2 ? 0.25 : -0.25);
        d.add(K.cyl(0.15, 0.13, 0.03, 8), { p: [x, Y0 + 0.84, z], c: 0xe8e0d0, jit: 0 });
        chope(d, x + 0.15, Y0 + 0.83, z - (i % 2 ? 0.12 : -0.12), i, i === 2 ? LAI : null, true);
      }
      d.add(K.sph(0.13, 7, 4), { p: [xt + 0.1, Y0 + 0.88, zt], s: [1.5, 0.7, 1], c: 0xc8843a, c2: 0xe8b060, jit: 0.04 });
      d.add(K.cyl(0.05, 0.06, 0.22, 6), { p: [xt - 0.35, Y0 + 0.94, zt + 0.02], c: 0x2f6a3a, ch: 's', jit: 0 });
      d.add(K.cyl(0.025, 0.025, 0.1, 5), { p: [xt - 0.35, Y0 + 1.1, zt + 0.02], c: 0xf4f1e8, jit: 0 });
      d.add(K.cone(0.03, 0.08, 4), { p: [xt - 0.35, Y0 + 1.19, zt + 0.02], c: 0xffd27a, ch: 'g', jit: 0 });
      chaine(xt - lt / 2 + 0.2, zt, xt + lt / 2 - 0.2, zt, 0.85);
      for (const q of [[-1.35, 2.35, 0.3], [2.25, 2.4, 1.1]]) {
        const [x, z, a0] = q;
        d.add(K.cyl(0.55, 0.55, 0.07, 12), { p: [x, Y0 + 0.78, z], c: BOISL, c2: 0xc89a62, jit: 0.02 });
        d.add(K.cyl(0.07, 0.07, 0.72, 6), { p: [x, Y0 + 0.4, z], c: CHENE, jit: 0 });
        d.add(K.cyl(0.32, 0.36, 0.06, 8), { p: [x, Y0 + 0.04, z], c: CHENE, jit: 0 });
        for (let k = 0; k < 3; k++) {
          const a = a0 + (k * 2 * PI) / 3;
          d.add(K.cyl(0.18, 0.15, 0.47, 7), { p: [x + Math.sin(a) * 0.8, Y0 + 0.24, z + Math.cos(a) * 0.8], c: BOIS, c2: BOISL, jit: 0.03 });
          chope(d, x + Math.sin(a) * 0.3, Y0 + 0.82, z + Math.cos(a) * 0.3, a, k === 1 ? LAI : null, k !== 2);
        }
        for (let k = 0; k < 2; k++) d.add(K.box(0.07, 0.07, 0.07), { p: [x - 0.08 + k * 0.12, Y0 + 0.85, z + 0.05], r: [k, k * 0.7, 0], c: 0xf4f1e8, jit: 0 });
        cerc(x, z, 1.0);
      }
    }
    // ---- le lustre au-dessus de la longue table : une roue de charrette et ses chandelles ; au niveau 6, le grand lustre doré à deux étages de bougies
    {
      const xl = 0.2,
        zl = -0.5,
        yl = HM - 1.0,
        bougie = (x, y, z, h) => {
          d.add(K.cyl(0.03, 0.03, h, 4), { p: [x, y + h / 2, z], c: 0xf4eedc, jit: 0 });
          d.add(K.cone(0.035, 0.09, 4), { p: [x, y + h + 0.05, z], c: 0xffd27a, c2: 0xfff2c4, ch: 'g', jit: 0 });
        };
      if (!dor) {
        d.add(K.torus(0.72, 0.06, 4, 14), { p: [xl, yl, zl], r: [PI / 2, 0, 0], c: BOISD, c2: BOIS, jit: 0 });
        d.add(K.torus(0.74, 0.02, 3, 14), { p: [xl, yl, zl], r: [PI / 2, 0, 0], c: FER, ch: 's', jit: 0 });
        d.add(K.cyl(0.11, 0.11, 0.2, 7), { p: [xl, yl, zl], c: BOISD, jit: 0 });
        for (let i = 0; i < 4; i++) d.add(K.box(1.4, 0.05, 0.06), { p: [xl, yl, zl], r: [0, (i * PI) / 4, 0], c: BOISD, jit: 0 });
        for (let i = 0; i < 8; i++) bougie(xl + Math.sin((i * PI) / 4) * 0.72, yl + 0.06, zl + Math.cos((i * PI) / 4) * 0.72, 0.16);
        for (let i = 0; i < 3; i++) poutre(d, [xl + Math.sin(i * 2.09) * 0.7, yl + 0.04, zl + Math.cos(i * 2.09) * 0.7], [xl, HM - 0.6, zl], 0.02, 0.02, { c: FER, jit: 0 });
      } else {
        d.add(K.cyl(0.05, 0.05, 1.0, 6), { p: [xl, yl + 0.3, zl], c: OR, ch: 's', jit: 0 });
        d.add(K.lathe([[0, -0.3], [0.12, -0.25], [0.18, -0.08], [0.1, 0.05], [0.06, 0.2]], 8), { p: [xl, yl, zl], c: ORD, c2: OR, ch: 's', jit: 0 });
        for (const q of [[0.85, 0, 10], [0.48, 0.38, 6]]) {
          d.add(K.torus(q[0], 0.035, 3, 14), { p: [xl, yl + q[1], zl], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
          for (let i = 0; i < q[2]; i++) {
            const a = (i * 2 * PI) / q[2],
              x = xl + Math.sin(a) * q[0],
              z = zl + Math.cos(a) * q[0];
            d.add(K.cyl(0.06, 0.035, 0.05, 5), { p: [x, yl + q[1] + 0.05, z], c: OR, ch: 's', jit: 0 });
            bougie(x, yl + q[1] + 0.07, z, 0.2);
            if (q[1] === 0) d.add(K.oct(0.035), { p: [x, yl - 0.14, z], s: [1, 1.8, 1], c: 0xe6f6ff, ch: 'g', jit: 0 });
            poutre(d, [x, yl + q[1], z], [xl, yl + q[1] - 0.18, zl], 0.03, 0.03, { c: OR, ch: 's', jit: 0 });
          }
        }
      }
    }

    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' },
      { name: 'feu', b: fe, parent: 'body', pivot: [XF, Y0 + 0.3, ZJ + 0.45], anim: [{ k: 'scl', axis: 'y', amp: 0.14, sp: 9 }] },
      { name: 'patron', b: pa, parent: 'body', pivot: [-3.6, Y0, -0.5], anim: [{ k: 'rot', axis: 'y', amp: 0.18, sp: 0.7 }] },
      { name: 'bras', b: br, parent: 'patron', pivot: [-3.6, Y0 + 1.32, -0.23], anim: [{ k: 'rot', axis: 'y', amp: 0.35, sp: 3.2 }] },
      {
        name: 'fumee',
        b: fu,
        parent: 'body',
        pivot: bras ? [6.55, 12.4, -3.6] : [XF, yR + 0.7, ZBO - 0.32],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 0.35 },
          { k: 'scl', axis: 'y', amp: 0.08, sp: 0.9 }
        ]
      }
    ];
    if (gp) parts.push({ name: 'girouette', b: gi, parent: 'body', pivot: [gp[0], gp[1], gp[2]], anim: [{ k: 'rot', axis: 'y', amp: 0.6, sp: 0.25 }] });
    const marche = [[-W, W, ZJ, ZO, Y0, Y0]];
    if (terr) marche.push([-XD, XD, ZO, ZD, YD, YD]);
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      defis: DEF,
      records: REC,
      voir: VOIR,
      trophees: TRO,
      col,
      marche,
      porte: [0, ZO + 2.8],
      lab: [0, haut + 1.4, 0],
      rad: 8.5
    };
  };
  MODELS['vil.taverne'] = taverne;

  // les quatre trophées du manteau de la cheminée : la coupe de l'île (Normal), le calice du Difficile, la cloche du Toit, la grande chope des défis.
  // Gagné : en or (ou en argent), avec un petit socle de chêne ; pas encore : le même en pierre grise, terne. ctx.t = quatre 0/1
  MODELS['tav.trophees'] = ctx => {
    const b = K.make(721),
      t = ctx.t || [],
      [x0, y0, z0] = ctx.p || TRO, // (géants) la Taverne céleste donne la place de son manteau (ctx.p)
      X = [-0.95, -0.32, 0.32, 0.95];
    X.forEach((dx, i) => {
      const on = !!t[i],
        x = x0 + dx,
        c = on ? [ORD, 0xc0c6cc, LAI, ORD][i] : 0x77736c,
        c2 = on ? [OR, 0xf4f6f8, LAIL, OR][i] : 0x9a968e,
        ch = on ? 's' : 'm';
      b.add(K.box(0.3, 0.08, 0.24), { p: [x, y0 + 0.04, z0], c: on ? CHENE : 0x5a5650, c2: on ? CHENEL : 0x6a665e, jit: 0 });
      if (i === 0) {
        b.add(K.cyl(0.05, 0.09, 0.08, 7), { p: [x, y0 + 0.12, z0], c, c2, ch, jit: 0 });
        b.add(K.cyl(0.025, 0.025, 0.12, 6), { p: [x, y0 + 0.22, z0], c, ch, jit: 0 });
        b.add(K.lathe([[0.03, 0], [0.1, 0.04], [0.13, 0.14], [0.14, 0.22]], 7, { capB: true }), { p: [x, y0 + 0.28, z0], c, c2, ch, jit: 0 });
        for (const sd of [1, -1]) b.add(K.torus(0.05, 0.015, 3, 6, PI), { p: [x + sd * 0.14, y0 + 0.4, z0], r: [0, 0, -sd * (PI / 2)], c, ch, jit: 0 });
      } else if (i === 1) {
        b.add(K.cyl(0.06, 0.08, 0.05, 7), { p: [x, y0 + 0.11, z0], c, c2, ch, jit: 0 });
        b.add(K.cyl(0.02, 0.02, 0.18, 6), { p: [x, y0 + 0.22, z0], c, ch, jit: 0 });
        b.add(K.lathe([[0.02, 0], [0.09, 0.05], [0.11, 0.14], [0.1, 0.2]], 7, { capB: true }), { p: [x, y0 + 0.31, z0], c, c2, ch, jit: 0 });
        b.add(K.oct(0.035), { p: [x, y0 + 0.4, z0 + 0.1], c: on ? 0xd02a3a : 0x6a665e, ch: on ? 'g' : 'm', jit: 0 });
      } else if (i === 2) {
        for (const sd of [1, -1]) b.add(K.box(0.03, 0.36, 0.03), { p: [x + sd * 0.12, y0 + 0.26, z0], c: on ? CHENE : 0x6a665e, jit: 0 });
        b.add(K.box(0.28, 0.03, 0.03), { p: [x, y0 + 0.43, z0], c: on ? CHENE : 0x6a665e, jit: 0 });
        b.add(K.lathe([[0.1, 0], [0.09, 0.04], [0.06, 0.14], [0.03, 0.18], [0, 0.19]], 7), { p: [x, y0 + 0.22, z0], c, c2, ch, jit: 0 });
        b.add(K.ico(0.025, 0), { p: [x, y0 + 0.2, z0], c, ch, jit: 0 });
      } else {
        b.add(K.cyl(0.12, 0.13, 0.3, 7), { p: [x, y0 + 0.23, z0], c, c2, ch, jit: 0 });
        b.add(K.torus(0.08, 0.025, 3, 6, PI), { p: [x + 0.13, y0 + 0.24, z0], r: [0, 0, -PI / 2], c, ch, jit: 0 });
        b.add(K.cyl(0.13, 0.12, 0.06, 7), { p: [x, y0 + 0.41, z0], c: on ? MOUSSE : 0x8a867e, jit: 0 });
        for (const y of [0.14, 0.32]) b.add(K.cyl(0.131, 0.131, 0.02, 7, { open: true }), { p: [x, y0 + y, z0], c: on ? OR : 0x6a665e, ch, jit: 0 });
      }
      if (on) b.add(K.cyl(0.13, 0.13, 0.01, 8), { p: [x, y0 + 0.085, z0], c: K.shade(0xffd27a, 0.35), ch: 'x', jit: 0 });
    });
    return { parts: [{ name: 'body', b }], bake: {} };
  };
}
