// [lobby/quetes-suite-monde.js] (lot A « la suite des quêtes », V22.23) Ce qui se voit sur l'île : l'épave fumante de Zéphyr (chapitre 3) et le vol du bateau réparé jusqu'au quai,
// Zéphyr et Braise pendant leur chapitre, Cœur-de-Braise accrochée à la Forge, les objets à chercher des quêtes des compagnons, le petit orage de Volt, les six souvenirs.
// Les modèles, fabriqués avec le kit, s'ajoutent à MODELS['qt.objet'] du lot 2 (ctx.m) : 'epave' 'planche' 'manche' 'goutte' 'ruche' 'page' 'eclair' 'orage' 'epee'
// 'cristal' 'fleur' 'carte' 'lanterne' 'perle' 'etoile'. Origine au sol, devant vers +Z.
{
  const PI = Math.PI,
    TAU = PI * 2,
    QSM = {};
  const brille = (f, c, s) => f.add(K.oct(s), { p: [0, 0, 0], c, ch: 'g', jit: 0 });
  QSM.epave = () => {
    // l'épave : le bateau volant du lot 5 en lambeaux, couché de travers dans un sillon de terre, des débris autour
    // (le bateau couché lui-même est posé par qsImage : le modèle du lot 5 en épave)
    const parts = [],
      b = K.make(7601);
    b.add(K.cyl(4.6, 5.4, 0.5, 9), { p: [0, 0.05, 0], s: [1, 1, 1.6], c: 0x5a4030, c2: 0x7a5a3a, jit: 0.12 });
    for (let i = 0; i < 7; i++)
      b.add(K.box(0.3, 0.12, 1.4 + (i % 3) * 0.5), {
        p: [Math.sin(i * 2.3) * 4.2, 0.12, Math.cos(i * 2.3) * 5.5],
        r: [0, i * 1.1, 0.2],
        c: 0x7a5330,
        jit: 0.05
      });
    parts.push({ name: 'body', b });
    return { parts, bake: { ground: 0.12, groundH: 0.6 } };
  };
  QSM.planche = () => {
    const b = K.make(7602);
    b.add(K.box(0.32, 0.08, 1.6), { p: [0, 0.06, 0], r: [0, 0.4, 0.1], c: 0x8f6236, c2: 0x6e4f33, jit: 0.03 });
    b.add(K.box(0.3, 0.08, 1.1), { p: [0.25, 0.14, 0.2], r: [0, -0.3, -0.1], c: 0xa87a48, jit: 0.03 });
    return { parts: [{ name: 'body', b }] };
  };
  // (V26.4) un morceau de Cœur-de-Braise, sur une île sans Port : la garde, la lame, le cœur
  QSM.eclat = ctx => {
    const f = K.make(7631),
      g = (ctx && ctx.g) % 3 || 0;
    if (g === 0) {
      f.add(K.box(0.7, 0.14, 0.16), { p: [0, 0.6, 0], c: 0xd9a55a, jit: 0 });
      f.add(K.cyl(0.05, 0.05, 0.4, 6), { p: [0, 0.36, 0], c: 0x5a4030 });
    } else if (g === 1) {
      f.add(K.box(0.16, 0.9, 0.05), { p: [0, 0.7, 0], c: 0xc9d2dc, c2: 0xffffff, jit: 0 });
      f.add(K.cone(0.09, 0.24, 4), { p: [0, 1.27, 0], c: 0xc9d2dc, jit: 0 });
    }
    f.add(K.oct(g === 2 ? 0.3 : 0.09), { p: [0, 0.6, g === 2 ? 0 : 0.1], c: 0xff5a1a, c2: 0xffd27a, ch: 'g', jit: 0 });
    return {
      parts: [
        {
          name: 'eclat',
          b: f,
          pivot: [0, 0.6, 0],
          anim: [
            { k: 'rot', axis: 'y', spin: true, sp: 1.2 },
            { k: 'pos', axis: 'y', amp: 0.12, sp: 2 }
          ]
        }
      ]
    };
  };
  QSM.manche = () => {
    const b = K.make(7603);
    b.add(K.cyl(0.05, 0.06, 0.7, 6), { p: [0, 0.06, 0], r: [0, 0.5, PI / 2], c: 0x8f6236, jit: 0.03 });
    b.add(K.cyl(0.06, 0.06, 0.12, 6), { p: [0.3, 0.06, -0.15], r: [0, 0.5, PI / 2], c: 0xd9a55a, jit: 0 });
    return { parts: [{ name: 'body', b }] };
  };
  QSM.goutte = () => {
    const b = K.make(7604),
      f = K.make(7605);
    b.add(K.cyl(0.18, 0.14, 0.3, 7), { p: [0, 0.15, 0], c: 0xb8c8d6, jit: 0 }); // la fiole
    f.add(K.sph(0.15, 7, 5), { p: [0, 0.2, 0], s: [1, 1.3, 1], c: 0x7ff3e0, ch: 'g', jit: 0 });
    return {
      parts: [
        { name: 'body', b },
        { name: 'eau', b: f, pivot: [0, 0.2, 0], anim: [{ k: 'scl', axis: 'y', amp: 0.1, sp: 3 }] }
      ]
    };
  };
  QSM.ruche = () => {
    const b = K.make(7606);
    for (let i = 0; i < 4; i++)
      b.add(K.cyl(0.42 - i * 0.08, 0.46 - i * 0.08, 0.26, 9), {
        p: [0, 0.13 + i * 0.24, 0],
        c: 0xd9a55a,
        c2: 0xb07a3a,
        jit: 0.04
      });
    b.add(K.sph(0.1, 5, 4), { p: [0, 0.3, 0.42], c: 0x2a2026, jit: 0 });
    const f = K.make(7607);
    for (let i = 0; i < 4; i++)
      f.add(K.oct(0.05), {
        p: [Math.sin(i * 1.6) * 0.6, 1.0 + (i % 2) * 0.3, Math.cos(i * 1.6) * 0.6],
        c: 0xffd45a,
        jit: 0
      });
    return {
      parts: [
        { name: 'body', b },
        { name: 'abeilles', b: f, pivot: [0, 1, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 3 }] }
      ]
    };
  };
  QSM.page = () => {
    const f = K.make(7608);
    f.add(K.box(0.42, 0.02, 0.56), { p: [0, 0.5, 0], r: [0.3, 0, 0.2], c: 0xf3e6c8, jit: 0 });
    f.add(K.box(0.3, 0.025, 0.04), { p: [0, 0.51, -0.1], r: [0.3, 0, 0.2], c: 0x4a6ac8, jit: 0 });
    return {
      parts: [
        {
          name: 'page',
          b: f,
          pivot: [0, 0.5, 0],
          anim: [
            { k: 'rot', axis: 'y', spin: true, sp: 1.1 },
            { k: 'pos', axis: 'y', amp: 0.15, sp: 2 }
          ]
        }
      ]
    };
  };
  QSM.eclair = () => {
    const f = K.make(7609);
    f.add(K.cyl(0.16, 0.16, 0.36, 8, { open: true }), { p: [0, 0.6, 0], c: 0xb8c8d6, jit: 0 });
    f.add(
      K.prism(
        [
          [-0.05, 0],
          [0.12, 0.2],
          [0.02, 0.2],
          [0.1, 0.42],
          [-0.1, 0.16],
          [0, 0.16]
        ],
        0.06
      ),
      { p: [0, 0.42, 0], c: 0xfff15a, ch: 'g', jit: 0 }
    );
    return { parts: [{ name: 'bocal', b: f, pivot: [0, 0.6, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.12, sp: 4 }] }] };
  };
  QSM.orage = () => {
    // le petit orage de Volt : un nuage gris qui flotte à 11 m, des traits de pluie dessous
    const f = K.make(7610);
    for (let i = 0; i < 7; i++)
      f.add(K.sph(1.6 + (i % 3) * 0.5, 7, 5), {
        p: [Math.sin(i * 0.9) * 2.6, 11 + (i % 2) * 0.6, Math.cos(i * 0.9) * 1.8],
        c: 0x6b7280,
        c2: 0x9aa3b0,
        flat: false,
        jit: 0.05
      });
    const r = K.make(7611);
    for (let i = 0; i < 18; i++)
      r.add(K.box(0.03, 1.4, 0.03), {
        p: [Math.sin(i * 2.1) * 3.2, 5 + (i % 4), Math.cos(i * 1.7) * 2.4],
        c: 0xa8c4e0,
        jit: 0
      });
    return {
      parts: [
        { name: 'nuage', b: f, pivot: [0, 11, 0], anim: [{ k: 'rot', axis: 'y', amp: 0.2, sp: 0.4 }] },
        { name: 'pluie', b: r, pivot: [0, 6, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.6, sp: 9 }] }
      ]
    };
  };
  QSM.epee = () => {
    // Cœur-de-Braise, accrochée au-dessus de l'enclume : un râtelier de bois noirci, l'épée en travers, son cœur qui rougeoie
    const b = K.make(7612),
      f = K.make(7613);
    b.sym(sd => b.add(K.cyl(0.12, 0.14, 3.6, 6), { p: [sd * 1.2, 1.8, 0], c: 0x3a2a22, c2: 0x5a4030 }));
    b.add(K.box(2.8, 0.18, 0.3), { p: [0, 3.2, 0], c: 0x3a2a22, jit: 0.02 });
    b.add(K.box(2.0, 0.14, 0.1), { p: [0, 2.6, 0.12], c: 0xc9d2dc, c2: 0xffffff, jit: 0 }); // la lame
    b.add(K.cone(0.07, 0.3, 4), { p: [1.15, 2.6, 0.12], r: [0, 0, -PI / 2], c: 0xc9d2dc, jit: 0 });
    b.add(K.box(0.12, 0.6, 0.16), { p: [-1.0, 2.6, 0.12], c: 0xd9a55a, jit: 0 }); // la garde
    b.add(K.cyl(0.05, 0.05, 0.5, 6), { p: [-1.3, 2.6, 0.12], r: [0, 0, PI / 2], c: 0x5a4030 });
    f.add(K.oct(0.16), { p: [-1.0, 2.6, 0.24], c: 0xff5a1a, c2: 0xffd27a, ch: 'g', jit: 0 });
    return {
      parts: [
        { name: 'body', b },
        {
          name: 'coeur',
          b: f,
          pivot: [-1, 2.6, 0.24],
          anim: [
            { k: 'scl', axis: 'x', amp: 0.25, sp: 3 },
            { k: 'scl', axis: 'y', amp: 0.25, sp: 3 }
          ]
        }
      ]
    };
  };
  // les six souvenirs : un socle de pierre, l'objet au-dessus
  const socle = (b, h) => {
    b.add(K.cyl(0.9, 1.05, h, 8), { p: [0, h / 2, 0], c: 0xd8dde6, c2: 0xb9c4d6, jit: 0.03 });
    b.add(K.cyl(1.05, 1.05, 0.1, 8), { p: [0, h, 0], c: 0xd9a55a, jit: 0 });
  };
  QSM.cristal = () => {
    const b = K.make(7620),
      f = K.make(7621);
    socle(b, 0.5);
    for (let i = 0; i < 6; i++)
      f.add(K.oct(0.5 + (i % 3) * 0.25), {
        p: [Math.sin(i * 1.1) * 0.5, 1.6 + (i % 2) * 0.4, Math.cos(i * 1.1) * 0.5],
        s: [0.6, 2.4, 0.6],
        r: [Math.sin(i) * 0.3, i, Math.cos(i) * 0.3],
        c: 0x7fc8ff,
        c2: 0xd8f0ff,
        ch: 'g',
        jit: 0
      });
    return {
      parts: [
        { name: 'body', b },
        { name: 'cristal', b: f, pivot: [0, 1.6, 0], anim: [{ k: 'scl', axis: 'y', amp: 0.04, sp: 1.5 }] }
      ]
    };
  };
  QSM.fleur = () => {
    const b = K.make(7622),
      f = K.make(7623);
    b.add(K.cyl(0.12, 0.18, 3.2, 6), { p: [0, 1.6, 0], c: 0x4f8a3a, c2: 0x6fb04a });
    for (let i = 0; i < 3; i++)
      b.add(K.box(1.0, 0.05, 0.4), {
        p: [Math.sin(i * 2.1) * 0.5, 0.8 + i * 0.6, Math.cos(i * 2.1) * 0.5],
        r: [0, i * 2.1, 0.3],
        c: 0x6fb04a,
        jit: 0.03
      });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      f.add(K.sph(0.55, 7, 4), {
        p: [Math.sin(a) * 0.75, 3.4, Math.cos(a) * 0.75],
        s: [1, 0.35, 0.6],
        r: [0, a, 0.5],
        c: 0xf2a6d8,
        c2: 0xffe0f4,
        flat: false,
        jit: 0
      });
    }
    f.add(K.sph(0.35, 7, 5), { p: [0, 3.45, 0], c: 0xffd45a, ch: 'g', jit: 0 });
    return {
      parts: [
        { name: 'body', b },
        { name: 'fleur', b: f, pivot: [0, 3.4, 0], anim: [{ k: 'rot', axis: 'y', amp: 0.2, sp: 0.6 }] }
      ]
    };
  };
  QSM.carte = () => {
    // la grande carte des vents, sur un chevalet : le ciel bleu, des îlots, des volutes de vent, une croix dorée
    const b = K.make(7624);
    b.sym(sd => b.add(K.cyl(0.08, 0.1, 3.2, 5), { p: [sd * 1.3, 1.5, -0.2], r: [-0.12, 0, 0], c: 0x6e4f33 }));
    b.add(K.box(3.0, 2.0, 0.08), { p: [0, 2.0, 0], r: [-0.12, 0, 0], c: 0xf3e6c8, jit: 0 });
    b.add(K.box(2.7, 1.7, 0.06), { p: [0, 2.0, 0.05], r: [-0.12, 0, 0], c: 0x9fd4f2, jit: 0 });
    for (let i = 0; i < 5; i++)
      b.add(K.cyl(0.14 + (i % 2) * 0.06, 0.14, 0.05, 6), {
        p: [-1 + i * 0.5, 1.6 + (i % 3) * 0.3, 0.1],
        r: [PI / 2 - 0.12, 0, 0],
        c: 0x7aa04a,
        jit: 0
      });
    for (let i = 0; i < 3; i++)
      b.add(K.torus(0.22, 0.03, 4, 10, PI * 1.4), {
        p: [-0.6 + i * 0.6, 2.5, 0.1],
        r: [-0.12, 0, i],
        c: 0xffffff,
        jit: 0
      });
    b.add(K.box(0.24, 0.05, 0.05), { p: [0.9, 1.7, 0.12], r: [-0.12, 0, PI / 4], c: 0xe6b030, jit: 0 });
    b.add(K.box(0.24, 0.05, 0.05), { p: [0.9, 1.7, 0.12], r: [-0.12, 0, -PI / 4], c: 0xe6b030, jit: 0 });
    return { parts: [{ name: 'body', b }] };
  };
  QSM.lanterne = () => {
    const b = K.make(7625),
      f = K.make(7626);
    b.add(K.cyl(0.1, 0.14, 3.0, 6), { p: [0, 1.5, 0], c: 0x3a2a22 });
    b.add(K.box(0.9, 0.08, 0.08), { p: [0.4, 3.0, 0], c: 0x3a2a22, jit: 0 });
    b.add(K.cyl(0.28, 0.3, 0.6, 6, { open: true }), { p: [0.8, 2.5, 0], c: 0xd9a55a, jit: 0 });
    b.add(K.cone(0.34, 0.3, 6), { p: [0.8, 2.95, 0], c: 0x3a2a22, jit: 0 });
    f.add(K.ico(0.2, 0), { p: [0.8, 2.5, 0], c: 0xff5a1a, c2: 0xffd27a, ch: 'g', jit: 0 });
    return {
      parts: [
        { name: 'body', b },
        { name: 'feu', b: f, pivot: [0.8, 2.5, 0], anim: [{ k: 'scl', axis: 'y', amp: 0.2, sp: 5 }] }
      ]
    };
  };
  QSM.perle = () => {
    const b = K.make(7627),
      f = K.make(7628);
    b.add(K.cyl(1.0, 1.1, 0.25, 10), { p: [0, 0.12, 0], c: 0x8ec8d8, c2: 0x5fa8c0, jit: 0 }); // une vasque d'eau
    b.add(K.torus(0.45, 0.08, 5, 12, TAU), { p: [0, 0.3, 0], r: [PI / 2, 0, 0], c: 0xd8dde6, jit: 0 });
    f.add(K.sph(0.32, 9, 7), { p: [0, 0.5, 0], c: 0xf4f1ff, c2: 0xd8e8ff, ch: 'g', flat: false, jit: 0 });
    return {
      parts: [
        { name: 'body', b },
        { name: 'perle', b: f, pivot: [0, 0.5, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1 }] }
      ]
    };
  };
  QSM.etoile = () => {
    const b = K.make(7629),
      f = K.make(7630);
    socle(b, 0.9);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      f.add(K.cone(0.18, 0.7, 4), {
        p: [Math.sin(a) * 0.35, 1.9 + Math.cos(a) * 0.35, 0],
        r: [0, 0, -a],
        c: 0xfff1b8,
        ch: 'g',
        jit: 0
      });
    }
    f.add(K.sph(0.28, 7, 5), { p: [0, 1.9, 0], c: 0xfff8d8, ch: 'g', jit: 0 });
    return {
      parts: [
        { name: 'body', b },
        { name: 'etoile', b: f, pivot: [0, 1.9, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.7 }] }
      ]
    };
  };
  void brille;
  // branché sur le modèle des objets du lot 2 : ses sortes à lui passent comme avant
  const OBJ = MODELS['qt.objet'];
  MODELS['qt.objet'] = ctx => {
    const f = QSM[ctx && ctx.m];
    return f ? f(ctx) : OBJ(ctx);
  };
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// ce qu'il faut à l'écran (lobby/quetes-monde.js : qmVoulus appelle ceci)
// ---------------------------------------------------------------------------------------------------------------------------------------------
const QSO = {
  r: { epave: 6, epee: 1.4, cristal: 1.1, fleur: 0.9, carte: 1.4, lanterne: 0.5, perle: 1.1, etoile: 1.1 }
};
function qsVoulus(L, C) {
  if (!qsOn()) return;
  const s = qsS();
  if (C && C.ch === 3) {
    const p = qtChapLieu('epave');
    L.push({ id: 'qs-epave', m: 'epave', x: p.x, z: p.z, r: QSO.r.epave, ry: Math.atan2(-p.x, -p.z) + 1.2 });
  }
  if (s.ch.fini[4] && typeof l3Site === 'function') {
    const S = l3Site('forge');
    if (S) {
      const p = lmMonde(S, -4.6, 6.2);
      L.push({ id: 'qs-epee', m: 'epee', x: p[0], z: p[1], r: QSO.r.epee, ry: S.ry || 0 });
    }
  }
  // (V26.4) sans Forge : le vieux foyer de Braise (il s'allume quand on a tout versé), l'épée à côté ; sans Colisée : la lanterne du belvédère
  if (qtSans() && ((C && C.ch === 4) || s.ch.fini[4])) {
    const p = qtChapLieu('forge'),
      ry = Math.atan2(-p.x, -p.z);
    L.push({ id: 'qs-foyer', m: 'brasero', e: s.ch.fini[4] ? 2 : C.e >= 3 ? 1 : 0, x: p.x, z: p.z, r: 1.6 });
    if (s.ch.fini[4])
      L.push({ id: 'qs-epee', m: 'epee', x: p.x + Math.cos(ry) * 4, z: p.z - Math.sin(ry) * 4, r: QSO.r.epee, ry });
  }
  if (qtSans() && ((C && C.ch === 5) || s.ch.fini[5])) {
    const p = qtChapLieu('belvedere');
    L.push({ id: 'qs-lanterne', m: 'lanterne', x: p.x, z: p.z, r: QSO.r.lanterne, ry: Math.atan2(-p.x, -p.z) });
  }
  // les souvenirs des compagnons : devant leur bâtiment, sur le côté droit de la porte
  for (const e of L4_COMPS) {
    const c = s.cp[e],
      D = qsDefC(e, 3);
    if (!c || c.f < 4 || !D) continue;
    const p = qsSouvenirLieu(e);
    if (p) L.push({ id: 'qs-sv-' + e, m: D.souvenir, x: p.x, z: p.z, r: QSO.r[D.souvenir], ry: p.ry });
  }
  // le petit orage de Volt, au-dessus de l'Observatoire, tant qu'on attrape ses éclairs
  for (const H of qsPorteurs()) {
    const E = qtEtape(H);
    if (E && E.t === 'trouver' && E.orage) {
      const p = qsLieu(H.c, 'bat');
      if (p) L.push({ id: 'qs-orage', m: 'orage', x: p.x, z: p.z });
    }
  }
}
function qsSouvenirLieu(e) {
  const b = L4_COMP[e].bat;
  if (b === 'mine') {
    const B = qtBat('mine');
    if (!B) return null;
    const P = yaPorte(B),
      ux = P[0] - B.x,
      uz = P[1] - B.z,
      n = Math.hypot(ux, uz) || 1;
    return {
      x: P[0] + (uz / n) * 4.5 + (ux / n) * 1.5,
      z: P[1] - (ux / n) * 4.5 + (uz / n) * 1.5,
      ry: Math.atan2(ux, uz)
    };
  }
  const S = typeof l3Site === 'function' ? l3Site(b) : null;
  if (!S) return null;
  const p = b === 'port' ? lmMonde(S, 5.2, 4.2) : lmMonde(S, 4.4, Math.min(S.rc * 0.5 + 3, 11));
  return { x: p[0], z: p[1], ry: S.ry || 0 };
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// les personnages des chapitres : Zéphyr près de son épave (chapitre 3), Braise devant la Forge (chapitre 4) ; le bateau réparé qui vole jusqu'au quai
// ---------------------------------------------------------------------------------------------------------------------------------------------
function qsActeurHeros(id, e, L, dt, t) {
  const A = qmActeur(id, id, () => mdlOf('hero.avatar', avCtx(e, e), avKey(e, e), { cast: false }), L.x, L.z);
  A.nom = l4CompNom(e);
  if (qmVa(A, L.x, L.z, 2.2, dt, 0.5))
    qmVers(
      A,
      Math.hypot(LB.x - A.x, LB.z - A.z) < 14 ? LB.x : L.vx,
      Math.hypot(LB.x - A.x, LB.z - A.z) < 14 ? LB.z : L.vz,
      dt
    );
  A.y += (walkAt(A.x, A.z, A.y) - A.y) * Math.min(1, dt * 12);
  A.g.position.set(A.x, A.y, A.z);
  A.g.rotation.set(0, A.ry + PI_QS, 0);
  A.g.visible = Math.hypot(LB.x - A.x, LB.z - A.z) < 150;
  if (A.g.visible) K.pose(A.g, t, 0, A.w);
  return A;
}
const PI_QS = Math.PI;
function qsImage(dt, t, now) {
  qsTick(now);
  if (!qsOn()) {
    qmOte('qszephyr');
    qmOte('qsbraise');
    return;
  }
  const C = qtChapPorteur(),
    E = C && qtEtape(C);
  if (C && C.ch === 3) {
    const p = qtChapLieu('epave'),
      d = Math.hypot(p.x, p.z) || 1,
      L = { x: p.x - (p.x / d) * 8 + (p.z / d) * 3, z: p.z - (p.z / d) * 8 - (p.x / d) * 3, vx: p.x, vz: p.z },
      A = qsActeurHeros('qszephyr', 'vent', L, dt, t);
    vieMarque(A, E && E.t === 'acteur' ? 'qnew' : E && (E.t === 'contribuer' || E.t === 'agir') ? 'qcours' : '', t);
    if (A.em) A.em.position.y = 2.6;
    // le bateau couché de travers dans son sillon
    if (!QS.ep) {
      QS.ep = mdlOf('l5.bateau', { epave: 1 }, 'l5b-epave', { cast: true });
      QS.ep.rotation.order = 'YXZ';
      qmRoot().add(QS.ep);
    }
    QS.ep.position.set(p.x, hAt(p.x, p.z) - 0.5, p.z);
    QS.ep.rotation.set(0.1, Math.atan2(-p.x, -p.z) + 1.2, 0.42);
    // la fumée de l'épave
    if (now > (QS.fume || 0) && qtDist(p.x, p.z) < 160) {
      QS.fume = now + 420;
      cbBurst(
        p.x + (Math.random() - 0.5) * 3,
        hAt(p.x, p.z) + 3 + Math.random() * 2,
        p.z + (Math.random() - 0.5) * 3,
        'vent',
        5,
        1.2
      );
    }
  } else {
    qmOte('qszephyr');
    if (QS.ep) {
      if (QS.ep.parent) QS.ep.parent.remove(QS.ep);
      QS.ep = null;
    }
  }
  if (C && C.ch === 4) {
    const p = qtChapLieu('forge'),
      S = typeof l3Site === 'function' ? l3Site('forge') : null,
      q = S ? lmMonde(S, 2.6, 7) : [p.x + 2, p.z],
      A = qsActeurHeros('qsbraise', 'feu', { x: q[0], z: q[1], vx: p.x, vz: p.z }, dt, t);
    vieMarque(A, E && E.t === 'acteur' ? 'qnew' : E && (E.t === 'contribuer' || E.t === 'agir') ? 'qcours' : '', t);
    if (A.em) A.em.position.y = 2.6;
  } else qmOte('qsbraise');
  qsVolBateau(t, now);
}
// le bateau réparé vole de l'épave jusqu'au quai (QS_T.ch3.vol secondes), puis le vrai bateau du Port prend sa place
function qsVolBateau(t, now) {
  const u = QS.cine3 ? (now - QS.cine3) / (QS_T.ch3.vol * 1000) : 2;
  const quai = typeof L5M === 'object' && L5M.q;
  if (u >= 1 || (!quai && !qtSans())) {
    if (QS.bat) {
      if (QS.bat.parent) QS.bat.parent.remove(QS.bat);
      QS.bat = null;
    }
    if (u >= 1) QS.cine3 = 0;
    return;
  }
  if (!QS.bat) {
    QS.bat = new THREE.Group();
    QS.bat.rotation.order = 'YXZ';
    QS.bat.add(mdlOf('l5.bateau', { voile: 'zephyr' }, 'l5bzephyr', { cast: true }));
    qmRoot().add(QS.bat);
  }
  const a = qtChapLieu('epave'),
    A = [a.x, hAt(a.x, a.z) + 1, a.z],
    D = quai && !qtSans() ? L5M.q.dock : [a.x * 1.6, A[1] + 34, a.z * 1.6], // (V26.4) sans quai : il prend le large
    M = [(A[0] + D[0]) / 2, Math.max(A[1], D[1]) + 26, (A[2] + D[2]) / 2],
    e = u * u * (3 - 2 * u),
    P = k => (1 - e) * (1 - e) * A[k] + 2 * (1 - e) * e * M[k] + e * e * D[k];
  QS.bat.position.set(P(0), P(1), P(2));
  QS.bat.rotation.set(-0.15 * Math.sin(e * PI_QS), Math.atan2(D[0] - A[0], D[2] - A[2]), Math.sin(t * 0.8) * 0.05);
  K.pose(QS.bat.children[0], t, 0, 1);
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// ce qu'on peut toucher : Zéphyr, Braise, l'épave, la Forge (pour verser, agir)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function qsVoir(see) {
  if (!qsOn()) return;
  const C = qtChapPorteur(),
    E = C && qtEtape(C);
  for (const id of ['qszephyr', 'qsbraise']) {
    const A = QM.act[id];
    if (A && A.g.visible) see({ k: 'qt', q: id, id: id + (E ? E.t : '') }, A.x, A.z, 3.6);
  }
  if (C && (C.ch === 3 || C.ch === 4) && E && (E.t === 'contribuer' || E.t === 'agir')) {
    const L = qtChapLieu(qtChapLieuK(C.ch));
    see({ k: 'qt', q: C.ch === 3 ? 'qsepave' : 'qsforge', id: 'qs' + C.ch + E.t }, L.x, L.z, C.ch === 3 ? 9 : 6);
  }
  if (C && C.ch === 5 && E && (E.t === 'contribuer' || E.t === 'agir')) {
    const L = qtChapLieu(qtChapLieuK(5));
    see({ k: 'qt', q: 'qsch5', id: 'qs5' + E.t }, L.x, L.z, 7);
  }
  if (typeof lcVoir === 'function') lcVoir(see); // (lot C) « Affronter » au belvédère
}
function qsEtiquette(o) {
  const C = qtChapPorteur(),
    E = C && qtEtape(C);
  if (o.q === 'qszephyr') return ['Parler', 'Zéphyr · chapitre 3'];
  if (o.q === 'qsbraise') return ['Parler', 'Braise · chapitre 4'];
  if (o.q === 'qslc') return lcEtiquette();
  if (o.q === 'qsch5')
    return qtSans()
      ? [E && E.t === 'agir' ? 'Allumer' : 'Verser', 'La lanterne du belvédère · chapitre 5']
      : E && E.t === 'agir'
        ? ['Ouvrir', 'Les portes du Colisée']
        : ['Verser', 'Le grand bateau · chapitre 5'];
  const verbe = E && E.t === 'agir' ? (C.ch === 3 ? 'Hisser' : 'Frapper') : 'Verser';
  return [verbe, o.q === 'qsepave' ? 'L’épave du bateau de Zéphyr' : qtSans() ? 'Le vieux foyer' : 'La grande forge'];
}
function qsAct(o) {
  const C = qtChapPorteur(),
    E = C && qtEtape(C);
  if ((o.q === 'qszephyr' || o.q === 'qsbraise') && E && E.t === 'acteur') {
    const A = QM.act[o.q];
    if (A) vieBulle(A, o.q === 'qszephyr' ? 'Kof… kof ! Salut !' : 'Regarde ce plan !', 2600);
    qtChapParler(E.qui);
    return;
  }
  if (o.q === 'qslc') return lcAct();
  if ((o.q === 'qsepave' || o.q === 'qsforge' || o.q === 'qsch5') && E) {
    if (E.t === 'contribuer') return qtChapVerser();
    if (E.t === 'agir') return qtChapAgir(E.quoi);
  }
  qtJournalOuvrir('histoire');
}
