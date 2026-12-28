// Les règles jouées sans écran : des vérifications courtes, puis un robot qui fait tout le jour 1 (fouiller, creuser, boire, bâtir, tenir la nuit).   node jeux/mars/tests/regles.js   (≈ 5 s)
const { REGLES: G, SURVIE: V, MARCHE, map, labo } = require('./charge')();
let bad = 0;
const ok = (n, c, d) => {
  if (!c) bad++;
  console.log((c ? 'ok   ' : 'RATÉ ') + n + (d === undefined ? '' : ' — ' + JSON.stringify(d)));
};
const alea = g => () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;
const partie = (o = {}) => G.creer(Object.assign({ map, labo, heros: 'feu', rnd: alea(7) }, o));
// un sac bien rempli : { pierre: 20, … }, en plus des outils
const plein = (S, o) => {
  S.j.sac = S.j.sac.filter(p => V.OBJETS[p.k].outil);
  for (const k in o) V.range(S.j.sac, 99, k, o[k]);
};
const rien = { x: 0, z: 0 },
  avance = (S, t, c = rien) => {
    for (let i = 0; i < t * 60; i++) G.pas(S, 1 / 60, c);
  };

if (require.main === module && !require('worker_threads').workerData) {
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
  Object.assign(S.j, { x: f.x, z: f.z + 2.2, yaw: 0 });
  avance(S, 3, { x: 0, z: 0, creuse: true });
  ok(
    'la pioche vide un filon bleu : cristaux et pierres au sac, et elle s’use',
    f.n === 0 && G.combien(S, 'cristal') === 6 && G.combien(S, 'pierre') === 6 && G.outilDe(S, 'pioche').u === 19,
    S.j.sac
  );
  Object.assign(S.j, { x: 0, z: 30, yaw: 0, eau: 40 });
  avance(S, 6, { x: 0, z: 0, fouille: true });
  ok('la pelle : une fois la glace trouvée, le trou est vide', S.creux.length === 1 && G.combien(S, 'glace') === 2);
  const g = S.j.sac.findIndex(p => p.k === 'gourde'),
    e = S.j.eau;
  ok('la gourde donne à boire, et s’en va', G.utilise(S, g) && S.j.eau > e + 40 && !G.combien(S, 'gourde'));
  G.outilDe(S, 'pelle').u = 1;
  Object.assign(S.j, { x: 6, z: 30 });
  avance(S, 0.6, { x: 0, z: 0, fouille: true });
  ok('un outil usé se casse', !G.outilDe(S, 'pelle') && S.evt.some(q => q.e === 'use' && q.k === 'pelle'));
}
if (require.main === module && !require('worker_threads').workerData) {
  // ---- le sac, les coffres, les établis
  const S = partie();
  S.betes = [];
  S.caisses = [];
  S.glane.forEach(g => (g.t = 1e9));
  Object.assign(S.j, { x: 0, z: 0 });
  ok('un établi ne se pose pas sans matières', !G.pose(S, 'etabli', 3, 3, 0).ok, G.vise(S, 'etabli', 3, 3, 0).raison);
  plein(S, { pierre: 40, fer: 12, fibre: 12, charbon: 6 });
  for (const [k, x, z] of [
    ['coffre', 3, 3],
    ['forge', 3, -3],
    ['etabli', -1, 5]
  ])
    G.pose(S, k, x, z, 0);
  ok(
    'coffre, forge et établi : payés en matières',
    S.bats.filter(b => b.L || b.type === 'forge' || b.type === 'etabli').length === 3 &&
      G.combien(S, 'pierre') === 20 &&
      G.combien(S, 'charbon') === 3,
    S.j.sac
  );
  const C = S.bats.find(b => b.L),
    F = S.bats.find(b => b.type === 'forge');
  Object.assign(S.j, { x: 3, z: 1.4 });
  ok('le coffre est sous la main', G.presPoste(S) === C);
  ok(
    '« Tout ranger » garde outils et soins sur soi',
    G.toutRanger(S, C) && S.j.sac.every(p => /outil|soin/.test(V.OBJETS[p.k].sorte)) && V.combien(C.L, 'pierre') === 20,
    S.j.sac.map(p => p.k)
  );
  ok('une pile revient du coffre au sac', G.deplace(S, C, 0, -1) && C.L.length === 3);
  ok('la forge puise aussi dans le coffre', G.fabrique(S, F, 0, 3) && !G.combien(S, 'charbon'));
  avance(S, 13);
  ok(
    'deux lingots en 13 secondes, le troisième en route',
    V.combien(F.pret, 'lingot') === 2 && F.file && F.file.n === 1
  );
  ok('on les prend', G.prend(S, F) && G.combien(S, 'lingot') === 2 && !F.pret.length);
  plein(S, {});
  C.L = [];
  for (let i = 0; i < 40; i++) G.donne(S, 'cuir', 20);
  ok('le sac plein déborde par terre', S.j.sac.length === G.casesDe(S) && S.sacs.some(c => c.sorte === 'trop'));
  plein(S, { sacoche: 1, combi: 1, fer: 7 });
  S.sacs = [];
  G.utilise(
    S,
    S.j.sac.findIndex(p => p.k === 'sacoche')
  );
  G.utilise(
    S,
    S.j.sac.findIndex(p => p.k === 'combi')
  );
  ok(
    'le sac à dos ajoute des cases, la combinaison protège',
    G.casesDe(S) === V.CASES + 4 && S.j.tenue.corps && (G.blesse(S, 20, { x: 0, z: 0 }), S.j.vie > 80.5)
  );
  Object.assign(S.j, { x: 0, z: 25 });
  G.blesse(S, 999, { x: 0, z: 0 });
  ok(
    'mort : le sac reste là-bas, les outils et la tenue non',
    S.sacs.length === 1 &&
      S.sacs[0].L[0].k === 'fer' &&
      G.outilDe(S, 'pioche') &&
      !V.combien(S.j.sac, 'fer') &&
      S.j.tenue.corps,
    [S.sacs, S.j.sac, S.j.tenue]
  );
  avance(S, 6);
  Object.assign(S.j, { x: 0, z: 25 });
  avance(S, 0.2);
  ok('on le retrouve', G.combien(S, 'fer') === 7 && !S.sacs.length);
  const e = G.bete(S, 'b', 0, 28, false);
  e.vie = 1;
  Object.assign(S.j, { x: 0, z: 25, yaw: Math.PI, cd: 0 });
  avance(S, 0.3, { x: 0, z: 0, frappe: true });
  avance(S, 0.5, { x: 0, z: 5 });
  ok('le rôdeur laisse du cuir', G.combien(S, 'cuir') > 0, S.sacs);
}
if (require.main === module && !require('worker_threads').workerData) {
  const S = partie();
  S.betes = [];
  S.glane.forEach(g => (g.t = 1e9));
  plein(S, { pierre: 20, fer: 10 });
  Object.assign(S.j, { x: 0, z: 3 });
  const v = G.vise(S, 'mur', 2, 6, 0);
  ok('un mur se colle au trou', v.ok && v.place && v.x === 1.5 && v.z === 7.4, v);
  for (const p of G.trous(S)) G.pose(S, p.x === 1.5 ? 'porte' : 'mur', p.x, p.z, p.a);
  ok(
    'la base est fermée',
    G.trous(S).length === 0 && G.combien(S, 'pierre') === 20 - 15 && G.combien(S, 'fer') === 8,
    S.j.sac
  );
  plein(S, { pierre: 3, lingot: 1, clou: 2 });
  const w = S.bats.find(b => b.place && b.z > 7 && b.type === 'mur' && b.x < -2);
  Object.assign(S.j, { x: w.x, z: w.z - 2, yaw: Math.PI, cd: 0 });
  w.vie -= 25;
  ok('le marteau répare un mur pour une pierre', G.repare(S) && w.vie === w.max && G.combien(S, 'pierre') === 2);
  S.j.cd = 0;
  ok('puis le renforce en métal', G.repare(S) && w.metal && w.max === 320 && !G.combien(S, 'clou'));
  Object.assign(S.j, { x: 0, z: 3 });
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
if (require.main === module && !require('worker_threads').workerData) {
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
function robot(G, V, MARCHE, S, avance, jours = 1, bilan = () => {}) {
  const j = S.j,
    dt = 1 / 30;
  let cote = 1,
    coince = 0,
    blocs = 0,
    vise = null,
    lx = 0,
    lz = 0,
    creuse = false;
  // la route : une grille de 0,9 m, inondée depuis le but ; refaite si le but bouge, si la base change, ou toutes les 3 s
  const PAS = 0.9,
    N = 128,
    D = new Int16Array(N * N),
    file = new Int32Array(N * N);
  let rx = 0,
    rz = 0,
    rt = -9,
    rn = 0;
  const case_ = (x, z) =>
    Math.max(0, Math.min(N - 1, Math.round(x / PAS) + N / 2)) +
    N * Math.max(0, Math.min(N - 1, Math.round(z / PAS) + N / 2));
  const route = (x, z) => {
    const ici = case_(j.x, j.z);
    if (Math.hypot(x - rx, z - rz) > 1.2 || S.t - rt > 3 || rn !== S.bats.length || (D[ici] <= 0 && S.t - rt > 0.5)) {
      [rx, rz, rt, rn] = [x, z, S.t, S.bats.length];
      D.fill(0);
      const mur = (cx, cz, hx, hz) => {
        for (let a = Math.ceil((cx - hx) / PAS); a * PAS <= cx + hx; a++)
          for (let b = Math.ceil((cz - hz) / PAS); b * PAS <= cz + hz; b++)
            if (
              (hx !== hz || Math.hypot(a * PAS - cx, b * PAS - cz) < hx) &&
              Math.abs(a) < N / 2 &&
              Math.abs(b) < N / 2
            )
              D[a + N / 2 + N * (b + N / 2)] = -1;
      };
      for (const q of S.map.solides) mur(q[0], q[1], q[2] + 0.5, q[2] + 0.5);
      for (const f of S.filons) if (f.n > 0) mur(f.x, f.z, 1.6, 1.6);
      mur(S.rover.x, S.rover.z, 2.1, 2.1);
      for (const b of S.bats) {
        if (b.type === 'porte') continue;
        const r = b.type === 'abri' ? b.r : G.BATS[b.type].r;
        if (b.type !== 'mur') mur(b.x, b.z, r + 0.45, r + 0.45);
        else Math.abs(Math.sin(b.a)) > 0.5 ? mur(b.x, b.z, 0.8, 2.05) : mur(b.x, b.z, 2.05, 0.8);
      }
      if (D[ici] < 0) D[ici] = 0;
      let a = 0,
        n = 0;
      // le but est souvent dans un obstacle (un filon, un établi) : on part de tout ce qui le touche
      const but = case_(x, z);
      for (let q = 0; q < N * N; q++) {
        const dx = (q % N) - (but % N),
          dz = ((q / N) | 0) - ((but / N) | 0);
        if (q === but || (D[q] === 0 && dx * dx + dz * dz < 9 && D[but] < 0))
          ((D[q] = 1 + (dx * dx + dz * dz)), (file[n++] = q));
      }
      while (a < n && D[ici] <= 0) {
        const q = file[a++];
        for (const d of [1, -1, N, -N]) if (D[q + d] === 0) ((D[q + d] = D[q] + 1), (file[n++] = q + d));
      }
    }
    let q = ici;
    // serré contre un obstacle : d'abord la case libre la plus proche
    if (D[ici] <= 0) {
      let m = 1e9;
      for (let a = -4; a <= 4; a++)
        for (let b = -4; b <= 4; b++) {
          const c = ici + a + N * b,
            d = a * a + b * b;
          if (D[c] > 0 && d < m) [m, q] = [d, c];
        }
      return q === ici ? [x, z] : [((q % N) - N / 2) * PAS, (((q / N) | 0) - N / 2) * PAS];
    }
    // deux cases plus loin, en descendant vers le but
    for (let k = 0; k < 2; k++) {
      let m = q;
      for (const d of [1, -1, N, -N, N + 1, N - 1, 1 - N, -1 - N])
        if (D[q + d] > 0 && (D[m] <= 0 || D[q + d] < D[m]))
          if (Math.abs(d) < 2 || Math.abs(d) === N || (D[q + (d > 0 ? N : -N)] > 0 && D[q + d - (d > 0 ? N : -N)] > 0))
            m = q + d;
      if (m === q) break;
      q = m;
    }
    return q === ici || D[q] <= 2 ? [x, z] : [((q % N) - N / 2) * PAS, (((q / N) | 0) - N / 2) * PAS];
  };
  const va = (x, z, stop) => {
    const d = Math.hypot(x - j.x, z - j.z);
    if (d < stop) return null;
    if (!G.dedans(j.x)) [x, z] = route(x, z);
    let a = Math.atan2(-(x - j.x), -(z - j.z));
    if (coince > 0) a += cote;
    return MARCHE.voulu(a, 1, 0, 9);
  };
  for (let t = 0; t < 1200 * jours; t += dt) {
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
    const cassePar = k => S.filons.filter(f => f.n > 0 && (!k || V.FILON[f.c][k])).sort((a, b) => loin(a) - loin(b))[0],
      loin = o => Math.hypot(o.x - j.x, o.z - j.z);
    const cueille = k => {
      const g = S.glane.filter(g => g.t <= 0 && g.k === k).sort((a, b) => loin(a) - loin(b))[0];
      return g ? va(g.x, g.z, 0.8) : base();
    };
    const cherche = k => {
      // plus de pioche : on en refait une à la main
      if (!G.outilDe(S, 'pioche'))
        return G.combien(S, 'pierre') < 4
          ? cueille('pierre')
          : G.combien(S, 'fibre') < 2
            ? cueille('fibre')
            : (G.fabrique(S, null, 0), null);
      const f = cassePar(k);
      if (!f) return base();
      const w = va(f.x, f.z, 2.3);
      if (!w) {
        j.yaw = Math.atan2(-(f.x - j.x), -(f.z - j.z));
        creuse = true;
      }
      return w;
    };
    // à l'établi : y aller, prendre ce qui est prêt, lancer n fois la recette i ; false : c'est fait, ou en route
    const travaille = (type, i, n) => {
      const b = S.bats.find(b => b.type === type);
      if (!b)
        return pose(type, ...{ forge: [3.5, -4], rechaud: [6.5, -1], couture: [-1, 5.2], etabli: [0.5, -5] }[type]);
      if (b.file) return base();
      const r = V.RECETTES[type][i];
      if (!(b.pret || []).length) {
        const w = obtiens(r.de, n);
        if (w !== false) return w;
      }
      const w = va(b.x + 0.4, b.z + 1.6, 1.2) || (G.presPoste(S) !== b && va(b.x, b.z, 0.5));
      if (w) return w;
      if ((b.pret || []).length) G.prend(S, b);
      else G.fabrique(S, b, i, n);
      return null;
    };
    // aller chercher ce qui manque pour payer ; false : on a tout
    const obtiens = (prix, n = 1) => {
      const m = V.manque([j.sac, ...S.bats.filter(b => b.L).map(b => b.L)], prix, n)[0];
      if (!m) return V.manque(G.reserves(S), prix, n).length ? va(0, 1.5, 0.5) : false;
      if (m.k === 'lingot') return travaille('forge', 0, m.n);
      if (m.k === 'clou') return travaille('forge', 1, Math.ceil(m.n / 4));
      if (m.k === 'plaque') return travaille('forge', 2, m.n);
      if (m.k === 'fibre') return cueille('fibre');
      if (m.k === 'pierre' && S.glane.some(g => g.t <= 0 && g.k === 'pierre')) return cueille('pierre');
      if (m.k === 'cuir' || m.k === 'viande') {
        const q = S.caisses.find(c => !c.vide && !G.dedans(c.x) && c.L.some(q => q[0] === m.k));
        if (q) return va(q.x, q.z, 0.8);
        const e = S.betes.filter(e => /^(b|ste)$/.test(e.k) && !G.dedans(e.x)).sort((a, b) => loin(a) - loin(b))[0];
        return e ? va(e.x, e.z, 6) : base();
      }
      return cherche(m.k);
    };
    const pose = (k, x, z) => {
      const w = obtiens(G.BATS[k].prix);
      if (w !== false) return w;
      const r = G.pose(S, k, x, z, 0);
      return r.ok ? null : va(x * 0.8 + 1.4, z * 0.8 + 2.2, 0.8);
    };
    const coffre = () => {
      const b = S.bats.find(b => b.L);
      if (!b) return pose('coffre', 7, -5);
      const w = va(b.x, b.z + 1.2, 1) || (G.presPoste(S) !== b && va(b.x, b.z, 0.4));
      if (w) return w;
      G.toutRanger(S, b);
      return null;
    };
    // manger, boire, se soigner avec ce qu'on a
    const sers = k => {
      const i = j.sac.findIndex(p => p.k === k);
      if (i >= 0) G.utilise(S, i);
    };
    if (j.faim < 45) (sers('repas'), sers('legume'));
    if (j.eau < 45) (sers('gourde'), sers('glace'));
    if (j.vie < 45) sers('bandage');
    if (j.air < 20) sers('bouteille');
    if (!j.tenue.corps) sers('combi');
    if (!S.sacs.includes(vise) || S.phase !== 'jour') vise = S.sacs.find(c => loin(c) < 14 && c.sorte !== 'trop');
    const butin = S.phase === 'jour' && !m && !j.rover && j.sac.length < 13 && vise;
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
    else if (S.phase === 'jour' && j.sac.length > 11 && S.bats.some(b => b.L && b.L.length < 20)) c = coffre();
    else if (butin) c = va(butin.x, butin.z, 0.6);
    else if (B.id === 'rover') {
      const w = S.rover.ok ? false : obtiens(G.B.rover.prix);
      if (w !== false) c = w;
      else c = va(S.rover.x, S.rover.z, 2.6) || (G.repareRover(S), G.monte(S), null);
    } else if (B.id === 'largage') {
      const o = B.ou(S);
      c = o ? va(o.x, o.z, 1) : cherche();
    } else if (B.id === 'coeur') {
      if (j.air < 80 && Math.hypot(j.x, j.z) < 20) c = base();
      else c = va(S.labo.porte.x, S.labo.porte.z, 2.5) || (G.entre(S), null);
    } else if (B.id === 'mortier') c = pose('mortier', 13, 10);
    else if (B.id === 'epave' || B.id === 'bois') {
      const o = B.ou(S);
      c = va(o.x, o.z, 1);
    } else if (B.id === 'air') c = pose('oxygene', 5, 3);
    else if (B.id === 'creuse') c = cherche();
    else if (B.id === 'etabli') c = pose('etabli', 0.5, -5);
    else if (B.id === 'coffre') c = coffre();
    else if (B.id === 'repas') c = travaille('rechaud', 0, 1);
    else if (B.id === 'forge') c = travaille('forge', 0, 2);
    else if (B.id === 'combi') c = travaille('couture', 0, 1);
    else if (B.id === 'murs') {
      const p = G.trous(S)[0];
      c = pose(p.x === 1.5 ? 'porte' : 'mur', p.x, p.z);
    } else if (B.id === 'tour') c = pose('tourelle', -2.5, 4);
    else if (S.jour > 1 && j.eau < 40) c = va(S.eauXZ.x, S.eauXZ.z, 1);
    else if (S.jour > 1 && S.heure < S.duree - 60 && S.bats.filter(b => b.type === 'tourelle').length < 1 + S.jour) {
      const n = S.bats.filter(b => b.type === 'tourelle').length;
      c = pose('tourelle', [-2.5, 6, 0.5, -7][n % 4], [4, 5.3, 0.6, 4.6][n % 4]);
    } else if (G.combien(S, 'pierre') < 12 && S.heure < S.duree - 60) c = cherche('pierre');
    else {
      c = base();
      if (!c) G.nuit(S);
    }
    if (S.phase === 'nuit' && !m) {
      const b = S.bats.find(b => b.vie < b.max * 0.5);
      if (b && G.combien(S, 'pierre')) {
        c = va(b.x * 0.75, b.z * 0.75, 1);
        if (!c) {
          j.yaw = Math.atan2(-(b.x - j.x), -(b.z - j.z));
          G.repare(S);
        }
      }
    }
    // coincé une demi-seconde : il part de travers un instant, au hasard
    blocs = c && Math.hypot(j.x - lx, j.z - lz) < 0.06 ? blocs + dt : 0;
    if (blocs > 0.5 && coince < 0) ((cote = (S.rnd() - 0.5) * 5), (coince = 0.6), (blocs = 0));
    coince -= dt;
    lx = j.x;
    lz = j.z;
    avance(S, dt, Object.assign({ x: 0, z: 0, creuse }, c));
  }
  return S;
}
module.exports = robot;
const fil = require('worker_threads').workerData;
if (require.main !== module && !(fil && fil.length)) return;

// ---- le rover, le labo, le jour d'après, la sauvegarde
if (!fil) {
  const S = partie();
  S.betes = [];
  plein(S, { lingot: 5, clou: 4, cristal: 2 });
  Object.assign(S.j, { x: S.rover.x + 2.5, z: S.rover.z });
  ok('le rover est en panne : on n’y monte pas', !G.monte(S));
  ok(
    'on le répare (lingots, clous, cristaux), on y monte',
    G.repareRover(S) && G.combien(S, 'lingot') === 2 && G.monte(S)
  );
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
  plein(S, { plaque: 3, lingot: 3, cristal: 4 });
  const M = G.pose(S, 'mortier', 5, 1, 0);
  const q = G.bete(S, 'tank', 5, 25, true);
  avance(S, 5);
  ok('le mortier se pose et ses obus touchent', M.ok && q.vie < q.max, [M.raison, q.vie, q.max]);
  Object.assign(S, { jour: 2 });
  plein(S, { fer: 33, sacoche: 1 });
  const co = { id: 998, type: 'coffre', x: 0, z: 0, a: 0, vie: 9, max: 160, L: [{ k: 'pioche', n: 1, u: 7 }] };
  S.bats.push(co);
  const T = G.reprend({ map, labo, heros: 'feu', rnd: alea(3) }, JSON.parse(JSON.stringify(G.garde(S))));
  ok(
    'la sauvegarde rend le même jour, la même base',
    T &&
      T.jour === 2 &&
      V.combien(T.j.sac, 'fer') === 33 &&
      T.bats.find(b => b.L).L[0].u === 7 &&
      T.bats.length === S.bats.length &&
      T.plans.mortier &&
      T.carte &&
      T.rover.ok &&
      G.trous(T).length === G.trous(S).length,
    T && [T.jour, T.j.sac, T.bats.length, S.bats.length]
  );
  const vieux = G.reprend(
    { map, labo, heros: 'feu' },
    { v: 1, jour: 3, mode: 'normal', j: { minerai: 100, eau: 80, faim: 80 }, plans: {}, abri: 500, rover: {}, bats: [] }
  );
  ok(
    'une base d’avant le sac garde sa valeur',
    vieux && G.combien(vieux, 'pierre') === 40 && G.combien(vieux, 'fer') === 30
  );
  ok(
    'une sauvegarde abîmée est refusée',
    G.reprend({ map, labo }, { v: 1, jour: 3 }) === null && G.reprend({ map, labo }, null) === null
  );
}
// les douze parties, réparties sur quatre fils
const { Worker, parentPort } = require('worker_threads');
const t0 = Date.now();
function joue(mode, g) {
  const R = [];
  robot(
    G,
    V,
    MARCHE,
    partie({ mode, heros: ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'][g - 1], rnd: alea(g * 911) }),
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
  return R;
}
if (fil) return void parentPort.postMessage(fil.flatMap(q => joue(q[0], q[1])));
function bilan(R) {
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
  console.log(
    (bad ? bad + ' RATÉ(S)' : 'tout est ok') + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s de parties'
  );
  process.exit(bad ? 1 : 0);
}
const L = ['normal', 'difficile'].flatMap(m => [1, 2, 3, 4, 5, 6].map(g => [m, g]));
Promise.all(
  [0, 1, 2, 3].map(
    n =>
      new Promise((oui, non) => {
        const w = new Worker(__filename, { workerData: L.filter((_, i) => i % 4 === n) });
        w.on('message', oui).on('error', non);
      })
  )
).then(q => bilan(q.flat().sort((a, b) => (a.mode < b.mode) - (a.mode > b.mode) || a.g - b.g || a.jour - b.jour)));
