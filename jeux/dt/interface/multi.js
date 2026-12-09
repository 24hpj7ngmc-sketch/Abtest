// multi.js — V4.3 : plusieurs joueurs sur le même toit (mode « Ils s'échappent », lancé depuis le lobby avec opts.multi).
// Le plan commun est MULTI.md (racine) ; le contrat avec le lobby, LOBBY.md (« V4.3 : le multi »). Sans LOBBY.multi, rien ici ne s'exécute.
//   - Le lobby envoie dix fois par seconde { dt: 'pairs', liste, moi } (pont-lobby.js, DernierToit.pairs) : les AUTRES joueurs et moi.
//     Tout ce qui vient de liste est NON FIABLE : chaque champ est vérifié (types, tailles), les noms nettoyés (nomPropre) avant tout affichage.
//   - L'hôte = le plus petit « depuis » (à égalité, le plus petit id en texte). Il fait tourner la vraie partie (step) ; les invités recopient
//     son instantané (appliqueInstantane) et ne font avancer que leur joueur (stepInvite, boucle.js) ; leurs coups arrivent chez l'hôte
//     sous forme d'actions (appliqueActions). Si l'hôte part, le suivant reprend la partie depuis son miroir (reprendHote).
//   - Chaque joueur publie son état d = { v: 1, p: P, g: G? } (G : l'instantané, chez l'hôte seulement) au plus 10 fois par seconde,
//     jamais plus long que MULTI.max caractères de JSON (l'instantané reçoit le budget qui reste).
// Fournit : MULTI, nomPropre, multiInvite (boucle.js, commandes.js), multiAvant, multiTir, multiTick, multiHoteOccupe (boucle.js),
// joueursDistants (affichage/joueurs.js : les autres joueurs à dessiner, positions lissées).
// Utilise des règles (écrites dans regles/multi.js, appelées seulement si elles existent) : encodeInstantane, appliqueInstantane,
// stepInvite, appliqueActions, actionsInvite, reprendHote, bouclierAllie, planCode / planLit, niveauxCode / niveauxLit, statsTourelles, mNb, mR2 ;
// les champs S.invite, S.mActions, S.mSeq, S.nJoueurs ; HEROS, WEAP.
// De l'interface : LOBBY, versLobby (lobby.js), toast, bigMsg, prepUI (hud.js), showEnd (menu.js), setTxt, S, running, tool, ov.

// ---------------------------------------------------------------- l'état du multi
// actif : lancé depuis le lobby avec multi ; moi : { id, nom, depuis } ; pairs : Map id → { id, nom, heros, rang, depuis, etat, vu,
// dernier, vis } (etat : le dernier état reçu, vérifié ; vu : dernier numéro d'action exécuté chez l'hôte ; dernier : heure de l'état
// reçu ; vis : place lissée pour l'affichage) ; hote : je suis l'hôte ; hoteId ; max : taille maximale de l'état publié ;
// recu : au moins une liste reçue ; gDernier / gNeuf : le dernier instantané reçu de l'hôte, celui qui reste à appliquer ;
// pubT : heure de la dernière publication ; tirT : temps pendant lequel on dit « il tire » après un coup
const MULTI = (() => {
  const m = LOBBY && LOBBY.multi && typeof LOBBY.multi === 'object' ? LOBBY.multi : null,
    max = m && Number.isFinite(+m.max) && +m.max > 0 ? +m.max : 3000;
  return {
    actif: !!m,
    moi: { id: '', nom: m ? nomPropre(m.nom) : 'Joueur', depuis: m && Number.isFinite(+m.depuis) ? +m.depuis : Infinity },
    pairs: new Map(),
    hote: true,
    hoteId: '',
    max,
    recu: false,
    gDernier: null,
    gNeuf: null,
    pubT: 0,
    tirT: 0,
    // V6.4 : mes pings (pgN : numéro du dernier, pg : le ping publié, pgT : son heure) et ceux à montrer (pgL : { id, auteur, nom, type, x, y, z, t0 })
    pgN: 0,
    pg: null,
    pgT: 0,
    pgL: [],
    // effets : oeLog = les dernières orbes ramassées que l'hôte annonce [[n, id du joueur]] ; og = les orbes que JE ramasse (invité) : Map id → heure ;
    // obHote / oeHote / onHote : ce que l'hôte a publié (orbes au sol, annonces, nombre de choix accordés) ; oeVu : la dernière annonce prise en compte
    oeLog: [],
    og: new Map(),
    obHote: null,
    obT: 0,
    oeHote: null,
    onHote: null,
    oeVu: undefined
  };
})();
// un nom affichable : lettres, chiffres, espace, tiret ; 24 caractères au plus (V19.2) (« Joueur » si rien ne reste)
function nomPropre(s, defaut) {
  const t = typeof s === 'string' ? s : typeof s === 'number' && Number.isFinite(s) ? String(s) : '';
  const n = t
    .slice(0, 80)
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} -]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24)
    .trim();
  return n || defaut || 'Joueur';
}
// un identifiant (texte de 64 caractères au plus) ; '' s'il n'est pas utilisable
const idPropre = v => (typeof v === 'string' ? v.slice(0, 64) : typeof v === 'number' && Number.isFinite(v) ? String(v) : '');
// ce que le joueur tient : l'arme (clé de WEAP) ou l'outil
const MAINS = ['masse', 'marteau', 'leurre', 'frappe', 'grappin'];
const mainPropre = w => (typeof w === 'string' && w.length <= 12 && (WEAP[w] || MAINS.includes(w)) ? w : 'fusil');
const herosPropre = h => (typeof h === 'string' && h.length <= 8 && HEROS[h] ? h : '');
// je suis un invité (je ne simule que mon joueur)
function multiInvite() {
  return MULTI.actif && !MULTI.hote;
}

// ---------------------------------------------------------------- ce qui arrive du lobby
// l'état d'un autre joueur, vérifié : { v: 1, p: { n, h, w, x, y, z, a, b, f, dn, hp, k, A }, g } ou null
function etatPropre(d) {
  if (!d || typeof d !== 'object' || d.v !== 1 || !d.p || typeof d.p !== 'object') return null;
  const p = d.p,
    A = [];
  // ses actions (8 au plus) : [type, seq, …données], données en nombres ou en textes courts ; la règle les lit (appliqueActions)
  if (Array.isArray(p.A))
    for (const a of p.A.slice(-8)) {
      if (!Array.isArray(a) || a.length < 2 || a.length > 12 || typeof a[0] !== 'string' || a[0].length > 4) continue;
      if (!Number.isFinite(a[1])) continue;
      if (a.every((v, k) => k === 0 || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= 16)))
        A.push(a.slice());
    }
  // sa Répulsion qui protège les autres (Soigneuse) : [numéro, x, y, z, rayon], cinq nombres bornés, sinon rien
  const B =
    Array.isArray(p.B) && p.B.length === 5 && p.B.every(v => typeof v === 'number' && Number.isFinite(v))
      ? [
          Math.round(mNb(p.B[0], 0, 1e9, 0)),
          mNb(p.B[1], -500, 500, 0),
          mNb(p.B[2], -50, 200, 0),
          mNb(p.B[3], -500, 500, 0),
          mNb(p.B[4], 1, 30, 8)
        ]
      : null;
  // V4.6 : son plan de tourelles et ses niveaux de tourelles (regles/multi.js planLit, niveauxLit) : les deux, ou aucun
  const T = planLit(p.T),
    L = T ? niveauxLit(p.L) : null;
  return {
    v: 1,
    p: {
      T: L ? T : null,
      Ts: L ? p.T : '',
      L,
      Ls: L ? p.L : '',
      n: nomPropre(p.n),
      h: herosPropre(p.h),
      w: mainPropre(p.w),
      // V5.0 : l'élément de son arme (clé de ELKEYS, sinon vide : on prend alors son héros)
      e: typeof p.e === 'string' && ELOK.includes(p.e) ? p.e : '',
      // V5.2 : l'élément choisi de son héros (clé de ELKEYS, sinon vide : on prend alors sa clé de héros)
      eh: typeof p.eh === 'string' && ELOK.includes(p.eh) ? p.eh : '',
      x: mNb(p.x, -500, 500, 0),
      y: mNb(p.y, -50, 200, 0),
      z: mNb(p.z, -500, 500, 0),
      a: mNb(p.a, -1e4, 1e4, 0),
      b: mNb(p.b, -2, 2, 0),
      f: p.f === 1 ? 1 : 0,
      dn: p.dn === 1 ? 1 : 0,
      hp: mNb(p.hp, 0, 100, 100),
      k: Math.round(mNb(p.k, 0, 1e7, 0)),
      // V6.1 : l'argent qu'il a versé à la caisse de l'hôte depuis l'ouverture du jeu (cumulé, invité)
      V: Math.round(mNb(p.V, 0, 1e12, 0)),
      B,
      A,
      // V6.4 : son ping (même forme qu'au lobby : { n, t, x, y, z }), ou rien
      pg: pingPropre(p.pg),
      // Squelette : ses stats de fin (une fois sa partie finie), ou rien
      E: statsFinLit(p.E),
      // effets : ce qu'il a pris (« degats2,multi1 », fxLitEtat) et les orbes qu'il ramasse (numéros, 6 au plus) : champs facultatifs
      fx: fxLitEtat(p.fx),
      og: Array.isArray(p.og) ? p.og.slice(0, 6).filter(v => Number.isInteger(v) && v > 0 && v < 1e9) : []
    },
    // effets (hôte) : les orbes au sol [[numéro, x, z, secondes restantes]], les annonces de ramassage [[n, id]], le nombre de choix accordés
    ob: Array.isArray(d.ob)
      ? d.ob
          .slice(0, 10)
          .filter(
            o =>
              Array.isArray(o) &&
              o.length === 4 &&
              Number.isInteger(o[0]) &&
              o[0] > 0 &&
              o.slice(1).every(v => typeof v === 'number' && Number.isFinite(v))
          )
          .map(o => [o[0], mNb(o[1], -500, 500, 0), mNb(o[2], -500, 500, 0), mNb(o[3], 0, 60, 0)])
      : null,
    oe: Array.isArray(d.oe)
      ? d.oe
          .slice(-6)
          .filter(o => Array.isArray(o) && Number.isInteger(o[0]) && o[0] > 0 && typeof o[1] === 'string')
          .map(o => [o[0], o[1].slice(0, 64)])
      : null,
    on: Number.isInteger(d.on) && d.on >= 0 && d.on < 1e4 ? d.on : null,
    // Squelette : le premier jour de la partie de l'hôte (pour compter les jours de quelqu'un qui arrive en cours de route)
    dp: Number.isInteger(d.dp) && d.dp >= 1 && d.dp <= 10 ? d.dp : null,
    g: typeof d.g === 'string' && d.g.length <= MULTI.max ? d.g : null,
    // V6.1 : l'arbre de l'hôte (arbreCode) et sa caisse
    lv: typeof d.lv === 'string' && d.lv.length <= 80 ? d.lv : null,
    ca: Number.isFinite(d.ca) && d.ca >= 0 && d.ca < 1e12 ? Math.floor(d.ca) : null,
    // V4.4 : ce que l'hôte me doit (tués et argent de mes compétences, ultimes, frappes…) : [tués, argent], cumulés depuis qu'il est hôte
    cr: (() => {
      const c = d.cr && typeof d.cr === 'object' ? d.cr[MULTI.moi.id] : null;
      return Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]) && c[0] >= 0 && c[1] >= 0 && c[0] < 1e6 && c[1] < 1e9
        ? [Math.floor(c[0]), c[1]]
        : null;
    })()
  };
}
// Squelette : les stats de fin d'un autre joueur [tués, morts, durée (s), jour, fuyards, argent dépensé] : six nombres entiers bornés, sinon null
function statsFinLit(E) {
  if (!Array.isArray(E) || E.length !== 6 || !E.every(v => typeof v === 'number' && Number.isFinite(v))) return null;
  return [
    Math.round(mNb(E[0], 0, 1e7, 0)),
    Math.round(mNb(E[1], 0, 1e5, 0)),
    Math.round(mNb(E[2], 0, 1e6, 0)),
    Math.round(mNb(E[3], 0, 99, 0)),
    Math.round(mNb(E[4], 0, 1e7, 0)),
    Math.round(mNb(E[5], 0, 1e12, 0))
  ];
}
// V6.4 : un ping reçu, vérifié (rien n'est de confiance) : n entier, type connu du module ATH, x, y, z nombres finis de moins de 2000 ; sinon null
function pingPropre(g) {
  if (!g || typeof g !== 'object' || !Number.isInteger(g.n) || g.n < 0 || g.n > 1e9) return null;
  if (typeof g.t !== 'string' || g.t.length > 12 || !Object.prototype.hasOwnProperty.call(ATH.PINGS, g.t)) return null;
  if (![g.x, g.y, g.z].every(v => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 2000)) return null;
  return { n: g.n, t: g.t, x: g.x, y: g.y, z: g.z };
}
// un nouveau ping d'un autre joueur (numéro jamais vu de lui) : ajouté à ceux qu'on montre (12 au plus)
function multiPingRecu(j, g) {
  if (!g || j.pgVu === g.n) return;
  j.pgVu = g.n;
  MULTI.pgL.push({ id: j.id + ':' + g.n, auteur: String(j.id), nom: j.nom, type: g.t, x: g.x, y: g.y, z: g.z, t0: performance.now() });
  while (MULTI.pgL.length > 12) MULTI.pgL.shift();
}
// l'hôte : le plus petit depuis, à égalité le plus petit id (en texte)
function multiHoteId() {
  let best = MULTI.moi;
  for (const j of MULTI.pairs.values())
    if (j.depuis < best.depuis || (j.depuis === best.depuis && String(j.id) < String(best.id))) best = j;
  return best.id;
}
// le nom d'un joueur (moi ou un pair)
const nomDe = id =>
  id === MULTI.moi.id ? MULTI.moi.nom : MULTI.pairs.has(id) ? MULTI.pairs.get(id).nom : id === 'faux' && FAUX.f ? FAUX.f.nom : 'Joueur';
// une liste arrive (10 fois par seconde) : les pairs mis à jour, les arrivées et départs, le rôle
function multiPairs(liste, moi) {
  if (moi && typeof moi === 'object') {
    const id = idPropre(moi.id);
    if (id) MULTI.moi.id = id;
    if (moi.nom !== undefined) MULTI.moi.nom = nomPropre(moi.nom, MULTI.moi.nom);
    if (Number.isFinite(moi.depuis)) MULTI.moi.depuis = moi.depuis;
  }
  const premier = !MULTI.recu,
    vus = new Set(),
    arrives = [],
    partis = [];
  MULTI.recu = true;
  for (const e of Array.isArray(liste) ? liste.slice(0, 16) : []) {
    if (!e || typeof e !== 'object') continue;
    const id = idPropre(e.id);
    if (!id || id === MULTI.moi.id || vus.has(id)) continue;
    vus.add(id);
    let j = MULTI.pairs.get(id);
    if (!j) {
      j = { id, nom: 'Joueur', heros: '', rang: 1, depuis: Infinity, etat: null, vu: undefined, dernier: 0, vis: null };
      MULTI.pairs.set(id, j);
      arrives.push(j);
    }
    const etat = etatPropre(e.etat);
    j.nom = nomPropre(e.nom, etat ? etat.p.n : 'Joueur');
    j.heros = herosPropre(e.heros) || (etat ? etat.p.h : '');
    j.rang = Math.round(mNb(e.rang, 1, 4, 1));
    j.depuis = mNb(e.depuis, -Infinity, Infinity, Infinity);
    if (etat) {
      j.etat = etat;
      j.dernier = performance.now();
      multiPingRecu(j, etat.p.pg);
    }
  }
  for (const [id, j] of MULTI.pairs)
    if (!vus.has(id)) {
      MULTI.pairs.delete(id);
      MULTI.pgL = MULTI.pgL.filter(o => o.auteur !== String(id));
      partis.push(j);
    }
  // le rôle
  const avant = MULTI.hoteId,
    hoteAvant = MULTI.hote,
    hid = multiHoteId();
  MULTI.hoteId = hid;
  MULTI.hote = hid === MULTI.moi.id;
  if (!MULTI.hote) {
    // l'instantané de l'hôte : le dernier reçu remplace le précédent (appliqué par multiAvant, à l'image suivante)
    const h = MULTI.pairs.get(hid),
      g = h && h.etat ? h.etat.g : null;
    if (hoteAvant || avant !== hid) {
      MULTI.gDernier = null;
      MULTI.crVu = null;
    }
    if (g && g !== MULTI.gDernier) MULTI.gDernier = MULTI.gNeuf = g;
    // V6.1 : l'arbre et la caisse de l'hôte (appliqués par multiAvant)
    if (h && h.etat && h.etat.lv && h.etat.lv !== MULTI.lvHoteS) {
      const lv = arbreLit(h.etat.lv);
      if (lv) {
        MULTI.lvHoteS = h.etat.lv;
        MULTI.lvHote = lv;
      }
    }
    if (h && h.etat && h.etat.ca !== null) MULTI.caHote = h.etat.ca;
    if (h && h.etat && h.etat.dp) MULTI.dpG = h.etat.dp;
    // effets : les orbes, les annonces et le compte de l'hôte (appliqués par fxInvite, multiAvant)
    if (h && h.etat) {
      if (h.etat.ob) {
        MULTI.obHote = h.etat.ob;
        MULTI.obT = performance.now();
      }
      MULTI.oeHote = h.etat.oe;
      MULTI.onHote = h.etat.on;
    }
    // V4.4 : mes tués faits chez l'hôte (compétence, ultime, frappe…) : ajoutés à mes tués et à mon argent
    const cr = h && h.etat ? h.etat.cr : null;
    if (cr) {
      // (nouvel hôte, ou partie relancée chez l'hôte : ses comptes repartent de zéro)
      if (!MULTI.crVu || cr[0] < MULTI.crVu[0]) MULTI.crVu = [0, 0];
      const dk = cr[0] - MULTI.crVu[0],
        dc = cr[1] - MULTI.crVu[1];
      if (S && (dk > 0 || dc > 0) && S.phase !== 'dead' && S.phase !== 'won') {
        S.runKills += dk;
        S.runCash += dc;
        save.cash = (save.cash || 0) + dc;
        MULTI.crVu = cr.slice();
      }
    }
  } else if (!hoteAvant) {
    // je deviens l'hôte : les actions déjà publiées par les autres ne sont pas rejouées (l'ancien hôte les a exécutées)
    for (const j of MULTI.pairs.values()) j.vu = undefined;
    MULTI.gNeuf = null;
  }
  // les messages : arrivées, départs, changement d'hôte
  const noms = l => l.map(j => j.nom).join(', ');
  let msg = '';
  if (premier) {
    if (!MULTI.hote) msg = 'Tu rejoins la partie de ' + nomDe(hid);
    else if (arrives.length) msg = noms(arrives) + (arrives.length > 1 ? ' sont' : ' est') + ' sur le toit';
  } else {
    if (arrives.length) msg = noms(arrives) + (arrives.length > 1 ? ' arrivent' : ' arrive') + ' sur le toit';
    if (partis.length) msg = (msg ? msg + ' · ' : '') + noms(partis) + (partis.length > 1 ? ' sont partis' : ' est parti');
    if (avant && avant !== hid) msg = (msg ? msg + ' · ' : '') + (MULTI.hote ? 'tu deviens le chef' : nomDe(hid) + ' devient le chef');
  }
  if (msg) toast(msg, 2600);
}
window.addEventListener('message', e => {
  const m = e.data;
  if (!MULTI.actif || e.source !== window.parent || !m || typeof m !== 'object' || m.dt !== 'pairs') return;
  multiPairs(m.liste, m.moi);
});

// la Répulsion d'une Soigneuse (voie a) protège aussi ceux qu'elle touche : chaque téléphone lit les annonces des autres (B de leur état) et,
// pour chaque nouvelle, se pose le bouclier si son joueur est dans la zone (regles/voies.js : bouclierAllie). La première annonce vue d'un
// joueur ne compte pas (elle date d'avant son arrivée).
function multiBoucliers() {
  if (!running) return;
  for (const j of MULTI.pairs.values()) {
    const b = j.etat ? j.etat.p.B : null;
    if (!b) continue;
    if (j.bVu === undefined) j.bVu = b[0];
    else if (b[0] !== j.bVu) {
      j.bVu = b[0];
      bouclierAllie(S, b);
    }
  }
}

// ---------------------------------------------------------------- V6.1 : l'arbre et la caisse de l'hôte
// la partie se joue avec les niveaux lv (S.P) ; la vie max suit, en gardant la part de vie qui reste
function arbreApplique(lv) {
  const part = S.p.hpMax > 0 ? S.p.hp / S.p.hpMax : 1;
  S.P = derive(lv);
  S.p.hpMax = heroHp(S);
  S.p.hp = Math.max(S.p.hp > 0 ? 1 : 0, Math.round(part * S.p.hpMax));
}
// l'invité, à chaque image : l'arbre de l'hôte remplace le sien pour la partie ; l'argent qu'il gagne (tués, primes, planches,
// tués faits chez l'hôte) part dans la caisse de l'hôte (MULTI.verse, publié en p.V) : le sien (save.cash) ne bouge pas
function arbreInvite() {
  if (MULTI.lvHote && S.mLvSig !== MULTI.lvHoteS) {
    S.mLvSig = MULTI.lvHoteS;
    arbreApplique(MULTI.lvHote);
  }
  if (MULTI.cashBase === undefined) MULTI.cashBase = save.cash || 0;
  const d = (save.cash || 0) - MULTI.cashBase;
  if (d > 0) {
    MULTI.verse = (MULTI.verse || 0) + d;
    save.cash = MULTI.cashBase;
    store();
  } else if (d < 0) MULTI.cashBase = save.cash || 0;
}
// l'invité d'une partie à plusieurs : l'arbre et la caisse affichés sont ceux de l'hôte, il ne peut pas acheter
const arbreDeLHote = () => (multiInvite() && MULTI.lvHote ? MULTI.lvHote : null);
const caisseAffichee = () => (multiInvite() && Number.isFinite(MULTI.caHote) ? MULTI.caHote : save.cash);

// ---------------------------------------------------------------- à chaque image, avant le pas des règles (boucle.js)
// l'invité : marqué S.invite, il applique le dernier instantané reçu ; l'hôte : S.nJoueurs, reprise de la partie s'il vient d'être
// invité (reprendHote), et les actions nouvelles des invités (appliqueActions). Rien sans multi.
function multiAvant() {
  if (!MULTI.actif || !S) return;
  multiBoucliers();
  if (!MULTI.hote) {
    if (!S.invite) {
      S.invite = true;
      if (!Array.isArray(S.mActions)) S.mActions = [];
      if (!Number.isFinite(S.mSeq)) S.mSeq = 0;
    }
    arbreInvite();
    fxInvite();
    if (MULTI.gNeuf && running && !ov()) {
      const g = MULTI.gNeuf;
      MULTI.gNeuf = null;
      multiApplique(g);
    }
    return;
  }
  // hôte
  if (S.invite) {
    try {
      reprendHote(S);
    } catch (err) {
      console.error('reprendHote', err);
    }
    S.invite = false;
    // effets : le nouveau chef continue les numéros d'orbes et de choix là où l'ancien en était
    S.orbId = Math.max(S.orbId, ...S.orbes.map(o => o.id), 0);
    S.fxN = Math.max(S.fxN, MULTI.onHote || 0);
    S.mTurSig = null; // ses tourelles et celles des autres seront reposées d'après les plans (plus d'après l'instantané)
    // V6.1 : je deviens l'hôte : la partie se joue avec mon arbre, et mon argent reste à moi
    if (S.mLvSig) {
      S.mLvSig = null;
      arbreApplique(save.lv);
    }
    MULTI.cashBase = undefined;
  }
  S.nJoueurs = 1 + MULTI.pairs.size;
  // effets : le Chanceux de l'équipe, et les orbes que les invités annoncent ramasser (l'hôte décide : une orbe n'est prise qu'une fois)
  fxBonusEquipe();
  for (const j of MULTI.pairs.values())
    if (j.etat && j.etat.p.og.length && S.phase !== 'dead' && S.phase !== 'won')
      for (const id of j.etat.p.og) orbePrise(S, id, String(j.id).slice(0, 64));
  // V6.1 : l'argent versé par chaque invité à ma caisse (son compteur V, cumulé ; vu la première fois : rien à ajouter)
  for (const j of MULTI.pairs.values()) {
    if (!j.etat) continue;
    const V = j.etat.p.V;
    if (j.vVu === undefined || V < j.vVu) j.vVu = V;
    else if (V > j.vVu) {
      save.cash = (save.cash || 0) + (V - j.vVu);
      j.vVu = V;
    }
  }
  // V4.6 : les tourelles des invités (leur plan, leurs niveaux), reposées seulement quand quelque chose change (S.mTurSig)
  const invT = [...MULTI.pairs.values()]
    .filter(j => j.etat && j.etat.p.T)
    .sort((a, b) => a.depuis - b.depuis || (String(a.id) < String(b.id) ? -1 : 1));
  // V6.1 : avec les chiffres de MON arbre (l'arbre de l'hôte vaut pour tous) ; leurs niveaux publiés (p.L) ne servent plus
  const monArbre = arbreCode(save.lv),
    sig = monArbre + '|' + invT.map(j => j.id + ':' + j.etat.p.Ts).join(';');
  if (sig !== S.mTurSig) {
    S.mTurSig = sig;
    const stats = statsTourelles(save.lv);
    S.mTurInv = invT.map(j => ({ id: String(j.id).slice(0, 64), plan: j.etat.p.T, P: stats }));
    buildTurrets(S);
  }
  // V4.4 : les places des invités, pour que les zombies de l'immeuble les chassent aussi (majCibles, regles/multi.js)
  const inv = [];
  for (const j of MULTI.pairs.values()) if (j.etat) inv.push({ id: j.id, x: j.etat.p.x, y: j.etat.p.y, z: j.etat.p.z, dn: j.etat.p.dn });
  S.mInvites = inv;
  if (S.phase === 'dead' || S.phase === 'won') return;
  for (const j of MULTI.pairs.values()) {
    const A = j.etat ? j.etat.p.A : null;
    if (!A) continue;
    let haut = 0;
    for (const a of A) haut = Math.max(haut, a[1]);
    // première fois qu'on le voit (ou je viens de devenir hôte) : ses actions passées ne comptent pas
    if (j.vu === undefined) {
      j.vu = haut;
      continue;
    }
    // ses numéros sont repartis de zéro (il a relancé une partie)
    if (haut < j.vu) j.vu = 0;
    if (haut <= j.vu) continue;
    try {
      appliqueActions(S, j, A);
    } catch (err) {
      console.error('appliqueActions', err);
      j.vu = haut;
    }
  }
}
// effets, chez l'invité : les orbes de l'hôte (je les ramasse en marchant dessus : j'en préviens l'hôte, qui les retire), et les annonces de ramassage
// de tous (le mien et ceux des autres) : chacun reçoit SON choix. Arrivé en cours de partie : le nombre de choix déjà accordés, une fois.
function fxInvite() {
  if (!E || !S || S.mode !== 'out' || !S.mVu) return;
  const maintenant = performance.now();
  if (MULTI.obHote) {
    const dt = (maintenant - MULTI.obT) / 1000;
    S.orbes = MULTI.obHote.filter(o => !MULTI.og.has(o[0]) && o[3] - dt > 0).map(o => ({ id: o[0], x: o[1], y: H, z: o[2], t: o[3] - dt }));
    if (running && !ov() && !S.p.dead && !(S.p.down > 0))
      for (const o of S.orbes)
        if (Math.abs(S.p.y - o.y) < 2.4 && Math.hypot(S.p.x - o.x, S.p.z - o.z) < ORBE_PORTEE) MULTI.og.set(o.id, maintenant);
  } else S.orbes = [];
  const on = MULTI.onHote;
  if (on === null || MULTI.oeHote === null) return;
  if (MULTI.oeVu === undefined) {
    // première fois : tout ce qui est déjà accordé se rattrape d'un coup
    MULTI.oeVu = on;
    if (on > 0) E.proposer(on, 'Rattrapage : choisis tes effets');
    return;
  }
  if (on < MULTI.oeVu) MULTI.oeVu = on; // (l'hôte a relancé une partie : ses numéros repartent de zéro)
  for (const [n, id] of MULTI.oeHote.slice().sort((a, b) => a[0] - b[0]))
    if (n > MULTI.oeVu) {
      MULTI.oeVu = n;
      E.proposer(1, id === MULTI.moi.id ? '' : nomDe(id) + ' a ramassé un effet · choisis le tien');
    }
}
// l'invité applique l'instantané g de l'hôte ; les changements de phase donnent les messages que l'hôte reçoit de ses événements ;
// la fin de partie de l'hôte (phase dead / won) donne l'écran de fin, une fois, si la partie a été vue en cours depuis newGame
function multiApplique(g) {
  const ph0 = S.phase,
    vuAvant = !!S.mVu; // Squelette : le tout premier instantané ne compte pas le jour qu'il trouve déjà en cours (voir jourJoue)
  try {
    appliqueInstantane(S, g);
  } catch (err) {
    console.error('appliqueInstantane', err);
    return;
  }
  const ph = S.phase,
    fin = ph === 'dead' || ph === 'won';
  if (fin && !S.mVu) {
    // la partie de l'hôte est déjà finie (on arrive, ou on a relancé avant lui) : on attend qu'il en relance une
    S.phase = ph0 === 'dead' || ph0 === 'won' ? 'prep' : ph0;
    if (!S.mAttente) {
      S.mAttente = true;
      toast("La partie du chef est finie : attends qu'il en relance une", 3200);
    }
    return;
  }
  if (!fin) S.mVu = true;
  if (ph === ph0) return;
  if (ph === 'day' && !vuAvant) S.jourPasJoue = S.day; // arrivé pendant ce jour : il ne compte pas (l'événement « dawn » de la règle, lui, le compterait)
  if (ph === 'day') {
    SND.play('siren');
    bigMsg('JOUR ' + S.day, 'Ils sortent !', 'red', 2200);
  } else if (ph === 'prep' && ph0 === 'day') {
    SND.play('clear');
    bigMsg('JOUR TENU', '', 'gold', 2400);
    prepUI();
  } else if (ph === 'rescue') bigMsg('JOUR 10 TENU', "L'hélicoptère arrive !", 'gold', 3500);
  else if (fin && !S.mFin) {
    S.mFin = true;
    SND.play(ph === 'won' ? 'win' : 'dead');
    const won = ph === 'won',
      s0 = S;
    setTimeout(() => {
      if (S === s0) showEnd(won);
    }, 1400);
  }
}
// boucle.js, après le pas : un coup est parti à cette image (« il tire » pendant 0,2 s, pour l'éclair des autres)
function multiTir(parti) {
  if (parti) MULTI.tirT = 0.2;
}
// l'hôte a ouvert un écran (arbre, carte, règles) pendant une partie en cours avec d'autres joueurs : la partie avance quand même
// (boucle.js fait alors un pas sans ses commandes), sinon tout le toit serait figé
function multiHoteOccupe() {
  return (
    MULTI.actif &&
    MULTI.hote &&
    MULTI.pairs.size > 0 &&
    !!S &&
    S.phase !== 'dead' &&
    S.phase !== 'won' &&
    !FIN.ouvert() &&
    $('start').hidden
  );
}

// ---------------------------------------------------------------- à chaque image, après le reste (boucle.js)
// les autres joueurs glissent vers leur dernière place reçue ; publication de mon état (10 fois par seconde au plus) ;
// le compteur « N sur le toit » et le bouton du jour de l'invité
function multiTick(dt) {
  if (!MULTI.actif || !S) return;
  MULTI.tirT = Math.max(0, MULTI.tirT - dt);
  const k = 1 - Math.exp(-dt * 12);
  for (const j of MULTI.pairs.values()) {
    if (!j.etat) continue;
    const p = j.etat.p,
      v = j.vis;
    // première place, ou un saut de plus de 8 m (relevé sur le toit, tyrolienne) : il y est tout de suite
    if (!v || Math.hypot(p.x - v.x, p.y - v.y, p.z - v.z) > 8) {
      j.vis = { x: p.x, y: p.y, z: p.z, yaw: p.a, pitch: p.b };
      continue;
    }
    v.x += (p.x - v.x) * k;
    v.y += (p.y - v.y) * k;
    v.z += (p.z - v.z) * k;
    // l'orientation par le plus court chemin
    let da = (p.a - v.yaw) % (Math.PI * 2);
    if (da > Math.PI) da -= Math.PI * 2;
    else if (da < -Math.PI) da += Math.PI * 2;
    v.yaw += da * k;
    v.pitch += (p.b - v.pitch) * k;
  }
  const now = performance.now();
  if (now - MULTI.pubT >= 100) {
    MULTI.pubT = now;
    multiPublie();
  }
  const inv = !MULTI.hote;
  setTxt('go', '', inv ? 'Le chef lance le jour' : 'Lancer le jour');
  $('go').classList.toggle('attente', inv);
}
// mon état publié : { v: 1, p: P, g: G } (g : l'instantané, chez l'hôte qui a des invités) ; au plus MULTI.max caractères de JSON
function multiPublie() {
  const p = S.p,
    A = [];
  // mes actions (invité) : les 8 dernières ; la liste ne garde pas plus de 32 entrées
  if (!MULTI.hote && Array.isArray(S.mActions)) {
    if (S.mActions.length > 32) S.mActions.splice(0, S.mActions.length - 32);
    // actionsInvite (regles/multi.js) : au plus 8 actions, closes une fois publiées, dans le budget
    for (const a of actionsInvite(S, Math.max(300, MULTI.max - 700))) A.push(a);
  }
  const P = {
    n: MULTI.moi.nom,
    h: S.hero || '',
    w: tool === 'fusil' ? S.weap : tool,
    e: ELOK.includes(S.elArme) ? S.elArme : '',
    eh: ELOK.includes(S.elHeros) ? S.elHeros : '',
    x: mR2(p.x),
    y: mR2(p.y),
    z: mR2(p.z),
    a: mR2(p.yaw),
    b: mR2(p.pitch),
    f: MULTI.tirT > 0 ? 1 : 0,
    dn: p.down > 0 || p.dead ? 1 : 0,
    hp: Math.round((Math.max(0, p.hp) / Math.max(1, p.hpMax)) * 100),
    k: S.runKills | 0,
    A
  };
  // effets : ce que j'ai pris, et (invité) les orbes que je ramasse, gardées 4 s dans l'état (champs facultatifs)
  const fxs = fxCodeEtat();
  if (fxs) P.fx = fxs;
  if (!MULTI.hote) {
    const ids = [];
    for (const [id, t] of MULTI.og)
      if (performance.now() - t < 4000) ids.push(id);
      else MULTI.og.delete(id);
    if (ids.length) P.og = ids.slice(-6);
  }
  // V6.4 : mon ping, gardé 7 s (champ facultatif : une version plus ancienne l'ignore)
  if (MULTI.pg && performance.now() - MULTI.pgT < PG_DUREE) P.pg = MULTI.pg;
  else MULTI.pg = null;
  // ma Répulsion de Soigneuse, 3 s après son lancement (regles/voies.js : bouclierMaree)
  if (S.mBouc && S.t - S.mBoucT < 3) P.B = S.mBouc;
  // V4.6 : l'invité publie son plan de tourelles et ses niveaux de tourelles : l'hôte pose ses tourelles et les fait tirer pour lui
  // (V6.1 : avec les niveaux de l'hôte) ; V6.1 : et l'argent qu'il verse à la caisse de l'hôte
  if (!MULTI.hote) {
    P.T = planCode(save.layout);
    P.L = niveauxCode(save.lv || {});
    P.V = Math.round(MULTI.verse || 0);
  }
  // Squelette : mes stats de fin, publiées une fois ma partie finie (les autres les mettent à côté des leurs)
  if (S.phase === 'dead' || S.phase === 'won') P.E = statsFin();
  let d = { v: 1, p: P };
  // V6.1 : l'hôte publie son arbre et sa caisse (tout le monde joue avec son arbre)
  if (MULTI.hote) {
    d.dp = MULTI.dpG || S.depart || 1; // Squelette : le premier jour de la partie du groupe
    d.lv = arbreCode(save.lv);
    d.ca = Math.floor(save.cash || 0);
    // effets : les orbes au sol, les annonces de ramassage et le nombre de choix accordés (le pote qui arrive en cours de partie les rattrape)
    if (S.mode === 'out') {
      if (S.orbes.length) d.ob = S.orbes.slice(0, 10).map(o => [o.id, mR2(o.x), mR2(o.z), Math.round(o.t * 10) / 10]);
      if (MULTI.oeLog.length) d.oe = MULTI.oeLog;
      if (S.fxN) d.on = S.fxN;
    }
  }
  // V4.4 : l'hôte publie ce qu'il doit à chaque invité présent : { id: [tués, argent] } (S.mCredits, regles/degats.js killZ)
  if (MULTI.hote && S.mCredits) {
    const cr = {};
    let n = 0;
    for (const id of MULTI.pairs.keys()) {
      const c = S.mCredits[String(id).slice(0, 64)];
      if (c) {
        cr[id] = [c.k, Math.round(c.c)];
        n++;
      }
    }
    if (n) d.cr = cr;
  }
  const base = JSON.stringify(d).length;
  if (base > MULTI.max) return; // (ne devrait pas arriver : P fait ~200 caractères)
  if (MULTI.hote && MULTI.pairs.size) {
    // les invités (leurs places) : l'instantané garde d'abord les zombies proches d'eux et de l'hôte
    const invites = [];
    for (const j of MULTI.pairs.values()) if (j.etat) invites.push({ x: j.etat.p.x, y: j.etat.p.y, z: j.etat.p.z });
    // ',"g":""' : 7 caractères de plus que sans g ; l'alphabet de l'instantané n'a rien à échapper en JSON
    let budget = MULTI.max - base - 7;
    for (let essai = 0; essai < 3 && budget > 0; essai++) {
      let G = null;
      try {
        G = encodeInstantane(S, invites, budget);
      } catch (err) {
        console.error('encodeInstantane', err);
        break;
      }
      if (typeof G !== 'string') break;
      const d2 = Object.assign({}, d, { g: G }),
        n = JSON.stringify(d2).length;
      if (n <= MULTI.max) {
        d = d2;
        break;
      }
      budget -= n - MULTI.max + 40; // trop long (des caractères échappés ?) : on recommence plus court
    }
  }
  versLobby({ dt: 'etat', d });
}
// les autres joueurs à dessiner (affichage/joueurs.js) : un tableau neuf à chaque appel, un objet neuf par joueur
// [{ id, nom, heros, arme, el (V5.0 : élément de son arme ou ''), elHeros (V5.2 : l'élément choisi de son héros ou ''), x, y, z, yaw, pitch, tire, aTerre, hp (V6.2 : sa vie, 0 à 100) }] ; places lissées ; nom nettoyé (24 caractères) ; heros : clé de HEROS ou '' ;
// arme : clé de WEAP ou 'masse' | 'marteau' | 'leurre' | 'frappe' ; [] sans multi
// V6.5 : le faux coéquipier du menu DEV (FAUX.on) : un joueur de plus pour l'ÉCRAN seulement (avatar, pseudo, cartes, alliés), ses pings passent par
// pingPropre / multiPingRecu comme s'ils venaient du réseau ; il n'est pas dans MULTI.pairs : jamais publié, jamais dans les règles (S.nJoueurs, dégâts, caisse, hôte)
const FAUX = { on: false, f: null, t: 0, n: 0, v: null, j: { id: 'faux', nom: 'Léa (faux)', pgVu: undefined } };
function fauxMaj() {
  const now = performance.now();
  if (!running || !S || !save.dev) FAUX.on = false;
  if (!FAUX.on) {
    if (FAUX.v) MULTI.pgL = MULTI.pgL.filter(o => o.auteur !== 'faux');
    FAUX.f = FAUX.v = null;
    FAUX.n = 0;
    FAUX.j.pgVu = undefined;
    return;
  }
  const dt = FAUX.f ? Math.min(0.1, (now - FAUX.t) / 1000) : 0;
  if (FAUX.f && dt < 0.004) return;
  FAUX.t = now;
  if (!FAUX.f) FAUX.f = ATH.fauxCoeq(11);
  const p = S.p,
    cl = (x, z) => [Math.max(-(BX - 1.5), Math.min(BX - 1.5, x)), Math.max(-(BZ - 1.5), Math.min(BZ - 1.5, z))],
    q = FAUX.f.pas(dt, p.x, p.z),
    [x, z] = cl(q.x, q.z);
  FAUX.v = {
    id: 'faux',
    nom: FAUX.f.nom,
    heros: p.hero === 'ondine' || S.hero === 'ondine' ? 'braise' : 'ondine',
    arme: 'fusil',
    el: '',
    elHeros: '',
    x,
    y: p.y,
    z,
    yaw: Math.atan2(-q.dx, -q.dz),
    pitch: 0,
    tire: false,
    aTerre: false,
    hp: 100
  };
  // effets : le faux coéquipier ramasse les orbes qu'il croise (son pseudo ouvre ton choix : « Léa (faux) a ramassé un effet · choisis le tien »)
  if (S.orbes && S.mode === 'out' && !S.invite)
    for (const o of S.orbes.slice()) if (Math.hypot(o.x - x, o.z - z) < ORBE_PORTEE) orbePrise(S, o.id, 'faux');
  const g = FAUX.f.ping(dt);
  if (g) {
    const [px, pz] = cl(g.x, g.z),
      r = v => Math.round(v * 10) / 10,
      pg = pingPropre({ n: ++FAUX.n, t: g.t, x: r(px), y: r(g.aide ? p.y : p.y + 0.5), z: r(pz) });
    if (pg) multiPingRecu(FAUX.j, pg);
  }
}
function joueursDistants() {
  const r = [];
  fauxMaj();
  if (FAUX.v) r.push(Object.assign({}, FAUX.v));
  if (!MULTI.actif) return r;
  for (const j of MULTI.pairs.values()) {
    if (!j.etat || !j.vis) continue;
    const p = j.etat.p,
      v = j.vis;
    r.push({
      id: j.id,
      nom: j.nom,
      heros: j.heros,
      arme: p.w,
      el: p.e || '',
      elHeros: p.eh || '',
      x: v.x,
      y: v.y,
      z: v.z,
      yaw: v.yaw,
      pitch: v.pitch,
      tire: p.f === 1,
      aTerre: p.dn === 1,
      // V6.2 : sa vie en pour cent (publiée depuis toujours dans la présence ; 100 s'il ne l'envoie pas), pour la liste des alliés de l'ATH
      hp: p.hp
    });
  }
  return r;
}
// (le compteur « 3 sur le toit » est une stat du bandeau du modèle commun ATH : athEcran, hud.js)

// ---------------------------------------------------------------- V6.4 : le multi agréable (pseudos, pings, joueurs démarqués sur les cartes)
// Le module commun ATH fait l'affichage (ath.pseudos, ath.pings, ath.multi, ATH.dessineJoueurs) ; ici : les couleurs, la projection, le point d'un ping.
const PG_DUREE = 7000; // un ping reste dans l'état publié 7 s (comme au lobby)
const PGCOL = ['#ff6a3d', '#3fa9ff', '#5fd068', '#ffd93b', '#c58aff', '#ff7ac6'];
const couleurHeros = h => elCouleur(h);
// la couleur de chacun (id → couleur) : celle de son héros ; si deux joueurs ont la même, une couleur par joueur (comme lobJoueurs du lobby : moi d'abord, puis les autres par id)
function multiCouleurs() {
  const L = [{ id: 'moi', c: couleurHeros(S && S.hero ? elH(S) : '') }];
  for (const id of [...MULTI.pairs.keys()].sort()) {
    const j = MULTI.pairs.get(id);
    L.push({ id, c: couleurHeros(j.etat && (HEROS[j.etat.p.eh] || j.etat.p.eh === 'neutre') ? j.etat.p.eh : j.heros) });
  }
  if (FAUX.v) L.push({ id: 'faux', c: couleurHeros(FAUX.v.heros) });
  const n = {};
  for (const q of L) n[q.c] = (n[q.c] || 0) + 1;
  const r = {};
  L.forEach((q, i) => {
    r[q.id] = n[q.c] > 1 && i > 0 ? PGCOL[i % PGCOL.length] : q.c;
  });
  return r;
}
// un point du monde → l'écran du module (repère de ath.taille() : w × h) : { sx, sy, dist, derriere } ; derrière la caméra, projection brute en miroir (le module la remet à l'endroit)
function multiProj(x, y, z, w, h) {
  const c = camera.position,
    vx = x - c.x,
    vy = y - c.y,
    vz = z - c.z,
    cy = Math.cos(camera.rotation.y),
    sy = Math.sin(camera.rotation.y),
    cp = Math.cos(camera.rotation.x),
    sp = Math.sin(camera.rotation.x),
    x1 = vx * cy - vz * sy,
    z1 = vx * sy + vz * cy,
    y2 = vy * cp + z1 * sp,
    z2 = -vy * sp + z1 * cp,
    dist = Math.hypot(vx, vy, vz);
  if (z2 < -0.1) {
    const f = Math.tan((camera.fov * Math.PI) / 360);
    return { sx: (w / 2) * (1 + x1 / (-z2 * f * (w / h))), sy: (h / 2) * (1 - y2 / (-z2 * f)), dist, derriere: false };
  }
  return { sx: w / 2 - x1 * 100, sy: h / 2 + y2 * 100, dist, derriere: true };
}
// le point visé par un ping : le viseur envoie un rayon de 60 m (murs et caisses, défenses, sol) ; rien touché : un point à 40 m devant ; « Aide » : ma position
function multiPingPoint(type) {
  const p = S.p;
  if (type === 'aide') return [p.x, p.y, p.z];
  const o = eyeP(p),
    d = viewDir(p);
  let best = 60,
    pt = null;
  const mur = rayWall(o[0], o[1], o[2], d[0], d[1], d[2], 60);
  if (mur < best) {
    best = mur;
    pt = [o[0] + d[0] * mur, o[1] + d[1] * mur, o[2] + d[2] * mur];
  }
  for (const t of S.tur) {
    const sl = SLOTS[t.slot];
    if (!sl) continue;
    const vx = t.x - o[0],
      vy = sl.y + 0.6 - o[1],
      vz = t.z - o[2],
      k = vx * d[0] + vy * d[1] + vz * d[2];
    if (k > 0 && k < best && Math.hypot(vx - d[0] * k, vy - d[1] * k, vz - d[2] * k) < 0.9) {
      best = k;
      pt = [t.x, sl.y, t.z];
    }
  }
  for (let t = 0.5; t < best; t += 0.5) {
    const x = o[0] + d[0] * t,
      y = o[1] + d[1] * t,
      z = o[2] + d[2] * t,
      g = floorAt(x, z, y + 0.3);
    if (y <= g) {
      pt = [x, g, z];
      break;
    }
  }
  if (pt) return pt;
  const h = Math.hypot(d[0], d[2]) || 1;
  return [o[0] + (d[0] / h) * 40, Math.max(0, o[1] + d[1] * 40), o[2] + (d[2] / h) * 40];
}
// le module ATH a décidé d'envoyer un ping (toucher : Ici ; roue : les autres) : il part dans mon état publié (p.pg) et je me le montre aussi
function multiPing(type) {
  if (!S || !Object.prototype.hasOwnProperty.call(ATH.PINGS, type)) return; // V6.5 : seul aussi, le ping s'affiche chez moi (il ne part que dans l'état publié, donc à plusieurs)
  const q = multiPingPoint(type).map(v => Math.round(v * 10) / 10),
    now = performance.now();
  MULTI.pgN++;
  MULTI.pg = { n: MULTI.pgN, t: type, x: q[0], y: q[1], z: q[2] };
  MULTI.pgT = now;
  MULTI.pgL.push({ id: 'moi:' + MULTI.pgN, auteur: 'moi', nom: MULTI.moi.nom, type, x: q[0], y: q[1], z: q[2], t0: now });
  while (MULTI.pgL.length > 12) MULTI.pgL.shift();
}
// la liste des joueurs pour les cartes (ATH.dessineJoueurs) et les pings : moi (partie.p) puis les autres
function multiCarte(partie) {
  const col = multiCouleurs(),
    p = partie.p,
    joueurs = [{ id: 'moi', nom: MULTI.moi.nom, moi: true, couleur: col.moi, x: p.x, y: p.z, cap: -p.yaw - Math.PI / 2 }],
    pings = [];
  {
    for (const j of joueursDistants())
      if (j && typeof j.id === 'string')
        joueurs.push({ id: j.id, nom: j.nom, couleur: col[j.id], x: j.x, y: j.z, cap: -j.yaw - Math.PI / 2 });
    const now = performance.now();
    for (const o of MULTI.pgL) if (now - o.t0 < PG_DUREE) pings.push({ type: o.type, x: o.x, y: o.z });
  }
  return { joueurs, pings };
}
// à chaque image, après l'affichage 3D (la caméra est à jour) : le bouton Ping (seulement s'il y a un autre joueur), les pseudos toujours affichés, les pings
function multiEcran() {
  const on = !!S; // V6.5 : le bouton Ping est là même seul
  ath.multi(on);
  if (!on || !running || ov()) {
    ath.pseudos([]);
    ath.pings([]);
    return;
  }
  const T = ath.taille(),
    col = multiCouleurs(),
    now = performance.now();
  ath.pseudos(
    // (qualité) une liste abîmée (null, id qui n'est pas un texte) ne casse pas les pseudos : comme pour les corps (affichage/joueurs.js)
    joueursDistants()
      .filter(j => j && typeof j.id === 'string')
      .map(j => Object.assign({ id: j.id, nom: j.nom, couleur: col[j.id] }, multiProj(j.x, j.y + (j.aTerre ? 0.8 : 2.1), j.z, T.w, T.h)))
  );
  MULTI.pgL = MULTI.pgL.filter(o => now - o.t0 < PG_DUREE + 500);
  ath.pings(
    MULTI.pgL.map(o => Object.assign({ id: o.id, auteur: o.auteur, nom: o.nom, type: o.type }, multiProj(o.x, o.y + 0.6, o.z, T.w, T.h)))
  );
}
