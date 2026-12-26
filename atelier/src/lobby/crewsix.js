// [lobby/crewsix.js] (lot D, V22.26) Tout compte pour le crew. Sur l'île d'essai, derrière l'interrupteur DEV du lot D (localStorage « ile5-livre », clé ld).
// LE SERVEUR : un seul nouveau nœud, iles/<code>/six (facultatif : une version d'avant ne le lit pas et n'y écrit pas). Il arrive avec l'île (crewHomeRecu chez le chef, crewRecu chez un membre).
//   six/ile        : ce que l'île du chef montre à tous (les bâtiments du lot B, les suites des visiteurs, le visiteur, l'histoire) ; seul le chef l'écrit.
//   six/<sorte>/<uid> : chacun n'écrit que sa ligne (règles : docs/firebase-regles.json) : aide (qui a aidé l'histoire), vote (le visiteur), sem (la quête de la semaine),
//   coffre (ce que j'ai mis, moins ce que j'ai pris), arene (mes duels contre les potes), gard (je suis dans le combat du gardien, mes dégâts), geste (ce qu'un pote fait pour l'histoire).
// LE POTE : un perso d'essai de pote, sur l'île d'essai qu'il a rejointe, joue aussi les lots (vieIci, lobby/vie-village.js) avec sa propre sauvegarde ; ce qui est à l'île vient du chef (six/ile).
// Ce qu'il fait pour l'histoire (verser, agir, la grande expédition, le gardien vaincu) part au chef (six/geste), qui l'applique une fois : les étapes n'avancent que chez le chef.
const L7 = {
  v: {},
  essai: false,
  pub: '',
  pubT: 0,
  vu: {},
  gestes: {},
  coffre: null,
  gard: { d: 0, t: 0, autres: 0 },
  fini: {}
};
const l7Nu = () => (typeof NU === 'function' ? NU() : null),
  l7Uid = () => (typeof crewUid === 'function' ? crewUid() : ''),
  l7Chef = () => !!(CREW.home && !VISIT.on),
  l7Pote = () => !!(CREW.on && VISIT.on && CREW.role !== 'invite' && L7.essai);
// le code de l'île où l'on joue les lots avec le crew : la sienne chez soi, ou l'île d'essai rejointe
function l7Code() {
  const nu = l7Nu();
  if (!nu || !nu.actif || !l7Uid()) return '';
  if (l7Chef()) return save.monCrew || CREW.code || '';
  if (l7Pote()) return CREW.code || '';
  return '';
}
const l7On = () => vieOpts().ld !== 0 && !!l7Code() && typeof qtOn === 'function' && qtOn();
// (lobby/vie-village.js : vieIci) le perso d'essai d'un pote joue les lots sur l'île d'essai qu'il a rejointe
function l7PoteIci(e) {
  return !!(e && e.sorte === 'pote' && typeof CREW === 'object' && l7Pote() && vieOpts().ld !== 0);
}
// ---- les lignes du crew : { uid: valeur } d'une sorte, sans la mienne si moi est faux
function l7Lignes(sorte, moi) {
  const o = (L7.v && L7.v[sorte]) || {},
    u = l7Uid(),
    r = {};
  for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object' && (moi || k !== u)) r[k] = o[k];
  return r;
}
function l7Ecrire(sorte, val) {
  const code = l7Code(),
    nu = l7Nu(),
    u = l7Uid();
  if (!code || !nu || !u) return false;
  L7.v[sorte] = L7.v[sorte] || {};
  L7.v[sorte][u] = val; // tout de suite chez moi ; le serveur le renverra
  nu.ecrire('iles/' + code + '/six/' + sorte + '/' + u, val).catch(() => {});
  return true;
}
const l7Nom = () => (typeof crewNom === 'function' ? crewNom() : 'Moi');
const l7Membres = () => Math.max(1, typeof crewN === 'function' ? crewN() : 1);
// ---- ce qui arrive du serveur (lobby/crew.js : crewHomeRecu, crewRecu)
function l7Recu(v) {
  if (!v || typeof v !== 'object') return;
  L7.essai = !!v.essai;
  L7.v = v.six && typeof v.six === 'object' ? v.six : {};
  if (!l7On()) return;
  if (l7Pote()) l7IleApplique(L7.v.ile);
  if (l7Chef()) l7GestesApplique();
  l7SemRecu();
  l7AideRecu();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// six/ile : le chef publie, le pote applique (les bâtiments, les suites des visiteurs, le visiteur, l'histoire)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l7IlePack() {
  const b = {};
  if (typeof save.l3 === 'object' && save.l3 && save.l3.b)
    for (const k of Object.keys(save.l3.b)) {
      const B = save.l3.b[k];
      if (B && (B.l > 0 || B.fin)) b[k] = { l: B.l || 0, fin: B.fin || 0 };
    }
  const q = qtS();
  return {
    b,
    fx: JSON.stringify(q.fx || []),
    v: JSON.stringify(q.c.v || null),
    ch: JSON.stringify({ k: q.ch.k || 0, e: q.ch.e || 0, n: q.ch.n || 0, o: q.ch.o || {}, fini: q.ch.fini || {} })
  };
}
function l7IlePublie(now) {
  if (!l7Chef() || now - L7.pubT < 3000) return;
  L7.pubT = now;
  const P = l7IlePack(),
    sig = JSON.stringify(P);
  if (sig === L7.pub) return;
  L7.pub = sig;
  P.t = Date.now();
  const nu = l7Nu();
  if (nu) nu.ecrire('iles/' + l7Code() + '/six/ile', P).catch(() => {});
}
const l7Json = (s, d) => {
  try {
    const v = JSON.parse(s);
    return v === undefined ? d : v;
  } catch (_) {
    return d;
  }
};
function l7IleApplique(I) {
  if (!I || typeof I !== 'object') return;
  if (typeof l3S === 'function' || (save.l3 && save.l3.b)) {
    const b = (save.l3 && save.l3.b) || {};
    for (const k of Object.keys(I.b || {})) {
      const B = typeof l3B === 'function' ? l3B(k) : b[k];
      if (B) {
        B.l = I.b[k].l || 0;
        B.fin = I.b[k].fin || 0;
      }
    }
  }
  const q = qtS(),
    fx = l7Json(I.fx, []),
    ch = l7Json(I.ch, null);
  q.fx = Array.isArray(fx) ? fx : [];
  q.c.v = l7Json(I.v, null);
  if (ch && typeof ch === 'object') {
    for (const k of Object.keys(ch.fini || {})) if (!q.ch.fini[k]) L7.fini[k] = 1; // un chapitre vient de finir chez le chef
    Object.assign(q.ch, { k: ch.k || 0, e: ch.e || 0, n: ch.n || 0, o: ch.o || {}, fini: ch.fini || {} });
  }
  VV.hu = null;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'HISTOIRE : qui a aidé (six/aide), ce que fait un pote (six/geste)
// ---------------------------------------------------------------------------------------------------------------------------------------------
// (lobby/quetes-chapitres.js : qtChapAide) mes points pour le chapitre en cours
function l7Aide(k, pts) {
  if (!l7On() || !k) return;
  const A = l7Lignes('aide', true)[l7Uid()] || {},
    p = (A.k === k ? A.p || 0 : 0) + pts;
  l7Ecrire('aide', { k, p, nom: l7Nom(), t: Date.now() });
}
// ceux du crew qui ont aidé le chapitre k (pour la page de fin)
function l7Aides(k) {
  const L = l7Lignes('aide', false),
    r = {};
  for (const u of Object.keys(L))
    if (L[u].k === k && L[u].p > 0) r[String(L[u].nom || 'Un pote').slice(0, 20)] = L[u].p;
  return r;
}
// chez le pote : un chapitre a fini chez le chef ; s'il a aidé, il reçoit le cadeau de fin
function l7AideRecu() {
  if (!l7Pote()) return;
  for (const k of Object.keys(L7.fini)) {
    delete L7.fini[k];
    const A = l7Lignes('aide', true)[l7Uid()];
    if (!A || +A.k !== +k || !(A.p > 0)) continue;
    const g = Object.assign({}, QT_T.chap.cadeau[k] || {});
    qtPayer(g, LB.x, LB.z);
    qtAnnonce(
      'Chapitre ' +
        k +
        ' fini chez ' +
        (typeof crewChefNom === 'function' ? crewChefNom() : 'le chef') +
        ' · tu as aidé : ' +
        qtGainTexte(g),
      'rec'
    );
    l7Ecrire('aide', { k: 0, p: 0, nom: l7Nom(), t: Date.now() });
    persist();
  }
}
// chez le pote : ce qu'il fait pour l'histoire part au chef. Rend vrai si c'est parti (l'étape n'avance pas chez lui)
function l7Geste(quoi, o) {
  if (!l7On() || !l7Pote()) return false;
  const C = qtChapPorteur(),
    bat = quoi === 'batir';
  if (!C && !bat) return false;
  const g = {
    id: Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
    quoi,
    o: o || {},
    nom: l7Nom(),
    t: Date.now()
  };
  if (C) Object.assign(g, { k: C.ch, e: C.e });
  // ma ligne garde mes derniers gestes (le chef peut en lire plusieurs d'un coup)
  const A = l7Lignes('geste', true)[l7Uid()],
    L = (A && Array.isArray(A.L) ? A.L : []).concat([g]).slice(-L7_T.gestes);
  l7Ecrire('geste', { L, nom: l7Nom() });
  if (!bat && quoi !== 'plus')
    qtAnnonce(
      'Envoyé au chef de l’île : ' +
        ({
          verse: 'ton versement',
          parle: 'tu lui as parlé',
          agir: 'c’est fait',
          expe: 'la grande expédition',
          boss: 'le gardien est vaincu'
        }[quoi] || quoi)
    );
  return true;
}
// (V26.2) chez le pote, l'histoire n'avance jamais toute seule : elle est au chef. Sinon il prenait de l'avance, et ce qu'il versait à l'étape d'après était perdu
const l7Mene = H => !(H && H.ch && l7On() && l7Pote());
// chez le pote : un de plus au compteur de l'étape (une braise trouvée : i, son numéro ; un dragon ; une expédition) part au chef
function l7Plus(H, i) {
  if (!l7Mene(H)) l7Geste('plus', i === undefined ? {} : { i });
}
// chez le pote (lobby/bientot.js : l3Batir) : bâtir ou améliorer chez le chef ; il a payé, le chantier part au chef
function l7Batir(k, l) {
  return l7Geste('batir', { b: k, l });
}
// chez le chef : chaque geste une fois (son id) ; ceux de l'histoire seulement pour l'étape en cours
function l7GestesApplique() {
  const G = l7Lignes('geste', false),
    vus = (qtS().ch.g7 = qtS().ch.g7 || {});
  for (const u of Object.keys(G)) {
    const L = Array.isArray(G[u].L) ? G[u].L : [],
      V = Array.isArray(vus[u]) ? vus[u] : (vus[u] = []);
    for (const g of L) {
      if (!g || !g.id || V.includes(g.id)) continue;
      V.push(g.id);
      if (V.length > 3 * L7_T.gestes) V.splice(0, V.length - 3 * L7_T.gestes);
      if (g.quoi === 'batir') {
        l7BatirChef(g);
        continue;
      }
      const C = qtChapPorteur(),
        E = C && qtEtape(C);
      if (!C || !E || C.ch !== g.k || C.e !== g.e) continue;
      if (g.quoi === 'verse' && E.t === 'contribuer') {
        const c = C.o.c || (C.o.c = { or: 0, az: 0, mb: 0 });
        for (const m of ['or', 'az', 'mb']) c[m] = (c[m] || 0) + Math.max(0, +(g.o && g.o[m]) || 0);
        const b = qtPrixEtape(E);
        qtAnnonce((g.nom || 'Un pote') + ' a versé pour ' + E.titre);
        if (['or', 'az', 'mb'].every(m => (c[m] || 0) >= b[m])) qtAvance(C);
      } else if (g.quoi === 'plus' && (E.t === 'trouver' || E.t === 'dragons' || E.t === 'expedition')) {
        if (E.t === 'trouver') {
          const q = qtChapPts(C, E)[+(g.o && g.o.i)];
          if (!q || q[2]) continue; // déjà ramassé
          q[2] = 1;
        }
        C.n = (C.n || 0) + 1;
        qtAnnonce((g.nom || 'Un pote') + ' · ' + E.titre + ' · ' + C.n + ' / ' + E.n);
        if (C.n >= E.n) qtAvance(C);
      } else if (
        (g.quoi === 'parle' && E.t === 'acteur') ||
        (g.quoi === 'agir' && E.t === 'agir') ||
        (g.quoi === 'expe' && E.t === 'expedition') ||
        (g.quoi === 'boss' && E.t === 'boss')
      ) {
        qtAnnonce((g.nom || 'Un pote') + ' · ' + E.titre);
        qtAvance(C);
      }
    }
  }
  persist();
}
// chez le chef : le chantier d'un pote (déjà payé par lui) démarre, s'il va bien au niveau suivant et qu'aucun chantier n'est en cours
function l7BatirChef(g) {
  const k = g.o && g.o.b,
    l = +(g.o && g.o.l) || 0;
  if (typeof l3B !== 'function' || !k || typeof l3Def !== 'function' || !l3Def(k)) return;
  const b = l3B(k);
  if (b.fin > 0 || b.l + 1 !== l) return;
  l3Pousse();
  b.fin = Date.now() + (save.dev ? 4000 : l3Duree(l));
  L3.sale = 1;
  qtAnnonce((g.nom || 'Un pote') + ' bâtit : ' + l3Def(k).n + (l > 1 ? ' (niveau ' + l + ')' : ''));
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE VOTE DE LA MAIRIE : le visiteur attend une réponse ; chacun vote (six/vote) ; au bout de 12 h, ou quand tous ont voté, la majorité décide (égalité, ou personne : le chef)
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l7Vote = () => l7On() && l7Membres() > 1;
// (lobby/quetes-choix.js : qtChoisir) mon vote ; rend vrai s'il est pris (le choix attend la fin du vote)
function l7Voter(ch) {
  if (!l7Vote()) return false;
  const v = qtS().c.v;
  if (!v || v.st !== 'attend') return false;
  l7Ecrire('vote', { id: v.id, t: v.t || 0, ch, nom: l7Nom() });
  qtAnnonce('Ton vote est pris : la Mairie décide dans ' + l7VoteReste() + ' (ou quand tout le crew a voté)');
  return true;
}
function l7Votes() {
  const v = qtS().c.v,
    L = l7Lignes('vote', true),
    r = { a: 0, b: 0, n: 0, moi: '' };
  if (!v) return r;
  for (const u of Object.keys(L)) {
    const x = L[u];
    if (x.id !== v.id || (x.t || 0) !== (v.t || 0) || (x.ch !== 'a' && x.ch !== 'b')) continue;
    r[x.ch]++;
    r.n++;
    if (u === l7Uid()) r.moi = x.ch;
  }
  return r;
}
const l7VoteFin = () => ((qtS().c.v && qtS().c.v.t) || Date.now()) + L7_T.vote.heures * 3.6e6;
function l7VoteReste() {
  const ms = Math.max(0, l7VoteFin() - Date.now()),
    h = Math.floor(ms / 3.6e6);
  return h >= 1 ? h + ' h' : Math.max(1, Math.ceil(ms / 6e4)) + ' min';
}
// chez le chef, deux fois par seconde : le vote est-il fini ?
function l7VoteTick() {
  if (!l7Chef() || !l7Vote()) return;
  const v = qtS().c.v;
  if (!v || v.st !== 'attend') return;
  const V = l7Votes();
  if (!V.n || (V.n < l7Membres() && Date.now() < l7VoteFin())) return;
  const ch = V.a > V.b ? 'a' : V.b > V.a ? 'b' : V.moi || 'a';
  L7.decide = 1;
  try {
    if (qtChoisir(ch))
      qtAnnonce('La Mairie a voté : ' + V.a + ' contre ' + V.b + (V.a === V.b ? ' · le chef tranche' : ''), 'rec');
  } finally {
    L7.decide = 0;
  }
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LA QUÊTE DE LA SEMAINE DE TOUS : chacun publie son compte (six/sem) ; les paliers se comptent sur le total ; ceux qui ont aidé reçoivent
// ---------------------------------------------------------------------------------------------------------------------------------------------
function qsSemCrew() {
  if (!l7On()) return;
  const { s, w } = qsSem();
  l7Ecrire('sem', { w, n: s.n, nom: l7Nom() });
}
function l7SemTotal() {
  const { s, w } = qsSem(),
    L = l7Lignes('sem', false);
  let n = s.n;
  for (const u of Object.keys(L)) if (L[u].w === w) n += Math.max(0, +L[u].n || 0);
  return n;
}
function l7SemRecu() {
  if (typeof qsSem !== 'function' || !qsOn()) return;
  const { s, w } = qsSem(),
    L = l7Lignes('sem', false);
  for (const u of Object.keys(L))
    if (L[u].w === w && L[u].n > 0) s.aide[String(L[u].nom || 'Un pote').slice(0, 20)] = L[u].n;
  if (s.n > 0) qsSemPaliers(l7SemTotal()); // seulement ceux qui ont aidé
}
function qsSemCrewTick(now) {
  if (!l7On()) return;
  l7IlePublie(now);
  l7VoteTick();
  l7GardTick(now);
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE COFFRE PARTAGÉ : six/coffre/<uid> = ce que j'ai mis moins ce que j'ai pris ; le coffre, c'est la somme
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l7CoffreTotal(m) {
  const L = l7Lignes('coffre', true);
  let n = 0;
  for (const u of Object.keys(L)) n += +L[u][m] || 0;
  return Math.max(0, n);
}
// (lobby/batis.js : l6Coffre) rend vrai si le coffre du crew a fait le geste
function l6CrewCoffre(m, sens) {
  if (!l7On() || l7Membres() < 2) return false;
  const moi = Object.assign({ or: 0, az: 0, mb: 0 }, l7Lignes('coffre', true)[l7Uid()] || {}),
    pas = L6_T.coffre.pas[m],
    tot = l7CoffreTotal(m);
  if (sens > 0) {
    const n = Math.min(pas, matStock(m), l6CoffreMax(m) - tot);
    if (n <= 0) return false;
    const dev = save.dev;
    save.dev = false;
    let ok = false;
    try {
      ok = l6Payer({ [m]: n }, 'le Coffre du crew');
    } finally {
      save.dev = dev;
    }
    if (!ok) return false;
    moi[m] += n;
  } else {
    const n = Math.min(pas, tot);
    if (n <= 0) return false;
    moi[m] -= n;
    if (m === 'or')
      save.gold += n; // dans ma bourse (pas dans la caisse du crew)
    else matGagner({ [m]: n });
  }
  moi.nom = l7Nom();
  l7Ecrire('coffre', moi);
  persist();
  return true;
}
const l7CoffreCrew = () => l7On() && l7Membres() > 1;
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'ARÈNE : des duels contre les potes (leur façon de jouer : leurs coups publiés) et le classement de la semaine
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l7Arene() {
  const w = typeof l6Sem === 'function' ? l6Sem() : 0,
    A = l7Lignes('arene', true)[l7Uid()] || {};
  return A.w === w
    ? Object.assign({ g: 0, p: 0, c: { attaque: 0, parade: 0, feinte: 0 } }, A)
    : { w, g: 0, p: 0, c: { attaque: 0, parade: 0, feinte: 0 } };
}
// les potes à défier : ceux du crew qui ont publié une ligne d'arène
const l7Potes = () => {
  const L = l7Lignes('arene', false);
  return Object.keys(L).map(u => ({ u, nom: String(L[u].nom || 'Un pote').slice(0, 20), c: L[u].c || {} }));
};
function l7DuelPote(u) {
  const P = l7Potes().find(p => p.u === u);
  if (!P || !l6On() || (L6.duel && !L6.duel.fin)) return false;
  const why = l6DuelPourquoi(null);
  if (why) {
    toast(why);
    return false;
  }
  const s = l6S();
  if (s.duels.j !== l6Jour()) s.duels = { j: l6Jour(), n: 0 };
  s.duels.n++;
  L6.duel = { e: null, u, nom: P.nom, c: P.c, m: [], moi: 0, lui: 0, fin: 0 };
  return l6Fin(0);
}
// le coup d'un pote : tiré selon les coups qu'il joue le plus
function l7CoupPote(D, rnd) {
  const c = D.c || {},
    t = L6_COUPS.reduce((a, k) => a + 1 + (+c[k] || 0), 0);
  let x = (rnd || Math.random)() * t;
  for (const k of L6_COUPS) if ((x -= 1 + (+c[k] || 0)) < 0) return k;
  return L6_COUPS[0];
}
// (lobby/batis.js : l6DuelCoup) un duel fini : mes coups et mes victoires contre les potes, publiés
function l6CrewDuel(D, gagne) {
  if (!l7On()) return;
  const A = l7Arene();
  for (const m of (D && D.m) || []) A.c[m[0]] = (A.c[m[0]] || 0) + 1;
  if (D && D.u) {
    A.p++;
    if (gagne > 0) A.g++;
  }
  A.nom = l7Nom();
  l7Ecrire('arene', A);
}
function l7Classement() {
  const w = typeof l6Sem === 'function' ? l6Sem() : 0,
    L = l7Lignes('arene', true);
  return Object.keys(L)
    .filter(u => L[u].w === w)
    .map(u => ({ u, nom: String(L[u].nom || 'Un pote').slice(0, 20), g: +L[u].g || 0, p: +L[u].p || 0 }))
    .sort((a, b) => b.g - a.g || a.p - b.p);
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE GARDIEN À PLUSIEURS : six/gard/<uid> = { f: le combat (son heure), d: mes dégâts, t }. Ceux qui sont dans le même combat comptent ; leurs dégâts s'ajoutent
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l7GardAutres() {
  const L = l7Lignes('gard', false),
    now = Date.now();
  return Object.keys(L).filter(u => L[u].t && now - L[u].t < L7_T.gard.frais * 1000);
}
const lcCrewJoueurs = () => (l7On() ? l7GardAutres().length : 0);
function lcCrewDebut() {
  if (!l7On()) return;
  L7.gard = { d: 0, t: 0, autres: 0, vu: {} };
  l7Ecrire('gard', { d: 0, t: Date.now(), nom: l7Nom() });
}
function lcCrewCoup(d) {
  if (l7On()) L7.gard.d += d;
}
function lcCrewFin(gagne) {
  if (!l7On()) return;
  l7Ecrire('gard', { d: 0, t: 0, nom: l7Nom() });
  if (gagne && l7Pote() && LC.mode === 'histoire') l7Geste('boss');
}
// les dégâts des autres arrivent ; les miens partent toutes les 2 s
function l7GardTick(now) {
  if (!LC.on || !l7On()) return;
  const L = l7Lignes('gard', false);
  for (const u of l7GardAutres()) {
    const d = +L[u].d || 0,
      avant = L7.gard.vu[u] || 0;
    if (d > avant) {
      LC.vie = Math.max(0, LC.vie - (d - avant));
      L7.gard.vu[u] = d;
    }
  }
  if (now - (L7.gard.t || 0) > 2000) {
    L7.gard.t = now;
    l7Ecrire('gard', { d: Math.round(L7.gard.d), t: Date.now(), nom: l7Nom() });
  }
  if (typeof lcPhase === 'function' && LC.on) lcPhase();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE DEV du lot D : l'interrupteur, un pote pour essayer (des lignes d'un faux pote dans six, sans serveur)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function ldDevHtml(B) {
  if (!vieIci() || !vieOn()) return '';
  const on = vieOpts().ld !== 0;
  let h = B(
    'ld:ld',
    'Lot D · tout compte pour le crew : ' +
      (on ? 'oui' : 'non') +
      (on && !l7Code() ? ' (hors ligne : rien ne part)' : ''),
    on
  );
  if (on)
    h +=
      B(
        'ld:etat',
        '· Le crew : ' + l7Membres() + ' membre(s), ' + Object.keys(L7.v || {}).length + ' sorte(s) sur le serveur'
      ) + B('ld:vote', '· Vote de la Mairie : finir maintenant');
  return h;
}
function ldDev(a) {
  if (typeof a !== 'string' || !a.startsWith('ld:')) return false;
  if (a === 'ld:ld') vieOptPose('ld', vieOpts().ld !== 0 ? 0 : 1);
  else if (a === 'ld:vote' && qtS().c.v) {
    qtS().c.v.t = Date.now() - L7_T.vote.heures * 3.6e6 - 1;
    l7VoteTick();
  }
  persist();
  return true;
}
// (lobby/batis-panneaux.js : l6CorpsDuel) les potes à défier, le classement de la semaine
function l7DuelHtml() {
  if (!l7On()) return '';
  let h = '';
  for (const P of l7Potes()) {
    const why = l6DuelPourquoi(null);
    h += bpRow('p' + P.u, lpEsc(P.nom), lpEsc(why || 'un pote du crew'), bpBtn('p:' + P.u, 'DÉFIER', !!why, 'or'));
  }
  const C = l7Classement();
  if (C.length)
    h += bpRow(
      'cl',
      'Classement de la semaine',
      C.map((x, i) => i + 1 + '. ' + lpEsc(x.nom) + ' · ' + x.g + ' gagné' + (x.g > 1 ? 's' : '')).join(' — ')
    );
  return h;
}
