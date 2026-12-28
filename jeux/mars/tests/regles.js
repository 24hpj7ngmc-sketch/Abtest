// Les règles jouées sans écran : des vérifications courtes, puis un robot qui fait tout le jour 1 (fouiller, creuser, boire, bâtir, tenir la nuit).   node jeux/mars/tests/regles.js   (≈ 5 s)
const { REGLES: G, MARCHE, map, labo } = require('./charge')();
let bad = 0;
const ok = (n, c, d) => {
  if (!c) bad++;
  console.log((c ? 'ok   ' : 'RATÉ ') + n + (d === undefined ? '' : ' — ' + JSON.stringify(d)));
};
const alea = g => () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;
const partie = (o = {}) => G.creer(Object.assign({ map, labo, heros: 'feu', rnd: alea(7) }, o));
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
  ok('la pioche vide un filon', f.n === 0 && S.j.minerai >= 5, S.j.minerai);
  Object.assign(S.j, { x: 0, z: 30, yaw: 0, eau: 40 });
  avance(S, 6, { x: 0, z: 0, fouille: true });
  ok('la pelle : une fois la glace trouvée, le trou est vide', S.creux.length === 1 && S.j.eau > 50 && S.j.eau < 55, [
    S.creux.length,
    S.j.eau
  ]);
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
// jours : jusqu'à quel jour il continue ; bilan(S) : appelé à la fin de chaque jour
function robot(G, MARCHE, S, avance, jours = 1, bilan = () => {}) {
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
    // la base est fermée : on passe par la porte (1,5 ; 7,4)
    const ici = Math.abs(j.x) < 9.2 && Math.abs(j.z) < 7.3,
      la = Math.abs(x) < 9.2 && Math.abs(z) < 7.3;
    if (!G.dedans(j.x) && ici !== la && !G.trous(S).length) {
      if (ici) [x, z] = Math.abs(j.x - 1.5) < 0.7 ? [1.5, 10] : [1.5, 5.4];
      else if (Math.abs(j.x - 1.5) < 0.7 && j.z > 0) [x, z] = [1.5, 5];
      else [x, z] = j.z < 9 && Math.abs(j.x) < 12 ? [j.x < 0 ? -13 : 13, 12] : [1.5, 9.4];
    }
    let a = Math.atan2(-(x - j.x), -(z - j.z));
    if (coince > 0) a += cote * 1.25;
    return MARCHE.voulu(a, 1, 0, 9);
  };
  for (let t = 0; t < 1100 * jours; t += dt) {
    if (S.phase === 'fin') {
      bilan(S);
      if (!S.gagne || S.jour >= jours) break;
      G.demain(S);
    }
    S.evt.length = 0;
    let c = null;
    creuse = false;
    const B = S.buts[S.but];
    // tirer : comme un joueur moyen (il touche quatre fois sur cinq, à moins de 26 m)
    let m = null,
      dm = S.phase === 'nuit' ? 30 : 16;
    for (const e of S.betes) {
      const d = Math.hypot(e.x - j.x, e.z - j.z);
      if (
        d < dm &&
        e.ter < 0.4 &&
        !j.rover &&
        (!G.dedans(j.x) || Math.abs(e.x - j.x) < 2.6 || (j.z < -15 && e.z < -15))
      ) {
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
      if (S.betes.length > 3 || G.BETES[m.k].boss) G.ult(S);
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
    if (G.dedans(j.x)) {
      // au labo : tout droit jusqu'au cœur, on abat le gardien, on ressort
      const L = S.labo;
      if (j.air < 30 || L.pris || S.phase === 'nuit') c = G.sort(S) ? null : va(L.sortie.x, L.sortie.z, 0.5);
      else if (!S.betes.some(e => e.gardien) && G.prendCoeur(S)) c = null;
      else c = m && dm < 9 ? null : va(L.coeur.x, L.coeur.z, 3);
    } else if (j.rover) {
      c = S.st.roule < 30 && S.phase === 'jour' ? { av: 1, tourne: 0.3 } : (G.descend(S), null);
    } else if (j.air < 34 && !j.airOk) c = base();
    else if (j.airOk && j.air < 90) c = null;
    else if (S.phase === 'nuit') c = base();
    else if (B.id === 'rover') {
      if (!S.rover.ok && j.minerai < 15) c = cherche();
      else c = va(S.rover.x, S.rover.z, 2.6) || (G.repareRover(S), G.monte(S), null);
    } else if (B.id === 'largage') {
      const o = B.ou(S);
      c = o ? va(o.x, o.z, 1) : cherche();
    } else if (B.id === 'coeur') {
      if (j.air < 80 && Math.hypot(j.x, j.z) < 20) c = base();
      else c = va(S.labo.porte.x, S.labo.porte.z, 2.5) || (G.entre(S), null);
    } else if (B.id === 'mortier') c = pose('mortier', 5, -2);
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
    else if (S.jour > 1 && j.eau < 40) c = va(S.eauXZ.x, S.eauXZ.z, 1);
    else if (S.jour > 1 && j.minerai >= 60 && S.bats.filter(b => b.type === 'tourelle').length < 1 + S.jour) {
      const n = S.bats.filter(b => b.type === 'tourelle').length;
      G.pose(S, 'tourelle', [-2.5, 6, 0.5, -7][n % 4], [4, 5.3, 0.6, 4.6][n % 4], 0);
      c = cherche();
    } else if (j.minerai < 25 * S.jour && S.heure < S.duree - 60) c = cherche();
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

// ---- le rover, le labo, le jour d'après, la sauvegarde
{
  const S = partie();
  S.betes = [];
  S.j.minerai = 20;
  Object.assign(S.j, { x: S.rover.x + 2.5, z: S.rover.z });
  ok('le rover est en panne : on n’y monte pas', !G.monte(S));
  ok('on le répare (15 minerais), on y monte', G.repareRover(S) && S.j.minerai === 5 && G.monte(S));
  Object.assign(S.rover, { x: 0, z: 40, cap: 0 });
  const e = G.bete(S, 'b', 0, 24, false);
  e.fige = 99;
  S.j.air = 50;
  avance(S, 1.6, { x: 0, z: 0, av: 1, tourne: 0 });
  ok('il roule, écrase la bête, et on y respire', S.st.roule > 12 && e.vie < e.max && S.j.air > 80, [
    S.st.roule,
    e.vie,
    S.j.air
  ]);
  const z = S.rover.z;
  avance(S, 4, { x: 0, z: 0, av: 1, tourne: 0 });
  ok('les murs de la base l’arrêtent', S.rover.z > 7.4 && S.rover.z < z, S.rover.z);
  ok('on en descend à côté', G.descend(S) && Math.hypot(S.j.x - S.rover.x, S.j.z - S.rover.z) > 1.9);
  Object.assign(S.j, { x: S.labo.porte.x, z: S.labo.porte.z });
  ok('sans la carte rouge, le labo reste fermé', !G.entre(S));
  G.bete(S, 'boss', 0, 60, true).vie = 1;
  S.carte = true;
  S.bats.push({
    id: 999,
    type: 'mur',
    x: 1.5,
    z: 7.4,
    a: 0,
    place: G.PLACES.find(p => p.vide),
    vie: 50,
    max: 170
  });
  S.phase = 'nuit';
  G.demain(S);
  ok(
    'le jour 2 garde la base, remet le jour et le labo',
    S.jour === 2 && S.phase === 'jour' && S.bats.some(b => b.id === 999) && !S.labo.pris && S.betes.some(e => e.gardien)
  );
  Object.assign(S.j, { x: S.labo.porte.x, z: S.labo.porte.z });
  ok('avec elle, on y entre', G.entre(S) && G.dedans(S.j.x));
  S.betes = S.betes.filter(e => e.gardien);
  avance(S, 2, { x: 9, z: 0 });
  ok('ses murs arrêtent', S.j.x < 204 && S.j.x > 203, S.j.x);
  Object.assign(S.j, { x: 200, z: -20 - 1 });
  ok('le gardien d’abord', !G.prendCoeur(S));
  S.betes = [];
  ok('puis le cœur donne le plan du mortier', G.prendCoeur(S) && S.plans.mortier && !G.presCoeur(S));
  Object.assign(S.j, { x: 200, z: 7 });
  ok('on ressort devant la trappe', G.sort(S) && Math.hypot(S.j.x - S.labo.porte.x, S.j.z - S.labo.porte.z) < 0.1);
  S.j.minerai = 45;
  const M = G.pose(S, 'mortier', 5, 1, 0);
  const q = G.bete(S, 'tank', 5, 25, true);
  avance(S, 5);
  ok('le mortier se pose et ses obus touchent', M.ok && q.vie < q.max, [M.raison, q.vie, q.max]);
  Object.assign(S, { jour: 2 });
  S.j.minerai = 33;
  const T = G.reprend({ map, labo, heros: 'feu', rnd: alea(3) }, JSON.parse(JSON.stringify(G.garde(S))));
  ok(
    'la sauvegarde rend le même jour, la même base',
    T &&
      T.jour === 2 &&
      T.j.minerai === 33 &&
      T.bats.length === S.bats.length &&
      T.plans.mortier &&
      T.carte &&
      T.rover.ok &&
      G.trous(T).length === G.trous(S).length,
    T && [T.jour, T.j.minerai, T.bats.length, S.bats.length]
  );
  ok(
    'une sauvegarde abîmée est refusée',
    G.reprend({ map, labo }, { v: 1, jour: 3 }) === null && G.reprend({ map, labo }, null) === null
  );
}
const t0 = Date.now(),
  R = [];
for (const mode of ['normal', 'difficile'])
  for (let g = 1; g <= 6; g++)
    robot(
      G,
      MARCHE,
      partie({
        mode,
        heros: ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'][g - 1],
        rnd: alea(g * 911)
      }),
      G.pas,
      4,
      S =>
        R.push({
          mode,
          g,
          jour: S.jour,
          fini: S.phase === 'fin',
          gagne: S.gagne,
          but: S.buts[S.but].id,
          vague: S.vague,
          min: +((S.t - S.t0) / 60).toFixed(1),
          morts: S.st.morts,
          tues: S.st.tues,
          coeur: S.st.coeur,
          abri: Math.round(S.abri.vie)
        })
    );
for (const r of R) console.log('     ' + Object.values(r).join(' · '));
const N = (j, m = 'normal') => R.filter(r => r.mode === m && r.jour === j);
ok('les 12 parties finissent leur jour 1', N(1).length + N(1, 'difficile').length === 12);
ok(
  'en Normal, le robot fait toutes les étapes du jour 1',
  N(1).every(r => r.but === 'nuit'),
  N(1)
    .map(r => r.but)
    .join()
);
ok(
  'en Normal, il tient la nuit 1 au moins 4 fois sur 6',
  N(1).filter(r => r.gagne).length >= 4,
  N(1).filter(r => r.gagne).length
);
ok(
  'au jour 2, il prend le cœur du labo au moins une fois sur deux',
  N(2).filter(r => r.coeur).length * 2 >= N(2).length,
  N(2)
    .map(r => r.but)
    .join()
);
console.log(
  '     jours tenus : ' +
    ['normal', 'difficile']
      .map(m => m + ' ' + [1, 2, 3, 4].map(j => N(j, m).filter(r => r.gagne).length).join('/'))
      .join(' · ')
);
console.log((bad ? bad + ' RATÉ(S)' : 'tout est ok') + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s de parties');
process.exit(bad ? 1 : 0);
