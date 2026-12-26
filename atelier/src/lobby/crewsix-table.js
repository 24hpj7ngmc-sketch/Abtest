// [lobby/crewsix-table.js] (lot D, V22.26) Les chiffres du crew (lobby/crewsix.js).
const L7_T = {
  vote: { heures: 12 }, // la Mairie : le vote du visiteur dure 12 h (ou jusqu'à ce que tout le crew ait voté) ; égalité ou personne : le chef
  gard: { frais: 8 }, // secondes : un joueur compte dans le combat du gardien tant que sa ligne a moins de 8 s
  gestes: 24 // les derniers gestes d'un pote gardés dans sa ligne (six/geste) : le chef peut en lire plusieurs d'un coup
};
