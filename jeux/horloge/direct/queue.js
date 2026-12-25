return { HOR, TER, CHAMP, REG };
})();
MODELS['partie.horloge'] = () => {
  const { HOR, TER, CHAMP, REG } = REGLES,
    PI = Math.PI,
    { parts, morceaux } = corpsPartie(CHAMP);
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
  return { parts, morceaux, scenes, nom: "L'Horloge des Six : la partie", bilan: { S, F } };
};
}
