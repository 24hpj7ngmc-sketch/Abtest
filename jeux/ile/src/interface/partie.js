// [interface/partie.js] Une partie, du début à la fin : les bots du mode dev, begin() (tout ce qui vient de la progression est donné par le lobby), finish() (l'écran de fin commun FIN et le compte rendu au lobby).
// bots joueurs du mode dev : autant de héros en plus que demandé, chacun d'un élément différent de celui du joueur, avec l'arbre de héros de la sauvegarde
function botSync() {
  if (!sim || sim.client) return;
  const n = save.dev ? Math.max(0, Math.min(4, dev.bots | 0)) : 0,
    have = Object.keys(sim.others).filter(k => sim.others[k].bot && !sim.others[k].hired);
  while (have.length > n) delete sim.others[have.pop()];
  const els = ELS.filter(e => e !== sim.hero.el);
  for (let c = have.length; c < n; c++) {
    let j = 0;
    while (sim.others['bot' + j]) j++;
    const el = els[j % els.length],
      o = botMake(sim, j, el, heroMods(el));
    o.x += sim.hero.x * 0.0;
    sim.others['bot' + j] = o;
  }
  sim.botBuild = dev.botBuild !== false;
  if (!net.n || net.n < 2) sim.players = 1 + botList(sim).length - hiredOf(sim).length;
}
// ---------- démarrer une partie ----------
// partieN : parties lancées depuis l'ouverture du cadre (« Rejouer » en lance une autre) ; butin : les chances de butin gagnées pendant la partie ([nom, chance]), que le lobby tire au sort
let partieN = 0,
  partieT0 = 0,
  butin = [],
  runObj = 0;
function begin(el, mode) {
  if (!mode) tuto = null;
  butin = [];
  runObj = 0;
  save.last = el;
  tHero = el;
  const hm0 = heroMods(el),
    B = LOBBY.bonus && typeof LOBBY.bonus === 'object' ? LOBBY.bonus : {},
    prem = partieN === 0 && !mode,
    prp = [];
  // les préparatifs du village (affûtage, provisions) et la bourse ne valent que pour la première partie de l'ouverture : le lobby les a déjà dépensés
  if (prem && B.prep && typeof B.prep === 'object') {
    const pm = B.prep.mods && typeof B.prep.mods === 'object' ? B.prep.mods : {};
    for (const k in pm) if (Number.isFinite(+pm[k])) hm0[k] = (hm0[k] || 0) + +pm[k];
    for (const t of Array.isArray(B.prep.noms) ? B.prep.noms.slice(0, 4) : []) prp.push(String(t).slice(0, 40));
  }
  {
    const cp = mode ? null : campOf();
    sim = newSim(el, null, hm0, mode || (cp ? 'normal' : gameMode()));
    // l'élément choisi du héros joué (opts.elHeros, une des six clés, ou 'neutre' depuis la V16.2) ; absent ou inconnu : sa clé
    if (el === LOBBY.heros && ELV.includes(LOBBY.elHeros)) sim.hero.ce = LOBBY.elHeros;
    if (cp) setCamp(sim, cp.el, cp.l);
    sim.cNoT = !!tuto; // le tutoriel n'a pas de chrono entre les vagues (regles/ciel.js)
  }
  sim.run = {};
  let bst = 0;
  if (prem && B.or > 0 && B.or <= 5000) {
    bst = Math.round(B.or);
    sim.gold += bst;
  }
  partieN++;
  partieT0 = performance.now();
  net.host = true;
  net.hs = Date.now();
  net.acts = [];
  net.seen = {};
  net.hlSeen = {};
  net.hl = null;
  net.wp = null;
  net.wpMine = '';
  net.lastS = null;
  net.rl = '';
  net.noHost = 0;
  net.snap = null;
  net.endT = 0;
  if (save.dev) {
    sim.god = dev.god;
    sim.heroGod = dev.hgod;
    devSetup();
    botSync();
  }
  clearViews();
  effetsRaz(); // effets : plus rien d'une partie à l'autre
  FIN.fermer(); // Squelette : l'écran de fin commun (une partie qui recommence le ferme)
  finStop();
  statReset();
  PONT.recommence();
  running = true;
  wavePhase = '';
  placing = false;
  inp.sneak = false;
  $('bSneak').classList.remove('on');
  setTheme(sim.camp ? sim.camp.el : '');
  ath.viser(false);
  fireQ = false;
  athArmes();
  athSous();
  $('bAb').firstChild.textContent = el === 'terre' && sim.m.voB ? 'Charge' : KIT[el].skill; // l'Avant-garde charge au lieu de dresser le Rempart
  $('bUlt').firstChild.textContent = KIT[el].ult;
  $('bFire').style.setProperty('--hero', elc(elOf(sim.hero)));
  armBegin(elOf(sim.hero)); // le choix des 3 armes et de leurs éléments (pas au tutoriel), puis l'élément de l'arme en main
  {
    const ent =
      (sim.camp ? campN(sim.camp) + ' · ' : '') +
      EL[el].hero +
      (EL[el].role ? ' · ' + EL[el].role : '') +
      (elOf(sim.hero) !== el ? ' · ' + EL[elOf(sim.hero)].n : '') +
      (voieNom(el) ? ' · ' + voieNom(el) : '') +
      ' entre en jeu' +
      (bst ? ' · bourse de départ +' + bst + ' pièces' : '') +
      (prp.length ? ' · ' + prp.join(' · ') : '');
    // l'écran du choix des armes est ouvert : le message attend qu'on le ferme (il passait par-dessus les cartes d'armes)
    arsEntree = $('arsV').hidden ? '' : ent;
    if (!arsEntree) {
      toast(ent);
      if (bst || prp.length) toastT = 4.5;
    }
  }
  versLobby({
    ile: 'pret',
    partie: partieN,
    heros: el,
    arme: tWeap,
    mode: sim.mode === 'hard' ? 'hard' : 'normal',
    campagne: sim.camp ? { el: sim.camp.el, l: sim.camp.l } : null,
    tuto: !!tuto,
    or: bst
  });
}
let arsEntree = ''; // le message d'entrée en jeu, gardé pendant que l'écran du choix des armes est ouvert
// ---------- finir une partie : la fin s'ouvre (FIN, commune à tous les mini-jeux), la partie dit au lobby ce qui s'est passé (message « fin »), le lobby paie et répond (message « paie », donné à FIN.gains) ----------
const HORS_LOBBY = window.parent === window; // page seule (tests, hors du lobby) : « Rejouer » à la place de « Retour au lobby », et rien à ramener
let finPaie = null, // la paie arrivée avant l'ouverture de la fin : gardée
  finO = null, // les options de l'écran de fin ouvert (FIN lit ses stats et ses colonnes là : on les met à jour quand les autres joueurs envoient les leurs)
  finT = 0, // le minuteur qui attend les stats des autres
  finMoi = null;
function finStop() {
  clearInterval(finT);
  finT = 0;
  finO = null;
  finMoi = null;
  finPaie = null;
}
// le sous-titre : « L'Île des Cinq · Campagne Feu · niveau 3 » ; « … · Partie libre · Normal » ; « … · Tutoriel »
function finPartie(cp, wasTuto) {
  return cp
    ? 'Campagne ' + EL[cp.el].n + ' · niveau ' + cp.l
    : wasTuto
      ? 'Tutoriel'
      : 'Partie libre · ' + (sim.mode === 'hard' ? 'Difficile' : 'Normal');
}
function finGaite() {
  return save.snd !== false;
}
// les stats et la comparaison à jour, depuis ce que les autres joueurs ont déjà envoyé
function finMaj(humains, redessine) {
  if (!finO || !sim) return;
  const f = statFin(finMoi, humains),
    J = humains > 1 ? statJoueurs(f) : null,
    sig = JSON.stringify([f.communes, f.jeu, J]);
  if (finO.sig === sig) return;
  finO.sig = sig;
  finO.stats = { communes: f.communes, jeu: f.jeu };
  finO.joueurs = J;
  if (redessine && FIN.ouvert()) {
    // FIN relit ses options quand on change d'onglet : si l'on regarde les stats, on passe par les gains et on revient
    if (document.querySelector('.fin-voile [data-fin-onglet=stats].on')) {
      FIN.onglet('gains');
      FIN.onglet('stats');
    }
  }
}
function finish() {
  const humains = Math.max(1, net.n | 0),
    avec = statPairs()
      .filter(
        p =>
          p.nom && net.room && net.room.peers().some(q => q.peer === p.peer && q.presence && q.presence.st === 'play')
      )
      .map(p => p.nom);
  running = false;
  placing = false;
  const wasTuto = !!tuto;
  tuto = null;
  tutoHTML();
  const cp = sim.camp,
    win = sim.over === 'win',
    cleared = Math.max(0, win ? sim.wave : sim.wave - 1),
    J = jouFin(win, cleared), // Squelette : ce que ce joueur a joué (arrivé en cours de partie : ses vagues seulement)
    hard = sim.mode === 'hard',
    duree = Math.round((performance.now() - partieT0) / 1000);
  if (net.room && net.host) {
    net.endT = 1.5;
    net.room.presence({ s: snap(sim) }).catch(() => {});
  }
  finMoi = { duree, passees: J.passees };
  const f = statFin(finMoi, humains),
    rec = LOBBY.records && typeof LOBBY.records === 'object' ? +LOBBY.records[hard ? 'hard' : 'normal'] : NaN;
  statEnvoi(f.st, f.par);
  finO = {
    issue: win ? 'victoire' : 'defaite',
    jeu: "L'Île des Cinq",
    partie: finPartie(cp, wasTuto),
    avec,
    record: Number.isFinite(rec) && J.passees > rec, // le lobby donne ses meilleurs scores (opts.records) : record = plus de vagues tenues qu'avant dans ce mode
    tard: J.joue
      ? {
          debut: Math.max(1, J.joue.debut - 1), // « Tu as rejoint à la vague N » : la vague en cours à son arrivée (la suivante est la première jouée)
          joues: J.joue.n,
          total: J.joue.total,
          unite: 'vague'
        }
      : null,
    stats: { communes: f.communes, jeu: f.jeu, effets: EFX.stats() },
    joueurs: humains > 1 ? statJoueurs(f) : null,
    boutons: HORS_LOBBY
      ? [{ id: 'rejouer', texte: 'Rejouer', principal: true, fait: () => begin(save.last || tHero) }]
      : [{ id: 'lobby', texte: 'Retour sur l’île', principal: true, fait: () => versLobby({ ile: 'retour' }) }], // lexique: ok
    attendre: !HORS_LOBBY,
    son: finGaite
  };
  finO.sig = JSON.stringify([f.communes, f.jeu, finO.joueurs]);
  FIN.ouvrir($('stage'), finO);
  if (HORS_LOBBY) FIN.gains([{ t: "Partie d'essai : rien à ramener sur l’île." }]);
  if (finPaie) {
    FIN.gains(finPaie);
    finPaie = null;
  }
  // les autres joueurs envoient leurs stats un peu après : on regarde 10 s, la fin se met à jour quand elles arrivent
  if (humains > 1 || !net.host) {
    let n = 0;
    clearInterval(finT);
    finT = setInterval(() => {
      finMaj(humains, true);
      if (++n > 40) {
        clearInterval(finT);
        finT = 0;
      }
    }, 250);
  }
  if (PONT.uneFois('fin'))
    versLobby({
      ile: 'fin',
      partie: partieN,
      victoire: win,
      raison: win ? 'victoire' : 'coeur',
      mode: hard ? 'hard' : 'normal',
      campagne: cp ? { el: cp.el, l: cp.l } : null,
      vague: sim.wave,
      vagues: sim.maxW,
      passees: J.passees,
      unites: J.unites,
      tues: sim.kills,
      boss: J.boss,
      objectifs: runObj,
      butin,
      coeur: sim.core,
      duree,
      invite: !!sim.client,
      joueurs: net.n,
      hote: !!net.host,
      dev: save.dev === true,
      tuto: wasTuto,
      heros: sim.hero.el,
      arme: tWeap,
      joue: J.joue || undefined // arrivé en cours de partie : { debut, n, total } (absent = toute la partie)
    });
}
// ce que le lobby vient de donner pour cette partie : des lignes { t, fort } et, depuis le Squelette, { cle, lab, val, unite, note } (du texte, jamais du HTML : FIN l'échappe)
function paieLignes(m) {
  const out = [];
  for (const l of Array.isArray(m.lignes) ? m.lignes.slice(0, 12) : []) {
    if (l === null || l === undefined) continue;
    if (typeof l !== 'object') {
      out.push({ t: String(l).slice(0, 90) });
      continue;
    }
    const o = { t: String(l.t !== undefined ? l.t : '').slice(0, 90), fort: l.fort === true };
    if (typeof l.cle === 'string') o.cle = l.cle.slice(0, 20);
    if (l.lab !== undefined) o.lab = String(l.lab).slice(0, 60);
    if (l.val !== undefined)
      o.val = typeof l.val === 'number' && Number.isFinite(l.val) ? l.val : String(l.val).slice(0, 60);
    if (l.unite !== undefined) o.unite = String(l.unite).slice(0, 20);
    if (l.note !== undefined) o.note = String(l.note).slice(0, 90);
    out.push(o);
  }
  return out;
}
function paieShow(m) {
  const L = paieLignes(m);
  if (FIN.ouvert()) FIN.gains(L);
  else finPaie = L; // la fin n'est pas encore ouverte : on garde la paie
}
addEventListener('message', e => {
  const m = e.data;
  if (e.source === parent && m && typeof m === 'object' && m.ile === 'paie') paieShow(m);
});
