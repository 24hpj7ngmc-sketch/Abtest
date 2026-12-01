// [lobby/crew.js] Le crew (V16.1) : des îles communes. Contrat : docs/CREW-CONTRAT.md (données Firebase, API NUAGE de interface/nuage.js).
// Une île de crew se visite comme celle d'un hôte (islVisit : VISIT.on est vrai, la sauvegarde du joueur n'est jamais touchée ; VISIT.mine garde son île), mais elle vient de NUAGE.ecouter('iles/<code>')
// et se redessine quand elle change. Chef et adjoints bâtissent avec la marque CREW.role ; l'or vient de la caisse (lobGold, lobPay, crewSpend), jamais de save.gold.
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
    rawM: '',
    locC: '',
    dirty: false,
    lastW: 0,
    applying: false,
    pend: [],
    fly: [],
    posted: {},
    okT: 0,
    verif: '',
    fileQ: [],
    mesDons: 0,
    salonAvant: null,
    msg: '',
    vu: false
  },
  NU = () => (typeof NUAGE === 'object' && NUAGE ? NUAGE : null),
  crewActif = () => !!(NU() && NU().actif),
  crewUid = () => (NU() && NU().uid) || '',
  crewNom = () => LN.nm || 'Joueur',
  crewSep = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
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
  return !CREW.on ? '' : B.o ? B.on || 'un membre' : crewChefNom();
}
// ---------- l'île, en peu d'octets (comme islPack, mais le relief vient de TH : la sauvegarde du joueur n'est pas celle de l'île de crew) ----------
function crewPackNow() {
  let t = '';
  for (let i = 0; i < NV; i++) t += String.fromCharCode(77 + Math.round(TH[i] * 4));
  return {
    e: Math.max(1, Math.min(6, save.evo || 1)),
    v: save.vil.filter(B => !B.o).map(B => [B.t, B.x, B.z, B.r, lvOf(B), B.el || '']),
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
function crewCalc() {
  const d = CR.v || {},
    uid = crewUid(),
    D = {};
  let don = 0,
    dep = 0;
  for (const u in d.dons || {}) D[u] = Math.max(0, +d.dons[u] || 0);
  if (uid) D[uid] = Math.max(D[uid] || 0, CR.mesDons);
  for (const u in D) don += D[u];
  const dd = d.depenses && typeof d.depenses === 'object' ? d.depenses : {};
  for (const k in dd) dep += +(dd[k] && dd[k].m) || 0;
  for (const k of Object.keys(CR.posted)) {
    if (dd[k]) delete CR.posted[k];
    else dep += CR.posted[k];
  }
  for (const o of CR.pend) dep += o.m;
  for (const m of CR.fly) dep += m;
  for (const m of CR.fileQ) dep += m;
  CREW.dons = D;
  CREW.caisse = Math.max(0, Math.round(don - dep));
}
// une dépense (n > 0) ou un remboursement (n < 0) de la caisse, regroupé : une écriture par seconde au plus
function crewSpend(n, quoi) {
  if (!CREW.on || !n) return;
  CR.pend.push({ m: n, quoi: quoi || '' });
  crewCalc();
  crewPlan();
}
function crewDon(n) {
  const nu = NU();
  if (!CREW.on || !nu || !(n > 0)) return;
  CR.mesDons += n;
  crewCalc();
  nu.ecrire('iles/' + CREW.code + '/dons/' + crewUid(), CR.mesDons).catch(() => {});
}
// V16.1 : la part automatique d'un gain de mini-jeu (payOut) : 20 %, dite par l'écran de fin
function crewDonAuto(gold) {
  const n = Math.max(0, Math.round(gold * CREWPART));
  if (n) crewDon(n);
  return n;
}
function crewCotiser(n) {
  if (!CREW.on) return;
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
  crewMsg('Merci : ' + n + ' or dans la caisse');
}
// ---------- écrire dans le nuage : l'île (chef et adjoints) et les dépenses, regroupées ----------
function crewPlan() {
  if (CR.wt) return;
  CR.wt = setTimeout(crewEcrit, Math.max(0, 1000 - (performance.now() - CR.lastW)));
}
function crewEcrit() {
  CR.wt = 0;
  const nu = NU();
  if (!nu || !CREW.on) return;
  const code = CREW.code,
    p = CR.pend.splice(0);
  CR.lastW = performance.now();
  if (CR.dirty && CREW.role !== 'membre') {
    const I = crewPackNow();
    CR.dirty = false;
    CR.locC = CR.rawI = crewCanon(I);
    nu.ecrire('iles/' + code + '/ile', I).catch(() => {});
  }
  if (p.length) {
    const m = p.reduce((a, o) => a + o.m, 0),
      quoi = [...new Set(p.map(o => o.quoi).filter(Boolean))].join(', ').slice(0, 60);
    if (m) {
      CR.fly.push(m);
      nu.ajouter('iles/' + code + '/depenses', { qui: crewUid(), m, quoi, t: Date.now() })
        .then(r => {
          CR.fly.splice(CR.fly.indexOf(m), 1);
          if (typeof r === 'string') CR.posted[r] = m;
          else if (r && typeof r === 'object' && typeof r.name === 'string') CR.posted[r.name] = m;
          else CR.fileQ.push(m);
          crewCalc();
        })
        .catch(() => {
          CR.fly.splice(CR.fly.indexOf(m), 1);
          CR.fileQ.push(m);
        });
    }
  }
}
// appelée par persist() : chef et adjoints, un changement de l'île (poser, ranger, sculpter) est envoyé
CREW.touch = function () {
  if (!CREW.on || CR.applying || CREW.role === 'membre') return;
  if (crewCanon(crewPackNow()) === CR.locC) return;
  CR.dirty = true;
  crewPlan();
};
// l'évolution du Hall d'une île de crew : l'île s'agrandit (comme ilCheck, qui ne marche pas en visite)
function crewEvo(L) {
  save.evo = Math.max(1, Math.min(6, L));
  MHc = mountH();
  terrSetR(ILR[save.evo - 1]);
  terrLocks();
  vilGround();
  if (LB.on) LB.y = Math.max(LB.y, hAt(LB.x, LB.z));
}
// ---------- recevoir l'île ----------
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
  CR.mesDons = Math.max(CR.mesDons, +(v.dons && v.dons[uid]) || 0);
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
    I = Object.assign({}, v.ile),
    M = v.maisons && typeof v.maisons === 'object' ? v.maisons : {},
    first = !CREW.on;
  I.v = crewArr(v.ile.v).map(q => crewArr(q));
  for (const u of Object.keys(M).sort()) {
    const m = M[u],
      mb = CREW.membres[u];
    if (u === v.chef || !m || !mb) continue;
    I.v.push(['maison', +m.x, +m.z, +m.r, +m.l || 1, '', u, mb.nom]);
  }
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
  }
  lobSync();
  if (uid) CR.vu = true;
}
// ---------- aller sur une île de crew, revenir chez soi ----------
function crewAller(code) {
  const nu = NU();
  if (!nu || !nu.actif) {
    crewMsg("Le serveur n'est pas encore branché");
    return;
  }
  if (CREW.on && CREW.code === code) {
    $('crewV').hidden = true;
    return;
  }
  crewArret();
  CREW.code = code;
  CR.v = null;
  CR.mesDons = 0;
  CR.msg = '';
  CR.to = setTimeout(() => {
    if (!CREW.on && CREW.code === code) crewRetour("Pas de réseau : l'île du crew n'a pas pu être chargée", true);
  }, 9000);
  CR.stop = nu.ecouter('iles/' + code, v => crewRecu(code, v));
  $('crewV').hidden = true;
}
function crewArret() {
  if (CREW.on && (CR.dirty || CR.pend.length)) crewEcrit();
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
  CREW.code = CREW.role = '';
  CREW.ile = null;
  CREW.membres = {};
  CREW.dons = {};
  CREW.caisse = 0;
  CR.v = null;
  if (!garde) save.crewIci = '';
  persist();
  crewSalon('');
  if (VISIT.on) {
    islHome(msg || 'Te revoilà sur ton île');
    LN.sig = '';
  } else if (msg) {
    toast(msg);
    toastT = 4;
  }
  crewDraw();
}
function crewOubli(code) {
  save.crews = save.crews.filter(c => c.c !== code);
  if (save.monCrew === code) save.monCrew = '';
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
// ---------- créer, rejoindre, quitter, rôles ----------
async function crewPret() {
  const nu = NU();
  if (!nu || !nu.actif) {
    crewMsg("Le serveur n'est pas encore branché");
    return null;
  }
  try {
    await nu.pret();
  } catch (_) {
    crewMsg("Pas de réseau : impossible pour l'instant");
    return null;
  }
  return nu;
}
async function crewCreer() {
  if (save.monCrew) {
    crewMsg('Tu as déjà ton crew : il est dans ta liste');
    return;
  }
  if (VISIT.on) {
    crewMsg("Reviens d'abord sur ton île pour créer ton crew");
    return;
  }
  const nu = await crewPret();
  if (!nu) return;
  if (LB.dirty) {
    terrSave();
    persist();
    LB.dirty = 0;
  }
  const uid = nu.uid,
    code = crewCode(),
    nom = crewNom(),
    t = Date.now(),
    titre = 'Île de ' + nom;
  try {
    const r = await nu.ecrire('iles/' + code, {
      nom: titre,
      chef: uid,
      cree: t,
      v: 1,
      membres: { [uid]: { nom, role: 'chef', depuis: t } },
      ile: islPack()
    });
    if (r && r.file) throw new Error('hors réseau');
    await nu.ecrire('joueurs/' + uid + '/nom', nom);
    await nu.ecrire('joueurs/' + uid + '/iles/' + code, { nom: titre, chef: uid });
  } catch (_) {
    crewMsg('Le crew n’a pas pu être créé : réessaie avec du réseau');
    return;
  }
  save.monCrew = code;
  persist();
  toast('Ton crew est créé · code ' + code);
  toastT = 5;
  crewAller(code);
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
    crewMsg('Le serveur ne répond pas : réessaie dans un instant');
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
    crewMsg("Tu n'as pas pu rejoindre : réessaie avec du réseau");
    return;
  }
  save.crews.push({ c: code, n: titre });
  persist();
  toast('Tu as rejoint « ' + titre + ' »');
  toastT = 4;
  crewAller(code);
}
async function crewQuitter(code) {
  code = code || CREW.code;
  if (code === save.monCrew) {
    crewMsg('Le chef ne part pas : ton crew reste ouvert');
    return;
  }
  const nu = await crewPret();
  if (!nu) return;
  const uid = nu.uid;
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
  if (!CREW.on || CREW.role !== 'chef' || !nu || !CREW.membres[u] || u === crewUid()) return;
  nu.ecrire('iles/' + CREW.code + '/membres/' + u + '/role', role).catch(() => {});
  CREW.membres[u].role = role;
  crewDraw();
}
function crewExclure(u) {
  const nu = NU();
  if (!CREW.on || CREW.role !== 'chef' || !nu || !CREW.membres[u] || u === crewUid()) return;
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
      : save.monCrew || save.crews.length
        ? 'chez toi'
        : 'créer ou rejoindre';
const crewNomIle = () => (CREW.ile && CREW.ile.nom ? String(CREW.ile.nom).slice(0, 30) : 'île de crew');
function crewOpen() {
  for (const id of LPAN) $(id).hidden = true;
  $('crewV').hidden = false;
  CR.msg = '';
  SND.play('tick');
  crewDraw();
}
const crewEsc = s =>
  String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function crewDraw() {
  const el = $('crewB');
  if (!el || $('crewV').hidden) return;
  const nu = crewActif(),
    uid = crewUid(),
    on = CREW.on,
    Ls = [];
  if (!nu) {
    el.innerHTML = `<p>Le serveur n'est pas encore branché : les îles de crew arrivent bientôt.</p><div class="srow"><span><b>Mon île</b><small>Chez toi, comme toujours.</small></span></div>`;
    return;
  }
  Ls.push(CR.msg ? `<p class="crewmsg">${crewEsc(CR.msg)}</p>` : '');
  const ligne = (nom, sous, a, ici) =>
    `<div class="srow"><span><b>${crewEsc(nom)}${ici ? ' · ici' : ''}</b><small>${crewEsc(sous)}</small></span>${ici ? '' : `<button class="ghost" data-a="${a}">Y aller</button>`}</div>`;
  Ls.push(`<h2>Mes îles</h2>`);
  Ls.push(ligne('Mon île', 'Chez toi, ton village à toi', 'home', !on));
  if (save.monCrew)
    Ls.push(
      ligne(
        'Mon crew',
        'Tu en es le chef · code ' + save.monCrew,
        'go:' + save.monCrew,
        on && CREW.code === save.monCrew
      )
    );
  for (const c of save.crews)
    Ls.push(ligne(c.n || 'Île de crew', 'Tu es membre · code ' + c.c, 'go:' + c.c, on && CREW.code === c.c));
  if (on) {
    const I = CREW.ile || {},
      M = CREW.membres,
      chef = CREW.role === 'chef',
      ids = Object.keys(M).sort(
        (a, b) => ({ chef: 0, adjoint: 1, membre: 2 })[M[a].role] - { chef: 0, adjoint: 1, membre: 2 }[M[b].role]
      ),
      enLigne = u => u === uid || (LN.list || []).some(p => p.cu === u),
      rl = { chef: 'chef', adjoint: 'adjoint', membre: 'membre' };
    Ls.push(`<h2>${crewEsc(crewNomIle())}</h2>`);
    Ls.push(
      `<div class="srow"><span><b>Code à partager : ${crewEsc(CREW.code)}</b><small>Ceux qui le tapent rejoignent cette île (${ids.length} sur ${CREWMAX}).</small></span><button class="ghost" data-a="copie">Copier</button></div>`
    );
    for (const u of ids) {
      const m = M[u],
        don = CREW.dons[u] || 0,
        moi = u === uid;
      Ls.push(
        `<div class="srow"><span><b>${crewEsc(nmClean(m.nom) || 'Joueur')}${moi ? ' · toi' : ''} · ${rl[m.role] || 'membre'}</b><small>${enLigne(u) ? 'en ligne' : 'pas là'} · a donné ${crewSep(don)} or</small></span>${
          chef && !moi
            ? `<button class="ghost" data-a="role:${u}:${m.role === 'adjoint' ? 'membre' : 'adjoint'}">${m.role === 'adjoint' ? 'Retirer adjoint' : 'Nommer adjoint'}</button><button class="ghost" data-a="excl:${u}">Exclure</button>`
            : ''
        }</div>`
      );
    }
    Ls.push(
      `<div class="srow"><span><b>Caisse du crew : ${crewSep(CREW.caisse)} or</b><small>Chef et adjoints bâtissent avec. ${CREWPART * 100} % de l’or gagné en partie y va aussi. Ton or : ${crewSep(save.gold)}.</small></span></div>`
    );
    Ls.push(
      `<div class="srow"><span><b>Cotiser</b></span>${[100, 500, 1000, 'tout'].map(n => `<button class="solid" data-a="cot:${n}"${(n === 'tout' ? save.gold : n) > save.gold || save.gold < 1 ? ' disabled' : ''}>${n === 'tout' ? 'Tout' : n}</button>`).join('')}</div>`
    );
    if (CREW.role !== 'chef') {
      const mine = save.vil.some(B => B.o === uid);
      Ls.push(
        `<div class="srow"><span><b>Ma maison</b><small>${mine ? 'Elle est posée sur l’île.' : 'Pose la tienne : elle porte ton nom, tu la paies et l’améliores avec ton or.'} Regarde où la mettre.</small></span><button class="solid" data-a="maison">${mine ? 'Déplacer ici' : 'Poser ici'}</button>${mine ? '<button class="ghost" data-a="range">Ranger</button>' : ''}</div>`
      );
      Ls.push(
        `<div class="srow"><span><b>Quitter ce crew</b><small>Tu retrouves ton île. Ce que tu as donné reste dans la caisse.</small></span><button class="ghost" data-a="quitte">Quitter</button></div>`
      );
    }
    void I;
  }
  if (!save.monCrew)
    Ls.push(
      `<div class="srow"><span><b>Créer mon crew</b><small>Ton île devient une île commune : jusqu’à ${CREWMAX} joueurs avec toi.</small></span><button class="solid" data-a="creer">Créer</button></div>`
    );
  Ls.push(
    `<div class="srow"><span><b>Rejoindre un crew</b><small>Tape le code que ton chef t’a donné (${CREWILES} îles de crew au plus).</small></span><input id="crewCode" maxlength="12" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="code" style="width:120px"><button class="solid" data-a="rejoindre">Rejoindre</button></div>`
  );
  el.innerHTML = Ls.join('');
  el.querySelectorAll('button[data-a]').forEach(
    b =>
      (b.onclick = () => {
        const a = b.dataset.a;
        if (a === 'home') crewRetour('Te revoilà sur ton île');
        else if (a.startsWith('go:')) crewAller(a.slice(3));
        else if (a === 'creer') crewCreer();
        else if (a === 'rejoindre') crewRejoindre($('crewCode').value);
        else if (a === 'copie') crewCopie();
        else if (a.startsWith('role:')) crewRole(a.split(':')[1], a.split(':')[2]);
        else if (a.startsWith('excl:')) crewExclure(a.slice(5));
        else if (a.startsWith('cot:')) crewCotiser(a.slice(4) === 'tout' ? 'tout' : +a.slice(4));
        else if (a === 'maison') crewMaisonPoser();
        else if (a === 'range') {
          crewMaisonRanger();
        } else if (a === 'quitte') crewQuitter();
      })
  );
}
function crewCopie() {
  const t = CREW.code;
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
$('crewX').onclick = () => {
  $('crewV').hidden = true;
};
// au démarrage, on retourne sur la dernière île (la copie du téléphone sert hors réseau) ; le panneau est mis à jour quand l'état du réseau change
if (save.crewIci)
  setTimeout(() => {
    if (crewActif() && save.crewIci && !CREW.code) crewAller(save.crewIci);
  }, 600);
if (NU() && NU().surEtat)
  NU().surEtat(e => {
    clearTimeout(CR.okT);
    // la file d'attente est rejouée au retour du réseau : ce que je comptais à part est alors dans le nuage
    if (e === 'ok')
      CR.okT = setTimeout(() => {
        CR.fileQ = [];
        if (CREW.on) crewCalc();
        crewDraw();
      }, 3000);
    crewDraw();
  });
