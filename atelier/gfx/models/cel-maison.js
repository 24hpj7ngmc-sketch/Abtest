// MAQUETTE v2 (master créa, 5/12/2026) : LA MAISON CÉLESTE, GÉANTE (MODELS['cel.maison']) — chez toi : un palais de marbre chaleureux, en U autour d'une cour d'honneur.
// Son choix : un des 5 géants (≈ 90 m), et « les géants grandissent » : g = 1 + 0,2 × (niveau − 1), ≈ 42 m de large au niveau 1, ≈ 84 m au niveau 6.
// Les masses suivent g ; les détails restent à taille d'homme et se multiplient avec g (travées, fenêtres sur deux puis trois rangs, lucarnes, cheminées).
// Sa touche : la lumière ambrée de toutes les fenêtres, les cheminées qui fument, la cour et son bassin, les parterres fleuris, les jardinières,
// la pergola à la vigne, le belvédère et sa girouette d'or qui tourne. Dedans : la grande salle (cheminée, lit, table et maquette).
// On monte : le grand escalier dehors (côté +X) jusqu'aux terrasses des ailes.
// ctx.lvl (1 à 6) : 1 le corps de logis et son portique, les deux ailes à terrasse, la cheminée, les lanternes · 2 la cour : bassin, parterres, cyprès, grille dorée
//   3 la pergola à la vigne (aile ouest) et le pavillon du thé (aile est), les jardinières · 4 le belvédère à dôme et sa girouette
//   5 les lucarnes, les statues des angles, les bannières, les grandes cheminées · 6 tout l'or, le cristal qui flotte
{
  MODELS['cel.maison'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.2,
      or = L >= 6,
      coupe = +ctx.coupe === 1,
      b = K.make(931),
      parts = [];
    const F = 1.0 + 0.5 * g,
      XC = 11 * g, // demi-largeur du corps de logis
      ZB = -10 * g,
      ZC = -2.5 * g, // sa façade (au fond de la cour)
      HC = 12 * g,
      XW = 18 * g, // le bord extérieur des ailes
      ZW = 6 * g, // l'avant des ailes
      HW = 8 * g,
      FLE = [0xff7aa8, 0xffd84a, 0xb07cff, 0xff9a4a],
      AMB = { glow: C.AMB, glowl: C.AMBL },
      pw = Math.min(5.5, 3 + g),
      ph = Math.min(8.5, 4.4 + 1.6 * g);
    CEL.socle(b, 2 * XW + 12, ZW + 4 - (ZB - 3), (ZW + 4 + ZB - 3) / 2, F, 2 * XC - 2);
    // ---- le corps de logis : la grande salle, ses rangs de fenêtres ambrées ----
    const T = CEL.salle(
      b,
      Object.assign({ X: XC, zb: ZB, zf: ZC, F, H: HC, pw, ph, or, coupe, cotes: false, nf: Math.round(2 * g) }, AMB)
    );
    if (!coupe) {
      // le portique à fronton (la couleur chaude du tympan), son balcon
      const np = g >= 1.5 ? 6 : 4,
        XP = (np === 6 ? 5.2 : 3.6) * Math.sqrt(g),
        HP = Math.min(HC - 1.6, 6.2 * Math.sqrt(g) + 1.5 * (g - 1));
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
      b.add(K.oct(0.5 * g), {
        p: [0, F + HP + 0.9 + 1.0 * Math.sqrt(g), ZC + 3.4 + 1.2 * g],
        s: [1, 1, 0.4],
        c: C.AMB,
        ch: 'g',
        jit: 0
      });
      // le toit d'ardoise à deux pentes (le faîte en travers), sa crête d'or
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
      // le haut des murs de côté, au-dessus des ailes
      for (const s of [-1, 1])
        CEL.mur(
          b,
          s > 0 ? 'd' : 'g',
          ZB,
          ZC,
          s * XC,
          F + HW + 0.9,
          HC - HW - 0.9,
          Object.assign({ or, pil: false, rows: 1 }, AMB)
        );
      // les cheminées qui fument : une, puis quatre
      const CH = L >= 5 ? [-0.7, -0.25, 0.25, 0.7] : [0.55];
      const fu = K.make(932);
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
      // niveau 5 : les lucarnes du toit, côté cour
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
    // dedans : la grande cheminée (le portrait de ton héros au-dessus), le lit et ses six portraits, le coffre, la table ronde et la maquette de l'île, le phonographe, l'établi
    // (ce que le panneau de la Maison met en scène : chez, comme l'ancienne Maison) ; tout est dans la part « dedans » (pas dessinée de loin), la flamme dans « feu », le disque dans « disque »
    const FY = F + 0.12,
      d = K.make(936),
      fe = K.make(937),
      di = K.make(938),
      col = [],
      marche = [],
      XI = XC - 0.6,
      zm = (ZB + ZC) / 2,
      tx = XC * 0.45,
      pxx = XC - 2.4,
      pzz = ZB + 2.3,
      ex = XC - 2.8,
      ez = ZC - 2.4,
      bx0 = -XC + 3,
      bz0 = ZB + 3.4;
    b.add(K.box(4.5 * g, 3.6 * g, 1.0), { p: [0, F + 1.8 * g, ZB + 1.1], c: C.MAR, jit: 0 });
    CEL.plat(b, CEL.archP(1.3 * g, 0.9 * g, 8), ZB + 1.62, 0.06, { p: [0, F, 0], c: 0x3b2a2a, jit: 0 });
    fe.add(K.ico(0.6 * g, 1), {
      p: [0, FY + 0.5 * g, ZB + 1.5],
      s: [1, 1.3, 0.8],
      c: C.FEU,
      c2: C.FEUL,
      ch: 'g',
      jit: 0.08
    });
    b.add(K.box(5 * g, 0.25, 1.4), { p: [0, F + 2.6 * g, ZB + 1.3], c: C.DOR, ch: 's', jit: 0 });
    // le lit (côté −X) et le coffre au pied
    d.add(K.box(3.4, 0.7, 4.6), { p: [bx0, FY + 0.35, bz0], c: C.BOISD, jit: 0 });
    d.add(K.box(3.2, 0.4, 4.2), { p: [bx0, FY + 0.9, bz0 + 0.1], c: 0xfff4e6, jit: 0 });
    d.add(K.box(3.4, 1.6, 0.3), { p: [bx0, FY + 0.8, bz0 - 2.3], c: C.BOISD, jit: 0 });
    PRAT.mur(col, bx0, bz0 - 1.6, bx0, bz0 + 1.6, 1.3);
    const cfx = -XC + 2.4,
      cfz = Math.min(ZC - 2.2, ZB + 7.2);
    d.add(K.box(1.5, 1.0, 1.0), { p: [cfx, FY + 0.5, cfz], c: C.BOISD, c2: C.BOIS, jit: 0.03 });
    for (const k of [-0.4, 0.4])
      d.add(K.box(1.55, 1.02, 0.1), { p: [cfx, FY + 0.5, cfz + k], c: 0x5a6070, ch: 's', jit: 0 });
    d.add(K.box(1.5, 0.16, 1.0), { p: [cfx, FY + 1.1, cfz], c: C.BOIS, jit: 0 });
    for (let i = 0; i < 4 + 3 * L; i++)
      d.add(K.cyl(0.1, 0.1, 0.03, 7), {
        p: [cfx + Math.sin(i * 2.39) * 0.45, FY + 1.2 + (i % 3) * 0.02, cfz + Math.cos(i * 2.39) * 0.3],
        c: C.DORL,
        ch: 's',
        jit: 0
      });
    PRAT.rond(col, cfx, cfz, 0.9);
    // la table ronde et la maquette de l'île
    d.add(K.cyl(1.6, 1.6, 0.14, 16), { p: [tx, FY + 0.95, zm], c: C.BOIS, jit: 0 });
    d.add(K.cyl(0.25, 0.45, 0.95, 6), { p: [tx, FY + 0.48, zm], c: C.BOISD, jit: 0 });
    PRAT.rond(col, tx, zm, 1.7);
    // le phonographe (meuble, disque qui tourne, pavillon de laiton)
    d.add(K.box(0.9, 1.0, 0.8), { p: [pxx, FY + 0.5, pzz], c: C.BOISD, c2: C.BOIS, jit: 0.02 });
    d.add(K.cyl(0.4, 0.4, 0.04, 14), { p: [pxx, FY + 1.02, pzz], c: 0x2a2420, jit: 0 });
    di.add(K.cyl(0.36, 0.36, 0.03, 14), { p: [pxx, FY + 1.06, pzz], c: 0x1c1a1e, ch: 's', jit: 0 });
    di.add(K.cyl(0.12, 0.12, 0.035, 10), { p: [pxx, FY + 1.07, pzz], c: 0xc0453a, jit: 0 });
    di.add(K.box(0.08, 0.04, 0.2), { p: [pxx, FY + 1.09, pzz + 0.06], c: 0xffcf5a, jit: 0 });
    d.group({ p: [pxx + 0.3, FY + 1.1, pzz - 0.3], r: [0, 0, 1.05] }, q =>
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
    PRAT.rond(col, pxx, pzz, 0.9);
    // l'établi et sa lampe (allumée en mode dev)
    d.add(K.box(3.2, 0.14, 1.2), { p: [ex, FY + 1.0, ez], c: C.BOIS, jit: 0.02 });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        d.add(K.box(0.14, 1.0, 0.14), { p: [ex + sx * 1.45, FY + 0.5, ez + sz * 0.5], c: C.BOISD, jit: 0 });
    d.add(K.box(0.4, 0.3, 0.3), { p: [ex - 1.0, FY + 1.25, ez], c: 0x5a6070, ch: 's', jit: 0 });
    d.add(K.cyl(0.3, 0.3, 0.9, 8, { open: false }), {
      p: [ex + 0.9, FY + 1.5, ez],
      r: [0, 0, PI / 2],
      c: 0xf1e6cf,
      jit: 0
    });
    d.add(K.cyl(0.08, 0.1, 0.3, 6), { p: [ex + 1.2, FY + 1.2, ez + 0.3], c: C.DOR, ch: 's', jit: 0 });
    PRAT.mur(col, ex - 1.2, ez, ex + 1.2, ez, 0.9);
    // le grand tapis et le lustre d'ambre
    d.add(K.box(Math.min(10, XC * 0.8), 0.03, Math.min(5, (ZC - ZB) * 0.5)), {
      p: [0, FY + 0.02, zm + 0.5],
      c: 0xa82a45,
      c2: 0xc04258,
      jit: 0.02
    });
    d.add(K.torus(1.6, 0.08, 4, 20), { p: [0, F + HC - 2.2, zm], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
    d.add(K.oct(0.5), { p: [0, F + HC - 2.4, zm], s: [1, 1.4, 1], c: C.AMB, c2: C.AMBL, ch: 'g', jit: 0 });
    // les points d'où l'on regarde chaque pièce, le repère du modèle
    const CHEZ = [
        { k: 'lit', x: bx0, y: FY + 0.9, z: bz0, a: [[bx0 + 3.6, bz0]] },
        { k: 'or', x: cfx, y: FY + 0.9, z: cfz, a: [[cfx + 2.4, cfz]] },
        {
          k: 'flat',
          x: tx,
          y: FY + 1.1,
          z: zm,
          a: [
            [tx, zm + 2.2],
            [tx, zm - 2.2]
          ]
        },
        { k: 'snd', x: pxx, y: FY + 1.35, z: pzz, a: [[pxx, pzz + 1.9]] },
        { k: 'dev', x: ex, y: FY + 1.4, z: ez, a: [[ex, ez - 1.6]] }
      ],
      TOILES = [[0, F + 2.6 * g + 1.5, ZB + 1.64, 0, 1.2, 1.5]];
    for (let i = 0; i < 6; i++)
      TOILES.push([-XI + 0.03, FY + (i < 3 ? 4.0 : 2.7), bz0 - 1.4 + (i % 3) * 1.4, PI / 2, 0.84, 1.05]);
    // ---- les deux ailes, leurs terrasses à balustres ----
    const TW = F + HW + 0.9;
    if (!coupe)
      for (const s of [-1, 1]) {
        const x0 = s > 0 ? XC : -XW,
          x1 = s > 0 ? XW : -XC;
        CEL.bloc(b, x0, x1, ZB, ZW, F, HW, Object.assign({ faces: 'fa' + (s > 0 ? 'd' : 'g'), or }, AMB));
        CEL.mur(b, s > 0 ? 'g' : 'd', ZC + 0.6, ZW, s * XC, F, HW, Object.assign({ or }, AMB)); // la face sur la cour
        CEL.terrasse(b, x0 - (s > 0 ? 0 : 0.5), x1 + (s > 0 ? 0.5 : 0), ZB - 0.5, ZW + 0.5, TW, or, s > 0 ? 'dg' : 'd');
        if (s > 0) {
          CEL.balustrade(b, XW + 0.5, ZB + 3.4, XW + 0.5, ZW + 0.5, TW, or);
          CEL.balustrade(b, XC, ZC + 1, XC, ZW + 0.5, TW, or);
        } else CEL.balustrade(b, -XC, ZC + 1, -XC, ZW + 0.5, TW, or);
        // l'avant-corps de l'aile sur la cour : une porte-fenêtre et son petit fronton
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
        // niveau 3 : les jardinières sous les fenêtres de la cour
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
        // niveau 5 : les statues des angles, les bannières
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
    if (L >= 3 && !coupe) {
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
    }
    // ---- niveau 2 : la cour d'honneur ----
    const zc = (ZC + 3.2 + 1.2 * g + ZW) / 2 + 0.6 * g;
    if (!coupe) {
      b.add(K.box(2 * XC - 1, 0.08, ZW - ZC + 3), {
        p: [0, F + 0.04, (ZC + ZW) / 2 + 1.5],
        c: C.MARD,
        c2: C.MAR,
        jit: 0.02
      });
      b.add(K.box(pw + 0.6, 0.05, ZW - ZC + 3), { p: [0, F + 0.09, (ZC + ZW) / 2 + 1.5], c: C.MAR, jit: 0 });
    }
    if (L >= 2 && !coupe) {
      const rb = 2.4 * g;
      // le bassin et son jet, au milieu de la cour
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
      // les quatre parterres fleuris bordés de buis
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
        }
      // la grille dorée de la cour : piliers, lances d'or, les deux lanternes du portail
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
      }
    }
    // ---- niveau 4 : le belvédère (au fond, au milieu) et sa girouette qui tourne ----
    let topB = 0;
    if (L >= 4 && !coupe) {
      const bz = ZB - 0.6 * g,
        RB = 3.0 * g,
        HB = T + 11 * g,
        yf = [];
      for (let y = F + 3; y < HB - 5; y += 7) yf.push(y);
      topB = CEL.tour(b, {
        x: 0,
        z: bz,
        R: RB,
        y0: F,
        H: HB,
        nf: 6,
        yf,
        bands: [T, HB - 0.3].concat(yf.slice(1).map(y => y - 0.8)),
        glow: C.AMB,
        toit: 'dome',
        or
      });
      // le balcon du belvédère
      b.add(K.cyl(RB + 1.3, RB + 0.3, 0.6, 20), { p: [0, HB - 3.3, bz], c: C.MAR, jit: 0 });
      const nb = Math.round((TWO * (RB + 1.1)) / 0.85);
      for (let i = 0; i < nb; i++)
        b.add(K.cyl(0.07, 0.1, 0.85, 5), {
          p: [Math.sin((i * TWO) / nb) * (RB + 1.1), HB - 2.55, bz + Math.cos((i * TWO) / nb) * (RB + 1.1)],
          c: C.MAR,
          jit: 0
        });
      b.add(K.torus(RB + 1.1, 0.09, 4, 32), { p: [0, HB - 2.1, bz], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
      const gy = topB + 0.3,
        gs = g;
      CEL.tourne(parts, 933, 'girouette', [0, gy, bz], 'y', 0.4, q => {
        q.add(K.cyl(0.05 * gs, 0.05 * gs, 1.4 * gs, 4), { p: [0, gy + 0.4 * gs, bz], c: C.DOR, jit: 0 });
        q.add(K.box(2.0 * gs, 0.08 * gs, 0.08 * gs), { p: [0, gy + 0.8 * gs, bz], c: C.DOR, ch: 's', jit: 0 });
        q.add(K.cone(0.25 * gs, 0.6 * gs, 4), {
          p: [1.1 * gs, gy + 0.8 * gs, bz],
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
          bz - 0.03,
          0.06,
          { p: [-1.2 * gs, gy + 0.8 * gs, 0], c: C.DOR, ch: 's', jit: 0 }
        );
      });
      topB += 1.4 * gs;
    }
    // ---- le grand escalier dehors (côté +X) jusqu'à la terrasse de l'aile ; les lanternes de l'allée ----
    const esc = (() => {
      const rise = TW - F,
        z1 = ZB + 1.6;
      return { s: 1, xi: XW + 1.2, xb: XW + 0.5, w: 3, z0: Math.min(ZW - 1, z1 + rise * 1.5), z1, y0: F, y1: TW };
    })();
    CEL.monte(b, esc);
    for (const s of [-1, 1])
      for (let i = 0; i < Math.round(2 * g); i++)
        CEL.lanterne(b, [s * (pw / 2 + 1.5), F, ZW + 3.2 - (i + 1) * ((ZW - ZC) / (Math.round(2 * g) + 1)) - 2], or);
    if (L >= 6)
      CEL.cristalFl(parts, 935, [0, Math.max(topB, T + 3.6 * g + 4) + 4, L >= 4 ? ZB - 0.6 * g : (ZB + ZC) / 2], 2);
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
    // ---- praticable : le socle, la grande salle, la cour d'honneur, la terrasse de l'aile +X par le grand escalier
    PRAT.sol(marche, -(XW + 6), XW + 6, ZB - 3, ZW + 4, F);
    PRAT.perron(marche, F, 2 * XC - 2, ZW + 4);
    PRAT.sol(marche, -XI, XI, ZB + 0.6, ZC - 0.6, FY);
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
      (x, z) => z > ZW && Math.abs(x) < XC
    );
    PRAT.mur(col, -XC, ZB + 0.3, XC, ZB + 0.3, 0.9);
    for (const sd of [-1, 1]) PRAT.mur(col, sd * (XC - 0.3), ZB, sd * (XC - 0.3), ZC, 0.9);
    PRAT.mur(col, -XC, ZC - 0.3, XC, ZC - 0.3, 0.9, null, (x, z) => Math.abs(x) < pw / 2 + 0.2);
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
    {
      const np = g >= 1.5 ? 6 : 4,
        XP = (np === 6 ? 5.2 : 3.6) * Math.sqrt(g),
        zp = ZC + 3.2 + 1.2 * g;
      for (let i = 0; i < np; i++)
        PRAT.rond(col, -XP + 1 + ((2 * XP - 2) * i) / (np - 1), zp - 0.9, 0.42 * Math.pow(g, 0.7) + 0.1);
    }
    if (L >= 2) {
      const rb = 2.4 * g;
      PRAT.rond(col, 0, zc, rb + 0.4);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const wx = XC * 0.5,
            wz = (ZW - ZC) * 0.26;
          PRAT.mur(
            col,
            sx * XC * 0.56 - wx / 2 + wz / 2,
            zc + sz * (ZW - ZC) * 0.2,
            sx * XC * 0.56 + wx / 2 - wz / 2,
            zc + sz * (ZW - ZC) * 0.2,
            wz / 2 + 0.2
          );
        }
      for (const s of [-1, 1]) PRAT.mur(col, s * (pw / 2 + 1.5), ZW + 1.4, s * (XC - 0.4), ZW + 1.4, 0.6);
    }
    if (L >= 3) PRAT.rond(col, (XC + XW) / 2, ZW - 3.2 * g, 2.3 * g + 0.5, [TW - 0.5, TW + 12]);
    if (L >= 4) PRAT.rond(col, 0, ZB - 0.6 * g, 3.0 * g + 0.8);
    return {
      parts: [
        { name: 'body', b },
        { name: 'dedans', b: d, parent: 'body' },
        {
          name: 'feu',
          b: fe,
          parent: 'body',
          pivot: [0, FY + 0.25, ZB + 1.5],
          anim: [{ k: 'scl', axis: 'y', amp: 0.14, sp: 10 }]
        },
        { name: 'disque', b: di, parent: 'body', pivot: [pxx, FY + 1.06, pzz] }
      ].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      chez: CHEZ,
      col,
      marche,
      porte: [0, ZW + 3],
      lamp: [-pw / 2 - 1.5, FY + 2.6, ZC - 1.0],
      feu: [0, FY + 0.5, ZB + 1.9],
      devl: [ex + 1.2, FY + 1.6, ez + 0.3],
      mq: [tx, FY + 1.1, zm, 1.35],
      toiles: TOILES,
      lab: [0, Math.max(topB, topP, T + 3.6 * g) + 3, -2],
      essai: {
        entree: (() => {
          const rb = 2.4 * g,
            xg = (rb + 0.4 + 0.31 * XC) / 2;
          return L >= 2
            ? [
                [0, ZW + 3],
                [0, zc + rb + 1],
                [xg, zc + rb + 0.5],
                [xg, zc - rb - 0.5],
                [0, zc - rb - 0.5],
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
  MODELS['vil.maison'] = MODELS['cel.maison'];
}
