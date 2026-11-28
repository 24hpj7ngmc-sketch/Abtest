// LE HALL DES ÉLÉMENTS — le sanctuaire des six éléments (MODELS['vil.elem']) : une rotonde où l'on entre par la porte (côté +Z). Autour du cœur central
// (un bassin rond, une colonne, un grand cristal qui flotte), six autels, un par élément, rangés dans l'ordre de la boucle des faiblesses
// (Eau › Feu › Nature › Vent › Terre › Élec › Eau) ; derrière chaque autel, une stèle. Ce que chaque autel montre (scellé, éteint, de plus en plus vivant
// avec la maîtrise) est un autre modèle, MODELS['elem.autels'], posé par le village et refait seulement quand une maîtrise change.
// ctx.lvl (1 à 6, le niveau du bâtiment) : 1 un cercle de pierres levées et son dallage · 2 le temple ouvert (soubassement à trois marches, douze colonnes,
//   entablement, balustrade, autels taillés, trépieds de bronze) · 3 la coupole sur la colonnade, sa lanterne, la frise aux six médaillons ; dedans la voûte étoilée
//   · 4 les six tours des éléments (une derrière chaque autel, toit et cristal à sa couleur) · 5 les jardins et les bassins (douve, jets d'eau, lys, buis, lierre)
//   · 6 les dorures, six bannières, la couronne d'énergie qui tourne au-dessus de la lanterne.
// En plus de la recette : col (obstacles au sol : cercles [x, z, r]), marche (sols où l'on marche : [x0, x1, z0, z1, hauteur en z0, hauteur en z1]), porte [x, z],
//   lab [x, y, z], autels (les six : e, x, z, a (angle depuis +Z), plaque [x, y, z, ry, inclinaison]), coeur [x, y, z], yf (hauteur du sol),
//   voir (ce qu'on regarde : k = 'autel', i = l'élément, a = d'où on le regarde, r = rayon), haut, rad.
// MODELS['elem.autels'] : ctx.y (hauteur du sol), ctx.ma = { élément : -1 scellé, 0 à 10 la maîtrise } (ou une chaîne « eau:3,feu:-1 », ou un seul nombre pour tous).
{
  const { PAL } = K,
    PI = Math.PI;
  const PIER = 0xd8d0c0,
    PIERL = 0xefe9dc,
    PIERD = 0xb3a993,
    PIERDD = 0x8c836f,
    MEN = 0x8f8a99,
    MENL = 0xb4afbd,
    MARB = 0xeee9df,
    MARBL = 0xfbf9f4,
    MARBD = 0xd6cfc0,
    LAZ = 0x3e4f96,
    LAZL = 0x6b7cc4,
    NUIT = 0x222a5c,
    NUITL = 0x34407e,
    RUNE = 0xc9a6ff,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    FER = PAL.iron,
    OR = PAL.gold,
    ORD = PAL.goldD,
    ORL = 0xfff2c4,
    EAUC = 0x3f8fd0,
    EAUL = 0x8fd2ff,
    BUIS = 0x3f7d3a,
    BUISL = 0x5c9c48,
    CRIS = 0xe9dcff,
    CRISL = 0xffffff;
  // l'ordre des autels autour du cœur : la boucle des faiblesses ; l'autel i est à l'angle AA(i) depuis +Z (aucun dans l'axe de la porte ni au fond)
  const ELK = ['eau', 'feu', 'bois', 'vent', 'terre', 'elec'],
    AA = i => PI / 6 + (i * PI) / 3,
    // les mesures : l'anneau des autels RA, la colonnade RW, le bord du soubassement RS (marches jusqu'en RS + 0,6), le bassin du cœur RC,
    // le haut de l'autel YT (au-dessus du sol), le cristal du cœur YH, les colonnes HC, l'entablement HE, la douve (RD0 à RD1), les tours RT
    RA = 3.7,
    RW = 6.2,
    RS = 7.0,
    RC = 1.25,
    YT = 1.02,
    YH = 2.3,
    HC = 4.3,
    HE = 0.6,
    HA = 0.85,
    RD0 = 7.85,
    RD1 = 8.3,
    RT = 7.3;
  const pol = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
  // un anneau de section rectangulaire (r0 à r1, de y0 à y1), fermé de tous côtés
  const anneau = (r0, r1, y0, y1) =>
    K.lathe(
      [
        [r0, y0],
        [r1, y0],
        [r1, y1],
        [r0, y1],
        [r0, y0]
      ],
      24
    );
  // une colonne : base, fût (lisse, ou à dix pans), chapiteau ; h = hauteur totale
  const colonne = (b, x, y, z, h, o) => {
    const r = 0.34;
    b.add(K.box(r * 2.5, 0.16, r * 2.5), { p: [x, y + 0.08, z], c: o.dor ? ORD : MARBD, c2: o.dor ? OR : MARBD, ch: o.dor ? 's' : 'm', jit: 0 });
    b.add(K.cyl(r * 1.12, r * 1.2, 0.12, 10), { p: [x, y + 0.22, z], c: MARB, jit: 0 });
    b.add(K.cyl(r * 0.86, r, h - 0.66, 10), { p: [x, y + 0.28 + (h - 0.66) / 2, z], c: MARBD, c2: MARBL, jit: 0.015 });
    b.add(K.cyl(r * 1.25, r * 0.88, 0.2, 10), { p: [x, y + h - 0.28, z], c: o.dor ? ORD : MARB, c2: o.dor ? ORL : MARBL, ch: o.dor ? 's' : 'm', jit: 0 });
    b.add(K.box(r * 2.6, 0.16, r * 2.6), { p: [x, y + h - 0.09, z], c: o.dor ? OR : MARB, c2: o.dor ? ORL : MARBL, ch: o.dor ? 's' : 'm', jit: 0 });
  };
  // une pierre levée (menhir) un peu penchée, sa rune lumineuse côté cœur
  const menhir = (b, d, a, r, h, sd) => {
    const [x, z] = pol(a, r);
    b.group({ p: [x, 0, z], r: [0.04 * Math.sin(sd * 3.1), a, 0.05 * Math.cos(sd * 2.3)] }, b => {
      b.add(K.box(0.9, h, 0.6, 0.72, 0.8), { p: [0, h / 2, 0], c: MEN, c2: MENL, jit: 0.07 });
      b.add(K.box(0.94, 0.3, 0.64), { p: [0, 0.15, 0], c: K.shade(MEN, 0.8), jit: 0.05 });
      d.group({ p: [x, 0, z], r: [0, a, 0] }, b =>
        b.add(K.prism([[-0.09, 0], [0.09, 0], [0.04, 0.3], [0.12, 0.42], [0, 0.62], [-0.12, 0.42], [-0.04, 0.3]], 0.04), {
          p: [0, h * 0.42, -0.31],
          r: [-PI / 2, 0, 0],
          s: [1, 1, -1],
          c: RUNE,
          c2: 0xf2e6ff,
          ch: 'g',
          jit: 0
        })
      );
    });
  };
  // un brasero (trépied de fer ou de bronze, coupe, flammes lumineuses)
  const brasero = (b, x, z, y, o) => {
    const m = o.dor ? OR : o.bronze ? LAI : FER;
    for (let k = 0; k < 3; k++) {
      const a = (k * 2 * PI) / 3;
      b.add(K.box(0.06, 1.1, 0.06), { p: [x + Math.sin(a) * 0.2, y + 0.55, z + Math.cos(a) * 0.2], r: [Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2], c: m, ch: 's', jit: 0 });
    }
    b.add(K.cyl(0.36, 0.18, 0.24, 8), { p: [x, y + 1.18, z], c: m, c2: o.bronze || o.dor ? LAIL : PAL.ironL, ch: 's', jit: 0 });
    b.add(K.ico(0.2, 0), { p: [x, y + 1.3, z], s: [1.4, 0.5, 1.4], c: 0x5a2a12, ch: 'g', jit: 0.1 });
    SH.flame(b, { p: [x, y + 1.28, z], s: 0.75 });
  };

  const temple = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      dor = L >= 6,
      YF = L >= 2 ? 0.42 : 0.12,
      b = K.make(1401),
      d = K.make(1402),
      co = K.make(1403),
      je = K.make(1404),
      cr = K.make(1405),
      tc = K.make(1406),
      col = [],
      // une rangée de cercles d'obstacle de (x0, z0) à (x1, z1) ; assez serrés pour faire un mur de 0,8 m au plus mince (un pas de course, image lente, fait 0,73 m)
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / (r * 0.9)));
        for (let i = 0; i <= n; i++) col.push([x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r]);
      };
    let haut = 0;
    // l'anneau : douze appuis (pierres levées, puis colonnes) aux angles 15° + 30° k ; la porte passe entre les deux de l'axe +Z
    const AC = [];
    for (let k = 0; k < 12; k++) AC.push(PI / 12 + (k * PI) / 6);

    // ---- le sol : un dallage rond (niv. 1) ou le soubassement de marbre à trois marches (niv. 2 et plus) ; dedans, la rosace des six éléments
    if (L === 1) {
      b.add(K.cyl(6.85, 7.0, YF, 24), { p: [0, YF / 2, 0], c: PIERD, c2: PIER, jit: 0.02 });
      for (let i = 0; i < 36; i++) {
        const a = i * 2.399,
          r = 1.6 + ((i * 0.618) % 1) * 4.9,
          [x, z] = pol(a, r);
        b.add(K.box(0.7 + 0.3 * ((i * 0.37) % 1), 0.02, 0.5 + 0.3 * ((i * 0.53) % 1)), { p: [x, YF + 0.005, z], r: [0, a, 0], c: i % 3 ? PIERDD : PIERL, jit: 0.05 });
      }
    } else {
      b.add(K.cyl(RS + 0.6, RS + 0.6, 0.14, 24), { p: [0, 0.07, 0], c: MARBD, jit: 0.01 });
      b.add(K.cyl(RS + 0.3, RS + 0.3, 0.14, 24), { p: [0, 0.21, 0], c: MARB, jit: 0.01 });
      b.add(K.cyl(RS, RS, 0.14, 24), { p: [0, 0.35, 0], c: MARB, c2: MARBL, jit: 0.01 });
      b.add(anneau(RS - 0.25, RS + 0.01, YF - 0.01, YF + 0.01), { c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
      // la rampe de la porte (on y monte sans marche)
      b.add(K.box(3.0, 0.42, 1.2, 1, 0.3), { p: [0, 0.21, RS + 0.25], r: [0, 0, 0], c: MARBD, c2: MARB, jit: 0 });
    }
    // le parvis du sanctuaire, jusqu'à 8,45 m (le village ne pose son dallage qu'au-delà : par dans CAT) ; la douve du niveau 5 s'y creuse
    b.add(K.lathe([[L >= 2 ? RS + 0.55 : 6.95, 0.03], [8.45, 0.03]].reverse(), 24), { c: L >= 2 ? MARBD : PIERDD, c2: L >= 2 ? MARBD : PIERDD, jit: 0.02 });
    // la rosace : un disque au pied du bassin, six rayons à la couleur de chaque élément jusqu'à son autel, deux cercles
    d.add(anneau(RC + 0.15, RC + 0.55, YF, YF + 0.015), { c: L >= 2 ? MARBD : PIERDD, jit: 0 });
    d.add(anneau(RA + 1.0, RA + 1.15, YF, YF + 0.015), { c: dor ? OR : L >= 2 ? LAZ : PIERDD, ch: dor ? 's' : 'm', jit: 0 });
    ELK.forEach((e, i) => {
      const a = AA(i),
        E = K.EL[e];
      d.group({ p: [0, YF, 0], r: [0, a, 0] }, b =>
        b.add(
          K.prism(
            [
              [-0.34, RC + 0.6],
              [0.34, RC + 0.6],
              [0.12, RA - 0.85],
              [-0.12, RA - 0.85]
            ],
            0.02
          ),
          { c: K.mix(L >= 2 ? MARB : PIER, E.main, 0.55), c2: K.mix(MARB, E.light, 0.5), jit: 0 }
        )
      );
    });

    // ---- le cœur : le bassin rond, l'eau, la colonne torse, la coupe ; le grand cristal (pièce animée « coeur », il flotte et tourne)
    d.add(K.lathe([[RC, 0], [RC + 0.08, 0.3], [RC, 0.46], [RC - 0.16, 0.46], [RC - 0.16, 0.2]], 16), { p: [0, YF, 0], c: L >= 2 ? MARBD : PIERD, c2: L >= 2 ? MARBL : PIER, jit: 0 });
    d.add(K.cyl(RC - 0.15, RC - 0.15, 0.04, 16), { p: [0, YF + 0.34, 0], c: EAUC, c2: EAUL, ch: 's', jit: 0 });
    d.add(K.cyl(0.2, 0.3, 1.05, 8), { p: [0, YF + 0.6, 0], c: L >= 2 ? MARBD : PIERD, c2: L >= 2 ? MARBL : PIER, jit: 0.02 });
    d.add(K.cyl(0.5, 0.22, 0.26, 8), { p: [0, YF + 1.24, 0], c: dor ? ORD : L >= 2 ? LAI : PIERD, c2: dor ? ORL : L >= 2 ? LAIL : PIER, ch: L >= 2 ? 's' : 'm', jit: 0 });
    for (let k = 0; k < 6; k++) d.add(K.oct(0.06), { p: [Math.sin(AA(k)) * 0.5, YF + 1.36, Math.cos(AA(k)) * 0.5], c: K.EL[ELK[k]].main, ch: 'g', jit: 0 });
    co.add(K.oct(0.42), { p: [0, YF + YH, 0], s: [1, 1.75, 1], c: CRIS, c2: CRISL, ch: 'g', jit: 0.04 });
    co.add(K.oct(0.2), { p: [0, YF + YH - 0.95, 0], s: [1, 1.4, 1], c: 0xb9a0ff, c2: CRIS, ch: 'g', jit: 0 });
    co.add(K.oct(0.16), { p: [0, YF + YH + 0.98, 0], s: [1, 1.5, 1], c: 0xb9a0ff, c2: CRIS, ch: 'g', jit: 0 });
    col.push([0, 0, RC + 0.25]);

    // ---- les six autels (le socle ; ce qu'il montre est dans elem.autels) et leur stèle, du côté de la colonnade
    const autels = [];
    ELK.forEach((e, i) => {
      const a = AA(i),
        [x, z] = pol(a, RA),
        E = K.EL[e],
        ry = a + PI;
      d.group({ p: [x, YF, z], r: [0, ry, 0] }, b => {
        if (L === 1) {
          // une pierre brute, sa coupe creusée
          b.add(K.box(1.15, 0.86, 0.95, 0.9, 0.9), { p: [0, 0.43, 0], c: PIERD, c2: PIER, jit: 0.06 });
          b.add(K.cyl(0.6, 0.55, 0.16, 7), { p: [0, YT - 0.08, 0], c: PIERDD, c2: PIERD, jit: 0.04 });
        } else {
          // un autel taillé à six pans : plinthe, fût cerclé à la couleur de l'élément, table, coupe de bronze
          b.add(K.cyl(0.8, 0.86, 0.18, 6), { p: [0, 0.09, 0], c: MARBD, jit: 0 });
          b.add(K.cyl(0.46, 0.54, 0.62, 6), { p: [0, 0.49, 0], c: MARB, c2: MARBL, jit: 0.01 });
          b.add(K.cyl(0.5, 0.5, 0.08, 6), { p: [0, 0.42, 0], c: E.main, c2: E.light, jit: 0 });
          b.add(K.cyl(0.7, 0.5, 0.2, 6), { p: [0, 0.9, 0], c: MARBD, c2: MARBL, jit: 0 });
          b.add(K.torus(0.58, 0.04, 4, 12), { p: [0, YT, 0], r: [PI / 2, 0, 0], c: dor ? OR : LAI, c2: dor ? ORL : LAIL, ch: 's', jit: 0 });
        }
        b.add(K.cyl(0.46, 0.38, 0.06, 10), { p: [0, YT - 0.02, 0], c: 0x2c2a33, jit: 0 });
        // la stèle (côté colonnade) et sa niche, où le symbole de l'élément s'allume
        const hs = L === 1 ? 1.5 : 2.1;
        b.add(K.box(1.0, hs, 0.24, 0.85, 1), { p: [0, hs / 2, -1.02], c: L >= 2 ? MARBD : MEN, c2: L >= 2 ? MARBL : MENL, jit: 0.03 });
        b.add(K.box(0.66, 0.76, 0.06), { p: [0, hs - 0.62, -0.9], c: L >= 2 ? K.mix(NUIT, E.deep, 0.5) : 0x4a4656, jit: 0 });
        if (L >= 2) b.add(K.box(0.82, 0.08, 0.3), { p: [0, hs + 0.04, -1.02], c: dor ? OR : E.main, c2: dor ? ORL : E.light, ch: dor ? 's' : 'm', jit: 0 });
      });
      const ps = pol(a, RA - 0.78);
      autels.push({ e, x, z, a, ry, sy: (L === 1 ? 1.5 : 2.1) - 0.62, plaque: [ps[0], YF + 0.7, ps[1], ry, 0.5] });
      col.push([x, z, 0.78]);
      const st = pol(a, RA + 1.02);
      col.push([st[0], st[1], 0.5]);
    });

    // ---- l'anneau : douze pierres levées et le muret de pierres sèches (niv. 1), puis la colonnade et sa balustrade ; la porte entre les deux de l'axe
    if (L === 1) {
      AC.forEach((a, k) => menhir(b, d, a, RW, 2.6 + 0.7 * ((k * 0.618) % 1) + (k === 0 || k === 11 ? 0.6 : 0), k));
      // le linteau sur les deux pierres de la porte (un trilithe)
      const [x0, z0] = pol(AC[11], RW),
        [x1, z1] = pol(AC[0], RW);
      b.add(K.box(Math.hypot(x1 - x0, z1 - z0) + 1.0, 0.5, 0.7, 0.92, 0.9), { p: [0, 3.55, (z0 + z1) / 2], c: MEN, c2: MENL, jit: 0.07 });
      haut = 3.85;
      for (let k = 0; k < 11; k++) {
        const a0 = AC[k] + 0.11,
          a1 = AC[k + 1] - 0.11;
        for (let j = 0; j < 6; j++) {
          const a = a0 + ((a1 - a0) * (j + 0.5)) / 6,
            [x, z] = pol(a, RW);
          b.add(K.rock(0.3 + 0.06 * ((j * 0.7 + k) % 1), 30 + k * 7 + j, 0), { p: [x, 0.24, z], s: [1.2, 0.85, 1], c: PIERDD, c2: PIERD, jit: 0.08 });
        }
      }
      // deux braseros de pierre au seuil
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.32, 0.4, 0.75, 7), { p: [sd * 2.0, 0.375, 7.55], c: PIERD, c2: PIER, jit: 0.05 });
        b.add(K.cyl(0.42, 0.3, 0.2, 7), { p: [sd * 2.0, 0.85, 7.55], c: PIERDD, jit: 0.04 });
        SH.flame(b, { p: [sd * 2.0, 0.92, 7.55], s: 0.8 });
        col.push([sd * 2.0, 7.55, 0.5]);
      }
    } else {
      AC.forEach(a => {
        const [x, z] = pol(a, RW);
        colonne(b, x, YF, z, HC, { dor });
      });
      // l'entablement (architrave, frise, corniche), à l'extérieur comme dessous et dedans
      const ye = YF + HC;
      b.add(anneau(RW - 0.4, RW + 0.42, ye, ye + 0.3), { c: MARBD, c2: MARB, jit: 0 });
      b.add(anneau(RW - 0.36, RW + 0.38, ye + 0.3, ye + HE - 0.12), { c: L >= 3 ? LAZ : MARB, c2: L >= 3 ? LAZL : MARBL, jit: 0 });
      b.add(anneau(RW - 0.45, RW + 0.5, ye + HE - 0.12, ye + HE), { c: dor ? OR : MARB, c2: dor ? ORL : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      haut = ye + HE;
      // la balustrade entre les colonnes (pas devant la porte) : socle, balustres, main courante
      for (let k = 0; k < 11; k++) {
        const a0 = AC[k],
          a1 = AC[k + 1],
          [x0, z0] = pol(a0, RW),
          [x1, z1] = pol(a1, RW),
          ln = Math.hypot(x1 - x0, z1 - z0) - 0.62,
          am = (a0 + a1) / 2,
          [xm, zm] = pol(am, RW * Math.cos(PI / 12));
        b.group({ p: [xm, YF, zm], r: [0, am, 0] }, b => {
          b.add(K.box(ln, 0.16, 0.36), { p: [0, 0.08, 0], c: MARBD, jit: 0 });
          b.add(K.box(ln, 0.1, 0.32), { p: [0, 0.92, 0], c: dor ? OR : MARB, c2: dor ? ORL : MARBL, ch: dor ? 's' : 'm', jit: 0 });
          for (let j = 0; j < 5; j++) b.add(K.cyl(0.07, 0.1, 0.76, 5), { p: [-ln / 2 + (ln * (j + 0.5)) / 5, 0.54, 0], c: MARB, c2: MARBL, jit: 0 });
          // niveau 5 : le lierre et les fleurs sur la main courante
          if (L >= 5) {
            b.add(K.box(ln * 0.9, 0.14, 0.4), { p: [0, 1.03, 0], c: BUIS, c2: BUISL, jit: 0.1 });
            for (let j = 0; j < 4; j++) b.add(K.ico(0.06, 0), { p: [-ln / 2 + (ln * (j + 0.6)) / 4, 1.12, 0.12 * (j % 2 ? 1 : -1)], c: [0xff9ad0, 0xfff1a0, 0xffffff, 0xc9a6ff][(j + k) % 4], ch: 'g', jit: 0 });
          }
        });
      }
      // deux trépieds de bronze au seuil, sur la rampe
      for (const sd of [1, -1]) {
        brasero(b, sd * 1.95, RS + 0.35, 0.05, { bronze: 1, dor });
        col.push([sd * 1.95, RS + 0.35, 0.42]);
      }
    }
    // les appuis de l'anneau arrêtent le joueur : chaque pierre ou colonne, et le muret ou la balustrade entre elles (pas devant la porte)
    AC.forEach(a => {
      const [x, z] = pol(a, RW);
      col.push([x, z, L === 1 ? 0.55 : 0.45]);
    });
    for (let k = 0; k < 11; k++) {
      const [x0, z0] = pol(AC[k] + 0.08, RW),
        [x1, z1] = pol(AC[k + 1] - 0.08, RW);
      chaine(x0, z0, x1, z1, 0.45);
    }

    // ---- niveau 3 : la coupole sur l'entablement, ses douze côtes, l'oculus et la lanterne ; la frise aux six médaillons ; dedans, la voûte bleu nuit étoilée
    if (L >= 3) {
      // l'attique : un tambour bas au-dessus de l'entablement, où sont posés les six médaillons ; la coupole part de son sommet
      const ya = YF + HC + HE,
        y1 = ya + HA,
        Rc = RW + 0.22;
      b.add(anneau(RW - 0.3, RW + 0.3, ya, y1 - 0.1), { c: MARB, c2: MARBL, jit: 0 });
      b.add(anneau(RW - 0.34, RW + 0.36, y1 - 0.1, y1 + 0.02), { c: dor ? OR : MARBD, c2: dor ? ORL : MARB, ch: dor ? 's' : 'm', jit: 0 });
        prof = [
          [Rc, 0],
          [Rc * 0.97, 0.75],
          [Rc * 0.87, 1.6],
          [Rc * 0.7, 2.45],
          [Rc * 0.47, 3.15],
          [Rc * 0.22, 3.62],
          [1.05, 3.72]
        ];
      b.add(K.lathe(prof, 12, { a0: PI / 12 }), { p: [0, y1, 0], c: LAZ, c2: LAZL, jit: 0.02 });
      for (let k = 0; k < 12; k++) {
        const a = AC[k];
        for (let i = 0; i < prof.length - 1; i++) {
          const [r0, h0] = prof[i],
            [r1, h1] = prof[i + 1],
            ln = Math.hypot(r1 - r0, h1 - h0);
          b.group({ p: [0, y1, 0], r: [0, a, 0] }, b =>
            b.add(K.box(0.16, ln + 0.06, 0.14), {
              p: [0, (h0 + h1) / 2, (r0 + r1) / 2 + 0.04],
              r: [Math.atan2(r1 - r0, h1 - h0), 0, 0],
              c: dor ? OR : MARBL,
              c2: dor ? ORL : MARBL,
              ch: dor ? 's' : 'm',
              jit: 0
            })
          );
        }
      }
      // la lanterne : six colonnettes, le verre lumineux, la petite coupole, l'épi
      const yl = y1 + 3.72;
      b.add(K.cyl(1.15, 1.15, 0.14, 12), { p: [0, yl, 0], c: MARB, jit: 0 });
      for (let k = 0; k < 6; k++) b.add(K.box(0.12, 1.0, 0.12), { p: [Math.sin(AA(k)) * 0.92, yl + 0.57, Math.cos(AA(k)) * 0.92], c: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(0.75, 0.75, 0.9, 6), { p: [0, yl + 0.57, 0], c: CRIS, c2: CRISL, ch: 'g', jit: 0 });
      b.add(K.cyl(1.2, 1.2, 0.12, 12), { p: [0, yl + 1.12, 0], c: MARB, jit: 0 });
      b.add(K.dome(0.95, 12, 3), { p: [0, yl + 1.18, 0], c: dor ? ORD : LAZ, c2: dor ? ORL : LAZL, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(0.05, 0.09, 0.8, 6), { p: [0, yl + 2.45, 0], c: dor ? OR : LAI, ch: 's', jit: 0 });
      b.add(K.oct(0.2), { p: [0, yl + 2.95, 0], s: [1, 1.5, 1], c: CRIS, c2: CRISL, ch: 'g', jit: 0 });
      haut = yl + 3.25;
      // la frise : un médaillon de chaque élément au-dessus de son autel, dehors
      ELK.forEach((e, i) => {
        const a = AA(i),
          [x, z] = pol(a, RW + 0.4),
          E = K.EL[e];
        b.group({ p: [x - Math.sin(a) * 0.1, ya + HA / 2 - 0.05, z - Math.cos(a) * 0.1], r: [0, a, 0] }, b => {
          b.add(K.cyl(0.3, 0.3, 0.05, 12), { r: [PI / 2, 0, 0], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
          b.add(K.cyl(0.22, 0.22, 0.06, 12), { p: [0, 0, 0.01], r: [PI / 2, 0, 0], c: E.main, c2: E.light, ch: 'g', jit: 0 });
        });
      });
      // dedans : la voûte (bandes bleu nuit et lapis, étoiles d'or), l'oculus ouvert sur la lanterne
      const Ri = RW - 0.32,
        pin = [
          [Ri, 0],
          [Ri * 0.96, 0.75],
          [Ri * 0.85, 1.55],
          [Ri * 0.66, 2.35],
          [Ri * 0.42, 3.0],
          [1.0, 3.45]
        ];
      for (let i = 0; i < pin.length - 1; i++) {
        d.add(K.lathe([pin[i + 1], pin[i]], 12, { a0: PI / 12 }), {
          p: [0, y1 - 0.12, 0],
          c: i % 2 ? NUIT : NUITL,
          c2: i % 2 ? NUITL : 0x45509a,
          ch: 'g',
          jit: 0
        });
        for (let k = 0; k < 9; k++) {
          const a = k * 0.698 + i * 0.4,
            r = (pin[i][0] + pin[i + 1][0]) / 2 - 0.1;
          d.add(K.oct(0.06 + 0.03 * ((k + i) % 2)), { p: [Math.sin(a) * r, y1 - 0.12 + (pin[i][1] + pin[i + 1][1]) / 2, Math.cos(a) * r], c: OR, c2: ORL, ch: 'g', jit: 0 });
        }
      }
      d.add(K.cyl(0.98, 0.98, 0.02, 12), { p: [0, y1 + 3.3, 0], c: 0xd8ecff, c2: 0xffffff, ch: 'g', jit: 0 });
    }

    // ---- niveau 4 : les six tours des éléments, une derrière chaque autel, sur les marches : socle, fût à huit pans, meurtrières lumineuses, balcon,
    // toit pointu à la couleur de l'élément, cristal qui flotte (pièce animée « tours »)
    if (L >= 4) {
      ELK.forEach((e, i) => {
        const a = AA(i),
          [x, z] = pol(a, RT),
          E = K.EL[e],
          ht = 5.6;
        b.group({ p: [x, 0, z], r: [0, a, 0] }, b => {
          b.add(K.box(1.05, 1.1, 1.05), { p: [0, 0.55, 0], c: MARBD, c2: MARB, jit: 0.02 });
          b.add(K.box(1.15, 0.12, 1.15), { p: [0, 1.12, 0], c: dor ? OR : MARB, ch: dor ? 's' : 'm', jit: 0 });
          b.add(K.cyl(0.4, 0.46, ht - 1.2, 8), { p: [0, 1.18 + (ht - 1.2) / 2, 0], c: MARB, c2: MARBL, jit: 0.01 });
          for (const y of [2.3, 3.5, 4.6]) b.add(K.box(0.12, 0.42, 0.06), { p: [0, y, 0.44], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
          b.add(K.cyl(0.62, 0.62, 0.12, 8), { p: [0, ht, 0], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
          for (let k = 0; k < 8; k++) b.add(K.box(0.1, 0.24, 0.1), { p: [Math.sin((k * PI) / 4) * 0.56, ht + 0.18, Math.cos((k * PI) / 4) * 0.56], c: MARBL, jit: 0 });
          b.add(K.cyl(0.5, 0.5, 0.06, 8), { p: [0, ht + 0.32, 0], c: MARBD, jit: 0 });
          b.add(K.cone(0.58, 1.5, 8), { p: [0, ht + 1.1, 0], c: E.dark, c2: E.main, ch: 's', jit: 0.02 });
          b.add(K.cyl(0.03, 0.03, 0.5, 5), { p: [0, ht + 2.05, 0], c: dor ? OR : LAI, ch: 's', jit: 0 });
        });
        tc.add(K.oct(0.22), { p: [x, ht + 2.65, z], s: [1, 1.6, 1], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
        col.push([x, z, 0.75]);
        haut = Math.max(haut, ht + 3.0);
      });
    }

    // ---- niveau 5 : les jardins et les bassins : la douve tout autour (margelle, eau, lys), son pont à la porte, cinq jets d'eau (pièce « jets »), des buis en boule
    if (L >= 5) {
      b.add(K.lathe([[RD0, 0.03], [RD0, 0.09], [RD1, 0.09], [RD1, 0.03]], 24), { c: EAUC, c2: EAUL, ch: 's', jit: 0 });
      b.add(anneau(RD1, RD1 + 0.16, 0, 0.3), { c: MARBD, c2: MARB, jit: 0 });
      b.add(anneau(RD0 - 0.14, RD0, 0, 0.22), { c: MARBD, c2: MARB, jit: 0 });
      // le pont de la porte, au ras de la rampe
      b.add(K.box(2.8, 0.16, 0.75), { p: [0, 0.1, 7.975], c: MARB, c2: MARBL, jit: 0 });
      for (const sd of [1, -1]) b.add(K.box(0.12, 0.32, 0.75), { p: [sd * 1.33, 0.24, 7.975], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
      for (let k = 0; k < 18; k++) {
        const a = 0.35 + k * 0.32,
          [x, z] = pol(a, (RD0 + RD1) / 2 + 0.06 * ((k % 3) - 1));
        if (Math.abs(Math.sin(a / 2)) < 0.2) continue;
        b.add(K.cyl(0.11, 0.11, 0.02, 6), { p: [x, 0.08, z], c: 0x4f9a48, jit: 0.08 });
        if (k % 2) b.add(K.ico(0.05, 0), { p: [x, 0.12, z], c: [0xffffff, 0xff9ad0, 0xfff1a0][k % 3], ch: 'g', jit: 0 });
      }
      [PI / 3, (2 * PI) / 3, PI, (4 * PI) / 3, (5 * PI) / 3].forEach((a, k) => {
        const [x, z] = pol(a, (RD0 + RD1) / 2);
        b.add(K.cyl(0.08, 0.1, 0.18, 6), { p: [x, 0.12, z], c: MARBD, jit: 0 });
        je.add(K.cone(0.07, 0.9, 6), { p: [x, 0.62, z], c: 0x9fd8ff, c2: 0xffffff, ch: 'x', jit: 0 });
        je.add(K.ico(0.12, 0), { p: [x, 1.05, z], s: [1, 0.6, 1], c: 0x9fd8ff, ch: 'x', jit: 0 });
        // des buis en boule sur les marches, de part et d'autre du jet
        for (const da of [-0.17, 0.17]) {
          const [bx, bz] = pol(a + da, RS + 0.35);
          b.add(K.ico(0.32, 0), { p: [bx, 0.5, bz], c: BUIS, c2: BUISL, jit: 0.08 });
          b.add(K.cyl(0.24, 0.2, 0.2, 8), { p: [bx, 0.2, bz], c: dor ? OR : 0xb5553a, ch: dor ? 's' : 'm', jit: 0 });
          col.push([bx, bz, 0.4]);
        }
      });
    }

    // ---- niveau 6 : six bannières des éléments pendues à l'entablement, la couronne d'énergie au-dessus de la lanterne (pièce « couronne », elle tourne)
    if (dor) {
      // les bannières pendent dedans, sous l'entablement, au-dessus de la stèle de chaque autel (tournées vers le cœur)
      ELK.forEach((e, i) => {
        const a = AA(i),
          [x, z] = pol(a, RW - 0.46),
          E = K.EL[e];
        d.group({ p: [x, YF + HC + 0.25, z], r: [0, a + PI, 0] }, b => {
          b.add(K.box(0.8, 0.05, 0.05), { c: OR, ch: 's', jit: 0 });
          b.add(K.prism([[-0.34, 0], [0.34, 0], [0.34, -1.25], [0, -1.55], [-0.34, -1.25]], 0.03), { p: [0, 0, 0.02], r: [PI / 2, 0, 0], s: [1, 1, -1], c: E.dark, c2: E.main, jit: 0 });
          b.add(K.oct(0.11), { p: [0, -0.62, 0.05], c: OR, c2: ORL, ch: 's', jit: 0 });
        });
      });
      const yc = haut + 0.9;
      cr.add(K.torus(1.25, 0.06, 4, 24), { p: [0, yc, 0], r: [PI / 2, 0, 0], c: ORD, c2: ORL, ch: 's', jit: 0 });
      ELK.forEach((e, i) => {
        const [x, z] = pol(AA(i), 1.25);
        cr.add(K.oct(0.17), { p: [x, yc, z], s: [1, 1.4, 1], c: K.EL[e].main, c2: K.EL[e].glow, ch: 'g', jit: 0 });
        cr.add(K.cone(0.05, 0.42, 4), { p: [x * 0.86, yc + 0.28, z * 0.86], c: OR, ch: 's', jit: 0 });
      });
      cr.add(K.torus(1.25, 0.11, 3, 24), { p: [0, yc, 0], r: [PI / 2, 0, 0], c: 0xffe9b0, ch: 'x', jit: 0 });
      haut = yc + 0.55;
    }

    // ---- les sols où l'on marche : le disque du sanctuaire (trois rectangles qui épousent le cercle), la rampe de la porte, le pont de la douve
    const R0 = 6.85,
      marche = [15, 45, 75].map(t => {
        const c = Math.cos((t * PI) / 180) * R0,
          s = Math.sin((t * PI) / 180) * R0;
        return [-c, c, -s, s, YF, YF];
      });
    if (L >= 2) marche.push([-1.5, 1.5, R0 - 0.2, RS + 0.85, YF, 0.04]);
    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' },
      { name: 'coeur', b: co, parent: 'dedans', pivot: [0, YF + YH, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.5 }, { k: 'pos', axis: 'y', amp: 0.08, sp: 1.3 }] }
    ];
    if (L >= 4) parts.push({ name: 'tours', b: tc, parent: 'body', pivot: [0, 8.2, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.1, sp: 1.1 }] });
    if (L >= 5) parts.push({ name: 'jets', b: je, parent: 'body', pivot: [0, 0.2, 0], anim: [{ k: 'scl', axis: 'y', amp: 0.12, sp: 3.1 }] });
    if (dor) parts.push({ name: 'couronne', b: cr, parent: 'body', pivot: [0, haut - 0.55, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.6 }] });
    return {
      parts,
      bake: { ground: 0.1, groundH: 0.5 },
      col,
      marche,
      porte: [0, 9.4],
      lab: [0, haut + 1.4, 0],
      autels,
      coeur: [0, YF + YH, 0],
      yf: YF,
      voir: autels.map(A => {
        const p = pol(A.a, RA - 1.4);
        return { k: 'autel', i: A.e, a: p, r: 1.25 };
      }),
      haut,
      rad: 8.5
    };
  };
  MODELS['vil.elem'] = temple;

  // ---- ce que montrent les six autels et l'orbite du cœur, selon la maîtrise de chaque élément (dans le repère du sanctuaire)
  //   scellé (-1) : couvercle de pierre, bandes de fer, sceau de bronze, niche de la stèle fermée, éclat gris dans l'orbite du cœur
  //   ouvert (0) : la coupe est vide, une braise de sa couleur ; 1 à 10 : de plus en plus vivant (flamme, eau, feuillage, roche, arcs, tourbillon), lumière qui monte,
  //   et dix clous autour de la coupe, allumés jusqu'au niveau de maîtrise
  const lire = ctx => {
    const o = {};
    let v = ctx.ma;
    if (typeof v === 'number' || (typeof v === 'string' && /^-?\d+$/.test(v))) {
      for (const e of ELK) o[e] = +v;
      return o;
    }
    if (typeof v === 'string') {
      const q = {};
      for (const s of v.split(',')) {
        const [k, n] = s.split(':');
        q[k] = +n;
      }
      v = q;
    }
    for (const e of ELK) o[e] = v && Number.isFinite(+v[e]) ? Math.max(-1, Math.min(10, Math.round(+v[e]))) : -1;
    return o;
  };
  MODELS['elem.autels'] = ctx => {
    const ma = lire(ctx),
      YF = Number.isFinite(+ctx.y) ? +ctx.y : 0.42,
      SY = Number.isFinite(+ctx.sy) ? +ctx.sy : 1.48,
      b = K.make(1411),
      fl = K.make(1412),
      vo = K.make(1413),
      orb = K.make(1414),
      yb = YF + YT;
    ELK.forEach((e, i) => {
      const a = AA(i),
        [x, z] = pol(a, RA),
        E = K.EL[e],
        L = ma[e],
        f = Math.max(0, L) / 10,
        ry = a + PI;
      b.group({ p: [x, YF, z], r: [0, ry, 0] }, b => {
        // les dix clous de la maîtrise autour de la coupe
        for (let k = 0; k < 10; k++) {
          const t = PI + ((k - 4.5) * PI) / 5.4;
          b.add(K.oct(0.05), { p: [Math.sin(t) * 0.6, YT + 0.05, Math.cos(t) * 0.6], s: [1, 1.3, 1], c: k < L ? E.main : 0x5a5662, c2: k < L ? E.glow : 0x6e6a76, ch: k < L ? 'g' : 'm', jit: 0 });
        }
        if (L < 0) {
          // scellé : le couvercle, deux bandes de fer croisées, le sceau de bronze à l'avant ; la niche de la stèle fermée d'une dalle et d'une chaîne
          b.add(K.cyl(0.5, 0.53, 0.14, 8), { p: [0, YT + 0.07, 0], c: 0x8d8796, c2: 0xa7a1b0, jit: 0.04 });
          for (const r of [PI / 4, -PI / 4]) b.add(K.box(1.12, 0.05, 0.09), { p: [0, YT + 0.15, 0], r: [0, r, 0], c: FER, ch: 's', jit: 0 });
          b.add(K.cyl(0.13, 0.13, 0.05, 10), { p: [0, YT + 0.05, 0.53], r: [PI / 2, 0, 0], c: LAI, c2: LAIL, ch: 's', jit: 0 });
          b.add(K.box(0.04, 0.09, 0.03), { p: [0, YT + 0.04, 0.565], c: 0x1e1a16, jit: 0 });
          b.add(K.box(0.6, 0.7, 0.06), { p: [0, SY, -0.86], c: 0x77727f, c2: 0x8f8a99, jit: 0.04 });
          for (let k = 0; k < 7; k++) b.add(K.torus(0.05, 0.014, 3, 6), { p: [-0.3 + k * 0.1, SY + 0.05 - 0.06 * Math.sin((k / 6) * PI), -0.81], r: [0, k % 2 ? PI / 2 : 0, 0], c: FER, ch: 's', jit: 0 });
          return;
        }
        // ouvert : le symbole s'allume dans la niche de la stèle ; la lumière qui monte de l'autel (canal additif, plus vive avec la maîtrise)
        SH.motif(b, e, { p: [0, SY - 0.28, -0.84], s: 0.85 });
        if (L === 0) {
          b.add(K.ico(0.07, 0), { p: [0, YT + 0.03, 0], c: E.dark, c2: E.main, ch: 'g', jit: 0 });
          return;
        }
        b.add(K.cyl(0.3, 0.44, 2.4, 8, { open: true }), { p: [0, YT + 1.25, 0], c: K.mix(0x000000, E.light, 0.08 + 0.22 * f), c2: 0x000000, ch: 'x', jit: 0 });
        if (e === 'feu') {
          // le feu : une grande flamme qui grandit, des langues autour, des braises qui flottent
          SH.flame(b, { p: [0, YT, 0], s: 0.6 + 1.0 * f });
          const n = L >= 4 ? Math.min(7, L - 2) : 0;
          for (let k = 0; k < n; k++) {
            const t = (k * 2 * PI) / n,
              h = 0.25 + 0.25 * f;
            b.add(K.cone(0.07, h, 5), { p: [Math.sin(t) * 0.32, YT + h / 2, Math.cos(t) * 0.32], r: [0.2 * Math.cos(t), t, -0.2 * Math.sin(t)], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
          }
          if (L >= 6) for (let k = 0; k < L - 3; k++) fl.add(K.ico(0.03, 0), { p: [x + Math.sin(k * 2.4) * 0.35, YF + YT + 0.7 + ((k * 0.37) % 1) * 0.9, z + Math.cos(k * 2.4) * 0.35], c: E.light, c2: E.glow, ch: 'g', jit: 0 });
        } else if (e === 'eau') {
          // l'eau : la coupe pleine, un jet qui monte, des gouttes qui flottent autour, puis un globe d'eau
          b.add(K.cyl(0.42, 0.42, 0.04, 10), { p: [0, YT + 0.02, 0], c: E.main, c2: E.light, ch: 's', jit: 0 });
          const h = 0.3 + 0.9 * f;
          b.add(K.cone(0.06 + 0.04 * f, h, 6), { p: [0, YT + h / 2, 0], c: E.light, c2: E.glow, ch: 'x', jit: 0 });
          for (let k = 0; k < 2 + Math.ceil(L / 2); k++) {
            const t = k * 2.4,
              r = 0.28 + 0.1 * (k % 3);
            fl.add(K.sph(0.035 + 0.015 * (k % 2), 6, 4), { p: [x + Math.sin(t) * r, YF + YT + 0.3 + ((k * 0.41) % 1) * (0.4 + 0.6 * f), z + Math.cos(t) * r], c: E.light, c2: E.glow, ch: 's', flat: false, jit: 0 });
          }
          if (L >= 6) fl.add(K.sph(0.08 + 0.008 * L, 10, 7), { p: [x, YF + YT + 1.05 + 0.3 * f, z], c: E.main, c2: E.glow, ch: 's', flat: false, jit: 0 });
        } else if (e === 'bois') {
          // la nature : une pousse (niv. 1 à 2), puis un arbuste qui grandit, des fleurs (niv. 5), une couronne de feuillage (niv. 8)
          if (L <= 2) SH.leaf(b, { p: [0, YT, 0], s: 0.9 + 0.3 * L });
          else {
            const h = 0.35 + 0.85 * f;
            b.add(K.tube(K.curve([[0, YT, 0], [0.05, YT + h * 0.4, 0.03], [-0.04, YT + h * 0.75, -0.02], [0, YT + h, 0]], 6), [0.07, 0.06, 0.05, 0.045, 0.035, 0.028, 0.02], 5), { c: PAL.barkD, c2: PAL.bark, jit: 0.05 });
            const n = 1 + Math.floor(L / 2);
            for (let k = 0; k < n; k++) {
              const t = k * 2.4,
                r = k ? 0.16 + 0.03 * k : 0,
                s = 0.16 + 0.12 * f - 0.01 * k;
              b.add(K.ico(s, 1), { p: [Math.sin(t) * r, YT + h + 0.02 - 0.05 * k, Math.cos(t) * r], c: k % 2 ? E.dark : E.main, c2: E.light, jit: 0.08 });
            }
            if (L >= 5) for (let k = 0; k < L - 2; k++) b.add(K.ico(0.04, 0), { p: [Math.sin(k * 1.9) * 0.24, YT + h - 0.05 + 0.1 * Math.cos(k), Math.cos(k * 1.9) * 0.24], c: [0xff9ad0, 0xfff1a0, 0xffffff][k % 3], ch: 'g', jit: 0 });
            if (L >= 8) for (let k = 0; k < 8; k++) b.add(K.prism([[0, -0.1], [0.06, 0], [0, 0.12], [-0.06, 0]], 0.02), { p: [Math.sin((k * PI) / 4) * 0.5, YT + 0.04, Math.cos((k * PI) / 4) * 0.5], r: [-1.2, (k * PI) / 4, 0], c: E.main, c2: E.light, jit: 0 });
          }
        } else if (e === 'terre') {
          // la terre : des éclats de roche qui sortent de la coupe, de plus en plus grands, une gemme d'ambre, des pierres qui flottent autour
          SH.crystal(b, { p: [0, YT - 0.02, 0], s: 0.7 + 0.9 * f });
          for (let k = 0; k < L; k++) {
            const t = k * 2.4 + 0.5,
              r = 0.42 + 0.06 * (k % 3);
            fl.add(K.rock(0.06 + 0.012 * L, 70 + k, 0), { p: [x + Math.sin(t) * r, YF + YT + 0.35 + ((k * 0.43) % 1) * (0.3 + 0.6 * f), z + Math.cos(t) * r], c: E.dark, c2: E.main, jit: 0.08 });
          }
          if (L >= 5) fl.add(K.oct(0.08 + 0.01 * L), { p: [x, YF + YT + 0.9 + 0.4 * f, z], s: [1, 1.5, 1], c: 0xffb347, c2: 0xffe0a0, ch: 'g', jit: 0 });
        } else if (e === 'elec') {
          // l'élec : une bobine de cuivre qui monte, une sphère lumineuse, des éclairs qui en jaillissent
          const n = 2 + Math.floor(L / 3);
          for (let k = 0; k < n; k++) b.add(K.torus(0.16 - 0.012 * k, 0.035, 4, 10), { p: [0, YT + 0.06 + k * 0.08, 0], r: [PI / 2, 0, 0], c: LAI, c2: LAIL, ch: 's', jit: 0 });
          b.add(K.cyl(0.04, 0.06, n * 0.08 + 0.1, 6), { p: [0, YT + (n * 0.08 + 0.1) / 2, 0], c: FER, jit: 0 });
          const yo = YT + n * 0.08 + 0.16,
            ro = 0.08 + 0.07 * f;
          b.add(K.sph(ro, 8, 6), { p: [0, yo, 0], c: E.light, c2: E.glow, ch: 'g', flat: false, jit: 0 });
          const Z = [
            [-0.02, 0],
            [0.08, 0.3],
            [0.02, 0.3],
            [0.1, 0.62],
            [-0.06, 0.32],
            [0.0, 0.32],
            [-0.08, 0]
          ];
          for (let k = 0; k < 1 + Math.floor(L / 2); k++) {
            const t = (k * 2 * PI) / (1 + Math.floor(L / 2)) + 0.4,
              s = 0.55 + 0.6 * f;
            b.group({ p: [0, yo, 0], r: [0, t, 0] }, b => b.add(K.prism(Z, 0.03), { p: [0, 0, 0.02], r: [-0.9, 0, 0], s: [s, s, s], c: E.main, c2: E.glow, ch: 'g', jit: 0 }));
          }
        } else {
          // le vent : un tourbillon d'anneaux qui s'évasent en montant (pièce « vortex », il tourne), des plumes qui volent
          const n = 2 + Math.round(L * 0.6),
            h = 0.4 + 1.0 * f;
          for (let k = 0; k < n; k++) {
            const u = k / Math.max(1, n - 1),
              r = 0.1 + 0.32 * u * (0.6 + 0.4 * f);
            vo.add(K.torus(r, 0.022, 3, 12), { p: [x, YF + YT + 0.08 + u * h, z], r: [PI / 2 + 0.25 * Math.sin(k * 1.7), 0, 0.25 * Math.cos(k * 1.3)], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
          }
          for (let k = 0; k < Math.floor(L / 2); k++)
            vo.add(K.prism([[0, -0.08], [0.03, 0], [0, 0.08], [-0.03, 0]], 0.01), { p: [x + Math.sin(k * 2.2) * 0.38, YF + YT + 0.3 + ((k * 0.37) % 1) * h, z + Math.cos(k * 2.2) * 0.38], r: [0.4 * k, k, 1.2], c: 0xffffff, c2: E.light, ch: 'g', jit: 0 });
        }
      });
      // l'éclat de l'élément dans l'orbite du cœur : sa couleur s'il est ouvert, de la pierre grise s'il est scellé
      const [ox, oz] = pol(a, 0.95);
      orb.add(K.oct(0.11), { p: [ox, YF + YH, oz], s: [1, 1.9, 1], c: L >= 0 ? E.main : 0x6e6a76, c2: L >= 0 ? E.glow : 0x8a8692, ch: L >= 0 ? 'g' : 'm', jit: 0 });
    });
    orb.add(K.torus(0.95, 0.015, 3, 24), { p: [0, YF + YH, 0], r: [PI / 2, 0, 0], c: 0x9c8cd8, ch: 'x', jit: 0 });
    const parts = [
      { name: 'body', b },
      { name: 'flotte', b: fl, parent: 'body', pivot: [0, YF + 1.5, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.6 }] },
      { name: 'orbite', b: orb, parent: 'body', pivot: [0, YF + YH, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.7 }] }
    ];
    // le tourbillon tourne autour de l'axe de l'autel du Vent
    if (ma.vent > 0) {
      const [x, z] = pol(AA(ELK.indexOf('vent')), RA);
      parts.push({ name: 'vortex', b: vo, parent: 'body', pivot: [x, YF + YT, z], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 2.4 }] });
    }
    return { parts, bake: {}, ma };
  };
}
