// [lobby/batis-monde.js] (lot B, V22.24) Les bâtiments ouverts sur l'île : leur modèle à leur place (lobby/bientot-monde.js : lmObjets appelle lmBatiment → l6Batiment),
// la matière de l'île sur leur pierre, leurs obstacles, et ce qui bouge : les étincelles de la Forge, la fumée des Bains, le Phare allumé la nuit, les étoiles filantes de la
// lunette, les statues de la Place des trophées, le bébé dragon qui te suit.
const L6M = { fx: [], bebe: null, bebeC: '', fum: null, etin: null, ciel: null };
// ce qui change le modèle d'un bâtiment (sa signature dans lmObjets) : œufs, étages, souvenirs, trophées, masque
function l6Ctx(k) {
  const s = l6S(),
    lvl = l6Niv(k) || 1; // (18-19/12) le niveau : les bâtiments refaits grandissent
  if (L6_TEMPLE[k]) return { el: L6_TEMPLE[k], lvl };
  if (k === 'nid') return { oeufs: s.couv ? 1 : 0, cs: s.couv ? [s.couv.c] : [], lvl };
  if (k === 'tourdefis') return { n: l6Tour().n, lvl };
  if (k === 'jardin') return { n: l6Souvenirs().length, lvl };
  if (k === 'colisee') return { masque: l6ChapFini(5) ? 1 : 0, lvl };
  if (k === 'trophees') return { n: l6Exploits().length };
  return { lvl };
}
function l6Sig(k, e) {
  if (e !== 'bati' || typeof l6Ouv !== 'function' || !l6Ouv(k)) return '';
  return '|' + JSON.stringify(l6Ctx(k)) + (typeof PKS === 'object' && PKS && PKS.on ? '|m' : '');
}
// la famille d'un bâtiment de l'Atelier (temples, tours de garde) : le prochain à bâtir
function l6Choix(ids) {
  if (!ids || ids.length < 2 || typeof l6Ouv !== 'function') return '';
  return (
    ids.find(k => l3Ouv(k) && l3Etat(k) === 'abatir') ||
    ids.find(k => l3Ouv(k) && l3Etat(k) === 'chantier') ||
    ids.find(k => l3Ouv(k)) ||
    ''
  );
}
// les obstacles de chaque modèle, dans son repère : [x, z, rayon]
function l6Obs(k) {
  const f = l6Fam(k),
    M = l6M(f);
  if (!M) return [[0, 0, 2.5]];
  const Y = M.lay(l6Niv(k));
  // (19/12) ceux où l'on entre (Marché, Arène, Colisée, Jardin) : leurs obstacles à eux (lobby/batis-cel.js) ; le masque du Colisée au milieu
  if (M.obs) return M.obs(Y).concat(k === 'colisee' && l6ChapFini(5) ? [[0, 0, 1.7]] : []);
  // (18-19/12) les autres : le socle (gradins, perron) ; pour le temple, en plus le massif de l'escalier dehors (côté +X)
  const L = l6Socle(Y, f === 'forge' || f === 'temple' ? 2 * Y.X - 6 : f === 'garde' || !Y.X ? 3 + Y.g : 5.2 + Y.g);
  if (f === 'temple') {
    const h = Y.H + 0.9, // de haut en bas de l'escalier (lobby/batis-modeles.js : l6.temple)
      zm = Y.ZB + 1.8 + h * 0.7;
    l6Bord(L, Y.W / 2 - 4, Y.xs, zm - h * 0.75 - 3, zm + h * 0.75 + 3, 2.4);
  }
  return L;
}
// (22/12, « je traverse la Forge ») l'emprise exacte d'un socle de CEL (gfx/models/cel-commun.js : socle, socleRond) : des ronds tout le long du bord, le milieu
// rempli à gros ronds, et le perron (pw : sa largeur en haut). Avant, une grille de ronds s'arrêtait avant le bord : on entrait dans le socle et dans les marches.
function l6Socle(Y, pw) {
  const L = [],
    n = Math.max(2, Math.ceil(Y.F / 0.35)),
    z1 = Y.zp - n * 0.75, // le bord avant du socle, là où le perron commence
    h1 = pw / 2 + (n - 1) * 0.4; // la demi-largeur du perron en bas
  const rond = Y.R && !(Y.W > 2 * Y.R + 4);
  if (rond) {
    // un socle rond
    const R = Y.W / 2,
      m = Math.ceil(((R - 2) * 6.2832) / 2.2);
    for (let i = 0; i < m; i++) {
      const a = (i / m) * 6.2832;
      L.push([Math.sin(a) * (R - 2), Math.cos(a) * (R - 2), 2.1]);
    }
    L.push([0, 0, R - 2.5]);
  } else l6Bord(L, -Y.W / 2 - 1.6, Y.W / 2 + 1.6, Y.z0 - 1.6, z1 + 1.6, 3);
  // le perron : le pied, puis les deux côtés en biais
  const c = Math.ceil((2 * h1 - 1.6) / 1.2);
  for (let i = 0; i <= c; i++) L.push([-h1 + 0.8 + ((2 * h1 - 1.6) * i) / c, Y.zp - 0.85, 0.9]);
  for (const s of [-1, 1])
    for (let i = 1; i < n * 0.75; i++)
      L.push([s * (h1 - 0.8 - Math.max(0, i - (rond ? 1.6 : 0)) * 0.53), Y.zp - 0.85 - i, 0.9]);
  return L;
}
// un rectangle plein, en ronds de rayon r posés contre le bord (un petit dans chaque coin)
function l6Bord(L, x0, x1, z0, z1, r) {
  const e = r - 0.1,
    X = x1 - x0 - 2 * e,
    Z = z1 - z0 - 2 * e,
    a = Math.max(1, Math.ceil(X / (r * 0.87))),
    b = Math.max(1, Math.ceil(Z / (r * 0.87)));
  for (let i = 0; i <= a; i++) for (const z of [z0 + e, z1 - e]) L.push([x0 + e + (X * i) / a, z, r]);
  for (let i = 1; i < b; i++) for (const x of [x0 + e, x1 - e]) L.push([x, z0 + e + (Z * i) / b, r]);
  for (const x of [x0 + 0.95, x1 - 0.95]) for (const z of [z0 + 0.95, z1 - 0.95]) L.push([x, z, 1]);
  for (let x = x0 + 7; x < x1 - 5; x += 6) for (let z = z0 + 7; z < z1 - 5; z += 6) L.push([x, z, 4.3]);
}
const l6Cle = k => (L6_TEMPLE[k] ? 'l6.temple' : /^garde/.test(k) ? 'l6.garde' : 'l6.' + k);
// (18/12) le sol à niveau des bâtiments bâtis des places (comme les grands bâtiments : terraPlan, lobby/chemins.js) : [x, z, rayon] ;
// rien tant que le plan des places n'est pas fait (L3.plan) ; lmObjets refait le relief quand la liste change (l6SolsSig)
// (19/12) les mesures d'un modèle refait (lay : W, z0, zp…, lobby/batis-modeles.js) ; null pour les autres
function l6M(f) {
  try {
    return f === 'temple'
      ? L6_TEMPLE_M
      : f === 'garde'
        ? L6_GARDE_M
        : f === 'forge'
          ? L6_FORGE_M
          : f === 'bains'
            ? L6_BAINS_M
            : (window.L6_MES && L6_MES[f]) || (window.L3_MES && L3_MES[f]) || null; // (19/12) les autres refaits, le Moulin, la Serre : lobby/batis-cel.js
  } catch (e) {
    return null;
  }
}
const l6RayonY = Y => Math.hypot(Y.W / 2 + 1.6, Math.max(Math.abs(Y.z0) + 1.6, Y.zp));
function l6Rayon(S) {
  const M = l6M(l6Fam(S.id));
  return M ? l6RayonY(M.lay(l6Niv(S.id))) : S.rc + 1.5;
}
// (19/12) la place qu'il faut garder à un bâtiment des places : son emprise au niveau 6 (le plan des places, l3Plan, s'en sert pour l'écarter
// des grands bâtiments et des autres places) ; 0 : le cœur de la place suffit
function l6Emprise(id) {
  try {
    const M = l6M(l6Fam(id));
    return M ? l6RayonY(M.lay(6)) : 0;
  } catch (e) {
    return 0;
  }
}
function l6Sols() {
  return l6Places().sols;
}
// (19/12) le parvis devant l'entrée d'un bâtiment refait (au pied du perron) : [x, z, rayon], ni arbre ni décor (l3Arbre, planGVide)
function l6Parvis() {
  return l6Places().parvis;
}
// (fluidité, 22/12) les deux listes et les rayons (ray : par id, des bâtiments bâtis) sont gardés tant que rien n'a changé : planGVide et l3Arbre les demandent
// pour chaque arbre à semer. Ce qui les décide est relu à chaque appel : jamais périmées. Ne pas modifier les listes rendues.
// (appelées aussi au chargement, avant que les places existent : un nom pas encore posé fait une erreur, d'où le try)
const L6_PL = { plan: null, cle: [], sols: [], parvis: [], ray: {} };
function l6Places() {
  try {
    if (!L3 || !L3.plan || !l3On()) return { sols: [], parvis: [], ray: {} };
    const P = L3.plan,
      K = L6_PL.cle,
      B = (save.l3 && save.l3.b) || {};
    let n = 0,
      neuf = L6_PL.plan !== P;
    const vu = v => {
      if (K[n] !== v) {
        K[n] = v;
        neuf = true;
      }
      n++;
    };
    vu(P.length);
    vu(l6On());
    vu(!!save.dev);
    vu(l3Ile());
    vu(l3Port('port') ? l3B('port').l : -1);
    for (const S of P) {
      const b = B[S.id];
      vu(S.x);
      vu(S.z);
      vu(S.ry || 0);
      vu(b ? b.l : 0);
      vu(!!b && b.fin > 0);
    }
    if (!neuf) return L6_PL;
    L6_PL.plan = null; // (une erreur au milieu : on recommencera)
    const sols = [],
      parvis = [],
      ray = {};
    for (const S of P) {
      if (S.cercle || !S.rc || l3Etat(S.id) !== 'bati') continue;
      ray[S.id] = l6Rayon(S);
      if (S.id !== 'port') sols.push([S.x, S.z, ray[S.id]]);
      const M = l6M(l6Fam(S.id));
      if (M) parvis.push(lmMonde(S, 0, M.lay(l6Niv(S.id)).zp + 8).concat(14));
    }
    return Object.assign(L6_PL, { plan: P, sols, parvis, ray });
  } catch (e) {
    return { sols: [], parvis: [], ray: {} };
  }
}
function l6SolsSig() {
  return l6Sols()
    .map(q => q.map(v => Math.round(v * 10)).join(','))
    .join('|');
}
// le modèle à sa place : { g, obs, lab: null, peints, pan (où l'on se tient pour entrer), m }
function l6Batiment(S) {
  const k = S.id,
    y0 = hAt(S.x, S.z),
    g = new THREE.Group(),
    obs = [];
  let pan = lmMonde(S, 0, l6M(l6Fam(k)) ? l6M(l6Fam(k)).lay(l6Niv(k)).zp + 2.5 : S.rc + 1.2),
    m = null;
  if (k === 'trophees') {
    // la Place des trophées : les socles du chantier (lobby/bientot-monde.js), sans son panneau ; une statue par exploit
    const C = lmChantier(S, 'chantier');
    if (C.pl) C.g.remove(C.pl);
    g.add(C.g);
    for (const o of C.obs) obs.push(o);
    const n = Math.min(C.ctx.socles.length, l6Exploits().length);
    for (let i = 0; i < n; i++) {
      const q = C.ctx.socles[i],
        st = mdlOf('l6.statue', { i }, 'l6st-' + i, { cast: true });
      st.position.set(q[0], q[2] + 1.2, q[1]);
      st.rotation.y = q[3];
      g.add(st);
    }
    pan = [C.pan.x, C.pan.z];
  } else {
    const ctx = l6Ctx(k);
    m = mdlOf(l6Cle(k), ctx, 'l6b-' + l6Cle(k) + '-' + JSON.stringify(ctx), { cast: true });
    if (typeof pksMatiere === 'function' && typeof PKS === 'object' && PKS && PKS.on) pksMatiere(m); // la matière de l'île (n° 17) sur la pierre
    g.add(m);
    for (const o of l6Obs(k)) obs.push(lmMonde(S, o[0], o[1]).concat(o[2]));
  }
  return { g, obs, lab: null, peints: [], m, pan: { x: pan[0], z: pan[1], y: y0 + 2 } };
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// ce qui bouge : à chaque image (lobby/bientot-monde.js : l3Image)
// ---------------------------------------------------------------------------------------------------------------------------------------------
// de petites particules : un nuage de points qui monte (fumée, étincelles), recyclées
function l6Nuee(n, c, taille, add) {
  const geo = new THREE.BufferGeometry(),
    P = new Float32Array(n * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const mat = new THREE.PointsMaterial({
    color: c,
    size: taille,
    transparent: true,
    opacity: add ? 0.95 : 0.5,
    depthWrite: false,
    blending: add ? THREE.AdditiveBlending : THREE.NormalBlending
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.userData.v = new Float32Array(n * 4); // vx, vy, vz, âge
  for (let i = 0; i < n; i++) pts.userData.v[i * 4 + 3] = Math.random() * 3;
  return pts;
}
function l6NueeTic(pts, dt, x, y, z, vit, vie, ecart) {
  const P = pts.geometry.attributes.position.array,
    V = pts.userData.v,
    n = P.length / 3;
  for (let i = 0; i < n; i++) {
    V[i * 4 + 3] += dt;
    if (V[i * 4 + 3] > vie) {
      V[i * 4 + 3] = Math.random() * 0.2;
      P[i * 3] = x + (Math.random() - 0.5) * ecart;
      P[i * 3 + 1] = y;
      P[i * 3 + 2] = z + (Math.random() - 0.5) * ecart;
      V[i * 4] = (Math.random() - 0.5) * vit[0];
      V[i * 4 + 1] = vit[1] * (0.6 + Math.random() * 0.6);
      V[i * 4 + 2] = (Math.random() - 0.5) * vit[0];
    }
    P[i * 3] += V[i * 4] * dt;
    P[i * 3 + 1] += V[i * 4 + 1] * dt;
    P[i * 3 + 2] += V[i * 4 + 2] * dt;
    V[i * 4 + 1] += (vit[2] || 0) * dt;
  }
  pts.geometry.attributes.position.needsUpdate = true;
}
function l6Image(dt, t) {
  if (typeof l6On !== 'function' || !l6On() || !LM.root) {
    if (L6M.bebe) l6BebeOter();
    return;
  }
  const R = LM.root,
    nuit = l6Nuit(),
    loin = L6_T.fx.loin;
  for (const id in LM.sites) {
    const G = LM.sites[id];
    if (!G.m || !G.g.visible || !l6Ouv(id)) continue;
    if (Math.hypot(LB.x - G.S.x, LB.z - G.S.z) > loin * 1.6) continue;
    K.pose(G.m, t, 0, 1);
    const N = G.m.userData.nodes;
    if (id === 'phare' && N && N.feu) N.feu.visible = nuit; // allumé la nuit
  }
  // les étincelles de la Forge (plus fortes juste après avoir forgé), la fumée des Bains et de la Forge
  const F = LM.sites.forge,
    B = LM.sites.bains;
  const pres = G => G && G.m && G.g.visible && Math.hypot(LB.x - G.S.x, LB.z - G.S.z) < loin;
  const nuee = typeof THREE.PointsMaterial === 'function'; // (le moteur d'aperçu des tests n'a pas de points : pas de particules)
  if (nuee && pres(F)) {
    if (!L6M.etin) R.add((L6M.etin = l6Nuee(40, 0xffb04a, 0.18, 1)));
    const Yf = L6_FORGE_M.lay(l6Niv('forge')),
      p = lmMonde(F.S, Yf.foyer[0], Yf.foyer[2]),
      fort = L6.fx && L6.fx.k === 'forge' && performance.now() - L6.fx.t < 2500;
    l6NueeTic(
      L6M.etin,
      dt,
      p[0],
      hAt(F.S.x, F.S.z) + Yf.foyer[1],
      p[1],
      [fort ? 5 : 1.6, fort ? 5 : 2.4, -4],
      0.9,
      1.0
    );
    L6M.etin.visible = true;
  } else if (L6M.etin) L6M.etin.visible = false;
  if (nuee && (pres(B) || pres(F))) {
    if (!L6M.fum) R.add((L6M.fum = l6Nuee(36, 0xf3f6fa, 1.4, 0)));
    const G = pres(B) ? B : F,
      Yc = L6_FORGE_M.lay(l6Niv('forge')).fumee,
      Yb = L6_BAINS_M.lay(l6Niv('bains')).vap,
      p = G === B ? lmMonde(B.S, Yb[0], Yb[2]) : lmMonde(F.S, Yc[0], Yc[2]),
      y = hAt(G.S.x, G.S.z) + (G === B ? Yb[1] : Yc[1]);
    l6NueeTic(L6M.fum, dt, p[0], y, p[1], [0.6, 1.1, 0.1], 3.2, G === B ? 4 : 0.8);
    L6M.fum.visible = true;
  } else if (L6M.fum) L6M.fum.visible = false;
  // les étoiles filantes de la lunette : des traits dorés qui traversent le ciel au-dessus de toi
  l6Etoiles(dt, R);
  // le bébé dragon qui te suit
  l6Bebe(dt, t, R);
}
function l6Etoiles(dt, R) {
  if (!L6.etoiles.length) {
    if (L6M.ciel) L6M.ciel.visible = false;
    return;
  }
  if (!L6M.ciel) {
    L6M.ciel = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.25, 7),
        new THREE.MeshBasicMaterial({
          color: 0xfff0b0,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      m.visible = false;
      L6M.ciel.add(m);
    }
    R.add(L6M.ciel);
  }
  L6M.ciel.visible = true;
  const now = performance.now();
  let reste = 0;
  L6.etoiles.forEach((E, i) => {
    const m = L6M.ciel.children[i % 6],
      a = (now - E.t0) / 1400;
    if (a < 0 || a > 1) {
      m.visible = false;
      if (a < 0) reste++;
      return;
    }
    reste++;
    const dx = Math.cos(i * 2.1),
      dz = Math.sin(i * 2.1);
    m.visible = true;
    m.position.set(LB.x - dx * 40 + dx * 80 * a, 46 - 18 * a + i * 2, LB.z - dz * 40 + dz * 80 * a);
    m.lookAt(m.position.x + dx, m.position.y - 0.22, m.position.z + dz);
    m.material.opacity = Math.sin(a * Math.PI);
  });
  if (!reste) L6.etoiles = [];
}
function l6BebeOter() {
  if (L6M.bebe && L6M.bebe.parent) L6M.bebe.parent.remove(L6M.bebe);
  L6M.bebe = null;
  L6M.bebeC = '';
}
function l6Bebe(dt, t, R) {
  const s = l6S(),
    d = s.suit && s.bebes.find(x => x.c === s.suit);
  if (!d || !l6Bati('nid') || !LB.on) return l6BebeOter();
  const g = 0.75 + 0.25 * Math.min(1, d.r / L6_T.nid.grand),
    cle = d.c + '|' + g;
  if (L6M.bebeC !== cle) {
    const old = L6M.bebe && { x: L6M.bebe.position.x, z: L6M.bebe.position.z };
    l6BebeOter();
    L6M.bebe = mdlOf('l6.bebe', { el: d.c }, 'l6bebe-' + d.c, { cast: true });
    L6M.bebe.scale.setScalar(g * 1.3);
    L6M.bebe.position.set(old ? old.x : LB.x, hAt(LB.x, LB.z), old ? old.z : LB.z + 2);
    L6M.bebeC = cle;
    R.add(L6M.bebe);
  }
  const T = L6_T.fx.bebe,
    fx = -Math.sin(LB.yaw || 0),
    fz = -Math.cos(LB.yaw || 0),
    // derrière toi, sur le côté (comme les compagnons : lobby/perso-monde.js)
    cx = LB.x - fx * T.d - fz * T.cote,
    cz = LB.z - fz * T.d + fx * T.cote,
    m = L6M.bebe,
    dx = cx - m.position.x,
    dz = cz - m.position.z,
    dd = Math.hypot(dx, dz);
  if (dd > 30) m.position.set(cx, 0, cz);
  else if (dd > 0.4) {
    const v = Math.min(dd, T.v * (dd > 5 ? 2 : 1) * dt);
    m.position.x += (dx / dd) * v;
    m.position.z += (dz / dd) * v;
    m.rotation.y = Math.atan2(dx, dz);
  }
  // il vole un peu au-dessus du sol, en battant des ailes
  m.position.y = hAt(m.position.x, m.position.z) + 0.9 + Math.sin(t * 3) * 0.18;
  K.pose(m, t, 0, 1);
}
