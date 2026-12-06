// [lobby/ciel.js] (ressources, 5/12/2026, contrat docs/RESSOURCES-CONTRAT.md) Poser en vue du ciel : la caméra monte au-dessus de l'île, on glisse le bâtiment au doigt, socle vert ou rouge, ✓ ⟳ ✕ (agent « atelier »).
// Modèle : jeux/ile/src/interface/ciel.js (L'Île des Cinq : caméra qui monte, un doigt, deux doigts pour bouger et zoomer), refait pour l'île du lobby sans le modifier.
// cielPoser(k, o) : k = la clé du bâtiment (CAT) ; o = { B (un bâtiment à déplacer : le fantôme part de sa place), pos ([x, z, ry] : la place conseillée où la vue s'ouvre), quand(x, z, ry) (appelé par ✓ ; faux = on reste), annule() (✕), encore (✓ garde la vue : poser plusieurs décors), titre, prix (html), sous (html) }.
// Les commandes du joueur sont coupées pendant ce temps (le calque #cielV compte comme un panneau pour lobOv) ; ✓ ou ✕ ramène la vue normale.
const CIEL = {
    on: false,
    k: 0,
    kind: '',
    o: null,
    x: 0,
    z: 0,
    ry: 0,
    fx: 0,
    fz: 0,
    h: 60,
    yaw: 0,
    pts: {},
    g: null,
    drag: null,
    why: '',
    sig: '',
    cach: null
  },
  CIELP = -0.98, // l'inclinaison de la vue (environ 56° sous l'horizon)
  CIELH = [22, 170]; // la hauteur de la caméra : la plus basse, la plus haute (toute l'île)
let cielEl = null,
  cielDisc = null;
const cielEase = u => u * u * (3 - 2 * u);
// le calque : le haut (nom, prix, chrono, ce qui empêche), les trois boutons ; il est créé à la première pose
function cielDom() {
  if (cielEl) return cielEl;
  cielEl = document.createElement('div');
  cielEl.id = 'cielV';
  cielEl.hidden = true;
  cielEl.innerHTML =
    '<div class="cl-top"><b class="cl-nom"></b><span class="cl-pr"></span><small class="cl-why"></small></div>' +
    '<div class="cl-btns"><button type="button" class="cl-b cl-ok" data-a="ok" aria-label="Poser">✓</button>' +
    '<button type="button" class="cl-b cl-tourne" data-a="tourne" aria-label="Tourner">⟳</button>' +
    '<button type="button" class="cl-b cl-non" data-a="non" aria-label="Annuler">✕</button></div>';
  document.body.appendChild(cielEl);
  const bt = a => cielEl.querySelector('[data-a=' + a + ']');
  // les boutons répondent dès que le doigt se pose, sans passer par le calque
  for (const a of ['ok', 'tourne', 'non'])
    bt(a).addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      if (!CIEL.on) return;
      if (a === 'tourne') {
        CIEL.ry += Math.PI / 4;
        SND.play('tick');
      } else if (a === 'non') {
        if (CIEL.o.annule) CIEL.o.annule();
        cielSortir();
      } else cielOk();
    });
  cielEl.addEventListener('pointerdown', cielDown);
  cielEl.addEventListener('pointermove', cielMove);
  cielEl.addEventListener('pointerup', cielUp);
  cielEl.addEventListener('pointercancel', cielUp);
  cielDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1, 40),
    new THREE.MeshBasicMaterial({ color: 0x7cf07a, transparent: true, opacity: 0.5, depthWrite: false })
  );
  cielDisc.rotation.x = -Math.PI / 2;
  cielDisc.renderOrder = 4;
  cielDisc.visible = false;
  lob.add(cielDisc);
  return cielEl;
}
// poser (ou déplacer) k en vue du ciel
function cielPoser(k, o) {
  if (CIEL.on || !CAT[k] || k === 'place') return false;
  o = o || {};
  cielDom();
  const B = o.B,
    C = CAT[k];
  CIEL.o = o;
  CIEL.kind = k;
  CIEL.x = B ? B.x : LB.x - Math.sin(LB.yaw) * 14;
  CIEL.z = B ? B.z : LB.z - Math.cos(LB.yaw) * 14;
  CIEL.ry = B ? B.r : LB.yaw;
  // (géants) une place conseillée (planSpot) : la vue s'ouvre dessus ; le joueur la glisse où il veut
  if (!B && o.pos) {
    CIEL.x = o.pos[0];
    CIEL.z = o.pos[1];
    CIEL.ry = o.pos[2];
  }
  CIEL.fx = CIEL.x;
  CIEL.fz = CIEL.z;
  CIEL.h = Math.max(CIELH[0], Math.min(CIELH[1], 34 + (C.up ? radAt(k, 1) : C.r) * 3)); // (géants) la taille du modèle à son niveau
  CIEL.yaw = LB.yaw;
  CIEL.pts = {};
  CIEL.g = null;
  CIEL.drag = null;
  CIEL.why = '';
  CIEL.sig = '';
  CIEL.on = true;
  CIEL.k = 0;
  // le bâtiment qu'on déplace disparaît de son ancienne place (le fantôme le remplace)
  const g = B && vilV.get(B.id);
  if (g) {
    g.visible = false;
    CIEL.cach = g;
  }
  cielEl.hidden = false;
  cielEl.classList.remove('cl-sort');
  document.documentElement.classList.add('cielon');
  for (const id of ['batV']) $(id).hidden = true;
  lGhostSet(k);
  cielTexte();
  return true;
}
// le haut du calque : ce qu'on pose, ses trois prix, son chrono (donnés par l'appelant, sinon calculés pour un bâtiment à bâtir)
function cielTexte() {
  const o = CIEL.o,
    k = CIEL.kind,
    C = CAT[k],
    el = cielEl;
  el.querySelector('.cl-nom').textContent = o.titre || (o.B ? 'Déplacer · ' : '') + C.n;
  let pr = o.prix;
  if (pr === undefined && !o.B && typeof matPrixNiv === 'function') {
    const p = matPrixNiv(k, 1),
      ms = matChrono(k, 1);
    pr = matPrixHTML(p) + (C.up ? '<span class="cl-ch">⏱ ' + cielDuree(ms) + ' · 1 bâtisseur</span>' : '');
  }
  el.querySelector('.cl-pr').innerHTML = pr || '';
}
// une durée lisible : « 1 min », « 3 h 20 », « 1 j »
function cielDuree(ms) {
  const m = Math.round(ms / 60000);
  if (m < 1) return 'tout de suite';
  if (m < 60) return m + ' min';
  if (m < 1440) return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) : '');
  return Math.round(m / 1440) + ' j';
}
// ✓ : l'appelant paie et pose ; vrai (ou rien) = c'est fait
function cielOk() {
  if (!CIEL.on) return;
  const w = CIEL.why;
  if (w) {
    toast(w);
    SND.play('tick');
    return;
  }
  const o = CIEL.o,
    r = o.quand ? o.quand(Math.round(CIEL.x * 100) / 100, Math.round(CIEL.z * 100) / 100, CIEL.ry) : true;
  if (r === false) {
    CIEL.sig = '';
    cielTexte();
    return;
  }
  if (o.encore) {
    CIEL.sig = '';
    cielTexte();
    return;
  }
  cielSortir();
}
// ramener la vue normale : le calque reste (et les commandes coupées) jusqu'à la fin de la descente
function cielSortir() {
  if (!CIEL.on) return;
  CIEL.on = false;
  CIEL.pts = {};
  CIEL.g = null;
  CIEL.drag = null;
  if (CIEL.cach) {
    CIEL.cach.visible = true;
    CIEL.cach = null;
  }
  lGhost.visible = false;
  cielDisc.visible = false;
  cielEl.classList.add('cl-sort');
}
// ---- le doigt : un doigt glisse le bâtiment, deux doigts bougent la vue et zooment ----
const cielMpp = () =>
  (2 * (CIEL.h / Math.sin(-CIELP)) * Math.tan((lcam.fov * Math.PI) / 360)) / Math.max(1, innerHeight);
// le point du sol sous un point de l'écran (la hauteur du terrain est reprise deux fois)
function cielSol(x, y) {
  const W = innerWidth || 1,
    H = innerHeight || 1,
    nx = (x / W) * 2 - 1,
    ny = 1 - (y / H) * 2,
    ty = Math.tan((lcam.fov * Math.PI) / 360),
    yw = lcam.rotation.y,
    p = lcam.rotation.x,
    f = [-Math.cos(p) * Math.sin(yw), Math.sin(p), -Math.cos(p) * Math.cos(yw)],
    r = [Math.cos(yw), 0, -Math.sin(yw)],
    u = [Math.sin(p) * Math.sin(yw), Math.cos(p), Math.sin(p) * Math.cos(yw)],
    asp = W / H,
    dx = f[0] + r[0] * nx * ty * asp + u[0] * ny * ty,
    dy = f[1] + r[1] * nx * ty * asp + u[1] * ny * ty,
    dz = f[2] + r[2] * nx * ty * asp + u[2] * ny * ty;
  if (dy > -0.02) return null;
  let gy = hAt(CIEL.fx, CIEL.fz),
    P = null;
  for (let i = 0; i < 3; i++) {
    const t = (gy - lcam.position.y) / dy;
    P = [lcam.position.x + dx * t, lcam.position.z + dz * t];
    gy = hAt(P[0], P[1]);
  }
  return P;
}
function cielPan(dx, dy) {
  const m = cielMpp(),
    cy = Math.cos(CIEL.yaw),
    sy = Math.sin(CIEL.yaw),
    fwd = (dy * m) / Math.sin(-CIELP);
  CIEL.fx += -cy * dx * m - sy * fwd;
  CIEL.fz += sy * dx * m - cy * fwd;
  const l = Math.hypot(CIEL.fx, CIEL.fz);
  if (l > RI + 6) {
    CIEL.fx *= (RI + 6) / l;
    CIEL.fz *= (RI + 6) / l;
  }
}
// le fantôme suit le doigt (le décalage garde l'endroit touché sur le bâtiment)
function cielGlisse(x, y) {
  const G = cielSol(x, y);
  if (!G) return;
  const d = CIEL.drag || [0, 0];
  CIEL.x = G[0] + d[0];
  CIEL.z = G[1] + d[1];
}
function cielDown(e) {
  if (!CIEL.on || e.target.closest('.cl-btns')) return;
  e.preventDefault();
  try {
    cielEl.setPointerCapture(e.pointerId);
  } catch (_) {}
  CIEL.pts[e.pointerId] = { x: e.clientX, y: e.clientY };
  const ids = Object.keys(CIEL.pts);
  if (ids.length === 2) {
    const [p, q] = ids.map(i => CIEL.pts[i]);
    CIEL.g = { d: Math.hypot(p.x - q.x, p.y - q.y) || 1, h: CIEL.h, mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 };
    CIEL.drag = null;
    return;
  }
  // un doigt : s'il touche le bâtiment, il le garde sous le doigt ; sinon le bâtiment vient sous le doigt
  const G = cielSol(e.clientX, e.clientY);
  CIEL.drag =
    G && Math.hypot(CIEL.x - G[0], CIEL.z - G[1]) < CAT[CIEL.kind].r * 1.3 + 2
      ? [CIEL.x - G[0], CIEL.z - G[1]]
      : [0, 0];
  cielGlisse(e.clientX, e.clientY);
}
function cielMove(e) {
  const p = CIEL.pts[e.pointerId];
  if (!p || !CIEL.on) return;
  p.x = e.clientX;
  p.y = e.clientY;
  const ids = Object.keys(CIEL.pts);
  if (ids.length >= 2 && CIEL.g) {
    const [a, b] = ids.slice(0, 2).map(i => CIEL.pts[i]),
      d = Math.hypot(a.x - b.x, a.y - b.y) || 1,
      mx = (a.x + b.x) / 2,
      my = (a.y + b.y) / 2;
    CIEL.h = Math.max(CIELH[0], Math.min(CIELH[1], (CIEL.g.h * CIEL.g.d) / d));
    cielPan(mx - CIEL.g.mx, my - CIEL.g.my);
    CIEL.g.mx = mx;
    CIEL.g.my = my;
    return;
  }
  if (CIEL.drag) cielGlisse(e.clientX, e.clientY);
}
function cielUp(e) {
  delete CIEL.pts[e.pointerId];
  if (Object.keys(CIEL.pts).length < 2) CIEL.g = null;
  if (!Object.keys(CIEL.pts).length) CIEL.drag = null;
}
// ---- une image (appelée par la boucle du lobby juste après la caméra du joueur) : la montée, le fantôme, le socle vert ou rouge ----
function cielFrame(dt) {
  if (!cielEl || (!CIEL.on && CIEL.k <= 0)) return;
  CIEL.k = Math.max(0, Math.min(1, CIEL.k + (CIEL.on ? dt / 0.9 : -dt / 0.7)));
  if (CIEL.k <= 0 && !CIEL.on) {
    cielEl.hidden = true;
    cielEl.classList.remove('cl-sort');
    document.documentElement.classList.remove('cielon');
    return;
  }
  const e = cielEase(CIEL.k),
    d = CIEL.h / Math.tan(-CIELP),
    fy = hAt(CIEL.fx, CIEL.fz),
    S = [CIEL.fx + Math.sin(CIEL.yaw) * d, fy + CIEL.h, CIEL.fz + Math.cos(CIEL.yaw) * d],
    P0 = lcam.position,
    da = Math.atan2(Math.sin(CIEL.yaw - lcam.rotation.y), Math.cos(CIEL.yaw - lcam.rotation.y));
  lcam.position.set(P0.x + (S[0] - P0.x) * e, P0.y + (S[1] - P0.y) * e, P0.z + (S[2] - P0.z) * e);
  lcam.rotation.y += da * e;
  lcam.rotation.x += (CIELP - lcam.rotation.x) * e;
  lcam.rotation.z *= 1 - e;
  lsky.position.copy(lcam.position);
  const C = CAT[CIEL.kind],
    on = CIEL.on && CIEL.k > 0.35;
  if (!on) {
    lGhost.visible = false;
    cielDisc.visible = false;
    return;
  }
  // le bâtiment ne sort pas de l'île et reste sur un endroit permis ou refusé : la raison s'affiche en haut
  const w = vilWhy(CIEL.kind, CIEL.x, CIEL.z, false, CIEL.o.B),
    y = hAt(CIEL.x, CIEL.z),
    col = w ? 0xff6b5a : 0x7cf07a;
  CIEL.why = w;
  lGhostSet(CIEL.kind);
  lGhost.visible = true;
  lGhost.position.set(CIEL.x, y, CIEL.z);
  lGhost.rotation.y = CIEL.ry;
  lGhostM.color.setHex(col);
  cielDisc.visible = true;
  cielDisc.position.set(CIEL.x, y + 0.2, CIEL.z);
  cielDisc.scale.setScalar(Math.max(1, C.r));
  cielDisc.material.color.setHex(col);
  if (CIEL.sig !== w) {
    CIEL.sig = w;
    const q = cielEl.querySelector('.cl-why');
    q.textContent = w;
    cielEl.classList.toggle('cl-rouge', !!w);
  }
}
cielDom();
