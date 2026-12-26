// « Ouvrir » (26/12) : un chantier validé se lance pour de vrai, par-dessus le centre, avec un retour toujours visible.
// Dans un cadre, pas dans un autre onglet : depuis l'icône de l'écran d'accueil, l'iPhone n'a pas de bouton « retour ».
const OUV = { el: null };
// la page du chantier : celle qu'il a montrée en travaillant (`--page`), seulement une page de ce site, jamais le centre lui-même
function pageDe(f) {
  const p = String((f && f.page) || '').replace(/index\.html$/, '');
  return /^[\w-][\w\-./?=&#]*$/.test(p) && !p.includes('..') && !p.startsWith('centre/') ? '../' + p : '';
}
function ouvrirPage(f) {
  const u = pageDe(f);
  if (!u || OUV.el) return;
  const el = (OUV.el = cree('section')),
    tete = cree('div', 'ouvtete'),
    vue = cree('iframe');
  el.id = 'ouverte';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', f.titre);
  vue.title = f.titre;
  vue.allow = 'fullscreen; geolocation; camera; microphone; autoplay; accelerometer; gyroscope';
  vue.src = u;
  tete.append(
    btnAcc('', fermerPage, ico('gauche'), cree('span', '', 'Centre de contrôle')),
    cree('b', '', f.titre)
  );
  el.append(tete, vue);
  document.body.append(el);
}
function fermerPage() {
  if (!OUV.el) return;
  OUV.el.remove();
  OUV.el = null;
}
