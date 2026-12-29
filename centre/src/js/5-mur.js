// ---------------------------------------------------------------- le centre de contrôle du Direct (26/12, son croquis validé) : tous les chantiers
// en même temps, chacun avec son visuel (sa 3D qui se construit, ou la photo de sa page), son code et où il en est ; en toucher un l'ouvre
// en grand (la vue de 3-chantier.js), « Tout voir » revient. La poignée change l'ordre ; à partir de trois, la liste défile.
// Un seul CH (3-chantier.js) : chaque chantier a son état, rangé dans CC.tous, et entrerChantier() le met en place. Un seul contexte
// WebGL dessine donc toutes les cartes, chacune à son tour, et rien pour une carte qui ne bouge plus ou qu'on ne voit pas.
const CC = {
  // le mur de cartes est montré ; ici : le chantier en place dans CH ; seul : celui qu'on a ouvert en grand
  on: false,
  ici: null,
  seul: null,
  // session → { fiche, l'état de CH, vue, tourne, carte, tuile }
  tous: new Map(),
  derniere: '',
  depuis: '',
  tour: 0,
  cle: 'centre.direct.ordre',
  max: 6
};
const CLES_CH = ['fiche', 'lu', 'G', 'P', 'vivant', 'blocs', 'anim', 'k', 'kVu', 'mode', 'auto', 'sol', 'boite', 'neuf', 'cours', 'gVu', 'tImg', 'parts', 'scenes', 'scene', 'joue', 'ecrit', 'trouA', 'trouT', 'racine', 'tris', 'cadre', 'suit', 'ox', 'oy', 'libre', 'tPrec'];
const FINIS = ['fini', 'enligne'];
function chantierNeuf(f) {
  return {
    // sans 3D (il montre une page), seuls les derniers envois comptent : relire tout l'historique figeait le téléphone
    fiche: f, lu: f.page ? Math.max(0, f.n - 12) : 0, G: [], P: [], vivant: new Map(), blocs: [], anim: [], k: 0, kVu: 0, mode: 'direct', auto: true, sol: null, boite: null,
    // un chantier qui commence pendant qu'on regarde se construit depuis le début
    neuf: !CH.lue,
    cours: null, gVu: undefined, tImg: -1e9, parts: new Map(), scenes: new Map(), scene: null, joue: null, ecrit: null, racine: new THREE.Group(), tris: 0, cadre: false, suit: false, ox: 0, oy: 0, libre: null, tPrec: 0,
    vue: { az: 28, el: 18, d: 10, tx: 0, ty: 0, tz: 0, R: 5 },
    tourne: true,
    carte: { tout: 0, vx: 0, vz: 0, v: null, g: null },
    tuile: null
  };
}
function entrerChantier(s) {
  if (CC.ici === s) return;
  const a = CC.tous.get(CC.ici),
    b = CC.tous.get(s);
  if (a) {
    for (const c of CLES_CH) a[c] = CH[c];
    a.vue = { ...DI.vue };
    a.tourne = DI.tourne;
    for (const c in a.carte) a.carte[c] = CARTE[c];
    if (a.racine) a.racine.visible = false;
  }
  CC.ici = s;
  if (!b) return;
  for (const c of CLES_CH) CH[c] = b[c];
  Object.assign(DI.vue, b.vue);
  DI.tourne = b.tourne;
  Object.assign(CARTE, b.carte);
  if (b.racine.parent !== DI.scene) DI.scene.add(b.racine);
  b.racine.visible = true;
}
// faire quelque chose dans un chantier, puis revenir à celui d'avant (jamais d'attente au milieu)
function dansChantier(s, f) {
  const a = CC.ici;
  entrerChantier(s);
  try {
    return f(CC.tous.get(s));
  } finally {
    if (a) entrerChantier(a);
  }
}
const champChantier = (s, c) => (CC.ici === s ? CH[c] : CC.tous.get(s)[c]);
const ficheVieille = f => !(Date.now() - Date.parse(f.heure) < DI.perime);
// la fiche d'un chantier est arrivée (la même, plus vieille, ne change rien)
function garderFiche(f) {
  if (!f || !f.session) return;
  if (f.titre === 'Centre de contrôle') f.titre = MOI;
  const e = CC.tous.get(f.session);
  if (!e) return void CC.tous.set(f.session, chantierNeuf(f));
  if (String(f.heure) < String(champChantier(f.session, 'fiche').heure)) return;
  e.fiche = f;
  if (CC.ici === f.session) CH.fiche = f;
}
// « Premier jour sur Mars · Les monstres » : une tâche, et le chantier auquel elle est reliée
const projetDe = t => (/^(.+?) · ./.exec(t || '') || [])[1] || '';
function ordreGarde() {
  try {
    return JSON.parse(localStorage.getItem(CC.cle)) || [];
  } catch (_) {
    return [];
  }
}
// un même travail (le même titre) = un seul panneau, celui de sa dernière conversation
const memeTitre = f => String(f.titre || f.session).trim().toLowerCase();
// les chantiers montrés : tous sauf les rangés (`--ranger`), le plus récent d'abord, sauf ceux qu'on a déplacés à la main
// pack : seulement ceux de ce pack (5-packs.js)
function listeChantiers(pack) {
  const F = [...CC.tous.keys()].map(s => champChantier(s, 'fiche')).sort((a, b) => (a.heure < b.heure ? 1 : -1)),
    tourne = f => !FINIS.includes(f.etat) && !ficheVieille(f),
    // s'il y en a trop, ceux qui tournent passent d'abord
    L = F.filter(f => !f.range && (!pack || packDe(f) === pack))
      .sort((a, b) => (b.titre === MOI) - (a.titre === MOI) || tourne(b) - tourne(a))
      .filter((f, i, T) => T.findIndex(g => memeTitre(g) === memeTitre(f)) === i)
      .slice(0, CC.max).map(f => f.session),
    O = ordreGarde(),
    r = s => (O.includes(s) ? O.indexOf(s) : -1);
  return L.sort((a, b) => r(a) - r(b) || (a < b ? 1 : -1));
}
const chantiersFinis = () => listeChantiers().every(s => FINIS.includes(champChantier(s, 'fiche').etat) && champChantier(s, 'kVu') >= champChantier(s, 'G').length);
// ---------------------------------------------------------------- relire
async function lireChantiers() {
  const f = await CH.src.fiche();
  let manque = false;
  CH.reseau = 'ok';
  if (!f || !f.session) return;
  const sig = [f.session, f.heure, f.n, f.etat].join();
  // une fois par minute, toutes les fiches récentes sont revues, même si rien ne semble avoir bougé : une nouvelle manquée se rattrape
  const revue = Date.now() - (CC.revue || 0) > 60000;
  if (sig !== CC.derniere || revue) {
    // quelque chose a bougé : les fiches des autres, seulement celles qui ont changé (une minute de marge entre les horloges)
    const L = CH.src.fiches ? await CH.src.fiches(revue && CC.depuis ? new Date(Date.parse(CC.depuis) - 540000).toISOString() : CC.depuis).catch(() => null) : [];
    for (const x of [...(Array.isArray(L) ? L : []), f]) garderFiche(x);
    // les autres n'ont pas pu être lues : elles se redemandent au tour suivant
    manque = !L;
    if (L) {
      CC.derniere = sig;
      CC.revue = Date.now();
      CC.depuis = new Date(Date.parse(f.heure) - 60000).toISOString();
    }
    if (!CC.ici) entrerChantier(f.session);
    if (!CH.on) basculerChantier();
  }
  disposerCentre();
  if (!CH.on) return;
  // celui qu'on regarde d'abord ; sur le mur, tous
  await Promise.all((CC.on ? listeChantiers() : [CC.ici]).map(lireLots));
  if (manque) throw new Error('fiches');
}
async function lireLots(s) {
  const e = CC.tous.get(s);
  while (CH.on && DI.on && champChantier(s, 'lu') < champChantier(s, 'fiche').n) {
    const lu = champChantier(s, 'lu'),
      L = (await CH.src.lots(s, lu, champChantier(s, 'fiche').n)).sort((a, b) => a.n - b.n),
      T = [];
    // les lots se suivent : un trou (un lot pas encore lisible) attend la relecture suivante
    for (const l of L) {
      if (l.n !== lu + T.length + 1) break;
      T.push(await ouvrirLot(l.d).catch(() => []));
    }
    dansChantier(s, () => (CH.fiche.trou = !T.length && trouDuDirect(CH, L.length ? L[0].n - 1 : CH.fiche.n)));
    if (!T.length) break;
    dansChantier(s, () => {
      for (const G of T)
        for (const g of G) {
          // une pièce abîmée se passe : le reste continue
          try {
            ajouterGroupe(g);
          } catch (_) {}
        }
      CH.lu = lu + T.length;
    });
  }
  // on arrive en cours de route : tout ce qui est déjà fait est là d'un coup, la suite se construit sous les yeux
  if (champChantier(s, 'neuf') && champChantier(s, 'G').length)
    dansChantier(s, () => {
      CH.neuf = false;
      CH.k = CH.G.length;
      montrerChantier(CH.k, true);
    });
  e.bouge = performance.now();
}
// ---------------------------------------------------------------- le mur, ou un seul
function disposerCentre() {
  const L = listeChantiers(),
    p = $('#direct'),
    // un chantier plus ancien que les six derniers s'ouvre aussi, depuis son onglet ou l'arbre
    s = L.includes(CC.seul) || (CC.tous.has(CC.seul) && listeChantiers(packDe(champChantier(CC.seul, 'fiche'))).includes(CC.seul)) ? CC.seul : null,
    mur = !s && CH.on;
  if (!p || !L.length) return;
  p.classList.add('plusieurs');
  if (mur !== CC.on || (s && s !== CC.ici)) {
    CC.on = mur;
    p.classList.remove('nu');
    p.classList.toggle('centre', mur);
    clearInterval(CH.plume);
    if (s) {
      entrerChantier(s);
      // toucher un chantier mène toujours à l'instant présent, même s'il était resté sur « Revoir »
      CH.mode = 'direct';
      CH.codeVu = CH.noteVu = undefined;
      CH.libre = null;
      tournerDirect(DI.tourne);
      if ($('#dichj')) $('#dichj').dataset.cle = '';
      majChantier();
      // les bulles se mesurent une fois la vue visible
      CHANTIER.ranger();
    }
    DI.dirty = true;
  }
  lireMemoire();
  remplirFeuille();
  if (mur) majMur(listePack());
}
// d'une carte au plein cadre, et retour : le navigateur fond l'une dans l'autre (sans lui, on y est tout de suite)
function allerChantier(s) {
  const e = CC.tous.get(s || CC.seul),
    c = e && e.tuile && e.tuile.el,
    faire = () => {
      CC.seul = s;
      disposerCentre();
      if (c && !s) c.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      DI.dirty = true;
      CC.on ? boucleCentre(performance.now()) : boucleChantier(performance.now());
    };
  faire();
}
function construireCentre() {
  const m = cree('div', 'dicentre'),
    h = cree('div', 'diccht'),
    l = cree('div', 'dicc'),
    tout = btnAcc('dictout', () => allerChantier(null), ico('gauche'), cree('span', '', 'Tout voir'));
  m.id = 'dicmur';
  l.id = 'dicc';
  tout.id = 'dictout';
  h.append(cree('b', '', 'Centre de contrôle'), cree('span', '', ''));
  m.append(construireSphere(h), l, construirePacks(), construireSuivi(), construireSynapse());
  pincerPartout(m);
  $('#direct').append(m, tout);
  CC.vues = new IntersectionObserver(L => L.forEach(x => {
    const e = [...CC.tous.values()].find(e => e.tuile && e.tuile.el === x.target);
    if (!e) return;
    e.tuile.vue = x.isIntersecting;
    e.bouge = performance.now();
  }), { root: l, rootMargin: '40px' });
  CC.tailles = new ResizeObserver(() => CC.tous.forEach(e => (e.bouge = performance.now())));
  CC.tailles.observe(l);
}
// un toucher ouvre le direct ; deux touchers rapprochés ne gardent que l'image, sans code ni texte, et deux autres les ramènent
// (29/12, « on voit juste les images, on n'a pas 500 000 trucs de code qui défilent »). Gardé sur l'appareil, par chantier.
const NUES = { cle: 'centre.nues', T: null };
function panneauxNus() {
  if (NUES.T) return NUES.T;
  try {
    NUES.T = JSON.parse(localStorage.getItem(NUES.cle));
  } catch (_) {}
  return (NUES.T = Array.isArray(NUES.T) ? NUES.T : []);
}
function toucherPanneau(s, el) {
  if (performance.now() - (+el.dataset.glisse || -1e9) <= 300) return;
  const e = CC.tous.get(s);
  if (e.touche) {
    clearTimeout(e.touche);
    e.touche = 0;
    const t = memeTitre(champChantier(s, 'fiche')),
      T = panneauxNus();
    NUES.T = T.includes(t) ? T.filter(x => x !== t) : [...T, t].slice(-60);
    try {
      localStorage.setItem(NUES.cle, JSON.stringify(NUES.T));
    } catch (_) {}
    dansChantier(s, () => majTuile(s));
    return;
  }
  // le temps de voir si un second toucher arrive
  e.touche = setTimeout(() => {
    e.touche = 0;
    // entre-temps glissé, ou un autre direct déjà ouvert : rien
    if (CC.prise || !el.isConnected || !$('#direct').classList.contains('centre')) return;
    ouvrirDemande(s) || allerChantier(s);
  }, 280);
}
function tuileChantier(s) {
  const e = CC.tous.get(s);
  if (e.tuile) return e.tuile;
  const el = cree('section', 'diccarte'),
    toile = cree('canvas'),
    im = cree('img'),
    n = cree('div', 'diccn'),
    c = cree('div', 'dicck'),
    ouvrir = btnAcc('diccouvrir', () => toucherPanneau(s, el)),
    t = (e.tuile = { el, toile, im, n, c, ouvrir, vue: true, peint: 0 });
  im.alt = '';
  im.hidden = c.hidden = true;
  im.addEventListener('load', () => el.classList.contains('nue') && !CC.prise && el.isConnected && placerPanneaux());
  n.append(cree('span', 'diccetat', ''), cree('b', '', ''), cree('p', '', ''), cree('span', 'diccduree', ''), cree('span', 'diccreste', ''));
  c.append(cree('b', '', ''), cree('pre', '', ''));
  const coin = cree('span', 'dicccoin');
  el.append(cree('div', 'diccfond'), toile, im, n, c, ouvrir, coin);
  glisserCarteChantier(ouvrir, el);
  taillerPanneau(coin, el, s);
  CC.vues.observe(el);
  return t;
}
// les cartes, dans l'ordre, sans refaire celles qui sont déjà là
function majMur(L) {
  const l = $('#dicc');
  if (!l || CC.prise) return;
  // debout, les panneaux passent en bas : le haut est à l'arbre
  $('#dicmur').classList.toggle('arbre', !CC.pack);
  // le pack s'est vidé (chantiers rangés) : retour à « Tout »
  if (!L.length && CC.pack) return choisirPack(0);
  const T = L.map(s => tuileChantier(s).el);
  // le petit panneau du suivi, dans « En direct » seulement
  if (T.some((x, i) => l.children[i] !== x) || l.children.length !== T.length) {
    const premier = !l.children.length;
    l.replaceChildren(...T);
    placerPanneaux();
    if (premier) entreePanneaux();
  }
  const A = listeChantiers().filter(s => champChantier(s, 'fiche').etat === 'attend').length;
  $('#dicmur .diccht>span').textContent = (L.length ? nb(L.length) + (L.length > 1 ? ' chantiers' : ' chantier') : 'Aucun chantier en cours') + (A ? ' · ' + nb(A) + (A > 1 ? ' t’attendent' : ' t’attend') : '');
  majPacks();
  for (const s of L) dansChantier(s, () => majTuile(s));
  majSuivi();
}
const ETATS_CC = { attend: 'T’attend', enligne: 'Validé', fini: 'Terminé', pause: 'En pause', encours: 'En cours' };
// un chantier fini, vérifié et en ligne (`--en-ligne`) : « Validé », et quand (l'heure, ou le jour si c'est plus vieux)
function valideLe(f) {
  const d = new Date(f.heure);
  return 'Validé ' + (d.toDateString() === new Date().toDateString() ? 'à ' + d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0') : 'le ' + d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }));
}
// le temps de travail d'un chantier : la somme de toutes ses conversations (même titre, rangées comprises), et ce qui court depuis le dernier envoi
function travailDe(f) {
  let t = 0;
  for (const s of CC.tous.keys()) {
    const g = champChantier(s, 'fiche'),
      d = (Date.now() - Date.parse(g.heure)) / 1000;
    if (memeTitre(g) !== memeTitre(f) || !(g.sec >= 0)) continue;
    t += g.sec + (!g.range && (g.etat === 'encours' || g.etat === 'pense') && d > 0 && d <= 600 ? d : 0);
  }
  return t;
}
function dureeTravail(t) {
  const m = Math.round(t / 60);
  return !t ? '' : m < 1 ? '1 min' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
}
function majTuile(s) {
  const e = CC.tous.get(s),
    t = tuileChantier(s),
    f = CH.fiche,
    k = CH.kVu,
    g = CH.G[k - 1],
    et = f.etat === 'attend' || FINIS.includes(f.etat) ? f.etat : ficheVieille(f) ? 'pause' : 'encours',
    vus = CH.G.slice(0, k),
    note = vus.filter(x => x.no).pop(),
    // sans 3D, la dernière photo reste ; avec, elle laisse la 3D revenir
    img = CH.P.length ? (g && g.img && performance.now() - CH.tImg < 6000 ? g.img : '') : vus.reduce((x, y) => y.img || x, ''),
    mettre = (n, x) => n.textContent !== x && (n.textContent = x);
  t.el.style.setProperty('--c', couleurDe(f.titre || 'Chantier'));
  t.el.dataset.etat = CH.reseau === 'horsligne' ? 'pause' : et;
  const panne = enPanne(f);
  t.el.toggleAttribute('data-panne', panne);
  mettre(t.n.children[0], panne ? 'Réparation en cours' : CH.reseau === 'horsligne' ? 'Reconnexion' : et === 'encours' ? rythmeChantier(s) : et === 'enligne' ? valideLe(f) : ETATS_CC[et]);
  // une tâche d'un chantier (chantier.py --tache) : son nom en gras, le chantier au-dessus
  const projet = projetDe(f.titre);
  mettre(t.n.children[1], projet ? f.titre.slice(projet.length + 3) : f.titre || 'Chantier');
  if (projet) t.n.children[1].dataset.projet = projet;
  mettre(t.n.children[2], et === 'attend' ? f.pense : (et === 'encours' && f.pense) || (note && note.no) || (g && g.ph) || (CH.G.length || FINIS.includes(et) ? '' : 'Le travail commence…'));
  const tr = travailDe(f);
  mettre(t.n.children[3], dureeTravail(tr));
  mettre(t.n.children[4], resteEnDirect(f));
  // celui qui a le plus travaillé ressort
  t.n.children[3].classList.toggle('plus', tr > 0 && listeChantiers().every(x => x === s || travailDe(champChantier(x, 'fiche')) < tr));
  t.ouvrir.setAttribute('aria-label', 'Ouvrir ' + (f.titre || 'ce chantier') + ', ' + ETATS_CC[et]);
  if (img && t.im._s !== img) t.im.src = t.im._s = img;
  t.im.hidden = !img;
  t.toile.hidden = !CH.P.length;
  t.el.classList.toggle('sans', !img && !CH.P.length);
  const nue = panneauxNus().includes(memeTitre(f));
  if (nue !== t.el.classList.contains('nue')) {
    t.el.classList.toggle('nue', nue);
    if (t.el.isConnected && !CC.prise) placerPanneaux();
  }
  e.bouge = performance.now();
}
// le milieu de la carte, entre le titre et le code
function placeTuile() {
  const c = toileChantier(),
    w = c.clientWidth,
    h = c.clientHeight,
    // un panneau bas et large met le visuel à part, à côté du texte
    nue = c.parentNode.classList.contains('nue'),
    seul = nue || getComputedStyle(c).width !== getComputedStyle(c.parentNode).width,
    haut = seul ? 0 : Math.min(60, h * 0.3),
    bas = seul ? 0 : Math.min(70, h * 0.3);
  return (CH.libre = h > 90 ? { x: w / 2, y: (h + haut - bas) / 2, w, h: h - haut - bas } : null);
}
// une image du mur : 30 par seconde et par carte au plus, et seulement ce qui bouge et se voit
function boucleCentre(now) {
  for (const s of listeVue()) {
    const e = CC.tous.get(s),
      t = e.tuile;
    if (!t || !t.vue || now - t.peint < 30) continue;
    const G = champChantier(s, 'G'),
      f = champChantier(s, 'fiche'),
      actif = !FINIS.includes(f.etat) && !ficheVieille(f),
      suite = champChantier(s, 'kVu') < G.length || champChantier(s, 'anim').length > 0;
    if (!suite && !(champChantier(s, 'P').length && actif) && now - (e.bouge || 0) > 4000) continue;
    t.peint = now;
    dansChantier(s, () => {
      const tourne = DI.tourne;
      DI.tourne = tourne && actif;
      boucleChantier(now);
      DI.tourne = tourne;
    });
  }
}
const listeVue = () => ($('#dicc') ? [...$('#dicc').children].map(el => [...CC.tous].find(([, e]) => e.tuile && e.tuile.el === el)).filter(Boolean).map(x => x[0]) : []);
// un panneau se touche (il s'ouvre) ou se glisse : il reste là où on le lâche (28/12), dans ce pack et ce sens du téléphone
function glisserCarteChantier(b, el) {
  let g = null;
  b.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, pris: false };
  });
  b.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (!g.pris) {
      if (Math.hypot(dx, dy) < 9) return;
      g.pris = CC.prise = true;
      try {
        b.setPointerCapture(e.pointerId);
      } catch (_) {}
      el.classList.add('tenue');
    }
    el.style.transform = `translate(${dx}px,${dy}px) scale(1.04)`;
  });
  const fin = e => {
    if (!g || e.pointerId !== g.id) return;
    const pris = g.pris;
    g = null;
    if (!pris) return;
    CC.prise = null;
    const l = $('#dicc'),
      m = new DOMMatrix(getComputedStyle(el).transform),
      w = el.offsetWidth,
      h = el.offsetHeight,
      x = Math.max(0, Math.min(l.clientWidth - w, el.offsetLeft + m.e)),
      y = Math.max(0, Math.min(l.clientHeight - h, el.offsetTop + m.f));
    el.classList.remove('tenue');
    el.style.transform = '';
    if (e.type === 'pointerup') {
      garderTaille(el, { x: x / l.clientWidth, y: y / l.clientHeight, w: w / l.clientWidth, v: h / l.clientHeight });
      placerPanneaux();
    }
    // le toucher qui finit un glissé n'ouvre pas le panneau
    el.dataset.glisse = performance.now();
  };
  b.addEventListener('pointerup', fin);
  b.addEventListener('pointercancel', fin);
}
// d'office : à gauche, à droite, à gauche… ; de chaque côté, les panneaux se partagent la hauteur
function placerPanneaux() {
  const L = [...$('#dicc').children],
    moitie = Math.ceil(L.length / 2),
    C = [[], []],
    ou = {};
  // les cartes d'un même chantier se suivent, du même côté tant qu'il y a la place (28/12, « au final, tout est lié »)
  for (const el of L) {
    const t = champChantier(sessionDe(el), 'fiche').titre || '',
      p = projetDe(t) || t,
      c = p in ou && C[ou[p]].length < moitie ? ou[p] : +(C[0].length > C[1].length);
    ou[p] = c;
    C[c].push(el);
  }
  L.forEach(el => {
    const i = +C[1].includes(el),
      n = C[i].length,
      h = 6 / n,
      k = C[i].indexOf(el);
    el.style.gridArea = `${1 + k * h} / ${i ? 3 : 1} / span ${h}`;
    el.dataset.cote = i ? 'd' : 'g';
    poserTaille(el, n);
    poserLibre(el);
  });
}
// ---------------------------------------------------------------- la taille d'un panneau (27/12) : son coin, côté cerveau, se tire. Elle est
// gardée par chantier, à part dans un pack et téléphone debout. l : sa largeur (1 = celle prévue) ; h : la part de sa place en hauteur.
const TAILLES = { cle: 'centre.tailles' };
function taillesGardees() {
  try {
    return JSON.parse(localStorage.getItem(TAILLES.cle)) || {};
  } catch (_) {
    return {};
  }
}
function garderTaille(el, t) {
  const T = taillesGardees(),
    k = cleTaille(sessionDe(el));
  T[k] = { ...T[k], ...t };
  try {
    localStorage.setItem(TAILLES.cle, JSON.stringify(T));
  } catch (_) {}
}
// déplacé à la main : sa place à lui, hors de la grille ; la case d'où il vient reste vide, les autres ne bougent pas
function poserLibre(el) {
  const t = el._t,
    S = el.style,
    libre = t.x !== undefined;
  el.classList.toggle('libre', libre);
  S.left = S.top = '';
  if (!libre) return;
  const l = $('#dicc'),
    w = t.w * l.clientWidth,
    h = t.v * l.clientHeight;
  S.gridArea = 'auto';
  S.width = w + 'px';
  S.height = h + 'px';
  S.left = Math.max(0, Math.min(l.clientWidth - w, t.x * l.clientWidth)) + 'px';
  S.top = Math.max(0, Math.min(l.clientHeight - h, t.y * l.clientHeight)) + 'px';
  el.dataset.cote = t.x + t.w / 2 < 0.5 ? 'g' : 'd';
  if (innerHeight < innerWidth) el.dataset.n = h > 235 ? 1 : h > 140 ? 2 : 3;
}
const cleTaille = s => (CC.pack ? 'p' : 't') + (innerHeight > innerWidth ? 'd ' : 'c ') + (s ? champChantier(s, 'fiche').titre || s: '');
const sessionDe = el => ([...CC.tous].find(([, e]) => e.tuile && e.tuile.el === el) || [])[0];
function poserTaille(el, n) {
  const debout = innerHeight > innerWidth,
    s = sessionDe(el),
    garde = taillesGardees()[cleTaille(s)],
    // seul de son côté, il reste petit d'office : la place va au cerveau ou à la maquette
    t = { ...(!s && (debout || n === 1) ? { l: debout ? 1 : 0.94, h: Math.min(1, (debout ? 0.36 : 0.56) * n) } : n === 1 && !debout ? { l: 0.94, h: 0.48 } : { l: 1, h: 1 }), ...garde },
    haut = (($('#dicc').clientHeight - 20) / n) * t.h;
  el._n = n;
  el._t = t;
  el.style.width = t.l === 1 ? '' : `calc(var(--pan)*${t.l.toFixed(3)})`;
  el.style.height = t.h === 1 ? '' : `calc(${(t.h * 100).toFixed(1)}% - 8px)`;
  // l'image seule, sans taille choisie au doigt : la fenêtre prend la forme de l'image, la plus grande possible ; ni bandes vides ni morceau coupé
  const im = el.querySelector(':scope>img'),
    r = im && !im.hidden && im.naturalWidth ? im.naturalWidth / im.naturalHeight : 0,
    seule = el.classList.contains('nue') && !garde && r > 0;
  if (seule) {
    const pan = parseFloat(getComputedStyle($('#dicc')).gridTemplateColumns),
      H = debout ? Math.min(168, ($('#dicc').clientHeight - 20) / n - 8) : ($('#dicc').clientHeight - 20) / n - 8,
      // debout, une image large peut dépasser sa colonne ; une image haute garde toute la place, son bas dépasse un peu
      W = debout ? innerWidth * 0.44 : pan,
      w = Math.max(debout ? pan : 84, Math.min(W, H * r));
    el.style.width = Math.round(w) + 'px';
    el.style.height = Math.round(Math.max(72, Math.min(H, w / r))) + 'px';
  }
  // petit : l'image à gauche, le texte à droite ; grand : le texte par-dessus l'image
  el.dataset.n = debout ? n : haut > 235 ? 1 : haut > 140 ? 2 : 3;
  SPH.large = null;
}
function taillerPanneau(coin, el, s) {
  let g = null;
  coin.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    e.stopPropagation();
    coin.setPointerCapture(e.pointerId);
    CC.prise = true;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, w: el.offsetWidth, h: el.offsetHeight, t: el._t, place: ($('#dicc').clientHeight - 20) / el._n };
    el.classList.add('taille');
  });
  coin.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const l = $('#dicc'),
      gauche = el.dataset.cote === 'g',
      libre = el.classList.contains('libre'),
      w = Math.max(104, Math.min(innerWidth * 0.42, g.w + (e.clientX - g.x) * (gauche ? 1 : -1)));
    if (libre) {
      // son coin suit le doigt ; le bord d'en face ne bouge pas
      const h = Math.max(84, Math.min(l.clientHeight - g.t.y * l.clientHeight, g.h + e.clientY - g.y));
      garderTaille(el, { w: w / l.clientWidth, v: h / l.clientHeight, x: gauche ? g.t.x : g.t.x + (g.w - w) / l.clientWidth });
    } else {
      // il est centré dans sa place : tirer d'un point en bas l'agrandit de deux
      const h = Math.max(84, Math.min(g.place - 8, g.h + (e.clientY - g.y) * 2));
      garderTaille(el, { l: w / parseFloat(getComputedStyle(l).gridTemplateColumns), h: Math.min(1, (h + 8) / g.place) });
    }
    poserTaille(el, el._n);
    if (libre) {
      poserLibre(el);
      el.dataset.cote = gauche ? 'g' : 'd';
    }
  });
  const fin = e => {
    if (!g || e.pointerId !== g.id) return;
    g = null;
    CC.prise = null;
    el.classList.remove('taille');
  };
  coin.addEventListener('pointerup', fin);
  coin.addEventListener('pointercancel', fin);
}
// téléphone tourné : chaque sens a ses tailles
addEventListener('resize', () => $('#dicc') && placerPanneaux());
