// [lobby/ile.js] L'Île des Cinq derrière le premier portail : le jeu tourne dans son cadre (ile/ile-pour-lobby.js) ; le lobby l'ouvre, lui donne ses bonus, paie au message « fin », fait le facteur du multi.
// ---- L'Île des Cinq est un mini-jeu à part : son code vit dans son propre atelier, et arrive ici en un seul fichier collé tel quel, ile/ile-pour-lobby.js (variable IleDesCinq).
// Le contrat est dans ile/LOBBY.md. Le lobby garde tout ce qui dure : or, éclats, arbres des héros et des armes, campagne, défis, butin, réglages. Le jeu n'écrit aucune sauvegarde.
//  · à l'ouverture, le lobby donne : héros, arme, mode ou niveau de campagne, bonus (arbres), préparatifs du village, bourse, réglages, barème (pour le Guide du jeu) ;
//  · à chaque partie finie, le jeu dit ce qui s'est passé (« fin ») : le lobby paie avec le barème commun (payOut), puis répond ce qu'il a donné (IleDesCinq.paie), que le jeu affiche ;
//  · « Retour sur l'île » dans le jeu : le cadre se retire, on se réveille devant le portail.
// Rien de ce qui vient du jeu n'est cru sur parole : chaque nombre est borné (une partie ne peut pas rapporter plus que vingt vagues gagnées).
let IR = null, // la visite en cours : { el, n : parties finies, pret, gold, sh }
  ileT = 0;
// ce qu'un héros emporte avec une arme : son arbre, les cases de l'arme (générales et celles de ce jeu), la branche de son élément. Le profil de base de l'arme, lui, appartient au jeu.
// moi : c'est le héros joué ; la maîtrise de son élément choisi (Hall des éléments, +3 % par niveau) s'ajoute à sa compétence (abDmg) et à son ultime (uDmg).
// Celle des balles part à côté (opts.maitrise) : le jeu l'applique selon l'élément de l'arme en main, qui se choisit encore en partie.
function ileMods(el, w, moi) {
  const m = {};
  for (const n of HT[el].nodes) m[n.key] = (save.hl[el][n.id] || 0) * n.inc;
  if (WT[w] && WT[w].games.includes('ile'))
    for (const n of WT[w].nodes.concat(WT[w].gt && WT[w].gt.ile ? WT[w].gt.ile.nodes : []))
      m[n.key] = (m[n.key] || 0) + (save.wl[w][n.id] || 0) * n.inc;
  // l'arbre « Élément des balles » : les six branches partent, le jeu n'applique que celle de l'arme en main
  for (const e of HEROS) elMods(e, m);
  if (moi && maK(elH(el))) {
    m.abDmg = (m.abDmg || 0) + maK(elH(el));
    m.uDmg = (m.uDmg || 0) + maK(elH(el));
  }
  return m;
}
function ileOpts(el, x) {
  const mods = {};
  for (const e of HEROS) {
    mods[e] = {};
    for (const w of armsOk('ile')) mods[e][w] = ileMods(e, w, e === el);
  }
  const prep = { mods: {}, noms: [] };
  if (save.prep.aff) {
    prep.mods.hDmg = save.prep.aff / 100;
    prep.noms.push('affûtage +' + save.prep.aff + ' %');
  }
  if (save.prep.prov) {
    prep.mods.hHp = save.prep.prov;
    prep.noms.push('provisions +' + save.prep.prov + ' PV');
  }
  const cp = campOf(),
    A = armsOk('ile'),
    ars = arsenalOf('ile');
  return Object.assign(
    {
      heros: el,
      // l'élément porté par le héros (neutre tant qu'il n'a rien acheté, V16.2)
      elHeros: elH(el),
      // V16.7 (contrat §1) : les 1 à 3 armes choisies au portail, dans l'ordre des places, avec leur élément ; la 1re est l'arme en main au départ.
      // `arme` (= arsenal[0].arme), `armes` (toutes les possédées), `elements` et `elArmes` restent envoyés : un jeu plus ancien ne casse pas
      arsenal: ars,
      arme: ars.length ? ars[0].arme : A.includes(tWeap) ? tWeap : A[0],
      // V14.1 (L'Île des Cinq V3.1) : les armes que le joueur possède, les seules proposées à l'écran du choix des armes
      armes: A.slice(),
      // le rôle du héros, sa voie, l'élément choisi pour chaque arme
      role: ROLE[el],
      voie: voieOf(el) ? { id: voieOf(el), nom: VOIES[el][voieOf(el)].n } : null,
      elements: A.reduce((o, w) => ((o[w] = wEl(w, el)), o), {}),
      // V14.0 (L'Île des Cinq V3.0) : les éléments que ses armes peuvent prendre sur l'écran du choix des armes, et la maîtrise de chaque élément pour les balles
      // ({ élément : fraction }, le jeu l'ajoute selon l'élément de l'arme en main ; rien pour neutre).
      // V16.2 (Neutre, contrat §3) : « ouverts » = neutre et les éléments achetés pour au moins une de tes armes (ignoré par un jeu qui lit elArmes) ;
      // elArmes = { arme : ['neutre', éléments achetés pour CETTE arme] }, les seuls que l'écran du choix des armes propose pour elle
      ouverts: elOuverts(el),
      elArmes: A.reduce((o, w) => ((o[w] = elListeW(w)), o), {}),
      maitrise: maTable(),
      mode: gameMode(),
      // V15.1 : le saut auto (réglage de la carte, oui au départ), pour tous les jeux ; l'Île le lit aussi dans reglages.aj
      sautAuto: save.aj === true,
      campagne: cp ? { el: cp.el, l: cp.l } : null,
      tuto: false,
      // Squelette : les meilleurs scores en vagues tenues par mode, pour le « Nouveau record » de l'écran de fin commun
      records: { normal: (save.rec && save.rec.normal) || 0, hard: (save.rec && save.rec.hard) || 0 },
      dev: save.dev === true && save.devOk === true,
      devOk: save.devOk === true,
      bonus: { mods, prep, or: save.boost ? BOOST_G : 0 },
      gains: Object.assign({ rangs: PAYK.slice() }, GAINS),
      // V16.1 : cam = le réglage général « Caméra » (vitesse, CARTEMENU.CAMERA) ; l'Île le renvoie avec les autres quand on le change en partie
      reglages: {
        snd: save.snd,
        mus: save.mus !== false,
        aj: save.aj === true,
        cam: CARTEMENU.camera(save.cam),
        devOpt: save.devOpt || {}
      }
    },
    mjMulti(),
    x || {}
  );
}
// passer le premier portail : x = { tuto: true } pour la partie guidée
function ileGo(el, x) {
  if (premNeeded()) {
    premOpen();
    return;
  }
  if (!hOk(el)) el = tHero;
  if (jeuOuvert()) return;
  // V16.7 (contrat §5) : les armes choisies et la partie lancée, facultatifs (un téléphone plus ancien ne les envoie pas)
  mjDepart(jeuF('ile').etat, el, { ar: arsOf('ile'), pa: x && x.tuto ? 'Tutoriel' : ptTexte('ile') });
  const o = ileOpts(el, x),
    usePrep = o.bonus.prep.noms.length > 0 && !o.tuto,
    useBoost = o.bonus.or > 0 && !o.tuto;
  tHero = el;
  save.last = el;
  persist();
  ptCharge('ile', el, x);
  IR = { el, n: 0, pret: false, gold: 0, sh: 0 };
  for (const id of LPAN) $(id).hidden = true;
  mjPause();
  MUSIQUE.jouer('ile5'); // (île vivante) le thème de L'Île des Cinq : héroïque ; il monte pendant les vagues (message `musique` du jeu)
  IleDesCinq.ouvrir(o, {
    etat: toitEtat,
    musique: m => MUSIQUE.combat(!!(m && m.combat === true)),
    pret: m => {
      ileSos(false);
      PORTAILMENU.chargementFin();
      if (!IR) return;
      // les préparatifs et la bourse ne sont dépensés que lorsque le jeu a dit « prêt » (une seule fois par passage du portail)
      if (!IR.pret) {
        if (usePrep) save.prep = {};
        if (useBoost) save.boost = 0;
        if (usePrep || useBoost) persist();
      }
      IR.pret = true;
      if (m && HEROS.includes(m.heros)) IR.el = m.heros;
    },
    fin: ileFin,
    retour: ileBack,
    reglages: ileRegl,
    arme: m => {
      if (m && typeof m.arme === 'string' && armsOk('ile').includes(m.arme)) setWeap(m.arme);
    }
  });
  clearTimeout(ileT);
  ileT = mjSecours(() => IR && !IR.pret && IleDesCinq.ouvert, ileSos);
}
// la partie guidée (la page « ? » du portail, et depuis le Guide) : une vraie partie, cœur invincible, avec le dernier héros joué
function ileTuto() {
  $('guideV').hidden = true;
  ileGo(hOk(save.last) ? save.last : tHero, { tuto: true });
}
// issue de secours (lobby/mini-jeu.js) : si le jeu n'a pas dit « prêt » au bout de 12 s, un bouton du lobby passe par-dessus le cadre pour revenir sur l'île
const ileSos = on =>
  mjSos(
    on,
    'ileSos',
    "L'Île des Cinq",
    () => {
      PORTAILMENU.chargementFin(true);
      IleDesCinq.fermer();
    },
    () => ileBack()
  );
// les réglages changés en partie (saut auto, options du mode dev, tutoriel fini) : le lobby les garde
function ileRegl(m) {
  if (!m || typeof m !== 'object') return;
  if (m.devBascule === true) devBascule();
  // V16.1 : les réglages généraux changés dans l'onglet Paramètres de la partie (saut auto, son, caméra : lobby/mini-jeu.js) ; une Île plus ancienne n'envoie jamais de booléen pour le son
  mjRegl(m);
  if (m.tuto === true) save.tuto = 1;
  if (save.dev && m.devOpt && typeof m.devOpt === 'object' && !Array.isArray(m.devOpt))
    for (const k of ['auto', 'god', 'hgod', 'fly']) if (typeof m.devOpt[k] === 'boolean') dev[k] = m.devOpt[k];
  if (save.dev && m.devOpt && Number.isFinite(+m.devOpt.speed)) dev.speed = Math.max(1, Math.min(8, +m.devOpt.speed));
  if (save.dev) save.devOpt = dev;
  persist();
}
// une partie finie (une fois par partie, « Rejouer » compris). Les nombres du jeu sont bornés à ce qu'une partie de vingt vagues peut donner.
// Squelette (contrat §3) : `joue: { debut, n, total }` = ce joueur est arrivé en cours de partie ; la paie est bornée à ses `n` vagues, et le bonus de victoire (or et éclats) vaut n / total.
const ileN = mjN;
function ileFin(m) {
  if (!IR || !m || typeof m !== 'object' || Array.isArray(m)) return;
  const el = HEROS.includes(m.heros) ? m.heros : IR.el,
    win = m.victoire === true,
    hard = m.mode === 'hard',
    jo = mjJoue(m.joue, 20),
    cleared = Math.min(ileN(m.passees, 0, 20), jo ? jo.n : 20),
    clv = cleared > 0 ? ileN(m.unites, 1, 1 + (cleared - 1) * 2) : 0,
    boss = ileN(m.boss, 0, jo ? Math.min(12, cleared) : 12),
    kills = ileN(m.tues, 0, 20000),
    obj = ileN(m.objectifs, 0, 20),
    C = m.campagne && typeof m.campagne === 'object' ? m.campagne : null,
    cp =
      C && CAMPO.includes(C.el) && ileN(C.l, 0, 9) >= 1 && ileN(C.l, 0, 9) <= CAMPN
        ? { el: C.el, l: ileN(C.l, 1, CAMPN) }
        : null,
    cwin = !!cp && win,
    cfirst = cwin && (save.camp[cp.el] || 0) < cp.l,
    cbonus = cfirst ? 100 * cp.l : 0,
    pk = hard ? 1.5 : cp && m.invite !== true ? PAYK[cp.l - 1] || 1 : 1;
  IR.n++;
  if (m.tuto === true) save.tuto = 1;
  if (cfirst) {
    save.camp[cp.el] = cp.l;
    save.gold += cbonus;
  } // campagne : un niveau fini ouvre le suivant ; prime la première fois
  const P = payOut(el, clv, boss, win, pk, jo ? jo.part : 1),
    mk = hard ? 'hard' : 'normal';
  save.rec[mk] = Math.max(save.rec[mk] || 0, cleared);
  qGame({ game: 'ile', kills, boss, units: clv || cleared, win, hard, obj, fini: cleared >= 3, el });
  if (cleared > 0) {
    hvGrow();
    hvGame();
  } // le village a travaillé pendant la partie : tout est à ramasser sur l'île
  // le butin : le jeu dit ce qui est tombé et avec quelle chance ; le lobby tire, avec le bonus du musée
  const got = {};
  for (const b of Array.isArray(m.butin) ? m.butin.slice(0, 40) : []) {
    if (!Array.isArray(b) || !(HEROS.includes(b[0]) || b[0] === 'relique') || !(+b[1] > 0)) continue;
    if (Math.random() < Math.min(1, +b[1]) + 0.1 * bonus('musee')) got[b[0]] = (got[b[0]] || 0) + 1;
  }
  if (win) {
    got[hard ? 'sceau' : 'couronne'] = 1;
    if (!save.loot['etoile_' + el]) got['etoile_' + el] = 1;
  }
  for (const g in got) save.loot[g] = (save.loot[g] || 0) + got[g];
  mjCumul(IR, P, cbonus);
  IR.el = el;
  persist();
  syncHeroes();
  const hv = myVil()
    .filter(B => hvLabel(B))
    .map(B => CAT[B.t].n);
  // les lignes de gains (lobby/mini-jeu.js) : les textes `t` sont ceux de toujours
  const L = mjLignes({
    el,
    gold: P.gold,
    sh: P.sh,
    caisse: P.caisse,
    pk,
    premier: cbonus ? { prime: cbonus, note: EL[cp.el].n + ' · niveau ' + cp.l } : null,
    debloque: cwin
      ? cp.l < CAMPN
        ? {
            t: (cfirst ? 'Débloqué : ' : 'Ouvert : ') + EL[cp.el].n + ' · niveau ' + (cp.l + 1),
            lab: cfirst ? 'Débloqué' : 'Ouvert',
            val: EL[cp.el].n + ' · niveau ' + (cp.l + 1)
          }
        : {
            t: 'Tous les niveaux ' + ptDe(EL[cp.el].n) + ' sont finis',
            lab: 'Fini',
            val: 'tous les niveaux ' + ptDe(EL[cp.el].n)
          }
      : null,
    butin: Object.keys(got).map(g => [LOOTN[g], got[g]]),
    ramasser: hv
  });
  mjPaie(IleDesCinq, L);
}
// « Retour sur l'île » : le cadre est déjà retiré ; le lobby reprend devant le portail
function ileBack() {
  PORTAILMENU.chargementFin(true);
  PT.join = null;
  const T = IR;
  IR = null;
  mjReprise('ile', ileT, ileSos);
  if (T && T.n && (T.gold || T.sh))
    toast(
      'De retour sur ton île · +' +
        T.gold +
        ' or' +
        (T.caisse ? ' (dont ' + T.caisse + ' pour la caisse du crew)' : '') +
        ' · +' +
        T.sh +
        ' éclats pour ' +
        EL[T.el].hero
    );
}
// le facteur du multi : dix fois par seconde, les états des autres joueurs du salon qui sont dans ce jeu sont donnés au jeu (lobby/jeux.js : jeuNet ; l'état du joueur d'ici part par toitEtat, clé dn)
const ileNet = now => jeuNet('ile', now);
// ---- ce qui est propre à L'Île dans le menu du portail (lobby/portail.js, lobby/jeux.js) : la ligne Partie (campagne ou partie libre), le tutoriel du « ? », l'astuce de la campagne, la pastille « nouveau niveau »
function ilePartie() {
  const cp = campOf(),
    m = gameMode();
  if (cp) {
    const fait = (save.camp[cp.el] || 0) >= cp.l;
    return {
      titre: 'Campagne ' + campN(cp),
      sous: (fait ? 'déjà fini, à rejouer' : 'la suite de ta campagne') + (m === 'hard' ? ' · Difficile' : '')
    };
  }
  return { titre: 'Partie libre · ' + MODES[m], sous: MODED[m][0] };
}
jeuCode('ile', {
  go: ileGo,
  partie: ilePartie,
  pagePartie: ptPartieIle,
  // le portail s'ouvre sur la campagne (le prochain niveau est choisi d'avance) ou, sinon, sur la partie libre
  ouvre: () => {
    ptIleDefaut();
    PT.onglet = campOf() ? 'camp' : 'libre';
  },
  // « ? » : la boucle des faiblesses et le tutoriel guidé
  aidePlus: d => {
    d.insertAdjacentHTML(
      'beforeend',
      `<div class="pm-cycle">${cycleHtml()}</div><button class="pm-lig" type="button" data-a="tuto"><span><b>Tutoriel guidé</b>3 min, le cœur ne peut pas tomber</span><i>›</i></button>`
    );
    d.querySelector('[data-a=tuto]').onclick = () => {
      ptTic();
      ileTuto();
    };
  },
  // chargement : le tutoriel a sa ligne ; un niveau de campagne dit quel élément y bat quel autre
  charge: x => {
    const tuto = !!(x && x.tuto),
      cp = tuto ? null : campOf();
    if (!cp) return { ligne: tuto ? 'Tutoriel guidé' : undefined };
    const b = Object.keys(BEATS).find(k => BEATS[k] === cp.el);
    return {
      astuce: `Astuce : ${ptArt[b]}${dot(b)} bat ${ptArt[cp.el]}${dot(cp.el)}. Ce niveau en est plein.${
        CAMPS[cp.el] ? ' Attaquant spécial : ' + KINDS[CAMPS[cp.el]].n + ' (' + CAMPD[CAMPS[cp.el]] + ').' : ''
      }`
    };
  },
  nouveau: () => ({
    n: pastCamp(),
    dispo: pastCampDispo(),
    pv: 'camp',
    annonce: 'Nouveau niveau de campagne à L’Île des Cinq'
  }),
  net: ileNet,
  pause: '__ilePause',
  dev: () => save.devOk === true && save.dev === true
});
