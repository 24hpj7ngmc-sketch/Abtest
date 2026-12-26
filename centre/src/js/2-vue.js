// La vue 3D : le moteur, la scène, la caméra, les gestes (sortis du Direct de l'Atelier le 26/12).
const SUN = new THREE.Vector3(50, 46, -64).normalize();
const cv = document.createElement('canvas');
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
} catch (_) {}
const DI = {
  on: false,
  // l'appli est toujours en plein écran
  plein: true,
  // au-delà d'une heure sans rien, un chantier est « en pause »
  perime: 3600000,
  vue: { az: 28, el: 18, d: 10, tx: 0, ty: 0, tz: 0, R: 5 },
  tourne: true,
  dirty: true,
  tPrec: 0,
  reveil: null,
  scene: null
};
function recul(aspect) {
  const vf = (45 * Math.PI) / 180,
    hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
  return 1 / Math.sin(Math.min(vf, hf) / 2);
}
function ilYaDirect(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 45) return 'à l’instant';
  if (s < 90) return 'il y a 1 min';
  if (s < 3600) return 'il y a ' + Math.round(s / 60) + ' min';
  if (s < 86400) return 'il y a ' + Math.floor(s / 3600) + ' h';
  const d = new Date(t);
  return 'le ' + d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' à ' + d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0');
}
function construireDirect() {
  if ($('#direct')) return;
  const p = cree('section', 'pro plein chantier centre plusieurs');
  p.id = 'direct';
  p.setAttribute('aria-label', 'Les chantiers en direct');
  const tete = cree('div', 'ditete');
  const l1 = cree('div', 'dil1');
  const pas = cree('span', 'dietat');
  pas.id = 'dietat';
  pas.append(cree('i', 'dipoint'), cree('span', '', ''));
  const nom = cree('b', 'dinom', '');
  nom.id = 'dinom';
  l1.append(pas, nom);
  const ph = cree('p', 'diphrase', '');
  ph.id = 'diphrase';
  const qd = cree('p', 'diquand', '');
  qd.id = 'diquand';
  tete.append(l1, ph, qd);
  // la vue
  const v = cree('div', 'divue');
  const c = cree('canvas');
  c.id = 'dicv';
  const vide = cree('div', 'divide');
  vide.id = 'divide';
  vide.hidden = true;
  vide.append(ico('direct'), cree('b', '', 'Aucun chantier pour l’instant'), cree('span', '', ''));
  const msg = cree('div', 'dimsg');
  msg.id = 'dimsg';
  msg.hidden = true;
  const outils = cree('div', 'dioutils');
  const ouvre = btnAcc('', () => ouvrirPage(CH.fiche), cree('span', '', 'Ouvrir'));
  ouvre.id = 'diouvrir';
  ouvre.hidden = true;
  outils.append(ouvre);
  const rc = btnAcc('', () => recentrerDirect(true), ico('cible'));
  rc.id = 'dicentre';
  rc.setAttribute('aria-label', 'Recentrer');
  const tr = btnAcc('on', () => tournerDirect(!DI.tourne), ico('tourne'));
  tr.id = 'ditourne';
  tr.setAttribute('aria-label', 'Tourner tout seul');
  outils.append(rc, tr);
  const neuf = cree('div', 'dineuf', 'Nouvelle étape');
  neuf.id = 'dineuf';
  v.append(c, vide, msg, outils, neuf);
  // les dernières étapes
  const h = cree('div', 'dihisto');
  p.append(tete, v, h);
  document.body.appendChild(p);
  gestesDirect(c);
}
function signalDirect(mot) {
  const b = $('#dineuf');
  if (!b) return;
  b.textContent = mot;
  b.classList.remove('vu');
  void b.offsetWidth;
  b.classList.add('vu');
}
async function garderEcranDirect(oui) {
  try {
    if (!oui) {
      if (DI.reveil) DI.reveil.release();
      DI.reveil = null;
      return;
    }
    if (navigator.wakeLock && !DI.reveil) {
      DI.reveil = await navigator.wakeLock.request('screen');
      DI.reveil.addEventListener('release', () => (DI.reveil = null));
    }
  } catch (_) {
    DI.reveil = null;
  }
}
function sceneDirect() {
  if (DI.scene) return;
  const s = new THREE.Scene();
  s.fog = new THREE.Fog(0x2c3139, 120, 480);
  s.add(new THREE.HemisphereLight(0xe2efff, 0x8c9478, 0.68));
  const so = new THREE.DirectionalLight(0xfff0d2, 1.0);
  so.castShadow = true;
  so.shadow.mapSize.set(1024, 1024);
  so.shadow.bias = -0.0006;
  so.shadow.normalBias = 0.05;
  s.add(so);
  s.add(so.target);
  const g = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshLambertMaterial({ color: 0x5d9a4c }));
  g.rotation.x = -Math.PI / 2;
  g.receiveShadow = true;
  s.add(g);
  // le repère de 1,70 m, à droite du modèle
  const rp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.7, 0.3), new THREE.MeshLambertMaterial({ color: 0xdddddd }));
  rp.castShadow = true;
  s.add(rp);
  Object.assign(DI, { scene: s, soleil: so, sol: g, rep: rp, cam: new THREE.PerspectiveCamera(45, 1, 0.05, 2000) });
}
function fondDirect(sansSol) {
  DI.scene.background = new THREE.Color(0x2c3139);
  DI.scene.fog.color = new THREE.Color(0x2c3139);
  DI.sol.material.color.set(0x292d34);
}
// pose un modèle dans la scène ; renvoie sa boîte
function poserDirect(r, f) {
  const mn = r.min.slice(),
    mx = r.max.slice(),
    t = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]),
    ref = f.ref !== 0,
    sansSol = f.sol === 0;
  DI.rep.visible = ref;
  DI.rep.position.set(mx[0] + Math.max(0.6, t * 0.05) + 0.25, 0.85, 0);
  if (ref) {
    mx[0] = Math.max(mx[0], DI.rep.position.x + 0.25);
    mx[1] = Math.max(mx[1], 1.75);
    mn[1] = Math.min(mn[1], 0);
  }
  DI.sol.visible = !sansSol;
  fondDirect(sansSol);
  const cx = (mn[0] + mx[0]) / 2,
    cy = (mn[1] + mx[1]) / 2,
    cz = (mn[2] + mx[2]) / 2,
    R = 0.5 * Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
  DI.sol.scale.setScalar(Math.max(160, t * 3));
  DI.scene.fog.near = Math.max(120, t * 4);
  DI.scene.fog.far = Math.max(480, t * 12);
  const sc = Math.max(12, t * 1.6),
    so = DI.soleil,
    c = so.shadow.camera;
  so.target.position.set(cx, 0, cz);
  so.position.set(cx + SUN.x * 200, SUN.y * 200, cz + SUN.z * 200);
  c.left = -sc;
  c.right = sc;
  c.top = sc;
  c.bottom = -sc;
  c.near = 1;
  c.far = Math.max(460, t * 6);
  if (c.updateProjectionMatrix) c.updateProjectionMatrix();
  return { cx, cy, cz, R: R * 1.06 };
}
function tournerDirect(oui) {
  DI.tourne = !!oui;
  const b = $('#ditourne');
  if (b) {
    b.classList.toggle('on', DI.tourne);
    b.setAttribute('aria-pressed', DI.tourne ? 'true' : 'false');
  }
}
function camDirect(aspect) {
  const v = DI.vue,
      cm = DI.cam,
    az = (v.az * Math.PI) / 180,
    el = (v.el * Math.PI) / 180;
  cm.aspect = aspect;
  const py = v.ty + Math.sin(el) * v.d;
  cm.position.set(v.tx + Math.sin(az) * Math.cos(el) * v.d, DI.sol.visible ? Math.max(0.12, py) : py, v.tz + Math.cos(az) * Math.cos(el) * v.d);
  cm.near = Math.max(0.01, v.d * 0.01);
  cm.far = Math.max(400, v.d * 40 + v.R * 8);
  cm.updateProjectionMatrix();
  cm.lookAt(v.tx, v.ty, v.tz);
  if (cm.updateMatrixWorld) cm.updateMatrixWorld(true);
  if (cm.matrixWorldInverse && cm.matrixWorldInverse.copy) cm.matrixWorldInverse.copy(cm.matrixWorld).invert();
}
// un doigt tourne, deux doigts zooment et déplacent ; une grande scène se parcourt comme une carte (4-carte.js)
function gestesDirect(c) {
  const P = new Map();
  let der = null;
  const mes = () => {
    const p = [...P.values()];
    if (!p.length) return null;
    return {
      n: p.length,
      cx: p.reduce((s, q) => s + q.x, 0) / p.length,
      cy: p.reduce((s, q) => s + q.y, 0) / p.length,
      dist: p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0,
      angle: p.length > 1 ? (Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x) * 180) / Math.PI : 0
    };
  };
  const bouger = (dx, dy) => {
    const v = DI.vue,
      k = (2 * v.d * Math.tan((45 * Math.PI) / 360)) / Math.max(1, c.clientHeight),
      az = (v.az * Math.PI) / 180,
      el = (v.el * Math.PI) / 180,
      dr = [Math.cos(az), 0, -Math.sin(az)],
      up = [-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az)];
    v.tx += (-dx * dr[0] + dy * up[0]) * k;
    v.ty += dy * up[1] * k;
    v.tz += (-dx * dr[2] + dy * up[2]) * k;
  };
  // le début du geste à deux doigts : on ne zoome qu'une fois les doigts vraiment écartés
  let deb = null;
  // un doigt dont la fin s'est perdue (l'iPhone en oublie) comptait encore : le doigt suivant ne faisait plus que zoomer
  const oublier = (n, e) => {
    for (const k of [...P.keys()].slice(0, Math.max(0, P.size - n))) P.delete(k);
    der = deb = mes();
    if (carteDirect()) poserCarte(der, e.timeStamp);
  };
  for (const x of ['touchstart', 'touchend', 'touchcancel']) c.addEventListener(x, e => e.touches.length < P.size && oublier(e.touches.length, e), { passive: true });
  c.addEventListener('pointerdown', e => {
    try {
      c.setPointerCapture(e.pointerId);
    } catch (_) {}
    if (e.isPrimary) P.clear();
    P.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button });
    der = deb = mes();
    if (DI.tourne) tournerDirect(false);
    if (carteDirect()) poserCarte(der, e.timeStamp);
  });
  c.addEventListener('pointermove', e => {
    const p = P.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    const m = mes(),
      v = DI.vue;
    if (!m || !der) return;
    if (carteDirect() && p.b !== 2) glisserCarte(m);
    else if (m.n === 1) {
      const dx = m.cx - der.cx,
        dy = m.cy - der.cy;
      if (p.b === 2 && !carteDirect()) bouger(dx, dy);
      else {
        v.az -= dx * 0.45;
        v.el = Math.max(DI.sol.visible ? -8 : -89, Math.min(DI.sol.visible ? 85 : 89, v.el + dy * 0.35));
      }
    } else if (der.n >= 2 && der.dist > 0) {
      if (!deb.zoome && Math.abs(m.dist - deb.dist) > 12) deb.zoome = true;
      if (deb.zoome) v.d = Math.max(v.R * 0.08, Math.min(v.R * 30, (v.d * der.dist) / Math.max(1, m.dist)));
      bouger(m.cx - der.cx, m.cy - der.cy);
    }
    der = m;
    DI.dirty = true;
  });
  const fin = e => {
    if (!P.delete(e.pointerId)) return;
    der = deb = mes();
    if (!carteDirect()) return;
    if (der) poserCarte(der, e.timeStamp);
    else lacherCarte(e.type === 'pointercancel', e.timeStamp);
  };
  c.addEventListener('lostpointercapture', fin);
  c.addEventListener('pointerup', fin);
  c.addEventListener('pointercancel', fin);
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      const v = DI.vue;
      if (carteDirect()) moletteCarte(e.clientX, e.clientY, Math.exp(e.deltaY * 0.0015));
      else v.d = Math.max(v.R * 0.08, Math.min(v.R * 30, v.d * Math.exp(e.deltaY * 0.0015)));
      DI.dirty = true;
    },
    { passive: false }
  );
  c.addEventListener('dblclick', () => carteDirect() || recentrerDirect(true));
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) c.addEventListener(ev, e => e.preventDefault());
}
function recentrerDirect(doux, f) {
  // la carte y revient en douceur (« Centrer » relance le cadrage automatique)
  if (carteDirect()) return;
  f = f || {};
  const c = $('#dicv'),
    v = DI.vue,
    a = c && c.clientHeight ? Math.max(0.2, c.clientWidth / c.clientHeight) : 1;
  v.az = f.az !== undefined ? f.az : 28;
  v.el = f.el !== undefined ? f.el : 18;
  v.d = v.R * recul(a) * 1.02 * (f.zoom > 0 ? f.zoom : 1);
  v.tx = v.cx;
  v.ty = v.cy;
  v.tz = v.cz;
  DI.dirty = true;
}
