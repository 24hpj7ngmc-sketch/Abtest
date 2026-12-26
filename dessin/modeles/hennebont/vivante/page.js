// Hennebont vivante : la page qu'on regarde (3D, jour et nuit, tout ce qui bouge). Fabriquée par fabriquer.sh en un seul fichier HTML.
import * as THREE from 'three';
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
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 1, 6000);
S.fog = new THREE.Fog(0xcfe4ee, 700, 2600);
const nuit = { value: 0 }, allume = { value: 0 }, temps = { value: 0 };

// ---------------------------------------------------------------- la ville : le modèle du Direct, tel quel
const recette = MODELS['ville.hennebont'](), O = MODELS['ville.hennebont'].outils, V = VIE(null, O, {});
const lin = new THREE.Color();
const geo = c => {
  const g = new THREE.BufferGeometry(), C = c.c;
  for (let i = 0; i < C.length; i += 3) { lin.setRGB(C[i], C[i + 1], C[i + 2], THREE.SRGBColorSpace); C[i] = lin.r; C[i + 1] = lin.g; C[i + 2] = lin.b; }
  g.setAttribute('position', new THREE.BufferAttribute(c.p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(c.n, 3));
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  return g;
};
const cuit = recette.parts[0].b.bake({}), G = {};
for (const k in cuit.ch) G[k] = geo(cuit.ch[k]);
const mur = new THREE.MeshLambertMaterial({ vertexColors: true }), ville = new THREE.Mesh(G.m, mur);
ville.castShadow = ville.receiveShadow = true;
S.add(ville);
// les fenêtres : chacune a son heure (aR), elles s'allument le soir et s'éteignent peu à peu
const fenetre = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x9fb4c4 });
fenetre.onBeforeCompile = s => {
  s.uniforms.allume = allume;
  s.vertexShader = 'attribute float aR; varying float vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vR = aR;');
  s.fragmentShader = 'uniform float allume; varying float vR;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'float on = step(vR, allume); totalEmissiveRadiance += on * mix(vec3(1.0,.36,.07), vec3(1.0,.6,.24), fract(vR * 37.0)) * (.5 + .6 * fract(vR * 91.0));');
};
{
  const n = G.fen.attributes.position.count, a = new Float32Array(n), r = K.rng(12);
  for (let i = 0; i < n; i += 6) { const q = r() * 0.98 + 0.02; for (let j = 0; j < 6 && i + j < n; j++) a[i + j] = q; }
  G.fen.setAttribute('aR', new THREE.BufferAttribute(a, 1));
  const m = new THREE.Mesh(G.fen, fenetre);
  m.receiveShadow = true;
  S.add(m);
}
const horloge = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffd9a0, emissiveIntensity: 0 });
S.add(new THREE.Mesh(G.lum, horloge));
// l'eau : des vagues qui glissent
const eau = new THREE.MeshPhongMaterial({ color: 0x3d7f9e, shininess: 120, specular: 0xbfd6e2 });
{
  const p = G.eau.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 26; uv[i * 2 + 1] = p.getZ(i) / 26; }
  G.eau.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const n = 128, c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = n;
  const d = x.createImageData(n, n), h = (i, j) => { let s = 0; for (const [a, b, f, k] of [[1, 3, 0, 1], [-2, 5, 1.3, 0.7], [4, 7, 2.1, 0.5], [-5, 9, 0.4, 0.4], [9, 11, 3.3, 0.25], [-11, 6, 5, 0.25]]) s += k * Math.sin(((a * i + b * j) / n) * TAU + f); return s; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = (j * n + i) * 4, dx = h(i - 1, j) - h(i + 1, j), dy = h(i, j - 1) - h(i, j + 1); d.data[q] = 128 + dx * 60; d.data[q + 1] = 128 + dy * 60; d.data[q + 2] = 255; d.data[q + 3] = 255; }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  eau.normalMap = t;
  eau.normalScale.set(0.3, 0.3);
  const m = new THREE.Mesh(G.eau, eau);
  m.receiveShadow = true;
  S.add(m);
}
delete cuit.ch;

// ---------------------------------------------------------------- ce qui bouge : un dessin par espèce, une copie par être
const vif = (batt, brille) => {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    s.uniforms.temps = temps;
    s.vertexShader = 'attribute float aJ; attribute float aP; attribute float aV; uniform float temps;\n' + s.vertexShader
      .replace('#include <color_vertex>', 'vColor = vec4(color, 1.);\n#ifdef USE_INSTANCING_COLOR\n if (color.r > .998 && color.g > .998 && color.b > .998) vColor.rgb = instanceColor.rgb;\n#endif')
      .replace('#include <begin_vertex>', batt
        ? 'vec3 transformed = position; transformed.y += abs(position.x) * aJ * aV * sin(temps * 9. + aP) * .75;'
        : 'vec3 transformed = position; { float an = sin(aP) * .62 * aJ * aV; float h0 = ' + (brille || '0.86') + '; float dy = transformed.y - h0; transformed.y = h0 + dy * cos(an) + transformed.z * sin(an); transformed.z = transformed.z * cos(an) - dy * sin(an); }');
  };
  return m;
};
const formes = new Map();
function espece(nom, b, n, mat) {
  // les pièces qui balancent (jambe, aile) gardent leur sens dans aJ
  const P = [], C = [], No = [], J = [];
  const paq = new Map();
  for (const it of b.items) { const j = it.o.jambe || Math.abs(it.o.aile || 0) || 0; if (!paq.has(j)) paq.set(j, K.make(2)); paq.get(j).items.push(it); }
  for (const [j, q] of paq) for (const c of Object.values(q.bake({ jit: 0 }).ch)) { for (const v of c.p) P.push(v); for (const v of c.n) No.push(v); for (const v of c.c) C.push(v); for (let i = 0; i < c.p.length / 3; i++) J.push(j); }
  const g = geo({ p: new Float32Array(P), n: new Float32Array(No), c: new Float32Array(C) });
  g.setAttribute('aJ', new THREE.BufferAttribute(new Float32Array(J), 1));
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aV', new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.InstancedMesh(g, mat, n);
  m.frustumCulled = false;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  S.add(m);
  const f = { m, L: [] };
  formes.set(nom, f);
  return f;
}
const T = new THREE.Object3D(), co = new THREE.Color(), pioche = (L, t) => L[Math.floor(t * L.length * 0.9999)];
const roulant = vif(false), marcheur = vif(false), quadrupede = vif(false, '.34'), volant = vif(true);
for (const g of ['citadine', 'suv', 'utilitaire', 'bus']) { const L = V.voitures.filter(c => c.genre === g); if (L.length) { const f = espece(g, ETRES.voiture(g), L.length, roulant); f.L = L; f.teintes = ETRES.CARROS; } }
{
  const n = V.plan.gar.length, r = K.rng(4), f = espece('garees', ETRES.voiture('citadine'), n, roulant);
  V.plan.gar.forEach(([x, z, a], i) => { T.position.set(x / 10 + Math.sin(a / 100) * 1.3, V.sol(x / 10, z / 10) + 0.02, z / 10 + Math.cos(a / 100) * 1.3); T.rotation.set(0, a / 100, 0); T.updateMatrix(); f.m.setMatrixAt(i, T.matrix); f.m.setColorAt(i, co.set(pioche(ETRES.CARROS, r()))); });
  f.fixe = true;
}
const met = (nom, b, L, mat, teintes) => { if (!L.length) return; const f = espece(nom, b, L.length, mat); f.L = L; f.teintes = teintes; };
met('habitants', ETRES.habitant(), V.habitants, marcheur, ETRES.HABITS);
met('chiens', ETRES.chien(), V.animaux.filter(a => a.genre === 'chien'), quadrupede, ETRES.POILS);
met('chats', ETRES.chat(), V.animaux.filter(a => a.genre === 'chat'), quadrupede, ETRES.POILS);
for (const g of ['goeland', 'pigeon']) met(g, ETRES[g](), V.oiseaux.filter(o => o.genre === g), volant);
for (const g of ['cygne', 'canard']) met(g, ETRES.nageur(g), V.oiseaux.filter(o => o.genre === g), roulant);
for (const g of ['vedette', 'kayak']) met(g, ETRES.bateau(g), V.bateaux.filter(o => o.genre === g), roulant, ETRES.HABITS);
met('tetes', ETRES.train(true), V.train.filter(w => w.tete), roulant);
met('wagons', ETRES.train(false), V.train.filter(w => !w.tete), roulant);
for (const f of formes.values()) if (f.teintes && f.L.length) f.L.forEach((o, i) => f.m.setColorAt(i, co.set(pioche(f.teintes, o.teinte))));
// deux personnes sur un banc
{
  const f = espece('bancs', (() => { const b = K.make(2); b.add(K.box(1.7, 0.08, 0.45), { p: [0, 0.45, 0], c: 0x8a5a34 }); b.add(K.box(1.7, 0.4, 0.06), { p: [0, 0.75, -0.22], c: 0x8a5a34 }); for (const x of [0.7, -0.7]) b.add(K.box(0.08, 0.45, 0.4), { p: [x, 0.22, 0], c: 0x3b4650 }); return b; })(), V.plan.bancs.length, roulant);
  V.plan.bancs.forEach(([x, z], i) => { T.position.set(x / 10, V.haut(x / 10, z / 10), z / 10); T.rotation.set(0, i * 2.4, 0); T.updateMatrix(); f.m.setMatrixAt(i, T.matrix); });
  f.fixe = true;
}
const X = [0, 0, 0];
function placer() {
  for (const [nom, f] of formes) {
    if (f.fixe) continue;
    const aP = f.m.geometry.attributes.aP, aV = f.m.geometry.attributes.aV;
    f.L.forEach((o, i) => {
      T.position.set(o.x, o.y, o.z);
      T.rotation.set(0, o.ry, 0, 'YXZ');
      let k = o.vu ? o.taille || 1 : 0;
      if (o.yb !== undefined) T.rotation.x = Math.atan2(o.yb - o.y, o.lg);
      if (o.genre === 'train') { T.rotation.x = -0.007; if (o.i === 3) T.rotation.set(0.007, o.ry, 0, 'YXZ'); if ((o.i === 0) !== (TRsens() > 0)) T.rotation.y += Math.PI; }
      if (o.pique) T.rotation.x = o.pique * 0.7;
      if (o.genre === 'goeland') T.rotation.z = o.w > 0 ? 0.25 : -0.25;
      T.scale.setScalar(k);
      T.updateMatrix();
      f.m.setMatrixAt(i, T.matrix);
      aP.array[i] = o.ph || 0;
      aV.array[i] = o.vole !== undefined ? (o.vole ? (o.genre === 'goeland' ? clamp(Math.sin(temps.value * 0.35 + o.ph) * 1.6, 0.04, 0.6) : 1) : 0) : clamp((o.v || 0) / 1.2, 0, 1);
    });
    f.m.instanceMatrix.needsUpdate = aP.needsUpdate = aV.needsUpdate = true;
  }
}
let xTr = 0, sTr = 1;
function TRsens() { const w = V.train[0], y = V.train[1]; if (w.vu && y.vu) sTr = w.x > y.x ? 1 : -1; return sTr; }

// ---------------------------------------------------------------- les lumières de la nuit
const halo = (() => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.5)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const flaque = (coul, op) => new THREE.MeshBasicMaterial({ map: halo, color: coul, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false });
const plan1 = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const N3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const incline = (x, z, ry) => { const e = 2, n = N3.set(V.haut(x - e, z) - V.haut(x + e, z), 2 * e, V.haut(x, z - e) - V.haut(x, z + e)).normalize(); return q1.setFromUnitVectors(UP, n).multiply(q2.setFromAxisAngle(UP, ry)); };
const lampesParH = [4, 5.6, 7.5].map(h => { const L = V.lampes.filter(l => l.h === h); if (!L.length) return; const f = espece('lampe' + h, ETRES.lampadaire(h), L.length, roulant); f.fixe = true; L.forEach((l, i) => { T.position.set(l.x, l.y - 0.1, l.z); T.rotation.set(0, l.ry, 0); T.scale.setScalar(1); T.updateMatrix(); f.m.setMatrixAt(i, T.matrix); }); });
const mLampe = flaque(0xff9a3c, 0), pools = new THREE.InstancedMesh(plan1, mLampe, V.lampes.length), posL = new Float32Array(V.lampes.length * 3);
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

// ---------------------------------------------------------------- le ciel, le soleil, la lune, les étoiles, les nuages
const hemi = new THREE.HemisphereLight(0xdfeeff, 0x8f9a72, 1), soleil = new THREE.DirectionalLight(0xfff1d6, 2);
soleil.castShadow = true;
{ const c = soleil.shadow, n = Math.min(4096, R.capabilities.maxTextureSize); c.mapSize.set(n, n); Object.assign(c.camera, { left: -720, right: 720, top: 720, bottom: -720, near: 100, far: 2600 }); c.bias = -0.0006; c.normalBias = 0.9; }
S.add(hemi, soleil, soleil.target);
soleil.target.position.set(0, 10, 60);
const uCiel = { haut: { value: new THREE.Color() }, bas: { value: new THREE.Color() }, astre: { value: new THREE.Vector3(0, 1, 0) }, coul: { value: new THREE.Color() }, nuit };
const ciel = new THREE.Mesh(new THREE.SphereGeometry(4000, 24, 16), new THREE.ShaderMaterial({ uniforms: uCiel, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'varying vec3 d; uniform vec3 haut, bas, astre, coul; uniform float nuit; void main(){ vec3 n = normalize(d); vec3 c = mix(bas, haut, pow(clamp(n.y * 1.25 + .04, 0., 1.), .62)); float a = max(dot(n, astre), 0.); c += coul * (pow(a, 900.) * 5. + pow(a, 14.) * .32 * (1. - nuit)); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}' }));
S.add(ciel);
const etoiles = (() => { const n = 900, p = new Float32Array(n * 3), r = K.rng(77); for (let i = 0; i < n; i++) { const a = r() * TAU, h = 0.06 + r() * 0.94, q = Math.sqrt(1 - h * h); p.set([Math.cos(a) * q * 3500, h * 3500, Math.sin(a) * q * 3500], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const e = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); S.add(e); return e; })();
const mNuage = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }), nuages = (() => { const n = 60, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mNuage, n), r = K.rng(31); m.L = []; for (let i = 0; i < 12; i++) { const x = r() * 2600 - 1300, z = r() * 2600 - 1300, y = 330 + r() * 130; for (let j = 0; j < 5; j++) m.L.push([x + (j - 2) * 34 + r() * 16, y + r() * 10, z + r() * 34, 26 + r() * 26 - Math.abs(j - 2) * 6]); } m.frustumCulled = false; S.add(m); return m; })();
const CLES = [ // heure, ciel haut, ciel bas, lumière du ciel, force, soleil, force
  [0, 0x070d22, 0x1a2748, 0x6f88c8, 0.85, 0x9db8ff, 0.5], [5.4, 0x0b1430, 0x2a3558, 0x6f88c8, 0.85, 0x9db8ff, 0.45], [6.6, 0x3f5f9a, 0xf0a878, 0xb7b0c8, 0.95, 0xffa468, 1], [8, 0x4f93d6, 0xdfe6e4, 0xcfe2f6, 1.35, 0xffe2b8, 2.3], [13, 0x3d8ad8, 0xcfe6f2, 0xdcebff, 1.6, 0xfff4e0, 2.9], [18, 0x4b86c8, 0xf0dcc0, 0xd6dcec, 1.35, 0xffd9a0, 2.4], [20.2, 0x3a4f8c, 0xf58f5c, 0xb09cba, 0.95, 0xff8a4a, 1.3], [21.4, 0x101a3e, 0x3a3a62, 0x7080bc, 0.85, 0x9db8ff, 0.3], [24, 0x070d22, 0x1a2748, 0x6f88c8, 0.85, 0x9db8ff, 0.5]];
const cA = new THREE.Color(), cB = new THREE.Color(), dirS = new THREE.Vector3();
let ombreA = -99;
function heureDuJour(h) {
  let i = 0;
  while (h > CLES[i + 1][0]) i++;
  const a = CLES[i], b = CLES[i + 1], t = (h - a[0]) / (b[0] - a[0]), m = (k, c) => c.copy(cA.set(a[k])).lerp(cB.set(b[k]), t);
  m(1, uCiel.haut.value); m(2, uCiel.bas.value); m(3, hemi.color); m(5, soleil.color);
  hemi.intensity = a[4] + (b[4] - a[4]) * t;
  soleil.intensity = a[6] + (b[6] - a[6]) * t;
  S.fog.color.copy(uCiel.bas.value);
  nuit.value = 1 - lisse(5.8, 7.3, h) + lisse(19.6, 21.2, h);
  hemi.groundColor.set(0x8f9a72).lerp(cB.set(0x2a2c3c), nuit.value);
  // le soleil passe par le sud (+z) ; la nuit, la lune
  const lune = h < 6.2 || h > 20.9, u = lune ? (((h + 24 - 20.9) % 24) / 9.3) : (h - 6.2) / 14.7, an = Math.PI * u;
  dirS.set(Math.cos(an), Math.max(0.16, Math.sin(an) * 0.95), 0.55).normalize();
  soleil.position.copy(soleil.target.position).addScaledVector(dirS, 1300);
  uCiel.astre.value.copy(dirS);
  uCiel.coul.value.copy(soleil.color).multiplyScalar(lune ? 0.6 : 1);
  // de 18 h à minuit, les fenêtres s'allument puis s'éteignent
  allume.value = h > 12 ? 0.62 * lisse(18.3, 21.3, h) - 0.4 * lisse(22.3, 24, h) : 0.22 - 0.16 * lisse(0, 2.5, h) + 0.36 * lisse(5.6, 6.7, h) - 0.42 * lisse(7.3, 8.6, h);
  const n = nuit.value;
  mLampe.opacity = 0.5 * n; ampoules.material.opacity = n; phares.material.opacity = n; feux.material.opacity = 0.9 * n; mPh.opacity = 0.4 * n; horloge.emissiveIntensity = 0.9 * n; etoiles.material.opacity = n * n;
  spots.forEach((l, i) => (l.intensity = n * (i < 2 ? 130 : 80)));
  mNuage.opacity = 0.92 - 0.6 * n;
  R.toneMappingExposure = 0.92 + 0.35 * n;
  const cran = Math.round(h * 12);
  if (cran !== ombreA) { ombreA = cran; R.shadowMap.needsUpdate = true; }
}

// ---------------------------------------------------------------- la caméra : tourner, zoomer, se déplacer, suivre
const vue = { az: 0.5, el: 0.5, d: 620, x: 60, y: 15, z: -40, daz: 0 }, cible = { d: 620, x: 60, y: 15, z: -40 };
let suivi = null, touche = 0;
const P = new Map();
let geste = null;
const mes = () => { const p = [...P.values()], n = p.length; return n ? { n, x: p.reduce((a, q) => a + q.x, 0) / n, y: p.reduce((a, q) => a + q.y, 0) / n, e: n > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0, a: n > 1 ? Math.atan2(p[0].y - p[1].y, p[0].x - p[1].x) : 0 } : null; };
const c0 = R.domElement;
const glisse = (dx, dy) => { const k = (cible.d * 0.0016), s = Math.sin(vue.az), c = Math.cos(vue.az); cible.x = clamp(cible.x - (dx * c + dy * s) * k, -480, 480); cible.z = clamp(cible.z - (dy * c - dx * s) * k, -480, V.plan.z1 - 8); cible.y = V.haut(cible.x, cible.z) + 4; };
c0.addEventListener('pointerdown', e => { c0.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); geste = mes(); if (P.size === 1) touche = { x: e.clientX, y: e.clientY, t: performance.now() }; else touche = 0; vue.daz = 0; });
c0.addEventListener('pointermove', e => {
  if (!P.has(e.pointerId)) return;
  P.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const m = mes(), g = geste;
  if (m.n === g.n) {
    const dx = m.x - g.x, dy = m.y - g.y;
    if (m.n === 1 && !(e.shiftKey || e.buttons === 2)) { vue.az -= dx * 0.0055; vue.el = clamp(vue.el + dy * 0.0045, 0.06, 1.5); }
    else { if (m.n > 1) { cible.d = clamp((cible.d * g.e) / (m.e || 1), 9, 1500); let a = m.a - g.a; a = Math.atan2(Math.sin(a), Math.cos(a)); vue.az += a; } if (!suivi) glisse(dx, dy); }
  }
  if (touche && Math.hypot(m.x - touche.x, m.y - touche.y) > 8) touche = 0;
  geste = m;
});
const lache = e => { P.delete(e.pointerId); geste = mes(); if (touche && performance.now() - touche.t < 350 && e.type === 'pointerup') toucher(touche.x, touche.y); touche = 0; };
c0.addEventListener('pointerup', lache);
c0.addEventListener('pointercancel', lache);
c0.addEventListener('contextmenu', e => e.preventDefault());
c0.addEventListener('wheel', e => { e.preventDefault(); cible.d = clamp(cible.d * Math.exp(e.deltaY * 0.0012), 9, 1500); }, { passive: false });
addEventListener('keydown', e => { const k = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (k && e.target === document.body) { suivre(null); glisse(...k); } });
const pr = new THREE.Vector3();
const NOMS = { citadine: 'une voiture', suv: 'une voiture', utilitaire: 'une camionnette', bus: 'le bus', habitant: 'un habitant', chien: 'un chien', chat: 'un chat', goeland: 'un goéland', pigeon: 'un pigeon', cygne: 'un cygne', canard: 'un canard', train: 'le train', vedette: 'un bateau', kayak: 'un kayak' };
const DIST = { citadine: 26, suv: 26, utilitaire: 26, bus: 38, habitant: 11, chien: 9, chat: 9, goeland: 22, pigeon: 12, cygne: 12, canard: 9, train: 95, vedette: 30, kayak: 18 };
const tous = () => [...V.voitures, ...V.habitants, ...V.animaux, ...V.oiseaux, ...V.train.slice(0, 1), ...V.bateaux].filter(o => o.vu);
function toucher(x, y) {
  let m = null, md = 34;
  for (const o of tous()) { pr.set(o.x, o.y + 0.8, o.z).project(cam); if (pr.z > 1) continue; const d = Math.hypot(((pr.x + 1) / 2) * innerWidth - x, ((1 - pr.y) / 2) * innerHeight - y); if (d < md) (md = d), (m = o); }
  if (m) suivre(m);
}
function suivre(o) {
  suivi = o;
  vue.daz = 0;
  $('#suivi').textContent = o ? 'Tu suis ' + NOMS[o.genre] : '';
  for (const b of document.querySelectorAll('#suivre button')) b.setAttribute('aria-pressed', String(o ? (b.dataset.g || '').split(' ').includes(o.genre) : b.dataset.g === ''));
  if (o) { cible.d = DIST[o.genre]; vue.el = Math.min(vue.el, 0.42); }
}
for (const b of document.querySelectorAll('#suivre button')) b.addEventListener('click', () => {
  const g = b.dataset.g;
  if (!g) { suivre(null); Object.assign(cible, { d: innerWidth < innerHeight ? 760 : 620, x: 60, y: 15, z: -40 }); vue.el = 0.5; vue.daz = 0.03; return; }
  let L = tous().filter(o => g.split(' ').includes(o.genre) && o !== suivi);
  // plutôt près du centre, et jamais deux fois le même
  if (g === 'train' && !L.length) { $('#suivi').textContent = 'Le train arrive bientôt'; return; }
  if (g !== 'train') L = L.sort((a, b) => Math.hypot(a.x - 120, a.z + 150) - Math.hypot(b.x - 120, b.z + 150)).slice(0, 30);
  if (L.length) suivre(L[Math.floor(Math.random() * L.length)]);
});
function camera(dt) {
  if (suivi) {
    if (!suivi.vu) suivre(null);
    else { if (Math.hypot(suivi.x - cible.x, suivi.z - cible.z) > 60 && suivi.saut) suivi.saut = 0; cible.x = suivi.x; cible.y = suivi.y + (suivi.genre === 'train' ? 3 : 1.2); cible.z = suivi.z; }
  }
  const k = 1 - Math.exp(-dt * (suivi ? 5 : 7));
  for (const q of ['x', 'y', 'z', 'd']) vue[q] += (cible[q] - vue[q]) * k;
  vue.az += vue.daz * dt;
  const ce = Math.cos(vue.el), x = vue.x + Math.sin(vue.az) * ce * vue.d, z = vue.z + Math.cos(vue.az) * ce * vue.d;
  let y = vue.y + Math.sin(vue.el) * vue.d;
  if (Math.abs(x) < 480 && z > -480 && z < V.plan.z1 - 8) y = Math.max(y, V.haut(x, z) + 2);
  cam.position.set(x, y, z);
  cam.near = clamp(vue.d * 0.03, 0.4, 8);
  cam.lookAt(vue.x, vue.y, vue.z);
  cam.updateProjectionMatrix();
  ciel.position.copy(cam.position);
  etoiles.position.set(cam.position.x, 0, cam.position.z);
}
function taille() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, essai ? 1 : 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 52 : 42; cam.updateProjectionMatrix(); for (const p of [ampoules, phares, feux]) p.material.sizeAttenuation = true; }
addEventListener('resize', taille);
taille();
if (innerWidth < innerHeight) cible.d = vue.d = 760;

// ---------------------------------------------------------------- l'heure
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
  eau.normalMap.offset.set(temps.value * 0.006, temps.value * 0.011);
  nuages.L.forEach(([x, y, z, s], i) => { T.position.set(((x + temps.value * 2.4 + 1300) % 2600) - 1300, y, z); T.rotation.set(0, i, 0); T.scale.set(s, s * 0.55, s); T.updateMatrix(); nuages.setMatrixAt(i, T.matrix); });
  nuages.instanceMatrix.needsUpdate = true;
}
function image(dt) { monde(dt); heureDuJour(heure); placer(); eclairer(); camera(dt); R.render(S, cam); }
let der = 0, finesse = 1, lent = 0;
function boucle(t) {
  requestAnimationFrame(boucle);
  const dt = Math.min(0.25, (t - der) / 1000 || 0.016);
  der = t;
  // un téléphone qui peine : on dessine un peu moins fin
  lent = dt > 0.036 ? lent + 1 : Math.max(0, lent - 0.5);
  if (lent > 50 && finesse > 0.55) { finesse *= 0.8; lent = 0; R.setPixelRatio(Math.min(devicePixelRatio, 2) * finesse); R.setSize(innerWidth, innerHeight, false); }
  if ((image.n = (image.n || 0) + 1) % 10 === 0) montreHeure();
  image(dt);
}
montreHeure();
$('#charge').remove();
document.body.classList.add('pret');
if (essai) window.ESSAI = { V, vue, cible, suivre, R, image, S, infos: () => R.info.render, regle(o) { if (o.h !== undefined) heure = o.h; Object.assign(cible, o); Object.assign(vue, o); }, get heure() { return heure; }, tous };
else { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) vue.daz = 0.03; requestAnimationFrame(boucle); }
