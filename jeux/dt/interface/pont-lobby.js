// ===================== DERNIER TOIT — le pont vers le lobby (dt-pour-lobby.js) =====================
// Ce fichier n'est PAS collé dans la page de Dernier Toit : build.py y met la page publiée (PAGE) et sa version, et écrit
// dt-pour-lobby.js, à coller tel quel dans un <script> de la page du lobby. Le contrat complet est dans LOBBY.md.
// Une seule variable globale : DernierToit. Rien d'autre de Dernier Toit n'entre dans la portée du lobby : le jeu tourne dans
// une iframe (srcdoc), avec sa propre 3D, ses sons, sa sauvegarde (clé localStorage « dernier-toit-v1 ») et ses noms.
//
//   DernierToit.ouvrir(opts, rappels)   lance une partie, plein écran par-dessus le lobby
//     opts : { heros: 'feu'|'eau'|'bois'|'terre'|'elec'|'vent', arme: 'fusil'|'pistolet'|'assaut'|'sniper'|'pompe'|'lance',
//              elementArme: 'feu'|'eau'|'bois'|'terre'|'elec'|'vent' (facultatif, V4.8 : l'élément de l'arme ; sinon celui du héros),
//              (V16.2 : elementArme et elHeros peuvent aussi valoir 'neutre' : aucun effet d'élément, couleur grise ;
//               elementsArmes: { arme: élément } facultatif : l'élément de chaque arme possédée, pris au changement d'arme en partie ; la Masse ne change pas)
//              elHeros: 'feu'|'eau'|'bois'|'terre'|'elec'|'vent' (facultatif, V5.2 : l'élément choisi du héros, dont la clé reste l'identité ; sinon sa clé),
//              voie: { id: 'a'|'b', nom } ou null (facultatif, V4.9 : la voie du héros ; ses cases spA1, spA2, spB1, spB2 dans bonus.heros),
//              jour: 1 (n'est plus lu depuis la V5.9 : la partie reprend au jour où la dernière partie de ce rang s'est arrêtée),
//              rang: 1 à 4 (facultatif : vie des zombies ×1 · ×1,35 · ×1,8 · ×2,4),
//              arsenal: [{ arme, element }, …] (facultatif, 1 à 3 : seules ces armes dans la barre, dans cet ordre, la 1re en main ; voir LOBBY.md),
//              armes: ['pistolet', …] (facultatif, V5.7 : les armes que le joueur possède, les seules de la barre des armes en partie ; sinon les six),
//              bonus: { degats, cadence, critique, vie, heroDegats, recharge, argent, heros, balles, niveaux } (facultatif, voir LOBBY.md),
//              encoche: { haut, bas, gauche, droite } (facultatif : sinon mesurée ici, en pixels),
//              multi: { nom, depuis, max } (facultatif, V4.3 : le multi sur le toit, voir LOBBY.md ; max : taille de l'état, défaut 3000) }
//     rappels : { pret(m), fin(m), retour(), etat(d) } ; etat(d) (multi seulement) : l'état du joueur, au plus 10 fois par seconde ; pret(m) à chaque nouvelle partie : m = { jour, partie, rang, argent, sansFin, heros, arme } ;
//              fin(m) arrive une fois par partie finie : m = { victoire, jour, depart, tues, fuyards, argent, boss, duree, chutes, rang, dev,
//              sansFin, raison: 'secouru'|'ville'|'envahi'|'abandon', heros, arme, elementArme, voie }
//   DernierToit.pairs(liste, moi)   (multi, 10 fois par seconde) les AUTRES joueurs sur le toit [{ id, nom, heros, rang, depuis, etat }]
//                                    et moi = { id, nom, depuis } : transmis tels quels au jeu, qui vérifie tout
//   DernierToit.reprise(niveau)   le jour où reprendra une partie lancée au niveau 1 à 4 (0 : pas de reprise) ; lit la sauvegarde, n'écrit rien, marche jeu fermé
//   DernierToit.paie(lignes)  (Squelette) la paie de la partie : le lobby répond ainsi au message « fin » ; lignes = [{ t, fort, cle, lab, val, unite, note }]
//                                    (contrat Squelette §2) ; l'écran de fin commun les affiche (FIN.gains). Annoncé par 'paie' dans accepte.
//   DernierToit.fermer()    retire le jeu (sans attendre le joueur)
//   DernierToit.ouvert      vrai pendant que le jeu est affiché (le lobby met alors en pause sa boucle, son rendu et ses sons)
//   DernierToit.version     'V4.2'…   DernierToit.ARMES, DernierToit.HEROS : les clés acceptées
//   DernierToit.accepte     ce que le jeu sait lire en plus du contrat de la V4.1 (le lobby change de conduite selon cette liste)
const DernierToit = (() => {
  const VERSION = /*@DT_VERSION@*/ '';
  const PAGE = /*@DT_PAGE@*/ '';
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  let cadre = null,
    rappels = {},
    tourneT = 0,
    maxEtat = 3000; // V4.3 : taille maximale de l'état publié (opts.multi.max), en caractères de JSON
  // les bords à éviter (encoche, coins), mesurés dans la page du lobby : une iframe ne les reçoit pas toujours elle-même
  function mesureEncoche() {
    const d = document.createElement('div');
    d.style.cssText =
      'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
      'padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
    document.body.appendChild(d);
    const cs = getComputedStyle(d),
      e = {
        haut: parseFloat(cs.paddingTop) || 0,
        droite: parseFloat(cs.paddingRight) || 0,
        bas: parseFloat(cs.paddingBottom) || 0,
        gauche: parseFloat(cs.paddingLeft) || 0
      };
    d.remove();
    return e;
  }
  // la page du jeu, avec les options posées avant tout script (window.DT_LOBBY)
  function page(opts) {
    const json = JSON.stringify(opts || {}).replace(/</g, '\\u003c');
    let html = PAGE.replace('/*@DT_OPTS@*/null', () => json);
    if (DernierToit.troisJs) html = html.replace(CDN, () => DernierToit.troisJs); // tests seulement (pas d'internet)
    return html;
  }
  function surMessage(e) {
    if (!cadre || e.source !== cadre.contentWindow) return;
    const m = e.data;
    if (!m || typeof m !== 'object' || !m.dt) return;
    if (m.dt === 'pret' && rappels.pret) rappels.pret(m);
    else if (m.dt === 'fin' && rappels.fin) rappels.fin(m);
    // V6.5 : 5 touches sur le numéro de version dans les réglages de la carte : le lobby bascule le mode dev et répond par DernierToit.dev
    else if (m.dt === 'dev' && rappels.dev) rappels.dev(m);
    // V7.0 : un réglage général changé dans l'onglet Paramètres de la carte : { son, sautAuto, camera }
    else if (m.dt === 'reglages' && rappels.reglages) rappels.reglages(m);
    // (île vivante) le jour de horde commence ou finit : le lobby fait monter ou redescendre la musique
    else if (m.dt === 'musique' && rappels.musique) rappels.musique(m);
    // V4.3 : l'état du joueur (multi), jeté s'il dépasse la taille permise (le jeu la respecte déjà)
    else if (m.dt === 'etat' && rappels.etat) {
      let n = Infinity;
      try {
        n = JSON.stringify(m.d).length;
      } catch (_) {}
      if (n <= maxEtat) rappels.etat(m.d);
    } else if (m.dt === 'retour') {
      const r = rappels.retour;
      fermer();
      if (r) r();
    }
  }
  // téléphone tourné : l'encoche change de côté, on la renvoie au jeu
  function surTourne() {
    clearTimeout(tourneT);
    tourneT = setTimeout(() => {
      if (cadre && cadre.contentWindow) cadre.contentWindow.postMessage(Object.assign({ dt: 'encoche' }, mesureEncoche()), '*');
    }, 350);
  }
  function ouvrir(opts, r) {
    if (cadre) fermer();
    const o = Object.assign({}, opts);
    if (!o.encoche) o.encoche = mesureEncoche();
    const mx = o.multi && typeof o.multi === 'object' ? +o.multi.max : NaN;
    maxEtat = Number.isFinite(mx) && mx > 0 ? mx : 3000;
    rappels = r || {};
    cadre = document.createElement('iframe');
    cadre.id = 'dernierToit';
    cadre.setAttribute('allow', 'autoplay; fullscreen');
    cadre.setAttribute('title', 'Dernier Toit');
    cadre.style.cssText =
      'position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;border:0;margin:0;padding:0;display:block;z-index:2147483000;background:#0b0d10';
    cadre.srcdoc = page(o);
    document.body.appendChild(cadre);
    addEventListener('message', surMessage);
    addEventListener('resize', surTourne);
    addEventListener('orientationchange', surTourne);
    try {
      cadre.focus();
    } catch (_) {}
  }
  // V4.3 : les autres joueurs sur le toit (multi), envoyés au jeu ; il vérifie lui-même tout ce qui vient de liste
  function pairs(liste, moi) {
    if (!cadre || !cadre.contentWindow) return;
    const m = { dt: 'pairs', liste, moi };
    try {
      cadre.contentWindow.postMessage(m, '*');
    } catch (_) {
      // (une valeur qui ne se copie pas, une fonction par exemple : on passe par JSON)
      try {
        cadre.contentWindow.postMessage(JSON.parse(JSON.stringify(m)), '*');
      } catch (_) {}
    }
  }
  // Squelette : la paie (lignes de gains) renvoyée au jeu, qui la passe à l'écran de fin commun ; une valeur qui ne se copie pas passe par JSON
  function paie(lignes) {
    if (!cadre || !cadre.contentWindow) return;
    const m = { dt: 'paie', lignes: Array.isArray(lignes) ? lignes : [] };
    try {
      cadre.contentWindow.postMessage(m, '*');
    } catch (_) {
      try {
        cadre.contentWindow.postMessage(JSON.parse(JSON.stringify(m)), '*');
      } catch (_) {}
    }
  }
  function fermer() {
    removeEventListener('message', surMessage);
    removeEventListener('resize', surTourne);
    removeEventListener('orientationchange', surTourne);
    clearTimeout(tourneT);
    if (cadre) cadre.remove();
    cadre = null;
    rappels = {};
  }
  // le jour où reprendra une partie lancée du lobby au niveau donné (même clé que repriseCle() : mode du lobby 'out' + niveau, en 'in' sans mode) ; 0 : aucune
  function reprise(niveau) {
    try {
      const n = Math.round(+niveau);
      if (!(n >= 1 && n <= 4)) return 0;
      const s = JSON.parse(localStorage.getItem('dernier-toit-v1') || 'null');
      if (!s || typeof s !== 'object' || !s.reprise || typeof s.reprise !== 'object') return 0;
      const j = +s.reprise[(s.mode || 'in') + n];
      return Number.isFinite(j) && j >= 2 && j <= 10 ? Math.round(j) : 0;
    } catch (_) {
      return 0;
    }
  }
  return {
    version: VERSION,
    ARMES: ['fusil', 'pistolet', 'assaut', 'sniper', 'pompe', 'lance'],
    HEROS: ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'],
    // les options et bonus que le jeu sait lire (le lobby règle sa conduite sur cette liste)
    accepte: [
      'rang', // lexique: ok
      'argent', // lexique: ok
      'heros',
      'balles',
      'niveaux',
      'multi',
      'elementArme',
      'voie',
      'elHeros',
      'armes',
      'devOk',
      'dev',
      'sautAuto',
      'son',
      'camera',
      'neutre',
      'elementsArmes',
      'arsenal',
      'reprise',
      'paie',
      'musique' // (île vivante) opts.musique (le réglage) et le message « musique » (combat ou non)
    ],
    ouvrir,
    fermer,
    reprise,
    pairs,
    paie,
    dev: v => {
      if (!cadre || !cadre.contentWindow) return;
      try {
        cadre.contentWindow.postMessage({ dt: 'dev', v: v === true }, '*');
      } catch (_) {}
    },
    page,
    mesureEncoche,
    get ouvert() {
      return !!cadre;
    },
    troisJs: null
  };
})();
