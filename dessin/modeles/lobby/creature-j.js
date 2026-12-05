// =====================================================================================================================
// J (creature.j) : la fiche F44RCS, envoyée par Frédéric le 05/12 depuis Planche (« Faire en 3D… », étape 11 de l'Atelier).
// Son dessin (divers/fiche-F44RCS-j.png) : une tête de lapin, au trait. Une grosse tête ronde, deux longues oreilles (celle de
// droite monte puis retombe, celle de gauche part de côté et pend), un masque clair au milieu du visage avec deux yeux ovales
// debout et un trait entre eux, deux grosses joues, trois moustaches de chaque côté, et deux grandes dents qui dépassent dessous.
// En 3D : la tête seule, qui flotte (l'île céleste) et se balance doucement ; les oreilles bougent un peu. Le visage est rendu
// symétrique (le dessin est un peu de trois quarts) ; les deux oreilles gardent leurs poses différentes, comme sur le dessin.
// Le dessin n'a pas de couleurs : fourrure caramel clair, masque, joues et dents blancs, oreilles roses dedans (des choix de Claude).
// Les mesures viennent du dessin : 1 pixel = 1,5 mm, le centre de la tête (778, 595) est à 1,3 m du sol. Rendu cel shading.
// =====================================================================================================================
{
  const Y0 = 1.3,
    KP = 0.0015;
  // un point du dessin (en pixels) dans le repère du modèle (x vers la droite du dessin, y vers le haut)
  const px = (x, y) => [(x - 778) * KP, Y0 - (y - 595) * KP];
  const C = {
    poil: 0xd6a473,
    poilH: 0xe6bb8c,
    blanc: 0xf8f5ee,
    rose: 0xf1a7bc,
    dent: 0xfffbf0,
    dent2: 0xf1e6cf,
    noir: 0x1c2127,
    trait: 0x3a3346
  };
  // la tête : un œuf un peu plus haut que large
  const RX = 0.545,
    RY = 0.67,
    RZ = 0.5;
  const teteZ = (x, y) => RZ * Math.sqrt(Math.max(0, 1 - (x / RX) * (x / RX) - ((y - Y0) / RY) * ((y - Y0) / RY)));
  const sous = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    scal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // une surface en grille (u de 0 à 1, t qui fait le tour), lissée (normales moyennes), tournée vers « dehors »
  const grille = (NU, NV, f, dehors) => {
    const P = [],
      N = [];
    for (let i = 0; i <= NU; i++) {
      const L = [],
        M = [];
      for (let j = 0; j < NV; j++) {
        L.push(f(i / NU, (j / NV) * Math.PI * 2));
        M.push([0, 0, 0]);
      }
      P.push(L);
      N.push(M);
    }
    const T = [];
    const tri = (a, b, c) => {
      const A = P[a[0]][a[1]];
      let n = vect(sous(P[b[0]][b[1]], A), sous(P[c[0]][c[1]], A));
      if (Math.hypot(n[0], n[1], n[2]) < 1e-12) return;
      if (scal(n, dehors) < 0) {
        [b, c] = [c, b];
        n = n.map(x => -x);
      }
      T.push([a, b, c]);
      for (const k of [a, b, c]) for (let q = 0; q < 3; q++) N[k[0]][k[1]][q] += n[q];
    };
    for (let i = 0; i < NU; i++)
      for (let j = 0; j < NV; j++) {
        const j1 = (j + 1) % NV;
        tri([i, j], [i + 1, j], [i + 1, j1]);
        tri([i, j], [i + 1, j1], [i, j1]);
      }
    const v = [],
      n = [];
    for (const t of T)
      for (const k of t) {
        const p = P[k[0]][k[1]],
          m = N[k[0]][k[1]],
          l = Math.hypot(m[0], m[1], m[2]) || 1;
        v.push(p[0], p[1], p[2]);
        n.push(m[0] / l, m[1] / l, m[2] / l);
      }
    return { v, n };
  };
  // le masque clair du visage : une galette posée sur la tête, en pointe vers le haut (comme sur le dessin)
  const MC = [0, Y0 - 0.16],
    MA = 0.37,
    MH = 0.32,
    MB = 0.3,
    MEP = 0.06;
  const bord = t => {
    const c = Math.cos(t);
    return [MA * Math.sin(t) * (1 - 0.5 * Math.pow(Math.max(0, c), 3)), (c >= 0 ? MH : MB) * c];
  };
  const bosse = u => Math.sqrt(Math.max(0, 1 - Math.pow(u, 4)));
  const masqueZ = (x, y, u) => teteZ(x, y) + 0.004 + MEP * bosse(u);
  const masque = grille(
    16,
    56,
    (s, t) => {
      const u = 1 - Math.pow(1 - s, 1.6),
        o = bord(t),
        x = MC[0] + u * o[0],
        y = MC[1] + u * o[1];
      return [x, y, masqueZ(x, y, u)];
    },
    [0, 0, 1]
  );
  // un point sur le masque (sous son centre : sans la pointe), et sa pente en x (pour tourner les yeux)
  const surMasque = (x, y) => {
    const dx = (x - MC[0]) / MA,
      dy = (y - MC[1]) / (y < MC[1] ? MB : MH);
    return [x, y, masqueZ(x, y, Math.min(1, Math.hypot(dx, dy)))];
  };
  // une oreille : un tube aplati qui suit le trait du dessin (s'élargit après la racine, bout arrondi), et sa doublure rose
  const oreille = (b, pts, larg, o) => {
    const r0 = px(pts[0][0], pts[0][1]);
    const P = K.curve(
      pts.map(q => {
        const m = px(q[0], q[1]);
        return [m[0] - r0[0], m[1] - r0[1], 0];
      }),
      44
    );
    const L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const tot = L[L.length - 1],
      ft = (larg * 0.95) / tot;
    const R = L.map(l => {
      const f = l / tot,
        w = 0.6 + 0.4 * Math.min(1, f / 0.2),
        k = f > 1 - ft ? Math.sqrt(Math.max(0, 1 - Math.pow((f - (1 - ft)) / ft, 2))) : 1;
      return larg * (o.forme ? o.forme(f) : 1) * w * k;
    });
    R[R.length - 1] = 0;
    b.group({ p: [r0[0], r0[1], 0], r: o.r }, g => {
      g.add(K.tube(P, R, 10), { s: [1, 1, 0.28], c: C.poil, c2: C.poilH, flat: false });
      // la doublure rose, sur la face de devant (de f0 à f1 de la longueur, arrondie aux deux bouts)
      const i0 = L.findIndex(l => l / tot >= o.f0),
        i1 = L.findIndex(l => l / tot >= o.f1),
        D = P.slice(i0, i1 + 1),
        RD = D.map((_, k) => 0.56 * R[i0 + k] * Math.sqrt(Math.max(0, 1 - Math.pow((2 * k) / (D.length - 1) - 1, 6))));
      RD[0] = RD[RD.length - 1] = 0;
      g.add(K.tube(D, RD, 8), { p: [0, 0, 0.026], s: [1, 1, 0.2], c: C.rose, flat: false });
    });
    return r0;
  };
  // une moustache : un fil fin qui part de la joue, s'écarte et file un peu vers l'arrière
  const moustache = (b, s, a, m, z) => b.add(K.tube(K.curve([[a[0] * s, a[1], a[2]], [m[0] * s, m[1], m[2]], [z[0] * s, z[1], z[2]]], 10), 0.011, 4), { c: C.trait });
  // une dent : un U aux coins du bas arrondis (vu de face), épais de e
  const dent = (w, h, e, rr) => {
    const Q = [[-w / 2, 0]];
    for (let i = 0; i <= 5; i++) {
      const a = Math.PI + (i / 5) * (Math.PI / 2);
      Q.push([-w / 2 + rr + rr * Math.cos(a), -h + rr + rr * Math.sin(a)]);
    }
    for (let i = 0; i <= 5; i++) {
      const a = 1.5 * Math.PI + (i / 5) * (Math.PI / 2);
      Q.push([w / 2 - rr + rr * Math.cos(a), -h + rr + rr * Math.sin(a)]);
    }
    Q.push([w / 2, 0]);
    // K.prism : le polygone du plan XZ, monté selon +Y ; tourné d'un quart de tour autour de X, il devient la face de devant
    return K.prism(Q.map(q => [q[0], -q[1]]), e);
  };

  MODELS['creature.j'] = () => {
    const corps = K.make(71),
      oD = K.make(72),
      oG = K.make(73);
    // la tête
    corps.add(K.sph(1, 30, 20), { p: [0, Y0, 0], s: [RX, RY, RZ], c: C.poil, c2: C.poilH, flat: false });
    // le masque blanc du visage
    corps.add(masque, { c: C.blanc, flat: false, jit: 0 });
    // le trait entre les yeux, qui descend vers les joues
    const tr = [];
    for (let i = 0; i <= 10; i++) {
      const y = Y0 - 0.02 - (i / 10) * 0.38,
        q = surMasque(0, y);
      tr.push([0, y, q[2] + 0.003]);
    }
    corps.add(K.tube(tr, 0.009, 5), { c: C.trait });
    corps.sym(s => {
      // les yeux : deux ovales noirs debout, brillants, et leur reflet
      const e = surMasque(0.17 * s, Y0 - 0.2);
      corps.group({ p: [e[0], e[1], e[2] - 0.012], r: [0.12, 0.3 * s, 0] }, g => {
        g.add(K.sph(1, 14, 12), { s: [0.05, 0.122, 0.032], c: C.noir, ch: 'g', flat: false, jit: 0 });
        g.add(K.sph(0.017, 8, 6), { p: [0.012 * s, 0.062, 0.026], c: 0xffffff, ch: 'g', flat: false, jit: 0 });
      });
      // les joues : deux grosses boules blanches sous le masque, qui remontent vers l'extérieur
      corps.add(K.sph(1, 22, 14), { p: [0.25 * s, Y0 - 0.5, 0.3], r: [0, 0.18 * s, 0.35 * s], s: [0.27, 0.18, 0.19], c: C.blanc, flat: false, jit: 0 });
      // trois moustaches par joue : une qui monte, une droite, une qui tombe
      moustache(corps, s, [0.4, Y0 - 0.42, 0.36], [0.78, Y0 - 0.33, 0.33], [1.18, Y0 - 0.22, 0.2]);
      moustache(corps, s, [0.42, Y0 - 0.5, 0.36], [0.8, Y0 - 0.5, 0.32], [1.2, Y0 - 0.48, 0.18]);
      moustache(corps, s, [0.4, Y0 - 0.58, 0.34], [0.74, Y0 - 0.7, 0.3], [1.08, Y0 - 0.86, 0.16]);
      // les deux grandes dents, qui sortent entre les joues
      corps.add(dent(0.19, 0.31, 0.07, 0.06), { p: [0.099 * s, Y0 - 0.6, 0.31], r: [Math.PI / 2 - 0.2, 0, 0], c: C.dent2, c2: C.dent });
    });
    // l'oreille droite du dessin : elle monte, se plie en haut et retombe vers la droite
    const rD = oreille(
      oD,
      [
        [985, 455],
        [1060, 330],
        [1150, 200],
        [1245, 105],
        [1345, 60],
        [1465, 72],
        [1570, 128],
        [1632, 205],
        [1622, 280],
        [1596, 325]
      ],
      0.15,
      { r: [-0.2, 0.18, 0], f0: 0.1, f1: 0.58, forme: f => 0.9 + 0.18 * Math.sin(Math.PI * f) }
    );
    // l'oreille gauche du dessin : elle part de côté et pend
    const rG = oreille(
      oG,
      [
        [510, 385],
        [420, 300],
        [300, 280],
        [185, 315],
        [102, 385],
        [52, 478],
        [42, 572],
        [62, 640]
      ],
      0.125,
      { r: [-0.05, -0.2, 0.05], f0: 0.12, f1: 0.92, forme: f => 0.85 + 0.3 * f }
    );
    return {
      parts: [
        { name: 'body', b: corps, anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.4 }] },
        { name: 'oreilleD', b: oD, parent: 'body', pivot: [rD[0], rD[1], 0], anim: [{ k: 'rot', axis: 'z', amp: 0.06, sp: 1.4, ph: 0.6 }] },
        { name: 'oreilleG', b: oG, parent: 'body', pivot: [rG[0], rG[1], 0], anim: [{ k: 'rot', axis: 'z', amp: 0.08, sp: 1.4, ph: 1.4 }] }
      ],
      bake: { ground: 0, jit: 0 }
    };
  };
  MODELS['creature.j'].nom = 'J';
  MODELS['creature.j'].az = 12;
  MODELS['creature.j'].el = 8;
  MODELS['creature.j'].cel = true;
  // d'où il vient (LISEZMOI § 2, points 6 à 8) : la fiche F44RCS, dessinée dans l'appli (Planche)
  MODELS['creature.j'].fiche = 'F44RCS';
  MODELS['creature.j'].origine = { de: 'app', dessin: 'divers/fiche-F44RCS-j.png' };
  MODELS['creature.j'].categorie = 'Créatures';
}
