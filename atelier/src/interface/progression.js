// [interface/progression.js] La base de la page : $, toast, couleurs, icônes ; la grille d'amélioration et l'arbre de chaque héros ; la sauvegarde (save, persist).
const $ = id => document.getElementById(id);
// le message qui passe en bas de l'écran ; toastT : les secondes qu'il lui reste (décomptées par la boucle du lobby)
let toastT = 0;
// opt : { marque: 'rec' | 'up' | 'new', duree, cle } (l'annonce commune de l'ATH, V17.0 (pastilles))
function toast(t, opt) {
  if (athRef) athRef.toast(t, opt);
  toastT = 2.2;
}
const r1 = v => Math.round(v * 10) / 10;
window.addEventListener('error', e => {
  let d = $('errL');
  if (!d) {
    d = document.createElement('div');
    d.id = 'errL';
    d.style.cssText =
      'position:fixed;left:0;right:0;bottom:0;z-index:99;background:#7a1010;color:#fff;font:12px sans-serif;padding:4px 8px';
    document.body.appendChild(d);
  }
  d.textContent = 'Erreur : ' + e.message + ' (ligne ' + e.lineno + ')';
});
if (!window.THREE) {
  $('start').innerHTML =
    '<div class="card"><h1>L\'Île des Cinq</h1><p>Le moteur 3D n\'a pas pu se charger. Recharge la page avec une connexion active.</p></div>';
  return;
}
const elc = e => EL[e].c,
  dot = e => `<b style="color:${elc(e)}">${EL[e].n}</b>`;
// (la boucle des faiblesses, publiée par le jeu dans BEATS, se dessine dans la page « ? » du portail : cycleHtml, lobby/portail.js)

// ---------- grilles d'amélioration ----------
// hero : gardée d'une partie à l'autre, payée en éclats. (La grille « run » du marchand de partie a suivi L'Île des Cinq dans son atelier.)
const f = (v, d) => v.toFixed(d).replace('.', ',');
const IC = {
  core: '<path d="M12 3l7 9-7 9-7-9z"/>',
  rad: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/>',
  dmg: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  cd: '<path d="M7 5v14M12 5v14M17 5v14"/>',
  range: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',
  multi: '<path d="M4 9h13l-3-3M4 16h13l-3 3"/>',
  rico: '<path d="M3 6l7 8 4-5 7 9"/>',
  dbl: '<circle cx="8" cy="12" r="4"/><circle cx="16" cy="12" r="4"/>',
  wave: '<path d="M5 13a7 7 0 0 1 14 0M2 13a10 10 0 0 1 20 0"/><circle cx="12" cy="14" r="1.5" fill="currentColor"/>',
  spd: '<path d="M5 6l6 6-6 6M13 6l6 6-6 6"/>',
  jump: '<path d="M12 20V6M6 11l6-6 6 6"/>',
  heart: '<path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.4-7 10-7 10z"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  stack: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  pierce: '<path d="M3 12h18M16 7l5 5-5 5M9 6v12"/>'
};
const ico = k => `<svg viewBox="0 0 24 24">${IC[k]}</svg>`;
const N = (id, b, s, o, p, k, n, max, cost, key, inc, v, cap) => ({
  id,
  b,
  s,
  o,
  p,
  k,
  n,
  max,
  cost,
  key,
  inc,
  v,
  cap
});
const TREES = {
  hero: {
    title: 'Grille des héros',
    unit: 'éclats',
    close: 'Retour',
    grow: true,
    br: { t: { a: -90, c: '#ffcf5a', n: 'Tir' }, v: { a: 150, c: '#7ddc8a', n: 'Mobilité' } },
    nodes: [
      N(
        't1',
        't',
        1,
        0,
        null,
        'dmg',
        'Dégâts du tir',
        3,
        60,
        'hDmg',
        0.15,
        L =>
          f(BAL.gun * (1 + 0.15 * L), 1) + ' dégâts · marque la cible : défenses +' + Math.round(BAL.markK * 100) + ' %'
      ),
      N(
        't2',
        't',
        2,
        0,
        't1',
        'cd',
        'Cadence de tir',
        3,
        80,
        'hCd',
        0.08,
        L => f(0.26 * (1 - 0.08 * L), 2) + ' s entre deux tirs'
      ),
      N(
        't3',
        't',
        3,
        0,
        't2',
        'pierce',
        'Tir perforant',
        1,
        300,
        'hPierce',
        1,
        L => (L ? 'traverse 1 ennemi' : 'ne traverse pas'),
        1
      ),
      N('t4', 't', 2, 1, 't1', 'range', 'Portée du tir', 2, 70, 'hLife', 0.15, L => f(51 * (1 + 0.15 * L), 0) + ' m'),
      N('v1', 'v', 1, 0, null, 'spd', 'Vitesse de marche', 3, 50, 'hSpd', 0.06, L => f(9 * (1 + 0.06 * L), 1) + ' m/s'),
      N(
        'v2',
        'v',
        2,
        0,
        'v1',
        'spd',
        'Vitesse de sprint',
        2,
        70,
        'hSprint',
        0.08,
        L => f(14.5 * (1 + 0.08 * L), 1) + ' m/s'
      ),
      N(
        'v3',
        'v',
        2,
        1,
        'v1',
        'jump',
        'Hauteur de saut',
        2,
        50,
        'hJump',
        0.15,
        L => f(1.92 * (1 + 0.15 * L), 2) + ' m'
      ),
      N('v4', 'v', 3, 0, 'v2', 'heart', 'Points de vie', 3, 70, 'hHp', 20, L => BAL.heroHp + 20 * L + ' PV')
    ]
  }
};
// V15.1 : le saut auto est activé par défaut (aj) ; `aj2` dit que cette décision a été prise une fois pour toutes (les anciennes sauvegardes passent à oui, une seule fois)
// une liste d'armes lue de la sauvegarde : des chaînes, 3 au plus (le reste du tri est fait par arsOf, qui connaît les armes et ce qui est possédé)
const arsLu = a => (Array.isArray(a) ? a.filter(w => typeof w === 'string').slice(0, 3) : []);
let save = {
  shards: 300,
  lv: {},
  hl: null,
  aj: true,
  aj2: 1,
  crewIci: '',
  crews: [],
  monCrew: '',
  monSync: '',
  invites: [],
  selVu: {},
  rendus: {}
};
// (crew céleste) une liste d'îles lue de la sauvegarde : [{ c (code de 10 caractères), n (nom, 30 au plus) }]
const ilesLu = a =>
  Array.isArray(a)
    ? a
        .filter(o => o && typeof o === 'object' && typeof o.c === 'string' && /^[A-Z0-9]{10}$/.test(o.c))
        .map(o => ({ c: o.c, n: typeof o.n === 'string' ? o.n.slice(0, 30) : '' }))
        .slice(0, 12)
    : [];
// un objet { clé : nombre } lu de la sauvegarde
const nbLu = o =>
  o && typeof o === 'object' && !Array.isArray(o)
    ? Object.keys(o).reduce((r, k) => (Number.isFinite(o[k]) ? ((r[k] = o[k]), r) : r), {})
    : {};
try {
  const r = JSON.parse(localStorage.getItem('ile5-save'));
  if (r && typeof r.shards === 'number')
    save = {
      shards: r.shards,
      lv: r.lv || {},
      dev: !!r.dev && !!r.devOk,
      devOk: !!r.devOk,
      devOpt: r.devOpt || {},
      mode: r.mode,
      snd: r.snd,
      cam: r.cam,
      hl: r.hl,
      last: r.last,
      sh: r.sh,
      tuto: r.tuto,
      gold: r.gold,
      loot: r.loot,
      boost: r.boost,
      vil: r.vil,
      terr: r.terr,
      wl: r.wl,
      wmig: r.wmig,
      demo: r.demo,
      rec: r.rec,
      q: r.q,
      qd: r.qd,
      evo: r.evo,
      big: r.big,
      aj: r.aj2 ? !!r.aj : true,
      aj2: 1,
      hv: r.hv,
      prep: r.prep,
      vg: r.vg,
      weap: r.weap,
      we: r.we,
      stage: r.stage,
      camp: r.camp,
      toit: r.toit,
      // V16.7 : les 3 armes de départ de chaque jeu { ile: [...], toit: [...] } ; la lecture prudente (armes du jeu, possédées, sans doublon, 3 au plus) est faite par arsOf (lobby/portail.js)
      // toutes les clés : un jeu de plus a la sienne (ids de fiche : lettres et chiffres, 12 au plus) ; L'Île et Dernier Toit y sont toujours
      ars:
        r.ars && typeof r.ars === 'object' && !Array.isArray(r.ars)
          ? Object.keys(r.ars).reduce((o, k) => (/^[a-z][a-z0-9]{1,11}$/.test(k) ? ((o[k] = arsLu(r.ars[k])), o) : o), {
              ile: arsLu(r.ars.ile),
              toit: arsLu(r.ars.toit)
            })
          : undefined,
      // le mode choisi de chaque jeu sans page Partie propre { id de jeu : id de mode } (lobby/jeux.js) ; seulement des mots courts
      jm:
        r.jm && typeof r.jm === 'object' && !Array.isArray(r.jm)
          ? Object.keys(r.jm).reduce(
              (o, k) =>
                /^[a-z][a-z0-9]{1,11}$/.test(k) && typeof r.jm[k] === 'string' && /^[a-z][a-z0-9]{1,11}$/.test(r.jm[k])
                  ? ((o[k] = r.jm[k]), o)
                  : o,
              {}
            )
          : undefined,
      guide: r.guide,
      wel: r.wel,
      hel: r.hel,
      hek: r.hek,
      wek: r.wek,
      neu: r.neu,
      voie: r.voie,
      ma: r.ma,
      elAll: r.elAll,
      ve: r.ve,
      hwAll: r.hwAll,
      hown: r.hown,
      wown: r.wown,
      ve2: r.ve2,
      crewIci: typeof r.crewIci === 'string' ? r.crewIci : '',
      crews: Array.isArray(r.crews) ? r.crews : [],
      monCrew: typeof r.monCrew === 'string' ? r.monCrew : '',
      monSync: typeof r.monSync === 'string' ? r.monSync : '',
      // (crew céleste) invites : les îles où l'on est venu en invité [{ c, n }] (gardées jusqu'à ce qu'on les enlève) ; selVu : l'heure de la dernière visite de chaque île
      // ('moi' = la sienne ; « Depuis hier » du sélecteur) ; rendus : les parts de caisse déjà prises ('r:<code>' → heure) et les Maisons d'avant déjà rendues ('m:<code>' → 1)
      invites: ilesLu(r.invites),
      selVu: nbLu(r.selVu),
      rendus: nbLu(r.rendus),
      // (îles d'essai, partie C) razVu : les remises à zéro déjà vues de ses îles de crew { code : heure de la marque iles/<code>/raz } (lobby/raz.js)
      razVu: nbLu(r.razVu),
      // place : la place des portails { x, z, r } (centre et sens, comme un bâtiment), lue prudemment par lobby/portails.js (placeLue) ; absente dans une vieille sauvegarde : elle est posée à l'ancienne place
      place: r.place && typeof r.place === 'object' && !Array.isArray(r.place) ? r.place : undefined,
      // (pastilles, V17.0) pv : ce que le joueur a déjà vu (améliorable, nouveautés), lu prudemment par lobby/pastilles.js (pastLire) ;
      // past : le réglage « Pastilles : oui / non » de la page Paramètres de la carte (absent = oui), gardé comme le son et la caméra
      pv: r.pv && typeof r.pv === 'object' && !Array.isArray(r.pv) ? r.pv : undefined,
      past: r.past === false ? false : undefined,
      // (absence, V17.3) abs : « Pendant ton absence » (ce qui a déjà été montré, par île), lu prudemment par lobby/absence.js ;
      // ya : le réglage « Y aller : oui / non » de la page Paramètres de la carte (absent = oui), gardé comme le son et la caméra ;
      // coffre : la série du coffre du jour du Sanctuaire (jour de la série, date du dernier coffre ouvert), lue prudemment par lobby/sanctuaire.js
      abs: r.abs && typeof r.abs === 'object' && !Array.isArray(r.abs) ? r.abs : undefined,
      ya: r.ya === false ? false : undefined,
      coffre: r.coffre && typeof r.coffre === 'object' && !Array.isArray(r.coffre) ? r.coffre : undefined,
      // (île vivante) mus : le réglage « Musique : oui / non » de la page Paramètres de la carte (absent = oui), gardé pour tous les jeux comme le son ;
      // met : les métiers des villageois (la répartition de la Mairie { r: { métier: nombre } }, p : 1 une fois la Mairie posée dans une île d'avant), lus prudemment par lobby/metiers.js
      mus: r.mus === false ? false : undefined,
      // (15/12) musV : le volume de la musique, 0 à 100 (absent = 70, lobby/carte.js)
      musV: Number.isFinite(r.musV) ? Math.max(0, Math.min(100, Math.round(r.musV))) : undefined,
      met: r.met && typeof r.met === 'object' && !Array.isArray(r.met) ? r.met : undefined,
      // (géants) inv : l'inventaire des décors { type: nombre } (lobby/inventaire.js, relu prudemment) ; geants : 1 une fois l'île d'avant écartée autour du Hall (lobby/etat.js)
      inv: r.inv && typeof r.inv === 'object' && !Array.isArray(r.inv) ? r.inv : undefined,
      // (crew céleste, partie C) apd : les décors de ses apparts { 'moi' | code d'île : [{ t, p, u, v, r, e }] }, relus prudemment par lobby/deco.js (decoTout)
      apd: r.apd && typeof r.apd === 'object' && !Array.isArray(r.apd) ? r.apd : undefined,
      geants: r.geants ? 1 : undefined,
      // (ressources, correctif) relus au chargement, sinon perdus à chaque rechargement : az, mb = l'Alzium et le Marbrufle (lobby/materiaux.js) ; atel : l'Atelier des bâtisseurs posé une fois (lobby/atelier.js) ;
      // chf : les chantiers finis pour « Pendant ton absence » (lobby/chantiers.js) ; carr : la dernière récolte de chaque Carrière (lobby/carrieres.js) ; beb : les bébés dragons abattus (lobby/bebes.js)
      // (plan G, correctif du 13/12) relus au chargement, sinon perdus à chaque rechargement : coinsG = les coins à découvrir déjà trouvés (lobby/planG-coins.js),
      // vilG0 = les places d'avant le plan G, pour « Remettre comme avant » (lobby/planG.js)
      coinsG: Array.isArray(r.coinsG) ? r.coinsG.filter(c => typeof c === 'string') : undefined,
      // (V25.3) cascP : les petites cascades posées à la Pelle sur l'île d'essai [[x, z], …] (lobby/ile-pres.js) ; les versions d'avant l'ignorent
      cascP: Array.isArray(r.cascP)
        ? r.cascP.filter(c => Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1])).slice(0, 12)
        : undefined,
      vilG0: Array.isArray(r.vilG0) ? r.vilG0 : undefined,
      // (V25.6) sol0 : l'île d'essai mise à plat depuis LA ROUE { s, p } (lobby/ile-zero.js ; les versions d'avant l'ignorent)
      sol0:
        r.sol0 && typeof r.sol0 === 'object' && !Array.isArray(r.sol0)
          ? {
              s: typeof r.sol0.s === 'string' ? r.sol0.s : '',
              p: r.sol0.p && typeof r.sol0.p === 'object' && !Array.isArray(r.sol0.p) ? r.sol0.p : {}
            }
          : undefined,
      // (V25.6, correctif) écrits par le jeu mais jamais relus : à chaque rechargement, les collines s'ajoutaient une fois de plus et le lac se remplissait ;
      // l'eau versée, les sources, la peinture et le creusé profond étaient perdus. Relus prudemment par lobby/packs.js, eau.js et terrain.js
      relief: Number.isFinite(r.relief) && r.relief >= 1 ? Math.min(6, Math.round(r.relief)) : undefined,
      reliefR: Number.isFinite(r.reliefR) && r.reliefR > 0 ? r.reliefR : undefined,
      eauLac: r.eauLac ? 1 : undefined,
      eau: typeof r.eau === 'string' ? r.eau : undefined,
      sources: Array.isArray(r.sources) ? r.sources : undefined,
      peint: typeof r.peint === 'string' ? r.peint : undefined,
      creux: typeof r.creux === 'string' ? r.creux : undefined,
      // (menu DEV en onglets, 14/12) devOng : le dernier onglet ouvert ; devRec : les 6 derniers boutons touchés (lobby/dev.js)
      devOng: typeof r.devOng === 'string' ? r.devOng.slice(0, 12) : undefined,
      devRec: Array.isArray(r.devRec) ? r.devRec.filter(a => typeof a === 'string').slice(0, 6) : undefined,
      // (V25.5) devFav : les favoris du menu DEV (8 au plus) ; devEcran : la barre DEV et le compteur à l'écran (lobby/dev.js) ; sur le téléphone seulement
      devFav: Array.isArray(r.devFav) ? r.devFav.filter(a => typeof a === 'string').slice(0, 8) : undefined,
      devEcran:
        r.devEcran && typeof r.devEcran === 'object' && !Array.isArray(r.devEcran)
          ? { barre: r.devEcran.barre !== false, fps: r.devEcran.fps === true }
          : undefined,
      devPret:
        r.devPret && typeof r.devPret === 'object' && !Array.isArray(r.devPret)
          ? { d: r.devPret.d === true, o: r.devPret.o === true }
          : undefined,
      az: Number.isFinite(r.az) && r.az > 0 ? r.az : undefined,
      mb: Number.isFinite(r.mb) && r.mb > 0 ? r.mb : undefined,
      atel: r.atel ? 1 : undefined,
      chf: Array.isArray(r.chf) ? r.chf : undefined,
      carr: r.carr && typeof r.carr === 'object' && !Array.isArray(r.carr) ? r.carr : undefined,
      beb: r.beb && typeof r.beb === 'object' && !Array.isArray(r.beb) ? r.beb : undefined,
      // (le livre, lot 1) vie : la vie du village de l'île d'essai (les villageois, leur mémoire, l'humeur, la fête), relue prudemment par lobby/vie-village.js (vieS)
      vie: r.vie && typeof r.vie === 'object' && !Array.isArray(r.vie) ? r.vie : undefined,
      // (le livre, lot 2) qt : les quêtes de l'île d'essai (les demandes du jour, le visiteur et ses suites, l'histoire du crew), relues prudemment par lobby/quetes.js (qtS)
      qt: r.qt && typeof r.qt === 'object' && !Array.isArray(r.qt) ? r.qt : undefined,
      // (le livre, lot 3) l3 : les nouveaux bâtiments de l'île d'essai (le Moulin, la Serre, le siège du crew, le marchand ambulant), relus prudemment par lobby/bientot.js (l3S)
      l3: r.l3 && typeof r.l3 === 'object' && !Array.isArray(r.l3) ? r.l3 : undefined,
      // (le livre, lot 4) l4 : mon perso de l'île d'essai (son allure, son XP, son arbre, ses éléments) et ses compagnons, relus prudemment par lobby/perso.js (l4S)
      l4: r.l4 && typeof r.l4 === 'object' && !Array.isArray(r.l4) ? r.l4 : undefined,
      // (le livre, lot 5) l5 : le Port des nuages de l'île d'essai (son niveau, l'expédition en cours et son butin, le carnet), relu prudemment par lobby/expe.js (l5S)
      l5: r.l5 && typeof r.l5 === 'object' && !Array.isArray(r.l5) ? r.l5 : undefined
    };
} catch (_) {}
// chaque héros a sa propre progression ; une ancienne sauvegarde commune est recopiée sur les cinq pour les cases Tir et Corps
if (!save.hl || typeof save.hl !== 'object') {
  save.hl = {};
  for (const e of HEROS) {
    save.hl[e] = {};
    for (const k in save.lv || {}) if (/^[tv]\d$/.test(k)) save.hl[e][k] = save.lv[k];
  }
}
for (const e of HEROS) if (!save.hl[e]) save.hl[e] = {};
// chaque héros a sa propre réserve d'éclats ; l'ancienne réserve commune est donnée une fois à chacun
if (!save.sh || typeof save.sh !== 'object') save.sh = {};
for (const e of HEROS) if (!Number.isFinite(save.sh[e])) save.sh[e] = save.shards;
const persist = () => {
  if (window.__bascule || window.__palApercu) return; // (îles d'essai) un changement d'île est en route (interface/bascule.js) : la sauvegarde ne s'écrit plus
  try {
    const V = window.__visit;
    // les Maisons des membres du crew (B.o) ne vont jamais dans la sauvegarde : elles viennent du nuage
    const sv = a => (Array.isArray(a) && a.some(B => B.o) ? a.filter(B => !B.o) : a);
    localStorage.setItem(
      'ile5-save',
      JSON.stringify(
        V && V.on && V.mine
          ? Object.assign({}, save, { vil: sv(V.mine.vil), evo: V.mine.evo })
          : Array.isArray(save.vil) && save.vil.some(B => B.o)
            ? Object.assign({}, save, { vil: sv(save.vil) })
            : save
      )
    );
    // sur une île de crew (la sienne comprise), un changement de l'île (poser, ranger, sculpter) est envoyé au crew (lobby/crew.js, regroupé)
    const C = window.__crew;
    if (C && C.touch) C.touch();
  } catch (_) {}
};
// ---------- un arbre par héros : Tir et Corps sont les mêmes cases pour tous, Compétence, Ultime et Passif sont propres à chacun ----------
// chaque ligne : [nom, niveaux, prix, bonus, valeur par niveau, affichage, case finale ?]
const HSPEC = {
  terre: {
    k: [
      ['Recharge du Rempart', 3, 60, 'abCd', 1.5, L => f(BAL.rempartCd - 1.5 * L, 1) + ' s'],
      ['Durée du Rempart', 2, 80, 'kDur', 3, L => BAL.rempartT + 3 * L + ' s'],
      ['Rempart élargi', 1, 250, 'kWide', 1, L => (L ? 7 : 5) + ' blocs de large', 1]
    ],
    u: [
      ["Rayon de l'Onde de choc", 2, 90, 'uRad', 2, L => BAL.quakeR + 2 * L + ' m'],
      ["Étourdissement de l'Onde de choc", 2, 90, 'uDur', 0.5, L => f(BAL.quakeT + 0.5 * L, 1) + ' s'],
      ["Charge de l'ultime", 2, 100, 'uCharge', 0.15, L => '+' + 15 * L + ' %']
    ],
    p: [
      [
        'Peau de pierre',
        3,
        80,
        'pA',
        0.05,
        L => 'coups au contact −' + Math.round((1 - BAL.rocArmor + 0.05 * L) * 100) + ' %'
      ]
    ]
  },
  elec: {
    k: [
      ['Recharge de la Fulgurance', 3, 60, 'abCd', 1, L => BAL.dashCd - L + ' s'],
      ['Longueur de la Fulgurance', 2, 80, 'kLen', 3, L => BAL.dashLen + 3 * L + ' m'],
      ['Sillage électrique', 1, 250, 'kTrail', 1, L => (L ? "laisse un champ d'orage 3 s" : 'aucun sillage'), 1]
    ],
    u: [
      ['Durée du Déchaînement', 2, 90, 'uDur', 2, L => BAL.stormT + 2 * L + ' s'],
      ['Rayon du Déchaînement', 2, 90, 'uRad', 3, L => BAL.stormR + 3 * L + ' m'],
      ["Charge de l'ultime", 2, 100, 'uCharge', 0.15, L => '+' + 15 * L + ' %']
    ],
    p: [['Tirs en chaîne', 2, 120, 'pA', 1, L => 'saute sur ' + (1 + L) + ' voisin' + (L ? 's' : '')]]
  },
  bois: {
    k: [
      ['Recharge des Entraves', 3, 60, 'abCd', 1.5, L => f(BAL.ronceCd - 1.5 * L, 1) + ' s'],
      ['Rayon des Entraves', 2, 80, 'abRad', 1.5, L => f(BAL.ronceR + 1.5 * L, 1) + ' m'],
      ['Durée des Entraves', 2, 90, 'kDur', 2, L => BAL.ronceT + 2 * L + ' s']
    ],
    u: [
      ['Durée des Gardiens', 2, 90, 'uDur', 5, L => BAL.guardT + 5 * L + ' s'],
      ['Quatrième Gardien', 1, 250, 'uExtra', 1, L => 3 + L + ' Gardiens', 1],
      ["Charge de l'ultime", 2, 100, 'uCharge', 0.15, L => '+' + 15 * L + ' %']
    ],
    p: [['Poison tenace', 2, 100, 'pA', 1.5, L => f(2.5 + 1.5 * L, 1) + ' s de poison par tir']]
  },
  feu: {
    k: [
      ["Recharge de l'Orbe", 3, 60, 'abCd', 1, L => BAL.fbCd - L + ' s'],
      ["Rayon de l'Orbe", 2, 80, 'abRad', 1.5, L => f(BAL.fbR + 1.5 * L, 1) + ' m'],
      ["Puissance de l'Orbe", 3, 90, 'abDmg', 0.25, L => '+' + 25 * L + ' %']
    ],
    u: [
      ['Météores en plus', 2, 110, 'uExtra', 2, L => BAL.metN + 2 * L + ' météores'],
      ['Rayon des Météores', 2, 90, 'uRad', 1, L => BAL.metR + L + ' m'],
      ["Charge de l'ultime", 2, 100, 'uCharge', 0.15, L => '+' + 15 * L + ' %']
    ],
    p: [
      [
        'Éclaboussures',
        2,
        100,
        'pA',
        0.15,
        L => Math.round((BAL.braiseSplash + 0.15 * L) * 100) + ' % des dégâts autour de la cible'
      ]
    ]
  },
  eau: {
    k: [
      ['Recharge de la Répulsion', 3, 60, 'abCd', 1.5, L => f(BAL.tideCd - 1.5 * L, 1) + ' s'],
      ['Soin de la Répulsion', 3, 80, 'kHeal', 10, L => BAL.tideHeal + 10 * L + ' PV'],
      ['Recul de la Répulsion', 2, 80, 'kLen', 2, L => BAL.tideKnock + 2 * L + ' m']
    ],
    u: [
      ['Durée du Sanctuaire', 2, 90, 'uDur', 2, L => BAL.floodT + 2 * L + ' s'],
      ['Cœur soigné', 2, 120, 'uExtra', 1, L => '+' + (BAL.floodCore + L) + ' au cœur'],
      ["Charge de l'ultime", 2, 100, 'uCharge', 0.15, L => '+' + 15 * L + ' %']
    ],
    p: [['Source vive', 2, 100, 'pA', 3, L => BAL.ondRegen + 3 * L + ' PV par seconde']]
  },
  // Zéphyr, le Tireur
  vent: {
    k: [
      ['Recharge du Bond', 3, 60, 'abCd', 1, L => 14 - L + ' s'],
      ['Longueur du bond', 2, 80, 'kLen', 2, L => 8 + 2 * L + ' m'],
      [
        'Bond qui repousse',
        1,
        250,
        'kPush',
        1,
        L => (L ? 'repousse les ennemis proches au départ' : 'ne repousse pas'),
        1
      ]
    ],
    u: [
      ['Puissance du Tir perçant', 3, 90, 'uDmg', 0.25, L => '+' + 25 * L + ' %'],
      ['Largeur du Tir perçant', 2, 90, 'uRad', 0.5, L => f(1.5 + 0.5 * L, 1) + ' m'],
      ["Charge de l'ultime", 2, 100, 'uCharge', 0.15, L => '+' + 15 * L + ' %']
    ],
    p: [['Œil de lynx', 3, 80, 'pA', 0.05, L => '+' + (20 + 5 * L) + ' % de dégâts au-delà de 30 m']]
  }
};
