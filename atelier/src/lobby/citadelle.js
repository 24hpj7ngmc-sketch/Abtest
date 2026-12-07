// [lobby/citadelle.js] La Citadelle des portails (chantier « citadelle », docs/CITADELLE-CONTRAT.md) : posée au centre de la place, deux étages où marcher (la cour et le chemin de ronde), les colonnes de lumière qui montent et descendent.
// ---- Le plan (toutes les mesures) est CITPLAN(n, évolution), gfx/models/citadelle-plan.js ; l'état d'à présent est CIT (lobby/portails.js : { P, e, x, z, r, s, c }), le niveau posé est CITE.
// La place gardée (save.place) est la PORTE ; le centre est à Rout derrière elle. Le niveau posé est le plus grand niveau ≤ save.evo dont l'emprise ne touche rien (ni bâtiment, ni décor de save.vil) et tient dans l'île.
// Le modèle (MODELS['set.citadelle'], gfx/models/citadelle.js) n'est dessiné que s'il existe.

// ---- ce qui tient : la Citadelle de niveau e, la porte en (px, pz) tournée de pr, dans une île de rayon R, sans toucher aucun élément de save.vil
function citTient(px, pz, pr, e, R) {
  const P = CITPLAN(LGAMES.length, e),
    c = citCentreDe(px, pz, pr, e);
  if (Math.hypot(c[0], c[1]) + P.emprise > R - 4) return false;
  for (const B of save.vil) if (Math.hypot(B.x - c[0], B.z - c[1]) < P.emprise + rOf(B)) return false;
  return true;
}
// le plus grand niveau (1 à evo) qui tient là, 0 si même le niveau 1 ne tient pas (un niveau qui tient, tous ceux d'en dessous tiennent : les cercles s'emboîtent)
function citEchelle(px, pz, pr, evo, R) {
  for (let e = Math.max(1, Math.min(6, evo)); e >= 1; e--) if (citTient(px, pz, pr, e, R)) return e;
  return 0;
}
// une porte libre pour le niveau 1 : on recule vers le nord par pas de 4 m (jusqu'à 40 m), puis on décale à gauche et à droite ; null si rien ne va
function citRecule(R) {
  for (const dx of [0, 8, -8, 16, -16, 24, -24, 32, -32])
    for (let d = 0; d <= 40; d += 4) {
      const x = PLACE0.x + dx,
        z = PLACE0.z - d;
      if (citTient(x, z, 0, 1, R) && !(Math.hypot(x, z) > ilR(6) - 8)) return { x, z, r: 0 };
    }
  return null;
}
// le sol aplani sous la Citadelle (rayon sol) : la grille recalculée, le relief sculpté remis à plat dessous
function citSol() {
  for (let i = 0; i < NV; i++) {
    const x = -VH + (i % VW) * VC,
      z = -VH + Math.floor(i / VW) * VC;
    TFIX[i] = Math.hypot(x, z) > RI - 5 || citDist(x, z) < CIT.P.sol ? 1 : 0;
    if (TFIX[i]) TH[i] = 0;
  }
}
// au chargement (juste avant le premier terraPlan, village.js) : le niveau posé, et si même le niveau 1 ne tient pas, une porte libre
function citInit() {
  const evo = Math.max(1, Math.min(6, save.evo || 1)),
    R = ilR(evo),
    avant = PLACE.x + ':' + PLACE.z + ':' + CITE;
  let e = citEchelle(PLACE.x, PLACE.z, PLACE.r, evo, R);
  if (e < 1) {
    const q = citRecule(R);
    if (q) {
      PLACE.x = q.x;
      PLACE.z = q.z;
      PLACE.r = q.r;
      e = citEchelle(PLACE.x, PLACE.z, PLACE.r, evo, R);
      persist();
    } else {
      e = 1;
      setTimeout(() => {
        toast("La Citadelle des portails n'a pas toute sa place : déplace-la avec le Marteau");
        toastT = 6;
      }, 1500);
    }
  }
  CITE = Math.max(1, e);
  if (avant === PLACE.x + ':' + PLACE.z + ':' + CITE) return;
  placeMettre();
  placeGardes();
  citSol();
  terraBase();
}
// l'île a évolué : la Citadelle grandit si elle a la place (la porte reste, le cercle part vers le fond), sinon une annonce le dit
function citGrandit() {
  if (VISIT.on) return;
  const evo = Math.max(1, Math.min(6, save.evo || 1)),
    e = citEchelle(PLACE.x, PLACE.z, PLACE.r, evo, RI);
  if (e > CITE) {
    CITE = e;
    placeSuit();
  }
  if (CITE < evo) {
    toast("La Citadelle des portails n'a pas la place de grandir");
    toastT = 5;
  }
}
// le niveau d'une île qu'on affiche (la sienne ou celle d'un autre) : rien n'est déplacé chez les autres
function citNiveau(evo) {
  CITE = Math.max(1, citEchelle(PLACE.x, PLACE.z, PLACE.r, evo, ilR(evo)));
}

// ---- le modèle : refait quand le niveau change, posé avec la place (rien si MODELS['set.citadelle'] n'existe pas)
let CITV = null;
function citVue() {
  const ok = !!MODELS['set.citadelle'];
  if (CITV && (!ok || CITV.userData.cite !== CITE)) {
    lob.remove(CITV);
    const i = llive.indexOf(CITV);
    if (i >= 0) llive.splice(i, 1);
    CITV = null;
  }
  if (!ok) return;
  if (!CITV) {
    CITV = lput('set.citadelle', CIT.x, 0, CIT.z, CIT.r, { lvl: CITE }, 'citadelle' + CITE);
    CITV.userData.cite = CITE;
    packsBatiment(null, CITV); // (V19.15) le style du Marchand, sur l'île d'essai « au maximum »
    // le halo du cristal : un sprite posé à l'endroit que donne le modèle (prep.lueur), qui palpite (citTick)
    const q = CITV.userData.prep.lueur;
    if (q) {
      const gl = new THREE.Sprite(glowM(0xb78cff, 0.8));
      gl.position.set(q[0], q[1], q[2]);
      gl.scale.setScalar(14);
      CITV.add(gl);
      CITV.userData.halo = gl;
    }
  }
  CITV.position.set(CIT.x, 0, CIT.z);
  CITV.rotation.y = CIT.r;
}

// ---- le sol de l'étage : un anneau de Rin à Rout, à la hauteur H, et les deux grands escaliers extérieurs (une volée en pente + un palier plat qui rejoint le chemin de ronde) ;
// walkAt (lobby/village.js) les connaît, vilGround les remet dans LWALK
// les escaliers dans le monde : { f: la volée (repère : origine au bas, +z vers le haut), L, l, p: le palier (origine au haut de la volée, +z vers le centre) }
function citEsc() {
  if (CIT.esc) return CIT.esc;
  const P = CIT.P;
  CIT.esc = P.escaliers.map(q => {
    const b = citMonde(Math.sin(q.bas) * q.r, Math.cos(q.bas) * q.r),
      h = citMonde(Math.sin(q.haut) * q.r, Math.cos(q.haut) * q.r),
      L = Math.hypot(h[0] - b[0], h[1] - b[1]),
      ux = (h[0] - b[0]) / L,
      uz = (h[1] - b[1]) / L,
      vx = -(h[0] - CIT.x) / q.r,
      vz = -(h[1] - CIT.z) / q.r;
    return { o: b, h, L, l: q.l, u: [ux, uz], v: [vx, vz], pz: q.r - P.Rout + 1 }; // pz : jusqu'où le palier entre dans le chemin de ronde
  });
  return CIT.esc;
}
// les obstacles du plan (P.obstacles : [x, z, rayon, y0, y1] dans le repère de la place : tour, fontaines, statues, braseros, tourelles, meubles du chemin de ronde…), dans le monde
function citObs() {
  if (!CIT.obs)
    CIT.obs = CIT.P.obstacles.map(o => {
      const w = citMonde(o[0], o[1]);
      return [w[0], w[1], o[2], o[3], o[4]];
    });
  return CIT.obs;
}
// le bassin en anneau autour de la tour : il bloque en bas, sauf sur les ponts (P.eau)
function citEau(x, z) {
  const E = CIT.P.eau,
    l = citLocal(x, z),
    d = Math.hypot(l[0], l[1]);
  if (d < E.r0 - 0.3 || d > E.r1 + 0.3) return false;
  for (const b of E.ponts) {
    const s = Math.sin(b.a),
      c = Math.cos(b.a);
    if (l[0] * s + l[1] * c > 0 && Math.abs(l[0] * c - l[1] * s) < b.l) return false;
  }
  return true;
}
// repère d'une volée (lx, lz) et du palier d'un escalier
const citEscF = (E, x, z) => {
    const dx = x - E.o[0],
      dz = z - E.o[1];
    return [dx * E.u[1] - dz * E.u[0], dx * E.u[0] + dz * E.u[1]];
  },
  citEscP = (E, x, z) => {
    const dx = x - E.h[0],
      dz = z - E.h[1];
    return [dx * E.v[1] - dz * E.v[0], dx * E.v[0] + dz * E.v[1]];
  };
function citWalk() {
  const P = CIT.P,
    W = [{ ring: 1, x: CIT.x, z: CIT.z, r0: P.Rin, r1: P.Rout, y: P.H }];
  for (const E of citEsc()) {
    W.push({ q: [E.o[0], E.o[1], E.u[1], E.u[0]], x0: -E.l / 2, x1: E.l / 2, z0: 0, z1: E.L, ya: 0, yb: P.H });
    W.push({
      q: [E.h[0], E.h[1], E.v[1], E.v[0]],
      x0: -E.l / 2 - 0.6,
      x1: E.l / 2 + 0.6,
      z0: -1.75,
      z1: E.pz,
      ya: P.H,
      yb: P.H
    });
  }
  return W;
}
// où est la colonne de lumière k (monde)
const citCol = k => {
  const q = CIT.P.colonnes[k];
  return citMonde(Math.sin(q.a) * q.d, Math.cos(q.a) * q.d);
};
const citHaut = y => y > CIT.P.H - 1.5;
// ---- les obstacles selon la hauteur y (la tour est un cercle de LOBS, qui bloque partout ; les piliers d'un portail portent leur étage)
// en bas : le rempart plein, sauf la porte ; en haut : le parapet extérieur, et l'intérieur sauf au-dessus des colonnes
function citBloque(x, z, y, m) {
  const P = CIT.P,
    d = citDist(x, z);
  if (d < P.emprise) {
    for (const o of citObs())
      if (y < o[4] && y + 1.8 > o[3] && Math.hypot(x - o[0], z - o[1]) < o[2] + 0.1) return true;
    if (!citHaut(y) && d < P.eau.r1 + 0.5 && citEau(x, z)) return true;
  }
  if (d > P.Rout - 0.6 && d < P.Rout + 6) {
    for (const E of citEsc()) {
      const f = citEscF(E, x, z),
        p = citEscP(E, x, z);
      // la volée : le garde-corps de chaque côté (de plain-pied, on y entre par le bas ou par le palier) ; le palier ouvre le parapet extérieur
      if (citHaut(y) && p[1] > -1.75 && p[1] < E.pz && Math.abs(p[0]) < E.l / 2 + 0.6) return false;
      // (les derniers 1,5 m de la volée sont ouverts : le palier commence)
      if (f[1] > 0 && f[1] < E.L - 1.5 && Math.abs(f[0]) < E.l / 2 + 0.4) return Math.abs(f[0]) > E.l / 2 - 0.25;
    }
  }
  if (d > P.Rout + 0.5 || d < P.Rin - 0.5) return false;
  const l = citLocal(x, z);
  if (!citHaut(y)) {
    if (d < P.Rin || d > P.Rout) return false;
    return !(l[1] > 0 && Math.abs(l[0]) < P.porte.w / 2 - 0.4 - (m || 0));
  }
  if (d > P.Rout - 0.6) return true;
  if (d < P.Rin + 0.6) {
    for (let k = 0; k < P.colonnes.length; k++) {
      const c = citCol(k);
      if (Math.hypot(x - c[0], z - c[1]) < P.colonnes[k].r + 1.6) return false;
    }
    return true;
  }
  return false;
}
// la grille de « Y aller » : en bas, le rempart (sauf la porte) ; en haut (le joueur est sur le chemin de ronde), tout sauf le chemin de ronde
const citGrille = (x, z, haut) =>
  haut ? citDist(x, z) < CIT.P.Rin + 0.6 || citDist(x, z) > CIT.P.Rout - 0.6 : citBloque(x, z, 0, 1.2); // en bas, la porte est rétrécie de 1,2 m (le chemin ne frôle pas le montant)
// ---- la cible de « Y aller » vers un portail : à son étage, le portail ; sinon, la colonne de lumière la plus proche (l'annonce dit de monter ou de descendre)
function citCible(G) {
  const haut = citHaut(LB.y);
  if (!!G.etage === haut) return { x: G.x, z: G.z, nom: G.t };
  let b = null,
    bd = 1e9;
  for (let k = 0; k < CIT.P.colonnes.length; k++) {
    const c = citCol(k),
      d = Math.hypot(c[0] - LB.x, c[1] - LB.z);
    if (d < bd) {
      bd = d;
      b = c;
    }
  }
  return { x: b[0], z: b[1], nom: G.t, col: haut ? 'descend' : 'monte' };
}

// ---- les colonnes de lumière : entrer dans l'une monte (ou descend) en douceur jusqu'à l'autre étage, puis pose 2 m hors de la colonne ; il faut en sortir pour la reprendre
// appelée à chaque image du lobby, le joueur libre : rend vrai pendant qu'il est porté
function citTick(dt) {
  const P = CIT.P;
  let M = CIT.mont;
  if (M) {
    M.t += dt;
    const u = Math.min(1, M.t / 1.5),
      k = u * u * (3 - 2 * u),
      w = Math.max(0, (u - 0.7) / 0.3),
      v = Math.min(1, u / 0.25);
    // il se laisse attirer au milieu de la colonne, monte, puis glisse jusqu'au point d'arrivée
    LB.vy = 0;
    LB.y = M.y0 + (M.y1 - M.y0) * k;
    LB.x = w > 0 ? M.cx + (M.ex - M.cx) * w * w * (3 - 2 * w) : M.sx + (M.cx - M.sx) * v;
    LB.z = w > 0 ? M.cz + (M.ez - M.cz) * w * w * (3 - 2 * w) : M.sz + (M.cz - M.sz) * v;
    if (u >= 1) {
      LB.x = M.ex;
      LB.z = M.ez;
      LB.y = M.y1;
      CIT.mont = null;
      CIT.dehors = true;
    }
    return true;
  }
  let dedans = false;
  for (let k = 0; k < P.colonnes.length; k++) {
    const q = P.colonnes[k],
      c = citCol(k),
      d = Math.hypot(LB.x - c[0], LB.z - c[1]);
    if (d < q.r + (CIT.dehors ? 0.4 : 0)) dedans = true;
    if (CIT.dehors || d >= q.r) continue;
    const bas = LB.y < 2,
      haut = LB.y > P.H - 2 && LB.y < P.H + 3;
    if (!bas && !haut) continue;
    // l'arrivée : 2 m hors de la colonne, vers l'extérieur sur le chemin de ronde, vers le centre dans la cour
    const rr = haut ? q.d - q.r - 2 : q.d + q.r + 2,
      e = citMonde(Math.sin(q.a) * rr, Math.cos(q.a) * rr);
    CIT.mont = { t: 0, sx: LB.x, sz: LB.z, y0: LB.y, y1: bas ? P.H : 0, cx: c[0], cz: c[1], ex: e[0], ez: e[1] };
    if (haut) CIT.mont.y1 = walkAt(e[0], e[1], 0);
    SND.play('clear');
    return true;
  }
  if (!dedans) CIT.dehors = false;
  return false;
}
// le halo du cristal palpite (à chaque image)
function citAnime(t) {
  if (CITV && CITV.userData.halo) {
    const h = CITV.userData.halo;
    h.scale.setScalar(14 + 1.6 * Math.sin(t * 2.1));
    h.material.opacity = 0.8 + 0.2 * Math.sin(t * 2.1);
  }
}
