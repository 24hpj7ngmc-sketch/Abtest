// Le Direct : un modèle du jeu (kit K) en pièces pour l'onglet, sans Blender. Lancé par direct_guetteur.py dès que Claude enregistre le fichier.
//   node dessin/direct_modele.js <modele.js> <clé> [niveau]      → JSON : [{ nom, tris, ops: [{ b, v, i, c, m }] }]  (format : 12-direct2-chantier.js)
// Un modèle animé : chaque pièce dit sa part (pt), et partent en plus la table des parts (parent, pivot, anim du kit) et les scènes de la recette,
// `scenes: [{ nom, duree, pose(t) }]`, pose(t) rendant { part: { r: rotation, p: décalage, s: échelle, a: force des anim du kit } } : 12 poses par seconde.
// Les pièces : `morceaux: [[nom, premier élément], …]` si la recette en donne (le jeu l'ignore), sinon ses parts, coupées en paquets.
const fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  [, , fichier, cle, niveau = '1'] = process.argv,
  G = path.join(__dirname, '../atelier/gfx'),
  lire = f => fs.readFileSync(f, 'utf8'),
  cx = vm.createContext({ atob, btoa, TextDecoder, TextEncoder, console: { log() {}, warn() {}, error() {} } });
vm.runInContext(lire(G + '/kit.js') + '\nvar MODELS={};\n', cx);
for (const n of ['shared', 'cel-commun', 'cel-prat', 'cel-hall']) {
  const f = path.join(G, 'models', n + '.js');
  if (path.resolve(fichier) !== f) vm.runInContext(lire(f), cx, { filename: f });
}
vm.runInContext(lire(fichier), cx, { filename: fichier });
cx.CLE = cle;
cx.CTX = { lvl: +niveau };
const faire = () => vm.runInContext('MODELS[CLE](CTX)', cx, { timeout: 20000 });
let r;
try {
  r = faire();
} catch (e) {
  // il s'appuie sur d'autres modèles, ou veut un élément : on lit aussi tous ceux de son jeu (ceux qui en attendent un autre repassent)
  const jeu = (/(?:jeux|modeles)[\\/](dt|ile)[\\/]/.exec(path.resolve(fichier)) || [])[1];
  for (const D of new Set([
    path.join(G, 'models'),
    jeu ? path.join(__dirname, '../jeux', jeu, 'gfx/models') : '',
    path.dirname(path.resolve(fichier))
  ])) {
    if (!D || !fs.existsSync(D)) continue;
    let F = fs.readdirSync(D).filter(f => f.endsWith('.js') && path.resolve(fichier) !== path.join(D, f));
    for (let n = 1e9; F.length && F.length < n;) {
      n = F.length;
      F = F.filter(f => {
        try {
          vm.runInContext(lire(path.join(D, f)), cx, { filename: f });
        } catch (_) {
          return true;
        }
      });
    }
  }
  vm.runInContext(lire(fichier), cx, { filename: fichier });
  cx.CTX = { lvl: +niveau, el: 'feu', P: vm.runInContext('K.EL.feu', cx) };
  r = faire();
}
// un objet d'un seul tenant : la recette est son constructeur
if (r.items) r = { parts: [{ name: 'body', b: r }] };
const K = vm.runInContext('K', cx),
  b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'),
  sortie = [];
function couper(p) {
  const n = p.b.items.length;
  if (r.morceaux && p.name === 'body')
    return r.morceaux.map(([nom, a], i, L) => [nom, a, i + 1 < L.length ? L[i + 1][1] : n]);
  const k = Math.min(16, Math.ceil(n / 6)),
    nom = p.name === 'body' ? 'le corps' : p.name;
  return Array.from({ length: k }, (_, i) => [
    k > 1 ? nom + ' ' + (i + 1) : nom,
    Math.floor((i * n) / k),
    Math.floor(((i + 1) * n) / k)
  ]);
}
const L = r.parts.filter(p => p.name !== 'body' || p.anim || r.scenes);
if (r.scenes || r.parts.some(p => (p.anim || []).length))
  sortie.push({
    nom: 'les parts',
    muet: 1,
    tris: 0,
    ops: [{ o: 'parts', L: L.map(p => [p.name, p.parent || null, p.pivot || [0, 0, 0], p.anim || []]) }]
  });
for (const p of r.parts)
  for (const [nom, de, a] of couper(p)) {
    const q = K.make(7);
    q.items.push(...p.b.items.slice(de, a));
    if (!q.items.length) continue;
    const c = q.bake({}),
      ops = [];
    let tris = 0;
    // une peau à images (canal « p:nom ») part à part, avec sa place dans l'image ; le reste ensemble
    const canaux = Object.keys(c.ch),
      lots = [canaux.filter(k => k[1] !== ':'), ...canaux.filter(k => k[1] === ':').map(k => [k])];
    for (const lot of lots) {
      const T = [],
        tx = lot[0] && lot[0][1] === ':' ? lot[0].slice(2) : '';
      for (const ch of lot) {
        const P = c.ch[ch].p,
          C = c.ch[ch].c;
        for (let t = 0; t < P.length; t += 9) T.push([P, C, t, c.ch[ch].u]);
      }
      tris += T.length;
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
          UV = [],
          pal = new Map(),
          cou = [],
          M = [];
        for (const [P, C, t, U] of L) {
          for (let j = 0; j < 9; j += 3) {
            const w = tx ? [0, 1].map(e => Math.round(Math.max(0, Math.min(1, U[((t + j) / 3) * 2 + e])) * 65535)) : [];
            const s = [0, 1, 2].map(e => Math.round(((P[t + j + e] - mn[e]) / D[e]) * 65535)),
              k = s.concat(w).join();
            if (!som.has(k)) {
              som.set(k, som.size);
              V.push(...s);
              UV.push(...w);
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
              if (y < e) ((e = y), (m = i));
            });
          }
          M.push(m);
        }
        const o = {
          ...(p.name === 'body' ? {} : { pt: p.name }),
          b: [...mn, ...D].map(x => +x.toFixed(4)),
          v: b64(new Uint16Array(V)),
          i: b64(som.size > 65535 ? new Uint32Array(I) : new Uint16Array(I)),
          c: cou
        };
        if (som.size > 65535) o.g = 1;
        if (cou.length > 1) o.m = b64(new Uint8Array(M));
        if (tx) Object.assign(o, { l: 1, tx, u: b64(new Uint16Array(UV)) });
        ops.push(o);
      }
    }
    sortie.push({ nom, tris, ops });
  }
// les images des peaux (K.peau), avant les pièces
for (const nom in K.PEAUX || {})
  sortie.unshift({ nom: 'la peau ' + nom, muet: 1, tris: 0, ops: [{ o: 'tex', nom, ...K.PEAUX[nom] }] });
// une scène : pour chaque part, ses 10 valeurs (rotation, décalage, échelle, force), un nombre si elle ne bouge pas, sinon n nombres
const REPOS = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1];
for (const sc of r.scenes || []) {
  const n = Math.max(2, Math.min(360, Math.round(sc.duree * 12))),
    P = {};
  for (let i = 0; i < n; i++) {
    const q = sc.pose((i * sc.duree) / n) || {};
    for (const nom in q) {
      // une part des grands niveaux, absente de celui-ci
      if (!r.parts.some(p => p.name === nom)) continue;
      const x = q[nom],
        v = [...(x.r || [0, 0, 0]), ...(x.p || [0, 0, 0]), ...(x.s || [1, 1, 1]), x.a === undefined ? 1 : x.a];
      if (v.length !== 10 || !v.every(Number.isFinite))
        throw new Error('Error : scène « ' + sc.nom + ' », pose fausse : ' + nom);
      P[nom] = P[nom] || REPOS.map(z => new Array(n).fill(z));
      v.forEach((z, c) => (P[nom][c][i] = Math.round(z * 1000) / 1000));
    }
  }
  for (const nom in P) P[nom] = P[nom].map(c => (c.every(z => z === c[0]) ? c[0] : c));
  sortie.push({
    nom: 'le mouvement « ' + sc.nom + ' »',
    tris: 0,
    ops: [{ o: 'scene', nom: String(sc.nom), d: sc.duree, n, P, ...(sc.cadre ? { cadre: sc.cadre } : {}) }]
  });
}
process.stdout.write(JSON.stringify(sortie));
