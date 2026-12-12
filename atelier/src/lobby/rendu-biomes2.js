// (nouveau rendu, bloc D) LES AUTRES BIOMES : la cerisaie, le bosquet d'automne, le bosquet de brume, le champ de lavande, le champ de tournesols,
// le mas de pierre. Le moteur (roue, Marteau, liste gardée sur l'appareil) et la rizière sont dans lobby/rendu-biomes.js.
// Tout est fait avec les modèles des packs (arbres, buissons, rochers, fleurs : recolorés par plante, avec leurs versions moyenne et « de
// loin ») et les pièces du kit médiéval ; ce qui manque est fait en code dans les images des packs (l'image des fleurs pour les champs).
// ---- outils communs
const bioHz = (B, i, s) => pksHash(Math.round(B.x * 3) + i * 7, Math.round(B.z * 3) - i * 3, s);
// des points au hasard dans le biome (entre r0 et r1 fois son rayon), à plus de « ecart » les uns des autres, hors des chemins : [x, z, n°]
function bioSemis(B, n, ecart, graine, r0, r1, pris) {
  const L = [];
  for (let e = 0; L.length < n && e < n * 16; e++) {
    const r = B.R * (r0 + (r1 - r0) * Math.sqrt(bioHz(B, e, graine))),
      a = bioHz(B, e, graine + 1) * 6.2832,
      x = B.x + Math.sin(a) * r,
      z = B.z + Math.cos(a) * r;
    if (L.some(p => Math.hypot(p[0] - x, p[1] - z) < ecart)) continue;
    if (pris && pris.some(p => Math.hypot(p[0] - x, p[1] - z) < ecart * 0.7 + (p[2] || 0))) continue;
    L.push([x, z, e]);
  }
  return L;
}
// une plante des packs (pour rnmNiveaux, lobby/rendu-modeles.js) : sa taille (ech fois celle du jeu, à ±15 %), sa couleur (à ±15 % de lumière)
function bioPlante(B, k, p, graine, ech, col, o) {
  const lum = 0.85 + 0.3 * bioHz(B, p[2], graine + 2);
  return Object.assign(
    {
      k,
      x: p[0],
      z: p[1],
      y: hAt(p[0], p[1]) - 0.05,
      ry: bioHz(B, p[2], graine + 3) * 6.2832,
      s: PKS.lib[k].s * ech * (0.85 + 0.3 * bioHz(B, p[2], graine + 4)),
      col: col ? new THREE.Color(col[0] * lum, col[1] * lum, col[2] * lum) : null,
      site: B
    },
    o
  );
}
const bioChoix1 = (B, T, p, graine) => T[Math.floor(bioHz(B, p[2], graine) * T.length) % T.length];
// toutes les plantes d'un biome, en lots par espèce et par niveau ; les troncs et les rochers arrêtent le joueur (B.obs)
function bioPlanter(B, G, L) {
  if (!L.length) return 0;
  B.plantes = rnmNiveaux(L, G, B);
  let tri = 0;
  for (const t of L) {
    const e = PKS.lib[t.k];
    tri += e.moyen ? e.moyen.tri : e.tri; // (ce qu'on voit le plus souvent : la version moyenne)
    if (/Tree/.test(t.k)) B.obs.push([t.x, t.z, 0.45]);
    else if (/Rock/.test(t.k)) B.obs.push([t.x, t.z, Math.max(0.5, ((e.bb[3] - e.bb[0]) / 2) * t.s * 0.7)]);
  }
  return tri;
}
// ---- un tapis au sol : il suit le terrain, sa couleur est écrite point par point (glsl : c la couleur, a l'opacité ; u la place dans le
// biome en mètres, tournée comme lui ; p la place dans le monde ; bn le bruit doux, bh le hasard), il se fond dans le sol au bord
const BIO_BRUIT = `float bh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(bh(i), bh(i+vec2(1.,0.)), f.x), mix(bh(i+vec2(0.,1.)), bh(i+vec2(1.,1.)), f.x), f.y); }
// des taches rondes semées au hasard (pétales, feuilles mortes) : 1 dans une tache ; g la taille des cases, d la part de cases prises
float semis(vec2 p, float g, float d, out float id){ vec2 q = p * g, i = floor(q); id = bh(i + 3.1);
  vec2 f = fract(q) - 0.5 - (vec2(bh(i), bh(i + 7.3)) - 0.5) * 0.55; float an = id * 6.28; f = vec2(cos(an) * f.x - sin(an) * f.y, sin(an) * f.x + cos(an) * f.y);
  return (1.0 - smoothstep(0.16, 0.24, length(f * vec2(1.0, 1.7)))) * step(1.0 - d, bh(i + 1.7)); }`;
function bioTapis(B, G, cle, glsl, o) {
  o = o || {};
  const R = B.R * (o.r || 1),
    c = o.c || 1,
    n = Math.ceil((2 * R) / c),
    N = n + 1,
    pos = new Float32Array(N * N * 3),
    aw = new Float32Array(N * N),
    au = new Float32Array(N * N * 2),
    idx = [],
    cr = Math.cos(B.r),
    sr = Math.sin(B.r);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = B.x - R + (i * 2 * R) / n,
        z = B.z - R + (j * 2 * R) / n,
        k = i + j * N,
        t = Math.max(0, Math.min(1, (1 - Math.hypot(x - B.x, z - B.z) / R) / (o.bord || 0.22)));
      pos[k * 3] = x;
      pos[k * 3 + 1] = hAt(x, z) + 0.07;
      pos[k * 3 + 2] = z;
      aw[k] = t * t * (3 - 2 * t);
      au[k * 2] = cr * (x - B.x) - sr * (z - B.z);
      au[k * 2 + 1] = sr * (x - B.x) + cr * (z - B.z);
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const K = [i + j * N, i + 1 + j * N, i + (j + 1) * N, i + 1 + (j + 1) * N];
      if (K.every(k => aw[k] <= 0)) continue;
      idx.push(K[0], K[2], K[1], K[1], K[2], K[3]);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('bioW', new THREE.BufferAttribute(aw, 1));
  g.setAttribute('bioU', new THREE.BufferAttribute(au, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  const m = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1.5,
    polygonOffsetUnits: -1.5
  });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float bioW;\nattribute vec2 bioU;\nvarying float vBioW;\nvarying vec2 vBioU;\nvarying vec2 vBioP;'
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvBioW = bioW;\nvBioU = bioU;\nvBioP = position.xz;'
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying float vBioW;\nvarying vec2 vBioU;\nvarying vec2 vBioP;\n' + BIO_BRUIT
      )
      .replace(
        '#include <color_fragment>',
        '{ vec2 u = vBioU, p = vBioP; vec3 c = vec3(0.0); float a = 1.0;\n' +
          glsl +
          '\ndiffuseColor = vec4(c, a * vBioW); }'
      );
  };
  m.customProgramCacheKey = () => 'bioTapis' + cle;
  const M = new THREE.Mesh(g, m);
  M.receiveShadow = true;
  M.userData.rnSans = 1;
  M.renderOrder = 1;
  G.add(M);
  return idx.length / 3;
}
// ---- ce qui tombe (pétales, feuilles) : des points qui descendent en tournant, de la cime (H) au sol, sans fin
const BIO_PET_V = `attribute vec3 ph; uniform float t, ech, H; varying float vA; varying float vR; varying float vT;
void main(){ float f = fract(t * 0.04 * ph.y + ph.x);
  vec3 p = position + vec3(sin(t * 0.6 * ph.y + ph.x * 31.0) * 0.9 + f * 1.8, H * (1.0 - f) * (0.6 + 0.4 * fract(ph.x * 7.0)), cos(t * 0.5 * ph.y + ph.x * 17.0) * 0.9);
  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  vA = smoothstep(0.0, 0.08, f) * (1.0 - smoothstep(0.93, 1.0, f)); vR = t * 1.3 * ph.y + ph.x * 50.0; vT = fract(ph.x * 13.0);
  gl_PointSize = clamp(ph.z * ech / max(0.5, -mv.z), 1.0, 40.0); }`,
  BIO_PET_F = `uniform vec3 col, col2; uniform float lum; varying float vA; varying float vR; varying float vT;
void main(){ vec2 q = gl_PointCoord - 0.5; float c = cos(vR), s = sin(vR); q = vec2(c * q.x - s * q.y, s * q.x + c * q.y); q.y *= 1.8 + 0.9 * sin(vR * 0.7);
  if (length(q) > 0.5) discard; gl_FragColor = vec4(mix(col, col2, vT) * lum * (0.85 + 0.4 * q.x), vA); }`;
function bioTombe(B, G, n, col, col2, H, taille) {
  const g = new THREE.BufferGeometry(),
    P = new Float32Array(n * 3),
    Q = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = B.R * 0.85 * Math.sqrt(bioHz(B, i, 61)),
      a = bioHz(B, i, 62) * 6.2832,
      x = B.x + Math.sin(a) * r,
      z = B.z + Math.cos(a) * r;
    P[i * 3] = x;
    P[i * 3 + 1] = hAt(x, z) + 0.1;
    P[i * 3 + 2] = z;
    Q[i * 3] = bioHz(B, i, 63);
    Q[i * 3 + 1] = 0.6 + 0.8 * bioHz(B, i, 64);
    Q[i * 3 + 2] = taille * (0.7 + 0.6 * bioHz(B, i, 65));
  }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('ph', new THREE.BufferAttribute(Q, 3));
  const p = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: {
        t: RN.uT,
        ech: BIO.uE,
        lum: BIO.uL,
        H: { value: H },
        col: { value: new THREE.Vector3(col[0], col[1], col[2]) },
        col2: { value: new THREE.Vector3(col2[0], col2[1], col2[2]) }
      },
      vertexShader: BIO_PET_V,
      fragmentShader: BIO_PET_F,
      transparent: true,
      depthWrite: false
    })
  );
  p.frustumCulled = false;
  p.renderOrder = 3;
  G.add(p);
}
// ---- les lucioles (la nuit) : les points lumineux de la féerie (lobby/rendu-fee.js), semés dans le biome, entre 0,5 et 3 m du sol
function bioLucioles(B, G, n, col, taille) {
  const g = new THREE.BufferGeometry(),
    P = new Float32Array(n * 3),
    Q = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = B.R * 0.9 * Math.sqrt(bioHz(B, i, 71)),
      a = bioHz(B, i, 72) * 6.2832,
      x = B.x + Math.sin(a) * r,
      z = B.z + Math.cos(a) * r;
    P[i * 3] = x;
    P[i * 3 + 1] = hAt(x, z) + 0.5 + 2.5 * bioHz(B, i, 73);
    P[i * 3 + 2] = z;
    Q[i * 3] = bioHz(B, i, 74);
    Q[i * 3 + 1] = 0.6 + 0.8 * bioHz(B, i, 75);
    Q[i * 3 + 2] = taille * (0.7 + 0.6 * bioHz(B, i, 76));
  }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('ph', new THREE.BufferAttribute(Q, 3));
  const p = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: { t: RN.uT, k: BIO.uN, ech: BIO.uE, col: { value: new THREE.Vector3(col[0], col[1], col[2]) } },
      vertexShader: RN_LUEUR_V,
      fragmentShader: RN_LUEUR_F,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  p.frustumCulled = false;
  p.renderOrder = 4;
  G.add(p);
}
// ---- la brume basse : des nappes douces couchées près du sol, qui dérivent lentement ; elles prennent la couleur de l'air du moment
function bioBrume(B, G, n, places) {
  if (!BIO.brumeT) {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 64;
    const c = cv.getContext('2d'),
      gr = c.createRadialGradient(64, 32, 0, 64, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.45, 'rgba(255,255,255,.5)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.setTransform(2, 0, 0, 1, -64, 0);
    c.fillStyle = gr;
    c.fillRect(0, 0, 128, 64);
    BIO.brumeT = new THREE.CanvasTexture(cv);
  }
  B.brume = [];
  const mats = [0, 1, 2].map(
    () => new THREE.SpriteMaterial({ map: BIO.brumeT, transparent: true, opacity: 0.2, depthWrite: false, fog: false })
  );
  for (let i = 0; i < n; i++) {
    const r = B.R * 0.8 * Math.sqrt(bioHz(B, i, 51)),
      a = bioHz(B, i, 52) * 6.2832,
      Q = places && places[i], // (la chute donne les places de ses embruns : [x, y, z, taille])
      x = Q ? Q[0] : B.x + Math.sin(a) * r,
      z = Q ? Q[2] : B.z + Math.cos(a) * r,
      s = Q ? Q[3] : (5 + 5 * bioHz(B, i, 53)) * Math.min(1.3, B.R / 13),
      sp = new THREE.Sprite(mats[i % 3]);
    // (le bas de la nappe reste au-dessus du sol : pas de bord coupé net par le terrain)
    sp.position.set(
      x,
      Q
        ? Q[1]
        : Math.max(hAt(x, z), hAt(x + 3, z), hAt(x - 3, z), hAt(x, z + 3), hAt(x, z - 3)) +
            s * 0.3 +
            0.1 +
            0.5 * bioHz(B, i, 54),
      z
    );
    sp.scale.set(s * (Q ? 1.5 : 2.4), s * (Q ? 1 : 0.6), 1);
    sp.userData = { x, z, ph: bioHz(B, i, 55) * 6.28, rnSans: 1, k: Q ? 0.35 : 1 };
    sp.renderOrder = 3;
    G.add(sp);
    B.brume.push(sp);
  }
  B.brumeM = mats;
}
// ---- à chaque image : les niveaux des plantes, la brume qui dérive, la lumière des pétales, les lucioles de la nuit
function bioVie(cam, dt) {
  const nuit = Math.min(1, (RN.A.nuit || 0) * 1.5);
  BIO.uE.value = (RN.H * 0.5) / Math.tan((cam.fov * Math.PI) / 360);
  BIO.uL.value = 1 - 0.72 * nuit;
  BIO.uN.value = nuit;
  BIO.uA.value = 0.5 * (1 - nuit) * (1 - nuit);
  if (typeof RNM !== 'undefined' && RNM.mat) RNM.mat.on.emissiveIntensity = 2.6 * nuit;
  const t = RN.uT.value;
  for (const B of BIO.L) {
    if (B.plantes) rnmArbresTick(cam, B.plantes);
    if (B.brume) {
      const f = lob.fog ? lob.fog.color : null;
      B.brumeM.forEach((m, i) => {
        if (f) m.color.setRGB(0.55 + 0.45 * f.r, 0.57 + 0.43 * f.g, 0.6 + 0.4 * f.b);
        m.opacity = (0.34 + 0.08 * Math.sin(t * 0.21 + i * 2.1)) * (1 - 0.3 * nuit);
      });
      for (const s of B.brume) {
        s.position.x = s.userData.x + Math.sin(t * 0.07 + s.userData.ph) * 2.2 * s.userData.k;
        s.position.z = s.userData.z + Math.cos(t * 0.05 + s.userData.ph * 1.7) * 2.2 * s.userData.k;
      }
    }
    if (B.lod) {
      const d = Math.hypot(cam.position.x - B.x, cam.position.z - B.z),
        p = d < (B.lod.pres.visible ? 64 : 56);
      B.lod.pres.visible = p;
      B.lod.loin.visible = !p;
    }
  }
}
// ================= LES BOSQUETS =================
// le nombre d'arbres d'un bosquet : un par carré de « pas » mètres de côté, dans les trois quarts du rayon
const bioNb = (B, pas) => Math.max(3, Math.round((B.R * B.R * 1.7) / (pas * pas)));
// la cerisaie : des cerisiers en fleurs (les arbres des packs, en rose), des buissons fleuris, les pétales au sol et dans l'air
function bioCerisaie(B, G) {
  const A = bioSemis(B, bioNb(B, 6.2), 4.6, 11, 0.08, 0.8),
    L = A.map(p =>
      bioPlante(B, bioChoix1(B, ['NormalTree_1', 'NormalTree_2'], p, 12), p, 13, 0.5, bioChoix1(B, RNM_ROSE, p, 14))
    ),
    pris = A.map(p => [p[0], p[1], 1.2]);
  for (const p of bioSemis(B, Math.round(bioNb(B, 6.2) * 0.6), 2.6, 15, 0.1, 0.86, pris))
    L.push(bioPlante(B, bioChoix1(B, ['Bush_Flowers', 'Bush_Small', 'Bush'], p, 16), p, 17, 0.8, [1, 0.72, 0.82]));
  for (const p of bioSemis(B, Math.max(2, Math.round(bioNb(B, 6.2) * 0.35)), 3, 18, 0.2, 0.8, pris))
    L.push(bioPlante(B, 'Flower_1_Clump', p, 19, 1.3, null, { pres: 26 }));
  let tri = bioPlanter(B, G, L);
  // au sol : l'herbe rase, des plaques de pétales roses (plus serrées par endroits)
  tri += bioTapis(
    B,
    G,
    'cer',
    `float id, id2, m = smoothstep(0.3, 0.72, bn(p * 0.28)), d = 0.3 + 0.65 * m;
    float s = max(semis(p, 3.4, d, id), semis(p + 3.7, 2.3, d * 0.7, id2));
    c = mix(vec3(1.0, 0.62, 0.76), vec3(1.0, 0.84, 0.9), id); a = max(s * 0.96, m * 0.34 * (0.6 + 0.4 * bn(p * 2.3)));`
  );
  bioTombe(B, G, Math.round(bioNb(B, 6.2) * 22), [1, 0.7, 0.8], [1, 0.88, 0.92], 6.5, 0.17);
  return tri;
}
const BIO_ROUX = [
  [0.78, 0.42, 0.12],
  [0.66, 0.28, 0.1],
  [0.82, 0.56, 0.16]
];
// le bosquet d'automne : des érables et des bouleaux rouges, orange et or, des buissons roux, les feuilles mortes au sol et dans l'air
function bioAutomne(B, G) {
  const A = bioSemis(B, bioNb(B, 6), 4.6, 21, 0.08, 0.8),
    L = A.map(p =>
      bioPlante(
        B,
        bioChoix1(B, ['NormalTree_3', 'NormalTree_4', 'NormalTree_3', 'BirchTree_1', 'BirchTree_3'], p, 22),
        p,
        23,
        0.7,
        bioChoix1(B, RNM_AUTOMNE, p, 24)
      )
    ),
    pris = A.map(p => [p[0], p[1], 1.2]);
  for (const p of bioSemis(B, Math.round(bioNb(B, 6) * 0.7), 2.6, 25, 0.1, 0.86, pris))
    L.push(
      bioPlante(
        B,
        bioChoix1(B, ['Bush', 'Bush_Large', 'Bush_Small'], p, 26),
        p,
        27,
        0.85,
        bioChoix1(B, BIO_ROUX, p, 28)
      )
    );
  for (const p of bioSemis(B, Math.max(1, Math.round(bioNb(B, 6) * 0.25)), 5, 29, 0.2, 0.8, pris))
    L.push(bioPlante(B, bioChoix1(B, ['Rock_1', 'Rock_2', 'Rock_4'], p, 30), p, 31, 0.55, null));
  let tri = bioPlanter(B, G, L);
  tri += bioTapis(
    B,
    G,
    'aut',
    `float id, id2, m = smoothstep(0.25, 0.7, bn(p * 0.28)), d = 0.45 + 0.5 * m;
    float s = max(semis(p, 2.6, d, id), semis(p + 5.3, 1.8, d * 0.7, id2));
    c = mix(mix(vec3(0.86, 0.3, 0.07), vec3(0.98, 0.66, 0.12), id), vec3(0.62, 0.16, 0.06), step(0.72, id));
    a = max(s * 0.96, m * 0.4 * (0.6 + 0.4 * bn(p * 2.3))); c = mix(vec3(0.6, 0.3, 0.1), c, s);`
  );
  bioTombe(B, G, Math.round(bioNb(B, 6) * 10), [0.95, 0.45, 0.1], [0.85, 0.2, 0.08], 8, 0.22);
  return tri;
}
// le bosquet de brume : des pins et des bouleaux serrés, des rochers, une brume basse qui dérive ; la nuit, des lucioles
function bioBosquetBrume(B, G) {
  const A = bioSemis(B, bioNb(B, 5.2), 4, 41, 0.05, 0.82),
    L = A.map(p =>
      bioPlante(
        B,
        bioChoix1(B, ['PineTree_1', 'PineTree_2', 'BirchTree_2', 'PineTree_2', 'BirchTree_1', 'PineTree_3'], p, 42),
        p,
        43,
        0.8,
        [0.2 + 0.1 * bioHz(B, p[2], 44), 0.36, 0.3]
      )
    ),
    pris = A.map(p => [p[0], p[1], 1.2]);
  for (const p of bioSemis(B, Math.max(2, Math.round(bioNb(B, 5.2) * 0.3)), 4, 45, 0.15, 0.85, pris))
    L.push(bioPlante(B, bioChoix1(B, ['Rock_3', 'Rock_5', 'Rock_1'], p, 46), p, 47, 0.6, null));
  for (const p of bioSemis(B, Math.round(bioNb(B, 5.2) * 0.5), 2.6, 48, 0.1, 0.86, pris))
    L.push(bioPlante(B, bioChoix1(B, ['Bush', 'Bush_Large'], p, 49), p, 50, 0.8, [0.2, 0.34, 0.27]));
  const tri = bioPlanter(B, G, L);
  bioBrume(B, G, Math.round(bioNb(B, 5.2) * 1.8));
  bioLucioles(B, G, Math.round(bioNb(B, 5.2) * 4), [0.75, 1, 0.45], 0.5);
  return tri;
}
Object.assign(BIO_T, {
  cerisaie: {
    n: 'Cerisaie',
    R: 13,
    phrase: 'Des cerisiers en fleurs, leurs pétales au sol et dans le vent.',
    faire: bioCerisaie
  },
  automne: {
    n: 'Bosquet d’automne',
    R: 13,
    phrase: 'Des érables rouges et or, les feuilles tombent sans fin.',
    faire: bioAutomne
  },
  brume: {
    n: 'Bosquet de brume',
    R: 13,
    phrase: 'Des pins et des bouleaux dans une brume basse ; des lucioles la nuit.',
    faire: bioBosquetBrume,
    dans: () => false // (l'herbe haute reste sous les arbres)
  }
});
// ================= LES CHAMPS =================
// Les plantes des champs sont faites en code dans l'image des fleurs des packs (Flowers.png : quatre fleurs, deux feuilles) : même dessin,
// mêmes couleurs que les fleurs du jeu, pour quelques triangles par plante ; elles ploient au vent.
const BIO_UV = {
  // [u0, v0, u1, v1] dans l'image des fleurs (le haut de l'image en v = 0)
  jaune: [0.465, 0.406, 0.777, 0.766],
  feuille: [0.06, 0.785, 0.335, 0.985], // la pointe du côté u1
  ronde: [0.422, 0.79, 0.664, 0.985],
  vert: [0.5, 0.87, 0.56, 0.92], // un morceau de feuille tout vert (tiges)
  violet: [0.115, 0.5, 0.175, 0.56] // un morceau de pétale tout violet (épis)
};
function bioFleursMat() {
  if (BIO.fleursM) return BIO.fleursM;
  const src = PKS.lib.Flower_4_Clump.G.children[0].material,
    c = src.clone();
  c.name = 'rn_bio_fleurs';
  c.side = THREE.DoubleSide;
  c.alphaTest = 0.5;
  c.transparent = false;
  c.vertexColors = true;
  c.onBeforeCompile = sh => {
    (RN.feuilles.get(src) || src.onBeforeCompile).call(c, sh);
    sh.uniforms.bioT = RN.uT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float bioT;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x += sin(bioT * 1.5 + instanceMatrix[3].x * 0.5 + instanceMatrix[3].z * 0.35) * 0.05 * position.y * position.y;\n#endif'
      );
  };
  c.customProgramCacheKey = () => 'bioFleurs';
  return (BIO.fleursM = c);
}
// un collecteur de carrés dans l'image des fleurs : quad(4 coins [x, y, z] : bas-gauche, bas-droite, haut-gauche, haut-droite ; rect ; couleur)
function bioQuads() {
  const P = [],
    U = [],
    C = [],
    I = [];
  return {
    quad(a, b, c, d, r, col) {
      const o = P.length / 3;
      P.push(...a, ...b, ...c, ...d);
      U.push(r[0], r[3], r[2], r[3], r[0], r[1], r[2], r[1]);
      for (let i = 0; i < 4; i++) C.push(...(col || [1, 1, 1]));
      I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    },
    geo() {
      const g = new THREE.BufferGeometry(),
        N = new Float32Array(P.length);
      for (let i = 1; i < N.length; i += 3) N[i] = 1; // éclairées comme le sol : pas de plantes noires à contre-jour
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      g.setIndex(I);
      g.computeBoundingSphere();
      return { geo: g, tri: I.length / 3 };
    }
  };
}
// un tournesol (1,55 m) : la tige, quatre feuilles, la fleur jaune des packs tournée vers +z et un peu vers le ciel, son cœur brun, son dos vert
function bioTournesol() {
  if (BIO.tournesol) return BIO.tournesol;
  const Q = bioQuads(),
    tige = [0.62, 0.78, 0.45];
  Q.quad([-0.03, 0, 0], [0.03, 0, 0], [-0.025, 1.46, 0.02], [0.025, 1.46, 0.02], BIO_UV.vert, tige);
  Q.quad([0, 0, -0.03], [0, 0, 0.03], [0, 1.46, -0.005], [0, 1.46, 0.045], BIO_UV.vert, tige);
  [
    [0.42, 0.3, 0.4],
    [0.72, 2.6, 0.36],
    [0.98, 4.5, 0.32],
    [1.18, 1.4, 0.26]
  ].forEach(([y, a, l]) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      w = l * 0.3;
    Q.quad(
      [-s * w, y - 0.02, c * w],
      [c * l - s * w, y + 0.1, s * l + c * w],
      [s * w, y - 0.02, -c * w],
      [c * l + s * w, y + 0.1, s * l - c * w],
      BIO_UV.feuille,
      [0.85, 0.95, 0.7]
    );
  });
  // la fleur : un carré de 54 cm penché de 20° vers le ciel
  const h = 0.27,
    cy = 1.5,
    ty = Math.cos(0.35) * h,
    tz = Math.sin(0.35) * h,
    tete = (r, e, dz, rect, col) =>
      Q.quad(
        [-h * e, cy - ty * e, 0.05 + tz * e + dz],
        [h * e, cy - ty * e, 0.05 + tz * e + dz],
        [-h * e, cy + ty * e, 0.05 - tz * e + dz],
        [h * e, cy + ty * e, 0.05 - tz * e + dz],
        rect,
        col
      );
  tete(0, 1, 0, BIO_UV.jaune, [1.12, 1.0, 0.72]);
  tete(0, 0.42, 0.014, BIO_UV.ronde, [1.25, 0.5, 0.25]);
  tete(0, 0.5, -0.014, BIO_UV.ronde, [0.95, 1.1, 0.7]); // (de dos : le cœur vert, les pétales jaunes dépassent tout autour)
  return (BIO.tournesol = Q.geo());
}
// une touffe de lavande (60 cm) : des feuilles gris-vert à la base, sept épis violets en éventail
function bioLavande() {
  if (BIO.lavande) return BIO.lavande;
  const Q = bioQuads();
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566 + 0.4,
      c = Math.cos(a),
      s = Math.sin(a),
      w = 0.11;
    Q.quad(
      [c * 0.03 - s * w, 0, s * 0.03 + c * w],
      [c * 0.03 + s * w, 0, s * 0.03 - c * w],
      [c * 0.2 - s * w, 0.3, s * 0.2 + c * w],
      [c * 0.2 + s * w, 0.3, s * 0.2 - c * w],
      BIO_UV.ronde,
      [0.72, 0.9, 0.8]
    );
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.8976 + (i % 2) * 0.2,
      k = i === 6 ? 0.25 : 1, // (un épi presque droit, au milieu)
      c = Math.cos(a) * k,
      s = Math.sin(a) * k,
      nx = -Math.sin(a),
      nz = Math.cos(a),
      w = 0.032,
      h1 = 0.36 + (i % 3) * 0.03,
      h2 = 0.6 + (i % 2) * 0.06,
      pt = (r, y, e) => [c * r + nx * w * e, y, s * r + nz * w * e];
    Q.quad(
      pt(0.05, 0.12, -0.5),
      pt(0.05, 0.12, 0.5),
      pt(0.2, h1, -0.5),
      pt(0.2, h1, 0.5),
      BIO_UV.vert,
      [0.72, 0.9, 0.78]
    );
    Q.quad(pt(0.2, h1, -1), pt(0.2, h1, 1), pt(0.31, h2, -0.7), pt(0.31, h2, 0.7), BIO_UV.violet, [
      0.78 + (i % 3) * 0.06,
      0.66,
      1.1
    ]);
  }
  return (BIO.lavande = Q.geo());
}
// des plantes en rangs (les rangs suivent la pièce : « Tourner » les tourne) : o.rang l'écart des rangs, o.pas l'écart dans le rang,
// o.zone(u, v) où en planter (mètres, repère de la pièce), o.ech la taille, o.face : toutes tournées du même côté (les tournesols)
function bioRangs(B, G, P, o) {
  const cr = Math.cos(B.r),
    sr = Math.sin(B.r),
    M = [],
    D = new THREE.Object3D();
  for (let v = -Math.floor(B.R / o.rang) * o.rang; v <= B.R; v += o.rang)
    for (let u = -B.R; u <= B.R; u += o.pas) {
      const iu = Math.round(u * 10),
        iv = Math.round(v * 10),
        uu = u + (pksHash(iu, iv, 34) - 0.5) * o.pas * 0.35,
        vv = v + (pksHash(iu, iv, 35) - 0.5) * o.rang * 0.12;
      if (!o.zone(uu, vv)) continue;
      const x = B.x + cr * uu + sr * vv,
        z = B.z - sr * uu + cr * vv,
        e = o.ech * (0.82 + 0.36 * pksHash(iu, iv, 36));
      D.position.set(x, hAt(x, z) + 0.02, z);
      D.rotation.set(0, o.face ? B.r + (pksHash(iu, iv, 37) - 0.5) * 0.7 : pksHash(iu, iv, 37) * 6.28, 0);
      D.scale.set(e, e * (o.haut || 1), e);
      D.updateMatrix();
      M.push(D.matrix.clone());
    }
  if (!M.length) return 0;
  const im = new THREE.InstancedMesh(P.geo, bioFleursMat(), M.length);
  M.forEach((m, i) => im.setMatrixAt(i, m));
  im.frustumCulled = false;
  im.receiveShadow = true;
  im.userData.rnSans = 1;
  G.add(im);
  return M.length * P.tri;
}
// des cyprès : le grand buisson des packs, étiré en fuseau de 7 m et assombri (un feuillage serré du sol à la pointe) ; pl : leurs places
// [u, v] dans le repère de la pièce
function bioCypres(B, pl, graine) {
  const cr = Math.cos(B.r),
    sr = Math.sin(B.r);
  return pl.map(([u, v], i) => {
    const t = bioPlante(
      B,
      'Bush_Large',
      [B.x + cr * u + sr * v, B.z - sr * u + cr * v, i],
      graine,
      4.6,
      [0.1, 0.25, 0.12],
      { sx: 0.24 }
    );
    B.obs.push([t.x, t.z, 0.6]);
    return t;
  });
}
// le champ de lavande : des rangs violets sur une terre claire, une allée au milieu, des cyprès sur deux côtés
function bioChampLavande(B, G) {
  const R = B.R,
    n = Math.max(2, Math.round(R / 4.5)),
    pl = [];
  for (let i = 0; i < n; i++) pl.push([-R * 0.86, (i - (n - 1) / 2) * 4.4], [R * 0.86, (i - (n - 1) / 2) * 4.4 + 2.2]);
  let tri = bioPlanter(
    B,
    G,
    bioCypres(
      B,
      pl.filter(p => Math.hypot(p[0], p[1]) < R * 0.93),
      81
    )
  );
  tri += bioTapis(
    B,
    G,
    'lav',
    `float r = abs(fract(u.y / 1.6) - 0.5) * 2.0;
    c = mix(vec3(0.5, 0.39, 0.25), vec3(0.4, 0.3, 0.18), bn(p * 1.9)) * (0.82 + 0.18 * smoothstep(0.9, 0.4, r));
    c = mix(c, vec3(0.24, 0.4, 0.1), smoothstep(0.55, 0.8, bn(p * 0.6)) * 0.5);`
  );
  tri += bioRangs(B, G, bioLavande(), {
    rang: 1.6,
    pas: 0.62,
    ech: 1.3,
    zone: (u, v) => Math.hypot(u, v) < R * 0.8 && Math.abs(u) > 0.9
  });
  return tri;
}
// le champ de tournesols : des rangs serrés, toutes les fleurs tournées du même côté (celui de la pièce)
function bioChampTournesols(B, G) {
  const R = B.R;
  let tri = bioTapis(
    B,
    G,
    'tou',
    `c = mix(vec3(0.36, 0.28, 0.15), vec3(0.25, 0.36, 0.1), smoothstep(0.3, 0.75, bn(p * 0.9)));
    c *= 0.85 + 0.15 * bn(p * 3.1);`
  );
  tri += bioRangs(B, G, bioTournesol(), {
    rang: 1.05,
    pas: 0.72,
    ech: 1,
    haut: 1.08,
    face: true,
    zone: (u, v) => Math.hypot(u, v) < R * 0.82
  });
  return tri;
}
// ================= LE MAS DE PIERRE =================
// une maison du kit dans un biome : ses pièces fondues par matière (près), sa version « de loin », son ombre en volumes simples, ses murs pleins
async function bioKit(B, G, recette) {
  await rnmMats();
  const F = { brique: rnmCode(), platre: rnmCode(), tuile: rnmCode(), bois: rnmCode(), on: rnmCode(), off: rnmCode() },
    omb = rnmCode(),
    obs = [],
    R = await pksKitConstruire(0, (put, boites, pieces) => recette(pieces, F, obs, omb)),
    pres = new THREE.Group(),
    loin = new THREE.Group(),
    poser = (geo, M, grp) => {
      geo.computeBoundingSphere();
      const m = new THREE.Mesh(geo, M);
      m.userData.rnSans = 1; // (l'ombre vient des volumes simples)
      m.receiveShadow = !M.isMeshBasicMaterial;
      grp.add(m);
    };
  for (const { geo, M } of R.meshes) poser(geo, M, pres);
  for (const k in F) if (F[k].n()) poser(F[k].geo(), RNM.mat[k], loin);
  loin.visible = false;
  G.add(pres, loin);
  if (loin.children.length) B.lod = { pres, loin }; // (sans version « de loin », les pièces restent)
  if (omb.n()) {
    const g = omb.geo();
    g.computeBoundingSphere();
    G.add(new THREE.Mesh(g, RNM.mat.ombre));
  }
  for (const o of obs) B.obs.push(o);
  return R.tri;
}
// le mas : la longue maison de pierre du kit (celle des vrais modèles), deux cyprès à sa porte, un carré de lavande, des rochers
async function bioMas(B, G) {
  const R = B.R,
    cr = Math.cos(B.r),
    sr = Math.sin(B.r),
    W = (u, v) => [B.x + cr * u + sr * v, B.z - sr * u + cr * v],
    L = bioCypres(
      B,
      [
        [-6.2, 5.2],
        [6.4, 5.6],
        [-7.4, -6.5]
      ].filter(p => Math.hypot(p[0], p[1]) < R * 0.9),
      91
    );
  let tri = await bioKit(B, G, async (pieces, F, obs, omb) => {
    await rnmMaison(pieces, RNM_MAS, B.x, B.z, B.r, 57, obs, omb, F);
    for (const [u, v, ry, e] of [
      [5.6, 2.4, 0.3, 0.85],
      [6.3, 1.5, 1.1, 0.7]
    ]) {
      const p = W(u, v);
      await rnmKit(pieces, 'Prop_Crate', p[0], hAt(p[0], p[1]) - 0.03, p[1], B.r + ry, [e, e, e]);
      obs.push([p[0], p[1], 0.6]);
    }
  });
  [
    [7.6, -3.2, 0.3],
    [-6.6, 1.2, 0.26]
  ].forEach(([u, v, e], i) => {
    if (Math.hypot(u, v) < R * 0.85) L.push(bioPlante(B, i ? 'Rock_2' : 'Rock_1', [...W(u, v), i + 7], 92, e, null));
  });
  tri += bioPlanter(B, G, L);
  tri += bioTapis(
    B,
    G,
    'mas',
    `float cour = 1.0 - smoothstep(4.0, 7.5, length(u - vec2(0.0, 6.0)));
    c = mix(vec3(0.55, 0.47, 0.33), vec3(0.47, 0.39, 0.26), bn(p * 1.7)); a = cour * (0.75 + 0.25 * bn(p * 4.0));`
  );
  tri += bioRangs(B, G, bioLavande(), {
    rang: 1.5,
    pas: 0.62,
    ech: 1.2,
    zone: (u, v) => v > 6.2 && v < R * 0.86 && Math.abs(u) > 1.1 && Math.abs(u) < R * 0.6 && Math.hypot(u, v) < R * 0.9
  });
  return tri;
}
Object.assign(BIO_T, {
  lavande: {
    n: 'Champ de lavande',
    R: 14,
    phrase: 'Des rangées de lavande et une allée, entre deux haies de cyprès. « Tourner » tourne les rangées.',
    faire: bioChampLavande
  },
  tournesols: {
    n: 'Champ de tournesols',
    R: 13,
    phrase: 'Des tournesols en rangées serrées, tous tournés du même côté : « Tourner » choisit lequel.',
    faire: bioChampTournesols
  },
  mas: {
    n: 'Mas de pierre',
    R: 12,
    phrase: 'Une longue maison de pierre, ses cyprès, son carré de lavande. Les fenêtres s’allument la nuit.',
    faire: bioMas,
    dans: (B, x, z) => Math.hypot(x - B.x, z - B.z) < B.R * 0.72
  }
});
// ================= LES BASSINS DE JADE =================
// Des vasques de travertin en cascade sur la pente (le moteur des terrasses de la rizière, lobby/rendu-biomes.js : des marches plus basses,
// des parois de pierre claire, une lèvre arrondie), pleines d'une eau de jade ; des rochers des packs, blanchis, tout autour.
const BIO_JADE_F = `{ float bq = fract(vBioQ), bb = vBioB;
    float veine = smoothstep(0.35, 0.8, bn(vBioP * vec2(1.3, 1.3) + bq * 3.0));
    vec3 pierre = mix(vec3(0.95, 0.91, 0.8), vec3(0.82, 0.7, 0.5), veine * 0.55) * (0.86 + 0.14 * smoothstep(0.0, bb, bq));
    vec3 fond = mix(vec3(0.55, 0.85, 0.72), vec3(0.8, 0.92, 0.82), bn(vBioP * 0.9));
    vec3 c = mix(pierre, fond, smoothstep(bb + bioD * 0.75, bb + bioD, bq));
    c = mix(pierre, c, smoothstep(0.97, 0.999, vBioW));
    diffuseColor.rgb = mix(vec3(0.17, 0.42, 0.065), c, smoothstep(0.6, 0.86, vBioW)); }`;
function bioJade(B, G) {
  let tri = bioTerrasses(B, G, {
    cle: 'jade',
    pas: 0.8,
    talus: 0.6,
    bmin: 0.12,
    bmax: 0.5,
    d: 0.2,
    hd: 0.13,
    glsl: BIO_JADE_F,
    eau: { shal: { value: new THREE.Vector3(0.42, 0.93, 0.76) }, deep: { value: new THREE.Vector3(0.1, 0.66, 0.56) } },
    miroir: 'fr = 0.06 + 0.5 * fr;'
  });
  const L = [];
  for (const p of bioSemis(B, Math.max(4, Math.round(B.R * 0.55)), 3, 101, 0.8, 0.97))
    L.push(
      bioPlante(
        B,
        bioChoix1(B, ['Rock_1', 'Rock_2', 'Rock_3', 'Rock_5', 'Rock_4'], p, 102),
        p,
        103,
        0.3 + 0.3 * bioHz(B, p[2], 104),
        [0.95, 0.9, 0.78],
        {
          tout: true
        }
      )
    );
  for (const p of bioSemis(
    B,
    Math.max(3, Math.round(B.R * 0.4)),
    3,
    105,
    0.84,
    0.98,
    L.map(t => [t.x, t.z, 1])
  ))
    L.push(bioPlante(B, bioChoix1(B, ['Bush_Small', 'Bush', 'Plant_1'], p, 106), p, 107, 0.75, null));
  tri += bioPlanter(B, G, L);
  return tri;
}
// ================= LA CHUTE =================
// Au bord de l'île : une vasque entre des rochers, un ruisseau jusqu'au bord, et l'eau qui tombe dans le vide (la matière de l'eau du nouveau
// rendu : blanche là où la nappe est en pente), des embruns, un arc-en-ciel le jour.
const BIO_ARC_V =
    'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  BIO_ARC_F = `varying vec2 vU; uniform float k;
void main(){ float h = (1.0 - vU.y) * 0.78; vec3 c = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  float a = sin(vU.y * 3.1416) * smoothstep(0.0, 0.22, vU.x) * (1.0 - smoothstep(0.7, 1.0, vU.x));
  gl_FragColor = vec4(mix(vec3(1.0), c, 0.8), a * k); }`;
// le bord de l'île dans la direction du biome : [nx, nz, distance du centre du biome au bord]
const bioBord = B => {
  const d = Math.hypot(B.x, B.z) || 1;
  return [B.x / d, B.z / d, RI - d];
};
function bioChute(B, G) {
  rnEauFaire();
  const [nx, nz, dist] = bioBord(B),
    R = B.R,
    rp = R * 0.3, // la vasque
    w = R * 0.16, // la demi-largeur du ruisseau
    tx = -nz,
    tz = nx,
    L0 = dist + 0.4, // du centre au bord
    P = [],
    N = [],
    E = [],
    I = [],
    y0 = hAt(B.x, B.z) + 0.28,
    rang = (x, z, y, lw, ny, ep, bords) => {
      // une rangée de trois points en travers du courant : rives minces (écume), milieu épais
      for (const sd of [-1, 0, 1]) {
        P.push(x + tx * lw * sd, y, z + tz * lw * sd);
        N.push(nx * Math.sqrt(1 - ny * ny), ny, nz * Math.sqrt(1 - ny * ny));
        E.push(sd ? bords : ep);
      }
    },
    coudre = (o, n) => {
      for (let i = 0; i < n - 1; i++)
        for (let j = 0; j < 2; j++) {
          const a = o + i * 3 + j;
          I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
        }
    };
  // la vasque : un disque d'eau à plat
  {
    const o = P.length / 3;
    P.push(B.x, y0, B.z);
    N.push(0, 1, 0);
    E.push(0.4);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.2832;
      P.push(B.x + Math.sin(a) * rp, y0, B.z + Math.cos(a) * rp);
      N.push(0, 1, 0);
      E.push(0.03);
      I.push(o, o + 1 + i, o + 1 + ((i + 1) % 14));
    }
  }
  // le ruisseau : il suit le sol jusqu'au bord, sans jamais remonter
  let o = P.length / 3,
    n = 0,
    y = y0;
  for (let d = rp * 0.7; d < L0; d += 1, n++) {
    const x = B.x + nx * d,
      z = B.z + nz * d;
    y = Math.min(y, hAt(x, z) + 0.12);
    rang(x, z, y, w * (0.8 + 0.2 * Math.min(1, d / rp)), 1, 0.3, 0.02);
  }
  const xb = B.x + nx * L0,
    zb = B.z + nz * L0,
    yb = Math.min(y, hAt(xb, zb) + 0.12);
  rang(xb, zb, yb, w, 0.96, 0.32, 0.05);
  n++;
  // la chute : la nappe s'arrondit par-dessus le bord, puis tombe de 46 m en s'élargissant ; elle s'efface en bas
  const H = 46;
  for (let k = 1; k <= 14; k++) {
    const t = k / 14,
      av = 0.5 + 2.6 * Math.sqrt(t),
      ch = H * t * t;
    rang(
      xb + nx * av,
      zb + nz * av,
      yb - ch - 0.15,
      w * (1 + 1.3 * t),
      Math.max(0.12, 0.85 - k * 0.35),
      0.5 * (1 - t * t),
      0.14 * (1 - t)
    );
    n++;
  }
  coudre(o, n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('rnP', new THREE.Float32BufferAttribute(E, 1));
  g.setIndex(I);
  g.computeBoundingSphere();
  const eau = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: RNE.U,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      vertexShader: RN_EAU_V,
      // (plus blanche que les cascades des rivières : c'est une chute de 46 m)
      fragmentShader: RN_EAU_F.replace('chute * (0.35 + 0.65 * fil)', 'chute * (0.72 + 0.28 * fil)')
    })
  );
  eau.renderOrder = 2;
  eau.userData.rnSans = 1;
  G.add(eau);
  // les rochers des packs : autour de la vasque (ouverte du côté du ruisseau), le long du ruisseau, de part et d'autre de la chute
  const L = [],
    roche = (x, z, e, i) =>
      L.push(
        bioPlante(B, ['Rock_1', 'Rock_2', 'Rock_5', 'Rock_3', 'Rock_4'][i % 5], [x, z, i], 111, e * (R / 10), null)
      );
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.2832 + 0.2,
      dx = Math.sin(a),
      dz = Math.cos(a);
    if (dx * nx + dz * nz > 0.86) continue; // (la sortie du ruisseau)
    roche(B.x + dx * (rp + 0.5), B.z + dz * (rp + 0.5), 0.34 + 0.2 * bioHz(B, i, 112), i);
  }
  for (let d = rp + 2.2, i = 0; d < L0 - 1.5; d += 2.4, i++)
    for (const sd of [-1, 1]) {
      if (bioHz(B, i * 2 + sd, 113) < 0.3) continue;
      roche(
        B.x + nx * d + tx * (w + 0.7) * sd,
        B.z + nz * d + tz * (w + 0.7) * sd,
        0.2 + 0.16 * bioHz(B, i + sd, 114),
        i + 11 + sd
      );
    }
  for (const sd of [-1, 1])
    roche(xb - nx * 1.2 + tx * (w + 1.1) * sd, zb - nz * 1.2 + tz * (w + 1.1) * sd, 0.42, 30 + sd);
  for (const p of bioSemis(
    B,
    4,
    2.5,
    115,
    0.5,
    0.9,
    L.map(t => [t.x, t.z, 1.2])
  ))
    if (Math.abs((p[0] - B.x) * tx + (p[1] - B.z) * tz) > w + 2)
      L.push(bioPlante(B, bioChoix1(B, ['Bush', 'Bush_Small', 'Plant_1'], p, 116), p, 117, 0.8, null));
  let tri = I.length / 3 + bioPlanter(B, G, L);
  // les embruns : au bord, et tout le long de la chute
  const emb = [[xb + nx * 1.5, yb + 0.6, zb + nz * 1.5, 4.5]];
  for (let k = 1; k <= 5; k++)
    emb.push([xb + nx * (2.5 + k * 0.5), yb - k * k * 1.7, zb + nz * (2.5 + k * 0.5), 5 + k * 2.2]);
  bioBrume(B, G, emb.length, emb);
  // l'arc-en-ciel : un arc debout dans les embruns, face à l'île ; le jour seulement
  {
    const Ra = R * 1.15,
      la = R * 0.09,
      p = [],
      u = [],
      ix = [],
      cx = xb + nx * 5,
      cz = zb + nz * 5,
      cy = yb - Ra * 0.55;
    for (let i = 0; i <= 28; i++) {
      const a = 0.25 + (i / 28) * (Math.PI - 0.5);
      for (const e of [0, 1]) {
        const r = Ra + (e - 0.5) * la * 2;
        p.push(cx + tx * Math.cos(a) * r, cy + Math.sin(a) * r, cz + tz * Math.cos(a) * r);
        u.push(i / 28, e);
      }
      if (i < 28) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const ga = new THREE.BufferGeometry();
    ga.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    ga.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    ga.setIndex(ix);
    ga.computeBoundingSphere();
    const arc = new THREE.Mesh(
      ga,
      new THREE.ShaderMaterial({
        uniforms: { k: BIO.uA },
        vertexShader: BIO_ARC_V,
        fragmentShader: BIO_ARC_F,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    arc.renderOrder = 4;
    arc.userData.rnSans = 1;
    G.add(arc);
    tri += 56;
  }
  return tri;
}
Object.assign(BIO_T, {
  jade: {
    n: 'Bassins de jade',
    R: 13,
    phrase: 'Des vasques de pierre claire en cascade sur la pente, pleines d’une eau de jade.',
    faire: bioJade,
    dans: (B, x, z) => bioRizBord(bioRizD(B, x, z), B.R) > 0.2
  },
  chute: {
    n: 'La chute',
    R: 10,
    phrase: 'Une vasque, un ruisseau, et l’eau qui tombe dans le vide : elle se pose au bord de l’île.',
    faire: bioChute,
    bord: true, // (bioWhy : au bord de l'île, pas ailleurs)
    dans: (B, x, z) => {
      const [nx, nz] = bioBord(B),
        dx = x - B.x,
        dz = z - B.z,
        t = Math.max(0, dx * nx + dz * nz);
      return Math.hypot(dx - nx * t, dz - nz * t) < B.R * 0.3 + 1.6;
    }
  }
});
// ================= LE PONT ROUGE =================
// Sur une rivière ou un bras du lac : il trouve seul le sens du passage (le plus court d'une rive à l'autre), s'appuie sur les deux berges et
// passe en arc au-dessus de l'eau ; on marche dessus. C'est le pont rouge des vrais modèles (rnmPontRouge, lobby/rendu-modeles.js).
const bioEau = (x, z) => {
  const i = Math.round((x + VH) / VC),
    j = Math.round((z + VH) / VC);
  return i < 0 || j < 0 || i > VN || j > VN ? 0 : EAU.W[i + j * VW] || 0;
};
function bioPontPlan(B) {
  if (bioEau(B.x, B.z) <= 0.05) return null;
  let m = null;
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 12,
      ux = Math.sin(a),
      uz = Math.cos(a),
      rive = sg => {
        for (let d = 0.5; d <= B.R - 1.6; d += 0.5) if (bioEau(B.x + ux * d * sg, B.z + uz * d * sg) <= 0.05) return d;
        return 0;
      },
      d0 = rive(-1),
      d1 = d0 && rive(1);
    if (d0 && d1 && (!m || d0 + d1 < m.d0 + m.d1)) m = { ux, uz, d0, d1 };
  }
  if (!m) return null;
  const Lb = m.d0 + m.d1 + 3.2,
    ax = B.x - m.ux * (m.d0 + 1.6),
    az = B.z - m.uz * (m.d0 + 1.6),
    y0 = hAt(ax, az),
    y1 = hAt(ax + m.ux * Lb, az + m.uz * Lb),
    arc = Math.max(0.8 + Lb * 0.07, hAt(B.x, B.z) + bioEau(B.x, B.z) + 1 - (y0 + y1) / 2);
  return { ax, az, ux: m.ux, uz: m.uz, Lb, W: 1.3, hDe: t => y0 + (y1 - y0) * t + arc * 4 * t * (1 - t) };
}
async function bioPont(B, G) {
  const Q = bioPontPlan(B);
  if (!Q) return 0; // (la rivière a bougé : rien à dessiner, la pièce reste dans la liste)
  const tri = await bioKit(B, G, async pieces => {
    const P = rnmPontRouge(Q);
    pieces.push([P.rouge.geo(), RNM.mat.rouge, 0, 0, 0, 0, 1, 1, 1]);
    pieces.push([P.clair.geo(), RNM.mat.bois, 0, 0, 0, 0, 1, 1, 1]);
    pieces.push([P.sombre.geo(), RNM.mat.bois, 0, 0, 0, 0, 1, 1, 1]);
  });
  // les garde-corps arrêtent le joueur ; on marche sur le tablier
  for (let l = 0; l <= Q.Lb; l += 1.1)
    for (const sd of [-1, 1]) B.obs.push([Q.ax + Q.ux * l - Q.uz * sd * 1.22, Q.az + Q.uz * l + Q.ux * sd * 1.22, 0.2]);
  B.sol = (x, z) => {
    const l = (x - Q.ax) * Q.ux + (z - Q.az) * Q.uz,
      sd = -(x - Q.ax) * Q.uz + (z - Q.az) * Q.ux;
    return l < -0.8 || l > Q.Lb + 0.8 || Math.abs(sd) > Q.W ? -1e9 : Q.hDe(Math.max(0, Math.min(1, l / Q.Lb))) + 0.12;
  };
  return tri;
}
// ================= LA RIZIÈRE ET SA MAISON SUR PILOTIS =================
// la rizière en terrasses, plus la petite maison sur pilotis des vrais modèles (rnmPilotis) au-dessus de son plus grand bassin, le ponton vers
// le bassin d'au-dessus ; on marche sur la plate-forme
async function bioRiziereMaison(B, G) {
  let tri = bioTerrasses(B, G, { riz: true });
  const P = B.plan,
    gx = hAt(B.x + 4, B.z) - hAt(B.x - 4, B.z),
    gz = hAt(B.x, B.z + 4) - hAt(B.x, B.z - 4),
    a = Math.atan2(gx, gz), // (le ponton part vers le haut de la pente)
    c = Math.cos(a),
    s = Math.sin(a);
  // la place : là où les quatre coins et le milieu d'un carré de 7 m tombent dans le même bassin, au plus près du centre
  let m = null;
  for (let v = -B.R * 0.6; v <= B.R * 0.6; v += 1.5)
    for (let u = -B.R * 0.6; u <= B.R * 0.6; u += 1.5) {
      const x = B.x + u,
        z = B.z + v,
        bande = (lx, lz) => {
          const px = x + c * lx + s * lz,
            pz = z - s * lx + c * lz,
            q = (hAt(px, pz) - P.h0) / P.pas;
          return bioRizBord(bioRizD(B, px, pz), B.R) > 0.999 && q - Math.floor(q) > bioRizB(px, pz, P) + P.d
            ? Math.floor(q)
            : -99;
        },
        b0 = bande(0, 0);
      let n = 0;
      for (const [lx, lz] of [
        [-3.5, -3.5],
        [3.5, -3.5],
        [-3.5, 3.5],
        [3.5, 3.5]
      ])
        if (bande(lx, lz) === b0) n++;
      const note = b0 === -99 ? -1 : n * 100 - Math.hypot(u, v);
      if (note >= 0 && (!m || note > m.note)) m = { x, z, note, b0 };
    }
  if (!m) return tri; // (pas de bassin assez grand : la rizière seule)
  const C = { x: m.x, z: m.z, a, ys: P.h0 + P.pas * (m.b0 + 1) + 0.1 },
    marche = [];
  tri += await bioKit(B, G, (pieces, F, obs, omb) => rnmPilotis(pieces, F, C, obs, omb, marche));
  const sol = B.sol;
  B.sol = (x, z, d) => {
    let h = sol(x, z, d);
    for (const W of marche) {
      const dx = x - W.q[0],
        dz = z - W.q[1],
        lx = dx * W.q[2] - dz * W.q[3],
        lz = dx * W.q[3] + dz * W.q[2];
      if (lx >= W.x0 && lx <= W.x1 && lz >= W.z0 && lz <= W.z1) h = Math.max(h, W.ya);
    }
    return h;
  };
  return tri;
}
Object.assign(BIO_T, {
  rizierem: {
    n: 'Rizière et maison sur pilotis',
    R: 16,
    phrase: 'La rizière en terrasses, avec une petite maison de bois sur pilotis au-dessus de son plus grand bassin.',
    faire: bioRiziereMaison,
    dans: BIO_T.riziere.dans
  },
  pont: {
    n: 'Pont rouge',
    R: 9,
    phrase: 'Un pont rouge en arc. Il se pose sur une rivière : il trouve seul le sens du passage.',
    faire: bioPont,
    eau: true, // (bioWhy : sur l'eau, d'une rive à l'autre)
    dans: () => false
  }
});
