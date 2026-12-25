// [regles/tables.js] Les nombres du jeu : la partie, les six champions, les armes. Les noms des compétences sont ceux de Dernier Toit (HEROS).
const REG = {
  heure: 60, // les aiguilles avancent d'une île toutes les 60 s
  tourne: 4, // et mettent 4 s à y aller
  parRepa: 7, // rouages pour une réparation
  repas: 3, // réparations pour gagner
  temps: 10, // une réparation : 10 s de contrôle du temps
  lent: 0.6, // l'autre équipe vit alors au ralenti
  duree: 360, // 6 minutes au plus
  sac: 3, // rouages portés au plus
  posee: 0.4, // un rouage posé toutes les 0,4 s
  rDepot: 7.4, // autour du sablier
  chezSoi: 1.25, // dégâts et vitesse de recharge sur son île
  retour: 5, // secondes à terre
  rouages: 7, // rouages présents au plus sur la map
  naissance: 6 // un nouveau toutes les 6 s
};
const EQUIPES = [
  { nom: 'Soleil', c: '#ffcf5a' },
  { nom: 'Lune', c: '#9fc4ff' }
];
// l'île i est celle du champion i ; une sur deux : Soleil, Lune
const CHAMP = [
  { cle: 'braise', nom: 'Braise', el: 'feu', role: 'Mage', c: '#ff6a3d', pv: 110, arme: 'lance', comp: 'Orbe', cd: 11, ult: 'Météores', dit: 'Une boule de feu là où tu vises', ditU: 'Huit météores tombent là où tu vises' },
  { cle: 'zephyr', nom: 'Zéphyr', el: 'vent', role: 'Tireur', c: '#8fe6dc', pv: 95, arme: 'sniper', comp: 'Bond', cd: 10, ult: 'Tir perçant', dit: 'Un grand bond en arrière', ditU: 'Un tir géant qui traverse tout' },
  { cle: 'ondine', nom: 'Ondine', el: 'eau', role: 'Support', c: '#3fa9ff', pv: 105, arme: 'assaut', comp: 'Répulsion', cd: 13, ult: 'Sanctuaire', dit: 'Une vague repousse les autres et soigne les tiens', ditU: 'Une zone qui soigne les tiens et ralentit les autres' },
  { cle: 'sylve', nom: 'Sylve', el: 'bois', role: 'Combattant', c: '#5fd068', pv: 110, arme: 'fusil', comp: 'Entraves', cd: 12, ult: 'Gardiens', dit: 'Un roncier qui blesse et retient', ditU: 'Trois arbres gardiens tirent à ta place' },
  { cle: 'roc', nom: 'Roc', el: 'terre', role: 'Tank', c: '#cf9a5c', pv: 170, arme: 'pompe', comp: 'Rempart', cd: 14, ult: 'Onde de choc', dit: 'Un mur de pierre devant toi', ditU: 'Le sol tremble : tout le monde est sonné autour de toi' },
  { cle: 'volt', nom: 'Volt', el: 'elec', role: 'Assassin', c: '#ffd93b', pv: 90, arme: 'masse', comp: 'Fulgurance', cd: 9, ult: 'Déchaînement', dit: 'Tu files tout droit en électrocutant', ditU: "Un nuage d'orage foudroie là où tu vises" }
];
// d : dégâts d'un coup, n : plombs, cad : coups par seconde, por : portée, ouv : dispersion (radians)
const ARMES = {
  pistolet: { nom: 'Pistolet', d: 13, cad: 3.4, por: 55, ouv: 0.012 },
  fusil: { nom: 'Fusil', d: 10.5, cad: 4.2, por: 80, ouv: 0.01 },
  assaut: { nom: "Fusil d'assaut", d: 7.5, cad: 8.5, por: 45, ouv: 0.03 },
  sniper: { nom: 'Fusil de sniper', d: 42, cad: 0.8, por: 120, ouv: 0.001, zoom: 3.4 },
  pompe: { nom: 'Fusil à pompe', d: 9.5, n: 8, cad: 1.1, por: 24, ouv: 0.075 },
  lance: { nom: 'Lance-flammes', d: 5, cad: 12, por: 13, ouv: 0, cone: 0.36 },
  masse: { nom: 'Masse', d: 46, cad: 1.35, por: 3.8, ouv: 0, cone: 0.9 }
};
