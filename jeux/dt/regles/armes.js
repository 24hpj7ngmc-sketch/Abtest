// ===================== LES ARMES DU JOUEUR : fusil, pistolet, assaut, sniper, pompe, lance-flammes, masse =====================
// WEAP : les profils (multiplicateurs du fusil) ; shoot : un tir (appelé par finishP à la cadence de l'arme) ; la masse : un coup en arc
// qui frappe les zombies proches et casse les cloisons visées.
// Fournit aux autres dossiers : WEAP, WKEYS, weapOf (affichage, interface : choix de l'arme, photos, sons) ; useMasse (interface).

// les armes de L'Île des Cinq (mode « Ils s'échappent » ; « Ils arrivent » garde le fusil). Le fusil est la référence ; l'arbre « Fusil »
// (Calibre, Cadence, Œil de lynx, Perforant, Balles explosives) vaut pour toutes.
// n, short : noms (menu, barre) ; dmg et rate multiplient les dégâts et la cadence du fusil (S.P.rDmg, S.P.rRate) ; range : portée (m) ;
// crit : chance de critique en plus ; critK : multiplicateur du critique ; pierce : zombies traversés en plus ; wall : dégâts d'une balle perdue
// dans une cloison ; zoom : grossissement en visée ; kick : recul (affichage) ; scope : lunette (tenir Viser, relâcher tire : interface) ;
// pellets, spread : plombs et dispersion (pompe) ; flame, cone : lance-flammes et demi-angle du cône
const WEAP = {
  fusil: { n: 'Fusil', short: 'Fusil', dmg: 1, rate: 1, range: 150, crit: 0, critK: 2.5, pierce: 0, wall: 1, zoom: 1.5, kick: 1 },
  pistolet: {
    n: 'Pistolet',
    short: 'Pistolet',
    dmg: 1.4,
    rate: 0.86,
    range: 60,
    crit: 0.05,
    critK: 2.5,
    pierce: 0,
    wall: 1,
    zoom: 1.35,
    kick: 1
  },
  assaut: {
    n: "Fusil d'assaut",
    short: 'Assaut',
    dmg: 0.7,
    rate: 1.95,
    range: 50,
    crit: -0.02,
    critK: 2.5,
    pierce: 0,
    wall: 0.6,
    zoom: 1.5,
    kick: 0.55
  },
  sniper: {
    n: 'Fusil de sniper',
    short: 'Sniper',
    dmg: 4.6,
    rate: 0.27,
    range: 160,
    crit: 0.13,
    critK: 3,
    pierce: 1,
    wall: 3,
    zoom: 4,
    kick: 2.2,
    scope: 1
  },
  // fusil à pompe (8 plombs en gerbe, dégâts qui baissent avec la distance, casse bien les cloisons) et lance-flammes (cône de 10 m, enflamme)
  pompe: {
    n: 'Fusil à pompe',
    short: 'Pompe',
    dmg: 0.62,
    rate: 0.22,
    range: 30,
    crit: 0,
    critK: 2,
    pierce: 0,
    wall: 2.2,
    zoom: 1.25,
    kick: 2.4,
    pellets: 8,
    spread: 0.075
  },
  lance: {
    n: 'Lance-flammes',
    short: 'Flammes',
    dmg: 0.38,
    rate: 2.7,
    range: 10,
    crit: -1,
    critK: 1,
    pierce: 0,
    wall: 0,
    zoom: 1.1,
    kick: 0.12,
    flame: 1,
    cone: 0.38
  }
};
// (touche, V7.8) le tir dans la tête : un tir (balle ou plomb ; pas la masse ni le lance-flammes, dont les dégâts sont de zone) dont
// l'impact est dans le haut du zombie fait × TETE_MULT, × TETE_SNIPER au sniper, multipliés avec le reste (critique, arbre, prédilection…).
// Même valeur dans les trois parties (contrat TOUCHE).
const TETE_MULT = 1.5,
  TETE_SNIPER = 2;
// la hauteur de l'impact (mètres, pour une taille sc = 1 ; × ZT.sc) à partir de laquelle on est dans la tête, selon le type de zombie, et la limite
// du haut (casque et cheveux compris). Mesuré sur le modèle (gfx/models/toit.js : hanches à 0,9 m, buste de 0,66, tête de 0,25 de haut) : tête de
// 1,55 à 1,95 m ; le sprinteur court penché (buste à 0,55 rad) : tête de 1,4 à 1,75 m ; le coureur est penché de 0,22 en jeu : 1,5.
// Tous les types ont une tête (aucun zombie sans tête nette dans ce jeu).
const TETE_H = [1.55, 1.5, 1.55, 1.55, 1.4, 1.55, 1.55, 1.55],
  TETE_TOP = 2.05,
  TOUCHE_MAX = 8;
// (touche) un coup du joueur sur le zombie i : noté une fois par zombie dans tch (les plombs d'une gerbe, les coups d'une même frappe s'additionnent) ;
// d : dégâts, h : la part qui vient d'un tir dans la tête, c : un critique au hasard, k : il est mort, x/y/z : au-dessus de sa tête (y), pour le chiffre.
// Rien de plus que TOUCHE_MAX zombies par tir (le X du viseur, lui, compte tous les coups).
function toucheNote(S, tch, i, d, tete, crit, kill) {
  let e = null;
  for (let q = 0; q < tch.length; q++)
    if (tch[q].i === i) {
      e = tch[q];
      break;
    }
  if (!e) {
    if (tch.length >= TOUCHE_MAX) return;
    const Z = S.z;
    e = { i, d: 0, h: 0, c: false, k: false, x: Z.x[i], y: Z.y[i] + 1.9 * ZT[Z.ty[i]].sc, z: Z.z[i] };
    tch.push(e);
  }
  e.d += d;
  if (tete) e.h += d;
  if (crit) e.c = true;
  if (kill) e.k = true;
}
// l'ordre des armes au menu
const WKEYS = ['fusil', 'pistolet', 'assaut', 'sniper', 'pompe', 'lance'];
// l'arme en main (toujours le fusil en « Ils arrivent »)
const weapOf = S => WEAP[S.mode === 'out' && WEAP[S.weap] ? S.weap : 'fusil'];
// le lance-flammes : tout ce qui est dans le cône devant (10 m, ~22°), sans mur entre deux, brûle (40 zombies au plus par tic)
function flameShoot(S, W) {
  const p = S.p,
    P = S.P,
    d = viewDir(p),
    o = eyeP(p),
    Z = S.z,
    R = W.range,
    cosCone = Math.cos(W.cone);
  let nHit = 0,
    kill = false;
  const tch = [];
  gridEach(S, o[0] + d[0] * R * 0.5, o[2] + d[2] * R * 0.5, R * 0.6 + 1, i => {
    if (Z.st[i] === 0 || Z.fant[i] || nHit >= 40) return;
    const T = ZT[Z.ty[i]],
      vx = Z.x[i] - o[0],
      vy = Z.y[i] + T.sc - o[1],
      vz = Z.z[i] - o[2],
      l = Math.hypot(vx, vy, vz);
    if (l > R + T.r || l < 0.05 || (vx * d[0] + vy * d[1] + vz * d[2]) / l < cosCone) return;
    if (rayWall(o[0], o[1], o[2], vx / l, vy / l, vz / l, l) < l - T.r - 0.1) return;
    nHit++;
    // V16.2 (Neutre) : un lance-flammes neutre ne brûle pas (aucun effet d'élément)
    if (S.elArme !== 'neutre') Z.burn[i] = Math.max(Z.burn[i], 2.5);
    const dg = P.rDmg * W.dmg * predilK(S) * (1 + S.fx.degats);
    if (S.hero) heroOnHit(S, i, dg, Z.x[i], Z.y[i] + 1, Z.z[i]);
    const hp0 = Z.hp[i],
      mort = hurtZ(S, i, dg, 'p');
    fxApres(S, i, hp0, dg, mort);
    if (mort) kill = true;
    toucheNote(S, tch, i, dg, false, false, mort);
  });
  const t = rayWall(o[0], o[1], o[2], d[0], d[1], d[2], R);
  S.ev.push({
    k: 'shot',
    x: o[0] + d[0] * t,
    y: o[1] + d[1] * t,
    z: o[2] + d[2] * t,
    hit: nHit > 0,
    kill,
    crit: false,
    w: 'lance',
    flame: 1,
    tch
  });
}
// un tir de l'arme en main (appelé par finishP à sa cadence) : lance-flammes, gerbe de plombs (pompe), ou une balle ; pousse l'événement 'shot'
function shoot(S) {
  const p = S.p,
    W = weapOf(S);
  if (S.mode === 'out' && W.flame) return flameShoot(S, W);
  if (S.mode === 'out' && W.pellets) {
    const yaw0 = p.yaw,
      pitch0 = p.pitch;
    let anyHit = false,
      anyKill = false,
      anyCrit = false,
      firstEv = null;
    const tch = [];
    // chaque plomb part dans une direction tirée au hasard dans un disque de rayon spread autour du regard
    // (effet Tir multiple à la pompe : 4 plombs de plus par prise)
    for (let k = 0, np = W.pellets + 4 * Math.min(3, Math.round(S.fx.multi)); k < np; k++) {
      const a = S.rnd() * 6.283,
        r = W.spread * Math.sqrt(S.rnd());
      p.yaw = yaw0 + Math.cos(a) * r;
      p.pitch = pitch0 + Math.sin(a) * r;
      const e = shootOne(S, W, k, tch);
      if (!firstEv) firstEv = e;
      anyHit = anyHit || e.hit;
      anyKill = anyKill || e.kill;
      anyCrit = anyCrit || e.crit;
    }
    p.yaw = yaw0;
    p.pitch = pitch0;
    S.ev.push({
      k: 'shot',
      x: firstEv.x,
      y: firstEv.y,
      z: firstEv.z,
      hit: anyHit,
      kill: anyKill,
      crit: anyCrit,
      w: 'pompe',
      pellets: 1,
      tch
    });
    return;
  }
  const e = shootOne(S, W, -1, []);
  S.ev.push(e);
  // effet Tir multiple : une balle de plus par prise, en éventail (±0,05 rad), mêmes dégâts ; chacune a son événement (traçante, touche)
  const n = Math.min(3, Math.round(S.fx.multi));
  if (n > 0) {
    const yaw0 = p.yaw;
    for (let k = 1; k <= n; k++) {
      p.yaw = yaw0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.05;
      const e2 = shootOne(S, W, -1, []);
      e2.extra = 1;
      S.ev.push(e2);
    }
    p.yaw = yaw0;
  }
}
// effets, après un coup du joueur sur le zombie i (vie avant : hp0 ; dégâts dmg) : Vampire (une part des dégâts, au plus sa vie, soigne), Coup de grâce
// (un zombie sous le seuil de vie meurt ; le mastodonte prend ×2 à la place : rien de plus ici, géré dans fxGrace)
function fxApres(S, i, hp0, dmg, mort) {
  const f = S.fx;
  if (f.vampire > 0 && !S.p.dead && S.p.down <= 0) S.p.hp = Math.min(S.p.hpMax, S.p.hp + Math.min(dmg, Math.max(0, hp0)) * f.vampire);
}
// Coup de grâce : renvoie les dégâts à infliger au zombie i (vie hp, vie de départ hm) : s'il est sous le seuil, ce qu'il lui faut pour mourir ; le mastodonte : ×2
function fxGrace(S, i, dmg) {
  const g = S.fx.grace,
    Z = S.z;
  if (!(g > 0) || Z.hp[i] <= 0) return dmg;
  if (Z.ty[i] === 3) return Z.hp[i] < Z.hm[i] * g ? dmg * 2 : dmg;
  return Z.hp[i] <= Z.hm[i] * g ? Math.max(dmg, Z.hp[i] + 1) : dmg;
}
// une balle (ou un plomb du fusil à pompe : pellet ≥ 0, son numéro) ; renvoie l'événement du tir sans le pousser.
// La balle s'arrête au premier mur (ou au sol) ; elle touche les zombies proches de sa ligne, du plus près au plus loin, jusqu'à pierce
// (−25 % à chaque zombie traversé) ; si elle n'est pas arrêtée par un zombie et finit dans une cloison, elle l'abîme (mode fuite).
function shootOne(S, W, pellet, tch) {
  const p = S.p,
    P = S.P,
    d = viewDir(p),
    o = eyeP(p),
    Z = S.z,
    // V4.8 : les balles de Vent traversent un zombie de plus (+ ePierce, la branche du lobby)
    pierce0 = P.rPierce + Math.round(S.fx.perfo) + W.pierce + (S.elArme === 'vent' ? 1 + (S.hm.ePierce || 0) : 0),
    // V4.8 : prédilection (arme de l'élément du héros : +10 %) ; Zéphyr frappe plus fort de loin (+20 % au-delà de 30 m, +5 points par pA)
    predil = predilK(S),
    loinK = S.hero === 'vent' ? 1.2 + 0.05 * (S.hm.pA || 0) : 1,
    // V4.9 : Sniper, tir chargé (×2, 3 zombies de plus) : voies.js
    charge = S.p.tirCh ? 1 : 0,
    pierce = pierce0 + 3 * charge;
  // V4.9 : Artilleur, plus de portée
  let tWall = W.range + porteeVoie(S);
  if (d[1] < -1e-3) tWall = Math.min(tWall, o[1] / -d[1]);
  const wallHit = rayWallHit(o[0], o[1], o[2], d[0], d[1], d[2], tWall);
  tWall = wallHit.t;
  // les zombies dont la poitrine passe à moins de tol de la ligne (un peu plus large au loin), avant le mur
  const hits = [];
  for (let k = 0; k < S.nAct; k++) {
    const i = S.act[k];
    // V4.3 : les fantômes du multi (foule lointaine chez un invité) ne se touchent pas
    if (Z.st[i] === 0 || Z.fant[i]) continue;
    const T = ZT[Z.ty[i]],
      cx = Z.x[i] - o[0],
      cy = Z.y[i] + 1.05 * T.sc - o[1],
      cz = Z.z[i] - o[2],
      t = cx * d[0] + cy * d[1] + cz * d[2];
    if (t < 0.3 || t > tWall + 0.4) continue;
    const miss2 = cx * cx + cy * cy + cz * cz - t * t,
      tol = T.r * 1.15 + 0.2 + t * 0.018;
    if (miss2 > tol * tol) continue;
    hits.push([t, i]);
  }
  hits.sort((a, b) => a[0] - b[0]);
  let end = null,
    kill = false,
    crit = false,
    first = true,
    pierceMul = 1,
    tue = -1;
  for (let h = 0; h < hits.length && h < pierce; h++) {
    const i = hits[h][1],
      c = S.rnd() < P.rCrit + W.crit + S.fx.oeil;
    crit = crit || c;
    // (touche) tir dans la tête : la hauteur de l'impact = celle du rayon au point le plus proche de l'axe vertical du zombie
    let tete = false;
    const h2 = d[0] * d[0] + d[2] * d[2];
    if (h2 > 1e-6) {
      const sc = ZT[Z.ty[i]].sc,
        yr = o[1] + d[1] * Math.max(0, ((Z.x[i] - o[0]) * d[0] + (Z.z[i] - o[2]) * d[2]) / h2) - Z.y[i];
      tete = yr >= TETE_H[Z.ty[i]] * sc && yr <= TETE_TOP * sc;
    }
    // plombs : pleins jusqu'à 6 m, puis de moins en moins jusqu'à 30 % à la portée
    let dmg =
      P.rDmg *
      (1 + S.fx.degats) *
      W.dmg *
      (c ? W.critK : 1) *
      pierceMul *
      predil *
      (hits[h][0] > 30 ? loinK : 1) *
      (1 + charge) *
      (S.voie ? voieDegats(S, i, hits[h][0]) : 1) *
      (W.pellets ? Math.max(0.3, 1 - (Math.max(0, hits[h][0] - 6) / (W.range - 6)) * 0.7) : 1) *
      (tete ? (W === WEAP.sniper ? TETE_SNIPER : TETE_MULT) : 1);
    pierceMul *= 0.75;
    dmg = fxGrace(S, i, dmg);
    if (S.hero) heroOnHit(S, i, dmg, Z.x[i], Z.y[i] + 1, Z.z[i]);
    const x = Z.x[i],
      y = Z.y[i] + 1.05 * ZT[Z.ty[i]].sc,
      z = Z.z[i];
    if (first) end = [x, y, z];
    first = false;
    // V4.7 : balles incendiaires (le feu posé avant le coup part aussi vers l'hôte chez un invité)
    if (P.rFeu && S.mode === 'out' && S.rnd() < P.rFeu / (W.pellets || 1)) {
      Z.burn[i] = Math.max(Z.burn[i], 3.5);
      S.ev.push({ k: 'allume', x, y, z });
    }
    // V4.9 : Lame, Exécution (voies.js)
    const hp0 = Z.hp[i],
      mort = hurtZ(S, i, dmg, 'p') || (S.voie && voieAcheve(S, i));
    fxApres(S, i, hp0, dmg, mort);
    if (mort) {
      kill = true;
      tue = i;
    }
    toucheNote(S, tch, i, dmg, tete, c, mort);
    if (P.rExp) boom(S, x, y, z, 1.7, P.rDmg * W.dmg * P.rExp * (c ? W.critK : 1), 'p', 's');
    // effet Balles explosives : petite (1) ou grosse (2) explosion à l'impact, en plus de celles de l'arbre
    if (S.fx.explosif > 0)
      boom(
        S,
        x,
        y,
        z,
        S.fx.explosif > 1 ? 2.6 : 1.9,
        P.rDmg * (1 + S.fx.degats) * W.dmg * (S.fx.explosif > 1 ? 0.6 : 0.35) * (c ? W.critK : 1),
        'p',
        's'
      );
  }
  // V4.7 : ricochet et arc électrique (mode fuite ; pour la pompe, seul le premier plomb)
  if (S.mode === 'out' && pellet <= 0 && hits.length) {
    const deja = hits.slice(0, pierce).map(h => h[1]);
    // (effet Ricochet : des rebonds en plus, comme ceux de l'arbre ; il part aussi d'un zombie touché mais pas tué)
    const rico = P.rRico + Math.round(S.fx.ricochet);
    if (rico && tue >= 0) balleSaute(S, tue, rico, P.rDmg * (1 + S.fx.degats) * W.dmg * 0.7, 0.7, deja, true);
    else if (S.fx.ricochet > 0 && hits.length)
      balleSaute(
        S,
        hits[Math.min(hits.length, pierce) - 1][1],
        Math.round(S.fx.ricochet),
        P.rDmg * (1 + S.fx.degats) * W.dmg * 0.7,
        0.7,
        deja,
        true
      );
    if (P.rArc && (S.arcN = (S.arcN || 0) + 1) % 5 === 0) balleSaute(S, hits[0][1], P.rArc, P.rDmg * W.dmg * 0.8, 1, deja, false);
  }
  if (!end) {
    const t = Math.min(tWall, 150);
    end = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
  }
  // balle perdue dans une cloison
  if (hits.length < pierce && wallHit.o && wallHit.o.destr && S.mode === 'out')
    wallDmg(S, wallHit.o, W.wall, o[0] + d[0] * tWall, o[1] + d[1] * tWall, o[2] + d[2] * tWall);
  // les trois premiers plombs, et ceux qui touchent, ont leur traçante
  if (pellet >= 0 && (pellet < 3 || hits.length)) S.ev.push({ k: 'pellet', x: end[0], y: end[1], z: end[2], hit: hits.length > 0 });
  return {
    k: 'shot',
    x: end[0],
    y: end[1],
    z: end[2],
    hit: hits.length > 0,
    kill,
    crit,
    w: S.mode === 'out' ? S.weap : 'fusil',
    charge,
    tch
  };
}
// V4.7 : une balle qui saute de zombie en zombie, à partir du zombie de, vers le plus proche pas encore touché (9 m au plus, même étage) :
// n sauts au plus, dmg au premier, × k à chaque saut. Ricochet (rico) : traçante, et le saut ne continue que si le précédent a tué ;
// arc électrique : éclair, et il continue toujours.
function balleSaute(S, de, n, dmg, k, deja, rico) {
  const Z = S.z;
  for (let s = 0; s < n; s++) {
    let best = -1,
      bd = 81;
    gridEach(S, Z.x[de], Z.z[de], 9, j => {
      if (Z.st[j] === 0 || Z.fant[j] || Z.hp[j] <= 0 || deja.includes(j) || Math.abs(Z.y[j] - Z.y[de]) > 2.5) return;
      const dx = Z.x[j] - Z.x[de],
        dz = Z.z[j] - Z.z[de],
        d = dx * dx + dz * dz;
      if (d < bd) {
        bd = d;
        best = j;
      }
    });
    if (best < 0) return;
    deja.push(best);
    const y0 = Z.y[de] + 1.05 * ZT[Z.ty[de]].sc,
      y1 = Z.y[best] + 1.05 * ZT[Z.ty[best]].sc;
    S.ev.push(
      rico
        ? { k: 'tracer', x0: Z.x[de], y0, z0: Z.z[de], x1: Z.x[best], y1, z1: Z.z[best], ty: 'rico' }
        : { k: 'zap', x0: Z.x[de], y0, z0: Z.z[de], x1: Z.x[best], y1, z1: Z.z[best], small: 1 }
    );
    const mort = hurtZ(S, best, dmg, 'p');
    if (rico && !mort) return;
    de = best;
    dmg *= k;
  }
}
// la masse (mode fuite, à débloquer) : lance un coup (S.swing décompte sa durée) ; il porte au tiers du geste (masseHit, appelé par step)
function useMasse(S) {
  const P = S.P;
  if (!P.masse.on || S.mode !== 'out' || S.swing > 0 || S.p.dead || S.p.down > 0 || S.phase === 'dead' || S.phase === 'won') return false;
  S.swing = S.swingT = P.masse.swing;
  S.swingHit = 0;
  S.ev.push({ k: 'swing' });
  return true;
}
// le coup de masse : frappe les zombies à portée devant soi (grimpeurs, dans l'immeuble, dans l'escalier ; pas à travers un mur)
// et recule d'un demi-mètre ceux de l'immeuble qui y survivent ; en mode fuite, casse les morceaux de cloison visés
function masseHit(S) {
  const p = S.p,
    P = S.P,
    Z = S.z,
    reach = P.masse.reach,
    fx = -Math.sin(p.yaw),
    fz = -Math.cos(p.yaw),
    eye = eyeP(p);
  let nHit = 0,
    wall = 0;
  const tch = [];
  for (let k = 0; k < S.nAct; k++) {
    const i = S.act[k],
      st = Z.st[i];
    if (st !== 2 && st !== 3 && st !== 7) continue;
    const T = ZT[Z.ty[i]],
      dx = Z.x[i] - p.x,
      dz = Z.z[i] - p.z,
      dy = Z.y[i] + T.sc - (p.y + 1),
      dh = Math.hypot(dx, dz);
    if (dh > reach + T.r || Math.abs(dy) > 1.6 || (dh > 0.05 && (dx * fx + dz * fz) / dh < 0.45)) continue;
    // pas à travers un mur
    if (rayWall(eye[0], eye[1] - 0.4, eye[2], dx / (dh || 1), 0, dz / (dh || 1), dh) < dh - T.r - 0.1) continue;
    nHit++;
    const md = P.masse.dmg * (1 + S.fx.degats) * (1 + S.fx.masse),
      hp0 = Z.hp[i],
      mort = hurtZ(S, i, md, 'p');
    fxApres(S, i, hp0, md, mort);
    toucheNote(S, tch, i, md, false, false, mort);
    if (!mort && st === 3) {
      const room = 0.5 + T.r,
        c = cellI(Z.x[i] + fx * 0.5, Z.z[i] + fz * 0.5);
      if (rayWall(Z.x[i], Z.y[i] + 1, Z.z[i], fx, 0, fz, room) >= room - 0.01 && c >= 0 && WALK[Z.lv[i]][c]) {
        Z.x[i] += fx * 0.5;
        Z.z[i] += fz * 0.5;
      }
    }
  }
  if (S.mode === 'out') {
    // trois rayons depuis l'œil (dans l'axe du regard, et à ±0,38 rad de côté), portée 1,45 m : on casse ce qu'on vise
    const seen = new Set();
    for (const a of [-0.38, 0, 0.38]) {
      const ya = p.yaw + a,
        cp = Math.cos(p.pitch),
        dx = -Math.sin(ya) * cp,
        dy = Math.sin(p.pitch),
        dz = -Math.cos(ya) * cp;
      const r = rayWallHit(eye[0], eye[1], eye[2], dx, dy, dz, Math.min(reach, 1.45));
      if (!r.o || !r.o.destr || r.o.dead || seen.has(r.o)) continue;
      seen.add(r.o);
      wall = 1;
      wallDmg(S, r.o, P.masse.wall, eye[0] + dx * r.t, eye[1] + dy * r.t, eye[2] + dz * r.t);
    }
  }
  S.ev.push({ k: 'masse', n: nHit, wall, x: p.x + fx * 1.2, y: p.y + 1.1, z: p.z + fz * 1.2, tch });
}
