// La liste « Mes modèles » de l'accueil (#apm, maquette « Accueil-pro-3 » de Frédéric, le 03/12), façon gestionnaire de fichiers :
// « ‹ Accueil », le fil « Abtest › Île céleste » (ou le nom de la collection) et le nombre d'éléments ; la recherche, le tri (Nom, Récents,
// Statut) et la bascule liste / vignettes (la liste au départ : LST.vueA, gardée dans « atelier.liste ») ; les filtres (Tout, Favoris,
// Récents, Mes créations, statuts, origines) ; la liste d'un projet (« p:<id> ») : ses modèles, dessins et scènes ; l'en-tête du tableau (NOM, ORIGINE, STATUT) ;
// puis une ligne par modèle : sa vignette,
// son nom, son type (le groupe du catalogue) et ses triangles (VIGS_DEPOT), la pastille de son statut, ⋯ (ou l'appui long) pour ses options.
// Pas de colonne « Modifié » : on ne connaît pas la vraie date de modification d'un modèle (la date d'une vignette n'est pas la sienne).
// Avec une recherche, sous « Tout » : aussi les scènes et les dessins (dessin/images/) dont le nom correspond. Une seule île à la fois
// (chaque île est une page à part). Ses lignes servent aussi à la liste de la page 3D (12-page3d.js) ; la liste plein écran d'avant
// (11-liste.js) ne sert plus qu'à choisir un modèle pour une scène (LST.choisir).
// « Mon ordre » : par catégories du catalogue, dans l'ordre rangé avec « Organiser » (12-organiser.js)
const TRIS = [
  ['nom', 'Nom'],
  ['recents', 'Récents'],
  ['statut', 'Statut'],
  ['ordre', 'Mon ordre']
];
const ORDRE_STATUT = { idee: 0, cours: 1, retoucher: 2, valide: 3 };
// pour chercher sans tenir compte des accents ni des majuscules
const sansAccent = t =>
  String(t || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
// ouvrir la liste sur un filtre (« tout », « fav », « recents », « miens », « s:<statut> », « p:<projet> ») ; clavier : la recherche
// prend le clavier tout de suite (dans le même toucher, pour que le téléphone l'ouvre)
function ouvrirListeAcc(filtre, clavier) {
  ACC.filtre = filtre || 'tout';
  ACC.q = '';
  ACC.tri = ACC.filtre === 'recents' ? 'recents' : ACC.tri === 'ordre' ? 'ordre' : 'nom';
  if (accOuvert()) allerPageAcc('liste');
  else ouvrirAccueil('liste');
  if (clavier) {
    try {
      $('#achercher').focus();
    } catch (_) {}
  }
}
// le squelette de la page (une fois) : la recherche n'est jamais refaite, pour garder le clavier pendant qu'on écrit
function squeletteListeAcc() {
  const c = $('#apm');
  if (c.firstChild) return;
  const bar = cree('div', 'apbar');
  bar.appendChild(boutonRetour());
  const fil = cree('div', 'afil');
  fil.id = 'afil';
  bar.appendChild(fil);
  // « Organiser » : l'ordre des catégories (le tri passe à « Mon ordre ») ; « Terminé » en sort
  const org = btnAcc('aorgbtn', () => {
    ACC.org = ACC.org === 'liste' ? '' : 'liste';
    ACC.tri = 'ordre';
    remplirLignesAcc();
  });
  org.id = 'aorganiser';
  bar.appendChild(org);
  const colle = cree('div', 'alcolle');
  const outils = cree('div', 'aoutils');
  const champ = cree('label', 'achamp');
  const ch = cree('input');
  ch.id = 'achercher';
  ch.type = 'search';
  ch.placeholder = 'Rechercher';
  ch.autocomplete = 'off';
  ch.setAttribute('autocapitalize', 'off');
  ch.setAttribute('enterkeyhint', 'search');
  ch.setAttribute('aria-label', 'Rechercher');
  ch.addEventListener('input', () => {
    ACC.q = ch.value;
    remplirLignesAcc();
  });
  ch.addEventListener('keydown', e => {
    if (e.key === 'Enter') ch.blur();
  });
  champ.append(ico('loupe'), ch);
  const tri = btnAcc('aoutil', ouvrirTri, ico('tri'), cree('span', 'atrinom', 'Nom'));
  tri.id = 'atri';
  tri.setAttribute('aria-haspopup', 'menu');
  const vue = btnAcc('aoutil carre', () => {
    LST.vueA = LST.vueA === 'grille' ? 'liste' : 'grille';
    sauverLST();
    remplirLignesAcc();
  });
  vue.id = 'avue';
  outils.append(champ, tri, vue);
  const f = cree('div', 'achips');
  f.id = 'afiltres';
  f.setAttribute('role', 'group');
  f.setAttribute('aria-label', 'Filtres');
  const tete = cree('div', 'atable');
  tete.setAttribute('aria-hidden', 'true');
  tete.append(cree('span', '', 'Nom'), cree('span', 'aorcol', 'Origine'), cree('span', '', 'Statut'));
  colle.append(outils, f, tete);
  const corps = cree('div', 'alignes');
  corps.id = 'alignes';
  c.append(bar, colle, corps);
}
function remplirListeAcc() {
  squeletteListeAcc();
  // « ‹ » ramène à l'onglet d'où l'on vient
  $('#apm .aretour').replaceWith(boutonRetour());
  const ch = $('#achercher');
  if (ch.value !== ACC.q) ch.value = ACC.q;
  remplirLignesAcc();
}
// les filtres : une puce chacun (sans émoji : un point de couleur pour un statut)
function remplirChipsAcc() {
  // un projet supprimé entre-temps : la liste de l'île
  if (ACC.filtre.startsWith('p:') && !projetDe(ACC.filtre.slice(2))) ACC.filtre = 'tout';
  const f = $('#afiltres'),
    sl = f.scrollLeft;
  f.innerHTML = '';
  const L = [['tout', 'Tout']];
  L.push(['fav', 'Favoris', RG.fav.length, 'etoile']);
  L.push(['recents', 'Récents', 0, 'horloge']);
  if (TOUS.some(i => i.groupe === MIENS)) L.push(['miens', 'Mes créations', 0, 'crayon']);
  for (const [s, nom, coul] of STATUTS) {
    const n = Object.values(RG.statut).filter(v => v === s).length;
    if (n) L.push(['s:' + s, nom, n, null, coul]);
  }
  // les trois origines (12-origine.js), chacune avec son icône de sa couleur
  for (const o in ORIGINES) L.push(['o:' + o, ORIGINES[o].nom, 0, ORIGINES[o].ic, null, ORIGINES[o].coul]);
  // la liste d'un projet : pas de filtres (le projet est lui-même le filtre)
  f.hidden = ACC.filtre.startsWith('p:');
  if (f.hidden) return;
  if (!L.some(q => q[0] === ACC.filtre)) ACC.filtre = 'tout';
  for (const [id, nom, n, ic, coul, cic] of L) {
    const b = btnAcc(
      (ACC.filtre === id ? 'actif' : '') + (cic ? ' achipo' : ''),
      () => {
        ACC.filtre = id;
        remplirLignesAcc();
      },
      ic ? ico(ic) : null,
      coul ? cree('i', 'apoint') : null,
      cree('span', '', nom),
      n ? cree('span', 'anbp', String(n)) : null
    );
    if (coul) b.style.setProperty('--st', coul);
    if (cic) b.style.setProperty('--ori', cic);
    b.dataset.f = id;
    b.setAttribute('aria-pressed', ACC.filtre === id ? 'true' : 'false');
    f.appendChild(b);
  }
  f.scrollLeft = sl;
  requestAnimationFrame(() => {
    const on = f.querySelector('button.actif');
    if (on && (on.offsetLeft < f.scrollLeft || on.offsetLeft + on.offsetWidth > f.scrollLeft + f.clientWidth))
      f.scrollLeft = on.offsetLeft - 8;
  });
}
// le nom d'un filtre, pour le fil
function nomFiltre(f) {
  if (f === 'fav') return 'Favoris';
  if (f === 'recents') return 'Récents';
  if (f === 'miens') return 'Mes créations';
  if (f.startsWith('s:')) return (STATUTS.find(x => x[0] === f.slice(2)) || [0, 'Statut'])[1];
  if (f.startsWith('p:')) return (projetDe(f.slice(2)) || { nom: 'Projet' }).nom;
  if (f.startsWith('o:')) return (ORIGINES[f.slice(2)] || { nom: 'Origine' }).nom;
  return PAGES_NOM[PAGE];
}
// les modèles du filtre, sans ceux supprimés (ou disparus) de cette île, cherchés puis triés
function entreesAcc() {
  const f = ACC.filtre;
  let L = [];
  // (les modèles sortis de la Bibliothèque, 11-tri.js : seulement quand on les cherche)
  const la = TOUS.filter(i => ACC.q.trim() || !estSorti(refM(i)));
  if (f === 'tout') L = la.map(entreeDe);
  else if (f === 'miens') L = la.filter(i => i.groupe === MIENS).map(entreeDe);
  else if (f === 'fav') L = RG.fav.map(deRef);
  else if (f === 'recents') L = RG.recents.map(deRef);
  else if (f.startsWith('s:'))
    L = Object.keys(RG.statut)
      .filter(r => RG.statut[r] === f.slice(2))
      .map(deRef);
  else if (f.startsWith('p:')) {
    const p = projetDe(f.slice(2));
    L = p ? p.m.map(entreeProjet).filter(Boolean) : [];
  } else if (f.startsWith('o:')) {
    // par origine : les modèles de l'île, les dessins de Planche, les scènes de l'île et les dessins envoyés dont le parcours passe par
    // elle (12-origine.js)
    const o = f.slice(2);
    L = la.map(entreeDe).concat(
      (PL.items || []).map(d => entreeProjet('d:' + d.id)),
      scenesIci().map(s => entreeProjet('s:' + s.id)),
      (IMAGES_DEPOT || []).map(p => ({ r: 'i:' + p, p, n: nomDessin(p) }))
    );
    L = L.filter(e => e && parcoursDe(e).some(x => x.o === o));
  }
  L = L.filter(e => !(e.ici && e.it !== undefined && (!e.it || estSupprime(e.it))));
  const q = sansAccent(ACC.q).trim();
  if (q)
    L = L.filter(e =>
      sansAccent(e.n + ' ' + e.id + ' ' + (e.it ? e.it.groupe : '') + ' ' + (PAGES_NOM[e.page] || '')).includes(q)
    );
  const nom = (a, b) => a.n.localeCompare(b.n, 'fr', { sensitivity: 'base', numeric: true });
  let rang = () => 0;
  if (ACC.tri === 'recents')
    rang = e => {
      const i = RG.recents.indexOf(e.r);
      return i < 0 ? 1e6 : i;
    };
  else if (ACC.tri === 'statut') rang = e => (RG.statut[e.r] in ORDRE_STATUT ? ORDRE_STATUT[RG.statut[e.r]] : 9);
  return L.sort((a, b) => rang(a) - rang(b) || nom(a, b));
}
function remplirLignesAcc() {
  remplirChipsAcc();
  const c = $('#alignes'),
    grille = LST.vueA === 'grille';
  c.innerHTML = '';
  c.classList.toggle('grille', grille);
  $('#apm').classList.toggle('grille', grille);
  const vue = $('#avue');
  vue.innerHTML = '';
  vue.appendChild(ico(grille ? 'liste' : 'grille'));
  vue.setAttribute('aria-label', grille ? 'Voir en liste' : 'Voir en vignettes');
  $('#atri .atrinom').textContent = (TRIS.find(t => t[0] === ACC.tri) || TRIS[0])[1];
  const org = $('#aorganiser');
  org.textContent = ACC.org === 'liste' ? 'Terminé' : 'Organiser';
  org.classList.toggle('actif', ACC.org === 'liste');
  org.setAttribute('aria-pressed', ACC.org === 'liste' ? 'true' : 'false');
  $('#apm').classList.toggle('organise', ACC.org === 'liste');
  const L = entreesAcc();
  if (ACC.tri === 'ordre') lignesParCategorie(c, L);
  else for (const e of L) c.appendChild(ligneListe(e));
  let n = L.length;
  // avec une recherche, sous « Tout » : les scènes et les dessins qui correspondent
  const q = sansAccent(ACC.q).trim();
  if (q && ACC.filtre === 'tout') {
    for (const s of SCST.l.filter(s => sansAccent(s.nom).includes(q))) {
      c.appendChild(ligneSceneAcc(s));
      n++;
    }
    for (const p of (IMAGES_DEPOT || []).filter(p => sansAccent(nomDessin(p)).includes(q)).slice(0, 30)) {
      c.appendChild(ligneDessinAcc(p));
      n++;
    }
  }
  if (!n) {
    const f = ACC.filtre;
    const vide = q
      ? 'Rien ne correspond à « ' + ACC.q.trim() + ' » ici.'
      : f === 'fav'
        ? 'Pas encore de favori. Touche ⋯ à côté d’un modèle, puis « Ajouter aux favoris ».'
        : f === 'recents'
          ? 'Les modèles que tu ouvres viendront ici.'
          : f.startsWith('p:')
            ? 'Ce projet est vide. Touche ⋯ à côté d’un modèle, d’un dessin ou d’une scène, puis « Ajouter au projet… ».'
            : 'Aucun modèle ici.';
    c.appendChild(cree('p', 'avide', vide));
  }
  // le fil : Abtest › l'île (ou la collection, ou le projet), le nombre d'éléments ; un projet a ses options
  const fil = $('#afil');
  fil.innerHTML = '';
  const t = cree('span', 'afilt');
  t.appendChild(cree('span', 'ap', 'Abtest'));
  t.appendChild(cree('span', 'ap', '›'));
  t.appendChild(cree('b', '', nomFiltre(ACC.filtre)));
  fil.appendChild(t);
  fil.appendChild(cree('span', 'anb', n + ' élément' + (n > 1 ? 's' : '')));
  if (ACC.filtre.startsWith('p:')) {
    const p = projetDe(ACC.filtre.slice(2));
    const o = btnAcc('aopt', () => optionsProjet(p), ico('points'));
    o.id = 'aprojetopt';
    o.setAttribute('aria-label', 'Options du projet');
    fil.appendChild(o);
  }
}
// une ligne : la vignette, le nom (un crayon devant ce que le dessinateur a changé, une étoile après un favori), son type et ses triangles,
// la pastille du statut ; ⋯ (ou l'appui long) pour ses options
// ouvrir : ce que fait le toucher (la page 3D charge le modèle sans quitter la page : 12-page3d.js)
function ligneModeleAcc(e, ouvrir) {
  const it = e.it,
    l = cree('div', 'alig' + (it && (CHG.it || S.it) === it ? ' courant' : ''));
  l.dataset.r = e.r;
  const b = btnAcc('amod', ouvrir || (() => ouvrirDepuisAcc(e)));
  b.appendChild(imgVignette(e.r, it ? it.groupe : ''));
  const tx = cree('span', 'atx');
  const nm = cree('span', 'anm');
  if (it && estPropo(it)) {
    const p = ico('crayon', 'apropo');
    nm.appendChild(p);
  }
  nm.appendChild(cree('b', '', e.n));
  if (RG.fav.includes(e.r)) nm.appendChild(ico('etoile', 'afav'));
  tx.appendChild(nm);
  const v = VIGS_DEPOT[e.r];
  const meta = [e.ici ? typeDe(it.groupe) : PAGES_NOM[e.page] || e.page];
  if (v && v[0]) meta.push(nb(v[0]) + ' triangles');
  tx.appendChild(cree('span', 'ameta', meta.join(' · ')));
  b.appendChild(tx);
  b.appendChild(colOrigine(e));
  const st = cree('span', 'acst');
  const p = pastille(RG.statut[e.r]);
  if (p) st.appendChild(p);
  b.appendChild(st);
  appuiLong(b, () => optionsEntree(e));
  const o = btnAcc('aopt', () => optionsEntree(e), ico('points'));
  o.setAttribute('aria-label', 'Options de ' + e.n);
  l.append(b, o);
  return l;
}
// une scène trouvée par la recherche : elle s'ouvre en scène (sur son île)
function ligneSceneAcc(s) {
  const pg = s.page || 'index.html',
    ici = pg === PAGE,
    l = cree('div', 'alig autre');
  const b = btnAcc('amod', () => (ici ? depuisAccueil(() => entrerScene(s.id))() : allerA(pg, '', 'scene:' + s.id)));
  b.appendChild(imgVignette(s.items.length ? pg + '|' + s.items[0].m : '', ''));
  const tx = cree('span', 'atx');
  const nm = cree('span', 'anm');
  nm.appendChild(cree('b', '', s.nom));
  tx.appendChild(nm);
  tx.appendChild(
    cree(
      'span',
      'ameta',
      'Scène · ' +
        s.items.length +
        ' modèle' +
        (s.items.length > 1 ? 's' : '') +
        (ici ? '' : ' · ' + (PAGES_NOM[pg] || pg))
    )
  );
  b.append(tx, colOrigine({ s }), cree('span', 'acst'));
  appuiLong(b, () => optionsChose('s:' + s.id, s.nom));
  const o = btnAcc('aopt', () => optionsChose('s:' + s.id, s.nom), ico('points'));
  o.setAttribute('aria-label', 'Options de ' + s.nom);
  l.dataset.r = 's:' + s.id;
  l.append(b, o);
  return l;
}
// un dessin de Planche (dans un projet) : il s'ouvre dans Planche ; ⋯ ses options
function ligneDessinPlancheAcc(e) {
  const l = cree('div', 'alig autre');
  l.dataset.r = e.r;
  const b = btnAcc('amod', () => ouvrirChose(e.r));
  b.appendChild(imgPlanche(e.d));
  const tx = cree('span', 'atx');
  const nm = cree('span', 'anm');
  nm.appendChild(cree('b', '', e.n));
  tx.appendChild(nm);
  tx.appendChild(cree('span', 'ameta', 'Dessin 2D' + (e.d ? '' : ' · pas sur ce téléphone')));
  b.append(tx, colOrigine(e), cree('span', 'acst'));
  appuiLong(b, () => optionsChose(e.r, e.n));
  const o = btnAcc('aopt', () => optionsChose(e.r, e.n), ico('points'));
  o.setAttribute('aria-label', 'Options de ' + e.n);
  l.append(b, o);
  return l;
}
// la colonne ORIGINE : l'icône de l'origine (et son mot, en paysage : le style le montre)
function colOrigine(e) {
  const c = cree('span', 'acor');
  c.appendChild(marqueOrigine(origineDe(e), true));
  return c;
}
// la ligne d'une chose de la liste : un dessin de Planche, une scène, un dessin envoyé, un modèle
const ligneListe = e =>
  e.f
    ? ligneFiche(e)
    : e.d !== undefined
    ? ligneDessinPlancheAcc(e)
    : e.s
      ? ligneSceneAcc(e.s)
      : e.p
        ? ligneDessinAcc(e.p)
        : ligneModeleAcc(e);
// une chose d'un projet : un modèle (deRef), un dessin de Planche ({ r, n, d }) ou une scène ({ r, n, s }) ; null si la scène n'existe plus
function entreeProjet(r) {
  if (r.includes('|')) return deRef(r);
  const id = r.slice(2);
  // une fiche en attente (étape 5, 12-nouveau.js)
  if (r.startsWith('f:')) {
    const f = ficheDe(id);
    return f ? entreeFiche(f) : null;
  }
  if (r.startsWith('d:')) {
    const d = dessinPlanche(id);
    return { r, id, n: d ? d.titre : RG.noms[r] || 'Dessin', d };
  }
  const s = SCST.l.find(x => x.id === id);
  return s ? { r, id, n: s.nom, s } : null;
}
// un dessin trouvé par la recherche (dessin/images/) : il s'ouvre tel quel
function ligneDessinAcc(p) {
  const l = cree('div', 'alig autre');
  const a = lienAcc('amod', p);
  const w = cree('span', 'vigw');
  const im = cree('img', 'vig');
  im.src = p;
  im.alt = '';
  im.loading = 'lazy';
  im.decoding = 'async';
  w.appendChild(im);
  a.appendChild(w);
  const tx = cree('span', 'atx');
  const nm = cree('span', 'anm');
  nm.appendChild(cree('b', '', nomDessin(p)));
  tx.appendChild(nm);
  tx.appendChild(cree('span', 'ameta', 'Dessin envoyé · ' + p.split('/').slice(-2, -1)[0]));
  a.append(tx, colOrigine({ p }), cree('span', 'acst'));
  l.append(a, cree('span', 'aopt vide'));
  return l;
}
// le tri : un petit menu sous le bouton (Nom, Récents, Statut)
function fermerTri() {
  const m = $('#atrimenu');
  if (m) m.remove();
  const f = $('#atrifond');
  if (f) f.remove();
}
function ouvrirTri() {
  if ($('#atrimenu')) return fermerTri();
  const fond = cree('div', 'amfond');
  fond.id = 'atrifond';
  fond.addEventListener('click', fermerTri);
  const m = cree('div', 'amenu');
  m.id = 'atrimenu';
  m.setAttribute('role', 'menu');
  m.appendChild(cree('div', 'amt', 'Trier par'));
  for (const [k, nom] of TRIS) {
    const b = btnAcc(
      ACC.tri === k ? 'actif' : '',
      () => {
        ACC.tri = k;
        fermerTri();
        remplirLignesAcc();
      },
      cree('span', '', nom),
      ACC.tri === k ? ico('coche') : null
    );
    b.dataset.t = k;
    b.setAttribute('role', 'menuitemradio');
    b.setAttribute('aria-checked', ACC.tri === k ? 'true' : 'false');
    m.appendChild(b);
  }
  $('#accueil').append(fond, m);
  const r = $('#atri').getBoundingClientRect();
  m.style.top = Math.round(r.bottom + 6) + 'px';
  m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
}
