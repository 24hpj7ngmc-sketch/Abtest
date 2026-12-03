// =====================================================================================================================
// LE DRAGON DE FEU (dragon.feu) : créature d'essai du dessinateur, d'après son dessin au feutre du 01/12
// (dessin/images/divers/dragon-feu-croquis.png). Ce n'est pas une entité du jeu. Type feu (son choix).
// Un long dragon serpent : dos vert, ventre clair en écailles, flammes orange le long du dos, crinière blanche,
// tête claire aux cornes noires, crête de flamme rouge sur le front, yeux rouges en colère, gueule ouverte aux dents
// en zigzag, longues moustaches. Le dessinateur a demandé de le compléter « à ta manière » : quatre pattes à trois
// griffes noires (la patte avant droite tient sa boule au trèfle vert), touffes de flamme aux coudes, queue qui finit
// en flamme.
// Il vole en serpent, comme une anguille dans l'air (sa demande) : le corps est une chaîne de 16 anneaux, chacun
// pivote sur le précédent ; une vague passe de la tête à la queue (gauche-droite, plus un peu de haut-bas).
// Environ 18 m de long, rendu cel shading (comme ses requins). Fait pour le mode Retoucher : chaque anneau est une
// pièce animée, les pièces de gauche et de droite sont en miroir exact.
// dragon.feu.vol : le dragon (avec la tête 2 depuis le 02/12) qui fait le tour d'une île céleste dans le ciel
// (maquette pour voir le mouvement).
// dragon.feu.v2 : le même dragon avec la « tête 2 » de ses dessins du 02/12 (profil et face :
// dessin/images/divers/dragon-feu-tete2-*.jpg), crinière de flammes bleues, corps vert bleuté (voir teteV2).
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
  // arrondit une enveloppe d'un rayon r (en mètres, le même partout, comme le biseau de Blender) : les coins de chaque
  // anneau coupés à r de chaque côté puis recoupés à r/2, pareil d'un anneau à l'autre et aux deux bouts. Chaque coupe
  // s'arrête aux 45 % du côté (un petit côté s'arrondit tout entier). o.garde : les rangs des anneaux qui restent pointus
  // (une arête voulue). Sert au lissage de la tête 2 (sa demande du 02/12 : « comme le requin »)
  const arrondir = (R, r, o = {}) => {
    const t = (p, q, d) => Math.min(0.45, d / (Math.hypot(...vSub(p, q)) || 1)),
      coupe = (L, d, fermee, garde = []) => {
        const n = L.length,
          out = [];
        L.forEach((p, i) => {
          if ((!fermee && (i === 0 || i === n - 1)) || garde.includes(i)) out.push(p);
          else {
            const a = L[(i + n - 1) % n],
              b = L[(i + 1) % n];
            out.push(mel(p, a, t(p, a, d)), mel(p, b, t(p, b, d)));
          }
        });
        return out;
      },
      // d'un anneau à l'autre : chaque point coupé vers le même point de l'anneau voisin
      coupeLong = (A, d, garde) => {
        const n = A.length,
          out = [];
        A.forEach((r0, i) => {
          if (i === 0 || i === n - 1 || garde.includes(i)) return out.push(r0);
          for (const v of [A[i - 1], A[i + 1]]) {
            // vers un bout (tous ses points au centre) : la même coupe pour tout l'anneau, pour que son centre ne bouge
            // pas (l'enveloppe en a besoin pour tourner les faces du bout vers dehors)
            if (v.every(q => q === v[0])) {
              const u = Math.min(0.45, d / (r0.reduce((x, p) => x + Math.hypot(...vSub(p, v[0])), 0) / r0.length || 1));
              out.push(r0.map(p => mel(p, v[0], u)));
            } else out.push(r0.map((p, k) => mel(p, v[k], t(p, v[k], d))));
          }
        });
        return out;
      };
    let A = R.map(q => coupe(coupe(q, r, true), r / 2, true));
    const bout = q => {
        const c = moy(q);
        return q.map(() => c);
      },
      g1 = (o.garde || []).map(i => i + 1);
    A = coupeLong([bout(A[0]), ...A, bout(A[A.length - 1])], r, g1);
    // les rangs gardés ont glissé d'une place par anneau coupé avant eux
    const g2 = g1.map(i => 2 * i - 1);
    return coupeLong(A, r / 2, g2);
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
  // portée par la normale N. Sert aux flammes, aux pointes et aux mèches. Renvoie [ancre, forme].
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
  // plaque épaisse sur une grille G[i][j] de points du dessus, de normales N[i][j] vers dehors, épaisse de e vers dedans
  // (les écailles du ventre). Renvoie [ancre, forme]
  const plaque = (G, N, e) => {
    const I = G.map((L, i) => L.map((p, j) => vSub(p, vSc(N[i][j], e)))),
      T = [],
      ni = G.length,
      nj = G[0].length;
    for (let i = 0; i < ni - 1; i++)
      for (let j = 0; j < nj - 1; j++) {
        const n = moy([N[i][j], N[i][j + 1], N[i + 1][j + 1], N[i + 1][j]]);
        T.push([G[i][j], G[i][j + 1], G[i + 1][j + 1], n], [G[i][j], G[i + 1][j + 1], G[i + 1][j], n]);
        T.push(
          [I[i][j], I[i][j + 1], I[i + 1][j + 1], vSc(n, -1)],
          [I[i][j], I[i + 1][j + 1], I[i + 1][j], vSc(n, -1)]
        );
      }
    // les quatre bords : un quadrilatère entre le dessus et le dessous, tourné vers l'extérieur de la grille
    const bord = (a, b, A, B, d) => T.push([a, b, B, d], [a, B, A, d]);
    for (let j = 0; j < nj - 1; j++) {
      bord(G[0][j], G[0][j + 1], I[0][j], I[0][j + 1], vSub(G[0][j], G[1][j]));
      bord(G[ni - 1][j], G[ni - 1][j + 1], I[ni - 1][j], I[ni - 1][j + 1], vSub(G[ni - 1][j], G[ni - 2][j]));
    }
    for (let i = 0; i < ni - 1; i++) {
      bord(G[i][0], G[i + 1][0], I[i][0], I[i + 1][0], vSub(G[i][0], G[i][1]));
      bord(G[i][nj - 1], G[i + 1][nj - 1], I[i][nj - 1], I[i + 1][nj - 1], vSub(G[i][nj - 1], G[i][nj - 2]));
    }
    const o = moy(G.flat());
    return [o, forme(o, T, true)];
  };
  // rangée de dents en zigzag le long du chemin L : n dents de largeur égale, hautes de h, pointées vers dir ;
  // dec = décalage d'une demi-dent (rangée du bas). Renvoie [ancre, forme]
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
        C = vAdd(M, vSc(dans, 0.07)),
        D = vAdd(vAdd(M, vSc(dir, h)), vSc(dans, 0.015)),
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
  // une pièce [ancre, forme] posée dans le constructeur b
  const poser = (b, af, o) => b.add(af[1], Object.assign({ p: af[0] }, o));
  // anneau de la tête à 8 points, à la profondeur z (repère de la tête) : dessus, côté haut, côté bas, dessous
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
  // anneau de la mâchoire à 6 points : bord du haut, joue, menton
  const anneauM = (z, q) => [
    [q[0], q[1], z],
    [q[2], q[3], z],
    [q[4], q[5], z],
    [-q[4], q[5], z],
    [-q[2], q[3], z],
    [-q[0], q[1], z]
  ];

  // --- les couleurs (celles de son dessin)
  const COUL = {
    vert: 0x2f9a3c,
    vertF: 0x1f7a30,
    creme: 0xf3efe2,
    cremeO: 0xd9d4c4,
    flamme: 0xf0582c,
    flammeH: 0xffa04a,
    rouge: 0xd92f2f,
    rougeH: 0xff6a3c,
    oeil: 0xe3202e,
    noir: 0x1c2127,
    gueule: 0x5a1418,
    langue: 0xc8404a,
    poil: 0xd8dde6,
    poilH: 0xffffff,
    trefle: 0x37c24a
  };
  // la version « tête 2 » (dessin du 02/12) : vert bleuté, peau couleur pêche, crinière de flammes bleues bordées d'orange,
  // flammes jaunes bordées d'orange aux joues, cornes ivoire en tube (usées par les combats), pointe noire sur le front,
  // yeux en pointe jaunes à l'iris rouge
  const COUL2 = {
    vert: 0x2f8a6c,
    creme: 0xf2d6bc,
    cremeO: 0xe2c3a6,
    peche: 0xf2cdab,
    bleu: 0x74c4ef,
    bord: 0xf0903a,
    jaune: 0xffe05a,
    ivoire: 0xdcbf86, // les cornes : ivoire un peu jauni au pied…
    ivoireP: 0xf3e4bb, // … plus clair à la pointe
    rayure: 0x6a5236, // les rayures et les marques de griffes
    felure: 0x3a2c1e, // la fêlure
    trou: 0x8f8f98,
    peau: 0x17493b,
    oeilJaune: 0xf2cc3a,
    oeilRouge: 0xe2453f,
    trait: 0x16302a
  };
  const doux = { flat: false, jit: 0 };

  // --- la forme du corps : 16 anneaux de 0,95 m derrière la nuque ; rayon à chaque jointure (nuque → bout de la queue)
  const N = 16,
    L = 0.95,
    RAY = [0.5, 0.56, 0.62, 0.66, 0.68, 0.68, 0.66, 0.63, 0.59, 0.55, 0.5, 0.44, 0.38, 0.31, 0.25, 0.18, 0.12];
  // la vague : vitesse (rad/s), retard d'un anneau sur le précédent, amplitudes gauche-droite et haut-bas
  const W = 2.4,
    DPH = (Math.PI * 2) / 10,
    AY = 0.38,
    AX = 0.1;

  // une flamme à deux couleurs, comme il les colorie : le cœur (bleu ou jaune) bordé d'orange. A : le pied de la flamme,
  // U : le sens de sa longueur, V : sa largeur ; t : sa taille. Deux lames : le bord orange (le contour entier, mince) et
  // le cœur (le même contour resserré, plus épais : il couvre le milieu des deux faces, l'orange reste au bord et aux pointes)
  const flammeDouble = (b, A, U, V, t, cCoeur, cBord, k = 1) => {
    U = vN(U);
    V = vN(vSub(V, vSc(U, vDot(V, U))));
    // le contour : [travers, long] ; une grande langue, une petite de chaque côté
    const F = [
        [-0.2, 0],
        [-0.32, 0.36],
        [-0.27, 0.7],
        [-0.42, 0.98],
        [-0.17, 0.9],
        [-0.12, 1.3],
        [0.02, 1.78],
        [0.13, 1.22],
        [0.34, 1.08],
        [0.21, 0.76],
        [0.32, 0.4],
        [0.2, 0]
      ],
      E = [0.12, 0.08, 0.05, 0, 0.04, 0.03, 0, 0.03, 0, 0.05, 0.08, 0.12],
      c = [0, 0.55],
      Nn = vX(U, V);
    for (const q of [
      [1, 1, cBord],
      [0.8, 1.7, cCoeur]
    ]) {
      const P = F.map(f =>
        vAdd(A, vAdd(vSc(V, (c[0] + (f[0] - c[0]) * q[0]) * t), vSc(U, (c[1] + (f[1] - c[1]) * q[0]) * t * k)))
      );
      poser(
        b,
        lame(
          P,
          E.map(e => e * t * q[1]),
          vAdd(A, vSc(U, c[1] * t * k)),
          0.12 * t * q[1],
          Nn,
          { f: 0.2, garde: [3, 6, 8], lisse: true }
        ),
        {
          c: q[2],
          ...doux
        }
      );
    }
  };

  // une corne usée par les combats (tête 2 ; sa demande du 02/12 : « couleur ivoire », « un peu usées après les combats ») :
  // un tube ivoire, plus jaune au pied et plus clair à la pointe, la surface un peu bosselée, le bout creux ébréché (deux
  // éclats, dont un devant), une fêlure qui part du grand éclat, trois marques de griffes en biais et quelques rayures.
  // B0 : le pied ; d : la direction ; L : la longueur ; r : le rayon ; s : le côté (-1 ou 1) ; graine : chaque corne est
  // usée à sa façon. Remplit le constructeur b
  const corneUsee = (b, B0, d, L, r, s, graine, C) => {
    const R = K.rng(graine),
      al = (a, z) => a + (z - a) * R(),
      U = vN(vSub([0, 0, 1], vSc(d, d[2]))), // angle 0 : vers l'avant
      V = vSc(vX(d, U), s), // angle π/2 : vers le dehors et le bas
      N = 14, // points autour
      NI = 8, // anneaux le long
      ri = r * 0.68, // le rayon du creux
      fond = 0.16, // la profondeur du creux
      rad = a => vAdd(vSc(U, Math.cos(a)), vSc(V, Math.sin(a))),
      P = (l, a, rr) => vAdd(vAdd(B0, vSc(d, l)), vSc(rad(a), rr)),
      ang = k => (2 * Math.PI * k) / N;
    // les éclats du bout : des encoches dans le bord (ech : de combien le bord recule à chaque point)
    const ech = new Array(N).fill(0),
      k1 = Math.floor(al(0, 2.99)),
      k2 = (k1 + 5 + Math.floor(R() * 5)) % N;
    ech[k1] = al(0.06, 0.08);
    ech[(k1 + 1) % N] = ech[k1] * 0.4;
    ech[k2] = al(0.03, 0.045);
    // les anneaux du dehors, un peu bosselés (sauf au pied et au bout)
    const O = [];
    for (let i = 0; i <= NI; i++) {
      const A = [];
      for (let k = 0; k < N; k++)
        A.push(P(i === NI ? L - ech[k] : (L * i) / NI, ang(k), i === 0 || i === NI ? r : r * (1 + al(-0.035, 0.035))));
      O.push(A);
    }
    const I0 = [],
      I1 = [];
    for (let k = 0; k < N; k++) {
      I0.push(P(L - ech[k], ang(k), ri));
      I1.push(P(L - fond, ang(k), ri));
    }
    const Ti = [],
      Tc = [];
    for (let k = 0; k < N; k++) {
      const j = (k + 1) % N,
        n = rad(ang(k + 0.5));
      for (let i = 0; i < NI; i++) Ti.push([O[i][k], O[i][j], O[i + 1][j], n], [O[i][k], O[i + 1][j], O[i + 1][k], n]);
      Ti.push([O[NI][k], O[NI][j], I0[j], d], [O[NI][k], I0[j], I0[k], d]); // le bord du bout, ébréché
      Tc.push([I0[k], I0[j], I1[j], vSc(n, -1)], [I0[k], I1[j], I1[k], vSc(n, -1)]); // le dedans du creux
    }
    for (let k = 1; k < N - 1; k++) {
      Ti.push([O[0][0], O[0][k], O[0][k + 1], vSc(d, -1)]);
      Tc.push([I1[0], I1[k], I1[k + 1], d]);
    }
    const o = moy(O.flat());
    poser(b, [o, forme(o, Ti, true)], { c: C.ivoire, c2: C.ivoireP, flat: false, jit: 0 });
    poser(b, [o, forme(o, Tc, false)], { c: C.trou, jit: 0 });
    // un trait fin posé sur la corne, du point (l0, a0) au point (l1, a1) (longueur, angle), large de w, en zigzag de z ;
    // effilé aux deux bouts, ou seulement au bout l1 (bout = true : la fêlure, qui part du bord)
    const trait = (Tt, l0, a0, l1, a1, w, z, bout) => {
      const n = 8,
        Q = [];
      for (let t = 0; t <= n; t++) {
        const u = t / n,
          zz = t && t < n ? al(-z, z) : 0;
        Q.push([P(l0 + (l1 - l0) * u, a0 + (a1 - a0) * u + zz, r * 1.045), rad(a0 + (a1 - a0) * u + zz), u]);
      }
      const bords = Q.map((q, t) => {
        const tg = vSub(Q[Math.min(n, t + 1)][0], Q[Math.max(0, t - 1)][0]),
          cote = vN(vX(q[1], tg)),
          ww = (w / 2) * (bout ? Math.pow(1 - q[2], 0.7) : Math.pow(Math.sin(Math.PI * q[2]), 0.6));
        return [vAdd(q[0], vSc(cote, ww)), vSub(q[0], vSc(cote, ww))];
      });
      for (let t = 0; t < n; t++)
        Tt.push(
          [bords[t][0], bords[t + 1][0], bords[t + 1][1], Q[t][1]],
          [bords[t][0], bords[t + 1][1], bords[t][1], Q[t][1]]
        );
    };
    const Tr = [],
      Tf = [];
    // la fêlure, qui part du grand éclat et descend le long de la corne
    trait(
      Tf,
      L - ech[k1] - 0.004,
      ang(k1) + 0.1,
      L - ech[k1] - al(0.38, 0.5),
      ang(k1) + al(-0.25, 0.25),
      0.028,
      0.09,
      true
    );
    // trois marques de griffes parallèles, en biais, sur le devant
    const lg = al(0.45, 0.8),
      ag = al(-0.9, -0.5);
    for (let j = 0; j < 3; j++) trait(Tr, lg + j * 0.08, ag, lg + j * 0.08 + 0.16, ag + 1.4, 0.03, 0.015);
    // quelques rayures
    for (let j = 0; j < 4; j++) {
      const l0 = al(0.2, 1.25),
        a0 = al(-1.2, 1.3);
      trait(Tr, l0, a0, l0 + al(0.08, 0.22), a0 + al(-0.7, 0.7), 0.018, 0.02);
    }
    poser(b, [o, forme(o, Tr, false)], { c: C.rayure, ch: 'g', jit: 0 });
    poser(b, [o, forme(o, Tf, false)], { c: C.felure, ch: 'g', jit: 0 });
  };
  // une mèche de flamme de la crinière (sa demande : « plus de flamme, comme des poils », « qui flotte au vent ») : un long
  // ruban qui se resserre jusqu'à sa pointe, courbé en S, aux bords en petites pointes (comme des poils, ou les
  // langues d'une flamme), cœur bleu bordé d'orange comme flammeDouble ; coupé en morceaux (COUPES) qui pivotent
  // chacun au bout du précédent. m = { A : le pied, U : le sens de la longueur, V : la largeur, L : la longueur,
  // w : la demi-largeur au pied, g : son rang (les mèches en miroir ont les mêmes pointes) }.
  // Renvoie les morceaux [{ b, pivot }], du pied à la pointe.
  const COUPES = [0, 6, 12, 20]; // en pas de 1/20 de la longueur
  const meche = (m, graine, cCoeur, cBord) => {
    const U = vN(m.U),
      V = vN(vSub(m.V, vSc(U, vDot(m.V, U)))),
      Nn = vX(U, V),
      larg = u => m.w * (1 + 0.5 * Math.sin(Math.PI * u)) * Math.pow(Math.max(0, 1 - u), 0.8),
      axe = u => m.L * 0.11 * (Math.sin(1.7 * Math.PI * u + m.g) - Math.sin(m.g)),
      P = (u, v) => vAdd(m.A, vAdd(vSc(U, u * m.L), vSc(V, v))),
      // une pointe tous les trois pas, en quinconce d'un bord à l'autre (jamais sur une coupe), penchée vers la pointe
      bord = (i, cote) => {
        const pic = i % 3 === (cote > 0 ? 1 : 2),
          f = pic ? 1.32 + 0.2 * Math.abs(Math.sin(i * 7.3 + m.g * 3.1)) : 0.84,
          u = i / 20 + (pic ? 0.035 : 0);
        return [u, axe(u) + cote * larg(u) * f];
      },
      out = [];
    for (let k = 0; k < COUPES.length - 1; k++) {
      const i0 = COUPES[k],
        i1 = COUPES[k + 1],
        G = [],
        D = [];
      for (let i = i0; i <= i1; i++) {
        G.push(bord(i, 1));
        D.push(bord(i, -1));
      }
      // chaque morceau mord un peu sur le précédent (pas de jour à la jointure quand il pivote)
      if (k) {
        G[0] = [G[0][0] - 0.025, G[0][1]];
        D[0] = [D[0][0] - 0.025, D[0][1]];
      }
      const um = (i0 + i1) / 40,
        cUV = [um, axe(um)],
        b = K.make(graine + k);
      // deux lames : le bord orange (tout le contour, mince) et le cœur bleu (le même contour resserré vers l'axe de la
      // mèche, un peu plus épais : il couvre le milieu des deux faces, l'orange reste au bord et aux pointes)
      for (const q of [
        [1, 0.03, 0.05, cBord],
        [0.58, 0.05, 0.07, cCoeur]
      ]) {
        const C2 = [...G, ...[...D].reverse()].map(p => P(p[0], axe(p[0]) + (p[1] - axe(p[0])) * q[0]));
        poser(
          b,
          lame(
            C2,
            C2.map(() => q[1]),
            P(cUV[0], cUV[1]),
            q[2],
            Nn,
            {}
          ),
          { c: q[3], ...doux }
        );
      }
      out.push({ b, pivot: P(i0 / 20, axe(i0 / 20)) });
    }
    return out;
  };

  // la tête 2, d'après ses deux vues (profil et face) du 02/12 : une tête en blocs, vert bleuté ; un front en casque de
  // deux plaques qui se rejoignent en V entre les yeux ; yeux blancs en triangle, pointe vers le museau (en colère) ;
  // museau long et carré, deux narines rondes noires au bout ; gueule fermée (dents blanches entre deux grosses lèvres
  // noires en U, ses dessins de la gueule) ; mâchoire couleur pêche, d'une seule pièce ; deux cornes ivoire en tube, creuses au bout ; une pointe noire en flèches sur le
  // front ; derrière, une crinière de flammes bleues bordées d'orange, en éventail ; aux joues, des flammes jaunes bordées d'orange.
  // T : repère de la tête → modèle. Remplit TE (la tête), MA (la mâchoire), JO (les flammes des joues), et décrit dans
  // CRIN les mèches de la crinière (fabriquées par meche()).
  // Renvoie la charnière de la mâchoire.
  const teteV2 = (T, C, TE, MA, CRIN, JO) => {
    // lissée (sa demande du 02/12, « comme le requin ») : chaque bloc a ses coins et ses bords arrondis (arrondir), et
    // un ombrage lisse
    // le crâne et le museau, en facettes franches (arête au milieu du dessus)
    const crane = [
      anneauT(-0.42, [0.06, 0.64, 0.46, 0.5, 0.48, 0.0, 0.3, -0.12]),
      anneauT(0.2, [0.06, 0.8, 0.6, 0.62, 0.6, 0.02, 0.36, -0.04]),
      anneauT(0.72, [0.06, 0.74, 0.6, 0.6, 0.6, 0.02, 0.36, -0.02]),
      anneauT(1.05, [0.06, 0.48, 0.42, 0.39, 0.42, 0.02, 0.34, 0.0]),
      anneauT(1.75, [0.06, 0.38, 0.37, 0.33, 0.37, 0.02, 0.32, 0.0]),
      anneauT(2.0, [0.06, 0.32, 0.33, 0.28, 0.33, 0.02, 0.28, 0.0]),
      anneauT(2.12, [0.05, 0.24, 0.25, 0.2, 0.25, 0.04, 0.2, 0.02])
    ].map(r => r.map(T));
    poser(TE, enveloppe(arrondir(crane, 0.16), true), { c: C.vert, ...doux });
    // le casque du front, en visière : trois profils (côté gauche, milieu, côté droit). Le dessus descend un peu vers
    // l'avant ; son arête avant fait un V (le milieu plus bas et plus en avant), la visière tombe de là au-dessus des yeux
    const visiere = (x, a) => [
      [x, 0.5 + a * 0.06, -0.22],
      [x, 1.0 - a * 0.06, -0.22],
      [x, 0.82 + a * 0.11, 0.88 - a * 0.38],
      [x, 0.58 + a * 0.04, 0.92 - a * 0.37]
    ];
    poser(
      TE,
      // (le V du milieu reste net)
      enveloppe(
        arrondir(
          [visiere(-0.7, 1), visiere(0, 0), visiere(0.7, 1)].map(r => r.map(T)),
          0.12,
          { garde: [1] }
        ),
        true
      ),
      { c: C.vert, ...doux }
    );
    TE.sym(s => {
      // les yeux (son modèle du 02/12, dessin/images/divers/dragon-feu-tete2-oeil.jpg, l'œil de gauche ; le droit en miroir) :
      // un œil en pointe, en colère : le bord du haut droit, qui descend vers le milieu (sous le bord de la visière), le bord
      // du bas bien rond ; jaune, cerclé de noir ; un gros iris rouge rond, coupé par le bord du haut ; une pupille en croix
      // noire, droite. Posés en couches à plat sur la pente du front qui descend vers le museau (on les voit de face et de
      // dessus), sans ombre (canal 'g' : couleurs pures, comme son dessin).
      const Nf = vN([s * 0.2, 0.77, 0.606]),
        // un point (x, z) de la pente du front (le plan des anneaux du crâne en z 0,72 et 1,05), décollé de h le long
        // de sa normale
        surFront = (x, z, h) => vAdd(T([s * x, 0.74 - 0.259 * (x - 0.06) - 0.788 * (z - 0.72), z]), vSc(Nf, h)),
        O = [0.55, 0.71], // la pointe du haut (dehors)
        Pp = [0.17, 0.9], // la pointe du bas (vers le milieu ; les deux yeux ne se touchent pas)
        lo = Math.hypot(Pp[0] - O[0], Pp[1] - O[1]),
        u = [(Pp[0] - O[0]) / lo, (Pp[1] - O[1]) / lo],
        w = [-u[1], u[0]][1] > 0 ? [-u[1], u[0]] : [u[1], -u[0]], // vers le bas de l'œil
        B = 0.16, // la profondeur du bord rond
        // point de l'œil : d le long du bord du haut (de la pointe du haut), p en dessous
        oe = (d, p) => [O[0] + u[0] * d + w[0] * p, O[1] + u[1] * d + w[1] * p],
        bas = t => B * Math.sin(Math.PI * Math.pow(t, 1.35)),
        contour = [oe(-0.035, -0.004), oe(lo + 0.045, -0.004)];
      for (let i = 11; i >= 1; i--) contour.push(oe((i / 12) * lo, bas(i / 12)));
      // l'iris : un rond (rayon 0,6 B), son centre à 0,4 B sous le bord du haut, aux 3/5 de l'œil ; coupé par le bord du haut
      const ci = [0.6 * lo, 0.4 * B],
        rond = (r, n) => {
          const L2 = [];
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            L2.push(oe(ci[0] + Math.cos(a) * r, Math.max(0, ci[1] + Math.sin(a) * r)));
          }
          return L2;
        },
        // une couche plate : le contour (x, z), décollée de h, épaisse de e
        couche = (L2, h, e, c, grossir = 0) => {
          const m2 = [L2.reduce((a, q) => a + q[0], 0) / L2.length, L2.reduce((a, q) => a + q[1], 0) / L2.length],
            P3 = L2.map(q => {
              const dx = q[0] - m2[0],
                dz = q[1] - m2[1],
                l = Math.hypot(dx, dz) || 1;
              return surFront(q[0] + (dx / l) * grossir, q[1] + (dz / l) * grossir, h);
            });
          poser(
            TE,
            lame(
              P3,
              P3.map(() => e),
              surFront(m2[0], m2[1], h),
              e,
              Nf,
              {}
            ),
            { c, ch: 'g', jit: 0 }
          );
        };
      couche(contour, 0.02, 0.012, C.noir, 0.016); // le trait autour de l'œil
      couche(contour, 0.026, 0.012, C.oeilJaune);
      couche(rond(0.6 * B + 0.012, 20), 0.031, 0.01, C.noir); // le trait autour de l'iris
      couche(rond(0.6 * B, 20), 0.036, 0.01, C.oeilRouge);
      // la pupille en croix : une barre haut-bas (le long de la pente) et une barre gauche-droite
      const pc = oe(ci[0], ci[1]),
        R = 0.6 * B;
      for (const q of [
        [0.012, R * 0.72],
        [R * 0.6, 0.012]
      ])
        couche(
          [
            [pc[0] - q[0], pc[1] - q[1]],
            [pc[0] + q[0], pc[1] - q[1]],
            [pc[0] + q[0], pc[1] + q[1]],
            [pc[0] - q[0], pc[1] + q[1]]
          ],
          0.042,
          0.01,
          C.noir
        );
      // les narines : deux bosses rondes au bout du museau, percées d'un rond noir ; une de chaque côté du museau
      // (à sa demande le 02/12 : écartées, 45 cm entre leurs centres au lieu de 28, et remontées de 7 cm)
      TE.add(K.cyl(0.1, 0.1, 0.16, 10), {
        p: T([s * 0.225, 0.23, 2.09]),
        r: [Math.PI / 2, 0, 0],
        c: C.vert,
        ...doux
      });
      TE.add(K.cyl(0.06, 0.06, 0.02, 10), {
        p: T([s * 0.225, 0.23, 2.175]),
        r: [Math.PI / 2, 0, 0],
        c: C.noir,
        jit: 0
      });
      // les cornes ivoire, longues, en tube creux au bout, tirées vers le haut, l'extérieur et un peu l'arrière, usées par
      // les combats (corneUsee ; chacune à sa façon)
      const B0 = T([s * 0.44, 0.86, -0.06]),
        d = vN([s * 0.7, 0.66, -0.22]);
      corneUsee(TE, B0, d, 1.6, 0.1, s, s > 0 ? 731 : 737, C);
      TE.add(K.tube([vAdd(B0, vSc(d, 0.02)), vAdd(B0, vSc(d, 0.2))], [0.15, 0.15], 10), { c: C.vert, ...doux });
      // les flammes des joues : jaunes bordées d'orange, posées par-dessus la mâchoire (son dessin sans les flammes du
      // 02/12), qui partent vers l'arrière et montent un peu
      for (const q of [
        [0.58, 0.08, 0.36, 0.3, 1.35, 0.6],
        [0.54, -0.22, 0.12, -0.05, 1.05, 0.5]
      ]) {
        const A = T([s * q[0], q[1], q[2]]),
          U = vN([s * q[5], q[3], -0.8]);
        flammeDouble(JO, A, U, vSub([0, 1, 0], vSc(U, U[1])), q[4], C.jaune, C.bord);
      }
    });
    // le bas de la tête, vert, derrière la gueule (son dessin sans les flammes du 02/12 : vert au-dessus de la mâchoire) :
    // il bouche le dessous du crâne, du fond du U des lèvres à la nuque, à fleur des côtés du crâne ; la mâchoire, plus
    // large, le recouvre en bas
    poser(
      TE,
      enveloppe(
        arrondir(
          [
            anneauM(-0.42, [0.47, 0.0, 0.47, -0.15, 0.4, -0.3]),
            anneauM(0.2, [0.595, 0.02, 0.595, -0.15, 0.5, -0.35]),
            anneauM(0.72, [0.595, 0.02, 0.595, -0.15, 0.55, -0.35]),
            anneauM(0.97, [0.46, 0.02, 0.46, -0.1, 0.44, -0.25]),
            anneauM(1.08, [0.43, 0.0, 0.43, -0.1, 0.42, -0.22])
          ].map(r => r.map(T)),
          0.1
        ),
        true
      ),
      { c: C.vert, ...doux }
    );
    // la gueule fermée (ses dessins du 02/12 : dessin/images/divers/dragon-feu-tete2-gueule-profil.jpg et -face.jpg) :
    // les dents blanches entre deux grosses lèvres noires qui se rejoignent derrière en U arrondi. La lèvre du haut va
    // jusqu'au bout du museau (plus épaisse au milieu, devant) ; les dents et la lèvre du bas s'arrêtent 25 cm avant (le
    // museau avance au-dessus). Sur les dents, un trait noir sépare le haut et le bas : devant, un croc du bas pointé vers
    // le haut (de profil, et aux deux coins de face) ; plus loin, un croc du haut pointé vers le bas.
    const LB = 0.045, // l'épaisseur des lèvres (affinées à sa demande)
      HD = 0.16, // la hauteur des dents (un peu moins qu'au début : la mâchoire remontée de 4 cm, à sa demande)
      YB = -(2 * LB + HD), // le bas de la lèvre du bas (le haut de la mâchoire est caché dedans)
      ZD = 1.885, // l'avant des dents
      // la demi-largeur de la gueule le long du museau (le bord du museau)
      LG = [
        [0.9, 0.445],
        [1.05, 0.44],
        [1.75, 0.385],
        [2.0, 0.345],
        [2.135, 0.27]
      ],
      wB = z => {
        for (let i = 1; i < LG.length; i++)
          if (z <= LG[i][0])
            return (
              LG[i - 1][1] + ((LG[i][1] - LG[i - 1][1]) * Math.max(0, z - LG[i - 1][0])) / (LG[i][0] - LG[i - 1][0])
            );
        return LG[LG.length - 1][1];
      },
      rect = (z, w, y0, y1) => [
        [w, y0, z],
        [w, y1, z],
        [-w, y1, z],
        [-w, y0, z]
      ],
      // une barre le long du museau, de z0 à z1, de y0 (haut) à y1 (bas), large de la gueule + dw de chaque côté ;
      // rond : le bout arrière arrondi (un demi-cercle, de profil) ; ra : le rayon de ses coins
      barre = (z0, z1, y0, y1, dw, rond, ra) => {
        const R = [],
          r = (y0 - y1) / 2,
          ym = (y0 + y1) / 2,
          zc = rond ? z0 + r : z0;
        if (rond)
          for (let i = 1; i < 7; i++) {
            const t = (Math.PI / 2) * (i / 7),
              z = zc - r * Math.cos(t);
            R.push(rect(z, wB(z) + dw, ym + r * Math.sin(t), ym - r * Math.sin(t)));
          }
        for (const z of [zc, ...LG.map(q => q[0]).filter(z => z > zc && z < z1), z1])
          R.push(rect(z, wB(z) + dw, y0, y1));
        return enveloppe(
          arrondir(
            R.map(q => q.map(T)),
            ra
          ),
          true
        );
      };
    poser(TE, barre(0.97, ZD - 0.012, 0.02, YB, 0.015, true, 0.03), { c: C.noir, ...doux }); // les lèvres et le fond, en U
    poser(TE, barre(1.6, 2.135, 0.02, -LB, 0.015, false, 0.015), { c: C.noir, ...doux }); // la lèvre du haut, jusqu'au bout
    poser(TE, barre(1.6, ZD + 0.025, YB + LB, YB, 0.015, false, 0.015), { c: C.noir, ...doux }); // la lèvre du bas
    poser(TE, barre(1.02, ZD, -LB, -LB - HD, 0.027, true, 0.02), { c: 0xffffff, ...doux }); // les dents
    // la lèvre du haut, plus épaisse au milieu devant (de face, comme une moustache)
    const Pm = [];
    for (let i = 0; i <= 8; i++) {
      const u = (i / 8) * 2 - 1;
      Pm.push(T([0.17 * u, -LB - 0.04 * Math.cos((u * Math.PI) / 2), 2.09]));
    }
    Pm.push(T([0.17, -LB + 0.02, 2.09]), T([-0.17, -LB + 0.02, 2.09]));
    poser(
      TE,
      lame(
        Pm,
        Pm.map(() => 0.09),
        T([0, -LB - 0.005, 2.09]),
        0.09,
        [0, 0, 1],
        { f: 0.2, lisse: true }
      ),
      { c: C.noir, ...doux }
    );
    // le trait noir sur les dents : un trait droit de A à B large de w, tourné vers n (allongé de w/2 aux deux bouts pour
    // que les coins se touchent) ; une ligne : une suite de points [z ou x, p], p = la hauteur dans les dents (0 en haut, 1
    // en bas), posés par f
    const Tl = [],
      seg = (A, B, n, w) => {
        const d = vN(vSub(B, A)),
          c = vSc(vN(vX(n, d)), w / 2),
          A2 = vSub(A, vSc(d, w / 2)),
          B2 = vAdd(B, vSc(d, w / 2));
        Tl.push([vAdd(A2, c), vAdd(B2, c), vSub(B2, c), n], [vAdd(A2, c), vSub(B2, c), vSub(A2, c), n]);
      },
      ligne = (L, f, n) => {
        for (let i = 0; i < L.length - 1; i++) seg(f(L[i]), f(L[i + 1]), n, 0.016);
      },
      yp = p => -LB - p * HD;
    for (const s of [-1, 1]) {
      const cote = q => T([s * (wB(q[0]) + 0.031), yp(q[1]), q[0]]);
      // de profil : le croc du bas devant, la ligne, le croc du haut, puis un bout de ligne vers le fond
      ligne(
        [
          [ZD, 0.5],
          [1.863, 0.54],
          [1.806, 0.25],
          [1.756, 0.5],
          [1.299, 0.58],
          [1.249, 0.87],
          [1.239, 0.33]
        ],
        cote,
        [s, 0, 0]
      );
      ligne(
        [
          [1.155, 0.57],
          [1.04, 0.57]
        ],
        cote,
        [s, 0, 0]
      );
    }
    // de face : la ligne d'un coin à l'autre, avec un croc du bas pointé vers le haut près de chaque coin
    const wT = wB(ZD) + 0.027;
    ligne(
      [
        [-wT, 0.55],
        [-wT + 0.05, 0.55],
        [-wT + 0.1, 0.27],
        [-wT + 0.15, 0.55],
        [wT - 0.15, 0.55],
        [wT - 0.1, 0.27],
        [wT - 0.05, 0.55],
        [wT, 0.55]
      ],
      q => T([q[0], yp(q[1]), ZD + 0.004]),
      [0, 0, 1]
    );
    const oL = T([0, yp(0.5), 1.5]);
    poser(TE, [oL, forme(oL, Tl, false)], { c: C.noir, ch: 'g', jit: 0 });
    // la pointe noire du front : une grande pointe droite, et deux losanges noirs qui descendent sur l'arête du casque
    TE.add(K.cone(0.17, 0.9, 4), {
      p: T([0, 0.88, 0.28]),
      r: [-0.12, Math.PI / 4, 0],
      c: C.noir,
      ch: 's',
      jit: 0
    });
    for (const q of [
      [0.87, 0.58, 0.11],
      [0.845, 0.76, 0.085]
    ])
      TE.add(K.sph(q[2], 4, 2), {
        p: T([0, q[0], q[1]]),
        r: [0.17, Math.PI / 4, 0],
        s: [1, 0.55, 1.5],
        c: C.noir,
        ch: 's',
        jit: 0
      });
    // la crinière : de longues mèches de flamme bleues bordées d'orange, plantées derrière le casque, qui filent vers
    // l'arrière en montant et en s'ouvrant (de profil elles couchent le long du cou, de face elles montent autour de la
    // tête). Ici, seulement leur place : chaque mèche est fabriquée par meche(), en morceaux articulés qui ondulent au vent.
    // [écart du pied, hauteur du pied, ouverture, montée, roulis, longueur, demi-largeur au pied]
    [
      [0, 0.98, 0, 0.6, 1.57, 3.5, 0.38],
      [0.12, 0.99, 0.16, 0.8, 0.35, 3.0, 0.32],
      [0.24, 0.92, 0.38, 0.7, 1.1, 3.3, 0.36],
      [0.34, 0.86, 0.5, 0.58, 1.35, 3.1, 0.34],
      [0.42, 0.74, 0.62, 0.45, 0.75, 3.5, 0.38],
      [0.52, 0.48, 0.82, 0.2, 0.45, 3.2, 0.34],
      [0.48, 0.18, 0.75, -0.05, 0.25, 2.7, 0.3]
    ].forEach((q, g) => {
      for (const s of q[0] ? [-1, 1] : [1])
        CRIN.push({
          A: T([s * q[0], q[1], -0.2]),
          U: [s * Math.sin(q[2]), q[3], -Math.cos(q[2])],
          // la largeur : la verticale, penchée vers l'extérieur de « roulis » (à plat en haut, debout en bas)
          V: [s * Math.sin(q[4]), Math.cos(q[4]), 0],
          L: q[5],
          w: q[6],
          g
        });
    });
    // la mâchoire, d'une seule pièce (son dessin sans les flammes du 02/12,
    // dessin/images/divers/dragon-feu-tete2-machoire-sans-flammes.jpg) : un gros bloc couleur pêche, du menton jusque
    // sous la nuque. Sous la gueule, son haut est caché dans la lèvre du bas (le menton un peu en retrait) ; derrière le
    // fond du U des lèvres, son bord du haut remonte en biais jusque sous l'œil, puis file droit vers l'arrière ; le
    // dessous est plat, descend un peu vers l'arrière, fait un angle et remonte vers le cou. Derrière la gueule elle
    // déborde un peu du crâne (on la voit de côté : pêche dessous, vert dessus). Les flammes des joues se posent par-dessus.
    // Elle bouge à peine, sur sa charnière au fond (sous la nuque).
    // [x et y du bord du haut, x et y du milieu du côté, x et y du bas] à chaque z (repère de la tête)
    const CH = T([0, -0.1, 0.1]);
    poser(
      MA,
      enveloppe(
        arrondir(
          [
            anneauM(-0.42, [0.52, 0.06, 0.52, -0.12, 0.46, -0.28]),
            anneauM(0.0, [0.62, 0.06, 0.62, -0.2, 0.58, -0.4]),
            anneauM(0.34, [0.64, 0.06, 0.64, -0.3, 0.61, -0.52]),
            anneauM(0.43, [0.64, 0.0, 0.64, -0.3, 0.61, -0.55]),
            anneauM(0.55, [0.64, -0.07, 0.64, -0.36, 0.61, -0.53]),
            anneauM(0.72, [0.63, -0.15, 0.63, -0.38, 0.6, -0.5]),
            anneauM(0.86, [0.55, -0.2, 0.55, -0.38, 0.53, -0.48]),
            anneauM(0.95, [0.5, -0.215, 0.5, -0.38, 0.48, -0.47]),
            // sous la gueule : un peu moins large que les lèvres
            anneauM(0.99, [0.43, -0.22, 0.43, -0.39, 0.42, -0.47]),
            anneauM(1.2, [0.42, -0.22, 0.42, -0.38, 0.41, -0.46]),
            anneauM(1.74, [0.38, -0.22, 0.38, -0.38, 0.37, -0.45]),
            anneauM(1.8, [0.37, -0.22, 0.37, -0.36, 0.36, -0.42]),
            anneauM(1.885, [0.36, -0.22, 0.36, -0.26, 0.35, -0.29])
          ].map(r => r.map(T)),
          0.12
        ),
        true
      ),
      { c: C.peche, ...doux }
    );
    return CH;
  };

  // fabrique le dragon. O = [x, y, z] : la nuque (la tête regarde vers +Z, le corps part vers −Z).
  // vol : { sp, w } pour le faire tourner autour de l'axe vertical qui passe par l'origine (la tête devient la pièce qui tourne) ;
  // w : vitesse de sa vague (plus vive en vol, pour que le corps « pousse » sur l'air au lieu de glisser).
  // v2 : la version « tête 2 » (sa nouvelle tête, ses couleurs) ; le reste du dragon est le même
  const dragon = (O, vol, v2) => {
    const w = (vol && vol.w) || W,
      C = v2 ? Object.assign({}, COUL, COUL2) : COUL,
      // tête 2 : lissée (« comme le requin ») ; les formes rondes du corps et des pattes ont 1,5 fois plus de côtés
      nb = n => (v2 ? Math.round(n * 1.5) : n);
    const J = [];
    for (let k = 0; k <= N; k++) J.push([O[0], O[1], O[2] - k * L]);
    // repère de la tête : point (x, y, z) de la tête → modèle
    const T = q => [O[0] + q[0], O[1] + q[1], O[2] + q[2]];
    const TE = K.make(500),
      MA = K.make(501),
      MO = K.make(502),
      FQ = K.make(503),
      JO = K.make(504),
      CRIN = [],
      SEG = [],
      parts = [];
    // la charnière de la mâchoire (pivot de la pièce animée)
    let CH;

    // ===== la tête 2 : voir teteV2, plus bas
    if (v2) CH = teteV2(T, C, TE, MA, CRIN, JO);
    // ===== la tête (claire, comme sur son dessin), museau vers +Z
    else {
      const crane = [
        anneauT(-0.38, [0.24, 0.5, 0.44, 0.32, 0.46, -0.12, 0.26, -0.3]),
        anneauT(0.1, [0.34, 0.7, 0.62, 0.46, 0.64, -0.04, 0.36, -0.2]),
        anneauT(0.68, [0.33, 0.64, 0.56, 0.44, 0.56, -0.02, 0.32, -0.1]),
        anneauT(1.2, [0.26, 0.44, 0.43, 0.32, 0.43, -0.02, 0.26, -0.08]),
        anneauT(1.72, [0.25, 0.38, 0.39, 0.27, 0.39, -0.02, 0.24, -0.06]),
        anneauT(2.04, [0.14, 0.29, 0.23, 0.2, 0.23, 0.0, 0.14, -0.04])
      ].map(r => r.map(T));
      poser(TE, enveloppe(adoucir(crane, 0.22, 2), true), Object.assign({ c: C.creme }, doux));
      // le front bombé au-dessus des yeux
      TE.sym(s => {
        TE.add(K.sph(0.2, 8, 6), {
          p: T([s * 0.3, 0.56, 0.82]),
          s: [1.05, 0.6, 1.5],
          r: [0.2, s * 0.25, 0],
          c: C.creme,
          ...doux
        });
        // les joues gonflées (les babines de son dessin)
        TE.add(K.sph(0.22, 8, 6), {
          p: T([s * 0.38, 0.02, 1.48]),
          s: [0.9, 0.75, 1.35],
          c: C.creme,
          ...doux
        });
      });
      // l'intérieur de la gueule, sombre, et la gorge
      const fond = (z, w, y1) => [
        [w, -0.02, z],
        [w, y1, z],
        [-w, y1, z],
        [-w, -0.02, z]
      ];
      poser(TE, enveloppe([fond(0.3, 0.4, -0.2), fond(0.95, 0.34, -0.36), fond(1.6, 0.2, -0.54)].map(r => r.map(T))), {
        c: C.gueule,
        jit: 0
      });
      // les dents du haut, pointes en bas, et deux crocs devant
      const bordHaut = [
        [-0.5, -0.03, 0.42],
        [-0.42, -0.03, 1.15],
        [-0.33, -0.03, 1.72],
        [-0.14, -0.03, 1.98],
        [0.14, -0.03, 1.98],
        [0.33, -0.03, 1.72],
        [0.42, -0.03, 1.15],
        [0.5, -0.03, 0.42]
      ].map(T);
      poser(TE, dents(bordHaut, 17, 0.17, [0, -1, 0], 0), {
        c: 0xffffff,
        jit: 0
      });
      TE.sym(s => {
        TE.add(K.cone(0.06, 0.3, 5), {
          p: T([s * 0.27, -0.16, 1.82]),
          r: [Math.PI, 0, s * 0.1],
          c: 0xffffff,
          jit: 0
        });
        // les narines : deux bosses au bout du museau, percées d'un trou sombre
        TE.add(K.sph(0.12, 7, 5), {
          p: T([s * 0.15, 0.3, 1.9]),
          s: [1, 0.8, 1.1],
          c: C.creme,
          ...doux
        });
        TE.add(K.sph(0.055, 6, 4), {
          p: T([s * 0.17, 0.35, 1.99]),
          s: [1, 0.6, 0.6],
          c: C.noir,
          jit: 0
        });
        // les yeux rouges, lumineux, à pupille fendue noire, sous un sourcil noir qui descend vers le museau (colère)
        TE.group({ p: T([s * 0.47, 0.42, 0.86]), r: [0, s * 0.62, 0] }, g => {
          g.add(K.sph(0.13, 8, 6), {
            s: [0.55, 0.85, 1.3],
            c: C.oeil,
            ch: 'g',
            ...doux
          });
          g.add(K.sph(0.13, 6, 4), {
            p: [s * 0.04, 0, 0.02],
            s: [0.25, 0.75, 0.3],
            c: C.noir,
            ch: 'g',
            ...doux
          });
        });
        TE.add(K.box(0.07, 0.06, 0.4), {
          p: T([s * 0.44, 0.57, 0.86]),
          r: [0.4, s * 0.55, s * 0.5],
          c: C.noir,
          jit: 0
        });
        // les cornes noires, longues, tirées vers l'arrière et le haut
        TE.add(
          K.tube(
            K.curve(
              [
                [s * 0.28, 0.6, 0.35],
                [s * 0.44, 1.0, 0.12],
                [s * 0.62, 1.5, -0.28],
                [s * 0.8, 1.95, -0.82]
              ].map(T),
              10
            ),
            [0.14, 0.12, 0.09, 0.05, 0]
          ),
          { c: C.noir, ch: 's', ...doux }
        );
        // l'anneau clair au pied de chaque corne
        TE.add(K.cyl(0.17, 0.17, 0.12, 8), {
          p: T([s * 0.29, 0.62, 0.33]),
          r: [-0.75, 0, s * -0.25],
          c: C.creme,
          ...doux
        });
        // les longues moustaches, qui partent du museau et retombent derrière (pièce animée : elles ondulent)
        MO.add(
          K.tube(
            K.curve(
              [
                [s * 0.3, 0.12, 1.86],
                [s * 0.78, 0.06, 1.98],
                [s * 1.3, -0.12, 1.66],
                [s * 1.62, -0.5, 0.98],
                [s * 1.66, -0.96, 0.25],
                [s * 1.5, -1.32, -0.38]
              ].map(T),
              12
            ),
            [0.06, 0.055, 0.045, 0.035, 0.025, 0.015]
          ),
          { c: C.creme, ...doux }
        );
        // les poils des joues, en pointes vers l'arrière
        for (const q of [
          [0.0, -0.05, 0.3],
          [-0.25, -0.22, 0.22],
          [0.22, 0.12, 0.34]
        ]) {
          const A = T([s * 0.58, q[0], q[2]]),
            d = vN([s * 0.55, q[1], -0.85]),
            v = vN(vSub([0, 1, 0], vSc(d, d[1])));
          poser(
            TE,
            lame(
              plan(A, d, v, [
                [0, 0.1],
                [0.25, 0.06],
                [0.5, -0.02],
                [0.22, -0.05],
                [0, -0.1]
              ]),
              [0.06, 0.04, 0, 0.03, 0.06],
              plan(A, d, v, [[0.12, 0]])[0],
              0.06,
              vX(d, v),
              { f: 0.2, garde: [2], lisse: true }
            ),
            { c: C.creme, ...doux }
          );
        }
        // la collerette verte autour de la nuque : des pointes vers l'arrière, comme sur son dessin
        for (const q of [
          [0.42, 0.25, 0.75],
          [0.5, -0.1, 0.6],
          [0.36, 0.52, 0.85]
        ]) {
          const A = T([s * q[0], q[1], -0.2]),
            d = vN([s * 0.35, q[1] * 0.6, -1]),
            v = vN(vX(vX(d, [s, 0, 0]), d));
          poser(
            TE,
            lame(
              plan(A, d, v, [
                [-0.05, 0.16],
                [0.35 * q[2], 0.1],
                [0.75 * q[2], 0.12],
                [0.55 * q[2], -0.02],
                [0.25 * q[2], -0.08],
                [-0.05, -0.14]
              ]),
              [0.12, 0.07, 0, 0.04, 0.07, 0.12],
              plan(A, d, v, [[0.18, 0]])[0],
              0.12,
              vX(d, v),
              { f: 0.22, garde: [2], lisse: true }
            ),
            { c: C.vert, ...doux }
          );
        }
      });
      // la crête de flamme rouge sur le front, entre les cornes
      poser(
        TE,
        lame(
          [
            [0, 0.5, 1.12],
            [0, 0.82, 0.86],
            [0, 0.92, 0.98],
            [0, 1.02, 0.66],
            [0, 1.42, 0.5],
            [0, 1.2, 0.36],
            [0, 1.3, 0.12],
            [0, 0.95, 0.12],
            [0, 0.62, 0.06]
          ].map(T),
          [0.12, 0.08, 0, 0.07, 0, 0.06, 0, 0.08, 0.12],
          T([0, 0.78, 0.5]),
          0.12,
          [1, 0, 0],
          { f: 0.22, garde: [2, 4, 6], lisse: true }
        ),
        { c: C.rouge, c2: C.rougeH, ...doux }
      );
      // les pointes vertes du haut de la nuque, la crinière blanche en mèches derrière la tête
      poser(
        TE,
        lame(
          [
            [0, 0.45, 0.2],
            [0, 0.85, -0.05],
            [0, 0.98, -0.42],
            [0, 0.8, -0.3],
            [0, 0.9, -0.75],
            [0, 0.55, -0.6],
            [0, 0.4, -0.45]
          ].map(T),
          [0.14, 0.08, 0, 0.06, 0, 0.1, 0.14],
          T([0, 0.6, -0.25]),
          0.14,
          [1, 0, 0],
          { f: 0.22, garde: [2, 4], lisse: true }
        ),
        { c: C.vert, ...doux }
      );

      // la mâchoire du bas, ouverte (charnière sous les joues), avec sa langue et sa rangée de dents
      CH = T([0, -0.12, 0.22]);
      const OUV = 0.3;
      MA.group({ p: CH, r: [OUV, 0, 0] }, g => {
        poser(
          g,
          enveloppe(
            adoucir(
              [
                anneauM(-0.12, [0.5, 0.02, 0.48, -0.24, 0.24, -0.4]),
                anneauM(0.55, [0.45, 0.02, 0.43, -0.22, 0.2, -0.36]),
                anneauM(1.15, [0.36, 0.02, 0.33, -0.18, 0.15, -0.3]),
                anneauM(1.62, [0.24, 0.02, 0.2, -0.12, 0.08, -0.2])
              ],
              0.22,
              2
            ),
            true
          ),
          { c: C.creme, ...doux }
        );
        g.add(K.sph(0.3, 8, 5), {
          p: [0, 0.02, 0.75],
          s: [0.85, 0.22, 2.0],
          c: C.langue,
          ...doux
        });
        poser(
          g,
          dents(
            [
              [-0.4, 0.03, 0.12],
              [-0.32, 0.03, 0.95],
              [-0.17, 0.03, 1.48],
              [0.17, 0.03, 1.48],
              [0.32, 0.03, 0.95],
              [0.4, 0.03, 0.12]
            ],
            15,
            0.15,
            [0, 1, 0],
            0.5
          ),
          { c: 0xffffff, jit: 0 }
        );
        g.sym(s =>
          g.add(K.cone(0.055, 0.26, 5), {
            p: [s * 0.22, 0.14, 1.35],
            r: [0, 0, s * -0.1],
            c: 0xffffff,
            jit: 0
          })
        );
        // la barbe : trois pointes claires sous le menton
        for (const x of [-0.12, 0, 0.12])
          g.add(K.cone(0.07, 0.42, 5), {
            p: [x, -0.42, 1.1 - Math.abs(x)],
            r: [-2.5, 0, x * 2],
            c: C.cremeO,
            ...doux
          });
      });
    }

    // ===== le corps : un anneau vert par pièce (une capsule de la jointure k-1 à la jointure k), le ventre en écailles claires
    const hautFlamme = k =>
      k < 3 ? 0 : k <= 4 ? 0.42 + (k - 3) * 0.16 : k <= 10 ? 0.78 : Math.max(0.3, 0.78 - (k - 10) * 0.08);
    for (let k = 1; k <= N; k++) {
      const b = K.make(510 + k),
        A = J[k - 1],
        r0 = RAY[k - 1],
        r1 = RAY[k],
        rz = z => r0 + (r1 - r0) * Math.min(1, Math.max(0, -z / L));
      // la capsule : demi-boule devant (autour de la jointure), demi-boule derrière (autour de la suivante)
      const prof = [[0, -L - r1]];
      for (const a of [0.7, 1.15, 1.45]) prof.push([r1 * Math.sin(a), -L - r1 * Math.cos(a)]);
      prof.push([r1, -L], [r0, 0]);
      for (const a of [1.15, 0.7, 0.32]) prof.push([r0 * Math.sin(a), r0 * Math.cos(a)]);
      prof.push([0, r0]);
      b.add(K.lathe(prof, nb(10)), {
        p: A,
        r: [Math.PI / 2, 0, 0],
        // tête 2 : la peau sous les écailles est plus sombre (on la voit entre elles, comme les traits de son dessin)
        c: v2 ? C.peau : C.vert,
        ...doux
      });
      // deux écailles du ventre par anneau : plaques courbes sous le corps, le bord arrière un peu relevé
      for (const e of [0, 1]) {
        const z0 = -0.04 - e * L * 0.5,
          z1 = z0 - L * 0.5 + 0.05,
          G = [],
          NN = [];
        for (const t of [0, 0.55, 1]) {
          const z = z0 + (z1 - z0) * t,
            rr = rz(z) + 0.03 + t * t * 0.035,
            ligne = [],
            nl = [];
          for (let j = 0; j <= 5; j++) {
            const a = -1.2 + (j / 5) * 2.4,
              n = [Math.sin(a), -Math.cos(a), 0];
            ligne.push(vAdd(A, [n[0] * rr, n[1] * rr * 0.96, z]));
            nl.push(n);
          }
          G.push(ligne);
          NN.push(nl);
        }
        poser(b, plaque(G, NN, 0.09), { c: C.creme, ...doux });
      }
      // tête 2 : des écailles sur le dos et les flancs (sa photo du 02/12, dessin/images/divers/dragon-feu-tete2-ecailles.jpg ;
      // puis « beaucoup plus, et un peu plus petites ») : des écailles de poisson, rondes vers la queue, qui se chevauchent,
      // en rangées décalées d'une demi-écaille. Chacune est une tuile courbe posée sur l'anneau : son bord avant à fleur de
      // peau (caché sous la rangée d'avant), son bord rond relevé, avec un trait sombre (comme son encre) et une petite
      // tranche. Toutes les écailles d'un anneau forment deux pièces (le vert, le trait).
      if (v2) {
        const RANGS = 5, // rangées par anneau
          LARG = 0.19, // largeur d'une écaille (m)
          AMAX = 1.85, // de chaque côté du dos, jusqu'aux écailles claires du ventre
          S = (a, z, h) => {
            const r = rz(z) + h;
            return vAdd(A, [Math.sin(a) * r, Math.cos(a) * r, z]);
          },
          T = [],
          Tn = [];
        for (let i = 0; i < RANGS; i++) {
          const z0 = 0.04 - (i * L) / RANGS,
            zb = z0 - (L / RANGS) * 1.45,
            zc = z0 - (z0 - zb) * 0.3,
            n = Math.max(4, Math.round((2 * AMAX * rz(zc)) / LARG)),
            da = (2 * AMAX) / n,
            dec = (k * RANGS + i) % 2 ? 0.5 : 0;
          for (let j = 0; j < n - (dec ? 1 : 0); j++) {
            const a = -AMAX + (j + 0.5 + dec) * da,
              ha = da * 0.6,
              lev = z => 0.006 + 0.032 * Math.min(1, Math.max(0, (z0 - z) / (z0 - zb))),
              // le contour, sur la peau : les deux coins avant, puis le bord rond, de droite à gauche
              Q = [
                [a - ha * 0.9, z0],
                [a + ha * 0.9, z0]
              ];
            for (let t = 0; t <= 4; t++) {
              const th = (t / 4) * Math.PI;
              Q.push([a + ha * Math.cos(th), zc - (zc - zb) * Math.sin(th)]);
            }
            const H = Q.map(q => S(q[0], q[1], lev(q[1]))),
              B = Q.map(q => S(q[0], q[1], -0.01)),
              cz = (z0 + zb) / 2,
              c = S(a, cz, lev(cz) + 0.006),
              dehors = [Math.sin(a), Math.cos(a), 0],
              // le trait du bord rond : une bande de 2 cm le long du bord, à l'intérieur
              I = H.map((p, q) => (q < 2 ? p : vAdd(p, vSc(vN(vSub(c, p)), 0.02))));
            for (let q = 0; q < Q.length; q++) {
              const q2 = (q + 1) % Q.length;
              T.push([c, I[q], I[q2], dehors]);
              // le bord rond : le trait dessus, la tranche dessous
              if (q >= 2 && q2 >= 2)
                Tn.push(
                  [H[q], H[q2], I[q2], dehors],
                  [H[q], I[q2], I[q], dehors],
                  [H[q], H[q2], B[q2], vSub(moy([H[q], H[q2]]), c)],
                  [H[q], B[q2], B[q], vSub(moy([H[q], H[q2]]), c)]
                );
            }
          }
        }
        poser(b, [A, forme(A, T, true)], { c: C.vert, ...doux });
        poser(b, [A, forme(A, Tn, true)], { c: C.trait, ...doux });
      }
      // la flamme du dos : trois langues penchées vers l'arrière
      const h = hautFlamme(k);
      if (h > 0) {
        const y0 = r0 * 0.72,
          P = [
            [0, y0, 0.05],
            [0, r0 + h * 0.25, -0.05],
            [0, r0 + h * 0.7, -0.32],
            [0, r0 + h * 0.3, -0.3],
            [0, r0 + h, -0.66],
            [0, r0 + h * 0.36, -0.6],
            [0, rz(-0.8) + h * 0.62, -1.02],
            [0, rz(-0.8) * 0.8, -0.85]
          ].map(q => vAdd(A, q));
        poser(
          b,
          lame(P, [0.13, 0.09, 0, 0.06, 0, 0.06, 0, 0.12], vAdd(A, [0, r0 + h * 0.15, -0.45]), 0.12, [1, 0, 0], {
            f: 0.22,
            garde: [2, 4, 6],
            lisse: true
          }),
          { c: C.flamme, c2: C.flammeH, ...doux }
        );
      }
      // sur la moitié arrière, des flammes plus petites de chaque côté, couchées vers l'arrière
      if (k >= 6 && k <= 15)
        b.sym(s => {
          const rr = rz(-0.45),
            a = 1.05,
            n = [s * Math.sin(a), Math.cos(a), 0],
            // (tête 2 : posées sur les écailles, pas dessous)
            R = v2 ? rr + 0.04 : rr * 0.8,
            base = vAdd(A, [n[0] * R, n[1] * R, -0.45]),
            hh = h * 0.6,
            v = n,
            d = [0, 0, -1];
          poser(
            b,
            lame(
              plan(base, d, v, [
                [-0.3, 0],
                [-0.1, hh * 0.55],
                [0.08, hh * 0.32],
                [0.3, hh],
                [0.34, hh * 0.3],
                [0.55, hh * 0.6],
                [0.4, 0]
              ]),
              [0.1, 0, 0.05, 0, 0.05, 0, 0.1],
              plan(base, d, v, [[0.15, hh * 0.15]])[0],
              0.1,
              vX(d, v),
              { f: 0.2, garde: [1, 3, 5], lisse: true }
            ),
            { c: C.flamme, c2: C.flammeH, ...doux }
          );
        });
      // la crinière blanche le long de la nuque : des mèches qui flottent vers l'arrière
      if (v2 && k <= 2)
        for (const q of [
          [-0.6, 0.95],
          [0.6, 0.85]
        ]) {
          const a = q[0] * (k === 1 ? 1 : -1),
            n = [Math.sin(a), Math.cos(a), 0],
            base = vAdd(A, [n[0] * r0 * 0.8, n[1] * r0 * 0.8, -0.25]);
          flammeDouble(
            b,
            base,
            vN(vAdd(vSc(n, 0.35), [0, 0, -1])),
            [Math.cos(a), -Math.sin(a), 0],
            q[1],
            C.bleu,
            C.bord
          );
        }
      if (k <= 3 && !v2)
        for (const s of [-1, 0, 1]) {
          const rr = r0 * 0.85,
            a = s * 0.55,
            n = [Math.sin(a), Math.cos(a), 0],
            base = vAdd(A, [n[0] * rr, n[1] * rr, -0.15 - Math.abs(s) * 0.2]),
            d = vN([s * 0.25, 0.35, -1]),
            v = vN(vX(vX(d, n), d)),
            l = 1.1 - Math.abs(s) * 0.3 - k * 0.12;
          poser(
            b,
            lame(
              plan(base, d, v, [
                [-0.05, 0.14],
                [l * 0.45, 0.16],
                [l, 0.22],
                [l * 0.7, 0.02],
                [l * 0.85, -0.06],
                [l * 0.4, -0.08],
                [-0.05, -0.14]
              ]),
              [0.1, 0.05, 0, 0.03, 0, 0.05, 0.1],
              plan(base, d, v, [[l * 0.2, 0]])[0],
              0.1,
              vX(d, v),
              { f: 0.22, garde: [2, 4], lisse: true }
            ),
            { c: C.poil, c2: C.poilH, ...doux }
          );
        }
      // le bout de la queue : une grande flamme en trois lames, et un cœur de flamme lumineux
      if (k === N) {
        const B = J[N];
        for (const a of [0, 2.1, -2.1]) {
          const n = [Math.sin(a), Math.cos(a), 0],
            d = [0, 0, -1];
          poser(
            b,
            lame(
              plan(B, d, n, [
                [-0.35, 0],
                [0.1, 0.32],
                [0.45, 0.24],
                [1.05, 0.62],
                [0.8, 0.12],
                [1.35, 0.05],
                [0.85, -0.12],
                [0.4, -0.08],
                [-0.2, -0.06]
              ]),
              [0.1, 0.06, 0.04, 0, 0.04, 0, 0.04, 0.06, 0.1],
              plan(B, d, n, [[0.3, 0.06]])[0],
              0.1,
              vX(d, n),
              { f: 0.2, garde: [3, 5], lisse: true }
            ),
            { c: C.flamme, c2: C.flammeH, ...doux }
          );
        }
        // (pièce animée : elle vacille)
        SH.flame(FQ, {
          p: vAdd(B, [0, 0, -0.1]),
          r: [-Math.PI / 2, 0, 0],
          s: 1.5
        });
      }
      SEG.push(b);
    }

    // ===== les quatre pattes (sa demande « complète-le ») : cuisse verte, avant-bras clair, trois doigts aux griffes noires
    // av : patte avant (tendue vers l'avant) ou arrière ; s : côté ; boule : la patte avant droite tient sa boule au trèfle
    const patte = (k, av, s, boule) => {
      const b = K.make(540 + k * 2 + (s > 0 ? 1 : 0)),
        r = RAY[k],
        A = vAdd(J[k - 1], [s * r * 0.62, -r * 0.42, -L * 0.5]),
        f = av ? 1 : -1,
        G = vAdd(A, [s * 0.36, -0.3, f * 0.2]),
        P = vAdd(G, [s * 0.1, -0.3 + (boule ? 0.22 : 0), f * 0.3 + (boule ? 0.18 : 0)]);
      b.add(K.tube(K.curve([A, vAdd(A, [s * 0.18, -0.1, f * 0.08]), G], 6), [0.3, 0.26, 0.2], nb(8)), {
        c: C.vert,
        ...doux
      });
      b.add(K.tube(K.curve([G, vAdd(G, [s * 0.06, -0.16, f * 0.15]), P], 6), [0.19, 0.17, 0.15], nb(8)), {
        c: C.creme,
        ...doux
      });
      // la touffe de flamme au coude
      poser(
        b,
        lame(
          plan(
            G,
            [0, 0, -f],
            [0, 1, 0],
            [
              [-0.12, 0.1],
              [0.3, 0.32],
              [0.2, 0.08],
              [0.5, 0.05],
              [0.15, -0.12]
            ]
          ),
          [0.07, 0, 0.04, 0, 0.07],
          vAdd(G, [0, 0.04, -f * 0.1]),
          0.07,
          [1, 0, 0],
          { f: 0.2, garde: [1, 3], lisse: true }
        ),
        { c: C.flamme, c2: C.flammeH, ...doux }
      );
      // la main et ses trois doigts griffus
      b.add(K.sph(0.19, nb(8), nb(6)), {
        p: P,
        s: [1.1, 0.8, 1.2],
        c: C.creme,
        ...doux
      });
      for (const a of [-0.55, 0, 0.55]) {
        const d = vN([s * 0.25 + Math.sin(a) * 0.9, boule ? 0.35 : -0.55, f * Math.cos(a) * 0.9]),
          q1 = vAdd(P, vSc(d, 0.15)),
          q2 = vAdd(q1, vAdd(vSc(d, 0.17), [0, boule ? 0.12 : -0.08, 0]));
        b.add(K.tube([q1, q2], [0.08, 0.065], nb(6)), { c: C.creme, ...doux });
        // la griffe noire, recourbée vers le creux de la main
        const dg = vN(vSub(q2, q1)),
          cr = [0, boule ? 0.05 : -0.07, 0];
        b.add(K.tube([q2, vAdd(q2, vSc(dg, 0.12)), vAdd(vAdd(q2, vSc(dg, 0.22)), cr)], [0.065, 0.045, 0], nb(5)), {
          c: C.noir,
          jit: 0,
          // (tête 2 : griffes lisses)
          flat: !v2
        });
      }
      // la boule noire au trèfle vert (dans la patte avant droite)
      if (boule) {
        const Bo = vAdd(P, [s * 0.05, 0.34, f * 0.18]);
        b.add(K.sph(0.22, 10, 8), { p: Bo, c: C.noir, ch: 's', ...doux });
        const vers = vN([s * 0.6, 0.1, f * 0.8]),
          U = vN(vX([0, 1, 0], vers)),
          V = vX(vers, U),
          M = vAdd(Bo, vSc(vers, 0.21));
        for (const a of [0, 2.09, 4.19])
          b.add(K.sph(0.055, 6, 4), {
            p: vAdd(M, vAdd(vSc(U, Math.sin(a) * 0.065), vSc(V, Math.cos(a) * 0.065 + 0.02))),
            s: [1, 1, 0.5],
            c: C.trefle,
            ch: 'g',
            ...doux
          });
        b.add(K.box(0.025, 0.09, 0.02), {
          p: vAdd(M, vSc(V, -0.07)),
          c: C.trefle,
          ch: 'g',
          jit: 0
        });
      }
      return { b, pivot: A };
    };

    // ===== tête 2 : les pattes d'après son dessin du 02/12 (dessin/images/divers/dragon-feu-tete2-pattes.jpg ; la patte de
    // gauche au premier plan, la droite pareille en miroir, sans la boule au trèfle). Le bras descend de l'épaule ; au
    // coude, une pointe vers l'arrière ; l'avant-bras repart vers l'avant (vers la tête ; vers la queue pour les pattes
    // arrière) ; une main claire refermée, trois doigts aux griffes noires. Écailles de poisson vertes sur le dehors et le
    // derrière du bras (le dessous de l'avant-bras), pêche sur le devant et le dedans. À l'épaule, une grande flamme bleue
    // bordée d'orange qui file vers l'arrière le long du corps.
    const patteV2 = (k, av, s) => {
      const b = K.make(540 + k * 2 + (s > 0 ? 1 : 0)),
        r = RAY[k],
        f = av ? 1 : -1,
        A = vAdd(J[k - 1], [s * r * 0.62, -r * 0.42, -L * 0.5]),
        G = vAdd(A, [s * 0.22, -0.9, -f * 0.12]), // le coude
        P = vAdd(G, [s * 0.04, -0.12, f * 0.72]), // le poignet
        Tv = [],
        Tt = [],
        Tp = [];
      // un morceau de membre de P0 à P1, rayons r0 → r1 ; ses écailles centrées sur la direction « dehors » cd, sur
      // ±AM radians ; rangs : nombre de rangées
      const membre = (P0, P1, r0, r1, cd, AM, rangs) => {
        const lg = Math.hypot(...vSub(P1, P0)),
          d = vSc(vSub(P1, P0), 1 / lg),
          c0 = vN(vSub(cd, vSc(d, vDot(cd, d)))),
          e2 = vX(d, c0),
          rad = a => vAdd(vSc(c0, Math.cos(a)), vSc(e2, Math.sin(a))),
          Sm = (a, u, h) => vAdd(vAdd(P0, vSc(d, u * lg)), vSc(rad(a), r0 + (r1 - r0) * u + h));
        // la chair pêche (tout le tour)
        b.add(K.tube([P0, P1], [r0, r1], nb(8)), { c: C.peche, ...doux });
        // la peau sombre sous les écailles (on la voit entre elles, comme sur le corps)
        const na = 10,
          nu = 4;
        for (let i = 0; i < na; i++)
          for (let j = 0; j < nu; j++) {
            const a0 = -AM - 0.05 + ((2 * AM + 0.1) * i) / na,
              a1 = -AM - 0.05 + ((2 * AM + 0.1) * (i + 1)) / na,
              u0 = j / nu,
              u1 = (j + 1) / nu,
              p = [Sm(a0, u0, 0.004), Sm(a1, u0, 0.004), Sm(a1, u1, 0.004), Sm(a0, u1, 0.004)],
              n = rad((a0 + a1) / 2);
            Tp.push([p[0], p[1], p[2], n], [p[0], p[2], p[3], n]);
          }
        // les écailles : rangées du haut du membre vers le bout, le bord rond vers le bout (chaque rangée couvre le pied
        // de la suivante), décalées d'une demi-écaille
        for (let i = 0; i < rangs; i++) {
          const u0 = (i - 0.3) / rangs,
            ub = Math.min(1.04, u0 + 1.45 / rangs),
            uc = u0 + (ub - u0) * 0.3,
            rm = r0 + (r1 - r0) * uc,
            n = Math.max(3, Math.round((2 * AM * rm) / 0.13)),
            da = (2 * AM) / n,
            dec = i % 2 ? 0.5 : 0;
          for (let j = 0; j < n - (dec ? 1 : 0); j++) {
            const a = -AM + (j + 0.5 + dec) * da,
              ha = da * 0.6,
              lev = u => 0.006 + 0.022 * Math.min(1, Math.max(0, (u - u0) / (ub - u0))),
              Q = [
                [a - ha * 0.9, u0],
                [a + ha * 0.9, u0]
              ];
            for (let t = 0; t <= 4; t++) {
              const th = (t / 4) * Math.PI;
              Q.push([a + ha * Math.cos(th), uc + (ub - uc) * Math.sin(th)]);
            }
            const H = Q.map(q => Sm(q[0], q[1], lev(q[1]))),
              B = Q.map(q => Sm(q[0], q[1], -0.005)),
              um = (u0 + ub) / 2,
              c = Sm(a, um, lev(um) + 0.005),
              dehors = rad(a),
              I = H.map((p, q) => (q < 2 ? p : vAdd(p, vSc(vN(vSub(c, p)), 0.016))));
            for (let q = 0; q < Q.length; q++) {
              const q2 = (q + 1) % Q.length;
              Tv.push([c, I[q], I[q2], dehors]);
              if (q >= 2 && q2 >= 2)
                Tt.push(
                  [H[q], H[q2], I[q2], dehors],
                  [H[q], I[q2], I[q], dehors],
                  [H[q], H[q2], B[q2], vSub(moy([H[q], H[q2]]), c)],
                  [H[q], B[q2], B[q], vSub(moy([H[q], H[q2]]), c)]
                );
            }
          }
        }
      };
      // le bras (les écailles derrière et dehors) et l'avant-bras (dessous et dehors)
      membre(A, G, 0.2, 0.16, [s * 0.7, 0, -f], 1.75, 8);
      membre(G, P, 0.15, 0.12, [s * 0.6, -1, 0], 1.75, 6);
      poser(b, [A, forme(A, Tp, true)], { c: C.peau, ...doux });
      poser(b, [A, forme(A, Tv, true)], { c: C.vert, ...doux });
      poser(b, [A, forme(A, Tt, true)], { c: C.trait, ...doux });
      // le coude : une boule pêche, et la pointe verte vers l'arrière
      b.add(K.sph(0.16, nb(8), nb(6)), { p: G, c: C.peche, ...doux });
      {
        const dp = vN([s * 0.25, -0.35, -f]),
          u = vN(vX(dp, [0, 1, 0])),
          v = vX(u, dp),
          base = vSub(G, vSc(dp, 0.02)),
          bout = vAdd(G, vSc(dp, 0.38)),
          Tc = [],
          nc = 8;
        for (let i = 0; i < nc; i++) {
          const a0 = (i / nc) * Math.PI * 2,
            a1 = ((i + 1) / nc) * Math.PI * 2,
            pa = vAdd(base, vAdd(vSc(u, Math.cos(a0) * 0.14), vSc(v, Math.sin(a0) * 0.14))),
            pb = vAdd(base, vAdd(vSc(u, Math.cos(a1) * 0.14), vSc(v, Math.sin(a1) * 0.14)));
          Tc.push([pa, pb, bout, vSub(moy([pa, pb]), base)]);
        }
        poser(b, [G, forme(G, Tc, true)], { c: C.vert, ...doux });
      }
      // la main refermée, dans le prolongement de l'avant-bras (une paume en gélule) ; trois doigts qui sortent devant
      // et se recourbent vers le bas, une griffe noire au bout de chacun
      const dF = vN(vSub(P, G)),
        M0 = vAdd(P, vSc(dF, 0.02)),
        M1 = vAdd(P, vSc(dF, 0.2)),
        cote = vN(vX([0, 1, 0], dF)),
        bas = vN(vX(dF, cote));
      b.add(K.tube([M0, M1], [0.14, 0.13], nb(8)), { c: C.creme, ...doux });
      for (const q of [M0, M1]) b.add(K.sph(q === M0 ? 0.14 : 0.13, nb(8), nb(6)), { p: q, c: C.creme, ...doux });
      for (const a of [-1, 0, 1]) {
        const q0 = vAdd(M1, vAdd(vSc(cote, a * 0.085), vSc(bas, -0.02))),
          q1 = vAdd(q0, vAdd(vSc(dF, 0.13), vSc(bas, 0.03))),
          q2 = vAdd(q1, vAdd(vSc(dF, 0.04), vSc(bas, 0.12)));
        b.add(K.tube(K.curve([q0, q1, q2], 4), [0.06, 0.055, 0.05], nb(6)), { c: C.creme, ...doux });
        b.add(K.sph(0.055, nb(6), nb(4)), { p: q1, c: C.creme, ...doux });
        const dg = vN(vSub(q2, q1));
        b.add(
          K.tube([q2, vAdd(q2, vSc(dg, 0.09)), vAdd(vAdd(q2, vSc(dg, 0.15)), vSc(dF, -0.06))], [0.05, 0.035, 0], nb(5)),
          {
            c: C.noir,
            ...doux
          }
        );
      }
      // la flamme de l'épaule (son dessin) : un long ruban bleu bordé d'orange posé sur le flanc, qui part de devant
      // l'épaule, file vers l'arrière le long du corps avec de petites pointes sur ses bords, et finit en deux queues (celle
      // du haut plus longue). [vers l'arrière, vers le haut] en mètres ; E : son épaisseur à chaque point
      const Fr = [
          [0, 0],
          [0.08, 0.15],
          [0.32, 0.2],
          [0.58, 0.17],
          [0.7, 0.27],
          [0.76, 0.16],
          [1.05, 0.15],
          [1.6, 0.3],
          [1.12, 0.05],
          [1.38, -0.13],
          [0.98, -0.08],
          [0.78, -0.17],
          [0.66, -0.07],
          [0.34, -0.11],
          [0.08, -0.12]
        ],
        Er = [0.1, 0.08, 0.07, 0.05, 0, 0.05, 0.05, 0, 0.04, 0, 0.04, 0, 0.05, 0.07, 0.08],
        Ur = vN([s * 0.2, -0.06, -1]),
        Vr = vN(vSub([0, 1, 0], vSc(Ur, Ur[1]))),
        Nr = vSc(vN(vX(Ur, Vr)), 1),
        pied = vAdd(J[k - 1], [s * (r + 0.12), -r * 0.3, -L * 0.5 + 0.25]),
        axeR = u => (u < 1.05 ? 0.03 : 0.03 + (u - 1.05) * 0.1);
      for (const q of [
        [1, 1, C.bord],
        [0.62, 1.6, C.bleu]
      ]) {
        const Pr = Fr.map(e => vAdd(pied, vAdd(vSc(Ur, e[0]), vSc(Vr, axeR(e[0]) + (e[1] - axeR(e[0])) * q[0]))));
        poser(
          b,
          lame(
            Pr,
            Er.map(e => e * q[1] * 0.6),
            vAdd(pied, vAdd(vSc(Ur, 0.5), vSc(Vr, 0.03))),
            0.06 * q[1],
            Nr,
            { f: 0.2, garde: [4, 7, 9, 11], lisse: true }
          ),
          { c: q[2], ...doux }
        );
      }
      return { b, pivot: A };
    };

    // ===== la recette : la tête (racine), sa mâchoire, puis la chaîne des anneaux (chacun pivote sur le précédent)
    parts.push(
      vol
        ? {
            name: 'tete',
            b: TE,
            pivot: [0, O[1], 0],
            anim: [
              { k: 'rot', axis: 'y', spin: true, sp: vol.sp },
              { k: 'pos', axis: 'y', amp: 0.8, sp: 0.7 }
            ]
          }
        : {
            name: 'tete',
            b: TE,
            pivot: J[0],
            anim: [
              { k: 'pos', axis: 'y', amp: 0.16, sp: 1.2 },
              { k: 'rot', axis: 'y', amp: 0.06, sp: w, ph: DPH }
            ]
          },
      ...(v2
        ? [
            {
              name: 'machoire',
              b: MA,
              parent: 'tete',
              pivot: CH,
              // à peine : les dents restent serrées (le haut de la mâchoire reste caché dans la lèvre du bas)
              anim: [{ k: 'rot', axis: 'x', amp: 0.01, sp: 1.6 }]
            },
            // les flammes des joues vacillent (la crinière : ses mèches articulées, plus bas)
            {
              name: 'joues',
              b: JO,
              parent: 'tete',
              pivot: T([0, -0.05, 0.3]),
              anim: [
                { k: 'scl', axis: 'z', amp: 0.09, sp: 5.5 },
                { k: 'scl', axis: 'y', amp: 0.06, sp: 4.1, ph: 1 }
              ]
            }
          ]
        : [
            {
              name: 'machoire',
              b: MA,
              parent: 'tete',
              pivot: CH,
              anim: [{ k: 'rot', axis: 'x', amp: 0.07, sp: 1.6 }]
            },
            {
              name: 'moustaches',
              b: MO,
              parent: 'tete',
              pivot: T([0, 0.12, 1.86]),
              anim: [{ k: 'rot', axis: 'x', amp: 0.12, sp: 2.1 }]
            }
          ])
    );
    // la crinière (tête 2) : chaque mèche flotte au vent. Ses morceaux pivotent chacun sur le précédent ; une vague passe
    // du pied à la pointe (le morceau suivant est en retard), plus ample vers la pointe ; deux vitesses (gauche-droite,
    // haut-bas) qui ne tombent jamais juste, et chaque mèche a son propre temps : elles ne bougent pas toutes ensemble.
    CRIN.forEach((m, n) => {
      const phi = n * 2.1;
      meche(m, 520 + n * 4, C.bleu, C.bord).forEach((q, j) =>
        parts.push({
          name: 'meche' + (n + 1) + '_' + (j + 1),
          b: q.b,
          parent: j ? 'meche' + (n + 1) + '_' + j : 'tete',
          pivot: q.pivot,
          anim: [
            { k: 'rot', axis: 'y', amp: [0.07, 0.1, 0.13][j], sp: 3.4 + 0.37 * (n % 3), ph: phi - 1.1 * j },
            { k: 'rot', axis: 'x', amp: [0.05, 0.07, 0.1][j], sp: 2.6 + 0.29 * (n % 4), ph: 1.3 * phi - 1.0 * j }
          ]
        })
      );
    });
    for (let k = 1; k <= N; k++) {
      const amp = AY * (0.55 + (0.45 * k) / N);
      parts.push({
        name: 'anneau' + k,
        b: SEG[k - 1],
        parent: k === 1 ? 'tete' : 'anneau' + (k - 1),
        pivot: J[k - 1],
        anim: [
          { k: 'rot', axis: 'y', amp, sp: w, ph: -k * DPH },
          { k: 'rot', axis: 'x', amp: AX, sp: w * 0.5, ph: -k * DPH * 0.5 }
        ]
      });
    }
    // la flamme du bout de la queue vacille (elle s'étire et se resserre)
    parts.push({
      name: 'flammeQueue',
      b: FQ,
      parent: 'anneau' + N,
      pivot: J[N],
      anim: [
        { k: 'scl', axis: 'z', amp: 0.18, sp: 9 },
        { k: 'scl', axis: 'x', amp: 0.1, sp: 7, ph: 1 }
      ]
    });
    // les pattes battent doucement, comme des nageoires (la droite à contretemps de la gauche)
    // (tête 2 : pas de pattes arrière pour l'instant, à sa demande du 02/12 : « l'arrière n'est pas définitif »)
    for (const q of [
      [2, true, 1, 'patteAvG', false],
      [2, true, -1, 'patteAvD', true],
      [10, false, 1, 'patteArG', false],
      [10, false, -1, 'patteArD', false]
    ].filter(q => !v2 || q[1])) {
      const p = v2 ? patteV2(q[0], q[1], q[2]) : patte(q[0], q[1], q[2], q[4]);
      parts.push({
        name: q[3],
        b: p.b,
        parent: 'anneau' + q[0],
        pivot: p.pivot,
        anim: [
          {
            k: 'rot',
            axis: 'x',
            amp: 0.22,
            sp: 1.8,
            ph: q[2] > 0 ? 0 : Math.PI
          }
        ]
      });
    }
    return parts;
  };

  MODELS['dragon.feu'] = ctx => ({
    parts: dragon([0, 3.2, 6.6]),
    bake: { ground: 0 },
    scale: 1
  });
  // son nom dans la liste de l'Atelier, la vue de départ (de trois quarts, côté gauche du dragon), le rendu cel shading
  MODELS['dragon.feu'].nom = 'Dragon, type feu (essai)';
  MODELS['dragon.feu'].az = 58;
  MODELS['dragon.feu'].cel = true;
  // les dessins à mettre à côté dans « Comparer » (chemins dans dessin/images/)
  MODELS['dragon.feu'].dessins = ['divers/dragon-feu-croquis.png'];
  // son nom court dans « Comparer » ; la tête 2 est sa suite (Comparer montre le chemin de l'une à l'autre)
  MODELS['dragon.feu'].court = 'Dragon tête 1';
  // d'où il vient (LISEZMOI § 2) : dessiné à la main par le dessinateur, puis fait en 3D par Claude
  MODELS['dragon.feu'].origine = { de: 'main', dessin: 'divers/dragon-feu-croquis.png' };
  MODELS['dragon.feu'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)

  // ===== dragon.feu.v2 : le même dragon avec la tête de son dessin du 02/12 (« je voudrais une version… pour la tête »)
  MODELS['dragon.feu.v2'] = () => ({
    parts: dragon([0, 3.2, 6.6], null, true),
    bake: { ground: 0 },
    scale: 1
  });
  MODELS['dragon.feu.v2'].nom = 'Dragon, type feu, tête 2 (essai)';
  MODELS['dragon.feu.v2'].az = 58;
  MODELS['dragon.feu.v2'].cel = true;
  MODELS['dragon.feu.v2'].court = 'Dragon tête 2';
  MODELS['dragon.feu.v2'].depuis = 'dragon.feu';
  // d'où il vient (LISEZMOI § 2) : dessiné à la main par le dessinateur, puis fait en 3D par Claude
  MODELS['dragon.feu.v2'].origine = { de: 'main', dessin: 'divers/dragon-feu-tete2-profil.jpg' };
  MODELS['dragon.feu.v2'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
  MODELS['dragon.feu.v2'].dessins = [
    'divers/dragon-feu-tete2-profil.jpg',
    'divers/dragon-feu-tete2-face.jpg',
    'divers/dragon-feu-tete2-pattes.jpg',
    'divers/dragon-feu-croquis.png'
  ];

  // ===== dragon.feu.vol : le dragon fait le tour d'une île céleste, dans le ciel (le dessinateur voudrait le voir voler
  // autour du lobby ; le vrai lobby est le jeu de Frédéric, alors cette maquette montre le mouvement dans l'Atelier).
  // L'île : le dessous de roche du lobby (vil.dessous, 76 m de large), un dessus d'herbe, la cathédrale, la fontaine,
  // des cerisiers. Le dragon tourne à 48 m du centre, 27 m au-dessus de l'herbe (un tour en 57 s), en ondulant.
  // Depuis le 02/12, c'est le dragon à la « tête 2 » (dragon.feu.v2) qui vole (sa demande).
  // RÈGLE DU DESSINATEUR (02/12) : chaque changement du dragon tête 2 vaut aussi pour celui qui vole, en même temps.
  // Les deux sortent de la même fonction dragon(…, v2 = true) : ne jamais faire au dragon qui vole une copie à part ;
  // ses retouches (Retoucher, § 11 du LISEZMOI), qu'il les fasse sur l'un ou sur l'autre, vont dans ce code commun.
  // Au départ il est du côté opposé au soleil : son ombre (calculée une fois par le cel shading) ne tombe pas sur l'île.
  // un modèle du jeu recopié dans le constructeur b (toutes ses pièces, immobiles), à la place o
  const copier = (b, cle, ctx, o) => {
    if (!MODELS[cle]) return;
    const r = MODELS[cle](ctx);
    for (const q of r.items ? [{ b: r }] : r.parts) b.use(q.b, o);
  };
  MODELS['dragon.feu.vol'] = () => {
    const I = K.make(600),
      R = 48,
      H = 27;
    copier(I, 'vil.dessous', {}, {});
    I.add(K.cyl(37.4, 37.4, 0.3, 48), {
      p: [0, -0.1, 0],
      c: K.PAL.grassL,
      jit: 0.02
    });
    copier(I, 'vil.hall', { lvl: 3, el: 'feu' }, { p: [0, 0, -8] });
    copier(I, 'vil.fontaine', {}, { p: [0, 0, 13] });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.4,
        r = 24 + (i % 3) * 3.5;
      copier(I, 'pay.cel.arbre', { v: i % 3 }, { p: [Math.sin(a) * r, 0, Math.cos(a) * r], r: [0, a * 2.3, 0] });
    }
    const parts = dragon([-R, H, 6.6], { sp: 0.11, w: 3.2 }, true);
    parts[0].parent = 'ile';
    return {
      parts: [{ name: 'ile', b: I }, ...parts],
      bake: { ground: 0 },
      scale: 1
    };
  };
  MODELS['dragon.feu.vol'].nom = 'Dragon, type feu : vol autour de l’île (essai)';
  MODELS['dragon.feu.vol'].az = 300;
  MODELS['dragon.feu.vol'].el = 16;
  MODELS['dragon.feu.vol'].zoom = 0.62;
  MODELS['dragon.feu.vol'].sol = 0;
  MODELS['dragon.feu.vol'].ref = 0;
  // les ombres un peu moins bleues que sur le dragon seul (l'île est grande, vue de loin)
  MODELS['dragon.feu.vol'].cel = { ombre: [0.62, 0.64, 0.76] };
  MODELS['dragon.feu.vol'].dessins = ['divers/dragon-feu-tete2-profil.jpg', 'divers/dragon-feu-croquis.png'];
  // d'où il vient (LISEZMOI § 2) : dessiné à la main par le dessinateur, puis fait en 3D par Claude
  MODELS['dragon.feu.vol'].origine = { de: 'main', dessin: 'divers/dragon-feu-tete2-profil.jpg' };
  MODELS['dragon.feu.vol'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
}
