// ================= (nouveau rendu, bloc C, 12/12) LES VRAIS MODÈLES =================
// Derrière le bouton DEV « Vrais modèles » (rnOpt('mod')), sur l'île d'essai seulement (rnIci). Rien dans la sauvegarde ni sur le réseau :
// tout est replacé de la même façon à chaque fois (hachage des positions), d'après le relief, les chemins, l'eau et les bâtiments du moment.
//  - trois hameaux de trois maisons d'habitants en pièces du kit médiéval (packs/kit), à taille d'homme (murs de 2 m, porte de 2,3 m),
//    jamais agrandies, serrées, près d'un chemin ; leurs vitres s'allument la nuit ;
//  - un mas de pierre (8 × 14 m, toit bas) ; une maison sur pilotis au bord du lac ; le pont de bois le plus proche du centre habillé
//    de rouge, avec ses arcs (on marche toujours sur le tablier du jeu : pgMarche) ;
//  - un bosquet de cerisiers et un bosquet d'érables : les arbres des packs recolorés (une couleur par arbre), avec leurs versions
//    moyenne et « de loin ».
// Ce qui manque au kit est fait en code avec ses textures (rnmCode : les poutres du pont dans l'image du bois du kit).
// Les ombres des maisons : des volumes simples et invisibles à la place des pièces du kit (leurs triangles ne sont pas dessinés deux fois).
// On ne traverse pas les murs ni les troncs (RNM.obs, dans lobCercles) ; on marche sur le ponton des pilotis (RNM.marche, dans LWALK).
const RNM = {
  grp: null,
  sig: null,
  pret: false,
  enCours: false,
  att: 0,
  obs: [],
  marche: [],
  sites: null,
  tri: 0,
  arbres: null,
  teintes: {}
};
// les maisons : nx × nz murs de 2 m, et niveaux de 3 m ; toit 0 = deux pentes (faîte dans la longueur), 1 = quatre pentes ; cote : la porte
// sur le long côté ; pierre : tous les murs en pierre ; kt : la pente du toit (le mas : un toit bas)
const RNM_TYPES = [
    { nx: 2, nz: 3, et: 1, toit: 0 },
    { nx: 2, nz: 2, et: 2, toit: 1 },
    { nx: 2, nz: 3, et: 2, toit: 0, cote: 1 }
  ],
  RNM_MAS = { nx: 4, nz: 7, et: 1, toit: 0, cote: 1, pierre: 1, kt: 0.52 },
  RNM_PILOTIS = { nx: 2, nz: 2, et: 1, toit: 1 },
  // les couleurs des arbres (linéaires) : cerisiers rose pâle ; érables rouge, orange et or
  RNM_ROSE = [
    [1, 0.64, 0.75],
    [1, 0.8, 0.86],
    [0.98, 0.55, 0.7]
  ],
  RNM_AUTOMNE = [
    [0.62, 0.06, 0.03],
    [0.92, 0.27, 0.03],
    [0.95, 0.6, 0.08]
  ],
  RNM_TEINTE = [
    // les feuilles d'un arbre des packs : la couleur de l'arbre à la place du vert, la lumière de l'image gardée
    'diffuseColor.rgb = vColor * (0.4 + 1.7 * dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)));',
    // l'image commune des arbres de loin (feuilles et écorces) : seulement ce qui est vert
    'diffuseColor.rgb = mix(diffuseColor.rgb, vColor * (0.4 + 1.7 * dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), smoothstep(-0.01, 0.05, diffuseColor.g - max(diffuseColor.r, diffuseColor.b)));'
  ];
// ---- les formes faites en code, dans l'image d'une matière du kit : des poutres (de a à b), des prismes (les toits des ombres)
function rnmCode() {
  const P = [],
    N = [],
    U = [],
    I = [],
    // un carré a, b, c, d ([x, y, z, u, v] ; triangles a-b-c et b-d-c) ; sa normale : n, ou celle du triangle a-b-c
    f = (a, b, c, d, n) => {
      const o = P.length / 3;
      if (!n) {
        const ux = b[0] - a[0],
          uy = b[1] - a[1],
          uz = b[2] - a[2],
          vx = c[0] - a[0],
          vy = c[1] - a[1],
          vz = c[2] - a[2];
        n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
        const l = Math.hypot(n[0], n[1], n[2]) || 1;
        n = [n[0] / l, n[1] / l, n[2] / l];
      }
      for (const p of [a, b, c, d]) {
        P.push(p[0], p[1], p[2]);
        N.push(n[0], n[1], n[2]);
        U.push(p[3], p[4]);
      }
      I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    };
  return {
    quad: f,
    n: () => I.length / 3,
    // une poutre de a à b, large de w (à l'horizontale), haute de h ; la bande v0–v1 de l'image (le fil du bois dans la longueur)
    poutre(a, b, w, h, v0, v1) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        dz = b[2] - a[2],
        L = Math.hypot(dx, dy, dz) || 1,
        lh = Math.hypot(dx, dz),
        d = [dx / L, dy / L, dz / L],
        s = lh > 1e-4 ? [dz / lh, 0, -dx / lh] : [1, 0, 0],
        t = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]],
        neg = v => [-v[0], -v[1], -v[2]],
        pt = (e, i, j, q) => {
          const o = e ? b : a,
            wi = (i * w) / 2,
            hj = (j * h) / 2;
          return [
            o[0] + s[0] * wi + t[0] * hj,
            o[1] + s[1] * wi + t[1] * hj,
            o[2] + s[2] * wi + t[2] * hj,
            e * L * 0.5,
            v0 + q * (v1 - v0)
          ];
        };
      f(pt(0, -1, 1, 0), pt(1, -1, 1, 0), pt(0, 1, 1, 1), pt(1, 1, 1, 1), t);
      f(pt(0, -1, -1, 0), pt(0, 1, -1, 1), pt(1, -1, -1, 0), pt(1, 1, -1, 1), neg(t));
      f(pt(0, 1, -1, 0), pt(0, 1, 1, 1), pt(1, 1, -1, 0), pt(1, 1, 1, 1), s);
      f(pt(0, -1, -1, 0), pt(1, -1, -1, 0), pt(0, -1, 1, 1), pt(1, -1, 1, 1), neg(s));
      f(pt(1, -1, -1, 0), pt(1, 1, -1, 0), pt(1, -1, 1, 1), pt(1, 1, 1, 1), d);
      f(pt(0, -1, -1, 0), pt(0, -1, 1, 0), pt(0, 1, -1, 1), pt(0, 1, 1, 1), neg(d));
    },
    // un toit : la base (demi-longueur l le long de (ux, uz), demi-largeur w) centrée en (x, y, z), le faîte à +h, de demi-longueur r
    prisme(x, y, z, ux, uz, l, w, h, r) {
      const B = (i, j) => [x + ux * l * i - uz * w * j, y, z + uz * l * i + ux * w * j, 0, 0],
        F = i => [x + ux * r * i, y + h, z + uz * r * i, 0, 0],
        n = [0, 1, 0];
      f(B(-1, -1), B(1, -1), F(-1), F(1), n);
      f(B(1, 1), B(-1, 1), F(1), F(-1), n);
      f(B(-1, 1), B(-1, -1), F(-1), F(-1), n);
      f(B(1, -1), B(1, 1), F(1), F(1), n);
    },
    geo: () => pksGeo(P, N, U, I)
  };
}
// ---- où poser : du terrain libre (ni forêt, ni bâtiment, ni terrasse, ni eau, ni neige, ni Grand-Place), assez plat
function rnmBati(x, z, m) {
  for (const B of save.vil) if (Math.hypot(B.x - x, B.z - z) < rOf(B) + m) return true;
  if (typeof TGS !== 'undefined') for (const T of TGS.L || []) if (Math.hypot(T.x - x, T.z - z) < T.R + m) return true;
  if (bioVus()) for (const B of BIO.L) if (Math.hypot(B.x - x, B.z - z) < B.R + m) return true; // (bloc D) pas sur un biome posé
  return citProche(x, z, m);
}
function rnmLibre(x, z, r) {
  if (Math.hypot(x, z) > RI - 40 - r || rnmBati(x, z, r + 5)) return false;
  if (Math.hypot(x - PLANG_PLACE[0], z - PLANG_PLACE[1]) < PLANG_PLACE[2] + r + 10 || pksRivD(x, z) < r + 3)
    return false;
  for (const [i, j] of [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ]) {
    const px = x + i * r,
      pz = z + j * r;
    if (packsDans(px, pz, 3) || rnPresEau(px, pz) || palNeige(px, pz)) return false;
  }
  return true;
}
// l'écart de hauteur du sol sur un carré de demi-côté r
function rnmPlat(x, z, r) {
  let a = 1e9,
    b = -1e9;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const h = hAt(x + i * r, z + j * r);
      if (h < a) a = h;
      if (h > b) b = h;
    }
  return b - a;
}
// la rive du lac pour les pilotis : une case d'eau (assez profonde) à 10 m d'une berge basse, la plus proche du centre
function rnmRive(O) {
  const W = EAU.W;
  let R = null;
  for (let j = 4; j < VN - 4; j++)
    for (let i = 4; i < VN - 4; i++) {
      const w = W[i + j * VW];
      if (w < 0.3) continue;
      const x = i * VC - VH,
        z = j * VC - VH,
        ys = hAt(x, z) + w;
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4,
          tx = x + Math.sin(a) * 10,
          tz = z + Math.cos(a) * 10,
          q = Math.round((tx + VH) / VC) + Math.round((tz + VH) / VC) * VW,
          dh = hAt(tx, tz) - ys;
        if (W[q] > 0.02 || dh < 0.05 || dh > 1.7 || palNeige(tx, tz) || packsDans(tx, tz, 4) || rnmBati(tx, tz, 10))
          continue;
        // toute la plate-forme au-dessus de l'eau
        const q2 = Math.round((x - Math.sin(a) * 4 + VH) / VC) + Math.round((z - Math.cos(a) * 4 + VH) / VC) * VW;
        if (W[q2] < 0.2) continue;
        const d = Math.hypot(x - O[0], z - O[1]) + dh * 20;
        if (!R || d < R.d) R = { x, z, a, ys, d };
      }
    }
  return R;
}
function rnmSites() {
  const O = [0, 60], // entre la mairie et la Grand-Place : là où l'on arrive
    C = [],
    E = ROADS.edges;
  for (let k = 0; k < E.length; k += 3) {
    const e = E[k],
      vx = e.bx - e.ax,
      vz = e.bz - e.az,
      l = Math.hypot(vx, vz) || 1;
    for (const s of [-1, 1]) {
      const nx = (-vz / l) * s,
        nz = (vx / l) * s,
        x = e.ax + nx * 16,
        z = e.az + nz * 16;
      if (payNearRoad(x, z, 7.5) || !rnmLibre(x, z, 11)) continue;
      C.push({ x, z, a: Math.atan2(-nx, -nz), p: rnmPlat(x, z, 8), d: Math.hypot(x - O[0], z - O[1]) });
    }
  }
  C.sort((a, b) => a.d + a.p * 12 - b.d - b.p * 12);
  const pris = [],
    loin = (c, m) => pris.every(q => Math.hypot(q.x - c.x, q.z - c.z) > m),
    S = { hameaux: [] };
  for (const c of C)
    if (S.hameaux.length < 3 && c.p < 2.4 && c.d > 50 && loin(c, 85)) {
      S.hameaux.push(c);
      pris.push(c);
    }
  S.mas =
    C.find(c => c.p < 1.8 && c.d > 60 && loin(c, 70) && rnmLibre(c.x, c.z, 15) && rnmPlat(c.x, c.z, 11) < 2.6) || null;
  if (S.mas) pris.push(S.mas);
  // les bosquets : dans les prés, hors des chemins
  const B = [];
  for (let z = -RI; z <= RI; z += 12)
    for (let x = -RI; x <= RI; x += 12) {
      if (!rnmLibre(x, z, 15) || payNearRoad(x, z, 3) || rnmPlat(x, z, 12) > 7) continue;
      B.push({ x, z, d: Math.hypot(x - O[0], z - O[1]) });
    }
  B.sort((a, b) => a.d - b.d);
  for (const k of ['cerisiers', 'erables']) {
    S[k] = B.find(c => c.d > 45 && loin(c, 55)) || null;
    if (S[k]) pris.push(S[k]);
  }
  const mil = Q => Math.hypot(Q.ax + (Q.ux * Q.Lb) / 2 - O[0], Q.az + (Q.uz * Q.Lb) / 2 - O[1]);
  S.pont =
    ((typeof PGS !== 'undefined' && PGS.L) || [])
      .slice()
      .sort((a, b) => mil(a) + (palNeige(a.ax, a.az) ? 1e4 : 0) - mil(b) - (palNeige(b.ax, b.az) ? 1e4 : 0))[0] || null; // hors de la neige d'abord
  S.rive = rnmRive(O);
  return S;
}
// ---- une pièce du kit posée dans le monde ; les vitres prennent la matière qui s'allume la nuit (o.allume) ou celle qui reste éteinte ;
// o.sansFer : sans les ferrures de la porte (5 500 triangles à elles seules) ; o.mat : une autre matière (le rouge du pont)
async function rnmKit(pieces, n, x, y, z, ry, s, o) {
  const { G } = await pksKitPiece(n);
  s = s || [1, 1, 1];
  for (const m of G.children) {
    let M = m.material;
    if (M.name === 'MI_MetalOrnaments' && o && o.sansFer) continue;
    if (M.name === 'MI_WindowGlass') M = o && o.allume ? RNM.mat.on : RNM.mat.off;
    else if (o && o.mat) M = o.mat;
    pieces.push([m.geometry, M, x, y, z, ry || 0, s[0], s[1], s[2]]);
  }
}
// une maison du type T en (X, Z), tournée de A (sa façade regarde (sin A, cos A)), le seuil au plus haut du sol sous elle (ou à Yf) ;
// g : sa graine (quels murs ont une fenêtre, quelles vitres s'allument) ; rend la hauteur de son seuil.
// F : la même maison « de loin », en quelques carrés dans les images du kit (murs, toit, vitres, porte : rnmCode par matière)
async function rnmMaison(pieces, T, X, Z, A, g, obs, omb, F, Yf) {
  const ca = Math.cos(A),
    sa = Math.sin(A),
    PI = Math.PI,
    H = 3,
    nx = T.nx,
    nz = T.nz,
    W = (lx, lz) => [X + ca * lx + sa * lz, Z - sa * lx + ca * lz];
  let y0 = -1e9,
    y1 = 1e9;
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
    [0, 0]
  ]) {
    const p = W(i * nx, j * nz),
      h = hAt(p[0], p[1]);
    y0 = Math.max(y0, h);
    y1 = Math.min(y1, h);
  }
  const Y = Yf === undefined ? y0 + 0.04 : Yf,
    P = (n, lx, y, lz, ry, s, o) => {
      const p = W(lx, lz);
      return rnmKit(pieces, n, p[0], Y + y, p[1], (ry || 0) + A, s, o);
    },
    V = (lx, y, lz, u, v) => {
      const p = W(lx, lz);
      return [p[0], Y + y, p[1], u, v];
    },
    // (de loin) un pan vertical de p0 à p1 (dans le plan de la maison ; il regarde à droite de p0 → p1), de yb à yt, sorti de e
    pan = (C, p0, p1, yb, yt, vb, vt, e) => {
      const ux = p1[0] - p0[0],
        uz = p1[1] - p0[1],
        l = Math.hypot(ux, uz),
        ox = (-uz / l) * (e || 0),
        oz = (ux / l) * (e || 0);
      C.quad(
        V(p0[0] + ox, yb, p0[1] + oz, 0, vb),
        V(p1[0] + ox, yb, p1[1] + oz, l * 0.5, vb),
        V(p0[0] + ox, yt, p0[1] + oz, 0, vt),
        V(p1[0] + ox, yt, p1[1] + oz, l * 0.5, vt)
      );
    },
    // un mur : le niveau f, le côté (0 façade, 1 droite, 2 dos, 3 gauche), son rang i sur ce côté
    mur = async (f, lx, lz, ry, cote, i) => {
      if (f < 0) return P('Wall_UnevenBrick_Straight', lx, -H, lz, ry); // le soubassement, sur un sol en pente
      const h = k => pksHash(g * 31 + i + cote * 7, f * 5 + cote, k),
        fam = f === 0 || T.pierre ? 'Wall_UnevenBrick_' : 'Wall_Plaster_',
        porte = f === 0 && cote === (T.cote ? 1 : 0) && i === (cote % 2 ? nz : nx) >> 1,
        fen = !porte && h(71) < (f ? 0.55 : 0.42) ? (h(72) < 0.5 ? 'Wide' : 'Thin') : null,
        nom = porte
          ? 'Door_Round'
          : fen
            ? 'Window_' + fen + '_Round'
            : fam === 'Wall_Plaster_' && h(71) > 0.74
              ? 'WoodGrid'
              : 'Straight',
        c = Math.cos(ry),
        s = Math.sin(ry),
        allume = h(73) < 0.7,
        le = (a, b) => [
          [lx + c * a, lz - s * a],
          [lx + c * b, lz - s * b]
        ];
      await P(fam + nom, lx, f * H, lz, ry);
      if (fen) {
        await P('Window_' + fen + '_Round1', lx, f * H, lz, ry, null, { allume });
        const hw = fen === 'Wide' ? 0.54 : 0.28,
          q = le(-hw, hw);
        pan(allume ? F.on : F.off, q[0], q[1], f * H + 1.08, f * H + 2.55, 0, 1, 0.03);
      }
      if (porte) {
        await P('Door_2_Round', lx - c * 0.55 - s * 0.05, 0, lz + s * 0.55 - c * 0.05, ry, null, { sansFer: 1 });
        const q = le(-0.59, 0.52);
        pan(F.bois, q[0], q[1], 0.03, 2.33, 0.58, 0.36, 0.03);
      }
    },
    coins = [
      [-nx, nz],
      [nx, nz],
      [nx, -nz],
      [-nx, -nz]
    ],
    f0 = Yf === undefined && y0 - y1 > 0.25 ? -1 : 0;
  for (let f = f0; f < T.et; f++) {
    for (let i = 0; i < nx; i++) {
      await mur(f, -nx + 1 + 2 * i, nz, 0, 0, i);
      await mur(f, -nx + 1 + 2 * i, -nz, PI, 2, i);
    }
    for (let j = 0; j < nz; j++) {
      await mur(f, nx, -nz + 1 + 2 * j, PI / 2, 1, j);
      await mur(f, -nx, -nz + 1 + 2 * j, -PI / 2, 3, j);
    }
    for (const [cx, cz, r] of [
      [nx, nz, 0],
      [-nx, nz, -PI / 2],
      [-nx, -nz, PI],
      [nx, -nz, PI / 2]
    ])
      await P('Corner_Exterior_Wood', cx, f * H, cz, r);
    // de loin : les quatre murs du niveau (pierre : 0,45 d'image par mètre de haut ; enduit : un tiers)
    const pierre = f <= 0 || T.pierre;
    for (let k = 0; k < 4; k++)
      pan(
        pierre ? F.brique : F.platre,
        coins[k],
        coins[(k + 1) % 4],
        f * H,
        f * H + H,
        pierre ? 1.423 : 0.955,
        pierre ? 0.079 : 0.034
      );
  }
  const top = T.et * H,
    k = T.kt || (nx / 4) * 1.04;
  if (T.toit) {
    await P('Roof_Tower_RoundTiles', 0, top, 0, 0, [nx / 2, 0.9, nz / 2]);
    for (let q = 0; q < 4; q++) {
      const a = coins[q],
        b = coins[(q + 1) % 4],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.41,
        s = V(0, top + 4.25, 0, l * 0.1, 1.15);
      F.tuile.quad(
        V(a[0] * 1.41, top - 0.3, a[1] * 1.41, 0, 0),
        V(b[0] * 1.41, top - 0.3, b[1] * 1.41, l * 0.2, 0),
        s,
        s
      );
    }
  } else {
    await P('Roof_RoundTiles_8x14', 0, top, 0, 0, [(nx / 4) * 1.04, k, (nz / 7) * 1.05]);
    await P('Roof_Front_Brick8', 0, top, nz, 0, [nx / 4, k * 0.97, 0.6]);
    await P('Roof_Front_Brick8', 0, top, -nz, PI, [nx / 4, k * 0.97, 0.6]);
    await P('Prop_Chimney', nx * 0.5, top + 3 * k - 1.1, -nz * 0.45, 0, [0.6, 0.6, 0.6]);
    if (nz > 5) await P('Prop_Chimney', -nx * 0.5, top + 3 * k - 1.1, nz * 0.5, 0, [0.6, 0.6, 0.6]);
    // de loin : les deux pans de tuiles et les deux pignons
    const xe = nx * 1.3,
      ye = top - 0.55 * k,
      yr = top + 5.9 * k,
      ze = nz * 1.17,
      ur = (2 * ze * 0.19) / k,
      vr = (Math.hypot(xe, yr - ye) * 0.245) / k,
      yp = top + 5.2 * k;
    F.tuile.quad(V(xe, ye, ze, 0, 0), V(xe, ye, -ze, ur, 0), V(0, yr, ze, 0, vr), V(0, yr, -ze, ur, vr));
    F.tuile.quad(V(-xe, ye, -ze, 0, 0), V(-xe, ye, ze, ur, 0), V(0, yr, -ze, 0, vr), V(0, yr, ze, ur, vr));
    const pg = [V(0, yp, nz, nx * 0.4, 1.05 - 0.39 * 5.2 * k), V(0, yp, -nz, nx * 0.4, 1.05 - 0.39 * 5.2 * k)];
    F.platre.quad(V(-nx, top, nz, 0, 1.05), V(nx, top, nz, nx * 0.8, 1.05), pg[0], pg[0]);
    F.platre.quad(V(nx, top, -nz, 0, 1.05), V(-nx, top, -nz, nx * 0.8, 1.05), pg[1], pg[1]);
  }
  // l'intérieur sombre
  const bg = new THREE.BoxGeometry(2 * nx - 0.5, top - 0.1, 2 * nz - 0.5);
  bg.translate(0, top / 2, 0);
  pieces.push([bg, RNM.mat.noir, X, Y, Z, A, 1, 1, 1]);
  // son ombre : une boîte un peu en retrait des murs et le volume du toit
  const bas = Yf === undefined ? H : 0;
  omb.poutre(
    [X - sa * (nz - 0.15), Y + (top - bas) / 2, Z - ca * (nz - 0.15)],
    [X + sa * (nz - 0.15), Y + (top - bas) / 2, Z + ca * (nz - 0.15)],
    2 * nx - 0.3,
    top + bas,
    0,
    1
  );
  omb.prisme(
    X,
    Y + top - 0.25,
    Z,
    sa,
    ca,
    nz * (T.toit ? 1.3 : 1.1),
    nx * 1.3,
    T.toit ? 4.1 : 5.6 * k,
    T.toit ? 0.1 : nz * 1.1
  );
  for (let j = 0; j < nz; j++) {
    const p = W(0, -nz + 1 + 2 * j);
    obs.push([p[0], p[1], nx + 0.25]);
  }
  return Y;
}
// ---- les arbres des packs recolorés : la matière des feuilles (ou l'image commune « de loin ») avec la couleur de chaque arbre
function rnmTeinte(src, loin) {
  const cle = src.uuid + loin;
  if (RNM.teintes[cle]) return RNM.teintes[cle];
  const c = src.clone();
  c.name = 'rn_teinte_' + src.name;
  c.onBeforeCompile = sh => {
    (RN.feuilles.get(src) || src.onBeforeCompile).call(c, sh); // le programme de la matière d'origine (avant l'ajout du nouveau rendu : rnFeuille le refera)
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <color_fragment>',
      '#ifdef USE_COLOR\n' + RNM_TEINTE[loin] + '\n#endif'
    );
  };
  c.customProgramCacheKey = () => 'rnm' + loin + src.name;
  return (RNM.teintes[cle] = c);
}
function rnmArbres(S, G, obs) {
  const lib = PKS.lib,
    tu = (PKS.tuiles || []).find(U => U.loin),
    L = [],
    bosquet = (c, especes, couleurs, n, ech, graine) => {
      if (!c) return;
      for (let i = 0, e = 0; L.length < 400 && i < n && e < n * 12; e++) {
        const r = 2 + 14 * Math.sqrt(pksHash(e, graine, 81)),
          a = pksHash(e, graine, 82) * 6.2832,
          x = c.x + Math.sin(a) * r,
          z = c.z + Math.cos(a) * r;
        if (payNearRoad(x, z, 1.2) || rnPresEau(x, z) || L.some(t => Math.hypot(t.x - x, t.z - z) < 4.6)) continue;
        if (typeof ipLibre === 'function' && !ipLibre(x, z, 3)) continue; // (V25.3) ni sur le site de la cascade (lobby/ile-pres.js)
        const k = especes[Math.floor(pksHash(e, graine, 83) * especes.length)],
          col = couleurs[Math.floor(pksHash(e, graine, 84) * couleurs.length)],
          lum = 0.85 + 0.3 * pksHash(e, graine, 85);
        if (!lib[k] || !lib[k].moyen || !lib[k].lointain) continue;
        L.push({
          k,
          x,
          z,
          y: hAt(x, z) - 0.05,
          ry: pksHash(e, graine, 86) * 6.2832,
          s: lib[k].s * ech * (0.85 + 0.3 * pksHash(e, graine, 87)),
          col: new THREE.Color(col[0] * lum, col[1] * lum, col[2] * lum),
          site: c
        });
        obs.push([x, z, 0.45]);
        i++;
      }
    };
  if (!lib || !tu) return null;
  bosquet(S.cerisiers, ['NormalTree_1', 'NormalTree_2'], RNM_ROSE, 13, 0.5, 91);
  bosquet(S.erables, ['NormalTree_3', 'NormalTree_4'], RNM_AUTOMNE, 15, 0.72, 92);
  return rnmNiveaux(L, G);
}
// les niveaux de dessin d'une liste de modèles des packs { k, x, y, z, ry, s, col, site } (sx : plus mince ; tout : la pierre aussi prend la
// couleur) : par espèce, le modèle entier, le moyen et « de loin » quand ils existent ; les biomes s'en servent aussi (lobby/rendu-biomes2.js)
function rnmNiveaux(L, G, site) {
  const lib = PKS.lib,
    tu = (PKS.tuiles || []).find(U => U.loin),
    niv = {},
    blanc = new THREE.Color(1, 1, 1);
  for (const t of L) {
    if (niv[t.k]) continue;
    const cap = L.filter(q => q.k === t.k).length,
      im = (geo, M, col) => {
        const m = new THREE.InstancedMesh(geo, M, cap);
        if (col) m.setColorAt(0, blanc); // la couleur par arbre doit exister avant le premier dessin (et avant count = 0 : elle prend sa taille)
        m.count = 0;
        m.frustumCulled = false;
        m.userData.col = col;
        G.add(m);
        return m;
      },
      faire = g =>
        g.children.map(m => {
          const feu = !!t.col && (t.tout || /Leaves|Flowers/.test(m.material.name));
          return im(m.geometry, feu ? rnmTeinte(m.material, 0) : m.material, feu);
        }),
      lo = tu && lib[t.k].lointain;
    niv[t.k] = [
      faire(lib[t.k].G),
      lib[t.k].moyen ? faire(lib[t.k].moyen.G) : [],
      lo ? [im(pksGeo(lo.P, lo.N, lo.U, lo.I), t.col ? rnmTeinte(tu.loin.material, 1) : tu.loin.material, !!t.col)] : []
    ];
    niv[t.k].site = t.site || site;
  }
  return { L, niv, c: null, D: new THREE.Object3D() };
}
// chaque arbre dans son niveau d'après sa distance : le modèle entier à moins de 6 m (un arbre ou deux : ils pèsent 10 000 triangles chacun), le moyen jusqu'à 70 m, « de loin » au-delà
function rnmArbresTick(cam, R = RNM.arbres) {
  if (!R) return;
  const cx = cam.position.x,
    cz = cam.position.z;
  // un bosquet entièrement derrière soi n'est pas dessiné
  cam.getWorldDirection(RN.v6);
  for (const k in R.niv) {
    const c = R.niv[k].site,
      vu = (c.x - cx) * RN.v6.x + (c.z - cz) * RN.v6.z > -24;
    for (const lot of R.niv[k]) for (const m of lot) m.visible = vu && m.count > 0;
  }
  if (R.c && Math.hypot(cx - R.c[0], cz - R.c[1]) < 4) return;
  R.c = [cx, cz];
  const n = {};
  for (const k in R.niv) n[k] = [0, 0, 0];
  for (const t of R.L) {
    const d = Math.hypot(t.x - cx, t.z - cz),
      N = R.niv[t.k];
    let v = d < (t.pres || 6) ? 0 : d < 70 ? 1 : 2;
    while (v > 0 && !N[v].length) v--; // (un modèle sans version moyenne ou « de loin » reste entier)
    const i = n[t.k][v]++;
    R.D.position.set(t.x, t.y, t.z);
    R.D.rotation.set(0, t.ry, 0);
    R.D.scale.set(t.s * (t.sx || 1), t.s, t.s * (t.sx || 1));
    R.D.updateMatrix();
    for (const m of R.niv[t.k][v]) {
      m.setMatrixAt(i, R.D.matrix);
      if (m.userData.col) m.setColorAt(i, t.col);
    }
  }
  for (const k in R.niv)
    R.niv[k].forEach((lot, v) => {
      for (const m of lot) {
        m.count = n[k][v];
        m.visible = m.count > 0;
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    });
}
// ---- tout construire (les pièces du kit se chargent une fois) ; G : le nouveau groupe, mis à la place de l'ancien quand il est prêt
// les matières des maisons du kit (une fois) : celles des pièces, les vitres allumées ou éteintes, le bois rouge, l'ombre invisible
async function rnmMats() {
  if (!RNM.mat) {
    const mat = async (piece, nom) => (await pksKitPiece(piece)).G.children.find(m => m.material.name === nom).material,
      bois = await mat('Floor_WoodDark', 'MI_WoodTrim'),
      M = {
        bois,
        brique: await mat('Wall_UnevenBrick_Straight', 'MI_UnevenBrick'),
        platre: await mat('Wall_Plaster_Straight', 'MI_Plaster'),
        tuile: await mat('Roof_RoundTiles_8x14', 'MI_RoundTiles'),
        on: new THREE.MeshLambertMaterial({ color: 0x27323c, emissive: 0xffb055, emissiveIntensity: 0 }),
        off: new THREE.MeshLambertMaterial({ color: 0x27323c }),
        noir: new THREE.MeshBasicMaterial({ color: 0x1d140d }),
        rouge: bois.clone(),
        ombre: new THREE.MeshLambertMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })
      };
    for (const k of ['on', 'off', 'noir', 'rouge', 'ombre']) M[k].name = 'rn_' + k;
    M.rouge.color.setRGB(1.25, 0.36, 0.3);
    RNM.mat = M;
  }
  return RNM.mat;
}
// la maison sur pilotis (C : { x, z, a, ys la hauteur de l'eau }) : une plate-forme de 8 × 8 m à 0,9 m au-dessus de l'eau, sur neuf pieux, un
// garde-corps, la petite maison, et un ponton vers la berge (du côté +z de C) ; la rizière des biomes s'en sert aussi (lobby/rendu-biomes2.js)
async function rnmPilotis(pieces, F, C, obs, omb, marche) {
  const c = Math.cos(C.a),
    s = Math.sin(C.a),
    Yp = C.ys + 0.9,
    W = (lx, lz) => [C.x + c * lx + s * lz, C.z - s * lx + c * lz];
  const P = (n, lx, y, lz, ry, e) => {
      const p = W(lx, lz);
      return rnmKit(pieces, n, p[0], y, p[1], C.a + (ry || 0), e);
    },
    pieu = (lx, lz) => {
      const p = W(lx, lz),
        f = Math.min(hAt(p[0], p[1]), Yp - 0.6) - 0.5;
      F.bois.poutre([p[0], f, p[1]], [p[0], Yp, p[1]], 0.36, 0.36, 0.36, 0.58);
      return P('Corner_Exterior_Wood', lx, f, lz, 0, [1.7, (Yp - f) / 3, 1.7]);
    };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) await P('Floor_WoodDark', -3 + 2 * i, Yp, -3 + 2 * j);
  for (const lx of [-3.7, 0, 3.7]) for (const lz of [-3.7, 0, 3.7]) await pieu(lx, lz);
  for (let i = 0; i < 4; i++) {
    const t = -3 + 2 * i;
    await P('Balcony_Cross_Straight', t, Yp + 0.1, -3, Math.PI);
    await P('Balcony_Cross_Straight', 3, Yp + 0.1, t, Math.PI / 2);
    await P('Balcony_Cross_Straight', -3, Yp + 0.1, t, -Math.PI / 2);
    if (t !== 1) await P('Balcony_Cross_Straight', t, Yp + 0.1, 3, 0);
  }
  const m = W(-1.7, -1.7);
  await rnmMaison(pieces, RNM_PILOTIS, m[0], m[1], C.a, 61, obs, omb, F, Yp + 0.02);
  // le ponton : des dalles jusqu'à la berge
  let n = 0;
  for (; n < 7; n++) {
    const p = W(1, 5 + 2 * n);
    await P('Floor_WoodDark', 1, Yp, 5 + 2 * n);
    await pieu(0.1, 5 + 2 * n);
    await pieu(1.9, 5 + 2 * n);
    if (hAt(p[0], p[1]) > Yp - 0.3) break;
  }
  // de loin : la plate-forme et le ponton en deux planches
  const a = W(0, -4),
    b = W(0, 4),
    d = W(1, 4),
    e = W(1, 6 + 2 * n);
  F.bois.poutre([a[0], Yp - 0.06, a[1]], [b[0], Yp - 0.06, b[1]], 8, 0.14, 0.36, 0.58);
  F.bois.poutre([d[0], Yp - 0.06, d[1]], [e[0], Yp - 0.06, e[1]], 2, 0.14, 0.36, 0.58);
  marche.push({ q: [C.x, C.z, c, s], x0: -4, x1: 4, z0: -4, z1: 4, ya: Yp + 0.03, yb: Yp + 0.03 });
  marche.push({ q: [C.x, C.z, c, s], x0: 0, x1: 2, z0: 4, z1: 6 + 2 * n, ya: Yp + 0.03, yb: Yp + 0.03 });
}
// le pont rouge en arc sur Q = { ax, az, ux, uz (son axe), Lb (sa longueur), W (sa demi-largeur), hDe(0..1) la hauteur du tablier } : le
// tablier, les poteaux à chapeau, les lisses et deux arcs, en code dans l'image du bois du kit ; rend { rouge, clair, sombre }
function rnmPontRouge(Q) {
  const rouge = rnmCode(),
    clair = rnmCode(),
    sombre = rnmCode(),
    pos = (l, sd, dy) => [
      Q.ax + Q.ux * l - Q.uz * sd,
      Q.hDe(Math.max(0, Math.min(1, l / Q.Lb))) + dy,
      Q.az + Q.uz * l + Q.ux * sd
    ],
    nt = Math.ceil(Q.Lb + 2),
    npo = Math.max(2, Math.round(Q.Lb / 2.2) + 1);
  for (let i = 0; i < nt; i++)
    clair.poutre(
      pos(-1 + (i * (Q.Lb + 2)) / nt, 0, 0.03),
      pos(-1 + ((i + 1) * (Q.Lb + 2)) / nt, 0, 0.03),
      2 * Q.W + 0.16,
      0.16,
      0.03,
      0.29
    );
  for (const sd of [-1, 1]) {
    const o = sd * (Q.W - 0.1);
    for (let i = 0; i < npo; i++) {
      const l = (i / (npo - 1)) * Q.Lb;
      rouge.poutre(pos(l, o, -0.35), pos(l, o, 1.38), 0.24, 0.24, 0.03, 0.29);
      sombre.poutre(pos(l, o, 1.38), pos(l, o, 1.46), 0.34, 0.34, 0.34, 0.6);
      sombre.poutre(pos(l, o, 1.46), pos(l, o, 1.58), 0.16, 0.16, 0.34, 0.6);
      if (i < npo - 1) {
        const l1 = ((i + 1) / (npo - 1)) * Q.Lb;
        rouge.poutre(pos(l, o, 1.04), pos(l1, o, 1.04), 0.16, 0.2, 0.03, 0.29);
        rouge.poutre(pos(l, o, 0.55), pos(l1, o, 0.55), 0.1, 0.1, 0.03, 0.29);
      }
    }
    for (let i = 0; i < 8; i++) {
      const a0 = i / 8,
        a1 = (i + 1) / 8,
        y = a => -0.22 - 1.5 * (2 * a - 1) * (2 * a - 1);
      rouge.poutre(pos(a0 * Q.Lb, sd * Q.W, y(a0)), pos(a1 * Q.Lb, sd * Q.W, y(a1)), 0.2, 0.28, 0.03, 0.29);
    }
  }
  return { rouge, clair, sombre };
}
async function rnModFaire(sig) {
  RNM.enCours = true;
  try {
    const S = rnmSites(),
      G = new THREE.Group(),
      obs = [],
      marche = [],
      omb = rnmCode();
    let tri = 0;
    const detail = {};
    await rnmMats();
    // un lieu : ses pièces du kit fondues par matière (près) et, pour les maisons, sa version « de loin » (c : son centre, pour la bascule)
    const site = async (nom, c, recette) => {
      const F = c && {
          brique: rnmCode(),
          platre: rnmCode(),
          tuile: rnmCode(),
          bois: rnmCode(),
          on: rnmCode(),
          off: rnmCode()
        },
        R = await pksKitConstruire(0, (put, boites, pieces) => recette(pieces, F)),
        g = new THREE.Group(),
        pres = new THREE.Group(),
        poser = (geo, M, grp) => {
          geo.computeBoundingSphere();
          const m = new THREE.Mesh(geo, M);
          m.userData.rnSans = 1; // pas d'ombre portée par les pièces du kit : les volumes simples (omb) la font
          m.receiveShadow = !M.isMeshBasicMaterial;
          grp.add(m);
        };
      g.name = nom;
      for (const { geo, M } of R.meshes) poser(geo, M, pres);
      g.add(pres);
      detail[nom] = [R.tri, 0];
      if (F) {
        const loin = new THREE.Group();
        for (const k in F)
          if (F[k].n()) {
            poser(F[k].geo(), RNM.mat[k], loin);
            detail[nom][1] += F[k].n();
          }
        loin.visible = false;
        g.add(loin);
        g.userData.lod = { c, pres, loin };
      }
      tri += R.tri;
      G.add(g);
    };
    // les hameaux : trois maisons serrées autour d'une cour, la façade vers le chemin
    for (let k = 0; k < S.hameaux.length; k++) {
      const C = S.hameaux[k],
        c = Math.cos(C.a),
        s = Math.sin(C.a),
        W = (lx, lz) => [C.x + c * lx + s * lz, C.z - s * lx + c * lz];
      await site('hameau' + k, C, async (pieces, F) => {
        const plan = [
          [-6.3, 0.8, 0.38],
          [0.4, -4.8, 0],
          [6.5, 1.2, -0.42]
        ];
        for (let i = 0; i < 3; i++) {
          const p = W(plan[i][0], plan[i][1]);
          await rnmMaison(pieces, RNM_TYPES[(i + k) % 3], p[0], p[1], C.a + plan[i][2], k * 7 + i + 1, obs, omb, F);
        }
        // dans la cour : des caisses, et une charrette dans le premier hameau
        for (const [lx, lz, ry, e] of [
          [-2.6, 3.4, 0.3, 0.85],
          [-1.5, 3.9, 1.1, 0.7],
          [3.2, 4.4, 0.6, 0.8]
        ]) {
          const p = W(lx, lz);
          await rnmKit(pieces, 'Prop_Crate', p[0], hAt(p[0], p[1]) - 0.03, p[1], C.a + ry, [e, e, e]);
          obs.push([p[0], p[1], 0.6]);
        }
        if (!k) {
          const p = W(1.2, 6.6);
          await rnmKit(pieces, 'Prop_Wagon', p[0], hAt(p[0], p[1]) - 0.02, p[1], C.a + 1.9, [0.85, 0.85, 0.85]);
          obs.push([p[0], p[1], 1.3]);
        }
      });
    }
    if (S.mas)
      await site('mas', S.mas, async (pieces, F) => {
        await rnmMaison(pieces, RNM_MAS, S.mas.x, S.mas.z, S.mas.a, 53, obs, omb, F);
      });
    // la maison sur pilotis : une plate-forme de 8 × 8 m à 0,9 m au-dessus de l'eau, sur neuf pieux, un garde-corps, et un ponton vers la berge
    if (S.rive) await site('pilotis', S.rive, (pieces, F) => rnmPilotis(pieces, F, S.rive, obs, omb, marche));
    // le pont rouge : le tablier, les poteaux à chapeau, les lisses et deux arcs, autour du pont de bois du jeu (ses pièces sont dedans)
    if (S.pont) {
      const { rouge, clair, sombre } = rnmPontRouge(S.pont);
      await site('pont', null, async pieces => {
        pieces.push([rouge.geo(), RNM.mat.rouge, 0, 0, 0, 0, 1, 1, 1]);
        pieces.push([clair.geo(), RNM.mat.bois, 0, 0, 0, 0, 1, 1, 1]);
        pieces.push([sombre.geo(), RNM.mat.bois, 0, 0, 0, 0, 1, 1, 1]);
      });
    }
    // les ombres des maisons, en un seul maillage invisible
    if (omb.n()) {
      const g = omb.geo();
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, RNM.mat.ombre);
      m.name = 'ombres';
      G.add(m);
      tri += omb.n();
    }
    const A = rnmArbres(S, G, obs);
    // l'ancien groupe laisse la place au nouveau
    const on = RNM.grp && RNM.grp.parent;
    rnModOter();
    if (RNM.grp)
      RNM.grp.traverse(o => {
        if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose();
      });
    G.name = 'vrais-modeles';
    Object.assign(RNM, { grp: G, sites: S, obs, marche, tri, arbres: A, detail, pret: true });
    if (A)
      RNM.sig = sig; // (sans la forêt des packs : pas encore d'arbres, on refera)
    else RNM.att = 3;
    if (on) lob.add(G);
  } catch (e) {
    RNM.panne = String((e && e.message) || e);
    console.warn('vrais modèles : ' + RNM.panne);
  }
  RNM.enCours = false;
}
function rnModOter() {
  if (RNM.grp && RNM.grp.parent) lob.remove(RNM.grp);
  for (const W of RNM.marche) {
    const i = LWALK.indexOf(W);
    if (i >= 0) LWALK.splice(i, 1);
  }
}
// à chaque image du nouveau rendu ; une photo (tests/rendushot.js) ne montre les modèles que si elle les demande (mod : 1)
function rnModTick(cam, dt) {
  const on = rnOpt('mod') && (!RN.photo || !!RN.photo.mod);
  if (!on || RNM.panne) {
    rnModOter();
    return;
  }
  // (re)faits quand le terrain ou le village change (la signature de l'herbe haute), pas plus d'une fois toutes les 1,5 s
  RNM.att -= dt;
  if (RNM.sig !== RNH.sig && !RNM.enCours && RNM.att <= 0) {
    RNM.att = 1.5;
    rnModFaire(RNH.sig);
  }
  if (!RNM.pret) return;
  if (!RNM.grp.parent) lob.add(RNM.grp);
  if (RNM.marche.length && LWALK.indexOf(RNM.marche[0]) < 0) for (const W of RNM.marche) LWALK.push(W);
  RNM.mat.on.emissiveIntensity = 2.6 * Math.min(1, (RN.A.nuit || 0) * 1.5);
  // chaque hameau en pièces du kit à moins de 60 m, « de loin » au-delà (une marge de 4 m : pas de va-et-vient sur la limite)
  for (const g of RNM.grp.children) {
    const L = g.userData.lod;
    if (!L) continue;
    const d = Math.hypot(cam.position.x - L.c.x, cam.position.z - L.c.z),
      p = d < (L.pres.visible ? 64 : 56);
    L.pres.visible = p;
    L.loin.visible = !p;
  }
  rnmArbresTick(cam);
}
