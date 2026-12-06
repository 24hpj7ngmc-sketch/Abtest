// [lobby/raz.js] (îles d'essai, partie C, 6/12/2026 · master prod 1, agent « remise à zéro » ; commande claude/prompt-iles-essai.md, contrats docs/ILES-ESSAI-CONTRAT.md et docs/CREW-CONTRAT.md)
// « Remettre mon île à zéro » : un bouton du menu DEV (lobby/dev.js), seulement sur sa VRAIE île (ESSAI.actif() === ''), chez lui, s'il en est le chef (razPeut).
// Double confirmation (#razV) : la fenêtre qui dit ce qui sera perdu, pour lui et pour ses N potes, puis il tape le nom de l'île (sans compter majuscules ni accents).
// Sur le serveur, UNE écriture (PATCH de iles/<code>) : ile = une île vide (évolution 1), dons, dmat, depenses, acc, carr, metiers, journal, bebes, apparts effacés, raz = l'heure ;
// restent le code, le nom, celeste, ouverte, membres et leurs rôles ; rien dans rendu (les dons sont perdus). Il faut du réseau si l'île est en ligne.
// Pour lui : une sauvegarde neuve, comme un joueur qui ouvre le jeu pour la première fois ; elle garde son code d'île (monCrew ; monSync '-' : son île neuve gagne au chargement
// et part au serveur), ses crews, ses invitations, ses parts de caisse déjà prises (rendus), les remises à zéro déjà vues (razVu) et le mode DEV ; sa sauvegarde de Dernier Toit est effacée ;
// window.__bascule d'abord (persist() ne réécrit plus rien), puis la page se recharge. Ses décors dans les apparts des autres crews sont effacés aussi (son perso repart de zéro).
// Chez ses potes (razRecu : crewRecu sur l'île, et une lecture de leurs crews au chargement) : la marque vue une fois (save.razVu[code] = raz) : « Le chef a remis l'île à zéro »,
// leurs décors d'appart de cette île rentrent dans leur Inventaire, leurs dons d'avant sont oubliés par le téléphone (sinon le prochain don les ferait revenir).
const RAZ = { el: null, etape: 0, msg: '', enCours: false, nom: '', n: 0 },
  RAZCHAMPS = ['dons', 'dmat', 'depenses', 'acc', 'carr', 'metiers', 'journal', 'bebes', 'apparts'],
  RAZCLE = 'ile5-raz', // posée juste avant le rechargement : le message à l'arrivée (lu une fois)
  razAttends = ms => new Promise(r => setTimeout(r, ms)),
  // ce qui attend encore dans la file du téléphone (interface/nuage.js) : le PATCH ne doit pas y entrer derrière
  razFile = () => {
    try {
      const f = JSON.parse(localStorage.getItem('ile5-nuage-f') || '[]');
      return Array.isArray(f) ? f.length : 0;
    } catch (_) {
      return 0;
    }
  },
  // le nom tapé et le nom de l'île se comparent sans majuscules, sans accents, apostrophes et espaces comptés pareil
  razPlat = s =>
    String(s || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[’`]/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase(),
  razVus = () => {
    if (!save.razVu || typeof save.razVu !== 'object' || Array.isArray(save.razVu)) save.razVu = {};
    return save.razVu;
  };
// le bouton existe-t-il ? sa vraie île (pas une île d'essai), chez lui (pas en visite), et il en est le chef
function razPeut() {
  const E = typeof ESSAI === 'object' && ESSAI ? ESSAI : null,
    uid = crewUid();
  return !(E && E.actif()) && !VISIT.on && !CREW.on && !CR.away && !(CR.hv && CR.hv.chef && uid && CR.hv.chef !== uid);
}
// ses potes : les membres de son île, sans lui (un crew céleste ; une île seule n'en a pas)
function razPotes() {
  const uid = crewUid(),
    v = CR.hv;
  return v ? Object.keys(crewMembresDe(v)).filter(u => u !== uid && u !== v.chef).length : 0;
}
const razNom = () => String((CR.hv && CR.hv.nom) || 'Île de ' + crewNom()).slice(0, 30);
// ---------- la fenêtre ----------
function razOuvrir() {
  if (!razPeut()) {
    toast('Seulement sur ta vraie île, chez toi');
    return false;
  }
  $('lDevP').hidden = true;
  if (!RAZ.el) {
    RAZ.el = document.createElement('div');
    RAZ.el.id = 'razV';
    RAZ.el.hidden = true;
    document.body.appendChild(RAZ.el);
    RAZ.el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]');
      if (b && !b.disabled) razAction(b.dataset.a);
    });
    RAZ.el.addEventListener('input', razTape);
    RAZ.el.addEventListener('keydown', e => {
      e.stopPropagation(); // les touches tapées dans le champ ne font pas marcher le héros
      if (e.key === 'Enter') razAction('valider');
    });
  }
  RAZ.etape = 1;
  RAZ.msg = '';
  RAZ.nom = razNom();
  RAZ.n = razPotes();
  RAZ.el.hidden = false;
  razDessin();
  return true;
}
function razFermer() {
  RAZ.etape = 0;
  if (RAZ.el) RAZ.el.hidden = true;
}
const razEsc = s =>
  String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function razDessin() {
  const el = RAZ.el;
  if (!el || el.hidden) return;
  const n = RAZ.n,
    nom = razEsc(RAZ.nom),
    li = L => '<ul>' + L.map(t => '<li>' + t + '</li>').join('') + '</ul>',
    potes = n
      ? li([
          'le village du crew repart de zéro',
          'la caisse est vidée : <i>leurs dons sont perdus</i>',
          'leurs décors d’appart reviennent dans leur Inventaire',
          'ils restent membres, avec leur rôle ; leur perso ne bouge pas'
        ])
      : li(['personne d’autre n’est touché : ton île n’a pas d’autre membre']);
  let corps;
  if (RAZ.etape === 1)
    corps =
      `<h2>Remettre mon île à zéro ?</h2><p class="raz-sous">« ${nom} » repart de rien, comme au premier jour. On ne revient pas en arrière.</p>` +
      `<div class="raz-cols"><div class="raz-col raz-perdu"><b>Pour toi : tout est perdu</b>` +
      li([
        'tes héros, tes armes et leurs arbres',
        'ton or, tes éclats, ton Alzium, ton Marbrufle',
        'ton Inventaire et les décors de tes apparts',
        'ta partie de Dernier Toit',
        'ton village et ton terrain : l’île repart à l’évolution 1'
      ]) +
      `</div><div class="raz-col raz-perdu"><b>Pour ${n === 1 ? 'ton pote' : n ? 'tes ' + n + ' potes' : 'tes potes'}</b>${potes}</div>` +
      `<div class="raz-col raz-garde"><b>Ce qui reste</b>` +
      li([
        'le code de l’île, son nom, crew céleste ou non, ouverte ou non',
        'ton nom, ton compte, le mode DEV, le mot secret',
        'tes îles d’essai, tes crews chez les autres, tes invitations'
      ]) +
      `</div></div><div class="raz-bas"><button class="raz-creux" data-a="annuler" type="button">Annuler</button>` +
      `<button class="raz-rouge" data-a="suite" type="button">Continuer</button></div>`;
  else
    corps =
      `<h2>Dernière étape</h2><p class="raz-sous">Pour valider, tape le nom de ton île : <b>${nom}</b></p>` +
      `<input id="razNom" maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${nom}">` +
      `<div class="raz-bas"><button class="raz-creux" data-a="annuler" type="button">Annuler</button>` +
      `<button class="raz-rouge" data-a="valider" type="button" disabled>${RAZ.enCours ? 'Remise à zéro…' : 'Tout remettre à zéro'}</button></div>`;
  el.innerHTML =
    `<div class="raz-voile"></div><div class="raz-carte raz-e${RAZ.etape}">${corps}` +
    `<p class="raz-msg" aria-live="polite">${razEsc(RAZ.msg)}</p></div>`;
  const i = el.querySelector('#razNom');
  if (i) i.focus();
}
// le bouton « Tout remettre à zéro » ne s'allume que quand le nom tapé est le bon
function razTape() {
  const i = RAZ.el && RAZ.el.querySelector('#razNom'),
    b = RAZ.el && RAZ.el.querySelector('[data-a="valider"]');
  if (i && b) b.disabled = RAZ.enCours || razPlat(i.value) !== razPlat(RAZ.nom);
}
function razDit(t) {
  RAZ.msg = t || '';
  const m = RAZ.el && RAZ.el.querySelector('.raz-msg');
  if (m) m.textContent = RAZ.msg;
}
async function razAction(a) {
  if (typeof SND === 'object' && SND.play) SND.play('tick');
  if (a === 'annuler') return razFermer();
  if (a === 'suite') {
    RAZ.etape = 2;
    RAZ.msg = '';
    return razDessin();
  }
  if (a === 'valider') {
    const i = RAZ.el.querySelector('#razNom');
    if (RAZ.etape !== 2 || RAZ.enCours || !i || razPlat(i.value) !== razPlat(RAZ.nom)) return;
    const b = RAZ.el.querySelector('[data-a="valider"]');
    if (b) {
      b.disabled = true;
      b.textContent = 'Remise à zéro…';
    }
    const ok = await razFaire();
    if (!ok && b) {
      b.textContent = 'Tout remettre à zéro';
      razTape();
    }
  }
}
// ---------- la remise à zéro ----------
// o.sansRecharger (tests) : tout est écrit, la page n'est pas rechargée. Rend true si c'est fait.
async function razFaire(o) {
  o = o || {};
  if (RAZ.enCours) return false;
  if (!razPeut()) {
    razDit('Seulement sur ta vraie île, chez toi');
    return false;
  }
  RAZ.enCours = true;
  try {
    const code = save.monCrew || '';
    if (code && !(await razServeur(code))) return false;
    razLocal(code, o);
    return true;
  } catch (e) {
    console.error(e);
    window.__bascule = false;
    if (!CR.hStop) crewHomeListen();
    razDit('Ça n’a pas marché : réessaie avec du réseau');
    return false;
  } finally {
    RAZ.enCours = false;
  }
}
async function razServeur(code) {
  const nu = NU(),
    sans = () => (razDit('Pas de réseau : la remise à zéro attendra'), false);
  if (!nu || !nu.actif) return sans();
  try {
    await nu.pret();
  } catch (_) {
    return sans();
  }
  for (let i = 0; i < 20 && razFile(); i++) await razAttends(150); // ce qui attend dans la file part d'abord
  let v;
  try {
    v = await nu.lire('iles/' + code);
  } catch (_) {
    return sans();
  }
  if (nu.etat !== 'ok' || razFile()) return sans();
  if (!v) return true; // plus d'île à ce code sur le serveur : le téléphone seulement
  if (v.chef && v.chef !== nu.uid) {
    razDit('Ce n’est pas ton île : rien n’a bougé');
    return false;
  }
  // d'ici au rechargement, plus rien ne part vers l'île : ni la sauvegarde (persist, donc CREW.touch), ni ce qui attendait, ni ce qui arrive du serveur
  window.__bascule = true;
  if (CR.hStop) CR.hStop();
  CR.hStop = null;
  clearTimeout(CR.wt);
  clearTimeout(CR.rt);
  CR.wt = CR.rt = 0;
  CR.dirty = false;
  CR.pend = [];
  for (let i = 0; i < 30 && (CR.fly.length || performance.now() - CR.lastW < 1200); i++) await razAttends(150);
  const patch = { ile: { e: 1, v: [], t: '' }, raz: Date.now() };
  for (const k of RAZCHAMPS) patch[k] = null;
  try {
    await nu.maj('iles/' + code, patch); // coupé juste là (rare) : le PATCH attend dans la file et part en premier au retour du réseau, avant l'île neuve
  } catch (e) {
    window.__bascule = false;
    crewHomeListen();
    razDit('Le serveur a refusé : rien n’a bougé');
    return false;
  }
  const uid = nu.uid;
  await Promise.all(
    (Array.isArray(save.crews) ? save.crews : []).map(c =>
      nu.effacer('iles/' + c.c + '/apparts/' + uid).catch(() => {})
    )
  );
  try {
    await nu.lire('iles/' + code); // la copie du téléphone (le cache, lu au chargement) : l'île remise à zéro, pas celle d'avant
  } catch (_) {}
  return true;
}
// sa sauvegarde neuve, sa sauvegarde de Dernier Toit effacée, la petite vue de son île oubliée ; puis le rechargement
function razLocal(code, o) {
  const s = save,
    neuve = {
      shards: 300,
      lv: {},
      dev: !!s.dev,
      devOk: !!s.devOk,
      devOpt: s.devOpt || {},
      monCrew: code,
      monSync: code ? '-' : '', // '-' n'est jamais une empreinte : au chargement, son île neuve gagne sur l'île vide du serveur (crewHomeApply) et part au serveur
      crews: Array.isArray(s.crews) ? s.crews : [],
      invites: Array.isArray(s.invites) ? s.invites : [],
      rendus: s.rendus || {}, // ses parts de caisse déjà prises dans les crews des autres : pas deux fois
      razVu: razVus()
    };
  window.__bascule = true;
  localStorage.setItem('ile5-save', JSON.stringify(neuve));
  localStorage.removeItem('dernier-toit-v1');
  localStorage.setItem(RAZCLE, '1');
  for (const k of ['ile5-selimg', 'ile5-selinfo'])
    try {
      const d = JSON.parse(localStorage.getItem(k) || 'null');
      if (d && typeof d === 'object') {
        delete d.moi;
        if (code) delete d[code];
        localStorage.setItem(k, JSON.stringify(d));
      }
    } catch (_) {}
  if (!o.sansRecharger) location.reload();
}
// ---------- chez ses potes ----------
// une île de crew lue (crewRecu sur l'île ; razBoot au chargement) : sa remise à zéro est vue une fois. Rend true si elle les a touchés (message, décors, dons).
function razRecu(code, v) {
  const t = Math.round(+(v && v.raz) || 0),
    uid = crewUid();
  if (!t || !code || !uid || v.chef === uid) return false;
  const R = razVus();
  if ((R[code] || 0) >= t) return false;
  R[code] = t;
  const ici = CREW.on && CREW.code === code,
    live = ici && !!CR.v && CR.v.raz !== v.raz, // il était sur l'île quand elle a été remise à zéro
    me = v.membres && typeof v.membres === 'object' ? v.membres[uid] : null,
    avant = me ? (+me.depuis || 0) < t : live; // arrivé après : rien à lui rendre ni à lui dire
  if (avant) {
    CR.md[code] = 0;
    CR.mm[code] = { az: 0, mb: 0 };
    for (const k of Object.keys(CR.posted)) if (CR.posted[k].c === code) delete CR.posted[k];
    CR.fileQ = CR.fileQ.filter(e => e.c !== code);
    if (ici) {
      // ce qu'il bâtissait de l'île d'avant ne part plus (un adjoint ne la ferait pas revenir)
      clearTimeout(CR.wt);
      CR.wt = 0;
      CR.dirty = false;
      CR.pend = CR.pend.filter(e => e.c !== code);
    }
    const n = razDecos(code, uid);
    toast(
      (ici
        ? 'Le chef a remis l’île à zéro'
        : 'Le chef de « ' + String(v.nom || '').slice(0, 30) + ' » a remis l’île à zéro') +
        (n
          ? ' : ' +
            (n > 1 ? 'tes ' + n + ' décors de l’appart sont revenus' : 'ton décor de l’appart est revenu') +
            ' dans ton Inventaire'
          : '')
    );
    toastT = 6;
  }
  persist();
  return avant;
}
// ses décors d'appart de cette île rentrent dans son Inventaire ; sa copie sur le serveur est effacée (le téléphone a pu la republier avant de voir la remise à zéro)
function razDecos(code, uid) {
  const L = save.apd && Array.isArray(save.apd[code]) ? save.apd[code] : [];
  let n = 0;
  for (const it of L) if (decoInvPlus(it.t)) n++;
  if (save.apd) delete save.apd[code];
  delete DECO.pub[code];
  const nu = NU();
  if (nu && nu.actif) nu.effacer('iles/' + code + '/apparts/' + uid).catch(() => {});
  return n;
}
// au chargement : ses crews sont lus une fois (un pote absent voit la remise à zéro sans attendre d'y aller)
function razBoot() {
  const nu = NU();
  if (!nu || !nu.actif || !Array.isArray(save.crews) || !save.crews.length) return;
  nu.pret()
    .then(() => {
      for (const c of save.crews.slice())
        crewLire(c.c)
          .then(v => {
            if (v && !v.pub && save.crews.some(o => o.c === c.c)) razRecu(c.c, v);
          })
          .catch(() => {});
    })
    .catch(() => {});
}
setTimeout(razBoot, 3000);
// à l'arrivée après sa remise à zéro : le message, une fois (dans le sélecteur s'il est ouvert)
setTimeout(() => {
  let t = null;
  try {
    t = localStorage.getItem(RAZCLE);
    localStorage.removeItem(RAZCLE);
  } catch (_) {}
  if (!t) return;
  const m = 'Ton île est remise à zéro : tu repars comme au premier jour';
  if (typeof selOuvert === 'function' && selOuvert()) selMsg(m);
  else {
    toast(m);
    toastT = 5;
  }
}, 1500);
