// Hennebont vivante : la page qu'on regarde (3D, jour et nuit, tout ce qui bouge). Fabriquée par fabriquer.sh en un seul fichier HTML.
import * as THREE from 'three';
import * as MA from './matieres.js';
import * as B from './beaux.js';
import { image as faireImage } from './image.js';
import { hote as faireHote } from './hote.js'; // la ville dans l'appli de livraison
// la brume : au loin, et dans les creux de la vallée (d'autant plus que fogNear est petit : 260 = pas de brume, 60 = matin)
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth, vFogH;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z; vFogH = cameraPosition.y + dot(viewMatrix[1].xyz, mvPosition.xyz);\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth, vFogH; uniform float fogNear, fogFar;\n#endif';
THREE.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n { float loinB = smoothstep(260., fogFar, vFogDepth), creux = clamp((260. - fogNear) / 200., 0., 1.) * exp(-max(vFogH - 1., 0.) / 9.) * smoothstep(60., 900., vFogDepth); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, clamp(loinB + creux * .75, 0., 1.)); }\n#endif';
const $ = s => document.querySelector(s), TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lisse = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const Q = new URLSearchParams(location.search), essai = Q.has('essai');
let R;
try { R = new THREE.WebGLRenderer({ canvas: $('#vue'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: essai }); }
catch (e) { $('#charge').textContent = 'La 3D ne démarre pas sur cet appareil.'; throw e; }
R.outputColorSpace = THREE.SRGBColorSpace;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFShadowMap;
R.shadowMap.autoUpdate = false;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 1, 9000);
S.fog = new THREE.Fog(0xcfe4ee, 260, 4200);
const nuit = { value: 0 }, allume = { value: 0 }, temps = { value: 0 };

// ---------------------------------------------------------------- la ville : le modèle du Direct, habillé de vraies matières
MA.reglerFinesse(Math.min(8, R.capabilities.getMaxAnisotropy()));
const recette = MODELS['ville.hennebont'](), O = MODELS['ville.hennebont'].outils, V = VIE(null, O, {}), PL = V.plan;
const lin = new THREE.Color(), GB = { value: MA.grandBruit() }, OMBRE = { value: null }, TOITS = { n: 1024, h: null };
{ // l'ombre douce au pied des maisons : le plan des bâtiments, flouté
  const n = 1024, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), lx = PL.x1 - PL.x0, lz = PL.z1 - PL.z0;
  c.width = c.height = n;
  x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.fillStyle = '#fff';
  for (const q of [...PL.bat.map(b => { const L = []; for (let i = 0; i < b[3].length; i += 3) L.push([b[3][i], b[3][i + 1]]); L.h = b[2] / 10 + 3; return L; }), ...PL.ramp.map(r => r[0])]) { x.fillStyle = `rgb(${clamp(Math.round((q.h || 0) * 2), 0, 255)},255,0)`; x.beginPath(); for (const [X, Z] of q) x.lineTo(((X / 10 - PL.x0) / lx) * n, ((Z / 10 - PL.z0) / lz) * n); x.fill(); }
  const d = x.getImageData(0, 0, n, n).data;
  let A = new Float32Array(n * n), B = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) A[i] = d[i * 4 + 1] / 255;
  for (const r of [2, 3]) for (const [sx, sy] of [[1, n], [n, 1]]) { for (let l = 0; l < n; l++) { let t = 0; const o = l * sy; for (let i = -r; i < n; i++) { if (i + r < n) t += A[o + (i + r) * sx]; if (i - r - 1 >= 0) t -= A[o + (i - r - 1) * sx]; if (i >= 0) B[o + i * sx] = t / (2 * r + 1); } } [A, B] = [B, A]; }
  TOITS.h = Uint8Array.from({ length: n * n }, (_, i) => (d[i * 4 + 1] > 128 ? d[i * 4] : 0));
  // les rues, floutées aussi : ce qui en est loin, au milieu des maisons, devient jardin
  x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round';
  for (const [, , larg, , q] of PL.ar) { x.lineWidth = ((larg / 10 + 5) / lx) * n; x.beginPath(); for (let i = 0; i < q.length; i += 2) x.lineTo(((q[i] / 10 - PL.x0) / lx) * n, ((q[i + 1] / 10 - PL.z0) / lz) * n); x.stroke(); }
  const dr = x.getImageData(0, 0, n, n).data, u = new Uint8Array(n * n * 2);
  for (let i = 0; i < n * n; i++) { u[i * 2] = Math.min(255, A[i] * 255); u[i * 2 + 1] = dr[i * 4]; }
  TOITS.pris = u;
  const t = new THREE.DataTexture(u, n, n, THREE.RGFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; OMBRE.value = t;
}
const cadreZone = new THREE.Vector4(PL.x0, PL.z0, 1 / (PL.x1 - PL.x0), 1 / (PL.z1 - PL.z0));
const nuages = { value: 1 }, NUAGE = 'uniform sampler2D gb; uniform float temps, nuages; float nuage(vec2 p){ vec2 q = p / 1500. + vec2(temps * .0035, temps * .0012); float n = texture2D(gb, q).r * .7 + texture2D(gb, q * 2.9 + .4).g * .3; return 1. - nuages * .55 * smoothstep(.5, .62, n); }\n';
// une matière : sa toile, une grande salissure par-dessus, l'ombre au pied des murs (sol) ou en bas de façade (mur)
function habit(nom, o = {}) {
  const T = o.toile === undefined ? MA.MATIERES[nom]() : o.toile || {}, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rug || 0.92, metalness: 0, ...T });
  if (T.normalMap) m.normalScale.set(o.relief || 1, o.relief || 1);
  m.customProgramCacheKey = () => nom + JSON.stringify([o.sol, o.cour, o.vert, o.taches]); // sinon three réutilise le programme d'une autre matière (l'herbe des cours ne se voyait pas)
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { gb: GB, omb: OMBRE, cz: { value: cadreZone }, temps, nuages });
    s.vertexShader = 'attribute float aH; varying vec3 vMonde; varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMonde = position; vH = aH;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.sol ? ' if (objectNormal.y > .5) objectNormal = normalize(objectNormal * vec3(2.4, 1., 2.4));' : ''));
    if (o.cour) s.uniforms.herbe = { value: MA.MATIERES.herbe().map };
    s.fragmentShader = NUAGE + 'uniform sampler2D omb, herbe; uniform vec4 cz; varying vec3 vMonde; varying float vH;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= ' + (T.map ? '1.55' : '1.0') + ';' + (o.sol && T.map ? ' diffuseColor.rgb *= mix(vec3(1.), texture2D(map, vMapUv.yx * .29 + .37).rgb / .62, .55);' : '') + ' { vec4 g = texture2D(gb, ' + (o.sol ? 'vMonde.xz / 210.' : 'vec2(vMonde.x + vMonde.z, vMonde.y * 1.6) / 34.') + '); float k = ' + (o.sol ? '(g.r - .5) * ' + (o.taches || '.7') : '(g.r - .5) * .26 + (g.g - .5) * .12') + '; diffuseColor.rgb *= 1. + k; ' + (o.cour ? '{ vec2 o2 = texture2D(omb, (vMonde.xz - cz.xy) * cz.zw).rg; vec4 v = texture2D(gb, vMonde.xz / 95.); float jar = smoothstep(.5, .25, o2.g) * smoothstep(.36, .44, v.r); vec3 h = texture2D(herbe, vMonde.xz / 5.5).rgb * vec3(.235, .3, .085) * 1.5 * (.7 + v.g * .7); vec3 gra = diffuseColor.rgb * vec3(.92, .84, .7); diffuseColor.rgb = mix(mix(diffuseColor.rgb, gra, smoothstep(.5, .25, o2.g)), h, jar); }' : '') + (o.vert ? 'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.35, 1.08, .55), clamp((g.g - .46) * 2.6, 0., .75));' : '') + (o.sol ? 'float a = texture2D(omb, (vMonde.xz - cz.xy) * cz.zw).r; diffuseColor.rgb *= 1. - .62 * smoothstep(.02, .75, a);' : 'diffuseColor.rgb *= mix(.7, 1., smoothstep(-.4, 2.6, vH)); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.72, .8, .66), diffuseColor.rgb, smoothstep(-.2, 1.1 + g.g * 1.3, vH));') + ' }').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= nuage(vMonde.xz);');
  };
  return m;
}
const HAB = {
  s_route: [habit('bitume', { sol: 1, rug: 0.88, taches: '.55' }), 7], s_trottoir: [habit('dalles', { sol: 1, rug: 0.9 }), 5], s_cour: [habit('dalles', { sol: 1, rug: 0.92, cour: 1 }), 5], s_paves: [habit('paves', { sol: 1, rug: 0.86, taches: '.6' }), 2.6], s_herbe: [habit('herbe', { sol: 1, vert: 1, rug: 1 }), 5.5], s_gravier: [habit('gravier', { sol: 1, rug: 1 }), 4],
  enduit: [habit('enduit', { rug: 0.95, relief: 0.5 }), 5.5], granit: [habit('granit', { rug: 0.93 }), 3.6], ardoise: [habit('ardoise', { rug: 0.58, relief: 0.9 }), 3.6], m: [habit('', { toile: null, rug: 0.8 }), 1]
};
const SOLS = { [0x5b5f66]: ['s_route', 0x6c6b68], [0xd9c39a]: ['s_paves', 0xb3a78f], [0xcdb68c]: ['s_gravier', 0xb09e7e], [0xb9b6ae]: ['s_trottoir', 0xa3a099], [0x857a6e]: ['s_gravier', 0x7d746a], [0x7b7f86]: ['s_route', 0x7d7d7c], [0x4f8a45]: ['s_herbe', 0x4c5a30], [0x86bd58]: ['s_herbe', 0x6c8440], [0xb5b3a4]: ['s_gravier', 0xa8a494], [0xc4bba6]: ['s_cour', 0xb3ada0], [0x93b86a]: ['s_herbe', 0x718446], [0x8a6a4a]: ['m', 0x5a4632] };
const ARDS = [0x4a5260, 0x545c6a, 0x414955, 0x5b6270], ENDS = [0xf2ece0, 0xeae0cc, 0xe6e3dc, 0xf6f1e6, 0xddd0b8, 0xe9d9c4, 0xd8d6cf], PORTES = [0x4f6f8f, 0x7a3b34, 0x4d6b52, 0xe8e4da];
const paquets = new Map(), TUILE = 170;
{
  const it = recette.parts[0].b.items, M = recette.morceaux, W = {};
  it.forEach((x, i) => {
    let q = 0; while (q + 1 < M.length && M[q + 1][1] <= i) q++;
    const nom = M[q][0], c = x.o.c, k = x.o.ch;
    if (nom === 'les arbres' || nom === 'le Blavet' && k !== 'eau' && false) return;
    let ch, co2 = c;
    if (nom === 'le sol et les rues') [ch, co2] = SOLS[c] || ['m', c];
    else if (k === 'eau' || k === 'lum') ch = k;
    else if (k === 'fen') ch = nom === 'la basilique' ? 'vitrail' : 'fen';
    else if (ARDS.includes(c)) ch = 'ardoise', co2 = [0x59606a, 0x636a73, 0x50565f, 0x6a6f77][ARDS.indexOf(c)];
    else if (c === 0x9a9a98 || c === 0x83868a) ch = 's_gravier', co2 = 0x8d8b86;
    else if (ENDS.includes(c)) ch = 'enduit', co2 = [0xefebe2, 0xe8dfcb, 0xe6e4de, 0xf3f0e8, 0xe0d5bf, 0xe6d6c1, 0xdcdad4][ENDS.indexOf(c)];
    else if (PORTES.includes(c) && nom !== 'les remparts') ch = 'porte';
    else { lin.set(c); ch = lin.r + lin.g + lin.b > 0.75 && x.shape.v.length > 60 || nom === 'le Blavet' ? 'granit' : 'm'; if (ch === 'granit') co2 = [0xb9b2a5, 0xafa89b, 0xc0b9ac][c % 3]; }
    if (nom === 'le viaduc et les ponts' && (c === 0x857a6e || c === 0x5b5f66)) [ch, co2] = SOLS[c];
    x.o = { ...x.o, c: co2, jit: ch[0] === 's' && ch[1] === '_' ? 0 : ch === 'ardoise' ? 0.06 : 0.05, ch };
    (W[ch] = W[ch] || K.make(4)).items.push(x);
  });
  for (const ch in W) paquets.set(ch, W[ch].bake({}).ch[ch]);
  // où sont les cours et jardins (pour y planter)
  const n = 1024, k = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), q = paquets.get('s_cour').p; k.canvas.width = k.canvas.height = n; k.fillStyle = '#fff';
  const X = v => ((v - PL.x0) / (PL.x1 - PL.x0)) * n, Z = v => ((v - PL.z0) / (PL.z1 - PL.z0)) * n;
  for (let i = 0; i < q.length; i += 9) { k.beginPath(); k.moveTo(X(q[i]), Z(q[i + 2])); k.lineTo(X(q[i + 3]), Z(q[i + 5])); k.lineTo(X(q[i + 6]), Z(q[i + 8])); k.fill(); }
  const dc = k.getImageData(0, 0, n, n).data; TOITS.cour = (x, z) => { const i = Math.floor(Z(z)) * n + Math.floor(X(x)); return dc[i * 4] > 128 && !TOITS.pris[i * 2 + 1] && TOITS.pris[i * 2] < 20; };
}
// les triangles d'une matière, rangés par carrés de ville (le téléphone ne dessine que ce qu'il voit), avec leurs mesures de toile
function poserMatiere(c, mat, ech, o = {}) {
  const G = new Map(), p = c.p, n = c.n, C = c.c, N = p.length / 9;
  for (let t = 0; t < N; t++) { const i = t * 9, k = Math.floor((p[i] + p[i + 3] + p[i + 6]) / 3 / TUILE) * 100 + Math.floor((p[i + 2] + p[i + 5] + p[i + 8]) / 3 / TUILE); let L = G.get(k); if (!L) G.set(k, (L = [])); L.push(t); }
  for (const L of G.values()) {
    const P = new Float32Array(L.length * 9), No = new Float32Array(L.length * 9), Co = new Float32Array(L.length * 9), U = new Float32Array(L.length * 6), H = new Float32Array(L.length * 3);
    L.forEach((t, q) => {
      const i = t * 9, nx = n[i], ny = n[i + 1], nz = n[i + 2], plat = Math.abs(ny) > 0.93, l = Math.hypot(nx, nz) || 1, tx = nz / l, tz = -nx / l;
      for (let j = 0; j < 3; j++) {
        const a = i + j * 3, b = q * 9 + j * 3, x = p[a], y = p[a + 1], z = p[a + 2];
        P[b] = x; P[b + 1] = y; P[b + 2] = z; No[b] = nx; No[b + 1] = ny; No[b + 2] = nz;
        lin.setRGB(C[a], C[a + 1], C[a + 2], THREE.SRGBColorSpace); Co[b] = lin.r; Co[b + 1] = lin.g; Co[b + 2] = lin.b;
        U[q * 6 + j * 2] = (plat ? x : x * tx + z * tz) / ech; U[q * 6 + j * 2 + 1] = (plat ? -z : ny * -(nx * x + nz * z) / l + y * l) / ech;
        H[q * 3 + j] = o.h ? y - V.sol(x, z) : 9;
      }
    });
    const g = new THREE.BufferGeometry(), a = (k, v, s) => g.setAttribute(k, new THREE.BufferAttribute(v, s));
    a('position', P, 3); a('normal', No, 3); a('color', Co, 3); a('uv', U, 2); a('aH', H, 1);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = o.ombre !== false; m.receiveShadow = true;
    S.add(m);
  }
}
for (const [ch, c] of paquets) if (HAB[ch]) poserMatiere(c, HAB[ch][0], HAB[ch][1], { h: ch === 'enduit' || ch === 'granit', ombre: ch.slice(0, 2) !== 's_' });
// ---- les gouttières et rives de toit, les bordures, les bandes blanches
const bouts = () => ({ p: [], n: [], c: [] });
const quad = (D, A, B, C, E, col) => { const u = [0, 1, 2].map(i => B[i] - A[i]), v = [0, 1, 2].map(i => C[i] - A[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; for (const P of [A, B, C, A, C, E]) { D.p.push(...P); D.n.push(n[0] / l, n[1] / l, n[2] / l); D.c.push(...col); } };
{
  const D = bouts(), zinc = [0.5, 0.52, 0.54], bois = [0.36, 0.38, 0.41];
  for (const [k, , y1, L] of PL.bat) {
    if ((k & 3) !== 1) continue;
    const N = L.length / 3, P = i => [L[i * 3] / 10, L[i * 3 + 2] / 10, L[i * 3 + 1] / 10];
    for (let i = 0; i < N; i++) {
      const A = P(i), B = P((i + 1) % N), l = Math.hypot(B[0] - A[0], B[2] - A[2]);
      if (l < 1.2) continue;
      const nx = (B[2] - A[2]) / l, nz = -(B[0] - A[0]) / l, bas = Math.abs(A[1] - y1 / 10) < 0.35 && Math.abs(B[1] - y1 / 10) < 0.35, e = bas ? 0.3 : 0.12, h = bas ? 0.16 : 0.13, dy = bas ? 0.02 : 0.05, col = bas ? zinc : bois, q = (X, d, y) => [X[0] + nx * d, X[1] + y, X[2] + nz * d];
      quad(D, q(B, e, -h), q(A, e, -h), q(A, e, dy), q(B, e, dy), col); quad(D, q(B, 0, -h), q(A, 0, -h), q(A, e, -h), q(B, e, -h), col); quad(D, q(B, e, dy), q(A, e, dy), q(A, -0.05, dy + 0.06), q(B, -0.05, dy + 0.06), col);
    }
  }
  poserMatiere({ p: D.p, n: D.n, c: D.c }, HAB.m[0], 1, {});
}
const peinture = habit('', { toile: null, sol: 1, rug: 0.8 });
peinture.polygonOffset = true; peinture.polygonOffsetFactor = -2; peinture.polygonOffsetUnits = -2;
{
  const D = bouts(), blanc = [0.84, 0.84, 0.82], pierre = [0.66, 0.65, 0.62], y = (x, z, e) => V.haut(x, z) + e, dalle = (x, z, ux, uz, l, w, c, e = 0.05) => { const P = (a, b) => { const X = x + ux * a - uz * b, Z = z + uz * a + ux * b; return [X, y(X, Z, e), Z]; }; quad(D, P(-l / 2, w / 2), P(l / 2, w / 2), P(l / 2, -w / 2), P(-l / 2, -w / 2), c); }, pres = [];
  for (const [, , larg, f, q] of PL.ar) {
    if (!(f & 4)) continue;
    let d = 0; const L = []; for (let i = 0; i + 3 < q.length; i += 2) L.push(Math.hypot(q[i + 2] - q[i], q[i + 3] - q[i + 1]) / 10); const tot = L.reduce((a, b) => a + b, 0), w = larg / 20;
    for (let i = 0; i < L.length; i++) {
      const x = q[i * 2] / 10, z = q[i * 2 + 1] / 10, l = L[i] || 1, ux = (q[i * 2 + 2] / 10 - x) / l, uz = (q[i * 2 + 3] / 10 - z) / l;
      pres.push([x, z, ux, uz, l, w]);
      for (let s = 0; s < l; s += 2) { const m = Math.min(2, l - s), t = s + m / 2, g = d + t; if (g < w + 3.4 || g > tot - w - 3.4) continue; if (f & 8 && !(f & 2) && Math.floor(g / 2) % 3 === 0) dalle(x + ux * t, z + uz * t, ux, uz, m, 0.13, blanc); for (const c of [w - 0.04, 0.04 - w]) dalle(x + ux * t - uz * c, z + uz * t + ux * c, ux, uz, m + 0.03, 0.2, pierre, 0.09); }
      d += L[i];
    }
  }
  for (const [X, Z] of PL.passages) { // les passages piétons, en travers de la rue la plus proche
    const x = X / 10, z = Z / 10; let m = null, md = 3;
    for (const s of pres) { const t = clamp((x - s[0]) * s[2] + (z - s[1]) * s[3], 0, s[4]), e = Math.hypot(x - s[0] - s[2] * t, z - s[1] - s[3] * t); if (e < md) (md = e), (m = [s[0] + s[2] * t, s[1] + s[3] * t, s[2], s[3], s[5]]); }
    if (m) for (let c = -m[4] + 0.5; c <= m[4] - 0.4; c += 0.95) dalle(m[0] - m[3] * c, m[1] + m[2] * c, m[2], m[3], 2.6, 0.5, blanc);
  }
  for (const [X, Z, a] of PL.gar) { const s = Math.sin(a / 100), k = Math.cos(a / 100); for (const c of [1.35, -1.35]) dalle(X / 10 + k * c, Z / 10 - s * c, s, k, 4.8, 0.1, blanc); }
  poserMatiere({ p: D.p, n: D.n, c: D.c }, peinture, 1, { ombre: false });
}
// ---- les fenêtres, volets, vitrines, portes : de vraies ouvertures, qui s'allument le soir
const OUV = MA.ouvertures();
const fenetre = new THREE.MeshStandardMaterial({ map: OUV.map, vertexColors: true, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
fenetre.onBeforeCompile = s => {
  Object.assign(s.uniforms, { allume, verre: { value: OUV.verre } });
  s.vertexShader = 'attribute float aR; varying float vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vR = aR;');
  s.fragmentShader = 'uniform float allume; uniform sampler2D verre; varying float vR; float vitre;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n vitre = texture2D(verre, vMapUv).r;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .05, vitre);').replace('#include <emissivemap_fragment>', 'float on = step(vR, allume) * vitre; totalEmissiveRadiance += on * mix(vec3(1.0,.4,.1), vec3(1.0,.66,.32), fract(vR * 37.0)) * (.55 + .9 * fract(vR * 91.0)) * (.55 + .8 * texture2D(map, vMapUv).g);');
};
{
  const r = K.rng(12), P = [], N = [], C = [], U = [], RR = [], q = (c, i) => [c.p[i], c.p[i + 1], c.p[i + 2]];
  const poser = (c, i, cas, ex, ey, dy, col) => {
    const a = q(c, i), b = q(c, i + 3), t = q(c, i + 6), w = Math.hypot(a[0] - b[0], a[2] - b[2]), h = t[1] - b[1], ux = (a[0] - b[0]) / w, uz = (a[2] - b[2]) / w, cx = (a[0] + b[0]) / 2, cz = (a[2] + b[2]) / 2, W = (ex || w) / 2, y0 = b[1] - dy, y1 = y0 + (ey || h), n = [c.n[i], c.n[i + 1], c.n[i + 2]], cu = cas % 4, cv = 3 - (cas >> 2), rr = r() * 0.98 + 0.02, e = 0.004;
    for (const [s, v] of [[1, 0], [-1, 0], [-1, 1], [1, 0], [-1, 1], [1, 1]]) { P.push(cx + ux * W * s, v ? y1 : y0, cz + uz * W * s); N.push(...n); C.push(...col); U.push((cu + (s > 0 ? e : 1 - e)) / 4, (cv + (v ? 1 - e : e)) / 4); RR.push(rr); }
  };
  const F = paquets.get('fen'), B1 = [1, 1, 1];
  for (let i = 0; i < F.p.length; i += 18) { const h = F.p[i + 7] - F.p[i + 1], w = Math.hypot(F.p[i] - F.p[i + 3], F.p[i + 2] - F.p[i + 5]), x = r(); if (h > 1.5) poser(F, i, [5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 9, 11, 13][Math.floor(x * 13)], Math.max(w, 1.9), 2.5, 0.45, B1); else if (x < 0.34) poser(F, i, 0, 1.36, 1.62, 0.18, B1); else if (x < 0.6) poser(F, i, 1, 1.36, 1.62, 0.18, B1); else poser(F, i, x < 0.74 ? 2 : x < 0.92 ? 3 : 4, 2.2, 1.6, 0.17, B1); }
  const D = paquets.get('porte');
  if (D) for (let i = 0; i < D.p.length; i += 18) { lin.setRGB(D.c[i], D.c[i + 1], D.c[i + 2], THREE.SRGBColorSpace); poser(D, i, 7, 1.35, 2.35, 0.05, [lin.r * 1.1, lin.g * 1.1, lin.b * 1.1]); }
  const g = new THREE.BufferGeometry(), a = (k, v, s) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(v), s));
  a('position', P, 3); a('normal', N, 3); a('color', C, 3); a('uv', U, 2); a('aR', RR, 1);
  const m = new THREE.Mesh(g, fenetre); m.receiveShadow = true; S.add(m);
}
const geoSimple = c => { const g = new THREE.BufferGeometry(), C = new Float32Array(c.c); for (let i = 0; i < C.length; i += 3) { lin.setRGB(C[i], C[i + 1], C[i + 2], THREE.SRGBColorSpace); C[i] = lin.r; C[i + 1] = lin.g; C[i + 2] = lin.b; } g.setAttribute('position', new THREE.BufferAttribute(c.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(c.n, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g; };
const vitrail = new THREE.MeshStandardMaterial({ color: 0x1b2230, roughness: 0.12, emissive: 0xc06a30, emissiveIntensity: 0 });
S.add(new THREE.Mesh(geoSimple(paquets.get('vitrail')), vitrail));
const horloge = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: 0xffd9a0, emissiveIntensity: 0 });
S.add(new THREE.Mesh(geoSimple(paquets.get('lum')), horloge));
// ---- l'eau : sombre, lisse, elle reflète le ciel ; deux trains de vagues qui se croisent
const eau = new THREE.MeshStandardMaterial({ color: 0x1d2a27, roughness: 0.09, metalness: 0, normalMap: MA.vagues(), envMapIntensity: 1.35 });
eau.normalScale.set(0.32, 0.32);
eau.onBeforeCompile = s => { s.uniforms.temps = temps; s.fragmentShader = 'uniform float temps;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', 'vec3 mapN = texture2D(normalMap, vNormalMapUv + vec2(temps * .008, temps * .013)).xyz + texture2D(normalMap, vNormalMapUv.yx * 2.7 + vec2(-temps * .017, temps * .011)).xyz * .7 + texture2D(normalMap, vNormalMapUv * .23 + vec2(temps * .003, -temps * .002)).xyz * .8; mapN = mapN / 2.5 * 2. - 1.; mapN.xy *= normalScale; normal = normalize(tbn * mapN);'); };
const nappeEau = (p, y) => { const n = p.length / 3, U = new Float32Array(n * 2), N = new Float32Array(p.length); for (let i = 0; i < n; i++) { p[i * 3 + 1] = y; U[i * 2] = p[i * 3] / 19; U[i * 2 + 1] = p[i * 3 + 2] / 19; N[i * 3 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); const m = new THREE.Mesh(g, eau); m.receiveShadow = true; S.add(m); };
nappeEau(paquets.get('eau').p, O.EAU);
paquets.clear();

// ---------------------------------------------------------------- le paysage : le vrai relief autour, une vue d'en haut peinte, 5 800 maisons
{
  const { R: RL, xs, zs, H, bat } = LOIN, nx = xs.length, nz = zs.length, P = new Float32Array(nx * nz * 3), U = new Float32Array(nx * nz * 2), I = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; P[k * 3] = xs[i]; P[k * 3 + 1] = H[k] / 10; P[k * 3 + 2] = zs[j]; U[k * 2] = (xs[i] + RL) / (2 * RL); U[k * 2 + 1] = 1 - (zs[j] + RL) / (2 * RL); if (i + 1 < nx && j + 1 < nz && !(xs[i] >= PL.x0 - 0.1 && xs[i + 1] <= PL.x1 + 0.1 && zs[j] >= PL.z0 - 0.1 && zs[j + 1] <= PL.z1 + 0.1)) I.push(k, k + nx, k + nx + 1, k, k + nx + 1, k + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; }; im.src = LOIN.vue;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), herbeN = HAB.s_herbe[0].map;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { det: { value: herbeN }, gb: GB, temps, nuages }); s.vertexShader = 'varying vec2 vD;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vD = position.xz;'); s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = normalize(objectNormal * vec3(2.6, 1., 2.6));'); s.fragmentShader = NUAGE + 'uniform sampler2D det; varying vec2 vD;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= nuage(vD);').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= .82 * (.55 + texture2D(det, vD / 6.).g * texture2D(det, vD / 71.).g * 1.1);'); };
  const sol = new THREE.Mesh(g, m); sol.receiveShadow = true; S.add(sol);
  const pe = new Float32Array(LOIN.eau.length / 2 * 3); for (let i = 0; i < LOIN.eau.length / 2; i++) { pe[i * 3] = LOIN.eau[i * 2]; pe[i * 3 + 2] = LOIN.eau[i * 2 + 1]; }
  for (let i = 0; i < pe.length; i += 9) { const cr = (pe[i + 3] - pe[i]) * (pe[i + 8] - pe[i + 2]) - (pe[i + 5] - pe[i + 2]) * (pe[i + 6] - pe[i]); if (cr > 0) for (let k = 0; k < 3; k++) { const v = pe[i + 3 + k]; pe[i + 3 + k] = pe[i + 6 + k]; pe[i + 6 + k] = v; } }
  nappeEau(pe, O.EAU - 0.04);
  // au-delà : la campagne qui se perd dans la brume
  const loin = new THREE.Mesh(new THREE.RingGeometry(RL * 0.98, 14000, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5d6b41 })); loin.position.y = 14; S.add(loin);
  // les maisons au loin : murs et toits, en deux dessins
  const n = bat.length / 7, mu = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), to = (() => { const f = new THREE.BufferGeometry(), a = [-0.5, 0, 0.53], b = [0.5, 0, 0.53], c = [0.5, 0, -0.53], d = [-0.5, 0, -0.53], e = [-0.5, 1, 0], h = [0.5, 1, 0]; f.setAttribute('position', new THREE.BufferAttribute(new Float32Array([a, b, h, a, h, e, c, d, e, c, e, h, b, c, h, d, a, e].flat()), 3)); f.computeVertexNormals(); return f; })(), rr = K.rng(8), Mu = new THREE.InstancedMesh(mu, new THREE.MeshStandardMaterial({ roughness: 0.95 }), n), To = new THREE.InstancedMesh(to, new THREE.MeshStandardMaterial({ roughness: 0.65 }), n), T = new THREE.Object3D(), k = new THREE.Color();
  for (let i = 0; i < n; i++) { const [x, z, l, w, a, h, y] = bat.slice(i * 7, i * 7 + 7), plat = l * w > 60000 || w > 170; T.position.set(x, y / 10 - 1.5, z); T.rotation.set(0, -a / 100, 0); T.scale.set(l / 10, h / 10 + 1.5, w / 10); T.updateMatrix(); Mu.setMatrixAt(i, T.matrix); Mu.setColorAt(i, k.set(ENDS[Math.floor(rr() * 7)]).multiplyScalar(0.62)); T.position.y = y / 10 + h / 10; T.scale.y = plat ? 0.05 : (w / 20) * 0.9; T.updateMatrix(); To.setMatrixAt(i, T.matrix); To.setColorAt(i, k.set(plat ? 0x85837e : ARDS[Math.floor(rr() * 4)])); }
  for (const q of [Mu, To]) { q.receiveShadow = true; S.add(q); }
}

// ---------------------------------------------------------------- ce qui bouge : un dessin par espèce, seulement les êtres assez proches
const matVif = (batt, o = {}) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rug === undefined ? 0.28 : o.rug, metalness: o.metal || 0, envMapIntensity: o.env || 1 });
  m.onBeforeCompile = s => {
    s.uniforms.temps = temps;
    s.vertexShader = 'attribute float aJ, aK, aP, aV; attribute vec3 aC, aB, aX; uniform float temps; varying float vMat;\n' + s.vertexShader
      .replace('#include <color_vertex>', 'float kk = mod(aK, 4.); vMat = step(3.5, aK); vColor = vec4(kk > 2.5 ? aX : kk > 1.5 ? aB : kk > .5 ? aC : color, 1.);')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (batt ? '' : '{ float an = sin(aP) * .5 * aJ * aV; objectNormal.yz = mat2(cos(an), -sin(an), sin(an), cos(an)) * objectNormal.yz; }'))
      .replace('#include <begin_vertex>', batt ? 'vec3 transformed = position; transformed.y += abs(position.x) * aJ * aV * sin(temps * 9. + aP) * .75;' : 'vec3 transformed = position; { float an = sin(aP) * .5 * aJ * aV; float h0 = abs(aJ) > .7 && abs(aJ) < .8 ? 1.36 : ' + (o.hanche || '.9') + '; float dy = transformed.y - h0; float z0 = ' + (o.quatre ? 'sign(position.z) * .19' : '0.') + '; float dz = transformed.z - z0; transformed.y = h0 + dy * cos(an) + dz * sin(an); transformed.z = z0 + dz * cos(an) - dy * sin(an); }');
    s.fragmentShader = 'varying float vMat;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .9, vMat);');
  };
  return m;
};
const T = new THREE.Object3D(), co = new THREE.Color(), pioche = (L, t) => L[Math.floor((((t % 1) + 1) % 1) * L.length * 0.9999)], formes = new Map();
const PANTS = [0x232a3a, 0x2f3b52, 0x1b1c20, 0x5b5145, 0x3b3d40, 0x6d6a61, 0x46526a], CHEV = [0x1d1511, 0x3b2618, 0x5a3b22, 0x8a6a3e, 0x6b6660, 0x241a16], HAUTS = [0x8d2f2a, 0x274a73, 0xc9a24a, 0x3d6b52, 0x55406b, 0xd6d3cb, 0x272c33, 0xa65d78, 0x3f7f88, 0x9a5a33, 0x6d747c, 0x1f2d47], CARR = [0xe4e5e4, 0xe4e5e4, 0xa9adb0, 0x7c8185, 0x44494e, 0x16181a, 0x16181a, 0x1c355f, 0x365d86, 0x7c1a1d, 0x8f3a22, 0x24473a, 0xb5a98c], POILS = [0x5e3b22, 0xab8759, 0x1d1a19, 0xcfc6b8, 0x86532a, 0x55555a];
// un modèle du kit (bus, train, oiseaux, bateaux), mis au format commun
function duKit(b) {
  const P = [], N = [], C = [], J = [], KK = [];
  for (const it of b.items) { const j = it.o.jambe || Math.abs(it.o.aile || 0) || 0, q = K.make(2); q.items.push(it); for (const c of Object.values(q.bake({ jit: 0 }).ch)) for (let i = 0; i < c.p.length; i += 3) { P.push(c.p[i], c.p[i + 1], c.p[i + 2]); N.push(c.n[i], c.n[i + 1], c.n[i + 2]); const bl = c.c[i] > 0.998 && c.c[i + 1] > 0.998 && c.c[i + 2] > 0.998; lin.setRGB(c.c[i], c.c[i + 1], c.c[i + 2], THREE.SRGBColorSpace); C.push(lin.r, lin.g, lin.b); J.push(j); KK.push(bl ? 1 : 0); } }
  const g = new THREE.BufferGeometry(), a = (k, v, s) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(v), s)); a('position', P, 3); a('normal', N, 3); a('color', C, 3); a('aJ', J, 1); a('aK', KK, 1); return g;
}
function espece(nom, g, L, mat, o = {}) {
  const n = L.length; if (!n) return;
  const A = {}; for (const [k, s] of [['aP', 1], ['aV', 1], ['aC', 3], ['aB', 3], ['aX', 3]]) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); }
  const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = o.ombre !== false; m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S.add(m);
  L.forEach((e, i) => { const t = e.teinte === undefined ? i * 0.137 : e.teinte; e.coul = [o.t1 ? pioche(o.t1, t) : 0xffffff, pioche(PANTS, t * 7.3), pioche(CHEV, t * 13.7)].map(c => new THREE.Color(c)); });
  formes.set(nom, { m, L, A, loin: o.loin || 1e9, des: o.des || 0 });
}
const peau = matVif(false, { rug: 0.85, env: 0.7 }), carros = matVif(false, { rug: 0.2, metal: 0.15, env: 1.25 }), poil = matVif(false, { rug: 0.95, hanche: '.4', quatre: 1, env: 0.7 }), petit = matVif(false, { rug: 0.95, hanche: '.22', env: 0.7 }), plume = matVif(true, { rug: 0.8 });
V.plan.gar.forEach(([x, z, a], i) => { const q = a / 100, r = K.hash3(i, 3, 1, 4); (V.garees = V.garees || []).push({ genre: 'citadine', x: x / 10 + Math.sin(q) * 1.3, z: z / 10 + Math.cos(q) * 1.3, y: V.sol(x / 10, z / 10) + 0.02, ry: q, vu: 1, teinte: Math.abs(r), g2: ['citadine', 'suv', 'utilitaire'][r > 0.85 ? 2 : r > 0.2 ? 1 : 0] }); });
for (const g of ['citadine', 'suv', 'utilitaire']) for (const [q, L, l] of [['', V.voitures.filter(c => c.genre === g), 520], ['gar_', V.garees.filter(c => c.g2 === g), 300]]) { espece(q + g, B.voiture(g), L, carros, { t1: CARR, loin: 55 }); espece(q + g + '_loin', B.voiture(g, false), L, carros, { t1: CARR, des: 55, loin: 120 }); espece(q + g + '_point', B.voiture(g, 0), L, carros, { t1: CARR, des: 120, loin: l }); }
espece('bus', duKit(ETRES.voiture('bus')), V.voitures.filter(c => c.genre === 'bus'), carros);
espece('hommes', B.habitant(false), V.habitants.filter((h, i) => i % 2), peau, { t1: HAUTS, loin: 190 });
espece('femmes', B.habitant(true), V.habitants.filter((h, i) => !(i % 2)), peau, { t1: HAUTS, loin: 190 });
espece('chiens', B.chien(), V.animaux.filter(a => a.genre === 'chien'), poil, { t1: POILS, loin: 260 });
espece('chats', B.chien(0.55), V.animaux.filter(a => a.genre === 'chat'), petit, { t1: POILS, loin: 200 });
for (const g of ['goeland', 'pigeon']) espece(g, duKit(ETRES[g]()), V.oiseaux.filter(o => o.genre === g), plume, { loin: 600 });
for (const g of ['cygne', 'canard']) espece(g, duKit(ETRES.nageur(g)), V.oiseaux.filter(o => o.genre === g), peau, { loin: 400 });
for (const g of ['vedette', 'kayak']) espece(g, duKit(ETRES.bateau(g)), V.bateaux.filter(o => o.genre === g), carros, { t1: HAUTS });
espece('tetes', duKit(ETRES.train(true)), V.train.filter(w => w.tete), carros);
espece('wagons', duKit(ETRES.train(false)), V.train.filter(w => !w.tete), carros);
espece('bancs', duKit((() => { const b = K.make(2); for (const z of [-0.14, 0.02, 0.18]) b.add(K.box(1.7, 0.04, 0.12), { p: [0, 0.45, z], c: 0x7a5638 }); for (const y of [0.64, 0.8]) b.add(K.box(1.7, 0.12, 0.04), { p: [0, y, -0.24], c: 0x7a5638 }); for (const x of [0.7, -0.7]) b.add(K.box(0.06, 0.45, 0.4), { p: [x, 0.22, 0], c: 0x2d3338 }); return b; })()), PL.bancs.map(([x, z], i) => ({ x: x / 10, z: z / 10, y: V.haut(x / 10, z / 10), ry: i * 2.4, vu: 1 })), peau, { loin: 260 });
function placer() {
  const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z;
  for (const f of formes.values()) {
    let n = 0;
    const l2 = f.loin * f.loin, l1 = f.des * f.des, { aP, aV, aC, aB, aX } = f.A;
    for (const o of f.L) {
      const d2 = (o.x - cx) ** 2 + (o.y - cy) ** 2 + (o.z - cz) ** 2;
      if (!o.vu || d2 > l2 || d2 < l1) continue;
      T.position.set(o.x, o.y, o.z);
      T.rotation.set(0, o.ry, 0, 'YXZ');
      if (o.yb !== undefined) T.rotation.x = Math.atan2(o.yb - o.y, o.lg);
      if (o.genre === 'train') { T.rotation.x = o.i === 3 ? 0.007 : -0.007; if ((o.i === 0) !== (TRsens() > 0)) T.rotation.y += Math.PI; }
      if (o.pique) T.rotation.x = o.pique * 0.7;
      if (o.genre === 'goeland') T.rotation.z = o.w > 0 ? 0.25 : -0.25;
      T.scale.setScalar(o.taille || 1);
      T.updateMatrix();
      f.m.setMatrixAt(n, T.matrix);
      aP.array[n] = o.ph || 0;
      aV.array[n] = o.vole !== undefined ? (o.vole ? (o.genre === 'goeland' ? clamp(Math.sin(temps.value * 0.35 + o.ph) * 1.6, 0.04, 0.6) : 1) : 0) : clamp((o.v || 0) / 1.2, 0, 1);
      o.coul[0].toArray(aC.array, n * 3); o.coul[1].toArray(aB.array, n * 3); o.coul[2].toArray(aX.array, n * 3);
      n++;
    }
    f.m.count = n;
    f.m.visible = n > 0;
    f.m.instanceMatrix.needsUpdate = aP.needsUpdate = aV.needsUpdate = aC.needsUpdate = aB.needsUpdate = aX.needsUpdate = true;
  }
}
let sTr = 1;
function TRsens() { const w = V.train[0], y = V.train[1]; if (w.vu && y.vu) sTr = w.x > y.x ? 1 : -1; return sTr; }
// ---- les arbres : de près, des bouquets de feuilles ; de loin, une image
const ARB = [];
{
  const r = K.rng(91);
  for (const [X, Z, k] of PL.arb) { const x = X / 10, z = Z / 10, h = (k === 1 ? 10.5 : k ? 5 : 7.5) * (0.72 + r() * 0.62); ARB.push([x, V.sol(x, z) - 0.1, z, h, r() * TAU, 0.8 + r() * 0.34, Math.floor(r() * 3)]); }
  for (let x = PL.x0 + 5; x < PL.x1 - 5; x += 7.5) for (let z = PL.z0 + 5; z < PL.z1 - 5; z += 7.5) { const X = x + r() * 6 - 3, Z = z + r() * 6 - 3, p = r(); if (p < 0.62 && TOITS.cour(X, Z)) ARB.push([X, V.sol(X, Z) - 0.1, Z, p < 0.34 ? 2 + r() * 1.6 : 3.8 + r() * 3.4, r() * TAU, 0.78 + r() * 0.36, Math.floor(r() * 3)]); }
  const near = ARB.length;
  for (let i = 0; i < LOIN.arb.length; i += 2) ARB.push([LOIN.arb[i], 0, LOIN.arb[i + 1], 8 + r() * 6, r() * TAU, 0.78 + r() * 0.3, 0]);
  // la hauteur du terrain lointain
  const { xs, zs, H } = LOIN, ou = (L, v) => { let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L[m] <= v ? (a = m) : (b = m); } return a; };
  for (let q = near; q < ARB.length; q++) { const a = ARB[q], i = ou(xs, a[0]), j = ou(zs, a[2]), n = xs.length; a[1] = Math.min(H[j * n + i], H[j * n + i + 1], H[(j + 1) * n + i], H[(j + 1) * n + i + 1]) / 10 - 0.4; }
}
const vent = m => { m.onBeforeCompile = s => { s.uniforms.temps = temps; s.vertexShader = 'uniform float temps;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { vec4 o = instanceMatrix[3]; float w = sin(temps * 1.3 + o.x * .11 + o.z * .07) + .5 * sin(temps * 3.1 + position.x * 9. + o.x); transformed.x += w * .012 * position.y; transformed.z += w * .008 * position.y; }'); }; return m; };
const matF = vent(new THREE.MeshLambertMaterial({ map: MA.bouquet(), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide })), matI = new THREE.MeshLambertMaterial({ map: MA.silhouette(), alphaTest: 0.4, side: THREE.DoubleSide }), matB = new THREE.MeshLambertMaterial({ vertexColors: true });
const ARBRES = [1, 2, 3].map(g => { const a = B.arbre(g), f = new THREE.InstancedMesh(a.feuilles, matF, 900), b = new THREE.InstancedMesh(a.bois, matB, 900); for (const m of [f, b]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.add(m); } return { f, b }; });
const IMAGES = new THREE.InstancedMesh(B.croix(), matI, ARB.length); IMAGES.frustumCulled = false; IMAGES.castShadow = true; S.add(IMAGES);
const posA = new THREE.Vector3(1e9, 0, 0);
function planter() { // refait quand la caméra a bougé
  const suit = suivi && vue.d < 130 && !vol; // un arbre devant ce qu'on suit s'efface
  if (posA.distanceTo(cam.position) < (suit ? 0.8 : 12) && suit === planter.suit) return;
  planter.suit = suit;
  const sx = cam.position.x - vue.x, sz = cam.position.z - vue.z, sy = cam.position.y - vue.y, s2 = sx * sx + sz * sz || 1;
  posA.copy(cam.position);
  const n = [0, 0, 0]; let m = 0;
  for (const [x, y, z, h, a, t, k] of ARB) {
    const d2 = (x - posA.x) ** 2 + (y - posA.y) ** 2 + (z - posA.z) ** 2, pres = d2 < 150 * 150 && n[k] < 900;
    if (suit && pres) { const q = clamp(((x - vue.x) * sx + (z - vue.z) * sz) / s2, 0, 1.04); if (Math.hypot(x - vue.x - sx * q, z - vue.z - sz * q) < h * 0.4 + 0.6 && vue.y + sy * q < y + h && q > 0.06) continue; }
    T.position.set(x, y, z); T.rotation.set(0, a, 0, 'XYZ'); T.scale.set(h * (pres ? 1 : 0.86), h, h * (pres ? 1 : 0.86)); T.updateMatrix(); co.setRGB(t * (0.94 + (h % 1) * 0.16), t, t * 0.92);
    if (pres) { const q = ARBRES[k]; q.f.setMatrixAt(n[k], T.matrix); q.f.setColorAt(n[k], co); q.b.setMatrixAt(n[k]++, T.matrix); } else { IMAGES.setMatrixAt(m, T.matrix); IMAGES.setColorAt(m++, co); }
  }
  ARBRES.forEach((q, k) => { q.f.count = q.b.count = n[k]; q.f.instanceMatrix.needsUpdate = q.b.instanceMatrix.needsUpdate = true; if (q.f.instanceColor) q.f.instanceColor.needsUpdate = true; });
  IMAGES.count = m; IMAGES.instanceMatrix.needsUpdate = true; IMAGES.instanceColor.needsUpdate = true;
}

// ---------------------------------------------------------------- les lumières de la nuit
const halo = (() => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.5)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const flaque = (coul, op) => new THREE.MeshBasicMaterial({ map: halo, color: coul, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false });
const plan1 = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const N3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const incline = (x, z, ry) => { const e = 2, n = N3.set(V.haut(x - e, z) - V.haut(x + e, z), 2 * e, V.haut(x, z - e) - V.haut(x, z + e)).normalize(); return q1.setFromUnitVectors(UP, n).multiply(q2.setFromAxisAngle(UP, ry)); };
for (const h of [4, 5.6, 7.5]) espece('lampe' + h, duKit(ETRES.lampadaire(h)), V.lampes.filter(l => l.h === h).map(l => ({ ...l, y: l.y - 0.1, vu: 1 })), peau, { loin: 420 });
const mLampe = flaque(0xffb871, 0), pools = new THREE.InstancedMesh(plan1, mLampe, V.lampes.length), posL = new Float32Array(V.lampes.length * 3);
V.lampes.forEach((l, i) => { const x = l.x + Math.sin(l.ry) * 1.2, z = l.z + Math.cos(l.ry) * 1.2, r = l.h * 3.4; T.position.set(x, V.haut(x, z) + 0.22, z); T.quaternion.copy(incline(x, z, 0)); T.scale.set(r, 1, r); T.updateMatrix(); pools.setMatrixAt(i, T.matrix); posL.set([l.x + Math.sin(l.ry) * 0.9, l.y + l.h - 0.15, l.z + Math.cos(l.ry) * 0.9], i * 3); });
pools.frustumCulled = false;
S.add(pools);
const pointes = (n, taille, coul) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(n.length ? n : new Float32Array(n * 3), 3)); const m = new THREE.PointsMaterial({ map: halo, size: taille, color: coul, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), p = new THREE.Points(g, m); p.frustumCulled = false; S.add(p); return p; };
const ampoules = pointes(posL, 3.4, 0xffc67a), nv = V.voitures.length, phares = pointes(nv * 2, 1.7, 0xfff3d0), feux = pointes(nv * 2, 1.3, 0xff2a1a), mPh = flaque(0xfff0c8, 0), faisceaux = new THREE.InstancedMesh(plan1, mPh, nv);
faisceaux.frustumCulled = false;
S.add(faisceaux);
function eclairer() {
  if (nuit.value < 0.02) { faisceaux.visible = phares.visible = feux.visible = pools.visible = ampoules.visible = false; return; }
  faisceaux.visible = phares.visible = feux.visible = pools.visible = ampoules.visible = true;
  const a = phares.geometry.attributes.position, b = feux.geometry.attributes.position;
  V.voitures.forEach((c, i) => {
    const s = Math.sin(c.ry), k = Math.cos(c.ry), h = 0.75;
    for (const j of [0, 1]) { const l = j ? 0.6 : -0.6, y = c.vu ? 0 : -500; a.setXYZ(i * 2 + j, c.x + s * 1 + k * l, c.y + h + y, c.z + k * 1 - s * l); const d = c.long - 0.9; b.setXYZ(i * 2 + j, c.x - s * d + k * l, (c.y + (c.yb - c.y) * (d / c.lg)) + h + y, c.z - k * d - s * l); }
    const x = c.x + s * 7.5, z = c.z + k * 7.5;
    T.position.set(x, V.haut(x, z) + 0.25, z); T.quaternion.copy(incline(x, z, c.ry)); T.scale.set(c.vu ? 7 : 0, 1, 14); T.updateMatrix(); faisceaux.setMatrixAt(i, T.matrix);
  });
  a.needsUpdate = b.needsUpdate = faisceaux.instanceMatrix.needsUpdate = true;
}
// les monuments éclairés
const spots = [[214, 34, -178, 0xffc27a, 90], [246, 40, -108, 0xffb868, 80], [16, 26, -186, 0xffb060, 45], [120, 12, 575, 0xffb060, 80], [170, 12, 620, 0xffb060, 80]].map(([x, y, z, c, d]) => { const l = new THREE.PointLight(c, 0, d * 1.6, 1.2); l.position.set(x, y, z); S.add(l); return l; });

// ---------------------------------------------------------------- le ciel et ses nuages, le soleil, la lune ; tout se reflète dans les vitres et l'eau
const hemi = new THREE.HemisphereLight(0xdfeeff, 0x6f6a58, 0.4), soleil = new THREE.DirectionalLight(0xfff1d6, 2);
soleil.castShadow = true;
{ const c = soleil.shadow, n = Math.min(3072, R.capabilities.maxTextureSize); c.mapSize.set(n, n); c.camera.near = 200; c.camera.far = 2600; }
S.add(hemi, soleil, soleil.target);
const uCiel = { haut: { value: new THREE.Color() }, bas: { value: new THREE.Color() }, sol: { value: new THREE.Color(0x4a4a3c) }, astre: { value: new THREE.Vector3(0, 1, 0) }, coul: { value: new THREE.Color() }, nuit, temps, gb: GB, disque: { value: 1 } };
const matCiel = new THREE.ShaderMaterial({ uniforms: uCiel, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec3 d; uniform vec3 haut, bas, sol, astre, coul; uniform float nuit, temps, disque; uniform sampler2D gb;
float nua(vec2 p){ return texture2D(gb, p).r * .62 + texture2D(gb, p * 2.7 + .3).g * .26 + texture2D(gb, p * 7.1 + .7).r * .12; }
void main(){ vec3 n = normalize(d); float y = max(n.y, 0.); vec3 c = mix(bas, haut, 1. - exp(-y * 4.2)); float a = max(dot(n, astre), 0.); vec3 lueur = coul * (pow(a, 6.) * .16 + pow(a, 60.) * .3) * (1. - nuit * .8);
 c += lueur + coul * disque * smoothstep(.99955, .9998, a) * mix(14., 1.6, nuit);
 vec2 p = n.xz / (n.y + .14) * .085 + vec2(temps * .0011, temps * .0004); float q = nua(p), k = smoothstep(.54, .76, q) * smoothstep(.015, .2, n.y); float o = smoothstep(.5, .86, nua(p + astre.xz * .012));
 vec3 blanc = mix(bas * 1.05 + coul * .34, haut * .55 + bas * .32, o * .8) + lueur * 1.6; c = mix(c, blanc, k * .88); c = mix(c, sol, smoothstep(0., -.06, n.y));
 gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
const ciel = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 20), matCiel);
S.add(ciel);
const scCiel = new THREE.Scene(), ciel2 = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), matCiel), pm = new THREE.PMREMGenerator(R);
scCiel.add(ciel2);
let reflet = null, refletH = -9;
function refleter(h) { if (Math.abs(h - refletH) < 0.5) return; refletH = h; const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; uCiel.disque.value = 0; const g0 = uCiel.haut.value.clone(), g1 = uCiel.bas.value.clone(); for (const c of [uCiel.haut.value, uCiel.bas.value]) { const l = c.r * 0.3 + c.g * 0.55 + c.b * 0.15; c.lerp(cA.setRGB(l, l, l), 0.55); } const n = pm.fromScene(scCiel, 0.02, 0.1, 100, { size: 128 }); uCiel.haut.value.copy(g0); uCiel.bas.value.copy(g1); uCiel.disque.value = 1; R.toneMapping = tm; if (reflet) reflet.dispose(); reflet = n; S.environment = n.texture; }
const etoiles = (() => { const n = 1200, p = new Float32Array(n * 3), c = new Float32Array(n * 3), r = K.rng(77); for (let i = 0; i < n; i++) { const a = r() * TAU, h = 0.06 + r() * 0.94, q = Math.sqrt(1 - h * h), v = 0.25 + r() ** 4; p.set([Math.cos(a) * q * 4500, h * 4500, Math.sin(a) * q * 4500], i * 3); c.set([v, v, v * 1.08], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const e = new THREE.Points(g, new THREE.PointsMaterial({ vertexColors: true, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); S.add(e); return e; })();
const CLES = [ // heure, ciel haut, ciel bas (l'horizon), soleil, force, lumière du ciel
  [0, 0x04070f, 0x0d1524, 0x9db2dc, 0.75, 0.9], [5.4, 0x060b18, 0x1a2236, 0x8fa8dc, 0.3, 0.55], [6.6, 0x2c4673, 0xdea27a, 0xff9a5c, 1.8, 1.2], [8, 0x2f6ab8, 0xc9d6de, 0xffdcb0, 4, 1.45], [13, 0x1c5cb4, 0xb4d4ea, 0xfff1dc, 5.2, 1.5], [18, 0x2a62ae, 0xdccdb4, 0xffd296, 4.3, 1.4], [20.1, 0x34507f, 0xe3a27c, 0xff9a5e, 2.6, 1.3], [21.4, 0x0a1022, 0x2b2c44, 0x9db2dc, 0.6, 1], [24, 0x04070f, 0x0d1524, 0x9db2dc, 0.75, 0.9]];
const cA = new THREE.Color(), cB = new THREE.Color(), dirS = new THREE.Vector3(), om = { h: -9, x: 1e9, z: 0, r: 0, n: 0 };
function heureDuJour(h) {
  let i = 0;
  while (h > CLES[i + 1][0]) i++;
  const a = CLES[i], b = CLES[i + 1], t = (h - a[0]) / (b[0] - a[0]), m = (k, c) => c.copy(cA.set(a[k])).lerp(cB.set(b[k]), t);
  m(1, uCiel.haut.value); m(2, uCiel.bas.value); m(3, soleil.color);
  soleil.intensity = a[4] + (b[4] - a[4]) * t;
  S.environmentIntensity = (a[5] + (b[5] - a[5]) * t) * 1.05;
  S.fog.color.copy(uCiel.bas.value).lerp(uCiel.haut.value, 0.12);
  nuit.value = 1 - lisse(5.8, 7.3, h) + lisse(19.6, 21.2, h);
  hemi.color.copy(uCiel.haut.value).lerp(uCiel.bas.value, 0.5); hemi.color.lerp(cA.set(0x9fb0c8), 0.6 * nuit.value); hemi.intensity = 0.3 + 0.75 * nuit.value;
  S.fog.near = 260 - 200 * clamp(lisse(5.5, 7, h) * (1 - lisse(8.5, 11, h)) + 0.35 * lisse(19, 21, h) + 0.35 * (1 - lisse(4, 6, h)) + 0.12, 0, 1);
  nuages.value = 1 - nuit.value;
  uCiel.sol.value.copy(S.fog.color).multiplyScalar(0.8);
  const lune = h < 6.2 || h > 20.9, u = lune ? ((h + 24 - 20.9) % 24) / 9.3 : (h - 6.2) / 14.7, an = Math.PI * u;
  dirS.set(Math.cos(an), Math.max(0.13, Math.sin(an) * 0.95), 0.55).normalize();
  uCiel.astre.value.copy(dirS);
  uCiel.coul.value.copy(soleil.color);
  allume.value = h > 12 ? 0.62 * lisse(18.3, 21.3, h) - 0.4 * lisse(22.3, 24, h) : 0.22 - 0.16 * lisse(0, 2.5, h) + 0.36 * lisse(5.6, 6.7, h) - 0.42 * lisse(7.3, 8.6, h);
  const n = nuit.value;
  mLampe.opacity = 0.34 * n; ampoules.material.opacity = n; phares.material.opacity = n; feux.material.opacity = 0.9 * n; mPh.opacity = 0.42 * n; horloge.emissiveIntensity = 0.9 * n; vitrail.emissiveIntensity = 0.5 * n; etoiles.material.opacity = n * n;
  spots.forEach((l, i) => (l.intensity = n * (i < 2 ? 210 : 130)));
  R.toneMappingExposure = 1.12 + 0.3 * n;
  refleter(h);
  // l'ombre : fine quand on est près, large quand on voit la ville ; elle suit ce qu'on regarde
  const r = clamp(vue.d * 1.25, 60, 900), cran = Math.round(h * 20), loin = Math.hypot(vue.x - om.x, vue.z - om.z);
  om.n++;
  if (cran !== om.h || loin > r * 0.12 || Math.abs(r - om.r) > r * 0.12 || (r < 260 && om.n % 3 === 0)) {
    const c = soleil.shadow.camera;
    if (loin > r * 0.12 || Math.abs(r - om.r) > r * 0.12) Object.assign(om, { x: vue.x, z: vue.z, r });
    om.h = cran;
    Object.assign(c, { left: -om.r, right: om.r, top: om.r, bottom: -om.r }); c.updateProjectionMatrix();
    soleil.target.position.set(om.x, 15, om.z);
    soleil.position.copy(soleil.target.position).addScaledVector(dirS, 1300);
    soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = om.r / 900;
    R.shadowMap.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- la caméra, à la « Clash » : on attrape la carte d'un doigt, on touche pour s'approcher
const doux = matchMedia('(prefers-reduced-motion: reduce)').matches, portrait = () => innerWidth < innerHeight;
const MIN = 26, MAX = 1150, BORD = [-430, 440, -430, 650];
const loinVille = () => (portrait() ? 560 : 430);
const vue = { az: 0.5, el: 0.8, d: 430, x: 150, y: 18, z: -120 }, cible = { d: 430, x: 150, y: 18, z: -120 };
const pente = d => 0.63 + 0.17 * lisse(3.6, 5.6, Math.log(d)) - 0.3 * lisse(6.1, 7, Math.log(d)); // 36° dans la rue, 46° au-dessus de la ville, 29° tout au loin pour voir la vallée
let suivi = null, touche = 0, vol = null, geste = null, vx = 0, vz = 0, repos = 0, fov = 42, pos0 = null;
const P = new Map(), c0 = R.domElement, rayon = new THREE.Raycaster(), ecran = new THREE.Vector2();
const mes = () => { const p = [...P.values()], n = p.length; return n ? { n, x: p.reduce((a, q) => a + q.x, 0) / n, y: p.reduce((a, q) => a + q.y, 0) / n, e: n > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0, a: n > 1 ? Math.atan2(p[0].y - p[1].y, p[0].x - p[1].x) : 0 } : null; };
const viser = (x, y) => { cam.updateMatrixWorld(); rayon.setFromCamera(ecran.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), cam); return rayon.ray; };
// le point du sol sous le doigt (à la hauteur de ce qu'on regarde)
const sousDoigt = (x, y) => { const r = viser(x, y), t = Math.min((vue.y - r.origin.y) / Math.min(r.direction.y, -0.05), vue.d * 4); return [r.origin.x + r.direction.x * t, r.origin.z + r.direction.z * t]; };
// le premier toit ou bout de rue touché
const touchePoint = (x, y) => { const r = viser(x, y); for (let t = 5; t < 2500; t += 1.5) { const X = r.origin.x + r.direction.x * t, Y = r.origin.y + r.direction.y * t, Z = r.origin.z + r.direction.z * t; if (X < PL.x0 || X > PL.x1 || Z < PL.z0 || Z > PL.z1) continue; if (Y <= Math.max(V.haut(X, Z), toit(X, Z))) return [X, Y, Z]; } return null; };
const borne = (v, a, b) => (v < a ? a - 90 * (1 - Math.exp((v - a) / 90)) : v > b ? b + 90 * (1 - Math.exp((b - v) / 90)) : v); // le bord résiste, puis ramène
const ici = () => { vue.x = borne(vue.x, BORD[0], BORD[1]); vue.z = borne(vue.z, BORD[2], BORD[3]); cible.x = clamp(vue.x, BORD[0], BORD[1]); cible.z = clamp(vue.z, BORD[2], BORD[3]); };
const hauteur = (x, z) => V.haut(clamp(x, -480, 480), clamp(z, -480, PL.z1 - 8)) + 4;
// un vol de caméra : départ et arrivée en douceur, avec un peu d'élan
function voler(o, T = 1.1) {
  vx = vz = 0;
  if (o.x !== undefined) { cible.x = clamp(o.x, BORD[0], BORD[1]); cible.z = clamp(o.z, BORD[2], BORD[3]); cible.y = hauteur(cible.x, cible.z); }
  if (o.d) cible.d = clamp(o.d, MIN, MAX);
  vol = { t: 0, T: doux ? 0.01 : T, de: { ...vue }, az: o.az === undefined ? vue.az : o.az, bond: o.bond || 0 };
}
function main1() { vol = null; repos = 0; vx = vz = 0; cible.d = vue.d; if (!suivi) { cible.x = vue.x; cible.z = vue.z; } }
c0.addEventListener('pointerdown', e => { c0.setPointerCapture(e.pointerId); if (e.isPrimary) P.clear(); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); geste = mes(); touche = P.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now(), arret: !!vol || Math.hypot(vx, vz) > 12 } : 0; main1(); geste.t = performance.now(); });
c0.addEventListener('pointermove', e => {
  if (!P.has(e.pointerId)) return;
  P.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const m = mes(), g = geste;
  m.t = performance.now();
  if (touche) { if (Math.hypot(m.x - touche.x, m.y - touche.y) < 9) return; touche = 0; if (suivi && m.n === 1) suivre(null); }
  if (m.n > 1 && m.n === g.n) { // tourner deux doigts : seulement un vrai pivot (12°)
    let t = m.a - g.a; t = Math.atan2(Math.sin(t), Math.cos(t)); m.tw = (g.tw || 0) + t;
    if (Math.abs(m.tw) > 0.21 || g.piv) { m.piv = true; vue.az += t; }
  }
  if (m.n === g.n) {
    if (suivi) { if (m.n > 1) cible.d = vue.d = clamp((vue.d * g.e) / (m.e || 1), 9, 200); }
    else {
      const a = sousDoigt(g.x, g.y);
      if (m.n > 1) { cible.d = vue.d = clamp((vue.d * g.e) / (m.e || 1), MIN, MAX); if (!vue.fixe) vue.el = pente(vue.d); poserCam(); }
      const b = sousDoigt(m.x, m.y), dx = a[0] - b[0], dz = a[1] - b[1], dt = Math.max(0.004, (m.t - (g.t || m.t - 16)) / 1000);
      vue.x += dx; vue.z += dz; ici(); poserCam();
      vx += (dx / dt - vx) * 0.45; vz += (dz / dt - vz) * 0.45;
    }
  }
  geste = m;
});
const lache = e => {
  const t = performance.now();
  P.delete(e.pointerId);
  if (geste && t - geste.t > 90) vx = vz = 0; // le doigt s'est arrêté avant de se lever
  if (P.size) vx = vz = 0;
  const q = Math.hypot(vx, vz), max = vue.d * 2.6;
  if (q > max) { vx *= max / q; vz *= max / q; }
  if (doux) vx = vz = 0;
  geste = mes(); if (geste) geste.t = t;
  if (touche && t - touche.t < 300 && e.type === 'pointerup' && !touche.arret) toucher(touche.x, touche.y);
  touche = 0;
};
c0.addEventListener('pointerup', lache);
c0.addEventListener('pointercancel', lache);
c0.addEventListener('contextmenu', e => e.preventDefault());
c0.addEventListener('wheel', e => { e.preventDefault(); vol = null; repos = 0; cible.d = clamp(cible.d * Math.exp(e.deltaY * 0.0012), suivi ? 9 : MIN, suivi ? 200 : MAX); }, { passive: false });
const zoomer = k => { repos = 0; if (suivi) cible.d = clamp(cible.d * k, 9, 200); else voler({ d: (vol ? cible.d : vue.d) * k }, 0.55); };
const tourner = s => { repos = 0; voler({ az: (vol ? vol.az : vue.az) + (s * Math.PI) / 4 }, 0.8); };
$('#plus').addEventListener('click', () => zoomer(0.55));
$('#moins').addEventListener('click', () => zoomer(1.8));
$('#tour').addEventListener('click', () => tourner(1));
addEventListener('keydown', e => {
  if (e.target !== document.body) return;
  const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (k) { const s = Math.sin(vue.az), c = Math.cos(vue.az), p = vue.d * 0.28; if (suivi) suivre(null); voler({ x: cible.x + (k[0] * c + k[1] * s) * p, z: cible.z + (k[1] * c - k[0] * s) * p }, 0.4); }
  if (e.key === '+' || e.key === '=') zoomer(0.7);
  if (e.key === '-') zoomer(1.4);
});
// l'onde là où on touche
const onde = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd79a, transparent: true, opacity: 0, depthTest: false, fog: false }));
onde.renderOrder = 9; onde.visible = false; S.add(onde);
let ondeT = 9;
const pr = new THREE.Vector3();
const NOMS = { citadine: 'une voiture', suv: 'une voiture', utilitaire: 'une camionnette', bus: 'le bus', habitant: 'un habitant', chien: 'un chien', chat: 'un chat', goeland: 'un goéland', pigeon: 'un pigeon', cygne: 'un cygne', canard: 'un canard', train: 'le train', vedette: 'un bateau', kayak: 'un kayak' };
const DIST = { citadine: 26, suv: 26, utilitaire: 26, bus: 38, habitant: 11, chien: 9, chat: 9, goeland: 22, pigeon: 12, cygne: 12, canard: 9, train: 95, vedette: 30, kayak: 18 };
const tous = () => [...V.voitures, ...V.habitants, ...V.animaux, ...V.oiseaux, ...V.train.slice(0, 1), ...V.bateaux].filter(o => o.vu);
function toucher(x, y) {
  let m = null, md = 30;
  if (vue.d < 240) for (const o of tous()) { pr.set(o.x, o.y + 0.8, o.z).project(cam); if (pr.z > 1) continue; const d = Math.hypot(((pr.x + 1) / 2) * innerWidth - x, ((1 - pr.y) / 2) * innerHeight - y); if (d < md) (md = d), (m = o); }
  if (m) return suivre(m);
  const p = touchePoint(x, y);
  if (!p) return;
  if (suivi) suivre(null);
  onde.position.set(p[0], p[1] + 0.4, p[2]); ondeT = 0;
  voler({ x: p[0], z: p[2], d: vue.d > 85 ? Math.max(58, vue.d / 3) : vue.d, az: vue.az + (vue.d > 85 ? 0.244 : 0) }, 0.9); // deux touchers suffisent pour arriver dans la rue
}
function suivre(o) {
  suivi = o;
  repos = 0;
  $('#suivi').textContent = o ? 'Tu suis ' + NOMS[o.genre] : '';
  for (const b of document.querySelectorAll('#suivre button')) b.setAttribute('aria-pressed', String(o ? (b.dataset.g || '').split(' ').includes(o.genre) : b.dataset.g === ''));
  if (o) { voler({}, 1.4); cible.d = DIST[o.genre] * (portrait() ? 1.15 : 1); vol.bond = Math.min(1, Math.hypot(o.x - vue.x, o.z - vue.z) / 500); } else { cible.x = vue.x; cible.z = vue.z; cible.y = vue.y; cible.d = vue.d; }
}
for (const b of document.querySelectorAll('#suivre button')) b.addEventListener('click', () => {
  const g = b.dataset.g;
  if (!g) { suivre(null); voler({ x: 150, z: -120, d: loinVille(), az: 0.5 + Math.round((vue.az - 0.5) / TAU) * TAU, bond: 0.2 }, 1.6); return; }
  let L = tous().filter(o => g.split(' ').includes(o.genre) && o !== suivi);
  // plutôt près du centre, et jamais deux fois le même
  if (g === 'train' && !L.length) { $('#suivi').textContent = 'Le train arrive bientôt'; return; }
  if (g !== 'train') L = L.sort((a, b) => Math.hypot(a.x - 120, a.z + 150) - Math.hypot(b.x - 120, b.z + 150)).slice(0, 30);
  if (L.length) suivre(L[Math.floor(Math.random() * L.length)]);
});
// une maison cache-t-elle ce qu'on suit ? Alors la caméra monte juste ce qu'il faut
const toit = (x, z) => { const i = Math.floor(((x - PL.x0) / (PL.x1 - PL.x0)) * TOITS.n), j = Math.floor(((z - PL.z0) / (PL.z1 - PL.z0)) * TOITS.n); return i < 0 || j < 0 || i >= TOITS.n || j >= TOITS.n ? 0 : TOITS.h[j * TOITS.n + i] / 2; };
let monte = 0;
function hausse() {
  for (let el = vue.el; el < 1.4; el += 0.07) { const c = Math.cos(el), t = Math.tan(el), a = Math.sin(vue.az), b = Math.cos(vue.az), D = vue.d * c; let libre = true; for (let s = 1.5; s < D + 1.5 && libre; s += 1.2) if (toit(vue.x + a * s, vue.z + b * s) > vue.y + s * t - 0.4) libre = false; if (libre) return el - vue.el; }
  return 1.4 - vue.el;
}
const ELAN = ['citadine', 'suv', 'utilitaire', 'bus', 'train', 'vedette', 'kayak'];
function poserCam() {
  const el = vue.el + monte, ce = Math.cos(el), x = vue.x + Math.sin(vue.az) * ce * vue.d, z = vue.z + Math.cos(vue.az) * ce * vue.d;
  let y = vue.y + Math.sin(el) * vue.d;
  if (Math.abs(x) < 480 && z > -480 && z < PL.z1 - 8) y = Math.max(y, V.haut(x, z) + 2);
  cam.position.set(x, y, z);
  cam.near = clamp(vue.d * 0.03, 0.4, 8);
  cam.lookAt(vue.x, vue.y, vue.z);
  cam.updateProjectionMatrix();
}
function camera(dt) {
  if (suivi && !suivi.vu) suivre(null);
  if (suivi) { cible.x = suivi.x; cible.y = suivi.y + (suivi.genre === 'train' ? 3 : 1.2); cible.z = suivi.z; }
  cam.fov = fov;
  repos += dt;
  const but = suivi ? 0.42 : pente(vue.d);
  if (vol) {
    vol.t = Math.min(1, vol.t + dt / vol.T);
    const t = vol.t, k = t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, h = Math.sin(Math.PI * t), o = vol.de;
    for (const q of ['x', 'y', 'z']) vue[q] = o[q] + (cible[q] - o[q]) * k;
    vue.d = Math.exp(Math.log(o.d) + (Math.log(cible.d) - Math.log(o.d)) * k + vol.bond * h * 0.9); // un long trajet prend de la hauteur
    vue.az = o.az + (vol.az - o.az) * k;
    if (!vue.fixe) vue.el = o.el + ((suivi ? 0.42 : pente(cible.d)) - o.el) * k;
    if (!doux) cam.fov = fov + 5 * h * Math.min(1, Math.abs(Math.log(cible.d / o.d)) + vol.bond);
    if (t === 1) { vol = null; repos = 0; }
  } else {
    const k = 1 - Math.exp(-dt * 6);
    if (!suivi && !P.size) { // l'élan du doigt, puis le retour dans la ville
      if (Math.hypot(vx, vz) > 0.5) { vue.x += vx * dt; vue.z += vz * dt; const f = Math.exp(-dt * 3.1); vx *= f; vz *= f; ici(); }
      vue.x += (clamp(vue.x, BORD[0], BORD[1]) - vue.x) * k; vue.z += (clamp(vue.z, BORD[2], BORD[3]) - vue.z) * k;
    }
    if (suivi) { const q = 1 - Math.exp(-dt * 9); vue.x += (cible.x - vue.x) * q; vue.z += (cible.z - vue.z) * q; } else if (!vue.fixe) cible.y = hauteur(vue.x, vue.z);
    vue.y += (cible.y - vue.y) * (1 - Math.exp(-dt * 4));
    vue.d += (cible.d - vue.d) * k;
    if (!vue.fixe) vue.el += (but - vue.el) * k;
    // derrière ce qui roule, la caméra se place toute seule ; sans rien toucher, elle tourne doucement
    if (suivi && !doux && !vue.fixe && ELAN.includes(suivi.genre) && suivi.genre !== 'train') { const e = suivi.ry + Math.PI + 0.45 - vue.az; vue.az += Math.atan2(Math.sin(e), Math.cos(e)) * (1 - Math.exp(-dt * 0.7)); }
    else if (!suivi && !doux && !vue.fixe && !P.size && repos > 10) vue.az += dt * 0.025 * Math.min(1, (repos - 10) / 4);
  }
  monte += ((suivi ? Math.max(0, hausse()) : 0) - monte) * (1 - Math.exp(-dt * 3));
  poserCam();
  ondeT += dt;
  onde.visible = ondeT < 0.8;
  if (onde.visible) { onde.scale.setScalar(vue.d * (0.012 + 0.05 * Math.sqrt(ondeT / 0.8))); onde.material.opacity = 1 - ondeT / 0.8; }
  ciel.position.copy(cam.position);
  etoiles.position.set(cam.position.x, 0, cam.position.z);
}
function taille() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, essai ? 1 : 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = fov = w < h ? 46 : 40; cam.updateProjectionMatrix(); for (const p of [ampoules, phares, feux]) p.material.sizeAttenuation = true; }
addEventListener('resize', taille);
taille();
cible.d = vue.d = loinVille();

// ---------------------------------------------------------------- l'heure
const finale = faireImage(R), hote = window.LIVRAISON ? faireHote({ S, cam, V, PL, LOIN, vue, ciel, etoiles }) : null;
let heure = 10, defile = true;
const cur = $('#heure'), lire = $('#lire'), joue = $('#joue');
const montreHeure = () => { const m = Math.floor(heure * 60) % 1440, t = Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); lire.textContent = t; cur.value = heure; cur.setAttribute('aria-valuetext', t); };
cur.addEventListener('input', () => { heure = +cur.value % 24; montreHeure(); });
joue.addEventListener('click', () => { defile = !defile; joue.setAttribute('aria-pressed', String(defile)); joue.setAttribute('aria-label', defile ? 'Arrêter l’heure' : 'Faire défiler l’heure'); joue.classList.toggle('stop', !defile); });
function monde(dt) {
  const pas = Math.min(dt, 0.1), n = Math.max(1, Math.ceil(pas / 0.034));
  for (let i = 0; i < n; i++) V.avance(pas / n, heure);
  if (defile) heure = (heure + dt / 10) % 24; // une journée en 4 minutes
  temps.value += dt;
}
function image(dt) { if (hote) { heure = hote.heure; defile = false; } monde(dt); heureDuJour(heure); hote ? hote.camera() : camera(dt); planter(); placer(); eclairer(); finale.dessiner(S, cam, { net: vue.d, maquette: hote ? 0 : suivi ? 0.35 : 0.75 * lisse(4.2, 5.4, Math.log(vue.d)) * (1 - lisse(6.3, 6.9, Math.log(vue.d))), nuit: nuit.value, astre: uCiel.astre.value, coul: soleil.color }); }
let der = 0, finesse = 1, lent = 0;
function boucle(t) {
  requestAnimationFrame(boucle);
  const dt = Math.min(0.25, (t - der) / 1000 || 0.016);
  der = t;
  // un téléphone qui peine : on dessine un peu moins fin
  lent = dt > 0.036 ? lent + 1 : Math.max(0, lent - 0.5);
  if (lent > 40 && finesse <= 0.85 && finale.niveau) { finale.niveau--; lent = 0; } // d'abord un peu moins de points, puis moins d'effets
  else if (lent > 40 && finesse > 0.55) { finesse *= 0.8; lent = 0; R.setPixelRatio(Math.min(devicePixelRatio, 2) * finesse); R.setSize(innerWidth, innerHeight, false); }
  if ((image.n = (image.n || 0) + 1) % 10 === 0) montreHeure();
  image(dt);
  if (hote) hote.fin(t);
}
montreHeure();
$('#charge').remove();
{ const b = $('#cams'), l = $('#liste'); b.addEventListener('click', () => { l.hidden = !l.hidden; b.setAttribute('aria-expanded', String(!l.hidden)); }); }
document.body.classList.add('pret');
if (essai) window.ESSAI = { formes, V, vue, cible, suivre, R, finale, image, S, infos: () => R.info.render, regle(o) { if (o.h !== undefined) heure = o.h; Object.assign(cible, o); Object.assign(vue, o); vol = null; if (o.el !== undefined) vue.fixe = true; }, touchePoint, sousDoigt, get heure() { return heure; }, tous };
else if (hote) { finale.niveau = 1; finesse = 0.75; R.setPixelRatio(Math.min(devicePixelRatio, 2) * finesse); R.setSize(innerWidth, innerHeight, false); hote.pret(); requestAnimationFrame(boucle); }
else { if (!doux && !navigator.webdriver) { Object.assign(vue, { d: 900, el: 0.34, az: -0.35, x: 60, z: 120 }); voler({ x: 150, z: -120, d: loinVille(), az: 0.5 }, 3.6); } requestAnimationFrame(boucle); } // (photographiée par le Direct : pas d’arrivée, son film de 3 s la rejouait en boucle) l’arrivée : on survole le Blavet, puis on plonge sur la ville
