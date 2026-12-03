// La liste plein écran des modèles (défile au doigt) et le passage au modèle précédent / suivant. Depuis le 03/12 (étape 3 de l'Atelier
// pro), la liste des modèles est sur la page 3D (12-page3d.js) : la liste plein écran ne sert plus qu'à choisir un modèle pour une scène.
// Rangement (11-ranger.js) : en haut, des filtres (Tout, ⭐ Favoris, 🕘 Récents, ✏️ Mes créations, statuts, projets, + Projet),
// et le bouton ▦ / ☰ (vignettes en grille, ou liste serrée). Chaque modèle a son bouton ⋯ (et l'appui long) pour ses options (11-options.js).
// Les modèles supprimés par le dessinateur n'y sont plus. Un modèle rangé depuis une autre page (favori, projet) s'ouvre sur sa page.
// LST.choisir : la liste sert à choisir un modèle (ajouter à une scène, 12-scenes.js) au lieu de l'ouvrir.
// vueA : l'affichage de la liste « Mes modèles » de l'accueil (13-accueil-liste.js), en liste au départ
const LST = { filtre: 'tout', vue: 'grille', vueA: 'liste', choisir: null };
try {
  Object.assign(LST, JSON.parse(localStorage.getItem('atelier.liste') || '{}'));
} catch (_) {}
LST.choisir = null;
// un filtre « dossier » d'avant le 03/12 : le dossier est devenu un projet (« d:d3 » → « p:p3 », 11-ranger.js)
if (/^d:d/.test(LST.filtre)) LST.filtre = 'p:p' + LST.filtre.slice(3);
function sauverLST() {
  try {
    localStorage.setItem('atelier.liste', JSON.stringify({ filtre: LST.filtre, vue: LST.vue, vueA: LST.vueA }));
  } catch (_) {}
}
// depuis le 03/12 (étape 3), la liste plein écran ne sert plus qu'à choisir un modèle pour une scène : la liste est sur la page 3D
// (12-page3d.js) ; sans choix à faire, on y ouvre la recherche
function ouvrirListe(choisir) {
  if (typeof choisir !== 'function') return ouvrirRecherche3();
  LST.choisir = choisir;
  $('#liste').hidden = false;
  $('#liste').classList.toggle('choisir', !!LST.choisir);
  remplirListe($('#chercher').value);
  const c = $('#lcorps'),
    on = c.querySelector('button.on');
  if (on) c.scrollTop += on.getBoundingClientRect().top - c.getBoundingClientRect().top - 90;
}
function fermerListe() {
  $('#liste').hidden = true;
  LST.choisir = null;
  $('#liste').classList.remove('choisir');
}
// aller sur une autre île (Île céleste, Dernier Toit, L'Île des Cinq), éventuellement à un modèle (hash « m=… ») ; ouvrir : ce que la page
// ouvre en arrivant (« liste », « accueil:<page> », « scene:<id> » : 13-demarrage.js). Un voile au nom de l'île couvre l'écran
// pendant le chargement (la page d'avant reste figée sinon).
function allerA(page, hash, ouvrir) {
  try {
    sessionStorage.setItem('atelier.ouvrir', ouvrir || '');
  } catch (_) {}
  const v = $('#voyage');
  v.querySelector('b').textContent = PAGES_NOM[page] || page;
  v.hidden = false;
  requestAnimationFrame(() =>
    setTimeout(() => {
      location.href = page + (hash ? '#' + hash : '');
    }, 0)
  );
}
// au retour en arrière (la page revient telle quelle) : plus de voile
window.addEventListener('pageshow', () => ($('#voyage').hidden = true));
// les onglets des îles en haut de la liste (depuis l'étape 3 du 03/12, elle ne sert plus qu'à choisir un modèle pour une scène)
for (const a of $$('#onglets a'))
  a.addEventListener('click', e => {
    e.preventDefault();
    if (a.classList.contains('on')) return;
    const p = (a.getAttribute('href') || '').replace('./', '') || 'index.html';
    allerA(p, '', '');
  });
// ouvrir un modèle : un gros modèle (plus de 150 ms à fabriquer, mesuré par dessin/vignettes.js, ou pas encore mesuré) montre d'abord
// sa vignette et « Préparation du modèle… » (sa fabrication bloque l'écran un instant : le voile s'affiche avant). CHG.it : le modèle en route.
const CHG = { it: null, n: 0, faits: new Set() };
function ouvrirModele(it, opts, apres) {
  const ms = tempsFabrique(refM(it)),
    n = ++CHG.n;
  const fin = () => {
    if (apres) apres();
  };
  if ((ms >= 0 && ms < 150) || CHG.faits.has(it.id) || !renderer) {
    CHG.it = null;
    try {
      afficher(it, opts);
    } catch (e) {
      erreurs.push(String(e.message));
    }
    CHG.faits.add(it.id);
    return fin();
  }
  CHG.it = it;
  // la page 3D suit déjà le modèle en route (sa tuile, sa ligne)
  suivre3(it);
  const ch = $('#charge'),
    im = ch.querySelector('img'),
    d = vignetteDe(refM(it));
  ch.querySelector('b').textContent = it.n;
  im.src = d || 'data:,';
  im.style.visibility = d ? '' : 'hidden';
  ch.hidden = false;
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      setTimeout(() => {
        if (n !== CHG.n) return;
        try {
          afficher(it, opts);
        } catch (e) {
          erreurs.push(String(e.message));
        }
        CHG.faits.add(it.id);
        CHG.it = null;
        ch.hidden = true;
        fin();
      }, 0)
    )
  );
}
function ouvrirEntree(e) {
  if (LST.choisir) {
    if (e.ici && e.it) {
      const f = LST.choisir;
      fermerListe();
      f(e.it);
    }
    return;
  }
  if (!e.ici) return allerA(e.page, 'm=' + encodeURIComponent(e.id));
  if (!e.it) return;
  fermerListe();
  if (accOuvert()) fermerAccueil();
  ouvrirModele(e.it, { recentrer: true });
}
const MIENS = 'Propositions : nouveaux modèles';
// les filtres en haut de la liste
function filtres() {
  const L = [['tout', 'Tout']];
  L.push(['fav', '⭐ Favoris' + (RG.fav.length ? ' ' + RG.fav.length : '')]);
  L.push(['recents', '🕘 Récents']);
  if (TOUS.some(i => i.groupe === MIENS)) L.push(['miens', '✏️ Mes créations']);
  for (const [s, nom] of STATUTS) {
    const n = Object.values(RG.statut).filter(v => v === s).length;
    if (n) L.push(['s:' + s, nom + ' ' + n]);
  }
  for (const p of RG.projets) L.push(['p:' + p.id, p.nom + ' ' + p.m.filter(r => r.includes('|')).length]);
  return L;
}
function remplirFiltres() {
  const f = $('#lfiltres');
  f.innerHTML = '';
  const L = filtres();
  if (!L.some(q => q[0] === LST.filtre)) LST.filtre = 'tout';
  for (const [id, nom] of L) {
    const b = bouton(nom, LST.filtre === id, () => {
      LST.filtre = id;
      sauverLST();
      remplirListe($('#chercher').value);
    });
    b.dataset.f = id;
    if (id.startsWith('p:')) appuiLong(b, () => optionsProjet(projetDe(id.slice(2))));
    f.appendChild(b);
  }
  const plus = bouton(
    '＋ Projet',
    false,
    () => creerProjetPuis(p => ((LST.filtre = 'p:' + p.id), sauverLST(), remplirListe(''))),
    'ajout'
  );
  if (!LST.choisir) f.appendChild(plus);
  requestAnimationFrame(() => {
    const on = f.querySelector('button.on');
    if (on && (on.offsetLeft < f.scrollLeft || on.offsetLeft + on.offsetWidth > f.scrollLeft + f.clientWidth))
      f.scrollLeft = on.offsetLeft - 8;
  });
  $('#lvue').textContent = LST.vue === 'grille' ? '☰' : '▦';
  $('#lvue').setAttribute('aria-label', LST.vue === 'grille' ? 'Voir en liste' : 'Voir en vignettes');
}
// une ligne de la liste : la vignette et le nom (✏️ devant les propositions ; ⭐ et le statut en pastilles), puis ⋯
function ligneModele(e) {
  const l = cree('div', 'ligne'),
    it = e.it;
  const b = bouton('', !!it && S.it === it && !LST.choisir, () => ouvrirEntree(e), 'mod');
  b.appendChild(imgVignette(e.r, it ? it.groupe : ''));
  b.appendChild(cree('span', 'nm', (it && estPropo(it) ? '✏️ ' : '') + e.n));
  if (RG.fav.includes(e.r)) b.dataset.fav = '1';
  const st = RG.statut[e.r];
  if (st) b.dataset.st = st;
  if (!e.ici) {
    b.appendChild(cree('span', 'pg', PAGES_NOM[e.page] || e.page));
    if (LST.choisir) b.disabled = true;
  }
  l.appendChild(b);
  if (!LST.choisir) {
    appuiLong(b, () => (it ? ouvrirOptions(it) : optionsAilleurs(e)));
    const o = bouton('⋯', false, () => (it ? ouvrirOptions(it) : optionsAilleurs(e)), 'opt');
    o.setAttribute('aria-label', 'Options de ' + e.n);
    l.appendChild(o);
  }
  return l;
}
const entreeDe = it => ({ r: refM(it), page: PAGE, id: it.id, it, n: it.n, ici: true });
function remplirListe(q) {
  remplirFiltres();
  q = (q || '').trim().toLowerCase();
  const c = $('#lcorps');
  c.innerHTML = '';
  c.classList.toggle('grille', LST.vue === 'grille');
  let n = 0;
  const va = e =>
    !q ||
    (e.n + ' ' + e.id + ' ' + (e.it ? e.it.groupe : '') + ' ' + (PAGES_NOM[e.page] || '')).toLowerCase().includes(q);
  const bloc = (titre, L, vide) => {
    const its = L.filter(e => !(e.it && estSupprime(e.it)) && va(e));
    if (!its.length && !vide) return;
    const h = cree('h3', '', titre + (its.length ? ' (' + its.length + ')' : ''));
    c.appendChild(h);
    if (!its.length) {
      c.appendChild(cree('div', 'vide', vide));
      return;
    }
    const w = cree('div', 'items');
    for (const e of its) {
      n++;
      w.appendChild(ligneModele(e));
    }
    c.appendChild(w);
  };
  const f = LST.filtre;
  if (f === 'tout') for (const g of CAT.groupes) bloc(g.nom, g.items.map(entreeDe));
  else if (f === 'miens')
    bloc('Mes créations', TOUS.filter(i => i.groupe === MIENS).map(entreeDe), 'Aucune création sur cette page.');
  else if (f === 'fav')
    bloc('⭐ Favoris', RG.fav.map(deRef), q ? '' : 'Pas encore de favori. Touche ⋯ à côté d’un modèle, puis ⭐.');
  else if (f === 'recents')
    bloc('🕘 Récents', RG.recents.map(deRef), q ? '' : 'Les modèles que tu ouvres viendront ici.');
  else if (f.startsWith('s:')) {
    const s = STATUTS.find(x => x[0] === f.slice(2));
    bloc(
      s ? s[1] : 'Statut',
      Object.keys(RG.statut)
        .filter(r => RG.statut[r] === f.slice(2))
        .map(deRef)
    );
  } else if (f.startsWith('p:')) {
    // un projet : ses modèles (de toutes les îles ; ses dessins et ses scènes sont dans la liste du projet, sur l'accueil)
    const p = projetDe(f.slice(2));
    if (p) {
      const t = cree('div', 'dtete');
      t.appendChild(cree('b', '', p.nom));
      if (!LST.choisir) t.appendChild(bouton('⋯ Projet', false, () => optionsProjet(p)));
      c.appendChild(t);
      bloc(
        'Dans ce projet',
        p.m.filter(r => r.includes('|')).map(deRef),
        q ? '' : 'Pas encore de modèle dans ce projet. Touche ⋯ à côté d’un modèle, puis « Ajouter au projet… ».'
      );
    }
  }
  if (!n && !c.querySelector('.vide')) c.appendChild(cree('div', 'vide', 'Aucun modèle ne correspond.'));
  // les vignettes qui manquent (dans « Tout », sur cette page)
  if (f === 'tout' && !q && !LST.choisir) {
    const manque = TOUS.filter(i => !estSupprime(i) && !vignetteDe(refM(i))).length;
    if (manque) {
      const b = bouton('🖼 Créer les vignettes qui manquent (' + manque + ')', false, () => lancerVignettes(), 'large');
      b.id = 'bvigs';
      c.appendChild(b);
    }
  }
}
function lancerVignettes() {
  fermerListe();
  const m = $('#travail');
  m.hidden = false;
  $('#trarret').onclick = () => creerVignettes.etat && creerVignettes.etat.arreter();
  creerVignettes((i, n, it) => {
    $('#trtexte').textContent = 'Vignettes : ' + i + ' / ' + n + ' · ' + it.n;
  }).then(() => {
    m.hidden = true;
    rafraichir3();
  });
}
// le modèle précédent ou suivant : dans l'ordre de la liste de la page 3D (catégories dans « Mon ordre », puis par nom) ; au bout d'une
// catégorie, la suivante (12-page3d.js) ; après la dernière, la première
function voisin(d) {
  const L = suite3(),
    i = L.findIndex(e => e.it === (CHG.it || S.it));
  if (!L.length) return;
  const j = i < 0 ? (d > 0 ? 0 : L.length - 1) : (i + d + L.length) % L.length;
  ouvrirModele(L[j].it, { recentrer: true });
  suivre3(L[j].it);
}
$('#lferme').addEventListener('click', fermerListe);
$('#prec').addEventListener('click', () => voisin(-1));
$('#suiv').addEventListener('click', () => voisin(1));
$('#chercher').addEventListener('input', e => remplirListe(e.target.value));
$('#lvue').addEventListener('click', () => {
  LST.vue = LST.vue === 'grille' ? 'liste' : 'grille';
  sauverLST();
  remplirListe($('#chercher').value);
});
