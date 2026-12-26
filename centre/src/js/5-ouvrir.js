// « Ouvrir » (26/12) : un chantier validé se lance pour de vrai. On QUITTE le centre pour `ouvrir.html`, une page presque vide (une barre
// de retour et la page du chantier) : toute la mémoire du téléphone est pour elle. Posée par-dessus le centre, elle figeait l'iPhone.
// Une barre à nous, car depuis l'icône de l'écran d'accueil l'iPhone n'a pas de bouton « retour ».
// La page est celle que le chantier a montrée (`--page`) : seulement une page de ce site, jamais le centre lui-même.
function pageDe(f) {
  const p = String((f && f.page) || '').replace(/index\.html$/, '');
  return /^[\w-][\w\-./?=&#]*$/.test(p) && !p.includes('..') && !p.startsWith('centre/') ? p : '';
}
function ouvrirPage(f) {
  const p = pageDe(f);
  if (p) location.replace('ouvrir.html?p=' + encodeURIComponent(p) + '&t=' + encodeURIComponent(f.titre || ''));
}
