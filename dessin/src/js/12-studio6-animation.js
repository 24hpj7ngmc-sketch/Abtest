// Le Studio, étape Animation (étape 6 du chantier, 07/12) : faire bouger des pièces du modèle.
// L'écran est l'éditeur de l'étape Modèle (12-studio2-modele.js) en mode « animation » : la vue 3D, une frise en bas, les réglages du
// mouvement à droite (en portrait : dessous). On touche une pièce (ou son groupe) dans la vue, puis « Animer ».
//
// Ce qui bouge est rangé dans le modèle : m.parties = [ { id, cible: 'g:<groupe>' | 'p:<pièce>', pivot: [x, y, z],
//   mouv: [ { id, t: 'tourne' | 'balance' | 'glisse' | 'rebond' | 'respire', axe: 'x' | 'y' | 'z' | 'tout', amp, per, ph, sens } ] } ]
//   amp : degrés (balance), mètres (glisse, rebond), % (respire) ; per : la durée d'un tour ou d'un aller-retour, en secondes ;
//   ph : le décalage, de 0 à 1 (une part du cycle) ; sens : 1 ou −1 (tourne).
// Le jeu ne sait jouer que des mouvements réguliers (K.pose, atelier/gfx/kit.js : une onde, un rebond, une rotation continue) : pas de
// clés libres. Le fichier écrit est donc une recette à pièces : { parts: [ { name: 'body', b }, { name, b, pivot, anim: [...] } ] }.
// L'aperçu est joué par le kit lui-même (K.prep, K.inst, K.pose) : ce qu'on voit ici est ce que le jeu jouera.
const TYPES_ANIM_STUDIO = [
  ['tourne', 'Tourne', 'tour'],
  ['balance', 'Balance', 'aller-retour'],
  ['glisse', 'Glisse', 'aller-retour'],
  ['rebond', 'Rebondit', 'rebond'],
  ['respire', 'Respire', 'souffle']
];
const PERIODES_ANIM_STUDIO = [0.3, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8, 12, 20];
const COULEURS_ANIM_STUDIO = ['#8ea4ff', '#e0b34a', '#5fd38a', '#ef5b5b', '#c58af9', '#4cc3d9'];
// l'amplitude d'un type : [ départ, pas, mini, maxi, unité ]
const AMPLITUDES_ANIM_STUDIO = { balance: [15, 5, 5, 180, '°'], glisse: [0.3, 0.05, 0.05, 5, ' m'], rebond: [0.3, 0.05, 0.05, 5, ' m'], respire: [5, 1, 1, 50, ' %'] };
Object.assign(SM, { animation: false, at: 0, ajoue: true, amouv: '', anim3d: null, animCle: '', aquand: 0, afrise: null, ad: null });

function partiesStudio(m) {
  if (!Array.isArray(m.parties)) m.parties = [];
  return m.parties;
}
// les pièces d'une cible ('g:<groupe>' ou 'p:<pièce>')
const piecesCibleStudio = (m, cible) => (String(cible).startsWith('g:') ? m.pieces.filter(p => p.g === cible.slice(2)) : m.pieces.filter(p => p.id === String(cible).slice(2)));
function nomCibleStudio(m, cible) {
  if (String(cible).startsWith('g:')) {
    const g = (m.groupes || []).find(x => x.id === cible.slice(2));
    return g ? g.nom : 'Groupe';
  }
  const p = m.pieces.find(x => x.id === String(cible).slice(2));
  return p ? p.nom : 'Pièce';
}
// ce que désignent les pièces choisies : un groupe entier, ou une pièce seule (une pièce d'un groupe assemblé : son groupe)
function cibleChoisieStudio(m) {
  const L = m.pieces.filter(p => SM.sel.includes(p.id));
  if (!L.length) return '';
  const g = L[0].g;
  if (L.length === 1) return g && dansOpStudio(m).has(L[0].id) ? 'g:' + g : 'p:' + L[0].id;
  return g && L.every(p => p.g === g) && m.pieces.filter(p => p.g === g).length === L.length ? 'g:' + g : '';
}
// les parties qui bougent vraiment (leur cible existe, elles ont un mouvement), avec leur nom de pièce dans la recette
function partiesValidesStudio(m) {
  const R = [],
    noms = new Set(['body']),
    dans = dansOpStudio(m);
  for (const pt of partiesStudio(m)) {
    const L = piecesCibleStudio(m, pt.cible);
    if (!L.length || !Array.isArray(pt.mouv) || !pt.mouv.length) continue;
    if (String(pt.cible).startsWith('p:') && dans.has(L[0].id)) continue;
    let nom = slugStudio(nomCibleStudio(m, pt.cible)).replace(/-/g, '_') || 'piece';
    for (let i = 2; noms.has(nom); i++) nom = nom.replace(/_?\d*$/, '') + '_' + i;
    noms.add(nom);
    R.push({ pt, nom, titre: nomCibleStudio(m, pt.cible), pieces: L });
  }
  return R;
}
// la partie d'une pièce : la sienne, sinon celle de son groupe
function partieDePieceStudio(V, p) {
  return V.find(x => x.pt.cible === 'p:' + p.id) || (p.g ? V.find(x => x.pt.cible === 'g:' + p.g) : null) || null;
}
// les mouvements d'une partie, comme le kit les joue (K.pose)
function animKStudio(pt) {
  const A = [],
    T = 2 * Math.PI,
    r = x => arrondiStudio(x, 4);
  for (const v of pt.mouv) {
    const per = Math.max(0.1, +v.per || 2),
      ph = +v.ph || 0,
      axe = 'xyz'.includes(v.axe) && v.axe.length === 1 ? v.axe : 'y',
      amp = +v.amp || 0;
    let L = [];
    if (v.t === 'tourne') L = [{ k: 'rot', axis: axe, spin: true, sp: r(((v.sens < 0 ? -1 : 1) * T) / per), ph: r(ph * T) }];
    else if (v.t === 'balance') L = [{ k: 'rot', axis: axe, amp: r((amp * Math.PI) / 180), sp: r(T / per), ph: r(ph * T) }];
    else if (v.t === 'glisse') L = [{ k: 'pos', axis: axe, amp: r(amp), sp: r(T / per), ph: r(ph * T) }];
    else if (v.t === 'rebond') L = [{ k: 'pos', axis: axe, amp: r(amp), sp: r(Math.PI / per), ph: r(ph * Math.PI), abs: true }];
    else if (v.t === 'respire') L = (v.axe === 'tout' ? ['x', 'y', 'z'] : [axe]).map(a => ({ k: 'scl', axis: a, amp: r(amp / 100), sp: r(T / per), ph: r(ph * T) }));
    for (const a of L) {
      if (!a.ph) delete a.ph;
      A.push(a);
    }
  }
  return A;
}
// la recette du modèle (comme le fichier écrit) : le corps, puis une pièce par partie qui bouge
// (loin : sans les petites pièces, 12-studio7-jeu.js ; à l'étape Au jeu : avec col et rad, comme le fichier écrit)
function recetteStudio(c, niveau, loin) {
  const m = modeleStudio(c, 'modele'),
    P = K.EL[c.element || 'neutre'] || K.EL.neutre,
    V = partiesValidesStudio(m),
    dans = dansOpStudio(m),
    petites = loin ? detailsStudio(m) : new Set(),
    corps = K.make(11),
    B = new Map(V.map((x, i) => [x, K.make(12 + i)])),
    pour = p => {
      const x = partieDePieceStudio(V, p);
      return x ? B.get(x) : corps;
    };
  for (const x of groupesOpStudio(m)) if ((x.base.niv || 1) <= niveau && !x.base.cache) constructeurOpStudio(x, P, pour(x.base));
  for (const p of m.pieces) {
    if (dans.has(p.id) || p.cache || (p.niv || 1) > niveau || petites.has(p.id)) continue;
    for (const j of p.sym ? [false, true] : [false]) {
      const o = optionsPieceStudio(p, P, j),
        b = pour(p);
      if (p.f === 'modele') {
        const L = constructeursModeleStudio(p.k, ctxPieceStudio());
        for (const k of L) b.use(k, { p: o.p, r: o.r, s: o.s });
        if (!L.length) b.add(formeStudio('cube'), { p: o.p, r: o.r, s: o.s, c: 0x8b93a1 });
      } else b.add(formeStudio(p.f), o);
    }
  }
  const parts = [{ name: 'body', b: corps }];
  for (const x of V) if (B.get(x).items.length) parts.push({ name: x.nom, b: B.get(x), pivot: (x.pt.pivot || [0, 0, 0]).map(n => +n || 0), anim: animKStudio(x.pt) });
  const R = { parts };
  if (ecritJeuStudio(c)) {
    R.col = collisionsStudio(m);
    R.rad = empriseStudio(m);
  }
  return R;
}
// la durée montrée par la frise : le plus long des mouvements (2 s au moins)
function dureeAnimationStudio(m) {
  if (SM.animFilm && SM.animFilm.d) return SM.animFilm.d;
  let d = 0;
  for (const x of partiesValidesStudio(m)) for (const v of x.pt.mouv) d = Math.max(d, +v.per || 0);
  return Math.max(2, Math.min(20, d || 4));
}
// la valeur d'un mouvement à l'instant t, de −1 à 1 (pour sa courbe)
function courbeAnimationStudio(v, t) {
  const u = t / Math.max(0.1, +v.per || 2) + (+v.ph || 0);
  if (v.t === 'tourne') return ((((u * (v.sens < 0 ? -1 : 1)) % 1) + 1) % 1) * 2 - 1;
  if (v.t === 'rebond') return Math.abs(Math.sin(Math.PI * u)) * 2 - 1;
  return Math.sin(2 * Math.PI * u);
}
// ---------------------------------------------------------------- un modèle publié joue ses propres mouvements (25/12)
// Une création posée d'un bloc (une seule pièce « modele », sans mouvement ajouté à la main) : l'étape Animation joue ce que sa recette fait
// bouger (`anim`, et `scenes`, comme le Direct) ; l'étape Simulation joue sa partie enregistrée, si elle en a une (MODELS[clé].film()).
// (sa partie enregistrée, si la carte est ce modèle, posé d'un bloc)
function filmPublieStudio(c) {
  const p = c.modele && Array.isArray(c.modele.pieces) && c.modele.pieces.length === 1 && c.modele.pieces[0];
  return !!(p && p.f === 'modele' && MODELS[p.k] && MODELS[p.k].film);
}
function filmStudio(c) {
  const m = modeleStudio(c, 'modele'),
    p = m.pieces[0];
  if (m.pieces.length !== 1 || p.f !== 'modele' || p.cache || p.sym || partiesValidesStudio(m).length || typeof MODELS[p.k] !== 'function') return null;
  const partie = SM.jeu && typeof MODELS[p.k].film === 'function',
    x = ctxPieceStudio(),
    cle = [p.k, x.lvl, x.el, partie].join('|');
  if (SM.film && SM.film.cle === cle) return SM.film.R ? SM.film : null;
  SM.film = { cle, R: null, scenes: [], d: 0 };
  try {
    const it = TOUS.find(i => i.k === p.k),
      R = partie ? MODELS[p.k].film() : MODELS[p.k](Object.assign({}, (it && it.ctx) || {}, x));
    if (R.parts && ((R.scenes && R.scenes.length) || R.parts.some(q => (q.anim || []).length))) {
      SM.film.R = R;
      SM.film.scenes = R.scenes || [];
      SM.film.d = SM.film.scenes.reduce((a, q) => a + q.duree, 0);
    }
  } catch (_) {}
  return SM.film.R ? SM.film : null;
}
// la pose à l'instant t : les anim du kit, et la scène par-dessus (les mêmes règles que le Direct, bougerParts)
function poserAnimationStudio(t) {
  const F = SM.animFilm;
  if (!F || !F.scenes.length) return K.pose(SM.anim3d, t, 0, 1);
  let u = t % F.d,
    i = 0;
  while (i < F.scenes.length - 1 && u >= F.scenes[i].duree) u -= F.scenes[i++].duree;
  const P = F.scenes[i].pose(u) || {},
    N = SM.anim3d.userData.nodes;
  for (const nom in N) {
    const g = N[nom],
      o = g.userData.rest,
      q = P[nom] || {},
      r = [...(q.r || [0, 0, 0])],
      p = [...(q.p || [0, 0, 0])],
      s = [...(q.s || [1, 1, 1])];
    for (const a of g.userData.anim || []) {
      const j = 'xyz'.indexOf(a.axis),
        w = t * (a.sp || 1) + (a.ph || 0),
        v = (a.base || 0) + (a.spin ? w : (a.abs ? Math.abs(Math.sin(w)) : Math.sin(w)) * (a.amp === undefined ? 1 : a.amp) * (q.a === undefined ? 1 : q.a));
      if (a.k === 'scl') s[j] *= 1 + v;
      else (a.k === 'pos' ? p : r)[j] += v;
    }
    g.position.set(o[0] + p[0], o[1] + p[1], o[2] + p[2]);
    g.rotation.set(r[0], r[1], r[2]);
    g.visible = s.every(v => Math.abs(v) > 0.002);
    if (g.visible) g.scale.set(s[0], s[1], s[2]);
  }
}
// ---------------------------------------------------------------- la scène : le modèle joué par le kit
function synchroniserAnimationStudio(c) {
  const m = modeleStudio(c, 'modele'),
    loin = SM.jeu && SM.loin,
    film = loin ? null : filmStudio(c),
    cle = JSON.stringify([m, c.element, SM.niveau, loin, film && film.cle]);
  if (cle !== SM.animCle || !SM.anim3d) {
    oterAnimationStudio();
    try {
      const p = m.pieces[0];
      SM.anim3d = K.inst(K.prep(film ? film.R : recetteStudio(c, SM.niveau, loin)), { cast: false, recv: false });
      SM.animFilm = film;
      if (film) {
        // (une partie se regarde de plus près que toute la map)
        if (film.R.cadre) Object.assign(SM.vue, film.R.cadre);
        const o = optionsPieceStudio(p, K.EL.neutre, false);
        SM.anim3d.position.set(...(o.p || [0, 0, 0]));
        SM.anim3d.rotation.set(...(o.r || [0, 0, 0]));
        SM.anim3d.scale.set(...[].concat(o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s));
      }
      SM.scene.add(SM.anim3d);
    } catch (e) {
      SM.anim3d = null;
    }
    SM.animCle = cle;
  }
  SM.groupe3d.visible = false;
  if (SM.anim3d) poserAnimationStudio(SM.at);
}
function oterAnimationStudio() {
  if (!SM.anim3d) return;
  SM.scene.remove(SM.anim3d);
  if (SM.anim3d.traverse) SM.anim3d.traverse(o => o.geometry && o.geometry.dispose && o.geometry.dispose());
  SM.anim3d = SM.animFilm = null;
  SM.animCle = '';
}
// on quitte le mode animation (une autre étape, ou le tableau)
function quitterAnimationStudio() {
  if (!SM.animation) return;
  SM.animation = false;
  SM.jeu = false;
  oterAnimationStudio();
  if (SM.groupe3d) SM.groupe3d.visible = true;
}
// à chaque image (au début de dessinerModeleStudio) : le temps avance, le modèle prend sa pose
function tictacAnimationStudio() {
  if (!SM.animation) return;
  const n = performance.now(),
    dt = Math.min(0.1, Math.max(0, (n - (SM.aquand || n)) / 1000));
  SM.aquand = n;
  if (SM.ajoue && SM.anim3d) {
    SM.at += dt;
    SM.dirty = true;
  }
  if (SM.dirty && SM.anim3d) {
    poserAnimationStudio(SM.at);
    teteAnimationStudio();
  }
}
// par-dessus la 3D : le pivot de la partie choisie
function calqueAnimationStudio(x) {
  if (SM.jeu) return calqueJeuStudio(x);
  const c = carteModeleStudio(),
    m = c && modeleStudio(c, 'modele'),
    pt = m && partiesStudio(m).find(q => q.cible === cibleChoisieStudio(m));
  if (!pt || !pt.mouv || !pt.mouv.length) return;
  const q = projeterStudio(pt.pivot || [0, 0, 0]);
  if (!q) return;
  x.save();
  x.lineWidth = 2;
  x.strokeStyle = '#12151c';
  x.fillStyle = '#e0b34a';
  x.beginPath();
  x.arc(q[0], q[1], 6, 0, 7);
  x.fill();
  x.stroke();
  x.strokeStyle = '#e0b34a';
  x.beginPath();
  x.arc(q[0], q[1], 12, 0, 7);
  x.stroke();
  x.restore();
}
// ---------------------------------------------------------------- les changements
function partieChoisieStudio(m) {
  const cible = cibleChoisieStudio(m);
  return cible ? partiesStudio(m).find(q => q.cible === cible) || null : null;
}
function pivotCibleStudio(m, cible, bas) {
  const b = boiteModeleStudio(piecesCibleStudio(m, cible));
  return b ? [arrondiStudio((b.mn[0] + b.mx[0]) / 2, 2), arrondiStudio(bas ? b.mn[1] : (b.mn[1] + b.mx[1]) / 2, 2), arrondiStudio((b.mn[2] + b.mx[2]) / 2, 2)] : [0, 0, 0];
}
function ajouterMouvementStudio() {
  const c = carteModeleStudio(),
    cible = c && cibleChoisieStudio(modeleStudio(c, 'modele'));
  if (!cible) return direStudio('Touche d’abord une pièce dans la vue.');
  const id = 'v' + Date.now().toString(36) + Math.floor(Math.random() * 36).toString(36);
  changerStudio(c, x => {
    const m = modeleStudio(x, 'modele'),
      L = partiesStudio(m);
    let pt = L.find(q => q.cible === cible);
    if (!pt) {
      pt = { id: 'a' + id.slice(1), cible, pivot: pivotCibleStudio(m, cible, false), mouv: [] };
      L.push(pt);
    }
    // (un second mouvement : un autre que le premier)
    pt.mouv.push(pt.mouv.length ? { id, t: 'glisse', axe: 'y', amp: 0.3, per: 2, ph: 0, sens: 1 } : { id, t: 'tourne', axe: 'y', amp: 0, per: 4, ph: 0, sens: 1 });
    SM.amouv = id;
  });
}
function reglerMouvementStudio(fn) {
  const c = carteModeleStudio();
  if (!c) return;
  changerStudio(c, x => {
    const m = modeleStudio(x, 'modele');
    for (const pt of partiesStudio(m)) {
      const v = (pt.mouv || []).find(q => q.id === SM.amouv);
      if (v) fn(v, pt, m);
    }
  });
}
function supprimerMouvementStudio() {
  const c = carteModeleStudio();
  if (!c) return;
  changerStudio(c, x => {
    const m = modeleStudio(x, 'modele');
    for (const pt of partiesStudio(m)) pt.mouv = (pt.mouv || []).filter(q => q.id !== SM.amouv);
    m.parties = m.parties.filter(pt => pt.mouv.length);
    SM.amouv = '';
  });
}
function typeMouvementStudio(v, t) {
  v.t = t;
  const A = AMPLITUDES_ANIM_STUDIO[t];
  v.amp = A ? A[0] : 0;
  if (t === 'respire') v.axe = 'tout';
  else if (t === 'glisse' || t === 'rebond') v.axe = 'y';
  else if (v.axe === 'tout') v.axe = 'y';
}
const nombreAnimStudio = (x, n = 2) => String(arrondiStudio(x, n)).replace('.', ',');
// ---------------------------------------------------------------- la frise et le panneau
function construireAnimationStudio() {
  if (SM.afrise) return;
  const f = cree('section', 'safrise');
  f.id = 'safrise';
  f.setAttribute('aria-label', 'Frise de l’animation');
  const h = cree('div', 'sah');
  const lec = btnAcc('saico', () => {
    SM.ajoue = !SM.ajoue;
    majModeleStudio();
  });
  lec.id = 'salecture';
  const debut = btnAcc('saico', () => {
    SM.at = 0;
    SM.ajoue = false;
    majModeleStudio();
  }, ico('gauche'));
  debut.id = 'sadebut';
  debut.setAttribute('aria-label', 'Revenir au début (la pose de repos)');
  const tps = cree('span', 'satemps');
  tps.id = 'satemps';
  const plus = btnAcc('saplus', ajouterMouvementStudio, ico('plus'), cree('span', '', ''));
  plus.id = 'saplus';
  h.append(lec, debut, tps, plus);
  const corps = cree('div', 'sacorps');
  corps.id = 'sacorps';
  const noms = cree('div', 'sanoms');
  noms.id = 'sanoms';
  const zone = cree('div', 'sazone');
  zone.id = 'sazone';
  zone.setAttribute('aria-label', 'Le temps : glisser pour choisir l’instant');
  const regle = cree('div', 'saregle');
  regle.id = 'saregle';
  const courbes = cree('div', 'sacourbes');
  courbes.id = 'sacourbes';
  const tete = cree('div', 'satete');
  tete.id = 'satete';
  zone.append(regle, courbes, tete);
  corps.append(noms, zone);
  f.append(h, corps);
  // glisser dans la zone du temps : choisir l'instant (l'animation se met en pause)
  let prise = false;
  const viser = e => {
    const r = zone.getBoundingClientRect(),
      c = carteModeleStudio();
    if (!c || !r.width) return;
    SM.at = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dureeAnimationStudio(modeleStudio(c, 'modele'));
    SM.dirty = true;
    tempsAnimationStudio();
  };
  zone.addEventListener('pointerdown', e => {
    prise = true;
    zone.setPointerCapture && zone.setPointerCapture(e.pointerId);
    if (SM.ajoue) {
      SM.ajoue = false;
      majModeleStudio();
    }
    viser(e);
  });
  zone.addEventListener('pointermove', e => prise && viser(e));
  for (const n of ['pointerup', 'pointercancel']) zone.addEventListener(n, () => (prise = false));
  const d = cree('aside', 'sad');
  d.id = 'sad';
  SM.racine.append(f, d);
  SM.afrise = f;
  SM.ad = d;
}
// la tête de lecture et le temps écrit
function teteAnimationStudio() {
  const c = carteModeleStudio(),
    t = $('#satete');
  if (!c || !t) return;
  const D = dureeAnimationStudio(modeleStudio(c, 'modele'));
  t.style.left = (((SM.at % D) / D) * 100).toFixed(2) + '%';
  const s = $('#satemps'),
    tx = nombreAnimStudio(SM.at % D, 1) + ' s / ' + nombreAnimStudio(D, 1) + ' s';
  if (s.textContent !== tx) s.textContent = tx;
}
const tempsAnimationStudio = teteAnimationStudio;
// tout mettre d'accord (appelé à la fin de majModeleStudio, en mode animation)
function majAnimationStudio(c) {
  construireAnimationStudio();
  SM.outil = 'choisir';
  SM.multi = false;
  const m = modeleStudio(c, 'modele'),
    V = partiesValidesStudio(m),
    cible = cibleChoisieStudio(m),
    pt = partieChoisieStudio(m);
  // le mouvement choisi : celui de la partie touchée
  if (pt && pt.mouv.length && !pt.mouv.some(v => v.id === SM.amouv)) SM.amouv = pt.mouv[0].id;
  if (!pt) SM.amouv = '';
  synchroniserAnimationStudio(c);
  $('#smvide').hidden = m.pieces.length > 0;
  if (!m.pieces.length) $('#smvide').textContent = 'Rien à animer : fais d’abord le modèle (étape 3D/Modèle).';
  // l'en-tête de la frise
  const lec = $('#salecture');
  lec.replaceChildren(ico(SM.ajoue ? 'pause' : 'lecture'));
  lec.setAttribute('aria-label', SM.ajoue ? 'Mettre en pause' : 'Lire l’animation');
  lec.classList.toggle('on', SM.ajoue);
  const plus = $('#saplus');
  plus.disabled = !cible;
  plus.lastChild.textContent = !cible ? 'Touche une pièce' : pt ? 'Mouvement' : 'Animer « ' + nomCibleStudio(m, cible) + ' »';
  plus.setAttribute('aria-label', !cible ? 'Touche d’abord une pièce dans la vue' : pt ? 'Ajouter un mouvement à « ' + nomCibleStudio(m, cible) + ' »' : 'Animer « ' + nomCibleStudio(m, cible) + ' »');
  // les pistes : une ligne par mouvement
  const noms = $('#sanoms'),
    courbes = $('#sacourbes'),
    D = dureeAnimationStudio(m);
  noms.replaceChildren(cree('div', 'sacoin', V.length ? 'en boucle' : ''));
  courbes.replaceChildren();
  let n = 0;
  V.forEach((x, i) => {
    for (const v of x.pt.mouv) {
      const type = TYPES_ANIM_STUDIO.find(k => k[0] === v.t) || TYPES_ANIM_STUDIO[0],
        b = btnAcc('sapiste', () => {
          SM.sel = x.pieces.map(p => p.id);
          SM.amouv = v.id;
          majModeleStudio();
        }, cree('i'), cree('span', '', x.titre + ' · ' + type[1].toLowerCase()));
      b.dataset.m = v.id;
      b.firstChild.style.background = COULEURS_ANIM_STUDIO[i % COULEURS_ANIM_STUDIO.length];
      b.classList.toggle('on', v.id === SM.amouv);
      b.setAttribute('aria-label', x.titre + ' : ' + type[1].toLowerCase() + (v.id === SM.amouv ? ' (choisi)' : ''));
      noms.appendChild(b);
      const k = cree('canvas', 'sacourbe' + (v.id === SM.amouv ? ' on' : ''));
      k.dataset.m = v.id;
      k.dataset.c = COULEURS_ANIM_STUDIO[i % COULEURS_ANIM_STUDIO.length];
      courbes.appendChild(k);
      n++;
    }
  });
  if (!n) courbes.appendChild(cree('p', 'savide', SM.animFilm ? 'Ce modèle joue ses propres mouvements.' : m.pieces.length ? 'Aucun mouvement. Touche une pièce dans la vue, puis « Animer ».' : 'Le modèle est vide.'));
  // la règle : une marque par seconde (par demi-seconde si c'est court)
  const regle = $('#saregle'),
    pas = D <= 3 ? 0.5 : D <= 8 ? 1 : D <= 12 ? 2 : D <= 20 ? 4 : Math.ceil(D / 60) * 10;
  regle.replaceChildren();
  for (let t = 0; t <= D + 1e-6; t += pas) {
    const s = cree('span', '', nombreAnimStudio(t, 1) + ' s');
    s.style.left = ((t / D) * 100).toFixed(2) + '%';
    if (t > D - 1e-6) s.className = 'fin';
    else if (!t) s.className = 'deb';
    regle.appendChild(s);
  }
  teteAnimationStudio();
  requestAnimationFrame(() => dessinerCourbesStudio(m, D));
  panneauAnimationStudio(c, m, cible, pt);
}
// les courbes des pistes : la valeur du mouvement dans le temps, ses sommets marqués d'un losange
function dessinerCourbesStudio(m, D) {
  const mouv = new Map();
  for (const pt of partiesStudio(m)) for (const v of pt.mouv || []) mouv.set(v.id, v);
  for (const k of document.querySelectorAll('#sacourbes canvas')) {
    const v = mouv.get(k.dataset.m),
      w = k.clientWidth,
      h = k.clientHeight,
      e = Math.min(2, window.devicePixelRatio || 1);
    if (!v || !w || !h) continue;
    k.width = Math.round(w * e);
    k.height = Math.round(h * e);
    const x = k.getContext('2d'),
      y = t => h / 2 - courbeAnimationStudio(v, t) * (h / 2 - 9);
    x.scale(e, e);
    x.strokeStyle = k.dataset.c;
    x.globalAlpha = k.classList.contains('on') ? 1 : 0.55;
    x.lineWidth = 1.6;
    x.beginPath();
    let avant = null;
    for (let i = 0; i <= w; i++) {
      const t = (i / w) * D,
        yy = y(t);
      // (la dent de scie d'un tour : pas de trait pour le retour)
      if (avant === null || Math.abs(yy - avant) > h / 2) x.moveTo(i, yy);
      else x.lineTo(i, yy);
      avant = yy;
    }
    x.stroke();
    // les losanges : le début de chaque tour, chaque sommet d'une onde, chaque appui d'un rebond
    const per = Math.max(0.1, +v.per || 2),
      pasM = v.t === 'tourne' || v.t === 'rebond' ? per : per / 2,
      t0 = v.t === 'tourne' || v.t === 'rebond' ? -(+v.ph || 0) * per : (0.25 - (+v.ph || 0)) * per;
    x.fillStyle = k.dataset.c;
    for (let t = t0 - Math.ceil(t0 / pasM) * pasM; t <= D + 1e-6; t += pasM) {
      if (t < -1e-6) continue;
      const px = (t / D) * w,
        py = v.t === 'tourne' ? h - 9 : y(t);
      x.save();
      x.translate(Math.max(5, Math.min(w - 5, px)), py);
      x.rotate(Math.PI / 4);
      x.fillRect(-4, -4, 8, 8);
      x.restore();
    }
  }
}
// un réglage à deux boutons : − valeur +
function pasAnimationStudio(nom, cle, texte, fn) {
  const l = cree('div', 'sapas');
  l.dataset.k = cle;
  const moins = btnAcc('', () => fn(-1), ico('moins')),
    plus = btnAcc('', () => fn(1), ico('plus'));
  moins.setAttribute('aria-label', nom + ' : moins');
  plus.setAttribute('aria-label', nom + ' : plus');
  l.append(cree('span', '', nom), moins, cree('b', '', texte), plus);
  return l;
}
function panneauAnimationStudio(c, m, cible, pt) {
  const d = SM.ad,
    y = d.scrollTop;
  d.replaceChildren();
  const v = pt && pt.mouv.find(q => q.id === SM.amouv);
  if (!v) {
    d.appendChild(cree('h3', '', cible ? nomCibleStudio(m, cible) : 'Animation'));
    d.appendChild(
      cree(
        'p',
        'saaide',
        !m.pieces.length
          ? 'Cette création n’a pas encore de modèle.'
          : cible
            ? 'Cette pièce ne bouge pas encore.'
            : 'Touche une pièce dans la vue : elle (ou son groupe, d’un bloc) pourra tourner, se balancer, glisser, rebondir ou respirer. Tout tourne en boucle, comme dans le jeu.'
      )
    );
    if (cible) {
      const b = btnAcc('stgros', ajouterMouvementStudio, ico('plus'), cree('span', '', 'Animer « ' + nomCibleStudio(m, cible) + ' »'));
      b.id = 'saanimer';
      d.appendChild(b);
    }
    return;
  }
  const type = TYPES_ANIM_STUDIO.find(k => k[0] === v.t) || TYPES_ANIM_STUDIO[0];
  d.appendChild(cree('h3', '', nomCibleStudio(m, pt.cible)));
  // le type
  const types = cree('div', 'satypes');
  types.id = 'satypes';
  for (const [k, n] of TYPES_ANIM_STUDIO) {
    const b = btnAcc('', () => reglerMouvementStudio(q => typeMouvementStudio(q, k)), cree('span', '', n));
    b.dataset.t = k;
    b.classList.toggle('on', k === v.t);
    b.setAttribute('aria-pressed', k === v.t ? 'true' : 'false');
    types.appendChild(b);
  }
  d.appendChild(types);
  // l'axe
  const axes = cree('div', 'saaxes');
  axes.id = 'saaxes';
  axes.appendChild(cree('span', '', v.t === 'tourne' || v.t === 'balance' ? 'Autour de' : v.t === 'respire' ? 'Sur' : 'Le long de'));
  for (const a of v.t === 'respire' ? ['tout', 'x', 'y', 'z'] : ['x', 'y', 'z']) {
    const b = btnAcc('', () => reglerMouvementStudio(q => (q.axe = a)), cree('span', '', a === 'tout' ? 'Tout' : a.toUpperCase()));
    b.dataset.a = a;
    b.classList.toggle('on', v.axe === a);
    b.setAttribute('aria-label', a === 'tout' ? 'Dans tous les sens' : 'Axe ' + a.toUpperCase());
    b.setAttribute('aria-pressed', v.axe === a ? 'true' : 'false');
    axes.appendChild(b);
  }
  d.appendChild(axes);
  // l'amplitude, la durée, le décalage, le sens
  const A = AMPLITUDES_ANIM_STUDIO[v.t];
  if (A)
    d.appendChild(
      pasAnimationStudio('Amplitude', 'amp', nombreAnimStudio(v.amp) + A[4], s =>
        reglerMouvementStudio(q => (q.amp = arrondiStudio(Math.max(A[2], Math.min(A[3], (+q.amp || A[0]) + s * A[1])), 2)))
      )
    );
  d.appendChild(
    pasAnimationStudio('Un ' + type[2], 'per', nombreAnimStudio(v.per) + ' s', s =>
      reglerMouvementStudio(q => {
        const P = PERIODES_ANIM_STUDIO;
        let i = 0;
        for (let k = 0; k < P.length; k++) if (Math.abs(P[k] - q.per) < Math.abs(P[i] - q.per)) i = k;
        q.per = P[Math.max(0, Math.min(P.length - 1, i + s))];
      })
    )
  );
  d.appendChild(
    pasAnimationStudio('Décalage', 'ph', Math.round((+v.ph || 0) * 100) + ' %', s => reglerMouvementStudio(q => (q.ph = ((Math.round((+q.ph || 0) * 8) + s + 8) % 8) / 8)))
  );
  if (v.t === 'tourne') {
    const b = btnAcc('stgros contour', () => reglerMouvementStudio(q => (q.sens = q.sens < 0 ? 1 : -1)), ico('tourne'), cree('span', '', v.sens < 0 ? 'Sens : inverse' : 'Sens : normal'));
    b.id = 'sasens';
    d.appendChild(b);
  }
  // le pivot : le point autour duquel la partie tourne (et grossit)
  d.appendChild(cree('h4', '', 'Pivot (le point jaune)'));
  const pv = cree('div', 'sapivot');
  pv.id = 'sapivot';
  for (let a = 0; a < 3; a++)
    pv.appendChild(
      champNombreStudio(a, (pt.pivot || [0, 0, 0])[a], 0.05, x =>
        reglerMouvementStudio((q, part) => {
          part.pivot = (part.pivot || [0, 0, 0]).slice();
          part.pivot[a] = arrondiStudio(x, 2);
        }),
        'Pivot'
      )
    );
  d.appendChild(pv);
  const pb = cree('div', 'sadeux');
  const centre = btnAcc('stgros contour', () => reglerMouvementStudio((q, part, mm) => (part.pivot = pivotCibleStudio(mm, part.cible, false))), cree('span', '', 'Au centre'));
  centre.id = 'sacentre';
  const bas = btnAcc('stgros contour', () => reglerMouvementStudio((q, part, mm) => (part.pivot = pivotCibleStudio(mm, part.cible, true))), cree('span', '', 'En bas'));
  bas.id = 'sabas';
  pb.append(centre, bas);
  d.appendChild(pb);
  const sup = btnAcc('stgros danger', supprimerMouvementStudio, ico('corbeille'), cree('span', '', 'Enlever ce mouvement'));
  sup.id = 'sasup';
  d.appendChild(sup);
  d.scrollTop = y;
}
