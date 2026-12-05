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
// ---- le plan du village (validé par Frédéric, mesuré à la taille finale ; x vers l'est, z vers le sud, la Citadelle au nord)
// PLAN[t] = [x, z] au rapport 1 ; chaque bâtiment tourne sa façade vers le Hall. L'agent « plan » écarte ces places juste ce qu'il faut
// pour que rien ne se touche au plus haut niveau (il garde l'ordre et les côtés) et note les places finales dans la fiche.
const PLAN = {
  hall: [0, 15],
  maison: [-93, 5],
  elem: [97, 5],
  armes: [0, 103],
  taverne: [70, -55],
  musee: [-70, -55],
  marchand: [62, 84],
  mairie: [-62, 84],
  sanct: [125, -62],
  atelier: [-125, -62],
  mine: [118, 84],
  camp: [-118, 84],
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
