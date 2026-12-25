// L'accueil, page principale de l'Atelier, au style « appli pro » (demandé par Frédéric le 03/12 : « une application professionnelle,
// dédiée à des entreprises, quelque chose de sérieux », sur ses maquettes « Accueil-pro-1 » et « Accueil-pro-3 »). Fond sombre neutre,
// une seule couleur d'accent (bleu), des icônes au trait (12-icones.js), pas d'émoji, 44 px au moins pour tout ce qui se touche.
// - L'en-tête (sur toutes les pages de l'accueil) : le logo, « Atelier », l'étiquette du projet « Abtest » (il n'y a qu'un projet : pas
//   de menu), le bouton Réglages ; puis quatre segments (25/12) : Accueil, Studio, Direct, Bibliothèque.
//   La page 3D et la page 2D (Planche) s'ouvrent par les deux tuiles de la Bibliothèque (#apbi, les mêmes sur l'accueil) ; Bibliothèque y est allumé.
// - La page d'accueil (#acorps) : la recherche (ouvre la liste, clavier ouvert), Dernières avancées (depuis l'étape 7 : le travail de son collègue, avant / pendant / après, 12 au
//   plus : 12-avancees.js ; elles remplacent Reprendre), Projets (les trois îles), Collections
//   (Favoris, Récents, Mes créations, Scènes, Suggestions de Claude), Projets (les trois îles, ses projets, Nouveau projet).
//   En paysage : sur deux colonnes.
// - Les autres pages, chacune avec « ‹ Accueil » en haut à gauche : la liste « Mes modèles » (#apm, 13-accueil-liste.js), les scènes
//   (#aps), les réglages (#apr), les Suggestions de Claude (#apg : INSPIRATION, les visuels faits par son Claude), « Dernières avancées »
//   (#apav, Tout voir : 12-avancees.js), « Modifiés » (#apmo, tout ce qui a été modifié, l'ancien Reprendre : 12-modifs.js).
// Elle s'ouvre au démarrage de l'appli (une fois par lancement : sessionStorage « atelier.accueil » ; pas après « tirer pour rafraîchir »,
// ni au retour de Planche, ni quand l'adresse vise un modèle : #m=…). Le segment Accueil de la page 3D (ou la touche A) la rouvre ; Échap revient
// d'une page à l'accueil, puis ferme l'accueil (12-vue.js). Un autre projet (île) s'ouvre sur sa page, directement sur la liste
// (allerA(page, '', 'accueil:liste'), lu par 13-demarrage.js).
// INSPIRATION : les visuels faits par son Claude (images dans dessin/inspiration/, modèles dans dessin/modeles/lobby/inspi-*.js,
// scène partagée dans dessin/scenes/), montrés dans « Suggestions de Claude ».
const INSPIRATION = [
  {
    titre: 'Raie d’orage',
    texte: 'Type élec. Une raie géante qui nage dans le ciel : ailes en vague, éclairs sur le dos, queue fouet.',
    img: 'inspiration/raie-orage.jpg',
    m: 'inspi.raie'
  },
  {
    titre: 'Tortue-bosquet',
    texte: 'Type bois. Une très vieille tortue qui porte un petit bois et un sanctuaire sur sa carapace.',
    img: 'inspiration/tortue-bosquet.jpg',
    m: 'inspi.tortue'
  },
  {
    titre: 'La rencontre',
    texte: 'Une scène : ton dragon, ton requin et les deux créatures réunis. Ouvre-la et déplace-les.',
    img: 'inspiration/la-rencontre.jpg',
    scene: 'depot-la-rencontre'
  }
];
// ACC.premier : le modèle qui va s'afficher au démarrage (pas encore fabriqué quand l'accueil s'ouvre) ; ACC.page : la page montrée ;
// ACC.filtre, ACC.q, ACC.tri : la liste « Mes modèles » (13-accueil-liste.js)
// ACC.org : la section en mode rangement (« projets », « collections », « liste » : 12-organiser.js), ou rien
const ACC = { premier: null, page: 'accueil', filtre: 'tout', q: '', tri: 'nom', org: '' };
const PAGES_ACC = {
  accueil: '#acorps',
  liste: '#apm',
  scenes: '#aps',
  reglages: '#apr',
  suggestions: '#apg',
  modifs: '#apmo',
  avancees: '#apav',
  biblio: '#apbi'
};
// les noms des onglets d'avant le 03/12 (une île ouverte juste avant la mise à jour)
const ANCIENS_ACC = { atelier: 'accueil', modeles: 'liste' };
const accOuvert = () => !$('#accueil').hidden;
function ouvrirAccueil(page) {
  if (R.on || SC.on || CP.on) return;
  // l'éditeur de la page 3D se ferme : en revenant, la vitrine (12-page3d.js)
  if (ED.on) fermerEditeur();
  page = ANCIENS_ACC[page] || page;
  ACC.page = PAGES_ACC[page] ? page : 'accueil';
  ACC.org = '';
  fermerListe();
  fermerPlus();
  $('#accueil').hidden = false;
  // l'en-tête revient dans l'accueil (il est en haut de la page 3D quand l'accueil est fermé : 12-page3d.js)
  placerEntete();
  // les dessins de Planche, pour la page « Modifiés » (12-modifs.js) : relus à chaque ouverture
  chargerPlanche(true);
  remplirAccueil();
  $(PAGES_ACC[ACC.page]).scrollTop = 0;
}
function fermerAccueil() {
  fermerTri();
  $('#accueil').hidden = true;
  // la page 3D : l'en-tête, avec Bibliothèque allumé ; la catégorie du modèle en cours
  placerEntete();
  ouvrir3();
  taille();
  markDirty();
}
// la page 3D depuis l'accueil : sur « Tout » (12-lots.js)
function ouvrirPage3() {
  P3.ctx = TOUT;
  P3.C = null;
  fermerAccueil();
}
// aller quelque part depuis l'accueil (l'accueil se ferme d'abord)
const depuisAccueil = fn => () => {
  fermerAccueil();
  fn();
};
// une autre page de l'accueil (en haut de la page)
function allerPageAcc(page) {
  ACC.page = PAGES_ACC[page] ? page : 'accueil';
  ACC.org = '';
  fermerTri();
  remplirAccueil();
  $(PAGES_ACC[ACC.page]).scrollTop = 0;
}
function remplirAccueil() {
  remplirHautAcc();
  allumerSegments();
  for (const p in PAGES_ACC) $(PAGES_ACC[p]).hidden = p !== ACC.page;
  if (ACC.page === 'accueil') remplirMaison();
  else if (ACC.page === 'liste') remplirListeAcc();
  else if (ACC.page === 'scenes') remplirScenesAcc();
  else if (ACC.page === 'reglages') remplirReglagesAcc();
  else if (ACC.page === 'modifs') remplirModifsAcc();
  else if (ACC.page === 'avancees') remplirAvanceesAcc();
  else if (ACC.page === 'biblio') remplirBiblio();
  else remplirSuggestions();
}
// après un changement (favori, statut, projet, nom, suppression) : la page ouverte se refait, au même endroit
function rafraichirAcc() {
  if (!accOuvert()) return;
  const c = $(PAGES_ACC[ACC.page]),
    st = c.scrollTop;
  remplirAccueil();
  c.scrollTop = st;
}

// ---------------------------------------------------------------- petits outils de construction
// un bouton (ou un lien quand on donne href) avec ses enfants (icônes, textes)
function btnAcc(cls, fn, ...enfants) {
  const b = cree('button', cls);
  b.type = 'button';
  for (const e of enfants) if (e) b.appendChild(e);
  if (fn) b.addEventListener('click', fn);
  return b;
}
function lienAcc(cls, href, ...enfants) {
  const a = cree('a', 'abtn ' + cls);
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener';
  for (const e of enfants) if (e) a.appendChild(e);
  return a;
}
// une ligne d'un bloc : sa tuile (icône ou image), son titre et son sous-titre, son nombre, ›
// o : { ic, img, titre, sous, n, fn, lien, id, cls, long (appui long) }
function ligneAcc(o) {
  const tx = cree('span', 'atx');
  tx.appendChild(cree('b', '', o.titre));
  if (o.sous) tx.appendChild(cree('span', '', o.sous));
  let t;
  if (o.img) {
    t = cree('span', 'aimg');
    const im = cree('img');
    im.src = o.img;
    im.alt = '';
    im.loading = 'lazy';
    im.decoding = 'async';
    im.onerror = () => im.remove();
    t.appendChild(im);
  } else if (o.tuile) t = o.tuile;
  else {
    t = cree('span', 'atuile');
    t.appendChild(ico(o.ic || 'cube'));
  }
  const fin = [
    t,
    tx,
    o.n !== undefined && o.n !== null ? cree('span', 'anb', String(o.n)) : null,
    ico(o.lien ? 'sortie' : 'droite', 'achev')
  ];
  const b = o.lien ? lienAcc('arow ' + (o.cls || ''), o.lien, ...fin) : btnAcc('arow ' + (o.cls || ''), o.fn, ...fin);
  if (o.id) b.id = o.id;
  if (o.long) appuiLong(b, o.long);
  return b;
}
// le titre d'une section (petites capitales), et à droite un bouton (« Tout voir »)
function sectionAcc(parent, titre, action, fn, id) {
  const s = cree('div', 'asec');
  s.appendChild(cree('h2', '', titre));
  if (action) {
    const b = btnAcc('', fn, cree('span', '', action));
    if (id) b.id = id;
    s.appendChild(b);
  }
  parent.appendChild(s);
  return s;
}
// le haut d'une page de l'accueil : « ‹ Accueil », son titre, une ligne d'explication
function boutonRetour() {
  const b = btnAcc('aretour', () => allerPageAcc('accueil'), ico('gauche'), cree('span', '', 'Accueil'));
  b.setAttribute('aria-label', 'Revenir à l’accueil');
  return b;
}
function teteAcc(c, titre, sous, icone) {
  const bar = cree('div', 'apbar');
  bar.appendChild(boutonRetour());
  c.appendChild(bar);
  const h = cree('h1', 'atitre');
  if (icone) h.appendChild(icone);
  h.appendChild(cree('span', '', titre));
  c.appendChild(h);
  if (sous) c.appendChild(cree('p', 'asous', sous));
}
// la pastille d'un statut (un point de couleur et son nom), ou rien
function pastille(s) {
  const d = STATUTS.find(x => x[0] === s);
  if (!d) return null;
  const p = cree('span', 'apill');
  p.style.setProperty('--st', d[2]);
  p.appendChild(cree('i'));
  p.appendChild(cree('span', '', d[1]));
  return p;
}
// le type d'un modèle (le groupe du catalogue, en court pour ceux du dessinateur et de son Claude)
const typeDe = g =>
  /^Propositions/.test(g) ? 'Ma création' : /^Inspiration/.test(g) ? 'Suggestion' : g || '';
// ouvrir un modèle (une entrée « page|clé » du rangement) en 3D ; un modèle d'une autre île s'ouvre sur sa page
function ouvrirDepuisAcc(e) {
  if (!e.ici) return allerA(e.page, 'm=' + encodeURIComponent(e.id));
  if (!e.it) return;
  // depuis la liste d'un projet, la page 3D montre les catégories du projet (12-page3d.js)
  // (étape 5 : sinon, « Tout », 12-lots.js)
  P3.ctx = ACC.page === 'liste' && ACC.filtre.startsWith('p:') ? ACC.filtre : TOUT;
  fermerAccueil();
  if ((CHG.it || S.it) !== e.it) ouvrirModele(e.it, { recentrer: true });
}
// (un modèle d'une autre île chargé pour « Tout » : ses options comme d'ailleurs, 12-lots.js)
const optionsEntree = e => (e.it && !e.it.lot ? ouvrirOptions(e.it) : optionsAilleurs(e));

// ---------------------------------------------------------------- l'en-tête
function remplirHautAcc() {
  const h = $('#ahaut');
  if (!h.firstChild) {
    const l1 = cree('div', 'al1');
    const logo = cree('span', 'alogo');
    logo.appendChild(ico('cube'));
    l1.appendChild(logo);
    l1.appendChild(cree('b', 'anom', 'Atelier'));
    // le numéro de version de l'Atelier (01-base.js), à gauche, juste après « Atelier », avec un point avant le dernier chiffre : 97 → « V9.7 » (Frédéric, 05/12)
    if (NUMERO_ATELIER) l1.appendChild(cree('span', 'aver', 'V' + Math.floor(NUMERO_ATELIER / 10) + '.' + (NUMERO_ATELIER % 10)));
    // le projet : une simple étiquette (un seul projet pour l'instant, pas de menu qui ne ferait rien)
    const pr = cree('span', 'aprojet', 'Abtest');
    pr.title = 'Projet';
    l1.appendChild(pr);
    // sur la page 3D (l'en-tête y est aussi, 12-page3d.js), Réglages et Accueil rouvrent l'accueil
    const rg = btnAcc(
      '',
      () =>
        accOuvert() ? allerPageAcc(ACC.page === 'reglages' ? 'accueil' : 'reglages') : ouvrirAccueil('reglages'),
      ico('reglages')
    );
    rg.id = 'areglages';
    rg.setAttribute('aria-label', 'Réglages');
    l1.appendChild(rg);
    h.appendChild(l1);
    // Accueil, Studio, Direct, Bibliothèque (25/12 : la 3D et la 2D sont dans la Bibliothèque)
    const n = cree('nav', 'asegs');
    n.setAttribute('aria-label', 'Aller à');
    const acc = btnAcc(
      'actif',
      () =>
        !accOuvert()
          ? ouvrirAccueil()
          : ACC.page === 'accueil'
            ? $('#acorps').scrollTo({ top: 0, behavior: 'smooth' })
            : allerPageAcc('accueil'),
      ico('maison'),
      cree('span', '', 'Accueil')
    );
    acc.id = 'aaccueil';
    acc.setAttribute('aria-current', 'page');
    // le Direct (07/12, 12-direct.js) : le modèle sur lequel un Claude travaille, qui se met à jour tout seul
    const d4 = btnAcc('', () => ouvrirDirect(), ico('direct'), cree('span', '', 'Direct'));
    d4.id = 'adirect';
    d4.setAttribute('aria-label', 'Direct : le modèle en cours de fabrication');
    // le Studio (07/12, 12-studio.js) : le tableau des créations et leurs six étapes
    const d5 = btnAcc('', () => ouvrirStudio(), ico('studio'), cree('span', '', 'Studio'));
    d5.id = 'astudio';
    d5.setAttribute('aria-label', 'Studio : créer un modèle, de la commande au jeu');
    // la Bibliothèque (25/12) : les modèles 3D et les dessins 2D, une page de l'accueil (#apbi)
    const d6 = btnAcc(
      '',
      () => (!accOuvert() ? ouvrirAccueil('biblio') : ACC.page === 'biblio' ? $('#apbi').scrollTo({ top: 0, behavior: 'smooth' }) : allerPageAcc('biblio')),
      ico('livres'),
      cree('span', '', 'Bibliothèque')
    );
    d6.id = 'abiblio';
    d6.setAttribute('aria-label', 'Bibliothèque : tes modèles 3D et tes dessins 2D');
    n.append(acc, d5, d4, d6);
    h.appendChild(n);
  }
  $('#areglages').classList.toggle('actif', accOuvert() && ACC.page === 'reglages');
}

// les deux tuiles de la Bibliothèque : la page 3D et la page 2D (sur l'accueil, et sur sa page à elle ; id : le début de leurs identifiants)
function tuilesBiblio(id) {
  const bib = cree('div', 'abib');
  const tuile = (n, ic, titre, sous, fn) => {
    const b = btnAcc('', fn, ico(ic), cree('b', '', titre), cree('span', '', sous));
    b.id = id + n;
    bib.appendChild(b);
  };
  const nb = ['index.html', 'toit.html', 'ile.html'].map(nbModeles);
  tuile('3d', 'cube', 'Modèles 3D', nb.includes(null) ? 'Voir, comparer, retoucher' : nb.reduce((x, y) => x + y) + ' modèles', ouvrirPage3);
  tuile('2d', 'crayon', 'Dessins 2D', 'Tes dessins', () => versPlanche());
  return bib;
}
// l'onglet Bibliothèque
function remplirBiblio() {
  const c = $('#apbi'),
    w = cree('div', 'amaison'),
    g = cree('div', 'acol');
  c.innerHTML = '';
  sectionAcc(g, 'Bibliothèque');
  g.appendChild(tuilesBiblio('abl'));
  w.appendChild(g);
  c.appendChild(w);
}
// ---------------------------------------------------------------- la page d'accueil
function remplirMaison() {
  const c = $('#acorps'),
    st = c.scrollTop;
  c.innerHTML = '';
  const w = cree('div', 'amaison'),
    g = cree('div', 'acol'),
    d = cree('div', 'acol');
  w.append(g, d);
  c.appendChild(w);
  // 1. la recherche : ouvre la liste de l'île, le clavier ouvert (dans le même toucher, pour que le téléphone l'ouvre)
  const r = btnAcc(
    'arech',
    () => ouvrirListeAcc('tout', true),
    ico('loupe'),
    cree('span', '', 'Rechercher un modèle, une scène, un dessin')
  );
  r.id = 'arecherche';
  g.appendChild(r);
  // 2. (étape 8 : la rangée « Nouveau » / « Importer » et son menu ont quitté l'accueil, à la demande de Frédéric ; un modèle 3D :
  // « Nouveau modèle » de la page 3D (12-nouveau.js) ; un dessin 2D : la tuile « Dessins 2D » ; envoyer un croquis : Nouveau modèle › photo, ou
  // « Envoyer à ton Claude » d'une fiche ; une scène : la page Scènes, depuis Collections)
  // 2 bis. la Bibliothèque (25/12) : la page 3D et la page 2D, qui étaient deux onglets de l'en-tête
  sectionAcc(g, 'Bibliothèque');
  g.appendChild(tuilesBiblio('abib'));
  // 3. Dernières avancées (étape 7, 12-avancees.js) : à la place de Reprendre, le travail de son collègue, 12 cartes au plus, la plus
  // récente à gauche ; « Tout voir » : la grille (#apav). Ce qui a été modifié sur ce téléphone est dans la page « Modifiés » (12-modifs.js,
  // en bas de « Tout voir ») ; ce qu'on a regardé, dans la collection Récents
  sectionAcc(g, 'Dernières avancées', 'Tout voir', () => allerPageAcc('avancees'), 'atoutvoir');
  const L = avancees().slice(0, AV_MAX);
  if (!L.length) {
    const v = cree('p', 'avide aavvide', 'Les avancées de ton collègue apparaîtront ici.');
    v.id = 'aavancees';
    g.appendChild(v);
  } else {
    const rang = cree('div', 'aav');
    rang.id = 'aavancees';
    for (const a of L) rang.appendChild(carteAvancee(a));
    g.appendChild(rang);
  }
  // 3 bis. le Cahier de l'île (11/12) : le livre du game design (dessin/cahier/), ouvert dans la même fenêtre ; son bouton
  // « Retour à l'Atelier » ramène à cette page (?de=)
  sectionAcc(g, 'Cahier de l’île');
  const cah = cree('div', 'agroupe');
  const lc = ligneAcc({
    img: 'cahier/img/citadelle.png',
    titre: 'Cahier de l’île',
    sous: 'Le livre du game design',
    fn: () => (location.href = 'cahier/index.html?de=' + encodeURIComponent(PAGE))
  });
  lc.id = 'acahier';
  cah.appendChild(lc);
  g.appendChild(cah);
  // 4. Projets : les trois îles (chaque île est une page à part), puis ses projets (11-ranger.js), dans l'ordre rangé (« Organiser »,
  // 12-organiser.js), et « Nouveau projet »
  const orgP = ACC.org === 'projets';
  sectionAcc(d, 'Projets').appendChild(boutonOrganiser('projets'));
  const pj = cree('div', 'agroupe' + (orgP ? ' aorganise' : ''));
  pj.id = 'aprojets';
  const lignesP = [];
  for (const p of ['index.html', 'toit.html', 'ile.html']) {
    const n = nbModeles(p);
    lignesP.push({
      id: p,
      titre: PAGES_NOM[p],
      tuile: () => {
        const t = cree('span', 'atuile');
        t.appendChild(ico('dossier'));
        return t;
      },
      ligne: () =>
        ligneAcc({
          ic: 'dossier',
          titre: PAGES_NOM[p],
          sous: p === PAGE ? 'Ouvert' : '',
          n: n === null ? null : n + ' modèle' + (n > 1 ? 's' : ''),
          fn: () => (p === PAGE ? ouvrirListeAcc('tout') : allerA(p, '', 'accueil:liste')),
          cls: p === PAGE ? 'ici' : ''
        })
    });
  }
  for (const p of RG.projets) {
    const tuile = () => {
      const t = cree('span', 'atuile aprj');
      t.style.setProperty('--pc', couleurProjet(p));
      t.appendChild(ico('dossier'));
      return t;
    };
    const n = p.m.length;
    lignesP.push({
      id: 'p:' + p.id,
      titre: p.nom,
      tuile,
      ligne: () =>
        ligneAcc({
          tuile: tuile(),
          titre: p.nom,
          n: n + ' élément' + (n > 1 ? 's' : ''),
          fn: () => ouvrirListeAcc('p:' + p.id),
          long: () => optionsProjet(p)
        })
    });
  }
  for (const o of selonOrdre(lignesP, ORDRE.p, o => o.id)) {
    const b = orgP ? ligneOrg({ id: o.id, titre: o.titre, tuile: o.tuile() }) : o.ligne();
    b.dataset.p = o.id;
    pj.appendChild(b);
  }
  if (orgP)
    rangeable(pj, ids => {
      ORDRE.p = ids;
      sauverOrdre();
    });
  else {
    const np = ligneAcc({
      ic: 'plus',
      titre: 'Nouveau projet',
      fn: () => creerProjetPuis(p => ouvrirListeAcc('p:' + p.id)),
      cls: 'ajout'
    });
    np.id = 'anvprojet';
    pj.appendChild(np);
  }
  d.appendChild(pj);
  // 5. Collections : favoris, récents, ses créations, scènes, suggestions de son Claude (ses dossiers d'avant sont devenus des projets),
  // dans l'ordre rangé ; une collection cachée n'est montrée qu'en mode rangement (l'œil la remontre)
  const orgC = ACC.org === 'collections';
  sectionAcc(d, 'Collections').appendChild(boutonOrganiser('collections'));
  const co = cree('div', 'agroupe' + (orgC ? ' aorganise' : ''));
  co.id = 'acollections';
  const cols = [];
  const col = (id, ic, titre, n, fn, cls) => cols.push({ id, ic, titre, n, fn, cls });
  col('fav', 'etoile', 'Favoris', RG.fav.length, () => ouvrirListeAcc('fav'));
  col('recents', 'horloge', 'Récents', RG.recents.length, () => ouvrirListeAcc('recents'));
  const miens = TOUS.filter(i => i.groupe === MIENS && !estSupprime(i)).length;
  if (miens) col('miens', 'crayon', 'Mes créations', miens, () => ouvrirListeAcc('miens'));
  col('scenes', 'calques', 'Scènes', scenesIci().length, () => allerPageAcc('scenes'));
  col('suggestions', 'etincelle', 'Suggestions de Claude', INSPIRATION.length, () => allerPageAcc('suggestions'), 'violet');
  for (const o of selonOrdre(cols, ORDRE.c, o => o.id)) {
    const cache = ORDRE.cache.includes(o.id);
    if (cache && !orgC) continue;
    let b;
    if (orgC) {
      const t = cree('span', 'atuile');
      t.appendChild(ico(o.ic));
      b = ligneOrg({
        id: o.id,
        titre: o.titre,
        tuile: t,
        cache,
        oeil: () => {
          ORDRE.cache = cache ? ORDRE.cache.filter(x => x !== o.id) : ORDRE.cache.concat(o.id);
          sauverOrdre();
          rafraichirAcc();
        }
      });
      if (o.cls) b.classList.add(o.cls);
    } else b = ligneAcc(o);
    b.dataset.c = o.id;
    co.appendChild(b);
  }
  if (orgC)
    rangeable(co, ids => {
      ORDRE.c = ids;
      sauverOrdre();
    });
  if (!orgC && cols.every(o => ORDRE.cache.includes(o.id)))
    co.appendChild(cree('p', 'avide', 'Toutes les collections sont cachées. Touche « Organiser » pour les remontrer.'));
  d.appendChild(co);
  c.scrollTop = st;
}
// le nombre de modèles d'une île : la liste des vignettes prêtes d'avance (VIGS_DEPOT, clés « page|clé ») ; pour l'île ouverte, sans
// les modèles supprimés sur ce téléphone. null : on ne sait pas (pas de liste)
function nbModeles(p) {
  const k = Object.keys(VIGS_DEPOT).filter(r => r.startsWith(p + '|'));
  if (p === PAGE)
    return k.length
      ? k.filter(r => !SUPPR.has(r.slice(p.length + 1))).length
      : TOUS.filter(i => !estSupprime(i)).length;
  return k.length || null;
}

// ---------------------------------------------------------------- Suggestions de Claude
function remplirSuggestions() {
  const c = $('#apg');
  c.innerHTML = '';
  teteAcc(
    c,
    'Suggestions de Claude',
    'Des idées de ton Claude pour t’inspirer : des créatures, et une scène qui les réunit.',
    ico('etincelle', 'violet')
  );
  const g = cree('div', 'agroupe');
  g.id = 'asuggestions';
  for (const q of INSPIRATION)
    g.appendChild(
      ligneAcc({
        img: q.img,
        titre: q.titre,
        sous: (q.scene ? 'Scène · ' : 'Modèle 3D · ') + q.texte,
        fn: () => ouvrirInspiration(q),
        cls: 'aimgrow'
      })
    );
  c.appendChild(g);
}
function ouvrirInspiration(q) {
  if (PAGE !== 'index.html')
    return allerA('index.html', q.m ? 'm=' + encodeURIComponent(q.m) : '', q.scene ? 'scene:' + q.scene : '');
  fermerAccueil();
  if (q.scene) {
    if (!SCST.l.some(s => s.id === q.scene) && SCENES_DEPOT[q.scene]) {
      const s = JSON.parse(JSON.stringify(SCENES_DEPOT[q.scene]));
      SCST.l.push({ id: q.scene, nom: s.nom, page: 'index.html', items: s.items, q: Date.now(), partagee: true });
      sauverScenes();
    }
    return entrerScene(SCST.l.some(s => s.id === q.scene) ? q.scene : undefined);
  }
  const it = parCle(q.m);
  if (it) ouvrirModele(it, { recentrer: true });
}

// ---------------------------------------------------------------- les scènes
function remplirScenesAcc() {
  const c = $('#aps');
  c.innerHTML = '';
  teteAcc(c, 'Scènes', 'Plusieurs modèles réunis dans la même vue. Elles restent sur ce téléphone.');
  const nv = btnAcc(
    'aprim alarge',
    depuisAccueil(() => entrerScene(nouvelleScene().id)),
    ico('plus'),
    cree('span', '', 'Nouvelle scène')
  );
  nv.id = 'asnouvelle';
  c.appendChild(nv);
  const ici = scenesIci().sort((a, b) => (b.q || 0) - (a.q || 0));
  sectionAcc(c, PAGES_NOM[PAGE]);
  if (!ici.length) c.appendChild(cree('p', 'avide', 'Pas encore de scène sur cette île.'));
  else {
    const g = cree('div', 'agroupe');
    for (const s of ici) g.appendChild(ligneScene(s, true));
    c.appendChild(g);
  }
  const autres = SCST.l.filter(s => (s.page || 'index.html') !== PAGE);
  if (autres.length) {
    sectionAcc(c, 'Sur les autres îles');
    const g2 = cree('div', 'agroupe');
    for (const s of autres) g2.appendChild(ligneScene(s, false));
    c.appendChild(g2);
  }
  c.appendChild(cree('p', 'anote', 'Pour partager une scène : ouvre-la, puis ⋯ → « Envoyer la scène à mon Claude ».'));
}
// une scène en ligne : les vignettes de ses premiers modèles, son nom, son nombre de modèles
function ligneScene(s, ici) {
  const pg = s.page || 'index.html';
  const v = cree('span', 'ascv');
  for (const q of s.items.slice(0, 3)) v.appendChild(imgVignette(pg + '|' + q.m, ''));
  if (!s.items.length) v.appendChild(ico('calques'));
  const n = s.items.length;
  const b = ligneAcc({
    tuile: v,
    titre: s.nom,
    sous:
      n +
      ' modèle' +
      (n > 1 ? 's' : '') +
      (ici ? '' : ' · ' + (PAGES_NOM[pg] || pg)) +
      (s.partagee ? ' · partagée' : ''),
    fn: () => (ici ? depuisAccueil(() => entrerScene(s.id))() : allerA(pg, '', 'scene:' + s.id)),
    cls: 'sccarte',
    long: () => optionsChose('s:' + s.id, s.nom)
  });
  b.dataset.s = s.id;
  return b;
}

// ---------------------------------------------------------------- les réglages
function remplirReglagesAcc() {
  const c = $('#apr'),
    st = c.scrollTop,
    it = S.it;
  c.innerHTML = '';
  teteAcc(c, 'Réglages', 'Ils restent sur ce téléphone.');
  let g = null;
  const bloc = titre => {
    sectionAcc(c, titre);
    g = cree('div', 'agroupe');
    c.appendChild(g);
  };
  // une ligne avec un interrupteur
  const inter = (titre, on, fn, id) => {
    const b = btnAcc(
      'arow ainter' + (on ? ' actif' : ''),
      () => {
        fn();
        remplirReglagesAcc();
      },
      cree('span', 'atx', titre),
      cree('span', 'aswitch')
    );
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    if (id) b.id = id;
    g.appendChild(b);
    return b;
  };
  bloc('Vue 3D');
  inter('Animation', S.anim, () => basculerAnim(), 'aranim');
  // la vitrine de la page 3D : le modèle tourne lentement tout seul (étape 4 : 12-page3d.js)
  inter('Faire tourner le modèle de la vitrine', VITRINE.tourne, () => regler3Tourne(!VITRINE.tourne), 'arvitrine');
  if (it) {
    inter('Repère de 1,70 m', S.ref, () => {
      S.ref = !S.ref;
      afficher(it, { recentrer: false, nohash: true });
    });
    if (MODELS[cleModele(it)] && MODELS[cleModele(it)].cel)
      inter('Cel shading', S.cel, () => {
        S.cel = !S.cel;
        afficher(it, { recentrer: false, nohash: true });
      });
    if (it.r)
      inter('Emprise au sol', S.emp, () => {
        S.emp = !S.emp;
        afficher(it, { recentrer: false, nohash: true });
      });
  }
  inter('Boutons à droite de la vue', !VUE.replie, () => replierRail(!VUE.replie));
  sectionAcc(c, 'Fond de la vue');
  const f = cree('div', 'afonds');
  f.setAttribute('role', 'group');
  f.setAttribute('aria-label', 'Fond de la vue 3D');
  for (const k in FONDS) {
    const pastilleF = cree('i');
    pastilleF.style.background = hexc(FONDS[k][1]);
    const b = btnAcc(
      FOND.choix === k ? 'actif' : '',
      () => {
        changerFond(k);
        remplirReglagesAcc();
      },
      pastilleF,
      cree('span', '', FONDS[k][0])
    );
    b.dataset.f = k;
    b.setAttribute('aria-pressed', FOND.choix === k ? 'true' : 'false');
    f.appendChild(b);
  }
  c.appendChild(f);
  bloc('Aide');
  g.appendChild(ligneAcc({ ic: 'aide', titre: 'Gestes et raccourcis', fn: () => aideRaccourcis() }));
  const m = cree('div', 'amode');
  m.innerHTML =
    '<b>Comment ça marche</b><ol><li>Dessine sur papier, ou dans Planche (2D) : tes dessins restent sur le téléphone.</li><li>Envoie la photo (3D › « Nouveau modèle » › « Partir d’une photo ») ou, dans Planche, « Envoyer à Grand Dieu tout-puissant », et dis à ton Claude quoi en faire.</li><li>Il fabrique le modèle 3D en code. Tu le vois ici dès qu’il l’a publié. Il n’entre dans le jeu que si Grand Dieu tout-puissant le décide.</li></ol>';
  c.appendChild(m);
  bloc('Tes modèles');
  if (SUPPR.size)
    g.appendChild(
      ligneAcc({ ic: 'corbeille', titre: 'Modèles supprimés', n: SUPPR.size, fn: () => ouvrirSupprimes() })
    );
  g.appendChild(
    ligneAcc({
      ic: 'envoi',
      titre: 'Envoyer un dessin',
      sous: 'La page d’envoi, dossier des dessins',
      lien: LIEN_DESSIN
    })
  );
  const nv = TOUS.filter(i => !estSupprime(i)),
    av = nv.filter(i => vignetteDe(refM(i))).length;
  c.appendChild(cree('p', 'anote', 'Vignettes prêtes : ' + av + ' sur ' + nv.length + '.'));
  c.scrollTop = st;
}
