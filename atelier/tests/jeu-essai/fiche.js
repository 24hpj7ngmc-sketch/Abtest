// [tests/jeu-essai/fiche.js] La fiche du jeu d'essai (tests seulement, jamais publié) : un jeu fait de rien, pour prouver qu'ajouter un mini-jeu = remplir une fiche (docs/JEUX-CONTRAT.md §5).
// tests/runjeux.js la pose avant le chargement de la page (page.addInitScript), avec essai-pour-lobby.js ; pas de `version` (lue dans JeuEssai.version), pas de `fichier` (rien à coller).
(window.JEUX_FICHES = window.JEUX_FICHES || []).push({
  id: 'essai',
  ordre: 9,
  nom: 'Essai des manches',
  court: 'Essai',
  mot: 'essai',
  genre: 'Manches de test',
  phrase: 'Une manche pour vérifier que tout suit.',
  couleur: '#7be0a0',
  objet: 'JeuEssai',
  etat: 'essai',
  enPartie: "en manche d'essai",
  modes: [{ id: 'unique', nom: 'Manche unique', sous: 'trois manches, puis la fin' }],
  unite: { nom: 'manche', pluriel: 'manches', max: 5 },
  stats: [
    { cle: 'manches', nom: 'Manches tenues' },
    { cle: 'cibles', nom: 'Cibles touchées' }
  ],
  gains: {},
  rejouer: false,
  boutons: ["Retour sur l'île"],
  regles: [
    'Ceci est un <b>jeu d’essai</b> : il n’existe que dans les tests.',
    'Il envoie <b>prêt</b>, puis <b>fin</b>, puis revient sur l’île.',
    'Sa fiche suffit : <b>rien d’autre</b> ne le nomme.'
  ],
  astuce: "Astuce : c'est le jeu d'essai, il ne dure que le temps du test.",
  defis: [{ cle: 'manche', n: [3], g: [60], texte: n => 'Tiens ' + n + " manches d'essai", compte: 'units' }],
  armes: 'toutes',
  code: ''
});
