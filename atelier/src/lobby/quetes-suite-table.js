// [lobby/quetes-suite-table.js] (lot A « la suite des quêtes », commande LOBBY_FINAL du 14/12) LA TABLE DES CHIFFRES DU LOT (QS_T) ET SES TEXTES, écrits comme des données.
// Les chapitres 3 et 4 de l'histoire du crew sont dans QT_CHAP (lobby/quetes-table.js) ; ici : les 24 quêtes des compagnons (QS_COMP) et les 6 quêtes de la semaine (QS_SEM).
// Le moteur : lobby/quetes-suite.js ; ce qui se voit : lobby/quetes-suite-monde.js. Rien n'est décidé par Grand Dieu tout-puissant : ce sont des propositions.
const QS_T = {
  // les cadeaux de fin des chapitres 3 et 4 (à chacun de ceux qui ont aidé ; versés dans QT_T.chap.cadeau)
  cadeau: {
    3: { or: 500, az: 60, ecl: 80 },
    4: { or: 1200, az: 150, mb: 150, ecl: 200 } // « un gros cadeau »
  },
  ch3: {
    epave: 34, // mètres : l'épave est posée au bord de l'île, à cette distance environ du Port (sur le côté)
    planches: [10, 34], // mètres : les planches sont semées à cette distance de l'épave
    vol: 9, // secondes : le bateau réparé vole de l'épave jusqu'au quai
    premiere: { ilot: 0, d: 'court' } // la première expédition, avec Zéphyr
  },
  ch4: { morceaux: ['la garde', 'la lame', 'le cœur'] }, // un morceau de Cœur-de-Braise par expédition rentrée, dans cet ordre
  comp: {
    amitie: 10, // points d'amitié pour une quête de compagnon finie
    pres: 7, // mètres : « va à tel endroit » = à moins de ça
    parle: 4.5, // mètres : rendre la quête au compagnon = s'approcher de lui (ou lui parler)
    cherche: 3.4, // mètres : ramasser un objet à chercher
    perdus: [14, 46] // mètres : les objets à chercher, semés à cette distance de leur lieu
  },
  sem: {
    tz: 'Europe/Paris' // la quête de la semaine change le lundi à 0 h, heure de Paris
  }
};
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES QUÊTES DES COMPAGNONS (A3) : 4 par héros (la clé = son élément), la quête i s'ouvre au palier d'amitié i (1 : un camarade … 4 : un frère d'armes).
// n : le titre · dit : ce qu'il demande · merci : ce qu'il dit à la fin · phrase : la ligne qui entre dans son histoire · tenue : la 3e donne sa tenue · souvenir : la 4e pose un objet
// il : les lieux qu'il faut sur l'île ('bat' son bâtiment, 'port', 'forge', 'bains', 'biblio', 'serre') · et : les étapes ; le retour chez lui s'ajoute à la fin (sauf sansRetour)
// Les étapes : { t: 'entrer', k } · { t: 'trouver', n, objet, lieu, quoi, un } · { t: 'lieu', lieu, dit } (aller à un endroit ; dit : ce qu'il raconte là-bas)
//   · { t: 'avec', lieu, s, nuit } (y rester s secondes, lui à tes côtés ; nuit : seulement la nuit) · { t: 'donner', or | az | mb } (le lui apporter : lui parler)
//   · { t: 'partieAvec', n, gagne } (des parties avec lui à tes côtés) · { t: 'expedition', n, ilot: 'loin' | 'court', nuit, quoi } (une expédition rentrée)
//   Lieux : 'bat' (son bâtiment), 'statue' (ma statue au Hall), 'cascade', 'clairiere', 'quai', 'toit' (la Mairie), 'village' (la place), 'mine', 'serre', 'forge', 'bains', 'biblio'
// ---------------------------------------------------------------------------------------------------------------------------------------------
const QS_COMP = {
  terre: [
    {
      n: 'La pioche du grand-père',
      dit: 'La pioche de mon grand-père s’est cassée dans la Mine. Trois morceaux du manche. Je veux la réparer, {moi}.',
      merci: 'Elle est comme neuve. Grand-père serait content. … Moi aussi.',
      phrase: 'Il a retrouvé la pioche de son grand-père, au fond de la Mine.',
      il: ['bat'],
      et: [
        { t: 'entrer', k: 'mine', txt: 'Entre dans la Mine d’Alzium' },
        {
          t: 'trouver',
          n: 3,
          objet: 'manche',
          lieu: 'mine',
          quoi: 'les 3 morceaux du manche',
          un: 'Un morceau du manche'
        }
      ]
    },
    {
      n: 'Le filon qui chante',
      dit: 'La nuit, un filon chante dans la Mine. Viens l’écouter avec moi. Puis il faudra l’étayer.',
      merci: 'Le filon tient. Il chante encore. Pour nous, maintenant.',
      phrase: 'Il a étayé le filon qui chante, une nuit, avec toi.',
      il: ['bat'],
      et: [
        { t: 'avec', lieu: 'bat', s: 20, nuit: 1, txt: 'La nuit, reste 20 secondes à la Mine avec Roc à tes côtés' },
        { t: 'donner', az: 60, txt: 'Apporte 60 Alzium à Roc pour étayer le filon' }
      ],
      sansRetour: true
    },
    {
      n: 'Ce que Roc protège',
      dit: 'Je garde des gens, maintenant. Je veux te montrer pourquoi. Joue avec moi, puis viens devant ta statue.',
      merci: 'Voilà. Je le dis une fois : merci d’être là.',
      phrase: 'Devant ta statue, il t’a dit ce qu’il protège : vous tous.',
      tenue: 1,
      il: ['bat'],
      et: [
        { t: 'partieAvec', n: 2, txt: 'Finis 2 parties avec Roc à tes côtés' },
        {
          t: 'lieu',
          lieu: 'statue',
          dit: 'Avant, je gardais un col vide. Maintenant je garde ça. Tiens : mets ça, ça protège.',
          txt: 'Écoute Roc devant ta statue, au Hall des héros'
        }
      ],
      sansRetour: true
    },
    {
      n: 'Le cristal du fond',
      dit: 'On raconte qu’un cristal géant dort sous l’îlot le plus profond. Envoie une expédition là-bas.',
      merci: 'Il brille jusqu’au bout de la galerie. On n’aura plus jamais froid en bas.',
      phrase: 'Un cristal géant brille dans sa Mine : rapporté de l’îlot le plus profond.',
      souvenir: 'cristal',
      il: ['bat', 'port'],
      et: [
        {
          t: 'expedition',
          n: 1,
          ilot: 'loin',
          quoi: 'le cristal géant',
          txt: 'Envoie une expédition vers l’îlot le plus lointain ouvert'
        }
      ]
    }
  ],
  bois: [
    {
      n: 'La pousse fragile',
      dit: 'Une graine malade, {moi}. Il lui faut de l’eau qui brille. Après, on la plante à la Serre.',
      merci: 'Elle s’est redressée ! Je l’appelle Petite-Lune. Merci !',
      phrase: 'Elle a sauvé Petite-Lune, une graine malade, avec ton aide.',
      il: ['bat'],
      et: [
        { t: 'trouver', n: 1, objet: 'goutte', lieu: 'village', quoi: 'l’eau qui brille', un: 'De l’eau qui brille' },
        { t: 'lieu', lieu: 'bat', dit: 'Doucement… voilà. Elle boit !', txt: 'Plante la graine à la Serre céleste' }
      ],
      sansRetour: true
    },
    {
      n: 'Les abeilles perdues',
      dit: 'Mes abeilles se sont perdues : quatre ruches sauvages, quelque part sur l’île. Ramène-les à la Serre ?',
      merci: 'Ça bourdonne à nouveau ! La Serre chante.',
      phrase: 'Ses abeilles sont rentrées à la Serre : quatre ruches retrouvées.',
      il: ['bat'],
      et: [
        { t: 'trouver', n: 4, objet: 'ruche', lieu: 'ile', quoi: 'les 4 ruches sauvages', un: 'Une ruche' },
        { t: 'lieu', lieu: 'bat', txt: 'Ramène les ruches à la Serre céleste' }
      ]
    },
    {
      n: 'La forêt qui se souvient',
      dit: 'Il y a une clairière très vieille. Les arbres y parlent encore de ma forêt. Viens avec moi.',
      merci: 'Ils t’ont entendu{e}. Tu fais partie de la forêt, maintenant.',
      phrase: 'Dans la plus vieille clairière, les arbres t’ont reconnu.',
      tenue: 1,
      il: ['bat'],
      et: [
        { t: 'avec', lieu: 'clairiere', s: 15, txt: 'Accompagne Sylve à la plus vieille clairière (15 s)' },
        { t: 'partieAvec', n: 1, gagne: 1, txt: 'Gagne une partie avec Sylve à tes côtés' }
      ]
    },
    {
      n: 'La fleur des nuages',
      dit: 'Une graine rare pousse sur un îlot. Si une expédition la rapporte… je sais où la planter.',
      merci: 'Regarde-la. Ma forêt est revenue, un peu.',
      phrase: 'Une fleur des nuages, géante, s’ouvre sous la verrière de la Serre.',
      souvenir: 'fleur',
      il: ['bat', 'port'],
      et: [{ t: 'expedition', n: 1, quoi: 'la graine rare', txt: 'Une expédition doit rapporter la graine rare' }]
    }
  ],
  vent: [
    {
      n: 'Le carnet de bord',
      dit: 'J’ai perdu trois pages de mon carnet de bord. Le vent les a semées dans le village.',
      merci: 'Toutes mes routes ! Je te dois une balade en bateau.',
      phrase: 'Il a retrouvé les pages de son carnet de bord.',
      il: ['bat'],
      et: [
        { t: 'trouver', n: 3, objet: 'page', lieu: 'village', quoi: 'les 3 pages du carnet', un: 'Une page du carnet' }
      ]
    },
    {
      n: 'La course des nuages',
      dit: 'Une course, {moi} ? Gagne une partie avec moi, puis on file faire une sortie éclair.',
      merci: 'Ha ! On est les plus rapides du ciel.',
      phrase: 'Vous avez gagné la course des nuages, tous les deux.',
      il: ['bat', 'port'],
      et: [
        { t: 'partieAvec', n: 1, gagne: 1, txt: 'Gagne une partie avec Zéphyr à tes côtés' },
        { t: 'expedition', n: 1, d: 'court', txt: 'Une expédition d’une heure doit rentrer' }
      ]
    },
    {
      n: 'La carte des vents',
      dit: 'Ma boussole est fichue. Apporte-moi de quoi la refaire, et rejoins-moi au bout du quai.',
      merci: 'Elle montre le vent, pas le nord. C’est mieux.',
      phrase: 'Au bout du quai, il t’a appris à lire les vents.',
      tenue: 1,
      il: ['bat', 'port'],
      et: [
        { t: 'donner', or: 400, mb: 40, txt: 'Apporte à Zéphyr 400 or et 40 Marbrufle pour sa boussole' },
        {
          t: 'lieu',
          lieu: 'quai',
          dit: 'Tu vois ce nuage ? Il va à l’est. Toujours. Tiens, ma cape : elle connaît le chemin.',
          txt: 'Écoute Zéphyr au bout du quai'
        }
      ],
      sansRetour: true
    },
    {
      n: 'L’île que personne n’a vue',
      dit: 'Il y a une île qu’on ne voit que la nuit. Une expédition de nuit, vers le plus loin. On parie ?',
      merci: 'Je la mets sur la grande carte. Avec ton nom à côté.',
      phrase: 'La grande carte des vents, au mur du Port, porte l’île que personne n’avait vue.',
      souvenir: 'carte',
      il: ['bat', 'port'],
      et: [
        {
          t: 'expedition',
          n: 1,
          nuit: 1,
          ilot: 'loin',
          quoi: 'l’île que personne n’a vue',
          txt: 'Une expédition de nuit vers l’îlot le plus lointain ouvert'
        }
      ]
    }
  ],
  feu: [
    {
      n: 'Le marteau trop lourd',
      dit: 'Mon marteau a un manche trop court. Du Marbrufle pour en tailler un neuf, et on frappe !',
      merci: 'BANG ! Ça, c’est un son. Merci !',
      phrase: 'Son marteau a un manche neuf, et le premier coup t’appartient.',
      il: ['bat'],
      et: [
        { t: 'donner', mb: 60, txt: 'Apporte 60 Marbrufle à Braise pour un manche neuf' },
        {
          t: 'lieu',
          lieu: 'bat',
          dit: 'À toi l’honneur ! Frappe fort !',
          txt: 'Donne le premier coup sur l’enclume de la Forge'
        }
      ],
      sansRetour: true
    },
    {
      n: 'Les étincelles folles',
      dit: 'Oups. Cinq braises se sont échappées de la Forge. Vite, avant qu’un toit prenne feu !',
      merci: 'Aucun toit brûlé ! Enfin, presque aucun.',
      phrase: 'Vous avez rattrapé ses étincelles folles avant qu’un toit brûle.',
      il: ['bat'],
      et: [
        {
          t: 'trouver',
          n: 5,
          objet: 'braise',
          lieu: 'village',
          quoi: 'les 5 braises échappées',
          un: 'Une braise rattrapée'
        }
      ]
    },
    {
      n: 'La promesse du feu',
      dit: 'Deux parties ensemble. Après, viens devant le grand foyer : j’ai une promesse à te faire.',
      merci: 'Le feu ne ment pas. Moi non plus.',
      phrase: 'Devant le grand foyer, elle t’a promis de toujours te tenir chaud.',
      tenue: 1,
      il: ['bat'],
      et: [
        { t: 'partieAvec', n: 2, txt: 'Finis 2 parties avec Braise à tes côtés' },
        {
          t: 'lieu',
          lieu: 'bat',
          dit: 'Je promets de garder ta flamme allumée. Tiens, ma robe : elle ne brûle jamais.',
          txt: 'Écoute Braise devant le grand foyer de la Forge'
        }
      ],
      sansRetour: true
    },
    {
      n: 'Le feu qui ne s’éteint pas',
      dit: 'Le cœur de Cœur-de-Braise brûle toujours. Avec lui, la lanterne de la Forge ne s’éteindra plus.',
      merci: 'Elle brûlera encore quand on sera très vieux. Comme nous.',
      phrase: 'La lanterne éternelle de la Forge brûle du cœur de Cœur-de-Braise.',
      souvenir: 'lanterne',
      il: ['bat'],
      si: 'ch4', // il faut avoir reforgé Cœur-de-Braise (chapitre 4)
      et: [
        {
          t: 'lieu',
          lieu: 'bat',
          dit: 'Pose-le là… doucement. Regarde : elle ne vacille même pas.',
          txt: 'Rallume la lanterne de la Forge avec le cœur de Cœur-de-Braise'
        }
      ],
      sansRetour: true
    }
  ],
  eau: [
    {
      n: 'La source tarie',
      dit: 'La source des Bains faiblit. Accompagne-moi jusqu’à la cascade, au bord de l’île.',
      merci: 'L’eau m’a parlé. Elle reviendra. Merci de m’avoir suivie.',
      phrase: 'Elle a écouté la cascade du bord de l’île, avec toi.',
      il: ['bat'],
      et: [{ t: 'avec', lieu: 'cascade', s: 12, txt: 'Accompagne Ondine jusqu’à la cascade (12 s)' }]
    },
    {
      n: 'Les galets chauds',
      dit: 'Les bassins refroidissent. De l’Alzium sous les galets, et ils chaufferont des années.',
      merci: 'Mmh. Trempe une main : c’est parfait.',
      phrase: 'Les galets des Bains sont chauds pour des années, grâce à toi.',
      il: ['bat'],
      et: [{ t: 'donner', az: 80, txt: 'Apporte 80 Alzium à Ondine pour chauffer les bassins' }],
      sansRetour: true
    },
    {
      n: 'Le chant de l’eau',
      dit: 'Gagne avec moi. Puis viens au bord du grand bassin : l’eau veut te chanter quelque chose.',
      merci: 'Tu l’as entendue ? Elle ne chante que pour les amis.',
      phrase: 'Au bord du grand bassin, l’eau a chanté pour toi.',
      tenue: 1,
      il: ['bat'],
      et: [
        { t: 'partieAvec', n: 1, gagne: 1, txt: 'Gagne une partie avec Ondine à tes côtés' },
        {
          t: 'lieu',
          lieu: 'bat',
          dit: 'Écoute… Tu l’entends ? Prends ma toge : elle garde le chant.',
          txt: 'Écoute Ondine au bord du grand bassin'
        }
      ],
      sansRetour: true
    },
    {
      n: 'La perle des nuages',
      dit: 'Il paraît qu’une perle dort au fond d’un lagon du ciel. Une expédition la trouvera peut-être.',
      merci: 'Elle luit au fond du bassin. Comme une petite lune.',
      phrase: 'La perle des nuages luit au fond du grand bassin.',
      souvenir: 'perle',
      il: ['bat', 'port'],
      et: [
        { t: 'expedition', n: 1, quoi: 'la perle des nuages', txt: 'Une expédition doit rapporter la perle des nuages' }
      ]
    }
  ],
  elec: [
    {
      n: 'L’antenne tordue',
      dit: 'Bzzt ! Mon antenne est en pièces ! Trois pièces dans le village, et on la remonte sur un toit !',
      merci: 'Ça capte ! J’entends… la météo ! Et une chanson !',
      phrase: 'Son antenne capte de nouveau, sur le toit de la Mairie.',
      il: ['bat'],
      et: [
        { t: 'trouver', n: 3, objet: 'outil', lieu: 'village', quoi: 'les 3 pièces de l’antenne', un: 'Une pièce' },
        {
          t: 'lieu',
          lieu: 'toit',
          dit: 'Plus haut ! Voilà ! Bzzzt… ça marche !',
          txt: 'Remonte l’antenne sur le toit de la Mairie'
        }
      ],
      sansRetour: true
    },
    {
      n: 'L’orage en bocal',
      dit: 'Un petit orage passe au-dessus de l’Observatoire. Attrape-moi trois éclairs, sous la pluie !',
      merci: 'Trois éclairs en bocal ! On a de quoi éclairer l’île une semaine.',
      phrase: 'Il garde trois éclairs en bocal, attrapés sous la pluie.',
      il: ['bat'],
      et: [
        {
          t: 'trouver',
          n: 3,
          objet: 'eclair',
          lieu: 'bat',
          orage: 1,
          quoi: 'les 3 éclairs, sous l’orage',
          un: 'Un éclair en bocal'
        }
      ]
    },
    {
      n: 'La lunette du ciel',
      dit: 'La grande lunette a besoin de Marbrufle pour son pied et d’or pour sa lentille. Puis viens là-haut.',
      merci: 'Tu vois cette étoile ? Je l’ai appelée comme toi.',
      phrase: 'Par la grande lunette, il t’a montré l’étoile qui porte ton nom.',
      tenue: 1,
      il: ['bat'],
      et: [
        { t: 'donner', or: 500, mb: 60, txt: 'Apporte à Volt 500 or et 60 Marbrufle pour la grande lunette' },
        {
          t: 'lieu',
          lieu: 'bat',
          dit: 'Regarde ! Là ! … Tiens, mon cuir : il ne prend jamais la foudre.',
          txt: 'Écoute Volt sous la coupole de l’Observatoire'
        }
      ],
      sansRetour: true
    },
    {
      n: 'L’étoile filante',
      dit: 'Une étoile est tombée sur un îlot, une nuit. Une expédition de nuit en rapportera un éclat.',
      merci: 'Elle brille sous la coupole. Elle a l’air contente d’être là.',
      phrase: 'Un éclat d’étoile brille sous la coupole de l’Observatoire.',
      souvenir: 'etoile',
      il: ['bat', 'port'],
      et: [
        {
          t: 'expedition',
          n: 1,
          nuit: 1,
          quoi: 'l’éclat d’étoile',
          txt: 'Une expédition de nuit doit rapporter l’éclat d’étoile'
        }
      ]
    }
  ]
};
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LA QUÊTE DE LA SEMAINE DU CREW (A4) : une par semaine, tirée parmi 6. quoi : ce qui compte · p : les 3 paliers (bronze, cristal, or) · r : leurs récompenses (à chacun de ceux qui ont aidé)
// ---------------------------------------------------------------------------------------------------------------------------------------------
const QS_PAL = ['bronze', 'cristal', 'or'];
const QS_SEM = [
  {
    id: 'recolte',
    n: 'La grande récolte',
    quoi: 'recolte',
    s: 'Ramassez les réserves : la Mine, le Moulin, la Serre.',
    p: [10, 25, 50],
    r: [{ or: 150 }, { or: 300, ecl: 40 }, { or: 600, az: 60, ecl: 80 }]
  },
  {
    id: 'ciel',
    n: 'Ciel tranquille',
    quoi: 'dragon',
    s: 'Chassez les bébés dragons qui embêtent le village.',
    p: [15, 40, 80],
    r: [{ or: 150 }, { or: 300, az: 30 }, { or: 600, az: 80, ecl: 60 }]
  },
  {
    id: 'explo',
    n: 'Les explorateurs',
    quoi: 'expe',
    s: 'Envoyez des expéditions : chaque bateau rentré compte.',
    p: [3, 8, 15],
    r: [{ or: 200 }, { or: 400, mb: 40 }, { or: 800, mb: 100, ecl: 80 }]
  },
  {
    id: 'batir',
    n: 'Les bâtisseurs',
    quoi: 'ameliorer',
    s: 'Améliorez des bâtiments.',
    p: [3, 8, 15],
    r: [{ or: 200 }, { or: 400, mb: 60 }, { or: 800, mb: 150, az: 40 }]
  },
  {
    id: 'tournoi',
    n: 'Le tournoi de la Taverne',
    quoi: 'partie',
    s: 'Finissez des parties : la Taverne tient les comptes.',
    p: [5, 15, 30],
    r: [{ or: 150 }, { or: 300, ecl: 60 }, { or: 600, ecl: 150 }]
  },
  {
    id: 'voisins',
    n: 'Les bons voisins',
    quoi: 'voisins',
    s: 'Rendez service aux habitants : chaque quête d’habitant finie compte.',
    p: [3, 8, 15],
    r: [{ or: 150 }, { or: 350, ecl: 40 }, { or: 700, az: 50, ecl: 80 }]
  }
];
