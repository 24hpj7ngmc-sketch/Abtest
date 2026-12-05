// ===================== LES EFFETS DE LA PARTIE (chantier « effets ») : orbes au sol, totaux, onde de choc, seconde chance =====================
// Les effets que le joueur cumule (tir multiple, santé +50 %…) sont choisis dans l'interface (module commun EFFETS, interface/effets.js, copie de
// atelier/commun/effets.js) ; ici, les RÈGLES : S.fx = les totaux de chaque effet (des nombres, zéros au départ ; l'interface les pose à chaque prise
// par fxMaj), lus par les armes (armes.js), le joueur (joueur.js, degats.js), les héros (heros.js). Rien ici ne tire au hasard dans S.rnd (l'empreinte
// des parties sans effet reste la même) : les orbes ont leur propre hasard, S.rndO.
// Les orbes : un zombie abattu (par n'importe qui) peut lâcher une orbe dorée « ? » (S.orbes) ; elle reste ORBE_VIE secondes et se ramasse en marchant
// dessus (ORBE_PORTEE m). Mode « Ils s'échappent » seulement. Celui qui fait tourner la partie (l'hôte, ou le joueur seul) décide des orbes ; un invité
// annonce la sienne (orbePrise) par le réseau.
// Où tombe une orbe : le joueur est sur le toit, les zombies dans la rue et dans les étages. L'orbe tombe donc TOUJOURS SUR LE TOIT, à l'endroit du toit le
// plus proche de la mort du zombie (à 1,8 m des bords au moins, sur une case praticable : orbePlace), écartée des autres orbes.
// Fournit aux autres dossiers : FX_CLES, fxMaj, fxPoseTout, orbesStep, orbeTue, orbePrise, diffK, fxOnde (interface : effets.js ; tests).

const FX_CLES = [
  'degats',
  'cadence',
  'oeil',
  'multi',
  'perfo',
  'ricochet',
  'explosif',
  'grace',
  'sante',
  'peau',
  'regen',
  'vampire',
  'chance',
  'vitesse',
  'comp',
  'ultime',
  'onde',
  'pieces',
  'ville',
  'masse'
];
// les totaux à zéro (S.fx) ; les valeurs de chaque clé : voir atelier/docs/EFFETS-CONTRAT.md (le « ce que total veut dire »)
function fxZero() {
  const o = {};
  for (const k of FX_CLES) o[k] = 0;
  return o;
}
// l'interface pose le total d'un effet (après chaque prise) ; la Santé change la vie max tout de suite (le gain est soigné)
function fxMaj(S, k, total) {
  if (!FX_CLES.includes(k)) return;
  S.fx[k] = Number.isFinite(total) && total > 0 ? total : 0;
  if (k === 'sante' && !S.p.dead) {
    const avant = S.p.hpMax;
    S.p.hpMax = heroHp(S);
    if (S.p.hp > 0) S.p.hp = Math.min(S.p.hpMax, S.p.hp + Math.max(0, S.p.hpMax - avant));
  }
}
// tous les totaux d'un coup ({ clé: total }) : la reprise d'une partie, les tests
function fxPoseTout(S, totaux) {
  for (const k of FX_CLES) fxMaj(S, k, totaux && totaux[k]);
}

// ---------------------------------------------------------------- la difficulté qui monte (mode fuite seulement)
// la vie de chaque zombie × (1 + DIFF_PAR_JOUR × (jour − 1)) en plus de hpMul : le jour 1 ne change pas, le jour 10 vaut × 1,9 (voir NOTES.md : « Prochaine version (effets) »)
const DIFF_PAR_JOUR = 0.1;
const diffK = S => (S.mode === 'out' ? 1 + DIFF_PAR_JOUR * (Math.max(1, S.day) - 1) : 1);

// ---------------------------------------------------------------- les orbes
const ORBE_VIE = 28,
  ORBE_PORTEE = 2.6,
  ORBE_MAX = 8, // au plus 8 orbes au sol en même temps
  ORBE_ECART = 4; // secondes au moins entre deux orbes (hors boss)
// le nombre d'orbes visé pour la journée (4 à 6, avec le boss : il compte dans le lot), tiré à l'aube (startDay)
function orbesJour(S) {
  S.orbCible = 4 + Math.floor(S.rndO() * 3);
  S.orbN = 0;
  S.orbBoss = 0;
  S.orbT = 0;
}
// la case du toit où poser l'orbe d'un zombie mort en (x, z) : la plus proche du toit, loin des bords (1,8 m) et des autres orbes (3 m) ; null s'il n'y a rien
function orbePlace(S, x, z) {
  const m = 1.8,
    cx = Math.max(-(BX - m), Math.min(BX - m, x)),
    cz = Math.max(-(BZ - m), Math.min(BZ - m, z));
  const libre = (px, pz) => {
    for (const o of S.orbes) if (Math.hypot(o.x - px, o.z - pz) < 3) return false;
    return true;
  };
  // d'abord le point voulu, puis un anneau de plus en plus large autour
  const essais = [[cx, cz]];
  for (const r of [3.2, 6.4])
    for (let a = 0; a < 8; a++) essais.push([cx + Math.cos((a * Math.PI) / 4) * r, cz + Math.sin((a * Math.PI) / 4) * r]);
  let secours = null;
  for (const [ex, ez] of essais) {
    const c = nearWalk(NLV, Math.max(-(BX - m), Math.min(BX - m, ex)), Math.max(-(BZ - m), Math.min(BZ - m, ez)));
    if (c < 0) continue;
    const px = cellX(c),
      pz = cellZ(c);
    if (!secours) secours = [px, pz];
    if (libre(px, pz)) return [px, pz];
  }
  return secours;
}
// un zombie vient de mourir (appelé par killZ chez celui qui fait tourner la partie) : lâche-t-il une orbe ? Le boss (mastodonte) toujours ; les autres :
// une chance qui monte à chaque mort sans orbe (le reste du lot du jour ÷ les zombies qui restent), ×(1 + chanceux de l'équipe : S.orbBonus)
function orbeTue(S, i) {
  if (S.mode !== 'out' || S.phase !== 'day' || S.invite || S.orbOff || !S.orbes) return;
  const Z = S.z,
    boss = Z.ty[i] === 3;
  if (!boss) {
    if (S.orbes.length >= ORBE_MAX || S.t - S.orbT < ORBE_ECART) return;
    // le lot du jour (le boss compte dedans : on garde une orbe en réserve pour chaque boss qui reste à abattre)
    const lot = Math.round((S.orbCible || 0) * (1 + (S.orbBonus || 0))),
      bossRestants = Math.max(0, S.bossAt.length - (S.orbBoss || 0)),
      reste = lot - (S.orbN || 0) - bossRestants;
    if (reste <= 0) return;
    if (S.rndO() >= Math.min(1, reste / Math.max(1, (S.left + 1) * 0.9))) return;
  }
  const q = orbePlace(S, Z.x[i], Z.z[i]);
  if (!q) return;
  if (boss) S.orbBoss = (S.orbBoss || 0) + 1;
  S.orbN = (S.orbN || 0) + 1;
  S.orbT = S.t;
  S.orbTotal = (S.orbTotal || 0) + 1;
  const o = { id: ++S.orbId, x: q[0], y: H, z: q[1], t: ORBE_VIE };
  S.orbes.push(o);
  S.ev.push({ k: 'orbe', id: o.id, x: o.x, y: o.y, z: o.z });
}
// le temps des orbes (appelé par step) : elles s'éteignent au bout de ORBE_VIE s ; celui qui joue ici les ramasse en marchant dessus
function orbesStep(S, dt) {
  if (!S.orbes || !S.orbes.length) return;
  const p = S.p,
    peut = !p.dead && !(p.down > 0) && !S.invite;
  for (let k = S.orbes.length - 1; k >= 0; k--) {
    const o = S.orbes[k];
    o.t -= dt;
    if (peut && Math.abs(p.y - o.y) < 2.4 && Math.hypot(p.x - o.x, p.z - o.z) < ORBE_PORTEE) orbePrise(S, o.id, 1);
    else if (o.t <= 0 && !S.invite) {
      S.orbes.splice(k, 1);
      S.ev.push({ k: 'orbeFin', id: o.id, x: o.x, y: o.y, z: o.z });
    }
  }
}
// l'orbe id est ramassée par le joueur qui (1 : celui d'ici ; un invité : son numéro, posé par l'interface) ; vrai si elle était encore là.
// S.fxN compte les choix accordés (orbes ramassées + le rattrapage de départ) : il part dans l'état de l'hôte pour le pote qui arrive en cours de partie.
function orbePrise(S, id, qui) {
  const k = S.orbes ? S.orbes.findIndex(o => o.id === id) : -1;
  if (k < 0) return false;
  const o = S.orbes.splice(k, 1)[0];
  S.fxN = (S.fxN || 0) + 1;
  S.orbPris = (S.orbPris || 0) + 1;
  S.ev.push({ k: 'orbePris', id, x: o.x, y: o.y, z: o.z, qui: qui || 1, n: S.fxN });
  return true;
}

// ---------------------------------------------------------------- l'onde de choc (effet) : tous les 40 / total zombies tués, une onde autour du joueur
const ONDE_R = 10;
function fxOnde(S) {
  const p = S.p,
    Z = S.z,
    dmg = 55 * hpMul(S.day) * (1 + S.fx.degats);
  S.ev.push({ k: 'ondeFx', x: p.x, y: p.y, z: p.z, r: ONDE_R });
  S.fxOndeBusy = true;
  gridEach(S, p.x, p.z, ONDE_R + 1.5, i => {
    if (Z.st[i] === 0 || Z.fant[i] || Math.abs(Z.y[i] - p.y) > 6) return;
    const dx = Z.x[i] - p.x,
      dz = Z.z[i] - p.z;
    if (dx * dx + dz * dz > ONDE_R * ONDE_R) return;
    if (!hurtZ(S, i, dmg, 'o') && Z.st[i] !== 0) Z.slow[i] = Math.max(Z.slow[i], 2.5);
  });
  S.fxOndeBusy = false;
}
// un zombie est mort pour ce joueur (killZ, hors crédit d'invité) : l'onde de choc se charge
function fxMort(S, src) {
  const t = S.fx.onde;
  if (!(t > 0) || S.fxOndeBusy || src === 'o') return;
  S.fxOndeN = (S.fxOndeN || 0) + 1;
  if (S.fxOndeN >= 40 / t) {
    S.fxOndeN = 0;
    fxOnde(S);
  }
}
