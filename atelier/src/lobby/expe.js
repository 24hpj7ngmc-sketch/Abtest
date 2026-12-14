// [lobby/expe.js] (le livre, lot 5) L'état et les règles des expéditions : le bouton du lot, la sauvegarde (une seule clé nouvelle : save.l5), le Port des nuages (on le bâtit
// à l'Atelier des bâtisseurs comme le Moulin : lobby/bientot.js passe par l3Ouv et l3B), le départ (un îlot, un compagnon qui ne part pas en partie avec moi, une durée),
// le butin tiré au départ et gardé dans la cale, le retour (annoncé, même si le jeu était fermé), le déchargement au Port, les outils DEV. Les chiffres : L5_T (lobby/expe-table.js).
const L5 = { sale: 1, eclair: 0 };
// ---- où et quand : l'île d'essai à soi, avec les lots 3 (le Port est une de ses places) et 4 (les compagnons) allumés, et son propre bouton DEV
const l5On = () =>
  vieIci() && vieOpts().l5 !== 0 && typeof l3On === 'function' && l3On() && typeof l4On === 'function' && l4On();
// ---- la sauvegarde : save.l5 (nouvelle clé ; les versions d'avant l'ignorent)
function l5S() {
  let s = save.l5;
  if (!s || typeof s !== 'object' || Array.isArray(s)) s = save.l5 = {};
  // le Port : même forme que le Moulin du lot 3 { l: le niveau fini, fin: la fin du chantier (ms) ou 0, r, t }
  if (!s.port || typeof s.port !== 'object' || Array.isArray(s.port)) s.port = { l: 0, fin: 0, r: 0, t: Date.now() };
  for (const k of ['l', 'fin', 'r', 't']) if (!Number.isFinite(s.port[k])) s.port[k] = k === 't' ? Date.now() : 0;
  // l'expédition en cours (une à la fois : un seul bateau) : { i: l'îlot, e: le compagnon, d: la durée, dep, fin (ms), b: le butin dans la cale, el: 'meme' | 'contraire' | '', vu: le retour annoncé }
  // ex2 : le deuxième bateau (Port de niveau L5_T.bateau.deux ; 14/12), même forme ; les versions d'avant l'ignorent
  for (const k of ['ex', 'ex2'])
    if (s[k] && (typeof s[k] !== 'object' || !L5_ILOTS[s[k].i] || !L4_COMP[s[k].e] || !Number.isFinite(s[k].fin)))
      s[k] = null;
  if (!Array.isArray(s.jr)) s.jr = []; // le carnet : les dernières sorties { i, e, d, fin, txt }
  for (const k of ['pieces', 'graines', 'nb']) if (!Number.isFinite(s[k])) s[k] = 0; // les pièces pour la Forge, les graines en attente de la Serre, le nombre de sorties
  if (!Array.isArray(s.semis)) s.semis = []; // les graines plantées à la Serre qui poussent : { n, fin (ms) }
  s.semis = s.semis.filter(g => g && g.n > 0 && Number.isFinite(g.fin));
  return s;
}
const l5P = () => l5S().port,
  l5Niv = () => (l5On() ? l5P().l : 0),
  l5Bati = () => l5Niv() >= 1,
  // les bateaux : un, deux à partir du Port de niveau L5_T.bateau.deux ; les sorties en cours
  l5NbBat = () => (l5Niv() >= L5_T.bateau.deux ? 2 : 1),
  l5Xs = () => (l5On() ? [l5S().ex, l5S().ex2].filter(Boolean) : []),
  // la sortie à montrer : un bateau rentré d'abord (son butin attend), sinon la première en cours
  l5Ex = () => {
    const L = l5Xs();
    return L.find(x => Date.now() >= x.fin) || L[0] || null;
  },
  l5Rentre = () => {
    const x = l5Ex();
    return !!x && Date.now() >= x.fin;
  },
  // le compagnon est-il parti (ou encore sur le pont, le butin pas déchargé) ?
  l5DeQui = e => l5Xs().find(x => x.e === e) || null,
  l5Absent = e => !!l5DeQui(e),
  // un bateau à quai, libre de partir ('ex' ou 'ex2'), ou ''
  l5Libre = () => {
    const s = l5S();
    if (!s.ex) return 'ex';
    return l5NbBat() > 1 && !s.ex2 ? 'ex2' : '';
  },
  l5Ilot = i => L5_ILOTS[i],
  l5IlotOuvert = i => i < l5Niv(),
  l5ElN = e => (typeof EL === 'object' && EL[e] && EL[e].n) || e;
// ---- le lien des éléments : son élément est celui de l'îlot (« meme »), le contraire, ou rien
function l5Lien(i, e) {
  const el = l5Ilot(i).el;
  if (e === el) return 'meme';
  if (L5_T.comp.contraires[e] === el) return 'contraire';
  return '';
}
// le butin est multiplié par : le niveau du Port, la compétence du compagnon, son élément face à l'îlot
function l5Mult(i, e) {
  const c = Math.max(1, Math.min(6, (typeof l4C === 'function' && l4C(e).c) || 1)),
    lien = l5Lien(i, e);
  return (
    L5_T.port.riche[Math.max(1, Math.min(6, l5P().l || 1))] *
    L5_T.comp.riche[c] *
    (lien === 'meme' ? L5_T.comp.meme : lien === 'contraire' ? L5_T.comp.contraire : 1) *
    (typeof l6ExpeK === 'function' ? l6ExpeK(i) : 1) // (lot B) l'îlot du jour de l'Observatoire, le Phare la nuit
  );
}
// combien de temps (ms) : Zéphyr qui répare les voiles au Port fait gagner du temps (son bonus du lot 4) ; le DEV a sa sortie éclair
function l5Duree(dk) {
  if (save.dev && L5.eclair) return L5_T.devSecondes * 1000;
  const k = typeof l4Bonus === 'function' ? l4Bonus('port') : 1;
  return Math.round((L5_T.durees[dk].h * 3.6e6) / Math.max(1, k));
}
// le butin, tiré au départ (il ne change plus : ce qu'on voit au retour est ce qui a été trouvé)
function l5Tirer(i, e, dk, rnd) {
  rnd = rnd || Math.random;
  const I = l5Ilot(i),
    f = L5_T.durees[dk].f,
    m = l5Mult(i, e),
    b = { or: 0, ecl: 0, az: 0, mb: 0, piece: 0, oeuf: 0, graine: 0, plans: [] };
  for (const k in I.r) {
    const [a, z] = I.r[k];
    b[k] = Math.round((a + rnd() * (z - a)) * f * m);
  }
  for (const k in I.t) {
    const moy = I.t[k] * f * m;
    let n = Math.floor(moy) + (rnd() < moy - Math.floor(moy) ? 1 : 0);
    if (k === 'plan') for (; n > 0; n--) b.plans.push(I.plans[Math.floor(rnd() * I.plans.length)]);
    else b[k] = n;
  }
  return b;
}
// ce qu'on peut attendre (pour la page du départ) : [mini, maxi] de chaque ressource, et les trouvailles possibles
function l5Attendu(i, e, dk) {
  const I = l5Ilot(i),
    f = L5_T.durees[dk].f,
    m = l5Mult(i, e),
    o = {};
  for (const k in I.r) o[k] = [Math.round(I.r[k][0] * f * m), Math.round(I.r[k][1] * f * m)];
  return { r: o, t: Object.keys(I.t) };
}
// pourquoi ce compagnon ne peut pas partir ('' : il peut)
function l5CompPourquoi(e) {
  if (!L4_COMP[e]) return 'Inconnu';
  const why = l4CompPourquoi(e);
  if (why) return why;
  if (l4Equipe().includes(e))
    return (
      (l4Elle(e) ? 'Elle' : 'Il') +
      ' part en partie avec toi : laisse-' +
      (l4Elle(e) ? 'la' : 'le') +
      ' d’abord au Hall des héros'
    );
  return '';
}
const l5Comps = () => L4_COMPS.filter(e => !l4CompPourquoi(e));
// pourquoi on ne peut pas larguer les amarres ('' : on peut)
function l5Pourquoi(i, e, dk) {
  if (!l5On()) return 'Le lot est éteint';
  if (!l5Bati()) return 'Le Port n’est pas encore bâti';
  if (typeof qsSansBateau === 'function' && qsSansBateau())
    return 'Il manque un bateau : le chapitre 3 de l’histoire en donne un'; // (lot A)
  if (!l5Libre())
    return l5Rentre()
      ? 'Décharge d’abord le butin du bateau'
      : l5NbBat() > 1
        ? 'Les deux bateaux sont partis'
        : 'Le bateau est déjà parti';
  if (!l5Ilot(i)) return 'Choisis un îlot';
  if (!l5IlotOuvert(i)) return 'Il faut un Port de niveau ' + (i + 1);
  if (!L5_T.durees[dk]) return 'Choisis une durée';
  if (!e) return 'Choisis qui part';
  return l5CompPourquoi(e);
}
function l5Partir(i, e, dk) {
  const why = l5Pourquoi(i, e, dk);
  if (why) {
    toast(why);
    return false;
  }
  const s = l5S(),
    now = Date.now();
  const k = l5Libre();
  s[k] = { i, e, d: dk, dep: now, fin: now + l5Duree(dk), b: l5Tirer(i, e, dk), el: l5Lien(i, e), vu: 0 };
  s.nb++;
  toast('⛵ ' + l4CompNom(e) + ' largue les amarres vers ' + l5Ilot(i).n + ' · retour dans ' + l5Reste(s[k].fin), {
    marque: 'rec'
  });
  toastT = 3.4;
  SND.play('pure');
  L5.sale = 1;
  persist();
  return true;
}
// « dans 3 h 20 », « dans 12 min »
function l5Reste(fin) {
  const ms = Math.max(0, fin - Date.now()),
    m = Math.ceil(ms / 60000);
  if (ms < 60000) return Math.max(1, Math.ceil(ms / 1000)) + ' s';
  if (m < 60) return m + ' min';
  const h = Math.floor(m / 60),
    r = m % 60;
  return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : '');
}
// le butin en une phrase : « 120 or, 14 Alzium, 2 pièces pour la Forge »
function l5Resume(b) {
  const L = [];
  for (const k of ['or', 'ecl', 'az', 'mb'])
    if (b[k] > 0) L.push(matSep(b[k]) + ' ' + (k === 'ecl' ? 'éclats' : MAT[k].n));
  for (const k of ['piece', 'oeuf', 'graine']) if (b[k] > 0) L.push(b[k] + ' ' + L5_MOTS[k][b[k] > 1 ? 1 : 0]);
  for (const p of b.plans || []) L.push('plan : ' + ((CAT[p] && CAT[p].n) || p));
  return L.join(', ') || 'rien, cette fois';
}
// le temps passe : le chantier du Port finit, le bateau rentre (annoncé une fois, même si on rouvre le jeu le matin)
function l5Pousse() {
  if (!l5On()) return;
  const s = l5S(),
    P = s.port,
    now = Date.now();
  let change = false;
  if (P.fin > 0 && now >= P.fin) {
    P.fin = 0;
    P.l = Math.min(6, P.l + 1);
    P.t = now;
    change = true;
    toast(
      'Port des nuages : ' +
        (P.l === 1
          ? 'ouvert ! Le bateau volant attend au bout du quai'
          : 'niveau ' + P.l + ' ! Un nouvel îlot : ' + l5Ilot(P.l - 1).n),
      { marque: 'rec' }
    );
    toastT = 3.4;
    SND.play('coin');
  }
  // des graines gardées en attendant la Serre : semées dès qu'elle est bâtie
  if (s.graines > 0 && typeof l3Bati === 'function' && l3Bati('serre')) {
    l5Semer(s.graines);
    s.graines = 0;
    change = true;
  }
  // les graines plantées qui ont fini de pousser : leurs éclats vont dans la réserve de la Serre (à ramasser en passant)
  const murs = s.semis.filter(g => now >= g.fin);
  if (murs.length && typeof l3Bati === 'function' && l3Bati('serre')) {
    s.semis = s.semis.filter(g => now < g.fin);
    l3Pousse();
    let n = 0;
    for (const g of murs) n += g.n;
    const v = Math.round(l3Taux('serre') * L5_T.graine.heures * n);
    l3B('serre').r += v;
    change = true;
    toast(
      'Serre céleste : ' +
        (n > 1 ? n + ' graines ont poussé' : 'ta graine a poussé') +
        ' · +' +
        v +
        ' éclats à ramasser',
      {
        marque: 'rec'
      }
    );
    toastT = 3.4;
  }
  for (const x of [s.ex, s.ex2]) {
    if (!x || x.vu || now < x.fin) continue;
    x.vu = 1;
    change = true;
    toast(
      '⛵ ' +
        l4CompNom(x.e) +
        ' est rentré' +
        (l4Elle(x.e) ? 'e' : '') +
        ' de ' +
        l5Ilot(x.i).n +
        ' ! Le butin attend au Port',
      {
        marque: 'rec'
      }
    );
    toastT = 4;
    SND.play('coin');
  }
  if (change) {
    L5.sale = 1;
    persist();
  }
}
// planter n graines à la Serre : elles poussent L5_T.graine.pousse heures, puis donnent des heures de production d'éclats (l5Pousse)
function l5Semer(n) {
  if (!(n > 0) || typeof l3Bati !== 'function' || !l3Bati('serre')) return 0;
  l5S().semis.push({ n, fin: Date.now() + L5_T.graine.pousse * 3.6e6 });
  return n;
}
// décharger le bateau : tout le butin, d'un coup. Rend le texte du butin (ou '' si rien à décharger)
function l5Decharger() {
  if (!l5Rentre()) return '';
  const s = l5S(),
    x = l5Ex(),
    b = x.b || {},
    e = x.e,
    dits = [];
  if (b.or > 0) save.gold += b.or;
  if (b.ecl > 0) save.sh[tHero] = (save.sh[tHero] || 0) + b.ecl;
  if (b.az > 0 || b.mb > 0) matGagner({ az: b.az || 0, mb: b.mb || 0 });
  if (b.piece > 0) s.pieces += b.piece;
  if (b.oeuf > 0) l3S().oeufs += b.oeuf;
  if (b.graine > 0) {
    const v = l5Semer(b.graine);
    if (v)
      dits.push(
        b.graine +
          (b.graine > 1 ? ' graines plantées' : ' graine plantée') +
          ' à la Serre : des éclats dans ' +
          L5_T.graine.pousse +
          ' h'
      );
    else s.graines += b.graine;
  }
  for (const p of b.plans || []) decoInvPlus(p);
  const am = L5_T.comp.amitie[x.d] || 0;
  if (am && typeof l4AmitiePlus === 'function') l4AmitiePlus(e, am);
  if (typeof l6Evt === 'function') l6Evt('expe'); // (lot B) le défi de la Tour
  if (typeof qsExpe === 'function') qsExpe(x, dits); // (lot A) un morceau de Cœur-de-Braise, une trouvaille de quête de compagnon
  const txt = l5Resume(b);
  s.jr.unshift({ i: x.i, e, d: x.d, fin: x.fin, txt });
  s.jr.length = Math.min(s.jr.length, L5_T.journal);
  if (s.ex === x) s.ex = null;
  else s.ex2 = null;
  if (typeof gainsVol === 'function' && (b.or > 0 || b.ecl > 0))
    gainsVol({ de: l5DeQuai(), or: b.or || 0, ecl: b.ecl || 0 });
  const mot =
    x.el === 'meme'
      ? L5_MOTS.meme
      : x.el === 'contraire'
        ? L5_MOTS.contraire
        : L5_MOTS.retour[s.nb % L5_MOTS.retour.length];
  toast(l4CompNom(e) + ' : « ' + mot + ' » · ' + txt, { marque: 'rec' });
  toastT = 4.2;
  SND.play('coin');
  L5.sale = 1;
  L5.dit = { e, mot, txt, autres: dits };
  persist();
  if (typeof lobSync === 'function') lobSync();
  return txt;
}
// d'où s'envolent les pièces gagnées (lobby/expe-monde.js donne la place du quai)
const l5DeQuai = () => (typeof l5Quai === 'function' ? l5Quai() : undefined);
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES OUTILS DEV (lobby/dev.js)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l5DevHtml(B) {
  if (!vieIci()) return '';
  const on = vieOpts().l5 !== 0;
  let h = B('l5:l5', 'Le livre · lot 5 : les expéditions : ' + (on ? 'oui' : 'non'), on);
  if (on && !l5On()) h += B('l5:rien', '· (le Port se voit avec les lots 3 et 4, au plan du village)');
  if (l5On())
    h +=
      B('l5:bati', '· Bâtir le Port tout de suite (niveau 6 : tous les îlots)') +
      B('l5:eclair', '· Sorties éclair (' + L5_T.devSecondes + ' s) : ' + (L5.eclair ? 'oui' : 'non'), !!L5.eclair) +
      B('l5:rentre', '· Faire rentrer le bateau maintenant') +
      B('l5:raz', '· Remettre le lot 5 à zéro');
  return h;
}
function l5Dev(a) {
  if (typeof a !== 'string' || !a.startsWith('l5:')) return false;
  if (a === 'l5:l5') {
    vieOptPose('l5', vieOpts().l5 !== 0 ? 0 : 1);
    L5.sale = 1;
    if (typeof L3 === 'object') L3.sale = 1;
    return true;
  }
  if (!l5On()) return true;
  const s = l5S();
  if (a === 'l5:bati') {
    s.port.l = 6;
    s.port.fin = 0;
    toast('Port des nuages bâti, niveau 6');
  } else if (a === 'l5:eclair') {
    L5.eclair = L5.eclair ? 0 : 1;
    toast('Sorties éclair : ' + (L5.eclair ? 'oui' : 'non'));
  } else if (a === 'l5:rentre') {
    const L = [s.ex, s.ex2].filter(Boolean);
    for (const x of L) {
      x.fin = Date.now() - 1;
      x.dep = Math.min(x.dep, x.fin - 1);
    }
    if (!L.length) toast('Le bateau est déjà à quai');
  } else if (a === 'l5:raz') {
    delete save.l5;
    L5.eclair = 0;
    toast('Lot 5 remis à zéro');
  }
  L5.sale = 1;
  if (typeof L3 === 'object') L3.sale = 1;
  persist();
  return true;
}
