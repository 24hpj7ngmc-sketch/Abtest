// [jeux/mars.js] La fiche de Premier jour sur Mars : tout ce que l'île sait de ce jeu (docs/JEUX-CONTRAT.md §1). Collée par build.py avant le script du lobby ; lue par src/lobby/jeux.js.
// Rien de propre au jeu dans l'île : tout passe par le chemin générique. Le jeu : jeux/mars/ (son LISEZMOI.md). La version est lue dans JourSurMars.version.
(window.JEUX_FICHES = window.JEUX_FICHES || []).push({
  id: 'mars',
  ordre: 3,
  nom: 'Premier jour sur Mars',
  court: 'Mars',
  mot: 'Mars',
  genre: 'Survie · base',
  phrase: 'Respire, creuse, bâtis ta base, puis tiens la nuit.',
  guide:
    'Ta fusée s’est écrasée. Trouve de l’oxygène, creuse, forge, fabrique tes outils, ferme ta base avant la nuit, puis tiens jusqu’à l’aube : des bêtes rôdent, et un géant passe. Le lendemain, conduis le rover et descends au labo enterré.',
  couleur: '#d9683c',
  image: '',
  objet: 'JourSurMars',
  fichier: 'mars/mars-pour-lobby.js',
  etat: 'mars',
  enPartie: 'sur Mars',
  modes: [
    {
      id: 'normal',
      nom: 'Normal',
      sous: 'des bêtes rôdent, un géant chaque nuit ; ta base est gardée d’un jour à l’autre'
    },
    { id: 'difficile', nom: 'Difficile', sous: 'bêtes plus solides et plus fortes, gains plus gros' }
  ],
  unite: { nom: 'heure de nuit', pluriel: 'heures de nuit', max: 5 },
  stats: [
    { cle: 'vagues', nom: 'Heures de nuit tenues' },
    { cle: 'minerais', nom: 'Matières ramassées' },
    { cle: 'poses', nom: 'Bâtiments posés' }
  ],
  gains: { k: 'niveau' },
  rejouer: true,
  boutons: ['Continuer', "Retour sur l'île"],
  regles: [
    'Dehors, ton <b>oxygène</b> descend : respire près de l’abri, ou casse un cristal bleu.',
    'Avec <b>la roue</b> : Pioche pour creuser, Bâtiments pour l’établi, la forge et les murs, Sac pour manger et fabriquer.',
    'La nuit, des bêtes rôdent jusqu’à l’aube : si <b>l’abri</b> tombe, c’est perdu.',
    'Dès le jour 2 : le <b>rover</b> pour foncer, le <b>labo</b> pour le plan du mortier.',
    'Ramasse les <b>effets</b> : choisis-en 1 sur 3, ils durent toute la partie.'
  ],
  astuce: 'Astuce : les cristaux bleus rendent de l’oxygène.',
  defis: [
    {
      cle: 'marsvagues',
      n: [5, 10, 20],
      g: [80, 130, 200],
      texte: n => 'Tiens ' + n + ' heures de nuit sur Mars',
      compte: 'units'
    },
    { cle: 'marsaube', n: [1], g: [200], texte: () => 'Vois le jour se lever sur Mars', compte: 'win' }
  ],
  armes: 'toutes'
});
