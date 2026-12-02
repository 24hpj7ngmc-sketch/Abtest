// Le rangement des modèles (demandé par le dessinateur le 02/12 : « un système plus poussé d'organisation, intuitif ») :
// ⭐ favoris, 📁 dossiers (un modèle peut être dans plusieurs, avec une icône), statut de travail (idée, en cours, à retoucher,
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
const refM = it => PAGE + '|' + it.id;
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
const STATUTS = [
  ['idee', '💡 Idée', '#b48cff'],
  ['cours', '🔨 En cours', '#ffb347'],
  ['retoucher', '🛠 À retoucher', '#ff7a6b'],
  ['valide', '✅ Validé', '#5fd068']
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
// les dossiers : { id, nom, ic (une icône), m: [références] }
const ICONES_DOSSIER = [
  '📁',
  '🐉',
  '🦈',
  '🐢',
  '⚡',
  '🔥',
  '💧',
  '🌿',
  '🪨',
  '🌬️',
  '🏰',
  '⚔️',
  '🧙',
  '🌲',
  '⭐',
  '🎨',
  '🧪',
  '🎬'
];
function nouveauDossier(nom, ic) {
  let n = 1;
  while (RG.dossiers.some(d => d.id === 'd' + n)) n++;
  const d = { id: 'd' + n, nom: nom || 'Dossier ' + n, ic: ic || '📁', m: [] };
  RG.dossiers.push(d);
  sauverRG();
  return d;
}
const dossierDe = id => RG.dossiers.find(d => d.id === id);
const dansDossier = (d, it) => d.m.includes(refM(it));
function basculerDossier(d, it) {
  const r = refM(it),
    i = d.m.indexOf(r);
  if (i >= 0) d.m.splice(i, 1);
  else {
    d.m.push(r);
    retenirNom(it);
  }
  sauverRG();
}

// ---------------------------------------------------------------- les vignettes
// prises juste après le dessin d'un modèle ouvert avec ses réglages de départ (le canvas garde son image : preserveDrawingBuffer) ;
// reprises si le nombre de triangles change (son Claude a changé le modèle). 160 au plus : les plus anciennes partent.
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
const vignetteDe = r => {
  const v = vignettes()[r];
  return v && v.d;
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
    v = vignettes()[r];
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
      delete im.parentNode.dataset.ic;
    }
  } catch (_) {}
}
// une image de vignette (ou, sans vignette, l'icône de son groupe)
const ICONES_GROUPES = [
  [/Inspiration/, '✨'],
  [/Proposition/, '✏️'],
  [/Bâtiment|Immeuble|Avenue/, '🏰'],
  [/Héros/, '🧙'],
  [/Arme/, '⚔️'],
  [/Défense|Tourelle/, '🛡️'],
  [/Navire/, '⛵'],
  [/Décor|nature|Exposition|Objet|achetés/, '🌲'],
  [/Habitant|Zombie|Bestiaire/, '👾']
];
const ICONE_GROUPE = g => (ICONES_GROUPES.find(q => q[0].test(g)) || [0, '🧊'])[1];
function imgVignette(r, groupe) {
  const d = vignetteDe(r),
    w = cree('span', 'vigw');
  // sans vignette : l'icône du groupe, dessinée par le style (data-ic), pour ne pas changer le texte du bouton
  const i = cree('img', 'vig');
  i.alt = '';
  i.dataset.r = r;
  if (d) i.src = d;
  else w.dataset.ic = ICONE_GROUPE(groupe || '');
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
