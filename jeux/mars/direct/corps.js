// La partie du robot, rejouée en 3D par le téléphone (même méthode que L'Horloge des Six) : ce fichier est recopié après l'enregistrement ENR par enregistre.js.
// Le robot reste au milieu et c'est Mars qui défile sous lui : la caméra le suit, et la personne tourne autour librement.
MODELS['partie.mars'] = () => {
  const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',
    I = {},
    N = ENR.n,
    parts = [];
  for (let i = 0; i < 64; i++) I[A[i]] = i;
  let o = 0;
  const lire = () => {
      for (let v = 0, d = 0; ; d += 5) {
        const c = I[ENR.t[o++]];
        v += (c & 31) * 2 ** d;
        if (c < 32) return v % 2 ? -(v + 1) / 2 : v / 2;
      }
    },
    // une suite de nombres, écrite en écarts (0 puis n : n fois la même valeur)
    suite = ech => {
      const T = new Float32Array(N);
      for (let i = 0, v = 0, z = 0; i < N; i++) {
        if (z) z--;
        else {
          const e = lire();
          if (e) v += e;
          else z = lire() - 1;
        }
        T[i] = v / ech;
      }
      return T;
    },
    rien = () => K.make(1),
    // un modèle entier sous une part vide : c'est elle qui se déplace, ses pièces gardent leurs mouvements
    pose = (nom, cle, parent, s = 1, ctx = {}) => {
      const r = MODELS[cle](Object.assign({ jeu: true, el: 'feu', P: K.EL.feu }, ctx));
      parts.push({ name: nom, b: rien(), parent, pivot: [0, 0, 0] });
      for (const p of r.parts)
        parts.push({
          name: nom + '.' + p.name,
          b: K.make(9).use(p.b, { s }),
          parent: nom + (p.parent ? '.' + p.parent : ''),
          pivot: (p.pivot || [0, 0, 0]).map(v => v * s),
          anim: p.anim
        });
    };
  const map = MODELS['map.mars']({ jeu: true });
  parts.push({ name: 'monde', b: map.parts[0].b, pivot: [0, 0, 0] });
  pose('heros', 'hero.braise', undefined, ENR.echelle);
  pose('pioche', 'objet.pioche', 'heros', 1.5);
  // au-dessus de lui : une pointe qui le montre de loin
  const pointe = K.make(3);
  pointe.add(K.cone ? K.cone(0.28, 0.55, 4) : K.cyl(0.28, 0.02, 0.55, 4), {
    p: [0, 0, 0],
    r: [Math.PI, 0, 0],
    c: 0xffd23f,
    ch: 'g',
    jit: 0
  });
  parts.push({ name: 'pointe', b: pointe, pivot: [0, 0, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 2 }] });
  const tir = K.make(4);
  tir.add(K.box(0.07, 0.07, 1), { p: [0, 0, -0.5], c: 0xfff0a0, ch: 'g', jit: 0 });
  parts.push({ name: 'tir', b: tir, pivot: [0, 0, 0] });
  for (const [nom, cle, x, y, z, a, s] of ENR.fixes) {
    parts.push({ name: nom + '.', b: rien(), parent: 'monde', pivot: [x, y, z] });
    const b = K.make(11);
    b.group({ p: [x, y, z], r: [0, a, 0], s: s || 1 }, b =>
      MODELS[cle]({ jeu: true, el: 'feu', els: ['feu'], P: K.EL.feu, seul: true }).parts.forEach(p => b.use(p.b, {}))
    );
    parts.push({ name: nom, b, parent: nom + '.', pivot: [x, y, z] });
  }
  for (const [nom, cle] of ENR.betes) pose(nom, cle, 'monde');
  const H = { x: suite(20), y: suite(20), z: suite(20), a: suite(50), c: suite(1), t: suite(20), ta: suite(50) },
    F = ENR.fixes.map(() => suite(1)),
    B = ENR.betes.map(() => ({ x: suite(20), y: suite(20), z: suite(20), a: suite(50), v: suite(1) }));
  const D = 30,
    lisse = x => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x)),
    scenes = ENR.scenes.map(([nom, de, a]) => ({
      nom,
      duree: (a - de) / 12,
      cadre: { tx: 0, ty: 1.4, tz: 0, d: 17, el: 40 },
      pose: t => {
        const i = Math.min(N - 1, de + Math.round(t * 12)),
          av = Math.max(0, i - 1),
          q = { monde: { p: [-H.x[i], -H.y[i], -H.z[i]] } },
          marche = Math.hypot(H.x[i] - H.x[av], H.z[i] - H.z[av]) > 0.12;
        q.heros = {
          r: [marche ? -0.1 : 0, H.a[i], marche ? Math.sin(i * 1.9) * 0.06 : 0],
          p: [0, marche ? Math.abs(Math.sin(i * 0.95)) * 0.16 : 0, 0]
        };
        q.pioche = {
          p: [0.75, 1.15, -0.55],
          r: [H.c[i] ? -0.5 + Math.sin(i * 1.5) * 0.9 : 0, 0, 0],
          s: H.c[i] ? [1, 1, 1] : [0, 0, 0]
        };
        q.pointe = { p: [0, 3.5 + Math.sin(i / 5) * 0.1, 0] };
        q.tir = { p: [0, 1.5, 0], r: [0, H.ta[i], 0], s: H.t[i] ? [1, 1, H.t[i]] : [0, 0, 0] };
        ENR.fixes.forEach((f, k) => {
          // un bâtiment sort de terre en une demi-seconde ; un filon vidé, une caisse ouverte disparaissent
          let s = 0;
          for (let j = 0; j < 6; j++) s += F[k][Math.max(0, i - j)];
          s = lisse(s / 6);
          q[f[0]] = { s: [s, s, s] };
        });
        ENR.betes.forEach((f, k) => {
          const b = B[k];
          q[f[0]] = { p: [b.x[i], b.y[i], b.z[i]], r: [0, b.a[i], 0], s: b.v[i] ? [1, 1, 1] : [0, 0, 0] };
        });
        return q;
      }
    }));
  return { parts, scenes };
};
