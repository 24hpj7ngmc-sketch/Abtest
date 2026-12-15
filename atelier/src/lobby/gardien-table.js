// [lobby/gardien-table.js] (lot C, V22.25) Les chiffres et les textes du chapitre 5 « Le gardien des nuages » et de son combat dans le lobby. Propositions de barème.
const LC_T = {
  // sa vie : ce que mon arme fait en tant de secondes de tir (les dégâts par seconde de l'arme en main, lcDps), × les joueurs ; ≈ 3 min de combat seul en esquivant
  secondes: 120,
  parJoueur: 0.8, // chaque joueur en plus : +80 % de vie
  // où il flotte : au-delà du bord de l'île (m), du côté du Colisée ; sa taille (≈ 3 fois le Hall des héros) ; le belvédère d'où l'on se bat (m en deçà du bord)
  loin: 170,
  taille: 5, // le modèle fait 46 m : × 5 ≈ 230 m, près de 3 fois le Hall au niveau 6
  y: -85, // son origine (sous le torse), par rapport au sol du belvédère : la tête à ≈ 70 m au-dessus de moi
  portee: 6, // contre lui les tirs portent 6 fois plus loin (lobby/combat.js : cbRay)
  belvedere: 22,
  // les trois phases (la part de vie où elles commencent) et le temps entre deux attaques (s)
  phases: [1, 0.66, 0.33],
  entre: [3.2, 2.4, 1.7],
  // les attaques : dégâts sur ma vie (100), rayon de touche (m), temps d'avertissement (s)
  nuage: { deg: 14, r: 2.6, vol: 1.9 },
  eclair: { deg: 18, r: 2.8, avant: 1.3, n: 3 },
  poing: { deg: 28, r: 6.5, avant: 2.2 },
  ko: { soin: 0.08, debout: 3 }, // à terre : il reprend 8 % de sa vie, je me relève en 3 s
  // les compagnons qui m'accompagnent tirent aussi : toutes les 1,5 s, cette part de mes dégâts par seconde (× leur arme / 6)
  comp: { tous: 1.5, part: 0.6 },
  masque: 1.5, // phase 3 : le masque fendu prend 50 % de dégâts en plus à la tête
  // après le chapitre : au Colisée, un combat par semaine, plus dur chaque fois (× la vie), et son cadeau
  semaine: { k: 1.3, cadeau: { or: 1500, az: 150, mb: 150, ecl: 200 } },
  // le très gros cadeau de la fin du chapitre 5
  cadeau: { or: 4000, az: 500, mb: 500, ecl: 800 }
};
if (typeof QT_T === 'object' && QT_T.chap) QT_T.chap.cadeau[5] = LC_T.cadeau; // le très gros cadeau de fin du chapitre 5
const LC_TXT = {
  nom: 'Le gardien des nuages',
  phases: ['Les nuages', 'L’orage', 'Le masque fendu'],
  debut: 'Le gardien des nuages se dresse au-dessus de la mer de nuages ! Tire-lui dessus, esquive ses coups.',
  phase2: 'L’orage gronde : attention aux éclairs et au poing d’orage !',
  phase3: 'Son masque se fend : vise la tête !',
  ko: 'À terre ! Le gardien reprend des forces… relève-toi.',
  gagne: 'Le gardien des nuages est vaincu ! Son masque tombe dans la mer de nuages.',
  fuite: 'Tu t’éloignes : le gardien retourne dans les nuages.',
  fin: [
    'Le masque de pierre du gardien des nuages repose désormais au Colisée des boss. Ses yeux d’or se sont éteints.',
    'Le vieux gardien sourit : « Personne n’avait jamais fait ça. Le ciel est à vous. »',
    'Le Hall des héros peut grandir : l’île est prête pour son sixième niveau.'
  ]
};
