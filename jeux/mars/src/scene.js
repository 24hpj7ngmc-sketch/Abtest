// [scene.js] Ce qu'on voit : le ciel, la lumière du jour et de la nuit, la map, les bâtiments, les bêtes, l'arme en main, les éclats. Lit les règles (S), ne les change jamais.
const $ = id => document.getElementById(id),
  stage = $('stage'),
  cv = $('game');
K.init(THREE);
const EL = {
  feu: { n: 'Feu', c: '#ff6a3d', hero: 'Braise' },
  eau: { n: 'Eau', c: '#3fa9ff', hero: 'Ondine' },
  bois: { n: 'Nature', c: '#5fd068', hero: 'Sylve' },
  terre: { n: 'Terre', c: '#cf9a5c', hero: 'Roc' },
  elec: { n: 'Élec', c: '#ffd93b', hero: 'Volt' },
  vent: { n: 'Vent', c: '#8fe6dc', hero: 'Zéphyr' },
  neutre: { n: 'Neutre', c: '#a3a3ad' }
};
const ren = new THREE.WebGLRenderer({
    canvas: cv,
    antialias: true,
    powerPreference: 'high-performance'
  }),
  scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(72, 2, 0.05, 420);
ren.shadowMap.enabled = true;
ren.shadowMap.type = THREE.PCFSoftShadowMap;
cam.rotation.order = 'YXZ';
scene.add(cam);
scene.fog = new THREE.Fog(0xd99a6c, 30, 150);

// ---- un modèle du projet, préparé une fois puis posé autant de fois qu'on veut
const PREPS = {};
function prepare(nom, ctx, cle) {
  const k = nom + '|' + (cle || '');
  if (!PREPS[k]) {
    const el = (ctx && ctx.el) || 'feu',
      r = MODELS[nom](Object.assign({ K, el, P: K.EL[el] }, ctx));
    PREPS[k] = K.prep(r, typeof r.bake === 'function' ? {} : r.bake || {});
    PREPS[k].petit = r.petit;
  }
  return PREPS[k];
}
function modele(nom, ctx, cle, o) {
  const m = K.inst(prepare(nom, ctx, cle), Object.assign({ cast: true, recv: true }, o));
  K.pose(m, 0, 0, 1);
  return m;
}
const MAP = MODELS['map.mars']({ jeu: true });
PREPS['map.mars|jeu'] = K.prep(MAP, {});
{
  const g = K.inst(PREPS['map.mars|jeu'], { cast: true, recv: true });
  g.traverse(o => (o.matrixAutoUpdate = false));
  scene.add(g);
}

// le labo enterré : loin de la map, dessiné seulement quand on y est
const LABO = MODELS['mars.labo'](),
  laboG = new THREE.Group();
PREPS['mars.labo|'] = K.prep(LABO, {});
laboG.add(K.inst(PREPS['mars.labo|'], { cast: false, recv: false }));
laboG.position.x = REGLES.B.laboX;
laboG.visible = false;
scene.add(laboG);
const coeurV = modele('mars.coeur', null, '', { cast: false, recv: false });
coeurV.position.set(LABO.coeur[0], 0, LABO.coeur[1]);
laboG.add(coeurV);
const alarme = new THREE.PointLight(0xff4030, 0, 16, 1.4),
  violet = new THREE.PointLight(0xa070ff, 0, 24, 1.3);
alarme.position.set(REGLES.B.laboX, 3.8, -7);
violet.position.set(REGLES.B.laboX + LABO.coeur[0], 3.4, LABO.coeur[1] + 2.4);
scene.add(alarme, violet);

// ---- le ciel : un dôme dégradé, les étoiles la nuit, un petit soleil au halo bleu (comme les vrais couchers de soleil de Mars), Phobos
const CIEL = {
  jour: {
    h: 0xc98a62,
    b: 0xf0c79a,
    f: 0xe0a87a,
    s: 0xfff4e6,
    si: 0.84,
    hi: 0.62,
    hs: 0xf0f0f4,
    hg: 0x9a7468
  },
  soir: {
    h: 0x6a4a66,
    b: 0xd98a6a,
    f: 0xa86a5c,
    s: 0xffb482,
    si: 0.8,
    hi: 0.6,
    hs: 0xd8b0b8,
    hg: 0x7a4844
  },
  nuit: {
    h: 0x0d0a1c,
    b: 0x4a2f48,
    f: 0x33223a,
    s: 0x9fb6ff,
    si: 0.42,
    hi: 0.6,
    hs: 0x8f9ce8,
    hg: 0x4a3440
  }
};
const dome = new THREE.Mesh(
  new THREE.SphereGeometry(300, 24, 14),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      h: { value: new THREE.Color() },
      b: { value: new THREE.Color() },
      s: { value: new THREE.Vector3(0, 1, 0) },
      n: { value: 0 }
    },
    vertexShader:
      'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'uniform vec3 h,b,s;uniform float n;varying vec3 d;' +
      'float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}' +
      'void main(){vec3 v=normalize(d);float k=smoothstep(-.04,.62,v.y);vec3 c=mix(b,h,k);float a=max(0.,dot(v,s));' +
      'c+=(1.-n)*(vec3(.30,.46,.62)*pow(a,26.)*.75+vec3(1.,.97,.9)*smoothstep(.9992,.9996,a));' +
      'vec3 g=floor(v*92.);float e=step(.9965,hs(g))*(1.-smoothstep(.12,.42,length(fract(v*92.)-.5)));c+=n*e*vec3(.9,.93,1.)*smoothstep(.05,.3,v.y);' +
      'gl_FragColor=vec4(c,1.);}'
  })
);
dome.frustumCulled = false;
dome.renderOrder = -2;
scene.add(dome);
const phobos = new THREE.Mesh(
  new THREE.IcosahedronGeometry(9, 1),
  new THREE.MeshBasicMaterial({ color: 0xb8a89c, fog: false })
);
phobos.scale.set(1.25, 0.95, 1);
scene.add(phobos);
const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.7),
  soleil = new THREE.DirectionalLight(0xffffff, 1),
  lampe = new THREE.SpotLight(0xfff0d0, 0, 42, 0.62, 0.6, 1.1),
  foyer = new THREE.PointLight(0xffc98a, 0, 24, 1.6);
soleil.castShadow = true;
soleil.shadow.mapSize.set(2048, 2048);
soleil.shadow.bias = -0.0006;
soleil.shadow.normalBias = 0.05;
Object.assign(soleil.shadow.camera, {
  left: -46,
  right: 46,
  top: 46,
  bottom: -46,
  near: 1,
  far: 260
});
lampe.position.set(0, 0.25, 0.1);
lampe.target.position.set(0, -0.5, -8);
cam.add(lampe, lampe.target);
foyer.position.set(0, 3.4, 1);
scene.add(hemi, soleil, soleil.target, foyer);
const colA = new THREE.Color(),
  colB = new THREE.Color(),
  mixe = (o, a, b, k) => o.copy(colA.setHex(a)).lerp(colB.setHex(b), k);
let nuitK = 0; // 0 : plein jour, 1 : nuit
function lumiere(S, dt) {
  // le soleil descend pendant le jour ; la nuit tombe en quelques secondes si on l'appelle
  const but =
    S.phase === 'jour'
      ? Math.max(0, (S.heure / S.duree - 0.55) / 0.45) * 0.55
      : S.phase === 'fin' && S.gagne
        ? 0.15
        : 1;
  nuitK += Math.max(-dt * 0.35, Math.min(dt * 0.22, but - nuitK));
  const A = nuitK < 0.5 ? CIEL.jour : CIEL.soir,
    Z = nuitK < 0.5 ? CIEL.soir : CIEL.nuit,
    k = nuitK < 0.5 ? nuitK * 2 : nuitK * 2 - 1,
    n = (a, b) => a + (b - a) * k,
    U = dome.material.uniforms;
  mixe(U.h.value, A.h, Z.h, k);
  mixe(U.b.value, A.b, Z.b, k);
  mixe(scene.fog.color, A.f, Z.f, k);
  mixe(soleil.color, A.s, Z.s, k);
  mixe(hemi.color, A.hs, Z.hs, k);
  mixe(hemi.groundColor, A.hg, Z.hg, k);
  soleil.intensity = n(A.si, Z.si);
  hemi.intensity = n(A.hi, Z.hi);
  const nu = Math.max(0, nuitK * 2 - 1);
  U.n.value = nu;
  lampe.intensity = 1.5 * nu;
  foyer.intensity = 0.5 + 1.1 * nu;
  scene.fog.far = 150 - 45 * nu;
  const e = nuitK < 0.6 ? 0.85 - nuitK * 1.1 : 0.75, // la nuit, la lumière vient des lunes
    a = nuitK < 0.6 ? 0.9 : 2.6;
  U.s.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  const c = cam.position,
    px = Math.round(c.x / 3) * 3,
    pz = Math.round(c.z / 3) * 3;
  soleil.target.position.set(px, 0, pz);
  soleil.position.copy(U.s.value).multiplyScalar(120).add(soleil.target.position);
  dome.position.copy(c);
  phobos.position.set(c.x - 150, 120, c.z - 190);
  // sous terre : plus de soleil, les néons, l'alarme qui tourne et le cœur violet
  const la = REGLES.dedans(S.j.x);
  laboG.visible = la;
  dome.visible = phobos.visible = pou.visible = !la;
  soleil.castShadow = !la;
  alarme.intensity = violet.intensity = 0;
  if (!la) {
    scene.fog.near = 30;
    return;
  }
  const t = S.t;
  scene.fog.color.setHex(0x120d18);
  scene.fog.near = 9;
  scene.fog.far = 46;
  soleil.intensity = 0;
  hemi.color.setHex(0xb8c8e8);
  hemi.groundColor.setHex(0x6a6478);
  hemi.intensity = 0.95;
  foyer.intensity = 0;
  lampe.intensity = 1.1;
  alarme.intensity = 0.7 + 0.7 * Math.sin(t * 3.4);
  violet.intensity = S.labo.pris ? 0.25 : 1.1 + 0.25 * Math.sin(t * 2);
  coeurV.visible = !S.labo.pris;
  const N = coeurV.userData.nodes;
  N.body.rotation.y = t * 0.8;
  N.anneaux.rotation.y = -t * 1.3;
}

// ---- la poussière dans l'air, autour du héros
const POU = 260,
  pouG = new THREE.BufferGeometry(),
  pouP = new Float32Array(POU * 3);
for (let i = 0; i < POU; i++) pouP.set([Math.random() * 40 - 20, Math.random() * 9, Math.random() * 40 - 20], i * 3);
pouG.setAttribute('position', new THREE.BufferAttribute(pouP, 3));
const pou = new THREE.Points(
  pouG,
  new THREE.PointsMaterial({
    color: 0xffd2a8,
    size: 0.06,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  })
);
pou.frustumCulled = false;
scene.add(pou);
function poussiere(dt) {
  const c = cam.position;
  for (let i = 0; i < POU; i++) {
    let x = pouP[i * 3] + dt * (2.2 + (i % 5) * 0.3),
      z = pouP[i * 3 + 2] + dt * 0.9;
    if (x > c.x + 20) x -= 40;
    if (x < c.x - 20) x += 40;
    if (z > c.z + 20) z -= 40;
    if (z < c.z - 20) z += 40;
    pouP[i * 3] = x;
    pouP[i * 3 + 2] = z;
    if (Math.abs(pouP[i * 3 + 1] - c.y) > 9) pouP[i * 3 + 1] = c.y - 1.5 + Math.random() * 7;
  }
  pouG.attributes.position.needsUpdate = true;
}

// la fumée de la fusée : huit bouffées qui montent, grossissent et s'effacent
const fumee = Array.from({ length: 8 }, () => {
  const m = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshLambertMaterial({
      color: 0x5a4640,
      transparent: true,
      depthWrite: false
    })
  );
  scene.add(m);
  return m;
});
function fume(t) {
  const F = MAP.lieux.fusee;
  fumee.forEach((m, i) => {
    const u = (t * 0.09 + i / 8) % 1;
    m.position.set(F[0] + 5.4 + u * 4 + Math.sin(i * 2 + t * 0.4) * 0.4, 1.6 + u * 15, F[1] - 3.4 + u * 2);
    m.scale.setScalar(0.4 + u * 2.6);
    m.rotation.y = i + t * 0.2;
    m.material.opacity = 0.4 * Math.min(1, u * 6) * (1 - u);
  });
}

// ---- éclats, traits de tir, ondes
const NE = 220,
  ecl = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), NE),
  E = Array.from({ length: NE }, () => ({ t: 0 })),
  M4 = new THREE.Matrix4(),
  col = new THREE.Color();
let eN = 0;
ecl.frustumCulled = false;
for (let i = 0; i < NE; i++) {
  ecl.setMatrixAt(i, M4.makeScale(0, 0, 0));
  ecl.setColorAt(i, col.setHex(0xffffff));
}
scene.add(ecl);
function eclats(x, y, z, c, n, v, s) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28,
      q = E[eN],
      u = v * (0.4 + Math.random() * 0.6);
    Object.assign(q, {
      x,
      y,
      z,
      vx: Math.cos(a) * u,
      vy: u * (0.5 + Math.random()),
      vz: Math.sin(a) * u,
      t: 0.5 + Math.random() * 0.35,
      s: (s || 0.1) * (0.6 + Math.random() * 0.8)
    });
    ecl.setColorAt(eN, col.set(c));
    eN = (eN + 1) % NE;
  }
  ecl.instanceColor.needsUpdate = true;
}
const traitG = new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5),
  TR = Array.from({ length: 26 }, () => {
    const m = new THREE.Mesh(traitG, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
    m.visible = false;
    m.userData.t = 0;
    scene.add(m);
    return m;
  });
let tN = 0;
function trait(a, b, c, w, t) {
  const m = TR[tN++ % TR.length];
  m.position.set(a[0], a[1], a[2]);
  m.lookAt(b[0], b[1], b[2]);
  m.scale.set(w, w, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  m.material.color.set(c);
  m.userData.t = m.userData.T = t || 0.08;
  m.visible = true;
}
const ondes = [];
function onde(x, y, z, r, c, t) {
  const m = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.05, 6, 48).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: c,
      transparent: true,
      depthWrite: false
    })
  );
  m.position.set(x, y, z);
  m.userData = { r, t: 0, T: t || 0.5 };
  scene.add(m);
  ondes.push(m);
}
function effets(dt) {
  let bouge = false;
  for (let i = 0; i < NE; i++) {
    const q = E[i];
    if (q.t <= 0) continue;
    bouge = true;
    q.t -= dt;
    q.vy -= 9 * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.z += q.vz * dt;
    const s = q.t > 0 ? q.s * Math.min(1, q.t * 4) : 0;
    ecl.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(q.x, q.y, q.z));
  }
  if (bouge) ecl.instanceMatrix.needsUpdate = true;
  for (const m of TR)
    if (m.visible) {
      m.userData.t -= dt;
      m.material.opacity = Math.max(0, m.userData.t / m.userData.T);
      if (m.userData.t <= 0) m.visible = false;
    }
  for (let i = ondes.length - 1; i >= 0; i--) {
    const m = ondes[i],
      u = (m.userData.t += dt) / m.userData.T;
    m.scale.setScalar(Math.max(0.01, m.userData.r * (1 - (1 - u) * (1 - u))));
    m.material.opacity = Math.max(0, 1 - u);
    if (u >= 1) {
      scene.remove(m);
      m.geometry.dispose();
      m.material.dispose();
      ondes.splice(i, 1);
    }
  }
}

// ---- les vues des choses des règles : une par id, posées et retirées toutes seules
const VUES = new Map();
function synchro(liste, cle, cree, maj) {
  const vus = new Set();
  for (const o of liste) {
    const k = cle(o);
    vus.add(k);
    let v = VUES.get(k);
    if (!v) {
      v = cree(o);
      v.userData.k = k;
      v.userData.genre = k[0];
      scene.add(v);
      VUES.set(k, v);
    }
    maj(o, v);
  }
  return vus;
}
function oublie(genre, vus, adieu) {
  for (const [k, v] of VUES)
    if (k[0] === genre && !vus.has(k)) {
      VUES.delete(k);
      if (!adieu || !adieu(v)) scene.remove(v);
    }
}
const BATM = {
    abri: 'mars.abri',
    oxygene: 'mars.oxygene',
    porte: 'mars.porte',
    serre: 'mars.serre',
    coffre: 'mars.coffre',
    etabli: 'mars.etabli',
    rechaud: 'mars.rechaud',
    forge: 'mars.forge',
    extracteur: 'mars.extracteur',
    couture: 'mars.couture',
    infirmerie: 'mars.infirmerie',
    mur: 'mars.mur',
    tourelle: 'tower.canon',
    mortier: 'tower.mortier'
  },
  ECH = { tourelle: 0.85, mortier: 0.85 },
  boite = (m, ...a) => {
    const g = new THREE.Group();
    g.add(m);
    a.forEach(o => g.add(o));
    g.userData.m = m;
    return g;
  };
const nomBat = b => (b.type === 'mur' && b.metal ? 'mars.murMetal' : BATM[b.type]);
const BETM = {
  b: 'mars.rodeur',
  ste: 'mars.coureur',
  rng: 'mars.cracheur',
  boum: 'mars.gonfleur',
  dig: 'mars.fouisseur',
  air: 'mars.volant',
  tank: 'mars.brute',
  req: 'mars.requin',
  dra: 'mars.dragon',
  boss: 'mars.geant',
  boss1: 'mars.geant',
  boss3: 'mars.brute'
};
// les bêtes se préparent une par une au début de la partie : leur première venue ne fige pas l'image
[
  'mars.rodeur',
  'mars.volant',
  'mars.fouisseur',
  'mars.cracheur',
  'mars.gonfleur',
  'mars.brute',
  'mars.coureur',
  'mars.geant',
  'mars.requin',
  'mars.dragon'
].forEach((nom, i) =>
  setTimeout(
    () => {
      const k = Object.keys(BETM).find(k => BETM[k] === nom),
        el = REGLES.ELB[k] || 'feu';
      prepare(nom, { el }, el);
    },
    2500 + i * 500
  )
);
const signal = new THREE.MeshBasicMaterial({
  color: 0xff9a4a,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
  side: THREE.DoubleSide
});
const roverV = modele('mars.rover');
scene.add(roverV);
let roueA = 0;
// les obus du mortier : une boule qui monte et retombe
const OBUS = Array.from({ length: 6 }, () => {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), new THREE.MeshBasicMaterial({ color: 0xffb347 }));
  m.visible = false;
  scene.add(m);
  return m;
});
// les crachats d'acide : une goutte verte qui vole, et son ombre qui dit où elle tombe
const ACIDE = Array.from({ length: 8 }, () => {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), new THREE.MeshBasicMaterial({ color: 0xb9f24a })),
    o = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 1.15, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xb9f24a, transparent: true, opacity: 0.7, depthWrite: false })
    );
  m.visible = o.visible = false;
  scene.add(m, o);
  return [m, o];
});
const mourants = [];
// le corps du dragon : chaque anneau se couche là où la tête est passée, comme dans le ciel de l'île (atelier/src/lobby/dragon.js)
function serpente(v, m, e) {
  const u = v.userData,
    nd = m.userData.nodes,
    PAS = 0.15,
    l = 0.95 * m.userData.prep.petit,
    T =
      u.trace ||
      (u.trace = Array.from({ length: 60 }, (_, i) => [
        e.x - Math.sin(e.cap) * i * PAS,
        e.y,
        e.z - Math.cos(e.cap) * i * PAS
      ])),
    ici = [e.x, e.y, e.z],
    de = Math.hypot(ici[0] - T[0][0], ici[1] - T[0][1], ici[2] - T[0][2]);
  if (de > PAS) {
    T.unshift(ici);
    T.length = 60;
  }
  const f0 = de > PAS ? 0 : de,
    pt = s => {
      const k = (s - f0) / PAS;
      if (k <= 0) return f0 ? ici.map((x, i) => x + (T[0][i] - x) * Math.max(0, s / f0)) : T[0];
      const i = Math.min(58, Math.floor(k)),
        f = Math.min(1, k - i);
      return T[i].map((x, a) => x + (T[i + 1][a] - x) * f);
    },
    rep = s => {
      const q = pt(Math.max(0, s - 0.25)),
        p = pt(s + 0.25),
        n = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1,
        la = Math.atan2(q[0] - p[0], q[2] - p[2]),
        ta = -Math.asin(Math.max(-1, Math.min(1, (q[1] - p[1]) / n))),
        c = Math.cos(la),
        sn = Math.sin(la),
        ct = Math.cos(ta),
        st = Math.sin(ta);
      return { la, ta, m: [c, sn * st, sn * ct, 0, ct, -st, -sn, c * st, c * ct] };
    },
    R0 = rep(0);
  v.rotation.set(R0.ta, R0.la, 0, 'YXZ');
  let A = R0.m;
  for (let k = 1; k <= 16; k++) {
    const q = nd['anneau' + k],
      B = rep((k - 0.5) * l).m,
      d = (i, j) => A[i] * B[j] + A[i + 3] * B[j + 3] + A[i + 6] * B[j + 6];
    q.rotation.x = q.rotation.x * 0.35 + Math.atan2(-d(1, 2), d(2, 2));
    q.rotation.y = q.rotation.y * 0.35 + Math.asin(Math.max(-1, Math.min(1, d(0, 2))));
    q.rotation.z = Math.atan2(-d(0, 1), d(0, 0));
    A = B;
  }
  // la gueule s'ouvre avant de cracher
  if (e.arme > 0) nd.machoire.rotation.x += 0.5;
}
const halo = new THREE.MeshBasicMaterial({
  color: 0xffcf5a,
  transparent: true,
  opacity: 0.35,
  depthWrite: false
});
function vues(S, dt) {
  const t = S.t,
    R = S.rover;
  // le rover : il penche avec le terrain, ses roues tournent, il crache du sable
  {
    const N = roverV.userData.nodes,
      f = [-Math.sin(R.cap), -Math.cos(R.cap)],
      h = d => REGLES.sol(S, R.x + f[0] * d, R.z + f[1] * d),
      av = Math.atan2(h(1.6) - h(-1.6), 3.2);
    roueA -= (R.v * dt) / 0.56;
    for (let i = 0; i < 6; i++) N['roue' + i].rotation.x = roueA;
    roverV.position.set(R.x, R.y + (Math.abs(R.v) > 2 ? Math.sin(t * 22) * 0.02 : 0), R.z);
    roverV.rotation.set(av, R.cap, 0, 'YXZ');
    if (Math.abs(R.v) > 5 && Math.random() < dt * 40)
      eclats(R.x - f[0] * 2.2, R.y + 0.2, R.z - f[1] * 2.2, 0xd98a5a, 2, 2.6, 0.22);
    // en panne : une petite fumée
    if (!R.ok && Math.random() < dt * 3) eclats(R.x, R.y + 1.6, R.z, 0x5a4640, 1, 1.4, 0.3);
  }
  ACIDE.forEach(([m, o], i) => {
    const q = S.acide[i];
    m.visible = o.visible = !!q;
    if (!q) return;
    m.material.color.setHex(q.feu ? 0xff7a1e : 0xb9f24a);
    o.material.color.setHex(q.feu ? 0xff7a1e : 0xb9f24a);
    m.position.set(q.x, q.y, q.z);
    m.scale.set(1, 1 + Math.sin(t * 30) * 0.2, 1);
    o.position.set(q.x1, REGLES.sol(S, q.x1, q.z1) + 0.12, q.z1);
    if (Math.random() < dt * 30) eclats(q.x, q.y, q.z, q.feu ? 0xffc05a : 0xd6ff7a, 1, 0.8, q.feu ? 0.16 : 0.09);
  });
  OBUS.forEach((m, i) => {
    const q = S.obus[i];
    m.visible = !!q;
    if (!q) return;
    const u = 1 - q.t / 1.1;
    m.position.set(q.b.x + (q.x - q.b.x) * u, 2.4 + Math.sin(u * Math.PI) * 11 - u * 2, q.b.z + (q.z - q.b.z) * u);
  });
  // bâtiments
  oublie(
    'b',
    synchro(
      S.bats,
      b => 'b' + b.id + (b.type === 'mur' && b.metal ? 'm' : ''),
      b => {
        const m = modele(nomBat(b), { els: ['feu'], el: 'feu' }),
          g = boite(m);
        m.scale.setScalar(ECH[b.type] || 1);
        g.position.set(b.x, b.place || Math.abs(b.x) < 9 ? 0.02 : MAP.haut(b.x, b.z), b.z);
        g.rotation.y = b.a;
        g.userData.age = S.t < 1 ? 1 : 0;
        return g;
      },
      (b, v) => {
        const u = v.userData;
        u.age = Math.min(1, u.age + dt * 3.2);
        // posé : il sort du sol et rebondit un peu ; mordu : il tremble
        const k = u.age < 1 ? 1 - Math.pow(1 - u.age, 3) + Math.sin(u.age * Math.PI) * 0.12 : 1;
        v.scale.set(1, k, 1);
        u.m.position.x = b.flash > 0 ? Math.sin(t * 90) * 0.05 : 0;
        if (b.type === 'mortier') {
          const h = u.m.userData.nodes;
          if (h.head) h.head.rotation.y = b.cap - b.a;
          u.m.position.y = -Math.max(0, b.cd - 3.1) * 0.5;
        }
        if (b.type === 'tourelle') {
          const h = u.m.userData.nodes;
          if (h.head) h.head.rotation.y = b.cap - b.a;
          if (h.barrel) h.barrel.position.z = (h.barrel.userData.rest || [0, 0, 0])[2] - Math.max(0, b.cd - 0.75) * 1.4;
        }
      }
    )
  );
  // filons : ils rapetissent à chaque coup
  oublie(
    'f',
    synchro(
      S.filons.filter(f => f.n > 0),
      f => 'f' + f.i,
      f => {
        const g = boite(modele('mars.filon.' + f.c));
        g.position.set(f.x, MAP.haut(f.x, f.z), f.z);
        g.rotation.y = f.i;
        return g;
      },
      (f, v) => {
        const k = 1.35 * (0.55 + (0.45 * f.n) / REGLES.B.coups),
          s = v.scale.x + (k - v.scale.x) * Math.min(1, dt * 12);
        v.scale.setScalar(s);
      }
    )
  );
  oublie(
    'q',
    synchro(
      S.creux,
      c => 'q' + c.id + (c.n >= REGLES.B.trou ? 'g' : ''),
      c => {
        const plein = c.n >= REGLES.B.trou,
          g = modele('mars.trou', { glace: plein }, plein ? 'g' : 't');
        g.position.set(c.x, REGLES.sol(S, c.x, c.z), c.z);
        g.rotation.y = c.id;
        return g;
      },
      (c, v) => v.scale.setScalar(0.45 + 0.14 * c.n)
    )
  );
  oublie(
    'c',
    synchro(
      S.caisses.filter(c => !c.vide).concat(S.sacs.filter(c => c.L.length)),
      c => 'c' + (c.id || c.x),
      c => {
        const g = boite(modele(c.sorte ? 'objet.butin' : 'mars.caisse.' + c.c));
        // ton sac perdu : plus gros, sous une colonne dorée qu'on voit de loin
        if (c.sorte === 'mort') {
          g.userData.m.scale.setScalar(1.7);
          g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.5, 9, 12, 1, true).translate(0, 4.5, 0), halo));
        }
        g.position.set(c.x, REGLES.sol(S, c.x, c.z), c.z);
        g.rotation.y = c.a || 0;
        return g;
      },
      (c, v) => {
        v.userData.m.position.y = 0.04 + Math.abs(Math.sin(t * 2.2)) * 0.12;
        if (!c.largage) return;
        // le ravitaillement : il tombe sous sa voile, puis une colonne orange le montre de loin
        const u = v.userData;
        if (!u.voile) {
          u.voile = new THREE.Mesh(
            new THREE.SphereGeometry(2, 12, 5, 0, 6.29, 0, 1.3),
            new THREE.MeshLambertMaterial({
              color: 0xff7a2a,
              side: THREE.DoubleSide,
              flatShading: true
            })
          );
          u.colonne = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 60, 12, 1, true).translate(0, 30, 0), signal);
          v.add(u.voile, u.colonne);
        }
        const h = Math.max(0, c.chute || 0);
        u.m.position.y += h * 11;
        u.voile.position.y = u.m.position.y + 2.6;
        u.voile.visible = h > 0;
        u.colonne.visible = h <= 0;
        v.rotation.z = h > 0 ? Math.sin(t * 2) * 0.08 : 0;
      }
    )
  );
  // ce qui traîne : des pierres et des plantes, montrées de près seulement
  oublie(
    'g',
    synchro(
      S.glane.filter(g => g.t <= 0 && Math.abs(g.x - S.j.x) < 42 && Math.abs(g.z - S.j.z) < 42),
      g => 'g' + g.i,
      g => {
        const v = modele(g.k === 'pierre' ? 'objet.pierre' : 'objet.plante', null, '', { cast: false, recv: true });
        v.scale.setScalar(g.k === 'pierre' ? 1.15 : 1.35);
        v.position.set(g.x, REGLES.sol(S, g.x, g.z) - 0.04, g.z);
        v.rotation.y = g.a;
        return v;
      },
      () => {}
    )
  );
  oublie(
    'o',
    synchro(
      S.orbes,
      o => 'o' + o.id,
      o => {
        const g = boite(
          new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), new THREE.MeshBasicMaterial({ color: 0xffcf5a })),
          new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.5, 9, 12, 1, true).translate(0, 4.5, 0), halo)
        );
        g.position.set(o.x, REGLES.sol(S, o.x, o.z), o.z);
        return g;
      },
      (o, v) => {
        v.userData.m.position.y = 1 + Math.sin(t * 3) * 0.15;
        v.userData.m.rotation.y = t * 2;
        v.visible = o.t > 6 || Math.sin(t * 14) > -0.3;
      }
    )
  );
  // bêtes
  oublie(
    'e',
    synchro(
      S.betes,
      e => 'e' + e.id,
      e => {
        const nom = BETM[e.k],
          p = prepare(nom, { el: e.el }, e.el),
          m = modele(nom, { el: e.el }, e.el, { cast: e.k !== 'dra' }),
          H = REGLES.BETES[e.k].h;
        m.userData.s = p.petit ? 1 : (H * 1.12) / (p.max[1] - Math.min(0, p.min[1]));
        const g = boite(m);
        g.userData.age = 0;
        return g;
      },
      (e, v) => {
        const u = v.userData,
          m = u.m,
          T = REGLES.BETES[e.k],
          ph = e.id * 1.7,
          fige = e.fige > 0,
          w = fige ? 0 : 1;
        u.age = Math.min(1, u.age + dt * 3);
        if (!fige) K.pose(m, t, ph, 1);
        const s = m.userData.s * (0.2 + 0.8 * u.age) * (e.flash > 0 ? 1.12 : 1),
          va = (e.v || 0) > 0.3;
        let y = 0,
          rx = 0,
          rz = 0;
        if (e.k === 'b') y = Math.abs(Math.sin(t * 7 + ph)) * 0.24 * w;
        else if (e.k === 'dra') y = 0;
        else if (e.k === 'air') rz = Math.sin(t * 1.7 + ph) * 0.16;
        else {
          rz = va ? Math.sin(t * 5 + ph) * 0.045 : 0;
          y = va ? Math.abs(Math.sin(t * 5 + ph)) * 0.08 : 0;
        }
        // l'élan qui prévient, puis le coup
        const enfle = T.eclate && e.arme > 0 ? 1 + (1 - e.arme / T.elan) * 0.45 + Math.sin(t * 40) * 0.05 : 1; // le gonfleur gonfle avant d'éclater
        if (e.arme > 0) rx = T.eclate ? 0 : -0.35;
        else if (e.cd > T.cd - 0.18) rx = 0.5;
        m.scale.set(s * enfle, s * enfle * (e.arme > 0 ? 0.92 : 1), s * enfle);
        m.position.y = y - e.ter * T.h * 1.25;
        m.rotation.set(rx, 0, rz);
        v.position.set(e.x, e.y, e.z);
        if (e.k === 'dra') {
          m.rotation.set(0, 0, 0);
          serpente(v, m, e);
        } else v.rotation.y = e.cap;
        if (e.ter > 0.3 && Math.random() < dt * 22) eclats(e.x, e.y + 0.1, e.z, 0xb5583a, 2, 2.4, 0.16);
      }
    ),
    v => {
      if (!v.userData.tombe) return false;
      v.userData.t = 0;
      mourants.push(v);
      return true;
    }
  );
  for (let i = mourants.length - 1; i >= 0; i--) {
    const v = mourants[i],
      u = (v.userData.t += dt) / 0.45;
    v.userData.m.rotation.x = -1.4 * Math.min(1, u * 1.4);
    v.scale.setScalar(Math.max(0.01, 1 - u * u));
    if (u >= 1) {
      scene.remove(v);
      mourants.splice(i, 1);
    }
  }
}

// ---- l'objet en main, devant la caméra
const GANTS = {
  glove: '#e9ecef',
  gloveD: '#9aa3ad',
  sleeve: '#dfe4e8',
  sleeveD: '#ff7a2a'
}; // la combinaison
const mains = {};
let enMain = null,
  coupT = 9,
  balance = 0,
  feuT = 0,
  viseK = 0;
const eclair = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffe9b0 }));
eclair.visible = false;
cam.add(eclair);
function prendre(nom, el) {
  const k = nom + '|' + el;
  if (enMain && enMain.k === k) return;
  if (enMain) enMain.g.visible = false;
  if (!mains[k]) {
    const e = K.EL[el] ? el : 'neutre',
      p = prepare('vm.' + nom, { el: e, P: K.EL[e], H: GANTS }, k),
      g = modele('vm.' + nom, { el: e, P: K.EL[e], H: GANTS }, k, {
        cast: false,
        recv: false
      }),
      h = Array.isArray(p.hold)
        ? { p: p.hold.slice(0, 3), r: p.hold.slice(3, 6) }
        : p.hold || { p: [0.3, -0.27, -0.72], r: [0, 0, 0] };
    cam.add(g);
    mains[k] = {
      k,
      nom,
      g,
      h,
      a: p.aim || null,
      tip: p.tip || [0, 0.02, -0.4],
      e: p.scale || 1
    };
    g.scale.setScalar(mains[k].e);
  }
  enMain = mains[k];
  enMain.g.visible = true;
  coupT = 9;
}
// a : l'arme vise (0 à 1) ; va : on marche ; cache : lunette, vue d'en haut, à terre
function poseMain(dt, a, va, sprint, cache) {
  coupT += dt;
  feuT -= dt;
  viseK += ((a ? 1 : 0) - viseK) * Math.min(1, dt * 14);
  balance += dt * (sprint ? 13 : 9) * (va ? 1 : 0.12);
  if (!enMain) return;
  const { g, h, tip } = enMain,
    A = enMain.a,
    q = A ? 1 - viseK : 1,
    rec = Math.max(0, 1 - coupT / 0.12) * (A ? 1 : 0),
    c = sprint ? 1 : 0;
  g.visible = !cache;
  g.position.set(
    h.p[0] * q + (A ? A[0] * viseK : 0) + Math.sin(balance * 0.5) * 0.009 * q + 0.05 * c,
    h.p[1] * q + (A ? A[1] * viseK : 0) + Math.abs(Math.cos(balance * 0.5)) * 0.008 * q - 0.07 * c,
    h.p[2] * q + (A ? A[2] * viseK : 0) + rec * 0.05
  );
  g.rotation.set(h.r[0] * q + rec * 0.09 - 0.3 * c, h.r[1] * q + 0.45 * c, h.r[2] * q + 0.25 * c);
  // les outils : la pioche s'abat, la pelle plonge puis soulève, le marteau et le poing partent droit devant
  if (!A && coupT < 0.42) {
    const u = coupT / 0.42,
      k = u < 0.28 ? Math.sin((u / 0.28) * 1.571) : Math.cos(((u - 0.28) / 0.72) * 1.571);
    if (enMain.nom === 'poing') {
      g.position.x -= 0.3 * k;
      g.position.y += 0.12 * k;
      g.position.z -= 0.22 * k;
    } else if (enMain.nom === 'pelleMars') {
      g.rotation.x -= 0.55 * k - 0.3 * Math.sin(u * 3.14) * (u > 0.4 ? 1 : 0);
      g.position.x -= 0.2 * k;
      g.position.y -= 0.12 * k;
      g.position.z -= 0.16 * k;
    } else {
      g.rotation.x -= 0.72 * k;
      g.rotation.z += 0.16 * k;
      g.position.x -= 0.14 * k;
      g.position.y -= 0.06 * k;
      g.position.z -= 0.1 * k;
    }
  }
  eclair.visible = feuT > 0 && !cache;
  if (eclair.visible) {
    eclair.position.set(tip[0], tip[1], tip[2]).multiplyScalar(enMain.e).applyEuler(g.rotation).add(g.position);
    eclair.scale.setScalar(0.02 + Math.random() * 0.04);
  }
}
const bout = new THREE.Vector3();
function boutCanon() {
  if (!enMain) return [cam.position.x, cam.position.y - 0.2, cam.position.z];
  bout
    .set(enMain.tip[0], enMain.tip[1], enMain.tip[2])
    .multiplyScalar(enMain.e)
    .applyEuler(enMain.g.rotation)
    .add(enMain.g.position);
  cam.localToWorld(bout);
  return [bout.x, bout.y, bout.z];
}

// ---- le fantôme de ce qu'on va poser : bleu si ça va, rouge sinon
const FAN = {
    ok: new THREE.MeshBasicMaterial({
      color: 0x58c8ff,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    }),
    non: new THREE.MeshBasicMaterial({
      color: 0xff5a48,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    })
  },
  fant = {};
function fantome(type, r) {
  for (const k in fant) fant[k].visible = !!r && k === type + (r.ok ? 'ok' : 'non');
  if (!r) return;
  const k = type + (r.ok ? 'ok' : 'non');
  if (!fant[k]) {
    const m = FAN[r.ok ? 'ok' : 'non'],
      g = K.inst(prepare(BATM[type], { els: ['feu'], el: 'feu' }), {
        mats: { m, s: m, g: m, x: m },
        cast: false,
        recv: false
      });
    g.scale.setScalar(ECH[type] || 1);
    scene.add(g);
    fant[k] = g;
  }
  fant[k].position.set(r.x, r.place || Math.abs(r.x) < 9 ? 0.04 : MAP.haut(r.x, r.z), r.z);
  fant[k].rotation.y = r.a;
  fant[k].visible = true;
}

// ---- les vignettes de la roue : chaque bâtiment photographié une fois
const VIGN = {};
function vignettes() {
  const sc = new THREE.Scene(),
    c = new THREE.PerspectiveCamera(30, 1, 0.1, 60),
    rt = document.createElement('canvas'),
    g = rt.getContext('2d'),
    d = new THREE.DirectionalLight(0xfff0dc, 1);
  sc.background = new THREE.Color(0x6a4636);
  d.position.set(3, 5, 4);
  sc.add(d, new THREE.HemisphereLight(0xffffff, 0xa8705a, 0.75));
  ren.setPixelRatio(1);
  ren.setSize(160, 160, false);
  rt.width = rt.height = 160;
  for (const k in REGLES.BATS) {
    const m = modele(BATM[k], { els: ['feu'], el: 'feu' }),
      p = m.userData.prep,
      h = p.max[1],
      l = Math.max(p.max[0] - p.min[0], h);
    sc.add(m);
    c.position.set(l * 1.25, h * 0.6 + l * 0.75, l * 2.1);
    c.lookAt(0, h * 0.45, 0);
    ren.render(sc, c);
    g.drawImage(cv, 0, 0, 160, 160);
    VIGN[k] = rt.toDataURL('image/jpeg', 0.85);
    sc.remove(m);
  }
  // les outils : couchés en travers, sans la main
  for (const [k, nom] of [
    ['pelle', 'vm.pelleMars'],
    ['pioche', 'vm.pioche'],
    ['repare', 'vm.marteauMars']
  ]) {
    const m = modele(nom, { seul: true }, 'seul'),
      p = m.userData.prep,
      g3 = new THREE.Group();
    m.position.y = -(p.min[1] + p.max[1]) / 2;
    g3.add(m);
    g3.rotation.set(0.2, 1.2, -0.75);
    sc.add(g3);
    const l = p.max[1] - p.min[1];
    c.position.set(0, 0, l * 1.75);
    c.lookAt(0, 0, 0);
    ren.render(sc, c);
    g.drawImage(cv, 0, 0, 160, 160);
    VIGN[k] = rt.toDataURL('image/jpeg', 0.85);
    sc.remove(g3);
  }
  // les objets du sac, sur fond transparent
  sc.background = null;
  ren.setClearColor(0, 0);
  // la couleur des cases du sac
  sc.background = new THREE.Color(0x4a3627);
  ren.setSize(112, 112, false);
  rt.width = rt.height = 112;
  for (const k in SURVIE.OBJETS) {
    const m = modele('objet.' + k),
      p = m.userData.prep,
      h = p.max[1],
      y = (p.min[1] + h) / 2,
      l = Math.max(p.max[0] - p.min[0], p.max[2] - p.min[2], h);
    m.position.x = -(p.min[0] + p.max[0]) / 2;
    const g3 = new THREE.Group();
    g3.add(m);
    g3.rotation.y = 0.35;
    sc.add(g3);
    c.position.set(0, y + l * 0.95, l * 2.05);
    c.lookAt(0, y, 0);
    ren.clear();
    ren.render(sc, c);
    g.clearRect(0, 0, 112, 112);
    g.drawImage(cv, 0, 0, 112, 112);
    VIGN['o:' + k] = rt.toDataURL('image/png');
    sc.remove(g3);
  }
}
