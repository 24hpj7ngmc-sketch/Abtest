// Tirer pour actualiser (demandé par le dessinateur le 30/11 ; refait à l'étape 8, commande de Frédéric du 04/12 : « Refais
// l'actualisation, rends-la plus fluide et dans le thème de l'appli »). Sur l'accueil, la page 3D, la liste plein écran et le Direct
// (07/12 : depuis son en-tête) : un doigt
// qui descend alors que la page est tout en haut (posé sur l'en-tête ou sur la page) tire le contenu avec lui, avec de la résistance
// (environ la moitié du mouvement du doigt, de plus en plus dur). Sous l'en-tête descend un rond de 36 px, au thème de l'appli, avec
// une flèche circulaire au trait (bleu) qui tourne avec la distance tirée et une petite ligne grise dessous (« Tire pour actualiser »).
// Au seuil (70 px de doigt) : la flèche a fini son tour, le rond grossit un peu, le téléphone vibre brièvement (Android),
// « Relâche pour actualiser ». Lâché après le seuil : la flèche devient un anneau qui tourne (« Actualisation… »), le contenu revient
// en place en 250 ms, puis la page se recharge, sur le même écran (12-ecran.js), avec un court « À jour » qui s'efface en fondu.
// Lâché avant : tout revient en place, sans recharger.
// Rien que des transform pendant le geste (le contenu, l'indicateur, la flèche), suivis à chaque image (requestAnimationFrame), avec
// les Pointer Events ; le navigateur ne fait rien défiler pendant le tirage (touchmove empêché : 12-glisser.js) et son propre
// rafraîchissement est coupé (overscroll-behavior: none, style.css). Pas sur la vitrine 3D (un doigt la fait tourner), ni pendant un
// glissé de côté (12-glisser.js), ni dans l'éditeur ou un mode (Retoucher, Scène, Comparer).
const TIRER = { seuil: 70, mort: 6 };
(() => {
  const ind = cree('div', 'pro');
  ind.id = 'tirer';
  ind.setAttribute('aria-hidden', 'true');
  ind.innerHTML =
    '<div class="tglis"><div class="trond">' +
    '<svg class="tfl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12a7 7 0 1 1-2.05-4.95"/><path d="M19 4v4h-4"/></svg>' +
    '<svg class="tan" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 4a8 8 0 1 1-8 8"/></svg>' +
    '<svg class="tok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' +
    '</div><div class="ttx"><span data-t="tire">Tire pour actualiser</span><span data-t="relache">Relâche pour actualiser</span>' +
    '<span data-t="charge">Actualisation…</span><span data-t="ajour">À jour</span></div></div>';
  document.body.appendChild(ind);
  const glis = ind.querySelector('.tglis'),
    fl = ind.querySelector('.tfl');
  let g = null,
    raf = 0;
  // le contenu tiré : il descend d'environ la moitié du doigt, de plus en plus dur
  const resiste = d => (d * 0.5) / (1 + d / 500);
  // l'indicateur : caché sous l'en-tête, il descend avec le doigt jusqu'à sa place (6 px sous l’en-tête) au seuil, puis à peine plus
  const y = d => Math.min(d, TIRER.seuil) * (72 / TIRER.seuil) - 66 + Math.max(0, d - TIRER.seuil) * 0.12;
  const etat = e => {
    ind.dataset.e = e;
  };
  // la page qui défile sous ce doigt, ou null (pas de tirage ici)
  function defileur(t) {
    if (!t || !t.closest || t.closest('#scene,.apoignee') || studioOuvert() || CIL.plein) return null;
    // le Direct (07/12) : on tire depuis l'en-tête ou le haut de l'onglet (pas sur la 3D, qu'un doigt fait tourner), sauf en plein écran
    if (document.body.classList.contains('direct')) return !DI.plein && t.closest('#ahaut,#direct .ditete') ? $('#direct') : null;
    if (!t.closest('#lhaut,#lcherche,#lcorps,#ahaut,.apanneau,#p3defile')) return null;
    if (t.closest('#liste')) return $('#lcorps');
    if (t.closest('#accueil')) return [...document.querySelectorAll('#accueil .apanneau')].find(x => !x.hidden) || null;
    return $('#p3defile');
  }
  // l'indicateur sous l'en-tête de cette page (le haut de ce qui défile), sans changer sa place : un transform
  const placer = c => {
    ind.style.transform = 'translate3d(0,' + Math.round(c.getBoundingClientRect().top) + 'px,0)';
  };
  function poser() {
    raf = 0;
    if (!g || !g.on) return;
    const d = g.d;
    g.c.style.transform = 'translate3d(0,' + resiste(d).toFixed(1) + 'px,0)';
    glis.style.transform = 'translate3d(-50%,' + y(d).toFixed(1) + 'px,0)';
    glis.style.opacity = Math.min(1, d / 30).toFixed(2);
    fl.style.transform = 'rotate(' + Math.round(Math.min(1, d / TIRER.seuil) * 360) + 'deg)';
    const pret = d >= TIRER.seuil;
    if (pret !== g.pret) {
      g.pret = pret;
      etat(pret ? 'relache' : 'tire');
      ind.classList.toggle('pret', pret);
      if (pret && navigator.vibrate)
        try {
          navigator.vibrate(8);
        } catch (_) {}
    }
  }
  // tout revient en place (avant le seuil), en douceur
  function revenir(t) {
    const c = t.c;
    c.style.transition = glis.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1),opacity .25s';
    c.style.transform = '';
    glis.style.transform = 'translate3d(-50%,-66px,0)';
    glis.style.opacity = '0';
    ind.classList.remove('pret');
    setTimeout(() => {
      c.style.transition = c.style.willChange = '';
      glis.style.transition = '';
      ind.classList.remove('vu');
      if (GESTE.qui === 'tirer') GESTE.qui = '';
    }, 270);
  }
  // lâché après le seuil : l'anneau tourne, le contenu remonte, puis la page se recharge (sur le même écran : 12-ecran.js)
  function actualiser(t) {
    const c = t.c;
    etat('charge');
    ind.classList.add('charge');
    c.style.transition = glis.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)';
    c.style.transform = '';
    glis.style.transform = 'translate3d(-50%,' + y(TIRER.seuil) + 'px,0)';
    try {
      sessionStorage.setItem('atelier.ajour', '1');
    } catch (_) {}
    setTimeout(() => {
      noterEcran();
      location.reload();
    }, 280);
  }
  document.addEventListener(
    'pointerdown',
    e => {
      // un deuxième doigt : le tirage s'arrête
      if (g && g.on) {
        if (e.pointerId !== g.id) fin({ type: 'pointercancel', pointerId: g.id });
        return;
      }
      g = null;
      if (e.pointerType !== 'touch' || !e.isPrimary || GESTE.qui) return;
      if (['retouche', 'scenes', 'comparer', 'editeur'].some(c => document.body.classList.contains(c))) return;
      const c = defileur(e.target);
      if (c && c.scrollTop <= 0) g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, c, on: false, d: 0, pret: false };
    },
    true
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (!g || e.pointerId !== g.id) return;
      const dy = e.clientY - g.y0;
      if (!g.on) {
        const s = sensGeste(e.clientX - g.x0, dy);
        if (!s) return;
        // seulement vers le bas, depuis tout en haut (la page a pu défiler entre-temps), et pas pendant un glissé de côté
        if (s !== 'b' || GESTE.qui || g.c.scrollTop > 0) {
          g = null;
          return;
        }
        g.on = true;
        GESTE.qui = 'tirer';
        g.y0 += TIRER.mort;
        g.c.style.willChange = 'transform';
        glis.style.transition = '';
        ind.classList.remove('charge', 'pret');
        etat('tire');
        placer(g.c);
        ind.classList.add('vu');
      }
      g.d = Math.max(0, e.clientY - g.y0);
      if (!raf) raf = requestAnimationFrame(poser);
    },
    { passive: true }
  );
  function fin(e) {
    if (!g || e.pointerId !== g.id) return;
    const t = g;
    g = null;
    if (!t.on) return;
    cancelAnimationFrame(raf);
    raf = 0;
    GESTE.clic = Date.now();
    if (e.type === 'pointerup' && t.d >= TIRER.seuil) actualiser(t);
    else revenir(t);
  }
  document.addEventListener('pointerup', fin, true);
  document.addEventListener('pointercancel', fin, true);
  // après le rechargement : un court « À jour », au même endroit, qui s'efface en fondu
  let ajour = false;
  try {
    ajour = sessionStorage.getItem('atelier.ajour') === '1';
    sessionStorage.removeItem('atelier.ajour');
  } catch (_) {}
  if (ajour)
    requestAnimationFrame(() =>
      setTimeout(() => {
        const c = document.body.classList.contains('direct')
          ? DI.plein
            ? null
            : $('#direct')
          : !$('#liste').hidden
            ? $('#lcorps')
            : accOuvert()
              ? $(PAGES_ACC[ACC.page])
              : $('#p3defile');
        if (!c || GESTE.qui) return;
        placer(c);
        etat('ajour');
        ind.classList.add('vu', 'ajour');
        glis.style.transform = 'translate3d(-50%,' + y(TIRER.seuil) + 'px,0)';
        glis.style.opacity = '1';
        setTimeout(() => {
          glis.style.transition = 'opacity .6s ease';
          glis.style.opacity = '0';
          setTimeout(() => {
            ind.classList.remove('vu', 'ajour');
            glis.style.transition = '';
          }, 650);
        }, 900);
      }, 120)
    );
  // pour dessin/test-outils.js
  window.TIRER = { TIRER, resiste };
})();
