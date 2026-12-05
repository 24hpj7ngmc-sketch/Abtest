// MAQUETTE (agent idées, 5/12/2026, version céleste) : L'ATELIER DES BÂTISSEURS (MODELS['vil.atelier']) — la boutique de construction de l'île.
// Style céleste, comme la Citadelle (gfx/models/citadelle.js) : marbre blanc, colonnes à chapiteaux dorés, vitraux violets, dôme doré, cristaux.
// Un pavillon de marbre sur trois marches, un portique à quatre colonnes et fronton (le marteau et le compas d'or), la grande arche d'entrée
// où brille un plan bleu, une terrasse à balustres et un dôme doré sur tambour ; à droite la grue céleste : une colonne, un bras d'or, une chaîne
// et un bloc de Marbrufle qui flotte ; à gauche des blocs qui lévitent sur de petits nuages ; une vasque de cristaux d'Azium ; des cyprès.
// Des engrenages d'or tournent (sa demande : « j'aimais bien quand ça tournait, des engrenages genre ») : la baie des engrenages à gauche,
// l'engrenage du fronton, la grande roue dentée de la grue. La porte côté +Z. ctx.lvl (1 à 5) :
//   1 le pavillon, le portique, le dôme, la grue céleste, les blocs qui flottent, la vasque d'Azium, deux cyprès, deux lanternes de cristal
//   2 la pergola de l'établi (colonnes, poutres dorées, maquettes sur la table)
//   3 le dôme à nervures d'or et l'anneau de blocs de Marbrufle qui tourne autour
//   4 deux tourelles à dôme aux angles arrière, des bannières violettes
//   5 tout l'or : frise, chapiteaux, bras de la grue à deux chaînes, cristal flottant au sommet avec ses éclats
{
  const { PAL } = K,
    PI = Math.PI,
    TWO = 2 * PI;
  const MAR = 0xf6f0e4,
    MARD = 0xddd6c9,
    MARB = 0xc9c1b2,
    GRIS = 0xb8c3d6,
    DOR = 0xe6b84a,
    DORL = 0xffd970,
    VIT = 0x9c6bff,
    VITL = 0xd6bcff,
    PLAN = 0x2b70d6,
    PLANL = 0xd8f0ff,
    BLOC = 0xf6f3ec,
    BLOCD = 0xd9d3c5,
    VEINE = 0x8fcfe8,
    AZ = 0x36c6ff,
    AZL = 0xbff6ff,
    AZD = 0x1b5fd6,
    NUA = 0xffffff,
    NUAD = 0xdfe8f5,
    CYP = 0x2f5e3a,
    CYPL = 0x4f8a55;
  // ---- aides (arc et pièce plate recopiés de la Citadelle) ----
  const arc = (cx, cy, r, t0, t1, n) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    return o;
  };
  const plat = (b, poly, z0, d, o) => b.add(K.prism(poly.map(p => [p[0], -p[1]]), d, { y0: z0 }), Object.assign({ r: [PI / 2, 0, 0] }, o));
  const archP = (hw, hh, n) => [[-hw, 0], [hw, 0]].concat(arc(0, hh, hw, 0, PI, n));
  const colonne = (b, p, h, r, or) =>
    b.group({ p }, b => {
      b.add(K.box(r * 2.7, 0.28, r * 2.7), { p: [0, 0.14, 0], c: MARD, jit: 0.02 });
      b.add(K.cyl(r * 1.05, r * 1.15, 0.16, 10), { p: [0, 0.36, 0], c: MAR, jit: 0 });
      b.add(K.cyl(r * 0.86, r, h - 0.74, 10, { open: true }), { p: [0, 0.44 + (h - 0.74) / 2, 0], c: MARD, c2: MAR, jit: 0.02 });
      b.add(K.cyl(r * 1.25, r * 0.9, 0.18, 10), { p: [0, h - 0.39, 0], c: or ? DOR : MAR, ch: or ? 's' : 'm', jit: 0 });
      b.add(K.box(r * 2.7, 0.26, r * 2.7), { p: [0, h - 0.13, 0], c: or ? DOR : MAR, c2: or ? DORL : undefined, ch: or ? 's' : 'm', jit: 0.02 });
    });
  // un petit nuage : boules blanches serrées (dessous un peu bleuté)
  const nuage = (b, p, s) => {
    for (const [dx, dy, dz, r] of [[0, 0, 0, 0.42], [0.38, -0.05, 0.1, 0.32], [-0.36, -0.04, -0.08, 0.34], [0.1, 0.12, -0.25, 0.28], [-0.12, -0.1, 0.28, 0.26]])
      b.add(K.ico(r * s, 1), { p: [p[0] + dx * s, p[1] + dy * s, p[2] + dz * s], s: [1, 0.62, 1], c: NUAD, c2: NUA, jit: 0.04 });
  };
  // un bloc de Marbrufle : marbre blanc nacré, veines bleu ciel
  const bloc = (b, p, s, ry) =>
    b.group({ p, r: [0, ry || 0, 0] }, b => {
      const h = s * 0.78;
      b.add(K.box(s, h, s * 0.9, 1, 0.92), { p: [0, h / 2, 0], c: BLOCD, c2: BLOC, jit: 0.05 });
      b.add(K.box(s * 0.7, 0.02, 0.05), { p: [-s * 0.05, h + 0.005, s * 0.1], r: [0, 0.5, 0], c: VEINE, jit: 0 });
      b.add(K.box(s * 0.45, 0.02, 0.04), { p: [s * 0.15, h + 0.005, -s * 0.2], r: [0, -0.7, 0], c: VEINE, jit: 0 });
      b.add(K.box(s * 0.55, 0.04, 0.02), { p: [0, h * 0.55, s * 0.455], r: [0, 0, 0.35], c: VEINE, jit: 0 });
      b.add(K.box(0.02, 0.04, s * 0.5), { p: [s * 0.505, h * 0.4, 0], r: [-0.3, 0, 0], c: VEINE, jit: 0 });
    });
  const cristal = (b, p, s, rx, rz, c, cl) => {
    b.add(K.cyl(0.07 * s, 0.11 * s, 0.34 * s, 6), { p: [p[0], p[1] + 0.17 * s, p[2]], r: [rx || 0, 0, rz || 0], c: c || AZD, c2: cl || AZ, ch: 'g', jit: 0 });
    b.add(K.cone(0.07 * s, 0.18 * s, 6), { p: [p[0] - Math.sin(rz || 0) * 0.43 * s, p[1] + 0.43 * s, p[2] + Math.sin(rx || 0) * 0.43 * s], r: [rx || 0, 0, rz || 0], c: cl || AZ, c2: AZL, ch: 'g', jit: 0 });
  };
  const cypres = (b, x, z, s) => {
    b.add(K.cyl(0.42 * s, 0.36 * s, 0.5 * s, 8), { p: [x, 0.25 * s + 0.4, z], c: MARD, c2: MAR, jit: 0.02 });
    b.add(K.cyl(0.44 * s, 0.44 * s, 0.07, 8), { p: [x, 0.5 * s + 0.4, z], c: DOR, ch: 's', jit: 0 });
    b.add(K.lathe([[0.02, 0], [0.32, 0.3], [0.36, 1.0], [0.28, 1.8], [0.14, 2.5], [0.02, 2.9]].map(q => [q[0] * s, q[1] * s]), 8), { p: [x, 0.5 * s + 0.4, z], c: CYP, c2: CYPL, jit: 0.05 });
  };
  const lanterne = (b, p, or, glow) => {
    b.add(K.cyl(0.06, 0.08, 1.9, 6), { p: [p[0], p[1] + 0.95, p[2]], c: or ? DOR : MARD, ch: or ? 's' : 'm', jit: 0 });
    b.add(K.oct(0.2), { p: [p[0], p[1] + 2.15, p[2]], s: [1, 1.5, 1], c: glow, c2: VITL, ch: 'g', jit: 0 });
    b.add(K.torus(0.18, 0.03, 4, 10), { p: [p[0], p[1] + 2.15, p[2]], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    b.add(K.cone(0.08, 0.2, 6), { p: [p[0], p[1] + 2.55, p[2]], c: DOR, ch: 's', jit: 0 });
  };
  // un dôme doré (profil de la Citadelle) de rayon R posé à y ; nervures si ner
  const dome = (b, y, R, ner) => {
    const Q = R * 0.22,
      prof = [[R, y - 0.05], [R * 0.99, y + 0.5 * Q], [R * 0.9, y + 1.5 * Q], [R * 0.7, y + 2.7 * Q], [R * 0.45, y + 3.5 * Q], [R * 0.2, y + 3.9 * Q], [0.2 * R, y + 4.0 * Q]];
    b.add(K.lathe(prof, 16), { c: DOR, c2: DORL, ch: 's', jit: 0.03 });
    if (ner)
      for (let j = 0; j < 8; j++) {
        const t = (j * TWO) / 8;
        b.add(K.tube(prof.slice(1).map(q => [Math.sin(t) * (q[0] * 1.03 + 0.04), q[1] + 0.03, Math.cos(t) * (q[0] * 1.03 + 0.04)]), 0.05, 3), { c: DORL, ch: 's', jit: 0 });
      }
    b.add(K.cyl(0.2 * R, 0.24 * R, 1.4 * Q, 8), { p: [0, y + 4.7 * Q, 0], c: MAR, jit: 0.02 });
    b.add(K.cone(0.28 * R, 0.9 * Q, 8), { p: [0, y + 5.8 * Q, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
    return y + 6.3 * Q;
  };

  // un engrenage d'or (dans le repère du modèle) : disque ajouré, dents, rayons, moyeu ; axe 'z' (face vers +Z) ou 'x' (face vers ±X)
  const engrenage = (b, c, R, n, axe, ep, teinte) =>
    b.group({ p: c, r: axe === 'x' ? [0, PI / 2, 0] : [0, 0, 0] }, g => {
      const C = teinte || DOR,
        CL = teinte ? K.mix(teinte, 0xffffff, 0.35) : DORL,
        e = ep || 0.12,
        td = Math.max(0.1, R * 0.2);
      g.add(K.torus(R - td * 0.25, td * 0.55, 4, Math.max(16, n * 2)), { c: C, c2: CL, ch: 's', jit: 0 });
      for (let i = 0; i < n; i++) {
        const a = (i * TWO) / n;
        g.add(K.box(td * 1.1, td * 0.9, e), { p: [Math.cos(a) * (R + td * 0.35), Math.sin(a) * (R + td * 0.35), 0], r: [0, 0, a], c: C, c2: CL, ch: 's', jit: 0 });
      }
      const ns = R > 0.6 ? 6 : 4;
      for (let i = 0; i < ns; i++) g.add(K.box(R * 1.9, td * 0.45, e * 0.8), { r: [0, 0, (i * PI) / ns], c: C, ch: 's', jit: 0 });
      g.add(K.cyl(R * 0.22, R * 0.22, e * 1.6, 10), { r: [PI / 2, 0, 0], c: CL, ch: 's', jit: 0 });
      g.add(K.oct(R * 0.12), { p: [0, 0, e * 0.9], c: VIT, ch: 'g', jit: 0 });
    });

  MODELS['vil.atelier'] = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      or = L >= 5,
      b = K.make(733),
      fl = K.make(735),
      an = K.make(736),
      cr = K.make(737),
      parts = [];
    let ng = 0;
    const tourne = (c, R, n, axe, sp, ep, teinte) => {
      const g = K.make(760 + ng);
      engrenage(g, c, R, n, axe, ep, teinte);
      parts.push({ name: 'eng' + ng++, b: g, parent: 'body', pivot: c, anim: [{ k: 'rot', axis: axe, spin: true, sp }] });
    };
    const Y0 = 0.6,
      W = 3.3,
      ZF = 1.9,
      ZB = -2.7,
      HM = 4.3,
      yT = Y0 + HM,
      col = [[0, -0.3, 3.9]];
    // ---- le socle : trois marches de marbre, filet d'or, dalles ----
    for (let k = 0; k < 3; k++) b.add(K.box(2 * W + 3.6 - k * 0.7, 0.2, ZF - ZB + 5.0 - k * 0.7), { p: [0, 0.1 + k * 0.2, 0.55 - k * 0.1], c: k === 2 ? MAR : MARD, c2: MAR, jit: 0.02 });
    b.add(K.box(2 * W + 2.3, 0.02, 0.08), { p: [0, Y0 + 0.01, ZF + 2.6], c: DOR, ch: 's', jit: 0 });
    for (let i = 0; i < 5; i++) b.add(K.box(0.9, 0.02, 0.9), { p: [-2.0 + i, Y0 + 0.012, ZF + 1.9], r: [0, PI / 4, 0], c: GRIS, jit: 0 });
    // ---- le pavillon : murs de marbre, pilastres, frise d'or, corniche ----
    b.add(K.box(2 * W, HM, ZF - ZB), { p: [0, Y0 + HM / 2, (ZF + ZB) / 2], c: MAR, c2: 0xfffaf0, jit: 0.02 });
    b.add(K.box(2 * W + 0.3, 0.5, ZF - ZB + 0.3), { p: [0, Y0 + 0.25, (ZF + ZB) / 2], c: MARD, jit: 0.02 });
    for (const sx of [-1, 1])
      for (const z of [ZB + 0.15, (ZF + ZB) / 2, ZF - 0.15]) b.add(K.box(0.34, HM - 0.5, 0.34), { p: [sx * (W + 0.05), Y0 + 0.5 + (HM - 0.5) / 2, z], c: MARD, c2: MAR, jit: 0.02 });
    b.add(K.box(2 * W + 0.4, 0.32, ZF - ZB + 0.4), { p: [0, yT - 0.16, (ZF + ZB) / 2], c: MAR, jit: 0.02 });
    b.add(K.box(2 * W + 0.42, 0.1, ZF - ZB + 0.42), { p: [0, yT - 0.42, (ZF + ZB) / 2], c: DOR, c2: DORL, ch: 's', jit: 0 });
    // les fenêtres en arc à vitraux violets (deux par côté, une au fond)
    // à gauche, la grande baie des engrenages : un arc de marbre ouvert sur une machinerie d'or qui tourne
    b.group({ p: [-W - 0.01, Y0 + 0.55, -0.45], r: [0, -PI / 2, 0] }, g => {
      plat(g, archP(1.75, 3.0, 10), -0.03, 0.16, { c: MARD, jit: 0.02 });
      plat(g, archP(1.55, 2.85, 10), 0.1, 0.04, { c: 0x2a2f5a, c2: 0x3a3f72, jit: 0 });
      g.add(K.box(3.4, 0.14, 0.4), { p: [0, 0.07, 0.2], c: DOR, ch: 's', jit: 0 });
    });
    {
      const x = -W - 0.22,
        zc = -0.45,
        yb = Y0 + 0.55;
      tourne([x, yb + 1.45, zc + 0.15], 0.95, 16, 'x', 0.35, 0.14);
      tourne([x - 0.02, yb + 2.45, zc - 1.0], 0.55, 10, 'x', -0.6, 0.12);
      tourne([x - 0.02, yb + 0.7, zc - 1.2], 0.42, 8, 'x', -0.8, 0.12);
      tourne([x - 0.04, yb + 2.85, zc + 0.95], 0.36, 8, 'x', -0.93, 0.1);
      tourne([x - 0.04, yb + 0.6, zc + 1.25], 0.4, 8, 'x', -0.83, 0.1, 0xc98a3a);
    }
    for (const sx of [1])
      for (const z of [-1.6, 0.6])
        b.group({ p: [sx * (W + 0.01), Y0 + 1.3, z], r: [0, (sx * PI) / 2, 0] }, g => {
          plat(g, archP(0.55, 1.4, 6), -0.03, 0.12, { c: MARD, jit: 0.02 });
          plat(g, archP(0.42, 1.28, 6), 0.06, 0.04, { c: VIT, c2: VITL, ch: 'g', jit: 0 });
          g.add(K.box(0.04, 1.65, 0.05), { p: [0, 0.82, 0.12], c: DOR, ch: 's', jit: 0 });
        });
    // ---- la grande arche d'entrée : encadrement, plan bleu qui brille au fond, seuil d'or ----
    b.group({ p: [0, Y0 + 0.5, ZF + 0.01], r: [0, 0, 0] }, g => {
      plat(g, archP(1.55, 2.55, 10), -0.02, 0.3, { c: MARD, jit: 0.02 });
      plat(g, archP(1.3, 2.35, 10), 0.18, 0.06, { c: 0x2a2f5a, c2: 0x3a3f72, jit: 0 });
      g.add(K.box(1.7, 0.95, 0.04), { p: [0, 1.75, 0.3], c: PLAN, c2: 0x4a8ef0, ch: 'g', jit: 0 });
      for (const [x, y, w, h] of [[-0.45, 1.75, 0.55, 0.42], [-0.45, 1.98, 0.6, 0.025], [0.12, 1.75, 0.025, 0.5], [0.45, 1.88, 0.45, 0.025], [0.45, 1.72, 0.45, 0.025], [0.45, 1.58, 0.3, 0.025]])
        g.add(K.box(w, h, 0.02), { p: [x, y, 0.33], c: PLANL, ch: 'g', jit: 0 });
      // la table et deux maquettes devant le plan
      g.add(K.box(1.8, 0.08, 0.6), { p: [0, 0.78, 0.75], c: MAR, jit: 0 });
      for (const sx of [-1, 1]) g.add(K.box(0.1, 0.78, 0.5), { p: [sx * 0.8, 0.39, 0.75], c: MARD, jit: 0 });
      g.add(K.cyl(0.16, 0.18, 0.4, 8), { p: [-0.45, 1.02, 0.75], c: MAR, jit: 0 });
      g.add(K.lathe([[0.2, 0], [0.18, 0.08], [0.1, 0.17], [0.02, 0.2]], 8), { p: [-0.45, 1.22, 0.75], c: DOR, ch: 's', jit: 0 });
      g.add(K.box(0.5, 0.25, 0.32), { p: [0.4, 0.95, 0.75], c: MAR, jit: 0 });
      g.add(K.cone(0.33, 0.22, 4), { p: [0.4, 1.19, 0.75], r: [0, PI / 4, 0], c: 0x3f5fa8, jit: 0 });
    });
    b.add(K.box(3.2, 0.06, 0.4), { p: [0, Y0 + 0.53, ZF + 0.2], c: DOR, ch: 's', jit: 0 });
    // ---- le portique : quatre colonnes, l'entablement, le fronton au marteau et au compas ----
    const zp = ZF + 1.35,
      hc = HM - 0.2;
    for (const x of [-2.75, -1.15, 1.15, 2.75]) colonne(b, [x, Y0, zp], hc, 0.24, true);
    b.add(K.box(2 * W + 0.6, 0.5, 1.6), { p: [0, Y0 + hc + 0.25, zp - 0.55], c: MAR, jit: 0.02 });
    b.add(K.box(2 * W + 0.62, 0.12, 1.62), { p: [0, Y0 + hc + 0.08, zp - 0.55], c: DOR, c2: DORL, ch: 's', jit: 0 });
    const yf = Y0 + hc + 0.5,
      fp = [[-W - 0.3, 0], [W + 0.3, 0], [0, 1.35]];
    b.group({ p: [0, yf, zp + 0.25] }, g => {
      plat(g, fp, -0.0, 0.5, { c: MAR, c2: 0xfffaf0, jit: 0.02 });
      for (const sd of [1, -1]) g.add(K.box(Math.hypot(W + 0.3, 1.35) + 0.1, 0.16, 0.56), { p: [(sd * (W + 0.3)) / 2, 0.7, -0.25], r: [0, 0, -sd * Math.atan2(1.35, W + 0.3)], c: or ? DOR : MARD, ch: or ? 's' : 'm', jit: 0 });
      // l'emblème : le marteau et le compas d'or dans un médaillon
      g.add(K.cyl(0.62, 0.62, 0.05, 16), { p: [0, 0.6, 0.53], r: [PI / 2, 0, 0], c: 0x3f5fa8, jit: 0 });
    });
    tourne([0, yf + 0.6, zp + 0.84], 0.45, 12, 'z', 0.5, 0.1);
    for (const sd of [1, -1]) tourne([sd * 0.86, yf + 0.36, zp + 0.82], 0.26, 8, 'z', -0.87, 0.08);
    // ---- la terrasse : balustrade, puis le tambour et le dôme doré ----
    for (const [x, z, w, d] of [[0, ZF + 0.15, 2 * W + 0.3, 0.12], [0, ZB - 0.15, 2 * W + 0.3, 0.12], [W + 0.15, (ZF + ZB) / 2, 0.12, ZF - ZB + 0.3], [-W - 0.15, (ZF + ZB) / 2, 0.12, ZF - ZB + 0.3]]) {
      b.add(K.box(w, 0.1, d), { p: [x, yT + 0.6, z], c: MAR, jit: 0.02 });
      const n = Math.round(Math.max(w, d) / 0.45);
      for (let i = 0; i <= n; i++) {
        const u = -0.5 + i / n;
        b.add(K.cyl(0.05, 0.07, 0.5, 6), { p: [w > d ? x + u * w : x, yT + 0.3, w > d ? z : z + u * d], c: MARD, jit: 0 });
      }
    }
    const zd = (ZF + ZB) / 2 - 0.2,
      RD = 1.75,
      HT = 1.3;
    b.group({ p: [0, 0, zd] }, g => {
      g.add(K.cyl(RD + 0.15, RD + 0.25, 0.3, 16), { p: [0, yT + 0.15, 0], c: MARD, jit: 0.02 });
      g.add(K.cyl(RD, RD, HT, 16), { p: [0, yT + 0.3 + HT / 2, 0], c: MAR, jit: 0.02 });
      for (let j = 0; j < 8; j++) {
        const t = (j * TWO) / 8 + PI / 8;
        g.group({ p: [Math.sin(t) * (RD - 0.02), yT + 0.55, Math.cos(t) * (RD - 0.02)], r: [0, t, 0] }, h => {
          plat(h, archP(0.22, 0.6, 4), -0.02, 0.06, { c: VIT, c2: VITL, ch: 'g', jit: 0 });
        });
        g.add(K.box(0.14, HT, 0.14), { p: [Math.sin(t + PI / 8) * RD, yT + 0.3 + HT / 2, Math.cos(t + PI / 8) * RD], r: [0, t, 0], c: MARD, jit: 0 });
      }
      g.add(K.cyl(RD + 0.12, RD + 0.12, 0.14, 16), { p: [0, yT + 0.32 + HT, 0], c: DOR, ch: 's', jit: 0 });
    });
    let ytop;
    b.group({ p: [0, 0, zd] }, g => {
      ytop = dome(g, yT + 0.4 + HT, RD + 0.1, L >= 3);
    });
    // ---- la grue céleste (à droite) : colonne baguée d'or, bras doré, chaîne, bloc qui flotte sur un nuage ----
    const gx = W + 2.3,
      gz = 0.4,
      GH = 6.6;
    b.add(K.cyl(0.55, 0.65, 0.4, 10), { p: [gx, 0.2, gz], c: MARD, jit: 0.02 });
    b.add(K.cyl(0.32, 0.38, GH, 10), { p: [gx, GH / 2 + 0.2, gz], c: MAR, c2: 0xfffaf0, jit: 0.02 });
    for (const y of [1.2, 3.0, 4.8]) b.add(K.cyl(0.4, 0.4, 0.12, 10), { p: [gx, y, gz], c: DOR, ch: 's', jit: 0 });
    b.add(K.oct(0.3), { p: [gx, GH + 0.45, gz], s: [1, 1.5, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
    b.add(K.box(0.24, 0.24, 3.4), { p: [gx, GH, gz + 1.3], c: DOR, c2: DORL, ch: 's', jit: 0 });
    b.add(K.box(0.12, 0.12, 2.0), { p: [gx, GH - 0.75, gz + 0.85], r: [-0.65, 0, 0], c: DOR, ch: 's', jit: 0 });
    const chaine = (x, y0, y1, z) => {
      const n = Math.max(2, Math.round((y0 - y1) / 0.22));
      for (let i = 0; i < n; i++) b.add(K.torus(0.07, 0.022, 3, 6), { p: [x, y0 - i * ((y0 - y1) / n), z], r: [0, (i % 2) * (PI / 2), PI / 2], c: DOR, ch: 's', jit: 0 });
    };
    tourne([gx + 0.55, 1.55, gz], 1.25, 18, 'x', 0.3, 0.16);
    tourne([gx + 0.5, 3.05, gz + 0.35], 0.45, 8, 'x', -0.83, 0.12);
    b.add(K.box(0.12, 0.12, 0.9), { p: [gx + 0.42, 1.55, gz], r: [0, 0, 0], c: MARD, jit: 0 });
    b.add(K.cyl(0.08, 0.08, 0.7, 8), { p: [gx + 0.22, 1.55, gz], r: [0, 0, PI / 2], c: DOR, ch: 's', jit: 0 });
    const cz = gz + 2.85;
    chaine(gx, GH - 0.15, GH - 2.4, cz);
    if (or) chaine(gx, GH - 0.15, GH - 2.4, cz - 1.0);
    // le bloc accroché et ce qui flotte (pièce animée : ça monte et descend doucement)
    bloc(fl, [gx, GH - 3.15, cz - (or ? 0.5 : 0)], or ? 0.95 : 0.8, 0.3);
    nuage(fl, [gx, GH - 3.4, cz - (or ? 0.5 : 0)], 1.0);
    for (const [x, y, z, s, ry] of [[-W - 1.0, 2.2, ZF + 0.9, 0.7, 0.2], [-W - 2.0, 3.1, ZF - 0.5, 0.6, -0.4], [-W - 1.2, 4.1, ZF - 1.9, 0.5, 0.6]]) {
      bloc(fl, [x, y, z], s, ry);
      nuage(fl, [x, y - 0.18, z], s * 1.3);
    }
    parts.push({ name: 'flotte', b: fl, parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.35, sp: 0.45 }] });
    col.push([gx, gz, 0.8]);
    // ---- la vasque de cristaux d'Azium (à gauche, devant) ----
    const vx = -W - 1.0,
      vz = ZF + 2.6;
    b.add(K.cyl(0.55, 0.35, 0.6, 10), { p: [vx, 0.3, vz], c: MARD, c2: MAR, jit: 0.02 });
    b.add(K.cyl(0.85, 0.6, 0.35, 12), { p: [vx, 0.78, vz], c: MAR, jit: 0.02 });
    b.add(K.torus(0.85, 0.05, 4, 16), { p: [vx, 0.96, vz], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    for (const [dx, dz, s, rx, rz] of [[0, 0, 1.6, 0, 0], [-0.35, -0.1, 1.2, 0.15, 0.35], [0.32, 0.12, 1.25, -0.1, -0.3], [0.05, 0.38, 1.0, 0.35, 0.05], [-0.1, -0.4, 1.0, -0.35, -0.1]])
      cristal(b, [vx + dx, 0.92, vz + dz], s, rx, rz);
    col.push([vx, vz, 0.9]);
    // ---- cyprès et lanternes de cristal ----
    for (const sx of [-1, 1]) cypres(b, sx * (W + 1.15), ZF + 0.5 + (sx > 0 ? 1.6 : -0.2), 1.0);
    for (const sx of [-1, 1]) lanterne(b, [sx * 1.95, Y0, ZF + 2.7], or, VIT);
    // ---- niveau 2+ : la pergola de l'établi (à gauche, au fond) ----
    if (L >= 2) {
      const px = -1.2,
        pz = ZB - 2.0;
      for (const dx of [-0.95, 0.95]) for (const dz of [-1.0, 1.0]) colonne(b, [px + dx, 0.0, pz + dz], 3.0, 0.16, or);
      for (const dx of [-0.95, 0.95]) b.add(K.box(0.16, 0.18, 2.5), { p: [px + dx, 3.08, pz], c: DOR, ch: 's', jit: 0 });
      for (let i = 0; i < 5; i++) b.add(K.box(2.3, 0.1, 0.1), { p: [px, 3.22, pz - 0.9 + i * 0.45], c: DOR, c2: DORL, ch: 's', jit: 0 });
      b.add(K.box(1.5, 0.1, 1.3), { p: [px, 0.95, pz], c: MAR, jit: 0.02 });
      for (const dx of [-0.6, 0.6]) b.add(K.box(0.12, 0.9, 1.1), { p: [px + dx, 0.45, pz], c: MARD, jit: 0 });
      b.add(K.box(1.0, 0.03, 0.7), { p: [px - 0.1, 1.01, pz + 0.1], r: [0, 0.2, 0], c: PLAN, c2: 0x4a8ef0, jit: 0 });
      b.add(K.cyl(0.14, 0.16, 0.35, 8), { p: [px + 0.45, 1.18, pz - 0.3], c: MAR, jit: 0 });
      b.add(K.cone(0.18, 0.25, 8), { p: [px + 0.45, 1.48, pz - 0.3], c: DOR, ch: 's', jit: 0 });
      col.push([px, pz, 1.5]);
    }
    // ---- niveau 3+ : l'anneau de blocs de Marbrufle qui tourne autour du dôme ----
    if (L >= 3) {
      const R = RD + 2.4,
        yc = yT + 0.4 + HT + 1.5;
      for (let j = 0; j < 6; j++) {
        const t = (j * TWO) / 6;
        bloc(an, [Math.sin(t) * R, yc - 0.3, zd + Math.cos(t) * R], 0.6, t);
        nuage(an, [Math.sin(t) * R, yc - 0.42, zd + Math.cos(t) * R], 0.75);
        an.add(K.oct(0.08), { p: [Math.sin(t + PI / 6) * R, yc, zd + Math.cos(t + PI / 6) * R], c: AZL, ch: 'g', jit: 0 });
      }
      parts.push({ name: 'anneau', b: an, parent: 'body', pivot: [0, yc, zd], anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.35 }] });
    }
    // ---- niveau 4+ : deux tourelles à dôme aux angles arrière, des bannières violettes ----
    if (L >= 4) {
      for (const sx of [-1, 1]) {
        const tx = sx * (W - 0.1),
          tz = ZB + 0.1;
        b.add(K.cyl(0.55, 0.6, 1.6, 10), { p: [tx, yT + 0.8, tz], c: MAR, jit: 0.02 });
        b.add(K.cyl(0.62, 0.62, 0.1, 10), { p: [tx, yT + 1.62, tz], c: DOR, ch: 's', jit: 0 });
        b.group({ p: [tx, 0, tz] }, g => dome(g, yT + 1.65, 0.6, or));
        for (let j = 0; j < 4; j++) {
          const t = (j * TWO) / 4 + PI / 4;
          b.group({ p: [tx + Math.sin(t) * 0.58, yT + 0.6, tz + Math.cos(t) * 0.58], r: [0, t, 0] }, h => plat(h, archP(0.13, 0.4, 4), -0.02, 0.05, { c: VIT, c2: VITL, ch: 'g', jit: 0 }));
        }
      }
      for (const sx of [-1, 1]) {
        const bx = sx * 1.95,
          bz = zp + 0.3;
        b.add(K.box(0.75, 1.5, 0.04), { p: [bx, Y0 + hc - 1.0, bz], c: VIT, c2: 0xb48cff, jit: 0.02 });
        b.add(K.box(0.8, 0.08, 0.06), { p: [bx, Y0 + hc - 0.22, bz], c: DOR, ch: 's', jit: 0 });
        b.add(K.oct(0.12), { p: [bx, Y0 + hc - 0.9, bz + 0.04], c: DORL, ch: 's', jit: 0 });
      }
    }
    // ---- niveau 5 : le cristal flottant au sommet et ses éclats ----
    if (or) {
      const yc = ytop + 1.2;
      cr.add(K.oct(0.55), { p: [0, yc, zd], s: [1, 1.7, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
      for (let j = 0; j < 5; j++) {
        const t = (j * TWO) / 5;
        cr.add(K.oct(0.14), { p: [Math.sin(t) * 1.0, yc + (j % 2) * 0.3 - 0.15, zd + Math.cos(t) * 1.0], s: [1, 1.6, 1], c: AZ, c2: AZL, ch: 'g', jit: 0 });
      }
      const ar = K.make(790);
      ar.add(K.torus(1.35, 0.05, 4, 28), { p: [0, yc, zd], r: [PI / 2 + 0.35, 0, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
      ar.add(K.torus(1.15, 0.05, 4, 26), { p: [0, yc, zd], r: [0.4, 0, PI / 2], c: DOR, c2: DORL, ch: 's', jit: 0 });
      parts.push({ name: 'armille', b: ar, parent: 'body', pivot: [0, yc, zd], anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.7 }] });
      parts.push({ name: 'cristal', b: cr, parent: 'body', pivot: [0, yc, zd], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.5 }, { k: 'pos', axis: 'y', amp: 0.15, sp: 1.1 }] });
    }
    return {
      parts: [{ name: 'body', b }].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      porte: [0, ZF + 2.6],
      lab: [0, (ytop || yT) + 1.6, zd],
      rad: 6.0
    };
  };
}
