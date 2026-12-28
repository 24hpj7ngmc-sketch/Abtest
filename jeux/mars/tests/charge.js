// charge les règles et la map dans node (le vrai fichier de la map, le vrai déplacement commun)
const fs = require('fs'),
  path = require('path'),
  R = path.join(__dirname, '../../..'),
  lire = f => fs.readFileSync(path.join(R, f), 'utf8');
module.exports = () =>
  new Function(
    lire('atelier/gfx/kit.js').replace("if(typeof module!=='undefined')module.exports=K;", '') +
      ';const MODELS={};' +
      lire('dessin/modeles/lobby/map-mars.js') +
      ';' +
      lire('dessin/modeles/lobby/mars-labo.js') +
      ';' +
      lire('atelier/commun/marche.js') +
      ';' +
      lire('jeux/mars/src/survie.js') +
      ';' +
      lire('jeux/mars/src/regles.js').replace(/if \(typeof module[^\n]*/, '') +
      ";return{REGLES,SURVIE,MARCHE,map:MODELS['map.mars']({jeu:true}),labo:MODELS['mars.labo']()};"
  )();
