// [lobby/crew.js] Le crew (V16.4) : chaque île est une île de crew. Contrat : docs/CREW-CONTRAT.md (données Firebase, API NUAGE de interface/nuage.js).
// CHEZ SOI : l'île du joueur reste locale (save.vil, save.terr, save.evo sont la vérité, VISIT.on est faux) et elle est publiée : son code (save.monCrew) est créé tout seul en arrière-plan (crewHomeBoot),
// chaque changement part dans iles/<code>/ile (CREW.touch, regroupé) et on écoute iles/<code> : ce qu'un adjoint a bâti est appliqué à SON île et sauvé (crewHomeApply), sans téléporter. CREW.home est vrai chez soi quand les données sont là.
// EN VISITE sur l'île d'un autre crew : comme une visite d'hôte (islVisit : VISIT.on est vrai, la sauvegarde du joueur n'est jamais touchée ; VISIT.mine garde son île), mais elle vient de NUAGE.ecouter('iles/<code>') et se redessine quand elle change (CREW.on).
// Chef et adjoints bâtissent ; l'or : la caisse d'abord, puis la bourse de celui qui bâtit (lobGold, lobPay, crewPaie).
// Les Maisons des membres (maisons/<uid>) sont des bâtiments `maison` de plus dans le village (B.o = le propriétaire, B.on = son nom) ; chacun pose la sienne avec le panneau « Crew et îles ».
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
    rawM: '',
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
    jEl: false // le journal a déjà été élagué pendant ce chargement
  },
  NU = () => (typeof NUAGE === 'object' && NUAGE ? NUAGE : null),
  crewActif = () => !!(NU() && NU().actif),
  crewUid = () => (NU() && NU().uid) || '',
  crewNom = () => LN.nm || 'Joueur',
  crewSep = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '),
  crewN = () => Object.keys(CREW.membres || {}).length,
  // le salon du multi est celui du crew : en visite, ou chez soi quand l'île a au moins 2 membres
  crewSalonOn = () => CREW.on || CR.hSalon;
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
  let t = '';
  for (let i = 0; i < NV; i++) t += String.fromCharCode(77 + Math.round(TH[i] * 4));
  return {
    e: Math.max(1, Math.min(6, save.evo || 1)),
    v: save.vil
      .filter(B => !B.o)
      .map(B => [B.t, B.x, B.z, B.r, lvOf(B), B.el || ''].concat(chanEnCours(B) ? [B.ch.f, B.ch.l, B.ch.d] : [])) // (ressources) le chantier : champs 6 à 8, seulement s'il y en a un
      .concat(placePack(), invPack()), // (géants) l'inventaire de l'île voyage avec elle : une entrée ['inv', …] qu'une version d'avant ignore
    t: /^M+$/.test(t) ? '' : rle(t)
  };
}
const crewArr = a => (Array.isArray(a) ? a : a && typeof a === 'object' ? Object.values(a) : []),
  crewR = x => (typeof x === 'number' ? Math.round(x * 100) / 100 : x);
// une forme qui se compare : Firebase rend les listes et les objets à sa façon
function crewCanon(I) {
  I = I || {};
  return JSON.stringify([+I.e || 1, String(I.t || ''), crewArr(I.v).map(q => crewArr(q).map(crewR))]);
}
const crewMC = M => {
  const o = [];
  for (const u of Object.keys(M || {}).sort()) {
    const m = M[u];
    if (m) o.push([u, crewR(+m.x), crewR(+m.z), crewR(+m.r), +m.l || 1]);
  }
  return JSON.stringify(o);
};
function crewMaisonsLoc() {
  const M = {};
  for (const B of save.vil) if (B.o) M[B.o] = { x: B.x, z: B.z, r: B.r, l: lvOf(B) };
  return M;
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
// chez soi : les lignes de plus de 7 jours sont effacées d'un seul coup (PATCH à null), au plus une fois par chargement
function journalElague(code, J) {
  const nu = NU();
  if (CR.jEl || !nu || !J || typeof J !== 'object') return;
  CR.jEl = true;
  const lim = Date.now() - JGARDE,
    vieux = {};
  let n = 0;
  for (const k of Object.keys(J))
    if (!J[k] || !(+J[k].t > lim)) {
      vieux[k] = null;
      n++;
    }
  if (n) nu.maj('iles/' + code + '/journal', vieux).catch(() => {});
}
// une visite par île et par 3 heures au plus (le rechargement de la page ne la répète pas) ; seules les îles où l'on peut écrire ont un code : le salon d'un hôte n'en a pas
function journalVisite(code) {
  let m = {};
  try {
    m = JSON.parse(localStorage.getItem('ile5-jvis') || '{}') || {};
  } catch (_) {}
  const t = Date.now();
  if (!(t - (+m[code] || 0) > 3 * 36e5)) return;
  if (!journalNote('visite')) return;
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
  if (CR.dirty && crewIci() && !(CREW.on && CREW.role === 'membre')) {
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
  if (CR.applying || !crewIci() || (CREW.on && CREW.role === 'membre')) return;
  if (crewCanon(crewPackNow()) === CR.locC) return;
  CR.dirty = true;
  crewPlan();
};
// l'évolution du Hall d'une île de crew : l'île s'agrandit (comme ilCheck, qui ne marche pas en visite)
function crewEvo(L) {
  const e0 = save.evo || 1;
  save.evo = Math.max(1, Math.min(6, L));
  MHc = mountH();
  terrSetR(ILR[save.evo - 1]);
  if (save.evo > e0) vilMsgInv(vilEcarte(e0, save.evo).n); // (géants) le village s'écarte ; seuls le chef et les adjoints écrivent l'île (vilEcarte ne fait rien pour un membre)
  terrLocks();
  vilGround();
  if (LB.on) LB.y = Math.max(LB.y, hAt(LB.x, LB.z));
}
// ---------- recevoir l'île d'un crew visité ----------
// l'île du crew avec les Maisons des membres en plus (chacune : ['maison', x, z, r, niveau, '', propriétaire, nom])
function crewIleMaisons(v) {
  const I = Object.assign({}, v.ile),
    M = v.maisons && typeof v.maisons === 'object' ? v.maisons : {},
    mem = v.membres && typeof v.membres === 'object' ? v.membres : {};
  I.v = crewArr(v.ile.v).map(q => crewArr(q));
  for (const u of Object.keys(M).sort()) {
    const m = M[u],
      mb = mem[u];
    if (u === v.chef || !m || !mb) continue;
    I.v.push(['maison', +m.x, +m.z, +m.r, +m.l || 1, '', u, mb.nom]);
  }
  return I;
}
function crewRecu(code, v) {
  if (code !== CREW.code) return;
  clearTimeout(CR.to);
  const uid = crewUid();
  if (!v || typeof v !== 'object' || !v.ile) {
    crewOubli(code);
    crewRetour("Cette île de crew n'existe plus : te revoilà sur ton île");
    return;
  }
  if (uid && v.membres && typeof v.membres === 'object' && !v.membres[uid] && v.chef !== uid) {
    // la copie du téléphone peut dater d'avant mon arrivée : on vérifie auprès du serveur avant de me mettre dehors
    if (CR.verif !== code) {
      CR.verif = code;
      NU()
        .lire('iles/' + code + '/membres/' + uid)
        .then(m => {
          CR.verif = '';
          if (m || code !== CREW.code) return;
          crewOubli(code);
          crewRetour('Tu ne fais plus partie de ce crew : te revoilà sur ton île');
        })
        .catch(() => {
          CR.verif = '';
        });
    }
    return;
  }
  const me = v.membres && v.membres[uid],
    role = me && ['chef', 'adjoint', 'membre'].includes(me.role) ? me.role : v.chef === uid ? 'chef' : 'membre';
  CR.v = v;
  CREW.ile = v;
  CREW.membres = v.membres && typeof v.membres === 'object' ? v.membres : {};
  CREW.role = role;
  if (typeof absRecu === 'function') absRecu(code);
  CR.md[code] = Math.max(CR.md[code] || 0, +(v.dons && v.dons[uid]) || 0);
  crewMmLire(code, v, uid);
  crewCalc();
  if (role === 'membre' && (LB.tool === 'marteau' || LB.tool === 'pelle')) lobTool('main');
  const rawI = crewCanon(v.ile),
    rawM = crewMC(v.maisons);
  // on vient d'écrire : on laisse passer l'écho avant de se redessiner (sinon une écriture en route serait écrasée)
  if (CREW.on && role !== 'membre' && (CR.dirty || CR.pend.length || performance.now() - CR.lastW < 2500)) {
    if (!CR.rt)
      CR.rt = setTimeout(() => {
        CR.rt = 0;
        if (CR.v && CREW.on) crewRecu(CREW.code, CR.v);
      }, 2700);
  } else if (!CREW.on || rawI !== CR.rawI || rawM !== CR.rawM) crewApplique(v, rawI, rawM);
  crewDraw();
}
function crewApplique(v, rawI, rawM) {
  const uid = crewUid(),
    I = crewIleMaisons(v),
    first = !CREW.on;
  CR.applying = true;
  CREW.on = true;
  try {
    islVisit('crew:' + CREW.code, I, crewChefNom());
  } catch (e) {
    console.error(e);
  }
  CR.applying = false;
  if (!VISIT.on) {
    CREW.on = false;
    crewRetour("L'île du crew n'a pas pu être chargée : tu restes chez toi");
    return;
  }
  // la Maison du village porte le nom du chef
  for (const B of save.vil) if (B.t === 'maison' && !B.o) B.on = crewChefNom();
  CR.rawI = rawI;
  CR.rawM = rawM;
  CR.locC = crewCanon(crewPackNow());
  CR.dirty = false;
  if (first) {
    save.crewIci = CREW.code;
    persist();
    crewSalon(CREW.code);
    LN.sig = '';
    if (crewN() >= 2) journalVisite(CREW.code); // (absence) le chef verra qu'on est passé
  }
  lobSync();
  if (uid) CR.vu = true;
}
// ---------- chez soi : mon île est une île de crew ----------
// les données de mon île dans le nuage sont arrivées (ou revenues) : je suis chez moi, on me montre les membres, la caisse, et ce qu'un adjoint a bâti est appliqué à mon île
function crewHomeRecu(v) {
  if (!v || typeof v !== 'object' || !v.ile) return;
  CR.hv = v;
  if (typeof metRecuChez === 'function') metRecuChez(v); // (île vivante) la répartition des villageois : la plus récente gagne
  if (typeof absRecu === 'function') absRecu(save.monCrew);
  if (NU() && NU().etat === 'ok') journalElague(save.monCrew, v.journal);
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
  CREW.home = true;
  CREW.code = code;
  CREW.role = 'chef';
  CREW.ile = v;
  CREW.membres = v.membres && typeof v.membres === 'object' ? v.membres : {};
  CR.md[code] = Math.max(CR.md[code] || 0, +(v.dons && v.dons[uid]) || 0);
  crewMmLire(code, v, uid);
  crewCalc();
  const rawI = crewCanon(v.ile),
    rawM = crewMC(v.maisons);
  if (CR.dirty || CR.pend.length || performance.now() - CR.lastW < 2500) {
    // on vient d'écrire : on laisse passer l'écho avant de comparer
    if (!CR.rt)
      CR.rt = setTimeout(() => {
        CR.rt = 0;
        crewHomeSync();
      }, 2700);
  } else if (
    (rawI !== CR.rawI && !CR.wrote.some(w => w[0] === rawI && performance.now() - w[1] < 8000)) ||
    rawM !== CR.rawM
  )
    crewHomeApply(v, rawI, rawM);
  crewHomeSalon();
  crewDraw();
}
function crewHomeApply(v, rawI, rawM) {
  const loc = crewCanon(crewPackNow());
  if (rawI !== loc && rawI !== CR.rawI && CR.wrote.some(w => w[0] === rawI && performance.now() - w[1] < 8000)) {
    // un écho en retard d'un état que j'ai moi-même écrit : pas un changement d'adjoint (seules les Maisons des membres ont pu changer)
    if (rawM !== CR.rawM) {
      CR.rawM = rawM;
      crewMaisonsRestore();
    }
    return;
  }
  if (rawI === loc) {
    // rien de neuf pour l'île ; peut-être une Maison de membre
    const m = rawM !== CR.rawM;
    CR.rawM = rawM;
    crewAccord(rawI);
    if (m) crewMaisonsRestore();
    return;
  }
  if (!CR.rawI && save.monSync && crewEmpr(loc) !== save.monSync) {
    // au démarrage : mon île a des changements que le nuage n'a pas encore (fermée trop vite) : les miens gagnent
    CR.rawI = rawI;
    CR.rawM = rawM;
    CR.locC = '';
    CR.dirty = true;
    crewPlan();
    crewMaisonsRestore();
    return;
  }
  // un adjoint a changé mon île : je l'applique à la mienne, pour de vrai, et je la sauve (sans me téléporter)
  CR.applying = true;
  try {
    const P = islParse(crewIleMaisons(v), true);
    islApply(P.v, P.terr, P.evo, P.place, P.inv);
    terrSave();
    ilCheck();
    if (Math.hypot(LB.x, LB.z) > RI - 2) lobSpawn();
    else LB.y = Math.max(LB.y, walkAt(LB.x, LB.z, 1e9));
    toast('Ton crew a changé ton île');
    toastT = 3;
  } catch (e) {
    console.error(e);
  }
  CR.applying = false;
  CR.rawM = rawM;
  CR.dirty = false;
  crewAccord(crewCanon(crewPackNow()));
  persist();
  // (V18.5) une copie de l'île d'avant l'Atelier des bâtisseurs (ou sans Carrière) ne les efface plus : ils reviennent, et partent au crew
  if (typeof atelierInstall === 'function') atelierInstall();
}
// les Maisons des membres sont dans la vue de mon île (pas dans la sauvegarde) : on les remet comme le nuage les dit
function crewMaisonsRestore() {
  if (!CREW.home || VISIT.on || !CR.hv || CR.away) return;
  CR.applying = true;
  for (const B of save.vil.slice()) if (B.o) vilDel(B);
  const I = crewIleMaisons(CR.hv);
  I.v = I.v.filter(q => q[6]);
  for (const B of islParse(I, true).v) {
    save.vil.push(B);
    vilAdd(B);
  }
  terrLocks();
  vilGround();
  lobSync();
  CR.applying = false;
}
// chez soi, le salon du multi est celui du crew quand l'île a au moins 2 membres ; seul, il reste celui d'avant
function crewHomeSalon() {
  const ok = CREW.home && !VISIT.on && !CR.away && crewN() >= 2;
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
  if (!nu || !nu.actif || save.monCrew || CR.creating) return false;
  CR.creating = true;
  CR.essais = (CR.essais || 0) + 1;
  try {
    await nu.pret();
    if (save.monCrew || VISIT.on || CR.away) return false;
    const uid = nu.uid,
      code = crewCode(),
      nom = crewNom(),
      t = Date.now(),
      titre = 'Île de ' + nom,
      I = crewPackNow();
    const r = await nu.ecrire('iles/' + code, {
      nom: titre,
      chef: uid,
      cree: t,
      v: 1,
      membres: { [uid]: { nom, role: 'chef', depuis: t } },
      ile: I
    });
    if (r && r.file) throw new Error('hors réseau');
    await nu.ecrire('joueurs/' + uid + '/nom', nom);
    await nu.ecrire('joueurs/' + uid + '/iles/' + code, { nom: titre, chef: uid });
    save.monCrew = code;
    save.monSync = crewEmpr(crewCanon(I));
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
  if (!nu || !nu.actif) return;
  if (save.monCrew) {
    crewHomeListen();
    return;
  }
  crewHomeCreer().then(ok => {
    if (!ok && !save.monCrew) CR.boot = setTimeout(crewHomeBoot, 45000);
  });
}
// ---------- aller sur une île de crew, revenir chez soi ----------
function crewAller(code) {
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
  crewArret(); // envoie ce qui attend (chez moi comme ailleurs)
  CR.away = true;
  CREW.home = false;
  CR.hSalon = false;
  CREW.code = code;
  CR.v = null;
  CR.rawI = CR.rawM = CR.locC = '';
  CR.msg = '';
  CR.to = setTimeout(() => {
    if (!CREW.on && CREW.code === code) crewRetour("Pas de réseau : l'île du crew n'a pas pu être chargée", true);
  }, 9000);
  CR.stop = nu.ecouter('iles/' + code, v => crewRecu(code, v));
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
  crewArret();
  CR.away = false;
  CREW.home = false;
  CREW.code = CREW.role = '';
  CREW.ile = null;
  CREW.membres = {};
  CREW.dons = {};
  CREW.caisse = CREW.az = CREW.mb = 0;
  CR.v = null;
  CR.rawI = CR.rawM = CR.locC = '';
  if (!garde) save.crewIci = '';
  persist();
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
  crewDraw();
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
async function crewRejoindre(raw) {
  const code = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  if (code.length !== 10 || [...code].some(c => !CREWAL.includes(c))) {
    crewMsg('Code inconnu : un code a 10 caractères');
    return;
  }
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
    v = await nu.lire('iles/' + code);
  } catch (_) {
    crewMsgRefus('Le serveur ne répond pas : réessaie dans un instant');
    return;
  }
  if (!v || typeof v !== 'object' || !v.membres) {
    crewMsg('Code inconnu : vérifie les 10 caractères');
    return;
  }
  const uid = nu.uid;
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
  persist();
  toast('Tu as rejoint « ' + titre + ' »');
  toastT = 4;
  crewAller(code);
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
function crewExclure(u) {
  const nu = NU();
  if (!crewIci() || CREW.role !== 'chef' || !nu || !CREW.membres[u] || u === crewUid()) return;
  journalEcrire(CREW.code, 'parti', { cu: u, cn: nmClean(CREW.membres[u].nom), x: 1 });
  nu.effacer('iles/' + CREW.code + '/membres/' + u).catch(() => {});
  nu.effacer('iles/' + CREW.code + '/maisons/' + u).catch(() => {});
  delete CREW.membres[u];
  crewDraw();
}
// ---------- la Maison d'un membre : une seule, payée et améliorée avec son or, lui seul la pose, la déplace, la range ----------
function crewMaisonPoser() {
  const nu = NU(),
    uid = crewUid();
  if (!CREW.on || !nu) return;
  if (CREW.role === 'chef') {
    crewMsg('Ta maison est celle du village du crew');
    return;
  }
  const mine = save.vil.find(B => B.o === uid);
  lobAim();
  const x = LB.tx,
    z = LB.tz,
    why = vilWhy('maison', x, z, true, mine);
  if (why) {
    crewMsg(why);
    return;
  }
  if (mine) vilDel(mine);
  const B = {
    t: 'maison',
    x: Math.round(x * 100) / 100,
    z: Math.round(z * 100) / 100,
    r: Math.round(LB.yaw * 100) / 100,
    l: mine ? lvOf(mine) : 1,
    o: uid,
    on: crewNom()
  };
  save.vil.push(B);
  const g = vilAdd(B);
  g.userData.pop = 0;
  terrLocks();
  vilGround();
  lobSync();
  SND.play('place');
  crewMaisonMaj(B);
  if (!mine) journalNote('bati', { k: 'maison', m: 1 });
  crewMsg(mine ? 'Ta maison est déplacée' : 'Ta maison est posée');
}
function crewMaisonMaj(B) {
  const nu = NU();
  if (!nu || !CREW.on || !B.o) return;
  nu.ecrire('iles/' + CREW.code + '/maisons/' + B.o, { x: B.x, z: B.z, r: B.r, l: lvOf(B) }).catch(() => {});
  CR.rawM = crewMC(crewMaisonsLoc());
}
function crewMaisonRanger() {
  const nu = NU(),
    mine = save.vil.find(B => B.o === crewUid());
  if (!mine || !nu) return;
  vilDel(mine);
  terrLocks();
  vilGround();
  lobSync();
  SND.play('tick');
  nu.effacer('iles/' + CREW.code + '/maisons/' + crewUid()).catch(() => {});
  CR.rawM = crewMC(crewMaisonsLoc());
  crewMsg('Ta maison est rangée');
}
// la porte ou un objet d'une Maison de l'île : le panneau « Maison de X » (on visite ; la sienne : améliorer, déplacer, ranger)
let crewMB = null;
function crewMaisonOpen(B) {
  crewMB = B;
  $('upV').hidden = false;
  SND.play('tick');
  crewMaisonDraw();
}
function crewMaisonDraw() {
  const B = crewMB,
    uid = crewUid(),
    mien = !!B.o && B.o === uid,
    chefB = !B.o && crewBatit(),
    l = lvOf(B);
  $('upT').textContent = 'Maison de ' + crewMaisonNom(B) + ' · niveau ' + l;
  $('upB').innerHTML =
    `<div class="srow"><span><b>Maison de ${crewMaisonNom(B)}</b><small>Niveau ${l} : ${UPD.maison[1](l)} d’or gagné en partie pour son propriétaire. ${mien ? 'C’est la tienne : tu la paies avec ton or.' : 'On visite, rien à changer ici.'}</small></span></div>` +
    (mien
      ? `<div class="srow"><span><b>Ta maison</b><small>Elle se pose où tu regardes (utilise le panneau « Crew et îles »).</small></span><button class="solid" data-a="up">Améliorer</button><button class="ghost" data-a="bouge">Déplacer ici</button><button class="ghost" data-a="range">Ranger</button></div>`
      : chefB
        ? `<div class="srow"><span><b>Maison du village</b><small>Elle s’améliore avec la caisse du crew.</small></span><button class="solid" data-a="up">Améliorer</button></div>`
        : '');
  // (pastilles) le bouton qui ouvre l'amélioration porte la flèche verte quand elle est là
  pastSur($('upB').querySelector('button[data-a=up]'), pastLigne(pastCle(B), 'amel'));
  $('upB')
    .querySelectorAll('button[data-a]')
    .forEach(
      b =>
        (b.onclick = () => {
          const a = b.dataset.a;
          if (a === 'up') upOpen(B);
          else if (a === 'bouge') {
            crewMaisonPoser();
            crewMaisonDraw();
          } else if (a === 'range') {
            crewMaisonRanger();
            $('upV').hidden = true;
          }
        })
    );
}
// ---------- le panneau « Crew et îles » ----------
const crewLine = () =>
    !crewActif()
      ? 'bientôt'
      : CREW.on
        ? crewNomIle()
        : !save.monCrew
          ? 'ton code arrive'
          : crewN() >= 2 && CREW.home
            ? 'ton île · ' + crewN() + ' membres'
            : 'ton île',
  crewNomIle = () => (CREW.ile && CREW.ile.nom ? String(CREW.ile.nom).slice(0, 30) : 'île de crew');
// V16.8 : la fenêtre au modèle du menu des portails (PORTAILMENU) : l'accueil a trois lignes « › » (Mon île, Îles où je suis membre, Rejoindre un crew) ; chaque page a le contenu d'avant
// (la liste des membres, la caisse et Cotiser défilent dans leur partie si elles sont longues) ; le bouton doré de la page est l'action principale (Aller sur mon île, Rejoindre).
function crewOpen() {
  pastVu('crew'); // (pastilles) les membres de cette île ont été vus
  for (const id of LPAN) $(id).hidden = true;
  CR.msg = '';
  SND.play('tick');
  PORTAILMENU.ouvrir($('crewV'), crewDesc(), '');
}
const crewEsc = s =>
  String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// les membres, la caisse et Cotiser de l'île où l'on est (la sienne ou l'île de crew visitée)
function crewDetail(chez) {
  const M = CREW.membres,
    uid = crewUid(),
    chef = CREW.role === 'chef',
    rang = { chef: 0, adjoint: 1, membre: 2 },
    ids = Object.keys(M).sort((a, b) => rang[M[a].role] - rang[M[b].role]),
    enLigne = u => u === uid || (LN.list || []).some(p => p.cu === u),
    Ls = [];
  for (const u of ids) {
    const m = M[u],
      don = CREW.dons[u] || 0,
      moi = u === uid;
    Ls.push(
      `<div class="cr-r"><span><b>${crewEsc(nmClean(m.nom) || 'Joueur')}${moi ? ' · toi' : ''} · ${m.role === 'adjoint' ? 'adjoint' : m.role === 'chef' ? 'chef' : 'membre'}</b><small>${enLigne(u) ? 'en ligne' : 'pas là'} · a donné ${crewSep(don)} or</small></span>${
        chef && !moi
          ? `<button class="pm-bt2" data-a="role:${u}:${m.role === 'adjoint' ? 'membre' : 'adjoint'}">${m.role === 'adjoint' ? 'Retirer adjoint' : 'Nommer adjoint'}</button><button class="pm-bt2" data-a="excl:${u}">Exclure</button>`
          : ''
      }</div>`
    );
  }
  Ls.push(
    `<div class="cr-r"><span><b>Caisse du crew : ${crewSep(CREW.caisse)} or</b><small>${chez ? 'Tu bâtis avec la caisse, puis avec ton or.' : 'Chef et adjoints bâtissent avec.'} ${CREWPART * 100} % de l’or gagné en partie y va aussi quand l’île a au moins 2 membres. Ton or : ${crewSep(save.gold)}.</small></span></div>`
  );
  Ls.push(
    `<div class="cr-r"><span><b>Cotiser</b></span>${[100, 500, 1000, 'tout'].map(n => `<button class="pm-bt3" data-a="cot:${n}"${(n === 'tout' ? save.gold : n) > save.gold || save.gold < 1 ? ' disabled' : ''}>${n === 'tout' ? 'Tout' : n}</button>`).join('')}</div>`
  );
  if (CREW.role !== 'chef') {
    const mine = save.vil.some(B => B.o === uid);
    Ls.push(
      `<div class="cr-r"><span><b>Ma maison</b><small>${mine ? 'Elle est posée sur l’île.' : 'Pose la tienne : elle porte ton nom, tu la paies et l’améliores avec ton or.'} Regarde où la mettre.</small></span><button class="pm-bt3" data-a="maison">${mine ? 'Déplacer ici' : 'Poser ici'}</button>${mine ? '<button class="pm-bt2" data-a="range">Ranger</button>' : ''}</div>`
    );
  }
  return Ls.join('');
}
function crewDraw() {
  const el = $('crewV');
  if (!el || el.hidden) return;
  // la page « Rejoindre » : le champ du code ne doit pas être refait sous le doigt, seul le message change
  if (PORTAILMENU.actif(el) === 'rejoindre' && $('crewCode')) {
    const m = $('crewMsg');
    if (m) m.textContent = CR.msg;
    return;
  }
  PORTAILMENU.dessiner(el, crewDesc());
}
// un message du réseau (code inconnu, crew complet…) en haut de la page ouverte
const crewMsgHtml = () => `<p class="crewmsg pm-note" id="crewMsg">${crewEsc(CR.msg)}</p>`;
// les boutons d'une page (mêmes actions qu'avant)
function crewLier(d) {
  d.querySelectorAll('button[data-a]').forEach(
    b =>
      (b.onclick = () => {
        const a = b.dataset.a;
        if (a === 'home') crewChezMoi();
        else if (a.startsWith('go:')) crewAller(a.slice(3));
        else if (a === 'rejoindre') crewRejoindre($('crewCode').value);
        else if (a === 'copie') crewCopie();
        else if (a.startsWith('role:')) crewRole(a.split(':')[1], a.split(':')[2]);
        else if (a.startsWith('excl:')) crewExclure(a.slice(5));
        else if (a.startsWith('cot:')) crewCotiser(a.slice(4) === 'tout' ? 'tout' : +a.slice(4));
        else if (a === 'maison') crewMaisonPoser();
        else if (a === 'range') crewMaisonRanger();
        else if (a === 'reessai') {
          // (V17.7) le code de mon île, tout de suite plutôt que dans 45 s
          CR.err = null;
          crewDraw();
          crewHomeBoot();
        } else if (a.startsWith('quitte:')) crewQuitter(a.slice(7));
      })
  );
}
const crewChezMoi = () => {
  if (CREW.on || VISIT.on) crewRetour('Te revoilà sur ton île');
  else $('crewV').hidden = true;
};
function crewDesc() {
  const el = $('crewV'),
    nu = crewActif(),
    on = CREW.on,
    chez = crewIci() && !on,
    ici0 = !on && !VISIT.on,
    nb = CR.hv && CR.hv.membres ? Object.keys(CR.hv.membres).length : 1,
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
  const monSous =
    save.monCrew && CR.hv && CR.hv.membres
      ? nb + ' sur ' + CREWMAX + ' · tu en es le chef'
      : 'Chez toi, ton village à toi';
  o.lignes = [
    { id: 'mon', nom: 'Mon île', titre: 'Mon île' + (ici0 ? ' · ici' : ''), sous: monSous },
    {
      id: 'iles',
      nom: 'Membre',
      titre: 'Îles où je suis membre',
      sous: save.crews.length + ' sur ' + CREWILES + (on ? ' · tu es sur ' + crewNomIle() : '')
    },
    {
      id: 'rejoindre',
      nom: 'Rejoindre',
      titre: 'Rejoindre un crew',
      sous: 'avec le code que ton pote t’a donné'
    }
  ];
  // mon île : d'office une île de crew dont je suis le chef
  o.pages.mon = {
    titre: 'Mon île',
    largeur: 700,
    action: ici0 ? null : { texte: 'ALLER SUR MON ÎLE', fait: () => crewChezMoi() },
    corps: d => {
      const L = [
        crewMsgHtml(),
        `<div class="cr-r"><span><b>Mon île${ici0 ? ' · ici' : ''}</b><small>${crewEsc(monSous)}</small></span></div>`
      ];
      if (save.monCrew)
        L.push(
          `<div class="cr-r"><span><b>Code à partager : ${crewEsc(save.monCrew)}</b><small>Donne ce code à tes potes pour qu’ils rejoignent ton île (${nb} sur ${CREWMAX}).</small></span><button class="pm-bt2" data-a="copie">Copier</button></div>`
        );
      else {
        const P = !CR.creating && crewPourquoi();
        L.push(
          P && P.calme
            ? `<div class="cr-r"><span><b>Ton code arrive dès que le réseau répond</b><small>${crewEsc(P.titre + ' : ' + P.quoi)}</small><small class="cr-brut">${crewEsc(P.brut)} · essai ${CR.essais || 0}</small></span><button class="pm-bt2" data-a="reessai">Réessayer</button></div>`
            : P
              ? `<div class="cr-r cr-err"><span><b>Pas de code : ${crewEsc(P.titre)}</b><small>${crewEsc(P.quoi)}</small><small class="cr-brut">${crewEsc(P.brut)} · essai ${CR.essais || 0}</small></span><button class="pm-bt2" data-a="reessai">Réessayer</button></div>`
              : `<div class="cr-r"><span><b>Ton code arrive dès que le réseau répond</b><small>${CR.creating ? 'Connexion au serveur…' : 'Ton île est déjà une île de crew : dès que tu as ton code, donne-le à tes potes pour qu’ils la rejoignent.'}</small></span></div>`
        );
      }
      if (chez && save.monCrew) L.push(crewDetail(true));
      d.innerHTML = '<div class="pm-defile">' + L.join('') + '</div>';
      crewLier(d);
    }
  };
  // les îles où je suis membre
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
        `<p class="pm-info">Tape le code que ton pote t’a donné (${CREWILES} îles de crew au plus).</p>` +
        `<div class="pm-champ"><input id="crewCode" maxlength="12" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="code"></div>`;
      const i = d.querySelector('#crewCode');
      i.addEventListener('keydown', e => {
        if (e.key === 'Enter') crewRejoindre(i.value);
      });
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
// au démarrage : chez soi, on écoute son île tout de suite si son code existe ; on retourne sur la dernière île visitée (la copie du téléphone sert hors réseau) ;
// et le code de son île est créé ~5 s plus tard (crewHomeBoot), jamais au chargement même
if (save.crewIci) {
  CR.away = true;
  setTimeout(() => {
    if (crewActif() && save.crewIci && !CREW.on && save.crewIci !== save.monCrew) crewAller(save.crewIci);
    else {
      CR.away = false;
      crewHomeSync();
    }
  }, 600);
}
if (crewActif()) {
  setTimeout(crewHomeListen, 800);
  CR.boot = setTimeout(crewHomeBoot, 5000);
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
