// [lobby/pastilles.js] Les pastilles du lobby (V17.0, commande « pastilles ») : l'état (ce qui a une pastille maintenant : à récupérer, améliorable, nouveauté), leur affichage (étiquettes 3D, bulles à toucher,
// cartes, menus, panneaux) et le « vu » gardé dans la sauvegarde. Contrat : docs/PASTILLES-CONTRAT.md, section E.
// ---- TROIS SORTES, pas une de plus (choix de Frédéric) :
//   'rec' (à récupérer) : défi réussi à la taverne, récolte prête (mine, musée, hall), préparatif prêt (bourse du marchand, affûtage de la salle d'armes). Disparaît quand c'est récupéré.
//   'up' (améliorable) : on peut améliorer MAINTENANT (upWhy : assez d'or, conditions remplies) et on le peut ici (chez soi, ou chef / adjoint d'une île de crew ; la Maison d'un membre : seulement la sienne).
//   'new' (nouveauté) : nouveau niveau de campagne (L'Île) ou de rang (Dernier Toit), nouveau bâtiment après une évolution, nouveau membre du crew.
//   'up' et 'new' disparaissent dès qu'on a VU (ouvert la page concernée) ; elles reviennent seulement pour une NOUVELLE possibilité. Le vu est dans save.pv (progression.js) :
//   { up: { clé: niveau vu }, camp, toit, evo, crew: { code d'île: [uid vus] } }. La clé d'un bâtiment est son type (un seul de chaque) : B.id change à chaque chargement.
// Réglage « Pastilles : oui / non » (save.past, page Paramètres de la carte) : non = aucune pastille ni bulle ni annonce (on récupère alors dans les panneaux, et en passant devant).
const PAST = {
  l: [], // la liste courante (pastListe)
  t: 0, // dernier calcul (ms) : 0 = à refaire à la prochaine image
  sigs: new Set(), // ce qui était là au dernier calcul (pour n'annoncer que les apparitions)
  init: false, // faux jusqu'au premier calcul : ce qui est déjà là au chargement n'est pas annoncé
  mk: '', // les marques des lignes de menu au dernier calcul
  ctx: '', // l'île où l'on est (chez soi, visite, code du crew) : un changement d'île n'annonce rien
  bulles: new Map() // clé → { el, p }
};
const pastOn = () => save.past !== false;
// la clé stable d'un bâtiment : son type, ou « maison:uid » pour la Maison d'un membre du crew
const pastCle = B => (B.o ? 'maison:' + B.o : B.t),
  pastCleVu = B => (CREW.on && CREW.code ? CREW.code + ':' : '') + pastCle(B),
  // le bâtiment affiché (celui de l'île où l'on est) d'un type : c'est de lui que partent les pièces et que pend la bulle
  pastAffiche = t => save.vil.find(o => o.t === t && !o.o) || null,
  // peut-on améliorer ce bâtiment ici ? (chez soi hors visite ; chef ou adjoint en visite d'une île de crew ; la Maison d'un membre : seulement la sienne)
  pastBatit = B => (B.o ? B.o === crewUid() : !VISIT.on || crewBatit()),
  ART = {
    hall: 'Le Hall des héros',
    maison: 'La Maison',
    musee: 'Le Musée',
    armes: 'L’Arsenal',
    marchand: 'Le Marchand',
    mine: 'La Mine d’étoiles',
    taverne: 'La Taverne',
    elem: 'Le Hall des éléments',
    sanct: 'Le Sanctuaire',
    mairie: 'La Mairie',
    camp: 'Le Camp'
  };
// ---- le vu (save.pv), lu prudemment : une sauvegarde sans save.pv (ou avec des champs absents) compte tout ce qui existe déjà comme vu pour les nouveautés (rien de neuf), pas pour 'up'
const pastCamp = () => CAMPO.reduce((n, e) => n + Math.max(0, Math.min(CAMPN, +(save.camp || {})[e] || 0)), 0),
  pastCampDispo = () => CAMPO.some(e => (+(save.camp || {})[e] || 0) < CAMPN),
  pastToit = () => Math.max(0, +(save.toit && save.toit.r) || 0),
  pastEvo = () => Math.max(1, +(VISIT.on && VISIT.mine ? VISIT.mine.evo : save.evo) || 1);
function pastLire() {
  let v = save.pv;
  if (!v || typeof v !== 'object' || Array.isArray(v)) v = save.pv = {};
  if (!v.up || typeof v.up !== 'object' || Array.isArray(v.up)) v.up = {};
  if (!v.crew || typeof v.crew !== 'object' || Array.isArray(v.crew)) v.crew = {};
  // un jeu qui a une pastille « nouveau niveau » (crochet `nouveau` de jeuCode) : ce qui existe déjà compte comme vu, sous la clé de son choix (camp pour L'Île, toit pour Dernier Toit)
  for (const J of JEUX) {
    const nv = jeuC(J.id).nouveau && jeuC(J.id).nouveau();
    if (nv && !Number.isFinite(v[nv.pv])) v[nv.pv] = nv.n;
  }
  if (!Number.isFinite(v.evo)) v.evo = pastEvo();
  return v;
}
// ce qu'on vient de voir : 'up' (B : la page Améliorer de ce bâtiment, seulement s'il était améliorable), 'camp' ('ile' ou 'toit' : la page Partie du portail), 'evo' (le marteau en main), 'crew' (le panneau du crew)
function pastVu(sorte, x) {
  const v = pastLire();
  let ch = false;
  if (sorte === 'up') {
    if (x && CAT[x.t] && CAT[x.t].up && UPD[x.t] && pastBatit(x)) {
      const U = upWhy(x),
        k = pastCleVu(x),
        l = lvOf(x);
      if (!U.mx && !U.why && !save.dev && v.up[k] !== l) {
        v.up[k] = l;
        ch = true;
      }
    }
  } else if (sorte === 'camp') {
    const nv = jeuC(x).nouveau && jeuC(x).nouveau();
    if (nv && v[nv.pv] !== nv.n) {
      v[nv.pv] = nv.n;
      ch = true;
    }
  } else if (sorte === 'evo') {
    if (!VISIT.on && v.evo !== pastEvo()) {
      v.evo = pastEvo();
      ch = true;
    }
  } else if (sorte === 'crew') {
    if ((CREW.on || CREW.home) && CREW.code && CREW.membres) {
      const ids = Object.keys(CREW.membres);
      if (ids.length && (!Array.isArray(v.crew[CREW.code]) || ids.some(u => !v.crew[CREW.code].includes(u)))) {
        v.crew[CREW.code] = ids;
        ch = true;
      }
    }
  }
  if (ch) {
    persist();
    PAST.t = 0;
  }
}
// les membres de l'île où l'on est qu'on n'avait jamais vus ; la première fois qu'on voit une île (son code), tout le monde compte comme déjà vu
function pastCrewNeufs() {
  if (!(CREW.on || CREW.home) || !CREW.code || !CREW.membres) return [];
  const v = pastLire(),
    ids = Object.keys(CREW.membres);
  if (!ids.length) return [];
  const vus = v.crew[CREW.code];
  if (!Array.isArray(vus)) {
    v.crew[CREW.code] = ids;
    return [];
  }
  return ids.filter(u => u !== crewUid() && !vus.includes(u));
}
// ---- l'état : ce qui a une pastille maintenant
const PRANG = { rec: 0, up: 1, new: 2 };
function pastCalc() {
  const L = [],
    v = pastLire();
  // à récupérer : ce que le joueur a à lui (myB : en visite, c'est sa propre réserve, pas celle de l'hôte)
  for (const B of save.vil) {
    if (!HVK.includes(B.t) || B.o || !myB(B)) continue;
    const C = CAT[B.t];
    if (B.t === 'taverne') {
      const n = save.q.filter(q => q && q.p >= q.n).length;
      if (n)
        L.push({
          sorte: 'rec',
          ou: 'bat',
          k: B.t,
          B,
          n,
          icone: 'defi',
          phrase: n + ' défi' + (n > 1 ? 's' : '') + ' réussi' + (n > 1 ? 's' : ''),
          annonce: (n > 1 ? n + ' défis réussis' : 'Défi réussi') + ' · à récupérer à la taverne',
          sig: 'rec:taverne:' + n
        });
      continue;
    }
    const R = hvReady(myB(B)),
      H = HV[B.t];
    if (!R) continue;
    if (R.it)
      L.push({
        sorte: 'rec',
        ou: 'bat',
        k: B.t,
        B,
        n: 1,
        icone: H.it === 'boost' ? 'bourse' : 'aff',
        phrase: H.it === 'boost' ? 'bourse prête' : 'affûtage prêt',
        annonce: C.n + ' : ' + H.n.toLowerCase() + ' prêt' + (H.it === 'boost' ? 'e' : '') + ' à récupérer',
        sig: 'rec:' + B.t
      });
    else
      L.push({
        sorte: 'rec',
        ou: 'bat',
        k: B.t,
        B,
        n: R.n,
        icone: H.u === 'or' ? 'or' : 'ecl',
        phrase: '+' + R.n + (H.u === 'or' ? ' or' : ' éclats'),
        annonce: C.n + ' : +' + R.n + (H.u === 'or' ? ' or' : ' éclats') + ' à récupérer',
        sig: 'rec:' + B.t
      });
  }
  // (ressources) les Carrières : une pastille par Carrière qui a de quoi récolter (lobby/carrieres.js)
  if (typeof carrPastilles === 'function') L.push(...carrPastilles());
  // (absence) le coffre du jour du Sanctuaire : prêt tant qu'il n'a pas été ouvert aujourd'hui ; la bulle ouvre la page de la série (sanctOuvrir), elle ne récupère rien toute seule
  {
    const E = sanctEtat();
    if (E.pret && E.B)
      L.push({
        sorte: 'rec',
        ou: 'bat',
        k: 'sanct',
        B: E.B,
        n: 1,
        icone: 'cadeau',
        phrase: 'coffre du jour prêt · ' + sanctSerie(E),
        annonce: 'Coffre du jour prêt · à ouvrir au Sanctuaire',
        sig: 'rec:sanct:' + E.date
      });
  }
  // améliorable : seulement si on le peut ici, et pas déjà vu à ce niveau
  if (!save.dev)
    for (const B of save.vil) {
      if (!CAT[B.t].up || !UPD[B.t] || !pastBatit(B)) continue;
      const U = upWhy(B);
      if (U.mx || U.why) continue;
      const l = lvOf(B);
      if (v.up[pastCleVu(B)] === l) continue;
      L.push({
        sorte: 'up',
        ou: 'bat',
        k: pastCle(B),
        B,
        n: l + 1,
        phrase: 'améliorable',
        annonce: (B.o ? 'Ta maison' : ART[B.t] || CAT[B.t].n) + ' peut passer au niveau ' + (l + 1),
        sig: 'up:' + pastCleVu(B) + ':' + l
      });
    }
  // nouveautés : un nouveau niveau de campagne (L'Île) ou de rang (Dernier Toit), pour chaque jeu qui le dit (crochet `nouveau`)
  for (const G of LGAMES) {
    const nv = jeuC(G.id).nouveau && jeuC(G.id).nouveau();
    if (!nv) continue;
    if (nv.n < v[nv.pv]) v[nv.pv] = nv.n;
    if (nv.n > v[nv.pv] && nv.dispo)
      L.push({
        sorte: 'new',
        ou: 'portail',
        k: G.id,
        G,
        n: nv.n,
        phrase: 'nouveau niveau',
        annonce: nv.annonce,
        sig: 'new:' + G.id + ':' + nv.n
      });
  }
  // nouveau bâtiment disponible après une évolution (sur le Hall ; vu = le marteau en main)
  if (!VISIT.on) {
    const e = pastEvo(),
      ks = CATK.filter(k => CAT[k].lv === e).map(k => CAT[k].n);
    if (e < v.evo) v.evo = e;
    if (e > v.evo && ks.length) {
      const H = pastAffiche('hall');
      L.push({
        sorte: 'new',
        ou: H ? 'bat' : 'marteau',
        k: 'hall',
        B: H,
        n: e,
        phrase: 'nouveau bâtiment',
        annonce: 'Nouveau bâtiment : ' + ks.join(', '),
        sig: 'new:hall:' + e
      });
    } else if (e > v.evo) v.evo = e; // une évolution sans nouveau type : rien à voir
  }
  // nouveau membre dans le crew de l'île où l'on est
  {
    const ns = pastCrewNeufs();
    if (ns.length) {
      const noms = ns.map(u => (CREW.membres[u] && CREW.membres[u].nom) || 'Un membre'),
        qui = noms.length > 1 ? noms.slice(0, -1).join(', ') + ' et ' + noms[noms.length - 1] : noms[0];
      L.push({
        sorte: 'new',
        ou: 'crew',
        k: 'crew',
        B: null,
        n: ns.length,
        phrase: ns.length > 1 ? ns.length + ' nouveaux membres' : 'nouveau membre',
        annonce: qui + (noms.length > 1 ? ' ont' : ' a') + ' rejoint ' + (CREW.on ? 'le crew' : 'ton crew'),
        sig: 'new:crew:' + CREW.code + ':' + ns.join(',')
      });
    }
  }
  return L.sort((a, b) => PRANG[a.sorte] - PRANG[b.sorte]);
}
// recalcule la liste, annonce ce qui vient d'apparaître (une fois par apparition, 3 au plus), met à jour étiquettes et bulles
function pastMaj() {
  const on = pastOn(),
    ctx = (VISIT.on ? 'v' : 'h') + (CREW.on ? 'o' : '') + (CREW.code || '');
  PAST.t = performance.now();
  const L = on ? pastCalc() : [],
    sigs = new Set(L.map(p => p.sig));
  if (PAST.init && on && ctx === PAST.ctx) {
    let n = 0;
    for (const p of L)
      if (!PAST.sigs.has(p.sig) && p.annonce && n++ < 3)
        toast(p.annonce, {
          marque: p.sorte,
          duree: p.B || p.G ? 6 : undefined,
          // (Y aller) une annonce qui parle d'un bâtiment (ou d'un portail) : le petit bouton « Y aller › » dans la pilule
          action:
            yaOn() && (p.B || p.G) ? { nom: 'Y aller ›', f: () => yAller(p.B ? { B: p.B } : citCible(p.G)) } : undefined
        });
  }
  PAST.init = on;
  PAST.ctx = ctx;
  PAST.sigs = sigs;
  PAST.l = L;
  pastEtiquettes();
  pastBulles();
  // les menus ouverts (la carte, les portails) montrent les marques de leurs lignes : on les redessine seulement quand elles changent
  const mk = ['crew:multi', 'crew:crew', 'ile:partie', 'toit:partie'].map(q => pastLigne(...q.split(':'))).join();
  if (mk !== PAST.mk) {
    PAST.mk = mk;
    if (!$('mapV').hidden) lobMapDraw();
    portailSync();
  }
}
// à refaire dès la prochaine image (un achat, une récolte, une page vue…)
const pastDirty = () => {
  PAST.t = 0;
};
const pastListe = () => PAST.l,
  pastDe = B => (B ? PAST.l.find(p => p.B === B) || null : null);
// la sorte à mettre sur une ligne de panneau ou de menu : 'defis' (taverne), 'recolte' (k = type), 'amel' (k = type, ou clé d'une Maison de membre), 'partie' (k = 'ile' | 'toit'), 'multi' et 'crew' (k = 'crew'), ou ''
const PLIG = {
  defis: ['rec', 'bat'],
  recolte: ['rec', 'bat'],
  coffre: ['rec', 'bat'], // (absence) la ligne « Coffre du jour » du panneau du Sanctuaire
  amel: ['up', 'bat'],
  partie: ['new', 'portail'],
  multi: ['new', 'crew'],
  crew: ['new', 'crew']
};
function pastLigne(k, ligne) {
  const q = PLIG[ligne];
  return q && PAST.l.some(p => p.sorte === q[0] && p.ou === q[1] && p.k === k) ? q[0] : '';
}
// pose (ou enlève, si sorte est vide) la marque d'une sorte à la fin d'un élément de panneau
function pastSur(el, sorte) {
  if (!el) return;
  const cur = el.querySelector(':scope > .mk-p[data-pst]');
  if (cur && cur.dataset.mk === sorte) return;
  if (cur) cur.remove();
  if (sorte)
    el.insertAdjacentHTML(
      'beforeend',
      ATH.marque(sorte, { petit: true }).replace('<span ', '<span data-pst="1" style="margin-left:7px" ')
    );
}
// récupère ce qu'il y a dans ce bâtiment (la bulle, ou n'importe quel autre chemin) ; hvTake et tavReclamerTout font eux-mêmes le son, les pièces et l'annonce
function pastRecuperer(B) {
  if (!B) return false;
  let ok = false;
  if (B.t === 'sanct')
    ok = sanctOuvrir(); // le coffre du jour : la bulle ouvre la page de la série
  else if (B.t === 'taverne') ok = tavReclamerTout() > 0;
  else if (B.t === 'carriere' && typeof carrRecolter === 'function')
    ok = carrRecolter(B); // (ressources)
  else if (HV[B.t] && myB(B)) ok = hvTake(myB(B));
  pastMaj();
  return ok;
}
// ---- les étiquettes 3D : la phrase (3e ligne) et la marque ↑ / NEW au coin, sans rien changer quand il n'y a pas de pastille
function pastEtiq(lab, p) {
  if (!lab || !lab.userData.ext) return;
  const a = lab.userData.past || null;
  if ((a ? a.sorte + a.phrase : '') === (p ? p.sorte + p.phrase : '')) return;
  lab.userData.past = p ? { sorte: p.sorte, phrase: p.phrase } : null;
  if (lab.userData.args) lobText(lab, ...lab.userData.args);
}
function pastEtiquettes() {
  for (const g of vilV.values()) pastEtiq(g.userData.lab, pastDe(g.userData.B));
  for (const G of LGAMES) pastEtiq(G.lab, PAST.l.find(p => p.ou === 'portail' && p.k === G.id) || null);
}
// ---- les bulles « à récupérer » : du HTML posé sur la vue 3D, au-dessus de l'étiquette (un bouton par bâtiment qui a quelque chose)
const PICO = {
  defi: '<path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#e8a817" stroke="#a8740a" stroke-width="1.3" stroke-linejoin="round"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3" fill="none" stroke="#e8a817" stroke-width="1.8"/><path d="M12 14v3.5M8.5 20.5h7M9.5 17.5h5v3h-5z" fill="#e8a817" stroke="#a8740a" stroke-width="1.3" stroke-linejoin="round"/>',
  or: '<circle cx="12" cy="12" r="9" fill="#ffcf5a" stroke="#b8892a" stroke-width="2"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#b8892a" stroke-width="1.7"/>',
  ecl: '<path d="M12 2l6 7-6 13-6-13z" fill="#5cc8ff" stroke="#1f7fb8" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 9h12M12 2v20" fill="none" stroke="#1f7fb8" stroke-width="1.1"/>',
  bourse:
    '<path d="M8.5 3h7l-2 4h-3z" fill="#8a5a2b" stroke="#6b4320" stroke-width="1.2" stroke-linejoin="round"/><path d="M10.5 7C4 10 3 20 12 21.5c9-1.5 8-11.5 1.5-14.5z" fill="#c98a3a" stroke="#7a4d1f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="15" r="2.6" fill="#ffcf5a" stroke="#b8892a" stroke-width="1.2"/>',
  cadeau:
    '<rect x="3" y="10" width="18" height="11" rx="1.5" fill="#e0453a" stroke="#8f2018" stroke-width="1.3"/><rect x="2" y="7" width="20" height="4.5" rx="1.2" fill="#f2594c" stroke="#8f2018" stroke-width="1.3"/><rect x="10.5" y="7" width="3" height="14" fill="#ffd25a"/><path d="M12 7C9 7 7 5.5 7.6 4 8.4 2.2 11.2 4 12 7zM12 7c3 0 5-1.5 4.4-3-.8-1.8-3.6 0-4.4 3z" fill="#ffd25a" stroke="#b8892a" stroke-width="1.1"/>',
  marbre:
    '<path d="M3 9l9-5 9 5v8l-9 5-9-5z" fill="#f2f0e8" stroke="#8a93a6" stroke-width="1.4" stroke-linejoin="round"/><path d="M3 9l9 5 9-5M12 14v8" fill="none" stroke="#8a93a6" stroke-width="1.2"/><path d="M6 11.2l3 1.4M15 13.4l3.4-1.8M11 17l1.4 2" fill="none" stroke="#5fb4e0" stroke-width="1.4" stroke-linecap="round"/>',
  aff: '<path d="M20 3l1.5 1.5-10 10-3-3z" fill="#cfd8dc" stroke="#607d8b" stroke-width="1.3" stroke-linejoin="round"/><path d="M8.5 11.5l4 4-2.2 2.2-4-4z" fill="#8a5a2b" stroke="#6b4320" stroke-width="1.2" stroke-linejoin="round"/><path d="M4.5 19.5l2-2" stroke="#6b4320" stroke-width="2" stroke-linecap="round"/>'
};
const pastIcone = n => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${PICO[n] || PICO.or}</svg>`;
let pastC = null;
function pastCouche() {
  if (!pastC) {
    pastC = document.createElement('div');
    pastC.id = 'pastC';
    pastC.hidden = true;
    ath.racine.insertBefore(pastC, ath.racine.firstChild); // sous les boutons de l'ATH, au-dessus du dessin
  }
  return pastC;
}
function pastBulles() {
  const rec = PAST.l.filter(p => p.sorte === 'rec' && p.ou === 'bat' && p.B),
    vus = new Set();
  for (const p of rec) {
    const key = p.k;
    vus.add(key);
    let b = PAST.bulles.get(key);
    if (!b) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'past-b';
      el.dataset.k = key;
      el.innerHTML = '<span class="past-g"><span class="past-i"></span></span>';
      // toucher = récupérer tout de suite : la caméra et le tir ne bougent pas
      el.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        const q = PAST.bulles.get(key);
        if (q) pastRecuperer(q.p.B);
      });
      pastCouche().appendChild(el);
      b = { el, p, ic: '' };
      PAST.bulles.set(key, b);
    }
    b.p = p;
    if (b.ic !== p.icone) {
      b.ic = p.icone;
      b.el.querySelector('.past-i').innerHTML = pastIcone(p.icone);
    }
    b.el.setAttribute('aria-label', 'Récupérer : ' + p.phrase);
  }
  for (const [key, b] of PAST.bulles)
    if (!vus.has(key)) {
      b.el.remove();
      PAST.bulles.delete(key);
    }
}
// à chaque image : les bulles suivent leur étiquette ; cachées derrière la caméra, hors de l'écran, trop loin, sous un panneau, en partie
function pastPlace() {
  const jeu = jeuOuvert(),
    vis = pastOn() && LB.on && !lobOv() && !jeu && !VITRINE.ouverte && PAST.bulles.size > 0;
  if (!pastC) return;
  if (pastC.hidden === vis) pastC.hidden = !vis;
  if (!vis) return;
  const T = ath.taille();
  for (const b of PAST.bulles.values()) {
    const g = vilV.get(b.p.B.id),
      lab = g && g.userData.lab;
    let show = false;
    if (lab) {
      // la place de l'étiquette dans le monde (calculée d'ici : la matrice du monde n'est refaite qu'au dessin) ; la bulle est posée sur son bord haut
      const c = Math.cos(g.rotation.y),
        sn = Math.sin(g.rotation.y),
        lp = lab.position,
        wx = g.position.x + lp.x * c + lp.z * sn,
        wz = g.position.z - lp.x * sn + lp.z * c,
        haut = g.position.y + lp.y + lab.scale.y * (1 - lab.center.y),
        q = lobProj(wx, haut + 0.1, wz, T.w, T.h);
      if (!q.derriere && q.dist < 70 && q.sx > 12 && q.sx < T.w - 12 && q.sy > 34 && q.sy < T.h + 30) {
        show = true;
        b.el.style.transform = 'translate(' + q.sx.toFixed(1) + 'px,' + q.sy.toFixed(1) + 'px)';
      }
    }
    if (b.shown !== show) {
      b.shown = show;
      b.el.style.display = show ? '' : 'none';
    }
  }
}
// quand un jeu s'ouvre ou qu'on quitte le lobby, la boucle du lobby ne tourne plus : on cache la couche d'ici
setInterval(() => {
  if (pastC && !pastC.hidden && (!LB.on || jeuOuvert())) pastC.hidden = true;
}, 200);
// appelée à chaque image par la boucle du lobby (lobby/boucle.js) : le calcul au plus 4 fois par seconde, les bulles à chaque image
function pastTick(now) {
  if (now - PAST.t >= 250 || PAST.t === 0) pastMaj();
  pastPlace();
}
