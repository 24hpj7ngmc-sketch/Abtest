// La recette lue dans l'adresse : ?mix=ouverture-rayons-retrait. Chaque morceau garde son style à lui, chargé ici.
const Q = new URLSearchParams(location.search), APERCU = Q.has('apercu'), MIX = {};
const RECETTE = lireMix('magasin', Q.get('mix')); CATALOGUE.magasin.lignes.forEach((l, i) => MIX[l.id] = RECETTE[i]);
const CODE = RECETTE.join('-'), STYLE = MIX.ouverture === 6 ? 5 : MIX.ouverture;
for (const f of ['polices', 'base', 'ouverture-' + STYLE, 'rayons-' + MIX.rayons, 'retrait-' + MIX.retrait]) document.write(`<link rel="stylesheet" href="styles/${f}.css">`);
