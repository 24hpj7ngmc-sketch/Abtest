// [interface/effets-jeu.js] Les effets de la partie côté page (chantier « effets », contrat atelier/docs/EFFETS-CONTRAT.md) : l'instance EFX du module commun (interface/effets.js : cartes, chrono, build, annonces),
// ce qui la branche sur les règles (regles/effets.js : fxSet donne au héros ce qu'il a pris) et sur le multi (chacun choisit le sien ; ce qu'on prend part à l'hôte dans le champ `fx` de la présence).
const EFX = EFFETS.creer({
  ath,
  propres: FX_PROPRES,
  exclus: FX_EXCLUS,
  applique: (k, n, E) => {
    if (sim) fxSet(sim.hero, E.etat()); // les règles de CE téléphone ; l'hôte lit le fx des invités dans leur présence (bots-marchand.js)
  },
  son: s => {
    if (save.snd !== false) SND.play(s);
  },
  actif: () => running && !!sim && !tuto && $('mapV').hidden && !FIN.ouvert()
});
// qui a ramassé : le pseudo d'un joueur (par son identifiant de bourse) ou le nom d'un bot
function fxNom(by, who) {
  if (who) return who;
  if (typeof by === 'string' && by[0] === 'b' && by.length > 1 && !Object.values(sim.others).some(o => o.id === by))
    return by.slice(1);
  let o = null;
  if (by === 'faux')
    o = typeof FK !== 'undefined' ? FK.o : null; // le faux coéquipier du menu DEV
  else if (by === 'h') o = sim.client ? sim.others[net.hostKey] : null;
  else o = Object.values(sim.others).find(q => q.id === by);
  return (o && (o.nm || EL[o.el].hero).replace(/ \(faux\)$/, '')) || 'Un coéquipier';
}
// une orbe vient d'être ramassée (chez l'hôte, par l'événement 'pup') : moi = mon choix tout de suite, un autre = « X a ramassé un effet · choisis le tien »
function effetsRamasse(me, by, who) {
  if (me) EFX.proposer(1, '');
  else EFX.proposer(1, fxNom(by, who) + ' a ramassé un effet · choisis le tien');
}
// chez un invité : l'hôte annonce le nombre d'orbes ramassées (applySnap pose sim.fxNeuf) ; au premier état reçu, ce qui manque est un rattrapage
function effetsRecu() {
  const q = sim.fxNeuf;
  sim.fxNeuf = null;
  if (!q || !(q.n > 0) || tuto) return;
  if (q.rat) EFX.proposer(q.n, 'Rattrapage : choisis tes effets');
  else if (q.by === sim.myId) EFX.proposer(q.n, '');
  else EFX.proposer(q.n, fxNom(q.by, '') + ' a ramassé un effet · choisis le tien');
}
// une nouvelle partie : plus rien
function effetsRaz() {
  EFX.raz();
}
