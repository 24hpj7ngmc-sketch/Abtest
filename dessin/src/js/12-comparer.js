// « Comparer » (demandé par le dessinateur le 02/12 : « simplifier la comparaison directe d'un avant / pendant / après le travail effectué,
// par l'opérateur humain et l'agent IA ») : les étapes d'un modèle, côte à côte, en rideau ou une par une, vues sous le même angle.
// Les étapes (dans l'ordre) : ✍️ ses dessins (MODELS[k].dessins : chemins dans dessin/images/, ex. 'divers/dragon-feu-croquis.png'),
// 🎮 la version du jeu (si sa proposition la change), 🤖 les versions publiées par son Claude (l'historique git que fabriquer.py injecte,
// VERSIONS_GZ ; une version qui ne change pas ce modèle est sautée), 🤖 maintenant, puis 🛠 ses retouches (envoyées, et sur ce téléphone).
// Trois places : Avant, Pendant (facultatif), Après ; on choisit l'étape de chacune. Un doigt tourne toutes les vues ensemble.
// La famille (demandée par le dessinateur le 02/12 au soir, sur son dragon : « avant / pendant / après ») : un modèle qui est la suite
// d'un autre le dit (MODELS['dragon.feu.v2'].depuis = 'dragon.feu') ; Comparer montre alors tout le chemin, de son premier dessin au
// dernier modèle : Avant = le premier dessin, Pendant = le modèle d'avant tel qu'il est, Après = le dernier modèle (MODELS[k].court :
// son nom court sur les étiquettes, ex. « Dragon tête 2 »).
// Le dessin : les vues 3D sont dessinées l'une après l'autre dans le canvas 3D (même caméra, chacune à la forme de son panneau),
// puis recopiées dans le canvas #cpcv (posé par-dessus, il ne prend pas les doigts).
const CP = {
  on: false,
  mode: 'cote',
  etats: [],
  choix: [-1, -1, -1],
  montre: 2,
  div: 0.5,
  alterne: null,
  panneaux: [],
  k: null,
  ctx: null,
  animAvant: true,
  cherche: false,
  boite: null
};
const PLACES = ['Avant', 'Pendant', 'Après'];
// d'où vient chaque étape : une icône au trait (étape 10 : plus d'émoji), les mêmes que les origines de la page 3D
const QUI = { dessin: 'main', retouches: 'outil', jeu: 'globe', version: 'etincelle', maintenant: 'etincelle' };
// une icône d'origine suivie de son texte
const quiEt = (type, t) => {
  const f = document.createDocumentFragment();
  const i = ico(QUI[type] || 'etincelle', 'qui');
  i.dataset.ico = QUI[type] || 'etincelle';
  f.append(i, t);
  return f;
};
// la légende des icônes, sous la liste des étapes
function legendeCp(c, suite) {
  const p = texteM(c, '');
  p.className = 'cpleg';
  for (const [type, t] of [['dessin', 'ton dessin'], ['retouches', 'tes retouches'], ['version', 'ton Claude'], ['jeu', 'le jeu']]) {
    const s = cree('span');
    s.append(quiEt(type, t));
    p.appendChild(s);
  }
  if (suite) p.append(suite);
}
const dateCourte = iso => {
  try {
    return new Date(iso)
      .toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
      .replace(',', '');
  } catch (_) {
    return '';
  }
};
const messageCourt = m => {
  m = String(m || '')
    .replace(/^Atelier\s*:\s*/, '')
    .replace(/\s*\([^)]*\)/g, '')
    .trim();
  return m.charAt(0).toUpperCase() + m.slice(1);
};
const nomDessin = p =>
  p
    .split('/')
    .pop()
    .replace(/\.[a-z]+$/i, '')
    .replace(/[-_]+/g, ' ');

// ---------------------------------------------------------------- l'historique : décompressé une fois, puis chaque version refaite
// à partir de la suivante (différences ligne à ligne de fabriquer.py)
let VERS = null;
function appliquerOps(a, ops) {
  const r = [];
  let i = 0;
  for (const o of ops) {
    if (typeof o === 'number') {
      if (o > 0) for (let k = 0; k < o; k++) r.push(a[i++]);
      else i -= o;
    } else for (const l of o) r.push(l);
  }
  return r;
}
async function versionsDecodees() {
  if (VERS) return VERS;
  VERS = {};
  if (!VERSIONS_GZ || typeof DecompressionStream === 'undefined') return VERS;
  try {
    const bin = Uint8Array.from(atob(VERSIONS_GZ), c => c.charCodeAt(0)),
      txt = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text(),
      data = JSON.parse(txt);
    for (const f in data) {
      const q = data[f];
      let lignes = q.base.split('\n');
      const l = [Object.assign({}, q.c[0], { texte: q.base })];
      q.diffs.forEach((d, i) => {
        lignes = appliquerOps(lignes, d);
        l.push(Object.assign({}, q.c[i + 1], { texte: lignes.join('\n') }));
      });
      VERS[f] = l;
    }
  } catch (e) {
    erreurs.push('versions : ' + (e && e.message));
  }
  return VERS;
}
// les modèles d'une ancienne version d'un fichier : son code tourne à part, avec un MODELS à lui (qui voit ceux d'aujourd'hui)
function modelesDe(texte) {
  const M = Object.create(MODELS);
  try {
    new Function('K', 'SH', 'MODELS', texte)(K, typeof SH !== 'undefined' ? SH : undefined, M);
  } catch (_) {
    return null;
  }
  return M;
}
// l'empreinte d'un modèle (pièces, matrices, formes, animations) : deux versions à la même empreinte sont le même modèle
function empreinteDe(f, ctx) {
  const c2 = Object.assign({}, ctx);
  c2.P = K.EL[c2.el] || K.EL.feu;
  const rec = f(c2),
    p = piecesDe(rec);
  return (
    empreinte(p) +
    '|' +
    JSON.stringify(p.map(q => [q.name, q.parent || '', q.pivot || 0, q.anim || 0])) +
    '|' +
    (rec.scale || 1)
  );
}

// ---------------------------------------------------------------- les étapes du modèle affiché
function dessinsDe(k) {
  const f = MODELS[k],
    l = f && Array.isArray(f.dessins) ? f.dessins : null,
    tous = IMAGES_DEPOT || [];
  if (l) return l.map(p => (p.startsWith('images/') ? p : 'images/' + p)).filter(p => tous.includes(p));
  // sans liste : les dessins dont le nom commence comme la clé (requin.eau → requin-eau…), 4 au plus
  const parts = k.split('.');
  for (let n = parts.length; n >= 2; n--) {
    const pre = parts.slice(0, n).join('-'),
      t = tous.filter(p => p.split('/').pop().startsWith(pre));
    if (t.length) return t.slice(0, 4);
  }
  return [];
}
// la famille d'un modèle (MODELS[k].depuis), du plus ancien au plus récent ; seul, il est sa propre famille
function famille(k) {
  const dep = c =>
    MODELS[c] && typeof MODELS[c].depuis === 'string' && typeof MODELS[MODELS[c].depuis] === 'function'
      ? MODELS[c].depuis
      : null;
  let r = k;
  const vus = new Set([k]);
  while (dep(r) && !vus.has(dep(r))) {
    r = dep(r);
    vus.add(r);
  }
  const L = [r];
  for (let i = 0; i < L.length; i++)
    for (const c of Object.keys(MODELS))
      if (dep(c) === L[i] && !L.includes(c) && typeof MODELS[c] === 'function' && parCle(c)) L.push(c);
  return L;
}
const nomEtape = k => {
  const f = MODELS[k],
    it = parCle(k);
  return (f && f.court) || nomCourt(it ? it.n : k);
};
// sur les boutons du bas (étroits) : le nom sans les mots que toute la famille partage au début (« Dragon tête 1 » → « Tête 1 »)
function nomsPuces(fam) {
  const N = fam.map(k => nomEtape(k).split(/\s+/)),
    min = Math.min(...N.map(w => w.length)),
    r = {};
  let c = 0;
  while (c < min && N.every(w => w[c] === N[0][c])) c++;
  fam.forEach((k, i) => {
    let w = N[i].slice(c);
    if (!w.length) w = N[i];
    else if (w.every(x => /^\d+$/.test(x)) && c > 0) w = N[i].slice(c - 1);
    const t = w.join(' ');
    r[k] = t.charAt(0).toUpperCase() + t.slice(1);
  });
  return r;
}
async function chercherEtats() {
  const k = CP.k,
    ctx = CP.ctx,
    L = [],
    fam = famille(k),
    plus = fam.length > 1,
    puces = plus ? nomsPuces(fam) : {};
  const vus = new Set();
  const V = fam.some(m => PROP.has(m)) ? await versionsDecodees() : {},
    fichiers = Object.keys(V),
    total = fichiers.reduce((s, f) => s + V[f].length, 0) * fam.length;
  let n = 0;
  for (const m of fam) {
    const nom = plus ? nomEtape(m) : '',
      puce = puces[m] || '';
    // ses dessins (ceux qu'un modèle d'avant a déjà montrés ne reviennent pas), puis les versions de son Claude
    for (const src of dessinsDe(m))
      if (!vus.has(src)) {
        vus.add(src);
        L.push({ type: 'dessin', titre: 'Ton dessin', detail: nomDessin(src), src });
      }
    if (m === k && PROP.has(k) && typeof MODELS_JEU !== 'undefined' && MODELS_JEU[k])
      L.push({ type: 'jeu', titre: 'Version du jeu', detail: 'avant ta proposition', jeu: true, k });
    let actuelle = null;
    try {
      actuelle = empreinteDe(MODELS[m], ctx);
    } catch (_) {}
    const vers = [];
    if (PROP.has(m)) {
      for (const f of fichiers) {
        // du plus ancien au plus récent
        for (const v of V[f].slice().reverse()) {
          n++;
          if (!CP.on) return;
          if (v.M === undefined) v.M = modelesDe(v.texte);
          const M = v.M;
          if (!M || !Object.prototype.hasOwnProperty.call(M, m) || typeof M[m] !== 'function') continue;
          majTitreCp('Recherche des versions… ' + n + ' / ' + total);
          await new Promise(r => setTimeout(r, 0));
          let e;
          try {
            e = empreinteDe(M[m], ctx);
          } catch (_) {
            continue;
          }
          const der = vers[vers.length - 1];
          if (der && der.emp === e) continue;
          vers.push({
            type: 'version',
            titre: plus ? nom + ' · version de ton Claude' : 'Version de ton Claude',
            date: v.d,
            detail: messageCourt(v.m),
            msg: v.m,
            f: M[m],
            emp: e,
            k: m,
            nom,
            puce
          });
        }
      }
    } else n += total / fam.length;
    // la dernière version publiée qui donne le modèle d'aujourd'hui devient « Maintenant » (avec sa date et son message)
    let maint = {
      type: 'maintenant',
      titre: plus ? nom + ' · maintenant' : 'Maintenant',
      detail: 'le code d’aujourd’hui',
      k: m,
      nom,
      puce
    };
    if (vers.length && vers[vers.length - 1].emp === actuelle) {
      const v = vers.pop();
      maint = Object.assign(maint, { date: v.date, detail: v.detail, msg: v.msg });
    }
    L.push(...vers, maint);
    if (m !== k) continue;
    // ses retouches (envoyées, puis sur ce téléphone) : seulement si elles s'appliquent encore au modèle d'aujourd'hui
    const c2 = Object.assign({}, ctx);
    c2.P = K.EL[c2.el] || K.EL.feu;
    for (const [seul, titre] of [
      ['depot', 'Tes retouches envoyées'],
      ['local', 'Tes retouches (sur ce téléphone)']
    ]) {
      try {
        if (retoucherRecette(k, c2, MODELS[k](c2), seul).etat === seul)
          L.push({ type: 'retouches', titre, detail: 'faites à la main dans Retoucher', ret: seul, k, nom, puce });
      } catch (_) {}
    }
  }
  return L;
}
// les choix de départ : Avant = la première étape (son dessin s'il y en a un), Après = la dernière, Pendant = celle du milieu ;
// dans une famille : Après = le dernier modèle tel qu'il est, Pendant = le modèle d'avant tel qu'il est
function choixDepart() {
  const n = CP.etats.length;
  if (n === 1) return [-1, -1, 0];
  const fam = [...new Set(CP.etats.filter(e => e.k).map(e => e.k))];
  if (fam.length > 1) {
    const dernier = k => CP.etats.map(e => e.k).lastIndexOf(k),
      b = dernier(fam[fam.length - 1]),
      m = dernier(fam[fam.length - 2]);
    return [0, m > 0 && m < b ? m : -1, b];
  }
  const a = 0,
    b = n - 1,
    m = b - a >= 2 ? Math.floor((a + b + 1) / 2) : -1;
  return [a, m, b];
}

// ---------------------------------------------------------------- entrer, sortir
async function entrerComparer() {
  if (R.on || SC.on || CP.on || !S.it || !renderer) return false;
  if (sceneInfo && sceneInfo.erreur) return false;
  const it = S.it;
  fermerPlus();
  // Comparer s'ouvre depuis l'éditeur de la page 3D, et y revient (12-page3d.js)
  ouvrirEditeur(true);
  CP.it = it;
  CP.k = cleModele(it);
  CP.ctx = ctxPour(it, S.lvl);
  CP.on = true;
  CP.etats = [];
  CP.choix = [-1, -1, -1];
  CP.panneaux = [];
  CP.boite = null;
  CP.animAvant = S.anim;
  S.anim = false;
  for (const o of courant) scene3.remove(o);
  courant = [];
  window.__etq = [];
  $('#etiqs').innerHTML = '';
  repere.visible = false;
  emprise.visible = false;
  document.body.classList.add('comparer');
  taille();
  majTitreCp('Recherche des versions…');
  majBarresCp();
  let L = [];
  try {
    L = await chercherEtats();
  } catch (e) {
    erreurs.push('comparer : ' + (e && e.message));
  }
  if (!CP.on || CP.it !== it) return false;
  CP.etats = L;
  CP.choix = choixDepart();
  if (CP.etats.length < 2) CP.mode = 'un';
  majTitreCp();
  majBarresCp();
  await preparerChoisis(true);
  if (CP.etats.length < 2)
    messageCp(
      'Une seule version de ce modèle pour l’instant. Les prochaines retouches et les changements de ton Claude viendront ici.',
      6000
    );
  return true;
}
function sortirComparer() {
  if (!CP.on) return;
  arreterAlterne();
  for (const e of CP.etats) if (e.h) scene3.remove(e.h);
  CP.etats = [];
  CP.on = false;
  courant = [];
  S.anim = CP.animAvant;
  document.body.classList.remove('comparer');
  fermerFeuilleSc();
  $('#cplab').innerHTML = '';
  taille();
  afficher(S.it, { recentrer: true });
  rafraichir3();
}
// fabrique les vues 3D des étapes choisies (une par image : un gros modèle prend une ou deux secondes), et charge les dessins
async function preparerChoisis(recadrer) {
  const afaire = CP.choix.filter(i => i >= 0 && CP.etats[i] && !CP.etats[i].pret).map(i => CP.etats[i]);
  let n = 0;
  for (const e of afaire) {
    n++;
    if (e.type === 'dessin') {
      e.img = new Image();
      e.img.onload = () => markDirty();
      e.img.src = e.src;
      e.pret = true;
      continue;
    }
    travail('Préparation : ' + PLACES[CP.choix.indexOf(CP.etats.indexOf(e))] + ' (' + n + ' / ' + afaire.length + ')…');
    await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
    if (!CP.on) return travail(null);
    try {
      const ke = e.k || CP.k,
        r = construire(ke, CP.ctx, e.jeu ? { jeu: true } : { f: e.f || MODELS[ke], ret: e.ret || 'non' }),
        h = new THREE.Group();
      h.add(r.o);
      h.visible = false;
      scene3.add(h);
      Object.assign(e, { r, h, o: r.o, pret: true });
    } catch (err) {
      e.pret = true;
      e.erreur = String((err && err.message) || err);
    }
  }
  travail(null);
  courant = CP.etats.filter(e => e.o).map(e => e.o);
  cadrerComparer(recadrer);
  majBarresCp();
}
// le sol, l'ombre et la vue : à la taille de la plus grande étape choisie
function cadrerComparer(recentrer) {
  const mn = [1e9, 1e9, 1e9],
    mx = [-1e9, -1e9, -1e9];
  let ok = false;
  for (const i of CP.choix) {
    const e = CP.etats[i];
    if (!e || !e.r) continue;
    ok = true;
    for (let a = 0; a < 3; a++) {
      mn[a] = Math.min(mn[a], e.r.min[a]);
      mx[a] = Math.max(mx[a], e.r.max[a]);
    }
  }
  if (!ok) return markDirty();
  const t = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]),
    ciel = CP.it.sol === 0;
  sol.visible = !ciel;
  scene3.background = new THREE.Color(FOND.couleur(ciel));
  sol.scale.setScalar(Math.max(160, t * 3));
  scene3.fog.near = Math.max(120, t * 4);
  scene3.fog.far = Math.max(480, t * 12);
  const cx = (mn[0] + mx[0]) / 2,
    cy = (mn[1] + mx[1]) / 2,
    cz = (mn[2] + mx[2]) / 2,
    sc = Math.max(12, t * 1.6);
  sun.target.position.set(cx, 0, cz);
  sun.position.set(cx + SUN.x * 200, SUN.y * 200, cz + SUN.z * 200);
  const c = sun.shadow.camera;
  Object.assign(c, { left: -sc, right: sc, top: sc, bottom: -sc, near: 1, far: Math.max(460, t * 6) });
  if (c.updateProjectionMatrix) c.updateProjectionMatrix();
  Object.assign(vue, { cx, cy, cz, R: 0.5 * Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) * 1.06 });
  CP.boite = { mn, mx };
  if (recentrer) recentrerComparer();
  markDirty();
}
function recentrerComparer() {
  calculerPanneaux();
  const p = CP.panneaux.find(q => q.fit) || null,
    aspect = p ? p.w / Math.max(1, p.h) : Math.max(0.2, cv.clientWidth / Math.max(1, cv.clientHeight)),
    zoom = CP.it && CP.it.zoom > 0 ? CP.it.zoom : 1;
  recentrerVue({ aspect, az: azDefaut(), el: CP.it && CP.it.el !== undefined ? CP.it.el : 18, zoom });
  // la distance qui fait tenir la boîte juste dans le panneau (un long dragon remplit la largeur, au lieu d'une sphère autour)
  if (CP.boite) vue.d = Math.min(vue.d, distanceBoite(CP.boite, vue.az, vue.el, aspect) * zoom);
}
function distanceBoite(b, azd, eld, aspect) {
  const az = (azd * Math.PI) / 180,
    el = (eld * Math.PI) / 180,
    dir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)],
    dr = [Math.cos(az), 0, -Math.sin(az)],
    up = [dir[1] * dr[2] - dir[2] * dr[1], dir[2] * dr[0] - dir[0] * dr[2], dir[0] * dr[1] - dir[1] * dr[0]],
    tv = Math.tan((cam.fov * Math.PI) / 360),
    th = tv * aspect,
    c = [0, 1, 2].map(a => (b.mn[a] + b.mx[a]) / 2);
  let d = 0;
  for (let i = 0; i < 8; i++) {
    const q = [0, 1, 2].map(a => ((i >> a) & 1 ? b.mx[a] : b.mn[a]) - c[a]),
      pt = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2],
      z = pt(q, dir);
    d = Math.max(d, z + Math.abs(pt(q, dr)) / th, z + Math.abs(pt(q, up)) / tv);
  }
  return d * 1.08;
}

// ---------------------------------------------------------------- les panneaux et le dessin
const choisis = () => CP.choix.map((i, p) => ({ i, p })).filter(q => q.i >= 0 && CP.etats[q.i]);
function calculerPanneaux() {
  const w = cv.clientWidth || 1,
    h = cv.clientHeight || 1,
    L = choisis(),
    P = [];
  if (CP.mode === 'cote' && L.length > 1) {
    const vertical = h > w * 1.1;
    L.forEach((q, n) => {
      const a = n / L.length,
        b = (n + 1) / L.length;
      P.push(
        vertical
          ? { x: 0, y: Math.round(a * h), w, h: Math.round(b * h) - Math.round(a * h), fit: true, ...q }
          : { x: Math.round(a * w), y: 0, w: Math.round(b * w) - Math.round(a * w), h, fit: true, ...q }
      );
    });
  } else if (CP.mode === 'rideau' && L.length > 1) {
    const A = L[0],
      B = L[L.length - 1],
      x = Math.round(CP.div * w);
    P.push({ x: 0, y: 0, w: x, h, fit: false, ...A }, { x, y: 0, w: w - x, h, fit: false, ...B });
  } else {
    const q = L.find(z => z.p === CP.montre) || L[L.length - 1];
    if (q) {
      CP.montre = q.p;
      P.push({ x: 0, y: 0, w, h, fit: false, ...q });
    }
  }
  CP.panneaux = P;
  return P;
}
// appelé par la boucle (08-boucle.js) à la place du dessin normal
function rendreComparer() {
  const c2 = $('#cpcv'),
    W = cv.width,
    H = cv.height,
    k = W / Math.max(1, cv.clientWidth);
  if (c2.width !== W || c2.height !== H) {
    c2.width = W;
    c2.height = H;
  }
  const g = c2.getContext('2d');
  g.fillStyle = '#14171c';
  g.fillRect(0, 0, W, H);
  calculerPanneaux();
  const asp = cv.clientWidth / Math.max(1, cv.clientHeight);
  for (const p of CP.panneaux) {
    const e = CP.etats[p.i],
      X = p.x * k,
      Y = p.y * k,
      PW = p.w * k,
      PH = p.h * k;
    if (e.type === 'dessin') {
      g.fillStyle = '#f3efe6';
      g.fillRect(X, Y, PW, PH);
      const im = e.img;
      if (im && im.complete && im.naturalWidth) {
        // le dessin entier, centré dans tout l'écran (le rideau en coupe juste un morceau)
        const zone = p.fit ? [X, Y, PW, PH] : [0, 0, W, H],
          s = Math.min(zone[2] / im.naturalWidth, zone[3] / im.naturalHeight),
          dw = im.naturalWidth * s,
          dh = im.naturalHeight * s;
        g.save();
        g.beginPath();
        g.rect(X, Y, PW, PH);
        g.clip();
        g.drawImage(im, zone[0] + (zone[2] - dw) / 2, zone[1] + (zone[3] - dh) / 2, dw, dh);
        g.restore();
      }
      continue;
    }
    if (!e.h) continue;
    for (const x of CP.etats) if (x.h) x.h.visible = x === e;
    cam.aspect = p.fit ? p.w / Math.max(1, p.h) : asp;
    majCam();
    renderer.render(scene3, cam);
    if (p.fit) g.drawImage(cv, 0, 0, W, H, X, Y, PW, PH);
    else g.drawImage(cv, X, Y, PW, PH, X, Y, PW, PH);
  }
  cam.aspect = asp;
  // les séparations
  g.fillStyle = '#0e1014'; // la séparation : une ligne sombre (étape 10 ; dorée avant)
  for (const p of CP.panneaux.slice(1)) {
    if (p.x > 0) g.fillRect(p.x * k - 1.5 * k, 0, 3 * k, H);
    else if (p.y > 0) g.fillRect(0, p.y * k - 1.5 * k, W, 3 * k);
  }
  majEtiquettesCp();
}
// les étiquettes AVANT / PENDANT / APRÈS sur chaque panneau, et la poignée du rideau
function majEtiquettesCp() {
  const c = $('#cplab'),
    cle = CP.panneaux.map(p => [p.x, p.y, p.w, p.h, p.i, p.p].join(',')).join('|') + CP.mode;
  if (c.dataset.cle === cle) return;
  c.dataset.cle = cle;
  c.innerHTML = '';
  for (const p of CP.panneaux) {
    const e = CP.etats[p.i],
      d = cree('div', 'cpet p' + p.p);
    d.style.left = p.x + 8 + 'px';
    d.style.top = p.y + 8 + 'px';
    d.style.maxWidth = Math.max(80, p.w - 16) + 'px';
    if (CP.mode === 'rideau' && p.x > 0) {
      d.style.left = '';
      d.style.right = '8px';
      d.classList.add('droite');
    }
    d.appendChild(cree('b', '', PLACES[p.p].toUpperCase()));
    const et = cree('span');
    et.append(
      quiEt(
        e.type,
        (e.nom ? e.nom + ' · ' : '') +
          (e.date ? dateCourte(e.date) + ' · ' : '') +
          (e.type === 'dessin' ? e.detail : e.type === 'version' || e.type === 'maintenant' ? e.detail : e.titre)
      )
    );
    d.appendChild(et);
    if (e.erreur) d.appendChild(cree('span', 'err', 'Ne s’affiche pas : ' + e.erreur));
    c.appendChild(d);
  }
  if (CP.mode === 'rideau' && CP.panneaux.length === 2) {
    const r = cree('div', '');
    r.id = 'cprideau';
    r.style.left = CP.panneaux[1].x + 'px';
    r.appendChild(cree('span', '', '⇔'));
    r.setAttribute('aria-label', 'Glisser pour comparer');
    r.addEventListener('pointerdown', e => {
      e.preventDefault();
      try {
        r.setPointerCapture(e.pointerId);
      } catch (_) {}
      const bouge = ev => {
        const b = cv.getBoundingClientRect();
        CP.div = Math.max(0.04, Math.min(0.96, (ev.clientX - b.left) / Math.max(1, b.width)));
        r.style.left = CP.div * b.width + 'px';
        markDirty();
      };
      const fin = () => {
        r.removeEventListener('pointermove', bouge);
        r.removeEventListener('pointerup', fin);
        r.removeEventListener('pointercancel', fin);
      };
      r.addEventListener('pointermove', bouge);
      r.addEventListener('pointerup', fin);
      r.addEventListener('pointercancel', fin);
    });
    c.appendChild(r);
  }
}

// ---------------------------------------------------------------- les barres
// la barre du haut (étape 10) : « COMPARER · n versions », puis le nom du modèle
function majTitreCp(t) {
  const n = CP.etats ? CP.etats.length : 0;
  $('#cptitre .msur').textContent = 'Comparer' + (n > 1 ? ' · ' + n + ' versions' : '');
  $('#cptitre b').textContent = t || (CP.it ? nomCourt(CP.it.n) : 'Comparer');
}
function messageCp(t, ms) {
  const m = $('#cpmsg');
  m.textContent = t;
  m.hidden = false;
  clearTimeout(messageCp.t);
  messageCp.t = setTimeout(() => (m.hidden = true), ms || 3000);
}
function majBarresCp() {
  for (const b of $$('#cpmode [data-m]')) {
    b.classList.toggle('on', b.dataset.m === CP.mode);
    b.disabled = CP.etats.length < 2 && b.dataset.m !== 'un';
  }
  const c = $('#cpchoix');
  c.innerHTML = '';
  PLACES.forEach((nom, p) => {
    const i = CP.choix[p],
      e = CP.etats[i],
      w = cree('div', 'place'),
      montre = CP.mode === 'un' && CP.montre === p && e;
    const b = bouton('', !!montre, () => {
      if (CP.mode === 'un' && e) {
        CP.montre = p;
        majBarresCp();
        markDirty();
      } else choisirEtape(p);
    });
    b.appendChild(cree('b', '', nom));
    const sp = cree('span');
    if (e) sp.append(quiEt(e.type, e.puce && e.type !== 'version' ? e.puce : e.date ? dateCourte(e.date) : e.titre));
    else sp.textContent = p === 1 ? '— rien' : '…';
    b.appendChild(sp);
    b.dataset.p = p;
    w.appendChild(b);
    const v = bouton('', false, () => choisirEtape(p), 'pick');
    v.appendChild(ico('bas'));
    v.setAttribute('aria-label', 'Choisir l’étape ' + nom);
    w.appendChild(v);
    c.appendChild(w);
  });
  if (CP.mode === 'un') {
    const a = bouton(CP.alterne ? '⏸' : '▶', !!CP.alterne, () => (CP.alterne ? arreterAlterne() : alterner()), 'alt');
    a.setAttribute('aria-label', 'Alterner tout seul');
    c.appendChild(a);
  }
  markDirty();
}
function choisirEtape(p) {
  feuilleSc('Choisir : ' + PLACES[p], c => {
    if (p === 1)
      c.appendChild(bouton('— Rien (comparer seulement Avant et Après)', CP.choix[1] < 0, () => mettreEtape(p, -1)));
    CP.etats.forEach((e, i) => {
      const b = bouton('', CP.choix[p] === i, () => mettreEtape(p, i), 'etape');
      const t = cree('b');
      t.append(quiEt(e.type, e.titre + (e.date ? ' · ' + dateCourte(e.date) : '')));
      b.appendChild(t);
      b.appendChild(cree('span', '', e.type === 'dessin' ? e.detail : e.detail || ''));
      c.appendChild(b);
    });
    legendeCp(c);
  });
}
async function mettreEtape(p, i) {
  fermerFeuilleSc();
  CP.choix[p] = i;
  if (CP.mode === 'un' && i >= 0) CP.montre = p;
  majBarresCp();
  await preparerChoisis(false);
}
function infosCp() {
  feuilleSc('Les étapes de ce modèle', c => {
    legendeCp(c, ' Du plus ancien au plus récent :');
    CP.etats.forEach((e, i) => {
      const d = cree('div', 'infos');
      const pl = CP.choix.indexOf(i);
      const t = cree('b');
      t.append(quiEt(e.type, e.titre + (e.date ? ' · ' + dateCourte(e.date) : '') + (pl >= 0 ? ' — ' + PLACES[pl].toUpperCase() : '')));
      d.appendChild(t);
      d.appendChild(cree('div', '', e.msg ? messageCourt(e.msg) : e.detail || ''));
      c.appendChild(d);
    });
  });
}
function alterner() {
  arreterAlterne();
  const L = choisis().map(q => q.p);
  if (L.length < 2) return;
  CP.alterne = setInterval(() => {
    const i = L.indexOf(CP.montre);
    CP.montre = L[(i + 1) % L.length];
    majBarresCp();
  }, 1100);
  majBarresCp();
}
function arreterAlterne() {
  if (CP.alterne) clearInterval(CP.alterne);
  CP.alterne = null;
  if (CP.on) majBarresCp();
}
$('#cpfini').addEventListener('click', sortirComparer);
$('#cpinfo').addEventListener('click', infosCp);
for (const b of $$('#cpmode [data-m]'))
  b.addEventListener('click', () => {
    CP.mode = b.dataset.m;
    if (CP.mode !== 'un') arreterAlterne();
    majBarresCp();
    recentrerComparer();
  });
