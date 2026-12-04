// La page 3D (étape 3 de l'Atelier pro, commande de Frédéric du 03/12 à 17 h 47 ; la maquette qui fait foi : « Maquette-page-3D-v2 » ;
// l'étape 4, commande du 03/12 à 19 h 33, croquis « Croquis-volet-1-categories » et « Croquis-volet-2-projets » : la vue en vitrine, le volet
// qui glisse) : la page principale quand l'accueil est fermé. De haut en bas, en portrait :
// - l'en-tête de l'accueil (#ahaut, 13-accueil.js), le même : il est déplacé ici quand l'accueil se ferme, avec « 3D » allumé ;
// - la vitrine : la vue 3D, petite (22 % de la hauteur, au moins 190 px tant que ça ne dépasse pas 30 %), qui ne défile jamais et ne
//   modifie rien. Par-dessus : « CATÉGORIE · 3 / 8 » et le nom (avec les icônes de son origine, 12-origine.js) en haut à gauche, les flèches
//   rondes précédent et suivant au milieu des bords, « Ouvrir » (crayon) en bas à droite, la poignée en bas au milieu (la glisser agrandit
//   ou réduit la vue, 15 à 60 % de la hauteur ; localStorage « atelier.vue3d » = { h, l }). Le modèle y tourne lentement tout seul (il
//   s'arrête quand le doigt touche la vue, et reprend après quelques secondes ; pas du tout si le téléphone demande moins d'animations,
//   ou si on l'a coupé dans les réglages de l'accueil : localStorage « atelier.vitrine » = « fixe »). Le doigt tourne et le pincement
//   zoome, pour regarder seulement : pas de réglages, pas de repère de 1,70 m, pas d'emprise ;
// - le volet (12-volet.js) : ses deux pages, catégories et projets, qu'on fait glisser de côté ; puis la bande de la catégorie (son nom,
//   son nombre, la loupe, liste ou vignettes), qui reste collée sous la vue quand le volet est sorti par le haut (la toucher fait remonter
//   au volet) ; puis les modèles de la catégorie, en lignes comme la liste de l'étape 2 (13-accueil-liste.js). Volet, bande et liste défilent
//   ensemble sous la vitrine, qui reste en place.
// En paysage : la vitrine à gauche (la moitié de la largeur ; la poignée, sur son bord droit, règle la largeur : 35 à 70 %), le volet et la
// liste à droite.
// « Ouvrir » ouvre l'éditeur (body.editeur ; c'est l'ancien plein écran) : la vue prend tout l'écran avec tous les outils : « ‹ Terminé » et le
// titre en haut ; les flèches ; Photo et ⋯ (le panneau « Plus », 12-plus.js) en bas à gauche ; Recentrer et Pause en bas à droite ; la
// rangée des réglages du modèle (09-dock.js), le repère de 1,70 m s'il est montré ; Retoucher, Comparer, Ajouter à une scène en bas
// (en paysage : en haut à droite). « ‹ Terminé » revient à la page ; la vitrine montre le modèle comme l'éditeur l'a laissé (rien ne se
// remet à zéro). Retoucher, une scène, Comparer s'ouvrent depuis l'éditeur (s'il n'est pas ouvert, il s'ouvre d'abord) et y reviennent.
// Toucher une ligne charge le modèle sans quitter la page ; l'appui long ou ⋯ ouvre ses options (le rangement : favori, statut, projet,
// catégorie). Les flèches suivent la liste et passent à la catégorie voisine au bout d'une catégorie (dans « Récemment » : les 12 récents).
// La tuile allumée suit le modèle affiché ; toucher une autre tuile montre ses modèles sans changer le modèle. La loupe cherche dans toute
// l'île (ou tout le projet). L'état de la page (projet, catégorie, page du volet, recherche, défilement) est gardé pour un rechargement :
// sessionStorage « atelier.page3d.<page> » (12-ecran.js), et l'éditeur ouvert ou non dans « atelier.ecran.<page> ».
// Étape 5 (commande du 03/12, 21 h 14 ; croquis « Croquis-3D-corrige », « Croquis-3D-defile », « Croquis-nouveau-modele ») : la bande du titre
// de la vitrine (catégorie, position, nom) s'enlève ; à sa place, le bouton « ＋ Nouveau modèle » (12-nouveau.js), tout en haut de la page, sous
// l'en-tête, dans sa propre bande (#p3nouveau), jamais sur la vitrine. La vitrine est plus basse (130 px sur un iPhone 13 ou un Pixel 7). En
// portrait, le bouton et la vitrine sont dans ce qui défile (#p3defile, placer3) : en faisant défiler vers le bas, le bouton sort par le haut
// et la vitrine se colle sous l'en-tête (position: sticky), puis la bande de la catégorie se colle sous la vitrine, avec le nom du modèle
// affiché quand sa ligne n'est pas à l'écran. En paysage, le bouton est en haut de la colonne de gauche, la vitrine dessous (45 % de la
// largeur). Le projet « Tout » (12-lots.js) est celui de l'arrivée sur la page.
// P3.ctx : '' (l'île), « p:<id> » (un projet) ou « tout » (les trois îles, 12-lots.js) ; P3.cat : la catégorie montrée (« @recent » : Récemment) ; P3.cherche, P3.q : la
// recherche ; P3.C : les catégories montrées ; P3.vu : le modèle dont la page suit déjà la catégorie ; P3.pret : la page est prête
const P3 = { ctx: '', cat: '', cherche: false, q: '', C: null, vu: null, pret: false };
// étape 6 (commande du 03/12, 23 h 05 ; croquis « Croquis-3D-reduite ») : plus de poignée, la vitrine a une hauteur fixe. L'ancienne taille
// choisie à la poignée (localStorage « atelier.vue3d », étapes 3 à 5) est effacée au chargement et n'est plus jamais lue.
try {
  localStorage.removeItem('atelier.vue3d');
} catch (_) {}
// le même test que le style (style.css : @media (orientation: landscape))
const paysage3 = () => matchMedia('(orientation: landscape)').matches;
// la hauteur (portrait) ou la largeur (paysage) de la vitrine, en pixels : 155 px en portrait (étape 8 : « Passe la 3D à 155 px. » ;
// iPhone 13 : 664 px de haut, Pixel 7 : 839), la règle de l'étape 6 (120 px) à l'échelle 155 / 120 : de 142 px (écran de moins de
// 550 px) à 168 px (plus de 975 px), jamais plus ; 40 % de la largeur en paysage
function taille3() {
  const a = $('#app'),
    H = a.clientHeight || innerHeight,
    W = a.clientWidth || innerWidth;
  if (paysage3()) return Math.round(W * 0.4);
  if (H < 600) return Math.max(142, Math.round(H * 0.2583));
  if (H > 900) return Math.min(168, Math.round(H * 0.1722));
  return 155;
}
// étape 5 : en portrait, sur la page (ni l'éditeur ni un mode), le bouton « Nouveau modèle » et la vitrine vont dans ce qui défile
// (#p3defile) : le bouton sort par le haut, la vitrine reste collée sous l'en-tête ; sinon ils retournent dans la grille de #app
// (appelé par taille, 06-camera.js, à chaque changement de taille ou d'écran)
function placer3() {
  const b = document.body.classList,
    colle = !paysage3() && !['editeur', 'retouche', 'scenes', 'comparer', 'plein'].some(c => b.contains(c));
  b.toggle('v3colle', colle);
  const app = $('#app'),
    d = $('#p3defile'),
    sc = $('#scene'),
    nv = $('#p3nouveau');
  if (colle) {
    if (nv.parentNode !== d) d.prepend(nv);
    if (sc.parentNode !== d) nv.after(sc);
  } else {
    if (sc.parentNode !== app) app.insertBefore(sc, $('#bas'));
    if (nv.parentNode !== app) app.insertBefore(nv, sc);
  }
}
// la vitrine est dans ce qui défile (portrait, sur la page)
const colle3 = () => document.body.classList.contains('v3colle');
function appliquerTaille3() {
  $('#app').style.setProperty(paysage3() ? '--w3d' : '--h3d', taille3() + 'px');
}
// appelé par taille() (06-camera.js) : une vue très petite se resserre
function majCompact3() {
  const s = $('#scene');
  if (s && cv) s.classList.toggle('v3petit', cv.clientHeight < 168 || cv.clientWidth < 300);
}
// étape 6 : la caméra de la vitrine cadre le modèle serré : sa boîte, centrée, remplit la vue avec une marge d'environ 6 %, sous l'angle où
// on le voit (un modèle long prend la largeur, les autres la hauteur). Il tourne lentement : le cadrage suit l'angle à chaque image (majCam,
// 06-camera.js). Un modèle qui bouge (le dragon ondule) : la place qu'il prend la plupart du temps (boiteAnimee3). Un pincement ou la
// molette rapprochent ou éloignent ce cadrage (CADRE3.k), jusqu'au prochain recentrage.
// CADRE3.on : la vitrine suit ; CADRE3.d : la dernière distance posée ; CADRE3.b : la boîte cadrée, pour les modèles de CADRE3.objs
const CADRE3 = { on: false, k: 1, d: 0, b: null, objs: null };
const REMPLI3 = 0.88;
// la boîte d'un modèle qui bouge (le dragon ondule beaucoup : le bout de sa queue balaie une place deux fois plus haute que lui) : la place
// qu'il prend la plupart du temps, c'est-à-dire, sur chaque axe, la médiane de ses boîtes à 16 instants de son animation (K.pose, sans
// toucher au temps de la vue ; par ses sommets, 30 000 au plus). Au plus fort de son mouvement, un bout peut sortir un instant du cadre,
// comme sur le croquis de Frédéric. null s'il ne bouge pas (sa boîte au repos, vue.boite, est alors la bonne). Gardée sur l'objet
// fabriqué (il reste dans le cache de 04-etat.js) : revenir sur le modèle ne la recalcule pas.
function boiteAnimee3(objs) {
  const bouge = o => Object.values((o.userData && o.userData.nodes) || {}).some(g => g.userData.anim && g.userData.anim.length);
  if (!objs.some(bouge)) return null;
  const cle = objs.map(o => o.id + ':' + o.position.x).join();
  if (objs[0].userData.boite3 && objs[0].userData.boite3.cle === cle) return objs[0].userData.boite3.b;
  const M = [];
  let nb = 0;
  for (const o of objs)
    o.traverse(m => {
      const p = m.geometry && m.geometry.attributes && m.geometry.attributes.position;
      if (p && p.count && !m.isInstancedMesh) {
        M.push([m, p.array]);
        nb += p.count;
      }
    });
  const pas = Math.max(1, Math.ceil(nb / 30000)) * 3,
    B = [];
  for (let n = 0; n < 16; n++) {
    for (const o of objs) {
      K.pose(o, n * 0.7, 0, 1);
      o.updateMatrixWorld();
    }
    const mn = [1e9, 1e9, 1e9],
      mx = [-1e9, -1e9, -1e9];
    for (const [m, a] of M) {
      const e = m.matrixWorld.elements;
      for (let i = 0; i < a.length; i += pas)
        for (let c = 0; c < 3; c++) {
          const v = e[c] * a[i] + e[4 + c] * a[i + 1] + e[8 + c] * a[i + 2] + e[12 + c];
          if (v < mn[c]) mn[c] = v;
          if (v > mx[c]) mx[c] = v;
        }
    }
    if (mn[0] < mx[0]) B.push([mn, mx]);
  }
  for (const o of objs) {
    K.pose(o, S.t, 0, 1);
    o.updateMatrixWorld();
  }
  const med = L => L.sort((x, y) => x - y)[L.length >> 1],
    b = B.length ? { mn: [0, 1, 2].map(c => med(B.map(q => q[0][c]))), mx: [0, 1, 2].map(c => med(B.map(q => q[1][c]))) } : null;
  objs[0].userData.boite3 = { cle, b };
  return b;
}
// le cadrage de la boîte b dans une vue de cette forme (largeur / hauteur), sous l'angle de la vue : { t : le point visé, d : la distance }
function cadrer3(b, aspect) {
  const az = (vue.az * Math.PI) / 180,
    el = (vue.el * Math.PI) / 180,
    dir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)],
    dr = [Math.cos(az), 0, -Math.sin(az)],
    up = [dir[1] * dr[2] - dir[2] * dr[1], dir[2] * dr[0] - dir[0] * dr[2], dir[0] * dr[1] - dir[1] * dr[0]],
    tv = Math.tan((cam.fov * Math.PI) / 360),
    th = tv * aspect,
    pt = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  let t = [0, 1, 2].map(a => (b.mn[a] + b.mx[a]) / 2),
    d = distanceBoite(b, vue.az, vue.el, aspect) / 1.08;
  // trois fois : la boîte vue à l'écran est recentrée (la perspective la décale), puis la distance ajustée pour qu'elle remplisse la vue
  for (let n = 0; n < 3; n++) {
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = [0, 1, 2].map(a => ((i >> a) & 1 ? b.mx[a] : b.mn[a]) - t[a]),
        z = Math.max(1e-3, d - pt(q, dir)),
        x = pt(q, dr) / (z * th),
        y = pt(q, up) / (z * tv);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    const cx = ((x0 + x1) / 2) * d * th,
      cy = ((y0 + y1) / 2) * d * tv;
    t = t.map((v, a) => v + dr[a] * cx + up[a] * cy);
    d *= Math.max(x1 - x0, y1 - y0) / 2 / REMPLI3;
  }
  return { t, d };
}
// appelé par recentrerVue (06-camera.js) : la distance de la vitrine (0 : pas sur la vitrine) ; le point visé suit
function reculVitrine3(aspect) {
  CADRE3.on = false;
  if (!vue.boite || !enVitrine3()) return 0;
  if (CADRE3.objs !== courant) {
    CADRE3.objs = courant;
    CADRE3.b = boiteAnimee3(courant);
  }
  Object.assign(CADRE3, { on: true, k: 1, d: 0 });
  suivreVitrine3(aspect);
  return CADRE3.d;
}
// appelé par majCam (06-camera.js), avant chaque image
function suivreVitrine3(aspect) {
  if (!CADRE3.on) return;
  if (!enVitrine3() || !vue.boite || CADRE3.objs !== courant) return void (CADRE3.on = false);
  const w = cv.clientWidth,
    h = cv.clientHeight;
  if (!aspect && (!w || !h)) return;
  // la distance a changé depuis la dernière image : un pincement ou la molette
  if (CADRE3.d > 0 && Math.abs(vue.d - CADRE3.d) > CADRE3.d * 1e-6) CADRE3.k = Math.max(0.2, Math.min(10, (CADRE3.k * vue.d) / CADRE3.d));
  const c = cadrer3(CADRE3.b || vue.boite, aspect || w / h);
  [vue.tx, vue.ty, vue.tz] = c.t;
  vue.d = CADRE3.d = c.d * CADRE3.k;
}

// ---------------------------------------------------------------- l'en-tête de l'accueil, ici
// l'en-tête va dans l'accueil quand il est ouvert, sinon en haut de la page 3D ; le segment allumé suit
function placerEntete() {
  remplirHautAcc();
  const h = $('#ahaut'),
    acc = accOuvert(),
    parent = acc ? $('#accueil') : $('#app');
  if (h.parentNode !== parent) parent.prepend(h);
  for (const [id, on] of [
    ['#aaccueil', acc],
    ['#aferme', !acc]
  ]) {
    const b = $(id);
    b.classList.toggle('actif', on);
    if (on) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  }
}

// ---------------------------------------------------------------- les catégories et leurs modèles
const courant3 = () => CHG.it || S.it;
const triNom3 = (a, b) => a.n.localeCompare(b.n, 'fr', { sensitivity: 'base', numeric: true });
// l'île ou le projet de la page : sa clé dans « Mon ordre » et dans « atelier.tuiles » (12-volet.js)
const ctx3 = () => P3.ctx || PAGE;
// les choses de la page : les modèles de l'île, ou ce qui est dans le projet (sans ce qui a été supprimé ou a disparu)
function entrees3() {
  // (étape 5 : avec les fiches en attente, 12-nouveau.js)
  if (P3.ctx === TOUT) return entreesTout().concat(fichesDe(''));
  if (P3.ctx) {
    const p = projetDe(P3.ctx.slice(2));
    if (p)
      return p.m
        .map(entreeProjet)
        .filter(e => e && !(e.ici && e.it !== undefined && (!e.it || estSupprime(e.it))));
    P3.ctx = '';
  }
  return TOUS.filter(i => !estSupprime(i))
    .map(entreeDe)
    .concat(fichesDe(PAGE));
}
// les catégories : « Récemment » d'abord, puis les autres dans « Mon ordre » (celles du catalogue, l'île d'un modèle venu d'ailleurs,
// Dessins 2D, Scènes, celles créées sur ce téléphone, même vides) : [{ g, nom, ic, L (ses choses, par nom ; pour Récemment, par date),
// cache, cree… }] ; tout : avec les catégories cachées (le mode « Modifier »)
function categories3(tout) {
  const ctx = ctx3(),
    E = entrees3(),
    groupes = new Map();
  for (const c of creees(ctx)) groupes.set(c.g, []);
  for (const e of E) {
    const g = categorieDe(e, ctx);
    if (!groupes.has(g)) groupes.set(g, []);
    groupes.get(g).push(e);
  }
  const depart = ctx === TOUT ? [...new Set(E.map(e => (e.it ? categorieCourte(categorieBase(e.it)).nom : '')))] : ordreDepartCat(),
    rang = g => (depart.includes(g) ? depart.indexOf(g) : g.startsWith('c:') ? 2e6 + +g.slice(2) : 1e6);
  const noms = [...groupes.keys()].sort((a, b) => rang(a) - rang(b));
  const C = selonOrdre(noms, ORDRE.g[ctx], g => g).map(g =>
    Object.assign({ g, L: groupes.get(g).sort(triNom3), cache: estCachee(ctx, g) }, infoCat(g, ctx))
  );
  C.unshift(Object.assign({ g: RECENT, L: recentes3(E), cache: estCachee(ctx, RECENT) }, infoCat(RECENT, ctx)));
  return tout ? C : C.filter(k => !k.cache);
}
// la catégorie d'un modèle (pas « Récemment ») ; et celle à montrer : celle qui est montrée, si le modèle y est
const catDuModele3 = (C, it) => (C.find(k => k.g !== RECENT && k.L.some(e => e.it === it)) || { g: '' }).g;
function catPour3(C, it) {
  const k = C.find(x => x.g === P3.cat);
  return k && k.L.some(e => e.it === it) ? P3.cat : catDuModele3(C, it);
}
// les modèles de cette île, dans l'ordre de la page (les flèches précédent et suivant) : dans « Récemment » (si le modèle y est), les
// récents ; sinon les catégories montrées l'une après l'autre ; un projet sans modèle d'ici : toute l'île
function suite3() {
  const plat = L => L.filter(e => e.it && (e.ici || e.it.lot));
  let C = P3.C || categories3();
  const r = C.find(k => k.g === RECENT);
  if (P3.cat === RECENT && r && plat(r.L).some(e => e.it === courant3())) return plat(r.L);
  const tout = () => C.filter(k => k.g !== RECENT).flatMap(k => plat(k.L));
  let L = tout();
  if (!L.length && P3.ctx) {
    P3.ctx = '';
    P3.C = null;
    C = categories3();
    L = tout();
  }
  return L;
}

// ---------------------------------------------------------------- remplir la page
function remplir3() {
  if (enTout()) chargerLots();
  const Ct = categories3(true),
    C = (P3.C = Ct.filter(k => !k.cache));
  if (!C.some(k => k.g === P3.cat)) P3.cat = catDuModele3(C, courant3()) || (C.find(k => k.g !== RECENT) || C[0] || { g: '' }).g;
  remplirVolet3(C, Ct);
  remplirBande3(C);
  remplirLignes3(C);
  majTitre3();
  majColle3();
}
// après un changement (statut, favori, nom, suppression, projet, catégorie, retour d'un mode) : la page se refait, au même endroit
function rafraichir3() {
  if (!P3.pret) return;
  const d = $('#p3defile'),
    y = d.scrollTop;
  remplir3();
  d.scrollTop = y;
}
// la page s'ouvre (l'accueil se ferme) : la catégorie du modèle en cours, le volet en haut
function ouvrir3() {
  if (!P3.pret) return;
  P3.C = null;
  P3.cat = catPour3(categories3(), courant3()) || P3.cat;
  remplir3();
  $('#p3defile').scrollTop = 0;
  majColle3();
}
// une autre catégorie : ses modèles s'affichent dessous, le modèle de la vue ne change pas
function choisirCat3(g) {
  P3.cat = g;
  fermerRecherche3(true);
  remplir3();
}
function remplirBande3(C) {
  const b = $('#p3bande');
  b.innerHTML = '';
  b.classList.toggle('cherche', P3.cherche);
  if (P3.cherche) {
    const champ = cree('label', 'achamp');
    const ch = cree('input');
    ch.id = 'p3chercher';
    ch.type = 'search';
    ch.placeholder = enTout() ? 'Chercher dans tout' : P3.ctx ? 'Chercher dans le projet' : 'Chercher dans ' + PAGES_NOM[PAGE];
    ch.autocomplete = 'off';
    ch.value = P3.q;
    ch.setAttribute('autocapitalize', 'off');
    ch.setAttribute('enterkeyhint', 'search');
    ch.setAttribute('aria-label', 'Chercher un modèle');
    ch.addEventListener('input', () => {
      P3.q = ch.value;
      remplirLignes3(P3.C);
    });
    ch.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        fermerRecherche3();
      } else if (e.key === 'Enter') ch.blur();
    });
    champ.append(ico('loupe'), ch);
    const f = btnAcc('p3btn', () => fermerRecherche3(), ico('fermer'));
    f.id = 'p3fermerq';
    f.setAttribute('aria-label', 'Fermer la recherche');
    b.append(champ, f);
    return;
  }
  const k = C.find(x => x.g === P3.cat);
  // étape 5 : le nom du modèle affiché (montré quand la bande est collée et que sa ligne n'est pas à l'écran : majColle3)
  const nm = cree('span', 'p3bnom', courant3() ? courant3().n : '');
  nm.id = 'p3bnom';
  nm.hidden = true;
  const t = btnAcc(
    'p3titre',
    remonter3,
    k ? ico(k.ic) : null,
    cree('b', '', k ? k.nom : 'Rien ici'),
    k ? cree('span', 'p3n', String(k.L.length)) : null,
    cree('span', 'p3bprj', '· ' + nomCtx3()),
    nm
  );
  t.id = 'p3remonter';
  t.setAttribute('aria-label', (k ? k.nom + ', ' + k.L.length : 'Rien ici') + ' : remonter au volet');
  const l = btnAcc('p3btn', ouvrirRecherche3, ico('loupe'));
  l.id = 'p3loupe';
  l.setAttribute('aria-label', 'Chercher un modèle');
  const grille = LST.vueA === 'grille';
  const v = btnAcc('p3btn', basculerVue3, ico(grille ? 'liste' : 'grille'));
  v.id = 'p3vue';
  v.setAttribute('aria-label', grille ? 'Voir en liste' : 'Voir en vignettes');
  b.append(t, l, v);
}
// une ligne : un modèle d'ici se charge dans la vue ; le reste s'ouvre comme dans la liste de l'accueil ; date : la date de « Récemment »
// devant la ligne grise (« il y a 2 h », « hier », « 28 nov. »)
function ligne3(e, date) {
  const ici = e.it && (e.ici || e.it.lot),
    l = ici ? ligneModeleAcc(e, () => charger3(e.it)) : ligneListe(e);
  if (ici) l.classList.toggle('courant', e.it === courant3());
  if (ici && enTout()) {
    const m = l.querySelector('.ameta');
    if (m) m.textContent = infoCat(categorieDe(e, TOUT), TOUT).nom + ' · ' + (PAGES_NOM[e.page] || e.page);
  }
  const m = date && e.q ? l.querySelector('.ameta') : null;
  if (m) m.prepend(cree('span', 'p3date', quandModif(e.q)), ' · ');
  return l;
}
function remplirLignes3(C) {
  const c = $('#p3lignes'),
    grille = LST.vueA === 'grille';
  c.innerHTML = '';
  c.classList.toggle('grille', grille);
  const q = sansAccent(P3.q).trim();
  if (P3.cherche && q) {
    // toute l'île (ou tout le projet), catégories cachées comprises, sans « Récemment » (ses modèles sont aussi dans leur catégorie)
    let n = 0;
    for (const k of categories3(true)) {
      if (k.g === RECENT) continue;
      const M = k.L.filter(e => sansAccent(e.n + ' ' + (e.id || '') + ' ' + k.nom + ' ' + k.g).includes(q));
      if (!M.length) continue;
      const h = cree('div', 'p3cat');
      h.append(ico(k.ic), cree('b', '', k.nom), cree('span', 'p3n', String(M.length)));
      c.appendChild(h);
      for (const e of M) c.appendChild(ligne3(e));
      n += M.length;
    }
    if (!n) c.appendChild(cree('p', 'avide', 'Rien ne correspond à « ' + P3.q.trim() + ' ».'));
    return;
  }
  const k = C.find(x => x.g === P3.cat);
  const vide = t => {
    const p = cree('p', 'avide', t);
    p.id = 'p3vide';
    c.appendChild(p);
    return p;
  };
  if (P3.ctx && !enTout() && !entrees3().length) {
    // un projet vide : comment le remplir, et dessiner tout de suite dedans
    vide('Ce projet est vide. Ajoute des modèles avec ⋯ › Ajouter au projet, ou dessine en 2D.');
    const p = projetDe(P3.ctx.slice(2));
    if (p) {
      const b = btnAcc('alarge', () => dessinerDansProjet(p), ico('crayon'), cree('span', '', 'Dessiner en 2D dans ce projet'));
      b.id = 'p3dessiner';
      c.appendChild(b);
    }
    return;
  }
  if (!k || !k.L.length) {
    vide(
      !k
        ? 'Aucun modèle ici.'
        : k.g === RECENT
          ? 'Rien de récent ici pour l’instant : les modèles créés ou modifiés viendront ici.'
          : k.cree
            ? 'Cette catégorie est vide. Range un modèle ici avec ⋯ › Changer de catégorie…'
            : 'Aucun modèle ici.'
    );
    return;
  }
  for (const e of k.L) c.appendChild(ligne3(e, k.g === RECENT));
  // les vignettes qui manquent sur l'île (comme dans l'ancienne liste)
  if (!P3.ctx || enTout()) {
    const manque = TOUS.filter(i => !estSupprime(i) && !vignetteDe(refM(i))).length;
    if (manque) {
      const b = btnAcc(
        'alarge agris',
        () => lancerVignettes(),
        ico('image'),
        cree('span', '', 'Créer les vignettes qui manquent (' + manque + ')')
      );
      b.id = 'bvigs';
      c.appendChild(b);
    }
  }
}
function basculerVue3() {
  LST.vueA = LST.vueA === 'grille' ? 'liste' : 'grille';
  sauverLST();
  remplirBande3(P3.C);
  remplirLignes3(P3.C);
  garderVisible3();
}

// ---------------------------------------------------------------- le modèle affiché
// toucher une ligne : le modèle se charge dans la vue (on reste sur la page)
function charger3(it) {
  if (courant3() !== it) ouvrirModele(it, { recentrer: true });
  suivre3(it);
}
// la page suit le modèle : sa tuile s'allume (sa catégorie s'affiche), sa ligne est surlignée et reste visible ; un modèle hors du projet
// ouvert : la page revient à toute l'île
function suivre3(it) {
  if (!P3.pret || !it || creerVignettes.etat) return;
  let C = P3.C || categories3();
  let g = catPour3(C, it);
  if (!g && P3.ctx) {
    P3.ctx = '';
    C = categories3();
    g = catDuModele3(C, it);
    P3.C = null;
  }
  if (!P3.C || (g && g !== P3.cat)) {
    if (g) P3.cat = g;
    remplir3();
  } else majCourant3();
  garderVisible3();
}
// appelé par construireScene (05-scene.js) à chaque modèle affiché
function majVue3() {
  if (!P3.pret) return;
  if (P3.vu !== S.it) {
    P3.vu = S.it;
    suivre3(S.it);
  }
  majTitre3();
}
function majCourant3() {
  const r = courant3() ? refM(courant3()) : '';
  for (const l of $$('#p3lignes .alig')) l.classList.toggle('courant', l.dataset.r === r);
  majTitre3();
}
// la ligne du modèle affiché reste visible (sous la bande collée)
function garderVisible3() {
  const d = $('#p3defile'),
    l = d.querySelector('.alig.courant');
  if (!l || !d.clientHeight) return;
  const bande = $('#p3bande').offsetHeight + (colle3() ? $('#scene').offsetHeight : 0),
    haut = l.offsetTop,
    bas = haut + l.offsetHeight;
  if (haut < d.scrollTop + bande) d.scrollTop = Math.max(0, haut - bande - 4);
  else if (bas > d.scrollTop + d.clientHeight) d.scrollTop = bas - d.clientHeight + 4;
}
// le titre : sur la vitrine, en haut à gauche, « CATÉGORIE · position / nombre », puis les icônes de l'origine et le nom ; dans l'éditeur,
// dans sa barre du haut, la même chose avec le nombre de triangles
function majTitre3() {
  const it = courant3();
  if (!it) return;
  const C = P3.C || [],
    g = catPour3(C, it),
    k = C.find(x => x.g === g),
    parts = [];
  if (k) parts.push(k.nom, k.L.findIndex(e => e.it === it) + 1 + ' / ' + k.L.length);
  $('#v3sur').textContent = parts.join(' · ');
  if (it === S.it && sceneInfo && sceneInfo.tris) parts.push(nb(sceneInfo.tris) + ' triangles');
  $('#v3edsur').textContent = parts.join(' · ');
  $('#nom').textContent = it.n;
  $('#v3ednom').textContent = it.n;
  const bn = $('#p3bnom');
  if (bn) bn.textContent = it.n;
  // l'icône de son origine (À la main, Dans l'appli, Claude), et celle de « Retouché » quand il est montré avec ses retouches : pas celles
  // d'avant un changement du modèle, qui ne s'appliquent plus
  const L = parcoursModele(it),
    ret = it === S.it && sceneInfo ? sceneInfo.retouche === 'local' || sceneInfo.retouche === 'depot' : L.some(x => x.t === 'Retouché');
  for (const id of ['#v3ori', '#v3edori']) {
    const o = $(id);
    o.innerHTML = '';
    o.appendChild(marqueOrigine(L[0].o));
    if (ret) {
      const r = marqueOrigine('app');
      r.title = 'Retouché';
      r.dataset.retouche = '1';
      o.appendChild(r);
    }
  }
}
// les boutons de l'éditeur qui changent : Pause ou Lecture ; Retoucher (pas pour un modèle qui ne s'affiche pas) (appelé par majRail,
// 12-vue.js)
function majBoutons3() {
  const a = $('#vanim');
  a.replaceChildren(ico(S.anim ? 'pause' : 'lecture'));
  a.setAttribute('aria-label', S.anim ? 'Mettre l’animation en pause' : 'Lancer l’animation');
  a.title = S.anim ? 'Pause (Espace)' : 'Lecture (Espace)';
  const re = $('#v3retoucher');
  if (re) re.disabled = !renderer || !!(sceneInfo && sceneInfo.erreur);
}

// ---------------------------------------------------------------- la vitrine et l'éditeur
// ED.on : l'éditeur est ouvert (il le reste pendant Retoucher, une scène, Comparer, qui y reviennent)
const ED = { on: false };
const editeurOuvert = () => ED.on;
// la vitrine : la page 3D, sans l'éditeur ni un mode
const enVitrine3 = () => !ED.on && !R.on && !SC.on && !CP.on;
// sansScene : un mode va prendre la vue (il refait sa scène lui-même)
function ouvrirEditeur(sansScene) {
  if (ED.on) return;
  // un modèle d'une autre île (« Tout », 12-lots.js) : l'éditeur s'ouvre sur sa page, dans « Tout », avec ce modèle
  if (S.it && S.it.lot) {
    noterEcran();
    const h = (location.hash.slice(1) || '').replace(/^m=[^&]*/, 'm=' + encodeURIComponent(S.it.id));
    return allerA(S.it.page, h, 'ed');
  }
  if (accOuvert()) fermerAccueil();
  ED.on = true;
  document.body.classList.add('editeur');
  apresEditeur(sansScene);
}
function fermerEditeur() {
  if (!ED.on || R.on || SC.on || CP.on) return;
  ED.on = false;
  document.body.classList.remove('editeur');
  fermerPlus();
  if (!$('#phmenu').hidden) fermerPhoto();
  apresEditeur();
  // la vitrine reprend son tour après un instant
  VITRINE.repos = performance.now() + 1500;
  requestAnimationFrame(garderVisible3);
}
// la vue change de taille ; le repère de 1,70 m et l'emprise : seulement dans l'éditeur (05-scene.js) ; le modèle (et le repère) se
// recadrent dans la nouvelle vue, vus du même côté
function apresEditeur(sansScene) {
  fermerPop();
  const refaire = !sansScene && S.it && !R.on && !SC.on && !CP.on && sceneInfo && !sceneInfo.erreur;
  if (refaire) construireScene(false);
  taille();
  if (refaire) {
    const az = vue.az,
      el = vue.el;
    recentrerVue();
    vue.az = az;
    vue.el = el;
  }
  requestAnimationFrame(() => {
    taille();
    markDirty();
  });
  majRail();
  noterEcranBientot();
}
// le modèle de la vitrine tourne lentement (degrés par seconde), s'arrête quand on le touche et reprend VITRINE.attente ms plus tard
const VITRINE = { tourne: true, vitesse: 7, repos: 0, attente: 6000 };
try {
  VITRINE.tourne = localStorage.getItem('atelier.vitrine') !== 'fixe';
} catch (_) {}
function regler3Tourne(on) {
  VITRINE.tourne = on;
  try {
    localStorage.setItem('atelier.vitrine', on ? '' : 'fixe');
  } catch (_) {}
  markDirty();
}
const moinsAnime3 = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// appelé par animerVue (12-vue.js) à chaque image : vrai si la vitrine tourne maintenant
function vitrineTourne() {
  return (
    VITRINE.tourne &&
    P3.pret &&
    enVitrine3() &&
    !accOuvert() &&
    !CHG.it &&
    !ptrs.size &&
    !VIG.attente &&
    !creerVignettes.etat &&
    !document.hidden &&
    performance.now() > VITRINE.repos &&
    !(sceneInfo && sceneInfo.erreur) &&
    !moinsAnime3()
  );
}

// ---------------------------------------------------------------- défiler, remonter, chercher
// la bande est « collée » quand le volet est sorti par le haut
function majColle3() {
  const b = $('#p3bande'),
    colle = b.getBoundingClientRect().top - $('#p3volet').getBoundingClientRect().bottom > 16;
  b.classList.toggle('colle', colle);
  // le nom du modèle affiché, dans la bande collée, quand sa ligne n'est pas à l'écran
  const n = $('#p3bnom');
  if (!n) return;
  const l = $('#p3lignes .alig.courant'),
    d = $('#p3defile').getBoundingClientRect(),
    bb = b.getBoundingClientRect(),
    r = l && l.getBoundingClientRect();
  n.hidden = !colle || !!(r && r.bottom > bb.bottom + 8 && r.top < d.bottom - 8);
}
function remonter3() {
  const d = $('#p3defile');
  try {
    d.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (_) {
    d.scrollTop = 0;
  }
}
function ouvrirRecherche3() {
  if (accOuvert() || R.on || SC.on || CP.on) return;
  if (ED.on) fermerEditeur();
  if (VOLET.modif) sortirModif3();
  P3.cherche = true;
  remplirBande3(P3.C || categories3());
  remplirLignes3(P3.C || categories3());
  // la bande monte sous la vue, la recherche prend le clavier
  const d = $('#p3defile'),
    t = $('#p3volet');
  d.scrollTop = Math.max(d.scrollTop, t.offsetTop + t.offsetHeight + 12);
  majColle3();
  try {
    $('#p3chercher').focus();
  } catch (_) {}
}
// sans : ne pas refaire la page (l'appelant la refait)
function fermerRecherche3(sans) {
  if (!P3.cherche) return;
  P3.cherche = false;
  P3.q = '';
  const a = document.activeElement;
  if (a && a.id === 'p3chercher') a.blur();
  if (!sans) {
    remplir3();
    garderVisible3();
  }
}
// l'état gardé pour un rechargement (12-ecran.js), et relu au démarrage (13-demarrage.js) ; vo : le volet ouvert ('c' ou 'p', étape 6),
// v : sa page
const etat3 = () => ({
  ctx: P3.ctx,
  cat: P3.cat,
  cherche: P3.cherche,
  q: P3.q,
  vo: VOLET.modif ? VOLET.modifT : VOLET.vol,
  v: VOLET.modif ? 0 : VOLET.page,
  y: Math.round($('#p3defile').scrollTop)
});
// EC : l'écran d'avant un rechargement ; volet1 : arrivé d'une autre île par son volet (la page 1 du volet, en haut)
function demarrer3(EC, volet1) {
  P3.pret = true;
  P3.vu = S.it;
  let o = null;
  try {
    o = EC && !volet1 ? JSON.parse(sessionStorage.getItem('atelier.page3d.' + PAGE) || 'null') : null;
  } catch (_) {}
  if (o && typeof o === 'object') {
    if (typeof o.ctx === 'string' && ((o.ctx.startsWith('p:') && projetDe(o.ctx.slice(2))) || o.ctx === TOUT)) P3.ctx = o.ctx;
    else P3.ctx = '';
    P3.cherche = !!o.cherche;
    P3.q = String(o.q || '');
    VOLET.vol = o.vo === 'p' ? 'p' : 'c';
    VOLET.page = Math.max(0, +o.v | 0);
  } else {
    o = null;
    // étape 5 : on arrive sur « Tout » (sauf en venant d'une autre île par son volet)
    P3.ctx = volet1 ? '' : TOUT;
  }
  if (LOT.voulu) chargerLot(LOT.voulu.page).then(ok => ok && montrerVoulu());
  const C = categories3();
  P3.cat = o && C.some(k => k.g === o.cat) ? o.cat : catDuModele3(C, S.it);
  remplir3();
  $('#p3defile').scrollTop = o ? +o.y || 0 : 0;
  majColle3();
}

// ---------------------------------------------------------------- les boutons de la vue
$('#prec').appendChild(ico('gauche'));
$('#suiv').appendChild(ico('droite'));
$('#bphoto').appendChild(ico('camera'));
$('#bplus').appendChild(ico('points'));
$('#vcentre').appendChild(ico('cible'));
$('#prec').title = 'Modèle précédent (Page ↑)';
$('#suiv').title = 'Modèle suivant (Page ↓)';
$('#vcentre').title = 'Recentrer (R)';
for (const id of ['#pferme', '#mmferme', '#phferme']) $(id).replaceChildren(ico('fermer'));
$('#phdessus').prepend(ico('crayon'));
$('#vcentre').addEventListener('click', () => recentrerIci());
$('#vanim').addEventListener('click', () => basculerAnim());
// « Ouvrir » (la vitrine) et « ‹ Terminé » (l'éditeur)
$('#v3ouvrir').append(ico('crayon'), cree('span', '', 'Ouvrir'));
$('#v3ouvrir').title = 'Ouvrir dans l’éditeur (P)';
$('#v3ouvrir').addEventListener('click', () => ouvrirEditeur());
// étape 5 : « ＋ Nouveau modèle », en haut de la page (12-nouveau.js)
$('#p3nouv').append(ico('plus'), cree('span', '', 'Nouveau modèle'));
$('#p3nouv').addEventListener('click', () => feuilleNouveauModele());
$('#v3termine').append(ico('gauche'), cree('span', '', 'Terminé'));
$('#v3termine').title = 'Revenir à la page (Échap)';
$('#v3termine').addEventListener('click', () => fermerEditeur());
// les outils qui modifient le modèle, dans l'éditeur
for (const [id, ic, t, fn] of [
  ['v3retoucher', 'outil', 'Retoucher', () => entrerRetouche()],
  ['v3comparer', 'comparer', 'Comparer', () => entrerComparer()],
  ['v3scene', 'calques', 'Ajouter à une scène', () => ajouterAScene(S.it, { lvl: S.lvl, el: S.el, arme: S.arme, sel: S.sel })]
]) {
  const b = cree('button');
  b.id = id;
  b.append(ico(ic), cree('span', '', t));
  b.addEventListener('click', fn);
  $('#v3outils').appendChild(b);
}
$('#p3defile').addEventListener('scroll', majColle3, { passive: true });
// la molette sur la vitrine : elle s'arrête de tourner un moment, comme sous le doigt
cv.addEventListener('wheel', () => (VITRINE.repos = performance.now() + VITRINE.attente), { passive: true });
window.addEventListener('resize', () => {
  placer3();
  appliquerTaille3();
  if (P3.pret) majColle3();
});
