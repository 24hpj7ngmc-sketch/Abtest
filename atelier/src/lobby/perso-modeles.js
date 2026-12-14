// [lobby/perso-modeles.js] (le livre, lot 4) Le modèle de mon perso, fabriqué avec le kit (gfx/kit.js) ; ici et pas dans gfx/models/ : l'Atelier ne bouge pas (comme aux lots 1 à 3).
// MODELS['l4.perso'] : ctx = { vis, coif, peau, chev, c1, c2 (indices de L4_LOOK), coupe ('tunique' | 'toge' | 'cuir' | 'robe' | 'armure' | 'salopette' | 'cape' | 'fete' | 'givre'),
//   pal (l'élément d'un compagnon : la tenue prend ses couleurs), titre (une couleur : l'emblème de maître qui tourne au-dessus de la tête) }.
// Mêmes pièces qu'un villageois (corps, legL, legR, armL, armR) : il marche avec K.pose. 1,7 m, regarde vers −Z, origine aux pieds.
// MODELS['l4.socle'] : le socle de ma statue devant le Hall des héros.
{
  const PI = Math.PI,
    HY = 1.45,
    HR = 0.21,
    NOIR = 0x15181d,
    OR = K.PAL.gold,
    ORD = K.PAL.goldD,
    BLANC = 0xf4f1e8,
    ACIER = K.PAL.steel,
    FER = K.PAL.ironL,
    CUIR = 0x7a5a3a,
    CUIRD = 0x4a3421;
  const anneau = (b, y, rt, rb, h, c, o = {}) =>
    b.add(K.cyl(rt, rb, h, o.seg || 6, { open: true, a0: PI / 6 }), {
      p: [0, y, o.z || 0],
      s: [1, 1, o.sz || 0.8],
      c,
      c2: o.c2 === undefined ? c : o.c2,
      ch: o.ch || 'm',
      jit: o.jit === undefined ? 0.04 : o.jit
    });
  const buste = (b, G, c, c2) =>
    b.add(K.cyl(0.25 * G, 0.2 * G, 0.62, 6, { a0: PI / 6 }), {
      p: [0, 0.93, 0],
      s: [1, 1, 0.8],
      c,
      c2: c2 === undefined ? c : c2,
      jit: 0.05
    });
  // une jupe, une robe ou un manteau : du bas du buste (0,64) jusqu'à y, évasé jusqu'à large
  const pan = (b, G, y, c, c2, large) =>
    b.add(K.cyl(0.205 * G, (large || 0.3) * G, 0.66 - y, 6, { open: true, a0: PI / 6 }), {
      p: [0, y + (0.66 - y) / 2, 0],
      s: [1, 1, 0.82],
      c,
      c2: c2 === undefined ? c : c2,
      jit: 0.04
    });
  const jambe = (l, sd, o) => {
    const x = sd * 0.115;
    l.add(K.box(0.15, 0.11, 0.28, 0.86, 0.75), { p: [x, 0.055, -0.03], c: o.bot, jit: 0.04 });
    l.add(K.cyl(0.082, 0.07, 0.52, 5, { open: true }), { p: [x, 0.36, 0], c: o.jam, c2: o.jam2 || o.jam });
    if (o.rev !== undefined) l.add(K.cyl(0.094, 0.082, 0.1, 5, { open: true }), { p: [x, 0.16, 0], c: o.rev, jit: 0 });
    if (o.genou !== undefined)
      l.add(K.oct(0.075), { p: [x, 0.4, -0.06], s: [1, 1.1, 0.6], c: o.genou, ch: 's', jit: 0 });
  };
  const bras = (a, sd, x, o) => {
    a.add(K.cyl(o.large || 0.074, o.large ? o.large * 1.25 : 0.062, 0.4, 5), {
      p: [sd * x, 1.0, 0],
      c: o.man,
      c2: o.man2 || o.man
    });
    if (o.rev !== undefined)
      a.add(K.cyl(0.072, 0.072, 0.06, 5, { open: true }), { p: [sd * x, 0.83, 0], c: o.rev, jit: 0 });
    if (o.epaule !== undefined)
      a.add(K.sph(0.115, 6, 3, { t1: PI / 2 }), {
        p: [sd * x, 1.18, 0],
        s: [1.05, 0.8, 1.1],
        c: o.epaule,
        ch: o.epCh || 'm',
        jit: 0
      });
    a.add(K.ico(0.068, 0), { p: [sd * x, 0.755, -0.008], s: [0.85, 1, 1], c: o.main, jit: 0.04 });
  };
  // ---- la tête : la peau, les oreilles, puis un visage parmi six
  function tete(b, sk, vis) {
    const om = K.shade(sk, 0.82),
      bouche = K.shade(sk, 0.52),
      oeil = (sd, sy, h) => {
        b.add(K.oct(0.036), { p: [sd * 0.078, HY - 0.008 + (sy || 0), -0.19], s: [1, h || 1.3, 0.5], c: NOIR, jit: 0 });
        b.add(K.oct(0.011), { p: [sd * 0.078 - 0.012, HY + 0.008 + (sy || 0), -0.208], c: 0xffffff, ch: 'g', jit: 0 });
      },
      sourcil = (sd, y, rz, c) =>
        b.add(K.box(0.07, 0.014, 0.02), {
          p: [sd * 0.08, HY + y - 0.028, -0.197],
          r: [0, sd * 0.25, rz],
          c: c || bouche,
          jit: 0
        });
    b.add(K.sph(HR, 9, 6), { p: [0, HY, 0], s: [1, 0.97, 1], c: sk, flat: false, jit: 0 });
    b.sym(sd => b.add(K.oct(0.045), { p: [sd * 0.205, HY - 0.005, 0], s: [0.5, 1.1, 0.8], c: om, jit: 0 }));
    b.add(K.cone(0.027, 0.06, 4), { p: [0, HY - 0.05, -0.208], r: [-PI / 2, 0, 0], c: om, jit: 0 });
    if (vis === 1) {
      // malicieux : un sourcil levé, un sourire en coin, une joue rieuse
      oeil(1, 0, 1.1);
      oeil(-1, 0, 1.25);
      sourcil(1, 0.085, -0.3);
      sourcil(-1, 0.1, 0.12);
      b.add(K.box(0.085, 0.016, 0.02), { p: [0.012, HY - 0.105, -0.178], r: [0, 0, 0.28], c: bouche, jit: 0 });
    } else if (vis === 2) {
      // sérieux : sourcils bas et droits, bouche fermée
      oeil(1, -0.004, 1);
      oeil(-1, -0.004, 1);
      sourcil(1, 0.07, -0.22, NOIR);
      sourcil(-1, 0.07, 0.22, NOIR);
      b.add(K.box(0.07, 0.014, 0.02), { p: [0, HY - 0.107, -0.176], c: bouche, jit: 0 });
    } else if (vis === 3) {
      // rêveur : de grands yeux, les sourcils haut, la bouche en « o »
      oeil(1, 0.008, 1.6);
      oeil(-1, 0.008, 1.6);
      sourcil(1, 0.118, 0.12);
      sourcil(-1, 0.118, -0.12);
      b.add(K.oct(0.022), { p: [0, HY - 0.107, -0.182], s: [1, 1.1, 0.5], c: bouche, jit: 0 });
    } else if (vis === 4) {
      // balafré : une cicatrice claire en travers de l'œil gauche, un demi-sourire
      oeil(1, 0, 1.2);
      oeil(-1, 0, 1.2);
      sourcil(1, 0.085, -0.15, NOIR);
      sourcil(-1, 0.085, 0.15, NOIR);
      b.add(K.box(0.016, 0.17, 0.014), {
        p: [-0.088, HY - 0.008, -0.2],
        r: [0.1, -0.3, 0.28],
        c: K.mix(sk, 0xffe8e0, 0.6),
        jit: 0
      });
      b.add(K.box(0.075, 0.015, 0.02), { p: [0.008, HY - 0.105, -0.177], r: [0, 0, 0.12], c: bouche, jit: 0 });
    } else {
      // doux (0) et taches de rousseur (5) : les yeux ronds, un sourire
      oeil(1, 0, 1.3);
      oeil(-1, 0, 1.3);
      sourcil(1, 0.098, 0.06);
      sourcil(-1, 0.098, -0.06);
      b.add(K.box(0.07, 0.015, 0.02), { p: [0, HY - 0.107, -0.177], c: bouche, jit: 0 });
      b.sym(sd =>
        b.add(K.box(0.02, 0.015, 0.02), { p: [sd * 0.042, HY - 0.098, -0.176], r: [0, 0, sd * 0.6], c: bouche, jit: 0 })
      );
      if (vis === 5) {
        const t = K.shade(sk, 0.68);
        for (const q of [
          [0.05, -0.03],
          [0.085, -0.02],
          [0.068, -0.05],
          [0.11, -0.04]
        ])
          b.sym(sd =>
            b.add(K.oct(0.009), { p: [sd * q[0], HY + q[1], -Math.sqrt(HR * HR - q[0] * q[0]) + 0.004], c: t, jit: 0 })
          );
      } else
        b.sym(sd =>
          b.add(K.oct(0.03), {
            p: [sd * 0.125, HY - 0.05, -0.158],
            s: [1, 0.7, 0.4],
            c: K.mix(sk, 0xff8a8a, 0.35),
            jit: 0
          })
        );
    }
  }
  // ---- les cheveux : dix coiffures (h : la couleur, c2 : la couleur du bandeau)
  function cheveux(b, coif, h, c2, sk) {
    const hd = K.shade(h, 0.78),
      calotte = (r, tilt, y, z) =>
        b.add(K.sph(r, 9, 4, { t1: PI * 0.56 }), {
          p: [0, HY + (y || 0.012), z || 0.022],
          r: [tilt, 0, 0],
          c: hd,
          c2: h,
          flat: false,
          jit: 0
        });
    if (coif === 7) {
      // rasé : une ombre de cheveux
      b.add(K.sph(HR + 0.004, 9, 4, { t1: PI * 0.47 }), {
        p: [0, HY + 0.004, 0.012],
        r: [0.5, 0, 0],
        c: K.mix(sk, h, 0.55),
        flat: false,
        jit: 0
      });
      return;
    }
    if (coif === 4) {
      // crête : les côtés rasés, une crête dressée du front à la nuque
      b.add(K.sph(HR + 0.004, 9, 4, { t1: PI * 0.47 }), {
        p: [0, HY + 0.004, 0.012],
        r: [0.5, 0, 0],
        c: K.mix(sk, h, 0.5),
        flat: false,
        jit: 0
      });
      for (let i = 0; i < 6; i++) {
        const a = -0.75 + i * 0.42;
        b.add(K.cone(0.055, 0.19 - Math.abs(i - 2) * 0.022, 4), {
          p: [0, HY + Math.cos(a) * (HR + 0.05), Math.sin(a) * (HR + 0.05)],
          r: [a, 0, 0],
          s: [0.55, 1, 1],
          c: hd,
          c2: h,
          jit: 0.03
        });
      }
      return;
    }
    calotte(HR + 0.02, coif === 0 ? 0.56 : 0.5);
    if (coif === 0) {
      // courts : quelques épis sur le dessus
      for (const q of [
        [0, 0.2, -0.09, -0.5],
        [0.08, 0.2, -0.02, -0.2],
        [-0.08, 0.19, 0.0, 0.1]
      ])
        b.add(K.cone(0.05, 0.09, 4), { p: [q[0], HY + q[1], q[2]], r: [q[3], 0, -q[0] * 3], c: h, jit: 0.03 });
    } else if (coif === 1) {
      // mèche : une grande mèche qui tombe sur le côté du front
      b.add(
        K.tube(
          [
            [-0.13, HY + 0.2, -0.08],
            [0.0, HY + 0.2, -0.2],
            [0.13, HY + 0.12, -0.215],
            [0.2, HY + 0.02, -0.15]
          ],
          [0.075, 0.08, 0.06, 0.02],
          5
        ),
        { c: hd, c2: h, jit: 0.03 }
      );
      b.add(K.cone(0.05, 0.1, 4), { p: [-0.02, HY + 0.24, 0.04], r: [0.5, 0, 0.2], c: h, jit: 0.03 });
    } else if (coif === 2) {
      // queue de cheval : nouée haut, elle retombe dans le dos
      b.add(K.cyl(0.05, 0.05, 0.04, 6), { p: [0, HY + 0.12, 0.215], r: [PI / 2 - 0.5, 0, 0], c: c2, jit: 0 });
      b.add(
        K.tube(
          [
            [0, HY + 0.13, 0.22],
            [0, HY + 0.12, 0.34],
            [0, HY - 0.08, 0.39],
            [0, HY - 0.3, 0.33]
          ],
          [0.05, 0.075, 0.065, 0.015],
          5
        ),
        { c: hd, c2: h, jit: 0.03 }
      );
      b.sym(sd =>
        b.add(K.cone(0.035, 0.12, 3), { p: [sd * 0.19, HY - 0.02, -0.07], r: [PI, 0, sd * 0.15], c: h, jit: 0 })
      );
    } else if (coif === 3) {
      // longs : un rideau jusqu'aux épaules, deux mèches devant
      b.add(K.cyl(0.215, 0.25, 0.42, 8, { open: true, arc: PI * 1.15, a0: -PI * 0.575 }), {
        p: [0, HY - 0.16, 0.03],
        c: hd,
        c2: h,
        jit: 0.03
      });
      b.sym(sd =>
        b.add(
          K.tube(
            [
              [sd * 0.19, HY + 0.08, -0.1],
              [sd * 0.215, HY - 0.1, -0.11],
              [sd * 0.19, HY - 0.3, -0.1]
            ],
            [0.05, 0.045, 0.012],
            4
          ),
          { c: hd, c2: h, jit: 0.03 }
        )
      );
    } else if (coif === 5) {
      // chignon : une boule haute, piquée d'une épingle d'or
      b.add(K.sph(0.105, 7, 5), { p: [0, HY + 0.23, 0.09], c: hd, c2: h, flat: false, jit: 0 });
      b.add(K.cyl(0.008, 0.008, 0.3, 4), { p: [0, HY + 0.24, 0.09], r: [0.3, 0, 1.1], c: OR, jit: 0 });
      b.add(K.oct(0.022), { p: [0.135, HY + 0.3, 0.075], c: c2, ch: 'g', jit: 0 });
    } else if (coif === 6) {
      // bouclés : une couronne de boucles
      const R = K.rng(31);
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * K.TAU,
          haut = i % 3 === 0,
          r = haut ? 0.1 : 0.2;
        if (!haut && Math.cos(a) < -0.55) continue; // pas de boucle devant les yeux
        b.add(K.ico(0.068 + R() * 0.02, 1), {
          p: [Math.sin(a) * r, HY + (haut ? 0.2 : 0.08 + R() * 0.07), 0.03 + Math.cos(a) * r],
          c: R() < 0.5 ? h : hd,
          flat: false,
          jit: 0
        });
      }
      b.add(K.ico(0.07, 1), { p: [0.05, HY + 0.17, -0.15], c: h, flat: false, jit: 0 });
      b.add(K.ico(0.06, 1), { p: [-0.07, HY + 0.18, -0.13], c: hd, flat: false, jit: 0 });
    } else if (coif === 8) {
      // couettes : deux couettes nouées sur les côtés
      b.sym(sd => {
        b.add(K.cyl(0.04, 0.04, 0.035, 6), { p: [sd * 0.225, HY + 0.07, 0.03], r: [0, 0, PI / 2], c: c2, jit: 0 });
        b.add(
          K.tube(
            [
              [sd * 0.24, HY + 0.07, 0.03],
              [sd * 0.34, HY + 0.04, 0.05],
              [sd * 0.36, HY - 0.14, 0.05],
              [sd * 0.32, HY - 0.27, 0.04]
            ],
            [0.04, 0.07, 0.06, 0.012],
            5
          ),
          { c: hd, c2: h, jit: 0.03 }
        );
      });
      b.add(K.box(0.2, 0.05, 0.03), { p: [0, HY + 0.13, -0.19], r: [-0.35, 0, 0], c: h, jit: 0.02 });
    } else if (coif === 9) {
      // bandeau : un bandeau de couleur, les cheveux en bataille au-dessus, les pans du nœud derrière
      b.add(K.cyl(HR + 0.03, HR + 0.032, 0.055, 9, { open: true }), {
        p: [0, HY + 0.125, 0.02],
        r: [0.3, 0, 0],
        c: c2,
        jit: 0
      });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * K.TAU;
        b.add(K.cone(0.06, 0.16, 4), {
          p: [Math.sin(a) * 0.1, HY + 0.24, 0.02 + Math.cos(a) * 0.1],
          r: [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5],
          c: i % 2 ? h : hd,
          jit: 0.03
        });
      }
      b.sym(sd =>
        b.add(K.box(0.045, 0.2, 0.012), { p: [sd * 0.04, HY - 0.03, 0.245], r: [0.25, 0, sd * 0.2], c: c2, jit: 0.02 })
      );
    }
  }
  MODELS['l4.perso'] = ctx => {
    const L = typeof L4_LOOK === 'object' ? L4_LOOK : null,
      pick = (T, i, d) => (L && T && T[i] ? T[i][1] : d),
      sk = pick(L && L.peaux, ctx.peau, 0xe8b98a),
      H = pick(L && L.cheveux, ctx.chev, 0x6a4a2c),
      P = ctx.pal && K.EL[ctx.pal] ? K.EL[ctx.pal] : null;
    let A = P ? P.main : pick(L && L.couleurs, ctx.c1, 0x3f8fd9),
      B = P ? P.light : pick(L && L.couleurs, ctx.c2, 0xe8b83a);
    if (K.hex(A) === K.hex(B)) B = K.mix(B, 0xffffff, 0.45);
    const AD = K.shade(A, 0.74),
      BD = K.shade(B, 0.78),
      coupe = ctx.coupe || 'tunique',
      sd0 = 9000,
      b = K.make(sd0),
      lL = K.make(sd0 + 1),
      lR = K.make(sd0 + 2),
      aL = K.make(sd0 + 3),
      aR = K.make(sd0 + 4),
      G = 1,
      ax = 0.25 * G + 0.07;
    let Lg = { jam: CUIRD, bot: CUIR },
      Ar = { man: A, main: sk };
    const ceinture = (c, boucle) => {
      anneau(b, 0.66, 0.218 * G, 0.222 * G, 0.065, c, { jit: 0 });
      if (boucle !== undefined)
        b.add(K.box(0.07, 0.07, 0.03), { p: [0, 0.66, -0.178 * G], c: boucle, ch: 's', jit: 0 });
    };
    if (coupe === 'toge') {
      // toge céleste : longue, drapée en travers, galons
      buste(b, G, AD, A);
      pan(b, G, 0.2, AD, A, 0.31);
      anneau(b, 0.22, 0.312 * G, 0.318 * G, 0.045, B, { jit: 0 });
      ceinture(B);
      b.add(K.box(0.13, 0.62, 0.05), { p: [0.02, 0.98, -0.158 * G], r: [0, 0, 0.5], c: B, c2: BD, jit: 0.03 });
      b.add(K.oct(0.05), { p: [-0.17 * G, 1.21, -0.14 * G], s: [1, 1, 0.6], c: OR, ch: 's', jit: 0 });
      Lg = { jam: sk, bot: 0xb58652, rev: B };
      Ar = { man: sk, man2: A, rev: B, main: sk };
    } else if (coupe === 'cuir') {
      // cuir de voyage : gilet de cuir, écharpe de couleur, baudrier, sacoche
      buste(b, G, CUIRD, CUIR);
      pan(b, G, 0.5, CUIRD, CUIR, 0.25);
      ceinture(CUIRD, B);
      b.add(K.box(0.055, 0.66, 0.04), { p: [0, 0.97, -0.165 * G], r: [0, 0, -0.62], c: CUIRD, jit: 0 });
      b.add(K.cyl(0.2, 0.23, 0.11, 7, { open: true }), { p: [0, 1.22, 0], s: [1, 1, 0.85], c: A, c2: AD, jit: 0.03 });
      b.add(K.box(0.09, 0.3, 0.04), { p: [0.1, 1.04, -0.185], r: [0, 0, -0.14], c: A, c2: AD, jit: 0.02 });
      b.add(K.box(0.14, 0.14, 0.08, 0.9, 0.9), { p: [0.24, 0.6, -0.03], c: CUIR, c2: 0x9a7a52, jit: 0.03 });
      b.add(K.oct(0.02), { p: [0.24, 0.62, -0.075], c: B, ch: 's', jit: 0 });
      Lg = { jam: AD, jam2: A, bot: CUIRD, rev: CUIR };
      Ar = { man: 0xe6dcc6, man2: 0xf3ecdc, rev: CUIR, main: CUIRD };
    } else if (coupe === 'robe') {
      // robe de mage : longue et large, col montant, étoiles sur l'ourlet, manches évasées
      buste(b, G, AD, A);
      pan(b, G, 0.1, K.shade(A, 0.6), A, 0.36);
      anneau(b, 0.115, 0.363 * G, 0.368 * G, 0.05, B, { jit: 0 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * K.TAU + 0.5;
        b.add(K.oct(0.03), {
          p: [Math.sin(a) * 0.34 * G, 0.2, Math.cos(a) * 0.34 * 0.82 * G],
          s: [1, 1, 0.5],
          c: B,
          ch: 'g',
          jit: 0
        });
      }
      ceinture(B, OR);
      b.add(K.cyl(0.25, 0.2, 0.16, 6, { open: true, a0: PI / 6 }), {
        p: [0, 1.27, 0.03],
        s: [1, 1, 0.85],
        c: A,
        c2: B,
        jit: 0.02
      });
      b.add(K.oct(0.045), { p: [0, 1.12, -0.17 * G], s: [1, 1.2, 0.5], c: B, ch: 'g', jit: 0 });
      Lg = { jam: K.shade(A, 0.5), bot: K.shade(A, 0.4) };
      Ar = { man: AD, man2: A, large: 0.085, rev: B, main: sk };
    } else if (coupe === 'armure') {
      // armure légère : plastron d'acier, tabard de couleur, épaulières, genouillères
      buste(b, G, 0x7e8891, ACIER);
      b.add(K.box(0.3 * G, 0.2, 0.05, 0.85, 1), { p: [0, 1.1, -0.17 * G], c: ACIER, c2: 0xd6dde3, ch: 's', jit: 0 });
      b.add(K.box(0.22 * G, 0.66, 0.035), { p: [0, 0.72, -0.19 * G], c: AD, c2: A, jit: 0.02 });
      b.add(K.oct(0.05), { p: [0, 0.9, -0.215 * G], s: [1, 1.2, 0.4], c: P ? P.glow : B, ch: P ? 'g' : 's', jit: 0 });
      pan(b, G, 0.46, AD, A, 0.26);
      ceinture(CUIRD, B);
      anneau(b, 1.25, 0.16, 0.2, 0.07, FER, { jit: 0, sz: 0.9 });
      Lg = { jam: 0x4a525a, bot: FER, rev: ACIER, genou: ACIER };
      Ar = { man: 0x4a525a, man2: 0x5a646d, rev: ACIER, main: FER, epaule: B, epCh: 's' };
    } else if (coupe === 'salopette') {
      // salopette de bâtisseur : bretelles, grande poche, un marteau à la ceinture
      buste(b, G, BD, B);
      b.add(K.box(0.3 * G, 0.34, 0.05), { p: [0, 0.86, -0.165 * G], c: AD, c2: A, jit: 0.02 });
      b.sym(sd =>
        b.add(K.box(0.05, 0.34, 0.04), { p: [sd * 0.1, 1.12, -0.16 * G], r: [0, 0, sd * 0.08], c: A, jit: 0 })
      );
      b.sym(sd => b.add(K.oct(0.022), { p: [sd * 0.11, 0.99, -0.195 * G], c: OR, ch: 's', jit: 0 }));
      b.add(K.box(0.15, 0.1, 0.03), { p: [0, 0.82, -0.195 * G], c: AD, jit: 0 });
      pan(b, G, 0.5, AD, A, 0.245);
      ceinture(CUIRD);
      b.add(K.cyl(0.016, 0.016, 0.26, 5), { p: [-0.25, 0.56, 0], c: K.PAL.wood, jit: 0 });
      b.add(K.box(0.07, 0.07, 0.14), { p: [-0.25, 0.44, 0], c: K.PAL.iron, c2: FER, jit: 0 });
      Lg = { jam: AD, jam2: A, bot: CUIRD };
      Ar = { man: BD, man2: B, rev: B, main: sk };
    } else if (coupe === 'fete') {
      // habit de fête : veste à revers, boutons d'or, écharpe en travers, rubans
      buste(b, G, AD, A);
      pan(b, G, 0.46, AD, A, 0.28);
      b.sym(sd =>
        b.add(K.box(0.1, 0.36, 0.035), {
          p: [sd * 0.085, 1.05, -0.172 * G],
          r: [0, 0, sd * 0.22],
          c: B,
          c2: BD,
          jit: 0
        })
      );
      for (let i = 0; i < 3; i++) b.add(K.oct(0.02), { p: [0, 0.78 + i * 0.11, -0.19 * G], c: OR, ch: 's', jit: 0 });
      ceinture(B, OR);
      b.add(K.box(0.06, 0.24, 0.02), { p: [0.2, 0.52, -0.06], r: [0, 0, 0.15], c: B, jit: 0.02 });
      b.add(K.box(0.05, 0.19, 0.02), { p: [0.25, 0.55, -0.03], r: [0, 0, 0.3], c: OR, jit: 0.02 });
      b.add(K.cyl(0.2, 0.22, 0.07, 6, { open: true, a0: PI / 6 }), {
        p: [0, 1.24, 0],
        s: [1, 1, 0.85],
        c: BLANC,
        jit: 0
      });
      Lg = { jam: 0x2c3350, bot: NOIR, rev: OR };
      Ar = { man: AD, man2: A, rev: B, main: BLANC, epaule: OR, epCh: 's' };
    } else if (coupe === 'givre') {
      // manteau de givre : long manteau, col et ourlet de fourrure blanche, cristaux
      const GA = K.mix(A, 0xcfeeff, 0.35);
      buste(b, G, K.shade(GA, 0.78), GA);
      pan(b, G, 0.24, K.shade(GA, 0.7), GA, 0.31);
      anneau(b, 0.26, 0.315 * G, 0.325 * G, 0.09, BLANC, { jit: 0.05 });
      b.add(K.cyl(0.24, 0.27, 0.14, 7, { open: true }), {
        p: [0, 1.24, 0.01],
        s: [1, 1, 0.88],
        c: BLANC,
        c2: 0xffffff,
        jit: 0.05
      });
      b.add(K.box(0.07, 0.9, 0.035), { p: [0, 0.74, -0.2 * G], c: BLANC, jit: 0.04 });
      for (let i = 0; i < 3; i++)
        b.add(K.oct(0.024), { p: [0.06, 0.8 + i * 0.13, -0.2 * G], s: [1, 1.5, 0.6], c: 0xcfeeff, ch: 'g', jit: 0 });
      ceinture(B);
      Lg = { jam: K.shade(GA, 0.55), bot: BLANC, rev: BLANC };
      Ar = { man: K.shade(GA, 0.8), man2: GA, rev: BLANC, main: B };
    } else {
      // tunique d'aventurier (et la cape du voyageur, qui la porte dessous) : tunique courte, col, ceinture à boucle
      buste(b, G, AD, A);
      pan(b, G, 0.47, AD, A, 0.27);
      anneau(b, 0.485, 0.272 * G, 0.276 * G, 0.04, B, { jit: 0 });
      ceinture(CUIRD, OR);
      b.add(K.cyl(0.19, 0.215, 0.07, 6, { open: true, a0: PI / 6 }), {
        p: [0, 1.235, 0],
        s: [1, 1, 0.84],
        c: B,
        jit: 0
      });
      b.add(
        K.prism(
          [
            [-0.07, 0],
            [0.07, 0],
            [0, 0.17]
          ],
          0.02
        ),
        { p: [0, 1.2, -0.168 * G], r: [-PI / 2, 0, 0], c: K.shade(A, 0.55), jit: 0 }
      );
      if (P) b.add(K.oct(0.04), { p: [0, 0.98, -0.185 * G], s: [1, 1.2, 0.5], c: P.glow, ch: 'g', jit: 0 });
      Lg = { jam: CUIRD, jam2: 0x5e4a36, bot: CUIR, rev: B };
      Ar = { man: AD, man2: A, rev: B, main: sk };
      if (coupe === 'cape') {
        // la cape : une agrafe d'or, un grand pan dans le dos, un col qui remonte
        b.add(
          K.prism(
            [
              [-0.24, 0],
              [0.24, 0],
              [0.36, 1.02],
              [0.12, 1.1],
              [-0.12, 1.1],
              [-0.36, 1.02]
            ],
            0.035
          ),
          { p: [0, 1.26, 0.2 * G], r: [PI / 2 - 0.13, 0, 0], c: B, c2: BD, jit: 0.04 }
        );
        b.add(K.cyl(0.24, 0.27, 0.1, 7, { open: true }), {
          p: [0, 1.25, 0.02],
          s: [1, 1, 0.9],
          c: BD,
          c2: B,
          jit: 0.02
        });
        b.add(K.oct(0.045), { p: [0, 1.2, -0.2 * G], s: [1, 1, 0.5], c: P ? P.glow : OR, ch: P ? 'g' : 's', jit: 0 });
      }
    }
    tete(b, sk, ctx.vis | 0);
    cheveux(b, ctx.coif | 0, H, B, sk);
    jambe(lL, -1, Lg);
    jambe(lR, 1, Lg);
    bras(aL, -1, ax, Ar);
    bras(aR, 1, ax, Ar);
    const an = ph => [{ k: 'rot', axis: 'x', amp: 0.5, sp: 6, ph }],
      parts = [
        { name: 'corps', b },
        { name: 'legL', b: lL, parent: 'corps', pivot: [-0.115, 0.62, 0], anim: an(0) },
        { name: 'legR', b: lR, parent: 'corps', pivot: [0.115, 0.62, 0], anim: an(PI) },
        { name: 'armL', b: aL, parent: 'corps', pivot: [-ax, 1.2, 0], anim: an(PI) },
        { name: 'armR', b: aR, parent: 'corps', pivot: [ax, 1.2, 0], anim: an(0) }
      ];
    if (ctx.titre) {
      // l'emblème de maître : une étoile à huit pointes dans un anneau, qui tourne au-dessus de la tête
      const e = K.make(sd0 + 5),
        c = ctx.titre;
      e.add(K.oct(0.085), { p: [0, 2.06, 0], s: [1, 1.5, 1], c, c2: 0xffffff, ch: 'g', jit: 0 });
      e.add(K.oct(0.06), { p: [0, 2.06, 0], r: [0, PI / 4, 0], s: [1.9, 0.5, 1.9], c, ch: 'g', jit: 0 });
      e.add(K.torus(0.2, 0.014, 4, 16), { p: [0, 2.06, 0], r: [PI / 2, 0, 0], c: OR, c2: ORD, ch: 'g', jit: 0 });
      for (let i = 0; i < 4; i++)
        e.add(K.oct(0.024), {
          p: [Math.sin((i * PI) / 2) * 0.2, 2.06, Math.cos((i * PI) / 2) * 0.2],
          c: 0xffffff,
          ch: 'g',
          jit: 0
        });
      parts.push({
        name: 'titre',
        b: e,
        parent: 'corps',
        pivot: [0, 2.06, 0],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 1.4 },
          { k: 'pos', axis: 'y', amp: 0.035, sp: 2.1 }
        ]
      });
    }
    return { parts, bake: { ground: 0.1, groundH: 0.3 }, h: 1.7, r: 0.35 };
  };
  // le socle de ma statue : trois marches rondes de pierre claire, un liseré d'or, une plaque
  MODELS['l4.socle'] = ctx => {
    const b = K.make(9100),
      h = +ctx.h || 0.7,
      P = K.PAL;
    b.add(K.cyl(1.25, 1.35, h * 0.3, 10), { p: [0, h * 0.15, 0], c: P.stoneD, c2: P.stone, jit: 0.04 });
    b.add(K.cyl(0.98, 1.05, h * 0.35, 10), { p: [0, h * 0.475, 0], c: P.stone, c2: P.stoneL, jit: 0.04 });
    b.add(K.cyl(0.8, 0.84, h * 0.35, 10), { p: [0, h * 0.825, 0], c: P.stoneL, c2: 0xd9dde2, jit: 0.03 });
    b.add(K.cyl(0.86, 0.86, 0.035, 10, { open: true }), { p: [0, h * 0.66, 0], c: OR, ch: 's', jit: 0 });
    b.add(K.box(0.5, 0.16, 0.03), { p: [0, h * 0.46, -1.02], r: [-0.12, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
    return b;
  };
}
// (V22.22, la promenade) mes bras à la première personne : les couleurs des manches et de la main du modèle l4.perso (même palette, même tableau par coupe :
// à garder d'accord avec les « Ar = » de MODELS['l4.perso'] plus haut). Rend { man, man2, main, sk } (0xrrggbb).
function l4Bras(ctx) {
  const L = L4_LOOK,
    pick = (T, i, d) => (T && T[i] ? T[i][1] : d),
    sk = pick(L.peaux, ctx.peau, 0xe8b98a),
    P = ctx.pal && K.EL[ctx.pal] ? K.EL[ctx.pal] : null;
  let A = P ? P.main : pick(L.couleurs, ctx.c1, 0x3f8fd9),
    B = P ? P.light : pick(L.couleurs, ctx.c2, 0xe8b83a);
  if (K.hex(A) === K.hex(B)) B = K.mix(B, 0xffffff, 0.45);
  const AD = K.shade(A, 0.74),
    BD = K.shade(B, 0.78),
    c = ctx.coupe || 'tunique',
    GA = K.mix(A, 0xcfeeff, 0.35),
    T = {
      toge: { man: sk, man2: A, main: sk },
      cuir: { man: 0xe6dcc6, man2: 0xf3ecdc, main: 0x7a5a3a },
      robe: { man: AD, man2: A, main: sk },
      armure: { man: 0x4a525a, man2: 0x5a646d, main: K.PAL.ironL },
      salopette: { man: BD, man2: B, main: sk },
      fete: { man: AD, man2: A, main: 0xf4f1e8 },
      givre: { man: K.shade(GA, 0.8), man2: GA, main: B }
    },
    r = T[c] || { man: AD, man2: A, main: sk };
  return Object.assign({ sk }, r);
}
