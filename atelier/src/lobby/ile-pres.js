// [lobby/ile-pres.js] (V25.3, commande « l'île vue de près » du 20/12, lots A, B et D) Seulement sur l'île d'essai (rnIci, plan G, packs allumés), palier 5 et plus.
// A · la grande montagne : de grandes falaises de rochers du pack (Rock_1 à 5, 7 à 16 m, un peu enfoncés) sur ses pentes raides, des éboulis au pied, des sapins
//     enneigés (packs/nat-neige, flo-bit, CC0) ; la neige se pose sur tout ce qui regarde le ciel (ipNeigeMat : un ajout au shader de la matière des rochers).
// B · la cascade en trois chutes (10, 9, 9 m) au pied de la montagne, face au village (IPC, trouvée dans terraPlan : ipTerrain), dans une falaise en trois marches
//     (un massif dessiné, ipCap, couvert de rochers) ; écume, bruine, glaçons, arc-en-ciel le jour ; une rivière vers le village ; derrière la chute du bas, la grotte
//     (13 × 12 × 8 m : stalactites, stalagmites, sol mouillé, galets, cristaux qui l'éclairent, une vasque qui brille, un coffre éclairé d'or, simple décor).
//     Le relief du jeu est mis à plat sous le massif et la grotte (le sol de la grotte = le sol du jeu) ; on marche sur le massif (IP.marche, LWALK) ; ses bords,
//     ses marches et les parois de la grotte arrêtent le joueur (IP.obs, cercles avec hauteur, lobCercles).
// D · la Pelle, onglet Eau, « Cascade » : une petite cascade posée sur une pente ou au bord d'une falaise (ipCascPoser), même eau, écume et bruine ; save.cascP
//     (clé nouvelle, facultative : [[x, z], …]), enlevée par Annuler ou Tout vider.
// Rien sur le réseau ; les vraies îles et les mini-jeux ne changent pas. Branché dans : terraPlan (chemins.js), pksLibre, pksPoser, pksOter, packsTick (packs.js),
// lobCercles (boucle.js), rnSolTuile (rendu-herbe.js), la Pelle (pelle.js).
const IP = {
  grp: null, // tout ce qui est posé (lots A et B)
  cle: '',
  obs: [], // cercles [x, z, r, y0, y1]
  lots: [], // les lots instanciés remplis selon la caméra
  cam: null,
  brume: [],
  uJ: { value: 1 }, // le jour (1) ou la nuit (0,25) : la neige et la roche claire brillent moins la nuit
  uT: { value: 0 },
  uArc: { value: 0 },
  mats: null,
  casc: null, // (lot D) les petites cascades de la Pelle
  cascCle: '',
  tri: 0,
  partage: new Set(), // les géométries des packs (à ne jamais jeter)
  info: {}
};
var IPC = null; // le site de la cascade : { x, z, fx, fz (vers la montagne), tx, tz, h0 }
IP.marche = { f: (x, z) => ipCapMonde(x, z) };
const ipVoulu = () =>
  THREE.REVISION === '128' &&
  typeof planGOn === 'function' &&
  planGOn() &&
  rnIci() &&
  typeof packsVoulu === 'function' &&
  packsVoulu() &&
  palN() >= 5 &&
  !solPlat(); // (V25.6) ni montagne ni cascade sur une île à plat
const ipOn = () => !!(ipVoulu() && PKS.on && PKS.lib && PKS.libN);
const ipH = (i, j, s) => pksHash(i, j, s);
const ipL2W = (a, b) => [IPC.x + IPC.tx * a + IPC.fx * b, IPC.z + IPC.tz * a + IPC.fz * b];
const ipW2L = (x, z) => {
  const dx = x - IPC.x,
    dz = z - IPC.z;
  return [dx * IPC.tx + dz * IPC.tz, dx * IPC.fx + dz * IPC.fz];
};
// ================= LE SITE DE LA CASCADE =================
// les marches de la falaise : [b (m dans la montagne) où la marche monte, hauteur de son dessus au-dessus du bassin du bas]
const IP_MARCHES = [
    [0, 10],
    [7, 19],
    [14, 28]
  ],
  IP_GR = { a: 6, b: 13, h: 8 }, // la grotte : demi-largeur, profondeur, hauteur
  IP_B1 = { b: -6, ra: 6, rb: 3.8 }, // le bassin du bas (ellipse)
  // la rivière vers le village (repère du site : [a, b])
  IP_RIV = [
    [0, -9],
    [-2.5, -17],
    [2.5, -26],
    [-1.5, -35],
    [1.5, -44],
    [0, -50]
  ];
// le bord des marches n'est pas droit
const ipBordE = a => 0.6 * Math.sin(a * 0.7 + 2) + 0.4 * Math.sin(a * 1.9);
const ipDemiL = b => 11.5 + 1.2 * Math.sin(b * 0.45 + 1); // la demi-largeur du massif
// la hauteur du dessus du massif (au-dessus de h0) au point (a, b) du site ; -1 hors du massif
function ipCapLoc(a, b) {
  if (b < -1.4 || b > 19.5) return -1;
  const W = ipDemiL(b),
    aa = Math.abs(a);
  if (aa > W + 2) return -1;
  const e = ipBordE(a);
  let h = 0;
  for (const [b0, hh] of IP_MARCHES) h = Math.max(h, hh * sst(b0 - 0.7 + e, b0 + 0.5 + e, b));
  h += 0.35 * Math.sin(a * 0.9 + b * 0.7) * sst(-0.5, 1.5, b) + 0.04 * Math.max(0, b - 1) - 3 * sst(17.5, 19.5, b); // (au fond, il s'enfonce dans le relief)
  // les bassins des marches (un creux)
  for (const [bb, hh] of [
    [3.4, 10],
    [10.4, 19]
  ])
    h -= 0.7 * Math.max(0, 1 - Math.hypot(a / 2.8, (b - bb) / 2.2)) * sst(hh - 2, hh - 0.5, h);
  // au-dessus de la bouche de la grotte : le linteau (8,4 m) ; sur les côtés, le massif descend jusqu'au sol
  if (aa < IP_GR.a + 0.6 && b < 0.5) h = Math.max(h, IP_GR.h + 0.4);
  return h * sst(W + 1.8, W - 1.2, aa);
}
function ipCapMonde(x, z) {
  if (!IPC || !IP.grp || !IP.grp.parent) return -1e9;
  const [a, b] = ipW2L(x, z),
    h = ipCapLoc(a, b);
  return h > 0.3 ? IPC.h0 + h : -1e9;
}
// la grotte : sa demi-largeur et sa hauteur à la profondeur b (elle se resserre au fond)
const ipGrL = b => IP_GR.a * (1 - 0.3 * sst(8, 13, b));
const ipGrH = b => IP_GR.h * (1 - 0.35 * sst(8, 13, b));
// la rivière lissée (un point par mètre, repère du site)
function ipRiviere() {
  const P = IP_RIV,
    o = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)],
      p1 = P[i],
      p2 = P[i + 1],
      p3 = P[Math.min(P.length - 1, i + 2)],
      n = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]));
    for (let k = 0; k < n; k++) {
      const t = k / n,
        t2 = t * t,
        t3 = t2 * t,
        f = (a, b, c, d) =>
          0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      o.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  o.push(P[P.length - 1].slice());
  return o;
}
// distance (repère du site) à la rivière
function ipRivD(a, b) {
  let d = 1e9;
  for (const p of IP.riv || []) d = Math.min(d, Math.hypot(a - p[0], b - p[1]));
  return d;
}
// (terraPlan, lobby/chemins.js) le site est cherché sur le sol aménagé, puis le relief est mis à plat sous le massif et la grotte, le bassin et la rivière creusés
function ipTerrain(box, smp) {
  IPC = null;
  if (!IP_PRET) return; // (terraPlan tourne au chargement, avant ce fichier)
  if (!ipVoulu() || !(MASS.h > 30)) return;
  const sx = MASS.x + MASS.r * 0.42;
  let z0 = null;
  for (let z = MASS.z - MASS.r * 1.6; z < MASS.z; z += 1)
    if (smp(sx, z + 6) - smp(sx, z) > 3) {
      z0 = z;
      break;
    }
  if (z0 === null) return;
  // vers la montagne : la pente, et à l'opposé du village
  const gx = (smp(sx + 8, z0 + 10) - smp(sx - 8, z0 + 10)) / 16,
    gz = (smp(sx, z0 + 18) - smp(sx, z0 + 2)) / 16,
    l0 = Math.hypot(sx, z0) || 1;
  let fx = gx + sx / l0,
    fz = gz + z0 / l0;
  const l = Math.hypot(fx, fz) || 1;
  fx /= l;
  fz /= l;
  const h0 = Math.max(0.45, smp(sx - fx * 6, z0 - fz * 6));
  IPC = { x: sx + fx * 1.5, z: z0 + fz * 1.5, fx, fz, tx: -fz, tz: fx, h0, a: Math.atan2(fx, fz) };
  IP.riv = ipRiviere();
  const nat = new Map();
  box(IPC.x - 70, IPC.x + 70, IPC.z - 70, IPC.z + 70, (q, px, pz) => {
    const [a, b] = ipW2L(px, pz),
      aa = Math.abs(a),
      h = TW[q];
    nat.set(q, h);
    // la place devant la falaise et le massif : à plat (h0) ; au fond (au-delà de la 3e marche), au moins le dessus de la 3e marche
    const W = ipDemiL(Math.max(-1, Math.min(16, b))) + 3,
      dedans = Math.max(sst(W + 7, W, aa), 0) * sst(-24, -14, b) * sst(30, 20, b);
    if (dedans <= 0) return;
    let t = h0;
    if (b > 15.5) t = Math.max(h, h0 + 27.6 * sst(W + 6, W - 2, aa));
    TW[q] = tlerp(h, t, dedans);
  });
  // le bassin du bas et la rivière : creusés
  box(IPC.x - 70, IPC.x + 70, IPC.z - 70, IPC.z + 70, (q, px, pz) => {
    const [a, b] = ipW2L(px, pz),
      e = Math.hypot(a / (IP_B1.ra + 2), (b - IP_B1.b) / (IP_B1.rb + 2)),
      dr = ipRivD(a, b);
    let c = 0;
    if (e < 1.4) c = Math.max(c, 1.0 * sst(1.4, 0.8, e));
    if (dr < 5) c = Math.max(c, 0.5 * sst(5, 2, dr));
    if (c > 0) TW[q] = Math.min(TW[q], h0 - c);
  });
}
// (pksLibre, lobby/packs.js) ni arbre ni rocher ni touffe sur le site, le bassin, la rivière (et 3 m autour) ; ni dans une petite cascade de la Pelle
function ipLibre(x, z, pad) {
  if (!IP_PRET) return true;
  if (IPC) {
    const [a, b] = ipW2L(x, z);
    if (b > -16 - pad && b < 20 && Math.abs(a) < 17 + pad) return false;
    if (b < -5 && b > -56 && ipRivD(a, b) < 4 + pad) return false;
  }
  for (const c of ipCascListe()) if (Math.hypot(x - c[0], z - c[1]) < 6 + pad) return false;
  return true;
}
// (rnSolTuile, lobby/rendu-herbe.js) pas d'herbe haute sur le site ni dans la rivière : des ronds [x, z, R, test]
function ipHerbe() {
  if (!IP_PRET) return [];
  const o = [];
  if (IPC) {
    o.push([IPC.x, IPC.z, 40, (x, z) => !ipLibre(x, z, 0)]);
    const [ex, ez] = ipL2W(0, -30);
    o.push([ex, ez, 30, (x, z) => !ipLibre(x, z, -1.5)]);
  }
  for (const c of ipCascListe()) o.push([c[0], c[1], 6]);
  return o;
}
// ================= LES MATIÈRES =================
// la roche claire et la neige sur ce qui regarde le ciel (recette du master créa) ; nuit : uJ
function ipNeige(sh, fort) {
  sh.uniforms.ipJ = IP.uJ;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vIpN;\nvarying vec3 vIpP;')
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
#ifdef USE_INSTANCING
vIpN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal); vIpP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
vIpN = normalize(mat3(modelMatrix) * objectNormal); vIpP = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif`
    );
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vIpN;\nvarying vec3 vIpP;\nuniform float ipJ;')
    .replace(
      '#include <map_fragment>',
      `#include <map_fragment>
float ipBr = 0.10 * sin(vIpP.x * 1.9) * sin(vIpP.z * 1.6) + 0.05 * sin(vIpP.x * 7.1 + vIpP.z * 5.3);
float ipNn = smoothstep(0.55, 0.67, normalize(vIpN).y + ipBr) * ${fort ? '1.0' : 'smoothstep(5.0, 14.0, vIpP.y)'};
diffuseColor.rgb = mix(min(diffuseColor.rgb * 1.9 + vec3(0.06, 0.07, 0.1), vec3(1.0)), vec3(0.95, 0.97, 1.0), ipNn);`
    )
    .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
totalEmissiveRadiance += (ipNn * vec3(0.30, 0.33, 0.40) + (1.0 - ipNn) * vec3(0.06, 0.065, 0.08)) * ipJ;`
    );
}
function ipNeigeMat(m0, fort) {
  const m = m0.clone();
  m.onBeforeCompile = sh => ipNeige(sh, fort);
  m.customProgramCacheKey = () => 'ipNeige' + (fort ? 1 : 0);
  return m;
}
// une matière en plus de l'émission, lue par instance (instanceColor) : la lumière des cristaux cuite d'avance dans la grotte
function ipLueurMat(o, k) {
  const m = new THREE.MeshStandardMaterial(o);
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
#ifdef USE_COLOR
totalEmissiveRadiance += vColor * ${k.toFixed(2)}; // (r128 : USE_INSTANCING_COLOR n'existe que dans le sommet ; USE_COLOR le suit dans le fragment)
#endif
#ifdef IP_LUM
totalEmissiveRadiance += vIpL;
#endif`
    );
  };
  m.customProgramCacheKey = () => 'ipLueur' + k;
  return m;
}
function ipMats() {
  if (IP.mats) return IP.mats;
  const r = PKS.lib.Rock_1.G.children[0].material;
  IP.mats = {
    roche: ipNeigeMat(r, true),
    rocheBas: ipNeigeMat(r, false), // (les éboulis : la neige seulement en altitude)
    glace: new THREE.MeshStandardMaterial({
      color: 0xd6efff,
      emissive: 0x24465a,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.86
    })
  };
  return IP.mats;
}
// ================= LES LOTS (InstancedMesh remplis selon la caméra) =================
// un lot : les morceaux d'un modèle (une géométrie et une matière chacun), ses instances { x, y, z, ry, rx, rz, s, sy, d (portée), c (couleur) }
function ipLot(G, parts, L, o) {
  o = o || {};
  if (!L.length) return null;
  // (fluidité) les lots du même modèle, de la même matière et des mêmes options n'en font qu'un (la montagne et la cascade, les éboulis et les galets) :
  // les instances gardent chacune leur portée (t.d) ; les InstancedMesh sont faits à la fin (ipLotsCreer)
  const cle = parts.map(([g, m]) => g.uuid + m.uuid).join() + '|' + !!o.sansOmbre + !!o.couleur + (o.pres || 0);
  if (o.portee) L = L.map(t => (t.d ? t : Object.assign({}, t, { d: o.portee })));
  const vu = IP.lots.find(l => l.cle === cle && !l.ims.length);
  if (vu) {
    vu.L = vu.L.concat(L);
    return vu;
  }
  const lot = { cle, G, parts, o, L, ims: [], portee: 1e9, pres: o.pres || 0, n: 0, cx: 0, cz: 0, rad: 0 };
  IP.lots.push(lot);
  return lot;
}
function ipLotsCreer() {
  for (const lot of IP.lots) {
    if (lot.ims.length) continue;
    const L = lot.L,
      o = lot.o;
    // son cercle : loin de lui, il ne fait plus d'ombre (ipTick)
    for (const t of L) ((lot.cx += t.x / L.length), (lot.cz += t.z / L.length));
    for (const t of L) lot.rad = Math.max(lot.rad, Math.hypot(t.x - lot.cx, t.z - lot.cz) + (t.r || 2));
    for (const [geo, mat] of lot.parts) {
      const im = new THREE.InstancedMesh(geo, mat, Math.max(1, L.length));
      if (o.couleur) im.setColorAt(0, new THREE.Color(1, 1, 1));
      im.count = 0;
      im.frustumCulled = false;
      if (o.sansOmbre) im.userData.ipSansOmbre = 1;
      lot.G.add(im);
      lot.ims.push(im);
    }
  }
}
const IPD = new THREE.Object3D(),
  IPCOL = new THREE.Color();
function ipLotRemplir(lot, cx, cz, fx, fz) {
  let n = 0;
  for (const t of lot.L) {
    const dx = t.x - cx,
      dz = t.z - cz,
      d = Math.hypot(dx, dz),
      r = t.r || 2;
    if (d > (t.d || lot.portee) + r || d < lot.pres - r) continue;
    if (d > 30 + r && (dx * fx + dz * fz) / d < -0.35) continue; // derrière soi
    IPD.position.set(t.x, t.y, t.z);
    IPD.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0, 'YXZ');
    IPD.scale.set(t.s * (t.sx || 1), t.s * (t.sy || 1), t.s * (t.sz || 1));
    IPD.updateMatrix();
    for (const im of lot.ims) {
      im.setMatrixAt(n, IPD.matrix);
      if (t.c && im.instanceColor) im.setColorAt(n, IPCOL.setRGB(t.c[0], t.c[1], t.c[2]));
    }
    n++;
  }
  lot.n = n;
  for (const im of lot.ims) {
    im.count = n;
    im.visible = n > 0;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }
  return n;
}
// les morceaux d'un modèle des packs : [[géométrie, matière]]
const ipParts = (k, mat) =>
  PKS.lib[k].G.children.map(m => (IP.partage.add(m.geometry), [m.geometry, mat ? mat(m.material) : m.material]));
// la taille d'un modèle des packs (le plus grand côté de sa boîte)
const ipTaille = k => {
  const b = PKS.lib[k].bb;
  return Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]);
};
// ================= A · LA MONTAGNE =================
const IP_NEIGE = ['pine_tree_1_snow', 'pine_tree_2_snow', 'pine_tree_3_snow', 'common_tree_1_snow'];
// les modèles enneigés : chargés une fois (packs/nat-neige)
async function ipNeigeLib() {
  if (PKS.libN) return PKS.libN;
  const L = {};
  await Promise.all(
    IP_NEIGE.map(async k => {
      const r = await GLB.charger(PKS.url + 'nat-neige/' + k + '.glb');
      L[k] = { G: r.G, bb: r.bb, tri: r.tri };
    })
  );
  PKS.libN = L;
  return L;
}
// l'arbre enneigé vu de loin : un tronc et des cônes (sapins) ou deux boules (feuillu), blanc sur le dessus, ≈ 40 à 90 triangles
function ipArbreLoin(k) {
  const e = PKS.libN[k],
    b = e.bb,
    H = b[4] - b[1],
    R = Math.max(b[3] - b[0], b[5] - b[2]) / 2,
    cx = (b[0] + b[3]) / 2,
    cz = (b[2] + b[5]) / 2,
    P = [],
    C = [],
    vert = [0.07, 0.24, 0.08],
    blanc = [0.86, 0.9, 0.95],
    tronc = [0.25, 0.17, 0.11],
    tri = (p, c) => {
      for (const v of p) P.push(v[0], v[1], v[2]);
      for (const k2 of c) C.push(k2[0], k2[1], k2[2]);
    },
    cone = (y0, y1, r, nb) => {
      for (let i = 0; i < nb; i++) {
        const a0 = (i / nb) * 6.2832,
          a1 = ((i + 1) / nb) * 6.2832,
          p0 = [cx + Math.sin(a0) * r, y0, cz + Math.cos(a0) * r],
          p1 = [cx + Math.sin(a1) * r, y0, cz + Math.cos(a1) * r],
          s = [cx, y1, cz],
          m = (u, v, w) => [u[0] * (1 - w) + v[0] * w, u[1] * (1 - w) + v[1] * w, u[2] * (1 - w) + v[2] * w];
        // le bas du cône vert, le haut blanc (la neige)
        const q0 = m(p0, s, 0.45),
          q1 = m(p1, s, 0.45);
        tri([p0, q1, p1], [vert, blanc, vert]);
        tri([p0, q0, q1], [vert, blanc, blanc]);
        tri([q0, s, q1], [blanc, blanc, blanc]);
      }
    };
  if (/pine/.test(k)) {
    cone(b[1] - 0.05, b[1] + H * 0.3, R * 0.12, 5);
    cone(b[1] + H * 0.15, b[1] + H * 0.62, R * 0.98, 7);
    cone(b[1] + H * 0.4, b[1] + H * 0.85, R * 0.72, 7);
    cone(b[1] + H * 0.62, b[4], R * 0.45, 6);
  } else {
    cone(b[1] - 0.05, b[1] + H * 0.5, R * 0.12, 5);
    const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(),
      p = g.getAttribute('position');
    for (const [ox, oy, oz, rr] of [
      [0, 0.62, 0, 0.62],
      [0.25, 0.78, 0.1, 0.42]
    ])
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        P.push(
          cx + p.getX(i) * R * rr + ox * R,
          b[1] + H * oy + y * H * 0.32 * rr * 1.6,
          cz + p.getZ(i) * R * rr + oz * R
        );
        const w = sst(0.1, 0.6, y);
        C.push(
          vert[0] + (blanc[0] - vert[0]) * w,
          vert[1] + (blanc[1] - vert[1]) * w,
          vert[2] + (blanc[2] - vert[2]) * w
        );
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
}
// les falaises, les éboulis et les sapins de la grande montagne
function ipMontagne(G) {
  const M = ipMats(),
    bas = rnBas(),
    roches = { Rock_1: [], Rock_2: [], Rock_4: [] },
    eboulis = { Rock_1: [], Rock_2: [] },
    arbres = {},
    pris = [],
    occupe = (x, z, r) => pris.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + r),
    pente = (x, z) => Math.max(Math.abs(hAt(x + 4, z) - hAt(x - 4, z)), Math.abs(hAt(x, z + 4) - hAt(x, z - 4))) / 8,
    loin = (x, z, pad) =>
      !payNearRoad(x, z, pad) &&
      !save.vil.some(B => Math.hypot(B.x - x, B.z - z) < rOf(B) + pad) &&
      (!IPC || ipLibre(x, z, 4)) &&
      Math.hypot(x, z) < RI - 10;
  for (const k of IP_NEIGE) arbres[k] = [];
  // la grande montagne : au sud, autour du massif (MASS)
  const dans = (x, z) => Math.hypot(x - MASS.x, z - MASS.z) < MASS.r * 1.35;
  // les falaises : une grande pierre par case de 13 m sur les pentes raides
  for (let j = -40; j <= 40; j++)
    for (let i = -40; i <= 40; i++) {
      const x = MASS.x + i * 13 + (ipH(i, j, 1) - 0.5) * 8,
        z = MASS.z + j * 13 + (ipH(i, j, 2) - 0.5) * 8;
      if (!dans(x, z)) continue;
      const y = hAt(x, z),
        p = pente(x, z);
      if (y < 5 || p < 0.72 || ipH(i, j, 3) < 0.2 || !loin(x, z, 6)) continue;
      const T = 7 + 9 * ipH(i, j, 4),
        k = ['Rock_1', 'Rock_2', 'Rock_4'][Math.floor(ipH(i, j, 5) * 3) % 3],
        s = T / ipTaille(k);
      roches[k].push({
        x,
        y: y - T * 0.28,
        z,
        ry: ipH(i, j, 6) * 6.28,
        rx: (ipH(i, j, 7) - 0.5) * 0.5,
        s,
        sy: 0.75,
        r: T * 0.5
      });
      pris.push([x, z, T * 0.35]);
      IP.obs.push([x, z, T * 0.32, y - T, y + T * 0.6]);
      // au pied d'une falaise basse : des éboulis
      if (y < 26 && ipH(i, j, 8) < 0.7) {
        const gx = hAt(x + 4, z) - hAt(x - 4, z),
          gz = hAt(x, z + 4) - hAt(x, z - 4),
          gl = Math.hypot(gx, gz) || 1;
        for (let e = 0; e < (bas ? 1 : 3); e++) {
          const d = T * 0.6 + 2 + ipH(i + e, j, 9) * 7,
            ex = x - (gx / gl) * d + (ipH(i, j + e, 10) - 0.5) * 6,
            ez = z - (gz / gl) * d + (ipH(i - e, j, 11) - 0.5) * 6,
            ey = hAt(ex, ez),
            t = 0.6 + 1.8 * ipH(i, j, 12 + e),
            ke = ipH(i, e, 13) < 0.5 ? 'Rock_1' : 'Rock_2';
          if (!loin(ex, ez, 2) || occupe(ex, ez, t * 0.4)) continue;
          eboulis[ke].push({
            x: ex,
            y: ey - t * 0.15,
            z: ez,
            ry: ipH(e, j, 14) * 6.28,
            s: t / ipTaille(ke),
            d: 170,
            r: t
          });
          pris.push([ex, ez, t * 0.4]);
          if (t > 1.2) IP.obs.push([ex, ez, t * 0.35, ey - 2, ey + t]);
        }
      }
    }
  // les sapins enneigés : sur les pentes hautes (la neige), pas trop raides ; moitié moins en qualité basse
  for (let j = -50; j <= 50; j++)
    for (let i = -50; i <= 50; i++) {
      const x = MASS.x + i * 9 + (ipH(i, j, 21) - 0.5) * 7,
        z = MASS.z + j * 9 + (ipH(i, j, 22) - 0.5) * 7;
      if (!dans(x, z) || ipH(i, j, 23) < (bas ? 0.72 : 0.45)) continue;
      const y = hAt(x, z),
        p = pente(x, z);
      if (y < 13 || p > 1.05 || !loin(x, z, 3) || occupe(x, z, 1.5)) continue;
      const r = ipH(i, j, 24),
        k =
          r < 0.34
            ? 'pine_tree_1_snow'
            : r < 0.62
              ? 'pine_tree_2_snow'
              : r < 0.88
                ? 'pine_tree_3_snow'
                : 'common_tree_1_snow',
        b = PKS.libN[k].bb,
        Ht = (/pine/.test(k) ? 7 : 6) * (0.7 + 0.7 * ipH(i, j, 25));
      arbres[k].push({ x, y: y - 0.2, z, ry: ipH(i, j, 26) * 6.28, s: Ht / (b[4] - b[1]), r: 0.5 });
      pris.push([x, z, 1.2]);
      IP.obs.push([x, z, 0.45, y - 2, y + 6]);
    }
  let n = 0;
  for (const k in roches) {
    if (!roches[k].length) continue;
    ipLot(
      G,
      ipParts(k, () => M.roche),
      roches[k]
    );
    n += roches[k].length;
  }
  for (const k in eboulis)
    if (eboulis[k].length)
      ipLot(
        G,
        ipParts(k, () => M.rocheBas),
        eboulis[k],
        { portee: 170, sansOmbre: 1 }
      );
  let na = 0;
  for (const k in arbres) {
    if (!arbres[k].length) continue;
    na += arbres[k].length;
    ipLot(
      G,
      PKS.libN[k].G.children.map(m => (IP.partage.add(m.geometry), [m.geometry, m.material])),
      arbres[k],
      { portee: 55 }
    );
    ipLot(
      G,
      [[ipArbreLoin(k), IP.matLoin || (IP.matLoin = new THREE.MeshLambertMaterial({ vertexColors: true }))]],
      arbres[k],
      {
        pres: 55,
        portee: 900,
        sansOmbre: 1 // (de loin : sans ombre)
      }
    );
  }
  IP.info.falaises = n;
  IP.info.eboulis = eboulis.Rock_1.length + eboulis.Rock_2.length;
  IP.info.sapins = na;
}
// ================= B · LA CASCADE ET LA GROTTE =================
// des géométries fondues en une : [[géométrie, Matrix4, [r, g, b]]] → position, normale, couleur (un seul appel de dessin)
// (fluidité) les maillages posés tels quels qui ont la même matière n'en font plus qu'un (un appel de dessin) : l'eau, les bassins, l'écume, la grotte
function ipFusion(G) {
  const par = new Map();
  for (const m of G.children) {
    if (!m.isMesh || m.isInstancedMesh || !m.geometry.index || m.userData.ipSeul) continue;
    m.updateMatrix();
    if (!m.matrix.equals(IP_ID)) continue;
    const k =
      m.material.uuid +
      '|' +
      m.renderOrder +
      '|' +
      m.castShadow +
      '|' +
      Object.keys(m.geometry.attributes).sort().join();
    if (!par.has(k)) par.set(k, []);
    par.get(k).push(m);
  }
  for (const L of par.values()) {
    if (L.length < 2) continue;
    const g = new THREE.BufferGeometry(),
      noms = Object.keys(L[0].geometry.attributes),
      I = [];
    let n = 0;
    for (const a of noms) {
      const t = L[0].geometry.getAttribute(a).itemSize,
        V = [];
      for (const m of L) V.push(...m.geometry.getAttribute(a).array);
      g.setAttribute(a, new THREE.Float32BufferAttribute(V, t));
    }
    for (const m of L) {
      for (const i of m.geometry.index.array) I.push(i + n);
      n += m.geometry.getAttribute('position').count;
    }
    g.setIndex(I);
    g.computeBoundingSphere();
    const m0 = L[0];
    m0.geometry.dispose();
    m0.geometry = g;
    for (const m of L.slice(1)) {
      G.remove(m);
      m.geometry.dispose();
    }
  }
}
const IP_ID = new THREE.Matrix4();
function ipFondre(L) {
  const P = [],
    N = [],
    C = [],
    nm = new THREE.Matrix3();
  for (const [g0, M, c] of L) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const p = g.getAttribute('position'),
      n = g.getAttribute('normal'),
      v = new THREE.Vector3();
    nm.getNormalMatrix(M);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M);
      P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      N.push(v.x, v.y, v.z);
      C.push(c[0], c[1], c[2]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}
const ipM4 = (x, y, z, ry, sx, sy, sz, rx) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, 0, 'YXZ')),
    new THREE.Vector3(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz)
  );
// un point du site (a, hauteur au-dessus de h0, b) dans le monde
const ipPt = (a, y, b) => {
  const [x, z] = ipL2W(a, b);
  return [x, IPC.h0 + y, z];
};
// la matière « cuite » : la lumière des cristaux, de la vasque et du coffre, calculée d'avance par sommet (attribut ipL), ajoutée à l'émission
function ipCuitMat(o) {
  const m = new THREE.MeshStandardMaterial(o);
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 ipL;\nvarying vec3 vIpL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvIpL = ipL;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vIpL;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vIpL;');
  };
  m.customProgramCacheKey = () => 'ipCuit';
  return m;
}
// les lumières de la grotte (repère du site : a, y, b) : [a, y, b, couleur, force, portée]
const IP_CYAN = [0.3, 0.92, 1.0],
  IP_VIOLET = [0.72, 0.42, 1.0],
  IP_OR = [1.0, 0.72, 0.3],
  IP_CRIST = [
    [-5.1, 0.3, 3.4, 0],
    [5.2, 0.3, 5.6, 1],
    [-4.6, 2.6, 9.4, 1],
    [4.4, 0.3, 10.2, 0],
    [-2.4, 6.1, 7.6, 0],
    [3.0, 0.3, 12.1, 1]
  ],
  IP_VASQUE = [0, 6.2],
  IP_COFFRE = [0, 11.7];
function ipLumieres() {
  const L = IP_CRIST.map(c => [c[0] * 0.85, c[1] + 0.6, c[2], c[3] ? IP_VIOLET : IP_CYAN, 1.3, 3.6]);
  L.push([IP_VASQUE[0], 1.1, IP_VASQUE[1], IP_CYAN, 1.1, 4.2]);
  L.push([IP_COFFRE[0], 1.5, IP_COFFRE[1] - 1.1, IP_OR, 1.6, 3.8]);
  return L;
}
// la lumière reçue en un point (repère du site) de normale (na, ny, nb)
function ipLum(L, a, y, b, na, ny, nb) {
  let r = 0,
    g = 0,
    bl = 0;
  for (const [la, ly, lb, c, k, R] of L) {
    const dx = la - a,
      dy = ly - y,
      dz = lb - b,
      d = Math.hypot(dx, dy, dz) || 1,
      f = (k * Math.max(0.18, Math.abs(dx * na + dy * ny + dz * nb) / d)) / (1 + (d / R) * (d / R) * 2.2);
    r += c[0] * f;
    g += c[1] * f;
    bl += c[2] * f;
  }
  const m = Math.max(1, r, g, bl) / 1.1;
  return [r / m, g / m, bl / m];
}
// un maillage du site fait en repère local (a, y, b) : passé dans le monde, normales calculées, lumière cuite si L
function ipMaillage(P, I, U, L, haut) {
  const g = new THREE.BufferGeometry(),
    W = new Float32Array(P.length);
  for (let i = 0; i < P.length; i += 3) {
    const [x, y, z] = ipPt(P[i], P[i + 1], P[i + 2]);
    W[i] = x;
    W[i + 1] = y;
    W[i + 2] = z;
  }
  g.setAttribute('position', new THREE.BufferAttribute(W, 3));
  if (U) g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  // (haut : le dessus doit regarder le ciel ; le repère du site peut être retourné)
  if (haut) {
    const n = g.getAttribute('normal');
    let sy = 0;
    for (let i = 0; i < n.count; i++) sy += n.getY(i);
    if (sy < 0) {
      for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
      g.setIndex(I);
      g.computeVertexNormals();
    }
  }
  if (L) {
    const n = g.getAttribute('normal'),
      E = new Float32Array(P.length);
    for (let i = 0; i < P.length / 3; i++) {
      const nx = n.getX(i),
        nz = n.getZ(i),
        na = nx * IPC.tx + nz * IPC.tz,
        nb = nx * IPC.fx + nz * IPC.fz,
        c = ipLum(L, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], na, n.getY(i), nb);
      E[i * 3] = c[0] * 0.55;
      E[i * 3 + 1] = c[1] * 0.55;
      E[i * 3 + 2] = c[2] * 0.55;
    }
    g.setAttribute('ipL', new THREE.BufferAttribute(E, 3));
  }
  g.computeBoundingSphere();
  return g;
}
// le massif : le dessus des trois marches (une grille en repère local), le dessous du linteau
function ipCap(G, M) {
  const P = [],
    U = [],
    I = [],
    A0 = -15,
    pa = 0.75,
    na = 41,
    B0 = -1.4,
    pb = 0.7,
    nb = 31,
    id = [];
  for (let j = 0; j < nb; j++)
    for (let i = 0; i < na; i++) {
      const a = A0 + i * pa,
        b = B0 + j * pb,
        h = ipCapLoc(a, b);
      id.push(h > 0 ? P.length / 3 : -1);
      P.push(a, h > 0 ? h : -0.6, b);
      U.push(a * 0.17 + b * 0.05, (h > 0 ? h : 0) * 0.17 + b * 0.11);
    }
  for (let j = 0; j < nb - 1; j++)
    for (let i = 0; i < na - 1; i++) {
      const q = j * na + i,
        v = [q, q + 1, q + na, q + na + 1];
      if (v.every(k => id[k] < 0)) continue;
      I.push(v[0], v[2], v[1], v[1], v[2], v[3]);
    }
  // le dessous du linteau (au-dessus de la bouche de la grotte)
  const o = P.length / 3,
    L = IP_GR.a + 0.6,
    y = IP_GR.h + 0.4;
  P.push(-L, y, B0, L, y, B0, -L, y, 0.6, L, y, 0.6);
  U.push(0, 0, 2, 0, 0, 0.4, 2, 0.4);
  I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
  const m = new THREE.Mesh(ipMaillage(P, I, U, null, true), M.roche);
  G.add(m);
  return I.length / 3;
}
// la grotte : voûte et parois (une ellipse qui se resserre au fond), le mur du fond, l'anneau de la bouche, le sol mouillé
function ipGrotte(G, M) {
  const Lm = ipLumieres(),
    P = [],
    I = [],
    U = [],
    nt = 18,
    nbz = 14,
    bruit = (a, y, b) =>
      0.28 * Math.sin(a * 1.7 + b * 1.3) + 0.2 * Math.sin(y * 2.3 + b * 0.9) + 0.12 * Math.sin(a * 4.1 - y * 3.3);
  for (let j = 0; j <= nbz; j++) {
    const b = (j / nbz) * IP_GR.b,
      Lb = ipGrL(b),
      Hb = ipGrH(b);
    for (let i = 0; i <= nt; i++) {
      const t = (i / nt) * Math.PI,
        r = 1 + (j && i && i < nt ? bruit(Math.cos(t), Math.sin(t) * 3, b) * 0.12 : 0);
      P.push(-Math.cos(t) * Lb * r, Math.max(0, Math.sin(t) * Hb * r), b);
      U.push(i / 3, b / 3);
    }
  }
  for (let j = 0; j < nbz; j++)
    for (let i = 0; i < nt; i++) {
      const q = j * (nt + 1) + i;
      I.push(q, q + 1, q + nt + 1, q + 1, q + nt + 2, q + nt + 1);
    }
  // le fond
  {
    const c = P.length / 3,
      b = IP_GR.b,
      d = nbz * (nt + 1);
    P.push(0, ipGrH(b) * 0.35, b + 0.6);
    U.push(3, 3);
    for (let i = 0; i < nt; i++) I.push(c, d + i + 1, d + i);
  }
  // l'anneau de la bouche : de l'ellipse au rectangle de l'ouverture (demi-largeur 6,6, linteau 8,4)
  {
    const c = P.length / 3,
      L = IP_GR.a + 0.6,
      Hl = IP_GR.h + 0.4;
    for (let i = 0; i <= nt; i++) {
      const t = (i / nt) * Math.PI,
        ex = -Math.cos(t) * IP_GR.a,
        ey = Math.sin(t) * IP_GR.h,
        // le point du rectangle dans la même direction
        k = Math.min(L / Math.max(1e-3, Math.abs(ex)), Hl / Math.max(1e-3, ey));
      P.push(ex, ey, -0.02, ex * k, ey * k, -0.6);
      U.push(i / 3, 0, i / 3, 0.3);
    }
    for (let i = 0; i < nt; i++) {
      const q = c + i * 2;
      I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
    }
  }
  const voute = new THREE.Mesh(
    ipMaillage(P, I, U, Lm),
    ipCuitMat({ color: 0x4b5163, roughness: 0.82, map: M.roche.map, side: THREE.DoubleSide })
  );
  G.add(voute);
  // le sol mouillé et brillant
  const S = [],
    SI = [],
    SU = [],
    ns = 26,
    nl = 30;
  for (let j = 0; j <= nl; j++)
    for (let i = 0; i <= ns; i++) {
      const a = -IP_GR.a - 0.2 + (i / ns) * (IP_GR.a * 2 + 0.4),
        b = -1.7 + (j / nl) * (IP_GR.b + 1.9);
      S.push(a, 0.03 + 0.03 * Math.sin(a * 2.1 + b * 1.7), b);
      SU.push(a * 0.4, b * 0.4);
    }
  for (let j = 0; j < nl; j++)
    for (let i = 0; i < ns; i++) {
      const q = j * (ns + 1) + i;
      SI.push(q, q + ns + 1, q + 1, q + 1, q + ns + 1, q + ns + 2);
    }
  const sol = new THREE.Mesh(
    ipMaillage(S, SI, SU, Lm, true),
    ipCuitMat({ color: 0x2c3241, roughness: 0.16, metalness: 0.25, map: M.roche.map })
  );
  G.add(sol);
  let tri = I.length / 3 + SI.length / 3;
  // stalactites, stalagmites, galets : en lots, leur lumière cuite dans leur couleur
  const cone = new THREE.ConeGeometry(1, 1, 6),
    mStal = ipLueurMat({ color: 0x77708a, roughness: 0.45, metalness: 0.05, map: M.roche.map }, 0.75),
    st = [],
    sg = [],
    ga = [],
    coul = (a, y, b, ny) => ipLum(Lm, a, y, b, 0, ny, 0).map(v => 0.25 + v * 0.75);
  for (let i = 0; i < 28; i++) {
    const b = 0.8 + ipH(i, 1, 31) * 11.4,
      L = ipGrL(b),
      a = (ipH(i, 2, 32) * 2 - 1) * L * 0.82,
      top = ipGrH(b) * Math.sqrt(Math.max(0, 1 - (a / L) * (a / L))) - 0.05,
      len = (0.5 + 1.9 * ipH(i, 3, 33)) * Math.min(1, top / 5);
    if (Math.hypot(a - IP_VASQUE[0], b - IP_VASQUE[1]) < 1.5 && top - len < 2.4) continue;
    const [x, y, z] = ipPt(a, top - len / 2, b);
    st.push({
      x,
      y,
      z,
      rx: Math.PI,
      s: 1,
      sx: 0.12 + 0.16 * ipH(i, 4, 34),
      sy: len,
      sz: 0.12 + 0.16 * ipH(i, 4, 34),
      c: coul(a, top - len, b, -1)
    });
  }
  for (let i = 0; i < 10; i++) {
    const b = 1.5 + ipH(i, 5, 35) * 10,
      sd = i % 2 ? 1 : -1,
      a = sd * (ipGrL(b) - 1 - 0.6 * ipH(i, 6, 36)),
      h = 0.4 + 1.1 * ipH(i, 7, 37),
      r = 0.22 + 0.22 * ipH(i, 8, 38),
      [x, y, z] = ipPt(a, h / 2, b);
    sg.push({ x, y, z, s: 1, sx: r, sy: h, sz: r, c: coul(a, h, b, 1) });
    IP.obs.push([x, z, r + 0.25, IPC.h0 - 1, IPC.h0 + h]);
  }
  const caillou = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 80; i++) {
    const b = -1.2 + ipH(i, 9, 39) * 13.5,
      a = (ipH(i, 10, 40) * 2 - 1) * (ipGrL(Math.max(0, b)) - 0.4),
      r = 0.08 + 0.2 * ipH(i, 11, 41) * ipH(i, 12, 42);
    if (Math.hypot(a - IP_VASQUE[0], b - IP_VASQUE[1]) < 1.4 || Math.hypot(a - IP_COFFRE[0], b - IP_COFFRE[1]) < 1.2)
      continue;
    const [x, y, z] = ipPt(a, 0.04, b);
    ga.push({ x, y, z, ry: ipH(i, 13, 43) * 6.28, s: r, sy: 0.45, c: coul(a, 0.1, b, 1).map(v => v * 0.6) });
  }
  ipLot(G, [[cone, mStal]], st, { couleur: 1, portee: 34 });
  ipLot(G, [[cone, mStal]], sg, { couleur: 1, portee: 34 });
  ipLot(G, [[caillou, ipLueurMat({ color: 0x3a4050, roughness: 0.2, metalness: 0.2 }, 0.5)]], ga, {
    couleur: 1,
    portee: 34,
    sansOmbre: 1
  });
  tri += 12 * (st.length + sg.length) + 20 * ga.length;
  // les cristaux : des grappes cyan et violettes, qui brillent (et une lueur douce autour)
  const oct = new THREE.OctahedronGeometry(1, 0),
    cr = [[], []];
  IP_CRIST.forEach(([a0, y0, b0, v], c) => {
    const L = ipGrL(b0),
      plafond = y0 > 4,
      // vers l'intérieur de la grotte
      ia = -Math.sign(a0) * (plafond ? 0 : 1),
      iy = plafond ? -1 : 0.4;
    for (let k = 0; k < 8; k++) {
      const da = (ipH(c, k, 51) - 0.5) * 1.1,
        db = (ipH(c, k, 52) - 0.5) * 1.3,
        len = 0.35 + 0.75 * ipH(c, k, 53),
        a = Math.max(-L + 0.3, Math.min(L - 0.3, a0 + da * 0.6)),
        [x, y, z] = ipPt(a, y0 + (plafond ? 0 : 0.1), b0 + db);
      cr[v].push({
        x,
        y,
        z,
        ry: ipH(c, k, 54) * 6.28,
        rx: (plafond ? Math.PI : 0) + ia * 0.6 * (0.4 + ipH(c, k, 55)) + (ipH(c, k, 56) - 0.5) * 0.7,
        rz: (ipH(c, k, 57) - 0.5) * 0.8,
        s: 1,
        sx: 0.11 + 0.08 * ipH(c, k, 58),
        sy: len * (iy > 0 ? 1 : 1),
        sz: 0.11 + 0.08 * ipH(c, k, 58)
      });
    }
  });
  const cm = [IP_CYAN, IP_VIOLET].map(
    c =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(c[0] * 0.6, c[1] * 0.6, c[2] * 0.6),
        emissive: new THREE.Color(c[0], c[1], c[2]),
        emissiveIntensity: 1.5,
        roughness: 0.1,
        metalness: 0.1,
        transparent: true,
        opacity: 0.92
      })
  );
  cr.forEach((L, v) => ipLot(G, [[oct, cm[v]]], L, { portee: 90 }));
  tri += 8 * (cr[0].length + cr[1].length);
  // les lueurs : des taches de lumière qui s'ajoutent
  const lueur = ipLueurTex(),
    lue = (a, y, b, c, t, k) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: lueur,
          color: new THREE.Color(c[0], c[1], c[2]),
          transparent: true,
          opacity: k,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false
        })
      );
      sp.position.set(...ipPt(a, y, b));
      sp.scale.set(t, t, 1);
      sp.userData.rnSans = 1;
      G.add(sp);
    };
  for (const [a, y, b, v] of IP_CRIST) lue(a * 0.9, y + 0.5, b, v ? IP_VIOLET : IP_CYAN, 2.6, 0.32);
  // la vasque qui brille, au milieu
  {
    const [vx, vy, vz] = ipPt(IP_VASQUE[0], 0, IP_VASQUE[1]),
      prof = [
        [0.2, 0],
        [0.55, 0.05],
        [0.5, 0.35],
        [0.95, 0.62],
        [1.05, 0.72],
        [0.9, 0.74],
        [0.82, 0.62]
      ].map(p => new THREE.Vector2(p[0], p[1])),
      g = ipFondre([[new THREE.LatheGeometry(prof, 14), ipM4(vx, vy, vz, 0, 1), [0.55, 0.58, 0.66]]]),
      m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0x16303a }));
    G.add(m);
    const eau = new THREE.Mesh(
      new THREE.CircleGeometry(0.84, 16),
      new THREE.MeshBasicMaterial({ color: 0x8ff8ff, transparent: true, opacity: 0.9, fog: false })
    );
    eau.rotation.x = -Math.PI / 2;
    eau.position.set(vx, vy + 0.66, vz);
    eau.userData.rnSans = 1;
    G.add(eau);
    lue(IP_VASQUE[0], 1.1, IP_VASQUE[1], IP_CYAN, 3.2, 0.42);
    IP.obs.push([vx, vz, 1.15, IPC.h0 - 1, IPC.h0 + 1]);
    tri += 14 * 12 + 16;
  }
  // le coffre, au fond, éclairé d'or (un décor : pas d'action)
  {
    const [cx, cy, cz] = ipPt(IP_COFFRE[0], 0, IP_COFFRE[1]),
      ry = IPC.a + Math.PI,
      bois = [0.42, 0.24, 0.12],
      or = [1.0, 0.78, 0.32],
      Lc = [],
      loc = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z),
      base = ipM4(cx, cy, cz, ry, 1),
      add = (geo, m, c) => Lc.push([geo, base.clone().multiply(m), c]);
    add(new THREE.BoxGeometry(1.1, 0.6, 0.7), loc(0, 0.3, 0), bois);
    add(
      new THREE.CylinderGeometry(0.35, 0.35, 1.1, 10, 1, false, 0, Math.PI),
      new THREE.Matrix4().makeRotationZ(Math.PI / 2).premultiply(loc(0, 0.6, 0)),
      bois
    );
    for (const x of [-0.42, 0, 0.42]) {
      add(new THREE.BoxGeometry(0.08, 0.62, 0.73), loc(x, 0.3, 0), or);
      add(
        new THREE.CylinderGeometry(0.37, 0.37, 0.08, 10, 1, false, 0, Math.PI),
        new THREE.Matrix4().makeRotationZ(Math.PI / 2).premultiply(loc(x, 0.6, 0)),
        or
      );
    }
    add(new THREE.BoxGeometry(0.18, 0.22, 0.06), loc(0, 0.52, 0.37), or);
    const m = new THREE.Mesh(
      ipFondre(Lc),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.35, emissive: 0x3a2408 })
    );
    G.add(m);
    lue(IP_COFFRE[0], 0.9, IP_COFFRE[1] - 0.2, IP_OR, 3.4, 0.45);
    lue(IP_COFFRE[0], 0.15, IP_COFFRE[1] - 1.2, IP_OR, 2.6, 0.25);
    IP.obs.push([cx, cz, 0.85, IPC.h0 - 1, IPC.h0 + 1.2]);
    tri += 160;
  }
  return tri;
}
// la tache de lumière (et la bruine) : un rond doux
function ipLueurTex() {
  if (IP.lueurT) return IP.lueurT;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d'),
    g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  IP.lueurT = new THREE.CanvasTexture(cv);
  return IP.lueurT;
}
// ---- l'eau : une nappe de rangées de trois points (bords minces = écume, milieu épais) ; la matière de l'eau du nouveau rendu (lobby/rendu-eau.js)
function ipEauMats() {
  if (IP.mE) return IP.mE;
  rnEauFaire();
  const f = (frag, ord) => {
    const m = new THREE.ShaderMaterial({
      uniforms: RNE.U,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      vertexShader: RN_EAU_V,
      fragmentShader: frag
    });
    m.userData.ord = ord;
    return m;
  };
  IP.mE = {
    eau: f(RN_EAU_F, 2),
    // les chutes : plus blanches (comme LA CHUTE, lobby/rendu-biomes2.js)
    chute: f(RN_EAU_F.replace('chute * (0.35 + 0.65 * fil)', 'chute * (0.72 + 0.28 * fil)'), 2),
    // le rideau devant la grotte : on voit dehors à travers
    rideau: f(
      RN_EAU_F.replace('chute * (0.35 + 0.65 * fil)', 'chute * (0.42 + 0.5 * fil)').replace(
        'gl_FragColor = vec4(col, mix(',
        'gl_FragColor = vec4(col, (0.25 + 0.4 * fil) * mix('
      ),
      2
    )
  };
  return IP.mE;
}
// les rangées : { p: [x, y, z], t: [tx, tz] (en travers), w (demi-largeur), n: [nx, ny, nz], ep (milieu), eb (bords) }
function ipNappe(G, R, mat) {
  const P = [],
    N = [],
    E = [],
    I = [];
  for (const r of R)
    for (const sd of [-1, 0, 1]) {
      P.push(r.p[0] + r.t[0] * r.w * sd, r.p[1], r.p[2] + r.t[1] * r.w * sd);
      N.push(r.n[0], r.n[1], r.n[2]);
      E.push(sd ? r.eb : r.ep);
    }
  for (let i = 0; i < R.length - 1; i++)
    for (let j = 0; j < 2; j++) {
      const a = i * 3 + j;
      I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
    }
  return ipNappeMesh(G, P, N, E, I, mat);
}
function ipNappeMesh(G, P, N, E, I, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('rnP', new THREE.Float32BufferAttribute(E, 1));
  g.setIndex(I);
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mat);
  m.renderOrder = mat.userData.ord || 2;
  m.userData.rnSans = 1;
  G.add(m);
  return I.length / 3;
}
// un bassin : un disque (ellipse ra × rb, tourné comme le site) à la hauteur y
function ipBassin(G, cx, y, cz, ra, rb, mat, tx, tz) {
  const P = [cx, y, cz],
    N = [0, 1, 0],
    E = [0.45],
    I = [],
    n = 20,
    fx = -tz,
    fz = tx;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832,
      u = Math.cos(a) * ra,
      v = Math.sin(a) * rb;
    P.push(cx + tx * u + fx * v, y, cz + tz * u + fz * v);
    N.push(0, 1, 0);
    E.push(0.03);
    I.push(0, 1 + i, 1 + ((i + 1) % n));
  }
  return ipNappeMesh(G, P, N, E, I, mat);
}
// une chute : du bord (x, y, z), vers (dx, dz), haute de H : la nappe s'arrondit par-dessus le bord puis tombe en s'élargissant (comme LA CHUTE)
function ipChuteRangs(x, y, z, dx, dz, w, H) {
  const R = [],
    t2 = [-dz, dx],
    k0 = Math.sqrt(H / 10);
  for (let k = 0; k <= 12; k++) {
    const t = k / 12,
      av = (0.2 + 1.9 * Math.sqrt(t)) * k0,
      ny = k ? Math.max(0.12, 0.85 - k * 0.35) : 0.96,
      nh = Math.sqrt(1 - ny * ny);
    R.push({
      p: [x + dx * av, y - H * t * t, z + dz * av],
      t: t2,
      w: w * (1 + 0.45 * t),
      n: [dx * nh, ny, dz * nh],
      ep: k ? 0.5 * (1 - t * t) + 0.04 : 0.32,
      eb: k ? 0.14 * (1 - t) : 0.05
    });
  }
  return R;
}
// un ruisseau à plat : de a → b (points monde, y fixé par le premier)
function ipRuisseauRangs(L, w) {
  const R = [];
  for (let i = 0; i < L.length; i++) {
    const p = L[i],
      q = L[Math.min(L.length - 1, i + 1)],
      o = L[Math.max(0, i - 1)],
      dx = q[0] - o[0],
      dz = q[2] - o[2],
      l = Math.hypot(dx, dz) || 1;
    R.push({ p, t: [-dz / l, dx / l], w: p[3] || w, n: [0, 1, 0], ep: 0.3, eb: 0.02 });
  }
  return R;
}
// l'écume au pied d'une chute : des anneaux qui frémissent (un seul maillage pour toutes)
const IP_ECUME_V =
    'attribute float er; varying float vR; varying vec3 vW; void main(){ vR = er; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  IP_ECUME_F = `uniform float t, j; varying float vR; varying vec3 vW;
float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1.,0.)), f.x), mix(hh(i+vec2(0.,1.)), hh(i+vec2(1.,1.)), f.x), f.y); }
void main(){ float n = nn(vW.xz * 2.3 + vec2(t * 0.9, -t * 0.7)) * 0.6 + nn(vW.xz * 6.0 - t * 1.3) * 0.4;
  float a = (1.0 - smoothstep(0.25, 1.0, vR)) * smoothstep(0.32, 0.62, n + 0.25 * (1.0 - vR));
  gl_FragColor = vec4(vec3(0.97, 0.99, 1.0) * (0.45 + 0.55 * j), a * 0.85); }`;
function ipEcume(G, L) {
  const P = [],
    Er = [],
    I = [],
    n = 18;
  for (const [x, y, z, R] of L) {
    const o = P.length / 3;
    for (let r = 0; r <= 2; r++)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832,
          rr = R * (0.12 + r * 0.44);
        P.push(x + Math.sin(a) * rr, y + 0.04, z + Math.cos(a) * rr);
        Er.push(r / 2);
      }
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < n; i++) {
        const a = o + r * n + i,
          b = o + r * n + ((i + 1) % n);
        I.push(a, b, a + n, b, b + n, a + n);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('er', new THREE.Float32BufferAttribute(Er, 1));
  g.setIndex(I);
  g.computeBoundingSphere();
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { t: IP.uT, j: IP.uJ },
      vertexShader: IP_ECUME_V,
      fragmentShader: IP_ECUME_F,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4
    })
  );
  m.renderOrder = 3;
  m.userData.rnSans = 1;
  G.add(m);
  return I.length / 3;
}
// la bruine : des nappes douces qui dérivent ; [x, y, z, taille]
function ipBruine(G, L) {
  const tex = ipLueurTex();
  L.forEach((q, i) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.3, depthWrite: false, fog: false })
    );
    sp.position.set(q[0], q[1], q[2]);
    sp.scale.set(q[3] * 1.4, q[3], 1);
    sp.userData = { x: q[0], y: q[1], z: q[2], ph: i * 1.7, rnSans: 1 };
    sp.renderOrder = 3;
    G.add(sp);
    IP.brume.push(sp);
  });
}
// les glaçons : des cônes pendus au bord d'une marche, [[x, y, z, longueur]]
function ipGlacons(G, L) {
  if (!IP.cone) IP.partage.add((IP.cone = new THREE.ConeGeometry(1, 1, 5)));
  const cone = IP.cone,
    T = L.map(([x, y, z, l], i) => ({
      x,
      y: y - l / 2,
      z,
      rx: Math.PI,
      ry: i * 1.3,
      s: 1,
      sx: 0.05 + l * 0.07,
      sy: l,
      sz: 0.05 + l * 0.07
    }));
  ipLot(G, [[cone, ipMats().glace]], T, { portee: 160, sansOmbre: 1 });
  return T.length * 10;
}
// l'arc-en-ciel : debout dans la bruine, face au village ; le jour seulement (BIO_ARC, lobby/rendu-biomes2.js)
function ipArc(G, cx, cy, cz, tx, tz, Ra, la) {
  const p = [],
    u = [],
    ix = [];
  for (let i = 0; i <= 28; i++) {
    const a = 0.25 + (i / 28) * (Math.PI - 0.5);
    for (const e of [0, 1]) {
      const r = Ra + (e - 0.5) * la * 2;
      p.push(cx + tx * Math.cos(a) * r, cy + Math.sin(a) * r, cz + tz * Math.cos(a) * r);
      u.push(i / 28, e);
    }
    if (i < 28) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  g.computeBoundingSphere();
  const arc = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { k: IP.uArc },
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
}
// le bord d'une marche (là où le dessus atteint sa hauteur) en a
function ipLevre(a, i) {
  const [b0, hh] = IP_MARCHES[i];
  for (let b = b0 - 2; b < b0 + 4; b += 0.1) if (ipCapLoc(a, b) >= hh - 0.25) return b;
  return b0 + 1;
}
// le site entier
function ipCascade(G) {
  const M = ipMats(),
    E = ipEauMats(),
    bas = rnBas(),
    h0 = IPC.h0,
    dx = -IPC.fx,
    dz = -IPC.fz,
    tx = IPC.tx,
    tz = IPC.tz;
  let tri = ipCap(G, M) + ipGrotte(G, M);
  // l'eau : la source en haut, trois chutes, trois bassins, la rivière
  const lv = [0, 1, 2].map(i => ipLevre(0, i)),
    yb3 = ipCapLoc(0, 10.4) + 0.42,
    yb2 = ipCapLoc(0, 3.4) + 0.42,
    pa = (a, y, b, w) => {
      const p = ipPt(a, y, b);
      if (w) p.push(w);
      return p;
    },
    chutes = [
      // [lèvre b, haut, bas (niveau du bassin), largeur, matière]
      [lv[2], IP_MARCHES[2][1], yb3, 1.5, E.chute],
      [lv[1], IP_MARCHES[1][1], yb2, 1.7, E.chute],
      [lv[0], IP_MARCHES[0][1], -0.12, 2.3, E.rideau]
    ];
  // la source et le ruisseau du haut (sur le relief, au-dessus de la 3e marche)
  tri += ipNappe(
    G,
    ipRuisseauRangs(
      [22, 20, 18, 16.5, lv[2] + 0.6].map(b => pa(0.3 * Math.sin(b), IP_MARCHES[2][1] + 0.1, b, b > 20 ? 0.9 : 1.2)),
      1.2
    ),
    E.eau
  );
  // les petits ruisseaux d'un bassin à la lèvre suivante
  tri += ipNappe(
    G,
    ipRuisseauRangs(
      [12, 9.6, lv[1] + 0.5].map(b => pa(0, yb3, b, 1.3)),
      1.3
    ),
    E.eau
  );
  tri += ipNappe(
    G,
    ipRuisseauRangs(
      [5.2, 2.4, lv[0] + 0.5].map(b => pa(0, yb2, b, 1.6)),
      1.6
    ),
    E.eau
  );
  const ecume = [],
    bruine = [],
    glace = [];
  for (const [b, hh, yBas, w, mat] of chutes) {
    const [x, y, z] = ipPt(0, hh + 0.12, b - 0.15),
      H = hh + 0.12 - yBas;
    const R = ipChuteRangs(x, y, z, dx, dz, w, H);
    tri += ipNappe(G, R, mat);
    const fin = R[R.length - 1].p;
    ecume.push([fin[0], h0 + yBas, fin[2], 2.4 + w * 0.5], [x + dx * 0.4, y - 0.06, z + dz * 0.4, 1.1]);
    bruine.push([fin[0] + dx * 0.8, h0 + yBas + 1.2, fin[2] + dz * 0.8, 3.6 + H * 0.25]);
    if (!bas)
      bruine.push(
        [x + dx * 1.2, y + 0.5, z + dz * 1.2, 2.2],
        [fin[0] + dx * 2.5 + tx * 2, h0 + yBas + 2.2, fin[2] + dz * 2.5 + tz * 2, 4.5]
      );
    // les glaçons au bord de la marche, de part et d'autre de la chute
    for (let a = -9.5; a <= 9.5; a += 0.42) {
      if (Math.abs(a) < w + 0.6 || ipH(Math.round(a * 10), Math.round(hh), 61) < 0.25) continue;
      const i = IP_MARCHES.findIndex(m => m[1] === hh),
        bl = ipLevre(a, i),
        hy = ipCapLoc(a, bl);
      if (hy < hh - 1.2 || Math.abs(a) > ipDemiL(bl) - 1) continue;
      const [gx, gy, gz] = ipPt(a, hy - 0.05, bl - 0.75);
      glace.push([
        gx,
        gy,
        gz,
        0.25 + 1.3 * ipH(Math.round(a * 10), Math.round(hh), 62) * (Math.abs(a) < w + 2.5 ? 1.3 : 1)
      ]);
    }
  }
  // les bassins des marches, le bassin du bas
  tri += ipBassin(G, ...ipPt(0, yb3, 10.4), 2.5, 2.0, E.eau, tx, tz);
  tri += ipBassin(G, ...ipPt(0, yb2, 3.4), 2.5, 2.0, E.eau, tx, tz);
  tri += ipBassin(G, ...ipPt(0, -0.12, IP_B1.b), IP_B1.ra, IP_B1.rb, E.eau, tx, tz);
  // la rivière vers le village, et sa mare au bout
  const riv = IP.riv.filter(p => p[1] < IP_B1.b - IP_B1.rb + 0.8).map(p => pa(p[0], -0.16, p[1], 1.4));
  tri += ipNappe(G, ipRuisseauRangs(riv, 1.4), E.eau);
  {
    const q = IP.riv[IP.riv.length - 1];
    tri += ipBassin(G, ...ipPt(q[0], -0.16, q[1]), 3.6, 3.2, E.eau, tx, tz);
  }
  tri += ipEcume(G, ecume);
  ipBruine(G, bas ? bruine.filter((q, i) => i % 2 === 0) : bruine);
  tri += ipGlacons(G, glace);
  // l'arc-en-ciel dans la bruine du bas
  {
    const [ax, , az] = ipPt(0, 0, IP_B1.b + 0.5);
    ipArc(G, ax, h0 - 3.2, az, tx, tz, 8.5, 0.75);
    tri += 56;
  }
  // les rochers : la falaise (les faces des marches, la bouche de la grotte, les flancs), le tour des bassins, la source ; la rivière : galets et herbe
  const R = { Rock_1: [], Rock_2: [], Rock_3: [], Rock_5: [] },
    K = ['Rock_3', 'Rock_5', 'Rock_1', 'Rock_2'],
    roc = (a, y, b, T, i, o) => {
      // (jamais dans la grotte : un rocher qui toucherait son volume n'est pas posé)
      const bc = Math.max(-0.6, Math.min(IP_GR.b + 0.4, b)),
        ea = Math.max(0, Math.abs(a) - ipGrL(Math.max(0, bc))),
        ey = Math.max(0, y - ipGrH(Math.max(0, bc)), -y);
      const dv = T * 0.5 + 0.3 - Math.hypot(ea, ey, b - bc);
      if (dv > 0) {
        if (b > 2) return;
        b -= dv + 0.2; // (devant la bouche : avancé hors de la grotte)
      }
      const k = (o && o.k) || K[i % 4],
        [x, yy, z] = ipPt(a, y, b);
      R[k].push(
        Object.assign(
          { x, y: yy, z, ry: ipH(i, 3, 71) * 6.28, rx: (ipH(i, 4, 72) - 0.5) * 0.4, s: T / ipTaille(k), r: T },
          o
        )
      );
    };
  let ir = 0;
  // de part et d'autre de la bouche : deux rangs de gros rochers
  for (const sd of [-1, 1])
    for (let a = IP_GR.a + 1.6; a < 13; a += 2.3, ir++) {
      roc(sd * a, -1, -0.4 + ipH(ir, 1, 73) * 0.8, 4.6 + 2.4 * ipH(ir, 2, 74), ir);
      roc(sd * (a + 0.6), 4.2, 0.4, 3.8 + 2.2 * ipH(ir, 5, 75), ir + 1, { sy: 0.8 });
    }
  // le linteau : des pierres plates au-dessus de la bouche, la place de l'eau laissée libre
  for (let a = -IP_GR.a - 0.4; a <= IP_GR.a + 0.4; a += 1.6, ir++)
    if (Math.abs(a) > 2.6) roc(a, IP_GR.h - 0.2, -0.6, 2.6 + ipH(ir, 6, 76), ir, { sy: 0.55 });
  // les faces des 2e et 3e marches
  for (const i of [1, 2])
    for (let a = -11; a <= 11; a += 2.5, ir++) {
      if (Math.abs(a) < 2.4) continue;
      const bl = ipLevre(a, i),
        T = 5 + 3.5 * ipH(ir, 7, 77);
      if (Math.abs(a) > ipDemiL(bl) - 0.5) continue;
      roc(a, IP_MARCHES[i - 1][1] - 1.2, bl - 0.5, T, ir, { sy: 0.85 });
    }
  // les flancs du massif
  for (const sd of [-1, 1])
    for (let b = 0.5; b < 18; b += 2.8, ir++) {
      const W = ipDemiL(b),
        h = ipCapLoc(sd * (W - 1.5), b);
      for (let y = -1; y < h - 2; y += 6.5, ir++) roc(sd * (W + 0.3), y, b, 6 + 4 * ipH(ir, 8, 78), ir, { sy: 0.8 });
    }
  // le tour des bassins
  for (let i = 0; i < 16; i++, ir++) {
    const a = (i / 16) * 6.2832,
      u = Math.cos(a),
      v = Math.sin(a);
    if (v < -0.75) continue; // (la sortie de la rivière)
    if (v > 0.55 && Math.abs(u) < 0.75) continue; // (le passage derrière la chute)
    const pa2 = u * (IP_B1.ra + 0.6),
      pb = IP_B1.b + v * (IP_B1.rb + 0.6),
      T = 0.9 + 1.2 * ipH(ir, 9, 79);
    roc(pa2, -0.35, pb, T, ir, { k: i % 2 ? 'Rock_1' : 'Rock_2' });
    if (T > 1.4) IP.obs.push([...ipL2W(pa2, pb).slice(0, 2), T * 0.35, h0 - 2, h0 + T]);
  }
  for (const [bb, hh] of [
    [10.4, yb3],
    [3.4, yb2]
  ])
    for (let i = 0; i < 7; i++, ir++) {
      const a = (i / 7) * 6.2832 + 0.4;
      if (Math.sin(a) < -0.7) continue;
      roc(Math.cos(a) * 2.9, hh - 0.6, bb + Math.sin(a) * 2.4, 0.8 + 0.7 * ipH(ir, 10, 80), ir, { k: 'Rock_1' });
    }
  for (let i = 0; i < 5; i++, ir++)
    roc((i - 2) * 1.3, IP_MARCHES[2][1] - 0.3, 22.6 + (i % 2) * 0.8, 1.3 + ipH(ir, 11, 81), ir, { k: 'Rock_2' });
  // les rives de la rivière : des galets
  const gal = { Rock_1: [], Rock_2: [] },
    herbe = { Grass_Large: [], Grass_Small: [] };
  IP.riv.forEach((p, i) => {
    if (p[1] > IP_B1.b - IP_B1.rb) return;
    for (const sd of [-1, 1]) {
      const n = IP.riv[Math.min(IP.riv.length - 1, i + 1)],
        o = IP.riv[Math.max(0, i - 1)],
        la = n[0] - o[0],
        lb = n[1] - o[1],
        l = Math.hypot(la, lb) || 1,
        pa3 = p[0] + (lb / l) * sd * (1.7 + 0.5 * ipH(i, sd, 82)),
        pb3 = p[1] - (la / l) * sd * (1.7 + 0.5 * ipH(i, sd, 82));
      if (ipH(i, sd, 83) < 0.65) {
        const k = ipH(i, sd, 84) < 0.5 ? 'Rock_1' : 'Rock_2',
          T = 0.3 + 0.5 * ipH(i, sd, 85),
          [x, y, z] = ipPt(pa3, -0.25, pb3);
        gal[k].push({ x, y, z, ry: ipH(i, sd, 86) * 6.28, s: T / ipTaille(k), sy: 0.6 });
      }
      for (let e = 0; e < (bas ? 1 : 3); e++) {
        const pa4 = pa3 + (lb / l) * sd * (0.7 + 1.6 * ipH(i, e, 87)),
          pb4 = pb3 - (la / l) * sd * (0.7 + 1.6 * ipH(i, e, 87)) + (ipH(e, i, 88) - 0.5),
          k = ipH(i + e, sd, 89) < 0.55 ? 'Grass_Large' : 'Grass_Small',
          [x, y, z] = ipPt(pa4, 0, pb4);
        herbe[k].push({
          x,
          y: hAt(x, z) - 0.05,
          z,
          ry: ipH(i, e, 90) * 6.28,
          s: PKS.lib[k].s * (0.8 + 0.6 * ipH(e, i, 91))
        });
      }
    }
  });
  for (const k in R)
    if (R[k].length)
      ipLot(
        G,
        ipParts(k, () => M.roche),
        R[k]
      );
  for (const k in gal)
    if (gal[k].length)
      ipLot(
        G,
        ipParts(k, () => M.rocheBas),
        gal[k],
        { portee: 120, sansOmbre: 1 }
      );
  for (const k in herbe) if (herbe[k].length) ipLot(G, ipParts(k), herbe[k], { portee: 70, sansOmbre: 1 });
  for (const k in R) tri += R[k].length * PKS.lib[k].tri;
  ipFusion(G);
  // les cercles : le devant du massif (sauf la bouche), ses flancs, les marches du dessus, les parois de la grotte
  const ob = (a, b, r, y0, y1) => {
    const [x, z] = ipL2W(a, b);
    IP.obs.push([x, z, r, h0 + y0, h0 + y1]);
  };
  for (let a = IP_GR.a + 0.9; a < 14; a += 1.1) for (const sd of [-1, 1]) ob(sd * a, -0.9, 1.0, -3, 9.2);
  for (let b = -0.5; b < 19; b += 1.1)
    for (const sd of [-1, 1]) {
      const W = ipDemiL(b),
        h = ipCapLoc(sd * (W - 1.6), b);
      if (h > 2) ob(sd * (W - 0.6), b, 1.1, -3, h - 1.3);
    }
  for (const i of [1, 2])
    for (let a = -11; a <= 11; a += 1.0) {
      const bl = ipLevre(a, i);
      if (Math.abs(a) > ipDemiL(bl) - 0.6) continue;
      ob(a, bl - 0.4, 0.75, IP_MARCHES[i - 1][1] - 1.5, IP_MARCHES[i][1] - 1.3);
    }
  for (let b = 0.4; b <= IP_GR.b - 0.4; b += 0.9)
    for (const sd of [-1, 1]) ob(sd * (ipGrL(b) - 0.35), b, 0.75, -2, 7.5);
  for (let a = -4; a <= 4; a += 1) ob(a, IP_GR.b - 0.2, 0.8, -2, 7.5);
  for (const sd of [-1, 1]) ob(sd * (IP_GR.a + 0.5), 0.2, 0.75, -2, 8);
  IP.info.site = [Math.round(IPC.x), Math.round(IPC.z), +IPC.h0.toFixed(2)];
  return tri;
}
// ================= D · LES PETITES CASCADES DE LA PELLE =================
const IP_CASC_MAX = 12;
const ipCascOk = () =>
  THREE.REVISION === '128' &&
  typeof planGOn === 'function' &&
  planGOn() &&
  rnIci() &&
  typeof packsVoulu === 'function' &&
  packsVoulu();
const ipCascSrc = () => (solVu() ? solJson(solVu().cas, []) : save.cascP); // (V26.1) en visite : celles du chef
const ipCascListe = () =>
  ipCascOk() && Array.isArray(ipCascSrc())
    ? ipCascSrc()
        .filter(c => Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]))
        .slice(0, IP_CASC_MAX)
    : [];
// le chemin de l'eau depuis le point visé : elle descend la pente jusqu'à ce qu'elle redevienne douce ; null s'il n'y a pas de pente ou de falaise
function ipCascTrace(x, z) {
  const pente = (x, z) => [(hAt(x + 1.5, z) - hAt(x - 1.5, z)) / 3, (hAt(x, z + 1.5) - hAt(x, z - 1.5)) / 3];
  let px = x,
    pz = z,
    L = [[px, hAt(px, pz), pz]],
    raide = 0,
    doux = 0;
  for (let i = 0; i < 60; i++) {
    const [gx, gz] = pente(px, pz),
      g = Math.hypot(gx, gz);
    if (g < 0.02) break;
    px -= (gx / g) * 0.7;
    pz -= (gz / g) * 0.7;
    L.push([px, hAt(px, pz), pz]);
    if (g > 0.55) raide++;
    else if (raide && g < 0.28 && ++doux > 2) break;
  }
  const H = L[0][1] - L[L.length - 1][1];
  if (raide < 2 || H < 1.5) return null;
  return { L, H };
}
// poser une petite cascade (Pelle, onglet Eau, « Cascade ») : au premier appui
function ipCascPoser(x, z) {
  if (!ipCascOk()) return false;
  if (!ipCascTrace(x, z)) {
    toast('Vise une pente ou le bord d’une falaise pour poser une cascade.');
    return false;
  }
  const L = Array.isArray(save.cascP) ? save.cascP.slice() : [];
  if (L.length >= IP_CASC_MAX) {
    toast('Douze cascades au plus : « Annuler » ou « Tout vider » en enlève.');
    return false;
  }
  L.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
  save.cascP = L;
  persist();
  if (window.__rn) window.__rn.sol = (window.__rn.sol || 0) + 1; // (l'herbe haute s'écarte)
  SND.play('tick');
  return true;
}
function ipCascVider() {
  if (!Array.isArray(save.cascP) || !save.cascP.length) return;
  save.cascP = [];
  persist();
}
// les petites cascades dessinées : la nappe suit la pente (elle blanchit là où c'est raide), un bassin en bas, écume, bruine
function ipCascFaire(G) {
  const E = ipEauMats();
  let tri = 0;
  const ecume = [],
    bruine = [];
  for (const [x, z] of ipCascListe()) {
    const T = ipCascTrace(x, z);
    if (!T) continue;
    const L = T.L,
      R = [];
    for (let i = 0; i < L.length; i++) {
      const p = L[i],
        q = L[Math.min(L.length - 1, i + 1)],
        o = L[Math.max(0, i - 1)],
        dx = q[0] - o[0],
        dz = q[2] - o[2],
        dy = q[1] - o[1],
        l = Math.hypot(dx, dz) || 1,
        // la normale de la nappe : couchée là où ça tombe
        nl = Math.hypot(l, dy) || 1,
        ny = l / nl,
        nh = -dy / nl;
      R.push({
        p: [p[0], p[1] + 0.14, p[2]],
        t: [-dz / l, dx / l],
        w: 0.55 + 0.25 * (i / L.length),
        n: [(dx / l) * nh, ny, (dz / l) * nh],
        ep: 0.38,
        eb: 0.06
      });
    }
    tri += ipNappe(G, R, E.chute);
    const f = L[L.length - 1];
    tri += ipBassin(G, f[0], f[1] + 0.1, f[2], 1.6, 1.6, E.eau, 1, 0);
    ecume.push([f[0], f[1] + 0.1, f[2], 1.6]);
    bruine.push([f[0], f[1] + 1, f[2], 2.4 + T.H * 0.2]);
    if (!rnBas()) bruine.push([L[0][0], L[0][1] + 0.6, L[0][2], 1.6]);
  }
  if (ecume.length) tri += ipEcume(G, ecume);
  ipBruine(G, bruine);
  return tri;
}
// ================= POSER, ÔTER, À CHAQUE IMAGE =================
function ipOter() {
  if (!IP_PRET) return;
  for (const k of ['grp'])
    if (IP[k]) {
      if (IP[k].parent) IP[k].parent.remove(IP[k]);
      IP[k].traverse(o => {
        if (o.isMesh && o.geometry && !IP.partage.has(o.geometry)) o.geometry.dispose();
      });
      IP[k] = null;
    }
  IP.lots = [];
  IP.obs = [];
  IP.brume = [];
  IP.cle = IP.cascCle = '';
  IP.cam = null;
  const i = LWALK.indexOf(IP.marche);
  if (i >= 0) LWALK.splice(i, 1);
}
const ipCle = () =>
  [
    IPC ? [IPC.x, IPC.z, IPC.h0].map(v => v.toFixed(1)).join(',') : '-',
    Math.round(RI),
    PKS.sig,
    rnBas() ? 1 : 0,
    JSON.stringify(ipCascListe())
  ].join('|');
function ipFaire() {
  ipOter();
  const t0 = performance.now(),
    G = new THREE.Group();
  G.name = 'ile-pres';
  let tri = 0;
  try {
    if (palN() >= 5 && !solPlat()) ipMontagne(G);
    if (IPC) tri += ipCascade(G);
    const C = new THREE.Group();
    tri += ipCascFaire(C);
    G.add(C);
    ipLotsCreer();
  } catch (e) {
    IP.err = e.message;
    console.error('ile-pres', e);
  }
  lob.add(G);
  IP.grp = G;
  IP.cle = ipCle();
  IP.info.tri = tri;
  IP.info.ms = Math.round(performance.now() - t0);
  IP.info.lots = IP.lots.length;
  if (typeof payMark === 'function') payMark();
}
// (packsTick, lobby/packs.js) à chaque image
function ipTick(dt) {
  if (!IP_PRET) return;
  if (!ipCascOk() || !PKS.on || !PKS.lib) {
    if (IP.grp) ipOter();
    return;
  }
  if (!PKS.libN) {
    if (!IP.charge) {
      IP.charge = true;
      ipNeigeLib().catch(e => {
        IP.err = e.message;
        PKS.libN = {};
      });
    }
    return;
  }
  if (palN() >= 5 && !IP_NEIGE.every(k => PKS.libN[k])) return;
  if (ipCle() !== IP.cle) ipFaire();
  if (!IP.grp) return;
  if (IPC && LWALK.indexOf(IP.marche) < 0) LWALK.push(IP.marche);
  IP.uT.value = (IP.uT.value + dt) % 600;
  const nuit = RN.A ? Math.min(1, (RN.A.nuit || 0) * 1.5) : 0;
  IP.uJ.value = 1 - 0.75 * nuit;
  IP.uArc.value = 0.55 * (1 - nuit) * (1 - nuit);
  // les lots : remplis de nouveau quand on a bougé de 5 m ou tourné
  const cx = LB.x,
    cz = LB.z,
    fx = -Math.sin(LB.yaw),
    fz = -Math.cos(LB.yaw),
    c = IP.cam;
  if (!c || Math.hypot(cx - c[0], cz - c[1]) > 5 || fx * c[2] + fz * c[3] < 0.9) {
    IP.cam = [cx, cz, fx, fz];
    let n = 0;
    for (const lot of IP.lots) n += ipLotRemplir(lot, cx, cz, fx, fz);
    IP.info.inst = n;
  }
  for (const lot of IP.lots) {
    // pas d'ombre pour un lot loin du joueur (à plus de 20 m de son cercle) : les ombres ne se voient pas de si loin
    const loin = Math.hypot(LB.x - lot.cx, LB.z - lot.cz) > lot.rad + 20;
    for (const im of lot.ims)
      if ((im.userData.ipSansOmbre || loin) && im.castShadow) {
        im.castShadow = false;
        if (!im.userData.ipSansOmbre) im.userData.ipCoupe = 1;
      } else if (!loin && im.userData.ipCoupe) {
        im.castShadow = true;
        im.userData.ipCoupe = 0;
      }
  }
  // la bruine dérive
  const t = IP.uT.value,
    f = lob.fog ? lob.fog.color : null;
  IP.brume.forEach((s, i) => {
    s.position.x = s.userData.x + Math.sin(t * 0.3 + s.userData.ph) * 0.8;
    s.position.y = s.userData.y + Math.sin(t * 0.5 + s.userData.ph * 1.3) * 0.4;
    s.position.z = s.userData.z + Math.cos(t * 0.25 + s.userData.ph) * 0.8;
    s.material.opacity = (0.26 + 0.08 * Math.sin(t * 0.7 + i)) * (1 - 0.4 * nuit);
    if (f) s.material.color.setRGB(0.6 + 0.4 * f.r, 0.62 + 0.38 * f.g, 0.66 + 0.34 * f.b);
  });
}
// les cercles qui arrêtent le joueur (lobCercles, lobby/boucle.js)
function ipCercles() {
  return IP_PRET && IP.grp && IP.grp.parent ? IP.obs : [];
}
var IP_PRET = true; // (les fonctions de ce fichier peuvent être appelées avant lui, au chargement : elles attendent)
