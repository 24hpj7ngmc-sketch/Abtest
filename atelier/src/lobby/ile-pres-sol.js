// [lobby/ile-pres-sol.js] (V25.3, commande « l'île vue de près » du 20/12, lot C) Les chemins en vraie 3D, sur l'île d'essai seulement (plan G, rnIci, packs).
// Le chemin de base, ce sont les pavés de lune : les grands chemins pavés du cœur (ROADS.paths, sorte 0) et le sol peint « Pavés de lune » (3) : des pierres bombées
// et bleutées de 47 cm en quinconce, jointées d'un ciment gris clair qui monte presque à leur ras (on ne voit jamais le sol entre elles), des bordures en pierre
// taillée (packs/kit/T_RockTrim_BaseColor.jpg) le long des chemins, l'herbe qui déborde un peu. Les sentiers (sorte 1) et le sol peint « Terre battue » (2) :
// ornières, petits cailloux en relief, flaques qui reflètent le ciel et leur bourrelet de boue. « Dalles moussues » (4, nouveau à la Pelle) : dalles épaisses
// un peu de travers, mousse en boules entre elles, il en manque une de temps en temps.
// En 3D seulement près du joueur (IPS_R = 30 m ; au-delà les pierres s'enfoncent dans le ciment et le dessin plat prend le relais : ipRubans pour les chemins,
// pelleShader pour le sol peint) ; en lots (une géométrie par sorte de pierre) ; « Qualité : basse » : pas de pierres en 3D.
// Branché dans : payRoads et pgRubans (lobby/paysage-chemins.js, planG-chemins.js), pelleShader (lobby/pelle.js), pksHerbePoser et packsTick (lobby/packs.js).
const IPS_R = 30,
  IPS = {
    uR: { value: 0 }, // la portée des pierres en 3D (0 : le dessin plat partout)
    uOn: { value: 0 }, // 1 : le sol peint se dessine comme ici (pelleShader)
    grp: null,
    im: null,
    rub: [], // les rubans des chemins (dans PAY.root)
    rangs: null, // les pierres des chemins, calculées une fois par tracé
    cle: '',
    cam: null,
    masque: null, // (au mètre) 1 = sur un chemin du plan G : pas de touffe d'herbe
    info: {}
  };
var IPS_PRET; // (au chargement, pgRubans peut passer avant ce fichier)
const ipSolVoulu = () =>
  IPS_PRET &&
  THREE.REVISION === '128' &&
  typeof planGOn === 'function' &&
  planGOn() &&
  rnIci() &&
  typeof packsVoulu === 'function' &&
  packsVoulu();
const IPS_LARG = [3.2, 1.6, 2.2],
  IPS_BORD = 0.26; // la largeur des bordures (les grands chemins pavés)
// le bruit commun des shaders du sol
const IPS_GLSL = `float iH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float iB(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(iH(i), iH(i + vec2(1.0, 0.0)), f.x), mix(iH(i + vec2(0.0, 1.0)), iH(i + vec2(1.0, 1.0)), f.x), f.y); }
// les pavés de lune en quinconce (u : en mètres ; x en travers, y le long) : rend le joint (1 dans le joint), id la nuance, e la distance au bord
float iPave(vec2 u, out float id, out float e){ float r = floor(u.y / 0.5), o = mod(r, 2.0) * 0.25, c = floor((u.x + o) / 0.5);
  vec2 f = vec2(fract((u.x + o) / 0.5), fract(u.y / 0.5)); id = iH(vec2(r, c) + 3.1); e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
  return 1.0 - smoothstep(0.03, 0.075, e); }
// la terre battue : couleur, et la part de flaque (fl) et de boue (bo) ; rut : les ornières (0 hors chemin)
vec3 iTerre(vec2 p, float rut, float pn, out float fl, out float bo){
  float n = iB(p * 0.8) * 0.6 + iB(p * 3.1) * 0.4;
  vec3 t = vec3(0.53, 0.40, 0.27) * (0.8 + 0.35 * n) * (1.0 - 0.3 * rut);
  t = mix(t, vec3(0.66, 0.62, 0.55), step(0.93, iH(floor(p * 9.0))) * 0.55);
  float q = pn + rut * 0.2; fl = smoothstep(0.68, 0.72, q); bo = smoothstep(0.58, 0.68, q) - fl;
  return mix(t, vec3(0.29, 0.20, 0.13), bo * 0.9); }
const vec3 iMortier = vec3(0.80, 0.81, 0.845);`;
// la flaque : un reflet du ciel (de plus en plus fort quand on la regarde de biais)
const IPS_FLAQUE = `vec3 iV = normalize(cameraPosition - iW); float iFr = 0.25 + 0.75 * pow(1.0 - max(iV.y, 0.0), 3.0);
vec3 iCiel = mix(ipHor, ipTop, 0.55 + 0.4 * iV.y);`;
// ================= LE DESSIN PLAT : LES RUBANS DES CHEMINS =================
// (au lieu des rubans bruns de pgRubans pour les sortes 0 et 1) : uv = (en travers, le long, en mètres)
function ipsRubanMat(s) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = sh => {
    sh.uniforms.ipR = IPS.uR;
    sh.uniforms.ipTop = lskyU.cTop;
    sh.uniforms.ipHor = lskyU.cHor;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 ipu;\nvarying vec2 vIpU;\nvarying vec3 vIpW;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvIpU = ipu;\nvIpW = (modelMatrix * vec4(transformed, 1.0)).xyz;'
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float ipR;\nuniform vec3 ipTop, ipHor;\nvarying vec2 vIpU;\nvarying vec3 vIpW;\n' +
          IPS_GLSL
      )
      .replace(
        '#include <color_fragment>',
        s
          ? `#include <color_fragment>
vec3 iW = vIpW; float iFl = 0.0, iBo = 0.0;
{ float rut = exp(-pow((abs(vIpU.x) - 0.55) / 0.17, 2.0)), pn = iB(vec2(vIpU.y * 0.55, vIpU.x * 1.6 + 7.0)) * 0.85 + iB(vec2(vIpU.y * 0.07, 3.0)) * 0.25 - abs(vIpU.x) * 0.1 - 0.06;
  diffuseColor.rgb = iTerre(iW.xz, rut, pn, iFl, iBo); diffuseColor.rgb *= 1.0 - 0.75 * iFl; }`
          : `#include <color_fragment>
vec3 iW = vIpW; float iFl = 0.0;
{ float id, e, j = iPave(vIpU, id, e), ax = abs(vIpU.x);
  vec3 pierre = vec3(0.60, 0.65, 0.79) * (0.84 + (id - 0.5) * 0.32) * (0.86 + 0.14 * smoothstep(0.0, 0.35, e));
  vec3 bord = vec3(0.71, 0.67, 0.6) * (0.85 + 0.25 * iH(vec2(floor(vIpU.y), sign(vIpU.x))));
  vec3 loin = mix(mix(pierre, iMortier, j), bord, smoothstep(${(IPS_LARG[0] - IPS_BORD).toFixed(2)}, ${(IPS_LARG[0] - IPS_BORD + 0.03).toFixed(2)}, ax));
  float pres = ipR > 0.0 ? 1.0 - smoothstep(ipR - 6.0, ipR - 1.0, distance(iW.xz, cameraPosition.xz)) : 0.0;
  diffuseColor.rgb = mix(loin, iMortier * (0.95 + 0.06 * iB(iW.xz * 3.0)), pres); }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (iFl > 0.0) { ${IPS_FLAQUE} totalEmissiveRadiance += iCiel * iFr * iFl * 0.5; }`
      );
  };
  m.customProgramCacheKey = () => 'ipsRuban' + s;
  return m;
}
// un point d'un chemin à la distance d : [x, z, tx, tz] (tx, tz : la direction)
function ipsSur(P, d) {
  const D = P.d,
    n = P.pts.length;
  let k = 0;
  while (k < n - 2 && D[k + 1] < d) k++;
  const a = P.pts[k],
    b = P.pts[k + 1],
    l = D[k + 1] - D[k] || 1,
    t = Math.max(0, Math.min(1, (d - D[k]) / l)),
    tx = (b[0] - a[0]) / l,
    tz = (b[1] - a[1]) / l;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, tx, tz, k];
}
const ipsPont = (P, k) => P.ponts.some(q => k >= q[0] && k < q[1]);
// (payRoads, lobby/paysage-chemins.js) les rubans des grands chemins pavés et des sentiers, un point par mètre, à 12 cm au-dessus du sol
function ipRubans(root) {
  for (const m of IPS.rub) {
    if (m.parent) m.parent.remove(m);
    m.geometry.dispose();
  }
  IPS.rub = [];
  IPS.rangs = null;
  IPS.cle = '';
  IPS.rubOn = ipSolVoulu();
  if (!IPS.rubOn || !ROADS.paths) return;
  for (const s of [0, 1]) {
    const P3 = [],
      U = [],
      I = [],
      W = IPS_LARG[s],
      O = s ? [-W, -W / 2, 0, W / 2, W] : [-W, -W + IPS_BORD, -W / 2, 0, W / 2, W - IPS_BORD, W],
      no = O.length;
    for (const P of ROADS.paths) {
      if (P.s !== s || !P.d) continue;
      const L = P.d[P.d.length - 1];
      let prev = false;
      for (let d = 0; d <= L + 0.01; d += 1) {
        const [x, z, tx, tz, k] = ipsSur(P, Math.min(d, L));
        if (ipsPont(P, k)) {
          prev = false;
          continue;
        }
        const o = P3.length / 3;
        for (const w of O) {
          const px = x - tz * w,
            pz = z + tx * w;
          P3.push(px, hAt(px, pz) + (s ? 0.12 : 0.13), pz); // (le ciment des pavés : presque au ras des pierres)
          U.push(w, d);
        }
        if (prev)
          for (let j = 0; j < no - 1; j++) I.push(o - no + j, o + j, o - no + j + 1, o - no + j + 1, o + j, o + j + 1);
        prev = true;
      }
    }
    if (!I.length) continue;
    const g = new THREE.BufferGeometry(),
      N = new Float32Array(P3.length);
    for (let i = 1; i < N.length; i += 3) N[i] = 1;
    g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('ipu', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    // (le sens des triangles : vers le haut)
    g.computeVertexNormals();
    if (g.getAttribute('normal').getY(0) < 0) {
      for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
      g.setIndex(I);
    }
    const N2 = new Float32Array(P3.length); // (computeVertexNormals a écrit dans N : des normales neuves, vers le haut)
    for (let i = 1; i < N2.length; i += 3) N2[i] = 1;
    g.setAttribute('normal', new THREE.BufferAttribute(N2, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, IPS['mr' + s] || (IPS['mr' + s] = ipsRubanMat(s)));
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.userData.rnSans = 1; // (il reçoit les ombres mais n'en fait pas : sinon il s'ombre lui-même, surtout en « Qualité : basse »)
    root.add(m);
    IPS.rub.push(m);
  }
}
// ================= LE SOL PEINT (pelleShader, lobby/pelle.js) =================
// la part de sable (x), de terre (y), de pavés (z) et de dalles (w) arrive par sommet ; près du joueur, sous les pierres en 3D : le ciment, la terre moussue
function ipSolShader(sh) {
  sh.uniforms.ipR = IPS.uR;
  sh.uniforms.ipTop = lskyU.cTop;
  sh.uniforms.ipHor = lskyU.cHor;
  return {
    tete: 'uniform float ipR;\nuniform vec3 ipTop, ipHor;\n' + IPS_GLSL,
    corps: `float iBo = 0.0;
{
  float s = vPw.x + vPw.y + vPw.z + vPw.w;
  if (s > 0.01) {
    vec2 p = vPp.xz;
    float n = ppB(p * 0.6) * 0.6 + ppB(p * 2.1) * 0.4, g = ppB(p * 9.0);
    float pres = ipR > 0.0 ? 1.0 - smoothstep(ipR - 6.0, ipR - 1.0, distance(p, cameraPosition.xz)) : 0.0;
    vec3 sable = vec3(0.95, 0.86, 0.64) * (0.9 + n * 0.16 + (g - 0.5) * 0.08);
    vec3 terre = iTerre(p, 0.0, iB(p * 0.18 + 3.0) * 1.05 - 0.1, iFl, iBo);
    float id, e, j = iPave(vec2(p.x, p.y), id, e);
    vec3 pave = mix(mix(vec3(0.60, 0.65, 0.79) * (0.84 + (id - 0.5) * 0.32) * (0.86 + 0.14 * smoothstep(0.0, 0.35, e)), iMortier, j), iMortier, pres * smoothstep(0.5, 0.62, vPw.z / s));
    float idd = 0.0, jd = ppMoel(p * 1.3, idd);
    vec3 dalle = mix(vec3(0.58, 0.62, 0.56) * (0.82 + (idd - 0.5) * 0.35), vec3(0.24, 0.36, 0.14) * (0.8 + 0.4 * n), max(jd, step(idd, 0.07)));
    dalle = mix(dalle, vec3(0.27, 0.31, 0.16) * (0.75 + 0.5 * n), pres * smoothstep(0.5, 0.62, vPw.w / s));
    vec3 col = (sable * vPw.x + terre * vPw.y + pave * vPw.z + dalle * vPw.w) / s;
    float k = smoothstep(0.32, 0.62, s + (n - 0.5) * 0.36);
    iFl *= k * vPw.y / s;
    diffuseColor.rgb = mix(diffuseColor.rgb, col * (1.0 - 0.75 * iFl), k);
  }
}`,
    emission: `if (iFl > 0.0) { ${IPS_FLAQUE} totalEmissiveRadiance += iCiel * iFr * iFl * 0.5; }`
  };
}
// le poids d'une peinture v en (x, z) : comme le dessin (les sommets de la grille de 4 m, interpolés)
function ipsPoids(x, z, v) {
  const fx = (x + VH) / VC,
    fz = (z + VH) / VC,
    i = Math.floor(fx),
    j = Math.floor(fz);
  if (i < 0 || j < 0 || i >= VN || j >= VN) return 0;
  const u = fx - i,
    w = fz - j,
    q = i + j * VW,
    e = k => (PEINT[k] === v ? 1 : 0);
  return (e(q) * (1 - u) + e(q + 1) * u) * (1 - w) + (e(q + VW) * (1 - u) + e(q + VW + 1) * u) * w;
}
// ================= LES PIERRES EN 3D =================
// le pavé : une pierre bombée (24 triangles) ; local : x, z dans [-0,5 ; 0,5], y dans [-0,5 ; 0,5]
function ipsPaveGeo(bombe, biseau) {
  const R = [
      [-0.5, -0.5],
      [0, -0.5],
      [0.5, -0.5],
      [0.5, 0],
      [0.5, 0.5],
      [0, 0.5],
      [-0.5, 0.5],
      [-0.5, 0]
    ],
    P = [0, 0.5, 0],
    I = [];
  // le dessus bombé : centre, anneau du bord (les coins un peu plus bas, arrondis) ; puis les côtés jusqu'en bas (24 triangles)
  for (const [x, z] of R) P.push(x * (1 - biseau * 0.3), 0.5 - bombe - (x && z ? 0.08 : 0), z * (1 - biseau * 0.3));
  for (const [x, z] of R) P.push(x, -0.5, z);
  for (let i = 0; i < 8; i++) {
    const a = 1 + i,
      b = 1 + ((i + 1) % 8);
    I.push(0, b, a, a, b, b + 8, a, b + 8, a + 8);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  if (g.getAttribute('normal').getY(0) < 0) {
    for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
    g.setIndex(I);
    g.computeVertexNormals();
  }
  return g;
}
// la matière des pierres : elles s'enfoncent dans le ciment entre IPS_R − 6 et IPS_R (le dessin plat prend le relais)
function ipsPierreMat(o, enf) {
  const m = new THREE.MeshStandardMaterial(o);
  m.onBeforeCompile = sh => {
    sh.uniforms.ipR = IPS.uR;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float ipR;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
#ifdef USE_INSTANCING
{ vec3 c = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  transformed.y -= smoothstep(ipR - 6.0, ipR, distance(c.xz, cameraPosition.xz)) * ${enf.toFixed(2)}; }
#endif`
    );
  };
  m.customProgramCacheKey = () => 'ipsPierre' + enf;
  return m;
}
const IPS_CAP = { pav: 9000, cai: 3000, dal: 2500, mou: 4000, bor: 900, her: 1400 };
function ipsFaire() {
  const G = new THREE.Group(),
    im = {},
    lot = (k, geo, mat, ombre) => {
      const m = new THREE.InstancedMesh(geo, mat, IPS_CAP[k]);
      m.setColorAt(0, new THREE.Color(1, 1, 1));
      m.count = 0;
      m.frustumCulled = false;
      m.userData.ombre = ombre;
      G.add(m);
      im[k] = m;
    };
  lot('pav', ipsPaveGeo(0.2, 0.3), ipsPierreMat({ color: 0xffffff, roughness: 0.62, metalness: 0.04 }, 1.3), false);
  lot('dal', ipsPaveGeo(0.08, 0.14), ipsPierreMat({ color: 0xffffff, roughness: 0.85 }, 1.3), true);
  const ico = new THREE.IcosahedronGeometry(1, 0);
  lot('cai', ico, ipsPierreMat({ color: 0xffffff, roughness: 0.8 }, 1.6), false);
  lot('mou', ico, ipsPierreMat({ color: 0xffffff, roughness: 1 }, 1.6), false);
  // les bordures : la texture de la pierre taillée du kit
  const tb = new THREE.TextureLoader().load(PKS.url + 'kit/T_RockTrim_BaseColor.jpg');
  tb.wrapS = tb.wrapT = THREE.RepeatWrapping;
  if (THREE.sRGBEncoding) tb.encoding = THREE.sRGBEncoding;
  const bg = new THREE.BoxGeometry(1, 1, 1),
    uv = bg.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i) * 0.25 + 0.4);
  lot('bor', bg, ipsPierreMat({ color: 0xffffff, map: tb, roughness: 0.9 }, 1.4), true);
  // l'herbe qui déborde sur les bords : les touffes des packs
  IPS.her = [];
  for (const m0 of PKS.lib.Grass_Small.G.children) {
    const m = new THREE.InstancedMesh(m0.geometry, m0.material, IPS_CAP.her);
    m.count = 0;
    m.frustumCulled = false;
    G.add(m);
    IPS.her.push(m);
  }
  IPS.grp = G;
  IPS.im = im;
  lob.add(G);
}
// les pierres des chemins du plan G (une fois par tracé) : pavés en quinconce (et leurs moitiés au bord), bordures, touffes du bord, cailloux des sentiers
function ipsRangs() {
  const R = { pav: [], bor: [], her: [], cai: [] },
    S0 = (ROADS.paths || []).filter(P => P.s === 0 && P.d),
    // déjà pavé par un autre chemin (aux croisements), ou une place (ses dalles à elle)
    ailleurs = (x, z, pi) => {
      for (let i = 0; i < pi; i++) {
        const Q = S0[i];
        for (let k = 0; k < Q.pts.length - 1; k++) {
          const a = Q.pts[k],
            b = Q.pts[k + 1],
            vx = b[0] - a[0],
            vz = b[1] - a[1],
            l2 = vx * vx + vz * vz || 1,
            t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / l2));
          if (Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t) < IPS_LARG[0] - 0.1) return true;
        }
      }
      for (const n of ROADS.nodes) if (n.R > 3 && Math.hypot(x - n.x, z - n.z) < n.R - 0.4) return true;
      return false;
    };
  const Wp = IPS_LARG[0] - IPS_BORD - 0.02;
  S0.forEach((P, pi) => {
    const L = P.d[P.d.length - 1];
    for (let r = 0, d = 0.25; d < L; r++, d += 0.5) {
      const [x, z, tx, tz, k] = ipsSur(P, d);
      if (ipsPont(P, k)) continue;
      const o = (r % 2) * 0.25,
        ry = Math.atan2(tx, tz);
      for (let c = -7; c <= 6; c++) {
        const u = (c + 0.5) * 0.5 - o;
        let w = 0.47,
          cu = u;
        if (Math.abs(u) + 0.235 > Wp) {
          // la moitié du bord : coupée au ras de la bordure
          const de = Wp - (Math.abs(u) - 0.235) - 0.03;
          if (de < 0.12) continue;
          w = de;
          cu = Math.sign(u) * (Wp - 0.015 - de / 2);
        }
        const px = x - tz * cu,
          pz = z + tx * cu;
        if (ailleurs(px, pz, pi)) continue;
        R.pav.push([px, pz, ry, w, ipH(r, c + 20, pi + 1)]);
      }
      // une bordure par mètre, de chaque côté ; une touffe d'herbe qui déborde, souvent
      if (r % 2 === 0)
        for (const sd of [-1, 1]) {
          const bu = sd * (IPS_LARG[0] - IPS_BORD / 2),
            bx = x - tz * bu,
            bz = z + tx * bu;
          if (
            !ailleurs(bx, bz, pi) &&
            !ailleurs(x - tz * sd * (IPS_LARG[0] + 0.5), z + tx * sd * (IPS_LARG[0] + 0.5), S0.length)
          )
            R.bor.push([bx, bz, ry]);
          if (ipH(r, sd, pi + 7) < 0.7) {
            const hu = sd * (IPS_LARG[0] + 0.05 + 0.2 * ipH(r, sd, pi + 8)),
              hx = x - tz * hu,
              hz = z + tx * hu;
            if (!ailleurs(hx, hz, S0.length))
              R.her.push([hx, hz, ipH(r, sd, pi + 9) * 6.28, 0.8 + 0.5 * ipH(sd, r, pi + 10)]);
          }
        }
    }
  });
  // les cailloux des sentiers de terre : semés en travers, plus serrés hors des ornières
  (ROADS.paths || []).forEach((P, pi) => {
    if (P.s !== 1 || !P.d) return;
    const L = P.d[P.d.length - 1];
    for (let r = 0, d = 0.2; d < L; r++, d += 0.4) {
      const [x, z, tx, tz, k] = ipsSur(P, d);
      if (ipsPont(P, k)) continue;
      for (let c = 0; c < 4; c++) {
        if (ipH(r, c, pi + 31) < 0.45) continue;
        const u = (ipH(c, r, pi + 32) * 2 - 1) * (IPS_LARG[1] - 0.15);
        if (Math.abs(Math.abs(u) - 0.55) < 0.12 && ipH(r, c, pi + 33) < 0.7) continue; // (moins dans les ornières)
        R.cai.push([
          x - tz * u + tx * (ipH(r, c, pi + 34) - 0.5) * 0.35,
          z + tx * u + tz * (ipH(r, c, pi + 34) - 0.5) * 0.35,
          ipH(r, c, pi + 35)
        ]);
      }
    }
  });
  IPS.rangs = R;
  IPS.info.chemins = { pav: R.pav.length, bor: R.bor.length, her: R.her.length, cai: R.cai.length };
}
// (pksHerbePoser, lobby/packs.js) sur un chemin du plan G ? La grille au mètre, faite une fois par tracé
function ipSolSurChemin(x, z) {
  if (!IPS_PRET || !IPS.masque) return false;
  const M = IPS.masque,
    i = Math.floor(x + M.R),
    j = Math.floor(z + M.R);
  return i >= 0 && j >= 0 && i < M.n && j < M.n && M.M[i + j * M.n] === 1;
}
function ipsMasque() {
  const R = Math.ceil(RI) + 2,
    n = R * 2,
    M = new Uint8Array(n * n);
  for (const P of ROADS.paths || []) {
    const W = (IPS_LARG[P.s] || 2) + 0.25;
    for (let k = 0; k < P.pts.length - 1; k++) {
      const a = P.pts[k],
        b = P.pts[k + 1],
        vx = b[0] - a[0],
        vz = b[1] - a[1],
        l2 = vx * vx + vz * vz || 1;
      for (let j = Math.floor(Math.min(a[1], b[1]) - W); j <= Math.ceil(Math.max(a[1], b[1]) + W); j++)
        for (let i = Math.floor(Math.min(a[0], b[0]) - W); i <= Math.ceil(Math.max(a[0], b[0]) + W); i++) {
          const x = i + 0.5,
            z = j + 0.5,
            t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / l2));
          if (Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t) > W) continue;
          const ii = i + R,
            jj = j + R;
          if (ii >= 0 && jj >= 0 && ii < n && jj < n) M[ii + jj * n] = 1;
        }
    }
  }
  IPS.masque = { M, n, R };
}
// ---- remplir les lots autour du joueur (quand il a bougé de 4 m ou tourné)
const IPSD = new THREE.Object3D(),
  IPSC = new THREE.Color();
function ipsRemplir(cx, cz, fx, fz) {
  const im = IPS.im,
    n = { pav: 0, cai: 0, dal: 0, mou: 0, bor: 0, her: 0 },
    R = IPS_R,
    R2 = R * R,
    vu = (x, z, r) => {
      const dx = x - cx,
        dz = z - cz,
        d2 = dx * dx + dz * dz;
      if (d2 > (R + r) * (R + r)) return false;
      return d2 < 64 || dx * fx + dz * fz > -6;
    },
    pose = (k, x, y, z, ry, sx, sy, sz, c, rx, rz) => {
      if (n[k] >= IPS_CAP[k]) return;
      IPSD.position.set(x, y, z);
      IPSD.rotation.set(rx || 0, ry, rz || 0, 'YXZ');
      IPSD.scale.set(sx, sy, sz);
      IPSD.updateMatrix();
      im[k].setMatrixAt(n[k], IPSD.matrix);
      im[k].setColorAt(n[k], IPSC.setRGB(c[0], c[1], c[2]));
      n[k]++;
    },
    // la teinte d'un pavé de lune : bleutée, un peu différente d'une pierre à l'autre
    lune = h => [
      (0.4 + 0.1 * (h - 0.5)) * (0.8 + h * 0.35),
      (0.46 + 0.08 * (h - 0.5)) * (0.8 + h * 0.35),
      0.66 * (0.84 + h * 0.3)
    ];
  const Rg = IPS.rangs;
  // les chemins pavés : pavés (posés dans le ciment du ruban, 12 cm au-dessus du sol), bordures, touffes
  for (const [x, z, ry, w, h] of Rg.pav) {
    if (!vu(x, z, 0.5)) continue;
    pose('pav', x, hAt(x, z) + 0.12 - 0.01, z, ry + (h - 0.5) * 0.06, w, 0.1, 0.47, lune(h));
  }
  for (const [x, z, ry] of Rg.bor) {
    if (!vu(x, z, 1)) continue;
    const h = ipH(Math.round(x * 3), Math.round(z * 3), 5);
    pose('bor', x, hAt(x, z) + 0.12 + 0.03, z, ry + Math.PI / 2, 0.99, 0.2, IPS_BORD, [
      1.5 + 0.2 * h,
      1.5 + 0.16 * h,
      1.45 + 0.12 * h
    ]);
  }
  // les sentiers : les cailloux
  for (const [x, z, h] of Rg.cai) {
    if (!vu(x, z, 0.2)) continue;
    const t = 0.035 + 0.075 * h * h + 0.02;
    pose('cai', x, hAt(x, z) + 0.12 + t * 0.1, z, h * 9, t * (0.9 + 0.3 * h), t * 0.55, t, [
      0.46 + 0.16 * h,
      0.4 + 0.13 * h,
      0.33 + 0.1 * h
    ]);
  }
  // le sol peint autour : pavés (3), cailloux sur la terre (2), dalles moussues (4)
  const Rp = R - 4,
    i0 = Math.floor((cx - Rp) / 0.5),
    i1 = Math.ceil((cx + Rp) / 0.5),
    j0 = Math.floor((cz - Rp) / 0.5),
    j1 = Math.ceil((cz + Rp) / 0.5);
  // un coup d'œil sur la grille de 4 m : y a-t-il de la peinture près d'ici ?
  let peint = false;
  for (let j = Math.floor((cz - R + VH) / VC); j <= Math.ceil((cz + R + VH) / VC) && !peint; j++)
    for (let i = Math.floor((cx - R + VH) / VC); i <= Math.ceil((cx + R + VH) / VC); i++)
      if (i >= 0 && j >= 0 && i <= VN && j <= VN && PEINT[i + j * VW] >= 2) {
        peint = true;
        break;
      }
  if (peint) {
    const grad = (x, z) => [(hAt(x + 0.5, z) - hAt(x - 0.5, z)) / 1, (hAt(x, z + 0.5) - hAt(x, z - 0.5)) / 1];
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const o = j % 2 ? 0.25 : 0,
          x = (i + 0.5) * 0.5 - o,
          z = (j + 0.5) * 0.5;
        if ((x - cx) * (x - cx) + (z - cz) * (z - cz) > Rp * Rp || !vu(x, z, 0.5)) continue;
        if (ipsPoids(x, z, 3) > 0.45) {
          const h = ipH(i, j, 3),
            [gx, gz] = grad(x, z);
          pose(
            'pav',
            x,
            hAt(x, z) - 0.015,
            z,
            (h - 0.5) * 0.06,
            0.47,
            0.1,
            0.47,
            lune(h),
            Math.atan(gz),
            -Math.atan(gx)
          );
        } else if (ipsPoids(x, z, 2) > 0.5 && ipH(i, j, 21) < 0.45) {
          const h = ipH(i, j, 22),
            t = 0.035 + 0.075 * h * h + 0.02,
            ox = (ipH(i, j, 23) - 0.5) * 0.4,
            oz = (ipH(i, j, 24) - 0.5) * 0.4;
          pose('cai', x + ox, hAt(x + ox, z + oz) + t * 0.1, z + oz, h * 9, t * (0.9 + 0.3 * h), t * 0.55, t, [
            0.46 + 0.16 * h,
            0.4 + 0.13 * h,
            0.33 + 0.1 * h
          ]);
        }
      }
    // les dalles : une grille de 0,8 m en quinconce, chaque dalle un peu de travers ; il en manque une de temps en temps ; de la mousse en boules entre elles
    const d0 = Math.floor((cz - Rp) / 0.78),
      d1 = Math.ceil((cz + Rp) / 0.78);
    for (let j = d0; j <= d1; j++)
      for (let i = Math.floor((cx - Rp) / 0.8) - 1; i <= Math.ceil((cx + Rp) / 0.8); i++) {
        const x = (i + 0.5) * 0.8 - (j % 2 ? 0.4 : 0),
          z = (j + 0.5) * 0.78;
        if ((x - cx) * (x - cx) + (z - cz) * (z - cz) > Rp * Rp || !vu(x, z, 0.6) || ipsPoids(x, z, 4) < 0.45) continue;
        const h = ipH(i, j, 41),
          [gx, gz] = grad(x, z);
        if (h > 0.07) {
          const g2 = 0.36 + 0.22 * ipH(i, j, 42);
          pose(
            'dal',
            x + (ipH(i, j, 43) - 0.5) * 0.06,
            hAt(x, z) + 0.02 + 0.03 * ipH(i, j, 44),
            z + (ipH(i, j, 45) - 0.5) * 0.06,
            (ipH(i, j, 46) - 0.5) * 0.3,
            0.62 + 0.12 * ipH(i, j, 47),
            0.12 + 0.05 * ipH(i, j, 48),
            0.58 + 0.12 * ipH(i, j, 49),
            [g2 * 0.95, g2 * 1.02, g2 * 0.92],
            Math.atan(gz) + (ipH(i, j, 50) - 0.5) * 0.09,
            -Math.atan(gx) + (ipH(i, j, 51) - 0.5) * 0.09
          );
        }
        // la mousse : aux coins, en boules
        for (let m = 0; m < 3; m++) {
          if (ipH(i, j, 52 + m) < 0.35) continue;
          const mx = x + (m === 1 ? 0 : m ? 0.4 : -0.4) + (ipH(i, j, 55 + m) - 0.5) * 0.15,
            mz = z + (m === 1 ? 0.39 : 0) + (ipH(i, j, 58 + m) - 0.5) * 0.15,
            r = 0.05 + 0.08 * ipH(i, j, 61 + m),
            v = 0.7 + 0.4 * ipH(i, j, 64 + m);
          pose('mou', mx, hAt(mx, mz) + r * 0.35, mz, m, r * 1.2, r * 0.75, r, [0.3 * v, 0.5 * v, 0.17 * v]);
        }
      }
  }
  for (const k in im) {
    im[k].count = n[k];
    im[k].visible = n[k] > 0;
    im[k].instanceMatrix.needsUpdate = true;
    if (im[k].instanceColor) im[k].instanceColor.needsUpdate = true;
  }
  // les touffes du bord des chemins pavés
  let nh = 0;
  for (const [x, z, ry, s] of Rg.her) {
    if (nh >= IPS_CAP.her || !vu(x, z, 0.5)) continue;
    const k = PKS.lib.Grass_Small.s * s;
    IPSD.position.set(x, hAt(x, z) + 0.06, z);
    IPSD.rotation.set(0, ry, 0);
    IPSD.scale.set(k, k, k);
    IPSD.updateMatrix();
    for (const m of IPS.her) m.setMatrixAt(nh, IPSD.matrix);
    nh++;
  }
  for (const m of IPS.her) {
    m.count = nh;
    m.visible = nh > 0;
    m.instanceMatrix.needsUpdate = true;
  }
  n.her = nh;
  IPS.info.n = n;
}
function ipSolOter() {
  if (IPS.grp) {
    if (IPS.grp.parent) IPS.grp.parent.remove(IPS.grp);
    for (const k in IPS.im) IPS.im[k].dispose && IPS.im[k].dispose();
    IPS.grp = null;
    IPS.im = null;
  }
  IPS.cam = null;
  IPS.cle = '';
  IPS.uR.value = 0;
  IPS.uOn.value = 0;
  IPS.masque = null;
  if (IPS.rubOn && typeof payRoads === 'function') payRoads(); // (les rubans bruns d'avant reviennent)
}
// (packsTick, lobby/packs.js) à chaque image
function ipSolTick() {
  if (!ipSolVoulu() || !PKS.on || !PKS.lib) {
    if (IPS.grp || IPS.rubOn) ipSolOter();
    return;
  }
  if (!IPS.rubOn && typeof payRoads === 'function') payRoads(); // (les rubans d'avant : à refaire une fois)
  const bas = rnBas(),
    cle =
      (ROADS.paths || []).length +
      '|' +
      ROADS.edges.length +
      '|' +
      Math.round(RI) +
      '|' +
      save.vil.length +
      '|' +
      (RN.sol || 0);
  if (cle !== IPS.cle) {
    IPS.cle = cle;
    ipsRangs();
    ipsMasque();
    IPS.cam = null;
    if (PKS.herbe) pksHerbePoser();
  }
  IPS.uOn.value = 1;
  IPS.uR.value = bas ? 0 : IPS_R;
  if (bas) {
    if (IPS.grp) IPS.grp.visible = false;
    return;
  }
  if (!IPS.grp) ipsFaire();
  IPS.grp.visible = true;
  const cx = LB.x,
    cz = LB.z,
    fx = -Math.sin(LB.yaw),
    fz = -Math.cos(LB.yaw),
    c = IPS.cam;
  if (!c || Math.hypot(cx - c[0], cz - c[1]) > 4 || fx * c[2] + fz * c[3] < 0.9 || c[4] !== IPS.peintN) {
    IPS.cam = [cx, cz, fx, fz, IPS.peintN];
    ipsRemplir(cx, cz, fx, fz);
  }
  for (const k in IPS.im) if (!IPS.im[k].userData.ombre && IPS.im[k].castShadow) IPS.im[k].castShadow = false;
}
IPS_PRET = true;
