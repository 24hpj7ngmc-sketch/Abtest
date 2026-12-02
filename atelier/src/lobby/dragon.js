// [lobby/dragon.js] (V17.5, demande de Frédéric : « le faire voler autour de l'île… qui vole au milieu, qui descende, qui monte, qui fasse des trucs stylés dans le ciel », « drôle de pouvoir lui tirer dessus… pas de barre de vie, juste les pop »)
// Le dragon du dessinateur (« dragon, type feu, tête 2 », MODELS['cel.dragon'], gfx/models/dragon.js) vole dans le ciel de l'île, sans fin, sur un circuit fermé :
// un grand tour au-dessus de l'île, une descente qui rase les arbres et sa remontée, un passage au-dessus du milieu du village, une vrille montante (un tour un quart), puis il redescend en planant.
// Le circuit : des balises (place, hauteur au-dessus du sol) reliées par une courbe lisse (Catmull-Rom fermée), recoupée en points espacés de 1 m. Il tourne autour du village,
// suit le relief (jamais à moins de 36 m du sol du village, de 11 m ailleurs) et il est retracé quand l'île grandit (RI). Il plonge plus vite qu'il ne monte.
// La place du dragon ne dépend que de l'heure du téléphone : tous les joueurs d'un salon le voient donc au même endroit, à leur différence d'horloge près, sans rien envoyer
// sur le réseau. (Si quelqu'un remodèle le relief à la pelle sous son passage, le circuit ne le sait qu'au prochain chargement.)
// Le corps suit la trace de la tête : la nuque est sur le circuit, chaque anneau du modèle (chaîne anneau1 … anneau16) est couché le long du circuit, là où la tête est passée ;
// l'ondulation du modèle (K.pose) s'ajoute par-dessus, adoucie (DRG.vague). Ni ombre ni collision : on ne peut pas monter dessus.
// On peut le toucher (lobby/combat.js : les tirs seulement, pas les zones au sol) : drgCibles() donne neuf cylindres le long du corps (un peu plus larges que lui : il est loin). Il n'a ni vie ni barre : un coup fait le X
// du viseur et le chiffre (cbTouche), des étincelles, et il frémit un instant. Un coup dans la tête compte comme un tir dans la tête.
// window.__nodragon : pas de dragon (les pages de test le coupent par défaut : il passerait devant le viseur des tests de tir) ; window.__drgT : l'heure imposée, en secondes (tests).
const DRG = {
  g: null, // l'exemplaire affiché
  sc: 2, // sa taille (le modèle fait 18 m : 36 m dans le ciel, pour qu'on le voie bien du village)
  v: 14, // sa vitesse à plat, en m/s
  vague: 0.45, // la part gardée de l'ondulation du corps du modèle (entière, la queue fouette à 12 m de sa trace : en vol il file droit)
  ri: 0, // le rayon de l'île quand le circuit a été tracé (elle grandit : le relief change, on le retrace)
  P: null, // les points du circuit, tous les ds mètres : [x, y, z, x, y, z, …]
  T: null, // l'heure de passage à chaque point, en secondes depuis le début du tour
  n: 0,
  ds: 1,
  per: 0, // la durée d'un tour
  s: 0, // où en est la nuque sur le circuit, en mètres
  cib: [], // ses cylindres de touche du moment
  fr: 0, // l'heure (performance.now) du dernier coup reçu : il frémit
  nb: 0 // les coups reçus depuis le chargement (tests)
};
const drgOn = () => !window.__nodragon;
// le sol sous un point, pris large (le plus haut dans un rayon de 6 m) : le circuit passe au-dessus des bosses
function drgSol(x, z) {
  let h = hAt(x, z);
  for (let i = 0; i < 4; i++) h = Math.max(h, hAt(x + (i < 2 ? (i ? 6 : -6) : 0), z + (i < 2 ? 0 : i > 2 ? 6 : -6)));
  return h;
}
// les balises du circuit : [x, y, z], la hauteur déjà posée sur le relief. Il tourne autour du VILLAGE (parcelles à 30 et 58 m du centre, portails à 46 m), pas du bord de
// l'île (elle fait 126 à 236 m de rayon : au bord, on ne le verrait plus du village). Tout tient à moins de 105 m du centre, donc au-dessus de l'île à toute évolution.
// Les balises sont espacées assez régulièrement (15 à 45 m, 7 m dans la vrille avec des balises d'approche) : sinon la courbe fait une boucle en entrant dans la vrille.
function drgBalises() {
  const zc = -88, // le centre de la vrille (rayon 15 m), derrière les portails
    pol = (a, r) => [Math.sin((a * Math.PI) / 180) * r, Math.cos((a * Math.PI) / 180) * r],
    B = [
      [-152, 84, 40],
      [-135, 80, 34],
      [-112, 82, 22], // il descend…
      [-92, 84, 14], // … et rase les arbres, juste hors du village
      [-72, 84, 13],
      [-52, 82, 24], // il remonte
      [-30, 78, 40],
      [-5, 76, 48],
      [18, 56, 46] // il vire vers le village
    ].map(q => {
      const c = pol(q[0], q[1]);
      return [c[0], drgSol(c[0], c[1]) + q[2], c[1]];
    });
  // au-dessus du milieu (le Hall des héros : sa flèche reste dessous), puis des portails, puis l'approche de la vrille
  for (const q of [
    [8, 42, 28],
    [5, 42, 0],
    [9, 42, -26],
    [12.5, 40, -48],
    [14.5, 38, -62],
    [15, 36, -75]
  ])
    B.push([q[0], drgSol(q[0], q[2]) + q[1], q[2]]);
  // la vrille : un tour un quart en montant, sur une seule hauteur de sol (le plus haut sous elle) ; puis deux balises de sortie
  let sol = 0;
  for (let i = 0; i < 12; i++) sol = Math.max(sol, drgSol(15 * Math.cos(i * 0.5236), zc - 15 * Math.sin(i * 0.5236)));
  for (let i = 0; i <= 15; i++) {
    const b = (i * 30 * Math.PI) / 180;
    B.push([15 * Math.cos(b), sol + 36 + i * 1.7, zc - 15 * Math.sin(b)]);
  }
  B.push([-9, sol + 61, zc - 13.5], [-22, sol + 56, zc - 5]);
  return B;
}
// trace le circuit sur le relief actuel de l'île
function drgChemin() {
  const B = drgBalises(),
    nb = B.length,
    cr = (a, b, c, d, u) =>
      0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u),
    D = [];
  for (let i = 0; i < nb; i++) {
    const a = B[(i + nb - 1) % nb],
      b = B[i],
      c = B[(i + 1) % nb],
      d = B[(i + 2) % nb];
    for (let j = 0; j < 24; j++) {
      const u = j / 24;
      D.push([cr(a[0], b[0], c[0], d[0], u), cr(a[1], b[1], c[1], d[1], u), cr(a[2], b[2], c[2], d[2], u)]);
    }
  }
  // jamais trop bas : 38 m au-dessus du sol du village (le plus haut bâtiment, le Hall des héros au niveau 6, fait 29 m), 11 m ailleurs (les arbres) ; puis la hauteur est lissée, deux fois
  const N = D.length,
    bas = (q, m) => drgSol(q[0], q[2]) + (Math.hypot(q[0], q[2]) < 76 ? 38 : 11) - m,
    lisse = w => {
      const Y = D.map(q => q[1]);
      for (let i = 0; i < N; i++) {
        let t = 0;
        for (let j = -w; j <= w; j++) t += Y[(i + j + N) % N];
        D[i][1] = t / (2 * w + 1);
      }
    };
  for (const q of D) q[1] = Math.max(q[1], bas(q, 0));
  lisse(7);
  for (const q of D) q[1] = Math.max(q[1], bas(q, 2));
  lisse(3);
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
  if (DRG.ri !== RI || !DRG.P) drgChemin();
  const g = DRG.g,
    now = window.__drgT !== undefined ? window.__drgT : Date.now() / 1000,
    s = (DRG.s = drgArc(now)),
    l = 0.95 * DRG.sc,
    nd = g.userData.nodes,
    fr = Math.max(0, 1 - (performance.now() - DRG.fr) / 450);
  g.visible = true;
  // la vague du modèle, un peu plus vive qu'au repos (il « pousse » sur l'air) ; il frémit quand on le touche
  K.pose(g, (now % 3600) * 1.33, 0, 1 + 0.7 * fr);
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
  // les cylindres de touche : la tête, puis un anneau sur deux, là où il est vraiment (la matrice de l'anneau, celle de la dernière image ; sinon sa place sur la trace)
  const C = DRG.cib;
  C.length = 0;
  const t = drgPt(s + 1.7 * DRG.sc),
    rt = 1.3 * DRG.sc;
  C.push({ k: 'dra', ref: DRG, id: '', x: t[0], y: t[1] - rt, z: t[2], r: rt, h: 2 * rt, tete: 0.01 });
  for (let k = 2; k <= 16; k += 2) {
    const q = nd['anneau' + k],
      e = q && q.matrixWorld && q.matrixWorld.elements,
      vu = e && e[15] === 1 && Math.hypot(e[12] - p[0], e[13] - p[1], e[14] - p[2]) < 20 * DRG.sc,
      c = vu ? [e[12], e[13], e[14]] : drgPt(s - (k - 1) * l),
      r = (1.15 - 0.025 * k) * DRG.sc;
    C.push({ k: 'dra', ref: DRG, id: '', x: c[0], y: c[1] - r, z: c[2], r, h: 2 * r, tete: 0 });
  }
}
// ses cylindres de touche (vide s'il n'est pas là)
const drgCibles = () => (drgOn() && DRG.g ? DRG.cib : []);
// un coup reçu (lobby/combat.js, cbHurt) : des étincelles, il frémit ; pas de vie
function drgHurt(g, dmg, el, o) {
  cbBurst(g.x, g.y + g.h * 0.5, g.z, el, o && o.crit ? 8 : 5, 0.9);
  DRG.fr = performance.now();
  DRG.nb++;
}
