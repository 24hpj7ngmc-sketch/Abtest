// LA MINE D'ÉTOILES — la mine du lobby (MODELS['vil.mine']) : une butte de roche taillée en falaise du côté de la porte (+Z), où s'ouvre une galerie étayée.
// On y entre à pied : la galerie s'enfonce sous la butte jusqu'à la salle du grand filon (cristaux d'étoiles lumineux, veines d'or). Dedans, la lumière des lanternes
// et des cristaux est cuite dans la roche (canal g : la galerie reste sombre quel que soit le soleil). Devant, le carreau : les rails, le wagonnet de la réserve
// (sa charge est MODELS['mine.charge'], posée par le village selon l'or qui attend d'être ramassé), le heurtoir et sa plaque. Le modèle ne change jamais de place.
// ctx.lvl (1 à 6, le niveau du bâtiment) : 1 un simple trou étayé, une lanterne · 2 le chevalement de bois au sommet, son treuil, l'enseigne, les réverbères
//   · 3 les rails jusqu'au fond, la plaque tournante et la voie de garage, les wagonnets · 4 la machine à vapeur (volant, cheminée qui fume, câble jusqu'à la molette)
//   · 5 la seconde galerie (la galerie des géants) et les cristaux géants qui dépassent du rocher · 6 les dorures, le lustre de cristal, l'étoile au sommet du chevalement.
// En plus de la recette : col (obstacles au sol : cercles [x, z, r]), marche (sols où l'on marche : [x0, x1, z0, z1, hauteur en z0, hauteur en z1]), porte [x, z],
//   lab [x, y, z], wagon [x, y, z] (où poser la charge), plaque [x, y, z, ry] (la plaque de la réserve), filon [x, y, z] (le cœur du grand filon),
//   voir (ce qu'on regarde : k, a = points d'où on le regarde, r = rayon), rad.
// MODELS['mine.charge'] : ce que contient le wagonnet (ctx.n de 0, vide, à 6, plein à ras bord) : un tas d'or céleste, des pépites et des éclats d'étoile.
{
  const { PAL } = K,
    PI = Math.PI;
  const ROC = 0x67638a,
    ROCL = 0xb2adc8,
    ROCD = 0x4a4763,
    MOUSSE = 0x5f8a58,
    MOUSSEL = 0x86b070,
    TERRE = 0x7c6448,
    TERREL = 0x9c8262,
    BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    FER = PAL.iron,
    FERL = PAL.ironL,
    OR = PAL.gold,
    ORD = PAL.goldD,
    ORL = 0xfff2c4,
    CR = 0x8fd6ff,
    CRL = 0xeaf8ff,
    CRD = 0x3f8fc0,
    BRIQ = 0x8e4434,
    BRIQL = 0xb2604a,
    ARDO = 0x4c566a,
    ARDOL = 0x6c7890,
    VITRE = 0xffd27a,
    FLAMME = 0xffc46a;
  // les mesures (repère du modèle, la porte côté +Z) : la falaise ZF ; la galerie (demi-largeur GW, hauteur GH, jusqu'en ZJ) ; la salle du grand filon (centre ZC, rayon RC) ;
  // le sol du carreau et de la galerie YS (au-dessus du dallage que le village pose autour de chaque bâtiment) ; la seconde galerie (niv. 5 : demi-largeur GW2, hauteur GH2, longue de LG2, ouverte vers la gauche et l'avant, dans la direction PH2 depuis le centre de la salle) ; la butte (ellipse de demi-axes BX, BZ, centrée en BZC, haute de HB), jamais plus loin que RMAX
  const ZF = 2.2,
    GW = 1.45,
    GH = 3.25,
    ZC = -4.4,
    RC = 2.75,
    ZJ = ZC + Math.sqrt(RC * RC - GW * GW),
    AL = Math.asin(GW / RC),
    GW2 = 1.05,
    GH2 = 2.7,
    BE = Math.asin(GW2 / RC),
    PH2 = 1.5 * PI + 0.4,
    LG2 = 2.6,
    BX = 7.4,
    BZ = 5.9,
    BZC = -2.2,
    HB = 8.2,
    RMAX = 8.3,
    ZW = 5.9,
    ZT = 4.0,
    ZH = 7.3,
    YS = 0.14;
  const bruit = (x, z, s) => K.hash3(Math.round(x * 97), s, Math.round(z * 89), 5);
  // la hauteur de la butte en (x, z) : un dôme bosselé, nulle au bord (un peu sous le sol au-delà)
  const butte = (x, z) => {
    const q = (x / BX) * (x / BX) + ((z - BZC) / BZ) * ((z - BZC) / BZ);
    if (q >= 1) return -0.5;
    return HB * Math.pow(1 - q, 0.55) + 0.4 * bruit(x, z, 3) * Math.min(1, (1 - q) * 3);
  };
  // un triangle tourné vers la direction d (on le retourne s'il regarde ailleurs) ; une forme faite de triangles
  const tourne = (a, b, c, d) => {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2];
    return (uy * vz - uz * vy) * d[0] + (uz * vx - ux * vz) * d[1] + (ux * vy - uy * vx) * d[2] >= 0 ? [a, b, c] : [a, c, b];
  };
  const forme = T => {
    const v = [];
    for (const t of T) for (const p of t) v.push(p[0], p[1], p[2]);
    return { v, n: null };
  };
  const milieu = t => [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3, (t[0][2] + t[1][2] + t[2][2]) / 3];
  // la lumière cuite dans la roche : un peu de lumière ambiante, et chaque lampe L = [x, y, z, couleur [r, g, b], portée, force]
  const lumiere = (p, base, L) => {
    const o = [base[0] * 0.16, base[1] * 0.15, base[2] * 0.19];
    for (const l of L) {
      const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
      if (d >= l[4]) continue;
      const f = l[5] * Math.pow(1 - d / l[4], 2.4);
      for (let k = 0; k < 3; k++) o[k] += (base[k] * 0.55 + 0.025) * l[3][k] * f;
    }
    return o.map(v => Math.min(1, v));
  };
  // une poutre carrée (côté w) de a à c ; une poutre ronde (rondin)
  const poutre = (b, a, c, w, o) => {
    const dx = c[0] - a[0],
      dy = c[1] - a[1],
      dz = c[2] - a[2],
      L = Math.hypot(dx, dy, dz);
    b.group({ p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], r: [0, Math.atan2(dx, dz), 0] }, b =>
      b.add(K.box(w, w, L), { r: [-Math.asin(dy / L), 0, 0], c: o.c, c2: o.c2, ch: o.ch, jit: o.jit === undefined ? 0.05 : o.jit })
    );
  };
  const rondin = (b, a, c, r, o) => b.add(K.tube([a, c], r, 6), { c: o.c, c2: o.c2, ch: o.ch, jit: o.jit === undefined ? 0.06 : o.jit });
  // une touffe de cristaux d'étoile au point p, poussant vers l'angle ya (autour de Y) et penchés de ti (0 : droit vers le ciel) ; s : la taille
  // (o.sort : quelle part du cristal sort de la roche ; o.c, o.c2 : ses couleurs)
  const cristaux = (b, p, ya, ti, n, s, sd, o) =>
    b.group({ p, r: [0, ya, 0] }, b => {
      for (let i = 0; i < n; i++) {
        const k = i ? 0.45 + 0.4 * Math.abs(bruit(i, sd, 21)) : 1,
          r = 0.13 * s * k,
          ox = i ? 0.22 * s * bruit(i, sd, 22) : 0,
          oz = i ? 0.12 * s * bruit(sd, i, 23) : 0;
        b.group({ p: [ox, 0, oz], r: [ti + (i ? 0.35 * bruit(i, sd, 24) : 0), 0, i ? 0.5 * bruit(sd, i, 25) : 0] }, b =>
          b.add(K.oct(r), {
            p: [0, r * 3.1 * ((o && o.sort) || 0.3), 0],
            s: [1, 3.1, 1],
            c: (o && o.c) || CRD,
            c2: (o && o.c2) || CRL,
            ch: 'g',
            jit: 0.06
          })
        );
      }
    });
  // une lanterne de mineur (anse, cage de fer, flamme lumineuse)
  const lanterne = (b, x, y, z, dor) => {
    b.add(K.torus(0.06, 0.012, 3, 6), { p: [x, y + 0.27, z], c: FER, jit: 0 });
    b.add(K.cone(0.11, 0.08, 6), { p: [x, y + 0.2, z], c: dor ? OR : FER, ch: 's', jit: 0 });
    b.add(K.cyl(0.075, 0.075, 0.22, 6), { p: [x, y + 0.05, z], c: FLAMME, c2: 0xfff0c0, ch: 'g', jit: 0 });
    b.add(K.cyl(0.1, 0.1, 0.04, 6), { p: [x, y - 0.08, z], c: dor ? OR : FER, ch: 's', jit: 0 });
  };
  // une voie : traverses tous les 0,6 m, deux rails (écartement 0,8 m), de (x0, z0) à (x1, z1)
  const voie = (b, x0, z0, x1, z1, dor) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(1, Math.floor(L / 0.6));
    b.group({ p: [(x0 + x1) / 2, YS - 0.02, (z0 + z1) / 2], r: [0, Math.atan2(x1 - x0, z1 - z0), 0] }, b => {
      for (let i = 0; i < n; i++) b.add(K.box(1.25, 0.06, 0.2), { p: [0, 0.03, -L / 2 + (i + 0.5) * (L / n)], c: BOISD, c2: BOIS, jit: 0.1 });
      for (const sd of [1, -1]) b.add(K.box(0.07, 0.07, L), { p: [sd * 0.4, 0.095, 0], c: dor ? ORD : FER, c2: dor ? OR : FERL, ch: 's', jit: 0 });
    });
  };
  // un wagonnet ouvert sur ses rails (l'intérieur au-dessus de y = 0,54) ; o.plein : chargé de cristaux ou d'or ; o.dor : cerclé d'or
  const wagonnet = (b, x, z, ry, o) =>
    b.group({ p: [x, YS - 0.02, z], r: [0, ry || 0, 0] }, b => {
      const cb = o.dor ? ORD : FER,
        cb2 = o.dor ? OR : FERL;
      b.add(K.box(0.92, 0.08, 1.3), { p: [0, 0.52, 0], c: BOISD, jit: 0.05 });
      for (const sd of [1, -1]) {
        b.add(K.box(0.07, 0.56, 1.42), { p: [sd * 0.48, 0.8, 0], r: [0, 0, -sd * 0.08], c: BOISD, c2: BOIS, jit: 0.06 });
        b.add(K.box(1.02, 0.56, 0.07), { p: [0, 0.8, sd * 0.69], r: [sd * 0.07, 0, 0], c: BOISD, c2: BOIS, jit: 0.06 });
        for (const y of [0.62, 1.0]) {
          b.add(K.box(0.05, 0.06, 1.46), { p: [sd * (0.5 + (y - 0.6) * 0.08), y, 0], c: cb, c2: cb2, ch: 's', jit: 0 });
          b.add(K.box(1.06, 0.06, 0.05), { p: [0, y, sd * (0.71 + (y - 0.6) * 0.07)], c: cb, c2: cb2, ch: 's', jit: 0 });
        }
        b.add(K.box(0.12, 0.08, 0.3), { p: [0, 0.42, sd * 0.78], c: FER, jit: 0 });
      }
      for (const sz of [0.42, -0.42]) {
        b.add(K.cyl(0.035, 0.035, 0.86, 5), { p: [0, 0.33, sz], r: [0, 0, PI / 2], c: FER, jit: 0 });
        for (const sd of [1, -1]) b.add(K.cyl(0.2, 0.2, 0.07, 10), { p: [sd * 0.4, 0.33, sz], r: [0, 0, PI / 2], c: FER, c2: FERL, ch: 's', jit: 0 });
      }
      if (o.plein === 'cristaux') {
        b.add(K.box(0.86, 0.3, 1.26), { p: [0, 0.75, 0], c: ROCD, c2: ROC, jit: 0.06 });
        cristaux(b, [0, 0.85, 0], 0, 0.25, 7, 1.1, o.sd || 1);
      } else if (o.plein) {
        b.add(K.ico(0.5, 1), { p: [0, 0.95, 0], s: [0.86, 0.42, 1.25], c: ROCD, c2: ROC, jit: 0.08 });
        for (let i = 0; i < 9; i++)
          b.add(K.ico(0.07 + 0.04 * Math.abs(bruit(i, 3, 31)), 0), {
            p: [0.3 * bruit(i, 1, 32), 1.06 + 0.06 * bruit(i, 2, 33), 0.48 * bruit(i, 4, 34)],
            c: ORD,
            c2: OR,
            ch: 's',
            jit: 0
          });
      }
    });

  // ---- la galerie : de A à B ([x, z] au sol), demi-largeur w, hauteur h ; un anneau de profil tous les ~0,45 m, bosselé sauf aux deux bouts, qui tombent
  // juste sur l'ouverture de la falaise et sur celle de la salle (ferme : le bout B est un cul-de-sac). Rend les triangles des parois (tournés vers l'axe) et du sol.
  const PROF = [
    [1, 0],
    [1, 0.3],
    [1, 0.6],
    [1, 0.86],
    [1, 1],
    [0.55, 1.06],
    [0, 1.08],
    [-0.55, 1.06],
    [-1, 1],
    [-1, 0.86],
    [-1, 0.6],
    [-1, 0.3],
    [-1, 0]
  ];
  const galerie = (A, B, w, h, sd, ferme) => {
    const dx = B[0] - A[0],
      dz = B[1] - A[1],
      L = Math.hypot(dx, dz),
      ux = dx / L,
      uz = dz / L,
      n = Math.max(2, Math.round(L / 0.45)),
      R = [],
      T = [],
      S = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        bout = i === 0 || (i === n && !ferme),
        cx = A[0] + dx * t,
        cz = A[1] + dz * t;
      R.push(
        PROF.map((q, k) => {
          let v = q[0] * w,
            y = q[1] * h;
          if (bout) y = Math.min(y, h);
          else {
            if (k === 4 || k === 8) {
              v *= 0.88;
              y += 0.03 * h;
            }
            v += 0.14 * bruit(i * 3 + sd, k, 11);
            if (k > 0 && k < PROF.length - 1) y += 0.08 * bruit(i + sd, k * 5, 12);
          }
          return [cx - uz * v, y, cz + ux * v];
        })
      );
    }
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        ax = [A[0] + dx * t, h * 0.45, A[1] + dz * t];
      for (let k = 0; k < PROF.length - 1; k++) {
        const a = R[i][k],
          b = R[i][k + 1],
          c = R[i + 1][k + 1],
          e = R[i + 1][k],
          m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2],
          d = [ax[0] - m[0], ax[1] - m[1], ax[2] - m[2]];
        T.push(tourne(a, b, c, d), tourne(a, c, e, d));
      }
      const l = PROF.length - 1;
      S.push(tourne(R[i][l], R[i][0], R[i + 1][0], [0, 1, 0]), tourne(R[i][l], R[i + 1][0], R[i + 1][l], [0, 1, 0]));
    }
    if (ferme) {
      const r = R[n],
        c = [B[0], h * 0.5, B[1]];
      for (let k = 0; k < r.length; k++) T.push(tourne(c, r[k], r[(k + 1) % r.length], [-ux, 0, -uz]));
    }
    return { T, S };
  };
  // ---- la salle du grand filon : une grotte ronde, voûtée, ouverte sur la galerie (et, au niveau 5, sur la seconde galerie à gauche)
  const salle = deux => {
    const Q = [
        [RC, 0],
        [RC * 1.03, 1.35],
        [RC, GH2],
        [RC * 0.97, GH],
        [RC * 0.84, 3.85],
        [RC * 0.56, 4.35],
        [0, 4.65]
      ],
      A = [],
      arc = (a0, a1) => {
        const n = Math.max(1, Math.round((a1 - a0) / 0.34));
        for (let i = 0; i < n; i++) A.push(a0 + ((a1 - a0) * i) / n);
      };
    arc(AL, PH2 - BE);
    A.push(PH2 - BE);
    arc(PH2 + BE, 2 * PI - AL);
    A.push(2 * PI - AL);
    const bord = (a, y) => (Math.abs(a - AL) < 1e-6 || Math.abs(a - 2 * PI + AL) < 1e-6 ? y <= GH : Math.abs(Math.abs(a - PH2) - BE) < 1e-6 ? y <= GH2 : false),
      P = Q.map((q, j) =>
        A.map((a, i) => {
          let d = q[0],
            y = q[1];
          if (bord(a, y)) d = RC;
          else if (j > 0 && j < Q.length - 1) {
            d *= 1 + 0.06 * bruit(i, j, 13);
            y += 0.09 * bruit(j, i, 14);
          } else if (j === 0) d *= 1 + 0.05 * bruit(i, 0, 13);
          return [d * Math.sin(a), y, ZC + d * Math.cos(a)];
        })
      ),
      T = [],
      S = [],
      c = [0, 2.1, ZC];
    for (let j = 0; j < Q.length - 1; j++)
      for (let i = 0; i < A.length; i++) {
        const i1 = (i + 1) % A.length,
          haut = Q[j + 1][1];
        if (i === A.length - 1 && haut <= GH) continue;
        if (deux && Math.abs(A[i] - (PH2 - BE)) < 1e-6 && haut <= GH2) continue;
        const a = P[j][i],
          b = P[j][i1],
          e = P[j + 1][i1],
          f = P[j + 1][i],
          m = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2],
          d = [c[0] - m[0], c[1] - m[1], c[2] - m[2]];
        T.push(tourne(a, b, e, d));
        if (j < Q.length - 2) T.push(tourne(a, e, f, d));
      }
    for (let i = 0; i < A.length; i++) S.push(tourne([0, 0, ZC], P[0][i], P[0][(i + 1) % A.length], [0, 1, 0]));
    return { T, S, A };
  };

  const mine = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      dor = L >= 6,
      b = K.make(711),
      d = K.make(712),
      mo = K.make(713),
      vo = K.make(714),
      fu = K.make(715),
      et = K.make(716),
      col = [],
      LU = [],
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      },
      lampe = (x, y, z, c, r, f) => LU.push([x, y, z, c, r, f]),
      CHAUD = [1, 0.74, 0.42],
      BLEU = [0.55, 0.85, 1],
      sol = (x, z) => Math.max(0, butte(x, z));
    let haut = 0;

    // ---- la butte : un dôme de roche (grille de 0,55 m, bosselée), coupé net à l'avant par la falaise où s'ouvre la galerie
    {
      const st = 0.55,
        xs = [],
        zs = [];
      for (let x = -8.25; x <= 8.26; x += st) xs.push(+x.toFixed(3));
      for (let z = ZF; z >= -8.4; z -= st) zs.push(+z.toFixed(3));
      const V = zs.map((z, j) =>
          xs.map((x, i) => {
            let px = x,
              pz = z;
            if (j > 0) {
              px += 0.16 * bruit(x, z, 41);
              pz += 0.16 * bruit(z, x, 42);
            }
            const r = Math.hypot(px, pz);
            if (r > RMAX) {
              px *= RMAX / r;
              pz *= RMAX / r;
            }
            return [px, butte(x, z), pz];
          })
        ),
        H = [],
        Hm = [];
      for (let j = 0; j < zs.length - 1; j++)
        for (let i = 0; i < xs.length - 1; i++) {
          const a = V[j][i],
            c = V[j][i + 1],
            e = V[j + 1][i + 1],
            f = V[j + 1][i];
          if (Math.max(a[1], c[1], e[1], f[1]) <= 0) continue;
          for (const t of [tourne(a, c, e, [0, 1, 0]), tourne(a, e, f, [0, 1, 0])]) (milieu(t)[1] > 6.4 && bruit(i, j, 43) > -0.2 ? Hm : H).push(t);
        }
      b.add(forme(H), { c: ROCD, c2: ROCL, jit: 0.09 });
      // le sommet moussu
      b.add(forme(Hm), { c: MOUSSE, c2: MOUSSEL, jit: 0.08 });
      haut = Math.max(haut, HB + 0.4);
      // la falaise : une paroi de 0,55 m de maille, de la base au bord de la butte, percée de la bouche de la galerie (que le coffrage de bois borde)
      const F = [],
        ys = [];
      for (let y = 0; y <= HB + 0.6; y += 0.6) ys.push(y);
      const top = xs.map(x => butte(x, ZF)),
        W = ys.map((y, j) =>
          xs.map((x, i) => {
            const yy = Math.min(y, top[i]),
              dedans = j > 0 && yy < top[i] - 0.01;
            return [x + (dedans ? 0.12 * bruit(x, y, 44) : 0), yy, ZF + (dedans ? 0.32 * Math.abs(bruit(y, x, 45)) : 0)];
          })
        );
      for (let j = 0; j < ys.length - 1; j++)
        for (let i = 0; i < xs.length - 1; i++) {
          const xm = (xs[i] + xs[i + 1]) / 2,
            ym = (ys[j] + ys[j + 1]) / 2;
          if (top[i] <= 0 && top[i + 1] <= 0) continue;
          if (Math.abs(xm) < GW + 0.6 && ym < GH + 0.45) continue;
          const a = W[j][i],
            c = W[j][i + 1],
            e = W[j + 1][i + 1],
            f = W[j + 1][i];
          F.push(tourne(a, c, e, [0, 0, 1]), tourne(a, e, f, [0, 0, 1]));
        }
      b.add(forme(F), { c: ROCD, c2: ROC, jit: 0.1 });
      // les obstacles : le pied de la butte (un peu en dedans de son bord), la falaise de part et d'autre de la bouche
      for (let a = 0.5; a < 2 * PI - 0.49; a += 0.075) {
        const x = Math.sin(a) * BX * 0.95,
          z = BZC - Math.cos(a) * BZ * 0.95;
        if (z < ZF - 0.3 && Math.hypot(x, z) < RMAX) cerc(x, z, 0.62);
      }
      const xf = BX * Math.sqrt(Math.max(0, 1 - ((ZF - BZC) / BZ) * ((ZF - BZC) / BZ)));
      for (const sd of [1, -1]) chaine(sd * (GW + 0.9), ZF + 0.25, sd * xf, ZF + 0.25, 0.45);
    }
    // des rochers au pied de la butte, et des éboulis près de la falaise
    for (const q of [
      [-6.1, -3.4, 1.05, 81],
      [6.2, -2.6, 1.0, 82],
      [5.45, -5.0, 0.7, 83],
      [-6.6, -0.2, 0.75, 84],
      [-5.0, 1.2, 0.95, 85],
      [5.15, 1.0, 0.9, 86],
      [-6.6, 0.6, 0.6, 87],
      [6.9, -0.4, 0.55, 88]
    ]) {
      b.add(K.rock(q[2], q[3], 1, 0.3), { p: [q[0], q[2] * 0.25, q[1]], s: [1.2, 0.8, 1.05], c: ROCD, c2: ROCL, jit: 0.08 });
      cerc(q[0], q[1], q[2] * 1.05);
    }
    for (const q of [
      [-3.9, 2.75, 0.32],
      [-4.4, 3.2, 0.22],
      [3.4, 2.75, 0.28],
      [-5.5, 2.4, 0.4]
    ])
      b.add(K.rock(q[2], 90 + q[0], 0, 0.25), { p: [q[0], q[2] * 0.4, q[1]], c: ROCD, c2: ROC, jit: 0.08 });
    // le carreau : la terre battue devant la falaise
    {
      const T = [],
        c = [0, YS - 0.01, 5.1],
        P = [];
      const a0 = Math.acos((ZF - 0.1) / 8.1);
      for (let i = 0; i <= 22; i++) {
        const a = -a0 + (2 * a0 * i) / 22,
          r = 8.0 + 0.2 * bruit(i, 0, 51);
        P.push([Math.sin(a) * r, YS - 0.01, Math.max(ZF - 0.1, Math.cos(a) * r)]);
      }
      for (let i = 0; i < P.length - 1; i++) T.push(tourne(c, P[i], P[i + 1], [0, 1, 0]));
      T.push(tourne(c, P[P.length - 1], P[0], [0, 1, 0]));
      b.add(forme(T), { c: TERRE, c2: TERREL, jit: 0.07 });
    }

    // ---- la bouche de la galerie : le coffrage de planches qui la borde, les deux montants et le chapeau (rondins), la lanterne ; dès le niveau 2, l'enseigne à l'étoile
    for (const sd of [1, -1]) {
      for (let k = 0; k < 4; k++)
        b.add(K.box(0.24, GH + 0.5 - 0.06 * (k % 2), 0.72), {
          p: [sd * (GW + 0.1 + k * 0.25), (GH + 0.5) / 2, ZF + 0.05],
          c: BOISD,
          c2: k % 2 ? BOIS : BOISL,
          jit: 0.08
        });
      rondin(b, [sd * (GW + 0.16), 0, ZF + 0.5], [sd * (GW + 0.12), GH + 0.55, ZF + 0.5], 0.19, { c: BOISD, c2: BOIS });
      if (dor) b.add(K.cyl(0.21, 0.21, 0.12, 8), { p: [sd * (GW + 0.13), GH + 0.2, ZF + 0.5], c: ORD, c2: OR, ch: 's', jit: 0 });
    }
    for (let k = 0; k < 2; k++)
      b.add(K.box(2 * (GW + 1.05), 0.27, 0.72), { p: [0, GH + 0.14 + k * 0.27, ZF + 0.05], c: BOISD, c2: k ? BOISL : BOIS, jit: 0.07 });
    rondin(b, [-(GW + 0.75), GH + 0.6, ZF + 0.52], [GW + 0.75, GH + 0.6, ZF + 0.52], 0.21, { c: BOISD, c2: BOIS });
    if (dor) for (const x of [-1.2, 0, 1.2]) b.add(K.box(0.3, 0.46, 0.06), { p: [x, GH + 0.6, ZF + 0.72], c: ORD, c2: OR, ch: 's', jit: 0 });
    b.add(K.box(0.05, 0.4, 0.05), { p: [GW - 0.35, GH + 0.25, ZF + 0.62], c: FER, jit: 0 });
    lanterne(b, GW - 0.35, GH - 0.15, ZF + 0.62, dor);
    lampe(GW - 0.35, GH - 0.2, ZF + 0.3, CHAUD, 2.6, 0.9);
    if (L >= 2) {
      // l'enseigne : un panneau de planches pendu au chapeau, une étoile peinte (d'or au niveau 6)
      const ye = GH + 1.45;
      for (const sd of [1, -1]) b.add(K.box(0.04, 0.5, 0.04), { p: [sd * 0.9, GH + 0.95, ZF + 0.62], c: FER, jit: 0 });
      b.add(K.box(2.3, 0.82, 0.1), { p: [0, ye, ZF + 0.62], c: BOISD, c2: BOIS, jit: 0.05 });
      b.add(K.box(2.42, 0.1, 0.13), { p: [0, ye + 0.43, ZF + 0.62], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.box(2.42, 0.1, 0.13), { p: [0, ye - 0.43, ZF + 0.62], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      const S = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 5,
          r = i % 2 ? 0.13 : 0.32;
        S.push([Math.sin(a) * r, Math.cos(a) * r]);
      }
      b.add(K.prism(S, 0.05), { p: [0, ye, ZF + 0.68], r: [PI / 2, 0, 0], s: [1, 1, -1], c: dor ? OR : 0xffe08a, c2: ORL, ch: dor ? 's' : 'g', jit: 0 });
      for (const sd of [1, -1]) b.add(K.oct(0.07), { p: [sd * 0.75, ye, ZF + 0.69], c: CR, ch: 'g', jit: 0 });
    }
    // les obstacles de la bouche : le coffrage, de part et d'autre
    for (const sd of [1, -1]) {
      cerc(sd * (GW + 0.55), ZF + 0.2, 0.5);
      cerc(sd * (GW + 1.0), ZF + 0.25, 0.45);
    }

    // ---- dedans : la galerie, la salle du grand filon (et la seconde galerie au niveau 5) ; la lumière est cuite dans la roche
    const deux = L >= 5,
      G1 = galerie([0, ZF + 0.3], [0, ZJ], GW, GH, 1, false),
      SA = salle(deux),
      U2 = [Math.sin(PH2), Math.cos(PH2)],
      A2 = [U2[0] * RC * Math.cos(BE), ZC + U2[1] * RC * Math.cos(BE)],
      B2 = [A2[0] + U2[0] * LG2, A2[1] + U2[1] * LG2],
      P2 = (t, v) => [A2[0] + U2[0] * t - U2[1] * v, A2[1] + U2[1] * t + U2[0] * v],
      G2 = deux ? galerie(A2, B2, GW2, GH2, 7, true) : { T: [], S: [] },
      // les cadres d'étais de la galerie (plus serrés à partir du niveau 2)
      ZE = L >= 2 ? [ZF + 0.05, 0.85, -0.35, -1.55] : [ZF + 0.05, 0.25, -1.55];
    // ce qui éclaire : le jour qui entre par la bouche, les lanternes des étais, les filons, le grand filon, le lustre
    lampe(0, 1.9, ZF + 1.2, [1, 0.96, 0.88], 4.8, 1.25);
    ZE.forEach((z, i) => {
      if (L >= 2 || i === 1) lampe(i % 2 ? GW - 0.45 : -GW + 0.45, GH - 0.6, z, CHAUD, 2.7, 1.0);
    });
    const VE = [
      [1, 1.3, 1.5],
      [-1, 0.65, 1.9],
      [1, -0.9, 1.1],
      [-1, -1.3, 2.3],
      [1, 0.2, 2.5],
      [-1, 1.6, 0.8]
    ].slice(0, L >= 3 ? 6 : L >= 2 ? 4 : 2);
    for (const v of VE) lampe(v[0] * (GW - 0.2), v[2], v[1], BLEU, 1.7, 0.75 + (L >= 5 ? 0.25 : 0));
    const ZG = ZC - RC + 0.35;
    lampe(0, 1.7, ZG + 0.4, [0.62, 0.88, 1], 4.4, 1.55 + 0.08 * L);
    for (const a of [0.95, -2.05]) lampe(Math.sin(a) * (RC - 0.62), GH2 - 0.4, ZC + Math.cos(a) * (RC - 0.62), CHAUD, 2.6, 0.85);
    if (dor) lampe(0, 3.4, ZC, [1, 0.92, 0.75], 4.6, 1.0);
    if (deux) {
      {
        const q = P2(LG2 - 0.6, 0),
          r = P2(0.4, 0);
        lampe(q[0], 1.4, q[1], [0.62, 0.88, 1], 3.4, 1.6);
        lampe(r[0], 2.1, r[1], CHAUD, 2.2, 0.7);
      }
    }
    {
      const PAROI = [0.44, 0.38, 0.46],
        SOL = [0.42, 0.34, 0.26];
      for (const t of G1.T.concat(SA.T, G2.T)) d.add(forme([t]), { c: lumiere(milieu(t), PAROI, LU), ch: 'g', jit: 0.08 });
      for (const t of G1.S.concat(SA.S, G2.S)) d.add(forme([t.map(q => [q[0], YS, q[2]])]), { c: lumiere(milieu(t), SOL, LU), ch: 'g', jit: 0.05 });
    }
    // les étais : deux montants contre la roche, un chapeau, des cales ; d'or aux angles au niveau 6
    for (const z of ZE) {
      for (const sd of [1, -1]) {
        poutre(d, [sd * (GW - 0.12), 0, z], [sd * (GW - 0.18), GH - 0.18, z], 0.24, { c: BOISD, c2: BOIS });
        d.add(K.box(0.3, 0.12, 0.3), { p: [sd * (GW - 0.15), 0.06, z], c: BOISD, jit: 0.05 });
        if (dor) d.add(K.box(0.28, 0.1, 0.28), { p: [sd * (GW - 0.18), GH - 0.42, z], c: ORD, c2: OR, ch: 's', jit: 0 });
      }
      d.add(K.box(2 * GW + 0.1, 0.28, 0.3), { p: [0, GH - 0.18, z], c: BOISD, c2: BOIS, jit: 0.06 });
      d.add(K.box(2 * GW - 0.4, 0.08, 0.5), { p: [0, GH - 0.01, z], c: BOIS, jit: 0.06 });
    }
    // des planches entre les chapeaux (le garnissage du plafond)
    for (let i = 0; i < ZE.length - 1; i++)
      for (const x of [-0.85, -0.3, 0.3, 0.85]) d.add(K.box(0.36, 0.05, ZE[i] - ZE[i + 1] + 0.3), { p: [x, GH + 0.02, (ZE[i] + ZE[i + 1]) / 2], c: BOISD, c2: BOIS, jit: 0.1 });
    // les lanternes pendues aux chapeaux
    ZE.forEach((z, i) => {
      if (L >= 2 || i === 1) {
        const x = i % 2 ? GW - 0.45 : -GW + 0.45;
        d.add(K.box(0.03, 0.3, 0.03), { p: [x, GH - 0.45, z], c: FER, jit: 0 });
        lanterne(d, x, GH - 0.85, z, dor);
      }
    });
    // les filons de la galerie : des touffes de cristaux qui sortent des parois, quelques pépites d'or
    VE.forEach((v, i) => {
      cristaux(d, [v[0] * (GW + 0.08), v[2], v[1]], v[0] > 0 ? -PI / 2 : PI / 2, 1.2, 3 + (L >= 5 ? 2 : 0), 0.85 + (L >= 5 ? 0.3 : 0), 10 + i);
      for (let k = 0; k < 3; k++)
        d.add(K.ico(0.06, 0), { p: [v[0] * (GW + 0.02), v[2] + 0.3 * bruit(i, k, 61), v[1] + 0.4 * bruit(k, i, 62)], c: dor ? OR : ORD, c2: OR, ch: 's', jit: 0 });
    });
    // la salle : des étais contre la roche, le grand filon au fond (de plus en plus grand), les veines d'or qui en partent
    for (const a of [0.95, -0.95, 2.05, -2.05]) {
      if (deux && Math.abs(a + 2 * PI - PH2) < BE + 0.3) continue;
      const x = Math.sin(a) * (RC - 0.3),
        z = ZC + Math.cos(a) * (RC - 0.3);
      poutre(d, [x, 0, z], [x * 0.96, GH2 + 0.2, ZC + (z - ZC) * 0.96], 0.24, { c: BOISD, c2: BOIS });
      d.add(K.box(0.9, 0.22, 0.3), { p: [x * 0.95, GH2 + 0.3, ZC + (z - ZC) * 0.95], r: [0, a + PI / 2, 0], c: BOISD, c2: BOIS, jit: 0.06 });
      cerc(x, z, 0.3);
    }
    for (const a of [0.95, -2.05]) {
      const x = Math.sin(a) * (RC - 0.62),
        z = ZC + Math.cos(a) * (RC - 0.62);
      d.add(K.box(0.03, 0.3, 0.03), { p: [x, GH2 + 0.05, z], c: FER, jit: 0 });
      lanterne(d, x, GH2 - 0.35, z, dor);
    }
    {
      const s = 0.9 + 0.08 * L,
        n = 5 + L;
      // le cœur : une grande gerbe de cristaux qui sort de la paroi du fond, au-dessus d'un amas de roche (on la voit par-dessus le wagonnet chargé)
      d.add(K.rock(0.85, 91, 1, 0.25), { p: [0, 0.45, ZG - 0.15], s: [1.5, 1.0, 0.8], c: ROCD, c2: ROC, jit: 0.08 });
      d.add(K.rock(0.7, 92, 1, 0.25), { p: [0, 1.7, ZG - 0.45], s: [1.6, 1.4, 0.6], c: ROCD, c2: ROC, jit: 0.08 });
      cristaux(d, [0, 0.8, ZG], 0, 0.55, n, 1.5 * s, 30, { sort: 0.55 });
      cristaux(d, [0, 1.9, ZG - 0.2], 0, 1.05, 3 + (L >> 1), 1.25 * s, 34, { sort: 0.5 });
      cristaux(d, [-0.85, 1.4, ZG - 0.25], 0.5, 0.95, 3, s, 31, { sort: 0.5 });
      cristaux(d, [0.9, 1.7, ZG - 0.3], -0.4, 1.0, 3, s, 32, { sort: 0.5 });
      if (L >= 3) cristaux(d, [0.1, 2.85, ZG - 0.15], 0, 1.85, 3, 0.9 * s, 33);
      // les veines d'or : des pépites serties dans la paroi du fond, en traînées autour du filon (plus nombreuses avec le niveau)
      for (let k = 0; k < 3 + Math.ceil(L / 2); k++) {
        const sd = k % 2 ? 1 : -1,
          a0 = PI + sd * (0.32 + 0.09 * k),
          y0 = 0.45 + ((k * 7) % 5) * 0.4;
        for (let j = 0; j < 5; j++) {
          const aa = a0 + sd * j * 0.07 + 0.03 * bruit(j, k, 65),
            y = y0 + j * 0.16 + 0.1 * (j % 2),
            dd = RC * (1.02 + 0.02 * bruit(k, j, 66));
          d.add(K.ico(0.035 + 0.02 * ((j + k) % 3), 0), {
            p: [Math.sin(aa) * dd, y, ZC + Math.cos(aa) * dd],
            r: [j, k, 0],
            s: [1.4, 0.8, 1],
            c: ORD,
            c2: OR,
            ch: 's',
            jit: 0
          });
        }
      }
      // d'autres touffes autour du grand filon, plus nombreuses avec le niveau
      for (let k = 0; k < Math.min(6, L + 1); k++) {
        const a = PI + (k % 2 ? 1 : -1) * (0.45 + 0.2 * k),
          y = 0.4 + 0.45 * ((k * 3) % 5);
        cristaux(d, [Math.sin(a) * RC * 0.95, y, ZC + Math.cos(a) * RC * 0.95], a + PI, 1.15, 3, 0.7 + 0.05 * L, 70 + k);
      }
      cerc(0, ZG + 0.1, 0.8);
    }
    // l'outillage de la salle : deux tonneaux contre la paroi de droite ; dès le niveau 2, le râtelier de pics et de pelles, et une échelle à gauche
    {
      const at = (a, r) => [Math.sin(a) * r, ZC + Math.cos(a) * r];
      for (const q of [at(1.82, 2.2), at(1.62, 2.25)]) {
        d.add(K.cyl(0.32, 0.29, 0.8, 9), { p: [q[0], YS + 0.4, q[1]], c: BOISD, c2: BOIS, jit: 0.06 });
        for (const y of [0.15, 0.65]) d.add(K.torus(0.32, 0.022, 3, 10), { p: [q[0], YS + y, q[1]], r: [PI / 2, 0, 0], c: FER, jit: 0 });
        cerc(q[0], q[1], 0.38);
      }
      if (L >= 2) {
        const q = at(1.3, 2.48),
          ry = 1.3 + PI / 2;
        d.group({ p: [q[0], 0, q[1]], r: [0, ry, 0] }, g => {
          g.add(K.box(1.5, 0.14, 0.1), { p: [0, 1.75, 0], c: BOISD, c2: BOIS, jit: 0.06 });
          for (const sd of [1, -1]) g.add(K.box(0.1, 1.8, 0.1), { p: [sd * 0.7, 0.9, 0.02], c: BOISD, jit: 0.06 });
          for (const x of [-0.45, 0, 0.45]) {
            g.add(K.box(0.05, 1.1, 0.05), { p: [x, 1.2, -0.1], c: BOIS, c2: BOISL, jit: 0.05 });
            if (x) g.add(K.box(0.6, 0.07, 0.07), { p: [x, 1.72, -0.1], r: [0, 0, 0.15], c: FER, c2: FERL, ch: 's', jit: 0 });
            else g.add(K.box(0.26, 0.32, 0.04), { p: [x, 0.62, -0.1], c: FER, c2: FERL, ch: 's', jit: 0 });
          }
        });
        const e = at(-2.45, 2.55);
        d.group({ p: [e[0], 0, e[1]], r: [0, -2.45 + PI, 0] }, g =>
          g.group({ p: [0, 0, 0], r: [-0.22, 0, 0] }, g => {
            for (const sd of [1, -1]) g.add(K.box(0.07, 3.0, 0.07), { p: [sd * 0.24, 1.5, 0], c: BOIS, jit: 0.05 });
            for (let i = 0; i < 7; i++) g.add(K.box(0.5, 0.05, 0.06), { p: [0, 0.35 + i * 0.4, 0], c: BOISL, jit: 0.05 });
          })
        );
      }
    }
    // le lustre de cristal (niveau 6) : une couronne d'or pendue à la voûte, des cristaux qui pendent, de petites flammes
    if (dor) {
      d.add(K.cyl(0.02, 0.02, 1.0, 4), { p: [0, 4.1, ZC], c: OR, ch: 's', jit: 0 });
      d.add(K.torus(0.72, 0.045, 4, 18), { p: [0, 3.55, ZC], r: [PI / 2, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
      d.add(K.torus(0.4, 0.035, 4, 12), { p: [0, 3.35, ZC], r: [PI / 2, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
      for (let i = 0; i < 4; i++) poutre(d, [0, 3.62, ZC], [Math.sin((i * PI) / 2) * 0.72, 3.55, ZC + Math.cos((i * PI) / 2) * 0.72], 0.03, { c: OR, ch: 's', jit: 0 });
      for (let i = 0; i < 10; i++) {
        const a = (i * 2 * PI) / 10,
          r = i % 2 ? 0.4 : 0.72;
        d.add(K.oct(0.08), { p: [Math.sin(a) * r, 3.2 - (i % 2) * 0.12, ZC + Math.cos(a) * r], s: [1, 2.6, 1], c: CR, c2: CRL, ch: 'g', jit: 0 });
        if (!(i % 2)) d.add(K.cone(0.04, 0.12, 4), { p: [Math.sin(a) * r, 3.68, ZC + Math.cos(a) * r], c: FLAMME, c2: 0xfff0c0, ch: 'g', jit: 0 });
      }
      d.add(K.oct(0.16), { p: [0, 3.0, ZC], s: [1, 2, 1], c: CR, c2: CRL, ch: 'g', jit: 0 });
    }
    // la seconde galerie (niveau 5) : au bout, les cristaux géants ; deux étais
    if (deux) {
      for (const t of [0.35, 1.75]) {
        const p = [P2(t, -(GW2 - 0.14)), P2(t, GW2 - 0.14)];
        for (const q of p) poutre(d, [q[0], 0, q[1]], [q[0], GH2 - 0.16, q[1]], 0.22, { c: BOISD, c2: BOIS });
        poutre(d, [p[0][0], GH2 - 0.16, p[0][1]], [p[1][0], GH2 - 0.16, p[1][1]], 0.27, { c: BOISD, c2: BOIS });
        if (dor) for (const q of p) d.add(K.box(0.26, 0.1, 0.26), { p: [q[0], GH2 - 0.42, q[1]], c: ORD, c2: OR, ch: 's', jit: 0 });
      }
      const ya = Math.atan2(-U2[0], -U2[1]),
        q0 = P2(LG2 - 0.3, 0),
        q1 = P2(LG2 - 0.5, -0.6),
        q2 = P2(LG2 - 0.6, 0.7);
      cristaux(d, [q0[0], 0.2, q0[1]], ya, 0.7, 7, 3.4, 40);
      cristaux(d, [q1[0], 2.0, q1[1]], ya + 0.6, 1.9, 4, 2.0, 41);
      cristaux(d, [q2[0], 0.1, q2[1]], ya - 0.7, 0.7, 5, 2.2, 42);
      for (const sd of [1, -1]) {
        const a = P2(0.1, sd * (GW2 + 0.3)),
          e = P2(LG2 + 0.1, sd * (GW2 + 0.3));
        chaine(a[0], a[1], e[0], e[1], 0.6);
      }
      {
        const a = P2(LG2 + 0.3, -(GW2 + 0.3)),
          e = P2(LG2 + 0.3, GW2 + 0.3),
          c = P2(LG2 - 0.55, 0);
        chaine(a[0], a[1], e[0], e[1], 0.6);
        cerc(c[0], c[1], 0.75);
      }
    }
    // les obstacles du dedans : les parois de la galerie, le tour de la salle (sauf ses ouvertures)
    for (const sd of [1, -1]) chaine(sd * (GW + 0.3), ZF + 0.25, sd * (GW + 0.3), ZJ - 0.1, 0.6);
    for (let a = AL + 0.2; a < 2 * PI - AL - 0.19; a += 0.18) {
      if (deux && Math.abs(a - PH2) < BE + 0.2) continue;
      cerc(Math.sin(a) * (RC + 0.3), ZC + Math.cos(a) * (RC + 0.3), 0.6);
    }

    // ---- les rails : du carreau au heurtoir ; dès le niveau 3, jusqu'au fond de la salle, et un wagonnet chargé sous le grand filon
    const zr = L >= 3 ? ZG + 1.2 : ZF - 0.8;
    voie(d, 0, zr, 0, ZF + 0.3, dor);
    voie(b, 0, ZF + 0.3, 0, ZH - 0.15, dor);
    if (L >= 3) {
      wagonnet(d, 0, ZC - 0.45, 0, { plein: 'cristaux', dor, sd: 5 });
      cerc(0, ZC - 0.45, 0.85);
      d.add(K.box(1.0, 0.35, 0.18), { p: [0, 0.3, ZC - 1.3], c: BOISD, jit: 0.05 });
    }
    // le wagonnet de la réserve : son contenu (mine.charge) est posé par le village ; le heurtoir au bout de la voie porte la plaque de la réserve
    wagonnet(b, 0, ZW, 0, { dor });
    cerc(0, ZW, 0.85);
    for (const sd of [1, -1]) {
      b.add(K.box(0.16, 1.0, 0.16), { p: [sd * 0.45, 0.5, ZH], c: BOISD, c2: BOIS, jit: 0.05 });
      poutre(b, [sd * 0.45, 0, ZH - 0.7], [sd * 0.45, 0.75, ZH], 0.12, { c: BOISD, c2: BOIS });
    }
    b.add(K.box(1.2, 0.26, 0.24), { p: [0, 0.62, ZH], c: 0x8a2a22, c2: 0xb04030, jit: 0.04 });
    b.add(K.box(1.0, 0.56, 0.06), { p: [0, 1.22, ZH + 0.02], c: dor ? ORD : BOISD, c2: dor ? OR : BOIS, ch: dor ? 's' : 'm', jit: 0 });
    cerc(0, ZH, 0.5);

    // ---- au carreau, au niveau 1 : caisses, tonneau, pic et pelle contre la falaise, tas de bois d'étai (jusqu'au niveau 3)
    b.add(K.box(0.8, 0.7, 0.8), { p: [-3.55, 0.35, 3.0], r: [0, 0.2, 0], c: BOISD, c2: BOIS, jit: 0.08 });
    b.add(K.box(0.6, 0.55, 0.6), { p: [-3.5, 0.98, 3.05], r: [0, -0.3, 0], c: BOIS, c2: BOISL, jit: 0.08 });
    b.add(K.cyl(0.33, 0.3, 0.85, 9), { p: [-2.75, 0.43, 3.05], c: BOISD, c2: BOIS, jit: 0.06 });
    for (const y of [0.15, 0.7]) b.add(K.torus(0.33, 0.025, 3, 10), { p: [-2.75, y, 3.05], r: [PI / 2, 0, 0], c: FER, jit: 0 });
    cerc(-3.55, 3.0, 0.55);
    cerc(-2.75, 3.05, 0.4);
    poutre(b, [2.95, 0, 2.95], [3.05, 1.5, 2.45], 0.05, { c: BOISD, c2: BOIS });
    b.add(K.box(0.5, 0.08, 0.06), { p: [3.06, 1.45, 2.5], r: [0, 0, 0.3], c: FER, c2: FERL, ch: 's', jit: 0 });
    poutre(b, [3.35, 0, 2.95], [3.4, 1.4, 2.45], 0.05, { c: BOISD, c2: BOIS });
    b.add(K.box(0.24, 0.3, 0.04), { p: [3.35, 0.15, 2.95], r: [-0.3, 0, 0], c: FER, c2: FERL, ch: 's', jit: 0 });
    if (L < 4) {
      for (let k = 0; k < 6; k++) b.add(K.box(0.2, 0.2, 2.0), { p: [3.7 + (k % 3) * 0.22, 0.1 + Math.floor(k / 3) * 0.2, 4.4], r: [0, 0.05 * bruit(k, 1, 71), 0], c: BOISD, c2: BOIS, jit: 0.08 });
      cerc(3.9, 4.0, 0.45);
      cerc(3.9, 4.8, 0.45);
    }

    // ---- le chevalement (niveau 2) au sommet de la butte, au-dessus de la salle : quatre jambes, croix de Saint-André, la molette (pièce animée), la jambe de force ;
    // le treuil à manivelle devant (niveaux 2 et 3) ; au niveau 6, l'étoile d'or au sommet (pièce animée)
    const YT = Math.max(sol(-1.4, ZC - 1.4), sol(1.4, ZC - 1.4), sol(-1.4, ZC + 1.4), sol(1.4, ZC + 1.4), sol(0, ZC)) + 0.15,
      YM = YT + 5.6,
      ZM = ZC + 0.15;
    if (L >= 2) {
      b.add(K.box(3.3, 2.2, 3.3), { p: [0, YT - 1.25, ZC], c: ROCD, c2: 0x8a8399, jit: 0.06 });
      b.add(K.box(3.5, 0.22, 3.5), { p: [0, YT - 0.05, ZC], c: BOISD, c2: BOIS, jit: 0.08 });
      const J = [
        [1.3, 1.3],
        [-1.3, 1.3],
        [-1.3, -1.3],
        [1.3, -1.3]
      ];
      const jam = (q, t) => [q[0] * (1 - 0.62 * t), YT + 5.0 * t, ZC + q[1] * (1 - 0.62 * t)];
      for (const q of J) poutre(b, jam(q, 0), jam(q, 1), 0.24, { c: BOISD, c2: BOIS });
      for (const t of [0.34, 0.68, 1]) for (let i = 0; i < 4; i++) poutre(b, jam(J[i], t), jam(J[(i + 1) % 4], t), 0.16, { c: BOISD, c2: BOIS });
      // au niveau 6, les nœuds du chevalement sont gainés d'or
      if (dor) for (const t of [0, 0.34, 0.68, 1]) for (const q of J) b.add(K.box(0.34, 0.24, 0.34), { p: jam(q, t), c: ORD, c2: OR, ch: 's', jit: 0 });
      for (let i = 0; i < 4; i++) {
        poutre(b, jam(J[i], 0.02), jam(J[(i + 1) % 4], 0.34), 0.1, { c: BOIS, c2: BOISL });
        poutre(b, jam(J[(i + 1) % 4], 0.02), jam(J[i], 0.34), 0.1, { c: BOIS, c2: BOISL });
        poutre(b, jam(J[i], 0.34), jam(J[(i + 1) % 4], 0.68), 0.09, { c: BOIS, c2: BOISL });
        poutre(b, jam(J[(i + 1) % 4], 0.34), jam(J[i], 0.68), 0.09, { c: BOIS, c2: BOISL });
      }
      // la tête : le palier de la molette, la plate-forme et son garde-corps
      b.add(K.box(1.5, 0.14, 1.5), { p: [0, YT + 5.07, ZC], c: BOISD, c2: BOIS, jit: 0.06 });
      for (const sd of [1, -1]) {
        b.add(K.box(0.14, 0.5, 0.7), { p: [sd * 0.24, YT + 5.35, ZM], c: BOISD, c2: BOIS, jit: 0.05 });
        b.add(K.box(0.05, 0.5, 1.5), { p: [sd * 0.75, YT + 5.4, ZC], c: BOIS, jit: 0.05 });
      }
      // la jambe de force, du sommet vers l'avant de la butte (du côté du câble)
      for (const sd of [1, -1]) {
        const zf = ZC + 3.8;
        poutre(b, [sd * 0.4, YT + 4.9, ZC + 0.5], [sd * 0.55, sol(sd * 0.55, zf) - 0.1, zf], 0.2, { c: BOISD, c2: BOIS });
      }
      // la molette : jante, rayons, moyeu (d'or au niveau 6), qui tourne
      const cm = dor ? ORD : FER,
        cm2 = dor ? OR : FERL;
      mo.add(K.torus(0.72, 0.06, 4, 20), { p: [0, YM, ZM], r: [0, PI / 2, 0], c: cm, c2: cm2, ch: 's', jit: 0 });
      mo.add(K.torus(0.62, 0.03, 3, 18), { p: [0, YM, ZM], r: [0, PI / 2, 0], c: cm, c2: cm2, ch: 's', jit: 0 });
      for (let i = 0; i < 6; i++) poutre(mo, [0, YM, ZM], [0, YM + Math.cos((i * PI) / 3) * 0.66, ZM + Math.sin((i * PI) / 3) * 0.66], 0.05, { c: cm, c2: cm2, ch: 's', jit: 0 });
      mo.add(K.cyl(0.12, 0.12, 0.3, 8), { p: [0, YM, ZM], r: [0, 0, PI / 2], c: cm2, ch: 's', jit: 0 });
      // le câble : il descend dans le puits derrière la molette, et part vers le treuil (ou la machine) devant
      poutre(b, [0, YM - 0.05, ZM - 0.7], [0, YT + 0.1, ZM - 0.7], 0.035, { c: 0x2a2a30, jit: 0 });
      const zt = ZC + 3.1,
        yt = sol(1.3, zt);
      if (L < 4) {
        // le treuil : deux chevalets, le tambour et sa manivelle
        b.group({ p: [1.3, yt, zt], r: [0, 0, 0] }, g => {
          for (const sd of [1, -1]) {
            poutre(g, [sd * 0.6, -0.2, -0.4], [sd * 0.6, 0.95, 0], 0.12, { c: BOISD, c2: BOIS });
            poutre(g, [sd * 0.6, -0.2, 0.4], [sd * 0.6, 0.95, 0], 0.12, { c: BOISD, c2: BOIS });
          }
          g.add(K.cyl(0.3, 0.3, 1.05, 10), { p: [0, 0.9, 0], r: [0, 0, PI / 2], c: BOIS, c2: BOISL, jit: 0.05 });
          g.add(K.cyl(0.31, 0.31, 0.7, 10), { p: [0, 0.9, 0], r: [0, 0, PI / 2], c: 0x3a3a42, jit: 0.03 });
          g.add(K.torus(0.42, 0.04, 3, 10), { p: [0.72, 0.9, 0], r: [0, PI / 2, 0], c: FER, ch: 's', jit: 0 });
          poutre(g, [0.72, 0.9, 0], [0.72, 1.3, 0.1], 0.05, { c: FER, jit: 0 });
        });
        poutre(b, [1.3, yt + 1.2, zt], [0, YM + 0.6, ZM + 0.25], 0.035, { c: 0x2a2a30, jit: 0 });
      }
      haut = Math.max(haut, YM + 0.8);
    }

    // ---- les réverbères du carreau (niveau 2 ; d'or au niveau 6)
    if (L >= 2)
      for (const sd of [1, -1]) {
        const x = sd * 1.75,
          z = 7.5;
        b.add(K.cyl(0.07, 0.09, 2.6, 6), { p: [x, 1.3, z], c: dor ? ORD : FER, c2: dor ? OR : FERL, ch: 's', jit: 0 });
        b.add(K.cyl(0.18, 0.22, 0.14, 6), { p: [x, 0.07, z], c: dor ? ORD : FER, ch: 's', jit: 0 });
        b.add(K.box(0.5, 0.04, 0.04), { p: [x - sd * 0.2, 2.6, z], c: dor ? OR : FER, ch: 's', jit: 0 });
        b.add(K.box(0.03, 0.18, 0.03), { p: [x - sd * 0.42, 2.5, z], c: FER, jit: 0 });
        lanterne(b, x - sd * 0.42, 2.22, z, dor);
        cerc(x, z, 0.2);
      }

    // ---- niveau 3 : la plaque tournante sur la voie, la voie de garage à gauche, deux wagonnets chargés (cristaux, minerai) et leur heurtoir
    if (L >= 3) {
      b.add(K.cyl(1.15, 1.15, 0.12, 20), { p: [0, YS + 0.0, ZT], c: 0x3c3a40, c2: 0x55525c, jit: 0.03 });
      b.add(K.torus(1.12, 0.05, 3, 24), { p: [0, YS + 0.06, ZT], r: [PI / 2, 0, 0], c: dor ? OR : FERL, ch: 's', jit: 0 });
      b.add(K.cyl(0.18, 0.18, 0.06, 8), { p: [0, YS + 0.09, ZT], c: dor ? OR : FERL, ch: 's', jit: 0 });
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4;
        b.add(K.box(0.05, 0.02, 1.0), { p: [Math.sin(a) * 0.62, YS + 0.07, ZT + Math.cos(a) * 0.62], r: [0, a, 0], c: BOISD, jit: 0 });
      }
      for (const sd of [1, -1]) b.add(K.box(0.07, 0.07, 2.2), { p: [sd * 0.4, YS + 0.1, ZT], r: [0, 0.6, 0], c: dor ? ORD : FER, c2: dor ? OR : FERL, ch: 's', jit: 0 });
      voie(b, -1.2, ZT, -5.0, ZT, dor);
      wagonnet(b, -2.35, ZT, PI / 2, { plein: 'cristaux', dor, sd: 2 });
      wagonnet(b, -3.85, ZT, PI / 2, { plein: 'or', dor });
      for (const sd of [1, -1]) b.add(K.box(0.16, 0.9, 0.16), { p: [-5.15, 0.45, ZT + sd * 0.45], c: BOISD, c2: BOIS, jit: 0.05 });
      b.add(K.box(0.24, 0.26, 1.2), { p: [-5.15, 0.6, ZT], c: 0x8a2a22, c2: 0xb04030, jit: 0.04 });
      cerc(-2.35, ZT, 0.85);
      cerc(-3.85, ZT, 0.85);
      cerc(-5.15, ZT, 0.5);
    }

    // ---- niveau 4 : la salle de la machine à vapeur, contre la falaise à droite (briques, toit d'ardoise, fenêtres cintrées allumées), son volant qui tourne,
    // la cheminée qui fume ; le câble part du toit jusqu'à la molette
    if (L >= 4) {
      const x0 = 2.65,
        x1 = 5.75,
        z0 = 2.55,
        z1 = 5.0,
        hm = 3.0,
        xm = (x0 + x1) / 2,
        zm = (z0 + z1) / 2;
      b.add(K.box(x1 - x0, hm, z1 - z0), { p: [xm, hm / 2, zm], c: BRIQ, c2: BRIQL, jit: 0.05 });
      b.add(K.box(x1 - x0 + 0.2, 0.4, z1 - z0 + 0.2), { p: [xm, 0.2, zm], c: 0x6f655c, jit: 0.04 });
      for (let k = 1; k < 6; k++) b.add(K.box(x1 - x0 + 0.04, 0.03, z1 - z0 + 0.04), { p: [xm, k * 0.5, zm], c: 0x7c3a2c, jit: 0 });
      b.add(K.box(x1 - x0 + 0.5, 1.3, z1 - z0 + 0.5, 0.04, 1), { p: [xm, hm + 0.65, zm], c: ARDO, c2: ARDOL, jit: 0.05 });
      b.add(K.box(x1 - x0 + 0.6, 0.12, 0.12), { p: [xm, hm + 1.3, zm], c: dor ? OR : FER, ch: 's', jit: 0 });
      // les fenêtres cintrées (devant et du côté de la voie), la porte, la poulie du câble sur le toit
      const fen = (p, ry) =>
        b.group({ p, r: [0, ry, 0] }, g => {
          g.add(K.box(0.7, 1.0, 0.06), { p: [0, 0, 0], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
          g.add(K.cyl(0.35, 0.35, 0.06, 10, { arc: PI, a0: -PI / 2 }), { p: [0, 0.5, 0], r: [PI / 2, 0, 0], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
          g.add(K.box(0.05, 1.3, 0.09), { p: [0, 0.15, 0.01], c: BRIQ, jit: 0 });
          g.add(K.box(0.7, 0.05, 0.09), { p: [0, 0.1, 0.01], c: BRIQ, jit: 0 });
          g.add(K.box(0.95, 0.12, 0.14), { p: [0, -0.56, 0.03], c: 0xcfc6b5, jit: 0 });
        });
      fen([xm - 0.8, 1.7, z1 + 0.02], 0);
      fen([xm + 0.8, 1.7, z1 + 0.02], 0);
      fen([x0 - 0.02, 1.7, zm + 0.6], -PI / 2);
      b.add(K.box(0.08, 1.9, 0.9), { p: [x0 - 0.03, 0.95, zm - 0.55], c: BOISD, c2: BOIS, jit: 0.05 });
      b.add(K.box(0.12, 0.14, 1.1), { p: [x0 - 0.05, 1.96, zm - 0.55], c: 0xcfc6b5, jit: 0 });
      b.add(K.cyl(0.22, 0.22, 0.12, 10), { p: [x0 + 0.5, hm + 0.9, z0 + 0.6], r: [0, 0, PI / 2], c: FER, c2: FERL, ch: 's', jit: 0 });
      poutre(b, [x0 + 0.5, hm + 1.1, z0 + 0.6], [0, YM + 0.6, ZM + 0.25], 0.035, { c: 0x2a2a30, jit: 0 });
      // le volant, sur la façade, et sa bielle
      const yv = 1.55,
        xv = xm + 0.15,
        zv = z1 + 0.22,
        cv = dor ? ORD : FER,
        cv2 = dor ? OR : FERL;
      vo.add(K.torus(1.0, 0.09, 4, 22), { p: [xv, yv, zv], c: cv, c2: cv2, ch: 's', jit: 0 });
      for (let i = 0; i < 6; i++) poutre(vo, [xv, yv, zv], [xv + Math.cos((i * PI) / 3) * 0.95, yv + Math.sin((i * PI) / 3) * 0.95, zv], 0.07, { c: cv, c2: cv2, ch: 's', jit: 0 });
      vo.add(K.cyl(0.16, 0.16, 0.24, 8), { p: [xv, yv, zv], r: [PI / 2, 0, 0], c: cv2, ch: 's', jit: 0 });
      b.add(K.box(0.3, yv, 0.2), { p: [xv, yv / 2, zv - 0.1], c: 0x6f655c, jit: 0.04 });
      // la cheminée de briques, sa couronne ; la fumée (pièce animée)
      const xc = 5.15,
        zc = 3.05,
        hc = 11.2;
      b.add(K.box(1.0, hc, 1.0, 0.62, 0.62), { p: [xc, hc / 2, zc], c: BRIQ, c2: BRIQL, jit: 0.04 });
      b.add(K.box(0.86, 0.3, 0.86), { p: [xc, hc - 0.1, zc], c: dor ? OR : 0x5c2a22, ch: dor ? 's' : 'm', jit: 0 });
      for (const y of [3.4, 7.2]) b.add(K.box(0.94 - y * 0.034, 0.12, 0.94 - y * 0.034), { p: [xc, y, zc], c: 0x6a3024, jit: 0 });
      for (let i = 0; i < 6; i++) {
        const a = i * 1.1,
          r = 0.12 + i * 0.1;
        fu.add(K.ico(0.3 + i * 0.1, 0), { p: [xc + Math.sin(a) * r, hc + 0.35 + i * 0.7, zc + Math.cos(a) * r], r: [i, i * 2, 0], c: K.mix(0x8a8790, 0xe8e6ee, i / 6), jit: 0.05 });
      }
      chaine(x0, z0 + 0.2, x0, z1, 0.45);
      chaine(x0, z1, x1, z1, 0.45);
      cerc(xv, zv, 0.5);
      cerc(xm, zm, 1.2);
      cerc(x1 - 0.6, zm, 1.0);
      haut = Math.max(haut, hc + 0.3);
    }

    // ---- niveau 5 : les cristaux géants qui percent la butte (de plus en plus nombreux dehors à chaque niveau, géants au niveau 5)
    {
      const P = [
        [-3.3, 0.6, 0, 3.6],
        [4.6, -3.6, 1, 3.2],
        [-5.2, -2.6, 2, 3.0],
        [2.5, 0.9, 3, 2.6],
        [-2.2, -6.6, 4, 2.4],
        [5.3, -0.9, 5, 2.0],
        [0.6, -1.0, 6, 1.6],
        [2.4, -6.8, 7, 1.6]
      ];
      const n = L >= 5 ? 8 : L >= 3 ? 4 : 2;
      for (const q of P.slice(0, n)) {
        const y = sol(q[0], q[1]) - 0.3,
          ya = Math.atan2(q[0], q[1] - BZC),
          g = L >= 5 ? q[3] : 1.0;
        cristaux(b, [q[0], y, q[1]], ya, 0.5, g > 2 ? 5 : 3, g, 50 + q[2], { sort: L >= 5 ? 0.75 : 0.4, c: dor && q[2] % 3 === 0 ? ORD : 0, c2: dor && q[2] % 3 === 0 ? ORL : 0 });
        haut = Math.max(haut, y + 1.0 * g * 0.13 * 3.1 * 1.75 + 0.2);
      }
      // des veines de cristal sur la falaise
      for (const q of [
        [-3.6, 1.6],
        [3.9, 2.6],
        [-2.6, 4.2]
      ].slice(0, L >= 4 ? 3 : 1))
        cristaux(b, [q[0], q[1], ZF + 0.15], 0, 1.35, 3, 0.8, 60 + q[1]);
      // les veines d'or sur la falaise (niveau 6)
      if (dor)
        for (const q of [
          [[-4.2, 0.6], [-3.4, 2.2], [-2.6, 3.0], [-2.5, 4.6]],
          [[4.2, 0.5], [3.6, 1.7], [2.8, 3.4], [3.0, 4.4]]
        ])
          b.add(K.tube(q.map(p => [p[0], p[1], ZF + 0.3]), [0.06, 0.05, 0.05, 0.03], 4), { c: ORD, c2: OR, ch: 's', jit: 0 });
    }

    // ---- niveau 6 : l'étoile d'or au sommet du chevalement, qui tourne
    if (dor && L >= 2) {
      const S = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 5,
          r = i % 2 ? 0.42 : 1.1;
        S.push([Math.sin(a) * r, Math.cos(a) * r]);
      }
      const ys = YM + 2.0;
      b.add(K.cyl(0.05, 0.05, 1.2, 5), { p: [0, YM + 0.95, ZC - 0.35], c: OR, ch: 's', jit: 0 });
      et.add(K.prism(S, 0.2), { p: [0, ys, ZC - 0.35 - 0.1], r: [PI / 2, 0, 0], s: [1, 1, -1], c: ORD, c2: ORL, ch: 's', jit: 0 });
      et.add(K.prism(S, 0.2), { p: [-0.1, ys, ZC - 0.35], r: [PI / 2, 0, PI / 2], s: [1, 1, -1], c: ORD, c2: ORL, ch: 's', jit: 0 });
      et.add(K.oct(0.28), { p: [0, ys, ZC - 0.35], s: [1, 1, 1.6], c: 0xfff6d0, ch: 'g', jit: 0 });
      haut = Math.max(haut, ys + 1.15);
    }

    // ---- les sols où l'on marche : le carreau, la galerie et la salle (et la seconde galerie), au ras de leur sol
    const marche = [
      [-4.0, 4.0, ZF - 0.3, 7.9, YS, YS],
      [-RC - 0.2, RC + 0.2, ZC - RC - 0.2, ZF, YS, YS]
    ];
    if (deux) marche.push([-5.4, -2.2, -4.9, -1.4, YS, YS]);
    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' }
    ];
    if (L >= 2) parts.push({ name: 'molette', b: mo, parent: 'body', pivot: [0, YM, ZM], anim: [{ k: 'rot', axis: 'x', spin: true, sp: L >= 4 ? 1.4 : 0.7 }] });
    if (L >= 4) {
      parts.push({ name: 'volant', b: vo, parent: 'body', pivot: [4.35, 1.55, 5.22], anim: [{ k: 'rot', axis: 'z', spin: true, sp: -1.6 }] });
      parts.push({
        name: 'fumee',
        b: fu,
        parent: 'body',
        pivot: [5.15, 11.2, 3.05],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 0.35 },
          { k: 'scl', axis: 'y', amp: 0.08, sp: 0.9 }
        ]
      });
    }
    if (dor) parts.push({ name: 'etoile', b: et, parent: 'body', pivot: [0, YM + 2.0, ZC - 0.35], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.8 }] });
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      col,
      marche,
      porte: [0, 8.3],
      lab: [0, haut + 1.3, L >= 2 ? ZC : -1.5],
      wagon: [0, YS - 0.02, ZW],
      plaque: [0, 1.22, ZH + 0.06, 0],
      filon: [0, 1.9, ZG + 0.35],
      voir: [
        {
          k: 'wagon',
          a: [
            [1.3, ZW],
            [-1.3, ZW]
          ],
          r: 1.25
        },
        {
          k: 'filon',
          a: [
            [1.25, ZG + 1.25],
            [-1.25, ZG + 1.25],
            [0, ZG + 1.7]
          ],
          r: 1.3
        }
      ],
      haut,
      rad: 8.5
    };
  };
  MODELS['vil.mine'] = mine;

  // ce que contient le wagonnet de la réserve : ctx.n de 0 (vide) à 6 (plein, en tas au-dessus du bord) ; le repère est celui du wagonnet (rails à y = 0)
  MODELS['mine.charge'] = ctx => {
    const n = Math.max(0, Math.min(6, Math.round(+ctx.n || 0))),
      b = K.make(731);
    if (n) {
      const y = 0.56 + n * 0.08;
      b.add(K.box(0.86, y - 0.54, 1.26), { p: [0, (y + 0.54) / 2, 0], c: ORD, c2: 0xe0aa3a, jit: 0.04 });
      b.add(K.ico(0.5, 1), { p: [0, y, 0], s: [0.84, 0.12 + n * 0.035, 1.22], c: ORD, c2: OR, ch: 's', jit: 0.07 });
      for (let i = 0; i < 2 + n * 2; i++) {
        const a = i * 2.39,
          r = Math.sqrt((i + 0.5) / (2 + n * 2)),
          x = Math.sin(a) * r * 0.32,
          z = Math.cos(a) * r * 0.5,
          h = y + (0.06 + n * 0.03) * (1 - r * r);
        if (i % 3 === 0) b.add(K.oct(0.07), { p: [x, h + 0.05, z], r: [0.3 * i, i, 0], s: [1, 2.2, 1], c: CR, c2: CRL, ch: 'g', jit: 0 });
        else b.add(K.ico(0.06 + 0.02 * (i % 2), 0), { p: [x, h + 0.02, z], r: [i, i * 2, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
      }
    }
    return { parts: [{ name: 'body', b }], bake: {}, n };
  };
}
