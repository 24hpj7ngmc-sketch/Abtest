// MAQUETTE v3 (master créa, 6/12/2026) : LA MAIRIE CÉLESTE (MODELS['cel.mairie']) — l'hôtel de ville des villageois.
// Sa touche : la tour de l'horloge (cadran d'or, aiguilles et engrenages qui tournent), le balcon des discours au-dessus du portique,
// Son choix : ≈ 60 m et elle grandit : g = 1 + 0,125 × (niveau − 1), ≈ 37 m au niveau 1, ≈ 55 m de large et 70 m de haut au niveau 5.
// le tympan bleu, les drapeaux. Dedans : la grande salle du conseil. On monte : l'escalier dehors (côté −X) jusqu'à la terrasse. ctx.lvl (1 à 5) :
//   1 l'hôtel de ville, le portique et son balcon, la tour et son horloge · 2 les drapeaux et les lanternes · 3 la tour monte, ses engrenages qui tournent
//   4 le beffroi à dôme et sa cloche · 5 tout l'or, le cristal qui flotte
// (géants) Praticable : col = cercles [x, z, r, y0, y1] (les hauteurs : un mur du rez-de-chaussée ne barre pas le joueur sur la terrasse), marche = sols [x0, x1, z0, z1, y0, y1] :
//   les trois gradins du socle (on les monte à pied), le perron, le sol de la salle, l'escalier du côté −X, le palier et le pont, la terrasse (toit de la salle). porte [0, ZP + 6] (le pied du perron),
//   voir : au pied de la table du conseil, dedans, Action ouvre la Mairie comme à la porte (k 'mairie', lu par boucle.js comme les affiches de la Taverne).
{
  MODELS['cel.mairie'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.125,
      or = L >= 5,
      coupe = +ctx.coupe === 1,
      b = K.make(1001),
      parts = [];
    const F = 1.0 + 0.6 * g,
      X = 11.5 * g,
      ZB = -8 * g,
      ZF = 5 * g,
      H = 9 * g,
      ZP = ZF + 3 + 2 * g,
      pw = 3.4 + 1.2 * g,
      ph = 4.8 + 1.6 * g;
    CEL.socle(b, 2 * X + 12, ZP + 3 - (ZB - 3), (ZP + 3 + ZB - 3) / 2, F, 12 * g);
    const T = CEL.salle(b, { X, zb: ZB, zf: ZF, F, H, pw, ph, nf: Math.round(3 * g), or, coupe });
    if (!coupe) {
      const XQ = 6 * g,
        HQ = Math.min(H - 0.9, 8.1 + 3 * (g - 1)),
        yp = CEL.portique(b, {
          X: XQ,
          zf: ZF,
          zp: ZP,
          F,
          H: HQ,
          n: 0, // (géants) les colonnes sont posées plus bas : les deux du milieu manquent, pour qu'on entre
          or,
          r: 0.5 * Math.pow(g, 0.7),
          hf: 0,
          fronton: false
        });
      {
        const nc = 2 * Math.round(3 * g);
        for (let i = 0; i < nc; i++)
          if (i !== nc / 2 - 1 && i !== nc / 2)
            CEL.colonne(b, [-XQ + 1 + ((2 * XQ - 2) * i) / (nc - 1), F, ZP - 0.9], HQ, 0.5 * Math.pow(g, 0.7), or);
      }
      CEL.balustrade(b, -XQ - 0.4, ZP - 0.2, XQ + 0.4, ZP - 0.2, yp - 0.1, or);
      for (const s of [-1, 1]) CEL.balustrade(b, s * (XQ + 0.4), ZF + 0.6, s * (XQ + 0.4), ZP - 0.2, yp - 0.1, or);
      CEL.terrasse(b, -X - 0.5, X + 0.5, ZB - 0.5, ZF + 0.5, T, or, 'g');
      CEL.balustrade(b, -X - 0.5, ZB + 3, -X - 0.5, ZF + 0.5, T, or);
      // le fronton bleu au-dessus de la façade
      CEL.plat(
        b,
        [
          [-8 * g, 0],
          [8 * g, 0],
          [0, 3.6 * g]
        ],
        ZF - 0.2,
        0.6,
        { p: [0, T, 0], c: C.MAR, c2: C.BLANC, jit: 0.02 }
      );
      CEL.plat(
        b,
        [
          [-7 * g, 0.3],
          [7 * g, 0.3],
          [0, 3.0 * g]
        ],
        ZF + 0.42,
        0.05,
        { p: [0, T, 0], c: C.ARD, c2: C.ARDL, jit: 0 }
      );
      for (const s of [-1, 1])
        b.add(K.box(Math.hypot(8 * g, 3.6 * g), 0.25, 0.8), {
          p: [s * 4 * g, T + 1.8 * g, ZF + 0.1],
          r: [0, 0, -s * Math.atan2(3.6, 8)],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
      b.add(K.oct(0.5 * g), { p: [0, T + 1.4 * g, ZF + 0.5], c: C.DORL, ch: 's', jit: 0 });
    }
    // dedans : la table du conseil en fer à cheval
    b.add(K.cyl(4.2 * g, 4.2 * g, 1.0, 18, { arc: PI, a0: PI / 2 }), { p: [0, F + 0.5, -3 * g], c: C.BOISD, jit: 0 });
    b.add(K.box(1.6, 2.6, 1.2), { p: [0, F + 1.3, ZB + 1.6], c: C.DOR, ch: 's', jit: 0 });
    // dedans : le tapis de la porte à la table, deux rangs de bancs de chaque côté (les villageois s'assoient pour le conseil)
    if (!coupe) {
      b.add(K.box(3.0, 0.04, ZF - 1 - -3 * g), {
        p: [0, F + 0.14, (ZF - 1 - 3 * g) / 2],
        c: 0x8e2a3c,
        c2: 0xb23b50,
        jit: 0
      });
      for (const s of [-1, 1])
        for (const z of [0.2 * g, 1.9 * g]) {
          b.add(K.box(4.4, 0.5, 0.9), { p: [s * 4.9, F + 0.4, z], c: C.BOISD, c2: C.BOIS, jit: 0 });
          b.add(K.box(4.4, 0.9, 0.14), { p: [s * 4.9, F + 0.95, z - 0.5], c: C.BOISD, jit: 0 });
        }
    }
    // la tour de l'horloge (carrée, au fond, au milieu)
    const HT = T + (L >= 3 ? 14 : 9) * g,
      TW = 5.6 * g,
      tz = ZB + TW / 2 - 0.2;
    b.add(K.box(TW, HT - T, TW), { p: [0, (HT + T) / 2, tz], c: C.MARD, c2: C.MAR, jit: 0.02 }); // posée sur le toit : la salle reste vide en dessous
    for (const y of [T, HT - 0.3])
      b.add(K.box(TW + 0.5, 0.4, TW + 0.5), { p: [0, y, tz], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    for (const f of 'fadg')
      CEL.mur(
        b,
        f,
        f === 'f' || f === 'a' ? -TW / 2 : tz - TW / 2,
        f === 'f' || f === 'a' ? TW / 2 : tz + TW / 2,
        f === 'f' ? tz + TW / 2 : f === 'a' ? tz - TW / 2 : f === 'd' ? TW / 2 : -TW / 2,
        T,
        HT - T - 0.6 - (f === 'f' ? 5.4 * g : 0),
        { or, n: 1, hw: 0.8 * Math.sqrt(g), frise: C.ARD }
      );
    // le cadran (face +Z) : couronne d'or, heures, aiguilles qui tournent
    const yc = HT - 3.2 * g,
      zc = tz + TW / 2 + 0.05;
    b.add(K.cyl(2.2 * g, 2.2 * g, 0.2, 24), { p: [0, yc, zc], r: [PI / 2, 0, 0], c: C.BLANC, jit: 0 });
    b.add(K.torus(2.25 * g, 0.2 * g, 4, 26), { p: [0, yc, zc + 0.12], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
    for (let k = 0; k < 12; k++) {
      const a = (k * TWO) / 12;
      b.add(K.box(0.14 * g, 0.4 * g, 0.06), {
        p: [Math.sin(a) * 1.8 * g, yc + Math.cos(a) * 1.8 * g, zc + 0.14],
        r: [0, 0, -a],
        c: C.NUIT,
        jit: 0
      });
    }
    CEL.tourne(parts, 1002, 'minutes', [0, yc, zc + 0.2], 'z', -0.5, q =>
      q.add(K.box(0.14 * g, 1.7 * g, 0.05), { p: [0, yc + 0.75 * g, zc + 0.2], c: C.NUIT, jit: 0 })
    );
    CEL.tourne(parts, 1003, 'heures', [0, yc, zc + 0.25], 'z', -0.05, q =>
      q.add(K.box(0.2 * g, 1.1 * g, 0.05), {
        p: [0.4 * g, yc + 0.35 * g, zc + 0.25],
        r: [0, 0, -0.8],
        c: C.DOR,
        ch: 's',
        jit: 0
      })
    );
    b.add(K.oct(0.22 * g), { p: [0, yc, zc + 0.3], c: C.VIT, ch: 'g', jit: 0 });
    // niveau 3 : les engrenages qui tournent sur les côtés de la tour
    if (L >= 3)
      for (const s of [-1, 1]) {
        const x = s * (TW / 2 + 0.2),
          y = yc - 0.4 * g;
        CEL.tourne(parts, 1004 + (s > 0 ? 1 : 0), 'eng' + (s > 0 ? 1 : 0), [x, y, tz + 0.6 * g], 'x', s * 0.7, q =>
          CEL.engrenage(q, [x, y, tz + 0.6 * g], 1.5 * g, 12, 'x')
        );
        CEL.tourne(
          parts,
          1006 + (s > 0 ? 1 : 0),
          'engp' + (s > 0 ? 1 : 0),
          [x, y - 1.6 * g, tz - 1.3 * g],
          'x',
          -s * 1.2,
          q => CEL.engrenage(q, [x, y - 1.6 * g, tz - 1.3 * g], 0.85 * g, 8, 'x')
        );
      }
    // niveau 4 : le beffroi à dôme et sa cloche ; sinon un toit pyramidal d'ardoise
    let top = HT;
    if (L >= 4) {
      for (const [dx, dz] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1]
      ])
        CEL.colonne(b, [dx * (TW / 2 - 0.5), HT, tz + dz * (TW / 2 - 0.5)], 4 * g, 0.35 * g, or);
      b.add(K.box(TW + 0.4, 0.6, TW + 0.4), { p: [0, HT + 4 * g + 0.3, tz], c: C.MAR, jit: 0 });
      const cl = K.make(1008);
      cl.add(
        K.lathe(
          [
            [0.02, 0],
            [1.1, 0],
            [1.0, 0.3],
            [0.75, 1.0],
            [0.6, 1.7],
            [0.3, 2.0],
            [0.02, 2.05]
          ].map(q => [q[0] * g, q[1] * g]),
          12
        ),
        { p: [0, HT + 1.4 * g, tz], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
      );
      parts.push({
        name: 'cloche',
        b: cl,
        parent: 'body',
        pivot: [0, HT + 3.8 * g, tz],
        anim: [{ k: 'rot', axis: 'x', amp: 0.3, sp: 1.4 }]
      });
      b.group({ p: [0, 0, tz] }, q => (top = CEL.dome(q, HT + 4 * g + 0.6, TW / 2 + 0.2, true, L < 5)));
    } else {
      b.add(K.cone(TW * 0.78, 5 * g, 4), {
        p: [0, HT + 2.5 * g, tz],
        r: [0, PI / 4, 0],
        c: C.ARD,
        c2: C.ARDL,
        jit: 0.02
      });
      b.add(K.cone(0.25, 1.4, 6), { p: [0, HT + 5 * g + 0.7, tz], c: C.DOR, ch: 's', jit: 0 });
      top = HT + 5 * g + 1.4;
    }
    // niveau 2 : les drapeaux et les lanternes
    if (L >= 2 && !coupe)
      for (const s of [-1, 1]) {
        const x = s * (X + 0.5),
          z = ZF + 0.5;
        b.add(K.cyl(0.08, 0.1, 6 * g, 6), { p: [x, T + 3 * g, z], c: C.DOR, ch: 's', jit: 0 });
        CEL.plat(
          b,
          [
            [0, 0],
            [2.6, -0.3],
            [2.6, -1.6],
            [0, -1.6]
          ].map(q => [q[0] * -s, q[1]]),
          z - 0.03,
          0.06,
          { p: [x, T + 6 * g, 0], s: [g, g, 1], c: s > 0 ? C.ARD : 0x6a3fd0, c2: s > 0 ? C.ARDL : C.VIT, jit: 0 }
        );
        for (let i = 0; i < Math.round(2 * g); i++) CEL.lanterne(b, [s * (pw / 2 + 2 + i * 4), F, ZP + 1.6], or);
      }
    // ---- (géants) praticable
    const col = [],
      marche = [],
      rd = v => +v.toFixed(2),
      cer = (x, z, r, y0, y1) => col.push([rd(x), rd(z), r, rd(y0), rd(y1)]),
      file = (x0, z0, x1, z1, r, y0, y1) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (r * 1.4)));
        for (let i = 0; i <= n; i++) cer(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r, y0, y1);
      },
      sol = (x0, x1, z0, z1, ya, yb) =>
        marche.push([rd(x0), rd(x1), rd(z0), rd(z1), rd(ya), rd(yb === undefined ? ya : yb)]),
      // des marches de hauteur h de (za, ya) à (zb, yb) : la rampe passe au milieu des marches
      rampe = (x0, x1, za, ya, zb, yb, h) =>
        za < zb ? sol(x0, x1, za, zb, ya + h / 2, yb) : sol(x0, x1, zb, za, yb, ya + h / 2);
    {
      const XQ = 6 * g,
        HQ = Math.min(H - 0.9, 8.1 + 3 * (g - 1)),
        yp = F + HQ + 0.9,
        t3 = F / 3,
        zc = (ZP + ZB) / 2,
        D = ZP - ZB + 6,
        Wd = 2 * X + 12,
        wp = pw / 2 + 0.1,
        nP = Math.max(2, Math.ceil(F / 0.35)),
        z0 = Math.min(ZP, ZB + 1.5 + (T - F) * 1.45),
        z1 = ZB + 1.5,
        nE = Math.max(6, Math.round((T - F) / 0.32));
      // les trois gradins du socle (hauteurs 1,25 t, 2,5 t, F : on les monte à pied), le sol de la salle, le perron, l'escalier, le palier, le pont, la terrasse
      sol(-Wd / 2 - 1.6, Wd / 2 + 1.6, zc - D / 2 - 1.6, zc + D / 2 + 1.6, 1.25 * t3);
      sol(-Wd / 2 - 0.8, Wd / 2 + 0.8, zc - D / 2 - 0.8, zc + D / 2 + 0.8, 2.5 * t3);
      sol(-Wd / 2, Wd / 2, zc - D / 2, zc + D / 2, F);
      sol(-X, X, ZB, ZF, F + 0.12);
      rampe(-6 * g, 6 * g, ZP + 3 + 0.75 * nP, 0, ZP + 3, F, F / nP);
      rampe(-X - 3.6, -X - 1.0, z0, F, z1, T, (T - F) / nE);
      sol(-X - 3.8, -X - 0.8, z1 - 2.2, z1, T);
      sol(-X - 1.1, -X - 0.4, z1 - 2.3, z1 + 0.1, T);
      sol(-X - 0.5, X + 0.5, ZB - 0.5, ZF + 0.5, T);
      // les murs de la salle (ne barrent que ceux qui sont dedans ou sur le socle : pas ceux qui marchent sur le toit), la porte laissée ouverte
      const w0 = F - 0.5,
        w1 = T - 0.4;
      file(-X + 0.3, ZB + 0.3, X - 0.3, ZB + 0.3, 0.9, w0, w1);
      for (const sx of [-1, 1]) {
        file(sx * (X - 0.3), ZB + 0.3, sx * (X - 0.3), ZF - 0.3, 0.9, w0, w1);
        file(sx * (X - 0.3), ZF - 0.3, sx * (wp + 0.85), ZF - 0.3, 0.9, w0, w1);
      }
      // le portique : ses colonnes
      const nc = 2 * Math.round(3 * g);
      for (let i = 0; i < nc; i++)
        if (i !== nc / 2 - 1 && i !== nc / 2)
          cer(-XQ + 1 + ((2 * XQ - 2) * i) / (nc - 1), ZP - 0.9, 1.3 * 0.5 * Math.pow(g, 0.7) + 0.1, F - 0.5, yp - 0.2);
      // la table du conseil (le demi-disque plein, sa tranche droite) et la tribune au fond
      for (let k = 0; k <= 12; k++) {
        const a = PI / 2 + (PI * k) / 12;
        cer(Math.sin(a) * 4.2 * g, -3 * g + Math.cos(a) * 4.2 * g, 0.9, F - 0.5, F + 1.6);
      }
      file(-4.2 * g, -3 * g, 4.2 * g, -3 * g, 0.9, F - 0.5, F + 1.6);
      for (const sx of [-1, 1])
        for (const z of [0.2 * g, 1.9 * g]) for (const dx of [3.3, 6.5]) cer(sx * dx, z, 0.9, F - 0.5, F + 1.6);
      // la terrasse : le garde-corps (l'escalier arrive par le pont, côté −X) et la tour de l'horloge, qui se tient sur le toit
      file(-X + 0.4, ZB - 0.5, X + 0.5, ZB - 0.5, 0.7, T - 0.4, T + 2.5);
      file(X + 0.5, ZB - 0.5, X + 0.5, ZF + 0.5, 0.7, T - 0.4, T + 2.5);
      file(-X - 0.5, ZF + 0.5, X + 0.5, ZF + 0.5, 0.7, T - 0.4, T + 2.5);
      file(-X - 0.5, ZB + 2.4, -X - 0.5, ZF + 0.5, 0.7, T - 0.4, T + 2.5);
      cer(0, tz, TW * 0.72, T - 0.4, T + 60);
      // les lanternes (niveau 2)
      if (L >= 2)
        for (const s of [-1, 1])
          for (let i = 0; i < Math.round(2 * g); i++) cer(s * (pw / 2 + 2 + i * 4), ZP + 1.6, 0.5, F - 0.5, F + 3.5);
    }
    CEL.monte(b, {
      s: -1,
      xi: -X - 1.0,
      xb: -X - 0.5,
      w: 2.6,
      z0: Math.min(ZP, ZB + 1.5 + (T - F) * 1.45),
      z1: ZB + 1.5,
      y0: F,
      y1: T
    });
    if (L >= 5) CEL.cristalFl(parts, 1010, [0, top + 3.5, tz], 1.5);
    return {
      parts: [{ name: 'body', b }].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      marche,
      porte: [0, ZP + 6],
      voir: [{ k: 'mairie', a: [0, -3 * g + 2.2], r: 3.4 }],
      lab: [0, top + 2, tz],
      rad: 18 * g
    };
  };
}
MODELS['vil.mairie'] = MODELS['cel.mairie'];
