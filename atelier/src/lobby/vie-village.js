// [lobby/vie-village.js] LE LIVRE, lot 1 « la vie du village » (commande du 12/12 de Grand Dieu tout-puissant ; fiche claude/maj-livre.md).
// Sur son île d'essai seulement, chez lui, derrière le bouton DEV « Le livre · lot 1 : la vie du village » (gardé dans le téléphone, localStorage « ile5-livre »).
// Ce fichier : LA TABLE DES CHIFFRES du lot (VIE_T : tout ce qui se règle est ici, rien n'est éparpillé dans le code), l'état gardé dans la sauvegarde de l'île d'essai
// (une seule clé nouvelle : save.vie), les villageois en tant que personnes (un nom tiré une fois pour toutes, une tenue, des goûts, une mémoire par joueur),
// l'humeur du village (une jauge de 0 à 100, expliquée facteur par facteur) et ce qu'elle change (production, habitants qui arrivent ou qui partent).
// La suite du lot : lobby/vie-pnj.js (ce qui se voit sur eux, leurs phrases), lobby/vie-fiche.js (la fiche, le visage de l'encart, les plats de la Taverne),
// lobby/vie-coups.js (les coups, la bouderie, la rancune, la quête de pardon, la brute, les gardes), lobby/vie-fete.js (la fête du village).
// Assemblé juste avant lobby/metiers.js : metHab, metMine, metForge et metPrix lisent vieHabPlus, vieProd et viePrixK. Ailleurs (vraies îles, visites, bouton éteint) : tout rend la valeur d'avant.
const VIE_CLE = 'ile5-livre';
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LA TABLE DU LOT 1. « Proposition » = pas tranché par Grand Dieu tout-puissant : le réglage est ici, la question est dans la fiche.
// ---------------------------------------------------------------------------------------------------------------------------------------------
const VIE_T = {
  // 1.1 · les 30 prénoms proposés (10 par tenue : 0 le jeune au laurier, 1 la dame au voile, 2 l'ancien à la barbe) ; il choisit, on remplace ici
  noms: [
    ['Maël', 'Aubin', 'Côme', 'Timéo', 'Léandre', 'Octave', 'Félix', 'Lucian', 'Basile', 'Gaspard'],
    ['Lison', 'Zélie', 'Céleste', 'Aurore', 'Mirabelle', 'Capucine', 'Églantine', 'Solène', 'Séraphine', 'Alizé'],
    ['Anselme', 'Barnabé', 'Hyacinthe', 'Orphée', 'Éole', 'Augustin', 'Théodule', 'Balthazar', 'Aristide', 'Firmin']
  ],
  // ce qu'un villageois pense de toi : de −100 à 100 ; les paliers et leurs mots (du pire au meilleur)
  amitie: {
    min: -100,
    max: 100,
    paliers: [
      [-40, 'ne veut plus te voir'],
      [-10, 'se méfie de toi'],
      [15, 'te connaît à peine'],
      [45, 't’aime bien'],
      [80, 'te compte parmi ses amis'],
      [101, 'te considère comme de la famille']
    ],
    parler: 1, // un bonjour par jour
    platAime: 15,
    platAutre: 5,
    decorAime: 10, // une fois, quand il découvre son décor préféré près de chez lui
    feteAimee: 6, // sa fête préférée a lieu
    service: 8, // (lot 2) un service rendu
    pardon: 10, // la quête de pardon réussie
    coup: -12,
    temoin: -4 // un voisin qui l'a vu ou qui l'apprend
  },
  // 1.2 · Proposition : six plats à la Taverne, payés en or
  plats: {
    soupe: { n: 'Soupe de nuage', un: 'une soupe de nuage', prix: 30 },
    tourte: { n: 'Tourte aux champignons', un: 'une tourte aux champignons', prix: 40 },
    brochette: { n: 'Brochette du dragon', un: 'une brochette du dragon', prix: 50 },
    ragout: { n: 'Ragoût du mineur', un: 'un ragoût du mineur', prix: 45 },
    salade: { n: 'Salade des jardins', un: 'une salade des jardins', prix: 30 },
    tarte: { n: 'Tarte aux étoiles', un: 'une tarte aux étoiles', prix: 60 }
  },
  platsMax: 9, // au plus dans ta besace, par plat
  // Proposition : son décor préféré posé près de chez lui (les décors du jeu qu'un villageois peut préférer, et la distance)
  decors: ['fleurs', 'lanterne', 'fontaine', 'statue', 'arbre', 'banniere', 'champi', 'buisson', 'palmier', 'astre'],
  decorRayon: 26, // mètres autour de chez lui
  // les quatre fêtes (le thème change chaque jour, dans cet ordre) ; c : la couleur de ses lanternes
  fetes: {
    lanternes: { n: 'Fête des lanternes', c: '#ffb35a' },
    moisson: { n: 'Banquet des moissons', c: '#ffd76a' },
    etoiles: { n: 'Nuit des étoiles filantes', c: '#9fd8ff' },
    vents: { n: 'Bal des vents', c: '#b9f0c8' }
  },
  // 1.3 · Proposition de barème : jauge de 0 à 100, grognon sous 35, content au-dessus de 65, production de −15 % à +15 %
  humeur: {
    base: 50,
    grognon: 35,
    content: 65,
    prod: 0.15,
    // ce qui compte tout le temps (points en plus ou en moins)
    repas: 8, // la Taverne au niveau de l'île : + ; pas de Taverne ou trop en retard : −
    logis: 8, // le Palais au niveau de l'île : +
    serre: -10, // plus d'habitants que de places : − (places = logisBase + logisNiv × niveau du Palais)
    logisBase: 4,
    logisNiv: 2,
    decors: 8, // au plus, pour decorsPlein décors posés
    decorsPlein: 16,
    decorAime: 1, // par villageois qui a son décor préféré près de chez lui (au plus decorAimeMax)
    decorAimeMax: 4,
    loisirs: 8, // au plus : 2 par lieu de loisir (Taverne, Musée, Sanctuaire, fontaine, astrolabe, statue)
    loisir: 2,
    travail: -10, // au pire, quand tout le monde travaille ; rien jusqu'à travailOk (part des habitants au travail)
    travailOk: 0.6,
    // ce qui arrive puis s'efface (points, puis heures pour s'effacer)
    plat: [3, 24], // un plat offert (le préféré compte double)
    platsMax: 12,
    attaque: [-12, 8], // une bande de bébés dragons est venue
    defense: [4, 8], // … et le village l'a vue repoussée
    coup: [-2, 6], // un villageois frappé
    coupsMax: -12,
    brute: -15, // tant que tu es « la brute du village »
    fete: [10, 24], // une fête a eu lieu
    fier: [8, 24], // (lot 2) un visiteur aidé
    rale: [-8, 24], // (lot 2) un visiteur chassé
    // ce que l'humeur change
    heuresArrive: 3, // content pendant ce temps : un habitant de plus s'installe
    heuresPart: 6, // grognon pendant ce temps : un habitant s'en va
    plusMax: 2, // au plus, en plus ou en moins
    quetes: [0.6, 1, 1.5], // (lot 2) combien de quêtes : grognon, normal, content
    visiteurs: [0.5, 1, 1.5] // (lot 2) visiteurs
  },
  // 1.4 · la fête. Proposition : une par jour au plus
  fete: {
    seuil: 90, // l'humeur « au plus haut »
    duree: 3600, // secondes de bonus
    bonus: 0.25, // + 25 % d'or et d'éclats en partie pendant la fête
    parJour: 1,
    danseurs: 10, // au plus, en ronde sur la place
    lanternes: 56 // les lampions de la fête (8 en haut des mâts, les autres sur les 16 guirlandes)
  },
  // 1.5 · les coups
  coups: {
    boude: 24, // heures de bouderie (ou jusqu'au pardon)
    prix: 0.25, // une marchande qui boude : le Marchand + 25 %
    prixBrute: 0.15, // la brute paie plus cher partout au Marchand
    fuite: 4.5, // secondes de fuite après un coup
    fuiteV: 3.4, // sa vitesse en fuyant (m/s)
    temoins: 16, // mètres : ceux qui voient le coup
    rumeur: 5, // minutes avant que ses collègues l'apprennent
    bruteA: 6, // coups « récents » pour devenir la brute
    bruteFin: 2, // on ne l'est plus en dessous
    oubli: 20, // minutes pour oublier un coup (la brutalité redescend)
    pardonOubli: 3, // un pardon efface autant de coups
    fuiteBrute: 9, // mètres : ils te fuient à cette distance
    // la quête de pardon
    reparerMb: 20, // « réparer sa maison » : du Marbrufle
    reparerOr: 60, // … ou de l'or si tu n'as pas de Marbrufle
    aider: 12, // « l'aider à son travail » : secondes à ses côtés pendant qu'il travaille
    aiderDist: 3.2,
    // Proposition : les gardes de nuit te sifflent et te suivent
    gardes: true,
    gardeVoit: 28, // mètres
    gardeSuit: 14 // secondes
  }
};
const VIE_PLATS = Object.keys(VIE_T.plats),
  VIE_FETES = Object.keys(VIE_T.fetes),
  VV = { o: null, sig: '', hu: null, huT: 0, ev: 0 };
// ---- où et quand : l'île d'essai à soi, chez soi, bouton DEV allumé
function vieOpts() {
  if (!VV.o) {
    let o = null;
    try {
      o = JSON.parse(localStorage.getItem(VIE_CLE) || '{}');
    } catch (_) {}
    VV.o = o && typeof o === 'object' ? o : {};
  }
  return VV.o;
}
function vieOptPose(k, v) {
  vieOpts()[k] = v;
  try {
    localStorage.setItem(VIE_CLE, JSON.stringify(VV.o));
  } catch (_) {}
}
function vieIci() {
  const e = window.ESSAI && window.ESSAI.essai && window.ESSAI.essai();
  if (e && e.sorte === 'mien' && !(typeof VISIT === 'object' && VISIT.on)) return true;
  return typeof l7PoteIci === 'function' && l7PoteIci(e); // (lot D) le perso d'essai d'un pote, sur l'île d'essai qu'il a rejointe
}
const vieOn = () => vieIci() && vieOpts().l1 !== 0;
// ---- la sauvegarde : save.vie (nouvelle clé ; les versions d'avant l'ignorent)
function vieS() {
  let s = save.vie;
  if (!s || typeof s !== 'object' || Array.isArray(s)) s = save.vie = {};
  if (!s.h || typeof s.h !== 'object' || Array.isArray(s.h)) s.h = {}; // les personnes, par id
  if (!s.pl || typeof s.pl !== 'object') s.pl = {}; // les plats dans la besace
  if (!Array.isArray(s.ev)) s.ev = []; // ce qui est arrivé au village : [{ k, t, v }]
  if (!s.br || typeof s.br !== 'object') s.br = { n: 0, t: Date.now(), on: 0 }; // la brutalité
  if (!Number.isFinite(s.plus)) s.plus = 0; // habitants en plus (content) ou en moins (grognon)
  if (!Number.isFinite(s.n)) s.n = 0;
  return s;
}
// le joueur dont on garde la mémoire : sur son île, « moi » ; plus tard (en crew), l'identité de chacun
const vieMoi = () => 'moi';
const viePseudo = () => (typeof LN === 'object' && LN.nm ? LN.nm : 'toi');
const vieJour = t => Math.floor(((t || Date.now()) - new Date().getTimezoneOffset() * 60000) / 864e5);
const vieTire = L => L[Math.floor(Math.random() * L.length)];
// ---- les personnes
// p = { id, q: 'h' (habitant) | 't' (troupe du Camp) | 'v' (veilleur de nuit), n: nom, t: tenue 0-2, j: son métier, g: [plat, décor, fête], m: { joueur: mémoire }, hors: 1 (parti) }
function vieNouveau(q, tenue) {
  const s = vieS(),
    pris = new Set(Object.values(s.h).map(p => p.n)),
    t = tenue === undefined ? Math.floor(Math.random() * 3) : tenue,
    libres = VIE_T.noms[t].filter(n => !pris.has(n)),
    tous = [].concat(...VIE_T.noms).filter(n => !pris.has(n)),
    nom = libres.length ? vieTire(libres) : tous.length ? vieTire(tous) : vieTire(VIE_T.noms[t]) + ' ' + (s.n + 1),
    p = {
      id: 'p' + ++s.n,
      q,
      n: nom,
      t,
      j: 'libre',
      g: [vieTire(VIE_PLATS), vieTire(VIE_T.decors.filter(k => CAT[k])), vieTire(VIE_FETES)],
      m: {}
    };
  s.h[p.id] = p;
  return p;
}
// sa mémoire de toi : a (amitié), s (services), c (cadeaux), k (coups), kt (dernier coup), b (il boude jusqu'à), r (il a appris un coup : jusqu'à), q (sa quête de pardon),
// j (jour du dernier bonjour), d ([quoi, quand] : la dernière chose marquante), dec (son décor préféré a été vu), vu (première rencontre)
function vieMem(p, qui) {
  qui = qui || vieMoi();
  if (!p.m || typeof p.m !== 'object') p.m = {};
  if (!p.m[qui] || typeof p.m[qui] !== 'object') p.m[qui] = { a: 0, s: 0, c: 0, k: 0 };
  return p.m[qui];
}
function vieAmitie(p, d, quoi) {
  const m = vieMem(p),
    A = VIE_T.amitie;
  m.a = Math.max(A.min, Math.min(A.max, (m.a || 0) + d));
  if (quoi) m.d = [quoi, Date.now()];
  return m.a;
}
const viePalier = a => VIE_T.amitie.paliers.findIndex(q => a < q[0]),
  vieBoude = p => (vieMem(p).b || 0) > Date.now();
// les mots du métier, accordés à la tenue (la dame au voile : au féminin)
const VIE_METIER = {
  mineur: ['mineur', 'mineuse'],
  forgeron: ['forgeron', 'forgeronne'],
  marchande: ['marchand', 'marchande'],
  porteur: ['porteur', 'porteuse'],
  garde: ['garde', 'garde'],
  carrier: ['carrier', 'tailleuse de Marbrufle'],
  troupe: ['soldat du Camp', 'soldate du Camp'],
  veille: ['veilleur de nuit', 'veilleuse de nuit'],
  libre: ['sans métier', 'sans métier']
};
const vieMetier = p => (VIE_METIER[p.j] || VIE_METIER.libre)[p.t === 1 ? 1 : 0],
  vieE = p => (p.t === 1 ? 'e' : ''); // « content » / « contente »
// ---- qui est qui : après pnjMake (lobby/habitants.js), chaque villageois affiché reçoit sa personne. Celui qui avait ce métier le garde ; un changement à la Mairie ne déplace que ceux qu'il faut.
function vieSorte(N) {
  return N.an ? '' : N.veille ? 'v' : N.job && N.job.k === 'troupe' ? 't' : 'h';
}
function vieApresMake() {
  if (!vieOn() || typeof PAY !== 'object' || !PAY.pnj) return;
  const s = vieS();
  for (const q of ['h', 't', 'v']) {
    const L = PAY.pnj.filter(N => vieSorte(N) === q),
      jk = N => (q === 'v' ? 'veille' : N.job ? N.job.k : 'libre');
    let G = Object.values(s.h).filter(p => p.q === q && !p.hors);
    // il en manque : ceux qui étaient partis reviennent d'abord, puis des nouveaux (à la tenue de la place, pour que personne ne change de tête)
    const dehors = Object.values(s.h).filter(p => p.q === q && p.hors);
    while (G.length < L.length && dehors.length) {
      const p = dehors.shift();
      delete p.hors;
      G.push(p);
    }
    const libresN = L.slice();
    const pris = new Set(),
      donne = (N, p) => {
        N.P = p;
        pris.add(p.id);
        libresN.splice(libresN.indexOf(N), 1);
        p.j = jk(N);
      };
    // 1) même métier ; 2) ceux qui restent, dans l'ordre ; 3) des nouveaux
    for (const N of L.slice()) {
      const p = G.find(p => !pris.has(p.id) && p.j === jk(N));
      if (p) donne(N, p);
    }
    for (const N of libresN.slice()) {
      const p = G.find(p => !pris.has(p.id)) || vieNouveau(q, N.vv);
      donne(N, p);
    }
    // il y en a trop (une Maison rangée, un habitant parti) : les derniers sans place attendent dehors
    for (const p of G) if (!pris.has(p.id)) p.hors = 1;
  }
  for (const N of PAY.pnj) if (N.P) vieHabit(N);
  VV.hu = null;
  persist();
}
// la tenue de la personne sur le villageois affiché (le modèle est refait si la place n'avait pas la sienne)
function vieHabit(N) {
  const p = N.P;
  if (!p || N.vv === p.t || typeof mdlOf !== 'function') return;
  const th = PAY.th,
    o = N.veille ? 'garde' : N.job ? (N.job.k === 'troupe' ? 'troupe' : N.job.o) : undefined,
    g = mdlOf('pnj.villageois', { th, v: p.t, o }, 't' + th + 'v' + p.t + (o ? 'o' + o : ''), { cast: false });
  PAY.root.remove(N.g);
  g.position.copy(N.g.position);
  g.rotation.y = N.g.rotation.y;
  N.g = g;
  N.lant = null; // (la lanterne d'un garde était sur l'ancien modèle : lobby/rendu-vie.js la refait)
  N.vv = p.t;
  PAY.root.add(g);
}
// les personnes présentes (celles qu'on voit sur l'île)
const vieGens = q =>
  Object.values(vieS().h)
    .filter(p => !p.hors && (!q || p.q === q))
    .sort((a, b) => +a.id.slice(1) - +b.id.slice(1));
const vieN = p => ((typeof PAY === 'object' && PAY.pnj) || []).find(N => N.P === p) || null;
// ---- chez lui : le hameau le plus proche de son bâtiment (les vrais modèles du nouveau rendu), sinon son bâtiment
function vieChez(p) {
  const N = vieN(p),
    B = N && (N.B || save.vil.find(B => B.id === N.home)),
    H =
      typeof RNM === 'object' && RNM.sites && RNM.sites.hameaux && RNM.sites.hameaux.length ? RNM.sites.hameaux : null;
  if (H) {
    const i = (+p.id.slice(1) || 0) % H.length;
    return { x: H[i].x, z: H[i].z, nom: 'une maison du hameau', hameau: i };
  }
  if (B)
    return {
      x: B.x,
      z: B.z,
      nom: ('près de ' + (typeof parArt === 'function' ? parArt(B.t) : CAT[B.t].n))
        .replace('de le ', 'du ')
        .replace('de les ', 'des '),
      B
    };
  return null;
}
// son décor préféré est-il posé près de chez lui ?
function vieDecorPres(p) {
  const c = vieChez(p);
  if (!c) return false;
  const R = VIE_T.decorRayon + (c.B ? rOf(c.B) : 0);
  return save.vil.some(B => B.t === p.g[1] && Math.hypot(B.x - c.x, B.z - c.z) < R);
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'HUMEUR DU VILLAGE : une jauge de 0 à 100. vieHumeur() rend { v, etat: 0 grognon | 1 normal | 2 content, plus: [[texte, points]…], moins: […] } :
// tout ce que montre le détail de l'encart vient d'ici.
// ---------------------------------------------------------------------------------------------------------------------------------------------
// un événement du village (repas, attaque, fête, coup, visiteur aidé ou chassé) : il compte tout de suite puis s'efface en ligne droite
function vieEv(k, v) {
  if (!vieOn()) return;
  const s = vieS();
  s.ev.push({ k, t: Date.now(), v: v === undefined ? 1 : v });
  if (s.ev.length > 60) s.ev.splice(0, s.ev.length - 60);
  VV.hu = null;
  persist();
}
// une bande de bébés dragons (lobby/bebes.js) : son arrivée inquiète le village, sa défaite le rassure ; une seule fois par bande (save.vie.beb)
function vieBebes(B, k) {
  if (!vieOn()) return;
  if (qtBebes(B, k)) return; // (le livre, lot 2) la chasseuse tire ; pendant la trêve du chapitre 2, le village ne s'inquiète pas (lobby/quetes-choix.js)
  const s = vieS(),
    id = k + B.id;
  s.beb = Array.isArray(s.beb) ? s.beb : [];
  if (s.beb.includes(id)) return;
  s.beb.push(id);
  if (s.beb.length > 12) s.beb.shift();
  vieEv(k);
  if (k === 'defense') vieDire('Les bébés dragons sont repoussés : le village respire');
}
function vieEvSomme(k, now) {
  const H = VIE_T.humeur,
    B = H[k];
  let a = 0;
  for (const e of vieS().ev)
    if (e.k === k) {
      const h = (now - e.t) / 3.6e6;
      if (h >= 0 && h < B[1]) a += B[0] * (e.v || 1) * (1 - h / B[1]);
    }
  return a;
}
function vieHumeurCalc() {
  const H = VIE_T.humeur,
    now = Date.now(),
    vil = save.vil,
    evo = Math.max(1, Math.min(6, save.evo || 1)),
    niv = t => metNiv(vil, t),
    P = [],
    M = [],
    met = (t, v, k) => {
      v = Math.round(v);
      if (v > 0) P.push([t, v, k || '']);
      else if (v < 0) M.push([t, v, k || '']);
    };
  // les repas : la Taverne suit-elle l'île ?
  const tv = niv('taverne'),
    tvMx = Math.min(evo, (CAT.taverne && CAT.taverne.mx) || 3);
  if (!tv) met('Pas de Taverne : on mange froid', -H.repas, 'repas');
  else if (tv >= tvMx) met('Bons repas : la Taverne est au niveau ' + tv, H.repas);
  else met('La Taverne (niveau ' + tv + ') ne suit plus l’île : on mange mal', -H.repas * (1 - tv / tvMx), 'repas');
  met('Les plats que tu as offerts', Math.min(H.platsMax, vieEvSomme('plat', now)));
  // les maisons : belles ? serrées ?
  const pl = niv('maison'),
    plMx = Math.min(evo, (CAT.maison && CAT.maison.mx) || 3),
    hab = metHab(),
    places = H.logisBase + H.logisNiv * pl;
  if (pl >= plMx && pl) met('Belles maisons : le Palais est au niveau ' + pl, H.logis);
  else if (pl)
    met('Maisons moches : le Palais (niveau ' + pl + ') est en retard sur l’île', -H.logis * (1 - pl / plMx), 'logis');
  else met('Pas de maison pour les habitants', -H.logis, 'logis');
  if (hab > places) met('Maisons serrées : ' + hab + ' habitants pour ' + places + ' places', H.serre, 'serre');
  // les décors
  const dec = vil.filter(B => CAT[B.t] && !CAT[B.t].up && CAT[B.t].c).length;
  met(dec + ' décor' + (dec > 1 ? 's' : '') + ' sur l’île', (H.decors * Math.min(dec, H.decorsPlein)) / H.decorsPlein);
  const aime = vieGens().filter(vieDecorPres).length;
  met(
    aime + ' villageois ' + (aime > 1 ? 'ont' : 'a') + ' son décor préféré près de chez lui',
    Math.min(H.decorAimeMax, aime) * H.decorAime
  );
  // les loisirs
  const lois = ['taverne', 'musee', 'sanct', 'fontaine', 'astre', 'statue'].filter(t =>
    vil.some(B => B.t === t)
  ).length;
  met(lois + ' lieu' + (lois > 1 ? 'x' : '') + ' de loisir', Math.min(H.loisirs, lois * H.loisir));
  // le travail
  const R = metRep(),
    tr = hab - metLibres(R),
    part = hab ? tr / hab : 0;
  if (part > H.travailOk)
    met(
      'Trop de travail : ' + tr + ' habitants sur ' + hab + ' au travail',
      (H.travail * (part - H.travailOk)) / (1 - H.travailOk),
      'travail'
    );
  // ce qui est arrivé
  met('La dernière fête', vieEvSomme('fete', now));
  met('Un visiteur aidé : le village est fier', vieEvSomme('fier', now));
  met('Les bébés dragons repoussés', vieEvSomme('defense', now));
  met('Une attaque de bébés dragons', vieEvSomme('attaque', now), 'attaque');
  met('Un visiteur chassé : le village râle', vieEvSomme('rale', now), 'rale');
  qtHumeur(met, now); // (le livre, lot 2) les services rendus aux habitants (lobby/quetes.js)
  met('Des villageois frappés', Math.max(H.coupsMax, vieEvSomme('coup', now)), 'coup');
  if (vieBrute()) met('Tu es la brute du village', H.brute, 'brute');
  if (vieS().dev) met('Coup de pouce du mode DEV', vieS().dev);
  const v = Math.max(
    0,
    Math.min(100, Math.round(H.base + P.reduce((a, q) => a + q[1], 0) + M.reduce((a, q) => a + q[1], 0)))
  );
  P.sort((a, b) => b[1] - a[1]);
  M.sort((a, b) => a[1] - b[1]);
  return { v, etat: v < H.grognon ? 0 : v > H.content ? 2 : 1, plus: P, moins: M };
}
// (gardée 2 s : la boucle la lit à chaque image)
function vieHumeur() {
  const now = performance.now();
  if (!VV.hu || now - VV.huT > 2000) {
    VV.hu = vieHumeurCalc();
    VV.huT = now;
  }
  return VV.hu;
}
const VIE_ETATS = ['grognon', 'normal', 'content'];
// ---- ce que l'humeur change : la production (de −15 % à +15 %, en ligne droite autour de 50), les quêtes et les visiteurs (lot 2), les habitants
function vieProd() {
  if (!vieOn()) return 1;
  const H = VIE_T.humeur,
    v = vieHumeur().v;
  return (
    (1 +
      H.prod *
        Math.max(
          -1,
          Math.min(
            1,
            v < H.grognon ? (v - H.grognon) / H.grognon : v > H.content ? (v - H.content) / (100 - H.content) : 0
          )
        )) *
    qtProdK() // (le livre, lot 2) les suites des visiteurs : la barde, l'eau qui brille (lobby/quetes-choix.js)
  );
}
const vieQuetesK = () => (vieOn() ? VIE_T.humeur.quetes[vieHumeur().etat] : 1),
  vieVisiteursK = () => (vieOn() ? VIE_T.humeur.visiteurs[vieHumeur().etat] : 1);
function vieHabPlus() {
  if (!vieOn()) return 0;
  const q = qtHabPlus(); // (le livre, lot 2) la famille de voyageurs accueillie (lobby/quetes-choix.js)
  if (!save.vie || !Number.isFinite(save.vie.plus)) return q;
  return Math.max(-VIE_T.humeur.plusMax, Math.min(VIE_T.humeur.plusMax, save.vie.plus)) + q;
}
// content assez longtemps : quelqu'un s'installe ; grognon trop longtemps : quelqu'un s'en va (deux fois par seconde au plus, lobby/vie-pnj.js : vieTick)
function vieHabitants() {
  const s = vieS(),
    H = VIE_T.humeur,
    e = vieHumeur().etat,
    now = Date.now();
  if (!s.hu || s.hu.e !== e) s.hu = { e, t: now };
  const d = e === 2 ? H.heuresArrive : e === 0 ? H.heuresPart : 0;
  if (!d || now - s.hu.t < d * 3.6e6) return;
  s.hu.t = now;
  const avant = metHab();
  if (e === 2 && s.plus < H.plusMax) {
    s.plus++;
    if (metHab() === avant) {
      s.plus--; // le village est plein (12)
      return;
    }
    VV.arrive = 1; // le prochain nouveau venu est annoncé par son nom (vieApresMake → vieAnnonces)
    vieDire('Le village est content : un nouvel habitant s’installe', 'new');
  } else if (e === 0 && s.plus > -H.plusMax) {
    // celui qui t'aime le moins parmi ceux qui n'ont pas de métier (sinon le dernier arrivé)
    const L = vieGens('h'),
      libres = L.filter(p => p.j === 'libre'),
      p = (libres.length ? libres : L).sort((a, b) => (vieMem(a).a || 0) - (vieMem(b).a || 0))[0];
    s.plus--;
    if (metHab() === avant || !p) {
      s.plus++;
      return;
    }
    p.hors = 1;
    vieDire(p.n + ' en a assez : ' + (p.t === 1 ? 'elle' : 'il') + ' quitte le village', '');
  } else return;
  VV.hu = null;
  persist();
}
// une annonce du village : sous le bandeau (l'annonce commune de l'ATH), jamais au milieu
function vieDire(t, marque) {
  toast(t, marque ? { marque } : undefined);
  toastT = 5;
}
// ---- la brutalité : chaque coup compte 1 et s'oublie avec le temps ; au-dessus de bruteA tu es « la brute du village », jusqu'à redescendre sous bruteFin
function vieBrutalite() {
  const s = vieS(),
    C = VIE_T.coups,
    now = Date.now(),
    d = (now - (s.br.t || now)) / 60000 / C.oubli;
  if (d > 0.01) {
    s.br.n = Math.max(0, (s.br.n || 0) - d);
    s.br.t = now;
  }
  if (!s.br.on && s.br.n >= C.bruteA) s.br.on = 1;
  else if (s.br.on && s.br.n < C.bruteFin) s.br.on = 0;
  return s.br;
}
const vieBrute = () => vieOn() && !!vieBrutalite().on;
// ---- les prix du Marchand : une marchande qui boude vend plus cher, et la brute paie plus cher (lobby/metiers.js : metPrix)
function viePrixK() {
  if (!vieOn()) return 1;
  const C = VIE_T.coups;
  return (
    (vieGens('h').some(p => p.j === 'marchande' && vieBoude(p)) ? 1 + C.prix : 1) *
    (vieBrute() ? 1 + C.prixBrute : 1) *
    qtPrixK() // (le livre, lot 2) la bannière du Roi des nuages, le percepteur (lobby/quetes-choix.js)
  );
}
// ---- le bouton DEV du lot et ses outils (lobby/dev.js : ldevDraw)
function vieDevHtml(B) {
  if (!vieIci()) return '';
  const on = vieOpts().l1 !== 0;
  let h = B('vie:l1', 'Le livre · lot 1 : la vie du village : ' + (on ? 'oui' : 'non'), on);
  if (on) {
    const hu = vieHumeur();
    h +=
      B('vie:hp', '· Humeur + 15 (là : ' + hu.v + ', ' + VIE_ETATS[hu.etat] + ')') +
      B('vie:hm', '· Humeur − 15') +
      B('vie:h0', '· Humeur : enlever mes coups de pouce', !!vieS().dev) +
      B(
        'vie:fete',
        typeof vieFeteOn === 'function' && vieFeteOn() ? '· Arrêter la fête' : '· Lancer la fête du village'
      ) +
      B('vie:plats', '· Un plat de chaque dans ma besace') +
      B('vie:boude', '· Faire bouder le villageois le plus proche') +
      B('vie:brute', '· Devenir la brute du village', vieBrute()) +
      B('vie:paix', '· Tout le monde me pardonne') +
      B('vie:temps', '· Avancer de 6 heures (humeur, habitants)') +
      B('vie:raz', '· Remettre la vie du village à zéro');
  }
  return h;
}
function vieDev(a) {
  if (typeof a !== 'string' || !a.startsWith('vie:')) return false;
  const s = vieS();
  if (a === 'vie:l1') {
    vieOptPose('l1', vieOpts().l1 !== 0 ? 0 : 1);
    if (typeof vieEteindre === 'function' && !vieOn()) vieEteindre();
    if (typeof pnjMake === 'function') pnjMake();
  } else if (a === 'vie:hp' || a === 'vie:hm') {
    s.dev = (s.dev || 0) + (a === 'vie:hp' ? 15 : -15);
    toast('Humeur du village : ' + vieHumeurCalc().v);
  } else if (a === 'vie:h0') s.dev = 0;
  else if (a === 'vie:fete') {
    if (typeof vieFeteOn === 'function' && vieFeteOn()) vieFeteFin(true);
    else if (typeof vieFeteLancer === 'function') vieFeteLancer(true);
  } else if (a === 'vie:plats') {
    for (const k of VIE_PLATS) s.pl[k] = Math.min(VIE_T.platsMax, (s.pl[k] || 0) + 1);
    toast('Un plat de chaque dans ta besace');
  } else if (a === 'vie:boude') {
    const N = typeof vieProche === 'function' ? vieProche(40) : null;
    if (N && typeof vieCoup === 'function') vieCoup(N, {});
    else toast('Aucun villageois près de toi');
  } else if (a === 'vie:brute') {
    s.br = { n: VIE_T.coups.bruteA + 2, t: Date.now(), on: 1 };
    toast('Tu es la brute du village');
  } else if (a === 'vie:paix') {
    for (const p of Object.values(s.h)) {
      const m = vieMem(p);
      m.b = m.r = 0;
      delete m.q;
      if (m.a < 0) m.a = 0;
    }
    s.br = { n: 0, t: Date.now(), on: 0 };
    s.ev = s.ev.filter(e => e.k !== 'coup');
    toast('Tout le monde te pardonne');
  } else if (a === 'vie:temps') {
    const d = 6 * 3.6e6;
    for (const e of s.ev) e.t -= d;
    if (s.hu) s.hu.t -= d;
    s.br.t -= d;
    if (s.f) s.f.t -= d;
    for (const p of Object.values(s.h)) for (const m of Object.values(p.m || {})) if (m.b) m.b -= d;
    toast('6 heures ont passé');
  } else if (a === 'vie:raz') {
    delete save.vie;
    if (typeof vieEteindre === 'function') vieEteindre();
    if (typeof pnjMake === 'function') pnjMake();
    toast('La vie du village repart de zéro');
  }
  VV.hu = null;
  return true;
}
