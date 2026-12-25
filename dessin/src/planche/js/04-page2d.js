// La page 2D de Planche (étape 9 de l'Atelier pro, commande de Frédéric du 04/12 à 3 h 49 : « Adapte la page d'accueil du menu 2D, qui n'a
// pas été touchée depuis le départ. Tu essaies de recopier au plus fidèle la page de la 3D, en restant dans l'écosystème qu'on a créé » ;
// maquettes « Demo-page-2D » et « Demo-nouveau-dessin »). Elle remplace l'ancienne galerie (rangée par dossier). Elle est faite comme la page
// 3D de l'Atelier (dessin/src/js/12-page3d.js, 12-volet.js), avec les mêmes identifiants et les mêmes classes : fabriquer.py y met les
// règles de style de l'Atelier (styles_atelier) et ses icônes (12-icones.js, ico()). Le code du volet, de la bande, des lignes et des
// feuilles est recopié de la page 3D (et ses petits outils, plus bas), adapté aux dessins. De haut en bas :
// - l'en-tête de l'Atelier (Atelier, Abtest, Réglages ; Accueil / 3D / 2D, 2D allumé) : Accueil, 3D et Réglages ramènent à l'Atelier, au
//   même endroit (versAtelier) ; 2D remonte en haut de la page ;
// - « ＋ Nouveau dessin » (il sort par le haut quand on fait défiler) : la feuille d'en bas (nom, projet, catégorie, la feuille et son fond ;
//   toile blanche, partir d'une photo, dessiner par-dessus un modèle 3D) ;
// - la vitrine (155 px, collée sous l'en-tête) : le dessin choisi, en entier (son image enregistrée : toutes ses couches visibles), sur le
//   gris Studio ; on zoome et on déplace au doigt pour regarder (rien ne change) ; ◀ ▶ : le dessin d'avant, d'après, dans l'ordre de la
//   liste ; « Ouvrir » : l'éditeur ;
// - le volet [ Catégories | Projets ] (2 rangées de 4 tuiles par page, les points à gauche, « Modifier » à droite) : Récemment (les 12
//   derniers dessins modifiés), Héros, Bâtiments, Cartes, Divers, Par-dessus, À valider, celles créées ici, « ＋ Catégorie » ; « ＋ Nouvelle
//   création », Tout (le projet de l'arrivée), les trois îles (les dessins faits par-dessus un de leurs modèles), les projets de l'Atelier ;
// - la bande (collée sous la vitrine) et la liste des dessins façon gestionnaire ; ⋯ (ou l'appui long) : les options d'un dessin.
// Ce qui est gardé : la catégorie choisie d'un dessin, son origine, le modèle sous lequel il a été dessiné, le fichier envoyé : dans le
// dessin (des champs facultatifs, 04-dessins.js, extraDe) ; les catégories créées, leurs noms, leurs icônes, leur ordre, celles cachées :
// localStorage « planche.tuiles » ; les projets : ceux de l'Atelier (localStorage « atelier.rangement », un dessin s'y note « d:<id> »,
// comme à l'étape 2), leur ordre et ceux cachés du volet aussi (« atelier.ordre ».p, « atelier.tuiles ».cacheP : les mêmes tuiles qu'en 3D) ;
// l'état de la page pour un rechargement : sessionStorage « planche.page ».

// ---------------------------------------------------------------- les petits outils de l'Atelier, recopiés
// (dessin/src/js/01-base.js, 09-dock.js, 11-options.js, 12-organiser.js, 12-modifs.js, 12-volet.js, 13-accueil.js, 13-accueil-liste.js)
const cree = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
};
function btnAcc(cls, fn, ...enfants) {
  const b = cree('button', cls);
  b.type = 'button';
  for (const e of enfants) if (e) b.appendChild(e);
  if (fn) b.addEventListener('click', fn);
  return b;
}
function lienAcc(cls, href, ...enfants) {
  const a = cree('a', 'abtn ' + cls);
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener';
  for (const e of enfants) if (e) a.appendChild(e);
  return a;
}
function bouton(txt, on, fn, cls) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = txt;
  if (on) b.classList.add('on');
  if (cls) b.className += ' ' + cls;
  b.addEventListener('click', fn);
  return b;
}
function boutonIc(ic, txt, on, fn, cls) {
  const b = bouton('', on, fn, cls);
  b.append(ico(ic), cree('span', 'mmtx', txt));
  return b;
}
// la feuille qui monte du bas
function feuilleM(titre, remplir) {
  $('#mmtitre').textContent = titre;
  const c = $('#mmcorps');
  c.innerHTML = '';
  c.className = '';
  remplir(c);
  $('#mmenu').hidden = false;
  c.scrollTop = 0;
  caleClavier();
}
function fermerM() {
  const a = document.activeElement;
  if (a && a.blur && $('#mmenu').contains(a)) a.blur();
  $('#mmenu').hidden = true;
  caleClavier();
}
// le clavier du téléphone cache le bas de l'écran : la feuille monte juste au-dessus (visualViewport), et rétrécit s'il le faut
function caleClavier() {
  const v = window.visualViewport,
    f = $('#mmfeuille');
  const bas = v && !$('#mmenu').hidden ? Math.max(0, Math.round(window.innerHeight - v.offsetTop - v.height)) : 0;
  f.style.bottom = bas > 1 ? bas + 'px' : '';
  f.style.maxHeight = bas > 1 ? Math.round(v.height * 0.9) + 'px' : '';
}
if (window.visualViewport) for (const n of ['resize', 'scroll']) window.visualViewport.addEventListener(n, caleClavier);
const texteM = (c, t) => {
  const p = document.createElement('p');
  p.textContent = t;
  c.appendChild(p);
  return p;
};
const titreSection = (c, t) => c.appendChild(cree('span', 'mmsec', t));
// un appui long (une demi-seconde sans bouger) : fn() au lieu du toucher normal ; le toucher qui suit est avalé
let avaler = 0;
document.addEventListener(
  'click',
  e => {
    if (avaler && Date.now() - avaler < 1500) {
      avaler = 0;
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  },
  true
);
function appuiLong(el, fn) {
  let t = null,
    x = 0,
    y = 0;
  const stop = () => {
    clearTimeout(t);
    t = null;
  };
  el.addEventListener('pointerdown', e => {
    avaler = 0;
    x = e.clientX;
    y = e.clientY;
    stop();
    t = setTimeout(() => {
      t = null;
      avaler = Date.now();
      try {
        if (navigator.vibrate) navigator.vibrate(15);
      } catch (_) {}
      fn();
    }, 500);
  });
  el.addEventListener('pointermove', e => {
    if (t && Math.hypot(e.clientX - x, e.clientY - y) > 10) stop();
  });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, stop);
  el.addEventListener('contextmenu', e => e.preventDefault());
}
// ranger une liste selon l'ordre gardé (les nouveaux à la fin, dans leur ordre de départ) ; id(x) : la clé de chacun
function selonOrdre(L, ordre, id) {
  const rang = x => {
    const i = (ordre || []).indexOf(id(x));
    return i < 0 ? 1e6 : i;
  };
  return L.map((x, i) => [x, i])
    .sort((a, b) => rang(a[0]) - rang(b[0]) || a[1] - b[1])
    .map(a => a[0]);
}
// la ligne d'une tuile en mode « Modifier » : sa tuile, son nom, d'autres boutons, l'œil, la poignée ; o.fixe : elle ne se déplace pas
function ligneOrg(o) {
  const l = cree('div', 'arow aorg' + (o.cache ? ' cachee' : '') + (o.fixe ? ' fixe' : ''));
  if (!o.fixe) l.dataset.o = o.id;
  l.appendChild(o.tuile);
  const tx = cree('span', 'atx');
  tx.appendChild(cree('b', '', o.titre));
  l.appendChild(tx);
  for (const b of o.extra || []) l.appendChild(b);
  if (o.oeil) {
    const e = btnAcc('aoeil', o.oeil, ico(o.cache ? 'oeilbarre' : 'oeil'));
    e.setAttribute('aria-label', (o.cache ? 'Montrer ' : 'Cacher ') + o.titre);
    e.setAttribute('aria-pressed', o.cache ? 'false' : 'true');
    l.appendChild(e);
  }
  if (o.fixe) return l;
  const p = cree('span', 'apoignee');
  p.appendChild(ico('poignee'));
  p.setAttribute('role', 'button');
  p.setAttribute('aria-label', 'Glisser pour déplacer ' + o.titre);
  l.appendChild(p);
  return l;
}
// glisser les lignes d'une boîte par leur poignée ; fini(ids) reçoit le nouvel ordre
function rangeable(box, fini) {
  box.addEventListener('pointerdown', e => {
    const h = e.target.closest('.apoignee');
    if (!h || !box.contains(h)) return;
    const row = h.closest('[data-o]');
    if (!row || row.parentNode !== box) return;
    e.preventDefault();
    row.classList.add('tire');
    const defileur = box.closest('#p3defile');
    let y = e.clientY,
      raf = 0;
    const lignes = () => [...box.children].filter(r => r.dataset && r.dataset.o);
    const placer = () => {
      const autres = lignes().filter(r => r !== row);
      const apres = autres.find(r => {
        const b = r.getBoundingClientRect();
        return y < b.top + b.height / 2;
      });
      if (apres) {
        if (row.nextElementSibling !== apres) box.insertBefore(row, apres);
      } else {
        const der = autres[autres.length - 1];
        if (der && der.nextElementSibling !== row) der.after(row);
      }
    };
    const defiler = () => {
      raf = 0;
      if (!defileur) return;
      const b = defileur.getBoundingClientRect(),
        bord = 64;
      const v = y < b.top + bord ? -(b.top + bord - y) / 3 : y > b.bottom - bord ? (y - b.bottom + bord) / 3 : 0;
      if (!v) return;
      const avant = defileur.scrollTop;
      defileur.scrollTop += v;
      if (defileur.scrollTop !== avant) placer();
      raf = requestAnimationFrame(defiler);
    };
    const id = e.pointerId;
    const bouge = ev => {
      if (ev.pointerId !== id) return;
      ev.preventDefault();
      y = ev.clientY;
      placer();
      if (!raf) raf = requestAnimationFrame(defiler);
    };
    const fin = ev => {
      if (ev.pointerId !== id) return;
      window.removeEventListener('pointermove', bouge);
      window.removeEventListener('pointerup', fin);
      window.removeEventListener('pointercancel', fin);
      cancelAnimationFrame(raf);
      row.classList.remove('tire');
      fini(lignes().map(r => r.dataset.o));
    };
    window.addEventListener('pointermove', bouge, { passive: false });
    window.addEventListener('pointerup', fin);
    window.addEventListener('pointercancel', fin);
  });
}
// pour chercher sans tenir compte des accents ni des majuscules
const sansAccent = t =>
  String(t || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
// « il y a 2 h », « hier », « 28 nov. »
function quandModif(q) {
  if (!q) return '';
  const now = new Date(),
    d = new Date(q),
    min = Math.round((now - d) / 60000);
  const jour = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const ecart = Math.round((jour(now) - jour(d)) / 864e5);
  if (ecart <= 0) {
    if (min < 1) return 'à l’instant';
    if (min < 60) return 'il y a ' + min + ' min';
    return 'il y a ' + Math.round(min / 60) + ' h';
  }
  if (ecart === 1) return 'hier';
  const o = { day: 'numeric', month: 'short' };
  if (d.getFullYear() !== now.getFullYear()) o.year = 'numeric';
  return d.toLocaleDateString('fr-FR', o);
}
// un champ de nom (le clavier s'ouvre), obligatoire : un mot rouge sous le champ s'il est vide
function champNom(c, valeur, place, label) {
  const champ = cree('input');
  champ.type = 'text';
  champ.id = 'mmnom';
  champ.value = valeur || '';
  champ.placeholder = place;
  champ.maxLength = 60;
  champ.autocomplete = 'off';
  champ.setAttribute('autocapitalize', 'sentences');
  champ.setAttribute('enterkeyhint', 'done');
  champ.setAttribute('aria-label', label);
  champ.setAttribute('aria-required', 'true');
  c.appendChild(champ);
  const err = cree('p', 'mmerreur', '');
  err.id = 'mmerreur';
  err.setAttribute('role', 'alert');
  c.appendChild(err);
  champ.addEventListener('input', () => {
    champ.classList.remove('vide');
    err.textContent = '';
  });
  champ.lire = () => {
    const v = champ.value.replace(/\s+/g, ' ').trim();
    if (v) return v;
    champ.classList.add('vide');
    err.textContent = 'Donne-lui d’abord un nom.';
    try {
      champ.focus();
    } catch (_) {}
    return '';
  };
  return champ;
}
// les origines (dessin/src/js/12-origine.js) : un dessin est fait dans l'appli, ou part d'une photo (un dessin à la main)
const ORIGINES = {
  main: { nom: 'À la main', coul: '#e0a96d', ic: 'main' },
  app: { nom: 'Dans l’appli', coul: '#38bdf8', ic: 'crayon' }
};
function marqueOrigine(o, mot) {
  const d = ORIGINES[o] || ORIGINES.app,
    s = cree('span', 'aori');
  s.style.setProperty('--ori', d.coul);
  s.dataset.o = o;
  s.appendChild(ico(d.ic));
  if (mot) s.appendChild(cree('span', 'aorimot', d.nom));
  s.title = d.nom;
  return s;
}
// la pastille d'un statut : un point de couleur et son nom ([nom, couleur])
function pastille(d) {
  const p = cree('span', 'apill');
  p.style.setProperty('--st', d[1]);
  p.appendChild(cree('i'));
  p.appendChild(cree('span', '', d[0]));
  return p;
}

// ---------------------------------------------------------------- l'Atelier : y revenir, ses projets
// la page de l'Atelier d'où l'on vient (?de=toit.html…), sinon l'Île céleste
const DE = (() => {
  const d = new URLSearchParams(location.search).get('de');
  return ['index.html', 'toit.html', 'ile.html'].includes(d) ? d : 'index.html';
})();
function lireJSON(k, d) {
  try {
    const v = JSON.parse(localStorage.getItem(k) || 'null');
    return v && typeof v === 'object' ? v : d;
  } catch (_) {
    return d;
  }
}
function ecrireJSON(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (_) {}
}
// revenir à l'Atelier, au même endroit (l'écran qu'il a gardé, dessin/src/js/12-ecran.js) : quoi = 'accueil', '3d' ou 'reglages' ;
// glisse : on y arrive en glissant (il arrive en fondu, 12-glisser.js)
function versAtelier(quoi, glisse) {
  noterPage2();
  try {
    const k = 'atelier.ecran.' + DE,
      o = JSON.parse(sessionStorage.getItem(k) || 'null');
    if (quoi === 'reglages') sessionStorage.setItem('atelier.ouvrir', 'accueil:reglages');
    // le Direct (07/12, dessin/src/js/12-direct.js)
    else if (quoi === 'direct') sessionStorage.setItem('atelier.ouvrir', 'direct');
    // la Bibliothèque (25/12) : une page de l'accueil
    else if (quoi === 'biblio') sessionStorage.setItem('atelier.ouvrir', 'accueil:biblio');
    else if (quoi === 'studio') sessionStorage.setItem('atelier.ouvrir', 'studio');
    else if (quoi === 'accueil') {
      // l'accueil, sur la page où on l'avait laissé ; sinon sa première page
      if (!(o && o.e === 'accueil' && o.p !== 'biblio')) sessionStorage.setItem('atelier.ouvrir', 'accueil:accueil');
    } else {
      // la page 3D (s'il était sur l'accueil : sa page 3D) ; pas d'accueil, même à une première ouverture de l'Atelier dans cet onglet
      if (o && o.e === 'accueil') {
        o.e = '3d';
        sessionStorage.setItem(k, JSON.stringify(o));
      }
      sessionStorage.setItem('atelier.accueil', 'vu');
    }
    if (glisse) sessionStorage.setItem('atelier.glisse', '1');
  } catch (_) {}
  location.href = DE;
}
// les projets de l'Atelier (dessin/src/js/11-ranger.js) : relus à chaque fois (l'Atelier a pu les changer), écrits tout de suite
function rgLire() {
  const RG = Object.assign(
    { fav: [], dossiers: [], statut: {}, recents: [], noms: {} },
    lireJSON('atelier.rangement', {})
  );
  // les dossiers d'avant le 03/12 deviennent des projets : la même conversion que l'Atelier (s'il ne l'a pas encore faite, rien ne se perd)
  if (!Array.isArray(RG.projets)) {
    RG.projets = [];
    for (const d of RG.dossiers || []) {
      let id = 'p' + String(d.id || '').replace(/^d/, '');
      for (let n = 1; id === 'p' || RG.projets.some(p => p.id === id); n++) id = 'p' + n;
      RG.projets.push({ id, nom: String(d.nom || 'Projet'), coul: RG.projets.length % 6, m: (d.m || []).slice() });
    }
  }
  return RG;
}
const rgEcrire = RG => ecrireJSON('atelier.rangement', RG);
const projetsRG = () => rgLire().projets.filter(p => p && Array.isArray(p.m));
const projetDe2 = id => projetsRG().find(p => p.id === id) || null;
const COULEURS_PROJET = [
  ['Bleu', '#7b8fd6'],
  ['Sauge', '#6fa58c'],
  ['Ocre', '#c4a05a'],
  ['Brique', '#c7776a'],
  ['Prune', '#a27aa8'],
  ['Acier', '#7d8a99']
];
const couleurProjet = p => (COULEURS_PROJET[p ? p.coul : 0] || COULEURS_PROJET[0])[1];
function nouveauProjet2(nom, coul) {
  const RG = rgLire();
  let n = 1;
  while (RG.projets.some(p => p.id === 'p' + n)) n++;
  const p = { id: 'p' + n, nom: nom || 'Projet ' + n, coul: Math.max(0, Math.min(5, coul | 0)), m: [] };
  RG.projets.push(p);
  rgEcrire(RG);
  return p;
}
// quand une chose a été mise dans un projet (« Récemment » d'un projet) : localStorage « atelier.ajouts »
function noterAjout2(pid, r) {
  const A = lireJSON('atelier.ajouts', {});
  (A[pid] = A[pid] || {})[r] = Date.now();
  ecrireJSON('atelier.ajouts', A);
}
// mettre un dessin dans un projet, ou l'en retirer (toujours : seulement l'y mettre) ; vrai s'il y est maintenant
function basculerProjet2(pid, r, nom, toujours) {
  const RG = rgLire(),
    p = RG.projets.find(x => x.id === pid);
  if (!p || !Array.isArray(p.m)) return false;
  const i = p.m.indexOf(r);
  if (i >= 0) {
    if (toujours) return true;
    p.m.splice(i, 1);
  } else {
    p.m.push(r);
    if (nom) RG.noms[r] = nom;
    noterAjout2(pid, r);
  }
  rgEcrire(RG);
  return i < 0;
}
// un dessin supprimé : il sort de tous les projets
function retirerPartout2(r) {
  const RG = rgLire();
  let x = false;
  for (const p of RG.projets) if (Array.isArray(p.m) && p.m.includes(r)) ((p.m = p.m.filter(y => y !== r)), (x = true));
  if (x || RG.noms[r] !== undefined) {
    delete RG.noms[r];
    rgEcrire(RG);
  }
}
// un dessin renommé : le nom que l'Atelier montre dans ses projets suit
function renommerRG2(r, nom) {
  const RG = rgLire();
  if (RG.noms[r] === undefined) return;
  RG.noms[r] = nom;
  rgEcrire(RG);
}

// ---------------------------------------------------------------- l'état de la page
const RECENT = '@recent',
  DESSUS = '@dessus',
  AVALIDER = '@avalider',
  TOUT = 'tout';
// P2.ctx : TOUT, une île (« index.html »…) ou « p:<id> » (un projet) ; P2.cat : la catégorie montrée ; P2.cur : le dessin de la vitrine ;
// P2.cherche, P2.q : la recherche ; P2.C : les catégories montrées ; P2.y : l'endroit où l'on a défilé ; P2.vue : liste ou vignettes ;
// P2.suivre : la page doit suivre P2.cur dès qu'il arrive (un dessin qui vient d'être enregistré) ; P2.pret : la page est prête.
// En arrivant : Tout, Récemment (la maquette de Frédéric), le dessin le plus récent dans la vitrine
const P2 = {
  ctx: TOUT,
  cat: RECENT,
  cur: '',
  cherche: false,
  q: '',
  C: null,
  y: 0,
  vue: LS.get('vue2', 'liste') === 'grille' ? 'grille' : 'liste',
  suivre: false,
  charge: false,
  pret: false
};
// le volet (12-volet.js) : vol, le volet ouvert ('c' : catégories, 'p' : projets) ; page, sa page ; modif, le mode « Modifier »
const VOLET2 = { vol: 'c', page: 0, modif: false, modifT: 'c', retour: '', cible: null, pages: [{ t: 'c', i: 0 }] };
const PAR_PAGE = 8;
// les catégories : les mêmes mots que les sous-dossiers d'envoi de dessin/images/ (14-envoi.js) ; puis deux collections (un dessin y est
// aussi dans sa catégorie) : Par-dessus (fait par-dessus une 3D) et À valider (envoyé à Frédéric)
const CATS_BASE = [
  ['heros', 'Héros', 'personne'],
  ['batiments', 'Bâtiments', 'maison'],
  ['cartes', 'Cartes', 'image'],
  ['divers', 'Divers', 'etincelle']
];
const COLLECTIONS = [
  [DESSUS, 'Par-dessus', 'cube'],
  [AVALIDER, 'À valider', 'crayon']
];
const ICONES_CAT = [
  ['creature', 'Créature'],
  ['personne', 'Personnage'],
  ['maison', 'Maison'],
  ['immeuble', 'Immeuble'],
  ['epee', 'Épée'],
  ['bouclier', 'Bouclier'],
  ['arbre', 'Arbre'],
  ['bateau', 'Bateau'],
  ['boite', 'Boîte'],
  ['etincelle', 'Étincelle'],
  ['horloge', 'Horloge'],
  ['globe', 'Globe'],
  ['cube', 'Cube'],
  ['calques', 'Calques'],
  ['image', 'Image'],
  ['crayon', 'Crayon']
];
// les trois îles dans le volet des projets (12-volet.js) : leur nom court, leur icône et sa couleur
const ILES_VOLET = {
  'index.html': ['Île céleste', 'globe', '#8ea4ff'],
  'ile.html': ['Île des Cinq', 'globe', '#5fc49a'],
  'toit.html': ['Dernier Toit', 'immeuble', '#e0a24f']
};
// les catégories de ce téléphone : { n : compteur, c : [{ g: 'c:3', nom, ic }] (créées), noms, ics : { <catégorie> : nom, icône },
// cache : [cachées], ordre : [l'ordre du volet] }
const TU2 = (() => {
  const d = Object.assign({ n: 0, c: [], noms: {}, ics: {}, cache: [], ordre: [] }, LS.get('tuiles', {}) || {});
  for (const k of ['c', 'cache', 'ordre']) if (!Array.isArray(d[k])) d[k] = [];
  for (const k of ['noms', 'ics']) if (!d[k] || typeof d[k] !== 'object') d[k] = {};
  return d;
})();
const sauverTU2 = () => LS.set('tuiles', TU2);

// ---------------------------------------------------------------- les dessins, leurs catégories
// la catégorie qu'un dessin prend de son dossier : un héros connu → Héros, un bâtiment → Bâtiments, une carte ou une affiche → Cartes,
// sinon Divers (les mêmes noms que l'envoi, 14-envoi.js, mais mot à mot : « croquis » n'est pas « roc »)
function catDeduite(m) {
  const d = slug(m.dossier).split('-');
  if (NOMS_HEROS.some(h => d.includes(h))) return 'heros';
  if (NOMS_BATIMENTS.some(b => d.includes(b))) return 'batiments';
  if (/carte|affiche/.test(slug(m.dossier) + '-' + slug(m.titre))) return 'cartes';
  return 'divers';
}
// sa catégorie : celle qu'on lui a choisie (« Changer de catégorie… », « Nouveau dessin »), si elle existe encore ; sinon celle de son dossier
function catDe(m) {
  const c = m.categorie;
  if (c && (CATS_BASE.some(x => x[0] === c) || TU2.c.some(x => x.g === c))) return c;
  return catDeduite(m);
}
// fait par-dessus une 3D (ou, pour un dessin d'avant l'étape 9, nommé « Par-dessus : … » par l'Atelier)
const estDessus = m => !!m.dessus || (m.origine !== 'main' && /^Par-dessus\s*:/.test(m.titre));
// le statut montré : Brouillon, À valider (envoyé, pas encore dans dessin/images/), Envoyé (il y est), Validé
function statut2(m) {
  if (m.statut === 'avalider')
    return m.envoi && IMAGES_DEPOT.has('images/' + m.envoi) ? ['Envoyé', '#3ecf8e'] : ['À valider', '#5b7cfa'];
  if (m.statut === 'valide') return ['Validé', '#3ecf8e'];
  return ['Brouillon', '#8b93a1'];
}
// le nom et l'icône d'une catégorie : { nom, ic, cree (créée ici), coll (une collection), renomme, nom0, ic0 }
function infoCat2(g) {
  if (g === RECENT) return { nom: 'Récemment', ic: 'horloge', nom0: 'Récemment', ic0: 'horloge' };
  const c = TU2.c.find(x => x.g === g),
    b = c
      ? [g, c.nom, c.ic || 'cube']
      : CATS_BASE.concat(COLLECTIONS).find(x => x[0] === g) || [g, 'Divers', 'etincelle'],
    n = c ? '' : TU2.noms[g],
    i = c ? '' : TU2.ics[g];
  return {
    nom: n || b[1],
    ic: ICO[i] ? i : ICO[b[2]] ? b[2] : 'cube',
    cree: !!c,
    coll: g === DESSUS || g === AVALIDER,
    renomme: !!n,
    nom0: b[1],
    ic0: b[2]
  };
}
const courant2 = () => APP.items.find(m => m.id === P2.cur) || null;
const cmp2 = (a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base', numeric: true });
// dans une catégorie : par dossier (le héros), puis par posture, puis par nom ; sans dossier à la fin
const triDessins = (a, b) =>
  (a.dossier ? 0 : 1) - (b.dossier ? 0 : 1) ||
  cmp2(a.dossier, b.dossier) ||
  cmp2(a.posture, b.posture) ||
  cmp2(a.titre, b.titre);
// les dessins de la page : tous (Tout), ceux faits par-dessus un modèle de cette île, ou ceux du projet
function entrees2() {
  const L = APP.items;
  if (P2.ctx.startsWith('p:')) {
    const p = projetDe2(P2.ctx.slice(2));
    if (p) {
      const ids = new Set(p.m.filter(r => typeof r === 'string' && r.startsWith('d:')).map(r => r.slice(2)));
      return L.filter(m => ids.has(m.id));
    }
    P2.ctx = TOUT;
  } else if (ILES_VOLET[P2.ctx]) return L.filter(m => m.dessus && m.dessus.page === P2.ctx);
  P2.ctx = TOUT;
  return L.slice();
}
// les 12 derniers dessins créés ou modifiés (dans un projet : ou ajoutés au projet), avec leur date (q), le plus récent d'abord
function recentes2(E) {
  const aj = P2.ctx.startsWith('p:') ? lireJSON('atelier.ajouts', {})[P2.ctx.slice(2)] || {} : {};
  return E.map(m => Object.assign({}, m, { q: Math.max(m.modifieLe || m.creeLe || 0, aj['d:' + m.id] || 0) }))
    .filter(m => m.q)
    .sort((a, b) => b.q - a.q)
    .slice(0, 12);
}
// les catégories : Récemment, puis les autres dans l'ordre rangé : [{ g, nom, ic, L (ses dessins), cache, cree, coll }] ; tout : avec celles
// cachées (le mode « Modifier »)
function categories2(tout) {
  const E = entrees2(),
    depart = CATS_BASE.map(x => x[0]).concat(
      [DESSUS, AVALIDER],
      TU2.c.map(c => c.g)
    ),
    L = {};
  for (const g of depart) L[g] = [];
  for (const m of E) (L[catDe(m)] || L.divers).push(m);
  L[DESSUS] = E.filter(estDessus);
  L[AVALIDER] = E.filter(m => m.statut === 'avalider');
  const C = selonOrdre(depart, TU2.ordre, g => g).map(g =>
    Object.assign({ g, L: L[g].sort(triDessins), cache: TU2.cache.includes(g) }, infoCat2(g))
  );
  C.unshift(Object.assign({ g: RECENT, L: recentes2(E), cache: TU2.cache.includes(RECENT) }, infoCat2(RECENT)));
  return tout ? C : C.filter(k => !k.cache);
}
// la catégorie d'un dessin (pas Récemment ni une collection) ; et celle à montrer : celle qui est montrée, s'il y est
const catDuDessin2 = (C, id) => (C.find(k => k.g !== RECENT && !k.coll && k.L.some(m => m.id === id)) || { g: '' }).g;
function catPour2(C, id) {
  const k = C.find(x => x.g === P2.cat);
  return k && k.L.some(m => m.id === id) ? P2.cat : catDuDessin2(C, id);
}
// les dessins dans l'ordre de la page (◀ ▶) : dans Récemment ou une collection (si le dessin y est), ceux-là ; sinon les catégories
// montrées l'une après l'autre
function suite2() {
  const C = P2.C || categories2(),
    k = C.find(x => x.g === P2.cat);
  if (k && (k.g === RECENT || k.coll) && k.L.some(m => m.id === P2.cur)) return k.L;
  return C.filter(x => x.g !== RECENT && !x.coll).flatMap(x => x.L);
}
const nomCtx2 = () =>
  P2.ctx === TOUT
    ? 'Tout'
    : ILES_VOLET[P2.ctx]
      ? ILES_VOLET[P2.ctx][0]
      : (projetDe2(P2.ctx.slice(2)) || { nom: 'Projet' }).nom;

// ---------------------------------------------------------------- remplir la page
function remplir2() {
  const Ct = categories2(true),
    C = (P2.C = Ct.filter(k => !k.cache));
  if (!C.some(k => k.g === P2.cat))
    P2.cat = catDuDessin2(C, P2.cur) || (C.find(k => k.g !== RECENT) || C[0] || { g: '' }).g;
  remplirVolet2(C, Ct);
  remplirBande2(C);
  remplirLignes2(C);
  montrerVitrine2();
  majColle2();
}
// après un changement (les dessins, un projet, une catégorie) : la page se refait, au même endroit ; cachée (l'éditeur est ouvert) : plus tard
function rafraichir2() {
  if (!P2.pret || $('#gal').hidden) return;
  const d = $('#p3defile'),
    y = d.scrollTop;
  remplir2();
  d.scrollTop = y;
}
// la page revient (l'éditeur se ferme, showView, 05-editeur.js) : refaite, au même endroit
function pageMontree2() {
  if (!P2.pret) return;
  appliquerTaille2();
  remplir2();
  $('#p3defile').scrollTop = P2.y;
  majColle2();
}
// « ‹ Terminé » (12-enregistrer.js, closeEditor) : la page, sur le dessin qu'on vient de laisser
function montrerCourant2() {
  P2.suivre = true;
  suivre2();
}
// une autre catégorie : ses dessins s'affichent dessous, la vitrine ne change pas
function choisirCat2(g) {
  P2.cat = g;
  fermerRecherche2(true);
  remplir2();
  noterPage2Bientot();
}
function remplirBande2(C) {
  const b = $('#p3bande');
  b.innerHTML = '';
  b.classList.toggle('cherche', P2.cherche);
  if (P2.cherche) {
    const champ = cree('label', 'achamp');
    const ch = cree('input');
    ch.id = 'p3chercher';
    ch.type = 'search';
    ch.placeholder =
      P2.ctx === TOUT
        ? 'Chercher dans tout'
        : P2.ctx.startsWith('p:')
          ? 'Chercher dans le projet'
          : 'Chercher dans ' + nomCtx2();
    ch.autocomplete = 'off';
    ch.value = P2.q;
    ch.setAttribute('autocapitalize', 'off');
    ch.setAttribute('enterkeyhint', 'search');
    ch.setAttribute('aria-label', 'Chercher un dessin');
    ch.addEventListener('input', () => {
      P2.q = ch.value;
      remplirLignes2(P2.C);
      noterPage2Bientot();
    });
    ch.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        fermerRecherche2();
      } else if (e.key === 'Enter') ch.blur();
    });
    champ.append(ico('loupe'), ch);
    const f = btnAcc('p3btn', () => fermerRecherche2(), ico('fermer'));
    f.id = 'p3fermerq';
    f.setAttribute('aria-label', 'Fermer la recherche');
    b.append(champ, f);
    return;
  }
  const k = C.find(x => x.g === P2.cat),
    m = courant2();
  // le nom du dessin affiché (montré quand la bande est collée et que sa ligne n'est pas à l'écran : majColle2)
  const nm = cree('span', 'p3bnom', m ? m.titre : '');
  nm.id = 'p3bnom';
  nm.hidden = true;
  const t = btnAcc(
    'p3titre',
    remonter2,
    k ? ico(k.ic) : null,
    cree('b', '', k ? k.nom : 'Rien ici'),
    k ? cree('span', 'p3n', String(k.L.length)) : null,
    cree('span', 'p3bprj', '· ' + nomCtx2()),
    nm
  );
  t.id = 'p3remonter';
  t.setAttribute('aria-label', (k ? k.nom + ', ' + k.L.length : 'Rien ici') + ' : remonter au volet');
  const l = btnAcc('p3btn', ouvrirRecherche2, ico('loupe'));
  l.id = 'p3loupe';
  l.setAttribute('aria-label', 'Chercher un dessin');
  const grille = P2.vue === 'grille';
  const v = btnAcc('p3btn', basculerVue2, ico(grille ? 'liste' : 'grille'));
  v.id = 'p3vue';
  v.setAttribute('aria-label', grille ? 'Voir en liste' : 'Voir en vignettes');
  b.append(t, l, v);
}
// une ligne : la vignette, le nom, la ligne grise (catégorie · dossier · posture · calques ; dans Récemment, la date devant), l'origine, le
// statut, ⋯ ; la toucher montre le dessin dans la vitrine
function ligne2(m, date) {
  const l = cree('div', 'alig' + (m.id === P2.cur ? ' courant' : ''));
  l.dataset.r = 'd:' + m.id;
  l.dataset.id = m.id;
  const b = btnAcc('amod', () => choisirDessin2(m.id));
  const w = cree('span', 'vigw'),
    i = cree('img', 'vig');
  i.alt = '';
  i.decoding = 'async';
  i.loading = 'lazy';
  if (m.vignette) i.dataset.asset = m.vignette;
  else w.appendChild(ico('crayon', 'avigic'));
  w.appendChild(i);
  b.appendChild(w);
  const tx = cree('span', 'atx'),
    nm = cree('span', 'anm');
  nm.appendChild(cree('b', '', m.titre));
  tx.appendChild(nm);
  const n = m.calques.length,
    meta = cree(
      'span',
      'ameta',
      [infoCat2(catDe(m)).nom, m.dossier, m.posture, n + ' calque' + (n > 1 ? 's' : '')].filter(Boolean).join(' · ')
    );
  if (date && m.q) meta.prepend(cree('span', 'p3date', quandModif(m.q)), ' · ');
  // étape 11 : où en est sa 3D (Fiche prête, Envoyé à ton Claude, 3D prête)
  const e3 = F3.pourDessin(m.id);
  if (e3) {
    const t = cree('span', 'e3d e3d-' + e3.etat);
    t.append(ico('cube'), F3.ETATS[e3.etat][0]);
    meta.prepend(t);
  }
  tx.appendChild(meta);
  b.appendChild(tx);
  const co = cree('span', 'acor');
  co.appendChild(marqueOrigine(m.origine, true));
  b.appendChild(co);
  const st = cree('span', 'acst');
  st.appendChild(pastille(statut2(m)));
  b.appendChild(st);
  appuiLong(b, () => optionsDessin2(m.id));
  const o = btnAcc('aopt', () => optionsDessin2(m.id), ico('points'));
  o.setAttribute('aria-label', 'Options de ' + m.titre);
  l.append(b, o);
  return l;
}
function remplirLignes2(C) {
  const c = $('#p3lignes'),
    grille = P2.vue === 'grille';
  c.innerHTML = '';
  c.classList.toggle('grille', grille);
  const vide = t => {
    const p = cree('p', 'avide', t);
    p.id = 'p3vide';
    c.appendChild(p);
    return p;
  };
  if (!APP.loaded) {
    vide(APP.err || 'Ouverture des dessins…');
    return;
  }
  const q = sansAccent(P2.q).trim();
  if (P2.cherche && q) {
    // tout Tout (ou l'île, ou le projet), catégories cachées comprises, sans Récemment ni les collections (leurs dessins sont ailleurs aussi)
    let n = 0;
    for (const k of categories2(true)) {
      if (k.g === RECENT || k.coll) continue;
      const M = k.L.filter(m => sansAccent([m.titre, m.dossier, m.posture, k.nom].join(' ')).includes(q));
      if (!M.length) continue;
      const h = cree('div', 'p3cat');
      h.append(ico(k.ic), cree('b', '', k.nom), cree('span', 'p3n', String(M.length)));
      c.appendChild(h);
      for (const m of M) c.appendChild(ligne2(m));
      n += M.length;
    }
    if (!n) c.appendChild(cree('p', 'avide', 'Rien ne correspond à « ' + P2.q.trim() + ' ».'));
    hydrateImgs(c);
    return;
  }
  if (!APP.items.length) {
    vide('La planche est vide : touche « ＋ Nouveau dessin » pour commencer ton premier dessin.');
    return;
  }
  if (P2.ctx !== TOUT && !entrees2().length) {
    vide(
      ILES_VOLET[P2.ctx]
        ? 'Aucun dessin fait par-dessus un modèle de ' +
            ILES_VOLET[P2.ctx][0] +
            ' pour l’instant (3D › Ouvrir › Photo › Dessiner par-dessus).'
        : 'Ce projet est vide. Ajoute des dessins avec ⋯ › Ajouter au projet…, ou touche « ＋ Nouveau dessin ».'
    );
    return;
  }
  const k = C.find(x => x.g === P2.cat);
  if (!k || !k.L.length) {
    vide(
      !k
        ? 'Aucun dessin ici.'
        : k.g === RECENT
          ? 'Rien de récent ici pour l’instant : les dessins créés ou modifiés viendront ici.'
          : k.g === DESSUS
            ? 'Les dessins faits par-dessus un modèle 3D viendront ici.'
            : k.g === AVALIDER
              ? 'Les dessins envoyés à Grand Dieu tout-puissant viendront ici.'
              : k.cree
                ? 'Cette catégorie est vide. Range un dessin ici avec ⋯ › Changer de catégorie…'
                : 'Aucun dessin ici.'
    );
    return;
  }
  for (const m of k.L) c.appendChild(ligne2(m, k.g === RECENT));
  hydrateImgs(c);
}
function basculerVue2() {
  P2.vue = P2.vue === 'grille' ? 'liste' : 'grille';
  LS.set('vue2', P2.vue);
  remplirBande2(P2.C);
  remplirLignes2(P2.C);
  garderVisible2();
}

// ---------------------------------------------------------------- le dessin affiché
// toucher une ligne : le dessin va dans la vitrine (on reste sur la page)
function choisirDessin2(id) {
  P2.cur = id;
  suivre2();
  noterPage2Bientot();
}
// la page suit le dessin : sa tuile s'allume (sa catégorie s'affiche), sa ligne est surlignée et reste visible ; un dessin hors de l'île ou
// du projet ouvert : la page revient à Tout
function suivre2() {
  if (!P2.pret || !APP.loaded || !courant2()) return;
  P2.suivre = false;
  if ($('#gal').hidden) return;
  let C = P2.C || categories2();
  if (P2.ctx !== TOUT && !entrees2().some(m => m.id === P2.cur)) {
    P2.ctx = TOUT;
    P2.C = null;
    C = categories2();
  }
  const g = catPour2(C, P2.cur);
  if (!P2.C || (g && g !== P2.cat && !P2.cherche)) {
    if (g) P2.cat = g;
    remplir2();
  } else {
    for (const l of $$('#p3lignes .alig')) l.classList.toggle('courant', l.dataset.id === P2.cur);
    const bn = $('#p3bnom');
    if (bn) bn.textContent = courant2().titre;
    montrerVitrine2();
    majColle2();
  }
  garderVisible2();
}
// la ligne du dessin affiché reste visible (sous la vitrine et la bande collées)
function garderVisible2() {
  const d = $('#p3defile'),
    l = d.querySelector('.alig.courant');
  if (!l || !d.clientHeight) return;
  const bande = $('#p3bande').offsetHeight + $('#scene').offsetHeight,
    haut = l.offsetTop,
    bas = haut + l.offsetHeight;
  if (haut < d.scrollTop + bande) d.scrollTop = Math.max(0, haut - bande - 4);
  else if (bas > d.scrollTop + d.clientHeight) d.scrollTop = bas - d.clientHeight + 4;
}
function voisin2(d) {
  const L = suite2();
  if (!L.length) return;
  const i = L.findIndex(m => m.id === P2.cur),
    j = i < 0 ? (d > 0 ? 0 : L.length - 1) : (i + d + L.length) % L.length;
  choisirDessin2(L[j].id);
}

// ---------------------------------------------------------------- la vitrine
// la hauteur de la vitrine : celle de la page 3D (12-page3d.js, taille3) : 155 px ; de 142 à 168 px sur les petits et les grands écrans
function taille2() {
  const H = $('#gal').clientHeight || innerHeight;
  if (H < 600) return Math.max(142, Math.round(H * 0.2583));
  if (H > 900) return Math.min(168, Math.round(H * 0.1722));
  return 155;
}
function appliquerTaille2() {
  $('#gal').style.setProperty('--h3d', taille2() + 'px');
}
// Z2 : le zoom (s) et le déplacement (x, y) de l'image ; cle : l'image montrée ; b : sa place dans la vitrine (sans zoom)
const Z2 = { s: 1, x: 0, y: 0, cle: '', b: null };
function montrerVitrine2() {
  const m = courant2(),
    im = $('#v2img'),
    v = $('#v2vide');
  for (const id of ['#prec', '#suiv', '#v3ouvrir']) $(id).hidden = !m;
  const e3 = m && F3.pourDessin(m.id);
  $('#v3voir3d').hidden = !(e3 && e3.etat === 'faite');
  v.hidden = !!m || !APP.loaded;
  if (!m) {
    im.hidden = true;
    im.removeAttribute('src');
    Z2.cle = '';
    v.textContent = APP.items.length
      ? 'Touche un dessin de la liste pour le voir ici.'
      : 'Pas encore de dessin : touche « ＋ Nouveau dessin ».';
    return;
  }
  im.hidden = false;
  im.alt = m.titre;
  const cle = m.id + '|' + m.image + '|' + m.vignette;
  if (cle !== Z2.cle) {
    Z2.cle = cle;
    Z2.s = 1;
    Z2.x = Z2.y = 0;
    im.removeAttribute('src');
    // la vignette d'abord (tout de suite), puis l'image entière (nette quand on zoome)
    const st = APP.store,
      mettre = id =>
        id && st
          ? st
              .src(id)
              .then(u => u && Z2.cle === cle && (im.src = u))
              .catch(() => {})
          : Promise.resolve();
    mettre(m.vignette).then(() => mettre(m.image));
  }
  placerImg2();
}
// l'image, en entier, au milieu de la vitrine (8 px autour) ; elle a la forme du dessin, son fond transparent en damier clair
function placerImg2() {
  const m = courant2(),
    sc = $('#scene');
  if (!m || !sc.clientWidth) return;
  const W = sc.clientWidth,
    H = sc.clientHeight,
    k = Math.min((W - 16) / m.w, (H - 16) / m.h),
    w = Math.max(1, Math.round(m.w * k)),
    h = Math.max(1, Math.round(m.h * k));
  Z2.b = { l: Math.round((W - w) / 2), t: Math.round((H - h) / 2), w, h };
  Object.assign($('#v2img').style, { left: Z2.b.l + 'px', top: Z2.b.t + 'px', width: w + 'px', height: h + 'px' });
  poserZoom2();
}
function poserZoom2() {
  const b = Z2.b;
  if (!b) return;
  if (Z2.s <= 1.01) {
    Z2.s = 1;
    Z2.x = Z2.y = 0;
  } else {
    const mx = (b.w * (Z2.s - 1)) / 2 + 24,
      my = (b.h * (Z2.s - 1)) / 2 + 24;
    Z2.x = clamp(Z2.x, -mx, mx);
    Z2.y = clamp(Z2.y, -my, my);
  }
  $('#v2img').style.transform =
    Z2.s === 1
      ? ''
      : 'translate3d(' + Z2.x.toFixed(1) + 'px,' + Z2.y.toFixed(1) + 'px,0) scale(' + Z2.s.toFixed(3) + ')';
}
// regarder de près : pincer (deux doigts) ou la molette zooment, un doigt déplace l'image zoomée, deux touchers rapides zooment là (× 2,5)
// ou reviennent à l'image entière. Rien ne change dans le dessin.
(() => {
  const sc = $('#scene'),
    P = new Map();
  let g = null,
    tape = 0;
  const local = e => {
    const r = sc.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  // le zoom s, le point p0 (au départ, sous le zoom d) gardé sous p
  const viser = (s, p, d) => {
    const c = { x: Z2.b.l + Z2.b.w / 2, y: Z2.b.t + Z2.b.h / 2 };
    Z2.s = clamp(s, 1, 8);
    Z2.x = p.x - c.x - (Z2.s * (d.p0.x - c.x - d.x0)) / d.s0;
    Z2.y = p.y - c.y - (Z2.s * (d.p0.y - c.y - d.y0)) / d.s0;
    poserZoom2();
  };
  const depart = () => {
    const L = [...P.values()];
    if (L.length >= 2) {
      const [a, b] = L;
      return {
        n: 2,
        d0: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        p0: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        s0: Z2.s,
        x0: Z2.x,
        y0: Z2.y
      };
    }
    return { n: 1, p0: L[0], s0: Z2.s, x0: Z2.x, y0: Z2.y, bouge: false };
  };
  sc.addEventListener('pointerdown', e => {
    if (!Z2.b || $('#v2img').hidden || e.target.closest('button')) return;
    try {
      sc.setPointerCapture(e.pointerId);
    } catch (_) {}
    P.set(e.pointerId, local(e));
    g = depart();
  });
  sc.addEventListener('pointermove', e => {
    if (!g || !P.has(e.pointerId)) return;
    P.set(e.pointerId, local(e));
    const L = [...P.values()];
    if (g.n === 2 && L.length >= 2) {
      const [a, b] = L;
      viser((g.s0 * Math.hypot(a.x - b.x, a.y - b.y)) / g.d0, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, g);
    } else if (g.n === 1) {
      const p = L[0];
      if (Math.hypot(p.x - g.p0.x, p.y - g.p0.y) > 6) g.bouge = true;
      if (Z2.s > 1) {
        Z2.x = g.x0 + p.x - g.p0.x;
        Z2.y = g.y0 + p.y - g.p0.y;
        poserZoom2();
      }
    }
  });
  const fin = e => {
    if (!P.has(e.pointerId)) return;
    P.delete(e.pointerId);
    const toucher = g && g.n === 1 && !g.bouge && e.type === 'pointerup';
    g = P.size ? depart() : null;
    if (!toucher) {
      tape = 0;
      return;
    }
    if (e.timeStamp - tape < 320) {
      tape = 0;
      if (Z2.s > 1) {
        Z2.s = 1;
        poserZoom2();
      } else {
        const p = local(e);
        viser(2.5, p, { s0: 1, x0: 0, y0: 0, p0: p });
      }
    } else tape = e.timeStamp;
  };
  sc.addEventListener('pointerup', fin);
  sc.addEventListener('pointercancel', fin);
  sc.addEventListener(
    'wheel',
    e => {
      if (!Z2.b || $('#v2img').hidden) return;
      e.preventDefault();
      const p = local(e);
      viser(Z2.s * Math.exp(-e.deltaY * 0.0015), p, { s0: Z2.s, x0: Z2.x, y0: Z2.y, p0: p });
    },
    { passive: false }
  );
})();

// ---------------------------------------------------------------- le volet
function pageVolet2(t, i, tuiles) {
  const pg = cree('div', 'p3page p3grille');
  pg.dataset.t = t;
  pg.dataset.i = i;
  for (const x of tuiles) pg.appendChild(x);
  for (let n = tuiles.length; n < PAR_PAGE; n++) {
    const v = cree('span', 'p3case');
    v.setAttribute('aria-hidden', 'true');
    v.append(ico('cube'), cree('b', '', '·'), cree('span', 'p3n', '0'));
    pg.appendChild(v);
  }
  return pg;
}
const voletPrj2 = () => (VOLET2.modif ? VOLET2.modifT : VOLET2.vol) === 'p';
function remplirVolet2(C, Ct) {
  $('#p3volet').classList.toggle('modif', VOLET2.modif);
  if (VOLET2.retour) {
    VOLET2.vol = VOLET2.retour;
    VOLET2.page = 0;
    VOLET2.retour = '';
  }
  const prj = VOLET2.vol === 'p',
    T = prj && !VOLET2.modif ? tuilesProjets2() : [],
    nb = n => Math.max(1, Math.ceil(n / PAR_PAGE)),
    suite = (t, n) => Array.from({ length: n }, (_, i) => ({ t, i }));
  if (VOLET2.modif) VOLET2.pages = [{ t: VOLET2.modifT, i: 0 }];
  else VOLET2.pages = prj ? suite('p', nb(T.length)) : suite('c', nb(C.length + 1));
  VOLET2.page = Math.max(0, Math.min(VOLET2.pages.length - 1, VOLET2.page | 0));
  $('#p3tuiles').innerHTML = '';
  $('#p3projets').innerHTML = '';
  if (VOLET2.modif && VOLET2.modifT === 'c') remplirModifCat2(Ct);
  else if (VOLET2.modif) remplirModifPrj2();
  else if (prj) remplirProjets2(T);
  else remplirTuiles2(C);
  remplirTeteVolet2();
  placerVolet2();
}
// la ligne du volet : les points des pages à gauche, l'interrupteur [ Catégories | Projets ] au milieu, « Modifier » à droite
function remplirTeteVolet2() {
  const h = $('#p3vtete');
  h.innerHTML = '';
  const prj = voletPrj2();
  const bs = cree('div', 'p3bascule');
  bs.id = 'p3bascule';
  bs.setAttribute('role', 'group');
  bs.setAttribute('aria-label', 'Volet');
  for (const [t, nom] of [
    ['c', 'Catégories'],
    ['p', 'Projets']
  ]) {
    const on = (prj ? 'p' : 'c') === t,
      b = btnAcc('p3seg' + (on ? ' actif' : ''), () => basculerVolet2(t));
    b.textContent = nom;
    b.id = t === 'p' ? 'p3vprojets' : 'p3vcats';
    b.dataset.v = t;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', t === 'c' ? 'Catégories · ' + nomCtx2() : 'Projets');
    bs.appendChild(b);
  }
  const m = btnAcc('p3modif' + (VOLET2.modif ? ' actif' : ''), () =>
    VOLET2.modif ? sortirModif2() : entrerModif2(prj ? 1 : 0)
  );
  m.textContent = VOLET2.modif ? 'Terminé' : 'Modifier';
  m.id = 'p3modifier';
  m.setAttribute('aria-pressed', VOLET2.modif ? 'true' : 'false');
  m.setAttribute(
    'aria-label',
    VOLET2.modif ? 'Terminé' : prj ? 'Modifier les tuiles des projets' : 'Modifier les tuiles des catégories'
  );
  h.append(bs, m);
  if (VOLET2.pages.length < 2) return;
  const pts = btnAcc('p3points', e => {
    const x = e.target.closest && e.target.closest('.p3point');
    let i = x ? +x.dataset.p : -1;
    if (i < 0) {
      const L = [...pts.children],
        d = L.map(y => Math.abs(y.getBoundingClientRect().left + y.offsetWidth / 2 - e.clientX));
      i = e.clientX ? d.indexOf(Math.min(...d)) : (VOLET2.page + 1) % VOLET2.pages.length;
    }
    allerPageVolet2(i);
  });
  const nom = q => (q.t === 'p' ? 'Projets' : 'Catégories') + ' ' + (q.i + 1);
  pts.setAttribute(
    'aria-label',
    'Pages du volet : ' + nom(VOLET2.pages[VOLET2.page]) + ', ' + (VOLET2.page + 1) + ' sur ' + VOLET2.pages.length
  );
  VOLET2.pages.forEach((q, i) => {
    const b = cree('span', 'p3point' + (VOLET2.page === i ? ' actif' : ''), '');
    b.appendChild(cree('i'));
    b.dataset.p = i;
    b.dataset.t = q.t;
    b.title = nom(q);
    if (VOLET2.page === i) b.setAttribute('aria-current', 'true');
    pts.appendChild(b);
  });
  h.prepend(pts);
}
function basculerVolet2(t) {
  if (!VOLET2.modif && VOLET2.vol === t) return;
  VOLET2.modif = false;
  VOLET2.retour = '';
  VOLET2.vol = t;
  VOLET2.page = 0;
  VOLET2.cible = null;
  rafraichir2();
  allerPageVolet2(0, true);
}
// les catégories : une tuile chacune, puis « ＋ Catégorie »
function remplirTuiles2(C) {
  const t = $('#p3tuiles'),
    L = [];
  for (const k of C) {
    const on = k.g === P2.cat;
    const b = btnAcc(
      'p3tuile' + (on ? ' actif' : '') + (k.g === RECENT ? ' p3recent' : ''),
      () => choisirCat2(k.g),
      ico(k.ic),
      cree('b', '', k.nom),
      cree('span', 'p3n', String(k.L.length))
    );
    b.dataset.g = k.g;
    b.title = k.nom;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.setAttribute('aria-label', k.nom + ', ' + k.L.length + ' dessin' + (k.L.length > 1 ? 's' : ''));
    appuiLong(b, () => entrerModif2(0));
    L.push(b);
  }
  const a = btnAcc('p3tuile p3ajout', () => feuilleCategorie2(), ico('plus'), cree('b', '', 'Catégorie'));
  a.id = 'p3ajoutcat';
  a.setAttribute('aria-label', 'Ajouter une catégorie');
  L.push(a);
  for (let i = 0; i * PAR_PAGE < L.length; i++)
    t.appendChild(pageVolet2('c', i, L.slice(i * PAR_PAGE, (i + 1) * PAR_PAGE)));
}
// les îles et les projets (sans « Nouvelle création » ni « Tout »), avec leur nombre de dessins, dans l'ordre rangé de l'Atelier
function projets2() {
  const L = [],
    ids = new Set(APP.items.map(m => m.id));
  for (const p of Object.keys(ILES_VOLET)) {
    const [nom, ic, coul] = ILES_VOLET[p];
    L.push({
      id: p,
      nom,
      ic,
      coul,
      n: String(APP.items.filter(m => m.dessus && m.dessus.page === p).length),
      actif: P2.ctx === p,
      fn: () => choisirCtx2(p),
      titre: nom + ' : les dessins faits par-dessus ses modèles'
    });
  }
  for (const p of projetsRG())
    L.push({
      id: 'p:' + p.id,
      nom: p.nom,
      ic: 'dossier',
      coul: couleurProjet(p),
      n: String(p.m.filter(r => typeof r === 'string' && r.startsWith('d:') && ids.has(r.slice(2))).length),
      actif: P2.ctx === 'p:' + p.id,
      fn: () => choisirCtx2('p:' + p.id),
      titre: 'Projet ' + p.nom
    });
  return selonOrdre(L, lireJSON('atelier.ordre', {}).p, o => o.id);
}
const cacheP2 = () => {
  const c = lireJSON('atelier.tuiles', {}).cacheP;
  return Array.isArray(c) ? c : [];
};
function tuilesProjets2() {
  const nv = btnAcc(
    'p3tuile p3ajout p3nouv',
    () => feuilleCreation2(),
    ico('plus'),
    cree('b', '', 'Nouvelle'),
    cree('span', 'p3n', 'création')
  );
  nv.id = 'p3nouvelle';
  nv.setAttribute('aria-label', 'Nouvelle création : un nouveau projet');
  const L = [nv];
  const tuile = o => {
    const b = btnAcc(
      'p3tuile p3prj' + (o.actif ? ' actif' : ''),
      o.fn,
      ico(o.ic),
      cree('b', '', o.nom),
      cree('span', 'p3n', o.n)
    );
    b.style.setProperty('--pc', o.coul);
    b.dataset.p = o.id;
    b.title = o.titre;
    b.setAttribute('aria-label', o.titre + ', ' + o.n + ' dessin' + (+o.n > 1 ? 's' : ''));
    if (o.actif) b.setAttribute('aria-current', 'true');
    appuiLong(b, () => entrerModif2(1));
    return b;
  };
  const tout = tuile({
    id: TOUT,
    nom: 'Tout',
    ic: 'calques',
    coul: '#c9cfd9',
    n: String(APP.items.length),
    actif: P2.ctx === TOUT,
    fn: () => choisirCtx2(TOUT),
    titre: 'Tout : tous les dessins'
  });
  tout.id = 'p3tout';
  L.push(tout);
  const cache = cacheP2();
  for (const o of projets2()) if (!cache.includes(o.id)) L.push(tuile(o));
  return L;
}
function remplirProjets2(T) {
  const t = $('#p3projets');
  for (let i = 0; i * PAR_PAGE < T.length; i++)
    t.appendChild(pageVolet2('p', i, T.slice(i * PAR_PAGE, (i + 1) * PAR_PAGE)));
}
function placerVolet2() {
  const d = $('#p3pages');
  if (!d.clientWidth) return;
  if (VOLET2.cible === null) d.scrollLeft = VOLET2.page * d.clientWidth;
}
function allerPageVolet2(i, instant) {
  if (VOLET2.modif && i !== VOLET2.page) return;
  const d = $('#p3pages'),
    x = i * d.clientWidth;
  const changer = VOLET2.page !== i;
  VOLET2.page = i;
  if (instant || !changer) {
    VOLET2.cible = null;
    d.scrollLeft = x;
  } else {
    VOLET2.cible = i;
    try {
      d.scrollTo({ left: x, behavior: 'smooth' });
    } catch (_) {
      d.scrollLeft = x;
    }
    clearTimeout(allerPageVolet2.t);
    allerPageVolet2.t = setTimeout(() => (VOLET2.cible = null), 700);
  }
  remplirTeteVolet2();
  noterPage2Bientot();
}
$('#p3pages').addEventListener(
  'scroll',
  () => {
    const d = $('#p3pages'),
      u = d.scrollLeft / Math.max(1, d.clientWidth);
    if (VOLET2.cible !== null) {
      if (Math.abs(u - VOLET2.cible) < 0.02) VOLET2.cible = null;
      return;
    }
    const p = Math.round(u);
    if (p !== VOLET2.page && !VOLET2.modif) {
      VOLET2.page = p;
      remplirTeteVolet2();
      noterPage2Bientot();
    }
  },
  { passive: true }
);
// toucher Tout, une île, un projet : ses catégories ; si le dessin de la vitrine n'y est pas, son dessin le plus récent
function choisirCtx2(ctx) {
  P2.ctx = ctx;
  P2.C = null;
  fermerRecherche2(true);
  const E = entrees2();
  if (E.length && !E.some(m => m.id === P2.cur)) P2.cur = recentes2(E).concat(E)[0].id;
  const C = categories2();
  P2.cat = catDuDessin2(C, P2.cur) || (C.find(k => k.g !== RECENT && k.L.length) || C[0] || { g: '' }).g;
  VOLET2.vol = 'c';
  VOLET2.page = 0;
  remplir2();
  allerPageVolet2(0, true);
  $('#p3defile').scrollTop = 0;
  majColle2();
}

// ---------------------------------------------------------------- « Modifier » : ranger, renommer, cacher, supprimer
function entrerModif2(kind) {
  VOLET2.modifT = kind ? 'p' : 'c';
  VOLET2.modif = true;
  fermerRecherche2(true);
  remplir2();
  const d = $('#p3defile');
  d.scrollTop = Math.min(d.scrollTop, $('#p3volet').offsetTop);
}
function sortirModif2() {
  VOLET2.modif = false;
  VOLET2.retour = VOLET2.modifT;
  rafraichir2();
}
function remplirModifCat2(Ct) {
  const t = cree('div', 'p3page p3mod');
  $('#p3tuiles').appendChild(t);
  const box = cree('div', 'agroupe aorganise p3org');
  for (const k of Ct) {
    const tu = cree('span', 'atuile');
    tu.appendChild(ico(k.ic));
    const extra = [];
    if (k.g !== RECENT) {
      const r = btnAcc('aoeil', () => feuilleCategorie2(k), ico('crayon'));
      r.dataset.act = 'nom';
      r.setAttribute('aria-label', 'Renommer ' + k.nom + ' ou changer son icône');
      extra.push(r);
    }
    if (k.cree) {
      const s = btnAcc('aoeil', () => confirmerSupprCat2(k), ico('corbeille'));
      s.dataset.act = 'suppr';
      s.setAttribute('aria-label', 'Supprimer la catégorie ' + k.nom);
      extra.push(s);
    }
    const l = ligneOrg({
      id: k.g,
      titre: k.nom + ' (' + k.L.length + ')',
      tuile: tu,
      cache: k.cache,
      fixe: k.g === RECENT,
      extra,
      oeil: () => {
        const i = TU2.cache.indexOf(k.g);
        if (i >= 0) TU2.cache.splice(i, 1);
        else TU2.cache.push(k.g);
        sauverTU2();
        rafraichir2();
      }
    });
    l.dataset.g = k.g;
    box.appendChild(l);
  }
  rangeable(box, ids => {
    TU2.ordre = ids.filter(g => g !== RECENT);
    sauverTU2();
    rafraichir2();
  });
  t.appendChild(box);
  t.appendChild(
    cree(
      'p',
      'p3aide',
      'Glisse ≡ pour changer l’ordre. Héros, Bâtiments, Cartes, Divers, Par-dessus et À valider se cachent ou se renomment, mais ne se suppriment pas.'
    )
  );
}
function remplirModifPrj2() {
  const t = cree('div', 'p3page p3mod');
  $('#p3projets').appendChild(t);
  const box = cree('div', 'agroupe aorganise p3org'),
    caches = cacheP2();
  for (const o of projets2()) {
    const tu = cree('span', 'atuile aprj');
    tu.style.setProperty('--pc', o.coul);
    tu.appendChild(ico(o.ic));
    const cache = caches.includes(o.id);
    const l = ligneOrg({
      id: o.id,
      titre: o.nom,
      tuile: tu,
      cache,
      oeil: () => {
        // (« atelier.tuiles » : relu, seul cacheP change ; la page 3D cache les mêmes)
        const T = lireJSON('atelier.tuiles', {}),
          c = Array.isArray(T.cacheP) ? T.cacheP : [];
        T.cacheP = cache ? c.filter(x => x !== o.id) : c.concat(o.id);
        ecrireJSON('atelier.tuiles', T);
        rafraichir2();
      }
    });
    l.dataset.p = o.id;
    box.appendChild(l);
  }
  rangeable(box, ids => {
    const O = lireJSON('atelier.ordre', {});
    O.p = ids;
    ecrireJSON('atelier.ordre', O);
    rafraichir2();
  });
  t.appendChild(box);
  t.appendChild(
    cree(
      'p',
      'p3aide',
      'Glisse ≡ pour changer l’ordre (le même que dans l’Atelier). Renommer, la couleur, supprimer : ⋯ du projet, sur l’accueil de l’Atelier.'
    )
  );
}

// ---------------------------------------------------------------- les feuilles des catégories
// « ＋ Catégorie » : nom et icône (k : une catégorie à renommer ou changer d'icône) ; puis(g) reçoit la catégorie créée
function feuilleCategorie2(k, puis) {
  let ic = k ? k.ic : 'cube';
  let champ = null;
  feuilleM(k ? 'Modifier « ' + k.nom + ' »' : 'Nouvelle catégorie', c => {
    if (!k) texteM(c, 'Une catégorie de plus pour tes dessins.').className = 'mmgris';
    titreSection(c, 'Nom');
    champ = champNom(c, k ? k.nom : '', 'Nom de la catégorie', 'Nom de la catégorie');
    champ.maxLength = 40;
    titreSection(c, 'Icône');
    const g = cree('div', 'mmicones');
    g.setAttribute('role', 'radiogroup');
    g.setAttribute('aria-label', 'Icône de la catégorie');
    for (const [nom, t] of ICONES_CAT) {
      const b = btnAcc(
        nom === ic ? 'on' : '',
        () => {
          ic = nom;
          for (const x of g.children) {
            x.classList.toggle('on', x === b);
            x.setAttribute('aria-checked', x === b ? 'true' : 'false');
          }
        },
        ico(nom)
      );
      b.dataset.ic = nom;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', nom === ic ? 'true' : 'false');
      b.setAttribute('aria-label', t);
      b.title = t;
      g.appendChild(b);
    }
    c.appendChild(g);
    const valider = () => {
      const v = champ.lire();
      if (!v) return;
      if (k) {
        if (k.cree) {
          const x = TU2.c.find(q => q.g === k.g);
          if (x) Object.assign(x, { nom: v, ic });
        } else {
          if (v === k.nom0) delete TU2.noms[k.g];
          else TU2.noms[k.g] = v;
          if (ic === k.ic0) delete TU2.ics[k.g];
          else TU2.ics[k.g] = ic;
        }
        sauverTU2();
        fermerM();
        rafraichir2();
        return;
      }
      const g2 = 'c:' + ++TU2.n;
      TU2.c.push({ g: g2, nom: v, ic });
      sauverTU2();
      fermerM();
      rafraichir2();
      if (puis) puis(g2);
    };
    champ.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        valider();
      }
    });
    const ok = boutonIc('coche', k ? 'Enregistrer' : 'Créer la catégorie', false, valider, 'oui');
    ok.id = 'mmcreer';
    c.appendChild(ok);
    if (k && !k.cree && k.renomme)
      c.appendChild(
        boutonIc('annuler', 'Remettre le nom d’origine (« ' + k.nom0 + ' »)', false, () => {
          delete TU2.noms[k.g];
          delete TU2.ics[k.g];
          sauverTU2();
          fermerM();
          rafraichir2();
        })
      );
    if (!k) texteM(c, 'Elle reste sur ce téléphone, dans Planche.').className = 'mmgris';
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
    if (k) champ.select();
  } catch (_) {}
}
function confirmerSupprCat2(k) {
  feuilleM('Supprimer « ' + k.nom + ' » ?', c => {
    texteM(
      c,
      k.L.length
        ? 'Ses ' +
            k.L.length +
            ' dessins retournent dans la catégorie de leur dossier (Héros, Bâtiments, Cartes ou Divers).'
        : 'Elle est vide.'
    );
    const oui = bouton(
      'Oui, supprimer la catégorie',
      false,
      () => {
        TU2.c = TU2.c.filter(x => x.g !== k.g);
        TU2.cache = TU2.cache.filter(g => g !== k.g);
        TU2.ordre = TU2.ordre.filter(g => g !== k.g);
        sauverTU2();
        fermerM();
        rafraichir2();
      },
      'danger'
    );
    oui.id = 'mmsupprimer';
    c.appendChild(oui);
    c.appendChild(bouton('Annuler', false, fermerM));
  });
}
// changer un dessin (des champs de sa fiche, sur ce téléphone)
async function patch2(id, p, msg) {
  if (!APP.store || APP.store.readOnly) {
    toast('Lecture seule.');
    return false;
  }
  try {
    await APP.store.patch(id, p);
    if (msg) toast(msg);
    return true;
  } catch (e) {
    toast(errMsg(e));
    return false;
  }
}
// « Changer de catégorie… » : le dessin passe dans la catégorie touchée ; « Catégorie d'origine » le remet dans celle de son dossier
function changerCategorie2(id) {
  const m = APP.items.find(x => x.id === id);
  if (!m) return;
  const C = categories2(true).filter(k => k.g !== RECENT && !k.coll),
    ici = catDe(m),
    base = catDeduite(m);
  const mettre = g => patch2(id, { categorie: g === base ? '' : g }, 'Rangé dans « ' + infoCat2(g).nom + ' »');
  feuilleM('Catégorie de « ' + m.titre + ' »', c => {
    for (const k of C) {
      const b = boutonIc(k.g === ici ? 'coche' : k.ic, k.nom, k.g === ici, () => {
        fermerM();
        mettre(k.g);
      });
      b.dataset.g = k.g;
      b.classList.add('mmcat');
      c.appendChild(b);
    }
    c.appendChild(boutonIc('plus', 'Nouvelle catégorie…', false, () => feuilleCategorie2(null, g => mettre(g))));
    if (ici !== base) {
      const o = boutonIc('annuler', 'Catégorie de son dossier (« ' + infoCat2(base).nom + ' »)', false, () => {
        fermerM();
        mettre(base);
      });
      o.id = 'mmorigine';
      c.appendChild(o);
    }
    texteM(c, 'Sur ce téléphone. Par-dessus et À valider se remplissent tout seuls.').className = 'mmgris';
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}

// ---------------------------------------------------------------- les projets
// « Ajouter au projet… » (comme à l'étape 2, dessin/src/js/11-options.js) : ✓ = le dessin y est ; toucher l'y met ou l'en retire
function ajouterAuProjet2(id, nom) {
  const r = 'd:' + id;
  feuilleM('Ajouter « ' + nom + ' » à un projet', c => {
    const L = projetsRG();
    if (!L.length)
      texteM(c, 'Pas encore de projet : crée le premier (par exemple « Créatures » ou « À montrer à Grand Dieu tout-puissant »).');
    for (const p of L) {
      const dedans = p.m.includes(r);
      const b = boutonIc(dedans ? 'coche' : 'dossier', p.nom + ' (' + p.m.length + ')', dedans, () => {
        basculerProjet2(p.id, r, nom);
        rafraichir2();
        ajouterAuProjet2(id, nom);
      });
      b.classList.add('mmprojet');
      b.style.setProperty('--pc', couleurProjet(p));
      b.dataset.p = p.id;
      c.appendChild(b);
    }
    c.appendChild(
      boutonIc('plus', 'Nouveau projet', false, () =>
        creerProjetPuis2(p => {
          basculerProjet2(p.id, r, nom);
          rafraichir2();
          ajouterAuProjet2(id, nom);
        })
      )
    );
    c.appendChild(boutonIc('coche', 'C’est bon', false, fermerM, 'oui'));
  });
}
// un nouveau projet : son nom (le clavier s'ouvre) et une couleur parmi six ; suite(p) reçoit le projet créé
function couleurs2(c, coul, choisir) {
  const g = cree('div', 'mmcouleurs');
  g.setAttribute('role', 'radiogroup');
  g.setAttribute('aria-label', 'Couleur du projet');
  COULEURS_PROJET.forEach(([nom, hex], i) => {
    const b = bouton('', i === coul, () => {
      choisir(i);
      for (const x of g.children) x.classList.toggle('on', x === b);
    });
    b.style.setProperty('--pc', hex);
    b.setAttribute('aria-label', 'Couleur ' + nom);
    b.dataset.c = i;
    g.appendChild(b);
  });
  c.appendChild(g);
}
function creerProjetPuis2(suite) {
  let coul = projetsRG().length % 6,
    champ = null;
  feuilleM('Nouveau projet', c => {
    champ = champNom(c, '', 'Nom du projet', 'Nom du projet');
    champ.maxLength = 40;
    couleurs2(c, coul, i => (coul = i));
    const ok = () => {
      const v = champ.lire();
      if (!v) return;
      suite(nouveauProjet2(v, coul));
    };
    champ.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        ok();
      }
    });
    const b = boutonIc('coche', 'Créer le projet', false, ok, 'oui');
    b.id = 'mmcreer';
    c.appendChild(b);
    texteM(
      c,
      'Pour l’instant, un projet reste sur ce téléphone : il ne se partage pas encore avec un autre téléphone.'
    ).className = 'mmgris';
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
  } catch (_) {}
}
// « ＋ Nouvelle création » (12-volet.js, feuilleCreation) : un nouveau projet, son nom, sa couleur, puis une façon de commencer
function feuilleCreation2() {
  let coul = projetsRG().length % 6,
    champ = null;
  feuilleM('Nouvelle création', c => {
    texteM(c, 'Un nouveau projet, pour ranger tout ce que tu vas faire dedans.').className = 'mmgris';
    titreSection(c, 'Nom');
    champ = champNom(c, '', 'Nom du projet', 'Nom du projet');
    champ.maxLength = 40;
    titreSection(c, 'Couleur');
    couleurs2(c, coul, i => (coul = i));
    titreSection(c, 'Pour commencer');
    let p = null;
    const creer = () => {
      if (p) return p;
      const v = champ.lire();
      if (!v) return null;
      p = nouveauProjet2(v, coul);
      return p;
    };
    const fini = p2 => {
      fermerM();
      choisirCtx2('p:' + p2.id);
      noterPage2();
    };
    const grosse = (ic, titre, sous, id, fn, lien) => {
      const tx = cree('span', 'mmtx');
      tx.append(cree('b', '', titre), cree('span', '', sous));
      const b = lien
        ? lienAcc('mmgros', lien, ico(ic), tx, ico('sortie', 'mmfin'))
        : btnAcc('mmgros', null, ico(ic), tx, ico('droite', 'mmfin'));
      b.id = id;
      b.addEventListener('click', e => {
        if (!creer()) {
          e.preventDefault();
          return;
        }
        fn(p, e);
      });
      c.appendChild(b);
    };
    grosse('crayon', 'Dessiner en 2D', 'Un dessin neuf, rangé dans ce projet', 'mmnv2d', p2 => {
      fini(p2);
      const id = uid();
      basculerProjet2(p2.id, 'd:' + id, p2.nom, true);
      creerDessin({ id, titre: p2.nom, dossier: p2.nom });
    });
    grosse(
      'envoi',
      'Envoyer un croquis',
      'Ouvre la page d’envoi : ton Claude en fera un modèle 3D',
      'mmnvcroquis',
      p2 => fini(p2),
      LIEN_DESSIN
    );
    grosse('dossier', 'Projet vide', 'Le projet, prêt à remplir', 'mmnvvide', p2 => fini(p2));
    texteM(
      c,
      'Pour l’instant, un projet reste sur ce téléphone : il ne se partage pas encore avec un autre téléphone.'
    ).className = 'mmgris';
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
  } catch (_) {}
}

// ---------------------------------------------------------------- « ＋ Nouveau dessin »
// les feuilles qu'on peut choisir (les mêmes que l'ancienne fenêtre « Nouveau dessin », 04-dessins.js) ; « Perso » : la dernière taille perso
const FORMATS2 = [
  ['2048x2048', 'Carré 2048'],
  ['1024x1024', 'Carré 1024'],
  ['1536x2048', 'Portrait'],
  ['2048x1536', 'Paysage'],
  ['512x512', 'Sprite 512']
];
// la feuille d'en bas (maquette « Demo-nouveau-dessin ») : « Projet : Tout · Catégorie : Héros » (et la feuille, son fond), le nom
// (« Ondine · course » : dossier Ondine, posture course), puis trois façons de commencer
function feuilleNouveauDessin2() {
  if (!APP.store || APP.store.readOnly) {
    toast('Tu n’as pas les droits pour créer un dessin ici.');
    return;
  }
  if (VOLET2.modif) sortirModif2();
  // la catégorie : celle qu'on regarde ; depuis Récemment ou une collection, « D'après le nom » (Braise → Héros, Taverne → Bâtiments…)
  const cats = [{ v: '', nom: 'D’après le nom' }].concat(
    CATS_BASE.map(x => x[0])
      .concat(TU2.c.map(c => c.g))
      .map(g => ({ v: g, nom: infoCat2(g).nom }))
  );
  const prjs = [{ v: TOUT, nom: 'Tout' }].concat(projetsRG().map(p => ({ v: 'p:' + p.id, nom: p.nom })));
  let projet = prjs.some(o => o.v === P2.ctx) ? P2.ctx : TOUT,
    cat = cats.some(o => o.v === P2.cat) ? P2.cat : '',
    fmt = String(LS.get('fmt', '2048x2048')),
    fond = LS.get('fond', 'none') === '#ffffff' ? '#ffffff' : 'none',
    champ = null;
  const fmts = FORMATS2.map(([v, nom]) => ({ v, nom }));
  const cw = Math.round(clamp(+LS.get('cw', 1200) || 1200, 16, 4096)),
    ch = Math.round(clamp(+LS.get('ch', 1600) || 1600, 16, 4096));
  if (fmt === 'perso') fmts.push({ v: 'perso', nom: 'Perso ' + cw + ' × ' + ch });
  if (!fmts.some(o => o.v === fmt)) fmt = '2048x2048';
  feuilleM('Nouveau dessin', c => {
    c.classList.add('mmnouveau');
    // la ligne grise : on touche un mot pour le changer (le vrai <select>, invisible, couvre toute la zone à toucher)
    const ligne = cree('div', 'mmchoix');
    const choix = (id, titre, L, val, fn) => {
      const l = cree('label', 'mmsel');
      const v = cree('b', 'mmval');
      l.append(cree('span', '', titre + ' : '), v, ico('bas'));
      const s = cree('select');
      s.id = id;
      s.setAttribute('aria-label', titre);
      for (const o of L) {
        const x = cree('option', '', o.nom);
        x.value = o.v;
        if (o.v === val) x.selected = true;
        s.appendChild(x);
      }
      const voir = () => (v.textContent = (s.selectedOptions[0] || { textContent: '' }).textContent);
      s.addEventListener('change', () => {
        voir();
        fn(s.value);
      });
      voir();
      l.appendChild(s);
      return l;
    };
    ligne.append(
      choix('mmnprojet', 'Projet', prjs, projet, v => (projet = v)),
      choix('mmncat', 'Catégorie', cats, cat, v => (cat = v))
    );
    // (une deuxième ligne grise : la feuille et le fond, comme dans l'ancienne galerie)
    const ligne2 = cree('div', 'mmchoix');
    ligne2.append(
      choix('mmnfeuille', 'Feuille', fmts, fmt, v => (fmt = v)),
      choix(
        'mmnfond',
        'Fond',
        [
          { v: 'none', nom: 'Transparent' },
          { v: '#ffffff', nom: 'Blanc' }
        ],
        fond,
        v => (fond = v)
      )
    );
    c.append(ligne, ligne2);
    titreSection(c, 'Nom');
    champ = champNom(c, '', 'Ex. Ondine · course', 'Nom du dessin : héros · posture');
    titreSection(c, 'Pour commencer');
    const grosse = (ic, titre, sous, id, fn) => {
      const tx = cree('span', 'mmtx');
      tx.append(cree('b', '', titre), cree('span', '', sous));
      const b = btnAcc('mmgros', null, ico(ic), tx);
      b.id = id;
      if (fn) b.addEventListener('click', fn);
      c.appendChild(b);
      return b;
    };
    // ce qu'il faut pour créer : le nom (sinon le champ se signale) ; « Ondine · course » : le dossier (le héros) et la posture
    const lire = () => {
      const nom = champ.lire();
      if (!nom) return null;
      const parts = nom.split(/\s*·\s*/).filter(Boolean);
      const [w, h] = fmt === 'perso' ? [cw, ch] : fmt.split('x').map(Number);
      LS.set('fmt', fmt);
      LS.set('fond', fond);
      const o = {
        titre: nom.slice(0, 60),
        dossier: (parts[0] || nom).slice(0, 40),
        posture: parts.slice(1).join(' · ').slice(0, 40),
        projet,
        w,
        h,
        fond
      };
      // (la catégorie de son nom n'est pas gardée : le dessin la suit si on change son dossier)
      o.categorie = cat && cat !== catDeduite(o) ? cat : '';
      return o;
    };
    const ranger = (o, id) => {
      if (o.projet.startsWith('p:')) basculerProjet2(o.projet.slice(2), 'd:' + id, o.titre, true);
    };
    grosse('crayon', 'Toile blanche', 'Une page vide, tes pinceaux habituels', 'mmntoile', () => {
      const o = lire();
      if (!o) return;
      fermerM();
      const id = uid();
      ranger(o, id);
      creerDessin({
        id,
        titre: o.titre,
        dossier: o.dossier,
        posture: o.posture,
        w: o.w,
        h: o.h,
        fond: o.fond,
        extra: { categorie: o.categorie }
      });
    });
    // la photo : deux boutons sous sa ligne (l'appareil photo, la galerie) ; elle devient un calque de référence (15-par-dessus.js)
    const ph = grosse('camera', 'Partir d’une photo', 'La photo devient un calque de référence', 'mmnphoto', null);
    ph.classList.add('mmtete');
    ph.addEventListener('click', () => {
      if (lire()) $('#mmnpgalerief').click();
    });
    const deux = cree('div', 'mmdeux');
    for (const [id, ic, t, cap] of [
      ['mmnpprendre', 'camera', 'Prendre', true],
      ['mmnpgalerie', 'image', 'Galerie', false]
    ]) {
      const inp = cree('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      if (cap) inp.setAttribute('capture', 'environment');
      inp.hidden = true;
      inp.id = id + 'f';
      inp.addEventListener('change', () => {
        const fi = inp.files && inp.files[0],
          o = lire();
        inp.value = '';
        if (!fi || !o) return;
        fermerM();
        dessinDeReference(fi, {
          titre: o.titre,
          dossier: o.dossier,
          posture: o.posture,
          nomRef: 'photo',
          projet: o.projet,
          extra: { categorie: o.categorie, origine: 'main' }
        });
      });
      const b = btnAcc(
        'mmpetit',
        () => {
          if (lire()) inp.click();
        },
        ico(ic),
        cree('span', '', t)
      );
      b.id = id;
      deux.append(b, inp);
    }
    c.appendChild(deux);
    grosse('cube', 'Dessiner par-dessus un modèle 3D', 'Choisis un modèle, il sert de calque', 'mmndessus', () => {
      const o = lire();
      if (o) feuilleDessus2(o);
    });
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
  } catch (_) {}
}
// « Dessiner par-dessus un modèle 3D » : le mécanisme de l'Atelier (dessin/src/js/10-photo.js) : on choisit le modèle dans la page 3D,
// puis Ouvrir › Photo › « Dessiner par-dessus » ; Planche revient avec la vue en calque de référence (15-par-dessus.js). Le nom, le projet
// et la catégorie choisis ici attendent dans sessionStorage « planche.attente » (30 minutes au plus)
function feuilleDessus2(o) {
  feuilleM('Dessiner par-dessus un modèle 3D', c => {
    texteM(
      c,
      'La 3D de l’Atelier s’ouvre. Choisis ton modèle dans la liste, touche « Ouvrir », puis l’appareil photo et « Dessiner par-dessus ».'
    );
    texteM(
      c,
      'Planche revient avec la vue du modèle en calque de référence, dans le dessin « ' + o.titre + ' ».'
    ).className = 'mmgris';
    const b = boutonIc(
      'cube',
      'Choisir le modèle dans la 3D',
      false,
      () => {
        try {
          sessionStorage.setItem('planche.attente', JSON.stringify(Object.assign({}, o, { q: Date.now() })));
        } catch (_) {}
        fermerM();
        versAtelier('3d');
      },
      'oui'
    );
    b.id = 'mmversd3';
    c.appendChild(b);
    c.appendChild(bouton('Annuler', false, fermerM));
  });
}
// ce que la feuille « Nouveau dessin » a demandé avant d'aller choisir le modèle (pris une seule fois)
function attente2() {
  let a = null;
  try {
    a = JSON.parse(sessionStorage.getItem('planche.attente') || 'null');
    sessionStorage.removeItem('planche.attente');
  } catch (_) {}
  return a && typeof a === 'object' && typeof a.titre === 'string' && Date.now() - (+a.q || 0) < 30 * 60000 ? a : null;
}

// ---------------------------------------------------------------- le ⋯ d'un dessin
// tout ce que l'ancienne galerie permettait : ouvrir, renommer, les infos (dossier, posture, statut, note), la catégorie, les projets,
// exporter, envoyer à Frédéric, dupliquer, supprimer
function optionsDessin2(id) {
  const m = APP.items.find(x => x.id === id);
  if (!m) return;
  const ro = !APP.store || APP.store.readOnly,
    n = projetsRG().filter(p => p.m.includes('d:' + id)).length;
  feuilleM(m.titre, c => {
    const ligne = (ic, t, fn, idb, cls) => {
      const b = boutonIc(
        ic,
        t,
        false,
        () => {
          fermerM();
          fn();
        },
        cls
      );
      b.id = idb;
      c.appendChild(b);
    };
    ligne('sortie', 'Ouvrir dans l’éditeur', () => ouvrirDessin2(id), 'mmouvrir');
    // étape 11 : du dessin à la 3D (la fiche pour son Claude ; son suivi quand elle existe)
    ligne('cube', F3.pourDessin(id) ? 'Sa 3D…' : 'Faire en 3D…', () => faire3d2(id), 'mmfaire3d');
    if (!ro) {
      ligne('crayon', 'Renommer…', () => renommer2(m), 'mmrenommer');
      ligne('personne', 'Dossier, posture et statut…', () => infos2(m), 'mminfos');
      ligne('grille', 'Changer de catégorie…', () => changerCategorie2(id), 'mmcategorie');
    }
    const p = boutonIc('dossier', 'Ajouter au projet' + (n ? ' (dans ' + n + ')' : '') + '…', false, () =>
      ajouterAuProjet2(id, m.titre)
    );
    p.id = 'mmprojet';
    c.appendChild(p);
    ligne('telecharger', 'Exporter (PNG, JPEG, ZIP)…', () => exporter2(m), 'mmexporter');
    if (!ro) {
      ligne('envoi', 'Envoyer à Grand Dieu tout-puissant…', () => envoyerDepuisPage(m), 'mmenvoyer');
      ligne('copier', 'Dupliquer', () => dupliquer2(m), 'mmdupliquer');
      ligne('corbeille', 'Supprimer…', () => supprimer2(m), 'mmsuppr', 'danger');
    }
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}
// ---------------------------------------------------------------- étape 11 : du dessin à la 3D
// « Faire en 3D… » : une fiche en attente de la 3D (comme « Nouveau modèle › Importer un dessin 2D » dans la page 3D), avec le nom, la
// catégorie de la 3D et l'île ou le projet ; « Envoyer à mon Claude » : le partage du téléphone (l'image du dessin et un message tout prêt,
// src/js/12-fiche3d.js) ; « Juste préparer la fiche » : elle attend dans la page 3D. Quand une fiche existe : son suivi.
const CATS3D = ['Créatures', 'Héros', 'Bâtiments', 'Armes', 'Décor', 'Habitants'];
const IMG3D = new Map();
// l'icône du cube pour le ⋯ de l'éditeur (11-barre.js, ses icônes IC), prise dans celles de l'Atelier
IC.cube = ICO.cube;
// depuis le ⋯ de l'éditeur : d'abord enregistrer s'il y a du neuf, puis la même feuille que sur la page 2D
async function faire3dEditeur() {
  if (!D) return;
  if (E.unsaved && !(await save())) return;
  const id = D.id;
  for (let i = 0; i < 20 && !APP.items.some(x => x.id === id); i++) await new Promise(r => setTimeout(r, 100));
  faire3d2(id);
}
// l'image envoyée : les calques visibles (sans ceux de référence), recadrée (comme « Envoyer à Frédéric ») ; sinon l'image enregistrée
async function image3d2(m) {
  if (IMG3D.has(m.id)) return IMG3D.get(m.id);
  let b = null;
  try {
    const c = await pngDepuisStock(m);
    if (c) {
      b = await toBlob(c);
      c.width = 0;
    }
  } catch (_) {}
  if (!b && m.image)
    try {
      b = await APP.store.blob(m.image);
    } catch (_) {}
  if (b) IMG3D.set(m.id, b);
  return b;
}
function choixSel2(id, titre, L, val, fn) {
  const l = cree('label', 'mmsel');
  const v = cree('b', 'mmval');
  l.append(cree('span', '', titre + ' : '), v, ico('bas'));
  const s = cree('select');
  s.id = id;
  s.setAttribute('aria-label', titre);
  for (const o of L) {
    const x = cree('option', '', o.nom);
    x.value = o.v;
    if (o.v === val) x.selected = true;
    s.appendChild(x);
  }
  const voir = () => (v.textContent = (s.selectedOptions[0] || { textContent: '' }).textContent);
  s.addEventListener('change', () => {
    voir();
    fn(s.value);
  });
  voir();
  l.appendChild(s);
  return l;
}
// le dessin en haut de la feuille : sa vignette, son nom, une ligne grise
function vig3d2(c, m, sous) {
  const d = cree('div', 'f3vig');
  const w = cree('span', 'vigw'),
    i = cree('img', 'vig');
  i.alt = '';
  if (m.vignette) i.dataset.asset = m.vignette;
  w.appendChild(i);
  const tx = cree('span', 'f3vtx');
  tx.append(cree('b', '', m.titre), cree('span', '', sous));
  d.append(w, tx);
  c.appendChild(d);
  if (m.vignette) hydrateImgs(d);
  return d;
}
function faire3d2(id) {
  const m = APP.items.find(x => x.id === id);
  if (!m) return;
  const e3 = F3.pourDessin(id);
  if (e3) return suivi3d2(m, e3);
  const c2 = catDe(m);
  let cat = c2 === 'heros' ? 'Héros' : c2 === 'batiments' ? 'Bâtiments' : 'Créatures',
    projet = P2.ctx && (P2.ctx.startsWith('p:') || F3.ILES[P2.ctx]) ? P2.ctx : 'index.html',
    champ = null;
  const prjs = Object.entries(F3.ILES)
    .map(([v, nom]) => ({ v, nom }))
    .concat(projetsRG().map(p => ({ v: 'p:' + p.id, nom: p.nom })));
  IMG3D.delete(m.id);
  image3d2(m);
  feuilleM('Faire en 3D', c => {
    c.classList.add('mmfaire3d');
    vig3d2(c, m, 'Ton dessin · ' + infoCat2(catDe(m)).nom + ' · ' + m.calques.length + ' calque' + (m.calques.length > 1 ? 's' : ''));
    const ligne = cree('div', 'mmchoix');
    ligne.append(
      choixSel2('f3cat', 'Catégorie', CATS3D.map(v => ({ v, nom: v })), cat, v => (cat = v)),
      choixSel2('f3projet', 'Projet', prjs, projet, v => (projet = v))
    );
    c.appendChild(ligne);
    titreSection(c, 'Nom du modèle');
    champ = champNom(c, m.dossier && m.dossier !== m.titre ? m.dossier : m.titre, 'Ex. Dragon, type feu', 'Nom du modèle 3D');
    const creer = () => {
      const nom = champ.lire();
      if (!nom) return null;
      const L = F3.lire(),
        pid = projet.startsWith('p:') ? projet.slice(2) : '';
      const f = { code: F3.code(L), nom: nom.slice(0, 60), de: 'dessin', d: m.id, titre: m.titre, page: pid ? 'index.html' : projet, projet: pid, cat, q: Date.now() };
      L.push(f);
      F3.ecrire(L);
      if (pid) basculerProjet2(pid, 'f:' + f.code, f.nom);
      return f;
    };
    const env = btnAcc('mmgros f3env', async () => {
      const f = creer();
      if (f) await envoyer3d2(m, f);
    }, ico('envoi'), cree('span', 'mmtx', 'Envoyer à mon Claude'));
    env.id = 'f3envoyer';
    const fic = btnAcc('f3fiche', () => {
      const f = creer();
      if (!f) return;
      rafraichir2();
      suivi3d2(m, F3.pourDessin(m.id));
      toast('Fiche prête : elle t’attend aussi dans la page 3D.');
    }, cree('span', '', 'Juste préparer la fiche'));
    fic.id = 'f3fiche';
    c.append(env, fic);
    texteM(c, 'Ton Claude reçoit le dessin et un message tout prêt (il est aussi copié). Le code de la fiche relie le dessin au modèle : tu suis où il en est, ici et dans la page 3D.').className = 'mmgris';
  });
}
// l'envoi en un geste : le partage du téléphone (l'image et le message) ; sans partage, l'image s'enregistre et le message est copié
async function envoyer3d2(m, f) {
  const blob = await image3d2(m);
  if (!blob) {
    toast('Ce dessin est vide : rien à envoyer.');
    return;
  }
  const p = f.projet && projetsRG().find(x => x.id === f.projet);
  const r = await F3.partager(blob, f, p ? p.nom : '');
  if (r === 'annule') {
    rafraichir2();
    suivi3d2(m, F3.pourDessin(m.id));
    return;
  }
  const L = F3.lire(),
    g = L.find(x => x.code === f.code);
  if (g) {
    g.env = Date.now();
    F3.ecrire(L);
  }
  rafraichir2();
  suivi3d2(m, F3.pourDessin(m.id));
  toast(r === 'partage' ? 'Envoyé. Le message est aussi copié.' : 'Image enregistrée, message copié : colle-les dans ta conversation avec ton Claude.', 4200);
}
// le suivi : les trois étapes, puis ce qu'on peut faire
function suivi3d2(m, e3) {
  if (!e3) return faire3d2(m.id);
  const f = e3.f;
  if (e3.etat !== 'faite') {
    IMG3D.delete(m.id);
    image3d2(m);
  }
  feuilleM(e3.etat === 'faite' ? 'La 3D de « ' + m.titre + ' »' : 'Fiche ' + f.code, c => {
    c.classList.add('mmfaire3d');
    vig3d2(c, m, f.nom + ' · ' + (f.cat || 'Créatures'));
    c.appendChild(F3.suivi(e3.etat, f, quandModif));
    if (e3.etat === 'faite') {
      const v = boutonIc('cube', 'Voir en 3D', false, () => {
        noterPage2();
        F3.voirEn3D(e3.fait);
      }, 'oui');
      v.id = 'f3voir3d';
      c.appendChild(v);
    } else {
      const env = boutonIc('envoi', e3.etat === 'envoyee' ? 'Renvoyer à mon Claude' : 'Envoyer à mon Claude', false, () => envoyer3d2(m, f), 'oui');
      env.id = 'f3envoyer';
      c.appendChild(env);
      const t = cree('p', 'mmgris');
      t.append('Le code de la fiche : ', cree('b', '', f.code), '. Elle t’attend aussi dans la page 3D (« ⋯ › Supprimer la fiche » s’y trouve).');
      c.appendChild(t);
    }
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}
function ouvrirDessin2(id) {
  P2.cur = id;
  noterPage2();
  openDrawing(id);
}
function renommer2(m) {
  let champ = null;
  feuilleM('Renommer « ' + m.titre + ' »', c => {
    champ = champNom(c, m.titre, 'Nom du dessin', 'Nom du dessin');
    const ok = async () => {
      const v = champ.lire();
      if (!v) return;
      fermerM();
      if (await patch2(m.id, { titre: v.slice(0, 60), modifieLe: now(), modifiePar: APP.me || '' }, 'Renommé'))
        renommerRG2('d:' + m.id, v.slice(0, 60));
    };
    champ.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        ok();
      }
    });
    const b = boutonIc('coche', 'Renommer', false, ok, 'oui');
    b.id = 'mmcreer';
    c.appendChild(b);
    texteM(c, 'Le dossier et la posture ne changent pas : ⋯ › Dossier, posture et statut…').className = 'mmgris';
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
    champ.select();
  } catch (_) {}
}
// la fenêtre des infos de l'ancienne galerie (titre, dossier, posture, statut, note : 04-dessins.js, infoDialog)
async function infos2(m) {
  const r = await infoDialog('edit', m);
  if (!r) return;
  if (await patch2(m.id, { ...r, modifieLe: now(), modifiePar: APP.me || '' }, 'Infos mises à jour'))
    renommerRG2('d:' + m.id, r.titre);
}
function exporter2(m) {
  feuilleM('Exporter « ' + m.titre + ' »', c => {
    const ligne = (ic, t, fn, idb) => {
      const b = boutonIc(ic, t, false, () => {
        fermerM();
        fn();
      });
      b.id = idb;
      c.appendChild(b);
    };
    ligne('telecharger', 'Image PNG', () => dlDrawing(m), 'mmxpng');
    ligne('image', 'Image JPEG (fond blanc)', () => jpeg2(m), 'mmxjpg');
    ligne('calques', 'Tous les calques (ZIP)', () => zipCalques2(m), 'mmxcalques');
    if (m.dossier.trim())
      ligne(
        'dossier',
        'Tout le dossier « ' + m.dossier.trim() + ' » (ZIP)',
        () => zipGroup(m.dossier.trim().toLowerCase()),
        'mmxdossier'
      );
    texteM(
      c,
      'Pour recadrer, changer la taille ou n’exporter qu’un calque : ouvre le dessin, puis ⋯ › Exporter.'
    ).className = 'mmgris';
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}
async function jpeg2(m) {
  if (!m.image) {
    toast('Ce dessin n’a pas encore d’image.');
    return;
  }
  try {
    const bm = await toBitmap(await APP.store.blob(m.image)),
      c = mk(bm.width, bm.height),
      g = c.getContext('2d');
    g.fillStyle = m.fond || '#ffffff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bm, 0, 0);
    if (bm.close) bm.close();
    const b = await toBlob(c, 'image/jpeg', 0.92);
    c.width = 0;
    await saveFile(fileName(m) + '.jpg', b);
  } catch (e) {
    toast('L’export a échoué.');
  }
}
// les calques tels qu'enregistrés, un PNG chacun (les mêmes noms que l'export de l'éditeur, 13-export.js)
async function zipCalques2(m) {
  toast('Préparation du ZIP…', 9000);
  try {
    const files = [];
    let i = 0;
    for (const k of m.calques) {
      i++;
      files.push({
        name: String(i).padStart(2, '0') + '-' + slug(k.nom) + '.png',
        blob: await APP.store.blob(k.asset)
      });
    }
    await saveFile(fileName(m) + '_calques.zip', await zipBlob(files));
  } catch (e) {
    toast('Impossible de préparer le ZIP ici.');
  }
}
async function dupliquer2(m) {
  const id = await dupDrawing(m);
  if (!id) return;
  P2.cur = id;
  P2.suivre = true;
  suivre2();
}
function supprimer2(m) {
  feuilleM('Supprimer « ' + m.titre + ' » ?', c => {
    texteM(c, 'Il sera supprimé de ce téléphone, avec tous ses calques. Impossible de revenir en arrière.');
    const oui = bouton(
      'Oui, supprimer le dessin',
      false,
      async () => {
        fermerM();
        if (P2.cur === m.id) {
          const L = suite2(),
            i = L.findIndex(x => x.id === m.id),
            v = L[i + 1] || L[i - 1];
          P2.cur = v ? v.id : '';
        }
        try {
          await APP.store.remove(m.id);
          retirerPartout2('d:' + m.id);
          toast('Dessin supprimé');
        } catch (e) {
          toast('La suppression a échoué.');
        }
      },
      'danger'
    );
    oui.id = 'mmsupprimer';
    c.appendChild(oui);
    c.appendChild(bouton('Annuler', false, fermerM));
  });
}

// ---------------------------------------------------------------- défiler, remonter, chercher
// la bande est « collée » quand le volet est sorti par le haut ; le nom du dessin affiché s'y montre quand sa ligne n'est pas à l'écran
function majColle2() {
  const b = $('#p3bande'),
    colle = b.getBoundingClientRect().top - $('#p3volet').getBoundingClientRect().bottom > 16;
  b.classList.toggle('colle', colle);
  const n = $('#p3bnom');
  if (!n) return;
  const l = $('#p3lignes .alig.courant'),
    d = $('#p3defile').getBoundingClientRect(),
    bb = b.getBoundingClientRect(),
    r = l && l.getBoundingClientRect();
  n.hidden = !colle || !!(r && r.bottom > bb.bottom + 8 && r.top < d.bottom - 8);
}
function remonter2() {
  const d = $('#p3defile');
  try {
    d.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (_) {
    d.scrollTop = 0;
  }
}
function ouvrirRecherche2() {
  if (VOLET2.modif) sortirModif2();
  P2.cherche = true;
  remplirBande2(P2.C || categories2());
  remplirLignes2(P2.C || categories2());
  const d = $('#p3defile'),
    t = $('#p3volet');
  d.scrollTop = Math.max(d.scrollTop, t.offsetTop + t.offsetHeight + 12);
  majColle2();
  try {
    $('#p3chercher').focus();
  } catch (_) {}
}
function fermerRecherche2(sans) {
  if (!P2.cherche) return;
  P2.cherche = false;
  P2.q = '';
  const a = document.activeElement;
  if (a && a.id === 'p3chercher') a.blur();
  if (!sans) {
    remplir2();
    garderVisible2();
  }
  noterPage2Bientot();
}

// ---------------------------------------------------------------- l'état gardé pour un rechargement, le démarrage
const etat2 = () => ({
  ctx: P2.ctx,
  cat: P2.cat,
  cur: P2.cur,
  cherche: P2.cherche,
  q: P2.q,
  vo: VOLET2.modif ? VOLET2.modifT : VOLET2.vol,
  v: VOLET2.modif ? 0 : VOLET2.page,
  y: Math.round(P2.y)
});
let noterT2 = 0;
function noterPage2() {
  clearTimeout(noterT2);
  if (!P2.pret || !P2.charge) return;
  try {
    sessionStorage.setItem('planche.page', JSON.stringify(etat2()));
  } catch (_) {}
}
function noterPage2Bientot() {
  clearTimeout(noterT2);
  noterT2 = setTimeout(noterPage2, 250);
}
// appelé au démarrage (20-demarrage.js), avant que les dessins arrivent : l'en-tête, les boutons, l'état gardé (après un rechargement, ou en
// revenant de l'Atelier pendant la même ouverture de l'appli) ; à la première ouverture : Tout
function demarrer2() {
  remplirHaut2();
  $('#p3nouv').append(ico('plus'), cree('span', '', 'Nouveau dessin'));
  $('#p3nouv').addEventListener('click', feuilleNouveauDessin2);
  $('#prec').appendChild(ico('gauche'));
  $('#suiv').appendChild(ico('droite'));
  $('#prec').title = 'Dessin précédent';
  $('#suiv').title = 'Dessin suivant';
  $('#prec').addEventListener('click', () => voisin2(-1));
  $('#suiv').addEventListener('click', () => voisin2(1));
  $('#v3ouvrir').append(ico('crayon'), cree('span', '', 'Ouvrir'));
  $('#v3ouvrir').title = 'Ouvrir dans l’éditeur';
  $('#v3ouvrir').addEventListener('click', () => P2.cur && ouvrirDessin2(P2.cur));
  // étape 11 : « Voir en 3D » (le modèle fait d'après ce dessin, dans la page 3D de son île)
  $('#v3voir3d').append(ico('cube'), cree('span', '', 'Voir en 3D'));
  $('#v3voir3d').addEventListener('click', () => {
    const e3 = P2.cur && F3.pourDessin(P2.cur);
    if (e3 && e3.etat === 'faite') {
      noterPage2();
      F3.voirEn3D(e3.fait);
    }
  });
  $('#mmferme').replaceChildren(ico('fermer'));
  $('#mmferme').addEventListener('click', fermerM);
  $('#mmfond').addEventListener('click', fermerM);
  let o = null;
  try {
    o = JSON.parse(sessionStorage.getItem('planche.page') || 'null');
  } catch (_) {}
  if (o && typeof o === 'object') {
    const c = String(o.ctx || '');
    P2.ctx = c === TOUT || ILES_VOLET[c] || (c.startsWith('p:') && projetDe2(c.slice(2))) ? c : TOUT;
    P2.cat = String(o.cat || '');
    P2.cur = String(o.cur || '');
    P2.cherche = !!o.cherche;
    P2.q = String(o.q || '');
    VOLET2.vol = o.vo === 'p' ? 'p' : 'c';
    VOLET2.page = Math.max(0, +o.v | 0);
    P2.y = Math.max(0, +o.y || 0);
  }
  P2.pret = true;
  appliquerTaille2();
  remplir2();
}
// les dessins ont changé (20-demarrage.js : à leur arrivée, puis à chaque enregistrement) : la page se refait ; la première fois, elle
// reprend l'endroit gardé ; sans dessin choisi (ou s'il a disparu) : le plus récent
function dessinsCharges2() {
  if (!APP.items.some(m => m.id === P2.cur))
    P2.cur = (APP.items.slice().sort((a, b) => (b.modifieLe || 0) - (a.modifieLe || 0))[0] || { id: '' }).id;
  const premier = !P2.charge;
  P2.charge = true;
  rafraichir2();
  if (premier && !$('#gal').hidden) {
    $('#p3defile').scrollTop = P2.y;
    majColle2();
  }
  if (P2.suivre) suivre2();
}
// le numéro de version de l'Atelier (le même que dans l'Atelier : fabriquer.py numero()), à côté de « Abtest »
const NUMERO_ATELIER=/*@NUMERO@*/;
function remplirHaut2() {
  const h = $('#ahaut'),
    l1 = cree('div', 'al1'),
    logo = cree('span', 'alogo');
  logo.appendChild(ico('cube'));
  l1.appendChild(logo);
  l1.appendChild(cree('b', 'anom', 'Atelier'));
  if (NUMERO_ATELIER) l1.appendChild(cree('span', 'aver', 'V' + Math.floor(NUMERO_ATELIER / 10) + '.' + (NUMERO_ATELIER % 10)));
  const pr = cree('span', 'aprojet', 'Abtest');
  pr.title = 'Projet';
  l1.appendChild(pr);
  const rg = btnAcc('', () => versAtelier('reglages'), ico('reglages'));
  rg.id = 'areglages';
  rg.setAttribute('aria-label', 'Réglages (dans l’Atelier)');
  l1.appendChild(rg);
  h.appendChild(l1);
  const n = cree('nav', 'asegs');
  n.setAttribute('aria-label', 'Aller à');
  // Accueil, Studio, Direct, Bibliothèque (25/12) : la page 2D est dans la Bibliothèque, allumée ici
  const acc = btnAcc('', () => versAtelier('accueil'), ico('maison'), cree('span', '', 'Accueil'));
  acc.id = 'aaccueil';
  // le Direct (07/12) : un onglet de l'Atelier (dessin/src/js/12-direct.js)
  const d4 = btnAcc('', () => versAtelier('direct'), ico('direct'), cree('span', '', 'Direct'));
  d4.id = 'adirect';
  d4.setAttribute('aria-label', 'Direct : le modèle en cours de fabrication (Atelier)');
  // le Studio (07/12) : un onglet de l'Atelier (dessin/src/js/12-studio.js)
  const d5 = btnAcc('', () => versAtelier('studio'), ico('studio'), cree('span', '', 'Studio'));
  d5.id = 'astudio';
  d5.setAttribute('aria-label', 'Studio : créer un modèle, de la commande au jeu (Atelier)');
  const d6 = btnAcc('actif', () => versAtelier('biblio'), ico('livres'), cree('span', '', 'Bibliothèque'));
  d6.id = 'abiblio';
  d6.setAttribute('aria-label', 'Bibliothèque : tes modèles 3D et tes dessins 2D');
  d6.setAttribute('aria-current', 'page');
  n.append(acc, d5, d4, d6);
  h.appendChild(n);
}
$('#p3defile').addEventListener(
  'scroll',
  () => {
    P2.y = $('#p3defile').scrollTop;
    majColle2();
    noterPage2Bientot();
  },
  { passive: true }
);
window.addEventListener('resize', () => {
  if (!P2.pret || $('#gal').hidden) return;
  appliquerTaille2();
  placerImg2();
  requestAnimationFrame(placerVolet2);
  majColle2();
});
window.addEventListener('pagehide', noterPage2);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') noterPage2();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#mmenu').hidden && !document.querySelector('.modal')) {
    e.preventDefault();
    fermerM();
  }
});

// ---------------------------------------------------------------- les gestes (dessin/src/js/12-glisser.js)
// GESTE.qui : le geste en cours (« glisser » vers la 3D, 16-glisser.js, ou « tirer » pour actualiser, 17-rafraichir.js), l'un empêche
// l'autre ; GESTE.clic : quand le dernier des deux a été lâché (pas de clic juste après, sur le bouton où le doigt s'était posé)
const GESTE = { qui: '', clic: 0 };
// le sens d'un geste qui commence : 'h' (de côté), 'b' (vers le bas), 'v' (vers le haut), '' (pas encore décidé)
function sensGeste(dx, dy) {
  const ax = Math.abs(dx),
    ay = Math.abs(dy);
  if (ax > ay) return ax >= 8 ? 'h' : '';
  return ay >= 6 ? (dy > 0 ? 'b' : 'v') : '';
}
// pendant un glissé ou un tirage : le navigateur ne fait rien défiler ; après : pas de clic
document.addEventListener(
  'touchmove',
  e => {
    if (GESTE.qui && e.cancelable) e.preventDefault();
  },
  { passive: false }
);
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
