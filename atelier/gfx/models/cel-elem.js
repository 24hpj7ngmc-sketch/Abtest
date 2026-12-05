// MAQUETTE v2 (master créa, 5/12/2026) : LE HALL DES ÉLÉMENTS CÉLESTE, GÉANT (MODELS['cel.elem']) — le grand temple rond des six éléments.
// Son choix : un des 5 géants (≈ 90 m, la taille de la Citadelle), et « les géants grandissent » : g = 1 + 0,2 × (niveau − 1), ≈ 40 m au niveau 1, ≈ 80 m au niveau 6.
// Les masses suivent g ; les détails restent à taille d'homme (marches, balustres, portes) et se multiplient avec g.
// Sa touche : la rotonde à colonnes et son grand dôme, les six obélisques des éléments (Eau, Feu, Bois, Vent, Terre, Élec) et leurs cristaux de couleur,
// la frise aux médaillons des six couleurs, les vitraux d'élément ; au sommet l'orrery : six orbes de couleur qui tournent.
// Dedans : le bassin, la colonne, le grand cristal qui tourne, les six autels. On monte : l'escalier dehors (côté +X) jusqu'à la galerie du tambour.
// ctx.lvl (1 à 6) : 1 la rotonde, la cella, le tambour, le dôme, les six obélisques · 2 les vasques de feu de couleur, les lanternes, les sphinx du perron
//   3 la galerie et la colonnade du tambour · 4 l'orrery des six orbes au sommet · 5 les bannières des éléments, les six statues-flambeaux de la galerie
//   6 tout l'or, le cristal qui flotte
{
  const PI = Math.PI;
  // ---- ce que montrent les six autels (copie de elements.js, à l'échelle du grand temple : l'anneau des autels suit g, déduit de la hauteur du sol ctx.y = F = 1,4 + 0,7 g)
  const ELK = ['eau', 'feu', 'bois', 'vent', 'terre', 'elec'],
    AA = i => PI / 6 + (i * PI) / 3,
    RCg = g => 7.5 * g,
    YT = 1.02,
    pol = (a, r) => [Math.sin(a) * r, Math.cos(a) * r],
    { PAL } = K,
    FER = PAL.iron,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL;
  const ELS = [0x3aa0ff, 0xff5a2a, 0x4fc35a, 0xbfeaff, 0xb07a3a, 0xffe14a]; // eau, feu, bois, vent, terre, élec (l'ordre des autels)
  MODELS['cel.elem'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.2,
      or = L >= 6,
      b = K.make(981),
      dd = K.make(986),
      parts = [];
    const F = 1.4 + 0.7 * g,
      RS = 17 * g,
      R = 10.5 * g,
      RC = 7.5 * g,
      H = 12 * g,
      rc = 0.62 * Math.pow(g, 0.8),
      nc = 6 * Math.round(2 * Math.sqrt(g)), // 12 colonnes, puis 18
      RE = R + rc + 0.7, // le bord de l'entablement
      ph = Math.min(10, 4.5 + 2.5 * g);
    CEL.socleRond(b, RS, F, Math.min(16, 8 + 4 * g));
    // le dallage du socle : des rayons d'or vers chaque obélisque
    for (let k = 0; k < 6; k++)
      b.add(K.box(0.3, 0.05, RS - RE - 1), {
        p: [
          Math.sin((k * TWO) / 6 + PI / 6) * (RE + RS) * 0.5,
          F + 0.02,
          Math.cos((k * TWO) / 6 + PI / 6) * (RE + RS) * 0.5
        ],
        r: [0, (k * TWO) / 6 + PI / 6, 0],
        c: C.DOR,
        ch: 's',
        jit: 0
      });
    // la cella (le mur rond), sa grande porte vers +Z, ses vitraux d'élément sur un ou deux rangs, ses pilastres
    const ns = Math.max(12, 2 * Math.round((TWO * RC) / 11));
    for (let k = 1; k < ns; k++) {
      const a0 = ((k - 0.5) * TWO) / ns;
      b.add(K.cyl(RC, RC, H, 2, { a0, arc: TWO / ns, open: true }), {
        p: [0, F + H / 2, 0],
        c: C.MARD,
        c2: C.MAR,
        jit: 0.02
      });
      b.add(K.cyl(RC - 0.6, RC - 0.6, H, 2, { a0, arc: TWO / ns, open: true }), {
        p: [0, F + H / 2, 0],
        c: C.MAR,
        jit: 0
      });
      b.add(K.box(0.7, H, 0.5), {
        p: [Math.sin(a0) * (RC + 0.1), F + H / 2, Math.cos(a0) * (RC + 0.1)],
        r: [0, a0, 0],
        c: C.MAR,
        c2: C.BLANC,
        jit: 0
      });
    }
    b.add(K.cyl(RC, RC, H - ph, 2, { a0: (-0.5 * TWO) / ns, arc: TWO / ns, open: true }), {
      p: [0, F + ph + (H - ph) / 2, 0],
      c: C.MARD,
      c2: C.MAR,
      jit: 0.02
    });
    b.add(K.torus(Math.sin(PI / ns) * RC, 0.25, 4, 16, PI), {
      p: [0, F + ph, RC * Math.cos(PI / ns) + 0.15],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    for (const s of [-1, 1])
      b.add(K.box(0.6, ph, 0.5), {
        p: [s * Math.sin(PI / ns) * RC, F + ph / 2, RC * Math.cos(PI / ns) + 0.1],
        c: C.DOR,
        c2: C.DORL,
        ch: 's',
        jit: 0
      });
    const nr = H > 14 ? 2 : 1,
      hb = (H - 2.6) / nr;
    for (let r = 0; r < nr; r++)
      for (let k = 1; k < ns; k++) {
        const a = (k * TWO) / ns,
          e = ELS[(k - 1) % 6];
        CEL.fenetre(
          b,
          [Math.sin(a) * (RC + 0.02), F + 1.7 + r * hb, Math.cos(a) * (RC + 0.02)],
          a,
          0.95,
          Math.min(4.6, hb - 3.2),
          or,
          e,
          K.mix(e, 0xffffff, 0.5)
        );
      }
    for (const y of [F + 1.0, F + H - 0.4].concat(nr > 1 ? [F + 1.0 + hb] : []))
      b.add(K.torus(RC + 0.12, 0.13, 4, 48), { p: [0, y, 0], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
    // la colonnade, l'entablement, la frise aux médaillons des six éléments
    for (let k = 0; k < nc; k++) {
      const a = ((k + 0.5) * TWO) / nc;
      CEL.colonne(b, [Math.sin(a) * R, F, Math.cos(a) * R], H, rc, or);
    }
    b.add(K.cyl(RE, RE, 1.4, 36), { p: [0, F + H + 0.7, 0], c: C.MAR, jit: 0.02 });
    b.add(K.cyl(RE - 0.25, RE - 0.25, 0.9, 36, { open: true }), {
      p: [0, F + H - 0.45, 0],
      c: C.NUIT,
      c2: C.NUITL,
      jit: 0
    });
    for (const y of [F + H + 0.05, F + H + 1.3])
      b.add(K.torus(RE + 0.05, 0.14, 4, 48), {
        p: [0, y, 0],
        r: [PI / 2, 0, 0],
        c: C.DOR,
        c2: C.DORL,
        ch: 's',
        jit: 0
      });
    const nm = nc * 2;
    for (let k = 0; k < nm; k++) {
      const a = (k * TWO) / nm;
      b.add(K.oct(0.34), {
        p: [Math.sin(a) * (RE - 0.2), F + H - 0.45, Math.cos(a) * (RE - 0.2)],
        s: [1, 1, 0.5],
        r: [0, a, 0],
        c: ELS[k % 6],
        ch: 'g',
        jit: 0
      });
      b.add(K.box(0.45, 0.32, 0.4), {
        p: [Math.sin(a + PI / nm) * (RE + 0.1), F + H + 1.5, Math.cos(a + PI / nm) * (RE + 0.1)],
        r: [0, a + PI / nm, 0],
        c: C.MAR,
        jit: 0
      });
    }
    const yG = F + H + 1.4; // le sol de la galerie
    // le tambour : au niveau 3 il monte et s'entoure de sa propre colonnade ; ses fenêtres ; puis le grand dôme
    const RT = RC + 1.2,
      hT = (L >= 3 ? 6 : 4) * g,
      nt = nc;
    b.add(K.cyl(RT, RT, hT, 32), { p: [0, yG + hT / 2, 0], c: C.MARD, c2: C.MAR, jit: 0.02 });
    for (let k = 0; k < nt; k++) {
      const a = (k * TWO) / nt;
      CEL.fenetre(
        b,
        [Math.sin(a) * (RT + 0.02), yG + 1.2, Math.cos(a) * (RT + 0.02)],
        a,
        0.7,
        Math.min(4.2, hT - 3.4),
        or
      );
      if (L >= 3)
        CEL.colonne(
          b,
          [Math.sin(a + PI / nt) * (RT + 1.5), yG, Math.cos(a + PI / nt) * (RT + 1.5)],
          hT,
          0.36 * Math.pow(g, 0.6),
          or
        );
      else
        b.add(K.box(0.6, hT, 0.4), {
          p: [Math.sin(a + PI / nt) * (RT + 0.1), yG + hT / 2, Math.cos(a + PI / nt) * (RT + 0.1)],
          r: [0, a + PI / nt, 0],
          c: C.MAR,
          jit: 0
        });
    }
    const RD = RT + (L >= 3 ? 2.1 : 0.5);
    b.add(K.cyl(RD + 0.2, RD + 0.2, 0.9, 32), { p: [0, yG + hT + 0.45, 0], c: C.MAR, jit: 0.02 });
    b.add(K.torus(RD + 0.25, 0.16, 4, 44), {
      p: [0, yG + hT + 0.15, 0],
      r: [PI / 2, 0, 0],
      c: C.DOR,
      c2: C.DORL,
      ch: 's',
      jit: 0
    });
    let top = CEL.dome(b, yG + hT + 0.9, RD - 0.2, true, false);
    // les oculus du dôme : une couronne de petits vitraux
    for (let k = 0; k < 12; k++) {
      const a = (k * TWO) / 12 + PI / 12,
        rr = (RD - 0.2) * 0.93,
        yy = yG + hT + 0.9 + (RD - 0.2) * 0.22;
      b.add(K.oct(0.4 * g), {
        p: [Math.sin(a) * rr, yy, Math.cos(a) * rr],
        s: [1, 1.4, 0.5],
        r: [0, a, 0],
        c: ELS[k % 6],
        ch: 'g',
        jit: 0
      });
    }
    // les six obélisques des éléments sur le socle : socle à gradins, fût, anneau d'or, cristal ; au niveau 2 leur vasque de feu de couleur
    ELS.forEach((col, k) => {
      const a = (k * TWO) / 6 + PI / 6,
        ro = RS - 2.4 * g,
        x = Math.sin(a) * ro,
        z = Math.cos(a) * ro,
        ho = 7 * g;
      b.group({ p: [x, F, z], r: [0, a, 0] }, q => {
        q.add(K.box(2.0 * g, 0.5, 2.0 * g), { p: [0, 0.25, 0], c: C.MARD, jit: 0 });
        q.add(K.box(1.6 * g, 0.9, 1.6 * g), { p: [0, 0.95, 0], c: C.MAR, jit: 0 });
        q.add(K.box(1.7 * g, 0.16, 1.7 * g), { p: [0, 1.45, 0], c: C.DOR, ch: 's', jit: 0 });
        q.add(K.box(1.2 * g, ho, 1.2 * g, 0.5, 0.5), { p: [0, 1.5 + ho / 2, 0], c: C.MAR, c2: C.BLANC, jit: 0.02 });
        for (const t of [0.3, 0.6])
          q.add(K.box(1.25 * g * (1 - t * 0.5), 0.2, 1.25 * g * (1 - t * 0.5)), {
            p: [0, 1.5 + ho * t, 0],
            c: C.DOR,
            ch: 's',
            jit: 0
          });
        q.add(K.oct(0.3 * g), { p: [0, 1.5 + ho * 0.45, 0.62 * g * 0.78], s: [1, 1.5, 0.4], c: col, ch: 'g', jit: 0 });
        q.add(K.oct(0.75 * g), {
          p: [0, 1.5 + ho + 1.0 * g, 0],
          s: [1, 1.6, 1],
          c: col,
          c2: K.mix(col, 0xffffff, 0.5),
          ch: 'g',
          jit: 0
        });
        q.add(K.torus(0.9 * g, 0.06 * g, 4, 16), {
          p: [0, 1.5 + ho + 1.0 * g, 0],
          r: [PI / 2, 0, 0],
          c: C.DOR,
          ch: 's',
          jit: 0
        });
      });
      if (L >= 2) {
        const xv = x * 0.82,
          zv = z * 0.82;
        b.add(K.cyl(0.3, 0.4, 1.2, 8), { p: [xv, F + 0.6, zv], c: C.MAR, jit: 0 });
        b.add(K.cyl(1.0, 0.45, 0.7, 12), { p: [xv, F + 1.5, zv], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
        b.add(K.ico(0.55, 1), { p: [xv, F + 2.2, zv], s: [1, 1.5, 1], c: col, ch: 'g', jit: 0.1 });
      }
      if (L >= 5) {
        b.group(
          { p: [Math.sin(a) * (RE + 0.2), F + H - 1.2, Math.cos(a) * (RE + 0.2)], r: [0, a, 0], s: [g, g, 1] },
          q => CEL.banniere(q, [0, 0, 0], 0, 4.2, col)
        );
        // les statues-flambeaux de la galerie
        const xs = Math.sin(a) * (RE - 1.4),
          zs = Math.cos(a) * (RE - 1.4);
        b.add(K.box(1.0, 1.0, 1.0), { p: [xs, yG + 0.5, zs], r: [0, a, 0], c: C.MAR, jit: 0 });
        b.add(K.cyl(0.3, 0.45, 2.4, 8), { p: [xs, yG + 2.2, zs], c: C.MARD, c2: C.MAR, jit: 0.03 });
        b.add(K.ico(0.32, 1), { p: [xs, yG + 3.7, zs], c: C.MAR, jit: 0 });
        b.add(K.ico(0.4, 1), {
          p: [xs + Math.sin(a) * 0.5, yG + 4.4, zs + Math.cos(a) * 0.5],
          s: [1, 1.5, 1],
          c: col,
          ch: 'g',
          jit: 0.1
        });
      }
    });
    // dedans : le bassin, la colonne, le grand cristal qui tourne, les six autels
    dd.add(K.cyl(2.6 * g, 2.8 * g, 0.7, 20), { p: [0, F + 0.35, 0], c: C.MARD, jit: 0 });
    dd.add(K.cyl(2.3 * g, 2.3 * g, 0.1, 20), { p: [0, F + 0.65, 0], c: 0x5fd1ff, ch: 'g', jit: 0 });
    dd.add(K.cyl(0.4 * g, 0.5 * g, 3.2 * g, 8), { p: [0, F + 1.6 * g + 0.3, 0], c: C.MAR, jit: 0 });
    CEL.tourne(parts, 982, 'coeur', [0, F + 5.2 * g, 0], 'y', 0.6, q =>
      q.add(K.oct(1.0 * g), { p: [0, F + 5.2 * g, 0], s: [1, 1.7, 1], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0 })
    );
    // les six autels (le socle ; ce qu'ils montrent est dans elem.autels, posé par le jeu) et leur stèle contre le mur, dans l'ordre de la boucle des faiblesses
    const RA = RC - 2.4 - 0.5 * g,
      hs = 2.1 + 0.9 * (g - 1),
      autels = [],
      col = [],
      marche = [],
      YT = 1.02;
    ELK.forEach((e, i) => {
      const a = AA(i),
        [x, z] = pol(a, RA),
        E = K.EL[e],
        ry = a + PI;
      dd.group({ p: [x, F, z], r: [0, ry, 0] }, q => {
        q.add(K.cyl(0.8, 0.86, 0.18, 6), { p: [0, 0.09, 0], c: C.MARD, jit: 0 });
        q.add(K.cyl(0.46, 0.54, 0.62, 6), { p: [0, 0.49, 0], c: C.MAR, c2: C.BLANC, jit: 0.01 });
        q.add(K.cyl(0.5, 0.5, 0.08, 6), { p: [0, 0.42, 0], c: E.main, c2: E.light, jit: 0 });
        q.add(K.cyl(0.7, 0.5, 0.2, 6), { p: [0, 0.9, 0], c: C.MARD, c2: C.BLANC, jit: 0 });
        q.add(K.torus(0.58, 0.04, 4, 12), {
          p: [0, YT, 0],
          r: [PI / 2, 0, 0],
          c: or ? C.DOR : LAI,
          c2: or ? C.DORL : LAIL,
          ch: 's',
          jit: 0
        });
        q.add(K.cyl(0.46, 0.38, 0.06, 10), { p: [0, YT - 0.02, 0], c: 0x2c2a33, jit: 0 });
        // la stèle (côté mur) et sa niche, où le symbole de l'élément s'allume
        q.add(K.box(1.0, hs, 0.24, 0.85, 1), { p: [0, hs / 2, -1.02], c: C.MARD, c2: C.BLANC, jit: 0.03 });
        q.add(K.box(0.66, 0.76, 0.06), { p: [0, hs - 0.62, -0.9], c: K.mix(C.NUIT, E.deep, 0.5), jit: 0 });
        q.add(K.box(0.82, 0.08, 0.3), {
          p: [0, hs + 0.04, -1.02],
          c: or ? C.DOR : E.main,
          c2: or ? C.DORL : E.light,
          ch: or ? 's' : 'm',
          jit: 0
        });
      });
      const ps = pol(a, RA - 0.78);
      autels.push({ e, x, z, a, ry, sy: hs - 0.62, plaque: [ps[0], F + 0.7, ps[1], ry, 0.5] });
      PRAT.rond(col, x, z, 0.78);
      const st = pol(a, RA + 1.02);
      PRAT.rond(col, st[0], st[1], 0.55);
    });
    // la balustrade de la galerie (toujours), sur l'entablement
    {
      const n = Math.round((TWO * (RE - 0.4)) / 0.85),
        rr = RE - 0.4;
      for (let i = 0; i < n; i++) {
        const a = (i * TWO) / n;
        b.add(K.cyl(0.07, 0.11, 0.85, 5), { p: [Math.sin(a) * rr, yG + 0.5, Math.cos(a) * rr], c: C.MAR, jit: 0 });
      }
      b.add(
        K.torus(rr, 0.1, 4, 56),
        Object.assign({ p: [0, yG + 1.0, 0], r: [PI / 2, 0, 0], jit: 0 }, or ? { c: C.DOR, ch: 's' } : { c: C.MAR })
      );
    }
    // l'escalier dehors (côté +X), du socle jusqu'à la galerie : une volée, puis deux quand le temple a grandi ; son embase.
    // (géants) son pont va jusqu'au bord de la galerie (dans la maquette il s'arrêtait en l'air)
    const esc = (() => {
      const rise = yG - F,
        deux = rise > 16,
        w = deux ? 3 : 2.6,
        run = deux ? (rise / 2) * 1.45 : rise * 1.3,
        xi = RE + 0.6,
        xo = xi + (deux ? 2 * w + 0.5 : w) + 0.6,
        zL = deux ? run / 2 + 1.1 : -run / 2 - 1.1;
      b.add(K.box(xo - RE + 2, F, run + 6.5), { p: [(xo + RE - 2) / 2, F / 2, -1.1], c: C.MAR, c2: C.MARD, jit: 0.02 });
      PRAT.sol(marche, RE - 2, xo, -1.1 - (run + 6.5) / 2, -1.1 + (run + 6.5) / 2, F);
      return {
        s: 1,
        xi,
        xb: Math.max(2, Math.sqrt(Math.max(0, (RE - 0.5) ** 2 - zL * zL))),
        w,
        z0: run / 2,
        z1: -run / 2,
        y0: F,
        y1: yG
      };
    })();
    CEL.monte(b, esc);
    // niveau 2 : lanternes et sphinx du perron
    if (L >= 2)
      for (const s of [-1, 1]) {
        const xp = s * (Math.min(16, 8 + 4 * g) / 2 + 1.6);
        CEL.lanterne(b, [xp, F, RS - 2], or);
        b.group({ p: [xp, F, RS - 5.5] }, q => {
          q.add(K.box(1.6, 1.0, 3.4), { p: [0, 0.5, 0], c: C.MARD, jit: 0 });
          q.add(K.box(1.1, 0.9, 2.6), { p: [0, 1.45, -0.2], c: C.MAR, c2: C.BLANC, jit: 0.03 });
          q.add(K.box(0.8, 1.3, 0.8), { p: [0, 2.1, 1.0], c: C.MAR, jit: 0.03 });
          q.add(K.ico(0.5, 1), { p: [0, 3.0, 1.1], c: C.MAR, jit: 0.02 });
          q.add(K.cone(0.5, 0.5, 4), { p: [0, 3.6, 1.1], c: C.DOR, ch: 's', jit: 0 });
          q.add(K.oct(0.2), { p: [0, 2.2, 1.45], c: C.VIT, ch: 'g', jit: 0 });
        });
      }
    // niveau 4 : l'orrery des six orbes qui tourne au sommet
    if (L >= 4) {
      const oy = top + 2.6 * g,
        ro = 4.2 * g;
      b.add(K.cyl(0.1 * g, 0.1 * g, 2.6 * g, 4), { p: [0, top + 1.3 * g, 0], c: C.DOR, jit: 0 });
      CEL.tourne(parts, 983, 'orrery', [0, oy, 0], 'y', 0.35, q => {
        q.add(K.torus(ro, 0.08 * g, 4, 40), {
          p: [0, oy, 0],
          r: [PI / 2, 0, 0],
          c: C.DOR,
          c2: C.DORL,
          ch: 's',
          jit: 0
        });
        q.add(K.torus(ro * 0.6, 0.06 * g, 4, 30), {
          p: [0, oy, 0],
          r: [PI / 2 + 0.5, 0, 0],
          c: C.DORL,
          ch: 's',
          jit: 0
        });
        ELS.forEach((col, k) => {
          const a = (k * TWO) / 6;
          q.add(K.ico(0.55 * g, 1), {
            p: [Math.sin(a) * ro, oy, Math.cos(a) * ro],
            c: col,
            c2: K.mix(col, 0xffffff, 0.4),
            ch: 'g',
            jit: 0
          });
          q.add(K.box(ro, 0.06 * g, 0.06 * g), {
            p: [(Math.sin(a) * ro) / 2, oy, (Math.cos(a) * ro) / 2],
            r: [0, a - PI / 2, 0],
            c: C.DOR,
            jit: 0
          });
        });
        q.add(K.oct(0.6 * g), { p: [0, oy, 0], c: C.DORL, ch: 's', jit: 0 });
      });
      top = oy + g;
    }
    if (L >= 6) CEL.cristalFl(parts, 985, [0, top + 4, 0], 2);
    const cheminElem = (() => {
      const e = esc,
        dz = Math.sign(e.z1 - e.z0),
        deux = (e.y1 - e.y0) / Math.abs(e.z1 - e.z0) > 0.8,
        xa = e.xi + e.w / 2,
        zL = deux ? e.z0 + 1.1 : e.z1 + dz * 1.1,
        fin = [Math.max(1, Math.sqrt(Math.max(0, (RE - 1.6) ** 2 - zL * zL))), zL];
      if (!deux) return [[e.xi + 0.3, e.z0 - dz * 1.5], [xa, e.z0 - dz * 0.2], [xa, e.z1], [xa, zL], fin];
      const xb2 = e.xi + e.w + 0.3 + e.w / 2;
      return [
        [e.xi + 0.3, e.z0 - dz * 1.5],
        [xa, e.z0 - dz * 0.2],
        [xa, e.z1 + dz * 0.5],
        [xb2, e.z1 + dz * 1.1],
        [xb2, e.z0],
        [xb2, zL],
        fin
      ];
    })();
    // ---- praticable : le socle rond, la cella (porte vers +Z), la colonnade, l'escalier, la galerie du tambour
    PRAT.disque(marche, 0, 0, RS, F);
    PRAT.perron(marche, F, Math.min(16, 8 + 4 * g), RS);
    PRAT.anneau(
      col,
      0,
      0,
      RS + 0.8,
      1.6,
      [-3, F - 0.3],
      (x, z) => z > 0 && Math.abs(x) < Math.min(16, 8 + 4 * g) / 2 + 3.2 + 0.4 * (z - RS)
    );
    const ns2 = Math.max(12, 2 * Math.round((TWO * RC) / 11));
    PRAT.anneau(
      col,
      0,
      0,
      RC - 0.3,
      1.1,
      [-3, yG - 1.0],
      (x, z) => z > 0 && Math.abs(Math.atan2(x, z)) < PI / ns2 + 0.1
    );
    for (let k = 0; k < nc; k++) {
      const a = ((k + 0.5) * TWO) / nc;
      PRAT.rond(col, Math.sin(a) * R, Math.cos(a) * R, rc + 0.35, [-3, yG - 1.0]);
    }
    for (let k = 0; k < 6; k++) {
      const a = (k * TWO) / 6 + PI / 6,
        ro = RS - 2.4 * g;
      {
        const ox = Math.sin(a) * ro,
          oz = Math.cos(a) * ro,
          dz = esc.z1 - esc.z0,
          dedans =
            ox > esc.xi - 1.6 &&
            ox < esc.xi + esc.w + 1.6 &&
            oz > Math.min(esc.z0, esc.z1) &&
            oz < Math.max(esc.z0, esc.z1);
        // (géants) l'obélisque de l'est est dans l'empreinte de l'escalier : il n'arrête que celui qui marche dessous, pas celui qui monte
        PRAT.rond(col, ox, oz, 1.2 * g, [
          -3,
          dedans ? esc.y0 + ((esc.y1 - esc.y0) * (oz - esc.z0)) / dz - 1.5 : F + 9 * g
        ]);
      }
      if (L >= 2) PRAT.rond(col, Math.sin(a) * ro * 0.82, Math.cos(a) * ro * 0.82, 0.9);
    }
    PRAT.rond(col, 0, 0, 2.9 * g);
    if (L >= 2) for (const s of [-1, 1]) PRAT.rond(col, s * (Math.min(16, 8 + 4 * g) / 2 + 1.6), RS - 5.5, 1.6);
    PRAT.monte(col, marche, esc);
    PRAT.couronne(marche, 0, 0, RT + (L >= 3 ? 1.9 : 0.4), RE - 0.4, yG);
    PRAT.rond(col, 0, 0, RT + (L >= 3 ? 1.9 : 0.4), [yG - 0.5, yG + 40]);
    PRAT.anneau(
      col,
      0,
      0,
      RE - 0.5,
      0.7,
      [yG - 0.5, yG + 1.5],
      (x, z) =>
        x > 0 &&
        Math.abs(z - (Math.abs(esc.y1 - esc.y0) / Math.abs(esc.z1 - esc.z0) > 0.8 ? esc.z0 + 1.1 : esc.z1 - 1.1)) <
          3.4 <
          3
    );
    return {
      parts: [
        { name: 'body', b },
        { name: 'dedans', b: dd, parent: 'body' }
      ].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      marche,
      porte: [0, RS + 3],
      lab: [0, top + 2, 0],
      autels,
      coeur: [0, F + 5.2 * g, 0],
      yf: F,
      voir: autels.map(A => ({ k: 'autel', i: A.e, a: pol(A.a, RA - 1.4), r: 1.6 })),
      haut: top,
      essai: {
        esc,
        haut: yG - 0.3,
        dedans: [-RC * 0.6, RC * 0.6, 1, RC * 0.9],
        chemin: cheminElem,
        porte: [0, RS + 3]
      },
      rad: RS + 2
    };
  };
  MODELS['vil.elem'] = MODELS['cel.elem'];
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
    const gg = Math.max(1, ((Number.isFinite(+ctx.y) ? +ctx.y : 2.1) - 1.4) / 0.7),
      RA = RCg(gg) - 2.4 - 0.5 * gg,
      YH = 5.2 * gg,
      ORB = 1.7 * gg + 0.2;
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
          b.add(K.oct(0.05), {
            p: [Math.sin(t) * 0.6, YT + 0.05, Math.cos(t) * 0.6],
            s: [1, 1.3, 1],
            c: k < L ? E.main : 0x5a5662,
            c2: k < L ? E.glow : 0x6e6a76,
            ch: k < L ? 'g' : 'm',
            jit: 0
          });
        }
        if (L < 0) {
          // scellé : le couvercle, deux bandes de fer croisées, le sceau de bronze à l'avant ; la niche de la stèle fermée d'une dalle et d'une chaîne
          b.add(K.cyl(0.5, 0.53, 0.14, 8), { p: [0, YT + 0.07, 0], c: 0x8d8796, c2: 0xa7a1b0, jit: 0.04 });
          for (const r of [PI / 4, -PI / 4])
            b.add(K.box(1.12, 0.05, 0.09), { p: [0, YT + 0.15, 0], r: [0, r, 0], c: FER, ch: 's', jit: 0 });
          b.add(K.cyl(0.13, 0.13, 0.05, 10), {
            p: [0, YT + 0.05, 0.53],
            r: [PI / 2, 0, 0],
            c: LAI,
            c2: LAIL,
            ch: 's',
            jit: 0
          });
          b.add(K.box(0.04, 0.09, 0.03), { p: [0, YT + 0.04, 0.565], c: 0x1e1a16, jit: 0 });
          b.add(K.box(0.6, 0.7, 0.06), { p: [0, SY, -0.86], c: 0x77727f, c2: 0x8f8a99, jit: 0.04 });
          for (let k = 0; k < 7; k++)
            b.add(K.torus(0.05, 0.014, 3, 6), {
              p: [-0.3 + k * 0.1, SY + 0.05 - 0.06 * Math.sin((k / 6) * PI), -0.81],
              r: [0, k % 2 ? PI / 2 : 0, 0],
              c: FER,
              ch: 's',
              jit: 0
            });
          return;
        }
        // ouvert : le symbole s'allume dans la niche de la stèle ; la lumière qui monte de l'autel (canal additif, plus vive avec la maîtrise)
        SH.motif(b, e, { p: [0, SY - 0.28, -0.84], s: 0.85 });
        if (L === 0) {
          b.add(K.ico(0.07, 0), { p: [0, YT + 0.03, 0], c: E.dark, c2: E.main, ch: 'g', jit: 0 });
          return;
        }
        b.add(K.cyl(0.3, 0.44, 2.4, 8, { open: true }), {
          p: [0, YT + 1.25, 0],
          c: K.mix(0x000000, E.light, 0.08 + 0.22 * f),
          c2: 0x000000,
          ch: 'x',
          jit: 0
        });
        if (e === 'feu') {
          // le feu : une grande flamme qui grandit, des langues autour, des braises qui flottent
          SH.flame(b, { p: [0, YT, 0], s: 0.6 + 1.0 * f });
          const n = L >= 4 ? Math.min(7, L - 2) : 0;
          for (let k = 0; k < n; k++) {
            const t = (k * 2 * PI) / n,
              h = 0.25 + 0.25 * f;
            b.add(K.cone(0.07, h, 5), {
              p: [Math.sin(t) * 0.32, YT + h / 2, Math.cos(t) * 0.32],
              r: [0.2 * Math.cos(t), t, -0.2 * Math.sin(t)],
              c: E.main,
              c2: E.glow,
              ch: 'g',
              jit: 0
            });
          }
          if (L >= 6)
            for (let k = 0; k < L - 3; k++)
              fl.add(K.ico(0.03, 0), {
                p: [x + Math.sin(k * 2.4) * 0.35, YF + YT + 0.7 + ((k * 0.37) % 1) * 0.9, z + Math.cos(k * 2.4) * 0.35],
                c: E.light,
                c2: E.glow,
                ch: 'g',
                jit: 0
              });
        } else if (e === 'eau') {
          // l'eau : la coupe pleine, un jet qui monte, des gouttes qui flottent autour, puis un globe d'eau
          b.add(K.cyl(0.42, 0.42, 0.04, 10), { p: [0, YT + 0.02, 0], c: E.main, c2: E.light, ch: 's', jit: 0 });
          const h = 0.3 + 0.9 * f;
          b.add(K.cone(0.06 + 0.04 * f, h, 6), { p: [0, YT + h / 2, 0], c: E.light, c2: E.glow, ch: 'x', jit: 0 });
          for (let k = 0; k < 2 + Math.ceil(L / 2); k++) {
            const t = k * 2.4,
              r = 0.28 + 0.1 * (k % 3);
            fl.add(K.sph(0.035 + 0.015 * (k % 2), 6, 4), {
              p: [x + Math.sin(t) * r, YF + YT + 0.3 + ((k * 0.41) % 1) * (0.4 + 0.6 * f), z + Math.cos(t) * r],
              c: E.light,
              c2: E.glow,
              ch: 's',
              flat: false,
              jit: 0
            });
          }
          if (L >= 6)
            fl.add(K.sph(0.08 + 0.008 * L, 10, 7), {
              p: [x, YF + YT + 1.05 + 0.3 * f, z],
              c: E.main,
              c2: E.glow,
              ch: 's',
              flat: false,
              jit: 0
            });
        } else if (e === 'bois') {
          // la nature : une pousse (niv. 1 à 2), puis un arbuste qui grandit, des fleurs (niv. 5), une couronne de feuillage (niv. 8)
          if (L <= 2) SH.leaf(b, { p: [0, YT, 0], s: 0.9 + 0.3 * L });
          else {
            const h = 0.35 + 0.85 * f;
            b.add(
              K.tube(
                K.curve(
                  [
                    [0, YT, 0],
                    [0.05, YT + h * 0.4, 0.03],
                    [-0.04, YT + h * 0.75, -0.02],
                    [0, YT + h, 0]
                  ],
                  6
                ),
                [0.07, 0.06, 0.05, 0.045, 0.035, 0.028, 0.02],
                5
              ),
              { c: PAL.barkD, c2: PAL.bark, jit: 0.05 }
            );
            const n = 1 + Math.floor(L / 2);
            for (let k = 0; k < n; k++) {
              const t = k * 2.4,
                r = k ? 0.16 + 0.03 * k : 0,
                s = 0.16 + 0.12 * f - 0.01 * k;
              b.add(K.ico(s, 1), {
                p: [Math.sin(t) * r, YT + h + 0.02 - 0.05 * k, Math.cos(t) * r],
                c: k % 2 ? E.dark : E.main,
                c2: E.light,
                jit: 0.08
              });
            }
            if (L >= 5)
              for (let k = 0; k < L - 2; k++)
                b.add(K.ico(0.04, 0), {
                  p: [Math.sin(k * 1.9) * 0.24, YT + h - 0.05 + 0.1 * Math.cos(k), Math.cos(k * 1.9) * 0.24],
                  c: [0xff9ad0, 0xfff1a0, 0xffffff][k % 3],
                  ch: 'g',
                  jit: 0
                });
            if (L >= 8)
              for (let k = 0; k < 8; k++)
                b.add(
                  K.prism(
                    [
                      [0, -0.1],
                      [0.06, 0],
                      [0, 0.12],
                      [-0.06, 0]
                    ],
                    0.02
                  ),
                  {
                    p: [Math.sin((k * PI) / 4) * 0.5, YT + 0.04, Math.cos((k * PI) / 4) * 0.5],
                    r: [-1.2, (k * PI) / 4, 0],
                    c: E.main,
                    c2: E.light,
                    jit: 0
                  }
                );
          }
        } else if (e === 'terre') {
          // la terre : des éclats de roche qui sortent de la coupe, de plus en plus grands, une gemme d'ambre, des pierres qui flottent autour
          SH.crystal(b, { p: [0, YT - 0.02, 0], s: 0.7 + 0.9 * f });
          for (let k = 0; k < L; k++) {
            const t = k * 2.4 + 0.5,
              r = 0.42 + 0.06 * (k % 3);
            fl.add(K.rock(0.06 + 0.012 * L, 70 + k, 0), {
              p: [x + Math.sin(t) * r, YF + YT + 0.35 + ((k * 0.43) % 1) * (0.3 + 0.6 * f), z + Math.cos(t) * r],
              c: E.dark,
              c2: E.main,
              jit: 0.08
            });
          }
          if (L >= 5)
            fl.add(K.oct(0.08 + 0.01 * L), {
              p: [x, YF + YT + 0.9 + 0.4 * f, z],
              s: [1, 1.5, 1],
              c: 0xffb347,
              c2: 0xffe0a0,
              ch: 'g',
              jit: 0
            });
        } else if (e === 'elec') {
          // l'élec : une bobine de cuivre qui monte, une sphère lumineuse, des éclairs qui en jaillissent
          const n = 2 + Math.floor(L / 3);
          for (let k = 0; k < n; k++)
            b.add(K.torus(0.16 - 0.012 * k, 0.035, 4, 10), {
              p: [0, YT + 0.06 + k * 0.08, 0],
              r: [PI / 2, 0, 0],
              c: LAI,
              c2: LAIL,
              ch: 's',
              jit: 0
            });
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
            b.group({ p: [0, yo, 0], r: [0, t, 0] }, b =>
              b.add(K.prism(Z, 0.03), {
                p: [0, 0, 0.02],
                r: [-0.9, 0, 0],
                s: [s, s, s],
                c: E.main,
                c2: E.glow,
                ch: 'g',
                jit: 0
              })
            );
          }
        } else {
          // le vent : un tourbillon d'anneaux qui s'évasent en montant (pièce « vortex », il tourne), des plumes qui volent
          const n = 2 + Math.round(L * 0.6),
            h = 0.4 + 1.0 * f;
          for (let k = 0; k < n; k++) {
            const u = k / Math.max(1, n - 1),
              r = 0.1 + 0.32 * u * (0.6 + 0.4 * f);
            vo.add(K.torus(r, 0.022, 3, 12), {
              p: [x, YF + YT + 0.08 + u * h, z],
              r: [PI / 2 + 0.25 * Math.sin(k * 1.7), 0, 0.25 * Math.cos(k * 1.3)],
              c: E.main,
              c2: E.glow,
              ch: 'g',
              jit: 0
            });
          }
          for (let k = 0; k < Math.floor(L / 2); k++)
            vo.add(
              K.prism(
                [
                  [0, -0.08],
                  [0.03, 0],
                  [0, 0.08],
                  [-0.03, 0]
                ],
                0.01
              ),
              {
                p: [x + Math.sin(k * 2.2) * 0.38, YF + YT + 0.3 + ((k * 0.37) % 1) * h, z + Math.cos(k * 2.2) * 0.38],
                r: [0.4 * k, k, 1.2],
                c: 0xffffff,
                c2: E.light,
                ch: 'g',
                jit: 0
              }
            );
        }
      });
      // l'éclat de l'élément dans l'orbite du cœur : sa couleur s'il est ouvert, de la pierre grise s'il est scellé
      const [ox, oz] = pol(a, ORB);
      orb.add(K.oct(0.11), {
        p: [ox, YF + YH, oz],
        s: [1, 1.9, 1],
        c: L >= 0 ? E.main : 0x6e6a76,
        c2: L >= 0 ? E.glow : 0x8a8692,
        ch: L >= 0 ? 'g' : 'm',
        jit: 0
      });
    });
    orb.add(K.torus(ORB, 0.015, 3, 40), { p: [0, YF + YH, 0], r: [PI / 2, 0, 0], c: 0x9c8cd8, ch: 'x', jit: 0 });
    const parts = [
      { name: 'body', b },
      {
        name: 'flotte',
        b: fl,
        parent: 'body',
        pivot: [0, YF + 1.5, 0],
        anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.6 }]
      },
      {
        name: 'orbite',
        b: orb,
        parent: 'body',
        pivot: [0, YF + YH, 0],
        anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.7 }]
      }
    ];
    // le tourbillon tourne autour de l'axe de l'autel du Vent
    if (ma.vent > 0) {
      const [x, z] = pol(AA(ELK.indexOf('vent')), RA);
      parts.push({
        name: 'vortex',
        b: vo,
        parent: 'body',
        pivot: [x, YF + YT, z],
        anim: [{ k: 'rot', axis: 'y', spin: true, sp: 2.4 }]
      });
    }
    return { parts, bake: {}, ma };
  };
}
