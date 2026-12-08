// [lobby/plan.js] (géants, 5-6/12/2026, commande claude/prompt-geants.md, contrat docs/GEANTS-CONTRAT.md) Le socle commun du chantier « géants » :
// la taille des bâtiments selon leur niveau (RADS), l'île (200 m → 300 m), le plan du village et son rapport selon l'évolution (le village s'écarte).
// Chargé avant lobby/village.js. Ne lit CAT, save et MODELS qu'à l'appel (jamais au chargement).

// ---- les tailles : 5 géants (≈ 90 m, la taille de la Citadelle), 7 autres (≈ 60 m) ; tous grandissent avec le niveau
// g selon le niveau (le facteur des maquettes du master créa) ; une masse suit g, un détail reste à taille d'homme
const GEANT_G = {
  hall: l => 1 + 0.2 * (l - 1),
  elem: l => 1 + 0.2 * (l - 1),
  maison: l => 1 + 0.2 * (l - 1),
  armes: l => 1 + 0.2 * (l - 1),
  musee: l => 1 + 0.1 * (l - 1),
  marchand: l => 1 + 0.1 * (l - 1),
  mine: l => 1 + 0.1 * (l - 1),
  taverne: l => 1 + 0.1 * (l - 1),
  mairie: l => 1 + 0.125 * (l - 1),
  camp: l => 1 + 0.125 * (l - 1),
  sanct: l => 1.45 * (1 + 0.125 * (l - 1))
};
// RADS[t](niveau) : le rayon au sol du bâtiment (pose, collisions, terrasse du sol, étiquette, chantier, carte) ; c'est le `rad` que rend sa recette.
// Les agents des modèles gardent ces fonctions égales au `rad` de leur recette (s'ils changent l'un, ils changent l'autre). Sans entrée : CAT[t].r.
const RADS = {
  hall: l => 23 * GEANT_G.hall(l),
  elem: l => 17 * GEANT_G.elem(l) + 2,
  maison: l => 21 * GEANT_G.maison(l),
  armes: l => 21 * GEANT_G.armes(l),
  musee: l => (l >= 4 ? 23 : 19) * GEANT_G.musee(l),
  marchand: l => 19 * GEANT_G.marchand(l),
  mine: l => 22 * GEANT_G.mine(l),
  taverne: l => 20 * GEANT_G.taverne(l),
  mairie: l => 18 * GEANT_G.mairie(l),
  camp: l => 15 * GEANT_G.camp(l) + 4,
  sanct: l => 14 * GEANT_G.sanct(l)
};
// ---- l'île : son rayon selon l'évolution (son choix : 200 m au début, 300 m à la fin)
const ILR2 = [200, 220, 240, 260, 280, 300];
// ---- le plan du village (validé par Frédéric, puis écarté juste ce qu'il faut : agent « plan », 6/12/2026)
// PLAN[t] = [x, z] au rapport 1, à l'évolution 6, quand le Hall est à sa place d'alors (z = 22) : x vers l'est, z vers le sud, la Citadelle au nord (sa porte en z −44).
// Les côtés et l'ordre du plan validé sont gardés ; chaque place est repoussée le long de son rayon (un peu de côté si besoin) jusqu'à ce que, à CHAQUE évolution (rapport PLANK[e−1],
// bâtiments au niveau min(e, mx), rayons RADS), deux bâtiments soient à plus de 6 m l'un de l'autre, qu'aucun n'entre dans l'emprise de la Citadelle de cette évolution (+ 1 m) et que tout tienne
// dans le cœur plat (distance au centre + rayon ≤ coeurR(e)). outils/planverif.js refait toutes les mesures. L'Atelier et la Carrière n'ont pas de RADS : leur rayon est celui de CAT (petit) ; « libre » : une place gardée.
// Chaque bâtiment tourne sa façade vers le Hall (planPlace rend l'angle).
const PLAN = {
  hall: [0, 22],
  maison: [-98, 9],
  elem: [115, 13],
  armes: [0, 136],
  taverne: [85, -54],
  musee: [-92, -74.5],
  marchand: [58, 80],
  mairie: [-60, 81.5],
  sanct: [156, -78.5],
  atelier: [-143, -71],
  mine: [137.5, 92.5],
  camp: [-130.5, 89.5],
  carriere: [62, 140],
  libre: [-62, 140]
};
// le rapport du plan selon l'évolution (1 à 6) : serré au milieu le premier jour, il s'écarte à chaque évolution, autour du Hall
const PLANK = [0.62, 0.7, 0.77, 0.85, 0.92, 1];
// le rayon du village au rapport 1, et son rayon à l'évolution e ; le cœur plat de l'île = ce rayon + 15 m (lobby/terrain.js, lobby/portails.js)
const VILR1 = 195,
  vilR = e => VILR1 * PLANK[Math.max(1, Math.min(6, e | 0 || 1)) - 1],
  coeurR = e => vilR(e) + 15;
// le rayon d'un bâtiment à un niveau donné (sans bâtiment : niveau 1)
function radAt(t, l) {
  const C = CAT[t];
  if (!C) return 4;
  l = Math.max(1, Math.min(C.mx || 1, l | 0 || 1));
  return RADS[t] ? RADS[t](l) : C.r;
}

// ---- où va chaque bâtiment : la place conseillée du plan à l'évolution e (le village serré le premier jour, écarté à la fin)
const planE = e => Math.max(1, Math.min(6, Math.round(+e) || 1)),
  PORTE_Z = -44, // la porte de la Citadelle à sa place d'origine (PLACE0, lobby/portails.js)
  PERRON = 20, // la distance du perron du Hall à la porte de la Citadelle (« une vingtaine de mètres »), à chaque niveau
  PASSAGE = 6, // la marge de passage entre deux bâtiments
  // le Hall grandit vers le sud : son perron (côté nord, tourné vers la Citadelle) reste à PERRON mètres de la porte
  hallZ = e => RADS.hall(planE(e)) + PORTE_Z + PERRON;
// planPlace(t, e) → [x, z, ry] : la place du bâtiment t à l'évolution e (rien si le plan ne le connaît pas) ; la façade regarde le Hall ; si la Citadelle a été déplacée (sans tourner), le plan suit sa porte
function planPlace(t, e) {
  // (V21.6) le plan G : la grande île au niveau 6 (lobby/planG.js)
  if (planE(e) === 6 && typeof planGOn === 'function' && planGOn(6) && (PLANG[t] || t === 'hall')) return planGPlace(t);
  const q = PLAN[t];
  if (!q) return null;
  e = planE(e);
  const k = PLANK[e - 1],
    hz = hallZ(e),
    ox = typeof PLACE !== 'undefined' && PLACE && !PLACE.r && !VISIT.on ? PLACE.x : 0,
    oz = typeof PLACE !== 'undefined' && PLACE && !PLACE.r && !VISIT.on ? PLACE.z - PORTE_Z : 0;
  if (t === 'hall') return [ox, hz + oz, Math.PI];
  const x = k * q[0],
    z = hz + k * (q[1] - hallZ(6));
  return [
    Math.round((x + ox) * 100) / 100,
    Math.round((z + oz) * 100) / 100,
    Math.round(Math.atan2(-x, hz - z) * 100) / 100
  ];
}
// la place conseillée pour poser k maintenant (à l'évolution de l'île) : celle du plan si elle est libre, sinon rien (la vue du ciel s'ouvre alors devant le joueur)
function planSpot(k, e) {
  const q = planPlace(k, e || save.evo || 1);
  return q && !vilWhy(k, q[0], q[1], false) ? q : null;
}
// où poser k tout seul (une île d'avant qui reçoit un bâtiment, un Atelier revenu) : la place du plan si elle est libre, sinon la première place libre en cercles autour du Hall, façade au Hall ; rien s'il n'y en a pas
function planCherche(k) {
  const q = planSpot(k);
  if (q) return q;
  if (k === 'carriere' && planGOn()) return planGCarriere(k); // (V21.6) une Carrière de plus : à côté de la première, dans la montagne
  const H = save.vil.find(B => B.t === 'hall' && !B.o),
    hx = H ? H.x : 0,
    hz = H ? H.z : 0;
  for (let R = 40; R < RI - 8; R += 6)
    for (let n = Math.round((2 * Math.PI * R) / 10), j = 0; j < n; j++) {
      const a = (j / n) * 2 * Math.PI,
        x = Math.round((hx + Math.sin(a) * R) * 100) / 100,
        z = Math.round((hz - Math.cos(a) * R) * 100) / 100;
      if (
        !vilWhy(k, x, z) &&
        save.vil.every(B => !CAT[B.t].up || Math.hypot(B.x - x, B.z - z) >= radAt(k, 1) + rOf(B) + PASSAGE)
      )
        return [x, z, Math.round(Math.atan2(hx - x, hz - z) * 100) / 100]; // la marge de passage, comme au plan
    }
  return null;
}
// la Citadelle à l'évolution e, sa porte restant où elle est : le centre et le rayon de son emprise
function planCit(e) {
  const P = CITPLAN(LGAMES.length, planE(e)),
    c = citCentreDe(PLACE.x, PLACE.z, PLACE.r, planE(e));
  return { x: c[0], z: c[1], R: P.emprise };
}

// ---- le village s'écarte : à chaque évolution, tout bâtiment (celui du joueur aussi, et les Maisons du crew) s'éloigne du Hall dans le rapport PLANK[eApres−1] / PLANK[eAvant−1]
// (le Hall avance vers le sud d'autant que son perron l'exige), puis les chevauchements restants se défont : le voisin le plus loin du Hall recule juste ce qu'il faut ;
// la Citadelle (son emprise à l'évolution visée) et le bord de l'île repoussent aussi ; les décors qui se trouvent sous un bâtiment rentrent dans l'inventaire (lobby/inventaire.js).
// Rend { n: décors rentrés, ok: plus rien ne se touche }. Rien ne se passe en visite chez un autre (sauf chef et adjoints d'un crew, qui écrivent l'île).
function vilEcarte(eAvant, eApres, o) {
  if (VISIT.on && !crewBatit()) return { n: 0, ok: true };
  o = o || {};
  eAvant = planE(eAvant);
  eApres = planE(eApres);
  if (eApres === 6 && eAvant < 6 && planGOn(6)) return planGRanger(); // (V21.6) au passage du niveau 5 au 6, la grande île se range d'un coup au plan G (lobby/planG.js)
  vilEchelle(eAvant, eApres, o);
  const ok = vilDegage(eApres, eAvant !== eApres || o.f ? PASSAGE : 0.3, o.ancre), // (une évolution écarte avec la marge de passage ; un simple agrandissement ne recule un voisin que s'il est touché)
    n = vilDecorsRentrent(eApres);
  vilSuit();
  return { n, ok };
}
// la mise à l'échelle autour du Hall (sans rien défaire) : tout bâtiment × kk, le Hall avance de dz
function vilEchelle(eAvant, eApres, o) {
  o = o || {};
  if (eAvant === eApres && !o.f) return;
  const bs = save.vil.filter(B => CAT[B.t] && CAT[B.t].up),
    H = bs.find(B => B.t === 'hall' && !B.o),
    kk = o.f || PLANK[eApres - 1] / PLANK[eAvant - 1],
    dz = o.dz !== undefined ? o.dz : H ? hallZ(eApres) - hallZ(eAvant) : 0,
    hx = H ? H.x : 0,
    hz = H ? H.z : hallZ(eAvant);
  for (const B of bs) {
    if (B === H) B.z += dz;
    else {
      B.x = hx + (B.x - hx) * kk;
      B.z = hz + dz + (B.z - hz) * kk;
    }
  }
}
// défait les chevauchements entre bâtiments (rayons rOf + PASSAGE), avec la Citadelle (à l'évolution e) et le bord de l'île ; vrai si plus rien ne se touche
function vilDegage(e, m, ancre) {
  if (m === undefined) m = PASSAGE;
  const bs = save.vil.filter(B => CAT[B.t] && CAT[B.t].up),
    H = bs.find(B => B.t === 'hall' && !B.o),
    hx = H ? H.x : 0,
    hz = H ? H.z : 0,
    cit = planCit(e || save.evo || 1),
    far = B => Math.hypot(B.x - hx, B.z - hz),
    fixe = B => B === ancre || B === H; // l'ancre (le bâtiment qu'on agrandit) et le Hall ne reculent pas pour un voisin
  let ok = false;
  for (let it = 0; it < 160 && !ok; it++) {
    ok = true;
    for (const B of bs) {
      const R = rOf(B),
        dc = Math.hypot(B.x - cit.x, B.z - cit.z),
        need = cit.R + R + 1,
        d0 = Math.hypot(B.x, B.z),
        L = RI - 4 - R * 0.6;
      if (dc < need) {
        ok = false;
        if (B !== ancre) {
          const u = dc || 1;
          B.x += ((B.x - cit.x) / u) * (need - dc + 0.05);
          B.z += ((B.z - cit.z) / u) * (need - dc + 0.05);
        }
      }
      if (d0 > L) {
        ok = false;
        if (B !== ancre) {
          B.x *= L / d0;
          B.z *= L / d0;
        }
      }
    }
    for (let i = 0; i < bs.length; i++)
      for (let j = i + 1; j < bs.length; j++) {
        let a = bs[i],
          b = bs[j];
        const need = rOf(a) + rOf(b) + m,
          d = Math.hypot(a.x - b.x, a.z - b.z);
        if (d >= need) continue;
        ok = false;
        // le voisin le plus loin du Hall recule (ni le Hall ni le bâtiment qu'on agrandit ne bougent pour un voisin)
        if (fixe(a) && fixe(b)) continue;
        if (fixe(a) || (!fixe(b) && far(a) < far(b))) [a, b] = [b, a]; // a : celui qui recule, b : celui qui reste
        const u = d || 1,
          dx = d ? (a.x - b.x) / u : 1,
          dz = d ? (a.z - b.z) / u : 0;
        a.x += dx * (need - d + 0.05);
        a.z += dz * (need - d + 0.05);
      }
  }
  for (const B of bs) {
    B.x = Math.round(B.x * 100) / 100;
    B.z = Math.round(B.z * 100) / 100;
  }
  return ok;
}
// les décors qui se trouvent sous un bâtiment (son rayon à son niveau) ou dans l'emprise de la Citadelle rentrent dans l'inventaire ; rend leur nombre
function vilDecorsRentrent(e) {
  const bs = save.vil.filter(B => CAT[B.t] && CAT[B.t].up),
    cit = planCit(e || save.evo || 1);
  let n = 0;
  for (const D of save.vil.slice()) {
    const C = CAT[D.t];
    if (!C || C.up || C.place || D.o) continue;
    const rd = C.r || 0;
    if (
      Math.hypot(D.x - cit.x, D.z - cit.z) < cit.R + rd ||
      bs.some(B => Math.hypot(D.x - B.x, D.z - B.z) < rOf(B) + rd + 0.5)
    ) {
      invAjoute(D.t);
      vilDel(D);
      n++;
    }
  }
  return n;
}
// ce qui suit un déplacement de bâtiments : les vues, le relief sous eux (vilGround, vilSup), les chemins (la grille refaite par TERQ), la sauvegarde, les Maisons du crew
function vilSuit() {
  for (const B of save.vil) {
    const g = vilV.get(B.id);
    if (!g || !CAT[B.t] || !CAT[B.t].up) continue;
    g.position.x = B.x;
    g.position.z = B.z;
  }
  terrLocks();
  vilGround();
  TERQ = 0.15;
  if (typeof crewMaisonMaj === 'function') for (const B of save.vil) if (B.o && CREW.on) crewMaisonMaj(B);
}
// le message d'après : « 4 décors sont rentrés dans l'inventaire »
function vilMsgInv(n) {
  if (!n) return;
  setTimeout(() => {
    toast(n === 1 ? '1 décor est rentré dans l’inventaire' : n + ' décors sont rentrés dans l’inventaire');
    toastT = 5;
  }, 2600);
}
// combien de contacts : paires de bâtiments plus près que PASSAGE, bâtiments dans l'emprise de la Citadelle (évolution e) ou hors de l'île ; 0 = tout va bien
function vilTouche(e, m) {
  if (m === undefined) m = PASSAGE;
  const bs = save.vil.filter(B => CAT[B.t] && CAT[B.t].up),
    cit = planCit(e || save.evo || 1);
  let n = 0;
  for (const B of bs) {
    const R = rOf(B);
    if (Math.hypot(B.x - cit.x, B.z - cit.z) < cit.R + R + 1 - 0.01) n++;
    if (Math.hypot(B.x, B.z) > RI - 4 - R * 0.6 + 0.01) n++;
  }
  for (let i = 0; i < bs.length; i++)
    for (let j = i + 1; j < bs.length; j++)
      if (Math.hypot(bs[i].x - bs[j].x, bs[i].z - bs[j].z) < rOf(bs[i]) + rOf(bs[j]) + m - 0.01) n++;
  return n;
}
// les îles d'avant, une seule fois (save.geants) : le Hall prend sa place du plan (s'il était resté au centre), les bâtiments s'écartent autour de lui du plus petit facteur qui les sépare
// (même règle que vilEcarte : niveaux et chantiers gardés), les décors gênants rentrent dans l'inventaire ; rien ne se perd. Rend le message, ou ''.
function vilGeants() {
  if (save.geants || VISIT.on) return '';
  save.geants = 1;
  if (!save.vil.length) return '';
  const e = planE(save.evo || 1),
    ups = save.vil.filter(B => CAT[B.t] && CAT[B.t].up && !B.o),
    H = ups.find(B => B.t === 'hall'),
    o0 = ups.map(B => [B, B.x, B.z]),
    dz = H && Math.hypot(H.x, H.z) < 3 ? planPlace('hall', e)[1] - H.z : 0,
    hx = H ? H.x : 0,
    hz = H ? H.z : 0;
  let f = 1;
  for (; f < 6; f += 0.05) {
    for (const [B, x, z] of o0) {
      B.x = B === H ? x : hx + (x - hx) * f;
      B.z = B === H ? z + dz : hz + dz + (z - hz) * f;
    }
    if (!vilTouche(e)) break;
  }
  for (const [B, x, z] of o0) {
    B.x = x;
    B.z = z;
  }
  const r = vilEcarte(e, e, { f, dz });
  persist();
  return 'Ton île a grandi : les bâtiments se sont écartés autour du Hall' + (r.n ? ', ' + vilMsgTexte(r.n) : '');
}
const vilMsgTexte = n =>
  n === 1 ? '1 décor est rentré dans l’inventaire' : n + ' décors sont rentrés dans l’inventaire';

// ---- améliorer demande de la place : le bâtiment au niveau visé (RADS) ne doit toucher ni la Citadelle ni le bord, même après tous les reculs des voisins (et, pour le Hall, l'écart de l'évolution) ;
// sinon la raison, avant de payer. Essayé sur des copies des places (rien ne bouge), le résultat gardé tant que rien ne change.
let UPPL = { k: '', w: '' };
function upPlaceWhy(B) {
  const C = CAT[B.t],
    l = lvOf(B);
  if (!C || !C.up || B.o || l >= (C.mx || 3) || (VISIT.on && !crewBatit())) return '';
  const ups = save.vil.filter(o => CAT[o.t] && CAT[o.t].up),
    k =
      B.id +
      '>' +
      (l + 1) +
      ':' +
      RI +
      ':' +
      (save.evo || 1) +
      ':' +
      ups.map(o => o.t + o.x + ',' + o.z + ',' + lvOf(o)).join(';');
  if (UPPL.k === k) return UPPL.w;
  const sv = ups.map(o => [o, o.x, o.z]),
    RI0 = RI,
    B0 = B.l;
  let w = '';
  try {
    const hall = B.t === 'hall',
      e0 = planE(save.evo || 1),
      e1 = hall ? planE(l + 1) : e0;
    if (hall) RI = Math.max(RI, ilR(e1));
    const m = hall ? PASSAGE : 0.3,
      n0 = vilTouche(e1, m);
    B.l = l + 1;
    if (hall) vilEchelle(e0, e1);
    vilDegage(e1, m, hall ? null : B);
    if (vilTouche(e1, m) > n0) {
      const R = rOf(B),
        cit = planCit(e1);
      w =
        'Pas la place pour l\u2019agrandir : ' +
        (Math.hypot(B.x - cit.x, B.z - cit.z) < cit.R + R
          ? 'trop près de la Citadelle des portails'
          : Math.hypot(B.x, B.z) > RI - 4 - R * 0.6
            ? 'trop près du bord de l\u2019île'
            : 'ses voisins n\u2019ont plus où reculer');
    }
  } finally {
    B.l = B0;
    RI = RI0;
    for (const [o, x, z] of sv) {
      o.x = x;
      o.z = z;
    }
  }
  UPPL = { k, w };
  return w;
}
