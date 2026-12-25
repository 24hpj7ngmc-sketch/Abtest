// « Tout » (étape 5 de l'Atelier pro, commande de Frédéric du 03/12, 21 h 14 à 21 h 23) : un projet de plus dans le volet, qui réunit tous
// les modèles des trois îles. C'est celui qu'on voit en arrivant sur la page 3D. Chaque île reste une page à part (index.html, toit.html,
// ile.html) ; pour montrer dans la vitrine un modèle d'une autre île sans changer de page, la page charge à la demande le « lot » de cette
// île : dessin/lots/<île>.js, fabriqué par fabriquer.py (lot()) : ses modèles, ses propositions et son catalogue, dans une fonction à part
// (les noms des trois îles ne se marchent pas dessus), avec le kit K de la page (le même dans les trois îles : fabriquer.py le vérifie).
// Un modèle d'une autre île garde sa clé « page|clé » partout (statut, favori, vignette, Récemment) ; sa clé de fabrication est aussi
// « page|clé » (cleModele, fonctionModele : 04-etat.js) ; ses retouches faites sur ce téléphone (dans son île) s'y appliquent. « Ouvrir » (l'éditeur, Retoucher,
// Comparer, les scènes) l'ouvre sur sa page, dans « Tout ».
// Les catégories de « Tout » sont réunies par nom : « Héros » additionne les héros des trois îles (categorieDe, 12-organiser.js).
const TOUT = 'tout';
const enTout = () => P3.ctx === TOUT;
const LOTS_FICHIER = { 'index.html': 'lots/index.js', 'toit.html': 'lots/toit.js', 'ile.html': 'lots/ile.js' };
const AUTRES_PAGES = Object.keys(PAGES_NOM).filter(p => p !== PAGE);
// etat : « page » → 'charge', 'pret' ou 'erreur' ; items : « page » → les entrées de son catalogue ; voulu : un modèle d'une autre île à
// montrer dès que son lot est là (l'adresse « #m=page|clé », après un rechargement)
const LOT = { etat: {}, items: {}, attente: {}, voulu: null };
function chargerLot(page) {
  if (LOT.attente[page]) return LOT.attente[page];
  LOT.etat[page] = 'charge';
  return (LOT.attente[page] = new Promise(fin => {
    const s = document.createElement('script');
    s.src = LOTS_FICHIER[page];
    s.async = true;
    s.onload = () => {
      try {
        preparerLot(page);
        LOT.etat[page] = 'pret';
      } catch (e) {
        erreurs.push('lot ' + page + ' : ' + e.message);
        LOT.etat[page] = 'erreur';
      }
      fin(LOT.etat[page] === 'pret');
    };
    // sans réseau (ou sans le fichier) : « Tout » montre les modèles de cette île seulement ; on réessaiera plus tard
    s.onerror = () => {
      LOT.etat[page] = 'erreur';
      LOT.attente[page] = null;
      s.remove();
      fin(false);
    };
    document.head.appendChild(s);
  }));
}
// les entrées du catalogue d'une autre île, comme 02-catalogue.js le fait pour celle-ci (les nouveaux modèles des propositions dans leurs
// groupes « Propositions » et « Inspiration ») ; chacune garde sa page (it.page) et son lot (it.lot)
function preparerLot(page) {
  const L = window.LOTS && window.LOTS[page];
  if (!L || !L.CAT) throw new Error('lot vide');
  const M = L.MODELS,
    items = [];
  for (const g of L.CAT.groupes)
    for (const it of g.items) {
      it.groupe = g.nom;
      it.id = it.id || it.k;
      items.push(it);
    }
  const prop = new Set(L.PROPOS || []);
  const nouveaux = [...prop].filter(k => !items.some(i => i.k === k || i.id === k));
  const nom = k => (M[k] && typeof M[k].nom === 'string' && M[k].nom) || k;
  const ex = k => {
    const n = (M[k] && M[k].exemplaires) | 0;
    return n > 1 ? Math.min(6, n) : 0;
  };
  const depart = k => {
    const o = {};
    for (const c of ['az', 'el', 'zoom', 'sol', 'ref']) if (M[k] && typeof M[k][c] === 'number') o[c] = M[k][c];
    return o;
  };
  // un héros proposé (MODELS['…'].heros = true) : réglages Élément et Armé, comme dans 02-catalogue.js
  const heros = k => (M[k] && M[k].heros === true ? { t: 'hero', el0: typeof M[k].el0 === 'string' ? M[k].el0 : 'feu' } : {});
  const item = k =>
    Object.assign(ex(k) ? { k, id: k, n: nom(k), t: 'bat', ex: ex(k), nmax: ex(k) } : { k, id: k, n: nom(k), t: 'obj' }, heros(k), depart(k));
  const inspi = k => M[k] && M[k].inspiration === true;
  for (const [g, L2] of [
    ['Propositions : nouveaux modèles', nouveaux.filter(k => !inspi(k))],
    ['Inspiration : créé par ton Claude', nouveaux.filter(inspi)]
  ])
    for (const k of L2) items.unshift(Object.assign(item(k), { groupe: g }));
  L.groupes = [...new Set(items.map(i => i.groupe))].filter(g => g !== MIENS);
  // les mondes vierges de cette île, faits sur ce téléphone (12-nouveau.js)
  viergesDuLot(page, L, items);
  for (const it of items) {
    it.page = page;
    it.lot = L;
  }
  LOT.items[page] = items;
  // une fiche en attente faite en 3D dans cette île : remplacée par le modèle
  remplacerFichesFaites();
}
// « Tout » s'affiche : les lots qui manquent se chargent, puis la page se refait (au même endroit) et le modèle attendu s'affiche
function chargerLots() {
  for (const p of AUTRES_PAGES) {
    if (LOT.etat[p] === 'pret' || LOT.etat[p] === 'charge') continue;
    chargerLot(p).then(ok => {
      if (!ok) return;
      montrerVoulu();
      if (P3.pret && enTout()) rafraichir3();
    });
  }
}
function montrerVoulu() {
  const v = LOT.voulu;
  if (!v || LOT.etat[v.page] !== 'pret') return;
  LOT.voulu = null;
  const h = lireHash(v.h);
  if (h && S.it !== h.it) {
    ouvrirModele(h.it, Object.assign({}, h.opts, { nohash: false }));
    suivre3(h.it);
  }
}
// un modèle d'une autre île (par sa page et sa clé), s'il est chargé
const itemAilleurs = (page, id) => (LOT.items[page] || []).find(i => i.id === id) || null;
// les modèles de « Tout » : ceux de cette île, puis ceux des lots chargés (sans ceux qu'on a supprimés)
function entreesTout() {
  // (sans les sortis ni les jumeaux d'une île à l'autre : 11-tri.js)
  const vus = new Set(),
    neuf = i => {
      const j = jumeau(refM(i));
      return !estSupprime(i) && !estSorti(refM(i)) && !vus.has(j) && vus.add(j);
    };
  const E = TOUS.filter(neuf).map(entreeDe);
  for (const p of AUTRES_PAGES)
    for (const it of LOT.items[p] || []) if (neuf(it)) E.push({ r: refM(it), page: p, id: it.id, it, n: it.n, ici: false });
  return E;
}
// le nombre de modèles des trois îles, chacun une fois (la tuile « Tout »), d'après la liste des vignettes
function nbTout() {
  return new Set(
    Object.keys(VIGS_DEPOT)
      .filter(r => !estSorti(r) && !(r.startsWith(PAGE + '|') && SUPPR.has(r.slice(PAGE.length + 1))))
      .map(jumeau)
  ).size;
}
