// =====================================================================================================================
// LE REQUIN D'EAU AUX JONCTIONS LISSÉES (requin.eau.lisse) : une copie du requin d'essai (requin.js), demandée par le
// dessinateur le 30/11 (« lisse les parties où on voit les jonctions entre les formes »). Le requin d'origine ne change pas
// (ses retouches du mode Retoucher restent valables) : cette copie le refait tel quel, puis ajoute des congés.
// Un congé : là où deux formes se rencontrent (tronc et tête, tronc et ventre, mâchoire, aileron, nageoires, queue), une
// surface arrondie en quart de cercle comble l'angle, comme un congé de Blender ou une « union douce ». Lissage au
// maximum (demandé le 30/11 au soir) : le rayon est la moitié (PART) de l'épaisseur de la plus fine des deux formes, entre
// RMIN et RMAX : très large sous la tête et autour du tronc, plus fin au pied des nageoires. Là où deux congés se
// croisent (coin de trois formes), ils se fondent l'un dans l'autre (FUSION) au lieu de faire un pli.
// Chaque morceau de congé prend la couleur de la forme la plus proche (deux ou trois formes s'y partagent les points
// selon la distance), avec le même dégradé.
// Méthode : distances exactes aux triangles de chaque forme ; union arrondie de deux formes qui se touchent,
// max(r, min(a, b)) - |max(r - a, 0), max(r - b, 0)| ; surface extraite sur une grille de PAS (surface nets), chaque
// sommet ramené sur la vraie surface ; on ne garde que ce qui dépasse des formes d'origine (de plus de BORD). Au bord
// d'un congé, sa normale rejoint celle de la forme (sur FONDU) : la lumière y est la même, la couture ne se voit pas.
// Les congés d'une nageoire pectorale vont dans sa partie (ils battent avec elle). Le calcul prend une seconde et demie,
// une fois par réglage (il est gardé ensuite), sans compter les couleurs : un requin d'autres couleurs (ctx.palette,
// ctx.el) reprend les mêmes congés, colorés d'après ses propres formes. Les congés sont calculés sur le requin d'origine :
// une retouche de cette copie dans le mode Retoucher ne les déplace pas.
// =====================================================================================================================
{
  const RMIN = 0.09,
    RMAX = 0.3,
    PART = 0.5,
    PAS = 0.02,
    BORD = 0.003,
    FONDU = 0.004,
    FUSION = 0.08,
    PORTEE = RMAX + 2 * PAS;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    nrm = a => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    };

  // le point d'un triangle le plus proche de p (Ericson, « Real-Time Collision Detection », 5.1.5)
  const plusProche = (p, a, b, c) => {
    const ab = sub(b, a),
      ac = sub(c, a),
      ap = sub(p, a),
      d1 = dot(ab, ap),
      d2 = dot(ac, ap);
    if (d1 <= 0 && d2 <= 0) return a;
    const bp = sub(p, b),
      d3 = dot(ab, bp),
      d4 = dot(ac, bp);
    if (d3 >= 0 && d4 <= d3) return b;
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) {
      const t = d1 / (d1 - d3);
      return [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t];
    }
    const cp = sub(p, c),
      d5 = dot(ab, cp),
      d6 = dot(ac, cp);
    if (d6 >= 0 && d5 <= d6) return c;
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) {
      const t = d2 / (d2 - d6);
      return [a[0] + ac[0] * t, a[1] + ac[1] * t, a[2] + ac[2] * t];
    }
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
      const t = (d4 - d3) / (d4 - d3 + (d5 - d6));
      return [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t, b[2] + (c[2] - b[2]) * t];
    }
    const den = 1 / (va + vb + vc),
      v = vb * den,
      w = vc * den;
    return [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w];
  };

  // une forme du modèle, prête aux mesures : ses triangles dans le repère du modèle, rangés dans deux grilles
  // (une en 3D pour les distances, une en (y, z) pour savoir si un point est dedans)
  const CASE = 0.06,
    CASE2 = 0.05,
    cle3 = (i, j, k) => (i + 512) * 1048576 + (j + 512) * 1024 + (k + 512),
    cle2 = (j, k) => (j + 4096) * 8192 + (k + 4096);
  // un arbre de boîtes autour des triangles (chaque nœud : sa boîte, puis ses deux enfants ou ses triangles), pour
  // trouver vite le triangle le plus proche d'un point
  const arbre = T => {
    const boite = L => {
        const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
        for (const n of L)
          for (let q = 0; q < 3; q++)
            for (let a = 0; a < 3; a++) {
              b[a] = Math.min(b[a], T[n][q][a]);
              b[a + 3] = Math.max(b[a + 3], T[n][q][a]);
            }
        return b;
      },
      centre = (n, a) => T[n][0][a] + T[n][1][a] + T[n][2][a],
      faire = L => {
        const b = boite(L);
        if (L.length <= 4) return { b, L };
        const a = [0, 1, 2].reduce((x, y) => (b[y + 3] - b[y] > b[x + 3] - b[x] ? y : x), 0);
        L.sort((x, y) => centre(x, a) - centre(y, a));
        return { b, g: faire(L.slice(0, L.length >> 1)), d: faire(L.slice(L.length >> 1)) };
      };
    return faire(T.map((t, n) => n));
  };
  const loinBoite = (b, p) => {
    let e = 0;
    for (let a = 0; a < 3; a++) {
      const x = p[a] < b[a] ? b[a] - p[a] : p[a] > b[a + 3] ? p[a] - b[a + 3] : 0;
      e += x * x;
    }
    return e;
  };
  const preparer = (part, it, rang) => {
    const v = it.shape.v,
      sn = it.shape.n,
      m = it.m,
      // les normales lisses de la forme, tournées comme le fait le kit (cofacteurs, retournées si la forme est en miroir)
      k = [
        m[5] * m[10] - m[6] * m[9],
        m[6] * m[8] - m[4] * m[10],
        m[4] * m[9] - m[5] * m[8],
        m[2] * m[9] - m[1] * m[10],
        m[0] * m[10] - m[2] * m[8],
        m[1] * m[8] - m[0] * m[9],
        m[1] * m[6] - m[2] * m[5],
        m[2] * m[4] - m[0] * m[6],
        m[0] * m[5] - m[1] * m[4]
      ],
      sg = m[0] * k[0] + m[1] * k[1] + m[2] * k[2] < 0 ? -1 : 1,
      T = [],
      mn = [1e9, 1e9, 1e9],
      mx = [-1e9, -1e9, -1e9];
    let y0 = 1e9,
      y1 = -1e9;
    for (let i = 0; i < v.length; i += 9) {
      const t = [],
        ns = [];
      for (let q = 0; q < 3; q++) {
        const x = v[i + q * 3],
          y = v[i + q * 3 + 1],
          z = v[i + q * 3 + 2],
          P = [
            m[0] * x + m[1] * y + m[2] * z + m[3],
            m[4] * x + m[5] * y + m[6] * z + m[7],
            m[8] * x + m[9] * y + m[10] * z + m[11]
          ];
        t.push(P);
        if (sn) {
          const [a, b, c] = [sn[i + q * 3], sn[i + q * 3 + 1], sn[i + q * 3 + 2]];
          ns.push(
            nrm([
              (k[0] * a + k[1] * b + k[2] * c) * sg,
              (k[3] * a + k[4] * b + k[5] * c) * sg,
              (k[6] * a + k[7] * b + k[8] * c) * sg
            ])
          );
        }
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
        for (let a = 0; a < 3; a++) {
          mn[a] = Math.min(mn[a], P[a]);
          mx[a] = Math.max(mx[a], P[a]);
        }
      }
      const n = vx(sub(t[1], t[0]), sub(t[2], t[0]));
      if (Math.hypot(n[0], n[1], n[2]) < 1e-12) continue;
      t.push(nrm(n), sn ? ns : null);
      T.push(t);
    }
    const g3 = new Map(),
      g2 = new Map();
    T.forEach((t, n) => {
      const a = [0, 1, 2].map(q => Math.floor(Math.min(t[0][q], t[1][q], t[2][q]) / CASE)),
        b = [0, 1, 2].map(q => Math.floor(Math.max(t[0][q], t[1][q], t[2][q]) / CASE));
      for (let i = a[0]; i <= b[0]; i++)
        for (let j = a[1]; j <= b[1]; j++)
          for (let k = a[2]; k <= b[2]; k++) {
            const c = cle3(i, j, k);
            if (!g3.has(c)) g3.set(c, []);
            g3.get(c).push(n);
          }
      const a2 = [1, 2].map(q => Math.floor(Math.min(t[0][q], t[1][q], t[2][q]) / CASE2)),
        b2 = [1, 2].map(q => Math.floor(Math.max(t[0][q], t[1][q], t[2][q]) / CASE2));
      for (let j = a2[0]; j <= b2[0]; j++)
        for (let k = a2[1]; k <= b2[1]; k++) {
          const c = cle2(j, k);
          if (!g2.has(c)) g2.set(c, []);
          g2.get(c).push(n);
        }
    });
    // son dégradé (de c à c2 le long de son axe y à elle, de y0 à y1) : w donne, pour un point du modèle, sa hauteur
    // dans le repère de la forme (la deuxième ligne de l'inverse de sa matrice), même si la forme est tournée
    const o = it.o,
      c0 = [m[0], m[4], m[8]],
      c1 = [m[1], m[5], m[9]],
      c2 = [m[2], m[6], m[10]],
      det = dot(c0, vx(c1, c2)),
      w = vx(c2, c0).map(x => x / det),
      haut = P => w[0] * (P[0] - m[3]) + w[1] * (P[1] - m[7]) + w[2] * (P[2] - m[11]),
      couleur = L =>
        o.c2 === undefined || y1 <= y0 ? o.c : K.mix(o.c, o.c2, Math.max(0, Math.min(1, (L - y0) / (y1 - y0))));
    // où tombe la hauteur L dans le dégradé (0 en bas, 1 en haut) : pour recolorer un congé d'après la forme d'un autre requin
    const fraction = L => (o.c2 === undefined || y1 <= y0 ? 0 : Math.max(0, Math.min(1, (L - y0) / (y1 - y0))));
    return { part, rang, T, g3, g2, arbre: arbre(T), mn, mx, couleur, fraction, haut, w, degrade: o.c2 !== undefined };
  };
  const pres = (f, p, r) =>
    p[0] > f.mn[0] - r &&
    p[0] < f.mx[0] + r &&
    p[1] > f.mn[1] - r &&
    p[1] < f.mx[1] + r &&
    p[2] > f.mn[2] - r &&
    p[2] < f.mx[2] + r;
  // le point p est-il dans la forme ? (nombre de triangles traversés par un rayon vers +X)
  const dedans = (f, p) => {
    const y = p[1] + 1.234e-7,
      z = p[2] + 2.345e-7,
      L = f.g2.get(cle2(Math.floor(y / CASE2), Math.floor(z / CASE2)));
    if (!L) return false;
    let n = 0;
    for (const i of L) {
      const [a, b, c] = f.T[i],
        d = (b[1] - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (b[2] - a[2]);
      if (Math.abs(d) < 1e-14) continue;
      const u = ((y - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (z - a[2])) / d,
        v = ((b[1] - a[1]) * (z - a[2]) - (y - a[1]) * (b[2] - a[2])) / d;
      if (u < 0 || v < 0 || u + v > 1) continue;
      if (a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]) > p[0]) n++;
    }
    return n % 2 === 1;
  };
  // distance signée de p à la forme (négative dedans), bornée à ±PORTEE, et sa direction (vers le dehors)
  const distance = (f, p) => {
    if (!pres(f, p, PORTEE)) return { d: PORTEE, g: [0, 0, 0], n: [0, 0, 0] };
    let best = PORTEE * PORTEE,
      q = null,
      tb = null;
    const pile = [f.arbre];
    while (pile.length) {
      const nd = pile.pop();
      if (loinBoite(nd.b, p) >= best) continue;
      if (nd.L) {
        for (const n of nd.L) {
          const t = f.T[n],
            c = plusProche(p, t[0], t[1], t[2]),
            e = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
          if (e < best) {
            best = e;
            q = c;
            tb = t;
          }
        }
      } else if (loinBoite(nd.g.b, p) < loinBoite(nd.d.b, p)) pile.push(nd.d, nd.g);
      else pile.push(nd.g, nd.d);
    }
    const s = dedans(f, p) ? -1 : 1;
    if (!q) return { d: s * PORTEE, g: [0, 0, 0], n: [0, 0, 0] };
    const d = Math.sqrt(best),
      g = d > 1e-6 ? [(s * (p[0] - q[0])) / d, (s * (p[1] - q[1])) / d, (s * (p[2] - q[2])) / d] : tb[3];
    return { d: s * d, g, n: lisse(tb, q, g) };
  };

  // la normale d'ombrage de la forme au point q de son triangle t (ses normales lisses, mêlées comme sur l'écran) :
  // le congé la reprend là où il rejoint la forme, pour que la jonction ne se voie pas à la lumière. Elle ne sert que
  // si elle va à peu près dans le sens de g (sinon, sur une arête vive, on garde g)
  const lisse = (t, q, g) => {
    if (!t[4]) return g;
    const a = t[0],
      e0 = sub(t[1], a),
      e1 = sub(t[2], a),
      e2 = sub(q, a),
      d00 = dot(e0, e0),
      d01 = dot(e0, e1),
      d11 = dot(e1, e1),
      d20 = dot(e2, e0),
      d21 = dot(e2, e1),
      den = d00 * d11 - d01 * d01 || 1,
      b = Math.max(0, Math.min(1, (d11 * d20 - d01 * d21) / den)),
      c = Math.max(0, Math.min(1 - b, (d00 * d21 - d01 * d20) / den)),
      [na, nb, nc] = t[4],
      n = nrm([0, 1, 2].map(i => (1 - b - c) * na[i] + b * nb[i] + c * nc[i])),
      x = Math.max(0, Math.min(1, (dot(n, g) - 0.3) / 0.4));
    return nrm([0, 1, 2].map(i => g[i] + (n[i] - g[i]) * x * x * (3 - 2 * x)));
  };

  // la surface « union arrondie » en p : valeur, direction, et les distances à chaque forme proche
  const champ = (F, paires, p) => {
    const D = new Map();
    for (let i = 0; i < F.length; i++) if (pres(F[i], p, PORTEE)) D.set(i, distance(F[i], p));
    let v = PORTEE,
      g = [0, 0, 0],
      n = [0, 0, 0];
    for (const x of D.values())
      if (x.d < v) {
        v = x.d;
        g = x.g;
        n = x.n;
      }
    // les congés des paires ; là où deux congés se croisent (au coin de trois formes), ils se fondent l'un dans l'autre
    // (minimum adouci, d'autant plus que les deux congés sont bien engagés), au lieu de faire un pli
    let c = null;
    for (const [i, j, R] of paires) {
      const A = D.get(i),
        B = D.get(j);
      if (!A || !B) continue;
      const u = Math.max(R - A.d, 0),
        w = Math.max(R - B.d, 0);
      if (!(u > 0 && w > 0)) continue;
      const l = Math.hypot(u, w),
        x = {
          v: Math.max(R, Math.min(A.d, B.d)) - l,
          g: [0, 1, 2].map(q => (u * A.g[q] + w * B.g[q]) / l),
          n: [0, 1, 2].map(q => (u * A.n[q] + w * B.n[q]) / l),
          a: Math.min(u, w) / R
        };
      if (!c) {
        c = x;
        continue;
      }
      const k = FUSION * Math.min(c.a, x.a),
        h = k > 1e-9 ? Math.max(0, Math.min(1, 0.5 + (0.5 * (x.v - c.v)) / k)) : c.v < x.v ? 1 : 0,
        mix = (P, Q) => [0, 1, 2].map(q => Q[q] + (P[q] - Q[q]) * h);
      c = { v: x.v + (c.v - x.v) * h - k * h * (1 - h), g: mix(c.g, x.g), n: mix(c.n, x.n), a: x.a + (c.a - x.a) * h };
    }
    if (c && c.v < v) {
      v = c.v;
      g = nrm(c.g);
      n = nrm(c.n);
    }
    return { v, g, n, D };
  };

  // les congés d'un modèle (calculés une fois par réglage, puis gardés) : [{ partie, forme, options }]
  const conges = rec => {
    // les formes à raccorder : ombrage lisse, ombrées (pas le canal 'g'), sans les cadres des yeux
    const F = [];
    for (const part of rec.parts)
      part.b.items.forEach((it, i) => {
        const o = it.o;
        if (o.flat === false && !o.ch && o.c !== 0x3a4249) F.push(preparer(part, it, i));
      });
    // les paires qui se touchent vraiment (un sommet de l'une dans l'autre) : seules elles reçoivent un congé, d'un
    // rayon du tiers de l'épaisseur de la plus fine (sa plus petite dimension)
    const paires = [],
      epaisseur = f => Math.min(f.mx[0] - f.mn[0], f.mx[1] - f.mn[1], f.mx[2] - f.mn[2]),
      croisent = (A, B) => [0, 1, 2].every(q => A.mn[q] <= B.mx[q] && B.mn[q] <= A.mx[q]),
      touche = (X, Y) => X.T.some(t => t.slice(0, 3).some(p => pres(Y, p, 0) && dedans(Y, p)));
    for (let i = 0; i < F.length; i++)
      for (let j = i + 1; j < F.length; j++)
        if (croisent(F[i], F[j]) && (touche(F[i], F[j]) || touche(F[j], F[i])))
          paires.push([i, j, Math.max(RMIN, Math.min(RMAX, Math.min(epaisseur(F[i]), epaisseur(F[j])) * PART))]);
    // les cases de la grille que traverse le congé d'une paire : d'abord les blocs (de la taille de CASE) à moins d'un
    // rayon des triangles des deux formes, puis, dedans, les cases où la surface arrondie passe (à 1,5 case près)
    const h = PAS,
      ck = (i, j, k) => (i + 2048) * 16777216 + (j + 2048) * 4096 + (k + 2048),
      gonflees = new Map(),
      gonfler = (f, n) => {
        const cle = F.indexOf(f) + ',' + n;
        if (gonflees.has(cle)) return gonflees.get(cle);
        const S = new Set();
        for (const c of f.g3.keys()) {
          const i0 = Math.floor(c / 1048576) - 512,
            j0 = (Math.floor(c / 1024) % 1024) - 512,
            k0 = (c % 1024) - 512;
          for (let i = i0 - n; i <= i0 + n; i++)
            for (let j = j0 - n; j <= j0 + n; j++) for (let k = k0 - n; k <= k0 + n; k++) S.add(cle3(i, j, k));
        }
        gonflees.set(cle, S);
        return S;
      },
      cases = new Map();
    for (const [a, b, R] of paires) {
      const A = F[a],
        B = F[b],
        m = R + h,
        n = Math.ceil(m / CASE),
        SB = gonfler(B, n),
        vus = new Set();
      // la surface arrondie de la paire seule, et un test rapide sur le centre d'un bloc (les distances ne changent pas
      // plus vite que le point)
      const arrondi = (dA, dB) => Math.max(R, Math.min(dA, dB)) - Math.hypot(Math.max(R - dA, 0), Math.max(R - dB, 0)),
        demi = (CASE * Math.sqrt(3)) / 2;
      for (const c of gonfler(A, n)) {
        if (!SB.has(c)) continue;
        const bi = Math.floor(c / 1048576) - 512,
          bj = (Math.floor(c / 1024) % 1024) - 512,
          bk = (c % 1024) - 512,
          o = [(bi + 0.5) * CASE, (bj + 0.5) * CASE, (bk + 0.5) * CASE],
          oA = distance(A, o).d,
          oB = distance(B, o).d;
        if (
          oA - demi > m ||
          oB - demi > m ||
          oA + demi < -h ||
          oB + demi < -h ||
          Math.abs(arrondi(oA, oB)) > demi + 1.5 * h
        )
          continue;
        for (let i = Math.floor((bi * CASE) / h); i < Math.ceil(((bi + 1) * CASE) / h); i++)
          for (let j = Math.floor((bj * CASE) / h); j < Math.ceil(((bj + 1) * CASE) / h); j++)
            for (let k = Math.floor((bk * CASE) / h); k < Math.ceil(((bk + 1) * CASE) / h); k++) {
              const cc = ck(i, j, k);
              if (cases.has(cc) || vus.has(cc)) continue;
              vus.add(cc);
              const p = [(i + 0.5) * h, (j + 0.5) * h, (k + 0.5) * h],
                dA = distance(A, p).d;
              if (dA < -h || dA > m) continue;
              const dB = distance(B, p).d;
              if (dB >= -h && dB <= m && Math.abs(arrondi(dA, dB)) < 1.5 * h) cases.set(cc, [i, j, k]);
            }
      }
    }
    const valeurs = new Map(),
      val = (i, j, k) => {
        const c = ck(i, j, k);
        let x = valeurs.get(c);
        if (x === undefined) {
          x = champ(F, paires, [i * h, j * h, k * h]).v;
          valeurs.set(c, x);
        }
        return x;
      };
    // surface nets : un sommet par case traversée (moyenne des passages sur ses arêtes), une face par arête traversée
    const COINS = [
        [0, 0, 0],
        [1, 0, 0],
        [0, 1, 0],
        [1, 1, 0],
        [0, 0, 1],
        [1, 0, 1],
        [0, 1, 1],
        [1, 1, 1]
      ],
      ARETES = [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [0, 2],
        [1, 3],
        [4, 6],
        [5, 7],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7]
      ],
      sommets = [],
      ou = new Map();
    for (const [c, ijk] of cases) {
      const f = COINS.map(q => val(ijk[0] + q[0], ijk[1] + q[1], ijk[2] + q[2]));
      if (f.every(x => x < 0) || f.every(x => x >= 0)) continue;
      const s = [0, 0, 0];
      let n = 0;
      for (const [a, b] of ARETES) {
        if (f[a] < 0 === f[b] < 0) continue;
        const t = f[a] / (f[a] - f[b]);
        for (let q = 0; q < 3; q++) s[q] += (ijk[q] + COINS[a][q] + (COINS[b][q] - COINS[a][q]) * t) * h;
        n++;
      }
      ou.set(c, sommets.length);
      sommets.push([s[0] / n, s[1] / n, s[2] / n]);
    }
    const faces = [];
    for (const [i, j, k] of cases.values()) {
      const v0 = val(i, j, k);
      for (let ax = 0; ax < 3; ax++) {
        const e = [0, 0, 0],
          u = [0, 0, 0],
          w = [0, 0, 0];
        e[ax] = 1;
        u[(ax + 1) % 3] = 1;
        w[(ax + 2) % 3] = 1;
        if (v0 < 0 === val(i + e[0], j + e[1], k + e[2]) < 0) continue;
        // les quatre cases autour de cette arête, et le dehors (du côté où la valeur est positive)
        const q = [
          [1, 1],
          [0, 1],
          [0, 0],
          [1, 0]
        ].map(([a, b]) => ou.get(ck(i - u[0] * a - w[0] * b, j - u[1] * a - w[1] * b, k - u[2] * a - w[2] * b)));
        if (!q.some(x => x === undefined)) faces.push({ q, dir: v0 < 0 ? e : [-e[0], -e[1], -e[2]] });
      }
    }
    // chaque sommet ramené sur la vraie surface (pas de Newton), sa normale, et les distances aux formes proches
    const info = sommets.map(p0 => {
      let p = p0,
        r = champ(F, paires, p);
      for (let it = 0; it < 4 && Math.abs(r.v) > 1e-5; it++) {
        const st = Math.max(-h, Math.min(h, r.v / Math.max(1e-6, dot(r.g, r.g))));
        p = [p[0] - r.g[0] * st, p[1] - r.g[1] * st, p[2] - r.g[2] * st];
        r = champ(F, paires, p);
      }
      // tout près d'une forme (à moins de FONDU au-dessus d'elle), la normale glisse vers celle de la forme : au bord
      // du congé, la lumière est la même des deux côtés et la limite ne se voit pas
      let mn = PORTEE,
        nb = r.n;
      for (const x of r.D.values())
        if (x.d < mn) {
          mn = x.d;
          nb = x.n;
        }
      const t = Math.max(0, Math.min(1, (mn - BORD) / FONDU)),
        u = t * t * (3 - 2 * t);
      return { p, n: nrm([0, 1, 2].map(i => nb[i] + (r.n[i] - nb[i]) * u)), D: r.D, m: mn - BORD };
    });
    // les morceaux, rangés par forme et par partie : un congé qui touche une nageoire qui bat va dans la partie de
    // cette nageoire (il bat avec elle), sinon dans celle de sa forme
    const lots = new Map(),
      bat = f => rec.parts.indexOf(f.part) > 0,
      ranger = (fi, autre, poly) => {
        const part = !bat(F[fi]) && autre >= 0 && bat(F[autre]) ? F[autre].part : F[fi].part,
          cle = fi + ':' + rec.parts.indexOf(part);
        if (!lots.has(cle)) lots.set(cle, { f: F[fi], part, P: [], N: [] });
        const lot = lots.get(cle);
        for (let k = 1; k + 1 < poly.length; k++)
          for (const s of [poly[0], poly[k], poly[k + 1]]) {
            lot.P.push(s.p);
            lot.N.push(s.n);
          }
      };
    // couper un polygone là où la valeur f(sommet) change de signe : [partie où f <= 0, partie où f > 0] ; un sommet
    // porte sa place, sa normale, sa hauteur au-dessus des formes (m) et ses distances aux formes en jeu (w)
    const mel = (a, b, t) => ({
        p: [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t, a.p[2] + (b.p[2] - a.p[2]) * t],
        n: nrm([a.n[0] + (b.n[0] - a.n[0]) * t, a.n[1] + (b.n[1] - a.n[1]) * t, a.n[2] + (b.n[2] - a.n[2]) * t]),
        m: a.m + (b.m - a.m) * t,
        w: a.w.map((x, i) => x + (b.w[i] - x) * t)
      }),
      couper = (P, f) => {
        const neg = [],
          pos = [];
        P.forEach((a, i) => {
          const b = P[(i + 1) % P.length],
            fa = f(a),
            fb = f(b);
          (fa <= 0 ? neg : pos).push(a);
          if (fa <= 0 !== fb <= 0) {
            const x = mel(a, b, fa / (fa - fb));
            neg.push(x);
            pos.push(x);
          }
        });
        return [neg, pos];
      },
      proche = s => {
        let b = -1,
          bd = 1e9;
        for (const [i, x] of s.D) if (x.d < bd) ((bd = x.d), (b = i));
        return b;
      };
    // les faces du congé : la partie qui dépasse des formes d'origine (de plus de BORD), partagée entre les formes les
    // plus proches de ses sommets (deux, ou trois là où trois formes se rejoignent) : chaque morceau garde les points
    // plus près de sa forme que des autres, et prend sa couleur
    for (const { q, dir } of faces)
      for (const tri of [
        [q[0], q[1], q[2]],
        [q[0], q[2], q[3]]
      ]) {
        let S = tri.map(x => info[x]);
        if (!S.some(s => s.m > 0)) continue;
        if (dot(vx(sub(S[1].p, S[0].p), sub(S[2].p, S[0].p)), dir) < 0) S = [S[0], S[2], S[1]];
        const own = S.map(proche);
        if (own.some(x => x < 0)) continue;
        const O = [...new Set(own)],
          T = S.map(s => ({ p: s.p, n: s.n, m: s.m, w: O.map(i => (s.D.has(i) ? s.D.get(i).d : PORTEE)) })),
          [, dehors] = couper(T, s => s.m);
        if (dehors.length < 3) continue;
        O.forEach((X, a) => {
          let P = dehors;
          for (let b = 0; b < O.length && P.length >= 3; b++) if (b !== a) P = couper(P, s => s.w[a] - s.w[b])[0];
          if (P.length >= 3) ranger(X, O.filter(Y => Y !== X && bat(F[Y])).concat(-1)[0], P);
        });
      }
    // une pièce par lot, avec le dégradé de sa forme : la pièce est tournée pour que son axe y suive celui du dégradé
    // de la forme (le kit fait le dégradé le long de l'axe y de chaque pièce), puis ses couleurs du bas et du haut sont
    // celles de la forme à ces deux endroits
    const out = [];
    for (const lot of lots.values()) {
      if (!lot.P.length) continue;
      const f = lot.f,
        o = lot.P.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map(x => x / lot.P.length),
        Y = f.degrade ? nrm(f.w) : [0, 1, 0],
        X = nrm(
          Math.abs(Y[0]) < 0.9
            ? sub(
                [1, 0, 0],
                Y.map(x => x * Y[0])
              )
            : sub(
                [0, 0, 1],
                Y.map(x => x * Y[2])
              )
        ),
        Z = vx(X, Y),
        // la rotation (colonnes X, Y, Z) en angles du kit (trs : R = Rx · Ry · Rz)
        r = [Math.atan2(-Z[1], Z[2]), Math.asin(Math.max(-1, Math.min(1, Z[0]))), Math.atan2(-Y[0], X[0])],
        loc = a => [dot(X, a), dot(Y, a), dot(Z, a)],
        v = [],
        n = [];
      let L0 = 1e9,
        L1 = -1e9;
      lot.P.forEach((p, i) => {
        v.push(...loc(sub(p, o)));
        n.push(...loc(lot.N[i]));
        const L = f.haut(p);
        L0 = Math.min(L0, L);
        L1 = Math.max(L1, L);
      });
      out.push({
        partie: rec.parts.indexOf(lot.part),
        forme: { v, n },
        o: { p: o, r, c: f.couleur(L0), c2: f.couleur(L1), flat: false, jit: 0 },
        // sa forme (partie, rang) et ses deux hauteurs dans le dégradé de cette forme
        src: { partie: rec.parts.indexOf(f.part), rang: f.rang, u0: f.fraction(L0), u1: f.fraction(L1) }
      });
    }
    return out;
  };
  const gardes = new Map();
  MODELS['requin.eau.lisse'] = ctx => {
    const rec = MODELS['requin.eau'](ctx),
      sans = Object.assign({}, ctx || {});
    // les couleurs ne changent pas les congés : même clé pour tous les requins de même forme
    for (const k of ['palette', 'el', 'P']) delete sans[k];
    const cle = JSON.stringify(sans);
    if (!gardes.has(cle)) gardes.set(cle, conges(rec));
    for (const g of gardes.get(cle)) {
      // la couleur du congé : celle de sa forme dans CE requin, aux mêmes hauteurs du dégradé
      const f = rec.parts[g.src.partie].b.items[g.src.rang].o,
        couleur = u => (f.c2 === undefined ? f.c : K.mix(f.c, f.c2, u));
      rec.parts[g.partie].b.add(g.forme, Object.assign({}, g.o, { c: couleur(g.src.u0), c2: couleur(g.src.u1) }));
    }
    return rec;
  };
  // son nom dans la liste de l'Atelier
  MODELS['requin.eau.lisse'].nom = 'Requin, type eau (essai, jonctions lissées)';
}
// le rendu cel shading de l'Atelier (aplats d'ombre tranchés, contour de dessin), demandé par le dessinateur le 30/11
MODELS['requin.eau.lisse'].cel = true;
// son nom court dans « Comparer » ; il est la suite du requin d'origine (Comparer montre le chemin de l'un à l'autre)
MODELS['requin.eau.lisse'].court = 'Requin lissé';
MODELS['requin.eau.lisse'].depuis = 'requin.eau';
// d'où il vient (LISEZMOI § 2) : dessiné à la main par le dessinateur, puis fait en 3D par Claude
MODELS['requin.eau.lisse'].origine = { de: 'main', dessin: 'divers/requin-eau-croquis.jpg' };
MODELS['requin.eau.lisse'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
