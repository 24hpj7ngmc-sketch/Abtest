// « Reprendre » : ce qui a été modifié, pas ce qu'on a seulement regardé (demandé par Frédéric le 03/12 : « reprendre = seulement les
// modèles modifiés, pas tout l'historique de ce qu'on regarde »). L'historique de ce qu'on regarde reste dans la collection Récents.
// Comptent, du plus récent au plus ancien :
// - sur ce téléphone, dans l'appli : une retouche enregistrée (12-retouche.js, « atelier.retouches » : la date de chaque variante), un
//   dessin de Planche créé ou changé (base IndexedDB « planche » de Planche, lue sans rien y écrire : sa date « modifieLe »), une scène
//   créée ou changée (12-scenes.js : sa date « mq ») ;
// - hors de l'appli : une proposition de dessin/modeles/ créée ou changée par le Claude du dessinateur, un dessin envoyé dans
//   dessin/images/ (DATES_DEPOT, les dates de git lues par fabriquer.py ; sans historique git, pas de date).
// Ne comptent pas : ouvrir, tourner, comparer, le rangement (favori, statut, projet, nom). Une chose modifiée de plusieurs façons
// (retouchée et changée par Claude) n'a qu'une carte : la plus récente. Sans date (fait avant cette mise à jour) : à la fin, sans date.
// La page « Modifiés » (#apmo, « Tout voir ») les montre tous, avec leur type et leur date.
const MODIF_TYPES = {
  retouche: 'Retouché dans l’app',
  dessin: 'Dessin 2D',
  scene: 'Scène',
  claude: 'Modifié par Claude',
  envoi: 'Dessin envoyé'
};
// les dessins de Planche (lus une fois par ouverture de l'accueil) et leurs vignettes (adresses d'objets, gardées)
const PL = { items: null, lu: false, urls: new Map(), base: null };
// la base de Planche, ouverte comme Planche l'ouvre (même version, mêmes rayons) : l'ouvrir ici ne la change jamais
function basePlanche() {
  if (PL.base) return PL.base;
  PL.base = new Promise((res, rej) => {
    try {
      const r = indexedDB.open('planche', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        for (const n of ['dessins', 'blobs', 'brouillons']) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n);
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
      r.onblocked = () => rej(new Error('bloquée'));
    } catch (e) {
      rej(e);
    }
  });
  PL.base.catch(() => (PL.base = null));
  return PL.base;
}
function lireBase(rayon, cle) {
  return basePlanche().then(
    d =>
      new Promise((res, rej) => {
        const tx = d.transaction(rayon, 'readonly'),
          o = tx.objectStore(rayon),
          g = cle === undefined ? o.getAll() : o.get(cle);
        g.onsuccess = () => res(g.result);
        g.onerror = () => rej(g.error);
      })
  );
}
// les dessins de Planche (une fois ; puis la page ouverte de l'accueil se refait)
function chargerPlanche(forcer) {
  if (PL.lu && !forcer) return;
  PL.lu = true;
  if (!window.indexedDB) return;
  lireBase('dessins')
    .then(l => {
      PL.items = (l || [])
        .filter(m => m && m.id)
        .map(m => ({
          id: String(m.id),
          titre: String(m.titre || 'Sans titre'),
          q: +m.modifieLe || +m.creeLe || 0,
          vignette: m.vignette || '',
          // l'image entière (étape 5 : « Envoyer à ton Claude » d'une fiche liée à ce dessin, 12-nouveau.js)
          image: m.image || ''
        }));
      rafraichirAcc();
    })
    .catch(() => (PL.items = []));
}
const dessinPlanche = id => (PL.items || []).find(d => d.id === id) || null;
// la vignette d'un dessin de Planche (son image réduite, gardée par Planche)
function imgPlanche(d) {
  const w = cree('span', 'vigw');
  const i = cree('img', 'vig');
  i.alt = '';
  // avant l'image (ou sans image) : l'icône des dessins
  const ic = ico('image', 'avigic');
  w.appendChild(ic);
  if (d && d.vignette) {
    const mettre = u => {
      i.src = u;
      ic.remove();
    };
    if (PL.urls.has(d.vignette)) mettre(PL.urls.get(d.vignette));
    else
      lireBase('blobs', d.vignette)
        .then(b => {
          if (!b) return;
          const u = URL.createObjectURL(b);
          PL.urls.set(d.vignette, u);
          mettre(u);
        })
        .catch(() => {});
  }
  w.appendChild(i);
  return w;
}
// une date ISO ou un nombre de millisecondes → millisecondes (0 : pas de date)
const enMs = v => (typeof v === 'number' ? v : Date.parse(v || '') || 0);
// le modèle d'une clé de MODELS gardée par une retouche : sur cette île, ou sur l'île qui a cette clé (les vignettes prêtes d'avance)
function refDeCle(k, page) {
  if (page && page !== PAGE) return page + '|' + k;
  const it = TOUS.find(i => i.k === k) || parCle(k);
  if (it) return PAGE + '|' + it.id;
  const r = Object.keys(VIGS_DEPOT).find(x => x.endsWith('|' + k));
  return r || (page || PAGE) + '|' + k;
}
// toutes les choses modifiées : { cle, type, q (ms, 0 sans date), n (nom), et selon la chose : e (modèle, deRef), d (dessin de Planche),
// s (scène), p (chemin d'un dessin envoyé) }, la plus récente d'abord
function modifications() {
  const L = new Map();
  const mettre = (cle, o) => {
    const a = L.get(cle);
    if (!a || o.q > a.q) L.set(cle, Object.assign(a ? { types: a.types } : { types: [] }, o));
    const b = L.get(cle);
    if (!b.types.includes(o.type)) b.types.push(o.type);
  };
  // les retouches de ce téléphone
  for (const k in RET.local) {
    const t = RET.local[k];
    const qs = Object.values(t.variantes || {}).map(v => enMs(v.quand));
    if (!qs.length) continue;
    const r = refDeCle(t.cle || k, t.page);
    mettre('m:' + r, { type: 'retouche', q: Math.max(...qs), r });
  }
  // les propositions changées par le Claude du dessinateur (git)
  for (const r in DATES_DEPOT.m || {}) mettre('m:' + r, { type: 'claude', q: enMs(DATES_DEPOT.m[r]), r });
  // les scènes créées ou changées ici (pas une scène partagée qu'on n'a pas touchée)
  for (const s of SCST.l) {
    const q = s.mq || (s.partagee ? 0 : s.q || 0);
    if (s.mq || !s.partagee) mettre('s:' + s.id, { type: 'scene', q, s });
  }
  // les dessins de Planche
  for (const d of PL.items || []) mettre('d:' + d.id, { type: 'dessin', q: d.q, d });
  // les dessins envoyés (git)
  for (const p in DATES_DEPOT.i || {}) mettre('i:' + p, { type: 'envoi', q: enMs(DATES_DEPOT.i[p]), p });
  const out = [];
  for (const [cle, o] of L) {
    o.cle = cle;
    if (o.r) {
      o.e = deRef(o.r);
      if (o.e.ici && (!o.e.it || estSupprime(o.e.it))) continue;
      o.n = o.e.n;
    } else if (o.s) o.n = o.s.nom;
    else if (o.d) o.n = o.d.titre;
    else o.n = nomDessin(o.p);
    out.push(o);
  }
  return out.sort((a, b) => (b.q || 0) - (a.q || 0) || a.n.localeCompare(b.n, 'fr'));
}
// « il y a 2 h », « hier », « 28 nov. » (et l'année si ce n'est pas celle-ci)
function quandModif(q) {
  if (!q) return '';
  const now = new Date(),
    d = new Date(q),
    min = Math.round((now - d) / 60000);
  const jour = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const ecart = Math.round((jour(now) - jour(d)) / 864e5);
  if (ecart <= 0) {
    if (min < 1) return 'à l’instant';
    if (min < 60) return 'il y a ' + min + ' min';
    return 'il y a ' + Math.round(min / 60) + ' h';
  }
  if (ecart === 1) return 'hier';
  const o = { day: 'numeric', month: 'short' };
  if (d.getFullYear() !== now.getFullYear()) o.year = 'numeric';
  return d.toLocaleDateString('fr-FR', o);
}
// la ligne « ce qui a été fait · quand »
const texteModif = o => MODIF_TYPES[o.type] + (o.q ? ' · ' + quandModif(o.q) : '');
// rouvrir la chose au bon endroit : le modèle en 3D, le dessin dans Planche, la scène, le dessin envoyé en grand
function ouvrirModif(o) {
  if (o.e) return ouvrirDepuisAcc(o.e);
  if (o.d) return versPlanche('&d=' + encodeURIComponent(o.d.id));
  if (o.s) {
    const pg = o.s.page || 'index.html';
    return pg === PAGE ? depuisAccueil(() => entrerScene(o.s.id))() : allerA(pg, '', 'scene:' + o.s.id);
  }
  if (o.p) voirDessinEnvoye(o.p);
}
// un dessin envoyé (dessin/images/), en grand ; et le modèle qui en est tiré, s'il y en a un sur cette île
function voirDessinEnvoye(p) {
  const court = p.replace(/^images\//, '');
  const it = TOUS.find(i => {
    const f = MODELS[cleModele(i)];
    return f && ((f.dessins || []).includes(court) || (f.origine && f.origine.dessin === p));
  });
  feuilleM(nomDessin(p), c => {
    const im = cree('img', 'mmimage');
    im.src = p;
    im.alt = nomDessin(p);
    c.appendChild(im);
    if (it)
      c.appendChild(
        bouton('Voir le modèle « ' + it.n + ' » en 3D', false, () => {
          fermerM();
          ouvrirDepuisAcc(entreeDe(it));
        })
      );
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}
// les options d'une carte : celles du modèle ; pour un dessin ou une scène : l'ouvrir, l'ajouter à un projet (12-projets.js)
function optionsModif(o) {
  if (o.e) return optionsEntree(o.e);
  if (o.d) return optionsChose('d:' + o.d.id, o.n);
  if (o.s) return optionsChose('s:' + o.s.id, o.n);
  ouvrirModif(o);
}
// la vignette d'une chose modifiée
function vignetteModif(o) {
  if (o.e) return imgVignette(o.r, o.e.it ? o.e.it.groupe : '');
  if (o.d) return imgPlanche(o.d);
  if (o.s) return vignetteScene(o.s);
  const w = cree('span', 'vigw');
  const im = cree('img', 'vig');
  im.src = o.p;
  im.alt = '';
  im.loading = 'lazy';
  im.decoding = 'async';
  w.appendChild(im);
  return w;
}
// une scène en vignette : celle de son premier modèle (ou l'icône des scènes)
function vignetteScene(s) {
  const pg = s.page || 'index.html';
  if (s.items && s.items.length) return imgVignette(pg + '|' + s.items[0].m, '');
  const w = cree('span', 'vigw');
  w.appendChild(ico('calques', 'avigic'));
  return w;
}
// une carte de « Reprendre » : la vignette, le nom, ce qui a été fait et quand ; ⋯ ou l'appui long : ses options
function carteModif(o) {
  const w = cree('div', 'acarte');
  w.dataset.m = o.cle;
  const b = btnAcc('acmain', () => ouvrirModif(o));
  b.setAttribute('aria-label', 'Ouvrir ' + o.n);
  b.appendChild(vignetteModif(o));
  b.appendChild(cree('b', '', o.n));
  // ce qui a été fait, puis quand (sur deux lignes : la carte est étroite)
  const m = cree('span', 'acmeta acmod');
  m.appendChild(cree('span', 'ail', MODIF_TYPES[o.type]));
  const l2 = cree('span', 'aqd');
  l2.appendChild(iconesParcours(parcoursDe(o.e || o)));
  if (o.q) l2.appendChild(cree('span', '', quandModif(o.q)));
  m.appendChild(l2);
  b.appendChild(m);
  appuiLong(b, () => optionsModif(o));
  const op = btnAcc('aopt', () => optionsModif(o), ico('points'));
  op.setAttribute('aria-label', 'Options de ' + o.n);
  w.append(b, op);
  return w;
}
// la page « Modifiés » (Tout voir) : une ligne par chose, du plus récent au plus ancien
function remplirModifsAcc() {
  const c = $('#apmo');
  c.innerHTML = '';
  teteAcc(c, 'Modifiés', 'Ce que tu as modifié dans l’appli, et ce que ton Claude a fait ou reçu, du plus récent au plus ancien.');
  const L = modifications();
  const g = cree('div', 'alignes');
  g.id = 'amodifs';
  if (!L.length) g.appendChild(cree('p', 'avide', 'Ce que tu modifies apparaîtra ici.'));
  for (const o of L) {
    const l = cree('div', 'alig');
    l.dataset.m = o.cle;
    const b = btnAcc('amod', () => ouvrirModif(o));
    b.appendChild(vignetteModif(o));
    const tx = cree('span', 'atx');
    const nm = cree('span', 'anm');
    nm.appendChild(cree('b', '', o.n));
    tx.appendChild(nm);
    tx.appendChild(cree('span', 'ameta', texteModif(o)));
    b.appendChild(tx);
    b.appendChild(colOrigine(o.e || o));
    appuiLong(b, () => optionsModif(o));
    const op = btnAcc('aopt', () => optionsModif(o), ico('points'));
    op.setAttribute('aria-label', 'Options de ' + o.n);
    l.append(b, op);
    g.appendChild(l);
  }
  c.appendChild(g);
}
// ouvrir un dessin de Planche (« d:<id> ») ou une scène (« s:<id> »)
function ouvrirChose(cle) {
  const id = cle.slice(2);
  if (cle.startsWith('d:')) return versPlanche('&d=' + encodeURIComponent(id));
  const s = SCST.l.find(x => x.id === id);
  if (s) ouvrirModif({ s });
}
// les options d'un dessin de Planche ou d'une scène : l'ouvrir, l'ajouter à un projet (ou l'en retirer, dans la liste du projet)
function optionsChose(cle, nom) {
  feuilleM(nom, c => {
    c.appendChild(
      bouton(cle.startsWith('d:') ? 'Ouvrir dans Planche' : 'Ouvrir la scène', false, () => {
        fermerM();
        ouvrirChose(cle);
      })
    );
    boutonRetirer(c, cle);
    boutonProjets(c, cle, nom);
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}
