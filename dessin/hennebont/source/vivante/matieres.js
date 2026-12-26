// Les matières de Hennebont, calculées par le téléphone (aucune photo) : granit, enduit, ardoise, bitume, pavés, herbe, fenêtres, feuillage, eau.
import * as THREE from 'three';
const TAU = Math.PI * 2, n0 = 512;
const hasard = g => { let s = (g * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
// un bruit doux qui se répète : fx, fy cases en largeur et en hauteur
export function bruit(fx, fy, g, n = n0, oct = 4) {
  const o = new Float32Array(n * n);
  let k = 1, tot = 0;
  for (let q = 0; q < oct; q++, k *= 0.5, fx *= 2, fy *= 2) {
    if (fx > n || fy > n) break;
    tot += k;
    const r = hasard(g + q * 17 + 1), L = new Float32Array(fx * fy);
    for (let i = 0; i < L.length; i++) L[i] = r();
    const X = new Int32Array(n), X1 = new Int32Array(n), U = new Float32Array(n);
    for (let x = 0; x < n; x++) { const u = (x / n) * fx, i = Math.floor(u), f = u - i; X[x] = i; X1[x] = (i + 1) % fx; U[x] = f * f * (3 - 2 * f); }
    for (let y = 0; y < n; y++) {
      const v = (y / n) * fy, j = Math.floor(v), f = v - j, w = f * f * (3 - 2 * f), a = j * fx, b = ((j + 1) % fy) * fx;
      for (let x = 0; x < n; x++) { const u = U[x], p = L[a + X[x]], s = L[b + X[x]]; o[y * n + x] += k * ((p + (L[a + X1[x]] - p) * u) * (1 - w) + (s + (L[b + X1[x]] - s) * u) * w); }
    }
  }
  for (let i = 0; i < o.length; i++) o[i] /= tot;
  return o;
}
const toile = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let ANISO = 8;
export const reglerFinesse = a => (ANISO = a);
const texture = (c, couleur, rep = true) => { const t = new THREE.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO; if (couleur) t.colorSpace = THREE.SRGBColorSpace; return t; };
// f(i, x, y) → [r, g, b] multiplicateurs autour de 1 (0,8 = le blanc de la toile), h = le relief
function matiere(couleurs, H, force, n = n0) {
  const c = toile(n), x = c.getContext('2d'), d = x.createImageData(n, n), e = toile(n), y = e.getContext('2d'), m = y.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const q = j * n + i, p = q * 4;
    for (let k = 0; k < 3; k++) d.data[p + k] = Math.max(0, Math.min(255, couleurs[k][q] * 204));
    d.data[p + 3] = m.data[p + 3] = 255;
    const dx = (H[j * n + ((i + 1) % n)] - H[j * n + ((i + n - 1) % n)]) * force, dy = (H[((j + 1) % n) * n + i] - H[((j + n - 1) % n) * n + i]) * force, l = 127 / Math.hypot(dx, dy, 1);
    m.data[p] = 128 - dx * l; m.data[p + 1] = 128 + dy * l; m.data[p + 2] = 128 + l;
  }
  x.putImageData(d, 0, 0);
  y.putImageData(m, 0, 0);
  return { map: texture(c, true), normalMap: texture(e, false) };
}
const gris = f => { const a = [0, 1, 2].map(() => new Float32Array(n0 * n0)), H = new Float32Array(n0 * n0); for (let y = 0; y < n0; y++) for (let x = 0; x < n0; x++) { const i = y * n0 + x, [r, g, b, h] = f(i, x, y); a[0][i] = r; a[1][i] = g; a[2][i] = b; H[i] = h; } return [a, H]; };
export const MATIERES = {
  enduit() { const a = bruit(6, 6, 3), g = bruit(128, 128, 9, n0, 2), c = bruit(40, 3, 21, n0, 3); const [C, H] = gris(i => { const v = 0.95 + (a[i] - 0.5) * 0.12 + (g[i] - 0.5) * 0.12 - Math.max(0, c[i] - 0.6) * 0.28; return [v, v * 0.995, v * 0.98, g[i] * 0.7 + a[i] * 0.3]; }); return matiere(C, H, 1.6); },
  granit() {
    // des assises de pierres inégales, le joint clair en creux
    const r = hasard(41), a = bruit(8, 8, 5), g = bruit(170, 170, 6, n0, 2), R = [];
    let y = 0;
    while (y < n0) { let h = 34 + Math.floor(r() * 26); if (n0 - y - h < 30) h = n0 - y; const B = []; let x = 0; const d = Math.floor(r() * 60); while (x < n0) { let w = 48 + Math.floor(r() * 74); if (n0 - x - w < 40) w = n0 - x; const t = r(); B.push([x, w, 0.78 + r() * 0.32, t]); x += w; } R.push([y, h, B, d]); y += h; }
    const L = new Array(n0);
    for (const q of R) for (let k = q[0]; k < q[0] + q[1]; k++) L[k] = q;
    const [C, H] = gris((i, x, y) => {
      const [y0, h, B, d] = L[y], X = (x + d) % n0, b = B.find(b => X < b[0] + b[1]), w = (a[i] - 0.5) * 7, bx = Math.min(X - b[0], b[0] + b[1] - X) + w * 0.5, by = Math.min(y - y0, y0 + h - y) + w * 0.4, e = Math.min(bx, by), j = Math.max(0, Math.min(1, (e - 1.4) / 3)), v = (b[2] + (g[i] - 0.5) * 0.3 + (a[i] - 0.5) * 0.2) * j + (1.02 + (g[i] - 0.5) * 0.15) * (1 - j);
      const ch = b[3] < 0.3 ? 0.07 : b[3] > 0.75 ? -0.05 : 0.01;
      return [v * (1 + ch * j), v, v * (1 - ch * j), j * 0.85 + g[i] * 0.22];
    });
    return matiere(C, H, 3);
  },
  ardoise() {
    const r = hasard(77), nl = 16, nc = 13, T = Array.from({ length: nl * nc }, () => [0.74 + r() * 0.42, r()]), a = bruit(5, 5, 14), g = bruit(100, 30, 15, n0, 2), hl = n0 / nl, lc = n0 / nc;
    const [C, H] = gris((i, x, y) => { const l = Math.floor(y / hl), X = (x + (l % 2) * lc * 0.5) % n0, c = Math.floor(X / lc) % nc, u = (X % lc) / lc, v = (y % hl) / hl, t = T[l * nc + c], jx = Math.min(u, 1 - u) * lc, j = Math.min(1, jx / 1.6), b = v > 0.93 ? 0.45 : 1, m = Math.max(0, a[i] - 0.58) * 0.9, k = (t[0] + (g[i] - 0.5) * 0.25) * (0.45 + 0.55 * j) * b * (1 - 0.18 * (1 - v)); return [k * (1 + m * 0.5), k * (1 + m * 0.6 + t[1] * 0.02), k * (1.03 - m * 0.4 + t[1] * 0.06), v * 0.9 * j + g[i] * 0.1]; });
    return matiere(C, H, 2.6);
  },
  bitume() { const g = bruit(256, 256, 31, n0, 1), a = bruit(4, 4, 32), f = bruit(7, 7, 33, n0, 5); const [C, H] = gris(i => { const c = Math.abs(f[i] - 0.5) < 0.0035 && a[i] > 0.5 ? 0.6 : 1, v = (0.86 + (g[i] - 0.5) * 0.42 + (a[i] - 0.5) * 0.35) * c; return [v, v, v * 1.01, g[i] * c]; }); return matiere(C, H, 1.3); },
  dalles() { const r = hasard(8), T = Array.from({ length: 64 }, () => 0.86 + r() * 0.2), g = bruit(200, 200, 34, n0, 2), a = bruit(6, 6, 35); const [C, H] = gris((i, x, y) => { const l = Math.floor(y / 64), X = (x + (l % 2) * 32) % n0, e = Math.min(X % 64, 64 - (X % 64), y % 64, 64 - (y % 64)), j = Math.min(1, e / 2), v = (T[l * 8 + Math.floor(X / 64)] + (g[i] - 0.5) * 0.22 + (a[i] - 0.5) * 0.25) * (0.62 + 0.38 * j); return [v, v * 0.99, v * 0.97, j + g[i] * 0.2]; }); return matiere(C, H, 1.6); },
  paves() { const r = hasard(12), T = Array.from({ length: 256 }, () => [0.74 + r() * 0.38, r() * 5 - 2.5, r() * 5 - 2.5]), g = bruit(180, 180, 36, n0, 2), a = bruit(5, 5, 37); const [C, H] = gris((i, x, y) => { const l = Math.floor(y / 32), X = (x + (l % 2) * 16) % n0, t = T[l * 16 + Math.floor(X / 32)], u = (X % 32) - 16 + t[1] * 0.4, w = (y % 32) - 16 + t[2] * 0.4, d = Math.pow(Math.pow(Math.abs(u) / 14.5, 4) + Math.pow(Math.abs(w) / 14.5, 4), 0.25), j = Math.max(0, Math.min(1, (1.02 - d) * 7)), v = (t[0] + (g[i] - 0.5) * 0.25 + (a[i] - 0.5) * 0.25) * (0.5 + 0.5 * j); return [v * 1.01, v, v * 0.97, j * (1.1 - d * 0.5) + g[i] * 0.1]; }); return matiere(C, H, 3); },
  herbe() { const f = bruit(150, 150, 50, n0, 2), a = bruit(5, 5, 51), b = bruit(22, 22, 52, n0, 3), s = bruit(60, 220, 53, n0, 1); const [C, H] = gris(i => { const v = 0.86 + (f[i] - 0.5) * 0.7 + (s[i] - 0.5) * 0.3 + (b[i] - 0.5) * 0.4, j = (a[i] - 0.45) * 0.9; return [v * (1 + j * 0.45), v * (1 + j * 0.05), v * (1 - j * 0.5), f[i] + b[i]]; }); return matiere(C, H, 2.2); },
  gravier() { const g = bruit(130, 130, 60, n0, 2), a = bruit(6, 6, 61); const [C, H] = gris(i => { const v = 0.86 + (g[i] - 0.5) * 0.7 + (a[i] - 0.5) * 0.25; return [v, v * 0.99, v * 0.96, g[i]]; }); return matiere(C, H, 2.2); }
};
// l'eau : deux trains de vagues
export function vagues() { const a = bruit(9, 14, 70, n0, 5), H = a, C = [a, a, a]; return matiere(C, H, 7).normalMap; }
export function grandBruit() { const n = 256, a = bruit(4, 4, 80, n, 5), c = toile(n), x = c.getContext('2d'), d = x.createImageData(n, n), b = bruit(7, 7, 81, n, 4); for (let i = 0; i < a.length; i++) { d.data[i * 4] = a[i] * 255; d.data[i * 4 + 1] = b[i] * 255; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); return texture(c, false); }
// les ouvertures : 4 × 4 cases de 256 (fenêtre granit, fenêtre blanche, volets bleus, volets clairs / volets verts, vitrine, vitrine, porte / huit vitrines) et leur masque de verre
export function ouvertures() {
  const S = 256, c = toile(1024, 1024), x = c.getContext('2d'), m = toile(1024, 1024), y = m.getContext('2d'), r = hasard(5);
  y.fillStyle = '#000'; y.fillRect(0, 0, 1024, 1024);
  x.fillStyle = '#c9c2b4'; x.fillRect(0, 0, 1024, 1024);
  const rect = (X, Y, w, h, k) => { x.fillStyle = k; x.fillRect(X, Y, w, h); };
  const verre = (X, Y, w, h, sombre) => { const g = x.createLinearGradient(X, Y, X, Y + h); g.addColorStop(0, '#46525c'); g.addColorStop(0.5, '#262e35'); g.addColorStop(1, '#1a2026'); x.fillStyle = g; x.fillRect(X, Y, w, h); if (!sombre) { x.fillStyle = 'rgba(232,228,218,.34)'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + w * 0.42, Y); x.quadraticCurveTo(X + w * 0.32, Y + h * 0.6, X, Y + h * 0.85); x.fill(); } y.fillStyle = '#f00'; y.fillRect(X, Y, w, h); };
  const pierre = (X, Y, w, h) => { for (let k = 0; k < h; k += 30) { const v = 168 + r() * 26; rect(X, Y + k, w, Math.min(30, h - k), `rgb(${v + 4},${v},${v - 9})`); rect(X, Y + k, w, 1.5, 'rgba(70,64,56,.6)'); } };
  // le tableau : ouverture de fenêtre dans la case (l, h en part de la case)
  const croisee = (X, Y, w, h) => { rect(X - 3, Y - 3, w + 6, h + 6, 'rgba(24,22,20,.85)'); rect(X, Y, w, h, '#efeee9'); const b = 9, p = (w - 3 * b) / 2, q = (h - 4 * b) / 3; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) verre(X + b + i * (p + b), Y + b + j * (q + b), p, q, j > 0 && i); rect(X, Y, w, 7, 'rgba(0,0,0,.35)'); };
  const fen = (cx, cy, granit, volet) => {
    const X = cx * S, Y = cy * S;
    x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip();
    if (volet) {
      // case = 2,25 m × 1,6 m
      const w = 108, h = 200, a = X + (S - w) / 2;
      rect(X, Y, S, S, '#d8d2c4');
      croisee(a, Y + 22, w, h);
      for (const q of [a - 62, a + w + 4]) { rect(q, Y + 20, 58, h + 4, 'rgba(20,20,20,.55)'); rect(q + 1, Y + 20, 56, h, volet); for (let k = 0; k < h - 16; k += 9) { rect(q + 7, Y + 28 + k, 43, 2.4, 'rgba(0,0,0,.28)'); rect(q + 7, Y + 31 + k, 43, 1.6, 'rgba(255,255,255,.16)'); } }
      rect(a - 8, Y + 222, w + 16, 14, '#aea696'); rect(a - 8, Y + 236, w + 16, 4, 'rgba(40,36,30,.55)');
    } else {
      const w = 178, h = 196, a = X + (S - w) / 2;
      if (granit) { pierre(X, Y, S, S); rect(X, Y, S, 26, '#b5ad9f'); rect(X, Y + 26, S, 2, 'rgba(70,64,56,.6)'); } else rect(X, Y, S, S, '#e6e1d6');
      croisee(a, Y + 28, w, h);
      rect(X, Y + 226, S, 18, '#b2aa9b'); rect(X, Y + 244, S, 5, 'rgba(40,36,30,.6)');
    }
    x.restore();
  };
  fen(0, 0, true); fen(1, 0, false); fen(2, 0, false, '#5b7f9d'); fen(3, 0, false, '#e4e2da'); fen(0, 1, false, '#5f7d63');
  const vitrine = (cx, k, nom, cy = 1) => { const X = cx * S, Y = cy * S; rect(X, Y, S, S, k); rect(X + 6, Y + 6, S - 12, 46, 'rgba(0,0,0,.16)'); x.fillStyle = '#f4efe2'; x.font = '600 27px Georgia, serif'; x.textAlign = 'center'; x.fillText(nom, X + S / 2, Y + 38); for (const [a, w] of [[12, 146], [170, 74]]) { rect(X + a - 2, Y + 60, w + 4, 178, 'rgba(0,0,0,.4)'); verre(X + a, Y + 62, w, a > 100 ? 174 : 146, true); } rect(X + 12, Y + 212, 146, 24, 'rgba(0,0,0,.14)'); for (let i = 0; i < 9; i++) rect(X + 18 + i * 15, Y + 172 - r() * 20, 11, 34, `hsla(${r() * 60 + 10},45%,55%,.55)`); };
  vitrine(1, '#6d2f2a', 'Boulangerie'); vitrine(2, '#2d4a4c', 'Librairie');
  [['#2b2f36', 'Café'], ['#c9bd9f', ''], ['#3f5a3c', 'Fleuriste'], ['#e3e0d8', ''], ['#25415f', 'Crêperie'], ['#77736b', ''], ['#5a3a4c', 'Coiffure'], ['#8a5a2c', 'Épicerie']].forEach(([k, n], i) => vitrine(i % 4, k, n, 2 + (i >> 2)));
  { const X = 3 * S, Y = S; rect(X, Y, S, S, '#cfc8ba'); rect(X + 18, Y + 12, S - 36, S - 12, 'rgba(20,18,16,.8)'); rect(X + 24, Y + 18, S - 48, S - 18, '#f2f2f2'); verre(X + 44, Y + 34, S - 88, 60, true); for (const [a, b] of [[108, 60], [176, 66]]) { rect(X + 44, Y + a, S - 88, b, 'rgba(0,0,0,.2)'); rect(X + 50, Y + a + 6, S - 100, b - 12, '#ececec'); } rect(X + 205, Y + 140, 8, 20, '#8d7a4a'); }
  return { map: texture(c, true, false), verre: texture(m, false, false) };
}
// un bouquet de feuilles, et un arbre entier vu de loin (transparents autour)
function feuilles(x, n, r, ou, t, k0 = 1) { for (let i = 0; i < n; i++) { const [X, Y, l] = ou(r), v = (0.5 + l * 0.6 + r() * 0.28) * k0, a = r() * TAU, h = r(); x.fillStyle = `rgb(${(74 + h * 34) * v | 0},${(104 + h * 22) * v | 0},${(44 + h * 10) * v | 0})`; x.beginPath(); x.ellipse(X, Y, t * (0.7 + r() * 0.6), t * 0.42, a, 0, TAU); x.fill(); } }
const fondVert = (c, x) => { // la couleur des feuilles passe sous la transparence : pas de liseré noir
  const w = c.width, h = c.height, d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] < 200) { const a = d.data[i + 3]; if (a < 8) { d.data[i] = 66; d.data[i + 1] = 88; d.data[i + 2] = 40; } } const t = new THREE.DataTexture(new Uint8Array(d.data.buffer), w, h, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.flipY = false; t.needsUpdate = true; return t; };
export function bouquet() { const c = toile(256), x = c.getContext('2d'), r = hasard(90); x.strokeStyle = '#4d4030'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = r() * TAU; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88); x.stroke(); } feuilles(x, 620, r, r => { const a = r() * TAU, d = Math.sqrt(r()) * 112 * (0.8 + 0.2 * Math.sin(a * 5)); return [128 + Math.cos(a) * d, 128 + Math.sin(a) * d, r()]; }, 8); return fondVert(c, x); }
export function silhouette() { const c = toile(256), x = c.getContext('2d'), r = hasard(91); x.fillStyle = '#4d4030'; x.fillRect(121, 170, 14, 86); const B = Array.from({ length: 13 }, () => { const a = r() * TAU, d = Math.sqrt(r()) * 62; return [128 + Math.cos(a) * d, 104 + Math.sin(a) * d * 0.95, 30 + r() * 20]; }); feuilles(x, 2600, r, r => { const b = B[Math.floor(r() * 13)], a = r() * TAU, d = Math.sqrt(r()) * b[2], X = b[0] + Math.cos(a) * d, Y = b[1] + Math.sin(a) * d; return [X, Y, Math.max(0, 0.95 - Y / 190)]; }, 5); return fondVert(c, x); }
