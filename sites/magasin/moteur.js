// Le moteur commun à tous les mélanges : rayons, produits, panier, créneaux, commandes.
// Rien ne part sur internet : tout reste dans le navigateur de la personne.
const RAYONS = [
  ['fruits', 'Fruits et légumes'], ['pain', 'Pain'], ['frais', 'Frais'], ['boucherie', 'Boucherie'],
  ['boissons', 'Boissons'], ['glaces', 'Glaces'], ['epicerie', 'Épicerie'], ['plage', 'Plage']
];
// id, rayon, nom, prix, unité, pas (en kilo), détail, mots pour la recherche
const PRODUITS = [
  ['tomates', 'fruits', 'Tomates', 3.9, 'kg', .25, 'Mûres à point, à manger dans les deux jours.', 'salade legume'],
  ['citrons', 'fruits', 'Citrons jaunes', .6, 'pièce', 0, 'Non traités après récolte.', 'agrume poisson'],
  ['oranges', 'fruits', 'Oranges à jus', 2.8, 'kg', .5, 'Trois ou quatre oranges font un grand verre.', 'agrume jus'],
  ['pommes', 'fruits', 'Pommes', 2.9, 'kg', .5, 'Croquantes et un peu acidulées.', 'fruit gouter'],
  ['courgettes', 'fruits', 'Courgettes', 2.6, 'kg', .25, 'Parfaites au barbecue, coupées en long.', 'legume grillade'],
  ['carottes', 'fruits', 'Carottes en botte', 2.2, 'botte', 0, 'Avec leurs fanes.', 'legume'],
  ['baguette', 'pain', 'Baguette tradition', 1.3, 'pièce', 0, 'Cuite le matin, gardée pour vous jusqu’au retrait.', 'pain'],
  ['boule', 'pain', 'Pain de campagne', 3.4, 'pièce', 0, 'Une boule de 500 g, tranchée si vous le demandez.', 'pain miche'],
  ['beurre', 'frais', 'Beurre demi-sel', 2.7, '250 g', 0, 'Au sel de mer, évidemment.', 'cremerie breton'],
  ['yaourts', 'frais', 'Yaourts nature', 2.4, 'les 2', 0, 'En pots de verre.', 'cremerie laitage'],
  ['lait', 'frais', 'Lait entier', 1.5, '1 L', 0, 'Bouteille d’un litre.', 'cremerie petit dejeuner'],
  ['oeufs', 'frais', 'Œufs plein air', 2.3, 'les 6', 0, 'Calibre moyen.', 'oeuf omelette'],
  ['camembert', 'frais', 'Camembert', 3.6, 'pièce', 0, 'Fait à cœur pour ce soir.', 'fromage'],
  ['traiteur', 'boucherie', 'Entrecôte', 28.9, 'kg', .25, 'Coupée à la commande par le boucher.', 'viande boeuf grillade barbecue'],
  ['saucisson', 'boucherie', 'Saucisson sec', 5.9, 'pièce', 0, 'Pour l’apéritif, tranché sur demande.', 'charcuterie apero'],
  ['eau', 'boissons', 'Eau de source', .7, '1,5 L', 0, 'Fraîche, sortie du frigo au retrait.', 'bouteille'],
  ['citronnade', 'boissons', 'Citronnade', 3.2, '75 cl', 0, 'Peu sucrée, à servir très froide.', 'limonade apero'],
  ['jus', 'boissons', 'Jus d’orange', 2.9, '1 L', 0, 'Cent pour cent fruit.', 'petit dejeuner'],
  ['glaces', 'glaces', 'Cornets vanille', 4.5, 'les 4', 0, 'Gardés au congélateur jusqu’à votre arrivée.', 'glace dessert'],
  ['batonnets', 'glaces', 'Bâtonnets aux fruits', 3.9, 'les 6', 0, 'Fraise et citron.', 'glace enfant sorbet'],
  ['confiture', 'epicerie', 'Confiture de fraise', 3.8, '370 g', 0, 'Pour les tartines du matin.', 'petit dejeuner'],
  ['miel', 'epicerie', 'Miel doux', 6.9, '250 g', 0, 'Liquide, facile à verser.', 'sucre tartine'],
  ['sardines', 'epicerie', 'Sardines à l’huile', 3.4, 'boîte', 0, 'Avec du pain frais et du beurre.', 'poisson conserve apero'],
  ['pates', 'epicerie', 'Spaghetti', 1.4, '500 g', 0, 'Prêts en neuf minutes.', 'pate'],
  ['chips', 'epicerie', 'Chips au sel de mer', 2.1, '150 g', 0, 'Pour le pique-nique.', 'apero'],
  ['plage', 'plage', 'Parasol', 24.9, 'pièce', 0, 'Un mètre quatre-vingts, avec sa housse.', 'soleil ete'],
  ['bouee', 'plage', 'Bouée', 9.9, 'pièce', 0, 'À gonfler sur place, pour les plus de six ans.', 'enfant baignade ete']
].map(([id, rayon, nom, prix, unite, pas, detail, mots]) => ({ id, rayon, nom, prix, unite, pas: pas || 1, kilo: !!pas, detail, mots }));
const nomRayon = p => RAYONS.find(r => r[0] === p.rayon)[1];
const P = Object.fromEntries(PRODUITS.map(p => [p.id, p]));
// les promos du moment, inventées pour l'exemple : le nouveau prix de chaque produit
const PROMOS = { citrons: .45, baguette: 1, tomates: 2.9, jus: 2.2, camembert: 2.7, batonnets: 2.9, miel: 5.5, bouee: 6.9 };
const poserPromos = () => { for (const id in PROMOS) { P[id].avant = P[id].prix; P[id].prix = PROMOS[id]; P[id].moins = Math.round((1 - P[id].prix / P[id].avant) * 100) } RAYONS.unshift(['promos', 'Promos']) };
const duRayon = id => PRODUITS.filter(p => id === 'promos' ? p.avant : p.rayon === id);
const dimanche = (() => { const d = new Date(); d.setDate(d.getDate() + (7 - d.getDay()) % 7); return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er ') })();
const OUVRE = 7.5, FERME = 19.5;

const lire = (k, d) => { if (APERCU) return d; try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const garder = (k, v) => { if (!APERCU) try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const euros = n => n.toFixed(2).replace('.', ',') + ' €';
const sansAccent = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/’/g, ' ');
const heure = h => Math.floor(h) + ' h' + (h % 1 ? ' ' + String(Math.round(h % 1 * 60)).padStart(2, '0') : '');
const combien = (p, q) => p.kilo ? (q < 1 ? Math.round(q * 1000) + ' g' : String(q).replace('.', ',') + ' kg') : String(q);
const barre = (p, q = 1) => p.avant ? `<s>${euros(p.avant * q)}</s> ` : '';
const prixUnite = p => euros(p.prix) + (p.kilo ? ' le kilo' : p.unite === 'pièce' ? ' pièce' : ', ' + p.unite);

const Magasin = {
  cle: 'magasin-' + CODE, ecoute: [],
  init() { this.panier = lire(this.cle + '-panier', {}); for (const k in this.panier) if (!P[k]) delete this.panier[k]; this.commande = lire(this.cle + '-commande', null); this.nom = lire(this.cle + '-nom', 'Votre magasin') },
  change(quoi, id) { garder(this.cle + '-panier', this.panier); garder(this.cle + '-commande', this.commande); this.ecoute.forEach(f => f(quoi, id)) },
  ajoute(id, sens = 1) { const p = P[id], q = Math.max(0, +((this.panier[id] || 0) + sens * p.pas).toFixed(2)); if (q) this.panier[id] = Math.min(q, p.kilo ? 10 : 30); else delete this.panier[id]; this.change(sens > 0 ? 'plus' : 'moins', id) },
  lignes(panier = this.panier) { return Object.entries(panier).map(([id, q]) => ({ p: P[id], q, prix: Math.round(P[id].prix * q * 100 + 1e-6) / 100 })) },
  total(panier) { return this.lignes(panier).reduce((s, l) => s + l.prix, 0) },
  gain(panier = this.panier) { return this.lignes(panier).reduce((s, { p, q }) => s + (p.avant ? (p.avant - p.prix) * q : 0), 0) },
  aBord(panier = this.panier) { return Object.keys(panier).filter(id => P[id].avant).length },
  articles() { return this.lignes().reduce((s, l) => s + (l.p.kilo ? 1 : l.q), 0) },
  cherche(t) { const m = sansAccent(t).split(/\s+/).filter(Boolean); return PRODUITS.filter(p => { const s = sansAccent(p.nom + ' ' + p.mots + ' ' + nomRayon(p)); return m.every(x => s.includes(x.replace(/s$/, ''))) }) },
  // les cinq prochains jours ; aujourd'hui seulement s'il reste au moins une heure de préparation
  jours() {
    const n = new Date(), h = n.getHours() + n.getMinutes() / 60, r = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + i), de = i ? 8 : Math.max(8, Math.ceil((h + 1) * 2) / 2);
      if (de <= 19) r.push({ nom: i === 0 ? 'Aujourd’hui' : i === 1 ? 'Demain' : d.toLocaleDateString('fr-FR', { weekday: 'long' }), date: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er '), de, a: 19 })
    } return r
  },
  valide({ jour, h, prenom, tel }) { this.commande = { no: 100 + Math.floor(Math.random() * 900), jour, h, prenom, tel, panier: { ...this.panier }, total: this.total(), faits: [], etat: 'recue' }; this.panier = {}; this.change('valide') },
  coche(id) { const f = this.commande.faits, i = f.indexOf(id); i < 0 ? f.push(id) : f.splice(i, 1); if (this.commande.etat !== 'prete') this.commande.etat = f.length ? 'prepare' : 'recue'; this.change('coche') },
  prete() { this.commande.etat = 'prete'; this.change('prete') },
  efface() { this.commande = null; this.change('efface') },
  baptise(n) { this.nom = n.trim().slice(0, 28) || 'Votre magasin'; garder(this.cle + '-nom', this.nom); this.change('nom') }
};
if (MIX.ouverture === 6) poserPromos();
Magasin.init();
