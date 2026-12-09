// [jeux/toit.js] La fiche de Dernier Toit : tout ce que l'île sait d'un jeu (docs/JEUX-CONTRAT.md §1). Collée par build.py avant le script du lobby ; lue par src/lobby/jeux.js.
// Ce qui reste propre au jeu est dans src/lobby/toit.js (jeuCode('toit', …)). La version n'est jamais écrite ici : elle est lue dans DernierToit.version.
(window.JEUX_FICHES = window.JEUX_FICHES || []).push({
  id: 'toit',
  ordre: 2,
  nom: 'Dernier Toit',
  court: 'Toit',
  mot: 'toit',
  genre: 'Survie · zombies',
  phrase: 'Tiens dix jours sans laisser les zombies filer vers la ville.',
  guide:
    "Tiens dix jours sur ton immeuble sans laisser les zombies s'échapper. Si tu tombes, tu te relèves : seule la ville peut tomber. Quatre niveaux : être secouru ouvre le suivant.",
  couleur: '#d9b36a',
  image: '',
  objet: 'DernierToit',
  fichier: 'dt/dt-pour-lobby.js',
  etat: 'toit',
  enPartie: 'sur le toit',
  menu: { el: 'toitV', ids: { jouer: 'dtGo', fermer: 'dtBack', aide: 'dtAide' } },
  modes: [
    { id: 'niveau1', nom: 'Niveau 1', sous: 'zombies de base, gains ×1' },
    { id: 'niveau2', nom: 'Niveau 2', sous: 'plus de vie aux zombies, gains plus gros' },
    { id: 'niveau3', nom: 'Niveau 3', sous: 'encore plus solides, gains plus gros' },
    { id: 'niveau4', nom: 'Niveau 4', sous: 'le plus dur, le mieux payé' }
  ],
  unite: { nom: 'jour', pluriel: 'jours', max: 999 },
  stats: [
    { cle: 'jour', nom: 'Jour atteint' },
    { cle: 'fuyards', nom: 'Fuyards' },
    { cle: 'depense', nom: 'Pièces dépensées dans l’immeuble' }
  ],
  gains: { k: 'niveau' },
  rejouer: true,
  boutons: ['Repartir plus fort · jour N', "Retour sur l'île", "Arbre de l'immeuble"],
  regles: [
    "Tiens <b>dix jours</b> sur ton immeuble : l'hélicoptère vient te chercher.",
    "Les zombies sortent de l'immeuble : <b>ne les laisse pas filer</b> vers la ville.",
    'Si tu tombes, <b>tu te relèves</b> : seule la ville peut tomber.',
    // (V17.9, effets) les effets de la partie (commun/effets.js)
    'Ramasse les <b>effets</b> : choisis-en 1 sur 3, ils durent toute la partie.'
  ],
  astuce: 'Astuce : si tu tombes, tu te relèves. Seule la ville peut tomber.',
  defis: [
    { cle: 'jours', n: [4, 8, 14], g: [80, 130, 200], texte: n => 'Tiens ' + n + ' jours sur le toit', compte: 'days' },
    { cle: 'secours', n: [1], g: [200], texte: () => 'Sois secouru sur le toit', compte: 'win' }
  ],
  code: 'src/lobby/toit.js'
});
