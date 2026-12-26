// [lobby/dev.js] Le mode dev du lobby : raccourcis de test.
// ---- (V25.5, commande « menu DEV clair » de Grand Dieu tout-puissant) sept onglets rangés selon ce qu'on veut faire : Favoris, Aller, Avoir, Construire, Histoire, Temps, Technique.
// Chaque bouton est à UN endroit (le catalogue, ldevCat), avec un nom de jeu. Les fonctions des boutons (ldevAct et les …Dev des lots : vieDev, qtDev, lbDev, palDev…) ne changent pas :
// le catalogue les range et les nomme. Un bouton d'un lot n'est actif que si son lot l'annonce (ldevAnnonce : ses *DevHtml(B)) ; sinon il est grisé, avec la raison.
// En plus : la recherche en haut de chaque onglet, les favoris par appui long (save.devFav, 8 au plus, jamais sur le réseau), le point de retour (localStorage 'ile5-retour',
// île d'essai à soi), les états du jeu (LDEV_ETATS), la barre DEV et le compteur à l'écran (save.devEcran { barre, fps }).
// Une nouveauté apporte ses raccourcis dans l'onglet qui va, avec un nom de jeu, sans doublon ; jamais un nouvel onglet ni un nouveau « lot » ; les interrupteurs dans Technique.
const ldev = { vit: 1, clip: false };
// (V18.6) sur l'île d'un autre (visite, île du crew d'un pote) : seulement les outils à soi (vol, vitesse, or, éclats, armes, héros…), pas ceux qui changent son île
const LDEV_ILE = [
  'hv',
  'bmax',
  'evo',
  'btout',
  'chfin',
  'demo',
  'demoniv',
  'rangerG',
  'avantG',
  'inv5',
  'clear',
  'flat',
  'celsim',
  'sim5'
];
// (crew céleste) les cinq faux membres de « Simuler 5 membres dans mon crew » (CREW.simMembres, lus par palaisEtages et par les tests du palais)
const LDEV_SIM = ['Maxou', 'Léa', 'Tom', 'Inès', 'Sacha'];
// les états du jeu, en un appui (Favoris) : des recettes qui enchaînent des boutons du menu ; « +id » = l'allumer s'il est éteint. Le point de retour est pris d'abord.
// (V26.3 : les niveaux d'île changent vraiment l'île ; « Mon île d'avant », dans Construire, la rend)
const LDEV_ETATS = [
  ['neuve', '🌱', 'Île neuve niveau 1', ['pal1']],
  ['niv3', '🏘️', 'Niveau 3 en cours', ['pal3']],
  ['niv6', '🏰', 'Niveau 6 au max', ['pal6', 'bmax']],
  ['ch4', '📖', 'Chapitre 4 en cours', ['+vie:l1', '+sw:quetes', 'la:ch4']],
  ['nuit', '🌙', 'La nuit', ['+rn:r', 'mom:nuit']]
];
const LDEV_ONG = [
  ['fav', '★', 'Favoris', 'appui long sur un bouton : ★'],
  ['va', '➜', 'Aller', 'un appui : tu y es'],
  ['av', '◆', 'Avoir', 'or, matériaux, héros'],
  ['co', '⌂', 'Construire', 'ton île'],
  ['hi', '📖', 'Histoire', 'chapitres, quêtes, compagnons'],
  ['te', '☀', 'Temps', 'le jour, l’heure, les minuteries'],
  ['tq', '⚙', 'Technique', 'pour les masters']
];
const LDEV_FAV0 = ['bmax', 'chfin', 'gold', 'mat', 'home', 'gate', 'jour', 'fly'];
// les interrupteurs des lots (Technique), avec un nom clair ; deux lots qui vont ensemble n'ont qu'un interrupteur (sw:quetes, sw:bat)
const LDEV_LOTS = [
  { k: 'vie', p: ['vie'], sw: ['vie:l1'], nom: 'La vie du village', sous: 'humeur, fêtes, bouderies, plats' },
  {
    k: 'quetes',
    p: ['qt', 'la'],
    sw: ['qt:l2', 'la:la'],
    nom: 'Les quêtes et les compagnons',
    sous: 'habitants, visiteurs, chapitres 1 à 4'
  },
  {
    k: 'bat',
    p: ['l3', 'lb'],
    sw: ['l3:l3', 'lb:lb'],
    nom: 'Les bâtiments des places',
    sous: 'Moulin, Serre, et ceux qui s’ouvrent au niveau 6'
  },
  { k: 'l4', p: ['l4'], sw: ['l4:l4'], nom: 'Mon perso', sous: 'mon perso et ses compagnons' },
  { k: 'l5', p: ['l5'], sw: ['l5:l5'], nom: 'Les expéditions', sous: 'le Port des nuages et ses sorties' },
  { k: 'lc', p: ['lc'], sw: ['lc:lc'], nom: 'Le gardien des nuages', sous: 'chapitre 5 et le Colisée' },
  { k: 'ld', p: ['ld'], sw: ['ld:ld'], nom: 'Le crew en vrai', sous: 'tout compte pour le crew' }
];
const LDEV = { sous: '', arm: '', armT: 0, jl: [], q: '', it: {}, pris: false, lpFait: false, bv: null };
const ldvEsc = s =>
  String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
const ldvNb = n => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// les boutons qu'une fonction *DevHtml(B) annonce, sans HTML
function ldevCol(f) {
  const L = [];
  try {
    if (typeof f === 'function') f((id, txt, on) => (L.push({ id, txt: String(txt), on: !!on }), ''));
  } catch (e) {}
  return L;
}
// ce que les lots annoncent là, tout de suite : id → { txt, on }
function ldevAnnonce() {
  const m = {},
    F = [vieDevHtml, qtDevHtml, l3DevHtml, l4DevHtml, l5DevHtml, rnDevHtml, palDevHtml, packsDevHtml];
  if (typeof laDevHtml === 'function') F.push(laDevHtml);
  if (typeof lbDevHtml === 'function') F.push(lbDevHtml);
  if (typeof lcDevHtml === 'function') F.push(lcDevHtml);
  if (typeof ldDevHtml === 'function') F.push(ldDevHtml);
  for (const f of F) for (const x of ldevCol(f)) if (!m[x.id]) m[x.id] = x;
  return (LDEV.it = m);
}
// « Sorties éclair (5 s) : oui » → un interrupteur { nom, oui }
function ldvSw(t) {
  const m = /^(.*?)\s:\s(oui|non)\b/.exec(String(t).replace(/^[·\s]+/, ''));
  return m ? { nom: m[1], oui: m[2] === 'oui' } : null;
}
const ldvLab = t =>
  String(t)
    .replace(/^[·\s]+/, '')
    .replace(/^(Visiteur|Histoire|Compagnons|Combat|Semaine)\s:\s/, '');
// ce qui efface : en rouge, en bas, second appui
const ldvRouge = a =>
  /:raz$|^il:(sans|plat|zero|eau)$/.test(a) ||
  ['clear', 'flat', 'zero', 'raz', 'palR', 'jou:devx', 'loot:vide'].includes(a);
const ldvButinPlein = () => LOOT.every(L => save.loot[L[0]] > 0) && HEROS.every(e => save.loot['etoile_' + e]);
// sur l'île d'un autre : désactivé (sauf DEV prêté par le chef : tout, son île comprise)
const ldvAilleurs = a => VISIT.on && !LN.devPrete && (LDEV_ILE.includes(a) || /^(etat:|retour|il:)/.test(a));
// le chef de l'île (les joueurs, dans Technique) : chez soi, seul ou chef de son crew
const dvChef = () => !VISIT.on && (!CREW.on || CREW.role === 'chef' || !CREW.role);
const ldvNorm = s =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

// un bouton : action (contour crème), rouge, désactivé (raison), choisi (brille)
function ldvB(a, txt, o) {
  o = o || {};
  const off = o.off || (ldvAilleurs(a) ? 'pas sur l’île d’un autre' : '');
  if (off)
    return `<button class="dv dv-off${o.cls ? ' ' + o.cls : ''}" data-a="${ldvEsc(a)}" disabled>🔒 ${ldvEsc(txt)}<small>${ldvEsc(off)}</small></button>`;
  const r = ldvRouge(a),
    arm = r && LDEV.arm === a;
  return `<button class="dv${r ? ' dv-rouge' : ''}${o.on ? ' on' : ''}${arm ? ' dv-sur' : ''}${o.cls ? ' ' + o.cls : ''}" data-a="${ldvEsc(a)}">${r ? '↺ ' : ''}${o.pre || ''}${ldvEsc(arm ? 'Sûr ? ' + txt : txt)}${o.small ? `<small>${ldvEsc(o.small)}</small>` : ''}</button>`;
}
// un interrupteur : vert = oui, contour crème = non
function ldvI(a, oui, o) {
  o = o || {};
  const off = o.off || (ldvAilleurs(a) ? 'pas sur l’île d’un autre' : '');
  if (off)
    return `<button class="dv dv-sw dv-off" data-a="${ldvEsc(a)}" disabled>🔒<small>${ldvEsc(off)}</small></button>`;
  return `<button class="dv dv-sw${oui ? ' on' : ''}" data-a="${ldvEsc(a)}" aria-label="${oui ? 'oui' : 'non'}"><span>${oui ? 'oui' : 'non'}</span><i></i></button>`;
}
// une ligne : petite étiquette en capitales, titre et phrase, puis ce qu'il y a à droite
const ldvL = (cap, titre, sous, droite, cls) =>
  `<div class="ldv-l${cls ? ' ' + cls : ''}"><b class="ldv-cap">${ldvEsc(cap)}</b><div class="ldv-t">${titre ? `<b>${ldvEsc(titre)}</b>` : ''}${sous ? `<small>${ldvEsc(sous)}</small>` : ''}</div>${droite || ''}</div>`;
// une rangée de boutons sous une étiquette
const ldvR = (cap, html, cls) =>
  html
    ? `<div class="ldv-l ldv-rang${cls ? ' ' + cls : ''}"><b class="ldv-cap">${ldvEsc(cap)}</b><div class="ldv-c">${html}</div></div>`
    : '';
const ldvZone = html => (html ? `<div class="ldv-zr">Zone rouge</div>` + html : '');
const ldvFl = (attr, v) => `<button class="ldv-fl" ${attr}="${ldvEsc(v)}" aria-label="ouvrir">›</button>`;
// (réponse du 14/12 : « rends ça propre ») les textes courts des boutons dont le nom change ; un id inconnu garde le texte de son lot
function ldvCourt(id, txt) {
  const n = (txt.match(/\((\d+)/) || [])[1],
    C = {
      'vie:hp': 'Humeur +15' + ((txt.match(/là : (\d+)/) || [])[1] ? ' (là : ' + txt.match(/là : (\d+)/)[1] + ')' : ''),
      'vie:fete': /Arrêter/.test(txt) ? 'Arrêter la fête' : 'Lancer la fête',
      'qt:vis': /Renvoyer/.test(txt) ? 'Renvoyer le visiteur' : 'Faire venir le suivant',
      'qt:fx': 'Finir les suites des visiteurs (' + (n || 0) + ')',
      'l4:creer': /Refaire/.test(txt) ? 'Refaire mon perso' : 'Créer mon perso',
      'l4:niv':
        'Mon perso +1 niveau' +
        ((txt.match(/niveau (\d+)\)/) || [])[1] ? ' (là : ' + txt.match(/niveau (\d+)\)/)[1] + ')' : ''),
      'l5:eclair': 'Sorties éclair (' + (n || '?') + ' s)',
      'la:sem': '+10 à la semaine' + ((txt.match(/(\(.*\))/) || [])[1] ? ' ' + txt.match(/(\(.*\))/)[1] : '')
    };
  return C[id] || ldvLab(txt);
}

// ---- le catalogue : [onglet, rubrique, id, nom, options] ; options : sw (interrupteur : fonction, ou 1 = l'état que son lot annonce), lot (n'existe que si son lot l'annonce),
// seul (caché s'il n'est pas annoncé), off (la raison d'être grisé), on (choisi), sous (la phrase sous un interrupteur), mots (pour la recherche), ic (l'icône d'une tuile), fl (une page de détail)
let LDEV_CAT = null;
function ldevCat() {
  if (LDEV_CAT) return LDEV_CAT;
  const L = [],
    K = (o, r, id, nom, x) => L.push(Object.assign({ o, r, id, nom }, x || {})),
    lot = (o, r, id, nom, x) => K(o, r, id, nom, Object.assign({ lot: 1 }, x || {})),
    lieu = k => () => (typeof ldvLieu(k) === 'string' ? ldvLieu(k) : ''),
    moment = () => {
      const r = LDEV.it['rn:r'];
      return !r ? 'sur ton île d’essai, en 3D' : ldvSw(r.txt).oui ? '' : 'allume le nouveau rendu dans Technique';
    },
    oui = id => () => !!(LDEV.it[id] && ldvSw(LDEV.it[id].txt) && ldvSw(LDEV.it[id].txt).oui);
  // Favoris (rendus à part, en haut de l'onglet ; ici pour la recherche)
  K('fav', 'Retour', 'retour', 'Retour : revenir au point de retour', {
    off: () => (!ldvRetourIci() ? 'sur ton île d’essai' : ldvRetourLire() ? '' : 'pas encore de point de retour'),
    mots: 'annuler revenir avant',
    ic: '↶'
  });
  K('fav', 'Retour', 'retour:neuf', 'Nouveau point de retour', {
    off: () => (ldvRetourIci() ? '' : 'sur ton île d’essai'),
    mots: 'sauver garder',
    ic: '📌'
  });
  for (const [k, ic, nom] of LDEV_ETATS)
    K('fav', 'États du jeu', 'etat:' + k, nom, { off: () => (ldvRetourIci() ? '' : 'sur ton île d’essai'), ic });
  // Aller
  K('va', 'Chez moi', 'home', 'La maison', { off: lieu('maison'), ic: '🏠', mots: 'palais' });
  K('va', 'Chez moi', 'va:hall', 'Le Hall', { off: lieu('hall') });
  K('va', 'Chez moi', 'va:place', 'La Grand-Place', { off: lieu('place'), mots: 'fontaine' });
  K('va', 'Chez moi', 'gate', 'Les portails', { ic: '🌀', mots: 'jeux' });
  K('va', 'Lieux', 'va:casc', 'La cascade et la grotte', { off: lieu('casc'), mots: 'eau chute coffre' });
  K('va', 'Lieux', 'va:sommet', 'Le sommet', { mots: 'montagne haut neige' });
  K('va', 'Lieux', 'va:port', 'Le Port des nuages', { off: lieu('port'), mots: 'bateau expeditions' });
  K('va', 'Lieux', 'va:colisee', 'Le Colisée', { off: lieu('colisee'), mots: 'boss combat' });
  K('va', 'Lieux', 'va:mine', 'La Mine', { off: lieu('mine'), mots: 'alzium' });
  K('va', 'Lieux', 'jou:carte', 'Sur la carte', { mots: 'teleporter toucher' });
  K('va', 'Jeux', 'va:toit', 'Dernier Toit', { off: lieu('toit'), mots: 'portail' });
  K('va', 'Jeux', 'va:ile', 'L’Île des Cinq', { off: lieu('ile'), mots: 'portail' });
  K('va', 'Bouger', 'fly', 'Voler', {
    sw: () => !!dev.fly,
    sous: 'monter et descendre partout',
    ic: '🕊️',
    mots: 'vol'
  });
  K('va', 'Bouger', 'clip', 'Traverser', { sw: () => !!ldev.clip, sous: 'passer à travers tout', mots: 'murs' });
  for (const v of [1, 2, 4])
    K('va', 'Vitesse', 'vit:' + v, 'Vitesse ×' + v, { on: () => ldev.vit === v, mots: 'courir vite rapide' });
  // Avoir
  K('av', 'Or et matériaux', 'gold', '+100 000 or', { ic: '🪙', mots: 'pieces monnaie' });
  K('av', 'Or et matériaux', 'mat', '+20 000 de chaque matériau', {
    ic: '◆',
    mots: 'materiaux alzium marbrufle ressources'
  });
  K('av', 'Or et matériaux', 'remplir', 'Tout remplir', { mots: 'or materiaux eclats renom ressources' });
  K('av', 'Or et matériaux', 'ren', '+200 renom');
  K('av', 'Héros', 'hmax', 'Tous les héros au max', { mots: 'arbres competences' });
  K('av', 'Héros', 'wmaxT', 'Toutes les armes au max', { mots: 'arbres' });
  K('av', 'Héros', 'wmax', 'L’arme en main au max', { mots: 'arbre' });
  K('av', 'Héros', 'sh', '+20 000 éclats à chaque héros');
  lot('av', 'Mon perso', 'l4:max', 'Mon perso au max', { mots: 'niveau' });
  lot('av', 'Mon perso', 'l4:niv', null);
  lot('av', 'Mon perso', 'l4:creer', null);
  lot('av', 'Mon perso', 'l4:partie', 'Finir une partie gagnée');
  lot('av', 'Mon perso', 'la:ouvrir', 'Compagnons : tous là, amitié au max', { mots: 'freres d armes' });
  lot('av', 'Mon perso', 'l4:ami', 'Compagnons : un palier d’amitié');
  K('av', 'Butin', 'loot', 'Tout le butin au musée', {
    off: () => (ldvButinPlein() ? 'déjà tout' : ''),
    mots: 'objets etoiles musee'
  });
  K('av', 'Butin', 'hv', 'Les récoltes pleines', { mots: 'moulin serre mine recolte' });
  lot('av', 'Butin', 'l3:plein', 'Les réserves du Moulin et de la Serre');
  lot('av', 'Butin', 'lb:oeufs', '+3 œufs, +10 pièces de la Forge');
  lot('av', 'Butin', 'vie:plats', 'Un plat de chaque');
  K('av', 'Zone rouge', 'loot:vide', 'Vider le musée', {
    off: () => (save.loot && Object.keys(save.loot).length ? '' : 'rien à vider')
  });
  K('av', 'Zone rouge', 'zero', 'Arbres des héros à zéro');
  // Construire
  for (let n = 1; n <= 6; n++)
    K('co', 'Niveau de l’île', 'pal' + n, 'Niveau ' + n, {
      on: () => (save.evo || 1) === n,
      off: () => (consOn() ? '' : 'sur ton île d’essai seulement'),
      mots: 'palier apercu evolution'
    });
  lot('co', 'Niveau de l’île', 'palR', 'Mon île d’avant', {
    sans: 'quand tu es descendu de niveau',
    mots: 'palier retour'
  });
  K('co', 'Bâtiments', 'bmax', 'Tout construire au max', { ic: '🏗️', mots: 'niveau batiments chantiers finis' });
  K('co', 'Bâtiments', 'btout', 'Tous +1 niveau', { mots: 'batiments' });
  K('co', 'Bâtiments', 'chfin', 'Finir les chantiers', {
    ic: '⏩',
    mots: 'places repos oeufs entrainement attente'
  });
  lot('co', 'Places', 'lb:ouvrir', 'Bâtir chaque bâtiment au niveau 1', { mots: 'places' });
  lot('co', 'Places', 'l3:bati', 'Bâtir le Moulin et la Serre', { mots: 'chantier' });
  lot('co', 'Places', 'l5:bati', 'Bâtir le Port des nuages', { mots: 'chantier' });
  K('co', 'Île', 'evo', 'Évolution +1', { mots: 'hall niveau village' });
  K('co', 'Île', 'rangerG', 'Ranger au plan', { off: () => (planGOn() ? '' : 'l’île au niveau 6 seulement') });
  K('co', 'Île', 'avantG', 'Remettre comme avant', { off: () => (save.vilG0 ? '' : 'rien à remettre') });
  K('co', 'Île', 'demo', 'Village d’exemple');
  K('co', 'Île', 'demoniv', 'Village d’exemple au niveau de l’île');
  // (V25.6) les cinq cases de « L'île » (LA ROUE, lobby/ile-zero.js) et leur Annuler ; ici, le rouge demande un second appui
  for (const [k, n, m] of [
    ['sans', 'Sans bâtiments', 'vider ranger decors'],
    ['plat', 'Île à plat', 'aplatir relief montagne terrain'],
    ['zero', 'Île à zéro', 'vider plate vide aplatir'],
    ['eau', 'Vider l’eau', 'lac source cascade'],
    ['base', 'Relief de base', 'collines montagne terrain']
  ])
    K('co', 'L’île', 'il:' + k, n, { off: () => (roueOn() ? '' : 'sur ton île d’essai seulement'), mots: 'ile ' + m });
  K('co', 'L’île', 'il:annul', 'Annuler', {
    off: () => (roueOn() && ilezDer() ? '' : 'rien à annuler'),
    mots: 'ile retour defaire'
  });
  K('co', 'Arrivées', 'inv5', '5 décors dans l’inventaire');
  K('co', 'Arrivées', 'beb', 'Bébés dragons', { mots: 'bande' });
  K('co', 'Zone rouge', 'clear', 'Tout ranger', { mots: 'vider' });
  K('co', 'Zone rouge', 'flat', 'Aplanir le relief', { mots: 'terrain' });
  K('co', 'Zone rouge', 'raz', 'Remettre mon île à zéro', {
    off: () => (razPeut() ? '' : 'ta vraie île, chez toi, chef')
  });
  // Histoire
  lot('hi', 'Chapitres', 'qt:ch1', 'Chapitre 1', { on: () => ldvChap() === 1 });
  lot('hi', 'Chapitres', 'qt:ch2', 'Chapitre 2', { on: () => ldvChap() === 2 });
  lot('hi', 'Chapitres', 'la:ch3', 'Chapitre 3', { on: () => ldvChap() === 3 });
  lot('hi', 'Chapitres', 'la:ch4', 'Chapitre 4', { on: () => ldvChap() === 4 });
  lot('hi', 'Chapitres', 'lc:ch5', 'Chapitre 5', { on: () => ldvChap() === 5 });
  lot('hi', 'Étape', 'qt:chE', 'Finir l’étape en cours', { mots: 'chapitre histoire' });
  lot('hi', 'Étape', 'qt:vis', null, { mots: 'visiteur' });
  lot('hi', 'Quêtes du village', 'qt:jour', 'Tirer 5 demandes d’habitants');
  lot('hi', 'Quêtes du village', 'qt:etape', 'Finir l’étape de mes quêtes d’habitants');
  lot('hi', 'Quêtes du village', 'qt:fx', null);
  for (const D of typeof QT_CHOIX !== 'undefined' ? QT_CHOIX : [])
    lot('hi', 'Les visiteurs', 'qt:v:' + D.id, null, { on: oui('qt:v:' + D.id), mots: 'visiteur', vis: 1 });
  lot('hi', 'Compagnons', 'la:etape', 'Finir leur étape en cours');
  lot('hi', 'Compagnons', 'la:finir', 'Finir toutes leurs quêtes');
  lot('hi', 'Compagnons', 'l4:tous', 'Les six sans attendre leur bâtiment', { sw: 1 });
  lot('hi', 'Semaine', 'la:sem', null, { mots: 'quete' });
  lot('hi', 'Combat', 'lc:boss', 'Aller au combat', { mots: 'gardien boss' });
  lot('hi', 'Combat', 'lc:go', 'Lancer le combat', { mots: 'gardien boss' });
  lot('hi', 'Combat', 'lc:phase', 'Phase suivante', { mots: 'gardien boss' });
  lot('hi', 'Combat', 'lc:gagne', 'Le gagner', { mots: 'gardien boss' });
  lot('hi', 'Combat', 'lc:sem', 'Colisée : rejouer le combat de la semaine', { mots: 'boss' });
  lot('hi', 'Zone rouge', 'qt:raz', 'Les quêtes à zéro');
  lot('hi', 'Zone rouge', 'la:raz', 'La suite des quêtes à zéro');
  lot('hi', 'Zone rouge', 'lc:raz', 'Le gardien des nuages à zéro');
  // Temps
  K('te', 'Moment', 'mom:aube', 'Aube', { off: moment, on: () => rnOpts().mom === 'aube', mots: 'matin' });
  K('te', 'Moment', 'mom:jour', 'Midi', { off: moment, on: () => rnOpts().mom === 'jour', mots: 'jour' });
  K('te', 'Moment', 'mom:doree', 'Heure dorée', { off: moment, on: () => rnOpts().mom === 'doree' });
  K('te', 'Moment', 'mom:crepuscule', 'Soir', { off: moment, on: () => rnOpts().mom === 'crepuscule' });
  K('te', 'Moment', 'mom:nuit', 'Nuit', { off: moment, on: () => rnOpts().mom === 'nuit', ic: '🌙' });
  K('te', 'Moment', 'mom:', 'Le cycle', { off: moment, on: () => !rnOpts().mom, mots: 'normal' });
  lot('te', 'Moment', 'la:nuit', 'La nuit tout le temps', { sw: 1, sous: 'pour les quêtes de nuit' });
  lot('te', 'Avancer', 'vie:temps', '+6 heures', { mots: 'heure' });
  K('te', 'Avancer', 'jour', 'Jour suivant', {
    off: () => (LDEV.it['lb:jour'] || LDEV.it['l3:jour'] ? '' : 'allume « Les bâtiments des places » dans Technique'),
    ic: '☀',
    mots: 'demain marche marchand'
  });
  lot('te', 'Avancer', 'la:semS', 'Semaine suivante');
  lot('te', 'Avancer', 'l5:rentre', 'Faire rentrer le bateau', { mots: 'expedition port' });
  lot('te', 'Attentes', 'lb:vite', 'Minuteries de 5 s', { sw: 1, sous: 'chantiers, repos, œufs, entraînement' });
  lot('te', 'Attentes', 'l5:eclair', null, { sw: 1, sous: 'les sorties du Port des nuages', mots: 'expedition' });
  lot('te', 'Village', 'vie:fete', null, { mots: 'fete' });
  lot('te', 'Village', 'vie:hp', null, { mots: 'humeur' });
  lot('te', 'Village', 'vie:hm', 'Humeur −15', { mots: 'humeur' });
  lot('te', 'Village', 'vie:boude', 'Faire bouder le plus proche');
  lot('te', 'Village', 'vie:paix', 'Tout le monde me pardonne', { mots: 'pardonner' });
  lot('te', 'Village', 'vie:brute', 'Devenir la brute');
  lot('te', 'Village', 'vie:h0', 'Enlever mes coups de pouce', { mots: 'humeur' });
  // Technique
  for (const T of LDEV_LOTS) {
    const one = T.sw.length === 1;
    K('tq', 'Allumé ici', one ? T.sw[0] : 'sw:' + T.k, T.nom, {
      sw: () => ldvLotOui(T),
      off: () => (T.sw.some(s => LDEV.it[s]) ? '' : 'sur ton île d’essai, avec « La vie du village »'),
      sous: T.sous,
      mots: 'lot'
    });
  }
  K('tq', 'À l’écran', 'ecran:barre', 'Barre DEV à l’écran', {
    sw: () => ldvE().barre !== false,
    sous: 'Retour, Téléporter, Tout au max, Photo'
  });
  K('tq', 'À l’écran', 'ecran:fps', 'Compteur à l’écran', {
    sw: () => !!ldvE().fps,
    sous: 'images par seconde, triangles, appels',
    mots: 'fluidite fps'
  });
  K('tq', 'À l’écran', 'photo', 'Photo de l’écran', { ic: '📸', mots: 'capture partager' });
  lot('tq', 'Rendu', 'rn:r', 'Nouveau rendu', {
    sw: 1,
    sous: 'soleil, herbe, eau…',
    fl: 'rn',
    sans: 'sur ton île d’essai, en 3D'
  });
  lot('tq', 'Rendu', 'rn:panne', null, { seul: 1 });
  K('tq', 'Rendu', 'rflou', 'Monde flou derrière la roue', {
    sw: () => !!ROUE.flou,
    sous: 'sinon un voile brun (si ça rame)'
  });
  lot('tq', 'Rendu', 'pks', 'Essai des packs', { sw: 1, seul: 1, sous: 'les arbres et l’herbe des packs' });
  K('tq', 'Rendu', 'charte', 'La charte du pivert', { mots: 'couleurs' });
  K('tq', 'Crew', 'faux', 'Un faux coéquipier qui me suit', { sw: () => !!LN.faux });
  K('tq', 'Crew', 'pote', 'Simuler un pote sur l’île', {
    sw: () => !!CREW.simPote,
    sous: 'il apparaît aussi dans « qui est dessus »'
  });
  K('tq', 'Crew', 'celsim', 'Mon île devient un crew', { sw: () => !!CREW.simCel, sous: 'sans réseau' });
  K('tq', 'Crew', 'sim5', 'Simuler 5 membres dans mon crew', {
    sw: () => !!CREW.simMembres,
    sous: LDEV_SIM.join(', ')
  });
  K('tq', 'Crew', 'salon', 'Ouvrir un salon par mot');
  lot('tq', 'Crew', 'ld:etat', null, { seul: 1 });
  lot('tq', 'Crew', 'ld:vote', 'Vote de la Mairie : finir');
  lot('tq', 'Zone rouge', 'vie:raz', 'La vie du village à zéro');
  lot('tq', 'Zone rouge', 'l3:raz', 'Le Moulin et la Serre à zéro');
  lot('tq', 'Zone rouge', 'lb:raz', 'Les bâtiments qui s’ouvrent à zéro');
  lot('tq', 'Zone rouge', 'l4:raz', 'Mon perso à zéro');
  lot('tq', 'Zone rouge', 'l5:raz', 'Les expéditions à zéro');
  K('tq', 'Zone rouge', 'jou:devx', 'Retirer le DEV à tous', {
    off: () => (!dvChef() ? 'au chef de l’île' : DVJ.dev.length ? '' : 'personne n’a le DEV')
  });
  return (LDEV_CAT = L);
}
// le nom d'un bouton de lot que son lot n'annonce pas (grisé)
const LDEV_DEF = {
  'l4:niv': 'Mon perso +1 niveau',
  'l4:creer': 'Créer mon perso',
  'qt:vis': 'Faire venir le suivant',
  'qt:fx': 'Finir les suites des visiteurs',
  'la:sem': '+10 à la semaine',
  'l5:eclair': 'Sorties éclair',
  'vie:fete': 'Lancer la fête',
  'vie:hp': 'Humeur +15'
};
const ldvCatId = id => ldevCat().find(e => e.id === id) || null;
const ldvE = () => (save.devEcran && typeof save.devEcran === 'object' ? save.devEcran : {});
function ldvChap() {
  try {
    const C = qtChapPorteur();
    return C ? C.ch : 0;
  } catch (_) {
    return 0;
  }
}
function ldvLotOui(T) {
  const P = T.sw.filter(s => LDEV.it[s]);
  return P.length > 0 && P.every(s => ldvSw(LDEV.it[s].txt) && ldvSw(LDEV.it[s].txt).oui);
}
// le nom d'un bouton du catalogue (celui de son lot, raccourci, s'il n'en a pas)
function ldvNom(e) {
  const it = LDEV.it[e.id];
  if (e.nom) return e.nom;
  return it ? ldvCourt(e.id, it.txt) : LDEV_DEF[e.id] || e.id;
}
function ldvOui(e) {
  if (e.sw === 1) {
    const it = LDEV.it[e.id],
      s = it && ldvSw(it.txt);
    return !!(s && s.oui);
  }
  try {
    return !!e.sw();
  } catch (_) {
    return false;
  }
}
// pourquoi un bouton est grisé ('' : il marche)
function ldvOff(e) {
  if (ldvAilleurs(e.id)) return 'pas sur l’île d’un autre';
  if (e.lot && !LDEV.it[e.id]) return ldvLotRaison(e);
  if (e.off)
    try {
      return e.off() || '';
    } catch (_) {
      return 'pas ici';
    }
  return '';
}
function ldvLotRaison(e) {
  const p = e.id.split(':')[0],
    T = LDEV_LOTS.find(T => T.p.includes(p));
  if (!T) return e.sans || 'pas ici';
  if (!vieIci()) return 'sur ton île d’essai';
  const v = LDEV.it['vie:l1'];
  if (T.k !== 'vie' && !(v && ldvSw(v.txt) && ldvSw(v.txt).oui)) return 'allume « La vie du village » dans Technique';
  if (!ldvLotOui(T)) return 'allume « ' + T.nom + ' » dans Technique';
  return e.sans || 'pas encore à ce moment du jeu';
}
// un bouton du catalogue : action, ou interrupteur montré en bouton (favoris, recherche)
function ldvBouton(e, o) {
  o = o || {};
  const off = ldvOff(e),
    nom = ldvNom(e);
  if (e.sw) {
    const oui = ldvOui(e);
    return ldvB(e.id, nom + ' : ' + (oui ? 'oui' : 'non'), Object.assign({ on: oui, off }, o));
  }
  return ldvB(e.id, nom, Object.assign({ on: !!(e.on && e.on()), off }, o));
}
const ldvVu = e => !e.seul || !!LDEV.it[e.id];

// ---- les pages
function ldevPageOng(o) {
  const E = ldevCat().filter(e => e.o === o && ldvVu(e)),
    rubs = [...new Set(E.map(e => e.r))];
  let h = '';
  for (const r of rubs) {
    if (r === 'Zone rouge') continue;
    const R = E.filter(e => e.r === r),
      act = R.filter(e => !e.sw),
      sws = R.filter(e => e.sw);
    if (act.some(e => e.vis))
      h += ldvR(r, `<div class="ldv-c ldv-past">${act.map(e => ldvBouton(e, { cls: 'dv-past' })).join('')}</div>`);
    else h += ldvR(r, act.map(e => ldvBouton(e)).join(''));
    h += sws
      .map((e, i) =>
        ldvL(
          i || act.length ? '' : r,
          ldvNom(e),
          e.sous || '',
          ldvI(e.id, ldvOui(e), { off: ldvOff(e) }) + (e.fl && ldvOui(e) ? ldvFl('data-p', e.fl) : '')
        )
      )
      .join('');
  }
  if (o === 'tq') {
    h += `<div class="ldv-st">Îles d’essai</div>` + essaiDevHtml();
    if (dvChef()) h += `<div class="ldv-st">Joueurs sur l’île</div>` + ldevPageJou();
  }
  const rouge = E.filter(e => e.r === 'Zone rouge');
  if (rouge.length) h += ldvZone(ldvR('Effacer', rouge.map(e => ldvBouton(e)).join(''), 'ldv-rge'));
  return h;
}
// une tuile des Favoris : grosse, avec son icône
function ldvTuile(e) {
  const off = ldvOff(e),
    nom = ldvNom(e),
    sw = !!e.sw,
    oui = sw && ldvOui(e),
    on = sw ? oui : !!(e.on && e.on());
  return `<button class="dv dv-fv${on ? ' on' : ''}${off ? ' dv-off' : ''}" data-a="${ldvEsc(e.id)}"${off ? ' disabled' : ''}><i>${off ? '🔒' : e.ic || '•'}</i><b>${ldvEsc(nom)}</b>${
    off ? `<small>${ldvEsc(off)}</small>` : sw ? `<small>${oui ? 'oui' : 'non'}</small>` : ''
  }</button>`;
}
const ldvFavs = () =>
  (Array.isArray(save.devFav) ? save.devFav : LDEV_FAV0).filter(a => typeof a === 'string' && ldvCatId(a));
function ldvHeure(t) {
  const d = new Date(t),
    j = new Date().toDateString() === d.toDateString();
  return (
    (j ? '' : d.getDate() + '/' + (d.getMonth() + 1) + ' ') +
    String(d.getHours()).padStart(2, '0') +
    ' h ' +
    String(d.getMinutes()).padStart(2, '0')
  );
}
function ldevPageFav() {
  let h = '';
  if (ldvRetourIci()) {
    const R = ldvRetourLire();
    h += `<div class="ldv-l ldv-rtr"><b class="ldv-cap">↶ Retour</b><div class="ldv-t"><small>${
      R
        ? 'ton île comme à ' + ldvHeure(R.t) + ', avant tes tests'
        : 'il se prend tout seul au premier bouton qui change ton île'
    }</small></div><div class="ldv-c">${R ? ldvB('retour', 'Revenir', { cls: 'dv-jaune' }) : ''}${ldvB('retour:neuf', 'Nouveau point')}</div></div>`;
  }
  h +=
    `<div class="ldv-st">États du jeu, en un appui</div><div class="ldv-etats">` +
    LDEV_ETATS.map(([k]) => ldvTuile(ldvCatId('etat:' + k)).replace('dv dv-fv', 'dv dv-fv dv-etat')).join('') +
    `</div>`;
  const F = ldvFavs();
  h +=
    `<div class="ldv-st">Mes favoris</div>` +
    (F.length
      ? `<div class="ldv-fav">${F.map(a => ldvTuile(ldvCatId(a))).join('')}</div>`
      : `<p class="ldv-note">Appui long sur un bouton du menu : il vient ici (8 au plus).</p>`);
  const R = (save.devRec || []).filter(a => typeof a === 'string' && ldvCatId(a) && !F.includes(a)).slice(0, 6);
  if (R.length) h += ldvR('Derniers boutons', R.map(a => ldvBouton(ldvCatId(a))).join(''));
  return h;
}
// la recherche : le nom, la rubrique et quelques mots, sans accents ni majuscules ; dans tous les onglets
function ldevTrouve(q) {
  const m = ldvNorm(q).split(/\s+/).filter(Boolean);
  return ldevCat().filter(e => {
    if (!ldvVu(e)) return false;
    const T = LDEV_ONG.find(x => x[0] === e.o),
      s = ldvNorm([ldvNom(e), e.r, e.mots || '', T[2]].join(' '));
    return m.every(w => s.includes(w));
  });
}
function ldevPageQ(q) {
  const L = ldevTrouve(q),
    F = ldvFavs();
  return {
    titre: 'Recherche',
    pas: L.length + ' bouton' + (L.length > 1 ? 's' : ''),
    corps: L.length
      ? `<div class="ldv-res">${L.map(e =>
          ldvBouton(e, {
            pre: F.includes(e.id) ? '★ ' : '',
            small: LDEV_ONG.find(x => x[0] === e.o)[2] + ' › ' + e.r,
            cls: 'dv-res'
          })
        ).join('')}</div>`
      : `<p class="ldv-note">Aucun bouton pour « ${ldvEsc(q)} ».</p>`
  };
}
function ldevPageRn() {
  const rn = ldevCol(rnDevHtml).filter(x => !['rn:r', 'rn:mom', 'rn:panne'].includes(x.id));
  return {
    titre: 'Nouveau rendu',
    retour: 1,
    corps:
      rn
        .filter(x => ldvSw(x.txt))
        .map(x => ldvL('', ldvSw(x.txt).nom, '', ldvI(x.id, ldvSw(x.txt).oui)))
        .join('') +
      ldvR(
        'Outils',
        rn
          .filter(x => !ldvSw(x.txt))
          .map(x => ldvB(x.id, ldvLab(x.txt), { on: x.on }))
          .join('')
      )
  };
}
// ---- les joueurs sur l'île (croquis 8, chef de l'île seulement) : dans Technique
function ldevJoueurs() {
  const L = [],
    f = LN.av || {};
  for (const o of LN.list || []) {
    if (o.me || !o.peer) continue;
    const a = f[o.peer];
    L.push({
      peer: o.peer,
      nm: o.nm || EL[o.el].hero,
      here: !!o.here,
      st: o.st,
      d: a ? Math.hypot(a.x - LB.x, a.z - LB.z) : null,
      faux: o.peer === 'faux'
    });
  }
  return L;
}
function ldevPageJou() {
  const J = (LDEV.jl = ldevJoueurs()),
    dv = (DVJ && DVJ.dev) || [];
  return J.length
    ? J.map((j, i) => {
        const part = typeof jeuEnPartie === 'function' && jeuEnPartie(j.st),
          off = part ? 'en partie' : j.here ? '' : 'arrive…',
          c = CHARTE.CREW[(i + 1) % CHARTE.CREW.length];
        return `<div class="ldv-l ldv-jou"><i class="ldv-pt" style="background:${c}"></i><div class="ldv-t"><b>${ldvEsc(j.nm)}</b><small>${ldvEsc(
          (j.d != null ? Math.round(j.d) + ' m · ' : '') + (part || (j.here ? 'sur l’île' : 'arrive…'))
        )}</small></div><div class="ldv-c">${ldvB('jou:va:' + i, 'Aller vers lui', { off })}${ldvB('jou:viens:' + i, 'Le faire venir', { off })}</div><span class="ldv-dvl">DEV</span>${ldvI(
          'jou:dev:' + i,
          dv.includes(j.peer)
        )}</div>`;
      }).join('')
    : `<p class="ldv-note">Personne d’autre sur l’île. Pour voir : « Simuler un pote sur l’île », plus haut.</p>`;
}
function ldevPage(o) {
  if (o === 'tq' && LDEV.sous === 'rn') return ldevPageRn();
  const T = LDEV_ONG.find(x => x[0] === o);
  return { titre: T[2], pas: T[3], corps: o === 'fav' ? ldevPageFav() : ldevPageOng(o) };
}
// toutes les pages (la liste des tests) : les onglets et le détail du rendu
function ldevToutesPages() {
  const s = LDEV.sous,
    H = [];
  ldevAnnonce();
  LDEV.sous = '';
  for (const [o] of LDEV_ONG) H.push(ldevPage(o).corps);
  LDEV.sous = 'rn';
  H.push(ldevPage('tq').corps);
  LDEV.sous = s;
  return H;
}
// (tests) tous les data-a du menu, toutes pages comprises
function ldevIds() {
  const s = new Set();
  for (const h of ldevToutesPages())
    for (const m of h.matchAll(/data-a="([^"]+)"/g)) s.add(m[1].replace(/&amp;/g, '&'));
  s.add('off');
  return [...s];
}
function ldevOng() {
  const o = save.devOng;
  return LDEV_ONG.some(x => x[0] === o) ? o : 'fav';
}
// (le bouton DEV de l'écran) le menu s'ouvre sur les Favoris
function ldevOuvrir() {
  save.devOng = 'fav';
  LDEV.sous = LDEV.q = LDEV.arm = '';
  ldevDraw();
}
function ldevDraw() {
  const P = $('lDevP');
  P.classList.add('ldv');
  ldevAnnonce();
  const o = ldevOng(),
    lots = LDEV_LOTS.filter(T => T.sw.some(s => LDEV.it[s])),
    bad = k =>
      k === 'tq' && lots.length ? `<em class="ldv-bd">${lots.filter(ldvLotOui).length}/${lots.length}</em>` : '';
  P.innerHTML =
    `<nav class="ldv-nav"><div class="ldv-mt">Menu <b>DEV</b></div>` +
    LDEV_ONG.map(
      ([k, ic, nom]) =>
        `<button class="ldv-o${k === o && !LDEV.q.trim() ? ' on' : ''}" data-o="${k}"><i>${ic}</i>${nom}${bad(k)}</button>`
    ).join('') +
    `<button class="dv ldv-off" data-a="off">Quitter le mode dev</button></nav>` +
    `<section class="ldv-pg"><header class="ldv-h"></header><label class="ldv-q"><span>🔍</span><input type="search" placeholder="Chercher un bouton…" autocomplete="off" value="${ldvEsc(LDEV.q)}"></label><div class="ldv-corps"></div></section>`;
  for (const b of P.querySelectorAll('nav [data-o]'))
    b.onclick = () => {
      save.devOng = b.dataset.o;
      LDEV.sous = LDEV.q = LDEV.arm = '';
      persist();
      ldevDraw();
    };
  ldvLier(P.querySelector('nav [data-a]'));
  const inp = P.querySelector('.ldv-q input');
  inp.oninput = () => {
    LDEV.q = inp.value;
    for (const b of P.querySelectorAll('nav [data-o]')) b.classList.toggle('on', b.dataset.o === o && !LDEV.q.trim());
    ldevCorps();
  };
  ldevCorps();
}
// l'en-tête et la page (la recherche ne refait que ça : le champ garde la main)
function ldevCorps() {
  const P = $('lDevP');
  if (!P.querySelector('.ldv-corps')) return ldevDraw(); // le panneau n'est pas encore dessiné
  const q = LDEV.q.trim(),
    pg = q ? ldevPageQ(q) : ldevPage(ldevOng());
  P.querySelector('.ldv-h').innerHTML =
    `${pg.retour ? `<button class="ldv-ret" data-r="1" aria-label="revenir">‹</button>` : ''}<h2>${ldvEsc(pg.titre)}</h2>${
      pg.pas ? `<span class="ldv-pas">${ldvEsc(pg.pas)}</span>` : ''
    }<button class="dv ldv-x" data-a="x" aria-label="fermer">✕</button>`;
  const C = P.querySelector('.ldv-corps');
  C.innerHTML = pg.corps;
  for (const R of [P.querySelector('.ldv-h'), C]) {
    for (const b of R.querySelectorAll('[data-p]'))
      b.onclick = () => {
        LDEV.sous = b.dataset.p;
        ldevCorps();
      };
    for (const b of R.querySelectorAll('[data-r]'))
      b.onclick = () => {
        LDEV.sous = '';
        ldevCorps();
      };
    for (const b of R.querySelectorAll('[data-a]')) ldvLier(b);
  }
  essaiDevLier();
}
// un appui : l'action ; un appui long (0,55 s) : dans les favoris, ou en sort
function ldvLier(b) {
  if (!b) return;
  let t = 0;
  b.onpointerdown = () => {
    clearTimeout(t);
    LDEV.lpFait = false;
    t = setTimeout(() => {
      LDEV.lpFait = true;
      ldvFavBascule(b.dataset.a);
    }, 550);
  };
  b.onpointerup = b.onpointerleave = b.onpointercancel = () => clearTimeout(t);
  b.oncontextmenu = e => e.preventDefault();
  b.onclick = () => {
    if (LDEV.lpFait) return (LDEV.lpFait = false);
    ldevClic(b.dataset.a);
  };
}
function ldvFavBascule(a) {
  const e = ldvCatId(a);
  if (!e || e.o === 'fav') return toast('Ce bouton ne va pas dans les favoris');
  const F = ldvFavs().slice(),
    i = F.indexOf(a);
  if (i >= 0) F.splice(i, 1);
  else if (F.length >= 8) return toast('Huit favoris au plus : appui long sur un favori pour le retirer');
  else F.push(a);
  save.devFav = F;
  persist();
  toast(i >= 0 ? 'Retiré des favoris : ' + ldvNom(e) : '★ Dans les favoris : ' + ldvNom(e));
  ldevCorps();
}
// les boutons qui ne changent pas l'île (pas de point de retour pour eux)
const ldvSansChange = a =>
  /^(x|off|home|gate|va:|vit:|fly|clip|jou:|charte|salon|rn:|rflou|pks|ecran:|retour|mom:|faux|pote|celsim|sim5|pal|photo|etat:)/.test(
    a
  );
// un appui : le rouge demande un second appui (4 s), puis l'action, puis les derniers boutons
function ldevClic(a) {
  if (!a || ldvAilleurs(a)) return;
  if (ldvRouge(a) && LDEV.arm !== a) {
    LDEV.arm = a;
    LDEV.armT = performance.now();
    ldevCorps();
    setTimeout(() => {
      if (LDEV.arm === a && performance.now() - LDEV.armT >= 3900) {
        LDEV.arm = '';
        if (!$('lDevP').hidden && save.dev) ldevCorps();
      }
    }, 4000);
    return;
  }
  LDEV.arm = '';
  const e = ldvCatId(a);
  if (e && e.o !== 'fav') save.devRec = [a].concat((save.devRec || []).filter(r => r !== a)).slice(0, 6);
  if (!ldvSansChange(a)) ldvRetourPrendre();
  if (a.startsWith('etat:')) return ldevEtat(a.slice(5));
  ldevAct(a);
}

// ---- A. le point de retour : une copie de la sauvegarde, sur le téléphone (clé à part), sur son île d'essai à soi seulement ; un seul, le plus récent
const LDV_RCLE = 'ile5-retour';
function ldvRetourIci() {
  try {
    const e = window.ESSAI && ESSAI.essai();
    return !!(e && e.sorte === 'mien') && !VISIT.on && !LN.devPrete;
  } catch (_) {
    return false;
  }
}
function ldvRetourLire() {
  try {
    const R = JSON.parse(localStorage.getItem(LDV_RCLE) || 'null'),
      e = ESSAI.essai();
    return R && e && R.id === e.id && typeof R.s === 'string' ? R : null;
  } catch (_) {
    return null;
  }
}
// au premier bouton qui change quelque chose (une fois par page), ou « Nouveau point de retour »
function ldvRetourPrendre(force) {
  if ((LDEV.pris && !force) || !ldvRetourIci() || window.__palApercu || window.__bascule) return false;
  persist();
  const R = {
    id: ESSAI.essai().id,
    t: Date.now(),
    s: localStorage.getItem('ile5-save'),
    d: localStorage.getItem('dernier-toit-v1')
  };
  if (!R.s) return false;
  try {
    localStorage.setItem(LDV_RCLE, JSON.stringify(R));
  } catch (_) {
    toast('Pas de place pour le point de retour');
    return false;
  }
  LDEV.pris = true;
  ldvBarreMaj();
  return true;
}
// une copie de la sauvegarde, prête à revenir : le mode DEV d'aujourd'hui reste, et une île publiée repart au serveur ; null si elle est abîmée
function ldvCopieLue(t) {
  let s;
  try {
    s = JSON.parse(t);
  } catch (_) {
    return null;
  }
  for (const k of ['dev', 'devOk', 'devOpt', 'devFav', 'devRec', 'devOng', 'devEcran'])
    if (save[k] !== undefined) s[k] = save[k];
    else delete s[k];
  if (ESSAI.essai().code) s.monSync = 'retour';
  return s;
}
// (lobby/paliers.js : palRendre) la copie t devient la sauvegarde ; la page est à recharger
function ldvRemettre(t) {
  const s = ldvCopieLue(t);
  if (!s) return;
  window.__bascule = true;
  try {
    localStorage.setItem('ile5-save', JSON.stringify(s));
  } catch (_) {}
}
// « Retour » : la copie redevient la sauvegarde, puis la page se recharge (comme ESSAI.aller). Coupé au milieu : interface/bascule.js finit au chargement (R.go).
// Le mode DEV d'aujourd'hui reste (dev, favoris, réglages de l'écran) ; une île publiée : la sauvegarde remise part au serveur comme un changement à soi (monSync).
function ldvRetour() {
  const R = ldvRetourLire();
  if (!R || !ldvRetourIci() || window.__bascule) return toast('Pas de point de retour');
  const s = ldvCopieLue(R.s);
  if (!s) return toast('Le point de retour est abîmé');
  window.__bascule = true; // plus rien n'écrit la sauvegarde d'ici au rechargement
  R.go = 1;
  R.s2 = JSON.stringify(s);
  try {
    localStorage.setItem(LDV_RCLE, JSON.stringify(R));
    localStorage.setItem('ile5-save', R.s2);
    if (R.d == null) localStorage.removeItem('dernier-toit-v1');
    else localStorage.setItem('dernier-toit-v1', R.d);
    delete R.go;
    delete R.s2;
    localStorage.setItem(LDV_RCLE, JSON.stringify(R));
  } catch (_) {}
  if (!window.__sansRecharger) location.reload();
  return true;
}
// ---- B. un état du jeu : le point de retour, puis la recette
function ldevEtat(k) {
  const E = LDEV_ETATS.find(x => x[0] === k);
  if (!E || !ldvRetourIci()) return;
  ldvRetourPrendre();
  for (const s of E[3])
    try {
      ldevAnnonce();
      if (s[0] === '+') {
        const e = ldvCatId(s.slice(1));
        if (e && !ldvOui(e)) ldevAct(s.slice(1), true);
      } else ldevAct(s, true);
    } catch (err) {
      console.error(err);
    }
  $('lDevP').hidden = true;
  persist();
  syncHeroes();
  lobSync();
  toast(E[1] + ' ' + E[2]);
}
// ---- les lieux d'« Aller » : [x, z, yaw], ou la raison s'il n'est pas sur l'île
function ldvLieu(k) {
  const devant = B => [B.x + Math.sin(B.r) * (rOf(B) + 3), B.z + Math.cos(B.r) * (rOf(B) + 3), B.r + Math.PI];
  if (k === 'maison' || k === 'hall' || k === 'mine') {
    const B = save.vil.find(o => o.t === k && !o.o);
    return B
      ? devant(B)
      : { maison: 'pas de maison sur l’île', hall: 'pas de Hall sur l’île', mine: 'pas de Mine sur l’île' }[k];
  }
  if (k === 'place')
    return planGOn()
      ? [PLANG_PLACE[0], PLANG_PLACE[1] - (typeof PGV_FONT === 'number' ? 2.4 * PGV_FONT + 3 : 0), Math.PI]
      : 'l’île au niveau 6 seulement';
  if (k === 'casc') {
    const C = typeof IPC !== 'undefined' && IPC;
    return C ? [C.x - C.fx * 24, C.z - C.fz * 24, Math.atan2(-C.fx, -C.fz)] : 'île d’essai, packs, niveau 5 et plus';
  }
  if (k === 'port' || k === 'colisee') {
    if (!planGOn()) return 'l’île au niveau 6 seulement';
    const S = typeof l3Site === 'function' ? l3Site(k) : null;
    if (!S) return 'allume « Les bâtiments des places » dans Technique';
    const d = (S.R || 20) + 4;
    return [S.x + Math.sin(S.ry || 0) * d, S.z + Math.cos(S.ry || 0) * d, (S.ry || 0) + Math.PI];
  }
  if (k === 'sommet') {
    let m = [0, 0, -1e9];
    for (let x = -RI; x <= RI; x += 6)
      for (let z = -RI; z <= RI; z += 6)
        if (Math.hypot(x, z) < RI - 8) {
          const h = hAt(x, z);
          if (h > m[2]) m = [x, z, h];
        }
    return [m[0], m[1], Math.atan2(m[0], m[1])]; // (LB.yaw : le regard va vers -sin, -cos) tourné vers le centre de l'île
  }
  if (k === 'toit' || k === 'ile') return LGAMES.some(g => g.id === k) ? [0, 0, 0] : 'pas de portail sur l’île';
  return 'pas ici';
}
function ldvVa(k) {
  const p = ldvLieu(k);
  if (typeof p === 'string') return toast(p);
  $('lDevP').hidden = true;
  if (k === 'toit' || k === 'ile') return lobSpawn(k);
  LB.x = p[0];
  LB.z = p[1];
  LB.yaw = p[2];
  LB.pitch = 0;
  LB.y = walkAt(p[0], p[1], 1e9);
  LB.vy = 0;
}
// ---- C. la barre DEV à l'écran (Retour, Téléporter, Tout au max, Photo) ; D. le compteur est celui des packs (pksCompteur), allumé par « Compteur à l'écran »
function ldvBarre() {
  let d = $('ldvBarre');
  if (d) return d;
  d = document.createElement('div');
  d.id = 'ldvBarre';
  d.innerHTML =
    '<div class="ldvb-tp" hidden></div><b>DEV</b><div class="ldvb-r">' +
    [
      ['retour', '↶', 'Retour'],
      ['tp', '➜', 'Téléporter'],
      ['bmax', '🏗️', 'Tout au max'],
      ['photo', '📸', 'Photo']
    ]
      .map(([a, ic, n]) => `<button data-b="${a}"><i>${ic}</i>${n}</button>`)
      .join('') +
    '</div>';
  $('hudIn').appendChild(d);
  d.onclick = ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    const tp = d.querySelector('.ldvb-tp');
    if (b.dataset.b === 'tp') {
      tp.hidden = !tp.hidden;
      if (!tp.hidden) {
        ldevAnnonce();
        tp.innerHTML = ldevCat()
          .filter(e => e.o === 'va' && !e.sw && /^(Chez moi|Lieux|Jeux)$/.test(e.r))
          .map(e => ldvBouton(e))
          .join('');
      }
      return;
    }
    tp.hidden = true;
    ldevClic(b.dataset.b || b.dataset.a);
  };
  return d;
}
function ldvBarreMaj() {
  const d = $('ldvBarre');
  if (!d) return;
  const r = d.querySelector('[data-b=retour]'),
    m = d.querySelector('[data-b=bmax]');
  r.disabled = !(ldvRetourIci() && ldvRetourLire());
  m.disabled = ldvAilleurs('bmax');
}
// (la boucle du lobby, à chaque image) montrer ou cacher la barre (le compteur, lui, est pksCompteur : lobby/packs.js)
function ldvEcran() {
  const E = ldvE(),
    vu = !!save.dev && LB.on && !(typeof lobOv === 'function' && lobOv()),
    b = vu && E.barre !== false && $('lDevP').hidden && !(ROUE.R && ROUE.R.ouverte()); // (V25.6) pas par-dessus la roue ouverte
  if (b !== LDEV.bv) {
    LDEV.bv = b;
    const d = ldvBarre();
    d.classList.toggle('vu', b);
    if (b) ldvBarreMaj();
    else d.querySelector('.ldvb-tp').hidden = true;
  }
}
// la photo de l'écran (la scène 3D) : partagée (navigator.share), sinon téléchargée. Tout dans l'appui : l'iPhone ne partage que pendant un geste.
function ldvPhoto() {
  try {
    if (typeof rnRendre === 'function') rnRendre(0);
    else renderer.render(lob, lcam);
  } catch (_) {}
  let url = '';
  try {
    url = renderer.domElement.toDataURL('image/jpeg', 0.92);
  } catch (_) {}
  if (!/^data:image\/jpeg/.test(url)) return toast('Pas de photo');
  const bin = atob(url.split(',')[1]),
    u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const nom = 'abtest-' + new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-') + '.jpg',
    f = typeof File === 'function' ? new File([u], nom, { type: 'image/jpeg' }) : null;
  LDEV.photoT = Date.now();
  if (f && navigator.canShare && navigator.share && navigator.canShare({ files: [f] })) {
    navigator.share({ files: [f], title: 'Abtest' }).catch(() => {});
    return true;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([u], { type: 'image/jpeg' }));
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('📸 Photo enregistrée');
  return true;
}

function ldevAct(a, sans) {
  if (ldvAilleurs(a)) return; // (V18.6) pas sur l'île d'un autre (sauf DEV prêté par le chef)
  if (a === 'raz') return razOuvrir(); // (îles d'essai) la double confirmation, lobby/raz.js
  if (a === 'charte') return charteVoir(); // (V21.3) la planche de la charte du pivert
  if (a === 'retour') return ldvRetour();
  if (a === 'photo') {
    $('lDevP').hidden = true;
    return ldvPhoto();
  }
  if (a === 'x') {
    $('lDevP').hidden = true;
    return;
  }
  if (a === 'fly') {
    dev.fly = !dev.fly;
    devKeep();
  } else if (a === 'clip') ldev.clip = !ldev.clip;
  else if (/^vit:[124]$/.test(a)) {
    ldev.vit = +a[4];
    toast('Vitesse ×' + ldev.vit);
  } else if (a === 'faux') LN.faux = !LN.faux;
  else if (a === 'rflou')
    ROUE.flou = !ROUE.flou; // (V21.4) si le flou rame sur iPhone : le voile brun sans flou
  else if (a === 'retour:neuf')
    toast(ldvRetourPrendre(true) ? 'Nouveau point de retour : ton île telle qu’elle est' : 'Pas ici');
  else if (a === 'ecran:barre' || a === 'ecran:fps') {
    const E = Object.assign({}, ldvE()),
      k = a.slice(6);
    E[k] = k === 'barre' ? E.barre === false : !E.fps;
    save.devEcran = E;
  } else if (a.startsWith('va:')) {
    ldvVa(a.slice(3));
  } else if (a.startsWith('mom:')) {
    // (Temps) le moment du jour, comme l'outil « Moment » du nouveau rendu (rnOpts().mom, gardé sur le téléphone)
    const o = rnOpts();
    o.mom = a.slice(4);
    try {
      localStorage.setItem(RN_CLE, JSON.stringify(o));
    } catch (_) {}
    toast('Moment : ' + RN_MOMNOM[o.mom]);
  } else if (a === 'sw:quetes' || a === 'sw:bat') {
    // un interrupteur pour deux lots : tout éteint s'ils sont allumés, sinon on allume celui qui ne l'est pas
    const T = LDEV_LOTS.find(T => 'sw:' + T.k === a),
      oui = ldvLotOui(T);
    for (const s of T.sw) {
      const it = LDEV.it[s];
      if (it && ldvSw(it.txt) && ldvSw(it.txt).oui === oui) ldevAct(s, true);
    }
    ldevAnnonce();
  } else if (a === 'chfin') {
    // tout ce qui attend se termine : les chantiers, ceux des places (Moulin, Serre, bâtiments qui s'ouvrent), le repos, les œufs, l'entraînement
    const n = chanToutFinir();
    if (typeof lbDev === 'function') lbDev('lb:finir');
    l3Dev('l3:finir');
    toast(
      n ? n + ' chantier' + (n > 1 ? 's' : '') + ' fini' + (n > 1 ? 's' : '') + ', et les places' : 'Tout est fini'
    );
  } else if (a === 'jour') {
    // le jour suivant : les gestes du jour et le Marché (lot B), le stock du marchand ambulant (lot 3)
    if (typeof lbDev === 'function') lbDev('lb:jour');
    l3Dev('l3:jour');
    toast('Jour suivant');
  } else if (typeof laDev === 'function' && laDev(a)) {
    /* (lot A) */
  } else if (typeof lbDev === 'function' && lbDev(a)) {
    /* (lot B) */
  } else if (typeof lcDev === 'function' && lcDev(a)) {
    /* (lot C) */
  } else if (typeof ldDev === 'function' && ldDev(a)) {
    /* (lot D) */
  } else if (vieDev(a)) {
    // (le livre, lot 1) lobby/vie-village.js
  } else if (l5Dev(a)) {
    // (le livre, lot 5) lobby/expe.js
  } else if (l4Dev(a)) {
    // (le livre, lot 4) lobby/perso.js
  } else if (l3Dev(a)) {
    // (le livre, lot 3) lobby/bientot.js
  } else if (qtDev(a)) {
    // (le livre, lot 2) lobby/quetes.js
  } else if (rnDev(a)) {
    // (nouveau rendu) lobby/rendu.js
  } else if (palDev(a))
    return; // (V19.20) lobby/paliers.js
  else if (a === 'pks')
    packsBascule(); // (socle des packs) lobby/packs.js
  else if (a === 'pote') {
    CREW.simPote = CREW.simPote ? '' : CREW.on ? CREW.code : VISIT.on ? '' : 'moi';
    LN.faux = !!CREW.simPote;
    toast(CREW.simPote ? 'Un pote (simulé) est sur l’île' : 'Le pote simulé est parti');
  } else if (a === 'celsim') {
    CREW.simCel = !CREW.simCel;
    crewPalais(true);
    toast(CREW.simCel ? 'Ton île est un crew (sans réseau, pour voir)' : 'Ton île est redevenue seule (sans réseau)');
  } else if (a === 'sim5') {
    const t = Date.now();
    CREW.simMembres = CREW.simMembres
      ? null
      : LDEV_SIM.map((nom, i) => ({ u: 'sim' + (i + 1), nom, depuis: t - (LDEV_SIM.length - i) * 864e5 }));
    crewPalais(true);
    toast(CREW.simMembres ? '5 membres simulés : le palais a 6 étages' : 'Plus de membres simulés');
  } else if (a === 'salon') {
    $('lDevP').hidden = true;
    netOpen();
    return;
  } else if (a === 'hv') {
    for (const k in HV) {
      const o = hvB(k);
      if (o) save.hv.s[k] = hvCap(k, lvOf(o));
    }
    toast('Récoltes remplies');
  } else if (a === 'mat') {
    // (ressources) sur une île de crew d'au moins 2 : dans la caisse, comme un vrai gain (matGagner ne regarde pas le mode dev)
    const o = {};
    for (const m of MATK) o[m] = 20000;
    matGagner(o);
    toast('+20 000 de chaque matériau');
  } else if (ldevJou(a)) {
    // les joueurs sur l'île (Technique), et « Sur la carte » (Aller)
  } else if (a === 'gold') {
    save.gold += 100000;
    toast('+100 000 or');
  } else if (a === 'remplir') {
    // or, matériaux, éclats de chaque héros, renom
    save.gold += 100000;
    const o = {};
    for (const m of MATK) o[m] = 20000;
    matGagner(o);
    for (const e of HEROS) save.sh[e] = (save.sh[e] || 0) + 20000;
    save.qd += 20;
    toast('Tout est rempli : or, matériaux, éclats, renom');
  } else if (a === 'beb') {
    // (ressources) une bande de bébés dragons tout de suite (chez soi seulement)
    bebVenir();
    toast('Une bande de bébés dragons arrive');
  } else if (a === 'ren') {
    save.qd += 20;
    toast('+200 renom');
  } else if (a === 'bmax') {
    // (V25.4) tout construire : les bâtiments posés et ceux des places, chantiers finis (lobby/essais.js) ; pendant un aperçu des paliers, ceux du niveau montré (rien n'est gardé)
    chanToutFinir();
    toutAuMax();
    ilCheck();
    persist();
    toast('Tout est construit au niveau max' + (window.__palApercu ? ' (aperçu : rien n’est gardé)' : ''));
  } else if (a === 'evo') {
    // (géants) le Hall monte d'un niveau, chantier fini : l'évolution suit (ilCheck) et le village s'écarte
    const H = save.vil.find(o => o.t === 'hall' && !o.o);
    if (!H || lvOf(H) >= (CAT.hall.mx || 6)) toast(H ? 'Le Hall est au niveau maximum' : 'Pas de Hall sur l’île');
    else {
      H.l = lvOf(H) + 1;
      delete H.ch;
      vilRe(H);
      toast('Évolution ' + H.l);
    }
  } else if (a === 'btout') {
    // (géants) chaque bâtiment monte d'un niveau sans dépasser celui du Hall ; ceux qui touchent un voisin le font reculer
    const hl = bLv('hall');
    let n = 0;
    for (const o of save.vil)
      if (CAT[o.t].up && !o.o && o.t !== 'hall' && lvOf(o) < Math.min(hl, CAT[o.t].mx || 3)) {
        o.l = lvOf(o) + 1;
        delete o.ch;
        vilRe(o);
        n++;
      }
    const r = vilEcarte(save.evo || 1, save.evo || 1);
    vilMsgInv(r.n);
    toast(
      n
        ? n + ' bâtiment' + (n > 1 ? 's' : '') + ' monté' + (n > 1 ? 's' : '') + ' d’un niveau'
        : 'Tous au niveau du Hall'
    );
  } else if (a === 'demoniv') {
    vilDemo(null, false, true);
    lobSpawn();
    toast("Village d'exemple au niveau de l'île");
  } else if (a === 'rangerG') {
    const r = planGRanger(true);
    vilMsgInv(r.n);
    toast(r.ok ? 'Le village est rangé au plan du village' : 'Seulement sur la grande île au niveau 6');
  } else if (a === 'avantG') {
    const r = planGAvant();
    if (r) vilMsgInv(r.n);
    toast(r ? 'Le village est revenu comme avant' : 'Rien à remettre');
  } else if (a === 'inv5') {
    for (const k of ['lanterne', 'fleurs', 'arbre', 'statue', 'fontaine']) invAjoute(k);
    toast('5 décors dans l’inventaire');
  } else if (a === 'sh') {
    for (const e of HEROS) save.sh[e] = (save.sh[e] || 0) + 20000;
    toast('+20 000 éclats à chaque héros');
  } else if (a === 'loot') {
    for (const L of LOOT) save.loot[L[0]] = save.loot[L[0]] || 1;
    for (const e of HEROS) save.loot['etoile_' + e] = 1;
    toast('Tout le butin est au musée');
  } else if (a === 'loot:vide') {
    save.loot = {};
    toast('Musée vidé');
  } else if (a === 'wmax') {
    armNodes(tWeap).forEach(n => (save.wl[tWeap][n.id] = n.max));
    ET.nodes.forEach(n => (save.we[n.id] = n.max));
    toast(WT[tWeap].title + ' et élément des balles au maximum');
  } else if (a === 'wmaxT') {
    for (const w of ARMES) {
      if (!save.wl[w] || typeof save.wl[w] !== 'object') save.wl[w] = {};
      armNodes(w).forEach(n => (save.wl[w][n.id] = n.max));
    }
    ET.nodes.forEach(n => (save.we[n.id] = n.max));
    toast('Toutes les armes au maximum');
  } else if (a === 'hmax') {
    for (const h of HEROS) {
      if (!save.hl[h] || typeof save.hl[h] !== 'object') save.hl[h] = {};
      HT[h].nodes.forEach(n => (save.hl[h][n.id] = n.max));
    }
    toast('Tous les héros au maximum');
  } else if (a === 'zero') {
    for (const w in WT) save.wl[w] = {};
    save.we = {};
    for (const e of HEROS) save.hl[e] = {};
    toast('Arbres des héros et des armes remis à zéro');
  } else if (a === 'demo') {
    vilDemo();
    lobSpawn();
    toast("Village d'exemple installé");
  } else if (a === 'clear') {
    vilClear();
    toast('Île vidée');
  } else if (a === 'il:annul') {
    if (ilezDer()) ileAnnuler();
  } else if (a.startsWith('il:')) {
    ileFaire(a.slice(3));
  } else if (a === 'flat') {
    TH.fill(0);
    terrDraw();
    terrSave();
    vilGround();
    toast('Relief aplani');
  } else if (a === 'home') {
    if (hasB('maison')) {
      $('lDevP').hidden = true;
      lobSpawn('maison'); // (V21.6) devant le Palais, même au plan G (sinon on arrive sur la Grand-Place)
    } else toast("Pas de maison sur l'île");
  } else if (a === 'gate') {
    $('lDevP').hidden = true;
    lobSpawn('game');
  } else if (a === 'off') {
    save.dev = false;
    ldev.vit = 1;
    ldev.clip = false;
    LN.faux = false;
    CREW.simPote = '';
    $('lDevP').hidden = true;
    if (LN.devPrete) dvRendre(); // un DEV prêté : on le rend
  }
  if (sans) return;
  persist();
  syncHeroes();
  lobSync();
  if (save.dev && !$('lDevP').hidden) ldevDraw();
}
// (V21.3) la page DEV « La charte du pivert » : la planche de commun/charte.js, en plein écran, « ✕ » pour fermer
function charteVoir() {
  $('lDevP').hidden = true;
  let d = $('pvPlanche');
  if (!d) {
    d = document.createElement('div');
    d.id = 'pvPlanche';
    d.style.cssText = 'position:fixed;inset:0;z-index:90;overflow:auto;-webkit-overflow-scrolling:touch';
    document.body.appendChild(d);
  }
  d.innerHTML =
    CHARTE.planche() +
    '<button class="pv-btn neutre" data-a="pvx" style="position:fixed;top:14px;right:16px;min-height:40px;padding:4px 16px">Fermer ✕</button>';
  d.hidden = false;
  d.querySelector('[data-a=pvx]').onclick = () => (d.hidden = true);
}

// ---- (menu en onglets) Joueurs : aller vers un joueur, le faire venir, lui donner le DEV (chef de l'île seulement) ----
// Réseau : un champ de présence NOUVEAU et facultatif `dvj` = { dev: [pairs qui ont le DEV], vi: { n, a: pair, x, z } | null, io: l'île } publié par le chef ;
// un téléphone plus ancien l'ignore. À la réception (dvRecu, appelé par lobNet) rien n'est de confiance : seul le chef de l'île où l'on est, sur cette île, est écouté.
const DVJ = { dev: [], vi: null, n: 0 }; // ce que le chef publie (champ dvj)
function ldevPub() {
  const vus = new Set(ldevJoueurs().map(j => j.peer));
  DVJ.dev = DVJ.dev.filter(p => vus.has(p));
  npub({ dvj: { dev: DVJ.dev.filter(p => p !== 'faux'), vi: DVJ.vi, io: lobIsle() } });
}
function ldevJou(a) {
  if (typeof a !== 'string' || !a.startsWith('jou:')) return false;
  if (a === 'jou:carte') {
    ldevCarte();
    return true;
  }
  if (!dvChef()) return true;
  if (a === 'jou:devx') {
    DVJ.dev = [];
    ldevPub();
    toast('Plus personne n’a le DEV');
    return true;
  }
  const m = /^jou:(va|viens|dev):(\d+)$/.exec(a),
    j = m && LDEV.jl[+m[2]];
  if (!j) return true;
  const o = (LN.av || {})[j.peer];
  if (m[1] === 'dev') {
    const on = !DVJ.dev.includes(j.peer);
    DVJ.dev = on ? DVJ.dev.concat(j.peer) : DVJ.dev.filter(p => p !== j.peer);
    ldevPub();
    toast(on ? j.nm + ' a le DEV' : 'Le DEV est repris à ' + j.nm);
    return true;
  }
  if (!o || !j.here || (typeof jeuEnPartie === 'function' && jeuEnPartie(j.st)))
    return (toast(j.nm + ' est en partie'), true);
  if (m[1] === 'va') {
    ldevPose(o.x + 1.6, o.z + 1.6);
    toast('Te voilà à côté de ' + j.nm);
  } else {
    const x = r1(LB.x + Math.sin(LB.yaw) * -2),
      z = r1(LB.z + Math.cos(LB.yaw) * -2);
    if (j.faux && LN.fauxO) {
      // le pote simulé : il arrive devant moi et reste près
      Object.assign(LN.fauxO, { x, z, r: 3, tR: 12, init: true });
      o.x = x;
      o.z = z;
    } else {
      DVJ.vi = { n: ++DVJ.n, a: j.peer, x, z };
      ldevPub();
    }
    toast(j.nm + ' arrive à côté de toi');
  }
  return true;
}
function ldevPose(x, z) {
  LB.x = x;
  LB.z = z;
  LB.y = walkAt(x, z, 1e9);
}
// « Me téléporter · Sur la carte » : la mini-carte en grand ; je touche un endroit, j'y vais
function ldevCarte() {
  $('lDevP').hidden = true;
  let d = $('ldvCarte');
  if (!d) {
    d = document.createElement('div');
    d.id = 'ldvCarte';
    d.innerHTML =
      '<canvas width="720" height="720"></canvas><p>Touche un endroit de l’île</p><button class="dv" data-a="x">✕</button>';
    document.body.appendChild(d);
  }
  const cv = d.querySelector('canvas');
  lobMini(cv.getContext('2d'), 720, true);
  d.hidden = false;
  d.querySelector('[data-a=x]').onclick = () => (d.hidden = true);
  cv.onpointerdown = e => {
    const r = cv.getBoundingClientRect(),
      k = 104 / lobView(),
      x = (((e.clientX - r.left) * 208) / r.width - 104) / k,
      z = (((e.clientY - r.top) * 208) / r.height - 104) / k,
      q = Math.hypot(x, z) > RI - 2 ? (RI - 2) / Math.hypot(x, z) : 1;
    ldevPose(x * q, z * q);
    d.hidden = true;
    toast('Téléporté');
  };
}
// (lobNet) la présence d'un pair de ma île : rend vrai s'il est le chef et me donne le DEV ; applique « viens » (une fois par ordre)
function dvRecu(p, pr, isle, host, mineFirst) {
  if (mineFirst || !host || p !== host || p.faux || !isle || !LN.me) return false;
  const d = pr && pr.dvj;
  if (!d || typeof d !== 'object' || d.io !== isle) return false;
  const v = d.vi;
  if (
    v &&
    typeof v === 'object' &&
    Number.isInteger(v.n) &&
    v.a === LN.me &&
    [v.x, v.z].every(n => Number.isFinite(n) && Math.abs(n) < 2000)
  ) {
    const k = String(p.peer) + ':' + v.n;
    if (LN.viVu !== k) {
      LN.viVu = k;
      ldevPose(v.x, v.z);
      toast((nmClean(pr.nm) || 'Le chef') + ' t’a fait venir');
      toastT = 4;
    }
  }
  return Array.isArray(d.dev) && d.dev.length <= 40 && d.dev.includes(LN.me);
}
// (lobNet, à chaque tour) le DEV prêté : allumé tant que le chef me le donne, sur son île ; rendu sinon (même après un rechargement : save.devPret)
function dvFin(on) {
  if (on && !LN.devPrete) {
    if (!save.devPret) save.devPret = { d: save.dev === true, o: save.devOk === true };
    LN.devPrete = true;
    save.dev = save.devOk = true;
    persist();
    lobSync();
    toast('Le chef t’a donné le DEV');
  } else if (!on && (LN.devPrete || save.devPret)) dvRendre();
}
function dvRendre() {
  const r = save.devPret;
  LN.devPrete = false;
  if (r) {
    save.dev = r.d === true;
    save.devOk = r.o === true;
    delete save.devPret;
  }
  persist();
  lobSync();
  if (!save.dev) $('lDevP').hidden = true;
}
