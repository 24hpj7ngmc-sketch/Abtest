// « Dernières avancées » (étape 7 de l'Atelier pro, commande de Frédéric du 03/12, 23 h 09 ; croquis « Croquis-accueil-avancees-v3 ») :
// « tu me remplaces l'onglet Reprendre par les avant / pendant / après. En un coup d'œil, j'aimerais pouvoir voir les dernières avancées de
// mon collègue. » Sur l'accueil, à la place de Reprendre (même place, à peu près la même hauteur) : une rangée de cartes étroites qui glisse
// de côté, la plus récente à gauche, 12 au plus ; « Tout voir » : la grille de ces cartes (#apav), avec le détail sous chaque image.
// Une avancée, c'est le travail du dessinateur (et de son Claude), daté par git (DATES_DEPOT, fabriquer.py dates()) :
// - un modèle de dessin/modeles/ créé ou changé (DATES_DEPOT.m) : une carte par modèle ; sa date : la plus récente de son fichier et des
//   croquis qu'il nomme (origine.dessin, dessins) ;
// - un croquis de dessin/images/ (DATES_DEPOT.i) qu'aucun modèle ne nomme (ni par origine.dessin ou dessins, ni par le début de son nom,
//   comme « Comparer » les trouve : dragon-feu-… → dragon.feu) : une carte dont la 3D est « en attente ».
// Ce qui est fait sur ce téléphone (retouches, scènes, dessins de Planche) n'y est pas : la collection Récents et la page « Modifiés »
// (l'ancien Reprendre, 12-modifs.js, en bas de « Tout voir »).
// Dans une carte, de haut en bas : le nom court (MODELS[k].court, sinon le nom sans parenthèses), la date, puis trois images :
// - AVANT : son croquis (origine.dessin, sinon le premier de .dessins) ; sinon « pas de croquis » en pointillés ;
// - PENDANT : la première 3D. Pour une variante (MODELS[k].depuis : tête 2 ← dragon feu), le modèle de départ tel qu'il est (comme le
//   « Pendant » de Comparer pour une famille) ; sinon la plus ancienne version que Comparer connaît (VERSIONS_GZ), faite en image d'avance
//   par dessin/vignettes.js --versions (dessin/vignettes/versions/, PREMIERES_DEPOT) ; sans elle : « 1 seule version » en pointillés ;
// - APRÈS : le modèle d'aujourd'hui (sa vignette), bord vert ; sans 3D (un croquis seul) : « en attente » en pointillés.
// Toucher : la carte (son nom) ou APRÈS ouvrent le modèle sur la page 3D ; AVANT, le croquis en grand ; PENDANT, Comparer entre la première
// 3D et aujourd'hui (si Comparer la connaît ; sinon, le modèle).
const AV_MAX = 12;
// (dessin/vignettes.js --versions) les premières versions trouvées, et les modèles d'aujourd'hui mis de côté le temps d'une photo
const AV_PREM = { f: {}, garde: {} };
// un chemin de dessin/images/ (« divers/x.png » ou « images/divers/x.png ») → « images/divers/x.png »
const cheminImage = p => (String(p).startsWith('images/') ? String(p) : 'images/' + p);
// les croquis qu'un modèle nomme : origine.dessin d'abord, puis .dessins
function croquisNommes(f) {
  if (!f) return [];
  const l = [];
  if (f.origine && typeof f.origine.dessin === 'string') l.push(f.origine.dessin);
  if (Array.isArray(f.dessins)) for (const p of f.dessins) if (typeof p === 'string') l.push(p);
  return [...new Set(l.map(cheminImage))];
}
// la fonction d'un modèle « page|clé » : sur cette page, ou dans le lot de son île s'il est chargé (12-lots.js) ; sinon null
const fonctionAv = (page, k) => (page === PAGE ? MODELS[k] : fonctionModele(page + '|' + k)) || null;
// le nom d'un croquis seul : son nom de fichier, avec une majuscule
const nomCroquis = p => {
  const n = nomDessin(p);
  return n.charAt(0).toUpperCase() + n.slice(1);
};
// « 01/12 »
const jourMois = q => {
  const d = new Date(q);
  return isNaN(d) ? '' : String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
};

// toutes les avancées, la plus récente d'abord : { cle, q (ms), n (nom court), nom (nom entier), et pour un modèle : r (« page|clé »), k,
// page, e (deRef), avant (chemin du croquis ou null), dep (« page|clé » du modèle de départ, pour une variante), prem ([date, versions,
// empreinte de l'image, date où il apparaît] de PREMIERES_DEPOT), nv (nombre de versions) ; pour un croquis seul : p (son chemin) }
function avancees() {
  const D = DATES_DEPOT || {},
    P = typeof PREMIERES_DEPOT !== 'undefined' && PREMIERES_DEPOT ? PREMIERES_DEPOT : {},
    out = [],
    nommes = new Set(),
    debuts = [];
  // les croquis que nomment les modèles de cette page (ceux du jeu aussi)
  for (const k in MODELS) for (const p of croquisNommes(MODELS[k])) nommes.add(p);
  for (const r in D.m || {}) {
    const i = r.indexOf('|'),
      page = r.slice(0, i),
      k = r.slice(i + 1),
      e = deRef(r);
    // le début du nom des croquis de ce modèle (« dragon.feu » → « dragon-feu »), comme Comparer les trouve sans liste
    if (k.includes('.')) debuts.push(k.split('.').join('-'));
    if (e.ici && (!e.it || estSupprime(e.it))) continue;
    // un modèle d'une autre île : son lot donne son nom court et ses croquis (chargé une fois, puis l'accueil se refait)
    if (!e.ici && LOT.etat[page] !== 'pret' && LOT.etat[page] !== 'erreur' && LOTS_FICHIER[page])
      chargerLot(page).then(ok => ok && rafraichirAcc());
    const f = fonctionAv(page, k),
      cr = croquisNommes(f);
    for (const p of cr) nommes.add(p);
    const qs = [enMs(D.m[r]), ...cr.map(p => enMs((D.i || {})[p]))];
    const dep = f && typeof f.depuis === 'string' && fonctionAv(page, f.depuis) ? page + '|' + f.depuis : null;
    const nom = (e.it && e.it.n) || (f && f.nom) || e.n,
      prem = P[r] || null;
    out.push({
      cle: 'm:' + r,
      r,
      k,
      page,
      e,
      q: Math.max(...qs),
      // à date égale (un même fichier) : le modèle commencé le plus récemment d'abord (la tête 2 avant le dragon de départ)
      q0: (prem && enMs(prem[3] || prem[0])) || enMs(D.m[r]),
      n: (f && f.court) || nomCourt(nom),
      nom,
      // son croquis : le premier qu'il nomme et qui est dans dessin/images/
      avant: cr.find(p => (IMAGES_DEPOT || []).includes(p)) || null,
      dep,
      prem,
      nv: prem ? prem[1] : 1
    });
  }
  // les croquis qu'aucun modèle ne nomme : la 3D est en attente
  for (const p in D.i || {}) {
    if (nommes.has(p)) continue;
    const nf = p.split('/').pop();
    if (debuts.some(d => nf.startsWith(d))) continue;
    const q = enMs(D.i[p]);
    out.push({ cle: 'i:' + p, p, q, q0: q, n: nomCroquis(p), nom: nomCroquis(p), avant: p, nv: 0 });
  }
  return out.sort((a, b) => b.q - a.q || b.q0 - a.q0 || a.n.localeCompare(b.n, 'fr'));
}

// ---------------------------------------------------------------- toucher
// le modèle sur la page 3D ; un croquis seul : en grand
function ouvrirAvancee(a) {
  if (a.e) return ouvrirDepuisAcc(a.e);
  voirCroquisAv(a);
}
// le croquis en grand, avec son détail ; et le modèle en 3D, s'il y en a un
function voirCroquisAv(a) {
  const p = a.avant;
  if (!p) return ouvrirAvancee(a);
  feuilleM(a.n, c => {
    const im = cree('img', 'mmimage');
    im.src = p;
    im.alt = nomDessin(p);
    c.appendChild(im);
    const q = (DATES_DEPOT.i || {})[p];
    texteM(c, 'Son croquis' + (q ? ' · reçu le ' + jourMois(enMs(q)) : '') + ' · ' + nomDessin(p));
    if (a.e) {
      texteM(c, ligneAv(a, 1) + ' · ' + ligneAv(a, 2));
      c.appendChild(
        bouton('Voir « ' + a.n + ' » en 3D', false, () => {
          fermerM();
          ouvrirAvancee(a);
        })
      );
    } else texteM(c, 'La 3D est en attente : son Claude ne l’a pas encore fabriquée.');
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}
// Comparer entre la première 3D et aujourd'hui (le modèle s'ouvre d'abord) ; sans première 3D connue (ou d'une autre île) : le modèle
function comparerAvancee(a) {
  const e = a.e;
  if (!e || !e.ici || !e.it || !(a.dep || (a.prem && a.prem[2]))) return ouvrirAvancee(a);
  P3.ctx = TOUT;
  fermerAccueil();
  const choisir = async () => {
    if (!(await entrerComparer())) return;
    const L = CP.etats,
      maint = k => L.findIndex(x => x.type === 'maintenant' && x.k === k),
      apres = maint(a.k),
      avant = a.dep
        ? maint(a.dep.slice(a.dep.indexOf('|') + 1))
        : L.findIndex(x => x.type === 'version' && x.k === a.k);
    if (apres < 0 || avant < 0 || avant === apres) return;
    CP.choix = [avant, -1, apres];
    majBarresCp();
    await preparerChoisis(true);
  };
  if (S.it !== e.it || CHG.it) ouvrirModele(e.it, { recentrer: true }, choisir);
  else choisir();
}

// ---------------------------------------------------------------- les cartes
const ETAPES_AV = [
  ['avant', 'AVANT', 'Avant'],
  ['pendant', 'PENDANT', 'Pendant'],
  ['apres', 'APRÈS', 'Après']
];
// la ligne grise d'une étape (sous l'image dans « Tout voir », dans l'agrandissement, et pour les lecteurs d'écran)
function ligneAv(a, i) {
  if (i === 0) return a.avant ? 'son croquis' : 'pas de croquis';
  if (i === 1) {
    if (!a.e) return 'en attente';
    if (a.dep) return '1re 3D · départ : ' + nomEtapeAv(a.dep);
    if (a.prem && a.prem[2]) return '1re 3D · ' + jourMois(enMs(a.prem[0]));
    return '1 seule version';
  }
  if (!a.e) return 'en attente';
  return a.n + (a.q ? ' · ' + quandModif(a.q) : '');
}
// le nom court d'un modèle « page|clé » (celui de Comparer : MODELS[k].court, sinon le nom sans parenthèses)
function nomEtapeAv(r) {
  const i = r.indexOf('|'),
    f = fonctionAv(r.slice(0, i), r.slice(i + 1)),
    e = deRef(r);
  return (f && f.court) || nomCourt((e.it && e.it.n) || (f && f.nom) || e.n);
}
// ce que montre une étape : une image (élément), ou un texte en pointillés
function contenuAv(a, i) {
  if (i === 0) {
    if (!a.avant) return { vide: 'pas de croquis' };
    const im = cree('img');
    im.src = a.avant;
    im.alt = '';
    im.loading = 'lazy';
    im.decoding = 'async';
    im.onerror = () => im.remove();
    return { img: im };
  }
  if (!a.e) return { vide: 'en attente' };
  if (i === 2) return { img: imgVignette(a.r, a.e.it ? a.e.it.groupe : '') };
  if (a.dep) return { img: imgVignette(a.dep, a.e.it ? a.e.it.groupe : '') };
  if (a.prem && a.prem[2]) {
    const im = cree('img');
    im.src = 'vignettes/versions/' + a.page.replace('.html', '') + '/' + fichierVig(a.k) + '?' + a.prem[2];
    im.alt = '';
    im.loading = 'lazy';
    im.decoding = 'async';
    im.onerror = () => im.remove();
    return { img: im };
  }
  return { vide: '1 seule version' };
}
// une carte : le nom et la date (toucher : le modèle), puis AVANT, PENDANT, APRÈS (chacune se touche) ; detail : la ligne grise sous chaque
// image et le nombre de versions (« Tout voir »)
function carteAvancee(a, detail) {
  const w = cree('div', 'avc');
  w.dataset.m = a.cle;
  const t = btnAcc(
    'avtete',
    () => ouvrirAvancee(a),
    cree('b', '', a.n),
    cree('span', 'avqd', quandModif(a.q) + (detail && a.nv > 1 ? ' · ' + a.nv + ' versions' : ''))
  );
  t.setAttribute('aria-label', (a.e ? 'Ouvrir ' : 'Voir le croquis ') + a.nom);
  w.appendChild(t);
  ETAPES_AV.forEach(([cls, lab, nom], i) => {
    const c = contenuAv(a, i);
    const b = btnAcc('avet av' + cls + (c.vide ? ' avvide' : ''), () =>
      i === 0 && a.avant ? voirCroquisAv(a) : i === 1 ? comparerAvancee(a) : ouvrirAvancee(a)
    );
    b.dataset.e = cls;
    const box = cree('span', 'avim');
    box.appendChild(cree('span', 'avlab', lab));
    if (c.vide) box.appendChild(cree('span', 'avvt', c.vide));
    else box.appendChild(c.img);
    b.appendChild(box);
    const l = ligneAv(a, i);
    if (detail) b.appendChild(cree('span', 'avlig', c.vide ? '' : l));
    b.setAttribute('aria-label', nom + ' : ' + l);
    w.appendChild(b);
  });
  return w;
}
// la page « Dernières avancées » (Tout voir) : la grille de toutes les cartes, avec le détail ; en bas, ce qui a été modifié sur ce
// téléphone (la page « Modifiés », l'ancien Reprendre)
function remplirAvanceesAcc() {
  const c = $('#apav');
  c.innerHTML = '';
  teteAcc(
    c,
    'Dernières avancées',
    'Le travail de ton collègue, du plus récent au plus ancien : avant (son croquis), pendant (la première 3D), après (aujourd’hui).'
  );
  const L = avancees();
  const g = cree('div', 'aavgrille');
  g.id = 'aavtout';
  if (!L.length) g.appendChild(cree('p', 'avide', 'Les avancées de ton collègue apparaîtront ici.'));
  for (const a of L) g.appendChild(carteAvancee(a, true));
  c.appendChild(g);
  sectionAcc(c, 'Sur ce téléphone');
  const m = cree('div', 'agroupe');
  m.appendChild(
    ligneAcc({
      ic: 'horloge',
      titre: 'Modifiés',
      sous: 'Tes retouches, tes scènes, tes dessins de Planche',
      fn: () => allerPageAcc('modifs'),
      id: 'aavmodifs'
    })
  );
  c.appendChild(m);
}

// ---------------------------------------------------------------- pour dessin/vignettes.js --versions
// la première version de chaque modèle de dessin/modeles/ de cette page, comme Comparer la trouve (chercherEtats : les versions de
// VERSIONS_GZ, de la plus ancienne à la plus récente, qui changent le modèle ; la dernière, si c'est le modèle d'aujourd'hui, n'en est pas
// une) : { clé: { n: nombre de versions, avec celle d'aujourd'hui, d: date de la première (ou '' : une seule version), d0: date de la plus
// ancienne version où le modèle existe déjà (même pareille à aujourd'hui : pour ranger les cartes à date égale) } }
async function premieresVersions() {
  const V = await versionsDecodees(),
    out = {};
  for (const k of PROP) {
    const it = parCle(k);
    if (!it || typeof MODELS[k] !== 'function') continue;
    const ctx = ctxPour(it, 1, { el: it.el0 || 'feu', sel: {} });
    let act;
    try {
      act = empreinteDe(MODELS[k], ctx);
    } catch (_) {
      continue;
    }
    const vers = [];
    let d0 = '';
    for (const f in V)
      for (const v of V[f].slice().reverse()) {
        if (v.M === undefined) v.M = modelesDe(v.texte);
        const M = v.M;
        if (!M || !Object.prototype.hasOwnProperty.call(M, k) || typeof M[k] !== 'function') continue;
        if (!d0) d0 = v.d;
        let e;
        try {
          e = empreinteDe(M[k], ctx);
        } catch (_) {
          continue;
        }
        if (vers.length && vers[vers.length - 1].e === e) continue;
        vers.push({ e, d: v.d, f: M[k] });
      }
    if (vers.length && vers[vers.length - 1].e === act) vers.pop();
    AV_PREM.f[k] = vers.length ? vers[0].f : null;
    out[k] = { n: vers.length + 1, d: vers.length ? vers[0].d : '', d0 };
  }
  return out;
}
// la première version d'un modèle à la place de celle d'aujourd'hui (le temps de sa photo), puis celle d'aujourd'hui remise
function montrerPremiere(k) {
  if (!AV_PREM.f[k]) return false;
  if (!(k in AV_PREM.garde)) AV_PREM.garde[k] = MODELS[k];
  MODELS[k] = AV_PREM.f[k];
  cache.clear();
  return true;
}
function remettrePremiere(k) {
  if (!(k in AV_PREM.garde)) return;
  MODELS[k] = AV_PREM.garde[k];
  delete AV_PREM.garde[k];
  cache.clear();
}
