// [lobby/quetes.js] LE LIVRE, lot 2 « les quêtes » (commande du 12/12 de Grand Dieu tout-puissant ; fiche claude/maj-livre.md).
// Sur son île d'essai seulement, chez lui, derrière le bouton DEV « Le livre · lot 2 : les quêtes » (gardé dans le téléphone avec celui du lot 1 : localStorage « ile5-livre », clé l2).
// Le lot 2 s'appuie sur le lot 1 (lobby/vie-*.js) : ce sont les villageois du lot 1 qui demandent, qui remercient, et dont l'amitié et l'humeur montent.
// Ce fichier : LA TABLE DES CHIFFRES du lot (QT_T), l'état gardé dans la sauvegarde de l'île d'essai (une seule clé nouvelle : save.qt) et LE MOTEUR : une quête est une suite
// d'étapes écrites comme des données (lobby/quetes-table.js : QT_HAB les 20 quêtes des habitants, QT_CHOIX les 8 quêtes à choix, QT_CHAP les chapitres de l'histoire du crew).
// La suite du lot : lobby/quetes-table.js (les données), lobby/quetes-choix.js (le visiteur, son choix, les suites), lobby/quetes-chapitres.js (l'histoire du crew),
// lobby/quetes-journal.js (le journal dans le menu de la carte, la page « Quête » de la fiche d'un villageois), lobby/quetes-monde.js (ce qui se voit sur l'île : les marques,
// les personnages, les objets), lobby/quetes-modeles.js (leurs modèles, fabriqués avec le kit). Ailleurs (vraies îles, visites, bouton éteint) : rien ne change.
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LA TABLE DU LOT 2. Aucun chiffre n'est décidé par Grand Dieu tout-puissant : tout se règle ici (et, pour les quantités d'une quête, dans sa ligne de lobby/quetes-table.js).
// ---------------------------------------------------------------------------------------------------------------------------------------------
const QT_T = {
  // 2.2 · les quêtes des habitants
  hab: {
    parJour: 3, // demandes tirées au hasard chaque jour (× VIE_T.humeur.quetes : 2 si le village est grognon, 5 s'il est content)
    actives: 3, // quêtes acceptées en même temps, au plus
    or: { petit: 40, moyen: 70, gros: 110 }, // la récompense en or, selon la taille de la quête
    eclats: { petit: 0, moyen: 10, gros: 25 }, // … et en éclats pour le héros incarné
    parNiveau: 0.25, // + 25 % par niveau de l'île au-dessus du premier
    humeur: [2, 12], // un service rendu : + 2 points d'humeur, qui s'effacent en 12 h
    humeurMax: 8, // au plus, tous services confondus
    // (l'amitié gagnée : VIE_T.amitie.service, dans la table du lot 1 : + 8)
    pres: 6, // mètres : « va à tel bâtiment » = à moins de son rayon + ça
    cherche: 3.4, // mètres : on ramasse un objet à chercher en passant à côté
    perdus: [20, 58], // mètres : les objets à chercher sont semés à cette distance de celui qui demande
    suivre: 4.5 // mètres : « reste avec moi » = à moins de ça
  },
  // 2.3 · les quêtes à choix : un visiteur
  choix: {
    ecart: 24, // heures entre deux visiteurs (÷ VIE_T.humeur.visiteurs : 48 h si le village est grognon, 16 h s'il est content)
    delai: 45, // secondes après ton arrivée sur l'île avant qu'il se montre
    attente: 24, // heures : il attend ta réponse, puis repart sans rien
    marche: 70, // mètres : il arrive à pied par le bord de l'île ; sur une grande île on le voit venir de cette distance
    pas: 1.7, // sa vitesse (m/s) ; quand il fuit : fuite
    fuite: 4.4,
    pousse: [2, 12], // heures : l'arbre de Dame Pollen est une pousse, puis un arbuste, puis un grand arbre en fleurs
    vote: false // Pas tranché : en crew, le choix se vote-t-il à la Mairie ? false : c'est le chef qui décide
  },
  // 2.4 · l'histoire du crew : un chapitre pour passer de niveau
  chap: {
    remplace: true, // Proposition : le chapitre fini REMPLACE la condition « tout le village au niveau du Hall » ; false : il s'y ajoute
    cherche: 4, // mètres : ramasser une braise, une écaille
    piste: [75, 115], // mètres : la tanière de la mère dragon est à cette distance du brasero (la piste des écailles y mène)
    agir: 5, // mètres : agir sur un objet de l'histoire (le brasero, la mère dragon)
    treve: 48, // heures de paix après le chapitre 2 : les bandes de bébés dragons n'inquiètent plus le village
    cadeau: {
      1: { or: 200, ecl: 40 }, // le petit cadeau de fin de chapitre (à chacun de ceux qui ont aidé)
      2: { or: 300, az: 40, ecl: 60 }
    }
  }
};
const QQ = { t: 0, dit: 0, pop: null, arr: 0 };
// ---- où et quand : comme le lot 1 (l'île d'essai à soi, chez soi), avec son propre bouton DEV
const qtOn = () => vieOn() && vieOpts().l2 !== 0;
// (pas tranché : en crew, qui décide ?) sur l'île d'essai, on est seul : c'est toi le chef
const qtChef = () => true;
// ---- la sauvegarde : save.qt (nouvelle clé ; les versions d'avant l'ignorent)
function qtS() {
  let s = save.qt;
  if (!s || typeof s !== 'object' || Array.isArray(s)) s = save.qt = {};
  if (!Array.isArray(s.h)) s.h = []; // les quêtes d'habitants du jour : [{ u, id, d: qui demande, a: l'ami, st: 0 proposée | 1 acceptée | 2 finie, e: étape, n: compte, o: {…} }]
  if (!Number.isFinite(s.j)) s.j = 0; // le jour du dernier tirage
  if (!s.f || typeof s.f !== 'object' || Array.isArray(s.f)) s.f = {}; // les quêtes faites : id → combien de fois
  if (!Array.isArray(s.hier)) s.hier = []; // celles d'hier (pas deux jours de suite)
  if (!Number.isFinite(s.n)) s.n = 0;
  if (!s.c || typeof s.c !== 'object' || Array.isArray(s.c)) s.c = {}; // les visiteurs : { der: l'heure du dernier, vus: { id: 'a' | 'b' }, v: celui qui est là }
  if (!s.c.vus || typeof s.c.vus !== 'object') s.c.vus = {};
  if (!Array.isArray(s.fx)) s.fx = []; // les suites en cours : [{ k, src, fin, … }]
  if (!s.ch || typeof s.ch !== 'object' || Array.isArray(s.ch)) s.ch = {}; // l'histoire du crew : { k: chapitre en cours, e, n, o, aide: { qui: points }, fini: { n: quand } }
  if (!s.ch.fini || typeof s.ch.fini !== 'object') s.ch.fini = {};
  if (!s.ch.aide || typeof s.ch.aide !== 'object') s.ch.aide = {};
  if (!s.ch.o || typeof s.ch.o !== 'object') s.ch.o = {};
  return s;
}
const qtPers = id => vieS().h[id] || null,
  qtDef = id => QT_HAB.find(D => D.id === id) || null,
  qtNiv = () => Math.max(1, Math.min(6, save.evo || 1)),
  qtBat = t => save.vil.find(B => B.t === t && !B.o) || null,
  qtDist = (x, z) => Math.hypot(LB.x - x, LB.z - z);
// ---- les étapes. Une étape est une ligne de données { t: sorte, … }. Deux familles : celles qu'un événement du jeu fait avancer (qtFait), celles qu'on regarde deux fois par seconde (qtEtapeVue).
// Un « porteur » d'étapes H = { D: sa définition (ses étapes : D.et), e: l'étape en cours, n: son compte, o: ses notes } : une quête d'habitant (Q) ou le chapitre en cours.
// (V26.4) sur une île sans les grands chantiers (Port, Forge, Colisée : l'île neuve, ou l'île au maximum avant le niveau 6), les chapitres 3 à 5 prennent leurs lignes « sans » (QT_CHAP) :
// sinon l'histoire s'arrêtait au niveau 3, à attendre un Port qui n'y existe pas
const qtSans = () => !(typeof l3On === 'function' && l3On()),
  qtChapTx = (D, k) => (D.sans && D.sans[k] && qtSans() ? D.sans[k] : D[k]);
const qtEtapes = D =>
    !D.sansRetour ? D.et.concat([{ t: 'rendre' }]) : D.sans && qtSans() ? D.et.map(E => E.sans || E) : D.et,
  qtEtape = H => qtEtapes(H.D)[H.e] || null,
  qtCombien = E => (E.n > 0 ? E.n : E.t === 'suivre' ? E.s : 1);
// ce que demande une étape « donner » ou « contribuer » : { or, az, mb } et le plat
const qtPrixEtape = E => matPrix({ or: E.or, az: E.az, mb: E.mb });
// le texte d'une étape, pour le journal et la fiche (un texte écrit dans la ligne l'emporte : E.txt)
function qtEtapeTexte(H, E) {
  const D = H.D,
    d = H.d ? qtPers(H.d) : null,
    a = H.a ? qtPers(H.a) : null,
    nom = d ? d.n : H.c ? l4CompNom(H.c) : 'lui',
    art = k => (typeof parArt === 'function' ? parArt(k) : CAT[k].n),
    du = k => ('de ' + art(k)).replace('de le ', 'du ').replace('de les ', 'des '),
    au = k => ('à ' + art(k)).replace('à le ', 'au ').replace('à les ', 'aux '),
    n = qtCombien(E),
    cpt = n > 1 ? ' (' + Math.min(n, Math.floor(H.e === qtEtapes(D).indexOf(E) ? H.n || 0 : 0)) + ' / ' + n + ')' : '';
  if (E.txt)
    return (
      E.txt
        .replace(/\{nom\}/g, nom)
        .replace(/\{ami\}/g, a ? a.n : 'son ami')
        .replace(/\{n\}/g, n) + cpt
    );
  switch (E.t) {
    case 'avoir':
      return 'Achète ' + VIE_T.plats[E.plat].un + ' à la Cuisine de la Taverne';
    case 'donner':
      return (
        'Apporte ' +
        (E.plat
          ? VIE_T.plats[E.plat].un
          : [E.or && E.or + ' or', E.az && E.az + ' Alzium', E.mb && E.mb + ' Marbrufle']
              .filter(Boolean)
              .join(' et ')) +
        ' à ' +
        nom
      );
    case 'entrer':
      return 'Entre ' + au(E.k);
    case 'aller':
      return 'Va ' + au(E.k);
    case 'parler':
      return 'Parle à ' + (a ? a.n : 'son ami');
    case 'offrir':
      return 'Offre un plat à ' + (a ? a.n : 'son ami');
    case 'poser':
      return 'Pose ' + vieUnDecor(E.k) + ' près de chez ' + nom;
    case 'dragons':
      return 'Abats ' + n + ' bébés dragons' + cpt;
    case 'mannequin':
      return 'Touche ' + n + ' fois un mannequin du Camp' + cpt;
    case 'partie':
      return n > 1 ? 'Finis ' + n + ' parties' + cpt : 'Finis une partie, par le portail que tu veux';
    case 'defi':
      return 'Réclame la récompense d’un défi à la Taverne';
    case 'ameliorer':
      return 'Lance l’amélioration d’un bâtiment';
    case 'metier':
      return 'À la Mairie, donne un métier à un habitant sans travail';
    case 'suivre':
      return 'Reste aux côtés de ' + nom + ' pendant ' + E.s + ' secondes' + cpt.replace(/\(\d+/, m => m);
    case 'trouver':
      return 'Retrouve ' + (E.quoi || 'ses affaires') + cpt;
    case 'rendre':
      return 'Retourne voir ' + nom;
  }
  return '';
}
// ---- un événement du jeu : entrer dans un bâtiment, abattre un dragon, finir une partie… (appelé par les fichiers du jeu, toujours gardé par typeof)
function qtFait(t, a, b) {
  if (typeof l6Evt === 'function') l6Evt(t); // (lot B) le défi de l'étage de la Tour (lobby/batis.js)
  if (!qtOn()) return;
  if (typeof qsSemFait === 'function') qsSemFait(t); // (lot A) la quête de la semaine compte les gestes
  let vu = false;
  for (const H of qtPorteurs()) {
    const E = qtEtape(H);
    if (!E) continue;
    let ok = false;
    if (E.t === 'entrer') ok = t === 'entrer' && E.k === a;
    else if (E.t === 'dragons') ok = t === 'dragon';
    else if (E.t === 'mannequin') ok = t === 'mannequin';
    else if (E.t === 'partie') ok = t === 'partie';
    else if (E.t === 'defi') ok = t === 'defi';
    else if (E.t === 'ameliorer') ok = t === 'ameliorer';
    else if (E.t === 'offrir') ok = t === 'offrir' && a === H.a;
    if (!ok) continue;
    H.n = (H.n || 0) + 1;
    vu = true;
    if (H.ch) {
      qtChapAide(1);
      if (typeof l7Plus === 'function') l7Plus(H);
    }
    if (H.n >= qtCombien(E)) qtAvance(H);
    else if (qtCombien(E) > 1) qtAnnonce(qtTitre(H) + ' · ' + H.n + ' / ' + qtCombien(E));
  }
  if (vu) {
    persist();
    qtSync();
  }
}
// tous ceux qui portent une étape en cours : les quêtes d'habitants acceptées, puis le chapitre
function qtPorteurs() {
  const s = qtS(),
    L = [];
  for (const Q of s.h)
    if (Q.st === 1) {
      qtLie(Q, Q.D || qtDef(Q.id));
      if (Q.D) L.push(Q);
    }
  const C = typeof qtChapPorteur === 'function' ? qtChapPorteur() : null;
  if (C) L.push(C);
  if (typeof qsPorteurs === 'function') for (const H of qsPorteurs()) L.push(H); // (lot A) les quêtes des compagnons
  return L;
}
const qtTitre = H => (H.ch ? 'Chapitre ' + H.ch + ' · ' + H.D.n : H.D.n);
// une annonce de quête : sous le bandeau (l'annonce commune), jamais au milieu
function qtAnnonce(t, marque) {
  vieDire(t, marque || '');
  QQ.dit = performance.now();
  QQ.der = t; // (tests)
}
// l'étape est faite : la suivante, ou la fin
function qtAvance(H) {
  if (typeof l7Mene === 'function' && !l7Mene(H)) return; // (V26.2) chez un pote : c'est le chef qui avance l'histoire
  const L = qtEtapes(H.D),
    E0 = L[H.e];
  H.e++;
  H.n = 0;
  if (E0 && E0.t === 'trouver' && H.o) delete H.o.pts;
  const E = L[H.e];
  if (!E) {
    if (H.ch) qtChapFini(H);
    else if (H.c)
      qsFinir(H); // (lot A) une quête de compagnon
    else qtFinir(H);
    return;
  }
  qtEtapeDebut(H, E);
  if (!H.ch) qtAnnonce(H.D.n + ' : ' + qtEtapeTexte(H, E).replace(/^./, c => c.toLowerCase()));
  else qtChapEtape(H, E);
  SND.play('tick');
  persist();
  qtSync();
}
// ce qu'une étape note en commençant (les décors déjà posés, les habitants sans métier, les objets à chercher)
function qtEtapeDebut(H, E) {
  H.o = H.o && typeof H.o === 'object' ? H.o : {};
  const d = H.d ? qtPers(H.d) : null;
  if (E.t === 'poser') H.o.c0 = d ? qtDecorsPres(d, E.k) : 0;
  else if (E.t === 'metier') H.o.l0 = metLibres(metRep());
  else if (E.t === 'trouver' && !H.ch) H.o.pts = H.c ? qsSemer(H, E) : qtSemer(H, E);
}
// combien de décors k près de chez p
function qtDecorsPres(p, k) {
  const c = vieChez(p);
  if (!c) return 0;
  const R = VIE_T.decorRayon + (c.B ? rOf(c.B) : 0);
  return save.vil.filter(B => B.t === k && Math.hypot(B.x - c.x, B.z - c.z) < R).length;
}
// les objets à chercher d'une étape « trouver » : semés autour de celui qui demande, sur un sol libre
function qtSemer(H, E) {
  const d = H.d ? qtPers(H.d) : null,
    N = d ? vieN(d) : null,
    c = N ? { x: N.x, z: N.z } : (d && vieChez(d)) || { x: LB.x, z: LB.z },
    T = QT_T.hab.perdus,
    pts = [];
  for (let i = 0; i < E.n; i++) {
    let p = null;
    for (let k = 0; k < 40 && !p; k++) {
      const a = Math.random() * 6.2832,
        r = T[0] + Math.random() * (T[1] - T[0]) * (k < 25 ? 1 : 0.5),
        x = c.x + Math.sin(a) * r,
        z = c.z + Math.cos(a) * r;
      if (pnjFree(x, z) && !pts.some(q => Math.hypot(q[0] - x, q[1] - z) < 9))
        p = [Math.round(x * 10) / 10, Math.round(z * 10) / 10, 0];
    }
    pts.push(p || [Math.round((c.x + 6 + i * 3) * 10) / 10, Math.round((c.z + 6) * 10) / 10, 0]);
  }
  return pts;
}
// ---- les étapes qu'on regarde : deux fois par seconde (qtTick). pas : les secondes écoulées
function qtEtapeVue(H, E, pas) {
  const d = H.d ? qtPers(H.d) : null,
    T = QT_T.hab;
  switch (E.t) {
    case 'avoir':
      return (vieS().pl[E.plat] || 0) > 0;
    case 'aller': {
      const B = qtBat(E.k);
      return !!B && qtDist(B.x, B.z) < rOf(B) + T.pres;
    }
    case 'poser':
      return !!d && qtDecorsPres(d, E.k) > (H.o.c0 || 0);
    case 'metier':
      return metLibres(metRep()) < (H.o.l0 === undefined ? 1e9 : H.o.l0);
    case 'suivre': {
      const N = d ? vieN(d) : null;
      if (N && N.g.visible && qtDist(N.x, N.z) < T.suivre && LB.on && !vieBoude(d)) {
        H.n = (H.n || 0) + pas;
        QQ.suit = { H, t: performance.now() };
        if (!H.o.dit) {
          H.o.dit = 1;
          vieBulle(N, vieTexte(vieTire(QT_DIT.suivre), d), 2800);
        }
      }
      return H.n >= E.s;
    }
    case 'trouver': {
      const pts = H.ch ? qtChapPts(H, E) : H.o.pts || (H.o.pts = qtSemer(H, E)),
        R = H.ch ? QT_T.chap.cherche : T.cherche;
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        if (q[2] || (E.piste && i !== (H.n || 0))) continue;
        if (LB.on && qtDist(q[0], q[1]) < R) {
          q[2] = 1;
          H.n = (H.n || 0) + 1;
          SND.play('coin');
          if (typeof cbBurst === 'function') cbBurst(q[0], hAt(q[0], q[1]) + 0.8, q[1], E.el || 'elec', 8, 0.7);
          if (H.ch) {
            qtChapAide(1);
            if (typeof l7Plus === 'function') l7Plus(H, i);
          }
          if (H.n < E.n) qtAnnonce((E.un || 'Trouvé') + ' · ' + H.n + ' / ' + E.n);
          persist();
          qtSync();
        }
      }
      return (H.n || 0) >= E.n && !(typeof l7Mene === 'function' && !l7Mene(H));
    }
  }
  if (typeof qsEtapeVue === 'function') return qsEtapeVue(H, E, pas); // (lot A) les étapes des compagnons
  return false;
}
// ---- le tirage du jour : des demandes d'habitants, au hasard, selon ce qu'il y a sur l'île et l'humeur du village
function qtPeutDonner(D, p, pris) {
  if (!p || p.hors || pris.has(p.id)) return false;
  if (D.par) return p.j === D.par;
  return p.q === 'h';
}
function qtTirage(force) {
  const s = qtS(),
    j = vieJour();
  if (!force && s.j === j) return false;
  // hier s'en va : les demandes sans réponse et les quêtes finies ; celles que tu as acceptées restent
  s.hier = s.j === j ? s.hier : s.h.map(Q => Q.id);
  s.h = s.h.filter(Q => Q.st === 1 && qtDef(Q.id) && qtPers(Q.d));
  s.j = j;
  const n = Math.max(1, Math.round(QT_T.hab.parJour * vieQuetesK())),
    gens = vieGens(),
    pris = new Set(s.h.map(Q => Q.d)),
    deja = new Set(s.h.map(Q => Q.id)),
    ok = D =>
      !deja.has(D.id) &&
      (D.il || []).every(t => qtBat(t)) &&
      (!D.si || qtSi(D.si)) &&
      gens.some(p => qtPeutDonner(D, p, pris)),
    L = QT_HAB.filter(ok),
    frais = L.filter(D => !s.hier.includes(D.id));
  let reste = frais.length >= n ? frais : L;
  for (let i = 0; i < n && reste.length; i++) {
    const D = vieTire(reste),
      p = vieTire(gens.filter(p => qtPeutDonner(D, p, pris))),
      amis = gens.filter(q => q !== p && q.q === 'h' && !pris.has(q.id));
    deja.add(D.id);
    if (p && (!D.ami || amis.length)) {
      pris.add(p.id);
      const Q = { u: 'q' + ++s.n, id: D.id, d: p.id, st: 0, e: 0, n: 0, o: {} };
      if (D.ami) {
        Q.a = vieTire(amis).id;
        pris.add(Q.a);
      }
      s.h.push(Q);
    }
    reste = reste.filter(ok);
  }
  QQ.neuf = s.h.filter(Q => Q.st === 0).length;
  persist();
  return true;
}
// une condition écrite dans la ligne d'une quête (D.si)
function qtSi(k) {
  if (k === 'libres') return metLibres(metRep()) > 0 && METK.some(m => (metRep()[m] || 0) < metPostes(m));
  if (k === 'bebes') return typeof bebOn === 'function';
  if (k === 'ameliorable')
    return save.vil.some(B => CAT[B.t].up && !B.o && B.t !== 'maison' && lvOf(B) < (CAT[B.t].mx || 3));
  return true;
}
// ---- accepter, abandonner, donner, finir
const qtDe = p => qtS().h.filter(Q => Q.d === p.id && Q.st < 2),
  qtActives = () => qtS().h.filter(Q => Q.st === 1);
function qtAccepter(Q) {
  const D = qtDef(Q.id),
    p = qtPers(Q.d);
  if (!D || !p || Q.st !== 0) return false;
  if (vieBoude(p)) {
    toast(p.n + ' boude : fais-toi pardonner d’abord');
    return false;
  }
  if (qtActives().length >= QT_T.hab.actives) {
    toast('Tu as déjà ' + QT_T.hab.actives + ' quêtes en cours : finis-en une d’abord');
    toastT = 3.5;
    return false;
  }
  Q.st = 1;
  Q.e = 0;
  Q.n = 0;
  Q.o = {};
  qtLie(Q, D);
  Q.t = Date.now();
  qtEtapeDebut(Q, qtEtape(Q));
  qtAnnonce('Quête acceptée · ' + D.n, 'new');
  SND.play('pure');
  persist();
  qtSync();
  return true;
}
function qtAbandonner(Q) {
  if (Q.st !== 1) return;
  Q.st = 0;
  Q.e = Q.n = 0;
  Q.o = {};
  toast('Quête abandonnée. ' + (qtPers(Q.d) ? qtPers(Q.d).n : 'Il') + ' la propose toujours');
  toastT = 3;
  persist();
  qtSync();
}
// l'étape « donner » : tu as ce qu'il faut ?
function qtPeutDonnerEtape(E) {
  if (E.plat) return (vieS().pl[E.plat] || 0) > 0;
  return matPeut(qtPrixEtape(E));
}
function qtDonner(Q) {
  const E = qtEtape(Q),
    p = qtPers(Q.d);
  if (!E || E.t !== 'donner' || !p) return false;
  if (!qtPeutDonnerEtape(E)) {
    toast(E.plat ? 'Tu n’as pas ' + VIE_T.plats[E.plat].un + ' dans ta besace' : matPourquoi(qtPrixEtape(E)));
    SND.play('tick');
    return false;
  }
  if (E.plat) vieS().pl[E.plat]--;
  else if (!matPayer(qtPrixEtape(E), 'quete')) return false;
  SND.play('place');
  qtAvance(Q);
  lobSync();
  return true;
}
// ce que rapporte une quête d'habitant : l'or et les éclats de sa taille, plus forts sur une île plus évoluée
function qtGain(D) {
  const T = QT_T.hab,
    k = 1 + T.parNiveau * (qtNiv() - 1),
    r5 = v => Math.round(v / 5) * 5;
  return { or: r5((T.or[D.rec] || T.or.petit) * k), ecl: r5((T.eclats[D.rec] || 0) * k) };
}
const qtGainTexte = g =>
  [
    g.or && '+' + g.or + ' or',
    g.ecl && '+' + g.ecl + ' éclats',
    g.az && '+' + g.az + ' Alzium',
    g.mb && '+' + g.mb + ' Marbrufle'
  ]
    .filter(Boolean)
    .join(' · ');
// donner un gain : l'or, les éclats (au héros incarné), l'Alzium, le Marbrufle ; ils volent jusqu'aux compteurs depuis (x, z)
function qtPayer(g, x, z) {
  const de = x === undefined ? undefined : { x, y: hAt(x, z) + 1.4, z };
  if (g.or) save.gold += g.or;
  if (g.ecl) save.sh[tHero] += g.ecl;
  if (typeof gainsVol === 'function' && (g.or || g.ecl)) gainsVol({ de, or: g.or, ecl: g.ecl });
  if (g.az || g.mb) matGagner({ az: g.az, mb: g.mb }, de);
}
function qtFinir(Q) {
  const s = qtS(),
    D = Q.D || qtDef(Q.id),
    p = qtPers(Q.d),
    N = p ? vieN(p) : null,
    g = qtGain(D);
  Q.st = 2;
  s.f[D.id] = (s.f[D.id] || 0) + 1;
  s.tot = (s.tot || 0) + 1;
  qtPayer(g, N ? N.x : undefined, N ? N.z : undefined);
  if (p) {
    const m = vieMem(p);
    m.s = (m.s || 0) + 1;
    vieAmitie(p, VIE_T.amitie.service, 'service');
    if (N) {
      N.vmerci = performance.now() + 2600;
      vieBulle(N, vieTexte(D.merci || vieTire(QT_DIT.merci), p), 4200);
    }
  }
  qtEv('service');
  if (typeof qsSemFait === 'function') qsSemFait('voisins'); // (lot A) « les bons voisins »
  qtAnnonce('Quête finie · ' + D.n + ' · ' + qtGainTexte(g), 'rec');
  SND.play('coin');
  VV.hu = null;
  persist();
  lobSync();
  qtSync();
}
// ---- l'humeur : un service rendu monte un peu l'humeur du village (une ligne de plus dans le détail du lot 1 : vieHumeurCalc appelle qtHumeur)
function qtEv(k, v) {
  const s = qtS();
  if (!Array.isArray(s.ev)) s.ev = [];
  s.ev.push({ k, t: Date.now(), v: v === undefined ? 1 : v });
  if (s.ev.length > 40) s.ev.splice(0, s.ev.length - 40);
  VV.hu = null;
}
function qtHumeur(met, now) {
  if (!qtOn()) return;
  const B = QT_T.hab.humeur;
  let a = 0;
  for (const e of qtS().ev || [])
    if (e.k === 'service') {
      const h = (now - e.t) / 3.6e6;
      if (h >= 0 && h < B[1]) a += B[0] * (e.v || 1) * (1 - h / B[1]);
    }
  met('Des services rendus aux habitants', Math.min(QT_T.hab.humeurMax, a));
  if (typeof qtFxHumeur === 'function') qtFxHumeur(met, now);
}
// ---- parler à un villageois : ce que ça fait avancer. Rend la quête à montrer dans sa fiche (ou null)
function qtParler(p) {
  if (!qtOn() || !p) return null;
  let vue = null;
  for (const Q of qtActives()) {
    qtLie(Q, Q.D || qtDef(Q.id));
    const E = Q.D && qtEtape(Q);
    if (!E) continue;
    if (Q.d === p.id) {
      vue = vue || Q;
      if (E.t === 'rendre' && !vieBoude(p)) {
        qtAvance(Q);
        return Q;
      }
    } else if (Q.a === p.id && E.t === 'parler' && !vieBoude(p)) {
      const N = vieN(p),
        d = qtPers(Q.d);
      if (N) vieBulle(N, vieTexte(Q.D.ditAmi || vieTire(QT_DIT.ami), p, { autre: d ? d.n : '' }), 3800);
      qtAvance(Q);
      return null; // sa fiche s'ouvre comme d'habitude, la bulle dit le reste
    }
  }
  return vue || qtDe(p)[0] || null;
}
// la quête que ce villageois porte (celle qu'il propose ou que tu fais pour lui), et la marque au-dessus de sa tête
function qtMarque(N) {
  const p = N.P;
  if (!p || !qtOn() || vieBoude(p) || vieBrute()) return '';
  let m = '';
  for (const Q of qtS().h) {
    if (Q.st === 2) continue;
    if (Q.d === p.id) {
      if (Q.st === 0) m = m || 'qnew';
      else {
        const E = qtEtape({ D: Q.D || qtDef(Q.id), e: Q.e });
        if (E && (E.t === 'rendre' || (E.t === 'donner' && qtPeutDonnerEtape(E)))) return 'qfin';
        m = m || 'qcours';
      }
    } else if (Q.st === 1 && Q.a === p.id) {
      const E = qtEtape({ D: Q.D || qtDef(Q.id), e: Q.e });
      if (E && (E.t === 'parler' || E.t === 'offrir')) return 'qcible';
    }
  }
  return m;
}
// ce qu'il dit quand tu passes près de lui (lobby/vie-pnj.js : viePhrase) : sa demande, un rappel
function qtPhrase(N) {
  const p = N.P;
  if (!p || !qtOn()) return null;
  const Q = qtDe(p)[0];
  if (!Q || Math.random() > 0.75) return null;
  const D = qtDef(Q.id);
  if (!D) return null;
  return vieTexte(Q.st === 0 ? vieTire(QT_DIT.appel) : D.rappel || vieTire(QT_DIT.rappel), p);
}
// ---- les règles lentes : deux fois par seconde (appelé à chaque image par lobby/boucle.js : qtImage, lobby/quetes-monde.js)
function qtTick(now) {
  if (now - QQ.t < 500) return;
  const pas = Math.min(2, (now - (QQ.t || now)) / 1000);
  QQ.t = now;
  if (!qtOn()) return;
  if (!PAY.pnj.some(N => N.P)) return; // les villageois ne sont pas encore là
  const s = qtS();
  if (qtTirage() && QQ.neuf) {
    const n = QQ.neuf;
    setTimeout(() => {
      if (qtOn())
        qtAnnonce(
          n > 1 ? n + ' habitants ont besoin de toi aujourd’hui' : 'Un habitant a besoin de toi aujourd’hui',
          'new'
        );
    }, 3500);
  }
  let chg = false;
  for (const H of qtPorteurs()) {
    const E = qtEtape(H);
    if (!E) continue;
    // celui qui demandait est parti du village : la quête s'en va avec lui
    if (!H.ch && !H.c && !qtPers(H.d)) {
      H.st = 2;
      chg = true;
      continue;
    }
    if (qtEtapeVue(H, E, pas)) {
      qtAvance(H);
      chg = true;
    }
  }
  if (typeof qtChoixTick === 'function') qtChoixTick(now, pas);
  if (typeof qtChapTick === 'function') qtChapTick(now, pas);
  if (chg) persist();
  void s;
}
// redessine ce qui est ouvert (le journal, la fiche)
function qtSync() {
  if (typeof qtJournalSync === 'function') qtJournalSync();
  if (typeof vieFicheSync === 'function') vieFicheSync();
}
// ---- le bouton DEV du lot et ses outils (lobby/dev.js : ldevDraw)
function qtDevHtml(B) {
  if (!vieIci() || !vieOn()) return '';
  const on = vieOpts().l2 !== 0;
  let h = B('qt:l2', 'Le livre · lot 2 : les quêtes : ' + (on ? 'oui' : 'non'), on);
  if (on) {
    const s = qtS(),
      v = s.c.v,
      C = typeof qtChapPorteur === 'function' ? qtChapPorteur() : null;
    h +=
      B('qt:jour', '· Tirer de nouvelles demandes d’habitants (' + s.h.filter(Q => Q.st === 0).length + ' proposées)') +
      B('qt:etape', '· Finir l’étape en cours de mes quêtes d’habitants') +
      B('qt:vis', v ? '· Renvoyer le visiteur (' + v.id + ')' : '· Faire venir le visiteur suivant') +
      QT_CHOIX.map(D => B('qt:v:' + D.id, '·· Visiteur : ' + D.n, !!(v && v.id === D.id))).join('') +
      B('qt:fx', '· Finir toutes les suites des visiteurs (' + s.fx.length + ')') +
      B('qt:ch1', '· Histoire : (re)vivre le chapitre 1', !!(C && C.ch === 1)) +
      B('qt:ch2', '· Histoire : (re)vivre le chapitre 2', !!(C && C.ch === 2)) +
      B('qt:chE', '· Histoire : finir l’étape en cours') +
      B('qt:raz', '· Remettre les quêtes à zéro');
  }
  return h;
}
function qtDev(a) {
  if (typeof a !== 'string' || !a.startsWith('qt:')) return false;
  if (a === 'qt:l2') {
    vieOptPose('l2', vieOpts().l2 !== 0 ? 0 : 1);
    if (!qtOn() && typeof qtEteindre === 'function') qtEteindre();
    return true;
  }
  if (!qtOn()) return true;
  const s = qtS();
  if (a === 'qt:jour') {
    s.hier = [];
    s.h = s.h.filter(Q => Q.st === 1);
    qtTirage(true);
    toast(s.h.filter(Q => Q.st === 0).length + ' demandes d’habitants');
  } else if (a === 'qt:etape') {
    const L = qtActives();
    for (const Q of L) {
      qtLie(Q, Q.D || qtDef(Q.id));
      if (Q.D) qtAvance(Q);
    }
    if (!L.length) toast('Aucune quête d’habitant en cours');
  } else if (a === 'qt:vis') {
    if (s.c.v) qtVisPartir(true);
    else qtVisVenir();
  } else if (a.startsWith('qt:v:')) {
    if (s.c.v) qtVisPartir(true);
    qtVisVenir(a.slice(5), true);
  } else if (a === 'qt:fx') {
    for (const f of s.fx) f.fin = Date.now() - 1;
    qtFxTick(Date.now());
    toast('Les suites des visiteurs sont finies');
  } else if (a === 'qt:ch1' || a === 'qt:ch2') qtChapLancer(+a[5], true);
  else if (a === 'qt:chE') {
    const C = qtChapPorteur();
    if (C) qtAvance(C);
    else toast('Aucun chapitre en cours');
  } else if (a === 'qt:raz') {
    delete save.qt;
    if (typeof qtEteindre === 'function') qtEteindre();
    toast('Les quêtes repartent de zéro');
  }
  persist();
  qtSync();
  return true;
}
