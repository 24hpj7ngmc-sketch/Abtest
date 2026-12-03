// L'accueil, page principale de l'Atelier, au style « appli pro » (demandé par Frédéric le 03/12 : « une application professionnelle,
// dédiée à des entreprises, quelque chose de sérieux », sur ses maquettes « Accueil-pro-1 » et « Accueil-pro-3 »). Fond sombre neutre,
// une seule couleur d'accent (bleu), des icônes au trait (12-icones.js), pas d'émoji, 44 px au moins pour tout ce qui se touche.
// - L'en-tête (sur toutes les pages de l'accueil) : le logo, « Atelier », l'étiquette du projet « Abtest » (il n'y a qu'un projet : pas
//   de menu), le bouton Réglages ; puis trois segments : Accueil, 3D (#aferme : ferme l'accueil, la vue 3D du modèle en cours), 2D (Planche).
// - La page d'accueil (#acorps) : la recherche (ouvre la liste, clavier ouvert), Nouveau (Dessin 2D, Scène 3D, Modèle 3D) et Importer
//   (la page d'envoi, LIEN_DESSIN), Reprendre (le modèle en cours puis les récents, 8 au plus), Projets (les trois îles), Collections
//   (Favoris, Récents, Mes créations, Scènes, Suggestions de Claude, ses dossiers, Nouveau dossier). En paysage : sur deux colonnes.
// - Les autres pages, chacune avec « ‹ Accueil » en haut à gauche : la liste « Mes modèles » (#apm, 13-accueil-liste.js), les scènes
//   (#aps), les réglages (#apr), les Suggestions de Claude (#apg : INSPIRATION, les visuels faits par son Claude).
// Elle s'ouvre au démarrage de l'appli (une fois par lancement : sessionStorage « atelier.accueil » ; pas après « tirer pour rafraîchir »,
// ni au retour de Planche, ni quand l'adresse vise un modèle : #m=…). Le bouton 🏠 de la vue 3D (ou la touche A) la rouvre ; Échap revient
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
// ACC.nouveau : les trois lignes de « Nouveau » ouvertes ; ACC.filtre, ACC.q, ACC.tri : la liste « Mes modèles » (13-accueil-liste.js)
const ACC = { premier: null, page: 'accueil', nouveau: false, filtre: 'tout', q: '', tri: 'nom' };
const PAGES_ACC = { accueil: '#acorps', liste: '#apm', scenes: '#aps', reglages: '#apr', suggestions: '#apg' };
// les noms des onglets d'avant le 03/12 (une île ouverte juste avant la mise à jour)
const ANCIENS_ACC = { atelier: 'accueil', modeles: 'liste' };
const accOuvert = () => !$('#accueil').hidden;
function ouvrirAccueil(page) {
  if (R.on || SC.on || CP.on) return;
  page = ANCIENS_ACC[page] || page;
  ACC.page = PAGES_ACC[page] ? page : 'accueil';
  if (ACC.page === 'accueil') ACC.nouveau = false;
  fermerListe();
  fermerPlus();
  $('#accueil').hidden = false;
  remplirAccueil();
  $(PAGES_ACC[ACC.page]).scrollTop = 0;
}
function fermerAccueil() {
  fermerTri();
  $('#accueil').hidden = true;
  taille();
  markDirty();
}
// aller quelque part depuis l'accueil (l'accueil se ferme d'abord)
const depuisAccueil = fn => () => {
  fermerAccueil();
  fn();
};
// une autre page de l'accueil (en haut de la page)
function allerPageAcc(page) {
  ACC.page = PAGES_ACC[page] ? page : 'accueil';
  if (ACC.page === 'accueil') ACC.nouveau = false;
  fermerTri();
  remplirAccueil();
  $(PAGES_ACC[ACC.page]).scrollTop = 0;
}
function remplirAccueil() {
  remplirHautAcc();
  for (const p in PAGES_ACC) $(PAGES_ACC[p]).hidden = p !== ACC.page;
  if (ACC.page === 'accueil') remplirMaison();
  else if (ACC.page === 'liste') remplirListeAcc();
  else if (ACC.page === 'scenes') remplirScenesAcc();
  else if (ACC.page === 'reglages') remplirReglagesAcc();
  else remplirSuggestions();
}
// après un changement (favori, statut, dossier, nom, suppression) : la page ouverte se refait, au même endroit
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
  fermerAccueil();
  if ((CHG.it || S.it) !== e.it) ouvrirModele(e.it, { recentrer: true });
}
const optionsEntree = e => (e.it ? ouvrirOptions(e.it) : optionsAilleurs(e));

// ---------------------------------------------------------------- l'en-tête
function remplirHautAcc() {
  const h = $('#ahaut');
  if (!h.firstChild) {
    const l1 = cree('div', 'al1');
    const logo = cree('span', 'alogo');
    logo.appendChild(ico('cube'));
    l1.appendChild(logo);
    l1.appendChild(cree('b', 'anom', 'Atelier'));
    // le projet : une simple étiquette (un seul projet pour l'instant, pas de menu qui ne ferait rien)
    const pr = cree('span', 'aprojet', 'Abtest');
    pr.title = 'Projet';
    l1.appendChild(pr);
    const rg = btnAcc('', () => allerPageAcc(ACC.page === 'reglages' ? 'accueil' : 'reglages'), ico('reglages'));
    rg.id = 'areglages';
    rg.setAttribute('aria-label', 'Réglages');
    l1.appendChild(rg);
    h.appendChild(l1);
    // Accueil à gauche, 3D au milieu, 2D à droite
    const n = cree('nav', 'asegs');
    n.setAttribute('aria-label', 'Aller à');
    const acc = btnAcc(
      'actif',
      () => (ACC.page === 'accueil' ? $('#acorps').scrollTo({ top: 0, behavior: 'smooth' }) : allerPageAcc('accueil')),
      ico('maison'),
      cree('span', '', 'Accueil')
    );
    acc.id = 'aaccueil';
    acc.setAttribute('aria-current', 'page');
    const d3 = btnAcc('', fermerAccueil, ico('cube'), cree('span', '', '3D'));
    d3.id = 'aferme';
    d3.setAttribute('aria-label', 'La vue 3D du modèle en cours');
    const d2 = btnAcc('', () => versPlanche(), ico('crayon'), cree('span', '', '2D'));
    d2.id = 'a2d';
    d2.setAttribute('aria-label', 'Dessin 2D (Planche)');
    n.append(acc, d3, d2);
    h.appendChild(n);
  }
  $('#areglages').classList.toggle('actif', ACC.page === 'reglages');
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
  // 2. Nouveau (trois lignes juste dessous) et Importer (la page d'envoi d'un dessin)
  const nv = cree('div', 'anv');
  const bn = btnAcc(
    'aprim',
    () => {
      ACC.nouveau = !ACC.nouveau;
      remplirMaison();
    },
    ico('plus'),
    cree('span', '', 'Nouveau'),
    ico('bas', 'apetit' + (ACC.nouveau ? ' tourne' : ''))
  );
  bn.id = 'anouveau';
  bn.setAttribute('aria-expanded', ACC.nouveau ? 'true' : 'false');
  const bi = lienAcc('agris', LIEN_DESSIN, ico('envoi'), cree('span', '', 'Importer'));
  bi.id = 'aimporter';
  bi.setAttribute('aria-label', 'Importer un dessin (page d’envoi)');
  nv.append(bn, bi);
  g.appendChild(nv);
  if (ACC.nouveau) {
    const m = cree('div', 'agroupe anvmenu');
    m.id = 'anvmenu';
    m.append(
      ligneAcc({
        ic: 'crayon',
        titre: 'Dessin 2D',
        sous: 'Planche, tes dessins sur le téléphone',
        fn: () => versPlanche(),
        id: 'anv2d'
      }),
      ligneAcc({
        ic: 'calques',
        titre: 'Scène 3D',
        sous: 'Une scène vide, pour réunir des modèles',
        fn: depuisAccueil(() => entrerScene(nouvelleScene().id)),
        id: 'anvscene'
      }),
      ligneAcc({
        ic: 'cube',
        titre: 'Modèle 3D',
        sous: 'Envoie un croquis, ton Claude le fabrique',
        lien: LIEN_DESSIN,
        id: 'anvmodele'
      })
    );
    g.appendChild(m);
  }
  // 3. Reprendre : le modèle en cours, puis les récents (8 au plus)
  sectionAcc(g, 'Reprendre', 'Tout voir', () => ouvrirListeAcc('recents'), 'atoutvoir');
  const rep = cree('div', 'arep');
  rep.id = 'areprendre';
  const it0 = CHG.it || S.it || ACC.premier || TOUS.find(i => !estSupprime(i));
  const L = [];
  if (it0) L.push(entreeDe(it0));
  for (const e of RG.recents.map(deRef)) {
    if (L.length >= 8) break;
    if (e.ici && (!e.it || e.it === it0 || estSupprime(e.it))) continue;
    L.push(e);
  }
  L.forEach((e, i) => rep.appendChild(carteReprendre(e, i === 0 && !!it0)));
  g.appendChild(rep);
  // 4. Projets : les trois îles (chaque île est une page à part)
  sectionAcc(d, 'Projets');
  const pj = cree('div', 'agroupe');
  pj.id = 'aprojets';
  for (const p of ['index.html', 'toit.html', 'ile.html']) {
    const n = nbModeles(p);
    const b = ligneAcc({
      ic: 'dossier',
      titre: PAGES_NOM[p],
      sous: p === PAGE ? 'Ouvert' : '',
      n: n === null ? null : n + ' modèle' + (n > 1 ? 's' : ''),
      fn: () => (p === PAGE ? ouvrirListeAcc('tout') : allerA(p, '', 'accueil:liste')),
      cls: p === PAGE ? 'ici' : ''
    });
    b.dataset.p = p;
    pj.appendChild(b);
  }
  d.appendChild(pj);
  // 5. Collections : favoris, récents, ses créations, scènes, suggestions de son Claude ; puis ses dossiers
  sectionAcc(d, 'Collections');
  const co = cree('div', 'agroupe');
  co.id = 'acollections';
  const col = (id, ic, titre, n, fn, cls) => {
    const b = ligneAcc({ ic, titre, n, fn, cls });
    b.dataset.c = id;
    co.appendChild(b);
  };
  col('fav', 'etoile', 'Favoris', RG.fav.length, () => ouvrirListeAcc('fav'));
  col('recents', 'horloge', 'Récents', RG.recents.length, () => ouvrirListeAcc('recents'));
  const miens = TOUS.filter(i => i.groupe === MIENS && !estSupprime(i)).length;
  if (miens) col('miens', 'crayon', 'Mes créations', miens, () => ouvrirListeAcc('miens'));
  col('scenes', 'calques', 'Scènes', scenesIci().length, () => allerPageAcc('scenes'));
  col(
    'suggestions',
    'etincelle',
    'Suggestions de Claude',
    INSPIRATION.length,
    () => allerPageAcc('suggestions'),
    'violet'
  );
  d.appendChild(co);
  const ds = cree('div', 'agroupe');
  ds.id = 'adossiers';
  for (const x of RG.dossiers) {
    const b = ligneAcc({
      ic: 'dossier',
      titre: x.nom,
      n: x.m.length,
      fn: () => ouvrirListeAcc('d:' + x.id),
      long: () => optionsDossier(x)
    });
    b.dataset.c = 'd:' + x.id;
    ds.appendChild(b);
  }
  const nd = ligneAcc({
    ic: 'plus',
    titre: 'Nouveau dossier',
    fn: () => creerDossierPuis(x => ouvrirListeAcc('d:' + x.id)),
    cls: 'ajout'
  });
  nd.id = 'anvdossier';
  ds.appendChild(nd);
  d.appendChild(ds);
  c.scrollTop = st;
}
// une carte de « Reprendre » : la vignette, le nom, l'île et le statut ; toucher l'ouvre en 3D, ⋯ ou l'appui long : ses options
function carteReprendre(e, encours) {
  const w = cree('div', 'acarte' + (encours ? ' ouvert' : ''));
  w.dataset.r = e.r;
  const b = btnAcc('acmain', () => ouvrirDepuisAcc(e));
  b.setAttribute('aria-label', 'Ouvrir ' + e.n + ' en 3D');
  b.appendChild(imgVignette(e.r, e.it ? e.it.groupe : ''));
  if (encours) b.appendChild(cree('span', 'abadge', 'Ouvert'));
  b.appendChild(cree('b', '', e.n));
  const m = cree('span', 'acmeta');
  m.appendChild(cree('span', 'ail', PAGES_NOM[e.page] || e.page));
  const p = pastille(RG.statut[e.r]);
  if (p) m.appendChild(p);
  b.appendChild(m);
  appuiLong(b, () => optionsEntree(e));
  const o = btnAcc('aopt', () => optionsEntree(e), ico('points'));
  o.setAttribute('aria-label', 'Options de ' + e.n);
  w.append(b, o);
  return w;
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
    cls: 'sccarte'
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
    '<b>Comment ça marche</b><ol><li>Dessine sur papier, ou dans Planche (2D) : tes dessins restent sur le téléphone.</li><li>Envoie la photo (Importer) ou, dans Planche, « Envoyer à Frédéric », et dis à ton Claude quoi en faire.</li><li>Il fabrique le modèle 3D en code. Tu le vois ici dès qu’il l’a publié. Il n’entre dans le jeu que si Frédéric le décide.</li></ol>';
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
$('#baccueil').addEventListener('click', () => ouvrirAccueil());
