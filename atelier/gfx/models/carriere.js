// MAQUETTE (agent idées, 5/12/2026, version céleste) : LA CARRIÈRE DE MARBRUFLE (MODELS['vil.carriere']) — « on mine du nuage noir » (Frédéric).
// Un nuage d'orage captif, amarré au-dessus d'une plate-forme de marbre par des chaînes d'or tendues vers des pylônes à cristal.
// Les carriers le taillent depuis un échafaudage de marbre et d'or : sous leurs pioches, le nuage se fige en blocs de Marbrufle
// (marbre blanc veiné de bleu) qu'une poulie dorée descend jusqu'aux piles. Des éclairs brillent dans le nuage, une pluie fine tombe dessous.
// Style céleste (Citadelle) : marbre blanc, filets d'or, cristaux violets. Une Carrière de plus à chaque évolution de l'île ; ctx.lvl (1 à 5) :
//   1 la plate-forme ronde, deux pylônes et leurs chaînes, un petit nuage, l'échafaudage, la poulie, une pile de blocs, le râtelier d'outils dorés
//   2 le nuage grossit, deux pylônes de plus, le chariot doré chargé de blocs
//   3 les éclairs et la pluie, un 2e étage d'échafaudage, des blocs à moitié figés sous le nuage
//   4 le paratonnerre de cristal qui capte les éclairs, des lanternes de cristal, une 2e pile
//   5 le bord du nuage s'illumine d'or, couronnes de cristal sur les pylônes, l'anneau de blocs qui tourne sous le nuage
{
  const { PAL } = K,
    PI = Math.PI,
    TWO = 2 * PI;
  const MAR = 0xf6f0e4,
    MARD = 0xddd6c9,
    GRIS = 0xb8c3d6,
    DOR = 0xe6b84a,
    DORL = 0xffd970,
    VIT = 0x9c6bff,
    VITL = 0xd6bcff,
    BLOC = 0xf6f3ec,
    BLOCD = 0xd9d3c5,
    VEINE = 0x8fcfe8,
    NOIR = 0x34324a,
    NOIRL = 0x57557a,
    NOIRD = 0x23223a,
    ECL = 0xfff3a0,
    PLUIE = 0x9fb6d8,
    BOIS = PAL.woodL,
    CORDE = 0xb89a6a;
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
  const bloc = (b, p, s, ry, gl) =>
    b.group({ p, r: [0, ry || 0, 0] }, b => {
      const h = s * 0.78,
        v = { c: VEINE, ch: gl ? 'g' : 'm', jit: 0 };
      b.add(K.box(s, h, s * 0.9, 1, 0.92), { p: [0, h / 2, 0], c: BLOCD, c2: BLOC, jit: 0.05 });
      b.add(K.box(s * 0.7, 0.02, 0.05), Object.assign({ p: [-s * 0.05, h + 0.005, s * 0.1], r: [0, 0.5, 0] }, v));
      b.add(K.box(s * 0.45, 0.02, 0.04), Object.assign({ p: [s * 0.15, h + 0.005, -s * 0.2], r: [0, -0.7, 0] }, v));
      b.add(K.box(s * 0.55, 0.04, 0.02), Object.assign({ p: [0, h * 0.55, s * 0.455], r: [0, 0, 0.35] }, v));
      b.add(K.box(0.02, 0.04, s * 0.5), Object.assign({ p: [s * 0.505, h * 0.4, 0], r: [-0.3, 0, 0] }, v));
    });
  // une chaîne d'or tendue de a à c (maillons alternés)
  const chaine = (b, a, c, mail) => {
    const l = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]),
      n = Math.max(3, Math.round(l / (mail || 0.3)));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      b.add(K.torus(0.1, 0.03, 3, 6), { p: [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - Math.sin(u * PI) * 0.25, a[2] + (c[2] - a[2]) * u], r: [(i % 2) * (PI / 2), Math.atan2(c[0] - a[0], c[2] - a[2]), 0], c: DOR, ch: 's', jit: 0 });
    }
  };
  // un pylône d'amarrage : socle, fût de marbre bagué d'or, cristal violet, anneau où s'attache la chaîne
  const pylone = (b, x, z, h, cour) => {
    b.add(K.box(0.9, 0.3, 0.9), { p: [x, 0.15, z], c: MARD, jit: 0.02 });
    b.add(K.cyl(0.22, 0.34, h, 4), { p: [x, 0.3 + h / 2, z], r: [0, PI / 4, 0], c: MARD, c2: MAR, jit: 0.02 });
    for (const y of [0.9, h * 0.6]) b.add(K.cyl(0.36, 0.36, 0.1, 8), { p: [x, y, z], c: DOR, ch: 's', jit: 0 });
    b.add(K.torus(0.18, 0.05, 4, 10), { p: [x, h + 0.1, z], c: DOR, ch: 's', jit: 0 });
    b.add(K.oct(0.22), { p: [x, h + 0.55, z], s: [1, 1.7, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
    if (cour) for (let j = 0; j < 5; j++) b.add(K.cone(0.05, 0.22, 4), { p: [x + Math.sin((j * TWO) / 5) * 0.28, h + 0.95, z + Math.cos((j * TWO) / 5) * 0.28], c: DORL, ch: 's', jit: 0 });
    return [x, h + 0.1, z];
  };
  const lanterne = (b, p, or) => {
    b.add(K.cyl(0.06, 0.08, 1.9, 6), { p: [p[0], p[1] + 0.95, p[2]], c: or ? DOR : MARD, ch: or ? 's' : 'm', jit: 0 });
    b.add(K.oct(0.2), { p: [p[0], p[1] + 2.15, p[2]], s: [1, 1.5, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
    b.add(K.torus(0.18, 0.03, 4, 10), { p: [p[0], p[1] + 2.15, p[2]], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    b.add(K.cone(0.08, 0.2, 6), { p: [p[0], p[1] + 2.55, p[2]], c: DOR, ch: 's', jit: 0 });
  };
  const pioche = (b, p, rz, masse) =>
    b.group({ p, r: [0, 0, rz] }, g => {
      g.add(K.box(0.05, 1.0, 0.05), { p: [0, 0.5, 0], c: MAR, jit: 0 });
      g.add(K.box(0.06, 0.08, 0.06), { p: [0, 0.82, 0], c: DOR, ch: 's', jit: 0 });
      if (masse) g.add(K.box(0.26, 0.14, 0.14), { p: [0, 1.0, 0], c: DOR, ch: 's', jit: 0 });
      else {
        g.add(K.box(0.5, 0.06, 0.06), { p: [0, 1.0, 0], c: DOR, ch: 's', jit: 0 });
        for (const sd of [1, -1]) g.add(K.cone(0.04, 0.14, 4), { p: [sd * 0.31, 1.0, 0], r: [0, 0, -sd * PI / 2], c: DORL, ch: 's', jit: 0 });
      }
    });

  MODELS['vil.carriere'] = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      or = L >= 5,
      b = K.make(911),
      nu = K.make(912),
      ec = K.make(913),
      an = K.make(914),
      parts = [],
      col = [];
    // ---- la plate-forme ronde de marbre : trois marches, filet d'or, rosace de dalles ----
    const RP = 4.3;
    for (let k = 0; k < 3; k++) b.add(K.cyl(RP + 0.6 - k * 0.3, RP + 0.7 - k * 0.3, 0.2, 24), { p: [0, 0.1 + k * 0.2, 0], c: k === 2 ? MAR : MARD, c2: MAR, jit: 0.02 });
    const Y0 = 0.6;
    b.add(K.torus(RP - 0.35, 0.05, 3, 32), { p: [0, Y0 + 0.01, 0], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    for (let j = 0; j < 8; j++) {
      const t = (j * TWO) / 8;
      b.add(K.box(0.08, 0.015, RP - 1.2), { p: [Math.sin(t) * (RP - 0.6) * 0.5, Y0 + 0.01, Math.cos(t) * (RP - 0.6) * 0.5], r: [0, t, 0], c: GRIS, jit: 0 });
    }
    b.add(K.cyl(1.1, 1.1, 0.03, 16), { p: [0, Y0 + 0.015, 0], c: GRIS, jit: 0 });
    // éclats de marbre tombés sur les dalles
    for (let i = 0; i < 16; i++) {
      const j = b.rnd(),
        a = b.rnd() * TWO;
      b.add(K.box(0.1 + j * 0.15, 0.07, 0.1 + j * 0.12), { p: [Math.sin(a) * (0.6 + j * 2.4), Y0 + 0.035, Math.cos(a) * (0.6 + j * 2.4)], r: [0, a, 0], c: j > 0.5 ? BLOC : BLOCD, jit: 0.1 });
    }
    // ---- le nuage noir captif (pièce qui flotte) : boules sombres, dessous plus noir, bords clairs ----
    const NC = [0.2, 7.4 + (L - 1) * 0.25, -0.6],
      NS = 1 + (L >= 2 ? 0.25 : 0) + (L >= 4 ? 0.15 : 0);
    const boules = [[0, 0, 0, 1.7], [1.5, -0.2, 0.3, 1.35], [-1.6, -0.15, -0.2, 1.4], [0.6, 0.6, -0.8, 1.2], [-0.7, 0.55, 0.7, 1.15], [2.6, -0.5, -0.4, 0.95], [-2.6, -0.45, 0.4, 1.0], [0.2, -0.6, 1.3, 1.0], [-0.3, -0.55, -1.4, 1.05], [1.3, 0.9, 0.6, 0.85], [-1.4, 0.8, -0.7, 0.8]];
    for (const [dx, dy, dz, r] of boules)
      nu.add(K.ico(r * NS, 1), { p: [NC[0] + dx * NS, NC[1] + dy * NS, NC[2] + dz * NS], s: [1, 0.72, 1], c: NOIRL, c2: NOIR, jit: 0.05 });
    for (const [dx, dz, r] of [[0, 0, 1.9], [1.6, 0.2, 1.3], [-1.6, -0.1, 1.35], [0.3, 1.2, 1.1], [-0.2, -1.3, 1.1]])
      nu.add(K.ico(r * NS, 1), { p: [NC[0] + dx * NS, NC[1] - 0.75 * NS, NC[2] + dz * NS], s: [1, 0.35, 1], c: NOIRD, c2: NOIR, jit: 0.04 });
    if (or)
      for (let j = 0; j < 10; j++) {
        const t = (j * TWO) / 10,
          rr = (2.6 + (j % 2) * 0.4) * NS;
        nu.add(K.ico(0.22 * NS, 0), { p: [NC[0] + Math.sin(t) * rr, NC[1] - 0.2 * NS + (j % 3) * 0.2, NC[2] + Math.cos(t) * rr * 0.75], s: [1.6, 0.5, 1.6], c: DOR, c2: DORL, ch: 'g', jit: 0.05 });
      }
    // le dessous taillé : des facettes de marbre là où les carriers ont travaillé, des blocs à moitié figés (niveau 3+)
    for (const [dx, dz, s] of [[-0.4, 0.5, 0.9], [0.7, -0.1, 0.75]]) nu.add(K.box(s, 0.12, s * 0.8), { p: [NC[0] + dx, NC[1] - 0.95 * NS, NC[2] + dz], r: [0, dx, 0], c: BLOCD, c2: BLOC, jit: 0.03 });
    if (L >= 3)
      for (const [dx, dz, ry] of [[-0.9, 0.2, 0.3], [0.5, 0.7, -0.4], [0.9, -0.6, 0.8]]) {
        bloc(nu, [NC[0] + dx, NC[1] - 1.55 * NS, NC[2] + dz], 0.6, ry, or);
        nu.add(K.ico(0.35, 0), { p: [NC[0] + dx + 0.1, NC[1] - 1.0 * NS, NC[2] + dz], s: [1.3, 0.7, 1.3], c: NOIR, c2: NOIRL, jit: 0.05 });
      }
    parts.push({ name: 'nuage', b: nu, parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.22, sp: 0.35 }] });
    // ---- les éclairs dans le nuage et la pluie fine (niveau 3+) : pièce qui clignote ----
    if (L >= 3) {
      const zig = (x, y, z, n, s) => {
        let px = x,
          py = y;
        for (let i = 0; i < n; i++) {
          const nx = px + (i % 2 ? 0.28 : -0.28) * s,
            ny = py - 0.42 * s;
          poutre(ec, [px, py, z], [nx, ny, z], 0.05, 0.07, { c: ECL, ch: 'g', jit: 0 });
          px = nx;
          py = ny;
        }
      };
      zig(NC[0] - 0.8, NC[1] + 0.3, NC[2] + 1.6 * NS, 4, 1.1);
      zig(NC[0] + 1.4, NC[1] + 0.1, NC[2] + 1.2 * NS, 3, 0.9);
      for (let i = 0; i < 26; i++) {
        const j = (i * 0.618) % 1,
          a = i * 2.4,
          r = 0.4 + j * 2.0;
        ec.add(K.box(0.02, 0.5, 0.02), { p: [NC[0] + Math.sin(a) * r, NC[1] - 2.0 - j * 2.2, NC[2] + Math.cos(a) * r * 0.8], c: PLUIE, jit: 0 });
      }
      parts.push({ name: 'eclairs', b: ec, parent: 'body', pivot: [NC[0], NC[1], NC[2]], anim: [{ k: 'scl', axis: 'y', amp: 0.06, sp: 9 }] });
    }
    // ---- les pylônes et les chaînes d'or qui tiennent le nuage ----
    const PY = L >= 2 ? [[-3.6, -2.6], [3.6, -2.6], [-3.8, 2.0], [3.8, 2.0]] : [[-3.6, -2.4], [3.6, -2.4]];
    for (const [x, z] of PY) {
      const h = 3.6,
        top = pylone(b, x, z, h, or),
        to = [NC[0] + Math.sign(x) * 2.2 * NS, NC[1] - 0.4 * NS, NC[2] + Math.sign(z) * 0.9 * NS];
      chaine(b, top, to, 0.32);
      col.push([x, z, 0.6]);
    }
    // ---- l'échafaudage de marbre et d'or qui monte sous le nuage, l'échelle, la plate-forme des carriers ----
    const ex = -0.9,
      ez = -0.2,
      eh = NC[1] - 1.2 * NS - 0.2,
      ew = 2.2,
      ed = 1.6;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        b.add(K.cyl(0.08, 0.09, eh - Y0, 6), { p: [ex + (sx * ew) / 2, Y0 + (eh - Y0) / 2, ez + (sz * ed) / 2], c: MAR, jit: 0 });
        b.add(K.box(0.24, 0.2, 0.24), { p: [ex + (sx * ew) / 2, Y0 + 0.1, ez + (sz * ed) / 2], c: MARD, jit: 0 });
      }
    const etages = L >= 3 ? [eh * 0.5, eh] : [eh];
    for (const y of etages) {
      b.add(K.box(ew + 0.3, 0.1, ed + 0.3), { p: [ex, y, ez], c: BOIS, c2: 0xd8b98a, jit: 0.03 });
      b.add(K.box(ew + 0.32, 0.06, 0.06), { p: [ex, y + 0.55, ez + ed / 2 + 0.15], c: DOR, ch: 's', jit: 0 });
      b.add(K.box(0.06, 0.06, ed + 0.32), { p: [ex - ew / 2 - 0.15, y + 0.55, ez], c: DOR, ch: 's', jit: 0 });
      for (const dx of [-ew / 2 - 0.15, 0, ew / 2 + 0.15]) b.add(K.box(0.05, 0.55, 0.05), { p: [ex + dx, y + 0.28, ez + ed / 2 + 0.15], c: MARD, jit: 0 });
    }
    for (const sz of [-1, 1]) poutre(b, [ex - ew / 2, Y0 + 0.2, ez + (sz * ed) / 2], [ex + ew / 2, eh * 0.5 - 0.1, ez + (sz * ed) / 2], 0.05, 0.05, { c: DOR, ch: 's', jit: 0 });
    for (const dx of [-0.22, 0.22]) poutre(b, [ex + ew / 2 + 0.8 + dx, Y0, ez + 0.4], [ex + ew / 2 + 0.05 + dx, eh, ez + 0.4], 0.06, 0.06, { c: MAR, jit: 0 });
    for (let k = 1; k < Math.round((eh - Y0) / 0.38); k++) {
      const u = k / Math.round((eh - Y0) / 0.38);
      b.add(K.box(0.05, 0.04, 0.5), { p: [ex + ew / 2 + 0.8 - u * 0.75, Y0 + u * (eh - Y0), ez + 0.4], c: DOR, ch: 's', jit: 0 });
    }
    // des pioches posées sur la plate-forme du haut
    pioche(b, [ex - 0.5, eh + 0.05, ez - 0.3], 1.2, false);
    pioche(b, [ex + 0.4, eh + 0.05, ez + 0.4], -1.3, true);
    col.push([ex, ez, 1.6]);
    // ---- la poulie dorée et le bloc qui descend ----
    const qx = 1.6,
      qz = 0.3,
      qy = NC[1] - 1.0 * NS;
    b.add(K.cyl(0.22, 0.22, 0.12, 12), { p: [qx, qy, qz], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    b.add(K.torus(0.22, 0.04, 4, 12), { p: [qx, qy, qz], c: DORL, ch: 's', jit: 0 });
    chaine(b, [qx, qy + 0.2, qz], [NC[0] + 0.9, NC[1] - 0.5, NC[2] + 0.4], 0.28);
    b.add(K.cyl(0.02, 0.02, qy - 2.6, 4), { p: [qx + 0.2, (qy + 2.6) / 2, qz], c: CORDE, jit: 0 });
    bloc(b, [qx + 0.2, 1.75, qz], 0.8, 0.3, or);
    for (const sd of [1, -1]) poutre(b, [qx + 0.2, 2.62, qz], [qx + 0.2 + sd * 0.35, 2.3, qz], 0.02, 0.02, { c: CORDE, jit: 0 });
    // ---- les piles de blocs, le râtelier d'outils dorés ----
    const bx = 2.3,
      bz = 2.4;
    bloc(b, [bx, Y0, bz], 0.85, 0.1, or);
    bloc(b, [bx + 0.95, Y0, bz - 0.3], 0.8, -0.2, or);
    bloc(b, [bx + 0.45, Y0 + 0.66, bz - 0.1], 0.78, 0.35, or);
    col.push([bx + 0.5, bz, 1.0]);
    if (L >= 4) {
      bloc(b, [-2.6, Y0, 2.4], 0.82, 0.3, or);
      bloc(b, [-1.7, Y0, 2.7], 0.78, -0.1, or);
      bloc(b, [-2.2, Y0 + 0.64, 2.5], 0.74, 0.6, or);
      bloc(b, [-2.15, Y0 + 1.22, 2.5], 0.6, 0.1, or);
      col.push([-2.2, 2.5, 1.0]);
    }
    const rx = -3.0,
      rz = 0.2;
    for (const dz of [-0.6, 0.6]) b.add(K.cyl(0.07, 0.08, 1.4, 6), { p: [rx, Y0 + 0.7, rz + dz], c: MAR, jit: 0 });
    for (const y of [0.35, 1.25]) b.add(K.box(0.08, 0.08, 1.4), { p: [rx, Y0 + y, rz], c: DOR, ch: 's', jit: 0 });
    pioche(b, [rx + 0.08, Y0, rz - 0.4], -0.15, false);
    pioche(b, [rx + 0.08, Y0, rz - 0.02], -0.12, true);
    pioche(b, [rx + 0.08, Y0, rz + 0.35], -0.17, false);
    // ---- niveau 2+ : le chariot doré chargé de blocs ----
    if (L >= 2) {
      b.group({ p: [0.6, Y0, 3.2], r: [0, -0.4, 0] }, g => {
        g.add(K.box(1.2, 0.12, 1.7), { p: [0, 0.6, 0], c: MAR, jit: 0.02 });
        for (const sx of [-1, 1]) g.add(K.box(0.06, 0.3, 1.7), { p: [sx * 0.6, 0.8, 0], c: DOR, ch: 's', jit: 0 });
        for (const sx of [-1, 1])
          g.group({ p: [sx * 0.7, 0.42, 0.1], r: [0, PI / 2, 0] }, w => {
            w.add(K.torus(0.4, 0.05, 4, 16), { c: DOR, ch: 's', jit: 0 });
            for (let i = 0; i < 3; i++) w.add(K.box(0.8, 0.04, 0.04), { r: [0, 0, (i * PI) / 3], c: MARD, jit: 0 });
          });
        bloc(g, [-0.25, 0.66, -0.35], 0.55, 0.1, or);
        bloc(g, [0.25, 0.66, 0.3], 0.55, -0.2, or);
      });
      col.push([0.6, 3.2, 1.0]);
    }
    // ---- niveau 4+ : le paratonnerre de cristal, les lanternes ----
    if (L >= 4) {
      const px = 2.9,
        pz = -1.4,
        ph = NC[1] - 1.6;
      b.add(K.cyl(0.5, 0.6, 0.35, 8), { p: [px, Y0 + 0.17, pz], c: MARD, jit: 0.02 });
      b.add(K.cyl(0.08, 0.14, ph - Y0, 6), { p: [px, Y0 + (ph - Y0) / 2, pz], c: DOR, c2: DORL, ch: 's', jit: 0 });
      b.add(K.oct(0.35), { p: [px, ph + 0.4, pz], s: [1, 1.8, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
      poutre(ec, [px, ph + 1.0, pz], [NC[0] + 1.8, NC[1] - 0.5, NC[2] - 0.6], 0.05, 0.07, { c: ECL, ch: 'g', jit: 0 });
      col.push([px, pz, 0.6]);
      for (const [x, z] of [[-1.6, 3.9], [1.9, 4.0]]) lanterne(b, [x, Y0, z], or);
    }
    // ---- niveau 5 : l'anneau de blocs qui tourne sous le nuage ----
    if (or) {
      const R = 3.0,
        yc = NC[1] - 2.2;
      for (let j = 0; j < 6; j++) {
        const t = (j * TWO) / 6;
        bloc(an, [NC[0] + Math.sin(t) * R, yc, NC[2] + Math.cos(t) * R], 0.5, t, true);
        an.add(K.oct(0.1), { p: [NC[0] + Math.sin(t + PI / 6) * R, yc + 0.3, NC[2] + Math.cos(t + PI / 6) * R], c: VITL, ch: 'g', jit: 0 });
      }
      parts.push({ name: 'anneau', b: an, parent: 'body', pivot: [NC[0], yc, NC[2]], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.3 }] });
    }
    return {
      parts: [{ name: 'body', b }].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      porte: [0, RP + 0.8],
      plate: [ex, L >= 3 ? eh * 0.5 + 0.05 : Y0 + 0.02, ez, ew, ed], // (ressources) où les carriers se tiennent (lobby/carrieres.js) : le 1er étage de l'échafaudage (niveau 3+), sinon le pied ; le plateau du haut est collé au nuage
      lab: [0, NC[1] + 2.4 * NS, NC[2]],
      rad: RP + 0.8
    };
  };
}
