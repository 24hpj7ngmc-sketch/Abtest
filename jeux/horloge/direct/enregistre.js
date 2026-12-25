// Joue la partie une fois et l'écrit dans dessin/modeles/lobby/partie-horloge.js, que le Studio rejoue.   node enregistre.js <partie.js du Direct>
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '../../..'), G = R + '/atelier/gfx/', lire = f => fs.readFileSync(f, 'utf8'), cx = vm.createContext({});
vm.runInContext(lire(G + 'kit.js') + '\nvar MODELS={};', cx);
for (const f of ['shared', 'armes', 'braise', 'roc', 'sylve', 'volt', 'ondine', 'zephyr', 'nature', 'monde', 'requin']) vm.runInContext(lire(G + 'models/' + f + '.js'), cx);
vm.runInContext(lire(R + '/dessin/modeles/lobby/map-horloge.js'), cx);
vm.runInContext(lire(process.argv[2]), cx);
const { F, S } = vm.runInContext("MODELS['partie.horloge']()", cx).bilan, noms = [...new Set(F.flatMap(P => Object.keys(P)))], A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
let t = '';
const ecrire = v => { for (v = v < 0 ? -v * 2 - 1 : v * 2; ; v = Math.floor(v / 32)) { if (v < 32) return (t += A[v]); t += A[(v % 32) + 32]; } };
for (const nom of noms)
  for (let c = 0; c < 9; c++) {
    let av = 0, z = 0;
    for (const P of F) {
      const x = P[nom] || {}, v = Math.round(100 * [...(x.r || [0, 0, 0]), ...(x.p || [0, 0, 0]), ...(x.s || [1, 1, 1])][c]);
      if (v === av) z++;
      else { if (z) ecrire(0), ecrire(z); z = 0; ecrire(v - av); av = v; }
    }
    if (z) ecrire(0), ecrire(z);
  }
const champ = vm.runInContext("(() => { const b = MODELS; return Object.keys(b).filter(k => k.startsWith('hero.')); })()", cx), ordre = [['braise', 'feu'], ['zephyr', 'vent'], ['ondine', 'eau'], ['sylve', 'bois'], ['roc', 'terre'], ['volt', 'elec']];
if (!ordre.every(o => champ.includes('hero.' + o[0]))) throw new Error('un champion manque');
fs.writeFileSync(R + '/dessin/modeles/lobby/partie-horloge.js',
  "// FABRIQUÉ par jeux/horloge/direct/faire.sh : ne pas modifier à la main. Une partie de L'Horloge des Six jouée par six robots, enregistrée (étape Simulation du Studio).\n{\n" +
  lire(__dirname + '/corps.js') + 'const ENR = { n: ' + F.length + ', champ: ' + JSON.stringify(ordre) + ', noms: ' + JSON.stringify(noms) + ", t: '" + t + "' };\n" + lire(__dirname + '/rejoue.js') + '}\n');
console.log('partie-horloge.js', Math.round(t.length / 1024) + ' Ko', F.length + ' images', 'réparations', S.eq.map(e => e.repas).join(' à '));
