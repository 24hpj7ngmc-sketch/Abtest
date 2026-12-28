// [lobby/quetes-table.js] (le livre, lot 2) LES QUÊTES, ÉCRITES COMME DES DONNÉES. Pour en ajouter une : une ligne de plus dans la bonne table, rien d'autre à toucher.
// Le moteur est dans lobby/quetes.js (les étapes), lobby/quetes-choix.js (les suites des choix), lobby/quetes-chapitres.js (l'histoire). Les chiffres communs : QT_T (lobby/quetes.js).
//
// QT_HAB : les quêtes des habitants (2.2). Une ligne :
//   id, n (le titre), rec ('petit' | 'moyen' | 'gros' : la récompense, QT_T.hab), dit (sa demande), rappel (quand tu repasses), merci
//   par : le métier de celui qui demande (mineur, forgeron, marchande, porteur, garde, troupe) ; rien : n'importe quel habitant
//   il : les bâtiments qu'il faut sur l'île · si : une condition ('libres', 'bebes', 'ameliorable') · ami : la quête passe par un autre villageois ({ami})
//   et : les étapes, dans l'ordre ; le retour chez celui qui demande s'ajoute tout seul à la fin (sauf sansRetour)
//   Les sortes d'étapes : { t: 'avoir', plat } (l'acheter à la Cuisine) · { t: 'donner', plat | or | az | mb } (le lui apporter) · { t: 'entrer', k } (ouvrir le bâtiment k)
//   · { t: 'aller', k } (aller jusqu'au bâtiment k) · { t: 'parler' } et { t: 'offrir' } (à l'ami) · { t: 'poser', k } (un décor près de chez lui) · { t: 'dragons', n }
//   · { t: 'mannequin', n } · { t: 'partie', n } · { t: 'defi' } · { t: 'ameliorer' } · { t: 'metier' } · { t: 'suivre', s } (secondes à ses côtés)
//   · { t: 'trouver', n, objet, quoi, un } (n objets semés autour de lui). Un texte à soi : txt (avec {nom}, {ami}, {n}).
//   Dans les phrases : {moi} ton pseudo, {nom} le sien, {ami}, {e} (accord au féminin), {metier}.
const QT_DIT = {
  appel: [
    '{moi} ! J’ai un service à te demander.',
    'Psst, {moi}… Tu aurais une minute pour moi ?',
    '{moi}, tu tombes bien. J’ai besoin d’un coup de main.',
    'Ah, {moi} ! Justement, je te cherchais.'
  ],
  rappel: ['Alors, {moi}, tu y penses ?', 'Je compte sur toi, {moi}.', 'Tu n’as pas oublié, {moi} ?'],
  merci: ['Merci, {moi} ! Je m’en souviendrai.', 'Tu me sauves, {moi} !', 'Ça, c’est un{e} ami{e}. Merci, {moi} !'],
  ami: ['Un mot de {autre} ? Donne vite ! … Oh. Dis-lui merci.', 'De la part de {autre} ? Ça me touche. Merci, {moi}.'],
  suivre: ['Allez, on y va. Reste près de moi.', 'Marche à mon pas, {moi}.'],
  pasla: ['Reviens me voir quand ce sera fait, {moi}.']
};
const QT_HAB = [
  {
    id: 'pain',
    n: 'Le ventre du mineur',
    par: 'mineur',
    il: ['taverne', 'mine'],
    rec: 'moyen',
    dit: '{moi}, j’ai le ventre qui gargouille jusqu’au fond de la galerie. Tu me rapporterais un ragoût du mineur de la Taverne ?',
    rappel: 'Mon ragoût, {moi}… Je creuse le ventre vide.',
    merci: 'Un ragoût bien chaud ! Tu es un{e} vrai{e} ami{e} des mineurs, {moi}.',
    et: [
      { t: 'avoir', plat: 'ragout' },
      { t: 'donner', plat: 'ragout' }
    ],
    sansRetour: true
  },
  {
    id: 'filon',
    n: 'Le filon qui chante',
    par: 'mineur',
    il: ['mine'],
    rec: 'petit',
    dit: 'Cette nuit, le grand filon a chanté. Entre dans la Mine et dis-moi si tu l’entends aussi, {moi}.',
    rappel: 'Tu es allé{e} écouter le filon, {moi} ?',
    merci: 'Toi aussi tu l’as entendu ? Alors je ne suis pas fou{e}. Merci, {moi} !',
    et: [{ t: 'entrer', k: 'mine', txt: 'Entre dans la Mine et écoute le grand filon' }]
  },
  {
    id: 'marche',
    n: 'La marche cassée',
    il: ['carriere'],
    rec: 'moyen',
    dit: 'La marche devant ma porte s’est fendue, {moi}. Avec 10 Marbrufle, je la refais ce soir.',
    rappel: 'Je saute toujours par-dessus ma marche, {moi}…',
    merci: 'Du beau Marbrufle ! Ma marche sera plus solide que le Hall. Merci, {moi}.',
    et: [{ t: 'donner', mb: 10 }],
    sansRetour: true
  },
  {
    id: 'lettre',
    n: 'Une lettre pour {ami}',
    ami: true,
    rec: 'petit',
    dit: 'Je n’ose pas le dire en face… Tu porterais ce mot à {ami} pour moi, {moi} ?',
    rappel: '{ami} a lu ma lettre, {moi} ?',
    merci: 'C’est fait ? Ouf ! Merci, {moi}. Tu ne l’as pas lue, hein ?',
    et: [{ t: 'parler', txt: 'Porte la lettre à {ami}' }]
  },
  {
    id: 'fleurs',
    n: 'Un peu de couleur',
    rec: 'petit',
    dit: 'C’est tout gris, devant chez moi. Si quelqu’un y posait des fleurs… Toi, par exemple, {moi} ?',
    rappel: 'Toujours pas de fleurs devant chez moi, {moi}.',
    merci: 'Des fleurs ! Je vais les arroser tous les matins. Merci, {moi} !',
    et: [{ t: 'poser', k: 'fleurs' }]
  },
  {
    id: 'lanterne',
    n: 'Peur du noir',
    rec: 'petit',
    dit: 'Ne le répète pas, {moi}… mais la nuit, j’ai peur. Une lanterne près de chez moi, et je dormirais mieux.',
    rappel: 'Il fait toujours aussi noir chez moi, {moi}.',
    merci: 'Une lanterne ! Cette nuit, je dors comme un nuage. Merci, {moi}.',
    et: [{ t: 'poser', k: 'lanterne' }]
  },
  {
    id: 'linge',
    n: 'Les voleurs de linge',
    si: 'bebes',
    rec: 'gros',
    dit: 'Les bébés dragons ont emporté ma lessive, {moi} ! Abats-en trois, qu’ils comprennent.',
    rappel: 'Mes chaussettes volent encore là-haut, {moi}.',
    merci: 'Trois de moins ! Ma lessive est vengée. Tiens, tu l’as bien mérité.',
    et: [{ t: 'dragons', n: 3 }]
  },
  {
    id: 'releve',
    n: 'La ronde à deux',
    par: 'garde',
    rec: 'moyen',
    dit: 'Je fais ma ronde seul{e} depuis l’aube, {moi}. Marche un peu avec moi, ça me changera.',
    rappel: 'La ronde est longue, tout{e} seul{e}…',
    merci: 'À deux, la ronde passe vite. Merci pour la compagnie, {moi}.',
    et: [{ t: 'suivre', s: 20, txt: 'Fais la ronde aux côtés de {nom}' }],
    sansRetour: true
  },
  {
    id: 'prix',
    n: 'Les étiquettes',
    par: 'marchande',
    il: ['marchand'],
    rec: 'petit',
    dit: 'J’ai un doute sur mes étiquettes, {moi}. Entre au Marchand et regarde si les prix sont bien écrits.',
    rappel: 'Alors, mes étiquettes, {moi} ?',
    merci: 'Tout est en ordre ? Parfait. Tu as l’œil, {moi}.',
    et: [{ t: 'entrer', k: 'marchand', txt: 'Entre au Marchand et vérifie les prix' }]
  },
  {
    id: 'marteau',
    n: 'Le marteau fêlé',
    par: 'forgeron',
    il: ['armes'],
    rec: 'moyen',
    dit: 'Mon marteau s’est fêlé sur une lame trop dure. Avec 8 Alzium, je le ressoude, {moi}.',
    rappel: 'Je tape avec un marteau fêlé, {moi}. Ça sonne faux.',
    merci: 'De l’Alzium bien bleu ! Écoute ça : il sonne comme une cloche. Merci, {moi}.',
    et: [{ t: 'donner', az: 8 }],
    sansRetour: true
  },
  {
    id: 'sac',
    n: 'Le sac trop lourd',
    par: 'porteur',
    il: ['mine', 'marchand'],
    rec: 'moyen',
    dit: 'Mon dos n’en peut plus, {moi}. Fais ma tournée à ma place : de la Mine jusqu’au Marchand.',
    rappel: 'De la Mine au Marchand, {moi}. C’est tout droit… enfin presque.',
    merci: 'Tu as fait toute la tournée ? Mon dos te dit merci, {moi}.',
    et: [
      { t: 'aller', k: 'mine', txt: 'Prends le sac à la Mine' },
      { t: 'aller', k: 'marchand', txt: 'Porte le sac jusqu’au Marchand' }
    ]
  },
  {
    id: 'pari',
    n: 'Le pari',
    il: ['taverne'],
    rec: 'gros',
    dit: 'J’ai parié avec toute la Taverne que tu réussirais un défi aujourd’hui, {moi}. Ne me ruine pas !',
    rappel: 'Mon pari tient toujours, {moi}. La Taverne ricane.',
    merci: 'Gagné ! Tu aurais vu leurs têtes… Voilà ta part, {moi}.',
    et: [{ t: 'defi' }]
  },
  {
    id: 'recit',
    n: 'Raconte-moi le portail',
    rec: 'gros',
    dit: 'Je n’ai jamais passé un portail, {moi}. Va faire une partie, et reviens tout me raconter.',
    rappel: 'Alors, ce portail ? Je veux tout savoir, {moi}.',
    merci: 'Quelle histoire ! J’en ai des frissons. Merci, {moi}.',
    et: [{ t: 'partie', n: 1 }]
  },
  {
    id: 'bougie',
    n: 'Une bougie au Sanctuaire',
    il: ['sanct'],
    rec: 'petit',
    dit: 'Mes jambes ne montent plus jusqu’au Sanctuaire, {moi}. Va y allumer une bougie pour moi.',
    rappel: 'Ma bougie brûle-t-elle, {moi} ?',
    merci: 'Je la vois d’ici, on dirait. Merci, {moi}.',
    et: [{ t: 'aller', k: 'sanct', txt: 'Va allumer une bougie au Sanctuaire' }]
  },
  {
    id: 'artefact',
    n: 'Le plus bel artefact',
    il: ['musee'],
    rec: 'petit',
    dit: 'On se dispute, au village : quel est le plus bel artefact du Musée ? Entre voir, {moi}, et tranche.',
    rappel: 'Alors, {moi} ? Le plus beau, c’est lequel ?',
    merci: 'Celui-là ? Je l’aurais parié ! Merci, {moi}.',
    et: [{ t: 'entrer', k: 'musee', txt: 'Entre au Musée et choisis le plus bel artefact' }]
  },
  {
    id: 'cousin',
    n: 'Du travail pour mon cousin',
    il: ['mairie'],
    si: 'libres',
    rec: 'moyen',
    dit: 'Mon cousin tourne en rond toute la journée, {moi}. À la Mairie, tu pourrais lui trouver un métier ?',
    rappel: 'Mon cousin attend toujours, {moi}. La Mairie, c’est par là.',
    merci: 'Il a un métier ! Il en est tout fier. Merci pour lui, {moi}.',
    et: [{ t: 'metier' }]
  },
  {
    id: 'outils',
    n: 'Les outils éparpillés',
    rec: 'moyen',
    dit: 'Un coup de vent a emporté ma caisse à outils, {moi} ! Il y en a trois quelque part autour du village.',
    rappel: 'Mes outils brillent dans l’herbe, {moi}. Ouvre l’œil.',
    merci: 'Les trois ! Pas un de cabossé. Merci, {moi}.',
    et: [{ t: 'trouver', n: 3, objet: 'outil', quoi: 'ses trois outils', un: 'Un outil retrouvé' }]
  },
  {
    id: 'cadeau',
    n: 'Un plat pour {ami}',
    il: ['taverne'],
    ami: true,
    rec: 'moyen',
    dit: 'C’est la fête de {ami} aujourd’hui, {moi}. Offre-lui un plat de ma part : celui que tu veux.',
    rappel: '{ami} n’a encore rien reçu, {moi}.',
    merci: 'Tu as vu son sourire ? Merci d’avoir fait le messager, {moi}.',
    et: [{ t: 'offrir', txt: 'Offre un plat à {ami} (sa fiche : « Offrir »)' }]
  },
  {
    id: 'lecon',
    n: 'La leçon de tir',
    par: 'troupe',
    il: ['camp'],
    rec: 'moyen',
    dit: 'Il paraît que tu ne rates jamais ta cible, {moi}. Montre-moi : cinq coups sur un mannequin du Camp.',
    rappel: 'Les mannequins t’attendent, {moi}.',
    merci: 'Cinq sur cinq ! J’ai tout noté. Merci pour la leçon, {moi}.',
    et: [{ t: 'mannequin', n: 5 }]
  },
  {
    id: 'toit',
    n: 'Le toit qui fuit',
    si: 'ameliorable',
    rec: 'gros',
    dit: 'Il pleut dans ma soupe, {moi}. Quand tu lances un chantier, les bâtisseurs réparent tout le quartier : améliore un bâtiment !',
    rappel: 'Ploc, ploc, ploc… Tu entends, {moi} ?',
    merci: 'Les bâtisseurs sont passés chez moi aussi : plus une goutte ! Merci, {moi}.',
    et: [{ t: 'ameliorer' }]
  }
];
// ---------------------------------------------------------------------------------------------------------------------------------------------
// QT_CHOIX : les quêtes à choix (2.3). Un visiteur arrive à pied par le bord de l'île et demande de l'aide ; tu décides, et le choix a une vraie suite, qui se voit sur l'île.
//   id, n (le titre), qui (« un marchand louche »), nom, look (son allure : lobby/quetes-modeles.js), arrive (l'annonce), dit (sa bulle), histoire (ce qu'il raconte)
//   a, b : les deux choix { n (le bouton), sous (ce que ça coûte ou rapporte, en clair), cout { or, az, mb }, texte (ce qui se passe), fx: [les suites] }
//   Les suites (lobby/quetes-choix.js : qtFxFaire) : ['or', n] ['az', n] ['ecl', n] · ['humeur', 'fier' | 'rale'] (le village est fier, ou râle : VIE_T.humeur)
//   · ['prod', k, heures] (la production × k) · ['prix', k, heures] (les prix du Marchand × k) · ['hab', n] (n habitants de plus, pour de bon)
//   · ['objet', modèle, lieu, heures] (un objet posé : 'place' la Grand-Place, 'bord' là où il est arrivé) · ['reste', lieu, heures, pose] (il reste sur l'île)
//   · ['gardes'] (les gardes le chassent) · ['bande', { n, delai, tenir }] (une bande de bébés dragons en colère : n dragons, après delai s, tenir s pour les abattre)
//   · ['fete'] (la fête du village, tout de suite) · ['panique'] (tout le monde s'enfuit) · ['mascotte', heures] · ['chasse', heures, part] · ['ecoute', heures]
//   · ['tic', mot, heures] (les villageois disent ce mot) · ['fleurs', n, heures] · ['arbre', heures].
const QT_CHOIX = [
  {
    id: 'oeuf',
    n: 'L’œuf du marchand louche',
    qui: 'un marchand louche',
    nom: 'Silas',
    look: 'louche',
    arrive: 'Un marchand au grand manteau arrive par le bord de l’île',
    dit: 'Psst… {moi}. J’ai quelque chose de rare. Très rare.',
    histoire: [
      'Silas ouvre son manteau : contre lui, un œuf gros comme un tonneau, chaud, qui bat doucement.',
      '« Un œuf de dragon, {moi}. Tombé du ciel, parole. Pour toi, 120 or. Ailleurs, on m’en donne mille. »',
      'Il regarde sans arrêt vers le ciel.'
    ],
    a: {
      n: 'Acheter l’œuf',
      sous: '120 or · l’œuf est à toi',
      cout: { or: 120 },
      texte:
        'L’œuf est posé sur la place. Il est à toi… mais sa mère le cherche : un dragon en colère vient le reprendre. Abats-le avant qu’il reparte avec.',
      fx: [
        ['objet', 'oeuf', 'place', 0],
        ['bande', { n: 1, delai: 40, tenir: 420, coups: 14, oeuf: 1, az: 45 }],
        ['part']
      ]
    },
    b: {
      n: 'Refuser',
      sous: 'les gardes s’en mêlent',
      texte:
        'Tu refuses. Un garde s’approche : cet œuf a été volé dans un nid ! Silas détale, les gardes à ses trousses. Tu touches la prime.',
      fx: [['gardes'], ['or', 100], ['humeur', 'fier']]
    }
  },
  {
    id: 'barde',
    n: 'La barde errante',
    qui: 'une barde errante',
    nom: 'Lyra',
    look: 'barde',
    arrive: 'On entend un luth : une barde arrive par le bord de l’île',
    dit: 'Bonjour, {moi} ! Ton île a-t-elle des oreilles pour mes chansons ?',
    histoire: [
      'Lyra voyage d’île en île avec son luth. Elle demande à jouer sur la place jusqu’à demain.',
      '« Je ne coûte rien, {moi}. Mais je te préviens : quand je joue, plus personne ne travaille. »'
    ],
    a: {
      n: 'Qu’elle joue !',
      sous: 'le village est fier · il produit moins',
      texte:
        'Lyra s’installe sur la place. Les villageois s’arrêtent pour l’écouter et dansent autour d’elle : le village est fier, mais il travaille moins jusqu’à demain.',
      fx: [
        ['reste', 'place', 24, 'joue'],
        ['ecoute', 24],
        ['humeur', 'fier'],
        ['prod', 0.9, 24]
      ]
    },
    b: {
      n: 'Pas de musique ici',
      sous: 'le village râle · il produit plus',
      texte:
        'Lyra range son luth et repart. Le village râle : pour une fois qu’il y avait de la musique ! Vexés, ils se remettent au travail deux fois plus fort.',
      fx: [['part'], ['humeur', 'rale'], ['prod', 1.08, 24], ['tic', 'Pour une fois qu’on avait de la musique…', 12]]
    }
  },
  {
    id: 'famille',
    n: 'Les sans-toit',
    qui: 'un voyageur épuisé',
    nom: 'Tobie',
    look: 'voyageur',
    arrive: 'Un voyageur épuisé arrive par le bord de l’île, un gros baluchon sur le dos',
    dit: 'Pitié, {moi}… Juste un toit. Nous marchons depuis trois îles.',
    histoire: [
      'Tobie et sa sœur ont perdu leur maison dans un orage de nuages. Ils demandent à s’installer ici.',
      '« Nous savons travailler, {moi}. Mais il faudra nous loger… et tes maisons sont déjà pleines, non ? »'
    ],
    a: {
      n: 'Les accueillir',
      sous: '2 habitants de plus · maisons plus serrées',
      texte:
        'Deux habitants de plus s’installent au village, pour de bon. Le village est fier de toi. Attention aux maisons serrées : le Palais devra suivre.',
      fx: [['hab', 2], ['humeur', 'fier'], ['part']]
    },
    b: {
      n: 'Pas de place ici',
      sous: 'ils campent au bord · le village râle',
      texte:
        'Ils n’ont nulle part où aller : ils plantent leur tente au bord de l’île, jusqu’à demain. Le village les voit de loin, et râle.',
      fx: [
        ['reste', 'bord', 24, 'assis'],
        ['objet', 'tente', 'bord', 24],
        ['humeur', 'rale']
      ]
    }
  },
  {
    id: 'chasse',
    n: 'La chasseuse de dragons',
    qui: 'une chasseuse de dragons',
    nom: 'Hilda',
    look: 'chasseuse',
    arrive: 'Une chasseuse, arbalète sur l’épaule, arrive par le bord de l’île',
    dit: 'Beau ciel, {moi}. Plein de dragons. J’adore.',
    histoire: [
      'Hilda chasse les bébés dragons pour leur Alzium. Elle veut s’installer deux jours sur ta place.',
      '« Je tire, tu ramasses la moitié, {moi}. Les dragons ? Oh, ils seront un peu fâchés. Rien de grave. »'
    ],
    a: {
      n: 'Engager Hilda',
      sous: 'de l’Alzium à chaque bande · les dragons enragent',
      texte:
        'Hilda guette le ciel depuis la place, deux jours. À chaque bande, elle abat la moitié des dragons et te laisse leur Alzium. Mais les survivants foncent sur toi.',
      fx: [
        ['reste', 'place', 48, 'guette'],
        ['chasse', 48, 0.5]
      ]
    },
    b: {
      n: 'Laisser les dragons tranquilles',
      sous: 'un petit dragon s’invite sur la place',
      texte:
        'Hilda hausse les épaules et s’en va. Un bébé dragon, qui avait tout entendu, vient se poser sur la place : il reste deux jours, et le village en est tout fier.',
      fx: [['part'], ['mascotte', 48], ['humeur', 'fier']]
    }
  },
  {
    id: 'fiole',
    n: 'La fiole de l’alchimiste',
    qui: 'un alchimiste',
    nom: 'Maître Fiole',
    look: 'alchimiste',
    arrive: 'Un alchimiste arrive par le bord de l’île, des fioles plein les poches',
    dit: 'Glou, glou… Oh ! {moi}. Dis-moi, où est votre eau ?',
    histoire: [
      'Maître Fiole agite une fiole violette qui fait des bulles toutes seules.',
      '« Trois gouttes dans l’eau du village, {moi}, et tout le monde travaille comme quatre ! Il y a bien un tout petit effet… mais rien de grave. »'
    ],
    a: {
      n: 'Verser la fiole',
      sous: 'le village produit plus · un petit effet…',
      texte:
        'L’eau du village se met à briller. Tout le monde travaille plus vite jusqu’à demain… et tout le monde a le hoquet.',
      fx: [['objet', 'lueur', 'place', 24], ['prod', 1.15, 24], ['tic', 'Hic !', 24], ['part']]
    },
    b: {
      n: 'Garder l’eau claire',
      sous: 'il repart… en renversant sa sacoche',
      texte:
        'Vexé, Maître Fiole repart si vite qu’il renverse sa sacoche : là où il est arrivé, des champignons géants ont poussé d’un coup. Ils resteront jusqu’à demain.',
      fx: [['part'], ['objet', 'champis', 'bord', 24], ['or', 40]]
    }
  },
  {
    id: 'impot',
    n: 'Le percepteur du Roi des nuages',
    qui: 'un percepteur',
    nom: 'Maître Octroi',
    look: 'percepteur',
    arrive: 'Un percepteur en habit doré arrive par le bord de l’île',
    dit: 'Hum, hum. {moi}, je présume ? Au nom du Roi des nuages.',
    histoire: [
      'Maître Octroi déroule un parchemin plus long que lui.',
      '« Toute île qui flotte doit la taxe du ciel au Roi des nuages : 150 or. Qui paie est protégé par sa bannière. Qui ne paie pas… verra ses marchands contrôlés. »'
    ],
    a: {
      n: 'Payer la taxe',
      sous: '150 or · le Marchand baisse ses prix',
      cout: { or: 150 },
      texte:
        'La bannière du Roi des nuages flotte sur la place pendant deux jours : les marchands du ciel font un prix à ton île.',
      fx: [['objet', 'banniere', 'place', 48], ['prix', 0.85, 48], ['part']]
    },
    b: {
      n: 'Refuser de payer',
      sous: 'le village est fier · le Marchand vend plus cher',
      texte:
        '« On ne paie pas ! » Le village est fier de toi. Maître Octroi plante son bureau au bord de l’île et contrôle chaque caisse qui arrive : le Marchand vend plus cher jusqu’à demain.',
      fx: [
        ['reste', 'bord', 24, 'ecrit'],
        ['objet', 'bureau', 'bord', 24],
        ['humeur', 'fier'],
        ['prix', 1.2, 24]
      ]
    }
  },
  {
    id: 'feux',
    n: 'L’artificier',
    qui: 'un artificier',
    nom: 'Zim Pétarade',
    look: 'artificier',
    arrive: 'Un artificier arrive par le bord de l’île, une fusée sous chaque bras',
    dit: 'Boum ! Ha ha ! Pardon, {moi}. L’habitude.',
    histoire: [
      'Zim Pétarade vend des fêtes. Pour 100 or, il allume tout de suite la plus belle de la saison.',
      '« Sinon, {moi}, je remballe… Enfin, il me reste une fusée qui fuit. Je ne promets rien. »'
    ],
    a: {
      n: 'Payer la fête',
      sous: '100 or · la fête du village, tout de suite',
      cout: { or: 100 },
      texte:
        'Lanternes, musique, danse : la fête du village commence tout de suite, avec son heure de bonus d’or et d’éclats.',
      fx: [['fete'], ['part']]
    },
    b: {
      n: 'Pas aujourd’hui',
      sous: 'la fusée qui fuit…',
      texte:
        'Zim repart en boudant. Sa fusée qui fuit part toute seule au milieu de la place : tout le village s’enfuit en criant. Personne n’est content.',
      fx: [['panique'], ['humeur', 'rale'], ['part']]
    }
  },
  {
    id: 'graine',
    n: 'La graine de Dame Pollen',
    qui: 'une semeuse des nuages',
    nom: 'Dame Pollen',
    look: 'semeuse',
    arrive: 'Une semeuse couverte de fleurs arrive par le bord de l’île',
    dit: 'Atchoum ! Oh, pardon, {moi}. C’est le printemps qui me suit.',
    histoire: [
      'Dame Pollen te tend une graine grosse comme le poing, qui brille.',
      '« Plante-la sur ta place, {moi} : demain, tu auras le plus bel arbre du ciel. Ses fruits sentent si bon… que les dragons en raffolent. Ou alors je la donne au vent. »'
    ],
    a: {
      n: 'Planter la graine',
      sous: 'un arbre géant · les dragons adorent',
      texte:
        'L’arbre pousse à vue d’œil sur la place et restera trois jours : le village est fier… et éternue. Son parfum attire une bande de bébés dragons.',
      fx: [['arbre', 72], ['humeur', 'fier'], ['tic', 'Atchoum !', 24], ['bande', { n: 6, delai: 240 }], ['part']]
    },
    b: {
      n: 'La donner au vent',
      sous: 'des fleurs partout',
      texte:
        'Dame Pollen souffle sur la graine : elle éclate en mille pétales. Pendant deux jours, des fleurs poussent partout dans le village.',
      fx: [['fleurs', 36, 48], ['part']]
    }
  }
];
// ---------------------------------------------------------------------------------------------------------------------------------------------
// QT_CHAP : l'histoire du crew (2.4). Un chapitre pour passer du niveau `de` au suivant, en 3 ou 4 petites étapes où tout le monde peut aider.
//   k, de, n (le titre), resume, debut (ce qu'on lit en commençant), fin (en finissant), et : les étapes { titre, dit (l'histoire de l'étape), t, … }
//   Les sortes d'étapes en plus : { t: 'acteur', qui } (parler à un personnage de l'histoire) · { t: 'contribuer', or, az, mb } (tout le monde verse, en plusieurs fois)
//   · { t: 'agir', quoi } (agir sur un objet) · { t: 'trouver', n, objet, piste } (piste : l'un après l'autre, chacun mène au suivant).
//   ferme : le chapitre attend un autre lot ; ses étapes sont écrites, fermées.
const QT_CHAP = [
  {
    k: 1,
    de: 1,
    n: 'Le premier feu',
    resume: 'Un vieux gardien endormi sous le Hall se réveille : il faut rallumer la flamme de l’île.',
    debut: [
      'Le sol tremble devant le Hall des héros. Sous les dalles, quelqu’un vient de se réveiller.',
      'C’est un très vieux gardien, couvert de mousse. Il regarde le brasero de pierre, froid depuis des siècles.'
    ],
    fin: [
      'La flamme de l’île brûle de nouveau. On la voit de tous les nuages alentour.',
      'Attiré par sa lumière, un colosse de pierre grimpe le sentier : Roc. « Une flamme pareille, ça se garde. Je reste. »',
      'Le Hall des héros peut grandir : l’île est prête pour son deuxième niveau.'
    ],
    et: [
      {
        t: 'acteur',
        qui: 'gardien',
        titre: 'Le réveil',
        txt: 'Parle au vieux gardien, devant le Hall des héros',
        dit: '« Ho… Qui marche sur mon toit ? Ah. Des vivants. Bien. La flamme de l’île s’est éteinte pendant mon sommeil, {moi}. Sans elle, l’île ne grandira jamais. Aide-moi à la rallumer. »'
      },
      {
        t: 'trouver',
        n: 3,
        objet: 'braise',
        el: 'feu',
        titre: 'Les braises endormies',
        txt: 'Retrouve les {n} braises endormies autour du village',
        un: 'Une braise retrouvée',
        dit: '« Quand la flamme est morte, ses braises ont roulé dans l’herbe. Trois dorment encore, tièdes. Elles brillent un peu : cherchez autour du village. »'
      },
      {
        t: 'contribuer',
        or: 150,
        mb: 15,
        titre: 'Rebâtir le brasero',
        txt: 'Apportez de quoi rebâtir le brasero, devant le Hall',
        dit: '« Le brasero est fendu. Il faut de l’or pour le cercle et du Marbrufle pour la vasque. Que chacun apporte ce qu’il peut : je compterai. »'
      },
      {
        t: 'agir',
        quoi: 'brasero',
        titre: 'Rallumer la flamme',
        txt: 'Pose les braises dans le brasero',
        dit: '« Tout est prêt. À toi l’honneur, {moi} : pose les braises. Et recule un peu. »'
      }
    ],
    sansRetour: true
  },
  {
    k: 2,
    de: 2,
    n: 'Les ombres du ciel',
    resume:
      'Des bandes de bébés dragons attaquent le village. Pourquoi ? La piste remonte jusqu’à une mère dragon blessée.',
    debut: [
      'Depuis que la flamme brûle, des ombres tournent au-dessus des toits. Les bébés dragons attaquent, bande après bande.',
      'Le vieux gardien fronce ses sourcils de mousse : « Ils ne chassent pas. Ils ont peur. Quelque chose ne va pas, là-haut. »'
    ],
    fin: [
      'La mère dragon se redresse, s’étire de tout son long, et s’envole. Ses petits la suivent en criant de joie.',
      'Avant de disparaître, elle fait un grand tour au-dessus du village. Les dragons se souviendront de cette île.',
      'Le Hall des héros peut grandir : l’île est prête pour son troisième niveau.'
    ],
    et: [
      {
        t: 'dragons',
        n: 5,
        titre: 'Les ombres',
        txt: 'Repoussez la bande : abattez {n} bébés dragons',
        dit: '« Les voilà encore ! Défendez le village, {moi}. Mais regardez bien d’où ils viennent. »'
      },
      {
        t: 'trouver',
        n: 4,
        objet: 'ecaille',
        el: 'feu',
        piste: true,
        titre: 'La piste des écailles',
        txt: 'Suis la piste des écailles',
        un: 'Une écaille',
        dit: '« Une écaille, là, dans l’herbe. Trop grande pour un bébé. Et une autre plus loin… Suivez-les, {moi}. »'
      },
      {
        t: 'contribuer',
        az: 30,
        or: 100,
        titre: 'La mère blessée',
        txt: 'Soignez la mère dragon : un baume d’Alzium',
        dit: 'Au bout de la piste, une mère dragon est couchée, le flanc blessé. Ses petits attaquaient le village pour éloigner tout le monde d’elle. Le gardien murmure : « L’Alzium de ses petits peut la soigner. Rendez-le-lui. »'
      },
      {
        t: 'agir',
        quoi: 'mere',
        titre: 'L’envol',
        txt: 'Pose le baume sur le flanc de la mère dragon',
        dit: '« Doucement, {moi}. Elle te regarde. Elle a compris. »'
      }
    ],
    sansRetour: true
  },
  {
    k: 3,
    de: 3,
    si: 'port', // (lot A) il s'ouvre quand le Port des nuages est bâti, au niveau 3
    // (V26.4) « sans » : ce qui change sur une île sans Port, ni Forge, ni Colisée (qtSans, lobby/quetes.js) ; le même nombre d'étapes
    sans: {
      resume: 'Zéphyr s’écrase en bateau volant. Aidez-le à réparer son bateau et à reprendre le ciel.',
      fin: [
        'La voile bleu ciel se gonfle. Le bateau de Zéphyr se soulève, vire au-dessus des arbres et prend le large.',
        '« Je vous dois une voile ! » crie Zéphyr en agitant les bras. « Je garderai un œil sur votre île, de là-haut ! »',
        'Le Hall des héros peut grandir : l’île est prête pour son quatrième niveau.'
      ]
    },
    n: 'La voile perdue',
    resume: 'Zéphyr s’écrase en bateau volant. Réparer son bateau donne au Port son bateau et la première expédition.',
    debut: [
      'Un sifflement dans le ciel, puis un grand CRAC au bord de l’île. De la fumée monte derrière les arbres.',
      'Un bateau volant s’est écrasé : la coque de travers, la voile en lambeaux. Quelqu’un tousse dans la fumée.'
    ],
    fin: [
      'La voile bleu ciel se gonfle. Le bateau de Zéphyr se soulève, vire au-dessus des toits et vient se ranger au quai.',
      '« Il est à vous, maintenant. Enfin… à nous. » Zéphyr largue aussitôt les amarres pour la première expédition.',
      'Le Hall des héros peut grandir : l’île est prête pour son quatrième niveau.'
    ],
    et: [
      {
        t: 'acteur',
        qui: 'zephyr',
        titre: 'Le naufragé',
        txt: 'Retrouve Zéphyr près de l’épave de son bateau volant',
        dit: '« Kof… kof ! Tout va bien ! J’ai juste… atterri un peu fort. Je m’appelle Zéphyr. Mon bateau a besoin d’un coup de main, {moi}. »'
      },
      {
        t: 'trouver',
        n: 5,
        objet: 'planche',
        titre: 'Les morceaux de la coque',
        txt: 'Ramassez les {n} planches de la coque tombées autour de l’épave',
        un: 'Une planche',
        dit: '« Des planches de ma coque ont volé partout. Il m’en faut cinq. Elles sentent le goudron, vous les trouverez. »'
      },
      {
        t: 'contribuer',
        or: 400,
        mb: 60,
        titre: 'Le chantier du quai',
        txt: 'Apportez de quoi réparer la coque, devant l’épave',
        dit: '« Les planches, c’est fait. Maintenant, la coque : du Marbrufle pour les rivets, de l’or pour le goudron. Chacun donne ce qu’il peut ! »'
      },
      {
        t: 'agir',
        quoi: 'voile',
        titre: 'Hisser la voile',
        txt: 'Hisse la voile : le bateau rejoint le quai',
        dit: '« Tout est prêt. Tire sur cette corde, {moi}. Et tiens-toi bien. »',
        sans: {
          t: 'agir',
          quoi: 'voile',
          titre: 'Hisser la voile',
          txt: 'Hisse la voile : le bateau reprend le ciel',
          dit: '« Tout est prêt. Tire sur cette corde, {moi}. Et tiens-toi bien. »'
        }
      }
    ],
    sansRetour: true
  },
  {
    k: 4,
    de: 4,
    si: 'forge', // (lot A) il s'ouvre quand la Forge est bâtie (lot B), au niveau 4
    sans: {
      resume:
        'Braise montre un plan à moitié brûlé : Cœur-de-Braise, une arme légendaire brisée en trois. Les morceaux sont cachés sur l’île.',
      debut: [
        'Braise déroule un plan noirci à côté d’un vieux foyer. On y devine une épée, et un nom : Cœur-de-Braise.',
        '« Brisée en trois, il y a très longtemps. La garde, la lame, et le cœur : une braise qui ne s’éteint jamais. Les morceaux sont quelque part ici, sur votre île. »'
      ],
      fin: [
        'Le dernier coup de marteau résonne dans toute l’île. Cœur-de-Braise brille, entière, et son cœur rougeoie.',
        'Braise l’accroche à son râtelier, près du foyer. « Elle reste ici. Elle veille sur l’île, et sur nous. »',
        'Le Hall des héros peut grandir : l’île est prête pour son cinquième niveau.'
      ]
    },
    n: 'Le secret de la Forge',
    resume:
      'Braise montre un plan à moitié brûlé : Cœur-de-Braise, une arme légendaire brisée en trois. Le crew en ramène les morceaux de trois îlots.',
    debut: [
      'Braise déroule un plan noirci sur l’enclume. On y devine une épée, et un nom : Cœur-de-Braise.',
      '« Brisée en trois, il y a très longtemps. La garde, la lame, et le cœur : une braise qui ne s’éteint jamais. Les morceaux sont sur des îlots. »'
    ],
    fin: [
      'Le dernier coup de marteau résonne dans toute l’île. Cœur-de-Braise brille, entière, et son cœur rougeoie.',
      'Braise l’accroche au-dessus de l’enclume. « Elle reste ici. Elle veille sur la Forge, et sur nous. »',
      'Le Hall des héros peut grandir : l’île est prête pour son cinquième niveau.'
    ],
    et: [
      {
        t: 'acteur',
        qui: 'braise',
        titre: 'Le plan brûlé',
        txt: 'Écoute Braise, devant la Forge',
        dit: '« Regarde ce plan, {moi}. Cœur-de-Braise. Si on la reforge, la Forge n’aura plus jamais froid. »',
        sans: {
          t: 'acteur',
          qui: 'braise',
          titre: 'Le plan brûlé',
          txt: 'Écoute Braise, près du vieux foyer',
          dit: '« Regarde ce plan, {moi}. Cœur-de-Braise. Si on la reforge, cette île n’aura plus jamais froid. »'
        }
      },
      {
        t: 'expedition',
        n: 3,
        titre: 'Les trois îlots',
        txt: 'Ramenez les trois morceaux : chaque expédition rentrée en rapporte un',
        dit: '« La garde, la lame, le cœur. Chaque bateau qui rentre en ramènera un, je le sens. »',
        sans: {
          t: 'trouver',
          n: 3,
          objet: 'eclat',
          titre: 'Les trois morceaux',
          txt: 'Retrouvez les {n} morceaux de l’épée, cachés sur l’île',
          un: 'Un morceau de Cœur-de-Braise',
          dit: '« La garde, la lame, le cœur. Ils rougeoient encore un peu : ouvrez l’œil. »'
        }
      },
      {
        t: 'contribuer',
        az: 200,
        or: 800,
        titre: 'Rallumer la grande forge',
        txt: 'Apportez de quoi rallumer la grande forge',
        dit: '« Les trois morceaux sont là. Il faut un feu comme on n’en a jamais vu : de l’Alzium et de l’or, beaucoup ! »'
      },
      {
        t: 'agir',
        quoi: 'enclume',
        titre: 'Le dernier coup de marteau',
        txt: 'Frappe l’enclume : Cœur-de-Braise est reforgée',
        dit: '« À deux. Toi le marteau, moi le feu. Maintenant ! »'
      }
    ],
    sansRetour: true
  },
  {
    k: 5,
    de: 5,
    n: 'Le gardien des nuages',
    sans: {
      resume: 'Le combat du crew contre le gardien des nuages, au bord de l’île.',
      fin: [
        'Le masque de pierre se fend en deux. Le gardien des nuages ploie, puis s’enfonce lentement dans la mer de nuages.',
        'Le ciel est libre. Le vieux gardien sourit sous sa mousse : « Je n’avais jamais vu un crew faire ça. »',
        'Le Hall des héros peut grandir : l’île est prête pour son sixième niveau.'
      ]
    },
    resume: 'La grande expédition du crew contre le gardien des nuages, qui ouvre le Colisée des boss.',
    debut: [
      'Au loin, au-dessus de la mer de nuages, quelque chose d’immense s’est levé. Un masque de pierre, deux yeux d’or.',
      'Le vieux gardien pâlit : « Le gardien des nuages. Il ne laisse passer personne. Il faudra tout le crew. »'
    ],
    fin: [
      'Le masque de pierre se fend en deux. Le gardien des nuages ploie, puis s’enfonce lentement dans la mer de nuages.',
      'Les portes du Colisée s’ouvrent : son masque y trône, en trophée. Chaque semaine, d’autres gardiens viendront s’y mesurer au crew.',
      'Le Hall des héros peut grandir : l’île est prête pour son sixième niveau.'
    ],
    sansRetour: true,
    et: [
      {
        t: 'contribuer',
        or: 1500,
        az: 300,
        mb: 300,
        titre: 'Armer le grand bateau',
        txt: 'Tout le crew arme le bateau de la grande expédition',
        sans: {
          t: 'contribuer',
          or: 1500,
          az: 300,
          mb: 300,
          titre: 'Armer le crew',
          txt: 'Tout le crew prépare le combat, au bord de l’île'
        }
      },
      {
        t: 'expedition',
        n: 1,
        titre: 'La grande expédition',
        txt: 'Partez tous ensemble vers la mer de nuages',
        sans: {
          t: 'dragons',
          n: 8,
          titre: 'L’escorte du gardien',
          txt: 'Le gardien envoie ses dragons : abattez {n} bébés dragons'
        }
      },
      { t: 'boss', titre: 'Le gardien des nuages', txt: 'Affrontez le gardien des nuages' },
      {
        t: 'agir',
        quoi: 'colisee',
        titre: 'Les portes du Colisée',
        txt: 'Ouvre les portes du Colisée des boss',
        sans: {
          t: 'agir',
          quoi: 'colisee',
          titre: 'Le ciel libre',
          txt: 'Allume la lanterne du belvédère : le gardien est vaincu'
        }
      }
    ]
  }
];
