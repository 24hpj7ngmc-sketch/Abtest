// [lobby/jeux.js] La liste commune des mini-jeux (chantier « jeux », docs/JEUX-CONTRAT.md) : une fiche par jeu (jeux/<id>.js, collée par build.py dans window.JEUX_FICHES), JEUX, LGAMES (les portails de la place),
// et le chemin générique d'un jeu sans code propre : ouvrir, « prêt », fin et paie, retour, réglages, issue de secours, facteur du multi, page Partie (à partir de `modes`), page « ? » (à partir de `regles`).
// Rien de ce qui vient d'une fiche n'est cru sur parole : chaque champ est lu avec prudence et borné ; un champ absent prend sa valeur par défaut.
//
// LE CODE PROPRE D'UN JEU s'enregistre depuis son fichier du lobby : jeuCode('ile', { … }) (ile.js, toit.js). Un jeu sans code propre prend tout le générique. Les crochets (tous facultatifs) :
//   go(el, x)        lancer la partie (ouvrir le jeu, bonus emportés, paie) ; défaut : jeuGoGen
//   partie()         la ligne Partie de l'accueil du menu, { titre, sous } ; défaut : le mode choisi (save.jm[id]) de la fiche
//   texte(p)         ce que la présence annonce aux autres (`pa`, 60 caractères) à partir de partie() ; défaut : p.titre
//   pagePartie(d)    dessine la page Partie du menu ; défaut : les cartes de `modes`
//   pageTitre        le titre de cette page (défaut : « Partie »)
//   aidePlus(d)      ce qui s'ajoute sous les règles de la page « ? » (boucle des faiblesses, tutoriel…)
//   charge(x)        { ligne, astuce } de l'écran de chargement (défaut : la ligne Partie et l'astuce de la fiche)
//   ouvre()          appelé quand le menu du portail s'ouvre (avant de le dessiner)
//   nouveau()        { n, dispo, pv, annonce } : la pastille « nouveau niveau » (n : ce qui est fini, dispo : il reste à faire, pv : la clé de save.pv)
//   net(now)         le facteur du multi, dix fois par seconde ; défaut : jeuNet (présence `st` = fiche.etat)
//   pause            le nom de la variable de pause du lobby (window.__ilePause, window.__dtPause) ; défaut window.__jeuPause
//   dev()            ce que le jeu ouvert apprend du mode dev (booléen) ; défaut : save.devOk && save.dev
// Les fonctions du lobby que les tests appellent gardent leur nom (ileGo, toitGo, toitOpen, portailOpen, ptCharge, ileFin, toitFin, getIR, getTR, PTJ).
const JX_ID = /^[a-z][a-z0-9]{1,11}$/,
  JX_CLE = /^[a-z][a-z0-9]{1,11}$/,
  JX_COMPTE = ['units', 'kills', 'days', 'boss', 'obj', 'win'],
  jxT = (v, d, n) => (typeof v === 'string' && v.trim() ? v.slice(0, n || 80) : d),
  jxN = (v, lo, hi, d) =>
    Number.isFinite(+v) && v !== null && v !== '' ? Math.max(lo, Math.min(hi, Math.round(+v))) : d;
// une fiche lue avec prudence ; null si elle est inutilisable
function jeuLire(f) {
  if (!f || typeof f !== 'object' || typeof f.id !== 'string' || !JX_ID.test(f.id) || typeof f.nom !== 'string')
    return null;
  const nom = jxT(f.nom, '', 40);
  if (!nom) return null;
  const id = f.id,
    J = {
      id,
      ordre: jxN(f.ordre, -999, 999, 99),
      nom,
      court: jxT(f.court, nom.slice(0, 8), 12),
      mot: jxT(f.mot, nom.toLowerCase().slice(0, 12), 16),
      genre: jxT(f.genre, '', 40),
      phrase: jxT(f.phrase, '', 140),
      guide: jxT(f.guide, jxT(f.phrase, '', 140), 400),
      couleur: typeof f.couleur === 'string' && /^#[0-9a-f]{6}$/i.test(f.couleur) ? f.couleur : '#8a5cff',
      image: jxT(f.image, '', 400),
      objet: typeof f.objet === 'string' && /^[A-Za-z_$][\w$]{0,31}$/.test(f.objet) ? f.objet : '',
      fichier: jxT(f.fichier, '', 120),
      etat: typeof f.etat === 'string' && JX_ID.test(f.etat) && f.etat !== 'lob' ? f.etat : id,
      enPartie: jxT(f.enPartie, 'en partie', 30),
      rejouer: f.rejouer === true,
      astuce: jxT(f.astuce, '', 200),
      armes: f.armes === 'toutes' ? 'toutes' : '',
      code: jxT(f.code, '', 80),
      regles: (Array.isArray(f.regles) ? f.regles : [])
        .filter(t => typeof t === 'string')
        .slice(0, 3)
        .map(t => t.slice(0, 220)),
      boutons: (Array.isArray(f.boutons) ? f.boutons : [])
        .filter(t => typeof t === 'string')
        .slice(0, 4)
        .map(t => t.slice(0, 40)),
      modes: (Array.isArray(f.modes) ? f.modes : [])
        .filter(
          m =>
            m &&
            typeof m === 'object' &&
            typeof m.id === 'string' &&
            JX_CLE.test(m.id.slice(0, 12)) &&
            typeof m.nom === 'string'
        )
        .slice(0, 6)
        .map(m => ({ id: m.id.slice(0, 12), nom: jxT(m.nom, m.id, 30), sous: jxT(m.sous, '', 100) })),
      stats: (Array.isArray(f.stats) ? f.stats : [])
        .filter(s => s && typeof s === 'object' && typeof s.nom === 'string')
        .slice(0, 3)
        .map(s => ({ cle: jxT(s.cle, '', 12), nom: jxT(s.nom, '', 40) })),
      gains: f.gains && typeof f.gains === 'object' && f.gains.k === 'niveau' ? { k: 'niveau' } : {},
      defis: (Array.isArray(f.defis) ? f.defis : [])
        .filter(
          d =>
            d &&
            typeof d === 'object' &&
            typeof d.cle === 'string' &&
            JX_CLE.test(d.cle) &&
            Array.isArray(d.n) &&
            d.n.length &&
            Array.isArray(d.g) &&
            d.g.length >= d.n.length &&
            JX_COMPTE.includes(d.compte) &&
            (typeof d.texte === 'function' || typeof d.texte === 'string')
        )
        .slice(0, 2)
        .map(d => ({
          cle: d.cle,
          n: d.n.slice(0, 3).map(v => jxN(v, 1, 99999, 1)),
          g: d.g.slice(0, d.n.slice(0, 3).length).map(v => jxN(v, 0, 5000, 0)),
          texte: d.texte,
          compte: d.compte,
          si: d.si === 'hard' ? 'hard' : ''
        }))
    },
    u = f.unite;
  J.unite =
    u && typeof u === 'object'
      ? {
          nom: jxT(u.nom, 'manche', 16),
          pluriel: jxT(u.pluriel, jxT(u.nom, 'manche', 16) + 's', 16),
          max: jxN(u.max, 1, 999, 20)
        }
      : { nom: 'manche', pluriel: 'manches', max: 20 };
  const m = f.menu && typeof f.menu === 'object' ? f.menu : {},
    ids = m.ids && typeof m.ids === 'object' ? m.ids : {},
    ok = v => typeof v === 'string' && /^[A-Za-z][\w-]{0,30}$/.test(v);
  J.menu = {
    el: ok(m.el) ? m.el : 'pt-' + id,
    ids: {
      jouer: ok(ids.jouer) ? ids.jouer : id + 'Go',
      fermer: ok(ids.fermer) ? ids.fermer : id + 'Back',
      aide: ok(ids.aide) ? ids.aide : id + 'Aide'
    }
  };
  return J;
}
const JEUX = [];
for (const f of Array.isArray(window.JEUX_FICHES) ? window.JEUX_FICHES : []) {
  const J = jeuLire(f);
  if (J && !JEUX.some(o => o.id === J.id)) JEUX.push(J);
}
JEUX.sort((a, b) => a.ordre - b.ordre);
// les armes d'un jeu qui prend « toutes » les armes : leur liste de jeux (WT[w].games, interface/armes.js) le compte
for (const J of JEUX)
  if (J.armes === 'toutes') for (const w in WT) if (!WT[w].games.includes(J.id)) WT[w].games.push(J.id);
// les menus des portails : l'élément de la page s'il y est (#start, #toitV), sinon créé tout seul (#pt-<id>), caché
for (const J of JEUX)
  if (!$(J.menu.el)) {
    const e = document.createElement('div');
    e.id = J.menu.el;
    e.className = 'veil pm';
    e.hidden = true;
    const a = $('start');
    if (a && a.parentNode) a.parentNode.insertBefore(e, a.nextSibling);
    else document.body.appendChild(e);
  }
// les portails de la place : { id, n (étiquette), t (nom), tag (court), d (genre), x, z, ry, open, f (la fiche) }. x, z, ry viennent de la place (placeMettre ; ry est calculé par lobby/portails.js)
const LGAMES = JEUX.map(J => ({
  id: J.id,
  n: J.nom.toUpperCase(),
  t: J.nom,
  tag: J.court,
  d: J.genre,
  x: 0,
  z: -46,
  ry: 0,
  open: true,
  f: J
}));
// disposition provisoire de la place (remplacée par la place de l'agent P) : côte à côte, 15,2 m entre deux, centrés en (0, −46) : avec 2 jeux (−7,6 ; −46) et (7,6 ; −46), comme toujours
function placeMettre() {
  const n = LGAMES.length;
  LGAMES.forEach((G, i) => {
    G.x = (i - (n - 1) / 2) * 15.2;
    G.z = -46;
  });
}
placeMettre();
const jeuF = id => JEUX.find(J => J.id === id) || null,
  jeuPremier = JEUX.length ? JEUX[0].id : 'ile';
// l'objet global du jeu collé (IleDesCinq, DernierToit : des `const` de script, pas des propriétés de window) : lu au niveau global ; retenu une fois trouvé
const JX_OBJ = {};
function jeuJ(id) {
  const J = jeuF(id);
  if (!J || !J.objet) return null;
  const c = JX_OBJ[id];
  if (c && (c.o || c.t > performance.now())) return c.o;
  let o = null;
  try {
    o = (0, eval)('typeof ' + J.objet + " === 'object' ? " + J.objet + ' : null');
  } catch (_) {}
  JX_OBJ[id] = { o, t: performance.now() + 1000 };
  return o;
}
// l'id du jeu ouvert dans son cadre ('' si aucun)
function jeuOuvert() {
  for (const J of JEUX) {
    const o = jeuJ(J.id);
    if (o && o.ouvert) return J.id;
  }
  return '';
}
const JC = {};
function jeuCode(id, o) {
  JC[id] = o && typeof o === 'object' ? o : {};
}
const jeuC = id => JC[id] || {};
// ---- la partie choisie d'un jeu sans page propre : save.jm[id] = l'id d'un mode de la fiche (le premier au départ)
const jeuMode = J => J.modes.find(m => m.id === ((save.jm || {})[J.id] || '')) || J.modes[0] || null,
  jeuNiveau = J => Math.max(1, J.modes.indexOf(jeuMode(J)) + 1);
// ---- le facteur du multi : dix fois par seconde, les états des autres joueurs du salon qui sont dans ce jeu (présence `st` = fiche.etat) sont donnés au jeu (l'état d'ici part par toitEtat, clé dn)
function jeuNet(id, now) {
  if (now - LN.tnT < 100) return;
  LN.tnT = now;
  const J = jeuF(id),
    Jo = jeuJ(id),
    r = net.room;
  if (!J || !Jo || !r) return;
  let peers = [];
  try {
    peers = r.peers() || [];
  } catch (_) {}
  const me = peers.find(p => p.isMe && p.sameTab),
    L = [];
  for (const p of peers) {
    const pr = p.presence;
    if ((p.isMe && p.sameTab) || !pr || pr.st !== J.etat || !(+pr.tt > 0)) continue;
    let etat = null;
    try {
      const s = JSON.stringify(pr.dn);
      if (typeof s === 'string' && s.length <= dnMax()) etat = pr.dn;
    } catch (_) {}
    L.push({
      id: String(p.peer),
      nom: nmClean(pr.nm),
      heros: HEROS.includes(pr.el) ? pr.el : 'feu',
      rang: 1,
      depuis: +pr.tt,
      etat
    });
  }
  try {
    if (typeof Jo.pairs === 'function') Jo.pairs(L, { id: me ? String(me.peer) : '', nom: LN.nm, depuis: LN.tt || 0 });
  } catch (e) {
    console.error(e);
  }
}
// ---- lancer une partie : le code propre du jeu, sinon le chemin générique
function jeuGo(id, el, x) {
  const c = jeuC(id);
  if (c.go) c.go(el, x);
  else jeuGoGen(id, el);
}
// ---- le chemin générique (un jeu sans code propre). JG : la visite en cours { id, el, n : parties finies, pret, gold, sh, caisse }
let JG = null,
  jgT = 0;
// ce que tout jeu reçoit à l'ouverture (contrat des mini-jeux : héros, éléments, armes, réglages sous les deux formes, dev, multi, mode, niveau, fiche)
function jeuOpts(J, el) {
  const id = J.id,
    A = armsOk(id),
    ars = arsenalOf(id),
    m = jeuMode(J);
  return Object.assign(
    {
      heros: el,
      elHeros: elH(el),
      arsenal: ars,
      arme: ars.length ? ars[0].arme : A.includes(tWeap) ? tWeap : A[0],
      armes: A.slice(),
      elements: A.reduce((o, w) => ((o[w] = wEl(w, el)), o), {}),
      ouverts: elOuverts(el),
      elArmes: A.reduce((o, w) => ((o[w] = elListeW(w)), o), {}),
      maitrise: maTable(),
      role: ROLE[el],
      voie: voieOf(el) ? { id: voieOf(el), nom: VOIES[el][voieOf(el)].n } : null,
      mode: m ? m.id : '',
      niveau: jeuNiveau(J),
      dev: save.dev === true && save.devOk === true,
      devOk: save.devOk === true,
      sautAuto: save.aj === true,
      son: save.snd !== false,
      camera: CARTEMENU.camera(save.cam),
      reglages: {
        snd: save.snd !== false,
        aj: save.aj === true,
        cam: CARTEMENU.camera(save.cam),
        devOpt: save.devOpt || {},
        son: save.snd !== false,
        sautAuto: save.aj === true,
        camera: CARTEMENU.camera(save.cam)
      },
      records: { [m ? m.id : 'normal']: (save.rec && save.rec[id]) || 0 },
      fiche: { id, unite: J.unite, stats: J.stats, rejouer: J.rejouer, boutons: J.boutons }
    },
    mjMulti()
  );
}
function jeuGoGen(id, el) {
  const J = jeuF(id),
    Jo = jeuJ(id);
  if (!J || !Jo || typeof Jo.ouvrir !== 'function') return;
  if (premNeeded()) {
    premOpen();
    return;
  }
  if (!hOk(el)) el = tHero;
  if (jeuOuvert()) return;
  mjDepart(J.etat, el, { ar: arsOf(id), pa: ptTexte(id) });
  const o = jeuOpts(J, el);
  tHero = el;
  save.last = el;
  persist();
  ptCharge(id, el);
  JG = { id, el, n: 0, pret: false, gold: 0, sh: 0, caisse: 0 };
  for (const p of LPAN) $(p).hidden = true;
  mjPause();
  Jo.ouvrir(o, {
    etat: toitEtat,
    pret: m => {
      jeuSos(false);
      PORTAILMENU.chargementFin();
      if (!JG) return;
      JG.pret = true;
      if (m && HEROS.includes(m.heros)) JG.el = m.heros;
    },
    fin: jeuFin,
    retour: jeuBack,
    reglages: jeuRegl,
    dev: () => devBascule(),
    arme: m => {
      if (m && typeof m.arme === 'string' && armsOk(id).includes(m.arme)) setWeap(m.arme);
    }
  });
  clearTimeout(jgT);
  jgT = mjSecours(() => JG && !JG.pret && Jo.ouvert, jeuSos);
}
// issue de secours (lobby/mini-jeu.js) : le jeu n'a pas dit « prêt » au bout de 12 s
const jeuSos = on => {
  const J = jeuF(JG ? JG.id : jgDernier),
    Jo = J && jeuJ(J.id);
  mjSos(
    on,
    'jeuSos',
    J ? J.nom : 'Le jeu',
    () => {
      PORTAILMENU.chargementFin(true);
      if (Jo && Jo.fermer) Jo.fermer();
    },
    () => jeuBack()
  );
};
let jgDernier = '';
// les réglages changés en partie : le lobby les garde pour tous les jeux
function jeuRegl(m) {
  if (!m || typeof m !== 'object') return;
  if (m.devBascule === true) devBascule();
  if (mjRegl(m)) persist();
}
// une partie finie (une fois par partie, « Rejouer » compris) : paie au barème commun, bornée par `unite.max` ; mode dev : rien n'est compté
function jeuFin(m) {
  if (!JG || !m || typeof m !== 'object' || Array.isArray(m)) return;
  const J = jeuF(JG.id),
    Jo = jeuJ(JG.id);
  if (!J) return;
  if (m.dev === true) {
    JG.n++;
    mjPaie(Jo, [mjTexte("Partie en mode dev : rien n'est compté.")]);
    return;
  }
  const el = HEROS.includes(m.heros) ? m.heros : JG.el,
    win = m.victoire === true,
    mx = J.unite.max,
    jo = mjJoue(m.joue, mx),
    units = Math.min(mjN(m.unites, 0, mx), jo ? jo.n : mx),
    boss = mjN(m.boss, 0, jo ? Math.min(12, units) : 12),
    kills = mjN(m.tues, 0, 1e7),
    pk = J.gains.k === 'niveau' ? PAYK[jeuNiveau(J) - 1] || 1 : 1;
  JG.n++;
  JG.el = el;
  if (units <= 0 && !win) {
    qGame({ game: J.id, kills, units: 0, days: 0, win: false, fini: false, el });
    persist();
    mjPaie(Jo, [mjTexte('Aucune ' + J.unite.nom + ' tenue cette fois : rien à rapporter.')]);
    return;
  }
  const P = payOut(el, units, boss, win, pk, jo ? jo.part : 1);
  save.rec[J.id] = Math.max(save.rec[J.id] || 0, units);
  qGame({ game: J.id, kills, boss, units, days: units, win, hard: false, obj: 0, fini: units >= 3, el });
  if (units > 0) {
    hvGrow();
    hvGame();
  }
  mjCumul(JG, P);
  persist();
  syncHeroes();
  const hv = myVil()
    .filter(B => hvLabel(B))
    .map(B => CAT[B.t].n);
  mjPaie(Jo, mjLignes({ el, gold: P.gold, sh: P.sh, caisse: P.caisse, pk, ramasser: hv }));
}
// « Retour sur l'île » : le cadre est déjà retiré ; le lobby reprend devant le portail, avec l'annonce de ce qui a été gagné
function jeuBack() {
  PORTAILMENU.chargementFin(true);
  PT.join = null;
  const T = JG;
  if (T) jgDernier = T.id;
  JG = null;
  mjReprise(T ? T.id : jgDernier, jgT, jeuSos);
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
