// Ce que l'Atelier et Planche ont en commun : ces fonctions étaient écrites deux fois. fabriquer.py met ce fichier dans les deux pages.
// un bouton (ou un lien quand on donne href) avec ses enfants (icônes, textes)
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
// un bouton de feuille avec son icône au trait (12-icones.js) devant le texte (03/12, étape 3 : plus d'émoji)
function boutonIc(ic, txt, on, fn, cls) {
  const b = bouton('', on, fn, cls);
  b.append(ico(ic), cree('span', 'mmtx', txt));
  return b;
}
// le clavier du téléphone cache le bas de l'écran : la feuille monte juste au-dessus (visualViewport), et rétrécit s'il le faut
function caleClavier() {
  const v = window.visualViewport,
    f = $('#mmfeuille');
  const bas = v && !$('#mmenu').hidden ? Math.max(0, Math.round(window.innerHeight - v.offsetTop - v.height)) : 0;
  f.style.bottom = bas > 1 ? bas + 'px' : '';
  f.style.maxHeight = bas > 1 ? Math.round(v.height * 0.9) + 'px' : '';
}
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
// ranger une liste d'objets selon l'ordre gardé (les nouveaux à la fin, dans leur ordre de départ) ; id(x) : la clé de chacun
function selonOrdre(L, ordre, id) {
  const rang = x => {
    const i = (ordre || []).indexOf(id(x));
    return i < 0 ? 1e6 : i;
  };
  return L.map((x, i) => [x, i]).sort((a, b) => rang(a[0]) - rang(b[0]) || a[1] - b[1]).map(a => a[0]);
}
// la ligne d'une section en mode rangement : sa tuile, son nom, (pour une collection) l'œil, puis la poignée ; o.extra : d'autres boutons
// avant l'œil (les tuiles de la page 3D : renommer, supprimer) ; o.fixe : une ligne qui ne se déplace pas (« Récemment »)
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
// « il y a 2 h », « hier », « 28 nov. » (et l'année si ce n'est pas celle-ci)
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
// le sens d'un geste qui commence : 'h' (de côté), 'b' (vers le bas), 'v' (vers le haut), '' (pas encore décidé)
function sensGeste(dx, dy) {
  const ax = Math.abs(dx),
    ay = Math.abs(dy);
  if (ax > ay) return ax >= 8 ? 'h' : '';
  return ay >= 6 ? (dy > 0 ? 'b' : 'v') : '';
}
