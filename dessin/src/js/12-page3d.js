// La page 3D (étape 3 de l'Atelier pro, commande de Frédéric du 03/12 à 17 h 47 ; la maquette qui fait foi : « Maquette-page-3D-v2 ») :
// la page principale quand l'accueil est fermé. De haut en bas, en portrait :
// - l'en-tête de l'accueil (#ahaut, 13-accueil.js), le même : il est déplacé ici quand l'accueil se ferme, avec « 3D » allumé (l'ancien
//   bouton maison devient le segment Accueil, l'ancien crayon le segment 2D ; l'ancien bouton de la liste n'existe plus : elle est sur la page) ;
// - la vue 3D, petite (22 % de la hauteur, au moins 190 px comme sur la maquette tant que ça ne dépasse pas 30 %) : elle ne défile jamais.
//   Par-dessus : la catégorie, la position et les triangles, puis le nom (et les icônes de son origine, 12-origine.js) ; les flèches
//   précédent et suivant au milieu des bords ; Photo et ⋯ (le panneau « Plus », 12-plus.js) en bas à gauche ; Recentrer, Pause (ou
//   Lecture), Plein écran en bas à droite ; la poignée en bas au milieu : la glisser agrandit ou réduit la vue (15 à 60 % de la hauteur),
//   gardé sur le téléphone (localStorage « atelier.vue3d » = { h, l } : des parts de la hauteur et de la largeur ; 0 : la taille de départ).
//   Une vue très petite (moins de 168 px de haut ou 300 px de large) ne garde que le nom, les flèches, ⋯ et Plein écran (le reste est dans ⋯) ;
// - la rangée des réglages du modèle (niveaux, éléments, armé…), seulement s'il en a (09-dock.js) ;
// - les catégories en tuiles (4 par rangée : icône au trait, nom court, nombre : 11-ranger.js), dans « Mon ordre » (12-organiser.js) ;
//   puis la bande de la catégorie (son nom, son nombre, la loupe, liste ou vignettes), qui reste collée sous la vue quand les tuiles sont
//   sorties par le haut (la toucher fait remonter aux tuiles) ; puis les modèles de la catégorie, en lignes comme la liste de l'étape 2
//   (13-accueil-liste.js). Tuiles, bande et liste défilent ensemble sous la vue, qui reste en place.
// En paysage : la vue à gauche (la moitié de la largeur ; la poignée, sur son bord droit, règle la largeur : 35 à 70 %), la rangée des
// réglages, les tuiles et la liste à droite.
// Toucher une ligne charge le modèle sans quitter la page ; l'appui long ou ⋯ ouvre ses options. Les flèches suivent la liste et passent à la
// catégorie voisine au bout d'une catégorie. La tuile allumée suit le modèle affiché ; toucher une autre tuile montre ses modèles sans
// changer le modèle. La loupe cherche dans toute l'île (ou tout le projet). Dans un projet (un modèle ouvert depuis la liste d'un projet,
// sur l'accueil), les catégories sont celles du projet : l'île d'un modèle venu d'ailleurs, Dessins 2D, Scènes ; « Toute l'île » en sort.
// Le plein écran (body.plein, 12-vue.js) : la vue seule ; son bouton devient « Réduire ». Retoucher, une scène, Comparer prennent l'écran
// comme avant (la page se cache) ; en sortant, on revient ici. L'état de la page (projet, catégorie, recherche, défilement) est gardé pour un
// rechargement : sessionStorage « atelier.page3d.<page> » (12-ecran.js).
// P3.ctx : '' (l'île) ou « p:<id> » (un projet) ; P3.cat : la catégorie montrée ; P3.cherche, P3.q : la recherche ; P3.C : les catégories ;
// P3.vu : le modèle dont la page suit déjà la catégorie ; P3.pret : la page est prête (après le démarrage)
const P3 = { ctx: '', cat: '', cherche: false, q: '', C: null, vu: null, pret: false };
// la taille choisie de la vue, et ses limites
const VUE3 = { h: 0, l: 0, lim: { h: [0.15, 0.6], l: [0.35, 0.7] } };
try {
  const t = JSON.parse(localStorage.getItem('atelier.vue3d') || '{}') || {};
  if (+t.h > 0) VUE3.h = +t.h;
  if (+t.l > 0) VUE3.l = +t.l;
} catch (_) {}
function sauverTaille3() {
  try {
    localStorage.setItem('atelier.vue3d', JSON.stringify({ h: VUE3.h, l: VUE3.l }));
  } catch (_) {}
}
// le même test que le style (style.css : @media (orientation: landscape))
const paysage3 = () => matchMedia('(orientation: landscape)').matches;
const borne = (x, [mn, mx]) => Math.min(mx, Math.max(mn, x));
// la hauteur (portrait) ou la largeur (paysage) de la vue, en pixels
function taille3() {
  const a = $('#app'),
    H = a.clientHeight || innerHeight,
    W = a.clientWidth || innerWidth;
  if (paysage3()) return Math.round(W * borne(VUE3.l || 0.5, VUE3.lim.l));
  const f = VUE3.h || Math.max(0.22, Math.min(190 / H, 0.3));
  return Math.round(H * borne(f, VUE3.lim.h));
}
function appliquerTaille3() {
  $('#app').style.setProperty(paysage3() ? '--w3d' : '--h3d', taille3() + 'px');
}
// appelé par taille() (06-camera.js) : une vue très petite se resserre
function majCompact3() {
  const s = $('#scene');
  if (s && cv) s.classList.toggle('v3petit', cv.clientHeight < 168 || cv.clientWidth < 300);
}
// la poignée : glisser (au doigt ou à la souris), toucher deux fois pour revenir à la taille de départ, flèches du clavier
(() => {
  const p = $('#v3poignee');
  let g = null,
    raf = 0;
  const poser = () => {
    raf = 0;
    appliquerTaille3();
    taille();
  };
  p.addEventListener('pointerdown', e => {
    e.preventDefault();
    try {
      p.setPointerCapture(e.pointerId);
    } catch (_) {}
    const a = $('#app').getBoundingClientRect(),
      s = $('#scene').getBoundingClientRect();
    g = { id: e.pointerId, pays: paysage3(), a, x: e.clientX, y: e.clientY, h0: s.height, w0: s.width };
    p.classList.add('tire');
    VUE.toucher();
  });
  p.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    e.preventDefault();
    if (g.pays) VUE3.l = borne((g.w0 + e.clientX - g.x) / g.a.width, VUE3.lim.l);
    else VUE3.h = borne((g.h0 + e.clientY - g.y) / g.a.height, VUE3.lim.h);
    if (!raf) raf = requestAnimationFrame(poser);
  });
  const fin = e => {
    if (!g || e.pointerId !== g.id) return;
    g = null;
    p.classList.remove('tire');
    sauverTaille3();
    poser();
    noterEcranBientot();
  };
  p.addEventListener('pointerup', fin);
  p.addEventListener('pointercancel', fin);
  p.addEventListener('dblclick', () => {
    if (paysage3()) VUE3.l = 0;
    else VUE3.h = 0;
    sauverTaille3();
    poser();
  });
  p.addEventListener('keydown', e => {
    const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!k) return;
    e.preventDefault();
    e.stopPropagation();
    const a = $('#app');
    if (paysage3()) VUE3.l = borne(taille3() / a.clientWidth + k * 0.05, VUE3.lim.l);
    else VUE3.h = borne(taille3() / a.clientHeight + k * 0.05, VUE3.lim.h);
    sauverTaille3();
    poser();
  });
})();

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
// les choses de la page : les modèles de l'île, ou ce qui est dans le projet (sans ce qui a été supprimé ou a disparu)
function entrees3() {
  if (P3.ctx) {
    const p = projetDe(P3.ctx.slice(2));
    if (p)
      return p.m
        .map(entreeProjet)
        .filter(e => e && !(e.ici && e.it !== undefined && (!e.it || estSupprime(e.it))));
    P3.ctx = '';
  }
  return TOUS.filter(i => !estSupprime(i)).map(entreeDe);
}
// les catégories dans « Mon ordre » : [{ g (le groupe du catalogue, ou l'île, Dessins 2D, Scènes), nom, ic, L (ses choses, par nom) }]
function categories3() {
  const groupes = new Map();
  for (const e of entrees3()) {
    const g = categorieDe(e);
    if (!groupes.has(g)) groupes.set(g, []);
    groupes.get(g).push(e);
  }
  const depart = [...new Set(TOUS.map(i => i.groupe))],
    rang = g => (depart.includes(g) ? depart.indexOf(g) : 1e6);
  const noms = [...groupes.keys()].sort((a, b) => rang(a) - rang(b));
  return selonOrdre(noms, ORDRE.g[P3.ctx || PAGE], g => g).map(g =>
    Object.assign({ g, L: groupes.get(g).sort(triNom3) }, categorieCourte(g))
  );
}
const catDuModele3 = (C, it) => (C.find(k => k.L.some(e => e.it === it)) || { g: '' }).g;
// les modèles de cette île, dans l'ordre de la page (les flèches précédent et suivant) ; un projet sans modèle d'ici : toute l'île
function suite3() {
  const plat = C => C.flatMap(k => k.L.filter(e => e.ici && e.it));
  let L = plat(P3.C || categories3());
  if (!L.length && P3.ctx) {
    P3.ctx = '';
    P3.C = null;
    L = plat(categories3());
  }
  return L;
}

// ---------------------------------------------------------------- remplir la page
function remplir3() {
  const C = (P3.C = categories3());
  if (!C.some(k => k.g === P3.cat)) P3.cat = catDuModele3(C, courant3()) || (C[0] ? C[0].g : '');
  remplirCtx3();
  remplirTuiles3(C);
  remplirBande3(C);
  remplirLignes3(C);
  majTitre3();
  majColle3();
}
// après un changement (statut, favori, nom, suppression, projet, retour d'un mode) : la page se refait, au même endroit
function rafraichir3() {
  if (!P3.pret) return;
  const d = $('#p3defile'),
    y = d.scrollTop;
  remplir3();
  d.scrollTop = y;
}
// la page s'ouvre (l'accueil se ferme) : la catégorie du modèle en cours, les tuiles en haut
function ouvrir3() {
  if (!P3.pret) return;
  P3.C = null;
  P3.cat = catDuModele3(categories3(), courant3()) || P3.cat;
  remplir3();
  $('#p3defile').scrollTop = 0;
  majColle3();
}
// dans un projet : son nom, et « Toute l'île » pour en sortir
function remplirCtx3() {
  const d = $('#p3ctx'),
    p = P3.ctx ? projetDe(P3.ctx.slice(2)) : null;
  d.innerHTML = '';
  d.hidden = !p;
  if (!p) return;
  const t = cree('span', 'atuile aprj');
  t.style.setProperty('--pc', couleurProjet(p));
  t.appendChild(ico('dossier'));
  const tx = cree('span', 'atx');
  tx.append(cree('span', '', 'Projet'), cree('b', '', p.nom));
  const b = btnAcc(
    'p3ile',
    () => {
      P3.ctx = '';
      fermerRecherche3(true);
      ouvrir3();
    },
    cree('span', '', 'Toute l’île')
  );
  b.id = 'p3ile';
  d.append(t, tx, b);
}
function remplirTuiles3(C) {
  const t = $('#p3tuiles');
  t.innerHTML = '';
  for (const k of C) {
    const on = k.g === P3.cat;
    const b = btnAcc(
      'p3tuile' + (on ? ' actif' : ''),
      () => choisirCat3(k.g),
      ico(k.ic),
      cree('b', '', k.nom),
      cree('span', 'p3n', String(k.L.length))
    );
    b.dataset.g = k.g;
    b.title = k.g;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.setAttribute('aria-label', k.nom + ', ' + k.L.length + ' élément' + (k.L.length > 1 ? 's' : ''));
    t.appendChild(b);
  }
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
    ch.placeholder = P3.ctx ? 'Chercher dans le projet' : 'Chercher dans ' + PAGES_NOM[PAGE];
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
  const t = btnAcc(
    'p3titre',
    remonter3,
    k ? ico(k.ic) : null,
    cree('b', '', k ? k.nom : 'Rien ici'),
    k ? cree('span', 'p3n', String(k.L.length)) : null
  );
  t.id = 'p3remonter';
  t.setAttribute('aria-label', (k ? k.nom + ', ' + k.L.length : 'Rien ici') + ' : remonter aux catégories');
  const l = btnAcc('p3btn', ouvrirRecherche3, ico('loupe'));
  l.id = 'p3loupe';
  l.setAttribute('aria-label', 'Chercher un modèle');
  const grille = LST.vueA === 'grille';
  const v = btnAcc('p3btn', basculerVue3, ico(grille ? 'liste' : 'grille'));
  v.id = 'p3vue';
  v.setAttribute('aria-label', grille ? 'Voir en liste' : 'Voir en vignettes');
  b.append(t, l, v);
}
// une ligne : un modèle d'ici se charge dans la vue ; le reste s'ouvre comme dans la liste de l'accueil
function ligne3(e) {
  if (!(e.ici && e.it)) return ligneListe(e);
  const l = ligneModeleAcc(e, () => charger3(e.it));
  l.classList.toggle('courant', e.it === courant3());
  return l;
}
function remplirLignes3(C) {
  const c = $('#p3lignes'),
    grille = LST.vueA === 'grille';
  c.innerHTML = '';
  c.classList.toggle('grille', grille);
  const q = sansAccent(P3.q).trim();
  if (P3.cherche && q) {
    let n = 0;
    for (const k of C) {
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
  if (!k) {
    c.appendChild(
      cree(
        'p',
        'avide',
        P3.ctx
          ? 'Ce projet est vide. Touche ⋯ à côté d’un modèle, puis « Ajouter au projet… ».'
          : 'Aucun modèle ici.'
      )
    );
    return;
  }
  for (const e of k.L) c.appendChild(ligne3(e));
  // les vignettes qui manquent sur l'île (comme dans l'ancienne liste)
  if (!P3.ctx) {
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
  let g = catDuModele3(C, it);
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
  const bande = $('#p3bande').offsetHeight,
    haut = l.offsetTop,
    bas = haut + l.offsetHeight;
  if (haut < d.scrollTop + bande) d.scrollTop = Math.max(0, haut - bande - 4);
  else if (bas > d.scrollTop + d.clientHeight) d.scrollTop = bas - d.clientHeight + 4;
}
// en haut à gauche de la vue : CATÉGORIE · position / nombre · triangles, puis les icônes de l'origine et le nom (le nom : 05-scene.js)
function majTitre3() {
  const it = courant3();
  if (!it) return;
  const k = (P3.C || []).find(x => x.L.some(e => e.it === it)),
    parts = [];
  if (k) parts.push(k.nom, k.L.findIndex(e => e.it === it) + 1 + ' / ' + k.L.length);
  if (it === S.it && sceneInfo && sceneInfo.tris) parts.push(nb(sceneInfo.tris) + ' triangles');
  $('#v3sur').textContent = parts.join(' · ');
  // l'icône de son origine (À la main, Dans l'appli, Claude), et celle de « Retouché » quand il est montré avec ses retouches (à la place
  // de ✏️ et 🛠) : pas celles d'avant un changement du modèle, qui ne s'appliquent plus
  const o = $('#v3ori'),
    L = parcoursModele(it),
    ret = it === S.it && sceneInfo ? sceneInfo.retouche === 'local' || sceneInfo.retouche === 'depot' : L.some(x => x.t === 'Retouché');
  o.innerHTML = '';
  o.appendChild(marqueOrigine(L[0].o));
  if (ret) {
    const r = marqueOrigine('app');
    r.title = 'Retouché';
    r.dataset.retouche = '1';
    o.appendChild(r);
  }
}
// les boutons de la vue qui changent : Pause ou Lecture, Plein écran ou Réduire (appelé par majRail, 12-vue.js)
function majBoutons3() {
  const a = $('#vanim'),
    p = $('#vplein'),
    plein = document.body.classList.contains('plein');
  a.replaceChildren(ico(S.anim ? 'pause' : 'lecture'));
  a.setAttribute('aria-label', S.anim ? 'Mettre l’animation en pause' : 'Lancer l’animation');
  a.title = S.anim ? 'Pause (Espace)' : 'Lecture (Espace)';
  p.replaceChildren(ico(plein ? 'reduire' : 'plein'));
  p.setAttribute('aria-label', plein ? 'Réduire (quitter le plein écran)' : 'Plein écran');
  p.title = plein ? 'Réduire (P)' : 'Plein écran (P)';
}

// ---------------------------------------------------------------- défiler, remonter, chercher
// la bande est « collée » quand les tuiles sont sorties par le haut
function majColle3() {
  const t = $('#p3tuiles');
  $('#p3bande').classList.toggle('colle', $('#p3defile').scrollTop > t.offsetTop + t.offsetHeight + 4);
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
  P3.cherche = true;
  remplirBande3(P3.C || categories3());
  remplirLignes3(P3.C || categories3());
  // la bande monte sous la vue, la recherche prend le clavier
  const d = $('#p3defile'),
    t = $('#p3tuiles');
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
// l'état gardé pour un rechargement (12-ecran.js), et relu au démarrage (13-demarrage.js)
const etat3 = () => ({
  ctx: P3.ctx,
  cat: P3.cat,
  cherche: P3.cherche,
  q: P3.q,
  y: Math.round($('#p3defile').scrollTop)
});
function demarrer3(EC) {
  P3.pret = true;
  P3.vu = S.it;
  let o = null;
  try {
    o = EC ? JSON.parse(sessionStorage.getItem('atelier.page3d.' + PAGE) || 'null') : null;
  } catch (_) {}
  if (o && typeof o === 'object') {
    if (typeof o.ctx === 'string' && o.ctx.startsWith('p:') && projetDe(o.ctx.slice(2))) P3.ctx = o.ctx;
    P3.cherche = !!o.cherche;
    P3.q = String(o.q || '');
  } else o = null;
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
$('#vplein').addEventListener('click', () => pleinEcran());
$('#p3defile').addEventListener('scroll', majColle3, { passive: true });
window.addEventListener('resize', () => {
  appliquerTaille3();
  if (P3.pret) majColle3();
});
