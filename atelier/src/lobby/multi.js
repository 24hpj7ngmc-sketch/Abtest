// [lobby/multi.js] Le lobby à plusieurs : tous ceux du salon sur l'île de l'hôte (islVisit, islHome), les autres joueurs affichés, le bouton Rejoindre (lobNet).
// ---- LE LOBBY À PLUSIEURS (V10.5, demande de Frédéric : « le multi partout, même dans le lobby ; chacun spawn dans le même lobby ») ----
// Tous ceux du même salon (le salon de la page dans Claude, le « mot de salon » ailleurs) sont sur la même île : celle du plus ancien du salon, l'hôte.
// L'hôte publie son île (évolution, village, relief) ; les autres la chargent à la place de la leur le temps de la visite (islVisit), sans jamais l'écrire dans leur sauvegarde
// (persist et terrSave s'en gardent ; VISIT.mine garde leur village). En visite on se promène, on ouvre les bâtiments (hall, armes, marchand… : c'est sa propre progression qu'on y voit),
// on passe les portails ; on ne bâtit pas, on ne creuse pas, on n'améliore rien. Chacun publie sa position dix fois par seconde ; les autres sont dessinés avec le modèle de leur héros.
// Quand quelqu'un du salon est en partie sur L'Île des Cinq, un bouton « Rejoindre » apparaît en haut de l'écran des autres : on passe le portail en groupe.
// L'hôte s'en va : le plus ancien qui reste devient l'hôte, et tout le monde se retrouve chez lui. Seul dans le salon : on est chez soi.
// Dernier Toit (V4.4, recollé en V10.6) se joue à plusieurs : le même bouton sert à rejoindre ceux qui sont sur le toit ; le relais est plus bas (toitEtat, toitNet).
const LN = {
  ls: 0,
  t0: 0,
  room: null,
  pubT: 0,
  pubS: '',
  pubF: 0,
  islT: 9,
  islStr: '',
  sig: '',
  av: {},
  n: 1,
  list: [],
  host: '',
  me: '',
  drawT: 0,
  up: false,
  nm: '',
  tnT: 0
};
try {
  LN.nm = nmClean(localStorage.getItem('ile5-nom') || '');
} catch (_) {}
// un nom reçu du salon n'est jamais de confiance : lettres, chiffres, espace, tiret, 12 au plus (il part dans du HTML)
function nmClean(s) {
  return String(s == null ? '' : s)
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .trim()
    .slice(0, 24); // 24 au plus (07/12 : « Grand Dieu tout-puissant »)
}
const npub = o => {
  const r = net.room;
  if (!r) return;
  try {
    const q = r.presence(o);
    if (q && q.catch) q.catch(() => {});
  } catch (_) {}
};
const VISITNO = "En visite : sur l'île du chef, on ne bâtit pas et on n'améliore rien";
const rle = s => {
    let o = '',
      i = 0;
    while (i < s.length) {
      let j = i + 1;
      while (j < s.length && s[j] === s[i]) j++;
      o += s[i] + (j - i > 1 ? j - i : '');
      i = j;
    }
    return o;
  },
  unrle = s => {
    let o = '';
    const re = /(\D)(\d*)/g;
    let m;
    while ((m = re.exec(s)) && o.length <= NV) o += m[1].repeat(Math.min(NV, m[2] ? +m[2] : 1));
    return o;
  },
  hsh32 = s => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h;
  };
// l'île en peu d'octets : évolution, village (type, place, sens, niveau, élément), relief sculpté (rien s'il est intact)
function islPack() {
  const t = typeof save.terr === 'string' && terrMigre(save.terr) && !/^M+$/.test(save.terr) ? rle(save.terr) : '';
  return Object.assign(ileGrandeMien() ? { gr: 1 } : {}, {
    e: Math.max(1, Math.min(6, save.evo || 1)),
    v: save.vil
      .filter(B => !B.o)
      .map(B => [B.t, B.x, B.z, B.r, lvOf(B), B.el || ''].concat(chanEnCours(B) ? [B.ch.f, B.ch.l, B.ch.d] : [])) // (ressources) le chantier : champs 6 à 8, seulement s'il y en a un
      .concat(placePack()),
    t
  });
}
// l'identifiant de l'île où je suis : celle de mon hôte, celle du crew (visite, ou chez moi quand le crew est en salon), ou la mienne
const lobIsle = () => (VISIT.on ? VISIT.peer : crewSalonOn() ? 'crew:' + CREW.code : LN.me);
// remplace l'île affichée : village, relief, taille. `terr` : le relief sous sa forme de sauvegarde (une lettre par sommet), ou rien pour un relief intact.
// la place des portails dans l'île en paquet : une entrée ['place', x, z, r, 1, ''] (une version d'avant l'ignore), absente tant que la place est à sa place d'origine
const placePack = () => (placeOrigine(PLACE) ? [] : [['place', PLACE.x, PLACE.z, PLACE.r, 1, '']]);
// place : la place de l'île affichée (rien : la place d'origine) ; chez soi, c'est save.place
function islApply(vil, terr, evo, place, inv, grand) {
  ILG = VISIT.on ? !!grand : ileGrandeMien(); // (grande île) la taille de l'île affichée
  PLACE = placeLue(place) || Object.assign({}, PLACE0);
  if (!VISIT.on) save.place = PLACE;
  if (VISIT.on)
    INVV = inv || {}; // (géants) l'inventaire de l'île visitée (crew) ; chez soi, celui d'un paquet reçu (chef qui applique le travail d'un adjoint)
  else if (inv) save.inv = inv;
  for (const g of vilV.values()) lob.remove(g);
  vilV.clear();
  hallV = museeV = null;
  LWALK.length = 0;
  lGhost.visible = false;
  LB.takeB = null;
  LB.near = null;
  LB.a = null;
  save.vil = vil;
  save.evo = evo;
  citNiveau(evo); // (citadelle) le niveau de la Citadelle de cette île : le plus grand qui tient
  placeMettre();
  TH.fill(0);
  terr = terrMigre(terr); // (géants) l'île d'une version d'avant arrive sur l'ancienne grille : recentrée dans la nouvelle
  if (typeof terr === 'string' && terr.length === NV) {
    for (let i = 0; i < NV; i++) TH[i] = Math.max(TMIN, Math.min(TMAXL, (terr.charCodeAt(i) - 77) / 4));
  }
  solApplique(); // (V21.2, V26.1) le creusé profond, le sol peint et l'eau de l'île affichée (lobby/ile-vue.js)
  MHc = mountH();
  VILOK = false;
  for (const B of save.vil) vilAdd(B);
  VILOK = true;
  terrSetR(ilR(evo));
  terraPlan();
  terrDraw();
  terrLocks();
  vilGround();
  TERQ = 0;
  if (GUIDE.g) {
    const p = guideHome();
    GUIDE.x = p[0];
    GUIDE.z = p[1];
    GUIDE.tp = null;
  }
  LB.hm = null;
  LB.sig = '';
  lobSync();
}
// lit une île reçue (ou du nuage) : les bâtiments (vérifiés), le relief (une lettre par sommet, ou rien) et l'évolution
// prix : sur une île de crew, un bâtiment payant garde son prix (ce que rend le rangement)
function islParse(isl, prix) {
  const v = [];
  let place = null,
    inv; // (géants) inv : l'inventaire de l'île (paquet de crew), indéfini si le paquet vient d'une version d'avant
  for (const q of (Array.isArray(isl.v) ? isl.v : []).slice(0, VMAX + 2)) {
    if (Array.isArray(q) && q[0] === 'inv') {
      inv = invLire(q[5]);
      continue;
    }
    if (Array.isArray(q) && q[0] === 'place') {
      place = placeLue({ x: q[1], z: q[2], r: q[3] }) || place;
      continue;
    }
    if (v.length >= VMAX) break;
    if (
      !Array.isArray(q) ||
      typeof q[0] !== 'string' ||
      !Object.prototype.hasOwnProperty.call(CAT, q[0]) ||
      ![q[1], q[2], q[3]].every(Number.isFinite) ||
      Math.hypot(q[1], q[2]) > ILR[5] * 1.5
    )
      continue;
    const C = CAT[q[0]],
      B = {
        t: q[0],
        x: Math.round(q[1] * 100) / 100,
        z: Math.round(q[2] * 100) / 100,
        r: Math.round((q[3] % 6.2832) * 100) / 100
      };
    if (C.up) B.l = Math.max(1, Math.min(C.mx || 3, Math.round(+q[4]) || 1));
    if (C.el && HEROS.includes(q[5])) B.el = q[5];
    if (prix && C.c) B.c = C.c;
    // (ressources) un chantier en cours : fin, niveau visé, début (champs 6 à 8 ; une version d'avant les ignore ; la Maison d'un membre y met un texte, pas un nombre)
    if (C.up && Number.isFinite(q[6]) && Number.isFinite(q[7]) && q[6] > 0)
      B.ch = Object.assign(
        {
          l: Math.max(1, Math.min(C.mx || 3, Math.round(q[7]) || 1)),
          f: Math.round(q[6]),
          d: Math.round(Number.isFinite(q[8]) ? q[8] : q[6])
        },
        Math.round(q[7]) <= 1 ? { n: 1, x: 1 } : { x: 1 } // x : venu d'un paquet, pas lancé sur ce téléphone
      );
    // la Maison d'un membre du crew (V16.0) : l'identifiant de son propriétaire et son nom
    if (q[0] === 'maison' && typeof q[6] === 'string' && q[6]) {
      B.o = q[6].replace(/[^\w-]/g, '').slice(0, 40);
      B.on = nmClean(q[7]);
    }
    v.push(B);
  }
  return {
    v,
    place,
    inv,
    terr: typeof isl.t === 'string' && isl.t ? unrle(isl.t) : '',
    evo: Math.max(1, Math.min(6, Math.round(+isl.e) || 1)),
    grand: isl.gr ? 1 : 0
  };
}
function islVisit(peer, isl, who) {
  const P = islParse(isl, CREW.on),
    v = P.v;
  const first = !VISIT.on || VISIT.peer !== peer;
  if (!VISIT.on) {
    if (EAU.ch && eauOn()) eauSauve(); // (V26.1) mon eau, avant de montrer celle du chef
    if (LB.dirty) {
      terrSave();
      persist();
      LB.dirty = 0;
    }
    if (GD) {
      GD = null;
      $('gBub').hidden = true;
      if (GUIDE.pil) GUIDE.pil.visible = false;
    }
    for (const id of ['upV', 'lDevP', 'batV']) $(id).hidden = true;
    VISIT.mine = { vil: save.vil, evo: save.evo, place: save.place };
    VISIT.on = true;
  }
  if (first && PALM.on) palMonteeFin(); // je change d'île pendant « l'île grandit » : on arrête là
  const avant = !first && LB.on ? palAvant() : null; // (V26.0) l'île où je suis monte de niveau : je la vois grandir
  VISIT.peer = peer;
  VISIT.nom = who || ''; // (crew céleste) le nom de l'hôte : son étage du palais (palaisEtages)
  if (LB.tool !== 'main' && LB.tool !== 'arme' && !crewBatit()) {
    LB.tool = 'main';
    LB.a = null;
    lobBar();
  }
  try {
    islApply(
      v,
      typeof isl.t === 'string' && isl.t ? unrle(isl.t) : '',
      Math.max(1, Math.min(6, Math.round(+isl.e) || 1)),
      P.place,
      P.inv,
      P.grand
    );
  } catch (e) {
    console.error(e);
    islHome("L'île du chef n'a pas pu être chargée : tu restes chez toi");
    return;
  }
  if (first) {
    lobSpawn();
    if (!CREW.on && typeof crewPalais === 'function') crewPalais(true); // (crew céleste) le salon d'un hôte : son étage à lui
    toast("Tu arrives sur l'île de " + who);
    toastT = 4;
    SND.play('pure');
  } else if (Math.hypot(LB.x, LB.z) > RI - 2) lobSpawn();
  else LB.y = Math.max(LB.y, walkAt(LB.x, LB.z, 1e9));
  if (avant && P.evo > avant.e) palGrandir(avant, P.evo);
}
function islHome(why) {
  if (!VISIT.on) return;
  if (PALM.on) palMonteeFin();
  const m = VISIT.mine;
  VISIT.on = false;
  VISIT.mine = null;
  VISIT.peer = '';
  VISIT.nom = '';
  islApply(m.vil, save.terr, Math.max(1, Math.min(6, m.evo || 1)), m.place);
  ilCheck();
  lobSpawn();
  crewHomeSync(); // V16.1 : ce que le crew a changé sur mon île pendant que j'étais ailleurs
  if (typeof crewPalais === 'function') crewPalais(true); // (crew céleste) de retour chez soi : ses étages à soi
  if (why) {
    toast(why);
    toastT = 4;
  }
}
// aw : l'arme qu'il tient (armeNet) ou rien. Avec une arme : le gardien sans son pistolet à cristal, l'arme de son élément devant l'épaule droite, les bras qui la tiennent
// el = la clé du héros (le modèle), ee = son élément choisi (la palette, V12.9)
function avMake(el, ee, aw) {
  const g = new THREE.Group(),
    m = mdlOf(aw ? 'hero.avatar.arme' : 'hero.avatar', avCtx(el, ee), avKey(el, ee), { cast: false }),
    pr = m.userData.prep,
    l = lobLabel(3.3, 1.1);
  let vis = null,
    gun = null;
  if (aw) {
    const N = m.userData.nodes;
    N.armL.rotation.order = N.armR.rotation.order = 'YXZ';
    vis = new THREE.Group();
    vis.position.set(0.12, 1.4, 0);
    gun = armeInst(aw.a, aw.el, ee).g;
    gun.scale.setScalar(0.9);
    gun.position.set(0.07, -0.06, -0.42);
    vis.add(gun);
    m.add(vis);
  }
  g.add(m);
  l.position.y = (pr.labelY || (pr.max ? pr.max[1] * (pr.scale || 1) : 2)) + 0.95;
  g.add(l);
  lob.add(g);
  return {
    g,
    m,
    l,
    el,
    ee,
    aw: aw ? aw.k : '',
    vis,
    gun,
    ix: 0,
    top: (pr.labelY || (pr.max ? pr.max[1] * (pr.scale || 1) : 2)) + 0.25,
    exT: -1,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    tx: 0,
    ty: 0,
    tz: 0,
    tyaw: 0,
    w: 0
  };
}
// ce que dit la liste du salon d'un joueur dont la présence `st` est celle d'un jeu : « en partie sur L'Île des Cinq », « sur le toit, dans Dernier Toit » ('' si ce n'est pas un jeu)
function jeuEnPartie(st) {
  const J = JEUX.find(o => o.etat === st);
  return J ? (J.enPartie === 'en partie' ? 'en partie sur ' + J.nom : J.enPartie + ', dans ' + J.nom) : '';
}
function lobNetSt(st, x) {
  npub(Object.assign({ st }, x || {}));
  LN.pubS = '';
}
const netWho = p => {
  const pr = (p && p.presence) || {},
    e = HEROS.includes(pr.el) ? pr.el : null;
  return nmClean(pr.nm) || (e ? EL[e].hero : 'un joueur');
};
// (crew céleste) la ligne « Multi » de la carte : qui est sur l'île avec moi (le salon de l'île, crew-<code>) ; un salon par mot (outil DEV) le dit comme avant
function netLine() {
  const r = net.room,
    mot = !!r && !/^crew-/.test(r.code || '') && net.ext;
  return !r
    ? net.ext
      ? 'seul sur l’île'
      : 'indisponible ici'
    : !LN.up
      ? 'connexion…'
      : mot
        ? LN.n < 2
          ? 'salon ouvert · seul'
          : LN.n + ' joueurs · ' + (VISIT.on ? 'en visite' : 'chez toi')
        : LN.n < 2
          ? 'seul sur l’île'
          : LN.n + ' joueurs sur l’île';
}
// V16.8 : la fenêtre du salon au modèle du menu des portails (PORTAILMENU) : l'accueil dit où l'on en est (une ligne « Salon › »), la page « Salon » a tout ce qu'avait l'ancienne fenêtre
// (l'état, le nom, le mot de salon avec Serveur et Quitter, les joueurs) et le bouton doré « REJOINDRE LE SALON » ; netOpen() ouvre directement cette page. Les champs gardent leurs ids (netName, mq2, mq2Srv, mq2Out, mq2Go, netL).
// (crew céleste) Plus de mot de salon pour les joueurs : cette page n'est plus dans la carte, elle est un outil DEV (« Salon par mot », lobby/dev.js) ; les tests et la page ouverte depuis Claude s'en servent pour se retrouver à plusieurs.
function netOpen() {
  for (const id of LPAN) $(id).hidden = true;
  SND.play('tick');
  PORTAILMENU.ouvrir($('netV'), netDesc(), 'salon');
  netFill();
}
function netPText() {
  const r = net.room;
  return !r
    ? net.ext
      ? 'Outil DEV : tapez tous le même mot de salon, puis « Rejoindre ». Le premier arrivé accueille les autres sur son île. Pour jouer, il suffit d’être sur la même île.'
      : net.why === 'wait'
        ? 'Recherche du multi…'
        : "Le multi n'est pas disponible sur cette page."
    : !LN.up
      ? 'Connexion au salon' +
        (r.code ? ' « ' + r.code + ' »' : '') +
        '… Si ça dure, essayez un autre serveur, le même pour tous.'
      : (r.code ? 'Salon « ' + r.code + ' ». ' : '') +
        (LN.n < 2
          ? "Tu es seul pour l'instant : les autres te rejoindront sur ton île."
          : VISIT.on
            ? 'Tu es en visite : on se promène, on ouvre les bâtiments, on passe les portails ; on ne bâtit que chez soi.'
            : 'Tout le monde est sur ton île.');
}
function netDesc() {
  const el = $('netV');
  return {
    ids: { fermer: 'netX' },
    titre: 'Salon par mot (DEV)',
    sous: netPText(),
    largeurLab: 80,
    lignes: [
      {
        id: 'salon',
        nom: 'Salon',
        titre: net.room
          ? 'Salon' + (net.room.code ? ' « ' + net.room.code + ' »' : '')
          : net.ext
            ? 'Pas de salon'
            : 'Indisponible',
        sous: netLine()
      }
    ],
    pages: {
      salon: {
        titre: 'Salon',
        largeur: 640,
        corps: d => {
          d.innerHTML =
            '<p class="pm-info" id="netP"></p>' +
            '<div class="pm-champ" id="netNm"><input id="netName" maxlength="24" autocapitalize="words" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="ton nom (12 lettres au plus)"><small>Le nom que les autres voient au-dessus de ton héros.</small></div>' +
            '<div class="pm-champ" id="netMq" hidden><input id="mq2" maxlength="16" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="mot de salon"><button class="pm-bt2" id="mq2Srv" type="button"></button><button class="pm-bt2" id="mq2Out" type="button">Quitter</button></div>' +
            '<div class="pm-bloc pm-defile" id="netL"></div>';
          netLier(d);
        },
        action: net.ext
          ? {
              texte: 'REJOINDRE LE SALON',
              id: 'mq2Go',
              fait: () => {
                mqJoin();
                netDraw();
              }
            }
          : null
      }
    },
    jouer: null,
    tic: () => SND.play('tick'),
    fermer: () => {
      el.hidden = true;
    }
  };
}
// les champs de la page : le nom (gardé à chaque frappe), le mot de salon (Entrée = Rejoindre), Serveur, Quitter
function netLier(d) {
  const nm = d.querySelector('#netName'),
    mq = d.querySelector('#mq2');
  nm.value = LN.nm;
  nm.addEventListener('input', () => {
    LN.nm = nmClean(nm.value);
    try {
      localStorage.setItem('ile5-nom', LN.nm);
    } catch (_) {}
    LN.pubS = '';
  });
  nm.addEventListener('keydown', e => {
    if (e.key === 'Enter') nm.blur();
  });
  mq.value = mqCode;
  mq.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const g = $('mq2Go');
      if (g) g.click();
    }
  });
  d.querySelector('#mq2Srv').onclick = () => {
    mqNext();
    netDraw();
  };
  d.querySelector('#mq2Out').onclick = () => {
    if (net.room && net.ext) {
      net.room.close();
      net.room = null;
      net.wasPlay = null;
      try {
        localStorage.removeItem('ile5-mq');
      } catch (_) {}
      toast('Tu as quitté le salon');
    }
    netDraw();
  };
}
// met à jour la page « Salon » sur place (jamais de redessin : le doigt est peut-être dans un champ)
function netFill() {
  const r = net.room;
  if (!$('netP')) return;
  $('netP').textContent = netPText();
  $('netMq').hidden = !net.ext;
  mqLab();
  $('mq2Out').hidden = !r;
  $('netL').innerHTML =
    !r || !LN.up
      ? ''
      : LN.list
          .map(
            o =>
              `<div class="pm-bl"><b style="color:${elc(o.ee || o.el)}">${o.nm ? o.nm + ' · ' : ''}${EL[o.el].hero}${o.me ? ' · toi' : ''}</b><small>${(o.host ? 'chef · ' : '') + (jeuEnPartie(o.st) || (o.here ? "sur l'île" : 'arrive…'))}</small></div>`
          )
          .join('');
}
function netDraw() {
  const el = $('netV');
  if (el.hidden) return;
  if (PORTAILMENU.actif(el) === 'salon' && $('netP')) netFill();
  else PORTAILMENU.dessiner(el, netDesc());
}
// appelée à chaque image par netTick, au lobby comme en partie
function lobNet(dt) {
  const r = net.room,
    now = performance.now();
  let peers = [];
  if (r) {
    try {
      peers = r.peers() || [];
    } catch (_) {}
  }
  const up = !!r && (typeof r.connected !== 'function' || !!r.connected());
  if (LN.room !== r) {
    LN.room = r;
    LN.ls = 0;
    LN.t0 = 0;
    LN.islStr = '';
    LN.pubS = '';
    LN.blind = false;
  }
  LN.up = up;
  const me = peers.find(p => p.isMe && p.sameTab),
    oth = up
      ? peers.filter(
          p =>
            !(p.isMe && p.sameTab) &&
            p.kind === 'viewer' &&
            p.presence &&
            typeof p.presence === 'object' &&
            typeof p.presence.st === 'string'
        )
      : [],
    okLs = v => v > 0 && v < Date.now() + 864e5;
  // mon rang d'arrivée : fixé 1,8 s après la connexion, toujours après ceux qui étaient déjà là (les horloges des téléphones ne sont pas d'accord entre elles)
  // Fixé sans avoir entendu personne (« à l'aveugle »), il se replace une fois derrière un joueur qui se montre dans les 7 s et qui est là depuis plus longtemps que moi (durée `la`, qui ne dépend pas des horloges).
  if (up) {
    if (!LN.t0) LN.t0 = now;
    let mx = 0,
      old = 0;
    const age = LN.ls ? (now - LN.lsT) / 1000 : 0;
    for (const p of oth) {
      const v = +p.presence.ls;
      if (!okLs(v)) continue;
      if (v > mx) mx = v;
      if ((+p.presence.la || 0) > age + 2 && v > old) old = v;
    }
    if (!LN.ls && now - LN.t0 > 3000) {
      LN.ls = Math.max(Date.now(), mx + 1);
      LN.lsT = now;
      LN.blind = !mx;
    } else if (LN.ls && LN.blind && old && now - LN.t0 < 7000) {
      LN.blind = false;
      LN.ls = Math.max(LN.ls, old + 1);
    }
  }
  let host = null;
  for (const p of oth) {
    const v = +p.presence.ls;
    if (!okLs(v)) continue;
    if (!host || v < +host.presence.ls || (v === +host.presence.ls && p.peer < host.peer)) host = p;
  }
  const mineFirst =
    !host || (LN.ls > 0 && (LN.ls < +host.presence.ls || (LN.ls === +host.presence.ls && !!me && me.peer < host.peer)));
  LN.me = me ? me.peer : '';
  if (oth.length > LN.n - 1 && LN.isl && LN.islStr) npub({ isl: LN.isl });
  if (oth.length > LN.n - 1 && mineFirst && typeof DVJ === 'object' && (DVJ.dev.length || DVJ.vi)) ldevPub(); // (menu DEV) le chef redit le DEV donné
  LN.n = oth.length + 1;
  LN.host = mineFirst ? LN.me : host.peer;
  if (LB.on && !crewSalonOn()) {
    if (mineFirst) {
      if (VISIT.on) {
        islHome(LN.n > 1 ? 'Le chef est parti : tout le monde arrive sur ton île' : 'Te revoilà sur ton île');
        LN.sig = '';
      }
    } else {
      const isl = host.presence.isl;
      if (isl && typeof isl === 'object') {
        const sig = host.peer + '|' + isl.g;
        if (sig !== LN.sig) {
          LN.sig = sig;
          try {
            islVisit(host.peer, isl, netWho(host));
          } catch (e) {
            console.error(e);
          }
        }
      }
    }
    // (V18.6) le panneau dev reste ouvert en visite : dev.js n'y montre que les outils à soi
  }
  // l'hôte publie son île : quand elle change (au plus toutes les 2 s) ; les autres retirent la leur
  if (r && up) {
    LN.islT += dt;
    if (mineFirst && LN.ls > 0 && !VISIT.on && !crewSalonOn() && oth.length) {
      if (LN.islT > 2) {
        LN.islT = 0;
        const I = islPack(),
          cap = net.ext ? 24000 : 2800;
        let s = JSON.stringify(I);
        if (s.length > cap) {
          I.t = '';
          s = JSON.stringify(I);
        }
        if (s.length > cap) {
          I.v = I.v.filter(q => q[0] === 'place' || CAT[q[0]].up);
          s = JSON.stringify(I);
        }
        if (s !== LN.islStr) {
          LN.islStr = s;
          I.g = hsh32(s);
          LN.isl = I;
          npub({ isl: I });
        }
      }
    } else if (LN.islStr) {
      LN.islStr = '';
      LN.isl = null;
      npub({ isl: null });
    }
  }
  // ma place sur l'île, dix fois par seconde quand elle change (et une fois par seconde de toute façon)
  if (r && up && LB.on) {
    LN.pubT += dt;
    LN.pubF += dt;
    if (LN.pubT > 0.1) {
      LN.pubT = 0;
      const io = lobIsle(),
        lp = [r1(LB.x), r1(LB.y), r1(LB.z), Math.round(LB.yaw * 100) / 100],
        aw = armePub(),
        ix = aw && LA.ins >= 0 ? 1 : 0,
        ar = arsOf(PT.dernier || jeuPremier),
        lv = l4LvPub(), // (V22.20) le Livre de mon île d'essai, pour les potes en visite (null ailleurs)
        s = lp.join() + tHero + elH(tHero) + io + LN.ls + LN.nm + aw + ix + ar.join() + (lv ? JSON.stringify(lv) : '');
      if (s !== LN.pubS || LN.pubF > 1) {
        LN.pubS = s;
        LN.pubF = 0;
        npub({
          st: 'lob',
          ls: LN.ls,
          la: LN.ls ? Math.round((now - LN.lsT) / 1000) : 0,
          el: tHero,
          // l'élément choisi du héros : un champ court, vérifié à la réception
          ee: elH(tHero),
          lp,
          io,
          nm: LN.nm,
          cu: crewSalonOn() ? crewUid() : '',
          tt: null,
          dn: null,
          aw,
          ix,
          // V16.7 (contrat §5) : les armes choisies (facultatif) ; `pa` (la partie lancée) ne vaut que pendant une partie
          ar,
          pa: null,
          // V22.20 : champ nouveau et facultatif (un téléphone plus ancien l'ignore) : mon perso, mes compagnons, le requin, la fin de la fête ; null hors de mon île d'essai
          lv
        });
      }
    }
  }
  // V15.3 : le faux coéquipier du DEV arrive comme un pair de plus (présence), sans compter dans LN.n ni dans les règles
  const fk = lobFaux(dt, now);
  if (fk) oth.push(fk);
  // les autres joueurs, sur la même île que moi
  const here = {},
    isle = lobIsle(),
    t = now / 1000;
  // V22.20 : la fête du village d'un pote qui m'accueille sur son île d'essai (lv.fe) : son bonus vaut aussi pour moi tant que je reste sur son île (vieFeteK)
  for (const p of oth) {
    const pr = p.presence,
      lv = pr && pr.lv && isle && pr.io === isle ? l4LvNet(pr.lv) : null;
    if (lv && lv.fe > Date.now() && (!LN.feVu || LN.feVu.isle !== isle || lv.fe > LN.feVu.fin))
      LN.feVu = { isle, fin: lv.fe };
  }
  LN.list = [
    {
      me: 1,
      nm: LN.nm,
      el: tHero,
      ee: elH(tHero),
      st: jeuOuvert() ? jeuF(jeuOuvert()).etat : 'lob',
      here: 1,
      host: mineFirst,
      ar: arsOf(PT.dernier || jeuPremier)
    }
  ];
  let dvVu = false;
  for (const p of oth) {
    const pr = p.presence,
      el = HEROS.includes(pr.el) ? pr.el : 'feu',
      ee = elNetOk(pr.ee) ? pr.ee : el, // V16.2 : « neutre » est permis (gris) ; toute autre valeur inconnue : comme avant
      q = pr.lp,
      on =
        pr.st === 'lob' &&
        (p.faux || (!!isle && pr.io === isle)) &&
        Array.isArray(q) &&
        q.length >= 4 &&
        q.slice(0, 4).every(Number.isFinite);
    const nm = p.faux ? String(pr.nm) : nmClean(pr.nm);
    LN.list.push({
      peer: p.peer, // (menu DEV, onglet Joueurs) le pair, pour « Aller vers lui » (LN.av[peer]) ; reste sur ce téléphone
      nm,
      el,
      ee,
      st: pr.st,
      here: on,
      host: !mineFirst && p === host,
      cu: typeof pr.cu === 'string' ? pr.cu.slice(0, 40) : '',
      // V16.7 : champs facultatifs (un téléphone plus ancien ne les envoie pas) ; jamais de confiance : des armes connues, 3 au plus ; un texte court sans balise
      ar: Array.isArray(pr.ar) ? pr.ar.filter(w => typeof w === 'string' && WT[w]).slice(0, 3) : [],
      pa: typeof pr.pa === 'string' ? pr.pa.replace(/[<>&"]/g, '').slice(0, 60) : ''
    });
    if (on) {
      if (dvRecu(p, pr, isle, host, mineFirst)) dvVu = true; // (menu DEV) « viens » et le DEV donnés par le chef de cette île (lobby/dev.js)
      lobPgRecu(p, pr, nm || EL[el].hero, now);
      cbNetRecu(p, pr, now);
    }
    if (!on || !LB.on) continue;
    here[p.peer] = 1;
    let o = LN.av[p.peer];
    // l'arme qu'il tient (absente chez un téléphone plus ancien : rien)
    const aw = armeNet(pr.aw);
    if (!o || o.el !== el || o.ee !== ee || o.aw !== (aw ? aw.k : '')) {
      const old = o;
      if (o) {
        l4VisiteOte(o); // (V22.20) son perso, ses compagnons, son requin
        lob.remove(o.g);
      } else if (now - LN.t0 > 4000) {
        toast((nm || EL[el].hero) + " arrive sur l'île");
        toastT = 3;
      }
      o = LN.av[p.peer] = avMake(el, ee, aw);
      o.x = old ? old.x : q[0];
      o.y = old ? old.y : q[1];
      o.z = old ? old.z : q[2];
      o.yaw = old ? old.yaw : q[3];
      if (old) o.w = old.w;
    }
    o.nm = nm || EL[el].hero;
    o.id = p.peer;
    // le nom flotte maintenant en HTML (pseudos de l'ATH, vus de partout) : l'étiquette 3D se tait
    o.l.visible = false;
    lobText(
      o.l,
      (nm || EL[el].hero).toUpperCase(),
      (nm ? EL[el].hero + ' · ' : '') + (p.peer === LN.host ? 'chef' : 'en visite'),
      elc(ee)
    );
    const k = Math.min(1, dt * 10),
      px = o.x,
      pz = o.z;
    o.x += (q[0] - o.x) * k;
    o.y += (q[1] - o.y) * k;
    o.z += (q[2] - o.z) * k;
    const dy = q[3] - o.yaw;
    o.yaw += Math.atan2(Math.sin(dy), Math.cos(dy)) * k;
    const sp = Math.hypot(o.x - px, o.z - pz) / Math.max(dt, 0.001);
    o.w += ((sp > 0.5 ? 1 : 0.12) - o.w) * Math.min(1, dt * 8);
    K.pose(o.m, t, o.x * 0.3 + o.z * 0.3, o.w);
    if (o.vis) {
      // les bras tiennent l'arme ; quand il la montre (ix), elle se lève et pivote comme chez lui
      const ix = pr.ix === 1 ? 1 : 0;
      if (ix && !o.ix) o.exT = 0;
      o.ix = ix;
      if (o.exT >= 0) {
        o.exT += dt;
        if (o.exT >= INSPECT) o.exT = -1;
      }
      const ev = armeEnv(o.exT / INSPECT),
        N = o.m.userData.nodes;
      N.armR.rotation.set(1.39 + 0.25 * ev, 0.25, 0);
      N.armL.rotation.set(1.45 + 0.25 * ev, -0.62 + 0.3 * ev, 0);
      o.vis.rotation.x = 0.25 * ev;
      o.gun.rotation.y = 1.1 * ev;
      o.gun.position.x = 0.07 - 0.1 * ev;
    }
    o.g.position.set(o.x, o.y + Math.abs(Math.sin(t * 6 + o.x * 0.3 + o.z * 0.3)) * 0.05 * o.w, o.z);
    o.g.rotation.y = o.yaw;
    l4Visite(o, pr.lv, dt, t); // (V22.20) le Livre de son île d'essai : son perso à la place du héros, ses compagnons, son requin (lobby/perso-monde.js)
  }
  for (const k in LN.av)
    if (!here[k]) {
      l4VisiteOte(LN.av[k]);
      lob.remove(LN.av[k].g);
      delete LN.av[k];
      cbNetOubli(k);
    }
  dvFin(dvVu); // (menu DEV) le DEV prêté par le chef : rendu dès qu'il ne le donne plus ou qu'on quitte son île
  lobPgMaj(now);
  // passer le portail en groupe : quelqu'un du salon est en partie → un bouton pour le rejoindre avec son héros du moment
  if (LB.on) {
    // le jeu où il y a le plus de monde (le premier, à égalité) : « Rejoindre » mène à son portail
    let pl = [],
      jg = JEUX[0];
    for (const J of JEUX) {
      const l = oth.filter(p => p.presence.st === J.etat);
      if (l.length > pl.length) {
        pl = l;
        jg = J;
      }
    }
    LN.grpShow = pl.length > 0 && !lobOv();
    LN.grp = jg.id;
    // V16.7 : celui qui a lancé la partie (le plus ancien, `tt`) et les joueurs qui y sont : « choisie par Léa », « tu rejoins Léa et Max »
    if (pl.length) {
      const q = pl.slice().sort((a, b) => (+a.presence.tt || 0) - (+b.presence.tt || 0));
      LN.grpH = {
        nm: netWho(q[0]),
        pa: typeof q[0].presence.pa === 'string' ? q[0].presence.pa.replace(/[<>&"]/g, '').slice(0, 60) : ''
      };
      LN.grpN = q.map(netWho);
    }
    if (LN.grpShow)
      LN.grpTxt =
        (pl.length > 1 ? pl.length + ' joueurs sont' : netWho(pl[0]) + ' est') +
        ' ' +
        jg.enPartie +
        ' · Rejoindre avec ' +
        EL[tHero].hero;
    // V16.7 : la rangée des potes du menu d'un portail ouvert suit le salon (arrivées, départs, héros, armes)
    if (ptOuvert()) {
      const sg = JSON.stringify(ptPotes());
      if (sg !== PT.potesSig) {
        PT.potesSig = sg;
        portailSync();
      }
    }
    if (!$('netV').hidden && now - LN.drawT > 500) {
      LN.drawT = now;
      netDraw();
    }
  } else LN.grpShow = false;
}

// ---- V15.1 : les pings (Ici, J'arrive, Aide, Danger, Attaque, Repli) ----
// Le contrat (atelier/ath/LISEZMOI.md) : la présence de celui qui ping porte `pg` = { n, t, x, y, z, io } : n le numéro (il monte à chaque ping), t le type, (x, y, z) le point du monde en mètres,
// io l'île où il se trouve (comme pour `lp`). Elle reste 7 s puis part (pg: null). Un téléphone plus ancien ignore le champ.
const PGDUR = 7000;
LN.pgN = 0;
LN.pgL = [];
LN.pgOut = 0;
// le point que vise le viseur : le sol ou un bâtiment (rayon de 60 m), sinon un point à 40 m devant ; « Aide » : ma position
function lobPingPoint(type) {
  if (type === 'aide') return [LB.x, LB.y, LB.z];
  const c = Math.cos(LB.pitch),
    d = [-Math.sin(LB.yaw) * c, Math.sin(LB.pitch), -Math.cos(LB.yaw) * c],
    e = [LB.x, LB.eye + LB.y, LB.z],
    cerc = lobCercles().filter(o => Math.hypot(e[0] - o[0], e[2] - o[1]) >= o[2]);
  for (let t = 0.5; t <= 60; t += 0.5) {
    const x = e[0] + d[0] * t,
      y = e[1] + d[1] * t,
      z = e[2] + d[2] * t;
    if (Math.hypot(x, z) > RI) break;
    const g = hAt(x, z);
    if (y <= g) return [x, g, z];
    if (y < 9 && cerc.some(o => Math.hypot(x - o[0], z - o[1]) < o[2])) return [x, y, z];
  }
  const x = e[0] + d[0] * 40,
    z = e[2] + d[2] * 40,
    k = Math.hypot(x, z) > RI - 1 ? (RI - 1) / Math.hypot(x, z) : 1;
  return [x * k, hAt(x * k, z * k), z * k];
}
// l'ATH a décidé d'envoyer un ping (toucher : Ici ; roue : les autres)
function lobPing(type) {
  // V15.3 : seul aussi (rien ne part sans salon : npub se tait), le ping s'affiche chez moi
  if (!LB.on || !ATH.PINGS[type]) return;
  const p = lobPingPoint(type).map(r1),
    io = lobIsle();
  LN.pgN++;
  LN.pgOut = performance.now();
  npub({ pg: { n: LN.pgN, t: type, x: p[0], y: p[1], z: p[2], io } });
  LN.pgL.push({
    id: 'moi:' + LN.pgN,
    auteur: 'moi',
    nom: LN.nm || EL[tHero].hero,
    type,
    x: p[0],
    y: p[1],
    z: p[2],
    t0: performance.now()
  });
}
// un ping d'un autre joueur de ma île (champs vérifiés : rien de la présence n'est de confiance)
function lobPgRecu(p, pr, nom, now) {
  const g = pr.pg;
  if (!g || typeof g !== 'object' || !Number.isInteger(g.n) || typeof g.t !== 'string' || !ATH.PINGS[g.t]) return;
  if (![g.x, g.y, g.z].every(v => Number.isFinite(v) && Math.abs(v) < 2000)) return;
  const id = p.peer + ':' + g.n;
  if (LN.pgL.some(o => o.id === id)) return;
  LN.pgL.push({ id, auteur: String(p.peer), nom, type: g.t, x: g.x, y: g.y, z: g.z, t0: now });
  while (LN.pgL.length > 12) LN.pgL.shift();
}
// V15.3 : le faux coéquipier du DEV (LN.faux, bouton du menu DEV) : un faux pair { peer, faux, presence } comme ceux que lit lobNet ; il ne part jamais sur le réseau
function lobFaux(dt, now) {
  if (!LB.on || !save.dev) LN.faux = false;
  if (!LN.faux) {
    LN.fauxO = null;
    return null;
  }
  const f = LN.fauxO || (LN.fauxO = ATH.fauxCoeq(11)),
    q = f.pas(Math.min(dt, 0.1), LB.x, LB.z),
    lim = RI - 2,
    cl = (x, z) => {
      const r = Math.hypot(x, z);
      return r > lim ? [(x * lim) / r, (z * lim) / r] : [x, z];
    },
    [x, z] = cl(q.x, q.z),
    el = tHero === 'eau' ? 'feu' : 'eau',
    g = f.ping(Math.min(dt, 0.1));
  if (g) {
    const [px, pz] = cl(g.x, g.z);
    LN.fauxPg = {
      n: (LN.fauxPg ? LN.fauxPg.n : 0) + 1,
      t: g.t,
      x: r1(px),
      y: r1(hAt(px, pz)),
      z: r1(pz),
      tEnd: now + PGDUR
    };
  }
  if (LN.fauxPg && now > LN.fauxPg.tEnd) LN.fauxPg = { n: LN.fauxPg.n, tEnd: 0 };
  const pg =
    LN.fauxPg && LN.fauxPg.t && now < LN.fauxPg.tEnd
      ? { n: LN.fauxPg.n, t: LN.fauxPg.t, x: LN.fauxPg.x, y: LN.fauxPg.y, z: LN.fauxPg.z }
      : null;
  return {
    peer: 'faux',
    faux: true,
    presence: {
      st: 'lob',
      el,
      ee: el,
      nm: f.nom,
      lp: [r1(x), r1(hAt(x, z)), r1(z), Math.round(Math.atan2(-q.dx, -q.dz) * 100) / 100],
      pg
    }
  };
}
// les pings trop vieux s'effacent ; mon ping part de la présence au bout de 7 s
function lobPgMaj(now) {
  LN.pgL = LN.pgL.filter(o => now - o.t0 < PGDUR + 500);
  if (LN.pgOut && now - LN.pgOut > PGDUR) {
    LN.pgOut = 0;
    npub({ pg: null });
  }
}
// la couleur de chacun : celle de son héros, ou une couleur à lui quand deux joueurs ont le même héros
const PGCOL = ['#ff6a3d', '#3fa9ff', '#5fd068', '#ffd93b', '#c58aff', '#ff7ac6'];
function lobJoueurs() {
  const L = [
      {
        id: 'moi',
        nom: LN.nm || EL[tHero].hero,
        moi: true,
        couleur: elc(elH(tHero)),
        x: LB.x,
        y: LB.y,
        z: LB.z,
        cap: -LB.yaw - Math.PI / 2
      }
    ],
    ks = Object.keys(LN.av).sort();
  for (const k of ks) {
    const o = LN.av[k];
    L.push({
      id: k,
      nom: o.nm || EL[o.el].hero,
      couleur: elc(o.ee || o.el),
      x: o.x,
      y: o.y,
      z: o.z,
      top: o.top,
      cap: -o.yaw - Math.PI / 2
    });
  }
  // (V21.5, la charte du pivert, sur son île d'essai) une couleur par membre (CHARTE.CREW : cannelle, rose, jaune, lavande, ardoise, ivoire ; ni vert ni rouge),
  // toi d'abord, puis les autres dans l'ordre de leur clé ; calculée sur chaque téléphone (les couleurs ne passent jamais par le réseau)
  if (pvOn()) {
    L.forEach((q, i) => (q.couleur = CHARTE.CREW[i % CHARTE.CREW.length]));
    return L;
  }
  const n = {};
  for (const q of L) n[q.couleur] = (n[q.couleur] || 0) + 1;
  L.forEach((q, i) => {
    if (n[q.couleur] > 1 && !q.moi) q.couleur = PGCOL[i % PGCOL.length];
  });
  return L;
}
// un point du monde sur l'écran (repère de l'ATH : w × h) : { sx, sy, dist, derriere } ; derrière la caméra, la projection est donnée en miroir (l'ATH la remet à l'endroit)
function lobProj(x, y, z, w, h) {
  const sy_ = Math.sin(LB.yaw),
    cy = Math.cos(LB.yaw),
    sp = Math.sin(LB.pitch),
    cp = Math.cos(LB.pitch),
    ex = LB.x,
    ey = LB.eye + LB.y,
    ez = LB.z,
    rx = x - ex,
    ry = y - ey,
    rz = z - ez,
    zc = rx * -sy_ * cp + ry * sp + rz * -cy * cp,
    xc = rx * cy + rz * -sy_,
    yc = rx * sy_ * sp + ry * cp + rz * cy * sp,
    k = Math.tan((LB.fov * Math.PI) / 360),
    dist = Math.hypot(rx, ry, rz);
  if (zc > 0.1)
    return { sx: (w / 2) * (1 + xc / (zc * k * (w / h))), sy: (h / 2) * (1 - yc / (zc * k)), dist, derriere: false };
  return { sx: w / 2 - xc * 100, sy: h / 2 + yc * 100, dist, derriere: true };
}
// à chaque image : le bouton Ping (seulement à plusieurs), les pseudos et les pings
function lobMulti() {
  const on = LB.on;
  ath.multi(on);
  if (!on) {
    ath.pseudos([]);
    ath.pings([]);
    return;
  }
  const T = ath.taille();
  ath.pseudos(
    lobJoueurs()
      .filter(q => !q.moi)
      .map(q => Object.assign({ id: q.id, nom: q.nom, couleur: q.couleur }, lobProj(q.x, q.y + q.top, q.z, T.w, T.h)))
  );
  ath.pings(
    LN.pgL.map(o =>
      Object.assign({ id: o.id, auteur: o.auteur, nom: o.nom, type: o.type }, lobProj(o.x, o.y + 0.6, o.z, T.w, T.h))
    )
  );
}
