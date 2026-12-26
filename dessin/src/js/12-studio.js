// Le « Studio » (commande de Grand Dieu tout-puissant du 07/12, maquette validée : maquettes/studio/) : l'outil de création de l'Atelier.
// Un onglet de l'en-tête (Accueil | Direct | Studio | Bibliothèque). Chaque création est une CARTE qui avance dans cinq étapes, comme dans un
// vrai studio : Commande → 2D/Concept → 3D/Modèle → Animation → Simulation. Dans chaque étape, les outils pour faire à la main, et le
// bouton « Claude » pour demander à son Claude de peaufiner par-dessus.
// Étape 1 du chantier (ce fichier, aujourd'hui) : l'onglet, le tableau des cartes (une colonne par étape), la fiche de commande (à quoi
// ça sert, taille, élément, budget de triangles, qui s'en occupe, pour quel jeu, images de référence), l'écran d'une étape avec sa barre
// (‹ · STUDIO / nom · les cinq étapes · annuler · rétablir · Claude) et la demande à Claude. Les outils des étapes Concept, Maquette,
// Modèle, Animation et Au jeu arrivent une par une (LISEZMOI § 13) ; en attendant, leur écran le dit et garde des notes.
// Où c'est rangé (rien ne part sur internet) : localStorage « atelier.studio » = { v: 1, cartes: [ carte… ] } ; les images de référence
// dans IndexedDB « atelier-studio » (une entrée par image : un JPEG de 960 px au plus). Une carte :
//   { id: 'S4K2QX', nom, etape: 0 à 5, qui: 'toi' | 'pote' | 'claude', sert, taille (mètres), element, budget (triangles),
//     jeu: 'lobby' | 'toit' | 'ile', refs: [ { id, vig } ], notes: { concept: '…' }, demandes: [ { t, q, e } ], cree, modif }
// (un nouveau champ, jamais un format changé : les étapes suivantes y ajouteront le dessin, la maquette, le modèle, l'animation).
// Le même tableau sur les trois pages (index, toit, ile) : le localStorage est commun.
// « Claude » : la page n'a pas de serveur ; le bouton prépare un message tout prêt et le fichier de la création, envoyés en un geste par
// le partage du téléphone (comme les fiches « du dessin à la 3D », 12-fiche3d.js) ; le travail de Claude se suit dans l'onglet Direct.
// La Maquette a été retirée le 25/12 (« Maquette, on peut supprimer ») : elle garde sa place dans la liste, pour que le numéro d'étape des
// cartes déjà gardées ne change pas, mais on ne la montre plus ; une carte qui y était passe à 3D/Modèle, ses blocs restent (c.maquette)
// et se revoient par « Voir l'ancienne maquette » (12-studio2-modele.js). Le même jour, « Au jeu » est renommé « Final », puis
// « Simulation » (sa clé reste « jeu », son numéro 5).
const ETAPES_STUDIO = [
  { k: 'commande', n: 'Commande', i: 'fiche' },
  { k: 'concept', n: '2D/Concept', i: 'pinceau' },
  { k: 'maquette', n: 'Maquette', i: 'cube', retiree: true },
  { k: 'modele', n: '3D/Modèle', i: 'sculpt' },
  { k: 'animation', n: 'Animation', i: 'os' },
  { k: 'jeu', n: 'Simulation', i: 'envoi' }
];
const ETAPES_VUES_STUDIO = ETAPES_STUDIO.filter(e => !e.retiree);
// l'étape d'après, et le rang montré (1 à 5) d'une étape
const suivanteStudio = n => (ETAPES_STUDIO[n + 1] && ETAPES_STUDIO[n + 1].retiree ? n + 2 : n + 1);
const rangStudio = n => ETAPES_STUDIO.slice(0, n).filter(e => !e.retiree).length + 1;
// qui s'en occupe : nom, lettre et couleur de la pastille
const QUI_STUDIO = { toi: ['Toi', 'G', '#5b7cfa'], pote: ['Ton pote', 'P', '#3ecf8e'], claude: ['Claude', 'C', '#8ea4ff'] };
// les éléments du jeu (les couleurs « main » de K, atelier/gfx/kit.js) et « aucun »
const ELEMENTS_STUDIO = [
  ['', 'Aucun', '#9aa1ad'],
  ['feu', 'Feu', '#ff6a3d'],
  ['eau', 'Eau', '#3fa9ff'],
  ['bois', 'Bois', '#5fd068'],
  ['terre', 'Terre', '#cf9a5c'],
  ['elec', 'Électricité', '#ffd93b'],
  ['vent', 'Vent', '#8fe6dc']
];
// pour quel jeu : le dossier de dessin/modeles/ où ira la proposition
const JEUX_STUDIO = [
  ['lobby', 'Île céleste'],
  ['toit', 'Dernier Toit'],
  ['ile', 'L’Île des Cinq']
];
const STU = {
  cle: 'atelier.studio',
  data: null,
  // la carte choisie dans le tableau ; la carte ouverte dans l'écran d'une étape, et l'étape regardée
  choisie: '',
  ouverte: '',
  etape: 0,
  // annuler / rétablir, par carte : id → { av: [json…], ap: [json…] }
  histo: new Map(),
  // les images de référence déjà lues : id → adresse (URL.createObjectURL)
  urls: new Map()
};
// l'onglet est-il ouvert ? (une fonction, lue par l'en-tête, la boucle et l'écran gardé : pas d'ordre de fichiers à respecter)
function studioOuvert() {
  return document.body.classList.contains('studio');
}
// ---------------------------------------------------------------- les données
// l'exemple (07/12, « ton seul et unique exemple doit remplir les six étapes ») : une seule création d'exemple, le Moulin à vent, la même
// d'un bout à l'autre : un vrai modèle publié (dessin/modeles/lobby/studio-moulin-a-vent.js) dont la ligne « .studio » porte la fiche, les
// notes de chaque étape, la maquette, le modèle, ses mouvements et ses collisions ; ses croquis de concept sont tracés d'après le modèle
// (12-studio5-concept.js). Les anciens exemples (un par colonne) sont retirés des téléphones qui les avaient reçus, une fois.
const ANCIENS_EXEMPLES_STUDIO = ['SEXCMD', 'SEXCON', 'SEXMAQ', 'STGUET', 'STFONT', 'STMOUL'];
function semerExemplesStudio(d) {
  if (d.ex === 2) return;
  d.ex = 2;
  d.cartes = d.cartes.filter(c => !ANCIENS_EXEMPLES_STUDIO.includes(c.id));
  if (Array.isArray(d.oublies)) d.oublies = d.oublies.filter(o => o !== 'STMOUL');
}
function lireStudio() {
  if (STU.data) return STU.data;
  let d = null;
  try {
    d = JSON.parse(localStorage.getItem(STU.cle) || 'null');
  } catch (_) {}
  if (!d || typeof d !== 'object' || !Array.isArray(d.cartes)) d = { v: 1, cartes: [] };
  d.cartes = d.cartes.filter(c => c && typeof c === 'object' && c.id).map(carteSaineStudio);
  // les créations publiées (un modèle de la page avec sa ligne « .studio », 12-studio2-modele.js) que ce téléphone n'a pas
  semerExemplesStudio(d);
  const recu = importerModelesStudio(d);
  STU.data = d;
  // (un retour de Claude vient d'arriver dans une carte : il est gardé tout de suite)
  if (recu) ecrireStudio();
  return d;
}
function ecrireStudio() {
  try {
    localStorage.setItem(STU.cle, JSON.stringify(STU.data));
    return true;
  } catch (_) {
    return false;
  }
}
// une carte lue (ou reçue) : chaque champ à sa place
function carteSaineStudio(c) {
  const n = Math.min(+c.etape, ETAPES_STUDIO.length - 1); // (un 6 gardé le 25/12, quand Test existait : Simulation)
  return Object.assign(c, {
    id: String(c.id),
    nom: String(c.nom || 'Sans nom').slice(0, 40),
    etape: Number.isInteger(n) && n >= 0 && n < ETAPES_STUDIO.length ? (ETAPES_STUDIO[n].retiree ? n + 1 : n) : 0,
    qui: QUI_STUDIO[c.qui] ? c.qui : 'toi',
    sert: String(c.sert || '').slice(0, 600),
    taille: Number.isFinite(+c.taille) && +c.taille > 0 ? +c.taille : 0,
    element: ELEMENTS_STUDIO.some(e => e[0] === c.element) ? c.element : '',
    budget: Number.isFinite(+c.budget) && +c.budget > 0 ? Math.round(+c.budget) : 0,
    jeu: JEUX_STUDIO.some(j => j[0] === c.jeu) ? c.jeu : 'lobby',
    refs: Array.isArray(c.refs) ? c.refs.filter(r => r && r.id) : [],
    notes: c.notes && typeof c.notes === 'object' ? c.notes : {},
    demandes: Array.isArray(c.demandes) ? c.demandes : [],
    cree: +c.cree || Date.now(),
    modif: +c.modif || Date.now()
  });
}
const carteStudio = id => lireStudio().cartes.find(c => c.id === id) || null;
// un code de six signes, sans lettres ni chiffres qui se ressemblent (comme les fiches)
function codeStudio() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    let s = 'S';
    for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)];
    if (!carteStudio(s)) return s;
  }
}
// le jeu de cette page (une carte neuve est pour lui)
const jeuIciStudio = () => (PAGE === 'toit.html' ? 'toit' : PAGE === 'ile.html' ? 'ile' : 'lobby');
function nouvelleCarteStudio(nom, etape) {
  const c = carteSaineStudio({ id: codeStudio(), nom, etape, jeu: jeuIciStudio() });
  lireStudio().cartes.push(c);
  ecrireStudio();
  return c;
}
// le nom en minuscules sans accents, pour un nom de fichier ou une clé de modèle (« Tourelle de feu » → « tourelle-de-feu »)
function slugStudio(nom) {
  return (
    String(nom || '')
      .replace(/œ/gi, 'oe')
      .replace(/æ/gi, 'ae')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'creation'
  );
}
// ce qui manque à la fiche de commande (une liste de mots ; vide : la fiche est complète)
function manqueStudio(c) {
  const m = [];
  if (!c.sert.trim()) m.push('à quoi ça sert');
  if (!c.taille) m.push('la taille');
  if (!c.budget) m.push('le budget');
  if (!c.refs.length) m.push('une image');
  return m;
}
const metresStudio = t => (t ? '≈ ' + String(Math.round(t * 10) / 10).replace('.', ',') + ' m' : 'Taille');
const trianglesStudio = n => (n ? n.toLocaleString('fr-FR').replace(/[  ]/g, ' ') + ' tri.' : 'Budget');
// ---------------------------------------------------------------- annuler, rétablir
function histoStudio(id) {
  if (!STU.histo.has(id)) STU.histo.set(id, { av: [], ap: [] });
  return STU.histo.get(id);
}
// un changement de la carte : l'état d'avant est gardé (40 au plus), puis tout se redessine
function changerStudio(c, fn) {
  const h = histoStudio(c.id);
  h.av.push(JSON.stringify(c));
  if (h.av.length > 40) h.av.shift();
  h.ap.length = 0;
  fn(c);
  c.modif = Date.now();
  ecrireStudio();
  majStudio();
}
function remonterStudio(sens) {
  const c = carteStudio(STU.ouverte || STU.choisie);
  if (!c) return;
  const h = histoStudio(c.id),
    de = sens < 0 ? h.av : h.ap,
    vers = sens < 0 ? h.ap : h.av;
  if (!de.length) return;
  vers.push(JSON.stringify(c));
  const avant = JSON.parse(de.pop());
  for (const k of Object.keys(c)) delete c[k];
  Object.assign(c, carteSaineStudio(avant));
  ecrireStudio();
  // la carte a pu changer d'étape : l'écran d'étape la suit
  if (STU.ouverte) STU.etape = Math.min(STU.etape, ETAPES_STUDIO.length - 1);
  majStudio();
}
// ---------------------------------------------------------------- les images de référence (IndexedDB)
function baseStudio(mode, fn) {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open('atelier-studio', 1);
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains('images')) r.result.createObjectStore('images');
      };
      r.onerror = () => rej(r.error);
      r.onsuccess = () => {
        const d = r.result;
        try {
          const tx = d.transaction('images', mode),
            q = fn(tx.objectStore('images'));
          tx.oncomplete = () => {
            d.close();
            res(q && q.result);
          };
          tx.onerror = tx.onabort = () => {
            d.close();
            rej(tx.error);
          };
        } catch (e) {
          d.close();
          rej(e);
        }
      };
    } catch (e) {
      rej(e);
    }
  });
}
// une image choisie sur le téléphone → un JPEG de `cote` px au plus (une toile)
function reduireStudio(img, cote) {
  const k = Math.min(1, cote / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height)),
    c = document.createElement('canvas');
  c.width = Math.max(1, Math.round((img.naturalWidth || img.width) * k));
  c.height = Math.max(1, Math.round((img.naturalHeight || img.height) * k));
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return c;
}
async function ajouterImageStudio(c, fichier) {
  const u = URL.createObjectURL(fichier);
  try {
    const img = new Image();
    await new Promise((ok, ko) => {
      img.onload = ok;
      img.onerror = () => ko(new Error('image illisible'));
      img.src = u;
    });
    const grand = reduireStudio(img, 960),
      blob = await new Promise(r => grand.toBlob(r, 'image/jpeg', 0.86)),
      vig = reduireStudio(img, 200).toDataURL('image/jpeg', 0.7),
      id = c.id + '-' + Date.now().toString(36) + Math.floor(Math.random() * 36).toString(36);
    if (!blob) throw new Error('image illisible');
    await baseStudio('readwrite', s => s.put(blob, id));
    changerStudio(c, x => x.refs.push({ id, vig }));
    return true;
  } catch (e) {
    direStudio('Cette image ne se lit pas.');
    return false;
  } finally {
    URL.revokeObjectURL(u);
  }
}
const imageStudio = id => baseStudio('readonly', s => s.get(id)).catch(() => null);
// ---------------------------------------------------------------- petits outils d'écran
// un message court, en bas, qui s'efface
function direStudio(t) {
  let m = $('#stdire');
  if (!m) {
    m = cree('div');
    m.id = 'stdire';
    m.setAttribute('role', 'status');
    document.body.appendChild(m);
  }
  m.textContent = t;
  m.classList.add('vu');
  clearTimeout(direStudio.t);
  direStudio.t = setTimeout(() => m.classList.remove('vu'), 2600);
}
const quandStudio = t => {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 90) return 'à l’instant';
  if (s < 3600) return 'il y a ' + Math.round(s / 60) + ' min';
  if (s < 86400) return 'il y a ' + Math.floor(s / 3600) + ' h';
  return 'le ' + new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
};
// la pastille de qui s'en occupe
function pastilleStudio(qui) {
  const q = QUI_STUDIO[qui] || QUI_STUDIO.toi,
    p = cree('span', 'stav', q[1]);
  p.style.background = q[2];
  return p;
}
// la feuille du Studio (monte du bas ; à lui, pour ne rien changer aux feuilles de la page 3D)
function feuilleStudio(titre, remplir) {
  const f = $('#stfeuille');
  f.querySelector('.stftitre').textContent = titre;
  const c = f.querySelector('.stfcorps');
  c.innerHTML = '';
  remplir(c);
  f.hidden = false;
  c.scrollTop = 0;
}
function fermerFeuilleStudio() {
  const f = $('#stfeuille');
  if (!f || f.hidden) return false;
  const a = document.activeElement;
  if (a && a.blur && f.contains(a)) a.blur();
  f.hidden = true;
  return true;
}
// une rangée de choix (un seul allumé) : [valeur, texte, couleur ?]
function choixStudio(liste, valeur, fn, cls) {
  const r = cree('div', 'stchoix' + (cls ? ' ' + cls : ''));
  r.setAttribute('role', 'group');
  for (const [v, t, coul] of liste) {
    const b = btnAcc(v === valeur ? 'on' : '', () => fn(v));
    if (coul) {
      const p = cree('i', 'stpt');
      p.style.background = coul;
      b.appendChild(p);
    }
    b.appendChild(cree('span', '', t));
    b.setAttribute('aria-pressed', v === valeur ? 'true' : 'false');
    r.appendChild(b);
  }
  return r;
}
// ---------------------------------------------------------------- la page de l'onglet
function construireStudio() {
  if ($('#studio')) return;
  const p = cree('section', 'pro');
  p.id = 'studio';
  p.setAttribute('aria-label', 'Studio : le tableau des créations');
  p.hidden = true;
  const cols = cree('div', 'stcols');
  cols.id = 'stcols';
  const fiche = cree('aside', 'stpan');
  fiche.id = 'stfiche';
  fiche.setAttribute('aria-label', 'La fiche de commande');
  p.append(cols, fiche);
  // l'écran d'une étape (par-dessus tout, l'en-tête compris)
  const e = cree('section', 'pro');
  e.id = 'stetape';
  e.hidden = true;
  const haut = cree('header', 'sthaut');
  const ret = btnAcc('stret', () => fermerEtapeStudio(), ico('gauche'));
  ret.setAttribute('aria-label', 'Revenir au tableau');
  const titre = cree('div', 'sttitre');
  titre.append(cree('small', '', 'STUDIO'), cree('b', '', ''));
  const pas = cree('nav', 'stpas');
  pas.id = 'stpas';
  pas.setAttribute('aria-label', 'Les cinq étapes');
  const an = btnAcc('stico', () => remonterStudio(-1), ico('annuler'));
  an.id = 'stannule';
  an.setAttribute('aria-label', 'Annuler');
  const re = btnAcc('stico', () => remonterStudio(1), ico('refaire'));
  re.id = 'strefait';
  re.setAttribute('aria-label', 'Rétablir');
  const cl = btnAcc('stclaude', () => feuilleClaudeStudio(carteStudio(STU.ouverte), STU.etape), ico('etincelle'), cree('span', '', 'Claude'));
  cl.id = 'stclaude';
  cl.setAttribute('aria-label', 'Demander à Claude');
  // l'historique des versions de la création (12-studio3-plus.js)
  const ve = btnAcc('stico', () => feuilleVersionsStudio(carteStudio(STU.ouverte)), ico('horloge'));
  ve.id = 'stversionsb';
  ve.setAttribute('aria-label', 'Versions de la création');
  haut.append(ret, titre, pas, an, re, ve, cl);
  const corps = cree('div', 'stecorps');
  corps.id = 'stecorps';
  e.append(haut, corps);
  // la feuille
  const f = cree('div', 'pro');
  f.id = 'stfeuille';
  f.hidden = true;
  const fond = cree('div', 'stffond');
  fond.addEventListener('click', fermerFeuilleStudio);
  const fe = cree('div', 'stfboite');
  const ent = cree('div', 'stfent');
  const x = btnAcc('', fermerFeuilleStudio, ico('fermer'));
  x.setAttribute('aria-label', 'Fermer');
  ent.append(cree('b', 'stftitre', ''), x);
  fe.append(ent, cree('div', 'stfcorps'));
  f.append(fond, fe);
  document.body.append(p, e, f);
}
function ouvrirStudio() {
  if (R.on || SC.on || CP.on) return;
  construireStudio();
  if (DI.on) fermerDirect();
  if (ED.on) fermerEditeur();
  fermerListe();
  fermerPlus();
  if (accOuvert()) fermerAccueil();
  document.body.classList.add('studio');
  $('#studio').hidden = false;
  placerEntete();
  placerStudio();
  try {
    history.replaceState(null, '', '#studio');
  } catch (_) {}
  if (STU.choisie && !carteStudio(STU.choisie)) STU.choisie = '';
  majStudio();
  noterEcranBientot();
}
function fermerStudio() {
  if (!studioOuvert()) return;
  fermerFeuilleStudio();
  if (STU.ouverte) fermerEtapeStudio();
  document.body.classList.remove('studio');
  $('#studio').hidden = true;
  placerEntete();
  taille();
  if (S.it) ecrireHash();
  markDirty();
  noterEcranBientot();
}
// sous l'en-tête (sa hauteur change avec l'orientation)
function placerStudio() {
  const p = $('#studio');
  if (!p || !studioOuvert()) return;
  p.style.top = Math.round($('#ahaut').getBoundingClientRect().bottom) + 'px';
}
window.addEventListener('resize', () => requestAnimationFrame(placerStudio));
// les autres segments de l'en-tête quittent d'abord le Studio (puis font ce qu'ils font d'habitude)
document.addEventListener(
  'click',
  e => {
    if (studioOuvert() && e.target && e.target.closest && e.target.closest('#aaccueil,#areglages,#adirect,#abiblio')) fermerStudio();
  },
  true
);
// tout redessiner : le tableau, la fiche, l'écran d'étape s'il est ouvert
function majStudio() {
  if (!$('#studio')) return;
  remplirTableauStudio();
  remplirPanneauStudio();
  if (STU.ouverte) remplirEtapeStudio();
}
// ---------------------------------------------------------------- l'image de chaque étape
// ce qu'une étape a donné, en petit : la fiche (Commande), le croquis (Concept), les blocs gris (Maquette), le modèle (Modèle, Animation,
// Au jeu). Les blocs et le modèle sont dessinés ici, à plat, d'après les pièces de la création : pas besoin d'avoir ouvert l'éditeur.
// Un dessin prend un moment (un quart de seconde pour une grande map) : le tableau s'affiche d'abord, puis les dessins arrivent un par un.
// Modèle, Animation et Simulation montrent le même : il n'est fait qu'une fois.
const VIG_ETAPE_STUDIO = new Map();
const DESSINS_STUDIO = { file: [], tic: 0, vus: new Map() };
function dessinerBientotStudio(cle, m, gris) {
  if (!DESSINS_STUDIO.file.some(q => q.cle === cle)) DESSINS_STUDIO.file.push({ cle, m, gris });
  if (!DESSINS_STUDIO.tic) DESSINS_STUDIO.tic = setTimeout(suiteDessinsStudio, 30);
}
function suiteDessinsStudio() {
  DESSINS_STUDIO.tic = 0;
  const q = !$('#studio').hidden && DESSINS_STUDIO.file.shift();
  // (Studio quitté : les dessins qui restent seront redemandés à la prochaine ouverture)
  if (!q) return void (DESSINS_STUDIO.file = []);
  // (jamais pendant un glissé entre les onglets)
  if (GESTE.qui) DESSINS_STUDIO.file.unshift(q);
  else {
    let u = '';
    try {
      u = dessinPiecesStudio(q.m, q.gris) || '';
    } catch (_) {}
    garderVigStudio(q.cle, u);
    for (const v of document.querySelectorAll('#stcols .stvg[data-cle="' + CSS.escape(q.cle) + '"]')) poserVigStudio(v, u);
  }
  if (DESSINS_STUDIO.file.length) DESSINS_STUDIO.tic = setTimeout(suiteDessinsStudio, 30);
}
function garderVigStudio(cle, u) {
  if (VIG_ETAPE_STUDIO.size > 400) VIG_ETAPE_STUDIO.clear();
  VIG_ETAPE_STUDIO.set(cle, u);
  DESSINS_STUDIO.vus.set(cle.slice(0, cle.lastIndexOf('|')), u);
}
function dessinPiecesStudio(m, gris) {
  const k = document.createElement('canvas');
  k.width = 240;
  k.height = 160;
  const x = k.getContext('2d');
  x.fillStyle = '#20232c';
  x.fillRect(0, 0, 240, 160);
  const ca = Math.cos(-0.62), sa = Math.sin(-0.62), cb = Math.cos(0.42), sb = Math.sin(0.42),
    T = [];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of (m && m.pieces) || []) {
    if (p.cache) continue;
    let f;
    try {
      f = formePieceStudio(p).v;
    } catch (_) {
      continue;
    }
    const h = /^#[0-9a-f]{6}$/i.test(p.c || '') ? p.c : '#9aa1ad',
      rgb = gris ? [150, 156, 168] : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    for (const j of p.sym ? [false, true] : [false]) {
      const M = matricePieceStudio(p, j);
      for (let i = 0; i + 8 < f.length; i += 9) {
        const P = [];
        for (let a = 0; a < 3; a++) {
          const q = appliquerStudio(M, [f[i + a * 3], f[i + a * 3 + 1], f[i + a * 3 + 2]], 1),
            xr = q[0] * ca + q[2] * sa,
            zr = -q[0] * sa + q[2] * ca;
          P.push([xr, q[1] * cb - zr * sb, q[1] * sb + zr * cb]);
          x0 = Math.min(x0, xr);
          x1 = Math.max(x1, xr);
          y0 = Math.min(y0, P[a][1]);
          y1 = Math.max(y1, P[a][1]);
        }
        const ux = P[1][0] - P[0][0], uy = P[1][1] - P[0][1], uz = P[1][2] - P[0][2], vx = P[2][0] - P[0][0], vy = P[2][1] - P[0][1], vz = P[2][2] - P[0][2],
          nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx,
          l = Math.hypot(nx, ny, nz) || 1,
          // (éclairé d'en haut à gauche ; les deux côtés d'un triangle sont dessinés)
          e = 0.55 + 0.45 * Math.abs((nx * -0.35 + ny * 0.8 + nz * 0.5) / l);
        T.push([(P[0][2] + P[1][2] + P[2][2]) / 3, P, 'rgb(' + rgb.map(v => Math.round(v * e)).join() + ')']);
      }
    }
  }
  if (!T.length) return null;
  const e = Math.min(210 / Math.max(x1 - x0, 0.01), 136 / Math.max(y1 - y0, 0.01)),
    ox = 120 - ((x0 + x1) / 2) * e,
    oy = 80 + ((y0 + y1) / 2) * e;
  T.sort((a, b) => a[0] - b[0]);
  for (const t of T) {
    x.fillStyle = x.strokeStyle = t[2];
    x.lineWidth = 0.6;
    x.beginPath();
    x.moveTo(ox + t[1][0][0] * e, oy - t[1][0][1] * e);
    x.lineTo(ox + t[1][1][0] * e, oy - t[1][1][1] * e);
    x.lineTo(ox + t[1][2][0] * e, oy - t[1][2][1] * e);
    x.closePath();
    x.fill();
    x.stroke();
  }
  return k.toDataURL('image/jpeg', 0.8);
}
// l'image d'une étape : { u } si on l'a, { u, cle } si elle est encore à dessiner (u : la précédente, en attendant)
function imageEtapeStudio(c, n) {
  const k = ETAPES_STUDIO[n].k,
    pieces = o => !!(o && Array.isArray(o.pieces) && o.pieces.length),
    dessin = (sorte, m, gris) => {
      const cle = c.id + '|' + sorte + '|' + c.modif;
      if (VIG_ETAPE_STUDIO.has(cle)) return { u: VIG_ETAPE_STUDIO.get(cle) };
      dessinerBientotStudio(cle, m, gris);
      return { u: DESSINS_STUDIO.vus.get(c.id + '|' + sorte) || '', cle };
    };
  try {
    if (k === 'commande') return { u: (c.refs.length && c.refs[0].vig) || '' };
    if (k === 'concept') {
      if (typeof aCroquisStudio !== 'function' || !aCroquisStudio(c)) return { u: c.vigc || '' };
      const cle = c.id + '|concept|' + c.modif;
      if (!VIG_ETAPE_STUDIO.has(cle)) garderVigStudio(cle, vignetteCroquisStudio(c, 'face') || '');
      return { u: VIG_ETAPE_STUDIO.get(cle) };
    }
    if (k === 'maquette') return pieces(c.maquette) ? dessin('maquette', c.maquette, true) : c.rendu && pieces(c.modele) ? dessin('maquette', c.modele, true) : { u: '' };
    // (un modèle rendu par Claude, posé d'un bloc dans la carte : sa vraie vignette)
    const v = c.rendu && typeof vignetteDe === 'function' && vignetteDe(PAGE + '|' + c.rendu);
    return v ? { u: v } : pieces(c.modele) ? dessin('modele', c.modele, false) : { u: c.vig || '' };
  } catch (_) {
    return { u: '' };
  }
}
function vignetteEtapeStudio(c, n) {
  const v = cree('div', 'stvg'),
    el = ELEMENTS_STUDIO.find(e => e[0] === c.element) || ELEMENTS_STUDIO[0],
    { u, cle } = imageEtapeStudio(c, n);
  v.dataset.e = ETAPES_STUDIO[n].k;
  v.dataset.el = el[2];
  if (cle) v.dataset.cle = cle;
  poserVigStudio(v, u);
  return v;
}
// l'image (ou, sans image, le signe de l'étape sur la couleur de l'élément) ; le reste de la vignette, comme « À valider », ne bouge pas
function poserVigStudio(v, u) {
  const et = ETAPES_STUDIO.find(e => e.k === v.dataset.e),
    el = v.dataset.el;
  v.querySelectorAll(':scope > img,:scope > .stsigne,:scope > .ico').forEach(x => x.remove());
  v.style.background = u ? '' : 'linear-gradient(135deg,' + el + '55,' + el + '18)';
  v.style.color = u ? '' : el;
  if (!u) return void v.prepend(ico(et.i));
  const im = cree('img'),
    L = [im];
  im.alt = '';
  im.src = u;
  // (Animation et Simulation montrent le même modèle : leur signe dit ce que l'étape lui a ajouté)
  if (et.k === 'animation' || et.k === 'jeu') {
    const s = cree('i', 'stsigne');
    s.appendChild(ico(et.i));
    L.push(s);
  }
  v.prepend(...L);
}
// la légende d'une étape, sous son image : ce qu'elle a donné, en trois mots
function legendeEtapeStudio(c, n) {
  const k = ETAPES_STUDIO[n].k,
    nb = (o, mot) => { const q = o && Array.isArray(o.pieces) ? o.pieces.length : 0; return q ? q + ' ' + mot + (q > 1 ? 's' : '') : ''; };
  if (k === 'commande') return c.taille ? 'Fiche · ' + String(c.taille).replace('.', ',') + ' m' : 'La fiche';
  if (k === 'concept') return imageEtapeStudio(c, n).u ? 'Croquis' : 'Pas de croquis';
  if (k === 'maquette') return nb(c.maquette, 'bloc') || (c.rendu ? 'Volumes' : 'Pas de blocs');
  if (k === 'modele') return c.rendu && c.modele && c.modele.pieces.length === 1 ? 'Rendu par Claude' : nb(c.modele, 'pièce') || 'Pas de pièces';
  if (k === 'animation') { const q = c.modele && Array.isArray(c.modele.parties) ? c.modele.parties.length : 0; return q ? q + ' mouvement' + (q > 1 ? 's' : '') : filmPublieStudio(c) ? 'Animé' : 'Immobile'; }
  return c.envoye ? 'Envoyé' : 'Prêt';
}
// ---------------------------------------------------------------- le tableau
// (07/12, « chaque étape d'un élément, de la commande au jeu, dans la même rangée horizontale », en gardant le tableau en six colonnes) :
// chaque création a une carte dans chaque colonne jusqu'à son étape, toutes à la même hauteur ; la carte montre ce que l'étape a donné
// (vignetteEtapeStudio) ; un toucher rouvre l'étape. Les colonnes où elle n'est pas encore arrivée gardent sa place vide.
function remplirTableauStudio() {
  const cols = $('#stcols'),
    x = cols.scrollLeft,
    y = (cols.querySelector('.stliste') || {}).scrollTop || 0;
  cols.innerHTML = '';
  const d = lireStudio(),
    // (l'exemple d'abord, puis les créations dans l'ordre où elles ont été faites : une rangée ne change pas de place)
    L = d.cartes.slice().sort((a, b) => (b.exemple ? 1 : 0) - (a.exemple ? 1 : 0) || a.cree - b.cree || (a.id < b.id ? -1 : 1));
  ETAPES_STUDIO.forEach((et, n) => {
    if (et.retiree) return;
    const col = cree('div', 'stcol');
    col.dataset.e = et.k;
    const h = cree('h3', 'stch');
    h.append(ico(et.i), cree('span', '', et.n), cree('i', '', String(d.cartes.filter(c => c.etape >= n).length)));
    const liste = cree('div', 'stliste');
    for (const c of L) {
      if (n > c.etape) {
        const v = cree('div', 'stplace');
        v.dataset.id = c.id;
        liste.appendChild(v);
        continue;
      }
      const ici = n === c.etape,
        b = btnAcc('stcarte' + (ici ? ' ici' : ' stfaite') + (ici && c.id === STU.choisie ? ' on' : ''), () => {
          if (ici) return choisirCarteStudio(c.id);
          STU.choisie = c.id;
          ouvrirEtapeStudio(c.id, n);
        }, vignetteEtapeStudio(c, n));
      b.dataset.id = c.id;
      // fait par Claude, pas encore validé (12-studio8-completer.js)
      const av = aValiderStudio(c, et.k);
      if (av) b.firstChild.appendChild(cree('span', 'stavalider', 'À valider'));
      const t = cree('div', 'stct');
      const q = cree('div', 'stcq');
      if (ici) q.append(pastilleStudio(c.qui), cree('span', '', QUI_STUDIO[c.qui][0]));
      else q.append(cree('span', '', legendeEtapeStudio(c, n)));
      t.append(cree('b', '', c.nom), q);
      b.appendChild(t);
      b.setAttribute('aria-label', c.nom + ', étape ' + et.n + (ici ? ' (là où elle en est)' : ' (faite : toucher pour la rouvrir)') + (av ? ', à valider' : ''));
      if (ici) b.setAttribute('aria-pressed', c.id === STU.choisie ? 'true' : 'false');
      liste.appendChild(b);
    }
    const plus = btnAcc('stajout', () => feuilleNouvelleStudio(n), ico('plus'));
    plus.setAttribute('aria-label', 'Nouvelle création, à l’étape ' + et.n);
    liste.appendChild(plus);
    // (les six colonnes montent et descendent ensemble : une rangée reste une rangée)
    liste.addEventListener('scroll', () => {
      for (const l of cols.querySelectorAll('.stliste')) if (l !== liste && l.scrollTop !== liste.scrollTop) l.scrollTop = liste.scrollTop;
    }, { passive: true });
    col.append(h, liste);
    cols.appendChild(col);
  });
  cols.scrollLeft = x;
  cols.querySelectorAll('.stliste').forEach(l => (l.scrollTop = y));
}
function choisirCarteStudio(id) {
  // un second toucher sur la carte choisie l'ouvre à son étape
  if (STU.choisie === id) return ouvrirEtapeStudio(id);
  STU.choisie = id;
  majStudio();
  const b = $('#stcols .stcarte.on');
  if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
// « ＋ » : le nom d'abord (obligatoire), puis la carte arrive dans la colonne, choisie, sa fiche ouverte
function feuilleNouvelleStudio(n) {
  feuilleStudio('Nouvelle création', c => {
    c.appendChild(cree('p', 'sttx', 'Son nom (tu pourras le changer). Elle commence à l’étape ' + ETAPES_STUDIO[n].n + '.'));
    const i = cree('input', 'stchamp');
    i.type = 'text';
    i.maxLength = 40;
    i.placeholder = 'Par exemple : Tour de guet';
    i.setAttribute('aria-label', 'Nom de la création');
    i.autocomplete = 'off';
    const ok = btnAcc('stgros', () => {
      const nom = i.value.trim();
      if (!nom) return i.focus();
      const k = nouvelleCarteStudio(nom, n);
      STU.choisie = k.id;
      fermerFeuilleStudio();
      majStudio();
    }, ico('plus'), cree('span', '', 'Créer la carte'));
    ok.disabled = true;
    i.addEventListener('input', () => (ok.disabled = !i.value.trim()));
    i.addEventListener('keydown', e => {
      if (e.key === 'Enter') ok.click();
    });
    c.append(i, ok);
    setTimeout(() => i.focus(), 60);
  });
}
// ---------------------------------------------------------------- la fiche de commande
// le panneau du tableau : la fiche de la carte choisie, ou une aide
function remplirPanneauStudio() {
  const p = $('#stfiche'),
    c = carteStudio(STU.choisie),
    y = p.querySelector('.stfdefile') ? p.querySelector('.stfdefile').scrollTop : 0;
  p.innerHTML = '';
  $('#studio').classList.toggle('choisie', !!c);
  if (!c) {
    const v = cree('div', 'stvide');
    v.append(
      ico('studio'),
      cree('b', '', lireStudio().cartes.length ? 'Touche une carte' : 'Le Studio'),
      cree(
        'span',
        '',
        lireStudio().cartes.length
          ? 'Sa fiche de commande s’ouvre ici. Un second toucher ouvre son étape.'
          : 'Chaque création est une carte qui avance dans cinq étapes, de la commande à la simulation. Commence par le ＋ de la colonne Commande.'
      )
    );
    p.appendChild(v);
    return;
  }
  const ent = cree('div', 'stfh');
  const fin = c.etape === ETAPES_STUDIO.length - 1;
  const ferme = btnAcc('stfx', () => ((STU.choisie = ''), majStudio()), ico('fermer'));
  ferme.setAttribute('aria-label', 'Fermer la fiche');
  const suite = btnAcc('stsuite', () => changerStudio(c, x => (x.etape = suivanteStudio(x.etape))), cree('span', '', fin ? '' : ETAPES_STUDIO[suivanteStudio(c.etape)].n), ico('droite'));
  suite.setAttribute('aria-label', fin ? '' : 'Passer la carte à l’étape ' + ETAPES_STUDIO[suivanteStudio(c.etape)].n);
  suite.hidden = fin;
  ent.append(ico('fiche'), cree('b', '', c.nom), suite, ferme);
  const corps = cree('div', 'stfdefile');
  ficheStudio(corps, c);
  const bas = cree('div', 'stfbas');
  const ouvrir = btnAcc('stgros', () => ouvrirEtapeStudio(c.id), cree('span', '', 'Ouvrir l’étape'), ico('droite'));
  ouvrir.id = 'stouvrir';
  const plus = btnAcc('stico', () => feuilleCarteStudio(c), ico('points'));
  plus.setAttribute('aria-label', 'Plus : renommer, déplacer, supprimer');
  bas.append(ouvrir, plus);
  p.append(ent, corps, bas);
  corps.scrollTop = y;
}
// les champs de la fiche (dans le panneau du tableau et dans l'étape Commande)
function ficheStudio(w, c) {
  const titre = t => w.appendChild(cree('label', 'stlab', t));
  // à quoi ça sert
  titre('À quoi ça sert');
  const ta = cree('textarea', 'stchamp');
  ta.rows = 3;
  ta.maxLength = 600;
  ta.placeholder = 'Par exemple : défend le village contre les bébés dragons, tire des boules de feu, portée 25 m.';
  ta.value = c.sert;
  ta.setAttribute('aria-label', 'À quoi ça sert');
  ta.addEventListener('change', () => ta.value.trim() !== c.sert && changerStudio(c, x => (x.sert = ta.value.trim())));
  w.appendChild(ta);
  // taille, élément, budget : trois puces, chacune ouvre son choix
  titre('Taille · élément · budget');
  const el = ELEMENTS_STUDIO.find(e => e[0] === c.element) || ELEMENTS_STUDIO[0];
  const puces = cree('div', 'stpuces');
  const pt = btnAcc(c.taille ? 'rempli' : '', () => feuilleTailleStudio(c), cree('span', '', metresStudio(c.taille)));
  pt.dataset.c = 'taille';
  const pe = btnAcc('rempli', () => feuilleElementStudio(c), cree('span', '', c.element ? el[1] : 'Élément'));
  pe.dataset.c = 'element';
  if (c.element) pe.style.color = el[2];
  const pb = btnAcc(c.budget ? 'rempli' : '', () => feuilleBudgetStudio(c), cree('span', '', trianglesStudio(c.budget)));
  pb.dataset.c = 'budget';
  puces.append(pt, pe, pb);
  w.appendChild(puces);
  // qui s'en occupe
  titre('Qui s’en occupe');
  w.appendChild(
    choixStudio(
      Object.keys(QUI_STUDIO).map(k => [k, QUI_STUDIO[k][0], QUI_STUDIO[k][2]]),
      c.qui,
      v => v !== c.qui && changerStudio(c, x => (x.qui = v)),
      'stqui'
    )
  );
  // pour quel jeu
  titre('Pour quel jeu');
  w.appendChild(choixStudio(JEUX_STUDIO, c.jeu, v => v !== c.jeu && changerStudio(c, x => (x.jeu = v)), 'stjeu'));
  // les images de référence
  titre('Images de référence');
  const refs = cree('div', 'strefs');
  for (const r of c.refs) {
    const b = btnAcc('stref', () => feuilleImageStudio(c, r));
    const im = cree('img');
    im.alt = 'Image de référence';
    im.src = r.vig;
    b.appendChild(im);
    refs.appendChild(b);
  }
  if (c.refs.length < 6) {
    const aj = cree('label', 'stref stajref');
    aj.setAttribute('aria-label', 'Ajouter une image de référence');
    const inp = cree('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.addEventListener('change', async () => {
      if (inp.files && inp.files[0]) await ajouterImageStudio(c, inp.files[0]);
    });
    aj.append(ico('plus'), inp);
    refs.appendChild(aj);
  }
  w.appendChild(refs);
  // où en est la fiche ; la dernière demande à Claude
  const m = manqueStudio(c);
  const etat = cree('div', 'stetat' + (m.length ? '' : ' ok'));
  etat.append(ico(m.length ? 'aide' : 'coche'), cree('span', '', m.length ? 'Il manque : ' + m.join(', ') + '.' : 'Fiche complète.'));
  w.appendChild(etat);
  const dm = c.demandes[c.demandes.length - 1];
  if (dm) {
    const b = cree('div', 'stbulle');
    b.append(cree('b', '', 'Demandé à Claude ' + quandStudio(dm.t) + ' : '), document.createTextNode(dm.q));
    const di = btnAcc('stlien', () => ouvrirDirect(), ico('direct'), cree('span', '', 'Suivre son travail dans le Direct'));
    w.append(b, di);
  }
}
function feuilleTailleStudio(c) {
  feuilleStudio('Sa taille', f => {
    f.appendChild(cree('p', 'sttx', 'Sa plus grande dimension, en mètres. Un joueur mesure 1,80 m.'));
    const pose = v => {
      fermerFeuilleStudio();
      if (v !== c.taille) changerStudio(c, x => (x.taille = v));
    };
    f.appendChild(choixStudio([0.5, 1, 2, 4, 8, 12, 20].map(v => [v, String(v).replace('.', ',') + ' m']), c.taille, pose, 'stgrille'));
    const l = cree('div', 'stligne');
    const i = cree('input', 'stchamp');
    i.type = 'number';
    i.inputMode = 'decimal';
    i.min = '0.1';
    i.max = '200';
    i.step = '0.1';
    i.placeholder = 'Autre taille, en mètres';
    i.setAttribute('aria-label', 'Taille en mètres');
    if (c.taille) i.value = c.taille;
    const ok = btnAcc('stgros', () => {
      const v = Math.round(parseFloat(String(i.value).replace(',', '.')) * 10) / 10;
      if (v > 0 && v <= 200) pose(v);
      else i.focus();
    }, cree('span', '', 'Valider'));
    l.append(i, ok);
    f.appendChild(l);
  });
}
function feuilleElementStudio(c) {
  feuilleStudio('Son élément', f => {
    f.appendChild(cree('p', 'sttx', 'L’élément du jeu qui lui donne ses couleurs. « Aucun » : ses couleurs à elle.'));
    f.appendChild(
      choixStudio(
        ELEMENTS_STUDIO,
        c.element,
        v => {
          fermerFeuilleStudio();
          if (v !== c.element) changerStudio(c, x => (x.element = v));
        },
        'stgrille'
      )
    );
  });
}
function feuilleBudgetStudio(c) {
  feuilleStudio('Son budget de triangles', f => {
    f.appendChild(cree('p', 'sttx', 'Le nombre de triangles à ne pas dépasser, pour que le jeu reste fluide sur un téléphone.'));
    const pose = v => {
      fermerFeuilleStudio();
      if (v !== c.budget) changerStudio(c, x => (x.budget = v));
    };
    f.appendChild(
      choixStudio(
        [
          [2000, 'Petit décor · 2 000'],
          [8000, 'Bâtiment · 8 000'],
          [20000, 'Grande pièce · 20 000']
        ],
        c.budget,
        pose,
        'stgrille large'
      )
    );
    const l = cree('div', 'stligne');
    const i = cree('input', 'stchamp');
    i.type = 'number';
    i.inputMode = 'numeric';
    i.min = '100';
    i.max = '200000';
    i.step = '100';
    i.placeholder = 'Autre nombre de triangles';
    i.setAttribute('aria-label', 'Budget de triangles');
    if (c.budget) i.value = c.budget;
    const ok = btnAcc('stgros', () => {
      const v = Math.round(+i.value);
      if (v >= 100 && v <= 200000) pose(v);
      else i.focus();
    }, cree('span', '', 'Valider'));
    l.append(i, ok);
    f.appendChild(l);
  });
}
// une image de référence en grand, et « Retirer »
function feuilleImageStudio(c, r) {
  feuilleStudio('Image de référence', f => {
    const im = cree('img', 'stgrande');
    im.alt = 'Image de référence';
    im.src = r.vig;
    f.appendChild(im);
    if (STU.urls.has(r.id)) im.src = STU.urls.get(r.id);
    else
      imageStudio(r.id).then(b => {
        if (!b) return;
        STU.urls.set(r.id, URL.createObjectURL(b));
        im.src = STU.urls.get(r.id);
      });
    f.appendChild(
      btnAcc('stgros danger', () => {
        fermerFeuilleStudio();
        changerStudio(c, x => (x.refs = x.refs.filter(q => q.id !== r.id)));
      }, ico('corbeille'), cree('span', '', 'Retirer de la fiche'))
    );
  });
}
// le ⋯ d'une carte : renommer, déplacer vers une étape, supprimer
function feuilleCarteStudio(c) {
  feuilleStudio(c.nom, f => {
    f.appendChild(cree('label', 'stlab', 'Son nom'));
    const l = cree('div', 'stligne');
    const i = cree('input', 'stchamp');
    i.type = 'text';
    i.maxLength = 40;
    i.value = c.nom;
    i.setAttribute('aria-label', 'Nom de la création');
    const ok = btnAcc('stgros', () => {
      const nom = i.value.trim();
      if (!nom) return i.focus();
      fermerFeuilleStudio();
      if (nom !== c.nom) changerStudio(c, x => (x.nom = nom));
    }, cree('span', '', 'Renommer'));
    l.append(i, ok);
    f.appendChild(l);
    f.appendChild(cree('label', 'stlab', 'La déplacer à l’étape'));
    f.appendChild(
      choixStudio(
        ETAPES_VUES_STUDIO.map(e => [ETAPES_STUDIO.indexOf(e), e.n]),
        c.etape,
        n => {
          fermerFeuilleStudio();
          if (n !== c.etape) changerStudio(c, x => (x.etape = n));
        },
        'stgrille'
      )
    );
    const sup = btnAcc('stgros danger', () => {
      // un second toucher confirme
      if (!sup.classList.contains('sur')) {
        sup.classList.add('sur');
        sup.lastChild.textContent = 'Toucher encore pour la supprimer';
        return;
      }
      supprimerCarteStudio(c);
    }, ico('corbeille'), cree('span', '', 'Supprimer la carte'));
    f.appendChild(sup);
  });
}
function supprimerCarteStudio(c) {
  fermerFeuilleStudio();
  const d = lireStudio();
  d.cartes = d.cartes.filter(x => x.id !== c.id);
  // une création publiée (12-studio2-modele.js) ne revient pas au prochain chargement
  if (c.publie || c.exemple) d.oublies = (d.oublies || []).filter(o => o !== c.id).concat(c.id);
  ecrireStudio();
  STU.histo.delete(c.id);
  delete lireVersionsStudio()[c.id];
  try {
    localStorage.setItem(VERSIONS_STUDIO.cle, JSON.stringify(lireVersionsStudio()));
  } catch (_) {}
  for (const r of c.refs) baseStudio('readwrite', s => s.delete(r.id)).catch(() => {});
  if (STU.choisie === c.id) STU.choisie = '';
  if (STU.ouverte === c.id) fermerEtapeStudio();
  majStudio();
  direStudio('« ' + c.nom + ' » est supprimée.');
}
// ---------------------------------------------------------------- l'écran d'une étape
function ouvrirEtapeStudio(id, n) {
  const c = carteStudio(id);
  if (!c) return;
  STU.ouverte = STU.choisie = id;
  // une version est gardée à chaque ouverture d'une étape (si la création a changé)
  garderVersionStudio(c, '');
  STU.etape = Number.isInteger(n) && n >= 0 && n < ETAPES_STUDIO.length ? n : c.etape;
  document.body.classList.add('studioetape');
  $('#stetape').hidden = false;
  majStudio();
  noterEcranBientot();
}
function fermerEtapeStudio() {
  if (!STU.ouverte) return;
  STU.ouverte = '';
  quitterModeleStudio();
  document.body.classList.remove('studioetape');
  $('#stetape').hidden = true;
  majStudio();
  noterEcranBientot();
}
function remplirEtapeStudio() {
  const c = carteStudio(STU.ouverte);
  if (!c) return fermerEtapeStudio();
  const e = $('#stetape'),
    n = STU.etape,
    et = ETAPES_STUDIO[n];
  e.dataset.e = et.k;
  e.querySelector('.sttitre b').textContent = c.nom;
  // les cinq étapes : faites (une coche), celle de la carte (pleine), celle qu'on regarde (encadrée)
  const pas = $('#stpas'),
    x = pas.scrollLeft;
  pas.innerHTML = '';
  ETAPES_STUDIO.forEach((s, k) => {
    if (s.retiree) return;
    const b = btnAcc((k < c.etape ? 'fait' : '') + (k === c.etape ? ' ici' : '') + (k === n ? ' on' : ''), () => {
      STU.etape = k;
      remplirEtapeStudio();
      noterEcranBientot();
    });
    const rond = cree('i');
    if (k < c.etape) rond.appendChild(ico('coche'));
    else rond.textContent = String(rangStudio(k));
    b.append(rond, cree('span', '', s.n));
    if (k === n) b.setAttribute('aria-current', 'step');
    pas.appendChild(b);
  });
  pas.scrollLeft = x;
  const on = pas.querySelector('.on');
  if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  const h = histoStudio(c.id);
  $('#stannule').disabled = !h.av.length;
  $('#strefait').disabled = !h.ap.length;
  majValiderStudio(c, et.k);
  // l'étape Modèle : son éditeur 3D (12-studio2-modele.js), qui reste en place d'un changement à l'autre
  if (et.k === 'modele' || et.k === 'maquette' || et.k === 'animation' || et.k === 'jeu') {
    $('#stecorps').dataset.e = 'modele' + c.id;
    return montrerModeleStudio(c, $('#stecorps'), et.k);
  }
  quitterModeleStudio();
  // le corps
  const corps = $('#stecorps'),
    y = corps.dataset.e === et.k + c.id ? corps.scrollTop : 0,
    actif = document.activeElement && corps.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : '';
  corps.dataset.e = et.k + c.id;
  corps.innerHTML = '';
  const w = cree('div', 'stecol');
  if (n === 0) ficheStudio(w, c);
  else {
    // l'étape Concept : ses trois feuilles (12-studio5-concept.js)
    if (et.k === 'concept') {
      conceptStudio(w, c);
      // (le dessin fini : finir plus tard ou tout compléter, 12-studio8-completer.js ; la suite à la main reste en bas)
      if (n === c.etape) finConceptStudio(w, c);
    }
    else {
      // les outils de cette étape ne sont pas encore là : on le dit, et l'on garde des notes
      const v = cree('div', 'stbientot');
    v.append(
      ico(et.i),
      cree('b', '', et.n),
      cree('span', '', 'Les outils de cette étape arrivent dans une prochaine version du Studio. La carte peut déjà y avancer, et tu peux noter ici où tu en es.')
    );
    w.appendChild(v);
    }
    w.appendChild(cree('label', 'stlab', 'Notes de l’étape'));
    const ta = cree('textarea', 'stchamp');
    ta.rows = 3;
    ta.maxLength = 600;
    ta.value = c.notes[et.k] || '';
    ta.placeholder = 'Ce qui est fait, ce qui reste à faire…';
    ta.setAttribute('aria-label', 'Notes de l’étape ' + et.n);
    ta.addEventListener('change', () => ta.value.trim() !== (c.notes[et.k] || '') && changerStudio(c, x => (x.notes[et.k] = ta.value.trim())));
    w.appendChild(ta);
  }
  // avancer : la carte passe à l'étape suivante (ou vient à celle qu'on regarde)
  const bas = cree('div', 'stebas');
  if (n !== c.etape) {
    bas.appendChild(cree('span', 'sttx', 'La carte est à l’étape ' + ETAPES_STUDIO[c.etape].n + '.'));
    bas.appendChild(btnAcc('stgros contour', () => changerStudio(c, x => (x.etape = n)), cree('span', '', 'Amener la carte ici')));
  } else if (n < ETAPES_STUDIO.length - 1) {
    bas.appendChild(
      btnAcc('stgros' + (et.k === 'concept' ? ' contour' : ''), () => {
        STU.etape = suivanteStudio(n);
        changerStudio(c, x => (x.etape = suivanteStudio(n)));
      }, cree('span', '', (et.k === 'concept' ? 'Continuer à la main : ' : 'Étape finie : passer à ') + ETAPES_STUDIO[suivanteStudio(n)].n), ico('droite'))
    );
  }
  w.appendChild(bas);
  corps.appendChild(w);
  corps.scrollTop = y;
  if (actif) {
    const a = [...corps.querySelectorAll('[aria-label]')].find(q => q.getAttribute('aria-label') === actif);
    if (a && a.tagName !== 'BUTTON') a.focus();
  }
}
// ---------------------------------------------------------------- « Claude »
// des idées de demandes, par étape
const IDEES_STUDIO = {
  commande: ['Complète ma fiche', 'Propose 3 croquis de départ', 'Trouve-lui un meilleur nom'],
  concept: ['Propose 3 variantes', 'Dessine le dos et le profil', 'Monte-le en 3D'],
  maquette: ['Monte la maquette d’après le croquis', 'Vérifie la taille à côté d’un joueur', 'Passe au modèle'],
  modele: ['Ajoute les détails', 'Style céleste', 'Fais la version niveau 6'],
  animation: ['Fais flotter le drapeau', 'Fais que la porte s’ouvre', 'Adoucis le mouvement'],
  jeu: ['Prépare l’entrée dans le jeu', 'Fais une dernière vérification', 'Prends une belle photo']
};
// le message tout prêt pour son Claude (le fichier de la création est joint)
function messageClaudeStudio(c, n, demande) {
  const et = ETAPES_STUDIO[n],
    el = ELEMENTS_STUDIO.find(e => e[0] === c.element) || ELEMENTS_STUDIO[0],
    jeu = JEUX_STUDIO.find(j => j[0] === c.jeu) || JEUX_STUDIO[0];
  return [
    'Studio de l’Atelier · création ' + c.id + ' « ' + c.nom + ' » · étape ' + rangStudio(n) + ' sur 5 : ' + et.n + '.',
    'Ma demande : ' + demande,
    'La fiche de commande :',
    '– à quoi ça sert : ' + (c.sert || '(pas encore écrit)') + ' ;',
    '– taille : ' + (c.taille ? metresStudio(c.taille) + ' (un joueur mesure 1,80 m)' : '(pas encore choisie)') + ' ;',
    '– élément : ' + el[1] + ' ;',
    '– budget : ' + (c.budget ? trianglesStudio(c.budget).replace('tri.', 'triangles') : '(pas encore choisi)') + ' ;',
    '– pour ' + jeu[1] + ' (une proposition de dessin/modeles/' + jeu[0] + '/, clé « studio.' + slugStudio(c.nom) + ' ») ;',
    '– qui s’en occupe : ' + QUI_STUDIO[c.qui][0].toLowerCase() + ' ;',
    '– ' + (c.refs.length ? c.refs.length + ' image' + (c.refs.length > 1 ? 's' : '') + ' de référence, jointe' + (c.refs.length > 1 ? 's' : '') : 'pas d’image de référence') + '.',
    c.notes[et.k] ? 'Mes notes de l’étape : ' + c.notes[et.k] : '',
    'Le fichier joint studio-' + c.id + '-' + slugStudio(c.nom) + '.json est la création telle qu’elle est sur mon téléphone.',
    c.modele && c.modele.pieces && c.modele.pieces.length
      ? 'Le fichier joint ' + nomFichierModeleStudio(c) + ' est son modèle, écrit par le Studio (' + c.modele.pieces.length + ' pièces) : range-le tel quel dans dessin/modeles/' + jeu[0] + '/, ou pars de lui.'
      : '',
    'Pour que ton travail revienne dans ma carte du Studio : garde la ligne « .studio » du fichier avec l’id ' + c.id + ', ou, si ton modèle est du code ordinaire, écris à la fin du fichier : MODELS[\'studio.' + slugStudio(c.nom) + '\'].pourCarte = \'' + c.id + '\'; Si je t’ai demandé de compléter des étapes : la ligne « .retour » (§ 13), pas « .studio » ni « .pourCarte ».',
    'Comment faire : dessin/LISEZMOI.md § 13 (le Studio). Si une réponse manque, pose-moi tes questions d’abord. Pendant que tu',
    'travailles sur le modèle, montre chaque étape dans le Direct (python3 dessin/direct.py, LISEZMOI § 12).'
  ]
    .filter(Boolean)
    .join('\n');
}
// le fichier de la création (sans les vignettes : elles pèsent, et les images partent à côté)
function fichierStudio(c) {
  const o = JSON.parse(JSON.stringify(c));
  o.refs = o.refs.map(r => ({ id: r.id }));
  return new File([JSON.stringify({ studio: 1, carte: o }, null, 1)], 'studio-' + c.id + '-' + slugStudio(c.nom) + '.json', { type: 'application/json' });
}
// l'envoi : 'partage' (le partage du téléphone), 'enregistre' (pas de partage : le fichier téléchargé, le message copié) ou 'annule'
async function envoyerClaudeStudio(c, n, demande) {
  const texte = messageClaudeStudio(c, n, demande),
    fichiers = [fichierStudio(c)];
  // le modèle fait dans l'étape Modèle : son fichier .js, prêt pour dessin/modeles/ (12-studio2-modele.js)
  if (c.modele && c.modele.pieces && c.modele.pieces.length) fichiers.push(fichierModeleStudio(c));
  // les dessins du concept faits dans Planche (12-studio5-concept.js) : studio-<code>-concept-face.png…
  fichiers.push(...(await fichiersConceptStudio(c)));
  for (const [i, r] of c.refs.entries()) {
    const b = await imageStudio(r.id);
    if (b) fichiers.push(new File([b], 'studio-' + c.id + '-reference-' + (i + 1) + '.jpg', { type: 'image/jpeg' }));
  }
  await F3.copier(texte);
  try {
    if (navigator.canShare && navigator.share) {
      // tout ensemble si le téléphone le permet, sinon les dessins avec le message (ils comptent plus que le fichier), sinon le fichier
      const images = fichiers.filter(f => /^image\//.test(f.type));
      for (const files of [fichiers, images, fichiers.slice(0, 1)]) {
        const d = { files, text: texte, title: 'Studio · ' + c.nom };
        if (files.length && navigator.canShare(d)) {
          await navigator.share(d);
          return 'partage';
        }
      }
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'annule';
  }
  // pas de partage : la création et ses dessins sont enregistrés, l'un après l'autre
  for (const [i, f] of fichiers.entries()) {
    if (i) await new Promise(r => setTimeout(r, 150));
    const a = document.createElement('a'),
      u = URL.createObjectURL(f);
    a.href = u;
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  return 'enregistre';
}
function feuilleClaudeStudio(c, n) {
  if (!c) return;
  const et = ETAPES_STUDIO[n];
  feuilleStudio('Demander à Claude', f => {
    f.appendChild(
      cree('p', 'sttx', 'Écris ta demande : elle part à ton Claude avec la création, en un geste. Son travail se suit dans l’onglet Direct.')
    );
    const ta = cree('textarea', 'stchamp');
    ta.rows = 3;
    ta.maxLength = 500;
    ta.placeholder = 'Décris ton idée…';
    ta.setAttribute('aria-label', 'Ta demande à Claude');
    const idees = cree('div', 'stidees');
    for (const t of IDEES_STUDIO[et.k]) {
      idees.appendChild(
        btnAcc('', () => {
          ta.value = t + '.';
          ok.disabled = false;
        }, cree('span', '', t))
      );
    }
    const ok = btnAcc('stgros', async () => {
      const q = ta.value.trim();
      if (!q) return ta.focus();
      ok.disabled = true;
      const r = await envoyerClaudeStudio(c, n, q);
      ok.disabled = false;
      if (r === 'annule') return;
      fermerFeuilleStudio();
      changerStudio(c, x => {
        x.demandes.push({ t: Date.now(), q, e: et.k });
        if (x.demandes.length > 20) x.demandes.shift();
      });
      direStudio(r === 'partage' ? 'Envoyé. Le message est aussi copié.' : 'Fichiers enregistrés, message copié : envoie-les à ton Claude.');
    }, ico('envoi'), cree('span', '', 'Envoyer à mon Claude'));
    ok.id = 'stenvoi';
    ok.disabled = true;
    ta.addEventListener('input', () => (ok.disabled = !ta.value.trim()));
    f.append(ta, idees, ok);
  });
}
// Échap : la feuille, puis l'écran d'étape
document.addEventListener(
  'keydown',
  e => {
    if (e.key !== 'Escape' || !studioOuvert()) return;
    if (fermerFeuilleStudio() || (STU.ouverte && (fermerEtapeStudio(), true))) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true
);
