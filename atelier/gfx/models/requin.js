// =====================================================================================================================
// LE REQUIN D'EAU (requin.eau) : créature d'essai du dessinateur, d'après son croquis « Type eau » du 29/11
// (vue de face, de trois-quarts et de profil : dessin/images/divers/requin-eau-croquis.jpg). Ce n'est pas une entité du jeu.
// Un requin dressé sur sa queue fourchue (elle lui sert de pieds), grosse tête en bloc qui regarde devant (+Z),
// gueule ouverte aux dents en zigzag, yeux triangulaires de masque (choisis par le dessinateur le 30/11), cicatrice cousue de chaque côté de la tête,
// aileron sur le crâne, nageoire de nuque, grandes nageoires pectorales comme des ailes (elles battent doucement).
// Environ 2,45 m de haut avec l'aileron (le joueur : 1,70 m). Couleurs de l'eau (K.EL.eau).
// Lissé à la demande du dessinateur (30/11) : coins des anneaux et bords arrondis (adoucir, couper), ombrage lisse
// avec arêtes vives au-delà de 60° (comme le lissage automatique de Blender) ; les dents restent en facettes franches.
// Fait pour le mode Retoucher : peu de pièces, chacune avec de vrais points,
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
  // chaque triangle est retourné s'il le faut pour regarder vers « dehors » ; les triangles plats sont oubliés.
  // lisse : normales lisses (moyenne des faces voisines qui font moins de 60° avec elle), sinon facettes franches
  const forme = (o, T, lisse) => {
    const v = [],
      F = [];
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
      F.push([a, b, c]);
      for (const p of [a, b, c]) v.push(p[0] - o[0], p[1] - o[1], p[2] - o[2]);
    }
    if (!lisse) return { v, n: null };
    const cle = p => p.map(x => Math.round(x * 1e4)).join(','),
      fn = F.map(f => vX(vSub(f[1], f[0]), vSub(f[2], f[0]))),
      un = fn.map(vN),
      voisins = new Map(),
      n = [];
    F.forEach((f, i) =>
      f.forEach(p => {
        const k = cle(p);
        if (!voisins.has(k)) voisins.set(k, []);
        voisins.get(k).push(i);
      })
    );
    F.forEach((f, i) =>
      f.forEach(p => {
        let m = [0, 0, 0];
        for (const j of voisins.get(cle(p))) if (vDot(un[i], un[j]) > 0.5) m = vAdd(m, fn[j]);
        n.push(...vN(m));
      })
    );
    return { v, n };
  };
  // arrondit une suite de points (ou d'anneaux) : chaque point devient deux points, pris à la fraction f vers ses deux
  // voisins. fermée : la suite boucle ; ouverte : les deux bouts restent. garde : les rangs des points qui restent pointus
  const mel = (a, b, t) =>
    typeof a[0] === 'number' ? a.map((x, k) => x + (b[k] - x) * t) : a.map((p, k) => mel(p, b[k], t));
  const couper = (L, f, fermee, garde = []) => {
    const n = L.length,
      out = [];
    L.forEach((p, i) => {
      if ((!fermee && (i === 0 || i === n - 1)) || garde.includes(i)) out.push(p);
      else out.push(mel(p, L[(i + n - 1) % n], f), mel(p, L[(i + 1) % n], f));
    });
    return out;
  };
  // adoucit une enveloppe : les coins de chaque anneau arrondis (tours fois), puis les bords des deux bouts
  const adoucir = (R, f, tours) => {
    let A = R;
    for (let t = 0; t < tours; t++) A = A.map(r => couper(r, f, true));
    const bout = r => {
      const c = moy(r);
      return r.map(() => c);
    };
    return couper([bout(A[0]), ...A, bout(A[A.length - 1])], f, false);
  };
  // enveloppe : des anneaux convexes de points (même nombre, même sens), fermée aux deux bouts. Renvoie [ancre, forme]
  const enveloppe = (R, lisse) => {
    const C = R.map(moy),
      o = moy(C),
      T = [],
      n = R[0].length;
    for (let i = 0; i < R.length - 1; i++) {
      const m = Math.hypot(...vSub(C[i], C[i + 1])) < 1e-6 ? o : vSc(vAdd(C[i], C[i + 1]), 0.5);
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
    return [o, forme(o, T, lisse)];
  };
  // lame : un contour P (en étoile autour du centre c), épais de e[i] à chaque point et de ec au centre, l'épaisseur
  // portée par la normale N. Sert aux nageoires (tranchantes au bord) et aux yeux (bombés). Renvoie [ancre, forme].
  // o.f : contour arrondi (sauf les pointes o.garde) ; o.lisse : ombrage lisse
  const lame = (P, e, c, ec, N, o = {}) => {
    if (o.f) {
      const Q = couper(
        P.map((p, i) => [p[0], p[1], p[2], e[i]]),
        o.f,
        true,
        o.garde
      );
      P = Q.map(q => [q[0], q[1], q[2]]);
      e = Q.map(q => q[3]);
    }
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
    return [c, forme(c, T, o.lisse)];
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
  // l'œil triangulaire du mode Retoucher (copie de formeOeil, dessin/src/js/12-retouche.js) : à plat, regard vers +Z,
  // pointe vers +X ; verre = true : le verre seul, qui se pose dans le creux du cadre
  function formeOeil(verre) {
    // [x, y, arrondi, largeur du cadre] : coin du haut, pointe, coin du bas, puis le côté intérieur bombé qui remonte
    const C0 = [
      [-0.43, 0.491, 0.02, 0.045],
      [0.439, -0.052, 0, 0.065],
      [-0.036, -0.5, 0.06, 0.07],
      [-0.148, -0.464, 0.04, 0.06],
      [-0.224, -0.397, 0.04, 0.055],
      [-0.296, -0.285, 0.04, 0.05],
      [-0.35, -0.173, 0.04, 0.05],
      [-0.395, -0.061, 0.04, 0.05],
      [-0.422, 0.074, 0.04, 0.05],
      [-0.439, 0.209, 0.04, 0.05],
      [-0.439, 0.343, 0.04, 0.05]
    ];
    // le bord intérieur du cadre, pris sur le contour encore pointu : chaque coin poussé vers le dedans (bissectrice), à sa largeur des deux bords
    const n0 = C0.length,
      sens =
        C0.reduce((t, p, i) => {
          const q = C0[(i + 1) % n0];
          return t + p[0] * q[1] - q[0] * p[1];
        }, 0) > 0
          ? 1
          : -1;
    const nIn = (a, b) => {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1;
      return [(-dy / l) * sens, (dx / l) * sens];
    };
    const I0 = C0.map((p, i) => {
      const a = nIn(C0[(i + n0 - 1) % n0], p),
        b = nIn(p, C0[(i + 1) % n0]),
        m = [a[0] + b[0], a[1] + b[1]],
        l = Math.hypot(m[0], m[1]) || 1,
        u = [m[0] / l, m[1] / l],
        d = p[3] / Math.max(0.35, u[0] * a[0] + u[1] * a[1]);
      return [p[0] + u[0] * d, p[1] + u[1] * d, p[2]];
    });
    // puis les deux contours arrondis de la même façon (mêmes points) : un coin est remplacé par deux points, à « arrondi » de lui sur ses deux côtés (deux passes)
    const mel = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t),
      coupe = L =>
        L.flatMap((p, i) => {
          if (!p[2]) return [p];
          const vers = q => {
            const m = mel(p, q, Math.min(0.4, p[2] / Math.hypot(q[0] - p[0], q[1] - p[1])));
            m[2] = p[2] / 2;
            return m;
          };
          return [vers(L[(i + L.length - 1) % L.length]), vers(L[(i + 1) % L.length])];
        });
    const O = coupe(coupe(C0)),
      I = coupe(coupe(I0)),
      n = O.length;
    // le centre du creux : celui de la surface (les points sont plus serrés sur le côté bombé)
    const air = I.reduce(
        (t, p, i) => {
          const q = I[(i + 1) % n],
            x = p[0] * q[1] - q[0] * p[1];
          return [t[0] + x, t[1] + (p[0] + q[0]) * x, t[2] + (p[1] + q[1]) * x];
        },
        [0, 0, 0]
      ),
      c = [air[1] / (3 * air[0]), air[2] / (3 * air[0])],
      at = (L, z, t = 0) => L.map(p => [p[0] + (c[0] - p[0]) * t, p[1] + (c[1] - p[1]) * t, z]),
      pt = z => O.map(() => [c[0], c[1], z]);
    // les anneaux, du dos vers l'avant : dos, tour, arête du cadre, bord intérieur, fond du creux (un peu bombé) ; le verre : une lentille mince
    const R = verre
      ? [pt(0.028), at(I, 0.028, 0.03), at(I, 0.042, 0.03), at(I, 0.05, 0.5), pt(0.054)]
      : [
          pt(0),
          at(O, 0),
          at(O, 0.05),
          O.map((p, i) => [(p[0] + I[i][0]) / 2, (p[1] + I[i][1]) / 2, 0.09]),
          at(I, 0.065),
          at(I, 0.025),
          at(I, 0.032, 0.5),
          pt(0.036)
        ];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let F = [];
    for (let r = 0; r + 1 < R.length; r++)
      for (let k = 0; k < n; k++) {
        const a = R[r][k],
          b = R[r][(k + 1) % n],
          d = R[r + 1][(k + 1) % n],
          e = R[r + 1][k];
        F.push([a, b, d], [a, d, e]);
      }
    F = F.filter(t => Math.hypot(...cr(sub(t[1], t[0]), sub(t[2], t[0]))) > 1e-10);
    // tournés vers dehors : volume positif
    if (F.reduce((t, f) => t + dt(f[0], cr(f[1], f[2])), 0) < 0) F = F.map(f => [f[0], f[2], f[1]]);
    // normales lisses : moyenne des faces voisines qui font moins de 60° avec la face
    const fn = F.map(f => cr(sub(f[1], f[0]), sub(f[2], f[0]))),
      un = fn.map(q => {
        const l = Math.hypot(...q) || 1;
        return [q[0] / l, q[1] / l, q[2] / l];
      }),
      cle = p => p.map(x => Math.round(x * 1e4)).join(','),
      vois = new Map(),
      v = [],
      nn = [];
    F.forEach((f, i) =>
      f.forEach(p => {
        const k = cle(p);
        if (!vois.has(k)) vois.set(k, []);
        vois.get(k).push(i);
      })
    );
    F.forEach((f, i) =>
      f.forEach(p => {
        let m = [0, 0, 0];
        for (const j of vois.get(cle(p)))
          if (dt(un[i], un[j]) > 0.5) m = [m[0] + fn[j][0], m[1] + fn[j][1], m[2] + fn[j][2]];
        const l = Math.hypot(...m) || 1;
        v.push(p[0], p[1], p[2]);
        nn.push(m[0] / l, m[1] / l, m[2] / l);
      })
    );
    return { v, n: nn };
  }
  // une forme {v, n} faite à plat (regard vers +Z) tournée dans le repère (X, Y, Z) et mise à la taille s ;
  // un repère indirect (le côté gauche, en miroir) retourne les triangles pour qu'ils regardent toujours dehors
  const dansRepere = (f, X, Y, Z, s) => {
    const v = [],
      n = [],
      ordre = vDot(vX(X, Y), Z) < 0 ? [0, 2, 1] : [0, 1, 2],
      vers = (p, t) => vAdd(vAdd(vSc(X, p[0] * t), vSc(Y, p[1] * t)), vSc(Z, p[2] * t));
    for (let i = 0; i < f.v.length; i += 9)
      for (const k of ordre) {
        const j = i + k * 3;
        v.push(...vers([f.v[j], f.v[j + 1], f.v[j + 2]], s));
        n.push(...vers([f.n[j], f.n[j + 1], f.n[j + 2]], 1));
      }
    return { v, n };
  };
  // une pièce [ancre, forme] posée dans le constructeur b
  const poser = (b, af, o) => b.add(af[1], Object.assign({ p: af[0] }, o));

  // ctx.palette (facultatif) : d'autres couleurs { main, dark, deep, light, glow }, comme celles de K.EL (requin-six.js)
  MODELS['requin.eau'] = ctx => {
    const P = ctx.palette || K.EL[ctx.el] || K.EL.eau,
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
    const doux = { flat: false, jit: 0 };
    poser(
      B,
      enveloppe(adoucir(corps, 0.25, 1), true),
      Object.assign({ c: K.mix(P.dark, P.main, 0.5), c2: peau }, doux)
    );
    // le ventre clair, un peu en avant du tronc
    poser(
      B,
      enveloppe(
        adoucir(
          [
            [0.34, -0.15, 0.13, 0.12],
            [0.55, -0.14, 0.2, 0.2],
            [0.88, -0.1, 0.29, 0.29],
            [1.12, -0.07, 0.3, 0.32]
          ].map(q => anneauY(q[0], q[1] + q[3] * 0.34, q[2] * 0.62, q[3] * 0.72)),
          0.25,
          1
        ),
        true
      ),
      Object.assign({ c: P.light, c2: ventre }, doux)
    );

    // --- la tête : un gros bloc, museau plat devant, coins avant taillés (les yeux y sont posés)
    const tete = [
      anneauT(-0.52, [0.12, 1.74, 0.26, 1.58, 0.27, 1.32, 0.16, 1.16]),
      anneauT(-0.25, [0.18, 1.92, 0.42, 1.74, 0.42, 1.36, 0.26, 1.18]),
      anneauT(0.2, [0.19, 1.98, 0.45, 1.78, 0.44, 1.48, 0.38, 1.42]),
      anneauT(0.58, [0.18, 1.93, 0.44, 1.78, 0.43, 1.47, 0.38, 1.42]),
      anneauT(0.8, [0.1, 1.84, 0.19, 1.78, 0.22, 1.46, 0.22, 1.42])
    ];
    poser(B, enveloppe(adoucir(tete, 0.22, 2), true), Object.assign({ c: peau, c2: dos }, doux));
    // la mâchoire du bas, claire, en V sous la gueule (le menton pointe vers le bas)
    poser(
      B,
      enveloppe(
        adoucir(
          [
            anneauM(-0.02, [0.4, 1.3, 0.33, 1.19, 0.14, 1.1]),
            anneauM(0.55, [0.41, 1.27, 0.32, 1.12, 0.12, 1.01]),
            anneauM(0.79, [0.22, 1.27, 0.18, 1.14, 0.07, 1.07])
          ],
          0.2,
          2
        ),
        true
      ),
      Object.assign({ c: P.light, c2: ventre }, doux)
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
        [1, 0, 0],
        { f: 0.25, garde: [3], lisse: true }
      ),
      Object.assign({ c: dos, c2: K.mix(P.dark, P.light, 0.35) }, doux)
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
        [1, 0, 0],
        { f: 0.25, garde: [2], lisse: true }
      ),
      Object.assign({ c: nageoire, c2: K.mix(P.dark, P.light, 0.3) }, doux)
    );

    // --- gauche et droite (cote = 1 : côté +X)
    B.sym(cote => {
      // les yeux : l'œil triangulaire du mode Retoucher, cadre sombre et verre blanc pur sans ombre (choisis par le dessinateur
      // le 30/11 à la place des yeux en amande), posés à plat sur le coin taillé de l'avant de la tête, pointe vers le museau
      // (le dessinateur les a voulus ainsi : la pointe vers le milieu, comme un regard en colère)
      const H = tete,
        i1 = cote > 0 ? 1 : 6,
        i2 = cote > 0 ? 2 : 5,
        coin = [H[3][i1], H[3][i2], H[4][i2], H[4][i1]],
        E0 = moy(coin);
      let N = vN(vX(vSub(coin[1], coin[0]), vSub(coin[3], coin[0])));
      if (vDot(N, [E0[0], 0, E0[2] - 0.2]) < 0) N = vSc(N, -1);
      const haut = vN(vSub([0, 1, 0], vSc(N, N[1]))),
        cotes = vN(vX(haut, N)),
        museau = cotes[0] * cote > 0 ? vSc(cotes, -1) : cotes,
        taille = 0.34,
        A = vAdd(E0, vSc(N, 0.003));
      poser(B, [A, dansRepere(formeOeil(false), museau, haut, N, taille)], { c: 0x3a4249, flat: false, jit: 0 });
      poser(B, [A, dansRepere(formeOeil(true), museau, haut, N, taille)], {
        c: 0xffffff,
        ch: 'g',
        flat: false,
        jit: 0
      });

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
          [0, 0.12, 1],
          { f: 0.25, garde: [3], lisse: true }
        ),
        Object.assign({ c: K.mix(P.deep, P.dark, 0.6), c2: nageoire }, doux)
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
          vX(dP, vP),
          { f: 0.25, garde: [2], lisse: true }
        ),
        Object.assign({ c: nageoire }, doux)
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
          vX(d, v),
          { f: 0.25, garde: [3], lisse: true }
        ),
        { c: K.mix(P.deep, P.dark, 0.5), c2: K.mix(P.main, P.light, 0.3), flat: false, jit: 0 }
      );
    };
    pecto(NG, 1);
    pecto(ND, -1);

    // --- une flaque d'eau sous la queue et quelques gouttes qui tombent (toujours les couleurs de l'eau, même pour un
    // requin d'une autre palette : seules ses couleurs à lui changent)
    const flaque = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => {
      const a = (k / 11) * Math.PI * 2,
        r = 0.62 * (1 + 0.16 * Math.sin(k * 2.7) + 0.08 * Math.cos(k * 5.1));
      return [Math.sin(a) * r * 1.15, -0.08 + Math.cos(a) * r];
    });
    B.add(K.prism(couper(flaque, 0.25, true), 0.012), { c: K.mix(K.EL.eau.main, K.EL.eau.light, 0.45), jit: 0.02 });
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
  // son nom court dans « Comparer »
  MODELS['requin.eau'].court = 'Requin';
  // d'où il vient (LISEZMOI § 2) : dessiné à la main par le dessinateur, puis fait en 3D par Claude
  MODELS['requin.eau'].origine = { de: 'main', dessin: 'divers/requin-eau-croquis.jpg' };
  MODELS['requin.eau'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
}
