// [regles/terrain.js] L'Horloge des Six : où l'on marche, ce qui arrête, par où l'on passe. Aucune 3D : tourne aussi sous Node (tests, partie simulée).
// Mêmes mesures que la map (dessin/modeles/lobby/map-horloge.js) : cadran de 16,5 m, îles de 13 m à 46 m du centre, grande aiguille à deux bouts.
// Une île se décrit dans son repère : +z vers le large, −z vers le cadran.
const TER = (() => {
  const PI = Math.PI,
    TAU = PI * 2,
    LOIN = 46,
    R_ILE = 12.3,
    R_CADRAN = 16.6,
    R_ILOT = 39.837, // les îlots des ponts de pierre, entre deux îles
    VIDE = -1e9,
    ILES = ['feu', 'vent', 'eau', 'bois', 'terre', 'elec'],
    ang = i => (i * PI) / 3,
    monde = (i, x, z) => {
      const a = ang(i);
      return [Math.sin(a) * LOIN + x * Math.cos(a) + z * Math.sin(a), Math.cos(a) * LOIN - x * Math.sin(a) + z * Math.cos(a)];
    },
    local = (i, X, Z) => {
      const a = ang(i),
        x = X - Math.sin(a) * LOIN,
        z = Z - Math.cos(a) * LOIN;
      return [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
    };
  // ce qui arrête, par île : [x, z, rayon, hauteur du dessus] (on monte sur ce qui est bas, en sautant)
  const OBST = [
    [[0, 4, 6.4, 9], [-6.6, -4.3, 1.5, 2.6], [6, -5.1, 1.5, 2.6], [-9.7, 1.2, 1.3, 2.4], [3.2, -8.2, 1.3, 2.4], [-4.6, -6.9, 0.9, 1.4]],
    [[-5.2, 4.6, 2.9, 10], [6, 6.4, 2.2, 8], [-3.6, -8, 1.1, 1.2], [3.8, -7.6, 1.1, 1.2], [-7.4, -7, 1.1, 1], [9.6, 1.4, 1.1, 1.3]],
    [[0.5, 6.4, 3.8, 6], [-7.4, -5.2, 0.9, 2.2], [6.8, -6.8, 0.9, 2], [-10, 2.4, 0.9, 2], [10.2, 1.4, 0.9, 2.2], [-4, -9, 0.7, 1.6]],
    [[0, 3, 4.3, 7.4], [-7, -5.6, 1.2, 1.3], [6.6, -6.4, 1.3, 1.3], [-3.2, -8.2, 0.9, 1.3], [9.8, 0.6, 1.1, 1.3], [-9.6, -0.6, 1.5, 1.3]],
    [[0, 4, 5.8, 8], [-5.4, 2, 1.5, 3], [-7, -0.9, 1.6, 2.2], [-7.6, -4.3, 1.7, 1.7], [5.4, 2, 1.5, 3.6], [6.2, -0.6, 1.6, 3], [6.4, -3.7, 1.8, 2.3], [6.4, -6.5, 1.3, 2.4], [-3, -8.4, 0.9, 1.7], [3.4, -9, 0.9, 1.5], [9.8, 2.6, 0.9, 2.6], [10.6, -1.6, 0.9, 1.8]],
    [[0, 4, 4, 14], [-8.2, -3.4, 1.15, 4], [8.2, -3.4, 1.15, 4], [0, -8.2, 1.15, 4], [-4.4, -8, 1.1, 1.3], [4.6, -7.8, 1.1, 1.3], [-10, 2.6, 1.1, 1.3], [10.2, 2.4, 1.1, 1.3]]
  ];
  // les étages : des disques où l'on se tient [x, z, rayon, hauteur]
  const ETAGES = [[], [], [], [], [], []];
  for (let k = 0; k < 6; k++) ETAGES[1].push([1.8 + 1.9 * Math.sin(k * 0.95), 0.6 + 1.9 * Math.cos(k * 0.95), 1, 0.78 + k * 0.85]);
  ETAGES[1].push([0.6, 0.5, 2.2, 5.75]);
  for (let k = 0; k < 9; k++) {
    const a = 2.6 - k * 0.42,
      r = 5.3 - k * 0.03;
    ETAGES[3].push([Math.sin(a) * r, 3 + Math.cos(a) * r, 1.02, 1.1 + k * 0.83]);
  }
  ETAGES[3].push([0, 3, 4.9, 7.87]);
  // les tremplins de l'île du vent
  const TREMPLINS = [[-9, -3.4], [8.6, -3.8]].map(p => monde(1, ...p));
  const FIXES = [];
  OBST.forEach((L, i) => L.forEach(([x, z, r, h]) => FIXES.push([...monde(i, x, z), r, h, 0])));
  FIXES.push([0, 0, 4.4, 20, 0]);
  FIXES.push([...monde(3, 0, 3), 3.3, 12, 7.6]); // le tronc, au-dessus de la terrasse
  for (let k = 0; k < 12; k++) FIXES.push([Math.sin(((k + 0.5) * PI) / 6) * 14.3, Math.cos(((k + 0.5) * PI) / 6) * 14.3, 0.95, 1.5, 0]);
  const ILOTS = ILES.map((_, i) => {
    const a = ang(i) + PI / 6;
    return [Math.sin(a) * R_ILOT, Math.cos(a) * R_ILOT, a];
  });
  ILOTS.forEach(([X, Z, a]) => FIXES.push([X - 1.6 * Math.cos(a) - 2 * Math.sin(a), Z + 1.6 * Math.sin(a) - 2 * Math.cos(a), 1, 1.5, 0]));
  const angle = x => ((((x + PI) % TAU) + TAU) % TAU) - PI;
  // sur la grande aiguille ? (g : son angle) ; s : le bout, 1 (soleil) ou −1 (lune) ; l : la distance au centre
  const surAig = (x, z, g, L, l) => {
    const u = x * Math.sin(g) + z * Math.cos(g),
      v = x * Math.cos(g) - z * Math.sin(g);
    return Math.abs(v) < l && Math.abs(u) < L ? u : 0;
  };
  // sur quoi l'on est : la hauteur du plus haut sol à moins d'une marche au-dessus des pieds, et l'aiguille qui nous porte
  function sol(x, z, y, H) {
    let h = VIDE,
      porte = 0;
    const m = (v, p) => {
      if (v <= y + 0.45 && v > h) (h = v), (porte = p || 0);
    };
    const r = Math.hypot(x, z);
    if (r < R_CADRAN) m(0);
    if (surAig(x, z, H.g, 32.5, 1.85)) m(0.38, 1);
    const p = surAig(x, z, H.p, 27, 1.45);
    if (p > 0 && p > 4) m(0.42, 2);
    if (r > 28) {
      for (let i = 0; i < 6; i++) {
        const [a, b] = local(i, x, z);
        if (a * a + b * b < 220) {
          if (a * a + b * b < R_ILE * R_ILE) m(0);
          if (Math.abs(a) < 3.2 && b > -14.3 && b < -10.6) m(0.3);
          for (const [ex, ez, er, eh] of ETAGES[i]) if ((a - ex) ** 2 + (b - ez) ** 2 < er * er) m(eh);
        }
        const [X, Z, o] = ILOTS[i],
          dx = x - X,
          dz = z - Z;
        if (dx * dx + dz * dz < 190) {
          const lx = dx * Math.cos(o) - dz * Math.sin(o),
            lz = dx * Math.sin(o) + dz * Math.cos(o);
          if (dx * dx + dz * dz < 4.35 * 4.35) m(0);
          if (Math.abs(lx) < 12.2 && Math.abs(lz) < 1.45) m(0);
        }
      }
    }
    for (const [ox, oz, or, oh] of FIXES) if (oh < 3 && y > oh - 0.45 && (x - ox) ** 2 + (z - oz) ** 2 < or * or) m(oh);
    return { h, porte };
  }
  // repousse hors de ce qui arrête (murs : les remparts posés en cours de partie, mêmes champs)
  function pousse(q, ray, murs) {
    for (const L of [FIXES, murs])
      for (const [ox, oz, or, oh, bas] of L) {
        if (q.y >= oh - 0.4 || q.y + 1.7 < bas) continue;
        const dx = q.x - ox,
          dz = q.z - oz,
          d = Math.hypot(dx, dz),
          R = or + ray;
        if (d < R) {
          const k = d > 1e-4 ? R / d : 0;
          q.x = ox + (k ? dx * k : R);
          q.z = oz + dz * k;
        }
      }
  }
  // un tir passe-t-il ? rend la distance du premier obstacle (ou Infinity)
  function mur(x, y, z, dx, dy, dz, max, murs) {
    let t0 = Infinity;
    const c = dx * dx + dz * dz;
    for (const L of [FIXES, murs])
      for (const [ox, oz, or, oh, bas] of L) {
        const ex = x - ox,
          ez = z - oz,
          b = ex * dx + ez * dz,
          D = b * b - c * (ex * ex + ez * ez - or * or);
        if (D <= 0 || c < 1e-9) continue;
        const t = (-b - Math.sqrt(D)) / c;
        if (t > 0 && t < max && t < t0) {
          const h = y + dy * t;
          if (h < oh && h > bas) t0 = t;
        }
      }
    return t0;
  }
  return { PI, TAU, LOIN, R_ILE, R_CADRAN, VIDE, ILES, ILOTS, FIXES, TREMPLINS, ang, monde, local, angle, sol, pousse, mur, surAig };
})();
