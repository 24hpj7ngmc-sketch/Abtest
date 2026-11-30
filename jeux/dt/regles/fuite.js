// ===================== « ILS S'ÉCHAPPENT » (V5.8) : l'avenue géante, les attaquants, les fuyards qui chargent =====================
// Trois règles propres au mode fuite, pour que camper au rez-de-chaussée ne suffise plus :
//  1. une seule avenue géante nord-sud (V6.0 : 52 m, comme l'immeuble), ouverte dès le jour 1 par ses deux bouts ; l'Est, l'Ouest et les ruelles restent barricadés
//     (applyMode : newRun applique à ROADS et aux nids des murs le jeu de valeurs du mode de la partie) ;
//  2. des attaquants (Z.atk 1) : une part des zombies ne fuit pas, elle monte par l'escalier jusqu'au joueur (insideStep, comme les
//     envahisseurs et les zombies de « Ils arrivent » dans l'immeuble) ; dehors, elle marche vers lui (atkWalk) ; atkShare : 25 % au jour 1,
//     50 % au jour 10 ;
//  3. un fuyard qui passe à moins de 5 m d'un joueur le charge et le mord (chargeStep, Z.chg), puis le lâche à plus de 12 m et reprend sa route.
// Fournit aux autres fichiers des règles : applyMode, atkShare, fuiteCibles, chargeStep, atkWalk, atkSort, cibleDehors.

// ---------------------------------------------------------------- le mode d'une partie : les routes et les nids des murs
// recopie dans ROADS et dans les huit nids de mur (SLOTS 16 à 23) les valeurs du mode m ('in' ou 'out') ; sans effet pour « Ils arrivent »
// (les valeurs d'origine sont recopiées telles quelles)
function applyMode(m) {
  const mode = m === 'out' ? 'out' : 'in',
    set = ROADS_MODE[mode];
  ROADS.forEach((R, r) => Object.assign(R, set[r]));
  MURS_MODE[mode].forEach((q, k) => {
    const s = SLOTS[16 + k],
      R = ROADS[q.r];
    s.r = q.r;
    s.x = R.b[0] + R.px * q.off - R.dx * 0.1;
    s.z = R.b[1] + R.pz * q.off - R.dz * 0.1;
    s.n = q.n;
  });
}

// la tranche (1,5 m ; V6.0 : 3,25 m sur l'avenue de 52 m, 16 tranches) du mur d'avenue où grimpe le zombie i, pour compter ceux qui s'entassent (S.wallBin : 16 tranches par route au plus)
const wallBinI = (Z, i) => {
  const R = ROADS[Z.road[i]];
  return Z.road[i] * 16 + clamp(Math.floor(((Z.off[i] + R.wh) * R.wb) / (2 * R.wh)), 0, R.wb - 1);
};

// ---------------------------------------------------------------- les attaquants : leur part
// la part des naissances qui attaquent : 25 % au jour 1, puis linéairement jusqu'à 50 % au jour 10, 50 % ensuite
const atkShare = d => (d >= 10 ? 0.5 : 0.25 + (0.25 * (Math.max(1, d) - 1)) / 9);

// ---------------------------------------------------------------- les joueurs que les zombies visent
// les joueurs vivants et debout : l'hôte (S.p, numéro 1) puis les invités (S.mCibles chez l'hôte, numéros 2, 3…) ; refait à chaque pas
// par zombiesStep dans S.fCib : { id, x, y, z, lv }
function fuiteCibles(S) {
  const L = [],
    p = S.p;
  if (!p.dead && !(p.down > 0)) L.push({ id: 1, x: p.x, y: p.y, z: p.z, lv: S.plv });
  if (S.mCibles) S.mCibles.forEach((c, k) => L.push({ id: 2 + k, x: c.x, y: c.y, z: c.z, lv: c.lv }));
  S.fCib = L;
}
// la cible est-elle dehors, au sol (rue, place, devant les façades) ? Sinon elle est dans l'immeuble, sur un balcon, sur le toit ou en l'air
const cibleDehors = (lv, x, z) => lv === 0 && (Math.abs(x) > BX + 0.15 || Math.abs(z) > BZ + 0.15);

// ---------------------------------------------------------------- les sorties du hall : les vingt rideaux de fer
// MOUTHS : devant chaque rideau (3 par façade est et ouest, 7 par façade nord et sud : 20 en tout), un point dehors (0,6 m) et un point dedans (1,6 m) ; FOUT : le champ de marche du
// rez-de-chaussée vers ces points du dedans (les attaquants qui doivent sortir le suivent)
const MOUTHS = [];
for (let f = 0; f < 4; f++) for (const u of SUS(f)) MOUTHS.push({ f, u, out: facePt(f, u, 0.6), inn: facePt(f, u, -1.6) });
const FOUT = bfs(
  0,
  MOUTHS.map(q => nearWalk(0, q.inn[0], q.inn[1]))
);
// le rideau le plus proche du point (x, z)
function mouthNear(x, z) {
  let best = MOUTHS[0],
    bd = 1e9;
  for (const q of MOUTHS) {
    const d = Math.hypot(q.out[0] - x, q.out[1] - z);
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  return best;
}
// le prochain point sur la route de (x, z) à (tx, tz) dehors : le but, ou le coin de l'immeuble à contourner (comme outRoute) ;
// renvoie [x, z, direct] (direct : c'est le but lui-même)
function aroundBox(x, z, tx, tz) {
  if (!segHitsBox(x, z, tx, tz, BX + 0.3, BZ + 0.3)) return [tx, tz, true];
  const cx0 = BX + BALD + 0.8,
    cz0 = BZ + BALD + 0.8;
  let best = null,
    bl = 1e9;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const cx = sx * cx0,
        cz = sz * cz0;
      if (Math.hypot(cx - x, cz - z) < 1 || segHitsBox(x, z, cx, cz, BX + 0.3, BZ + 0.3)) continue;
      const l = Math.hypot(cx - x, cz - z) + Math.hypot(tx - cx, tz - cz);
      if (l < bl) {
        bl = l;
        best = [cx, cz, false];
      }
    }
  return best || [tx, tz, true];
}

// ---------------------------------------------------------------- les attaquants dehors
// un attaquant dehors (Z.st 1, Z.atk 1), à son pas : vers le joueur visé (le plus proche, la hauteur compte double) ; si celui-ci est
// dehors au sol, il marche vers lui (en contournant l'immeuble) et le mord à portée ; sinon il rentre par le rideau le plus proche
// (Z.st 3, rez-de-chaussée) et monte par l'escalier comme les autres
function atkWalk(S, i, dt, pace) {
  const Z = S.z,
    L = S.fCib;
  if (Z.y[i] > 0) Z.y[i] = Math.max(0, Z.y[i] - 9 * dt);
  let c = null,
    bs = 1e12;
  for (const q of L) {
    const dx = q.x - Z.x[i],
      dy = q.y - Z.y[i],
      dz = q.z - Z.z[i],
      s = dx * dx + dz * dz + 4 * dy * dy;
    if (s < bs) {
      bs = s;
      c = q;
    }
  }
  // plus personne à viser (tous à terre) : il attend
  if (!c) return;
  const dehors = cibleDehors(c.lv, c.x, c.z);
  let tx, tz, final;
  if (dehors) [tx, tz, final] = aroundBox(Z.x[i], Z.z[i], c.x, c.z);
  else {
    const q = mouthNear(Z.x[i], Z.z[i]);
    [tx, tz, final] = aroundBox(Z.x[i], Z.z[i], q.out[0], q.out[1]);
    // le rideau visé (son numéro dans MOUTHS), pour y entrer
    Z.u[i] = MOUTHS.indexOf(q);
  }
  const dx = tx - Z.x[i],
    dz = tz - Z.z[i],
    dl = Math.hypot(dx, dz),
    sp = Z.sp[i] * pace * dt;
  if (dl > 0.05) {
    Z.yaw[i] = Math.atan2(dx, dz);
    const m = Math.min(Math.max(0, dehors && final ? dl - 0.7 : dl), sp);
    Z.x[i] += (dx / dl) * m;
    Z.z[i] += (dz / dl) * m;
  }
  if (dehors) {
    if (final) zBite(S, i, dt);
  } else if (final && dl < 0.45) {
    // devant le rideau : il entre dans le hall
    const q = MOUTHS[Z.u[i]];
    Z.f[i] = q.f;
    Z.st[i] = 3;
    Z.lv[i] = 0;
    Z.y[i] = 0;
    Z.x[i] = q.inn[0];
    Z.z[i] = q.inn[1];
    Z.u[i] = -1;
    Z.inv[i] = 0;
    Z.yaw[i] = Math.atan2(-FACES[q.f][0], -FACES[q.f][1]);
  }
}
// un attaquant dans le hall (Z.st 3, niveau 0) dont la cible est dehors au sol : il suit FOUT jusqu'au rideau le plus proche et sort
// (Z.st 1) ; le pas fait, renvoie true
function atkSort(S, i, dt, pace) {
  const Z = S.z,
    T = ZT[Z.ty[i]],
    c = cellI(Z.x[i], Z.z[i]);
  Z.tr[i] = 0;
  Z.y[i] = 0;
  if (c >= 0 && FOUT[c] < 1.2) {
    const q = mouthNear(Z.x[i], Z.z[i]);
    Z.st[i] = 1;
    Z.wp[i] = 0;
    Z.x[i] = q.out[0];
    Z.z[i] = q.out[1];
    Z.f[i] = q.f;
    Z.yaw[i] = Math.atan2(FACES[q.f][0], FACES[q.f][1]);
    return true;
  }
  const best = fieldNext(FOUT, c);
  let tx, tz;
  if (best >= 0) {
    tx = cellX(best);
    tz = cellZ(best);
  } else {
    const q = mouthNear(Z.x[i], Z.z[i]);
    tx = q.inn[0];
    tz = q.inn[1];
  }
  const dx = tx - Z.x[i],
    dz = tz - Z.z[i],
    dl = Math.hypot(dx, dz);
  if (dl > 0.05) {
    Z.yaw[i] = Math.atan2(dx, dz);
    const m = Math.min(dl, T.rs * pace * dt);
    Z.x[i] += (dx / dl) * m;
    Z.z[i] += (dz / dl) * m;
  }
  return true;
}

// ---------------------------------------------------------------- les fuyards qui chargent
// CHG_ON : à moins de cette distance (m) d'un joueur, un fuyard le charge ; CHG_OFF : à plus de cette distance, il le lâche
const CHG_ON = 5,
  CHG_OFF = 12;
// il lâche sa cible : il reprend sa fuite (dans le hall, vers le rideau le plus proche ; dehors, la route la plus proche, outRoute)
function chargeLache(S, i) {
  const Z = S.z;
  Z.chg[i] = 0;
  Z.dec[i] = 0;
  if (Math.abs(Z.x[i]) < BX - 0.2 && Math.abs(Z.z[i]) < BZ - 0.2) {
    const q = mouthNear(Z.x[i], Z.z[i]);
    Z.cx[i] = q.out[0];
    Z.cz[i] = q.out[1];
    Z.wp[i] = 4;
  } else mSurRoute(S, i);
}
// un fuyard au sol (Z.st 1, Z.y < 0,5) à son pas : charge-t-il ? Il vise un joueur debout à moins de 5 m, à peu près à sa hauteur (écart < 2 m),
// sans mur entre eux (rayWall comme zBite) ; la charge dure tant que le joueur reste à moins de 12 m, à sa hauteur et debout. Renvoie true si
// le zombie charge (son pas est fait : il court sur lui à sa vitesse et mord à portée), false s'il continue sa fuite
function chargeStep(S, i, dt, pace) {
  const Z = S.z,
    L = S.fCib;
  let c = null;
  if (Z.chg[i]) {
    c = L.find(q => q.id === Z.chg[i]) || null;
    if (!c || Math.abs(c.y - Z.y[i]) >= 2 || Math.hypot(c.x - Z.x[i], c.z - Z.z[i]) > CHG_OFF) {
      chargeLache(S, i);
      return false;
    }
  } else {
    let bd = CHG_ON * CHG_ON;
    for (const q of L) {
      const dx = q.x - Z.x[i],
        dz = q.z - Z.z[i],
        d2 = dx * dx + dz * dz;
      if (d2 >= bd || Math.abs(q.y - Z.y[i]) >= 2) continue;
      const d = Math.sqrt(d2) || 0.001;
      if (d > 0.05 && rayWall(Z.x[i], Z.y[i] + 0.85, Z.z[i], dx / d, 0, dz / d, d) < d - 0.05) continue;
      bd = d2;
      c = q;
    }
    if (!c) return false;
    Z.chg[i] = c.id;
  }
  const dx = c.x - Z.x[i],
    dz = c.z - Z.z[i],
    dl = Math.hypot(dx, dz);
  if (dl > 0.05) {
    Z.yaw[i] = Math.atan2(dx, dz);
    const m = Math.min(Math.max(0, dl - 0.7), Z.sp[i] * pace * dt);
    Z.x[i] += (dx / dl) * m;
    Z.z[i] += (dz / dl) * m;
  }
  zBite(S, i, dt);
  return true;
}
