// [lobby/bientot-table.js] LE LIVRE, lot 3 « les bâtiments “Bientôt” et la nouvelle économie » (commande du 12/12 de Grand Dieu tout-puissant ; fiche claude/maj-livre.md).
// Sur son île d'essai seulement, chez lui, au plan du village (niveau 6), derrière le bouton DEV « Le livre · lot 3 : les bâtiments » (localStorage « ile5-livre », clé l3).
// Ce fichier : LA TABLE DES CHIFFRES du lot (L3_T) et LES DONNÉES : les 22 nouveaux bâtiments (L3_BAT : nom, rôle, place, niveau d'ouverture), ce qui s'ouvre à chaque niveau
// pour les 14 d'avant (L3_NIV), le stock du marchand ambulant (L3_OFFRES), les blasons et les couleurs du siège du crew.
// La suite : lobby/bientot.js (l'état, les règles), lobby/bientot-modeles.js (le chantier, le Moulin, la Serre, le mât), lobby/bientot-monde.js (ce qui se voit sur l'île),
// lobby/bientot-panneaux.js (les pages). Ailleurs (vraies îles, visites, bouton éteint, niveaux 1 à 5) : rien ne change.
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LA TABLE DU LOT 3. Aucun chiffre n'est décidé par Grand Dieu tout-puissant : tout se règle ici.
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L3_T = {
  // 3.1 · les chantiers « Bientôt »
  chantier: {
    coeur: [0.36, 3.4, 12], // le chantier au milieu de la place : cette part du rayon de la place, entre 3,4 et 12 m
    clair: [9, 0.75], // la clairière : rien ne pousse à moins de 9 m de la palissade, ni dans les trois quarts de la place
    piquets: 7.5, // mètres entre deux piquets à fanion autour de la place
    cherche: 75, // mètres : jusqu'où une place se décale pour ne gêner ni un bâtiment, ni un chemin, ni l'eau
    pente: 3.5, // mètres : l'écart de hauteur accepté sous le chantier
    voir: 4.5, // mètres : « Voir » près du panneau
    loin: 340 // mètres : au-delà, le chantier n'est pas dessiné
  },
  // 3.3 · la nouvelle économie : une ressource, un bâtiment
  moulin: {
    parHeure: [0, 30, 45, 65, 90, 120, 160], // or par heure, selon le niveau du Moulin (× l'humeur du village, lot 1)
    plafond: 8, // heures de production gardées
    mini: 10 // on ne ramasse pas moins
  },
  serre: {
    parHeure: [0, 8, 12, 17, 23, 30, 40], // éclats par heure (pour le héros incarné), selon le niveau de la Serre céleste
    plafond: 8,
    mini: 5
  },
  // bâtir et améliorer le Moulin et la Serre : le barème des bâtiments (BAR, lobby/materiaux.js) × ça ; le chantier dure tant de minutes par niveau
  prixK: 0.6,
  minutes: [0, 1, 5, 20, 60, 180, 480],
  passe: 5, // mètres : on ramasse en passant à cette distance du bâtiment
  // la Mine d'Alzium : la réserve de la Mine (lobby/recoltes.js) est en Alzium ; un or de l'ancienne Mine d'étoiles = tant d'Alzium
  mine: { k: 0.25 },
  // « Marbrufle : parfois le butin d'une partie » : une chance sur… à chaque partie finie, et combien
  butin: { chance: 0.3, mb: [10, 30], victoire: 2 }, // (× 2 si la partie est gagnée)
  // 3.4 · le siège du crew
  siege: { adjoints: 2, nom: 24 }, // adjoints nommés par le chef, au plus ; lettres du nom du crew
  // 3.4 · le marchand ambulant : 4 offres par jour, dont une rare ; une offre s'achète une fois par jour
  marchand: { communes: 3, rares: 1 }
};
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES 22 NOUVEAUX BÂTIMENTS. id · n : le nom · le : « le / la / l' » · role : son rôle en une ligne · p : [x, z, rayon de la place] (le croquis du 10/12, recalé à l'écran par l3Plan)
// niv : le niveau de l'île où il s'ouvre (prop : 1 = une proposition, pas tranchée) · q : son quartier · ouvert : 1 = il s'ouvre pour de bon dans ce lot
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L3_Q = {
  nord: 'Au nord, les combats',
  est: 'À l’est',
  ouest: 'À l’ouest',
  sud: 'Au sud',
  tour: 'Tout autour de l’île'
};
const L3_BAT = [
  // Nord, les combats
  {
    id: 'colisee',
    n: 'Colisée des boss',
    le: 'le ',
    role: 'Les grands boss, à affronter avec tout le crew.',
    p: [130, -225, 44],
    niv: 6,
    q: 'nord'
  },
  {
    id: 'arene',
    n: 'Arène',
    le: 'l’',
    role: 'Des duels et des tournois entre joueurs.',
    p: [-130, -235, 42],
    niv: 5,
    q: 'nord'
  },
  {
    id: 'tourdefis',
    n: 'Tour des défis',
    le: 'la ',
    role: 'Une tour à gravir, étage après étage.',
    p: [10, -255, 26],
    niv: 4,
    prop: 1,
    q: 'nord'
  },
  {
    id: 'terrain1',
    n: 'Terrain de mini-jeux',
    le: 'le ',
    role: 'La place d’un futur mini-jeu.',
    p: [-95, -110, 22],
    niv: 2,
    prop: 1,
    q: 'nord'
  },
  {
    id: 'terrain2',
    n: 'Terrain de mini-jeux',
    le: 'le ',
    role: 'La place d’un futur mini-jeu.',
    p: [90, -115, 22],
    niv: 4,
    prop: 1,
    q: 'nord'
  },
  {
    id: 'terrain3',
    n: 'Terrain de mini-jeux',
    le: 'le ',
    role: 'La place d’un futur mini-jeu.',
    p: [-10, -325, 24],
    niv: 6,
    prop: 1,
    q: 'nord'
  },
  // Est
  {
    id: 'ecole',
    n: 'École des héros',
    le: 'l’',
    role: 'Les compagnons s’y entraînent.',
    p: [145, 20, 30],
    niv: 4,
    q: 'est'
  },
  {
    id: 'serre',
    n: 'Serre céleste',
    le: 'la ',
    role: 'Elle fait pousser des éclats, avec le temps.',
    p: [215, -155, 22],
    niv: 2,
    q: 'est',
    ouvert: 1
  },
  {
    id: 'moulin',
    n: 'Moulin',
    le: 'le ',
    role: 'Il moud le grain des fermes : de l’or, avec le temps.',
    p: [280, -110, 20],
    niv: 1,
    q: 'est',
    ouvert: 1
  },
  {
    id: 'auberge',
    n: 'Auberge des voyageurs',
    le: 'l’',
    role: 'Les visiteurs de passage y dorment.',
    p: [320, -20, 30],
    niv: 3,
    prop: 1,
    q: 'est'
  },
  {
    id: 'port',
    n: 'Port des nuages',
    le: 'le ',
    role: 'Les bateaux volants partent en expédition.',
    p: [410, -20, 28],
    niv: 3,
    q: 'est'
  },
  {
    id: 'phare',
    n: 'Phare',
    le: 'le ',
    role: 'Il guide les bateaux volants dans la nuit.',
    p: [395, 75, 24],
    niv: 6,
    q: 'est'
  },
  {
    id: 'coffre',
    n: 'Coffre du crew',
    le: 'le ',
    role: 'Les trésors que le crew met en commun.',
    p: [205, -220, 24],
    niv: 4,
    q: 'est'
  },
  {
    id: 'jardin',
    n: 'Jardin des esprits',
    le: 'le ',
    role: 'Un jardin calme, pour se souvenir.',
    p: [355, -225, 32],
    niv: 6,
    q: 'est'
  },
  // Ouest
  {
    id: 'marche',
    n: 'Grand Marché',
    le: 'le ',
    role: 'Les étals de tous les marchands de l’île.',
    p: [-145, 20, 30],
    niv: 3,
    q: 'ouest'
  },
  { id: 'forge', n: 'Forge', le: 'la ', role: 'On y forge les armes rares.', p: [-240, -5, 30], niv: 4, q: 'ouest' },
  {
    id: 'biblio',
    n: 'Bibliothèque-Observatoire',
    le: 'la ',
    role: 'Les savoirs de l’île, et le ciel de près.',
    p: [-245, 130, 30],
    niv: 6,
    q: 'ouest'
  },
  // Sud
  {
    id: 'theatre',
    n: 'Théâtre',
    le: 'le ',
    role: 'Des spectacles pour tout le village.',
    p: [-130, 255, 32],
    niv: 3,
    q: 'sud'
  },
  { id: 'nid', n: 'Nid de dragons', le: 'le ', role: 'On y élève ses dragons.', p: [-300, 235, 40], niv: 5, q: 'sud' },
  {
    id: 'bains',
    n: 'Bains thermaux',
    le: 'les ',
    role: 'On s’y repose entre deux parties.',
    p: [245, 205, 34],
    niv: 5,
    q: 'sud'
  },
  {
    id: 'couture',
    n: 'Atelier de couture',
    le: 'l’',
    role: 'Les tenues se cousent ici.',
    p: [135, 195, 26],
    niv: 3,
    prop: 1,
    q: 'sud'
  },
  // la Place des trophées : des socles de statues en cercle autour de la Grand-Place (cercle : 1)
  {
    id: 'trophees',
    n: 'Place des trophées',
    le: 'la ',
    role: 'Les statues des exploits du crew.',
    p: [0, 100, 30],
    niv: 3,
    q: 'sud',
    cercle: 1
  },
  // Tout autour : les six temples (9 m) et les quatre Tours de garde (7 m)
  {
    id: 'tfeu',
    n: 'Temple du Feu',
    le: 'le ',
    role: 'Le temple de l’élément Feu.',
    p: [-170, -350, 44],
    niv: 1,
    prop: 1,
    q: 'tour',
    fam: 'temple'
  },
  {
    id: 'tnature',
    n: 'Temple de la Nature',
    le: 'le ',
    role: 'Le temple de l’élément Nature.',
    p: [175, -345, 44],
    niv: 3,
    prop: 1,
    q: 'tour',
    fam: 'temple'
  },
  {
    id: 'tvent',
    n: 'Temple du Vent',
    le: 'le ',
    role: 'Le temple de l’élément Vent.',
    p: [0, -405, 44],
    niv: 6,
    prop: 1,
    q: 'tour',
    fam: 'temple'
  },
  {
    id: 'teau',
    n: 'Temple de l’Eau',
    le: 'le ',
    role: 'Le temple de l’élément Eau.',
    p: [325, 160, 44],
    niv: 2,
    prop: 1,
    q: 'tour',
    fam: 'temple'
  },
  {
    id: 'tterre',
    n: 'Temple de la Terre',
    le: 'le ',
    role: 'Le temple de l’élément Terre.',
    p: [-110, 345, 44],
    niv: 4,
    prop: 1,
    q: 'tour',
    fam: 'temple'
  },
  {
    id: 'telec',
    n: 'Temple de l’Élec',
    le: 'le ',
    role: 'Le temple de l’élément Élec.',
    p: [405, -150, 44],
    niv: 5,
    prop: 1,
    q: 'tour',
    fam: 'temple'
  },
  {
    id: 'garde1',
    n: 'Tour de garde',
    le: 'la ',
    role: 'Elle veille sur le bord de l’île.',
    p: [-335, -250, 28],
    niv: 2,
    q: 'tour',
    fam: 'garde'
  },
  {
    id: 'garde2',
    n: 'Tour de garde',
    le: 'la ',
    role: 'Elle veille sur le bord de l’île.',
    p: [320, -267, 28],
    niv: 2,
    q: 'tour',
    fam: 'garde'
  },
  {
    id: 'garde3',
    n: 'Tour de garde',
    le: 'la ',
    role: 'Elle veille sur le bord de l’île.',
    p: [302, 292, 28],
    niv: 2,
    q: 'tour',
    fam: 'garde'
  },
  {
    id: 'garde4',
    n: 'Tour de garde',
    le: 'la ',
    role: 'Elle veille sur le bord de l’île.',
    p: [-250, 345, 28],
    niv: 2,
    q: 'tour',
    fam: 'garde'
  }
];
// les 22 sortes, dans l'ordre de la boutique de l'Atelier : les trois terrains, les six temples et les quatre tours comptent chacun pour une
const L3_SORTES = [
  ['moulin'], ['serre'], ['garde1', 'garde2', 'garde3', 'garde4'], ['terrain1', 'terrain2', 'terrain3'], ['marche'], ['theatre'], ['trophees'], ['port'], ['auberge'], ['couture'],
  ['forge'], ['ecole'], ['coffre'], ['tourdefis'], ['arene'], ['bains'], ['nid'], ['colisee'], ['biblio'], ['jardin'], ['phare'],
  ['tfeu', 'teau', 'tnature', 'tterre', 'telec', 'tvent']
]; // prettier-ignore
// 3.2 · ce qui s'ouvre à chaque niveau, pour les 14 en jeu (validé ; la Citadelle et le Hall sont là dès le début). Les nouveaux : leur ligne de L3_BAT.
const L3_NIV = {
  hall: 1, mairie: 1, atelier: 1, sanct: 1, marchand: 1, maison: 1, mine: 1, carriere: 1,
  armes: 2, elem: 2, camp: 2,
  taverne: 3,
  musee: 4
}; // prettier-ignore
// les noms qui changent sur l'île d'essai (3.3, 3.4) : [le nom, « le nom » dans une phrase, la ligne du catalogue]
const L3_NOMS = {
  mine: ['Mine d’Alzium', 'la Mine d’Alzium', 'Alzium à chaque partie'],
  marchand: ['Marchand ambulant', 'le Marchand ambulant', 'Quatre offres par jour'],
  maison: ['Palais du crew', 'le Palais du crew', 'Le siège du crew']
};
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE MARCHAND AMBULANT. Une offre : id · n : son nom · s : ce qu'elle donne, en une phrase · prix : { or, az, mb } · don : ce qu'elle donne
//   don.or / az / mb / ecl : une ressource · don.plat : n plats au hasard (lot 1) · don.deco : [clé du catalogue, combien] dans l'Inventaire · don.bourse : la bourse de départ
//   don.h : [bâtiment, heures] de récolte d'avance · rares : don.plan (un décor rare dans l'Inventaire, sans attendre son niveau), don.tenue, don.oeuf
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L3_OFFRES = {
  communes: [
    { id: 'az', n: 'Caisse d’Alzium', s: '+30 Alzium', prix: { or: 180 }, don: { az: 30 } },
    { id: 'mb', n: 'Chariot de Marbrufle', s: '+120 Marbrufle', prix: { or: 200 }, don: { mb: 120 } },
    { id: 'ecl', n: 'Bourse d’éclats', s: '+60 éclats pour ton héros', prix: { or: 160 }, don: { ecl: 60 } },
    { id: 'troc1', n: 'Troc : ton Alzium', s: '+260 or contre ton Alzium', prix: { az: 25 }, don: { or: 260 } },
    {
      id: 'troc2',
      n: 'Troc : ton Marbrufle',
      s: '+20 Alzium contre ton Marbrufle',
      prix: { mb: 150 },
      don: { az: 20 }
    },
    {
      id: 'plats',
      n: 'Panier du voyageur',
      s: 'trois plats au hasard, à offrir aux villageois',
      prix: { or: 90 },
      don: { plat: 3 }
    },
    {
      id: 'lant',
      n: 'Lot de lanternes',
      s: 'trois lanternes dans ton Inventaire',
      prix: { or: 70 },
      don: { deco: ['lanterne', 3] }
    },
    {
      id: 'fleurs',
      n: 'Graines de fleurs',
      s: 'cinq massifs de fleurs dans ton Inventaire',
      prix: { or: 60 },
      don: { deco: ['fleurs', 5] }
    },
    {
      id: 'bourse',
      n: 'Bourse de départ',
      s: 'de l’or au départ de ta prochaine partie',
      prix: { or: 60 },
      don: { bourse: 1 }
    },
    {
      id: 'engrais',
      n: 'Sac d’engrais',
      s: 'la Serre céleste gagne 3 heures de récolte',
      prix: { or: 120 },
      don: { h: ['serre', 3] }
    },
    {
      id: 'meule',
      n: 'Meule neuve',
      s: 'le Moulin gagne 3 heures de récolte',
      prix: { az: 12 },
      don: { h: ['moulin', 3] }
    }
  ],
  rares: [
    {
      id: 'plan1',
      n: 'Plan de décor : l’Astrolabe',
      s: 'un Astrolabe dans ton Inventaire, sans attendre son niveau',
      prix: { or: 900, az: 60 },
      don: { plan: 'astre' }
    },
    {
      id: 'plan2',
      n: 'Plan de décor : la Fontaine',
      s: 'une Fontaine dans ton Inventaire, sans attendre son niveau',
      prix: { or: 600, az: 40 },
      don: { plan: 'fontaine' }
    },
    {
      id: 'plan3',
      n: 'Plan de décor : la Statue',
      s: 'une Statue dans ton Inventaire, sans attendre son niveau',
      prix: { or: 450, az: 30 },
      don: { plan: 'statue' }
    },
    {
      id: 'tenue1',
      n: 'Tenue : la cape du voyageur des nuages',
      s: 'gardée dans ta malle, pour ton perso',
      prix: { or: 1200 },
      don: { tenue: 'Cape du voyageur des nuages' }
    },
    {
      id: 'tenue2',
      n: 'Tenue : l’habit de fête',
      s: 'gardé dans ta malle, pour ton perso',
      prix: { or: 1000 },
      don: { tenue: 'Habit de fête' }
    },
    {
      id: 'tenue3',
      n: 'Tenue : le manteau de givre',
      s: 'gardé dans ta malle, pour ton perso',
      prix: { or: 1400 },
      don: { tenue: 'Manteau de givre' }
    },
    {
      id: 'oeuf',
      n: 'Œuf de dragon',
      s: 'gardé au chaud, pour le Nid de dragons',
      prix: { or: 1500, az: 80 },
      don: { oeuf: 1 }
    }
  ]
};
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE SIÈGE DU CREW : les blasons (dessinés sur la bannière) et les couleurs
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L3_BLASONS = ['Étoile', 'Couronne', 'Flamme', 'Vague', 'Feuille', 'Éclair', 'Montagne', 'Lune'],
  L3_COULEURS = [
    ['Bleu nuit', '#27408f'],
    ['Rouge braise', '#b4392f'],
    ['Vert forêt', '#2f7d45'],
    ['Violet', '#6a4fb3'],
    ['Or', '#e0a92e'],
    ['Crème', '#f3e6c8'],
    ['Turquoise', '#2aa7a0'],
    ['Noir', '#23232b']
  ];
