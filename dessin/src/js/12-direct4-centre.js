// ---------------------------------------------------------------- le centre de contrôle du Direct (26/12, son croquis validé) : tous les chantiers
// en même temps, chacun avec son visuel (sa 3D qui se construit, ou la photo de sa page), son code et où il en est ; en toucher un l'ouvre
// en grand (la vue de 12-direct2-chantier.js), « Tout voir » revient. La poignée change l'ordre ; à partir de trois, la liste défile.
// Un seul CH (12-direct2-chantier.js) : chaque chantier a son état, rangé dans CC.tous, et entrerChantier() le met en place. Un seul contexte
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
  cle: 'atelier.direct.ordre',
  max: 6
};
const CLES_CH = ['fiche', 'lu', 'G', 'P', 'vivant', 'blocs', 'anim', 'k', 'kVu', 'mode', 'auto', 'sol', 'boite', 'neuf', 'cours', 'gVu', 'tImg', 'parts', 'scenes', 'scene', 'joue', 'ecrit', 'racine', 'tris', 'cadre', 'suit', 'ox', 'oy', 'libre', 'tPrec'];
const FINIS = ['fini', 'enligne'];
function chantierNeuf(f) {
  return {
    fiche: f, lu: 0, G: [], P: [], vivant: new Map(), blocs: [], anim: [], k: 0, kVu: 0, mode: 'direct', auto: true, sol: null, boite: null,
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
  const e = CC.tous.get(f.session);
  if (!e) return void CC.tous.set(f.session, chantierNeuf(f));
  if (String(f.heure) < String(champChantier(f.session, 'fiche').heure)) return;
  e.fiche = f;
  if (CC.ici === f.session) CH.fiche = f;
}
function ordreGarde() {
  try {
    return JSON.parse(localStorage.getItem(CC.cle)) || [];
  } catch (_) {
    return [];
  }
}
// les chantiers montrés : ceux des dernières 24 heures (et toujours le dernier), le plus récent d'abord, sauf ceux qu'on a rangés à la main
function listeChantiers() {
  const F = [...CC.tous.keys()].map(s => champChantier(s, 'fiche')).sort((a, b) => (a.heure < b.heure ? 1 : -1)),
    L = F.filter((f, i) => !i || Date.now() - Date.parse(f.heure) < 864e5).slice(0, CC.max).map(f => f.session),
    O = ordreGarde(),
    r = s => (O.includes(s) ? O.indexOf(s) : -1);
  return L.sort((a, b) => r(a) - r(b) || (a < b ? 1 : -1));
}
const chantiersFinis = () => listeChantiers().every(s => FINIS.includes(champChantier(s, 'fiche').etat) && champChantier(s, 'kVu') >= champChantier(s, 'G').length);
// ---------------------------------------------------------------- relire
async function lireChantiers() {
  const f = await CH.src.fiche();
  CH.reseau = 'ok';
  if (!f || !f.session) return;
  const sig = [f.session, f.heure, f.n, f.etat].join();
  if (sig !== CC.derniere) {
    // quelque chose a bougé : les fiches des autres, seulement celles qui ont changé (une minute de marge entre les horloges)
    const L = CH.src.fiches ? await CH.src.fiches(CC.depuis).catch(() => []) : [];
    for (const x of [...(Array.isArray(L) ? L : []), f]) garderFiche(x);
    CC.derniere = sig;
    CC.depuis = new Date(Date.parse(f.heure) - 60000).toISOString();
    // le chantier passe devant l'ancien Direct tant qu'il est le plus récent
    const passe = !DI.data || String(f.heure) >= String(DI.data.heure || '');
    if (!CC.ici) entrerChantier(f.session);
    if (passe !== CH.on) basculerChantier(passe);
  }
  disposerCentre();
  if (!CH.on) return;
  // celui qu'on regarde d'abord ; sur le mur, tous
  await Promise.all((CC.on ? listeChantiers() : [CC.ici]).map(lireLots));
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
      T.push(await ouvrirLot(l.d));
    }
    if (!T.length) break;
    dansChantier(s, () => {
      for (const G of T) for (const g of G) ajouterGroupe(g);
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
    s = L.length < 2 ? L[0] : L.includes(CC.seul) ? CC.seul : null,
    mur = !s && CH.on;
  if (!p || !L.length) return;
  p.classList.toggle('plusieurs', L.length > 1);
  if (mur !== CC.on || (s && s !== CC.ici)) {
    CC.on = mur;
    p.classList.toggle('centre', mur);
    clearInterval(CH.frappe);
    clearInterval(CH.plume);
    if (s) {
      entrerChantier(s);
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
  if (mur) majMur(L);
}
// d'une carte au plein cadre, et retour : le navigateur fond l'une dans l'autre (sans lui, on y est tout de suite)
function allerChantier(s) {
  const e = CC.tous.get(s || CC.seul),
    c = e && e.tuile && e.tuile.el,
    faire = () => {
      CC.seul = s;
      disposerCentre();
      if (c) c.style.viewTransitionName = s ? '' : 'dichoisi';
      $('#direct .divue').style.viewTransitionName = s ? 'dichoisi' : '';
      if (c && !s) c.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      DI.dirty = true;
      boucleDirect(performance.now());
    };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return faire();
  if (c && s) c.style.viewTransitionName = 'dichoisi';
  document.startViewTransition(faire).finished.finally(() => {
    if (c) c.style.viewTransitionName = '';
    $('#direct .divue').style.viewTransitionName = '';
  });
}
function construireCentre() {
  const m = cree('div', 'dicentre'),
    h = cree('div', 'diccht'),
    l = cree('div', 'dicc'),
    pl = btnAcc('', () => pleinDirect(!DI.plein), ico('plein'), ico('reduire')),
    tout = btnAcc('dictout', () => allerChantier(null), ico('gauche'), cree('span', '', 'Tout voir'));
  m.id = 'dicmur';
  l.id = 'dicc';
  tout.id = 'dictout';
  pl.id = 'dicplein';
  pl.setAttribute('aria-label', 'Plein écran');
  h.append(cree('b', '', 'En direct'), cree('span', '', ''), pl);
  m.append(h, l);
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
function tuileChantier(s) {
  const e = CC.tous.get(s);
  if (e.tuile) return e.tuile;
  const el = cree('section', 'diccarte'),
    toile = cree('canvas'),
    im = cree('img'),
    n = cree('div', 'diccn'),
    c = cree('div', 'dicck'),
    ouvrir = btnAcc('diccouvrir', () => allerChantier(s)),
    prise = btnAcc('diccprise', null, ico('poignee')),
    t = (e.tuile = { el, toile, im, n, c, ouvrir, vue: true, peint: 0, code: null, frappe: 0 });
  im.alt = '';
  im.hidden = c.hidden = true;
  n.append(cree('span', 'diccetat', ''), cree('b', '', ''), cree('p', '', ''));
  c.append(cree('b', '', ''), cree('pre', '', ''));
  prise.setAttribute('aria-label', 'Déplacer ce chantier');
  el.append(toile, im, n, c, ouvrir, prise);
  glisserCarteChantier(prise, el, s);
  CC.vues.observe(el);
  return t;
}
// les cartes, dans l'ordre, sans refaire celles qui sont déjà là
function majMur(L) {
  const l = $('#dicc');
  if (!l || CC.prise) return;
  const T = L.map(s => tuileChantier(s).el);
  if (T.some((x, i) => l.children[i] !== x) || l.children.length !== T.length) {
    // en haut de la liste, on y reste : le nouveau chantier se voit tout de suite
    const haut = l.scrollTop < 40 && l.scrollLeft < 40;
    l.replaceChildren(...T);
    if (haut) l.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }
  l.dataset.n = Math.min(3, L.length);
  const A = L.filter(s => champChantier(s, 'fiche').etat === 'attend').length;
  $('#dicmur .diccht>span').textContent = nb(L.length) + ' chantiers' + (A ? ' · ' + nb(A) + (A > 1 ? ' t’attendent' : ' t’attend') : '');
  for (const s of L) dansChantier(s, () => majTuile(s));
}
const ETATS_CC = { attend: 'Attend ta réponse', enligne: 'En ligne', fini: 'Terminé', pause: 'En pause', encours: 'En cours' };
function majTuile(s) {
  const e = CC.tous.get(s),
    t = tuileChantier(s),
    f = CH.fiche,
    k = CH.kVu,
    g = CH.G[k - 1],
    et = f.etat === 'attend' || FINIS.includes(f.etat) ? f.etat : ficheVieille(f) ? 'pause' : 'encours',
    vus = CH.G.slice(0, k),
    note = vus.filter(x => x.no).pop(),
    code = vus.filter(x => x.a).pop(),
    // sans 3D, la dernière photo reste ; avec, elle laisse la 3D revenir
    img = CH.P.length ? (g && g.img && performance.now() - CH.tImg < 6000 ? g.img : '') : vus.reduce((x, y) => y.img || x, ''),
    mettre = (n, x) => n.textContent !== x && (n.textContent = x);
  t.el.dataset.etat = CH.reseau === 'horsligne' ? 'pause' : et;
  mettre(t.n.children[0], CH.reseau === 'horsligne' ? 'Hors ligne' : ETATS_CC[et]);
  mettre(t.n.children[1], f.titre || 'Chantier');
  mettre(t.n.children[2], et === 'attend' ? f.pense : (et === 'encours' && f.pense) || (note && note.no) || (g && g.ph) || (k ? '' : 'Le travail commence…'));
  t.ouvrir.setAttribute('aria-label', 'Ouvrir ' + (f.titre || 'ce chantier') + ', ' + ETATS_CC[et]);
  if (img && t.im.src !== img) t.im.src = img;
  t.im.hidden = !img;
  t.toile.hidden = !CH.P.length;
  t.c.hidden = !code;
  t.el.classList.toggle('sans', !img && !CH.P.length);
  if (code && t.code !== code) {
    t.code = code;
    clearInterval(t.frappe);
    const a = code.a,
      x = (a.x || a.m || '').replace(/^/gm, a.d ? '' : a.x ? '+ ' : '− '),
      p = t.c.lastChild;
    mettre(t.c.firstChild, a.s);
    p.classList.toggle('ote', !a.x);
    if (Date.now() - Date.parse(code.t) > 30000 || matchMedia('(prefers-reduced-motion: reduce)').matches) p.textContent = x;
    else {
      // il s'écrit sous les yeux, en 4 secondes au plus
      let n = 0;
      t.frappe = setInterval(() => {
        n += Math.max(2, Math.ceil(x.length / 80));
        p.textContent = x.slice(0, n);
        p.scrollTop = p.scrollHeight;
        if (n >= x.length) clearInterval(t.frappe);
      }, 50);
    }
    p.scrollTop = p.scrollHeight;
  }
  e.bouge = performance.now();
}
// le milieu de la carte, entre le titre et le code
function placeTuile() {
  const c = toileChantier(),
    w = c.clientWidth,
    h = c.clientHeight,
    haut = 40,
    bas = 70;
  return (CH.libre = h > 200 ? { x: w / 2, y: (h + haut - bas) / 2, w, h: h - haut - bas } : null);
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
    if (!suite && !(champChantier(s, 'P').length && (actif || champChantier(s, 'scenes').size)) && now - (e.bouge || 0) > 4000) continue;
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
// la poignée : la carte suit le doigt, les autres lui font la place ; l'ordre est gardé
function glisserCarteChantier(b, el, s) {
  let g = null;
  const couche = () => getComputedStyle($('#dicc')).flexDirection === 'row',
    fin = e => {
      if (!g || e.pointerId !== g.id) return;
      g = CC.prise = null;
      el.classList.remove('tenue');
      el.style.transform = '';
      try {
        localStorage.setItem(CC.cle, JSON.stringify(listeVue()));
      } catch (_) {}
    };
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
    g = CC.prise = { id: e.pointerId, x: e.clientX, y: e.clientY };
    el.classList.add('tenue');
  });
  b.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const l = couche(),
      cle = l ? 'offsetLeft' : 'offsetTop';
    let d = l ? e.clientX - g.x : e.clientY - g.y;
    const autre = d > 0 ? el.nextElementSibling : el.previousElementSibling;
    if (autre && Math.abs(d) > Math.abs(autre[cle] - el[cle]) / 2 + 10) {
      const avant = [el[cle], autre[cle]];
      // c'est l'autre qui change de place : déplacer la carte tenue ferait perdre le doigt
      if (d > 0) el.before(autre);
      else el.after(autre);
      const saut = el[cle] - avant[0];
      if (l) g.x += saut;
      else g.y += saut;
      d -= saut;
      const v = avant[1] - autre[cle];
      autre.animate([{ transform: `translate${l ? 'X' : 'Y'}(${v}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
      try {
        b.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
    el.style.transform = `translate${l ? 'X' : 'Y'}(${d}px) scale(1.02)`;
  });
  b.addEventListener('pointerup', fin);
  b.addEventListener('pointercancel', fin);
}
