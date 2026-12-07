// Glisser vers la 3D (étape 8 de l'Atelier pro, commande de Frédéric du 04/12 : « un slide gauche-droite pour passer de l'accueil à la 3D,
// puis à la 2D, et inversement »). Depuis l'étape 9, sur la page 2D (04-page2d.js), comme sur les pages de l'Atelier
// (dessin/src/js/12-glisser.js) : un doigt qui glisse vers la droite, partout sauf sur la vitrine (elle zoome) et le volet (il change de
// page), ni d'un champ, d'une poignée de rangement, d'une rangée qui défile de côté, des 20 px du bord gauche (le retour de Safari), ni
// quand une feuille ou une fenêtre est ouverte. La page suit le doigt (transform ; l'en-tête, le même qu'en 3D, ne bouge pas) et laisse
// voir la 3D de l'Atelier dessous ; le segment allumé passe à 3D au-delà de 35 % ; au lâcher, au-delà de 35 % de la largeur ou d'un
// geste rapide, la page finit de glisser et l'Atelier s'ouvre sur sa page 3D, au même endroit (l'écran gardé par l'Atelier,
// dessin/src/js/12-ecran.js ; s'il était sur l'accueil : sa page 3D), en fondu ; sinon elle revient. Vers la gauche : depuis le 07/12,
// le Direct (le 4e onglet, dessin/src/js/12-direct.js), de la même façon (avant : un petit rebond, la 2D était le dernier onglet). Dans l'éditeur, jamais (la toile sert à dessiner) : « ‹ Terminé » ramène à la page 2D, d'où l'on glisse.
// Le geste se partage avec « tirer pour actualiser » (17-rafraichir.js) : GESTE et sensGeste (04-page2d.js), l'un empêche l'autre.
// L'Atelier ouvre Planche avec ?gl=1 quand on y arrive en glissant (dessin/src/js/12-glisser.js) : Planche arrive alors en fondu.
(() => {
  const SEUIL = 0.35,
    VITE = 0.45,
    BORD = 20,
    DUREE = 240;
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('gl')) {
      document.documentElement.classList.add('glarrive');
      q.delete('gl');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
    }
  } catch (e) {}
  // la 3D de l'Atelier, dessous (sous l'en-tête)
  const fond = document.createElement('div');
  fond.id = 'gl3d';
  fond.setAttribute('aria-hidden', 'true');
  fond.innerHTML =
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg><b>3D</b><span>Atelier</span>';
  document.body.prepend(fond);
  // le Direct, de l'autre côté (07/12)
  const fondDi = document.createElement('div');
  fondDi.id = 'gldi';
  fondDi.setAttribute('aria-hidden', 'true');
  fondDi.innerHTML =
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    ICO.direct +
    '</svg><b>Direct</b><span>Le modèle en cours</span>';
  document.body.prepend(fondDi);
  let g = null,
    raf = 0;
  const page = () => $('#p3');
  const decalage = () => (g.dx > 0 ? Math.min(g.W, g.dx) : -Math.min(g.W, -g.dx));
  // le segment allumé de l'en-tête : 2D, ou 3D quand la page a glissé assez loin
  // (d3 : 1 la 3D, -1 le Direct, 0 la 2D)
  function allumer(d3) {
    $('#aferme').classList.toggle('actif', d3 === 1 || d3 === true);
    $('#adirect').classList.toggle('actif', d3 === -1);
    $('#a2d').classList.toggle('actif', !d3);
  }
  function poser() {
    raf = 0;
    if (!g || !g.on) return;
    const o = decalage();
    page().style.transform = 'translate3d(' + o.toFixed(1) + 'px,0,0)';
    allumer(o > SEUIL * g.W ? 1 : -o > SEUIL * g.W ? -1 : 0);
  }
  function finir() {
    const v = page();
    v.style.transition = v.style.transform = v.style.willChange = '';
    fond.classList.remove('vu');
    fondDi.classList.remove('vu');
    $('#gal').classList.remove('glisse');
    allumer(false);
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
        // (la 3D dessous, sous l'en-tête, qui reste en place)
        fond.style.top = Math.round($('#ahaut').getBoundingClientRect().bottom) + 'px';
        fondDi.style.top = fond.style.top;
        $('#gal').classList.add('glisse');
        (dx > 0 ? fond : fondDi).classList.add('vu');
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
      s = Math.sign(t.dx),
      fait = e.type === 'pointerup' && s !== 0 && (s * t.dx > SEUIL * t.W || (s * v > VITE && s * t.dx > 0.04 * t.W)),
      p = page();
    p.style.transition = 'transform ' + DUREE + 'ms cubic-bezier(.2,.8,.2,1)';
    p.style.transform = fait ? 'translate3d(' + s * t.W + 'px,0,0)' : '';
    allumer(fait ? s : 0);
    setTimeout(() => (fait ? versAtelier(s > 0 ? '3d' : 'direct', true) : finir()), DUREE + 20);
  };
  document.addEventListener('pointerup', lache, true);
  document.addEventListener('pointercancel', lache, true);
  // revenu dans Planche par le bouton retour du navigateur (la page gardée telle quelle) : tout en place
  window.addEventListener('pageshow', e => {
    if (e.persisted) finir();
  });
})();
