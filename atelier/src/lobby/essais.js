// [lobby/essais.js] (îles d'essai, commande claude/prompt-iles-essai.md, parties A et B ; contrat docs/ILES-ESSAI-CONTRAT.md) Ce que le lobby fait des sauvegardes d'essai (le socle : interface/bascule.js, ESSAI).
// A. Avec le mode DEV et le mot secret (menu DEV, ligne « Îles d'essai ») : le sélecteur montre la pastille DEV, ses îles d'essai (bord bleu, « ÎLE D'ESSAI », ✕ avec confirmation)
//    et « + Nouvelle île d'essai » (Île neuve, Copie de mon île, Tout au maximum). « Y aller » change de sauvegarde (essaiAller → ESSAI.aller : la page se recharge) ;
//    en arrivant (lobbyEnter → essaiArrivee) : pas de sélecteur, et ce qu'il y avait à faire (aller sur une île, rejoindre, venir en invité, tout au maximum, un message).
//    En ligne, l'île d'une sauvegarde d'essai à soi porte la marque `iles/<code>/essai: 1` (et `membres/<chef>/essai: 1`, lisible aussi avec les règles d'avant) : crewHomeCreer.
// B. Un pote qui tape le code d'une île d'essai (crewRejoindre, crewInviter → essaiRoute) lit « C'est une île d'essai… » (Y aller / Annuler) : un perso d'essai (ESSAI.creerPote) va sur l'île ;
//    renvoyé de l'île (crewRetour → essaiRetour) : retour sur sa vraie île ; il enlève la carte, quitte le crew ou l'île est jetée : le perso d'essai est jeté. Un perso d'essai de pote n'a pas d'île à lui.
// Les vraies îles (la sienne, ses crews, ses invitations) se jouent toujours avec le vrai perso : depuis une sauvegarde d'essai, y aller repasse par la vraie sauvegarde.
const ESS = {
  q: null, // la question avant d'aller sur l'île d'essai d'un autre : { code, nom, mode: 'rejoindre' | 'inviter' }
  jeter: '', // l'île d'essai à jeter, en attente de confirmation (son id)
  mot: '', // la réponse du champ du mot secret (menu DEV)
  ici: !!ESSAI.actif(), // une sauvegarde d'essai est chargée (elle ne change qu'avec un rechargement)
  part: false
};
// DEV allumé et mot tapé : les îles d'essai à soi se voient et se créent
function essaiMoi() {
  return !!save.dev && ESSAI.motOk();
}
// la sauvegarde chargée est le perso d'essai d'un pote (son entrée), ou une île d'essai à soi
function essaiPote() {
  const e = ESS.ici ? ESSAI.essai() : null;
  return e && e.sorte === 'pote' ? e : null;
}
function essaiMien() {
  const e = ESS.ici ? ESSAI.essai() : null;
  return e && e.sorte === 'mien' ? e : null;
}
// la vraie sauvegarde (l'objet), où qu'elle soit
function essaiVraie() {
  return ESSAI.vraie() || save;
}
function essaiNomCourt(s) {
  return String(s == null ? '' : s).slice(0, 30);
}
// « héros de départ », « 3 héros », « tous les héros »
function essaiHeros(n) {
  return !(n > 0) ? '' : n >= HEROS.length ? 'tous les héros' : n <= 1 ? 'héros de départ' : n + ' héros';
}
// ce que la carte d'une île d'essai dit d'elle quand elle n'est pas chargée (gardé dans la liste en partant)
function essaiResume() {
  const o = { evo: Math.max(1, Math.min(6, save.evo || 1)), nh: HEROS.filter(hOk).length };
  if (CR.hv && CR.hv.nom && !CREW.on) o.nom = essaiNomCourt(CR.hv.nom);
  return o;
}
// changer de sauvegarde : ce qui attend part d'abord au serveur (l'île publiée ne perd rien de ce qu'on vient d'y faire), puis ESSAI.aller (rechargement)
async function essaiAller(vers, apres) {
  if (window.__bascule || ESS.part) return false;
  ESS.part = true;
  const e = ESSAI.essai();
  if (e && e.sorte === 'mien' && !CREW.on && !VISIT.on) ESSAI.maj(e.id, essaiResume());
  try {
    if (typeof selQuitte === 'function') selQuitte(); // la petite vue de l'île qu'on quitte
    crewIciQuitte();
    persist(); // (CREW.touch) un changement de l'île pas encore envoyé est marqué
    if (crewIci() && (CR.dirty || CR.pend.length)) {
      crewEcrit();
      await new Promise(r => setTimeout(r, 1200)); // le temps que les écritures partent avant le rechargement
    }
  } catch (_) {}
  persist();
  const r = ESSAI.aller(vers, apres || {}, { sansRecharger: !!window.__sansRecharger });
  if (!r) ESS.part = false; // (une île d'essai qui n'existe plus) on reste où l'on est
  return r;
}
// (lobbyEnter) on arrive après un changement de sauvegarde : rend vrai s'il y avait quelque chose à faire (alors pas de sélecteur : on vient de choisir)
function essaiArrivee() {
  const a = ESSAI.apres();
  if (!a) return false;
  if (a.jeter) essaiJeterLocal(a.jeter);
  if (a.max) essaiMax();
  setTimeout(() => essaiFaire(a), 60);
  return true;
}
async function essaiFaire(a) {
  if (a.msg) {
    toast(a.msg);
    toastT = 5;
  }
  if (a.aller) crewAller(a.aller, !!a.inv);
  else if (a.rejoindre || a.inviter) {
    const code = a.rejoindre || a.inviter;
    if (a.rejoindre) await crewRejoindre(code);
    else await crewInviter(code);
    if (CREW.code === code || window.__bascule) return;
    // pas pu y aller : le perso d'essai d'un pote retourne sur la vraie île (jeté s'il n'est entré nulle part)
    const p = essaiPote();
    if (p) {
      const garde = save.crews.some(c => c.c === p.code) || crewInvites().some(c => c.c === p.code);
      essaiAller('', { msg: CR.msg || 'Tu n’as pas pu y aller', jeter: garde ? '' : p.id });
    } else if (CR.msg) {
      toast(CR.msg);
      toastT = 5;
    }
  }
}
// (V25.4) tout construire au niveau max, sur l'île telle qu'elle est : les bâtiments posés (save.vil, chantiers finis) et ceux des places (save.l3.b,
// lobby/bientot.js et lobby/batis.js) ; rien d'autre (ni or, ni héros, ni armes). « Tout au maximum » et le bouton DEV « Tout construire au max ».
function toutAuMax() {
  for (const o of save.vil) {
    const C = CAT[o.t];
    if (C && C.up) {
      o.l = C.mx || 3;
      delete o.ch;
      vilRe(o);
    }
  }
  if (typeof l3On !== 'function' || !l3On()) return;
  const ids = L3_OUV.concat(typeof l6Ids === 'function' ? l6Ids() : []).concat(l3Port('port') ? ['port'] : []);
  for (const k of ids) {
    const b = l3B(k);
    b.fin = 0;
    b.l = 6;
    b.r = 0;
    b.t = Date.now();
  }
  if (save.l3) delete save.l3.cache;
  L3.sale = 1;
  if (typeof L6 !== 'undefined') L6.sale = 1;
}
// « Tout au maximum » (en arrivant sur une île d'essai neuve, { max: 1 }) : les réglages des outils DEV evo, demoniv, bmax, hmax et wmax pour tous, gold, mat
function essaiMax() {
  const d0 = save.dev;
  save.dev = true;
  try {
    save.evo = 6;
    ilCheck();
    vilDemo(null, false, true); // le village au niveau de l'île
    toutAuMax();
    ilCheck();
    save.hwAll = 1; // tous les héros et toutes les armes
    for (const h of HEROS) {
      if (!save.hl[h] || typeof save.hl[h] !== 'object') save.hl[h] = {};
      HT[h].nodes.forEach(n => (save.hl[h][n.id] = n.max));
      save.sh[h] = (save.sh[h] || 0) + 20000;
    }
    for (const w of ARMES) {
      if (!save.wl[w] || typeof save.wl[w] !== 'object') save.wl[w] = {};
      armNodes(w).forEach(n => (save.wl[w][n.id] = n.max));
    }
    ET.nodes.forEach(n => (save.we[n.id] = n.max));
    save.gold = (save.gold || 0) + 100000;
    for (const m of MATK) save[m] = (save[m] || 0) + 20000;
  } catch (e) {
    console.error(e);
  }
  save.dev = d0;
  lobSpawn();
  persist();
  syncHeroes();
  lobSync();
  setTimeout(() => {
    toast('Île d’essai au maximum : évolution 6, tous les bâtiments, héros et armes');
    toastT = 5;
  }, 700);
}
// ---------- B. le code d'une île tapé (crewRejoindre, crewInviter) : rend vrai si le chemin est pris ici (île d'essai, ou une autre sauvegarde) ----------
async function essaiRoute(code, mode) {
  const e = ESSAI.essai(),
    L = ESSAI.liste(),
    apres = mode === 'rejoindre' ? { rejoindre: code } : { inviter: code },
    m = L.find(o => o.sorte === 'mien' && o.code === code);
  if (m) {
    if (e && e.id === m.id) return false; // son île d'essai, chargée : le chemin de toujours (on rentre chez soi)
    essaiAller(m.id, {});
    return true;
  }
  const V = ESSAI.vraie();
  if (V && V.monCrew === code) {
    essaiAller('', {});
    return true;
  }
  const p = L.find(o => o.sorte === 'pote' && o.code === code);
  if (p) {
    if (e && e.id === p.id) return false;
    essaiAller(p.id, apres);
    return true;
  }
  if (!e && (code === save.monCrew || save.crews.some(c => c.c === code) || crewInvites().some(c => c.c === code)))
    return false; // une île déjà connue de la vraie sauvegarde
  if (e && V && ((V.crews || []).some(c => c && c.c === code) || (V.invites || []).some(c => c && c.c === code))) {
    essaiAller('', apres); // une vraie île : avec le vrai perso
    return true;
  }
  const nu = await crewPret();
  if (!nu) return true;
  let v;
  try {
    v = await crewPublic(code);
  } catch (_) {
    crewMsgRefus('Le serveur ne répond pas : réessaie dans un instant');
    return true;
  }
  if (!v || typeof v !== 'object') {
    crewMsg('Code inconnu : vérifie les 10 caractères');
    return true;
  }
  if (!v.essai) {
    if (!e) return false; // une vraie île, depuis la vraie sauvegarde : le chemin de toujours
    essaiAller('', apres); // une vraie île depuis une sauvegarde d'essai : avec le vrai perso
    return true;
  }
  const uid = nu.uid,
    membre = !!(v.membres && v.membres[uid]);
  if (mode === 'rejoindre' && !membre) {
    if (!crewCel(v)) {
      crewMsg(
        "Cette île n'est pas un crew céleste : on ne peut pas la rejoindre" +
          (v.ouverte ? '. Tu peux y venir en invité.' : '.')
      );
      return true;
    }
    if (Object.keys(v.membres || {}).length >= CREWMAX) {
      crewMsg('Ce crew est complet (' + CREWMAX + ' au plus)');
      return true;
    }
  }
  if (mode === 'inviter' && !membre && !v.ouverte) {
    crewMsg('Cette île est fermée aux invités');
    return true;
  }
  // une île d'essai : la question d'abord (le sélecteur)
  ESS.q = { code, nom: essaiNomCourt(v.nom || 'Île d’essai'), mode: membre ? 'rejoindre' : mode };
  CR.msg = '';
  if (typeof selOuvert === 'function') {
    if (selOuvert()) selDraw();
    else selOuvrir({ enJeu: true, force: true });
  }
  return true;
}
// la réponse : un perso d'essai pour cette île (une copie de son vrai perso, sans son village), et on y va
function essaiOui() {
  const q = ESS.q;
  ESS.q = null;
  if (!q) return;
  const p = ESSAI.creerPote(q.code, q.nom, q.mode === 'rejoindre' ? 'membre' : 'invite');
  if (!p) return;
  essaiAller(p.id, q.mode === 'rejoindre' ? { rejoindre: q.code } : { inviter: q.code });
}
// (crewRetour) le perso d'essai d'un pote quitte l'île d'essai (renvoyé, île fermée, n'existe plus, quitté) : retour sur la vraie île ; jeté s'il n'y est plus ni membre ni invité
function essaiRetour(msg) {
  const p = essaiPote();
  if (!p || window.__bascule || ESS.part) return false;
  const garde = save.crews.some(c => c.c === p.code) || crewInvites().some(c => c.c === p.code),
    plus = /n'existe plus|n’existe plus/.test(msg || '');
  essaiAller('', {
    msg: plus ? 'L’île d’essai « ' + p.nom + ' » n’existe plus' : msg || 'Te revoilà sur ton île',
    jeter: garde && !plus ? '' : p.id
  });
  return true;
}
// ---------- jeter ----------
// ce que le téléphone garde de la carte (petite vue, résumé) : un id d'île d'essai peut resservir
function essaiOubliCarte(k) {
  delete SEL.res[k];
  delete SEL.v[k];
  for (const K of [SELIMG, SELINFO]) {
    const o = selLs(K, {});
    if (k in o) {
      delete o[k];
      selLsSet(K, o);
    }
  }
}
function essaiJeterLocal(id) {
  if (ESSAI.jeter(id)) essaiOubliCarte(id);
}
// le ✕ d'une île d'essai à soi, confirmé : sa sauvegarde, et l'île du serveur (iles/<code>, joueurs/<uid>/iles/<code>)
function essaiJeter(id) {
  const e = ESSAI.info(id);
  if (!e || e.sorte !== 'mien' || id === ESSAI.actif()) return false;
  const nu = NU(),
    uid = crewUid();
  if (e.code && nu && nu.actif) {
    nu.effacer('iles/' + e.code).catch(() => {});
    if (uid) nu.effacer('joueurs/' + uid + '/iles/' + e.code).catch(() => {});
  }
  essaiJeterLocal(id);
  toast('L’île d’essai « ' + e.nom + ' » est jetée');
  toastT = 3;
  return true;
}
// le perso d'essai d'un pote : la carte enlevée (quitter : il quitte aussi le crew sur le serveur), ou l'île n'existe plus
function essaiJeterPote(e, quitter) {
  if (!e || e.sorte !== 'pote' || e.id === ESSAI.actif()) return false;
  const nu = NU(),
    uid = crewUid();
  if (quitter && e.code && nu && nu.actif && uid && e.role !== 'invite') {
    journalEcrire(e.code, 'parti');
    for (const k of ['membres/', 'maisons/', 'apparts/']) nu.effacer('iles/' + e.code + '/' + k + uid).catch(() => {});
    nu.effacer('joueurs/' + uid + '/iles/' + e.code).catch(() => {});
  }
  essaiJeterLocal(e.id);
  return true;
}
// ---------- le sélecteur (lobby/selecteur.js) ----------
function selPlusEssai() {
  const n = ESSAI.liste().filter(o => o.sorte === 'mien').length;
  return (
    `<div class="sel-carte sel-plus sel-pless"><div class="sel-gros">+</div><b class="sel-nomi">Nouvelle île d’essai</b>` +
    (n >= ESSAI.MAXMIEN
      ? `<div class="sel-li">${ESSAI.MAXMIEN} îles d’essai au plus : jettes-en une d’abord.</div>`
      : `<div class="sel-ch"><button class="sel-solid" data-a="ecreer:neuve" type="button">Île neuve</button><button class="sel-creux" data-a="ecreer:copie" type="button">Copie de mon île</button><button class="sel-creux" data-a="ecreer:max" type="button">Tout au maximum</button></div>`) +
    `</div>`
  );
}
function selEssaiQHtml() {
  const q = ESS.q;
  return (
    `<div class="sel-carte sel-dev sel-ess dv"><span class="sel-past dv sel-pst">ÎLE D’ESSAI</span><b class="sel-nomi sel-grand">${selEsc(q.nom)}</b>` +
    `<div class="sel-li sel-t13">C’est une île d’essai. Tu y joues avec un perso d’essai : ton vrai perso ne bouge pas.</div>` +
    `<div class="sel-bas"><button class="sel-creux" data-a="eq:non" type="button">Annuler</button><button class="sel-solid" data-a="eq:oui" type="button">Y aller</button></div></div>`
  );
}
function selEssaiJeterHtml() {
  const e = ESSAI.info(ESS.jeter) || { nom: '' };
  return (
    `<div class="sel-carte sel-dev sel-ess dv"><b class="sel-nomi sel-grand">Jeter l’île d’essai « ${selEsc(e.nom)} » ?</b>` +
    `<div class="sel-li sel-t13">Elle sera effacée pour de bon.</div>` +
    `<div class="sel-bas"><button class="sel-creux" data-a="ej:non" type="button">Annuler</button><button class="sel-solid" data-a="ej:oui" type="button">Jeter</button></div></div>`
  );
}
// les gestes du sélecteur pour les îles d'essai : rend vrai si le geste est pris ici
function selEssaiAction(a) {
  if (a === 'eq:oui') {
    essaiOui();
    return true;
  }
  if (a === 'eq:non') {
    ESS.q = null;
    selDraw();
    return true;
  }
  if (a.startsWith('ejet:')) {
    ESS.jeter = a.slice(5);
    selDraw();
    return true;
  }
  if (a === 'ej:oui' || a === 'ej:non') {
    if (a === 'ej:oui') essaiJeter(ESS.jeter);
    ESS.jeter = '';
    selDraw();
    return true;
  }
  if (a.startsWith('penl:')) {
    essaiJeterPote(ESSAI.info(a.slice(5)), true);
    selDraw();
    return true;
  }
  if (a.startsWith('ecreer:')) {
    const dep = a.slice(7);
    if (!essaiMoi()) return true;
    const o = ESSAI.creer(dep);
    if (!o) {
      selMsg(ESSAI.MAXMIEN + ' îles d’essai au plus : jettes-en une d’abord');
      return true;
    }
    selMsg('…');
    essaiAller(o.id, dep === 'max' ? { max: 1 } : { neuve: 1 });
    return true;
  }
  return false;
}
// ---------- le menu DEV : la ligne « Îles d'essai » (lobby/dev.js) ----------
function essaiDevHtml() {
  return (
    `<div class="dv-ess"><b>Îles d’essai</b>` +
    (ESSAI.motOk()
      ? `<span class="dv-essm">Le mot est tapé : tes îles d’essai sont dans le sélecteur d’île.</span><button class="dv-eb" data-e="sel" type="button">Ouvrir</button>`
      : `<input id="lDevMot" type="password" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="le mot secret"><button class="dv-eb" data-e="mot" type="button">OK</button><span class="dv-essm">${selEsc(ESS.mot)}</span>`) +
    `</div>`
  );
}
function essaiDevLier() {
  const P = $('lDevP'),
    i = P.querySelector('#lDevMot');
  for (const b of P.querySelectorAll('[data-e]')) b.onclick = () => essaiDevAction(b.dataset.e);
  if (i)
    i.addEventListener('keydown', e => {
      if (e.key === 'Enter') essaiDevAction('mot');
    });
}
async function essaiDevAction(a) {
  if (a === 'sel') {
    $('lDevP').hidden = true;
    lobSelecteur();
    return;
  }
  if (a === 'mot') {
    const i = $('lDevMot'),
      ok = await ESSAI.tester(i ? i.value : '');
    if (i) i.value = '';
    ESS.mot = ok ? '' : 'Ce n’est pas le mot';
    if (ok) {
      toast('Îles d’essai : elles sont dans le sélecteur d’île');
      toastT = 4;
    }
    if (save.dev) ldevDraw();
  }
}
// ---------- l'encart de l'île en jeu : la pastille « ÎLE D'ESSAI » (lobby/ecran.js, à chaque image) ----------
function essaiEncart() {
  const el = ath.el.encart;
  if (!el) return;
  const b = el.querySelector('.ess-enc');
  if (ESS.ici && !el.hidden) {
    if (!b) {
      const s = document.createElement('span');
      s.className = 'ess-enc';
      s.textContent = 'ÎLE D’ESSAI';
      el.insertBefore(s, el.firstChild);
    }
  } else if (b) b.remove();
}
