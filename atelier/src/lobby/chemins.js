// [lobby/chemins.js] Le réseau de chemins entre les bâtiments, les parcelles, et l'aménagement du sol qui en découle (terraPlan).
// ---- le réseau de chemins : chaque bâtiment à rôle a son parvis rond ; un arbre couvrant relie tous les parvis (le Hall d'abord), plus quelques bouclages entre voisins. Les portails sont reliés au Hall.
const ROADS = { nodes: [], edges: [], adj: [], paths: [] };
function roadPlan(smp) {
  const N = [],
    E = [];
  // le nœud d'entrée de la Citadelle : devant la porte, à Rout + 4 du centre dans l'axe avant (les chemins y arrivent)
  const ge = citMonde(0, CIT.P.Rout + 4);
  N.push({ x: ge[0], z: ge[1], R: 1.5, b: null, gate: 1 });
  for (const B of save.vil) {
    const C = CAT[B.t];
    if (!C || !C.up) continue;
    const T = typeof tgDe === 'function' && tgDe(B); // (V21.6) une terrasse : le chemin arrive à son muret
    N.push({ x: B.x, z: B.z, R: T ? T.R : rOf(B) + (B.t === 'hall' ? 7 : 3), b: B, hall: B.t === 'hall' });
  }
  if (typeof planGOn === 'function' && planGOn())
    N.push({ x: PLANG_PLACE[0], z: PLANG_PLACE[1], R: PLANG_PLACE[2], b: null, place: 1 }); // (V21.6) la Grand-Place du plan G
  if (smp && typeof planGOn === 'function' && planGOn()) return pgRoutes(N, smp); // (V21.7) les chemins dessinés du plan G (lobby/planG-chemins.js)
  ROADS.paths = [];
  const n = N.length,
    D = (i, j) => Math.hypot(N[i].x - N[j].x, N[i].z - N[j].z),
    W = (i, j) => {
      const a = N[i],
        b = N[j];
      return D(i, j) * (a.gate || b.gate ? (a.hall || b.hall ? 0.5 : 4) : a.hall || b.hall ? 0.8 : 1);
    },
    adj = N.map(() => []),
    link = (i, j) => {
      E.push([i, j]);
      adj[i].push(j);
      adj[j].push(i);
    };
  if (n > 1) {
    const inT = new Uint8Array(n);
    let s = N.findIndex(q => q.hall);
    if (s < 0) s = 0;
    inT[s] = 1;
    for (let c = 1; c < n; c++) {
      let bi = -1,
        bj = -1,
        bw = 1e9;
      for (let i = 0; i < n; i++)
        if (inT[i])
          for (let j = 0; j < n; j++)
            if (!inT[j]) {
              const w = W(i, j);
              if (w < bw) {
                bw = w;
                bi = i;
                bj = j;
              }
            }
      inT[bj] = 1;
      link(bi, bj);
    }
    const hop = (a, b) => {
        const d = new Float32Array(n).fill(1e9),
          Q = [a];
        d[a] = 0;
        while (Q.length) {
          const i = Q.shift();
          for (const j of adj[i])
            if (d[j] > d[i] + D(i, j)) {
              d[j] = d[i] + D(i, j);
              Q.push(j);
            }
        }
        return d[b];
      },
      P = [];
    for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) if (D(i, j) < 48) P.push([D(i, j), i, j]);
    P.sort((a, b) => a[0] - b[0]);
    let ex = 0;
    for (const p of P) {
      if (ex >= n) break;
      if (adj[p[1]].includes(p[2])) continue;
      if (hop(p[1], p[2]) > 1.7 * p[0]) {
        link(p[1], p[2]);
        ex++;
      }
    }
  }
  ROADS.nodes = N;
  ROADS.adj = adj;
  ROADS.edges = [];
  for (const e of E) {
    const a = N[e[0]],
      b = N[e[1]],
      d = D(e[0], e[1]);
    if (d < a.R + b.R + 1) continue;
    const ux = (b.x - a.x) / d,
      uz = (b.z - a.z) / d;
    ROADS.edges.push({
      i: e[0],
      j: e[1],
      ax: a.x + ux * a.R,
      az: a.z + uz * a.R,
      bx: b.x - ux * b.R,
      bz: b.z - uz * b.R
    });
  }
  // le sentier : de la Grand-Place jusqu'au pied du grand relief de l'évolution (il franchit l'eau ou la lave sur un remblai)
  const hi = N.findIndex(q => q.hall);
  if (hi >= 0 && MASS.h > 3) {
    const h = N[hi],
      d = Math.hypot(MASS.x - h.x, MASS.z - h.z);
    if (d > MASS.r + h.R + 25) {
      const ux = (MASS.x - h.x) / d,
        uz = (MASS.z - h.z) / d;
      ROADS.edges.push({
        i: hi,
        j: -1,
        trail: 1,
        ax: h.x + ux * h.R,
        az: h.z + uz * h.R,
        bx: MASS.x - ux * MASS.r,
        bz: MASS.z - uz * MASS.r
      });
    }
  }
}
// ---- aménagement : le sol se met de niveau sous chaque parvis et chaque parcelle libre, et les chemins sont nivelés d'un bout à l'autre (remblai sur l'eau, tranchée dans les pentes)
function terraPlan() {
  MHtop = 0;
  for (let i = 0; i < NV; i++) TW[i] = MH0[i] + TH[i];
  if (VILOK) {
    const smp = (x, z) => {
        const fx = Math.max(0, Math.min(VN - 1e-4, (x + VH) / VC)),
          fz = Math.max(0, Math.min(VN - 1e-4, (z + VH) / VC)),
          i = fx | 0,
          j = fz | 0,
          u = fx - i,
          v = fz - j;
        return (
          (TW[i + j * VW] * (1 - u) + TW[i + 1 + j * VW] * u) * (1 - v) +
          (TW[i + (j + 1) * VW] * (1 - u) + TW[i + 1 + (j + 1) * VW] * u) * v
        );
      },
      box = (x0, x1, z0, z1, fn) => {
        const i0 = Math.max(0, Math.floor((x0 + VH) / VC)),
          i1 = Math.min(VN, Math.ceil((x1 + VH) / VC)),
          j0 = Math.max(0, Math.floor((z0 + VH) / VC)),
          j1 = Math.min(VN, Math.ceil((z1 + VH) / VC));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(i + j * VW, -VH + i * VC, -VH + j * VC);
      },
      flat = (x, z, R1, R2, h) =>
        box(x - R2, x + R2, z - R2, z + R2, (q, px, pz) => {
          const d = Math.hypot(px - x, pz - z);
          if (d < R2) TW[q] = tlerp(TW[q], h, d < R1 ? 1 : sst(R2, R1, d));
        });
    tgChoisir(smp); // (V21.6) les terrasses des bâtiments posés sur une pente (plan G, lobby/planG.js), avant les chemins (ils arrivent au muret)
    roadPlan(smp);
    tgTrous();
    // (géants) plus de parcelles vides aplanies : on bâtit sur le plan (lobby/plan.js) ou où l'on veut, en vue du ciel ; une parcelle d'avant tomberait sous un géant
    const FL = [];
    for (const B of save.vil) {
      const R = rOf(B);
      if (R <= 1.5) continue;
      const up = CAT[B.t].up,
        Ra = R + (B.t === 'hall' ? 7 : up ? 3 : 0.5),
        h = Math.max(0.45, smp(B.x, B.z)),
        T = up && tgDe(B);
      FL.push([B.x, B.z, Ra, h, T]);
      if (T) tgSol(T, box);
      else flat(B.x, B.z, Ra + 1.5, Ra + (up ? 11 : 6), h);
    }
    // (18/12) les bâtiments bâtis des places de l'île d'essai (lobby/batis-monde.js : l6Sols) : le même sol à niveau
    if (typeof l6Sols === 'function')
      for (const [x, z, R] of l6Sols()) {
        // (19/12) surtout la moyenne du tour : ni cuvette dans un creux, ni butte à falaises sur un sommet ; le raccord, plus large pour les grands
        let m = 0;
        for (let i = 0; i < 8; i++) m += smp(x + Math.sin(i * 0.785) * R * 0.8, z + Math.cos(i * 0.785) * R * 0.8) / 8;
        const h = Math.max(0.45, 0.25 * smp(x, z) + 0.75 * m);
        FL.push([x, z, R, h, null]);
        flat(x, z, R + 1.5, R + 11 + 0.5 * R, h);
      }
    // (V21.6) la Grand-Place du plan G : de niveau
    if (planGOn())
      flat(
        PLANG_PLACE[0],
        PLANG_PLACE[1],
        PLANG_PLACE[2] + 1,
        PLANG_PLACE[2] + 8,
        Math.max(0.45, smp(PLANG_PLACE[0], PLANG_PLACE[1]))
      );
    const fl2 = (f, a, b) => (f[4] ? tgSol(f[4], box) : flat(f[0], f[1], f[2] + a, f[2] + b, f[3]));
    for (const f of FL) fl2(f, 1.5, 5);
    if (ROADS.paths.length) {
      pgProfils(smp); // (V21.7) les chemins dessinés du plan G : leur hauteur, puis leur sol
      pgNiveler(box);
    }
    for (const e of ROADS.edges) {
      if (e.p !== undefined) continue;
      const ha = smp(e.ax, e.az),
        hb = smp(e.bx, e.bz),
        vx = e.bx - e.ax,
        vz = e.bz - e.az,
        l2 = vx * vx + vz * vz || 1;
      box(
        Math.min(e.ax, e.bx) - 11,
        Math.max(e.ax, e.bx) + 11,
        Math.min(e.az, e.bz) - 11,
        Math.max(e.az, e.bz) + 11,
        (q, px, pz) => {
          const t = Math.max(0, Math.min(1, ((px - e.ax) * vx + (pz - e.az) * vz) / l2)),
            d = Math.hypot(px - e.ax - vx * t, pz - e.az - vz * t);
          if (d < 11) TW[q] = tlerp(TW[q], Math.max(0.45, ha + (hb - ha) * t), d < 4.2 ? 1 : sst(11, 4.2, d));
        }
      );
    }
    const TL = planGOn()
      ? FL.map(f =>
          f[4]
            ? [f[0], f[1], f[4].R + 0.5, f[4].h, TG_HERBE ? f[4].h : f[4].h - TGP]
            : [f[0], f[1], f[2] + 1.5, f[3], f[3]]
        ).concat([
          [
            PLANG_PLACE[0],
            PLANG_PLACE[1],
            PLANG_PLACE[2] + 1,
            smp(PLANG_PLACE[0], PLANG_PLACE[1]),
            smp(PLANG_PLACE[0], PLANG_PLACE[1])
          ]
        ])
      : null;
    if (TL) pgTalusBat(box, TL); // (V22.0) plus de falaises ni de ravins autour des bâtiments (lobby/planG-chemins.js) ; puis chacun retrouve son sol
    for (const f of FL) fl2(f, 0.6, 4);
    if (TL) pgTalusChemins(box, TL); // (V22.0) ni le long des chemins
    if (ROADS.paths.length) pgNiveler(box, true); // (V21.7) la bande du chemin elle-même, par-dessus les talus des terrasses
    if (typeof ipTerrain === 'function') ipTerrain(box, smp); // (V25.3) la cascade au pied de la montagne : le relief à plat sous la falaise et la grotte (lobby/ile-pres.js)
  }
  for (let i = 0; i < NV; i++) {
    MH[i] = TW[i] - TH[i];
    if (TW[i] > MHtop) MHtop = TW[i];
  }
  if (typeof tgDessiner === 'function' && (VILOK || TGS.root)) {
    if (!VILOK) TGS.L.length = 0;
    tgDessiner((x, z) => {
      const fx = Math.max(0, Math.min(VN - 1e-4, (x + VH) / VC)),
        fz = Math.max(0, Math.min(VN - 1e-4, (z + VH) / VC)),
        i = fx | 0,
        j = fz | 0,
        u = fx - i,
        v = fz - j;
      return (
        (TW[i + j * VW] * (1 - u) + TW[i + 1 + j * VW] * u) * (1 - v) +
        (TW[i + (j + 1) * VW] * (1 - u) + TW[i + 1 + (j + 1) * VW] * u) * v
      );
    }); // (V21.6) le dallage et le muret des terrasses, sur le sol aménagé
  }
  if (typeof pgPonts === 'function' && (VILOK || PGS.root)) {
    if (!VILOK) ROADS.paths = [];
    pgPonts(); // (V21.7) les ponts de bois des chemins du plan G
  }
}
function mountSet(H) {
  MHc = Math.max(0, H || 0);
  terraBase();
  terraPlan();
}
function terrSetR(R) {
  RI = R;
  for (let i = 0; i < NV; i++) {
    const x = -VH + (i % VW) * VC,
      z = -VH + Math.floor(i / VW) * VC,
      r = Math.hypot(x, z),
      k = r > RI ? RI / r : 1;
    VPX[i] = x * k;
    VPZ[i] = z * k;
    TFIX[i] = r > RI - 5 || citDist(x, z) < CIT.P.sol ? 1 : 0;
    if (TFIX[i]) TH[i] = 0;
  }
  TIDX = [];
  for (let j = 0; j < VN; j++)
    for (let i = 0; i < VN; i++) {
      if (Math.hypot(-VH + (i + 0.5) * VC, -VH + (j + 0.5) * VC) > RI + VC) continue;
      const a = i + j * VW,
        b = a + 1,
        c = a + VW + 1,
        d = a + VW;
      TIDX.push(a, d, b, b, d, c);
    }
  const n = TIDX.length,
    uv = new Float32Array(n * 2),
    g = new THREE.BufferGeometry();
  TP = new Float32Array(n * 3);
  TNo = new Float32Array(n * 3);
  TCo = new Float32Array(n * 3);
  TPk = new Float32Array(n * 4); // (V25.3) + les dalles moussues
  for (let k = 0; k < n; k++) {
    const i = TIDX[k];
    TP[k * 3] = VPX[i];
    TP[k * 3 + 2] = VPZ[i];
    uv[k * 2] = VPX[i] / 9;
    uv[k * 2 + 1] = VPZ[i] / 9;
  }
  g.setAttribute('position', new THREE.BufferAttribute(TP, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(TNo, 3));
  g.setAttribute('color', new THREE.BufferAttribute(TCo, 3));
  g.setAttribute('pkw', new THREE.BufferAttribute(TPk, 4)); // (V19.18) le sol peint à la Pelle
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  terrM.geometry.dispose();
  terrM.geometry = g;
  lUnder.scale.setScalar((lUnderK * RI) / 38);
  for (const I of lIsles) {
    const k = (RI + 40) / 78;
    I.g.position.x = I.p[0] * k;
    I.g.position.z = I.p[2] * k;
  }
  lWater.scale.setScalar(RI - 1.2);
  LOBS.length = 0;
  placeGardes();
  mountSet(MHc);
  terrDraw();
}
// les portails (modèle, étiquette, obstacles de part et d'autre) et la Citadelle suivent la place : à leur étage, la tour bloque partout
function placeGardes() {
  LOBS.length = 0;
  for (const G of LGAMES) {
    G.v.position.set(G.x, G.y, G.z);
    G.v.rotation.y = G.ry;
    G.lab.position.set(G.x, G.y + 10.9, G.z);
    const c = Math.cos(G.ry),
      s = Math.sin(G.ry);
    for (const sd of [1, -1]) LOBS.push([G.x + c * sd * 4.1, G.z - s * sd * 4.1, 1.3, G.y]); // le 4e : l'étage du pilier (obstacle à cette hauteur seulement)
  }
  for (const o of citObs()) LOBS.push([o[0], o[1], o[2], o[3], o[4]]); // les obstacles du plan : le 4e et le 5e valeurs sont leur hauteur (y0, y1)
  citVue();
}
// pourquoi la place ne peut pas être posée avec la porte en (x, z) tournée de r ('' si elle peut) : la Citadelle (au niveau posé) tient dans l'île, pas dans l'eau, et ne touche aucun bâtiment ni décor
function placeWhy(x, z, r) {
  const c = citCentreDe(x, z, r, CITE),
    P = CIT.P;
  if (Math.hypot(c[0], c[1]) + P.emprise > RI - 4) return 'Trop près du bord';
  // l'eau : le centre, la porte et le tour des remparts (hors de ce que la Citadelle aplanit déjà)
  const pts = [c, [x, z]];
  for (let k = 0; k < 8; k++)
    pts.push([c[0] + Math.sin(k * 0.7854) * P.Rout * 0.8, c[1] + Math.cos(k * 0.7854) * P.Rout * 0.8]);
  for (const o of pts) if (hAt(o[0], o[1]) < -0.6 && citDist(o[0], o[1]) > P.sol) return "Dans l'eau";
  for (const B of save.vil) if (Math.hypot(B.x - c[0], B.z - c[1]) < P.emprise + rOf(B)) return 'Pas la place';
  return '';
}
// déplace la place d'un bloc : le sol se met à plat sous les nouveaux portails (et reprend sa forme là où ils étaient), les chemins et le paysage se refont
function placeSuit() {
  placeMettre();
  placeGardes();
  for (let i = 0; i < NV; i++) {
    const x = -VH + (i % VW) * VC,
      z = -VH + Math.floor(i / VW) * VC;
    TFIX[i] = Math.hypot(x, z) > RI - 5 || citDist(x, z) < CIT.P.sol ? 1 : 0;
    if (TFIX[i]) TH[i] = 0;
  }
  mountSet(MHc);
  terrDraw();
  terrLocks();
  vilGround();
  payMark();
  if (LB.on) LB.y = Math.max(LB.y, walkAt(LB.x, LB.z, 1e9));
}
// le geste du Marteau : poser la place en (x, z), tournée de ry (comme un bâtiment, avec les mêmes droits que lui : l'appelant les a vérifiés)
function placeBouger(x, z, ry) {
  if (placeWhy(x, z, ry)) return false;
  const p = placeLue({ x, z, r: ry });
  PLACE.x = p.x;
  PLACE.z = p.z;
  PLACE.r = p.r;
  CITE = Math.max(1, citEchelle(p.x, p.z, p.r, Math.max(1, Math.min(6, save.evo || 1)), RI)); // la nouvelle place tient au moins au niveau posé ; elle peut tenir plus grand
  placeSuit();
  terrSave();
  persist();
  lobSync();
  SND.play('place');
  return true;
}
MHc = MTH[Math.max(1, Math.min(6, save.evo || 1))];
ILG = ileGrandeMien(); // (grande île)
terrSetR(ilR(save.evo));
// poussières d'étoiles qui montent, et étoiles filantes
const lmotes = (() => {
  const n = 110,
    im = new THREE.InstancedMesh(
      K.geo(K.make(1).add(K.oct(0.045), { c: 0xfff2c4 }).bake({ jit: 0 }).ch.m),
      new THREE.MeshBasicMaterial({ color: 0xfff2c4 }),
      n
    ),
    b = [];
  for (let i = 0; i < n; i++)
    b.push([(hsh(i, 1) - 0.5) * 76, hsh(i, 2) * 14, (hsh(i, 3) - 0.5) * 76, hsh(i, 4) * 6.28, 0.5 + hsh(i, 5)]);
  im.frustumCulled = false;
  lob.add(im);
  return { im, b, n };
})();
const lShoot = [];
for (let i = 0; i < 3; i++) {
  const m = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowT,
      color: 0xfff6dc,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  m.scale.set(26, 0.9, 1);
  m.visible = false;
  lob.add(m);
  lShoot.push({ m, t: 0, T: 1, p: [0, 0, 0], v: [0, 0, 0] });
}
let lShootT = 3;
