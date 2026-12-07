// [lobby/selecteur.js] (crew céleste, A1) Le sélecteur d'île : « Sur quelle île tu vas ? », à chaque ouverture de l'appli (après le chargement de l'île, jamais au retour d'un mini-jeu ;
// une sauvegarde neuve : le sélecteur, puis le choix du premier héros). Croquis validé : sel2 (les cartes), sel3 (« Devenir un crew céleste », « Ouverte aux invités »).
// Une carte par île : la sienne d'abord (bord doré), les îles où l'on est membre (save.crews), celles où l'on est venu en invité (save.invites), puis « + Une autre île » (le code, Rejoindre le crew, Venir en invité).
// Chaque carte : la petite vue de l'île (prise par le jeu quand on la quitte ou à l'ouverture du sélecteur, localStorage['ile5-selimg'] ; à défaut un dégradé de ciel), la pastille du rôle,
// le nom, l'évolution et les membres, qui est dessus (iles/<code>/ici, « hors réseau » sans réseau), la caisse (pas pour un invité), « Depuis hier : … » (le journal et les chantiers, depuis save.selVu), « Y aller ».
// En haut à droite, le nom du joueur (« Fred · changer mon nom »). En jeu, toucher l'encart de l'île (à droite de la mini-carte) rouvre le sélecteur (lobby/ecran.js).
// Les cartes s'affichent tout de suite avec ce que le téléphone sait (localStorage['ile5-selinfo']), puis avec ce que dit le serveur (NUAGE.lire, une lecture par île).
// window.__nosel (vrai par défaut dans les pages de test, outils/mk3d.py) : le sélecteur ne s'ouvre pas tout seul.
const SEL = {
    ouvert: false,
    depart: false, // ouvert à l'ouverture de l'appli : le choix du premier héros attend
    enJeu: false, // rouvert en jeu : on peut le refermer (✕)
    devenir: false, // la fenêtre « Devenir un crew céleste » est ouverte (croquis 3)
    nomEd: false, // le nom du joueur se change
    vu: {}, // save.selVu au moment de l'ouverture (« Depuis hier » ne bouge pas pendant qu'on regarde)
    v: {}, // les données lues de chaque île (clé : 'moi' ou le code)
    res: {}, // le résumé de chaque carte (gardé dans le téléphone)
    lit: {}, // une lecture en cours
    msg: '',
    photoT: 0
  },
  SELIMG = 'ile5-selimg',
  SELINFO = 'ile5-selinfo',
  selEsc = s =>
    String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
  selOuvert = () => SEL.ouvert && !$('selV').hidden,
  selLs = (k, d) => {
    try {
      const o = JSON.parse(localStorage.getItem(k) || 'null');
      return o && typeof o === 'object' && !Array.isArray(o) ? o : d;
    } catch (_) {
      return d;
    }
  },
  selLsSet = (k, o) => {
    try {
      localStorage.setItem(k, JSON.stringify(o));
    } catch (_) {}
  };
LPAN.push('selV'); // un panneau comme les autres : l'île attend (lobOv), « Pendant ton absence » aussi
SEL.res = selLs(SELINFO, {});
// ---------- les îles du sélecteur ----------
// [{ k ('moi', le code, ou l'id d'une île d'essai), c (le code, '' pour la sienne sans code), sorte : 'moi' | 'essai' | 'membre' | 'invite', n (le nom gardé), ess (l'entrée de la liste des îles d'essai) }]
// (îles d'essai) les mêmes cartes quelle que soit la sauvegarde chargée : la vraie île, ses crews et ses invitations viennent toujours de la vraie sauvegarde (essaiVraie) ;
// puis ses îles d'essai (mode DEV et mot secret ; celle qui est chargée toujours) et les îles d'essai de potes où son perso d'essai est membre ou invité (lobby/essais.js)
function selListe() {
  const V = essaiVraie(),
    act = ESSAI.actif(),
    E = ESSAI.liste(),
    L = [{ k: 'moi', c: V.monCrew || '', sorte: 'moi', n: '' }],
    vu = new Set([V.monCrew]);
  for (const e of E)
    if (e.sorte === 'mien' && (essaiMoi() || e.id === act)) {
      if (e.code) vu.add(e.code);
      L.push({ k: e.id, c: e.code || '', sorte: 'essai', n: e.nom, ess: e });
    }
  for (const c of Array.isArray(V.crews) ? V.crews : [])
    if (c && c.c && !vu.has(c.c)) {
      vu.add(c.c);
      L.push({ k: c.c, c: c.c, sorte: 'membre', n: c.n || '' });
    }
  for (const c of Array.isArray(V.invites) ? V.invites : [])
    if (c && c.c && !vu.has(c.c)) {
      vu.add(c.c);
      L.push({ k: c.c, c: c.c, sorte: 'invite', n: c.n || '' });
    }
  for (const e of E)
    if (e.sorte === 'pote' && e.code && !vu.has(e.code)) {
      vu.add(e.code);
      L.push({ k: e.id, c: e.code, sorte: e.role === 'invite' ? 'invite' : 'membre', n: e.nom, ess: e });
    }
  return L;
}
// l'île où l'on est en ce moment : 'moi', un code, l'id d'une île d'essai, ou '' (le salon d'un hôte)
const selIci = () => {
  const e = ESS.ici ? ESSAI.essai() : null;
  if (CREW.on) return e && e.sorte === 'pote' && e.code === CREW.code ? e.id : CREW.code;
  if (VISIT.on) return '';
  return e ? (e.sorte === 'mien' ? e.id : '') : 'moi';
};
// la carte de l'île de la sauvegarde chargée (sa vraie île, ou l'île d'essai chargée) : ses données sont celles du jeu (CR.hv, save)
const selChez = it => (it.k === 'moi' ? !ESS.ici : it.sorte === 'essai' && it.k === ESSAI.actif());
// ---------- ouvrir, fermer ----------
// au premier chargement de l'île (lobbyEnter) : rend vrai si le sélecteur s'ouvre (le premier héros attend qu'on ait choisi son île)
function selDemarrage() {
  if (window.__nosel) return false;
  selOuvrir({ depart: true });
  return true;
}
// o : { depart, enJeu, devenir }
function selOuvrir(o) {
  o = o || {};
  if (window.__nosel && !o.force && o.depart) return false;
  for (const id of LPAN) if (id !== 'selV') $(id).hidden = true;
  $('mapV').hidden = true;
  SEL.ouvert = true;
  SEL.depart = !!o.depart;
  SEL.enJeu = !o.depart;
  SEL.devenir = !!o.devenir;
  SEL.nomEd = false;
  SEL.msg = '';
  const V = essaiVraie();
  SEL.vu = Object.assign({}, V.selVu && typeof V.selVu === 'object' ? V.selVu : {});
  $('selV').hidden = false;
  selDraw();
  selLire();
  // la petite vue de l'île où l'on est (le village a eu le temps de se poser)
  clearTimeout(SEL.photoT);
  SEL.photoT = setTimeout(() => {
    if (selPhoto(selIci())) selDraw();
  }, 900);
  if (!o.depart) SND.play('tick');
  return true;
}
function selFermer() {
  $('selV').hidden = true;
  SEL.ouvert = false;
  SEL.devenir = false;
  ESS.q = null;
  ESS.jeter = '';
  SEL.nomEd = false;
  const d = SEL.depart;
  SEL.depart = false;
  // une sauvegarde neuve choisit maintenant son premier héros (le Guide attend que le panneau soit refermé)
  if (d && premNeeded()) premOpen();
}
// ---------- lire les îles sur le serveur (une lecture par île ; hors réseau, NUAGE rend la copie du téléphone) ----------
function selLire() {
  const nu = NU();
  if (!nu || !nu.actif) return;
  for (const it of selListe()) {
    if (!it.c || SEL.lit[it.k]) continue;
    SEL.lit[it.k] = true;
    crewLire(it.c) // (règles du serveur) une île fermée dont on n'est pas membre : sa partie publique seulement
      .then(v => selRecu(it, v, true))
      .catch(() => {})
      .then(() => {
        SEL.lit[it.k] = false;
      });
  }
}
// une île lue : on en tire la carte ; une île de crew dont on n'est plus membre (crew rendu en île seule, exclu) sort du sélecteur, avec sa part de la caisse s'il y en a une
function selRecu(it, v, frais) {
  const uid = crewUid();
  if (it.k === 'moi' || it.sorte === 'essai') {
    if (v && typeof v === 'object') {
      SEL.v[it.k] = v;
      if (it.sorte === 'essai' && v.nom && it.ess.nom !== essaiNomCourt(v.nom))
        ESSAI.maj(it.k, { nom: essaiNomCourt(v.nom) });
    }
  } else if (it.ess) {
    // (îles d'essai) l'île d'essai d'un pote : jetée par son chef, ou plus membre : le perso d'essai est jeté (pas de part de la caisse : elle était au perso d'essai)
    const fini =
      frais && NU() && NU().etat === 'ok' && uid && it.k !== ESSAI.actif()
        ? !v || typeof v !== 'object'
          ? 'n’existe plus'
          : it.sorte === 'membre' && !v.pub && (!(v.membres && v.membres[uid]) || !crewCel(v))
            ? 'plus'
            : ''
        : '';
    if (fini) {
      essaiJeterPote(it.ess, false);
      toast(
        fini === 'plus'
          ? 'Tu ne fais plus partie de « ' + it.ess.nom + ' » : ton perso d’essai est jeté'
          : 'L’île d’essai « ' + it.ess.nom + ' » n’existe plus'
      );
      toastT = 5;
    } else if (v && typeof v === 'object')
      SEL.v[it.k] = v.pub && SEL.v[it.k] ? Object.assign({}, SEL.v[it.k], v, { ici: null }) : v;
  } else if (frais && !ESS.ici && NU() && NU().etat === 'ok' && it.sorte === 'membre' && uid) {
    // (îles d'essai) seulement quand la vraie sauvegarde est chargée : sa part de la caisse va au vrai perso
    if (!v || typeof v !== 'object') {
      crewOubli(it.c);
      toast('« ' + (it.n || 'Une île') + ' » n’existe plus : elle sort de ta liste');
      toastT = 4;
    } else if (!(v.membres && v.membres[uid]) || !crewCel(v)) {
      crewRendu(it.c, v);
      crewOubli(it.c);
      toast(
        !crewCel(v)
          ? '« ' +
              String(v.nom || it.n || 'Ton crew').slice(0, 30) +
              ' » est redevenue une île seule : elle sort de ta liste'
          : 'Tu ne fais plus partie de « ' + String(v.nom || it.n).slice(0, 30) + ' »'
      );
      toastT = 5;
    } else {
      crewMaisonRendu(it.c, v);
      SEL.v[it.k] = v;
      const c = save.crews.find(o => o.c === it.c);
      if (c && v.nom && c.n !== String(v.nom).slice(0, 30)) {
        c.n = String(v.nom).slice(0, 30);
        persist();
      }
    }
  } else if (v && typeof v === 'object') {
    // (règles) une partie publique (île fermée aux invités) complète ce qu'on savait déjà de l'île (évolution, petite vue) ; qui est dessus : on ne le sait plus
    SEL.v[it.k] = v.pub && SEL.v[it.k] ? Object.assign({}, SEL.v[it.k], v, { ici: null }) : v;
    if (it.sorte === 'invite' && v.nom) {
      const c = crewInvites().find(o => o.c === it.c);
      if (c) c.n = String(v.nom).slice(0, 30);
    }
  }
  selDraw();
}
// ---------- le résumé d'une carte ----------
// « Depuis hier », « Depuis 14 h », « Depuis lundi », « Depuis le 3 déc. »
function selQuand(t) {
  const d = new Date(t),
    n = new Date(),
    j0 = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(),
    dj = Math.round((j0(n) - j0(d)) / 864e5);
  if (dj <= 0) return Date.now() - t < 36e5 ? 'Depuis tout à l’heure' : 'Depuis ' + d.getHours() + ' h';
  if (dj === 1) return 'Depuis hier';
  if (dj < 7) return 'Depuis ' + JOURS[d.getDay()];
  return 'Depuis le ' + d.getDate() + ' ' + MOIS[d.getMonth()];
}
// ce qui s'est passé depuis la dernière visite : les chantiers finis, puis ce qu'ont fait les potes (le journal, comme « Pendant ton absence »), en une phrase courte
function selDepuis(it, v) {
  const vu = +SEL.vu[it.k] || 0;
  if (!vu) return '';
  const now = Date.now(),
    uid = crewUid();
  let nch = 0;
  if (it.k === 'moi') {
    const V = essaiVraie();
    for (const q of Array.isArray(V.chf) ? V.chf : []) if (q && +q.t > vu) nch++;
  } else
    for (const q of crewArr(v && v.ile && v.ile.v)) {
      const a = crewArr(q),
        f = +a[6];
      if (Number.isFinite(f) && f > vu && f <= now) nch++;
    }
  let ph = [];
  try {
    ph = absGroupes(
      absEntrees(v && v.journal).filter(e => e.t > vu),
      uid,
      it.k === 'moi'
    )
      .sort((a, b) => b.t - a.t)
      .map(r => r.html.replace(/<[^>]+>/g, ''));
  } catch (_) {}
  const L = (nch ? [nch + ' chantier' + (nch > 1 ? 's' : '') + ' fini' + (nch > 1 ? 's' : '')] : []).concat(ph),
    vus = L.slice(0, 2),
    reste = L.length - vus.length;
  return (
    selQuand(vu) +
    ' : ' +
    (vus.length
      ? vus.join(', ') + (reste > 0 ? ' et ' + reste + ' autre' + (reste > 1 ? 's' : '') : '')
      : 'rien de neuf') +
    '.'
  );
}
// qui est dessus : [noms] (sans moi) d'après iles/<code>/ici (« y est » si vu il y a moins de 3 min) ; null : on ne sait pas
function selQui(it, v) {
  const L = [],
    uid = crewUid(),
    now = Date.now(),
    I = v && v.ici && typeof v.ici === 'object' ? v.ici : null;
  if (CREW.simPote && CREW.simPote === it.k) L.push('Pote');
  if (!I) return v ? L : L.length ? L : null;
  for (const u of Object.keys(I)) {
    const e = I[u];
    if (u === uid || !e || !(+e.t > now - 180000) || +e.t > now + 6e5) continue;
    L.push(nmClean(e.nom) || 'Un pote');
  }
  return L;
}
function selQuiTexte(L) {
  if (!L || !L.length) return 'Personne dessus';
  const b = L.map(n => '<i>' + selEsc(n) + '</i>');
  if (L.length === 1) return b[0] + ' y est';
  if (L.length === 2) return b[0] + ' et ' + b[1] + ' y sont';
  return b[0] + ', ' + b[1] + ' et ' + (L.length - 2) + ' autre' + (L.length > 3 ? 's' : '') + ' y sont';
}
// le résumé d'une carte : { nom, e, n, cel, ouv, past, caisse, qui, dp, ferme }
function selResume(it) {
  const uid = crewUid(),
    nu = NU(),
    reseau = !!(nu && nu.actif && nu.etat !== 'hors' && nu.etat !== 'off'),
    chez = selChez(it),
    v = chez ? CR.hv || SEL.v[it.k] || null : SEL.v[it.k] || null,
    R = Object.assign({}, SEL.res[it.k] || {});
  if (chez) {
    const cel = crewCelChez();
    R.cel = cel;
    R.nom =
      (v && v.nom) || (it.sorte === 'essai' ? it.n : CREW.simCel ? 'Crew de ' + crewNom() : 'Île de ' + crewNom());
    R.e = Math.max(1, Math.min(6, (VISIT.on && VISIT.mine ? VISIT.mine.evo : save.evo) || 1));
    R.n = cel ? Math.max(1, v ? Object.keys(crewMembresDe(v)).length : 1) : 1;
    R.ouv = !!(v && v.ouverte);
    R.past = it.sorte === 'essai' ? 'ÎLE D’ESSAI' : cel ? 'MON ÎLE · CHEF' : 'MON ÎLE · SEULE';
    R.caisse =
      CREW.home && !VISIT.on ? { or: CREW.caisse, az: CREW.az, mb: CREW.mb } : v ? crewCaisseDe(v) : R.caisse || null;
    if (it.sorte === 'essai') R.h = essaiHeros(HEROS.filter(hOk).length);
  } else if (it.k === 'moi' || it.sorte === 'essai') {
    // (îles d'essai) sa vraie île quand une île d'essai est chargée, ou une île d'essai qui ne l'est pas : ce que dit le serveur, et ce que la liste ou la vraie sauvegarde en gardent
    const cel = crewCel(v),
      V = essaiVraie();
    R.cel = cel;
    R.nom = (v && v.nom) || (it.sorte === 'essai' ? it.n : R.nom || 'Île de ' + crewNom());
    R.e = Math.max(
      1,
      Math.min(6, (it.k === 'moi' ? V.evo : it.ess.evo || (v && v.ile && Math.round(+v.ile.e))) || R.e || 1)
    );
    R.n = cel && v ? Math.max(1, Object.keys(crewMembresDe(v)).length) : 1;
    R.ouv = !!(v && v.ouverte);
    R.past = it.sorte === 'essai' ? 'ÎLE D’ESSAI' : cel ? 'MON ÎLE · CHEF' : 'MON ÎLE · SEULE';
    R.caisse = v ? crewCaisseDe(v) : R.caisse || null;
    if (it.sorte === 'essai') R.h = essaiHeros(it.ess.nh || { neuve: 1, max: HEROS.length }[it.ess.depart] || 0);
  } else if (v) {
    const me = v.membres && v.membres[uid];
    R.nom = String(v.nom || it.n || 'Île').slice(0, 30);
    R.e = Math.max(1, Math.min(6, Math.round(+(v.ile && v.ile.e)) || 1));
    R.cel = crewCel(v);
    R.n = Object.keys(crewMembresDe(v)).length;
    R.ouv = !!v.ouverte;
    R.past =
      it.sorte === 'invite'
        ? 'INVITÉ'
        : me && me.role === 'adjoint'
          ? 'ADJOINT'
          : me && me.role === 'chef'
            ? 'CHEF'
            : 'MEMBRE';
    R.caisse = it.sorte === 'invite' ? null : crewCaisseDe(v);
  } else {
    R.nom = R.nom || it.n || 'Île';
    R.past = it.sorte === 'invite' ? 'INVITÉ' : R.past || 'MEMBRE';
    if (it.sorte === 'invite') R.caisse = null;
  }
  if (CREW.on && it.c && CREW.code === it.c && (CR.v === v || it.ess) && it.sorte !== 'invite' && crewIci())
    R.caisse = { or: CREW.caisse, az: CREW.az, mb: CREW.mb };
  if (it.sorte === 'essai') R.dp = '';
  else if (it.sorte === 'invite')
    R.dp = v && !v.ouverte ? 'Fermée aux invités pour l’instant.' : 'Tu t’y promènes et tu y joues. Tu ne bâtis pas.';
  else if (it.ess) R.dp = 'Tu y joues avec ton perso d’essai : ton vrai perso ne bouge pas.';
  else if (v) R.dp = selDepuis(it, v);
  else if (it.k === 'moi') R.dp = selDepuis(it, null);
  const q = it.c || it.k !== 'moi' ? selQui(it, v) : CREW.simPote === 'moi' ? ['Pote'] : null;
  R.qui = !reseau ? (CREW.simPote === it.k ? ['Pote'] : 'hors') : q;
  // gardé dans le téléphone pour la prochaine ouverture (sans « qui est dessus », qui change sans arrêt)
  SEL.res[it.k] = {
    nom: R.nom,
    e: R.e,
    n: R.n,
    cel: R.cel,
    ouv: R.ouv,
    past: R.past,
    caisse: R.caisse,
    dp: R.dp,
    h: R.h
  };
  return R;
}
// ---------- l'image d'une île : une petite vue du ciel prise par le jeu ----------
const selImgs = () => selLs(SELIMG, {});
// prend la vue de l'île affichée pour la clé k ('moi' ou un code) ; rend vrai si une image a été gardée
function selPhoto(k) {
  if (!k || window.__norender || !LB.on || typeof renderer !== 'object' || !renderer || jeuOuvert()) return false;
  if (typeof VITRINE === 'object' && VITRINE && VITRINE.ouverte) return false; // la vitrine d'un hall dessine à sa taille
  if (k !== selIci()) return false;
  const F = lob.fog,
    f0 = F ? [F.near, F.far] : null;
  try {
    const cv = renderer.domElement,
      W = cv.width,
      H = cv.height;
    if (!W || !H) return false;
    const R = Math.max(120, RI || 200),
      cam = new THREE.PerspectiveCamera(38, W / H, 1, 4000);
    cam.position.set(R * 0.45, R * 0.95, R * 1.75);
    cam.lookAt(0, -R * 0.08, 0);
    if (F) {
      F.near = 3000;
      F.far = 6000;
    }
    renderer.render(lob, cam);
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 136;
    const g = c.getContext('2d'),
      sh = Math.min(H, (W * 136) / 320);
    g.drawImage(cv, 0, (H - sh) / 2, W, sh, 0, 0, 320, 136);
    if (F) {
      F.near = f0[0];
      F.far = f0[1];
    }
    renderer.render(lob, lcam); // l'écran retrouve la vue du joueur avant d'être montré
    const url = c.toDataURL('image/jpeg', 0.72);
    if (!/^data:image\/jpeg/.test(url) || url.length < 400) return false;
    const I = selImgs();
    delete I[k];
    I[k] = url;
    const ks = Object.keys(I);
    while (ks.length > 10) delete I[ks.shift()];
    selLsSet(SELIMG, I);
    return true;
  } catch (_) {
    if (F && f0) {
      F.near = f0[0];
      F.far = f0[1];
    }
    return false;
  }
}
// on quitte l'île affichée (crew.js : crewAller, crewRetour) : sa petite vue pour sa carte
function selQuitte() {
  selPhoto(selIci());
}
// ---------- le dessin ----------
const SELLIGNES = [
  'Jusqu’à <i>6 membres</i> ; toi et tes adjoints bâtissez.',
  'Une <i>caisse commune</i> : or, Alzium, Marbrufle.',
  'Ta Maison devient le <i>palais du crew</i> : un étage par membre.',
  'Tu peux revenir en île seule quand tu veux.'
];
function selCarte(it, img) {
  const R = selResume(it),
    moi = it.k === 'moi',
    chez = selChez(it),
    ess = !!it.ess, // (îles d'essai) une île d'essai : la sienne (sorte 'essai') ou celle d'un pote (membre, invité)
    charge = ess && it.k === ESSAI.actif(),
    ici = selIci() === it.k && !SEL.depart,
    fond = img
      ? `background-image:url(${img})`
      : it.ess
        ? `background-image:linear-gradient(180deg,#0f3d5a 0%,#2a8ab0 55%,#bfefff 100%)`
        : `background-image:linear-gradient(180deg,#0f123d 0%,#5447a3 55%,#ffbda3 100%)`,
    qui =
      R.qui === 'hors'
        ? '<span class="sel-pt g"></span>hors réseau'
        : R.qui === null || R.qui === undefined
          ? '<span class="sel-pt g"></span>…'
          : `<span class="sel-pt${R.qui.length ? '' : ' g'}"></span>${selQuiTexte(R.qui)}`,
    cs =
      R.caisse && (R.cel || R.caisse.or > 0 || R.caisse.az > 0 || R.caisse.mb > 0)
        ? `<div class="sel-cs"><span class="o">${crewSep(R.caisse.or || 0)} or</span><span class="a">${crewSep(R.caisse.az || 0)} Alzium</span><span class="m">${crewSep(R.caisse.mb || 0)} Marbrufle</span></div>`
        : '',
    evo =
      'Évolution <i>' +
      (R.e || '?') +
      '</i>' +
      (it.sorte === 'essai' && R.h ? ' · ' + R.h : '') +
      (R.cel && R.n ? ' · <i>' + R.n + '</i> sur ' + CREWMAX : ''), // une île seule n'a pas de membres à compter
    code = chez && save.monCrew && crewActif(),
    past =
      it.sorte === 'essai'
        ? `<span class="sel-past dv">ÎLE D’ESSAI</span>`
        : ess
          ? `<span class="sel-pasts"><span class="sel-past dv">ÎLE D’ESSAI</span><span class="sel-past m">${selEsc(R.past || '')}</span></span>`
          : `<span class="sel-past${moi ? '' : ' m'}">${selEsc(R.past || '')}</span>`,
    // le ✕ : une île où l'on est invité (l'enlever), une île d'essai à soi (la jeter, avec confirmation), celle d'un pote (enlever la carte : le perso d'essai est jeté) ; jamais la vraie île ni celle qui est chargée
    x =
      it.sorte === 'essai'
        ? charge
          ? ''
          : `<button class="sel-enl" data-a="ejet:${selEsc(it.k)}" type="button" aria-label="Jeter cette île d’essai">✕</button>`
        : ess
          ? charge
            ? ''
            : `<button class="sel-enl" data-a="penl:${selEsc(it.k)}" type="button" aria-label="Enlever cette île">✕</button>`
          : it.sorte === 'invite' && !ESS.ici // (îles d'essai) ses invitations sont dans la vraie sauvegarde : on les enlève depuis elle
            ? `<button class="sel-enl" data-a="enl:${selEsc(it.c)}" type="button" aria-label="Enlever cette île">✕</button>`
            : '';
  let h = `<div class="sel-carte${moi ? ' sel-mien' : ''}${ess ? ' dv' : ''}${ici ? ' sel-la' : ''}" data-k="${selEsc(it.k)}">`;
  h += `<div class="sel-img" style="${fond}">${img ? '' : `<span class="sel-evo">Évolution ${R.e || 1}</span>`}${past}${x}</div>`;
  h += `<b class="sel-nomi">${selEsc(R.nom)}</b><div class="sel-li">${evo}<br>${it.sorte === 'essai' ? 'sauvegarde à part' : qui}</div>`;
  if (chez && crewActif()) {
    h += `<div class="sel-sw"><span>Ouverte aux invités</span><button class="sel-tog${R.ouv ? ' on' : ''}" data-a="ouvre" type="button" role="switch" aria-checked="${R.ouv ? 'true' : 'false'}"${code ? '' : ' disabled'}><i></i></button></div>`;
    if (!R.cel && !SEL.devenir)
      h += `<button class="sel-creux sel-orb" data-a="devenir" type="button">Devenir un crew céleste</button>`;
  }
  if (!(chez && SEL.devenir)) h += cs + (R.dp ? `<div class="sel-dp">${R.dp}</div>` : '');
  h += `<button class="sel-solid" data-a="go:${selEsc(it.k)}" type="button">${ici ? 'Rester ici' : 'Y aller'}</button></div>`;
  return h;
}
function selPlus() {
  return (
    `<div class="sel-carte sel-plus"><div class="sel-gros">+</div><b class="sel-nomi">Une autre île</b>` +
    `<input class="sel-code" id="selCode" maxlength="12" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="CODE · · · · · ·">` +
    `<div class="sel-deux"><button class="sel-solid" data-a="rejoindre" type="button">Rejoindre le crew</button><button class="sel-creux" data-a="invite" type="button">Venir en invité</button></div></div>`
  );
}
function selDevenirHtml() {
  return (
    `<div class="sel-carte sel-dev"><b class="sel-nomi sel-grand">Devenir un crew céleste</b>` +
    `<div class="sel-li sel-t13">Ton île devient la base de ton crew : tes potes la rejoignent avec ton code.</div>` +
    `<label class="sel-code sel-nomcrew"><input id="selCrewNom" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Les Dragons du Ciel"><small>le nom du crew</small></label>` +
    `<div class="sel-li sel-lignes">${SELLIGNES.map(l => '· ' + l).join('<br>')}</div>` +
    `<div class="sel-bas"><button class="sel-creux" data-a="plustard" type="button">Plus tard</button><button class="sel-solid" data-a="creer" type="button">Créer le crew</button></div></div>`
  );
}
function selDraw() {
  const el = $('selV');
  if (!el || el.hidden) return;
  // un champ en cours de frappe n'est pas refait sous le doigt : seul le message change
  const f = document.activeElement;
  if (f && el.contains(f) && f.tagName === 'INPUT') {
    const m = el.querySelector('.sel-msg');
    if (m) m.textContent = SEL.msg;
    return;
  }
  // ce qui est tapé dans un champ (le code, le nom du crew) survit au dessin
  const garde = {};
  for (const i of el.querySelectorAll('input[id]')) garde[i.id] = i.value;
  const I = selImgs(),
    L = selListe(),
    nom = LN.nm || '',
    haut =
      `<div class="sel-haut"><h1>Sur quelle île tu vas ?${essaiMoi() ? '<span class="sel-devb">DEV</span>' : ''}</h1><span class="sel-dr">` +
      (SEL.nomEd
        ? `<span class="sel-nom sel-nomed"><input id="selNom" maxlength="24" autocapitalize="words" autocomplete="off" autocorrect="off" spellcheck="false" value="${selEsc(nom)}" placeholder="ton nom"><button data-a="nomok" type="button">OK</button></span>`
        : `<button class="sel-nom" data-a="nom" type="button">${selEsc(nom || 'Ton nom')} · changer mon nom</button>`) +
      (SEL.enJeu ? `<button class="sel-x" data-a="x" type="button" aria-label="Fermer">✕</button>` : '') +
      `</span></div>`;
  let rang;
  const ch = L.find(selChez) || L[0];
  if (ESS.q) rang = selEssaiQHtml();
  else if (ESS.jeter) rang = selEssaiJeterHtml();
  else if (SEL.devenir) rang = selCarte(ch, I[ch.k]) + selDevenirHtml();
  else {
    const H = L.map(it => selCarte(it, I[it.k]));
    if (essaiMoi()) H.splice(1 + L.filter(it => it.sorte === 'essai').length, 0, selPlusEssai()); // (îles d'essai) après ses îles d'essai
    rang = H.join('') + selPlus();
  }
  el.innerHTML =
    `<div class="sel-voile"></div>${haut}<div class="sel-rang${SEL.devenir || ESS.q || ESS.jeter ? ' sel-rdev' : ''}">${rang}</div>` +
    `<p class="sel-msg" aria-live="polite">${selEsc(SEL.msg)}</p>`;
  selLsSet(SELINFO, SEL.res);
  for (const id of Object.keys(garde)) {
    const i = el.querySelector('#' + id);
    if (i && id !== 'selNom') i.value = garde[id];
  }
  const n = el.querySelector('#selNom');
  if (n) {
    n.focus();
    n.addEventListener('keydown', e => {
      if (e.key === 'Enter') selNomOk();
    });
  }
  const c = el.querySelector('#selCode');
  if (c)
    c.addEventListener('keydown', e => {
      if (e.key === 'Enter') selAction('rejoindre');
    });
}
// ---------- les gestes ----------
function selNomOk() {
  const i = $('selNom');
  if (i) {
    LN.nm = nmClean(i.value);
    try {
      localStorage.setItem('ile5-nom', LN.nm);
    } catch (_) {}
    LN.pubS = '';
    crewNomMaj();
  }
  SEL.nomEd = false;
  if (i) i.blur();
  selDraw();
}
function selMsg(t) {
  SEL.msg = t || '';
  const m = $('selV').querySelector('.sel-msg');
  if (m) m.textContent = SEL.msg;
}
async function selAction(a) {
  SND.play('tick');
  if (window.__bascule) return; // (îles d'essai) on change de sauvegarde : la page va se recharger
  if (a === 'x') return selFermer();
  if (selEssaiAction(a)) return;
  if (a === 'nom') {
    SEL.nomEd = true;
    return selDraw();
  }
  if (a === 'nomok') return selNomOk();
  if (a === 'ouvre') {
    const v = CR.hv;
    if (crewOuvrir(!(v && v.ouverte))) selMsg(CR.msg);
    else selMsg(CR.msg);
    return selDraw();
  }
  if (a === 'devenir') {
    if (!save.monCrew || !crewActif()) {
      // (V19.8) pas encore de code : on le redemande tout de suite, et on dit la vraie raison si le serveur refuse (crewPourquoi)
      if (!crewActif() || CR.creating) return selMsg('Connexion au serveur… réessaie dans un instant');
      selMsg('Je demande ton code au serveur…');
      CR.err = null;
      clearTimeout(CR.boot);
      CR.boot = 0;
      const ok = await crewHomeCreer();
      if (!ok || !save.monCrew) {
        if (!save.monCrew && !CR.boot) CR.boot = setTimeout(crewHomeBoot, 45000);
        const P = crewPourquoi();
        return selMsg(
          P
            ? 'Pas de code : ' + P.titre + '. ' + P.quoi + ' (' + P.brut + ')'
            : 'Ton code n’est pas arrivé : réessaie dans un instant'
        );
      }
    }
    SEL.devenir = true;
    selMsg('');
    selDraw();
    const i = $('selCrewNom');
    if (i) i.focus();
    return;
  }
  if (a === 'plustard') {
    SEL.devenir = false;
    return selDraw();
  }
  if (a === 'creer') {
    const ok = await crewDevenir(($('selCrewNom') || {}).value);
    selMsg(CR.msg);
    if (ok) {
      SEL.devenir = false;
      const i = $('selCrewNom');
      if (i) i.blur();
    }
    return selDraw();
  }
  if (a.startsWith('enl:')) {
    crewInviteEnlever(a.slice(4));
    delete SEL.res[a.slice(4)];
    return selDraw();
  }
  if (a === 'rejoindre' || a === 'invite') {
    const code = ($('selCode') || {}).value || '';
    CR.msg = '';
    selMsg('…');
    if (a === 'rejoindre') await crewRejoindre(code);
    else await crewInviter(code);
    if (CREW.code === crewCodeLu(code) && CR.away) return selFermer();
    return selMsg(CR.msg);
  }
  if (a.startsWith('go:')) {
    const k = a.slice(3),
      it = selListe().find(o => o.k === k);
    if (!it) return;
    if (selChez(it)) {
      if (CREW.on || VISIT.on) crewRetour('Te revoilà sur ton île');
      return selFermer();
    }
    if (selIci() === k) return selFermer();
    // (îles d'essai) une autre sauvegarde : la vraie île, une île d'essai à soi, le perso d'essai d'un pote ; une vraie île depuis une île d'essai : avec le vrai perso
    const act = ESSAI.actif();
    if (k === 'moi' || it.sorte === 'essai') return essaiAller(k === 'moi' ? '' : k, {});
    if (it.ess) {
      if (it.sorte === 'invite') {
        // fermée aux invités : on le sait avant de changer de sauvegarde
        selMsg('…');
        const w = await crewPublic(it.c).catch(() => undefined);
        if (w && !w.ouverte && !(w.membres && w.membres[crewUid()])) return selMsg('Cette île est fermée aux invités');
        if (w === null) {
          essaiJeterPote(it.ess, false);
          selMsg('L’île d’essai « ' + it.ess.nom + ' » n’existe plus');
          return selDraw();
        }
      }
      if (k === act) {
        crewAller(it.c, it.sorte === 'invite');
        return selFermer();
      }
      return essaiAller(k, { aller: it.c, inv: it.sorte === 'invite' });
    }
    if (act) return essaiAller('', it.sorte === 'invite' ? { inviter: it.c } : { aller: it.c });
    if (it.sorte === 'invite') {
      CR.msg = '';
      selMsg('…');
      const ok = await crewInviter(it.c);
      if (ok) return selFermer();
      return selMsg(CR.msg);
    }
    crewAller(it.c);
    return selFermer();
  }
}
// un seul écouteur pour toute la fenêtre (elle est redessinée souvent)
$('selV').addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled || !$('selV').contains(b)) return;
  e.preventDefault();
  selAction(b.dataset.a);
});
// le serveur répond (ou plus) : les cartes suivent
if (NU() && NU().surEtat)
  NU().surEtat(() => {
    if (selOuvert()) {
      selLire();
      selDraw();
    }
  });
// les cartes vivent pendant qu'on regarde : qui est dessus change (une lecture toutes les 20 s), la sienne suit ses données
setInterval(() => {
  if (selOuvert()) {
    selLire();
    selDraw();
  }
}, 20000);
