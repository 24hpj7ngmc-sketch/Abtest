// L'onglet « Direct » (commande de Grand Dieu tout-puissant du 07/12) : le modèle sur lequel un Claude travaille, en grand, qui se met à
// jour tout seul à chaque étape poussée, sans recharger la page et sans perdre l'angle de vue. Quatrième segment de l'en-tête (Accueil |
// 3D | 2D | Direct) ; on y arrive et on en repart aussi en glissant (12-glisser2.js).
// Comment ça marche : le Claude qui travaille lance « python3 dessin/direct.py etape … » (LISEZMOI § 12). Le script pousse sur main
// seulement dessin/direct/ : direct.json (quel modèle, quelle île, la phrase, l'heure, les 5 dernières étapes) et la copie du fichier du
// modèle de chaque étape (dessin/direct/etapes/<n>.js). Cet onglet relit direct.json toutes les 10 secondes (avec ?t=… : jamais une
// copie gardée en cache), charge le fichier d'une étape nouvelle et la montre. Le fichier tourne à part, comme une ancienne version de
// Comparer (modelesDe, 12-comparer.js) : avec un MODELS à lui, qui voit ceux de son île (le lot de l'île, 12-lots.js, si ce n'est pas
// celle de cette page).
// Depuis le 07/12 (son essai) : un bouton « Actualiser », un plein écran (pleinDirect) et le geste « tirer pour actualiser » depuis l'en-tête (12-rafraichir.js).
// C'est la seule partie de l'Atelier qui a besoin du réseau : sans lui, l'onglet le dit et réessaie ; tout le reste marche hors ligne.
// Le dessin : la même 3D que la page (un seul contexte WebGL, comme Comparer) ; pendant que le Direct est ouvert, la boucle
// (08-boucle.js) dessine sa scène à lui (DI.scene) dans le canvas commun, puis la recopie dans #dicv. En le quittant, taille() rend au
// canvas commun sa taille.
// L'état (l'onglet ouvert) est gardé pour un rechargement (12-ecran.js : « direct ») ; l'adresse #direct ouvre l'Atelier sur cet onglet.
const DI = {
  on: false,
  url: 'direct/direct.json',
  // toutes les 10 s quand l'onglet est ouvert ; au-delà d'une heure sans étape, plus rien n'est « en cours »
  periode: 10000,
  perime: 3600000,
  data: null,
  sig: '',
  reseau: '',
  verifie: 0,
  charge: false,
  minuterie: 0,
  // n → { n, heure, phrase, f (la fonction du modèle), err, vig (image), cle, page, nom, ctx }
  etapes: new Map(),
  // l'étape montrée (son n) ; null : la dernière (le direct)
  montre: null,
  affiche: 0,
  obj: null,
  info: null,
  erreur: '',
  vue: { az: 28, el: 18, d: 10, tx: 0, ty: 0, tz: 0, R: 5 },
  cleVue: '',
  tourne: true,
  t: 0,
  dirty: true,
  tPrec: 0,
  vigs: [],
  nouveau: 0,
  reveil: null,
  scene: null,
  // d'où lire le Direct (sourcesDirect) et la source de la dernière réponse gardée
  sources: null,
  src: null,
  // le plein écran (pleinDirect) : la vue seule, la phrase par-dessus ; natif : le vrai plein écran du navigateur (pas sur iPhone)
  plein: false,
  natif: false
};
// ---------------------------------------------------------------- l'heure, en français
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
// en cours (une étape depuis moins d'une heure, pas « fini »), terminé (depuis moins d'une heure) ou rien
function etatDirect(d) {
  if (!d || !d.heure) return 'rien';
  const age = Date.now() - Date.parse(d.heure);
  if (!(age < DI.perime)) return 'rien';
  return d.etat === 'fini' ? 'fini' : 'encours';
}
// ---------------------------------------------------------------- la page de l'onglet
function construireDirect() {
  if ($('#direct')) return;
  const p = cree('section', 'pro');
  p.id = 'direct';
  p.setAttribute('aria-label', 'Direct : le modèle en cours');
  p.hidden = true;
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
  vide.append(ico('direct'), cree('b', '', 'Aucun travail en cours'), cree('span', '', ''));
  const msg = cree('div', 'dimsg');
  msg.id = 'dimsg';
  msg.hidden = true;
  const ancien = cree('div', 'diancien');
  ancien.id = 'diancien';
  ancien.hidden = true;
  const retour = btnAcc('', () => montrerEtapeDirect(null), ico('direct'), cree('span', '', 'Revenir au direct'));
  ancien.append(cree('span', 'ditx', ''), retour);
  const outils = cree('div', 'dioutils');
  const rc = btnAcc('', () => recentrerDirect(true), ico('cible'));
  rc.id = 'dicentre';
  rc.setAttribute('aria-label', 'Recentrer');
  const tr = btnAcc('on', () => tournerDirect(!DI.tourne), ico('tourne'));
  tr.id = 'ditourne';
  tr.setAttribute('aria-label', 'Tourner tout seul');
  const ac = btnAcc('', () => actualiserDirect(), ico('actualiser'));
  ac.id = 'diactu';
  ac.setAttribute('aria-label', 'Actualiser');
  const pl = btnAcc('', () => pleinDirect(!DI.plein), ico('plein'), ico('reduire'));
  pl.id = 'diplein';
  pl.setAttribute('aria-label', 'Plein écran');
  outils.append(ac, rc, tr, pl);
  const neuf = cree('div', 'dineuf', 'Nouvelle étape');
  neuf.id = 'dineuf';
  v.append(c, vide, msg, ancien, outils, neuf);
  // les dernières étapes
  const h = cree('div', 'dihisto');
  const ht = cree('div', 'dihtitre');
  ht.append(cree('span', '', 'Dernières étapes'), cree('span', 'diverif', ''));
  ht.lastChild.id = 'diverif';
  const rang = cree('div', 'dietapes');
  rang.id = 'dietapes';
  h.append(ht, rang);
  p.append(tete, v, h);
  document.body.appendChild(p);
  gestesDirect(c);
}
// ---------------------------------------------------------------- ouvrir, fermer
function ouvrirDirect() {
  if (R.on || SC.on || CP.on) return;
  construireDirect();
  if (ED.on) fermerEditeur();
  fermerListe();
  fermerPlus();
  if (accOuvert()) fermerAccueil();
  DI.on = true;
  document.body.classList.add('direct');
  $('#direct').hidden = false;
  placerEntete();
  placerDirect();
  sceneDirect();
  try {
    history.replaceState(null, '', '#direct');
  } catch (_) {}
  DI.dirty = true;
  let plein = false;
  try {
    plein = localStorage.getItem('atelier.direct.plein') === '1';
  } catch (_) {}
  if (plein) pleinDirect(true, true);
  majDirect();
  verifierDirect();
  // le chantier (12-direct2-chantier.js) : sa fiche relue toutes les 2 secondes
  verifierChantier();
  clearInterval(CH.minuterie);
  CH.minuterie = setInterval(verifierChantier, 1000);
  clearInterval(DI.minuterie);
  DI.minuterie = setInterval(() => {
    if (document.visibilityState === 'visible') verifierDirect();
    majTexteDirect();
  }, DI.periode);
  garderEcranDirect(true);
  noterEcranBientot();
}
function fermerDirect() {
  if (!DI.on) return;
  DI.on = false;
  clearInterval(DI.minuterie);
  clearInterval(CH.minuterie);
  garderEcranDirect(false);
  if (DI.plein) pleinDirect(false, true);
  document.body.classList.remove('direct');
  $('#direct').hidden = true;
  placerEntete();
  // le canvas commun reprend sa taille ; l'adresse, le modèle de la page 3D
  taille();
  if (S.it) ecrireHash();
  markDirty();
  noterEcranBientot();
}
// sous l'en-tête (sa hauteur change avec l'orientation)
function placerDirect() {
  const p = $('#direct');
  if (!p || !DI.on) return;
  p.style.top = DI.plein ? '0px' : Math.round($('#ahaut').getBoundingClientRect().bottom) + 'px';
  DI.dirty = true;
}
// ---------------------------------------------------------------- le plein écran et le bouton « Actualiser » (07/12)
// Le plein écran : la vue prend tout l'écran (par-dessus l'en-tête de l'Atelier), l'état, le nom et la phrase du Claude restent
// en haut, par-dessus l'image ; les étapes continuent d'arriver toutes seules (la même relecture toutes les 10 s). Là où le
// navigateur le permet (Android), c'est aussi son vrai plein écran ; sur iPhone, l'onglet couvre toute la page. Gardé pour la
// prochaine ouverture (localStorage « atelier.direct.plein ») ; sansGarder : à l'ouverture et à la fermeture de l'onglet.
function pleinDirect(oui, sansGarder) {
  const p = $('#direct');
  if (!p) return;
  DI.plein = !!oui;
  p.classList.toggle('plein', DI.plein);
  document.body.classList.toggle('diplein', DI.plein);
  const b = $('#diplein');
  if (b) {
    b.classList.toggle('on', DI.plein);
    b.setAttribute('aria-label', DI.plein ? 'Quitter le plein écran' : 'Plein écran');
  }
  if (!sansGarder) {
    try {
      localStorage.setItem('atelier.direct.plein', DI.plein ? '1' : '0');
    } catch (_) {}
    const e = document.documentElement;
    try {
      if (DI.plein && e.requestFullscreen && !document.fullscreenElement) {
        DI.natif = true;
        e.requestFullscreen().catch(() => (DI.natif = false));
      } else if (!DI.plein && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    } catch (_) {
      DI.natif = false;
    }
  }
  if (!DI.plein) DI.natif = false;
  CHANTIER.ranger();
  placerDirect();
  requestAnimationFrame(placerDirect);
}
// sorti du vrai plein écran par le geste du téléphone : on quitte aussi le nôtre
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && DI.on && DI.plein && DI.natif) pleinDirect(false);
});
// « Actualiser » : relire tout de suite (sans recharger la page, la vue ne bouge pas), puis le dire
async function actualiserDirect() {
  const b = $('#diactu'),
    avant = DI.sig;
  if (!b || b.classList.contains('charge')) return;
  b.classList.add('charge');
  const t0 = Date.now();
  await verifierDirect(true);
  await new Promise(r => setTimeout(r, Math.max(0, 500 - (Date.now() - t0))));
  b.classList.remove('charge');
  if (DI.reseau === 'horsligne') signalDirect('Pas de réseau');
  else if (DI.sig === avant) signalDirect('À jour');
}
// le petit mot qui passe en haut de la vue (« Nouvelle étape », « À jour »)
function signalDirect(mot) {
  const b = $('#dineuf');
  if (!b) return;
  b.textContent = mot;
  b.classList.remove('vu');
  void b.offsetWidth;
  b.classList.add('vu');
}
window.addEventListener('resize', () => requestAnimationFrame(placerDirect));
// l'écran reste allumé pendant qu'on regarde (là où le navigateur le permet : Safari 16.4 et plus)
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
document.addEventListener('visibilitychange', () => {
  if (!DI.on || document.visibilityState !== 'visible') return;
  garderEcranDirect(true);
  verifierDirect();
});
// les segments de l'en-tête : un toucher sur Accueil ou Studio quitte d'abord le Direct (puis fait ce qu'il fait d'habitude)
document.addEventListener(
  'click',
  e => {
    if (DI.on && e.target && e.target.closest && e.target.closest('#aaccueil,#areglages,#astudio,#abiblio')) fermerDirect();
  },
  true
);
// ---------------------------------------------------------------- relire direct.json
// D'où lire le Direct : la page publiée (GitHub Pages). Une étape y arrive 30 à 40 s après son envoi : GitHub republie tout le site
// à chaque envoi, il ne sait pas en republier un morceau. Essayé le 07/12 : lire aussi les mêmes fichiers dans le dépôt
// (raw.githubusercontent.com) ne gagne rien, GitHub y garde une copie pendant 5 minutes, même avec « ?t=… » (mesuré : 56 s après
// l'envoi, encore l'ancienne étape, alors que la page publiée avait la nouvelle au bout de 32 s). La liste reste une liste : une
// source plus rapide s'ajoute ici, la relecture garde la réponse la plus récente et ne revient jamais en arrière.
function sourcesDirect() {
  return [{ nom: 'page', base: 'direct/' }];
}
// a est-elle plus récente que b ? (le numéro de l'étape, puis l'heure : « fini » garde le numéro et change l'heure)
function plusRecentDirect(a, b) {
  if (!b) return true;
  const na = +a.n || 0,
    nb_ = +b.n || 0;
  return na !== nb_ ? na > nb_ : String(a.heure || '') > String(b.heure || '');
}
async function lireDirect(src) {
  const r = await fetch(src.base + 'direct.json?t=' + Date.now(), { cache: 'no-store' });
  if (r.status === 404) return { src, d: null };
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const d = await r.json();
  return { src, d: d && typeof d === 'object' ? d : null };
}
async function verifierDirect(attendre) {
  if (DI.charge) {
    // « Actualiser » pendant une relecture : on attend qu'elle finisse
    if (attendre) while (DI.charge) await new Promise(r => setTimeout(r, 80));
    return;
  }
  DI.charge = true;
  try {
    if (!DI.sources) DI.sources = sourcesDirect();
    const R = (await Promise.allSettled(DI.sources.map(lireDirect))).filter(x => x.status === 'fulfilled').map(x => x.value);
    if (!R.length) throw new Error('pas de réponse');
    DI.reseau = 'ok';
    let m = null;
    for (const x of R) if (x.d && plusRecentDirect(x.d, m && m.d)) m = x;
    // rien nulle part : plus de Direct ; sinon la plus récente, jamais une plus ancienne que celle qu'on montre déjà
    if (!m) await recevoirDirect(null, null);
    else if (!DI.data || !plusRecentDirect(DI.data, m.d)) await recevoirDirect(m.d, m.src);
    DI.verifie = Date.now();
  } catch (e) {
    DI.reseau = 'horsligne';
  } finally {
    DI.charge = false;
    majDirect();
  }
}
// les données reçues : les étapes nouvelles sont chargées, la dernière est montrée (sauf si l'on regarde une étape plus ancienne)
async function recevoirDirect(d, src) {
  const sig = d ? JSON.stringify([d.n, d.heure, d.etat, d.phrase]) : '';
  if (sig === DI.sig) return;
  const avant = DI.data;
  let arelire = false;
  DI.sig = sig;
  DI.data = d;
  DI.src = src || null;
  const L = d && Array.isArray(d.etapes) ? d.etapes.filter(e => e && Number.isFinite(+e.n) && typeof e.fichier === 'string') : [];
  for (const [n] of DI.etapes) if (!L.some(e => +e.n === n)) DI.etapes.delete(n);
  for (const e of L) {
    const n = +e.n;
    if (DI.etapes.has(n)) continue;
    const q = {
      n,
      heure: e.heure || '',
      phrase: e.phrase || '',
      cle: e.cle || d.cle,
      page: e.page || d.page || PAGE,
      nom: e.nom || d.nom || e.cle || d.cle,
      ctx: e.ctx || d.ctx || null,
      f: null,
      err: '',
      vig: ''
    };
    DI.etapes.set(n, q);
    await chargerEtapeDirect(q, e.fichier);
    // son fichier n'est encore nulle part (la page pas encore republiée, le dépôt en retard) : on réessaiera à la prochaine relecture
    if (q.absent) {
      DI.etapes.delete(n);
      arelire = true;
      continue;
    }
    DI.vigs.push(q);
  }
  if (arelire) DI.sig = '';
  // une étape de plus : on la montre (si l'on regardait le direct), avec un petit signal
  const dern = derniereDirect();
  if (avant && dern && DI.montre === null && dern.n !== DI.affiche) {
    DI.nouveau = Date.now();
    const b = $('#dineuf');
    if (b) {
      b.textContent = 'Nouvelle étape';
      b.classList.remove('vu');
      void b.offsetWidth;
      b.classList.add('vu');
    }
  }
  if (DI.montre !== null && !DI.etapes.has(DI.montre)) DI.montre = null;
  afficherEtapeDirect();
}
// le fichier d'une étape : d'abord là où l'on vient de lire direct.json, puis dans l'autre source
async function chargerEtapeDirect(q, fichier) {
  const L = (DI.sources || sourcesDirect()).slice().sort((a, b) => (b === DI.src) - (a === DI.src));
  let texte = null;
  for (const src of L) {
    try {
      const r = await fetch(src.base + fichier.replace(/^\/+/, '') + '?h=' + encodeURIComponent(q.heure || q.n), { cache: 'no-store' });
      if (!r.ok) continue;
      texte = await r.text();
      break;
    } catch (_) {}
  }
  if (texte === null) {
    q.absent = true;
    return;
  }
  try {
    const base = await baseDirect(q.page);
    const M = Object.create(base);
    new Function('K', 'SH', 'MODELS', texte)(K, typeof SH !== 'undefined' ? SH : undefined, M);
    if (typeof M[q.cle] !== 'function') throw new Error('la clé « ' + q.cle + ' » n’est pas dans ce fichier');
    q.f = M[q.cle];
  } catch (e) {
    q.err = String((e && e.message) || e);
  }
}
// les modèles de l'île de l'étape : ceux de cette page, ou le lot d'une autre île (12-lots.js) ; sans lui, ceux de cette page
async function baseDirect(page) {
  if (!page || page === PAGE || !PAGES_NOM[page]) return MODELS;
  const ok = await chargerLot(page);
  return ok && window.LOTS && window.LOTS[page] ? window.LOTS[page].MODELS : MODELS;
}
const etapesDirect = () => [...DI.etapes.values()].sort((a, b) => a.n - b.n);
const derniereDirect = () => etapesDirect().pop() || null;
function montrerEtapeDirect(n) {
  DI.montre = n === null || !DI.etapes.has(n) || (derniereDirect() && derniereDirect().n === n) ? null : n;
  afficherEtapeDirect();
  majDirect();
}
// ---------------------------------------------------------------- la scène du Direct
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
// le fond : celui choisi dans l'Atelier (Réglages, 12-vue.js)
function fondDirect(sansSol) {
  const f = FONDS[FOND.choix] || FONDS.studio;
  DI.scene.background = new THREE.Color(sansSol ? f[2] : f[1]);
  DI.scene.fog.color = new THREE.Color(f[3]);
  DI.sol.material.color.set(f[4]);
}
// fabrique un modèle d'une étape (sans les retouches du téléphone : c'est le travail du Claude, tel quel)
function fabriquerDirect(q) {
  const f = q.f,
    c = Object.assign({ lvl: 1, el: f.el0 || 'feu' }, q.ctx || {});
  c.P = K.EL[c.el] || K.EL.feu;
  const rec = f(c),
    pr = K.prep(rec, rec.bake || {});
  if (!(pr.tris > 0)) throw new Error('modèle vide (0 triangle)');
  const o = K.inst(pr),
    sc = +rec.scale || 1;
  if (sc !== 1) o.scale.setScalar(sc);
  const cel = S.cel && f.cel;
  if (cel) celiser(o, cel);
  return { o, tris: pr.tris, min: pr.min.map(v => v * sc), max: pr.max.map(v => v * sc) };
}
// pose un modèle fabriqué dans la scène du Direct ; renvoie sa boîte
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
// montre l'étape choisie (ou la dernière) ; l'angle de vue reste, sauf pour un autre modèle (une autre clé) : on recadre
function afficherEtapeDirect() {
  if (CH.on) return;
  const q = DI.montre !== null ? DI.etapes.get(DI.montre) : derniereDirect();
  if (!q) {
    retirerDirect();
    DI.affiche = 0;
    DI.erreur = '';
    return;
  }
  if (q.n === DI.affiche && DI.obj) return;
  retirerDirect();
  DI.affiche = q.n;
  DI.erreur = q.err;
  if (!q.f) return;
  try {
    const r = fabriquerDirect(q),
      b = poserDirect(r, q.f);
    K.pose(r.o, DI.t, 0, 1);
    DI.scene.add(r.o);
    DI.obj = r.o;
    DI.r = r;
    DI.f = q.f;
    DI.info = { tris: r.tris, taille: [r.max[0] - r.min[0], r.max[1] - r.min[1], r.max[2] - r.min[2]] };
    const v = DI.vue,
      cle = q.page + '|' + q.cle;
    Object.assign(v, b);
    if (cle !== DI.cleVue) {
      DI.cleVue = cle;
      recentrerDirect(false, q.f);
    }
  } catch (e) {
    DI.erreur = String((e && e.message) || e);
  }
  DI.dirty = true;
}
function retirerDirect() {
  if (!DI.obj) return;
  DI.scene.remove(DI.obj);
  dispose(DI.obj);
  DI.obj = null;
  DI.r = null;
  DI.info = null;
}
// ---------------------------------------------------------------- la caméra, les gestes
function recentrerDirect(doux, f) {
  const q = DI.etapes.get(DI.affiche);
  f = f || (q && q.f) || {};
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
// un doigt tourne, deux doigts zooment et déplacent (comme la vue de l'Atelier, 07-gestes.js) ; toucher arrête « Tourner tout seul ».
// Une très grande scène (une ville, 26/12) : deux doigts glissent le long du sol, zooment là où ils sont, jusqu'à la rue, et tournent en pivotant
const grandDirect = () => CH.on && DI.vue.R > 120;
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
  // le long du sol, sans sortir de la scène
  const glisserSol = (dx, dy) => {
    const v = DI.vue,
      k = (2 * v.d * Math.tan((45 * Math.PI) / 360)) / Math.max(1, c.clientHeight),
      az = (v.az * Math.PI) / 180,
      av = (dy * k) / Math.max(0.3, Math.sin((v.el * Math.PI) / 180)),
      B = CH.boite;
    v.tx += -dx * k * Math.cos(az) - av * Math.sin(az);
    v.tz += dx * k * Math.sin(az) - av * Math.cos(az);
    if (!B) return;
    v.tx = Math.max(B.min[0], Math.min(B.max[0], v.tx));
    v.tz = Math.max(B.min[2], Math.min(B.max[2], v.tz));
  };
  // le début du geste à deux doigts : on ne zoome (ni ne pivote) qu'une fois les doigts vraiment écartés (ou tournés)
  let deb = null;
  // un doigt dont la fin s'est perdue (l'iPhone en oublie) comptait encore : le doigt suivant ne faisait plus que zoomer
  const oublier = n => {
    for (const k of [...P.keys()].slice(0, Math.max(0, P.size - n))) P.delete(k);
    der = deb = mes();
  };
  for (const x of ['touchstart', 'touchend', 'touchcancel']) c.addEventListener(x, e => e.touches.length < P.size && oublier(e.touches.length), { passive: true });
  c.addEventListener('pointerdown', e => {
    try {
      c.setPointerCapture(e.pointerId);
    } catch (_) {}
    if (e.isPrimary) P.clear();
    P.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button });
    der = deb = mes();
    if (DI.tourne) tournerDirect(false);
  });
  c.addEventListener('pointermove', e => {
    const p = P.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    const m = mes(),
      v = DI.vue;
    if (!m || !der) return;
    if (m.n === 1) {
      const dx = m.cx - der.cx,
        dy = m.cy - der.cy;
      if (p.b === 2) bouger(dx, dy);
      else {
        v.az -= dx * 0.45;
        v.el = Math.max(DI.sol.visible ? -8 : grandDirect() ? 4 : -89, Math.min(DI.sol.visible ? 85 : 89, v.el + dy * 0.35));
      }
    } else if (der.n >= 2 && der.dist > 0) {
      const grand = grandDirect(),
        tour = a => ((a + 540) % 360) - 180;
      if (!deb.zoome && Math.abs(m.dist - deb.dist) > 12) deb.zoome = true;
      if (grand && !deb.pivote && Math.abs(tour(m.angle - deb.angle)) > 12) deb.pivote = true;
      if (deb.zoome) {
        const d = v.d;
        v.d = Math.max(grand ? 8 : v.R * 0.08, Math.min(v.R * (grand ? 6 : 30), (v.d * der.dist) / Math.max(1, m.dist)));
        if (grand) {
          // ce qui est entre les doigts y reste
          const q = c.getBoundingClientRect(),
            u = d / v.d - 1;
          glisserSol(-(m.cx - q.left - q.width / 2 + CH.ox) * u, -(m.cy - q.top - q.height / 2 + CH.oy) * u);
        }
      }
      if (deb.pivote) v.az += tour(m.angle - der.angle);
      (grand ? glisserSol : bouger)(m.cx - der.cx, m.cy - der.cy);
    }
    der = m;
    DI.dirty = true;
  });
  const fin = e => {
    if (!P.delete(e.pointerId)) return;
    der = deb = mes();
    if (!der && grandDirect()) CH.sol = solChantier();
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
      v.d = Math.max(grandDirect() ? 8 : v.R * 0.08, Math.min(v.R * 30, v.d * Math.exp(e.deltaY * 0.0015)));
      DI.dirty = true;
    },
    { passive: false }
  );
  c.addEventListener('dblclick', () => recentrerDirect(true));
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) c.addEventListener(ev, e => e.preventDefault());
}
// ---------------------------------------------------------------- le dessin (appelé par la boucle, 08-boucle.js, à la place du dessin normal)
function boucleDirect(now) {
  const dt = Math.min(0.1, (now - DI.tPrec) / 1000 || 0);
  if (!renderer || !DI.scene) return;
  if (CH.on) return boucleChantier(now);
  // les vignettes des étapes : une par image
  if (DI.vigs.length) {
    vignetteDirect(DI.vigs.shift());
    DI.dirty = true;
  }
  // 60 images par seconde au plus
  if (now - DI.tPrec < 14 && !DI.dirty) return;
  DI.tPrec = now;
  if (DI.obj) {
    DI.t += dt;
    K.pose(DI.obj, DI.t, 0, 1);
    DI.dirty = true;
  }
  if (DI.tourne && DI.obj) DI.vue.az += dt * 9;
  if (!DI.dirty) return;
  DI.dirty = false;
  const c = $('#dicv'),
    w = c.clientWidth,
    h = c.clientHeight;
  if (!w || !h) return;
  if (renderer._cw !== w || renderer._ch !== h) renderer.setSize(w, h, false);
  if (c.width !== cv.width || c.height !== cv.height) {
    c.width = cv.width;
    c.height = cv.height;
  }
  camDirect(w / h);
  renderer.render(DI.scene, DI.cam);
  c.getContext('2d').drawImage(cv, 0, 0);
}
// la vignette d'une étape (160 × 120), à l'angle de départ du modèle, posée seule dans la scène du Direct
function vignetteDirect(q) {
  if (!q || !q.f || q.vig) return;
  const garde = DI.obj,
    v0 = Object.assign({}, DI.vue),
    rep = DI.rep.visible,
    solv = DI.sol.visible;
  let r = null;
  try {
    if (garde) garde.visible = false;
    r = fabriquerDirect(q);
    const b = poserDirect(r, Object.assign({}, q.f, { ref: 0 }));
    K.pose(r.o, 0, 0, 1);
    DI.scene.add(r.o);
    Object.assign(DI.vue, b, { az: q.f.az !== undefined ? q.f.az : 28, el: q.f.el !== undefined ? q.f.el : 18 });
    DI.vue.d = b.R * recul(4 / 3) * 0.85 * (q.f.zoom > 0 ? q.f.zoom : 1);
    Object.assign(DI.vue, { tx: b.cx, ty: b.cy, tz: b.cz });
    renderer.setSize(160, 120, false);
    camDirect(4 / 3);
    renderer.render(DI.scene, DI.cam);
    q.vig = cv.toDataURL('image/jpeg', 0.82);
  } catch (e) {
    q.vig = '';
  }
  if (r) {
    DI.scene.remove(r.o);
    dispose(r.o);
  }
  if (garde) garde.visible = true;
  Object.assign(DI.vue, v0);
  // le modèle montré retrouve sa place (le repère, le sol, l'ombre)
  if (DI.r && DI.obj) poserDirect(DI.r, DI.f);
  else {
    DI.rep.visible = rep;
    DI.sol.visible = solv;
  }
  renderer.setSize(1, 1, false);
  majEtapesDirect();
}
// ---------------------------------------------------------------- les textes
function majDirect() {
  const p = $('#direct');
  if (!p) return;
  if (CH.on) return majChantier();
  const d = DI.data,
    et = etatDirect(d),
    q = DI.montre !== null ? DI.etapes.get(DI.montre) : derniereDirect(),
    hors = DI.reseau === 'horsligne',
    jamais = !DI.reseau;
  p.dataset.etat = hors ? 'horsligne' : jamais ? 'attente' : et;
  const pas = $('#dietat');
  pas.lastChild.textContent = hors
    ? 'Hors ligne'
    : jamais
      ? 'Connexion…'
      : et === 'encours'
        ? 'En direct'
        : et === 'fini'
          ? 'Terminé'
          : 'Rien en cours';
  // le nom du modèle et son île ; la phrase du Claude ; l'heure
  const nom = q ? q.nom : d && (d.nom || d.cle);
  $('#dinom').textContent = nom || 'Direct';
  const qui = d && d.qui ? d.qui + ' : ' : '';
  $('#diphrase').textContent = q && DI.montre !== null ? q.phrase || '' : d ? qui + (d.phrase || '') : '';
  majTexteDirect();
  // rien en cours : le message (avec le dernier travail, s'il y en a un) ; la dernière étape reste dessous, en vignette
  const vide = $('#divide');
  vide.hidden = !(et === 'rien' && DI.montre === null && !jamais);
  if (!vide.hidden) {
    vide.lastChild.textContent = hors
      ? 'Pas de réseau pour l’instant : le Direct réessaie tout seul.'
      : d && d.heure
        ? 'Dernier travail : ' + (d.nom || d.cle || 'un modèle') + ', ' + ilYaDirect(d.heure) + '. Quand un Claude travaille sur un modèle, il apparaît ici tout seul.'
        : 'Quand un Claude travaille sur un modèle, il apparaît ici tout seul.';
  }
  p.classList.toggle('sansmodele', !vide.hidden || !DI.obj);
  const m = $('#dimsg');
  m.hidden = !DI.erreur || !vide.hidden;
  m.textContent = DI.erreur ? 'Ce modèle ne s’affiche pas : ' + DI.erreur : '';
  // une étape ancienne : le bandeau « Revenir au direct »
  const an = $('#diancien');
  an.hidden = DI.montre === null;
  if (q && DI.montre !== null) an.firstChild.textContent = 'Étape ' + q.n + ', ' + ilYaDirect(q.heure);
  majEtapesDirect();
  DI.dirty = true;
}
// « mis à jour il y a 2 min » et « vérifié il y a 4 s » (refait toutes les 10 secondes)
function majTexteDirect() {
  if (!$('#direct')) return;
  if (CH.on) return majChantier();
  const d = DI.data,
    q = DI.montre !== null ? DI.etapes.get(DI.montre) : derniereDirect(),
    l = [];
  if (DI.montre === null && d && d.heure) l.push((d.etat === 'fini' ? 'Terminé ' : 'Mis à jour ') + ilYaDirect(d.heure));
  else if (q) l.push(ilYaDirect(q.heure));
  if (q) l.push('étape ' + q.n);
  if (DI.info) l.push(nb(DI.info.tris) + ' triangles');
  if (q && q.page && q.page !== PAGE && PAGES_NOM[q.page]) l.push(PAGES_NOM[q.page]);
  $('#diquand').textContent = l.join(' · ');
  const s = DI.verifie ? Math.round((Date.now() - DI.verifie) / 1000) : -1;
  $('#diverif').textContent =
    DI.reseau === 'horsligne' ? 'Pas de réseau' : s < 0 ? '' : s < 15 ? 'Vérifié à l’instant' : 'Vérifié il y a ' + (s < 60 ? s + ' s' : Math.round(s / 60) + ' min');
}
// les cinq dernières étapes, la plus récente à gauche ; toucher une étape la montre (avant / après)
function majEtapesDirect() {
  const r = $('#dietapes');
  if (!r) return;
  const L = etapesDirect().reverse(),
    dern = L[0],
    // (ménage du 09/12) « Maintenant » seulement pendant un travail en cours : sinon la dernière étape garde son numéro (on lisait « Maintenant » deux jours après)
    enCours = etatDirect(DI.data) === 'encours',
    cle = L.map(q => [q.n, !!q.vig, q.err ? 1 : 0].join(':')).join(',') + '|' + DI.montre + '|' + DI.affiche + '|' + enCours;
  if (r.dataset.cle === cle) {
    for (const b of r.children) if (b.dataset.h) b.querySelector('.diq').textContent = ilYaDirect(b.dataset.h);
    return;
  }
  r.dataset.cle = cle;
  r.innerHTML = '';
  if (!L.length) {
    r.appendChild(cree('p', 'disans', 'Les étapes du travail en cours apparaîtront ici.'));
    return;
  }
  for (const q of L) {
    const vu = q.n === DI.affiche,
      b = btnAcc('dietape' + (vu ? ' vu' : ''), () => montrerEtapeDirect(q === dern ? null : q.n));
    b.dataset.h = q.heure;
    b.setAttribute('aria-label', 'Étape ' + q.n + (q.phrase ? ' : ' + q.phrase : ''));
    const im = cree('span', 'divig');
    if (q.vig) {
      const i = cree('img');
      i.alt = '';
      i.src = q.vig;
      im.appendChild(i);
    } else im.appendChild(ico(q.err ? 'fermer' : 'cube'));
    const t = cree('span', 'dit');
    t.append(cree('b', '', q === dern && enCours ? 'Maintenant' : 'Étape ' + q.n), cree('span', 'diq', ilYaDirect(q.heure)));
    b.append(im, t, cree('span', 'dip', q.phrase || ''));
    r.appendChild(b);
  }
}
// pour les essais (l'état, relire tout de suite, la dernière étape)
window.DIRECT = { DI, verifier: verifierDirect, derniere: derniereDirect, plein: pleinDirect };
