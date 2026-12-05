// [jeux/ile.js] La fiche de L'Île des Cinq : tout ce que l'île sait d'un jeu (docs/JEUX-CONTRAT.md §1). Collée par build.py avant le script du lobby ; lue par src/lobby/jeux.js.
// Ce qui reste propre au jeu est dans src/lobby/ile.js (jeuCode('ile', …)). La version n'est jamais écrite ici : elle est lue dans IleDesCinq.version.
(window.JEUX_FICHES = window.JEUX_FICHES || []).push({
  id: 'ile',
  ordre: 1,
  nom: "L'Île des Cinq",
  court: 'Île',
  mot: 'île',
  genre: 'Tower defense',
  phrase: "Défends le cœur de l'île pendant 20 vagues.",
  guide:
    "Défends le cœur de l'île, vague après vague. Partie libre (Normal, Difficile) ou campagne : cinq types, quatre niveaux chacun.",
  couleur: '#5fc6e8',
  image: '',
  objet: 'IleDesCinq',
  fichier: 'ile/ile-pour-lobby.js',
  etat: 'play',
  enPartie: 'en partie',
  menu: { el: 'start', ids: { jouer: 'sGo', fermer: 'sBack', aide: 'sAide' } },
  modes: [
    { id: 'normal', nom: 'Normal', sous: '20 vagues, gains normaux' },
    { id: 'hard', nom: 'Difficile', sous: '20 vagues, ennemis plus solides, gains ×1,5' }
  ],
  unite: { nom: 'vague', pluriel: 'vagues', max: 20 },
  stats: [
    { cle: 'vagues', nom: 'Vagues tenues' },
    { cle: 'defenses', nom: 'Défenses posées' },
    { cle: 'pieces', nom: 'Pièces dépensées' }
  ],
  gains: { k: 'niveau' },
  rejouer: false,
  boutons: ["Retour sur l'île"],
  regles: [
    "Les ennemis sortent de la mer, tout autour. <b>Défends le cœur</b> au centre de l'île.",
    'Entre deux vagues, <b>vue du ciel</b> : pose et améliore tes défenses, puis « Prêt ».',
    "Tire avec l'<b>élément qui bat</b> celui de l'ennemi : dégâts en plus.",
    // (V17.9, effets) les effets de la partie (commun/effets.js)
    'Ramasse les <b>effets</b> : choisis-en 1 sur 3, ils durent toute la partie.'
  ],
  astuce: 'Astuce : entre deux vagues, passe en vue du ciel pour poser tes défenses.',
  defis: [
    {
      cle: 'waves',
      n: [12, 25, 40],
      g: [80, 130, 200],
      texte: n => 'Repousse ' + n + " vagues sur l'île",
      compte: 'units'
    },
    { cle: 'hard', n: [1], g: [200], texte: () => "Gagne une partie en Difficile sur l'île", compte: 'win', si: 'hard' }
  ],
  code: 'src/lobby/ile.js'
});
