// [lobby/packs.js] (socle des packs, master prod 7, commande claude/prompt-socle-packs.md, contrat docs/PACKS-CONTRAT.md) L'essai des packs gratuits
// (Medieval Village MegaKit, Ultimate Stylized Nature : Quaternius, CC0) dans le vrai jeu, pour voir ce qu'un téléphone tient avant de refaire toute l'île.
// Allumé seulement sur une île d'essai « au maximum » à soi (ou chez un pote venu sur une île d'essai), jamais sur une vraie île ; bouton DEV « Essai des packs ».
// Ce qu'il fait : le Marchand en pièces du kit (il grandit avec son niveau), un coin de forêt dense à l'est (collines vertes jusqu'à ≈ 30 m, chemin de terre,
// bosquets, herbe au sol), une texture d'herbe sur tout le terrain ; et, sur toutes les îles en mode DEV, le compteur (images/s, triangles, appels de dessin, textures).
// Les collines (relief de base, V19.5) sont posées dans le relief du joueur (TH, sauvegardé : il les aplanit et les refait à la Pelle) ; le reste ne va ni dans
// la sauvegarde ni sur le réseau ; les fichiers viennent de packs/ (GLB).
var PKS = {
  on: false, // l'essai est allumé (et tout est posé : forêt, Marchand, sol)
  part: false, // en train de s'allumer ou de s'éteindre
  url: window.__packsURL || 'packs/',
  zone: [220, 15, 85], // la forêt : centre (x, z) et rayon (à l'est du Hall des éléments)
  chemin: [
    [150, 15],
    [178, 10],
    [205, 20],
    [232, 12],
    [258, 26],
    [282, 34]
  ],
  pts: [], // le chemin lissé (un point par mètre)
  foret: null, // le groupe de la forêt et ses tuiles
  tuiles: [],
  obs: [], // troncs et rochers : cercles d'obstacle [x, z, r]
  anciens: [], // (nature partout) les arbres, rochers et plantes du paysage d'avant que la nature des packs remplace : [x, z, genre, variante], rempli par payScatter
  sig: '', // ce que la nature a suivi (paysage d'avant, bâtiments, taille de l'île) : elle est refaite quand ça change
  refaire: 0,
  herbe: null, // les touffes autour du joueur
  masque: null, // la grille (2 m) des places libres de la zone (ni chemin, ni route, ni rivière, ni bâtiment)
  sol0: null, // la texture du terrain d'avant
  sol: null,
  kit: {}, // le Marchand en kit, par niveau : Promise<{ meshes, bb, porte, tri }>
  err: '',
  info: {} // ce que l'essai a posé (pour les tests et la fiche)
};
// les hauteurs visées des modèles de la nature (m, avant ×1,6 pour les arbres, ×1,2 pour le reste ; master créa)
const PKS_H = {
    NormalTree_1: 13,
    NormalTree_2: 12,
    NormalTree_3: 11,
    NormalTree_4: 11,
    BirchTree_1: 12,
    BirchTree_2: 14,
    BirchTree_3: 12,
    PineTree_1: 12,
    PineTree_2: 16,
    PineTree_3: 7,
    Rock_1: 2.2,
    Rock_2: 2.6,
    Rock_3: 3,
    Rock_4: 4.5,
    Rock_5: 3.5,
    Bush: 1.4,
    Bush_Flowers: 1.5,
    Bush_Large: 1.6,
    Bush_Small: 1.1,
    Flower_1_Clump: 0.8,
    Flower_2_Clump: 0.6,
    Flower_3_Clump: 0.6,
    Flower_4_Clump: 0.6,
    Plant_Flowers: 1.4,
    Plant_1: 1.3,
    Grass_Large: 0.75,
    Grass_Small: 0.5
  },
  PKS_ARBRES = [
    ['PineTree_1', 2],
    ['PineTree_2', 3],
    ['PineTree_3', 1],
    ['BirchTree_1', 2],
    ['BirchTree_2', 2],
    ['BirchTree_3', 1],
    ['NormalTree_1', 2],
    ['NormalTree_2', 2],
    ['NormalTree_3', 1],
    ['NormalTree_4', 1]
  ],
  PKS_SOUS = [
    ['Bush', 3],
    ['Bush_Flowers', 3],
    ['Bush_Large', 2],
    ['Bush_Small', 2],
    ['Flower_1_Clump', 2],
    ['Flower_2_Clump', 2],
    ['Flower_3_Clump', 2],
    ['Flower_4_Clump', 2],
    ['Plant_Flowers', 2],
    ['Plant_1', 2]
  ],
  // (forêt allégée) trois niveaux de détail : « près » (le modèle entier, à moins de PKS_PRES m du joueur), « moyen » (une carte de feuilles sur 5, jusqu'aux
  // tuiles voisines : PKS_VOISIN m du centre de la tuile), « loin » (toute la tuile fondue en un seul maillage, une carte sur 10 et des troncs à 5 côtés) ;
  // le sous-bois se voit jusqu'à PKS_SOUS_R m ; une tuile = 40 m
  PKS_LOIN = { loin: 300, rocs: 170 },
  PKS_PRES = 18,
  PKS_MARGE = 0.3,
  PKS_VOISIN = 76,
  PKS_SOUS_R = 46,
  PKS_TUILE = 40,
  PKS_HERBE_R = 35, // rayon des touffes autour du joueur
  PKS_HERBE_C = 1.8, // pas de la grille fixe des touffes
  PKS_CLE = 'ile5-packs'; // '0' : l'essai éteint par le bouton DEV (dans le téléphone, jamais dans la sauvegarde)
const pksSst = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// l'essai doit-il être allumé ici ? Une île d'essai « au maximum » à soi, ou chez un pote venu sur une île d'essai ; jamais sur une vraie île
function packsVoulu() {
  if (window.__nopacks) return false;
  if (location.protocol === 'file:' && !window.__packsURL) return false; // une page ouverte du disque (les tests) ne peut pas lire packs/
  const E = window.ESSAI && window.ESSAI.essai();
  if (!E || !(E.sorte === 'pote' ? ILG && VISIT.on : E.sorte === 'mien' && E.depart === 'max')) return false; // (V26.2) chez un pote : comme chez le chef (sa grande île les a, son île neuve non)
  try {
    return localStorage.getItem(PKS_CLE) !== '0';
  } catch (_) {
    return true;
  }
}
// le point (x, z) est-il dans la zone de la forêt (avec une marge) ?
const pksDansEssai = (x, z, m) =>
  Math.hypot(x - PKS.zone[0], z - PKS.zone[1]) < PKS.zone[2] * (palA(2) ? 1 : 0.3) + (m || 0); // (V19.20) un bosquet au palier 1, la grande forêt au 2
function packsDans(x, z, m) {
  return pksDansEssai(x, z, m) || (typeof pgForetDans === 'function' && pgForetDans(x, z, m)); // (V21.8) et les forêts du plan G (lobby/planG.js)
}
const pksRnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// le chemin : polyligne lissée (Catmull-Rom), un point par mètre
function pksChemin() {
  const L = PKS.chemin,
    pts = [];
  for (let i = 0; i < L.length - 1; i++) {
    const p0 = L[Math.max(0, i - 1)],
      p1 = L[i],
      p2 = L[i + 1],
      p3 = L[Math.min(L.length - 1, i + 2)],
      n = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]));
    for (let k = 0; k < n; k++) {
      const t = k / n,
        t2 = t * t,
        t3 = t2 * t,
        f = (a, b, c, d) =>
          0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  pts.push(L[L.length - 1].slice());
  PKS.pts = pts;
}
function pksCheminD(x, z) {
  let m = 1e9;
  for (let i = 0; i < PKS.pts.length; i += 2) {
    const p = PKS.pts[i],
      d = Math.hypot(p[0] - x, p[1] - z);
    if (d < m) m = d;
  }
  return m;
}
function pksRivD(x, z) {
  let m = 1e9;
  for (const R of PAY.riv)
    for (const p of R.pts) {
      const d = Math.hypot(p[0] - x, p[1] - z) - p[2];
      if (d < m) m = d;
    }
  return m;
}
// ---- (relief de base) le relief de base d'une évolution de l'île : des collines vertes jusqu'à 30 m hors du village (plat jusqu'à coeurR(évolution)),
// des prés entre elles, des vallées le long des rivières (celles d'aujourd'hui et celles que la montagne donnera) ; il s'efface près des routes, des parcelles,
// de la Citadelle, des bâtiments, de la montagne, du chemin de terre et du bord de l'île. Le même dessin pour toutes les évolutions : l'île qui grandit
// garde ses collines et en gagne dans son nouvel anneau. Rendu : Float32Array(NV), à mettre dans TH (le relief du joueur : il l'aplanit et le refait à la Pelle).
function pksRivD2(x, z) {
  let m = pksRivD(x, z);
  for (const V of MASS.riv || []) {
    const t = Math.max(MASS.s0 || 3, (x - V[0]) * V[2] + (z - V[1]) * V[3]),
      d = Math.hypot(x - V[0] - V[2] * t, z - V[1] - V[3] * t) - 4.4;
    if (t < (V[4] || 1e9) + (MASS.s0 || 3) && d < m) m = d;
  }
  return m;
}
function pksCollines(evo, rayon) {
  const nh = new Float32Array(NV),
    e = Math.max(1, Math.min(6, evo || 1)),
    Re = rayon || ilR(e),
    C = coeurR(e);
  for (let q = 0; q < NV; q++) {
    const x = VPX[q],
      z = VPZ[q],
      r = Math.hypot(x, z);
    if (r < C - 45 || r > Re - 3 || TLOCK[q] || TFIX[q]) continue;
    // elles commencent un peu dans le cœur (45 m avant son bord, loin des routes, des parcelles et des bâtiments), pleines à son bord
    let k = pksSst(C - 45, C + 5, r) * pksSst(Re - 3, Re - 30, r) * pksSst(6, 0, MH[q]);
    if (k <= 0) continue;
    k *= pksSst(7, 38, pksRivD2(x, z));
    if (k <= 0 || citProche(x, z, 30)) continue;
    if (payNearRoad(x, z, 6)) continue;
    if (payNearRoad(x, z, 16)) k *= 0.35;
    else if (payNearRoad(x, z, 26)) k *= 0.7;
    let pb = 1e9; // un bâtiment proche : la colline descend vers lui
    for (const B of save.vil) pb = Math.min(pb, Math.hypot(B.x - x, B.z - z) - rOf(B));
    k *= pksSst(2, 24, pb);
    if (k <= 0) continue;
    const n =
        Math.sin(x * 0.026 + 1.3) * Math.cos(z * 0.022 - 0.7) * 0.5 +
        Math.sin(x * 0.009 - z * 0.013 + 2) * 0.35 +
        Math.sin(x * 0.061 + z * 0.047) * 0.15,
      kp = packsDans(x, z, 8) ? pksSst(4, 30, pksCheminD(x, z)) : 1,
      // des prés bas (≈ 1 m, un peu vallonnés) et de vraies collines là où le dessin monte
      h =
        k * (1 + Math.sin(x * 0.05 - 0.4) * Math.cos(z * 0.043 + 1.1) * 0.9) +
        Math.min(1, k * 1.9) *
          pksSst(-0.3, 0.7, n) *
          (20 + 9 * (0.5 + 0.5 * Math.sin(x * 0.083 + 1) * Math.cos(z * 0.071 - 2))); // des sommets ronds de 20 à 29 m, pas de plateau
    nh[q] = Math.min(TMAXP, (h * kp + Math.min(h, 3) * (1 - kp)) * (palA(3) ? 1 : 0.22)); // (V19.20) des prés doux avant le palier 3
  }
  return nh;
}
// le relief de base posé dans le relief du joueur. « base » : TH = le relief de base de l'évolution ; « plat » : TH = 0 ; « grandir » : l'île a évolué,
// TH gagne ce que la nouvelle évolution ajoute (ce que le joueur a sculpté reste). Seulement le chef, chez lui.
function pksReliefMien() {
  const E = window.ESSAI && window.ESSAI.essai();
  return !!(PKS.on && !VISIT.on && E && E.sorte === 'mien');
}
function packsRelief(quoi) {
  if (!pksReliefMien()) return false;
  if ((quoi === 'pose' || quoi === 'grandir') && solPlat()) {
    // (V25.6) l'île mise à plat le reste au chargement et quand elle grandit : pas de collines posées toutes seules
    save.relief = Math.max(1, Math.min(6, save.evo || 1));
    save.reliefR = RI;
    terrDraw();
    return false;
  }
  const evo = Math.max(1, Math.min(6, save.evo || 1)),
    base = quoi === 'plat' ? null : pksCollines(evo),
    vieux = quoi === 'grandir' && save.relief ? pksCollines(save.relief, save.reliefR || ILR2[save.relief - 1]) : null;
  for (let q = 0; q < NV; q++) {
    if (TLOCK[q] || TFIX[q]) continue;
    TH[q] =
      quoi === 'plat'
        ? 0
        : quoi === 'base'
          ? base[q]
          : Math.max(tMinQ(q), Math.min(Math.max(TMAXP, tMaxQ(q)), TH[q] + base[q] - (vieux ? vieux[q] : 0))); // première pose, île qui grandit : ce qui est sculpté reste
  }
  if (VILOK) terraPlan(); // (V22.0) le sol des bâtiments, des chemins et des terrasses refait sur le nouveau relief (sinon l'ancien aplanissement se décale)
  save.relief = evo; // l'évolution dont le relief de base a été posé (0 ou absent : jamais), et le rayon de l'île ce jour-là
  save.reliefR = RI;
  terrDraw();
  terrSave();
  vilGround();
  persist();
  if (quoi === 'plat') toast('Terrain remis à plat');
  else if (quoi === 'base') toast('Relief de base : collines et vallées reposées');
  PKS.sig = ''; // la nature suit le nouveau relief
  PKS.refaire = 0.8;
  return true;
}
// les deux boutons de la Pelle (lobby/outils.js : lobBar, lobSousChoix) : un premier appui arme (« Sûr ? »), le second agit
function packsPelleMenu() {
  if (!PKS || !pksReliefMien()) return [];
  return [
    { id: '!plat', nom: LB.arm === 'plat' ? 'Sûr ? Tout à plat' : 'Tout à plat', actif: LB.arm === 'plat' },
    { id: '!base', nom: LB.arm === 'base' ? 'Sûr ? Relief de base' : 'Relief de base', actif: LB.arm === 'base' }
  ];
}
// (nature partout) la grille (2 m) des places libres de toute l'île : 1 = les touffes peuvent y pousser (ni chemin, ni route, ni rivière, ni bâtiment, ni Citadelle,
// ni eau, ni pente raide)
// (fluidité, 22/12) 200 000 points à regarder : par tranches de `ms` millisecondes, une par image, l'ancienne nature restant à l'écran ; rend vrai quand la grille est
// prête (PKS.mq). Si l'île change entre-temps (pksSig), on recommence. Le relief d'abord (rapide), les chemins et les bâtiments ensuite.
function pksMasqueTranche(ms) {
  const sig = pksSig(),
    fin = performance.now() + ms;
  let Q = PKS.mq;
  if (!Q || Q.sig !== sig) {
    const n = Math.ceil(RI) + 1;
    Q = PKS.mq = { sig, j: 0, R: RI, n, M: new Uint8Array(n * n) };
  }
  const { n, M, R } = Q;
  while (Q.j < n) {
    const j = Q.j++,
      z = -R + j * 2;
    for (let i = 0; i < n; i++) {
      const x = -R + i * 2,
        h = hAt(x, z);
      if (h < -0.2 || Math.max(Math.abs(hAt(x + 2, z) - h), Math.abs(hAt(x, z + 2) - h)) > 2.2) continue;
      if (pksLibre(x, z, 0.3, true)) M[i + j * n] = 1;
    }
    if (performance.now() > fin) break;
  }
  return Q.j >= n;
}
function pksMasque() {
  while (!pksMasqueTranche(1e9));
  const Q = PKS.mq;
  PKS.mq = null;
  PKS.masque = { M: Q.M, n: Q.n, x0: -Q.R, z0: -Q.R };
}
function pksMasqueOk(x, z) {
  const K = PKS.masque,
    i = Math.round((x - K.x0) / 2),
    j = Math.round((z - K.z0) / 2);
  return i >= 0 && j >= 0 && i < K.n && j < K.n && K.M[i + j * K.n] === 1;
}
// libre pour semer ? Dans la zone de la forêt seulement, ou sur toute l'île (partout)
function pksLibre(x, z, pad, partout) {
  if (!partout && !packsDans(x, z, -2)) return false;
  if (Math.hypot(x, z) > RI - 5) return false;
  if (palNeige(x, z)) return false; // (V19.20) rien ne pousse sur la neige (lobby/paliers.js)
  if (typeof ipLibre === 'function' && !ipLibre(x, z, pad)) return false; // (V25.3) ni sur le site de la cascade, ni dans sa rivière (lobby/ile-pres.js)
  if (citProche(x, z, pad + 4)) return false;
  if (payNearRoad(x, z, pad)) return false;
  if (payNearRiv(x, z, pad + 1)) return false;
  if (packsDans(x, z, 6) && pksCheminD(x, z) < pad + 2.2) return false;
  for (const B of save.vil) if (Math.hypot(B.x - x, B.z - z) < rOf(B) + pad) return false;
  // (nouveau rendu, bloc D) ni arbre ni buisson dans un biome posé (lobby/rendu-biomes.js)
  if (typeof bioVus === 'function' && bioVus())
    for (const B of BIO.L) if (Math.hypot(B.x - x, B.z - z) < B.R + pad) return false;
  return true;
}
// ---- le sol : une texture d'herbe (multipliée par les couleurs du terrain), recette du master créa
function pksSolTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d'),
    rnd = pksRnd(7);
  x.fillStyle = '#dfe9cf';
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    x.strokeStyle = ['#c3d6a4', '#eef5dc', '#b5cc92', '#e3edc8', '#a9c286', '#f2f0c8'][i % 6];
    x.lineWidth = 1 + rnd() * 1.5;
    const px = rnd() * 512,
      py = rnd() * 512,
      a = -1.57 + (rnd() - 0.5) * 0.9,
      l = 4 + rnd() * 9;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.8, 1.8); // les UV du terrain sont la position / 9 : une répétition tous les 5 m
  t.anisotropy = 4;
  return t;
}
// ---- le chemin de terre : un ruban qui suit le sol, bords déchirés (découpés par alphaTest)
function pksRuban() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const x = c.getContext('2d'),
    im = x.createImageData(128, 512),
    rnd = pksRnd(19);
  for (let j = 0; j < 512; j++)
    for (let i = 0; i < 128; i++) {
      const u = Math.abs(i - 64) / 64,
        nz = (Math.sin(j * 0.21 + i * 0.05) + Math.sin(j * 0.057 + 1.7) + rnd() * 0.8) * 0.12,
        k = (j * 128 + i) * 4,
        d = rnd(),
        base = d < 0.12 ? [122, 96, 64] : d < 0.25 ? [176, 146, 104] : [150, 121, 84];
      im.data[k] = base[0];
      im.data[k + 1] = base[1];
      im.data[k + 2] = base[2];
      im.data[k + 3] = u + nz < 0.78 ? 255 : 0;
    }
  x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, alphaTest: 0.5 }),
    P = PKS.pts,
    pos = [],
    nrm = [],
    uv = [],
    idx = [],
    wd = 3.6;
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(P.length - 1, i + 1)];
    let dx = b[0] - a[0],
      dz = b[1] - a[1];
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    for (const sg of [-1, 1]) {
      const px = P[i][0] - (dz * sg * wd) / 2,
        pz = P[i][1] + (dx * sg * wd) / 2;
      pos.push(px, hAt(px, pz) + 0.12, pz);
      nrm.push(0, 1, 0);
      uv.push(sg < 0 ? 0 : 1, i / 6);
    }
    if (i < P.length - 1) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  geo.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1));
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  return m;
}
// ---- la version allégée d'un modèle, faite au chargement, rien à télécharger de plus : une carte de feuilles sur `pas`, agrandie ×k autour de son centre
// (la silhouette reste), et seulement les `nbr` plus grosses branches (le reste est caché par les feuilles)
function pksLoin(G, pas, k, nbr) {
  const out = new THREE.Group();
  let tri = 0;
  for (const m of G.children) {
    const g = m.geometry,
      P = g.getAttribute('position').array,
      N = g.getAttribute('normal').array,
      U = g.getAttribute('uv').array,
      I = g.index.array,
      np = [],
      nn = [],
      nu = [],
      ni = [],
      copie = (ids, k, c) => {
        const base = np.length / 3,
          map = new Map();
        for (const v of ids) {
          if (!map.has(v)) {
            map.set(v, base + map.size);
            for (let a = 0; a < 3; a++) {
              np.push(c ? c[a] + (P[v * 3 + a] - c[a]) * k : P[v * 3 + a]);
              nn.push(N[v * 3 + a]);
            }
            nu.push(U[v * 2], U[v * 2 + 1]);
          }
          ni.push(map.get(v));
        }
      };
    if (/Leaves|Flowers/.test(m.material.name) && P.length / 3 === (I.length / 3) * 2) {
      // les cartes : deux triangles qui se suivent (un quadrilatère du FBX)
      for (let t = 0, c = 0; t + 6 <= I.length; t += 6, c++) {
        if (c % pas) continue;
        const ids = Array.from(I.subarray(t, t + 6)),
          ctr = [0, 0, 0];
        for (const v of ids) for (let a = 0; a < 3; a++) ctr[a] += P[v * 3 + a] / 6;
        copie(ids, k, ctr);
      }
    } else if (!/Bark/.test(m.material.name)) copie(Array.from(I), 1, null);
    else if (nbr > 0) {
      // les branches : composantes connexes, on garde les plus grandes (taille de leur boîte)
      const par = new Int32Array(P.length / 3).map((_, i) => i),
        f = x => {
          while (par[x] !== x) x = par[x] = par[par[x]];
          return x;
        };
      for (let t = 0; t < I.length; t += 3) {
        const a = f(I[t]);
        par[f(I[t + 1])] = a;
        par[f(I[t + 2])] = a;
      }
      const bb = new Map();
      for (let v = 0; v < P.length / 3; v++) {
        const r = f(v);
        if (!bb.has(r)) bb.set(r, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
        const b = bb.get(r);
        for (let a = 0; a < 3; a++) {
          b[a] = Math.min(b[a], P[v * 3 + a]);
          b[a + 3] = Math.max(b[a + 3], P[v * 3 + a]);
        }
      }
      const tailles = [...bb.entries()]
          .map(([r, b]) => [r, Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2])])
          .sort((a, b) => b[1] - a[1]),
        garde = new Set(tailles.slice(0, nbr).map(q => q[0]));
      const ids = [];
      for (let t = 0; t < I.length; t += 3) if (garde.has(f(I[t]))) ids.push(I[t], I[t + 1], I[t + 2]);
      copie(ids, 1, null);
    }
    if (!ni.length) continue;
    out.add(new THREE.Mesh(pksGeo(np, nn, nu, ni), m.material));
    tri += ni.length / 3;
  }
  return { G: out, tri };
}
function pksGeo(np, nn, nu, ni) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(np), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nn), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nu), 2));
  geo.setIndex(new THREE.BufferAttribute(np.length / 3 > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), 1));
  return geo;
}
// ---- (forêt allégée) l'image commune des arbres vus de loin : les trois feuillages (cases de 512), les trois écorces (256) et le vert des sapins,
// dans une seule texture de 1024 : une tuile lointaine = un seul appel de dessin. Les pixels transparents prennent la couleur moyenne des feuilles
// (pas de liseré sombre quand l'image rétrécit).
const PKS_ESP = { Normal: [0, 0], Birch: [1, 0], Pine: [0, 1] },
  PKS_ECO = { Normal: [0, 0], Birch: [1, 0], Pine: [0, 1] };
function pksAtlas(lib) {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d'),
    img = n => {
      for (const k in lib) for (const m of lib[k].G.children) if (m.material.name === n) return m.material.map.image;
    };
  for (const e in PKS_ESP) {
    x.drawImage(img(e + 'Tree_Leaves'), PKS_ESP[e][0] * 512, PKS_ESP[e][1] * 512, 512, 512);
    x.drawImage(img(e + 'Tree_Bark'), 512 + PKS_ECO[e][0] * 256, 512 + PKS_ECO[e][1] * 256, 256, 256);
  }
  const D = new Uint8Array(x.getImageData(0, 0, 1024, 1024).data.buffer),
    moy = {};
  for (const e in PKS_ESP) {
    const x0 = PKS_ESP[e][0] * 512,
      y0 = PKS_ESP[e][1] * 512,
      s = [0, 0, 0, 0];
    for (let j = 0; j < 512; j++)
      for (let i = 0; i < 512; i++) {
        const q = ((y0 + j) * 1024 + x0 + i) * 4;
        if (D[q + 3] > 200) {
          s[0] += D[q];
          s[1] += D[q + 1];
          s[2] += D[q + 2];
          s[3]++;
        }
      }
    const m = (moy[e] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]);
    for (let j = 0; j < 512; j++)
      for (let i = 0; i < 512; i++) {
        const q = ((y0 + j) * 1024 + x0 + i) * 4;
        if (D[q + 3] < 8) {
          D[q] = m[0];
          D[q + 1] = m[1];
          D[q + 2] = m[2];
        }
      }
  }
  // le vert des sapins (case 768, 768), un peu moucheté
  const rnd = pksRnd(5);
  for (let j = 768; j < 1024; j++)
    for (let i = 768; i < 1024; i++) {
      const q = (j * 1024 + i) * 4,
        v = 0.68 + rnd() * 0.16; // plus sombre que la moyenne : de loin, un sapin est à l'ombre de ses branches
      D[q] = moy.Pine[0] * v;
      D[q + 1] = moy.Pine[1] * v;
      D[q + 2] = moy.Pine[2] * v;
      D[q + 3] = 255;
    }
  const t = new THREE.DataTexture(D, 1024, 1024, THREE.RGBAFormat || 1023);
  t.flipY = false;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter || 1008;
  t.magFilter = THREE.LinearFilter || 1006;
  t.needsUpdate = true;
  const M = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, alphaTest: 0.35 });
  M.name = 'pks_loin';
  return M;
}
// l'arbre vu de loin, dans le repère du modèle, sur l'image commune : feuillus = une carte de feuilles sur 10, agrandie ; sapins = trois cônes à 6 côtés ;
// le tronc = un prisme à 5 côtés qui suit le vrai tronc jusqu'à mi-hauteur
function pksLointain(k, G) {
  const e = k.replace(/Tree.*/, ''),
    np = [],
    nn = [],
    nu = [],
    ni = [],
    F = G.children.find(m => /Leaves/.test(m.material.name)),
    B = G.children.find(m => /Bark/.test(m.material.name)),
    sommet = (x, y, z, a, b, c, u, v) => {
      np.push(x, y, z);
      nn.push(a, b, c);
      nu.push(u, v);
      return np.length / 3 - 1;
    };
  if (B) {
    const P = B.geometry.getAttribute('position').array;
    let y0 = 1e9,
      y1 = -1e9;
    for (let i = 1; i < P.length; i += 3) {
      y0 = Math.min(y0, P[i]);
      y1 = Math.max(y1, P[i]);
    }
    const bande = (a, b) => {
      const s = [0, 0, 0, 0];
      for (let i = 0; i < P.length; i += 3) {
        const t = (P[i + 1] - y0) / (y1 - y0);
        if (t >= a && t <= b) {
          s[0] += P[i];
          s[1] += P[i + 1];
          s[2] += P[i + 2];
          s[3]++;
        }
      }
      if (!s[3]) return null;
      const c = [s[0] / s[3], s[1] / s[3], s[2] / s[3]];
      let r = 0;
      for (let i = 0; i < P.length; i += 3) {
        const t = (P[i + 1] - y0) / (y1 - y0);
        if (t >= a && t <= b) r += Math.hypot(P[i] - c[0], P[i + 2] - c[2]) / s[3];
      }
      return [c[0], c[1], c[2], r];
    };
    const bas = bande(0, 0.06) || [0, y0, 0, 0.3],
      haut = bande(0.42, 0.52) || [bas[0], (y0 + y1) / 2, bas[2], bas[3] * 0.5],
      u0 = 0.5 + PKS_ECO[e][0] * 0.125 + 0.01,
      v0 = 0.5 + PKS_ECO[e][1] * 0.125 + 0.01,
      rb = bas[3] * 1.05,
      rh = Math.min(bas[3] * 0.6, Math.max(bas[3] * 0.3, haut[3]));
    const base = np.length / 3;
    for (let i = 0; i <= 5; i++) {
      const a = (i / 5) * 6.2832,
        ca = Math.cos(a),
        sa = Math.sin(a);
      sommet(bas[0] + ca * rb, y0, bas[2] + sa * rb, ca, 0, sa, u0 + (i / 5) * 0.1, v0);
      sommet(haut[0] + ca * rh, haut[1], haut[2] + sa * rh, ca, 0, sa, u0 + (i / 5) * 0.1, v0 + 0.1);
    }
    for (let i = 0; i < 5; i++) {
      const q = base + i * 2;
      ni.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
    }
  }
  if (F) {
    const P = F.geometry.getAttribute('position').array,
      N = F.geometry.getAttribute('normal').array,
      U = F.geometry.getAttribute('uv').array,
      I = F.geometry.index.array,
      cu = PKS_ESP[e][0] * 0.5,
      cv = PKS_ESP[e][1] * 0.5;
    if (P.length / 3 === (I.length / 3) * 2) {
      for (let t = 0, c = 0; t + 6 <= I.length; t += 6, c++) {
        if (c % 10 !== 3) continue;
        const ctr = [0, 0, 0],
          map = new Map();
        for (let q = 0; q < 6; q++) for (let a = 0; a < 3; a++) ctr[a] += P[I[t + q] * 3 + a] / 6;
        for (let q = 0; q < 6; q++) {
          const v = I[t + q];
          if (!map.has(v))
            map.set(
              v,
              sommet(
                ctr[0] + (P[v * 3] - ctr[0]) * 2.9,
                ctr[1] + (P[v * 3 + 1] - ctr[1]) * 2.9,
                ctr[2] + (P[v * 3 + 2] - ctr[2]) * 2.9,
                N[v * 3],
                N[v * 3 + 1],
                N[v * 3 + 2],
                cu + Math.min(0.998, Math.max(0.002, U[v * 2])) * 0.5,
                cv + Math.min(0.998, Math.max(0.002, U[v * 2 + 1])) * 0.5
              )
            );
          ni.push(map.get(v));
        }
      }
    } else {
      // un sapin : trois cônes empilés, à la taille du feuillage
      let y0 = 1e9,
        y1 = -1e9,
        cx = 0,
        cz = 0,
        r = 0;
      const n = P.length / 3;
      for (let i = 0; i < P.length; i += 3) {
        y0 = Math.min(y0, P[i + 1]);
        y1 = Math.max(y1, P[i + 1]);
        cx += P[i] / n;
        cz += P[i + 2] / n;
      }
      for (let i = 0; i < P.length; i += 3)
        if (P[i + 1] < y0 + (y1 - y0) * 0.25) r = Math.max(r, Math.hypot(P[i] - cx, P[i + 2] - cz));
      const h = y1 - y0;
      for (let c = 0; c < 3; c++) {
        const yb = y0 + c * h * 0.27,
          ya = c === 2 ? y1 : yb + h * 0.5,
          rc = r * (0.92 - c * 0.24),
          base = np.length / 3,
          pente = rc / (ya - yb);
        for (let i = 0; i <= 6; i++) {
          const a = (i / 6) * 6.2832 + c,
            ca = Math.cos(a),
            sa = Math.sin(a),
            l = Math.hypot(1, pente);
          sommet(cx + ca * rc, yb, cz + sa * rc, ca / l, pente / l, sa / l, 0.9 + (i % 2) * 0.05, 0.9 + c * 0.03);
          sommet(cx, ya, cz, ca / l, pente / l, sa / l, 0.93, 0.95);
        }
        for (let i = 0; i < 6; i++) {
          const q = base + i * 2;
          ni.push(q, q + 1, q + 2);
        }
      }
    }
  }
  return { P: np, N: nn, U: nu, I: ni };
}
// ---- les modèles de la nature : chargés une fois (GLB, cache commun), mis à la hauteur visée
async function pksBiblio() {
  const lib = {};
  await Promise.all(
    Object.keys(PKS_H).map(async k => {
      const r = await GLB.charger(PKS.url + 'nat/' + k + '.glb'),
        arbre = /Tree/.test(k);
      lib[k] = {
        G: r.G,
        s: (PKS_H[k] * (arbre ? 1.6 : 1.2)) / Math.max(0.01, r.bb[4] - r.bb[1]),
        tri: r.tri,
        bb: r.bb
      };
      // (forêt allégée) la version « moyenne » : feuillus = 1 carte sur 5 et les 3 plus grosses branches ; buissons et fleurs lourds = 1 carte sur 2
      if (/Normal|Birch/.test(k)) lib[k].moyen = pksLoin(r.G, 5, 2.05, 3);
      else if (/Pine/.test(k))
        lib[k].moyen = pksLoin(r.G, 1, 1, 1); // un sapin : le tronc sans ses petites branches
      else if (!arbre && !/Rock|Grass/.test(k) && r.tri >= 500) {
        const m = pksLoin(r.G, 2, 1.4, 0);
        if (m.tri < r.tri * 0.8) lib[k].moyen = m;
      }
      if (arbre) lib[k].lointain = pksLointain(k, r.G);
    })
  );
  return lib;
}
// ---- la forêt (recette kitNature du master créa, dans la zone seulement) : bosquets serrés (≈ 16 arbres, 26 buissons et fleurs, 4 rochers, des touffes),
// arbres isolés dans les prés ; un maillage instancié par modèle, par matière et par tuile de 40 m
function pksSemer(lib) {
  let rnd = pksRnd(7);
  const pick = L => {
      let s = 0;
      for (const [, w] of L) s += w;
      let r = rnd() * s;
      for (const [k, w] of L) {
        r -= w;
        if (r <= 0) return k;
      }
      return L[0][0];
    },
    pose = [], // [modèle, x, y, z, angle, échelle]
    obs = [];
  // (nouveau rendu, bloc D) rien dans un biome posé (lobby/rendu-biomes.js) ; le hasard est tiré quand même : le reste de la nature ne bouge pas
  const bio = typeof bioVus === 'function' && bioVus() ? BIO.L : [];
  const add = (k, x, z, sc) => {
    const a = rnd() * 6.2832;
    if (bio.some(B => Math.hypot(B.x - x, B.z - z) < B.R + 0.5)) return;
    if (typeof l3Arbre === 'function' && !l3Arbre(x, z, 0.5)) return; // (le livre, lot 3) ni dans la clairière d'un chantier « Bientôt » (lobby/bientot.js) ; le hasard est tiré quand même
    pose.push([k, x, hAt(x, z) - 0.08, z, a, lib[k].s * sc]);
    if (/Tree/.test(k)) obs.push([x, z, 0.55 * sc]);
    else if (/Rock/.test(k))
      obs.push([x, z, Math.max(0.6, ((lib[k].bb[3] - lib[k].bb[0]) / 2) * lib[k].s * sc * 0.75)]);
  };
  let nArbres = 0;
  const centres = [
    [245, -5],
    [225, 45],
    [262, 60]
  ];
  for (const R of ILG ? [205, 245, 280, 320, 365, 410] : [205, 245, 280])
    for (let a = 0; a < 360; a += 13) {
      const t = ((a + R) * Math.PI) / 180;
      centres.push([Math.sin(t) * R, Math.cos(t) * R]);
    }
  let nB = 0;
  const bosquet = (cx, cz, f) => {
    nB++;
    const R = 15 + rnd() * 8,
      pts = [];
    for (let i = 0; i < 40 && pts.length < 16; i++) {
      const a = rnd() * 6.28,
        d = Math.sqrt(rnd()) * R,
        x = cx + Math.cos(a) * d,
        z = cz + Math.sin(a) * d;
      if (!pksLibre(x, z, 2.5) || pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 4.2) || (f && !f(x, z))) continue;
      pts.push([x, z]);
      add(pick(PKS_ARBRES), x, z, 0.8 + rnd() * 0.45);
      nArbres++;
    }
    for (let i = 0; i < 26; i++) {
      const a = rnd() * 6.28,
        d = Math.sqrt(rnd()) * (R + 5),
        x = cx + Math.cos(a) * d,
        z = cz + Math.sin(a) * d;
      if (pksLibre(x, z, 1)) add(pick(PKS_SOUS), x, z, 0.8 + rnd() * 0.5);
    }
    for (let i = 0; i < 4; i++) {
      const a = rnd() * 6.28,
        d = rnd() * R,
        x = cx + Math.cos(a) * d,
        z = cz + Math.sin(a) * d;
      if (pksLibre(x, z, 2)) add('Rock_' + (1 + Math.floor(rnd() * 5)), x, z, 0.7 + rnd() * 0.8);
    }
  };
  for (const [cx, cz] of centres) if (pksDansEssai(cx, cz) && pksLibre(cx, cz, 4)) bosquet(cx, cz);
  const isole = (x, z) => {
    add(pick(PKS_ARBRES), x, z, 0.8 + rnd() * 0.4);
    nArbres++;
    for (let k = 0; k < 3; k++) {
      const b = rnd() * 6.28,
        x2 = x + Math.cos(b) * 3.5,
        z2 = z + Math.sin(b) * 3.5;
      if (pksLibre(x2, z2, 1)) add(pick(PKS_SOUS), x2, z2, 0.8 + rnd() * 0.4);
    }
  };
  // arbres isolés dans les prés (dans la zone)
  for (let i = 0; i < (ILG ? 1500 : 700) && nArbres < 2000; i++) {
    const a = rnd() * 6.28,
      r = 135 + rnd() * (ILG ? 300 : 160),
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (!pksDansEssai(x, z) || !pksLibre(x, z, 3)) continue;
    isole(x, z);
  }
  // (nature partout) hors de la forêt : chaque arbre, rocher et plante du paysage d'avant (PKS.anciens, déjà à une place permise) devient un modèle des packs
  let nIle = 0;
  for (const [x, z, kn, v] of PKS.anciens) {
    if (palNeige(x, z)) continue; // (V19.20) rien sur la neige
    if (kn === 'arbre' && palN() === 1 && rnd() < 0.75) continue; // (V19.20) le palier 1 : une prairie, quelques bosquets
    nIle++;
    if (kn === 'arbre') {
      add(pick(PKS_ARBRES), x, z, 0.8 + rnd() * 0.4);
      nArbres++;
      for (let k = 0; k < 2; k++) {
        const b = rnd() * 6.28,
          x2 = x + Math.cos(b) * 3.5,
          z2 = z + Math.sin(b) * 3.5;
        if (pksLibre(x2, z2, 1, true)) add(pick(PKS_SOUS), x2, z2, 0.8 + rnd() * 0.4);
      }
    } else if (kn === 'roc')
      add('Rock_' + (v ? 3 + Math.floor(rnd() * 3) : 1 + Math.floor(rnd() * 2)), x, z, 0.8 + rnd() * 0.6);
    else add(pick(PKS_SOUS), x, z, 0.8 + rnd() * 0.5);
  }
  // (V21.8) les forêts du plan G (lobby/planG.js) : leurs bosquets et des arbres isolés, après tout le reste et avec leur propre suite de hasard
  // (la forêt de l'essai et la nature d'avant ne bougent pas d'un arbre)
  if (typeof pgForetCentres === 'function' && planGOn()) {
    rnd = pksRnd(11);
    for (const [cx, cz] of pgForetCentres())
      if (packsDans(cx, cz) && pksLibre(cx, cz, 4)) bosquet(cx, cz, (x, z) => packsDans(x, z, 6)); // (les arbres restent hors des clairières et des coins, à 6 m près)
    for (let i = 0; i < 700; i++) {
      const a = rnd() * 6.28,
        r = 135 + rnd() * 300,
        x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      if (pksDansEssai(x, z) || !packsDans(x, z) || !pksLibre(x, z, 3)) continue;
      if (x > 260 && Math.abs(z - 40) < 90 && rnd() < 0.7) continue; // la forêt de l'est, qu'on voit à travers celle de l'essai : plus claire (les triangles)
      isole(x, z);
    }
    // (V21.9) les coins à découvrir (lobby/planG-coins.js) : le grand arbre, 2,8 fois le plus grand des feuillus ; la cascade, des rochers sur les deux rives
    // de la rivière avant sa chute, des buissons et des fleurs
    const A = PGK.ancre.arbre || pgCoin('arbre').slice(1); // (sur le haut du coin : pgCoinsPlan)
    add('NormalTree_1', A[0], A[1], 2.8);
    nArbres++;
    for (let k = 0; k < 7; k++) {
      const b = k * 0.9 + rnd() * 0.5,
        d = 6 + rnd() * 3;
      add(pick(PKS_SOUS), A[0] + Math.cos(b) * d, A[1] + Math.sin(b) * d, 1 + rnd() * 0.4);
    }
    const C = pgCoin('cascade');
    let R = null,
      kb = 0,
      db = 1e9;
    for (const Q of PAY.riv || [])
      Q.pts.forEach((p, k) => {
        const d = Math.hypot(p[0] - C[1], p[1] - C[2]);
        if (d < db) {
          db = d;
          R = Q.pts;
          kb = k;
        }
      });
    if (R && db < 25)
      for (let k = Math.max(1, kb - 12); k < Math.min(R.length - 1, kb + 8); k += 3) {
        const dx = R[k + 1][0] - R[k - 1][0],
          dz = R[k + 1][1] - R[k - 1][1],
          l = Math.hypot(dx, dz) || 1,
          nx = -dz / l,
          nz = dx / l,
          w = (R[k][2] || 2) + 1.2;
        if (Math.hypot(R[k][0], R[k][1]) > RI - 4) break;
        for (const sd of [-1, 1]) {
          const e = w + rnd() * 2.5,
            x = R[k][0] + nx * sd * e,
            z = R[k][1] + nz * sd * e;
          add('Rock_' + (3 + Math.floor(rnd() * 3)), x, z, 1.3 + rnd() * 1.1);
          if (rnd() < 0.7) add(pick(PKS_SOUS), x + nx * sd * 2.5, z + nz * sd * 2.5, 0.9 + rnd() * 0.4);
        }
      }
    // (V22.1) la vie du village (lobby/planG-vie.js) : les fleurs des avenues et de la fontaine, les massifs des pelouses
    rnd = pksRnd(13); // (sa propre suite de hasard : la forêt et les coins ne bougent pas)
    for (const [k, x, z, s] of pgVieSemis(rnd, (x, z, p) => pksLibre(x, z, p, true))) {
      add(k, x, z, s);
      if (/Tree/.test(k)) nArbres++;
    }
  }
  return { pose, obs, arbres: nArbres, bosquets: nB, ile: nIle };
}
// (forêt allégée) les tuiles (40 m) : la liste de leurs objets (matrice prête), et leur maillage « de loin » fondu (arbres : 1 appel ; rochers : 1 appel)
function pksForet(lib, S) {
  const grp = new THREE.Group(),
    D = new THREE.Object3D(),
    par = new Map(),
    compte = {};
  for (const p of S.pose) {
    const tx = Math.floor(p[1] / PKS_TUILE),
      tz = Math.floor(p[3] / PKS_TUILE),
      cle = tx + ',' + tz;
    if (!par.has(cle)) par.set(cle, { tx, tz, L: [] });
    par.get(cle).L.push(p);
    compte[p[0]] = (compte[p[0]] || 0) + 1;
  }
  const tuiles = [],
    atlas = pksAtlas(lib);
  let tri = 0,
    triLoin = 0;
  for (const T of par.values()) {
    const cx = (T.tx + 0.5) * PKS_TUILE,
      cz = (T.tz + 0.5) * PKS_TUILE,
      U = { x: cx, z: cz, y: hAt(cx, cz), objs: [], loin: null, rocs: null, pres: false, tl: 0, tr: 0 },
      A = { P: [], N: [], U: [], I: [] }, // les arbres de loin
      R = { P: [], N: [], U: [], I: [] }; // les rochers
    let matR = null;
    const fondre = (O, g, p) => {
      const c = Math.cos(p[4]),
        s = Math.sin(p[4]),
        sc = p[5],
        base = O.P.length / 3;
      for (let i = 0; i < g.P.length; i += 3) {
        const x = g.P[i],
          y = g.P[i + 1],
          z = g.P[i + 2];
        O.P.push(p[1] + (x * c + z * s) * sc, p[2] + y * sc, p[3] + (-x * s + z * c) * sc);
        O.N.push(g.N[i] * c + g.N[i + 2] * s, g.N[i + 1], -g.N[i] * s + g.N[i + 2] * c);
      }
      for (let i = 0; i < g.U.length; i++) O.U.push(g.U[i]);
      for (let i = 0; i < g.I.length; i++) O.I.push(base + g.I[i]);
    };
    for (const p of T.L) {
      const k = p[0];
      D.position.set(p[1], p[2], p[3]);
      D.rotation.set(0, p[4], 0);
      D.scale.set(p[5], p[5], p[5]);
      D.updateMatrix();
      const ob = { k, x: p[1], z: p[3], M: new Float32Array(D.matrix.elements), sous: !/Tree|Rock/.test(k) };
      if (p[5] > lib[k].s * 1.8) ob.geant = 1; // (V21.9) le grand arbre du plan G : tout son feuillage, même de loin
      U.objs.push(ob);
      tri += lib[k].tri;
      if (lib[k].lointain) {
        const a0 = A.P.length;
        fondre(A, lib[k].lointain, p);
        ob.va = ['loin', a0, A.P.length]; // (V21.2) sa place dans le dessin de loin (pksSuivreSol)
      } else if (/Rock/.test(k)) {
        const a0 = R.P.length;
        const m = lib[k].G.children[0],
          g = m.geometry;
        matR = m.material;
        fondre(
          R,
          {
            P: g.getAttribute('position').array,
            N: g.getAttribute('normal').array,
            U: g.getAttribute('uv').array,
            I: g.index.array
          },
          p
        );
        ob.va = ['rocs', a0, R.P.length];
      }
    }
    for (const [O, mat, nom] of [
      [A, atlas, 'loin'],
      [R, matR, 'rocs']
    ]) {
      if (!O.I.length) continue;
      const m = new THREE.Mesh(pksGeo(O.P, O.N, O.U, O.I), mat);
      m.frustumCulled = false; // la tuile est découpée par packsTick
      m.visible = false;
      grp.add(m);
      U[nom] = m;
      U[nom === 'loin' ? 'tl' : 'tr'] = O.I.length / 3;
      triLoin += O.I.length / 3;
    }
    tuiles.push(U);
  }
  // les réserves des objets proches : un maillage instancié par modèle, par matière et par niveau (près, moyen), pour toute l'île ; packsTick les remplit
  const res = {};
  for (const k in compte) {
    const cap = Math.min(compte[k], /Tree/.test(k) ? 320 : 420),
      faire = G =>
        G.children.map(m => {
          const im = new THREE.InstancedMesh(m.geometry, m.material, cap);
          im.count = 0;
          im.visible = false;
          im.frustumCulled = false;
          im.receiveShadow = true;
          grp.add(im);
          return im;
        });
    res[k] = {
      cap,
      pres: faire(lib[k].G),
      moyen: lib[k].moyen ? faire(lib[k].moyen.G) : null,
      tp: lib[k].tri,
      tm: lib[k].moyen ? lib[k].moyen.tri : lib[k].tri
    };
  }
  return { grp, tuiles, tri, triLoin, res };
}
// les réserves remplies avec les objets des tuiles voisines : le modèle entier à moins de PKS_PRES m, la version moyenne au-delà ; le sous-bois jusqu'à PKS_SOUS_R m ;
// seulement ce qui est devant la caméra (à l'horizontale, avec une marge de PKS_MARGE rad : packsTick les remplit de nouveau quand on a tourné de la moitié)
function pksRemplir(dem) {
  const R = PKS.res,
    n = {},
    tv = { pres: 0, moyen: 0, sous: 0 },
    fx = -Math.sin(LB.yaw),
    fz = -Math.cos(LB.yaw);
  PKS.rx = LB.x;
  PKS.rz = LB.z;
  PKS.ryaw = LB.yaw;
  for (const k in R) n[k] = [0, 0];
  // (nouveau rendu, fluidité) deux tours : d'abord les tuiles à moins de 68 m (tous leurs objets sont à moins de ≈ 100 m, la plupart à moins de 40), puis
  // les autres. R[k].nOmb = combien d'objets « moyens » viennent du premier tour : la carte d'ombres ne dessine que ceux-là (lobby/rendu.js)
  for (let tour = 0; tour < 2; tour++) {
    for (const U of PKS.tuiles) {
      if (!U.pres || Math.hypot(U.x - LB.x, U.z - LB.z) > 68 !== !!tour) continue;
      U.ombLoin = !!tour;
      for (const o of U.objs) {
        const d = Math.hypot(o.x - LB.x, o.z - LB.z),
          r = R[o.k];
        if (o.sous && d > PKS_SOUS_R) continue;
        if (d > 8 && ((o.x - LB.x) * fx + (o.z - LB.z) * fz) / d < Math.cos(Math.min(3.1, dem + PKS_MARGE + 6 / d)))
          continue; // hors de l'écran (un arbre est large de ≈ 6 m)
        const v = r.moyen && d > PKS_PRES && !o.geant ? 1 : 0,
          L = v ? r.moyen : r.pres,
          i = n[o.k][v];
        if (i >= r.cap) continue;
        for (const im of L) im.instanceMatrix.array.set(o.M, i * 16);
        n[o.k][v]++;
        tv[o.sous ? 'sous' : v || d > PKS_PRES ? 'moyen' : 'pres'] += v ? r.tm : r.tp;
      }
    }
    if (!tour) for (const k in R) R[k].nOmb = n[k][1];
  }
  for (const k in R)
    for (const [L, c] of [
      [R[k].pres, n[k][0]],
      [R[k].moyen, n[k][1]]
    ])
      if (L)
        for (const im of L) {
          im.count = c;
          im.visible = c > 0;
          if (im.instanceMatrix.updateRange) im.instanceMatrix.updateRange.count = c * 16; // three.js : seulement la partie utilisée
          if (c) im.instanceMatrix.needsUpdate = true;
        }
  PKS.tv = tv;
}
// (V21.2) la Pelle a changé le sol autour de (x, z), dans le rayon R : les arbres, rochers et buissons de la forêt suivent le sol (plus d'arbre en l'air
// au-dessus d'un trou, ni enterré sous une bosse) ; leur dessin de loin aussi
function pksSuivreSol(x, z, R) {
  if (!PKS || !PKS.on || !PKS.tuiles) return;
  let ch = false;
  for (const U of PKS.tuiles) {
    if (Math.abs(U.x - x) > R + PKS_TUILE || Math.abs(U.z - z) > R + PKS_TUILE) continue;
    for (const o of U.objs) {
      if (Math.hypot(o.x - x, o.z - z) > R + 1) continue;
      const y = hAt(o.x, o.z) - 0.08,
        dy = y - o.M[13];
      if (Math.abs(dy) < 0.02) continue;
      o.M[13] = y;
      ch = true;
      const m = o.va && U[o.va[0]];
      if (m) {
        const a = m.geometry.getAttribute('position');
        for (let i = o.va[1] + 1; i < o.va[2]; i += 3) a.array[i] += dy;
        a.needsUpdate = true;
      }
    }
  }
  if (ch) PKS.rx = 1e9; // les réserves des objets proches se remplissent à nouveau à la prochaine image (packsTick)
  if (PKS.herbe) pksHerbePoser();
}
// ---- les touffes d'herbe et de fleurs autour du joueur : une réserve fixe, reposée quand il a bougé de plus de 8 m (grille fixe : elles ne sautent pas)
function pksHerbeFaire(lib) {
  const sortes = ['Grass_Large', 'Grass_Small', 'Flower_2_Clump', 'Flower_3_Clump', 'Flower_4_Clump', 'Bush_Small'],
    n = Math.ceil((Math.PI * PKS_HERBE_R * PKS_HERBE_R) / (PKS_HERBE_C * PKS_HERBE_C)) + 40,
    H = { lots: {}, sx: 1e9, sz: 1e9, n: 0 },
    grp = new THREE.Group();
  for (const k of sortes) {
    H.lots[k] = [];
    for (const m of lib[k].G.children) {
      const im = new THREE.InstancedMesh(
        m.geometry,
        m.material,
        k === 'Bush_Small' ? 80 : k.startsWith('Flower') ? 160 : n
      );
      im.count = 0;
      im.frustumCulled = false;
      grp.add(im);
      H.lots[k].push(im);
    }
  }
  H.grp = grp;
  H.lib = lib;
  return H;
}
const pksHash = (i, j, s) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
function pksHerbePoser(dem) {
  const H = PKS.herbe,
    fx = -Math.sin(LB.yaw),
    fz = -Math.cos(LB.yaw),
    cosM = Math.cos(Math.min(3.1, (dem || 3.1) + PKS_MARGE)),
    D = new THREE.Object3D(),
    c = PKS_HERBE_C,
    R = PKS_HERBE_R,
    n = {};
  H.sx = LB.x;
  H.sz = LB.z;
  for (const k in H.lots) n[k] = 0;
  {
    const i0 = Math.floor((LB.x - R) / c),
      i1 = Math.ceil((LB.x + R) / c),
      j0 = Math.floor((LB.z - R) / c),
      j1 = Math.ceil((LB.z + R) / c);
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const x = (i + pksHash(i, j, 1)) * c,
          z = (j + pksHash(i, j, 2)) * c;
        const dj = Math.hypot(x - LB.x, z - LB.z);
        if (dj > R || !pksMasqueOk(x, z)) continue;
        if (typeof ipSolSurChemin === 'function' && ipSolSurChemin(x, z)) continue; // (V25.3) ni sur les chemins du plan G, au mètre près (lobby/ile-pres-sol.js)
        if (PEINT[Math.round((x + VH) / VC) + Math.round((z + VH) / VC) * VW]) continue; // (V19.18) pas d'herbe sur le sol peint (sable, terre, pavés)
        if (dj > 5 && ((x - LB.x) * fx + (z - LB.z) * fz) / dj < cosM) continue; // hors de l'écran
        const r = pksHash(i, j, 3),
          k =
            r < 0.55
              ? 'Grass_Large'
              : r < 0.88
                ? 'Grass_Small'
                : r < 0.97
                  ? 'Flower_' + (2 + Math.floor(pksHash(i, j, 4) * 3)) + '_Clump'
                  : 'Bush_Small',
          L = H.lots[k];
        if (n[k] >= L[0].instanceMatrix.count) continue;
        const s = H.lib[k].s * (0.7 + pksHash(i, j, 5) * 0.7);
        D.position.set(x, hAt(x, z) - 0.05, z);
        D.rotation.set(0, pksHash(i, j, 6) * 6.2832, 0);
        D.scale.set(s, s, s);
        D.updateMatrix();
        for (const im of L) im.setMatrixAt(n[k], D.matrix);
        n[k]++;
      }
  }
  let t = 0;
  for (const k in H.lots)
    for (const im of H.lots[k]) {
      im.count = n[k];
      im.visible = n[k] > 0;
      lotPart(im);
      t += n[k];
    }
  H.n = t / 1; // touffes posées (comptées par matière : une touffe de deux matières compte deux fois)
}
// ---- le Marchand en pièces du kit (recette build(L) du master créa) : N1 une aile, un étage ; N2 + un étage + balcon ; N3 + 2e aile + place pavée ;
// N4 3 étages + tour ; N5 cheminées, lierre, étals ; N6 tour de 6 étages. Les pièces d'une même matière sont fondues en un seul maillage (≈ 12 appels de dessin).
async function pksKitPiece(n) {
  return GLB.charger(PKS.url + 'kit/' + n + '.glb');
}
// (nouveau rendu, bloc C) recette(put, boites, pieces) : une autre recette que le Marchand (lobby/rendu-modeles.js : maisons d'habitants, mas, pilotis), à taille d'homme ;
// rend { meshes: [{ geo, M, vit }], bb, tri, portes } (vit : les vitres, à part, pour les allumer la nuit)
async function pksKitConstruire(L, recette) {
  const PI = Math.PI,
    pieces = [], // [géométrie, matière, x, y, z, ry, sx, sy, sz]
    portes = [],
    boites = []; // l'intérieur sombre (on ne voit pas le vide par les fenêtres) : [x, y, z, w, h, d]
  const put = async (n, x, y, z, ry, s) => {
    const { G } = await pksKitPiece(n);
    s = s || [1, 1, 1];
    for (const m of G.children) pieces.push([m.geometry, m.material, x, y, z, ry || 0, s[0], s[1], s[2]]);
    // les fenêtres vitrées et les portes dans les murs qui en ont
    const ex = /Window_Wide_Round/.test(n)
      ? [['Window_Wide_Round1', 0]]
      : /Window_Thin_Round/.test(n)
        ? [['Window_Thin_Round1', 0]]
        : /Door_Round/.test(n)
          ? [['Door_2_Round', -0.55]]
          : [];
    for (const [e, dx] of ex) {
      const r = await pksKitPiece(e),
        c = Math.cos(ry || 0),
        sn = Math.sin(ry || 0),
        dz = e.startsWith('Door') ? -0.05 : 0;
      for (const m of r.G.children)
        pieces.push([
          m.geometry,
          m.material,
          x + c * dx + sn * dz,
          y,
          z - sn * dx + c * dz,
          ry || 0,
          1,
          1,
          1,
          e.startsWith('Window') ? 1 : 0
        ]);
      if (e.startsWith('Door') && y === 0) portes.push([x, z, ry || 0]);
    }
  };
  if (recette) {
    await recette(put, boites, pieces);
    return Object.assign(fondre(), { portes });
  }
  const H = 3,
    ailes = L >= 3 ? 2 : 1,
    etages = L >= 4 ? 3 : L >= 2 ? 2 : 1,
    x0 = -8,
    x1 = ailes === 2 ? 8 : 0,
    n = (x1 - x0) / 2;
  for (let f = 0; f < etages; f++) {
    const y = f * H;
    for (let i = 0; i < n; i++) {
      const x = x0 + 1 + 2 * i,
        mid = i === Math.floor(n / 2) - 1 || i === Math.floor(n / 2);
      let fr, bk;
      if (f === 0) {
        fr = mid ? 'Wall_UnevenBrick_Door_Round' : 'Wall_UnevenBrick_Window_Wide_Round';
        bk = i % 2 ? 'Wall_UnevenBrick_Window_Wide_Round' : 'Wall_UnevenBrick_Straight';
      } else if (f === 1) {
        fr = i % 2 ? 'Wall_Plaster_WoodGrid' : 'Wall_Plaster_Window_Wide_Round';
        bk = i % 2 ? 'Wall_Plaster_Straight' : 'Wall_Plaster_Window_Wide_Round';
      } else {
        fr = i % 2 ? 'Wall_Plaster_Window_Thin_Round' : 'Wall_Plaster_WoodGrid';
        bk = i % 2 ? 'Wall_Plaster_WoodGrid' : 'Wall_Plaster_Window_Thin_Round';
      }
      await put(fr, x, y, 7, 0);
      await put(bk, x, y, -7, PI);
    }
    for (let k = 0; k < 7; k++) {
      const z = -6 + 2 * k,
        sd =
          f === 0
            ? k % 2
              ? 'Wall_UnevenBrick_Window_Wide_Round'
              : 'Wall_UnevenBrick_Straight'
            : k % 2
              ? 'Wall_Plaster_Window_Wide_Round'
              : 'Wall_Plaster_WoodGrid';
      await put(sd, x0, y, z, -PI / 2);
      await put(
        L >= 4 && z >= 3 ? (f === 0 ? 'Wall_UnevenBrick_Straight' : 'Wall_Plaster_Straight') : sd,
        x1,
        y,
        z,
        PI / 2
      );
    }
    for (const [cx, cz, r] of [
      [x1, 7, 0],
      [x0, 7, -PI / 2],
      [x0, -7, PI],
      [x1, -7, PI / 2]
    ])
      await put(f === 0 ? 'Corner_Exterior_Brick' : 'Corner_Exterior_Wood', cx, y, cz, r);
  }
  const top = etages * H;
  boites.push([(x0 + x1) / 2, top / 2, 0, x1 - x0 - 0.8, top - 0.2, 13.2]);
  for (let w = 0; w < ailes; w++) {
    const x = x0 + 4 + 8 * w;
    await put('Roof_RoundTiles_8x14', x, top, 0, 0);
    await put('Roof_Front_Brick8', x, top, 7, 0);
    await put('Roof_Front_Brick8', x, top, -7, PI);
  }
  if (L >= 5) {
    await put('Prop_Chimney', x0 + 2.5, top + 2.2, -3.5, 0);
    if (ailes === 2) await put('Prop_Chimney', 5.6, top + 2.2, 2.5, 0);
  }
  if (L >= 2)
    for (let i = 1; i < n - 1; i++) {
      const x = x0 + 1 + 2 * i;
      await put('Floor_WoodDark', x, 3.02, 8, 0);
      await put('Balcony_Cross_Straight', x, 3.02, 8, 0);
      if (i === 1 || i === n - 2) await put('Prop_Support', x - 1, 0.1, 7, 0);
    }
  let tour = null;
  if (L >= 4) {
    const tf = L >= 6 ? 6 : 3;
    for (let f = 0; f < tf; f++) {
      const y = f * H,
        w =
          f === 0
            ? 'Wall_UnevenBrick_Door_Round'
            : f % 2
              ? 'Wall_UnevenBrick_Window_Thin_Round'
              : 'Wall_UnevenBrick_Straight';
      await put(w, 9, y, 7, 0);
      await put(f % 2 ? 'Wall_UnevenBrick_Straight' : 'Wall_UnevenBrick_Window_Thin_Round', 11, y, 7, 0);
      for (const z of [4, 6])
        await put(f % 2 ? 'Wall_UnevenBrick_Window_Thin_Round' : 'Wall_UnevenBrick_Straight', 12, y, z, PI / 2);
      for (const x of [9, 11]) await put('Wall_UnevenBrick_Straight', x, y, 3, PI);
      if (f >= etages) for (const z of [4, 6]) await put('Wall_UnevenBrick_Straight', 8, y, z, -PI / 2);
      for (const [cx, cz, r] of [
        [12, 7, 0],
        [12, 3, PI / 2],
        [8, 3, PI],
        [8, 7, -PI / 2]
      ])
        if (f >= etages || cx === 12) await put('Corner_Exterior_Brick', cx, y, cz, r);
    }
    boites.push([10, (tf * H) / 2, 5, 3.4, tf * H - 0.4, 3.4]);
    await put('Roof_Tower_RoundTiles', 10, tf * H, 5, 0);
    tour = tf * H;
  }
  const caisse = [0.6, 0.6, 0.6];
  if (L >= 3) {
    for (let x = -13; x <= 15; x += 2) for (let z = 8; z <= 18; z += 2) await put('Floor_UnevenBrick', x, 0.04, z, 0);
    await put('Prop_Wagon', -12.5, 0.05, 16.5, 0.9, caisse);
    for (const [x, y, z, r] of [
      [-5.5, 0.05, 9.2, 0.2],
      [-4.4, 0.05, 9.5, -0.3],
      [-5, 1.1, 9.3, 0.6],
      [5.2, 0.05, 9.4, 0.1],
      [6.3, 0.05, 9.1, 0.4]
    ])
      await put('Prop_Crate', x, y * 0.6, z, r, caisse);
  } else
    for (const [x, y, z, r] of [
      [-5.5, 0.05, 9.2, 0.2],
      [-2.4, 0.05, 9.5, -0.3]
    ])
      await put('Prop_Crate', x, y, z, r, caisse);
  if (L >= 5)
    for (const [x, y, z, r] of [
      [x0 - 0.05, 5.6, 5, -PI / 2],
      [x1 + 0.05, 5.6, -4, PI / 2],
      [-2.9, 2.9, 7.1, 0],
      [x0 - 0.05, 5.6, -2, -PI / 2]
    ])
      await put('Prop_Vine1', x, y, z, r);
  function fondre() {
    // les pièces fondues par matière (même nom, même texture)
    const lots = new Map();
    for (const p of pieces) {
      const M = p[1],
        cle =
          M.name +
          '|' +
          (M.map && M.map.image ? M.map.image.src : '') +
          '|' +
          (M.transparent ? 1 : 0) +
          (recette ? '|' + (p[9] || 0) : '');
      if (!lots.has(cle)) lots.set(cle, { M, L: [] });
      lots.get(cle).L.push(p);
    }
    const meshes = [],
      bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    let tri = 0;
    for (const { M, L: lot } of lots.values()) {
      let nv = 0,
        ni = 0;
      for (const p of lot) {
        nv += p[0].getAttribute('position').count;
        ni += p[0].index ? p[0].index.count : p[0].getAttribute('position').count;
      }
      const P = new Float32Array(nv * 3),
        N = new Float32Array(nv * 3),
        U = new Float32Array(nv * 2),
        I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      let ov = 0,
        oi = 0;
      for (const p of lot) {
        const [g, , x, y, z, ry, sx, sy, sz] = p,
          c = Math.cos(ry),
          s = Math.sin(ry),
          pa = g.getAttribute('position').array,
          na = g.getAttribute('normal').array,
          ua = g.getAttribute('uv').array,
          n2 = pa.length / 3;
        for (let k = 0; k < n2; k++) {
          const px = pa[k * 3] * sx,
            py = pa[k * 3 + 1] * sy,
            pz = pa[k * 3 + 2] * sz,
            X = c * px + s * pz + x,
            Y = py + y,
            Z = -s * px + c * pz + z,
            q = (ov + k) * 3;
          P[q] = X;
          P[q + 1] = Y;
          P[q + 2] = Z;
          if (X < bb[0]) bb[0] = X;
          if (Y < bb[1]) bb[1] = Y;
          if (Z < bb[2]) bb[2] = Z;
          if (X > bb[3]) bb[3] = X;
          if (Y > bb[4]) bb[4] = Y;
          if (Z > bb[5]) bb[5] = Z;
          const nx = na[k * 3],
            nz = na[k * 3 + 2];
          N[q] = c * nx + s * nz;
          N[q + 1] = na[k * 3 + 1];
          N[q + 2] = -s * nx + c * nz;
          U[(ov + k) * 2] = ua[k * 2];
          U[(ov + k) * 2 + 1] = ua[k * 2 + 1];
        }
        if (g.index) {
          const ia = g.index.array;
          for (let k = 0; k < ia.length; k++) I[oi + k] = ia[k] + ov;
          oi += ia.length;
        } else {
          for (let k = 0; k < n2; k++) I[oi + k] = ov + k;
          oi += n2;
        }
        ov += n2;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      geo.setIndex(new THREE.BufferAttribute(I, 1));
      meshes.push({ geo, M, vit: !!(recette && lot[0][9]) });
      tri += ni / 3;
    }
    const noir = new THREE.MeshBasicMaterial({ color: 0x2a1c12 });
    for (const b of boites) {
      const geo = new THREE.BoxGeometry(b[3], b[4], b[5]);
      geo.translate(b[0], b[1], b[2]);
      meshes.push({ geo, M: noir });
      tri += 12;
    }
    return { meshes, bb, tri };
  }
  const F = fondre(),
    meshes = F.meshes,
    bb = F.bb;
  let tri = F.tri;
  // les deux étals rayés faits en code (violet / rouge), dès le niveau 5 : faits pour chaque Marchand posé (three-lite ne sait pas cloner un groupe)
  const etals = () => {
    const out = [];
    if (L < 5) return out;
    const rayures = (c1, c2) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 64;
      const x = c.getContext('2d');
      for (let i = 0; i < 8; i++) {
        x.fillStyle = i % 2 ? c2 : c1;
        x.fillRect(i * 32, 0, 32, 64);
      }
      return new THREE.CanvasTexture(c);
    };
    const bois = new THREE.MeshLambertMaterial({ color: 0x7a5232 });
    for (const [sx, sz, c1, c2] of [
      [-8.6, 11.5, '#7b3fa8', '#f2ead8'],
      [8.2, 11.5, '#b8322c', '#f2ead8']
    ]) {
      const S = new THREE.Group();
      S.position.set(sx, 0.05, sz);
      S.scale.set(0.6, 0.6, 0.6);
      const boite = (w, h, d, x, y, z) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bois);
        b.position.set(x, y, z);
        S.add(b);
      };
      for (const [px, pz] of [
        [-2, -1.2],
        [2, -1.2],
        [-2, 1.2],
        [2, 1.2]
      ])
        boite(0.16, 2.6, 0.16, px, 1.3, pz);
      boite(4.2, 0.14, 2.0, 0, 1.0, 0.1);
      const toile = new THREE.Mesh(
        new THREE.PlaneGeometry(4.8, 3.0),
        new THREE.MeshLambertMaterial({ map: rayures(c1, c2), side: THREE.DoubleSide })
      );
      toile.position.set(0, 2.75, 0.2);
      toile.rotation.x = -Math.PI / 2 + 0.32;
      S.add(toile);
      out.push(S);
    }
    return out;
  };
  if (L >= 5) tri += 124;
  // les murs (cercles d'obstacle, repère du kit) : le tour du bâtiment principal, la tour
  const murs = [],
    bord = (ax, az, bx, bz) => {
      const l = Math.hypot(bx - ax, bz - az),
        k = Math.max(1, Math.round(l / 1.6));
      for (let i = 0; i <= k; i++) murs.push([ax + ((bx - ax) * i) / k, az + ((bz - az) * i) / k]);
    };
  bord(x0, -7, x1, -7);
  bord(x0, 7, x1, 7);
  bord(x0, -7, x0, 7);
  bord(x1, -7, x1, 7);
  if (tour) {
    bord(8, 7, 12, 7);
    bord(12, 3, 12, 7);
    bord(8, 3, 12, 3);
  }
  const porte = portes.length
    ? portes.reduce((a, p) => (Math.abs(p[0] - (x0 + x1) / 2) < Math.abs(a[0] - (x0 + x1) / 2) ? p : a))
    : [(x0 + x1) / 2, 7];
  return { meshes, etals, bb, porte, murs, tri, haut: Math.max(top + 5, tour ? tour + 6 : 0) };
}
// le Marchand d'aujourd'hui caché, la maison du kit à sa place (dans son groupe : elle suit sa place et son sens). Appelé par vilView (lobby/village.js) et à l'allumage
// ---- (V19.9, essai) la matière des bâtiments du jeu : pierres taillées sur le marbre clair, tuiles sur les toits d'ardoise bleue. Rien n'est dessiné dans les modèles :
// c'est la matière « mate » (canal 'm' du kit K) qui le calcule à l'écran, d'après la place et la couleur de chaque point (three.js r128 seulement ; le petit three des tests l'ignore).
// S'efface au loin (pas de fourmillement). Essai : le Marchand seul, sur l'île d'essai.
function pksMatiereMat(M0) {
  PKS.mat = PKS.mat || new Map();
  let M = PKS.mat.get(M0);
  if (M) return M;
  M = M0.clone();
  M.name = 'pks_matiere';
  M.defines = { PK_VAR: PKS.matVar || 17 }; // la matière choisie (17 : celle du jeu, murs en marbre bleuté aux veines d'or, sol et socle en moellons bleutés aux joints d'or ; 16 : tout en marbre ; 15 : sans la lueur ; 14 : enduit bleuté bien marqué ; 13 : avec mousse au pied ; 1 à 12 : la planche d'essais, tests/planchematiere.js)
  PKS.matT = PKS.matT || { value: 0 }; // l'heure de la lueur des veines (packsTick)
  M.onBeforeCompile = sh => {
    sh.uniforms.pkT = PKS.matT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPkP;\nvarying vec3 vPkN;\nvarying float vPkD;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvPkP = position;\nvPkN = normal;\nvPkD = length(mvPosition.xyz);'
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vPkP;
varying vec3 vPkN;
varying float vPkD;
uniform float pkT;
float pkH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pkB(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(pkH(i), pkH(i + vec2(1.0, 0.0)), f.x), mix(pkH(i + vec2(0.0, 1.0)), pkH(i + vec2(1.0, 1.0)), f.x), f.y); }
// des blocs de taille t en quinconce : rend le joint (1 dans le joint), id : la nuance du bloc
float pkJoint(vec2 uv, vec2 t, float a, float b, out float id){ vec2 q = uv / t; q.x += 0.5 * mod(floor(q.y), 2.0);
  vec2 f = fract(q), e = min(f, 1.0 - f) * t; id = pkH(floor(q)); return 1.0 - smoothstep(a, b, min(e.x, e.y)); }
// des moellons (pierres de toutes formes) : rend le joint, id : la nuance de la pierre
float pkMoellon(vec2 p, out float id){ vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), c = i + o;
    vec2 pt = o + vec2(pkH(c), pkH(c + 17.3)) * 0.8 + 0.1 - f; float d = dot(pt, pt);
    if (d < d1) { d2 = d1; d1 = d; id = pkH(c + 5.1); } else if (d < d2) d2 = d; }
  return 1.0 - smoothstep(0.03, 0.14, sqrt(d2) - sqrt(d1)); }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  vec3 c = diffuseColor.rgb, an = abs(normalize(vPkN));
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = (mx - mn) / max(mx, 0.001);
  float loin = 1.0 - smoothstep(70.0, 170.0, vPkD), pres = 1.0 - smoothstep(30.0, 90.0, vPkD);
  float clair = smoothstep(0.5, 0.62, mn) * (1.0 - smoothstep(0.16, 0.26, sat));
  // (V19.15) les rochers (gris lavande froid : la Mine, les rochers sous les maisons) gardent leur couleur d'origine
  float rb = c.r / max(c.b, 0.001), gb = c.g / max(c.b, 0.001);
  clair *= 1.0 - step(0.8, rb) * step(rb, 0.91) * step(0.77, gb) * step(gb, 0.88) * step(c.g, c.r);
  float ard = step(c.r * 1.2, c.b) * step(c.r, c.g) * step(mx, 0.8);
  float h = an.x > an.z ? vPkP.z : vPkP.x;
  vec2 uv = an.y > 0.6 ? vPkP.xz : vec2(h, vPkP.y);
  float sol = step(0.6, an.y), id = 0.0, jt = 0.0, y = vPkP.y;
  float veine = pkB(uv * 0.9) * 0.6 + pkB(uv * 2.7 + 7.0) * 0.4, k = 1.0;
  vec3 ton = vec3(1.0, 0.985, 0.96);
  // PK_VAR : la matière choisie (1 : celle du jeu ; les autres : la planche d'essais, PKS.matVar)
#if PK_VAR == 1
  jt = pkJoint(uv, sol > 0.5 ? vec2(1.4) : vec2(2.1, 1.0), 0.015, 0.06, id);
  k = 1.0 + (id - 0.5) * 0.08 + (veine - 0.5) * 0.16 - jt * pres * 0.13;
#elif PK_VAR == 2
  jt = pkJoint(uv, sol > 0.5 ? vec2(1.2) : vec2(1.6, 0.8), 0.02, 0.07, id);
  k = 1.0 + (id - 0.5) * 0.24 + (veine - 0.5) * 0.2 - jt * pres * 0.38;
#elif PK_VAR == 3
  jt = pkJoint(uv, sol > 0.5 ? vec2(2.6) : vec2(3.4, 1.7), 0.02, 0.09, id);
  k = 1.0 + (id - 0.5) * 0.14 + (veine - 0.5) * 0.38 - jt * pres * 0.26;
#elif PK_VAR == 4
  jt = pkJoint(uv, sol > 0.5 ? vec2(0.6, 0.3) : vec2(0.72, 0.3), 0.012, 0.035, id);
  k = 1.0 + (id - 0.5) * 0.3 + (veine - 0.5) * 0.12 - jt * pres * 0.3;
  ton = vec3(1.0, 0.93, 0.86);
#elif PK_VAR == 5
  jt = pkMoellon(uv * 1.1, id);
  k = 1.0 + (id - 0.5) * 0.3 + (veine - 0.5) * 0.14 - jt * pres * 0.4;
#elif PK_VAR == 6
  float m6 = abs(sin(uv.x * 0.9 + uv.y * 0.5 + pkB(uv * 0.5) * 7.0));
  k = 1.06 - (1.0 - smoothstep(0.0, 0.16, m6)) * 0.3 * pres + (pkB(uv * 0.35) - 0.5) * 0.3;
  ton = vec3(1.0, 0.98, 1.0);
#elif PK_VAR == 7
  float bas7 = 1.0 - smoothstep(2.4, 2.5, y);
  jt = pkMoellon(uv * 1.2, id) * bas7;
  k = mix(1.04 + (pkB(uv * 6.0) - 0.5) * 0.1 + (pkB(uv * 0.4) - 0.5) * 0.14, 0.86 + (id - 0.5) * 0.3, bas7) - jt * pres * 0.4;
  k -= (1.0 - smoothstep(0.0, 0.12, abs(y - 2.55))) * 0.25 * (1.0 - sol);
#elif PK_VAR == 8
  jt = pkJoint(uv, sol > 0.5 ? vec2(1.2) : vec2(1.6, 0.8), 0.02, 0.07, id);
  k = 1.0 + (id - 0.5) * 0.24 + (veine - 0.5) * 0.2 - jt * pres * 0.36;
  ton = vec3(1.06, 0.9, 0.66);
#elif PK_VAR == 9
  jt = pkJoint(uv, sol > 0.5 ? vec2(1.4) : vec2(2.1, 1.0), 0.015, 0.06, id);
  k = 1.0 + (id - 0.5) * 0.16 + (veine - 0.5) * 0.3 - jt * pres * 0.26;
  ton = vec3(0.8, 0.9, 1.1);
#elif PK_VAR == 10
  float bas10 = 1.0 - smoothstep(0.0, 9.0, y);
  k = 1.08 - bas10 * 0.3 + (pkB(uv * 0.5) - 0.5) * 0.22 + (pkB(uv * 5.0) - 0.5) * 0.06;
  ton = mix(vec3(1.0, 0.97, 0.9), vec3(0.78, 0.95, 0.7), (1.0 - smoothstep(0.0, 2.2, y + (pkB(uv * 1.5) - 0.5) * 1.6)) * 0.75);
#elif PK_VAR == 11
  jt = pkJoint(uv, sol > 0.5 ? vec2(1.4) : vec2(2.1, 1.0), 0.02, 0.07, id);
  float coul = pkB(vec2(uv.x * 2.2, uv.y * 0.18)) * (1.0 - sol);
  k = 1.0 + (id - 0.5) * 0.2 + (veine - 0.5) * 0.2 - jt * pres * 0.3 - smoothstep(0.5, 0.9, coul) * 0.3;
  ton = mix(vec3(1.0, 0.96, 0.9), vec3(0.6, 0.85, 0.5), (1.0 - smoothstep(0.0, 3.0, y + (pkB(uv * 1.3) - 0.5) * 3.0)) * 0.8 * (1.0 - sol));
#elif PK_VAR == 12
  jt = pkJoint(uv, sol > 0.5 ? vec2(2.0) : vec2(2.6, 1.3), 0.03, 0.12, id);
  float bos = pkJoint(uv, sol > 0.5 ? vec2(2.0) : vec2(2.6, 1.3), 0.1, 0.3, id);
  k = 1.08 + (id - 0.5) * 0.12 + (veine - 0.5) * 0.14 - bos * pres * 0.16 - jt * pres * 0.34;
  ton = vec3(1.02, 0.97, 0.9);
#elif PK_VAR == 13
  float bas13 = 1.0 - smoothstep(0.0, 9.0, y);
  k = 1.08 - bas13 * 0.3 + (pkB(uv * 0.5) - 0.5) * 0.22 + (pkB(uv * 5.0) - 0.5) * 0.06;
  ton = mix(vec3(0.8, 0.9, 1.1), vec3(0.62, 0.9, 0.62), (1.0 - smoothstep(0.0, 2.2, y + (pkB(uv * 1.5) - 0.5) * 1.6)) * 0.75);
#elif PK_VAR == 14
  // l'enduit bien marqué : grandes nuances, coups de taloche en biais, grain fin, quelques fissures fines ; teinte pierre de lune, pas de mousse
  float tal = pkB(vec2(uv.x * 0.7 + uv.y * 0.35, uv.y * 3.6 - uv.x * 1.3)) * 0.6 + pkB(vec2(uv.x * 3.1 + uv.y * 1.2, uv.y * 0.8 - uv.x * 0.4) + 9.0) * 0.4;
  float fis = (1.0 - smoothstep(0.0, 0.014, abs(pkB(uv * 0.55 + 3.0) - 0.5))) * smoothstep(0.5, 0.7, pkB(uv * 0.21 + 11.0)) * pres;
  k = 1.06 - (1.0 - smoothstep(0.0, 9.0, y)) * 0.16 + (pkB(uv * 0.33) - 0.5) * 0.36 + (tal - 0.5) * 0.3 + (pkB(uv * 16.0) - 0.5) * 0.14 * pres - fis * 0.3;
  ton = vec3(0.8, 0.9, 1.1);
#elif PK_VAR == 15
  // le marbre bleuté : de grands nuages doux, deux familles de veines qui ondulent (une marquée avec son halo, une fine), de grandes plaques à peine jointes ; pas de grain (poli)
  float w15 = pkB(uv * 0.4) * 4.0 + pkB(uv * 1.1 + 5.0) * 1.5;
  float v15 = abs(sin(uv.x * 0.6 + uv.y * 0.9 + w15)), u15 = abs(sin(uv.x * 1.3 - uv.y * 0.7 + w15 * 1.7 + 2.0));
  jt = pkJoint(uv, sol > 0.5 ? vec2(3.0) : vec2(4.2, 2.8), 0.012, 0.04, id);
  k = 1.12 + (pkB(uv * 0.3) - 0.5) * 0.24 + (id - 0.5) * 0.05 - (1.0 - smoothstep(0.0, 0.09, v15)) * 0.3 - (1.0 - smoothstep(0.0, 0.55, v15)) * 0.1
    - (1.0 - smoothstep(0.0, 0.05, u15)) * 0.16 * pres - jt * pres * 0.1;
  ton = vec3(0.8, 0.9, 1.1);
#elif PK_VAR == 16
  // le marbre bleuté de la 15, et une fine lueur d'or au cœur de la grande veine (la pierre pleine d'énergie) : elle respire et glisse lentement le long des veines
  float w16 = pkB(uv * 0.4) * 4.0 + pkB(uv * 1.1 + 5.0) * 1.5;
  float v16 = abs(sin(uv.x * 0.6 + uv.y * 0.9 + w16)), u16 = abs(sin(uv.x * 1.3 - uv.y * 0.7 + w16 * 1.7 + 2.0));
  jt = pkJoint(uv, sol > 0.5 ? vec2(3.0) : vec2(4.2, 2.8), 0.012, 0.04, id);
  k = 1.12 + (pkB(uv * 0.3) - 0.5) * 0.24 + (id - 0.5) * 0.05 - (1.0 - smoothstep(0.0, 0.09, v16)) * 0.3 - (1.0 - smoothstep(0.0, 0.55, v16)) * 0.1
    - (1.0 - smoothstep(0.0, 0.05, u16)) * 0.16 * pres - jt * pres * 0.1;
  ton = vec3(0.8, 0.9, 1.1);
  float or16 = (1.0 - smoothstep(0.0, 0.05, v16)) * 0.75 + (1.0 - smoothstep(0.0, 0.26, v16)) * 0.2;
  or16 *= (0.55 + 0.45 * sin(uv.x * 0.7 + uv.y * 0.45 + w16 * 0.6 - pkT * 0.6)) * (0.85 + 0.15 * sin(pkT * 1.3));
  totalEmissiveRadiance += vec3(1.0, 0.74, 0.28) * or16 * 0.85 * clair * loin;
#elif PK_VAR == 17
  // (celle du jeu) les murs : le marbre de la 16 ; le sol et le socle en moellons. Le marbre bleuté de la 15, et une fine lueur d'or au cœur de la grande veine (la pierre pleine d'énergie) : elle respire et glisse lentement le long des veines
  float w17 = pkB(uv * 0.4) * 4.0 + pkB(uv * 1.1 + 5.0) * 1.5;
  float v17 = abs(sin(uv.x * 0.6 + uv.y * 0.9 + w17)), u17 = abs(sin(uv.x * 1.3 - uv.y * 0.7 + w17 * 1.7 + 2.0));
  jt = pkJoint(uv, sol > 0.5 ? vec2(3.0) : vec2(4.2, 2.8), 0.012, 0.04, id);
  k = 1.12 + (pkB(uv * 0.3) - 0.5) * 0.24 + (id - 0.5) * 0.05 - (1.0 - smoothstep(0.0, 0.09, v17)) * 0.3 - (1.0 - smoothstep(0.0, 0.55, v17)) * 0.1
    - (1.0 - smoothstep(0.0, 0.05, u17)) * 0.17 * pres - jt * pres * 0.1;
  ton = vec3(0.8, 0.9, 1.1);
  float or17 = (1.0 - smoothstep(0.0, 0.05, v17)) * 0.75 + (1.0 - smoothstep(0.0, 0.26, v17)) * 0.2;
  or17 *= (0.55 + 0.45 * sin(uv.x * 0.7 + uv.y * 0.45 + w17 * 0.6 - pkT * 0.6)) * (0.85 + 0.15 * sin(pkT * 1.3));
  // le sol et le socle (tout ce qui regarde vers le haut, et le pied des murs sous 1,7 m) : des moellons bleutés ; l'or court dans une partie des joints
  float bas17 = max(step(0.6, normalize(vPkN).y), 1.0 - smoothstep(1.62, 1.7, y)), id17 = 0.0, jm17 = pkMoellon(uv * mix(1.05, 1.8, sol), id17); // (V19.15) au sol, des moellons plus petits
  float km17 = 0.98 + (id17 - 0.5) * 0.3 + (veine - 0.5) * 0.14 - jm17 * pres * 0.4;
  float om17 = smoothstep(0.55, 1.0, jm17) * smoothstep(0.45, 0.7, pkB(uv * 0.3 + 2.0)) * (0.6 + 0.4 * sin(uv.x * 0.7 + uv.y * 0.45 - pkT * 0.6)) * (0.85 + 0.15 * sin(pkT * 1.3));
  k = mix(k, km17, bas17);
  totalEmissiveRadiance += vec3(1.0, 0.74, 0.28) * mix(or17, om17 * pres, bas17) * 0.85 * clair * loin;
#endif
  c = mix(c, c * k * ton, clair * loin);
  // les tuiles : des lignes qui suivent la hauteur, décalées d'une ligne à l'autre, chaque tuile sa nuance ; à partir de 5 : en écailles rondes, plus marquées
  vec2 r = vec2(h / 0.7, vPkP.y / 0.5); r.x += 0.5 * mod(floor(r.y), 2.0);
  vec2 g = fract(r);
#if PK_VAR < 5
  float fente = (1.0 - smoothstep(0.03, 0.09, min(g.x, 1.0 - g.x))) * pres;
  float tk = (0.8 + 0.3 * g.y) * (1.0 + (pkH(floor(r)) - 0.5) * 0.22) - fente * 0.18;
#else
  float ec = length(vec2(g.x - 0.5, (1.0 - g.y) * 0.9));
  float tk = (0.72 + 0.42 * g.y) * (1.0 + (pkH(floor(r)) - 0.5) * 0.4) - smoothstep(0.42, 0.56, ec) * 0.3 * pres;
#endif
  c = mix(c, c * tk, ard * loin * (1.0 - step(0.97, an.y)));
  diffuseColor.rgb = c;
}`
      );
  };
  PKS.mat.set(M0, M);
  return M;
}
function pksMatiere(g) {
  if (!g || g.userData.pkMat || window.__pkLisse) return; // __pkLisse : la photo « avant » des tests
  g.userData.pkMat = 1;
  g.traverse(o => {
    if (o.isMesh && o.userData.ch === 'm' && o.material && !o.material.map && o.material.clone) {
      o.userData.pkM0 = o.material; // la matière d'origine, remise à l'extinction (pksMatiereOter)
      o.material = pksMatiereMat(o.material);
    }
  });
}
// (V19.15) la matière ôtée : chaque morceau retrouve sa matière d'origine
function pksMatiereOter(g) {
  if (!g || !g.userData.pkMat) return;
  g.userData.pkMat = 0;
  g.traverse(o => {
    if (o.isMesh && o.userData.pkM0) {
      o.material = o.userData.pkM0;
      o.userData.pkM0 = null;
    }
  });
}
// (V19.15) tous les bâtiments de l'île d'essai dans le style du Marchand (appelé par vilView, lobby/village.js, et à l'allumage) ; la Citadelle aussi (citVue)
function packsBatiment(B, g) {
  if (!PKS || !PKS.on || !g) return;
  if (B && B.t === 'marchand') return packsMarchand(B, g);
  if (B && !(CAT[B.t] && CAT[B.t].up)) return; // les décors (statues, fontaine, lanternes…) gardent leur matière : son choix du 07/12 (planche : presque rien ne changeait, le gris des statues fait contraste)
  pksMatiere(g);
}
function packsMarchand(B, g) {
  if (!PKS || !PKS.on || !g || B.t !== 'marchand') return;
  if (!window.__pkKit) return pksMatiere(g); // (V19.9) le kit médiéval est abandonné : le Marchand du jeu, avec sa matière (le kit reste lisible par les tests : __pkKit)
  const L = lvOf(B);
  if (!PKS.kit[L]) {
    PKS.kit[L] = pksKitConstruire(L);
    PKS.kit[L].catch(e => {
      PKS.err = 'kit : ' + e.message;
      delete PKS.kit[L];
    });
  }
  PKS.kit[L].then(K => {
    if (!PKS.on || vilV.get(B.id) !== g || g.userData.pks) return;
    const u = g.userData,
      // l'échelle : ≈ ×2 au niveau 6 (portes ≈ 5 m), proportionnelle à GEANT_G.marchand, et toujours dans le rayon du Marchand (RADS.marchand)
      cx = (K.bb[0] + K.bb[3]) / 2,
      cz = (K.bb[2] + K.bb[5]) / 2,
      rk = Math.hypot((K.bb[3] - K.bb[0]) / 2, (K.bb[5] - K.bb[2]) / 2),
      s = Math.min((GEANT_G.marchand(L) * 2) / GEANT_G.marchand(6), (rOf(B) * 0.97) / rk),
      W = new THREE.Group();
    for (const q of K.meshes) {
      const m = new THREE.Mesh(q.geo, q.M);
      m.position.set(-cx, 0, -cz);
      W.add(m);
    }
    for (const e of K.etals()) {
      e.position.x -= cx;
      e.position.z -= cz;
      W.add(e);
    }
    // le PNJ devant la porte (l'ancien comptoir est caché avec le modèle)
    const npc = mdlOf('set.marchand', undefined, undefined, { cast: false });
    npc.position.set((K.porte[0] - cx) * 1, 0, (K.porte[1] + 2.2 - cz) * 1);
    npc.scale.multiplyScalar(1 / s);
    W.add(npc);
    W.scale.setScalar(s);
    g.add(W);
    u.pks = {
      W,
      inn: g.children[0],
      cols: u.cols,
      marche: u.marche,
      porte: u.porte,
      mar: u.mar,
      articles: u.articles,
      npc: u.npc,
      labY: u.lab ? u.lab.position.y : 0,
      hvY: u.hvY,
      s,
      L
    };
    g.children[0].visible = false; // le modèle d'aujourd'hui, son intérieur, ses marchandises, le PNJ derrière son comptoir
    u.mar = null;
    u.npc = null;
    u.articles = [];
    u.marche = null;
    u.porte = [(K.porte[0] - cx) * s, (K.porte[1] + 3.2 - cz) * s];
    u.cols = K.murs.map(p => vilMonde(B, (p[0] - cx) * s, (p[1] - cz) * s).concat(1.1 * s));
    if (u.lab) u.lab.position.y = K.haut * s + 2.5;
    if (u.hv) {
      u.hvY = K.haut * s + 4.2;
      u.hv.position.y = u.hvY;
    }
    PKS.info.marchand = {
      niveau: L,
      echelle: +s.toFixed(3),
      triangles: K.tri,
      rayon: +(rk * s).toFixed(1),
      rayonMax: +rOf(B).toFixed(1)
    };
    vilGround();
  });
}
function pksMarchandRendre(g) {
  const u = g.userData,
    o = u.pks;
  if (!o) return;
  g.remove(o.W);
  o.inn.visible = true;
  Object.assign(u, {
    cols: o.cols,
    marche: o.marche,
    porte: o.porte,
    mar: o.mar,
    articles: o.articles,
    npc: o.npc,
    hvY: o.hvY
  });
  if (u.lab) u.lab.position.y = o.labY;
  if (u.hv) u.hv.position.y = o.hvY;
  u.pks = null;
}
// ---- (nature partout) la nature posée (ou reposée) : le paysage d'avant refait d'abord (payScatter remplit PKS.anciens), puis le masque des touffes,
// le semis, les tuiles, le chemin, les touffes. Refait quand l'île a changé (bâtiment posé ou déplacé, île agrandie) : pksSig, packsPaysage.
function pksSig() {
  let s = PKS.anciens.length + '|' + Math.round(RI);
  for (const B of save.vil) s += '|' + B.id + ',' + Math.round(B.x) + ',' + Math.round(B.z) + ',' + Math.round(rOf(B));
  if (typeof bioSig === 'function') s += '|' + bioSig(); // (bloc D) les biomes posés et dessinés
  if (typeof l3Sig === 'function') s += '|' + l3Sig(); // (le livre, lot 3) les chantiers « Bientôt » (lobby/bientot.js)
  if (typeof l6SolsSig === 'function') s += '|' + l6SolsSig(); // (18/12) le sol à niveau des bâtiments bâtis des places (lobby/batis-monde.js)
  return s;
}
function pksOter() {
  if (!PKS.foret) return;
  lob.remove(PKS.foret);
  for (const U of PKS.tuiles) for (const m of [U.loin, U.rocs]) if (m && m.geometry.dispose) m.geometry.dispose();
  if (PKS.ruban && PKS.ruban.geometry.dispose) PKS.ruban.geometry.dispose();
  PKS.foret = null;
  PKS.tuiles = [];
  PKS.res = null;
  PKS.herbe = null;
}
function pksPoser() {
  const lib = PKS.lib,
    t0 = performance.now();
  pksOter();
  PKS.pose = true;
  payScatter();
  PKS.pose = false;
  PKS.sig = pksSig();
  pksMasque();
  const S = pksSemer(lib),
    F = pksForet(lib, S),
    grp = new THREE.Group();
  grp.add(F.grp);
  PKS.ruban = pksRuban();
  PKS.ruban.visible = !planGOn(); // (V22.0) au plan G, les chemins du village vont aux forêts : plus de chemin de terre des packs
  grp.add(PKS.ruban);
  PKS.herbe = pksHerbeFaire(lib);
  grp.add(PKS.herbe.grp);
  lob.add(grp);
  PKS.foret = grp;
  PKS.tuiles = F.tuiles;
  PKS.res = F.res;
  PKS.rx = PKS.rz = 1e9;
  PKS.obs = S.obs;
  let max = 0;
  for (let q = 0; q < NV; q++) if (TH[q] > max) max = TH[q];
  Object.assign(PKS.info, {
    arbres: S.arbres,
    bosquets: S.bosquets,
    ile: S.ile,
    objets: S.pose.length,
    tuiles: F.tuiles.length,
    triangles: Math.round(F.tri),
    trianglesLoin: Math.round(F.triLoin),
    collineMax: +max.toFixed(1),
    msPose: Math.round(performance.now() - t0)
  });
}
// appelé par payScatter (lobby/paysage.js) quand il a fini : si l'île a changé, la nature est reposée un peu plus tard (le temps que tout soit en place)
function packsPaysage() {
  if (!PKS.on || PKS.pose || !PKS.foret) return;
  if (pksSig() !== PKS.sig) PKS.refaire = 0.8;
}
// ---- allumer / éteindre
async function packsAllumer() {
  PKS.part = true;
  PKS.err = '';
  const t0 = performance.now();
  try {
    pksChemin();
    PKS.on = true; // dès maintenant : payScatter laisse sa place à la nature des packs, vilView pose le Marchand en kit, la Pelle monte à 30 m
    // (relief de base) chez soi : le relief de base de l'évolution, posé une fois dans le relief du joueur (save.relief), complété quand l'île a évolué
    // (grande île) l'île a changé de taille depuis (la montagne et les rivières ont bougé) : le relief de base est refait en entier
    if (pksReliefMien() && (!save.relief || solPlat())) packsRelief('pose');
    else if (pksReliefMien() && Math.abs((save.reliefR || ILR2[save.relief - 1]) - ilR(save.relief)) > 1)
      packsRelief('base');
    else if (pksReliefMien() && save.relief < (save.evo || 1)) packsRelief('grandir');
    else terrDraw();
    // le sol : la texture d'herbe
    PKS.sol0 = terrM.material.map;
    PKS.sol = PKS.sol || pksSolTexture();
    terrM.material.map = PKS.sol;
    terrM.material.needsUpdate = true;
    for (const B of save.vil) packsBatiment(B, vilV.get(B.id));
    if (typeof CITV !== 'undefined' && CITV) pksMatiere(CITV);
    PKS.lib = await pksBiblio();
    if (!PKS.on) return;
    while (!pksMasqueTranche(12)) {
      await new Promise(f => setTimeout(f, 0)); // l'île répond pendant le calcul
      if (!PKS.on) return;
    }
    pksPoser();
    PKS.info.ms = Math.round(performance.now() - t0);
    payMark();
  } catch (e) {
    PKS.err = e.message;
    console.error('packs', e);
  } finally {
    PKS.part = false;
  }
}
function packsEteindre() {
  PKS.on = false;
  pksOter();
  if (typeof ipOter === 'function') ipOter(); // (V25.3) lobby/ile-pres.js
  if (typeof ipSolOter === 'function') ipSolOter();
  PKS.obs = [];
  PKS.anciens = [];
  if (PKS.sol0) {
    terrM.material.map = PKS.sol0;
    terrM.material.needsUpdate = true;
  }
  for (const B of save.vil) {
    const g = vilV.get(B.id);
    if (!g) continue;
    if (B.t === 'marchand') pksMarchandRendre(g);
    pksMatiereOter(g);
  }
  if (typeof CITV !== 'undefined') pksMatiereOter(CITV);
  terrDraw();
  vilGround();
  payMark();
  PKS.info = {};
}
// le bouton DEV « Essai des packs : oui / non » (seulement sur une île d'essai)
function packsDevHtml(B) {
  const E = window.ESSAI && window.ESSAI.essai();
  if (!E) return '';
  return B('pks', 'Essai des packs : ' + (packsVoulu() ? 'oui' : 'non'), packsVoulu());
}
function packsBascule() {
  try {
    localStorage.setItem(PKS_CLE, packsVoulu() ? '0' : '1');
  } catch (_) {}
  toast(packsVoulu() ? 'Essai des packs : allumé' : 'Essai des packs : éteint');
}
// ---- à chaque image : allumer ou éteindre si besoin, découper les tuiles (hors de l'écran ou trop loin), reposer les touffes, le compteur DEV
function packsTick(dt) {
  pksCompteur(dt);
  if (PKS.matT) PKS.matT.value = (PKS.matT.value + dt) % 600;
  if (PKS.part) return;
  const v = packsVoulu();
  if (v && !PKS.on) {
    // on attend que le paysage soit fait (rivières, routes) : les collines et la forêt s'en écartent
    if (PAY && PAY.th && !(PAY.dirty > 0) && LB.on) packsAllumer();
    return;
  }
  if (!v && PKS.on) return packsEteindre();
  if (PKS.on && typeof ipTick === 'function') ipTick(dt); // (V25.3) la montagne, la cascade, la grotte, les cascades de la Pelle (lobby/ile-pres.js)
  if (PKS.on && typeof ipSolTick === 'function') ipSolTick(dt); // (V25.3) les chemins en vraie 3D (lobby/ile-pres-sol.js)
  if (!PKS.on || !PKS.foret) return;
  if (save.relief && save.relief < (save.evo || 1) && pksReliefMien()) packsRelief('grandir'); // l'île vient d'évoluer
  if (PKS.refaire > 0) {
    PKS.refaire -= dt;
    if (PKS.refaire <= 0) {
      if (PAY.dirty > 0)
        PKS.refaire = 0.3; // le paysage se refait : on attend
      else if (pksSig() !== PKS.sig) {
        if (pksMasqueTranche(6)) pksPoser();
        else PKS.refaire = 1e-6; // la suite à l'image d'après
      }
    }
  }
  const cy = LB.y + (LB.eye || 1.6),
    fx = -Math.sin(LB.yaw) * Math.cos(LB.pitch),
    fy = Math.sin(LB.pitch),
    fz = -Math.cos(LB.yaw) * Math.cos(LB.pitch),
    // le cône de la caméra (demi-angle le plus large : en paysage, l'horizontal) ; une tuile = une boule de rayon 34 m
    dg = (lcam.fov * Math.PI) / 360,
    dem = PALM.on ? 3.1 : Math.atan(Math.tan(dg) * Math.max(1, lcam.aspect || 1)) + 0.05; // (V19.21) pendant « l'île grandit », toutes les tuiles autour
  let vues = 0,
    change = false,
    tl = 0;
  for (const U of PKS.tuiles) {
    const dx = U.x - LB.x,
      dy = U.y + 8 - cy,
      dz = U.z - LB.z,
      d = Math.hypot(dx, dy, dz),
      R = 34,
      dedans =
        d < R ||
        Math.acos(Math.max(-1, Math.min(1, (dx * fx + dy * fy + dz * fz) / d))) < dem + Math.asin(Math.min(1, R / d)),
      // voisine du joueur : ses objets passent dans les réserves (un peu d'élan pour ne pas clignoter à la limite)
      pres = Math.hypot(dx, dz) < PKS_VOISIN + (U.pres ? 8 : 0);
    if (pres !== U.pres) {
      U.pres = pres;
      change = true;
    }
    U.dedans = dedans; // (nouveau rendu) lu par la carte d'ombres (lobby/rendu.js)
    if (U.loin) {
      U.loin.visible = !pres && dedans && d - R < PKS_LOIN.loin;
      if (U.loin.visible) tl += U.tl;
    }
    if (U.rocs) {
      U.rocs.visible = !pres && dedans && d - R < PKS_LOIN.rocs;
      if (U.rocs.visible) tl += U.tr;
    }
    if (dedans) vues++;
  }
  let dyaw = Math.abs(LB.yaw - PKS.ryaw) % 6.2832;
  if (dyaw > 3.1416) dyaw = 6.2832 - dyaw;
  const tourne = dyaw > PKS_MARGE / 2 || !(dyaw >= 0);
  if (change || tourne || Math.hypot(LB.x - PKS.rx, LB.z - PKS.rz) > 4) {
    pksRemplir(dem);
    if (PKS.herbe) pksHerbePoser(dem);
  }
  PKS.info.tuilesVues = vues;
  PKS.info.triVus = Object.assign({ loin: tl }, PKS.tv); // les triangles de la forêt envoyés au dessin, par niveau (sans les touffes autour du joueur)
}
// ---- le compteur DEV (mode DEV ouvert, toutes les îles) : images par seconde (moyenne sur 1 s), triangles dessinés, appels de dessin, textures
function pksCompteur(dt) {
  const C = (PKS.cpt = PKS.cpt || { t: 0, p0: 0, n: 0, el: null, txt: '' }),
    vu = i => {
      const e = document.getElementById(i);
      return !!e && !e.hidden;
    },
    // caché sous l'écran « Sur quelle île tu vas ? » ; (ménage du 09/12) et sous les panneaux, la carte et la roue ouverte (il passait par-dessus leurs titres)
    on =
      !!(save && save.dev) &&
      !!(save.devEcran && save.devEcran.fps) && // (V25.5) l'interrupteur « Compteur à l'écran » du menu DEV (Technique), éteint de départ
      !window.__nocompteur &&
      !vu('selV') &&
      !vu('crewV') &&
      !(typeof lobOv === 'function' && lobOv()) &&
      !(typeof ROUE === 'object' && ROUE.R && ROUE.R.ouverte());
  if (!C.el) {
    C.el = document.createElement('div');
    C.el.id = 'pkCpt';
    document.body.appendChild(C.el);
  }
  C.el.hidden = !on;
  if (!on) return (C.p0 = 0);
  // (V25.5) le vrai temps (performance.now) : le dt du jeu est plafonné, un appareil lent aurait l'air d'aller à 20 img/s
  const t1 = performance.now();
  if (!C.p0) C.p0 = t1;
  C.n++;
  C.t = (t1 - C.p0) / 1000;
  if (C.t < 1) return;
  const I = renderer.info || {},
    R = typeof LRI === 'object' && LRI.triangles !== undefined ? LRI : I.render || {},
    M = I.memory || {},
    f = v =>
      v === undefined || v === null
        ? '—'
        : v >= 1e6
          ? (v / 1e6).toFixed(2) + ' M'
          : v >= 1e4
            ? Math.round(v / 1e3) + ' k'
            : '' + v;
  C.ips = Math.round(C.n / C.t);
  C.tri = R.triangles;
  C.appels = R.calls;
  C.tex = M.textures;
  C.txt =
    C.ips +
    ' img/s · ' +
    f(C.tri) +
    ' tri · ' +
    f(C.appels) +
    ' appels · ' +
    f(C.tex) +
    ' tex' +
    (PKS.on ? ' · packs' : '');
  C.el.textContent = C.txt;
  C.p0 = t1;
  C.n = 0;
}
