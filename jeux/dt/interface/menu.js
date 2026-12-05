// menu.js — lancer une partie (newGame), le menu de départ (showStart : mode, héros, campagne, armes, jours) et l'écran de fin (showEnd).
// Utilise des règles : newRun, HEROS / HKEYS (héros), WEAP / WKEYS (armes), dayCount, J1, turOff, ROADS, INV_DAY ;
// de l'affichage : gfxGuns (couleur des manches et des gants) ; des sons : SND ; de gfx/photos.js : WPHOTO (photos des armes).
// Les tests appellent showStart, newGame (aussi par __dt.newGame) et lisent running.

// ---------------------------------------------------------------- démarrage d'une partie
// mode « Ils s'échappent » choisi ; meilleur jour du mode choisi
const OUT = () => save.mode === 'out',
  bestOf = () => (OUT() ? save.bestF || 0 : save.best || 0);
// V5.9 (sa demande du 30/11 : « si on meurt au jour 4, on relance au jour 4, jusqu'à ce qu'on ait pu assez s'améliorer pour finir le jour ») :
// une partie reprend au jour où la précédente s'est arrêtée (noté à chaque nouveau jour, evenements.js) ; le jour 10 tenu finit le niveau
// et remet au jour 1. Un jour par mode et par rang du lobby (save.reprise : { out1: 4 }). Remplace la case « Raccourci ».
const repriseCle = () => (save.mode || 'in') + (rangLobby || 1);
function jourReprise() {
  const j = save.reprise && +save.reprise[repriseCle()];
  return Number.isFinite(j) && j >= 1 && j <= 10 ? Math.round(j) : 1;
}
// noter le jour de la partie en cours (pas chez l'invité du multi : la partie est celle de l'hôte ; pas en partie sans fin)
function noteReprise() {
  if (!S || S.invite || S.endless) return;
  save.reprise = save.reprise || {};
  save.reprise[repriseCle()] = S.day;
  store();
}
// le niveau fini (jour 10 tenu) : la prochaine partie de ce mode et de ce rang repart du jour 1
function finReprise() {
  if (!S || S.invite || S.endless || !save.reprise) return;
  delete save.reprise[repriseCle()];
  store();
}
// mélange de deux couleurs 0xRRVVBB (t = 0 : a, t = 1 : b)
const mixC = (a, b, t) => {
  const rvb = x => [(x >> 16) & 255, (x >> 8) & 255, x & 255],
    rvbA = rvb(a),
    rvbB = rvb(b);
  return rvbA.map((v, i) => Math.round(v + (rvbB[i] - v) * t)).reduce((r, v) => r * 256 + v, 0);
};
// manches de veste teintées à la couleur du héros, gants tactiques sombres (armes, marteau, masse) ; gris neutres sans héros
// V5.0 : les armes à feu prennent la couleur de l'élément de l'arme (S.elArme : opts.elementArme du lobby, sinon le choix du menu), sinon celui du héros
let gearK = '';
function heroGear() {
  // « Ils arrivent » : pas de héros, pas d'élément : l'arme reste neutre (sans teinte)
  const hero = S && S.mode === 'out' ? S.hero : null,
    // V5.2 : les manches suivent l'élément choisi du héros (elH), pas sa clé
    eh = hero ? elH(S) : null,
    el = hero ? (ELOK.includes(S.elArme) ? S.elArme : HEROS[hero] ? eh : null) : null,
    cle = (hero || '') + '|' + (eh || '') + '|' + (el || '');
  if (cle === gearK) return;
  gearK = cle;
  if (!hero) {
    gfxGuns(null);
    return;
  }
  const couleur = parseInt(elCouleur(eh).slice(1), 16),
    manche = mixC(couleur, 0x30353b, 0.5);
  gfxGuns({ sleeve: manche, sleeveD: mixC(manche, 0, 0.35), glove: 0x3a3732, gloveD: 0x24221f }, el);
}
// nouvelle partie au jour `day` (endless : la partie sans fin après la victoire)
function newGame(day, endless) {
  save.endlessRun = !!endless;
  S = newRun(save, day || 1);
  S.endless = !!endless;
  S.bestAvant = save.bestF || 0; // Squelette : le record de jours d'avant cette partie (écran de fin : « Nouveau record »)
  finPaie = null; // (la paie de la partie d'avant ne vaut plus)
  MULTI.dpG = undefined;
  MULTI.oeVu = undefined; // effets : un nouveau rattrapage au premier instantané de l'hôte (multi.js, fxInvite)
  MULTI.og.clear();
  MULTI.oeLog.length = 0; // Squelette : le premier jour de la partie du groupe (connu par l'hôte, voir multi.js)
  godMode = !!(save.dev && devO.god);
  S.god = godMode;
  S.cap = capNow;
  lastHp = S.p.hp;
  tool = bras = 'fusil';
  E.raz(); // effets : plus rien d'une partie à l'autre
  ath.enMain(null);
  ath.viser(false);
  aimSlot = aimDoor = -1;
  ads = false;
  fireQ = 0;
  hideAll();
  running = true;
  subBuild();
  heroGear();
  save.runs++;
  if (OUT()) save.runsOut = (save.runsOut || 0) + 1;
  tutoI = 0;
  // V4.2 : le jour de départ de cette partie, et le mode dev déjà servi (outils donnés avant : arbre au max, argent)
  S.depart = S.day;
  S.devUse = !!(save.dev || save.devDon);
  store();
  prepUI();
  bigMsg('JOUR ' + S.day, dayLine(S.day), '');
  fxRattrape(); // effets : « Repartir plus fort · jour N » rattrape les choix des jours sautés, avant « Lancer le jour »
  // V5.9 : l'argent de l'ancienne case « Raccourci », rendu une fois (sauvegarde.js)
  if (save.raccourciRendu) {
    const rendu = save.raccourciRendu;
    delete save.raccourciRendu;
    store();
    setTimeout(
      () => toast('Raccourci retiré : ' + fmt(rendu) + ' pièces rendues. Tu reprends désormais au jour où tu as perdu.', 4200),
      3000
    );
  }
  SND.play('click');
  lobbyPartie();
}
// « 240 zombies · nouvelle route : Est » (le panneau du jour, le grand message)
function dayLine(d) {
  const nombre = S && S.day === d && turOff(S) ? J1.n : dayCount(d),
    routes = ROADS.filter(r => r.day === d && d > 1);
  return (
    fmt(nombre) +
    ' zombies' +
    (OUT() && d >= INV_DAY ? ' · certains envahissent les étages' : '') +
    (routes.length ? (OUT() ? ' · nouvelle sortie : ' : ' · nouvelle route : ') + routes.map(r => r.n).join(', ') : '')
  );
}
// ferme les écrans par-dessus le jeu (menu, fin, arbre, carte)
function hideAll() {
  for (const id of ['start', 'tree', 'mapV', 'guideV']) $(id).hidden = true;
  FIN.fermer();
}
// un écran couvre le jeu : la boucle ne fait plus avancer la partie
function ov() {
  return !$('tree').hidden || !$('mapV').hidden || !$('start').hidden || FIN.ouvert() || !$('guideV').hidden;
}

// ---------------------------------------------------------------- l'écran d'accueil et de fin
// la campagne (affichage seulement) : save.camp[type] = plus haut niveau fini, save.stage = niveau choisi ('eau1') ;
// tous les niveaux jouent la même ville pour l'instant. CAMPL = nombre de niveaux ouverts par type.
const CAMPO = ['eau', 'feu', 'elec', 'terre', 'bois'],
  CAMPL = 1;
const campOpen = (e, l) => l >= 1 && l <= CAMPL;
// le niveau de campagne choisi ({ el: 'eau', l: 1 } par défaut)
function campOf() {
  const etape = typeof save.stage === 'string' ? save.stage : '',
    type = etape.slice(0, -1),
    niveau = +etape.slice(-1);
  return CAMPO.includes(type) && campOpen(type, niveau) ? { el: type, l: niveau } : { el: 'eau', l: 1 };
}
// le menu de départ, redessiné à chaque choix (toucher un héros, une arme, un niveau les choisit sans lancer ; « Commencer » lance)
function showStart() {
  // V4.1 : lancé depuis le lobby, le menu de départ, c'est le lobby (« Retour au lobby », voir lobby.js)
  if (LOBBY) {
    versLobby({ dt: 'retour' });
    return;
  }
  running = false;
  hideAll();
  $('start').hidden = false;
  $('sMode').innerHTML =
    '<small style="color:var(--mute)">Mode :</small>' +
    [
      ['in', 'Ils arrivent'],
      ['out', "Ils s'échappent"]
    ]
      .map(mode => `<button class="ghost${(save.mode || 'in') === mode[0] ? ' sel' : ''}" data-m="${mode[0]}">${mode[1]}</button>`)
      .join('');
  $('sMode')
    .querySelectorAll('button')
    .forEach(
      b =>
        (b.onclick = () => {
          save.mode = b.dataset.m;
          store();
          S = newRun(save, 1);
          showStart();
        })
    );
  $('sP1').innerHTML = OUT()
    ? "La horde <b>sort de l'immeuble</b> et fuit par les deux bouts de la <b>grande avenue</b>. Depuis le toit, <b>abats-les avant qu'ils ne s'échappent</b> : chaque fuyard abîme la ville. Mais <b>certains t'attaquent</b>, et un fuyard qui te croise te charge. Tiens <b>10 jours</b>."
    : "Tu es seul sur le toit d'un immeuble, au milieu de la ville, et des milliers de zombies arrivent par les rues. <b>Ils grimpent.</b> Pose tes tourelles au Marteau, prends ton fusil, et tiens <b>10 jours</b> : l'hélicoptère viendra te chercher.";
  // armes avec leur photo (mode fuite) ; toucher une carte la choisit, sans lancer la partie
  const out = OUT();
  $('sArms').hidden = $('sArmT').hidden = !out;
  if (out) {
    const armeChoisie = WEAP[save.weap] ? save.weap : 'fusil',
      virgule = v => String(Math.round(v * 10) / 10).replace('.', ',');
    $('sArms').innerHTML = WKEYS.map(k => {
      const arme = WEAP[k];
      return `<button class="wpk${k === armeChoisie ? ' cur' : ''}" data-w="${k}" style="--c:${WCOL[k]}"><img alt="" src="${WPHOTO[k] || ''}"><b>${arme.short}</b><small>${arme.pellets ? arme.pellets + ' × ' + Math.round(10 * arme.dmg) : Math.round(10 * arme.dmg)} dégâts · ${virgule(4.5 * arme.rate)}/s · ${arme.range} m${arme.flame ? ' · brûle' : ''}</small></button>`;
    }).join('');
    $('sArms')
      .querySelectorAll('button')
      .forEach(
        b =>
          (b.onclick = () => {
            save.weap = b.dataset.w;
            store();
            SND.play('click');
            showStart();
          })
      );
  }
  // V4.8 : l'élément de l'arme (ses balles) : celui du héros par défaut (prédilection : +10 % de dégâts), ou un autre au choix
  $('sElA').hidden = !out;
  if (out) {
    // V5.2 : l'élément choisi du héros (sa clé hors lobby)
    const hk = ELOK.includes(elHerosLobby) ? elHerosLobby : HEROS[save.hero] ? save.hero : 'feu',
      choix = ELKEYS.includes(save.elArme) ? save.elArme : '';
    $('sElA').innerHTML =
      '<small style="color:var(--mute)">Balles :</small>' +
      ['']
        .concat(ELKEYS)
        .map(
          e =>
            `<button class="ghost${e === choix ? ' sel' : ''}" data-e="${e}"${e ? ` style="--c:${HEROS[e].c}"` : ''}>${e ? ELNOM[e] + (e === hk ? ' +10 %' : '') : 'Celles du héros'}</button>`
        )
        .join('') +
      `<small id="sElD">Balles ${ELDE[choix || hk]} : elles ${ELFX[choix || hk]}.${!choix || choix === hk ? ' Élément de ton héros : +10 % de dégâts.' : ''}</small>`;
    $('sElA')
      .querySelectorAll('button')
      .forEach(
        b =>
          (b.onclick = () => {
            save.elArme = b.dataset.e || null;
            store();
            SND.play('click');
            showStart();
          })
      );
  }
  // campagne (affichage) : 5 types × 4 niveaux ; seuls les niveaux 1 se jouent (la ville actuelle), les autres n'ont pas encore de carte
  $('sCampH').hidden = $('sCamp').hidden = !out;
  if (out) {
    const choisi = campOf();
    $('sCamp').innerHTML = CAMPO.map(
      type =>
        `<div class="cst" style="--c:${HEROS[type].c}"><b>${HEROS[type].el}</b>${[1, 2, 3, 4]
          .map(niveau => {
            const fini = (save.camp[type] || 0) >= niveau,
              ouvert = campOpen(type, niveau);
            return `<button class="tchip${ouvert ? '' : ' lock'}${fini ? ' done' : ''}${choisi.el === type && choisi.l === niveau ? ' sel' : ''}" data-s="${type + niveau}" data-l="${niveau}">${niveau}${fini ? ' ✓' : ''}</button>`;
          })
          .join('')}</div>`
    ).join('');
    $('sCampD').textContent =
      HEROS[choisi.el].el +
      ' · niveau ' +
      choisi.l +
      ' : la ville, 10 jours. Cinq types, quatre niveaux : les niveaux 2 à 4 arrivent bientôt.';
    $('sCamp')
      .querySelectorAll('.tchip')
      .forEach(
        b =>
          (b.onclick = () => {
            const type = b.dataset.s.slice(0, -1),
              niveau = +b.dataset.l;
            if (!campOpen(type, niveau)) {
              SND.play('no');
              toast(HEROS[type].el + ' · niveau ' + niveau + ' : bientôt');
              return;
            }
            save.stage = b.dataset.s;
            store();
            SND.play('click');
            showStart();
          })
      );
  }
  // héros (mode fuite), comme au portail de L'Île des Cinq ; « Ils arrivent » : une note à la place
  const herosChoisi = HEROS[save.hero] ? save.hero : 'feu';
  $('sHeroT').textContent = out ? 'Choisis ton héros' : "Ils arrivent : le mode d'origine, sans héros";
  $('sGrid').innerHTML = out
    ? HKEYS.map(e => {
        const hero = HEROS[e];
        return `<button class="pick${e === herosChoisi ? ' cur' : ''}" style="--c:${hero.c}" data-h="${e}"><b>${hero.n}</b><em>${hero.role} · ${hero.el}</em><small class="kit">${hero.sk} · ${hero.ul}</small><small>${hero.pas}</small></button>`;
      }).join('')
    : '<div class="note" style="grid-column:1/-1">Dans ce mode, tu joues le survivant d\'origine : Missile en compétence, Onde de choc en ultime. Les héros, les armes et la masse sont dans « Ils s\'échappent ».</div>';
  $('sGrid')
    .querySelectorAll('.pick')
    .forEach(
      b =>
        (b.onclick = () => {
          save.hero = b.dataset.h;
          store();
          SND.play('click');
          showStart();
        })
    );
  // Son et Mode dev, chiffres, jours de départ
  $('sSnd').textContent = 'Son : ' + (save.snd !== false ? 'oui' : 'non');
  $('sSnd').onclick = () => {
    save.snd = save.snd === false;
    SND.set(save.snd);
    store();
    showStart();
  };
  $('sDev').textContent = 'Mode dev : ' + (save.dev ? 'oui' : 'non');
  $('sDev').onclick = () => {
    save.dev = !save.dev;
    store();
    showStart();
  };
  $('sKpi').innerHTML =
    `<span><small>Pièces</small><b style="color:var(--gold)">${fmt(save.cash)}</b></span><span><small>Meilleur jour</small><b>${bestOf()} / 10</b></span><span><small>Parties</small><b>${save.runs}</b></span><span><small>Sauvetages</small><b>${save.won || 0}</b></span>`;
  const reprise = jourReprise();
  $('sDays').innerHTML = reprise > 1 ? '<small style="color:var(--mute)">Tu reprends au jour ' + reprise + '</small>' : '';
}
$('sGo').onclick = () => newGame(jourReprise());
$('sTree').onclick = () => openTree('start');
// l'écran de fin (won : secouru au jour 10 ; sinon submergé, échappés ou envahi)
// V4.8 : « Zéphyr, Tireur · balles de Vent » (écran de fin, hors lobby ; mode fuite seulement)
function heroLigne() {
  if (!S || !S.hero || !HEROS[S.hero]) return '';
  // V5.2 : « (+10 %) » quand l'arme est de l'élément choisi du héros
  const el = S.elArme || elH(S);
  return (
    heroRole(S.hero) +
    (S.voie ? ' (' + voieNom(S) + ')' : '') +
    ' · balles ' +
    ELDE[el] +
    (el === elH(S) && el !== 'neutre' ? ' (+10 %)' : '')
  );
}
// Squelette : l'écran de fin est le module commun FIN (fin.js) : VICTOIRE / DÉFAITE, onglets Gains | Stats, boutons. Le texte long d'avant (« tu gardes ton
// argent… ») disparaît : les gains, c'est le lobby (paie, lobby.js) ; les stats comptent tués, morts, jour atteint, fuyards, argent dépensé dans l'immeuble.
// Les noms des stats du jeu : ceux de la ligne de l'écran et de la colonne de chaque joueur (le module compare par nom)
const STAT_JOUR = 'jour atteint',
  STAT_FUYARDS = 'fuyards',
  STAT_DEPENSE = 'pièces dépensées dans l’immeuble';
// les stats d'un joueur pour le tableau : les miennes (S) ou celles reçues d'un autre (E : [tués, morts, durée, jour, fuyards, dépensé]) ; null : « — »
function statsJoueur(E) {
  if (!E) return {};
  return { tues: E[0], morts: E[1], duree: E[2], [STAT_JOUR]: E[3], [STAT_FUYARDS]: E[4], [STAT_DEPENSE]: fmt(E[5]) };
}
// les autres joueurs de la partie à plusieurs, en colonnes (moi d'abord) ; null seul
function joueursFin() {
  if (!MULTI.actif || !MULTI.pairs.size) return null;
  const el = k => (k && (HEROS[k] || k === 'neutre') ? k : '');
  // effets : la ligne « Effets pris » du tableau n'existe que si quelqu'un en a pris (sinon : rien de plus qu'avant)
  const nbFx = p => (p && p.fx ? Object.values(p.fx).reduce((a, n) => a + n, 0) : 0),
    avecEffets = E.pris > 0 || [...MULTI.pairs.values()].some(j => nbFx(j.etat && j.etat.p) > 0);
  const L = [
    {
      pseudo: 'Toi',
      heros: HEROS[S.hero] ? heroRole(S.hero) : '',
      el: elH(S),
      moi: true,
      stats: Object.assign(statsJoueur(statsFin()), avecEffets ? { effets: E.pris } : {})
    }
  ];
  for (const j of MULTI.pairs.values()) {
    const p = j.etat ? j.etat.p : null;
    L.push({
      pseudo: j.nom,
      heros: HEROS[j.heros] ? heroRole(j.heros) : '',
      el: el(p && p.eh) || el(j.heros),
      stats: Object.assign(statsJoueur(p ? p.E : null), avecEffets ? { effets: nbFx(p) } : {})
    });
  }
  return L;
}
// la paie reçue du lobby (dt: 'paie') pour la fin en cours ; gardée si elle arrive avant l'ouverture ; rien hors lobby
let finPaie = null,
  finSecoursT = 0,
  finAttenteT = 0,
  finMajT = 0;
function finGains(lignes) {
  finPaie = Array.isArray(lignes) ? lignes : [];
  clearTimeout(finSecoursT);
  if (FIN.ouvert()) FIN.gains(finPaie);
}
// « tombé au jour 6 », « secouru au jour 10 » (page seule : sans le niveau)
function finPartie(won) {
  const ou = S.abandon ? 'parti au jour ' : won ? 'secouru au jour ' : 'tombé au jour ';
  return (LOBBY ? 'Niveau ' + rangLobby + ' · ' : '') + ou + S.day;
}
// ouvre l'écran de fin (une fois les stats des autres arrivées, ou après 3 s au plus) ; l'ouvrir une seconde fois (retour de l'arbre) remet la paie déjà reçue
function showEnd(won) {
  running = false;
  lobbyFin(won);
  if (S.endless) save.bestEnd = Math.max(save.bestEnd || 0, S.day);
  store();
  const attendus = MULTI.actif ? [...MULTI.pairs.values()].filter(j => !(j.etat && j.etat.p.E)).length : 0;
  clearTimeout(finAttenteT);
  clearInterval(finMajT);
  if (attendus && !S.finVue) {
    // les autres comptent encore leurs stats : on laisse jusqu'à 3 s ; toujours rien : on ouvre quand même (la mise à jour suit : finMaj)
    const t0 = performance.now(),
      s0 = S,
      verif = () => {
        if (S !== s0) return;
        if ([...MULTI.pairs.values()].every(j => j.etat && j.etat.p.E) || performance.now() - t0 > 3000) {
          clearInterval(finAttenteT);
          ouvreFin(won);
        }
      };
    finAttenteT = setInterval(verif, 150);
    return;
  }
  ouvreFin(won);
}
function ouvreFin(won, onglet) {
  clearInterval(finAttenteT);
  if (!S) return;
  S.finVue = true;
  const jour = S.day,
    reprise = multiInvite() ? S.day : jourReprise(), // (l'invité repart avec l'hôte : au jour où le groupe est tombé)
    avec = MULTI.actif ? [...MULTI.pairs.values()].map(j => j.nom) : [],
    tard = joueDe(),
    tenus = won ? 10 : Math.max(0, jour - 1), // jours tenus jusqu'au bout : le record de jours (save.bestF, noté à chaque jour fini)
    boutons = [];
  // « Repartir plus fort · jour 6 » reprend au jour où la partie s'est arrêtée (jourReprise) ; le jour 10 tenu finit le niveau : au lobby, « Retour au lobby » seul
  if (!(won && LOBBY))
    boutons.push({
      id: 'repartir',
      texte: (won ? 'Rejouer' : 'Repartir plus fort') + ' · jour ' + reprise,
      principal: true,
      fait: () => newGame(reprise)
    });
  boutons.push(
    LOBBY ? { id: 'lobby', texte: 'Retour sur l’île', principal: won, fait: showStart } : { id: 'menu', texte: 'Menu', fait: showStart } // lexique: ok
  );
  // propre au jeu : l'arbre de l'immeuble (à plusieurs, celui de l'hôte : on le regarde seulement)
  boutons.push({ id: 'arbre', texte: "Arbre de l'immeuble", fait: () => openTree('end') });
  FIN.ouvrir(document.body, {
    issue: won ? 'victoire' : 'defaite',
    jeu: 'Dernier Toit',
    partie: finPartie(won),
    avec,
    record: !S.endless && S.mode === 'out' && !S.abandon && tenus > 0 && tenus > (S.bestAvant || 0),
    tard: tard ? { debut: tard.debut, joues: tard.n, total: tard.total, unite: 'jour' } : null,
    stats: {
      communes: { tues: S.runKills, duree: S.jeuT, morts: S.chutes },
      // effets : les effets pris et le build (écran de fin commun)
      effets: S.mode === 'out' && E.pris ? E.stats() : undefined,
      jeu: [
        { nom: STAT_JOUR, val: jour },
        { nom: STAT_FUYARDS, val: S.escaped },
        { nom: STAT_DEPENSE, val: fmt(S.depense || 0) }
      ]
    },
    joueurs: joueursFin(),
    boutons,
    attendre: !!LOBBY && finPaie === null,
    son: () => save.snd !== false
  });
  if (onglet === 'stats') FIN.onglet('stats');
  if (finPaie !== null) FIN.gains(finPaie);
  else if (!LOBBY) FIN.gains([{ t: 'Partie d’essai : rien à ramener sur l’île.' }]);
  else {
    // le lobby d'avant ne répond pas par « paie » : au bout de 15 s on arrête d'attendre
    clearTimeout(finSecoursT);
    finSecoursT = setTimeout(() => finPaie === null && FIN.ouvert() && FIN.gains([{ t: 'Tes gains sont comptés sur l’île.' }]), 15000);
  }
  // les stats des autres qui arrivent après l'ouverture : on redessine (même onglet)
  if (MULTI.actif && MULTI.pairs.size) {
    const s0 = S,
      fait = () => [...MULTI.pairs.values()].every(j => j.etat && j.etat.p.E);
    let vu = JSON.stringify(joueursFin());
    if (!fait()) {
      clearInterval(finMajT);
      finMajT = setInterval(() => {
        if (S !== s0 || !FIN.ouvert()) return clearInterval(finMajT);
        const n = JSON.stringify(joueursFin());
        if (n !== vu) {
          vu = n;
          const actif = document.querySelector('#fin-voile [data-fin-onglet].on');
          ouvreFin(won, actif ? actif.dataset.finOnglet : 'gains');
        }
        if (fait()) clearInterval(finMajT);
      }, 500);
    }
  }
}
