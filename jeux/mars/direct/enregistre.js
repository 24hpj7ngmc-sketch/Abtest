// La partie du robot en vraie 3D dans le Direct, comme L'Horloge des Six : il joue avec les vraies règles, sa partie est enregistrée, le téléphone la rejoue.
//   node jeux/mars/direct/enregistre.js [graine] [secondes, 240 au plus]      → /tmp/partie-mars/partie-mars.js
//   python3 dessin/direct_blender.py --chantier "Premier jour sur Mars" --modele /tmp/partie-mars/partie-mars.js --cle partie.mars --ou atelier --note "…"
// Relancé après un réglage, il réécrit le fichier : la nouvelle partie part toute seule.
const fs = require('fs'),
  path = require('path'),
  R = path.join(__dirname, '../../..'),
  { REGLES: G, SURVIE: V, MARCHE, map, labo } = require('../tests/charge.js')(),
  robot = require('../tests/regles.js'),
  graine = +process.argv[2] || 1,
  DUREE = Math.min(240, +process.argv[3] || 240),
  DOS = '/tmp/partie-mars',
  BETM = {
    b: 'rodeur',
    ste: 'coureur',
    rng: 'cracheur',
    boum: 'gonfleur',
    dig: 'fouisseur',
    air: 'volant',
    tank: 'brute',
    req: 'requin',
    dra: 'dragon',
    boss: 'geant',
    boss1: 'geant',
    boss3: 'brute'
  },
  BATM = { tourelle: 'tower.canon', mortier: 'tower.mortier' },
  DIT = {
    epave: 'Il fouille',
    air: 'L’oxygène',
    etabli: 'L’établi',
    creuse: 'Il creuse',
    coffre: 'Le coffre',
    bois: 'Il va boire',
    repas: 'Il cuisine',
    forge: 'La forge',
    murs: 'Il se mure',
    tour: 'La tourelle',
    nuit: 'La nuit'
  },
  // au plus tant de bêtes de chaque sorte à la fois, les plus proches : au-delà, le téléphone peinerait
  PLACES = {
    rodeur: 3,
    coureur: 2,
    cracheur: 2,
    gonfleur: 1,
    fouisseur: 1,
    volant: 1,
    brute: 1,
    requin: 1,
    dragon: 1,
    geant: 1
  };
let s = graine * 911;
const S = G.creer({ map, labo, heros: 'feu', rnd: () => (s = (s * 16807) % 2147483647) / 2147483647 }),
  fixes = [],
  vus = new Map(),
  L = [],
  slots = Object.keys(PLACES).flatMap(k =>
    Array.from({ length: PLACES[k] }, (_, i) => ({ nom: k + i, k, e: null, a: 0 }))
  );
const fixe = (o, cle, y, a, ech, la) => {
  let f = vus.get(o);
  if (!f) {
    f = { n: fixes.length, la };
    vus.set(o, f);
    fixes.push(['f' + f.n, cle, +o.x.toFixed(2), +y.toFixed(2), +o.z.toFixed(2), +(a || 0).toFixed(2), ech]);
  }
  return f;
};
let n = 0,
  yaw = 0,
  tire = null;
const vraiTir = G.tire;
G.tire = (S, a) => {
  const v = S.betes
    .filter(e => e.ter < 0.4)
    .sort((a, b) => Math.hypot(a.x - S.j.x, a.z - S.j.z) - Math.hypot(b.x - S.j.x, b.z - S.j.z))[0];
  if (v) tire = v;
  return vraiTir(S, a);
};
const tourne = (de, vers, f) => de + Math.atan2(Math.sin(vers - de), Math.cos(vers - de)) * f;
class Fini extends Error {}
try {
  robot(
    G,
    V,
    MARCHE,
    S,
    (S, dt, c) => {
      G.pas(S, dt, c);
      // 12 poses par seconde : deux pas sur cinq
      if (++n % 5 !== 0 && n % 5 !== 2) return;
      const j = S.j,
        bouge = c.x || c.z;
      yaw = tourne(yaw, tire || c.creuse || !bouge ? j.yaw : Math.atan2(-c.x, -c.z), 0.45);
      const im = {
        x: j.x,
        y: G.dedans(j.x) ? 0 : j.y,
        z: j.z,
        a: yaw,
        c: c.creuse ? 1 : 0,
        t: 0,
        ta: 0,
        f: [],
        b: [],
        but: S.phase === 'nuit' ? 'nuit' : S.buts[S.but].id
      };
      if (tire && n % 2) {
        im.t = Math.min(30, Math.hypot(tire.x - j.x, tire.z - j.z));
        im.ta = Math.atan2(-(tire.x - j.x), -(tire.z - j.z));
      }
      tire = null;
      for (const f of S.filons) im.f[fixe(f, 'mars.filon.' + f.c, map.haut(f.x, f.z), f.a).n] = f.n > 0 ? 1 : 0;
      for (const f of S.caisses)
        if (!G.dedans(f.x))
          im.f[fixe(f, f.sorte ? 'objet.butin' : 'mars.caisse.' + f.c, map.haut(f.x, f.z), f.a).n] = f.vide ? 0 : 1;
      for (const b of S.bats)
        im.f[fixe(b, BATM[b.type] || 'mars.' + b.type, map.haut(b.x, b.z), b.a, BATM[b.type] ? 0.85 : 1).n] =
          b.vie > 0 ? 1 : 0;
      const pres = S.betes.filter(
        e => e.ter < 0.9 && e.vie > 0 && !G.dedans(e.x) && Math.hypot(e.x - j.x, e.z - j.z) < 45
      );
      for (const q of slots) if (q.e && !pres.includes(q.e)) q.e = null;
      for (const e of pres.sort((a, b) => Math.hypot(a.x - j.x, a.z - j.z) - Math.hypot(b.x - j.x, b.z - j.z))) {
        if (slots.some(q => q.e === e)) continue;
        const q = slots.find(q => !q.e && q.k === BETM[e.k]);
        if (q) ((q.e = e), (q.neuf = true));
      }
      for (const q of slots) {
        if (q.e) {
          q.a = q.neuf ? q.e.cap : tourne(q.a, q.e.cap, 0.4);
          q.neuf = false;
        }
        im.b.push(q.e ? [q.e.x, q.e.y - (q.e.ter || 0) * 2, q.e.z, q.a, 1] : null);
      }
      L.push(im);
      if (L.length >= DUREE * 12) throw new Fini();
    },
    1
  );
} catch (e) {
  if (!(e instanceof Fini)) throw e;
}
// les sortes de bêtes jamais vues ne partent pas
const utiles = slots.map((q, i) => i).filter(i => L.some(im => im.b[i])),
  A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
let t = '';
const ecrire = v => {
    for (v = v < 0 ? -v * 2 - 1 : v * 2; ; v = Math.floor(v / 32)) {
      if (v < 32) return (t += A[v]);
      t += A[(v % 32) + 32];
    }
  },
  suite = (ech, val) => {
    let av = 0,
      z = 0;
    for (const im of L) {
      const v = Math.round(ech * val(im));
      if (v === av) z++;
      else {
        if (z) (ecrire(0), ecrire(z));
        z = 0;
        ecrire(v - av);
        av = v;
      }
    }
    if (z) (ecrire(0), ecrire(z));
  };
for (const [k, e] of [
  ['x', 20],
  ['y', 20],
  ['z', 20],
  ['a', 50],
  ['c', 1],
  ['t', 20],
  ['ta', 50]
])
  suite(e, im => im[k]);
fixes.forEach((_, i) => suite(1, im => im.f[i] || 0));
for (const i of utiles) {
  let der = [0, -9, 0, 0, 0];
  const B = L.map(im => (im.b[i] ? (der = im.b[i]) : [...der.slice(0, 4), 0]));
  [20, 20, 20, 50, 1].forEach((e, c) => {
    let k = 0;
    suite(e, () => B[k++][c]);
  });
}
// des scènes de 30 s qui s'enchaînent, nommées d'après ce qu'il y fait
const scenes = [];
for (let d = 0; d < L.length - 24; d += 360) {
  const a = Math.min(L.length, d + 360),
    C = {};
  for (let i = d; i < a; i++) C[L[i].but] = (C[L[i].but] || 0) + 1;
  const b = Object.keys(C).sort((x, y) => C[y] - C[x])[0];
  scenes.push([(scenes.length + 1 + ' ' + (DIT[b] || 'Il joue')).slice(0, 16), d, a]);
}
const ENR = {
  n: L.length,
  echelle: 1.25,
  scenes,
  fixes,
  betes: utiles.map(i => [slots[i].nom, 'mars.' + slots[i].k]),
  t
};
fs.mkdirSync(DOS, { recursive: true });
for (const f of ['map-mars', 'mars-betes', 'mars-base', 'mars-objets'])
  fs.copyFileSync(path.join(R, 'dessin/modeles/lobby', f + '.js'), path.join(DOS, f + '.js'));
for (const f of ['shared', 'defenses']) {
  const p = path.join(R, 'jeux/ile/gfx/models', f + '.js');
  if (f === 'defenses') fs.copyFileSync(p, path.join(DOS, f + '.js'));
}
fs.writeFileSync(
  path.join(DOS, 'partie-mars.js'),
  '// FABRIQUÉ par jeux/mars/direct/enregistre.js : la partie du robot, graine ' +
    graine +
    '.\n{\nconst ENR = ' +
    JSON.stringify(ENR) +
    ';\n' +
    fs.readFileSync(path.join(__dirname, 'corps.js'), 'utf8') +
    '}\n'
);
console.log(
  L.length / 12,
  's ·',
  scenes.map(s => s[0]).join(', '),
  '·',
  ENR.betes.length,
  'bêtes ·',
  fixes.length,
  'objets ·',
  (t.length / 1024) | 0,
  'Ko · tués',
  S.st.tues,
  '· phase',
  S.phase
);
