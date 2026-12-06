// =====================================================================================================================
// GG (hero.gg) : la fiche F3XXSF, envoyée par Frédéric le 06/12 (« Faire en 3D… »), d'après le dessin au crayon de son ami
// (divers/fiche-F3XXSF-gg.png) : un guerrier en armure, casque à deux cornes, visière à fente, grandes épaulières en pointe,
// plastron aux pointes en V, brassards, gantelets évasés, ceinture et tassettes.
// Choix validés sur les croquis du 06/12 : armure blanc et or, sous-couche bleu nuit ; ≈ 2,2 m (pieds → haut du casque) ;
// il flotte à 20 cm du sol, respire (il monte et descend doucement) et ses yeux pulsent ; épaulières rigides.
// Fait pour devenir un héros jouable (même interface que braise.js et roc.js) : origine au sol sous lui, regarde vers −Z ;
// pièces body, armL, armR (pivots aux épaules), puis lueur (le halo des yeux, qui pulse : seulement pour l'Atelier).
// Recette : jambes (les premiers objets de body : jambe droite x > 0, puis la gauche), mainD (tout le bras droit : il ne tient rien),
// labelY, pas (il glisse : ses jambes bougent à peine), et deux infos pour son entrée dans le jeu : vol (hauteur sous ses pieds)
// et hancheY (hauteur de ses hanches, pour le pivot des jambes).
// ctx.el : l'élément choisi colore seulement les yeux et les quatre gemmes (torse, ceinture, avant-bras) ; sans élément
// (ou neutre) : bleu ciel. L'armure reste blanc et or. ctx.arme : bras droits le long du corps (il n'a ni bouclier ni magie au poing).
// =====================================================================================================================
{
  const { PAL } = K,
    PI = Math.PI,
    VOL = 0.2,
    BL = 0xf4f0e6,
    BL_D = 0xd9d1c1,
    BL_L = 0xfffdf8,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    SOUS = 0x3c4358,
    SOUS_D = 0x2b3042;
  // l'accent (yeux, gemmes) : l'élément choisi, sinon bleu ciel
  const accent = el => {
    const E = el && el !== 'neutre' && K.EL[el];
    return E ? { c: E.main, g: E.glow, l: E.light } : { c: 0x6fcff8, g: 0xe4f7ff, l: 0xb8ecff };
  };
  // plaque : polygone [[x, y], …] dans le plan de face, épaisseur ep vers l'avant (−Z) à partir de o.p (comme roc.js)
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0], s: o.s || 1 }, b =>
      b.add(K.prism(pts, ep, { taper: o.taper }), {
        r: [-PI / 2, 0, 0],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit === undefined ? 0.03 : o.jit
      })
    );
  // un polygone de face symétrique : la moitié droite (de haut en bas, x ≥ 0) → le polygone entier
  const miroir = D => {
    const R = D.filter(p => p[0] > 0),
      L = R.map(p => [-p[0], p[1]]).reverse(),
      bas = D.filter(p => p[0] === 0 && p[1] < 0);
    return [...R, ...bas, ...L];
  };
  // vecteurs
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // un solide fait de triangles : chacun est tourné pour regarder à l'opposé de son point intérieur o
  const solide = T => {
    const v = [];
    for (const [a, b, c, o] of T) {
      const n = cr(sub(b, a), sub(c, a)),
        m = [(a[0] + b[0] + c[0]) / 3 - o[0], (a[1] + b[1] + c[1]) / 3 - o[1], (a[2] + b[2] + c[2]) / 3 - o[2]];
      if (dot(n, n) < 1e-14) continue;
      if (dot(n, m) >= 0) v.push(...a, ...b, ...c);
      else v.push(...a, ...c, ...b);
    }
    return { v, n: null };
  };
  const bez = (a, c, b, u) => [
    (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0],
    (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]
  ];
  // l'épaulière en pointe (côté sd) : une lame à section en losange, épaisse sur l'épaule, fine à la pointe ;
  // bord du haut en arc, bord du bas presque droit, la pointe un peu tirée vers l'arrière. Renvoie la forme et ses deux bords.
  const lame = sd => {
    const N = 8,
      A = [0.27, 1.82],
      CA = [0.63, 2.01],
      TIP = [0.95, 1.8],
      B = [0.47, 1.57],
      CB = [0.69, 1.69],
      haut = [],
      bas = [],
      av = [],
      ar = [],
      mil = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N,
        t = bez(A, CA, TIP, u),
        m = bez(B, CB, TIP, u),
        z = 0.07 * u * u,
        d = 0.15 * Math.pow(1 - u, 0.85) + 0.008,
        my = (t[1] + m[1]) / 2 + 0.015 * (1 - u),
        mx = (t[0] + m[0]) / 2;
      haut.push([sd * t[0], t[1], z]);
      bas.push([sd * m[0], m[1], z]);
      av.push([sd * mx, my, z - d]);
      ar.push([sd * mx, my, z + d]);
      mil.push([sd * mx, my, z]);
    }
    const T = [];
    for (let k = 0; k < N; k++) {
      const o = mil[k];
      for (const [P, Q] of [
        [haut, av],
        [av, bas],
        [bas, ar],
        [ar, haut]
      ]) {
        T.push([P[k], P[k + 1], Q[k + 1], o], [P[k], Q[k + 1], Q[k], o]);
      }
    }
    // le bout côté cou
    T.push([haut[0], av[0], bas[0], mil[1]], [haut[0], bas[0], ar[0], mil[1]]);
    return { forme: solide(T), haut, bas };
  };

  MODELS['hero.gg'] = ctx => {
    const A = accent(ctx && ctx.el),
      arme = !!(ctx && ctx.arme && ctx.arme !== '0'),
      b = K.make(3301),
      aL = K.make(3302),
      aR = K.make(3303),
      lu = K.make(3304);
    const gemme = (bb, p, r, o = {}) =>
      bb.add(K.oct(r), { p, r: o.r, s: o.s || [0.8, 1.2, 0.55], c: A.c, c2: A.g, ch: 'g', jit: 0 });
    // --- jambes (les premiers objets de body) : soleret pointu (pointe d'or vers le bas : il flotte), grève, galon d'or,
    // genouillère et son disque d'or, cuisse de la sous-couche, cuissard blanc
    b.sym(sd => {
      const x = sd * 0.165;
      b.add(K.box(0.13, 0.13, 0.22, 0.8, 0.75), { p: [x, VOL + 0.1, -0.01], r: [-0.25, 0, 0], c: BL_D, c2: BL });
      b.add(K.cone(0.062, 0.17, 4), { p: [x, VOL + 0.04, -0.17], r: [-PI / 2 - 0.55, PI / 4, 0], c: OR_D, c2: OR, ch: 's' });
      b.add(K.cyl(0.088, 0.064, 0.42, 8), { p: [x, VOL + 0.39, 0], c: BL_D, c2: BL });
      b.add(K.cyl(0.095, 0.095, 0.04, 8), { p: [x, VOL + 0.6, 0], c: OR, ch: 's' });
      b.add(K.ico(0.082, 0), { p: [x, VOL + 0.655, -0.035], s: [1, 0.95, 0.9], c: BL, c2: BL_L });
      b.add(K.cyl(0.042, 0.042, 0.02, 8), { p: [x, VOL + 0.655, -0.11], r: [PI / 2, 0, 0], c: OR, ch: 's' });
      b.add(K.cyl(0.108, 0.088, 0.44, 8), { p: [x, VOL + 0.88, 0], c: SOUS_D, c2: SOUS });
      b.add(K.box(0.17, 0.3, 0.07, 0.85, 1), { p: [x, VOL + 0.9, -0.08], r: [0.06, 0, 0], c: BL_D, c2: BL });
    });
    const jambes = b.items.length;
    // --- bassin : sous-couche, tassettes en jupe (ourlet d'or), plaque de devant et son triangle d'or
    b.add(K.cyl(0.26, 0.25, 0.22, 8), { p: [0, VOL + 1.12, 0], s: [1, 1, 0.75], c: SOUS_D });
    b.add(K.cyl(0.285, 0.37, 0.25, 8), { p: [0, VOL + 1.07, 0], s: [1, 1, 0.7], c: BL_D, c2: BL });
    b.add(K.cyl(0.374, 0.378, 0.03, 8), { p: [0, VOL + 0.955, 0], s: [1, 1, 0.71], c: OR, ch: 's' });
    plaque(
      b,
      [
        [-0.09, 0],
        [0.09, 0],
        [0.07, -0.24],
        [0, -0.29],
        [-0.07, -0.24]
      ],
      0.03,
      { p: [0, VOL + 1.19, -0.235], r: [0.1, 0, 0], c: BL, c2: BL_L }
    );
    plaque(
      b,
      [
        [-0.04, 0],
        [0.04, 0],
        [0, -0.09]
      ],
      0.012,
      { p: [0, VOL + 1.07, -0.258], r: [0.1, 0, 0], c: OR, ch: 's' }
    );
    // --- ventre : sous-couche et trois rangs de plaques
    b.add(K.cyl(0.25, 0.28, 0.3, 8), { p: [0, VOL + 1.34, 0], s: [1, 1, 0.72], c: SOUS_D, c2: SOUS });
    b.sym(sd => {
      [1.43, 1.36, 1.29].forEach((y, i) =>
        b.add(K.box(0.15, 0.06, 0.04, 0.92, 1), { p: [sd * 0.085, VOL + y, -0.19 - 0.004 * i], c: BL_D, c2: BL })
      );
    });
    // --- ceinture d'or, boucle blanche et sa gemme
    b.add(K.cyl(0.33, 0.33, 0.075, 8), { p: [0, VOL + 1.205, 0], s: [1, 1, 0.72], c: OR_D, c2: OR, ch: 's' });
    b.add(K.box(0.15, 0.12, 0.04), { p: [0, VOL + 1.205, -0.245], c: BL, c2: BL_L });
    gemme(b, [0, VOL + 1.205, -0.27], 0.04);
    // --- le plastron : le bloc du torse (contour du dessin, pointes en V en bas), la plaque de devant biseautée,
    // le galon d'or des pectoraux, l'arête du milieu et la gemme ; derrière : la plaque du dos, son arête et deux galons
    const TORSE = miroir([
      [0, 0.19],
      [0.295, 0.19],
      [0.42, 0.125],
      [0.395, -0.085],
      [0.29, -0.19],
      [0.19, -0.12],
      [0.04, -0.228],
      [0, -0.184]
    ]);
    plaque(b, TORSE, 0.36, { p: [0, VOL + 1.64, 0.17], c: BL_D, c2: BL });
    plaque(b, TORSE, 0.05, { p: [0, VOL + 1.64, -0.19], s: [0.95, 0.95, 1], taper: 0.88, c: BL, c2: BL_L });
    b.add(K.box(0.74, 0.024, 0.03), { p: [0, VOL + 1.65, -0.226], c: OR, ch: 's' });
    b.add(K.box(0.016, 0.33, 0.012), { p: [0, VOL + 1.63, -0.232], c: BL_D });
    gemme(b, [0, VOL + 1.65, -0.25], 0.055, { s: [0.9, 1.15, 0.6] });
    plaque(b, TORSE, 0.04, { p: [0, VOL + 1.64, 0.21], s: [0.92, 0.92, 1], c: BL_D, c2: BL });
    b.add(K.box(0.06, 0.32, 0.04), { p: [0, VOL + 1.64, 0.225], c: BL_D, c2: BL });
    [1.69, 1.58].forEach(y => b.add(K.box(0.6, 0.022, 0.02), { p: [0, VOL + y, 0.222], c: OR_D, ch: 's' }));
    // --- col montant, ses deux rabats d'or, le cou
    b.add(K.cyl(0.19, 0.245, 0.14, 8), { p: [0, VOL + 1.87, 0], s: [1, 1, 0.88], c: BL_D, c2: BL });
    b.sym(sd =>
      b.add(K.box(0.08, 0.15, 0.13, 1, 0.6), { p: [sd * 0.17, VOL + 1.93, -0.07], r: [0, sd * 0.35, -sd * 0.28], c: OR_D, c2: OR, ch: 's' })
    );
    b.add(K.cyl(0.085, 0.095, 0.1, 8), { p: [0, VOL + 1.95, 0], c: SOUS_D });
    // --- le casque : bas du casque, dôme, bandeau d'or, crête d'or, visière sombre, nez-de-garde, yeux, mentonnière en V
    b.add(K.cyl(0.165, 0.15, 0.13, 8), { p: [0, VOL + 1.985, 0], s: [1, 1, 1.08], c: BL_D, c2: BL });
    b.add(K.dome(0.166, 8, 4), { p: [0, VOL + 2.05, 0], s: [1, 0.92, 1.08], c: BL, c2: BL_L });
    b.add(K.cyl(0.173, 0.173, 0.03, 8), { p: [0, VOL + 2.05, 0], s: [1, 1, 1.09], c: OR, ch: 's' });
    b.add(K.tube(K.curve([[0, 2.06, -0.17], [0, 2.17, -0.12], [0, 2.212, 0], [0, 2.17, 0.12], [0, 2.07, 0.17]].map(p => [p[0], p[1] + VOL, p[2]]), 8), 0.02, 5), {
      c: OR,
      ch: 's'
    });
    plaque(
      b,
      [
        [-0.12, 0],
        [0.12, 0],
        [0.1, -0.07],
        [0.04, -0.1],
        [0, -0.13],
        [-0.04, -0.1],
        [-0.1, -0.07]
      ],
      0.03,
      { p: [0, VOL + 2.035, -0.168], c: SOUS_D, jit: 0 }
    );
    b.add(K.box(0.032, 0.12, 0.03), { p: [0, VOL + 1.98, -0.2], c: BL, c2: BL_L });
    b.sym(sd => b.add(K.box(0.072, 0.024, 0.02), { p: [sd * 0.057, VOL + 2.005, -0.2], r: [0, 0, sd * 0.13], c: K.mix(A.c, A.g, 0.45), ch: 'g', jit: 0 }));
    plaque(
      b,
      [
        [-0.15, 0],
        [-0.1, 0],
        [-0.04, -0.03],
        [0, -0.06],
        [0.04, -0.03],
        [0.1, 0],
        [0.15, 0],
        [0.11, -0.08],
        [0, -0.135],
        [-0.11, -0.08]
      ],
      0.08,
      { p: [0, VOL + 1.965, -0.11], c: BL_D, c2: BL }
    );
    // --- les cornes d'or : elles partent des côtés du casque, vers l'extérieur puis vers le haut
    b.sym(sd => {
      const P = K.curve([[sd * 0.13, 2.1, 0], [sd * 0.24, 2.11, 0], [sd * 0.31, 2.19, 0.02], [sd * 0.305, 2.33, 0.045]].map(p => [p[0], p[1] + VOL, p[2]]), 8);
      b.add(K.tube(P, P.map((_, i) => 0.055 * (1 - i / (P.length - 1)) + 0.001), 6), { c: OR_D, c2: OR, ch: 's' });
    });
    // --- les grandes épaulières en pointe (dans body : elles ne suivent pas le balancement des bras), leurs deux bords d'or
    b.sym(sd => {
      const L = lame(sd),
        up = p => [p[0], p[1] + VOL, p[2]];
      b.add(L.forme, { p: [0, VOL, 0], c: BL_D, c2: BL_L, jit: 0.035 });
      for (const bord of [L.haut, L.bas])
        b.add(K.tube(bord.map(up), bord.map((_, i) => 0.024 * (1 - i / bord.length) + 0.006), 4), { c: OR, ch: 's' });
    });
    // --- bras (pièces animées) : épaule ronde, bras de la sous-couche, brassard blanc à deux anneaux d'or, coude,
    // gantelet évasé (rebord d'or en anneau, gemme dehors-devant, poignet d'or), poing ganté et son galon d'or
    const bras = (a, sd) => {
      const ex = arme ? 0.47 : 0.5,
        G = [sd * (arme ? 0.475 : 0.51), VOL + 1.1, arme ? 0 : -0.01],
        H = [sd * (arme ? 0.48 : 0.53), VOL + 0.86, arme ? 0 : -0.02],
        rz = arme ? sd * 0.02 : sd * 0.07;
      a.add(K.ico(0.12, 1), { p: [sd * 0.44, VOL + 1.7, 0], c: BL_D, c2: BL });
      a.add(K.tube([[sd * 0.45, VOL + 1.66, 0], [sd * ex, VOL + 1.32, 0]], [0.075, 0.07], 6), { c: SOUS_D, c2: SOUS });
      a.add(K.cyl(0.092, 0.088, 0.13, 8), { p: [sd * 0.468, VOL + 1.52, 0], r: [0, 0, sd * 0.08], c: BL_D, c2: BL });
      [1.565, 1.48].forEach(y => a.add(K.cyl(0.096, 0.096, 0.018, 8), { p: [sd * (0.46 + (1.6 - y) * 0.08), VOL + y, 0], r: [0, 0, sd * 0.08], c: OR, ch: 's' }));
      a.add(K.ico(0.07, 0), { p: [sd * ex, VOL + 1.3, 0], c: BL, c2: BL_L });
      a.group({ p: G, r: [0, 0, rz] }, a => {
        a.add(K.cyl(0.118, 0.064, 0.32, 8), { c: BL_D, c2: BL });
        a.add(K.torus(0.112, 0.02, 4, 10), { p: [0, 0.155, 0], r: [PI / 2, 0, 0], c: OR, ch: 's' });
        a.add(K.cyl(0.07, 0.07, 0.03, 8), { p: [0, -0.15, 0], c: OR_D, ch: 's' });
        gemme(a, [sd * 0.058, 0.02, -0.075], 0.036, { r: [0, -sd * 0.65, 0] });
      });
      a.group({ p: H, r: [0, 0, rz] }, a => {
        a.add(K.box(0.12, 0.14, 0.13, 0.85, 0.85), { c: BL_D, c2: BL });
        a.add(K.box(0.126, 0.035, 0.05), { p: [0, 0.03, -0.055], c: OR, ch: 's' });
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    const mainD = aR.items.length;
    // --- le halo des yeux (pièce animée : il pulse) : lueur additive de l'élément
    lu.sym(sd => lu.add(K.oct(0.05), { p: [sd * 0.057, VOL + 2.005, -0.215], s: [1.6, 0.55, 0.3], c: K.mix(A.c, A.l, 0.3), ch: 'x', jit: 0 }));
    const souffle = { k: 'pos', axis: 'y', amp: 0.035, sp: 1.7 };
    const parts = [
      { name: 'body', b, anim: [souffle] },
      { name: 'armL', b: aL, parent: 'body', pivot: [-0.43, VOL + 1.7, 0], anim: [{ k: 'rot', axis: 'x', amp: 0.07, sp: 1.7, ph: 0.6 }] },
      { name: 'armR', b: aR, parent: 'body', pivot: [0.43, VOL + 1.7, 0], anim: [{ k: 'rot', axis: 'x', amp: 0.07, sp: 1.7, ph: 0.6 + PI }] },
      {
        name: 'lueur',
        b: lu,
        parent: 'body',
        pivot: [0, VOL + 2.005, -0.215],
        anim: ['x', 'y', 'z'].map(axis => ({ k: 'scl', axis, amp: 0.35, sp: 3.4 }))
      }
    ];
    return {
      parts,
      bake: { ground: 0, map: { s: 'm' } },
      scale: 1,
      labelY: VOL + 2.6,
      jambes,
      pas: 0.25,
      mainD,
      vol: VOL,
      hancheY: VOL + 1.1
    };
  };
  MODELS['hero.gg'].nom = 'Gg';
  MODELS['hero.gg'].court = 'Gg';
  // un héros dans l'Atelier : réglages Élément et Armé (02-catalogue.js) ; sans élément choisi, bleu ciel
  MODELS['hero.gg'].heros = true;
  MODELS['hero.gg'].el0 = 'neutre';
  MODELS['hero.gg'].az = 205;
  MODELS['hero.gg'].cel = true;
  // d'où il vient (LISEZMOI § 2, points 6 à 8) : la fiche F3XXSF, dessinée dans l'appli
  MODELS['hero.gg'].fiche = 'F3XXSF';
  MODELS['hero.gg'].origine = { de: 'app', dessin: 'divers/fiche-F3XXSF-gg.png' };
  MODELS['hero.gg'].categorie = 'Créatures';
}
