// [lobby/ecran.js] Ce que le lobby écrit dans les cases de l'écran de jeu commun (ATH) : bandeau, outils, sélecteur d'armes, boutons du jeu, alliés, DEV. Appelé à chaque image du lobby.
// ---------- les cases de l'ATH commun ----------
// le bandeau : l'objectif (l'étape du Guide s'il y en a une, sinon l'île et son évolution) puis les stats que montrait l'ancien encadré du haut (héros, or céleste, éclats)
function lobBandeau() {
  const cur = tHero,
    L = save.evo || 1;
  ath.bandeau(
    GD
      ? 'Guide · étape ' + (GD.i + 1) + ' / ' + GD.L.length
      : crewIci() && crewN() >= 2
        ? crewNomIle() + ' · Caisse ' + crewSep(CREW.caisse)
        : (VISIT.on ? 'Visite · ' : '') + 'Évolution ' + L + ' / 6',
    [
      { nom: '', valeur: EL[cur].hero + ' niv. ' + hLevel(cur), couleur: hc(cur) },
      { nom: 'Or', valeur: save.gold, couleur: '#ffcf5a' },
      { nom: 'Éclats', valeur: save.sh[cur] }
    ]
  );
}
// le sélecteur d'armes : les armes possédées (règle du déblocage), à la couleur de leur élément ; celle en main est celle des portails (tWeap)
function lobArmes() {
  ath.armes(
    ARMES.filter(wOk).map(w => ({
      id: w,
      nom: WT[w].short,
      sous: EL[wEl(w)].n,
      couleur: EL[wEl(w)].c,
      relache: !!WT[w].scope
    })),
    tWeap
  );
}
// les alliés : les joueurs du salon qui sont au lobby, avec le portrait de leur héros (le lobby n'a pas de vie : barre pleine)
function lobAllies() {
  const L = [];
  if (LB.on && typeof LN === 'object' && LN.list)
    for (const p of LN.list) {
      if (p.me || p.st !== 'lob') continue;
      const k =
          { feu: 'braise', terre: 'roc', bois: 'sylve', elec: 'volt', eau: 'ondine', vent: 'zephyr' }[p.el] +
          '_' +
          p.ee,
        img = typeof HPHOTO === 'object' ? HPHOTO[k] : '';
      L.push({ id: p.nm || k, nom: p.nm || EL[p.el].hero, hp: 1, max: 1, couleur: elc(p.ee), image: img || '' });
    }
  ath.allies(L.slice(0, 5));
}
// les boutons du jeu, sous la barre d'outils : rejoindre les joueurs en partie (le renom de l'île s'ouvre en touchant le bandeau)
function lobBoutons() {
  ath.boutons([{ id: 'lGrp', nom: LN.grpTxt || '', visible: !!LN.grpShow, sur: lobGrp }]);
}
function lobGrp() {
  lGuard = performance.now() + 450;
  if (LB.on && !lobOv()) {
    if (LN.grp === 'toit') toitGo(tHero);
    else ileGo(tHero);
  }
}
function lobRenom() {
  if (lobOv()) return;
  lGuard = performance.now() + 450;
  renOpen();
}
function lobEcran() {
  athOutils();
  lobBar();
  lobBandeau();
  lobArmes();
  lobAllies();
  lobBoutons();
  lobMulti();
  ath.dev(!!save.dev && !VISIT.on, null);
  ath.tic();
}
// toucher le bandeau (comme l'ancien encadré du haut) ouvre le renom de l'île
ath.el.band.style.pointerEvents = 'auto';
ath.el.band.addEventListener('pointerdown', e => {
  e.preventDefault();
  lobRenom();
});
