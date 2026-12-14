// [lobby/perso-table.js] (le livre, lot 4 « mon perso et ses compagnons », côté île) LA TABLE DU LOT : tous les chiffres sont ici (L4_T, et les valeurs « v » des cases de l'arbre),
// puis les données : l'allure du perso (L4_LOOK), l'arbre aux 12 spécialités (L4_BRANCHES, L4_SPE), les duos cachés (L4_DUOS), les six compagnons (L4_COMP : bâtiment, histoire,
// répliques). Ajouter une tenue, une case ou une réplique = ajouter une ligne ici. Les règles sont dans lobby/perso.js.
const L4_T = {
  // ---- (V22.22, la promenade) à la première personne, lot 4 allumé : ma main a la peau de mon perso, mes manches les couleurs de sa tenue
  fp: {
    // proposition : ces coupes gardent un gantelet (la couleur de la main du modèle) au lieu de la main nue ; [] = la main nue partout
    gantelets: ['armure', 'givre'],
    ombre: 0.8, // le dessous de la main et des doigts : la peau un peu plus sombre (1 = pareil)
    // le Marteau et la Pelle en main (leur modèle de Dernier Toit) : [x, y, z, rx, ry, rz] devant la caméra du lobby
    outils: { marteau: [0.3, -0.24, -0.5, -0.12, -0.1, -0.12], pelle: [0.34, -0.28, -0.55, -0.3, -0.1, -0.14] }
  },
  // ---- mon perso : son niveau monte avec l'XP des parties (l'XP = les éclats gagnés par la partie, comptés une seconde fois pour lui)
  perso: {
    nivMax: 25, // au niveau 25 : 24 points d'arbre (1 par niveau gagné)
    xp0: 80, // l'XP pour passer du niveau 1 au niveau 2
    xpK: 1.16, // chaque niveau demande 16 % de plus que le précédent
    xpParEclat: 1, // 1 éclat gagné en partie = 1 XP
    nom: 14 // lettres au plus du nom du perso
  },
  // ---- l'arbre : « des points comptés » (aller au bout d'une spécialité, ou en mélanger deux ou trois, jamais tout)
  arbre: {
    couts: [1, 1, 2, 2, 3, 3], // le prix en points des 6 cases d'une spécialité (12 points pour aller au bout ; les 12 spécialités en demanderaient 144)
    duo: 4, // un duo caché s'ouvre quand chacune des deux spécialités a 4 points (3 cases)
    presets: 3, // trois préréglages
    reprendre: 0 // l'or que coûte « tout reprendre » dans un préréglage (0 : gratuit)
  },
  // ---- les éléments du perso : il part Neutre ; chaque élément s'achète au Hall des éléments (le prix du 1er, du 2e… jusqu'au 6e)
  elem: { prix: [300, 600, 1000, 1500, 2200, 3000] },
  // ---- les compagnons
  comp: {
    places: [1, 4], // le niveau de l'île qui ouvre la 1re et la 2e place (proposition : le deuxième compagnon au niveau 4)
    attendBat: 1, // proposition : un compagnon arrive quand son bâtiment s'ouvre (0 : il arrive dès le niveau de l'île, et attend devant le chantier)
    niv: { terre: 1, bois: 2, vent: 3, feu: 4, eau: 5, elec: 6 }, // proposition : un compagnon par niveau de l'île
    nivMax: 6, // sa compétence et son arme montent jusqu'à 6 ; jamais plus haut que le niveau de son bâtiment
    prixComp: { or: [0, 200, 450, 900, 1600, 2600], az: [0, 10, 25, 50, 90, 150] }, // pour amener sa compétence au niveau 2, 3… 6 (indice = niveau d'avant)
    prixArme: { or: [0, 250, 550, 1000, 1800, 3000], mb: [0, 20, 45, 90, 160, 260] }, // pareil pour son arme
    bonus: [0, 5, 8, 11, 14, 17, 20], // % de production en plus quand il travaille à son bâtiment, selon le niveau de sa compétence
    amitie: {
      partie: 6, // une partie finie avec lui
      victoire: 3, // en plus si elle est gagnée
      bonjour: 2, // lui parler (une fois par jour)
      paliers: [0, 12, 36, 72, 120], // les points qu'il faut pour être : une connaissance, un camarade, un ami, un grand ami, un frère d'armes
      xpPartage: 0 // % de l'XP du perso qu'il reçoit aussi (rien pour l'instant : il monte à sa boutique)
    },
    suit: { av: 1.3, cote: 1.9, jeu: 0.9, court: 8, bond: 32 }, // il marche à côté de toi : un peu devant (m), sur le côté (m) ; il ne bouge pas pour moins de 0,9 m ; il court au-delà de 8 m, te rejoint d'un bond au-delà de 32 m
    vitesse: [3.4, 8], // m/s : au pas, à la course
    parle: 3.4, // m : à cette distance, « Parler » ouvre sa fiche
    bulle: { dure: 5200, entre: 24000, cham: 70000, loin: 16 }, // ms : une bulle dure 5,2 s ; au moins 24 s entre deux bulles ; une chamaillerie toutes les 70 s au plus ; on ne l'entend pas à plus de 16 m
    poste: 2.6 // m : au travail, il se tient à cette distance sur le côté de la porte de son bâtiment
  },
  // ---- (le plan pour les parties, pas encore branché) la force d'un compagnon selon le nombre de joueurs : une part de la puissance de mon perso
  force: { 1: 1 / 2, 2: 1 / 3, 3: 1 / 4, 4: 1 / 5 },
  // ---- ma statue devant le Hall des héros : à quelle distance du pied de ses marches, sur quel côté de l'allée, la hauteur du socle, sa taille (1 = la mienne)
  statue: { d: 2.5, cote: 5.5, socle: 0.7, taille: 1.5 }
};
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'ALLURE DU PERSO : visage, coiffure, couleurs, tenue (le modèle : lobby/perso-modeles.js)
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L4_LOOK = {
  peaux: [
    ['Pêche', 0xf2cfaa],
    ['Miel', 0xe8b98a],
    ['Ambre', 0xc68e60],
    ['Noisette', 0x9a6a45],
    ['Ébène', 0x6b452c],
    ['Lune', 0xf7e3d6]
  ],
  visages: ['Doux', 'Malicieux', 'Sérieux', 'Rêveur', 'Balafré', 'Taches de rousseur'],
  coiffures: [
    'Courts',
    'Mèche',
    'Queue de cheval',
    'Longs',
    'Crête',
    'Chignon',
    'Bouclés',
    'Rasé',
    'Couettes',
    'Bandeau'
  ],
  cheveux: [
    ['Châtain', 0x6a4a2c],
    ['Noir', 0x23232b],
    ['Blond', 0xe8c56a],
    ['Roux', 0xc9632a],
    ['Blanc', 0xf4f1e8],
    ['Bleu nuit', 0x3a4a98],
    ['Rose', 0xe87aa8],
    ['Menthe', 0x5fd0b0]
  ],
  couleurs: [
    ['Azur', 0x3f8fd9],
    ['Écarlate', 0xd9503f],
    ['Forêt', 0x2f8a5c],
    ['Or', 0xe8b83a],
    ['Violet', 0x7a55c8],
    ['Nuage', 0xf3ecdc],
    ['Nuit', 0x2c3350],
    ['Corail', 0xf08a6a],
    ['Turquoise', 0x3fb7b0],
    ['Cuir', 0x8f6236]
  ],
  // les tenues : coupe = la forme (lobby/perso-modeles.js) ; d'où elle vient : 'base' (dès le début), 'marchand' (le nom exact de l'offre du marchand ambulant, lot 3), 'ami' (le
  // cadeau d'un compagnon devenu un grand ami : pal = ses couleurs)
  tenues: [
    { id: 'tunique', n: 'Tunique d’aventurier', coupe: 'tunique', de: 'base' },
    { id: 'toge', n: 'Toge céleste', coupe: 'toge', de: 'base' },
    { id: 'cuir', n: 'Cuir de voyage', coupe: 'cuir', de: 'base' },
    { id: 'robe', n: 'Robe de mage', coupe: 'robe', de: 'base' },
    { id: 'armure', n: 'Armure légère', coupe: 'armure', de: 'base' },
    { id: 'salopette', n: 'Salopette de bâtisseur', coupe: 'salopette', de: 'base' },
    { id: 'cape', n: 'Cape du voyageur des nuages', coupe: 'cape', de: 'marchand' },
    { id: 'fete', n: 'Habit de fête', coupe: 'fete', de: 'marchand' },
    { id: 'givre', n: 'Manteau de givre', coupe: 'givre', de: 'marchand' },
    { id: 'a-terre', n: 'Plastron de Roc', coupe: 'armure', de: 'ami', ami: 'terre' },
    { id: 'a-bois', n: 'Tunique de Sylve', coupe: 'tunique', de: 'ami', ami: 'bois' },
    { id: 'a-vent', n: 'Cape de Zéphyr', coupe: 'cape', de: 'ami', ami: 'vent' },
    { id: 'a-feu', n: 'Robe de Braise', coupe: 'robe', de: 'ami', ami: 'feu' },
    { id: 'a-eau', n: 'Toge d’Ondine', coupe: 'toge', de: 'ami', ami: 'eau' },
    { id: 'a-elec', n: 'Cuir de Volt', coupe: 'cuir', de: 'ami', ami: 'elec' }
  ],
  // le perso proposé à la création (on change tout d'un toucher)
  depart: { vis: 0, coif: 1, peau: 1, chev: 0, c1: 0, c2: 3, tenue: 'tunique' }
};
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'ARBRE AUX 12 SPÉCIALITÉS : six branches qui se séparent chacune en deux. Une case : [nom, ce qu'elle fait ({v} = sa valeur), v]. titre : le titre de maître.
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L4_BRANCHES = [
  { id: 'tank', n: 'Tank', c: '#cf9a5c', spe: ['gardien', 'colosse'] },
  { id: 'degats', n: 'Dégâts', c: '#ff6a3d', spe: ['tireur', 'bretteur'] },
  { id: 'soutien', n: 'Soutien', c: '#3fa9ff', spe: ['guerisseur', 'stratege'] },
  { id: 'mage', n: 'Mage', c: '#b388ff', spe: ['elementaliste', 'arcaniste'] },
  { id: 'enchanteur', n: 'Enchanteur', c: '#ffd93b', spe: ['forgerune', 'illusionniste'] },
  { id: 'invocateur', n: 'Invocateur', c: '#5fd068', spe: ['dresseur', 'conjurateur'] }
];
const L4_SPE = {
  gardien: {
    n: 'Gardien',
    role: 'un bouclier qui protège les autres',
    titre: 'Rempart du crew',
    cases: [
      ['Bouclier levé', 'Un bouclier devant toi arrête {v} dégâts', 60],
      ['Mur vivant', 'Derrière ton bouclier, tes coéquipiers prennent {v} % de dégâts en moins', 15],
      ['Garde large', 'Le bouclier est {v} % plus large', 40],
      ['Relève', 'Le bouclier revient {v} % plus vite', 25],
      ['Serment', 'Ton bouclier saute sur un coéquipier tombé sous {v} % de vie', 30],
      ['Bastion', 'Le bouclier devient un dôme pour tout le monde pendant {v} s', 6]
    ]
  },
  colosse: {
    n: 'Colosse',
    role: 'plein de vie, renvoie les coups',
    titre: 'Montagne',
    cases: [
      ['Carrure', '+{v} % de vie', 15],
      ['Peau de pierre', '{v} % de dégâts en moins au contact', 12],
      ['Épines', 'Renvoie {v} % des coups reçus', 20],
      ['Second souffle', 'Sous 30 % de vie, tu regagnes {v} % de ta vie (une fois par vague)', 25],
      ['Pas lourd', 'Tes pas repoussent les ennemis à {v} m', 3],
      ['Titan', 'Encore +{v} % de vie, et les coups renvoyés étourdissent', 25]
    ]
  },
  tireur: {
    n: 'Tireur',
    role: 'précis de loin',
    titre: 'Œil de faucon',
    cases: [
      ['Visée', '+{v} % de dégâts au-delà de 20 m', 12],
      ['Souffle retenu', '+{v} % de précision quand tu ne bouges pas', 30],
      ['Tir à la tête', '+{v} % de dégâts sur un tir à la tête', 40],
      ['Balle perçante', 'Tes balles traversent {v} ennemi', 1],
      ['Longue-vue', '+{v} % de portée', 25],
      ['Tir parfait', 'Toutes les {v} balles, un tir qui ne rate pas et frappe double', 8]
    ]
  },
  bretteur: {
    n: 'Bretteur',
    role: 'rapide au corps à corps',
    titre: 'Lame vive',
    cases: [
      ['Lame vive', 'Tu frappes {v} % plus vite au corps à corps', 15],
      ['Pas de côté', 'Une esquive de {v} m', 4],
      ['Enchaînement', 'Chaque coup de suite frappe {v} % plus fort (5 coups au plus)', 6],
      ['Riposte', 'Après une esquive, ton prochain coup frappe {v} % plus fort', 60],
      ['Tourbillon', 'Tu frappes tout autour de toi, à {v} m', 3],
      ['Danse des lames', 'Après une élimination, {v} s de coups deux fois plus rapides', 4]
    ]
  },
  guerisseur: {
    n: 'Guérisseur',
    role: 'soigne et relève',
    titre: 'Main douce',
    cases: [
      ['Baume', 'Soigne {v} points de vie au coéquipier visé', 40],
      ['Onde douce', 'Le soin touche aussi ceux qui sont à {v} m', 5],
      ['Debout !', 'Tu relèves un coéquipier {v} % plus vite', 40],
      ['Soin qui dure', '+{v} points de vie par seconde pendant 5 s', 6],
      ['Ange gardien', 'Un coéquipier relevé revient avec {v} % de sa vie', 50],
      ['Miracle', 'Une fois par partie, tu relèves tout le monde à {v} m', 12]
    ]
  },
  stratege: {
    n: 'Stratège',
    role: 'des bonus pour tous les coéquipiers',
    titre: 'Fin stratège',
    cases: [
      ['Ordre de tir', 'Tes coéquipiers proches frappent {v} % plus fort', 8],
      ['Pas cadencé', 'Ils courent {v} % plus vite', 8],
      ['Plan de bataille', 'Leurs compétences reviennent {v} % plus vite', 12],
      ['Butin partagé', '+{v} % de pièces pour tout le monde', 10],
      ['Point faible', 'L’ennemi que tu marques prend {v} % de dégâts en plus', 20],
      ['Coup de génie', 'Pendant {v} s, tous les bonus du Stratège comptent double', 8]
    ]
  },
  elementaliste: {
    n: 'Élémentaliste',
    role: 'de gros sorts de zone',
    titre: 'Tempête',
    cases: [
      ['Gerbe', 'Un sort qui frappe une zone de {v} m', 4],
      ['Surcharge', '+{v} % de dégâts de zone', 20],
      ['Terre brûlée', 'La zone reste dangereuse {v} s', 3],
      ['Écho', '{v} % de chances que le sort parte une seconde fois', 20],
      ['Grand cercle', 'La zone est {v} % plus grande', 35],
      ['Cataclysme', 'Un sort géant de {v} m, à la couleur de ton élément', 9]
    ]
  },
  arcaniste: {
    n: 'Arcaniste',
    role: 'gèle et ralentit',
    titre: 'Cœur de givre',
    cases: [
      ['Givre', 'Tes sorts ralentissent de {v} %', 25],
      ['Emprise', 'Le ralentissement dure {v} s de plus', 2],
      ['Éclat de glace', '+{v} % de dégâts sur un ennemi ralenti', 20],
      ['Gel', 'Un ennemi très ralenti gèle {v} s', 1.5],
      ['Brise-glace', 'Un ennemi gelé qu’on élimine éclate à {v} m', 4],
      ['Hiver', 'Tout gèle autour de toi pendant {v} s', 3]
    ]
  },
  forgerune: {
    n: 'Forgerune',
    role: 'renforce les armes',
    titre: 'Marteau des runes',
    cases: [
      ['Rune de force', 'Ton arme frappe {v} % plus fort', 10],
      ['Rune vive', 'Elle se recharge {v} % plus vite', 15],
      ['Rune partagée', 'L’arme d’un coéquipier reçoit {v} % de tes runes', 50],
      ['Rune d’élément', '+{v} % d’effet pour l’élément de tes balles', 25],
      ['Chargeur gravé', '+{v} % de balles dans le chargeur', 25],
      ['Rune maîtresse', '{v} s d’arme surchargée : elle frappe double', 6]
    ]
  },
  illusionniste: {
    n: 'Illusionniste',
    role: 'leurres et invisibilité',
    titre: 'Mille visages',
    cases: [
      ['Leurre', 'Un double de toi attire les ennemis pendant {v} s', 5],
      ['Voile', 'Tu deviens invisible {v} s', 3],
      ['Double fragile', 'Le leurre éclate et fait {v} dégâts', 80],
      ['Faux pas', 'En sortant du voile, ton premier coup frappe {v} % plus fort', 50],
      ['Miroirs', '{v} leurres à la fois', 2],
      ['Grand tour', 'Tous tes coéquipiers deviennent invisibles {v} s', 3]
    ]
  },
  dresseur: {
    n: 'Dresseur',
    role: 'des compagnons et un dragon plus forts',
    titre: 'Ami des dragons',
    cases: [
      ['Bon maître', 'Tes compagnons sont {v} % plus forts', 10],
      ['Dos solide', 'Ils ont {v} % de vie en plus', 20],
      ['Sifflet', 'Leur compétence revient {v} % plus vite', 20],
      ['Ami des dragons', 'Le dragon de l’île frappe {v} % plus fort', 20],
      ['Meute', 'Un compagnon à terre se relève seul après {v} s', 12],
      ['Lien', 'Toi et ton compagnon partagez {v} % des soins reçus', 50]
    ]
  },
  conjurateur: {
    n: 'Conjurateur',
    role: 'il invoque le petit requin bleu de l’Atelier',
    titre: 'Voix des marées',
    requin: 'requin.eau.lisse', // le modèle qu'il invoque (dessin/modeles/lobby/requin-lisse.js) : il entrera dans le jeu avec les parties
    cases: [
      ['Petit requin', 'Tu invoques le petit requin bleu : il nage dans l’air et mord, {v} dégâts', 30],
      ['Dents longues', 'Sa morsure frappe {v} % plus fort', 25],
      ['Nage vive', 'Il nage {v} % plus vite', 30],
      ['Banc', '{v} requins à la fois', 2],
      ['Sang dans l’eau', '+{v} % de dégâts sur les ennemis blessés', 40],
      ['Grand bleu', 'Un requin géant traverse le champ de bataille pendant {v} s', 5]
    ]
  }
};
// ---- les duos cachés : deux spécialités ensemble (4 points dans chacune) débloquent un talent caché. Tant qu'il est fermé, on ne voit que « ??? » et un indice.
const L4_DUOS = [
  {
    a: 'gardien',
    b: 'guerisseur',
    n: 'Paladin',
    t: 'Ton bouclier soigne ceux qu’il protège',
    indice: 'Protéger, et soigner…'
  },
  {
    a: 'colosse',
    b: 'bretteur',
    n: 'Berserker',
    t: 'Moins tu as de vie, plus tu frappes vite',
    indice: 'Encaisser, puis rendre les coups de près…'
  },
  {
    a: 'tireur',
    b: 'illusionniste',
    n: 'Fantôme',
    t: 'Ton premier tir depuis le voile ne te fait pas voir',
    indice: 'Viser sans être vu…'
  },
  {
    a: 'tireur',
    b: 'forgerune',
    n: 'Canonnier runique',
    t: 'Tes tirs parfaits éclatent en runes',
    indice: 'Une balle, une rune…'
  },
  {
    a: 'bretteur',
    b: 'arcaniste',
    n: 'Lame de givre',
    t: 'Tes coups au corps à corps gèlent',
    indice: 'Le froid, au bout de la lame…'
  },
  {
    a: 'elementaliste',
    b: 'conjurateur',
    n: 'Maître des marées',
    t: 'Tes requins prennent ton élément et l’éclaboussent',
    indice: 'Un sort, et des dents…'
  },
  {
    a: 'guerisseur',
    b: 'dresseur',
    n: 'Âme de la meute',
    t: 'Tes soins touchent aussi tes compagnons et le dragon',
    indice: 'Soigner ceux qui te suivent…'
  },
  {
    a: 'stratege',
    b: 'dresseur',
    n: 'Général',
    t: 'Tu donnes un ordre à tes compagnons : ils foncent sur ta cible',
    indice: 'Commander ses amis…'
  },
  {
    a: 'gardien',
    b: 'forgerune',
    n: 'Rempart runique',
    t: 'Ton bouclier renvoie les balles',
    indice: 'Graver son bouclier…'
  },
  {
    a: 'colosse',
    b: 'elementaliste',
    n: 'Volcan',
    t: 'Chaque coup reçu charge un sort de zone',
    indice: 'Encaisser, jusqu’à éclater…'
  },
  {
    a: 'arcaniste',
    b: 'illusionniste',
    n: 'Songe-creux',
    t: 'Tes leurres gèlent ceux qui les frappent',
    indice: 'Un double très froid…'
  },
  {
    a: 'stratege',
    b: 'conjurateur',
    n: 'Chef de banc',
    t: 'Tes requins marquent le point faible de leur proie',
    indice: 'Des ordres pour les requins…'
  }
];
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES SIX COMPAGNONS (la clé = l'élément du héros). bat : son bâtiment, qui est sa boutique ('mine' : un bâtiment du jeu ; les autres : un nouveau bâtiment du lot 3).
// travail : ce qu'il y fait · bonus : ce que son travail rapporte ('mine' et 'serre' sont branchés ; les autres attendent leur bâtiment)
// histoire : ce qu'il confie quand l'amitié monte (paliers 2, 3 et 5 ; au palier 4 il offre sa tenue) · dit : ses répliques sur l'île
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L4_AMITIE = ['Une connaissance', 'Un camarade', 'Un ami', 'Un grand ami', 'Un frère d’armes'];
const L4_COMP = {
  terre: {
    bat: 'mine',
    batN: 'la Mine d’Alzium',
    travail: 'Il étaye les galeries de la Mine',
    bonus: 'mine',
    bonusN: 'd’Alzium à la Mine',
    histoire: [
      'Avant l’île, je gardais un col de montagne. Tout seul. Dix hivers. Personne n’est jamais passé.',
      'Le vieux gardien sous le Hall… c’est lui qui m’a taillé mon premier bouclier. Je ne lui ai jamais dit merci.',
      'Je ne garde plus un col. Je garde des gens. C’est plus bruyant. C’est mieux.'
    ],
    dit: {
      salut: ['Je suis là.', 'Je te suis. Pas trop vite.'],
      suit: [
        'Solide, ce sol. Bonne île.',
        'Si ça tombe du ciel, mets-toi derrière moi.',
        'On marche beaucoup. J’aime bien.'
      ],
      nuit: ['La nuit, je monte la garde. Dors si tu veux.'],
      fete: ['Je ne danse pas. … Bon. Un peu.'],
      grognon: ['Le village fait la tête. Il leur faut un vrai repas.'],
      content: ['Ils sourient tous. Tu fais du bon travail.'],
      bravo: ['Bien joué.', 'Voilà. Comme ça.'],
      moque: ['Taper un villageois. Vraiment ?', 'Il ne t’avait rien fait.'],
      travail: ['La galerie tient. Je l’ai vérifiée deux fois.', 'Encore un étai, et je te rejoins.'],
      pique: ['Tu parles trop.'],
      replique: ['Hmm.']
    }
  },
  bois: {
    bat: 'serre',
    batN: 'la Serre céleste',
    travail: 'Elle parle aux pousses de la Serre',
    bonus: 'serre',
    bonusN: 'd’éclats à la Serre',
    histoire: [
      'J’ai grandi dans une forêt qui n’est plus sur aucune carte. Les arbres de l’île en sont les petits-enfants.',
      'Chaque graine que je plante ici, je lui donne un nom. Oui, toutes. Ne ris pas.',
      'Le jour où la Serre fleurira en entier, ma forêt sera revenue. Tu seras là, hein ?'
    ],
    dit: {
      salut: ['On y va ? J’ai des fourmis dans les racines !', 'Je te suis, pas à pas.'],
      suit: [
        'Tu sens ? Ça, c’est du thym des nuages.',
        'Attention où tu marches, il y a des pousses.',
        'Cette île respire bien.'
      ],
      nuit: ['Les fleurs de lune s’ouvrent. Regarde !'],
      fete: ['Des lampions dans les branches ! J’adore !'],
      grognon: ['Ils sont fanés, ces villageois. Il faut les arroser de bons plats.'],
      content: ['Tout le monde est en fleur aujourd’hui.'],
      bravo: ['Belle récolte !', 'Ça pousse, ça pousse !'],
      moque: ['Oh ! On ne tape pas les gens, on les arrose.', 'Pas très fleur bleue, ça.'],
      travail: ['Chut, elles dorment. Les pousses, pas moi.', 'Celle-ci s’appelle Mireille. Elle fait la tête.'],
      pique: ['Toi, tu marcherais sur une fleur sans la voir.'],
      replique: ['Même pas vrai. Enfin… pas exprès.']
    }
  },
  vent: {
    bat: 'port',
    batN: 'le Port des nuages',
    travail: 'Il répare les voiles au Port',
    bonus: 'port',
    bonusN: 'de vitesse aux expéditions',
    histoire: [
      'Mon bateau volant, je l’ai gagné aux cartes. Bon, d’accord : je l’ai emprunté. Longtemps.',
      'Je me suis écrasé ici parce que je regardais un nuage en forme de poisson. Ça valait le coup.',
      'J’ai fait le tour du ciel. C’est la première fois que j’ai envie de rester quelque part.'
    ],
    dit: {
      salut: ['Vent arrière ! On file ?', 'Je te suis. De haut, si possible.'],
      suit: [
        'D’ici, on verrait presque les îlots du large.',
        'Tu marches ? Moi je préfère tomber avec style.',
        'Bon vent aujourd’hui.'
      ],
      nuit: ['Ciel clair, pas un souffle. Une nuit à naviguer.'],
      fete: ['Une fête ! Qui a caché les beignets ?'],
      grognon: ['Ça souffle mauvais dans le village.'],
      content: ['Tout le monde a le vent en poupe !'],
      bravo: ['En plein dans le mille !', 'Joli coup !'],
      moque: ['Hé, doucement, moussaillon !', 'Tu vas finir à la cale, toi.'],
      travail: ['Cette voile a plus de trous que mon histoire.', 'Encore un nœud et elle vole.'],
      pique: ['Toi, le jour où tu souris, il neige.'],
      replique: ['Très drôle. Je ris à l’intérieur.']
    }
  },
  feu: {
    bat: 'forge',
    batN: 'la Forge',
    travail: 'Il souffle sur les braises de la Forge',
    bonus: 'forge',
    bonusN: 'de vitesse à la Forge',
    histoire: [
      'Ma grand-mère a forgé une arme qui a fait reculer la nuit. Puis l’arme s’est brisée en trois.',
      'J’ai un morceau. Un seul. Il chauffe quand on s’approche des autres.',
      'Quand elle sera reforgée, je ne la garderai pas. Je te la prêterai. Peut-être.'
    ],
    dit: {
      salut: ['Allez, on bouge, j’ai froid !', 'Je te suis. Ne traîne pas.'],
      suit: [
        'Trop calme. Quelqu’un n’aurait pas un truc à brûler ?',
        'Belle île. Il manque un volcan.',
        'Je pourrais allumer ça d’un regard.'
      ],
      nuit: ['Il fait noir. Je peux arranger ça.'],
      fete: ['Les feux d’artifice, c’est moi qui les allume ! S’il te plaît !'],
      grognon: ['Ils sont tout éteints, au village.'],
      content: ['Ça chauffe au village, dans le bon sens !'],
      bravo: ['Ça, c’est du feu !', 'Pas mal du tout.'],
      moque: ['Tu tapes les villageois ? Et c’est moi qu’on dit dangereux !', 'Ouh, ça va jaser.'],
      travail: ['Plus chaud ! Encore plus chaud !', 'Ne touche pas, ça brûle. Enfin si, touche, tu verras.'],
      pique: ['Tu es tiède. Voilà. Tiède.'],
      replique: ['Et toi tu fumes des oreilles.']
    }
  },
  eau: {
    bat: 'bains',
    batN: 'les Bains thermaux',
    travail: 'Elle veille sur les sources des Bains',
    bonus: 'bains',
    bonusN: 'de repos aux Bains',
    histoire: [
      'Je viens d’une source si profonde que la lumière y arrive en retard.',
      'J’ai soigné des rois, des pirates et un dragon. Le dragon a été le plus poli.',
      'On croit que l’eau est douce. Elle est patiente. Ce n’est pas pareil. Retiens-le.'
    ],
    dit: {
      salut: ['Je te suis. Respire.', 'Allons-y doucement.'],
      suit: [
        'Écoute la rivière. Elle raconte ta journée.',
        'Tu es tendu. Les épaules, là.',
        'Il va pleuvoir. Dans trois jours.'
      ],
      nuit: ['La lune se baigne dans le lac. Ne la dérange pas.'],
      fete: ['Je danse comme l’eau : sans marcher sur personne.'],
      grognon: ['Le village a le cœur lourd. Je le sens d’ici.'],
      content: ['Le village coule de source aujourd’hui.'],
      bravo: ['Tout en douceur. Bravo.', 'Voilà qui est bien fait.'],
      moque: ['Tu iras t’excuser. Maintenant.', 'Ce n’était pas digne de toi.'],
      travail: ['L’eau est à trente-huit. Parfaite.', 'Cette source boude. Je lui parle.'],
      pique: ['Tu fais plus de vagues que moi.'],
      replique: ['Je note. Je suis très rancunière, tu sais.']
    }
  },
  elec: {
    bat: 'biblio',
    batN: 'la Bibliothèque-Observatoire',
    travail: 'Il règle la grande lunette de l’Observatoire',
    bonus: 'biblio',
    bonusN: 'de savoir à l’Observatoire',
    histoire: [
      'J’ai compté les éclairs d’un orage, une fois. 4 812. J’ai raté le dernier, ça m’énerve encore.',
      'Je ne dors presque pas. Trop d’idées. Si je te réveille à trois heures du matin, c’est une bonne idée.',
      'Tout va trop lentement pour moi. Sauf toi. Toi, ça va.'
    ],
    dit: {
      salut: ['Prêt-prêt-prêt. On y va ?', 'Je te suis. J’ai déjà fait le tour deux fois.'],
      suit: [
        'Tu savais que l’île penche de deux degrés ? Moi oui.',
        'On pourrait aller plus vite. Juste une idée.',
        'J’ai une théorie sur ce nuage.'
      ],
      nuit: ['Les étoiles ! J’en ai nommé onze cette semaine.'],
      fete: ['Des lampions ! Je peux les faire clignoter ?'],
      grognon: ['Le village est à plat. Il faut le recharger.'],
      content: ['Le village est chargé à bloc !'],
      bravo: ['Rapide ! J’aime.', 'Calcul exact.'],
      moque: ['Erreur de cible, je crois.', 'Statistiquement, il va bouder un jour entier.'],
      travail: ['Un quart de tour à gauche… non, trop.', 'J’ai vu une comète. Ou une mouche sur la lentille.'],
      pique: ['Tu es lent. C’est reposant, remarque.'],
      replique: ['Et toi tu grésilles.']
    }
  }
};
