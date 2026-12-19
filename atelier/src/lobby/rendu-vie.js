// (nouveau rendu, étape 8 de la commande de Grand Dieu tout-puissant) LA VIE ET LES SONS de l'île d'essai : des moutons dans les prés, des oiseaux dans le
// ciel, des papillons près de soi, des carpes dans le lac ; l'ambiance sonore du lieu (forêt, eau, hauteur, grillons la nuit) et la musique de nuit.
// Léger : les moutons sont UN maillage (18 exemplaires), les oiseaux, les papillons et les carpes bougent dans leur shader (rien à calculer par image).
// Rien ne dépend de ce que le joueur a construit : les prés sont cherchés sur le terrain (là où l'herbe pousse) et recherchés quand il change.
// Bouton DEV « Vie et sons ». Tout s'en va avec « Nouveau rendu : non » (rnVieOter) ; rien dans la sauvegarde ni sur le réseau.
const RN_SOLO = ['toutes', 'eau', 'feuilles', 'vent', 'grillons', 'oiseaux', 'chouette', 'musique de nuit'];
const RNV = {
    grp: null,
    sig: null,
    scan: -1,
    pres: [],
    mout: [],
    st: 0,
    son: 0,
    chant: 4,
    lac: null,
    lacT: 0,
    mus: ''
  },
  RNV_NM = 18;
// le lac : la plus grande étendue d'eau (là où le joueur l'a mise, ou le lac du niveau 4) : [x, z, rayon, hauteur de l'eau], ou null
function rnLac() {
  if (typeof EAU !== 'object' || !EAU.W) return null;
  let n = 0,
    sx = 0,
    sz = 0,
    sy = 0;
  const b = EAU.bb;
  for (let j = Math.max(0, b[2]); j <= Math.min(VN, b[3]); j++)
    for (let i = Math.max(0, b[0]); i <= Math.min(VN, b[1]); i++) {
      const q = i + j * VW;
      if (EAU.W[q] > 0.4) {
        n++;
        sx += VPX[q];
        sz += VPZ[q];
        sy += HTT[q] + EAU.W[q];
      }
    }
  return n >= 25 ? [sx / n, sz / n, Math.sqrt((n * VC * VC) / Math.PI), sy / n] : null;
}
// un maillage dont chaque exemplaire bouge dans le shader (oiseaux, papillons, carpes) : `ph` = 4 nombres par exemplaire
function rnVieNuee(geo, n, ph, vs, fs, U, opts) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', geo.getAttribute('position'));
  g.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 4));
  g.instanceCount = n;
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial(
      Object.assign({ uniforms: U, vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide }, opts || {})
    )
  );
  m.frustumCulled = false;
  m.userData.rnSans = 1; // pas dans la carte d'ombres
  return m;
}
const rnTri = L => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
  return g;
};
// l'oiseau : deux ailes (le bout bat : y = 1 dans le modèle), il tourne en rond au-dessus d'un lieu. ph = [angle, rayon, hauteur, battement]
const RN_OISEAU_V = `attribute vec4 ph; uniform float t, k; uniform vec3 c;
void main(){ float a = ph.x + t * (5.5 / ph.y); vec3 o = c + vec3(cos(a) * ph.y, ph.z + sin(t * 0.3 + ph.w) * 2.0, sin(a) * ph.y);
  vec3 av = vec3(-sin(a), 0.0, cos(a)), co = vec3(cos(a), 0.0, sin(a));
  float bat = sin(t * (5.0 + ph.w) + ph.w * 9.0) * 0.5 * position.y;
  vec3 p = o + (av * position.z + co * position.x) * k + vec3(0.0, bat - abs(position.x) * 0.12, 0.0) * k;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
// le papillon : deux ailes qui battent autour du corps, il volette autour de son point. ph = [phase, vitesse, couleur, taille]
const RN_PAPILLON_V = `attribute vec4 ph; attribute vec3 pos; uniform float t, k; varying float vC; varying float vL;
void main(){ float u = t * ph.y; vec3 o = pos + vec3(sin(u * 0.7 + ph.x * 6.28) * 1.3, sin(u * 1.9 + ph.x * 20.0) * 0.35, cos(u * 0.53 + ph.x * 9.0) * 1.3);
  float cap = u * 0.7 + ph.x * 6.28, bat = abs(sin(t * 11.0 + ph.x * 30.0)) * 1.15;
  vec3 l = vec3(position.x * cos(bat), abs(position.x) * sin(bat), position.z) * ph.w * k;
  vec3 p = o + vec3(l.x * cos(cap) - l.z * sin(cap), l.y, l.x * sin(cap) + l.z * cos(cap));
  vC = ph.z; vL = 0.75 + 0.25 * sin(bat * 2.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
const RN_PAPILLON_F = `uniform vec3 jour; varying float vC; varying float vL;
void main(){ vec3 c = vC < 0.25 ? vec3(1.0, 0.86, 0.3) : vC < 0.5 ? vec3(0.96, 0.96, 0.92) : vC < 0.75 ? vec3(0.45, 0.7, 1.0) : vec3(1.0, 0.55, 0.25);
  gl_FragColor = vec4(c * jour * vL, 1.0); }`;
// la carpe : un corps plat et une queue qui godille (x = 1 dans le modèle : la queue), elle tourne dans le lac. ph = [angle, rayon, vitesse, couleur]
const RN_CARPE_V = `attribute vec4 ph; uniform float t; uniform vec3 c; varying float vC;
void main(){ float a = ph.x + t * ph.z; float r = ph.y * (1.0 + 0.18 * sin(a * 3.0 + ph.w * 7.0));
  vec3 o = c + vec3(cos(a) * r, 0.0, sin(a) * r); float s = sign(ph.z);
  vec3 av = vec3(-sin(a), 0.0, cos(a)) * s, co = vec3(cos(a), 0.0, sin(a));
  float q = max(0.0, -position.z); float god = sin(t * 5.0 + ph.w * 20.0 - q * 3.0) * 0.16 * q;
  vec3 p = o + av * position.z + co * (position.x + god); vC = ph.w;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
const RN_CARPE_F = `uniform vec3 jour; varying float vC;
void main(){ vec3 c = vC < 0.4 ? vec3(1.0, 0.45, 0.12) : vC < 0.7 ? vec3(0.95, 0.92, 0.86) : vec3(0.85, 0.18, 0.1);
  gl_FragColor = vec4(c * (0.35 + 0.65 * jour), 0.72); }`;
function rnVieFaire() {
  if (RNV.grp) return;
  const G = (RNV.grp = new THREE.Group()),
    r = pksRnd(8128),
    S = () => new THREE.IcosahedronGeometry(0.5, 1),
    Bx = () => new THREE.BoxGeometry(1, 1, 1),
    laine = [0.93, 0.9, 0.84],
    noir = [0.2, 0.17, 0.16];
  G.name = 'rn_vie';
  RNV.uT = { value: 0 };
  RNV.uJ = { value: new THREE.Vector3(1, 1, 1) };
  // ---- le mouton (il regarde vers +x) : un corps de laine, une tête et quatre pattes sombres
  const L = [
    [S(), rnMat4(0, 0.62, 0, 1.3, 0.9, 0.95), laine],
    [S(), rnMat4(-0.18, 0.86, 0, 0.8, 0.5, 0.75), laine],
    [Bx(), rnMat4(0.72, 0.74, 0, 0.32, 0.28, 0.25, 0, 0, -0.35), noir],
    [Bx(), rnMat4(0.6, 0.92, 0, 0.1, 0.08, 0.44), noir] // les oreilles
  ];
  for (const [x, z] of [
    [0.34, 0.2],
    [0.34, -0.2],
    [-0.34, 0.2],
    [-0.34, -0.2]
  ])
    L.push([Bx(), rnMat4(x, 0.2, z, 0.1, 0.42, 0.1), noir]);
  const mo = (RNV.im = new THREE.InstancedMesh(
    rnFondre(L),
    new THREE.MeshLambertMaterial({ vertexColors: true }),
    RNV_NM
  ));
  mo.castShadow = true;
  mo.frustumCulled = false;
  mo.count = 0;
  G.add(mo);
  // ---- les oiseaux : deux vols de 8, au-dessus de la grande forêt et du village
  const aile = rnTri([0, 0, 0.35, 0, 0, -0.3, 1.1, 1, -0.1, 0, 0, 0.35, -1.1, 1, -0.1, 0, 0, -0.3]);
  RNV.ois = [];
  for (let v = 0; v < 2; v++) {
    const ph = new Float32Array(8 * 4);
    for (let i = 0; i < 8; i++)
      ph.set([(i / 8) * 6.2832 * (0.25 + 0.2 * r()) + r(), 34 + v * 16 + r() * 9, r() * 6, r() * 2], i * 4);
    const o = rnVieNuee(
      aile,
      8,
      ph,
      RN_OISEAU_V,
      'uniform vec3 jour; void main(){ gl_FragColor = vec4(vec3(0.16, 0.15, 0.17) * jour, 1.0); }',
      { t: RNV.uT, k: { value: 1 }, c: { value: new THREE.Vector3() }, jour: RNV.uJ }
    );
    RNV.ois.push(o);
    G.add(o);
  }
  // ---- les papillons : 40, près de soi, là où l'herbe pousse
  const pap = rnTri([
      0, 0, 0.5, 0, 0, -0.45, 1, 0, 0.7, 0, 0, -0.45, 1, 0, -0.6, 1, 0, 0.7, 0, 0, 0.5, -1, 0, 0.7, 0, 0, -0.45, 0, 0,
      -0.45, -1, 0, 0.7, -1, 0, -0.6
    ]),
    ph = new Float32Array(40 * 4);
  for (let i = 0; i < 40; i++) ph.set([r(), 0.7 + r() * 0.7, r(), 0.11 + r() * 0.07], i * 4);
  RNV.pap = rnVieNuee(pap, 40, ph, RN_PAPILLON_V, RN_PAPILLON_F, { t: RNV.uT, k: { value: 1 }, jour: RNV.uJ });
  RNV.papP = new THREE.InstancedBufferAttribute(new Float32Array(40 * 3).fill(-500), 3);
  RNV.pap.geometry.setAttribute('pos', RNV.papP);
  G.add(RNV.pap);
  // ---- les carpes : 9, sous la surface du lac (dessinées après l'eau, à demi transparentes : on les devine à travers)
  const carpe = rnTri([
      0, 0, 0.42, 0.13, 0, 0.05, -0.13, 0, 0.05, 0.13, 0, 0.05, 0, 0, -0.42, -0.13, 0, 0.05, 0, 0, -0.36, 0.16, 0,
      -0.66, -0.16, 0, -0.66
    ]),
    pc = new Float32Array(9 * 4);
  for (let i = 0; i < 9; i++)
    pc.set([r() * 6.2832, 0.25 + r() * 0.6, (0.12 + r() * 0.14) * (r() < 0.5 ? -1 : 1), r()], i * 4);
  RNV.carpes = rnVieNuee(
    carpe,
    9,
    pc,
    RN_CARPE_V,
    RN_CARPE_F,
    { t: RNV.uT, c: { value: new THREE.Vector3() }, jour: RNV.uJ },
    { transparent: true, depthWrite: false }
  );
  RNV.carpes.renderOrder = 6;
  RNV.carpeR = pc;
  G.add(RNV.carpes);
}
// un pré : de l'herbe (rnSolLire) au point et à 7 m autour, hors des forêts
function rnVieEstPre(x, z) {
  if (Math.hypot(x, z) > RI - 30 || packsDans(x, z, 8)) return false;
  let ok = true,
    pret = true;
  for (const [a, b] of [
    [0, 0],
    [7, 0],
    [-7, 0],
    [0, 7],
    [0, -7]
  ]) {
    const v = rnSolLire(x + a, z + b); // (demande la tuile si elle n'est pas faite : elle le sera dans une image ou deux)
    if (!RNH.tuiles.get(Math.floor((x + a) / RNH_T) + ',' + Math.floor((z + b) / RNH_T))) pret = false;
    else if (!v) ok = false;
  }
  return pret ? ok : null;
}
// la recherche des prés, un peu à chaque image : trois prés, à plus de 110 m l'un de l'autre, les plus proches du village d'abord.
// Un point dont le sol n'est pas encore connu attend (null) : on y revient à l'image suivante.
function rnVieChercher() {
  const pas = 26,
    n = Math.ceil(420 / pas),
    cx = typeof PLANG_PLACE === 'object' ? PLANG_PLACE[0] : 0,
    cz = typeof PLANG_PLACE === 'object' ? PLANG_PLACE[1] : 60;
  if (!RNV.ordre) {
    RNV.ordre = [];
    for (let j = -n; j <= n; j++)
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j) * pas;
        if (d > 55 && d < 420) RNV.ordre.push([cx + i * pas, cz + j * pas, d + pksHash(i, j, 31) * 60]);
      }
    RNV.ordre.sort((a, b) => a[2] - b[2]);
  }
  for (let e = 0; e < 6 && RNV.scan >= 0; e++) {
    const c = RNV.ordre[RNV.scan];
    if (!c || RNV.pres.length >= 3) {
      RNV.scan = -1;
      rnVieTroupeaux();
      return;
    }
    if (!RNV.pres.some(p => Math.hypot(p[0] - c[0], p[1] - c[1]) < 110)) {
      const v = rnVieEstPre(c[0], c[1]);
      if (v === null && (RNV.att = (RNV.att || 0) + 1) < 90) return;
      if (v) RNV.pres.push([c[0], c[1]]);
    }
    RNV.att = 0;
    RNV.scan++;
  }
}
function rnVieTroupeaux() {
  const r = pksRnd(4242);
  RNV.mout = [];
  RNV.pres.forEach(p => {
    for (let i = 0; i < RNV_NM / 3; i++) {
      const a = r() * 6.2832,
        d = 1.5 + r() * 6;
      RNV.mout.push({
        p,
        x: p[0] + Math.cos(a) * d,
        z: p[1] + Math.sin(a) * d,
        tx: 0,
        tz: 0,
        ry: r() * 6.2832,
        pause: 1 + r() * 8,
        s: 0.85 + r() * 0.3
      });
    }
  });
  RNV.im.count = RNV.mout.length;
  RNV.moutNeuf = true;
}
function rnVieMoutons(cam, dt, nuit) {
  const im = RNV.im,
    M = RNV.m4 || (RNV.m4 = new THREE.Matrix4()),
    E = RNV.eu || (RNV.eu = new THREE.Euler()),
    Q = RNV.qu || (RNV.qu = new THREE.Quaternion()),
    P = RNV.v3 || (RNV.v3 = new THREE.Vector3()),
    Sc = RNV.sc || (RNV.sc = new THREE.Vector3());
  let vu = RNV.moutNeuf;
  for (const p of RNV.pres) if (Math.hypot(p[0] - cam.position.x, p[1] - cam.position.z) < 260) vu = true;
  if (!vu) return;
  RNV.moutNeuf = false;
  RNV.mout.forEach((m, i) => {
    let broute = 0;
    if (m.pause > 0) {
      if (nuit < 0.6) m.pause -= dt; // la nuit, le troupeau dort : plus personne ne bouge
      broute = 1;
      if (m.pause <= 0) {
        // un nouveau point du pré, sur l'herbe
        const a = Math.random() * 6.2832,
          d = 2 + Math.random() * 9;
        m.tx = m.p[0] + Math.cos(a) * d;
        m.tz = m.p[1] + Math.sin(a) * d;
        if (!rnSolLire(m.tx, m.tz)) m.pause = 1;
      }
    } else {
      const dx = m.tx - m.x,
        dz = m.tz - m.z,
        d = Math.hypot(dx, dz);
      if (d < 0.25) m.pause = 3 + Math.random() * 9;
      else {
        const cap = Math.atan2(-dz, dx);
        let da = cap - m.ry;
        da -= Math.round(da / 6.2832) * 6.2832;
        m.ry += Math.max(-2 * dt, Math.min(2 * dt, da));
        if (Math.abs(da) < 0.6) {
          m.x += (dx / d) * 0.45 * dt;
          m.z += (dz / d) * 0.45 * dt;
        }
      }
    }
    // qui broute penche la tête ; qui dort est couché (plus bas)
    m.k = (m.k || 0) + (broute - (m.k || 0)) * Math.min(1, dt * 2);
    const couche = nuit > 0.6 ? 1 : 0;
    m.c = (m.c || 0) + (couche - (m.c || 0)) * Math.min(1, dt * 0.7);
    E.set(0, m.ry, -0.16 * m.k * (1 - m.c));
    Q.setFromEuler(E);
    P.set(m.x, hAt(m.x, m.z) - 0.2 * m.c, m.z);
    Sc.setScalar(m.s);
    im.setMatrixAt(i, M.compose(P, Q, Sc));
  });
  im.instanceMatrix.needsUpdate = true;
}
function rnViePapillons(cam, tout) {
  const A = RNV.papP.array;
  let ch = false;
  for (let i = 0; i < 40; i++) {
    const dx = A[i * 3] - cam.position.x,
      dz = A[i * 3 + 2] - cam.position.z;
    if (!tout && A[i * 3 + 1] > -400 && dx * dx + dz * dz < 46 * 46) continue;
    for (let e = 0; e < 3; e++) {
      const a = Math.random() * 6.2832,
        d = 5 + 38 * Math.sqrt(Math.random()),
        x = cam.position.x + Math.cos(a) * d,
        z = cam.position.z + Math.sin(a) * d;
      if (!rnSolLire(x, z)) continue;
      A[i * 3] = x;
      A[i * 3 + 1] = hAt(x, z) + 0.5 + Math.random() * 1.3;
      A[i * 3 + 2] = z;
      ch = true;
      break;
    }
  }
  if (ch) RNV.papP.needsUpdate = true;
}
// ---- l'ambiance sonore du lieu : ce qu'on entend là où l'on est (0 à 1 par couche), toutes les demi-secondes
function rnVieSons(cam, dt, nuit) {
  if ((RNV.son -= dt) > 0) return;
  RNV.son = 0.5;
  const x = cam.position.x,
    z = cam.position.z,
    foret = packsDans(x, z, 4) ? 1 : 0,
    eau = rnPresEau(x, z) ? 1 : 0,
    haut = Math.max(0, Math.min(1, (cam.position.y - 22) / 40)),
    bord = Math.max(0, Math.min(1, (Math.hypot(x, z) - (RI - 45)) / 35));
  RNV.lieu = {
    eau: 0.035 * eau,
    feuilles: 0.01 * foret * (1 - 0.5 * nuit), // 0,022 avant le 15/12 (un souffle aigu trop présent)
    vent: 0.035 * Math.max(haut, bord),
    grillons: 0 // (19/12) plus de couche continue : des cri-cri courts plus bas (RNV.gr)
  };
  if (RNV.solo) {
    // (DEV « Sons ») une seule couche, à son plus fort, où que l'on soit
    const so = RN_SOLO[RNV.solo],
      M = { eau: 0.035, feuilles: 0.01, vent: 0.035, grillons: 0.004 };
    RNV.lieu = { eau: 0, feuilles: 0, vent: 0, grillons: 0 };
    if (so in M) RNV.lieu[so] = M[so];
    SND.lieu(RNV.lieu);
    if (so === 'grillons' && (RNV.gr = (RNV.gr || 0) - 0.5) <= 0) {
      RNV.gr = 2;
      SND.play('grillon');
    }
    if ((so === 'oiseaux' || so === 'chouette') && (RNV.chant -= 0.5) <= 0) {
      RNV.chant = so === 'oiseaux' ? 2 : 3.5;
      SND.play(so === 'oiseaux' ? 'oiseau' : 'chouette');
    }
    const v = MUSIQUE.etat().voulu,
      veut = so === 'musique de nuit' ? 'ilenuit' : 'ile';
    if ((v === 'ile' || v === 'ilenuit') && v !== veut) MUSIQUE.jouer(veut);
    return;
  }
  SND.lieu(RNV.lieu);
  // les oiseaux chantent le jour, surtout en forêt ; une chouette de temps en temps la nuit
  // (19/12) les grillons : un cri-cri court toutes les 3 à 8 s, la nuit, près du sol
  if (nuit > 0.6 && haut < 0.5 && (RNV.gr = (RNV.gr || 0) - 0.5) <= 0) {
    RNV.gr = 3 + Math.random() * 5;
    SND.play('grillon');
  }
  if ((RNV.chant -= 0.5) <= 0) {
    RNV.chant = nuit > 0.6 ? 14 + Math.random() * 18 : (foret ? 2.5 : 7) + Math.random() * 6;
    SND.play(nuit > 0.6 ? 'chouette' : 'oiseau');
  }
  // la musique : celle de l'île le jour, celle de la nuit la nuit (le fondu est celui de MUSIQUE)
  const v = MUSIQUE.etat().voulu,
    veut = nuit > 0.5 ? 'ilenuit' : 'ile';
  if ((v === 'ile' || v === 'ilenuit') && v !== veut) MUSIQUE.jouer(veut);
}
function rnVieTick(cam, dt) {
  const A = RN.A,
    nuit = A.nuit || 0;
  if (!rnOpt('vie')) {
    rnVieOter();
    return;
  }
  rnVieFaire();
  if (!RNV.grp.parent) lob.add(RNV.grp);
  RNV.uT.value = (RNV.uT.value + dt) % 3600;
  // la couleur du jour sur les bêtes qui ne prennent pas la lumière de la scène (shader à elles)
  const j = RNV.uJ.value,
    s = lSunL.color,
    k = Math.min(1.25, 0.35 + lSunL.intensity * 0.45 + lHemi.intensity * 0.3);
  j.set(0.5 + 0.5 * s.r, 0.5 + 0.5 * s.g, 0.5 + 0.5 * s.b).multiplyScalar(k);
  // les prés : recherchés quand le terrain ou le village change
  if (RNV.sig !== RNH.sig) {
    RNV.sig = RNH.sig;
    RNV.scan = 0;
    RNV.pres = [];
    RNV.ordre = null;
  }
  if (RNV.scan >= 0) rnVieChercher();
  if (RNV.mout.length) rnVieMoutons(cam, dt, nuit);
  // les oiseaux : le jour seulement (ils rentrent à la nuit)
  const jour = 1 - Math.min(1, nuit * 1.6);
  RNV.ois.forEach((o, i) => {
    o.visible = jour > 0.02;
    o.material.uniforms.k.value = jour;
    const c = i ? [PKS.zone[0], PKS.zone[1]] : typeof PLANG_PLACE === 'object' ? PLANG_PLACE : [0, 60];
    o.material.uniforms.c.value.set(c[0], Math.max(hAt(c[0], c[1]), 0) + 30, c[1]);
  });
  RNV.pap.visible = jour > 0.02;
  RNV.pap.material.uniforms.k.value = jour;
  if (jour > 0.02 && (RNV.st -= dt) <= 0) {
    RNV.st = 0.5;
    rnViePapillons(cam, !RNV.papOn);
    RNV.papOn = true;
  }
  if (jour <= 0.02) RNV.papOn = false;
  // les carpes : dans le lac (cherché toutes les 4 s : le joueur peut le déplacer)
  if ((RNV.lacT -= dt) <= 0) {
    RNV.lacT = 4;
    RNV.lac = rnLac();
  }
  const Lc = RNV.lac;
  RNV.carpes.visible = !!Lc && Lc[2] > 5;
  if (RNV.carpes.visible) {
    const u = RNV.carpes.material.uniforms.c.value,
      R = Math.min(Lc[2] * 0.55, 14);
    u.set(Lc[0], Lc[3] - 0.1, Lc[1]);
    if (RNV.carpeK !== R) {
      // les rayons des carpes suivent la taille du lac
      const at = RNV.carpes.geometry.getAttribute('ph');
      if (!RNV.carpe0) RNV.carpe0 = Float32Array.from(at.array);
      for (let i = 0; i < 9; i++) at.array[i * 4 + 1] = RNV.carpe0[i * 4 + 1] * R;
      at.needsUpdate = true;
      RNV.carpeK = R;
    }
  }
  rnVieSons(cam, dt, nuit);
  rnVieGardes(RNV.uT.value);
}
function rnVieOter() {
  for (const N of (typeof PAY === 'object' && PAY && PAY.pnj) || []) if (N.lant) N.lant.visible = false;
  if (RNV.grp && RNV.grp.parent) lob.remove(RNV.grp);
  if (RNV.lieu) {
    RNV.lieu = null;
    SND.lieu(null);
  }
  if (typeof MUSIQUE === 'object' && MUSIQUE.etat().voulu === 'ilenuit') MUSIQUE.jouer('ile');
}
// ---- la nuit des habitants (lobby/habitants.js) : fait-il nuit pour eux ? (nouveau rendu allumé, « Vie et sons » allumé, ciel de nuit)
function rnVieNuit() {
  return !!(RN.on && RN.A && rnOpt('vie') && (RN.A.nuit || 0) > 0.6);
}
// la lanterne d'un garde : une petite cage qui brille (elle prend le halo), une lueur chaude autour et un rond de lumière au sol
function rnVieLanterne() {
  if (!RNV.lantT) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const c = cv.getContext('2d'),
      gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,.4)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr;
    c.fillRect(0, 0, 64, 64);
    RNV.lantT = new THREE.CanvasTexture(cv);
    RNV.lantM = new THREE.MeshBasicMaterial();
    RNV.lantM.color.setRGB(3.4, 2.3, 0.9); // plus que blanc : la chaîne de rendu en fait un halo
    RNV.lantN = new THREE.MeshBasicMaterial({ color: 0x2a2420 });
    RNV.lantS = new THREE.SpriteMaterial({
      map: RNV.lantT,
      color: 0x6e4a1e,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const G = new THREE.Group(),
    feu = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.11), RNV.lantM),
    toit = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.07, 4), RNV.lantN),
    anse = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.02), RNV.lantN),
    halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: RNV.lantT,
        color: 0xffb35a,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      })
    ),
    // la nappe de lumière autour du garde : une grande lueur douce (un rond posé au sol disparaissait sous l'herbe haute)
    sol = new THREE.Sprite(RNV.lantS);
  // (le villageois regarde vers −z) à bout de bras, à droite et un peu devant
  feu.position.set(0.34, 0.92, -0.26);
  toit.position.set(0.34, 1.03, -0.26);
  toit.rotation.y = Math.PI / 4;
  anse.position.set(0.34, 1.13, -0.26);
  halo.position.set(0.34, 0.95, -0.26);
  halo.scale.set(2.6, 2.6, 1);
  sol.position.set(0.2, 0.8, -0.3);
  sol.scale.set(9, 5.5, 1);
  G.add(feu, toit, anse, halo, sol);
  G.traverse(o => (o.userData.rnSans = 1));
  G.userData.halo = halo;
  return G;
}
function rnVieGardes(t) {
  const nv = rnVieNuit();
  for (const N of (PAY && PAY.pnj) || []) {
    if (!N.job || N.job.k !== 'garde') continue;
    if (!N.lant) {
      if (!nv) continue;
      N.g.add((N.lant = rnVieLanterne()));
    }
    N.lant.visible = nv;
    if (nv) {
      // la flamme tremble un peu
      const k = 2.6 * (1 + 0.08 * Math.sin(t * 9 + N.ph) + 0.05 * Math.sin(t * 23 + N.ph * 3));
      N.lant.userData.halo.scale.set(k, k, 1);
    }
  }
}
