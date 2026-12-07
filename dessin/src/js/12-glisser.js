// Glisser entre Accueil, 3D et 2D (étape 8, commande de Frédéric du 04/12 : « Ajoute un slide gauche-droite pour passer de l'accueil à
// la 3D, puis à la 2D, et inversement »). Un doigt qui glisse vers la gauche passe à l'onglet suivant (Accueil → 3D → 2D), vers la droite
// il revient (3D → Accueil) ; le segment allumé de l'en-tête suit. La page suit le doigt : celle d'où l'on part s'en va de côté, la
// suivante arrive, rien que des transform (l'en-tête, le même sur les deux pages, ne bouge pas). Au lâcher : au-delà de 35 % de la
// largeur, ou d'un geste rapide, la page change (comme un toucher du segment) ; sinon elle revient. Avant l'Accueil : un petit rebond.
// La 2D est une autre page (planche.html) : une page « Planche » arrive de la droite, puis Planche s'ouvre (en fondu) ; dans Planche, la
// barre du haut glissée vers la droite revient à la 3D (src/planche/js/16-glisser.js).
// Le glissé ne part pas : de la vitrine 3D (#scene : elle tourne le modèle), du volet (#p3volet : il change de page), de « Dernières
// avancées » (.aav) ni d'une rangée qui défile de côté, d'une poignée de rangement, d'un champ ; des 20 px du bord gauche de l'écran
// (le retour arrière de Safari) ; ni dans l'éditeur, un mode (Retoucher, Scène, Comparer), le plein écran, une feuille ouverte, la liste
// plein écran, le rangement. Un geste surtout vertical ne change jamais d'onglet : le navigateur fait défiler (touch-action: pan-y).
// GESTE.qui : le geste en cours (« glisser », ou « tirer » : tirer pour actualiser, 12-rafraichir.js), l'un empêche l'autre ;
// GESTE.clic : quand le dernier des deux a été lâché (pas de clic juste après, sur le bouton où le doigt s'était posé).
const GESTE = { qui: '', clic: 0 };
// le sens d'un geste qui commence : 'h' (de côté), 'b' (vers le bas), 'v' (vers le haut), '' (pas encore décidé)
function sensGeste(dx, dy) {
  const ax = Math.abs(dx),
    ay = Math.abs(dy);
  if (ax > ay) return ax >= 8 ? 'h' : '';
  return ay >= 6 ? (dy > 0 ? 'b' : 'v') : '';
}
const GL = { seuil: 0.35, vite: 0.45, bord: 20, duree: 240 };
(() => {
  // g : le geste en cours ; fin : le dernier glissé lâché (sa page finit de glisser)
  let g = null,
    fin = null,
    raf = 0;
  // arrivé de Planche en glissant (src/planche/js/16-glisser.js) : la page arrive en fondu
  try {
    if (sessionStorage.getItem('atelier.glisse')) {
      sessionStorage.removeItem('atelier.glisse');
      document.documentElement.classList.add('glarrive');
    }
  } catch (_) {}
  // la page « Planche » qui arrive de la droite (avant l'ouverture de planche.html)
  const p2 = cree('div', 'pro');
  p2.id = 'gl2d';
  p2.setAttribute('aria-hidden', 'true');
  document.body.appendChild(p2);
  // la place de l'en-tête, sur la page qui ne l'a pas (il reste où il est pendant le geste)
  const place = cree('div');
  place.id = 'glplace';
  const panneau = () => $(PAGES_ACC[ACC.page]) || $('#acorps');
  const page3 = () => [...$('#app').children].filter(n => n.id !== 'ahaut' && n !== place);
  // les segments de l'en-tête : 0 Accueil, 1 3D, 2 2D
  function allumer(k) {
    ['#aaccueil', '#aferme', '#a2d'].forEach((s, i) => {
      const b = $(s);
      if (b) b.classList.toggle('actif', i === k);
    });
  }
  function permis(e) {
    if (e.pointerType !== 'touch' || !e.isPrimary || GESTE.qui) return false;
    if (e.clientX < GL.bord) return false;
    const b = document.body.classList;
    if (['editeur', 'retouche', 'scenes', 'comparer', 'plein', 'direct', 'studio'].some(c => b.contains(c))) return false;
    if (!$('#liste').hidden || ['#plus', '#mmenu', '#phmenu', '#edsheet'].some(s => !$(s).hidden)) return false;
    if (ACC.org) return false;
    const t = e.target;
    if (!t || !t.closest) return false;
    if (accOuvert() ? !t.closest('#accueil') : !t.closest('#ahaut,#p3,#p3nouveau')) return false;
    if (t.closest('#scene,#p3volet,.aav,.apoignee,input,textarea,select')) return false;
    // une rangée qui défile de côté garde son geste
    for (let n = t; n && n !== document.body; n = n.parentElement)
      if (n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return false;
    return true;
  }
  // le geste devient un glissé : on prépare la page qui arrive (sous l'en-tête, à sa place finale), sans rien changer d'autre
  function preparer(sens) {
    const de = accOuvert() ? 0 : 1,
      vers = de + sens,
      W = innerWidth,
      hh = $('#ahaut').offsetHeight;
    Object.assign(g, { de, vers, W, mob: [] });
    place.style.height = hh + 'px';
    // (pendant le glissé, l'accueil laisse voir la page 3D à côté de lui ; pas pour le rebond)
    if (vers >= 0) document.body.classList.add('glisse');
    if (vers < 0) g.mob = [[panneau(), 0]];
    else if (de === 0) {
      // Accueil → 3D : la page 3D comme le segment 3D l'ouvrira (« Tout », en haut)
      $('#app').prepend(place);
      P3.ctx = TOUT;
      P3.C = null;
      ouvrir3();
      taille();
      g.mob = [[panneau(), 0]].concat(page3().map(n => [n, W]));
    } else if (vers === 0) {
      // 3D → Accueil : l'accueil comme le segment Accueil l'ouvrira (sa première page, en haut)
      ACC.page = 'accueil';
      ACC.org = '';
      remplirAccueil();
      $('#acorps').scrollTop = 0;
      $('#accueil').prepend(place);
      $('#accueil').classList.add('glvu');
      g.mob = [[$('#acorps'), -W]].concat(page3().map(n => [n, 0]));
    } else {
      // 3D → 2D : la page « Planche » arrive (remplie la première fois : les icônes, 12-icones.js, viennent après ce fichier)
      if (!p2.firstChild) p2.append(ico('crayon'), cree('b', '', 'Planche'), cree('span', '', 'Dessin 2D'));
      p2.style.top = $('#ahaut').getBoundingClientRect().bottom + 'px';
      p2.classList.add('vu');
      g.mob = page3()
        .map(n => [n, 0])
        .concat([[p2, W]]);
    }
    for (const [n] of g.mob) n.style.willChange = 'transform';
  }
  // le décalage de la page : il suit le doigt, du côté de la page qui arrive ; sans page (avant l'Accueil), un petit rebond
  function decalage() {
    const dx = g.dx * -Math.sign(g.vers - g.de);
    if (g.vers < 0) return Math.sign(g.dx) * Math.min(40, Math.max(0, g.dx * 0.3));
    return -Math.sign(g.vers - g.de) * Math.max(0, Math.min(g.W, dx));
  }
  function poser() {
    raf = 0;
    if (!g || !g.on) return;
    const o = decalage();
    for (const [n, x] of g.mob) n.style.transform = 'translate3d(' + (x + o).toFixed(1) + 'px,0,0)';
    if (g.vers >= 0) allumer(Math.abs(o) > GL.seuil * g.W ? g.vers : g.de);
  }
  function nettoyer(t) {
    if (t && t.mob)
      for (const [n] of t.mob) {
        n.style.transform = '';
        n.style.transition = '';
        n.style.willChange = '';
      }
    place.remove();
    $('#accueil').classList.remove('glvu');
    p2.classList.remove('vu');
    document.body.classList.remove('glisse');
    GESTE.qui = '';
  }
  // au lâcher : la page change (fini) ou revient
  function lacher(fini) {
    const t = (fin = g);
    g = null;
    cancelAnimationFrame(raf);
    raf = 0;
    const o = fini ? -Math.sign(t.vers - t.de) * t.W : 0;
    for (const [n, x] of t.mob) {
      n.style.transition = 'transform ' + GL.duree + 'ms cubic-bezier(.2,.8,.2,1)';
      n.style.transform = 'translate3d(' + (x + o) + 'px,0,0)';
    }
    allumer(fini ? t.vers : t.de);
    setTimeout(() => {
      if (fini && t.vers === 2) {
        // la page « Planche » reste jusqu'à l'ouverture de Planche (elle y arrive en fondu)
        noterEcran();
        versPlanche('&gl=1');
        return;
      }
      nettoyer(t);
      fin = null;
      if (fini && t.vers === 1) {
        P3.ctx = TOUT;
        P3.C = null;
        fermerAccueil();
      } else if (fini && t.vers === 0) ouvrirAccueil();
      else if (t.de === 1) placerEntete();
      noterEcranBientot();
    }, GL.duree + 20);
  }
  document.addEventListener(
    'pointerdown',
    e => {
      if (g && g.on) return;
      g = permis(e) ? { id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, dx: 0, suivi: [[e.timeStamp, e.clientX]] } : null;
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
        preparer(dx < 0 ? 1 : -1);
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
    if (!g.on) {
      g = null;
      return;
    }
    GESTE.clic = Date.now();
    // la vitesse du doigt sur les 100 dernières ms (px/ms), dans le sens de la page qui arrive
    const S = g.suivi.filter(s => e.timeStamp - s[0] < 100),
      a = S[0] || [e.timeStamp - 1, e.clientX],
      v = ((e.clientX - a[1]) / Math.max(1, e.timeStamp - a[0])) * -Math.sign(g.vers - g.de),
      fait = Math.abs(decalage()) / g.W;
    lacher(e.type === 'pointerup' && g.vers >= 0 && (fait > GL.seuil || (v > GL.vite && fait > 0.04)));
  };
  document.addEventListener('pointerup', lache, true);
  document.addEventListener('pointercancel', lache, true);
  // pendant un glissé (ou un tirage) : le navigateur ne fait rien défiler
  document.addEventListener(
    'touchmove',
    e => {
      if (GESTE.qui && e.cancelable) e.preventDefault();
    },
    { passive: false }
  );
  // le doigt a glissé ou tiré : pas de clic sur le bouton où il s'était posé
  document.addEventListener(
    'click',
    e => {
      if (Date.now() - GESTE.clic < 400) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );
  // revenu de Planche par le bouton retour du navigateur (la page gardée telle quelle) : tout en place
  window.addEventListener('pageshow', e => {
    if (e.persisted && fin) {
      nettoyer(fin);
      fin = null;
      placerEntete();
      allumer(accOuvert() ? 0 : 1);
    }
  });
  // pour dessin/test-outils.js
  window.GLISSER = { GL, GESTE, get g() { return g; } };
})();
