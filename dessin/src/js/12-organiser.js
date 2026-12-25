// Organiser (demandé par Frédéric le 03/12 : « de trier à notre guise les catégories ») : « Organiser », à droite des titres Projets et
// Collections de l'accueil, fait passer leurs lignes en mode rangement : une poignée ≡ pour les glisser dans l'ordre voulu, et un œil
// pour cacher ou montrer une collection ; « Terminé » en sort. Dans la liste d'une île ou d'un projet, le tri « Mon ordre » montre les
// catégories du catalogue (Héros, Bâtiments…), chacune se replie, et « Organiser » (dans la barre de la liste) range leur ordre.
// Le glisser marche au doigt (Pointer Events, la poignée en touch-action: none) et fait défiler la page quand on approche du bord.
// Tout reste sur ce téléphone : localStorage « atelier.ordre » = { p: [lignes de Projets], c: [collections], cache: [collections
// cachées], g: { <île ou p:projet>: [catégories] }, plie: { <île ou p:projet>: [catégories repliées] } }.
const ORDRE = (() => {
  let d = {};
  try {
    d = JSON.parse(localStorage.getItem('atelier.ordre') || '{}') || {};
  } catch (_) {}
  return Object.assign({ p: [], c: [], cache: [], g: {}, plie: {} }, d);
})();
function sauverOrdre() {
  try {
    localStorage.setItem('atelier.ordre', JSON.stringify(ORDRE));
  } catch (_) {}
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
// glisser les lignes d'une boîte par leur poignée ; fini(ids) reçoit le nouvel ordre
function rangeable(box, fini) {
  box.addEventListener('pointerdown', e => {
    const h = e.target.closest('.apoignee');
    if (!h || !box.contains(h)) return;
    const row = h.closest('[data-o]');
    if (!row || row.parentNode !== box) return;
    e.preventDefault();
    row.classList.add('tire');
    const defileur = box.closest('.apanneau,#p3defile');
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
    // près du haut ou du bas de la page : elle défile toute seule, la ligne suit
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
    // les mouvements sont écoutés sur toute la fenêtre : la ligne change de place dans la page pendant qu'on glisse (le doigt peut alors
    // se trouver au-dessus d'une autre ligne)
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
// le bouton à droite d'un titre de section : « Organiser », ou « Terminé » quand on range cette section
function boutonOrganiser(quoi) {
  const on = ACC.org === quoi;
  const b = btnAcc(
    'aorgbtn' + (on ? ' actif' : ''),
    () => {
      ACC.org = on ? '' : quoi;
      rafraichirAcc();
    },
    cree('span', '', on ? 'Terminé' : 'Organiser')
  );
  b.dataset.org = quoi;
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  return b;
}

// ---------------------------------------------------------------- les catégories de la liste (tri « Mon ordre »)
// le nom montré d'une catégorie (dans l'île ou le projet ctx) : celui donné sur ce téléphone (12-volet.js), sinon celui du catalogue
function nomCategorie(g, ctx) {
  const c = infoCat(g, ctx || PAGE);
  if (c.cree || c.renomme) return c.nom;
  return /^Propositions/.test(g) ? 'Mes créations' : /^Inspiration/.test(g) ? 'Suggestions de Claude' : g || 'Autres';
}
// la catégorie d'une chose de la liste, dans l'île ou le projet ctx : celle choisie sur ce téléphone (« Changer de catégorie… »,
// 12-volet.js), sinon celle de départ du modèle (categorieBase, 11-ranger.js : son groupe du catalogue, ou son champ « categorie »),
// l'île d'un modèle d'une autre île, Dessins 2D, Scènes
function categorieDe(e, ctx) {
  const m = categorieChoisie(e.r, ctx || PAGE);
  if (m) return m;
  // une fiche en attente (étape 5, 12-nouveau.js) : la catégorie choisie à sa création
  if (e.f) return categorieFiche(e.f, ctx || PAGE);
  // « Tout » (étape 5, 12-lots.js) : les catégories des trois îles réunies par leur nom court (« Héros »)
  if (ctx === TOUT && e.it) {
    const g = categorieCourte(categorieBase(e.it)).nom;
    return REUNIES[g] || g;
  }
  return e.d !== undefined ? 'Dessins 2D' : e.s ? 'Scènes' : e.it ? categorieBase(e.it) : PAGES_NOM[e.page] || e.page || '';
}
// la liste ouverte : son île, ou son projet
const ctxListe = () => (ACC.filtre.startsWith('p:') ? ACC.filtre : PAGE);
const estPlie = g => (ORDRE.plie[ctxListe()] || []).includes(g);
function basculerPli(g) {
  const k = ctxListe(),
    L = (ORDRE.plie[k] = ORDRE.plie[k] || []),
    i = L.indexOf(g);
  if (i >= 0) L.splice(i, 1);
  else L.push(g);
  sauverOrdre();
  remplirLignesAcc();
}
// les lignes groupées par catégorie, dans l'ordre rangé ; en mode rangement, les catégories seules (repliées) avec leur poignée
function lignesParCategorie(c, L) {
  const groupes = new Map();
  for (const e of L) {
    const g = categorieDe(e, ctxListe());
    if (!groupes.has(g)) groupes.set(g, []);
    groupes.get(g).push(e);
  }
  // l'ordre de départ : celui du catalogue
  const depart = ordreDepartCat();
  const noms = [...groupes.keys()].sort((a, b) => {
    const i = depart.indexOf(a),
      j = depart.indexOf(b);
    return (i < 0 ? 1e6 : i) - (j < 0 ? 1e6 : j);
  });
  const ordonnes = selonOrdre(noms, ORDRE.g[ctxListe()], g => g);
  const org = ACC.org === 'liste';
  const box = cree('div', 'acats');
  for (const g of ordonnes) {
    const n = groupes.get(g).length;
    if (org) {
      const t = cree('span', 'atuile');
      t.appendChild(ico('calques'));
      const l = ligneOrg({ id: g, titre: nomCategorie(g, ctxListe()) + ' (' + n + ')', tuile: t });
      box.appendChild(l);
      continue;
    }
    const plie = estPlie(g);
    const h = btnAcc('acat' + (plie ? ' plie' : ''), () => basculerPli(g), ico('bas', 'achevc'), cree('b', '', nomCategorie(g, ctxListe())), cree('span', 'anb', String(n)));
    h.dataset.g = g;
    h.setAttribute('aria-expanded', plie ? 'false' : 'true');
    box.appendChild(h);
    if (!plie) for (const e of groupes.get(g)) box.appendChild(ligneListe(e));
  }
  if (org)
    rangeable(box, ids => {
      ORDRE.g[ctxListe()] = ids;
      sauverOrdre();
    });
  c.appendChild(box);
}
