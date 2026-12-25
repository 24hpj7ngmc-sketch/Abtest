// La carte de l'île, sur l'Accueil (25/12, croquis retenus par Grand Dieu tout-puissant : « la carte, faut qu'elle soit interactive »).
// - L'île vue de haut en 3D : le vrai relief, les vrais chemins et la vraie place des bâtiments, relevés dans le jeu (dessin/carte-ile.js →
//   src/carte-ile.json, CARTE_ILE) ; les bâtiments sont les modèles du jeu, toujours à jour, agrandis pour se voir. Les arbres sont une idée des forêts.
// - Un doigt de côté : tourner ; deux doigts : zoomer et se déplacer ; un doigt de haut en bas fait défiler l'accueil. « Plein écran » : tout au doigt.
// - Toucher un bâtiment : sa feuille (Voir en 3D, Retoucher). Toucher un coin vide : « Construire ici », avec sa place, dans une idée (13-carnet.js).
// - Son propre moteur et son propre canevas (three-lite garde les tampons sur les géométries : on recopie donc tout dans des maillages à elle),
//   sans animation : elle ne dessine que quand on la touche. Les bâtiments arrivent un par un, sans bloquer l'écran.
const CARTE_ILE = /*@CARTE@*/;
const CIL = {
  boite: null, // la boîte (canevas, étiquettes) : fabriquée une fois, elle suit les remplissages de l'accueil
  r: null,
  sc: null,
  cam: null,
  bats: [], // { n (nom), m (clé), x, y, z, R, H, el (étiquette) }
  sol: null, // les hauteurs
  az: 180,
  el: 38,
  d: 0,
  x: 0,
  z: 40,
  plein: false,
  sale: false,
  pt: new Map(),
  geste: null,
  ici: null
};
const CIL_D = [190, 1500]; // la distance de la caméra, au plus près et au plus loin
const CIL_GROS = 48; // le rayon visé pour un bâtiment, en mètres : les petits sont agrandis (3 fois au plus), sinon on ne les verrait pas
// la hauteur du sol en (x, z)
function hauteurIle(x, z) {
  const { n, pas } = CARTE_ILE,
    u = Math.max(0, Math.min(n - 1.001, x / pas + (n - 1) / 2)),
    v = Math.max(0, Math.min(n - 1.001, z / pas + (n - 1) / 2)),
    i = u | 0,
    j = v | 0,
    f = u - i,
    g = v - j,
    h = (a, b) => CIL.sol[a + b * n];
  return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g;
}
// un maillage à couleurs de sommets, à partir de triangles [positions, couleurs]
function maillageIle(P, C, plat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: plat }));
  CIL.sc.add(m);
  return m;
}
function faireSolIle() {
  const { n, pas, rayon } = CARTE_ILE,
    o = Uint8Array.from(atob(CARTE_ILE.sol), c => c.charCodeAt(0)),
    dem = (n - 1) / 2,
    P = [],
    C = [];
  CIL.sol = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) CIL.sol[i] = (o[4 * i] - 60) / 1.6;
  const coul = (i, j) => {
    const k = 4 * (i + j * n);
    return [o[k + 1] / 255, o[k + 2] / 255, o[k + 3] / 255];
  };
  // en anneaux (le bord de l'île est bien rond), la couleur lue au point le plus proche qui en a une
  const A = 96,
    T = 34,
    pt = (t, a) => {
      const R = (rayon * t) / T,
        x = Math.sin((a / A) * 2 * Math.PI) * R,
        z = Math.cos((a / A) * 2 * Math.PI) * R,
        s = Math.min(1, (rayon - 16) / Math.max(1, R)),
        c = coul(Math.round((x * s) / pas + dem), Math.round((z * s) / pas + dem));
      return [x, hauteurIle(x * s, z * s) * (t === T ? 0.4 : 1), z, c[0] + c[1] + c[2] > 0.05 ? c : [0.45, 0.68, 0.38]];
    },
    tri = (...L) => {
      for (const q of L) {
        P.push(q[0], q[1], q[2]);
        C.push(...q[3]);
      }
    };
  for (let t = 0; t < T; t++)
    for (let a = 0; a < A; a++) {
      const p = pt(t, a),
        q = pt(t + 1, a),
        r = pt(t + 1, a + 1),
        s = pt(t, a + 1);
      tri(p, q, r);
      if (t) tri(p, r, s);
    }
  // la roche dessous : l'île flotte
  for (let a = 0; a < A; a++) {
    const roc = (R, y, b, k) => [Math.sin((b / A) * 2 * Math.PI) * R, y, Math.cos((b / A) * 2 * Math.PI) * R, [0.5 * k, 0.47 * k, 0.58 * k]],
      bos = (b, k) => 1 + 0.09 * Math.sin((b % A) * 1.7 + k) + 0.06 * Math.sin((b % A) * 0.61 * k);
    const e = pt(T, a),
      f = pt(T, a + 1);
    const niv = b => [roc(rayon * 0.8 * bos(b, 1), -70, b, 1), roc(rayon * 0.42 * bos(b, 2), -165, b, 0.85), roc(0, -250, b, 0.7)];
    const x = [[...e.slice(0, 3), [0.62, 0.58, 0.68]], ...niv(a)],
      y = [[...f.slice(0, 3), [0.62, 0.58, 0.68]], ...niv(a + 1)];
    for (let k = 0; k < 3; k++) {
      tri(x[k], x[k + 1], y[k + 1]);
      tri(x[k], y[k + 1], y[k]);
    }
  }
  // les chemins : des bandes posées sur le sol
  for (const [ax, az, bx, bz] of CARTE_ILE.routes) {
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 1) continue;
    const nx = ((bz - az) / L) * 4,
      nz = (-(bx - ax) / L) * 4,
      k = [0.89, 0.85, 0.76],
      ex = ((bx - ax) / L) * 2.5,
      ez = ((bz - az) / L) * 2.5, // (un peu plus longues que leur morceau : pas de trou dans les virages)
      v = (x, z) => [x, hauteurIle(x, z) + 2.2, z, k];
    const a = [ax - ex, az - ez],
      b = [bx + ex, bz + ez];
    tri(v(a[0] + nx, a[1] + nz), v(a[0] - nx, a[1] - nz), v(b[0] - nx, b[1] - nz));
    tri(v(a[0] + nx, a[1] + nz), v(b[0] - nx, b[1] - nz), v(b[0] + nx, b[1] + nz));
  }
  maillageIle(P, C, false).material.side = THREE.DoubleSide;
  // les arbres : les forêts du jeu, et quelques-uns ailleurs, loin des bâtiments, des chemins, des places libres et de la neige
  const P2 = [],
    C2 = [],
    al = (g => () => (g = (g * 16807) % 2147483647) / 2147483647)(77),
    arbre = (x, z) => {
      if (Math.hypot(x, z) > rayon - 22) return;
      const y = hauteurIle(x, z);
      if (y > 34 || y < -4) return;
      if (CARTE_ILE.bats.some(b => Math.hypot(b.x - x, b.z - z) < 48) || CARTE_ILE.libres.some(l => Math.hypot(l[0] - x, l[1] - z) < l[2])) return;
      if (CARTE_ILE.routes.some(r => Math.hypot((r[0] + r[2]) / 2 - x, (r[1] + r[3]) / 2 - z) < 11)) return;
      const h = 15 + al() * 13,
        R = 6 + al() * 3,
        or = al() < 0.16,
        s = 0.8 + al() * 0.35,
        k = or ? [0.86 * s, 0.68 * s, 0.24 * s] : [0.3 * s, 0.56 * s, 0.27 * s];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 2 * Math.PI,
          b = ((i + 1) / 6) * 2 * Math.PI;
        P2.push(x + Math.sin(a) * R, y + 2, z + Math.cos(a) * R, x + Math.sin(b) * R, y + 2, z + Math.cos(b) * R, x, y + h, z);
        C2.push(...k, ...k, ...k);
      }
    };
  for (const [x, z, R, r] of CARTE_ILE.forets)
    for (let i = 0; i < R * 1.1; i++) {
      const a = al() * 2 * Math.PI,
        q = Math.sqrt(al()) * R;
      if (q > r) arbre(x + Math.sin(a) * q, z + Math.cos(a) * q);
    }
  for (let i = 0; i < 260; i++) arbre((al() * 2 - 1) * rayon, (al() * 2 - 1) * rayon);
  maillageIle(P2, C2, true);
}
// un bâtiment : son modèle du jeu, recopié à sa place dans un seul maillage à la carte
async function faireBatIle(b) {
  const k = PAGE === 'index.html' ? b.m : 'index.html|' + b.m;
  const f = fonctionModele(k);
  if (!f) return;
  const c = { lvl: 3, el: 'feu', P: K.EL.feu },
    rec = f(c),
    pr = K.prep(rec, rec.bake || {}),
    ob = K.inst(pr),
    ech0 = +rec.scale || 1,
    ech = ech0 * Math.max(1, Math.min(3, CIL_GROS / (ech0 * Math.max(1, Math.abs(pr.min[0]), pr.max[0], Math.abs(pr.min[2]), pr.max[2])))),
    P = [],
    C = [];
  ob.scale.setScalar(ech);
  ob.position.set(b.x, b.y, b.z);
  ob.rotation.y = b.r;
  ob.updateMatrixWorld(true);
  let H = 0,
    R = 0;
  ob.traverse(n => {
    if (!n.isMesh || !n.geometry || !n.geometry.attributes.position || n.material.transparent) return;
    const p = n.geometry.attributes.position.array,
      co = n.geometry.attributes.color,
      ix = n.geometry.index,
      e = n.matrixWorld.elements,
      m = n.material.color || { r: 1, g: 1, b: 1 },
      N = ix ? ix.count : p.length / 3;
    for (let i = 0; i < N; i++) {
      const j = 3 * (ix ? ix.array[i] : i),
        x = p[j],
        y = p[j + 1],
        z = p[j + 2],
        X = e[0] * x + e[4] * y + e[8] * z + e[12],
        Y = e[1] * x + e[5] * y + e[9] * z + e[13],
        Z = e[2] * x + e[6] * y + e[10] * z + e[14];
      P.push(X, Y, Z);
      C.push((co ? co.array[j] : 1) * m.r, (co ? co.array[j + 1] : 1) * m.g, (co ? co.array[j + 2] : 1) * m.b);
      H = Math.max(H, Y - b.y);
      R = Math.max(R, Math.hypot(X - b.x, Z - b.z));
    }
  });
  if (!P.length) return;
  maillageIle(P, C, true);
  b.H = H;
  b.R = R;
}
async function remplirIle() {
  if (PAGE !== 'index.html') await chargerLot('index.html');
  for (const b of CIL.bats) {
    try {
      await faireBatIle(b);
    } catch (e) {
      erreurs.push('carte ' + b.m + ' : ' + e.message);
    }
    CIL.sale = true;
    dessinerIle();
    await new Promise(r => setTimeout(r, 30));
  }
  CIL.boite.classList.add('prete');
}
function camIle() {
  const a = (CIL.az * Math.PI) / 180,
    e = (CIL.el * Math.PI) / 180,
    c = CIL.cam,
    y = 10;
  c.position.set(CIL.x + Math.sin(a) * Math.cos(e) * CIL.d, y + Math.sin(e) * CIL.d, CIL.z + Math.cos(a) * Math.cos(e) * CIL.d);
  c.near = CIL.d / 60;
  c.far = CIL.d * 4 + 1200;
  c.updateProjectionMatrix();
  c.lookAt(CIL.x, y, CIL.z);
  c.updateMatrixWorld(true);
  c.matrixWorldInverse.copy(c.matrixWorld).invert();
}
// un point de l'île à l'écran : [x, y] en pixels du canevas, et sa distance ; rien s'il est derrière
function ecranIle(x, y, z) {
  const v = CIL.cam.matrixWorldInverse.elements,
    p = CIL.cam.projectionMatrix.elements,
    X = v[0] * x + v[4] * y + v[8] * z + v[12],
    Y = v[1] * x + v[5] * y + v[9] * z + v[13],
    Z = v[2] * x + v[6] * y + v[10] * z + v[14];
  if (Z > -1) return null;
  const c = CIL.boite;
  return [((p[0] * X) / -Z / 2 + 0.5) * c.clientWidth, (0.5 - (p[5] * Y) / -Z / 2) * c.clientHeight, -Z];
}
function dessinerIle() {
  if (!CIL.r || !CIL.sale || !CIL.boite.isConnected || !CIL.boite.clientWidth) return;
  CIL.sale = false;
  camIle();
  CIL.r.render(CIL.sc, CIL.cam);
  // les étiquettes : les plus proches d'abord, jamais l'une sur l'autre
  const W = CIL.boite.clientWidth,
    H = CIL.boite.clientHeight,
    pris = [];
  const L = CIL.bats.map(b => [b, ecranIle(b.x, b.y + (b.H || 40) + 8, b.z)]);
  if (CIL.ici) L.push([CIL.ici, ecranIle(CIL.ici.x, CIL.ici.y + 6, CIL.ici.z)]);
  L.sort((a, b) => (b[0] === CIL.ici) - (a[0] === CIL.ici) || (b[0].m === 'vil.hall') - (a[0].m === 'vil.hall') || (a[1] ? a[1][2] : 1e9) - (b[1] ? b[1][2] : 1e9));
  for (const [b, q] of L) {
    const w = (b.n.length * 7.2 + 20) / 2;
    // « Construire ici » reste entier au bord : on vient de le poser là
    if (b === CIL.ici && q && q[0] > 0 && q[0] < W && q[1] > 0) (q[0] = Math.max(w + 1, Math.min(W - w - 1, q[0]))), (q[1] = Math.max(44, Math.min(H - 7, q[1])));
    const ok = q && q[0] > w && q[0] < W - w && q[1] > 24 && q[1] < H - 6 && !pris.some(r => Math.abs(r[0] - q[0]) < r[2] + w + 3 && Math.abs(r[1] - q[1]) < 27);
    b.el.style.visibility = ok ? '' : 'hidden';
    if (!ok) continue;
    pris.push([q[0], q[1], w]);
    b.el.style.transform = 'translate(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px) translate(-50%,-100%)';
  }
}
let ileRaf = 0;
function salirIle() {
  CIL.sale = true;
  if (!ileRaf)
    ileRaf = requestAnimationFrame(() => {
      ileRaf = 0;
      dessinerIle();
    });
}
function tailleIle() {
  if (!CIL.r || !CIL.boite.clientWidth) return;
  const w = CIL.boite.clientWidth,
    h = CIL.boite.clientHeight;
  CIL.r.setSize(w, h, false);
  CIL.cam.aspect = w / h;
  salirIle();
}
// ce qu'il y a sous le doigt : un bâtiment, sinon un point du sol, sinon rien
function viserIle(px, py) {
  let mieux = null;
  for (const b of CIL.bats) {
    if (!b.R) continue;
    const q = ecranIle(b.x, b.y + b.H * 0.4, b.z);
    if (!q) continue;
    const r = Math.max(20, ((b.R * 0.75) / q[2]) * CIL.cam.projectionMatrix.elements[5] * CIL.boite.clientHeight * 0.5);
    const d = Math.hypot(q[0] - px, q[1] - py) / r;
    if (d < 1 && (!mieux || d < mieux.d)) mieux = { d, b };
  }
  if (mieux) return { bat: mieux.b };
  const m = CIL.cam.matrixWorld.elements,
    t = Math.tan((CIL.cam.fov * Math.PI) / 360),
    u = ((px / CIL.boite.clientWidth) * 2 - 1) * t * CIL.cam.aspect,
    v = (1 - (py / CIL.boite.clientHeight) * 2) * t,
    dir = [0, 1, 2].map(i => m[i] * u + m[4 + i] * v - m[8 + i]);
  for (let s = CIL.d * 0.1; s < CIL.d * 3; s += 3) {
    const x = m[12] + dir[0] * s,
      y = m[13] + dir[1] * s,
      z = m[14] + dir[2] * s;
    if (Math.hypot(x, z) < CARTE_ILE.rayon - 12 && y <= hauteurIle(x, z)) return { sol: [x, hauteurIle(x, z), z] };
  }
  return null;
}
// une place en mots, avec ses mètres : « 60 m au sud du Hall des héros (x 12, z 82) »
function lieuIle(x, z) {
  const b = CIL.bats.slice().sort((a, c) => Math.hypot(a.x - x, a.z - z) - Math.hypot(c.x - x, c.z - z))[0],
    dx = x - b.x,
    dz = z - b.z,
    k = ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'][Math.round(((Math.atan2(dx, -dz) + 2 * Math.PI) % (2 * Math.PI)) / (Math.PI / 4)) % 8];
  return Math.round(Math.hypot(dx, dz)) + ' m ' + k + ' de : ' + b.n + ' (x ' + Math.round(x) + ', z ' + Math.round(z) + ')';
}
function construireIci() {
  const i = CIL.ici;
  if (i) feuilleIdee({ mode: 'nouveau', lieu: lieuIle(i.x, i.z) }, true);
}
function ouvrirBatIle(b) {
  const page = 'index.html',
    it = PAGE === page && parCle(b.m);
  feuilleM(b.n, c => {
    const v = vignetteDe(page + '|' + b.m);
    if (v) {
      const im = cree('img', 'mmimage');
      im.src = v;
      im.alt = '';
      c.appendChild(im);
    }
    if (it || PAGE !== page)
      c.appendChild(btnAcc('idvoir', () => {
        fermerM();
        pleinIle(false);
        if (!it) return allerA(page, 'm=' + encodeURIComponent(b.m));
        fermerAccueil();
        ouvrirModele(it, { recentrer: true });
      }, ico('cube'), cree('span', '', 'Voir en 3D')));
    c.appendChild(btnAcc('idretoucher', () => feuilleIdee({ mode: 'retoucher', ref: b.m, nom: b.n, lieu: '' }, true), ico('micro'), cree('span', '', 'Dire quoi changer')));
  });
}
function toucherIle(px, py) {
  const q = viserIle(px, py);
  if (!q) return;
  if (q.bat) return ouvrirBatIle(q.bat);
  poserIci(q.sol);
}
// « + Construire ici » : devant le Hall au départ, puis là où l'on touche
function poserIci(sol) {
  if (!CIL.ici) {
    CIL.ici = { n: '+ Construire ici', el: btnAcc('ilici', construireIci, cree('span', '', '+ Construire ici')) };
    CIL.boite.appendChild(CIL.ici.el);
  }
  [CIL.ici.x, CIL.ici.y, CIL.ici.z] = sol;
  salirIle();
}
// ---------------------------------------------------------------- les gestes
function borner() {
  CIL.d = Math.max(CIL_D[0], Math.min(CIL_D[1], CIL.d));
  CIL.el = Math.max(14, Math.min(82, CIL.el));
  const r = Math.hypot(CIL.x, CIL.z),
    m = CARTE_ILE.rayon * 0.85;
  if (r > m) {
    CIL.x *= m / r;
    CIL.z *= m / r;
  }
}
function gestesIle(cv2) {
  const ou = e => {
    const r = cv2.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const milieu = () => {
    const [a, b] = [...CIL.pt.values()];
    return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, l: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) };
  };
  cv2.addEventListener('pointerdown', e => {
    CIL.pt.set(e.pointerId, ou(e));
    try {
      cv2.setPointerCapture(e.pointerId);
    } catch (_) {}
    if (CIL.pt.size === 1) CIL.geste = { x: ou(e)[0], y: ou(e)[1], bouge: false, t: e.timeStamp };
    else if (CIL.pt.size === 2) CIL.geste = { deux: milieu(), bouge: true };
  });
  cv2.addEventListener('pointermove', e => {
    if (!CIL.pt.has(e.pointerId) || !CIL.geste) return;
    const av = CIL.pt.get(e.pointerId),
      p = ou(e);
    CIL.pt.set(e.pointerId, p);
    const g = CIL.geste;
    if (g.deux && CIL.pt.size >= 2) {
      const m = milieu(),
        k = (CIL.d * 0.9) / CIL.boite.clientHeight,
        a = (CIL.az * Math.PI) / 180,
        dx = (m.x - g.deux.x) * k,
        dy = (m.y - g.deux.y) * k;
      CIL.x -= Math.cos(a) * dx + Math.sin(a) * dy;
      CIL.z -= -Math.sin(a) * dx + Math.cos(a) * dy;
      CIL.d *= g.deux.l / m.l;
      g.deux = m;
    } else if (!g.deux) {
      if (!g.bouge && Math.hypot(p[0] - g.x, p[1] - g.y) < 8) return;
      g.bouge = true;
      CIL.az -= (p[0] - av[0]) * 0.45;
      if (CIL.plein || e.pointerType === 'mouse') CIL.el += (p[1] - av[1]) * 0.3;
    }
    borner();
    salirIle();
  });
  const fin = e => {
    if (!CIL.pt.delete(e.pointerId)) return;
    const g = CIL.geste;
    if (CIL.pt.size) return;
    CIL.geste = null;
    CIL.tape = e.type === 'pointerup' && g && !g.bouge && e.timeStamp - g.t < 600 ? g : null;
  };
  cv2.addEventListener('pointerup', fin);
  cv2.addEventListener('pointercancel', fin);
  // (au clic, pas au lâcher : le clic qui suit le lâcher tomberait sur le fond de la feuille et la refermerait)
  cv2.addEventListener('click', () => {
    const g = CIL.tape;
    CIL.tape = null;
    if (g) toucherIle(g.x, g.y);
  });
  // deux doigts : jamais le zoom de la page ; la souris : la molette (en plein écran)
  cv2.addEventListener('touchmove', e => e.touches.length > 1 && e.cancelable && e.preventDefault(), { passive: false });
  cv2.addEventListener('wheel', e => {
    if (!CIL.plein) return;
    e.preventDefault();
    CIL.d *= Math.exp(e.deltaY * 0.001);
    borner();
    salirIle();
  }, { passive: false });
}
// ---------------------------------------------------------------- la boîte, sur l'accueil et en plein écran
function faireIle() {
  const d = (CIL.boite = cree('div'));
  d.id = 'acarte';
  if (!CARTE_ILE) return;
  const c = cree('canvas');
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', 'La carte de l’île : un doigt pour tourner, deux doigts pour zoomer, toucher un bâtiment pour l’ouvrir');
  d.appendChild(c);
  try {
    CIL.r = new THREE.WebGLRenderer({ canvas: c, antialias: true });
  } catch (e) {
    d.appendChild(cree('p', 'avide', 'Ce navigateur n’affiche pas la carte en 3D.'));
    return;
  }
  CIL.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  // le téléphone a repris la mémoire de la carte : on la refait à la prochaine ouverture de l'accueil
  c.addEventListener('webglcontextlost', () => {
    pleinIle(false);
    CIL.r = null;
    CIL.boite = CIL.ici = null;
    CIL.bats = [];
    if (accOuvert() && ACC.page === 'accueil') setTimeout(rafraichirAcc, 300);
  });
  CIL.sc = new THREE.Scene();
  CIL.sc.background = new THREE.Color(0xa9d3ec);
  CIL.sc.add(new THREE.HemisphereLight(0xe8f2ff, 0x8c9478, 0.62));
  const s = new THREE.DirectionalLight(0xfff0d2, 0.62);
  s.position.set(-50, 70, -60);
  CIL.sc.add(s);
  CIL.cam = new THREE.PerspectiveCamera(38, 1.7, 1, 4000);
  CIL.d = 620;
  faireSolIle();
  CIL.bats = CARTE_ILE.bats.map(b => {
    const el = cree('span', 'iletiq', b.n);
    el.style.visibility = 'hidden';
    d.appendChild(el);
    return Object.assign({}, b, { y: hauteurIle(b.x, b.z), el });
  });
  const [lx, lz] = [-70, -140];
  poserIci([lx, hauteurIle(lx, lz), lz]);
  const f = btnAcc('ilferme', () => pleinIle(false), ico('fermer'));
  f.setAttribute('aria-label', 'Quitter le plein écran');
  d.append(cree('span', 'ilaide', 'Tourne · zoome · touche'), f);
  gestesIle(c);
  new ResizeObserver(tailleIle).observe(d);
  // les bâtiments : après l'accueil, et après le modèle du démarrage
  setTimeout(remplirIle, 400);
}
function pleinIle(v) {
  if (CIL.plein === v || !CIL.boite) return;
  CIL.plein = v;
  // un écran debout est étroit : on recule, puis on revient
  CIL.d *= v ? 1.7 : 1 / 1.7;
  borner();
  document.body.classList.toggle('ilplein', v);
  if (!v) return rafraichirAcc();
  $('#accueil').appendChild(CIL.boite);
  tailleIle();
}
function blocCarte(g) {
  sectionAcc(g, 'La carte de l’île', 'Plein écran', () => pleinIle(true), 'aplein');
  if (!CIL.boite) faireIle();
  if (CIL.plein) return;
  g.appendChild(CIL.boite);
  salirIle();
}
