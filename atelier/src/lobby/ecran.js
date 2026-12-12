// [lobby/ecran.js] Ce que le lobby écrit dans les cases de l'écran de jeu commun (ATH) : bandeau, outils, sélecteur d'armes, boutons du jeu, alliés, DEV. Appelé à chaque image du lobby.
// ---------- les cases de l'ATH commun ----------
// V16.6 (sa capture du 1/12 : « Pour le lobby ! Jaune : stats joueur. Rouge : stats île, publiques pour tous (évolution, argent, etc.) ») :
// le bandeau = le joueur (l'étape du Guide s'il y en a une, puis son héros, son or, ses éclats) ;
// l'encart à droite de la mini-carte = l'île où l'on est, les mêmes chiffres pour tous ceux qui y sont : son nom, son évolution, la caisse et les membres du crew (sans les bâtiments : sa demande du 1/12 au soir)
function lobBandeau() {
  const cur = tHero,
    L = save.evo || 1,
    crew = crewIci();
  ath.bandeau(GD ? 'Guide · étape ' + (GD.i + 1) + ' / ' + GD.L.length : '', [
    {
      nom: '',
      valeur: EL[cur].hero + ' niv. ' + hLevel(cur),
      couleur: pvC(CHARTE.EL[elH(cur)] ? CHARTE.EL[elH(cur)].c : hc(cur), hc(cur))
    },
    // (pastilles G) les valeurs AFFICHÉES : elles rattrapent le vrai total en comptant (lobby/gainsvol.js)
    Object.assign(gvStat('or'), { nom: 'Or', couleur: MAT.or.c }),
    Object.assign(gvStat('ecl'), { nom: 'Éclats', couleur: pvC(CHARTE.RES.eclats.c, undefined) })
  ]);
  // (crew céleste) le nom du crew remplace « Île de Fred » ; un invité voit le nom de l'île et ses membres, pas la caisse
  ath.encart(
    crew || CREW.on ? crewNomIle() : VISIT.on ? 'Visite' : 'Mon île',
    [
      { nom: 'Évolution', valeur: L + ' / 6' },
      { nom: 'Caisse', valeur: crew ? crewSep(CREW.caisse) : null, couleur: MAT.or.c },
      { nom: 'Membres', valeur: (crew || CREW.on) && crewN() ? crewN() : null }
    ].concat(matEncart())
  ); // (ressources) l'Alzium et le Marbrufle de l'île (lobby/materiaux.js)
  matEncartIcones();
  essaiEncart(); // (îles d'essai) la pastille « ÎLE D'ESSAI » (lobby/essais.js)
  vieEncartTick(); // (le livre, lot 1) le petit visage de l'humeur du village (lobby/vie-fiche.js)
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
// (crew céleste, partie C) dans son appart : « Décorer » (lobby/deco.js), « Fini » pendant qu'on décore
function lobBoutons() {
  const dc = typeof decoPeut === 'function' && (DECO.on || decoPeut());
  ath.boutons([
    { id: 'lGrp', nom: LN.grpTxt || '', visible: !!LN.grpShow, sur: lobGrp },
    {
      id: 'lDeco',
      nom: dc && DECO.on ? 'Fini' : 'Décorer',
      visible: dc,
      actif: dc && DECO.on,
      sur: () => decoBascule()
    }
  ]);
}
// « Rejoindre » ouvre le menu du portail du bon jeu (V16.7) : on choisit son héros, ses armes, leurs éléments ; la Partie est celle de l'hôte (verrouillée) ; JOUER rejoint
function lobGrp() {
  lGuard = performance.now() + 450;
  if (LB.on && !lobOv()) {
    const jeu = jeuF(LN.grp) ? LN.grp : jeuPremier;
    portailOpen(jeu, '', {
      jeu,
      hote: LN.grpH || { nm: 'un joueur', pa: '' },
      noms: LN.grpN && LN.grpN.length ? LN.grpN : ['un joueur']
    });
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
  roueTick(); // (V21.4) la roue, sur son île d'essai (lobby/roue.js)
  pivertTick(); // (V21.5) la charte du pivert, sur son île d'essai (lobby/pivert.js)
  ath.dev(!!save.dev, null); // (V18.6) aussi sur l'île d'un autre (les potes sur ton île) : dev.js n'y garde que les outils qui ne touchent pas à son île
  ath.tic();
}
// toucher le bandeau (comme l'ancien encadré du haut) ouvre le renom de l'île ; (crew céleste) toucher l'encart de l'île (à droite de la mini-carte) rouvre le sélecteur d'île
for (const e of [ath.el.band, ath.el.encart]) {
  e.style.pointerEvents = 'auto';
  e.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    if (e === ath.el.encart) lobSelecteur();
    else lobRenom();
  });
}
function lobSelecteur() {
  if (lobOv() || !LB.on || typeof selOuvrir !== 'function') return;
  lGuard = performance.now() + 450;
  selOuvrir({ enJeu: true });
}
