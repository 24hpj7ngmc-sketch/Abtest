// La vie de Hennebont : voitures, bus, train, bateaux, habitants, chiens, chats, pigeons, goélands, canards et cygnes, sans rien dessiner.
// const V = VIE(plan, outils, { voitures, habitants }) ; V.avance(dt, heure) ; chaque être a x, y, z, ry (cap), et vu (0 = caché).
var VIE = (D, O, N = {}) => {
  const { D: P, sol } = O.lirePlan(D),
    alea = K.rng(N.graine || 56),
    TAU = Math.PI * 2,
    haut = (x, z) => Math.max(sol(x, z), O.surPont(O.JEH, x, z), O.surPont(O.FOR, x, z)),
    choix = L => L[Math.floor(alea() * L.length)],
    noeud = i => [P.noeuds[i * 2] / 10, P.noeuds[i * 2 + 1] / 10],
    bordZone = i => { const [x, z] = noeud(i); return x < P.x0 + 1.5 || x > P.x1 - 1.5 || z < P.z0 + 1.5 || z > P.z1 - 1.5; };
  // ------------------------------------------------ le réseau : des arêtes dans un sens
  const Sc = [], Sp = [], E = [];
  P.ar.forEach(([a, b, l, f, q]) => {
    const pts = [];
    for (let i = 0; i < q.length; i += 2) pts.push([q[i] / 10, q[i + 1] / 10]);
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[cum.length - 1];
    if (L < 0.5) return;
    const e = { a, b, l: l / 10, f, pts, cum, L }, r = { a: b, b: a, l: l / 10, f, pts: pts.slice().reverse(), cum: cum.slice().reverse().map(c => L - c), L };
    e.inv = r; r.inv = e;
    for (const x of [e, r]) {
      E.push(x);
      if (f & 1 && !(f & 2 && x === r)) (Sc[x.a] = Sc[x.a] || []).push(x), (x.auto = 1);
      (Sp[x.a] = Sp[x.a] || []).push(x);
    }
  });
  const point = (e, s, off) => {
    s = Math.max(0, Math.min(e.L, s));
    let i = 1;
    while (i < e.cum.length - 1 && e.cum[i] < s) i++;
    const A = e.pts[i - 1], B = e.pts[i], l = e.cum[i] - e.cum[i - 1] || 1, t = (s - e.cum[i - 1]) / l, ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l;
    return [A[0] + (B[0] - A[0]) * t - uz * off, A[1] + (B[1] - A[1]) * t + ux * off, ux, uz];
  };
  const voie = e => (e.f & 2 ? 0 : e.l / 4),
    rogne = e => Math.min(5, e.L * 0.35);
  // un voisinage par cases de 12 m
  const grille = () => { const G = new Map(), k = (x, z) => Math.floor(x / 12) * 4096 + Math.floor(z / 12); return { vide: () => G.clear(), met: o => { const q = k(o.x, o.z); (G.get(q) || (G.set(q, []), G.get(q))).push(o); }, pres: (x, z, f) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = G.get(k(x + i * 12, z + j * 12)); if (L) for (const o of L) f(o); } } }; };
  const GV = grille(), GH = grille();
  // ------------------------------------------------ les voitures et les bus
  const entrees = Sc.map((L, i) => (L && bordZone(i) ? i : -1)).filter(i => i >= 0), toutes = E.filter(e => e.auto && e.L > 14 && e.f & 4), occ = new Map(), voitures = [];
  const suite = e => {
    const L = (Sc[e.b] || []).filter(x => x !== e.inv);
    if (!L.length) return e.inv.auto && !bordZone(e.b) ? e.inv : null;
    // les grands axes d'abord, les ruelles et parkings plus rarement
    const p = L.map(x => (x.f & 8 ? 5 : x.f & 4 ? 2 : 0.35));
    let t = alea() * p.reduce((a, b) => a + b, 0);
    for (let i = 0; i < L.length; i++) if ((t -= p[i]) <= 0) return L[i];
    return L[0];
  };
  const poseVoiture = (c, e, s) => { c.e = e; c.s = s; c.n = suite(e); c.lien = null; c.att = 0; const p = point(e, s, voie(e)); c.x = p[0]; c.z = p[1]; c.ry = Math.atan2(p[2], p[3]); c.bx = p[0] - p[2] * c.lg; c.bz = p[1] - p[3] * c.lg; };
  for (let i = 0; i < (N.voitures || 130); i++) {
    const bus = i < 5, c = { genre: bus ? 'bus' : ['citadine', 'citadine', 'suv', 'utilitaire'][Math.floor(alea() * 4)], v: 5, vu: 1, id: i, prud: 0.85 + alea() * 0.3, teinte: alea() };
    c.lg = bus ? 7 : 2.6;
    c.long = bus ? 11 : 4.3;
    let e = choix(toutes);
    for (let k = 0; k < 20 && (bus ? !(e.f & 8) : voitures.some(o => o.e === e && Math.abs(o.s - e.L / 2) < 12)); k++) e = choix(toutes);
    poseVoiture(c, e, e.L * (0.3 + alea() * 0.4));
    voitures.push(c);
  }
  const libere = c => { if (c.tient !== undefined && occ.get(c.tient) === c) occ.delete(c.tient); c.tient = undefined; };
  function roule(c, dt) {
    const fx = Math.sin(c.ry), fz = Math.cos(c.ry), e = c.e;
    let vmax = (c.lien ? 5.5 : e.f & 8 ? 12.5 : e.f & 4 ? 8.5 : 4.5) * c.prud, gap = 1e9;
    if (!c.lien) vmax = Math.min(vmax, 4 + (Math.max(0, e.L - rogne(e) - c.s)) * 0.45);
    GV.pres(c.x, c.z, o => {
      if (o === c) return;
      const dx = o.x - (o.lg / 2) * Math.sin(o.ry) - c.x, dz = o.z - (o.lg / 2) * Math.cos(o.ry) - c.z, a = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx);
      if (a > 0 && l < 1.5 && Math.sin(o.ry) * fx + Math.cos(o.ry) * fz > -0.2) gap = Math.min(gap, a - o.long / 2 - 1);
    });
    // un piéton devant : on s'arrête
    GH.pres(c.x + fx * 5, c.z + fz * 5, o => {
      if (!o.vu) return;
      const dx = o.x - c.x, dz = o.z - c.z, a = dx * fx + dz * fz;
      if (a > 0 && a < 13 && Math.abs(dx * fz - dz * fx) < 1.35) gap = Math.min(gap, a - 2.2);
    });
    if (c.att > 9) gap = 1e9; // tout le monde s'attend : l'un des deux passe
    if (c.pause > 0) { c.pause -= dt; vmax = 0; }
    // le carrefour : un seul à la fois
    if (!c.lien && c.n) {
      const r = e.L - rogne(e) - c.s;
      if (r < 7) {
        const q = occ.get(e.b);
        if (!q || q === c || c.att > 7) { if (r < 4) { if (c.tient !== e.b) libere(c); occ.set(e.b, c); c.tient = e.b; } }
        else gap = Math.min(gap, r - 0.3);
      }
    }
    const cible = Math.max(0, Math.min(vmax, gap < 2 ? 0 : (gap - 2) * 0.9));
    c.v += Math.max(-9 * dt, Math.min(2.6 * dt, cible - c.v));
    if (c.v < 0.03) c.v = 0;
    c.att = c.v < 0.3 && !(c.pause > 0) ? c.att + dt : c.att > 7 ? c.att + dt : 0;
    if (c.att > 12) c.att = 0;
    let d = c.v * dt, p;
    if (c.lien) {
      const l = c.lien;
      l.s += d;
      const t = Math.min(1, l.s / l.L), u = 1 - t;
      p = [u * u * l.A[0] + 2 * u * t * l.C[0] + t * t * l.B[0], u * u * l.A[1] + 2 * u * t * l.C[1] + t * t * l.B[1]];
      if (t >= 1) { c.e = l.e; c.s = rogne(l.e); c.lien = null; c.n = suite(c.e); }
    } else {
      c.s += d;
      if (c.tient !== undefined && c.tient === e.a && c.s > rogne(e) + 2.5) libere(c);
      if (c.s >= e.L - rogne(e)) {
        if (!c.n) {
          // il sort de la ville : un autre arrive ailleurs
          if (c.s >= e.L - 0.5) {
            libere(c);
            const L = entrees.flatMap(i => Sc[i]).filter(x => x.f & 4 && !voitures.some(o => o !== c && Math.hypot(o.x - x.pts[0][0], o.z - x.pts[0][1]) < 14));
            poseVoiture(c, L.length ? choix(L) : choix(toutes), 0.5);
            c.saut = 1;
            return;
          }
        } else {
          const n = c.n, A = point(e, e.L - rogne(e), voie(e)), B = point(n, rogne(n), voie(n)), k = Math.hypot(B[0] - A[0], B[1] - A[1]), det = A[2] * B[3] - A[3] * B[2];
          let C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
          if (Math.abs(det) > 0.2) { const t = ((B[0] - A[0]) * B[3] - (B[1] - A[1]) * B[2]) / det; if (t > 0 && t < k * 1.5) C = [A[0] + A[2] * t, A[1] + A[3] * t]; }
          else if (n === e.inv) C = [A[0] + A[2] * 8, A[1] + A[3] * 8];
          c.lien = { A, B, C, e: n, s: 0, L: Math.max(1, (k + Math.hypot(C[0] - A[0], C[1] - A[1]) + Math.hypot(B[0] - C[0], B[1] - C[1])) / 2) };
          p = A;
        }
      }
      if (!p) p = point(c.e, c.s, voie(c.e));
    }
    // l'arrière suit l'avant : la voiture tourne comme une vraie
    c.x = p[0]; c.z = p[1];
    const dx = c.x - c.bx, dz = c.z - c.bz, l = Math.hypot(dx, dz) || 1;
    c.bx = c.x - (dx / l) * c.lg;
    c.bz = c.z - (dz / l) * c.lg;
    c.ry = Math.atan2(dx, dz);
    if (c.genre === 'bus') for (const b of P.bus) if (c.arret !== b && !(c.pause > 0) && Math.hypot(b[0] / 10 - c.x, b[1] / 10 - c.z) < 5) { c.arret = b; c.pause = 5; }
  }
  // ------------------------------------------------ les habitants et leurs chiens, les chats
  const coeur = e => { const [x, z] = e.pts[0]; return Math.exp(-(((x - 120) / 230) ** 2 + ((z + 170) / 200) ** 2)); },
    aPied = E.filter(e => e.L > 6), habitants = [], animaux = [];
  const cote = (e, k) => (k < 0 ? -1 : 1) * (e.f & 4 ? e.l / 2 + 0.75 : e.f & 1 ? e.l / 2 - 0.3 : Math.min(0.6, e.l / 4)),
    rp = e => Math.min(e.l / 2 + 1.6, e.L * 0.3);
  const poseHab = (h, e, s) => { h.e = e; h.s = s; h.lien = null; const p = point(e, s, cote(e, h.k)); h.x = p[0]; h.z = p[1]; h.ry = Math.atan2(p[2], p[3]); };
  for (let i = 0; i < (N.habitants || 300); i++) {
    const enfant = alea() < 0.14, h = { genre: 'habitant', id: i, k: alea() < 0.5 ? -1 : 1, v0: (enfant ? 1.5 : 1.15) + alea() * 0.4, taille: enfant ? 0.72 : 0.93 + alea() * 0.14, vu: 1, teinte: alea(), t2: alea(), ph: alea() * 6, tot: alea(), course: alea() < 0.06 };
    if (h.course) h.v0 = 3;
    let e = choix(aPied);
    for (let k = 0; k < 40 && alea() > coeur(e) * 1.2 + 0.1; k++) e = choix(aPied);
    poseHab(h, e, alea() * e.L);
    habitants.push(h);
    if (i % 7 === 0) { const a = { genre: 'chien', suit: h, id: i, ph: 0, teinte: alea(), taille: 0.7 + alea() * 0.6, x: h.x, z: h.z, ry: h.ry, vu: 1, v: 0 }; animaux.push(a); }
  }
  for (let i = 0; i < 22; i++) { const a = { genre: 'chat', id: i, k: alea() < 0.5 ? -1 : 1, v0: 0.8, taille: 1, teinte: alea(), ph: 0, vu: 1, v: 0, dodo: alea() * 9, tot: 1 }; let e = choix(aPied); for (let k = 0; k < 40 && alea() > coeur(e) + 0.1; k++) e = choix(aPied); poseHab(a, e, alea() * e.L); animaux.push(a); }
  function marche(h, dt) {
    if (h.dodo > 0) { h.dodo -= dt; h.v = 0; return; }
    if (h.genre === 'chat' && alea() < dt * 0.12) h.dodo = 3 + alea() * 14;
    let v = h.v0, p;
    if (h.lien) {
      const l = h.lien;
      if (l.s < 0.6 && l.att < 5) {
        // avant de traverser : une voiture arrive ?
        let ok = true;
        GV.pres(h.x, h.z, c => { const dx = h.x - c.x, dz = h.z - c.z, a = dx * Math.sin(c.ry) + dz * Math.cos(c.ry); if (c.v > 2 && a > 0 && a < 11 && Math.abs(dx * Math.cos(c.ry) - dz * Math.sin(c.ry)) < 5) ok = false; });
        if (!ok) { l.att += dt; h.v = 0; return; }
      }
      l.s += v * 1.15 * dt;
      const t = Math.min(1, l.s / l.L);
      p = [l.A[0] + (l.B[0] - l.A[0]) * t, l.A[1] + (l.B[1] - l.A[1]) * t];
      if (t >= 1) { h.e = l.e; h.s = rp(l.e); h.lien = null; }
    } else {
      h.s += v * dt;
      const e = h.e;
      if (h.s > e.L - rp(e)) {
        let L = Sp[e.b].filter(x => x !== e.inv);
        if (!L.length || bordZone(e.b)) L = [e.inv];
        const n = choix(L);
        if (n === e.inv) h.k = -h.k;
        else if (alea() < 0.2) h.k = -h.k;
        const A = [h.x, h.z], B = point(n, rp(n), cote(n, h.k));
        h.lien = { A, B, e: n, s: 0, att: 0, L: Math.max(0.3, Math.hypot(B[0] - A[0], B[1] - A[1])) };
        return;
      }
      p = point(e, h.s, cote(e, h.k));
    }
    const dx = p[0] - h.x, dz = p[1] - h.z;
    if (Math.hypot(dx, dz) > 0.001) { let a = Math.atan2(dx, dz) - h.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); h.ry += a * Math.min(1, dt * 7); }
    h.x = p[0]; h.z = p[1]; h.v = v; h.ph += v * dt * (h.genre === 'chat' ? 9 : 4.6 / h.taille);
  }
  function chien(a, dt) {
    const h = a.suit, x = h.x + Math.cos(h.ry) * 0.9 + Math.sin(h.ry) * (0.5 + Math.sin(a.ph * 0.13) * 0.5), z = h.z - Math.sin(h.ry) * 0.9 + Math.cos(h.ry) * (0.5 + Math.sin(a.ph * 0.13) * 0.5), dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz), v = Math.min(4, d * 3);
    if (d > 12) { a.x = x; a.z = z; }
    else if (d > 0.05) { a.x += (dx / d) * v * dt; a.z += (dz / d) * v * dt; let q = Math.atan2(dx, dz) - a.ry; a.ry += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 6); }
    a.v = v; a.ph += Math.max(v, 0.2) * dt * 8; a.vu = h.vu;
  }
  // ------------------------------------------------ les oiseaux
  const placeFoch = [[200, -186], [250, -184], [150, -190], [-15, 60]], oiseaux = [];
  for (let i = 0; i < 48; i++) { const g = i % 4, a = alea() * TAU, r = alea() * 6; oiseaux.push({ genre: 'pigeon', g, dx: Math.sin(a) * r, dz: Math.cos(a) * r, ph: alea() * 6, vu: 1, ry: alea() * TAU, teinte: alea() }); }
  const riv = [], rc = [0];
  for (let i = 0; i < P.riv.length; i += 2) { riv.push([P.riv[i] / 10, P.riv[i + 1] / 10]); if (i) rc.push(rc[rc.length - 1] + Math.hypot(riv[i / 2][0] - riv[i / 2 - 1][0], riv[i / 2][1] - riv[i / 2 - 1][1])); }
  const RIV = { pts: riv, cum: rc, L: rc[rc.length - 1] };
  for (let i = 0; i < 34; i++) oiseaux.push({ genre: 'goeland', s: alea() * RIV.L, r: 14 + alea() * 34, w: (0.22 + alea() * 0.2) * (alea() < 0.5 ? -1 : 1), a: alea() * TAU, h: 16 + alea() * 34, ph: alea() * 9, vu: 1, ry: 0, teinte: 1 });
  for (let i = 0; i < 26; i++) oiseaux.push({ genre: i < 7 ? 'cygne' : 'canard', s: 40 + Math.floor(i / 3) * 105 + (i % 3) * 3, o: (i % 2 ? 1 : -1) * (9 + alea() * 7), sens: Math.floor(i / 3) % 2 ? 1 : -1, ph: alea() * 6, vu: 1, ry: 0, teinte: alea() });
  function oiseau(o, dt, t) {
    if (o.genre === 'pigeon') {
      const [X, Z] = placeFoch[o.g], c = (t + o.g * 11) % 38, vol = c < 9 ? Math.sin((c / 9) * Math.PI) : 0, a = t * 0.9 + o.g;
      o.vole = vol > 0.02;
      o.x = X + o.dx + Math.sin(a) * 26 * vol * vol + Math.sin(t * 0.21 + o.ph) * 1.4;
      o.z = Z + o.dz + Math.cos(a) * 18 * vol * vol + Math.cos(t * 0.17 + o.ph) * 1.4;
      o.y = haut(o.x, o.z) + vol * (13 + Math.sin(o.ph) * 2);
      o.ry = o.vole ? a + Math.PI / 2 : o.ph + Math.sin(t * 0.3 + o.ph);
      o.pique = o.vole ? 0 : Math.max(0, Math.sin(t * 5 + o.ph * 7));
      o.vu = o.jour ? 1 : 0;
    } else if (o.genre === 'goeland') {
      const p = point(RIV, RIV.L * (0.5 + 0.46 * Math.sin(o.s + t * 0.006)), 0);
      o.a += o.w * dt;
      o.x = p[0] + Math.sin(o.a) * o.r; o.z = p[1] + Math.cos(o.a) * o.r; o.y = o.h + Math.sin(t * 0.3 + o.ph) * 4;
      o.ry = o.a + (o.w > 0 ? Math.PI / 2 : -Math.PI / 2);
      o.vole = true; o.vu = o.jour ? 1 : 0;
    } else {
      o.s += o.sens * 0.45 * dt * (0.6 + 0.4 * Math.sin(t * 0.4 + o.ph));
      if (o.s > RIV.L - 20) o.sens = -1; else if (o.s < 20) o.sens = 1;
      const p = point(RIV, o.s, o.o + Math.sin(t * 0.11 + o.ph) * 2);
      o.x = p[0]; o.z = p[1]; o.y = O.EAU + Math.sin(t * 1.4 + o.ph) * 0.03; o.ry = Math.atan2(p[2] * o.sens, p[3] * o.sens) + Math.sin(t * 0.3 + o.ph) * 0.3; o.vu = 1;
    }
  }
  // ------------------------------------------------ le train et les bateaux
  const V2 = P.rails.map(R => { const p = []; for (let i = 0; i < R.length; i += 2) p.push([R[i] / 10, R[i + 1] / 10]); if (p[0][0] > p[p.length - 1][0]) p.reverse(); const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { pts: p, cum: c, L: c[c.length - 1] }; }).filter(r => r.L > 600);
  const train = [0, 1, 2, 3].map(i => ({ genre: 'train', i, vu: 0, tete: i === 0 || i === 3, x: 0, y: 0, z: 0, ry: 0 }));
  const TR = { s: 250, sens: 1, att: 0 };
  function trains(dt) {
    if (TR.att > 0) { TR.att -= dt; if (TR.att <= 0) { TR.sens = -TR.sens; TR.s = TR.sens > 0 ? -5 : V2[1 % V2.length].L + 5; } for (const w of train) w.vu = 0; return; }
    const R = V2[TR.sens > 0 ? 0 : 1 % V2.length];
    TR.s += TR.sens * 21 * dt;
    let vus = 0;
    for (const w of train) {
      const s = TR.s - TR.sens * w.i * 19.4;
      w.vu = s > 9.5 && s < R.L - 9.5 ? 1 : 0;
      if (!w.vu) continue;
      vus++;
      const a = point(R, s - 6, 0), b = point(R, s + 6, 0);
      w.x = (a[0] + b[0]) / 2; w.z = (a[1] + b[1]) / 2; w.ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
      w.y = O.yRail(w.x) + 0.35; if (w.x > 232) w.y = Math.max(w.y, sol(w.x, w.z) + 0.3); else if (w.x < 17) w.y = sol(w.x, w.z) + 0.3;
    }
    if (!vus && (TR.sens > 0 ? TR.s > R.L : TR.s < 0)) TR.att = 22;
  }
  const bateaux = [0, 1, 2, 3, 4].map(i => ({ genre: i < 2 ? 'vedette' : 'kayak', s: 120 + i * 190, sens: i % 2 ? 1 : -1, v: i < 2 ? 2.6 : 1.4, o: i % 2 ? 4 : -4, ph: i * 2, vu: 1, teinte: (i * 0.37) % 1, x: 0, y: 0, z: 0, ry: 0 }));
  function bateau(b, dt, t) {
    b.s += b.sens * b.v * dt;
    if (b.s > RIV.L - 12) b.sens = -1; else if (b.s < 12) b.sens = 1;
    b.o += (b.sens * 5 - b.o) * dt * 0.2;
    const p = point(RIV, b.s, b.o), a = Math.atan2(p[2] * b.sens, p[3] * b.sens) - (b.ry || 0);
    b.x = p[0]; b.z = p[1]; b.y = O.EAU + Math.sin(t * 1.1 + b.ph) * 0.06;
    b.ry += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 1.2);
    b.vu = b.jour || b.genre === 'vedette' ? 1 : 0;
  }
  // ------------------------------------------------ les lampadaires, le long des rues
  const lampes = [];
  P.ar.forEach(([a, b, l, f, q]) => {
    const e = E.find(e => e.a === a && e.b === b && e.f === f && Math.abs(e.pts[0][0] - q[0] / 10) < 0.01 && Math.abs(e.pts[e.pts.length - 1][0] - q[q.length - 2] / 10) < 0.01);
    if (!e || !(f & 4 || !(f & 1)) || f & 16) return;
    const pas = f & 8 ? 26 : f & 4 ? 30 : 42;
    for (let s = pas / 2, k = 0; s < e.L; s += pas, k++) {
      const c = k % 2 ? 1 : -1, p = point(e, s, c * (e.l / 2 + 1.3));
      if (lampes.length < 900 && !lampes.some(o => Math.hypot(o.x - p[0], o.z - p[1]) < 15)) lampes.push({ x: p[0], z: p[1], y: haut(p[0], p[1]), ry: Math.atan2(p[3] * c, -p[2] * c), h: f & 8 ? 7.5 : f & 4 ? 5.6 : 4 });
    }
  });
  let t = 0;
  const V = {
    voitures, habitants, animaux, oiseaux, train, bateaux, lampes, haut, sol, plan: P,
    get t() { return t; },
    avance(dt, heure = 14) {
      t += dt;
      const jour = heure > 6.7 && heure < 21, foule = heure < 6 ? 0.08 : heure < 8 ? 0.4 : heure < 20 ? 1 : heure < 23 ? 0.55 : 0.2;
      GV.vide(); GH.vide();
      for (const c of voitures) { c.vu = c.genre === 'bus' || c.id / voitures.length < 0.3 + 0.7 * foule ? 1 : 0; if (c.vu) GV.met(c); }
      for (const h of habitants) { h.vu = h.tot < foule ? 1 : 0; if (h.vu) GH.met(h); }
      for (const c of voitures) if (c.vu) { roule(c, dt); c.y = haut(c.x, c.z); c.yb = haut(c.bx, c.bz); } else libere(c);
      for (const h of habitants) if (h.vu) { marche(h, dt); h.y = haut(h.x, h.z) + (h.e.f & 4 ? 0.06 : 0); }
      for (const a of animaux) { a.genre === 'chien' ? chien(a, dt) : marche(a, dt); a.y = haut(a.x, a.z); }
      for (const o of oiseaux) { o.jour = jour; oiseau(o, dt, t); }
      trains(dt);
      for (const b of bateaux) { b.jour = jour; bateau(b, dt, t); }
    }
  };
  V.avance(0.001);
  return V;
};
if (typeof module !== 'undefined') module.exports = VIE;
