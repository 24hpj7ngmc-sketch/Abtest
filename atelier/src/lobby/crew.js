// [lobby/crew.js] Le crew (V16.4) et le crew céleste. Contrat : docs/CREW-CONTRAT.md (données Firebase, API NUAGE de interface/nuage.js) et docs/CREW-CELESTE-CONTRAT.md.
// CHEZ SOI : l'île du joueur reste locale (save.vil, save.terr, save.evo sont la vérité, VISIT.on est faux) et elle est publiée : son code (save.monCrew) est créé tout seul en arrière-plan (crewHomeBoot),
// chaque changement part dans iles/<code>/ile (CREW.touch, regroupé) et on écoute iles/<code> : ce qu'un adjoint a bâti est appliqué à SON île et sauvé (crewHomeApply), sans téléporter. CREW.home est vrai chez soi quand les données sont là.
// (crew céleste) Une île commence SEULE : elle a un code (pour les invités) mais personne ne la rejoint comme membre ; « Devenir un crew céleste » (crewDevenir) l'ouvre aux membres, avec le nom du crew ;
// « Revenir en île seule » (crewSeul) renvoie les membres et leur rend la caisse au prorata de leurs dons. Le chef ouvre ou ferme son île aux invités (crewOuvrir) : un invité (CREW.role 'invite') se promène, ouvre les bâtiments,
// passe les portails, ne bâtit pas, ne compte pas dans les 6, ne voit pas la caisse, ses gains restent à lui (crewIci() est faux pour lui).
// EN VISITE sur l'île d'un autre (membre ou invité) : comme une visite d'hôte (islVisit : VISIT.on est vrai, la sauvegarde du joueur n'est jamais touchée ; VISIT.mine garde son île), mais elle vient de NUAGE.ecouter('iles/<code>') et se redessine quand elle change (CREW.on).
// Chef et adjoints bâtissent ; l'or : la caisse d'abord, puis la bourse de celui qui bâtit (lobGold, lobPay, crewPaie).
// Qui est dessus : iles/<code>/ici/<uid> (crewIciTick, toutes les 60 s sur l'île où l'on est) ; le sélecteur d'île (lobby/selecteur.js) le lit pour chaque carte.
// Le palais du crew (partie B) : palaisEtages() dit les étages (un par membre, le chef en haut), palaisMaj() (définie par le palais) est appelée quand ils peuvent changer (crewPalais).
// Les Maisons des membres d'avant (maisons/<uid>) ne sont plus montrées : l'or qu'on y a mis est rendu une fois à son propriétaire (crewMaisonRendu).
// Le panneau est dans la page (#crewV), la ligne est dans les réglages de la carte (carte.js). Sans NUAGE.actif : « bientôt ».
const CREWMAX = 6,
  CREWILES = 3,
  CREWPART = 0.2,
  CREWAL = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
  CR = {
    stop: null,
    to: 0,
    wt: 0,
    rt: 0,
    v: null,
    rawI: '',
    hv: null,
    hStop: null,
    away: false,
    hSalon: false,
    md: {},
    mm: {}, // (ressources) mes dons d'Alzium et de Marbrufle par île : code → { az, mb } (iles/<code>/dmat/<uid>)
    creating: false,
    boot: 0,
    wrote: [], // les derniers états de mon île que j'ai écrits (empreinte, heure) : un écho en retard n'est pas un changement d'un adjoint
    locC: '',
    dirty: false,
    lastW: 0,
    applying: false,
    pend: [], // dépenses à écrire : { m, quoi, c : le code de l'île }
    fly: [], // en route : { m, c }
    posted: {}, // écrites, pas encore relues : clé → { m, c }
    okT: 0,
    verif: '',
    fileQ: [], // dans la file hors réseau : { m, c }
    salonAvant: null,
    msg: '',
    vu: false,
    jEl: false, // le journal a déjà été élagué pendant ce chargement
    iEl: false, // (crew céleste) les « je suis dessus » trop vieux aussi
    inv: false, // (crew céleste) on va (ou on est) sur l'île visitée en invité
    iciC: '', // l'île où « je suis dessus » est écrit (iles/<code>/ici/<uid>), et quand
    iciT: 0,
    palSig: '', // les étages du palais déjà annoncés (palaisMaj)
    celW: '', // l'île d'avant (sans « celeste ») déjà marquée par son chef pendant ce chargement
    confSeul: false, // « Revenir en île seule » attend sa confirmation
    seulEnCours: false
  },
  NU = () => (typeof NUAGE === 'object' && NUAGE ? NUAGE : null),
  crewActif = () => !!(NU() && NU().actif),
  crewUid = () => (NU() && NU().uid) || '',
  crewNom = () => LN.nm || 'Joueur',
  crewSep = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '),
  crewN = () => Object.keys(CREW.membres || {}).length,
  // le salon du multi est celui de l'île : en visite (membre ou invité), ou chez soi quand l'île a au moins 2 membres ou est ouverte aux invités
  crewSalonOn = () => CREW.on || CR.hSalon,
  // (crew céleste) une île est un crew céleste (on peut la rejoindre comme membre) si celeste vaut 1 ; une île d'avant (sans celeste) l'est si elle a au moins 2 membres
  crewCel = v =>
    !!v &&
    typeof v === 'object' &&
    (v.celeste === 1 ||
      v.celeste === true ||
      (v.celeste == null && Object.keys(v.membres && typeof v.membres === 'object' ? v.membres : {}).length >= 2)),
  crewInvite = () => CREW.on && CREW.role === 'invite',
  // le nom d'un crew : lettres, chiffres, espaces, apostrophe, tiret ; 24 au plus
  crewNomPropre = s =>
    String(s == null ? '' : s)
      .replace(/[^\p{L}\p{N} '’-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 24);
// les membres d'une île : tous sur un crew céleste ; sur une île seule, le chef seul (un téléphone resté à l'ancienne version a pu s'y inscrire : il ne compte pas)
function crewMembresDe(v) {
  const M = v && v.membres && typeof v.membres === 'object' ? v.membres : {};
  if (crewCel(v)) return M;
  const c = v && v.chef;
  return c ? { [c]: M[c] || { nom: '', role: 'chef', depuis: +v.cree || 0 } } : {};
}
// la caisse d'une île d'après ses données seules (sans ce qui est en route sur ce téléphone) : { or, az, mb } (à 0 si négatif), et les dons de chacun { or: {u: n}, az: {u: n}, mb: {u: n} }
function crewCaisseDe(v) {
  const d = v && typeof v === 'object' ? v : {},
    don = { or: {}, az: {}, mb: {} },
    tot = { or: 0, az: 0, mb: 0 };
  for (const u in d.dons || {}) don.or[u] = Math.max(0, +d.dons[u] || 0);
  for (const u in d.dmat || {}) {
    const a = d.dmat[u] && typeof d.dmat[u] === 'object' ? d.dmat[u] : {};
    don.az[u] = Math.max(0, +a.az || 0);
    don.mb[u] = Math.max(0, +a.mb || 0);
  }
  for (const m of ['or', 'az', 'mb']) for (const u in don[m]) tot[m] += don[m][u];
  const dd = d.depenses && typeof d.depenses === 'object' ? d.depenses : {};
  for (const k in dd) {
    const e = dd[k] || {};
    tot.or -= +e.m || 0;
    tot.az -= +e.az || 0;
    tot.mb -= +e.mb || 0;
  }
  for (const m of ['or', 'az', 'mb']) tot[m] = Math.max(0, Math.round(tot[m]));
  return { or: tot.or, az: tot.az, mb: tot.mb, don };
}
// (crew céleste) partager ce qui reste de la caisse au prorata des dons : { u: { or, az, mb } } ; ce que l'arrondi laisse va au chef
function crewParts(C, membres, chef) {
  const P = {};
  for (const u of membres) P[u] = { or: 0, az: 0, mb: 0 };
  if (chef && !P[chef]) P[chef] = { or: 0, az: 0, mb: 0 };
  for (const m of ['or', 'az', 'mb']) {
    const tot = C[m] || 0,
      D = C.don[m] || {},
      s = Object.keys(P).reduce((a, u) => a + (D[u] || 0), 0);
    if (!(tot > 0)) continue;
    let reste = tot;
    if (s > 0)
      for (const u of Object.keys(P)) {
        if (u === chef) continue;
        const n = Math.floor((tot * (D[u] || 0)) / s);
        P[u][m] = n;
        reste -= n;
      }
    if (chef) P[chef][m] += reste;
  }
  return P;
}
// ---------- le palais du crew (contrat avec la partie B) : un étage par membre, du bas vers le haut, le chef tout en haut ----------
const PALCOL = [0xffcf5a, 0x4aa8ff, 0x5ccf6a, 0xff7aa8, 0xb07cff, 0xff8a3a];
function palaisEtages() {
  const uid = crewUid(),
    chez = !VISIT.on,
    sim = chez && Array.isArray(CREW.simMembres) ? CREW.simMembres : [],
    v = CREW.on ? CR.v : chez && CREW.home ? CR.hv : null,
    seul = (u, nom, moi) => [{ u: u || '', nom: nmClean(nom) || 'Joueur', col: PALCOL[0], chef: true, moi: !!moi }];
  let M = {},
    chef = '';
  if (v && crewCel(v)) {
    M = Object.assign({}, crewMembresDe(v));
    chef = v.chef || '';
  } else if (CREW.on && v) {
    // l'île seule d'un autre (en invité) : l'étage de son propriétaire
    const m = (v.membres || {})[v.chef];
    return seul(v.chef, m && m.nom, v.chef === uid);
  } else if (VISIT.on) return seul('', VISIT.nom || 'le chef', false); // l'île d'un hôte (salon) : son étage à lui
  if (chez && !chef) {
    chef = uid || '';
    M = { [chef]: { nom: crewNom(), role: 'chef', depuis: 0 } };
  }
  for (const s of sim) if (s && s.u && !M[s.u]) M[s.u] = { nom: s.nom, role: 'membre', depuis: +s.depuis || 0 };
  const autres = Object.keys(M)
      .filter(u => u !== chef)
      .sort((a, b) => (+M[a].depuis || 0) - (+M[b].depuis || 0) || (a < b ? -1 : 1)),
    L = autres.map((u, i) => ({
      u,
      nom: nmClean(M[u].nom) || 'Joueur',
      col: PALCOL[(i + 1) % PALCOL.length],
      chef: false,
      moi: !!uid && u === uid
    }));
  L.reverse(); // le dernier arrivé en bas
  const mc = M[chef] || {};
  L.push({
    u: chef,
    nom: nmClean(mc.nom) || (chef === uid || !chef ? crewNom() : 'le chef'),
    col: PALCOL[0],
    chef: true,
    moi: chef === uid || (!chef && chez)
  });
  return L;
}
// les étages ont peut-être changé : palaisMaj (le palais, partie B) est appelée s'ils ont changé ou si l'île affichée vient de changer (force)
function crewPalais(force) {
  let s = '';
  try {
    s = JSON.stringify(palaisEtages());
  } catch (_) {}
  if (!force && s === CR.palSig) return;
  CR.palSig = s;
  if (typeof palaisMaj === 'function') palaisMaj();
}
function crewCode() {
  const a = new Uint8Array(10);
  try {
    crypto.getRandomValues(a);
  } catch (_) {
    for (let i = 0; i < 10; i++) a[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(a, x => CREWAL[x % CREWAL.length]).join('');
}
function crewMsg(t) {
  CR.msg = t;
  toast(t);
  toastT = 4;
  crewDraw();
}
// le nom de la maison : celui de son membre, ou celui du chef pour la Maison du village
function crewChefNom() {
  const I = CREW.ile,
    m = I && I.membres && I.chef ? I.membres[I.chef] : null;
  return (m && nmClean(m.nom)) || 'le chef';
}
function crewMaisonNom(B) {
  return B.o ? B.on || 'un membre' : crewIci() ? crewChefNom() : '';
}
// ---------- l'île, en peu d'octets (comme islPack, mais le relief vient de TH : la sauvegarde du joueur n'est pas celle de l'île de crew) ----------
function crewPackNow() {
  const t = terrTexte();
  return Object.assign(ILG ? { gr: 1 } : {}, {
    e: Math.max(1, Math.min(6, save.evo || 1)),
    v: save.vil
      .filter(B => !B.o)
      .map(B => [B.t, B.x, B.z, B.r, lvOf(B), B.el || ''].concat(chanEnCours(B) ? [B.ch.f, B.ch.l, B.ch.d] : [])) // (ressources) le chantier : champs 6 à 8, seulement s'il y en a un
      .concat(placePack(), invPack()), // (géants) l'inventaire de l'île voyage avec elle : une entrée ['inv', …] qu'une version d'avant ignore
    t: /^M+$/.test(t) ? '' : rle(t)
  });
}
const crewArr = a => (Array.isArray(a) ? a : a && typeof a === 'object' ? Object.values(a) : []),
  crewR = x => (typeof x === 'number' ? Math.round(x * 100) / 100 : x);
// une forme qui se compare : Firebase rend les listes et les objets à sa façon
function crewCanon(I) {
  I = I || {};
  return JSON.stringify([+I.e || 1, String(I.t || ''), crewArr(I.v).map(q => crewArr(q).map(crewR))]);
}
// ---------- la caisse : Σ dons − Σ dépenses (affichée à 0 si négative) ----------
// l'île où l'on est : celle visitée (CR.v) ou la sienne (CR.hv) ; les dépenses en route sont rangées par île (c)
function crewCalc() {
  if (!CREW.on && !CREW.home) return;
  const code = CREW.code,
    d = (CREW.on ? CR.v : CR.hv) || {},
    uid = crewUid(),
    D = {};
  let don = 0,
    dep = 0;
  for (const u in d.dons || {}) D[u] = Math.max(0, +d.dons[u] || 0);
  if (uid) D[uid] = Math.max(D[uid] || 0, CR.md[code] || 0);
  for (const u in D) don += D[u];
  const dd = d.depenses && typeof d.depenses === 'object' ? d.depenses : {};
  for (const k in dd) dep += +(dd[k] && dd[k].m) || 0;
  for (const k of Object.keys(CR.posted)) {
    if (CR.posted[k].c !== code) continue;
    if (dd[k]) delete CR.posted[k];
    else dep += CR.posted[k].m;
  }
  for (const o of CR.pend) if (o.c === code) dep += o.m;
  for (const o of CR.fly) if (o.c === code) dep += o.m;
  for (const o of CR.fileQ) if (o.c === code) dep += o.m;
  CREW.dons = D;
  CREW.caisse = Math.max(0, Math.round(don - dep));
  // (ressources) l'Alzium et le Marbrufle de la caisse : Σ dmat − Σ dépenses (champs az, mb des mêmes dépenses ; une version d'avant les ignore)
  const dm = d.dmat && typeof d.dmat === 'object' ? Object.assign({}, d.dmat) : {};
  if (uid && CR.mm[code]) {
    const a = dm[uid] && typeof dm[uid] === 'object' ? dm[uid] : {};
    dm[uid] = {
      az: Math.max(+a.az || 0, CR.mm[code].az || 0),
      mb: Math.max(+a.mb || 0, CR.mm[code].mb || 0)
    };
  }
  for (const m of ['az', 'mb']) {
    let n = 0;
    for (const u in dm) n += Math.max(0, +(dm[u] && dm[u][m]) || 0);
    for (const k in dd) n -= +(dd[k] && dd[k][m]) || 0;
    for (const k of Object.keys(CR.posted)) if (CR.posted[k].c === code) n -= CR.posted[k][m] || 0;
    for (const L of [CR.pend, CR.fly, CR.fileQ]) for (const o of L) if (o.c === code) n -= o[m] || 0;
    CREW[m] = Math.max(0, Math.round(n));
  }
}
// une dépense (n > 0) ou un remboursement (n < 0) de la caisse, regroupé : une écriture par seconde au plus
function crewSpend(n, quoi) {
  if (!crewIci() || !n) return;
  CR.pend.push({ m: n, quoi: quoi || '', c: CREW.code });
  crewCalc();
  crewPlan();
}
// (ressources) une dépense (n > 0) ou un remboursement (n < 0) d'Alzium (m = 'az') ou de Marbrufle ('mb') : la même file que l'or
function crewSpendMat(m, n, quoi) {
  if (!crewIci() || !n || !['az', 'mb'].includes(m)) return;
  CR.pend.push({ m: 0, [m]: n, quoi: quoi || '', c: CREW.code });
  crewCalc();
  crewPlan();
}
// (ressources) mon don d'Alzium ou de Marbrufle à la caisse de l'île où je suis (cumulé : iles/<code>/dmat/<uid> = { az, mb })
function crewDonMat(m, n) {
  const nu = NU();
  if (!crewIci() || !nu || !(n > 0) || !['az', 'mb'].includes(m)) return;
  const code = CREW.code,
    o = (CR.mm[code] = CR.mm[code] || { az: 0, mb: 0 });
  o[m] = (o[m] || 0) + Math.round(n);
  crewCalc();
  nu.ecrire('iles/' + code + '/dmat/' + crewUid(), { az: o.az || 0, mb: o.mb || 0 }).catch(() => {});
}
function crewDon(n) {
  const nu = NU();
  if (!crewIci() || !nu || !(n > 0)) return;
  const code = CREW.code;
  CR.md[code] = (CR.md[code] || 0) + n;
  crewCalc();
  nu.ecrire('iles/' + code + '/dons/' + crewUid(), CR.md[code]).catch(() => {});
}
// V16.4 : bâtir (n < 0) ou ranger (n > 0) sur une île de crew, la sienne comprise : la caisse d'abord ; s'il n'y en a pas assez, la bourse de celui qui bâtit paie le reste
// (compté comme un don de lui, puis dépensé : les comptes restent justes). Seul sur son île avec une caisse vide : sa bourse paie, rien n'est écrit. Ranger rend à la caisse (à la bourse si l'on est seul).
function crewPaie(n, quoi) {
  if (!n) return;
  if (n > 0) {
    if (crewN() < 2) save.gold += n;
    else crewSpend(-n, quoi);
    return;
  }
  const c = -n,
    from = Math.min(Math.max(0, CREW.caisse), c),
    reste = c - from;
  if (!from && crewN() < 2) {
    save.gold -= c;
    return;
  }
  if (reste > 0) {
    save.gold -= reste;
    crewDon(reste);
  }
  crewSpend(c, quoi);
}
// (ressources) mes dons d'Alzium et de Marbrufle relus du serveur (jamais en baisse)
function crewMmLire(code, v, uid) {
  const a = v && v.dmat && v.dmat[uid];
  if (!a || typeof a !== 'object') return;
  const o = (CR.mm[code] = CR.mm[code] || { az: 0, mb: 0 });
  o.az = Math.max(o.az || 0, +a.az || 0);
  o.mb = Math.max(o.mb || 0, +a.mb || 0);
}
// V16.4 : la part automatique d'un gain de mini-jeu (payOut) : 20 %, dite par l'écran de fin
function crewDonAuto(gold) {
  const n = Math.max(0, Math.round(gold * CREWPART));
  if (n) crewDon(n);
  return n;
}
function crewCotiser(n) {
  if (!crewIci()) return;
  n = n === 'tout' ? save.gold : Math.min(+n || 0, save.gold);
  if (!(n > 0)) {
    crewMsg("Tu n'as pas d'or à donner");
    return;
  }
  save.gold -= n;
  crewDon(n);
  persist();
  lobSync();
  SND.play('coin');
  journalNote('don', { n });
  crewMsg('Merci : ' + n + ' or dans la caisse');
}
// ---------- le journal de l'île (absence, V17.3, chantier J) : iles/<code>/journal/<id auto> = { qui, nom, quoi, t, h (le portrait du héros), … } ----------
// Ce que les potes ont fait, lu par la fenêtre « Pendant ton absence » (lobby/absence.js). `quoi` : bati, amel, don, rejoint, parti, adjoint, visite. Une version d'avant ignore `journal` : rien d'autre ne change.
// Gardé 7 jours : le chef (chez lui) efface le reste, une fois par chargement. Rien n'est écrit sans serveur, sans identité, ni sur une île où l'on est seul (personne ne le lirait).
const JQUOI = ['bati', 'amel', 'don', 'rejoint', 'parti', 'adjoint', 'visite'],
  JGARDE = 7 * 864e5;
function journalEcrire(code, quoi, data) {
  const nu = NU(),
    uid = crewUid();
  if (!nu || !nu.actif || !code || !uid || !JQUOI.includes(quoi)) return false;
  const e = { qui: uid, nom: crewNom(), quoi, t: Date.now() };
  try {
    const h = typeof hPicK === 'function' && tHero ? hPicK(tHero) : '';
    if (h && /^[a-z]+_[a-z]+$/.test(h)) e.h = h;
  } catch (_) {}
  for (const k of Object.keys(data || {}))
    if (!(k in e) && /^[a-z]{1,2}$/.test(k) && ['string', 'number'].includes(typeof data[k]))
      e[k] = typeof data[k] === 'string' ? data[k].slice(0, 40) : data[k];
  nu.ajouter('iles/' + code + '/journal', e).catch(() => {});
  return true;
}
// une ligne du journal de l'île où l'on est (la sienne ou l'île de crew visitée), seulement s'il y a du monde
function journalNote(quoi, data) {
  if (!crewIci() || !CREW.code || crewN() < 2) return false;
  return journalEcrire(CREW.code, quoi, data);
}
// chez soi : les lignes de plus de 7 jours sont effacées d'un seul coup (PATCH à null), au plus une fois par chargement ; (crew céleste) et les « je suis dessus » de plus d'un jour (un téléphone qui s'est éteint sans l'effacer)
function journalElague(code, J, ici) {
  const nu = NU();
  if (!nu) return;
  const vieux = {};
  let n = 0;
  if (!CR.jEl && J && typeof J === 'object') {
    CR.jEl = true;
    const lim = Date.now() - JGARDE;
    for (const k of Object.keys(J))
      if (!J[k] || !(+J[k].t > lim)) {
        vieux['journal/' + k] = null;
        n++;
      }
  }
  if (!CR.iEl && ici && typeof ici === 'object') {
    CR.iEl = true;
    for (const u of Object.keys(ici))
      if (!ici[u] || !(+ici[u].t > Date.now() - 864e5)) {
        vieux['ici/' + u] = null;
        n++;
      }
  }
  if (n) nu.maj('iles/' + code, vieux).catch(() => {});
}
// une visite par île et par 3 heures au plus (le rechargement de la page ne la répète pas) ; seules les îles où l'on peut écrire ont un code : le salon d'un hôte n'en a pas
// (crew céleste) un invité écrit aussi sa visite : le chef verra qu'il est passé
function journalVisite(code) {
  let m = {};
  try {
    m = JSON.parse(localStorage.getItem('ile5-jvis') || '{}') || {};
  } catch (_) {}
  const t = Date.now();
  if (!(t - (+m[code] || 0) > 3 * 36e5)) return;
  if (!(crewInvite() && CREW.code === code ? journalEcrire(code, 'visite') : journalNote('visite'))) return;
  m[code] = t;
  try {
    localStorage.setItem('ile5-jvis', JSON.stringify(m));
  } catch (_) {}
}
// ---------- écrire dans le nuage : l'île (chez soi, ou chef et adjoints en visite) et les dépenses, regroupées ----------
function crewPlan() {
  if (CR.wt) return;
  CR.wt = setTimeout(crewEcrit, Math.max(0, 1000 - (performance.now() - CR.lastW)));
}
// l'état de l'île chez soi est mémorisé (empreinte dans la sauvegarde) : au prochain démarrage, on sait si l'île a changé ici depuis le dernier accord avec le nuage
const crewEmpr = c => hsh32(c).toString(36);
function crewAccord(canon) {
  CR.locC = CR.rawI = canon;
  CR.wrote.push([canon, performance.now()]);
  if (CR.wrote.length > 8) CR.wrote.shift();
  if (!CREW.on && CREW.home) {
    save.monSync = crewEmpr(canon);
    persist();
  }
}
function crewEcrit() {
  CR.wt = 0;
  const nu = NU();
  if (!nu) return;
  const p = CR.pend.splice(0);
  CR.lastW = performance.now();
  if (CR.dirty && crewIci() && !(CREW.on && !crewBatit())) {
    const I = crewPackNow();
    CR.dirty = false;
    nu.ecrire('iles/' + CREW.code + '/ile', I).catch(() => {});
    crewAccord(crewCanon(I));
  }
  const par = {};
  for (const o of p) (par[o.c] = par[o.c] || []).push(o);
  for (const code of Object.keys(par)) {
    const L = par[code],
      m = L.reduce((a, o) => a + o.m, 0),
      az = L.reduce((a, o) => a + (o.az || 0), 0),
      mb = L.reduce((a, o) => a + (o.mb || 0), 0),
      quoi = [...new Set(L.map(o => o.quoi).filter(Boolean))].join(', ').slice(0, 60);
    if (!m && !az && !mb) continue;
    const e = { m, az, mb, c: code },
      dep = { qui: crewUid(), m, quoi, t: Date.now() };
    if (az) dep.az = az; // (ressources) champs facultatifs : une version d'avant les ignore
    if (mb) dep.mb = mb;
    CR.fly.push(e);
    nu.ajouter('iles/' + code + '/depenses', dep)
      .then(r => {
        CR.fly.splice(CR.fly.indexOf(e), 1);
        if (typeof r === 'string') CR.posted[r] = e;
        else if (r && typeof r === 'object' && typeof r.name === 'string') CR.posted[r.name] = e;
        else CR.fileQ.push(e);
        crewCalc();
      })
      .catch(() => {
        CR.fly.splice(CR.fly.indexOf(e), 1);
        CR.fileQ.push(e);
      });
  }
}
// appelée par persist() : chez soi, ou chef et adjoints en visite, un changement de l'île (poser, ranger, sculpter) est envoyé (regroupé, seulement si l'île a changé)
CREW.touch = function () {
  if (CR.applying || !crewIci() || (CREW.on && !crewBatit())) return;
  // (22/12) chez soi, tant que mon île n'a pas été comparée à celle du serveur (crewHomeApply), rien ne part : sinon ma copie d'avant effaçait ce qu'un adjoint
  // a bâti en mon absence. Un changement fait dans ces premières secondes n'est pas perdu : crewHomeApply le voit (monSync) et l'envoie
  if (!CREW.on && !CR.rawI) return;
  if (crewCanon(crewPackNow()) === CR.locC) return;
  CR.dirty = true;
  crewPlan();
};
// l'évolution du Hall d'une île de crew : l'île s'agrandit (comme ilCheck, qui ne marche pas en visite)
function crewEvo(L) {
  const e0 = save.evo || 1;
  save.evo = Math.max(1, Math.min(6, L));
  MHc = mountH();
  terrSetR(ilR(save.evo));
  if (save.evo > e0) vilMsgInv(vilEcarte(e0, save.evo).n); // (géants) le village s'écarte ; seuls le chef et les adjoints écrivent l'île (vilEcarte ne fait rien pour un membre)
  terrLocks();
  vilGround();
  if (LB.on) LB.y = Math.max(LB.y, hAt(LB.x, LB.z));
}
// ---------- recevoir l'île d'un crew visité ----------
// l'île du crew telle quelle : (crew céleste) les Maisons des membres d'avant (maisons/<uid>) ne sont plus posées ; chacun a son étage dans le palais
function crewIleMaisons(v) {
  const I = Object.assign({}, v.ile);
  I.v = crewArr(v.ile.v).map(q => crewArr(q));
  return I;
}
function crewRecu(code, v) {
  if (code !== CREW.code) return;
  if (typeof l7Recu === 'function' && v && typeof v === 'object') l7Recu(v); // (lot D) iles/<code>/six
  if (solRecu(code, v)) CR.solN = true; // (V26.1) le sol, l'eau, les biomes du chef d'une île d'essai (lobby/ile-vue.js)
  clearTimeout(CR.to);
  const uid = crewUid();
  if (!v || typeof v !== 'object' || !v.ile) {
    crewOubli(code);
    crewRetour("Cette île n'existe plus : te revoilà sur ton île");
    return;
  }
  crewRendu(code, v); // (crew céleste) ma part de la caisse quand le chef est revenu en île seule
  crewMaisonRendu(code, v); // l'or de ma Maison d'avant
  razRecu(code, v); // (îles d'essai) le chef a remis l'île à zéro : vu une fois (lobby/raz.js)
  const membre = !!uid && ((v.membres && typeof v.membres === 'object' && !!v.membres[uid]) || v.chef === uid);
  if (CR.inv && !membre) {
    // (crew céleste) en invité : seulement si l'île est ouverte ; fermée, on rentre chez soi (l'île reste dans son sélecteur)
    if (!v.ouverte) {
      crewRetour(
        CREW.on
          ? 'Le chef a fermé son île aux invités : te revoilà sur ton île'
          : 'Cette île est fermée aux invités : te revoilà sur ton île'
      );
      return;
    }
  } else if (uid && (!membre || !crewCel(v))) {
    // la copie du téléphone peut dater d'avant mon arrivée : on vérifie auprès du serveur avant de me mettre dehors
    if (CR.verif !== code) {
      CR.verif = code;
      crewLire(code)
        .then(w => {
          CR.verif = '';
          if (code !== CREW.code) return;
          const m = w && w.membres && w.membres[uid];
          if (m && crewCel(w)) return;
          crewRendu(code, w);
          crewOubli(code);
          crewRetour(
            w && !crewCel(w)
              ? 'Le chef a remis son île en île seule : te revoilà sur ton île'
              : 'Tu ne fais plus partie de ce crew : te revoilà sur ton île'
          );
        })
        .catch(() => {
          CR.verif = '';
        });
    }
    return;
  }
  const me = membre && v.membres && v.membres[uid],
    role = !membre
      ? 'invite'
      : me && ['chef', 'adjoint', 'membre'].includes(me.role)
        ? me.role
        : v.chef === uid
          ? 'chef'
          : 'membre';
  CR.v = v;
  CREW.ile = v;
  CREW.membres = crewMembresDe(v);
  CREW.role = role;
  if (typeof absRecu === 'function') absRecu(code);
  CR.md[code] = Math.max(CR.md[code] || 0, +(v.dons && v.dons[uid]) || 0);
  crewMmLire(code, v, uid);
  crewCalc();
  if (!crewBatit() && (LB.tool === 'marteau' || LB.tool === 'pelle')) lobTool('main');
  const rawI = crewCanon(v.ile);
  // on vient d'écrire : on laisse passer l'écho avant de se redessiner (sinon une écriture en route serait écrasée)
  if (CREW.on && crewBatit() && (CR.dirty || CR.pend.length || performance.now() - CR.lastW < 2500)) {
    if (!CR.rt)
      CR.rt = setTimeout(() => {
        CR.rt = 0;
        if (CR.v && CREW.on) crewRecu(CREW.code, CR.v);
      }, 2700);
  } else if (!CREW.on || rawI !== CR.rawI || CR.solN) crewApplique(v, rawI);
  crewPalais();
  crewDraw();
  if (typeof selOuvert === 'function' && selOuvert()) selDraw();
}
function crewApplique(v, rawI) {
  const uid = crewUid(),
    I = crewIleMaisons(v),
    first = !CREW.on;
  CR.applying = true;
  CR.solN = false;
  CREW.on = true;
  try {
    islVisit('crew:' + CREW.code, I, crewChefNom());
  } catch (e) {
    console.error(e);
  }
  CR.applying = false;
  if (!VISIT.on) {
    CREW.on = false;
    crewRetour("L'île n'a pas pu être chargée : tu restes chez toi");
    return;
  }
  // la Maison du village porte le nom du chef
  for (const B of save.vil) if (B.t === 'maison' && !B.o) B.on = crewChefNom();
  CR.rawI = rawI;
  CR.locC = crewCanon(crewPackNow());
  CR.dirty = false;
  if (first) {
    save.crewIci = CREW.code;
    persist();
    crewSalon(CREW.code);
    LN.sig = '';
    if (crewN() >= 2 || crewInvite()) journalVisite(CREW.code); // (absence) le chef verra qu'on est passé
    crewIciTick(true); // (crew céleste) « je suis dessus »
    crewPalais(true);
  }
  lobSync();
  if (uid) CR.vu = true;
}
// ---------- chez soi : mon île ----------
// les données de mon île dans le nuage sont arrivées (ou revenues) : je suis chez moi, on me montre les membres, la caisse, et ce qu'un adjoint a bâti est appliqué à mon île
function crewHomeRecu(v) {
  if (!v || typeof v !== 'object' || !v.ile) return;
  CR.hv = v;
  if (typeof l7Recu === 'function') l7Recu(v); // (lot D) iles/<code>/six
  if (typeof metRecuChez === 'function') metRecuChez(v); // (île vivante) la répartition des villageois : la plus récente gagne
  if (typeof absRecu === 'function') absRecu(save.monCrew);
  if (NU() && NU().etat === 'ok') journalElague(save.monCrew, v.journal, v.ici);
  crewHomeSync();
}
function crewHomeSync() {
  if (CR.away || VISIT.on || !CR.hv || !save.monCrew) return;
  crewHomeFill();
}
function crewHomeFill() {
  const v = CR.hv,
    uid = crewUid(),
    code = save.monCrew;
  if (uid && v.chef && v.chef !== uid) return; // ce n'est pas mon île (identité changée) : on n'y touche pas
  const premier = !CREW.home;
  CREW.home = true;
  CREW.code = code;
  CREW.role = 'chef';
  CREW.ile = v;
  CREW.membres = crewMembresDe(v);
  // (crew céleste) une île d'avant : son chef écrit ce qu'elle est devenue (au moins 2 membres : crew céleste, son nom gardé ; sinon île seule), une fois
  if (v.celeste == null && uid && v.chef === uid && CR.celW !== code && NU() && NU().etat === 'ok') {
    CR.celW = code;
    const c = crewCel(v) ? 1 : 0;
    v.celeste = c;
    NU()
      .maj('iles/' + code, { celeste: c })
      .catch(() => {});
  }
  CR.md[code] = Math.max(CR.md[code] || 0, +(v.dons && v.dons[uid]) || 0);
  crewMmLire(code, v, uid);
  crewCalc();
  const rawI = crewCanon(v.ile);
  if (CR.dirty || CR.pend.length || performance.now() - CR.lastW < 2500) {
    // on vient d'écrire : on laisse passer l'écho avant de comparer
    if (!CR.rt)
      CR.rt = setTimeout(() => {
        CR.rt = 0;
        crewHomeSync();
      }, 2700);
  } else if (rawI !== CR.rawI && !CR.wrote.some(w => w[0] === rawI && performance.now() - w[1] < 8000))
    crewHomeApply(v, rawI);
  crewHomeSalon();
  if (premier) crewIciTick(true);
  crewPalais(premier);
  crewDraw();
  if (typeof selOuvert === 'function' && selOuvert()) selDraw(); // le sélecteur ouvert suit son île (qui est dessus, la caisse)
}
function crewHomeApply(v, rawI) {
  const loc = crewCanon(crewPackNow());
  if (rawI !== loc && rawI !== CR.rawI && CR.wrote.some(w => w[0] === rawI && performance.now() - w[1] < 8000)) return; // un écho en retard d'un état que j'ai moi-même écrit : pas un changement d'adjoint
  if (rawI === loc) {
    // rien de neuf pour l'île
    crewAccord(rawI);
    crewMaisonsRestore();
    return;
  }
  if (!CR.rawI && save.monSync && crewEmpr(loc) !== save.monSync) {
    // au démarrage : mon île a des changements que le nuage n'a pas encore (fermée trop vite) : les miens gagnent
    CR.rawI = rawI;
    CR.locC = '';
    CR.dirty = true;
    crewPlan();
    crewMaisonsRestore();
    return;
  }
  // un adjoint a changé mon île : je l'applique à la mienne, pour de vrai, et je la sauve (sans me téléporter)
  CR.applying = true;
  try {
    const P = islParse(crewIleMaisons(v), true),
      avant = LB.on ? palAvant() : null;
    islApply(P.v, P.terr, P.evo, P.place, P.inv, P.grand);
    terrSave();
    ilCheck();
    if (Math.hypot(LB.x, LB.z) > RI - 2) lobSpawn();
    else LB.y = Math.max(LB.y, walkAt(LB.x, LB.z, 1e9));
    toast('Ton crew a changé ton île');
    toastT = 3;
    if (avant && P.evo > avant.e) palGrandir(avant, P.evo); // (V26.0) un adjoint a amélioré le Hall
  } catch (e) {
    console.error(e);
  }
  CR.applying = false;
  CR.dirty = false;
  crewAccord(crewCanon(crewPackNow()));
  persist();
  // (V18.5) une copie de l'île d'avant l'Atelier des bâtisseurs (ou sans Carrière) ne les efface plus : ils reviennent, et partent au crew
  if (typeof atelierInstall === 'function') atelierInstall();
}
// (crew céleste) les Maisons des membres d'avant ne sont plus posées : s'il en reste une dans la vue de mon île, elle part (elle n'a jamais été dans la sauvegarde)
function crewMaisonsRestore() {
  if (!CREW.home || VISIT.on || CR.away || !save.vil.some(B => B.o)) return;
  CR.applying = true;
  for (const B of save.vil.slice()) if (B.o) vilDel(B);
  terrLocks();
  vilGround();
  lobSync();
  CR.applying = false;
}
// chez soi, le salon du direct est celui de l'île quand elle a au moins 2 membres ou qu'elle est ouverte aux invités ; sinon pas de salon (seul)
function crewHomeSalon() {
  const ok = CREW.home && !VISIT.on && !CR.away && (crewN() >= 2 || !!(CR.hv && CR.hv.ouverte));
  if (ok === CR.hSalon) return;
  CR.hSalon = ok;
  crewSalon(ok ? CREW.code : '');
  LN.sig = '';
}
// ---------- le code de mon île, créé tout seul quand le serveur répond ----------
function crewHomeListen() {
  const nu = NU();
  if (!nu || !nu.actif || !save.monCrew || CR.hStop) return;
  CR.hStop = nu.ecouter('iles/' + save.monCrew, crewHomeRecu);
}
async function crewHomeCreer() {
  const nu = NU();
  if (!nu || !nu.actif || save.monCrew || CR.creating || essaiPote()) return false; // (îles d'essai) le perso d'essai d'un pote n'a pas d'île à lui
  const ess = essaiMien(); // (îles d'essai) l'île d'une sauvegarde d'essai à soi : la marque `essai: 1` (aussi dans son entrée de membre : lisible avec les règles d'avant), son nom d'essai
  CR.creating = true;
  CR.essais = (CR.essais || 0) + 1;
  try {
    await nu.pret();
    if (save.monCrew || VISIT.on || CR.away) return false;
    const uid = nu.uid,
      code = crewCode(),
      nom = crewNom(),
      t = Date.now(),
      titre = ess ? ess.nom : 'Île de ' + nom,
      I = crewPackNow(),
      O = {
        nom: titre,
        chef: uid,
        cree: t,
        v: 1,
        celeste: 0, // (crew céleste) une île commence seule : personne ne la rejoint comme membre tant que son chef ne l'a pas fait devenir un crew céleste
        ouverte: false, // fermée aux invités au départ
        membres: { [uid]: { nom, role: 'chef', depuis: t } },
        ile: I
      };
    if (ess) {
      O.essai = 1;
      O.membres[uid].essai = 1;
    }
    const r = await nu.ecrire('iles/' + code, O);
    if (r && r.file) throw new Error('hors réseau');
    await nu.ecrire('joueurs/' + uid + '/nom', nom);
    await nu.ecrire('joueurs/' + uid + '/iles/' + code, { nom: titre, chef: uid });
    if (window.__bascule) return false; // (îles d'essai) on a changé de sauvegarde entre-temps : l'île créée reste sans propriétaire
    save.monCrew = code;
    save.monSync = crewEmpr(crewCanon(I));
    if (ess) ESSAI.maj(ess.id, { code });
    persist();
    CR.err = null;
    crewHomeListen();
    crewDraw();
    return true;
  } catch (e) {
    // pas de réseau, ou refus : on réessaiera plus tard ; (V17.7) la raison est gardée et dite dans « Mon île » (crewPourquoi)
    CR.err = { msg: String((e && e.message) || e).slice(0, 120), refus: nu.refus || null };
    return false;
  } finally {
    CR.creating = false;
    if (!save.monCrew) crewDraw(); // la page « Mon île » ouverte dit où on en est
  }
}
// (V17.7) pourquoi le code de mon île ne vient pas, en clair, et quoi faire ; rend { titre, quoi, brut, calme } (null : pas encore d'échec) ;
// calme : le serveur n'a pas répondu du tout (hors réseau, le cas courant) : la page garde son message tranquille, la raison en petit
function crewPourquoi() {
  const E = CR.err;
  if (!E) return null;
  const R = E.refus,
    ra = R ? R.raison : '',
    st = R ? R.statut : 0,
    brut = R
      ? (R.ou === 'connexion' ? 'connexion' : 'base') + ' · ' + (st || 'pas de réponse') + (ra ? ' · ' + ra : '')
      : E.msg;
  let titre, quoi;
  if (!R) {
    titre = 'Erreur dans le jeu';
    quoi = 'Le jeu a planté en créant ton code : envoie une capture de cette page à Claude.';
  } else if (R.ou === 'connexion' && /ADMIN_ONLY_OPERATION|OPERATION_NOT_ALLOWED/.test(ra)) {
    titre = 'La connexion anonyme est coupée dans Firebase';
    quoi =
      'Console Firebase → projet abtest-jeu → Authentication → Sign-in method → Anonyme → Activer, puis Réessayer.';
  } else if (R.ou === 'connexion' && /CONFIGURATION_NOT_FOUND/.test(ra)) {
    titre = 'Authentication n’est pas lancé dans Firebase';
    quoi =
      'Console Firebase → projet abtest-jeu → Authentication → Commencer, puis Sign-in method → Anonyme → Activer, puis Réessayer.';
  } else if (R.ou === 'connexion' && /API.?KEY|api key/i.test(ra) && !/REFERER|BLOCKED/i.test(ra)) {
    titre = 'La clé Firebase du jeu est refusée';
    quoi = 'La clé copiée dans le jeu n’est pas (ou plus) celle du projet : envoie une capture à Claude.';
  } else if (R.ou === 'connexion' && (st === 403 || /REFERER|BLOCKED/i.test(ra))) {
    titre = 'La clé Firebase refuse ce site';
    quoi =
      'Google Cloud → API et services → Identifiants → la clé « Browser key » : enlève les restrictions de site, ou ajoute 24hpj7ngmc-sketch.github.io.';
  } else if (R.ou === 'base' && (st === 401 || st === 403 || /Permission denied/i.test(ra))) {
    titre = 'Les règles de la base refusent';
    quoi =
      'Console Firebase → Realtime Database → Règles : il faut lire et écrire « iles » et « joueurs » une fois connecté. Envoie une capture de tes règles à Claude.';
  } else if (R.ou === 'base' && (st === 404 || st === 423)) {
    titre = 'La base n’existe pas à cette adresse';
    quoi = 'Console Firebase → Realtime Database : vérifie qu’elle est créée, en Europe (europe-west1).';
  } else if (!st) {
    titre = R.ou === 'connexion' ? 'Le téléphone n’arrive pas à Google' : 'Le téléphone n’arrive pas à la base';
    quoi =
      R.ou === 'connexion'
        ? 'Vérifie le réseau (Wi-Fi ou 4G), puis Réessayer.'
        : 'Vérifie le réseau ; si ça continue, la base n’est peut-être pas créée (Realtime Database, Europe).';
  } else {
    titre = 'Le serveur refuse (' + st + ')';
    quoi = 'Envoie une capture de cette page à Claude.';
  }
  return { titre, quoi, brut, calme: !!R && !st };
}
// ~5 s après le chargement (jamais au démarrage même), puis toutes les 45 s tant que le serveur ne répond pas
function crewHomeBoot() {
  clearTimeout(CR.boot);
  CR.boot = 0;
  const nu = NU();
  if (!nu || !nu.actif || essaiPote()) return;
  if (save.monCrew) {
    crewHomeListen();
    return;
  }
  crewHomeCreer().then(ok => {
    if (!ok && !save.monCrew) CR.boot = setTimeout(crewHomeBoot, 45000);
  });
}
// ---------- aller sur une île (membre ou invité), revenir chez soi ----------
// inv : en invité (crew céleste) ; l'île doit être ouverte aux invités (crewRecu le vérifie)
function crewAller(code, inv) {
  const nu = NU();
  if (!nu || !nu.actif) {
    crewMsg("Le serveur n'est pas encore branché");
    return;
  }
  if (code === save.monCrew) {
    if (VISIT.on || CREW.on) crewRetour('Te revoilà sur ton île');
    else $('crewV').hidden = true;
    return;
  }
  if (CREW.on && CREW.code === code) {
    $('crewV').hidden = true;
    return;
  }
  if (typeof selQuitte === 'function') selQuitte(); // la petite vue de l'île qu'on quitte, pour sa carte du sélecteur
  crewIciQuitte();
  crewArret(); // envoie ce qui attend (chez moi comme ailleurs)
  CR.away = true;
  CR.inv = !!inv;
  CREW.home = false;
  CR.hSalon = false;
  CREW.code = code;
  CR.v = null;
  CR.rawI = CR.locC = '';
  CR.msg = '';
  CR.to = setTimeout(() => {
    if (!CREW.on && CREW.code === code) crewRetour("Pas de réseau : l'île n'a pas pu être chargée", true);
  }, 9000);
  CR.stop = nu.ecouter(
    'iles/' + code,
    v => crewRecu(code, v),
    () => crewRefus(code) // (règles du serveur) l'île ne se lit plus : fermée aux invités, plus membre…
  );
  $('crewV').hidden = true;
}
function crewArret() {
  if (crewIci() && (CR.dirty || CR.pend.length)) crewEcrit();
  if (CR.stop) CR.stop();
  CR.stop = null;
  clearTimeout(CR.to);
  clearTimeout(CR.wt);
  clearTimeout(CR.rt);
  CR.wt = CR.rt = 0;
  CR.pend = [];
  CR.dirty = false;
  CREW.on = false;
}
// garde : on retourne chez soi sans oublier la dernière île (pas de réseau au démarrage : elle reviendra)
function crewRetour(msg, garde) {
  if (CREW.on && typeof selQuitte === 'function') selQuitte();
  crewIciQuitte();
  crewArret();
  CR.away = false;
  CR.inv = false;
  CREW.home = false;
  CREW.code = CREW.role = '';
  CREW.ile = null;
  CREW.membres = {};
  CREW.dons = {};
  CREW.caisse = CREW.az = CREW.mb = 0;
  CR.v = null;
  CR.rawI = CR.locC = '';
  if (!garde) save.crewIci = '';
  persist();
  if (essaiRetour(msg)) return; // (îles d'essai) le perso d'essai d'un pote quitte l'île d'essai : retour sur sa vraie île (lobby/essais.js)
  crewSalon('');
  CR.hSalon = false;
  if (VISIT.on) {
    islHome(msg || 'Te revoilà sur ton île');
    LN.sig = '';
  } else if (msg) {
    toast(msg);
    toastT = 4;
  }
  crewHomeSync();
  crewPalais(true);
  crewDraw();
  if (typeof selDraw === 'function') selDraw();
}
// ---------- (crew céleste) qui est dessus : iles/<code>/ici/<uid> = { nom, t, r }, écrit en arrivant puis toutes les 60 s sur l'île où l'on est, effacé en partant (au mieux) ----------
// L'île où l'on est « dessus » : celle visitée par le serveur, ou la sienne quand elle a un code ; aussi pendant une partie lancée de là. Appli en arrière-plan : on n'y est plus.
// save.selVu (le sélecteur : « Depuis hier ») garde l'heure de la dernière visite de chaque île ('moi' = la sienne)
const crewIciCode = () =>
  document.visibilityState === 'hidden' ? '' : CREW.on ? CREW.code : !VISIT.on && !CR.away ? save.monCrew || '' : '';
function crewIciTick(force) {
  const nu = NU(),
    uid = crewUid(),
    code = crewIciCode(),
    t = Date.now();
  const k = CREW.on ? CREW.code : !VISIT.on && !CR.away ? 'moi' : '';
  if (k && !(typeof selOuvert === 'function' && selOuvert())) {
    if (!save.selVu || typeof save.selVu !== 'object' || Array.isArray(save.selVu)) save.selVu = {};
    save.selVu[k] = t;
  }
  if (!nu || !nu.actif || !uid) return;
  if (CR.iciC && CR.iciC !== code) crewIciQuitte();
  if (!code || (!force && CR.iciC === code && t - CR.iciT < 60000)) return;
  CR.iciC = code;
  CR.iciT = t;
  nu.ecrire('iles/' + code + '/ici/' + uid, { nom: crewNom(), t, r: CREW.on ? CREW.role || 'membre' : 'chef' }).catch(
    () => {}
  );
}
function crewIciQuitte() {
  const nu = NU(),
    uid = crewUid();
  if (!CR.iciC) return;
  if (nu && nu.actif && uid) nu.effacer('iles/' + CR.iciC + '/ici/' + uid).catch(() => {});
  CR.iciC = '';
  CR.iciT = 0;
}
function crewOubli(code) {
  save.crews = save.crews.filter(c => c.c !== code);
  persist();
}
// le salon du multi devient celui de l'île (mot de salon crew-<code>, là où il y a des mots de salon) ; en revenant chez soi, l'ancien salon revient
function crewSalon(code) {
  if (typeof net !== 'object' || !net.ext) return;
  if (code) {
    if (CR.salonAvant === null) CR.salonAvant = net.room ? net.room.code : '';
    if (net.room && net.room.code === 'crew-' + code.toLowerCase()) return;
    if (net.room) net.room.close();
    net.room = mqRoom('crew-' + code.toLowerCase(), mqSrvI);
  } else if (CR.salonAvant !== null) {
    if (net.room) net.room.close();
    net.room = CR.salonAvant ? mqRoom(CR.salonAvant, mqSrvI) : null;
    CR.salonAvant = null;
  } else return;
  net.why = '';
  net.wasPlay = null;
}
// ---------- rejoindre, quitter, rôles (plus de « créer » : chaque île est déjà une île de crew, voir crewHomeCreer) ----------
// (V17.7) un échec du réseau dit avec sa raison quand le serveur en a donné une (crewPourquoi), sinon le message d'avant
function crewMsgRefus(defaut) {
  const nu = NU(),
    R = nu && nu.refus;
  if (!R) return crewMsg(defaut);
  CR.err = { msg: defaut, refus: R };
  const P = crewPourquoi();
  crewMsg(P.titre + ' : ' + P.quoi + ' (' + P.brut + ')');
}
async function crewPret() {
  const nu = NU();
  if (!nu || !nu.actif) {
    crewMsg("Le serveur n'est pas encore branché");
    return null;
  }
  try {
    await nu.pret();
  } catch (_) {
    crewMsgRefus("Pas de réseau : impossible pour l'instant");
    return null;
  }
  return nu;
}
// un code tapé : 10 caractères de l'alphabet du jeu, ou '' s'il n'en est pas un
function crewCodeLu(raw) {
  const code = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return code.length === 10 && [...code].every(c => CREWAL.includes(c)) ? code : '';
}
// (crew céleste, règles du serveur) ce que tout connecté peut lire d'une île, même fermée : son nom, son chef, crew céleste ou non, ouverte ou non, ses membres ;
// et ma part rendue (rendu/<moi>). null : pas d'île à ce code. docs/firebase-regles.json : l'île entière ne se lit que par son chef, ses membres, ou tous si elle est ouverte.
async function crewPublic(code) {
  const nu = NU(),
    uid = crewUid(),
    b = 'iles/' + code + '/';
  const [nom, chef, celeste, ouverte, membres, r, essai] = await Promise.all([
    nu.lire(b + 'nom'),
    nu.lire(b + 'chef'),
    nu.lire(b + 'celeste'),
    nu.lire(b + 'ouverte'),
    nu.lire(b + 'membres'),
    uid ? nu.lire(b + 'rendu/' + uid).catch(() => null) : null,
    nu.lire(b + 'essai').catch(() => null) // (îles d'essai) refusé par les règles d'avant : la marque de l'entrée du chef suffit
  ]);
  if (chef == null && (membres == null || typeof membres !== 'object')) return null;
  const v = { nom, chef, membres: membres && typeof membres === 'object' ? membres : {}, pub: 1 };
  if (essai === 1 || (chef && v.membres[chef] && v.membres[chef].essai === 1)) v.essai = 1;
  if (celeste != null) v.celeste = celeste;
  if (ouverte != null) v.ouverte = ouverte;
  if (r && typeof r === 'object') v.rendu = { [uid]: r };
  return v;
}
// lire une île : toute l'île si les règles le permettent, sinon sa partie publique (`pub: 1`) ; hors réseau : la copie du téléphone (NUAGE.lire)
async function crewLire(code) {
  try {
    return await NU().lire('iles/' + code);
  } catch (e) {
    if (!(e && (e.statut === 401 || e.statut === 403))) throw e;
    return crewPublic(code);
  }
}
// le flux de l'île où l'on est a été refusé par les règles du serveur : on regarde pourquoi (fermée aux invités, plus membre, plus d'île) et on rentre chez soi
function crewRefus(code) {
  if (code !== CREW.code || CR.refus === code) return;
  CR.refus = code;
  crewPublic(code)
    .then(w => {
      CR.refus = '';
      if (code !== CREW.code) return;
      const uid = crewUid(),
        m = !!(w && uid && w.membres && w.membres[uid]);
      if (m && crewCel(w)) return; // toujours membre : le flux se rouvre tout seul
      clearTimeout(CR.to);
      if (CR.inv && !m) {
        crewRetour(
          CREW.on
            ? 'Le chef a fermé son île aux invités : te revoilà sur ton île'
            : 'Cette île est fermée aux invités : te revoilà sur ton île'
        );
        return;
      }
      if (!w) {
        crewOubli(code);
        crewRetour("Cette île n'existe plus : te revoilà sur ton île");
        return;
      }
      crewRendu(code, w);
      crewOubli(code);
      crewRetour(
        !crewCel(w)
          ? 'Le chef a remis son île en île seule : te revoilà sur ton île'
          : 'Tu ne fais plus partie de ce crew : te revoilà sur ton île'
      );
    })
    .catch(() => {
      CR.refus = '';
    });
}
async function crewRejoindre(raw) {
  const code = crewCodeLu(raw);
  if (!code) {
    crewMsg('Code inconnu : un code a 10 caractères');
    return;
  }
  if (await essaiRoute(code, 'rejoindre')) return; // (îles d'essai) une île d'essai (la question, puis un perso d'essai), ou une autre sauvegarde (lobby/essais.js)
  if (code === save.monCrew || save.crews.some(c => c.c === code)) {
    crewAller(code);
    return;
  }
  if (!NU() || !NU().actif) {
    crewMsg("Le serveur n'est pas encore branché");
    return;
  }
  if (save.crews.length >= CREWILES) {
    crewMsg('Tu es déjà dans ' + CREWILES + " îles de crew : quitte-en une d'abord");
    return;
  }
  const nu = await crewPret();
  if (!nu) return;
  let v;
  try {
    v = await crewPublic(code); // (règles) on n'a pas le droit de lire toute l'île avant d'en être membre
  } catch (_) {
    crewMsgRefus('Le serveur ne répond pas : réessaie dans un instant');
    return;
  }
  if (!v || typeof v !== 'object' || !v.membres) {
    crewMsg('Code inconnu : vérifie les 10 caractères');
    return;
  }
  const uid = nu.uid;
  // (crew céleste) une île seule ne se rejoint pas comme membre : son chef doit d'abord en faire un crew céleste
  if (!crewCel(v) && !v.membres[uid]) {
    crewMsg(
      "Cette île n'est pas un crew céleste : on ne peut pas la rejoindre" +
        (v.ouverte ? '. Tu peux y venir en invité.' : '.')
    );
    return;
  }
  if (!v.membres[uid] && Object.keys(v.membres).length >= CREWMAX) {
    crewMsg('Ce crew est complet (' + CREWMAX + ' au plus)');
    return;
  }
  const titre = String(v.nom || 'Île de crew').slice(0, 30);
  try {
    if (!v.membres[uid])
      await nu.ecrire('iles/' + code + '/membres/' + uid, { nom: crewNom(), role: 'membre', depuis: Date.now() });
    await nu.ecrire('joueurs/' + uid + '/nom', crewNom());
    await nu.ecrire('joueurs/' + uid + '/iles/' + code, { nom: titre, chef: v.chef || '' });
  } catch (_) {
    crewMsgRefus("Tu n'as pas pu rejoindre : réessaie avec du réseau");
    return;
  }
  journalEcrire(code, 'rejoint');
  save.crews.push({ c: code, n: titre });
  save.invites = crewInvites().filter(c => c.c !== code); // membre maintenant : plus en invité
  persist();
  toast('Tu as rejoint « ' + titre + ' »');
  toastT = 4;
  crewAller(code);
}
// (crew céleste) les îles où l'on est venu en invité : [{ c, n }] (gardées jusqu'à ce qu'on les enlève)
function crewInvites() {
  if (!Array.isArray(save.invites)) save.invites = [];
  return save.invites;
}
// venir en invité avec un code : seulement si son chef l'a ouverte aux invités ; l'île entre dans le sélecteur (INVITÉ)
async function crewInviter(raw) {
  const code = crewCodeLu(raw);
  if (!code) {
    crewMsg('Code inconnu : un code a 10 caractères');
    return false;
  }
  if (await essaiRoute(code, 'inviter')) return false; // (îles d'essai) lobby/essais.js
  if (code === save.monCrew || save.crews.some(c => c.c === code)) {
    crewAller(code);
    return true;
  }
  const nu = await crewPret();
  if (!nu) return false;
  let v;
  try {
    v = await crewPublic(code); // (règles) une île fermée ne se lit pas en entier : son nom, ouverte ou non et ses membres suffisent
  } catch (_) {
    crewMsgRefus('Le serveur ne répond pas : réessaie dans un instant');
    return false;
  }
  if (!v || typeof v !== 'object') {
    crewMsg('Code inconnu : vérifie les 10 caractères');
    return false;
  }
  if (v.membres && v.membres[nu.uid]) {
    if (!save.crews.some(c => c.c === code))
      save.crews.push({ c: code, n: String(v.nom || 'Île de crew').slice(0, 30) });
    crewAller(code);
    return true;
  }
  if (!v.ouverte) {
    crewMsg('Cette île est fermée aux invités');
    return false;
  }
  const L = crewInvites(),
    n = String(v.nom || 'Île').slice(0, 30),
    o = L.find(c => c.c === code);
  if (o) o.n = n;
  else L.push({ c: code, n });
  if (L.length > 12) L.splice(0, L.length - 12);
  persist();
  crewAller(code, true);
  return true;
}
// enlever une île de son sélecteur (une île où l'on est venu en invité)
function crewInviteEnlever(code) {
  save.invites = crewInvites().filter(c => c.c !== code);
  persist();
  if (CREW.on && CREW.code === code && crewInvite()) crewRetour('Te revoilà sur ton île');
}
async function crewQuitter(code) {
  code = code || CREW.code;
  if (!code || code === save.monCrew) {
    crewMsg("C'est ton île : tu ne la quittes pas");
    return;
  }
  const nu = await crewPret();
  if (!nu) return;
  const uid = nu.uid;
  journalEcrire(code, 'parti');
  try {
    await nu.effacer('iles/' + code + '/membres/' + uid);
    await nu.effacer('iles/' + code + '/maisons/' + uid);
    await nu.effacer('iles/' + code + '/apparts/' + uid); // (partie C) ses décors d'appart : ils reviennent dans son Inventaire (decoRendus)
    await nu.effacer('joueurs/' + uid + '/iles/' + code);
  } catch (_) {}
  save.crews = save.crews.filter(c => c.c !== code);
  persist();
  if (CREW.code === code) crewRetour('Tu as quitté le crew : te revoilà sur ton île');
  else crewDraw();
}
function crewRole(u, role) {
  const nu = NU();
  if (!crewIci() || CREW.role !== 'chef' || !nu || !CREW.membres[u] || u === crewUid()) return;
  nu.ecrire('iles/' + CREW.code + '/membres/' + u + '/role', role).catch(() => {});
  if (role === 'adjoint') journalEcrire(CREW.code, 'adjoint', { cu: u, cn: nmClean(CREW.membres[u].nom) });
  CREW.membres[u].role = role;
  crewDraw();
}
// exclure : son étage disparaît (palaisMaj)
function crewExclure(u) {
  const nu = NU();
  if (!crewIci() || CREW.role !== 'chef' || !nu || !CREW.membres[u] || u === crewUid()) return;
  journalEcrire(CREW.code, 'parti', { cu: u, cn: nmClean(CREW.membres[u].nom), x: 1 });
  nu.effacer('iles/' + CREW.code + '/membres/' + u).catch(() => {});
  nu.effacer('iles/' + CREW.code + '/maisons/' + u).catch(() => {});
  nu.effacer('iles/' + CREW.code + '/apparts/' + u).catch(() => {}); // (partie C) son téléphone remet ses décors dans son Inventaire (decoRendus)
  delete CREW.membres[u];
  if (CR.hv && CR.hv.membres && CREW.home) delete CR.hv.membres[u];
  crewPalais();
  crewDraw();
}
// ---------- (crew céleste) Devenir un crew céleste, revenir en île seule, ouvrir aux invités, le nom du crew ----------
// mon île est-elle un crew céleste ? (DEV « Devenir / arrêter le crew sans réseau » : CREW.simCel, chez soi seulement)
const crewCelChez = () => !!CREW.simCel || (!!CR.hv && crewCel(CR.hv) && !!save.monCrew);
// le chef, chez lui, avec son code : rend false (et le dit) si ce n'est pas possible
function crewChefChez() {
  if (!crewActif()) {
    crewMsg("Le serveur n'est pas encore branché");
    return false;
  }
  if (!save.monCrew) {
    crewMsg('Ton code arrive dès que le réseau répond');
    return false;
  }
  return true;
}
async function crewDevenir(nom) {
  const n = crewNomPropre(nom);
  if (n.length < 2) {
    crewMsg('Donne un nom à ton crew (2 lettres au moins)');
    return false;
  }
  if (!crewChefChez()) return false;
  const nu = NU(),
    code = save.monCrew,
    uid = crewUid();
  nu.maj('iles/' + code, { celeste: 1, nom: n }).catch(() => {});
  if (uid) nu.ecrire('joueurs/' + uid + '/iles/' + code, { nom: n, chef: uid }).catch(() => {});
  if (CR.hv) {
    CR.hv.celeste = 1;
    CR.hv.nom = n;
  }
  crewHomeSync();
  crewPalais(true);
  SND.play('pure');
  crewMsg('Ton île est un crew céleste : « ' + n + ' ». Donne ton code à tes potes !');
  return true;
}
function crewRenommer(nom) {
  const n = crewNomPropre(nom);
  if (n.length < 2) {
    crewMsg('Le nom du crew : 2 lettres au moins');
    return false;
  }
  if (!crewChefChez() || !crewCelChez()) return false;
  NU()
    .maj('iles/' + save.monCrew, { nom: n })
    .catch(() => {});
  if (CR.hv) CR.hv.nom = n;
  crewMsg('Ton crew s’appelle maintenant « ' + n + ' »');
  return true;
}
// ouvrir ou fermer son île aux invités (le chef) ; fermer renvoie chez eux les invités présents (leur téléphone le voit : crewRecu)
function crewOuvrir(on) {
  if (!crewChefChez()) return false;
  NU()
    .ecrire('iles/' + save.monCrew + '/ouverte', !!on)
    .catch(() => {});
  if (CR.hv) CR.hv.ouverte = !!on;
  crewHomeSalon();
  SND.play('tick');
  crewMsg(on ? 'Ton île est ouverte aux invités' : 'Ton île est fermée aux invités');
  return true;
}
// revenir en île seule (le chef, à tout moment, avec du réseau) : les membres sont renvoyés chez eux, la caisse qui reste est rendue à chacun au prorata de ce qu'il a donné
// (or, Alzium, Marbrufle ; rendu/<uid>, pris par son téléphone), les étages des membres disparaissent. Une seule écriture (PATCH) : celeste 0, le nom d'une île seule, membres, caisse remise à zéro.
async function crewSeul() {
  if (CR.seulEnCours || !crewChefChez()) return false;
  if (!CREW.home || VISIT.on) {
    crewMsg('Va sur ton île pour ça');
    return false;
  }
  const nu = await crewPret();
  if (!nu) return false;
  if (nu.etat !== 'ok') {
    crewMsg('Il faut du réseau pour revenir en île seule');
    return false;
  }
  CR.seulEnCours = true;
  try {
    const code = save.monCrew,
      uid = nu.uid;
    // ce qui attend d'être écrit part d'abord (les dépenses en route comptent dans la caisse)
    if (CR.pend.length || CR.dirty) crewEcrit();
    for (let i = 0; i < 30 && (CR.fly.length || CR.pend.length); i++) await new Promise(r => setTimeout(r, 150));
    const v = await nu.lire('iles/' + code);
    if (!v || v.chef !== uid) throw new Error('pas ton île');
    const M = v.membres && typeof v.membres === 'object' ? v.membres : {},
      C = crewCaisseDe(v);
    if (CR.md[code]) C.don.or[uid] = Math.max(C.don.or[uid] || 0, CR.md[code]);
    const P = crewParts(C, Object.keys(M), uid),
      t = Date.now(),
      nomCrew = String(v.nom || '').slice(0, 30),
      patch = {
        celeste: 0,
        nom: 'Île de ' + crewNom(),
        dons: null,
        dmat: null,
        depenses: null,
        maisons: null,
        acc: null
      };
    let n = 0;
    for (const u of Object.keys(M)) {
      if (u === uid) continue;
      n++;
      patch['membres/' + u] = null;
      patch['apparts/' + u] = null; // (partie C) leurs décors d'appart : leur téléphone les remet dans leur Inventaire (decoRendus)
      const p = P[u];
      if (p && (p.or || p.az || p.mb)) patch['rendu/' + u] = { or: p.or, az: p.az, mb: p.mb, t, n: nomCrew };
    }
    const r = await nu.maj('iles/' + code, patch);
    if (r && r.file) throw new Error('hors réseau');
    // ma part à moi
    const moi = P[uid] || { or: 0, az: 0, mb: 0 };
    save.gold = (save.gold || 0) + moi.or;
    save.az = (save.az || 0) + moi.az;
    save.mb = (save.mb || 0) + moi.mb;
    CR.md[code] = 0;
    CR.mm[code] = { az: 0, mb: 0 };
    for (const k of Object.keys(CR.posted)) if (CR.posted[k].c === code) delete CR.posted[k];
    CR.fileQ = CR.fileQ.filter(o => o.c !== code);
    CR.confSeul = false;
    if (CR.hv) {
      for (const k of Object.keys(patch)) {
        const [a, b] = k.split('/');
        if (b) {
          if (patch[k] === null) {
            if (CR.hv[a]) delete CR.hv[a][b];
          } else (CR.hv[a] = CR.hv[a] || {})[b] = patch[k];
        } else if (patch[k] === null) delete CR.hv[a];
        else CR.hv[a] = patch[k];
      }
    }
    persist();
    lobSync();
    crewHomeSync();
    crewPalais(true);
    SND.play('coin');
    const L = ['or', 'az', 'mb'].filter(m => moi[m] > 0).map(m => crewSep(moi[m]) + ' ' + MAT[m].n);
    crewMsg(
      'Ton île est redevenue une île seule' +
        (n ? ' : ' + n + ' membre' + (n > 1 ? 's renvoyés' : ' renvoyé') + ' chez ' + (n > 1 ? 'eux' : 'lui') : '') +
        (L.length ? '. Ta part de la caisse : ' + L.join(', ') : '')
    );
    return true;
  } catch (e) {
    crewMsgRefus("Ça n'a pas marché : réessaie avec du réseau");
    return false;
  } finally {
    CR.seulEnCours = false;
  }
}
// ma part de la caisse d'une île redevenue seule (rendu/<uid>) : prise une seule fois (save.rendus garde l'heure de la part déjà prise), puis effacée sur le serveur
function crewRendu(code, v) {
  const uid = crewUid(),
    r = v && v.rendu && uid ? v.rendu[uid] : null;
  if (!r || typeof r !== 'object') return false;
  const R = crewRendus(),
    t = +r.t || 1;
  if (R['r:' + code] === t) return false;
  R['r:' + code] = t;
  const p = {
    or: Math.max(0, Math.round(+r.or || 0)),
    az: Math.max(0, Math.round(+r.az || 0)),
    mb: Math.max(0, Math.round(+r.mb || 0))
  };
  save.gold = (save.gold || 0) + p.or;
  save.az = (save.az || 0) + p.az;
  save.mb = (save.mb || 0) + p.mb;
  persist();
  const nu = NU();
  if (nu) nu.effacer('iles/' + code + '/rendu/' + uid).catch(() => {});
  const L = ['or', 'az', 'mb'].filter(m => p[m] > 0).map(m => crewSep(p[m]) + ' ' + MAT[m].n);
  if (L.length) {
    toast(
      'Ta part de la caisse de « ' + String(r.n || v.nom || 'ton ancien crew').slice(0, 30) + ' » : ' + L.join(', '),
      {
        marque: 'rec'
      }
    );
    toastT = 5;
  }
  if (typeof lobSync === 'function') lobSync();
  return true;
}
const crewRendus = () => {
  if (!save.rendus || typeof save.rendus !== 'object' || Array.isArray(save.rendus)) save.rendus = {};
  return save.rendus;
};
// (crew céleste) ma Maison d'avant sur cette île (maisons/<uid>) : l'or que j'y ai mis (les améliorations jusqu'à son niveau ; la pose était gratuite) m'est rendu une fois, puis elle est effacée : elle devient mon étage
function crewMaisonRendu(code, v) {
  const uid = crewUid(),
    m = v && v.maisons && uid ? v.maisons[uid] : null;
  if (!m || typeof m !== 'object' || v.chef === uid) return false;
  const R = crewRendus(),
    nu = NU();
  if (nu) nu.effacer('iles/' + code + '/maisons/' + uid).catch(() => {});
  if (R['m:' + code]) return false;
  R['m:' + code] = 1;
  const l = Math.max(1, Math.min(6, Math.round(+m.l) || 1));
  let or = 0;
  for (let k = 2; k <= l; k++) or += UPC[k] || 0;
  if (or > 0) {
    save.gold = (save.gold || 0) + or;
    toast('Ta maison devient ton étage dans le palais du crew : ' + crewSep(or) + ' or te sont rendus', {
      marque: 'rec'
    });
    toastT = 5;
  }
  persist();
  return true;
}
// (crew céleste) mon nom a changé (sélecteur) : il part sur le serveur, dans mes îles
function crewNomMaj() {
  const nu = NU(),
    uid = crewUid(),
    nom = crewNom();
  if (!nu || !nu.actif || !uid) return;
  nu.ecrire('joueurs/' + uid + '/nom', nom).catch(() => {});
  const L = (save.monCrew ? [save.monCrew] : []).concat(save.crews.map(c => c.c));
  for (const c of L) nu.ecrire('iles/' + c + '/membres/' + uid + '/nom', nom).catch(() => {});
  if (CR.iciC) CR.iciT = 0; // « je suis dessus » avec le nouveau nom
}
// ---------- les Maisons des membres d'avant : plus posées (crew céleste) ; crewMaisonMaj reste (appelée par les chantiers et le plan) ----------
function crewMaisonMaj() {}
// ---------- le panneau « Crew et îles » ----------
const crewLine = () =>
    !crewActif()
      ? 'bientôt'
      : CREW.on
        ? crewNomIle() + (crewInvite() ? ' · invité' : '')
        : !save.monCrew
          ? 'ton code arrive'
          : crewCelChez() && CREW.home
            ? 'ton crew · ' + crewN() + ' membre' + (crewN() > 1 ? 's' : '')
            : 'ton île · seule',
  crewNomIle = () => (CREW.ile && CREW.ile.nom ? String(CREW.ile.nom).slice(0, 30) : 'île de crew');
// V16.8 : la fenêtre au modèle du menu des portails (PORTAILMENU) : l'accueil a trois lignes « › » (Mon île, Mes îles, Rejoindre) ; chaque page a son contenu
// (la liste des membres, la caisse et Cotiser défilent dans leur partie si elles sont longues) ; le bouton doré de la page est l'action principale (Aller sur mon île, Rejoindre).
// (crew céleste) « Mon île » : île seule (Devenir un crew céleste) ou crew céleste (membres, rôles, caisse, Cotiser, le nom du crew, Revenir en île seule avec une confirmation), Ouverte aux invités.
function crewOpen(page) {
  pastVu('crew'); // (pastilles) les membres de cette île ont été vus
  for (const id of LPAN) $(id).hidden = true;
  CR.msg = '';
  CR.confSeul = false;
  SND.play('tick');
  PORTAILMENU.ouvrir($('crewV'), crewDesc(), page || '');
}
const crewEsc = s =>
  String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// les membres, la caisse et Cotiser de l'île où l'on est (la sienne ou l'île de crew visitée) ; un invité ne voit ni la caisse ni Cotiser
function crewDetail(chez) {
  const M = CREW.membres,
    uid = crewUid(),
    chef = CREW.role === 'chef',
    rang = { chef: 0, adjoint: 1, membre: 2 },
    ids = Object.keys(M).sort((a, b) => (rang[M[a].role] || 2) - (rang[M[b].role] || 2)),
    enLigne = u => u === uid || (LN.list || []).some(p => p.cu === u),
    Ls = [];
  for (const u of ids) {
    const m = M[u],
      don = CREW.dons[u] || 0,
      moi = u === uid;
    Ls.push(
      `<div class="cr-r"><span><b>${crewEsc(nmClean(m.nom) || 'Joueur')}${moi ? ' · toi' : ''} · ${m.role === 'adjoint' ? 'adjoint' : m.role === 'chef' ? 'chef' : 'membre'}</b><small>${enLigne(u) ? 'en ligne' : 'pas là'}${crewInvite() ? '' : ' · a donné ' + crewSep(don) + ' or'}</small></span>${
        chef && !moi && crewIci()
          ? `<button class="pm-bt2" data-a="role:${u}:${m.role === 'adjoint' ? 'membre' : 'adjoint'}">${m.role === 'adjoint' ? 'Retirer adjoint' : 'Nommer adjoint'}</button><button class="pm-bt2" data-a="excl:${u}">Exclure</button>`
          : ''
      }</div>`
    );
  }
  if (crewInvite()) {
    Ls.push(
      `<div class="cr-r"><span><b>Tu es invité</b><small>Tu t’y promènes et tu y joues. Tu ne bâtis pas ; ce que tu gagnes reste à toi.</small></span></div>`
    );
    return Ls.join('');
  }
  Ls.push(
    `<div class="cr-r"><span><b>Caisse du crew : ${crewSep(CREW.caisse)} or</b><small>${chez ? 'Tu bâtis avec la caisse, puis avec ton or.' : 'Chef et adjoints bâtissent avec.'} ${CREWPART * 100} % de l’or gagné en partie y va aussi quand l’île a au moins 2 membres. Ton or : ${crewSep(save.gold)}.</small></span></div>`
  );
  Ls.push(
    `<div class="cr-r"><span><b>Cotiser</b></span>${[100, 500, 1000, 'tout'].map(n => `<button class="pm-bt3" data-a="cot:${n}"${(n === 'tout' ? save.gold : n) > save.gold || save.gold < 1 ? ' disabled' : ''}>${n === 'tout' ? 'Tout' : n}</button>`).join('')}</div>`
  );
  return Ls.join('');
}
function crewDraw() {
  const el = $('crewV');
  if (!el || el.hidden) return;
  // une page avec un champ (le code, le nom du crew) ne doit pas être refaite sous le doigt : seul le message change
  const pg = PORTAILMENU.actif(el),
    f = document.activeElement;
  if ((pg === 'rejoindre' && $('crewCode')) || (f && f.id === 'crewNomC' && el.contains(f))) {
    const m = $('crewMsg');
    if (m) m.textContent = CR.msg;
    return;
  }
  PORTAILMENU.dessiner(el, crewDesc());
}
// un message du réseau (code inconnu, crew complet…) en haut de la page ouverte
const crewMsgHtml = () => `<p class="crewmsg pm-note" id="crewMsg">${crewEsc(CR.msg)}</p>`;
// les boutons d'une page
function crewLier(d) {
  d.querySelectorAll('button[data-a]').forEach(
    b =>
      (b.onclick = () => {
        const a = b.dataset.a;
        if (a === 'home') crewChezMoi();
        else if (a.startsWith('go:')) crewAller(a.slice(3));
        else if (a.startsWith('goi:')) crewAller(a.slice(4), true);
        else if (a.startsWith('enl:')) {
          crewInviteEnlever(a.slice(4));
          crewDraw();
        } else if (a === 'rejoindre') crewRejoindre($('crewCode').value);
        else if (a === 'invite') crewInviter($('crewCode').value);
        else if (a === 'copie') crewCopie();
        else if (a.startsWith('role:')) crewRole(a.split(':')[1], a.split(':')[2]);
        else if (a.startsWith('excl:')) crewExclure(a.slice(5));
        else if (a.startsWith('cot:')) crewCotiser(a.slice(4) === 'tout' ? 'tout' : +a.slice(4));
        else if (a === 'ouvre') {
          crewOuvrir(!(CR.hv && CR.hv.ouverte));
          crewDraw();
        } else if (a === 'devenir') {
          // la fenêtre « Devenir un crew céleste » est celle du sélecteur (croquis 3)
          el0().hidden = true;
          if (typeof selOuvrir === 'function') selOuvrir({ devenir: true });
        } else if (a === 'renom') crewRenommer(($('crewNomC') || {}).value);
        else if (a === 'seul') {
          CR.confSeul = true;
          crewDraw();
        } else if (a === 'seulNon') {
          CR.confSeul = false;
          crewDraw();
        } else if (a === 'seulOui') crewSeul().then(() => crewDraw());
        else if (a === 'reessai') {
          // (V17.7) le code de mon île, tout de suite plutôt que dans 45 s
          CR.err = null;
          crewDraw();
          crewHomeBoot();
        } else if (a.startsWith('quitte:')) crewQuitter(a.slice(7));
      })
  );
}
const el0 = () => $('crewV'),
  crewChezMoi = () => {
    if (CREW.on || VISIT.on) crewRetour('Te revoilà sur ton île');
    else $('crewV').hidden = true;
  };
function crewDesc() {
  const el = $('crewV'),
    nu = crewActif(),
    on = CREW.on,
    chez = crewIci() && !on,
    ici0 = !on && !VISIT.on,
    cel = crewCelChez(),
    nb = cel && CR.hv && CR.hv.membres ? Object.keys(crewMembresDe(CR.hv)).length : 1,
    ouv = !!(CR.hv && CR.hv.ouverte),
    inv = crewInvites(),
    o = {
      ids: { fermer: 'crewX' },
      titre: 'Crew et îles',
      largeurLab: 104,
      lignes: [],
      pages: {},
      jouer: null,
      tic: () => SND.play('tick'),
      fermer: () => {
        el.hidden = true;
      }
    };
  if (!nu) {
    o.sous = "Le serveur n'est pas encore branché : les îles de crew arrivent bientôt.";
    o.lignes = [{ id: 'mon', nom: 'Mon île', titre: 'Mon île', sous: 'Chez toi, comme toujours.', fixe: true }];
    return o;
  }
  o.sous = CR.msg;
  const monSous = !save.monCrew
    ? 'Chez toi, ton village à toi'
    : cel
      ? (CR.hv && CR.hv.nom ? String(CR.hv.nom).slice(0, 30) + ' · ' : '') +
        nb +
        ' sur ' +
        CREWMAX +
        ' · tu en es le chef'
      : 'Île seule' + (ouv ? ' · ouverte aux invités' : '');
  o.lignes = [
    { id: 'mon', nom: 'Mon île', titre: 'Mon île' + (ici0 ? ' · ici' : ''), sous: monSous },
    {
      id: 'iles',
      nom: 'Membre',
      titre: 'Îles où je suis membre',
      sous:
        save.crews.length +
        ' sur ' +
        CREWILES +
        (inv.length ? ' · ' + inv.length + ' en invité' : '') +
        (on ? ' · tu es sur ' + crewNomIle() : '')
    },
    {
      id: 'rejoindre',
      nom: 'Rejoindre',
      titre: 'Rejoindre un crew',
      sous: 'avec le code que ton pote t’a donné'
    }
  ];
  // mon île : seule, ou crew céleste dont je suis le chef
  o.pages.mon = {
    titre: 'Mon île',
    largeur: 700,
    action: ici0 ? null : { texte: 'ALLER SUR MON ÎLE', fait: () => crewChezMoi() },
    corps: d => {
      const L = [crewMsgHtml()];
      // (crew céleste) « Revenir en île seule ? » : la confirmation en haut (la liste repart d'en haut quand elle est redessinée)
      if (CR.confSeul && chez && cel)
        L.push(
          `<div class="cr-r cr-err"><span><b>Revenir en île seule ?</b><small>Tes membres sont renvoyés chez eux, leur étage du palais disparaît, et la caisse est rendue à chacun selon ce qu’il a donné.</small></span><button class="pm-bt2" data-a="seulNon">Annuler</button><button class="pm-bt3" data-a="seulOui">Confirmer</button></div>`
        );
      L.push(
        `<div class="cr-r"><span><b>Mon île${ici0 ? ' · ici' : ''}</b><small>${crewEsc(monSous)}</small></span></div>`
      );
      if (save.monCrew) {
        L.push(
          cel
            ? `<div class="cr-r"><span><b>Code à partager : ${crewEsc(save.monCrew)}</b><small>Donne ce code à tes potes pour qu’ils rejoignent ton crew (${nb} sur ${CREWMAX}).</small></span><button class="pm-bt2" data-a="copie">Copier</button></div>`
            : `<div class="cr-r"><span><b>Code de ton île : ${crewEsc(save.monCrew)}</b><small>Ton île est seule : personne ne la rejoint comme membre. Ce code sert à tes invités${ouv ? '' : ' quand ton île est ouverte'}.</small></span><button class="pm-bt2" data-a="copie">Copier</button></div>`,
          `<div class="cr-r"><span><b>Ouverte aux invités : ${ouv ? 'oui' : 'non'}</b><small>Un invité se promène et joue avec toi ; il ne bâtit pas et ne voit pas la caisse.</small></span><button class="pm-bt2" data-a="ouvre">${ouv ? 'Fermer' : 'Ouvrir'}</button></div>`
        );
        if (!cel)
          L.push(
            `<div class="cr-r"><span><b>Devenir un crew céleste</b><small>Ton île devient la base de ton crew : tes potes la rejoignent avec ton code.</small></span><button class="pm-bt3" data-a="devenir">Devenir un crew céleste</button></div>`
          );
      } else {
        const P = !CR.creating && crewPourquoi();
        L.push(
          P && P.calme
            ? `<div class="cr-r"><span><b>Ton code arrive dès que le réseau répond</b><small>${crewEsc(P.titre + ' : ' + P.quoi)}</small><small class="cr-brut">${crewEsc(P.brut)} · essai ${CR.essais || 0}</small></span><button class="pm-bt2" data-a="reessai">Réessayer</button></div>`
            : P
              ? `<div class="cr-r cr-err"><span><b>Pas de code : ${crewEsc(P.titre)}</b><small>${crewEsc(P.quoi)}</small><small class="cr-brut">${crewEsc(P.brut)} · essai ${CR.essais || 0}</small></span><button class="pm-bt2" data-a="reessai">Réessayer</button></div>`
              : `<div class="cr-r"><span><b>Ton code arrive dès que le réseau répond</b><small>${CR.creating ? 'Connexion au serveur…' : 'Dès que tu as ton code, tes invités pourront venir, et ton île pourra devenir un crew céleste.'}</small></span></div>`
        );
      }
      if (chez && save.monCrew && cel) {
        L.push(crewDetail(true));
        L.push(
          `<div class="cr-r"><span><b>Le nom du crew</b><small>Il remplace « Île de ${crewEsc(crewNom())} » partout.</small></span><span class="pm-champ cr-nomc"><input id="crewNomC" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" value="${crewEsc((CR.hv && CR.hv.nom) || '')}"></span><button class="pm-bt2" data-a="renom">Renommer</button></div>`,
          CR.confSeul
            ? ''
            : `<div class="cr-r"><span><b>Revenir en île seule</b><small>Quand tu veux : tes membres rentrent chez eux avec leur part de la caisse.</small></span><button class="pm-bt2" data-a="seul">Revenir en île seule</button></div>`
        );
      }
      d.innerHTML = '<div class="pm-defile">' + L.join('') + '</div>';
      crewLier(d);
    }
  };
  // les îles où je suis membre, puis celles où je viens en invité
  o.pages.iles = {
    titre: 'Îles où je suis membre (' + save.crews.length + ' sur ' + CREWILES + ')',
    largeur: 700,
    action: null,
    corps: d => {
      const L = [crewMsgHtml()];
      if (!save.crews.length)
        L.push(`<p class="pm-info">Aucune pour l’instant : tape le code d’un pote dans « Rejoindre un crew ».</p>`);
      for (const c of save.crews) {
        const ici = on && CREW.code === c.c;
        L.push(
          `<div class="cr-r"><span><b>${crewEsc(c.n || 'Île de crew')}${ici ? ' · ici' : ''}</b><small>${crewEsc('Tu es membre · code ' + c.c)}</small></span>${ici ? '' : `<button class="pm-bt2" data-a="go:${c.c}">Y aller</button><button class="pm-bt2" data-a="quitte:${c.c}">Quitter</button>`}</div>`
        );
        if (ici) L.push(crewDetail(false), `<button class="pm-bt2" data-a="quitte:${c.c}">Quitter ce crew</button>`);
      }
      for (const c of inv) {
        const ici = on && CREW.code === c.c;
        L.push(
          `<div class="cr-r"><span><b>${crewEsc(c.n || 'Île')}${ici ? ' · ici' : ''}</b><small>${crewEsc('Tu y viens en invité · code ' + c.c)}</small></span>${ici ? '' : `<button class="pm-bt2" data-a="goi:${c.c}">Y aller</button>`}<button class="pm-bt2" data-a="enl:${c.c}">Enlever</button></div>`
        );
        if (ici) L.push(crewDetail(false));
      }
      d.innerHTML = '<div class="pm-defile">' + L.join('') + '</div>';
      crewLier(d);
    }
  };
  o.pages.rejoindre = {
    titre: 'Rejoindre un crew',
    action: { texte: 'REJOINDRE', fait: () => crewRejoindre($('crewCode').value) },
    corps: d => {
      d.innerHTML =
        crewMsgHtml() +
        `<p class="pm-info">Tape le code que ton pote t’a donné (${CREWILES} îles de crew au plus). Une île seule ne se rejoint pas : viens-y en invité si elle est ouverte.</p>` +
        `<div class="pm-champ"><input id="crewCode" maxlength="12" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="code"><button class="pm-bt2" data-a="invite" type="button">Venir en invité</button></div>`;
      const i = d.querySelector('#crewCode');
      i.addEventListener('keydown', e => {
        if (e.key === 'Enter') crewRejoindre(i.value);
      });
      crewLier(d);
    }
  };
  return o;
}
function crewCopie() {
  const t = save.monCrew || CREW.code;
  try {
    navigator.clipboard.writeText(t).then(
      () => toast('Code copié : ' + t),
      () => toast('Code : ' + t)
    );
  } catch (_) {
    toast('Code : ' + t);
  }
  toastT = 3;
}
// au démarrage : chez soi, on écoute son île tout de suite si son code existe, et le code de son île est créé ~5 s plus tard (crewHomeBoot), jamais au chargement même.
// (crew céleste) On n'arrive plus tout seul sur la dernière île : le sélecteur d'île s'ouvre (lobby/selecteur.js). Sans sélecteur (pages de test, window.__nosel),
// on retourne comme avant sur la dernière île visitée (la copie du téléphone sert hors réseau).
if (save.crewIci && window.__nosel) {
  CR.away = true;
  setTimeout(() => {
    if (crewActif() && save.crewIci && !CREW.on && save.crewIci !== save.monCrew)
      crewAller(
        save.crewIci,
        !save.crews.some(c => c.c === save.crewIci) && crewInvites().some(c => c.c === save.crewIci)
      );
    else {
      CR.away = false;
      crewHomeSync();
    }
  }, 600);
}
if (crewActif()) {
  setTimeout(crewHomeListen, 800);
  CR.boot = setTimeout(crewHomeBoot, 5000);
  // (crew céleste) « je suis dessus » : écrit sur l'île où l'on est, toutes les 60 s ; effacé quand l'appli passe en arrière-plan ou se ferme
  setInterval(() => crewIciTick(false), 5000);
  document.addEventListener('visibilitychange', () => crewIciTick(true));
  addEventListener('pagehide', () => crewIciQuitte());
}
// le panneau est mis à jour quand l'état du réseau change
if (NU() && NU().surEtat)
  NU().surEtat(e => {
    clearTimeout(CR.okT);
    // la file d'attente est rejouée au retour du réseau : ce que je comptais à part est alors dans le nuage
    if (e === 'ok')
      CR.okT = setTimeout(() => {
        CR.fileQ = [];
        if (CREW.on || CREW.home) crewCalc();
        crewDraw();
      }, 3000);
    crewDraw();
  });
