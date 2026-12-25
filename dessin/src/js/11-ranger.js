// Le rangement des modèles (demandé par le dessinateur le 02/12 : « un système plus poussé d'organisation, intuitif ») :
// ⭐ favoris, projets (un modèle peut être dans plusieurs ; avant le 03/12 : des dossiers), statut de travail (idée, en cours, à retoucher,
// validé), modèles récents, et les vignettes : une petite image de chaque modèle, prise la première fois qu'il s'affiche.
// Tout reste sur ce téléphone (localStorage « atelier.rangement » et « atelier.vignettes ») et vaut pour les trois pages :
// un modèle s'y note « page|clé » (ex. « toit.html|hero.roc ») ; un modèle d'une autre page s'ouvre sur sa page.
const RG = (() => {
  let d = {};
  try {
    d = JSON.parse(localStorage.getItem('atelier.rangement') || '{}') || {};
  } catch (_) {}
  return Object.assign({ fav: [], dossiers: [], statut: {}, recents: [], noms: {} }, d);
})();
function sauverRG() {
  try {
    localStorage.setItem('atelier.rangement', JSON.stringify(RG));
  } catch (_) {}
}
// (un modèle d'une autre île, chargé pour « Tout » : 12-lots.js, garde sa page)
const refM = it => (it.page || PAGE) + '|' + it.id;
// une référence « page|clé » : son modèle s'il est sur cette page, son nom (gardé quand on l'a rangé), sa page
function deRef(r) {
  const i = r.indexOf('|'),
    page = r.slice(0, i),
    id = r.slice(i + 1),
    it = page === PAGE ? parCle(id) : null;
  return { r, page, id, it, n: it ? it.n : RG.noms[r] || id, ici: page === PAGE };
}
function retenirNom(it) {
  RG.noms[refM(it)] = it.n;
}
// les quatre statuts (les clés ne changent pas : les rangements déjà faits restent bons), sans émoji depuis le 03/12 : un point de couleur
const STATUTS = [
  ['idee', 'Idée', '#8b93a1'],
  ['cours', 'En cours', '#5b7cfa'],
  ['retoucher', 'À retoucher', '#f2a33a'],
  ['valide', 'Validé', '#3ecf8e']
];
const statutDe = it => RG.statut[refM(it)] || '';
const estFav = it => RG.fav.includes(refM(it));
function basculerFav(it) {
  const r = refM(it),
    i = RG.fav.indexOf(r);
  if (i >= 0) RG.fav.splice(i, 1);
  else {
    RG.fav.unshift(r);
    retenirNom(it);
  }
  sauverRG();
  return i < 0;
}
function mettreStatut(it, s) {
  const r = refM(it);
  if (!s || RG.statut[r] === s) delete RG.statut[r];
  else {
    RG.statut[r] = s;
    retenirNom(it);
  }
  sauverRG();
}
function noterRecent(it) {
  const r = refM(it);
  if (RG.recents[0] === r) return;
  RG.recents = [r, ...RG.recents.filter(x => x !== r)].slice(0, 12);
  retenirNom(it);
  sauverRG();
}
// les projets (03/12, demandé par Frédéric : « possibilité de rajouter des projets ») : { id, nom, coul (0 à 5, COULEURS_PROJET),
// m: [références] }. Une référence : « page|clé » pour un modèle de n'importe quelle île, « d:<id> » pour un dessin de Planche, « s:<id> »
// pour une scène. Comme le reste du rangement, ils restent sur ce téléphone (pas encore partagés entre téléphones).
// Les dossiers d'avant (RG.dossiers : { id, nom, ic, m }) deviennent des projets, une seule fois : mêmes noms, même contenu, « d3 »
// devient « p3 » ; RG.dossiers reste tel quel dans « atelier.rangement » (rien n'est jeté) mais ne sert plus.
const COULEURS_PROJET = [
  ['Bleu', '#7b8fd6'],
  ['Sauge', '#6fa58c'],
  ['Ocre', '#c4a05a'],
  ['Brique', '#c7776a'],
  ['Prune', '#a27aa8'],
  ['Acier', '#7d8a99']
];
if (!Array.isArray(RG.projets)) {
  RG.projets = [];
  for (const d of RG.dossiers || []) {
    let id = 'p' + String(d.id || '').replace(/^d/, '');
    for (let n = 1; id === 'p' || RG.projets.some(p => p.id === id); n++) id = 'p' + n;
    RG.projets.push({ id, nom: String(d.nom || 'Projet'), coul: RG.projets.length % 6, m: (d.m || []).slice() });
  }
  sauverRG();
}
const projetDe = id => RG.projets.find(p => p.id === id) || null;
const couleurProjet = p => (COULEURS_PROJET[p ? p.coul : 0] || COULEURS_PROJET[0])[1];
function nouveauProjet(nom, coul) {
  let n = 1;
  while (RG.projets.some(p => p.id === 'p' + n)) n++;
  const p = { id: 'p' + n, nom: nom || 'Projet ' + n, coul: Math.max(0, Math.min(5, coul | 0)), m: [] };
  RG.projets.push(p);
  sauverRG();
  return p;
}
// quand chaque chose a été mise dans un projet (étape 4, 03/12 : « Récemment » d'un projet, 12-volet.js) : localStorage « atelier.ajouts »
// = { <id du projet>: { <référence>: date (ms) } } ; une clé nouvelle, à côté du rangement (« atelier.rangement » ne change pas)
const AJOUTS = (() => {
  try {
    return JSON.parse(localStorage.getItem('atelier.ajouts') || '{}') || {};
  } catch (_) {
    return {};
  }
})();
function noterAjout(p, r) {
  (AJOUTS[p.id] = AJOUTS[p.id] || {})[r] = Date.now();
  try {
    localStorage.setItem('atelier.ajouts', JSON.stringify(AJOUTS));
  } catch (_) {}
}
// mettre une chose dans un projet, ou l'en retirer (nom : gardé pour la montrer depuis une autre île) ; vrai si elle y est maintenant
function basculerProjet(p, r, nom) {
  const i = p.m.indexOf(r);
  if (i >= 0) p.m.splice(i, 1);
  else {
    p.m.push(r);
    if (nom) RG.noms[r] = nom;
    noterAjout(p, r);
  }
  sauverRG();
  return i < 0;
}
// supprimer un projet : ce qu'il contient n'est pas supprimé
function supprimerProjet(p) {
  RG.projets = RG.projets.filter(x => x !== p);
  sauverRG();
}

// ---------------------------------------------------------------- les vignettes
// Deux sortes : celles prêtes d'avance (VIGS_DEPOT, faites par dessin/vignettes.js pour tous les modèles des trois pages, 320 × 240, dans
// dessin/vignettes/) et celles prises sur ce téléphone (localStorage « atelier.vignettes ») juste après le dessin d'un modèle ouvert avec ses
// réglages de départ (le canvas garde son image : preserveDrawingBuffer) : seulement s'il n'a pas de vignette prête d'avance à jour (même
// nombre de triangles), par exemple un modèle que son Claude vient de changer. 160 au plus : les plus anciennes partent.
// De deux vignettes du même modèle, on montre la plus récente.
// VIGS_DEPOT : { "page|clé": [triangles, temps de fabrication (ms), date (s), empreinte du fichier] }, injecté par fabriquer.py
const VIGS_DEPOT = /*@VIGNETTES@*/;
let VIGS = null;
const VIG = { attente: null };
function vignettes() {
  if (!VIGS) {
    try {
      VIGS = JSON.parse(localStorage.getItem('atelier.vignettes') || '{}') || {};
    } catch (_) {
      VIGS = {};
    }
  }
  return VIGS;
}
// le nom du fichier d'une clé (le même calcul que dans dessin/vignettes.js et fabriquer.py)
const fichierVig = id => id.replace(/[^A-Za-z0-9._-]/g, '_') + '.jpg';
function vigDepot(r) {
  const v = VIGS_DEPOT[r];
  if (!v) return null;
  const i = r.indexOf('|');
  return { d: 'vignettes/' + r.slice(0, i).replace('.html', '') + '/' + fichierVig(r.slice(i + 1)) + '?' + v[3], t: v[0], ms: v[1], q: v[2] * 1000 };
}
const vignetteDe = r => {
  const v = vignettes()[r],
    s = vigDepot(r);
  return s && (!v || (v.q || 0) <= s.q) ? s.d : v ? v.d : null;
};
// le temps qu'il a fallu pour fabriquer ce modèle (mesuré par dessin/vignettes.js), ou -1 si on ne le sait pas
const tempsFabrique = r => {
  const s = vigDepot(r);
  return s ? s.ms : -1;
};
function sauverVigs() {
  const v = vignettes(),
    vieilles = () => Object.keys(v).sort((a, b) => (v[a].q || 0) - (v[b].q || 0));
  const c = vieilles();
  for (const k of c.slice(0, Math.max(0, c.length - 160))) delete v[k];
  for (let n = 0; n < 4; n++) {
    try {
      localStorage.setItem('atelier.vignettes', JSON.stringify(v));
      return;
    } catch (_) {
      const l = vieilles();
      for (const k of l.slice(0, Math.ceil(l.length / 4))) delete v[k];
    }
  }
}
// appelé par construireScene (05-scene.js) : faut-il une vignette pour ce modèle ? (réglages de départ, pas encore de vignette ou modèle changé)
function demanderVignette(it, tris) {
  VIG.attente = null;
  if (S.jeu || S.arme || S.lvl !== 1 || S.cote !== !!it.ex || S.el !== (it.el0 || 'feu')) return;
  for (const s of it.sel || []) if (String(S.sel[s.id]) !== String(s.vals[0][0])) return;
  const r = refM(it),
    v = vignettes()[r],
    s = vigDepot(r);
  if (s && s.t === tris) {
    // la vignette prête d'avance est à jour : celle du téléphone ne sert plus
    if (v) {
      delete vignettes()[r];
      sauverVigs();
    }
    return;
  }
  if (v && v.t === tris) return;
  VIG.attente = { r, tris };
}
// appelé par la boucle (08-boucle.js) juste après le dessin
function prendreVignette() {
  const a = VIG.attente;
  VIG.attente = null;
  if (!a || !renderer || R.on || SC.on || CP.on) return;
  try {
    const W = cv.width,
      H = cv.height,
      tw = 160,
      th = 120;
    let sw = W,
      sh = (W * th) / tw;
    if (sh > H) {
      sh = H;
      sw = (H * tw) / th;
    }
    const c = document.createElement('canvas');
    c.width = tw;
    c.height = th;
    c.getContext('2d').drawImage(cv, (W - sw) / 2, (H - sh) / 2, sw, sh, 0, 0, tw, th);
    vignettes()[a.r] = { d: c.toDataURL('image/jpeg', 0.72), t: a.tris, q: Date.now() };
    sauverVigs();
    for (const im of document.querySelectorAll('img.vig[data-r="' + CSS.escape(a.r) + '"]')) {
      im.src = vignettes()[a.r].d;
      const g = im.parentNode.querySelector('.avigic');
      if (g) g.remove();
    }
  } catch (_) {}
}
// les catégories du catalogue en court, avec leur icône au trait (12-icones.js) : les tuiles de la page 3D (12-page3d.js), l'image d'un
// modèle sans vignette, les modèles d'une scène. Elles remplacent, depuis le 03/12 (étape 3), la table d'émojis d'avant (ICONES_GROUPES).
// Icônes de la maquette « Maquette-page-3D-v2 » : Propositions crayon, Héros personnage, Bâtiments maison, Armes épée, Décor arbre,
// Habitants deux personnages, Défenses bouclier, Suggestions étincelle ; les autres îles ont aussi leurs catégories.
// Depuis l'étape 4 (03/12), « Propositions » n'est plus une catégorie : ses modèles vont dans leur vraie catégorie (categorieBase()),
// « Créatures » par défaut ; la première tuile est « Récemment » (12-volet.js).
const CATEGORIES = [
  [/^Créatures$/, 'Créatures', 'creature'],
  [/^Propositions/, 'Propositions', 'crayon'],
  [/^Inspiration/, 'Suggestions', 'etincelle'],
  [/Bâtiment/, 'Bâtiments', 'maison'],
  [/Immeuble/, 'Ville', 'immeuble'],
  [/Héros/, 'Héros', 'personne'],
  [/Arme/, 'Armes', 'epee'],
  [/Défense/, 'Défenses', 'bouclier'],
  [/Tourelle/, 'Tourelles', 'bouclier'],
  [/Navire/, 'Navire', 'bateau'],
  [/Décor/, 'Décor', 'arbre'],
  [/Exposition/, 'Expositions', 'boite'],
  [/Objet/, 'Objets', 'boite'],
  [/Habitant/, 'Habitants', 'personnes'],
  [/Zombie/, 'Zombies', 'creature'],
  [/Bestiaire/, 'Bestiaire', 'creature'],
  [/^Dessins 2D$/, 'Dessins 2D', 'image'],
  [/^Scènes$/, 'Scènes', 'calques']
];
// une catégorie : { nom (court), ic (l'icône) } ; une autre île (dans un projet) : son nom et un globe ; une catégorie nommée par le champ
// « categorie » d'un modèle : son nom, et l'icône de son champ « categorieIcone » (sinon un cube)
function categorieCourte(g) {
  if (g && !groupesCatalogue().includes(g)) {
    const L = TOUS.filter(i => i.catChamp && categorieBase(i) === g);
    if (L.length) {
      const i = L.find(x => ICO[x.catIcone]);
      return { nom: g, ic: i ? i.catIcone : g === 'Créatures' ? 'creature' : 'cube' };
    }
  }
  // (le nom court lui-même : les catégories de « Tout », réunies par nom, 12-lots.js)
  const c = CATEGORIES.find(q => q[1] === g) || CATEGORIES.find(q => q[0].test(g || ''));
  if (c) return { nom: c[1], ic: c[2] };
  if (Object.values(PAGES_NOM).includes(g)) return { nom: g, ic: 'globe' };
  return { nom: g || 'Autres', ic: 'cube' };
}
// les groupes du catalogue de cette île (sans l'ancien groupe « Propositions : nouveaux modèles »), dans l'ordre du catalogue
let GROUPES_CAT = null;
const groupesCatalogue = () => GROUPES_CAT || (GROUPES_CAT = [...new Set(TOUS.map(i => i.groupe))].filter(g => g !== MIENS));
// la catégorie de départ d'un modèle (étape 4, 03/12) : le champ MODELS['clé'].categorie s'il y en a un (une catégorie du catalogue,
// par son nom court ou complet, ou n'importe quelle autre : elle est alors créée), ou pour ses nouveaux modèles (l'ancien groupe
// « Propositions ») « Créatures », ou son groupe du catalogue. Le champ MODELS['clé'].categorieIcone donne l'icône d'une catégorie nouvelle.
function categorieBase(it) {
  if (it.cat0 !== undefined) return it.cat0;
  // un modèle d'une autre île (« Tout », 12-lots.js) : les fonctions et les groupes de son lot
  const f = it.k && (it.lot ? it.lot.MODELS : MODELS)[it.k],
    groupes = it.lot ? it.lot.groupes : groupesCatalogue();
  const nom = BONNE_PLACE[refM(it)] || (f && typeof f.categorie === 'string' ? f.categorie : '').replace(/\s+/g, ' ').trim();
  if (f && typeof f.categorieIcone === 'string') it.catIcone = f.categorieIcone;
  if (nom) {
    it.catChamp = nom;
    const n = sansAccent(nom);
    it.cat0 = groupes.find(g => sansAccent(g) === n || sansAccent(categorieCourteCat(g)) === n) || nom;
  } else it.cat0 = it.groupe === MIENS ? 'Créatures' : it.groupe;
  return it.cat0;
}
// le nom court d'un groupe du catalogue (sans regarder les champs des modèles)
const categorieCourteCat = g => (CATEGORIES.find(q => q[0].test(g || '')) || [0, g])[1];
const ICONE_GROUPE = g => categorieCourte(g).ic;
// une image de vignette (ou, sans vignette, l'icône au trait de sa catégorie)
function imgVignette(r, groupe) {
  const d = vignetteDe(r),
    w = cree('span', 'vigw');
  const i = cree('img', 'vig');
  i.alt = '';
  i.dataset.r = r;
  i.decoding = 'async';
  i.loading = 'lazy';
  const icone = () => {
    if (!w.querySelector('.avigic')) w.appendChild(ico(ICONE_GROUPE(groupe), 'avigic'));
  };
  // une vignette prête d'avance qui ne vient pas (pas de réseau) : l'icône de la catégorie
  i.onerror = () => {
    i.removeAttribute('src');
    icone();
  };
  if (d) i.src = d;
  else icone();
  w.appendChild(i);
  return w;
}
// « Créer les vignettes qui manquent » : chaque modèle de la page est montré un instant, puis on revient au modèle d'avant
async function creerVignettes(fin) {
  const L = TOUS.filter(i => !estSupprime(i) && !vignetteDe(refM(i))),
    avant = S.it,
    o = {
      lvl: S.lvl,
      el: S.el,
      arme: S.arme,
      cote: S.cote,
      sel: Object.assign({}, S.sel),
      recentrer: true,
      nohash: true
    };
  let n = 0,
    stop = false;
  const etat = { arreter: () => (stop = true) };
  creerVignettes.etat = etat;
  for (const it of L) {
    if (stop) break;
    n++;
    if (fin) fin(n, L.length, it);
    try {
      afficher(it, { recentrer: true, nohash: true });
    } catch (_) {}
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))));
  }
  try {
    afficher(avant, o);
  } catch (_) {}
  creerVignettes.etat = null;
  return n;
}
