// [lobby/toit.js] Dernier Toit derrière le deuxième portail : panneau, bonus emportés, ouverture, paie au retour (toitFin), écran de retour.
// ---- DERNIER TOIT : le jeu derrière le deuxième portail. Il n'est pas mêlé au code du lobby : dt/dt-pour-lobby.js (collé tel quel par build.py) donne une seule variable,
// DernierToit, qui ouvre le jeu dans un cadre par-dessus l'île (contrat : dt/LOBBY.md). Ici : le panneau du portail (héros, arme, ce qu'on emporte), la conversion de ce que le lobby
// apporte en « bonus », la pause du lobby pendant la partie (frame() ne fait plus rien, le son est suspendu), les récompenses à chaque partie finie, et le retour devant le portail.
// Le lobby ne touche jamais à la sauvegarde de Dernier Toit (localStorage « dernier-toit-v1 »).
// la photo d'une arme, encadrée à la couleur de son élément (celui qu'on a acheté et choisi pour elle, sinon le gris neutre : V16.2)
const wPic = w =>
  WPHOTO[w] ? `<img class="wpic" src="${WPHOTO[w]}" alt="" style="--ec:${elc(wEl(w))}" title="${EL[wEl(w)].n}">` : '';
// TR : la visite en cours (héros, arme, jour de départ, gains cumulés)
let TR = null;
// ce que le lobby apporte à une partie de Dernier Toit : l'arbre Général et l'arbre « Dernier Toit » de l'arme (dégâts, cadence, critique), l'arbre du héros (force et recharge de la compétence, vie),
// l'affûtage et les provisions. Tout l'arbre du héros (heros), ses balles d'élément (balles) et les niveaux (niveaux) partent aussi, pour que le héros vaille pareil aux deux portails.
const r3 = v => Math.round(v * 1000) / 1000;
// V14.0 : la maîtrise des éléments (Hall des éléments, +3 % par niveau) : celle de l'élément de l'arme s'ajoute aux dégâts des balles, celle de l'élément choisi
// du héros à la force de sa compétence et de son ultime (heroDegats), à côté des arbres (Dernier Toit ne laisse pas changer d'élément en partie)
function toitBonus(el, w) {
  const a = armMods('toit', w, {}),
    B = WT[w].base || {},
    b = k => B[k] || 0,
    mb = maK(wEl(w, el)),
    mh = maK(elH(el)),
    hm = {};
  for (const n of HT[el].nodes) hm[n.key] = r3((hm[n.key] || 0) + (save.hl[el][n.id] || 0) * n.inc);
  const CD =
    { feu: BAL.fbCd, eau: BAL.tideCd, bois: BAL.ronceCd, terre: BAL.rempartCd, elec: BAL.dashCd, vent: 14 }[el] || 20;
  return {
    degats: r3(((1 + (a.hDmg || 0)) / (1 + b('hDmg')) + mb) * (1 + (a.tDmg || 0)) * (1 + (save.prep.aff || 0) / 100)),
    cadence: r3(((1 - b('hCd')) / Math.max(0.05, 1 - (a.hCd || 0))) * (1 + (a.tCd || 0))),
    critique: r3((a.hCrit || 0) - b('hCrit') + (a.tCrit || 0)),
    vie: Math.round((hm.hHp || 0) + (save.prep.prov || 0)),
    heroDegats: r3(1 + (hm.abDmg || 0) + mh),
    recharge: r3(Math.max(0.4, (CD - (hm.abCd || 0)) / CD)),
    heros: hm,
    // la branche d'élément envoyée : celle de l'arme en main
    balles: elMods(wEl(w, el), {}),
    niveaux: { heros: hLevel(el), arme: wLevel(w) }
  };
}
// le rang joué : celui choisi, sans dépasser le premier rang pas encore fini
const toitRang = () => Math.max(1, Math.min(PAYK.length, save.toit.sel || 1, (save.toit.r || 0) + 1));
function toitOpen(page, join) {
  portailOpen('toit', page, join);
}
function toitGo(el) {
  if (premNeeded()) {
    premOpen();
    return;
  }
  if (!hOk(el)) el = tHero;
  // V16.7 (contrat §5) : les armes choisies et la partie lancée, facultatifs (un téléphone plus ancien ne les envoie pas)
  mjDepart(jeuF('toit').etat, el, { tr: toitRang(), ar: arsOf('toit'), pa: ptTexte('toit') });
  if (jeuOuvert()) return;
  // V16.7 : les 3 armes choisies au portail ; la 1re est l'arme en main au départ (contrat §1 : `arme` = arsenal[0].arme, `armes` = toutes les armes possédées)
  const A = armsOk('toit'),
    ars = arsenalOf('toit'),
    w = ars.length ? ars[0].arme : A.includes(tWeap) ? tWeap : A[0],
    bonus = toitBonus(el, w),
    rg = toitRang(),
    usePrep = !!(save.prep.aff || save.prep.prov);
  let useBoost = false;
  tHero = el;
  save.last = el;
  ptCharge('toit', el);
  // le rang : c'est Dernier Toit qui durcit les zombies (champ « rang »). La bourse du marchand : comme l'affûtage et les provisions, elle n'est dépensée que lorsqu'il a dit « prêt »
  if (save.boost) {
    bonus.argent = BOOST_G;
    useBoost = true;
  }
  persist();
  TR = { el, w, r: rg, n: 0, gold: 0, sh: 0, loot: [], days: 0, best: 0, tues: 0, win: false, prime: 0, up: 0 };
  $('toitV').hidden = true;
  mjPause();
  MUSIQUE.jouer('toit'); // (île vivante) le thème de Dernier Toit : tendu ; il monte pendant le jour de horde (message `musique` du jeu)
  DernierToit.ouvrir(
    Object.assign(
      {
        heros: el,
        elHeros: elH(el),
        arme: w,
        rang: rg,
        bonus,
        role: ROLE[el],
        elementArme: wEl(w, el),
        // V16.2 (Neutre, contrat §3) : l'élément porté par chacune de tes armes (neutre possible) ; en partie, changer d'arme change l'élément des balles
        elementsArmes: A.reduce((o, a) => ((o[a] = wEl(a, el)), o), {}),
        // V14.1 (Dernier Toit V5.x) : les armes que le joueur possède, les seules qu'il peut prendre en main sur le toit
        armes: A.slice(),
        // V16.7 : les armes choisies au portail, dans l'ordre des places (1 à 3) avec leur élément ; le jeu ne garde que celles-là (et la Masse)
        arsenal: ars,
        devOk: save.devOk === true,
        // V16.1 : le mode dev allumé ou éteint (la carte de Dernier Toit n'a plus de ligne « Mode dev »)
        dev: save.dev === true && save.devOk === true,
        // V15.1 : le saut auto (réglage de la carte du lobby, oui au départ)
        sautAuto: save.aj === true,
        // V16.1 : les autres réglages généraux (onglet Paramètres, les mêmes partout) : le son et la vitesse de la caméra
        son: save.snd !== false,
        // (île vivante) le réglage « Musique » : c'est le lobby qui la joue, le jeu montre seulement la ligne et renvoie le choix
        musique: save.mus !== false,
        camera: CARTEMENU.camera(save.cam),
        voie: voieOf(el) ? { id: voieOf(el), nom: VOIES[el][voieOf(el)].n } : null
      },
      mjMulti()
    ),
    {
      etat: toitEtat,
      // (île vivante) le jour de horde : la musique monte ; entre deux jours, elle redescend
      musique: m => MUSIQUE.combat(!!(m && m.combat === true)),
      pret: () => {
        toitSos(false);
        PORTAILMENU.chargementFin();
        if (!TR) return;
        if (!TR.pret) {
          if (usePrep) save.prep = {};
          if (useBoost) save.boost = 0;
          if (usePrep || useBoost) persist();
        }
        TR.pret = true;
      },
      fin: toitFin,
      retour: toitBack,
      // V15.3 : les 5 touches sur le numéro de version, faites dans les réglages de la carte du jeu
      dev: () => devBascule(),
      // V16.1 : un réglage général changé dans l'onglet Paramètres de Dernier Toit (son, saut auto, caméra) : le lobby le garde pour tous les jeux
      reglages: toitRegl
    }
  );
  clearTimeout(toitT);
  toitT = mjSecours(() => TR && !TR.pret && DernierToit.ouvert, toitSos);
}
// issue de secours (lobby/mini-jeu.js) : si Dernier Toit n'a pas dit « prêt » au bout de 12 s (cadre resté vide, réseau coupé…), un bouton du lobby passe par-dessus le cadre pour revenir sur l'île
let toitT = 0;
const toitSos = on =>
  mjSos(
    on,
    'dtSos',
    'Dernier Toit',
    () => {
      PORTAILMENU.chargementFin(true);
      DernierToit.fermer();
    },
    () => toitBack()
  );
// une partie finie (une fois par partie, « Rejouer » compris) : le barème commun (payOut), sur les journées tenues dans cette partie (12 au plus).
// QUELLES JOURNÉES : en remontant depuis le dernier jour tenu, tant que les zombies tués couvrent 70 % des hordes de ces journées (DAYZ : les hordes de Dernier Toit, 70 au jour 1 sans tourelle).
// Depuis Dernier Toit V4.2, « fin » donne le jour de départ (depart) et dit si le mode dev a servi (dev) : le lobby s'en sert, et garde le compte des tués comme garde-fou.
// Pourquoi ce garde-fou : la V4.1 ne disait son jour de départ qu'à l'ouverture (pret) ; « Rejouer » pouvait repartir du jour 3, 5 ou 7 (case Raccourci ; depuis la V5.9 : le jour où la partie s'est arrêtée) sans le dire, et l'audit de la V10.2 a montré qu'on
// touchait alors des jours jamais joués en abandonnant aussitôt. Le compte des tués ferme aussi la porte aux jours sautés par le mode dev. Le jour de départ connu (première partie de la visite) borne le compte.
// Squelette (contrat §3) : `joue: { debut, n, total }` (jours) = ce joueur est arrivé en cours de partie : la paie ne dépasse pas ses `n` jours, et le bonus de victoire vaut n / total.
// Puis : record, étoile du héros et relique si secouru, rang suivant ouvert (prime la première fois, comme un niveau de campagne), défis de la taverne, réserves du village.
const DAYZ = [0, 70, 240, 420, 700, 1100, 1700, 2600, 3900, 5800, 8500],
  dayZ = d => (d <= 10 ? DAYZ[d] : Math.round(8500 * Math.pow(1.4, d - 10)));
function toitFin(m) {
  if (!TR || !m || typeof m !== 'object' || Array.isArray(m)) return;
  const el = HEROS.includes(m.heros) ? m.heros : TR.el,
    j = Math.max(1, Math.min(999, Math.round(+m.jour) || 1)),
    win = m.victoire === true,
    dep = Math.round(+m.depart),
    lo = Number.isFinite(dep) && dep >= 1 ? dep : m.sansFin ? 11 : 1,
    last = win ? j : j - 1,
    tr = Math.round(+m.tues),
    tues = Number.isFinite(tr) ? Math.max(0, Math.min(1e7, tr)) : 0;
  let days = 0,
    u = 0,
    boss = 0,
    need = 0;
  const jo = mjJoue(m.joue, 999),
    dmax = jo ? Math.min(12, jo.n) : 12;
  if (m.dev === true) {
    TR.n++;
    TR.dev = true;
    TR.paye = mjPaie(DernierToit, [mjTexte("Partie en mode dev : rien n'est compté.")]) || TR.paye;
    return;
  } // mode dev de Dernier Toit : ni gains, ni record, ni défis
  const multi = (Math.round(+m.joueurs) || 1) > 1,
    rg = multi ? Math.max(1, Math.min(TR.r, TR.hostR || TR.r)) : TR.r;
  if (multi) {
    let left = Math.max(0, Math.min(36000, Math.round(+m.duree) || 0));
    for (let d = last; d >= 1 && days < dmax; d--) {
      const len = dayU(d) * 46;
      need += dayZ(d) * 0.1;
      if (left < len * 0.7 || tues < need) break;
      left -= len;
      days++;
      u += dayU(d);
      boss += dayBoss(d);
    }
  } else
    for (let d = last; d >= lo && days < dmax; d--) {
      need += dayZ(d) * 0.7;
      if (tues < need) break;
      days++;
      u += dayU(d);
      boss += dayBoss(d);
    }
  TR.n++;
  TR.tues += tues;
  if (!days) {
    qGame({ game: 'toit', kills: tues, units: 0, days: 0, win: false, fini: false, el });
    persist();
    TR.paye = mjPaie(DernierToit, [mjTexte('Aucune journée tenue cette fois : rien à rapporter.')]) || TR.paye;
    return;
  }
  const P = payOut(el, u, boss, win, PAYK[rg - 1] || 1, jo ? jo.part : 1),
    held = win ? Math.max(10, j) : j - 1;
  if (multi) {
    TR.multi = Math.max(TR.multi || 0, Math.min(8, Math.round(+m.joueurs) || 2));
    TR.rp = rg;
  }
  save.rec.toit = Math.max(save.rec.toit || 0, held);
  mjCumul(TR, P);
  TR.days += days;
  TR.best = Math.max(TR.best, held);
  TR.el = el;
  let prime = 0,
    up = 0;
  const butin = [];
  if (win) {
    TR.win = true;
    save.loot.relique = (save.loot.relique || 0) + 1;
    TR.loot.push(LOOTN.relique);
    butin.push([LOOTN.relique, 1]);
    if (!save.loot['etoile_' + el]) {
      save.loot['etoile_' + el] = 1;
      TR.loot.push(LOOTN['etoile_' + el]);
      butin.push([LOOTN['etoile_' + el], 1]);
    }
    // Dernier Toit V6.1 (sa demande du 30/11 : « on avance dans les niveaux de l'hôte, mais on gagne quand même les points de fin de
    // partie et de l'amélioration d'île ») : à plusieurs, seul l'hôte ouvre le rang suivant ; l'invité garde or, éclats, relique, étoile
    if (!m.sansFin && (save.toit.r || 0) < rg && !(multi && m.hote === false)) {
      save.toit.r = rg;
      TR.up = up = rg;
      // Dernier Toit V5.9 (sa demande du 30/11 : « quand on a fini les jours on a fini le niveau, retour au lobby pour lancer le suivant ») :
      // le portail propose tout de suite le rang qui vient de s'ouvrir
      if (rg < PAYK.length) save.toit.sel = rg + 1;
      TR.prime += prime = 100 * rg;
      save.gold += prime;
    }
  }
  qGame({ game: 'toit', kills: tues, units: u, days, win, fini: days >= 3, el });
  hvGrow();
  hvGame();
  persist();
  // les lignes de gains de cette partie (lobby/mini-jeu.js), envoyées au jeu s'il sait les lire ; sinon l'écran de retour du lobby (toitBack) reste
  const nj = Math.min(8, Math.round(+m.joueurs) || 2),
    hv = myVil()
      .filter(B => hvLabel(B))
      .map(B => CAT[B.t].n);
  TR.paye =
    mjPaie(
      DernierToit,
      mjLignes({
        el,
        gold: P.gold,
        sh: P.sh,
        caisse: P.caisse,
        pk: PAYK[rg - 1] || 1,
        premier: prime ? { prime, note: 'Niveau ' + rg } : null,
        debloque: up
          ? {
              t: up < PAYK.length ? 'Débloqué : niveau ' + (up + 1) : 'Tous les niveaux du toit sont finis',
              lab: up < PAYK.length ? 'Débloqué' : 'Fini',
              val: up < PAYK.length ? 'niveau ' + (up + 1) : 'tous les niveaux du toit'
            }
          : null,
        butin,
        // la partie perdue : la prochaine reprend au jour où celle-ci s'est arrêtée (le jour 10 tenu finit le niveau)
        reprise: win || m.sansFin ? 0 : j,
        autres: multi
          ? ['À ' + nj + ' sur le toit : payé au temps joué' + (rg < TR.r ? ', au niveau ' + rg + ' du chef' : '')]
          : [],
        ramasser: hv
      })
    ) || TR.paye;
}
// « Retour au lobby » : le cadre est déjà retiré ; le lobby reprend devant le portail, avec ce qui a été gagné
// V16.1 : { son, sautAuto, camera } (seulement les booléens et les vitesses connues)
function toitRegl(m) {
  if (mjRegl(m)) persist();
}
function toitBack() {
  PORTAILMENU.chargementFin(true);
  PT.join = null;
  const T = TR;
  TR = null;
  mjReprise('toit', toitT, toitSos);
  // Squelette : si le jeu a reçu ses gains (`paie`), il les a montrés sur son propre écran de fin ; l'écran de retour qui suit ne sert qu'à une version d'avant
  if (!T || !T.n || T.paye) return;
  $('eTitle').textContent = (T.win ? 'Dernier Toit · secouru' : 'Dernier Toit') + (T.r > 1 ? ' · niveau ' + T.r : '');
  $('eText').textContent = T.days
    ? (T.n > 1 ? T.n + ' parties, ' : '') +
      T.days +
      ' jour' +
      (T.days > 1 ? 's' : '') +
      ' tenu' +
      (T.days > 1 ? 's' : '') +
      ', ' +
      T.tues +
      ' zombies tués.'
    : T.dev
      ? "Partie en mode dev : rien n'est compté."
      : 'Aucune journée tenue cette fois : rien à rapporter.';
  $('eGain').innerHTML = T.days
    ? (T.up
        ? `<span class="tchip sel">${T.up < PAYK.length ? 'Débloqué : niveau ' + (T.up + 1) : 'Tous les niveaux du toit sont finis'}</span><span class="tchip sel">Première fois : +${T.prime} or</span>`
        : '') +
      `<span class="tchip">+${T.sh} éclats pour ${EL[T.el].hero}</span><span class="tchip sel">+${T.gold} or${T.caisse ? ' dont ' + T.caisse + ' or pour la caisse du crew' : ''}</span>` +
      ((T.rp || T.r) > 1 ? `<span class="tchip">Gains ×${payT(PAYK[(T.rp || T.r) - 1])}</span>` : '') +
      (T.multi
        ? `<span class="tchip">À ${T.multi} sur le toit : payé au temps joué${T.rp && T.rp < T.r ? ', au niveau ' + T.rp + ' du chef' : ''}</span>`
        : '') +
      T.loot.map(n => `<span class="tchip sel">Butin : ${n}</span>`).join('') +
      `<span class="tchip">Record : ${save.rec.toit || 0} jour${(save.rec.toit || 0) > 1 ? 's' : ''}</span>` +
      (myVil().some(B => hvLabel(B)) ? '<span class="tchip">À ramasser sur ton île</span>' : '')
    : '';
  $('end').hidden = false;
}
// l'écran de retour (#end) n'a qu'un bouton : « Retour sur l'île »
$('eAgain').onclick = () => {
  $('end').hidden = true;
};
// ---- ce qui est propre à Dernier Toit dans le menu du portail (lobby/portail.js, lobby/jeux.js) : la ligne Partie (niveau, jour de reprise), la page des niveaux, la pastille « nouveau niveau »
function toitPartie() {
  const r = toitRang(),
    j = toitReprise(r);
  return {
    titre: 'Niveau ' + r + (j ? ' · tu reprends au jour ' + j : ''),
    sous: j ? '' : 'sois secouru au jour 10'
  };
}
jeuCode('toit', {
  go: toitGo,
  partie: toitPartie,
  texte: p => p.titre.split(' · ')[0],
  pagePartie: ptPartieToit,
  pageTitre: 'Partie · Dernier Toit',
  nouveau: () => ({
    n: pastToit(),
    dispo: pastToit() < PAYK.length,
    pv: 'toit',
    annonce: 'Nouveau niveau à Dernier Toit'
  }),
  net: toitNet,
  pause: '__dtPause',
  dev: () => save.devOk === true
});
