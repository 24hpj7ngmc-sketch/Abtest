// lobby.js — Dernier Toit lancé depuis le lobby, dans un cadre (iframe). Le contrat complet est dans LOBBY.md.
// Le lobby colle la page de Dernier Toit dans une iframe (srcdoc) et pose, avant tout script, window.DT_LOBBY = { heros, arme, jour,
// bonus, encoche, … }. Dans ce cas : pas de menu de départ (le lobby en tient lieu), la partie démarre tout de suite en « Ils s'échappent »,
// « pret » part à chaque nouvelle partie, « fin » à chaque partie finie, et « Retour au lobby » est un bouton de l'écran de fin commun (menu.js, fin.js).
// Sans window.DT_LOBBY (la page seule, toit.html), rien ne change. Ce que le jeu lit des options est annoncé par DernierToit.accepte
// (pont-lobby.js) : la tenir à jour.
// Fournit : LOBBY (les options reçues, ou null), lobbyPret (appelé par boucle.js au lancement), lobbyPartie (newGame), lobbyFin (showEnd),
// jourJoue / joueDe / statsFin (Squelette : jours joués, stats de fin).
// Utilise des règles : HEROS, WEAP, bonusLobby (regles/arbre.js) ; de l'interface : save, newGame, jourReprise, store.

const LOBBY = (() => {
  const o = window.DT_LOBBY;
  return o && typeof o === 'object' ? o : null;
})();
// V6.4 : le saut auto (opts.sautAuto, le réglage « Saut auto » du lobby) : oui par défaut (absent) ; seul « faux » le coupe.
// V7.0 : il se change dans l'onglet Paramètres de la carte (carte.js) : renvoyé au lobby (dt: 'reglages'), ou gardé dans save.aj sur la page seule
let sautAutoOn = LOBBY ? LOBBY.sautAuto !== false : save.aj !== false;
// (île vivante) le réglage « Musique » (opts.musique du lobby, absent = oui) : c'est le lobby qui joue la musique ; la ligne n'existe que dans le lobby
let musiqueOn = !LOBBY || LOBBY.musique !== false;
// V5.7 : les armes que le joueur possède (opts.armes, la règle des places du lobby V14.1) : les seules de la barre des armes en partie ; absent, vide ou sans clé connue : les six, comme avant
// V7.5 (portail) : opts.arsenal = [{ arme, element }] (1 à 3, la 1re en main) : avec une liste valide, la barre n'a que ces armes, dans cet ordre (+ la Masse)
let arsenalLobby = null;
function lireArsenal(a, possedees) {
  if (!Array.isArray(a)) return null;
  const r = [];
  for (const e of a) {
    if (r.length >= 3) break;
    if (!e || typeof e !== 'object' || !WKEYS.includes(e.arme) || r.some(x => x.arme === e.arme)) continue;
    if (!ELOK.includes(e.element) || (possedees && !possedees.includes(e.arme))) continue;
    r.push({ arme: e.arme, element: e.element });
  }
  return r.length ? r : null;
}
function armesLobby() {
  if (arsenalLobby) return arsenalLobby.map(x => x.arme);
  const a = LOBBY && Array.isArray(LOBBY.armes) ? WKEYS.filter(k => LOBBY.armes.includes(k)) : [];
  return a.length ? a : WKEYS.slice();
}
// un message au lobby : { dt: 'pret' | 'fin' | 'retour', … } (rien hors lobby)
function versLobby(m) {
  if (!LOBBY || window.parent === window) return;
  PONT.dire(() => window.parent.postMessage(m, '*')); // Squelette : appel protégé commun (jamais d'erreur qui remonte)
}
// les bords de l'écran à éviter (encoche, coins arrondis), en pixels : le lobby les mesure chez lui et les passe,
// car une iframe ne reçoit pas toujours env(safe-area-inset-*) ; ils remplacent alors ceux du navigateur (voir style.css, --sa…)
function lobbyEncoche(e) {
  if (!e || typeof e !== 'object') return;
  const st = document.documentElement.style;
  // --sa… : la page ; --enc-… : le modèle commun ATH (V6.2)
  for (const [cle, nom, enc] of [
    ['haut', '--saT', '--enc-haut'],
    ['bas', '--saB', '--enc-bas'],
    ['gauche', '--saL', '--enc-gauche'],
    ['droite', '--saR', '--enc-droite']
  ])
    if (typeof e[cle] === 'number' && isFinite(e[cle])) {
      const v = Math.max(0, Math.min(200, e[cle])) + 'px';
      st.setProperty(nom, v);
      st.setProperty(enc, v);
    }
}
// au lancement (boucle.js) : vrai si la partie a été lancée pour le lobby (le menu de départ ne s'ouvre pas)
function lobbyPret() {
  if (!LOBBY) return false;
  save.mode = 'out';
  if (HEROS[LOBBY.heros]) save.hero = LOBBY.heros;
  // V4.8 : l'élément de l'arme emportée (sinon celui du héros : newRun)
  elementArmeLobby = ELOK.includes(LOBBY.elementArme) ? LOBBY.elementArme : null;
  // V5.2 : l'élément choisi du héros (sinon sa clé)
  elHerosLobby = ELOK.includes(LOBBY.elHeros) ? LOBBY.elHeros : null;
  // V16.2 (Neutre) : l'élément de chaque arme possédée (opts.elementsArmes) ; absent ou sans objet : comme avant
  elementsArmesLobby =
    LOBBY.elementsArmes && typeof LOBBY.elementsArmes === 'object' && !Array.isArray(LOBBY.elementsArmes) ? LOBBY.elementsArmes : null;
  // V16.4 : l'arsenal du portail (opts.arsenal) : l'élément de chaque arme prend le pas sur elementsArmes ; l'arme de départ est la 1re
  arsenalLobby = lireArsenal(LOBBY.arsenal, Array.isArray(LOBBY.armes) && LOBBY.armes.length ? LOBBY.armes : null);
  if (arsenalLobby) {
    elementsArmesLobby = Object.assign({}, elementsArmesLobby);
    for (const x of arsenalLobby) elementsArmesLobby[x.arme] = x.element;
  }
  if (WEAP[LOBBY.arme] || arsenalLobby) save.weap = armesLobby().includes(LOBBY.arme) ? LOBBY.arme : armesLobby()[0];
  // V4.9 : la voie du héros (opts.voie = { id: 'a' | 'b', nom } ou null)
  voieLobby = LOBBY.voie && (LOBBY.voie.id === 'a' || LOBBY.voie.id === 'b') ? LOBBY.voie.id : null;
  bonusLobby = LOBBY.bonus && typeof LOBBY.bonus === 'object' ? LOBBY.bonus : null;
  rangLobby = Math.max(1, Math.min(4, Math.round(+LOBBY.rang) || 1));
  lobbyEncoche(LOBBY.encoche);
  // V6.3 : le mode dev reste caché tant que le lobby ne l'a pas débloqué (devOk) : sans lui, jamais de mode dev dans le cadre.
  // V7.0 : plus de ligne « Mode dev » dans la carte : débloqué = allumé (le bouton DEV sous la mini-carte ouvre les outils)
  save.dev = LOBBY.devOk === true && LOBBY.dev !== false; // opts.dev (lobby V16.1) : faux si le joueur l'a éteint au lobby (établi, « Quitter le mode dev »)
  // V7.0 : les réglages généraux du lobby (onglet Paramètres, les mêmes partout) : le son et la vitesse de la caméra
  if (typeof LOBBY.son === 'boolean') {
    save.snd = LOBBY.son;
    SND.set(save.snd);
  }
  if (LOBBY.camera !== undefined) save.sens = CARTEMENU.camera(LOBBY.camera);
  // V5.9 : le jour de départ est celui où la dernière partie de ce rang s'est arrêtée (jourReprise, menu.js) ; opts.jour n'est plus lu
  newGame(jourReprise());
  return true;
}
// chaque nouvelle partie (la première, « Rejouer », « Continuer sans fin ») : la bourse du marchand à la première seulement, puis « pret »
let lobbyN = 0;
function lobbyPartie() {
  if (!LOBBY) return;
  PONT.recommence(); // Squelette : « fin » repart une fois pour la nouvelle partie
  lobbyN++;
  let argent = 0;
  if (lobbyN === 1 && bonusLobby) {
    argent = Math.round(bonusNb(bonusLobby.argent, 0, 0, 1e6));
    if (argent) {
      save.cash = (save.cash || 0) + argent;
      store();
      toast('Bourse du marchand : +' + fmt(argent) + ' pièces', 2600);
    }
  }
  if (S.rangK > 1)
    setTimeout(
      () => toast('Niveau ' + rangLobby + ' : zombies ×' + String(S.rangK).replace('.', ',') + ' de vie', 2600),
      argent ? 2800 : 600
    );
  versLobby({
    dt: 'pret',
    heros: save.hero,
    arme: save.weap,
    elementArme: S.elArme || null,
    elHeros: S.elHeros || null,
    voie: S.voie || null,
    jour: S.day,
    partie: lobbyN,
    rang: rangLobby,
    argent,
    sansFin: !!S.endless
  });
}
// Squelette : les jours que CE joueur a joués en entier (un jour compte s'il était là à son début) : S.joues, rempli par jourJoue
// (l'événement « dawn », evenements.js ; chez l'invité, le jour déjà en cours à son arrivée est écarté : multi.js, S.jourPasJoue). joueDe() : { debut, n, total } si quelqu'un est arrivé en cours
// de route (n < total), sinon null (solo, hôte depuis le début : rien de plus dans « fin », comme avant)
function jourJoue(d) {
  if (!S || !(d >= 1) || d === S.jourPasJoue) return;
  if (!S.joues) S.joues = [];
  if (!S.joues.includes(d)) S.joues.push(d);
}
function joueDe() {
  if (!LOBBY || !LOBBY.multi || !S || !S.joues) return null;
  const dep = (MULTI.actif && MULTI.dpG) || S.depart || 1,
    total = Math.max(1, S.day - dep + 1),
    mes = S.joues.filter(d => d >= dep && d <= S.day);
  if (mes.length >= total) return null;
  // aucun jour joué en entier : n = 0 (« rien payé », pas « toute la partie »)
  return mes.length ? PONT.joue(Math.min(...mes), Math.max(...mes), total) : { debut: S.day, n: 0, total };
}
// Squelette : les stats du joueur à l'écran de fin, dans l'ordre publié au multi (p.E) : [tués, morts, durée (s), jour, fuyards, argent dépensé]
function statsFin() {
  return [S.runKills | 0, S.chutes | 0, Math.round(S.jeuT || 0), S.day | 0, S.escaped | 0, Math.round(S.depense || 0)];
}
// la fin d'une partie, envoyée une seule fois par partie (showEnd peut être rappelé en revenant de l'arbre)
function lobbyFin(won) {
  if (!LOBBY || !S || S.lobbyEnvoye || !PONT.uneFois('fin')) return;
  S.lobbyEnvoye = true;
  const joue = joueDe();
  versLobby({
    dt: 'fin',
    victoire: !!won,
    jour: S.day,
    // Squelette : arrivé en cours de route, mon premier jour est le premier que j'ai joué en entier (joue : voir plus bas)
    depart: joue ? joue.debut : S.depart || 1,
    tues: S.runKills,
    fuyards: S.escaped,
    argent: S.runCash,
    boss: S.boss,
    duree: Math.round(S.jeuT),
    chutes: S.chutes,
    rang: rangLobby,
    dev: !!S.devUse,
    // V4.3 : la partie à plusieurs : joueurs sur le toit à la fin (1 en solo), et si ce téléphone était l'hôte
    joueurs: MULTI.actif ? 1 + MULTI.pairs.size : 1,
    hote: !(MULTI.actif && !MULTI.hote),
    sansFin: !!S.endless,
    raison: won ? 'secouru' : S.abandon ? 'abandon' : S.why === 'joueur' ? 'envahi' : S.mode === 'out' ? 'ville' : 'submerge',
    heros: S.hero,
    arme: S.weap,
    elementArme: S.elArme || null,
    voie: S.voie || null,
    // Squelette (facultatif ; absent = toute la partie) : joue = { debut, n, total } : mes jours joués, du point de vue de l'hôte ; le lobby borne la paie à n jours
    joue: joue || undefined
  });
}
// le lobby peut changer l'encoche en cours de route (téléphone tourné) : { dt: 'encoche', haut, bas, gauche, droite }
window.addEventListener('message', e => {
  const m = e.data;
  if (LOBBY && m && m.dt === 'encoche' && e.source === window.parent) lobbyEncoche(m);
  // V6.5 : le lobby dit l'état du mode dev (débloqué ou caché par les 5 touches sur le numéro de version, d'ici ou de sa carte)
  // Squelette : la paie de la partie (lignes de gains, contrat §2) : l'écran de fin commun les affiche (menu.js : finGains)
  if (LOBBY && m && m.dt === 'paie' && e.source === window.parent) finGains(m.lignes);
  if (LOBBY && m && m.dt === 'dev' && e.source === window.parent) {
    LOBBY.devOk = m.v === true;
    save.dev = m.v === true;
    if (!save.dev) FAUX.on = false;
    store();
    if (!$('mapV').hidden) mapDraw();
  }
});
