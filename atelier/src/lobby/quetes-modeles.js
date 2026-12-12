// [lobby/quetes-modeles.js] (le livre, lot 2) Les modèles des quêtes, fabriqués avec le kit (gfx/kit.js) ; ici et pas dans gfx/models/ : l'Atelier ne bouge pas (comme la fête du lot 1).
// MODELS['qt.perso'] : ctx.look = l'allure d'un visiteur ('louche', 'barde', 'voyageur', 'chasseuse', 'alchimiste', 'percepteur', 'artificier', 'semeuse') ou 'gardien' (le vieux gardien
//   de pierre du chapitre 1). Mêmes pièces qu'un villageois (corps, legL, legR, armL, armR) : il marche avec K.pose. 1,7 m, regarde vers −Z, origine aux pieds.
// MODELS['qt.objet'] : ctx.m = 'oeuf' | 'tente' | 'banniere' | 'bureau' | 'champis' | 'arbre' (ctx.g : 0 pousse, 1 arbuste, 2 arbre en fleurs) | 'fleurs' | 'brasero' (ctx.e : 0 froid et fendu,
//   1 rebâti, 2 allumé) | 'braise' | 'ecaille' | 'outil' | 'nid' | 'fusee'. Origine au sol.
{
  const PI = Math.PI,
    HY = 1.45,
    HR = 0.21,
    NOIR = 0x15181d,
    tete = (b, sk) => {
      b.add(K.sph(HR, 7, 4), { p: [0, HY, 0], s: [1, 0.96, 1], c: sk, flat: false, jit: 0 });
      b.sym(sd => b.add(K.oct(0.034), { p: [sd * 0.078, HY + 0.025, -0.186], s: [1, 1.3, 0.5], c: NOIR, jit: 0 }));
      b.add(K.cone(0.028, 0.065, 4), { p: [0, HY - 0.025, -0.21], r: [-PI / 2, 0, 0], c: K.shade(sk, 0.86), jit: 0 });
      b.add(K.box(0.085, 0.016, 0.02), { p: [0, HY - 0.085, -0.178], c: K.shade(sk, 0.5), jit: 0 });
    },
    jambe = (l, sd, o) => {
      const x = sd * 0.115;
      l.add(K.box(0.15, 0.11, 0.28, 0.86, 0.75), { p: [x, 0.055, -0.03], c: o.bot, jit: 0.04 });
      l.add(K.cyl(0.082, 0.07, 0.52, 5, { open: true }), { p: [x, 0.36, 0], c: o.jam });
    },
    bras = (a, sd, x, o) => {
      a.add(K.cyl(0.074, 0.062, 0.4, 5), { p: [sd * x, 1.0, 0], c: o.man });
      if (o.rev !== undefined)
        a.add(K.cyl(0.07, 0.07, 0.06, 5, { open: true }), { p: [sd * x, 0.83, 0], c: o.rev, jit: 0 });
      a.add(K.ico(0.068, 0), { p: [sd * x, 0.755, -0.008], s: [0.85, 1, 1], c: o.main, jit: 0.04 });
    },
    buste = (b, G, c, c2) =>
      b.add(K.cyl(0.25 * G, 0.215 * G, 0.62, 6, { a0: PI / 6 }), {
        p: [0, 0.93, 0],
        s: [1, 1, 0.8],
        c,
        c2: c2 === undefined ? c : c2,
        jit: 0.05
      }),
    // une robe ou un manteau long : du bas du buste jusqu'à y
    robe = (b, G, y, c, c2, large) =>
      b.add(K.cyl(0.215 * G, (large || 0.32) * G, 0.62 - y + 0.02, 6, { open: true, a0: PI / 6 }), {
        p: [0, y + (0.62 - y) / 2, 0],
        s: [1, 1, 0.82],
        c,
        c2: c2 === undefined ? c : c2,
        jit: 0.04
      });
  const LOOKS = {
    // Silas, le marchand louche : grand manteau prune, col relevé jusqu'au nez, chapeau à large bord, une bosse sous le manteau (l'œuf)
    louche: { G: 1.08, sk: 0xc68e60, c: 0x4a2f52, c2: 0x6a4470, bot: 0x2a2026, main: 0x2a2026 },
    // Lyra, la barde : tunique verte et jaune, bonnet à plume, luth dans le dos
    barde: { G: 0.92, sk: 0xf2cfaa, c: 0x2f8a5c, c2: 0x5fc07a, bot: 0x8f6236, main: 0xf2cfaa },
    // Tobie, le voyageur : cape brune, gros sac avec une couverture roulée, bâton
    voyageur: { G: 1, sk: 0xe8b98a, c: 0x7a5a3a, c2: 0x9a7a52, bot: 0x4a3421, main: 0xe8b98a },
    // Hilda, la chasseuse : cuir sombre, queue de cheval rousse, arbalète dans le dos, collier de dents
    chasseuse: { G: 1, sk: 0xe8b98a, c: 0x4a3a2c, c2: 0x6a543c, bot: 0x2c2218, main: 0x3a2c20 },
    // Maître Fiole, l'alchimiste : longue robe turquoise, chapeau pointu, lunettes rondes, fioles qui brillent à la ceinture
    alchimiste: { G: 0.95, sk: 0xf2cfaa, c: 0x1f7f86, c2: 0x3fb7b0, bot: 0x3a2a1f, main: 0xf2cfaa },
    // Maître Octroi, le percepteur : robe noire galonnée d'or, haut chapeau, rouleau de parchemin
    percepteur: { G: 1.16, sk: 0xf2cfaa, c: 0x23232b, c2: 0x3a3a48, bot: 0x15181d, main: 0xf4f1e8 },
    // Zim Pétarade, l'artificier : combinaison orange tachée de suie, lunettes sur le front, une fusée dans le dos
    artificier: { G: 0.9, sk: 0xc68e60, c: 0xd9632a, c2: 0xf08a3a, bot: 0x2a2026, main: 0x2a2026 },
    // Dame Pollen, la semeuse : robe verte, grand chapeau de paille fleuri, panier
    semeuse: { G: 1.05, sk: 0x9a6a45, c: 0x4f9a4c, c2: 0x8fd07a, bot: 0x8f6236, main: 0x9a6a45 },
    // le vieux gardien : de pierre grise, couvert de mousse, longue barbe de lichen, un cristal sur le front
    gardien: { G: 1.3, sk: 0x8f948c, c: 0x6f746e, c2: 0x8f948c, bot: 0x565a55, main: 0x8f948c }
  };
  MODELS['qt.perso'] = ctx => {
    const k = LOOKS[ctx.look] ? ctx.look : 'voyageur',
      L = LOOKS[k],
      G = L.G,
      sk = L.sk,
      n0 = 7000 + Object.keys(LOOKS).indexOf(k) * 10,
      b = K.make(n0),
      lL = K.make(n0 + 1),
      lR = K.make(n0 + 2),
      aL = K.make(n0 + 3),
      aR = K.make(n0 + 4),
      OR = K.PAL.gold,
      ax = 0.25 * G + 0.07,
      dos = 0.2 * G;
    buste(b, G, L.c, L.c2);
    tete(b, sk);
    let A = { man: L.c2, main: L.main },
      J = { jam: K.shade(L.c, 0.8), bot: L.bot };
    if (k === 'louche') {
      robe(b, G, 0.16, K.shade(L.c, 0.75), L.c, 0.36);
      b.add(K.cyl(0.19, 0.25, 0.2, 6, { open: true, a0: PI / 6 }), {
        p: [0, 1.31, 0.01],
        s: [1, 1, 0.95],
        c: L.c2,
        jit: 0.03
      }); // le col relevé
      b.add(K.cyl(0.42, 0.44, 0.03, 9), { p: [0, HY + 0.15, 0], r: [0.12, 0, 0.06], c: 0x2a1f30, jit: 0.03 }); // le chapeau
      b.add(K.cyl(0.17, 0.215, 0.2, 7), { p: [0, HY + 0.25, 0], r: [0.12, 0, 0.06], c: 0x33243a, jit: 0.03 });
      b.add(K.cyl(0.218, 0.218, 0.045, 7, { open: true }), {
        p: [0, HY + 0.185, 0],
        r: [0.12, 0, 0.06],
        c: 0xb04a3a,
        jit: 0
      });
      b.add(K.sph(0.2, 7, 5), { p: [0.1, 0.86, -0.19 * G], s: [1, 1.25, 0.7], c: L.c2, flat: false, jit: 0 }); // la bosse : l'œuf
      b.add(K.oct(0.03), { p: [0, 1.12, -0.2 * G], c: OR, jit: 0 });
      b.add(K.oct(0.03), { p: [0, 0.98, -0.2 * G], c: OR, jit: 0 });
    } else if (k === 'barde') {
      robe(b, G, 0.52, L.c, L.c2, 0.3);
      b.add(K.box(0.14, 0.62, 0.05), { p: [0, 0.94, -0.16 * G], c: 0xdcc35a, jit: 0.03 }); // le plastron jaune
      b.add(K.cyl(0.225 * G, 0.225 * G, 0.06, 6, { open: true, a0: PI / 6 }), {
        p: [0, 0.72, 0],
        s: [1, 1, 0.8],
        c: 0x8f6236,
        jit: 0
      });
      b.add(K.dome(HR + 0.03, 7, 3), { p: [0, HY + 0.02, 0.02], c: 0xb04a3a, jit: 0.04 }); // le bonnet
      b.add(K.cone(0.12, 0.3, 5), { p: [0.1, HY + 0.24, 0.1], r: [0.5, 0, -0.6], c: 0xb04a3a, jit: 0.04 });
      b.add(K.box(0.03, 0.42, 0.1), {
        p: [-0.16, HY + 0.34, 0.02],
        r: [0.2, 0, 0.35],
        c: 0xf4f1e8,
        c2: 0x7fe9ff,
        jit: 0
      }); // la plume
      b.add(K.sph(0.24, 7, 5), { p: [0, HY - 0.1, 0.12], s: [1, 1.1, 0.6], c: 0xd98a3a, flat: false, jit: 0 }); // les cheveux
      // le luth dans le dos
      b.group({ p: [0.05, 1.0, dos + 0.1], r: [0, 0, 0.5] }, g => {
        g.add(K.sph(0.19, 8, 5), {
          p: [0, -0.1, 0],
          s: [1, 1.25, 0.5],
          c: 0xb58652,
          c2: 0xd9a55a,
          flat: false,
          jit: 0
        });
        g.add(K.box(0.05, 0.5, 0.04), { p: [0, 0.32, 0], c: 0x5e3f22, jit: 0 });
        g.add(K.box(0.11, 0.1, 0.05), { p: [0, 0.6, 0.01], r: [0.4, 0, 0], c: 0x5e3f22, jit: 0 });
        g.add(K.cyl(0.06, 0.06, 0.02, 8), { p: [0, -0.08, 0.1], r: [PI / 2, 0, 0], c: NOIR, jit: 0 });
      });
      J = { jam: 0xdcc35a, bot: L.bot };
    } else if (k === 'voyageur') {
      robe(b, G, 0.45, K.shade(L.c, 0.8), L.c, 0.31);
      b.add(K.cyl(0.2, 0.3 * G, 0.5, 6, { open: true, a0: PI / 6 }), {
        p: [0, 1.06, 0.02],
        s: [1, 1, 0.9],
        c: 0x5e7a52,
        c2: 0x7a9a66,
        jit: 0.04
      }); // la pèlerine
      b.add(K.dome(HR + 0.035, 7, 3), { p: [0, HY + 0.01, 0.03], s: [1, 1, 1.08], c: 0x5e7a52, jit: 0.04 }); // la capuche
      b.add(K.box(0.4, 0.5, 0.26, 0.9, 0.9), { p: [0, 1.02, dos + 0.17], c: 0x8f6236, c2: 0xb58652, jit: 0.05 }); // le gros sac
      b.add(K.cyl(0.1, 0.1, 0.5, 7), {
        p: [0, 1.34, dos + 0.17],
        r: [0, 0, PI / 2],
        c: 0xd9503f,
        c2: 0xf3e6c8,
        jit: 0.03
      }); // la couverture roulée
      b.add(K.cyl(0.07, 0.06, 0.12, 6), { p: [0.24, 0.84, dos + 0.2], c: 0xaab4bd, jit: 0 }); // la gamelle
      aR.add(K.cyl(0.025, 0.03, 1.7, 5), { p: [ax + 0.02, 0.86, -0.12], c: 0x6e4f33, jit: 0.04 }); // le bâton
      b.add(K.cone(0.1, 0.2, 5), { p: [0, HY - 0.17, -0.14], r: [PI - 0.25, 0, 0], c: 0x8a6a4a, jit: 0.04 }); // la barbe
    } else if (k === 'chasseuse') {
      b.add(K.cyl(0.23 * G, 0.26 * G, 0.2, 6, { open: true, a0: PI / 6 }), {
        p: [0, 0.58, 0],
        s: [1, 1, 0.82],
        c: 0x6a543c,
        jit: 0.04
      }); // la jupe de cuir
      b.add(K.cyl(0.228 * G, 0.228 * G, 0.07, 6, { open: true, a0: PI / 6 }), {
        p: [0, 0.7, 0],
        s: [1, 1, 0.8],
        c: 0x2c2218,
        jit: 0
      });
      b.add(K.box(0.1, 0.7, 0.05), { p: [0, 0.98, -0.158 * G], r: [0, 0, -0.55], c: 0x8f6236, jit: 0.03 }); // le baudrier
      b.sym(sd =>
        b.add(K.sph(0.11, 6, 4), { p: [sd * 0.27 * G, 1.2, 0], s: [1, 0.7, 1], c: 0x8a8f96, flat: false, jit: 0 })
      ); // les épaulières
      for (let i = -2; i <= 2; i++)
        b.add(K.cone(0.02, 0.07, 4), {
          p: [i * 0.045, 1.17 - Math.abs(i) * 0.012, -0.19 * G],
          r: [PI, 0, 0],
          c: 0xf4f1e8,
          jit: 0
        }); // le collier de dents
      b.add(K.dome(HR + 0.02, 7, 3), { p: [0, HY + 0.02, 0.02], c: 0xc4502a, jit: 0.05 }); // rousse
      b.add(K.cone(0.09, 0.5, 5), {
        p: [0, HY - 0.16, 0.24],
        r: [PI + 0.35, 0, 0],
        c: 0xc4502a,
        c2: 0xe8803a,
        jit: 0.04
      }); // la queue de cheval
      b.add(K.box(0.44, 0.03, 0.02), { p: [0, HY + 0.06, -0.2], c: 0x2c2218, jit: 0 }); // le bandeau
      // l'arbalète dans le dos
      b.group({ p: [0, 1.02, dos + 0.08], r: [0, 0, -0.6] }, g => {
        g.add(K.box(0.07, 0.8, 0.06), { c: 0x5e3f22, jit: 0.03 });
        g.add(K.torus(0.36, 0.025, 4, 8, PI), { p: [0, 0.3, 0], r: [0, 0, 0], c: 0x8a8f96, jit: 0 });
        g.add(K.box(0.72, 0.012, 0.012), { p: [0, 0.3, 0], c: 0xf4f1e8, jit: 0 });
      });
      A = { man: L.c2, rev: 0x2c2218, main: L.main };
    } else if (k === 'alchimiste') {
      robe(b, G, 0.1, K.shade(L.c, 0.8), L.c2, 0.36);
      b.add(K.cyl(0.228 * G, 0.228 * G, 0.07, 6, { open: true, a0: PI / 6 }), {
        p: [0, 0.74, 0],
        s: [1, 1, 0.8],
        c: 0x8f6236,
        jit: 0
      });
      // les fioles à la ceinture (elles brillent)
      [0xff6ad8, 0x9cff6a, 0x7fe9ff].forEach((c, i) => {
        const x = (i - 1) * 0.13;
        b.add(K.sph(0.05, 6, 4), { p: [x, 0.64, -0.2 * G], c, ch: 'g', flat: false, jit: 0 });
        b.add(K.cyl(0.018, 0.018, 0.06, 5), { p: [x, 0.7, -0.2 * G], c: 0xd8d4c8, jit: 0 });
      });
      b.add(K.cyl(0.36, 0.38, 0.03, 9), { p: [0, HY + 0.14, 0], c: 0x16595e, jit: 0.03 }); // le chapeau pointu, cassé au bout
      b.add(K.cone(0.2, 0.42, 7), { p: [0, HY + 0.36, 0.02], r: [0.18, 0, 0], c: L.c, c2: 0x16595e, jit: 0.03 });
      b.add(K.cone(0.07, 0.2, 5), { p: [0, HY + 0.6, 0.13], r: [1.1, 0, 0], c: 0x16595e, jit: 0.03 });
      b.sym(sd => {
        b.add(K.torus(0.05, 0.012, 4, 8), { p: [sd * 0.078, HY + 0.025, -0.2], c: OR, jit: 0 }); // les lunettes
        b.add(K.cyl(0.04, 0.04, 0.01, 8), {
          p: [sd * 0.078, HY + 0.025, -0.2],
          r: [PI / 2, 0, 0],
          c: 0xbff4ff,
          ch: 'g',
          jit: 0
        });
      });
      b.add(K.cone(0.09, 0.3, 5), { p: [0, HY - 0.22, -0.13], r: [PI - 0.2, 0, 0], c: 0xf4f1e8, jit: 0.04 }); // la barbiche
    } else if (k === 'percepteur') {
      robe(b, G, 0.1, K.shade(L.c, 0.8), L.c2, 0.33);
      b.add(K.box(0.07, 1.05, 0.04), { p: [0, 0.68, -0.21 * G], c: OR, jit: 0 }); // le galon d'or
      b.add(K.cyl(0.31 * G, 0.34 * G, 0.05, 6, { open: true, a0: PI / 6 }), {
        p: [0, 0.13, 0],
        s: [1, 1, 0.82],
        c: OR,
        jit: 0
      });
      b.add(K.cyl(0.19, 0.3 * G, 0.16, 6, { a0: PI / 6 }), {
        p: [0, 1.22, 0],
        s: [1, 1, 0.85],
        c: 0xf4f1e8,
        jit: 0.03
      }); // la collerette
      b.add(K.cyl(0.3, 0.3, 0.03, 9), { p: [0, HY + 0.15, 0], c: NOIR, jit: 0 }); // le haut chapeau
      b.add(K.cyl(0.19, 0.17, 0.4, 8), { p: [0, HY + 0.36, 0], c: 0x23232b, jit: 0.02 });
      b.add(K.cyl(0.176, 0.176, 0.05, 8, { open: true }), { p: [0, HY + 0.2, 0], c: OR, jit: 0 });
      b.add(K.box(0.2, 0.012, 0.02), { p: [0, HY - 0.06, -0.2], c: 0x6a5a4a, jit: 0 }); // la moustache
      aL.add(K.cyl(0.045, 0.045, 0.36, 6), { p: [-ax, 0.74, -0.06], r: [PI / 2, 0, 0], c: 0xf3e6c8, jit: 0 }); // le rouleau
      aL.add(K.cyl(0.05, 0.05, 0.05, 6), { p: [-ax, 0.74, -0.06], r: [PI / 2, 0, 0], c: 0xd9503f, jit: 0 });
      A = { man: L.c2, rev: OR, main: L.main };
    } else if (k === 'artificier') {
      b.add(K.cyl(0.228 * G, 0.228 * G, 0.07, 6, { open: true, a0: PI / 6 }), {
        p: [0, 0.7, 0],
        s: [1, 1, 0.8],
        c: 0x2a2026,
        jit: 0
      });
      b.add(K.box(0.16, 0.14, 0.04), { p: [0.02, 1.0, -0.165 * G], c: 0x2a2026, jit: 0.03 }); // la tache de suie
      b.add(K.dome(HR + 0.015, 7, 2), { p: [0, HY + 0.03, 0.02], c: 0x2a2026, jit: 0.05 }); // les cheveux roussis, en pétard
      for (let i = 0; i < 5; i++)
        b.add(K.cone(0.05, 0.2, 4), {
          p: [(i - 2) * 0.08, HY + 0.24, 0.02 + (i % 2) * 0.05],
          r: [0, 0, -(i - 2) * 0.25],
          c: 0x2a2026,
          c2: 0xd9632a,
          jit: 0.04
        });
      b.sym(sd =>
        b.add(K.torus(0.055, 0.016, 4, 8), { p: [sd * 0.08, HY + 0.13, -0.17], r: [-0.4, 0, 0], c: 0x8a8f96, jit: 0 })
      ); // les lunettes sur le front
      // la fusée dans le dos
      b.group({ p: [0.04, 1.05, dos + 0.13], r: [0, 0, 0.25] }, g => {
        g.add(K.cyl(0.09, 0.09, 0.7, 7), { c: 0xd9503f, c2: 0xf4f1e8, jit: 0.02 });
        g.add(K.cone(0.11, 0.24, 7), { p: [0, 0.47, 0], c: 0x4a6ac8, jit: 0.02 });
        g.add(K.cyl(0.012, 0.012, 0.3, 4), { p: [0, -0.5, 0], c: 0xf3e6c8, jit: 0 });
      });
      J = { jam: L.c, bot: L.bot };
      A = { man: L.c, rev: 0x2a2026, main: L.main };
    } else if (k === 'semeuse') {
      robe(b, G, 0.12, K.shade(L.c, 0.8), L.c2, 0.4);
      b.add(K.cyl(0.215 * G, 0.3 * G, 0.36, 6, { open: true, a0: PI / 6 }), {
        p: [0, 0.55, -0.02],
        s: [0.8, 1, 0.8],
        c: 0xf3e6c8,
        jit: 0.03
      }); // le tablier
      b.add(K.cyl(0.5, 0.52, 0.03, 10), {
        p: [0, HY + 0.15, 0],
        r: [-0.1, 0, 0],
        c: 0xdcc35a,
        c2: 0xf3e6c8,
        jit: 0.04
      }); // le chapeau de paille
      b.add(K.dome(0.2, 8, 3), { p: [0, HY + 0.15, 0], c: 0xdcc35a, jit: 0.04 });
      [0xff6ad8, 0xf4f1e8, 0xff8a3a, 0x9c7bff, 0xff6ad8, 0xffd93b].forEach((c, i) => {
        const a = (i / 6) * PI * 2;
        b.add(K.ico(0.06, 0), { p: [Math.sin(a) * 0.24, HY + 0.2, Math.cos(a) * 0.24], c, jit: 0.03 }); // les fleurs du chapeau
      });
      // le panier au bras
      aL.add(K.cyl(0.16, 0.12, 0.16, 7), { p: [-ax - 0.04, 0.62, -0.08], c: 0xb58652, c2: 0xd9a55a, jit: 0.05 });
      aL.add(K.torus(0.14, 0.015, 4, 8, PI), { p: [-ax - 0.04, 0.7, -0.08], r: [0, PI / 2, 0], c: 0x8f6236, jit: 0 });
      aL.add(K.ico(0.07, 0), { p: [-ax - 0.04, 0.72, -0.08], c: 0x9cff6a, ch: 'g', jit: 0 }); // la graine qui brille
    } else {
      // le vieux gardien : la pierre, la mousse, le lichen
      robe(b, G, 0.1, 0x565a55, L.c, 0.33);
      b.add(K.rock(0.2, 3, 1, 0.3), { p: [-0.26 * G, 1.25, 0.02], s: [1.2, 0.8, 1], c: 0x5d9a4c, jit: 0.08 }); // la mousse aux épaules
      b.add(K.rock(0.17, 5, 1, 0.3), { p: [0.27 * G, 1.23, 0.03], s: [1.1, 0.7, 1], c: 0x74b05c, jit: 0.08 });
      b.add(K.rock(0.12, 7, 1, 0.3), { p: [0.1, 0.5, -0.27 * G], s: [1.3, 0.6, 0.6], c: 0x5d9a4c, jit: 0.08 });
      b.add(K.dome(HR + 0.03, 7, 3), { p: [0, HY + 0.02, 0.02], c: 0x5d9a4c, c2: 0x74b05c, jit: 0.08 }); // la mousse sur la tête
      b.add(K.cone(0.17, 0.62, 5), {
        p: [0, HY - 0.38, -0.15],
        r: [PI - 0.16, 0, 0],
        c: 0xd8e0c0,
        c2: 0xa8c090,
        jit: 0.05
      }); // la barbe de lichen
      b.sym(sd =>
        b.add(K.box(0.12, 0.035, 0.05), {
          p: [sd * 0.085, HY + 0.085, -0.19],
          r: [0, 0, sd * 0.25],
          c: 0x74b05c,
          jit: 0.04
        })
      ); // les sourcils de mousse
      b.add(K.oct(0.05), { p: [0, HY + 0.15, -0.19], s: [1, 1.4, 0.6], c: 0x7ff3ff, ch: 'g', jit: 0 }); // le cristal du front
      // le bâton à cristal
      aR.add(K.cyl(0.035, 0.045, 2.0, 5), { p: [ax + 0.03, 1.0, -0.14], c: 0x6e4f33, jit: 0.05 });
      aR.add(K.oct(0.12), { p: [ax + 0.03, 2.12, -0.14], s: [1, 1.5, 1], c: 0x7ff3ff, ch: 'g', jit: 0 });
      aR.add(K.torus(0.1, 0.02, 4, 6), { p: [ax + 0.03, 1.98, -0.14], r: [PI / 2, 0, 0], c: 0x6e4f33, jit: 0 });
    }
    jambe(lL, -1, J);
    jambe(lR, 1, J);
    bras(aL, -1, ax, A);
    bras(aR, 1, ax, A);
    const an = ph => [{ k: 'rot', axis: 'x', amp: 0.5, sp: 6, ph }];
    return {
      parts: [
        { name: 'corps', b },
        { name: 'legL', b: lL, parent: 'corps', pivot: [-0.115, 0.62, 0], anim: an(0) },
        { name: 'legR', b: lR, parent: 'corps', pivot: [0.115, 0.62, 0], anim: an(PI) },
        { name: 'armL', b: aL, parent: 'corps', pivot: [-ax, 1.2, 0], anim: an(PI) },
        { name: 'armR', b: aR, parent: 'corps', pivot: [ax, 1.2, 0], anim: an(0) }
      ],
      bake: { ground: 0.1, groundH: 0.3 },
      h: 1.7,
      r: 0.35
    };
  };
  // ---------------------------------------------------------------- les objets
  const flamme = (f, s, y) => {
    // trois langues de feu emboîtées (elles brillent)
    f.add(K.cone(0.5 * s, 1.5 * s, 6), { p: [0, y + 0.75 * s, 0], c: 0xff5a1a, c2: 0xffb03a, ch: 'g', jit: 0.06 });
    f.add(K.cone(0.34 * s, 1.15 * s, 5), {
      p: [0.05 * s, y + 0.62 * s, 0.03 * s],
      c: 0xff9a2a,
      c2: 0xffe27a,
      ch: 'g',
      jit: 0.04
    });
    f.add(K.cone(0.18 * s, 0.75 * s, 5), {
      p: [-0.03 * s, y + 0.45 * s, -0.02 * s],
      c: 0xffe27a,
      c2: 0xfffbe0,
      ch: 'g',
      jit: 0
    });
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + 0.4;
      f.add(K.cone(0.2 * s, 0.7 * s, 4), {
        p: [Math.sin(a) * 0.32 * s, y + 0.3 * s, Math.cos(a) * 0.32 * s],
        r: [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3],
        c: 0xff5a1a,
        c2: 0xffb03a,
        ch: 'g',
        jit: 0.05
      });
    }
  };
  MODELS['qt.objet'] = ctx => {
    const m = ctx.m,
      b = K.make(7200 + (m ? m.length * 7 + m.charCodeAt(0) : 0) + (ctx.e || 0) + (ctx.g || 0)),
      P = K.PAL,
      parts = [{ name: 'body', b }],
      TAU = PI * 2;
    if (m === 'oeuf') {
      // l'œuf de dragon : gros comme un tonneau, écailleux, sur un coussin de paille ; ses fêlures brillent
      b.add(K.cyl(0.95, 1.05, 0.22, 9), { p: [0, 0.11, 0], c: 0xc9a85a, c2: 0xe6cc7a, jit: 0.08 });
      const o = K.make(7290);
      o.add(K.sph(0.62, 9, 8), { p: [0, 0.95, 0], s: [1, 1.32, 1], c: 0x7a3f9a, c2: 0xc48ae6, flat: false, jit: 0 });
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4,
          y = 0.45 + ((i * 37) % 100) / 100;
        const r = 0.6 * Math.sqrt(Math.max(0.05, 1 - Math.pow((y - 0.95) / 0.82, 2)));
        o.add(K.oct(0.11), {
          p: [Math.sin(a) * r, y, Math.cos(a) * r],
          r: [0, a, 0],
          s: [1, 1.2, 0.35],
          c: 0xe6b030,
          c2: 0xfff1b8,
          jit: 0.04
        });
      }
      o.add(K.box(0.03, 0.5, 0.03), { p: [0.2, 1.2, -0.56], r: [0.25, 0, 0.5], c: 0xffe27a, ch: 'g', jit: 0 });
      o.add(K.box(0.03, 0.3, 0.03), { p: [0.34, 1.02, -0.5], r: [0.2, 0, -0.6], c: 0xffe27a, ch: 'g', jit: 0 });
      parts.push({ name: 'oeuf', b: o, pivot: [0, 0.2, 0], anim: [{ k: 'rot', axis: 'z', amp: 0.035, sp: 2.2 }] });
    } else if (m === 'tente') {
      // la tente de la famille : une toile rayée, un feu de camp, du linge
      const T = [
        [-1.5, 0],
        [1.5, 0],
        [0, 1.9]
      ];
      b.add(K.prism(T, 2.6), { p: [0, 0, 1.3], r: [-PI / 2, 0, 0], c: 0xb04a3a, c2: 0xf3e6c8, jit: 0.06 });
      b.add(
        K.prism(
          [
            [-0.55, 0],
            [0.55, 0],
            [0, 1.25]
          ],
          0.05
        ),
        { p: [0, 0, -1.33], r: [-PI / 2, 0, 0], c: 0x2a2026, jit: 0 }
      );
      b.add(K.cyl(0.04, 0.05, 2.2, 5), { p: [0, 1.1, -1.32], c: 0x6e4f33 });
      for (let i = 0; i < 6; i++)
        b.add(K.rock(0.16, i + 3, 0), {
          p: [Math.sin(i * 1.05) * 0.5, 0.08, -2.6 + Math.cos(i * 1.05) * 0.5],
          c: 0x8a8f96
        });
      b.add(K.cyl(0.05, 0.05, 0.7, 5), { p: [0, 0.14, -2.6], r: [0, 0.4, PI / 2], c: 0x5e3f22 });
      b.add(K.cyl(0.05, 0.05, 0.7, 5), { p: [0, 0.18, -2.6], r: [0, -0.9, PI / 2], c: 0x6e4f33 });
      const f = K.make(7291);
      flamme(f, 0.36, 0.15);
      parts.push({
        name: 'feu',
        b: f,
        pivot: [0, 0.15, -2.6],
        anim: [
          { k: 'scl', axis: 'y', amp: 0.18, sp: 11 },
          { k: 'rot', axis: 'y', spin: true, sp: 1.3 }
        ]
      });
      b.add(K.cyl(0.03, 0.03, 1.5, 4), { p: [2.0, 0.75, 0.9], c: 0x6e4f33 });
      b.add(K.cyl(0.03, 0.03, 1.5, 4), { p: [2.0, 0.75, -0.9], c: 0x6e4f33 });
      b.add(K.box(0.01, 0.01, 1.8), { p: [2.0, 1.45, 0], c: 0xf3e6c8, jit: 0 });
      [0x4a6ac8, 0xf4f1e8, 0xdcc35a].forEach((c, i) =>
        b.add(K.box(0.02, 0.4, 0.34), { p: [2.0, 1.24, -0.55 + i * 0.55], c, jit: 0.04 })
      );
    } else if (m === 'banniere') {
      // la bannière du Roi des nuages : un haut mât, un grand drap bleu et or
      b.add(K.cyl(0.5, 0.62, 0.3, 8), { p: [0, 0.15, 0], c: 0x8a8f96, c2: 0xaab4bd });
      b.add(K.cyl(0.07, 0.09, 6.4, 6), { p: [0, 3.4, 0], c: 0x6e4f33, c2: 0x8f6236 });
      b.add(K.oct(0.2), { p: [0, 6.75, 0], s: [1, 1.5, 1], c: P.gold, jit: 0 });
      b.add(K.cyl(0.035, 0.035, 1.7, 5), { p: [0.8, 6.3, 0], r: [0, 0, PI / 2], c: P.gold, jit: 0 });
      const d = K.make(7292);
      d.add(
        K.prism(
          [
            [-0.75, 0],
            [0.75, 0],
            [0.75, 2.7],
            [0, 3.15],
            [-0.75, 2.7]
          ],
          0.04
        ),
        { p: [0.8, 6.28, 0.02], r: [PI / 2, 0, 0], c: 0x2f4f9a, c2: 0x4a6ac8, jit: 0.03 }
      );
      d.add(K.box(1.5, 0.14, 0.06), { p: [0.8, 6.15, 0], c: P.gold, jit: 0 });
      d.add(K.torus(0.34, 0.06, 5, 10), { p: [0.8, 4.95, 0], c: P.gold, jit: 0 }); // la couronne de nuages
      for (let i = 0; i < 3; i++) d.add(K.cone(0.1, 0.3, 4), { p: [0.8 + (i - 1) * 0.24, 5.42, 0], c: P.gold, jit: 0 });
      parts.push({ name: 'drap', b: d, pivot: [0, 6.3, 0], anim: [{ k: 'rot', axis: 'x', amp: 0.07, sp: 1.7 }] });
    } else if (m === 'bureau') {
      // le bureau du percepteur : une table, une pile de registres, un coffre, une plume
      b.add(K.box(1.7, 0.09, 0.9), { p: [0, 0.82, 0], c: 0x8f6236, c2: 0xb58652 });
      b.sym(sx => b.sym(sz => b.add(K.cyl(0.05, 0.04, 0.8, 5), { p: [sx * 0.75, 0.4, sz * 0.36], c: 0x5e3f22 })));
      [0xb04a3a, 0x2f4f9a, 0x4f9a4c, 0xdcc35a].forEach((c, i) =>
        b.add(K.box(0.42, 0.09, 0.32), {
          p: [-0.45 + (i % 2) * 0.03, 0.91 + i * 0.09, 0.05],
          r: [0, i * 0.2, 0],
          c,
          jit: 0.04
        })
      );
      b.add(K.box(0.5, 0.02, 0.36), { p: [0.3, 0.875, 0], r: [0, 0.2, 0], c: 0xf3e6c8, jit: 0 });
      b.add(K.cone(0.03, 0.4, 4), { p: [0.62, 1.05, 0.1], r: [0.3, 0, -0.4], c: 0xf4f1e8, jit: 0 });
      b.add(K.cyl(0.06, 0.07, 0.1, 6), { p: [0.66, 0.92, 0.2], c: NOIR, jit: 0 });
      b.add(K.box(0.9, 0.5, 0.56), { p: [1.5, 0.25, 0.1], c: 0x6e4f33, c2: 0x8f6236 });
      b.add(K.cyl(0.28, 0.28, 0.9, 8, { arc: PI }), {
        p: [1.5, 0.5, 0.1],
        r: [0, 0, PI / 2],
        s: [1, 1, 1],
        c: 0x8f6236,
        jit: 0.04
      });
      b.add(K.box(0.92, 0.07, 0.58), { p: [1.5, 0.5, 0.1], c: P.gold, jit: 0 });
      b.add(K.box(0.12, 0.16, 0.04), { p: [1.5, 0.44, -0.2], c: P.gold, jit: 0 });
      b.add(K.box(0.5, 0.5, 0.5), { p: [0, 0.25, 0.85], c: 0x6e4f33, c2: 0x8f6236 }); // le tabouret
    } else if (m === 'champis') {
      // des champignons géants, de toutes les tailles ; leurs pois brillent
      const un = (x, z, s, c, c2) => {
        b.add(K.cyl(0.2 * s, 0.3 * s, 1.5 * s, 7), { p: [x, 0.75 * s, z], c: 0xf3e6c8, c2: 0xe0d0a8, jit: 0.04 });
        b.add(K.sph(0.95 * s, 9, 4, { t1: PI / 2 }), {
          p: [x, 1.4 * s, z],
          s: [1, 0.72, 1],
          c,
          c2,
          flat: false,
          jit: 0
        });
        b.add(K.cyl(0.93 * s, 0.4 * s, 0.14 * s, 9), { p: [x, 1.36 * s, z], c: 0xf3e6c8, jit: 0.03 });
        for (let i = 0; i < 6; i++) {
          const a = i * 1.1 + s,
            r = (0.35 + (i % 3) * 0.2) * s;
          b.add(K.sph(0.11 * s, 6, 3, { t1: PI / 2 }), {
            p: [
              x + Math.sin(a) * r,
              (1.4 + 0.68 * Math.sqrt(Math.max(0, 1 - (r * r) / (0.9 * s * s)))) * s - 0.02,
              z + Math.cos(a) * r
            ],
            c: 0xfffbe0,
            ch: 'g',
            flat: false,
            jit: 0
          });
        }
      };
      un(0, 0, 2.1, 0xc8324a, 0xff6a7a);
      un(2.3, 0.8, 1.3, 0x7a4fd6, 0xb98cf0);
      un(-1.9, 1.3, 1.0, 0x2f8fe0, 0x7fbfff);
      un(-1.2, -1.8, 0.7, 0xe6902a, 0xffc46a);
      un(1.4, -1.6, 0.5, 0xc8324a, 0xff6a7a);
    } else if (m === 'arbre') {
      // l'arbre de Dame Pollen : une pousse, un arbuste, puis un grand arbre en fleurs
      const g = Math.max(0, Math.min(2, ctx.g | 0));
      b.add(K.cyl(0.9, 1.0, 0.16, 9), { p: [0, 0.08, 0], c: 0x5e3f22, c2: 0x6e4f33, jit: 0.06 }); // la terre retournée
      if (g === 0) {
        b.add(K.cyl(0.03, 0.045, 0.6, 5), { p: [0, 0.45, 0], c: 0x6fbd5d });
        b.sym(sd =>
          b.add(K.oct(0.16), {
            p: [sd * 0.14, 0.76, 0],
            r: [0, 0, sd * 0.7],
            s: [1, 0.25, 0.6],
            c: 0x9cff6a,
            ch: 'g',
            jit: 0
          })
        );
      } else {
        const H = g === 1 ? 1.6 : 4.4,
          R = g === 1 ? 0.9 : 2.5,
          f = K.make(7293);
        b.add(K.cyl(g === 1 ? 0.07 : 0.22, g === 1 ? 0.12 : 0.42, H, 6), {
          p: [0, H / 2 + 0.1, 0],
          c: 0x6e4f33,
          c2: 0x8f6236,
          jit: 0.06
        });
        if (g === 2)
          for (let i = 0; i < 3; i++)
            b.add(K.cyl(0.08, 0.14, 1.7, 5), {
              p: [Math.sin(i * 2.1) * 0.7, H - 0.5, Math.cos(i * 2.1) * 0.7],
              r: [Math.cos(i * 2.1) * 0.8, 0, -Math.sin(i * 2.1) * 0.8],
              c: 0x6e4f33
            });
        for (let i = 0; i < (g === 1 ? 4 : 9); i++) {
          const a = i * 2.4,
            r = i ? R * (0.45 + (i % 3) * 0.14) : 0,
            y = H + 0.2 + (i ? ((i * 13) % 7) / 7 - 0.3 : 0.5) * R * 0.6;
          f.add(K.rock(R * (i ? 0.5 : 0.72), 11 + i, 1, 0.2), {
            p: [Math.sin(a) * r, y, Math.cos(a) * r],
            c: [0xff9ac8, 0xffc4e0, 0xf47ab0][i % 3],
            c2: 0xffe6f2,
            jit: 0.07
          });
        }
        if (g === 2)
          for (let i = 0; i < 14; i++) {
            const a = i * 1.9,
              r = R * (0.5 + ((i * 7) % 10) / 14);
            f.add(K.ico(0.13, 0), {
              p: [Math.sin(a) * r, H + 0.4 + Math.sin(i * 3.3) * R * 0.5, Math.cos(a) * r],
              c: 0xfffbe0,
              ch: 'g',
              jit: 0
            });
          }
        parts.push({ name: 'feuilles', b: f, pivot: [0, H, 0], anim: [{ k: 'rot', axis: 'z', amp: 0.02, sp: 1.3 }] });
      }
    } else if (m === 'fleurs') {
      // une touffe de fleurs (les graines de Dame Pollen données au vent)
      const C = [0xff6ad8, 0xffd93b, 0xf4f1e8, 0x9c7bff, 0xff8a3a, 0x7fe9ff];
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4 + (ctx.g || 0),
          r = i ? 0.25 + (i % 3) * 0.16 : 0,
          x = Math.sin(a) * r,
          z = Math.cos(a) * r,
          h = 0.34 + ((i * 5) % 4) * 0.07,
          c = C[(i + (ctx.g | 0)) % 6];
        b.add(K.cyl(0.015, 0.02, h, 4), { p: [x, h / 2, z], c: 0x4f9a4c, jit: 0 });
        b.add(K.ico(0.085, 0), { p: [x, h + 0.04, z], s: [1, 0.55, 1], c, c2: K.shade(c, 1.15), jit: 0.04 });
        b.add(K.oct(0.035), { p: [x, h + 0.075, z], c: 0xffe27a, jit: 0 });
      }
    } else if (m === 'brasero') {
      // le brasero de l'île : un socle de trois marches, une vasque de pierre sur quatre griffes ; froid et fendu, rebâti (cercle d'or, bois prêt), allumé (la flamme)
      const e = Math.max(0, Math.min(2, ctx.e | 0)),
        PIERRE = e ? 0xb8b4a8 : 0x8a8a84,
        PIERRE2 = e ? 0xe0dccb : 0xa8a8a0;
      b.add(K.cyl(2.3, 2.5, 0.3, 10), { p: [0, 0.15, 0], c: K.shade(PIERRE, 0.8), c2: PIERRE, jit: 0.06 });
      b.add(K.cyl(1.8, 1.95, 0.3, 10), { p: [0, 0.45, 0], c: K.shade(PIERRE, 0.85), c2: PIERRE, jit: 0.06 });
      b.add(K.cyl(1.3, 1.45, 0.3, 10), { p: [0, 0.75, 0], c: K.shade(PIERRE, 0.9), c2: PIERRE2, jit: 0.06 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.78;
        b.add(K.box(0.3, 1.0, 0.34, 0.6, 0.6), {
          p: [Math.sin(a) * 0.95, 1.4, Math.cos(a) * 0.95],
          r: [0, a, 0],
          c: K.shade(PIERRE, 0.75),
          c2: PIERRE,
          jit: 0.05
        });
      }
      b.add(K.cyl(0.35, 0.5, 1.0, 8), { p: [0, 1.4, 0], c: K.shade(PIERRE, 0.7), c2: PIERRE, jit: 0.05 });
      b.add(
        K.lathe(
          [
            [0.4, 1.9],
            [1.3, 2.15],
            [1.75, 2.75],
            [1.6, 2.82],
            [1.2, 2.35],
            [0.01, 2.2]
          ],
          10
        ),
        { c: K.shade(PIERRE, 0.8), c2: PIERRE2, jit: 0.05 }
      );
      if (e === 0) {
        // la fêlure, la mousse, une pierre tombée
        b.add(K.box(0.07, 0.9, 0.5), { p: [1.22, 2.42, 0.5], r: [0.3, 0.4, -0.55], c: NOIR, jit: 0 });
        b.add(K.box(0.05, 0.5, 0.4), { p: [1.02, 2.2, 0.75], r: [-0.4, 0.6, -0.6], c: NOIR, jit: 0 });
        b.add(K.rock(0.4, 4, 1, 0.3), { p: [-1.1, 2.6, 0.8], s: [1.3, 0.5, 1], c: 0x5d9a4c, jit: 0.08 });
        b.add(K.rock(0.5, 6, 1, 0.3), { p: [1.4, 0.72, -1.1], s: [1.2, 0.45, 1], c: 0x5d9a4c, jit: 0.08 });
        b.add(K.rock(0.45, 9, 1, 0.3), { p: [-1.7, 0.42, -0.9], s: [1.3, 0.4, 1], c: 0x74b05c, jit: 0.08 });
        b.add(K.rock(0.42, 8, 1, 0.25), { p: [2.2, 0.5, 1.5], c: 0x8a8a84 });
        b.add(K.cyl(1.2, 0.4, 0.1, 9), { p: [0, 2.3, 0], c: 0x3a3a3c, jit: 0.05 }); // la cendre froide
      } else {
        b.add(K.torus(1.72, 0.09, 5, 14), { p: [0, 2.74, 0], r: [PI / 2, 0, 0], c: P.gold, c2: P.gold, jit: 0 }); // le cercle d'or
        b.add(K.torus(1.42, 0.06, 5, 12), { p: [0, 0.92, 0], r: [PI / 2, 0, 0], c: P.gold, jit: 0 });
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          b.add(K.cyl(0.1, 0.12, 1.5, 5), {
            p: [Math.sin(a) * 0.4, 2.75, Math.cos(a) * 0.4],
            r: [Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.55],
            c: 0x5e3f22,
            c2: 0x8f6236,
            jit: 0.05
          });
        }
        if (e === 2) {
          const f = K.make(7294);
          flamme(f, 1.5, 2.5);
          parts.push({
            name: 'flamme',
            b: f,
            pivot: [0, 2.5, 0],
            anim: [
              { k: 'scl', axis: 'y', amp: 0.14, sp: 9 },
              { k: 'scl', axis: 'x', amp: 0.06, sp: 13 },
              { k: 'rot', axis: 'y', spin: true, sp: 0.9 }
            ]
          });
          for (let i = 0; i < 6; i++)
            b.add(K.ico(0.13, 0), {
              p: [Math.sin(i * 1.05) * 0.9, 2.45, Math.cos(i * 1.05) * 0.9],
              c: 0xff7a2e,
              ch: 'g',
              jit: 0
            });
        }
      }
    } else if (m === 'braise') {
      // une braise endormie : un caillou noir fendu, le cœur encore rouge
      b.add(K.rock(0.34, 5, 1, 0.3), { p: [0, 0.22, 0], s: [1, 0.75, 1], c: 0x2a2026, c2: 0x4a3a34, jit: 0.08 });
      b.add(K.rock(0.2, 8, 1, 0.3), { p: [0.3, 0.12, 0.2], c: 0x2a2026, jit: 0.08 });
      const f = K.make(7295);
      f.add(K.ico(0.2, 0), { p: [0, 0.3, 0], s: [1, 0.8, 1], c: 0xff5a1a, c2: 0xffd27a, ch: 'g', jit: 0.05 });
      f.add(K.oct(0.09), { p: [0.3, 0.2, 0.2], c: 0xff9a2a, ch: 'g', jit: 0 });
      parts.push({
        name: 'coeur',
        b: f,
        pivot: [0, 0.3, 0],
        anim: [
          { k: 'scl', axis: 'y', amp: 0.12, sp: 4 },
          { k: 'scl', axis: 'x', amp: 0.08, sp: 4 }
        ]
      });
    } else if (m === 'ecaille') {
      // une grande écaille de dragon plantée dans l'herbe, dorée, qui brille au bord
      const f = K.make(7296);
      f.add(
        K.prism(
          [
            [-0.3, 0],
            [0.3, 0],
            [0.42, 0.5],
            [0, 1.0],
            [-0.42, 0.5]
          ],
          0.07
        ),
        { p: [0, 0.05, 0.035], r: [PI / 2 - 0.35, 0, 0], c: 0xc98a1a, c2: 0xffd45a, jit: 0.04 }
      );
      f.add(
        K.prism(
          [
            [-0.16, 0],
            [0.16, 0],
            [0.22, 0.4],
            [0, 0.72],
            [-0.22, 0.4]
          ],
          0.03
        ),
        { p: [0, 0.12, -0.03], r: [PI / 2 - 0.35, 0, 0], c: 0xfff1b8, ch: 'g', jit: 0 }
      );
      parts.push({ name: 'ecaille', b: f, pivot: [0, 0, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.8 }] });
      b.add(K.cyl(0.4, 0.5, 0.05, 7), { p: [0, 0.025, 0], c: 0x4a3421, jit: 0.05 });
    } else if (m === 'outil') {
      // un outil perdu dans l'herbe : un marteau, une scie ou une pelle (ctx.g)
      const g = (ctx.g | 0) % 3;
      if (g === 0) {
        b.add(K.cyl(0.035, 0.04, 0.8, 5), { p: [0, 0.1, 0], r: [0, 0.4, PI / 2 - 0.12], c: 0x8f6236 });
        b.add(K.box(0.2, 0.2, 0.38), { p: [0.38, 0.16, -0.16], r: [0, 0.4, 0], c: 0x5a646d, c2: 0xaab4bd, jit: 0.03 });
      } else if (g === 1) {
        b.add(K.box(0.9, 0.02, 0.22), { p: [0, 0.06, 0], r: [0.1, 0.3, 0], c: 0xaab4bd, jit: 0.02 });
        b.add(K.box(0.22, 0.06, 0.26), { p: [-0.5, 0.08, 0.15], r: [0.1, 0.3, 0], c: 0x8f6236 });
      } else {
        b.add(K.cyl(0.03, 0.035, 1.0, 5), { p: [0, 0.09, 0], r: [0, -0.5, PI / 2 - 0.08], c: 0x8f6236 });
        b.add(K.box(0.3, 0.03, 0.34, 1, 0.7), {
          p: [0.52, 0.06, 0.29],
          r: [0, -0.5 + PI / 2, 0],
          c: 0x5a646d,
          c2: 0xaab4bd,
          jit: 0.03
        });
      }
      const f = K.make(7297);
      f.add(K.oct(0.09), { p: [0, 0.75, 0], s: [1, 1.7, 1], c: 0xfffbe0, ch: 'g', jit: 0 }); // l'éclat qui le signale
      parts.push({
        name: 'eclat',
        b: f,
        pivot: [0, 0.75, 0],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 2.2 },
          { k: 'pos', axis: 'y', amp: 0.08, sp: 3 }
        ]
      });
    } else if (m === 'nid') {
      // le nid de la mère dragon : un grand cercle de branches et de pierres, des os, des écailles tombées
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU,
          r = 6.2 + ((i * 7) % 5) * 0.2;
        b.add(K.cyl(0.16, 0.22, 3.4, 5), {
          p: [Math.sin(a) * r, 0.3 + (i % 3) * 0.22, Math.cos(a) * r],
          r: [PI / 2 + ((i % 4) - 1.5) * 0.12, a + PI / 2 + ((i % 3) - 1) * 0.3, 0],
          c: 0x4a3421,
          c2: 0x6e4f33,
          jit: 0.07
        });
      }
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + 0.2;
        b.add(K.rock(0.6 + (i % 3) * 0.25, i + 20, 1, 0.25), {
          p: [Math.sin(a) * 6.9, 0.3, Math.cos(a) * 6.9],
          c: 0x8a8a84,
          c2: 0xa8a8a0
        });
      }
      for (let i = 0; i < 6; i++) {
        const a = i * 1.3 + 0.5;
        b.add(
          K.prism(
            [
              [-0.2, 0],
              [0.2, 0],
              [0.28, 0.34],
              [0, 0.66],
              [-0.28, 0.34]
            ],
            0.04
          ),
          {
            p: [Math.sin(a) * (3 + (i % 3)), 0.06, Math.cos(a) * (3 + (i % 3))],
            r: [0, a, 0],
            c: 0xc98a1a,
            c2: 0xffd45a,
            jit: 0.04
          }
        );
      }
      b.add(K.cyl(0.07, 0.09, 1.4, 5), { p: [4.2, 0.12, -2.2], r: [0, 0.5, PI / 2], c: 0xe9e2cc });
      b.add(K.cyl(0.06, 0.08, 1.1, 5), { p: [-3.6, 0.12, 3.4], r: [0, -0.9, PI / 2], c: 0xe9e2cc });
    } else if (m === 'fusee') {
      // la fusée qui fuit de Zim Pétarade
      b.add(K.cyl(0.16, 0.16, 1.2, 8), { p: [0, 0.6, 0], c: 0xd9503f, c2: 0xf4f1e8, jit: 0.02 });
      b.add(K.cone(0.2, 0.44, 8), { p: [0, 1.42, 0], c: 0x4a6ac8, jit: 0.02 });
      for (let i = 0; i < 3; i++)
        b.add(K.box(0.03, 0.4, 0.26), {
          p: [Math.sin(i * 2.09) * 0.2, 0.2, Math.cos(i * 2.09) * 0.2],
          r: [0, i * 2.09, 0],
          c: 0xdcc35a,
          jit: 0
        });
      const f = K.make(7298);
      flamme(f, 0.3, 0);
      parts.push({ name: 'feu', b: f, pivot: [0, 0, 0], anim: [{ k: 'scl', axis: 'y', amp: 0.3, sp: 23 }] });
    } else b.add(K.box(0.5, 0.5, 0.5), { p: [0, 0.25, 0], c: 0xff00ff });
    return { parts, bake: { ground: 0.12, groundH: 0.6 } };
  };
}
