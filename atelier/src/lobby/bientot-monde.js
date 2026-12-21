// [lobby/bientot-monde.js] (le livre, lot 3) Ce qui se VOIT sur l'île : les chantiers « Bientôt » à leur place (un modèle par place, qui suit le sol), l'écriture de leur panneau,
// le Moulin et la Serre céleste bâtis, la bannière du crew (au Palais et sur la Grand-Place), les marques sur la carte.
// Tout est posé dans un groupe à soi (LM.root, dans PAY.root) : le bouton DEV du lot éteint tout d'un coup (l3Eteindre). Les modèles : lobby/bientot-modeles.js.
// Appelé à chaque image par lobby/boucle.js (l3Image), qui demande aussi ce qu'on peut toucher (l3Voir) ; les ronds de collision : LM.obs (lobby/boucle.js : lobCercles).
const LM = { root: null, sites: {}, obs: [], t: 0, ban: [], banSig: '', reste: false };
function lmRoot() {
  if (LM.root && LM.root.parent === PAY.root) return LM.root;
  lmVide();
  LM.root = new THREE.Group();
  PAY.root.add(LM.root);
  return LM.root;
}
function lmVide() {
  if (LM.root && LM.root.parent) LM.root.parent.remove(LM.root);
  for (const id in LM.sites) lmJeter(LM.sites[id]);
  for (const b of LM.ban) lmJeter(b);
  LM.root = null;
  LM.sites = {};
  LM.ban = [];
  LM.banSig = '';
  if (LM.obs.length) {
    LM.obs.length = 0;
    if (typeof LOBC === 'object') LOBC.tous = LOBC.sans = null;
  }
}
// les textures peintes d'un objet ôté
function lmJeter(G) {
  for (const m of (G && G.peints) || []) {
    if (m.material.map) m.material.map.dispose();
    m.material.dispose();
    m.geometry.dispose();
  }
}
// le lot éteint (bouton DEV, on quitte l'île d'essai, on descend sous le niveau 6) : plus rien du lot à l'écran, les arbres repoussent
function l3Eteindre() {
  lmVide();
  L3.plan = null;
  if (typeof l3PageFermer === 'function') l3PageFermer();
}
// ---- du repère d'une place (le devant vers +Z, tourné de ry) au monde
const lmMonde = (S, lx, lz) => {
  const c = Math.cos(S.ry || 0),
    s = Math.sin(S.ry || 0);
  return [S.x + lx * c + lz * s, S.z - lx * s + lz * c];
};
// ---- l'état d'une place : 'bientot' (fermée, cadenas) · 'abatir' (le Moulin, la Serre : à bâtir à l'Atelier) · 'chantier' (on bâtit) · 'bati'
function l3Etat(id) {
  if (!l3Ouv(id)) return 'bientot';
  const b = l3B(id);
  return b.l >= 1 ? 'bati' : b.fin > 0 ? 'chantier' : 'abatir';
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// les blasons du crew, dessinés au trait plein (la bannière, la page du siège) : i le blason, (cx, cy) le milieu, s la taille, col la couleur, fond la couleur du drap
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l3BlasonDessin(g, i, cx, cy, s, col, fond) {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = col;
  g.strokeStyle = col;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  if (i === 0) {
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5 - Math.PI / 2,
        r = k % 2 ? s * 0.42 : s;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  } else if (i === 1) {
    const P = [-1, 0.6, -1, -0.5, -0.5, 0.05, 0, -0.8, 0.5, 0.05, 1, -0.5, 1, 0.6];
    for (let k = 0; k < P.length; k += 2) g.lineTo(P[k] * s, P[k + 1] * s);
    g.closePath();
    g.fill();
    g.fillRect(-s, s * 0.7, s * 2, s * 0.22);
  } else if (i === 2) {
    g.moveTo(0, -s);
    g.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.85, s, 0, s);
    g.bezierCurveTo(-s * 0.85, s, -s * 0.7, s * 0.1, -s * 0.25, -s * 0.2);
    g.bezierCurveTo(-s * 0.2, s * 0.2, s * 0.1, s * 0.1, 0, -s);
    g.fill();
    g.fillStyle = fond;
    g.beginPath();
    g.moveTo(0, s * 0.1);
    g.bezierCurveTo(s * 0.4, s * 0.5, s * 0.3, s * 0.85, 0, s * 0.85);
    g.bezierCurveTo(-s * 0.35, s * 0.85, -s * 0.3, s * 0.5, 0, s * 0.1);
    g.fill();
  } else if (i === 3) {
    g.lineWidth = s * 0.26;
    for (const y of [-0.5, 0.1, 0.7]) {
      g.beginPath();
      g.moveTo(-s, y * s);
      g.bezierCurveTo(-s * 0.5, (y - 0.55) * s, -s * 0.2, (y + 0.45) * s, s * 0.1, y * s);
      g.bezierCurveTo(s * 0.4, (y - 0.5) * s, s * 0.7, (y + 0.4) * s, s, y * s);
      g.stroke();
    }
  } else if (i === 4) {
    g.moveTo(0, -s);
    g.quadraticCurveTo(s * 0.95, -s * 0.1, 0, s);
    g.quadraticCurveTo(-s * 0.95, -s * 0.1, 0, -s);
    g.fill();
    g.strokeStyle = fond;
    g.lineWidth = s * 0.09;
    g.beginPath();
    g.moveTo(0, -s * 0.6);
    g.lineTo(0, s * 0.8);
    g.stroke();
  } else if (i === 5) {
    const P = [0.25, -1, -0.6, 0.15, -0.05, 0.15, -0.3, 1, 0.65, -0.25, 0.1, -0.25];
    for (let k = 0; k < P.length; k += 2) g.lineTo(P[k] * s, P[k + 1] * s);
    g.closePath();
    g.fill();
  } else if (i === 6) {
    g.moveTo(-s, s * 0.8);
    g.lineTo(-s * 0.25, -s * 0.8);
    g.lineTo(s * 0.2, s * 0.05);
    g.lineTo(s * 0.5, -s * 0.35);
    g.lineTo(s, s * 0.8);
    g.closePath();
    g.fill();
    g.fillStyle = fond;
    g.beginPath();
    g.moveTo(-s * 0.25, -s * 0.8);
    g.lineTo(-s * 0.5, -s * 0.25);
    g.lineTo(-s * 0.25, -s * 0.4);
    g.lineTo(-s * 0.02, -s * 0.25);
    g.closePath();
    g.fill();
  } else {
    g.arc(0, 0, s, 0, 7);
    g.fill();
    g.fillStyle = fond;
    g.beginPath();
    g.arc(s * 0.42, -s * 0.18, s * 0.82, 0, 7);
    g.fill();
  }
  g.restore();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// l'écriture du grand panneau : brun du désactivé, lettres crème, un cadenas quand c'est fermé
// ---------------------------------------------------------------------------------------------------------------------------------------------
function lmPanneauTexte(S) {
  const e = l3Etat(S.id),
    D = S.D;
  if (e === 'chantier') {
    const r = Math.max(0, l3B(S.id).fin - Date.now()),
      m = Math.ceil(r / 60000);
    return [
      'EN CHANTIER',
      D.n,
      r < 60000 ? 'presque fini' : m >= 90 ? 'encore ' + Math.round(m / 60) + ' h' : 'encore ' + m + ' min',
      0
    ];
  }
  if (e === 'abatir') return ['À BÂTIR', D.n, 'à l’Atelier des bâtisseurs', 0];
  return ['BIENTÔT', D.n, 'niveau ' + D.niv + ' de l’île', 1];
}
function lmPanneauPeindre(pl, S) {
  const T = lmPanneauTexte(S),
    sg = T.join('|');
  if (pl.userData.sg === sg) return;
  pl.userData.sg = sg;
  const c = pl.userData.cv,
    g = c.getContext('2d'),
    W = c.width,
    H = c.height;
  g.fillStyle = '#5a4636';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(243,230,200,.55)';
  g.lineWidth = 5;
  g.strokeRect(14, 14, W - 28, H - 28);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const cx = W / 2,
    f = H / 334;
  if (T[3]) {
    // le cadenas
    const cy = H * 0.2,
      q = f * 0.9;
    g.strokeStyle = '#f3e6c8';
    g.lineWidth = 14 * q;
    g.beginPath();
    g.arc(cx, cy, 30 * q, Math.PI, 0);
    g.lineTo(cx + 30 * q, cy + 22 * q);
    g.moveTo(cx - 30 * q, cy);
    g.lineTo(cx - 30 * q, cy + 22 * q);
    g.stroke();
    g.fillStyle = '#f3e6c8';
    g.fillRect(cx - 50 * q, cy + 20 * q, 100 * q, 74 * q);
    g.fillStyle = '#5a4636';
    g.beginPath();
    g.arc(cx, cy + 48 * q, 11 * q, 0, 7);
    g.fill();
    g.fillRect(cx - 5 * q, cy + 50 * q, 10 * q, 26 * q);
  }
  g.fillStyle = '#f3e6c8';
  g.font = '700 ' + Math.round((T[3] ? 78 : 92) * f) + "px 'Chakra Petch',sans-serif";
  g.fillText(T[0], cx, H * (T[3] ? 0.6 : 0.3), W - 56);
  g.fillStyle = '#ffe6a6';
  g.font = '700 ' + Math.round(44 * f) + "px 'Barlow',sans-serif";
  g.fillText(T[1], cx, H * (T[3] ? 0.79 : 0.6), W - 56);
  g.fillStyle = 'rgba(243,230,200,.85)';
  g.font = '600 ' + Math.round(30 * f) + "px 'Barlow',sans-serif";
  g.fillText(T[2], cx, H * (T[3] ? 0.91 : 0.8), W - 56);
  pl.material.map.needsUpdate = true;
}
function lmPanneau(S, P) {
  const D = l3PanneauDims(S.gros),
    c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.round((512 * D.h) / D.w);
  const pl = new THREE.Mesh(
    new THREE.PlaneGeometry(D.w - 0.06, D.h - 0.06),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }) // pas d'ombre sur l'écriture : elle se lit de partout ; la nuit, elle s'assombrit (lmObjets)
  );
  pl.userData.cv = c;
  pl.userData.sg = '';
  pl.position.set(P[0] + Math.sin(P[3]) * 0.085, P[2] + D.y, P[1] + Math.cos(P[3]) * 0.085);
  pl.rotation.y = P[3];
  lmPanneauPeindre(pl, S);
  return pl;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// une place : son chantier (ou son bâtiment), fabriqué pour le sol qu'il y a dessous
// ---------------------------------------------------------------------------------------------------------------------------------------------
function lmChantier(S, etat) {
  const y0 = hAt(S.x, S.z),
    T = L3_T.chantier,
    dy = (lx, lz) => {
      const w = lmMonde(S, lx, lz);
      return Math.round((hAt(w[0], w[1]) - y0) * 100) / 100;
    },
    ctx = { rc: S.rc, gros: S.gros, cad: etat === 'bientot' ? 1 : 0, piq: [] },
    obs = [];
  if (S.cercle) {
    // la Place des trophées : huit socles en cercle, là où aucun chemin ne passe ; le panneau entre deux socles
    ctx.socles = [];
    const libre = a => {
      const w = lmMonde(S, Math.sin(a) * S.R, Math.cos(a) * S.R);
      if (payNearRoad(w[0], w[1], 2.2)) return false;
      for (const B of save.vil) if (!CAT[B.t].pass && Math.hypot(w[0] - B.x, w[1] - B.z) < rOf(B) + 1.6) return false;
      if (typeof PGV !== 'undefined')
        for (const v of PGV.obs) if (Math.hypot(w[0] - v[0], w[1] - v[1]) < v[2] + 1.6) return false;
      return true;
    };
    const pris = [];
    for (let k = 0; k < 8; k++) {
      let a = null;
      for (const d of [0, 0.13, -0.13, 0.26, -0.26])
        if (libre((k / 8) * 6.2832 + 0.39 + d)) {
          a = (k / 8) * 6.2832 + 0.39 + d;
          break;
        }
      if (a === null) continue;
      const lx = Math.sin(a) * S.R,
        lz = Math.cos(a) * S.R;
      ctx.socles.push([lx, lz, dy(lx, lz), a + Math.PI]);
      pris.push(a);
      const w = lmMonde(S, lx, lz);
      obs.push([w[0], w[1], 1.15]);
    }
    let ap = Math.PI;
    for (let k = 0; k < 40; k++) {
      const a = Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.1;
      if (libre(a) && pris.every(p => Math.abs(((a - p + 9.4248) % 6.2832) - 3.1416) > 0.16)) {
        ap = a;
        break;
      }
    }
    const lx = Math.sin(ap) * (S.R + 1.5),
      lz = Math.cos(ap) * (S.R + 1.5);
    ctx.pan = [lx, lz, dy(lx, lz), ap];
    // rien ne pousse autour des socles ni du panneau (l3Arbre, l3Herbe)
    L3.pans = obs.map(o => [o[0], o[1], 3.2]).concat([lmMonde(S, lx, lz).concat(5)]);
  } else {
    const gap = 2 * Math.asin(Math.min(1, 1.7 / S.rc)),
      n = Math.max(6, Math.round(((6.2832 - gap) * S.rc) / 0.76) + 1);
    ctx.pal = [];
    for (let i = 0; i < n; i++) {
      const a = gap / 2 + (i / (n - 1)) * (6.2832 - gap);
      ctx.pal.push(dy(Math.sin(a) * S.rc, Math.cos(a) * S.rc));
    }
    ctx.pan = [0, S.rc + 3, dy(0, S.rc + 3), 0];
    obs.push([S.x, S.z, S.rc + 0.25]);
    // les piquets à fanion : autour de la place, là où il y a du sol libre
    const np = Math.max(6, Math.round((6.2832 * S.R) / T.piquets));
    for (let i = 0; i < np; i++) {
      const a = ((i + 0.5) / np) * 6.2832,
        lx = Math.sin(a) * S.R,
        lz = Math.cos(a) * S.R,
        w = lmMonde(S, lx, lz);
      if (Math.hypot(w[0], w[1]) > RI - 3 || hAt(w[0], w[1]) < -0.3) continue;
      if (payNearRoad(w[0], w[1], 0.8) || payNearRiv(w[0], w[1], 1)) continue;
      if (save.vil.some(B => !CAT[B.t].pass && Math.hypot(w[0] - B.x, w[1] - B.z) < rOf(B) + 1)) continue;
      if (typeof citProche === 'function' && citProche(w[0], w[1], 2)) continue;
      if (l3Plan().some(O => O !== S && !O.cercle && Math.hypot(w[0] - O.x, w[1] - O.z) < O.rc + 3.5)) continue;
      ctx.piq.push([Math.round(lx * 100) / 100, Math.round(lz * 100) / 100, dy(lx, lz)]);
    }
  }
  const sig =
      S.id +
      '|' +
      ctx.cad +
      '|' +
      Math.round(S.x * 10) +
      ',' +
      Math.round(S.z * 10) +
      '|' +
      Math.round(y0 * 10) +
      '|' +
      ctx.piq.length,
    g = new THREE.Group(),
    m = mdlOf('l3.chantier', ctx, 'l3c-' + sig, { cast: true }),
    pl = lmPanneau(S, ctx.pan),
    pw = lmMonde(S, ctx.pan[0], ctx.pan[1]);
  g.add(m);
  g.add(pl);
  return { g, obs, pl, ctx, peints: [pl], pan: { x: pw[0], z: pw[1], y: y0 + ctx.pan[2] + l3PanneauDims(S.gros).y } };
}
function lmBatiment(S) {
  if (typeof l6Batiment === 'function' && l6Ouv(S.id)) return l6Batiment(S); // (lot B) les bâtiments qui s'ouvrent (lobby/batis-monde.js)
  const g = new THREE.Group(),
    y0 = hAt(S.x, S.z),
    m = mdlOf('l3.' + S.id, {}, 'l3b-' + S.id, { cast: true }),
    lab = lobLabel(5.2),
    obs = [],
    M = window.L3_MES && L3_MES[S.id], // (19/12) le Moulin et la Serre refaits (lobby/batis-cel.js) : leurs mesures
    Y = M ? M.lay(1) : null,
    p = Y ? lmMonde(S, 0, Y.zp + 2.5) : lmMonde(S, 0, 5);
  if (M && typeof pksMatiere === 'function' && typeof PKS === 'object' && PKS && PKS.on) pksMatiere(m); // la matière de l'île, comme les autres (lobby/batis-monde.js)
  g.add(m);
  lab.position.set(0, M ? 9 : 7, Y ? Y.zp - 3 : 0); // (au-dessus du perron : lisible en arrivant)
  lab.visible = false;
  g.add(lab);
  if (Y) {
    // le socle rond et son perron, couverts de ronds
    const w = Y.W / 2 + 1.6,
      r = 4;
    for (let x = -w + r; x <= w - r + 0.01; x += r * 1.4)
      for (let z = -w + r; z <= Y.zp - r + 0.01; z += r * 1.4) obs.push(lmMonde(S, x, z).concat(r));
  } else obs.push([S.x, S.z, 3.9]);
  return { g, obs, lab, peints: [], pan: { x: p[0], z: p[1], y: y0 + 2 } };
}
function lmObjets() {
  const R = lmRoot(),
    plan = l3Plan();
  // l'écriture des panneaux s'assombrit la nuit (le nouveau rendu : RN.A.nuit)
  const jour = 1 - 0.38 * Math.min(1, ((typeof RN === 'object' && RN && RN.A && RN.A.nuit) || 0) * 1.5);
  let fab = 0,
    change = false;
  LM.reste = false;
  // (18/12) un bâtiment bâti ou agrandi : le relief refait (son sol à niveau, terraPlan), puis chaque place reposée sur le nouveau sol
  if (typeof l6SolsSig === 'function') {
    const ss = l6SolsSig();
    if (ss !== (LM.solSig || '')) {
      LM.solSig = ss;
      terraPlan();
      terrDraw();
      terrLocks();
      vilGround();
      for (const id in LM.sites) {
        const G = LM.sites[id];
        if (G.S) G.g.position.y = hAt(G.S.x, G.S.z);
      }
    }
  }
  for (const S of plan) {
    const e = l3Etat(S.id),
      sig =
        e +
        '|' +
        Math.round(S.x * 10) +
        ',' +
        Math.round(S.z * 10) +
        (typeof l6Sig === 'function' ? l6Sig(S.id, e) : '');
    let G = LM.sites[S.id];
    // (le livre, lot 5) le Port bâti est dessiné par lobby/expe-monde.js : plus de chantier à sa place
    // (V25.6) l'île vidée : pas de chantier non plus (l3Cache, lobby/bientot.js)
    if ((S.id === 'port' && e === 'bati') || l3Cache(S.id)) {
      if (G) {
        R.remove(G.g);
        lmJeter(G);
        delete LM.sites[S.id];
        change = true;
      }
      continue;
    }
    if (G && G.sig !== sig) {
      R.remove(G.g);
      lmJeter(G);
      G = null;
      delete LM.sites[S.id];
      change = true;
    }
    if (!G) {
      // quatre par passage au plus : pas d'à-coup à l'arrivée sur l'île
      if (fab >= 4) {
        LM.reste = true;
        continue;
      }
      fab++;
      G = LM.sites[S.id] = e === 'bati' ? lmBatiment(S) : lmChantier(S, e);
      G.sig = sig;
      G.S = S;
      G.e = e;
      G.g.position.set(S.x, hAt(S.x, S.z), S.z);
      G.g.rotation.y = S.ry || 0;
      R.add(G.g);
      change = true;
    }
    if (G.pl) {
      lmPanneauPeindre(G.pl, S);
      G.pl.material.color.r = G.pl.material.color.g = G.pl.material.color.b = jour;
    }
    if (G.lab) {
      const n = Math.floor(l3B(S.id).r),
        vu = n >= L3_T[S.id].mini;
      G.lab.visible = vu;
      if (vu) lobText(G.lab, '+' + n + (S.id === 'moulin' ? ' OR' : ' ÉCLATS'), 'à ramasser en passant', '#ffcf5a');
    }
    G.g.visible = Math.hypot(LB.x - S.x, LB.z - S.z) < L3_T.chantier.loin;
  }
  if (change) {
    LM.obs.length = 0;
    for (const id in LM.sites) for (const o of LM.sites[id].obs) LM.obs.push(o);
    for (const b of LM.ban) LM.obs.push([b.x, b.z, 0.7]);
    if (typeof LOBC === 'object') LOBC.tous = LOBC.sans = null;
  }
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// la bannière du crew : un mât devant le Palais, un autre au bord de la Grand-Place ; le drap aux couleurs et au blason du crew
// ---------------------------------------------------------------------------------------------------------------------------------------------
function lmBanPeindre(c) {
  const G = l3Siege(),
    g = c.getContext('2d'),
    W = c.width,
    H = c.height,
    c1 = L3_COULEURS[G.c1][1],
    c2 = L3_COULEURS[G.c2][1];
  g.clearRect(0, 0, W, H);
  g.fillStyle = c1;
  g.fillRect(0, 0, W, H);
  // un galon en haut, une pointe en bas, aux couleurs secondes
  g.fillStyle = c2;
  g.fillRect(0, 0, W, 26);
  g.beginPath();
  g.moveTo(0, H);
  g.lineTo(0, H - 64);
  g.lineTo(W / 2, H - 6);
  g.lineTo(W, H - 64);
  g.lineTo(W, H);
  g.closePath();
  g.fill();
  g.fillRect(0, 0, 10, H);
  g.fillRect(W - 10, 0, 10, H);
  l3BlasonDessin(g, G.bl, W / 2, H * 0.42, W * 0.3, c2, c1);
}
function lmBannieres() {
  const G = l3Siege(),
    B = typeof palaisB === 'function' ? palaisB() : null,
    sig = [G.bl, G.c1, G.c2, B ? Math.round(B.x) + ',' + Math.round(B.z) : ''].join('|');
  if (LM.banSig === sig && LM.ban.length) return;
  const R = lmRoot();
  if (!LM.ban.length) {
    const lieux = [];
    if (B) {
      // devant le Palais, du côté du chemin qui arrive
      const q = PLANG.maison,
        d = Math.hypot(q[2] - B.x, q[3] - B.z) || 1,
        ux = (q[2] - B.x) / d,
        uz = (q[3] - B.z) / d,
        r = rOf(B) + 3;
      lieux.push([B.x + ux * r - uz * 5, B.z + uz * r + ux * 5]);
    }
    // au bord de la Grand-Place, là où il n'y a ni chemin ni banc
    place: for (const dr of [-2.5, 2, 4.5])
      for (let k = 0; k < 24; k++) {
        const a = 2.1 + k * 0.26,
          x = PLANG_PLACE[0] + Math.sin(a) * (PLANG_PLACE[2] + dr),
          z = PLANG_PLACE[1] + Math.cos(a) * (PLANG_PLACE[2] + dr);
        if (payNearRoad(x, z, 1.2)) continue;
        if (typeof PGV !== 'undefined' && PGV.obs.some(v => Math.hypot(x - v[0], z - v[1]) < v[2] + 1.5)) continue;
        if (LM.obs.some(v => Math.hypot(x - v[0], z - v[1]) < v[2] + 1.2)) continue;
        lieux.push([x, z]);
        break place;
      }
    for (const p of lieux) {
      const g = new THREE.Group(),
        c = document.createElement('canvas');
      c.width = 256;
      c.height = 420;
      const drap = new THREE.Mesh(
          new THREE.PlaneGeometry(2.1, 3.45),
          new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide })
        ),
        piv = new THREE.Group();
      g.add(mdlOf('l3.mat', {}, 'l3-mat', { cast: true }));
      piv.position.set(0, 9.86, 0);
      drap.position.set(1.2, -1.76, 0);
      piv.add(drap);
      g.add(piv);
      g.position.set(p[0], hAt(p[0], p[1]), p[1]);
      // le drap face au cœur du village
      g.rotation.y = Math.atan2(PLANG_PLACE[0] - p[0], PLANG_PLACE[1] - p[1] - 30);
      R.add(g);
      LM.ban.push({ g, piv, c, drap, x: p[0], z: p[1], peints: [drap] });
      LM.obs.push([p[0], p[1], 0.7]);
    }
    if (typeof LOBC === 'object') LOBC.tous = LOBC.sans = null;
  }
  for (const b of LM.ban) {
    lmBanPeindre(b.c);
    b.drap.material.map.needsUpdate = true;
  }
  LM.banSig = sig;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// ce qu'on peut toucher (lobby/boucle.js : « Voir ») et ce que fait Action (lobby/outils.js : lobAct)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l3Voir(see) {
  if (!l3On() || !LM.root) return;
  for (const id in LM.sites) {
    const G = LM.sites[id];
    if (!G.g.visible) continue;
    see({ k: 'l3', q: id, id: 'l3' + id + G.e }, G.pan.x, G.pan.z, L3_T.chantier.voir + (G.e === 'bati' ? 1.5 : 0));
  }
  LM.ban.forEach((b, i) => see({ k: 'l3', q: 'ban', id: 'l3ban' + i }, b.x, b.z, 3.2));
}
// [le verbe du bouton Action, l'étiquette]
function l3Etiquette(o) {
  if (o.q === 'ban') return ['Voir', 'La bannière · ' + l3Siege().nom];
  const D = l3Def(o.q),
    e = l3Etat(o.q);
  if (e === 'bati' && typeof l6Ouv === 'function' && l6Ouv(o.q)) return [l6Verbe(o.q), D.n + ' · niv. ' + l3B(o.q).l]; // (lot B)
  if (e === 'bati') return ['Entrer', D.n + ' · niv. ' + l3B(o.q).l + ' · ' + l3TauxTexte(o.q)];
  if (e === 'chantier') return ['Voir', D.n + ' · en chantier'];
  if (e === 'abatir') return ['Voir', D.n + ' · à bâtir'];
  return ['Voir', D.n + ' · Bientôt'];
}
function l3Act(o) {
  if (o.q === 'ban') return batOuvrir('maison', 'siege');
  l3PageOuvrir(o.q);
}
{
  // le doigt posé puis levé sans glisser sur un panneau : comme « Voir »
  const cv = typeof canvas !== 'undefined' ? canvas : null,
    rot = () => document.documentElement.classList.contains('rot'),
    gx = e => (rot() ? e.clientY : e.clientX),
    gy = e => (rot() ? innerWidth - e.clientX : e.clientY);
  let d0 = null;
  if (cv) {
    cv.addEventListener('pointerdown', e => {
      d0 = { id: e.pointerId, x: gx(e), y: gy(e), t: performance.now() };
    });
    cv.addEventListener('pointerup', e => {
      const d = d0;
      d0 = null;
      if (!d || d.id !== e.pointerId || !l3On() || !LM.root || !LB.on || lobOv()) return;
      if (performance.now() - d.t > 380 || Math.hypot(gx(e) - d.x, gy(e) - d.y) > 12) return;
      const T = ath.taille();
      for (const id in LM.sites) {
        const G = LM.sites[id];
        if (G.e === 'bati' || Math.hypot(LB.x - G.pan.x, LB.z - G.pan.z) > 45) continue;
        const D = l3PanneauDims(G.S.gros),
          p = lobProj(G.pan.x, G.pan.y, G.pan.z, T.w, T.h),
          h = lobProj(G.pan.x, G.pan.y + D.h / 2, G.pan.z, T.w, T.h);
        if (p.derriere) continue;
        const dy = Math.max(14, Math.abs(p.sy - h.sy));
        if (Math.abs(gx(e) - p.sx) < (dy * D.w) / D.h + 8 && Math.abs(gy(e) - p.sy) < dy + 8) {
          setTimeout(() => l3PageOuvrir(id), 0);
          return;
        }
      }
    });
  }
}
// ---- sur la carte (lobby/planG.js : planGCarte) : un petit cadenas brun par chantier fermé, une pastille dorée pour le Moulin, bleue pour la Serre
function l3Carte(g, X, Z, k, big) {
  if (!l3On()) return;
  const r = big ? 4.2 : 6;
  g.save();
  for (const S of l3Plan()) {
    if (S.cercle || l3Cache(S.id)) continue;
    const e = l3Etat(S.id),
      a = X(S.x),
      b = Z(S.z);
    g.beginPath();
    g.arc(a, b, r, 0, 7);
    g.fillStyle =
      e === 'bati'
        ? S.id === 'moulin'
          ? '#ffcf5a'
          : S.id === 'port'
            ? '#e8f4ff'
            : S.id === 'serre'
              ? '#6fc8ff'
              : '#e6b65c' // (lot B) un bâtiment ouvert
        : '#5a4636';
    g.fill();
    g.lineWidth = big ? 1 : 1.5;
    g.strokeStyle = '#f3e6c8';
    g.stroke();
    if (e === 'bientot') {
      // le cadenas
      g.fillStyle = '#f3e6c8';
      g.fillRect(a - r * 0.42, b - r * 0.08, r * 0.84, r * 0.6);
      g.beginPath();
      g.arc(a, b - r * 0.1, r * 0.27, Math.PI, 0);
      g.stroke();
    }
  }
  g.restore();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// à chaque image de l'île (lobby/boucle.js) : dt en secondes, t l'heure en secondes
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l3Image(dt, t) {
  l3Noms();
  if (!l3On() || typeof PAY !== 'object' || !PAY || !PAY.root) {
    if (LM.root || L3.plan) l3Eteindre();
    return;
  }
  const now = performance.now();
  if (now - LM.t > 500 || L3.sale || LM.reste) {
    LM.t = now;
    L3.sale = 0;
    l3Pousse();
    if (typeof l6Pousse === 'function') l6Pousse(); // (lot B) le repos, l'œuf, l'entraînement
    lmObjets();
    lmBannieres();
    // on ramasse en passant devant le Moulin et la Serre
    for (const k of L3_OUV) {
      const S = l3Bati(k) && l3Plan().find(O => O.id === k);
      if (S && Math.hypot(LB.x - S.x, LB.z - S.z) < S.rc + L3_T.passe) l3Recolter(k);
    }
    if (typeof l3PageSync === 'function') l3PageSync();
  }
  if (typeof lcImage === 'function') lcImage(dt, t); // (lot C) le gardien des nuages
  if (typeof l6Image === 'function') l6Image(dt, t); // (lot B) les étincelles, la fumée, le phare, les étoiles, le bébé dragon
  // le drap bouge au vent
  for (const b of LM.ban) {
    b.piv.rotation.x = Math.sin(t * 1.3 + b.x) * 0.09;
    b.piv.rotation.z = Math.sin(t * 0.9 + b.z) * 0.035;
  }
}
