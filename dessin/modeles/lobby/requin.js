// =====================================================================================================================
// LE REQUIN D'EAU (requin.eau) : créature d'essai du dessinateur, d'après son croquis « Type eau » du 29/11
// (vue de face, de trois-quarts et de profil : dessin/images/divers/requin-eau-croquis.jpg). Ce n'est pas une entité du jeu.
// Un requin dressé sur sa queue fourchue (elle lui sert de pieds), grosse tête en bloc qui regarde devant (+Z),
// gueule ouverte aux dents en zigzag, yeux en amande plissés de colère, cicatrice cousue de chaque côté de la tête,
// aileron sur le crâne, nageoire de nuque, grandes nageoires pectorales comme des ailes (elles battent doucement).
// Environ 2,45 m de haut avec l'aileron (le joueur : 1,70 m). Couleurs de l'eau (K.EL.eau).
// Fait pour le mode Retoucher : peu de pièces, chacune avec de vrais points (anneaux de 6 à 8 points),
// les pièces de gauche et de droite en miroir exact (le bouton Miroir les retrouve).
// =====================================================================================================================
{
  // petits calculs de vecteurs
  const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vSc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vN = a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const moy = L => vSc(L.reduce(vAdd, [0, 0, 0]), 1 / L.length);
  // une forme libre : des triangles [a, b, c, dehors] en coordonnées du modèle, ramenés autour de l'ancre o ;
  // chaque triangle est retourné s'il le faut pour regarder vers « dehors » ; les triangles plats sont oubliés
  const forme = (o, T) => {
    const v = [];
    for (const t of T) {
      let a = t[0],
        b = t[1],
        c = t[2];
      const n = vX(vSub(b, a), vSub(c, a));
      if (Math.hypot(n[0], n[1], n[2]) < 1e-9) continue;
      if (vDot(n, t[3]) < 0) {
        const q = b;
        b = c;
        c = q;
      }
      for (const p of [a, b, c]) v.push(p[0] - o[0], p[1] - o[1], p[2] - o[2]);
    }
    return { v, n: null };
  };
  // enveloppe : des anneaux convexes de points (même nombre, même sens), fermée aux deux bouts. Renvoie [ancre, forme]
  const enveloppe = R => {
    const C = R.map(moy),
      o = moy(C),
      T = [],
      n = R[0].length;
    for (let i = 0; i < R.length - 1; i++) {
      const m = vSc(vAdd(C[i], C[i + 1]), 0.5);
      for (let k = 0; k < n; k++) {
        const a = R[i][k],
          b = R[i][(k + 1) % n],
          c = R[i + 1][(k + 1) % n],
          d = R[i + 1][k];
        T.push([a, b, c, vSub(moy([a, b, c]), m)], [a, c, d, vSub(moy([a, c, d]), m)]);
      }
    }
    for (const q of [
      [0, 1],
      [R.length - 1, R.length - 2]
    ]) {
      const A = R[q[0]],
        dir = vSub(C[q[0]], C[q[1]]);
      for (let k = 1; k < n - 1; k++) T.push([A[0], A[k], A[k + 1], dir]);
    }
    return [o, forme(o, T)];
  };
  // lame : un contour P (en étoile autour du centre c), épais de e[i] à chaque point et de ec au centre, l'épaisseur
  // portée par la normale N. Sert aux nageoires (tranchantes au bord) et aux yeux (bombés). Renvoie [ancre, forme]
  const lame = (P, e, c, ec, N) => {
    N = vN(N);
    const h = (p, t, s) => vAdd(p, vSc(N, (s * t) / 2)),
      T = [],
      n = P.length,
      c1 = h(c, ec, 1),
      c2 = h(c, ec, -1),
      Nm = vSc(N, -1);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a1 = h(P[i], e[i], 1),
        b1 = h(P[j], e[j], 1),
        a2 = h(P[i], e[i], -1),
        b2 = h(P[j], e[j], -1),
        dh = vSub(moy([P[i], P[j]]), c);
      T.push([c1, a1, b1, N], [c2, b2, a2, Nm], [a1, b1, b2, dh], [a1, b2, a2, dh]);
    }
    return [c, forme(c, T)];
  };
  // un contour (u, v) posé dans le plan d'axes U et V autour du point A
  const plan = (A, U, V, L) => L.map(q => vAdd(A, vAdd(vSc(U, q[0]), vSc(V, q[1]))));
  // rangée de dents en zigzag le long du chemin L (de la gauche de la gueule, par l'avant, vers la droite) :
  // n dents de largeur égale, hautes de h, pointées vers dir (bas ou haut) ; dec = décalage d'une demi-dent (rangée du bas)
  const dents = (L, n, h, dir, dec) => {
    const S = [0];
    for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(...vSub(L[i], L[i - 1])));
    const tot = S[S.length - 1],
      w = tot / (n + 0.5),
      at = s => {
        let i = 1;
        while (i < L.length - 1 && S[i] < s) i++;
        const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1);
        return vAdd(L[i - 1], vSc(vSub(L[i], L[i - 1]), t));
      },
      T = [];
    for (let k = 0; k < n; k++) {
      const s0 = (k + dec) * w,
        A = at(s0 + w * 0.06),
        B = at(s0 + w * 0.94),
        M = at(s0 + w / 2),
        dans = vN(vX([0, 1, 0], vSub(B, A))),
        C = vAdd(M, vSc(dans, 0.05)),
        D = vAdd(vAdd(M, vSc(dir, h)), vSc(dans, 0.012)),
        G = moy([A, B, C, D]);
      for (const f of [
        [A, B, D],
        [B, C, D],
        [C, A, D],
        [A, C, B]
      ])
        T.push([f[0], f[1], f[2], vSub(moy(f), G)]);
    }
    const o = moy(L);
    return [o, forme(o, T)];
  };
  // anneau à 8 points autour de l'axe Y (faces plates devant, derrière et sur les côtés)
  const anneauY = (y, cz, rx, rz) =>
    [0, 1, 2, 3, 4, 5, 6, 7].map(k => {
      const a = ((k + 0.5) / 8) * Math.PI * 2;
      return [rx * Math.sin(a), y, cz + rz * Math.cos(a)];
    });
  // anneau de la tête à 8 points, à la profondeur z : dessus plat, côtés, dessous plat
  const anneauT = (z, q) => [
    [q[0], q[1], z],
    [q[2], q[3], z],
    [q[4], q[5], z],
    [q[6], q[7], z],
    [-q[6], q[7], z],
    [-q[4], q[5], z],
    [-q[2], q[3], z],
    [-q[0], q[1], z]
  ];
  // anneau de la mâchoire à 6 points : bord du haut (plat), joue, menton
  const anneauM = (z, q) => [
    [q[0], q[1], z],
    [q[2], q[3], z],
    [q[4], q[5], z],
    [-q[4], q[5], z],
    [-q[2], q[3], z],
    [-q[0], q[1], z]
  ];
  // une pièce [ancre, forme] posée dans le constructeur b
  const poser = (b, af, o) => b.add(af[1], Object.assign({ p: af[0] }, o));

  MODELS['requin.eau'] = ctx => {
    const P = K.EL[ctx.el] || K.EL.eau,
      PAL = K.PAL,
      B = K.make(77),
      NG = K.make(78),
      ND = K.make(79);
    const peau = K.mix(P.main, P.dark, 0.22),
      dos = K.mix(P.main, P.dark, 0.55),
      ventre = K.mix(P.light, P.glow, 0.35),
      nageoire = K.mix(P.dark, P.main, 0.45);

    // --- le corps : un tronc dressé, large sous la tête, fin vers la queue
    const corps = [
      anneauY(0.26, -0.16, 0.12, 0.11),
      anneauY(0.55, -0.14, 0.22, 0.2),
      anneauY(0.88, -0.1, 0.32, 0.29),
      anneauY(1.18, -0.06, 0.38, 0.34),
      anneauY(1.42, -0.06, 0.3, 0.28)
    ];
    poser(B, enveloppe(corps), {
      c: K.mix(P.dark, P.main, 0.5),
      c2: peau,
      jit: 0.04
    });
    // le ventre clair, un peu en avant du tronc
    poser(
      B,
      enveloppe(
        [
          [0.34, -0.15, 0.13, 0.12],
          [0.55, -0.14, 0.2, 0.2],
          [0.88, -0.1, 0.29, 0.29],
          [1.12, -0.07, 0.3, 0.32]
        ].map(q => anneauY(q[0], q[1] + q[3] * 0.34, q[2] * 0.62, q[3] * 0.72))
      ),
      { c: P.light, c2: ventre, jit: 0.03 }
    );

    // --- la tête : un gros bloc, museau plat devant, coins avant taillés (les yeux y sont posés)
    const tete = [
      anneauT(-0.52, [0.12, 1.74, 0.26, 1.58, 0.27, 1.32, 0.16, 1.16]),
      anneauT(-0.25, [0.18, 1.92, 0.42, 1.74, 0.42, 1.36, 0.26, 1.18]),
      anneauT(0.2, [0.19, 1.98, 0.45, 1.78, 0.44, 1.48, 0.38, 1.42]),
      anneauT(0.58, [0.18, 1.93, 0.44, 1.78, 0.43, 1.47, 0.38, 1.42]),
      anneauT(0.8, [0.1, 1.84, 0.19, 1.78, 0.22, 1.46, 0.22, 1.42])
    ];
    poser(B, enveloppe(tete), { c: peau, c2: dos, jit: 0.04 });
    // la mâchoire du bas, claire, en V sous la gueule (le menton pointe vers le bas)
    poser(
      B,
      enveloppe([
        anneauM(-0.02, [0.4, 1.3, 0.33, 1.19, 0.14, 1.1]),
        anneauM(0.55, [0.41, 1.27, 0.32, 1.12, 0.12, 1.01]),
        anneauM(0.79, [0.22, 1.27, 0.18, 1.14, 0.07, 1.07])
      ]),
      { c: P.light, c2: ventre, jit: 0.03 }
    );
    // le fond de la gueule, sombre
    const fond = (z, w) => [
      [w, 1.45, z],
      [w, 1.26, z],
      [-w, 1.26, z],
      [-w, 1.45, z]
    ];
    poser(B, enveloppe([fond(-0.02, 0.35), fond(0.56, 0.355), fond(0.75, 0.2)]), {
      c: K.mix(PAL.clothD, P.deep, 0.45),
      jit: 0.02
    });
    // les dents en zigzag : rangée du haut (pointes en bas), rangée du bas (pointes en haut), décalées d'une demi-dent
    const gueule = (y0, y1, xc) => [
      [-0.36, y0, 0.16],
      [-0.365, y1, 0.56],
      [-xc, y1, 0.765],
      [xc, y1, 0.765],
      [0.365, y1, 0.56],
      [0.36, y0, 0.16]
    ];
    poser(B, dents(gueule(1.4, 1.42, 0.2), 15, 0.15, [0, -1, 0], 0), {
      c: PAL.white,
      jit: 0.02
    });
    poser(B, dents(gueule(1.28, 1.26, 0.19), 15, 0.14, [0, 1, 0], 0.5), {
      c: PAL.white,
      jit: 0.02
    });

    // --- l'aileron sur le crâne, penché vers l'arrière
    poser(
      B,
      lame(
        [
          [0, 1.9, 0.34],
          [0, 2.12, 0.2],
          [0, 2.32, 0.02],
          [0, 2.46, -0.2],
          [0, 2.22, -0.12],
          [0, 2.04, -0.1],
          [0, 1.92, -0.2]
        ],
        [0.12, 0.07, 0.03, 0, 0.02, 0.05, 0.12],
        [0, 2.02, 0.06],
        0.13,
        [1, 0, 0]
      ),
      { c: dos, c2: K.mix(P.dark, P.light, 0.35), jit: 0.04 }
    );
    // la nageoire de nuque, derrière la tête, pointée vers le haut et l'arrière
    poser(
      B,
      lame(
        [
          [0, 1.76, -0.4],
          [0, 1.92, -0.62],
          [0, 2.08, -0.92],
          [0, 1.86, -0.8],
          [0, 1.66, -0.7],
          [0, 1.5, -0.62],
          [0, 1.4, -0.48]
        ],
        [0.11, 0.06, 0, 0.02, 0.04, 0.06, 0.11],
        [0, 1.66, -0.56],
        0.12,
        [1, 0, 0]
      ),
      { c: nageoire, c2: K.mix(P.dark, P.light, 0.3), jit: 0.04 }
    );

    // --- gauche et droite (cote = 1 : côté +X)
    B.sym(cote => {
      // les yeux en amande, plissés de colère (le haut vers l'extérieur), sur le coin taillé de l'avant de la tête
      const H = tete,
        i1 = cote > 0 ? 1 : 6,
        i2 = cote > 0 ? 2 : 5,
        coin = [H[3][i1], H[3][i2], H[4][i2], H[4][i1]],
        E0 = moy(coin);
      let N = vN(vX(vSub(coin[1], coin[0]), vSub(coin[3], coin[0])));
      if (vDot(N, [E0[0], 0, E0[2] - 0.2]) < 0) N = vSc(N, -1);
      const haut = vN(vSub([0, 1, 0], vSc(N, N[1]))),
        cotes = vN(vX(haut, N)),
        dehors = cotes[0] * cote > 0 ? cotes : vSc(cotes, -1),
        ax = vN(vAdd(haut, vSc(dehors, 0.85))),
        px = vN(vX(N, ax)),
        dedans = px[0] * cote < 0 ? px : vSc(px, -1),
        E = vAdd(vAdd(E0, vSc(N, 0.012)), vSc(haut, 0.02)),
        amande = (c, a, w) =>
          plan(c, ax, dedans, [
            [a, 0],
            [a * 0.55, w * 0.8],
            [0, w],
            [-a * 0.55, w * 0.8],
            [-a, 0],
            [-a * 0.55, -w * 0.8],
            [0, -w],
            [a * 0.55, -w * 0.8]
          ]);
      // le tour de l'œil (sombre), le blanc, la pupille tournée vers le milieu
      poser(
        B,
        lame(
          amande(vAdd(E, vSc(N, -0.006)), 0.19, 0.1),
          [0.012, 0.01, 0.012, 0.01, 0.012, 0.01, 0.012, 0.01],
          vAdd(E, vSc(N, -0.006)),
          0.03,
          N
        ),
        {
          c: P.deep,
          jit: 0
        }
      );
      poser(B, lame(amande(E, 0.168, 0.08), [0.012, 0.012, 0.012, 0.012, 0.012, 0.012, 0.012, 0.012], E, 0.05, N), {
        c: 0xf6f3ea,
        ch: 'g',
        jit: 0
      });
      const Pp = vAdd(vAdd(vAdd(E, vSc(N, 0.022)), vSc(dedans, 0.03)), vSc(ax, -0.025));
      poser(B, lame(amande(Pp, 0.062, 0.04), [0.008, 0.008, 0.008, 0.008, 0.008, 0.008, 0.008, 0.008], Pp, 0.024, N), {
        c: 0x14181c,
        ch: 'g',
        jit: 0
      });
      // la paupière sombre qui mord le haut de l'œil côté nez : le regard en colère
      const Ep = vAdd(E, vSc(N, 0.03)),
        paupiere = plan(Ep, ax, dedans, [
          [0.16, 0.03],
          [0.17, 0.1],
          [-0.12, 0.12],
          [-0.2, 0.075]
        ]);
      poser(B, lame(paupiere, [0.02, 0.02, 0.02, 0.02], moy(paupiere), 0.03, N), { c: P.deep, jit: 0 });

      // la cicatrice cousue sur le côté de la tête, derrière l'œil : la fente et cinq points de suture
      const ry = cote * 0.028;
      B.add(K.box(0.03, 0.026, 0.52), {
        p: [cote * 0.442, 1.625, 0.17],
        r: [0.07, ry, 0],
        c: P.deep,
        jit: 0
      });
      for (let k = 0; k < 5; k++) {
        const z = -0.03 + k * 0.1;
        B.add(K.box(0.024, 0.12, 0.024), {
          p: [cote * (0.444 + z * 0.028), 1.625 - (z - 0.17) * 0.07, z],
          r: [0.07, ry, cote * 0.14],
          c: K.mix(PAL.bone, P.glow, 0.4),
          jit: 0
        });
      }

      // la queue fourchue : deux lobes écartés qui touchent le sol, comme deux pieds
      poser(
        B,
        lame(
          [
            [cote * 0.03, 0.44, -0.15],
            [cote * 0.2, 0.36, -0.12],
            [cote * 0.42, 0.14, -0.08],
            [cote * 0.57, 0.0, -0.04],
            [cote * 0.34, 0.1, -0.08],
            [cote * 0.16, 0.16, -0.12],
            [0, 0.2, -0.15]
          ],
          [0.12, 0.1, 0.05, 0, 0.03, 0.06, 0.1],
          [cote * 0.2, 0.24, -0.12],
          0.14,
          [0, 0.12, 1]
        ),
        { c: K.mix(P.deep, P.dark, 0.6), c2: nageoire, jit: 0.04 }
      );
      // les petites nageoires du bas du ventre
      const dP = vN([cote * 0.7, -0.55, -0.45]),
        vP = vN(vSub([0, 1, 0], vSc(dP, dP[1]))),
        AP = [cote * 0.19, 0.56, -0.08];
      poser(
        B,
        lame(
          plan(AP, dP, vP, [
            [0, 0.07],
            [0.2, 0.04],
            [0.3, -0.01],
            [0.14, -0.05],
            [0, -0.07]
          ]),
          [0.06, 0.03, 0, 0.02, 0.06],
          plan(AP, dP, vP, [[0.1, 0]])[0],
          0.06,
          vX(dP, vP)
        ),
        { c: nageoire, jit: 0.04 }
      );
    });

    // --- les grandes nageoires pectorales (pièces animées), écartées et rabattues vers l'arrière
    const pecto = (b, cote) => {
      const d = vN([cote * 0.8, -0.16, -0.58]),
        v = vN(vSub([0, 1, 0], vSc(d, d[1]))),
        A = [cote * 0.34, 1.13, -0.04];
      poser(
        b,
        lame(
          plan(A, d, v, [
            [0, 0.17],
            [0.4, 0.13],
            [0.75, 0.08],
            [1.0, 0.02],
            [0.7, -0.04],
            [0.42, -0.1],
            [0.15, -0.15],
            [0, -0.16]
          ]),
          [0.1, 0.07, 0.04, 0, 0.02, 0.04, 0.07, 0.1],
          plan(A, d, v, [[0.3, 0]])[0],
          0.11,
          vX(d, v)
        ),
        {
          c: K.mix(P.deep, P.dark, 0.5),
          c2: K.mix(P.main, P.light, 0.3),
          jit: 0.04
        }
      );
    };
    pecto(NG, 1);
    pecto(ND, -1);

    // --- une flaque d'eau sous la queue et quelques gouttes qui tombent
    const flaque = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => {
      const a = (k / 11) * Math.PI * 2,
        r = 0.62 * (1 + 0.16 * Math.sin(k * 2.7) + 0.08 * Math.cos(k * 5.1));
      return [Math.sin(a) * r * 1.15, -0.08 + Math.cos(a) * r];
    });
    B.add(K.prism(flaque, 0.012), { c: K.mix(P.main, P.light, 0.45), jit: 0.03 });
    for (const q of [
      [0.66, 0.3, 0.2, 0.3],
      [-0.6, 0.52, 0.28, 0.26],
      [0.98, 0.8, -0.66, 0.22]
    ])
      SH.drop(B, { p: [q[0], q[1], q[2]], s: q[3] });

    return {
      parts: [
        { name: 'corps', b: B },
        {
          name: 'nageoireG',
          b: NG,
          parent: 'corps',
          pivot: [0.34, 1.13, -0.04],
          anim: [{ k: 'rot', axis: 'z', amp: 0.12, sp: 2.4 }]
        },
        {
          name: 'nageoireD',
          b: ND,
          parent: 'corps',
          pivot: [-0.34, 1.13, -0.04],
          anim: [{ k: 'rot', axis: 'z', amp: -0.12, sp: 2.4 }]
        }
      ],
      bake: { ground: 0.18, groundH: 0.45 },
      scale: 1
    };
  };
  // son nom dans la liste de l'Atelier
  MODELS['requin.eau'].nom = 'Requin, type eau (essai)';
}
