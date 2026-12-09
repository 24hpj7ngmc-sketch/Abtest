// [lobby/yaller.js] « Y aller » (absence, V17.3, chantier Y) : le chemin d'ici à un bâtiment, qui évite les bâtiments et l'eau ; une traînée dorée au sol avec des points qui avancent, un point doré sur les deux cartes,
// l'annonce « En route vers l'Arsenal · 85 m » avec ✕. Pas de téléportation : on marche. Il s'arrête devant la porte (3 m) ou avec ✕, et se recalcule quand on s'écarte de plus de 4 m.
// Les départs : la bulle « Y ALLER › » de la grande carte (yaCarteTouche), le petit bouton yaBouton(cible) (lignes de panneaux, « Pendant ton absence »), l'action des annonces de pastilles, et le Guide (le chemin vers l'étape en cours, tout seul).
// Le réglage « Y aller : oui / non » (save.ya, absent = oui) est dans la page Paramètres de la carte (lobby/carte.js) : sur non, plus rien de tout cela.
// Fonctions partagées (contrat docs/ABSENCE-CONTRAT.md) : yaOn, yAller(cible), yAllerStop, yaBouton(cible) ; cible = { t: 'armes' } | { B } | { x, z, nom }.
const YA = {
  on: false, // un guidage est en cours
  mode: '', // 'manuel' (carte, bouton, annonce) ou 'guide' (le Guide l'a lancé tout seul)
  cible: null, // ce qu'on a demandé (pour retrouver le but si le bâtiment bouge)
  but: null, // [x, z] devant la porte
  nom: '', // « Arsenal »
  art: '', // « l'Arsenal »
  pts: null, // le chemin : Float32Array [x, z, x, z…], un point tous les `pas` mètres
  n: 0,
  pas: 1,
  L: 0, // sa longueur
  k: 0, // le point le plus proche du joueur
  d: 0, // à quelle distance du chemin est le joueur
  yc: null, // la hauteur du sol sous le chemin (refaite avec la traînée)
  ctx: '',
  gp: null, // le point du Guide déjà donné
  t: 0, // le temps des points qui avancent
  tU: 0, // dernière mise à jour (10 par seconde)
  tRec: 0, // dernier calcul du chemin
  tSig: 0,
  tRub: 0,
  sig: '',
  ann: -1, // la distance affichée dans l'annonce (par pas de 5 m)
  sel: null, // le bâtiment choisi sur la grande carte : { x, z, nom, cible }
  ms: 0, // la durée du dernier calcul (ms), pour les tests
  nCalc: 0, // combien de chemins ont été calculés
  g: null // la traînée et les points (créés à la première fois)
};
const YAPENTE = 1.25, // pente (m de haut par m) au-delà de laquelle on ne marche pas
  YAFIN = 3, // on est arrivé à 3 m du but
  YAECART = 4, // au-delà de 4 m du chemin, on le recalcule
  YAMAXP = 700, // points du chemin au plus
  YAND = 90, // points qui avancent au plus
  YAREG = new Map(), // les cibles des boutons « Y aller › » donnés (data-ya = le numéro), les plus vieilles oubliées
  yaOn = () => save.ya !== false,
  yaJeu = () => !!jeuOuvert(),
  yaPeut = () => yaOn() && LB.on && !yaJeu() && !flying() && !VITRINE.ouverte,
  yaContexte = () => (VISIT.on ? 'v' : 'h') + (CREW.on ? 'o' : '') + (CREW.code || '');
// ---- les noms : « Arsenal » (le lexique), « l'Arsenal » après « vers »
function yaNomB(B) {
  const C = CAT[B.t];
  if (B.t === 'maison' && B.o && typeof crewMaisonNom === 'function') {
    const n = 'Maison de ' + crewMaisonNom(B);
    return { nom: n, art: 'la ' + n };
  }
  if (B.t === 'armes') return { nom: 'Arsenal', art: 'l’Arsenal' };
  const n = C.n,
    a = typeof ART === 'object' && ART[B.t] ? ART[B.t].replace(/^./, c => c.toLowerCase()) : n;
  return { nom: n, art: a };
}
// ---- le but : devant la porte du bâtiment (comme la colonne de lumière du Guide)
function yaPorte(B) {
  const g = vilV.get(B.id),
    u = CAT[B.t].fix && g && g.userData;
  return u && u.porte ? vilMonde(B, u.porte[0], u.porte[1] + 0.6) : gDoor(B);
}
// cible → { but: [x, z], nom, art, B } ou null
function yaCible(c) {
  if (!c || typeof c !== 'object') return null;
  let B = null;
  if (c.B) B = save.vil.includes(c.B) ? c.B : null;
  else if (c.t) B = save.vil.find(o => o.t === c.t && !o.o) || null;
  else if (Number.isFinite(c.x) && Number.isFinite(c.z)) {
    const n = String(c.nom || 'là-bas');
    return { but: [c.x, c.z], nom: n, art: n, B: null, col: c.col };
  } else return null;
  if (!B) return null;
  const n = yaNomB(B);
  return { but: yaPorte(B), nom: n.nom, art: n.art, B };
}
// ---- la grille : cases de 1 m autour du trajet ; interdites = bâtiments (leur rayon + 0,9 m), obstacles (arbres, poteaux, parvis des portails, rochers), eau, bord de l'île
function yaGrille(ax, az, bx, bz) {
  const m = 28,
    R = RI + 2,
    x0 = Math.max(-R, Math.min(ax, bx) - m),
    z0 = Math.max(-R, Math.min(az, bz) - m),
    x1 = Math.min(R, Math.max(ax, bx) + m),
    z1 = Math.min(R, Math.max(az, bz) + m),
    w = Math.max(2, Math.ceil(x1 - x0)),
    h = Math.max(2, Math.ceil(z1 - z0)),
    bl = new Uint8Array(w * h),
    hy = new Float32Array(w * h),
    lim = (RI - 2.4) * (RI - 2.4);
  for (let j = 0; j < h; j++) {
    const z = z0 + j + 0.5;
    for (let i = 0; i < w; i++) {
      const x = x0 + i + 0.5,
        q = i + j * w,
        y = hAt(x, z);
      hy[q] = y;
      if (x * x + z * z > lim || y < -0.7) bl[q] = 1;
    }
  }
  const poser = (cx, cz, r) => {
    const i0 = Math.max(0, Math.floor(cx - r - x0)),
      i1 = Math.min(w - 1, Math.ceil(cx + r - x0)),
      j0 = Math.max(0, Math.floor(cz - r - z0)),
      j1 = Math.min(h - 1, Math.ceil(cz + r - z0));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) if (Math.hypot(x0 + i + 0.5 - cx, z0 + j + 0.5 - cz) < r) bl[i + j * w] = 1;
  };
  for (const B of save.vil) {
    if (CAT[B.t].pass) continue;
    // (qualité) un bâtiment où l'on entre : ses murs sont dans lobCercles, plus bas ; un disque plein cachait la porte des géants (« Pas de chemin »)
    const g = CAT[B.t].fix && vilV.get(B.id);
    if (g && g.userData.cols) continue;
    poser(B.x, B.z, rOf(B) + 0.9);
  }
  // (citadelle) les remparts (sauf la porte) ; si l'on est sur le chemin de ronde, tout sauf le chemin de ronde
  {
    const haut = citHaut(LB.y),
      R = CIT.P.Rout + 1.5,
      i0 = Math.max(0, Math.floor(CIT.x - R - x0)),
      i1 = Math.min(w - 1, Math.ceil(CIT.x + R - x0)),
      j0 = Math.max(0, Math.floor(CIT.z - R - z0)),
      j1 = Math.min(h - 1, Math.ceil(CIT.z + R - z0));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) if (citGrille(x0 + i + 0.5, z0 + j + 0.5, haut)) bl[i + j * w] = 1;
  }
  for (const o of lobCercles(true)) poser(o[0], o[1], o[2] + (o.length > 3 ? 0.3 : 0.8)); // (citadelle) les piliers et le mobilier de la Citadelle : une marge plus mince, la cour est serrée
  return { x0, z0, w, h, bl, hy };
}
const yaCase = (G, x, z) => {
    const i = Math.floor(x - G.x0),
      j = Math.floor(z - G.z0);
    return i < 0 || j < 0 || i >= G.w || j >= G.h ? -1 : i + j * G.w;
  },
  yaLibre = (G, x, z) => {
    const q = yaCase(G, x, z);
    return q >= 0 && !G.bl[q];
  };
// la case libre la plus proche d'un point (en tournant autour, jusqu'à r cases) : [i, j] ou null
function yaProche(G, x, z, r) {
  const ci = Math.floor(x - G.x0),
    cj = Math.floor(z - G.z0);
  let best = null,
    bd = 1e9;
  for (let j = cj - r; j <= cj + r; j++)
    for (let i = ci - r; i <= ci + r; i++) {
      if (i < 0 || j < 0 || i >= G.w || j >= G.h || G.bl[i + j * G.w]) continue;
      const d = Math.hypot(G.x0 + i + 0.5 - x, G.z0 + j + 0.5 - z);
      if (d < bd) {
        bd = d;
        best = [i, j];
      }
    }
  return best;
}
// ---- A* à huit voisins, une pente trop raide ne se monte pas, une pente douce coûte un peu plus
function yaAstar(G, s, g) {
  const w = G.w,
    n = w * G.h,
    gs = new Float32Array(n).fill(1e9),
    par = new Int32Array(n).fill(-1),
    clos = new Uint8Array(n),
    ti = g[0] + g[1] * w,
    gi = g[0],
    gj = g[1],
    hq = [], // le tas : [f, case] à plat
    haut = a => {
      let i = hq.length / 2;
      hq.push(a[0], a[1]);
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (hq[p * 2] <= hq[i * 2]) break;
        [hq[p * 2], hq[i * 2]] = [hq[i * 2], hq[p * 2]];
        [hq[p * 2 + 1], hq[i * 2 + 1]] = [hq[i * 2 + 1], hq[p * 2 + 1]];
        i = p;
      }
    },
    bas = () => {
      const f = hq[0],
        c = hq[1],
        m = hq.length / 2 - 1;
      hq[0] = hq[m * 2];
      hq[1] = hq[m * 2 + 1];
      hq.length = m * 2;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1,
          r = l + 1;
        let b = i;
        if (l < m && hq[l * 2] < hq[b * 2]) b = l;
        if (r < m && hq[r * 2] < hq[b * 2]) b = r;
        if (b === i) break;
        [hq[b * 2], hq[i * 2]] = [hq[i * 2], hq[b * 2]];
        [hq[b * 2 + 1], hq[i * 2 + 1]] = [hq[i * 2 + 1], hq[b * 2 + 1]];
        i = b;
      }
      return [f, c];
    },
    hh = q => {
      const dx = Math.abs((q % w) - gi),
        dz = Math.abs(((q / w) | 0) - gj);
      return Math.max(dx, dz) + 0.4142 * Math.min(dx, dz);
    },
    D = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.4142],
      [1, -1, 1.4142],
      [-1, 1, 1.4142],
      [-1, -1, 1.4142]
    ],
    q0 = s[0] + s[1] * w;
  gs[q0] = 0;
  haut([hh(q0), q0]);
  while (hq.length) {
    const c = bas()[1];
    if (clos[c]) continue;
    if (c === ti) {
      const L = [];
      for (let q = c; q >= 0; q = par[q]) L.push(q);
      return L.reverse();
    }
    clos[c] = 1;
    const ci = c % w,
      cj = (c / w) | 0;
    for (const d of D) {
      const ni = ci + d[0],
        nj = cj + d[1];
      if (ni < 0 || nj < 0 || ni >= w || nj >= G.h) continue;
      const q = ni + nj * w;
      if (G.bl[q] || clos[q]) continue;
      if (d[2] > 1 && (G.bl[ni + cj * w] || G.bl[ci + nj * w])) continue; // pas de coin coupé
      const pente = Math.abs(G.hy[q] - G.hy[c]) / d[2];
      if (pente > YAPENTE) continue;
      const v = gs[c] + d[2] * (1 + 2.2 * pente);
      if (v < gs[q]) {
        gs[q] = v;
        par[q] = c;
        haut([v + hh(q), q]);
      }
    }
  }
  return null;
}
// de a à b en ligne droite sans case interdite ni pente raide
function yaVue(G, ax, az, bx, bz) {
  const l = Math.hypot(bx - ax, bz - az),
    n = Math.max(1, Math.ceil(l / 0.5));
  let pq = -1;
  for (let i = 0; i <= n; i++) {
    const q = yaCase(G, ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n);
    if (q < 0 || G.bl[q]) return false;
    if (pq >= 0 && q !== pq && Math.abs(G.hy[q] - G.hy[pq]) > YAPENTE * 1.5) return false;
    pq = q;
  }
  return true;
}
// le chemin de (ax, az) à (bx, bz) : { pts, n, pas, L } ou null (rien de lourd : une grille, un A*, quelques ms)
function yaTrace(ax, az, bx, bz) {
  const t0 = performance.now(),
    G = yaGrille(ax, az, bx, bz),
    s = yaProche(G, ax, az, 14),
    g = yaProche(G, bx, bz, 6);
  let res = null;
  if (s && g) {
    const L = yaAstar(G, s, g);
    if (L) {
      // les centres de case, puis tirés au plus court (on garde un coin quand la vue est coupée)
      let P = L.map(q => [G.x0 + (q % G.w) + 0.5, G.z0 + ((q / G.w) | 0) + 0.5]);
      const R = [[ax, az]];
      let a = [ax, az],
        i = 0;
      while (i < P.length) {
        let j = i;
        while (j + 1 < P.length && yaVue(G, a[0], a[1], P[j + 1][0], P[j + 1][1])) j++;
        // a n'est peut-être pas libre (le joueur dans l'emprise d'un bâtiment) : on avance d'au moins un point
        R.push(P[j]);
        a = P[j];
        i = j + 1;
      }
      R.push([bx, bz]);
      // un arrondi (Chaikin) pour que le chemin ne soit pas anguleux, gardé seulement s'il reste sur des cases libres
      let W = R;
      for (let it = 0; it < 2; it++) {
        const N = [W[0]];
        for (let k = 0; k + 1 < W.length; k++) {
          const p = W[k],
            q = W[k + 1];
          N.push(
            [p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25],
            [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]
          );
        }
        N.push(W[W.length - 1]);
        // (qualité) les segments aussi, pas seulement les points : l'arrondi coupait les coins à travers les piliers et les murs des géants
        let segOk = true;
        for (let k = 1; segOk && k + 2 < N.length; k++) segOk = yaVue(G, N[k][0], N[k][1], N[k + 1][0], N[k + 1][1]);
        if (segOk && N.slice(1, -1).every(p => yaLibre(G, p[0], p[1]))) W = N;
        else break;
      }
      // un point tous les `pas` mètres
      let L2 = 0;
      for (let k = 0; k + 1 < W.length; k++) L2 += Math.hypot(W[k + 1][0] - W[k][0], W[k + 1][1] - W[k][1]);
      const pas = Math.max(1, L2 / YAMAXP),
        n = Math.max(2, Math.round(L2 / pas) + 1),
        pts = new Float32Array(n * 2);
      let k = 0,
        acc = 0,
        seg = Math.hypot(W[1][0] - W[0][0], W[1][1] - W[0][1]);
      for (let m = 0; m < n; m++) {
        const d = Math.min(L2, m * pas);
        while (k + 2 < W.length && acc + seg < d) {
          acc += seg;
          k++;
          seg = Math.hypot(W[k + 1][0] - W[k][0], W[k + 1][1] - W[k][1]);
        }
        const u = seg > 0 ? Math.max(0, Math.min(1, (d - acc) / seg)) : 0;
        pts[m * 2] = W[k][0] + (W[k + 1][0] - W[k][0]) * u;
        pts[m * 2 + 1] = W[k][1] + (W[k + 1][1] - W[k][1]) * u;
      }
      res = { pts, n, pas: n > 1 ? L2 / (n - 1) : 1, L: L2 };
    }
  }
  YA.ms = performance.now() - t0;
  YA.nCalc++;
  return res;
}
// ---- ce qui se voit au sol : une traînée dorée posée sur le relief et des points qui avancent (un maillage, un lot ; rien n'est recréé ensuite)
function yaVisu() {
  if (YA.g) return YA.g;
  const NR = YAMAXP + 2,
    P = new Float32Array(NR * 2 * 3),
    N = new Float32Array(NR * 2 * 3),
    I = [];
  for (let i = 0; i < NR * 2; i++) N[i * 3 + 1] = 1;
  for (let r = 0; r + 1 < NR; r++) I.push(r * 2, r * 2 + 1, r * 2 + 2, r * 2 + 1, r * 2 + 3, r * 2 + 2);
  const gr = new THREE.BufferGeometry();
  gr.setAttribute('position', new THREE.BufferAttribute(P, 3));
  gr.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  gr.setIndex(I);
  const rub = new THREE.Mesh(
    gr,
    new THREE.MeshBasicMaterial({
      color: 0xffd76a,
      transparent: true,
      opacity: 0.35, // une lueur, pas une route peinte
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      fog: false
    })
  );
  rub.frustumCulled = false;
  rub.renderOrder = 3;
  // un point : une petite ellipse à plat, longue dans le sens de la marche (à plat, tournée par instance)
  const E = 10,
    pp = [0, 0, 0],
    pi = [],
    nn = [0, 1, 0];
  for (let i = 0; i < E; i++) {
    const a = (i / E) * 6.2832;
    pp.push(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.55);
    nn.push(0, 1, 0);
    pi.push(0, 1 + i, 1 + ((i + 1) % E));
  }
  const gd = new THREE.BufferGeometry();
  gd.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pp), 3));
  gd.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nn), 3));
  gd.setIndex(pi);
  const dots = new THREE.InstancedMesh(
    gd,
    new THREE.MeshBasicMaterial({
      color: 0xfff2c4,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      fog: false
    }),
    YAND
  );
  dots.frustumCulled = false;
  dots.renderOrder = 4;
  dots.count = 0;
  const grp = new THREE.Group();
  grp.add(rub);
  grp.add(dots);
  grp.visible = false;
  lob.add(grp);
  YA.g = { grp, rub, dots, P, nr: NR };
  return YA.g;
}
// la traînée du point le plus proche jusqu'au but (4 fois par seconde au plus, pas à chaque image)
function yaRuban() {
  if (!YA.on || !YA.pts) return;
  const V = yaVisu(),
    P = V.P,
    n = YA.n,
    pts = YA.pts,
    k0 = Math.min(YA.k, n - 2),
    m = n - k0;
  if (!YA.yc || YA.yc.length < n) YA.yc = new Float32Array(YAMAXP + 2);
  const W = 0.75; // demi-largeur (1,5 m de large : une traînée légère, comme la maquette portail-ya2)
  for (let r = 0; r < V.nr; r++) {
    const i = Math.min(n - 1, k0 + r),
      a = Math.max(0, i - 1),
      b = Math.min(n - 1, i + 1);
    let dx = pts[b * 2] - pts[a * 2],
      dz = pts[b * 2 + 1] - pts[a * 2 + 1];
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    const x = pts[i * 2],
      z = pts[i * 2 + 1],
      lx = x - dz * W,
      lz = z + dx * W,
      rx = x + dz * W,
      rz = z - dx * W;
    P[r * 6] = lx;
    P[r * 6 + 1] = hAt(lx, lz) + 0.13;
    P[r * 6 + 2] = lz;
    P[r * 6 + 3] = rx;
    P[r * 6 + 4] = hAt(rx, rz) + 0.13;
    P[r * 6 + 5] = rz;
    if (r < m) YA.yc[i] = hAt(x, z) + 0.2;
  }
  V.rub.geometry.getAttribute('position').needsUpdate = true;
  YA.tRub = performance.now();
}
// les points qui avancent vers le but, à chaque image (au plus YAND matrices)
function yaPoints(dt) {
  const V = YA.g;
  if (!V) return;
  const vis = YA.on && !!YA.pts && !yaJeu();
  if (V.grp.visible !== vis) V.grp.visible = vis;
  if (!vis) return;
  YA.t += dt;
  const SP = 2.6,
    k0 = Math.min(YA.k, YA.n - 2),
    rest = (YA.n - 1 - k0) * YA.pas,
    ph = (YA.t * 5) % SP,
    nd = Math.max(0, Math.min(YAND, Math.floor((rest - ph) / SP) + 1)),
    pts = YA.pts;
  for (let i = 0; i < nd; i++) {
    const s = ph + i * SP,
      f = k0 + s / YA.pas,
      a = Math.min(YA.n - 2, Math.floor(f)),
      u = f - a,
      x = pts[a * 2] + (pts[a * 2 + 2] - pts[a * 2]) * u,
      z = pts[a * 2 + 1] + (pts[a * 2 + 3] - pts[a * 2 + 1]) * u,
      y = (YA.yc ? YA.yc[a] + ((YA.yc[a + 1] || YA.yc[a]) - YA.yc[a]) * u : hAt(x, z) + 0.2) || 0,
      pul = 0.65 + 0.45 * Math.max(0, Math.sin(YA.t * 5 - i * 0.55));
    DUM.position.set(x, y, z);
    DUM.rotation.set(0, Math.atan2(pts[a * 2 + 2] - pts[a * 2], pts[a * 2 + 3] - pts[a * 2 + 1]), 0);
    DUM.scale.setScalar(pul * (i === 0 ? Math.min(1, ph / 1.2 + 0.2) : 1));
    DUM.updateMatrix();
    V.dots.setMatrixAt(i, DUM.matrix);
  }
  DUM.rotation.set(0, 0, 0);
  DUM.scale.setScalar(1);
  V.dots.count = nd;
  V.dots.instanceMatrix.needsUpdate = true;
}
// ---- l'annonce « En route vers l'Arsenal · 85 m » (la même clé : la distance baisse sans que la pilule saute)
const yaDist = () => Math.max(0, Math.round(YA.rest || 0)),
  yaTexte = () => 'En route vers ' + YA.art + ' · ' + yaDist() + ' m';
function yaAnnonce(cree) {
  if (YA.mode !== 'manuel' || typeof ath !== 'object') return;
  if (!cree && !ath.annonceVive('ya')) return; // fermée du doigt : elle ne revient pas, le guidage continue
  YA.ann = Math.round(yaDist() / 5);
  ath.toast(yaTexte(), { marque: 'va', cle: 'ya', duree: 600, action: { nom: '✕', f: () => yAllerStop() } });
}
// ---- le guidage
function yaCalcule(px, pz) {
  const r = yaTrace(px, pz, YA.but[0], YA.but[1]);
  YA.tRec = performance.now();
  if (!r) return false;
  YA.pts = r.pts;
  YA.n = r.n;
  YA.pas = r.pas;
  YA.L = r.L;
  YA.k = 0;
  YA.d = 0;
  YA.rest = r.L;
  return true;
}
// ferme les fenêtres du lobby (la carte, un panneau) pour qu'on puisse marcher
function yaFerme() {
  if (typeof bpVu === 'function' && bpVu()) batFermer();
  for (const id of LPAN) $(id).hidden = true;
  $('mapV').hidden = true;
  $('tree').hidden = true;
  lGuard = performance.now() + 450;
}
// lance le guidage : rend false si le réglage est à non, si on est en partie ou en vol, ou si la cible ou le chemin sont introuvables
function yAller(cible, opt) {
  const o = opt || {};
  if (!yaPeut()) return false;
  const T = yaCible(cible);
  if (!T) return false;
  const guide = o.mode === 'guide';
  if (YA.on) yAllerStop(true);
  if (!guide) yaFerme();
  YA.cible = cible;
  YA.but = T.but;
  YA.nom = T.nom;
  YA.art = T.art;
  YA.mode = guide ? 'guide' : 'manuel';
  YA.ctx = yaContexte();
  YA.sig = yaSig();
  if (Math.hypot(LB.x - T.but[0], LB.z - T.but[1]) < YAFIN) {
    if (!guide) toast('Tu y es déjà : ' + T.art);
    YA.mode = '';
    return true;
  }
  if (!yaCalcule(LB.x, LB.z)) {
    YA.mode = '';
    if (!guide) toast('Pas de chemin jusqu’à ' + T.art);
    return false;
  }
  YA.on = true;
  YA.t = 0;
  YA.tU = 0;
  YA.tSig = performance.now();
  yaProgres();
  yaRuban();
  YA.ann = -1;
  yaAnnonce(true);
  SND.play('tick');
  return true;
}
function yAllerStop(sans) {
  const etait = YA.on;
  YA.on = false;
  YA.mode = '';
  YA.pts = null;
  YA.cible = null;
  if (YA.g) {
    YA.g.grp.visible = false;
    YA.g.dots.count = 0;
  }
  if (!sans && etait && typeof ath === 'object') ath.annonceFerme('ya');
}
// où est le joueur sur le chemin : le point le plus proche, la distance au chemin, ce qu'il reste
function yaProgres() {
  const pts = YA.pts;
  let bk = 0,
    bd = 1e9;
  for (let i = 0; i < YA.n; i++) {
    const d = (pts[i * 2] - LB.x) ** 2 + (pts[i * 2 + 1] - LB.z) ** 2;
    if (d < bd) {
      bd = d;
      bk = i;
    }
  }
  YA.k = bk;
  YA.d = Math.sqrt(bd);
  YA.rest = (YA.n - 1 - bk) * YA.pas + YA.d;
}
// ce qui change l'île : les bâtiments (nombre, place), pour recalculer
const yaSig = () =>
  save.vil.map(B => B.id + ':' + B.x.toFixed(0) + ':' + B.z.toFixed(0)).join('|') +
  '|' +
  [PLACE.x, PLACE.z, PLACE.r].map(v => v.toFixed(1)).join(':');
function yaArrive() {
  const nom = YA.art,
    col = YA.cible && YA.cible.col; // (citadelle) le but est une colonne de lumière : monter ou descendre
  if (YA.mode === 'manuel' && typeof ath === 'object' && ath.annonceVive('ya'))
    ath.toast(col ? (col === 'monte' ? 'Monte' : 'Descends') + ' par la colonne de lumière' : 'Tu y es · ' + nom, {
      marque: 'va',
      cle: 'ya',
      duree: 2.5
    });
  yAllerStop(true);
  SND.play('pure');
}
// le Guide : le chemin apparaît tout seul vers l'étape en cours, et suit quand l'étape change
function yaGuide() {
  if (GD && GD.p && yaOn()) {
    if (GD.p !== YA.gp) {
      if (YA.mode === 'manuel')
        YA.gp = GD.p; // il a choisi lui-même où aller : le Guide ne prend pas la main
      else if (yaPeut() && !lobOv()) {
        YA.gp = GD.p;
        yAller({ x: GD.p[0], z: GD.p[1], nom: 'l’étape' }, { mode: 'guide' });
      }
    }
  } else {
    if (YA.gp) YA.gp = null;
    if (!GD && YA.mode === 'guide') yAllerStop();
  }
}
// à chaque image du lobby (lobby/boucle.js) : les points qui avancent ; le reste, dix fois par seconde
function yaTick(dt, now) {
  yaGuide();
  if (!YA.on) {
    if (YA.g && YA.g.grp.visible) YA.g.grp.visible = false;
    return;
  }
  if (!yaPeut() || yaContexte() !== YA.ctx) {
    yAllerStop();
    return;
  }
  yaPoints(dt);
  if (now - YA.tU < 100) return;
  YA.tU = now;
  if (Math.hypot(LB.x - YA.but[0], LB.z - YA.but[1]) < YAFIN) {
    yaArrive();
    return;
  }
  // le bâtiment a bougé ou changé : on retrouve le but (une fois par seconde)
  let neuf = false;
  if (now - YA.tSig > 1000) {
    YA.tSig = now;
    const s = yaSig();
    if (s !== YA.sig) {
      YA.sig = s;
      const T = YA.cible && (YA.cible.t || YA.cible.B) ? yaCible(YA.cible) : null;
      if (YA.cible && (YA.cible.t || YA.cible.B) && !T) {
        yAllerStop();
        return;
      }
      if (T) {
        YA.but = T.but;
        YA.art = T.art;
      }
      neuf = true;
    }
  }
  if (lobOv()) return;
  yaProgres();
  if ((neuf || YA.d > YAECART) && now - YA.tRec > 350) {
    if (!yaCalcule(LB.x, LB.z)) {
      yAllerStop();
      return;
    }
    yaProgres();
    yaRuban();
  } else if (now - YA.tRub > 250) yaRuban();
  if (YA.mode === 'manuel' && Math.round(yaDist() / 5) !== YA.ann) yaAnnonce(false);
}
// ---- le point doré des deux cartes (appelé par lobMini) ; la traînée en pointillé sur la grande
function yaCarte(g, X, Z, big) {
  if (YA.sel && big) {
    const a = X(YA.sel.x),
      b = Z(YA.sel.z);
    g.save();
    g.strokeStyle = 'rgba(255,207,90,.55)';
    g.lineWidth = 3.5;
    g.beginPath();
    g.arc(a, b, 7.5, 0, 7);
    g.stroke();
    g.restore();
  }
  if (!YA.on || !YA.pts || !yaOn()) return;
  g.save();
  if (big && YA.n > 2) {
    g.strokeStyle = 'rgba(255,207,90,.85)';
    g.lineWidth = 1.4;
    g.setLineDash([2.5, 3]);
    g.beginPath();
    const k0 = Math.min(YA.k, YA.n - 1);
    for (let i = k0; i < YA.n; i += 3) {
      if (i === k0) g.moveTo(X(YA.pts[i * 2]), Z(YA.pts[i * 2 + 1]));
      else g.lineTo(X(YA.pts[i * 2]), Z(YA.pts[i * 2 + 1]));
    }
    g.lineTo(X(YA.but[0]), Z(YA.but[1]));
    g.stroke();
    g.setLineDash([]);
  }
  const a = X(YA.but[0]),
    b = Z(YA.but[1]),
    r = big ? 4.6 : 7.5,
    p = 1 + 0.12 * Math.sin(performance.now() / 230);
  g.fillStyle = '#ffcf5a';
  g.strokeStyle = '#fff';
  g.lineWidth = big ? 1.4 : 2.4;
  g.beginPath();
  g.arc(a, b, r * p, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#e8860f';
  g.beginPath();
  g.arc(a, b, r * 0.42, 0, 7);
  g.fill();
  g.restore();
}
// ---- la grande carte : toucher un bâtiment (ou un portail) ouvre la bulle « Arsenal · niv. 2 · 85 m · Y ALLER › » ; toucher ailleurs la ferme
let yaBulleE = null;
function yaBulle() {
  if (yaBulleE) return yaBulleE;
  const e = document.createElement('div');
  e.id = 'yaBulle';
  e.hidden = true;
  e.innerHTML = '<b></b><small></small><button type="button">Y ALLER ›</button>';
  e.querySelector('button').addEventListener('pointerdown', ev => {
    ev.preventDefault();
    ev.stopPropagation();
    const s = YA.sel;
    yaCarteRaz();
    if (s && !yAller(s.cible)) toast('Pas de chemin jusqu’à ' + s.nom);
  });
  e.addEventListener('pointerdown', ev => ev.stopPropagation());
  $('mapBox').appendChild(e);
  return (yaBulleE = e);
}
function yaCarteRaz() {
  YA.sel = null;
  if (yaBulleE) yaBulleE.hidden = true;
}
// où est tel point de la grande carte dans l'écran (le contraire de lobMini)
function yaCarteTouche(ev) {
  if (!yaOn()) {
    yaCarteRaz();
    return;
  }
  const r = $('mapC').getBoundingClientRect(),
    u = ((ev.clientX - r.left) / r.width) * 208,
    v = ((ev.clientY - r.top) / r.height) * 208,
    k = 104 / lobView(),
    wx = (u - 104) / k,
    wz = (v - 104) / k;
  let best = null,
    bd = 16 / k;
  for (const B of save.vil) {
    if (!CAT[B.t].act) continue;
    const d = Math.hypot(B.x - wx, B.z - wz);
    if (d < bd) {
      bd = d;
      best = { x: B.x, z: B.z, B, cible: { B } };
    }
  }
  // (ménage du 09/12) les portails de la Citadelle sont à quelques mètres l'un de l'autre : sur la carte, ils se touchent. Toucher encore au même endroit passe au portail suivant.
  const GP = LGAMES.map(G => [G, Math.hypot(G.x - wx, G.z - wz)])
    .filter(q => q[1] < bd)
    .sort((p, q) => p[1] - q[1]);
  let autres = 0;
  if (GP.length) {
    const i = YA.sel && YA.sel.G ? GP.findIndex(q => q[0] === YA.sel.G) : -1,
      G = GP[i < 0 ? 0 : (i + 1) % GP.length][0];
    best = { x: G.x, z: G.z, G, cible: citCible(G) };
    autres = GP.length - 1;
  }
  if (!best) {
    yaCarteRaz();
    return;
  }
  const E = yaBulle();
  let nom, sous;
  const dist = (() => {
    const T = yaCible(best.cible),
      L = T && yaTrace(LB.x, LB.z, T.but[0], T.but[1]);
    return Math.round(L ? L.L : Math.hypot(best.x - LB.x, best.z - LB.z));
  })();
  if (best.B) {
    const n = yaNomB(best.B);
    nom = n.nom;
    sous = (CAT[best.B.t].up ? 'niv. ' + lvOf(best.B) + ' · ' : '') + dist + ' m';
  } else {
    nom = best.G.t;
    sous = dist + ' m' + (autres ? ' · touche encore : autre portail' : '');
  }
  best.nom = nom;
  YA.sel = best;
  E.querySelector('b').textContent = nom;
  E.querySelector('small').textContent = sous;
  E.hidden = false;
  // posée au-dessus du point touché, dans la boîte de la carte
  const bx = $('mapBox').getBoundingClientRect(),
    px = r.left - bx.left + ((best.x * k + 104) / 208) * r.width,
    py = r.top - bx.top + ((best.z * k + 104) / 208) * r.height;
  E.style.left = Math.max(70, Math.min(bx.width - 70, px)) + 'px';
  // (ménage du 09/12) trop près du haut, la bulle passe sous le point touché (elle sortait de l'écran)
  const bas = py - E.offsetHeight - 12 < 4;
  E.classList.toggle('dessous', bas);
  E.style.top = (bas ? py : Math.max(86, py)) + 'px';
  SND.play('tick');
}
$('mapC').addEventListener('pointerdown', ev => {
  ev.preventDefault();
  yaCarteTouche(ev);
});
// ---- le petit bouton « Y aller › » des lignes de panneaux et de « Pendant ton absence » : data-ya = le numéro de la cible, écouté ici (rien d'autre ne se déclenche)
let yaNum = 0;
function yaBouton(cible) {
  if (!yaOn() || !cible) return '';
  const id = ++yaNum;
  YAREG.set(id, cible);
  if (YAREG.size > 80) YAREG.delete(YAREG.keys().next().value);
  return '<button class="ya-btn" type="button" data-ya="' + id + '">Y aller ›</button>';
}
document.addEventListener(
  'click',
  ev => {
    const b = ev.target.closest && ev.target.closest('[data-ya]');
    if (!b) return;
    ev.stopPropagation();
    ev.preventDefault();
    const c = YAREG.get(+b.dataset.ya);
    if (c && !yAller(c)) toast('Pas de chemin pour y aller');
  },
  true
);
