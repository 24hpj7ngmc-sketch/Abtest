// LA MAISON — chez toi (MODELS['vil.maison']) : la maison du joueur, où l'on entre à pied (porte côté +Z, deux marches).
// Une seule grande pièce chaleureuse : la cheminée qui crépite au fond (le portrait de ton héros au-dessus), le lit et ses portraits de famille, le coffre,
// la table ronde et la maquette de ton île, le fauteuil et le chat au coin du feu, l'établi, le phonographe, l'étagère, le grand tapis, le lustre.
// Ce que montre le panneau de la Maison y est mis en scène : le lit (là où l'on se réveille), le coffre (l'or céleste en plus), le phonographe (le son),
// l'établi (le mode dev), la maquette de l'île (remettre l'île à plat). Le modèle ne change jamais de place.
// ctx.lvl (1 à 6, le niveau du bâtiment) : 1 la petite cabane de rondins (bardeaux, tas de bois, lanterne sur son poteau) · 2 la maison à colombages
//   (soubassement de pierre, crépi, tuiles, volets bleus, fenêtres fleuries, auvent) · 3 un étage en encorbellement et son balcon fleuri
//   · 4 la tourelle d'angle et son toit pointu · 5 le jardin : clôture blanche et portail, puits, potager et épouvantail, pommier, banc, massifs
//   · 6 le manoir : toits d'ardoise, lucarnes, crête et épis dorés, girouette au coq d'or, blason, grille de fer aux pointes d'or, lanternes du portail.
// En plus de la recette : chez (les cinq objets : k = la ligne du panneau, x, y, z, a = points d'où on le regarde), col (obstacles au sol : cercles [x, z, r]),
//   marche (sols où l'on marche : [x0, x1, z0, z1, hauteur en z0, hauteur en z1]), porte [x, z], lab [x, y, z], lamp, feu (le halo du foyer),
//   devl (la lampe de l'établi), mq (la maquette : [x, y, z, rayon]), toiles (les sept portraits : [x, y, z, ry, largeur, hauteur]), rad.
{
  const { PAL } = K,
    PI = Math.PI;
  const BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    RON = 0x8a5d34,
    RONL = 0xa4744a,
    POUT = 0x5a3a20,
    PLAN = PAL.plank,
    PLAND = 0x8c6238,
    CREPI = 0xf1e6cf,
    CREPID = 0xdccdb0,
    PIER = PAL.stone,
    PIERL = PAL.stoneL,
    PIERD = PAL.stoneD,
    BARD = 0x6e5236,
    BARDL = 0x8d6c48,
    TUIL = 0xb5553a,
    TUILL = 0xd27350,
    ARDO = 0x4a566a,
    ARDOL = 0x6f7f98,
    VOLET = 0x4f78b0,
    VOLETL = 0x7aa0d0,
    VITRE = 0xffd98a,
    VITREL = 0xfff0c8,
    FER = PAL.iron,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    OR = PAL.gold,
    ORD = PAL.goldD,
    ROUGE = 0x9a2f2a,
    ROUGEL = 0xc0453a,
    CREME = PAL.cream,
    HERBE = 0x5d9a4c,
    HERBEL = 0x7cba5c,
    FEUIL = 0x3f8a3c,
    TERRE = 0x6a4a2c,
    FLEURS = [0xff8fb0, 0xffe27a, 0xffffff, 0xb7a0ff, 0xff6a5a, 0xffb347];
  // les mesures (repère du modèle, la porte côté +Z) : plancher FY, murs T, demi-largeur intérieure W (axe du mur WC, dehors WO), façade ZF (dedans ZI, dehors ZO),
  // fond ZB (ZJ, ZBO), hauteur des murs HM, plafond YC, porte (DP, DH), étage HE, pente du toit HP, débord EX, tourelle (TX, TZ, TR), clôture RF
  const FY = 0.3,
    T = 0.4,
    W = 3.8,
    WC = 4.0,
    WO = 4.2,
    ZF = 3.4,
    ZI = 3.2,
    ZO = 3.6,
    ZB = -3.4,
    ZJ = -3.2,
    ZBO = -3.6,
    HM = 3.0,
    YC = FY + HM,
    DP = 0.75,
    DH = 2.35,
    HE = 2.6,
    HP = 2.4,
    EX = 0.45,
    TX = -4.75,
    TZ = 4.15,
    TR = 1.15,
    RF = 7.7,
    GA = 0.3;
  // les ouvertures des murs du rez-de-chaussée : [début, fin, bas, haut] le long du mur (façade et fond : x ; côtés : z)
  const OF = [
      [-DP, DP, FY, FY + DH],
      [-3.0, -2.0, FY + 1.0, FY + 2.1],
      [2.0, 3.0, FY + 1.0, FY + 2.1]
    ],
    OB = [
      [-3.25, -2.45, FY + 1.3, FY + 2.3],
      [2.45, 3.25, FY + 1.3, FY + 2.3]
    ],
    OL = [[0.4, 1.4, FY + 1.0, FY + 2.1]],
    OR_ = [[-0.4, 0.6, FY + 1.0, FY + 2.1]];
  // les cinq objets du panneau et les sept portraits (0 : ton héros, au-dessus de la cheminée ; 1 à 6 : les six héros, au-dessus du lit)
  const CHEZ = [
      { k: 'lit', x: -3.1, y: FY + 0.8, z: -2.15, a: [[-1.75, -1.75]] },
      { k: 'or', x: -3.35, y: FY + 0.75, z: -0.5, a: [[-2.15, -0.45]] },
      {
        k: 'flat',
        x: 0,
        y: FY + 1.1,
        z: 0.7,
        a: [
          [0, 2.0],
          [0, -0.65]
        ]
      },
      { k: 'snd', x: 3.4, y: FY + 1.35, z: 1.5, a: [[2.2, 1.5]] },
      { k: 'dev', x: 3.5, y: FY + 1.2, z: -2.2, a: [[2.3, -2.2]] }
    ],
    TOILES = [[0, FY + 1.98, -2.52, 0, 0.6, 0.75]];
  for (let i = 0; i < 6; i++)
    TOILES.push([-W + 0.03, FY + (i < 3 ? 2.3 : 1.62), -2.75 + (i % 3) * 0.6, PI / 2, 0.38, 0.475]);

  // une boîte par ses bornes
  const bx = (b, x0, x1, y0, y1, z0, z1, o) =>
    b.add(K.box(x1 - x0, y1 - y0, z1 - z0, o.tx, o.tz), {
      p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
      r: o.r,
      c: o.c,
      c2: o.c2,
      ch: o.ch,
      jit: o.jit === undefined ? 0.02 : o.jit
    });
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
  // un mur droit percé d'ouvertures : le long de son axe (ax 'x' : à z = c ; 'z' : à x = c), de a0 à a1, de y0 à y1, épaisseur th
  const mur = (b, ax, c, a0, a1, y0, y1, th, trous, o) => {
    const pc = (a, l, y, h) => {
      if (l < 0.01 || h < 0.01) return;
      if (ax === 'x') bx(b, a, a + l, y, y + h, c - th / 2, c + th / 2, o);
      else bx(b, c - th / 2, c + th / 2, y, y + h, a, a + l, o);
    };
    let u = a0;
    for (const t of trous.filter(t => t[2] < y1 && t[3] > y0).sort((p, q) => p[0] - q[0])) {
      pc(u, t[0] - u, y0, y1 - y0);
      pc(t[0], t[1] - t[0], y0, Math.max(0, t[2] - y0));
      pc(t[0], t[1] - t[0], t[3], Math.max(0, y1 - t[3]));
      u = t[1];
    }
    pc(u, a1 - u, y0, y1 - y0);
  };
  // les rondins de la cabane : des troncs couchés de a0 à a1 (ils dépassent de 0,25 m aux angles), coupés aux ouvertures ; dy décale les rangs (les côtés s'emboîtent)
  const rondins = (b, ax, c, a0, a1, trous, dy) => {
    let k = 0;
    for (let y = FY + 0.15 + dy; y < YC + 0.05; y += 0.3, k++) {
      const seg = (s, e) => {
        if (e - s < 0.05) return;
        b.add(K.cyl(0.19, 0.19, e - s, 7), {
          p: ax === 'x' ? [(s + e) / 2, y, c] : [c, y, (s + e) / 2],
          r: ax === 'x' ? [0, 0, PI / 2] : [PI / 2, 0, 0],
          c: k % 2 ? RON : RONL,
          jit: 0.06
        });
      };
      let u = a0 - 0.25;
      for (const t of trous.filter(t => y > t[2] - 0.1 && y < t[3] + 0.1).sort((p, q) => p[0] - q[0])) {
        seg(u, t[0]);
        u = t[1];
      }
      seg(u, a1 + 0.25);
    }
  };
  // les colombages, sur la face de dehors d'un mur (côté out) : poteaux aux bouts et le long des ouvertures, sablières en bas et en haut,
  // une écharpe en travers des panneaux pleins (croix de Saint-André si croix)
  const colombage = (b, ax, c, out, a0, a1, y0, y1, trous, croix) => {
    const e = c + out * (T / 2 + 0.03),
      o = { c: POUT, jit: 0.03 },
      v = a =>
        ax === 'x'
          ? bx(b, a - 0.09, a + 0.09, y0, y1, e - 0.04, e + 0.04, o)
          : bx(b, e - 0.04, e + 0.04, y0, y1, a - 0.09, a + 0.09, o),
      h = (s, f, y) =>
        ax === 'x'
          ? bx(b, s, f, y - 0.09, y + 0.09, e - 0.045, e + 0.045, o)
          : bx(b, e - 0.045, e + 0.045, y - 0.09, y + 0.09, s, f, o),
      tr = trous.filter(t => t[2] < y1 && t[3] > y0),
      P = [a0 + 0.09, a1 - 0.09];
    for (const t of tr) P.push(t[0] - 0.09, t[1] + 0.09);
    P.sort((p, q) => p - q);
    for (const a of P) v(a);
    h(a0, a1, y0 + 0.09);
    h(a0, a1, y1 - 0.09);
    for (const t of tr) {
      if (t[2] > y0 + 0.3) h(t[0], t[1], t[2] - 0.09);
      if (t[3] < y1 - 0.3) h(t[0], t[1], t[3] + 0.09);
    }
    for (let i = 0; i < P.length - 1; i++) {
      const s = P[i] + 0.09,
        f = P[i + 1] - 0.09,
        l = f - s;
      if (l < 0.8 || tr.some(t => t[0] < f && t[1] > s)) continue;
      const hh = y1 - y0 - 0.36,
        an = Math.atan2(hh, l),
        len = Math.hypot(l, hh),
        m = (s + f) / 2,
        ym = (y0 + y1) / 2;
      for (const sg of croix ? [1, -1] : [i % 2 ? 1 : -1])
        b.add(K.box(len, 0.15, 0.08), {
          p: ax === 'x' ? [m, ym, e] : [e, ym, m],
          r: ax === 'x' ? [0, 0, sg * an] : [sg * an, PI / 2, 0],
          c: POUT,
          jit: 0.03
        });
    }
  };
  // une fenêtre dans un mur : ax, c, a (son milieu le long du mur), y0..y1, largeur w ; out : le côté de dehors.
  // Vitre éclairée (on la voit des deux côtés), encadrement, croisillons ; dehors l'appui et les volets ouverts (et la jardinière fleurie dès le niveau 2) ; dedans les rideaux (niveau 2)
  const fenetre = (b, d, ax, c, a, y0, y1, w, out, L, dor) => {
    const ry = ax === 'x' ? (out > 0 ? 0 : PI) : out > 0 ? PI / 2 : -PI / 2,
      G = { p: ax === 'x' ? [a, 0, c] : [c, 0, a], r: [0, ry, 0] },
      h = y1 - y0,
      ym = (y0 + y1) / 2,
      fc = dor ? OR : L >= 2 ? CREME : BOISD,
      fch = dor ? 's' : 'm';
    b.group(G, b => {
      bx(b, -w / 2, w / 2, y0, y1, -0.02, 0.02, { c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
      for (const sd of [1, -1]) {
        bx(b, sd * (w / 2) - 0.06, sd * (w / 2) + 0.06, y0, y1, -T / 2 - 0.03, T / 2 + 0.03, {
          c: fc,
          ch: fch,
          jit: 0
        });
        bx(
          b,
          -w / 2 - 0.06,
          w / 2 + 0.06,
          sd > 0 ? y1 - 0.06 : y0 - 0.06,
          sd > 0 ? y1 + 0.06 : y0 + 0.06,
          -T / 2 - 0.03,
          T / 2 + 0.03,
          { c: fc, ch: fch, jit: 0 }
        );
      }
      bx(b, -0.03, 0.03, y0, y1, -0.06, 0.06, { c: fc, ch: fch, jit: 0 });
      bx(b, -w / 2, w / 2, ym + h * 0.08 - 0.03, ym + h * 0.08 + 0.03, -0.06, 0.06, { c: fc, ch: fch, jit: 0 });
      bx(b, -w / 2 - 0.12, w / 2 + 0.12, y0 - 0.1, y0 - 0.02, T / 2 - 0.05, T / 2 + 0.16, {
        c: L >= 2 ? PIERL : BOISD,
        jit: 0
      });
      for (const sd of [1, -1])
        bx(b, sd * (w / 2 + 0.1), sd * (w + 0.12), y0, y1, T / 2 + 0.02, T / 2 + 0.07, {
          c: L >= 2 ? VOLET : BOIS,
          c2: L >= 2 ? VOLETL : BOISL,
          jit: 0.03
        });
      if (L >= 2) {
        bx(b, -w / 2 - 0.05, w / 2 + 0.05, y0 - 0.34, y0 - 0.12, T / 2 + 0.04, T / 2 + 0.3, {
          c: BOISD,
          c2: BOIS,
          jit: 0.03
        });
        for (let i = 0; i < 3; i++) {
          const x = -w / 2 + 0.12 + (i * (w - 0.24)) / 2;
          b.add(K.oct(0.1), { p: [x, y0 - 0.07, T / 2 + 0.17], s: [1, 0.8, 1], c: FEUIL, jit: 0.05 });
          b.add(K.oct(0.075), {
            p: [x + 0.03, y0 + 0.02, T / 2 + 0.2],
            c: FLEURS[(i + Math.round(Math.abs(a) * 3)) % 6],
            jit: 0.04
          });
        }
      }
    });
    if (d && L >= 2)
      d.group(G, d => {
        for (const sd of [1, -1])
          bx(d, sd * (w / 2 + 0.04), sd * (w / 2 + 0.34), y0 - 0.15, y1 + 0.2, -T / 2 - 0.1, -T / 2 - 0.04, {
            c: ROUGE,
            c2: ROUGEL,
            jit: 0.03
          });
        bx(d, -w / 2 - 0.4, w / 2 + 0.4, y1 + 0.22, y1 + 0.27, -T / 2 - 0.1, -T / 2 - 0.05, {
          c: dor ? OR : LAI,
          ch: 's',
          jit: 0
        });
      });
  };
  // un toit à deux pans, faîte le long de X (à y + hp) : demi-largeur xh, débord ez de chaque côté de z = 0 ; des rangs de tuiles (ou de bardeaux) en travers
  const toit = (b, y, ez, hp, xh, c, c2, cs, n) => {
    const al = Math.atan2(hp, ez),
      sl = Math.hypot(ez, hp) + 0.12;
    for (const sd of [1, -1]) {
      b.add(K.box(2 * xh, 0.22, sl), { p: [0, y + hp / 2, (sd * ez) / 2], r: [sd * al, 0, 0], c, c2, jit: 0.03 });
      for (let i = 0; i < n; i++) {
        const u = (i + 0.6) / (n + 0.4);
        b.add(K.box(2 * xh + 0.02, 0.07, 0.1), {
          p: [0, y + hp * (1 - u) + Math.cos(al) * 0.13, sd * (ez * u + Math.sin(al) * 0.13)],
          r: [sd * al, 0, 0],
          c: cs,
          jit: 0
        });
      }
    }
  };
  // un pignon (façade de côté, à x = ±xc) : de y jusqu'au faîte, sous le toit dont le débord est ez et le mur à zw
  const pignon = (b, xc, y, zw, ez, hp, off, o) =>
    plaque(
      b,
      [
        [-zw, 0],
        [zw, 0],
        [zw, off + ((hp - off) * (ez - zw)) / ez],
        [0, hp],
        [-zw, off + ((hp - off) * (ez - zw)) / ez]
      ],
      T,
      { p: [xc, y, 0], ry: PI / 2, c: o.c, c2: o.c2, jit: 0.02 }
    );
  // des fleurs sur un massif : n touffes entre (x0, z0) et (x1, z1)
  const massif = (b, x0, x1, z0, z1, y, n, s) => {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        x = x0 + (x1 - x0) * u + Math.sin(i * 2.3 + s) * 0.08,
        z = z0 + (z1 - z0) * ((i * 0.618 + s) % 1);
      b.add(K.oct(0.13), { p: [x, y + 0.1, z], s: [1, 0.8, 1], c: FEUIL, jit: 0.06 });
      b.add(K.oct(0.08), { p: [x + 0.04, y + 0.24, z - 0.03], c: FLEURS[(i + s) % 6], jit: 0.04 });
    }
  };

  const maison = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(721),
      d = K.make(722),
      fe = K.make(723),
      fu = K.make(724),
      di = K.make(725),
      col = [],
      cmb = L >= 2,
      et = L >= 3,
      dor = L >= 6,
      YR = et ? YC + HE : YC,
      ZE = et ? ZO + 0.25 : ZO,
      EZ = ZE + EX,
      RC = dor ? ARDO : cmb ? TUIL : BARD,
      RC2 = dor ? ARDOL : cmb ? TUILL : BARDL,
      RS = dor ? 0x3a4456 : cmb ? 0x9a4430 : 0x5a4029,
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.45));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };
    let haut = YR + HP,
      lamp = [-1.9, FY + 2.0, ZO + 1.0];

    // ---- le soubassement (on marche dessus, à FY), le plancher, les marches (un perron de bois, puis de pierre)
    bx(b, -WO - 0.05, WO + 0.05, 0, FY - 0.04, ZBO - 0.05, ZO + 0.05, { c: PIERD, c2: PIER });
    bx(d, -W, W, FY - 0.04, FY, ZJ, ZI, { c: PLAND, c2: PLAN, jit: 0.01 });
    for (let i = 0; i < 9; i++)
      bx(d, -W + 0.42 + i * 0.84, -W + 0.44 + i * 0.84, FY, FY + 0.004, ZJ, ZI, { c: 0x6e4a26, jit: 0 });
    bx(b, -1.5, 1.5, 0, FY - 0.03, ZO, ZO + 0.7, { c: cmb ? PIER : BOISD, c2: cmb ? PIERL : BOIS });
    bx(b, -1.55, 1.55, FY - 0.04, FY, ZO, ZO + 0.72, { c: cmb ? PIERL : PLAN, jit: 0.02 });
    bx(b, -1.2, 1.2, 0, FY / 2, ZO + 0.7, ZO + 1.2, { c: cmb ? PIER : BOISD, c2: cmb ? PIERL : PLAN });
    for (const sd of [1, -1]) chaine(sd * WC, ZB, sd * WC, ZF, 0.45);
    chaine(-WC, ZB, WC, ZB, 0.45);
    for (const sd of [1, -1]) chaine(sd * (DP + 0.45), ZF, sd * WC, ZF, 0.45);

    // ---- les murs : rondins (niveau 1), puis soubassement de pierre, crépi et colombages ; l'étage en encorbellement (niveau 3)
    if (!cmb) {
      rondins(b, 'x', ZF, -WC, WC, OF, 0);
      rondins(b, 'x', ZB, -WC, WC, OB.concat([[-0.75, 0.75, FY + 0.05, YC]]), 0);
      rondins(b, 'z', -WC, ZB, ZF, OL, 0.15);
      rondins(b, 'z', WC, ZB, ZF, OR_, 0.15);
      // dans le dos de la cheminée, le mur de pierre où passe le conduit
      bx(b, -0.75, 0.75, FY, YC, ZB - T / 2, ZB + T / 2, { c: PIERD, c2: PIER });
      for (const z of [ZF, ZB])
        bx(b, -WO, WO, YC - 0.12, YC + 0.4, z - T / 2 - 0.02, z + T / 2 + 0.02, { c: RON, jit: 0.04 });
    } else {
      const ys = FY + 0.75,
        Wm = (ax, c, a0, a1, tr, out) => {
          mur(b, ax, c, a0, a1, 0, ys, T + 0.1, tr, { c: PIERD, c2: PIER, jit: 0.04 });
          mur(b, ax, c, a0, a1, ys, YC + (ax === 'x' ? 0.4 : 0.28), T, tr, { c: CREPID, jit: 0.015 });
          colombage(b, ax, c, out, a0, a1, ys, YC + 0.28, tr, false);
        };
      Wm('x', ZF, -WO, WO, OF, 1);
      Wm('x', ZB, -WO, WO, OB, -1);
      Wm('z', -WC, ZB + T / 2, ZF - T / 2, OL, -1);
      Wm('z', WC, ZB + T / 2, ZF - T / 2, OR_, 1);
      // dedans : le lambris de bois jusqu'à hauteur d'appui
      for (const sd of [1, -1]) {
        bx(d, sd * (W - 0.03), sd * W, FY, FY + 1.0, ZJ, ZI, { c: BOISD, c2: BOIS, jit: 0.02 });
        bx(d, sd * DP, sd * W, FY, FY + 1.0, ZI - 0.03, ZI, { c: BOISD, c2: BOIS, jit: 0.02 });
        bx(d, sd * (W - 0.05), sd * W, FY + 0.98, FY + 1.04, ZJ, ZI, { c: POUT, jit: 0 });
      }
      bx(d, -W, W, FY, FY + 1.0, ZJ, ZJ + 0.03, { c: BOISD, c2: BOIS, jit: 0.02 });
    }
    if (et) {
      // le plancher de l'étage qui déborde devant et derrière, sur ses consoles
      bx(b, -WO - 0.1, WO + 0.1, YC + 0.0, YC + 0.28, -ZE - 0.02, ZE + 0.02, { c: POUT, c2: BOISD, jit: 0.03 });
      for (const sd of [1, -1])
        for (let i = 0; i < 7; i++) {
          const x = -3.6 + i * 1.2;
          b.add(K.box(0.16, 0.34, 0.36, 1, 0.3), {
            p: [x, YC - 0.15, sd * (ZO + 0.12)],
            r: [0, sd > 0 ? 0 : PI, 0],
            c: POUT,
            jit: 0.03
          });
        }
      const OEF = [
          [-2.95, -2.05, YC + 0.85, YC + 1.95],
          [-0.55, 0.55, YC + 0.3, YC + 2.15],
          [2.05, 2.95, YC + 0.85, YC + 1.95]
        ],
        OEB = [
          [-2.95, -2.05, YC + 0.85, YC + 1.95],
          [2.05, 2.95, YC + 0.85, YC + 1.95]
        ],
        OES = [[-0.5, 0.5, YC + 0.85, YC + 1.95]],
        y0 = YC + 0.28,
        y1 = YR + 0.42;
      for (const sd of [1, -1]) {
        const z = sd * (ZE - T / 2);
        mur(b, 'x', z, -WO, WO, y0, y1, T, sd > 0 ? OEF : OEB, { c: CREPI, jit: 0.015 });
        colombage(b, 'x', z, sd, -WO, WO, y0, y1, sd > 0 ? OEF : OEB, true);
        mur(b, 'z', sd * WC, -ZE + T, ZE - T, y0, YR, T, OES, { c: CREPI, jit: 0.015 });
        colombage(b, 'z', sd * WC, sd, -ZE + T, ZE - T, y0, YR, OES, true);
        for (const q of sd > 0 ? OEF : OEB)
          if (q[1] - q[0] < 1) fenetre(b, null, 'x', z, (q[0] + q[1]) / 2, q[2], q[3], 0.9, sd, L, dor);
        fenetre(b, null, 'z', sd * WC, 0, YC + 0.85, YC + 1.95, 1.0, sd, L, dor);
      }
      // la porte-fenêtre du balcon
      bx(b, -0.55, 0.55, YC + 0.3, YC + 2.15, ZE - T / 2 - 0.02, ZE - T / 2 + 0.02, {
        c: VITRE,
        c2: VITREL,
        ch: 'g',
        jit: 0
      });
      for (const x of [-0.55, 0, 0.55])
        bx(b, x - 0.05, x + 0.05, YC + 0.3, YC + 2.15, ZE - T / 2 - 0.06, ZE - T / 2 + 0.06, {
          c: dor ? OR : CREME,
          ch: dor ? 's' : 'm',
          jit: 0
        });
      bx(b, -0.62, 0.62, YC + 2.15, YC + 2.25, ZE - T, ZE, { c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
      // le balcon : plancher, balustres, main courante, jardinières, et les deux poteaux qui le portent (ils abritent la porte)
      const zb0 = ZE,
        zb1 = ZE + 1.05;
      bx(b, -1.8, 1.8, YC + 0.06, YC + 0.24, zb0 - 0.1, zb1, { c: PLAND, c2: PLAN });
      for (let i = 0; i <= 12; i++)
        bx(b, -1.75 + i * 0.29 - 0.03, -1.75 + i * 0.29 + 0.03, YC + 0.24, YC + 1.15, zb1 - 0.08, zb1 - 0.02, {
          c: BOISD,
          jit: 0.02
        });
      for (const sd of [1, -1])
        for (let i = 0; i < 3; i++)
          bx(b, sd * 1.77 - 0.03, sd * 1.77 + 0.03, YC + 0.24, YC + 1.15, zb0 + 0.12 + i * 0.3, zb0 + 0.18 + i * 0.3, {
            c: BOISD,
            jit: 0.02
          });
      bx(b, -1.82, 1.82, YC + 1.12, YC + 1.22, zb1 - 0.11, zb1 + 0.01, {
        c: dor ? OR : BOIS,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      for (const sd of [1, -1])
        bx(b, sd * 1.82 - 0.06, sd * 1.82 + 0.06, YC + 1.12, YC + 1.22, zb0, zb1, {
          c: dor ? OR : BOIS,
          ch: dor ? 's' : 'm',
          jit: 0
        });
      bx(b, -1.6, 1.6, YC + 1.0, YC + 1.2, zb1 + 0.01, zb1 + 0.26, { c: BOISD, c2: BOIS });
      massif(b, -1.5, 1.5, zb1 + 0.14, zb1 + 0.14, YC + 1.12, 9, 2);
      for (const sd of [1, -1]) {
        bx(b, sd * 1.65 - 0.1, sd * 1.65 + 0.1, 0, YC + 0.06, zb1 - 0.2, zb1, { c: BOISD, c2: BOIS, jit: 0.03 });
        b.add(K.box(0.12, 0.5, 0.5, 1, 0.25), { p: [sd * 1.65, YC - 0.2, zb1 - 0.35], r: [0, PI, 0], c: POUT, jit: 0 });
        cerc(sd * 1.65, zb1 - 0.1, 0.22);
      }
      if (dor) {
        // le blason d'or au milieu du balcon : l'écu et les six gemmes des éléments
        plaque(
          b,
          [
            [-0.35, 0.45],
            [0.35, 0.45],
            [0.35, 0],
            [0, -0.42],
            [-0.35, 0]
          ],
          0.06,
          { p: [0, YC + 0.68, zb1 + 0.04], c: ORD, c2: OR, ch: 's', jit: 0 }
        );
        ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'].forEach((e, i) =>
          b.add(K.oct(0.06), {
            p: [-0.18 + (i % 3) * 0.18, YC + 0.82 - Math.floor(i / 3) * 0.2, zb1 + 0.09],
            c: K.EL[e].main,
            ch: 'g',
            jit: 0
          })
        );
      }
    }
    // les sablières sous le toit et les pignons de côté (planches, crépi)
    if (et)
      for (const sd of [1, -1])
        bx(b, -WO, WO, YR - 0.1, YR + 0.42, sd * (ZE - T / 2) - T / 2 - 0.02, sd * (ZE - T / 2) + T / 2 + 0.02, {
          c: POUT,
          jit: 0.03
        });
    for (const sd of [1, -1]) {
      pignon(b, sd * WC, YR, ZE, EZ, HP, 0.28, { c: cmb ? CREPI : BOIS, c2: cmb ? CREPID : BOISL });
      if (!cmb)
        for (let i = -3; i <= 3; i++)
          bx(
            b,
            sd * (WC + T / 2) - 0.03,
            sd * (WC + T / 2) + 0.03,
            YR + 0.28,
            YR + 0.28 + (HP - 0.28) * (1 - Math.abs(i) / 3.6),
            i * 0.95 - 0.05,
            i * 0.95 + 0.05,
            { c: BOISD, jit: 0 }
          );
      else {
        bx(b, sd * (WC + T / 2 + 0.01) - 0.04, sd * (WC + T / 2 + 0.01) + 0.04, YR + 0.3, YR + HP - 0.1, -0.09, 0.09, {
          c: POUT,
          jit: 0
        });
        b.add(K.cyl(0.32, 0.32, 0.1, 10), {
          p: [sd * (WC + T / 2), YR + 1.2, 0],
          r: [0, 0, PI / 2],
          c: VITRE,
          c2: VITREL,
          ch: 'g',
          jit: 0
        });
        b.add(K.torus(0.33, 0.05, 4, 12), {
          p: [sd * (WC + T / 2 + 0.02), YR + 1.2, 0],
          r: [0, PI / 2, 0],
          c: dor ? OR : POUT,
          ch: dor ? 's' : 'm',
          jit: 0
        });
      }
    }

    // ---- le toit (bardeaux, tuiles, puis ardoise), son faîtage ; au niveau 6 la crête et les épis d'or, deux lucarnes
    toit(b, YR + 0.28, EZ, HP - 0.28, WO + 0.4, RC, RC2, RS, cmb ? 6 : 4);
    bx(b, -WO - 0.45, WO + 0.45, YR + HP - 0.12, YR + HP + 0.06, -0.16, 0.16, { c: dor ? 0x3a4456 : RS, jit: 0 });
    if (dor) {
      for (let i = 0; i <= 12; i++)
        b.add(K.cone(0.06, 0.26, 4), {
          p: [-WO - 0.2 + (i * (2 * WO + 0.4)) / 12, YR + HP + 0.19, 0],
          c: OR,
          ch: 's',
          jit: 0
        });
      for (const sd of [1, -1]) {
        b.add(K.sph(0.13, 8, 5), { p: [sd * (WO + 0.38), YR + HP + 0.22, 0], c: OR, ch: 's', jit: 0 });
        b.add(K.cone(0.05, 0.6, 5), { p: [sd * (WO + 0.38), YR + HP + 0.62, 0], c: OR, ch: 's', jit: 0 });
      }
      haut = Math.max(haut, YR + HP + 0.92);
      // les lucarnes : une petite façade vitrée sur le pan de devant, son toit pointu d'ardoise
      for (const sd of [1, -1]) {
        const x = sd * 2.6,
          zf = EZ * 0.52,
          yb = YR + 0.28 + (HP - 0.28) * (1 - zf / EZ);
        bx(b, x - 0.5, x + 0.5, yb - 0.3, yb + 0.85, zf - 1.1, zf, { c: CREPI, jit: 0.02 });
        bx(b, x - 0.32, x + 0.32, yb - 0.1, yb + 0.7, zf - 0.02, zf + 0.03, { c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        bx(b, x - 0.04, x + 0.04, yb - 0.1, yb + 0.7, zf, zf + 0.06, { c: OR, ch: 's', jit: 0 });
        for (const k of [1, -1])
          b.add(K.box(0.84, 0.12, 1.3), {
            p: [x + k * 0.35, yb + 1.08, zf - 0.55],
            r: [0, 0, -k * 0.75],
            c: ARDO,
            c2: ARDOL,
            jit: 0.03
          });
        b.add(K.cone(0.04, 0.4, 4), { p: [x, yb + 1.5, zf - 0.05], c: OR, ch: 's', jit: 0 });
      }
    }

    // ---- la cheminée de pierre adossée au fond, qui fume ; sa souche monte au-dessus du faîte
    const YT = YR + HP + 0.9,
      zc = ZBO - 0.37;
    bx(b, -0.72, 0.72, 0, YT - 0.2, ZBO - 0.74, ZBO, { c: PIERD, c2: PIERL, jit: 0.05 });
    bx(b, -0.84, 0.84, YT - 0.2, YT, ZBO - 0.86, ZBO + 0.12, { c: dor ? 0x3a4456 : PIERD, jit: 0 });
    for (let i = 0; i < Math.floor(YT / 0.9); i++)
      bx(b, -0.74, 0.74, 0.5 + i * 0.9, 0.56 + i * 0.9, ZBO - 0.76, ZBO - 0.1, { c: PIER, jit: 0 });
    for (const x of [-0.25, 0.25])
      b.add(K.cyl(0.14, 0.16, 0.4, 7), { p: [x, YT + 0.2, zc], c: 0xb5553a, c2: 0xd27350, jit: 0 });
    cerc(0, zc, 0.75);
    for (let i = 0; i < 4; i++)
      fu.add(K.ico(0.22 + i * 0.09, 0), {
        p: [Math.sin(i * 2.1) * 0.16 * i, YT + 0.5 + i * 0.5, zc + Math.cos(i * 2.1) * 0.12 * i],
        r: [i, i * 2, 0],
        c: K.mix(0xb8b6c0, 0xf4f4f8, i / 4),
        jit: 0.04
      });
    haut = Math.max(haut, YT + 0.4);

    // ---- la porte : chambranle, battant ouvert contre le mur de dedans ; lanterne sur son poteau (niveau 1), puis au mur ; l'auvent (niveau 2)
    {
      const zf = ZO + 0.03;
      for (const sd of [1, -1])
        bx(b, sd * DP - 0.08, sd * DP + 0.08, FY, FY + DH + 0.1, ZF - T / 2 - 0.03, zf + 0.03, {
          c: cmb ? POUT : BOISD,
          jit: 0
        });
      bx(b, -DP - 0.12, DP + 0.12, FY + DH, FY + DH + 0.18, ZF - T / 2 - 0.03, zf + 0.05, {
        c: cmb ? POUT : BOISD,
        jit: 0
      });
      for (const sd of [1, -1]) {
        bx(d, sd * (DP + 0.03), sd * (2 * DP - 0.02), FY + 0.02, FY + DH - 0.02, ZI - 0.1, ZI - 0.03, {
          c: cmb ? 0x2f5f8f : BOISD,
          c2: cmb ? 0x4a7ab0 : BOIS,
          jit: 0.02
        });
        for (const y of [0.45, 1.85])
          bx(d, sd * (DP + 0.06), sd * (2 * DP - 0.06), FY + y, FY + y + 0.08, ZI - 0.13, ZI - 0.09, {
            c: FER,
            ch: 's',
            jit: 0
          });
        d.add(K.torus(0.06, 0.02, 3, 8), {
          p: [sd * (2 * DP - 0.15), FY + 1.15, ZI - 0.14],
          c: dor ? OR : LAI,
          ch: 's',
          jit: 0
        });
      }
      if (!cmb) {
        bx(b, -1.95, -1.83, 0, FY + 2.0, ZO + 0.94, ZO + 1.06, { c: BOISD, jit: 0.03 });
        bx(b, -1.95, -1.5, FY + 1.9, FY + 1.98, ZO + 0.96, ZO + 1.04, { c: BOISD, jit: 0 });
        bx(b, -1.68, -1.48, FY + 1.6, FY + 1.86, ZO + 0.9, ZO + 1.1, { c: VITRE, ch: 'g', jit: 0 });
        bx(b, -1.72, -1.44, FY + 1.86, FY + 1.92, ZO + 0.86, ZO + 1.14, { c: FER, jit: 0 });
        lamp = [-1.58, FY + 1.73, ZO + 1.0];
        cerc(-1.89, ZO + 1.0, 0.2);
        // l'appentis de planches au-dessus de la porte
        b.add(K.box(2 * DP + 1.0, 0.1, 1.1), {
          p: [0, FY + DH + 0.55, ZO + 0.5],
          r: [0.42, 0, 0],
          c: BARD,
          c2: BARDL,
          jit: 0.03
        });
        for (const sd of [1, -1])
          b.add(K.box(0.08, 0.08, 0.9), {
            p: [sd * (DP + 0.3), FY + DH + 0.2, ZO + 0.35],
            r: [0.75, 0, 0],
            c: BOISD,
            jit: 0
          });
      } else {
        for (const sd of L >= 4 ? [1, -1] : [-1]) {
          bx(b, sd * 1.2 - 0.04, sd * 1.2 + 0.04, FY + 2.2, FY + 2.28, zf, zf + 0.3, { c: FER, jit: 0 });
          b.add(K.cyl(0.08, 0.06, 0.24, 6), {
            p: [sd * 1.2, FY + 2.0, zf + 0.3],
            c: VITRE,
            c2: VITREL,
            ch: 'g',
            jit: 0
          });
          b.add(K.cone(0.13, 0.14, 6), {
            p: [sd * 1.2, FY + 2.19, zf + 0.3],
            c: dor ? OR : FER,
            ch: dor ? 's' : 'm',
            jit: 0
          });
          b.add(K.cyl(0.07, 0.07, 0.04, 6), {
            p: [sd * 1.2, FY + 1.86, zf + 0.3],
            c: dor ? OR : FER,
            ch: dor ? 's' : 'm',
            jit: 0
          });
        }
        lamp = [-1.2, FY + 2.0, zf + 0.3];
        if (!et) {
          b.add(K.box(2 * DP + 0.9, 0.12, 1.0), {
            p: [0, FY + DH + 0.5, ZO + 0.45],
            r: [0.45, 0, 0],
            c: TUIL,
            c2: TUILL,
            jit: 0.03
          });
          for (const sd of [1, -1])
            b.add(K.box(0.1, 0.1, 0.8), {
              p: [sd * (DP + 0.25), FY + DH + 0.15, ZO + 0.3],
              r: [0.8, 0, 0],
              c: POUT,
              jit: 0
            });
        }
      }
    }

    // ---- les fenêtres du rez-de-chaussée
    for (const q of OF.slice(1)) fenetre(b, d, 'x', ZF, (q[0] + q[1]) / 2, q[2], q[3], 1.0, 1, L, dor);
    for (const q of OB) fenetre(b, d, 'x', ZB, (q[0] + q[1]) / 2, q[2], q[3], 0.8, -1, L, dor);
    fenetre(b, d, 'z', -WC, 0.9, FY + 1.0, FY + 2.1, 1.0, -1, L, dor);
    fenetre(b, d, 'z', WC, 0.1, FY + 1.0, FY + 2.1, 1.0, 1, L, dor);

    // ---- dehors, tous niveaux : le tas de bois sous son appentis (côté droit), le billot et sa hache, le tonneau
    {
      bx(b, WO, WO + 0.75, 0, 0.08, -2.7, -0.5, { c: PLAND, jit: 0.02 });
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 7; i++) {
          if (r === 3 && (i < 1 || i > 5)) continue;
          b.add(K.cyl(0.13, 0.13, 0.6, 6), {
            p: [WO + 0.37, 0.2 + r * 0.24, -2.5 + i * 0.29 + (r % 2) * 0.14],
            r: [0, 0, PI / 2],
            c: i % 3 ? 0x9a6b3c : 0xc7955a,
            jit: 0.08
          });
        }
      bx(b, WO, WO + 0.08, 0, 1.4, -2.72, -2.62, { c: BOISD, jit: 0 });
      bx(b, WO + 0.68, WO + 0.76, 0, 1.15, -2.72, -2.62, { c: BOISD, jit: 0 });
      bx(b, WO + 0.68, WO + 0.76, 0, 1.15, -0.58, -0.48, { c: BOISD, jit: 0 });
      b.add(K.box(1.0, 0.07, 2.4), { p: [WO + 0.42, 1.3, -1.6], r: [0, 0, -0.35], c: RC, c2: RC2, jit: 0.03 });
      chaine(WO + 0.4, -2.5, WO + 0.4, -0.7, 0.42);
      b.add(K.cyl(0.3, 0.34, 0.55, 9), { p: [5.0, 0.27, 2.4], c: BOIS, c2: 0xc7955a, jit: 0.04 });
      b.add(K.box(0.05, 0.5, 0.05), { p: [5.08, 0.75, 2.4], r: [0, 0, -0.5], c: BOISL, jit: 0 });
      b.add(K.box(0.04, 0.16, 0.2), { p: [4.96, 0.58, 2.4], c: PAL.steel, ch: 's', jit: 0 });
      cerc(5.0, 2.4, 0.38);
      b.add(K.cyl(0.36, 0.32, 0.85, 10), { p: [4.7, 0.43, -3.15], c: BOIS, c2: BOISL, jit: 0.03 });
      for (const y of [0.18, 0.68])
        b.add(K.torus(0.35, 0.025, 3, 12), { p: [4.7, y, -3.15], r: [PI / 2, 0, 0], c: FER, jit: 0 });
      b.add(K.cyl(0.3, 0.3, 0.02, 10), { p: [4.7, 0.83, -3.15], c: 0x2e5f8a, ch: 's', jit: 0 });
      cerc(4.7, -3.15, 0.45);
    }

    // ---- niveau 4 : la tourelle d'angle (pierre, crépi, trois fenêtres, encorbellement de bois, toit pointu ; girouette au coq d'or au niveau 6)
    if (L >= 4) {
      const yt = YR + 0.9;
      b.add(K.cyl(TR + 0.08, TR + 0.12, 1.0, 14), { p: [TX, 0.5, TZ], c: PIERD, c2: PIER, jit: 0.04 });
      b.add(K.cyl(TR, TR, yt - 1.0, 14), { p: [TX, 1.0 + (yt - 1.0) / 2, TZ], c: CREPID, c2: CREPI, jit: 0.015 });
      b.add(K.cyl(TR + 0.18, TR + 0.05, 0.4, 14), { p: [TX, yt + 0.2, TZ], c: POUT, c2: BOISD, jit: 0.03 });
      for (let i = 0; i < 4; i++) {
        const a = -1.75 + i * 0.85,
          y = 1.9 + i * 1.4;
        if (y + 0.8 > yt) continue;
        b.group({ p: [TX + Math.sin(a) * TR, 0, TZ + Math.cos(a) * TR], r: [0, a, 0] }, b => {
          bx(b, -0.24, 0.24, y, y + 0.75, -0.04, 0.03, { c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          bx(b, -0.3, 0.3, y + 0.75, y + 0.85, -0.05, 0.08, { c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
          bx(b, -0.32, 0.32, y - 0.1, y, -0.05, 0.14, { c: PIERL, jit: 0 });
          bx(b, -0.03, 0.03, y, y + 0.75, -0.05, 0.05, { c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
        });
      }
      b.add(K.cone(TR + 0.45, 3.4, 14), { p: [TX, yt + 0.4 + 1.7, TZ], c: RC, c2: RC2, jit: 0.03 });
      b.add(K.cyl(TR + 0.47, TR + 0.5, 0.12, 14), { p: [TX, yt + 0.42, TZ], c: RS, jit: 0 });
      const yp = yt + 0.4 + 3.4;
      b.add(K.sph(0.13, 8, 5), { p: [TX, yp + 0.05, TZ], c: dor ? OR : LAI, ch: 's', jit: 0 });
      b.add(K.cyl(0.025, 0.025, 1.0, 5), { p: [TX, yp + 0.5, TZ], c: dor ? OR : FER, ch: 's', jit: 0 });
      haut = Math.max(haut, yp + 1.0);
      if (dor) {
        // la girouette : la flèche, les quatre lettres des vents, le coq d'or
        const yg = yp + 0.75;
        b.add(K.box(0.9, 0.04, 0.04), { p: [TX, yg, TZ], r: [0, 0.6, 0], c: OR, ch: 's', jit: 0 });
        b.add(K.cone(0.08, 0.2, 4), {
          p: [TX + Math.cos(0.6) * 0.48, yg, TZ - Math.sin(0.6) * 0.48],
          r: [0, 0.6, -PI / 2],
          c: OR,
          ch: 's',
          jit: 0
        });
        for (let k = 0; k < 4; k++)
          b.add(K.box(0.6, 0.03, 0.03), { p: [TX, yg - 0.22, TZ], r: [0, (k * PI) / 4, 0], c: ORD, ch: 's', jit: 0 });
        b.group({ p: [TX, yg + 0.05, TZ], r: [0, 0.6, 0] }, b => {
          b.add(K.box(0.36, 0.22, 0.05, 0.8, 1), { p: [0, 0.2, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          b.add(K.box(0.1, 0.22, 0.05), { p: [0.18, 0.38, 0], c: OR, ch: 's', jit: 0 });
          b.add(K.cone(0.06, 0.12, 4), { p: [0.18, 0.55, 0], c: 0xd9503f, ch: 's', jit: 0 });
          plaque(
            b,
            [
              [-0.16, 0.1],
              [-0.32, 0.5],
              [-0.12, 0.3],
              [-0.05, 0.12]
            ],
            0.04,
            { p: [0, 0.12, 0], c: OR, c2: 0xfff2c4, ch: 's', jit: 0 }
          );
          b.add(K.box(0.03, 0.14, 0.03), { p: [0, 0.04, 0], c: OR, ch: 's', jit: 0 });
        });
        haut = Math.max(haut, yg + 0.7);
      }
      cerc(TX, TZ, TR + 0.15);
    }

    // ---- niveau 5 : le jardin. Clôture blanche (grille de fer aux pointes d'or au niveau 6) et son portail ouvert, l'allée de dalles, les massifs,
    // le puits couvert, le potager et son épouvantail, le pommier, le banc sous la fenêtre
    if (L >= 5) {
      const n = 40,
        a0 = GA,
        a1 = 2 * PI - GA,
        pc = dor ? FER : 0xf2efe6,
        pc2 = dor ? OR : 0xffffff,
        pt = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n,
          [x, z] = pt(a, RF);
        b.add(K.box(0.12, 1.05, 0.12, 0.4, 0.4), {
          p: [x, 0.52, z],
          r: [0, a, 0],
          c: pc,
          c2: pc2,
          ch: dor ? 's' : 'm',
          jit: 0.02
        });
        if (i === n) continue;
        const am = a0 + ((a1 - a0) * (i + 0.5)) / n,
          [mx, mz] = pt(am, RF),
          len = (RF * (a1 - a0)) / n;
        b.add(K.box(len, 0.07, 0.05), { p: [mx, 0.72, mz], r: [0, am + PI / 2, 0], c: pc, jit: 0 });
        b.add(K.box(len, 0.07, 0.05), { p: [mx, 0.32, mz], r: [0, am + PI / 2, 0], c: pc, jit: 0 });
        for (const k of [-0.25, 0.25]) {
          const [px, pz] = pt(am + (k * len) / RF, RF);
          b.add(K.box(0.08, 0.92, 0.04, 0.3, 1), {
            p: [px, 0.46, pz],
            r: [0, am, 0],
            c: pc,
            c2: pc2,
            ch: dor ? 's' : 'm',
            jit: 0.02
          });
        }
      }
      for (let i = 0; i <= 96; i++) {
        const a = a0 + ((a1 - a0) * i) / 96,
          [x, z] = pt(a, RF);
        cerc(x, z, 0.28);
      }
      // le portail : deux piliers de pierre (et leurs lanternes d'or au niveau 6), deux battants ouverts vers le jardin
      for (const sd of [1, -1]) {
        const [x, z] = pt(sd * GA, RF);
        bx(b, x - 0.24, x + 0.24, 0, 1.35, z - 0.24, z + 0.24, { c: PIERD, c2: PIERL, jit: 0.04 });
        bx(b, x - 0.3, x + 0.3, 1.35, 1.47, z - 0.3, z + 0.3, { c: PIERL, jit: 0 });
        if (dor) {
          b.add(K.sph(0.2, 8, 6), { p: [x, 1.72, z], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          b.add(K.cone(0.16, 0.22, 6), { p: [x, 2.0, z], c: OR, ch: 's', jit: 0 });
          for (let k = 0; k < 4; k++)
            b.add(K.box(0.03, 0.4, 0.03), {
              p: [x + Math.sin(k * 1.57) * 0.19, 1.7, z + Math.cos(k * 1.57) * 0.19],
              c: OR,
              ch: 's',
              jit: 0
            });
        } else b.add(K.sph(0.16, 8, 5, { t1: PI / 2 }), { p: [x, 1.47, z], c: PIERL, jit: 0 });
        cerc(x, z, 0.38);
        b.group({ p: [x - sd * 0.25, 0, z - 0.1], r: [0, -sd * 1.25, 0] }, b => {
          for (const y of [0.3, 0.85]) bx(b, -sd * 0.05, -sd * 1.1, y, y + 0.07, -0.025, 0.025, { c: pc, jit: 0 });
          for (let k = 0; k < 5; k++)
            b.add(K.box(0.07, 0.95, 0.035, 0.3, 1), {
              p: [-sd * (0.12 + k * 0.22), 0.52, 0],
              c: pc,
              c2: pc2,
              ch: dor ? 's' : 'm',
              jit: 0.02
            });
        });
      }
      // l'allée de dalles du portail aux marches, les massifs fleuris le long de la façade
      for (let i = 0; i < 4; i++)
        b.add(K.cyl(0.42, 0.45, 0.06, 8), {
          p: [i % 2 ? 0.12 : -0.1, 0.03, ZO + 1.65 + i * 0.68],
          c: PIERL,
          c2: 0xc9ced4,
          jit: 0.04
        });
      for (const sd of [1, -1]) {
        bx(b, sd * 1.85, sd * 3.7, 0, 0.12, ZO + 0.05, ZO + 0.65, { c: TERRE, jit: 0.03 });
        massif(b, sd * 1.95, sd * 3.6, ZO + 0.2, ZO + 0.5, 0.12, 6, sd > 0 ? 1 : 4);
      }
      // le puits : margelle de pierre, eau sombre, deux montants, petit toit, treuil, seau
      {
        const x = -5.5,
          z = -3.7;
        b.add(K.cyl(0.72, 0.78, 0.8, 12, { open: true }), { p: [x, 0.4, z], c: PIERD, c2: PIERL, jit: 0.05 });
        b.add(K.cyl(0.56, 0.56, 0.8, 12, { open: true }), { p: [x, 0.4, z], c: PIERD, jit: 0.03 });
        b.add(K.torus(0.65, 0.1, 4, 14), { p: [x, 0.82, z], r: [PI / 2, 0, 0], c: PIERL, jit: 0.03 });
        b.add(K.cyl(0.56, 0.56, 0.02, 12), { p: [x, 0.5, z], c: 0x1d3f5e, ch: 's', jit: 0 });
        for (const sd of [1, -1])
          bx(b, x - 0.06, x + 0.06, 0.8, 2.1, z + sd * 0.62 - 0.06, z + sd * 0.62 + 0.06, { c: BOISD, jit: 0.02 });
        for (const sd of [1, -1])
          b.add(K.box(1.1, 0.06, 0.95), {
            p: [x + sd * 0.38, 2.32, z],
            r: [0, 0, -sd * 0.6],
            c: RC,
            c2: RC2,
            jit: 0.03
          });
        b.add(K.cyl(0.08, 0.08, 1.25, 7), { p: [x, 1.75, z], r: [PI / 2, 0, 0], c: BOIS, jit: 0 });
        b.add(K.box(0.04, 0.35, 0.04), { p: [x, 1.6, z + 0.7], c: FER, jit: 0 });
        b.add(K.cyl(0.003, 0.003, 0.5, 3), { p: [x, 1.45, z], c: PAL.rope, jit: 0 });
        b.add(K.cyl(0.13, 0.1, 0.22, 8), { p: [x, 1.12, z], c: BOIS, c2: BOISL, jit: 0 });
        cerc(x, z, 0.95);
      }
      // le potager : deux carrés surélevés (choux, carottes, potirons), l'épouvantail
      for (const [z0, z1] of [
        [-2.6, -0.8],
        [-0.4, 1.4]
      ]) {
        bx(b, 5.2, 6.8, 0, 0.3, z0, z1, { c: BOISD, c2: BOIS, jit: 0.03 });
        bx(b, 5.28, 6.72, 0.29, 0.33, z0 + 0.08, z1 - 0.08, { c: TERRE, jit: 0.03 });
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < 4; i++) {
            const x = 5.5 + r * 0.5,
              z = z0 + 0.3 + i * ((z1 - z0 - 0.6) / 3),
              k = (r + (z0 < -1 ? 0 : 1)) % 3;
            if (k === 0)
              b.add(K.ico(0.17, 0), { p: [x, 0.42, z], s: [1, 0.75, 1], c: 0x6fbd5d, c2: 0xa8e08a, jit: 0.06 });
            else if (k === 1) {
              b.add(K.cone(0.05, 0.16, 4), { p: [x, 0.36, z], r: [PI, 0, 0], c: 0xff8a2a, jit: 0 });
              b.add(K.cone(0.08, 0.22, 4), { p: [x, 0.5, z], c: 0x5fae4a, jit: 0.05 });
            } else if (i % 2)
              b.add(K.ico(0.2, 0), { p: [x, 0.45, z], s: [1, 0.7, 1], c: 0xe07a22, c2: 0xffa040, jit: 0.04 });
            else b.add(K.oct(0.14), { p: [x, 0.42, z], c: 0x4f9a4c, jit: 0.06 });
          }
        chaine(6.0, z0 + 0.4, 6.0, z1 - 0.4, 0.62);
      }
      {
        const x = 6.2,
          z = -3.55;
        b.add(K.cyl(0.04, 0.04, 1.9, 5), { p: [x, 0.95, z], c: BOISD, jit: 0 });
        bx(b, x - 0.6, x + 0.6, 1.35, 1.42, z - 0.03, z + 0.03, { c: BOISD, jit: 0 });
        b.add(K.box(0.42, 0.6, 0.22, 0.8, 0.9), { p: [x, 1.25, z], c: 0x6a5acd, c2: 0x8e80e0, jit: 0.05 });
        for (const sd of [1, -1])
          b.add(K.box(0.4, 0.14, 0.14), { p: [x + sd * 0.38, 1.38, z], c: 0x6a5acd, jit: 0.05 });
        b.add(K.ico(0.16, 0), { p: [x, 1.72, z], c: 0xe8c890, jit: 0.04 });
        b.add(K.cone(0.3, 0.26, 8), { p: [x, 1.88, z], c: 0xd9b45a, c2: 0xe8cc70, jit: 0.04 });
        cerc(x, z, 0.22);
      }
      // le pommier, derrière, et ses pommes rouges
      {
        const x = 3.4,
          z = -5.3;
        b.add(K.cyl(0.14, 0.2, 2.0, 7), { p: [x, 1.0, z], c: PAL.bark, c2: PAL.barkD, jit: 0.04 });
        b.add(K.ico(1.25, 1), { p: [x, 2.85, z], s: [1, 0.85, 1], c: PAL.leafD, c2: PAL.leafL, jit: 0.06 });
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            r = 0.9 + (i % 3) * 0.15;
          b.add(K.ico(0.1, 0), {
            p: [x + Math.sin(a) * r, 2.5 + (i % 4) * 0.25, z + Math.cos(a) * r],
            c: 0xd9302a,
            jit: 0.04
          });
        }
        cerc(x, z, 0.4);
      }
      // le banc sous la fenêtre de gauche
      bx(b, -4.95, -4.5, 0.42, 0.5, 0.2, 1.6, { c: BOIS, c2: BOISL, jit: 0.03 });
      for (const z of [0.3, 1.5]) bx(b, -4.9, -4.55, 0, 0.42, z - 0.05, z + 0.05, { c: BOISD, jit: 0 });
      bx(b, -5.0, -4.92, 0.5, 0.95, 0.2, 1.6, { c: BOIS, jit: 0.03 });
      chaine(-4.72, 0.3, -4.72, 1.5, 0.38);
    }
    // niveau 6 : deux buis taillés en boule de part et d'autre du perron
    if (dor)
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.28, 0.22, 0.45, 8), { p: [sd * 1.55, 0.22, ZO + 1.0], c: 0xb5553a, c2: 0xd27350, jit: 0.02 });
        b.add(K.ico(0.38, 1), { p: [sd * 1.55, 0.78, ZO + 1.0], c: 0x2f7d45, c2: 0x48a25a, jit: 0.05 });
        cerc(sd * 1.55, ZO + 1.0, 0.36);
      }

    // ==== DEDANS (pièce cachée de loin) ====
    // ---- le plafond de planches et ses trois poutres ; le grand tapis
    bx(d, -W, W, YC - 0.1, YC, ZJ, ZI, { c: PLAND, jit: 0.02 });
    for (const x of [-1.9, 0, 1.9]) bx(d, x - 0.12, x + 0.12, YC - 0.36, YC - 0.1, ZJ, ZI, { c: POUT, jit: 0.03 });
    bx(d, -1.85, 1.85, FY, FY + 0.012, -1.45, 2.25, { c: dor ? 0x1f3d7a : 0x7a1f24, jit: 0 });
    bx(d, -1.65, 1.65, FY, FY + 0.016, -1.25, 2.05, { c: dor ? 0x2f5fa8 : 0xb03a34, jit: 0 });
    bx(d, -1.4, 1.4, FY, FY + 0.02, -1.0, 1.8, { c: dor ? 0x3a6fc0 : 0xc4573e, jit: 0 });
    b.add(K.cyl(0.55, 0.55, 0.024, 12), {
      p: [0, FY + 0.012, 0.4],
      c: dor ? OR : 0xe8c890,
      ch: dor ? 's' : 'm',
      jit: 0
    });

    // ---- la cheminée : foyer de pierre, manteau de bois, âtre, chenets et bûches ; le feu (pièce animée), le portrait de ton héros au-dessus
    {
      const z0 = ZJ,
        z1 = ZJ + 0.62;
      for (const sd of [1, -1]) bx(d, sd * 0.65, sd * 1.1, FY, FY + 1.15, z0, z1, { c: PIERD, c2: PIER, jit: 0.05 });
      bx(d, -1.1, 1.1, FY + 1.0, FY + 1.15, z0, z1, { c: PIER, jit: 0.03 });
      bx(d, -1.0, 1.0, FY + 1.28, YC - 0.1, z0, z1 - 0.06, {
        c: cmb ? CREPID : PIERD,
        c2: cmb ? CREPI : PIER,
        jit: 0.03
      });
      bx(d, -1.3, 1.3, FY + 1.15, FY + 1.3, z0, z1 + 0.14, { c: POUT, c2: BOISD, jit: 0.02 });
      bx(d, -0.65, 0.65, FY, FY + 1.0, z0, z0 + 0.05, { c: 0x2a2420, jit: 0 });
      bx(d, -1.35, 1.35, FY, FY + 0.06, z0, z1 + 0.42, { c: PIER, c2: PIERL, jit: 0.04 });
      for (const sd of [1, -1])
        bx(d, sd * 0.32 - 0.03, sd * 0.32 + 0.03, FY + 0.06, FY + 0.3, z0 + 0.25, z0 + 0.5, { c: FER, jit: 0 });
      for (const k of [-1, 1])
        d.add(K.cyl(0.08, 0.08, 0.75, 6), {
          p: [0, FY + 0.2 + (k > 0 ? 0.1 : 0), z0 + 0.32 + k * 0.06],
          r: [0, k * 0.3, PI / 2],
          c: 0x5a3a20,
          jit: 0.06
        });
      d.add(K.box(0.7, 0.04, 0.3), { p: [0, FY + 0.09, z0 + 0.32], c: 0xff7a2e, ch: 'g', jit: 0 });
      for (let i = 0; i < 5; i++)
        fe.add(K.cone(0.11 - (i % 2) * 0.03, 0.45 - (i % 2) * 0.12, 5), {
          p: [-0.24 + i * 0.12, FY + 0.45 - (i % 2) * 0.05, z0 + 0.32 + Math.sin(i * 2) * 0.04],
          c: i % 2 ? 0xff9d3c : 0xff6a2a,
          c2: 0xffe08a,
          ch: 'g',
          jit: 0
        });
      // sur le manteau : deux bougeoirs (d'or au niveau 6), une horloge, des pots
      for (const sd of [1, -1]) {
        d.add(K.cyl(0.05, 0.07, 0.16, 6), { p: [sd * 0.95, FY + 1.38, z0 + 0.4], c: dor ? OR : LAI, ch: 's', jit: 0 });
        d.add(K.cyl(0.03, 0.03, 0.18, 5), { p: [sd * 0.95, FY + 1.55, z0 + 0.4], c: CREME, jit: 0 });
        d.add(K.oct(0.035), { p: [sd * 0.95, FY + 1.68, z0 + 0.4], s: [1, 1.6, 1], c: 0xffd27a, ch: 'g', jit: 0 });
      }
      d.add(K.box(0.24, 0.3, 0.12), { p: [0.6, FY + 1.45, z0 + 0.42], c: BOISD, c2: BOIS, jit: 0 });
      d.add(K.cyl(0.08, 0.08, 0.02, 10), { p: [0.6, FY + 1.48, z0 + 0.49], r: [PI / 2, 0, 0], c: CREME, jit: 0 });
      d.add(K.cyl(0.07, 0.05, 0.18, 7), { p: [-0.6, FY + 1.39, z0 + 0.4], c: 0x4f78b0, c2: 0x7aa0d0, ch: 's', jit: 0 });
      // le cadre du portrait (or au niveau 6)
      const fc = dor ? OR : BOISD,
        fch = dor ? 's' : 'm',
        t0 = TOILES[0],
        zz = t0[2] - 0.02;
      for (const sd of [1, -1]) {
        bx(
          d,
          sd * (t0[4] / 2) - 0.06,
          sd * (t0[4] / 2) + 0.06,
          t0[1] - t0[5] / 2 - 0.06,
          t0[1] + t0[5] / 2 + 0.06,
          zz - 0.02,
          zz + 0.05,
          { c: fc, ch: fch, jit: 0 }
        );
        bx(
          d,
          -t0[4] / 2 - 0.06,
          t0[4] / 2 + 0.06,
          t0[1] + sd * (t0[5] / 2 + 0.03) - 0.03,
          t0[1] + sd * (t0[5] / 2 + 0.03) + 0.03,
          zz - 0.02,
          zz + 0.05,
          { c: fc, ch: fch, jit: 0 }
        );
      }
      chaine(-1.0, ZJ + 0.45, 1.0, ZJ + 0.45, 0.42);
    }
    // ---- le coin du feu : le fauteuil, le panier de bûches, le chat endormi sur le tapis
    d.group({ p: [1.55, FY, -1.45], r: [0, -2.25, 0] }, d => {
      bx(d, -0.42, 0.42, 0.1, 0.45, -0.38, 0.38, { c: 0x7a1f24, c2: ROUGE, jit: 0.03 });
      bx(d, -0.36, 0.36, 0.45, 0.55, -0.3, 0.34, { c: ROUGEL, jit: 0.03 });
      bx(d, -0.42, 0.42, 0.45, 1.25, -0.42, -0.24, { c: 0x7a1f24, c2: ROUGE, jit: 0.03 });
      for (const sd of [1, -1])
        bx(d, sd * 0.42 - 0.1, sd * 0.42 + 0.06 * sd, 0.45, 0.72, -0.38, 0.38, { c: 0x7a1f24, c2: ROUGE, jit: 0.03 });
      for (const [x, z] of [
        [-0.35, -0.32],
        [0.35, -0.32],
        [-0.35, 0.32],
        [0.35, 0.32]
      ])
        bx(d, x - 0.04, x + 0.04, 0, 0.1, z - 0.04, z + 0.04, { c: BOISD, jit: 0 });
      bx(d, -0.3, 0.3, 0.56, 0.64, -0.1, 0.3, { c: 0xe8c890, jit: 0.02 });
    });
    cerc(1.55, -1.45, 0.55);
    d.add(K.cyl(0.24, 0.2, 0.3, 8), { p: [1.45, FY + 0.15, -2.85], c: 0xb58652, c2: 0xd9a86a, jit: 0.05 });
    for (let i = 0; i < 3; i++)
      d.add(K.cyl(0.06, 0.06, 0.4, 6), {
        p: [1.4 + i * 0.07, FY + 0.34, -2.85 + (i - 1) * 0.08],
        r: [0.4, 0, PI / 2 - 0.2],
        c: 0x9a6b3c,
        jit: 0.06
      });
    cerc(1.45, -2.85, 0.3);
    {
      const x = -0.55,
        z = -2.05,
        c = 0xe0903a,
        c2 = 0xf4b86a;
      d.add(K.cyl(0.32, 0.32, 0.03, 10), { p: [x, FY + 0.015, z], c: 0x6a4fb3, jit: 0 });
      d.add(K.sph(0.2, 8, 5), { p: [x, FY + 0.13, z], s: [1.25, 0.6, 0.95], c, c2, jit: 0.03 });
      d.add(K.ico(0.1, 1), { p: [x + 0.2, FY + 0.15, z + 0.08], c, c2, jit: 0.02 });
      for (const k of [-1, 1])
        d.add(K.cone(0.035, 0.08, 4), { p: [x + 0.22 + k * 0.05, FY + 0.26, z + 0.06], c, jit: 0 });
      d.add(
        K.tube(
          [
            [x - 0.2, FY + 0.06, z - 0.08],
            [x - 0.05, FY + 0.06, z - 0.2],
            [x + 0.15, FY + 0.06, z - 0.15]
          ],
          0.04,
          5
        ),
        { c, jit: 0 }
      );
      cerc(x, z, 0.3);
    }
    // ---- le lit (pièce « lit ») : cadre, matelas, édredon en patchwork, oreillers ; la table de chevet et sa bougie ; les six portraits au-dessus
    {
      const x0 = -W,
        x1 = -2.4,
        z0 = ZJ,
        z1 = -1.1,
        q = [0xc0453a, CREME, 0x4f78b0, 0xe8c890, 0x5fae4a, 0xc0453a, 0x4f78b0, CREME];
      bx(d, x0, x1, FY + 0.15, FY + 0.32, z0 + 0.05, z1, { c: BOISD, c2: BOIS, jit: 0.02 });
      bx(d, x0 + 0.05, x1 - 0.05, FY + 0.32, FY + 0.5, z0 + 0.1, z1 - 0.05, { c: 0xf4f1e8, jit: 0 });
      for (let i = 0; i < 8; i++) {
        const cx = i % 2,
          cz = Math.floor(i / 2);
        bx(
          d,
          x0 + 0.02 + cx * 0.69,
          x0 + 0.71 + cx * 0.69,
          FY + 0.5,
          FY + 0.58,
          z0 + 0.66 + cz * 0.33,
          z0 + 0.99 + cz * 0.33,
          { c: q[i], jit: 0.02 }
        );
      }
      bx(d, x0 + 0.1, x1 - 0.1, FY + 0.5, FY + 0.6, z0 + 0.62, z0 + 0.72, { c: 0xf4f1e8, jit: 0 });
      for (const k of [0, 1])
        d.add(K.box(0.6, 0.16, 0.38, 0.85, 0.8), {
          p: [x0 + 0.38 + k * 0.66, FY + 0.6, z0 + 0.32],
          c: 0xffffff,
          c2: 0xf3e6c8,
          jit: 0
        });
      bx(d, x0, x1, FY, FY + 1.25, z0, z0 + 0.08, { c: BOISD, c2: BOIS, jit: 0.02 });
      bx(d, x0 - 0.02, x1 + 0.04, FY + 1.22, FY + 1.3, z0 - 0.02, z0 + 0.12, {
        c: dor ? OR : POUT,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      bx(d, x0, x1, FY, FY + 0.75, z1 - 0.08, z1, { c: BOISD, c2: BOIS, jit: 0.02 });
      for (const x of [x0 + 0.05, x1 - 0.05])
        bx(d, x - 0.05, x + 0.05, FY, FY + 0.85, z1 - 0.1, z1 + 0.02, { c: POUT, jit: 0 });
      cerc(-3.1, -2.75, 0.75);
      cerc(-3.1, -2.05, 0.75);
      cerc(-3.1, -1.4, 0.72);
      bx(d, -2.25, -1.75, FY, FY + 0.6, ZJ + 0.05, ZJ + 0.55, { c: BOISD, c2: BOIS, jit: 0.02 });
      bx(d, -2.28, -1.72, FY + 0.6, FY + 0.65, ZJ + 0.02, ZJ + 0.58, { c: BOISL, jit: 0 });
      d.add(K.cyl(0.06, 0.08, 0.06, 7), { p: [-2.0, FY + 0.68, ZJ + 0.3], c: dor ? OR : LAI, ch: 's', jit: 0 });
      d.add(K.cyl(0.035, 0.035, 0.16, 5), { p: [-2.0, FY + 0.79, ZJ + 0.3], c: CREME, jit: 0 });
      d.add(K.oct(0.035), { p: [-2.0, FY + 0.92, ZJ + 0.3], s: [1, 1.6, 1], c: 0xffd27a, ch: 'g', jit: 0 });
      d.add(K.box(0.2, 0.05, 0.28), { p: [-1.9, FY + 0.68, ZJ + 0.4], r: [0, 0.3, 0], c: 0x4f78b0, jit: 0 });
      cerc(-2.0, ZJ + 0.3, 0.38);
      // les cadres des six portraits (or au niveau 6)
      for (const t of TOILES.slice(1))
        for (const sd of [1, -1]) {
          bx(
            d,
            -W,
            -W + 0.05,
            t[1] - t[5] / 2 - 0.05,
            t[1] + t[5] / 2 + 0.05,
            t[2] + sd * (t[4] / 2) - 0.04,
            t[2] + sd * (t[4] / 2) + 0.04,
            { c: dor ? OR : POUT, ch: dor ? 's' : 'm', jit: 0 }
          );
          bx(
            d,
            -W,
            -W + 0.05,
            t[1] + sd * (t[5] / 2 + 0.02) - 0.03,
            t[1] + sd * (t[5] / 2 + 0.02) + 0.03,
            t[2] - t[4] / 2 - 0.04,
            t[2] + t[4] / 2 + 0.04,
            { c: dor ? OR : POUT, ch: dor ? 's' : 'm', jit: 0 }
          );
        }
    }
    // ---- le coffre (pièce « or ») : bois cerclé de fer, couvercle ouvert, l'or qui monte avec le niveau de la Maison
    {
      const x = -3.35,
        z = -0.5,
        h = 0.5;
      bx(d, x - 0.32, x + 0.32, FY, FY + h, z - 0.48, z + 0.48, { c: BOISD, c2: BOIS, jit: 0.03 });
      for (const k of [-0.3, 0.3])
        bx(d, x - 0.34, x + 0.34, FY, FY + h + 0.01, z + k - 0.04, z + k + 0.04, {
          c: dor ? OR : FER,
          ch: 's',
          jit: 0
        });
      d.group({ p: [x - 0.32, FY + h, z], r: [0, 0, 1.25] }, d => {
        bx(d, 0, 0.64, 0, 0.14, -0.48, 0.48, { c: BOISD, c2: BOIS, jit: 0.03 });
        for (const k of [-0.3, 0.3])
          bx(d, -0.01, 0.65, -0.01, 0.15, k - 0.04, k + 0.04, { c: dor ? OR : FER, ch: 's', jit: 0 });
      });
      bx(d, x + 0.28, x + 0.35, FY + h - 0.18, FY + h - 0.04, z - 0.07, z + 0.07, {
        c: dor ? OR : LAI,
        ch: 's',
        jit: 0
      });
      const n = 4 + L * 3;
      for (let i = 0; i < n; i++) {
        const a = i * 2.39,
          r = 0.05 + (i / n) * 0.24,
          y = FY + h - 0.02 + (1 - i / n) * (0.04 + L * 0.025);
        d.add(K.cyl(0.05, 0.05, 0.015, 7), {
          p: [x + Math.sin(a) * r * 0.9, y, z + Math.cos(a) * r * 1.6],
          r: [0.3 * Math.sin(i), 0, 0.3 * Math.cos(i)],
          c: OR,
          ch: 's',
          jit: 0
        });
      }
      if (L >= 3)
        d.add(K.ico(0.12, 0), {
          p: [x, FY + h + 0.04 + L * 0.02, z],
          s: [1.4, 0.6, 2.2],
          c: ORD,
          c2: OR,
          ch: 's',
          jit: 0
        });
      if (L >= 5)
        ['feu', 'eau', 'bois'].forEach((e, i) =>
          d.add(K.oct(0.05), {
            p: [x - 0.1 + i * 0.1, FY + h + 0.09 + L * 0.02, z - 0.15 + i * 0.15],
            c: K.EL[e].main,
            ch: 'g',
            jit: 0
          })
        );
      cerc(x, z, 0.62);
    }
    // ---- l'étagère du coin : livres, pots, une plante
    {
      const x0 = -W,
        x1 = -3.4,
        z0 = 1.85,
        z1 = 3.05,
        BK = [0x9a2f2a, 0x2f5f8f, 0x3f7d3a, 0xc9952a, 0x6a4fb3, 0x7a4a26];
      for (const z of [z0, z1]) bx(d, x0, x1, FY, FY + 2.2, z - 0.04, z + 0.04, { c: BOISD, jit: 0.02 });
      for (let s = 0; s < 4; s++) {
        const y = FY + 0.1 + s * 0.6;
        bx(d, x0, x1, y - 0.03, y, z0, z1, { c: BOIS, jit: 0.02 });
        if (s === 3) continue;
        let z = z0 + 0.06,
          k = s;
        while (z < z1 - 0.2) {
          const w = 0.08 + ((k * 7) % 4) * 0.025,
            hh = 0.34 + ((k * 5) % 3) * 0.05;
          bx(d, x0 + 0.04, x1 - 0.03, y, y + hh, z, z + w * 2, { c: BK[k % 6], jit: 0.04 });
          z += w * 2 + 0.01;
          k++;
          if (k % 4 === 0) z += 0.12;
        }
      }
      d.add(K.cyl(0.1, 0.08, 0.22, 7), { p: [-3.6, FY + 2.0, 2.2], c: 0xb5553a, jit: 0.02 });
      d.add(K.ico(0.2, 0), { p: [-3.6, FY + 2.25, 2.2], c: PAL.leafD, c2: PAL.leafL, jit: 0.05 });
      d.add(
        K.lathe(
          [
            [0, 0],
            [0.1, 0.02],
            [0.12, 0.14],
            [0.06, 0.24],
            [0.07, 0.28],
            [0, 0.28]
          ],
          8
        ),
        { p: [-3.6, FY + 1.9, 2.75], c: 0x4f78b0, c2: 0x8fd6ff, ch: 's', jit: 0 }
      );
      chaine(-3.6, 2.0, -3.6, 2.9, 0.42);
    }
    // ---- la table ronde (pièce « flat » : la maquette de l'île posée dessus, sur son rocher), deux chaises, le lustre au-dessus
    {
      const x = 0,
        z = 0.7;
      d.add(K.cyl(0.65, 0.65, 0.06, 14), { p: [x, FY + 0.76, z], c: BOIS, c2: BOISL, jit: 0.02 });
      d.add(K.cyl(0.08, 0.1, 0.72, 7), { p: [x, FY + 0.38, z], c: BOISD, jit: 0 });
      for (let k = 0; k < 4; k++)
        d.add(K.box(0.7, 0.06, 0.1), { p: [x, FY + 0.03, z], r: [0, (k * PI) / 4 + PI / 8, 0], c: BOISD, jit: 0 });
      d.add(
        K.lathe(
          [
            [0.0, -0.22],
            [0.12, -0.18],
            [0.3, -0.1],
            [0.42, -0.03],
            [0.46, 0.0]
          ],
          12
        ),
        { p: [x, FY + 0.99, z], c: 0x55516f, c2: 0x8f8aa3, jit: 0.06 }
      );
      d.add(K.cyl(0.46, 0.46, 0.02, 14), { p: [x, FY + 0.985, z], c: HERBE, c2: HERBEL, jit: 0 });
      for (let i = 0; i < 4; i++)
        d.add(K.oct(0.035), {
          p: [x + Math.sin(i * 1.6) * 0.32, FY + 0.82, z + Math.cos(i * 1.6) * 0.32],
          s: [1, 1.8, 1],
          c: 0x8fd6ff,
          ch: 'g',
          jit: 0
        });
      for (let i = 0; i < 3; i++)
        for (let k = 0; k < 3; k++) {
          const a = i * 2.1 + 0.5 + k * 0.12;
          d.add(K.ico(0.045 + (k % 2) * 0.02, 0), {
            p: [x + Math.sin(a) * 0.56, FY + 1.05 + (k % 2) * 0.02, z + Math.cos(a) * 0.56],
            s: [1.5, 0.7, 1.2],
            c: 0xffffff,
            jit: 0.03
          });
        }
      cerc(x, z, 0.78);
      for (const sd of [1, -1]) {
        d.group({ p: [sd * 1.02, FY, z - 0.1], r: [0, -sd * (PI / 2) + sd * 0.25, 0] }, d => {
          bx(d, -0.22, 0.22, 0.42, 0.48, -0.22, 0.22, { c: BOIS, jit: 0.02 });
          for (const [px, pz] of [
            [-0.18, -0.18],
            [0.18, -0.18],
            [-0.18, 0.18],
            [0.18, 0.18]
          ])
            bx(d, px - 0.03, px + 0.03, 0, 0.42, pz - 0.03, pz + 0.03, { c: BOISD, jit: 0 });
          bx(d, -0.22, 0.22, 0.48, 1.0, -0.22, -0.18, { c: BOISD, c2: BOIS, jit: 0.02 });
          bx(d, -0.18, 0.18, 0.49, 0.53, -0.18, 0.2, { c: dor ? 0x2f5fa8 : 0xc0453a, jit: 0 });
        });
        cerc(sd * 1.02, z - 0.1, 0.33);
      }
      // le lustre : une roue de bois (de laiton et ses pendeloques de cristal au niveau 6), six bougies
      const yl = YC - 1.05;
      for (let k = 0; k < 3; k++)
        d.add(K.box(0.02, 0.7, 0.02), {
          p: [Math.sin(k * 2.1) * 0.2, yl + 0.45, z + Math.cos(k * 2.1) * 0.2],
          r: [Math.cos(k * 2.1) * 0.35, 0, -Math.sin(k * 2.1) * 0.35],
          c: FER,
          jit: 0
        });
      d.add(K.torus(0.5, 0.05, 4, 16), {
        p: [0, yl, z],
        r: [PI / 2, 0, 0],
        c: dor ? OR : BOISD,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      for (let k = 0; k < 6; k++) {
        const a = (k * PI) / 3,
          px = Math.sin(a) * 0.5,
          pz = z + Math.cos(a) * 0.5;
        d.add(K.cyl(0.03, 0.03, 0.14, 5), { p: [px, yl + 0.1, pz], c: CREME, jit: 0 });
        d.add(K.oct(0.035), { p: [px, yl + 0.22, pz], s: [1, 1.6, 1], c: 0xffd27a, ch: 'g', jit: 0 });
        if (dor)
          d.add(K.oct(0.04), {
            p: [Math.sin(a + 0.5) * 0.45, yl - 0.14, z + Math.cos(a + 0.5) * 0.45],
            s: [1, 2, 1],
            c: 0xcfeeff,
            ch: 's',
            jit: 0
          });
      }
    }
    // ---- l'établi (pièce « dev ») : plateau, pieds, étau, plans roulés, outils au mur ; la lampe qui s'allume en mode dev
    {
      const x0 = 3.2,
        x1 = W,
        z0 = -3.0,
        z1 = -1.4;
      bx(d, x0, x1, FY + 0.86, FY + 0.94, z0, z1, { c: BOISL, c2: 0xd9a86a, jit: 0.02 });
      for (const [px, pz] of [
        [x0 + 0.06, z0 + 0.06],
        [x0 + 0.06, z1 - 0.06],
        [x1 - 0.06, z0 + 0.06],
        [x1 - 0.06, z1 - 0.06]
      ])
        bx(d, px - 0.05, px + 0.05, FY, FY + 0.86, pz - 0.05, pz + 0.05, { c: BOISD, jit: 0 });
      bx(d, x0 + 0.05, x1 - 0.05, FY + 0.25, FY + 0.3, z0 + 0.05, z1 - 0.05, { c: BOIS, jit: 0.02 });
      for (let i = 0; i < 3; i++)
        bx(d, x0 + 0.1 + i * 0.15, x0 + 0.22 + i * 0.15, FY + 0.3, FY + 0.5, z0 + 0.2, z0 + 0.6, {
          c: BOISD,
          jit: 0.05
        });
      bx(d, x0 - 0.02, x0 + 0.14, FY + 0.94, FY + 1.06, z1 - 0.3, z1 - 0.1, { c: FER, ch: 's', jit: 0 });
      d.add(K.cyl(0.015, 0.015, 0.3, 4), {
        p: [x0 - 0.05, FY + 1.0, z1 - 0.2],
        r: [0, 0, PI / 2],
        c: PAL.steel,
        ch: 's',
        jit: 0
      });
      for (let i = 0; i < 3; i++)
        d.add(K.cyl(0.05, 0.05, 0.6, 7), {
          p: [x0 + 0.25 + i * 0.1, FY + 0.99, -2.6 + i * 0.05],
          r: [PI / 2, 0.1 * i, 0],
          c: i === 1 ? 0x8fb8e0 : 0xf3e6c8,
          jit: 0
        });
      d.add(K.box(0.42, 0.01, 0.55), { p: [x0 + 0.3, FY + 0.95, -1.95], r: [0, 0.15, 0], c: 0x3a6fc0, jit: 0 });
      d.add(K.box(0.04, 0.012, 0.3), { p: [x0 + 0.3, FY + 0.96, -1.95], r: [0, 0.6, 0], c: 0xffffff, jit: 0 });
      d.group({ p: [x0 + 0.3, FY + 0.94, -2.35], r: [0, 0.4, 0] }, d => {
        d.add(K.box(0.2, 0.14, 0.16), { p: [0, 0.07, 0], c: CREPI, jit: 0 });
        d.add(K.box(0.24, 0.1, 0.2, 1, 0), { p: [0, 0.19, 0], r: [0, PI / 2, 0], c: TUIL, jit: 0 });
      });
      d.add(K.box(0.06, 0.04, 0.3), { p: [x0 + 0.15, FY + 0.96, -2.0], r: [0, 0.5, 0], c: BOISD, jit: 0 });
      d.add(K.box(0.08, 0.08, 0.1), { p: [x0 + 0.2, FY + 0.98, -1.87], c: FER, ch: 's', jit: 0 });
      // le panneau à outils, au mur : scie, marteau, équerre, compas, tenailles
      bx(d, W - 0.04, W, FY + 1.25, FY + 2.35, z0 + 0.05, z1 - 0.05, { c: BOISD, c2: BOIS, jit: 0.02 });
      const tz = (z0 + z1) / 2;
      d.add(K.box(0.02, 0.22, 0.55), {
        p: [W - 0.07, FY + 1.98, tz - 0.42],
        r: [0.08, 0, 0],
        c: 0x7d8790,
        c2: 0x9aa4ad,
        jit: 0
      });
      d.add(K.box(0.04, 0.12, 0.18), { p: [W - 0.07, FY + 1.95, tz - 0.05], c: BOIS, jit: 0 });
      d.add(K.box(0.03, 0.45, 0.04), { p: [W - 0.07, FY + 1.7, tz + 0.25], c: BOISL, jit: 0 });
      d.add(K.box(0.05, 0.08, 0.2), { p: [W - 0.07, FY + 1.95, tz + 0.25], c: FER, ch: 's', jit: 0 });
      d.add(K.box(0.02, 0.4, 0.04), { p: [W - 0.07, FY + 1.6, tz + 0.55], c: LAI, ch: 's', jit: 0 });
      d.add(K.box(0.02, 0.04, 0.3), { p: [W - 0.07, FY + 1.42, tz + 0.42], c: LAI, ch: 's', jit: 0 });
      for (const k of [-1, 1])
        d.add(K.box(0.02, 0.35, 0.03), {
          p: [W - 0.07, FY + 1.75, tz - 0.6 + k * 0.05],
          r: [k * 0.2, 0, 0],
          c: PAL.steel,
          ch: 's',
          jit: 0
        });
      // la lampe à huile de l'établi (son halo s'allume en mode dev)
      d.add(K.cyl(0.08, 0.1, 0.08, 8), { p: [3.45, FY + 0.98, -1.65], c: LAI, ch: 's', jit: 0 });
      d.add(
        K.lathe(
          [
            [0.0, 0],
            [0.07, 0.02],
            [0.09, 0.12],
            [0.05, 0.24],
            [0.06, 0.28],
            [0, 0.28]
          ],
          8
        ),
        { p: [3.45, FY + 1.02, -1.65], c: 0xfff0c8, ch: 'g', jit: 0 }
      );
      chaine(3.5, -2.8, 3.5, -1.6, 0.5);
    }
    // ---- le phonographe (pièce « snd ») : meuble, socle, plateau (le disque tourne quand le son est activé), bras, grand pavillon de laiton
    {
      const x = 3.4,
        z = 1.5;
      bx(d, x - 0.32, x + 0.32, FY, FY + 0.8, z - 0.35, z + 0.35, { c: BOISD, c2: BOIS, jit: 0.02 });
      for (const k of [-0.17, 0.17])
        bx(d, x - 0.34, x - 0.32, FY + 0.12, FY + 0.68, z + k - 0.14, z + k + 0.14, { c: BOIS, jit: 0 });
      bx(d, x - 0.25, x + 0.25, FY + 0.8, FY + 0.95, z - 0.25, z + 0.25, { c: 0x6e4a26, c2: BOIS, jit: 0.02 });
      d.add(K.cyl(0.2, 0.2, 0.02, 14), { p: [x, FY + 0.96, z], c: 0x2a2420, jit: 0 });
      di.add(K.cyl(0.18, 0.18, 0.015, 14), { p: [x, FY + 0.975, z], c: 0x1c1a1e, ch: 's', jit: 0 });
      di.add(K.cyl(0.06, 0.06, 0.018, 10), { p: [x, FY + 0.976, z], c: 0xc0453a, jit: 0 });
      di.add(K.box(0.04, 0.02, 0.1), { p: [x, FY + 0.987, z + 0.03], c: 0xffcf5a, jit: 0 });
      d.add(K.box(0.03, 0.03, 0.26), { p: [x + 0.12, FY + 1.02, z - 0.05], r: [0, 0.5, 0], c: LAI, ch: 's', jit: 0 });
      d.add(K.cyl(0.02, 0.02, 0.32, 5), {
        p: [x + 0.17, FY + 1.08, z - 0.18],
        r: [0.4, 0, -0.3],
        c: LAI,
        ch: 's',
        jit: 0
      });
      // le pavillon : dehors et dedans (deux tours, l'un tourné vers l'intérieur), tourné vers la pièce
      d.group({ p: [x + 0.14, FY + 1.02, z - 0.14], r: [0, 0, 1.05] }, d => {
        const H = [
          [0.03, 0],
          [0.04, 0.15],
          [0.07, 0.3],
          [0.14, 0.44],
          [0.25, 0.53],
          [0.36, 0.57]
        ];
        d.add(K.lathe(H, 12), { c: dor ? ORD : LAI, c2: dor ? OR : LAIL, ch: 's', jit: 0 });
        d.add(K.lathe(H.map(q => [q[0] * 0.94, q[1] + 0.005]).reverse(), 12), {
          c: 0x6e4a26,
          c2: dor ? ORD : LAI,
          ch: 's',
          jit: 0
        });
      });
      cerc(x, z, 0.55);
      // le portemanteau près de la porte : la cape et le chapeau
      bx(d, 3.42, 3.48, FY, FY + 1.85, 2.82, 2.88, { c: BOISD, jit: 0 });
      d.add(K.cyl(0.2, 0.24, 0.04, 8), { p: [3.45, FY + 0.02, 2.85], c: BOISD, jit: 0 });
      d.add(K.box(0.36, 0.9, 0.12, 0.6, 0.8), { p: [3.45, FY + 1.3, 2.75], c: 0x3b5a8a, c2: 0x4f78b0, jit: 0.03 });
      d.add(K.cyl(0.13, 0.2, 0.16, 8), { p: [3.45, FY + 1.95, 2.85], c: 0x5e3f22, jit: 0 });
      d.add(K.cyl(0.26, 0.26, 0.02, 10), { p: [3.45, FY + 1.87, 2.85], c: 0x5e3f22, jit: 0 });
      cerc(3.45, 2.85, 0.3);
    }
    // ---- les appliques de part et d'autre de la cheminée (niveau 2), une plante en pot près de la porte
    if (cmb)
      for (const sd of [1, -1]) {
        d.add(K.box(0.08, 0.2, 0.06), { p: [sd * 1.6, FY + 2.0, ZJ + 0.03], c: dor ? OR : LAI, ch: 's', jit: 0 });
        d.add(K.oct(0.05), { p: [sd * 1.6, FY + 2.17, ZJ + 0.1], s: [1, 1.6, 1], c: 0xffd27a, ch: 'g', jit: 0 });
        d.add(K.cyl(0.08, 0.05, 0.12, 8), { p: [sd * 1.6, FY + 2.1, ZJ + 0.1], c: 0xfff0c8, ch: 'g', jit: 0 });
      }
    if (cmb) {
      d.add(K.cyl(0.16, 0.12, 0.32, 8), { p: [-2.0, FY + 0.16, 2.85], c: 0xb5553a, c2: 0xd27350, jit: 0.02 });
      for (let k = 0; k < 3; k++)
        d.add(K.ico(0.22, 0), {
          p: [-2.0 + Math.sin(k * 2.1) * 0.12, FY + 0.45 + k * 0.17, 2.85 + Math.cos(k * 2.1) * 0.12],
          c: PAL.leafD,
          c2: PAL.leafL,
          jit: 0.06
        });
      cerc(-2.0, 2.85, 0.3);
      // le bouquet sur la table, au bord
      d.add(K.cyl(0.05, 0.04, 0.16, 7), { p: [0.42, FY + 0.87, 0.95], c: 0x8fd6ff, ch: 's', jit: 0 });
      for (let i = 0; i < 4; i++)
        d.add(K.oct(0.04), {
          p: [0.42 + Math.sin(i * 1.6) * 0.05, FY + 1.0, 0.95 + Math.cos(i * 1.6) * 0.05],
          c: FLEURS[i],
          jit: 0
        });
    }

    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' },
      {
        name: 'feu',
        b: fe,
        parent: 'body',
        pivot: [0, FY + 0.25, ZJ + 0.32],
        anim: [{ k: 'scl', axis: 'y', amp: 0.14, sp: 10 }]
      },
      {
        name: 'fumee',
        b: fu,
        parent: 'body',
        pivot: [0, YT + 0.35, zc],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 0.4 },
          { k: 'scl', axis: 'y', amp: 0.1, sp: 0.8 }
        ]
      },
      { name: 'disque', b: di, parent: 'body', pivot: [3.4, FY + 0.975, 1.5] }
    ];
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      chez: CHEZ,
      col,
      marche: [
        [-WO, WO, ZBO, ZO, FY, FY],
        [-1.5, 1.5, ZO, ZO + 0.7, FY, FY],
        [-1.2, 1.2, ZO + 0.7, ZO + 1.2, FY, 0.02]
      ],
      porte: [0, 7.4],
      lab: [0, haut + 1.4, 0.5],
      lamp,
      feu: [0, FY + 0.5, ZJ + 0.45],
      devl: [3.45, FY + 1.2, -1.65],
      mq: [0, FY + 1.0, 0.7, 0.44],
      toiles: TOILES,
      rad: 8.2
    };
  };
  MODELS['vil.maison'] = maison;
}
