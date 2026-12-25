// Glisser vers la Bibliothèque (étape 8 de l'Atelier pro ; depuis le 25/12 la 2D n'est plus un onglet, elle s'ouvre par la Bibliothèque) : sur la page
// 2D (04-page2d.js), un doigt qui glisse vers la droite, partout sauf sur la vitrine (elle zoome) et le volet (il change de page), ni d'un
// champ, d'une poignée de rangement, d'une rangée qui défile de côté, des 20 px du bord gauche (le retour de Safari), ni quand une feuille
// ou une fenêtre est ouverte. La page suit le doigt (transform ; l'en-tête ne bouge pas) et laisse voir la Bibliothèque dessous ; au lâcher,
// au-delà de 35 % de la largeur ou d'un geste rapide, l'Atelier s'ouvre sur sa Bibliothèque, en fondu ; sinon elle revient. Vers la gauche :
// un petit rebond. Dans l'éditeur, jamais (la toile sert à dessiner) : « ‹ Terminé » ramène à la page 2D, d'où l'on glisse.
// Le geste se partage avec « tirer pour actualiser » (17-rafraichir.js) : GESTE et sensGeste (04-page2d.js), l'un empêche l'autre.
(() => {
  const SEUIL = 0.35,
    VITE = 0.45,
    BORD = 20,
    DUREE = 240;
  // la Bibliothèque de l'Atelier, dessous (sous l'en-tête)
  const fond = document.createElement('div');
  fond.id = 'glacc';
  fond.setAttribute('aria-hidden', 'true');
  fond.innerHTML =
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    ICO.livres +
    '</svg><b>Bibliothèque</b><span>Modèles 3D et dessins 2D</span>';
  document.body.prepend(fond);
  let g = null,
    raf = 0;
  const page = () => $('#p3');
  const decalage = () => (g.dx > 0 ? Math.min(g.W, g.dx) : -Math.min(40, -g.dx * 0.3));
  function poser() {
    raf = 0;
    if (!g || !g.on) return;
    const o = decalage();
    page().style.transform = 'translate3d(' + o.toFixed(1) + 'px,0,0)';
  }
  function finir() {
    const v = page();
    v.style.transition = v.style.transform = v.style.willChange = '';
    fond.classList.remove('vu');
    $('#gal').classList.remove('glisse');
    GESTE.qui = '';
  }
  function permis(e) {
    if (e.pointerType !== 'touch' || !e.isPrimary || GESTE.qui) return false;
    if (e.clientX < BORD || $('#gal').hidden || !$('#mmenu').hidden || document.querySelector('.modal,.pop'))
      return false;
    const t = e.target;
    if (!t || !t.closest || !t.closest('#gal') || t.closest('#scene,#p3volet,.apoignee,input,textarea,select'))
      return false;
    // une rangée qui défile de côté garde son geste
    for (let n = t; n && n !== document.body; n = n.parentElement)
      if (n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return false;
    return true;
  }
  document.addEventListener(
    'pointerdown',
    e => {
      if (g && g.on) return;
      g = permis(e)
        ? {
            id: e.pointerId,
            x0: e.clientX,
            y0: e.clientY,
            on: false,
            dx: 0,
            W: innerWidth,
            suivi: [[e.timeStamp, e.clientX]]
          }
        : null;
    },
    true
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x0,
        dy = e.clientY - g.y0;
      if (!g.on) {
        const s = sensGeste(dx, dy);
        if (!s) return;
        if (s !== 'h' || GESTE.qui) {
          g = null;
          return;
        }
        g.on = true;
        GESTE.qui = 'glisser';
        g.x0 += Math.sign(dx) * 8;
        page().style.willChange = 'transform';
        // (l'Accueil dessous, sous l'en-tête, qui reste en place)
        fond.style.top = Math.round($('#ahaut').getBoundingClientRect().bottom) + 'px';
        $('#gal').classList.add('glisse');
        fond.classList.add('vu');
      }
      g.dx = e.clientX - g.x0;
      g.suivi.push([e.timeStamp, e.clientX]);
      if (g.suivi.length > 8) g.suivi.shift();
      if (!raf) raf = requestAnimationFrame(poser);
    },
    { passive: true }
  );
  const lache = e => {
    if (!g || e.pointerId !== g.id) return;
    const t = g;
    g = null;
    if (!t.on) return;
    cancelAnimationFrame(raf);
    raf = 0;
    GESTE.clic = Date.now();
    const S = t.suivi.filter(s => e.timeStamp - s[0] < 100),
      a = S[0] || [e.timeStamp - 1, e.clientX],
      v = (e.clientX - a[1]) / Math.max(1, e.timeStamp - a[0]),
      fait = e.type === 'pointerup' && t.dx > 0 && (t.dx > SEUIL * t.W || (v > VITE && t.dx > 0.04 * t.W)),
      p = page();
    p.style.transition = 'transform ' + DUREE + 'ms cubic-bezier(.2,.8,.2,1)';
    p.style.transform = fait ? 'translate3d(' + t.W + 'px,0,0)' : '';
    setTimeout(() => (fait ? versAtelier('biblio', true) : finir()), DUREE + 20);
  };
  document.addEventListener('pointerup', lache, true);
  document.addEventListener('pointercancel', lache, true);
  // revenu dans Planche par le bouton retour du navigateur (la page gardée telle quelle) : tout en place
  window.addEventListener('pageshow', e => {
    if (e.persisted) finir();
  });
})();
