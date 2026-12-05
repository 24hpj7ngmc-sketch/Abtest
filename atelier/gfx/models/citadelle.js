// LA CITADELLE DES PORTAILS (MODELS['set.citadelle']) : remparts ronds avec la grande porte, chemin de ronde à parapets, la tour et son cristal violet, deux colonnes de lumière,
// et ce que l'évolution ajoute (ctx.lvl 1 à 6) : 2 créneaux · 3 quatre tours d'angle à toit bleu + anneau doré · 4 anneau plus grand · 5 bannières · 6 gros cristal, flèches, porte dorée.
// Toutes les mesures viennent de CITPLAN (citadelle-plan.js). Origine = centre de la place, au sol, la porte vers +Z. Les portails ne sont pas dessinés ici (l'île les pose).
// Recette : parts body (pierre, or, fenêtres, colonnes), cristal (tourne), anneau (tourne, niveau 3+), monte1 / monte2 (anneaux de lumière des colonnes, montent et descendent).
// En plus : lueur [0, y, 0] (centre du cristal), cristal {part, p, h}, anneau {part, p, R} (ou null).
// MODELS['apercu.citadelle'] : la Citadelle avec ses portails et un sol d'herbe, pour les maquettes seulement (ctx.lvl, ctx.n).
{
  const { PAL } = K,
    PI = Math.PI,
    PIERRE = 0xa9aab8,
    PIERRED = 0x80818f,
    PIERREL = 0xc6c7d4,
    BLEU = 0x3f5d8a,
    BLEUD = 0x2c4468,
    VIOLET = 0xb07cff,
    ARETE = 0xeadcff,
    OR = 0xe3a92f,
    ORL = 0xffd25a,
    FEN = 0xffd36b;
  // un secteur d'anneau (trapèze du plan XZ) de r0 à r1, de l'angle a0 à a1 (a depuis +Z vers +X), de y0 sur une hauteur h
  const secteur = (b, r0, r1, a0, a1, y0, h, o) =>
    b.add(
      K.prism(
        [
          [r0 * Math.sin(a0), r0 * Math.cos(a0)],
          [r1 * Math.sin(a0), r1 * Math.cos(a0)],
          [r1 * Math.sin(a1), r1 * Math.cos(a1)],
          [r0 * Math.sin(a1), r0 * Math.cos(a1)]
        ],
        h,
        { y0 }
      ),
      o
    );
  // polygone vu de face [[x, y], …] extrudé en z, de z0 vers l'avant sur d (comme bloc1 de monde.js)
  const bloc = (b, poly, z0, d, o) => b.add(K.prism(poly.map(p => [p[0], -p[1]]), d, { y0: z0 }), Object.assign({ r: [PI / 2, 0, 0] }, o));
  const arc = (cx, cy, r, t0, t1, n) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    return o;
  };
  // tour d'angle (une seule fois, recopiée aux quatre coins) : fût, corbeau, toit bleu ; flèche dorée si or
  const tourCoin = or => {
    const t = K.make(77),
      R = 3,
      HB = 14.5;
    t.add(K.cyl(R + 0.5, R + 0.7, 1.2, 14), { p: [0, 0.6, 0], c: PIERRED, jit: 0.04 });
    for (let k = 0; k < 6; k++) t.add(K.cyl(R - k * 0.03, R - k * 0.03 + 0.03, 2.2, 14), { p: [0, 1.2 + 1.1 + k * 2.2, 0], c: K.shade(k % 2 ? PIERRE : PIERRED, 0.95 + t.rnd() * 0.1), jit: 0.04 });
    for (const y of [5, 9.5]) for (let j = 0; j < 3; j++) {
      const a = (j * 2 * PI) / 3 + 0.5;
      t.group({ p: [Math.sin(a) * R * 0.97, y, Math.cos(a) * R * 0.97], r: [0, a, 0] }, t => {
        t.add(K.box(0.9, 1.6, 0.4), { c: PIERREL, jit: 0.03 });
        t.add(K.box(0.55, 1.2, 0.5), { p: [0, 0, 0.05], c: FEN, ch: 'g', jit: 0 });
      });
    }
    t.add(K.cyl(R + 0.8, R, 1.3, 14), { p: [0, HB, 0], c: PIERREL, jit: 0.03 }); // corbeau
    t.add(K.cone(R + 1.0, 5.6, 14), { p: [0, HB + 0.65 + 2.8, 0], c: BLEUD, c2: BLEU, jit: 0.05 }); // toit bleu
    t.add(K.cyl(R + 1.05, R + 1.05, 0.25, 14), { p: [0, HB + 0.8, 0], c: or ? OR : PIERRED, ch: or ? 's' : 'm' });
    if (or) {
      t.add(K.cone(0.28, 3.6, 6), { p: [0, HB + 6.25 + 1.8, 0], c: OR, c2: ORL, ch: 's', jit: 0 });
      t.add(K.sph(0.45, 8, 6), { p: [0, HB + 6.25, 0], c: ORL, ch: 's', flat: false, jit: 0 });
    }
    return t;
  };
  MODELS['set.citadelle'] = ctx => {
    if (ctx.style !== 'pierre') return celeste(ctx);
    const lvl = Math.max(1, Math.min(6, Math.round(+ctx.lvl) || 1)),
      P = CITPLAN(2, lvl),
      { Rin, Rout, H, porte } = P,
      b = K.make(401),
      TWO = 2 * PI,
      N = Math.round(48 * P.s),
      da = TWO / N,
      HW = H - 0.12, // hauteur du mur sous les dalles
      NC = 6; // assises
    // ---- remparts : six assises de secteurs, sauf aux quatre secteurs de la porte (±15°)
    for (let c = 0; c < NC; c++)
      for (let i = 0; i < N; i++) {
        if (i < 2 || i > N - 3) continue;
        const k = (i + c) % 2 ? 0.05 : 0,
          h = HW / NC;
        secteur(b, Rin - k, Rout + k, i * da, (i + 1) * da, c * h, h, { c: K.mix(PIERRED, PIERRE, c / (NC - 1)), jit: 0.05, ao: 0.1 });
      }
    // ---- la grande porte : deux piliers, un linteau en arche, un encadrement plus clair
    const aI = Math.asin(porte.w / 2 / Rin),
      aO = Math.asin(porte.w / 2 / Rout);
    for (const sd of [1, -1]) {
      const pts = [];
      for (let i = 0; i <= 3; i++) {
        const a = aI + ((2 * da - aI) * i) / 3;
        pts.push([sd * Rin * Math.sin(a), Rin * Math.cos(a)]);
      }
      for (let i = 3; i >= 0; i--) {
        const a = aO + ((2 * da - aO) * i) / 3;
        pts.push([sd * Rout * Math.sin(a), Rout * Math.cos(a)]);
      }
      b.add(K.prism(pts, HW), { c: PIERRE, c2: PIERRE, jit: 0.05, ao: 0.1 });
    }
    const hw = porte.w / 2,
      cy = porte.h - hw; // centre de l'arc
    bloc(b, arc(0, cy, hw, PI, 0, 10).concat([[hw, HW], [-hw, HW]]), 19.2, 5.4, { c: PIERRE, jit: 0.05 });
    const or6 = lvl >= 6,
      cf = or6 ? OR : PIERREL,
      fr = arc(0, cy, hw + 0.7, PI, 0, 10).concat([[hw + 0.7, 0], [hw, 0]], arc(0, cy, hw, 0, PI, 10), [[-hw, 0], [-hw - 0.7, 0]]);
    bloc(b, fr, Rout - 0.6, 1.1, { c: cf, ch: or6 ? 's' : 'm', jit: 0.03 });
    bloc(b, fr, Rin - 0.6, 1.1, { c: cf, ch: or6 ? 's' : 'm', jit: 0.03 });
    b.add(K.box(1.2, 1.1, 1.2, 0.8, 0.8), { p: [0, porte.h + 0.9, Rout - 0.1], c: or6 ? ORL : PIERREL, ch: or6 ? 's' : 'm' }); // clef de voûte
    if (or6) {
      b.add(K.oct(0.5), { p: [0, porte.h + 1.9, Rout + 0.1], s: [0.8, 1.1, 0.8], c: VIOLET, ch: 's' });
      for (const sd of [1, -1]) b.add(K.box(0.5, 2.2, 0.5), { p: [sd * (hw + 1.4), 1.1, Rout - 0.3], c: OR, c2: ORL, ch: 's' }); // pilastres dorés
      bloc(b, [[-hw - 1.2, porte.h + 0.2], [hw + 1.2, porte.h + 0.2], [hw + 1.2, porte.h + 0.5], [-hw - 1.2, porte.h + 0.5]], Rout - 0.45, 0.8, { c: OR, ch: 's' }); // bandeau d'or
    }
    // ---- le chemin de ronde : dalles sur tout l'anneau (deux bandes), parapets
    for (let i = 0; i < N; i++) {
      secteur(b, Rin, 22, i * da, (i + 1) * da, HW, 0.12, { c: K.shade(PIERREL, 0.9 + ((i * 7) % 5) * 0.03), jit: 0.03 });
      secteur(b, 22, Rout, i * da, (i + 1) * da, HW, 0.12, { c: K.shade(PIERREL, 0.88 + ((i * 3) % 5) * 0.03), jit: 0.03 });
    }
    // parapet intérieur (muret de 1 m), ouvert au-dessus des deux colonnes (±2,2 m de part et d'autre du centre de la colonne)
    const NI = Math.round(96 * P.s),
      di = TWO / NI,
      ouvert = a => P.colonnes.some(c => Math.abs((((a - c.a + PI) % TWO) + TWO) % TWO - PI) < 2.4 / Rin);
    for (let i = 0; i < NI; i++) {
      const am = (i + 0.5) * di;
      if (ouvert(am)) continue;
      secteur(b, Rin, Rin + 0.5, i * di, (i + 1) * di, H, 1, { c: K.shade(PIERRE, 0.92 + ((i * 5) % 4) * 0.03), jit: 0.04 });
      secteur(b, Rin - 0.08, Rin + 0.58, i * di, (i + 1) * di, H + 0.95, 0.12, { c: PIERREL, jit: 0.02 });
    }
    // parapet extérieur : muret lisse au niveau 1, créneaux dès le niveau 2
    if (lvl < 2) for (let i = 0; i < NI; i++) secteur(b, Rout - 0.55, Rout, i * di, (i + 1) * di, H, 1.1, { c: K.shade(PIERRE, 0.92 + ((i * 5) % 4) * 0.03), jit: 0.04 });
    else {
      for (let i = 0; i < NI; i++) secteur(b, Rout - 0.55, Rout, i * di, (i + 1) * di, H, 0.75, { c: K.shade(PIERRE, 0.92 + ((i * 5) % 4) * 0.03), jit: 0.04 });
      const NM = Math.round(64 * P.s),
        dm = TWO / NM;
      for (let i = 0; i < NM; i++) secteur(b, Rout - 0.6, Rout + 0.05, i * dm + dm * 0.22, i * dm + dm * 0.78, H + 0.75, 0.75, { c: PIERREL, jit: 0.04 });
    }
    // ---- les colonnes de lumière : socle doré au sol et au niveau du chemin de ronde, cylindre translucide (canal x), anneaux qui montent
    for (const c of P.colonnes) {
      const x = Math.sin(c.a) * c.d,
        z = Math.cos(c.a) * c.d,
        hc = H + 3 - 0.4;
      b.add(K.cyl(c.r + 0.5, c.r + 0.65, 0.4, 16), { p: [x, 0.2, z], c: OR, c2: ORL, ch: 's', jit: 0.02 });
      b.add(K.cyl(c.r + 0.1, c.r + 0.1, 0.1, 16), { p: [x, 0.45, z], c: 0xfff0b0, ch: 'g', jit: 0 });
      b.add(K.cyl(c.r, c.r, hc, 16, { open: true }), { p: [x, 0.4 + hc / 2, z], c: 0x30245f, c2: 0x6a58b8, ch: 'x', jit: 0 });
      b.add(K.cyl(c.r * 0.5, c.r * 0.5, hc, 10, { open: true }), { p: [x, 0.4 + hc / 2, z], c: 0x2c2060, c2: 0x6a58b8, ch: 'x', jit: 0 });
      // socle de l'étage : disque doré, console de pierre dessous, passerelle jusqu'au chemin de ronde
      b.add(K.cyl(c.r + 0.35, c.r + 0.35, 0.3, 16), { p: [x, H - 0.15, z], c: OR, c2: ORL, ch: 's', jit: 0.02 });
      b.add(K.cyl(c.r + 0.1, c.r + 0.1, 0.1, 16), { p: [x, H + 0.03, z], c: 0xfff0b0, ch: 'g', jit: 0 });
      b.add(K.cyl(c.r + 0.2, 0.7, 2.2, 12), { p: [x, H - 1.4, z], c: PIERRED, c2: PIERRE, jit: 0.04 });
      b.group({ r: [0, c.a, 0] }, b => {
        const L = Rin + 0.1 - c.d;
        b.add(K.box(2.6, 0.3, L), { p: [0, H - 0.27, c.d + L / 2], c: PIERRE, jit: 0.04 });
        b.add(K.box(2.6, 0.1, L), { p: [0, H - 0.07, c.d + L / 2], c: PIERREL, jit: 0.03 });
      });
    }
    const ra = (ys, ph) => {
      const m = K.make(402 + ph);
      for (const c of P.colonnes) for (const y of ys) m.add(K.torus(c.r + 0.02, 0.09, 4, 18), { p: [Math.sin(c.a) * c.d, y, Math.cos(c.a) * c.d], r: [PI / 2, 0, 0], c: 0xe6d8ff, ch: 'g', jit: 0 });
      return m;
    };
    // ---- la tour (rayon 10 m au sol : P.tour.r)
    const h = P.tour.h,
      cH = [5.0, 6.0, 7.0, 8.0, 9.2, 11.0][lvl - 1],
      yc = h - cH / 2,
      yb = h - cH - 8,
      rr = y => 9.4 - (1.7 * y) / yb,
      a0 = -PI / 16;
    b.add(K.cyl(10.4, 10.9, 1.2, 20, { a0 }), { p: [0, 0.6, 0], c: PIERRED, jit: 0.04 });
    b.add(K.cyl(9.9, 10.4, 1.0, 20, { a0 }), { p: [0, 1.7, 0], c: PIERRE, jit: 0.04 });
    const nb = Math.round((yb - 2.2) / 2.4),
      hb = (yb - 2.2) / nb;
    for (let k = 0; k < nb; k++) {
      const y0 = 2.2 + k * hb;
      b.add(K.cyl(rr(y0 + hb), rr(y0), hb, 20, { a0 }), { p: [0, y0 + hb / 2, 0], c: K.mix(PIERRED, PIERRE, (k % 2) * 0.5 + 0.25), jit: 0.05, ao: 0.1 });
    }
    for (const f of [0.38, 0.72]) b.add(K.cyl(rr(yb * f) + 0.5, rr(yb * f) + 0.5, 0.6, 20, { a0 }), { p: [0, yb * f, 0], c: PIERREL, jit: 0.03 });
    // fenêtres éclairées (20 pans : une fenêtre tous les 2 pans, en quinconce)
    for (let k = 0, y = 8; y < yb - 4; k++, y += 6.6)
      for (let j = k % 2 ? 1 : 0; j < 20; j += 3) {
        if (j === 0 && k === 0) continue;
        const t = (j * TWO) / 20,
          ap = rr(y) * Math.cos(PI / 20);
        b.group({ p: [Math.sin(t) * ap, y, Math.cos(t) * ap], r: [0, t, 0] }, b => {
          b.add(K.box(1.9, 3.6, 0.6), { c: PIERREL, jit: 0.03 });
          b.add(K.box(1.2, 2.9, 0.8), { p: [0, 0, 0.05], c: FEN, ch: 'g', jit: 0 });
        });
      }
    // porte de la tour
    b.group({ p: [0, 2.2, rr(2.5) * Math.cos(PI / 20) - 0.2] }, b => {
      b.add(K.box(5.0, 6.4, 1.0), { p: [0, 3.2, 0.3], c: PIERREL, jit: 0.03 });
      b.add(K.box(3.4, 5.4, 1.1), { p: [0, 2.7, 0.35], c: 0x3a4249, jit: 0 });
    });
    // couronne crénelée et support du cristal
    b.add(K.cyl(10.0, 7.6, 2.2, 20, { a0 }), { p: [0, yb + 1.1, 0], c: PIERREL, jit: 0.03 });
    b.add(K.cyl(10.0, 10.0, 0.5, 20, { a0 }), { p: [0, yb + 2.45, 0], c: PIERRE, jit: 0.03 });
    for (let j = 0; j < 20; j++) {
      const t = (j * TWO) / 20;
      b.add(K.box(2.2, 1.7, 1.2), { p: [Math.sin(t) * 9.5, yb + 3.55, Math.cos(t) * 9.5], r: [0, t, 0], c: PIERREL, jit: 0.04 });
    }
    b.add(K.cyl(2.8, 4.2, 1.6, 12), { p: [0, yb + 2.7 + 0.8, 0], c: PIERRE, jit: 0.04 });
    for (let j = 0; j < 4; j++) {
      const t = (j * TWO) / 4 + PI / 4;
      b.add(K.cone(0.6, 4.6, 5), { p: [Math.sin(t) * 3.0, yb + 4.3 + 2.3, Math.cos(t) * 3.0], c: OR, c2: ORL, ch: 's', jit: 0 });
    }
    // bannières violettes à bord doré (niveau 5+)
    if (lvl >= 5)
      for (let j = 0; j < 4; j++) {
        const t = (j * TWO) / 4 + PI / 4,
          yt = yb - 2,
          bh = 11,
          ap = rr(yt) * Math.cos(PI / 20) + 0.4,
          tilt = Math.atan(1.7 / yb);
        b.group({ p: [Math.sin(t) * ap, yt, Math.cos(t) * ap], r: [0, t, 0] }, b => {
          b.add(K.cyl(0.14, 0.14, 4.2, 5), { r: [0, 0, PI / 2], c: OR, ch: 's', jit: 0 });
          b.group({ r: [-tilt, 0, 0] }, b => {
            const pg = (w, y0, y1, yp) => [[-w, y0], [w, y0], [w, y1], [0, yp], [-w, y1]];
            bloc(b, pg(1.95, -0.1, -bh, -bh - 2.2).reverse(), 0, 0.15, { c: OR, ch: 's', jit: 0 });
            bloc(b, pg(1.6, -0.45, -bh + 0.3, -bh - 1.5).reverse(), 0.03, 0.22, { c: 0x7a3fd0, c2: 0x9c62f0, jit: 0.03 });
            b.add(K.oct(0.5), { p: [0, -4.5, 0.3], s: [0.8, 1.3, 0.5], c: ORL, ch: 'g', jit: 0 });
          });
        });
      }
    // tours d'angle (niveau 3+)
    if (lvl >= 3) {
      const tc = tourCoin(lvl >= 6);
      for (const a of [PI / 4, -PI / 4, (3 * PI) / 4, (-3 * PI) / 4]) b.use(tc, { p: [Math.sin(a) * (Rout + 1.5), 0, Math.cos(a) * (Rout + 1.5)], r: [0, a, 0] });
    }
    // ---- le cristal (pièce à part, tourne) : losange allongé, arêtes claires, halo additif
    const cr = K.make(403),
      w = cH * 0.27;
    cr.group({ p: [0, yc, 0] }, cr => {
    cr.add(K.oct(1), { s: [w, cH / 2, w], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.06 });
    const V = [[0, cH / 2, 0], [w, 0, 0], [0, 0, w], [-w, 0, 0], [0, 0, -w], [0, -cH / 2, 0]];
    for (const [i, j] of [[0, 1], [0, 2], [0, 3], [0, 4], [5, 1], [5, 2], [5, 3], [5, 4], [1, 2], [2, 3], [3, 4], [4, 1]])
      cr.add(K.tube([V[i], V[j]], 0.05, 3), { c: ARETE, ch: 'g', jit: 0 });
    cr.add(K.oct(1), { s: [w * 1.35, cH * 0.62, w * 1.35], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
    });
    const parts = [
      { name: 'body', b, bake: { ground: 0.12, groundH: 0.8 } },
      { name: 'cristal', b: cr, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.5 }, { k: 'pos', axis: 'y', amp: 0.18, sp: 1.1 }] },
      { name: 'monte1', b: ra([1.7, 8.1], 0), parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 1.2, sp: 1.0 }] },
      { name: 'monte2', b: ra([4.9, 11.3], 1), parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 1.2, sp: 1.0, ph: PI }] }
    ];
    // anneau doré autour du cristal (niveau 3+), plus grand au niveau 4+ ; tourne
    let anneau = null;
    if (lvl >= 3) {
      const R = [0, 0, 2.7, 4.3, 5.0, 6.4][lvl - 1],
        an = K.make(404);
      an.group({ p: [0, yc, 0], r: [0.3, 0, 0.12] }, an => {
        an.add(K.torus(R, 0.13 + R * 0.02, 5, 28), { r: [PI / 2, 0, 0], c: OR, c2: ORL, ch: 's', jit: 0.03 });
        for (let j = 0; j < 8; j++) {
          const t = (j * TWO) / 8;
          an.add(K.oct(0.16 + R * 0.03), { p: [Math.sin(t) * R, 0, Math.cos(t) * R], c: 0xfff0b0, ch: 'g', jit: 0 });
        }
      });
      parts.push({ name: 'anneau', b: an, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: lvl >= 4 ? -0.35 : -0.5 }] });
      anneau = { part: 'anneau', p: [0, yc, 0], R };
    }
    return { parts, lueur: [0, yc, 0], cristal: { part: 'cristal', p: [0, yc, 0], h: cH }, anneau, scale: 1 };
  };

  // ====== VARIANTE CÉLESTE (ctx.style = 'celeste') : marbre blanc, colonnades, dôme doré ; mêmes mesures (CITPLAN), mêmes pièces animées ======
  const MAR = 0xf6f0e4,
    MARD = 0xddd6c9,
    DOR = 0xe6b84a,
    DORL = 0xffd970,
    VIT = 0x9c6bff;
  // une colonne (pied, fût, chapiteau) posée en p = [x, y, z], de hauteur h ; or = chapiteau doré
  const colonne = (b, p, h, r, or) => {
    b.group({ p }, b => {
      b.add(K.box(r * 2.7, 0.3, r * 2.7), { p: [0, 0.15, 0], c: MARD, jit: 0.02 });
      b.add(K.cyl(r * 0.86, r, h - 0.6, r < 0.9 ? 6 : 8, { open: true }), { p: [0, 0.3 + (h - 0.6) / 2, 0], c: MARD, c2: MAR, jit: 0.02 });
      b.add(K.box(r * 2.7, 0.3, r * 2.7), { p: [0, h - 0.15, 0], c: or ? DOR : MAR, ch: or ? 's' : 'm', jit: 0.02 });
    });
  };
  // une tourelle = petite version de la grande tour (socle, fût à vitraux, loggia à colonnes, dôme doré à nervures, lanterne) ; le petit cristal (pièce qui tourne) est ajouté à part
  // r : rayon du fût ; ht : hauteur du sommet du cristal ; renvoie { T (constructeur), yc, ct (hauteur du cristal) }
  const tourelle = (r, ht, lvl, or) => {
    const T = K.make(601 + lvl),
      TWO = 2 * PI,
      R = 1.08 * r,
      f = R / 6.9,
      Q = 1.5 * f,
      ct = 0.15 * ht,
      y4 = ht - ct - 1.8 * f - 6.4 * Q,
      y0 = 0.7,
      h1 = 0.55 * (y4 - y0),
      y1 = y0 + h1,
      nw = lvl >= 3 ? 6 : 4,
      OSx = or ? 's' : 'm',
      aw = (hw, hh, n) => [[-hw, 0], [hw, 0]].concat(arc(0, hh, hw, 0, PI, n));
    T.add(K.cyl(r * 1.22, r * 1.26, 0.4, 12), { p: [0, 0.2, 0], c: MARD, jit: 0.02 });
    T.add(K.cyl(r * 1.1, r * 1.2, 0.3, 12), { p: [0, 0.55, 0], c: MAR, jit: 0.02 });
    T.add(K.cyl(r, r, h1, 12), { p: [0, y0 + h1 / 2, 0], c: MAR, jit: 0.02 });
    const hw = 0.2 * r,
      hh = h1 * 0.45,
      ap = r * Math.cos(PI / 12);
    for (let j = 0; j < nw; j++) {
      const t = (j * TWO) / nw + PI / nw;
      T.group({ p: [Math.sin(t) * ap, y0 + h1 * 0.28, Math.cos(t) * ap], r: [0, t, 0] }, T => {
        bloc(T, aw(hw + 0.12, hh + 0.1, 4), -0.05, 0.25, { c: MARD, jit: 0.02 });
        bloc(T, aw(hw, hh, 4), 0, 0.27, { c: VIT, c2: 0xd6bcff, ch: 'g', jit: 0 });
      });
    }
    T.add(K.cyl(r * 1.16, r * 1.16, 0.5, 12), { p: [0, y1 + 0.25, 0], c: MAR, jit: 0.02 });
    if (or) T.add(K.cyl(r * 1.18, r * 1.18, 0.14, 12), { p: [0, y1 + 0.4, 0], c: DOR, ch: 's', jit: 0 });
    const yl = y1 + 0.5,
      hl = y4 - 0.7 - yl,
      nc = lvl >= 3 ? 8 : 6;
    T.add(K.cyl(r * 0.6, r * 0.6, hl, 10), { p: [0, yl + hl / 2, 0], c: K.shade(MARD, 0.8), jit: 0.02 });
    for (let j = 0; j < nc; j++) {
      const t = (j * TWO) / nc + PI / nc;
      colonne(T, [Math.sin(t) * r * 0.9, yl, Math.cos(t) * r * 0.9], hl, Math.max(0.26, 0.085 * r), or);
    }
    T.add(K.cyl(r * 1.04, r * 1.04, 0.7, 12), { p: [0, y4 - 0.35, 0], c: MAR, jit: 0.02 });
    if (or) T.add(K.cyl(r * 1.06, r * 1.06, 0.14, 12), { p: [0, y4 - 0.5, 0], c: DOR, ch: 's', jit: 0 });
    const prof = [[R, y4 - 0.1], [R * 0.99, y4 + 0.5 * Q], [R * 0.9, y4 + 1.5 * Q], [R * 0.7, y4 + 2.7 * Q], [R * 0.45, y4 + 3.5 * Q], [R * 0.2, y4 + 3.9 * Q], [0.2 * R, y4 + 4.0 * Q]];
    T.add(K.lathe(prof, 14), { c: DOR, c2: DORL, ch: 's', jit: 0.03 });
    if (lvl >= 3)
      for (let j = 0; j < 6; j++) {
        const t = (j * TWO) / 6;
        T.add(K.tube(prof.slice(1).map(q => [Math.sin(t) * (q[0] * 1.03 + 0.05), q[1] + 0.03, Math.cos(t) * (q[0] * 1.03 + 0.05)]), 0.07, 3), { c: DORL, ch: 's', jit: 0 });
      }
    T.add(K.cyl(0.2 * R, 0.24 * R, 1.6 * Q, 8), { p: [0, y4 + 4.8 * Q, 0], c: MAR, jit: 0.02 });
    T.add(K.cone(0.28 * R, 0.9 * Q, 8), { p: [0, y4 + 6.0 * Q, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
    T.add(K.sph(0.07 * R, 6, 4), { p: [0, y4 + 6.55 * Q, 0], c: DORL, ch: 'g', flat: false, jit: 0 });
    return { T, yc: ht - ct / 2, ct };
  };
  const celeste = ctx => {
    const lvl = Math.max(1, Math.min(6, Math.round(+ctx.lvl) || 1)),
      P = CITPLAN(2, lvl),
      { Rin, Rout, H, porte } = P,
      b = K.make(501),
      TWO = 2 * PI,
      NB = Math.round(36 * P.s), // nombre de travées : même largeur (≈ 4,3 m) à chaque niveau
      D10 = TWO / NB,
      HW = H - 0.12,
      or = lvl >= 2,
      E = 3 * D10 / 2 * 1; // 15° : bord de la masse de la porte
    const gold = (x, extra) => Object.assign({ c: DOR, c2: ORL, ch: 's', jit: 0.02 }, extra || {});
    // ---- rempart : socle, noyau de marbre (33 secteurs de 10°, sauf la porte), bandeau
    for (let i = 0; i < NB - 3; i++) {
      const a0 = E + i * D10,
        a1 = a0 + D10;
      secteur(b, Rin - 0.2, Rout + 0.3, a0, a1, 0, 0.8, { c: MARD, jit: 0.03 });
      secteur(b, Rin, Rout, a0, a1, 0.8, 7.5, { c: MAR, jit: 0.02 });
      secteur(b, Rin - 0.12, Rout + 0.12, a0, a1, 8.3, HW - 8.3, { c: MAR, jit: 0.02 });
      if (or) secteur(b, Rin - 0.14, Rout + 0.14, a0, a1, 8.7, 0.14, gold(0));
      const am = (a0 + a1) / 2;
      for (const [R, sg, hw] of [[Rout, 1, 1.55]]) {
        const ap = R * Math.cos(D10 / 2) + 0.02 * sg;
        b.group({ p: [Math.sin(am) * ap, 0, Math.cos(am) * ap], r: [0, am + (sg > 0 ? 0 : PI), 0] }, b => {
          bloc(b, [[-hw, 1.2], [hw, 1.2]].concat(arc(0, 5.6, hw, 0, PI, 6)), 0, 0.08, { c: K.shade(MARD, 0.9), jit: 0.02 });
        });
      }
    }
    // colonnes engagées sur les deux faces, à chaque bord de travée
    for (let j = 0; j <= NB - 3; j++) {
      const a = E + j * D10;
      colonne(b, [Math.sin(a) * (Rout - 0.2), 0.8, Math.cos(a) * (Rout - 0.2)], 7.5, 0.5, or);
    }
    // ---- la grande porte : masses de marbre, linteau en arc, encadrement, clef dorée, colonnes
    const aI = Math.asin(porte.w / 2 / Rin),
      aO = Math.asin(porte.w / 2 / Rout);
    for (const sd of [1, -1]) {
      const pts = [];
      for (let i = 0; i <= 3; i++) {
        const a = aI + ((E - aI) * i) / 3;
        pts.push([sd * Rin * Math.sin(a), Rin * Math.cos(a)]);
      }
      for (let i = 3; i >= 0; i--) {
        const a = aO + ((E - aO) * i) / 3;
        pts.push([sd * Rout * Math.sin(a), Rout * Math.cos(a)]);
      }
      b.add(K.prism(pts, HW), { c: MARD, c2: MAR, jit: 0.03 });
    }
    const hw = porte.w / 2,
      cy = porte.h - hw;
    bloc(b, arc(0, cy, hw, PI, 0, 12).concat([[hw, HW], [-hw, HW]]), Rin - 0.3, Rout - Rin + 0.1, { c: MAR, jit: 0.03 });
    const or6 = lvl >= 6,
      fr = arc(0, cy, hw + 0.6, PI, 0, 12).concat([[hw + 0.6, 0], [hw, 0]], arc(0, cy, hw, 0, PI, 12), [[-hw, 0], [-hw - 0.6, 0]]);
    bloc(b, fr, Rout - 0.6, 1.1, or6 ? gold(0) : { c: MAR, jit: 0.02 });
    bloc(b, fr, Rin - 0.6, 1.1, or6 ? gold(0) : { c: MAR, jit: 0.02 });
    b.add(K.box(1.0, 1.4, 1.2, 0.7, 0.8), { p: [0, porte.h + 0.7, Rout - 0.1], c: DOR, c2: ORL, ch: 's', jit: 0 }); // clef dorée
    b.add(K.oct(0.5), { p: [0, porte.h + 1.9, Rout + 0.1], s: [0.7, 1.0, 0.7], c: VIOLET, ch: 's' });
    // porte monumentale : arc de triomphe qui avance hors du rempart, 4 grosses colonnes, entablement, fronton à l'emblème, portes dorées, bannières
    {
      const z0 = Rout - 1.5;
      bloc(b, [[-8, 0], [-3, 0]].concat(arc(0, 4, 3, PI, 0, 10), [[3, 0], [8, 0], [8, 10.4], [-8, 10.4]]), z0, 4.5, { c: MAR, jit: 0.02 });
      bloc(b, [[-8.6, 10.4], [8.6, 10.4], [8.6, 11.5], [-8.6, 11.5]], z0, 6.3, { c: MAR, jit: 0.02 });
      if (or) bloc(b, [[-8.7, 10.9], [8.7, 10.9], [8.7, 11.15], [-8.7, 11.15]], z0, 6.4, { c: DOR, ch: 's', jit: 0 });
      bloc(b, [[-8.8, 11.5], [8.8, 11.5], [0, 15.6]], Rout + 2.4, 2.4, { c: MAR, jit: 0.02 });
      bloc(b, [[-6.6, 11.9], [6.6, 11.9], [0, 14.6]], Rout + 2.2, 2.55, { c: MARD, jit: 0.02 });
      b.add(K.oct(1), { p: [0, 13.0, Rout + 5.0], s: [0.9, 1.5, 0.6], c: DOR, c2: DORL, ch: 's', jit: 0 });
      b.add(K.oct(1), { p: [0, 13.0, Rout + 5.15], s: [0.45, 0.9, 0.4], c: VIT, ch: 'g', jit: 0 });
      for (const x of [-6.9, -4.5, 4.5, 6.9]) colonne(b, [x, 0, Rout + 3.8], 10.4, 0.85, true);
      for (const sd of [1, -1]) {
        b.add(K.box(0.3, 6.3, 2.8), { p: [sd * 2.6, 3.3, Rout + 1.0], r: [0, sd * 0.9, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
        b.group({ p: [sd * 5.7, 10.2, Rout + 3.3] }, b => {
          b.add(K.cyl(0.1, 0.1, 1.8, 5), { r: [0, 0, PI / 2], c: DOR, ch: 's', jit: 0 });
          bloc(b, [[-0.8, 0], [0.8, 0], [0.8, -6.2], [0, -7.4], [-0.8, -6.2]].reverse(), 0, 0.12, { c: 0x7a3fd0, c2: 0x9c62f0, jit: 0.03 });
        });
      }
    }
    for (const sd of [1, -1]) for (const [R, hh] of [[Rout - 0.3, 0.55], [Rin + 0.3, 0.45]]) colonne(b, [sd * 4.6, 0, Math.sqrt(R * R - 4.6 * 4.6)], 8.3, hh, or);
    bloc(b, [[-5.6, 8.4], [5.6, 8.4], [5.6, 8.9], [-5.6, 8.9]], Rout - 0.9, 1.3, or ? gold(0) : { c: MAR });
    // ---- chemin de ronde : dalles de marbre ; balustrade des deux côtés, ouverte au-dessus des colonnes de lumière
    const skip = [];
    for (let m = 0; m < NB; m++) {
      const a0 = -D10 / 2 + m * D10,
        a1 = a0 + D10;
      secteur(b, Rin, Rout, a0, a1, HW, 0.12, { c: K.shade(MAR, 0.94 + (m % 3) * 0.03), jit: 0.02 });
      const op = P.colonnes.some(c => ((((c.a - a0) % TWO) + TWO) % TWO) < D10 + 0.1 && ((((c.a - a0) % TWO) + TWO) % TWO) > -0.1 ? true : Math.abs(((((c.a - (a0 + a1) / 2) + PI) % TWO) + TWO) % TWO - PI) < D10 / 2 + 0.105);
      skip.push(op);
      const am_ = (a0 + a1) / 2,
        ope = P.escaliers.some(e => Math.abs((((am_ - e.haut + PI) % TWO) + TWO) % TWO - PI) < D10 / 2 + 2.8 / Rout);
      if (!op) secteur(b, Rin, Rin + 0.7, a0, a1, H + 0.95, 0.15, { c: MAR, jit: 0.02 });
      if (!ope) secteur(b, Rout - 0.7, Rout, a0, a1, H + 0.95, 0.15, { c: MAR, jit: 0.02 });
      if (!op) b.add(K.box(0.4, 1.0, 0.4), { p: [Math.sin(a0) * (Rin + 0.35), H + 0.5, Math.cos(a0) * (Rin + 0.35)], r: [0, a0, 0], c: MAR, jit: 0.02 });
      if (!ope) b.add(K.box(0.4, 1.0, 0.4), { p: [Math.sin(a0) * (Rout - 0.35), H + 0.5, Math.cos(a0) * (Rout - 0.35)], r: [0, a0, 0], c: MAR, jit: 0.02 });
      // balustres entre les poteaux
      for (let k = 1; k < 2; k++) {
        const a = a0 + (k * D10) / 2;
        if (!op) b.add(K.cyl(0.08, 0.11, 0.75, 5, { open: true }), { p: [Math.sin(a) * (Rin + 0.35), H + 0.575, Math.cos(a) * (Rin + 0.35)], c: MAR, jit: 0.02 });
        if (!ope) b.add(K.cyl(0.08, 0.11, 0.75, 5, { open: true }), { p: [Math.sin(a) * (Rout - 0.35), H + 0.575, Math.cos(a) * (Rout - 0.35)], c: MAR, jit: 0.02 });
      }
    }
    // ---- deux grands escaliers extérieurs (marches, rampes, palier jusqu'au chemin de ronde) : P.escaliers
    for (const e of P.escaliers) {
      const A = [Math.sin(e.bas) * e.r, Math.cos(e.bas) * e.r],
        B = [Math.sin(e.haut) * e.r, Math.cos(e.haut) * e.r],
        Lh = Math.hypot(B[0] - A[0], B[1] - A[1]),
        ry = Math.atan2(B[0] - A[0], B[1] - A[1]),
        NS = 26,
        rs = H / NS;
      b.group({ p: [A[0], 0, A[1]], r: [0, ry, 0] }, b => {
        for (let k = 1; k <= NS; k++) b.add(K.box(e.l, k * rs, Lh / NS + 0.02), { p: [0, (k * rs) / 2, ((k - 0.5) * Lh) / NS], c: k % 2 ? MAR : 0xe6dfd0, jit: 0.015 });
        for (const sd of [1, -1]) {
          b.add(K.tube([[sd * (e.l / 2 + 0.1), 1.0, 0], [sd * (e.l / 2 + 0.1), H + 1.0, Lh]], 0.09, 4), { c: or ? DOR : MARD, ch: or ? 's' : 'm', jit: 0 });
          for (let k = 0; k <= NS; k += 5) b.add(K.box(0.22, 1.0, 0.22), { p: [sd * (e.l / 2 + 0.1), k * rs + 0.5, (k * Lh) / NS], c: MAR, jit: 0.02 });
        }
      });
      // palier plat, du haut de la volée au chemin de ronde
      b.group({ r: [0, e.haut, 0] }, b => {
        const r0 = Rout - 1.5,
          r1 = e.r + 1.9;
        b.add(K.box(4.4, H - 0.1, r1 - r0), { p: [0, (H - 0.1) / 2, (r0 + r1) / 2], c: MAR, jit: 0.02 });
        b.add(K.box(4.6, 0.2, r1 - r0), { p: [0, H - 0.1, (r0 + r1) / 2], c: 0xe6dfd0, jit: 0.02 });
        for (const sd of [1, -1]) b.add(K.box(0.3, 1.0, r1 - Rout), { p: [sd * 2.2, H + 0.5, (Rout + r1) / 2], c: MAR, jit: 0.02 });
      });
    }
    // ---- le chemin de ronde meublé : braseros à flammes violettes, lanternes de cristal, bannières, bancs, jardinières, gardiens, balistes, le long du parapet intérieur (le passage devant les portails reste libre)
    {
      for (const it of P.items.rempart) {
        const { a, x, z, k: kd } = it;
        b.group({ p: [x, H, z], r: [0, a, 0] }, b => {
          if (kd === 'brasero') {
            b.add(K.cyl(0.2, 0.3, 1.1, 5), { p: [0, 0.55, 0], c: 0x4a4f5e, jit: 0.03 });
            b.add(K.cyl(0.7, 0.32, 0.45, 7), { p: [0, 1.3, 0], c: 0x5a6074, jit: 0.03 });
            b.add(K.cone(0.55, 1.4, 5), { p: [0, 2.2, 0], c: VIT, c2: 0xd6bcff, ch: 'g', jit: 0 });
          } else if (kd === 'lanterne') {
            b.add(K.cyl(0.1, 0.16, 2.6, 5), { p: [0, 1.3, 0], c: 0x4a4f5e, jit: 0.03 });
            b.add(K.oct(0.35), { p: [0, 2.9, 0], s: [0.8, 1.4, 0.8], c: 0xcfb5ff, ch: 'g', jit: 0 });
          } else if (kd === 'banc') {
            b.add(K.box(2.6, 0.2, 0.7), { p: [0, 0.55, 0], c: MAR, jit: 0.02 });
            for (const sd of [1, -1]) b.add(K.box(0.3, 0.5, 0.6), { p: [sd * 1.0, 0.25, 0], c: MARD, jit: 0.02 });
          } else if (kd === 'mat') {
            b.add(K.cyl(0.08, 0.08, 6.2, 5), { p: [0, 3.1, 0], c: DOR, ch: 's', jit: 0 });
            bloc(b, [[0.1, 5.9], [1.6, 5.9], [1.6, 2.4], [0.85, 1.7], [0.1, 2.4]].reverse(), 0, 0.1, { c: 0x6b3fc0, c2: 0x8a58e0, jit: 0.03 });
          } else if (kd === 'bac') {
            b.add(K.box(1.8, 0.9, 1.8, 0.9, 0.9), { p: [0, 0.45, 0], c: MARD, jit: 0.02 });
            b.add(K.ico(0.9, 0), { p: [0, 1.5, 0], s: [1, 1.1, 1], c: 0x2f5d3a, c2: 0x3f7a4c, jit: 0.06 });
          } else {
            b.add(K.box(1.5, 0.8, 1.5, 0.9, 0.9), { p: [0, 0.4, 0], c: MARD, jit: 0.02 });
            b.add(K.cyl(0.35, 0.6, 2.2, 6), { p: [0, 1.9, 0], c: MAR, jit: 0.02 });
            b.add(K.sph(0.38, 8, 6), { p: [0, 3.3, 0], c: MAR, flat: false, jit: 0 });
            b.add(K.cone(0.1, 2.4, 4), { p: [0.55, 2.8, 0], c: DOR, ch: 's', jit: 0 });
          }
        });
      }
      // balistes décoratives aux angles
      for (const { a, x: bx, z: bz } of P.items.balistes)
        b.group({ p: [bx, H, bz], r: [0, a, 0] }, b => {
          b.add(K.cyl(0.6, 0.8, 0.9, 6), { p: [0, 0.45, 0], c: 0x5a6074, jit: 0.03 });
          b.add(K.box(0.3, 0.3, 3.0), { p: [0, 1.2, 0.4], r: [-0.25, 0, 0], c: 0x7b5a3a, jit: 0.03 });
          b.add(K.box(3.4, 0.2, 0.3), { p: [0, 1.5, 1.6], c: 0x7b5a3a, jit: 0.03 });
          b.add(K.tube([[-1.7, 1.5, 1.6], [0, 1.4, 0.7], [1.7, 1.5, 1.6]], 0.04, 3), { c: 0xcfd6e6, jit: 0 });
          b.add(K.cone(0.12, 1.4, 4), { p: [0, 1.5, 2.0], r: [PI / 2 - 0.25, 0, 0], c: DOR, ch: 's', jit: 0 });
        });
    }
    // ---- colonnes de lumière (comme la citadelle de pierre : socles dorés, cylindre translucide, console de marbre)
    for (const c of P.colonnes) {
      const x = Math.sin(c.a) * c.d,
        z = Math.cos(c.a) * c.d,
        hc = H + 3 - 0.4;
      b.add(K.cyl(c.r + 0.5, c.r + 0.65, 0.4, 16), { p: [x, 0.2, z], c: DOR, c2: ORL, ch: 's', jit: 0.02 });
      b.add(K.cyl(c.r + 0.1, c.r + 0.1, 0.1, 16), { p: [x, 0.45, z], c: 0xfff0b0, ch: 'g', jit: 0 });
      b.add(K.cyl(c.r, c.r, hc, 16, { open: true }), { p: [x, 0.4 + hc / 2, z], c: 0x30245f, c2: 0x6a58b8, ch: 'x', jit: 0 });
      b.add(K.cyl(c.r * 0.5, c.r * 0.5, hc, 10, { open: true }), { p: [x, 0.4 + hc / 2, z], c: 0x2c2060, c2: 0x6a58b8, ch: 'x', jit: 0 });
      b.add(K.cyl(c.r + 0.35, c.r + 0.35, 0.3, 16), { p: [x, H - 0.15, z], c: DOR, c2: ORL, ch: 's', jit: 0.02 });
      b.add(K.cyl(c.r + 0.1, c.r + 0.1, 0.1, 16), { p: [x, H + 0.03, z], c: 0xfff0b0, ch: 'g', jit: 0 });
      b.add(K.cyl(c.r + 0.2, 0.7, 2.2, 12), { p: [x, H - 1.4, z], c: MARD, c2: MAR, jit: 0.03 });
      b.group({ r: [0, c.a, 0] }, b => {
        const L = Rin + 0.1 - c.d;
        b.add(K.box(2.6, 0.3, L), { p: [0, H - 0.27, c.d + L / 2], c: MARD, jit: 0.03 });
        b.add(K.box(2.6, 0.1, L), { p: [0, H - 0.07, c.d + L / 2], c: MAR, jit: 0.02 });
      });
    }
    const ra = (ys, ph) => {
      const m = K.make(502 + ph);
      for (const c of P.colonnes) for (const y of ys) m.add(K.torus(c.r + 0.02, 0.09, 4, 18), { p: [Math.sin(c.a) * c.d, y, Math.cos(c.a) * c.d], r: [PI / 2, 0, 0], c: 0xe6d8ff, ch: 'g', jit: 0 });
      return m;
    };
    // ---- la tour : socle à marches, étage 1 (fenêtres à vitraux), étage 2 (loggia à colonnes), étage 3 (oculi, bannières), étage 4 (belvédère), grand dôme doré
    const h = P.tour.h,
      cH = [5.0, 6.0, 7.0, 8.0, 9.2, 11.0][lvl - 1],
      yc = h - cH / 2,
      Q = 1.5,
      yd0 = h - cH - 1.8 - 6.4 * Q,
      A = yd0 - 3.0,
      y0 = 3.0,
      y1 = y0 + 0.38 * A,
      y2 = y1 + 0.24 * A,
      y3 = y2 + 0.22 * A,
      y4 = yd0,
      OS = or ? 's' : 'm';
    const bal = (R, y, n) => {
      // balustrade ronde : lisse + balustres
      b.add(K.torus(R, 0.12, 4, 28), { p: [0, y + 0.95, 0], r: [PI / 2, 0, 0], c: MAR, jit: 0.02 });
      for (let j = 0; j < n; j++) {
        const t = (j * TWO) / n;
        b.add(K.cyl(0.08, 0.11, 0.85, 5, { open: true }), { p: [Math.sin(t) * R, y + 0.45, Math.cos(t) * R], c: MAR, jit: 0.02 });
      }
    };
    const archP = (hw, hh, n) => [[-hw, 0], [hw, 0]].concat(arc(0, hh, hw, 0, PI, n));
    // socle : trois marches rondes, podium, huit contreforts
    for (let k = 0; k < 3; k++) b.add(K.cyl(11.6 - k * 0.6, 11.6 - k * 0.6, 0.5, 28), { p: [0, 0.25 + k * 0.5, 0], c: k % 2 ? MAR : MARD, jit: 0.02 });
    b.add(K.cyl(9.8, 10.0, 1.5, 28), { p: [0, 2.25, 0], c: MAR, jit: 0.02 });
    for (let j = 0; j < 8; j++) {
      const t = (j * TWO) / 8 + PI / 8;
      b.add(K.box(1.7, 3.6, 2.6, 1, 0.5), { p: [Math.sin(t) * 9.9, 1.8, Math.cos(t) * 9.9], r: [0, t, 0], c: MAR, jit: 0.02 });
    }
    // étage 1 : fût large, hautes fenêtres en arc à vitraux violets, pilastres, grande porte
    const h1 = y1 - y0;
    b.add(K.cyl(8.6, 8.6, h1, 24), { p: [0, y0 + h1 / 2, 0], c: MAR, jit: 0.02 });
    const hh = Math.min(h1 * 0.55, 11),
      ap1 = 8.6 * Math.cos(PI / 24);
    for (let j = 0; j < 12; j++) {
      const t = (j * TWO) / 12,
        t2 = t + PI / 12,
        wy = y0 + 1.0 + (h1 - 2.4 - hh) * 0.5;
      if (j > 0)
        b.group({ p: [Math.sin(t) * ap1, wy, Math.cos(t) * ap1], r: [0, t, 0] }, b => {
          bloc(b, archP(1.7, hh + 0.2, 6), -0.1, 0.35, { c: MARD, jit: 0.02 });
          bloc(b, archP(1.25, hh, 6), -0.05, 0.33, { c: VIT, c2: 0xd6bcff, ch: 'g', jit: 0 });
        });
      b.group({ p: [Math.sin(t2) * 8.5, y0 + (h1 - 0.5) / 2, Math.cos(t2) * 8.5], r: [0, t2, 0] }, b => {
        b.add(K.box(1.3, h1 - 0.5, 1.2), { c: MAR, jit: 0.02 });
        b.add(K.box(1.7, 0.4, 1.6), { p: [0, (h1 - 0.5) / 2 + 0.05, 0], c: or ? DOR : MARD, ch: OS, jit: 0 });
      });
    }
    b.group({ p: [0, y0, ap1] }, b => {
      bloc(b, archP(2.7, 5.2, 8), -0.1, 0.4, { c: or ? DOR : MARD, ch: OS, jit: 0 });
      bloc(b, archP(2.2, 4.8, 8), 0, 0.5, { c: 0x2a2440, jit: 0 });
    });
    // dalle-corniche et balustrade, puis l'étage 2 : loggia ouverte (noyau étroit, 12 colonnes)
    b.add(K.cyl(10.0, 10.0, 0.8, 28), { p: [0, y1 + 0.4, 0], c: MAR, jit: 0.02 });
    if (or) b.add(K.cyl(10.1, 10.1, 0.2, 28), { p: [0, y1 + 0.55, 0], c: DOR, ch: 's', jit: 0 });
    bal(9.5, y1 + 0.8, 28);
    const yl = y1 + 0.8,
      hl = y2 - 1.0 - yl;
    b.add(K.cyl(5.6, 5.6, hl, 20), { p: [0, yl + hl / 2, 0], c: K.shade(MARD, 0.8), jit: 0.02 });
    for (let j = 0; j < 6; j++) {
      const t = (j * TWO) / 6 + PI / 12;
      b.group({ p: [Math.sin(t) * 5.55, yl + hl / 2, Math.cos(t) * 5.55], r: [0, t, 0] }, b => bloc(b, archP(0.7, hl * 0.4, 5), 0, 0.2, { c: VIT, ch: 'g', jit: 0 }));
    }
    for (let j = 0; j < 12; j++) {
      const t = (j * TWO) / 12 + PI / 12;
      colonne(b, [Math.sin(t) * 8.0, yl, Math.cos(t) * 8.0], hl, 0.8, or);
    }
    b.add(K.cyl(9.0, 9.0, 1.0, 28), { p: [0, y2 - 0.5, 0], c: MAR, jit: 0.02 });
    if (or) b.add(K.cyl(9.1, 9.1, 0.2, 28), { p: [0, y2 - 0.7, 0], c: DOR, ch: 's', jit: 0 });
    // étage 3 : fût plus fin, oculi ronds, bannières (niveau 5+)
    const h3 = y3 - y2 - 0.8;
    b.add(K.cyl(6.2, 6.4, h3, 24), { p: [0, y2 + h3 / 2, 0], c: MAR, jit: 0.02 });
    for (let j = 0; j < 8; j++) {
      const t = (j * TWO) / 8,
        ap = 6.25 * Math.cos(PI / 24);
      b.group({ p: [Math.sin(t) * ap, y2 + h3 * 0.6, Math.cos(t) * ap], r: [0, t, 0] }, b => {
        b.add(K.cyl(1.5, 1.5, 0.4, 10), { r: [PI / 2, 0, 0], c: or ? DOR : MARD, ch: OS, jit: 0 });
        b.add(K.cyl(1.1, 1.1, 0.5, 10), { p: [0, 0, 0.05], r: [PI / 2, 0, 0], c: VIT, ch: 'g', jit: 0 });
      });
      if (lvl >= 5 && j % 2 === 1)
        b.group({ p: [Math.sin(t) * (6.3 + 0.3), y3 - 1.6, Math.cos(t) * (6.3 + 0.3)], r: [0, t, 0] }, b => {
          const pg = (w, a1, a2, yp) => [[-w, a1], [w, a1], [w, a2], [0, yp], [-w, a2]];
          bloc(b, pg(1.7, -0.1, -h3 * 0.6, -h3 * 0.6 - 2).reverse(), 0, 0.15, { c: DOR, ch: 's', jit: 0 });
          bloc(b, pg(1.4, -0.4, -h3 * 0.6 + 0.3, -h3 * 0.6 - 1.4).reverse(), 0.03, 0.22, { c: 0x7a3fd0, c2: 0x9c62f0, jit: 0.03 });
        });
    }
    b.add(K.cyl(8.0, 8.0, 0.8, 24), { p: [0, y3 - 0.4, 0], c: MAR, jit: 0.02 });
    if (or) b.add(K.cyl(8.1, 8.1, 0.2, 24), { p: [0, y3 - 0.55, 0], c: DOR, ch: 's', jit: 0 });
    bal(7.6, y3, 24);
    // étage 4 : belvédère (noyau + 8 colonnes) sous le dôme
    const h4 = y4 - y3 - 0.9;
    b.add(K.cyl(4.0, 4.0, h4, 16), { p: [0, y3 + h4 / 2, 0], c: K.shade(MARD, 0.8), jit: 0.02 });
    for (let j = 0; j < 8; j++) {
      const t = (j * TWO) / 8 + PI / 8;
      colonne(b, [Math.sin(t) * 5.6, y3, Math.cos(t) * 5.6], h4, 0.65, or);
    }
    b.add(K.cyl(6.8, 6.8, 0.9, 24), { p: [0, y4 - 0.45, 0], c: MAR, jit: 0.02 });
    if (or) b.add(K.cyl(6.9, 6.9, 0.2, 24), { p: [0, y4 - 0.6, 0], c: DOR, ch: 's', jit: 0 });
    // grand dôme doré à nervures, lanterne, flèche
    const R = 6.9,
      yb = y4,
      prof = [[R, yb - 0.1], [R * 0.99, yb + 0.5 * Q], [R * 0.9, yb + 1.5 * Q], [R * 0.7, yb + 2.7 * Q], [R * 0.45, yb + 3.5 * Q], [R * 0.2, yb + 3.9 * Q], [1.0, yb + 4.0 * Q]];
    b.add(K.lathe(prof, 24), { c: DOR, c2: DORL, ch: 's', jit: 0.03 });
    for (let j = 0; j < 12; j++) {
      const t = (j * TWO) / 12;
      b.add(K.tube(prof.slice(1).map(q => [Math.sin(t) * (q[0] * 1.03 + 0.1), q[1] + 0.05, Math.cos(t) * (q[0] * 1.03 + 0.1)]), 0.13, 4), { c: DORL, ch: 's', jit: 0 });
    }
    b.add(K.cyl(1.3, 1.5, 1.6 * Q, 10), { p: [0, yb + 4.0 * Q + 0.8 * Q, 0], c: MAR, jit: 0.02 });
    for (let j = 0; j < 4; j++) {
      const t = (j * TWO) / 4;
      b.add(K.box(0.5, 1.4 * Q, 0.3), { p: [Math.sin(t) * 1.45, yb + 4.0 * Q + 0.8 * Q, Math.cos(t) * 1.45], r: [0, t, 0], c: FEN, ch: 'g', jit: 0 });
    }
    b.add(K.cone(1.5, 0.9 * Q, 10), { p: [0, yb + 4.0 * Q + 1.6 * Q + 0.45 * Q, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
    b.add(K.sph(0.4, 8, 6), { p: [0, yb + 6.55 * Q, 0], c: DORL, ch: 'g', flat: false, jit: 0 });
    b.add(K.cone(0.22, 2.2, 6), { p: [0, yb + 6.55 * Q + 1.1, 0], c: DOR, ch: 's', jit: 0 });
    // tourelles en bastions (petites versions de la grande tour) à cheval sur le bord extérieur du rempart, en symétrie, loin des portails de l'étage, des escaliers et de la porte
    const tcParts = [];
    {
      const tw = tourelle(P.tourelles.length ? P.tourelles[0].r : 3.5, P.tourelles.length ? P.tourelles[0].h : 18, lvl, or),
        angs = P.tourelles.map(q => q.a);
      angs.forEach((a, i) => {
        const x = Math.sin(a) * (Rout + 1),
          z = Math.cos(a) * (Rout + 1);
        b.use(tw.T, { p: [x, 0, z], r: [0, a, 0] });
        const cb = K.make(700 + i),
          w = 0.27 * tw.ct;
        cb.group({ p: [x, tw.yc, z] }, cb => {
          cb.add(K.oct(1), { s: [w, tw.ct / 2, w], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.06 });
          cb.add(K.oct(1), { s: [w * 1.4, tw.ct * 0.62, w * 1.4], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
        });
        tcParts.push({ name: 'tc' + i, b: cb, parent: 'body', pivot: [x, tw.yc, z], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.9 }] });
      });
    }
    // ---- la cour : dallage de marbre blanc et gris-bleu en couronnes, filets d'or fins, bassin autour de la tour, fontaines, statues de héros, obélisques, cyprès en bacs, braseros, bancs, bannières
    {
      const Rc = P.Rc,
        PL = CITPLAN(18, lvl).portails.filter(p => p.etage === 0),
        cols = P.colonnes.map(c => [Math.sin(c.a) * c.d, Math.cos(c.a) * c.d]),
        RIM = Rin - 1.8,
        PIERG = 0x8f9bb0,
        VERT = 0x2f5d3a,
        ring = (r0, r1, y, c, o) => b.add(K.lathe([[r1, y], [r0, y]], 56), Object.assign({ c, jit: 0.01 }, o || {}));
      b.add(K.cyl(Rin - 0.15, Rin - 0.15, 0.06, 64), { p: [0, 0.03, 0], c: MAR, jit: 0.02 });
      for (let r = 15, k = 0; r < Rin - 1; r += 3.2, k++) ring(r, r + 1.6, 0.075, k % 2 ? 0xc3cdda : 0xaab7c8);
      for (let r = 16.8, k = 0; r < Rin - 1; r += 3.2, k++) ring(r, r + 0.12, 0.08, DOR, { ch: 's' });
      // motif radial sobre : 24 filets d'or fins
      for (let j = 0; j < 24; j++) {
        const t = (j * TWO) / 24 + PI / 24,
          r0 = 15.2,
          r1 = Rin - 2.5;
        b.group({ r: [0, t, 0] }, b => b.add(K.box(0.14, 0.03, r1 - r0), { p: [0, 0.09, (r0 + r1) / 2], c: DOR, ch: 's', jit: 0 }));
      }
      // bassin autour de la tour (eau bleu sombre, margelles), quatre petits ponts
      ring(12.2, 14.0, 0.06, 0x24527f, { ch: 's', jit: 0 });
      b.add(K.lathe([[12.5, 0.0], [12.5, 0.4], [12.2, 0.4], [12.2, 0.0]], 56), { c: MAR, jit: 0.02 });
      b.add(K.lathe([[14.0, 0.0], [14.0, 0.4], [13.6, 0.4], [13.6, 0.0]], 56), { c: MAR, jit: 0.02 });
      for (let j = 0; j < 4; j++) {
        const t = (j * TWO) / 4;
        b.group({ p: [Math.sin(t) * 13.1, 0, Math.cos(t) * 13.1], r: [0, t, 0] }, b => {
          b.add(K.box(3.2, 0.35, 2.7), { p: [0, 0.3, 0], c: MAR, jit: 0.02 });
          for (const sd of [1, -1]) b.add(K.box(0.25, 0.6, 2.7), { p: [sd * 1.5, 0.7, 0], c: MARD, jit: 0 });
        });
      }
      // allées
      for (const p of PL) {
        const L = Rc - 4 - 13.9;
        if (L > 1) b.group({ r: [0, p.a, 0] }, b => b.add(K.box(2.6, 0.08, L), { p: [0, 0.07, 13.9 + L / 2], c: 0xd6dce6, jit: 0.02 }));
      }
      b.add(K.box(5, 0.08, Rin - 13.9), { p: [0, 0.07, (Rin + 13.9) / 2], c: 0xd6dce6, jit: 0.02 });
      for (const sd of [1, -1]) b.add(K.box(0.14, 0.09, Rin - 13.9), { p: [sd * 2.5, 0.075, (Rin + 13.9) / 2], c: DOR, ch: 's', jit: 0 });
      // zones libres
      const ok = (x, z, m) => {
        const r = Math.hypot(x, z);
        if (r < 15.4 || r > RIM) return false;
        if (z > 0 && Math.abs(x) < 4.2 + m) return false;
        for (const c of cols) if (Math.hypot(x - c[0], z - c[1]) < 3.6 + m) return false;
        for (const p of PL) {
          const sa = Math.sin(p.a),
            ca = Math.cos(p.a),
            t = x * sa + z * ca,
            q = Math.abs(x * ca - z * sa);
          for (const rr of [Rc, Rc - 1.5, Rc - 3, Rc - 4.5]) if (Math.hypot(x - sa * rr, z - ca * rr) < (rr === Rc ? 4.2 : 3.4) + m) return false;
          if (t > 13.5 && t < Rc && q < 2.1 + m) return false;
        }
        return true;
      };
      const cypres = (x, z, s) => {
        b.add(K.cyl(0.8 * s, 0.6 * s, 0.9, 8), { p: [x, 0.45, z], c: MARD, jit: 0.02 });
        b.add(K.cone(1.0 * s, 5.2 * s, 7), { p: [x, 0.9 + 2.6 * s, z], c: VERT, c2: 0x3f7a4c, jit: 0.06 });
      };
      const brasero = (x, z) => {
        b.add(K.cyl(0.18, 0.28, 1.2, 5), { p: [x, 0.6, z], c: 0x4a4f5e, jit: 0.03 });
        b.add(K.cyl(0.65, 0.3, 0.45, 7), { p: [x, 1.4, z], c: 0x5a6074, jit: 0.03 });
        b.add(K.cone(0.5, 1.2, 5), { p: [x, 2.2, z], c: VIT, c2: 0xd6bcff, ch: 'g', jit: 0 });
      };
      const lant = (x, z) => {
        b.add(K.cyl(0.1, 0.15, 2.8, 5), { p: [x, 1.4, z], c: 0x4a4f5e, jit: 0.03 });
        b.add(K.oct(0.3), { p: [x, 3.0, z], s: [0.8, 1.3, 0.8], c: 0xcfb5ff, ch: 'g', jit: 0 });
      };
      const banc = (x, z, ry) =>
        b.group({ p: [x, 0, z], r: [0, ry, 0] }, b => {
          b.add(K.box(2.4, 0.2, 0.7), { p: [0, 0.55, 0], c: MAR, jit: 0.02 });
          for (const sd of [1, -1]) b.add(K.box(0.3, 0.5, 0.6), { p: [sd * 0.9, 0.25, 0], c: MARD, jit: 0.02 });
        });
      const mat = (x, z, ry) =>
        b.group({ p: [x, 0, z], r: [0, ry, 0] }, b => {
          b.add(K.cyl(0.08, 0.08, 6.5, 5), { p: [0, 3.25, 0], c: DOR, ch: 's', jit: 0 });
          bloc(b, [[0.1, 6.2], [1.7, 6.2], [1.7, 2.6], [0.9, 1.9], [0.1, 2.6]].reverse(), 0, 0.1, { c: 0x6b3fc0, c2: 0x8a58e0, jit: 0.03 });
        });
      const obelisque = (x, z) => {
        b.add(K.box(2.3, 0.9, 2.3), { p: [x, 0.45, z], c: MARD, jit: 0.02 });
        b.add(K.box(1.3, 9, 1.3, 0.55, 0.55), { p: [x, 5.4, z], c: MAR, jit: 0.02 });
        b.add(K.cone(0.9, 1.2, 4), { p: [x, 10.5, z], r: [0, PI / 4, 0], c: DOR, ch: 's', jit: 0 });
        b.add(K.oct(0.5), { p: [x, 12.2, z], s: [0.7, 1.4, 0.7], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.05 });
        b.add(K.oct(0.5), { p: [x, 12.2, z], s: [1.1, 2.0, 1.1], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
      };
      const statue = (x, z, ry) =>
        b.group({ p: [x, 0, z], r: [0, ry || 0, 0] }, b => {
          b.add(K.box(2.1, 0.7, 2.1), { p: [0, 0.35, 0], c: MARD, jit: 0.02 });
          b.add(K.box(1.5, 2.8, 1.5, 0.85, 0.85), { p: [0, 2.1, 0], c: MAR, jit: 0.02 });
          b.add(K.cyl(0.4, 0.7, 2.6, 6), { p: [0, 4.7, 0], c: 0xe9e4d8, jit: 0.02 });
          b.add(K.sph(0.42, 8, 6), { p: [0, 6.2, 0], c: 0xe9e4d8, flat: false, jit: 0 });
          b.add(K.cone(0.14, 3.2, 4), { p: [0.9, 6.2, 0], r: [0, 0, -0.1], c: DOR, ch: 's', jit: 0 });
          b.add(K.cyl(0.04, 0.9, 2.2, 4), { p: [-0.7, 4.8, 0.2], c: VIT, ch: 'g', jit: 0 });
        });
      const fountain = (x, z) =>
        b.group({ p: [x, 0, z] }, b => {
          b.add(K.cyl(3.6, 3.8, 0.8, 16), { p: [0, 0.4, 0], c: MAR, jit: 0.02 });
          b.add(K.cyl(3.2, 3.2, 0.1, 16), { p: [0, 0.82, 0], c: 0x24527f, ch: 's', jit: 0 });
          b.add(K.cyl(0.5, 0.7, 2.4, 7), { p: [0, 2.0, 0], c: MAR, jit: 0.02 });
          b.add(K.lathe([[0.3, 2.6], [2.0, 3.0], [2.2, 3.4], [1.8, 3.0], [0.3, 2.5]], 12), { c: MAR, jit: 0.02 });
          b.add(K.cyl(0.35, 0.5, 1.8, 6), { p: [0, 3.9, 0], c: MAR, jit: 0.02 });
          b.add(K.lathe([[0.2, 4.7], [1.2, 5.0], [1.3, 5.3], [1.0, 5.0], [0.2, 4.6]], 10), { c: MAR, jit: 0.02 });
          b.add(K.cone(0.4, 1.6, 5), { p: [0, 6.0, 0], c: 0xbfe9ff, ch: 'x', jit: 0 });
        });
      const I = P.items;
      for (const c of I.cypres) cypres(c.x, c.z, c.s);
      for (const c of I.bancs) banc(c.x, c.z, c.ry);
      for (const c of I.braseros) brasero(c.x, c.z);
      for (const c of I.fontaines) fountain(c.x, c.z);
      for (const c of I.statues) statue(c.x, c.z, c.ry);
      for (const c of I.obelisques) obelisque(c.x, c.z);
      for (const c of I.mats) mat(c.x, c.z, 0);
      for (let z = 15; z < RIM; z += 9) for (const sd of [1, -1]) lant(sd * 3.4, z);
      for (const p of PL) for (let t = 15.5; t < Rc - 5.5; t += 8) for (const sd of [1, -1]) lant(Math.sin(p.a) * t + Math.cos(p.a) * sd * 1.9, Math.cos(p.a) * t - Math.sin(p.a) * sd * 1.9);
      // remparts, côté cour : bannières violettes ; vasques sur la balustrade ; dehors : cyprès en bacs, gardiens, marches
      const Ria = Rin * Math.cos(D10 / 2);
      for (let m = 0; m < NB; m++) {
        const am = m * D10;
        if (Math.abs(((am + PI) % TWO) - PI) < 0.3 || m % 4 !== 2) continue;
        b.group({ p: [Math.sin(am) * (Ria - 0.1), 7.4, Math.cos(am) * (Ria - 0.1)], r: [0, am + PI, 0] }, b => {
          bloc(b, [[-0.7, 0], [0.7, 0], [0.7, -4.8], [0, -5.8], [-0.7, -4.8]].reverse(), 0, 0.1, { c: DOR, ch: 's', jit: 0 });
          bloc(b, [[-0.55, -0.15], [0.55, -0.15], [0.55, -4.6], [0, -5.3], [-0.55, -4.6]].reverse(), 0.02, 0.14, { c: 0x5b34a8, c2: 0x7a4fd0, jit: 0.03 });
        });
      }
      for (const c of I.cypresExt) cypres(c.x, c.z, c.s);
      for (const c of I.gardiens) statue(c.x, c.z, 0);
      b.add(K.box(16, 0.25, 1.4), { p: [0, 0.125, Rout + 6.3], c: MAR, jit: 0.02 });
      b.add(K.box(14, 0.5, 1.2), { p: [0, 0.25, Rout + 5.4], c: MARD, jit: 0.02 });
    }
    // ---- le cristal (pièce à part, tourne) et son anneau doré
    const cr = K.make(504),
      w = cH * 0.27;
    cr.group({ p: [0, yc, 0] }, cr => {
      cr.add(K.oct(1), { s: [w, cH / 2, w], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.06 });
      const V = [[0, cH / 2, 0], [w, 0, 0], [0, 0, w], [-w, 0, 0], [0, 0, -w], [0, -cH / 2, 0]];
      for (const [i, j] of [[0, 1], [0, 2], [0, 3], [0, 4], [5, 1], [5, 2], [5, 3], [5, 4], [1, 2], [2, 3], [3, 4], [4, 1]]) cr.add(K.tube([V[i], V[j]], 0.05, 3), { c: ARETE, ch: 'g', jit: 0 });
      cr.add(K.oct(1), { s: [w * 1.35, cH * 0.62, w * 1.35], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
    });
    const parts = [
      { name: 'body', b, bake: { ground: 0.1, groundH: 0.8 } },
      { name: 'cristal', b: cr, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.5 }, { k: 'pos', axis: 'y', amp: 0.18, sp: 1.1 }] },
      { name: 'monte1', b: ra([1.7, 8.1], 0), parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 1.2, sp: 1.0 }] },
      { name: 'monte2', b: ra([4.9, 11.3], 1), parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 1.2, sp: 1.0, ph: PI }] }
    ];
    for (const p of tcParts) parts.push(p);
    // le ciel : éclats de cristal qui tournent autour du haut de la tour, petits îlots flottants avec un cristal au-dessus de la cour
    {
      const ec = K.make(506),
        ne = lvl >= 5 ? 4 : 3,
        re = cH * 0.55 + 3.5;
      ec.group({ p: [0, yc, 0] }, ec => {
        for (let j = 0; j < ne; j++) {
          const t = (j * TWO) / ne,
            y = (j % 2 ? 1 : -1) * cH * 0.25;
          ec.add(K.oct(1), { p: [Math.sin(t) * re, y, Math.cos(t) * re], r: [0.4, t, 0.3], s: [0.55, 1.0 + (j % 2) * 0.4, 0.55], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.06 });
          ec.add(K.oct(1), { p: [Math.sin(t) * re, y, Math.cos(t) * re], r: [0.4, t, 0.3], s: [0.9, 1.6 + (j % 2) * 0.6, 0.9], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
        }
      });
      parts.push({ name: 'eclats', b: ec, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.8 }, { k: 'pos', axis: 'y', amp: 0.3, sp: 1.3 }] });
      const il = K.make(507),
        pos = [[0.9, 0.5, 20], [-0.8, 0.45, 24], [2.4, 0.5, 22]].slice(0, lvl >= 4 ? 3 : 2);
      for (const [a, f, y] of pos) {
        const x = Math.sin(a) * Rin * f * 1.2,
          z = Math.cos(a) * Rin * f * 1.2 - 0;
        il.add(K.cone(2.2, 3.2, 6), { p: [x, y - 1.6, z], r: [PI, 0, 0], c: 0x8a90a6, c2: 0xb8bdd0, jit: 0.06 });
        il.add(K.cyl(2.3, 2.3, 0.5, 8), { p: [x, y + 0.2, z], c: 0x86a98f, c2: 0x9cbfa4, jit: 0.05 });
        il.add(K.ico(0.8, 0), { p: [x + 1.0, y + 1.3, z], c: 0x2f5d3a, jit: 0.08 });
        il.add(K.oct(1), { p: [x - 0.4, y + 2.1, z], s: [0.5, 1.1, 0.5], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.05 });
      }
      parts.push({ name: 'ilots', b: il, parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.7, sp: 0.6 }] });
    }
    let anneau = null;
    if (lvl >= 3) {
      const Ra = [0, 0, 2.7, 4.3, 5.0, 6.4][lvl - 1],
        an = K.make(505);
      an.group({ p: [0, yc, 0], r: [0.3, 0, 0.12] }, an => {
        an.add(K.torus(Ra, 0.13 + Ra * 0.02, 5, 28), { r: [PI / 2, 0, 0], c: DOR, c2: ORL, ch: 's', jit: 0.03 });
        for (let j = 0; j < 8; j++) {
          const t = (j * TWO) / 8;
          an.add(K.oct(0.16 + Ra * 0.03), { p: [Math.sin(t) * Ra, 0, Math.cos(t) * Ra], c: 0xfff0b0, ch: 'g', jit: 0 });
        }
      });
      parts.push({ name: 'anneau', b: an, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: lvl >= 4 ? -0.35 : -0.5 }] });
      anneau = { part: 'anneau', p: [0, yc, 0], R: Ra };
    }
    return { parts, lueur: [0, yc, 0], cristal: { part: 'cristal', p: [0, yc, 0], h: cH }, anneau, scale: 1 };
  };
  // ---- l'aperçu : la Citadelle, ses portails posés (CITPLAN(ctx.n, ctx.lvl).portails) et un sol d'herbe rond de 30 m
  MODELS['apercu.citadelle'] = ctx => {
    const lvl = Math.max(1, Math.min(6, Math.round(+ctx.lvl) || 1)),
      n = ctx.n === undefined ? 2 : +ctx.n,
      rec = MODELS['set.citadelle'](ctx),
      P = CITPLAN(n, lvl),
      sol = K.make(405),
      po = K.make(406),
      cs = K.make(407);
    sol.add(K.cyl(P.Rout + 5.5, P.Rout + 6.1, 0.4, 72), { p: [0, -0.2, 0], c: PAL.grass, c2: PAL.grassL, jit: 0.05 });
    sol.add(K.cyl(P.Rin - 0.1, P.Rin - 0.1, 0.06, 64), { p: [0, 0.02, 0], c: 0xb9a98a, jit: 0.04 }); // la cour dallée
    sol.add(K.box(6, 0.07, 22), { p: [0, 0.03, P.Rout + 6], c: 0xb39062 });
    let pv = [0, 0, 0];
    for (const q of P.portails) {
      const pt = MODELS['set.portail']({ lvl });
      po.use(pt.parts[0].b, { p: [q.x, q.y, q.z], r: [0, q.ry, 0] });
      cs.use(pt.parts[1].b, { p: [q.x, q.y, q.z], r: [0, q.ry, 0] });
    }
    const parts = rec.parts.slice();
    parts.push({ name: 'sol', b: sol, parent: 'body', pivot: [0, 0, 0] }, { name: 'portails', b: po, parent: 'body', pivot: [0, 0, 0], bake: { ground: 0.18, groundH: 0.8 } }, { name: 'cristaux', b: cs, parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.15, sp: 2 }] });
    return Object.assign({}, rec, { parts });
  };
}
