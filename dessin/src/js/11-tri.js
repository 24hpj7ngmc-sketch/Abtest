// Le tri de la Bibliothèque (25/12, demande de Grand Dieu tout-puissant : chaque modèle à sa place, sans doublons ni vieux essais). Rien n'est
// effacé : les fichiers, les liens, les scènes, « Comparer » et la recherche (page 3D, listes de la Bibliothèque) marchent toujours. Pour remettre un modèle, enlever
// sa ligne d'ici ; pour en sortir un, ajouter la sienne.
// 1. les modèles sortis de la Bibliothèque : « page|clé », et pourquoi
const SORTIS = {
  'index.html|dragon.feu': 'première tête, remplacée par la tête 2',
  'index.html|dragon.feu.vol': 'essai de vol autour de l’île',
  'index.html|hero.braise.armure': 'remplacée par Braise essai',
  'index.html|braise.mains': 'remplacées par la Main en 3D (lissée)',
  'index.html|creature.j': 'essai d’une tête de lapin',
  'index.html|studio.fontaine-des-voeux': 'démonstration du Studio',
  'index.html|studio.tour-de-guet': 'démonstration du Studio'
};
const estSorti = r => r in SORTIS;
// 2. la bonne catégorie des modèles proposés (avant celle de leur fichier)
const BONNE_PLACE = {
  'index.html|hero.gg': 'Héros',
  'index.html|main.3d': 'Héros',
  'index.html|inspi.raie': 'Créatures',
  'index.html|inspi.tortue': 'Créatures',
  'index.html|studio.moulin-a-vent': 'Bâtiments',
  'index.html|studio.rabbit-head': 'Décor',
  'ile.html|set.barque': 'Véhicules',
  'toit.html|heli': 'Véhicules'
};
// 3. dans « Tout », les catégories qui disent la même chose n'en font qu'une
const REUNIES = { Navire: 'Véhicules', Zombies: 'Bestiaire', Tourelles: 'Défenses' };
// 4. dans « Tout », un modèle commun à plusieurs îles n'est montré qu'une fois (chaque île garde le sien) ; sauf ceux-ci, dessinés autrement
const PAS_PAREILS = ['ile.html|vm.pelle', 'ile.html|vm.marteau'];
const jumeau = r => (PAS_PAREILS.includes(r) ? r : r.slice(r.indexOf('|') + 1));
