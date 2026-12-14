// [lobby/expe-table.js] (le livre, lot 5 « les expéditions ») TOUS les chiffres et les textes du lot : une seule table, L5_T, puis les six îlots (L5_ILOTS) et les mots du retour.
// Rien de ce qui suit n'est décidé par Grand Dieu tout-puissant : ce sont des propositions, à régler en jouant (barème dans claude/maj-livre.md).
const L5_T = {
  // ---- les quatre durées (validé : 1 heure, 4 heures, une nuit de 9 h, 12 heures) ; f : combien de butin, en « heures de base » (une longue sortie rapporte un peu moins par heure, mais on la lance moins souvent)
  durees: {
    court: { n: '1 heure', h: 1, f: 1 },
    long: { n: '4 heures', h: 4, f: 3.5 },
    nuit: { n: 'Une nuit', h: 9, f: 7.2 }, // validé le 14/12 : une nuit = 9 heures (le soir → le matin)
    jour: { n: '12 heures', h: 12, f: 9.2 } // ajoutée le 14/12 (« mets un 9 et un 12 »)
  },
  // ---- le Port : son niveau (1 à 6) ouvre les îlots (l'îlot n demande un Port de niveau n) et rend chaque butin plus riche
  port: {
    riche: [0, 1, 1.08, 1.16, 1.25, 1.35, 1.45] // × le butin, selon le niveau du Port
  },
  // ---- le compagnon qui part : sa compétence (1 à 6) rend le butin plus riche ; son élément compte selon l'îlot
  comp: {
    riche: [0, 1, 1.05, 1.1, 1.15, 1.2, 1.25], // × le butin, selon le niveau de sa compétence
    meme: 1.5, // son élément est celui de l'îlot : × 1,5 (et ses trouvailles aussi)
    contraire: 0.75, // l'élément contraire : × 0,75 (proposition)
    contraires: { feu: 'eau', eau: 'feu', terre: 'vent', vent: 'terre', bois: 'elec', elec: 'bois' },
    amitie: { court: 2, long: 4, nuit: 6, jour: 7 } // les points d'amitié gagnés au retour (une partie finie avec lui : 6)
  },
  // ---- ce que deviennent les trouvailles
  graine: { heures: 3, pousse: 3 }, // une graine plantée à la Serre céleste pousse 3 h (pousse), puis donne 3 heures de sa production d'éclats (heures), à ramasser (14/12 : « c'est un boost, mais pas immédiat ») ; gardée tant que la Serre n'est pas bâtie
  // ---- le bateau volant, sur l'île
  bateau: {
    deux: 4, // le Port de ce niveau donne un deuxième bateau : deux expéditions en même temps (validé le 14/12)
    cote: 9, // (V22.22) le deuxième bateau s'amarre à 9 m à côté du premier, au bout du quai (et attend à côté de lui au large)
    vol: 45, // secondes pour aller du quai à l'îlot (et autant pour revenir) ; plus court pour une sortie très courte (DEV)
    haut: 3.2, // il flotte à 3,2 m au-dessus du ponton, à quai
    loin: 900, // au-delà, on ne le dessine plus (m)
    voir: 9 // on peut toucher le Port à moins de 9 m de son ponton
  },
  // ---- le quai : sa longueur s'adapte au bord de l'île (il dépasse dans le vide)
  quai: { mini: 16, maxi: 44, vide: 8 },
  journal: 6, // les dernières sorties gardées dans le carnet du Port
  devSecondes: 40 // le bouton DEV « sortie éclair » : une expédition de 40 secondes
};
// ---- les six îlots, un par niveau du Port. el : son élément ; r : par « heure de base », [mini, maxi] de chaque ressource (or, éclats, Alzium, Marbrufle) ;
// t : les trouvailles, en chances par heure de base (1,5 = une et demie en moyenne). piece : une pièce pour la Forge ; oeuf : un œuf pour le Nid ; graine : pour la Serre ;
// plan : un plan de décor (pris dans plans).
const L5_ILOTS = [
  {
    id: 'roc',
    n: 'le Rocher Chantant',
    el: 'terre',
    s: 'Un gros caillou qui fredonne quand le vent passe. On y casse de l’Alzium.',
    r: { or: [40, 70], az: [10, 16], mb: [4, 8] },
    t: { piece: 0.12, plan: 0.06 },
    plans: ['caisses', 'rocher', 'lanterne']
  },
  {
    id: 'bosquet',
    n: 'le Bosquet suspendu',
    el: 'bois',
    s: 'Une forêt accrochée sous un nuage, pleine de graines qui volent.',
    r: { or: [50, 80], ecl: [8, 14] },
    t: { graine: 0.6, plan: 0.08 },
    plans: ['fleurs', 'buisson', 'champi']
  },
  {
    id: 'recifs',
    n: 'les Récifs du Vent',
    el: 'vent',
    s: 'Des rochers qui tournent dans les courants. Les épaves y laissent de tout.',
    r: { or: [110, 170], ecl: [6, 10] },
    t: { plan: 0.25, piece: 0.08 },
    plans: ['banniere', 'arche', 'colonne', 'fontaine']
  },
  {
    id: 'caldeira',
    n: 'la Caldeira de Braise',
    el: 'feu',
    s: 'Un volcan endormi. Le métal y coule tout seul, encore chaud.',
    r: { or: [60, 90], az: [18, 28], mb: [8, 14] },
    t: { piece: 0.5 },
    plans: ['statue', 'colonne']
  },
  {
    id: 'lagon',
    n: 'le Lagon des Brumes',
    el: 'eau',
    s: 'Un lac perché dans le ciel. Des dragonnes y pondent au calme.',
    r: { or: [70, 100], ecl: [18, 28] },
    t: { oeuf: 0.22, graine: 0.4 },
    plans: ['fontaine', 'palmier']
  },
  {
    id: 'aiguille',
    n: 'l’Aiguille des Orages',
    el: 'elec',
    s: 'Le plus loin, le plus haut. La foudre y tombe sur des trésors.',
    r: { or: [180, 260], az: [26, 38], mb: [14, 22] },
    t: { piece: 0.35, oeuf: 0.18, plan: 0.3 },
    plans: ['astre', 'statue', 'arche']
  }
];
// ---- les mots : ce qu'on trouve, ce que dit le compagnon au retour
const L5_MOTS = {
  piece: ['pièce pour la Forge', 'pièces pour la Forge'],
  oeuf: ['œuf de dragon', 'œufs de dragon'],
  graine: ['graine pour la Serre', 'graines pour la Serre'],
  plan: ['plan de décor', 'plans de décor'],
  retour: [
    'Ouf, on est rentrés ! Le bateau tient encore.',
    'Tu aurais vu ça ! J’ai tout mis dans la cale.',
    'Mission accomplie. Bon, j’ai un peu perdu une rame.',
    'Le ciel était beau. Le butin aussi.'
  ],
  meme: 'Cet îlot, c’est chez moi : j’ai trouvé les bons coins.',
  contraire: 'Pas mon élément, là-bas… J’ai fait ce que j’ai pu.'
};
