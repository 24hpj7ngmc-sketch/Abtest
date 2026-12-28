// Les règles jouées sans écran : des vérifications courtes, puis un robot qui fait tout le jour 1 (fouiller, creuser, boire, bâtir, tenir la nuit).   node jeux/mars/tests/regles.js   (≈ 5 s)
const { REGLES: G, MARCHE, map } = require('./charge')();
let bad = 0;
const ok = (n, c, d) => {
  if (!c) bad++;
  console.log((c ? 'ok   ' : 'RATÉ ') + n + (d === undefined ? '' : ' — ' + JSON.stringify(d)));
};
const alea = g => () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;
const partie = (o = {}) => G.creer(Object.assign({ map, heros: 'feu', rnd: alea(7) }, o));
const rien = { x: 0, z: 0 },
  avance = (S, t, c = rien) => {
    for (let i = 0; i < t * 60; i++) G.pas(S, 1 / 60, c);
  };

if (require.main === module) {
  const S = partie();
  S.betes = [];
  ok('dehors, l’oxygène descend', (avance(S, 10), S.j.air < 72 && S.j.air > 60), S.j.air);
  S.j.air = 0;
  avance(S, 3);
  ok('sans oxygène, la vie descend', S.j.vie < 85, S.j.vie);
  Object.assign(S.j, { x: -5, z: 1.4 });
  avance(S, 4);
  ok('près de l’abri, on respire', S.j.air > 95);
  Object.assign(S.j, { x: S.eauXZ.x, z: S.eauXZ.z, eau: 20 });
  avance(S, 4);
  ok('au glacier, on boit', S.j.eau > 90);
  const f = S.filons[0];
  Object.assign(S.j, { x: f.x, z: f.z + 2.2, yaw: 0, minerai: 0 });
  avance(S, 3, { x: 0, z: 0, creuse: true });
  ok('la pelle vide un filon', f.n === 0 && S.j.minerai >= 5, S.j.minerai);
}
if (require.main === module) {
  const S = partie();
  S.betes = [];
  S.j.minerai = 100;
  Object.assign(S.j, { x: 0, z: 3 });
  const v = G.vise(S, 'mur', 2, 6, 0);
  ok('un mur se colle au trou', v.ok && v.place && v.x === 1.5 && v.z === 7.4, v);
  for (const p of G.trous(S)) G.pose(S, p.x === 1.5 ? 'porte' : 'mur', p.x, p.z, p.a);
  ok('la base est fermée', G.trous(S).length === 0 && S.j.minerai === 100 - 28, S.j.minerai);
  avance(S, 1.5, { x: 0, z: -9 });
  Object.assign(S.j, { x: 4.5, z: 4 });
  avance(S, 1.5, { x: 0, z: 9 });
  ok('un mur arrête le héros', S.j.z < 7.1, S.j.z);
  Object.assign(S.j, { x: 1.5, z: 4 });
  avance(S, 1, { x: 0, z: 9 });
  ok('le héros passe sa porte', S.j.z > 9, S.j.z);
  const e = G.bete(S, 'b', 1.5, 14, true);
  Object.assign(S.j, { x: -8, z: -6, vie: 100 });
  avance(S, 5);
  ok('la porte et les murs arrêtent une bête, qui les mord', e.z > 7.4 && S.bats.some(b => b.vie < b.max), e.z);
  ok('pas de tourelle sur l’abri', !G.vise(S, 'tourelle', -5, -3.4, 0).ok);
}
if (require.main === module) {
  const S = partie();
  S.betes = [];
  Object.assign(S.j, { x: 0, z: 20, y: map.haut(0, 20), yaw: 0, pitch: 0 });
  const e = G.bete(S, 'b', 0, 12, false);
  e.el = 'terre';
  e.y = map.haut(0, 12);
  S.j.pitch = Math.atan2(e.y + 0.8 - S.j.y - 1.7, 8);
  G.tire(S, { arme: 'fusil', el: 'neutre' });
  ok('une balle touche ce qu’on vise', e.vie < e.max, e.vie);
}
// ---- le robot : il marche vers son but en contournant, tire sur ce qui approche
// (tests/entiere.js le fait aussi jouer dans la vraie page : il reçoit G, MARCHE, l'état S et sa façon d'avancer)
function robot(G, MARCHE, S, avance) {
  const j = S.j,
    dt = 1 / 30;
  let cote = 1,
    coince = 0,
    lx = 0,
    lz = 0,
    creuse = false;
  const va = (x, z, stop) => {
    const d = Math.hypot(x - j.x, z - j.z);
    if (d < stop) return null;
    let a = Math.atan2(-(x - j.x), -(z - j.z));
    if (coince > 0) a += cote * 1.25;
    return MARCHE.voulu(a, 1, 0, 9);
  };
  for (let t = 0; t < 1100 && S.phase !== 'fin'; t += dt) {
    S.evt.length = 0;
    let c = null;
    creuse = false;
    const B = G.BUTS[S.but];
    // tirer : comme un joueur moyen (il touche quatre fois sur cinq, à moins de 26 m)
    let m = null,
      dm = S.phase === 'nuit' ? 30 : 16;
    for (const e of S.betes) {
      const d = Math.hypot(e.x - j.x, e.z - j.z);
      if (d < dm && e.ter < 0.4) {
        dm = d;
        m = e;
      }
    }
    if (m && !j.mort) {
      const h = G.BETES[m.k].h * 0.5;
      j.yaw = Math.atan2(-(m.x - j.x), -(m.z - j.z)) + (S.rnd() - 0.5) * 0.09;
      j.pitch = Math.atan2(m.y + h - j.y - j.oeil, dm);
      G.tire(S, { arme: dm < 9 ? 'pompe' : 'assaut', el: 'neutre' });
      if (dm < 7) G.comp(S);
      if (S.betes.length > 3 || m.k === 'boss') G.ult(S);
    }
    const base = () => va(-1, 2, 1.5);
    const pose = (k, x, z) => {
      if (j.minerai < G.BATS[k].prix) return cherche();
      const r = G.pose(S, k, x, z, 0);
      return r.ok ? null : va(x * 0.8 + 1.4, z * 0.8 + 2.2, 0.8);
    };
    const cherche = () => {
      const f = S.filons
        .filter(f => f.n > 0)
        .sort((a, b) => Math.hypot(a.x - j.x, a.z - j.z) - Math.hypot(b.x - j.x, b.z - j.z))[0];
      if (!f) return base();
      const w = va(f.x, f.z, 2.3);
      if (!w) {
        j.yaw = Math.atan2(-(f.x - j.x), -(f.z - j.z));
        creuse = true;
      }
      return w;
    };
    if (j.air < 34 && !j.airOk) c = base();
    else if (j.airOk && j.air < 90) c = null;
    else if (S.phase === 'nuit') c = base();
    else if (B.id === 'epave' || B.id === 'bois') {
      const o = B.ou(S);
      c = va(o.x, o.z, 1);
    } else if (B.id === 'air') c = pose('oxygene', 5, 3);
    else if (B.id === 'creuse') c = cherche();
    else if (B.id === 'serre')
      c = S.bats.some(b => b.type === 'serre')
        ? ((j.faim = Math.min(j.faim, 80)), va(3, -3, 4.4))
        : pose('serre', 3, -3);
    else if (B.id === 'murs') {
      const p = G.trous(S)[0];
      c = pose(p.x === 1.5 ? 'porte' : 'mur', p.x, p.z);
    } else if (B.id === 'tour') c = pose('tourelle', -2.5, 4);
    else if (j.minerai < 25 && S.heure < G.B.jour - 60) c = cherche();
    else {
      c = base();
      if (!c) G.nuit(S);
    }
    if (S.phase === 'nuit' && !m) {
      const b = S.bats.find(b => b.vie < b.max * 0.5);
      if (b && j.minerai) {
        c = va(b.x * 0.75, b.z * 0.75, 1);
        if (!c) {
          j.yaw = Math.atan2(-(b.x - j.x), -(b.z - j.z));
          G.repare(S);
        }
      }
    }
    if (c && Math.hypot(j.x - lx, j.z - lz) < 0.12) {
      if (coince <= 0) cote = -cote;
      coince = 0.9;
    }
    coince -= dt;
    lx = j.x;
    lz = j.z;
    avance(S, dt, Object.assign({ x: 0, z: 0, creuse }, c));
  }
  return S;
}
module.exports = robot;
if (require.main !== module) return;
const t0 = Date.now(),
  R = [];
for (const mode of ['normal', 'difficile'])
  for (let g = 1; g <= 6; g++) {
    const S = robot(
      G,
      MARCHE,
      partie({
        mode,
        heros: ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'][g - 1],
        rnd: alea(g * 911)
      }),
      G.pas
    );
    R.push({
      mode,
      fini: S.phase === 'fin',
      gagne: S.gagne,
      but: G.BUTS[S.but].id,
      vague: S.vague,
      min: +(S.t / 60).toFixed(1),
      jour: +(S.heure / 60).toFixed(1),
      morts: S.st.morts,
      tues: S.st.tues,
      or: S.st.minerai,
      abri: Math.round(S.abri.vie)
    });
  }
for (const r of R) console.log('     ' + Object.values(r).join(' · '));
const N = R.filter(r => r.mode === 'normal');
ok(
  'toutes les parties finissent',
  R.every(r => r.fini)
);
ok(
  'en Normal, le robot fait toutes les étapes du jour',
  N.every(r => r.but === 'nuit'),
  N.map(r => r.but).join()
);
ok(
  'en Normal, il tient la nuit au moins 4 fois sur 6',
  N.filter(r => r.gagne).length >= 4,
  N.filter(r => r.gagne).length
);
console.log((bad ? bad + ' RATÉ(S)' : 'tout est ok') + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s de parties');
process.exit(bad ? 1 : 0);
