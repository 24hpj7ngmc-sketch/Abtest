return { HOR, TER, CHAMP, REG };
})();
MODELS['partie.horloge'] = () => {
  const { HOR, TER, CHAMP, REG } = REGLES,
    map = MODELS['map.horloge']({ jeu: 1 }),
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
  const NR = 14;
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
  // la partie : on la joue d'un trait, et on garde 12 images par seconde
  const S = HOR.creer({ joueur: -1, graine: GRAINE }), F = [], place = new Map(), tirs = CHAMP.map(() => null), tourne = CHAMP.map((_, i) => S.P[i].yaw);
  let flip = 0, flipV = 0;
  for (let n = 0; F.length < 12 * 420; n++) {
    if (!S.fin) HOR.pas(S, 1 / 60);
    for (const e of S.ev) {
      if (e.k === 'tir' && !e.muet) tirs[e.de] = { x: e.x, y: e.y, z: e.z, yaw: e.yaw, pitch: e.pitch, l: e.l, n: 0 };
      if (e.k === 'perce') tirs[e.de] = { x: e.x, y: e.y, z: e.z, yaw: e.yaw, pitch: 0, l: 90, n: -1, gros: 5 };
      if (e.k === 'repare') flip += PI;
    }
    S.ev.length = 0;
    flipV += Math.min(PI / 100, flip - flipV);
    if (n % 5) continue;
    const libres = new Set(Array.from({ length: NR }, (_, k) => k));
    for (const [id, k] of place) S.R.some(r => r.id === id) ? libres.delete(k) : place.delete(id);
    const P = {
      grande: { r: [0, S.H.g, 0] }, petite: { r: [0, S.H.p, 0] }, sablier: { r: [flipV, 0, 0] },
      colosse: { p: [0, (S.H.k + 1) % 6 === 4 ? 1.6 : 0, 0] },
      main: { p: [0, S.colosse > 0 ? 6 : (S.H.k + 1) % 6 === 4 ? 2 : 0, 0] }
    };
    for (const r of S.R) {
      if (!place.has(r.id) && libres.size) { const k = [...libres][0]; libres.delete(k); place.set(r.id, k); }
      const k = place.get(r.id);
      if (k !== undefined) P['r' + k] = { p: [r.x, r.y + 1.1, r.z] };
    }
    for (const k of libres) P['r' + k] = { p: [0, -40, 0], s: [0, 0, 0] };
    S.P.forEach((p, i) => {
      const mort = p.mort > 0, z = mort ? [0, 0, 0] : [1, 1, 1], T = tirs[i];
      tourne[i] += TER.angle(p.yaw - tourne[i]);
      P['j' + i] = { p: [p.x, p.y, p.z], r: [0, tourne[i], 0], s: z };
      P['v' + i] = { p: [p.x, p.y + 6, p.z], s: mort ? z : [Math.max(0.05, p.pv / p.max), 1, 1] };
      const g = p.sac ? 0.7 + p.sac * 0.35 : 0;
      P['s' + i] = { p: [p.x, p.y + 7.3, p.z], s: mort ? z : [g, g, g] };
      // un trait de tir : l'axe z de la part est tourné vers la cible (ordre x, y, z : le regard d'abord, la hauteur est négligée)
      if (T && T.n < 1) P['t' + i] = { p: [T.x, T.y + 1.2, T.z], r: [0, T.yaw, 0], s: [T.gros || 1, T.gros || 1, Math.max(0.5, T.l)] }, T.n++;
      else P['t' + i] = { p: [p.x, p.y + 2.8, p.z], r: [0, tourne[i], 0], s: [0, 0, 0] };
    });
    [0, 1].forEach(e => (P['jauge' + e] = { p: [e ? -5.6 : 5.6, 1, 0], s: [1, Math.max(0.02, Math.min(1, (S.eq[e].repas * REG.parRepa + S.eq[e].rouages) / (REG.repas * REG.parRepa))), 1] }));
    const requin = S.requin ? S.requin.t : 0, [x0, z0] = TER.monde(2, 0, 0), [x1, z1] = TER.monde(2, 0, -11);
    P.requin = { p: [(x1 - x0) * requin, 9 * Math.sin(Math.PI * requin), (z1 - z0) * requin] };
    for (const k of [0, 1, 2]) P['arc' + k] = { s: S.H.foudre && Math.sin(S.t * (30 + k * 7)) > -0.3 ? [1, 1, 1] : [0, 0, 0] };
    F.push(P);
    if (S.fin && S.t && F.fini === undefined) F.fini = F.length;
    if (F.fini && F.length > F.fini + 30) break;
  }
  const D = 28, scenes = [];
  for (let k = 0; k * D * 12 < F.length - 24; k++) {
    const d = Math.min(D, F.length / 12 - k * D), m = k * D;
    scenes.push({ nom: 'Partie ' + Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), duree: d, pose: t => F[Math.min(F.length - 1, Math.round((k * D + t) * 12))] });
  }
  return { parts, morceaux: map.morceaux, scenes, nom: "L'Horloge des Six : la partie", bilan: { S, F } };
};
}
