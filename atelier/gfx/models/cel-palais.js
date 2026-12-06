// LE PALAIS DU CREW (MODELS['cel.palais'], et le bâtiment `maison` du village : MODELS['vil.maison']) — la Maison devient le palais général du crew céleste.
// D'après la maquette validée du master créa (6/12/2026 ; ses choix : « Un palais immense général !!! Chacun son appart (immense appart), qui évolue avec les évolutions »),
// rendue praticable par le master prod 1 (agent « palais ») : on entre dans le grand hall, on monte à pied par l'escalier de la tour ronde, on entre dans chaque appart.
// ctx.lvl : l'évolution de l'île (1 à 6 ; g = 1 + 0,2 × (niveau − 1)) · ctx.n : le nombre d'étages (1 à 6 : un par membre, le chef tout en haut)
// ctx.cols : la couleur de chaque étage, du bas vers le haut (sinon celles de la maquette).
// Le rez-de-chaussée est le grand hall commun (portique, cour d'honneur, ailes à terrasse) : la grande cheminée, la table du crew, l'établi.
// Chaque étage est un appart : hautes fenêtres ambrées, balcon sur toute la façade, porte-fenêtre ouverte, bannière à la couleur du membre, son nom au-dessus de la porte-fenêtre
// et au-dessus de sa porte sur le palier (le jeu peint les noms ; le modèle donne leurs places : `noms`). Ses pièces suivent l'évolution, de gauche à droite :
// 1 la grande pièce · 2 + la chambre · 3 + le salon des trophées · 4 + le bassin · 5 + le jardin d'hiver (chambre, bassin, grande pièce, salon des trophées, jardin d'hiver).
// La tour ronde au fond : un escalier tournant, un tour par étage, un palier devant chaque porte. Son sol est fait de secteurs de couronne dans `marche` : [x, z, r0, r1, y, a0, da, dy]
// (l'angle a = atan2(x − cx, z − cz), de +z vers +x ; la hauteur monte de dy entre a0 et a0 + da).
// Ce que le jeu lit : chez (dans chaque appart le lit, le coffre, la maquette, le phonographe, les portraits ; l'établi du hall : et = l'étage, −1 le hall ; sol = la hauteur du plancher),
// toiles (7 par appart : [x, y, z, ry, l, h, case de la toile]), mqs et feux (la maquette et le foyer de chaque appart), noms, palais (les étages, les pièces, la tour), col, marche, porte, lab, rad.
// Parts : body (dehors, murs, planchers), dedans (le hall), esc (l'escalier), app0…app5 (l'intérieur de chaque appart : le jeu ne dessine que l'étage où l'on est), feu, disque, fumée, girouette, cristal, anneau.
{
  const PALC = [0xffcf5a, 0x4aa8ff, 0x5ccf6a, 0xff7aa8, 0xb07cff, 0xff8a3a];
  // un mur plein le long de x (centré en z = zc, épaisseur e), de x0 à x1, du sol y0 sur H ; baies : [xa, xb, h] (ouvertes du sol jusqu'à h)
  const murX = (b, x0, x1, zc, y0, H, e, baies, c, c2) => {
    let x = x0;
    for (const [xa, xb, h] of (baies || []).slice().sort((p, q) => p[0] - q[0])) {
      if (xa > x + 0.01) b.add(K.box(xa - x, H, e), { p: [(x + xa) / 2, y0 + H / 2, zc], c, c2, jit: 0.02 });
      if (h < H - 0.01)
        b.add(K.box(xb - xa, H - h, e), { p: [(xa + xb) / 2, y0 + h + (H - h) / 2, zc], c, c2, jit: 0.02 });
      x = xb;
    }
    if (x1 > x + 0.01) b.add(K.box(x1 - x, H, e), { p: [(x + x1) / 2, y0 + H / 2, zc], c, c2, jit: 0.02 });
  };
  // le même le long de z (centré en x = xc) ; baies : [za, zb, h]
  const murZ = (b, z0, z1, xc, y0, H, e, baies, c, c2) => {
    let z = z0;
    for (const [za, zb, h] of (baies || []).slice().sort((p, q) => p[0] - q[0])) {
      if (za > z + 0.01) b.add(K.box(e, H, za - z), { p: [xc, y0 + H / 2, (z + za) / 2], c, c2, jit: 0.02 });
      if (h < H - 0.01)
        b.add(K.box(e, H - h, zb - za), { p: [xc, y0 + h + (H - h) / 2, (za + zb) / 2], c, c2, jit: 0.02 });
      z = zb;
    }
    if (z1 > z + 0.01) b.add(K.box(e, H, z1 - z), { p: [xc, y0 + H / 2, (z + z1) / 2], c, c2, jit: 0.02 });
  };
  // les cercles d'un mur droit de (x0, z0) à (x1, z1), rayon r, hauteurs y ([ymin, ymax], ou rien : toutes) ; trous : [ua, ub] (distances depuis le début du mur) laissés libres
  const colMur = (col, x0, z0, x1, z1, r, y, trous) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      ux = (x1 - x0) / (L || 1),
      uz = (z1 - z0) / (L || 1);
    let segs = [[0, L]];
    for (const [a, bb] of trous || []) {
      const A = a - r,
        Bq = bb + r,
        n = [];
      for (const [s, e] of segs) {
        if (Bq <= s || A >= e) {
          n.push([s, e]);
          continue;
        }
        if (A > s) n.push([s, A]);
        if (Bq < e) n.push([Bq, e]);
      }
      segs = n;
    }
    for (const [s, e] of segs) {
      const n = Math.max(1, Math.ceil((e - s) / (r * 1.5)));
      for (let i = 0; i <= n; i++) {
        const t = s + ((e - s) * i) / n,
          x = x0 + ux * t,
          z = z0 + uz * t;
        col.push(y ? [x, z, r, y[0], y[1]] : [x, z, r]);
      }
    }
  };
  // le polygone d'un secteur de couronne (de a0 à a1, de r0 à r1) autour de (cx, cz), dans le plan (x, z)
  const secPoly = (cx, cz, r0, r1, a0, a1, n) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      o.push([cx + Math.sin(a) * r1, cz + Math.cos(a) * r1]);
    }
    for (let i = n; i >= 0; i--) {
      const a = a0 + ((a1 - a0) * i) / n;
      o.push([cx + Math.sin(a) * r0, cz + Math.cos(a) * r0]);
    }
    return o;
  };
  // les pièces d'un appart selon l'évolution L, de gauche (−x) à droite, dans [−XI, XI] ; la grande pièce contient toujours le passage du milieu (|x| < 1,6)
  const PIECES = { gp: 'Grande pièce', ch: 'Chambre', tr: 'Salon des trophées', ba: 'Bassin', ja: "Jardin d'hiver" };
  const pieces = (L, XI) => {
    const Wi = 2 * XI,
      R = [],
      add = (k, x0, x1) => R.push({ k, nom: PIECES[k], x0, x1 });
    if (L <= 1) add('gp', -XI, XI);
    else if (L === 2) {
      const w = 0.36 * Wi;
      add('ch', -XI, -XI + w);
      add('gp', -XI + w, XI);
    } else {
      const gw = (L === 3 ? 0.44 : L === 4 ? 0.36 : 0.32) * Wi,
        s = (Wi - gw) / 2,
        g0 = -gw / 2,
        g1 = gw / 2;
      if (L === 3) {
        add('ch', -XI, g0);
        add('gp', g0, g1);
        add('tr', g1, XI);
      } else if (L === 4) {
        const wc = Math.max(6.3, s * 0.58);
        add('ch', -XI, -XI + wc);
        add('ba', -XI + wc, g0);
        add('gp', g0, g1);
        add('tr', g1, XI);
      } else {
        add('ch', -XI, -XI + s / 2);
        add('ba', -XI + s / 2, g0);
        add('gp', g0, g1);
        add('tr', g1, g1 + s / 2);
        add('ja', g1 + s / 2, XI);
      }
    }
    return R;
  };
  MODELS['cel.palais'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.2,
      N = Math.max(1, Math.min(6, Math.round(+ctx.n || 1))), // un étage d'appart par membre, le chef tout en haut
      COLS = Array.isArray(ctx.cols) ? ctx.cols : null,
      or = L >= 6,
      b = K.make(931),
      parts = [];
    const F = 1.0 + 0.5 * g,
      FY = F + 0.12, // le sol du hall
      XC = 11 * g, // demi-largeur du corps de logis
      ZB = -10 * g,
      ZC = -2.5 * g, // sa façade (au fond de la cour)
      XI = XC - 0.6, // les faces intérieures des murs (épais de 0,6 m)
      ZBI = ZB + 0.6,
      ZCI = ZC - 0.6,
      HR = 5 + 2 * g, // le grand hall commun du rez-de-chaussée
      HE = 5.5 + 1.5 * g, // la hauteur d'un étage d'appart
      DE = HE + 0.9, // d'un plancher au suivant
      T0 = F + HR + 0.9, // le plancher du premier étage
      Y = i => T0 + i * DE, // le dessus de la dalle de l'étage i
      S = i => Y(i) + 0.06, // le sol où l'on marche à l'étage i (le parquet)
      T = T0 + N * DE, // le haut du dernier étage : le toit
      XW = 18 * g, // le bord extérieur des ailes
      ZW = 6 * g, // l'avant des ailes
      HW = HR,
      TW = F + HW + 0.9, // les terrasses des ailes (au niveau du premier étage)
      FLE = [0xff7aa8, 0xffd84a, 0xb07cff, 0xff9a4a],
      AMB = { glow: C.AMB, glowl: C.AMBL },
      pw = Math.min(5.5, 3 + g),
      ph = Math.min(8.5, 4.4 + 1.6 * g),
      PLATRE = 0xf3e6d0,
      PLATRED = 0xe2cfb2,
      // la tour ronde du grand escalier, au fond, contre le mur du fond (ses portes : au milieu, x = 0)
      RT = 3.4 + 1.3 * g,
      TZ = ZB - RT + 0.9,
      RIN = RT - 0.6,
      RN = 0.6 + 0.3 * g, // le noyau de l'escalier
      AL = 0.3, // le demi-angle du palier devant chaque porte
      DW = 1.8, // la porte de la tour (hall et apparts)
      DH = Math.min(HE - 1.6, 3.2 + 0.4 * g),
      hPF = HE - 3.6, // la porte-fenêtre du balcon (largeur 2,6 m) ; l'imposte en demi-cercle au-dessus
      HB = T + 5 + 3 * g, // le haut de la tour
      couleur = i => (COLS && COLS[i] !== undefined && COLS[i] !== null ? +COLS[i] : PALC[i === N - 1 ? 0 : N - 1 - i]),
      col = [],
      marche = [],
      yHall = [-3, T0 - 0.6],
      yEt = i => [Y(i) - 0.5, Y(i) + HE + 0.3];
    // le plancher de chaque niveau, du hall (0) au dernier appart (N)
    const NIV = [FY];
    for (let i = 0; i < N; i++) NIV.push(S(i));
    CEL.socle(b, 2 * XW + 12, ZW + 4 - (ZB - 3), (ZW + 4 + ZB - 3) / 2, F, 2 * XC - 2);
    b.group({ p: [0, 0, TZ] }, q => CEL.socleRond(q, RT + 1.2, F, 0));
    // ---- l'habillage d'une face, en deux moitiés autour d'une baie du milieu (|x| < m) : les deux murs habillés et la frise au-dessus de la baie
    const facade = (face, z, y0, H, m, o) => {
      for (const s of [-1, 1]) {
        const u0 = s > 0 ? m : -XC,
          u1 = s > 0 ? XC : -m;
        CEL.mur(b, face, u0, u1, z, y0, H, Object.assign({ n: Math.max(1, Math.round((u1 - u0) / 4.6)) }, o));
      }
      const sg = face === 'f' ? 1 : -1;
      b.add(K.box(2 * m, 0.75, 0.16), {
        p: [0, y0 + H - 0.62, z + sg * 0.06],
        c: o.frise || C.NUIT,
        c2: o.frise ? K.mix(o.frise, 0xffffff, 0.2) : C.NUITL,
        jit: 0
      });
      b.add(K.box(2 * m + 0.2, 0.1, 0.26), { p: [0, y0 + H - 1.04, z + sg * 0.08], c: C.DOR, ch: 's', jit: 0 });
    };
    // le cadre doré d'une porte (des deux côtés du mur en z), largeur w, hauteur h
    const cadrePorte = (z, y0, w, h, ep) => {
      for (const sz of [-1, 1]) {
        const zz = z + sz * (ep / 2 + 0.08);
        for (const s of [-1, 1])
          b.add(K.box(0.28, h, 0.18), {
            p: [s * (w / 2 + 0.14), y0 + h / 2, zz],
            c: C.DOR,
            c2: C.DORL,
            ch: 's',
            jit: 0
          });
        b.add(K.box(w + 0.56, 0.3, 0.18), { p: [0, y0 + h + 0.15, zz], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      }
    };
    // ---- le grand hall commun (rez-de-chaussée) : ses murs (la grande porte devant, la porte de la tour au fond), son plancher, la dalle du premier étage
    b.add(K.box(2 * XC, 0.12, ZC - ZB), { p: [0, F + 0.06, (ZB + ZC) / 2], c: C.MARD, c2: C.MAR, jit: 0.02 });
    murX(b, -XC, XC, ZB + 0.3, F, HR, 0.6, [[-DW / 2, DW / 2, DH]], C.MARD, C.MAR);
    for (const s of [-1, 1]) murZ(b, ZB, ZC, s * (XC - 0.3), F, HR, 0.6, null, C.MARD, C.MAR);
    murX(b, -XC, XC, ZC - 0.3, F, HR, 0.6, [[-pw / 2 - 0.1, pw / 2 + 0.1, ph]], C.MARD, C.MAR);
    for (const s of [-1, 1]) {
      for (const z of [ZB, ZC]) b.add(K.box(1.1, HR + 0.2, 1.1), { p: [s * XC, F + HR / 2, z], c: C.MAR, jit: 0.02 });
      b.add(K.box(0.7, ph, 0.3), {
        p: [s * (pw / 2 + 0.25), F + ph / 2, ZC + 0.12],
        c: C.DOR,
        c2: C.DORL,
        ch: 's',
        jit: 0
      });
    }
    {
      const lr = Math.min(pw / 2 - 0.6, HR - ph - 0.5);
      if (lr > 0.6)
        b.group({ p: [0, F + ph, ZC + 0.02] }, q => {
          CEL.plat(
            q,
            [
              [-lr, 0],
              [lr, 0]
            ].concat(CEL.arc(0, 0, lr, 0, PI, 10)),
            0,
            0.06,
            { c: C.AMB, c2: C.AMBL, ch: 'g', jit: 0 }
          );
          q.add(K.torus(lr + 0.15, 0.16, 4, 18, PI), { p: [0, 0, 0.1], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
        });
    }
    if (XC - pw / 2 - 0.1 > 4)
      for (const s of [-1, 1])
        CEL.mur(b, 'f', s > 0 ? pw / 2 + 1.0 : -XC, s > 0 ? XC : -pw / 2 - 1.0, ZC, F, HR, Object.assign({ or }, AMB));
    facade('a', ZB, F, HR, DW / 2 + 0.9, Object.assign({ or }, AMB));
    cadrePorte(ZB + 0.3, F, DW, DH, 0.6);
    b.add(K.box(2 * XC + 1.2, 0.9, ZC - ZB + 1.2), { p: [0, F + HR + 0.45, (ZB + ZC) / 2], c: C.MAR, jit: 0.02 });
    b.add(K.box(2 * XC + 1.3, 0.22, ZC - ZB + 1.3), {
      p: [0, F + HR + 0.2, (ZB + ZC) / 2],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    // ---- les étages : un appart par membre, du dernier arrivé en bas au chef tout en haut ; chacun son grand balcon et sa bannière à sa couleur
    const noms = [],
      etages = [];
    for (let i = 0; i < N; i++) {
      const chef = i === N - 1,
        cl = couleur(i),
        y0 = Y(i),
        oo = Object.assign({ or: or || chef, rows: 1, fh: HE - 3.6, frise: chef ? 0x6a3fd0 : undefined }, AMB);
      murX(b, -XC, XC, ZB + 0.3, y0, HE, 0.6, [[-DW / 2, DW / 2, DH]], C.MARD, C.MAR);
      murX(b, -XC, XC, ZC - 0.3, y0, HE, 0.6, [[-1.3, 1.3, hPF]], C.MARD, C.MAR);
      for (const s of [-1, 1]) murZ(b, ZB, ZC, s * (XC - 0.3), y0, HE, 0.6, null, C.MARD, C.MAR);
      facade('f', ZC, y0, HE, 2.2, oo);
      facade('a', ZB, y0, HE, DW / 2 + 0.9, oo);
      for (const s of [-1, 1])
        CEL.mur(
          b,
          s > 0 ? 'd' : 'g',
          ZB,
          ZC,
          s * XC,
          y0,
          HE,
          Object.assign({}, oo, { n: Math.max(1, Math.round((ZC - ZB) / 4.6)) })
        );
      cadrePorte(ZB + 0.3, y0, DW, DH, 0.6);
      // la dalle (le plafond de l'appart, le plancher de l'étage du dessus) et sa corniche
      b.add(K.box(2 * XC + 1.2, 0.9, ZC - ZB + 1.2), { p: [0, y0 + HE + 0.45, (ZB + ZC) / 2], c: C.MAR, jit: 0.02 });
      b.add(K.box(2 * XC + 1.3, 0.22, ZC - ZB + 1.3), {
        p: [0, y0 + HE + 0.2, (ZB + ZC) / 2],
        c: C.DOR,
        c2: C.DORL,
        ch: 's',
        jit: 0
      });
      // le balcon sur toute la façade (de plain-pied avec l'appart), ses consoles, sa balustrade
      b.add(K.box(2 * XC + 1.2, 0.36, 2.6), { p: [0, y0 - 0.12, ZC + 1.3], c: C.MAR, jit: 0 });
      b.add(K.box(2 * XC + 1.3, 0.14, 2.7), { p: [0, y0 - 0.32, ZC + 1.3], c: C.DOR, ch: 's', jit: 0 });
      for (let k = 0; k <= Math.round(4 * g); k++)
        b.add(K.box(0.5, 0.9, 2.2, 1, 0.3), {
          p: [-XC + (2 * XC * k) / Math.round(4 * g), y0 - 0.75, ZC + 1.1],
          c: C.MAR,
          jit: 0
        });
      CEL.balustrade(b, -XC - 0.5, ZC + 2.5, XC + 0.5, ZC + 2.5, y0 + 0.06, or || chef);
      for (const sx of [-1, 1])
        CEL.balustrade(b, sx * (XC + 0.5), ZC + 0.3, sx * (XC + 0.5), ZC + 2.5, y0 + 0.06, or || chef);
      // la porte-fenêtre du milieu, ouverte : ses deux battants vitrés rabattus dedans, l'imposte ambrée, l'arc d'or ; la bannière du membre sous le balcon
      CEL.plat(
        b,
        [
          [-1.3, 0],
          [1.3, 0]
        ].concat(CEL.arc(0, 0, 1.3, 0, PI, 8)),
        ZC + 0.04,
        0.06,
        { p: [0, y0 + hPF, 0], c: C.AMB, c2: C.AMBL, ch: 'g', jit: 0 }
      );
      b.add(K.torus(1.45, 0.16, 4, 14, PI), { p: [0, y0 + hPF, ZC + 0.16], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      for (const s of [-1, 1]) {
        b.add(K.box(0.3, hPF, 0.3), { p: [s * 1.45, y0 + hPF / 2, ZC + 0.1], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
        b.add(K.box(0.08, hPF - 0.1, 1.25), {
          p: [s * 1.25, y0 + hPF / 2, ZCI - 0.66],
          c: C.AMBL,
          c2: 0xffffff,
          ch: 'g',
          jit: 0
        });
        b.add(K.box(0.12, hPF, 0.1), { p: [s * 1.25, y0 + hPF / 2, ZCI - 1.3], c: C.DOR, ch: 's', jit: 0 });
      }
      b.group({ p: [0, y0 - 0.3, ZC + 2.75], s: [1.5 * Math.sqrt(g), 1.2, 1] }, q =>
        CEL.banniere(q, [0, 0, 0], 0, Math.min(3.4, HE * 0.42), cl)
      );
      // le nom du membre sur une plaque au milieu de la balustrade du balcon (au-dessus de sa bannière, lisible de la cour) et au-dessus de sa porte sur le palier de la tour :
      // le jeu y peint le nom ; la gemme à sa couleur au-dessus de la porte-fenêtre (la maquette)
      const wn = 3.2 + 0.4 * g,
        hn = 0.82;
      b.add(K.box(wn + 0.2, hn + 0.2, 0.12), { p: [0, y0 + 0.62, ZC + 2.64], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      noms.push({ et: i, p: [0, y0 + 0.62, ZC + 2.71], ry: 0, w: wn, h: hn });
      b.add(K.oct(0.5), { p: [0, y0 + HE - 1.0, ZC + 0.3], s: [1, 1, 0.4], c: cl, ch: 'g', jit: 0 });
      b.add(K.box(2.0, 0.66, 0.1), { p: [0, S(i) + DH + 0.62, ZB - 0.05], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
      noms.push({ et: i, p: [0, S(i) + DH + 0.62, ZB - 0.11], ry: PI, w: 1.8, h: 0.5 });
      etages.push({ y0, col: cl });
    }
    // ---- le toit d'ardoise à deux pentes (le faîte en travers), sa crête d'or ; les cheminées qui fument ; les lucarnes (niveau 5)
    const hr = 3.6 * g,
      dz = ZC - ZB;
    b.group({ p: [0, T, (ZB + ZC) / 2], r: [0, PI / 2, 0] }, q =>
      CEL.plat(
        q,
        [
          [-dz / 2 - 0.7, 0],
          [dz / 2 + 0.7, 0],
          [0, hr]
        ],
        -XC - 0.4,
        2 * XC + 0.8,
        { c: C.ARD, c2: C.ARDL, jit: 0.02 }
      )
    );
    b.add(K.box(2 * XC + 1.2, 0.5, 0.5), { p: [0, T + hr, (ZB + ZC) / 2], c: C.DOR, ch: 's', jit: 0 });
    {
      const CH = L >= 5 ? [-0.7, -0.25, 0.25, 0.7] : [0.55],
        fu = K.make(932);
      CH.forEach((t, i) => {
        const x = t * XC,
          z = (ZB + ZC) / 2 - 0.6 * g,
          yt = T + hr + 1.5 * g;
        b.add(K.box(1.5 * Math.sqrt(g), yt - T, 1.5 * Math.sqrt(g)), {
          p: [x, (yt + T) / 2, z],
          c: C.MARD,
          c2: C.MAR,
          jit: 0.02
        });
        b.add(K.box(1.9 * Math.sqrt(g), 0.4, 1.9 * Math.sqrt(g)), { p: [x, yt + 0.2, z], c: C.DOR, ch: 's', jit: 0 });
        for (let k = 0; k < 4; k++)
          fu.add(K.ico((0.5 + k * 0.2) * Math.sqrt(g), 1), {
            p: [x + k * 0.3, yt + 1.0 + k * 1.0 * Math.sqrt(g), z - k * 0.15 + (i % 2) * 0.2],
            c: C.FUM,
            c2: C.FUML,
            jit: 0.06
          });
      });
      parts.push({
        name: 'fumee',
        b: fu,
        parent: 'body',
        pivot: [0, T + hr, (ZB + ZC) / 2],
        anim: [{ k: 'pos', axis: 'y', amp: 0.5, sp: 0.5 }]
      });
      if (L >= 5) {
        const nl = Math.round(4 * g);
        for (let i = 0; i < nl; i++)
          b.group({ p: [-XC + (2 * XC * (i + 0.5)) / nl, T + hr * 0.42, ZC - dz * 0.24] }, q => {
            q.add(K.box(1.9, 2.2, 2.4), { p: [0, 0.2, -1.0], c: C.MAR, jit: 0 });
            CEL.plat(q, CEL.archP(0.6, 0.9, 6), 0.22, 0.05, { p: [0, -0.4, 0], c: C.AMB, c2: C.AMBL, ch: 'g', jit: 0 });
            q.add(K.cone(1.5, 1.2, 4), { p: [0, 1.9, -1.0], r: [0, PI / 4, 0], c: C.ARD, jit: 0 });
          });
      }
    }
    // ---- le portique à fronton (la couleur chaude du tympan), sous le balcon du premier étage
    {
      const np = g >= 1.5 ? 6 : 4,
        XP = (np === 6 ? 5.2 : 3.6) * Math.sqrt(g),
        HP = HR - 0.9;
      CEL.portique(b, {
        X: XP,
        zf: ZC,
        zp: ZC + 3.2 + 1.2 * g,
        F,
        H: HP,
        n: np,
        or,
        r: 0.42 * Math.pow(g, 0.7),
        hf: 2.4 * Math.sqrt(g),
        tympan: 0x8a4a2a
      });
      for (let i = 0; i < np; i++)
        PRAT.rond(col, -XP + 1 + ((2 * XP - 2) * i) / (np - 1), ZC + 2.3 + 1.2 * g, 0.42 * Math.pow(g, 0.7) + 0.1, [
          -3,
          F + HR
        ]);
    }
    // ---- la tour ronde du grand escalier : ses murs (des panneaux, vus de dedans comme de dehors), ses fenêtres, son balcon, son dôme, sa girouette
    let topB = 0;
    {
      const NB = 22,
        wp = (TWO * RT) / NB + 0.12;
      for (let k = 0; k < NB; k++) {
        const a = ((k + 0.5) * TWO) / NB,
          x = Math.sin(a) * (RT - 0.3),
          z = TZ + Math.cos(a) * (RT - 0.3),
          y0 = z > ZB - 0.35 ? T : F; // contre le palais, le mur du fond du palais tient lieu de mur de la tour jusqu'au toit
        b.add(K.box(wp, HB - y0, 0.6), { p: [x, (y0 + HB) / 2, z], r: [0, a, 0], c: C.MARD, c2: C.MAR, jit: 0.02 });
      }
      // (les anneaux de la tour, sous le toit, s'arrêtent au mur du palais : ils n'entrent pas dans le hall ni dans les apparts)
      const sauf = { open: true, a0: 0.95, arc: TWO - 1.9 };
      b.add(K.cyl(RT + 0.5, RT + 0.7, 1.2, 20, sauf), { p: [0, F + 0.6, TZ], c: C.MARD, jit: 0.02 });
      const yf = [];
      for (let y = F + 3; y < HB - 5; y += 7) yf.push(y);
      for (const y of yf.concat([T, HB - 0.3]))
        b.add(K.cyl(RT + 0.25, RT + 0.25, 0.35, 22, y < T + 0.5 ? sauf : { open: true }), {
          p: [0, y, TZ],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
      for (const y of yf)
        for (let k = 0; k < 6; k++) {
          const a = (k * TWO) / 6 + PI / 6;
          if (y < T && Math.cos(a) > 0.55) continue;
          CEL.fenetre(
            b,
            [Math.sin(a) * (RT + 0.02), y, TZ + Math.cos(a) * (RT + 0.02)],
            a,
            Math.min(0.75, RT * 0.22),
            Math.min(2.6, RT * 0.7),
            or,
            C.AMB,
            C.AMBL
          );
        }
      b.add(K.cyl(RT + 0.5, RT + 0.5, 0.5, 22), { p: [0, HB + 0.25, TZ], c: C.MAR, jit: 0 });
      b.group({ p: [0, 0, TZ] }, q => (topB = CEL.dome(q, HB + 0.5, RT + 0.2, true, false)));
      b.add(K.cyl(RT + 1.3, RT + 0.3, 0.6, 22), { p: [0, HB - 3.3, TZ], c: C.MAR, jit: 0 });
      const nb = Math.round((TWO * (RT + 1.1)) / 0.85);
      for (let i = 0; i < nb; i++)
        b.add(K.cyl(0.07, 0.1, 0.85, 5), {
          p: [Math.sin((i * TWO) / nb) * (RT + 1.1), HB - 2.55, TZ + Math.cos((i * TWO) / nb) * (RT + 1.1)],
          c: C.MAR,
          jit: 0
        });
      b.add(K.torus(RT + 1.1, 0.09, 4, 32), { p: [0, HB - 2.1, TZ], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
      const gy = topB + 0.3,
        gs = g;
      CEL.tourne(parts, 933, 'girouette', [0, gy, TZ], 'y', 0.4, q => {
        q.add(K.cyl(0.05 * gs, 0.05 * gs, 1.4 * gs, 4), { p: [0, gy + 0.4 * gs, TZ], c: C.DOR, jit: 0 });
        q.add(K.box(2.0 * gs, 0.08 * gs, 0.08 * gs), { p: [0, gy + 0.8 * gs, TZ], c: C.DOR, ch: 's', jit: 0 });
        q.add(K.cone(0.25 * gs, 0.6 * gs, 4), {
          p: [1.1 * gs, gy + 0.8 * gs, TZ],
          r: [0, 0, -PI / 2],
          c: C.DORL,
          ch: 's',
          jit: 0
        });
        CEL.plat(
          q,
          [
            [0, 0],
            [0.7 * gs, 0.35 * gs],
            [0.7 * gs, -0.35 * gs]
          ],
          TZ - 0.03,
          0.06,
          { p: [-1.2 * gs, gy + 0.8 * gs, 0], c: C.DOR, ch: 's', jit: 0 }
        );
      });
      topB += 1.4 * gs;
    }
    // ---- dans la tour : l'escalier tournant (un tour par étage), ses paliers, son noyau, sa main courante, ses lanternes, le plafond tout en haut (part « esc »)
    const es = K.make(939);
    {
      es.add(K.cyl(RIN, RIN, 0.12, 22), { p: [0, F + 0.06, TZ], c: C.MARD, c2: C.MAR, jit: 0.02 });
      const yTop = S(N - 1) + HE - 0.2;
      es.add(K.cyl(RN, RN, yTop - F, 12), { p: [0, (F + yTop) / 2, TZ], c: C.MARD, c2: C.MAR, jit: 0.02 });
      es.add(K.cyl(RIN + 0.05, RIN + 0.05, 0.3, 22), { p: [0, yTop + 0.15, TZ], c: C.MAR, jit: 0 });
      for (let k = 1; k <= N; k++) {
        const y = NIV[k];
        es.add(K.prism(secPoly(0, TZ, RN, RIN, -AL - 0.05, AL + 0.05, 5), 0.32, { y0: y - 0.32 }), {
          c: C.MAR,
          jit: 0
        });
        es.add(K.cyl(RN + 0.12, RN + 0.12, 0.2, 12), { p: [0, y + 0.9, TZ], c: C.DOR, ch: 's', jit: 0 });
      }
      for (let k = 0; k < N; k++) {
        const y0 = NIV[k],
          rise = NIV[k + 1] - y0,
          ns = Math.ceil(rise / 0.3),
          da = (TWO - 2 * AL) / ns,
          rail = [];
        for (let j = 0; j < ns; j++) {
          const a0 = AL + j * da,
            yt = y0 + (rise * (j + 1)) / ns;
          es.add(K.prism(secPoly(0, TZ, RN, RIN, a0, a0 + da + 0.01, 1), 0.34, { y0: yt - 0.34 }), {
            c: j % 2 ? C.MAR : C.MARD,
            jit: 0
          });
        }
        for (let j = 0; j <= 16; j++) {
          const a = AL + ((TWO - 2 * AL) * j) / 16,
            rr = RIN - 0.15;
          rail.push([Math.sin(a) * rr, y0 + (rise * j) / 16 + 1.0, TZ + Math.cos(a) * rr]);
        }
        es.add(K.tube(rail, 0.06, 4), { c: C.DOR, ch: 's', jit: 0 });
        // les lanternes du palier, sur le mur en face de la porte
        for (const a of [PI - 0.7, PI + 0.7])
          es.add(K.oct(0.3), {
            p: [Math.sin(a) * (RIN - 0.1), NIV[k + 1] + 2.6, TZ + Math.cos(a) * (RIN - 0.1)],
            s: [1, 1.5, 1],
            c: C.AMB,
            c2: C.AMBL,
            ch: 'g',
            jit: 0
          });
      }
      // praticable : le sol de la tour, les paliers, un secteur montant par étage ; les murs de la tour, le noyau
      PRAT.disque(marche, 0, TZ, RIN, FY);
      for (let k = 1; k <= N; k++) marche.push([0, TZ, RN, RIN, NIV[k], -AL, 2 * AL, 0]);
      for (let k = 0; k < N; k++) marche.push([0, TZ, RN, RIN, NIV[k], AL, TWO - 2 * AL, NIV[k + 1] - NIV[k]]);
      PRAT.rond(col, 0, TZ, RN + 0.12);
      PRAT.anneau(col, 0, TZ, RIN + 0.45, 0.55, null, (x, z) => z > ZB - 0.35);
      PRAT.anneau(col, 0, TZ, RT + 1.6, 0.7, [-3, F - 0.3], (x, z) => z > ZB - 3.7);
      PRAT.disque(marche, 0, TZ, RT + 1.2, F);
    }
    // ---- dedans, le grand hall commun (part « dedans ») : la grande cheminée, la table du crew et ses bancs, l'établi, le tapis rouge de la porte à l'escalier, les lustres
    const d = K.make(936),
      fe = K.make(937),
      di = K.make(938),
      chez = [],
      toiles = [],
      mqs = [],
      feux = [],
      zm = (ZB + ZC) / 2,
      xh = -XC * 0.5,
      cw = Math.min(4.5 * g, XC - 3.5);
    {
      b.add(K.box(cw, 3.6 * g, 1.0), { p: [xh, F + 1.8 * g, ZB + 1.1], c: C.MAR, jit: 0 });
      CEL.plat(b, CEL.archP(1.3 * g, 0.9 * g, 8), ZB + 1.62, 0.06, { p: [xh, F, 0], c: 0x3b2a2a, jit: 0 });
      fe.add(K.ico(0.6 * g, 1), {
        p: [xh, FY + 0.5 * g, ZB + 1.5],
        s: [1, 1.3, 0.8],
        c: C.FEU,
        c2: C.FEUL,
        ch: 'g',
        jit: 0.08
      });
      b.add(K.box(cw + 0.5, 0.25, 1.4), { p: [xh, F + 2.6 * g, ZB + 1.3], c: C.DOR, ch: 's', jit: 0 });
      colMur(col, xh - cw / 2, ZB + 1.1, xh + cw / 2, ZB + 1.1, 0.8, yHall);
      // la bannière du crew au-dessus de la cheminée (la couleur du chef), s'il y a la place sous le plafond
      const hban = Math.min(2.2, (HR - 0.9 - 3.6 * g) / 1.1 - 0.5);
      if (hban > 0.8)
        b.group({ p: [xh, F + HR - 0.6, ZB + 1.65], s: [1.4, 1.1, 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, hban, couleur(N - 1))
        );
      // le tapis rouge, de la grande porte à la porte de l'escalier ; le tapis rond devant la cheminée
      d.add(K.box(3.0, 0.03, ZCI - ZBI), { p: [0, FY + 0.02, zm], c: 0xa82a45, c2: 0xc04258, jit: 0.02 });
      d.add(K.box(3.2, 0.035, ZCI - ZBI), { p: [0, FY + 0.01, zm], c: C.DOR, ch: 's', jit: 0 });
      d.add(K.cyl(Math.min(3.2, (ZCI - ZBI) / 2 - 1), Math.min(3.2, (ZCI - ZBI) / 2 - 1), 0.03, 20), {
        p: [xh, FY + 0.02, ZB + 1.6 + Math.min(3.2, (ZCI - ZBI) / 2 - 1)],
        c: 0x6a3fd0,
        c2: 0x8a5fe0,
        jit: 0.02
      });
      // la table du crew (moitié droite) et ses deux bancs
      const tx0 = 2.6,
        tx1 = Math.max(tx0 + 2, XI - 4.2),
        tz = zm + 0.3;
      d.add(K.box(tx1 - tx0, 0.14, 1.6), { p: [(tx0 + tx1) / 2, FY + 0.95, tz], c: C.BOIS, jit: 0.02 });
      for (const sx of [tx0 + 0.4, tx1 - 0.4])
        d.add(K.box(0.3, 0.9, 1.2), { p: [sx, FY + 0.45, tz], c: C.BOISD, jit: 0 });
      for (const sz of [-1, 1])
        d.add(K.box(tx1 - tx0, 0.12, 0.5), { p: [(tx0 + tx1) / 2, FY + 0.5, tz + sz * 1.25], c: C.BOISD, jit: 0 });
      for (let i = 0; i < Math.round((tx1 - tx0) / 1.6); i++)
        d.add(K.cyl(0.18, 0.15, 0.3, 8), { p: [tx0 + 0.8 + i * 1.6, FY + 1.17, tz], c: C.DOR, ch: 's', jit: 0 });
      colMur(col, tx0, tz, tx1, tz, 1.2, yHall);
      // l'établi, contre le mur de droite, et sa lampe (allumée en mode dev)
      const ex = XI - 0.7,
        ez = zm;
      d.add(K.box(1.2, 0.14, 3.2), { p: [ex, FY + 1.0, ez], c: C.BOIS, jit: 0.02 });
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          d.add(K.box(0.14, 1.0, 0.14), { p: [ex + sx * 0.5, FY + 0.5, ez + sz * 1.45], c: C.BOISD, jit: 0 });
      d.add(K.box(0.3, 0.3, 0.4), { p: [ex, FY + 1.25, ez - 1.0], c: 0x5a6070, ch: 's', jit: 0 });
      d.add(K.cyl(0.3, 0.3, 0.9, 8), { p: [ex, FY + 1.5, ez + 0.9], r: [PI / 2, 0, 0], c: 0xf1e6cf, jit: 0 });
      d.add(K.cyl(0.08, 0.1, 0.3, 6), { p: [ex - 0.3, FY + 1.2, ez + 1.2], c: C.DOR, ch: 's', jit: 0 });
      colMur(col, ex, ez - 1.2, ex, ez + 1.2, 0.7, yHall);
      chez.push({ k: 'dev', x: ex, y: FY + 1.4, z: ez, a: [[ex - 1.7, ez]], et: -1, sol: FY });
      // les lustres d'ambre
      for (const x of [-XC * 0.5, XC * 0.5]) {
        d.add(K.torus(1.6, 0.08, 4, 20), { p: [x, F + HR - 2.2, zm], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
        d.add(K.oct(0.5), { p: [x, F + HR - 2.4, zm], s: [1, 1.4, 1], c: C.AMB, c2: C.AMBL, ch: 'g', jit: 0 });
      }
    }
    // ---- les apparts (une part par étage, « app0 »…) : leurs pièces, leurs meubles, ce que le panneau met en scène
    const PCS = pieces(L, XI),
      zd1 = ZCI - 1.0,
      zd0 = ZCI - 3.2, // les portes entre les pièces, vers l'avant (le fond de chaque pièce est meublé, l'avant reste libre pour passer)
      hDoor = Math.min(HE - 1.5, 3.0 + 0.3 * g),
      gp = PCS.find(P => P.k === 'gp'),
      gx0 = gp.x0 + 0.15,
      gx1 = gp.x1 - 0.15,
      appParts = [];
    // les places des meubles (le même plan à chaque étage) : le lit et le coffre, la cheminée, la table et sa maquette, le phonographe, la galerie des six portraits
    const lieu = (() => {
      const P = {},
        ch = PCS.find(q => q.k === 'ch'),
        tr = PCS.find(q => q.k === 'tr'),
        zb = ZBI + 1.9;
      P.lit = { x0: (ch ? ch.x0 : -XI) + 0.05, zb };
      const cwA = 3.4 + 0.4 * g;
      if (L <= 2) {
        // la cheminée et la galerie dans la partie droite de la grande pièce, la table devant ; le phonographe à gauche du passage
        P.chem = { x: 1.6 + 0.4 + cwA / 2, w: cwA };
        P.gal = { x: Math.min(gx1 - 1.8, P.chem.x + cwA / 2 + 2.3) };
        P.table = { x: P.chem.x + 2.0, z: ZCI - (L === 1 ? 1.9 : 2.2) };
        P.phono = L === 1 ? { x: -3.2, z: ZBI + 0.9 } : { x: (gx0 - 1.6) / 2, z: ZBI + 0.9 };
      } else {
        const wl = -1.6 - gx0;
        P.chem = { x: (gx0 - 1.6) / 2, w: Math.min(cwA, wl - 0.6) };
        P.table = { x: (1.6 + gx1) / 2 - 0.4, z: ZBI + 3.2 + 0.1 * g };
        P.phono = { x: gx1 - 0.6, z: ZBI + 0.9 };
        P.gal = { x: (tr.x0 + tr.x1) / 2 };
      }
      return P;
    })();
    for (let i = 0; i < N; i++) {
      const a = K.make(940 + i),
        sol = S(i),
        y0 = Y(i),
        yr = yEt(i),
        cl = couleur(i),
        tir = [];
      // le parquet, les fenêtres vues de dedans (la lumière ambrée), le tapis du passage du milieu, le lustre
      a.add(K.box(2 * XI, 0.06, ZCI - ZBI), {
        p: [0, y0 + 0.03, (ZBI + ZCI) / 2],
        c: 0xc99a62,
        c2: 0xd9ae78,
        jit: 0.03
      });
      for (const [zf, ry] of [
        [ZCI - 0.04, 1],
        [ZBI + 0.04, -1]
      ])
        for (const s of [-1, 1]) {
          const m = ry > 0 ? 2.2 : DW / 2 + 0.9,
            u0 = s > 0 ? m : -XC,
            u1 = s > 0 ? XC : -m,
            n = Math.max(1, Math.round((u1 - u0) / 4.6)),
            dd = (u1 - u0) / n,
            hw = Math.min(1.15, dd * 0.26),
            hh = Math.max(1.2, Math.min(HE - 3.6, HE - 2.6 - 2.3 - hw));
          for (let k = 0; k < n; k++) {
            const x = u0 + dd * (k + 0.5);
            if (Math.abs(x) > XI - 0.8) continue;
            CEL.plat(a, CEL.archP(hw, hh, 8), zf - 0.03, 0.03, {
              p: [x, y0 + 1.7, 0],
              c: C.AMB,
              c2: C.AMBL,
              ch: 'g',
              jit: 0
            });
          }
        }
      a.add(K.box(2.6, 0.025, ZCI - ZBI - 0.4), {
        p: [0, sol + 0.012, (ZBI + ZCI) / 2],
        c: cl,
        c2: K.mix(cl, 0xffffff, 0.3),
        jit: 0.02
      });
      a.add(K.torus(1.3, 0.07, 4, 18), {
        p: [0, sol + HE - 1.9, (ZBI + ZCI) / 2],
        r: [PI / 2, 0, 0],
        c: C.DOR,
        ch: 's',
        jit: 0
      });
      a.add(K.oct(0.42), {
        p: [0, sol + HE - 2.1, (ZBI + ZCI) / 2],
        s: [1, 1.4, 1],
        c: C.AMB,
        c2: C.AMBL,
        ch: 'g',
        jit: 0
      });
      // les cloisons entre les pièces, chacune sa porte vers l'avant
      for (let k = 1; k < PCS.length; k++) {
        const x = PCS[k].x0;
        murZ(a, ZBI, ZCI, x, y0, HE, 0.3, [[zd0, zd1, hDoor]], PLATRE, PLATRED);
        for (const s of [-1, 1]) {
          a.add(K.box(0.4, hDoor, 0.16), {
            p: [x, sol + hDoor / 2 - 0.03, (s > 0 ? zd1 : zd0) + s * 0.04],
            c: C.DOR,
            ch: 's',
            jit: 0
          });
          a.add(K.box(0.34, 0.12, ZCI - ZBI), { p: [x, sol + 0.06, (ZBI + ZCI) / 2], c: C.DORL, ch: 's', jit: 0 });
        }
        a.add(K.box(0.4, 0.2, zd1 - zd0 + 0.3), {
          p: [x, sol + hDoor + 0.05, (zd0 + zd1) / 2],
          c: C.DOR,
          ch: 's',
          jit: 0
        });
        colMur(col, x, ZBI, x, ZCI, 0.4, yr, [[zd0 - ZBI, zd1 - ZBI]]);
      }
      // ---- le lit (la tête contre le mur de gauche) et le coffre à son pied ; la table de chevet
      {
        const x0 = lieu.lit.x0,
          zb = lieu.lit.zb,
          bx = x0 + 2.2;
        a.add(K.box(4.2, 0.7, 3.0), { p: [bx, sol + 0.35, zb], c: C.BOISD, jit: 0 });
        a.add(K.box(3.9, 0.4, 2.8), { p: [bx + 0.1, sol + 0.9, zb], c: 0xfff4e6, jit: 0 });
        a.add(K.box(2.4, 0.06, 2.9), { p: [bx + 0.85, sol + 1.12, zb], c: cl, c2: K.mix(cl, 0xffffff, 0.35), jit: 0 });
        for (const s of [-1, 1])
          a.add(K.box(0.7, 0.25, 1.1), { p: [x0 + 0.85, sol + 1.2, zb + s * 0.7], c: 0xffffff, jit: 0 });
        a.add(K.box(0.3, 2.0, 3.0), { p: [x0 + 0.2, sol + 1.0, zb], c: C.BOISD, jit: 0 });
        a.add(K.box(0.35, 0.15, 3.1), { p: [x0 + 0.2, sol + 2.05, zb], c: C.DOR, ch: 's', jit: 0 });
        a.add(K.box(0.8, 0.8, 0.8), { p: [x0 + 0.6, sol + 0.4, zb - 2.0], c: C.BOIS, jit: 0 });
        a.add(K.oct(0.22), { p: [x0 + 0.6, sol + 1.0, zb - 2.0], s: [1, 1.4, 1], c: C.AMB, ch: 'g', jit: 0 });
        a.add(K.box(4.6, 0.025, 3.6), { p: [bx + 0.4, sol + 0.01, zb + 0.3], c: 0xa82a45, c2: 0xc04258, jit: 0.02 });
        colMur(col, x0 + 0.5, zb, x0 + 4.0, zb, 1.35, yr);
        chez.push({ k: 'lit', x: bx, y: sol + 0.9, z: zb, a: [[x0 + 2.6, zb + 3.4]], et: i, sol });
        const cfx = x0 + 5.0,
          cfz = zb;
        a.add(K.box(1.0, 1.0, 1.5), { p: [cfx, sol + 0.5, cfz], c: C.BOISD, c2: C.BOIS, jit: 0.03 });
        for (const k of [-0.4, 0.4])
          a.add(K.box(1.02, 1.02, 0.1), { p: [cfx, sol + 0.5, cfz + k], c: 0x5a6070, ch: 's', jit: 0 });
        a.add(K.box(1.0, 0.16, 1.5), { p: [cfx, sol + 1.1, cfz], c: C.BOIS, jit: 0 });
        for (let k = 0; k < 4 + 3 * L; k++)
          a.add(K.cyl(0.1, 0.1, 0.03, 7), {
            p: [cfx + Math.cos(k * 2.39) * 0.3, sol + 1.2 + (k % 3) * 0.02, cfz + Math.sin(k * 2.39) * 0.45],
            c: C.DORL,
            ch: 's',
            jit: 0
          });
        PRAT.rond(col, cfx, cfz, 0.95, yr);
        chez.push({ k: 'or', x: cfx, y: sol + 0.9, z: cfz, a: [[cfx, cfz + 1.9]], et: i, sol });
      }
      // ---- la cheminée de l'appart, son manteau d'or, sa hotte ; ton héros au-dessus (le premier portrait)
      {
        const xc = lieu.chem.x,
          wc = lieu.chem.w,
          hc = 2.4 + 0.3 * g;
        a.add(K.box(wc, hc, 0.9), { p: [xc, sol + hc / 2, ZBI + 0.45], c: C.MAR, c2: C.BLANC, jit: 0.02 });
        CEL.plat(a, CEL.archP(0.55 + 0.15 * g, 0.5 + 0.2 * g, 8), ZBI + 0.91, 0.04, {
          p: [xc, sol, 0],
          c: 0x3b2a2a,
          jit: 0
        });
        a.add(K.ico(0.42, 1), {
          p: [xc, sol + 0.45, ZBI + 0.75],
          s: [1, 1.3, 0.8],
          c: C.FEU,
          c2: C.FEUL,
          ch: 'g',
          jit: 0.08
        });
        a.add(K.box(wc + 0.4, 0.2, 1.1), { p: [xc, sol + hc, ZBI + 0.5], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
        a.add(K.box(wc - 0.6, HE - hc - 0.1, 0.6), {
          p: [xc, sol + hc + (HE - hc) / 2 - 0.1, ZBI + 0.3],
          c: C.MARD,
          c2: C.MAR,
          jit: 0.02
        });
        a.add(K.box(1.5, 1.8, 0.06), { p: [xc, sol + hc + 1.5, ZBI + 0.6], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
        toiles.push([xc, sol + hc + 1.5, ZBI + 0.65, 0, 1.2, 1.5, 0]);
        colMur(col, xc - wc / 2 + 0.3, ZBI + 0.45, xc + wc / 2 - 0.3, ZBI + 0.45, 0.75, yr);
        feux.push([xc, sol + 0.5, ZBI + 1.1]);
      }
      // ---- la table ronde et la maquette de l'île (le jeu la pose dessus : mqs)
      {
        const tx = lieu.table.x,
          tz = lieu.table.z;
        a.add(K.cyl(1.6, 1.6, 0.14, 16), { p: [tx, sol + 0.95, tz], c: C.BOIS, jit: 0 });
        a.add(K.cyl(0.25, 0.45, 0.95, 6), { p: [tx, sol + 0.48, tz], c: C.BOISD, jit: 0 });
        PRAT.rond(col, tx, tz, 1.7, yr);
        mqs.push([tx, sol + 1.1, tz, 1.35]);
        chez.push({ k: 'flat', x: tx, y: sol + 1.1, z: tz, a: [[tx - 2.4, tz]], et: i, sol });
      }
      // ---- le phonographe (le disque qui tourne : la part « disque », la même place à chaque étage)
      {
        const px = lieu.phono.x,
          pz = lieu.phono.z;
        a.add(K.box(0.9, 1.0, 0.8), { p: [px, sol + 0.5, pz], c: C.BOISD, c2: C.BOIS, jit: 0.02 });
        a.add(K.cyl(0.4, 0.4, 0.04, 14), { p: [px, sol + 1.02, pz], c: 0x2a2420, jit: 0 });
        di.add(K.cyl(0.36, 0.36, 0.03, 14), { p: [px, sol + 1.06, pz], c: 0x1c1a1e, ch: 's', jit: 0 });
        di.add(K.cyl(0.12, 0.12, 0.035, 10), { p: [px, sol + 1.07, pz], c: 0xc0453a, jit: 0 });
        di.add(K.box(0.08, 0.04, 0.2), { p: [px, sol + 1.09, pz + 0.06], c: 0xffcf5a, jit: 0 });
        a.group({ p: [px + 0.3, sol + 1.1, pz + 0.3], r: [0, PI, 1.05] }, q =>
          q.add(
            K.lathe(
              [
                [0.06, 0],
                [0.09, 0.3],
                [0.16, 0.6],
                [0.3, 0.9],
                [0.5, 1.05],
                [0.72, 1.12]
              ],
              12
            ),
            { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
          )
        );
        PRAT.rond(col, px, pz, 0.85, yr);
        chez.push({ k: 'snd', x: px, y: sol + 1.35, z: pz, a: [[px, pz + 1.7]], et: i, sol });
      }
      // ---- la galerie des six portraits (ses héros), au mur du fond : dans la grande pièce, puis au salon des trophées (ses deux socles et leurs coupes d'or)
      {
        const xg = lieu.gal.x;
        for (let k = 0; k < 6; k++) {
          const x = xg + ((k % 3) - 1) * 1.15,
            y = sol + (k < 3 ? 3.75 : 2.5);
          a.add(K.box(0.98, 1.19, 0.05), { p: [x, y, ZBI + 0.01], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
          toiles.push([x, y, ZBI + 0.045, 0, 0.84, 1.05, k + 1]);
        }
        a.add(K.box(3.9, 0.12, 0.25), { p: [xg, sol + 1.75, ZBI + 0.12], c: C.DOR, ch: 's', jit: 0 });
        if (L >= 3)
          for (const s of [-1, 1]) {
            const x = xg + s * 2.6;
            a.add(K.box(0.9, 1.1, 0.9), { p: [x, sol + 0.55, ZBI + 1.0], c: C.MAR, c2: C.BLANC, jit: 0 });
            a.add(K.box(1.05, 0.12, 1.05), { p: [x, sol + 1.16, ZBI + 1.0], c: C.DOR, ch: 's', jit: 0 });
            a.add(
              K.lathe(
                [
                  [0.05, 0],
                  [0.18, 0.05],
                  [0.08, 0.2],
                  [0.1, 0.35],
                  [0.32, 0.6],
                  [0.36, 0.85]
                ],
                12
              ),
              { p: [x, sol + 1.22, ZBI + 1.0], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
            );
            PRAT.rond(col, x, ZBI + 1.0, 0.8, yr);
          }
        chez.push({ k: 'toiles', x: xg, y: sol + 3.1, z: ZBI + 0.1, a: [[xg, ZBI + 2.4]], et: i, sol });
      }
      // ---- le bassin (niveau 4) : la margelle, l'eau, le jet ; quatre colonnes
      const ba = PCS.find(q => q.k === 'ba');
      if (ba) {
        const x0 = ba.x0 + 0.95,
          x1 = ba.x1 - 0.95,
          z0 = ZBI + 0.8,
          z1 = zd0 - 0.5,
          xm = (x0 + x1) / 2,
          zz = (z0 + z1) / 2;
        a.add(K.box(x1 - x0, 0.5, z1 - z0), { p: [xm, sol + 0.25, zz], c: C.MARD, c2: C.MAR, jit: 0.02 });
        a.add(K.box(x1 - x0 - 0.5, 0.06, z1 - z0 - 0.5), {
          p: [xm, sol + 0.47, zz],
          c: 0x5fd1ff,
          c2: 0xbff2ff,
          ch: 'g',
          jit: 0
        });
        a.add(K.cyl(0.12, 0.3, 1.6, 6), { p: [xm, sol + 1.2, zz], c: 0xbff2ff, ch: 'g', jit: 0 });
        for (const x of [x0, x1])
          for (const z of [z0, z1])
            a.add(K.cyl(0.22, 0.28, HE - 0.1, 8), { p: [x, sol + HE / 2 - 0.05, z], c: C.MAR, jit: 0.02 });
        PRAT.cadre(col, x0 + 0.1, x1 - 0.1, z0 + 0.1, z1 - 0.1, 0.45, yr);
      }
      // ---- le jardin d'hiver (niveau 5) : la verrière lumineuse, les jardinières, les cyprès et les fleurs, le banc
      const ja = PCS.find(q => q.k === 'ja');
      if (ja) {
        const x0 = ja.x0 + 0.6,
          x1 = ja.x1 - 0.6,
          xm = (x0 + x1) / 2;
        a.add(K.box(x1 - x0, 0.08, ZCI - ZBI - 1.2), {
          p: [xm, sol + HE - 0.15, (ZBI + ZCI) / 2],
          c: 0xdff4ff,
          c2: 0xffffff,
          ch: 'g',
          jit: 0
        });
        for (const x of [x0 + 1.0, x1 - 1.0]) {
          const z0 = ZBI + 0.9,
            z1 = zd0 - 0.6;
          a.add(K.box(1.4, 0.6, z1 - z0), { p: [x, sol + 0.3, (z0 + z1) / 2], c: C.MARD, jit: 0 });
          a.add(K.box(1.2, 0.08, z1 - z0 - 0.2), { p: [x, sol + 0.62, (z0 + z1) / 2], c: 0x6a4a2a, jit: 0 });
          const nc = Math.max(1, Math.round((z1 - z0) / 2.4));
          for (let k = 0; k < nc; k++) CEL.cypres(a, x, sol + 0.6, z0 + ((z1 - z0) * (k + 0.5)) / nc, 1.1);
          for (let k = 0; k < 2 * nc + 2; k++)
            a.add(K.ico(0.26, 0), {
              p: [x + (k % 2 ? 0.4 : -0.4), sol + 0.8, z0 + 0.3 + ((z1 - z0 - 0.6) * k) / (2 * nc + 1)],
              c: FLE[k % 4],
              ch: 'g',
              jit: 0.12
            });
          colMur(col, x, z0, x, z1, 0.8, yr);
        }
        a.add(K.box(Math.min(2.4, x1 - x0 - 3.6), 0.5, 0.7), { p: [xm, sol + 0.45, ZBI + 0.8], c: C.BOIS, jit: 0 });
      }
      // ---- la chambre : une armoire contre le mur du fond
      const chp = PCS.find(q => q.k === 'ch');
      if (chp && chp.x1 - chp.x0 > 7) {
        const x = chp.x1 - 1.0;
        a.add(K.box(1.4, 2.6, 0.8), { p: [x, sol + 1.3, ZBI + 0.45], c: C.BOISD, c2: C.BOIS, jit: 0.02 });
        a.add(K.box(0.06, 2.2, 0.82), { p: [x, sol + 1.3, ZBI + 0.46], c: C.DOR, ch: 's', jit: 0 });
        PRAT.rond(col, x, ZBI + 0.5, 0.8, yr);
      }
      appParts.push({ name: 'app' + i, b: a, parent: 'body' });
      // ---- praticable : le plancher, le seuil de la porte de la tour, celui de la porte-fenêtre, le balcon ; les murs, le balcon
      PRAT.sol(marche, -XI, XI, ZBI, ZCI, sol);
      PRAT.sol(marche, -DW / 2 - 0.1, DW / 2 + 0.1, ZB - 1.0, ZBI + 0.1, sol);
      PRAT.sol(marche, -1.4, 1.4, ZCI - 0.1, ZC + 0.1, sol);
      PRAT.sol(marche, -XC - 0.5, XC + 0.5, ZC, ZC + 2.5, sol);
      colMur(col, -XC, ZB + 0.3, XC, ZB + 0.3, 0.9, yr, [[XC - DW / 2, XC + DW / 2]]);
      colMur(col, -XC, ZC - 0.3, XC, ZC - 0.3, 0.9, yr, [[XC - 1.3, XC + 1.3]]);
      for (const s of [-1, 1]) colMur(col, s * (XC - 0.3), ZB, s * (XC - 0.3), ZC, 0.9, yr);
      colMur(col, -XC - 0.6, ZC + 2.55, XC + 0.6, ZC + 2.55, 0.5, [Y(i) - 0.5, Y(i) + 1.6]);
      for (const s of [-1, 1])
        colMur(col, s * (XC + 0.6), ZC - 0.2, s * (XC + 0.6), ZC + 2.55, 0.5, [Y(i) - 0.5, Y(i) + 1.6]);
      etages[i] = {
        y: sol,
        col: cl,
        x0: -XI,
        x1: XI,
        z0: ZBI,
        z1: ZCI,
        balcon: [-XC - 0.5, XC + 0.5, ZC, ZC + 2.5],
        pieces: PCS.map(P => ({ k: P.k, nom: P.nom, x0: P.x0, x1: P.x1, z0: ZBI, z1: ZCI }))
      };
    }
    // ---- les deux ailes, leurs terrasses à balustres (au niveau du premier étage)
    for (const s of [-1, 1]) {
      const x0 = s > 0 ? XC : -XW,
        x1 = s > 0 ? XW : -XC;
      CEL.bloc(b, x0, x1, ZB, ZW, F, HW, Object.assign({ faces: 'fa' + (s > 0 ? 'd' : 'g'), or }, AMB));
      CEL.mur(b, s > 0 ? 'g' : 'd', ZC + 0.6, ZW, s * XC, F, HW, Object.assign({ or }, AMB));
      CEL.terrasse(b, x0 - (s > 0 ? 0 : 0.5), x1 + (s > 0 ? 0.5 : 0), ZB - 0.5, ZW + 0.5, TW, or, s > 0 ? 'dg' : 'd');
      if (s > 0) {
        CEL.balustrade(b, XW + 0.5, ZB + 3.4, XW + 0.5, ZW + 0.5, TW, or);
        CEL.balustrade(b, XC, ZC + 1, XC, ZW + 0.5, TW, or);
      } else CEL.balustrade(b, -XC, ZC + 1, -XC, ZW + 0.5, TW, or);
      CEL.plat(
        b,
        [
          [-2.2, 0],
          [2.2, 0],
          [0, 1.8]
        ],
        ZW + 0.3,
        0.5,
        { p: [(x0 + x1) / 2, TW, 0], c: C.MAR, jit: 0 }
      );
      b.add(K.oct(0.35), { p: [(x0 + x1) / 2, TW + 0.7, ZW + 0.85], c: C.DORL, ch: 's', jit: 0 });
      if (L >= 3)
        for (let i = 0; i < Math.round(2 * g); i++) {
          const z = ZC + 1.5 + ((ZW - ZC - 2) * (i + 0.5)) / Math.round(2 * g);
          b.add(K.box(0.6, 0.5, 2.4), { p: [s * (XC - 0.5), F + 1.3, z], c: C.MARD, jit: 0 });
          for (let k = 0; k < 4; k++)
            b.add(K.ico(0.28, 0), {
              p: [s * (XC - 0.55), F + 1.7, z - 0.9 + k * 0.6],
              c: FLE[(k + i) % 4],
              ch: 'g',
              jit: 0.1
            });
        }
      if (L >= 5) {
        for (const z of [ZB - 0.5, ZW + 0.5]) {
          const x = s * (XW + 0.5);
          b.add(K.box(1.2, 1.2, 1.2), { p: [x, TW + 1.9, z], c: C.MAR, jit: 0 });
          b.add(K.cyl(0.35, 0.5, 2.2, 8), { p: [x, TW + 3.6, z], c: C.MARD, c2: C.MAR, jit: 0.03 });
          b.add(K.ico(0.38, 1), { p: [x, TW + 5.0, z], c: C.MAR, jit: 0 });
          b.add(K.oct(0.3), { p: [x, TW + 5.9, z], c: C.AMB, ch: 'g', jit: 0 });
        }
        b.group({ p: [(x0 + x1) / 2, F + HW - 1.4, ZW + 0.4], s: [Math.sqrt(g), Math.sqrt(g), 1] }, q =>
          CEL.banniere(q, [0, 0, 0], 0, 3.4, 0xb5632a)
        );
      }
    }
    // niveau 3 : la pergola à la vigne (aile ouest) et le pavillon du thé (aile est)
    let topP = TW;
    if (L >= 3) {
      const x0 = -XW + 1.2,
        x1 = -XC - 1.2,
        z0 = ZB + 2 * g,
        z1 = ZW - 1.5,
        nx = 2,
        nz = Math.round(3 * g);
      for (let i = 0; i <= nx; i++)
        for (let j = 0; j <= nz; j++)
          b.add(K.cyl(0.16, 0.18, 3, 6), {
            p: [x0 + ((x1 - x0) * i) / nx, TW + 1.5, z0 + ((z1 - z0) * j) / nz],
            c: C.MAR,
            jit: 0
          });
      for (const x of [x0, x1])
        b.add(K.box(0.22, 0.2, z1 - z0 + 0.5), { p: [x, TW + 3.1, (z0 + z1) / 2], c: C.DOR, ch: 's', jit: 0 });
      const nt = Math.round((z1 - z0) / 1.4);
      for (let i = 0; i <= nt; i++)
        b.add(K.box(x1 - x0 + 0.6, 0.12, 0.12), {
          p: [(x0 + x1) / 2, TW + 3.25, z0 + ((z1 - z0) * i) / nt],
          c: C.DOR,
          ch: 's',
          jit: 0
        });
      for (let i = 0; i < Math.round(14 * g); i++) {
        const u = (i * 0.618) % 1,
          v = (i * 0.37 + 0.13) % 1;
        b.add(K.ico(0.75, 0), {
          p: [x0 + (x1 - x0) * u, TW + 3.45, z0 + (z1 - z0) * v],
          s: [1.2, 0.5, 1.2],
          c: C.VIGD,
          c2: C.VIG,
          jit: 0.15
        });
        if (i % 3 === 0)
          b.add(K.ico(0.2, 0), {
            p: [x0 + (x1 - x0) * u, TW + 2.9, z0 + (z1 - z0) * v],
            c: FLE[i % 4],
            ch: 'g',
            jit: 0.1
          });
      }
      topP = CEL.rotonde(b, { x: (XC + XW) / 2, z: ZW - 3.2 * g, R: 2.3 * g, y0: TW, h: 3.6 * Math.sqrt(g), n: 8, or });
      PRAT.rond(col, (XC + XW) / 2, ZW - 3.2 * g, 2.3 * g + 0.5, [TW - 0.5, TW + 12]);
    }
    // ---- la cour d'honneur (le bassin, les parterres, la grille dorée : niveau 2)
    const zc = (ZC + 3.2 + 1.2 * g + ZW) / 2 + 0.6 * g;
    b.add(K.box(2 * XC - 1, 0.08, ZW - ZC + 3), {
      p: [0, F + 0.04, (ZC + ZW) / 2 + 1.5],
      c: C.MARD,
      c2: C.MAR,
      jit: 0.02
    });
    b.add(K.box(pw + 0.6, 0.05, ZW - ZC + 3), { p: [0, F + 0.09, (ZC + ZW) / 2 + 1.5], c: C.MAR, jit: 0 });
    if (L >= 2) {
      const rb = 2.4 * g;
      b.add(K.cyl(rb, rb + 0.25, 0.7, 24), { p: [0, F + 0.35, zc], c: C.MARD, c2: C.MAR, jit: 0 });
      b.add(K.torus(rb, 0.12, 4, 28), { p: [0, F + 0.7, zc], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
      b.add(K.cyl(rb - 0.25, rb - 0.25, 0.1, 24), { p: [0, F + 0.62, zc], c: 0x5fd1ff, c2: 0xbff2ff, ch: 'g', jit: 0 });
      b.add(K.cyl(0.25 * g, 0.4 * g, 1.6 * g, 8), { p: [0, F + 0.8 * g + 0.3, zc], c: C.MAR, jit: 0 });
      b.add(K.cyl(1.0 * g, 0.25 * g, 0.35 * g, 12), {
        p: [0, F + 1.75 * g + 0.3, zc],
        c: C.DOR,
        c2: C.DORL,
        ch: 's',
        jit: 0
      });
      b.add(K.cyl(0.1, 0.25, 1.4 * g, 6), { p: [0, F + 2.6 * g + 0.3, zc], c: 0xbff2ff, ch: 'g', jit: 0 });
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const x = sx * (XC * 0.56),
            z = zc + sz * (ZW - ZC) * 0.2,
            wx = XC * 0.5,
            wz = (ZW - ZC) * 0.26;
          b.add(K.box(wx, 0.5, wz), { p: [x, F + 0.25, z], c: C.VIGD, c2: C.VIG, jit: 0.03 });
          const nf = Math.round(5 * g);
          for (let i = 0; i < nf; i++)
            for (let j = 0; j < 2; j++)
              b.add(K.ico(0.34, 0), {
                p: [x - wx * 0.38 + (wx * 0.76 * i) / (nf - 1), F + 0.62, z - wz * 0.22 + j * wz * 0.44],
                c: FLE[(i + j + (sx > 0 ? 1 : 0)) % 4],
                ch: 'g',
                jit: 0.12
              });
          CEL.cypres(b, x + sx * wx * 0.42, F, z + sz * wz * 0.3, 1.5 * Math.sqrt(g));
          PRAT.mur(col, x - wx / 2 + wz / 2, z, x + wx / 2 - wz / 2, z, wz / 2 + 0.2, [-3, F + 3]);
        }
      for (const s of [-1, 1]) {
        const xa = s * (pw / 2 + 1.5),
          xb2 = s * (XC - 0.4),
          n = Math.round(Math.abs(xb2 - xa) / 0.7);
        b.add(K.box(Math.abs(xb2 - xa), 0.7, 0.5), { p: [(xa + xb2) / 2, F + 0.35, ZW + 1.4], c: C.MAR, jit: 0 });
        for (let i = 0; i <= n; i++) {
          const x = xa + ((xb2 - xa) * i) / n;
          b.add(K.cyl(0.05, 0.05, 2.0, 4), { p: [x, F + 1.7, ZW + 1.4], c: C.DOR, ch: 's', jit: 0 });
          b.add(K.cone(0.1, 0.3, 4), { p: [x, F + 2.85, ZW + 1.4], c: C.DORL, ch: 's', jit: 0 });
        }
        b.add(K.box(Math.abs(xb2 - xa), 0.08, 0.08), {
          p: [(xa + xb2) / 2, F + 2.4, ZW + 1.4],
          c: C.DOR,
          ch: 's',
          jit: 0
        });
        b.add(K.box(1.2, 3.4, 1.2), { p: [xa, F + 1.7, ZW + 1.4], c: C.MAR, c2: C.BLANC, jit: 0 });
        b.add(K.box(1.4, 0.25, 1.4), { p: [xa, F + 3.5, ZW + 1.4], c: C.DOR, ch: 's', jit: 0 });
        b.add(K.oct(0.4), { p: [xa, F + 4.2, ZW + 1.4], s: [1, 1.4, 1], c: C.AMB, c2: C.AMBL, ch: 'g', jit: 0 });
        PRAT.mur(col, xa, ZW + 1.4, xb2, ZW + 1.4, 0.6, [-3, F + 3]);
      }
      PRAT.rond(col, 0, zc, rb + 0.4, [-3, F + 3]);
    }
    // ---- le grand escalier dehors (côté +X) jusqu'à la terrasse de l'aile ; les lanternes de l'allée ; le cristal (niveau 6)
    const esc = (() => {
      const rise = TW - F,
        z1 = ZB + 1.6;
      return { s: 1, xi: XW + 1.2, xb: XW + 0.5, w: 3, z0: Math.min(ZW - 1, z1 + rise * 1.5), z1, y0: F, y1: TW };
    })();
    CEL.monte(b, esc);
    for (const s of [-1, 1])
      for (let i = 0; i < Math.round(2 * g); i++)
        CEL.lanterne(b, [s * (pw / 2 + 1.5), F, ZW + 3.2 - (i + 1) * ((ZW - ZC) / (Math.round(2 * g) + 1)) - 2], or);
    if (L >= 6) CEL.cristalFl(parts, 935, [0, topB + 6, TZ], 2);
    // ---- praticable : le socle et son perron, le hall et ses deux portes, la terrasse de l'aile +X par le grand escalier ; les murs du hall, des ailes, des terrasses
    const XI0 = XI;
    PRAT.sol(marche, -(XW + 6), XW + 6, ZB - 3, ZW + 4, F);
    PRAT.perron(marche, F, 2 * XC - 2, ZW + 4);
    PRAT.sol(marche, -XI0, XI0, ZBI, ZCI, FY);
    PRAT.sol(marche, -pw / 2, pw / 2, ZCI - 0.1, ZC + 0.4, FY);
    PRAT.sol(marche, -DW / 2 - 0.1, DW / 2 + 0.1, ZB - 1.0, ZBI + 0.1, FY);
    PRAT.sol(marche, XC, XW + 0.5, ZB - 0.5, ZW + 0.5, TW);
    PRAT.monte(col, marche, esc);
    PRAT.cadre(
      col,
      -(XW + 6.6),
      XW + 6.6,
      ZB - 3.6,
      ZW + 4.6,
      1.6,
      [-3, F - 0.3],
      (x, z) => (z > ZW && Math.abs(x) < XC) || (z < ZB - 3 && Math.abs(x) < RT + 1.4)
    );
    colMur(col, -XC, ZB + 0.3, XC, ZB + 0.3, 0.9, yHall, [[XC - DW / 2, XC + DW / 2]]);
    for (const sd of [-1, 1]) colMur(col, sd * (XC - 0.3), ZB, sd * (XC - 0.3), ZC, 0.9, yHall);
    colMur(col, -XC, ZC - 0.3, XC, ZC - 0.3, 0.9, yHall, [[XC - pw / 2, XC + pw / 2]]);
    for (const sd of [-1, 1])
      PRAT.cadre(col, sd > 0 ? XC : -XW, sd > 0 ? XW : -XC, ZB + 0.5, ZW - 0.2, 1.0, [-3, TW - 0.3]);
    PRAT.cadre(
      col,
      XC + 0.5,
      XW + 0.1,
      ZB - 0.1,
      ZW + 0.1,
      0.7,
      [TW - 0.5, TW + 1.5],
      (x, z) => (x > XW - 1 && z < ZB + 3.6) || (z < ZB + 1 && x > XW - 3),
      'g'
    );
    const cheminSimple = (e, fin) => {
      const dz = Math.sign(e.z1 - e.z0),
        xc = e.xi + (e.s * e.w) / 2;
      return [
        [e.xi + e.s * 0.3, e.z0 - dz * 1.5],
        [xc, e.z0 - dz * 0.2],
        [xc, e.z1],
        [xc, e.z1 + dz * 1.1],
        [e.xb - e.s * 1.5, e.z1 + dz * 1.1],
        fin
      ];
    };
    return {
      parts: [
        { name: 'body', b },
        { name: 'dedans', b: d, parent: 'body' },
        { name: 'esc', b: es, parent: 'body' },
        {
          name: 'feu',
          b: fe,
          parent: 'body',
          pivot: [xh, FY + 0.25, ZB + 1.5],
          anim: [{ k: 'scl', axis: 'y', amp: 0.14, sp: 10 }]
        },
        { name: 'disque', b: di, parent: 'body', pivot: [lieu.phono.x, S(0) + 1.06, lieu.phono.z] }
      ]
        .concat(appParts)
        .concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      chez,
      toiles,
      mqs,
      mq: mqs[0],
      feux,
      feu: [xh, FY + 0.5, ZB + 1.9],
      devl: [XI - 1.0, FY + 1.6, zm + 1.2],
      lamp: [-pw / 2 - 1.5, FY + 2.6, ZC - 1.0],
      noms,
      col,
      marche,
      palais: {
        n: N,
        lvl: L,
        de: DE,
        he: HE,
        hall: FY,
        niv: NIV.slice(1),
        tour: { x: 0, z: TZ, r0: RN + 0.15, r1: RIN - 0.1, rm: (RN + RIN) / 2 + 0.2, al: AL },
        portes: { x: 0, zb: ZB, zbi: ZBI, zci: ZCI, zc: ZC },
        etages
      },
      porte: [0, ZW + 3],
      lab: [0, Math.max(topB, topP, T + 3.6 * g) + 3, -2],
      essai: {
        entree: (() => {
          // par la grille de la cour, autour du bassin (entre lui et les parterres), entre les colonnes du milieu du portique
          const rb = 2.4 * g,
            R1 = rb + 1.0,
            xg = (rb + 0.4 + 0.31 * XC) / 2;
          return L >= 2
            ? [
                [0, ZW + 3],
                [0, ZW + 1.4],
                [0.7 * R1, zc + 0.7 * R1],
                [xg, zc],
                [0.7 * R1, zc - 0.7 * R1],
                [0, zc - rb - 0.8],
                [0, zm]
              ]
            : [
                [0, ZW + 3],
                [0, zm]
              ];
        })(),
        esc,
        haut: TW - 0.3,
        dedans: [-XI + 2, XI - 2, ZB + 2, ZC - 2],
        chemin: cheminSimple(esc, [(XC + XW) / 2, ZB + 6 * g]),
        porte: [0, ZW + 3]
      },
      rad: 21 * g
    };
  };
  MODELS['vil.maison'] = MODELS['cel.palais'];
}
