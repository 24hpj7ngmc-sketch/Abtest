// [regles/capacites.js] Les capacités des ennemis (une par sorte, annoncée par un signe avant de servir), leur agressivité envers les joueurs et les défenses, les projectiles ennemis.
// V3.2 (demande de Frédéric : « les mobs sont trop cons, ils servent à rien, on les spam shot… il faudrait leur donner des capacités »). Chaque capacité commence par un SIGNE (e.tg, secondes
// restantes : lueur, posture) pendant lequel l'ennemi s'immobilise (e.frz) : on peut réagir. L'hôte décide ; les invités reçoivent l'état (flags de snap, voir regles/reseau.js) et jouent seulement
// ce qui touche leur propre héros (contact, piqué, projectile, rafale).
//   Combattant : charge sur un joueur · Tank : bouclier de face, écrasement annoncé · Aérien : piqué · Foreur : surgit sous une défense · Furtif : attaque dans le dos
//   Mage : orbe esquivable sur un joueur ou une défense · Incendiaire : ses flaques rongent les défenses · Soigneur : soigne (inchangé) · Brouilleur : impulsion qui éteint les défenses
//   Golem : écrasement des défenses · Éclat : explose à sa mort · Semeur : plante des graines · Tourbillon : repousse aussi les joueurs.
const CAP = {
  chgR: 8, // Combattant : distance où il se ramasse puis charge (mini 3,5), durée du signe, de la charge, vitesse (× sa marche), recharge, coup (× son coup au contact)
  chgMin: 3.5,
  chgW: 0.7,
  chgT: 0.45,
  chgK: 3.4,
  chgCd: 7,
  chgD: 1.7,
  aggT: 4, // un ennemi qui poursuit un joueur : au plus aggT s, puis aggRest s de répit
  aggRest: 6,
  shield: 0.12, // Tank : part des dégâts qui passe quand on le touche de face
  smashW: 0.8, // Tank : signe avant d'écraser une défense, dégâts à la défense
  smashD: 45,
  diveR: 12, // Aérien : distance où il pique, signe, durée du piqué, de la remontée, recharge, coup
  diveW: 0.8,
  diveT: 0.5,
  diveUp: 0.9,
  diveCd: 6,
  diveD: 14,
  eruptR: 6.5, // Foreur : sous une défense à moins de eruptR m, il tremble eruptW s puis surgit eruptUp s, coup aux défenses voisines
  eruptW: 0.9,
  eruptUp: 3.2,
  eruptD: 45,
  eruptCd: 9,
  backK: 2.2, // Furtif : coup dans le dos (× son coup), signe avant de frapper
  backW: 0.5,
  orbV: 12, // Mage : vitesse de l'orbe, signe, recharge, rayon et dégâts à un joueur, dégâts à une défense
  orbW: 0.6,
  orbCd: 2.8,
  orbR: 1.9,
  orbD: 9,
  orbT: 24,
  jamR: 9, // Brouilleur : rayon de l'impulsion, signe, durée d'extinction, recharge
  jamW: 0.8,
  jamT: 3.5,
  jamCd: 7,
  slamR: 5.5, // Golem : rayon de l'écrasement, signe, dégâts aux défenses, aux joueurs, recharge
  slamW: 1,
  slamD: 90,
  slamH: 12,
  slamCd: 8,
  burstR: 3.2, // Éclat : explosion à sa mort, dégâts aux défenses et aux joueurs
  burstD: 18,
  burstH: 6,
  sowW: 0.7, // Semeur : signe, recharge, graines en même temps au plus
  sowCd: 9,
  sowMax: 5,
  gustW: 0.7 // Tourbillon : signe avant la bourrasque
};
// à quelle distance un ennemi quitte sa route pour s'en prendre à un joueur (le Furtif et l'Éclat : BAL.assR), et jusqu'où les « briseurs » vont chercher une défense
const AGGR = { b: 7, tank: 5, dig: 6, sem: 6 },
  BRK = { gol: 10, inc: 9, dig: 7 };
// le héros ou la défense que cet ennemi poursuit à ce pas (ou null : il suit sa route). Un joueur d'abord, puis, pour un briseur, la défense la plus proche.
function aggTarget(s, e, AH, dt) {
  let h = null;
  if (ASSN[e.k]) {
    h = assTarget(s, e, AH, dt);
    if (h && e.k === 'ste' && Math.hypot(h.x - e.x, h.z - e.z) > 4.5)
      return { x: h.x + Math.sin(h.yaw) * 3, z: h.z + Math.cos(h.yaw) * 3 }; // le Furtif vise le dos du héros
    return h;
  }
  if (AGGR[e.k] && !e.bur) h = assTarget(s, e, AH, dt, AGGR[e.k], CAP.aggT, CAP.aggRest);
  if (h) return h;
  const R = BRK[e.k];
  if (R && !e.bur) {
    let b = null,
      bd = R;
    for (const t of s.towers) {
      if (t.tmpT !== undefined || !(t.hp > 0)) continue;
      const d = Math.hypot(t.x - e.x, t.z - e.z);
      if (d < bd) {
        bd = d;
        b = t;
      }
    }
    if (b && bd > 2.6) return b;
  }
  return null;
}
// un pas droit vers (x, z) sur ≤ m mètres : faux si la case d'arrivée est un mur, de l'eau ou une fosse trop profonde (alors il reprend sa route)
function stepTo(s, e, x, z, m, stop) {
  const dx = x - e.x,
    dz = z - e.z,
    l = Math.hypot(dx, dz);
  if (l <= stop) return false;
  const k = Math.min(m, l - stop) / l,
    nx = e.x + dx * k,
    nz = e.z + dz * k,
    i = cellOf(nx, nz);
  if (!WALK[i] || s.wallSet[i]) return false;
  e.x = nx;
  e.z = nz;
  e.dx = dx / l;
  e.dz = dz / l;
  e.tc = null;
  return true;
}
// un héros debout et au sol à portée (xz), entre rmin et rmax ; le plus proche
function heroIn(AH, e, rmin, rmax, ymax) {
  let b = null,
    bd = rmax;
  for (const h of AH) {
    if (h.down > 0 || (h.y || 0) > (ymax || 1.5)) continue;
    const d = Math.hypot(h.x - e.x, h.z - e.z);
    if (d >= rmin && d < bd) {
      bd = d;
      b = h;
    }
  }
  return b;
}
function towerIn(s, e, R) {
  let b = null,
    bd = R;
  for (const t of s.towers) {
    if (t.tmpT !== undefined || !(t.hp > 0)) continue;
    const d = Math.hypot(t.x - e.x, t.z - e.z);
    if (d < bd) {
      bd = d;
      b = t;
    }
  }
  return b;
}
// une ligne droite sans mur ni eau entre l'ennemi et un point (trois points échantillonnés)
function clearTo(s, e, x, z) {
  for (let k = 1; k <= 3; k++) {
    const i = cellOf(e.x + ((x - e.x) * k) / 3, e.z + ((z - e.z) * k) / 3);
    if (!WALK[i] || s.wallSet[i]) return false;
  }
  return true;
}
const face = (e, x, z) => {
  const dx = x - e.x,
    dz = z - e.z,
    l = Math.hypot(dx, dz) || 1;
  e.dx = dx / l;
  e.dz = dz / l;
  e.ang = Math.atan2(e.dx, e.dz);
};
// pousse un héros de d mètres loin d'un point, sans traverser un mur
function heroPush(s, h, fx, fz, d) {
  const dx = h.x - fx,
    dz = h.z - fz,
    l = Math.hypot(dx, dz) || 1;
  for (let k = 1; k <= 8; k++) {
    const x = h.x + (dx / l) * (d / 8),
      z = h.z + (dz / l) * (d / 8),
      i = cellOf(x, z);
    if (!WALK[i] || s.wallSet[i]) break;
    h.x = x;
    h.z = z;
  }
}
// ---- le pas d'un ennemi : l'hôte seulement (les invités reçoivent l'état)
function capStep(s, e, dt, AH) {
  if (e.hp <= 0 || e.sea || e.k === 'gra') return;
  if (e.cc > 0) e.cc -= dt;
  if (e.tg > 0) e.tg -= dt;
  if (e.frz > 0) e.frz -= dt;
  if (e.gu > 0) e.gu -= dt;
  if (e.up > 0) e.up -= dt;
  if (e.stun > 0 || e.lift > 0) {
    // étourdi : le signe en cours est perdu
    if (e.cs || e.smT > 0 || e.ow > 0 || e.jw > 0 || e.slw > 0 || e.sw > 0 || e.gw > 0) capCancel(e);
    return;
  }
  const f = CAPF[e.boss ? '' : e.k];
  if (f) f(s, e, dt, AH);
}
function capCancel(e) {
  e.cs = e.dvs = 0;
  e.smT = e.ow = e.jw = e.slw = e.sw = e.gw = e.eT = 0;
  e.dsh = 0;
  e.tg = 0;
  e.frz = 0;
  e.cc = Math.max(e.cc || 0, 2);
}
// Combattant : il se ramasse (signe), puis charge en ligne droite sur l'endroit où le joueur se tenait ; esquivable en changeant de place
function capCharge(s, e, dt, AH) {
  if (e.cs === 1) {
    const h = e.ch;
    if (h && !(h.down > 0)) face(e, h.x, h.z);
    e.ct -= dt;
    if (e.ct <= 0) {
      e.cs = 2;
      e.ct = CAP.chgT;
      e.dsh = CAP.chgT;
      e.cx = h ? h.x : e.x + e.dx * 6;
      e.cz = h ? h.z : e.z + e.dz * 6;
    }
    return;
  }
  if (e.cs === 2) {
    e.ct -= dt;
    e.dsh = Math.max(0.05, e.ct);
    if (!stepTo(s, e, e.cx, e.cz, e.sp * CAP.chgK * dt, 1.2) || e.ct <= 0) {
      e.cs = 0;
      e.dsh = 0;
      e.cc = CAP.chgCd;
      e.frz = 0.35;
    }
    return;
  }
  if (e.cc > 0 || e.sg) return;
  const h = heroIn(AH, e, CAP.chgMin, CAP.chgR);
  if (!h || !clearTo(s, e, h.x, h.z)) return;
  e.cs = 1;
  e.ct = CAP.chgW;
  e.tg = CAP.chgW;
  e.frz = CAP.chgW;
  e.ch = h;
  face(e, h.x, h.z);
}
// Tank : e.shd = bouclier levé (voir shieldK) ; il le baisse pour écraser une défense, après un signe
function capTank(s, e, dt) {
  e.shd = !(e.tg > 0);
  if (e.smT > 0) {
    e.smT -= dt;
    if (e.smT <= 0) {
      const t = e.smTg;
      if (t && t.hp > 0) {
        t.off = BAL.smashT;
        hitTower(s, t, CAP.smashD);
        s.events.push({ k: 'smash', x: t.x, z: t.z });
      }
      e.sm = BAL.smashCd;
    }
    return;
  }
  e.sm = (e.sm === undefined ? BAL.smashCd * 0.6 : e.sm) - dt;
  if (e.sm > 0) return;
  let bt = null,
    bd = BAL.smashR;
  for (const t of s.towers) {
    const d = Math.hypot(t.x - e.x, t.z - e.z);
    if (d < bd && !(t.off > 0) && t.tmpT === undefined) {
      bd = d;
      bt = t;
    }
  }
  if (!bt) {
    e.sm = 0;
    return;
  }
  e.shd = false;
  e.smT = CAP.smashW;
  e.smTg = bt;
  e.tg = CAP.smashW;
  e.frz = CAP.smashW;
  face(e, bt.x, bt.z);
}
// le bouclier d'un tank : un coup venu de face (la source est devant lui) ne passe presque pas ; il faut le contourner. 1 sinon.
function shieldK(e, sx, sz) {
  if (!e.shd || e.k !== 'tank' || e.boss || e.stun > 0) return 1;
  const dx = sx - e.x,
    dz = sz - e.z,
    l = Math.hypot(dx, dz) || 1,
    fx = Math.sin(e.ang || 0),
    fz = Math.cos(e.ang || 0);
  return (dx * fx + dz * fz) / l > 0.35 ? CAP.shield : 1;
}
// Aérien : il s'immobilise, luit, puis pique sur l'endroit où se tenait le joueur (le décalage dvx, dvz grandit puis redescend) ; bas, il se laisse toucher
function capDive(s, e, dt, AH) {
  if (e.dvs === 1) {
    e.ct -= dt;
    const h = e.ch;
    if (e.ct <= 0) {
      e.dvx = (h ? h.x : e.x) - e.x;
      e.dvz = (h ? h.z : e.z) - e.z;
      e.dvs = 2;
      e.ct = CAP.diveT;
    }
  } else if (e.dvs === 2) {
    e.ct -= dt;
    e.dvA = Math.min(1, 1 - e.ct / CAP.diveT);
    if (e.ct <= 0) {
      e.dvs = 3;
      e.ct = CAP.diveUp;
      e.dvA = 1;
    }
  } else if (e.dvs === 3) {
    e.ct -= dt;
    e.dvA = Math.max(0, e.ct / CAP.diveUp);
    if (e.ct <= 0) {
      e.dvs = 0;
      e.dvA = 0;
      e.cc = CAP.diveCd;
    }
  } else if (!(e.cc > 0)) {
    const h = heroIn(AH, e, 0, CAP.diveR, 4);
    if (h) {
      e.dvs = 1;
      e.ct = CAP.diveW;
      e.tg = CAP.diveW;
      e.frz = CAP.diveW;
      e.ch = h;
    }
  }
  if (e.dvA > 0) {
    e.x += e.dvx * e.dvA;
    e.z += e.dvz * e.dvA;
  }
  e.dive = e.dvs === 2 ? e.dvA > 0.6 : e.dvs === 3 && e.dvA > 0.5; // en bas, près du sol : c'est là qu'il frappe et qu'on le touche
}
// Foreur : sous terre, il s'arrête sous une défense proche, la terre tremble (signe), puis il surgit en la frappant ; il reste dehors quelques secondes
function capErupt(s, e, dt) {
  if (e.eT > 0) {
    e.eT -= dt;
    if (e.eT <= 0) {
      e.up = CAP.eruptUp;
      e.cc = CAP.eruptCd;
      e.bur = false;
      for (const t of s.towers)
        if (t.tmpT === undefined && Math.hypot(t.x - e.x, t.z - e.z) < CAP.eruptR - 0.5) hitTower(s, t, CAP.eruptD);
      s.events.push({ k: 'erupt', x: e.x, z: e.z, el: e.el });
    }
    return;
  }
  if (!e.bur || e.cc > 0) return;
  if (towerIn(s, e, CAP.eruptR)) {
    e.eT = CAP.eruptW;
    e.tg = CAP.eruptW;
    e.frz = CAP.eruptW;
  }
}
// Mage : un signe, puis une orbe lente qui vole vers l'endroit visé (esquivable) ; elle blesse un joueur, ou une défense et son muret
function capOrb(s, e, dt, AH) {
  if (e.ow > 0) {
    e.ow -= dt;
    if (e.ow > 0) return;
    const tg = e.otg;
    let tx, tz;
    if (tg && (tg.hp === undefined || tg.hp > 0) && !(tg.down > 0)) {
      tx = tg.x;
      tz = tg.z;
    } else return;
    const d = Math.hypot(tx - e.x, tz - e.z),
      T = Math.max(0.5, d / CAP.orbV);
    (s.eproj = s.eproj || []).push({ id: s.lid++, x: e.x, z: e.z, sx: e.x, sz: e.z, tx, tz, t: 0, T, el: e.el });
    e.cc = CAP.orbCd;
    s.events.push({ k: 'orb', x: e.x, z: e.z, el: e.el });
    return;
  }
  if (e.cc > 0) return;
  const h = heroIn(AH, e, 0, BAL.mageR);
  const tg = h || towerIn(s, e, BAL.mageR);
  if (!tg) return;
  e.ow = CAP.orbW;
  e.otg = tg;
  e.tg = CAP.orbW;
  e.frz = CAP.orbW;
  face(e, tg.x, tg.z);
}
// les orbes en vol. L'hôte blesse ses héros (lui et les bots) et les défenses ; un invité ne blesse que son propre héros (l'hôte ne sait pas où il est).
function projStep(s, dt) {
  if (!s.eproj || !s.eproj.length) return;
  const HS = s.client ? [s.hero] : botHeroes(s);
  for (const p of s.eproj) {
    p.t += dt;
    const u = Math.min(1, p.t / p.T);
    p.x = p.sx + (p.tx - p.sx) * u;
    p.z = p.sz + (p.tz - p.sz) * u;
    if (p.t < p.T || p.done) continue;
    p.done = 1;
    for (const h of HS)
      if (!(h.down > 0) && (h.y || 0) < 2.5 && Math.hypot(h.x - p.tx, h.z - p.tz) < CAP.orbR) hurtHero(s, h, CAP.orbD);
    if (!s.client)
      for (const t of s.towers)
        if (t.tmpT === undefined && Math.hypot(t.x - p.tx, t.z - p.tz) < CAP.orbR + 0.7) hitTower(s, t, CAP.orbT);
    s.events.push({ k: 'orbhit', x: p.tx, z: p.tz, el: p.el });
  }
  s.eproj = s.eproj.filter(p => p.t < p.T + (s.client ? 0.6 : 0));
}
// Brouilleur : une impulsion annoncée éteint toutes les défenses voisines pendant quelques secondes
function capJam(s, e, dt) {
  if (e.jw > 0) {
    e.jw -= dt;
    if (e.jw > 0) return;
    let n = 0;
    for (const t of s.towers)
      if (Math.hypot(t.x - e.x, t.z - e.z) < CAP.jamR) {
        t.off = Math.max(t.off || 0, CAP.jamT);
        n++;
      }
    e.cc = CAP.jamCd;
    s.events.push({ k: 'jam', x: e.x, z: e.z, r: CAP.jamR });
    return;
  }
  if (e.cc > 0) return;
  if (towerIn(s, e, CAP.jamR - 1)) {
    e.jw = CAP.jamW;
    e.tg = CAP.jamW;
    e.frz = CAP.jamW;
  }
}
// Golem : il lève les bras (signe) et écrase tout ce qui est autour : les défenses (muret d'abord) très fort, les joueurs aussi
function capSlam(s, e, dt) {
  if (e.slw > 0) {
    e.slw -= dt;
    if (e.slw > 0) return;
    for (const t of s.towers)
      if (t.tmpT === undefined && Math.hypot(t.x - e.x, t.z - e.z) < CAP.slamR) {
        hitTower(s, t, CAP.slamD);
        t.off = Math.max(t.off || 0, 1);
      }
    for (const h of botHeroes(s))
      if (!(h.down > 0) && (h.y || 0) < 1.5 && Math.hypot(h.x - e.x, h.z - e.z) < CAP.slamR) hurtHero(s, h, CAP.slamH);
    e.cc = CAP.slamCd;
    s.events.push({ k: 'slam', x: e.x, z: e.z, r: CAP.slamR, el: e.el });
    return;
  }
  if (e.cc > 0) return;
  if (towerIn(s, e, CAP.slamR - 0.5)) {
    e.slw = CAP.slamW;
    e.tg = CAP.slamW;
    e.frz = CAP.slamW;
  }
}
// Semeur : il plante une graine à côté de lui (signe, puis une graine qui, si elle tient quelques secondes, donne un Combattant)
function capSow(s, e, dt) {
  if (e.sw > 0) {
    e.sw -= dt;
    if (e.sw > 0) return;
    const a = e.id * 2.3 + s.t;
    kidOf(s, e, 'gra', e.max * 0.35, 1, {
      gt: SEEDT + 1,
      gk: 'b',
      par: enemyHp(bal(s), lvl(s, s.wave), 'b', false, s.players) * (s.ck || 1),
      stun: 1,
      x: e.x + Math.cos(a) * 1.6,
      z: e.z + Math.sin(a) * 1.6
    });
    e.cc = CAP.sowCd;
    s.events.push({ k: 'sow', x: e.x, z: e.z });
    return;
  }
  if (e.cc > 0) return;
  let n = 0;
  for (const o of s.enemies) if (o.k === 'gra' && o.hp > 0) n++;
  if (n >= CAP.sowMax) {
    e.cc = 3;
    return;
  }
  e.sw = CAP.sowW;
  e.tg = CAP.sowW;
  e.frz = CAP.sowW;
}
// Tourbillon : un signe, puis la bourrasque (dans CAMPT.tou, tables.js) ; elle repousse aussi les joueurs, voir gustHeroes
function capGust(s, e, dt) {
  if (e.gw > 0) {
    e.gw -= dt;
    if (e.gw > 0) return;
    gustOf(s, e);
    e.cc = BAL.touCd;
    return;
  }
  if (e.cc === undefined) e.cc = 1.5;
  if (e.cc > 0) return;
  e.gw = CAP.gustW;
  e.tg = CAP.gustW;
  e.frz = CAP.gustW;
}
// la bourrasque d'un Tourbillon sur un héros : l'hôte pousse le sien et les bots ; un invité (qui voit le drapeau « bourrasque ») pousse son héros
function gustHeroes(s, e) {
  e.gu = 0.4;
  if (!s.client)
    for (const h of botHeroes(s))
      if (!(h.down > 0) && Math.hypot(h.x - e.x, h.z - e.z) < BAL.touR) heroPush(s, h, e.x, e.z, BAL.touPush + 1.5);
}
// l'Éclat explose à sa mort : un peu de dégâts aux défenses et aux joueurs autour
function burstOf(s, e) {
  for (const t of s.towers)
    if (t.tmpT === undefined && Math.hypot(t.x - e.x, t.z - e.z) < CAP.burstR) hitTower(s, t, CAP.burstD);
  for (const h of botHeroes(s))
    if (!(h.down > 0) && Math.hypot(h.x - e.x, h.z - e.z) < CAP.burstR) hurtHero(s, h, CAP.burstH);
  s.events.push({ k: 'burst', x: e.x, z: e.z, el: e.el });
}
const CAPF = {
  b: capCharge,
  tank: capTank,
  air: capDive,
  dig: capErupt,
  rng: capOrb,
  bro: capJam,
  gol: capSlam,
  sem: capSow,
  tou: capGust
};
// ce que le coup au contact d'un ennemi fait à un héros (appelé à chaque pas où l'ennemi a un héros près de lui ; chez un invité, c'est son propre héros)
function contactHit(s, e, ht, dt) {
  e.ha = (e.ha || 0) - dt;
  if (e.ha > 0) return;
  const dh = Math.hypot(e.x - ht.x, e.z - ht.z);
  if (e.k === 'rng') return; // le Mage tire des orbes (capOrb)
  if (e.k === 'air') {
    if (e.dive && dh < 3.2) {
      e.ha = 1.5;
      hurtHero(s, ht, CAP.diveD);
      s.events.push({ k: 'zap', x: e.x, z: e.z, el: e.el });
    } else if (dh < BAL.tirR) {
      e.ha = 1.5;
      hurtHero(s, ht, 3);
      s.events.push({ k: 'zap', x: e.x, z: e.z, el: e.el });
    }
    return;
  }
  const reach = e.boss ? rOf(e) + 2.5 : e.dsh > 0 ? 3.4 : 4;
  if (dh >= reach || ht.y - (e.gy || 0) >= 1.2) {
    e.swGo = 0;
    return;
  }
  if (e.k === 'ste' && !e.swGo) {
    e.swGo = 1; // le Furtif se dévoile et frappe une demi-seconde plus tard
    e.tg = CAP.backW;
    e.ha = CAP.backW;
    return;
  }
  e.swGo = 0;
  e.ha = e.boss ? 1.2 : 0.9;
  let hd = (e.boss ? HBOSS[e.bt || 1] : HDMG[e.k] || 6) * (ht.el === 'terre' ? BAL.rocArmor - ht.m.pA : 1);
  if (e.dsh > 0) {
    hd *= CAP.chgD;
    s.events.push({ k: 'charged', x: e.x, z: e.z, el: e.el });
  }
  if (e.k === 'ste' && (e.x - ht.x) * -Math.sin(ht.yaw) + (e.z - ht.z) * -Math.cos(ht.yaw) < -0.25 * dh) {
    hd *= CAP.backK; // dans le dos
    s.events.push({ k: 'backstab', x: e.x, z: e.z, el: e.el });
  }
  hurtHero(s, ht, hd);
  if (ht.el === 'terre' && ht.m.voA && ht.m.spA2) {
    // Roc Gardien (spA2) : il renvoie les coups. Chez un invité, l'interface le dit à l'hôte (action 'rf')
    const rd = hd * BAL.gardRef * (1 + BAL.hDmgG * (lvl(s, s.wave) - 1));
    if (s.client) s.events.push({ k: 'reflect', id: e.id, d: Math.round(rd) });
    else hurtE(e, rd, true, true);
    s.events.push({ k: 'refl', x: e.x, z: e.z });
  }
}
// ce que l'hôte dit d'un ennemi pour que l'invité le voie : signe (1), bouclier (2), charge (4), piqué bas (8), Foreur dehors (16), bourrasque (32)
function capFlags(e) {
  return (
    (e.tg > 0 ? 1 : 0) |
    (e.shd ? 2 : 0) |
    (e.dsh > 0 ? 4 : 0) |
    (e.dive ? 8 : 0) |
    (e.up > 0 ? 16 : 0) |
    (e.gu > 0 ? 32 : 0)
  );
}
function readCapFlags(s, e, f) {
  e.tg = f & 1 ? 0.3 : 0;
  e.shd = !!(f & 2);
  e.dsh = f & 4 ? 0.2 : 0;
  e.dive = !!(f & 8);
  e.dvA = e.dive ? 1 : 0;
  e.up = f & 16 ? 0.5 : 0;
  if (f & 32 && !(e.gu > 0)) {
    // l'invité voit la bourrasque : s'il est dans son rayon, elle repousse son héros
    const h = s.hero;
    if (h && !(h.down > 0) && Math.hypot(h.x - e.x, h.z - e.z) < BAL.touR) heroPush(s, h, e.x, e.z, BAL.touPush + 1.5);
  }
  e.gu = f & 32 ? 0.4 : 0;
}
