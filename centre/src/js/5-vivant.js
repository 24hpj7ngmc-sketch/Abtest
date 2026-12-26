// Ce qui vit dans un chantier (26/12, sa demande) : le code tapé lettre par lettre, sans s'arrêter tant qu'il en reste, et le petit film de la page.
// Le code arrive par blocs (à chaque enregistrement) : ils font la queue ici, et la frappe accélère s'ils s'accumulent. Elle s'étale sur 50 s
// au plus : le texte commence dès qu'il arrive, et l'écran reste vivant pendant que Claude prépare la suite.
// entre deux blocs, ce que fait un chantier en cours : il écrit, ou il réfléchit, et depuis quand
function rythmeChantier(s) {
  const e = CC.tous.get(s),
    y = e.plume,
    G = champChantier(s, 'G'),
    d = G.length ? Math.max(0, (Date.now() - Date.parse(G[G.length - 1].t)) / 1000) : 0;
  if (y && (y.file.length || (y.g && y.n < y.g.tx.length))) return 'Écrit le code';
  return d < 8 ? 'En cours' : 'Réfléchit ' + (d < 60 ? Math.round(d) + ' s' : Math.round(d / 60) + ' min');
}
function plumeChantier(s, now) {
  const e = CC.tous.get(s),
    y = e.plume || (e.plume = { lu: 0, file: [], g: null, n: 0, t: now }),
    G = champChantier(s, 'G'),
    calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (; y.lu < G.length; y.lu++) {
    const g = G[y.lu];
    if (!g.a) continue;
    g.tx = g.a.x ? (g.a.d ? g.a.x : g.a.x.replace(/^/gm, '+ ')) : (g.a.m || '').replace(/^/gm, '− ');
    if (!calme && Date.now() - Date.parse(g.t) < 60000) y.file.push(g);
    else {
      // ce qui a été écrit avant qu'on arrive est montré entier
      y.g = g;
      y.n = g.tx.length;
      y.file = [];
    }
  }
  const dt = Math.min(0.25, (now - y.t) / 1000);
  y.t = now;
  if (y.file.length && (!y.g || y.n >= y.g.tx.length)) {
    y.g = y.file.shift();
    y.n = 0;
  }
  if (y.g && y.n < y.g.tx.length) y.n = Math.min(y.g.tx.length, y.n + dt * Math.max(30, (y.file.reduce((a, g) => a + g.tx.length, 0) + y.g.tx.length - y.n) / (FINIS.includes(champChantier(s, 'fiche').etat) ? 10 : 50)));
  return y;
}
// recopie dans la fenêtre les lettres nouvelles seulement
function taperDans(pre, y, avecOte) {
  const g = y.g,
    n = Math.floor(y.n),
    a = g.a;
  if (pre._g !== g || pre._n > n) {
    pre._g = g;
    pre._n = 0;
    pre.textContent = '';
    if (avecOte && a.m && a.x) pre.appendChild(cree('del', '', a.m.replace(/^/gm, '− ')));
    pre._t = document.createTextNode('');
    pre.appendChild(cree(a.d ? 'span' : a.x ? 'ins' : 'del')).appendChild(pre._t);
  }
  if (n > pre._n) {
    pre._t.appendData(g.tx.slice(pre._n, n));
    pre._n = n;
    pre.scrollTop = pre.scrollHeight;
  }
  pre.classList.toggle('tape', n < g.tx.length);
}
// le film d'une étape : ses images à la suite, aller puis retour. Il n'est ouvert que dans le chantier qu'on regarde, et refermé en le quittant :
// des films gardés pour tous les chantiers remplissaient la mémoire de l'iPhone, qui figeait puis fermait l'appli (26/12)
function garderFilm(g, L, pas) {
  CH.G.forEach(fermerFilm);
  for (const x of CH.G) x.brut = null;
  g.brut = L;
  g.pas = Math.max(40, +pas || 120);
}
function fermerFilm(g) {
  if (g.film) g.film.forEach(u => URL.revokeObjectURL(u));
  if (g.vues) for (const v of g.vues) v.src = '';
  g.film = g.vues = null;
}
function ouvrirFilm(g) {
  // une image illisible : pas de film, la photo reste
  try {
    g.film = g.brut.filter(u => String(u).startsWith('data:image/')).map(u => URL.createObjectURL(new Blob([octetsB64(u.split(',')[1])], { type: 'image/jpeg' })));
    g.vues = g.film.map(u => Object.assign(new Image(), { src: u }));
  } catch (_) {
    g.film = g.brut = null;
  }
}
// les vieilles photos s'en vont (les deux dernières restent, et celles d'une question)
function allegerPhotos() {
  const I = CH.G.filter(g => g.img && !g.dem);
  for (const g of I.slice(0, -2)) g.img = '';
}
function imageFilm(g, now) {
  const N = g.film.length,
    i = Math.floor(now / g.pas) % Math.max(1, 2 * N - 2);
  return g.film[i < N ? i : 2 * N - 2 - i];
}
function filmerDans(im, s, now) {
  if (im.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = champChantier(s, 'G').slice(0, champChantier(s, 'kVu')).filter(x => x.img).pop();
  if (g && g.brut && !g.film) ouvrirFilm(g);
  if (!g || !g.film || g.film.length < 2 || !g.vues.every(v => v.complete)) return;
  const u = imageFilm(g, now);
  if (im.src !== u) im.src = u;
}
// la page photographiée se met dans l'espace que le code et le texte laissent libre : rien ne la cache
function rangerImage() {
  const z = CH.P.length ? null : placeLibre(),
    cle = z ? [z.x - z.w / 2 + 6, z.y - z.h / 2 + 4, z.w - 12, z.h - 8].map(Math.round).join() : '';
  for (const s of ['#dichimg', '#diattente']) {
    const e = $(s);
    if (e._place === cle) continue;
    e._place = cle;
    const [x, y, w, h] = cle.split(',');
    Object.assign(e.style, cle ? { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', right: 'auto', bottom: 'auto' } : { left: '', top: '', width: '', height: '', right: '', bottom: '' });
  }
}
let filmDe = null;
function vivreChantiers(now) {
  // on a changé de chantier, ou on est revenu à l'accueil : les films des autres se ferment
  const vu = CC.on ? null : CC.ici;
  if (vu !== filmDe) {
    filmDe = vu;
    for (const s of CC.tous.keys()) if (s !== vu) champChantier(s, 'G').forEach(fermerFilm);
  }
  if (!CC.on) {
    if (!CC.ici) return;
    if (CH.mode === 'direct') {
      const y = plumeChantier(CC.ici, now),
        e = $('#dicode');
      if (y.g && e) {
        if (e.lastChild._g !== y.g) CH.codeVu = undefined;
        taperDans(e.lastChild, y, true);
        if (e.firstChild.textContent !== y.g.a.s) e.firstChild.textContent = y.g.a.s;
      }
    }
    if ($('#dichimg')) {
      filmerDans($('#dichimg'), CC.ici, now);
      rangerImage();
    }
    return;
  }
  for (const s of listeVue()) {
    const t = CC.tous.get(s).tuile;
    if (!t || !t.vue) continue;
    const y = plumeChantier(s, now);
    t.c.hidden = !y.g;
    if (y.g) {
      if (t.c.firstChild.textContent !== y.g.a.s) t.c.firstChild.textContent = y.g.a.s;
      taperDans(t.c.lastChild, y, false);
    }
  }
}
