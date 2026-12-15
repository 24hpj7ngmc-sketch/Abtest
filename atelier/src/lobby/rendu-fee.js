// [lobby/rendu-fee.js] (nouveau rendu de l'île d'essai, étapes 5 et 7) Le jour et la nuit, la féerie, le bord et le dessous de l'île.
// Le cycle (rnCycle) : une journée de 40 minutes, 25 de jour puis 15 de nuit, la même pour tous : elle se lit sur l'heure réelle (le temps modulo 40 min), rien ne passe par
// le réseau ni par la sauvegarde. Cinq ciels en fondu de 90 s (RN_AMB, lobby/rendu.js) : l'aube 0 à 3 min, le plein jour 3 à 17, l'heure dorée 17 à 22, le crépuscule féerique
// 22 à 25, la nuit de lune 25 à 40. Le soleil va d'est en ouest par le sud, la lune fait la même course la nuit ; les ombres suivent. Sur l'île d'essai, le cycle remplace
// le ciel fixe du palier. Outil DEV « Moment » (cycle, aube, jour, heure dorée, crépuscule, nuit) : pour les captures, dans le téléphone seulement.
// La féerie (bouton DEV « Féerie ») : les lueurs (lucioles or et turquoise, au crépuscule et la nuit, autour du joueur, surtout en forêt et près de l'eau), les cristaux
// (grappes à facettes, bleu glacé et violet, posées selon le terrain : près de l'eau, dans les forêts, sous le bord de l'île ; elles brillent plus fort le soir), les îlots
// suspendus au loin avec leurs chutes, les étoiles, l'aurore et l'astre à anneau (lobby/rendu.js). La nuit : les fenêtres et les lanternes (les parties lumineuses des modèles)
// brillent plus fort et prennent un halo.
// Le bord de l'île : des racines qui pendent sous le rebord, la brume au pied des chutes, une mer de nuages qui bouge et que le soleil éclaire.
const RN_DUREE = 2400,
  RN_JOUR = 1500,
  RN_FONDU = 90,
  RN_CYCLE = [
    ['aube', 0],
    ['jour', 180],
    ['doree', 1020],
    ['crepuscule', 1320],
    ['nuit', 1500]
  ],
  RN_MOMENTS = { aube: 90, jour: 600, doree: 1170, crepuscule: 1410, nuit: 1950 },
  RN_MOMNOM = {
    '': 'le cycle',
    aube: 'aube',
    jour: 'plein jour',
    doree: 'heure dorée',
    crepuscule: 'crépuscule',
    nuit: 'nuit'
  };
Object.assign(RN_AMB, {
  aube: {
    el: 0.16,
    sunCol: rnHex(0xffc9a0),
    sunI: 1.25,
    hemiSky: rnHex(0xc9d0ff),
    hemiGnd: rnHex(0x8a7f8a),
    hemiI: 0.7,
    cTop: [0.2, 0.33, 0.66],
    cMid: [0.56, 0.62, 0.86],
    cHor: [1.0, 0.78, 0.66],
    cSun: [1, 0.8, 0.6],
    cldLit: [1, 0.88, 0.8],
    cldDark: [0.5, 0.5, 0.7],
    cover: 0.45,
    fogCol: [0.86, 0.8, 0.86],
    fogSun: [1.2, 0.9, 0.7],
    fogD: 0.0019,
    fogH: 55,
    rayHaut: 0,
    seaLo: rnHex(0x9a96cc),
    seaHi: rnHex(0xfff2ea),
    seaGl: rnHex(0xffd2bc),
    tint: [1.01, 1, 1],
    expo: 1.12,
    sat: 1.08,
    kStar: 0.15,
    kAur: 0,
    pOn: 0.5,
    shal: [0.16, 0.6, 0.66],
    deep: [0.05, 0.28, 0.44]
  },
  nuit: {
    el: 0.6,
    sunCol: rnHex(0xb9c8ff),
    sunI: 0.85,
    hemiSky: rnHex(0x8fa0f0),
    hemiGnd: rnHex(0x4a4f80),
    hemiI: 0.62,
    cTop: [0.015, 0.03, 0.12],
    cMid: [0.05, 0.09, 0.27],
    cHor: [0.2, 0.24, 0.5],
    cSun: [0.5, 0.6, 1.0],
    cldLit: [0.5, 0.58, 0.9],
    cldDark: [0.08, 0.1, 0.25],
    cover: 0.3,
    fogCol: [0.16, 0.2, 0.42],
    fogSun: [0.4, 0.48, 0.85],
    fogD: 0.0013,
    fogH: 70,
    rayHaut: 0,
    seaLo: rnHex(0x1c2458),
    seaHi: rnHex(0x7f8fd0),
    seaGl: rnHex(0x58d8bc),
    tint: [0.97, 1, 1.06],
    expo: 1.35,
    sat: 1.1,
    kStar: 1.6,
    kAur: 1.0,
    pOn: 1,
    shal: [0.08, 0.3, 0.5],
    deep: [0.02, 0.08, 0.25]
  }
});
// ce que chaque ciel ajoute : nuit (fenêtres et lanternes), lue (les lueurs), cri (l'éclat des cristaux), disc (la couleur du disque du soleil ou de la lune)
for (const [k, n, l, c, d] of [
  ['aube', 0.25, 0.3, 0.6, [3.6, 3.0, 2.5]],
  ['jour', 0, 0, 0.3, [4, 3.7, 3.2]],
  ['doree', 0, 0.12, 0.5, [4, 3.3, 2.4]],
  ['crepuscule', 0.45, 1, 1, [4, 2.9, 2.5]],
  ['nuit', 1, 1, 1, [1.7, 1.8, 2.2]]
])
  Object.assign(RN_AMB[k], { nuit: n, lue: l, cri: c, disc: d });
const RNF = { sig: '', t: 0, st: 0, tour: 0, grp: null };
// l'heure du cycle, en secondes (0 = l'aube) ; l'outil DEV « Moment » la fige
function rnHeure() {
  if (RN.mes && RN.mes.h !== undefined) return RN.mes.h; // « Mesurer » : l'heure ne bouge pas pendant la mesure
  const m = rnOpts().mom;
  if (m && RN_MOMENTS[m] !== undefined) return RN_MOMENTS[m];
  return window.__rnHeure !== undefined ? window.__rnHeure : (Date.now() / 1000) % RN_DUREE;
}
// le moment de la journée en clair (la carte, l'outil DEV)
function rnMoment(t) {
  let n = 'nuit';
  for (const [k, s] of RN_CYCLE) if (t >= s) n = k;
  return n;
}
function rnMixAmb(A, B, k) {
  const O = {};
  for (const c in A) {
    const a = A[c],
      b = B[c];
    O[c] = Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
  }
  return O;
}
// l'ambiance à l'heure t : deux ciels en fondu, la course du soleil (ou de la lune) d'est en ouest
function rnCycle(t) {
  const N = RN_CYCLE.length,
    h = RN_FONDU / 2;
  let i = 0;
  for (let k = 0; k < N; k++) if (t >= RN_CYCLE[k][1]) i = k;
  const deb = RN_CYCLE[i][1],
    fin = i + 1 < N ? RN_CYCLE[i + 1][1] : RN_DUREE,
    ici = RN_AMB[RN_CYCLE[i][0]];
  let A;
  if (t > fin - h) A = rnMixAmb(ici, RN_AMB[RN_CYCLE[(i + 1) % N][0]], (t - (fin - h)) / (2 * h));
  else if (t < deb + h) A = rnMixAmb(RN_AMB[RN_CYCLE[(i + N - 1) % N][0]], ici, 0.5 + (t - deb) / (2 * h));
  else A = Object.assign({}, ici);
  // l'astre qui éclaire : le soleil le jour, la lune la nuit ; au passage de l'un à l'autre, la lumière baisse, l'astre touche l'horizon, puis l'autre se lève
  const jour = t < RN_JOUR,
    u = jour ? t / RN_JOUR : (t - RN_JOUR) / (RN_DUREE - RN_JOUR),
    bord = Math.min(jour ? Math.min(t, RN_JOUR - t) : Math.min(t - RN_JOUR, RN_DUREE - t), h) / h;
  A.az = -Math.PI / 2 - Math.PI * u;
  if (!jour) A.el = 0.22 + 0.5 * Math.sin(Math.PI * u);
  A.el = 0.03 + (A.el - 0.03) * bord;
  A.sunI *= bord;
  return A;
}
function rnAmbiance() {
  const ph = RN.photo;
  let A;
  if (ph) A = Object.assign({ az: 2.4 }, RN_AMB[ph.m] || RN_AMB.jour, ph);
  else A = rnCycle((RN.heure = rnHeure()));
  const so = !ph && RN_SOLEIL[rnOpts().sol || 0];
  if (so && so.length > 1 && A.nuit < 0.5) {
    A.az = LB.yaw + so[1];
    A.el = so[2];
  }
  if (!rnOpt('fee') || A.fee === 0) A.kStar = A.kAur = A.pOn = A.lue = 0;
  // (réponse du 12/12) l'astre à anneau à partir du palier 4 (comme avant), l'aurore au palier 6 seulement ; au palier 6, tout
  if (!palA(4)) A.pOn = 0;
  if (!palA(6)) A.kAur = 0;
  RN.A = A;
  const ce = Math.cos(A.el);
  RN.sun.set(-Math.sin(A.az) * ce, Math.sin(A.el), -Math.cos(A.az) * ce);
  return A;
}
// ---- les lueurs : des points qui flottent, deux couleurs ; ils restent autour du joueur (ceux qui sont trop loin se reposent ailleurs, peu à peu)
const RN_LUEUR_V = `attribute vec3 ph; uniform float t, k, ech; varying float vK;
void main(){ vec3 p = position + vec3(sin(t * 0.5 * ph.y + ph.x * 6.28) * 1.4, sin(t * 0.37 * ph.y + ph.x * 11.0) * 0.7, cos(t * 0.43 * ph.y + ph.x * 9.0) * 1.4);
  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  float tw = 0.55 + 0.45 * sin(t * 2.0 * ph.y + ph.x * 40.0); vK = tw * k;
  gl_PointSize = clamp(ph.z * (0.6 + 0.4 * tw) * ech / max(0.5, -mv.z), 1.5, 220.0); }`;
const RN_LUEUR_F = `uniform vec3 col; varying float vK;
void main(){ float d = length(gl_PointCoord - 0.5); float a = 1.0 - smoothstep(0.0, 0.5, d); gl_FragColor = vec4(col * a * a * vK, 1.0); }`;
function rnPoints(n, col, taille) {
  const g = new THREE.BufferGeometry(),
    P = new Float32Array(n * 3),
    H = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    P[i * 3 + 1] = -500;
    H[i * 3] = Math.random();
    H[i * 3 + 1] = 0.6 + Math.random() * 0.8;
    H[i * 3 + 2] = taille * (0.7 + Math.random() * 0.6);
  }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('ph', new THREE.BufferAttribute(H, 3));
  const m = new THREE.ShaderMaterial({
      uniforms: { t: RNF.uT, k: { value: 0 }, ech: RNF.uE, col: { value: new THREE.Vector3(col[0], col[1], col[2]) } },
      vertexShader: RN_LUEUR_V,
      fragmentShader: RN_LUEUR_F,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }),
    p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}
// l'eau est-elle tout près (à moins de 2 sommets de la grille) ?
function rnPresEau(x, z) {
  const W = EAU.W,
    i = Math.round((x + VH) / VC),
    j = Math.round((z + VH) / VC);
  if (i < 2 || j < 2 || i > VN - 2 || j > VN - 2) return false;
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (W[i + a + (j + b) * VW] > 0.05) return true;
  return false;
}
function rnLueursPoser(cam, tout) {
  for (const L of RNF.lueurs) {
    const P = L.geometry.getAttribute('position'),
      n = P.count,
      nb = tout ? n : 150;
    for (let q = 0; q < nb; q++) {
      const i = tout ? q : (RNF.tour + q) % n,
        dx = P.array[i * 3] - cam.position.x,
        dz = P.array[i * 3 + 2] - cam.position.z;
      if (!tout && P.array[i * 3 + 1] > -400 && dx * dx + dz * dz < 70 * 70) continue;
      let x = 0,
        z = 0;
      for (let e = 0; e < 3; e++) {
        const a = Math.random() * 6.2832,
          d = 4 + 62 * Math.pow(Math.random(), 0.8); // plus serrées près de soi
        x = cam.position.x + Math.cos(a) * d;
        z = cam.position.z + Math.sin(a) * d;
        if (Math.random() < 0.3 || packsDans(x, z) || rnPresEau(x, z)) break; // surtout dans les forêts et au bord de l'eau
      }
      P.array[i * 3] = x;
      P.array[i * 3 + 1] = Math.max(hAt(x, z), -0.7) + 0.3 + Math.pow(Math.random(), 1.6) * 7;
      P.array[i * 3 + 2] = z;
    }
    P.needsUpdate = true;
  }
  RNF.tour += 150;
}
// ---- fondre des formes en un seul maillage coloré par sommet (facettes : normales par triangle)
function rnFondre(L) {
  const P = [],
    C = [],
    v = new THREE.Vector3();
  for (const [g0, M, col] of L) {
    const g = g0.index ? g0.toNonIndexed() : g0,
      p = g.getAttribute('position'),
      c = g.getAttribute('color');
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (M) v.applyMatrix4(M);
      P.push(v.x, v.y, v.z);
      if (c) C.push(c.getX(i), c.getY(i), c.getZ(i));
      else C.push(col[0], col[1], col[2]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
}
const rnMat4 = (x, y, z, sx, sy, sz, rx, ry, rz) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)),
    new THREE.Vector3(sx, sy, sz)
  );
// ---- les îlots suspendus au loin : 8, fixes, tout autour de l'île, hors de l'île (roche en pointe, herbe, pins, une chute fine pour un sur deux, un cristal pour un sur trois)
const RN_CHUTE_V = `attribute float br; varying vec2 vUv; varying float vBr; void main(){ vUv = uv; vBr = br; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const RN_CHUTE_F = `varying vec2 vUv; varying float vBr; uniform float t;
float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1.,0.)), f.x), mix(hh(i+vec2(0.,1.)), hh(i+vec2(1.,1.)), f.x), f.y); }
void main(){ float a = nn(vec2(vUv.x * 5.0, vUv.y * 9.0 + t * 2.2)); float bd = smoothstep(0.0, 0.25, vUv.x) * (1.0 - smoothstep(0.75, 1.0, vUv.x));
  float ru = (0.3 + 0.45 * a) * bd * smoothstep(0.0, 0.12, vUv.y);
  // la brume au pied de la chute : un nuage rond et doux, qui respire
  float br = smoothstep(0.5, 0.05, length(vUv - 0.5)) * (0.22 + 0.16 * nn(vUv * 3.0 + vec2(t * 0.25, -t * 0.4)));
  gl_FragColor = vec4(vec3(1.0), mix(ru, br, vBr)); }`;
// un îlot (demande du 12/12 : « une vraie forme », plus un cône retourné) : un dessus aplati et bombé, d'où l'herbe déborde ; dessous, des strates de roche
// en surplomb (chaque couche dépasse de celle du dessous) qui se resserrent jusqu'à une pointe, le tout irrégulier (ni rond ni lisse). Le dessus est à y = 0.
function rnIlotGeo(R, k, prof) {
  const NS = 20,
    NK = 6, // les strates
    P = [],
    C = [],
    A = [],
    lobe = a =>
      1 +
      0.16 * Math.sin(2 * a + k * 1.7) +
      0.1 * Math.sin(3 * a + k * 0.9) +
      0.06 * Math.sin(5 * a + k * 2.3) +
      (pksHash(Math.round(a * 40), k, 7) - 0.5) * 0.07,
    H = R * prof,
    // les anneaux, de haut en bas : [hauteur, rayon, teinte]
    rings = [];
  for (let j = 0; j < NK; j++) {
    const t0 = j / NK,
      t1 = (j + 0.82) / NK,
      r0 = Math.pow(1 - t0, 0.75) * (j ? 0.93 : 1),
      r1 = Math.pow(1 - t1, 0.75) * 0.8,
      c = 0.5 - 0.035 * j + (j % 2 ? -0.07 : 0.04);
    rings.push([-H * Math.pow(t0, 1.15) - (j ? 0 : R * 0.05), r0, c], [-H * Math.pow(t1, 1.15), r1, c * 0.82]);
  }
  for (let a = 0; a < NS; a++) A.push((a / NS) * 6.2832);
  const pt = (ri, a) => {
      const g = rings[ri],
        w = lobe(A[a]) * (1 + (pksHash(a * 7 + ri * 3, k, 11) - 0.5) * 0.16 * Math.min(1, ri)),
        dy = (pksHash(a * 5 + ri, k, 13) - 0.5) * (H / NK) * 0.5 * Math.min(1, ri);
      return [Math.cos(A[a]) * R * g[1] * w, g[0] + dy, Math.sin(A[a]) * R * g[1] * w];
    },
    tri = (a, b, c, col) => {
      P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      for (let i = 0; i < 3; i++) C.push(col[0], col[1], col[2]);
    },
    roche = (c, h) => [c * (1.06 + h * 0.06), c * (0.95 + h * 0.04), c * 0.9];
  for (let ri = 0; ri < rings.length - 1; ri++)
    for (let a = 0; a < NS; a++) {
      const b = (a + 1) % NS,
        h = pksHash(a + ri * 31, k, 17),
        c = rings[ri][2] * (0.86 + h * 0.28),
        q = [pt(ri, a), pt(ri, b), pt(ri + 1, a), pt(ri + 1, b)];
      tri(q[0], q[1], q[2], roche(c, h));
      tri(q[1], q[3], q[2], roche(c * 0.93, h));
    }
  // la pointe : quelques blocs qui pendent
  const bas = [0, -H * 1.12, 0];
  for (let a = 0; a < NS; a++) tri(pt(rings.length - 1, a), pt(rings.length - 1, (a + 1) % NS), bas, roche(0.3, 0.5));
  // le dessus : bombé, et l'herbe qui déborde (un bord plus large que la roche, qui retombe en franges inégales)
  const haut = (f, a) => {
      const w = lobe(A[a]);
      return [
        Math.cos(A[a]) * R * f * w,
        R * 0.11 * (1 - f * f * 0.86) + (pksHash(a, k, 19) - 0.5) * R * 0.02 * f,
        Math.sin(A[a]) * R * f * w
      ];
    },
    vert = h => [0.33 + h * 0.1, 0.6 + h * 0.1, 0.25 + h * 0.05],
    som = [0, R * 0.12, 0];
  for (let a = 0; a < NS; a++) {
    const b = (a + 1) % NS,
      h = pksHash(a, k, 23);
    tri(som, haut(0.55, b), haut(0.55, a), vert(h));
    tri(haut(0.55, a), haut(0.55, b), haut(1.07, a), vert(h * 0.7));
    tri(haut(0.55, b), haut(1.07, b), haut(1.07, a), vert(h * 0.5 + 0.1));
    // la frange : elle retombe sur la roche, une dent sur deux plus longue
    const fr = (a2, long) => {
        const p = haut(1.07, a2);
        return [p[0] * 1.015, p[1] - R * (0.07 + long * 0.13), p[2] * 1.015];
      },
      la = pksHash(a, k, 29),
      lb = pksHash(b, k, 29);
    tri(haut(1.07, a), haut(1.07, b), fr(a, la), [0.27, 0.5, 0.2]);
    tri(haut(1.07, b), fr(b, lb), fr(a, la), [0.24, 0.46, 0.19]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}
function rnIlots(G) {
  const r = pksRnd(9173),
    L = [],
    F = [],
    cr = [],
    // les arbres des packs, dans leur version « de loin » (celle des tuiles lointaines de la forêt, sur la même image) : fondus en un seul maillage
    lib = typeof PKS === 'object' && PKS && PKS.lib ? PKS.lib : null,
    tu = lib && PKS.tuiles ? PKS.tuiles.find(U => U.loin) : null,
    noms = lib && tu ? Object.keys(lib).filter(n => lib[n] && lib[n].lointain && /Tree/.test(n)) : [],
    T = { P: [], N: [], U: [], I: [] };
  RNF.pos = []; // (le livre, lot 5) où sont les îlots [x, y du dessus, z, rayon] : le bateau volant du Port des nuages y va (lobby/expe-monde.js)
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * 6.2832 + 0.35 + (r() - 0.5) * 0.22,
      d = Math.max(RI + 130, 540) + (k % 2 ? 200 + r() * 200 : r() * 120),
      R = k % 2 ? 62 + r() * 36 : 42 + r() * 30,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d,
      y = 45 + r() * 190,
      sx = 1 + r() * 0.35,
      ry = r() * 6.283,
      M = rnMat4(x, y, z, sx, 1, 1, 0, ry, 0);
    L.push([rnIlotGeo(R, k, 1.15 + r() * 0.55), M]);
    RNF.pos.push([x, y, z, R * sx]);
    // un ou deux éclats de roche qui flottent à côté
    for (let e = 0; e < 1 + (k % 2); e++) {
      const b = r() * 6.283,
        Rs = R * (0.14 + r() * 0.1);
      L.push([
        rnIlotGeo(Rs, k * 7 + e + 40, 1.3),
        rnMat4(x + Math.cos(b) * R * 1.5, y - R * (0.3 + r() * 0.6), z + Math.sin(b) * R * 1.5, 1, 1, 1, 0, b, 0)
      ]);
    }
    const v = new THREE.Vector3();
    for (let i = 0; i < 6 + R / 6; i++) {
      const b = r() * 6.283,
        e = Math.sqrt(r()) * R * 0.78,
        f = e / R;
      v.set(Math.cos(b) * e, R * 0.11 * (1 - f * f * 0.86) - 0.3, Math.sin(b) * e).applyMatrix4(M);
      if (noms.length) {
        // un arbre des packs, un peu grandi (l'îlot est loin)
        const n = noms[Math.floor(r() * noms.length) % noms.length],
          g = lib[n].lointain,
          sc = lib[n].s * (1.5 + r() * 0.7),
          c = Math.cos(b),
          s = Math.sin(b),
          base = T.P.length / 3;
        for (let q = 0; q < g.P.length; q += 3) {
          T.P.push(
            v.x + (g.P[q] * c + g.P[q + 2] * s) * sc,
            v.y + g.P[q + 1] * sc,
            v.z + (-g.P[q] * s + g.P[q + 2] * c) * sc
          );
          T.N.push(g.N[q] * c + g.N[q + 2] * s, g.N[q + 1], -g.N[q] * s + g.N[q + 2] * c);
        }
        for (let q = 0; q < g.U.length; q++) T.U.push(g.U[q]);
        for (let q = 0; q < g.I.length; q++) T.I.push(base + g.I[q]);
      } else {
        const hp = 7 + r() * 9;
        L.push([
          new THREE.ConeGeometry(2.6 + r() * 1.6, hp, 7),
          rnMat4(v.x, v.y + hp / 2, v.z, 1, 1, 1),
          [0.2, 0.42 + r() * 0.08, 0.25]
        ]);
      }
    }
    // la chute : fine, du bord de l'herbe (côté île) jusque sous la pointe, et sa brume en bas
    if (k % 2 === 0) {
      const bx = x - Math.cos(a) * R * 1.02,
        bz = z - Math.sin(a) * R * 1.02,
        h = R * 2.6;
      F.push([bx, y - h / 2, bz, R * 0.05, h, Math.PI / 2 - a, 0]);
      F.push([bx, y - h, bz, R * 0.55, R * 0.5, Math.PI / 2 - a, 1], [bx, y - h, bz, R * 0.55, R * 0.5, -a, 1]);
    }
    if (k % 3 === 1) cr.push([x, y + R * 0.1, z, R * 0.1, R * 0.6]);
  }
  if (T.I.length) {
    const mt = new THREE.Mesh(pksGeo(T.P, T.N, T.U, T.I), tu.loin.material);
    mt.frustumCulled = false;
    G.add(mt);
  }
  const m = new THREE.Mesh(rnFondre(L), new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.frustumCulled = false;
  G.add(m);
  // les chutes : un ruban blanc qui coule, tourné vers l'île
  const gp = [],
    gu = [],
    gb = [];
  for (const [x, y, z, w, h, ry, br] of F) {
    const c = Math.cos(ry) * w * 0.5,
      s = -Math.sin(ry) * w * 0.5,
      q = [
        [x - c, y + h / 2, z - s, 0, 1],
        [x + c, y + h / 2, z + s, 1, 1],
        [x - c, y - h / 2, z - s, 0, 0],
        [x + c, y - h / 2, z + s, 1, 0]
      ];
    for (const i of [0, 2, 1, 1, 2, 3]) {
      gp.push(q[i][0], q[i][1], q[i][2]);
      gu.push(q[i][3], q[i][4]);
      gb.push(br);
    }
  }
  const gc = new THREE.BufferGeometry();
  gc.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
  gc.setAttribute('uv', new THREE.Float32BufferAttribute(gu, 2));
  gc.setAttribute('br', new THREE.Float32BufferAttribute(gb, 1));
  const ch = new THREE.Mesh(
    gc,
    new THREE.ShaderMaterial({
      uniforms: { t: RNF.uT },
      vertexShader: RN_CHUTE_V,
      fragmentShader: RN_CHUTE_F,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  ch.frustumCulled = false;
  G.add(ch);
  return cr;
}
// ---- les cristaux : une forme à facettes (un fût à six pans, une pointe), en lot, deux couleurs
function rnCristalGeo() {
  const g = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.5, 0),
      new THREE.Vector2(1, 0.16),
      new THREE.Vector2(0.82, 0.74),
      new THREE.Vector2(0.0001, 1)
    ],
    6
  ).toNonIndexed();
  g.computeVertexNormals();
  return g;
}
// où poser les grappes : selon le terrain qu'il y a (près de l'eau, dans les forêts), jamais sur un chemin, un bâtiment ou le sol peint ; et sous le bord de l'île, pointe en bas
function rnCristauxPlan() {
  const L = [],
    pas = 12, // (12/12 : 24 m avant) des grappes tout autour d'un lac, pas une seule, et plus souvent en forêt
    n = Math.ceil(RI / pas);
  for (let j = -n; j <= n; j++)
    for (let i = -n; i <= n; i++) {
      const h = pksHash(i, j, 63);
      // huit essais par case : le premier sert aussi aux forêts ; les suivants cherchent la rive (une bande étroite, qu'un seul tirage manquait presque toujours)
      for (let e = 0; e < 8; e++) {
        const x = (i + 0.1 + pksHash(i, j, 61 + e * 7) * 0.8) * pas,
          z = (j + 0.1 + pksHash(i, j, 62 + e * 7) * 0.8) * pas;
        if (Math.hypot(x, z) > RI - 10) continue;
        const y = hAt(x, z);
        if (palNeige(x, z)) continue;
        if (typeof l3Arbre === 'function' && !l3Arbre(x, z, 3)) continue; // pas de grappe dans un chantier « Bientôt » (le livre, lot 3)
        const q = Math.round((x + VH) / VC) + Math.round((z + VH) / VC) * VW,
          w = EAU.W[q],
          pied = w > 0.02 && w <= 0.6; // (12/12) les pieds dans l'eau, au ras de la rive : c'est là que sont les grappes des images de la commande
        if (PEINT[q] || w > 0.6 || (!pied && !(y > -0.72))) continue;
        const eau = pied || rnPresEau(x, z),
          foret = !e && packsDans(x, z);
        if (!((pied && h < 0.8) || (eau && h < 0.3) || (foret && h < 0.2))) continue;
        if (Math.abs(hAt(x + 2, z) - y) > (pied ? 5 : 3.2) || Math.abs(hAt(x, z + 2) - y) > (pied ? 5 : 3.2)) continue;
        if (payNearRoad(x, z, 2.5) || citProche(x, z, 8)) continue;
        if (save.vil.some(B => Math.hypot(B.x - x, B.z - z) < (rOf(B) > 1.5 ? rOf(B) : 2) + 4)) continue;
        L.push([x, y, z, 1 + pksHash(i, j, 64) * 0.6, pksHash(i, j, 65) < 0.5 ? 0 : 1]);
        break;
      }
    }
  return L;
}
function rnCristauxPoser(ilots, cam) {
  const D = new THREE.Object3D(),
    n = [0, 0],
    H = RNF.halos.geometry.getAttribute('position'),
    r = pksRnd(4242);
  let nh = 0;
  const un = (q, x, y, z, ep, hgt, rx, ry, rz) => {
      const im = RNF.cris[q];
      if (n[q] >= im.instanceMatrix.count) return;
      D.position.set(x, y, z);
      D.rotation.set(rx, ry, rz);
      D.scale.set(ep, hgt, ep);
      D.updateMatrix();
      im.setMatrixAt(n[q]++, D.matrix);
    },
    halo = (x, y, z) => {
      if (nh >= H.count) return;
      H.setXYZ(nh++, x, y, z);
    };
  // les grappes du sol : celles qui sont le plus près du joueur (110 au plus), reposées quand il s'éloigne (rnFeeTick)
  const cx = cam ? cam.position.x : 0,
    cz = cam ? cam.position.z : 0;
  RNF.plan
    .map(c => [c, Math.hypot(c[0] - cx, c[2] - cz)])
    .sort((a, b) => a[1] - b[1])
    .slice(0, 110)
    .forEach(([[x, y, z, gr, q]]) => {
      const r = pksRnd(1 + Math.floor(Math.abs(x * 7.3 + z * 13.7)));
      for (let i = 0; i < 6; i++) {
        // (la taille de la recette des images : la pièce du milieu est haute comme un arbre)
        const hgt = (i ? 1.2 + r() * 2.6 : 3.4 + r() * 2.6) * gr,
          ep = (0.2 + r() * 0.2) * gr,
          a = r() * 6.283,
          e = i ? 0.6 + r() * 1.3 : 0,
          px = x + Math.cos(a) * e * gr,
          pz = z + Math.sin(a) * e * gr;
        un(
          q,
          px,
          hAt(px, pz) - 0.25,
          pz,
          ep,
          hgt,
          (r() - 0.5) * (i ? 0.8 : 0.2),
          r() * 3,
          (r() - 0.5) * (i ? 0.8 : 0.2)
        );
      }
      halo(x, y + 2.6 * gr, z);
    });
  // sous le bord de l'île : pointe en bas, plus gros
  for (let k = 0; k < 34; k++) {
    const a = (k / 34) * 6.2832 + r() * 0.12,
      rr = RI - 4 - r() * 16,
      x = Math.cos(a) * rr,
      z = Math.sin(a) * rr,
      y = sousIle(rr) + 1.5,
      q = k % 2;
    for (let i = 0; i < 3; i++)
      un(
        q,
        x + (r() - 0.5) * 3,
        y,
        z + (r() - 0.5) * 3,
        0.7 + r() * 0.9,
        4 + r() * 7,
        Math.PI + (r() - 0.5) * 0.5,
        r() * 3,
        (r() - 0.5) * 0.5
      );
    if (k % 2) halo(x, y - 4, z);
  }
  // un grand cristal sur un îlot sur trois
  (ilots || []).forEach(([x, y, z, ep, hgt], k) => {
    un(k % 2, x, y, z, ep, hgt, 0, k, 0);
    halo(x, y + hgt * 0.5, z);
  });
  for (let q = 0; q < 2; q++) {
    RNF.cris[q].count = n[q];
    RNF.cris[q].instanceMatrix.needsUpdate = true;
  }
  for (let i = nh; i < H.count; i++) H.setXYZ(i, 0, -900, 0);
  H.needsUpdate = true;
  RNF.nc = n[0] + n[1];
}
// ---- les racines qui pendent sous le rebord de l'île, et la brume au pied des chutes (là où une rivière quitte l'île)
function rnRacines(G) {
  const g = new THREE.ConeGeometry(0.5, 1, 5, 5).toNonIndexed(),
    p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const t = 0.5 - p.getY(i); // 0 en haut (la souche), 1 en bas (la pointe : le cône est retourné)
    p.setXYZ(i, p.getX(i) + t * t * 0.9 + Math.sin(t * 9) * 0.06, -t, p.getZ(i) + Math.sin(t * 7) * 0.08);
  }
  g.computeVertexNormals();
  const im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0x4f3a2c }), 130),
    D = new THREE.Object3D(),
    r = pksRnd(77);
  for (let k = 0; k < 130; k++) {
    const a = (k / 130) * 6.2832 + r() * 0.05,
      rr = RI - 1.5 - r() * 11,
      L = 5 + r() * 17 * (0.4 + r() * 0.6);
    D.position.set(Math.cos(a) * rr, sousIle(rr) + 2.5, Math.sin(a) * rr);
    D.rotation.set(0, r() * 6.283, 0);
    D.scale.set(0.5 + L * 0.07, L, 0.5 + L * 0.07);
    D.updateMatrix();
    im.setMatrixAt(k, D.matrix);
  }
  im.frustumCulled = false;
  G.add(im);
}
function rnBrumes(G) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d'),
    gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.5, 'rgba(255,255,255,.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gr;
  c.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);
  RNF.brumes = [];
  for (const R of (PAY && PAY.riv) || []) {
    const q = R.pts && R.pts[R.pts.length - 1];
    // au pied des cascades : là où la rivière tombe de plus de 5 m d'un point au suivant (deux par rivière au plus)
    for (let k = 1, nb = 0; R.pts && k < R.pts.length && nb < 2; k++) {
      const a = R.pts[k - 1],
        b = R.pts[k],
        yb = hAt(b[0], b[1]);
      if (hAt(a[0], a[1]) - yb < 5) continue;
      nb++;
      for (let i = 0; i < 2; i++) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.3, depthWrite: false, fog: false })
        );
        sp.position.set(b[0], yb + 1.2 + i * 2.2, b[1]);
        sp.userData = { s: 5 + i * 3, ph: i * 2.1 + b[0] };
        G.add(sp);
        RNF.brumes.push(sp);
      }
    }
    if (!q || Math.hypot(q[0], q[1]) < RI - 30) continue; // seulement les rivières qui quittent l'île
    const k = (RI + 3) / (Math.hypot(q[0], q[1]) || 1);
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.3, depthWrite: false, fog: false })
      );
      s.position.set(q[0] * k, hAt(q[0], q[1]) - 5 - i * 7, q[1] * k);
      s.userData = { s: 9 + i * 5, ph: i * 1.7 + q[0] };
      G.add(s);
      RNF.brumes.push(s);
    }
  }
}
// ---- la mer de nuages : deux couches qui glissent l'une sur l'autre, éclairées par le soleil
const RN_MER_F = `varying vec3 vW; uniform float t; uniform vec3 fogCol, cLo, cHi, cGl, sunDir;
float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1.,0.)), f.x), mix(hh(i+vec2(0.,1.)), hh(i+vec2(1.,1.)), f.x), f.y); }
float f3(vec2 p){ return nn(p) * 0.55 + nn(p * 2.1 + 3.0) * 0.3 + nn(p * 4.3 + 7.0) * 0.15; }
void main(){ vec2 p = vW.xz * 0.008, w1 = vec2(t * 0.02, t * 0.008), w2 = vec2(-t * 0.011, t * 0.017);
  float a = f3(p + w1), b = f3(p * 2.3 + w2 + a * 0.7), v = a * 0.62 + b * 0.38;
  float vl = f3(p + w1 + normalize(sunDir.xz + 0.001) * 0.07) * 0.62 + b * 0.38;
  float lit = clamp(0.5 + (v - vl) * 5.0, 0.0, 1.0);
  vec3 col = mix(cLo, cHi, smoothstep(0.3, 0.72, v));
  col = mix(col * 0.8, col + cGl * 0.22, lit);
  col = mix(col, cGl, smoothstep(0.62, 0.9, v) * 0.4);
  col = mix(col, fogCol, smoothstep(160.0, 900.0, length(vW.xz)));
  gl_FragColor = vec4(col, 1.0); }`;
// ---- la fabrique (une fois, et quand l'île change de taille)
function rnFeeFaire() {
  if (RNF.grp && RNF.R === RI) return;
  if (RNF.grp) lob.remove(RNF.grp);
  RNF.R = RI;
  RNF.uT = RNF.uT || { value: 0 };
  RNF.uE = RNF.uE || { value: 400 };
  const G = (RNF.grp = new THREE.Group());
  G.name = 'rn_fee';
  RNF.loin = new THREE.Group(); // les îlots (hors du reflet de l'eau : trop loin)
  G.add(RNF.loin);
  RNF.cr = rnIlots(RNF.loin);
  rnRacines(G);
  rnBrumes(G);
  RNF.lueurs = [rnPoints(1300, [1.7, 1.45, 0.7], 0.42), rnPoints(800, [0.55, 1.6, 1.75], 0.36)];
  for (const L of RNF.lueurs) G.add(L);
  const gc = rnCristalGeo();
  RNF.cris = [
    [
      [0.55, 0.95, 1.0],
      [0.12, 0.6, 0.95]
    ],
    [
      [0.85, 0.7, 1.0],
      [0.6, 0.25, 1.05]
    ]
  ].map(([c, e]) => {
    const m = new THREE.MeshPhongMaterial({
      flatShading: true,
      shininess: 120,
      specular: 0xffffff,
      transparent: true,
      opacity: 0.86
    });
    m.color.setRGB(c[0], c[1], c[2]);
    m.emissive.setRGB(e[0], e[1], e[2]);
    const im = new THREE.InstancedMesh(gc, m, 480);
    im.count = 0;
    im.frustumCulled = false;
    im.userData.rnSans = true;
    G.add(im);
    return im;
  });
  RNF.halos = rnPoints(150, [0.2, 0.3, 0.55], 13);
  RNF.halos.geometry.getAttribute('ph').array.forEach((v, i, a) => {
    if (i % 3 === 1) a[i] = 0.25; // un halo ne bouge presque pas
  });
  G.add(RNF.halos);
  RNF.sig = '';
  // les îlots, les racines et la brume ne font pas d'ombre sur l'île (un îlot devant le soleil bas assombrirait tout un quartier)
  G.traverse(o => (o.userData.rnSans = 1));
  RNF.neuf = true;
}
// à chaque image (rnRegler)
function rnFeeTick(cam, dt) {
  const A = RN.A,
    on = rnOpt('fee') && !(RN.photo && RN.photo.fee === 0); // (une photo sans féerie : les images 1 à 5 de la commande)
  // la nuit : les parties lumineuses des modèles (fenêtres, lanternes, vitraux) brillent plus fort, elles prennent un halo
  const nk = 1 + 0.6 * (A.nuit || 0); // (15/12) 1 + 1,7 avant : les plaques et fenêtres devenaient des pavés blancs aveuglants
  for (const m of [K.MAT.g, MATI.g]) m.color.setScalar(nk);
  // la mer de nuages qui bouge
  if (!RNF.mer) {
    RNF.mer = lob.children.find(o => o.isMesh && o.material && o.material.uniforms === lcldU);
    if (RNF.mer) {
      RNF.mer0 = RNF.mer.material;
      RNF.merM = new THREE.ShaderMaterial({
        uniforms: Object.assign({ sunDir: { value: RN.sun } }, lcldU),
        vertexShader: SEA_V,
        fragmentShader: RN_MER_F
      });
    }
  }
  if (RNF.mer && RNF.mer.material !== RNF.merM) RNF.mer.material = RNF.merM;
  if (!on) {
    if (RNF.grp && RNF.grp.parent) lob.remove(RNF.grp);
    return;
  }
  rnFeeFaire();
  if (!RNF.grp.parent) lob.add(RNF.grp);
  RNF.uT.value = (RNF.uT.value + dt) % 3600;
  RNF.uE.value = (RN.H * 0.5) / Math.tan((cam.fov * Math.PI) / 360);
  // les cristaux : reposés quand le terrain ou le village change (la même signature que l'herbe haute)
  const dcr = RNF.crC ? Math.hypot(cam.position.x - RNF.crC[0], cam.position.z - RNF.crC[1]) : 1e9;
  if (RNF.sig !== RNH.sig || RNF.neuf || dcr > 40) {
    if (RNF.sig !== RNH.sig || !RNF.plan) RNF.plan = rnCristauxPlan();
    RNF.sig = RNH.sig;
    RNF.crC = [cam.position.x, cam.position.z];
    rnCristauxPoser(RNF.cr, cam);
  }
  const cri = A.cri === undefined ? 0.3 : A.cri;
  for (const im of RNF.cris) im.material.emissiveIntensity = 0.3 + 0.95 * cri;
  RNF.halos.material.uniforms.k.value = 0.25 + 1.1 * cri;
  RNF.halos.visible = true;
  // les lueurs
  const lue = A.lue || 0;
  for (const L of RNF.lueurs) {
    L.visible = lue > 0.02;
    L.material.uniforms.k.value = lue;
  }
  if (lue > 0.02 && ((RNF.st -= dt) <= 0 || RNF.neuf)) {
    RNF.st = 0.25;
    rnLueursPoser(cam, RNF.neuf || !RNF.lueursOn);
  }
  RNF.lueursOn = lue > 0.02;
  RNF.neuf = false;
  for (const s of RNF.brumes) {
    const u = s.userData,
      k = 1 + 0.12 * Math.sin(RNF.uT.value * 0.8 + u.ph);
    s.scale.set(u.s * k, u.s * k * 1.25, 1);
    s.material.opacity = 0.22 + 0.08 * Math.sin(RNF.uT.value * 0.6 + u.ph * 2);
  }
}
function rnFeeOter() {
  if (RNF.grp && RNF.grp.parent) lob.remove(RNF.grp);
  for (const m of [K.MAT.g, MATI.g]) m.color.setScalar(1);
  if (RNF.mer && RNF.mer0) RNF.mer.material = RNF.mer0;
}
// ---- (étape 10) les noms des lieux sur la grande carte (lobMini, lobby/carte.js) : ce qu'il y a sur cette île-là, pas une liste fixe. Seulement sur l'île d'essai.
function rnLieux() {
  const L = [];
  if (!rnIci()) return L;
  if (typeof planGOn === 'function' && planGOn()) {
    L.push(['Grand-Place', PLANG_PLACE[0], PLANG_PLACE[1]]);
    ['Forêt du nord', 'Forêt de l’est', 'Forêt de l’ouest'].forEach((n, i) => {
      const F = PLANG_FORETS[i];
      if (F) L.push([n, F[0], F[1]]);
    });
    for (const c of PLANG_COINS) if (pgVus().includes(c[3])) L.push([c[0], c[1], c[2]]);
  }
  if (PKS.on && PKS.zone) L.push(['La grande forêt', PKS.zone[0], PKS.zone[1]]);
  if (MASS.h > 3) L.push([palA(5) ? 'La montagne' : 'La colline', MASS.x, MASS.z]);
  // le lac : la plus grande étendue d'eau profonde (là où le joueur l'a mise, ou le lac du palier 4)
  if (typeof EAU === 'object' && EAU.W) {
    let n = 0,
      sx = 0,
      sz = 0;
    const b = EAU.bb;
    for (let j = Math.max(0, b[2]); j <= Math.min(VN, b[3]); j++)
      for (let i = Math.max(0, b[0]); i <= Math.min(VN, b[1]); i++) {
        const q = i + j * VW;
        if (EAU.W[q] > 0.4) {
          n++;
          sx += VPX[q];
          sz += VPZ[q];
        }
      }
    if (n >= 25) L.push(['Le lac', sx / n, sz / n]);
  }
  return L;
}
// ---- (étape 10) le moment de la journée en petit, à côté de la mini-carte : un soleil le jour, une lune la nuit
function rnMomentTick(dt) {
  let e = RNF.mom;
  const vu = RN.on && LB.on && !(typeof lobOv === 'function' && lobOv()) && !!$('mini') && !$('mini').hidden;
  if (!e) {
    if (!vu) return;
    e = RNF.mom = document.createElement('div');
    e.id = 'rnMom';
    e.style.cssText =
      'position:fixed;z-index:6;width:18px;height:18px;border-radius:50%;pointer-events:none;box-sizing:border-box;border:1.5px solid rgba(8,28,38,.85)';
    document.body.appendChild(e);
  }
  e.hidden = !vu;
  if (!vu || (RNF.momT = (RNF.momT || 0) - dt) > 0) return;
  RNF.momT = 1;
  const r = $('mini').getBoundingClientRect(),
    m = rnMoment(RN.heure === undefined ? rnHeure() : RN.heure),
    nuit = m === 'nuit';
  e.style.left = Math.round(r.right - 10) + 'px';
  e.style.top = Math.round(r.bottom - 14) + 'px';
  e.hidden = !r.width;
  // la lune : un croissant (un disque sombre décalé par-dessus un disque clair)
  e.style.background = nuit
    ? 'radial-gradient(circle at 68% 38%, #1b2452 0 46%, #e8eeff 48%)'
    : { aube: '#ffc9a0', jour: '#ffe27a', doree: '#ffb35a', crepuscule: '#ff9fb4' }[m];
  e.style.boxShadow = nuit ? '0 0 6px rgba(190,205,255,.8)' : '0 0 7px rgba(255,220,120,.9)';
  e.title = RN_MOMNOM[m];
}
