// [lobby/planG-chemins.js] (V21.7, plan G du village, étape 2) Les chemins dessinés de l'île d'essai au niveau 6 (planGOn, lobby/planG.js).
// Au lieu de l'arbre de lignes droites de roadPlan (lobby/chemins.js) : trois sortes de chemins, chacun une ligne brisée de points tous les 3 m (ROADS.paths) :
//   0 · les grands chemins pavés du cœur (Hall, Grand-Place, Arsenal, Hall des éléments, Marchand, Taverne, Mairie, Atelier, la porte de la Citadelle) ;
//   1 · les sentiers de terre qui serpentent jusqu'aux hameaux, au Musée, à la Mine et à la Carrière : tracés selon la pente (une recherche de chemin sur une grille
//       de 8 m qui évite les pentes de plus de 10 %, les bâtiments, les terrasses, les places libres et le bord de l'île, et tourne en douceur), puis arrondis ;
//   2 · le chemin en lacets de la Grand-Place au Sanctuaire (dessiné à la main : six lacets d'environ ±45 m).
// La hauteur d'un chemin suit le sol, lissée, sans jamais dépasser sa pente (12 à 15 %) : là où le sol est plus raide, le chemin est taillé dans la pente ou posé
// sur un remblai (pgProfils, puis pgNiveler dans terraPlan). Un petit pont de bois enjambe chaque rivière (pgPonts) ; on marche dessus (LWALK, pgMarche).
// Les segments de 3 m vont aussi dans ROADS.edges (le sol, la carte, les arbres et les rochers qui s'écartent, le combat les lisent comme avant).
const PG_LARG = [3.2, 1.6, 2.2], // demi-largeur du ruban
  PG_PENTE = [0.12, 0.15, 0.14]; // pente la plus forte
// les lacets : de la Grand-Place au mur ouest de la terrasse du Sanctuaire ; les coins alternent à ±45 m, chacun là où le sol a la hauteur du chemin
const PLANG_LACETS = [
  [0, 165],
  [-22, 190],
  [-45, 200],
  [45, 212],
  [-45, 224],
  [45, 236],
  [-45, 250],
  [45, 268],
  [-50, 290],
  [-62, 316]
];
// [de, vers, sorte, points de passage] ; 'porte' : devant la porte de la Citadelle, 'place' : la Grand-Place
const PLANG_ROUTES = [
  ['hall', 'porte', 0],
  ['hall', 'place', 0],
  ['hall', 'armes', 0],
  ['hall', 'elem', 0],
  ['marchand', 'place', 0],
  ['taverne', 'place', 0],
  ['mairie', 'place', 0],
  ['atelier', 'place', 0],
  ['armes', 'camp', 1, [[-90, -80]]],
  ['elem', 'maison', 1, [[90, -80]]],
  ['marchand', 'musee', 1],
  ['taverne', 'mine', 1],
  ['mine', 'carriere', 1, [[205, 318]]],
  ['place', 'sanct', 2, PLANG_LACETS]
];
const PGC = { cle: '', paths: null, liens: [] };
// les coins à découvrir (étape 4 du plan G, lobby/planG-coins.js) : [nom, x, z, nom court (save.coinsG)] ; aucun chemin n'y mène, les sentiers passent à plus de 45 m.
// (V21.9) la cascade : là où la rivière du sud-ouest tombe de l'île (aucune rivière ne passe à l'ouest, en (−370, 220) sur le plan)
const PLANG_COINS = [
  ['Belvédère du nord', 0, -420, 'nord'],
  ['Les ruines', 405, -150, 'ruines'],
  ['Le grand arbre', -412, -120, 'arbre'],
  ['Le ponton', 300, 225, 'ponton'],
  ['La grotte', -215, 300, 'grotte'],
  ['La cascade', -122, 412, 'cascade'],
  ["Belvédère de l'est", 395, 30, 'est']
]; // le dernier tracé (la recherche de chemin ne se refait que si un bâtiment bouge)
// ---- le tracé (dans roadPlan, sur le sol brut de terraPlan) : ROADS.paths, ROADS.edges, ROADS.adj
function pgRoutes(N, smp) {
  const nd = k =>
      k === 'porte'
        ? N.findIndex(n => n.gate)
        : k === 'place'
          ? N.findIndex(n => n.place)
          : N.findIndex(n => n.b && n.b.t === k),
    cle =
      N.map(n => Math.round(n.x) + ',' + Math.round(n.z) + ',' + Math.round(n.R)).join(';') +
      '|' +
      RI +
      '|' +
      payRivN() +
      (solPlat() ? '|plat' : ''); // (V26.1) l'île mise à plat, ou ses montagnes remises : les chemins sont retracés (sinon le chef et son pote n'avaient pas les mêmes)
  let paths = PGC.cle === cle && PGC.paths;
  if (!paths) {
    paths = [];
    const G = pgGrille(N, smp),
      lies = new Set(),
      liens = [];
    for (const r of PLANG_ROUTES) {
      const i = nd(r[0]),
        j = nd(r[1]);
      if (i < 0 || j < 0 || i === j) continue;
      const p = pgTrace(N[i], N[j], r[2], r[3] || [], G);
      lies.add(i).add(j);
      if (p) paths.push({ pts: p, s: r[2], i, j });
      else liens.push([i, j]); // deux parvis qui se touchent (le Hall et la Grand-Place) : pas de ruban, mais on passe
    }
    // un bâtiment à rôle sans chemin au plan (une Carrière de plus, …) : un sentier jusqu'au plus proche qui en a un
    for (let i = 0; i < N.length; i++) {
      if (lies.has(i) || N[i].gate) continue;
      let bj = -1,
        bd = 1e9;
      for (const j of lies) {
        const d = Math.hypot(N[i].x - N[j].x, N[i].z - N[j].z);
        if (d < bd && !N[j].gate) {
          bd = d;
          bj = j;
        }
      }
      if (bj < 0) continue;
      const p = pgTrace(N[i], N[bj], 1, [], G);
      if (p) paths.push({ pts: p, s: 1, i, j: bj });
      lies.add(i);
    }
    for (const P of paths) P.ponts = pgPontsDe(P, G.riv);
    PGC.cle = cle;
    PGC.paths = paths;
    PGC.liens = liens;
  }
  const adj = N.map(() => []),
    E = [];
  for (const [i, j] of PGC.liens) {
    adj[i].push(j);
    adj[j].push(i);
  }
  paths.forEach((P, pi) => {
    adj[P.i].push(P.j);
    adj[P.j].push(P.i);
    for (let k = 0; k < P.pts.length - 1; k++)
      E.push({
        ax: P.pts[k][0],
        az: P.pts[k][1],
        bx: P.pts[k + 1][0],
        bz: P.pts[k + 1][1],
        trail: P.s === 1 ? 1 : 0,
        w: PG_LARG[P.s],
        p: pi,
        k,
        pont: P.ponts.some(q => k >= q[0] && k < q[1])
      });
  });
  ROADS.nodes = N;
  ROADS.adj = adj;
  ROADS.edges = E;
  ROADS.paths = paths;
}
// la grille de la recherche de chemin (8 m) : hauteur, cases interdites, cases d'eau (un pont : plus cher), et les rivières
function pgGrille(N, smp) {
  const S = 8,
    L = RI + 8,
    n = Math.ceil((2 * L) / S) + 1,
    h = new Float32Array(n * n),
    bl = new Uint8Array(n * n),
    eau = new Uint8Array(n * n),
    riv = [];
  for (let k = 0, nr = payRivN(); k < nr; k++) riv.push(payRivTrace(k, smp).pts);
  const bat = save.vil.filter(B => CAT[B.t] && rOf(B) > 1.5);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const q = i + j * n,
        x = -L + i * S,
        z = -L + j * S;
      h[q] = smp(x, z);
      for (const T of TGS.L) {
        const dT = Math.hypot(x - T.x, z - T.z) - T.R;
        if (dT > 0 && dT < 26) h[q] = Math.max(h[q], T.h - TGP - Math.max(0, dT - 0.5) * 0.55); // le talus d'herbe sous le muret (tgSol ; gardé en V22.2 : les chemins ne changent pas de tracé)
      }
      let b = Math.hypot(x, z) > RI - 16 || h[q] < -0.4 || citProche(x, z, 6);
      if (!b && Math.hypot(x - PLANG_PLACE[0], z - PLANG_PLACE[1]) < PLANG_PLACE[2] + 4) b = true;
      if (!b) for (const p of PLANG_LIBRES) if (Math.hypot(x - p[0], z - p[1]) < p[2] + 3) b = true;
      if (!b) for (const p of PLANG_COINS) if (Math.hypot(x - p[1], z - p[2]) < 45) b = true;
      if (!b) for (const T of TGS.L) if (Math.hypot(x - T.x, z - T.z) < T.R + 3) b = true;
      if (!b) for (const B of bat) if (Math.hypot(x - B.x, z - B.z) < rOf(B) + 5) b = true;
      bl[q] = b ? 1 : 0;
      for (const R of riv)
        for (const p of R)
          if (Math.abs(p[0] - x) < 7 && Math.hypot(p[0] - x, p[1] - z) < p[2] + 4.5) {
            eau[q] = 1;
            break;
          }
    }
  return { S, L, n, h, bl, eau, riv, smp };
}
const PG_DX = [1, 1, 0, -1, -1, -1, 0, 1],
  PG_DZ = [0, 1, 1, 1, 0, -1, -1, -1];
// la recherche de chemin : A* sur (case, direction), un virage de 45° coûte un peu, de 90° davantage, plus serré : interdit ; une pente de plus de 8 % coûte
// de plus en plus cher (à 25 %, quatre fois la longueur) : le sentier fait des lacets là où le sol est raide.
function pgAstar(x0, z0, x1, z1, G, hs, sp) {
  const { S, L, n, h, bl, eau } = G,
    ci = (x, z) =>
      Math.max(0, Math.min(n - 1, Math.round((x + L) / S))) + Math.max(0, Math.min(n - 1, Math.round((z + L) / S))) * n,
    c0 = ci(x0, z0),
    c1 = ci(x1, z1),
    gx = (c1 % n) * S - L,
    gz = Math.floor(c1 / n) * S - L,
    NS = n * n * 8,
    g = new Float32Array(NS).fill(1e30),
    pr = new Int32Array(NS).fill(-1),
    fini = new Uint8Array(NS),
    hp = [],
    hf = [],
    push = (f, s) => {
      let i = hp.length;
      hp.push(s);
      hf.push(f);
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (hf[p] <= f) break;
        hp[i] = hp[p];
        hf[i] = hf[p];
        i = p;
      }
      hp[i] = s;
      hf[i] = f;
    },
    pop = () => {
      const s = hp[0],
        ls = hp.pop(),
        lf = hf.pop();
      if (hp.length) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= hp.length) break;
          if (c + 1 < hp.length && hf[c + 1] < hf[c]) c++;
          if (hf[c] >= lf) break;
          hp[i] = hp[c];
          hf[i] = hf[c];
          i = c;
        }
        hp[i] = ls;
        hf[i] = lf;
      }
      return s;
    },
    hz = c => Math.hypot((c % n) * S - L - gx, Math.floor(c / n) * S - L - gz),
    // une case trop haute ou trop basse pour le chemin déjà parcouru depuis le départ (à la pente sp) : de plus en plus chère (le sentier tourne et s'allonge)
    lo = new Float32Array(NS),
    hors = (c, l) => Math.max(0, Math.abs(h[c] - hs) - sp * l - 1);
  for (let d = 0; d < 8; d++) {
    g[c0 * 8 + d] = 0;
    push(hz(c0), c0 * 8 + d);
  }
  let fin = -1,
    tours = 0;
  while (hp.length && tours++ < 600000) {
    const s = pop();
    if (fini[s]) continue;
    fini[s] = 1;
    const c = s >> 3,
      d = s & 7;
    if (c === c1) {
      fin = s;
      break;
    }
    const ix = c % n,
      iz = (c / n) | 0;
    for (let t = -2; t <= 2; t++) {
      const d2 = (d + t + 8) & 7,
        jx = ix + PG_DX[d2],
        jz = iz + PG_DZ[d2];
      if (jx < 0 || jz < 0 || jx >= n || jz >= n) continue;
      const c2 = jx + jz * n;
      if (bl[c2] && c2 !== c1) continue;
      const ds = d2 & 1 ? S * 1.4142 : S,
        p = Math.abs(h[c2] - h[c]) / ds,
        e = Math.max(0, p - 0.08),
        cout =
          ds * (1 + 100 * e * e) +
          (t ? (Math.abs(t) === 1 ? 4 : 16) : 0) +
          (eau[c2] && !eau[c] ? 45 : 0) +
          25 * hors(c2, lo[s] + ds),
        s2 = c2 * 8 + d2;
      if (g[s] + cout < g[s2]) {
        g[s2] = g[s] + cout;
        lo[s2] = lo[s] + ds;
        pr[s2] = s;
        push(g[s2] + hz(c2), s2);
      }
    }
  }
  if (fin < 0) return null;
  const out = [];
  for (let s = fin; s >= 0; s = pr[s]) {
    const c = s >> 3;
    if (!out.length || out[0][2] !== c) out.unshift([(c % n) * S - L, Math.floor(c / n) * S - L, c]);
  }
  return out.map(p => [p[0], p[1]]);
}
// un chemin de A à B : de l'anneau de A (vers le premier point de passage) à l'anneau de B ; un sentier passe par la recherche de chemin, arrondi, avec une légère ondulation
function pgTrace(A, B, s, via, G) {
  const bord = (n, tx, tz, plus) => {
    const d = Math.hypot(tx - n.x, tz - n.z) || 1;
    return [n.x + ((tx - n.x) / d) * (n.R + plus), n.z + ((tz - n.z) / d) * (n.R + plus)];
  };
  const v0 = via.length ? via[0] : [B.x, B.z],
    v1 = via.length ? via[via.length - 1] : [A.x, A.z],
    a = bord(A, v0[0], v0[1], 0),
    b = bord(B, v1[0], v1[1], 0);
  if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 2 && !via.length) return null;
  let pts;
  if (s === 1) {
    const TA = A.b && tgDe(A.b),
      TB = B.b && tgDe(B.b),
      ao = bord(A, v0[0], v0[1], TA ? 4.5 : 7),
      bo = bord(B, v1[0], v1[1], TB ? 4.5 : 7),
      ancres = [ao, ...via, bo],
      hA = TA ? TA.h : G.smp(a[0], a[1]),
      hB = TB ? TB.h : G.smp(b[0], b[1]),
      m = ancres.length - 1;
    pts = [a];
    for (let k = 0; k < m; k++) {
      // la recherche part du bout le plus difficile : la terrasse d'arrivée (on la quitte en tournant le long du muret, en pente douce)
      const inv = k === m - 1 && TB && !(k === 0 && TA && TA.h - G.smp(...ao) > TB.h - G.smp(...bo)),
        p0 = ancres[inv ? k + 1 : k],
        p1 = ancres[inv ? k : k + 1],
        r = pgAstar(p0[0], p0[1], p1[0], p1[1], G, inv ? hB : k ? G.smp(...p0) : hA, PG_PENTE[1] * 0.85);
      if (!r) return null;
      if (inv) r.reverse();
      r[0] = ancres[k];
      r[r.length - 1] = ancres[k + 1];
      pts.push(...(k ? r.slice(1) : r));
    }
    pts.push(b);
    pts = pgArrondir(pgArrondir(pts));
    pts = pgReech(pts, 3);
    // une légère ondulation (le sentier n'est pas tiré au cordeau), nulle aux deux bouts
    const n = pts.length,
      ln = [0];
    for (let k = 1; k < n; k++) ln.push(ln[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const Lt = ln[n - 1],
      ph = (A.x * 0.13 + B.z * 0.07) % 6.28;
    pts = pts.map((p, k) => {
      if (!k || k === n - 1) return p;
      const q = pts[k + 1],
        o = pts[k - 1],
        tl = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1,
        f = 2.2 * Math.sin(ln[k] / 17 + ph) * sst(0, 18, ln[k]) * sst(Lt, Lt - 18, ln[k]);
      return [p[0] - ((q[1] - o[1]) / tl) * f, p[1] + ((q[0] - o[0]) / tl) * f];
    });
  } else {
    pts = [a, ...via, b];
    if (s === 2) pts = pgArrondir(pgArrondir(pgArrondir(pts)));
  }
  return pgReech(pts, 3);
}
// arrondir une ligne brisée (Chaikin), les deux bouts gardés
function pgArrondir(P) {
  if (P.length < 3) return P;
  const o = [P[0]];
  for (let k = 0; k < P.length - 1; k++) {
    const a = P[k],
      b = P[k + 1];
    if (k) o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
    if (k < P.length - 2) o.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
  }
  o.push(P[P.length - 1]);
  return o;
}
// des points tous les ≈ e mètres le long de la ligne
function pgReech(P, e) {
  const o = [P[0]];
  for (let k = 0; k < P.length - 1; k++) {
    const a = P[k],
      b = P[k + 1],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      m = Math.max(1, Math.round(d / e));
    if (d < 0.01) continue;
    for (let i = 1; i <= m; i++) o.push([a[0] + ((b[0] - a[0]) * i) / m, a[1] + ((b[1] - a[1]) * i) / m]);
  }
  return o;
}
// les ponts d'un chemin : les suites de points sur une rivière, du dernier point au sec avant au premier après ([k0, k1] : les points k0 à k1)
function pgPontsDe(P, riv) {
  const mouille = P.pts.map(([x, z]) =>
      riv.some(R => R.some(p => Math.abs(p[0] - x) < 6 && Math.hypot(p[0] - x, p[1] - z) < p[2] + 2.2))
    ),
    o = [];
  for (let k = 0; k < mouille.length; k++) {
    if (!mouille[k]) continue;
    let e = k;
    while (e + 1 < mouille.length && mouille[e + 1]) e++;
    const k0 = Math.max(0, k - 1),
      k1 = Math.min(mouille.length - 1, e + 1);
    if (k0 < k1) o.push([k0, k1]);
    k = e;
  }
  return o;
}
// ---- (dans terraPlan, après les sols plats des bâtiments) la hauteur de chaque point : le sol lissé, la pente bornée, les deux bouts au niveau des parvis
function pgProfils(smp) {
  for (const P of ROADS.paths || []) {
    const n = P.pts.length,
      d = [0];
    for (let k = 1; k < n; k++)
      d.push(d[k - 1] + Math.hypot(P.pts[k][0] - P.pts[k - 1][0], P.pts[k][1] - P.pts[k - 1][1]));
    const Lt = d[n - 1] || 1,
      bout = (N, p) => {
        const T = N.b && tgDe(N.b);
        return T ? T.h : Math.max(0.45, smp(p[0], p[1]));
      },
      h0 = bout(ROADS.nodes[P.i], P.pts[0]),
      h1 = bout(ROADS.nodes[P.j], P.pts[n - 1]);
    let t = P.pts.map(p => Math.max(0.45, smp(p[0], p[1])));
    const brut = t.slice();
    for (let r = 0; r < 3; r++) t = t.map((v, k) => (k && k < n - 1 ? (t[k - 1] + 2 * v + t[k + 1]) / 4 : v));
    // sous un pont, le sol ne compte pas
    for (const q of P.ponts)
      for (let k = q[0] + 1; k < q[1]; k++)
        t[k] = t[q[0]] + ((t[q[1]] - t[q[0]]) * (d[k] - d[q[0]])) / (d[q[1]] - d[q[0]] || 1);
    const s = Math.max(PG_PENTE[P.s], (Math.abs(h1 - h0) / Lt) * 1.02),
      f = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const lo = Math.max(h0 - s * d[k], h1 - s * (Lt - d[k])),
        hi = Math.min(h0 + s * d[k], h1 + s * (Lt - d[k]));
      f[k] = Math.max(lo, Math.min(hi, t[k]));
    }
    f[0] = h0;
    for (let k = 1; k < n; k++)
      f[k] = Math.max(f[k - 1] - s * (d[k] - d[k - 1]), Math.min(f[k - 1] + s * (d[k] - d[k - 1]), f[k]));
    f[n - 1] = h1;
    for (let k = n - 2; k >= 0; k--)
      f[k] = Math.max(f[k + 1] - s * (d[k + 1] - d[k]), Math.min(f[k + 1] + s * (d[k + 1] - d[k]), f[k]));
    // un pont : au moins 0,8 m au-dessus du sol sous lui ; le chemin monte et redescend en pente douce pour y arriver, et le tablier fait un léger arc
    if (P.ponts.length) {
      for (const q of P.ponts) for (let k = q[0] + 1; k < q[1]; k++) f[k] = Math.max(f[k], brut[k] + 0.8);
      for (let k = 1; k < n - 1; k++) f[k] = Math.max(f[k], f[k - 1] - s * (d[k] - d[k - 1]));
      for (let k = n - 2; k > 0; k--) f[k] = Math.max(f[k], f[k + 1] - s * (d[k + 1] - d[k]));
      for (const q of P.ponts) {
        const D = d[q[1]] - d[q[0]] || 1,
          A = Math.min(0.5, (0.1 * D) / Math.PI);
        for (let k = q[0] + 1; k < q[1]; k++) f[k] += A * Math.sin((Math.PI * (d[k] - d[q[0]])) / D);
      }
    }
    P.h = Array.from(f);
    P.d = d;
  }
  for (const e of ROADS.edges)
    if (e.p !== undefined) {
      const P = ROADS.paths[e.p];
      e.ha = P.h[e.k];
      e.hb = P.h[e.k + 1];
    }
}
// le sol de chaque chemin : plat en travers sur sa largeur (plus un mètre), puis il rejoint le relief en douceur ; rien sous un pont
let PGD = null;
function pgNiveler(box, seul) {
  if (!PGD || PGD.length !== NV) PGD = new Float32Array(NV);
  const tg = new Float32Array(NV),
    vu = [];
  for (const P of ROADS.paths || []) {
    const W0 = PG_LARG[P.s] + 1.6, // (la grille du sol est de 4 m : la bande plate doit couvrir les coins autour du milieu du chemin)
      W1 = seul ? W0 : W0 + (P.s === 0 ? 6.8 : 5.5);
    for (let k = 0; k < P.pts.length - 1; k++) {
      const pont = P.ponts.some(q => k >= q[0] && k < q[1]), // sous un pont : le sol ne bouge pas (la rivière reste dans son lit)
        [ax, az] = P.pts[k],
        [bx, bz] = P.pts[k + 1],
        ha = P.h[k],
        hb = P.h[k + 1],
        vx = bx - ax,
        vz = bz - az,
        l2 = vx * vx + vz * vz || 1;
      box(Math.min(ax, bx) - W1, Math.max(ax, bx) + W1, Math.min(az, bz) - W1, Math.max(az, bz) + W1, (q, px, pz) => {
        const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / l2)),
          dd = Math.hypot(px - ax - vx * t, pz - az - vz * t);
        if (dd >= W1) return;
        if (!PGD[q]) {
          PGD[q] = 1e9;
          vu.push(q);
        }
        if (dd + 0.001 < PGD[q]) {
          PGD[q] = dd + 0.001;
          tg[q] = pont ? NaN : ha + (hb - ha) * t;
        }
      });
    }
    if (!seul) {
      for (const q of vu) {
        const dd = PGD[q];
        PGD[q] = 0;
        if (tg[q] !== tg[q]) continue;
        TW[q] = dd < W0 ? Math.max(0.45, tg[q]) : tlerp(TW[q], Math.max(0.45, tg[q]), sst(W1, W0, dd));
      }
      vu.length = 0;
    }
  }
  // (V22.2) la bande du chemin elle-même : là où deux chemins se touchent, le sol suit le plus proche (le dernier dessiné ne l'emporte plus)
  if (seul)
    for (const q of vu) {
      PGD[q] = 0;
      if (tg[q] === tg[q]) TW[q] = Math.max(0.45, tg[q]);
    }
}
// (V22.0) les talus : autour des chemins, des bâtiments, des terrasses et de la Grand-Place, ce qui a été monté sur le relief de l'île (les collines de base, la Pelle)
// ne fait plus de falaise : il remonte depuis eux en pente d'herbe (au plus PGT_PENTE) ; sous un bâtiment, ce qui a été creusé ne tombe pas en ravin (au plus PGT_BAS).
// Le relief de l'île lui-même (MH0 : la montagne, les vallées des rivières) ne bouge pas. fl : [x, z, R, h en haut, h en bas]
const PGT_PENTE = 0.55,
  PGT_BAS = 0.7,
  PGT_L = 60;
let PGM = null;
// d'abord autour des bâtiments (avant que chacun retrouve son sol)
function pgTalusBat(box, fl) {
  for (const [x, z, R, h, hb] of fl)
    box(x - R - PGT_L, x + R + PGT_L, z - R - PGT_L, z + R + PGT_L, (q, px, pz) => {
      const d = Math.max(0, Math.hypot(px - x, pz - z) - R);
      if (d >= PGT_L) return;
      TW[q] = Math.min(TW[q], Math.max(h + 0.3 + PGT_PENTE * d, MH0[q]));
      TW[q] = Math.max(TW[q], Math.min(hb - 0.5 - PGT_BAS * d, MH0[q]));
    });
}
// puis le long des chemins, en dernier (avant la bande du chemin) : le sol des bâtiments et des terrasses n'est pas touché
function pgTalusChemins(box, fl) {
  if (!PGM || PGM.length !== NV) PGM = new Uint8Array(NV);
  PGM.fill(0);
  for (const [x, z, R] of fl)
    box(x - R - 2, x + R + 2, z - R - 2, z + R + 2, (q, px, pz) => {
      if (Math.hypot(px - x, pz - z) < R + 2) PGM[q] = 1;
    });
  for (const P of ROADS.paths || []) {
    const W0 = PG_LARG[P.s] + 1.6;
    for (let k = 0; k < P.pts.length - 1; k++) {
      if (P.ponts.some(q => k >= q[0] - 2 && k < q[1] + 2)) continue; // près d'un pont, la rivière garde ses berges
      const [ax, az] = P.pts[k],
        [bx, bz] = P.pts[k + 1],
        ha = P.h[k],
        hb = P.h[k + 1],
        vx = bx - ax,
        vz = bz - az,
        l2 = vx * vx + vz * vz || 1;
      box(
        Math.min(ax, bx) - PGT_L,
        Math.max(ax, bx) + PGT_L,
        Math.min(az, bz) - PGT_L,
        Math.max(az, bz) + PGT_L,
        (q, px, pz) => {
          if (PGM[q]) return;
          const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / l2)),
            dd = Math.hypot(px - ax - vx * t, pz - az - vz * t);
          if (dd < PGT_L)
            TW[q] = Math.min(TW[q], Math.max(ha + (hb - ha) * t + PGT_PENTE * Math.max(0, dd - W0), MH0[q]));
        }
      );
    }
  }
}
// ---- les ponts de bois : un tablier de planches en arc, deux garde-corps ; un seul maillage
const PGS = { root: null, mat: null };
function pgPonts() {
  if (!PGS.root) {
    PGS.root = new THREE.Group();
    PGS.root.name = 'ponts';
    lob.add(PGS.root);
  }
  for (const m of PGS.root.children.slice()) {
    PGS.root.remove(m);
    m.geometry.dispose();
  }
  const pos = [],
    col = [],
    B1 = K.rgb(0x8a5f3c),
    B2 = K.rgb(0x6e4a2e),
    B3 = K.rgb(0xa67a4f),
    V = (p, c) => {
      pos.push(p[0], p[1], p[2]);
      col.push(c[0], c[1], c[2]);
    },
    quad = (a, b, c, d, k) => {
      V(a, k);
      V(b, k);
      V(c, k);
      V(b, k);
      V(d, k);
      V(c, k);
    },
    boite = (x, y, z, ux, uz, l, w, hh, k) => {
      // une poutre : centre (x, y, z), le long de (ux, uz), longueur l, largeur w, hauteur hh
      const px = -uz,
        pz = ux,
        c = (a, b, dy) => [x + ux * a + px * b, y + dy, z + uz * a + pz * b],
        L = l / 2,
        W = w / 2,
        H = hh / 2;
      quad(c(-L, -W, H), c(L, -W, H), c(-L, W, H), c(L, W, H), k);
      quad(c(-L, -W, -H), c(-L, W, -H), c(L, -W, -H), c(L, W, -H), K.mix(k, B2, 0.5));
      quad(c(-L, W, -H), c(-L, W, H), c(L, W, -H), c(L, W, H), K.mix(k, B2, 0.3));
      quad(c(-L, -W, -H), c(L, -W, -H), c(-L, -W, H), c(L, -W, H), K.mix(k, B2, 0.3));
      quad(c(L, -W, -H), c(L, W, -H), c(L, -W, H), c(L, W, H), K.mix(k, B2, 0.4));
      quad(c(-L, -W, -H), c(-L, -W, H), c(-L, W, -H), c(-L, W, H), K.mix(k, B2, 0.4));
    };
  PGS.L = [];
  for (const P of ROADS.paths || [])
    for (const q of P.ponts || []) {
      const [ax, az] = P.pts[q[0]],
        [bx, bz] = P.pts[q[1]],
        Lb = Math.hypot(bx - ax, bz - az) || 1,
        ux = (bx - ax) / Lb,
        uz = (bz - az) / Lb,
        W = PG_LARG[P.s] + 0.3,
        y0 = P.h[q[0]],
        y1 = P.h[q[1]];
      // le tablier : une planche tous les 0,5 m, à la hauteur du chemin (en arc)
      const hDe = a => {
        const D = P.d[q[1]] - P.d[q[0]] || 1;
        for (let k = q[0]; k < q[1]; k++) {
          const s0 = (P.d[k] - P.d[q[0]]) / D,
            s1 = (P.d[k + 1] - P.d[q[0]]) / D;
          if (a <= s1 + 1e-6) return P.h[k] + ((P.h[k + 1] - P.h[k]) * (a - s0)) / (s1 - s0 || 1);
        }
        return y1;
      };
      const np = Math.max(4, Math.round((Lb + 2) / 0.5));
      for (let i = 0; i < np; i++) {
        const a = (i + 0.5) / np,
          l = -1 + a * (Lb + 2),
          y = hDe(Math.max(0, Math.min(1, l / Lb)));
        boite(ax + ux * l, y + 0.02, az + uz * l, -uz, ux, W * 2, 0.44, 0.12, i % 3 ? B1 : B3);
      }
      // les garde-corps : poteaux et lisse, de chaque côté
      for (const sd of [-1, 1]) {
        const ox = -uz * sd * (W - 0.1),
          oz = ux * sd * (W - 0.1),
          npo = Math.max(2, Math.round(Lb / 2.2) + 1);
        for (let i = 0; i < npo; i++) {
          const a = i / (npo - 1),
            l = a * Lb,
            y = hDe(a);
          boite(ax + ux * l + ox, y + 0.55, az + uz * l + oz, ux, uz, 0.16, 0.16, 1.1, B2);
        }
        for (let i = 0; i < npo - 1; i++) {
          const a0 = i / (npo - 1),
            a1 = (i + 1) / (npo - 1),
            y0r = hDe(a0) + 1.02,
            y1r = hDe(a1) + 1.02,
            l = ((a0 + a1) / 2) * Lb,
            sl = (a1 - a0) * Lb;
          boite(
            ax + ux * l + ox,
            (y0r + y1r) / 2,
            az + uz * l + oz,
            ux,
            uz,
            Math.hypot(sl, y1r - y0r) + 0.1,
            0.1,
            0.12,
            B3
          );
        }
      }
      PGS.L.push({ ax, az, ux, uz, Lb, W, hDe, y0, y1 });
    }
  if (!pos.length) return;
  if (!PGS.mat) PGS.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, PGS.mat);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  PGS.root.add(m);
}
// on marche sur les ponts : des rectangles en pente dans LWALK (lobby/village.js : walkAt), un tous les ≈ 1,5 m pour suivre l'arc
function pgMarche() {
  for (const Q of PGS.L || []) {
    const n = Math.max(2, Math.round(Q.Lb / 1.5));
    for (let i = 0; i < n; i++) {
      const a0 = i / n,
        a1 = (i + 1) / n;
      LWALK.push({
        q: [Q.ax, Q.az, Q.uz, Q.ux],
        x0: -Q.W,
        x1: Q.W,
        z0: a0 * Q.Lb - (i ? 0 : 0.6),
        z1: a1 * Q.Lb + (i === n - 1 ? 0.6 : 0),
        ya: Q.hDe(a0) + 0.08,
        yb: Q.hDe(a1) + 0.08
      });
    }
  }
}
// ---- le dessin des rubans (dans payRoads, lobby/paysage-chemins.js) : un ruban continu par chemin, ses bords suivent les virages ; pas sur les ponts
function pgRubans(quad, couleurs) {
  const C = [
    [
      [-3.2, couleurs.tEdge],
      [-2.5, couleurs.tMid],
      [2.5, couleurs.tMid],
      [3.2, couleurs.tEdge]
    ], // (V22.2) les avenues aussi en terre brune (« les chemins aussi »)
    [
      [-1.6, couleurs.tEdge],
      [-1.1, couleurs.tMid],
      [1.1, couleurs.tMid],
      [1.6, couleurs.tEdge]
    ],
    [
      [-2.2, couleurs.tEdge],
      [-1.6, couleurs.tMid],
      [1.6, couleurs.tMid],
      [2.2, couleurs.tEdge]
    ] // (V22.2) les lacets aussi
  ];
  const ips = typeof ipSolVoulu === 'function' && ipSolVoulu(); // (V25.3) l'île vue de près dessine elle-même les chemins pavés et les sentiers (ipRubans, lobby/ile-pres-sol.js)
  (ROADS.paths || []).forEach((P, pi) => {
    if (ips && P.s < 2) return;
    const n = P.pts.length,
      O = C[P.s],
      dy = 0.11 + 0.012 * (pi % 4),
      nor = P.pts.map((p, k) => {
        const a = P.pts[Math.max(0, k - 1)],
          b = P.pts[Math.min(n - 1, k + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      });
    for (let k = 0; k < n - 1; k++) {
      if (P.ponts.some(q => k >= q[0] && k < q[1])) continue;
      const A = P.pts[k],
        B = P.pts[k + 1],
        na = nor[k],
        nb = nor[k + 1];
      for (let j = 0; j < 3; j++) {
        const o0 = O[j],
          o1 = O[j + 1],
          c0 = j === 1 ? (k % 2 ? o0[1] : K.mix(o0[1], O[0][1], 0.18)) : o0[1],
          c1 = j === 1 ? c0 : o1[1];
        quad(
          [A[0] + na[0] * o0[0], A[1] + na[1] * o0[0], c0, dy],
          [A[0] + na[0] * o1[0], A[1] + na[1] * o1[0], c1, dy],
          [B[0] + nb[0] * o0[0], B[1] + nb[1] * o0[0], c0, dy],
          [B[0] + nb[0] * o1[0], B[1] + nb[1] * o1[0], c1, dy]
        );
      }
    }
  });
}
// les lanternes le long des chemins pavés et des lacets (pas des sentiers), en quinconce : [[x, z, ry], …]
function pgLanternes() {
  const o = [];
  for (const P of ROADS.paths || []) {
    if (P.s === 1 || !P.d) continue;
    const pas = P.s ? 24 : typeof ipSolVoulu === 'function' && ipSolVoulu() ? 12 : 13, // (V25.3) une lanterne de lune tous les 12 m sur l'île vue de près
      off = PG_LARG[P.s] + 1.1,
      n = P.pts.length;
    let k2 = 0;
    for (let k = 1, prochain = 7; k < n - 1; k++) {
      if (P.d[k] < prochain || P.d[n - 1] - P.d[k] < 4) continue;
      prochain = P.d[k] + pas;
      if (P.ponts.some(q => k >= q[0] - 1 && k <= q[1] + 1)) continue;
      const a = P.pts[k - 1],
        b = P.pts[k + 1],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        px = -(b[1] - a[1]) / l,
        pz = (b[0] - a[0]) / l,
        sd = k2++ % 2 ? 1 : -1;
      o.push([P.pts[k][0] + px * sd * off, P.pts[k][1] + pz * sd * off, Math.atan2(-px * sd, -pz * sd)]);
    }
  }
  return o;
}
