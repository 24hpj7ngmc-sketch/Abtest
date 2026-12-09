// (V22.1) la vie du village du plan G (île d'essai au niveau 6) : « l'île paraît vide », choix a de Grand Dieu tout-puissant.
// Sur la Grand-Place, une fontaine et des bancs tournés vers elle ; le long des avenues (les chemins larges), des bordures de fleurs et des bancs ;
// dans les pelouses du cœur, des massifs fleuris autour d'un petit arbre. Les bancs et la fontaine : pgVieDecor (dans payBuild, après pgCoinsDecor) ; les fleurs et les buissons
// sont de la nature des packs (pgVieSemis, semés par pksSemer). Rien ailleurs qu'au plan G.
const PGV = { root: null, obs: [], vide: [] },
  PGV_COEUR = [0, 40, 185], // le cœur du village : les massifs n'en sortent pas
  PGV_FONT = 2.6; // la fontaine de la Grand-Place, agrandie
// la distance au chemin dessiné le plus proche (et sa demi-largeur)
function pgVieChemin(x, z) {
  let m = 1e9;
  for (const P of ROADS.paths || [])
    for (let k = 0; k < P.pts.length; k += 2) {
      const d = Math.hypot(P.pts[k][0] - x, P.pts[k][1] - z) - PG_LARG[P.s];
      if (d < m) m = d;
    }
  return m;
}
// le long d'un chemin, tous les `pas` mètres : [x, z, tx, tz] (tx, tz : le sens du chemin), loin de ses deux bouts
function pgVieLong(P, pas, marge) {
  const L = [];
  let acc = 0,
    tot = 0;
  for (let k = 0; k < P.pts.length - 1; k++)
    tot += Math.hypot(P.pts[k + 1][0] - P.pts[k][0], P.pts[k + 1][1] - P.pts[k][1]);
  let d = 0;
  for (let k = 0; k < P.pts.length - 1; k++) {
    const [ax, az] = P.pts[k],
      [bx, bz] = P.pts[k + 1],
      l = Math.hypot(bx - ax, bz - az) || 1;
    acc += l;
    d += l;
    if (acc < pas) continue;
    acc = 0;
    if (d < marge || d > tot - marge) continue;
    L.push([bx, bz, (bx - ax) / l, (bz - az) / l]);
  }
  return L;
}
// le plan : les pièces (bancs, fontaine), les obstacles, les places gardées
function pgViePlan() {
  const o = { pieces: [], obs: [], vide: [] };
  if (!planGOn() || !ROADS.paths || !ROADS.paths.length) return o;
  const [px, pz, pr] = PLANG_PLACE,
    banc = (x, z, ry) => {
      o.pieces.push({ m: 'set.banc', x, z, y: hAt(x, z), ry, s: 1 });
      const tx = Math.cos(ry),
        tz = -Math.sin(ry);
      o.obs.push([x + tx * 0.6, z + tz * 0.6, 0.45], [x - tx * 0.6, z - tz * 0.6, 0.45]);
      o.vide.push([x, z, 2.2]);
    };
  // la fontaine au milieu de la Grand-Place
  o.pieces.push({ m: 'vil.fontaine', x: px, z: pz, y: hAt(px, pz), ry: 0, s: PGV_FONT });
  o.obs.push([px, pz, 2.3 * PGV_FONT]);
  o.vide.push([px, pz, 2.4 * PGV_FONT + 2]);
  // des bancs au bord de la place, entre les chemins qui y arrivent, tournés vers la fontaine
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI + 0.13,
      x = px + Math.sin(a) * (pr - 4),
      z = pz + Math.cos(a) * (pr - 4);
    if (pgVieChemin(x, z) < 3) continue;
    banc(x, z, Math.atan2(px - x, pz - z));
  }
  // le long des avenues : un banc tous les ≈ 28 m, d'un côté puis de l'autre, tourné vers le chemin
  let cote = 1;
  for (const P of ROADS.paths) {
    if (P.s !== 0) continue;
    for (const [x, z, tx, tz] of pgVieLong(P, 28, 10)) {
      const w = PG_LARG[0] + 2.6,
        bx = x - tz * w * cote,
        bz = z + tx * w * cote;
      cote = -cote;
      if (Math.hypot(bx - px, bz - pz) < pr + 4 || pgVieBat(bx, bz, 4)) continue;
      banc(bx, bz, Math.atan2(x - bx, z - bz));
    }
  }
  return o;
}
// près d'un bâtiment (son emprise, sa terrasse) ?
function pgVieBat(x, z, m) {
  for (const B of save.vil) if (Math.hypot(B.x - x, B.z - z) < rOf(B) + m) return true;
  for (const T of TGS.L) if (Math.hypot(T.x - x, T.z - z) < T.R + m) return true;
  return false;
}
function pgVieDecor() {
  if (PGV.root) {
    PAY.root.remove(PGV.root);
    PGV.root = null;
  }
  const o = pgViePlan();
  PGV.obs = o.obs;
  PGV.vide = o.vide;
  if (!o.pieces.length) return;
  const G = new THREE.Group();
  for (const p of o.pieces) {
    const g = mdlOf(p.m, {}, '', { cast: false });
    g.position.set(p.x, p.y - 0.05, p.z);
    g.rotation.y = p.ry;
    if (p.s !== 1) g.scale.multiplyScalar(p.s);
    G.add(g);
  }
  PAY.root.add(G);
  PGV.root = G;
}
// les fleurs et les massifs : [modèle, x, z, échelle], semés par pksSemer (lobby/packs.js) ; libre(x, z, pad) : la place est-elle libre ?
function pgVieSemis(rnd, libre) {
  const L = [];
  if (!planGOn() || !ROADS.paths || !ROADS.paths.length) return L;
  const [px, pz, pr] = PLANG_PLACE,
    FL = ['Flower_2_Clump', 'Flower_3_Clump', 'Flower_4_Clump'], // (les fleurs légères : 272 triangles)
    fleur = () => FL[Math.floor(rnd() * FL.length)],
    ok = (x, z, pad) => libre(x, z, pad) && !pgVieBat(x, z, 2);
  // autour de la fontaine : une couronne de fleurs
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * 2 * Math.PI,
      x = px + Math.sin(a) * (2.4 * PGV_FONT + 1.2),
      z = pz + Math.cos(a) * (2.4 * PGV_FONT + 1.2);
    L.push([i % 2 ? fleur() : 'Bush_Small', x, z, 1.2 + rnd() * 0.3]);
  }
  // les bordures des avenues : des fleurs tous les ≈ 3 m des deux côtés, un buisson fleuri de temps en temps
  for (const P of ROADS.paths) {
    if (P.s !== 0) continue;
    for (const [x, z, tx, tz] of pgVieLong(P, 3, 8))
      for (const s of [-1, 1]) {
        const w = PG_LARG[0] + 1.4 + rnd() * 0.5,
          fx = x - tz * w * s,
          fz = z + tx * w * s;
        if (Math.hypot(fx - px, fz - pz) < pr + 2 || !ok(fx, fz, 0.2) || pgVieChemin(fx, fz) < 1) continue;
        L.push([rnd() < 0.18 ? 'Bush_Flowers' : fleur(), fx, fz, 1.1 + rnd() * 0.4]);
      }
  }
  // les massifs dans les pelouses du cœur : un arbre ou un grand buisson fleuri au milieu, une couronne de fleurs, deux buissons
  const [cx, cz, cr] = PGV_COEUR,
    pris = [];
  for (let gx = cx - cr; gx <= cx + cr; gx += 20)
    for (let gz = cz - cr; gz <= cz + cr; gz += 20) {
      const x = gx + (rnd() - 0.5) * 14,
        z = gz + (rnd() - 0.5) * 14;
      if (Math.hypot(x - cx, z - cz) > cr || Math.hypot(x - px, z - pz) < pr + 10) continue;
      if (
        pgVieChemin(x, z) < 7 ||
        pgVieBat(x, z, 7) ||
        !ok(x, z, 5) ||
        pris.some(p => Math.hypot(p[0] - x, p[1] - z) < 21)
      )
        continue;
      pris.push([x, z]);
      const ar = ['BirchTree_1', 'PineTree_1', 'PineTree_3', 'NormalTree_4'];
      L.push([ar[Math.floor(rnd() * 4)], x, z, 0.65 + rnd() * 0.2]); // (un arbre : le massif se voit de loin)
      L.push([rnd() < 0.5 ? 'Bush_Large' : 'Bush_Flowers', x + 1.6, z - 1.2, 1 + rnd() * 0.3]);
      const n = 10 + Math.floor(rnd() * 4),
        f = fleur(),
        a0 = rnd() * 6.28;
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * 2 * Math.PI,
          r = 3.4 + rnd() * 0.8;
        L.push([i % 3 ? f : fleur(), x + Math.cos(a) * r, z + Math.sin(a) * r, 1.2 + rnd() * 0.4]);
      }
      for (let i = 0; i < 2; i++) {
        const a = a0 + 1 + i * 3.1,
          r = 4.6 + rnd();
        L.push([rnd() < 0.5 ? 'Bush' : 'Bush_Small', x + Math.cos(a) * r, z + Math.sin(a) * r, 0.9 + rnd() * 0.3]);
      }
    }
  return L;
}
