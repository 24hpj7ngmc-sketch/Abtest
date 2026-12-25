// Le Studio, étape 3 du chantier (07/12) : ce qui s'ajoute à l'éditeur de l'étape Modèle (12-studio2-modele.js).
// - les groupes assemblés : « Souder », « Creuser », « Garder le commun » (les booléens) : la première pièce du groupe est la base,
//   les autres la complètent, la creusent ou la coupent ; le résultat est calculé ici (un arbre de plans, comme csg.js) et écrit
//   tel quel dans le fichier du modèle (ses triangles), la création gardant les pièces d'origine sur sa ligne « .studio » ;
// - l'usure (0 à 100 % par pièce) : le pinceau du rail, ou la réglette de l'onglet Matière ;
// - « Pièces » : un modèle de l'Atelier (du jeu ou du dessinateur) posé comme une pièce (b.use dans le fichier écrit) ;
// - l'historique des versions d'une création (gardé dans le téléphone, à part du tableau).
// ---------------------------------------------------------------- les booléens
const OPS_STUDIO = [
  ['', 'Simple', 'Un groupe ordinaire : les pièces restent telles quelles.'],
  ['plus', 'Souder', 'Les pièces ne font plus qu’une : les faces cachées à l’intérieur sont enlevées.'],
  ['moins', 'Creuser', 'La première pièce est creusée par les autres.'],
  ['inter', 'Commun', 'Il ne reste que ce que la première pièce partage avec les autres.']
];
const CSG_STUDIO = (() => {
  const EPS = 1e-5,
    sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    plan = v => {
      // (le premier coin qui n'est pas aligné avec ses voisins)
      for (let i = 0; i < v.length; i++) {
        const a = v[i], b = v[(i + 1) % v.length], c = v[(i + 2) % v.length],
          u = sub(b, a), w = sub(c, a),
          n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
          l = Math.hypot(n[0], n[1], n[2]);
        if (l > 1e-10) return { n: [n[0] / l, n[1] / l, n[2] / l], w: dot(n, a) / l };
      }
      return null;
    },
    retourne = q => ({ v: q.v.slice().reverse(), t: q.t, p: { n: q.p.n.map(x => -x), w: -q.p.w } });
  // coupe le polygone q par le plan pl : devant, derrière, ou dans le plan (du même côté ou non)
  function couper(pl, q, cf, cb, f, b) {
    let tout = 0;
    const ty = [];
    for (const x of q.v) {
      const d = dot(pl.n, x) - pl.w,
        t = d < -EPS ? 2 : d > EPS ? 1 : 0;
      tout |= t;
      ty.push(t);
    }
    if (tout === 0) (dot(pl.n, q.p.n) > 0 ? cf : cb).push(q);
    else if (tout === 1) f.push(q);
    else if (tout === 2) b.push(q);
    else {
      const fv = [], bv = [];
      for (let i = 0; i < q.v.length; i++) {
        const j = (i + 1) % q.v.length, vi = q.v[i], vj = q.v[j];
        if (ty[i] !== 2) fv.push(vi);
        if (ty[i] !== 1) bv.push(vi);
        if ((ty[i] | ty[j]) === 3) {
          const k = (pl.w - dot(pl.n, vi)) / dot(pl.n, sub(vj, vi)),
            x = [vi[0] + (vj[0] - vi[0]) * k, vi[1] + (vj[1] - vi[1]) * k, vi[2] + (vj[2] - vi[2]) * k];
          fv.push(x);
          bv.push(x);
        }
      }
      if (fv.length >= 3) f.push({ v: fv, t: q.t, p: q.p });
      if (bv.length >= 3) b.push({ v: bv, t: q.t, p: q.p });
    }
  }
  const noeud = polys => {
    const n = { p: null, f: null, b: null, q: [] };
    if (polys && polys.length) batir(n, polys);
    return n;
  };
  function batir(n, polys) {
    if (!polys.length) return;
    if (!n.p) n.p = polys[0].p;
    const f = [], b = [];
    for (const q of polys) couper(n.p, q, n.q, n.q, f, b);
    if (f.length) batir(n.f || (n.f = noeud()), f);
    if (b.length) batir(n.b || (n.b = noeud()), b);
  }
  function inverser(n) {
    n.q = n.q.map(retourne);
    if (n.p) n.p = { n: n.p.n.map(x => -x), w: -n.p.w };
    if (n.f) inverser(n.f);
    if (n.b) inverser(n.b);
    [n.f, n.b] = [n.b, n.f];
  }
  function rogner(n, polys) {
    if (!n.p) return polys.slice();
    let f = [], b = [];
    for (const q of polys) couper(n.p, q, f, b, f, b);
    if (n.f) f = rogner(n.f, f);
    b = n.b ? rogner(n.b, b) : [];
    return f.concat(b);
  }
  function rognerPar(a, b) {
    a.q = rogner(b, a.q);
    if (a.f) rognerPar(a.f, b);
    if (a.b) rognerPar(a.b, b);
  }
  const tous = n => n.q.concat(n.f ? tous(n.f) : [], n.b ? tous(n.b) : []);
  // moins de morceaux : les polygones d'un même plan (et d'une même marque) qui forment ensemble un polygone convexe n'en font plus qu'un
  function fusionner(polys) {
    const cle = x => Math.round(x[0] * 1e4) + ',' + Math.round(x[1] * 1e4) + ',' + Math.round(x[2] * 1e4),
      G = new Map();
    for (const q of polys) {
      const k = q.t + '|' + q.p.n.map(x => Math.round(x * 1e3)).join(',') + '|' + Math.round(q.p.w * 1e3);
      if (!G.has(k)) G.set(k, []);
      G.get(k).push(q);
    }
    const R = [];
    for (const L of G.values()) {
      if (L.length < 2) {
        R.push(...L);
        continue;
      }
      // les arêtes du bord : celles qui ne sont pas parcourues dans l'autre sens par un voisin
      const E = new Map(), pts = new Map();
      for (const q of L)
        for (let i = 0; i < q.v.length; i++) {
          const a = cle(q.v[i]), b = cle(q.v[(i + 1) % q.v.length]);
          pts.set(a, q.v[i]);
          if (E.get(b + '>' + a)) E.delete(b + '>' + a);
          else E.set(a + '>' + b, [a, b]);
        }
      const suiv = new Map();
      let simple = E.size >= 3;
      for (const [a, b] of E.values()) {
        if (suiv.has(a)) simple = false;
        suiv.set(a, b);
      }
      let v = [];
      if (simple) {
        const d = suiv.keys().next().value;
        let k = d;
        do {
          v.push(pts.get(k));
          k = suiv.get(k);
        } while (k !== undefined && k !== d && v.length <= suiv.size);
        simple = k === d && v.length === suiv.size;
      }
      if (simple) {
        // (les points alignés partent, puis le tour doit être convexe et dans le bon sens)
        const n = L[0].p.n;
        const tourne = (a, b, c) => {
          const u = sub(b, a), w = sub(c, b);
          return dot([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], n);
        };
        v = v.filter((x, i) => Math.abs(tourne(v[(i + v.length - 1) % v.length], x, v[(i + 1) % v.length])) > 1e-9);
        simple = v.length >= 3 && v.every((x, i) => tourne(v[(i + v.length - 1) % v.length], x, v[(i + 1) % v.length]) > 0);
      }
      if (simple) R.push({ v, t: L[0].t, p: L[0].p });
      else R.push(...L);
    }
    return R;
  }
  // des triangles à plat [x, y, z, …] et leur marque (la pièce d'origine) → des polygones
  const polygones = (v, t) => {
    const L = [];
    for (let i = 0; i < v.length; i += 9) {
      const q = [[v[i], v[i + 1], v[i + 2]], [v[i + 3], v[i + 4], v[i + 5]], [v[i + 6], v[i + 7], v[i + 8]]],
        p = plan(q);
      if (p) L.push({ v: q, t, p });
    }
    return fusionner(L);
  };
  function operer(op, A, B) {
    const a = noeud(A), b = noeud(B);
    if (op === 'plus') {
      rognerPar(a, b); rognerPar(b, a); inverser(b); rognerPar(b, a); inverser(b); batir(a, tous(b));
    } else if (op === 'moins') {
      inverser(a); rognerPar(a, b); rognerPar(b, a); inverser(b); rognerPar(b, a); inverser(b); batir(a, tous(b)); inverser(a);
    } else {
      inverser(a); rognerPar(b, a); inverser(b); rognerPar(a, b); rognerPar(b, a); batir(a, tous(b)); inverser(a);
    }
    return tous(a);
  }
  // les polygones du résultat → des triangles à plat, rangés par marque
  function triangles(polys) {
    const R = new Map(),
      a3 = x => Math.round(x * 1000) / 1000;
    for (const q of fusionner(fusionner(polys))) {
      let v = R.get(q.t);
      if (!v) R.set(q.t, (v = []));
      for (let i = 1; i < q.v.length - 1; i++) {
        const T = [q.v[0], q.v[i], q.v[i + 1]].map(x => x.map(a3)),
          u = sub(T[1], T[0]), w = sub(T[2], T[0]);
        // (un triangle écrasé par l'arrondi est laissé)
        if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) < 1e-6) continue;
        v.push(...T[0], ...T[1], ...T[2]);
      }
    }
    return R;
  }
  return { polygones, operer, triangles };
})();
// les groupes assemblés d'un modèle : { g, membres (la base d'abord), base }
function groupesOpStudio(m) {
  const L = [];
  for (const g of m.groupes || []) {
    if (!g.op) continue;
    const membres = m.pieces.filter(p => p.g === g.id);
    if (membres.length >= 2) L.push({ g, membres, base: membres[0] });
  }
  return L;
}
const dansOpStudio = m => new Set([].concat(...groupesOpStudio(m).map(x => x.membres.map(p => p.id))));
// les triangles d'une pièce dans le repère du modèle (jumelle : son double de l'autre côté de l'axe X)
function trianglesMondeStudio(p, jumelle) {
  const m = matricePieceStudio(p, jumelle),
    v = formePieceStudio(p).v,
    o = new Array(v.length),
    det = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]);
  for (let i = 0; i < v.length; i += 3) {
    const q = appliquerStudio(m, [v[i], v[i + 1], v[i + 2]], 1);
    o[i] = q[0]; o[i + 1] = q[1]; o[i + 2] = q[2];
  }
  // (une matrice en miroir retourne les faces : on les remet à l'endroit)
  if (det < 0) for (let i = 0; i < o.length; i += 9) for (let a = 0; a < 3; a++) [o[i + 3 + a], o[i + 6 + a]] = [o[i + 6 + a], o[i + 3 + a]];
  return o;
}
// le résultat d'un groupe assemblé : Map(id de la pièce d'origine → ses triangles à plat), gardé tant que rien ne change
function resultatOpStudio(x) {
  const cle = x.g.op + '|' + JSON.stringify(x.membres.map(p => [p.id, p.f, p.k, p.p, p.r, p.s, p.sym, p.cache ? 1 : 0])) + '|' + (SM.niveau || 6);
  if (SM.ops.get(x.g.id + '!cle') === cle) return SM.ops.get(x.g.id);
  const polys = p => [].concat(...(p.sym ? [false, true] : [false]).map(j => CSG_STUDIO.polygones(trianglesMondeStudio(p, j), p.id)));
  let R;
  try {
    let A = polys(x.base);
    for (const p of x.membres.slice(1)) if (!p.cache) A = CSG_STUDIO.operer(x.g.op, A, polys(p));
    R = CSG_STUDIO.triangles(A);
  } catch (_) {
    // (un calcul qui déborde : le groupe est montré sans être assemblé)
    R = new Map(x.membres.map(p => [p.id, [].concat(...(p.sym ? [false, true] : [false]).map(j => trianglesMondeStudio(p, j)))]));
  }
  SM.ops.set(x.g.id + '!cle', cle);
  SM.ops.set(x.g.id, R);
  return R;
}
// le constructeur d'un groupe assemblé (une forme par pièce d'origine, à sa matière)
function constructeurOpStudio(x, P, b) {
  const R = resultatOpStudio(x);
  for (const p of x.membres) {
    const v = R.get(p.id);
    if (!v || !v.length) continue;
    const o = optionsPieceStudio(p, P, false);
    delete o.p; delete o.r; delete o.s;
    b.add({ v, n: null }, o);
  }
  return b;
}
function reglerOpStudio(op) {
  const c = carteModeleStudio(),
    L = choisiesStudio(),
    gid = L[0] && L[0].g;
  if (!c || !gid) return;
  changerStudio(c, x => {
    const g = modeleStudio(x).groupes.find(k => k.id === gid);
    if (g) g.op = op;
  });
  const o = OPS_STUDIO.find(k => k[0] === op);
  if (op) direStudio(o[1] + ' : ' + o[2]);
}
// ---------------------------------------------------------------- les pièces de l'Atelier (un modèle posé comme une pièce)
// les modèles de la page qu'on peut poser : une recette simple (pas celle de la création elle-même)
function piecesAtelierStudio(c) {
  const moi = cleModeleStudio(c);
  return TOUS.filter(it => it.k && !it.tpl && !(it.lot && it.page !== PAGE) && typeof MODELS[it.k] === 'function' && it.k !== moi);
}
// les constructeurs d'un modèle de la page (ses pièces articulées sont posées au repos)
function constructeursModeleStudio(k, ctx) {
  if (SM.pile > 6) return [];
  SM.pile = (SM.pile || 0) + 1;
  try {
    const it = TOUS.find(i => i.k === k),
      o = typeof MODELS[k] === 'function' ? MODELS[k](Object.assign({}, (it && it.ctx) || {}, ctx)) : null;
    return !o ? [] : o.items ? [o] : (o.parts || []).map(q => q.b).filter(q => q && q.items);
  } catch (_) {
    return [];
  } finally {
    SM.pile--;
  }
}
const ctxPieceStudio = () => {
  const c = carteModeleStudio(),
    el = (c && c.element) || 'neutre';
  return { lvl: SM.niveau || 6, el: el === 'neutre' ? 'feu' : el };
};
// la forme d'une pièce : une forme du Studio, ou tous les triangles d'un modèle de l'Atelier (dans son propre repère)
function formePieceStudio(p) {
  if (p.f !== 'modele') return formeStudio(p.f);
  const x = ctxPieceStudio(),
    cle = 'modele|' + p.k + '|' + x.lvl + '|' + x.el;
  if (!SM.formes.has(cle)) {
    const v = [];
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const b of constructeursModeleStudio(p.k, x))
      for (const it of b.items) {
        const s = it.shape.v, m = it.m;
        for (let i = 0; i < s.length; i += 3) {
          const q = appliquerStudio(m, [s[i], s[i + 1], s[i + 2]], 1);
          v.push(q[0], q[1], q[2]);
          for (let a = 0; a < 3; a++) {
            mn[a] = Math.min(mn[a], q[a]);
            mx[a] = Math.max(mx[a], q[a]);
          }
        }
      }
    if (!v.length) {
      // (un modèle absent de cette page : un cube d'un mètre à sa place)
      v.push(...formeStudio('cube').v);
      mn = [-0.5, -0.5, -0.5];
      mx = [0.5, 0.5, 0.5];
    }
    SM.formes.set(cle, { v, n: null, mn, mx, absent: mn[0] === -0.5 && v.length === formeStudio('cube').v.length });
  }
  return SM.formes.get(cle);
}
// un coin (0 à 7) de la boîte d'une pièce, dans son repère : un cube d'un mètre pour une forme du Studio
function coinPieceStudio(p, k) {
  if (p.f !== 'modele') return [k & 1 ? 0.5 : -0.5, k & 2 ? 0.5 : -0.5, k & 4 ? 0.5 : -0.5];
  const f = formePieceStudio(p);
  return [k & 1 ? f.mx[0] : f.mn[0], k & 2 ? f.mx[1] : f.mn[1], k & 4 ? f.mx[2] : f.mn[2]];
}
function ajouterModeleStudio(k) {
  const c = carteModeleStudio(),
    it = TOUS.find(i => i.k === k);
  if (!c || !it) return;
  let id = '';
  changerStudio(c, x => {
    const m = modeleStudio(x),
      pas = SM.aimant || 0.25;
    id = idPieceStudio(m);
    // posée sur le sol (l'origine d'un modèle de l'Atelier est à ses pieds), à sa taille
    m.pieces.push({ id, nom: String(it.n || k).slice(0, 40), f: 'modele', k, p: [aimanterStudio(SM.vue.tx, pas), 0, aimanterStudio(SM.vue.tz, pas)].map(q => arrondiStudio(q)), r: [0, 0, 0], s: [1, 1, 1], c: '#cccccc', mat: 'pierre', niv: 1 });
  });
  SM.sel = [id];
  if (SM.outil === 'choisir' || SM.outil === 'usure') SM.outil = 'deplacer';
  fermerFeuilleStudio();
  majModeleStudio();
  cadrerModeleStudio();
}
// la feuille « Pièces » : chercher, puis toucher un modèle pour le poser
function feuillePiecesStudio() {
  const c = carteModeleStudio();
  if (!c) return;
  feuilleStudio('Pièces de l’Atelier', corps => {
    corps.appendChild(cree('p', 'sttx', 'Un modèle du jeu ou du dessinateur, posé comme une pièce : tu le déplaces, le tournes, l’étires. Il reste lié à son modèle : s’il change, ta création change avec lui.'));
    const ch = cree('input', 'stchamp');
    ch.type = 'search';
    ch.placeholder = 'Chercher : arbre, mur, fontaine…';
    ch.setAttribute('aria-label', 'Chercher une pièce');
    ch.setAttribute('enterkeyhint', 'search');
    const liste = cree('div', 'stpieces');
    liste.id = 'smpieces';
    const tous = piecesAtelierStudio(c),
      simple = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const remplir = () => {
      const q = simple(ch.value.trim());
      liste.innerHTML = '';
      const L = tous.filter(it => !q || simple(it.n + ' ' + it.k + ' ' + (it.groupe || '')).includes(q)).slice(0, 60);
      if (!L.length) liste.appendChild(cree('p', 'sttx', 'Aucun modèle de ce nom.'));
      for (const it of L) {
        const b = btnAcc('', () => ajouterModeleStudio(it.k));
        b.dataset.k = it.k;
        const src = vignetteDe(PAGE + '|' + it.k);
        if (src) {
          const im = cree('img');
          im.alt = '';
          im.loading = 'lazy';
          im.src = src;
          b.appendChild(im);
        } else b.appendChild(ico('cube'));
        b.appendChild(cree('span', '', it.n || it.k));
        liste.appendChild(b);
      }
      if (tous.length > L.length && !q) liste.appendChild(cree('p', 'sttx', 'Les 60 premiers sur ' + tous.length + ' : cherche par nom pour les autres.'));
    };
    ch.addEventListener('input', remplir);
    corps.append(ch, liste);
    corps.appendChild(cree('p', 'sttx', 'Les packs gratuits (kit médiéval, nature) ne sont pas encore ici : leurs pièces ont des images collées dessus, que les modèles de code ne savent pas porter.'));
    remplir();
  });
}
// ---------------------------------------------------------------- l'usure
// le pinceau passe sur une pièce : + 20 % d'usure (ou − 20 % avec la gomme), une fois par geste et par pièce
function userPieceStudio(g, id) {
  if (!id || g.vus.has(id)) return;
  g.vus.add(id);
  const p = pieceStudio(id);
  if (!p || p.f === 'modele') return;
  p.u = Math.round(Math.max(0, Math.min(1, (p.u || 0) + (SM.gomme ? -0.2 : 0.2))) * 100) / 100;
  if (!p.u) delete p.u;
  synchroniserModeleStudio();
  remplirCalquesStudio(modeleStudio(carteModeleStudio()));
}
// ---------------------------------------------------------------- l'historique des versions
// rangé à part du tableau (localStorage « atelier.studio.versions » : { <code de la carte> : [ { t, n, c } … ] }, 12 au plus par carte)
const VERSIONS_STUDIO = { cle: 'atelier.studio.versions', max: 12, data: null };
function lireVersionsStudio() {
  if (VERSIONS_STUDIO.data) return VERSIONS_STUDIO.data;
  let d = null;
  try {
    d = JSON.parse(localStorage.getItem(VERSIONS_STUDIO.cle) || 'null');
  } catch (_) {}
  return (VERSIONS_STUDIO.data = d && typeof d === 'object' ? d : {});
}
// ce qu'une version garde d'une carte (sans les vignettes des images, qui restent sur la carte)
const figerStudio = c => JSON.stringify(Object.assign({}, c, { refs: c.refs.map(r => ({ id: r.id })), demandes: undefined }));
// garde une version de la carte (nom : « Avant de reprendre… », ou vide pour une version automatique) ; rien si elle n'a pas changé
function garderVersionStudio(c, nom) {
  const d = lireVersionsStudio(),
    L = d[c.id] || (d[c.id] = []),
    f = figerStudio(c);
  if (L.length && L[0].c === f) return false;
  L.unshift({ t: Date.now(), n: nom || '', c: f });
  // (les versions automatiques les plus vieilles partent d'abord)
  while (L.length > VERSIONS_STUDIO.max) {
    let i = L.length - 1;
    while (i > 0 && L[i].n) i--;
    L.splice(i || L.length - 1, 1);
  }
  for (let essai = 0; essai < 6; essai++) {
    try {
      localStorage.setItem(VERSIONS_STUDIO.cle, JSON.stringify(d));
      return true;
    } catch (_) {
      // (plus de place : la plus vieille version de la carte la plus chargée s'en va)
      const k = Object.keys(d).sort((a, b) => d[b].length - d[a].length)[0];
      if (!k || d[k].length < 2) break;
      d[k].pop();
    }
  }
  return false;
}
function reprendreVersionStudio(c, v) {
  let x = null;
  try {
    x = JSON.parse(v.c);
  } catch (_) {}
  if (!x) return;
  garderVersionStudio(c, 'Avant de reprendre une version');
  changerStudio(c, k => {
    const refs = k.refs, demandes = k.demandes, id = k.id;
    for (const a of Object.keys(k)) delete k[a];
    Object.assign(k, x, { id, demandes, refs: (x.refs || []).map(r => refs.find(q => q.id === r.id)).filter(Boolean) });
  });
  SM.sel = [];
  SM.ops.clear();
  fermerFeuilleStudio();
  remplirEtapeStudio();
  direStudio('Version reprise. « Annuler » revient à celle d’avant.');
}
function feuilleVersionsStudio(c) {
  feuilleStudio('Versions de « ' + c.nom + ' »', corps => {
    const d = lireVersionsStudio(),
      L = d[c.id] || [];
    const garder = btnAcc('stgros', () => {
      const ok = garderVersionStudio(c, 'Version gardée à la main');
      direStudio(ok ? 'Version gardée.' : 'Rien n’a changé depuis la dernière version.');
      fermerFeuilleStudio();
      feuilleVersionsStudio(c);
    }, ico('coche'), cree('span', '', 'Garder cette version'));
    garder.id = 'stvgarder';
    corps.appendChild(garder);
    corps.appendChild(cree('p', 'sttx', L.length ? 'Une version est aussi gardée toute seule quand tu ouvres une étape. Les ' + VERSIONS_STUDIO.max + ' dernières restent dans ce téléphone.' : 'Aucune version encore : une version est gardée quand tu ouvres une étape, ou avec le bouton ci-dessus.'));
    const liste = cree('div', 'stversions');
    liste.id = 'stversions';
    const quand = t => {
      const j = new Date(t),
        deux = n => String(n).padStart(2, '0');
      return deux(j.getDate()) + '/' + deux(j.getMonth() + 1) + ' à ' + deux(j.getHours()) + ' h ' + deux(j.getMinutes());
    };
    for (const v of L) {
      let x = null;
      try {
        x = JSON.parse(v.c);
      } catch (_) {}
      if (!x) continue;
      const n = x.modele && x.modele.pieces ? x.modele.pieces.length : 0,
        r = cree('div', 'stversion');
      const tx = cree('div', '');
      tx.append(cree('b', '', quand(v.t)), cree('span', '', (v.n ? v.n + ' · ' : '') + 'étape ' + ETAPES_STUDIO[Math.max(0, Math.min(6, x.ve === 2 || x.etape !== 5 ? x.etape | 0 : 6))].n + (n ? ' · ' + n + ' pièce' + (n > 1 ? 's' : '') : '')));
      r.append(tx, btnAcc('', () => reprendreVersionStudio(c, v), cree('span', '', 'Reprendre')));
      liste.appendChild(r);
    }
    corps.appendChild(liste);
  });
}
