'use strict';
// Le trajet : le plus rapide d'un point à un autre, l'ordre des clients, et les virages à annoncer.
const Trajet = (() => {
  // km/h par classe de rue (trunk, secondary, tertiary, residential, unclassified, living_street, service)
  const VITESSE = [0, 38, 34, 26, 32, 16, 14];
  const ARRET = 3; // secondes perdues à chaque carrefour
  let C, voisins;
  const bloques = new Set(); // les tronçons barrés, par leur rang dans C.rues

  function charger(carte) {
    C = carte;
    voisins = Array.from({ length: C.points.length / 2 }, () => []);
    C.rues.forEach((r, i) => {
      const [k, , sens, a, b] = r;
      if (!VITESSE[k]) return;
      let m = 0;
      for (let j = 5; j + 3 < r.length; j += 2) m += Math.hypot(r[j + 2] - r[j], r[j + 3] - r[j + 1]);
      const s = m / 10 / (VITESSE[k] / 3.6) + ARRET;
      if (sens & 1) voisins[a].push([b, s, i, 1]);
      if (sens & 2) voisins[b].push([a, s, i, -1]);
    });
  }

  // temps vers tous les carrefours depuis d (Dijkstra, tas binaire)
  function depuis(d) {
    const T = new Float64Array(voisins.length).fill(Infinity), venu = new Array(voisins.length), tas = [[0, d]];
    T[d] = 0;
    while (tas.length) {
      const [t, u] = tas[0], fin = tas.pop();
      if (tas.length) {
        let i = 0;
        for (;;) {
          let j = 2 * i + 1;
          if (j >= tas.length) break;
          if (j + 1 < tas.length && tas[j + 1][0] < tas[j][0]) j++;
          if (tas[j][0] >= fin[0]) break;
          tas[i] = tas[j];
          i = j;
        }
        tas[i] = fin;
      }
      if (t > T[u]) continue;
      for (const e of voisins[u]) {
        if (bloques.has(e[2])) continue;
        const n = t + e[1];
        if (n >= T[e[0]]) continue;
        T[e[0]] = n;
        venu[e[0]] = [u, e];
        let i = tas.push([n, e[0]]) - 1;
        while (i && tas[(i - 1) >> 1][0] > n) {
          tas[i] = tas[(i - 1) >> 1];
          i = (i - 1) >> 1;
        }
        tas[i] = [n, e[0]];
      }
    }
    return { T, venu };
  }

  // le chemin en mètres : points, distance et temps cumulés, virages
  function chemin(d, a) {
    const { T, venu } = depuis(d), L = [];
    if (T[a] === Infinity) return null;
    for (let u = a; u !== d; u = venu[u][0]) L.unshift([...venu[u][1], venu[u][0]]);
    const p = [[C.points[2 * d] / 10, C.points[2 * d + 1] / 10]], m = [0], s = [0], bouts = [];
    for (const [, t, i, sens, de] of L) {
      const r = C.rues[i], q = [];
      for (let j = 5; j < r.length; j += 2) q.push([r[j] / 10, r[j + 1] / 10]);
      if (sens < 0) q.reverse();
      const m0 = m[m.length - 1], s0 = s[s.length - 1];
      bouts.push({ m: m0, i, de, sens });
      for (const c of q.slice(1)) {
        const f = p[p.length - 1], l = Math.hypot(c[0] - f[0], c[1] - f[1]);
        if (l < 0.05) continue;
        p.push(c);
        m.push(m[m.length - 1] + l);
      }
      const long = m[m.length - 1] - m0 || 1;
      while (s.length < m.length) s.push(s0 + t * (m[s.length] - m0) / long);
    }
    const R = { p, m, s, metres: m[m.length - 1], temps: s[s.length - 1], bouts, vers: a };
    R.virages = virages(R);
    return R;
  }
  // le même, mais jamais sans réponse : si tout est barré, on fait comme si rien ne l'était
  function route(d, a) {
    const R = chemin(d, a);
    if (R || !bloques.size) return R;
    const B = [...bloques];
    bloques.clear();
    const S = chemin(d, a);
    B.forEach(i => bloques.add(i));
    return S;
  }

  // un blocage devant, à « loin » mètres au moins : le tronçon barré, son point, et le trajet qui l'évite depuis m (null s'il n'y en a pas)
  function barrer(R, m, loin = 0) {
    const B = R.bouts, fin = k => (k + 1 < B.length ? B[k + 1].m : R.metres);
    let ici = 0;
    while (ici + 1 < B.length && B[ici + 1].m <= m) ici++;
    // prochain carrefour tout près : c'est la rue d'après ; sinon la rue où l'on est, et demi-tour (sauf sens unique)
    let k = B.findIndex((b, n) => n > ici && b.m >= m + loin);
    const demi = !loin && C.rues[B[ici].i][2] === 3 && (k < 0 || B[k].m - m > 150);
    if (demi) k = ici;
    if (k < 0) return null;
    const i = B[k].i, a = demi ? m + 25 : B[k].m, ou1 = ou(R, Math.min(a + 25, (a + fin(k)) / 2)).p, neuf = !bloques.has(i);
    bloques.add(i);
    // du point où l'on est au carrefour d'où l'on repart
    const j = demi ? ici : ici + 1, bout = demi ? B[ici].m : fin(ici), pre = [ou(R, m).p];
    if (demi) { for (let q = R.m.length - 1; q >= 0; q--) if (R.m[q] < m && R.m[q] >= bout) pre.push(R.p[q]); } else for (let q = 0; q < R.m.length; q++) if (R.m[q] > m && R.m[q] <= bout) pre.push(R.p[q]);
    const S = chemin(B[j].de, R.vers);
    if (!S) return { i, p: ou1, neuf, R: null };
    const t = Math.abs(ou(R, bout).s - ou(R, m).s), pm = [0], N = { p: pre.slice(), m: pm, s: [], vers: R.vers, demi };
    for (let q = 1; q < pre.length; q++) pm.push(pm[q - 1] + Math.hypot(pre[q][0] - pre[q - 1][0], pre[q][1] - pre[q - 1][1]));
    const l = pm[pm.length - 1];
    N.s = pm.map(v => (l ? t * v / l : 0));
    N.p.push(...S.p.slice(1));
    N.m = pm.concat(S.m.slice(1).map(v => v + l));
    N.s = N.s.concat(S.s.slice(1).map(v => v + t));
    N.bouts = [{ m: 0, i: B[ici].i, de: B[ici].de, sens: B[ici].sens }, ...S.bouts.map(b => ({ ...b, m: b.m + l }))];
    N.metres = l + S.metres;
    N.temps = t + S.temps;
    N.virages = virages(N);
    return { i, p: ou1, neuf, R: N };
  }

  // où l'on est après x mètres (ou x secondes, avec par = 's') : position et cap (0 = nord)
  function ou(R, x, par = 'm') {
    const L = R[par];
    let i = 1, j = L.length - 1;
    if (j < 1) return { p: R.p[0], cap: 0, m: 0, s: 0 };
    while (i < j) {
      const k = (i + j) >> 1;
      if (L[k] < x) i = k + 1; else j = k;
    }
    const t = Math.min(1, Math.max(0, (x - L[i - 1]) / (L[i] - L[i - 1] || 1))), a = R.p[i - 1], b = R.p[i], f = (u, v) => u + (v - u) * t;
    return { p: [f(a[0], b[0]), f(a[1], b[1])], cap: Math.atan2(b[0] - a[0], b[1] - a[1]), m: f(R.m[i - 1], R.m[i]), s: f(R.s[i - 1], R.s[i]) };
  }

  // cap moyen entre deux distances : lisse les petits zigzags de la carte
  function capVers(R, de, a) {
    const p = ou(R, de).p, q = ou(R, a).p;
    return Math.atan2(q[0] - p[0], q[1] - p[1]);
  }

  function virages(R) {
    const V = [];
    R.bouts.forEach((b, n) => {
      if (!n || b.m < 6 || R.metres - b.m < 6) return;
      let a = capVers(R, b.m, Math.min(R.metres, b.m + 14)) - capVers(R, Math.max(0, b.m - 14), b.m);
      a = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(a) < 0.6) return;
      // le même virage coupé en deux tronçons ne s'annonce qu'une fois
      const v = V[V.length - 1];
      if (v && b.m - v.m < 14 && Math.sign(v.a) === Math.sign(a)) return;
      // la première rue qui a un nom, dans les 60 m qui suivent
      const suite = R.bouts.slice(n).filter(q => q.m < b.m + 60 && C.rues[q.i][1] >= 0)[0];
      V.push({ m: b.m, a, i: suite ? suite.i : b.i });
    });
    return V;
  }

  // l'ordre des clients qui fait la tournée la plus rapide depuis un point, retour au magasin compris (null si des rues barrées coupent l'accès)
  function ordre(depart, L, magasin = depart) {
    const P = [depart, ...L], T = P.map(p => depuis(p).T), n = P.length;
    const t = (a, b) => T[a][b ? P[b] : magasin];
    if (L.length <= 7) {
      let mieux = Infinity, bon = [];
      const essai = (pris, ici, s) => {
        if (s >= mieux) return;
        if (pris.length === L.length) {
          if (s + t(ici, 0) < mieux) { mieux = s + t(ici, 0); bon = pris.slice(); }
          return;
        }
        for (let i = 1; i < n; i++) if (!pris.includes(i)) essai([...pris, i], i, s + t(ici, i));
      };
      essai([], 0, 0);
      return bon.length === L.length ? bon.map(i => i - 1) : null;
    }
    const reste = L.map((_, i) => i + 1), bon = [];
    for (let ici = 0; reste.length;) {
      reste.sort((a, b) => t(ici, a) - t(ici, b));
      bon.push(ici = reste.shift());
    }
    return bon.map(i => i - 1);
  }

  // le carrefour le plus proche (d'une rue, si son nom est donné), joignable et d'où l'on repart
  function carrefour(x, y, nom) {
    let mieux = Infinity, bon = -1;
    for (const r of C.rues) {
      if (!VITESSE[r[0]] || (nom && C.noms[r[1]] !== nom)) continue;
      for (const c of [r[3], r[4]]) {
        const d = Math.hypot(C.points[2 * c] / 10 - x, C.points[2 * c + 1] / 10 - y);
        if (d < mieux && voisins[c].length) { mieux = d; bon = c; }
      }
    }
    return bon;
  }

  // une rue, par son nom : près d'un point donné (le même nom existe dans plusieurs communes), sinon à son milieu
  function rue(nom, px, py) {
    if (px !== undefined) return carrefour(px, py, nom);
    let x = 0, y = 0, n = 0;
    for (const r of C.rues) if (C.noms[r[1]] === nom) for (let j = 5; j < r.length; j += 2) { x += r[j]; y += r[j + 1]; n++; }
    return n ? carrefour(x / n / 10, y / n / 10, nom) : -1;
  }

  return { charger, chemin, route, barrer, bloques, ou, capVers, ordre, carrefour, rue, depuis };
})();
if (typeof module !== 'undefined') module.exports = Trajet;
