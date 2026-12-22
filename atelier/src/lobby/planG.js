// [lobby/planG.js] (V21.6, « le village de l'île d'essai au niveau 6 », plan G du master créa, étape 1 : les bâtiments à leur place, les terrasses en pierre)
// Sur la grande île au niveau 6 seulement (ILG et palN() = 6 : son île d'essai) ; les vraies îles et les paliers 1 à 5 gardent le plan d'avant (lobby/plan.js).
// Le cœur : les grands bâtiments autour du Hall et d'une Grand-Place au sud du Hall ; au nord, le Palais et le Camp au fond des bois (deux hameaux) ;
// au sud, le Sanctuaire au sommet de la montagne, la Mine d'étoiles et la Carrière sur ses flancs ; le Musée sur la colline de l'ouest.
// planPlace (lobby/plan.js) rend ces places au niveau 6 ; planGRanger range une île déjà bâtie (au passage du niveau 5 au 6, et l'outil DEV « Ranger au plan du village »,
// avec « Remettre comme avant » : les places d'avant sont gardées dans save.vilG0, que les versions d'avant ignorent).
// Les terrasses : un bâtiment posé sur une pente (plus de 2,5 m d'écart sous son pourtour) a un sol plat en moellons et un muret de pierre tout autour
// (la matière des bâtiments, marbre bleuté aux veines d'or : lobby/packs.js), ouvert là où un chemin arrive ; on ne passe pas le muret (tgBloque), on marche sur la terrasse (LWALK).
// PLANG[t] = [x, z] (mètres depuis le centre de l'île, x vers l'est, z vers le sud), et pour ceux qui sont loin du cœur, le point que regarde leur façade (le chemin qui arrive).
const PLANG = {
  armes: [-130, -45],
  elem: [130, -45],
  marchand: [-135, 72],
  taverne: [135, 72],
  mairie: [-62, 142],
  atelier: [58, 140],
  maison: [262, -282, 90, -80],
  camp: [-262, -282, -90, -80],
  musee: [-318, 60, -135, 72],
  mine: [140, 288, 135, 72],
  carriere: [195, 250, 140, 288],
  sanct: [25, 318, 0, 160]
};
// la Grand-Place (dallée, au sud du Hall) et les places libres pour des bâtiments futurs (rien n'y pousse, marquées sur la carte) : [x, z, rayon]
const PLANG_PLACE = [0, 100, 24],
  PLANG_LIBRES = [
    [0, -205, 30],
    [-210, -130, 30],
    [210, -130, 30],
    [175, -345, 24],
    [-175, -345, 24],
    [-110, 350, 24]
  ];
// le plan G est-il celui de l'île affichée (au niveau e, l'évolution de l'île par défaut) ?
function planGOn(e) {
  return !!ILG && (e === undefined ? palN() : planE(e)) === 6;
}
// la place du bâtiment t au plan G : [x, z, ry] ; la façade regarde le Hall dans le cœur, le chemin qui arrive ailleurs
function planGPlace(t) {
  const hz = hallZ(6);
  if (t === 'hall') return [0, hz, Math.PI];
  const q = PLANG[t];
  if (!q) return null;
  const tx = q.length > 2 ? q[2] : 0,
    tz = q.length > 2 ? q[3] : hz;
  return [q[0], q[1], Math.round(Math.atan2(tx - q[0], tz - q[1]) * 100) / 100];
}
// une Carrière de plus : à côté de la première (Mine et Carrière, dans la montagne), en cercles autour d'elle, la façade vers la Mine
function planGCarriere(k) {
  const c = PLANG.carriere,
    m = PLANG.mine,
    R0 = radAt(k, 1);
  for (let R = 12; R < 90; R += 5)
    for (let n = Math.max(6, Math.round((2 * Math.PI * R) / 9)), j = 0; j < n; j++) {
      const a = (j / n) * 2 * Math.PI + R * 0.1,
        x = Math.round((c[0] + Math.sin(a) * R) * 100) / 100,
        z = Math.round((c[1] - Math.cos(a) * R) * 100) / 100;
      if (vilWhy(k, x, z, true)) continue;
      if (save.vil.some(B => CAT[B.t].up && Math.hypot(B.x - x, B.z - z) < R0 + rOf(B) + PASSAGE)) continue;
      if (PLANG_LIBRES.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + R0 + 2)) continue;
      return [x, z, Math.round(Math.atan2(m[0] - x, m[1] - z) * 100) / 100];
    }
  return null;
}
// ranger l'île au plan G : chaque bâtiment à rôle va à sa place (une seule Carrière au plan, les autres à côté d'elle), garde son niveau et son skin ;
// les décors qui se retrouvent dessous rentrent dans l'inventaire. garde : les places d'avant sont gardées (« Remettre comme avant »). Rend { n, ok } comme vilEcarte.
function planGRanger(garde) {
  if (VISIT.on || !planGOn(6)) return { n: 0, ok: false };
  const bs = save.vil.filter(B => CAT[B.t] && CAT[B.t].up && !B.o);
  if (garde && !save.vilG0) save.vilG0 = bs.map(B => ({ id: B.id, x: B.x, z: B.z, r: B.r }));
  const autres = [];
  let c1 = false;
  for (const B of bs) {
    if (B.t === 'carriere') {
      if (c1) {
        autres.push(B);
        continue;
      }
      c1 = true;
    }
    const q = planGPlace(B.t);
    if (!q) continue;
    B.x = q[0];
    B.z = q[1];
    B.r = q[2];
  }
  for (const B of autres) {
    B.x = B.z = 1e4; // loin : il ne se gêne pas lui-même
    const q = planGCarriere(B.t);
    if (q) [B.x, B.z, B.r] = q;
  }
  const n = vilDecorsRentrent(6);
  planGSuit();
  return { n, ok: true };
}
// « Remettre comme avant » : les places gardées par planGRanger(true)
function planGAvant() {
  const L = save.vilG0;
  if (!L) return false;
  for (const o of L) {
    const B = save.vil.find(V => V.id === o.id);
    if (B) [B.x, B.z, B.r] = [o.x, o.z, o.r];
  }
  delete save.vilG0;
  const n = vilDecorsRentrent(save.evo || 1);
  planGSuit();
  return { n, ok: true };
}
// ce qui suit : les vues (place et sens), le sol, les chemins, la sauvegarde
function planGSuit() {
  for (const B of save.vil) {
    const g = vilV.get(B.id);
    if (g && CAT[B.t] && CAT[B.t].up) g.rotation.y = B.r;
  }
  vilSuit();
  terraPlan();
  terrDraw();
  terrLocks();
  vilGround();
  persist();
  lobSync();
}

// ---- les terrasses
const TGS = { L: [], root: null, mat: null };
// (au début de terraPlan, sur le relief brut) les bâtiments posés sur une pente : leur terrasse { x, z, R (le muret), Ra (le parvis), h, b, trous }
function tgChoisir(smp) {
  TGS.L.length = 0;
  if (!planGOn()) return;
  for (const B of save.vil) {
    const C = CAT[B.t];
    if (!C || !C.up || B.t === 'hall') continue;
    const Ra = rOf(B) + 3,
      h = Math.max(0.45, smp(B.x, B.z));
    let lo = 1e9,
      hi = -1e9;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * 2 * Math.PI,
        v = smp(B.x + Math.sin(a) * Ra, B.z + Math.cos(a) * Ra);
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    if (hi - lo > 2.5) TGS.L.push({ x: B.x, z: B.z, R: Ra + 1.5, Ra, h, b: B, trous: [] });
  }
}
const tgDe = B => TGS.L.find(T => T.b === B);
// (jusqu'à la V22.1, TG_HERBE faux) (dans terraPlan) le sol d'une terrasse. Le relief est une grille de 4 m : pour qu'aucun triangle du sol ne passe par-dessus le dallage, le sol est de niveau
// jusqu'à 6 m du muret et creusé de TGP mètres dessous (le dallage le couvre) ; dehors, en haut, la pente repart juste derrière le muret, aussi raide que la grille le permet
// (la plus haute qu'un triangle venu du creux garde sous le dallage) ; en bas, un talus d'herbe sous le muret : le mur ne dépasse pas TGP + 0,9 m.
const TGP = 2.5,
  TG_HERBE = true; // (V22.2) les terrasses sans dallage ni muret : de l'herbe à niveau (tgSol)
function tgSol(T, box) {
  const R = T.R,
    h = T.h,
    L = R + 26;
  // (V22.2) « enlève les cercles blancs » : plus de dallage ni de muret, la terrasse est de l'herbe à niveau jusqu'à son bord, puis un talus d'herbe
  // (en haut au plus 0,55, en bas au plus 0,7 : une pente verte)
  box(T.x - L, T.x + L, T.z - L, T.z + L, (q, px, pz) => {
    const d = Math.hypot(px - T.x, pz - T.z) - R - 0.5;
    if (d >= 26) return;
    if (d < 0) TW[q] = h;
    else TW[q] = Math.max(Math.min(TW[q], h + 0.55 * d), h - 0.7 * d);
  });
}
// (après roadPlan) les ouvertures du muret : là où un chemin arrive
function tgTrous() {
  for (const T of TGS.L) {
    T.trous.length = 0;
    const trou = (p, w) => {
      if (Math.abs(Math.hypot(p[0] - T.x, p[1] - T.z) - T.R) < 2.5)
        T.trous.push([Math.atan2(p[0] - T.x, p[1] - T.z), Math.asin(Math.min(1, w / T.R))]);
    };
    for (const e of ROADS.edges)
      if (e.p === undefined)
        for (const p of [
          [e.ax, e.az],
          [e.bx, e.bz]
        ])
          trou(p, e.trail ? 3.4 : 4.6);
    // (V21.7) les chemins dessinés : leurs deux bouts seulement
    for (const P of ROADS.paths || []) {
      trou(P.pts[0], PG_LARG[P.s] + 1.6);
      trou(P.pts[P.pts.length - 1], PG_LARG[P.s] + 1.6);
    }
  }
}
const tgDansTrou = (T, a) => T.trous.some(t => Math.abs(Math.atan2(Math.sin(a - t[0]), Math.cos(a - t[0]))) < t[1]);
// le maillage : le dallage (une couronne autour du bâtiment) et le muret (face dehors jusqu'au sol, dessus, face dedans), ouvert aux trous ; un seul maillage, la matière des bâtiments
function tgDessiner(smp) {
  if (TG_HERBE) smp = null; // (V22.2) plus de dallage ni de muret : rien à dessiner
  if (!TGS.root) {
    TGS.root = new THREE.Group();
    TGS.root.name = 'terrasses';
    lob.add(TGS.root);
  }
  for (const m of TGS.root.children.slice()) {
    TGS.root.remove(m);
    m.geometry.dispose();
  }
  if (!TGS.L.length || !smp) return;
  if (!TGS.mat) {
    const M0 = new THREE.MeshLambertMaterial({
      color: 0xe9edf3,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2
    });
    TGS.mat = typeof pksMatiereMat === 'function' && typeof PKS !== 'undefined' && M0.clone ? pksMatiereMat(M0) : M0; // (le petit three des tests n'a pas clone)
  }
  const P = [],
    N = [],
    tri = (a, b, c, n) => {
      P.push(...a, ...b, ...c);
      for (let i = 0; i < 3; i++) N.push(...n);
    },
    quad = (a, b, c, d, n) => {
      tri(a, b, c, n);
      tri(b, d, c, n);
    };
  for (const T of TGS.L) {
    const ri = 1.5,
      r0 = T.R - 0.4,
      r1 = T.R + 0.4,
      top = T.h + 0.9,
      yd = T.h + 0.06,
      n = Math.max(24, Math.ceil((2 * Math.PI * T.R) / 2.2)),
      pt = (a, r, y) => [T.x + Math.sin(a) * r, y, T.z + Math.cos(a) * r],
      bas = a => {
        let y = 1e9;
        for (const r of [r1, r1 + 1.5, r1 + 3]) y = Math.min(y, smp(T.x + Math.sin(a) * r, T.z + Math.cos(a) * r));
        return Math.min(y, T.h) - 0.6;
      };
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 2 * Math.PI,
        a1 = ((i + 1) / n) * 2 * Math.PI,
        am = (a0 + a1) / 2,
        up = [0, 1, 0];
      // le dallage
      quad(pt(a1, ri, yd), pt(a0, ri, yd), pt(a1, r0, yd), pt(a0, r0, yd), up);
      const t0 = tgDansTrou(T, a0),
        t1 = tgDansTrou(T, a1);
      if (t0 && t1) continue;
      // le muret : dehors (jusqu'au pied de la pente), dessus, dedans ; ses bouts aux trous
      const out = [Math.sin(am), 0, Math.cos(am)],
        inn = [-out[0], 0, -out[2]],
        b0 = bas(a0),
        b1 = bas(a1);
      quad(pt(a0, r1, top), pt(a1, r1, top), pt(a0, r1, b0), pt(a1, r1, b1), out);
      quad(pt(a1, r0, top), pt(a0, r0, top), pt(a1, r1, top), pt(a0, r1, top), up);
      quad(pt(a1, r0, top), pt(a0, r0, top), pt(a1, r0, T.h - 0.7), pt(a0, r0, T.h - 0.7), inn);
      if (t0 !== t1) {
        const a = t0 ? a0 : a1,
          bb = t0 ? b0 : b1,
          s = t0 ? -1 : 1,
          tg = [Math.cos(a) * s, 0, -Math.sin(a) * s];
        quad(pt(a, r0, top), pt(a, r1, top), pt(a, r0, bb), pt(a, r1, bb), tg);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3));
  const m = new THREE.Mesh(g, TGS.mat);
  m.receiveShadow = true;
  m.frustumCulled = false;
  TGS.root.add(m);
}
// on marche sur la terrasse (un disque plat dans LWALK, lobby/village.js : walkAt)
function tgMarche() {
  if (!TG_HERBE) for (const T of TGS.L) LWALK.push({ x: T.x, z: T.z, R: T.R - 0.35, y: T.h + 0.06 });
  if (typeof pgMarche === 'function') pgMarche(); // (V21.7) les ponts de bois (lobby/planG-chemins.js)
  if (typeof pgCoinsMarche === 'function') pgCoinsMarche(); // (V21.9) le ponton (lobby/planG-coins.js)
}
// le muret bloque : on ne le franchit pas (dans un sens ou dans l'autre) plus bas que son dessus, sauf par un trou
function tgBloque(x0, z0, x1, z1, y) {
  if (TG_HERBE) return false; // (V22.2) plus de muret
  for (const T of TGS.L) {
    const d0 = Math.hypot(x0 - T.x, z0 - T.z) < T.R,
      d1 = Math.hypot(x1 - T.x, z1 - T.z) < T.R;
    if (d0 === d1 || y > T.h + 1.1) continue;
    if (!tgDansTrou(T, Math.atan2(x1 - T.x, z1 - T.z))) return true;
  }
  return false;
}
// la Grand-Place, les places libres et les terrasses restent nettes : ni arbre, ni rocher, ni décor (payNearRoad, lobby/paysage.js)
function planGVide(x, z, d) {
  if (!planGOn()) return false;
  if (Math.hypot(x - PLANG_PLACE[0], z - PLANG_PLACE[1]) < PLANG_PLACE[2] + d + 1) return true;
  for (const p of PLANG_LIBRES) if (Math.hypot(x - p[0], z - p[1]) < p[2] + d + 1) return true;
  for (const T of TGS.L) if (Math.hypot(x - T.x, z - T.z) < T.R + d + 1.5) return true;
  if (typeof l6Sols === 'function')
    for (const q of l6Sols()) if (Math.hypot(x - q[0], z - q[1]) < q[2] + d + 4) return true; // (18/12) les bâtiments bâtis des places (lobby/batis-monde.js)
  if (typeof l6Parvis === 'function')
    for (const q of l6Parvis()) if (Math.hypot(x - q[0], z - q[1]) < q[2] + d) return true; // (19/12) le parvis
  if (typeof PGK !== 'undefined') for (const v of PGK.vide) if (Math.hypot(x - v[0], z - v[1]) < v[2] + d) return true; // (V21.9) les décors des coins
  if (typeof PGV !== 'undefined') for (const v of PGV.vide) if (Math.hypot(x - v[0], z - v[1]) < v[2] + d) return true; // (V22.1) la fontaine et les bancs
  return false;
}
// (fluidité, 22/12) les mêmes ronds, en liste : [x, z, r] de ceux qui touchent un carré (cx, cz, à m près) ; planGVide(x, z, d) = un rond à moins de r + d
function planGRonds(cx, cz, m) {
  const L = [],
    ad = (x, z, r) => {
      if (Math.hypot(x - cx, z - cz) < r + m) L.push([x, z, r]);
    };
  if (!planGOn()) return L;
  ad(PLANG_PLACE[0], PLANG_PLACE[1], PLANG_PLACE[2] + 1);
  for (const p of PLANG_LIBRES) ad(p[0], p[1], p[2] + 1);
  for (const T of TGS.L) ad(T.x, T.z, T.R + 1.5);
  if (typeof l6Sols === 'function') for (const q of l6Sols()) ad(q[0], q[1], q[2] + 4);
  if (typeof l6Parvis === 'function') for (const q of l6Parvis()) ad(q[0], q[1], q[2]);
  if (typeof PGK !== 'undefined') for (const v of PGK.vide) ad(v[0], v[1], v[2]);
  if (typeof PGV !== 'undefined') for (const v of PGV.vide) ad(v[0], v[1], v[2]);
  return L;
}
// sur la carte : les places libres (un rond pointillé et un +)
function planGCarte(g, X, Z, k, big) {
  if (!planGOn()) return;
  g.save();
  g.strokeStyle = 'rgba(244,236,220,.85)';
  g.lineWidth = big ? 1.2 : 2;
  g.setLineDash(big ? [3, 3] : [5, 4]);
  for (const p of PLANG_LIBRES) {
    g.beginPath();
    g.arc(X(p[0]), Z(p[1]), p[2] * k, 0, 7);
    g.stroke();
  }
  g.setLineDash([]);
  const s = big ? 3 : 5;
  for (const p of PLANG_LIBRES) {
    g.beginPath();
    g.moveTo(X(p[0]) - s, Z(p[1]));
    g.lineTo(X(p[0]) + s, Z(p[1]));
    g.moveTo(X(p[0]), Z(p[1]) - s);
    g.lineTo(X(p[0]), Z(p[1]) + s);
    g.stroke();
  }
  g.restore();
  if (typeof l5Carte === 'function') l5Carte(g, X, Z, k, big); // (le livre, lot 5) une petite voile au bout du quai du Port des nuages (lobby/expe-monde.js)
  if (typeof l3Carte === 'function') l3Carte(g, X, Z, k, big); // (le livre, lot 3) un cadenas par chantier « Bientôt » (lobby/bientot-monde.js)
  if (typeof pgCoinsCarte === 'function') pgCoinsCarte(g, X, Z, big); // (V21.9) les coins découverts et leur compte (lobby/planG-coins.js)
}

// ---- (V21.8, étape 3) les forêts et les clairières du plan G : trois forêts (nord, est, ouest ; la forêt de l'essai des packs, PKS.zone, reste),
// et une forêt en anneau autour de chaque hameau, sa clairière au milieu (le Palais, le Camp). [x, z, rayon, rayon de la clairière, une rangée de bosquets sur n]
// Branché dans packsDans (lobby/packs.js) : la nature des packs y sème ses bosquets (pgForetCentres) et ses arbres isolés ; les chemins, les places libres,
// la neige et les coins à découvrir (28 m autour) restent nets.
const PLANG_FORETS = [
  [0, -330, 90, 0],
  [348, 40, 75, 0, 2], // (à côté de la forêt de l'essai, qu'on voit à travers : une rangée de bosquets sur deux, pour les triangles)
  [-318, -80, 70, 0],
  [PLANG.maison[0], PLANG.maison[1], 125, 62],
  [PLANG.camp[0], PLANG.camp[1], 120, 52]
];
function pgForetDans(x, z, m) {
  if (!planGOn()) return false;
  m = m || 0;
  if (typeof PLANG_COINS !== 'undefined')
    for (const c of PLANG_COINS) if (Math.hypot(x - c[1], z - c[2]) < 28 - m) return false;
  for (const F of PLANG_FORETS) {
    const d = Math.hypot(x - F[0], z - F[1]);
    if (d < F[2] + m && d > F[3] - m) return true;
  }
  return false;
}
// les centres des bosquets : une grille en quinconce de 48 m dans chaque forêt (plus serrée, trop de triangles pour le téléphone)
function pgForetCentres() {
  const o = [];
  if (!planGOn()) return o;
  for (const F of PLANG_FORETS)
    for (let j = -6; j <= 6; j += F[4] || 1)
      for (let i = -6; i <= 6; i++) {
        const x = F[0] + (i + (j % 2 ? 0.5 : 0)) * 48,
          z = F[1] + j * 42,
          d = Math.hypot(x - F[0], z - F[1]);
        if (d < F[2] - 8 && d > F[3] + 10 && Math.hypot(x - PKS.zone[0], z - PKS.zone[1]) > PKS.zone[2] + 12)
          o.push([x, z]); // (pas dans la forêt de l'essai : elle a ses bosquets)
      }
  return o;
}
