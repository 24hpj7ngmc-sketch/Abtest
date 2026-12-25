// L'espace 3D (demandé par le dessinateur le 02/12 : « facilite-moi l'accès aux touches, rends-le intuitif et complet ») :
// - la colonne de boutons à droite de la vue (#rail) : ⌖ recentrer, 🧭 vues (face, dos, gauche, droite, dessus, 3/4, zoom),
//   ⏯ animation, 🔄 tourner tout seul, ⚙ affichage (cel shading, repère, emprise, fond, plein écran, raccourcis) ; elle se replie ;
//   depuis le 03/12 (étape 3 de l'Atelier pro), seulement dans Retoucher, une scène, Comparer : sur la page 3D (12-page3d.js), Recentrer
//   et Pause sont sur la vue de l'éditeur (étape 4 : « Ouvrir » sur la vitrine ; c'était le plein écran), et le reste dans ⋯ (12-plus.js) ;
// - les raccourcis clavier (tablette ou ordinateur avec un clavier) et la feuille « Gestes et raccourcis » (touche ?) ;
// - le fond de la vue (FOND : ciel, blanc, gris, nuit, studio ; localStorage « atelier.fond ») ; la bande « travail » (préparation, vignettes).
//   Studio (03/12, maquettes de Frédéric) : fond gris neutre et sol de la même couleur, sans horizon ; c'est le fond de départ pour qui
//   n'a jamais choisi (les vignettes de dessin/vignettes.js sont prises sur ce fond). Ceux qui ont déjà choisi gardent le leur.
const VUE = { tourne: false, anim: null, replie: false };
try {
  VUE.replie = localStorage.getItem('atelier.rail') === 'replie';
} catch (_) {}
// [nom, fond, fond sans sol (un modèle dans le ciel), brouillard, sol] ; le sol de Studio est un peu plus sombre que le fond (#2c3139) :
// une fois éclairé par le soleil et le ciel de la scène, il a la couleur du fond, et l'on ne voit plus d'horizon
const FONDS = {
  ciel: ['Ciel', 0x9fcdea, 0x6c93b8, 0xc2e6f2, 0x5d9a4c],
  blanc: ['Blanc', 0xf2efe8, 0xf2efe8, 0xf2efe8, 0x5d9a4c],
  gris: ['Gris', 0x8b929a, 0x8b929a, 0x8b929a, 0x5d9a4c],
  nuit: ['Nuit', 0x1b2130, 0x1b2130, 0x1b2130, 0x5d9a4c],
  studio: ['Studio', 0x2c3139, 0x2c3139, 0x2c3139, 0x292d34]
};
// FOND.couleur() donne la couleur du fond, et règle celles du brouillard et du sol
const FOND = {
  choix: 'studio',
  couleur(sansSol) {
    const f = FONDS[this.choix] || FONDS.studio;
    scene3.fog.color = new THREE.Color(f[3]);
    sol.material.color.set(f[4]);
    return sansSol ? f[2] : f[1];
  }
};
try {
  const f = localStorage.getItem('atelier.fond');
  if (FONDS[f]) FOND.choix = f;
} catch (_) {}
function changerFond(f) {
  FOND.choix = f;
  try {
    localStorage.setItem('atelier.fond', f);
  } catch (_) {}
  scene3.background = new THREE.Color(FOND.couleur(!sol.visible));
  document.body.dataset.fond = f;
  markDirty();
}
// le fond choisi est aussi sur <body> (data-fond) : sur un fond clair, le titre de la vue a un voile sombre (style.css)
document.body.dataset.fond = FOND.choix;
// la bande « travail » au milieu de la vue (préparation d'une scène, d'une comparaison, des vignettes)
function travail(t, arret) {
  const m = $('#travail');
  if (!t) {
    m.hidden = true;
    return;
  }
  $('#trtexte').textContent = t;
  $('#trarret').hidden = !arret;
  m.hidden = false;
}
// ---------------------------------------------------------------- les vues toutes faites (la caméra glisse jusqu'à elles)
// l'avant du modèle : +Z (bâtiments, créatures du dessinateur), ou −Z (héros, armes : sens() de 12-plus.js)
function azFace() {
  if (SC.on) return 0;
  const it = CP.on ? CP.it : S.it;
  return it && /−Z/.test(sens(it)) ? 180 : 0;
}
function allerVue(nom) {
  const f = azFace(),
    cibles = { face: [f, 8], dos: [f + 180, 8], gauche: [f + 90, 8], droite: [f - 90, 8], dessus: [f, 89] };
  VUE.tourne = false;
  if (nom === 'trois') {
    if (SC.on) cadrerScene(true);
    else if (CP.on) recentrerComparer();
    else recentrerVue();
    majRail();
    return;
  }
  const c = cibles[nom];
  if (!c) return;
  // le chemin le plus court pour l'angle
  let az = c[0];
  while (az - vue.az > 180) az -= 360;
  while (az - vue.az < -180) az += 360;
  VUE.anim = { t0: performance.now(), d: 320, az0: vue.az, el0: vue.el, az1: az, el1: c[1] };
  markDirty();
  majRail();
}
function zoomer(f) {
  vue.d = Math.max(vue.R * 0.08, Math.min(vue.R * 30, vue.d * f));
  markDirty();
}
// appelé par la boucle à chaque image : la caméra qui glisse, la vue qui tourne toute seule
function animerVue(dt) {
  const a = VUE.anim;
  if (a) {
    const u = Math.min(1, (performance.now() - a.t0) / a.d),
      e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    vue.az = a.az0 + (a.az1 - a.az0) * e;
    vue.el = a.el0 + (a.el1 - a.el0) * e;
    if (u >= 1) VUE.anim = null;
    dirty = true;
  }
  if (VUE.tourne) {
    vue.az -= dt * 14;
    dirty = true;
  } else if (!a && vitrineTourne()) {
    // la vitrine de la page 3D : le modèle tourne lentement (12-page3d.js)
    vue.az -= dt * VITRINE.vitesse;
    dirty = true;
  }
}
// un doigt posé sur la vue arrête la caméra qui tourne seule ou qui glisse (la vitrine reprend son tour quelques secondes plus tard)
VUE.toucher = () => {
  VITRINE.repos = performance.now() + VITRINE.attente;
  if (VUE.tourne || VUE.anim) {
    VUE.tourne = false;
    VUE.anim = null;
    majRail();
  }
};
// ---------------------------------------------------------------- la colonne de boutons
function recentrerIci() {
  VUE.tourne = false;
  if (SC.on) cadrerScene(true);
  else if (CP.on) recentrerComparer();
  else recentrerVue();
  majRail();
}
function basculerAnim() {
  S.anim = !S.anim;
  markDirty();
  majRail();
  majPlus();
}
function basculerTourne() {
  VUE.tourne = !VUE.tourne;
  VUE.anim = null;
  markDirty();
  majRail();
}
// sur la page 3D, le plein écran est devenu l'éditeur (étape 4 : « Ouvrir » et « ‹ Terminé », 12-page3d.js) ; dans Retoucher, une scène,
// Comparer : le plein écran du navigateur, comme avant
function pleinEcran(on) {
  if (!R.on && !SC.on && !CP.on) {
    on = on === undefined ? !ED.on : on;
    return on ? ouvrirEditeur() : fermerEditeur();
  }
  on = on === undefined ? !document.body.classList.contains('plein') : on;
  document.body.classList.toggle('plein', on);
  try {
    if (on && document.documentElement.requestFullscreen && !document.fullscreenElement)
      document.documentElement.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  } catch (_) {}
  fermerPop();
  setTimeout(() => {
    taille();
    markDirty();
  }, 60);
  majRail();
}
function replierRail(v) {
  VUE.replie = v;
  try {
    localStorage.setItem('atelier.rail', v ? 'replie' : '');
  } catch (_) {}
  fermerPop();
  majRail();
}
function majRail() {
  const r = $('#rail');
  r.classList.toggle('replie', VUE.replie);
  // ⏯ : le bouton montre ce qu'il fera (pause pendant l'animation, lecture quand elle est arrêtée)
  $('#ranim').innerHTML = S.anim
    ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5l10 7-10 7z"/></svg>';
  $('#ranim').setAttribute('aria-label', S.anim ? 'Mettre l’animation en pause' : 'Lancer l’animation');
  $('#rtourne').classList.toggle('on', VUE.tourne);
  $('#rplein').hidden = !document.body.classList.contains('plein');
  // les boutons de la page 3D (12-page3d.js)
  majBoutons3();
}
// une petite fenêtre à gauche de la colonne (vues, affichage)
function ouvrirPop(id, remplir) {
  const p = $('#rpop');
  if (!p.hidden && p.dataset.id === id) return fermerPop();
  p.dataset.id = id;
  p.innerHTML = '';
  remplir(p);
  p.hidden = false;
  const b = $('#' + id).getBoundingClientRect(),
    sc = $('#scene').getBoundingClientRect();
  p.style.top = Math.max(4, Math.min(b.top - sc.top, sc.height - p.offsetHeight - 4)) + 'px';
}
function fermerPop() {
  $('#rpop').hidden = true;
}
function popVues(p) {
  const g = cree('div', 'grillev');
  for (const [n, t] of [
    ['face', 'Face'],
    ['dos', 'Dos'],
    ['gauche', 'Gauche'],
    ['droite', 'Droite'],
    ['dessus', 'Dessus'],
    ['trois', '3/4']
  ]) {
    const b = bouton(t, false, () => {
      allerVue(n);
      fermerPop();
    });
    b.dataset.v = n;
    g.appendChild(b);
  }
  p.appendChild(g);
  const z = cree('div', 'grillev deux');
  z.appendChild(bouton('＋ Zoom', false, () => zoomer(0.75)));
  z.appendChild(bouton('− Zoom', false, () => zoomer(1.33)));
  p.appendChild(z);
}
function popAffichage(p) {
  const it = S.it,
    ligne = (t, on, fn) => p.appendChild(bouton(t, on, fn, 'ligneP'));
  if (!R.on && !SC.on && !CP.on && it && MODELS[cleModele(it)] && MODELS[cleModele(it)].cel)
    ligne('Cel shading : ' + (S.cel ? 'oui' : 'non'), S.cel, () => {
      S.cel = !S.cel;
      afficher(it, { recentrer: false, nohash: true });
      fermerPop();
      ouvrirPop('raff', popAffichage);
    });
  if (!R.on && !SC.on && !CP.on) {
    ligne('Repère 1,70 m : ' + (S.ref ? 'oui' : 'non'), S.ref, () => {
      S.ref = !S.ref;
      afficher(it, { recentrer: false, nohash: true });
      fermerPop();
    });
    if (it && it.r)
      ligne('Emprise au sol : ' + (S.emp ? 'oui' : 'non'), S.emp, () => {
        S.emp = !S.emp;
        afficher(it, { recentrer: false, nohash: true });
        fermerPop();
      });
  }
  const f = cree('div', 'fonds');
  f.appendChild(cree('span', '', 'Fond :'));
  for (const k in FONDS) {
    const b = bouton('', FOND.choix === k, () => {
      changerFond(k);
      for (const x of f.querySelectorAll('button')) x.classList.toggle('on', x.dataset.f === k);
    });
    b.dataset.f = k;
    b.title = FONDS[k][0];
    b.setAttribute('aria-label', 'Fond ' + FONDS[k][0]);
    b.style.background = hexc(FONDS[k][1]);
    f.appendChild(b);
  }
  p.appendChild(f);
  ligne('Plein écran', document.body.classList.contains('plein'), () => pleinEcran());
  ligne('Gestes et raccourcis', false, () => {
    fermerPop();
    aideRaccourcis();
  });
  ligne('Replier ces boutons', false, () => replierRail(true));
}
$('#rcentre').addEventListener('click', recentrerIci);
$('#rvues').addEventListener('click', () => ouvrirPop('rvues', popVues));
$('#ranim').addEventListener('click', basculerAnim);
$('#rtourne').addEventListener('click', basculerTourne);
$('#raff').addEventListener('click', () => ouvrirPop('raff', popAffichage));
$('#rdeplie').addEventListener('click', () => replierRail(false));
$('#rplein').addEventListener('click', () => pleinEcran(false));
document.addEventListener('pointerdown', e => {
  if (!$('#rpop').hidden && !e.target.closest('#rpop,#rail')) fermerPop();
});

// ---------------------------------------------------------------- les raccourcis clavier
const RACCOURCIS = [
  ['1 · 2 · 3 · 4 · 5', 'Vue de face · de dos · de gauche · de droite · de dessus'],
  ['0 ou R', 'Recentrer (vue 3/4)'],
  ['← → ↑ ↓', 'Tourner la vue'],
  ['Maj + flèches', 'Déplacer la vue'],
  ['+ et −', 'Zoom'],
  ['Espace', 'Animation (pause / reprise)'],
  ['T', 'Tourner tout seul'],
  ['P', 'Ouvrir l’éditeur · Terminé (dans un mode : plein écran)'],
  ['M', 'Chercher dans la liste'],
  ['Page ↑ / Page ↓', 'Modèle précédent / suivant'],
  ['A', 'Accueil'],
  ['S', 'Scène'],
  ['C', 'Comparer avant / pendant / après'],
  ['E', 'Retoucher'],
  ['D', 'Dessiner (Planche)'],
  ['Ctrl + Z · Ctrl + Y', 'Annuler · rétablir (Retoucher, Scène)'],
  ['Échap', 'Fermer, revenir'],
  ['?', 'Cette aide']
];
const GESTES = [
  ['Un doigt', 'Tourner autour du modèle'],
  ['Deux doigts', 'Pincer : zoom · glisser : déplacer la vue'],
  ['Toucher deux fois', 'Recentrer'],
  ['Tirer vers le bas, en haut de la page', 'Actualiser l’Atelier (tu retrouves le même écran)'],
  ['Glisser la page de côté', 'Passer de l’accueil à la 3D, puis à la 2D, et retour'],
  ['Glisser le volet de côté', '(sous la vue) ses autres pages ; l’interrupteur passe des catégories aux projets'],
  ['Appui long sur une tuile', '(dans le volet) ranger, renommer, cacher les tuiles'],
  ['Appui long sur un modèle', '(dans la liste) ses options : favori, projet, statut…'],
  ['Scène, un doigt', 'Déplacer, monter, tourner ou agrandir le modèle choisi']
];
function aideRaccourcis() {
  const tab = (titre, L) => {
    const d = cree('div', 'infos');
    d.appendChild(cree('b', '', titre));
    const t = cree('table', 'touches');
    for (const [k, v] of L) {
      const tr = cree('tr');
      tr.appendChild(cree('td', '', k));
      tr.appendChild(cree('td', '', v));
      t.appendChild(tr);
    }
    d.appendChild(t);
    return d;
  };
  // sur la page 3D : la feuille au style pro (11-options.js) ; dans Retoucher, une scène, Comparer : leur feuille
  const mode = R.on || SC.on || CP.on;
  (mode ? feuilleSc : feuilleM)('Gestes et raccourcis', c => {
    c.appendChild(tab('Au doigt', GESTES));
    c.appendChild(tab('Au clavier (tablette, ordinateur)', RACCOURCIS));
    texteM(
      c,
      mode
        ? 'Les boutons à droite de la vue : recentrer, vues, animation, tourner tout seul, affichage.'
        : 'Sur la vitrine : les flèches (modèle précédent, suivant) et « Ouvrir », qui ouvre l’éditeur : Photo, ⋯ (tous les outils), Recentrer, Pause, les réglages du modèle, Retoucher, Comparer, Ajouter à une scène ; « ‹ Terminé » revient à la page. La poignée en bas de la vitrine l’agrandit.'
    );
  });
}
const ouvert = id => !$(id).hidden;
function echap() {
  if (!$('#rpop').hidden) return fermerPop();
  if (ouvert('#edsheet')) return ($('#edsheet').hidden = true);
  if (ouvert('#mmenu')) return fermerM();
  if (ouvert('#phmenu')) return fermerPhoto();
  if (ouvert('#plus')) return fermerPlus();
  if (ouvert('#liste')) return fermerListe();
  // l'accueil : le menu du tri, puis d'une page de l'accueil à l'accueil, puis on le ferme
  if (ouvert('#accueil')) {
    if ($('#atrimenu')) return fermerTri();
    if (CIL.plein) return pleinIle(false);
    if (ACC.page !== 'accueil') return allerPageAcc(ACC.page === 'biblio' ? 'accueil' : ongletAcc());
    return fermerAccueil();
  }
  if (document.body.classList.contains('plein') && (R.on || SC.on || CP.on)) return pleinEcran(false);
  if (SC.on) return sortirScene();
  if (CP.on) return sortirComparer();
  if (R.on) return sortirRetouche();
  // la page 3D (12-page3d.js, 12-volet.js) : l'éditeur, le mode « Modifier » du volet, la recherche
  if (ED.on) return fermerEditeur();
  if (VOLET.modif) return sortirModif3();
  if (P3.cherche) return fermerRecherche3();
}
document.addEventListener('keydown', e => {
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
  const k = e.key,
    ctrl = e.ctrlKey || e.metaKey;
  if (k === 'Escape') {
    echap();
    return e.preventDefault();
  }
  if (ctrl && (k === 'z' || k === 'Z')) {
    if (R.on) e.shiftKey ? retablirR() : annulerR();
    else if (SC.on) e.shiftKey ? retablirSc() : annulerSc();
    else return;
    return e.preventDefault();
  }
  if (ctrl && (k === 'y' || k === 'Y')) {
    if (R.on) retablirR();
    else if (SC.on) retablirSc();
    else return;
    return e.preventDefault();
  }
  if (ctrl || e.altKey) return;
  // une feuille ou la liste ouverte : seulement Échap
  if (ouvert('#liste') || ouvert('#plus') || ouvert('#mmenu') || ouvert('#edsheet') || ouvert('#phmenu')) return;
  const fait = () => {
    VUE.tourne = false;
    markDirty();
    e.preventDefault();
  };
  if (ouvert('#accueil')) {
    if (k === 'a' || k === 'A' || k === 'Enter') {
      fermerAccueil();
      e.preventDefault();
    }
    return;
  }
  switch (k) {
    case '1':
      return (allerVue('face'), e.preventDefault());
    case '2':
      return (allerVue('dos'), e.preventDefault());
    case '3':
      return (allerVue('gauche'), e.preventDefault());
    case '4':
      return (allerVue('droite'), e.preventDefault());
    case '5':
    case '7':
      return (allerVue('dessus'), e.preventDefault());
    case '0':
    case 'r':
    case 'R':
      return (recentrerIci(), e.preventDefault());
    case 'ArrowLeft':
      if (e.shiftKey) deplacer(-40, 0);
      else vue.az += 15;
      return fait();
    case 'ArrowRight':
      if (e.shiftKey) deplacer(40, 0);
      else vue.az -= 15;
      return fait();
    case 'ArrowUp':
      if (e.shiftKey) deplacer(0, -40);
      else vue.el = Math.min(sol.visible ? 85 : 89, vue.el + 10);
      return fait();
    case 'ArrowDown':
      if (e.shiftKey) deplacer(0, 40);
      else vue.el = Math.max(sol.visible ? -8 : -89, vue.el - 10);
      return fait();
    case '+':
    case '=':
      zoomer(0.8);
      return fait();
    case '-':
    case '_':
      zoomer(1.25);
      return fait();
    case ' ':
      basculerAnim();
      return e.preventDefault();
    case 't':
    case 'T':
      return (basculerTourne(), e.preventDefault());
    case 'p':
    case 'P':
      return (pleinEcran(), e.preventDefault());
    case '?':
      return (aideRaccourcis(), e.preventDefault());
  }
  if (R.on || SC.on || CP.on) return;
  switch (k) {
    case 'm':
    case 'M':
      return (ouvrirRecherche3(), e.preventDefault());
    case 'PageUp':
      return (voisin(-1), e.preventDefault());
    case 'PageDown':
      return (voisin(1), e.preventDefault());
    case 'a':
    case 'A':
      return (ouvrirAccueil(), e.preventDefault());
    case 's':
    case 'S':
      return (entrerScene(), e.preventDefault());
    case 'c':
    case 'C':
      return (entrerComparer(), e.preventDefault());
    case 'e':
    case 'E':
      return (entrerRetouche(), e.preventDefault());
    case 'd':
    case 'D':
      return (versPlanche(), e.preventDefault());
  }
});
majRail();
