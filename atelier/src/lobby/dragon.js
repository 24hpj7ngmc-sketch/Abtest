// [lobby/dragon.js] (V17.5, demande de Frédéric : « le faire voler autour de l'île… qui vole au milieu, qui descende, qui monte, qui fasse des trucs stylés dans le ciel », « drôle de pouvoir lui tirer dessus… pas de barre de vie, juste les pop » ; V17.6 : « On peut le rendre 20x plus gros ? » → un colosse)
// Le dragon du dessinateur (« dragon, type feu, tête 2 », MODELS['cel.dragon'], gfx/models/dragon.js) vole dans le ciel de l'île, sans fin, sur un circuit fermé.
// (V17.6) C'est un colosse : 720 m de long, trois fois la largeur de la plus petite île. Son circuit : un grand tour AUTOUR de l'île (un cercle de 300 m de rayon, au large de
// la plus grande île), où il descend près de la mer de nuages puis remonte ; puis une boucle plus serrée (150 m de rayon) qui plonge, passe AU-DESSUS DU MILIEU du village,
// au plus bas (c'est là qu'on peut le toucher : contre lui les tirs portent trois fois plus loin, DRG.portee), et remonte en spirale jusqu'au point de départ. Le corps, plus long que la boucle n'est large, s'y enroule.
// Il suit le relief (son ventre reste au-dessus des bâtiments) et le circuit est retracé quand l'île grandit (RI). Il plonge plus vite qu'il ne monte.
// La place du dragon ne dépend que de l'heure du téléphone : tous les joueurs d'un salon le voient donc au même endroit, à leur différence d'horloge près, sans rien envoyer
// sur le réseau. (Si quelqu'un remodèle le relief à la pelle sous son passage, le circuit ne le sait qu'au prochain chargement.)
// Le corps suit la trace de la tête : la nuque est sur le circuit, chaque anneau du modèle (chaîne anneau1 … anneau16) est couché le long du circuit, là où la tête est passée ;
// l'ondulation du modèle (K.pose) s'ajoute par-dessus, adoucie et ralentie (DRG.vague, DRG.bat). Ni ombre ni collision : on ne peut pas monter dessus.
// On peut le toucher (lobby/combat.js : les tirs seulement, pas les zones au sol) : drgCibles() donne neuf boules le long du corps. Il n'a ni vie ni barre : un coup fait le X
// du viseur et le chiffre (cbTouche), des étincelles, et il frémit un instant. Un coup dans la tête compte comme un tir dans la tête.
// window.__nodragon : pas de dragon (les pages de test le coupent par défaut : il passerait devant le viseur des tests de tir) ; window.__drgT : l'heure imposée, en secondes (tests).
const DRG = {
  g: null, // l'exemplaire affiché
  sc: 40, // sa taille (le modèle fait 18 m : 720 m dans le ciel ; V17.5 : 2, soit 36 m)
  v: 60, // sa vitesse à plat, en m/s (il met une dizaine de secondes à passer)
  vague: 0.35, // la part gardée de l'ondulation du corps du modèle
  bat: 0.35, // la vitesse de ses animations (un colosse bouge lentement)
  R: 300, // le rayon du grand tour autour de l'île (au moins ; il passe à 64 m au large de l'île si elle est plus grande : 300 m à la 6e évolution) ; la boucle du milieu fait la moitié
  portee: 3, // les tirs portent trois fois plus loin contre lui (153 m au lieu de 51 : il est si gros qu'il passe haut ; lobby/combat.js, cbRay)
  ri: 0, // le rayon de l'île quand le circuit a été tracé (elle grandit : le relief change, on le retrace)
  toits: [], // (ménage du 09/12) les toits du village quand le circuit a été tracé (drgToits) ; un bâtiment posé, rangé ou monté de niveau : on le retrace
  cle: '',
  k: 0,
  P: null, // les points du circuit, tous les ds mètres : [x, y, z, x, y, z, …]
  T: null, // l'heure de passage à chaque point, en secondes depuis le début du tour
  n: 0,
  ds: 1,
  per: 0, // la durée d'un tour
  s: 0, // où en est la nuque sur le circuit, en mètres
  cib: [], // ses boules de touche du moment
  fr: 0, // l'heure (performance.now) du dernier coup reçu : il frémit
  nb: 0 // les coups reçus depuis le chargement (tests)
};
const drgOn = () => !window.__nodragon;
// le sol sous un point, pris large (le plus haut dans un rayon de 30 m : son corps en fait 27) ; hors de l'île : 0
function drgSol(x, z) {
  if (Math.hypot(x, z) > RI + 30) return 0;
  let h = hAt(x, z);
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236,
      r = i % 2 ? 30 : 15;
    h = Math.max(h, hAt(x + Math.cos(a) * r, z + Math.sin(a) * r));
  }
  return h;
}
// (ménage du 09/12) les toits du village : [x, z, rayon, hauteur du toit] de chaque bâtiment affiché (les géants montent jusqu'à 83 m : le Hall des héros au niveau 6)
function drgToits() {
  const T = [];
  for (const B of save.vil) {
    const g = vilV.get(B.id),
      pr = g && g.userData.m && g.userData.m.userData.prep;
    if (pr && pr.max) T.push([B.x, B.z, rOf(B), g.position.y + pr.max[1] * (pr.scale || 1) * kOf(B)]);
  }
  return T;
}
const drgCle = T => T.map(q => q.map(v => Math.round(v)).join(',')).join(';');
// jusqu'où la trace peut descendre au-dessus d'un point : 95 m au-dessus du sol de l'île (ses pattes pendent 58 m sous la trace, son ventre 27 m), 70 m au large
// (la mer de nuages est à −34 m, ses nuages et les îlots plus haut) ; (ménage du 09/12) au-dessus d'un bâtiment et 40 m autour, ses pattes passent 8 m au-dessus
// de son toit (toit + 66 m) : avant, les géants (jusqu'à 83 m) passaient au travers de ses pattes
function drgBas(x, z, T = DRG.toits) {
  let b = Math.hypot(x, z) > RI + 30 ? 70 : drgSol(x, z) + 95;
  for (const q of T || []) if (Math.hypot(x - q[0], z - q[1]) < q[2] + 40) b = Math.max(b, q[3] + 66);
  return b;
}
// trace le circuit sur le relief actuel de l'île : le grand tour puis la boucle du milieu, un point tous les 4 m environ
function drgChemin() {
  DRG.toits = drgToits(); // (ménage du 09/12) les toits du village : la trace passe au-dessus (drgBas)
  DRG.cle = drgCle(DRG.toits);
  const R = Math.max(DRG.R, RI + 64), // (géants) au large de l'île, quelle que soit sa taille
    aT = (-120 * Math.PI) / 180, // là où les deux cercles se touchent : au sud-ouest, au large
    D = [],
    haut = 220,
    milieu = drgBas(0, 0) + 2;
  // le grand tour : de 220 m au point de départ à 80 m de l'autre côté, avec une houle
  for (let i = 0, n = Math.round((2 * Math.PI * R) / 4); i < n; i++) {
    const u = (i / n) * 2 * Math.PI,
      a = aT + u;
    D.push([Math.sin(a) * R, 150 + 70 * Math.cos(u) + 14 * Math.sin(3 * u) * Math.sin(u / 2), Math.cos(a) * R]);
  }
  // la boucle du milieu (elle passe par le centre de l'île, en face de son point de départ) : il plonge jusqu'au-dessus du village, puis remonte
  for (let i = 0, n = Math.round((Math.PI * R) / 4); i < n; i++) {
    const u = (i / n) * 2 * Math.PI,
      a = aT + u;
    D.push([
      (Math.sin(aT) + Math.sin(a)) * R * 0.5,
      milieu + (haut - milieu) * (0.5 + 0.5 * Math.cos(u)),
      (Math.cos(aT) + Math.cos(a)) * R * 0.5
    ]);
  }
  // jamais trop bas (drgBas) ; puis la hauteur est lissée, deux fois
  const N = D.length,
    lisse = w => {
      const Y = D.map(q => q[1]);
      for (let i = 0; i < N; i++) {
        let t = 0;
        for (let j = -w; j <= w; j++) t += Y[(i + j + N) % N];
        D[i][1] = t / (2 * w + 1);
      }
    };
  for (const q of D) q[1] = Math.max(q[1], drgBas(q[0], q[2]));
  lisse(12);
  for (const q of D) q[1] = Math.max(q[1], drgBas(q[0], q[2]) - 3);
  lisse(5);
  // la longueur, puis des points à pas régulier
  const cum = [0];
  for (let i = 0; i < D.length; i++) {
    const p = D[i],
      q = D[(i + 1) % D.length];
    cum.push(cum[i] + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]));
  }
  const tot = cum[D.length],
    n = Math.round(tot),
    ds = tot / n,
    P = new Float32Array(n * 3);
  for (let i = 0, k = 0; i < n; i++) {
    const s = i * ds;
    while (cum[k + 1] < s) k++;
    const f = (s - cum[k]) / (cum[k + 1] - cum[k] || 1),
      p = D[k],
      q = D[(k + 1) % D.length];
    P[i * 3] = p[0] + (q[0] - p[0]) * f;
    P[i * 3 + 1] = p[1] + (q[1] - p[1]) * f;
    P[i * 3 + 2] = p[2] + (q[2] - p[2]) * f;
  }
  // l'heure de passage : il plonge plus vite (jusqu'à × 1,5) qu'il ne monte (jusqu'à × 0,7)
  const T = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) {
    const a = ((i + n - 2) % n) * 3,
      b = ((i + 2) % n) * 3,
      ty = (P[b + 1] - P[a + 1]) / (4 * ds);
    T[i + 1] = T[i] + ds / (DRG.v * Math.max(0.7, Math.min(1.5, 1 - 0.6 * ty)));
  }
  Object.assign(DRG, { ri: RI, P, T, n, ds, per: T[n] });
}
// le point du circuit à s mètres du départ (s peut dépasser le tour ou être négatif)
function drgPt(s) {
  const n = DRG.n,
    P = DRG.P,
    u = (((s / DRG.ds) % n) + n) % n,
    i = Math.floor(u),
    f = u - i,
    a = i * 3,
    b = ((i + 1) % n) * 3;
  return [P[a] + (P[b] - P[a]) * f, P[a + 1] + (P[b + 1] - P[a + 1]) * f, P[a + 2] + (P[b + 2] - P[a + 2]) * f];
}
// où est la nuque à l'heure t (secondes) : en mètres depuis le départ du circuit
function drgArc(t) {
  const T = DRG.T,
    u = ((t % DRG.per) + DRG.per) % DRG.per;
  let a = 0,
    b = DRG.n;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (T[m] <= u) a = m;
    else b = m;
  }
  return (a + (u - T[a]) / (T[a + 1] - T[a] || 1)) * DRG.ds;
}
// l'orientation du circuit à s mètres : une matrice 3 × 3 (lignes) = lacet (autour de Y) puis tangage (autour de X), l'avant du modèle (+Z) le long du circuit ; et les deux angles
function drgRep(s) {
  const p = drgPt(s - 1.5),
    q = drgPt(s + 1.5),
    l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1,
    ty = (q[1] - p[1]) / l,
    la = Math.atan2(q[0] - p[0], q[2] - p[2]),
    ta = -Math.asin(Math.max(-1, Math.min(1, ty))),
    c = Math.cos(la),
    sn = Math.sin(la),
    ct = Math.cos(ta),
    st = Math.sin(ta);
  return { la, ta, m: [c, sn * st, sn * ct, 0, ct, -st, -sn, c * st, c * ct] };
}
function drgFaire() {
  const g = (DRG.g = mdlOf('cel.dragon', {}, 'ciel', { cast: false, recv: false }));
  g.scale.setScalar(DRG.sc);
  g.rotation.order = 'YXZ';
  lob.add(g);
}
// chaque image de l'île (lobby/boucle.js)
function drgTick() {
  if (!drgOn()) {
    if (DRG.g) DRG.g.visible = false;
    DRG.cib.length = 0;
    return;
  }
  if (!DRG.g) drgFaire();
  if (DRG.ri !== RI || !DRG.P || (++DRG.k % 120 === 0 && drgCle(drgToits()) !== DRG.cle)) drgChemin();
  const g = DRG.g,
    now = window.__drgT !== undefined ? window.__drgT : Date.now() / 1000,
    s = (DRG.s = drgArc(now)),
    l = 0.95 * DRG.sc,
    nd = g.userData.nodes,
    fr = Math.max(0, 1 - (performance.now() - DRG.fr) / 450);
  g.visible = true;
  // les animations du modèle, ralenties (DRG.bat) ; il frémit quand on le touche
  K.pose(g, (now % 3600) * DRG.bat, 0, 1 + 0.7 * fr);
  const p = drgPt(s),
    R0 = drgRep(s + 2 * DRG.sc);
  g.position.set(p[0], p[1], p[2]);
  g.rotation.set(R0.ta, R0.la, 0);
  // chaque anneau le long du circuit : sa rotation par rapport au précédent = (repère du précédent)ᵀ × (son repère), relue en angles X, Y, Z
  let A = R0.m;
  for (let k = 1; k <= 16; k++) {
    const q = nd['anneau' + k];
    if (!q) break;
    const B = drgRep(s - (k - 0.5) * l).m,
      m02 = A[0] * B[2] + A[3] * B[5] + A[6] * B[8],
      m12 = A[1] * B[2] + A[4] * B[5] + A[7] * B[8],
      m22 = A[2] * B[2] + A[5] * B[5] + A[8] * B[8],
      m00 = A[0] * B[0] + A[3] * B[3] + A[6] * B[6],
      m01 = A[0] * B[1] + A[3] * B[4] + A[6] * B[7];
    q.rotation.x = q.rotation.x * DRG.vague + Math.atan2(-m12, m22);
    q.rotation.y = q.rotation.y * DRG.vague + Math.asin(Math.max(-1, Math.min(1, m02)));
    q.rotation.z = Math.atan2(-m01, m00);
    A = B;
  }
  // les boules de touche : la tête, puis un anneau sur deux, là où il est vraiment (la matrice de l'anneau, celle de la dernière image ; sinon sa place sur la trace) ;
  // un peu plus larges que lui (le corps fait 0,68 de rayon au plus gros, la tête 0,8)
  const C = DRG.cib;
  C.length = 0;
  const t = drgPt(s + 1.7 * DRG.sc),
    rt = DRG.sc;
  C.push({ k: 'dra', ref: DRG, id: '', x: t[0], y: t[1] - rt, z: t[2], r: rt, h: 2 * rt, tete: 0.01 });
  for (let k = 2; k <= 16; k += 2) {
    const q = nd['anneau' + k],
      e = q && q.matrixWorld && q.matrixWorld.elements,
      vu = e && e[15] === 1 && Math.hypot(e[12] - p[0], e[13] - p[1], e[14] - p[2]) < 20 * DRG.sc,
      c = vu ? [e[12], e[13], e[14]] : drgPt(s - (k - 1) * l),
      r = (0.95 - 0.035 * k) * DRG.sc;
    C.push({ k: 'dra', ref: DRG, id: '', x: c[0], y: c[1] - r, z: c[2], r, h: 2 * r, tete: 0 });
  }
}
// ses boules de touche (vide s'il n'est pas là)
const drgCibles = () => (drgOn() && DRG.g ? DRG.cib : []);
// là où un tir arrive sur une de ses boules : du côté du tireur (les étincelles et le chiffre s'y posent ; au centre ou au sommet, ils seraient cachés par son corps)
function drgImpact(g) {
  const e = cbEye(),
    c = [g.x, g.y + g.r, g.z],
    v = [e[0] - c[0], e[1] - c[1], e[2] - c[2]],
    f = Math.min(1, (g.r * 0.9) / (Math.hypot(v[0], v[1], v[2]) || 1));
  return [c[0] + v[0] * f, c[1] + v[1] * f, c[2] + v[2] * f];
}
// un coup reçu (lobby/combat.js, cbHurt) : des étincelles, il frémit ; pas de vie
function drgHurt(g, dmg, el, o) {
  if (g.ref && g.ref.gardien) return lcHurt(g, dmg, el, o); // (lot C) le gardien des nuages (lobby/gardien.js)
  if (g.ref !== DRG) return bebHurt(g, dmg, el, o); // (ressources) un bébé dragon (lobby/bebes.js)
  const p = drgImpact(g);
  cbBurst(p[0], p[1], p[2], el, o && o.crit ? 14 : 9, 1.6);
  DRG.fr = performance.now();
  DRG.nb++;
}
