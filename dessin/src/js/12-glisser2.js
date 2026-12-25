// Glisser depuis le Studio et le Direct (25/12, « une fois au studio, je suis bloqué ») : la suite de 12-glisser.js.
// - Studio : vers la droite, l'Accueil ; vers la gauche, le Direct. Les colonnes gardent leur défilement : tant qu'elles peuvent encore
//   défiler dans le sens du doigt, c'est lui ; arrivées au bout (ou dès le départ, vers l'Accueil), le même geste change d'onglet ;
// - sur la barre du haut, le geste change toujours d'onglet, depuis le Studio et depuis le Direct (vers la droite : le Studio).
// Rien ne part de l'écran d'une étape (dessin, vue 3D), d'une feuille ouverte, d'un champ, ni des 20 px du bord gauche (le retour de Safari).
// Ici ce sont les événements « touch » : le navigateur garde la main sur le défilement des colonnes, et ne la laisse qu'au premier
// mouvement (preventDefault) ; après, c'est trop tard, le défilement est à lui.
(() => {
  // l'onglet montré : 1 le Studio, 2 le Direct, 0 un autre (12-glisser.js s'en occupe)
  const ici = () => (studioOuvert() ? 1 : DI.on && !DI.plein ? 2 : 0);
  const ONGLETS = [
    ['#aaccueil', 'maison', 'Accueil', 'Atelier'],
    ['#astudio', 'studio', 'Studio', 'Tes créations'],
    ['#adirect', 'direct', 'Direct', 'Le travail en cours']
  ];
  const allumer = k => ONGLETS.forEach(([s], n) => $(s).classList.toggle('actif', n === k));
  let g = null;
  function permis(e) {
    const t = e.target,
      de = ici();
    if (!de || e.touches.length !== 1 || GESTE.qui || !t || !t.closest) return 0;
    if (e.touches[0].clientX < GL.bord || t.closest('input,textarea,select')) return 0;
    if ((STU.ouverte && de === 1) || ($('#stfeuille') && !$('#stfeuille').hidden)) return 0;
    return t.closest('#ahaut') || (de === 1 && t.closest('#studio')) ? de : 0;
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
      p = $('#glstudio'),
      o = ONGLETS[vers];
    g.on = true;
    g.vers = o ? vers : -1;
    g.sens = Math.sign(dx);
    g.x0 += dx;
    g.page = $(g.de === 1 ? '#studio' : '#direct');
    g.suite = p;
    GESTE.qui = 'glisser';
    if (!o) return;
    p.replaceChildren(ico(o[1]), cree('b', '', o[2]), cree('span', '', o[3]));
    p.style.top = $('#ahaut').getBoundingClientRect().bottom + 'px';
    p.classList.add('vu');
  }
  function poser(o) {
    g.page.style.transform = 'translate3d(' + o.toFixed(1) + 'px,0,0)';
    if (g.vers >= 0) g.suite.style.transform = 'translate3d(' + (o - g.sens * innerWidth).toFixed(1) + 'px,0,0)';
  }
  function lacher(fini) {
    const t = g,
      L = [t.page, t.suite];
    for (const n of L) n.style.transition = 'transform ' + GL.duree + 'ms cubic-bezier(.2,.8,.2,1)';
    poser(fini ? t.sens * innerWidth : 0);
    allumer(fini ? t.vers : t.de);
    g = null;
    GESTE.clic = Date.now();
    setTimeout(() => {
      if (fini) {
        if (t.de === 1) fermerStudio();
        else fermerDirect();
        [ouvrirAccueil, ouvrirStudio, ouvrirDirect][t.vers]();
      }
      for (const n of L) n.style.transition = n.style.transform = '';
      t.suite.classList.remove('vu');
      t.suite.replaceChildren();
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
