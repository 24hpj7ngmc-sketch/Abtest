// [regles/robots.js] Les robots : ils jouent avec les mêmes commandes que le joueur (se déplacer, viser, tirer, compétences).
// Les chemins : le centre, les six îles, les six îlots. Une île n'est reliée au centre que lorsque la grande aiguille y est posée.
const IA = (() => {
  const { PI, ang, monde, local, angle } = TER,
    mod = (a, n) => ((a % n) + n) % n,
    C = 12, // les nœuds : 0-5 les îles, 6-11 les îlots (6+i entre i et i+1), 12 le centre
    // la grande aiguille touche l'île i ? et pour combien de temps
    relie = (S, i) => !S.H.vit && mod(i - (S.H.k ? S.H.k : 0), 3) === 0,
    lieu = p => {
      const r = Math.hypot(p.x, p.z);
      if (r < 32) return C;
      let b = 0, d0 = 1e9;
      for (let i = 0; i < 6; i++) {
        const [x, z] = local(i, p.x, p.z), d = Math.hypot(x, z) - 8;
        if (d < d0) (d0 = d), (b = i);
        const o = TER.ILOTS[i], e = Math.hypot(p.x - o[0], p.z - o[1]);
        if (e < d0) (d0 = e), (b = 6 + i);
      }
      return b;
    };
  // le chemin le plus court entre deux nœuds (longueurs en mètres), avec l'aiguille telle qu'elle est (ou telle qu'elle sera, en attendant)
  function route(S, a, b, reste) {
    const D = new Array(13).fill(1e9), V = [], F = new Set();
    D[a] = 0;
    for (;;) {
      let u = -1;
      for (let k = 0; k < 13; k++) if (!F.has(k) && D[k] < 1e9 && (u < 0 || D[k] < D[u])) u = k;
      if (u < 0 || u === b) break;
      F.add(u);
      const L = [];
      if (u === C) for (let i = 0; i < 6; i++) L.push([i, pont(S, i, D[u] + 16)]);
      else if (u < 6) L.push([6 + u, 23], [6 + mod(u - 1, 6), 23], [C, pont(S, u, D[u] + 12)]);
      else L.push([u - 6, 23], [mod(u - 5, 6), 23]);
      for (const [v, l] of L) if (D[u] + l < D[v]) (D[v] = D[u] + l), (V[v] = u);
    }
    const R = [];
    for (let k = b; k !== undefined && k !== a; k = V[k]) R.unshift(k);
    return { L: R, d: D[b] };
  }
  // passer du centre à l'île i : libre si l'aiguille y sera encore ; sinon, attendre qu'elle y vienne
  function pont(S, i, d) {
    const k = S.H.k, arrive = d / 8;
    for (let n = 0; n < 3; n++)
      if (mod(i - (k + n), 3) === 0) {
        const debut = n ? S.H.reste + (n - 1) * REG.heure + REG.tourne : S.H.vit ? 2 : 0, fin = S.H.reste + n * REG.heure;
        if (arrive < fin - 4) return 42 + Math.max(0, debut - arrive) * 8;
      }
    return 1e6;
  }
  // les points de passage d'un nœud au suivant
  function points(a, b) {
    if (a === C) return [monde(b, 0, -32), monde(b, 0, -27), monde(b, 0, -13), monde(b, 0, -11)];
    if (b === C) return [monde(a, 0, -11.2), monde(a, 0, -13.6), monde(a, 0, -28), monde(a, 0, -33.5)];
    const ile = a < 6 ? a : b, o = TER.ILOTS[(a < 6 ? b : a) - 6], [x] = local(ile, o[0], o[1]), bord = monde(ile, x > 0 ? 10.3 : -10.3, -5.95);
    // l'île de la terre : les bras du colosse barrent le passage, on longe le bord
    const long = ile === 4 ? [monde(4, x > 0 ? 4.9 : -4.9, -10.7), monde(4, x > 0 ? 8.4 : -8.4, -8.5)] : [];
    return a < 6 ? [...long, bord, [o[0], o[1]]] : [bord, ...long.reverse()];
  }
  // ce chemin commence-t-il par longer le bord de l'île de la terre ?
  const R4 = L => Math.abs(Math.abs(local(4, L[0].x, L[0].z)[0]) - 4.9) < 0.01;
  function chemin(S, p, but) {
    const a = lieu(p), b = lieu(but), r = Math.hypot(p.x, p.z);
    let L = [];
    if (a !== b) {
      const R = route(S, a, b).L;
      let u = a;
      for (const v of R) {
        L.push(...points(u, v).map(q => ({ x: q[0], z: q[1], pont: u === C ? v : v === C ? u : -1 })));
        u = v;
      }
      // déjà engagé sur l'aiguille : ne pas revenir sur ses pas
      if (a === C && r > 17) {
        const v = R[0], bout = angle(Math.atan2(p.x, p.z) - ang(v));
        if (Math.abs(bout) < 0.2) L = L.slice(L.findIndex(q => Math.hypot(q.x, q.z) > r + 0.5));
        else L.unshift({ x: (p.x / r) * 13, z: (p.z / r) * 13, pont: -1 });
      }
      if (a < 6 && R[0] === C && r < 35.5) L = L.filter((q, k) => k > 3 || Math.hypot(q.x, q.z) < r - 0.5);
    }
    if (a === 4 && L.length > 3) {
      const [x, z] = local(4, p.x, p.z), [bx] = local(4, L[2].x, L[2].z);
      if (L[0].pont < 0 && Math.abs(x) > 8 && x * bx > 0 && R4(L)) L.splice(0, 2);
      else if (z < -7.5 && Math.abs(x) > 6 && x * bx > 0 && R4(L)) L.shift();
    }
    L.push({ x: but.x, z: but.z, pont: -1 });
    return L;
  }
  // que faire ? poser, ramasser, ou chasser celui qui porte
  function choisir(S, p) {
    const centre = { x: Math.sin(Math.atan2(p.x, p.z)) * 6.3, z: Math.cos(Math.atan2(p.x, p.z)) * 6.3, k: 'pose' },
      ici = lieu(p),
      dRoute = q => (lieu(q) === ici ? HOR.dist(p, q) : route(S, ici, lieu(q)).d);
    if (p.sac >= REG.sac || (S.t > REG.duree - 25 && p.sac)) return centre;
    let b = null, s0 = 1e9;
    for (const r of S.R) {
      const pris = S.P.some(q => q !== p && q.eq === p.eq && !(q.mort > 0) && q.robot && q.ia.but && q.ia.but.id === r.id);
      const s = dRoute(r) + (pris ? 40 : 0) + (p.pv < 40 && !HOR.chezSoi(p) ? 10 : 0);
      if (s < s0) (s0 = s), (b = r);
    }
    if (p.sac && s0 > 26 + 14 * (REG.sac - p.sac)) return centre;
    // le gardien de l'équipe (Roc, Volt) va au-devant de celui qui porte le plus
    if (p.i >= 4 && p.pv > 50) {
      let v = null, m = 0;
      for (const q of S.P) if (q.eq !== p.eq && !(q.mort > 0) && q.sac > m && dRoute(q) < 60) (m = q.sac), (v = q);
      if (v && m > 1 && m > p.sac) return { x: v.x, z: v.z, k: 'chasse', q: v.i };
    }
    // un détour par l'arme de son île, tant qu'on n'a que le pistolet
    if (p.arme === 'pistolet' && HOR.chezSoi(p)) {
      const [x, z] = monde(p.i, 2.2, -10.4);
      return { x, z, k: 'arme' };
    }
    return b ? { x: b.x, z: b.z, id: b.id, k: 'rouage' } : p.sac ? centre : { x: monde(p.i, 0, -7)[0], z: monde(p.i, 0, -7)[1], k: 'attend' };
  }
  const solide = (S, p, a, l) => TER.sol(p.x + Math.sin(a) * l, p.z + Math.cos(a) * l, p.y + 0.1, S.H).h > p.y - 1.2;
  function pense(S, p, dt) {
    const I = p.ia, c = { dx: 0, dz: 0, yaw: p.yaw, pitch: 0, court: true };
    I.t -= dt;
    if (I.t <= 0 || !I.but || !I.L.length) {
      I.t = 0.7 + HOR.hasard(S) * 0.4;
      I.but = choisir(S, p);
      I.L = chemin(S, p, I.but);
    }
    // le premier point du chemin ; l'attente au quai tant que l'aiguille n'est pas là
    while (I.L.length > 1 && Math.hypot(I.L[0].x - p.x, I.L[0].z - p.z) < 1.5) I.L.shift();
    const w = I.L[0], rP = Math.hypot(p.x, p.z);
    let a = Math.atan2(w.x - p.x, w.z - p.z), va = 1;
    const dw = Math.hypot(w.x - p.x, w.z - p.z);
    if (w.pont >= 0 && !relie(S, w.pont)) {
      const rw = Math.hypot(w.x, w.z), surIle = rP > 32.4, surC = rP < 16.4;
      if (surIle && rw < 33) va = 0;
      if (surC && rw > 15) va = 0;
      if (!surIle && !surC) a = Math.atan2(-p.x, -p.z); // l'aiguille est partie : rentrer au centre
    }
    if (I.but.k === 'pose' && Math.hypot(p.x, p.z) < REG.rDepot - 0.4) va = 0;
    if (dw < 0.6 && I.L.length === 1) va = 0;
    // le plus proche ennemi en vue
    let q = null, d0 = Math.min(38, ARMES[p.arme].por + 4);
    for (const e of S.P) {
      if (e.eq === p.eq || e.mort > 0) continue;
      const d = HOR.dist(p, e);
      if (d < d0 && TER.mur(p.x, p.y + 1.6, p.z, (e.x - p.x) / d, (e.y - p.y) / d, (e.z - p.z) / d, d, S.M) === Infinity) (d0 = d), (q = e);
    }
    if (va) {
      // contourner ce qui gêne
      for (const L of [TER.FIXES, S.M])
        for (const [ox, oz, or, oh] of L) {
          if (p.y >= oh - 0.4) continue;
          const ex = ox - p.x, ez = oz - p.z, d = Math.hypot(ex, ez);
          if (d > or + 2.2 || d > dw + or) continue;
          const e = angle(Math.atan2(ex, ez) - a), marge = Math.asin(Math.min(1, (or + 0.75) / Math.max(d, or + 0.75)));
          if (Math.abs(e) < marge) a += e > 0 ? e - marge : e + marge;
        }
      if (I.evite > 0) (I.evite -= dt), (a += I.cote * 1.3);
      // jamais dans le vide
      if (p.sol && !solide(S, p, a, 1.1)) {
        let ok = false;
        for (const k of [0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2]) if (solide(S, p, a + k, 1.1)) {
          a += k;
          ok = true;
          break;
        }
        if (!ok) va = 0;
      }
      if (va) (c.dx = Math.sin(a)), (c.dz = Math.cos(a));
      // coincé : un pas de côté et un saut
      if ((I.bloque += dt) > 1.2) {
        if (Math.hypot(p.x - I.px, p.z - I.pz) < 1.2 && !S.H.vit) (I.evite = 0.6), (I.cote = HOR.hasard(S) < 0.5 ? 1 : -1), (c.saut = true), (I.L = []);
        (I.bloque = 0), (I.px = p.x), (I.pz = p.z);
      }
    } else (I.bloque = 0), (I.px = p.x), (I.pz = p.z);
    // viser et tirer ; la main tremble : ils ne touchent pas à tous les coups
    let yaw = va ? a + PI : p.yaw;
    if (q) {
      I.tremble = (I.tremble || 0) + (HOR.hasard(S) - 0.5) * dt * 1.6 - (I.tremble || 0) * dt * 2.2;
      yaw = Math.atan2(p.x - q.x, p.z - q.z) + I.tremble * 0.75;
      c.pitch = Math.atan2(q.y - p.y - 0.55, d0) + I.tremble * 0.12;
      c.tir = Math.abs(angle(yaw - p.yaw)) < 0.25 && d0 < ARMES[p.arme].por;
      const pret = p.cd <= 0 && HOR.hasard(S) < dt * 1.6;
      if (pret && (p.i === 1 ? d0 < 9 && solideDerriere(S, p) : p.i === 5 ? d0 < 13 && d0 > 4 && devantSolide(S, p, yaw) : p.i === 2 ? d0 < 8 : d0 < 20)) c.comp = true;
      if (p.ult >= 1 && HOR.hasard(S) < dt * 1.2 && (p.i === 4 ? d0 < 10 : p.i === 2 ? d0 < 14 || p.pv < p.max / 2 : true)) c.ult = true;
      // au contact, tourner autour
      if (!va && p.sol) {
        const g = yaw + PI / 2 + (Math.sin(S.t * 0.9 + p.i) > 0 ? 0 : PI);
        if (solide(S, p, g, 1.5)) (c.dx = Math.sin(g) * 0.7), (c.dz = Math.cos(g) * 0.7);
      }
    }
    const e = angle(yaw - p.yaw), m = 7 * dt;
    c.yaw = p.yaw + Math.max(-m, Math.min(m, e));
    if (Math.abs(p.lent) > 0 && q && HOR.hasard(S) < dt * 0.5) c.saut = true;
    // l'heure du colosse : sauter quand il frappe
    if (S.colosse > 0 && S.colosse < 0.2 && HOR.hasard(S) < 0.25) c.saut = true;
    return c;
  }
  const solideDerriere = (S, p) => solide(S, p, p.yaw, 6) && solide(S, p, p.yaw, 9),
    devantSolide = (S, p, y) => [5, 9, 13].every(l => solide(S, p, y + PI, l));
  return { pense, lieu, route, relie };
})();
