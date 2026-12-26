// Les formes fines de la page réaliste : voitures galbées, habitants, bêtes, arbres. Avant = +Z, sol = 0, en mètres.
// aK dit ce que devient la couleur d'un sommet : 0 telle quelle, 1 la teinte (carrosserie, haut, poil), 2 le pantalon, 3 les cheveux ; + 4 : mat (pneu, tissu).
import * as THREE from 'three';
const c0 = new THREE.Color();
class Forme {
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.j = []; }
  // une nappe de points (lignes de même longueur), lissée par groupe de couleur ; col(i, j) → [couleur, k]
  nappe(L, col, o = {}) {
    const N = L[0].length, G = new Map();
    for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j + 1 < N; j++) { const [c, k = 0] = col(i, j), q = c + '|' + k; if (!G.has(q)) G.set(q, { c, k, F: [] }); G.get(q).F.push([i, j]); }
    for (const { c, k, F } of G.values()) {
      const S = new Map(), nn = (i, j) => { const P = L[i][j], q = P.map(v => v.toFixed(3)).join(); if (!S.has(q)) S.set(q, [0, 0, 0]); return S.get(q); }, T = [];
      for (const [i, j] of F) for (const t of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) {
        if (o.envers) t.reverse();
        const [A, B, C] = t.map(([a, b]) => L[a][b]), u = [0, 1, 2].map(e => B[e] - A[e]), v = [0, 1, 2].map(e => C[e] - A[e]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        if (Math.hypot(...m) < 1e-7) continue;
        T.push(t);
        for (const [a, b] of t) { const s = nn(a, b); for (let e = 0; e < 3; e++) s[e] += m[e]; }
      }
      c0.set(c);
      for (const t of T) for (const [a, b] of t) { const s = nn(a, b), l = Math.hypot(...s) || 1; this.p.push(...L[a][b]); this.n.push(s[0] / l, s[1] / l, s[2] / l); this.c.push(c0.r, c0.g, c0.b); this.k.push(k); this.j.push(o.jambe || 0); }
    }
    return this;
  }
  // un corps de révolution le long d'un chemin : [[centre, rayon x, rayon z], …] ; anneaux couchés (axe y) ou debout (axe z)
  tronc(A, c, k = 0, o = {}) {
    const s = o.seg || 10, L = A.map(([p, a, b]) => Array.from({ length: s + 1 }, (_, i) => { const t = (i / s) * Math.PI * 2; return o.axe === 'z' ? [p[0] + Math.cos(t) * a, p[1] + Math.sin(t) * b, p[2]] : [p[0] + Math.cos(t) * a, p[1], p[2] - Math.sin(t) * b]; }));
    return this.nappe(L, () => [c, k], { jambe: o.jambe, envers: o.envers === undefined ? o.axe !== 'z' : o.envers });
  }
  boite(w, h, d, x, y, z, c, k = 0, o = {}) { const X = w / 2, Y = h / 2, Z = d / 2; for (const [n, u, v, a, b, e] of [[[1, 0, 0], [0, 0, -1], [0, 1, 0], X, Z, Y], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], X, Z, Y], [[0, 1, 0], [1, 0, 0], [0, 0, -1], Y, X, Z], [[0, -1, 0], [1, 0, 0], [0, 0, 1], Y, X, Z], [[0, 0, 1], [1, 0, 0], [0, 1, 0], Z, X, Y], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], Z, X, Y]]) { const P = (s, t) => [0, 1, 2].map(i => [x, y, z][i] + n[i] * a + u[i] * b * s + v[i] * e * t); this.nappe([[P(-1, -1), P(-1, 1)], [P(1, -1), P(1, 1)]], () => [c, k], { jambe: o.jambe }); } return this; }
  geo() { const g = new THREE.BufferGeometry(), a = (n, v, t) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(v), t)); a('position', this.p, 3); a('normal', this.n, 3); a('color', this.c, 3); a('aK', this.k, 1); a('aJ', this.j, 1); return g; }
}
const NOIR = 0x15171a, VERRE = 0x0c1116, CHROME = 0x9ea3a8;
export function voiture(genre, fin = true) { // fin = false : la même, allégée, pour le loin
  const rr = fin ? 18 : 8;
  const f = new Forme(), van = genre === 'utilitaire', h = van ? 0.48 : genre === 'suv' ? 0.2 : 0, b = genre === 'suv' ? 0.1 : van ? 0.1 : 0;
  // les coupes, de l'avant à l'arrière : z, bas, largeur bas, milieu, épaule (y, demi-largeur), toit (y, demi-largeur)
  const C = van
    ? [[0.98, 0.34, 0.6, 0.5, 0.6, 0.6, 0.62, 0.58], [0.88, 0.26, 0.8, 0.86, 0.8 + b, 0.8, 0.84 + b, 0.72], [0.35, 0.22, 0.86, 0.92, 0.98 + b, 0.87, 1.02 + b, 0.76], [-0.25, 0.22, 0.86, 0.93, 1.05 + b, 0.89, 1.08 + b, 0.78], [-0.95, 0.22, 0.86, 0.93, 1.06 + b, 0.9, 1.88, 0.74], [-1.6, 0.22, 0.86, 0.93, 1.06 + b, 0.9, 1.94, 0.78], [-3.45, 0.22, 0.86, 0.93, 1.06 + b, 0.9, 1.92, 0.78], [-3.54, 0.3, 0.82, 0.88, 1.06 + b, 0.86, 1.84, 0.74]]
    : [[0.95, 0.36, 0.55, 0.62, 0.58 + b, 0.58, 0.6 + b, 0.56], [0.84, 0.26, 0.76, 0.84, 0.72 + b, 0.78, 0.755 + b, 0.7], [0.4, 0.2, 0.83, 0.9, 0.82 + b, 0.85, 0.87 + b, 0.74], [-0.25, 0.2, 0.84, 0.91, 0.9 + b, 0.87, 0.95 + b, 0.76], [-1.12, 0.2, 0.84, 0.91, 0.93 + b, 0.87, 1.4 + h, 0.6], [-1.75, 0.2, 0.84, 0.91, 0.94 + b, 0.87, 1.46 + h, 0.62], [-2.6, 0.2, 0.84, 0.91, 0.96 + b, 0.87, 1.42 + h, 0.6], [genre === 'suv' ? -3.3 : -3.2, 0.22, 0.83, 0.9, 0.98 + b, 0.85, (genre === 'suv' ? 1.2 : 1.03) + b, 0.7], [-3.46, 0.28, 0.8, 0.86, 0.95 + b, 0.8, 0.97 + b, 0.66], [-3.54, 0.4, 0.62, 0.7, 0.8 + b, 0.64, 0.82 + b, 0.56]];
  const coupe = ([z, y0, w0, wm, ye, we, yt, wt]) => { const ym = y0 + (ye - y0) * 0.55, D = [[w0, y0], [wm, ym], [we, ye], [wt, yt], [wt * 0.55, yt + 0.035], [0, yt + 0.05]]; return [...D.map(([x, y]) => [x, y, z]), ...D.slice(0, -1).reverse().map(([x, y]) => [-x, y, z])]; };
  const L = C.map(coupe), n = C.length, pb = 3, ar = van ? 4 : n - 4;
  L.unshift(L[0].map(p => [p[0] * 0.2, C[0][1] + (p[1] - C[0][1]) * 0.6 + 0.06, p[2] + 0.05]));
  L.push(L[L.length - 1].map(p => [0, p[1], p[2] - 0.01]));
  f.nappe(L, (i, j) => { const q = i - 1, cote = j === 2 || j === 7, haut = j > 2 && j < 7; if (van) { if (cote && (q === 3 || q === 4)) return [VERRE, 0]; if (haut && q === 3) return [VERRE, 0]; } else { if (cote && q >= pb && q <= ar + 0) return [VERRE, 0]; if (haut && (q === pb || q === ar)) return [VERRE, 0]; } if (j === 0 || j === 9) return [q >= 0 && q < n - 1 ? 0xffffff : NOIR, q >= 0 && q < n - 1 ? 1 : 4]; return [0xffffff, 1]; });
  f.boite(1.62, 0.12, 4.1, 0, 0.23, -1.3, NOIR, 4);
  if (fin === 0) { f.boite(1.86, 0.4, 0.62, 0, 0.3, 0, NOIR, 4); f.boite(1.86, 0.4, 0.62, 0, 0.3, -2.62, NOIR, 4); return f.geo(); } // au loin, la silhouette suffit
  for (const s of [1, -1]) for (const z of [0, -2.62]) { // passage de roue, pneu, jante
    const P = (x, r0, bas) => Array.from({ length: rr + 1 }, (_, i) => { const t = (i / rr) * Math.PI * 2; return [s * x, Math.max(bas || 0, 0.325 + Math.sin(t) * r0), z + Math.cos(t) * r0]; }), o = { envers: s < 0 };
    f.nappe([P(0.8, 0.4, 0.2), P(0.918, 0.4, 0.2), P(0.92, 0.385, 0.2), P(0.92, 0.001, 0.2)], (i) => [i ? 0x08090a : 0x101113, 4], o);
    f.nappe([P(0.7, 0.31), P(0.91, 0.325), P(0.935, 0.305), P(0.935, 0.22)], () => [0x131415, 4], o);
    f.nappe([P(0.937, 0.225), P(0.94, 0.2), P(0.925, 0.07), P(0.945, 0.001)], (i, j) => [i === 0 || j % 3 ? 0xb4b8bc : 0x25272a, 0], o);
  }
  const yp = 0.62 + b, yr = 0.8 + b;
  const zf = van ? 0.9 : 0.87;
  for (const x of [1, -1]) {
    f.tronc([[[x * 0.6, yp - 0.01, zf - 0.12], 0.19, 0.075], [[x * 0.58, yp - 0.015, zf + 0.03], 0.165, 0.062], [[x * 0.56, yp - 0.02, zf + 0.09], 0.12, 0.045], [[x * 0.55, yp - 0.02, zf + 0.1], 0.001, 0.001]], 0xe9eef0, 0, { axe: 'z', seg: fin ? 10 : 5, envers: true });
    f.boite(0.22, 0.17, 0.12, x * 0.68, yr + 0.02, -3.5, 0x9c1414, 0); f.boite(0.08, 0.17, 0.2, x * 0.79, yr + 0.02, -3.43, 0x9c1414, 0);
    f.boite(0.13, 0.1, 0.16, x * 0.96, 1.0 + b, van ? -0.45 : -0.6, 0xffffff, 1);
    if (!fin) continue;
    for (const z of van ? [-1.55] : [-0.95, -1.95]) f.boite(0.012, 0.6 + b, 0.014, x * 0.908, 0.62, z, 0x1a1c1e, 4);
    for (const z of van ? [-1.35] : [-1.75, -2.45]) f.boite(0.03, 0.03, 0.17, x * 0.905, 0.84 + b, z, 0xffffff, 1);
    if (!van) for (const z of [-1.5]) { const y1 = 0.945 + b, y2 = 1.42 + h, w1 = 0.885, w2 = 0.625; f.nappe([[[x * w1, y1, z + 0.05], [x * w2, y2, z + 0.05]], [[x * w1, y1, z - 0.05], [x * w2, y2, z - 0.05]]], () => [0x0a0b0c, 4], { envers: x > 0 }); }
    f.boite(0.05, 0.1, 2.0, x * 0.86, 0.25, -1.31, NOIR, 4);
  }
  f.boite(0.98, 0.13, 0.05, 0, 0.42, 0.955, NOIR, 4); f.boite(0.66, 0.07, 0.05, 0, 0.6, 0.965, NOIR, 0); f.boite(0.5, 0.11, 0.02, 0, 0.42, 0.99, 0xe9e9e4, 4); f.boite(0.5, 0.11, 0.02, 0, 0.6, -3.575, 0xe9e9e4, 4); f.boite(1.36, 0.16, 0.12, 0, 0.36, -3.5, NOIR, 4);
  return f.geo();
}
export function habitant(femme) {
  const f = new Forme(), P = 0xd8a27e;
  for (const s of [1, -1]) {
    f.tronc([[[s * 0.085, 0.06, 0], 0.045, 0.05], [[s * 0.085, 0.3, -0.01], 0.055, 0.062], [[s * 0.088, 0.48, 0.005], 0.062, 0.068], [[s * 0.09, 0.72, 0], 0.08, 0.09], [[s * 0.075, 0.92, 0], 0.09, 0.11]], 0xffffff, 6, { jambe: s, seg: 8 });
    f.tronc([[[s * 0.09, 0.0, 0.04], 0.045, 0.13], [[s * 0.09, 0.05, 0.035], 0.05, 0.125], [[s * 0.09, 0.1, 0], 0.045, 0.055]], 0x2a211c, 4, { jambe: s, seg: 8 });
    f.tronc([[[s * 0.265, 0.8, 0.03], 0.036, 0.042], [[s * 0.25, 1.05, 0], 0.046, 0.052], [[s * 0.225, 1.3, 0], 0.056, 0.062], [[s * 0.17, 1.4, 0], 0.05, 0.05]], 0xffffff, 5, { jambe: -s * 0.75, seg: 8 });
    f.tronc([[[s * 0.268, 0.7, 0.045], 0.018, 0.026], [[s * 0.268, 0.76, 0.04], 0.03, 0.042], [[s * 0.265, 0.82, 0.03], 0.028, 0.032]], P, 4, { jambe: -s * 0.75, seg: 6 });
  }
  const T = femme ? [[0.72, 0.2, 0.16], [0.9, 0.165, 0.13], [1.06, 0.128, 0.098], [1.24, 0.168, 0.118], [1.38, 0.165, 0.09], [1.43, 0.07, 0.06]] : [[0.84, 0.16, 0.11], [0.96, 0.158, 0.108], [1.1, 0.162, 0.108], [1.28, 0.195, 0.125], [1.39, 0.185, 0.095], [1.45, 0.075, 0.065]];
  f.tronc(T.map(([y, a, b]) => [[0, y, 0], a, b]), 0xffffff, 5, { seg: 12 });
  f.tronc([[[0, 1.42, 0], 0.052, 0.055], [[0, 1.52, 0.005], 0.05, 0.052]], P, 4, { seg: 8 });
  f.tronc([[[0, 1.475, 0.025], 0.03, 0.035], [[0, 1.51, 0.015], 0.062, 0.072], [[0, 1.58, 0.01], 0.077, 0.092], [[0, 1.65, 0.005], 0.078, 0.095], [[0, 1.71, 0], 0.055, 0.07], [[0, 1.735, 0], 0.001, 0.001]], P, 4, { seg: 10 });
  f.tronc(femme ? [[[0, 1.36, -0.055], 0.085, 0.05], [[0, 1.5, -0.045], 0.095, 0.068], [[0, 1.62, -0.02], 0.09, 0.096], [[0, 1.665, 0.002], 0.086, 0.103], [[0, 1.715, 0.004], 0.068, 0.085], [[0, 1.757, 0], 0.001, 0.001]] : [[[0, 1.57, -0.035], 0.081, 0.072], [[0, 1.64, -0.018], 0.086, 0.09], [[0, 1.668, 0.003], 0.084, 0.101], [[0, 1.715, 0.004], 0.066, 0.083], [[0, 1.753, 0], 0.001, 0.001]], 0xffffff, 7, { seg: 10 });
  // le visage : yeux, sourcils, nez, bouche
  const cs = femme ? 0x3a2418 : 0x2c1c14;
  for (const s of [1, -1]) { f.boite(0.024, 0.012, 0.012, s * 0.03, 1.612, 0.092, 0xf2efe9, 4); f.boite(0.011, 0.013, 0.012, s * 0.03, 1.612, 0.095, 0x2a2320, 4); f.boite(0.032, 0.007, 0.012, s * 0.031, 1.632, 0.094, cs, 4); f.tronc([[[s * 0.079, 1.565, 0], 0.008, 0.014], [[s * 0.083, 1.6, -0.004], 0.011, 0.02], [[s * 0.08, 1.625, -0.004], 0.004, 0.01]], P, 4, { seg: 6 }); }
  f.tronc([[[0, 1.565, 0.1], 0.015, 0.014], [[0, 1.59, 0.098], 0.011, 0.012], [[0, 1.622, 0.09], 0.006, 0.006]], P, 4, { seg: 6 });
  f.boite(0.04, 0.009, 0.012, 0, 1.54, 0.085, femme ? 0xa8504c : 0xa8685a, 4);
  return f.geo();
}
export function chien(k = 1) {
  const f = new Forme();
  f.tronc([[[0, 0.42, -0.3], 0.03, 0.04], [[0, 0.43, -0.24], 0.085, 0.1], [[0, 0.42, -0.05], 0.09, 0.105], [[0, 0.42, 0.15], 0.1, 0.125], [[0, 0.47, 0.27], 0.075, 0.09], [[0, 0.57, 0.34], 0.06, 0.07]], 0xffffff, 5, { axe: 'z', seg: 10, envers: true });
  f.tronc([[[0, 0.62, 0.27], 0.03, 0.04], [[0, 0.63, 0.33], 0.075, 0.08], [[0, 0.62, 0.41], 0.065, 0.065], [[0, 0.59, 0.5], 0.036, 0.036], [[0, 0.585, 0.545], 0.026, 0.024]], 0xffffff, 5, { axe: 'z', seg: 8, envers: true });
  f.tronc([[[0, 0.59, 0.54], 0.02, 0.018], [[0, 0.59, 0.56], 0.001, 0.001]], 0x191512, 0, { axe: 'z', seg: 6, envers: true });
  for (const s of [1, -1]) { f.tronc([[[s * 0.06, 0.62, 0.32], 0.028, 0.012], [[s * 0.085, 0.71, 0.31], 0.018, 0.012], [[s * 0.075, 0.76, 0.32], 0.001, 0.001]], 0xffffff, 5, { seg: 6 }); for (const z of [0.17, -0.2]) f.tronc([[[s * 0.055, 0, z + 0.02], 0.03, 0.042], [[s * 0.055, 0.05, z], 0.022, 0.025], [[s * 0.055, 0.2, z - 0.01], 0.027, 0.032], [[s * 0.05, 0.38, z], 0.045, 0.065]], 0xffffff, 5, { jambe: s * Math.sign(z) * 0.6, seg: 7 }); }
  f.tronc([[[0, 0.47, -0.28], 0.026, 0.026], [[0, 0.58, -0.38], 0.022, 0.022], [[0, 0.7, -0.4], 0.006, 0.006]], 0xffffff, 5, { seg: 6 });
  const g = f.geo();
  return k === 1 ? g : g.scale(k, k, k);
}
// un arbre : tronc, branches, et des bouquets de feuilles tournés vers dehors (uv pour la toile, normale depuis le centre)
export function arbre(graine) {
  const r = K.rng(graine * 31 + 7), t = new Forme();
  t.tronc([[[0, -0.05, 0], 0.045, 0.045], [[0.01, 0.2, 0], 0.028, 0.028], [[0.02, 0.5, 0.01], 0.018, 0.018], [[0, 0.8, 0], 0.004, 0.004]], 0x6a5a48, 4, { seg: 6 });
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(), x = Math.cos(a) * 0.22, z = Math.sin(a) * 0.22, y = 0.3 + r() * 0.15; t.tronc([[[0.01, y, 0], 0.014, 0.014], [[x, y + 0.25, z], 0.004, 0.004]], 0x6a5a48, 4, { seg: 4 }); }
  const p = [], n = [], u = [], c = [], N = 30;
  for (let i = 0; i < N; i++) {
    const h = 1 - ((i + 0.5) / N) * 1.72, a = i * 2.4 + r() * 0.7, q = Math.sqrt(Math.max(0, 1 - h * h)), R = i % 3 ? 0.74 : 0.42, d = [Math.cos(a) * q, h, Math.sin(a) * q], C = [d[0] * 0.3 * R, 0.64 + d[1] * 0.33 * R, d[2] * 0.3 * R], w = 0.17 + r() * 0.05;
    const e = new THREE.Euler(r() * 6.28, r() * 6.28, r() * 6.28), X = new THREE.Vector3(1, 0, 0).applyEuler(e), Y = new THREE.Vector3(0, 1, 0).applyEuler(e), g = 0.62 + 0.38 * Math.max(0, (h + 0.9) / 1.9);
    for (const [s, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const P = [0, 1, 2].map(k => C[k] + (X.getComponent(k) * s + Y.getComponent(k) * v) * w); p.push(...P); const m = [P[0] / 0.3, (P[1] - 0.55) / 0.36 + 0.35, P[2] / 0.3], l = Math.hypot(...m) || 1; n.push(...m.map(x => x / l)); u.push(s / 2 + 0.5, v / 2 + 0.5); c.push(g, g, g); }
  }
  const g = new THREE.BufferGeometry(), a = (k, v, s) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(v), s));
  a('position', p, 3); a('normal', n, 3); a('uv', u, 2); a('color', c, 3);
  return { bois: t.geo(), feuilles: g };
}
export function croix() { // l'arbre lointain : deux images croisées
  const p = [], n = [], u = []; for (const a of [0, Math.PI / 2]) for (const [s, v] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { p.push(Math.cos(a) * s * 0.5, v * 1.03 - 0.03, Math.sin(a) * s * 0.5); n.push(Math.cos(a) * s * 0.5, 0.75, Math.sin(a) * s * 0.5); u.push(s / 2 + 0.5, 1 - v); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(u), 2)); return g;
}
