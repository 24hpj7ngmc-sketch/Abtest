// Glisser depuis le Studio, le Direct et la Bibliothèque (25/12, « une fois au studio, je suis bloqué ») : la suite de 12-glisser.js.
// - Studio : vers la droite, l'Accueil ; vers la gauche, le Direct. Les colonnes gardent leur défilement : tant qu'elles peuvent encore
//   défiler dans le sens du doigt, c'est lui ; arrivées au bout (ou dès le départ, vers l'Accueil), le même geste change d'onglet ;
// - Direct : vers la droite, le Studio ; vers la gauche, la Bibliothèque ; pas depuis la vue 3D (elle tourne) ni la rangée des étapes ;
// - Bibliothèque : vers la droite, le Direct ; vers la gauche, un petit rebond ;
// - sur la barre du haut, le geste change toujours d'onglet.
// Rien ne part de l'écran d'une étape (dessin, vue 3D), d'une feuille ouverte, d'un champ, ni des 20 px du bord gauche (le retour de Safari).
// Ici ce sont les événements « touch » : le navigateur garde la main sur le défilement des colonnes, et ne la laisse qu'au premier
// mouvement (preventDefault) ; après, c'est trop tard, le défilement est à lui.
// La page qui arrive sous le doigt est la vraie page de l'onglet voisin, montrée à côté sans être encore ouverte (son iPhone, 25/12 : depuis
// le Direct on voyait la page 3D, posée dessous). arriverPage(k) la montre et la rend ; partirPage(k) la remet comme avant.
const PLACE_GL = cree('div');
PLACE_GL.id = 'glplace';
function arriverPage(k) {
  const haut = $('#ahaut');
  document.body.classList.add('glisse');
  if (k === 1 || k === 2) {
    if (k === 1) {
      construireStudio();
      majStudio();
    } else {
      construireDirect();
      majDirect();
    }
    const p = $(k === 1 ? '#studio' : '#direct');
    p.style.top = Math.round(haut.getBoundingClientRect().bottom) + 'px';
    p.hidden = false;
    return p;
  }
  // l'Accueil (0) ou la Bibliothèque (3) : une page de #accueil, sous la place de l'en-tête
  ACC.page = k === 3 ? 'biblio' : 'accueil';
  ACC.org = '';
  $('#accueil').classList.add('glvu');
  remplirAccueil();
  PLACE_GL.style.height = haut.offsetHeight + 'px';
  $('#accueil').prepend(PLACE_GL);
  const p = $(PAGES_ACC[ACC.page]);
  p.scrollTop = 0;
  return p;
}
function partirPage(k) {
  document.body.classList.remove('glisse');
  if (k === 1) $('#studio').hidden = !studioOuvert();
  else if (k === 2) $('#direct').hidden = !DI.on;
  else {
    PLACE_GL.remove();
    $('#accueil').classList.remove('glvu');
  }
}
(() => {
  // l'onglet montré : 1 le Studio, 2 le Direct, 3 la Bibliothèque, 0 un autre (12-glisser.js s'en occupe)
  const ici = () => (studioOuvert() ? 1 : DI.on ? (DI.plein ? 0 : 2) : accOuvert() && ongletAcc() === 'biblio' && !ACC.org ? 3 : 0);
  // (la Bibliothèque : aussi sa liste, ses scènes, ses suggestions)
  const page = de => (de === 3 ? PAGES_ACC[ACC.page] : ['', '#studio', '#direct'][de]);
  const ONGLETS = ['#aaccueil', '#astudio', '#adirect', '#abiblio'];
  const allumer = k => ONGLETS.forEach((s, n) => $(s).classList.toggle('actif', n === k));
  let g = null;
  function permis(e) {
    const t = e.target,
      de = ici();
    if (!de || e.touches.length !== 1 || GESTE.qui || !t || !t.closest) return 0;
    if (e.touches[0].clientX < GL.bord || t.closest('input,textarea,select,#dicv,.dietapes,#p3volet')) return 0;
    if ((STU.ouverte && de === 1) || ($('#stfeuille') && !$('#stfeuille').hidden)) return 0;
    return t.closest('#ahaut') || t.closest(page(de)) ? de : 0;
  }
  // une rangée sous le doigt peut-elle encore défiler dans ce sens ?
  function defile(t, dx) {
    for (let n = t; n && n !== document.body; n = n.parentElement) {
      const reste = n.scrollWidth - n.clientWidth;
      if (reste <= 1 || !/auto|scroll/.test(getComputedStyle(n).overflowX)) continue;
      if (dx > 0 ? n.scrollLeft > 1 : n.scrollLeft < reste - 1) return true;
    }
    return false;
  }
  function preparer(dx) {
    const vers = g.de + (dx < 0 ? 1 : -1),
      o = ONGLETS[vers];
    g.on = true;
    g.vers = o ? vers : -1;
    g.sens = Math.sign(dx);
    g.x0 += dx;
    g.page = $(page(g.de));
    GESTE.qui = 'glisser';
    if (o) g.suite = arriverPage(vers);
  }
  function poser(o) {
    g.page.style.transform = 'translate3d(' + o.toFixed(1) + 'px,0,0)';
    if (g.vers >= 0) g.suite.style.transform = 'translate3d(' + (o - g.sens * innerWidth).toFixed(1) + 'px,0,0)';
  }
  function lacher(fini) {
    const t = g,
      L = [t.page, t.suite].filter(Boolean);
    for (const n of L) n.style.transition = 'transform ' + GL.duree + 'ms cubic-bezier(.2,.8,.2,1)';
    poser(fini ? t.sens * innerWidth : 0);
    allumer(fini ? t.vers : t.de);
    g = null;
    GESTE.clic = Date.now();
    setTimeout(() => {
      if (t.suite) partirPage(t.vers);
      if (fini) {
        if (t.de === 1) fermerStudio();
        else if (t.de === 2) fermerDirect();
        [ouvrirAccueil, ouvrirStudio, ouvrirDirect, () => ouvrirAccueil('biblio')][t.vers]();
      }
      for (const n of L) n.style.transition = n.style.transform = '';
      GESTE.qui = '';
    }, GL.duree + 20);
  }
  document.addEventListener(
    'touchstart',
    e => {
      if (g) {
        // un deuxième doigt : la page revient
        if (g.on) lacher(false);
        g = null;
        return;
      }
      const de = permis(e),
        d = e.touches[0];
      if (de) g = { de, id: d.identifier, t: e.target, x0: d.clientX, y0: d.clientY, dx: 0, on: false, suivi: [[e.timeStamp, d.clientX]] };
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'touchmove',
    e => {
      if (!g) return;
      const d = [...e.touches].find(q => q.identifier === g.id);
      if (!d) return;
      if (!g.on) {
        const dx = d.clientX - g.x0,
          dy = d.clientY - g.y0;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return;
        // (défilement déjà pris par le navigateur, geste vertical, ou colonnes pas encore au bout : on laisse)
        if (!e.cancelable || GESTE.qui || Math.abs(dx) <= Math.abs(dy) || defile(g.t, dx)) {
          g = null;
          return;
        }
        preparer(dx);
      }
      e.preventDefault();
      g.dx = d.clientX - g.x0;
      g.suivi.push([e.timeStamp, d.clientX]);
      if (g.suivi.length > 8) g.suivi.shift();
      const f = Math.max(0, g.dx * g.sens);
      poser(g.sens * (g.vers < 0 ? Math.min(40, f * 0.3) : Math.min(innerWidth, f)));
      if (g.vers >= 0) allumer(f > GL.seuil * innerWidth ? g.vers : g.de);
    },
    { passive: false, capture: true }
  );
  const lache = e => {
    if (!g || ![...e.changedTouches].some(q => q.identifier === g.id)) return;
    if (!g.on) {
      g = null;
      return;
    }
    // la vitesse du doigt sur les 100 dernières ms (px/ms), dans le sens du geste
    const x = e.changedTouches[0].clientX,
      a = g.suivi.find(s => e.timeStamp - s[0] < 100) || [e.timeStamp - 1, x],
      v = ((x - a[1]) / Math.max(1, e.timeStamp - a[0])) * g.sens,
      fait = (g.dx * g.sens) / innerWidth;
    lacher(e.type === 'touchend' && g.vers >= 0 && (fait > GL.seuil || (v > GL.vite && fait > 0.04)));
  };
  document.addEventListener('touchend', lache, true);
  document.addEventListener('touchcancel', lache, true);
})();
