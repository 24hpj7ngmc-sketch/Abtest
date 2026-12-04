// Le volet de la page 3D (étape 4 de l'Atelier pro, commande de Frédéric du 03/12, 19 h 33 à 19 h 41 ; croquis « Croquis-volet-1-categories »
// et « Croquis-volet-2-projets ») : les tuiles de l'étape 3 deviennent un volet à deux pages qu'on fait glisser de côté au doigt (le
// défilement natif du navigateur, aimanté : scroll-snap ; le doigt qui glisse en hauteur fait défiler la liste, jamais le volet).
// - Page 1, « CATÉGORIES · <île ou projet> » : « Récemment » d'abord (les 12 derniers modèles créés ou modifiés, du plus récent au plus
//   ancien), puis les catégories, puis « ＋ Catégorie » (au bord pointillé) qui en crée une sur ce téléphone.
// - Page 2, « PROJETS » : « ＋ Nouvelle création » (au bord pointillé : un nouveau projet, feuille plus bas), les trois îles avec leur
//   nombre de modèles, puis ses projets (étape 2) avec leur couleur. Le projet en cours est allumé. Toucher un projet (ou cette île)
//   ramène le volet à la page 1, sur ses catégories ; une autre île s'ouvre sur sa page, directement sur la page 3D, volet en page 1.
// Au-dessus du volet : son titre, « Modifier », deux points (le point allumé est un trait bleu ; toucher un point mène à sa page).
// « Modifier » (ou l'appui long sur une tuile) passe la page en mode rangement, comme « Organiser » à l'étape 2 : la poignée pour l'ordre,
// renommer et changer l'icône, l'œil pour cacher ou montrer, supprimer une catégorie créée sur ce téléphone (ses modèles reviennent à leur
// catégorie d'origine) ; « Récemment » reste en tête, les catégories du catalogue ne se suppriment pas. Sur la page 2 : l'ordre et l'œil.
// Où c'est gardé, sur ce téléphone : l'ordre des catégories et des projets, comme à l'étape 2 (localStorage « atelier.ordre » : g, p) ;
// le reste dans une clé nouvelle, « atelier.tuiles » = { n: compteur, c: { <île ou p:projet>: [{ g: 'c:3', nom, ic }] } (créées),
// noms: { <ctx>: { <catégorie>: nom } }, ics: { <ctx>: { <catégorie>: icône } }, cache: { <ctx>: [catégories cachées] },
// m: { <ctx>: { <référence>: catégorie } } (« Changer de catégorie… »), cacheP: [projets cachés du volet] }. Rien ne change dans les
// clés d'avant. Pour qu'une catégorie soit la même sur tous les téléphones, le Claude du dessinateur l'écrit dans le modèle :
// MODELS['clé'].categorie (et .categorieIcone), voir categorieBase (11-ranger.js) et LISEZMOI § 2.
// Étape 5 (commande du 03/12, 21 h 14) : toutes les pages du volet ont la même hauteur, 2 rangées de 4 tuiles, jamais plus (une page à
// moitié vide garde sa hauteur : des cases invisibles la remplissent) ; au-delà de 8, les tuiles passent sur une page suivante. Les pages :
// les catégories (une ou plusieurs ; « ＋ Catégorie » en dernier), puis les projets (« ＋ Nouvelle création », « Tout », les îles, les
// projets) ; un point par page. Rien sous le volet ne bouge pendant le glissé (plus de hauteur qui change).
// Étape 6 (commande du 03/12, 23 h 05 ; croquis « Croquis-3D-reduite », « Croquis-volet-projets ») : deux volets séparés, Catégories et
// Projets ; on passe de l'un à l'autre par l'interrupteur [ Catégories | Projets ], au milieu de la ligne du volet (à la place du titre),
// les points des pages à gauche (seulement celles du volet ouvert, aucun s'il n'en a qu'une), « Modifier » à droite (sur le volet ouvert).
// Le glissé de côté ne change que la page du volet ouvert. Toucher un projet repasse sur Catégories. Les deux volets ont la même hauteur
// (2 rangées) : rien ne bouge dessous quand on bascule. Le volet ouvert et sa page reviennent au rechargement (etat3 : vo, v).
const RECENT = '@recent';
// VOLET.vol : le volet ouvert, 'c' (catégories) ou 'p' (projets) ; VOLET.page : sa page montrée (dans VOLET.pages : { t: 'c' ou 'p', i : son
// rang }) ; VOLET.modif : le mode « Modifier » (sur les catégories, modifT 'c', ou les projets, 'p' : une seule page, la liste de
// rangement) ; VOLET.cible : la page vers laquelle il glisse tout seul
const VOLET = { vol: 'c', page: 0, modif: false, modifT: 'c', retour: '', cible: null, pages: [{ t: 'c', i: 0 }] };
const PAR_PAGE = 8;
// le volet montré est celui des projets (ou sa liste de rangement)
const voletPrj3 = () => (VOLET.modif ? VOLET.modifT : VOLET.vol) === 'p';
// une page du volet : une grille de 4 colonnes, remplie jusqu'à 8 cases (des cases invisibles, pour garder 2 rangées)
function pageVolet3(t, i, tuiles) {
  const pg = cree('div', 'p3page p3grille');
  pg.dataset.t = t;
  pg.dataset.i = i;
  for (const x of tuiles) pg.appendChild(x);
  for (let n = tuiles.length; n < PAR_PAGE; n++) {
    const v = cree('span', 'p3case');
    v.setAttribute('aria-hidden', 'true');
    v.append(ico('cube'), cree('b', '', '·'), cree('span', 'p3n', '0'));
    pg.appendChild(v);
  }
  return pg;
}
const TU = (() => {
  let d = {};
  try {
    d = JSON.parse(localStorage.getItem('atelier.tuiles') || '{}') || {};
  } catch (_) {}
  return Object.assign({ n: 0, c: {}, noms: {}, ics: {}, cache: {}, m: {}, cacheP: [] }, d);
})();
function sauverTU() {
  try {
    localStorage.setItem('atelier.tuiles', JSON.stringify(TU));
  } catch (_) {}
}
// les icônes qu'on peut donner à une catégorie (12-icones.js)
const ICONES_CAT = [
  ['creature', 'Créature'],
  ['personne', 'Personnage'],
  ['maison', 'Maison'],
  ['immeuble', 'Immeuble'],
  ['epee', 'Épée'],
  ['bouclier', 'Bouclier'],
  ['arbre', 'Arbre'],
  ['bateau', 'Bateau'],
  ['boite', 'Boîte'],
  ['etincelle', 'Étincelle'],
  ['horloge', 'Horloge'],
  ['globe', 'Globe'],
  ['cube', 'Cube'],
  ['calques', 'Calques'],
  ['image', 'Image'],
  ['crayon', 'Crayon']
];
// les catégories créées sur ce téléphone dans une île ou un projet
const creees = ctx => TU.c[ctx] || [];
// la catégorie choisie pour une chose (« Changer de catégorie… ») ; une catégorie créée qui n'existe plus ne compte pas
function categorieChoisie(r, ctx) {
  const g = (TU.m[ctx] || {})[r];
  if (!g) return '';
  if (g.startsWith('c:') && !creees(ctx).some(c => c.g === g)) return '';
  return g;
}
// le nom et l'icône d'une catégorie dans une île ou un projet : { nom, ic, cree (créée ici), renomme, nom0 (le nom de départ) }
function infoCat(g, ctx) {
  if (g === RECENT) return { nom: 'Récemment', ic: 'horloge', nom0: 'Récemment' };
  const c = creees(ctx).find(x => x.g === g);
  const base = c ? { nom: c.nom, ic: c.ic || 'cube' } : categorieCourte(g);
  const n = (TU.noms[ctx] || {})[g],
    i = (TU.ics[ctx] || {})[g];
  return { nom: n || base.nom, ic: ICO[i] ? i : base.ic, cree: !!c, renomme: !!n, nom0: base.nom };
}
const estCachee = (ctx, g) => (TU.cache[ctx] || []).includes(g);
// l'ordre de départ des catégories : celui des modèles dans le catalogue (ses créations d'abord, donc « Créatures »), puis le reste
const ordreDepartCat = () => [...new Set(TOUS.map(categorieBase))];

// ---------------------------------------------------------------- « Récemment »
// la date de la dernière modification d'un modèle (« page|clé ») : sa proposition changée par son Claude (git, DATES_DEPOT.m), son
// fichier du jeu changé (git, DATES_DEPOT.j : la date du dernier changement du fichier où le jeu le fabrique), une retouche enregistrée
// sur ce téléphone ; 0 si l'on ne sait pas
function retouchesParRef() {
  const out = {};
  for (const k in RET.local) {
    const t = RET.local[k],
      qs = Object.values(t.variantes || {}).map(v => enMs(v.quand));
    if (!qs.length) continue;
    const r = refDeCle(t.cle || k, t.page);
    out[r] = Math.max(out[r] || 0, ...qs);
  }
  return out;
}
const dateModele = (r, ret) =>
  Math.max(enMs((DATES_DEPOT.m || {})[r]), enMs((DATES_DEPOT.j || {})[r]), (ret || retouchesParRef())[r] || 0);
// la date d'une chose d'un projet : un modèle, un dessin de Planche, une scène
function dateChose(e, ret) {
  // étape 5 : une fiche en attente, un monde vierge (12-nouveau.js) : leur date de création
  if (e.f) return e.f.q || 0;
  if (e.it && e.it.q0) return Math.max(e.it.q0, dateModele(e.r, ret));
  if (e.d !== undefined) return e.d ? e.d.q || 0 : 0;
  if (e.s) return e.s.mq || e.s.q || 0;
  return dateModele(e.r, ret);
}
// les 12 derniers modèles créés ou modifiés de l'île (sans date, un modèle n'y est pas) ; dans un projet, ses 12 dernières choses ajoutées
// au projet ou modifiées ; chacune avec sa date (q), la plus récente d'abord
function recentes3(E) {
  const ret = retouchesParRef(),
    L = [];
  const p = P3.ctx ? projetDe(P3.ctx.slice(2)) : null,
    aj = p ? AJOUTS[p.id] || {} : {};
  for (const e of E) {
    const q = Math.max(aj[e.r] || 0, dateChose(e, ret));
    if (q) L.push(Object.assign({}, e, { q }));
  }
  return L.sort((a, b) => b.q - a.q || triNom3(a, b)).slice(0, 12);
}

// ---------------------------------------------------------------- le volet
// le nom de l'île ou du projet en cours
const nomCtx3 = () => (enTout() ? 'Tout' : P3.ctx ? (projetDe(P3.ctx.slice(2)) || { nom: 'Projet' }).nom : PAGES_NOM[PAGE]);
// les trois îles dans le volet : leur nom court (comme sur le croquis), leur icône et sa couleur
const ILES_VOLET = {
  'index.html': ['Île céleste', 'globe', '#8ea4ff'],
  'ile.html': ['Île des Cinq', 'globe', '#5fc49a'],
  'toit.html': ['Dernier Toit', 'immeuble', '#e0a24f']
};
function remplirVolet3(C, Ct) {
  $('#p3volet').classList.toggle('modif', VOLET.modif);
  // en sortant de « Modifier » : la première page du volet qu'on rangeait
  if (VOLET.retour) {
    VOLET.vol = VOLET.retour;
    VOLET.page = 0;
    VOLET.retour = '';
  }
  const prj = VOLET.vol === 'p',
    T = prj && !VOLET.modif ? tuilesProjets3() : [],
    nb = n => Math.max(1, Math.ceil(n / PAR_PAGE)),
    suite = (t, n) => Array.from({ length: n }, (_, i) => ({ t, i }));
  if (VOLET.modif) VOLET.pages = [{ t: VOLET.modifT, i: 0 }];
  else VOLET.pages = prj ? suite('p', nb(T.length)) : suite('c', nb(C.length + 1));
  VOLET.page = Math.max(0, Math.min(VOLET.pages.length - 1, VOLET.page | 0));
  $('#p3tuiles').innerHTML = '';
  $('#p3projets').innerHTML = '';
  if (VOLET.modif && VOLET.modifT === 'c') remplirModifCat3(Ct);
  else if (VOLET.modif) remplirModifPrj3();
  else if (prj) remplirProjets3(T);
  else remplirTuiles3(C);
  remplirTeteVolet3();
  placerVolet3();
}
// la ligne du volet (étape 6) : les points des pages à gauche, l'interrupteur [ Catégories | Projets ] au milieu, « Modifier » (ou
// « Terminé ») à droite
function remplirTeteVolet3() {
  const h = $('#p3vtete');
  h.innerHTML = '';
  const prj = voletPrj3();
  // l'interrupteur : deux segments de 32 px visibles (44 touchables), le choix allumé au fond clair
  const bs = cree('div', 'p3bascule');
  bs.id = 'p3bascule';
  bs.setAttribute('role', 'group');
  bs.setAttribute('aria-label', 'Volet');
  for (const [t, nom] of [
    ['c', 'Catégories'],
    ['p', 'Projets']
  ]) {
    const on = (prj ? 'p' : 'c') === t,
      b = btnAcc('p3seg' + (on ? ' actif' : ''), () => basculerVolet3(t));
    b.textContent = nom;
    b.id = t === 'p' ? 'p3vprojets' : 'p3vcats';
    b.dataset.v = t;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    // le nom du projet en cours (le titre d'avant), pour la lecture à voix haute
    b.setAttribute('aria-label', t === 'c' ? 'Catégories · ' + nomCtx3() : 'Projets');
    bs.appendChild(b);
  }
  const m = btnAcc('p3modif' + (VOLET.modif ? ' actif' : ''), () => (VOLET.modif ? sortirModif3() : entrerModif3(prj ? 1 : 0)));
  m.textContent = VOLET.modif ? 'Terminé' : 'Modifier';
  m.id = 'p3modifier';
  m.setAttribute('aria-pressed', VOLET.modif ? 'true' : 'false');
  m.setAttribute('aria-label', VOLET.modif ? 'Terminé' : prj ? 'Modifier les tuiles des projets' : 'Modifier les tuiles des catégories');
  h.append(bs, m);
  // les points (étape 5 : un par page, serrés ; étape 6 : seulement ceux du volet ouvert, aucun s'il n'a qu'une page) : un seul bouton de
  // 44 px de haut ; toucher un point mène à sa page (ailleurs : la suivante)
  if (VOLET.pages.length < 2) return;
  const pts = btnAcc('p3points', e => {
    const x = e.target.closest && e.target.closest('.p3point');
    let i = x ? +x.dataset.p : -1;
    if (i < 0) {
      const L = [...pts.children],
        d = L.map(y => Math.abs(y.getBoundingClientRect().left + y.offsetWidth / 2 - e.clientX));
      i = e.clientX ? d.indexOf(Math.min(...d)) : (VOLET.page + 1) % VOLET.pages.length;
    }
    allerPageVolet3(i);
  });
  const nom = q => (q.t === 'p' ? 'Projets' : 'Catégories') + ' ' + (q.i + 1);
  pts.setAttribute('aria-label', 'Pages du volet : ' + nom(VOLET.pages[VOLET.page]) + ', ' + (VOLET.page + 1) + ' sur ' + VOLET.pages.length);
  VOLET.pages.forEach((q, i) => {
    const b = cree('span', 'p3point' + (VOLET.page === i ? ' actif' : ''), '');
    b.appendChild(cree('i'));
    b.dataset.p = i;
    b.dataset.t = q.t;
    b.title = nom(q);
    if (VOLET.page === i) b.setAttribute('aria-current', 'true');
    pts.appendChild(b);
  });
  h.prepend(pts);
}
// l'interrupteur : l'autre volet, sur sa première page (en mode « Modifier » : il se termine d'abord) ; rien ne bouge dessous
function basculerVolet3(t) {
  if (!VOLET.modif && VOLET.vol === t) return;
  VOLET.modif = false;
  VOLET.retour = '';
  VOLET.vol = t;
  VOLET.page = 0;
  VOLET.cible = null;
  rafraichir3();
  allerPageVolet3(0, true);
}
// la page 1 : une tuile par catégorie, puis « ＋ Catégorie »
function remplirTuiles3(C) {
  const t = $('#p3tuiles'),
    L = [];
  for (const k of C) {
    const on = k.g === P3.cat;
    const b = btnAcc(
      'p3tuile' + (on ? ' actif' : '') + (k.g === RECENT ? ' p3recent' : ''),
      () => choisirCat3(k.g),
      ico(k.ic),
      cree('b', '', k.nom),
      cree('span', 'p3n', String(k.L.length))
    );
    b.dataset.g = k.g;
    b.title = k.g === RECENT || k.cree ? k.nom : nomCategorie(k.g, ctx3());
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.setAttribute('aria-label', k.nom + ', ' + k.L.length + ' élément' + (k.L.length > 1 ? 's' : ''));
    appuiLong(b, () => entrerModif3(0));
    L.push(b);
  }
  const a = btnAcc('p3tuile p3ajout', () => feuilleCategorie(), ico('plus'), cree('b', '', 'Catégorie'));
  a.id = 'p3ajoutcat';
  a.setAttribute('aria-label', 'Ajouter une catégorie');
  L.push(a);
  // 8 par page ; « ＋ Catégorie » en dernier, sur la dernière
  for (let i = 0; i * PAR_PAGE < L.length; i++) t.appendChild(pageVolet3('c', i, L.slice(i * PAR_PAGE, (i + 1) * PAR_PAGE)));
}
// les tuiles de la page 2 (sans « Nouvelle création ») : [{ id (« index.html »… ou « p:<id> »), nom, ic, coul, n, actif, fn }], dans
// l'ordre rangé (le même que la section Projets de l'accueil, « Organiser » de l'étape 2)
function projets3() {
  const L = [];
  for (const p of Object.keys(ILES_VOLET)) {
    const [nom, ic, coul] = ILES_VOLET[p],
      n = nbModeles(p);
    L.push({ id: p, nom, ic, coul, n: n === null ? '' : String(n), actif: !P3.ctx && p === PAGE, fn: () => choisirIle3(p) });
  }
  for (const p of RG.projets)
    L.push({
      id: 'p:' + p.id,
      nom: p.nom,
      ic: 'dossier',
      coul: couleurProjet(p),
      n: String(p.m.length),
      actif: P3.ctx === 'p:' + p.id,
      fn: () => choisirProjet3(p)
    });
  return selonOrdre(L, ORDRE.p, o => o.id);
}
// les tuiles des pages des projets : « ＋ Nouvelle création », « Tout » (étape 5 : les trois îles, 12-lots.js), puis les îles et les projets
// montrés, dans l'ordre rangé
function tuilesProjets3() {
  const nv = btnAcc('p3tuile p3ajout p3nouv', () => feuilleCreation(), ico('plus'), cree('b', '', 'Nouvelle'), cree('span', 'p3n', 'création'));
  nv.id = 'p3nouvelle';
  nv.setAttribute('aria-label', 'Nouvelle création : un nouveau projet');
  const L = [nv];
  const tuile = o => {
    const b = btnAcc('p3tuile p3prj' + (o.actif ? ' actif' : ''), o.fn, ico(o.ic), cree('b', '', o.nom), cree('span', 'p3n', o.n));
    b.style.setProperty('--pc', o.coul);
    b.dataset.p = o.id;
    b.title = o.titre || (o.id.startsWith('p:') ? 'Projet ' + o.nom : PAGES_NOM[o.id]);
    b.setAttribute('aria-label', b.title + (o.n ? ', ' + o.n : ''));
    if (o.actif) b.setAttribute('aria-current', 'true');
    appuiLong(b, () => entrerModif3(1));
    return b;
  };
  const tout = tuile({ id: TOUT, nom: 'Tout', ic: 'calques', coul: '#c9cfd9', n: String(nbTout()), actif: enTout(), fn: choisirTout3, titre: 'Tout : les modèles des trois îles' });
  tout.id = 'p3tout';
  L.push(tout);
  for (const o of projets3()) if (!TU.cacheP.includes(o.id)) L.push(tuile(o));
  return L;
}
function remplirProjets3(T) {
  const t = $('#p3projets');
  for (let i = 0; i * PAR_PAGE < T.length; i++) t.appendChild(pageVolet3('p', i, T.slice(i * PAR_PAGE, (i + 1) * PAR_PAGE)));
}
// la page du volet : sa place (sans animation) ; toutes les pages ont la même hauteur (étape 5), rien ne bouge dessous
function placerVolet3() {
  const d = $('#p3pages');
  if (!d.clientWidth) return;
  if (VOLET.cible === null) d.scrollLeft = VOLET.page * d.clientWidth;
}
function allerPageVolet3(i, instant) {
  if (VOLET.modif && i !== VOLET.page) return;
  const d = $('#p3pages'),
    x = i * d.clientWidth;
  const changer = VOLET.page !== i;
  VOLET.page = i;
  if (instant || !changer) {
    VOLET.cible = null;
    d.scrollLeft = x;
  } else {
    VOLET.cible = i;
    try {
      d.scrollTo({ left: x, behavior: 'smooth' });
    } catch (_) {
      d.scrollLeft = x;
    }
    clearTimeout(allerPageVolet3.t);
    allerPageVolet3.t = setTimeout(() => (VOLET.cible = null), 700);
  }
  remplirTeteVolet3();
  noterEcranBientot();
}
// le doigt fait glisser le volet : la page suit, les points et le titre aussi
$('#p3pages').addEventListener(
  'scroll',
  () => {
    const d = $('#p3pages'),
      u = d.scrollLeft / Math.max(1, d.clientWidth);
    if (VOLET.cible !== null) {
      if (Math.abs(u - VOLET.cible) < 0.02) VOLET.cible = null;
      return;
    }
    const p = Math.round(u);
    if (p !== VOLET.page && !VOLET.modif) {
      VOLET.page = p;
      remplirTeteVolet3();
      noterEcranBientot();
    }
  },
  { passive: true }
);
window.addEventListener('resize', () => {
  if (P3.pret) requestAnimationFrame(placerVolet3);
});

// ---------------------------------------------------------------- toucher une île, un projet
function choisirIle3(p) {
  if (p !== PAGE) return allerA(p, '', 'p3');
  P3.ctx = '';
  P3.C = null;
  fermerRecherche3(true);
  P3.cat = catDuModele3(categories3(), courant3()) || '';
  VOLET.vol = 'c';
  VOLET.page = 0;
  remplir3();
  allerPageVolet3(0, true);
  $('#p3defile').scrollTop = 0;
  majColle3();
}
// « Tout » (étape 5) : les catégories des trois îles réunies ; le modèle de la vitrine ne change pas
function choisirTout3() {
  P3.ctx = TOUT;
  P3.C = null;
  fermerRecherche3(true);
  P3.cat = catDuModele3(categories3(), courant3()) || '';
  VOLET.vol = 'c';
  VOLET.page = 0;
  remplir3();
  allerPageVolet3(0, true);
  $('#p3defile').scrollTop = 0;
  majColle3();
}
// un projet : ses catégories ; si le modèle de la vitrine n'y est pas, son premier modèle de cette île (s'il en a un)
function choisirProjet3(p) {
  P3.ctx = 'p:' + p.id;
  P3.C = null;
  fermerRecherche3(true);
  const C = categories3(),
    L = C.filter(k => k.g !== RECENT).flatMap(k => k.L.filter(e => e.ici && e.it));
  let it = courant3();
  if (L.length && !L.some(e => e.it === it)) {
    it = L[0].it;
    P3.cat = catDuModele3(C, it);
    ouvrirModele(it, { recentrer: true });
  }
  P3.cat = catDuModele3(C, it) || (C.find(k => k.g !== RECENT && k.L.length) || C[0] || { g: '' }).g;
  VOLET.vol = 'c';
  VOLET.page = 0;
  remplir3();
  allerPageVolet3(0, true);
  $('#p3defile').scrollTop = 0;
  majColle3();
}

// ---------------------------------------------------------------- « Modifier » : ranger, renommer, cacher, supprimer
// kind : 0 (les catégories) ou 1 (les projets) ; une seule page, la liste de rangement de toutes ses tuiles
function entrerModif3(kind) {
  VOLET.modifT = kind ? 'p' : 'c';
  VOLET.modif = true;
  fermerRecherche3(true);
  remplir3();
  // le volet en haut (sous la vue)
  const d = $('#p3defile');
  d.scrollTop = Math.min(d.scrollTop, $('#p3volet').offsetTop);
}
function sortirModif3() {
  VOLET.modif = false;
  VOLET.retour = VOLET.modifT;
  rafraichir3();
}
function remplirModifCat3(Ct) {
  const t = cree('div', 'p3page p3mod'),
    ctx = ctx3();
  $('#p3tuiles').appendChild(t);
  const box = cree('div', 'agroupe aorganise p3org');
  for (const k of Ct) {
    const tu = cree('span', 'atuile');
    tu.appendChild(ico(k.ic));
    const extra = [];
    if (k.g !== RECENT) {
      const r = btnAcc('aoeil', () => feuilleCategorie(k), ico('crayon'));
      r.dataset.act = 'nom';
      r.setAttribute('aria-label', 'Renommer ' + k.nom + ' ou changer son icône');
      extra.push(r);
    }
    if (k.cree) {
      const s = btnAcc('aoeil', () => confirmerSupprCat(k), ico('corbeille'));
      s.dataset.act = 'suppr';
      s.setAttribute('aria-label', 'Supprimer la catégorie ' + k.nom);
      extra.push(s);
    }
    const l = ligneOrg({
      id: k.g,
      titre: k.nom + ' (' + k.L.length + ')',
      tuile: tu,
      cache: k.cache,
      fixe: k.g === RECENT,
      extra,
      oeil: () => {
        basculerCacheCat(ctx, k.g);
        rafraichir3();
      }
    });
    l.dataset.g = k.g;
    box.appendChild(l);
  }
  rangeable(box, ids => {
    ORDRE.g[ctx] = ids.filter(g => g !== RECENT);
    sauverOrdre();
    rafraichir3();
    rafraichirAcc();
  });
  t.appendChild(box);
  t.appendChild(
    cree('p', 'p3aide', 'Glisse ≡ pour changer l’ordre. Les catégories du catalogue se cachent ou se renomment, mais ne se suppriment pas.')
  );
}
function basculerCacheCat(ctx, g) {
  const L = (TU.cache[ctx] = TU.cache[ctx] || []),
    i = L.indexOf(g);
  if (i >= 0) L.splice(i, 1);
  else L.push(g);
  sauverTU();
}
function remplirModifPrj3() {
  const t = cree('div', 'p3page p3mod');
  $('#p3projets').appendChild(t);
  const box = cree('div', 'agroupe aorganise p3org');
  for (const o of projets3()) {
    const tu = cree('span', 'atuile aprj');
    tu.style.setProperty('--pc', o.coul);
    tu.appendChild(ico(o.ic));
    const cache = TU.cacheP.includes(o.id);
    const l = ligneOrg({
      id: o.id,
      titre: o.nom,
      tuile: tu,
      cache,
      oeil: () => {
        TU.cacheP = cache ? TU.cacheP.filter(x => x !== o.id) : TU.cacheP.concat(o.id);
        sauverTU();
        rafraichir3();
      }
    });
    l.dataset.p = o.id;
    box.appendChild(l);
  }
  rangeable(box, ids => {
    ORDRE.p = ids;
    sauverOrdre();
    rafraichir3();
    rafraichirAcc();
  });
  t.appendChild(box);
  t.appendChild(
    cree('p', 'p3aide', 'Glisse ≡ pour changer l’ordre (le même que sur l’accueil). Renommer, la couleur, supprimer : ⋯ du projet, sur l’accueil.')
  );
}

// ---------------------------------------------------------------- les feuilles
// un champ de nom (le clavier s'ouvre), obligatoire : un mot rouge sous le champ s'il est vide
function champNom(c, valeur, place, label) {
  const champ = cree('input');
  champ.type = 'text';
  champ.id = 'mmnom';
  champ.value = valeur || '';
  champ.placeholder = place;
  champ.maxLength = 40;
  champ.autocomplete = 'off';
  champ.setAttribute('autocapitalize', 'sentences');
  champ.setAttribute('enterkeyhint', 'done');
  champ.setAttribute('aria-label', label);
  champ.setAttribute('aria-required', 'true');
  c.appendChild(champ);
  const err = cree('p', 'mmerreur', '');
  err.id = 'mmerreur';
  err.setAttribute('role', 'alert');
  c.appendChild(err);
  champ.addEventListener('input', () => {
    champ.classList.remove('vide');
    err.textContent = '';
  });
  // la valeur, ou rien (le champ se signale et reprend le clavier)
  champ.lire = () => {
    const v = champ.value.replace(/\s+/g, ' ').trim();
    if (v) return v;
    champ.classList.add('vide');
    err.textContent = 'Donne-lui d’abord un nom.';
    try {
      champ.focus();
    } catch (_) {}
    return '';
  };
  return champ;
}
const titreSection = (c, t) => c.appendChild(cree('span', 'mmsec', t));
// « ＋ Catégorie » : nom et icône (k : une catégorie à renommer ou changer d'icône) ; puis(g) reçoit la catégorie créée
function feuilleCategorie(k, puis) {
  const ctx = ctx3();
  let ic = k ? k.ic : 'cube';
  let champ = null;
  feuilleM(k ? 'Modifier « ' + k.nom + ' »' : 'Nouvelle catégorie', c => {
    if (!k)
      texteM(
        c,
        enTout() ? 'Une catégorie de plus dans « Tout ».' : P3.ctx ? 'Une catégorie de plus dans ce projet.' : 'Une catégorie de plus sur ' + PAGES_NOM[PAGE] + '.'
      ).className = 'mmgris';
    titreSection(c, 'Nom');
    champ = champNom(c, k ? k.nom : '', 'Nom de la catégorie', 'Nom de la catégorie');
    titreSection(c, 'Icône');
    const g = cree('div', 'mmicones');
    g.setAttribute('role', 'radiogroup');
    g.setAttribute('aria-label', 'Icône de la catégorie');
    for (const [nom, t] of ICONES_CAT) {
      const b = btnAcc(nom === ic ? 'on' : '', () => {
        ic = nom;
        for (const x of g.children) {
          x.classList.toggle('on', x === b);
          x.setAttribute('aria-checked', x === b ? 'true' : 'false');
        }
      }, ico(nom));
      b.dataset.ic = nom;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', nom === ic ? 'true' : 'false');
      b.setAttribute('aria-label', t);
      b.title = t;
      g.appendChild(b);
    }
    c.appendChild(g);
    const valider = () => {
      const v = champ.lire();
      if (!v) return;
      if (k) {
        if (k.cree) {
          const x = creees(ctx).find(q => q.g === k.g);
          if (x) Object.assign(x, { nom: v, ic });
        } else {
          const n = (TU.noms[ctx] = TU.noms[ctx] || {}),
            i = (TU.ics[ctx] = TU.ics[ctx] || {});
          if (v === k.nom0) delete n[k.g];
          else n[k.g] = v;
          if (ic === categorieCourte(k.g).ic) delete i[k.g];
          else i[k.g] = ic;
        }
        sauverTU();
        fermerM();
        rafraichir3();
        rafraichirAcc();
        return;
      }
      const g2 = 'c:' + ++TU.n;
      (TU.c[ctx] = TU.c[ctx] || []).push({ g: g2, nom: v, ic });
      sauverTU();
      fermerM();
      rafraichir3();
      if (puis) puis(g2);
    };
    champ.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        valider();
      }
    });
    const ok = boutonIc('coche', k ? 'Enregistrer' : 'Créer la catégorie', false, valider, 'oui');
    ok.id = 'mmcreer';
    c.appendChild(ok);
    if (k && !k.cree && k.renomme)
      c.appendChild(
        boutonIc('annuler', 'Remettre le nom d’origine (« ' + k.nom0 + ' »)', false, () => {
          delete (TU.noms[ctx] || {})[k.g];
          delete (TU.ics[ctx] || {})[k.g];
          sauverTU();
          fermerM();
          rafraichir3();
          rafraichirAcc();
        })
      );
    if (!k) texteM(c, 'Elle reste sur ce téléphone. Pour la donner à tous, dis à ton Claude de l’écrire dans tes modèles.').className = 'mmgris';
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
    if (k) champ.select();
  } catch (_) {}
}
function confirmerSupprCat(k) {
  const ctx = ctx3();
  feuilleM('Supprimer « ' + k.nom + ' » ?', c => {
    texteM(c, k.L.length ? 'Ses ' + k.L.length + ' modèles retournent dans leur catégorie d’origine.' : 'Elle est vide.');
    const oui = bouton(
      'Oui, supprimer la catégorie',
      false,
      () => {
        TU.c[ctx] = creees(ctx).filter(x => x.g !== k.g);
        const m = TU.m[ctx] || {};
        for (const r in m) if (m[r] === k.g) delete m[r];
        for (const o of [TU.noms, TU.ics]) if (o[ctx]) delete o[ctx][k.g];
        if (TU.cache[ctx]) TU.cache[ctx] = TU.cache[ctx].filter(g => g !== k.g);
        if (ORDRE.g[ctx]) {
          ORDRE.g[ctx] = ORDRE.g[ctx].filter(g => g !== k.g);
          sauverOrdre();
        }
        sauverTU();
        fermerM();
        rafraichir3();
        rafraichirAcc();
      },
      'danger'
    );
    oui.id = 'mmsupprimer';
    c.appendChild(oui);
    c.appendChild(bouton('Annuler', false, fermerM));
  });
}
// « Changer de catégorie… » (le ⋯ d'une ligne, le ⋯ de l'éditeur) : le modèle passe dans la catégorie touchée, sur ce téléphone, dans
// l'île ou le projet de la page 3D (ou de la liste de l'accueil) ; « Catégorie d'origine » le remet où son catalogue le met
function ctxChose() {
  if (accOuvert()) return ctxListe();
  return ctx3();
}
function changerCategorie(e) {
  const ctx = ctxChose(),
    avantCtx = P3.ctx;
  // les catégories de l'île ou du projet (pas « Récemment »), cachées comprises
  if (ctx !== ctx3()) P3.ctx = ctx.startsWith('p:') || ctx === TOUT ? ctx : '';
  const C = categories3(true).filter(k => k.g !== RECENT);
  P3.ctx = avantCtx;
  const choisie = categorieChoisie(e.r, ctx),
    ici = categorieDe(e, ctx);
  feuilleM('Catégorie de « ' + e.n + ' »', c => {
    for (const k of C) {
      const b = boutonIc(k.g === ici ? 'coche' : k.ic, k.nom, k.g === ici, () => {
        const m = (TU.m[ctx] = TU.m[ctx] || {});
        const base = (delete m[e.r], categorieDe(e, ctx));
        if (k.g === base) delete m[e.r];
        else m[e.r] = k.g;
        sauverTU();
        fermerM();
        rafraichir3();
        rafraichirAcc();
      });
      b.dataset.g = k.g;
      b.classList.add('mmcat');
      c.appendChild(b);
    }
    c.appendChild(
      boutonIc('plus', 'Nouvelle catégorie…', false, () =>
        feuilleCategorie(null, g => {
          (TU.m[ctx] = TU.m[ctx] || {})[e.r] = g;
          sauverTU();
          rafraichir3();
          rafraichirAcc();
        })
      )
    );
    if (choisie) {
      const m0 = TU.m[ctx] || {},
        g0 = (delete m0[e.r], categorieDe(e, ctx));
      m0[e.r] = choisie;
      const o = boutonIc('annuler', 'Catégorie d’origine (« ' + nomCategorie(g0, ctx) + ' »)', false, () => {
        delete (TU.m[ctx] || {})[e.r];
        sauverTU();
        fermerM();
        rafraichir3();
        rafraichirAcc();
      });
      o.id = 'mmorigine';
      c.appendChild(o);
    }
    texteM(c, 'Sur ce téléphone, ' + (ctx === TOUT ? 'dans « Tout ».' : ctx.startsWith('p:') ? 'dans ce projet.' : 'dans ' + PAGES_NOM[PAGE] + '.')).className = 'mmgris';
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}

// ---------------------------------------------------------------- « Nouvelle création »
// un nouveau projet (croquis « Croquis-nouvelle-creation ») : son nom (obligatoire), sa couleur, puis une des trois façons de commencer
// - Dessiner en 2D : le projet, puis Planche sur un dessin neuf déjà rangé dans ce projet (Planche le crée avec l'identifiant qu'on lui
//   donne : ?neuf=…, src/planche/js/20-demarrage.js) ;
// - Envoyer un croquis : le projet, puis la page d'envoi (LIEN_DESSIN) ; son Claude en fera un modèle 3D ;
// - Projet vide : le projet, choisi dans le volet.
// Ensuite le volet revient en page 1 sur ce projet. Comme à l'étape 2, un projet reste sur ce téléphone.
const idPlanche = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
// un dessin neuf de Planche, déjà rangé dans le projet p (son titre et son dossier : le nom du projet)
function dessinerDansProjet(p) {
  const id = idPlanche();
  basculerProjet(p, 'd:' + id, p.nom);
  noterEcran();
  versPlanche('&neuf=' + encodeURIComponent(id) + '&titre=' + encodeURIComponent(p.nom) + '&dossier=' + encodeURIComponent(p.nom));
}
function feuilleCreation() {
  let coul = RG.projets.length % 6,
    champ = null;
  feuilleM('Nouvelle création', c => {
    texteM(c, 'Un nouveau projet, pour ranger tout ce que tu vas faire dedans.').className = 'mmgris';
    titreSection(c, 'Nom');
    champ = champNom(c, '', 'Nom du projet', 'Nom du projet');
    titreSection(c, 'Couleur');
    const g = cree('div', 'mmcouleurs');
    g.setAttribute('role', 'radiogroup');
    g.setAttribute('aria-label', 'Couleur du projet');
    COULEURS_PROJET.forEach(([nom, hex], i) => {
      const b = bouton('', i === coul, () => {
        coul = i;
        for (const x of g.children) x.classList.toggle('on', x === b);
      });
      b.style.setProperty('--pc', hex);
      b.setAttribute('aria-label', 'Couleur ' + nom);
      b.dataset.c = i;
      g.appendChild(b);
    });
    c.appendChild(g);
    titreSection(c, 'Pour commencer');
    // crée le projet (une fois) ; null si le nom manque
    let p = null;
    const creer = () => {
      if (p) return p;
      const v = champ.lire();
      if (!v) return null;
      p = nouveauProjet(v, coul);
      return p;
    };
    const fini = p2 => {
      fermerM();
      if (accOuvert()) fermerAccueil();
      choisirProjet3(p2);
      noterEcran();
    };
    const grosse = (ic, titre, sous, id, fn, lien) => {
      const tx = cree('span', 'mmtx');
      tx.append(cree('b', '', titre), cree('span', '', sous));
      const b = lien ? lienAcc('mmgros', lien, ico(ic), tx, ico('sortie', 'mmfin')) : btnAcc('mmgros', null, ico(ic), tx, ico('droite', 'mmfin'));
      b.id = id;
      b.addEventListener('click', e => {
        if (!creer()) {
          e.preventDefault();
          return;
        }
        fn(p, e);
      });
      c.appendChild(b);
    };
    grosse('crayon', 'Dessiner en 2D', 'Ouvre Planche sur un dessin neuf, rangé dans ce projet', 'mmnv2d', p2 => {
      fini(p2);
      dessinerDansProjet(p2);
    });
    grosse(
      'envoi',
      'Envoyer un croquis',
      'Ouvre la page d’envoi : ton Claude en fera un modèle 3D',
      'mmnvcroquis',
      p2 => fini(p2),
      LIEN_DESSIN
    );
    grosse('dossier', 'Projet vide', 'Le projet, prêt à remplir', 'mmnvvide', p2 => fini(p2));
    texteM(c, 'Pour l’instant, un projet reste sur ce téléphone : il ne se partage pas encore avec un autre téléphone.').className = 'mmgris';
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
  } catch (_) {}
}
