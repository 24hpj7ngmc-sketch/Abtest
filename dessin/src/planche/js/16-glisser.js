// Glisser vers la 3D (étape 8 de l'Atelier pro, commande de Frédéric du 04/12 : « un slide gauche-droite pour passer de l'accueil à la 3D,
// puis à la 2D, et inversement »). Dans Planche, la toile sert à dessiner : le glissé ne marche que sur la barre du haut (la galerie : son
// en-tête ; un dessin ouvert : sa barre), vers la droite. La page suit le doigt (transform) et laisse voir la 3D de l'Atelier dessous ;
// au lâcher, au-delà de 35 % de la largeur ou d'un geste rapide, Planche finit de glisser et l'Atelier s'ouvre sur sa page 3D, au même
// endroit (l'écran gardé par l'Atelier, dessin/src/js/12-ecran.js ; s'il était sur l'accueil : sa page 3D), en fondu ; sinon elle revient.
// Vers la gauche : un petit rebond (la 2D est le dernier onglet). Un dessin pas encore enregistré : le navigateur demande, comme avant.
// L'Atelier ouvre Planche avec ?gl=1 quand on y arrive en glissant (dessin/src/js/12-glisser.js) : Planche arrive alors en fondu.
(() => {
  const SEUIL = 0.35,
    VITE = 0.45,
    DUREE = 240;
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('gl')) {
      document.documentElement.classList.add('glarrive');
      q.delete('gl');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
    }
  } catch (e) {}
  // la 3D de l'Atelier, dessous
  const fond = document.createElement('div');
  fond.id = 'gl3d';
  fond.setAttribute('aria-hidden', 'true');
  fond.innerHTML =
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg><b>3D</b><span>Atelier</span>';
  document.body.prepend(fond);
  let g = null,
    raf = 0,
    bloque = 0;
  const vue = () => [...document.querySelectorAll('.view')].find(v => !v.hidden);
  const decalage = () => (g.dx > 0 ? Math.min(g.W, g.dx) : -Math.min(40, -g.dx * 0.3));
  function poser() {
    raf = 0;
    if (g && g.on) g.v.style.transform = 'translate3d(' + decalage().toFixed(1) + 'px,0,0)';
  }
  function finir(v) {
    v.style.transition = v.style.transform = v.style.willChange = '';
    fond.classList.remove('vu');
  }
  // l'Atelier, sur sa page 3D, au même endroit
  function versAtelier(v) {
    const de0 = new URLSearchParams(location.search).get('de'),
      de = ['index.html', 'toit.html', 'ile.html'].includes(de0) ? de0 : 'index.html';
    try {
      const k = 'atelier.ecran.' + de,
        o = JSON.parse(sessionStorage.getItem(k) || 'null');
      if (o && o.e === 'accueil') {
        o.e = '3d';
        sessionStorage.setItem(k, JSON.stringify(o));
      }
      // (une première ouverture de l'Atelier dans cet onglet : pas d'accueil)
      sessionStorage.setItem('atelier.accueil', 'vu');
      sessionStorage.setItem('atelier.glisse', '1');
    } catch (e) {}
    location.href = de;
    // le navigateur a demandé de rester (dessin pas encore enregistré) : Planche revient
    if (typeof D !== 'undefined' && D && E.unsaved)
      setTimeout(() => {
        if (document.visibilityState === 'visible') finir(v);
      }, 1200);
  }
  document.addEventListener(
    'pointerdown',
    e => {
      if (g && g.on) return;
      g = null;
      if (e.pointerType !== 'touch' || !e.isPrimary) return;
      const t = e.target;
      if (!t.closest || !t.closest('.ghead,.ebar') || t.closest('input,textarea,select')) return;
      g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, dx: 0, W: innerWidth, suivi: [[e.timeStamp, e.clientX]] };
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
        if (Math.abs(dx) < 8 && Math.abs(dy) < 6) return;
        if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy) || !(g.v = vue())) {
          g = null;
          return;
        }
        g.on = true;
        g.x0 += Math.sign(dx) * 8;
        g.v.style.willChange = 'transform';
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
    bloque = Date.now();
    const S = t.suivi.filter(s => e.timeStamp - s[0] < 100),
      a = S[0] || [e.timeStamp - 1, e.clientX],
      v = (e.clientX - a[1]) / Math.max(1, e.timeStamp - a[0]),
      fait = e.type === 'pointerup' && t.dx > 0 && (t.dx > SEUIL * t.W || (v > VITE && t.dx > 0.04 * t.W));
    t.v.style.transition = 'transform ' + DUREE + 'ms cubic-bezier(.2,.8,.2,1)';
    t.v.style.transform = fait ? 'translate3d(' + t.W + 'px,0,0)' : '';
    setTimeout(() => (fait ? versAtelier(t.v) : finir(t.v)), DUREE + 20);
  };
  document.addEventListener('pointerup', lache, true);
  document.addEventListener('pointercancel', lache, true);
  document.addEventListener(
    'touchmove',
    e => {
      if (g && g.on && e.cancelable) e.preventDefault();
    },
    { passive: false }
  );
  document.addEventListener(
    'click',
    e => {
      if (Date.now() - bloque < 400) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );
  // revenu dans Planche par le bouton retour du navigateur (la page gardée telle quelle) : tout en place
  window.addEventListener('pageshow', e => {
    if (e.persisted) {
      const v = vue();
      if (v) finir(v);
    }
  });
})();
