// Les règles seules, sous Node : des parties entières de robots, et ce qui doit toujours être vrai.   node tests/regles.js [parties]
const fs = require('fs'), path = require('path'), vm = require('vm'), D = path.join(__dirname, '../regles');
const code = fs.readFileSync(D + '/ordre.txt', 'utf8').trim().split('\n').map(f => fs.readFileSync(path.join(D, f), 'utf8')).join('\n');
const { HOR, TER, REG, CHAMP, IA } = new vm.Script('(()=>{' + code + ';return{HOR,TER,REG,CHAMP,IA}})()').runInThisContext();
let rates = 0;
const ok = (c, t, plus = '') => { if (!c) rates++; if (!c || process.argv[3]) console.log(c ? 'ok   ' : 'RATÉ ', t, plus); };
const N = +process.argv[2] || 12, G = [0, 0], dur = [], chutes = [0, 0, 0, 0, 0, 0], K = {};
for (let g = 1; g <= N; g++) {
  const S = HOR.creer({ joueur: -1, graine: (g + (+process.env.DEBUT || 0)) * 97 });
  let fixe = CHAMP.map(() => ({ x: 0, z: 0, t: 0 })), pire = 0, qui = '';
  for (let n = 0; n < 60 * 480 && !S.fin; n++) {
    HOR.pas(S, 1 / 60);
    for (const e of S.ev) { K[e.k] = (K[e.k] || 0) + 1; if (e.k === 'vide') chutes[e.a]++; }
    S.ev.length = 0;
    for (const p of S.P) {
      if (![p.x, p.y, p.z, p.pv, p.yaw].every(Number.isFinite)) { ok(false, 'nombre faux', JSON.stringify(p)); process.exit(1); }
      const f = fixe[p.i];
      if (p.mort > 0 || Math.hypot(p.x - f.x, p.z - f.z) > 2) (f.x = p.x), (f.z = p.z), (f.t = S.t);
      if (S.t - f.t > pire) (pire = S.t - f.t), (qui = p.i + ' ' + p.ia.but.k + ' ' + p.ia.L.length + ' (' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' ' + p.z.toFixed(1) + ') vers ' + JSON.stringify(p.ia.L[0]) + ' à ' + S.t.toFixed(0) + ' s');
    }
  }
  ok(!!S.fin, 'la partie finit', 'graine ' + g);
  if (S.fin) G[S.fin.eq]++, dur.push(S.fin.t);
  if (process.argv[3]) console.log(g, S.fin && S.fin.comment, S.t.toFixed(0) + ' s', S.eq.map(e => e.repas + '+' + e.rouages).join(' / '), 'immobile au pire', pire.toFixed(0) + ' s : ' + qui, 'KO', S.P.map(p => p.kos).join(' '), 'posés', S.P.map(p => p.poses).join(' '));
}
const S = HOR.creer({ joueur: 0 });
ok(TER.sol(0, 10, 0, S.H).h > -1, 'on marche sur le cadran');
ok(TER.sol(0, 24, 0.4, S.H).porte === 1, "la grande aiguille porte");
ok(TER.sol(24, 0, 0, S.H).h < -1, 'entre deux aiguilles : le vide');
for (let i = 0; i < 6; i++) {
  const [x, z] = TER.monde(i, 0, -9.6), o = TER.ILOTS[i];
  ok(TER.sol(x, z, 0, S.H).h > -1, 'le départ de ' + CHAMP[i].nom);
  for (const j of [i, (i + 1) % 6]) { const [a, b] = TER.monde(j, 0, 0); for (let u = 0.45; u < 1; u += 0.02) ok(TER.sol(a + (o[0] - a) * u, b + (o[1] - b) * u, 0, S.H).h > -1, 'le pont de pierre ' + i + '-' + j, u.toFixed(2)); }
}
console.log(N + ' parties : Soleil ' + G[0] + ', Lune ' + G[1] + ' · durée ' + Math.min(...dur).toFixed(0) + ' à ' + Math.max(...dur).toFixed(0) + ' s · chutes ' + chutes.join(' ') + '\n' + JSON.stringify(K));
console.log(rates ? 'RATÉ : ' + rates : 'règles : OK'); process.exit(rates ? 1 : 0);
