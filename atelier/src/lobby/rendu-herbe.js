// [lobby/rendu-herbe.js] (nouveau rendu de l'île d'essai, étape 3) Le sol nuancé, l'herbe haute et le vent.
// Le sol : des nuances dans l'herbe (taches sombres, taches claires, du grain), à la suite de pelleShader (lobby/pelle.js : vPp, ppB), seulement là où le sol est vert ;
// les chemins, la roche et la peinture de la Pelle ne changent pas.
// L'herbe haute : des touffes de brins en lot (InstancedMesh), seulement autour du joueur (75 m devant lui), posées sur des grilles fixes (comme pksHerbePoser) : quatre anneaux,
// de moins en moins serrés et de moins en moins de brins au loin (≈ 9 000 touffes, ≈ 0,1 M de triangles ; la recette des photos : 50 000 touffes, 1,4 M). Les anneaux se fondent
// l'un dans l'autre dans le shader (rien ne saute en marchant). Elle reçoit les ombres et n'en fait pas ; normales vers le haut (elle s'éclaire comme le sol).
// Où elle pousse (rnSolTuile, une carte au mètre faite par tuiles de 32 m, refaite quand le sol ou le village change) : là où le sol est vert, ni sur les chemins, ni sur le sol
// peint (PEINT), ni dans l'eau, ni sur les pentes raides, ni sous les bâtiments, ni sur la Grand-Place. Rien ne dépend de la place des biomes.
// Bouton DEV « Herbe haute ». Branché dans rnAllumer, rnEteindre, rnRegler (lobby/rendu.js) et terrDraw (lobby/terrain.js : window.__rn.sol).
const RN_HERBE = [
  // [pas de la grille, début, fin (m), brins, étages, largeur des brins, touffes au plus]
  // (12/12) cinq anneaux : bien plus serrée et plus fine près de soi (les images de Frédéric : un tapis de brins fins), pour le même nombre de triangles
  // les plafonds ne doivent jamais être atteints (sinon l'herbe manque d'un côté : la grille se remplit rangée par rangée) : tests/runrendu.js le vérifie
  [0.2, -4, 6, 6, 2, 0.85, 4200],
  [0.34, 4, 14, 5, 2, 1.05, 4400],
  [0.5, 12, 28, 4, 1, 1.5, 5800],
  [0.75, 25, 48, 4, 1, 1.8, 6200],
  [1.2, 44, 80, 3, 1, 2.8, 6000]
];
const RNH = {
  lots: null,
  tuiles: new Map(),
  der: null,
  sig: '',
  px: 1e9,
  pz: 1e9,
  yaw: 0,
  n: 0,
  nb: [0, 0, 0, 0, 0],
  file: [],
  refaire: false,
  k: 9
};
// une touffe : des brins autour d'un point, pied sombre et pointe claire ; rnF = la part de la hauteur (le vent plie la pointe)
function rnTouffe(nb, etages, larg, graine) {
  const pos = [],
    col = [],
    nor = [],
    ff = [],
    idx = [],
    r = pksRnd(graine);
  for (let b = 0; b < nb; b++) {
    const a = r() * 6.283,
      d = r() * 0.3,
      bx = Math.cos(a) * d,
      bz = Math.sin(a) * d,
      h = 0.34 + r() * 0.42,
      w = (0.03 + r() * 0.02) * larg,
      ya = r() * 3.14,
      lean = (r() - 0.5) * 0.5,
      cx = Math.cos(ya),
      sz = Math.sin(ya),
      base = pos.length / 3,
      E =
        etages === 2
          ? [
              [0, 1],
              [0.55, 0.7],
              [1, 0.04]
            ]
          : [
              [0, 1],
              [1, 0.06]
            ];
    for (const [f, wf] of E) {
      const y = h * f,
        off = lean * f * f * h;
      for (const sd of [-1, 1]) {
        pos.push(bx + cx * sd * w * wf - sz * off, y, bz + sz * sd * w * wf + cx * off);
        nor.push(0, 1, 0);
        col.push(0.11 + 0.36 * f, 0.27 + 0.42 * f, 0.07 + 0.13 * f);
        ff.push(f);
      }
    }
    for (let e = 0; e < E.length - 1; e++) {
      const q = base + e * 2;
      idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('rnF', new THREE.Float32BufferAttribute(ff, 1));
  g.setIndex(idx);
  return g;
}
// le vent et le fondu des anneaux, dans le shader de l'herbe
function rnHerbeShader(sh, U) {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader
    .replace(
      '#include <common>',
      '#include <common>\nattribute float rnF;\nuniform vec3 rnCam;\nuniform vec2 rnR;\nuniform float rnT;\nuniform float rnVent;\nvarying vec3 vRnW;\nvarying float vRnF;'
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
{
  vec3 rnO = instanceMatrix[3].xyz;
  float rnD = distance(rnO.xz, rnCam.xz);
  float rnK = smoothstep(rnR.x, rnR.x + 3.0, rnD) * (1.0 - smoothstep(rnR.y - 4.0, rnR.y, rnD));
  rnK *= smoothstep(0.5, 1.7, rnD); // rien dans les pieds : une touffe collée à l'œil fait des brins énormes (les images de Frédéric n'ont pas d'herbe à moins de 1,5 m)
  transformed.y *= rnK;
  float rnS = dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);
  float rnV = sin(rnT * 1.7 + rnO.x * 0.31 + rnO.z * 0.23) * 0.6 + sin(rnT * 0.7 + rnO.x * 0.05 - rnO.z * 0.07) + sin(rnT * 3.1 + rnO.x * 1.3 + rnO.z * 0.9) * 0.25;
  vec3 rnW = (vec3(0.11, 0.0, 0.07) * rnV + vec3(0.05, 0.0, 0.03)) * mat3(instanceMatrix) / rnS;
  transformed += rnW * rnF * rnF * rnVent * rnK;
  vRnF = rnF;
  vRnW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
}`
    );
  // l'herbe à contre-jour : quand on regarde vers un soleil bas, les brins s'allument (surtout les pointes), là où le soleil arrive (avant l'ombre)
  sh.fragmentShader = sh.fragmentShader
    .replace(
      '#include <common>',
      '#include <common>\nuniform vec3 rnSol;\nuniform vec3 rnSun;\nvarying vec3 vRnW;\nvarying float vRnF;'
    )
    .replace(
      'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();',
      `{ float rnCj = pow(max(dot(normalize(vRnW - cameraPosition), rnSun), 0.0), 3.0);
    reflectedLight.directDiffuse += rnSol * rnCj * (0.25 + 0.75 * vRnF); }
  reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();`
    );
}
function rnHerbeFaire() {
  if (RNH.lots) return;
  RNH.U = {
    rnCam: { value: new THREE.Vector3() },
    rnT: { value: 0 },
    rnVent: { value: 1 },
    rnSol: { value: new THREE.Vector3() }, // le soleil (couleur × force × la part qui traverse), pour l'herbe à contre-jour
    rnSun: { value: RN.sun }
  };
  RNH.grp = new THREE.Group();
  RNH.lots = RN_HERBE.map((A, k) => {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
      U = Object.assign({ rnR: { value: new THREE.Vector2(A[1], A[2]) } }, RNH.U);
    mat.name = 'rn_herbe' + k;
    mat.onBeforeCompile = sh => rnHerbeShader(sh, U);
    mat.customProgramCacheKey = () => 'rnherbe';
    const im = new THREE.InstancedMesh(rnTouffe(A[3], A[4], A[5], 7 + k), mat, A[6]);
    im.instanceColor = new THREE.BufferAttribute(new Float32Array(A[6] * 3), 3); // (setColorAt le ferait à la taille de count : zéro)
    im.count = 0;
    im.frustumCulled = false;
    im.userData.rnSans = true; // pas d'ombre portée
    im.receiveShadow = true;
    im.castShadow = false;
    RNH.grp.add(im);
    return im;
  });
}
// ---- où l'herbe pousse : une carte au mètre, par tuiles de 32 m (0 : rien ; sinon la taille de la touffe, 1 à 255)
const RNH_T = 32;
function rnSolTuile(ti, tj) {
  const M = new Uint8Array(RNH_T * RNH_T),
    x0 = ti * RNH_T,
    z0 = tj * RNH_T,
    cx = x0 + RNH_T / 2,
    cz = z0 + RNH_T / 2,
    m = RNH_T * 0.71 + 8;
  if (Math.hypot(cx, cz) > RI + m) return M;
  // les chemins, les ronds-points, les places et les bâtiments proches de la tuile
  const E = ROADS.edges.filter(
      e =>
        Math.min(e.ax, e.bx) < x0 + RNH_T + 5 &&
        Math.max(e.ax, e.bx) > x0 - 5 &&
        Math.min(e.az, e.bz) < z0 + RNH_T + 5 &&
        Math.max(e.az, e.bz) > z0 - 5
    ),
    C = [];
  for (const n of ROADS.nodes) C.push([n.x, n.z, n.R + 1.2]);
  for (const p of PLOTS) C.push([p.x, p.z, 9]);
  for (const B of save.vil) C.push([B.x, B.z, (rOf(B) > 1.5 ? rOf(B) : 2) + 1.5]);
  // (bloc D) pas d'herbe haute à travers un biome posé : dans son rond, ou dans son contour quand il en a un (bioDans)
  if (bioVus())
    for (const B of BIO.L) C.push([B.x, B.z, B.R, BIO_T[B.k].dans ? (x, z) => BIO_T[B.k].dans(B, x, z) : null]);
  if (typeof ipHerbe === 'function') for (const c of ipHerbe()) C.push(c); // (V25.3) ni sur le site de la cascade, ni dans sa rivière (lobby/ile-pres.js)
  if (typeof l3Herbe === 'function') for (const c of l3Herbe()) C.push(c); // (le livre, lot 3) ni dans un chantier « Bientôt » (lobby/bientot.js)
  const Cp = C.filter(c => Math.hypot(c[0] - cx, c[1] - cz) < c[2] + m),
    cit = citProche(cx, cz, m + 6),
    pg = typeof planGOn === 'function' && planGOn() ? planGRonds(cx, cz, RNH_T * 0.71 + 0.5) : [],
    eau = typeof EAU === 'object' && EAU && EAU.W;
  for (let j = 0; j < RNH_T; j++)
    for (let i = 0; i < RNH_T; i++) {
      const x = x0 + i + 0.5,
        z = z0 + j + 0.5;
      if (Math.hypot(x, z) > RI - 4) continue;
      const y = hAt(x, z);
      if (!(y > -0.72)) continue;
      const gi = Math.max(0, Math.min(VN, Math.round((x + VH) / VC))),
        gj = Math.max(0, Math.min(VN, Math.round((z + VH) / VC))),
        q = gi + gj * VW;
      if (PEINT[q] || (eau && eau[q] > 0.02)) continue;
      const pente = Math.max(Math.abs(hAt(x + 1, z) - y), Math.abs(hAt(x, z + 1) - y));
      if (pente > 0.9) continue;
      // là où le sol est vert (ni roche, ni neige, ni sable, ni dallage)
      const vert = VCo[q * 3 + 1] - Math.max(VCo[q * 3], VCo[q * 3 + 2]);
      // comme la recette des images : l'herbe pousse partout où la pente le permet, même sur un sol gris ou sable (les berges du lac, image « 5 lac ») ;
      // jamais sur la neige ; plus bas que −0,4 m, seulement sur une berge douce au bord de l'eau
      if (vert < 0.05 && palNeige(x, z)) continue;
      if (y < -0.4 && !(pente < 0.55 && rnPresEau(x, z))) continue;
      let pris = false;
      for (const c of Cp)
        if (Math.hypot(x - c[0], z - c[1]) < c[2] - (c.length > 3 && !c[3] ? 2 : 0) && (!c[3] || c[3](x, z))) {
          pris = true;
          break;
        }
      if (!pris)
        for (const e of E) {
          const vx = e.bx - e.ax,
            vz = e.bz - e.az,
            l2 = vx * vx + vz * vz || 1,
            t = Math.max(0, Math.min(1, ((x - e.ax) * vx + (z - e.az) * vz) / l2));
          if (Math.hypot(x - e.ax - vx * t, z - e.az - vz * t) < 3.4) {
            pris = true;
            break;
          }
        }
      if (pris || (cit && citProche(x, z, 2)) || pg.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + 0.5)) continue;
      M[i + j * RNH_T] = Math.round(255 * Math.min(1, 0.45 + (vert - 0.05) * 5) * (1 - Math.min(0.5, pente * 0.4)));
    }
  return M;
}
function rnSolLire(x, z) {
  const ti = Math.floor(x / RNH_T),
    tj = Math.floor(z / RNH_T),
    D = RNH.der; // (fluidité) la dernière tuile lue : presque toujours la bonne
  if (D && D[0] === ti && D[1] === tj) return D[2][Math.floor(x) - ti * RNH_T + (Math.floor(z) - tj * RNH_T) * RNH_T];
  const k = ti + ',' + tj;
  let M = RNH.tuiles.get(k);
  if (M === undefined) {
    RNH.tuiles.set(k, null); // demandée : faite par rnHerbeTick, deux par image au plus
    RNH.file.push([ti, tj, k]);
    return 0;
  }
  if (!M) return 0;
  RNH.der = [ti, tj, M];
  return M[Math.floor(x) - ti * RNH_T + (Math.floor(z) - tj * RNH_T) * RNH_T];
}
// la signature de ce qui change la carte : le sol (terrDraw), les bâtiments, les chemins, la peinture, l'eau
function rnSolSig() {
  let s = (RN.sol || 0) + '|' + save.vil.length + '|' + ROADS.edges.length + '|' + Math.round(RI) + '|' + PLOTS.length;
  let h = 0;
  for (const B of save.vil) h = (h * 31 + Math.round(B.x * 2) * 7 + Math.round(B.z * 2) + (lvOf(B) || 0)) | 0;
  return s + '|' + h + '|' + bioSig() + (typeof l3Sig === 'function' ? l3Sig() : '');
}
// ---- poser les touffes autour du joueur : devant lui (et tout autour de ses pieds)
function rnHerbePoser(cam, k) {
  const px = RNH.px,
    pz = RNH.pz,
    yaw = RNH.yaw,
    fx = -Math.sin(yaw),
    fz = -Math.cos(yaw),
    dg = (cam.fov * Math.PI) / 360,
    cosM = Math.cos(Math.min(3.1, Math.atan(Math.tan(dg) * Math.max(1, cam.aspect || 1)) + 0.45)),
    D = new THREE.Object3D(),
    C = new THREE.Color();
  const A = RN_HERBE[k],
    im = RNH.lots[k],
    c = A[0],
    r0 = Math.max(0, A[1] - 2),
    r1 = A[2] + 3,
    i0 = Math.floor((px - r1) / c),
    i1 = Math.ceil((px + r1) / c),
    j0 = Math.floor((pz - r1) / c),
    j1 = Math.ceil((pz + r1) / c);
  let n = 0;
  for (let j = j0; j <= j1 && n < A[6]; j++) {
    const dz = (j + 0.5) * c - pz;
    for (let i = i0; i <= i1 && n < A[6]; i++) {
      // d'abord le centre de la case (pas cher) : hors de l'anneau ou hors de l'écran
      const dx = (i + 0.5) * c - px,
        dc = Math.hypot(dx, dz);
      if (dc > r1 + c || dc < r0 - c) continue;
      if (dc > 2.5 && (dx * fx + dz * fz) / dc < cosM) continue; // (2,5 m : 5 m avant ; l'herbe dans le dos ne se voit pas, elle est reposée quand on tourne)
      const x = (i + pksHash(i, j, 11 + k)) * c,
        z = (j + pksHash(i, j, 21 + k)) * c,
        dj = Math.hypot(x - px, z - pz);
      if (dj > r1 || dj < r0) continue;
      const v = rnSolLire(x, z);
      if (!v) continue;
      const b2 = rnBruit(x * 0.4 + 9, z * 0.4);
      if (b2 < 0.14) continue; // des trous dans le tapis
      const h1 = pksHash(i, j, 31 + k),
        b1 = rnBruit(x * 0.07, z * 0.07),
        sc = (0.7 + h1 * 0.6) * (0.75 + b1 * 0.5) * (0.55 + (v / 255) * 0.45),
        el = 1 + dj / 38;
      D.position.set(x, hAt(x, z) - 0.03, z);
      D.rotation.set(0, pksHash(i, j, 41 + k) * 6.2832, 0);
      D.scale.set(sc * el, sc * (0.8 + pksHash(i, j, 51) * 0.5) * (1 + dj / 120), sc * el);
      D.updateMatrix();
      im.setMatrixAt(n, D.matrix);
      im.setColorAt(n, C.setRGB(0.7 + b1 * 0.75, 0.95 + b1 * 0.3, 0.55 + b2 * 0.3));
      n++;
    }
  }
  im.count = n;
  im.visible = n > 0;
  lotPart(im);
  RNH.nb[k] = n;
  RNH.n = RNH.nb.reduce((a, b) => a + b, 0);
}
// (fluidité, 22/12) un lot reposé : seules les places prises (im.count) partent à la carte graphique, pas toute la réserve
function lotPart(im) {
  for (const a of [im.instanceMatrix, im.instanceColor]) {
    if (!a) continue;
    a.needsUpdate = true;
    if (a.updateRange) a.updateRange.count = Math.max(1, im.count) * a.itemSize;
  }
}
function rnBruit(x, z) {
  const f = (a, b) => {
      const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return v - Math.floor(v);
    },
    i = Math.floor(x),
    j = Math.floor(z),
    u = x - i,
    w = z - j,
    a = u * u * (3 - 2 * u),
    b = w * w * (3 - 2 * w);
  return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b;
}
// à chaque image (rnRegler) : la carte du sol par petits bouts, les touffes reposées quand on a bougé ou tourné
function rnHerbeTick(cam, dt) {
  const on = rnOpt('herbe') && LB.on;
  if (!on) {
    if (RNH.grp && RNH.grp.parent) lob.remove(RNH.grp);
    return;
  }
  rnHerbeFaire();
  if (!RNH.grp.parent) {
    lob.add(RNH.grp);
    RNH.px = 1e9;
  }
  RNH.U.rnCam.value.copy(cam.position);
  RNH.U.rnT.value = (RNH.U.rnT.value + dt) % 3600;
  if (RN.A) {
    const c = RN.A.sunCol,
      k = RN.A.sunI * Math.PI * RN.q.herbeCj;
    RNH.U.rnSol.value.set(c[0] * k, c[1] * k, c[2] * k);
  }
  if ((RNH.st = (RNH.st || 0) - dt) <= 0) {
    RNH.st = 0.5;
    const s = rnSolSig();
    if (s !== RNH.sig) {
      RNH.sig = s;
      RNH.tuiles.clear();
      RNH.der = null;
      RNH.file.length = 0;
      RNH.px = 1e9;
    }
  }
  if (RNH.file.length) {
    // les tuiles les plus proches d'abord
    RNH.file.sort(
      (a, b) =>
        Math.hypot((b[0] + 0.5) * RNH_T - cam.position.x, (b[1] + 0.5) * RNH_T - cam.position.z) -
        Math.hypot((a[0] + 0.5) * RNH_T - cam.position.x, (a[1] + 0.5) * RNH_T - cam.position.z)
    );
    // (fluidité) une par image, et l'herbe n'est reposée qu'une fois son tour fini : avant, chaque tuile le recommençait, le lointain n'y passait jamais
    {
      const q = RNH.file.pop();
      RNH.tuiles.set(q[2], rnSolTuile(q[0], q[1]));
      // l'herbe n'est reposée que pour une tuile à sa portée (les prés des moutons en demandent de lointaines)
      if (Math.hypot((q[0] + 0.5) * RNH_T - cam.position.x, (q[1] + 0.5) * RNH_T - cam.position.z) < 120)
        RNH.refaire = true;
    }
  }
  let dy = Math.abs(LB.yaw - RNH.yaw) % 6.2832;
  if (dy > 3.1416) dy = 6.2832 - dy;
  if (
    (RNH.refaire && RNH.k >= RN_HERBE.length) ||
    dy > 0.3 ||
    Math.hypot(cam.position.x - RNH.px, cam.position.z - RNH.pz) > 2.5
  ) {
    RNH.refaire = false;
    RNH.px = cam.position.x;
    RNH.pz = cam.position.z;
    RNH.yaw = LB.yaw;
    RNH.k = 0;
  }
  // un anneau par image (jamais une longue pause en marchant)
  if (RNH.k < RN_HERBE.length) rnHerbePoser(cam, RNH.k++);
  // « Qualité : basse » : l'herbe jusqu'à 28 m (les trois anneaux les plus proches)
  const na = rnBas() ? RN_QBAS.anneaux : RN_HERBE.length;
  for (let k = 0; k < RNH.lots.length; k++) RNH.lots[k].visible = k < na;
}
function rnHerbeOter() {
  if (RNH.grp && RNH.grp.parent) lob.remove(RNH.grp);
}
// ---- le sol : des nuances dans l'herbe, à la suite de pelleShader (il a posé vPp et ppB)
function rnSolShader(sh) {
  sh.fragmentShader = sh.fragmentShader.replace(
    '#include <alphamap_fragment>',
    `#include <alphamap_fragment>
{ float n1 = ppB(vPp.xz * 0.03), n2 = ppB(vPp.xz * 0.19 + 7.0), n3 = ppB(vPp.xz * 1.9 + 3.0); float v = n1 * 0.5 + n2 * 0.32 + n3 * 0.18;
  float vert = smoothstep(0.02, 0.16, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));
  vec3 herbe = vec3(dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2))) * mix(vec3(0.42, 0.92, 0.30), vec3(1.05, 1.32, 0.52), smoothstep(0.25, 0.8, v));
  herbe *= 0.9 + 0.2 * ppB(vPp.xz * 7.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, herbe, vert * 0.85); }`
  );
}
function rnSolMettre(on) {
  const m = terrM.material;
  if (on === !!RN.sol0) return;
  if (on) {
    const avant = (RN.sol0 = m.onBeforeCompile);
    m.onBeforeCompile = sh => {
      avant.call(m, sh);
      rnSolShader(sh);
    };
  } else {
    m.onBeforeCompile = RN.sol0;
    RN.sol0 = null;
  }
  m.needsUpdate = true;
}
