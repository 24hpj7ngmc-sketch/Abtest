// [lobby/terrain.js] Le terrain de l'île : grille de sommets sculptable, hauteurs, rayon selon l'évolution, la liste des mini-jeux (LGAMES), couleurs du sol, mer de nuages.
// (grande île, V19.6) La grille passe à 241 × 241 sommets (960 m de large) pour la grande île (rayon × 1,5 : 300 → 450 m, ilR ; aujourd'hui seulement l'île d'essai
// « au maximum », ILG). Une île de taille normale garde sa sauvegarde et son paquet réseau d'avant (161 × 161 lettres, le milieu de la grille : terrTexte) ;
// terrMigre relit les trois tailles (121, 161, 241).
// ---- l'île : un terrain que le joueur sculpte. Grille de sommets tous les 4 m (241 × 241, 960 m de large ; 161 × 161 jusqu'à la V19.5 : géants), hauteurs de -3 à +10 m. Le rayon de l'île grandit avec son évolution (200 → 300 m, ILR2 de lobby/plan.js) ; le bord et le parvis des portails restent à 0.
// L'ancienne grille (VN 120, 121 × 121 sommets, 480 m) tenait dans la nouvelle, 20 sommets plus loin de chaque bord : terrMigre la recentre, le même point du monde garde sa hauteur.
const VN = 240,
  VC = 4,
  VH = (VN * VC) / 2,
  VW = VN + 1,
  NV = VW * VW,
  TMIN = -3,
  TMAX = 10,
  TMAXP = 30, // (relief de base) la Pelle monte jusque-là sur une île où l'essai des packs est allumé (tMax)
  TMAXL = 32, // ce qu'on accepte en relisant un relief (sauvegarde, réseau)
  PADR = 11.5,
  VNS = 160, // la grille d'une île de taille normale, telle qu'elle est sauvegardée et envoyée (161 × 161 lettres)
  ILR = ILR2; // (géants) 200, 220, 240, 260, 280, 300 : le nom ILR reste pour le code qui le lit (et __g)
// TH = le relief sculpté par le joueur (sauvegardé) ; MH = la montagne, qui pousse avec le niveau de l'île ; HTT = hauteur réelle du sol = TH + MH
const MH = new Float32Array(NV),
  HTT = new Float32Array(NV),
  MTH = [0, 6, 12, 18, 24, 30, 30];
let MHc = 0,
  NATK = 0,
  MHtop = 0; // hauteur du sommet par niveau d'île, centre de la montagne (là où se tient le hall du village de départ)
const TH = new Float32Array(NV),
  TLOCK = new Uint8Array(NV),
  TFIX = new Uint8Array(NV),
  VPX = new Float32Array(NV),
  VPZ = new Float32Array(NV),
  VNo = new Float32Array(NV * 3),
  VCo = new Float32Array(NV * 3),
  PEINT = new Uint8Array(NV), // (V19.18) le sol peint à la Pelle, sur son île d'essai : 0 l'herbe, 1 le sable, 2 la terre, 3 les pavés (lobby/pelle.js)
  TPEC = [null, K.rgb(0xe8d39a), K.rgb(0x8f6d4a), K.rgb(0xc9d3ec), K.rgb(0x9aa58c)]; // leur couleur sans les packs (le dessin fin : pelleShader)
let RI = ILR2[0],
  TIDX = [],
  TP = null,
  TNo = null,
  TCo = null,
  TPk = null; // (V19.18) la part de sable, de terre et de pavés de chaque sommet dessiné (attribut 'pkw')
const LOBS = []; // LOBS : obstacles fixes [x, z, rayon]
// un relief sous sa forme de sauvegarde (une lettre par sommet, 'M' = plat) rendu au format d'à présent : l'ancienne grille (121 × 121 lettres) est recentrée à la même place ; autre longueur : rien
function terrMigre(t) {
  if (typeof t !== 'string') return '';
  if (t.length === NV) return t;
  const O = Math.round(Math.sqrt(t.length));
  if (O * O !== t.length || O > VW || O < 3 || (VW - O) % 2) return '';
  const d = (VW - O) / 2,
    rows = [];
  for (let j = 0; j < VW; j++)
    rows.push(
      j >= d && j < d + O
        ? 'M'.repeat(d) + t.slice((j - d) * O, (j - d + 1) * O) + 'M'.repeat(VW - d - O)
        : 'M'.repeat(VW)
    );
  return rows.join('');
}
const tMax = () => (PKS && PKS.on ? TMAXP : TMAX);
// (V21.2) sur son île d'essai, la Pelle monte le sol jusqu'à 200 m (TCIEL : « les montagnes augmentent la limite également »)
const TCIEL = 200,
  tMaxQ = q => (creuxOn() ? Math.max(tMax(), TCIEL - MH[q]) : tMax());
function terrSave() {
  if (VISIT.on) return;
  save.terr = terrTexte();
  const c = creuxTexte(); // (V21.2) ce qui est creusé sous -3 m
  if (c) save.creux = c;
  else delete save.creux;
}
// le relief du joueur sous sa forme de sauvegarde et de réseau : une lettre par sommet ('M' = plat) ; toute la grille pour une grande île,
// son milieu (161 × 161, comme avant) pour une île de taille normale
function terrTexte(grand) {
  const O = (grand === undefined ? RI > VNS * 2 : grand) ? VW : VNS + 1,
    d = (VW - O) / 2;
  let t = '';
  for (let j = d; j < d + O; j++)
    for (let i = d; i < d + O; i++)
      t += String.fromCharCode(77 + Math.max(TMIN * 4, Math.min(TMAXL * 4, Math.round(TH[i + j * VW] * 4))));
  return t;
}
// ---- (V21.2) creuser plus profond, sur son île d'essai : le sol descend jusqu'à 96 m sous le bord de l'île (TPROF), dans la montagne aussi, sans jamais percer
// la roche sous l'île (vil.dessous : son profil, mis à l'échelle de l'île ; plus mince vers le bord). save.terr garde -3 m au plus bas (une version d'avant le relit) ;
// ce qui descend plus bas va dans save.creux : des suites « valeur (quarts de mètre, base 36, vide : celle de save.terr), longueur en base 36, virgule »
const TPROF = 96,
  SOUSP = [
    [0, -34],
    [5, -24],
    [13, -14.5],
    [24, -7],
    [34, -2.6],
    [37.4, -1.5]
  ];
// la hauteur de la roche sous l'île, à r m du centre
function sousIle(r) {
  const s = (typeof lUnder !== 'undefined' && lUnder.scale.x) || 1,
    m = r / s;
  for (let k = 1; k < SOUSP.length; k++)
    if (m <= SOUSP[k][0]) {
      const a = SOUSP[k - 1],
        b = SOUSP[k];
      return (a[1] + ((b[1] - a[1]) * (m - a[0])) / (b[0] - a[0])) * s;
    }
  return SOUSP[SOUSP.length - 1][1] * s;
}
const creuxOn = () => typeof consOn === 'function' && consOn();
// le plus bas que le relief du joueur (TH) peut descendre à ce sommet
function tMinQ(q) {
  if (!creuxOn()) return TMIN;
  const g = Math.max(-TPROF, Math.min(TMIN, sousIle(Math.hypot(VPX[q], VPZ[q])) + 4));
  return Math.min(TMIN, g - MH[q]);
}
function creuxTexte() {
  let t = '',
    v = '',
    n = 0,
    any = false;
  for (let i = 0; i <= NV; i++) {
    const w = i < NV ? (TH[i] < TMIN || TH[i] > TMAXL ? Math.round(TH[i] * 4).toString(36) : '') : null;
    if (w === v) {
      n++;
      continue;
    }
    if (n) t += v + ':' + n.toString(36) + ',';
    if (w) any = true;
    v = w;
    n = 1;
  }
  return any ? t : '';
}
// relit save.creux par-dessus save.terr (seulement là où save.terr dit -3 m : sinon le relief a changé ailleurs, on garde -3)
function creuxLire(c) {
  if (typeof c !== 'string' || !c) return;
  let i = 0;
  for (const s of c.split(',')) {
    if (!s) continue;
    const k = s.indexOf(':'),
      v = k > 0 ? parseInt(s.slice(0, k), 36) / 4 : NaN,
      n = parseInt(s.slice(k + 1), 36) || 0;
    if (i + n > NV) return;
    if (Number.isFinite(v))
      for (let q = i; q < i + n; q++)
        if ((v < TMIN && TH[q] === TMIN) || (v > TMAXL && TH[q] === TMAXL))
          TH[q] = Math.max(-TPROF - 200, Math.min(TCIEL + 100, v));
    i += n;
  }
}
// ---- (grande île) ILG : l'île affichée est une grande île (rayon × 1,5). Chez soi : l'île d'essai « au maximum » ; en visite : le paquet de l'île le dit (gr: 1)
let ILG = false;
const ileGrandeMien = () => {
    const E = window.ESSAI && window.ESSAI.essai();
    return !!(E && E.sorte === 'mien' && E.depart === 'max');
  },
  // (V19.20) la grande île grandit de 225 m à 450 m (ILGR, lobby/paliers.js)
  ilR = e => (ILG ? [225, 270, 315, 360, 405, 450] : ILR2)[Math.max(1, Math.min(6, e || 1)) - 1];
if (typeof save.terr === 'string') {
  const t = terrMigre(save.terr), // la sauvegarde reste telle quelle (une île de taille normale garde ses 161 × 161 lettres)
    rd = c => Math.max(TMIN, Math.min(TMAXL, (c - 77) / 4));
  if (t.length === NV) {
    for (let i = 0; i < NV; i++) TH[i] = rd(t.charCodeAt(i));
    save.terr = terrTexte(ileGrandeMien()); // une vieille sauvegarde (121 × 121) est réécrite au format d'à présent
    creuxLire(save.creux); // (V21.2) le creusé profond
  }
}
// (V19.18) le sol peint sous sa forme de sauvegarde : des suites « valeur, longueur en base 36, virgule » (une île toute en herbe : une seule suite)
function peintTexte() {
  let t = '',
    v = PEINT[0],
    n = 0;
  for (let i = 0; i <= NV; i++) {
    if (i < NV && PEINT[i] === v) {
      n++;
      continue;
    }
    t += v + n.toString(36) + ',';
    if (i < NV) {
      v = PEINT[i];
      n = 1;
    }
  }
  return t;
}
function peintLire(t) {
  PEINT.fill(0);
  if (typeof t !== 'string') return;
  let i = 0;
  for (const s of t.split(',')) {
    if (!s) continue;
    const v = Math.min(4, +s[0] || 0), // (V25.3) 4 : les dalles moussues ; les versions d'avant le lisent 3 (des pavés)
      n = parseInt(s.slice(1), 36) || 0;
    if (i + n > NV) return PEINT.fill(0);
    PEINT.fill(v, i, i + n);
    i += n;
  }
}
if (typeof save.peint === 'string') peintLire(save.peint);
function hAt(x, z) {
  const fx = Math.max(0, Math.min(VN - 1e-4, (x + VH) / VC)),
    fz = Math.max(0, Math.min(VN - 1e-4, (z + VH) / VC)),
    i = fx | 0,
    j = fz | 0,
    u = fx - i,
    v = fz - j,
    a = HTT[i + j * VW],
    b = HTT[i + 1 + j * VW],
    c = HTT[i + (j + 1) * VW],
    d = HTT[i + 1 + (j + 1) * VW];
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}
// ---- le décor de l'île (Céleste) : couleurs du sol, ciel, mer de nuages, lumière, eau
const tcOf = o => {
  const r = {};
  for (const k in o) r[k] = K.rgb(o[k]);
  return r;
};
const ENV = [
  null,
  {
    n: 'Céleste',
    tc: tcOf({
      a: 0x5d9a58,
      b: 0x86bd6a,
      c: 0x9fc47a,
      rock: 0x8d88a6,
      rockD: 0x6a6684,
      snow: 0xf3f1fa,
      sand: 0xd8cba0,
      mud: 0x8a7c62,
      rim: 0xb9b4c8,
      pad: 0xe4dfd2
    }),
    sky: [0x0f123d, 0x5447a3, 0xffbda3, 0x33bf9e, 0xffcc9e, 1],
    cld: [0x574f9e, 0xffdedb, 0xffc7a8],
    fog: 0xb9a0cf,
    hemi: [0xd9dcff, 0x7a6aa0, 0.82],
    sun: [0xffe6cc, 0.78],
    rim: [0xff9d8a, 0.3],
    water: [0x4fb6e8, 0.72],
    glow: 0xa77bff,
    mote: 0xfff2c4
  }
];
let TC = ENV[1].tc;
const terrM = new THREE.Mesh(
  new THREE.BufferGeometry(),
  new THREE.MeshLambertMaterial({
    vertexColors: true,
    map: tex(256, '#f1f4ea', ['#dfe7d2', '#ffffff', '#d0dcc2', '#f7fbef'], 900, 1.2, 5, 1)
  })
);
terrM.frustumCulled = false;
terrM.material.onBeforeCompile = sh => pelleShader(sh); // (V19.18) le sol peint : sable, terre, pavés (lobby/pelle.js ; three.js r128 seulement)
lob.add(terrM);
function terrDraw() {
  // (relief de base) sur une île où l'essai des packs est allumé, le relief du joueur (TH) monte jusqu'à 30 m et reste vert : la roche et la neige
  // ne viennent que de la montagne (la couleur se calcule sans la partie haute de TH) et des pentes raides
  const vert = !!(PKS && PKS.on);
  for (let i = 0; i < NV; i++) HTT[i] = TFIX[i] ? 0 : TH[i] + MH[i];
  const H = (i, j) => HTT[Math.max(0, Math.min(VN, i)) + Math.max(0, Math.min(VN, j)) * VW];
  for (let j = 0; j < VW; j++)
    for (let i = 0; i < VW; i++) {
      const q = i + j * VW,
        x = VPX[q],
        z = VPZ[q],
        r = Math.hypot(x, z);
      if (r > RI + 3) continue;
      const h0 = HTT[q],
        nx = -(H(i + 1, j) - H(i - 1, j)) / (2 * VC),
        nz = -(H(i, j + 1) - H(i, j - 1)) / (2 * VC),
        l0 = 1 / Math.hypot(nx, 1, nz),
        h = vert && !TFIX[q] ? h0 - Math.min(30, Math.max(0, TH[q])) : h0, // (V21.2) au-delà de 30 m, une montagne de la Pelle prend la roche et la neige
        l = vert ? Math.min(1, l0 * 1.25) : l0; // des collines vertes : la roche seulement sur les vraies falaises
      VNo[q * 3] = nx * l0;
      VNo[q * 3 + 1] = l0;
      VNo[q * 3 + 2] = nz * l0;
      const n1 = vn(x * 0.07 + 3, z * 0.07 + 9),
        n2 = vn(x * 0.23 + 11, z * 0.23 + 5);
      let c = K.mix(K.mix(TC.a, TC.b, sst(0.25, 0.8, n1)), TC.c, sst(0.55, 0.95, n2) * 0.6);
      c = K.mix(c, K.mix(TC.rock, TC.rockD, n2), sst(0.06, 0.2, 1 - l));
      c = K.mix(c, K.mix(TC.rock, TC.rockD, n1), sst(6, 13, h + n2 * 3) * 0.55);
      if (palA(5)) c = K.mix(c, TC.snow, sst(19, 26, h + n2 * 4)); // (V19.20) la neige à partir du palier 5 (lobby/paliers.js)
      c = K.mix(c, TC.sand, sst(-0.25, -0.8, h));
      c = K.mix(c, TC.mud, sst(-1.6, -2.6, h));
      if (h < -4) c = K.mix(c, K.mix(TC.rockD, TC.mud, n1 * 0.6), sst(-4, -12, h)); // (V21.2) au fond d'un trou profond : la roche
      c = K.mix(c, TC.rim, sst(RI - 4.5, RI - 1.5, r) * 0.8);
      c = K.mix(c, TC.pad, sst(PADR + 1, PADR - 2.5, citDist(x, z) - CIT.P.Rin + PADR)); // le dallage : dans la cour seulement
      if (PEINT[q]) c = K.mix(c, TPEC[PEINT[q]], 0.9); // (V19.18) le sol peint à la Pelle
      VCo[q * 3] = c[0];
      VCo[q * 3 + 1] = c[1];
      VCo[q * 3 + 2] = c[2];
    }
  for (let k = 0; k < TIDX.length; k++) {
    const i = TIDX[k];
    TP[k * 3 + 1] = HTT[i];
    TNo[k * 3] = VNo[i * 3];
    TNo[k * 3 + 1] = VNo[i * 3 + 1];
    TNo[k * 3 + 2] = VNo[i * 3 + 2];
    TCo[k * 3] = VCo[i * 3];
    TCo[k * 3 + 1] = VCo[i * 3 + 1];
    TCo[k * 3 + 2] = VCo[i * 3 + 2];
    if (TPk) {
      const p = PEINT[i];
      TPk[k * 4] = p === 1 ? 1 : 0;
      TPk[k * 4 + 1] = p === 2 ? 1 : 0;
      TPk[k * 4 + 2] = p === 3 ? 1 : 0;
      TPk[k * 4 + 3] = p === 4 ? 1 : 0; // (V25.3) les dalles moussues (lobby/ile-pres-sol.js)
    }
  }
  for (const n of ['position', 'normal', 'color', 'pkw'])
    if (terrM.geometry.getAttribute(n)) terrM.geometry.getAttribute(n).needsUpdate = true;
  if (window.__rn) window.__rn.sol = (window.__rn.sol || 0) + 1; // (nouveau rendu) le sol a changé : l'herbe haute se repose (lobby/rendu-herbe.js)
  payMark();
  if (EAU && EAU.W) EAU.dort = false; // (V21.2) le sol a changé : l'eau se remet à couler (lobby/eau.js)
}
const lUnder = lput('vil.dessous', 0, 0, 0, 0),
  lUnderK = lUnder.scale.x;
// l'eau : elle apparaît là où l'on creuse assez profond
const lWater = new THREE.Mesh(
  new THREE.CircleGeometry(1, 56),
  new THREE.MeshPhongMaterial({
    color: 0x4fb6e8,
    transparent: true,
    opacity: 0.72,
    shininess: 90,
    specular: 0xffffff,
    depthWrite: false
  })
);
lWater.rotation.x = -Math.PI / 2;
lWater.position.y = -0.75;
lob.add(lWater);
