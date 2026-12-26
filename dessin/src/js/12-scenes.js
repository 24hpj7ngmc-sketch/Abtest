// Les scènes (demandé par le dessinateur le 02/12 : « fusionner 2 modèles ou plus sur la même scène ») : plusieurs modèles de la page
// réunis dans la même vue 3D, chacun à sa place, tourné, à sa taille, avec ses réglages (niveau, élément, armé…).
// - L'ouvrir : ⋯ Plus → « 🎬 Scène », l'accueil, ou ⋯ d'un modèle dans la liste → « Ajouter à la scène » ; raccourci S.
// - Barre du bas : ＋ Ajouter (la liste sert alors à choisir), un bouton par modèle placé ; outils Vue / Déplacer (le modèle suit le doigt
//   sur le sol) / Hauteur / Tourner / Taille, puis Copier, Réglages, Retirer. Toucher un modèle le choisit ; deux doigts : la vue, toujours.
// - Les scènes restent sur le téléphone (localStorage « atelier.scenes » : { cur, l: [scènes], importes }) ; une scène :
//   { id, nom, page, items: [{ m (clé du catalogue), lvl, el, arme, sel, x, y, z, ry (degrés), s }] }. « Envoyer à mon Claude » télécharge
//   son .json, à déposer dans dessin/scenes/ ; fabriquer.py injecte ces scènes partagées (SCENES_DEPOT) : chaque téléphone les reçoit une fois.
// - Le cel shading d'un modèle tourné garde les ombres calculées pour sa position de départ (seules la lumière et le contour suivent).
const SC = { on: false, sel: -1, outil: 'vue', g: null, objs: [], hist: [], redo: [], etiq: true, prepa: false };
const SCST = (() => {
  let d = {};
  try {
    d = JSON.parse(localStorage.getItem('atelier.scenes') || '{}') || {};
  } catch (_) {}
  d = Object.assign({ cur: null, l: [], importes: [] }, d);
  // les scènes partagées du dépôt arrivent une fois (si le dessinateur en efface une, elle ne revient pas)
  for (const id in SCENES_DEPOT || {}) {
    if (d.importes.includes(id)) continue;
    const s = JSON.parse(JSON.stringify(SCENES_DEPOT[id]));
    d.l.push({
      id,
      nom: s.nom || 'Scène partagée',
      page: s.page || 'index.html',
      items: s.items || [],
      q: Date.now(),
      partagee: true
    });
    d.importes.push(id);
  }
  return d;
})();
// la date de la dernière modification d'une scène (mq, pour « Modifiés », 12-modifs.js) : son nom ou ses modèles ont
// changé depuis la dernière sauvegarde, ou c'est une scène qu'on vient de créer (pas une scène partagée qui arrive du dépôt)
const SC_SIG = new Map();
const sigScene = s => JSON.stringify([s.nom, s.items]);
for (const s of SCST.l) SC_SIG.set(s.id, sigScene(s));
function sauverScenes() {
  for (const s of SCST.l) {
    const g = sigScene(s);
    if (SC_SIG.has(s.id) ? SC_SIG.get(s.id) !== g : !s.partagee) s.mq = Date.now();
    SC_SIG.set(s.id, g);
  }
  try {
    localStorage.setItem('atelier.scenes', JSON.stringify(SCST));
  } catch (_) {}
}
sauverScenes();
const scenesIci = () => SCST.l.filter(s => (s.page || 'index.html') === PAGE);
const sceneCourante = () => SCST.l.find(s => s.id === SCST.cur && (s.page || 'index.html') === PAGE) || null;
function nouvelleScene(nom) {
  let n = 1;
  while (SCST.l.some(s => s.id === 's' + n)) n++;
  const s = { id: 's' + n, nom: nom || 'Scène ' + (scenesIci().length + 1), page: PAGE, items: [], q: Date.now() };
  SCST.l.push(s);
  SCST.cur = s.id;
  sauverScenes();
  return s;
}
const nomCourt = n =>
  String(n)
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .trim();
const cleItem = q => JSON.stringify([q.m, q.lvl || 1, q.el || '', q.arme ? 1 : 0, q.sel || {}]);
const degres = a => (((Math.round(a) % 360) + 540) % 360) - 180;

// ---------------------------------------------------------------- entrer, sortir
function entrerScene(id) {
  if (R.on || CP.on) return false;
  if (!renderer) return false;
  if (id) SCST.cur = id;
  if (!sceneCourante()) {
    const l = scenesIci();
    if (l.length) SCST.cur = l.sort((a, b) => (b.q || 0) - (a.q || 0))[0].id;
    else nouvelleScene();
  }
  const s = sceneCourante(),
    retour = (s.absents || []).filter(q => parCle(q.m)).slice(0, 12 - s.items.length);
  if (retour.length) {
    s.items.push(...retour);
    s.absents = s.absents.filter(q => !retour.includes(q));
  }
  fermerPlus();
  fermerListe();
  // une scène s'ouvre depuis l'éditeur de la page 3D, et y revient (12-page3d.js)
  ouvrirEditeur(true);
  for (const o of courant) scene3.remove(o);
  courant = [];
  $('#etiqs').innerHTML = '';
  window.__etq = [];
  repere.visible = false;
  emprise.visible = false;
  $('#msg').style.display = 'none';
  SC.on = true;
  SC.sel = -1;
  SC.outil = 'vue';
  SC.hist = [];
  SC.redo = [];
  document.body.classList.add('scenes');
  taille();
  synchroniser(true);
  majBarresSc();
  return true;
}
function sortirScene() {
  if (!SC.on) return;
  for (const q of SC.objs) scene3.remove(q.h);
  SC.objs = [];
  courant = [];
  scene3.remove(SC.anneau);
  SC.on = false;
  fermerFeuilleSc();
  document.body.classList.remove('scenes');
  $('#scinfo').textContent = '';
  taille();
  afficher(S.it, { recentrer: true });
  // la page 3D se refait (une scène a pu changer : les projets ont une catégorie Scènes)
  rafraichir3();
}
// ajouter un modèle (depuis la liste, la visionneuse, l'accueil) : la scène s'ouvre si besoin ; réglages : ceux qu'on donne, ou ceux de départ
function ajouterAScene(it, o) {
  if (!SC.on && !entrerScene()) return;
  const s = sceneCourante();
  if (!s) return;
  if (s.items.length >= 12) return messageSc('12 modèles au plus dans une scène (pour que le téléphone suive).', 3500);
  o = o || {};
  const q = { m: it.id, x: 0, y: 0, z: 0, ry: 0, s: 1 };
  if (it.t === 'bat' || it.t === 'niv') q.lvl = +o.lvl || 1;
  if (it.t === 'hero' || it.t === 'arme' || it.t === 'el' || (it.t === 'niv' && it.el0)) q.el = o.el || it.el0 || 'feu';
  if (it.t === 'hero' && o.arme) q.arme = 1;
  if (it.sel && it.sel.length) {
    q.sel = {};
    for (const v of it.sel) q.sel[v.id] = o.sel && o.sel[v.id] !== undefined ? o.sel[v.id] : v.vals[0][0];
  }
  changerSc(
    () => {
      // à droite de ce qui est déjà là, avec un mètre d'écart
      const b = boiteScene();
      if (b) {
        const r = fabriqueSc(q);
        q.x = Math.round((b.mx[0] + 1 - r.min[0]) * 10) / 10;
      }
      s.items.push(q);
      SC.sel = s.items.length - 1;
      SC.outil = 'bouge';
    },
    true,
    true
  );
  messageSc('« ' + nomCourt(it.n) + ' » ajouté. Glisse un doigt pour le placer.', 3500);
}
function ajouterDepuisListe() {
  ouvrirListe(it => ajouterAScene(it));
}

// ---------------------------------------------------------------- fabriquer et placer les modèles
function fabriqueSc(q) {
  const it = parCle(q.m);
  if (!it) throw new Error('modèle absent de cette page : ' + q.m);
  const j = S.jeu;
  S.jeu = false;
  try {
    return fabrique(cleModele(it, q), ctxPour(it, q.lvl || 1, q));
  } finally {
    S.jeu = j;
  }
}
// les objets de la scène suivent ses items : on garde ceux qui n'ont pas changé de modèle ou de réglages, on fabrique les autres
// (un par image, avec « Préparation… » : un gros modèle prend une ou deux secondes), puis on cadre
let syncN = 0;
async function synchroniser(recadrer) {
  const s = sceneCourante(),
    n = ++syncN;
  if (!s) return;
  const pool = new Map();
  for (const q of SC.objs) {
    if (!pool.has(q.cle)) pool.set(q.cle, []);
    pool.get(q.cle).push(q);
  }
  const objs = [],
    afaire = [];
  s.items.forEach((q, i) => {
    const c = cleItem(q),
      l = pool.get(c);
    if (l && l.length) objs[i] = l.shift();
    else afaire.push(i);
  });
  for (const l of pool.values()) for (const q of l) scene3.remove(q.h);
  SC.objs = objs;
  let k = 0;
  for (const i of afaire) {
    k++;
    if (afaire.length > 1 || recadrer) {
      travail('Préparation de la scène… ' + k + ' / ' + afaire.length);
      await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
      if (n !== syncN || !SC.on) return;
    }
    const q = s.items[i];
    try {
      const r = fabriqueSc(q),
        o = autreExemplaire(r),
        h = new THREE.Group();
      h.add(o);
      scene3.add(h);
      objs[i] = { cle: cleItem(q), h, o, r };
    } catch (e) {
      erreurs.push('scène ' + q.m + ' : ' + (e && e.message));
      objs[i] = null;
    }
  }
  travail(null);
  // les modèles absents de cette page (ou en erreur) quittent la scène ; gardés à part, ils y reviennent quand le modèle revient (entrerScene)
  if (objs.some(o => !o)) {
    s.absents = (s.absents || []).concat(s.items.filter((_, i) => !objs[i]));
    s.items = s.items.filter((_, i) => objs[i]);
    SC.objs = objs.filter(Boolean);
    sauverScenes();
    messageSc('Un modèle de la scène n’a pas pu s’afficher : il est retiré.', 4000);
  }
  courant = SC.objs.map(q => q.o);
  placerTous();
  cadrerScene(recadrer);
  majBarresSc();
}
function placer(i) {
  const q = sceneCourante().items[i],
    o = SC.objs[i];
  if (!o) return;
  o.h.position.set(q.x, q.y || 0, q.z);
  o.h.rotation.set(0, ((q.ry || 0) * Math.PI) / 180, 0);
  o.h.scale.setScalar(q.s || 1);
}
function placerTous() {
  const s = sceneCourante();
  if (!s) return;
  s.items.forEach((_, i) => placer(i));
  majEtiqsSc();
  majAnneau();
  markDirty();
}
// la boîte d'un item dans la scène (ses 8 coins tournés, à sa taille)
function boiteItem(i) {
  const q = sceneCourante().items[i],
    o = SC.objs[i];
  if (!o) return null;
  const r = o.r,
    a = ((q.ry || 0) * Math.PI) / 180,
    c = Math.cos(a),
    sn = Math.sin(a),
    s = q.s || 1,
    mn = [1e9, 1e9, 1e9],
    mx = [-1e9, -1e9, -1e9];
  for (const X of [r.min[0], r.max[0]])
    for (const Y of [r.min[1], r.max[1]])
      for (const Z of [r.min[2], r.max[2]]) {
        const p = [q.x + s * (c * X + sn * Z), (q.y || 0) + s * Y, q.z + s * (-sn * X + c * Z)];
        for (let k = 0; k < 3; k++) {
          mn[k] = Math.min(mn[k], p[k]);
          mx[k] = Math.max(mx[k], p[k]);
        }
      }
  return { mn, mx };
}
function boiteScene() {
  const s = sceneCourante();
  if (!s || !s.items.length) return null;
  const mn = [1e9, 1e9, 1e9],
    mx = [-1e9, -1e9, -1e9];
  let ok = false;
  s.items.forEach((_, i) => {
    const b = boiteItem(i);
    if (!b) return;
    ok = true;
    for (let k = 0; k < 3; k++) {
      mn[k] = Math.min(mn[k], b.mn[k]);
      mx[k] = Math.max(mx[k], b.mx[k]);
    }
  });
  return ok ? { mn, mx } : null;
}
// le sol, le brouillard, l'ombre du soleil et la vue suivent la taille de la scène
function cadrerScene(recentrer) {
  const s = sceneCourante(),
    b = boiteScene() || { mn: [-2, 0, -2], mx: [2, 2, 2] },
    mn = b.mn,
    mx = b.mx;
  const taille3 = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2], 2);
  const ciel = s && s.items.length && s.items.every(q => (parCle(q.m) || {}).sol === 0);
  sol.visible = !ciel;
  scene3.background = new THREE.Color(FOND.couleur(ciel));
  sol.scale.setScalar(Math.max(160, taille3 * 3));
  scene3.fog.near = Math.max(120, taille3 * 4);
  scene3.fog.far = Math.max(480, taille3 * 12);
  const cx = (mn[0] + mx[0]) / 2,
    cy = (mn[1] + mx[1]) / 2,
    cz = (mn[2] + mx[2]) / 2,
    sc = Math.max(12, taille3 * 1.6);
  sun.target.position.set(cx, 0, cz);
  sun.position.set(cx + SUN.x * 200, SUN.y * 200, cz + SUN.z * 200);
  const c = sun.shadow.camera;
  c.left = -sc;
  c.right = sc;
  c.top = sc;
  c.bottom = -sc;
  c.near = 1;
  c.far = Math.max(460, taille3 * 6);
  if (c.updateProjectionMatrix) c.updateProjectionMatrix();
  Object.assign(vue, { cx, cy, cz, R: 0.5 * Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) * 1.06 || 3 });
  if (recentrer) recentrerVue({ az: 30, el: 20 });
  markDirty();
}
// l'anneau doré au sol sous le modèle choisi
SC.anneau = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0x5b7cfa }));
SC.anneau.rotation.x = -Math.PI / 2;
function majAnneau() {
  const s = sceneCourante(),
    on = SC.on && s && SC.sel >= 0 && SC.sel < s.items.length;
  if (!on) {
    scene3.remove(SC.anneau);
    return;
  }
  const b = boiteItem(SC.sel);
  if (!b) return;
  const q = s.items[SC.sel],
    r = Math.max(0.4, Math.hypot(b.mx[0] - b.mn[0], b.mx[2] - b.mn[2]) / 2) * 1.02;
  SC.anneau.scale.set(r, r, 1);
  SC.anneau.position.set((b.mn[0] + b.mx[0]) / 2, (q.y || 0) + 0.04, (b.mn[2] + b.mx[2]) / 2);
  if (!SC.anneau.parent) scene3.add(SC.anneau);
}
function majEtiqsSc() {
  const s = sceneCourante();
  if (!s || !SC.etiq) {
    window.__etq = [];
    $('#etiqs').innerHTML = '';
    return;
  }
  const l = s.items.map((q, i) => {
    const b = boiteItem(i) || { mn: [q.x, 0, q.z], mx: [q.x, 1, q.z] },
      it = parCle(q.m);
    return { x: (b.mn[0] + b.mx[0]) / 2, y: b.mx[1] + 0.3, z: (b.mn[2] + b.mx[2]) / 2, t: nomCourt(it ? it.n : q.m) };
  });
  window.__etq = l;
  buildEtiqs(l);
  l.forEach((q, i) => q.el.classList.toggle('choisie', i === SC.sel));
}

// ---------------------------------------------------------------- l'historique (annuler, rétablir) et l'enregistrement
function changerSc(fn, refaire, recadrer) {
  const s = sceneCourante();
  SC.hist.push(JSON.stringify(s.items));
  if (SC.hist.length > 60) SC.hist.shift();
  SC.redo = [];
  fn();
  s.q = Date.now();
  sauverScenes();
  if (refaire) synchroniser(!!recadrer);
  else placerTous();
  majBarresSc();
}
function annulerSc() {
  const s = sceneCourante();
  if (!SC.hist.length) return;
  SC.redo.push(JSON.stringify(s.items));
  s.items = JSON.parse(SC.hist.pop());
  SC.sel = Math.min(SC.sel, s.items.length - 1);
  sauverScenes();
  synchroniser(false);
  messageSc('Annulé.', 1200);
}
function retablirSc() {
  const s = sceneCourante();
  if (!SC.redo.length) return;
  SC.hist.push(JSON.stringify(s.items));
  s.items = JSON.parse(SC.redo.pop());
  SC.sel = Math.min(SC.sel, s.items.length - 1);
  sauverScenes();
  synchroniser(false);
  messageSc('Rétabli.', 1200);
}

// ---------------------------------------------------------------- toucher et glisser (appelé par 07-gestes.js)
function posSc(e) {
  const r = cv.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
}
// le rayon qui part de la caméra et passe sous le doigt (coordonnées de la scène)
function rayonSc(x, y) {
  majCam();
  const p = [cam.position.x, cam.position.y, cam.position.z],
    t = [vue.tx - p[0], vue.ty - p[1], vue.tz - p[2]],
    lt = Math.hypot(...t),
    f = t.map(v => v / lt);
  let r = [f[1] * 0 - f[2] * 1, f[2] * 0 - f[0] * 0, f[0] * 1 - f[1] * 0];
  const lr = Math.hypot(...r) || 1;
  r = r.map(v => v / lr);
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]],
    w = cv.clientWidth || 1,
    h = cv.clientHeight || 1,
    th = Math.tan((cam.fov * Math.PI) / 360),
    sx = (x / w) * 2 - 1,
    sy = 1 - (y / h) * 2;
  const d = [0, 1, 2].map(k => f[k] + r[k] * sx * th * (w / h) + u[k] * sy * th),
    ld = Math.hypot(...d);
  return { o: p, d: d.map(v => v / ld) };
}
// le modèle sous le doigt : le plus proche dont la boîte (dans son repère, tourné et à sa taille) est touchée
function viserSc(x, y) {
  const s = sceneCourante(),
    ry = rayonSc(x, y);
  let best = -1,
    bt = 1e18;
  s.items.forEach((q, i) => {
    const o = SC.objs[i];
    if (!o) return;
    const a = (-(q.ry || 0) * Math.PI) / 180,
      c = Math.cos(a),
      sn = Math.sin(a),
      sc = q.s || 1;
    const P = [ry.o[0] - q.x, ry.o[1] - (q.y || 0), ry.o[2] - q.z],
      lo = [(c * P[0] + sn * P[2]) / sc, P[1] / sc, (-sn * P[0] + c * P[2]) / sc],
      ld = [(c * ry.d[0] + sn * ry.d[2]) / sc, ry.d[1] / sc, (-sn * ry.d[0] + c * ry.d[2]) / sc];
    let t0 = 0,
      t1 = 1e9;
    for (let k = 0; k < 3; k++) {
      if (Math.abs(ld[k]) < 1e-12) {
        if (lo[k] < o.r.min[k] || lo[k] > o.r.max[k]) return;
        continue;
      }
      let ta = (o.r.min[k] - lo[k]) / ld[k],
        tb = (o.r.max[k] - lo[k]) / ld[k];
      if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta);
      t1 = Math.min(t1, tb);
      if (t0 > t1) return;
    }
    if (t0 < bt) {
      bt = t0;
      best = i;
    }
  });
  return best;
}
// où le rayon coupe le plan horizontal de hauteur y (null s'il le rate ou presque à plat)
function surPlan(x, y, h) {
  const r = rayonSc(x, y);
  if (Math.abs(r.d[1]) < 0.02) return null;
  const t = (h - r.o[1]) / r.d[1];
  if (t <= 0) return null;
  return [r.o[0] + r.d[0] * t, r.o[2] + r.d[2] * t];
}
// mètres par pixel à la distance du modèle choisi
function metreParPixel(i) {
  const q = sceneCourante().items[i],
    d = Math.hypot(cam.position.x - q.x, cam.position.y - (q.y || 0), cam.position.z - q.z);
  return (2 * d * Math.tan((cam.fov * Math.PI) / 360)) / Math.max(1, cv.clientHeight);
}
function sceneDown(e) {
  if (ptrs.size > 1) {
    if (SC.g && SC.g.change) finGesteSc();
    SC.g = null;
    return;
  }
  const [x, y] = posSc(e);
  SC.g = { id: e.pointerId, x0: x, y0: y, t0: performance.now(), bouge: false };
  if (SC.outil === 'vue') return;
  // avec un outil : le doigt posé sur un modèle le choisit tout de suite
  const i = viserSc(x, y);
  if (i >= 0 && i !== SC.sel) {
    SC.sel = i;
    majAnneau();
    majEtiqsSc();
    majBarresSc();
  }
  if (SC.sel < 0) return;
  const q = sceneCourante().items[SC.sel];
  SC.g.avant = JSON.stringify(sceneCourante().items);
  SC.g.q0 = Object.assign({}, q);
  SC.g.p0 = surPlan(x, y, q.y || 0);
  SC.g.k = metreParPixel(SC.sel);
}
function sceneGlisse(e) {
  const g = SC.g;
  if (!g || e.pointerId !== g.id || ptrs.size > 1) return false;
  const [x, y] = posSc(e),
    dx = x - g.x0,
    dy = y - g.y0;
  if (!g.bouge && Math.hypot(dx, dy) > 8) g.bouge = true;
  if (SC.outil === 'vue' || SC.sel < 0 || !g.q0) return false;
  if (!g.bouge) return true;
  const q = sceneCourante().items[SC.sel],
    q0 = g.q0;
  if (SC.outil === 'bouge') {
    const p = surPlan(x, y, q0.y || 0);
    if (p && g.p0) {
      q.x = q0.x + p[0] - g.p0[0];
      q.z = q0.z + p[1] - g.p0[1];
    } else {
      const az = (vue.az * Math.PI) / 180;
      q.x = q0.x + (dx * Math.cos(az) + dy * Math.sin(az)) * g.k;
      q.z = q0.z + (-dx * Math.sin(az) + dy * Math.cos(az)) * g.k;
    }
    q.x = Math.round(q.x * 20) / 20;
    q.z = Math.round(q.z * 20) / 20;
  } else if (SC.outil === 'haut') q.y = Math.max(-50, Math.round(((q0.y || 0) - dy * g.k) * 20) / 20);
  else if (SC.outil === 'tourne') q.ry = degres(Math.round(((q0.ry || 0) + dx * 0.6) / 5) * 5);
  else if (SC.outil === 'taille')
    q.s = Math.max(0.05, Math.min(20, Math.round((q0.s || 1) * Math.exp(-dy * 0.006) * 100) / 100));
  g.change = true;
  placer(SC.sel);
  majAnneau();
  majEtiqsSc();
  majInfoSc();
  return true;
}
function finGesteSc() {
  const g = SC.g;
  if (!g || !g.change) return;
  SC.hist.push(g.avant);
  if (SC.hist.length > 60) SC.hist.shift();
  SC.redo = [];
  sceneCourante().q = Date.now();
  sauverScenes();
  cadrerScene(false);
  majBarresSc();
}
function sceneUp(e) {
  const g = SC.g;
  if (!g || e.pointerId !== g.id) return;
  SC.g = null;
  if (g.change) return finGesteSc();
  if (g.bouge || performance.now() - g.t0 > 600) return;
  // un toucher : choisir le modèle sous le doigt (rien dessous : plus rien de choisi, le doigt tourne la vue)
  const i = viserSc(g.x0, g.y0);
  SC.sel = i;
  if (i >= 0 && SC.outil === 'vue') SC.outil = 'bouge';
  if (i < 0) SC.outil = 'vue';
  majAnneau();
  majEtiqsSc();
  majBarresSc();
}

// ---------------------------------------------------------------- les barres
function majInfoSc() {
  const s = sceneCourante(),
    d = $('#scinfo');
  if (!s) return;
  if (SC.msg && performance.now() < SC.msgT) {
    d.textContent = SC.msg;
    return;
  }
  if (!s.items.length) d.textContent = 'Scène vide : touche « ＋ Ajouter » pour y mettre un modèle.';
  else if (SC.sel < 0) d.textContent = 'Touche un modèle pour le choisir. Deux doigts : zoom et déplacement de la vue.';
  else {
    const q = s.items[SC.sel],
      it = parCle(q.m);
    d.textContent =
      nomCourt(it ? it.n : q.m) +
      ' · x ' +
      fr(q.x) +
      ' · z ' +
      fr(q.z) +
      ' · hauteur ' +
      fr(q.y || 0) +
      ' m · ' +
      degres(q.ry || 0) +
      '° · ×' +
      fr(q.s || 1, 2);
  }
}
function messageSc(t, ms) {
  SC.msg = t;
  SC.msgT = performance.now() + (ms || 2500);
  majInfoSc();
  setTimeout(majInfoSc, (ms || 2500) + 40);
}
function majBarresSc() {
  const s = sceneCourante();
  if (!s) return;
  // la barre du haut (étape 10) : « SCÈNE · n modèles », puis son nom et une petite flèche (toucher : mes scènes)
  const nm = cree('b', '', s.nom);
  nm.appendChild(ico('bas'));
  $('#scnom').replaceChildren(cree('span', 'msur', 'Scène · ' + s.items.length + (s.items.length > 1 ? ' modèles' : ' modèle')), nm);
  $('#scannule').disabled = !SC.hist.length;
  $('#screfait').disabled = !SC.redo.length;
  const l = $('#scitems');
  l.innerHTML = '';
  const aj = bouton('＋ Ajouter', false, ajouterDepuisListe, 'ajout');
  aj.id = 'scajout';
  l.appendChild(aj);
  s.items.forEach((q, i) => {
    const it = parCle(q.m),
      b = bouton(nomCourt(it ? it.n : q.m), i === SC.sel, () => {
        SC.sel = SC.sel === i ? -1 : i;
        if (SC.sel >= 0 && SC.outil === 'vue') SC.outil = 'bouge';
        if (SC.sel < 0) SC.outil = 'vue';
        majAnneau();
        majEtiqsSc();
        majBarresSc();
      });
    b.dataset.i = i;
    // l'icône au trait de sa catégorie (11-ranger.js), devant son nom
    if (it) b.prepend(ico(ICONE_GROUPE(it.groupe)));
    l.appendChild(b);
  });
  const on = l.querySelector('button.on');
  if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  for (const b of $$('#scoutils [data-o]')) b.classList.toggle('on', b.dataset.o === SC.outil);
  for (const b of $$('#scoutils .sel')) b.disabled = SC.sel < 0;
  majInfoSc();
}
// ---------------------------------------------------------------- les feuilles (⋯, réglages d'un modèle, mes scènes)
function feuilleSc(titre, remplir) {
  $('#edstitre').textContent = titre;
  const c = $('#edscorps');
  c.innerHTML = '';
  remplir(c);
  $('#edsheet').hidden = false;
  c.scrollTop = 0;
}
function fermerFeuilleSc() {
  $('#edsheet').hidden = true;
}
function reglagesItem() {
  const s = sceneCourante(),
    q = s && s.items[SC.sel],
    it = q && parCle(q.m);
  if (!it) return;
  feuilleSc('Réglages : ' + nomCourt(it.n), c => {
    const rang = () => {
      const r = cree('div', 'rangR');
      c.appendChild(r);
      return r;
    };
    const maj = fn => () => {
      changerSc(fn, true);
      reglagesItem();
    };
    if (it.t === 'bat' || it.t === 'niv') {
      c.appendChild(cree('b', 'titreN', it.ex ? 'Exemplaire' : 'Niveau'));
      const r = rang();
      for (let n = 1; n <= (it.nmax || 6); n++)
        r.appendChild(
          bouton(
            String(n),
            (q.lvl || 1) === n,
            maj(() => (q.lvl = n))
          )
        );
    }
    if (it.t === 'hero' || it.t === 'arme' || it.t === 'el' || (it.t === 'niv' && it.el0)) {
      c.appendChild(cree('b', 'titreN', 'Élément'));
      const r = rang();
      for (const e of ELS) {
        const b = bouton(
          '',
          (q.el || it.el0 || 'feu') === e,
          maj(() => (q.el = e)),
          'dot'
        );
        b.setAttribute('aria-label', NOMEL[e]);
        const i = cree('i');
        i.style.background = hexc(K.EL[e].main);
        b.appendChild(i);
        r.appendChild(b);
      }
    }
    if (it.t === 'hero')
      c.appendChild(
        bouton(
          'Armé : ' + (q.arme ? 'oui' : 'non'),
          !!q.arme,
          maj(() => (q.arme = q.arme ? 0 : 1))
        )
      );
    for (const v of it.sel || []) {
      c.appendChild(cree('b', 'titreN', v.nom));
      const r = rang();
      for (const [val, nom] of v.vals)
        r.appendChild(
          bouton(
            nom,
            String((q.sel || {})[v.id]) === String(val),
            maj(() => ((q.sel = q.sel || {})[v.id] = val))
          )
        );
    }
    c.appendChild(
      bouton('Remettre droit (sans rotation, taille ×1, posé au sol)', false, () => {
        changerSc(() => Object.assign(q, { ry: 0, s: 1, y: 0 }));
        fermerFeuilleSc();
      })
    );
  });
}
function copierItem() {
  const s = sceneCourante(),
    q = s && s.items[SC.sel];
  if (!q) return;
  if (s.items.length >= 12) return messageSc('12 modèles au plus dans une scène.', 3000);
  changerSc(
    () => {
      const b = boiteItem(SC.sel),
        n = JSON.parse(JSON.stringify(q));
      n.x = Math.round((q.x + (b ? b.mx[0] - b.mn[0] : 2) + 0.5) * 10) / 10;
      s.items.push(n);
      SC.sel = s.items.length - 1;
    },
    true,
    true
  );
  messageSc('Copié : la copie est à côté.', 2500);
}
function retirerItem() {
  const s = sceneCourante();
  if (!s || SC.sel < 0) return;
  const it = parCle(s.items[SC.sel].m);
  changerSc(() => {
    s.items.splice(SC.sel, 1);
    SC.sel = -1;
    SC.outil = 'vue';
  }, true);
  messageSc('« ' + nomCourt(it ? it.n : '') + ' » retiré de la scène (↶ pour le remettre).', 3000);
}
const LIEN_SCENES = LIEN_DESSIN.replace(/\/images$/, '/scenes');
function envoyerScene() {
  const s = sceneCourante();
  if (!s) return;
  const nom =
    (s.nom || 'scene')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'scene';
  const data = JSON.stringify({ nom: s.nom, page: PAGE, items: s.items }, null, 1),
    a = cree('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  a.download = 'scene-' + nom + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  feuilleSc('Envoyer la scène', c => {
    texteM(c, 'Le fichier « scene-' + nom + '.json » est dans tes Téléchargements.');
    texteM(
      c,
      'Dépose-le sur la page qui s’ouvre (dossier dessin/scenes), puis dis à ton Claude ce que tu veux en faire.'
    );
    const l = cree('a', 'lien');
    l.href = LIEN_SCENES;
    l.target = '_blank';
    l.rel = 'noopener';
    l.innerHTML = '<span>Ouvrir la page d’envoi</span><span>&#8599;</span>';
    c.appendChild(l);
  });
}
function mesScenes() {
  feuilleSc('Mes scènes', c => {
    for (const s of scenesIci().sort((a, b) => (b.q || 0) - (a.q || 0))) {
      const l = cree('div', 'ligneSc'),
        b = bouton(
          (s.id === SCST.cur ? '✓ ' : '') +
            s.nom +
            ' · ' +
            s.items.length +
            ' modèle' +
            (s.items.length > 1 ? 's' : ''),
          s.id === SCST.cur,
          () => {
            fermerFeuilleSc();
            if (s.id !== SCST.cur) {
              SCST.cur = s.id;
              sauverScenes();
              SC.sel = -1;
              SC.hist = [];
              SC.redo = [];
              synchroniser(true);
            }
          }
        );
      const x = bouton('', false, () => effacerScene(s), 'danger');
      x.appendChild(ico('corbeille'));
      x.setAttribute('aria-label', 'Effacer la scène ' + s.nom);
      l.appendChild(b);
      l.appendChild(x);
      c.appendChild(l);
    }
    const autres = SCST.l.filter(s => (s.page || 'index.html') !== PAGE);
    if (autres.length)
      texteM(
        c,
        autres.length +
          ' autre(s) scène(s) sur les autres pages (' +
          [...new Set(autres.map(s => PAGES_NOM[s.page] || s.page))].join(', ') +
          ').'
      );
    c.appendChild(
      bouton('＋ Nouvelle scène (vide)', false, () => {
        fermerFeuilleSc();
        nouvelleScene();
        SC.sel = -1;
        SC.hist = [];
        SC.redo = [];
        synchroniser(true);
      })
    );
  });
}
function effacerScene(s) {
  feuilleSc('Effacer « ' + s.nom + ' » ?', c => {
    texteM(c, 'La scène disparaît de ce téléphone (les modèles, eux, restent).');
    c.appendChild(
      bouton(
        'Oui, effacer la scène',
        false,
        () => {
          SCST.l = SCST.l.filter(x => x !== s);
          if (SCST.cur === s.id) {
            SCST.cur = null;
            if (!scenesIci().length) nouvelleScene();
            else SCST.cur = scenesIci()[0].id;
          }
          sauverScenes();
          SC.sel = -1;
          SC.hist = [];
          SC.redo = [];
          synchroniser(true);
          mesScenes();
        },
        'danger'
      )
    );
    c.appendChild(bouton('Annuler', false, mesScenes));
  });
}
function renommerScene() {
  const s = sceneCourante(),
    champ = cree('input');
  feuilleSc('Renommer la scène', c => {
    champ.type = 'text';
    champ.id = 'scnomch';
    champ.value = s.nom;
    champ.maxLength = 40;
    champ.setAttribute('enterkeyhint', 'done');
    c.appendChild(champ);
    const ok = () => {
      const v = champ.value.replace(/\s+/g, ' ').trim();
      if (!v) return champ.focus();
      s.nom = v;
      sauverScenes();
      fermerFeuilleSc();
      majBarresSc();
    };
    champ.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        ok();
      }
    });
    c.appendChild(bouton('✓ Enregistrer le nom', false, ok, 'oui'));
  });
  try {
    champ.focus();
    champ.select();
  } catch (_) {}
}
// une ligne de feuille avec son icône au trait (étape 10 : plus d'émoji)
function ligneSc(ic, t, fn, cls) {
  const b = bouton('', false, fn, cls);
  b.append(ico(ic), cree('span', '', t));
  return b;
}
function plusScene() {
  const s = sceneCourante();
  feuilleSc('Scène : ' + s.nom, c => {
    c.appendChild(
      ligneSc('camera', 'Photo de la scène', () => {
        fermerFeuilleSc();
        ouvrirPhoto();
      })
    );
    c.appendChild(ligneSc('dossier', 'Mes scènes (' + scenesIci().length + ')', mesScenes));
    c.appendChild(ligneSc('crayon', 'Renommer la scène', renommerScene));
    c.appendChild(
      ligneSc('copier', 'Faire une copie de cette scène', () => {
        const n = nouvelleScene('Copie de ' + s.nom);
        n.items = JSON.parse(JSON.stringify(s.items));
        sauverScenes();
        fermerFeuilleSc();
        synchroniser(false);
        majBarresSc();
        messageSc('Copie faite : tu travailles maintenant sur « ' + n.nom + ' ».', 3500);
      })
    );
    c.appendChild(
      bouton('Noms au-dessus des modèles : ' + (SC.etiq ? 'oui' : 'non'), SC.etiq, () => {
        SC.etiq = !SC.etiq;
        majEtiqsSc();
        plusScene();
      })
    );
    c.appendChild(
      bouton('Animation : ' + (S.anim ? 'oui' : 'non'), S.anim, () => {
        S.anim = !S.anim;
        markDirty();
        plusScene();
      })
    );
    c.appendChild(ligneSc('envoi', 'Envoyer la scène à mon Claude', envoyerScene, 'bleu'));
    const m = cree('div', 'mode');
    m.innerHTML =
      '<b>Comment ça marche</b><ol><li>« ＋ Ajouter » : choisis un modèle dans la liste.</li><li>Touche un modèle pour le choisir (anneau doré), puis glisse un doigt : Déplacer, Hauteur, Tourner ou Taille.</li><li>Deux doigts : zoom et déplacement de la vue. « Vue » : un doigt fait tourner la vue.</li><li>La scène reste sur ce téléphone ; « Envoyer » la donne à ton Claude.</li></ol>';
    c.appendChild(m);
  });
}
// ---------------------------------------------------------------- les boutons
$('#scfini').addEventListener('click', sortirScene);
$('#scnom').addEventListener('click', mesScenes);
$('#scannule').addEventListener('click', annulerSc);
$('#screfait').addEventListener('click', retablirSc);
$('#scplus').addEventListener('click', plusScene);
for (const b of $$('#scoutils [data-o]'))
  b.addEventListener('click', () => {
    SC.outil = b.dataset.o;
    if (SC.outil !== 'vue' && SC.sel < 0) messageSc('Touche d’abord un modèle (ou son bouton en bas).', 2500);
    majBarresSc();
  });
$('#sccopie').addEventListener('click', copierItem);
$('#screglages').addEventListener('click', reglagesItem);
$('#scretire').addEventListener('click', retirerItem);
