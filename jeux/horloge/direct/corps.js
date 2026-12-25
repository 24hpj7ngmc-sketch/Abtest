// Le décor de la partie : la map, les six champions (deux fois plus grands), leurs jauges, les rouages et les tirs. Sert au Direct (queue.js) et au Studio (rejoue.js).
const NR = 14; // les rouages montrés au plus
function corpsPartie(CHAMP) {
  const map = MODELS['map.horloge']({ jeu: 1 }),
    PI = Math.PI,
    GR = 2.1,
    parts = (map.parts = map.parts.filter(p => p.name !== 'nuages' && p.name !== 'balancier')),
    PAL = K.PAL;
  // les champions, leur anneau d'équipe, leur vie, leur sac et leurs tirs
  const EQ = [0xffc93d, 0x6fa8ff];
  CHAMP.forEach((c, i) => {
    const q = K.make(500 + i), v = K.make(510 + i), s = K.make(520 + i), t = K.make(530 + i);
    q.group({ s: GR }, q => {
      for (const p of MODELS['hero.' + c.cle]({ el: c.el, P: K.EL[c.el] }).parts) q.use(p.b, {});
      q.add(K.torus(0.85, 0.12, 5, 18), { p: [0, 0.12, 0], r: [PI / 2, 0, 0], c: EQ[i % 2], ch: 'g', jit: 0 });
    });
    v.add(K.box(3.4, 0.42, 0.42), { c: EQ[i % 2], ch: 'g', jit: 0 });
    for (let k = 0; k < 8; k++) s.add(K.box(0.34, 0.4, 0.4), { p: [Math.sin((k * PI) / 4) * 0.72, 0, Math.cos((k * PI) / 4) * 0.72], r: [0, (k * PI) / 4, 0], c: PAL.goldD, ch: 's' });
    s.add(K.cyl(0.66, 0.66, 0.36, 10), { c: PAL.gold, ch: 's' });
    t.add(K.box(0.2, 0.2, 1), { p: [0, 0, -0.5], c: K.EL[c.el].glow, ch: 'g', jit: 0 });
    t.add(K.oct(0.5), { p: [0, 0, 0], s: [1, 1, 0.02], c: K.EL[c.el].main, ch: 'g', jit: 0 });
    parts.push({ name: 'j' + i, b: q }, { name: 'v' + i, b: v }, { name: 's' + i, b: s }, { name: 't' + i, b: t });
  });
  // les rouages à ramasser
  for (let k = 0; k < NR; k++) {
    const g = K.make(560 + k);
    for (let n = 0; n < 8; n++) g.add(K.box(0.45, 0.5, 0.5), { p: [Math.sin((n * PI) / 4) * 1.1, 0, Math.cos((n * PI) / 4) * 1.1], r: [0, (n * PI) / 4, 0], c: PAL.goldD, ch: 's' });
    g.add(K.torus(0.8, 0.3, 5, 12), { r: [PI / 2, 0, 0], c: PAL.gold, ch: 's' });
    g.add(K.cyl(0.12, 0.3, 5, 6), { p: [0, 3, 0], c: 0xffe9a0, ch: 'g', jit: 0 });
    parts.push({ name: 'r' + k, b: g, anim: [{ k: 'rot', axis: 'y', spin: true, sp: 2 }] });
  }
  // les deux jauges, de part et d'autre du sablier : les rouages posés
  [0, 1].forEach(e => {
    const g = K.make(580 + e);
    g.add(K.cyl(0.8, 0.8, 13, 10), { p: [0, 6.5, 0], c: EQ[e], ch: 'g', jit: 0 });
    parts.push({ name: 'jauge' + e, b: g });
    for (let n = 1; n <= 3; n++) map.parts[0].b.add(K.torus(1, 0.14, 5, 14), { p: [e ? -5.6 : 5.6, 1 + (13 * n) / 3, 0], r: [PI / 2, 0, 0], c: PAL.gold, ch: 's' });
  });
  return { parts, morceaux: map.morceaux };
}
