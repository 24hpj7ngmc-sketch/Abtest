// [lobby/quetes-monde.js] (le livre, lot 2) Ce qui se VOIT sur l'île : la marque au-dessus de celui qui propose une quête, le visiteur qui arrive à pied par le bord, les gardes qui le
// chassent, les objets des suites (l'œuf, la tente, la bannière, le bureau, les champignons, les fleurs, l'arbre, l'eau qui brille, le bébé dragon de la place), les objets à trouver
// (outils, braises, écailles : un rai de lumière les signale), le vieux gardien, le brasero (froid, rebâti, allumé), Roc, le nid et la mère dragon.
// Tout est posé dans un groupe à soi (QM.root, dans PAY.root) : le bouton DEV du lot éteint tout d'un coup (qtEteindre). Les modèles : lobby/quetes-modeles.js.
// Appelé à chaque image par lobby/boucle.js (qtImage), qui demande aussi ce qu'on peut toucher (qtVoir) ; les ronds de collision : QM.obs (lobby/boucle.js : lobCercles).
const QM = { root: null, obj: {}, act: {}, obs: [], t: 0, sig: '', sp: [], trait: [] };
const QM_MERE = 1.4; // la taille de la mère dragon (le modèle du ciel fait 18 m)
function qmRoot() {
  if (QM.root && QM.root.parent === PAY.root) return QM.root;
  qmVide();
  QM.root = new THREE.Group();
  PAY.root.add(QM.root);
  return QM.root;
}
function qmVide() {
  if (QM.root && QM.root.parent) QM.root.parent.remove(QM.root);
  QM.root = null;
  QM.obj = {};
  QM.act = {};
  QM.obs.length = 0;
  QM.sp.length = 0;
  QM.trait.length = 0;
  QM.sig = '';
  QQ.vis = null;
}
// le lot éteint (bouton DEV, remise à zéro, on quitte l'île d'essai) : plus rien du lot à l'écran
function qtEteindre() {
  qmVide();
  if (typeof QS === 'object') QS.ep = QS.bat = null; // (lot A) l'épave et le bateau en vol étaient dans la même racine
  if (typeof qtJournalFermer === 'function') qtJournalFermer();
  if (typeof PAY === 'object' && PAY)
    for (const N of PAY.pnj || []) {
      delete N.qd;
      if (N.em && N.emK && N.emK[0] === 'q') N.em.visible = false;
    }
}
// un halo de lumière (la texture du lot 1)
function qmHalo(c, sx, sy) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: vieFeteHaloTex(),
      color: c,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  sp.scale.set(sx, sy === undefined ? sx : sy, 1);
  sp.userData.rnSans = 1;
  return sp;
}
// ---- les marques de quête au-dessus des têtes (lobby/vie-pnj.js : vieMarqueTex passe la main pour les clés « q… »)
// qnew : « ! » doré (il propose une quête) · qcours : « … » gris (tu la fais) · qfin : « ? » vert (reviens le voir) · qcible : une enveloppe bleue (c'est lui qu'il faut aller voir)
function qtMarqueTex(k) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d'),
    C = CHARTE.C,
    fond = { qnew: C.jaune, qcours: 'rgba(60,70,80,.92)', qfin: C.vert, qcible: '#4a9af0' }[k] || C.jaune,
    encre = k === 'qcours' ? C.texte : C.encre;
  c.lineCap = c.lineJoin = 'round';
  // une bulle ronde et sa pointe
  c.fillStyle = C.encre;
  c.beginPath();
  c.arc(32, 28, 26, 0, 7);
  c.fill();
  c.beginPath();
  c.moveTo(22, 48);
  c.lineTo(32, 63);
  c.lineTo(42, 48);
  c.fill();
  c.fillStyle = fond;
  c.beginPath();
  c.arc(32, 28, 22.5, 0, 7);
  c.fill();
  c.beginPath();
  c.moveTo(25, 46);
  c.lineTo(32, 57);
  c.lineTo(39, 46);
  c.fill();
  c.fillStyle = c.strokeStyle = encre;
  if (k === 'qcours') {
    for (const x of [20, 32, 44]) {
      c.beginPath();
      c.arc(x, 28, 4.2, 0, 7);
      c.fill();
    }
  } else if (k === 'qcible') {
    c.lineWidth = 3.4;
    c.strokeRect(17, 18, 30, 21);
    c.beginPath();
    c.moveTo(17, 18);
    c.lineTo(32, 31);
    c.lineTo(47, 18);
    c.stroke();
  } else if (k === 'qfin') {
    c.lineWidth = 6.5;
    c.beginPath();
    c.arc(32, 21, 9, Math.PI * 1.05, Math.PI * 2.45);
    c.lineTo(32, 33);
    c.stroke();
    c.beginPath();
    c.arc(32, 42, 4, 0, 7);
    c.fill();
  } else {
    c.beginPath();
    c.moveTo(26.5, 10);
    c.lineTo(37.5, 10);
    c.lineTo(35, 33);
    c.lineTo(29, 33);
    c.fill();
    c.beginPath();
    c.arc(32, 41.5, 4.4, 0, 7);
    c.fill();
  }
  return new THREE.CanvasTexture(cv);
}
// ---- les lieux
// une place libre autour de (x, z) : on tourne et on s'écarte jusqu'à trouver
function qmPlace(x, z, r) {
  for (let k = 0; k < 18; k++) {
    const a = k * 2.4,
      d = k * 0.9,
      px = x + Math.sin(a) * d,
      pz = z + Math.cos(a) * d;
    if (qtLibre(px, pz, r)) return { x: px, z: pz };
  }
  return { x, z };
}
// 'place' : la Grand-Place (là où le village fait la fête), chaque sorte d'objet à son coin · 'bord' : là où le visiteur est arrivé · 'brasero', 'taniere' : l'histoire
function qtLieu(k, quoi) {
  if (k === 'brasero' || k === 'taniere') return qtChapLieu(k);
  if (k === 'bord') {
    const v = qtVis(),
      b = v && Number.isFinite(v.bx) ? { x: v.bx, z: v.bz } : QM.bord || { x: 0, z: RI - 12 },
      d = Math.hypot(b.x, b.z) || 1,
      r = Math.max(0, d - 9);
    return qmPlace((b.x / d) * r, (b.z / d) * r, quoi === 'vis' ? 1 : 3);
  }
  const P = vieFeteLieu(),
    R = P.ronde + 3.5,
    a = { oeuf: 0.7, banniere: 2.3, arbre: 3.9, vis: 5.3, fusee: 1.5, lueur: 0 }[quoi];
  if (a === undefined || quoi === 'lueur') return { x: P.x, z: P.z, R: P.ronde };
  return qmPlace(P.x + Math.sin(a) * R, P.z + Math.cos(a) * R, quoi === 'vis' ? 1 : 2);
}
// ---- les objets : ce qu'il faut à l'écran d'après la sauvegarde (deux fois par seconde), fabriqué ou ôté au besoin
const QM_R = { oeuf: 1.1, tente: 1.9, banniere: 0.7, bureau: 1.2, champis: 1.0, brasero: 2.5, arbre: 0.6 };
function qmVoulus() {
  const s = qtS(),
    L = [],
    C = qtChapPorteur(),
    now = Date.now(),
    T = QT_T.choix;
  // l'histoire : le brasero (toujours là : froid, rebâti, allumé), le nid
  const bl = qtChapLieu('brasero'),
    cine = QQ.cine && performance.now() - QQ.cine.t < 12000 ? QQ.cine : null;
  L.push({
    id: 'brasero',
    m: 'brasero',
    e: s.ch.fini[1] ? 2 : C && C.ch === 1 && C.e >= 3 ? 1 : 0,
    x: bl.x,
    z: bl.z,
    r: QM_R.brasero
  });
  if ((C && C.ch === 2) || s.ch.fini[2] || (cine && cine.quoi === 'mere')) {
    const t = qtChapLieu('taniere');
    L.push({ id: 'nid', m: 'nid', x: t.x, z: t.z });
  }
  // les objets à trouver
  for (const H of qtPorteurs()) {
    const E = qtEtape(H);
    if (!E || E.t !== 'trouver') continue;
    const pts = H.ch ? qtChapPts(H, E) : H.o.pts || [];
    pts.forEach((q, i) => {
      if (q[2] || (E.piste && i !== (H.n || 0))) return;
      L.push({
        id: 'pt' + (H.u || 'c' + H.ch) + '-' + H.e + '-' + i,
        m: E.objet || 'outil',
        g: i,
        x: q[0],
        z: q[1],
        rai: E.objet === 'outil' || !E.objet ? 0xfff1b8 : E.objet === 'ecaille' ? 0xffd45a : 0xff8a3a,
        ry: i * 2.1
      });
    });
  }
  if (typeof qsVoulus === 'function') qsVoulus(L, C); // (lot A) l'épave, les planches, Cœur-de-Braise, les souvenirs des compagnons
  // les suites des visiteurs
  let chg = false;
  for (const f of s.fx) {
    if (f.k === 'objet' || f.k === 'arbre') {
      const m = f.k === 'arbre' ? 'arbre' : f.m;
      if (!Number.isFinite(f.x)) {
        const p = qtLieu(f.lieu || 'place', m);
        f.x = Math.round(p.x * 10) / 10;
        f.z = Math.round(p.z * 10) / 10;
        chg = true;
      }
      if (m === 'lueur') L.push({ id: 'lueur', lueur: 1, x: f.x, z: f.z });
      else {
        const h = (now - (f.t0 || now)) / 3.6e6,
          g = m === 'arbre' ? (h < T.pousse[0] ? 0 : h < T.pousse[1] ? 1 : 2) : 0;
        L.push({
          id: 'fx-' + m,
          m,
          g,
          x: f.x,
          z: f.z,
          r: m === 'arbre' && g < 2 ? 0 : QM_R[m],
          ry: Math.atan2(-f.x, -f.z) + (m === 'tente' ? Math.PI : 0)
        });
      }
    } else if (f.k === 'fleurs') {
      // des touffes un peu partout dans le village : devant chaque bâtiment, puis autour de la place (toujours aux mêmes endroits)
      const P = vieFeteLieu(),
        Bs = save.vil.filter(B => CAT[B.t].up);
      for (let i = 0; i < f.n; i++) {
        const B = Bs.length ? Bs[i % Bs.length] : null,
          a = hsh(f.g + i, 3) * 6.2832,
          r = B ? rOf(B) + 1.5 + hsh(f.g + i, 4) * 5 : 4 + hsh(f.g + i, 4) * 14,
          x = (B ? B.x : P.x) + Math.sin(a) * r,
          z = (B ? B.z : P.z) + Math.cos(a) * r;
        if (Math.hypot(x, z) < RI - 5 && hAt(x, z) > 0)
          L.push({ id: 'fl' + i, m: 'fleurs', g: i % 6, x, z, ry: a, sc: 0.9 + hsh(f.g + i, 5) * 0.8 });
      }
    }
  }
  if (chg) persist();
  return L;
}
function qmObjets() {
  const R = qmRoot(),
    L = qmVoulus(),
    vus = new Set();
  QM.obs.length = 0;
  for (const o of L) {
    const sig = [o.m || 'lueur', o.e || 0, o.g || 0, Math.round(o.x * 10), Math.round(o.z * 10)].join('|');
    let G = QM.obj[o.id];
    vus.add(o.id);
    if (G && G.sig !== sig) {
      R.remove(G.g);
      G = null;
    }
    if (!G) {
      const g = new THREE.Group();
      G = QM.obj[o.id] = { g, sig, o, m: null, halos: [] };
      if (o.lueur) {
        // l'eau du village brille : une nappe turquoise et des lucioles qui montent
        const n = qmHalo(0x2fd8c8, 30, 7);
        n.position.y = 1.6;
        g.add(n);
        G.halos.push(n);
        for (let i = 0; i < 14; i++) {
          const h = qmHalo(i % 3 ? 0x7ff3e0 : 0xc8fff0, 0.7);
          h.userData.i = i;
          g.add(h);
          G.halos.push(h);
        }
      } else {
        const ctx = { m: o.m };
        if (o.e) ctx.e = o.e;
        if (o.g) ctx.g = o.g;
        G.m = mdlOf('qt.objet', ctx, o.m + (o.e || 0) + '-' + (o.g || 0), { cast: o.m !== 'fleurs' });
        if (o.sc) G.m.scale.setScalar(o.sc);
        G.m.rotation.y = o.ry || 0;
        g.add(G.m);
        if (o.rai) {
          // un rai de lumière : on le voit de loin
          const h = qmHalo(o.rai, 1.3, 9);
          h.position.y = 4.4;
          g.add(h);
          G.halos.push(h);
          const p = qmHalo(o.rai, 2.6);
          p.position.y = 0.5;
          g.add(p);
          G.halos.push(p);
        } else if (o.m === 'brasero' && o.e === 2) {
          const h = qmHalo(0xff9a3a, 13);
          h.position.y = 4.2;
          g.add(h);
          G.halos.push(h);
        } else if (o.m === 'oeuf') {
          const h = qmHalo(0xc48ae6, 4.5);
          h.position.y = 1.1;
          g.add(h);
          G.halos.push(h);
        }
      }
      g.position.set(o.x, hAt(o.x, o.z), o.z);
      R.add(g);
    }
    if (o.r) QM.obs.push([o.x, o.z, o.r]);
  }
  for (const id in QM.obj)
    if (!vus.has(id)) {
      R.remove(QM.obj[id].g);
      delete QM.obj[id];
    }
  if (typeof LOBC === 'object') LOBC.tous = LOBC.sans = null;
}
// à chaque image : les objets bougent un peu (la flamme, l'œuf, les halos)
function qmObjetsImage(t, now) {
  for (const id in QM.obj) {
    const G = QM.obj[id],
      d = Math.hypot(LB.x - G.o.x, LB.z - G.o.z);
    G.g.visible = d < (G.o.rai || G.o.m === 'brasero' || G.o.lueur ? 260 : G.o.m === 'fleurs' ? 70 : 170);
    if (!G.g.visible) continue;
    if (G.m && G.m.userData.nodes && d < 120) K.pose(G.m, t, G.o.x, 1);
    if (G.o.lueur)
      G.halos.forEach((h, k) => {
        if (!k) return void (h.material.opacity = 0.32 + 0.1 * Math.sin(t * 1.3));
        const i = h.userData.i,
          u = (t * 0.22 + i * 0.137) % 1,
          a = i * 2.4 + t * 0.2,
          r = 2 + ((i * 5) % 9);
        h.position.set(Math.sin(a) * r, 0.3 + u * 5, Math.cos(a) * r);
        h.material.opacity = Math.sin(u * Math.PI) * 0.9;
      });
    else if (G.o.rai) {
      G.halos[0].material.opacity = 0.42 + 0.2 * Math.sin(t * 3 + G.o.x);
      G.halos[1].material.opacity = 0.5 + 0.3 * Math.sin(t * 4 + G.o.z);
    } else if (G.o.m === 'brasero' && G.o.e === 2) {
      // elle vient d'être allumée : la flamme grandit
      const c = QQ.cine && QQ.cine.quoi === 'brasero' ? Math.min(1, (now - QQ.cine.t) / 2600) : 1,
        f = G.m.userData.nodes.flamme;
      if (f) f.scale.multiplyScalar(0.05 + 0.95 * c * c);
      G.halos[0].material.opacity = (0.5 + 0.12 * Math.sin(t * 9) + 0.08 * Math.sin(t * 23)) * c;
      G.halos[0].scale.setScalar(13 * (0.3 + 0.7 * c));
    } else if (G.o.m === 'oeuf') G.halos[0].material.opacity = 0.35 + 0.25 * Math.sin(t * 2.2);
  }
}
// ---- les personnages du lot : { g, x, y, z, ry, w, ph, … } ; ils marchent tout droit en contournant les bâtiments
function qmActeur(id, cle, fab, x, z) {
  let A = QM.act[id];
  if (A && A.cle === cle) return A;
  if (A) qmOte(id);
  const g = fab();
  g.rotation.order = 'YXZ';
  A = QM.act[id] = { id, cle, g, x, z, y: hAt(x, z), ry: 0, w: 0, ph: (x + z) % 6, em: null };
  g.position.set(x, A.y, z);
  qmRoot().add(g);
  return A;
}
function qmOte(id) {
  const A = QM.act[id];
  if (!A) return;
  if (A.g.parent) A.g.parent.remove(A.g);
  delete QM.act[id];
}
const qmPerso = look => () => mdlOf('qt.perso', { look }, 'qt-' + look, { cast: false });
// un pas vers (tx, tz) à la vitesse v ; rend vrai quand il y est (à r près)
function qmVa(A, tx, tz, v, dt, r) {
  const dx = tx - A.x,
    dz = tz - A.z,
    d = Math.hypot(dx, dz);
  if (d < (r || 0.6)) {
    A.w += (0 - A.w) * Math.min(1, dt * 6);
    return true;
  }
  let nx = A.x + (dx / d) * Math.min(d, v * dt),
    nz = A.z + (dz / d) * Math.min(d, v * dt);
  // les bâtiments et les objets du lot : on glisse autour
  for (const B of save.vil) {
    if (CAT[B.t].pass) continue;
    const R = Math.max(0.5, rOf(B) * (B.t === 'hall' ? 1 : 0.85)) + 0.9,
      ex = nx - B.x,
      ez = nz - B.z,
      e = Math.hypot(ex, ez);
    if (e < R && e > 1e-3 && Math.hypot(tx - B.x, tz - B.z) > R) {
      // on tourne autour, du côté le plus court
      const cote = ex * dz - ez * dx > 0 ? 1 : -1;
      nx = B.x + (ex / e) * R + (-ez / e) * cote * v * dt * 0.8;
      nz = B.z + (ez / e) * R + (ex / e) * cote * v * dt * 0.8;
    }
  }
  for (const o of QM.obs) {
    const ex = nx - o[0],
      ez = nz - o[1],
      e = Math.hypot(ex, ez),
      R = o[2] + 0.5;
    if (e < R && e > 1e-3 && Math.hypot(tx - o[0], tz - o[1]) > R) {
      nx = o[0] + (ex / e) * R;
      nz = o[1] + (ez / e) * R;
    }
  }
  const mx = nx - A.x,
    mz = nz - A.z;
  A.x = nx;
  A.z = nz;
  qmTourne(A, Math.atan2(-mx, -mz), dt);
  A.w += (1 - A.w) * Math.min(1, dt * 6);
  return false;
}
function qmTourne(A, ry, dt) {
  let da = ry - A.ry;
  da = Math.atan2(Math.sin(da), Math.cos(da));
  A.ry += da * Math.min(1, dt * 7);
}
const qmVers = (A, x, z, dt) => qmTourne(A, Math.atan2(-(x - A.x), -(z - A.z)), dt);
// pose l'acteur à l'écran : le sol, la marche, les bras au repos
function qmPose(A, t, dt, k) {
  A.y += (walkAt(A.x, A.z, A.y) - A.y) * Math.min(1, dt * 12);
  A.g.position.set(A.x, A.y + (A.dy || 0), A.z);
  A.g.rotation.set(0, A.ry, 0);
  A.g.visible = Math.hypot(LB.x - A.x, LB.z - A.z) < 150;
  if (!A.g.visible) return null;
  K.pose(A.g, t * (k || 1), A.ph, A.w);
  const nd = A.g.userData.nodes;
  if (nd.corps) nd.corps.rotation.x = 0;
  for (const n of ['armL', 'armR', 'legL', 'legR']) if (nd[n]) nd[n].rotation.z = 0;
  return nd;
}
// ---- le visiteur
function qmBord() {
  // un point du bord de l'île où l'on tient debout, pas trop loin de la place
  const P = vieFeteLieu(),
    a0 = Math.atan2(P.x, P.z) + (Math.random() - 0.5) * 3;
  let best = null,
    bd = 1e9;
  for (let i = 0; i < 24; i++) {
    const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.26;
    for (let r = RI - 6; r > RI - 30; r -= 3) {
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      if (hAt(x, z) < 0.05 || !pnjFree(x, z)) continue;
      const d = Math.hypot(x - P.x, z - P.z);
      if (d >= 25 && d <= QT_T.choix.marche) return { x, z };
      if (d >= 25 && d < bd) {
        bd = d;
        best = { x, z };
      }
      break;
    }
  }
  if (best) {
    // trop loin : il a déjà fait un bout du chemin
    const d = Math.hypot(best.x - P.x, best.z - P.z),
      u = Math.min(1, QT_T.choix.marche / d);
    return { x: P.x + (best.x - P.x) * u, z: P.z + (best.z - P.z) * u, loin: best };
  }
  return { x: P.x, z: P.z + 30 };
}
function qmVisiteur(dt, t, now) {
  const v = qtVis(),
    T = QT_T.choix;
  if (!v) {
    qmOte('vis');
    QQ.vis = null;
    return;
  }
  const D = qtVisDef(v.id);
  if (!D) return qtVisParti();
  if (!Number.isFinite(v.bx)) {
    const b = qmBord();
    v.bx = Math.round(b.x * 10) / 10;
    v.bz = Math.round(b.z * 10) / 10;
    persist();
  }
  QM.bord = { x: v.bx, z: v.bz };
  const rdv = qtLieu('place', 'vis'),
    cle = D.look + (v.t0 || (v.t0 = v.t)),
    neuf = !QM.act.vis || QM.act.vis.cle !== cle,
    A = qmActeur('vis', cle, qmPerso(D.look), v.st === 'vient' ? v.bx : rdv.x, v.st === 'vient' ? v.bz : rdv.z);
  QQ.vis = A;
  A.nom = D.nom;
  if (neuf && v.st === 'reste') {
    const L = qmReste(v);
    A.x = L.x;
    A.z = L.z;
  }
  let marque = '';
  A.dy = 0;
  if (v.st === 'vient') {
    if (qmVa(A, rdv.x, rdv.z, T.pas, dt, 0.8)) {
      v.st = 'attend';
      v.t = Date.now();
      persist();
      qtSync();
      if (Math.hypot(LB.x - A.x, LB.z - A.z) < 30) vieBulle(A, qjTexte(D.dit), 4200);
      else qtAnnonce(D.nom + ', ' + D.qui + ', t’attend ' + vieFeteLieu().nom, 'new');
    }
  } else if (v.st === 'attend') {
    A.w += (0 - A.w) * Math.min(1, dt * 6);
    if (Math.hypot(LB.x - A.x, LB.z - A.z) < 14) qmVers(A, LB.x, LB.z, dt);
    marque = 'qnew';
    // il t'interpelle quand tu passes
    if (now > (A.ditT || 0) && Math.hypot(LB.x - A.x, LB.z - A.z) < 7 && !lobOv()) {
      A.ditT = now + 26000;
      vieBulle(A, qjTexte(D.dit), 3800);
    }
  } else if (v.st === 'reste') {
    const L = qmReste(v);
    if (qmVa(A, L.x, L.z, T.pas, dt, 0.5)) {
      if (L.ry !== undefined) qmTourne(A, L.ry, dt);
      A.pose = v.pose;
    } else A.pose = '';
  } else {
    // il repart par où il est venu (en courant si les gardes le chassent)
    A.pose = '';
    if (qmVa(A, v.bx, v.bz, v.st === 'fuit' ? T.fuite : T.pas * 1.15, dt, 1.2)) {
      qmOte('vis');
      QQ.vis = null;
      qtVisParti();
      return;
    }
    if (v.st === 'fuit') marque = 'peur';
  }
  const nd = qmPose(A, t, dt, v.st === 'fuit' ? 1.9 : 1);
  if (nd) {
    if (v.st === 'fuit') {
      nd.corps.rotation.x = 0.3;
      nd.armL.rotation.x = nd.armR.rotation.x = 2.7 + 0.3 * Math.sin(t * 17);
    } else if (A.pose === 'joue') {
      // elle joue du luth : un bras tient le manche, l'autre gratte ; elle se balance
      nd.armL.rotation.x = 1.25;
      nd.armL.rotation.z = -0.5;
      nd.armR.rotation.x = 0.95 + 0.3 * Math.sin(t * 9);
      nd.armR.rotation.z = 0.75;
      nd.corps.rotation.x = 0.05 * Math.sin(t * 2.2);
      A.g.rotation.z = 0.06 * Math.sin(t * 2.2);
      marque = Math.floor(t * 1.2) % 2 ? 'note' : '';
    } else if (A.pose === 'assis') {
      // assis devant sa tente, les jambes devant lui
      A.dy = -0.42;
      A.g.position.y = A.y + A.dy;
      nd.legL.rotation.x = nd.legR.rotation.x = 1.45;
      nd.armL.rotation.x = nd.armR.rotation.x = 0.5;
    } else if (A.pose === 'guette') {
      // elle guette le ciel, la main en visière, et tourne lentement
      nd.armR.rotation.x = 2.45;
      nd.armR.rotation.z = -0.55;
      nd.corps.rotation.x = -0.12;
      A.ry += dt * 0.35;
    } else if (A.pose === 'ecrit') {
      // il écrit dans son registre
      nd.armR.rotation.x = 1.15 + 0.12 * Math.sin(t * 13);
      nd.armR.rotation.z = 0.3;
      nd.corps.rotation.x = 0.14;
    }
    vieMarque(A, marque, t);
  }
}
// là où il s'installe quand il reste : sur la place, ou près de ce qu'il a posé au bord
function qmReste(v) {
  if (v.lieu === 'bord') {
    const f = qtS().fx.find(f => f.src === v.id && f.k === 'objet' && Number.isFinite(f.x));
    if (f) {
      const ry = Math.atan2(-f.x, -f.z),
        d = f.m === 'tente' ? 3.3 : -0.95; // devant la tente, près du feu ; derrière le bureau
      return { x: f.x - Math.sin(ry) * d, z: f.z - Math.cos(ry) * d, ry: f.m === 'tente' ? ry : ry };
    }
    return qtLieu('bord', 'vis');
  }
  return qtLieu('place', 'vis');
}
// ---- les gardes qui chassent le marchand louche : deux gardes partent du Hall, lui courent après jusqu'au bord, puis rentrent
function qmGardes(dt, t, now) {
  if (QQ.gardes && !QM.gardesT) {
    QM.gardesT = QQ.gardes;
    QQ.gardes = 0;
    const hall = qtBat('hall'),
      c = hall ? pnjDoor(hall) : [LB.x + 4, LB.z + 4];
    for (let i = 0; i < 2; i++) {
      const A = qmActeur(
        'g' + i,
        'garde' + i,
        () =>
          mdlOf('pnj.villageois', { th: PAY.th, v: i, o: 'garde' }, 't' + PAY.th + 'v' + i + 'ogarde', { cast: false }),
        c[0] + i * 1.4,
        c[1] + i * 0.8
      );
      A.rentre = false;
      A.x0 = A.x;
      A.z0 = A.z;
    }
    if (QM.act.g0) vieBulle(QM.act.g0, 'Halte ! Cet œuf a été volé dans un nid !', 3200);
  }
  if (!QM.gardesT) return;
  let reste = 0;
  for (let i = 0; i < 2; i++) {
    const A = QM.act['g' + i];
    if (!A) continue;
    reste++;
    const V = QM.act.vis,
      fuit = V && qtVis() && qtVis().st === 'fuit';
    if (fuit && !A.rentre) qmVa(A, V.x + (i ? 1.2 : -1.2), V.z, QT_T.choix.fuite * 0.93, dt, 1.6);
    else {
      A.rentre = true;
      if (qmVa(A, A.x0, A.z0, 2.2, dt, 1) || now - QM.gardesT > 90000) {
        qmOte('g' + i);
        continue;
      }
    }
    const nd = qmPose(A, t, dt, A.rentre ? 1.2 : 1.8);
    if (nd && !A.rentre) {
      nd.armR.rotation.x = 2.5; // le poing levé
      vieMarque(A, 'sifflet', t);
    } else if (nd) vieMarque(A, '', t);
  }
  if (!reste) QM.gardesT = 0;
}
// ---- l'histoire : le vieux gardien, Roc, la mère dragon et ses petits
function qmHistoire(dt, t, now) {
  const s = qtS().ch,
    C = qtChapPorteur(),
    E = C && qtEtape(C),
    bl = qtChapLieu('brasero'),
    cine = QQ.cine && now - QQ.cine.t < 12000 ? QQ.cine : null;
  // le gardien : réveillé dès qu'un chapitre a commencé ; près du brasero, ou près de la mère dragon à la fin du chapitre 2
  if (s.k || s.fini[1]) {
    const pres = C && C.ch === 2 && C.e >= 2,
      tn = pres ? qtChapLieu('taniere') : null,
      d = tn ? Math.hypot(tn.x, tn.z) || 1 : 1,
      hall = qtBat('hall'),
      ah = hall ? Math.atan2(hall.x - bl.x, hall.z - bl.z) : 0,
      L = pres
        ? { x: tn.x - (tn.x / d) * 10.5 + (tn.z / d) * 3, z: tn.z - (tn.z / d) * 10.5 - (tn.x / d) * 3 }
        : { x: bl.x + Math.sin(ah + 1.9) * 4.3, z: bl.z + Math.cos(ah + 1.9) * 4.3 },
      A = qmActeur('gardien', 'gardien', qmPerso('gardien'), L.x, L.z);
    A.nom = 'Le vieux gardien';
    // loin de toi, il change de place d'un coup ; sous tes yeux, il marche
    if (Math.hypot(A.x - L.x, A.z - L.z) > 1 && Math.hypot(LB.x - A.x, LB.z - A.z) > 70) {
      A.x = L.x;
      A.z = L.z;
    }
    const la = qmVa(A, L.x, L.z, 1.5, dt, 0.6),
      sort = QQ.chapNeuf && s.k === 1 ? Math.min(1, (now - QQ.chapNeuf) / 3200) : 1; // il sort de terre
    if (la)
      qmVers(
        A,
        Math.hypot(LB.x - A.x, LB.z - A.z) < 12 ? LB.x : pres ? tn.x : bl.x,
        Math.hypot(LB.x - A.x, LB.z - A.z) < 12 ? LB.z : pres ? tn.z : bl.z,
        dt
      );
    A.dy = -2.1 * (1 - sort) * (1 - sort);
    if (sort < 1 && now > (A.pouf || 0)) {
      A.pouf = now + 260;
      cbBurst(A.x + (Math.random() - 0.5) * 1.6, A.y + 0.2, A.z + (Math.random() - 0.5) * 1.6, 'terre', 6, 0.8);
    }
    const nd = qmPose(A, t, dt, 0.7);
    if (nd) {
      A.g.scale.setScalar(1.18);
      nd.armR.rotation.x = 0.35; // appuyé sur son bâton
      nd.corps.rotation.x = 0.1 + 0.015 * Math.sin(t * 1.6);
      vieMarque(
        A,
        E && E.t === 'acteur' && sort >= 1
          ? 'qnew'
          : E && (E.t === 'contribuer' || E.t === 'agir') && la
            ? 'qcours'
            : '',
        t
      );
      if (A.em) A.em.position.y = 2.5;
    }
  } else qmOte('gardien');
  // Roc : il arrive quand la flamme est rallumée, et il reste la garder
  // (le livre, lot 4) quand les compagnons sont là, Roc est à la Mine ou à mes côtés (lobby/perso-monde.js) : pas de second Roc ici
  if (s.roc && s.fini[1] && !(typeof l4On === 'function' && l4On())) {
    const hall = qtBat('hall'),
      ah = hall ? Math.atan2(hall.x - bl.x, hall.z - bl.z) : 0,
      L = { x: bl.x + Math.sin(ah - 1.9) * 4.6, z: bl.z + Math.cos(ah - 1.9) * 4.6 },
      arrive = cine && cine.quoi === 'brasero' && !QM.act.roc,
      d = Math.hypot(bl.x, bl.z) || 1,
      A = qmActeur(
        'roc',
        'roc',
        () => mdlOf('hero.avatar', avCtx('terre', 'terre'), avKey('terre', 'terre'), { cast: false }),
        arrive ? L.x + (bl.x / d) * 26 : L.x,
        arrive ? L.z + (bl.z / d) * 26 : L.z
      );
    A.nom = 'Roc';
    if (qmVa(A, L.x, L.z, 2.4, dt, 0.5)) qmVers(A, bl.x, bl.z, dt);
    A.y += (walkAt(A.x, A.z, A.y) - A.y) * Math.min(1, dt * 12);
    A.g.position.set(A.x, A.y, A.z);
    A.g.rotation.set(0, A.ry + Math.PI, 0); // (l'avatar d'un héros regarde vers +Z)
    A.g.visible = Math.hypot(LB.x - A.x, LB.z - A.z) < 150;
    if (A.g.visible) K.pose(A.g, t, 0, A.w);
  } else qmOte('roc');
  // la mère dragon : couchée dans son nid pendant le chapitre 2 ; soignée, elle s'envole avec ses petits
  const envol = cine && cine.quoi === 'mere' ? (now - cine.t) / 1000 : -1;
  if ((C && C.ch === 2) || envol >= 0) {
    const tn = qtChapLieu('taniere'),
      y0 = hAt(tn.x, tn.z),
      A =
        QM.act.mere ||
        qmActeur(
          'mere',
          'mere',
          () => {
            const g = mdlOf('cel.dragon', {}, 'ciel', { cast: false, recv: false });
            g.scale.setScalar(QM_MERE);
            return g;
          },
          tn.x,
          tn.z
        ),
      nd = A.g.userData.nodes,
      u = envol < 0 ? 0 : Math.min(1, envol / 9),
      e = u * u * (3 - 2 * u),
      soignee = C && C.ch === 2 && C.e >= 3,
      a0 = Math.atan2(tn.x, tn.z), // la tête vers le village
      Rc = (0.95 * QM_MERE) / 0.36,
      vue = Math.hypot(LB.x - tn.x, LB.z - tn.z) < 240;
    A.nom = 'La mère dragon';
    A.g.visible = vue;
    if (vue) {
      // enroulée sur elle-même ; en s'envolant, elle se déplie, monte en spirale et s'éloigne
      K.pose(A.g, t * (envol < 0 ? 0.25 : 1), 0, envol < 0 ? 0.3 : 1);
      const curl = 0.36 * (1 - e) + 0.05 * e,
        tour = envol < 0 ? 0 : envol * 0.5,
        ray = e * 26,
        haut = e * e * 70;
      A.x = tn.x + Math.sin(a0 + tour) * ray;
      A.z = tn.z + Math.cos(a0 + tour) * ray;
      A.g.position.set(
        A.x - Math.cos(a0) * Rc * (1 - e),
        y0 + 0.75 * QM_MERE + haut + (envol < 0 ? 0.05 * Math.sin(t * 1.1) : 0),
        A.z + Math.sin(a0) * Rc * (1 - e)
      );
      A.g.rotation.set(
        envol < 0 ? 0 : -0.5 * Math.sin(Math.min(1, envol / 3) * Math.PI) - 0.25 * e,
        a0 + Math.PI + tour + (envol < 0 ? 0 : Math.PI / 2) * Math.min(1, envol / 2),
        0
      );
      for (let k = 1; k <= 16; k++) {
        const q = nd['anneau' + k];
        if (!q) break;
        q.rotation.y = q.rotation.y * 0.3 + curl;
        q.rotation.x *= 0.3;
        q.rotation.z = 0;
      }
      if (nd.tete) nd.tete.rotation.x = (envol < 0 ? 0.42 : 0) + 0.05 * Math.sin(t * 0.9); // la tête posée au sol
      // la blessure : une lueur rouge sur son flanc, tant qu'elle n'est pas soignée
      if (!A.plaie) {
        A.plaie = qmHalo(0xff2a2a, 3.2);
        qmRoot().add(A.plaie);
      }
      const q5 = nd.anneau5 && nd.anneau5.matrixWorld.elements;
      A.plaie.visible = envol < 0 && !!q5;
      if (q5) A.plaie.position.set(q5[12], q5[13] + 0.5, q5[14]);
      A.plaie.material.color.setHex(soignee ? 0x7fe9ff : 0xff2a2a);
      A.plaie.material.opacity = 0.5 + 0.3 * Math.sin(t * (soignee ? 2 : 5));
    }
    // ses petits : trois bébés dragons blottis contre elle ; ils la suivent quand elle s'envole
    for (let i = 0; i < 3; i++) {
      const B = qmActeur(
          'petit' + i,
          'petit',
          () =>
            mdlOf('cel.bebe', { col: ['vert', 'bleu', 'vert'][i] }, 'beb-' + ['vert', 'bleu', 'vert'][i], {
              cast: false,
              recv: false
            }),
          tn.x,
          tn.z
        ),
        a = a0 + 2.2 + i * 0.9,
        r = 4.6 + i * 0.5;
      B.x = tn.x + Math.sin(a + tourP(envol, i)) * (r + e * 14);
      B.z = tn.z + Math.cos(a + tourP(envol, i)) * (r + e * 14);
      B.g.visible = vue;
      B.g.position.set(
        B.x,
        y0 + 0.45 + e * e * 64 + (envol < 0 ? 0.08 * Math.abs(Math.sin(t * 2 + i)) : Math.sin(t * 3 + i) * 1.5),
        B.z
      );
      B.g.rotation.set(0, envol < 0 ? Math.atan2(tn.x - B.x, tn.z - B.z) : a + tourP(envol, i) + Math.PI / 2, 0);
      if (vue) K.pose(B.g, t, i * 2, envol < 0 ? 0.25 : 1);
    }
    if (envol > 11) {
      qmOteMere();
      QQ.cine = null;
    }
  } else qmOteMere();
  function tourP(ev, i) {
    return ev < 0 ? 0 : ev * (0.55 + i * 0.08);
  }
}
function qmOteMere() {
  const A = QM.act.mere;
  if (A && A.plaie && A.plaie.parent) A.plaie.parent.remove(A.plaie);
  qmOte('mere');
  for (let i = 0; i < 3; i++) qmOte('petit' + i);
}
// ---- les petites scènes : le bébé dragon de la place, la fusée de Zim, l'œuf repris, le trait d'arbalète de Hilda
function qmScenes(dt, t, now) {
  // le bébé dragon qui s'est invité sur la place : il tourne autour, se pose, repart
  if (qtFx('mascotte').length) {
    const P = vieFeteLieu(),
      A = qmActeur(
        'mascotte',
        'mascotte',
        () => mdlOf('cel.bebe', { col: 'bleu' }, 'beb-bleu', { cast: false, recv: false }),
        P.x,
        P.z
      ),
      a = t * 0.5,
      pose = Math.sin(t * 0.21) > 0.55, // il se pose de temps en temps
      r = P.ronde + 1.5,
      h = pose ? 0.5 : 2.6 + Math.sin(t * 1.7) * 0.5;
    A.x = P.x + Math.sin(a) * r;
    A.z = P.z + Math.cos(a) * r;
    A.hy = (A.hy === undefined ? h : A.hy) + (h - (A.hy === undefined ? h : A.hy)) * Math.min(1, dt * 2);
    A.g.position.set(A.x, walkAt(A.x, A.z, hAt(A.x, A.z)) + A.hy, A.z);
    A.g.rotation.set(0, a + Math.PI / 2, pose ? 0 : -0.25);
    A.g.visible = Math.hypot(LB.x - A.x, LB.z - A.z) < 150;
    if (A.g.visible) K.pose(A.g, t, 0, pose ? 0.2 : 1);
    A.nom = 'Le bébé dragon de la place';
  } else qmOte('mascotte');
  // la fusée qui fuit : elle part en vrille au milieu de la place, tout le village s'enfuit
  if (QQ.panique) {
    const u = (now - QQ.panique) / 1000,
      P = qtLieu('place', 'fusee');
    if (!QM.fusee) {
      QM.fusee = mdlOf('qt.objet', { m: 'fusee' }, 'fusee0-0', { cast: false });
      qmRoot().add(QM.fusee);
      for (const N of PAY.pnj) if (N.P && !N.fixe) N.vf = now + 6500 + Math.random() * 2500;
      SND.play('fire');
    }
    const g = QM.fusee,
      y0 = hAt(P.x, P.z);
    if (u < 1.2) g.position.set(P.x + Math.sin(u * 40) * 0.08, y0, P.z);
    else {
      const v = u - 1.2,
        a = v * 5;
      g.position.set(
        P.x + Math.sin(a) * (2 + v * 2.2),
        y0 + 1 + v * 5 + Math.sin(v * 9) * 1.2,
        P.z + Math.cos(a) * (2 + v * 2.2)
      );
      g.rotation.set(Math.sin(v * 7) * 1.1, a, Math.cos(v * 6) * 1.1);
      if (now > (QM.fuseeT || 0)) {
        QM.fuseeT = now + 90;
        cbBurst(g.position.x, g.position.y, g.position.z, v % 0.6 < 0.3 ? 'feu' : 'elec', 5, 0.7);
      }
    }
    K.pose(g, t, 0, 1);
    if (u > 5.2) {
      for (let i = 0; i < 5; i++)
        cbBurst(
          g.position.x + (Math.random() - 0.5) * 4,
          g.position.y + (Math.random() - 0.5) * 3,
          g.position.z + (Math.random() - 0.5) * 4,
          ['feu', 'elec', 'eau', 'bois', 'feu'][i],
          16,
          2.2
        );
      SND.play('boom', 0.7);
      qmRoot().remove(g);
      QM.fusee = null;
      QQ.panique = 0;
    }
  }
  // l'œuf repris par le dragon : il s'envole
  if (QQ.oeufPris) {
    const u = (now - QQ.oeufPris) / 1000;
    if (!QM.oeufVol) {
      const P = qtLieu('place', 'oeuf');
      QM.oeufVol = mdlOf('qt.objet', { m: 'oeuf' }, 'oeuf0-0', { cast: false });
      QM.oeufVol.position.set(P.x, hAt(P.x, P.z), P.z);
      qmRoot().add(QM.oeufVol);
    }
    QM.oeufVol.position.y += dt * (2 + u * 9);
    QM.oeufVol.rotation.y += dt * 3;
    if (u > 4) {
      qmRoot().remove(QM.oeufVol);
      QM.oeufVol = null;
      QQ.oeufPris = 0;
    }
  }
  // un geste d'histoire au brasero ou au nid : des étincelles
  if (QQ.verse) {
    const C = qtChapPorteur(),
      L = qtChapLieu(qtChapLieuK(C && C.ch));
    cbBurst(L.x, hAt(L.x, L.z) + 2.4, L.z, C && C.ch === 2 ? 'eau' : 'elec', 16, 1.4);
    QQ.verse = 0;
  }
  if (QQ.cine && !QQ.cine.vu) {
    QQ.cine.vu = 1;
    const L = qtChapLieu(qtChapLieuK(QQ.cine.k)),
      y = hAt(L.x, L.z);
    for (let i = 0; i < 4; i++)
      setTimeout(
        () =>
          qtOn() &&
          cbBurst(L.x, y + 2.6 + i * 0.6, L.z, QQ.cine && QQ.cine.quoi === 'mere' ? 'eau' : 'feu', 18, 1.6 + i * 0.4),
        i * 320
      );
    SND.play(QQ.cine.quoi === 'mere' ? 'pure' : 'fire');
  }
  // les traits d'arbalète
  for (let i = QM.trait.length - 1; i >= 0; i--) {
    const T = QM.trait[i],
      u = (now - T.t) / 260;
    T.l.material.opacity = Math.max(0, 1 - u);
    if (u >= 1) {
      qmRoot().remove(T.l);
      QM.trait.splice(i, 1);
    }
  }
}
// Hilda tire sur un bébé dragon (lobby/quetes-choix.js : qtChasseTirer) : un trait clair de son arbalète jusqu'à lui
function qtTrait(x, y, z) {
  const A = QM.act.vis;
  if (!A || !QM.root) return;
  const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(A.x, A.y + 1.5, A.z),
      new THREE.Vector3(x, y, z)
    ]),
    l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xfff1b8, transparent: true, fog: false }));
  l.userData.rnSans = 1;
  QM.root.add(l);
  QM.trait.push({ l, t: performance.now() });
  qmTourne(A, Math.atan2(-(x - A.x), -(z - A.z)), 1);
  SND.play('tick');
}
// ---- la barde joue : les villageois qui ne sont pas à un poste fixe viennent l'écouter et se balancent (lobby/vie-pnj.js : viePnj et viePose passent la main)
function qtPnj(N, dt, t, now) {
  const A = QM.act.vis;
  if (
    !A ||
    A.pose !== 'joue' ||
    !qtFx('ecoute').length ||
    N.fixe ||
    (N.job && N.job.k === 'garde') ||
    vieBoude(N.P) ||
    (typeof rnVieNuit === 'function' && rnVieNuit())
  ) {
    delete N.qd;
    return false;
  }
  if (N.qd === undefined) N.qd = Math.floor(Math.random() * 1000);
  const a = N.qd * 2.4,
    r = 3.2 + (N.qd % 4) * 1.1,
    x = A.x + Math.sin(a) * r,
    z = A.z + Math.cos(a) * r,
    d = Math.hypot(N.x - x, N.z - z);
  N.path = null;
  N.geste = null;
  if (d > 1) {
    N.wait = 0;
    N.tx = x;
    N.tz = z;
    N.stuck = 0;
    N.qla = 0;
    return false; // il y va
  }
  N.wait = Math.max(N.wait, 0.4);
  N.qla = 1;
  // tourné vers elle
  let da = Math.atan2(-(A.x - N.x), -(A.z - N.z)) - N.ry;
  da = Math.atan2(Math.sin(da), Math.cos(da));
  N.ry += da * Math.min(1, dt * 5);
  return true;
}
// sa silhouette quand il écoute : il se balance, il tape des mains
function qtPosePnj(N, t, nd) {
  const u = t * 4.4 + (N.qd || 0);
  N.g.rotation.z = 0.07 * Math.sin(u * 0.5);
  N.g.position.y += Math.abs(Math.sin(u * 0.5)) * 0.04;
  if ((N.qd || 0) % 2) {
    nd.armL.rotation.x = nd.armR.rotation.x = 1.3;
    nd.armL.rotation.z = -0.35 - 0.25 * Math.max(0, Math.sin(u));
    nd.armR.rotation.z = 0.35 + 0.25 * Math.max(0, Math.sin(u));
  }
  return (N.qd || 0) % 3 === 0;
}
// ---- ce qu'on peut toucher (lobby/boucle.js : « Parler », « Voir ») et ce que fait Action (lobby/outils.js : lobAct)
function qtVoir(see) {
  if (!qtOn()) return;
  const v = qtVis(),
    A = QM.act,
    C = qtChapPorteur(),
    E = C && qtEtape(C);
  if (v && A.vis && (v.st === 'attend' || v.st === 'reste'))
    see({ k: 'qt', q: 'vis', id: 'qtvis' + v.st }, A.vis.x, A.vis.z, 3.6);
  if (A.gardien && !(A.gardien.dy < -0.2))
    see({ k: 'qt', q: 'gardien', id: 'qtgardien' + (E ? E.t : '') }, A.gardien.x, A.gardien.z, 3.6);
  if (A.roc) see({ k: 'qt', q: 'roc', id: 'qtroc' }, A.roc.x, A.roc.z, 3);
  if (E && (E.t === 'contribuer' || E.t === 'agir')) {
    const L = qtChapLieu(qtChapLieuK(C.ch));
    if (C.ch <= 2)
      see({ k: 'qt', q: C.ch === 2 ? 'mere' : 'brasero', id: 'qt' + C.ch + E.t }, L.x, L.z, C.ch === 2 ? 11 : 6);
  }
  if (typeof qsVoir === 'function') qsVoir(see); // (lot A)
}
// [le verbe du bouton Action, l'étiquette]
function qtEtiquette(o) {
  const v = qtVis(),
    D = v && qtVisDef(v.id),
    C = qtChapPorteur(),
    E = C && qtEtape(C);
  if (o.q.startsWith('qs')) return qsEtiquette(o); // (lot A)
  if (o.q === 'vis') return ['Parler', D ? D.nom + ' · ' + D.qui : 'Visiteur'];
  if (o.q === 'gardien') return ['Parler', 'Le vieux gardien' + (E ? ' · chapitre ' + C.ch : '')];
  if (o.q === 'roc') return ['Parler', 'Roc · il garde la flamme'];
  if (o.q === 'brasero') return [E && E.t === 'agir' ? 'Rallumer' : 'Verser', 'Le brasero de l’île'];
  return [E && E.t === 'agir' ? 'Soigner' : 'Verser', 'La mère dragon'];
}
function qtAct(o) {
  const C = qtChapPorteur(),
    E = C && qtEtape(C);
  if (o.q.startsWith('qs')) return qsAct(o); // (lot A)
  if (o.q === 'vis') return qtVisParler();
  if (o.q === 'roc')
    return vieBulle(QM.act.roc, 'Une flamme pareille, ça se garde. Je reste, ' + viePseudo() + '.', 3600);
  if (o.q === 'gardien' && E && E.t === 'acteur') {
    vieBulle(QM.act.gardien, 'Ho… Des vivants. Bien.', 2600);
    qtChapParler(E.qui);
  } else if (o.q === 'gardien' && !C)
    return vieBulle(
      QM.act.gardien,
      qtS().ch.fini[2]
        ? 'Les dragons se souviendront de cette île, ' + viePseudo() + '.'
        : 'La flamme brûle. Je peux veiller en paix.',
      3600
    );
  qtJournalOuvrir('histoire');
}
{
  // le doigt posé puis levé sans glisser sur un personnage du lot : comme « Parler »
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
      if (!d || d.id !== e.pointerId || !qtOn() || !LB.on || lobOv()) return;
      if (performance.now() - d.t > 380 || Math.hypot(gx(e) - d.x, gy(e) - d.y) > 12) return;
      const T = ath.taille();
      for (const q of ['vis', 'gardien', 'roc']) {
        const A = QM.act[q];
        if (!A || !A.g.visible || Math.hypot(LB.x - A.x, LB.z - A.z) > 30) continue;
        const p = lobProj(A.x, A.y + 1.0, A.z, T.w, T.h),
          h = lobProj(A.x, A.y + 1.9, A.z, T.w, T.h);
        if (p.derriere) continue;
        if (Math.abs(gx(e) - p.sx) < 40 && Math.abs(gy(e) - p.sy) < Math.max(18, Math.abs(p.sy - h.sy)) + 30) {
          if (q === 'vis' && !(qtVis() && (qtVis().st === 'attend' || qtVis().st === 'reste'))) continue;
          setTimeout(() => qtAct({ q }), 0); // (après la fiche du lot 1, qui écoute le même doigt)
          return;
        }
      }
    });
  }
}
// ---- à chaque image de l'île (lobby/boucle.js) : dt en secondes, t l'heure en secondes
function qtImage(dt, t) {
  const now = performance.now();
  if (!qtOn() || typeof PAY !== 'object' || !PAY || !PAY.root) {
    if (QM.root) qtEteindre();
    return;
  }
  qtTick(now);
  if (now - QM.t > 500 || QM.sale) {
    QM.t = now;
    QM.sale = 0;
    qmObjets();
  }
  qmObjetsImage(t, now);
  qmVisiteur(dt, t, now);
  qmGardes(dt, t, now);
  qmHistoire(dt, t, now);
  qmScenes(dt, t, now);
  if (typeof qsImage === 'function') qsImage(dt, t, now); // (lot A)
}
// (lot A) où se passe le chapitre k : le brasero (1), la tanière (2), l'épave (3), la Forge (4), le Colisée (5)
const qtChapLieuK = k =>
  k === 5 && typeof lcLieuK === 'function'
    ? lcLieuK()
    : { 2: 'taniere', 3: 'epave', 4: 'forge', 5: 'colisee' }[k] || 'brasero';
