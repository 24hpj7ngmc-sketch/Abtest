// Le Direct : un modèle du jeu (kit K) en pièces pour l'onglet, sans Blender. Lancé par direct_guetteur.py dès que Claude enregistre le fichier.
//   node dessin/direct_modele.js <modele.js> <clé> [niveau]      → JSON : [{ nom, tris, ops: [{ b, v, i, c, m }] }]  (format : 12-direct2-chantier.js)
// Les pièces : `morceaux: [[nom, premier élément], …]` si la recette en donne (le jeu l'ignore), sinon ses parts, coupées en paquets.
const fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  [, , fichier, cle, niveau = '1'] = process.argv,
  G = path.join(__dirname, '../atelier/gfx'),
  lire = f => fs.readFileSync(f, 'utf8'),
  cx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
vm.runInContext(lire(G + '/kit.js') + '\nvar MODELS={};\n', cx);
for (const n of ['shared', 'cel-commun', 'cel-prat', 'cel-hall']) {
  const f = path.join(G, 'models', n + '.js');
  if (path.resolve(fichier) !== f) vm.runInContext(lire(f), cx, { filename: f });
}
vm.runInContext(lire(fichier), cx, { filename: fichier });
cx.CLE = cle;
cx.CTX = { lvl: +niveau };
const r = vm.runInContext('MODELS[CLE](CTX)', cx, { timeout: 20000 }),
  K = vm.runInContext('K', cx),
  b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'),
  sortie = [];
function couper(p) {
  const n = p.b.items.length;
  if (r.morceaux && p.name === 'body') return r.morceaux.map(([nom, a], i, L) => [nom, a, i + 1 < L.length ? L[i + 1][1] : n]);
  const k = Math.min(16, Math.ceil(n / 6)),
    nom = p.name === 'body' ? 'le corps' : p.name;
  return Array.from({ length: k }, (_, i) => [k > 1 ? nom + ' ' + (i + 1) : nom, Math.floor((i * n) / k), Math.floor(((i + 1) * n) / k)]);
}
for (const p of r.parts)
  for (const [nom, de, a] of couper(p)) {
    const q = K.make(7);
    q.items.push(...p.b.items.slice(de, a));
    if (!q.items.length) continue;
    const c = q.bake({}),
      T = [];
    for (const ch in c.ch) {
      const P = c.ch[ch].p,
        C = c.ch[ch].c;
      for (let t = 0; t < P.length; t += 9) T.push([P, C, t]);
    }
    const ops = [];
    for (let d = 0; d < T.length; d += 20000) {
      const L = T.slice(d, d + 20000),
        mn = [1e9, 1e9, 1e9],
        mx = [-1e9, -1e9, -1e9];
      for (const [P, , t] of L)
        for (let j = 0; j < 9; j++) {
          mn[j % 3] = Math.min(mn[j % 3], P[t + j]);
          mx[j % 3] = Math.max(mx[j % 3], P[t + j]);
        }
      const D = mx.map((v, i) => Math.max(v - mn[i], 1e-6)),
        som = new Map(),
        V = [],
        I = [],
        pal = new Map(),
        cou = [],
        M = [];
      for (const [P, C, t] of L) {
        for (let j = 0; j < 9; j += 3) {
          const s = [0, 1, 2].map(e => Math.round(((P[t + j + e] - mn[e]) / D[e]) * 65535)),
            k = s.join();
          if (!som.has(k)) {
            som.set(k, som.size);
            V.push(...s);
          }
          I.push(som.get(k));
        }
        const h = [0, 1, 2].map(j => Math.round(((C[t + j] + C[t + 3 + j] + C[t + 6 + j]) / 3) * 32) / 32),
          k = h.join();
        if (!pal.has(k) && cou.length < 250) {
          pal.set(k, cou.length);
          cou.push(h.map(x => +x.toFixed(3)));
        }
        let m = pal.get(k);
        if (m === undefined) {
          let e = 9;
          cou.forEach((x, i) => {
            const y = Math.hypot(x[0] - h[0], x[1] - h[1], x[2] - h[2]);
            if (y < e) (e = y), (m = i);
          });
        }
        M.push(m);
      }
      const o = { b: [...mn, ...D].map(x => +x.toFixed(4)), v: b64(new Uint16Array(V)), i: b64(som.size > 65535 ? new Uint32Array(I) : new Uint16Array(I)), c: cou };
      if (som.size > 65535) o.g = 1;
      if (cou.length > 1) o.m = b64(new Uint8Array(M));
      ops.push(o);
    }
    sortie.push({ nom, tris: T.length, ops });
  }
process.stdout.write(JSON.stringify(sortie));
