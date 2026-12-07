// L'écran où l'on est, gardé pour le rechargement (demandé par Frédéric le 03/12 : « rafraîchi ≠ page précédente ? BUG! »).
// À chaque changement d'écran (un toucher, une touche, un défilement, un nouveau modèle) et quand la page se cache ou se recharge,
// sessionStorage « atelier.ecran.<page> » garde : l'écran (accueil et sa page, son filtre, sa recherche, son tri, l'endroit où l'on avait
// défilé ; la page 3D, et à part, dans « atelier.page3d.<page> », sa catégorie et l'endroit où l'on a défilé : 12-page3d.js ; la scène ;
// Comparer ; Retoucher ; la liste plein écran, qui ne sert plus qu'à choisir un modèle pour une scène, compte pour la scène), l'adresse (#m=… : le modèle et ses réglages) et
// l'angle de la vue. Un rechargement (le bouton du navigateur, « tirer pour rafraîchir », ou le téléphone qui recharge tout seul une
// page restée longtemps en arrière-plan) rouvre le même écran (13-demarrage.js). sessionStorage est vidé à chaque nouvelle ouverture
// de l'appli (nouvel onglet, appli relancée depuis l'écran d'accueil du téléphone) : elle s'ouvre alors sur l'accueil, comme avant.
// Un lien #m=… (une autre adresse que celle gardée) ouvre toujours ce modèle en 3D.
// une clé par île (« atelier.ecran.index.html »…) : en revenant en arrière d'une île à l'autre, chacune retrouve son écran
const ECRAN = { cle: 'atelier.ecran.' + PAGE, t: 0, pret: false };
// ce qu'on voit maintenant
function ecranCourant() {
  const o = { page: PAGE, h: location.hash, cam: [vue.az, vue.el, vue.d, vue.tx, vue.ty, vue.tz].map(x => Math.round(x * 1e4) / 1e4) };
  if (accOuvert()) {
    const p = $(PAGES_ACC[ACC.page]);
    Object.assign(o, { e: 'accueil', p: ACC.page, f: ACC.filtre, q: ACC.q, tri: ACC.tri, y: p ? Math.round(p.scrollTop) : 0 });
  } else if (DI.on) o.e = 'direct';
  // le Studio (12-studio.js) : le tableau, la carte choisie, l'écran d'étape ouvert
  else if (studioOuvert()) Object.assign(o, { e: 'studio', sc: STU.choisie, so: STU.ouverte ? 1 : 0, se: STU.etape });
  else if (SC.on) Object.assign(o, { e: 'scene', id: SCST.cur });
  else if (CP.on) o.e = 'comparer';
  else if (R.on) o.e = 'retouche';
  else o.e = '3d';
  // l'éditeur de la page 3D (étape 4 : 12-page3d.js), ouvert ou non ; il le reste sous Retoucher, une scène, Comparer
  if (o.e !== 'accueil' && ED.on) o.ed = 1;
  return o;
}
function noterEcran() {
  clearTimeout(ECRAN.t);
  if (!ECRAN.pret) return;
  try {
    sessionStorage.setItem(ECRAN.cle, JSON.stringify(ecranCourant()));
    // la page 3D : son projet, sa catégorie, sa recherche, l'endroit où l'on a défilé (12-page3d.js)
    if (P3.pret) sessionStorage.setItem('atelier.page3d.' + PAGE, JSON.stringify(etat3()));
  } catch (_) {}
}
// un peu après le geste (l'écran a fini de changer)
function noterEcranBientot() {
  clearTimeout(ECRAN.t);
  ECRAN.t = setTimeout(noterEcran, 250);
}
// l'écran gardé, s'il est pour cette page et pour la même adresse (ou sans adresse : le retour de Planche) ; sinon null
function lireEcran() {
  let o = null;
  try {
    o = JSON.parse(sessionStorage.getItem(ECRAN.cle) || 'null');
  } catch (_) {}
  if (!o || typeof o !== 'object' || o.page !== PAGE || !o.e) return null;
  if (location.hash && location.hash !== o.h) return null;
  return o;
}
// l'angle de la vue gardé (après le recentrage du départ)
function remettreAngle(o) {
  const c = o && o.cam;
  if (!Array.isArray(c) || c.length !== 6 || !c.every(Number.isFinite)) return;
  [vue.az, vue.el, vue.d, vue.tx, vue.ty, vue.tz] = c;
  markDirty();
}
for (const ev of ['click', 'keyup', 'pointerup', 'input', 'change']) document.addEventListener(ev, noterEcranBientot, true);
document.addEventListener('scroll', noterEcranBientot, true);
cv.addEventListener('wheel', noterEcranBientot, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') noterEcran();
});
window.addEventListener('pagehide', noterEcran);
