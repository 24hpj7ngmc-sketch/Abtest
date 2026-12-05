// (géants, agent « plan ») Vérifie les places du plan (src/lobby/plan.js) : pour chaque évolution de 1 à 6, tous les bâtiments au niveau min(e, mx) (rayons RADS),
// toutes les paires (marge de passage 6 m), la Citadelle de l'évolution (son emprise + 1 m), le bord de l'île (ILR2) et le cœur plat (coeurR) ; la table des places finales.
// usage : node outils/planverif.js   (depuis atelier/ ; code de sortie 1 s'il reste un contact ; tout vient de src/lobby/plan.js, src/lobby/village.js (CAT) et gfx/models/citadelle-plan.js)
const vm = require('vm'),
  fs = require('fs'),
  path = require('path'),
  R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const vsrc = R('src/lobby/village.js'),
  a = vsrc.indexOf('const CAT = {'),
  b = vsrc.indexOf('\n};', vsrc.indexOf('champi:')) + 3;
const sb = { Math };
vm.createContext(sb);
vm.runInContext(vsrc.slice(a, b) + ';this.CAT=CAT', sb);
vm.runInContext(
  R('src/lobby/plan.js').split('\n// ---- où va chaque bâtiment')[0] +
    ';this.P={GEANT_G,RADS,ILR2,PLAN,PLANK,coeurR,radAt}',
  sb
);
vm.runInContext(R('gfx/models/citadelle-plan.js') + ';this.CITPLAN=CITPLAN', sb);
const { CAT, P, CITPLAN } = sb,
  PASSAGE = 6,
  hallZ = e => P.radAt('hall', e) - 24;
const place = (t, e) => {
  if (t === 'hall') return [0, hallZ(e)];
  const k = P.PLANK[e - 1];
  return [k * P.PLAN[t][0], hallZ(e) + k * (P.PLAN[t][1] - hallZ(6))];
};
const noms = Object.keys(P.PLAN).filter(t => CAT[t]);
let bad = 0;
const say = (...x) => console.log(...x);
let minPair = 1e9,
  minCit = 1e9,
  minRive = 1e9,
  maxCoeur = -1e9;
for (let e = 1; e <= 6; e++) {
  const rad = t => P.radAt(t, Math.min(e, CAT[t].mx || 1)),
    pos = Object.fromEntries(noms.map(t => [t, place(t, e)])),
    Rout = CITPLAN(10, e).Rout,
    cit = [0, -44 - Rout, Rout + 8.5];
  for (let i = 0; i < noms.length; i++)
    for (let j = i + 1; j < noms.length; j++) {
      const g =
        Math.hypot(pos[noms[i]][0] - pos[noms[j]][0], pos[noms[i]][1] - pos[noms[j]][1]) - rad(noms[i]) - rad(noms[j]);
      minPair = Math.min(minPair, g);
      if (g < PASSAGE - 0.05) (bad++, say('CONTACT e' + e, noms[i], noms[j], g.toFixed(1)));
    }
  for (const t of noms) {
    const gc = Math.hypot(pos[t][0] - cit[0], pos[t][1] - cit[1]) - cit[2] - rad(t),
      gr = P.ILR2[e - 1] - 4 - 0.6 * rad(t) - Math.hypot(pos[t][0], pos[t][1]),
      ce = P.coeurR(e) - rad(t) - Math.hypot(pos[t][0], pos[t][1]);
    minCit = Math.min(minCit, gc);
    minRive = Math.min(minRive, gr);
    maxCoeur = Math.max(maxCoeur, -ce);
    if (gc < 0) (bad++, say('CITADELLE e' + e, t, gc.toFixed(1)));
    if (gr < 0) (bad++, say('BORD e' + e, t, gr.toFixed(1)));
    if (ce < 0) (bad++, say('CŒUR e' + e, t, ce.toFixed(1)));
  }
}
say(
  'à chaque évolution (1 à 6), tous niveaux ≤ e : plus petit écart entre deux bâtiments ' +
    minPair.toFixed(1) +
    ' m (marge voulue ' +
    PASSAGE +
    '), à la Citadelle ' +
    minCit.toFixed(1) +
    ' m (≥ 1), au bord ' +
    minRive.toFixed(1) +
    ' m'
);
say('\nplaces finales (évolution 6, rapport 1 ; x est, z sud ; Hall à z = ' + hallZ(6).toFixed(1) + ') :');
say('bâtiment   rayon e6   x        z        ry');
for (const t of noms) {
  const [x, z] = place(t, 6),
    hx = 0,
    hz = hallZ(6),
    ry = t === 'hall' ? Math.PI : Math.atan2(hx - x, hz - z);
  say(
    t.padEnd(10),
    P.radAt(t, CAT[t].mx).toFixed(1).padStart(8),
    x.toFixed(1).padStart(8),
    z.toFixed(1).padStart(8),
    ry.toFixed(2).padStart(7)
  );
}
say('\nle même plan à l’évolution 1 (rapport 0,62) : x, z');
for (const t of noms)
  say(
    t.padEnd(10),
    place(t, 1)
      .map(v => v.toFixed(1).padStart(8))
      .join(' ')
  );
say(
  '\nHall : z par évolution ' +
    [1, 2, 3, 4, 5, 6].map(e => hallZ(e).toFixed(1)).join(' ') +
    ' ; son perron à z = ' +
    (hallZ(1) - P.radAt('hall', 1)).toFixed(1) +
    ' (la porte de la Citadelle : −44, donc ' +
    (hallZ(1) - P.radAt('hall', 1) + 44).toFixed(0) +
    ' m)'
);
say(bad ? '\nplan : ' + bad + ' contact(s)' : '\nplan : OK');
process.exit(bad ? 1 : 0);
