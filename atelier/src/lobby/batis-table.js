// [lobby/batis-table.js] (lot B, V22.24) Les chiffres et les textes des bâtiments qui s'ouvrent : tous les chantiers « Bientôt » de l'île d'essai (sauf les 3 terrains de
// mini-jeux) se bâtissent à leur niveau (L3_BAT.niv), à leur place, et ont un rôle, une vraie action, un panneau. L'état : save.l3.six (lobby/batis.js). Propositions de barème.
const L6_T = {
  // le prix pour bâtir et améliorer : celui du Moulin (L3_T.prixK) × ce nombre
  prixK: {
    colisee: 1.6,
    arene: 1.3,
    nid: 1.3,
    biblio: 1.4,
    bains: 1.2,
    tourdefis: 1.1,
    phare: 1.1,
    jardin: 0.8,
    couture: 0.7,
    trophees: 0.8,
    temple: 0.6,
    garde: 0.4
  },
  // ---- la Forge (Braise) : améliorer l'arme d'un compagnon avec des pièces de la Forge (rapportées des expéditions) et de l'or ; indice = le niveau d'avant ;
  // jamais plus haut que le niveau de la Forge
  forge: { pieces: [0, 1, 2, 3, 5, 7], or: [0, 250, 550, 1000, 1700, 2600] },
  // ---- les Bains thermaux (Ondine) : 10 minutes de repos, une fois par jour, puis un bonus d'XP et d'or pour les 3 parties suivantes (% selon le niveau des Bains)
  bains: { minutes: 10, parties: 3, xp: [0, 20, 25, 30, 35, 40, 50], or: [0, 10, 12, 15, 18, 20, 25] },
  // ---- l'Observatoire (Volt) : l'îlot le plus riche du jour rapporte ce % en plus ; la nuit, la lunette : des étoiles filantes, chacune donne des éclats (une fois par nuit)
  biblio: { riche: [0, 30, 35, 40, 45, 50, 60], etoiles: 5, ecl: [0, 8, 10, 12, 15, 18, 22] },
  // ---- le Nid de dragons : un œuf éclot en tant d'heures (selon le niveau du Nid) ; un repas par jour et par bébé (or) ; il grandit en 3 repas ; un bébé par couleur
  nid: {
    eclore: [0, 6, 5, 4, 3, 2.5, 2],
    repas: 60,
    grand: 3,
    couleurs: ['feu', 'eau', 'bois', 'terre', 'elec', 'vent']
  },
  // ---- l'Arène : des duels en 3 manches contre un compagnon (2 gagnées) ; 3 duels par jour ; or gagné (selon le niveau de l'Arène) ; défaite : un peu d'amitié quand même
  arene: { parJour: 3, manches: 3, gagne: 2, or: [0, 60, 80, 100, 130, 160, 200], amitie: 2 },
  // ---- l'École des héros : un compagnon s'y entraîne pendant ton absence ; au bout de tant d'heures (selon le niveau de l'École), sa compétence monte d'un niveau
  // (sans dépasser le niveau de son bâtiment) ; s'il est au plus haut, il gagne de l'amitié
  ecole: { heures: [0, 12, 10, 8, 7, 6, 5], amitie: 8 },
  // ---- la Tour des défis : 6 étages, un défi court par étage, dans l'ordre ; le trésor en haut ; tout se remet à zéro le lundi (heure de Paris)
  tour: { etage: { or: [60, 90, 120, 160, 200, 260] }, tresor: { or: 900, az: 80, mb: 80, ecl: 150 } },
  // ---- le Théâtre : un spectacle chaque soir (la nuit du jeu) ; l'humeur du village monte (points, heures)
  theatre: { humeur: [8, 12], or: 30 },
  // ---- le Grand Marché : tous les étals du marchand ambulant, chaque offre une fois par jour ; une bonne affaire par jour à moitié prix
  marche: { remise: 0.5 },
  // ---- le Coffre du crew (seul : ta réserve) : on dépose et reprend par paquets ; ce qu'il garde au plus, selon son niveau
  coffre: { pas: { or: 200, az: 20, mb: 20 }, plafond: [0, 2000, 4000, 7000, 11000, 16000, 25000] },
  // ---- le Phare : allumé la nuit ; une expédition qui part de nuit rapporte ce % en plus (selon le niveau du Phare)
  phare: { nuit: [0, 20, 25, 30, 35, 40, 50] },
  // ---- les six temples : une offrande d'or par jour ; 24 h de bonus d'éclats (%) pour le héros de son élément
  temple: { offrande: 50, h: 24, ecl: [0, 10, 12, 15, 18, 20, 25] },
  // ---- les Tours de garde : le guet du jour (une fois par jour et par tour) rapporte un peu d'or
  garde: { or: [0, 40, 55, 70, 90, 110, 140] },
  // ---- l'Atelier de couture : une teinture rare s'achète une fois, puis se porte (couleurs de la tenue) ; prix en or
  couture: { prix: [400, 600, 800, 1000, 1300, 1600] },
  // ---- l'Auberge : une fois par semaine, on fait venir un voyageur (un visiteur du lot 2 en plus)
  auberge: {},
  // ---- les animations : distance (m) où l'on voit les étincelles, la fumée, les étoiles ; le bébé dragon qui suit (m derrière, vitesse)
  fx: { loin: 70, bebe: { d: 2.2, cote: -1.6, v: 6 } }
};
// les temples : l'élément de chacun (même forme, couleurs de l'élément)
const L6_TEMPLE = { tfeu: 'feu', teau: 'eau', tnature: 'bois', tterre: 'terre', telec: 'elec', tvent: 'vent' };
// ce que fait chaque bâtiment, en une phrase (le panneau, l'Atelier des bâtisseurs) ; le verbe du bouton
const L6_ROLE = {
  forge: ['Braise y améliore l’arme des compagnons, avec les pièces de la Forge et de l’or.', 'Forger'],
  bains: ['Dix minutes de repos par jour : plus d’XP et d’or pour tes 3 parties suivantes.', 'Se baigner'],
  biblio: [
    'Volt y lit le ciel : l’îlot le plus riche du jour, et la nuit, la lunette et ses étoiles filantes.',
    'Observer'
  ],
  nid: ['On y fait éclore les œufs de dragon ; nourris, les bébés grandissent et te suivent.', 'Couver'],
  arene: ['Des duels en trois manches contre un compagnon.', 'Duel'],
  colisee: ['Le gardien des nuages s’y affronte (chapitre 5), puis un combat plus dur chaque semaine.', 'Combattre'],
  ecole: ['Un compagnon s’y entraîne pendant ton absence.', 'Entraîner'],
  tourdefis: ['Six étages, un défi court par étage, un trésor en haut. Elle se remet à zéro chaque lundi.', 'Monter'],
  theatre: ['Un spectacle chaque soir : le village est de meilleure humeur.', 'Spectacle'],
  marche: ['Tous les étals du marchand ambulant, et une bonne affaire par jour.', 'Acheter'],
  coffre: ['Ta réserve : on y dépose de l’or, de l’Alzium, du Marbrufle, et on les reprend.', 'Déposer'],
  phare: ['Allumé la nuit : les expéditions de nuit rapportent plus.', 'Phare'],
  jardin: ['Un souvenir par chapitre de l’histoire fini.', 'Souvenirs'],
  temple: ['Une offrande par jour : un bonus d’éclats pour les héros de son élément pendant 24 h.', 'Offrande'],
  auberge: ['Les visiteurs y dorment ; une fois par semaine, un voyageur de plus.', 'Accueillir'],
  couture: ['Des teintures rares pour les couleurs de la tenue de ton perso.', 'Teindre'],
  trophees: ['Une statue par exploit.', 'Trophées'],
  garde: ['Le guet du jour : un peu d’or par tour.', 'Guet']
};
// les défis de la Tour : le geste à faire (qtFait, l6Evt) après l'ouverture de l'étage
const L6_DEFIS = [
  { t: 'partie', n: 'Finis une partie' },
  { t: 'recolte', n: 'Fais une récolte' },
  { t: 'duel', n: 'Gagne un duel à l’Arène' },
  { t: 'offrande', n: 'Fais une offrande à un temple' },
  { t: 'expe', n: 'Ramène une expédition' },
  { t: 'victoire', n: 'Gagne une partie' }
];
// les teintures rares de l'Atelier de couture (ajoutées aux couleurs du perso, à acheter)
const L6_TEINTES = [
  ['Pourpre royal', 0x6a1f6e],
  ['Gris lunaire', 0xc9d2dc],
  ['Vert jade', 0x2fa37a],
  ['Bleu nacré', 0x8fc4ee],
  ['Rubis', 0xa8122e],
  ['Doré céleste', 0xf5d36a]
];
// les exploits (Place des trophées) : une statue chacun, dès qu'il est fait
const L6_EXPLOITS = [
  { id: 'ch1', n: 'Chapitre 1 fini', f: () => l6ChapFini(1) },
  { id: 'ch2', n: 'Chapitre 2 fini', f: () => l6ChapFini(2) },
  { id: 'ch3', n: 'La voile retrouvée', f: () => l6ChapFini(3) },
  { id: 'ch4', n: 'Cœur-de-Braise reforgée', f: () => l6ChapFini(4) },
  { id: 'tour', n: 'Le sommet de la Tour des défis', f: () => !!l6S().tourMax },
  { id: 'duel', n: '10 duels gagnés à l’Arène', f: () => (l6S().duelsG || 0) >= 10 },
  { id: 'nid', n: 'Un dragon adulte', f: () => l6S().bebes.some(d => d.r >= L6_T.nid.grand) },
  { id: 'gardien', n: 'Le gardien des nuages vaincu', f: () => l6ChapFini(5) }
];
