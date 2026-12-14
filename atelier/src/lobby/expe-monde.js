// [lobby/expe-monde.js] (le livre, lot 5) Ce qui se VOIT sur l'île : le Port des nuages bâti (à la place de son chantier du lot 3), son quai qui avance au-dessus du vide,
// et le bateau volant : à quai, il part (il se lève, s'éloigne, file vers un des îlots suspendus du rendu), il attend au large près de l'îlot, il revient, il se range au bout
// du quai avec le compagnon sur le pont et l'écriteau « Butin à décharger ». On marche sur l'esplanade et le ponton (LWALK), on ne tombe pas du quai (L5M.obs).
// Tout est posé dans un groupe à soi (L5M.root, dans PAY.root) : le bouton DEV du lot éteint tout d'un coup (l5Eteindre). Appelé à chaque image par lobby/boucle.js (l5Image).
const L5M = {
  root: null,
  port: null,
  sig: '',
  bat: null,
  comp: null,
  compE: '',
  lab: null,
  b2: null, // (V22.22) le deuxième bateau (Port de niveau L5_T.bateau.deux) : { bat, comp, compE, lab, labTxt }
  obs: [],
  marche: null,
  t: 0,
  q: null
};
function l5Root() {
  if (L5M.root && L5M.root.parent === PAY.root) return L5M.root;
  l5Vide();
  L5M.root = new THREE.Group();
  PAY.root.add(L5M.root);
  return L5M.root;
}
function l5Vide() {
  if (L5M.root && L5M.root.parent) L5M.root.parent.remove(L5M.root);
  L5M.root = L5M.port = L5M.bat = L5M.comp = L5M.lab = L5M.q = L5M.b2 = L5M.labQ = null;
  L5M.voile = undefined;
  L5M.sig = L5M.compE = '';
  if (L5M.marche) {
    const i = LWALK.indexOf(L5M.marche);
    if (i >= 0) LWALK.splice(i, 1);
    L5M.marche = null;
  }
  if (L5M.obs.length) {
    L5M.obs.length = 0;
    if (typeof LOBC === 'object') LOBC.tous = LOBC.sans = null;
  }
}
function l5Eteindre() {
  l5Vide();
  if (typeof l5PageFermer === 'function') l5PageFermer();
}
// ---- la géométrie du Port pour sa place : la longueur du quai (il dépasse le bord de l'île de L5_T.quai.vide), le sol sous chaque paire de pieux
function l5Geo(S) {
  const Q = L5_T.quai,
    y0 = hAt(S.x, S.z),
    z0 = -6.8,
    dehors = lz => {
      const w = lmMonde(S, 0, lz);
      return Math.hypot(w[0], w[1]) > RI - 3;
    };
  let bord = Q.maxi;
  for (let d = 0; d < Q.maxi; d += 1)
    if (dehors(z0 - d)) {
      bord = d;
      break;
    }
  const L = Math.round(Math.max(Q.mini, Math.min(Q.maxi, bord + Q.vide))),
    pil = [];
  for (let z = z0 - 1.6; z > z0 - L + 0.8; z -= 4) {
    const w = lmMonde(S, 0, z);
    pil.push([Math.round(z * 10) / 10, dehors(z) ? null : Math.round((hAt(w[0], w[1]) - y0) * 10) / 10]);
  }
  return { L, pil, y0, z0, z1: z0 - L };
}
// le point d'amarrage (monde) : au bout du quai, le bateau flotte au-dessus du vide, la proue vers le large
function l5Quai() {
  const q = L5M.q;
  if (!q) return undefined;
  return { x: q.dock[0], y: q.dock[1], z: q.dock[2] };
}
// là où Zéphyr répare les voiles (lobby/perso-monde.js : pmPoste) : sur le ponton, près du départ, tourné vers le bateau
function l5Poste() {
  const q = L5M.q;
  if (!q) return null;
  const w = lmMonde(q.S, -1.3, q.z0 - 5);
  return { x: w[0], z: w[1], vx: q.dock[0], vz: q.dock[2] };
}
// ---- l'îlot où va le bateau : un des îlots suspendus du rendu (RNF.pos), du plus proche du Port (îlot 1) au plus lointain (îlot 6)
function l5Cible(i) {
  const q = L5M.q,
    S = q.S;
  let L = typeof RNF === 'object' && RNF && Array.isArray(RNF.pos) && RNF.pos.length >= 8 ? RNF.pos.slice() : null;
  if (L) {
    L.sort((a, b) => Math.hypot(a[0] - S.x, a[2] - S.z) - Math.hypot(b[0] - S.x, b[2] - S.z));
    const P = L[[0, 1, 2, 4, 6, 8][i] % L.length];
    return { x: P[0], y: P[1], z: P[2], R: P[3] };
  }
  // sans la féerie du rendu : un point au large, dans la direction du Port
  const a = Math.atan2(S.x, S.z) + (i - 2.5) * 0.3,
    d = RI + 160 + i * 70;
  return { x: Math.sin(a) * d, y: 70 + i * 22, z: Math.cos(a) * d, R: 50 };
}
// le chemin du vol (une courbe) : du quai au large, puis jusqu'à l'îlot (le bateau s'arrête à côté de lui, du côté de l'île)
// (V22.22) D : l'amarrage du bateau (le premier par défaut) ; k : le deuxième bateau attend un peu à côté du premier, au large
function l5Chemin(i, D, k) {
  const q = L5M.q,
    C = l5Cible(i);
  D = D || q.dock;
  const ox = q.out[0],
    oz = q.out[1];
  let vx = D[0] - C.x,
    vz = D[2] - C.z;
  const n = Math.hypot(vx, vz) || 1;
  vx /= n;
  vz /= n;
  const d = k ? L5_T.bateau.cote * 1.5 : 0,
    T = [C.x + vx * (C.R * 1.3 + 18) - vz * d, C.y + 16, C.z + vz * (C.R * 1.3 + 18) + vx * d];
  return [D, [D[0] + ox * 45, D[1] + 14, D[2] + oz * 45], [T[0] + vx * 70, T[1] + 18, T[2] + vz * 70], T];
}
const l5Bez = (P, u) => {
  const v = 1 - u,
    a = v * v * v,
    b = 3 * v * v * u,
    c = 3 * v * u * u,
    d = u * u * u;
  return [0, 1, 2].map(k => a * P[0][k] + b * P[1][k] + c * P[2][k] + d * P[3][k]);
};
// où est le bateau maintenant : { p: [x, y, z], yaw, pitch, quai: à quai }
// (V22.22) n : le bateau (0 : la sortie `ex`, à l'amarrage du bout du quai ; 1 : la sortie `ex2`, amarré à côté, L5_T.bateau.cote) ; sans n : le premier, comme avant
function l5Bateau(t, n) {
  const q = L5M.q,
    s = l5S(),
    x = n === 1 ? s.ex2 || null : n === 0 ? s.ex || null : l5Ex(),
    D = n === 1 ? q.dock2 : q.dock,
    flotte = Math.sin(t * 1.1) * 0.18,
    aQuai = { p: [D[0], D[1] + flotte, D[2]], yaw: Math.atan2(q.out[0], q.out[1]), pitch: 0, quai: 1 };
  if (!x) return aQuai;
  const now = Date.now(),
    tout = x.fin - x.dep,
    vol = Math.min(L5_T.bateau.vol * 1000, tout * 0.3);
  if (now >= x.fin) return aQuai;
  const P = l5Chemin(x.i, D, n === 1),
    lisse = u => u * u * (3 - 2 * u);
  let u,
    retour = false;
  if (now < x.dep + vol) u = lisse((now - x.dep) / vol);
  else if (now > x.fin - vol) {
    u = lisse((x.fin - now) / vol);
    retour = true;
  } else {
    // au large, près de l'îlot : il se balance, la proue tournée vers l'île
    const T = P[3];
    return {
      p: [T[0], T[1] + Math.sin(t * 0.7) * 0.8, T[2]],
      yaw: Math.atan2(D[0] - T[0], D[2] - T[2]) + Math.sin(t * 0.2) * 0.25,
      pitch: 0,
      quai: 0
    };
  }
  const p = l5Bez(P, u),
    p2 = l5Bez(P, Math.min(1, u + 0.01)),
    p1 = l5Bez(P, Math.max(0, u - 0.01));
  let dx = p2[0] - p1[0],
    dy = p2[1] - p1[1],
    dz = p2[2] - p1[2];
  if (retour) {
    dx = -dx;
    dy = -dy;
    dz = -dz;
  }
  // tout près du quai, la proue reste vers le large (il recule doucement en se rangeant)
  const yaw = Math.hypot(dx, dz) > 1e-4 ? Math.atan2(dx, dz) : aQuai.yaw,
    pres = Math.min(1, u * 6),
    ya = aQuai.yaw + Math.atan2(Math.sin(yaw - aQuai.yaw), Math.cos(yaw - aQuai.yaw)) * pres;
  return { p, yaw: ya, pitch: -Math.atan2(dy, Math.hypot(dx, dz) || 1) * 0.5 * pres, quai: 0 };
}
// ---- poser le Port, le bateau, le marchepied
function l5Objets() {
  const S = l3Site('port');
  if (!S) return;
  const R = l5Root(),
    niv = l5Niv(),
    sig = niv + '|' + Math.round(S.x * 10) + ',' + Math.round(S.z * 10) + '|' + Math.round(RI);
  if (L5M.sig !== sig) {
    if (L5M.port) R.remove(L5M.port);
    const G = l5Geo(S),
      g = mdlOf(
        'l5.port',
        { L: G.L, pil: G.pil, niv },
        'l5p-' + G.L + '-' + niv + '-' + G.pil.map(p => p[1]).join(','),
        { cast: true }
      );
    g.position.set(S.x, G.y0, S.z);
    g.rotation.y = S.ry || 0;
    R.add(g);
    L5M.port = g;
    L5M.sig = sig;
    const dockL = lmMonde(S, 0, G.z1 - 5.2),
      ow = lmMonde(S, 0, -1);
    L5M.q = {
      S,
      y0: G.y0,
      z0: G.z0,
      z1: G.z1,
      L: G.L,
      dock: [dockL[0], G.y0 + L5_DECK + L5_T.bateau.haut - 1.4, dockL[1]],
      // (V22.22) le deuxième bateau, à côté du premier, le long du bout du quai
      dock2: (w => [w[0], G.y0 + L5_DECK + L5_T.bateau.haut - 1.4, w[1]])(lmMonde(S, L5_T.bateau.cote, G.z1 - 5.2)),
      out: [ow[0] - S.x, ow[1] - S.z]
    };
    // on marche sur l'esplanade et sur le ponton
    const c = Math.cos(S.ry || 0),
      s = Math.sin(S.ry || 0),
      y0 = G.y0,
      z0 = G.z0,
      z1 = G.z1;
    if (L5M.marche) {
      const i = LWALK.indexOf(L5M.marche);
      if (i >= 0) LWALK.splice(i, 1);
    }
    L5M.marche = {
      f: (x, z) => {
        const dx = x - S.x,
          dz = z - S.z,
          lx = dx * c - dz * s,
          lz = dx * s + dz * c;
        if (Math.abs(lx) < 2.25 && lz < z0 + 1.6 && lz > z1 - 0.2) return y0 + L5_DECK + 0.15;
        if (Math.abs(lx) < 1.7 && lz < z0 + 1.7 && lz >= z0 - 0.5) return y0 + 0.8;
        if (lx * lx + lz * lz < 7.4 * 7.4) return y0 + 0.37;
        return -1e9;
      }
    };
    // des bornes invisibles le long du quai, au bout, autour de la capitainerie et des tonneaux
    L5M.obs.length = 0;
    const borne = (lx, lz, r) => L5M.obs.push(lmMonde(S, lx, lz).concat(r));
    for (let z = z0 - 1; z > z1; z -= 0.9) {
      borne(2.6, z, 0.4);
      borne(-2.6, z, 0.4);
    }
    for (let x = -2.4; x <= 2.4; x += 0.8) borne(x, z1 - 0.5, 0.4);
    borne(-4.4, 2.2, 2.7);
    borne(3.3, 4.9, 1.2);
    borne(5.1, 1.9, 1.1);
    if (niv >= 4) borne(3.6, -5.4, 1.1);
    if (typeof LOBC === 'object') LOBC.tous = LOBC.sans = null;
  }
  if (L5M.marche && LWALK.indexOf(L5M.marche) < 0) LWALK.push(L5M.marche);
  // (lot A) après le chapitre 3, le bateau porte la voile de Zéphyr
  const voile = typeof qsVoile === 'function' ? qsVoile() : '';
  if (L5M.bat && L5M.voile !== voile) {
    L5M.bat.remove(L5M.bat.children[0]);
    L5M.bat.add(mdlOf('l5.bateau', { voile }, 'l5b' + voile, { cast: true }));
    L5M.bat.children.unshift(L5M.bat.children.pop());
    L5M.voile = voile;
  }
  if (!L5M.bat) {
    L5M.bat = new THREE.Group();
    L5M.bat.rotation.order = 'YXZ';
    L5M.bat.add(mdlOf('l5.bateau', { voile }, 'l5b' + voile, { cast: true }));
    L5M.voile = voile;
    L5M.lab = lobLabel(5.6);
    L5M.lab.position.set(0, 10.2, 0);
    L5M.lab.visible = false;
    L5M.bat.add(L5M.lab);
    R.add(L5M.bat);
  }
  // (V22.22) le deuxième bateau, au Port de niveau L5_T.bateau.deux : son propre groupe, sa sortie `ex2`, son compagnon
  if (l5NbBat() > 1) {
    if (!L5M.b2) {
      const g = new THREE.Group();
      g.rotation.order = 'YXZ';
      g.add(mdlOf('l5.bateau', {}, 'l5b', { cast: true }));
      const lab = lobLabel(5.6);
      lab.position.set(0, 10.2, 0);
      lab.visible = false;
      g.add(lab);
      R.add(g);
      L5M.b2 = { bat: g, comp: null, compE: '', lab, labTxt: '' };
    }
    const o = L5M.b2,
      x2 = l5S().ex2,
      e2 = x2 ? x2.e : '';
    if (o.compE !== e2) {
      if (o.comp) o.bat.remove(o.comp);
      o.comp = null;
      if (e2) {
        o.comp = mdlOf('hero.avatar', avCtx(e2, e2), avKey(e2, e2), { cast: false });
        o.comp.position.set(0, 1.92, -1.6);
        o.bat.add(o.comp);
      }
      o.compE = e2;
    }
  } else if (L5M.b2) {
    R.remove(L5M.b2.bat);
    L5M.b2 = null;
  }
  // le compagnon sur le pont (le premier bateau : la sortie `ex` ; avec un seul bateau, c'est la même que l5Ex)
  const x = l5NbBat() > 1 ? l5S().ex : l5Ex(),
    e = x ? x.e : '';
  if (L5M.compE !== e) {
    if (L5M.comp) L5M.bat.remove(L5M.comp);
    L5M.comp = null;
    if (e) {
      L5M.comp = mdlOf('hero.avatar', avCtx(e, e), avKey(e, e), { cast: false });
      L5M.comp.position.set(0, 1.92, -1.6);
      L5M.bat.add(L5M.comp);
    }
    L5M.compE = e;
  }
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// ce qu'on peut toucher (lobby/boucle.js : « Voir ») et ce que fait Action (lobby/outils.js : lobAct)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l5Voir(see) {
  if (!l5On() || !l5Bati() || !L5M.q) return;
  const q = L5M.q,
    a = lmMonde(q.S, 0, q.z0 + 0.5),
    b = lmMonde(q.S, 0, q.z1 + 1.5);
  see({ k: 'l5', q: 'port', id: 'l5port' + (l5Rentre() ? 'r' : '') }, a[0], a[1], L5_T.bateau.voir);
  see({ k: 'l5', q: 'bout', id: 'l5bout' + (l5Rentre() ? 'r' : '') }, b[0], b[1], L5_T.bateau.voir - 2);
}
function l5Etiquette(o) {
  const x = l5Ex();
  if (x && l5Rentre()) return ['Décharger', 'Le butin de ' + l4CompNom(x.e) + ' · ' + l5Ilot(x.i).n];
  if (x) return ['Entrer', 'Port des nuages · ' + l4CompNom(x.e) + ' rentre dans ' + l5Reste(x.fin)];
  return ['Entrer', 'Port des nuages · niv. ' + l5Niv() + ' · le bateau est à quai'];
}
function l5Act(o) {
  l5PageOuvrir();
}
// ---- sur la carte (lobby/planG.js) : une petite voile au bout du quai, dorée quand le butin attend
function l5Carte(g, X, Z, k, big) {
  if (!l5On() || !l5Bati() || !L5M.q) return;
  const D = L5M.q.dock,
    a = X(D[0]),
    b = Z(D[2]),
    r = big ? 4 : 5.5;
  g.save();
  g.fillStyle = l5Rentre() ? '#ffcf5a' : l5Ex() ? 'rgba(243,230,200,0.45)' : '#f3e6c8';
  g.strokeStyle = '#4f86c6';
  g.lineWidth = big ? 1 : 1.5;
  g.beginPath();
  g.moveTo(a, b - r * 1.3);
  g.lineTo(a + r, b + r * 0.5);
  g.lineTo(a - r * 0.4, b + r * 0.5);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// à chaque image de l'île (lobby/boucle.js) : dt en secondes, t l'heure en secondes
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l5Image(dt, t) {
  if (!l5On() || !l5Bati() || typeof PAY !== 'object' || !PAY || !PAY.root) {
    if (L5M.root) l5Eteindre();
    if (l5On()) {
      const now = performance.now();
      if (now - L5M.t > 500) {
        L5M.t = now;
        l5Pousse();
      }
    }
    return;
  }
  const now = performance.now();
  if (now - L5M.t > 500 || L5.sale) {
    L5M.t = now;
    L5.sale = 0;
    l5Pousse();
    l5Objets();
    if (typeof l5PageSync === 'function') l5PageSync();
  }
  if (!L5M.bat || !L5M.q) return;
  const deux = !!L5M.b2,
    B = l5Bateau(t, deux ? 0 : undefined),
    g = L5M.bat;
  if (deux) l5Bateau2(t);
  g.position.set(B.p[0], B.p[1], B.p[2]);
  g.rotation.y = B.yaw;
  g.rotation.x = B.pitch;
  g.rotation.z = B.quai ? Math.sin(t * 0.8) * 0.03 : Math.sin(t * 0.6) * 0.06;
  g.visible = Math.hypot(LB.x - B.p[0], LB.z - B.p[2]) < L5_T.bateau.loin;
  K.pose(g.children[0], t, 0, 1);
  if (L5M.port) K.pose(L5M.port, t, 0, 1);
  // (lot A) pas encore de bateau (le chapitre 3 le donne) : le quai attend, avec sa bulle
  const sans = typeof qsSansBateau === 'function' && qsSansBateau();
  if (sans) g.visible = false;
  if (sans && !L5M.labQ) {
    L5M.labQ = lobLabel(5.6);
    lobText(L5M.labQ, 'Il manque un bateau…', 'le chapitre 3 de l’histoire', '#f3e6c8');
    l5Root().add(L5M.labQ);
  }
  if (L5M.labQ) {
    L5M.labQ.visible = sans && Math.hypot(LB.x - B.p[0], LB.z - B.p[2]) < 90;
    L5M.labQ.position.set(B.p[0], B.p[1] + 4.5, B.p[2]);
  }
  const r = deux ? !!(l5S().ex && Date.now() >= l5S().ex.fin) : l5Rentre();
  L5M.lab.visible = r && Math.hypot(LB.x - B.p[0], LB.z - B.p[2]) < 90;
  if (L5M.lab.visible && L5M.labTxt !== 'r') {
    lobText(L5M.lab, 'BUTIN À DÉCHARGER', 'touche le Port', '#ffcf5a');
    L5M.labTxt = 'r';
  }
  if (!r) L5M.labTxt = '';
}

// (V22.22) le deuxième bateau à chaque image : comme le premier, avec sa sortie `ex2` et son amarrage (q.dock2)
function l5Bateau2(t) {
  const o = L5M.b2,
    B = l5Bateau(t, 1),
    g = o.bat,
    x = l5S().ex2;
  g.position.set(B.p[0], B.p[1], B.p[2]);
  g.rotation.y = B.yaw;
  g.rotation.x = B.pitch;
  g.rotation.z = B.quai ? Math.sin(t * 0.8 + 1.3) * 0.03 : Math.sin(t * 0.6 + 1.3) * 0.06;
  g.visible = Math.hypot(LB.x - B.p[0], LB.z - B.p[2]) < L5_T.bateau.loin;
  K.pose(g.children[0], t + 0.7, 0, 1);
  const r = !!(x && Date.now() >= x.fin);
  o.lab.visible = r && Math.hypot(LB.x - B.p[0], LB.z - B.p[2]) < 90;
  if (o.lab.visible && o.labTxt !== 'r') {
    lobText(o.lab, 'BUTIN À DÉCHARGER', 'touche le Port', '#ffcf5a');
    o.labTxt = 'r';
  }
  if (!r) o.labTxt = '';
}
