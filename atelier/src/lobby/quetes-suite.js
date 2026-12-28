// [lobby/quetes-suite.js] LOT A « la suite des quêtes » (commande LOBBY_FINAL du 14/12, V22.23) : le moteur. Sur l'île d'essai, derrière l'interrupteur DEV du lot A (localStorage « ile5-livre », clé la).
// S'appuie sur le lot 2 (lobby/quetes*.js : mêmes porteurs d'étapes, même journal) ; les crochets sont posés là-bas, gardés par typeof.
// A1 · chapitre 3 « La voile perdue » : l'épave de Zéphyr, les planches, la coque, la voile ; le bateau vient de là (qsSansBateau, qsVoile) et la première expédition part avec Zéphyr.
// A2 · chapitre 4 « Le secret de la Forge » : chaque expédition rentrée rapporte un morceau de Cœur-de-Braise ; à la fin, l'arme de Braise au plus haut.
// A3 · les quêtes des compagnons (QS_COMP) : une par palier d'amitié. A4 · la quête de la semaine (QS_SEM), qui change le lundi à 0 h, heure de Paris.
// Sauvegarde : rien de nouveau en haut de save ; dans save.qt : cp (les quêtes des compagnons), sem (la semaine) ; dans save.l5 : voile, prem (la première expédition à lancer).
const QS = { t: 0, nuit: 0, semDev: 0, cine3: 0 };
Object.assign(QT_T.chap.cadeau, QS_T.cadeau);
const qsOn = () => typeof qtOn === 'function' && qtOn() && vieOpts().la !== 0;
const qsTx = t =>
  String(t || '')
    .replace(/\{moi\}/g, viePseudo())
    .replace(/\{e\}/g, '');
function qsS() {
  const s = qtS();
  if (!s.cp || typeof s.cp !== 'object' || Array.isArray(s.cp)) s.cp = {};
  if (!s.sem || typeof s.sem !== 'object' || Array.isArray(s.sem)) s.sem = {};
  return s;
}
const qsNuit = () => !!QS.nuit || (typeof RN === 'object' && RN && RN.A && RN.A.nuit > 0.5);
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES CHAPITRES 3 ET 4
// ---------------------------------------------------------------------------------------------------------------------------------------------
const qsBati = k => typeof l3Site === 'function' && typeof l3Bati === 'function' && !!l3Site(k) && l3Bati(k);
function qsChapSi(si) {
  if (!qsOn()) return false;
  if (qtSans()) return true; // (V26.4) pas de Port ni de Forge sur cette île : l'histoire continue sans
  if (si === 'port') return typeof l5Bati === 'function' && l5Bati();
  if (si === 'forge') return qsBati('forge');
  if (si === 'colisee') return qsBati('colisee');
  return true;
}
// l'endroit d'un chapitre (lobby/quetes-chapitres.js : qtChapLieu le garde) : l'épave au bord de l'île près du Port, le devant de la Forge, du Colisée
function qsLieuChap(k) {
  if (k === 'epave') {
    const S = typeof l3Site === 'function' ? l3Site('port') : null,
      a0 = S ? Math.atan2(S.x, S.z) : 0;
    for (const da of [0.11, -0.11, 0.16, -0.16, 0.22, -0.22, 0.3, -0.3])
      for (const dr of [16, 22, 28, 36]) {
        const a = a0 + da * (QS_T.ch3.epave / 34),
          x = Math.sin(a) * (RI - dr),
          z = Math.cos(a) * (RI - dr);
        if (qtLibre(x, z, 6)) return { x, z };
      }
    return { x: Math.sin(a0 + 0.12) * (RI - 20), z: Math.cos(a0 + 0.12) * (RI - 20) };
  }
  if (k === 'forge' || k === 'colisee') {
    const S = typeof l3Site === 'function' ? l3Site(k) : null;
    if (!S && k === 'colisee') return lcLieu('belvedere');
    if (!S) {
      // (V26.4) pas de Forge : le vieux foyer de Braise, à l'écart du Hall
      const c = qtChapLieu('brasero'),
        a0 = Math.atan2(c.x, c.z);
      for (const r of [24, 30, 36, 18])
        for (let i = 0; i < 12; i++) {
          const x = c.x + Math.sin(a0 + i * 0.5236) * r,
            z = c.z + Math.cos(a0 + i * 0.5236) * r;
          if (qtLibre(x, z, 5)) return { x, z };
        }
      return { x: 0, z: 30 };
    }
    const p = lmMonde(S, 0, k === 'forge' ? 9 : S.rc * 0.62 + 6);
    return { x: p[0], z: p[1] };
  }
  return typeof lcLieu === 'function' ? lcLieu(k) : null; // (lot C) le grand bateau au quai, le belvédère
}
// le chapitre est fini (lobby/quetes-chapitres.js : qtChapFini) : ce qu'il donne en plus ; rend la phrase de l'annonce
function qsChapFin(k, der) {
  if (k === 3 && typeof l5S === 'function') {
    const s = l5S();
    s.voile = 'zephyr'; // le bateau prend la voile de Zéphyr (bleu ciel, emblème du vent)
    s.prem = 1; // la première expédition part avec Zéphyr, quand le bateau est au quai
    QS.cine3 = performance.now();
    if (qtSans()) {
      der.plus = 'le bateau de Zéphyr reprend le ciel';
      return 'Le bateau s’envole';
    }
    der.plus = 'le bateau de Zéphyr rejoint le quai · la première expédition part avec lui';
    return 'Le bateau rejoint le quai';
  }
  if (k === 4 && typeof l4C === 'function') {
    const c = l4C('feu');
    c.a = Math.max(c.a, L4_T.comp.nivMax); // Braise gagne son plus haut niveau d'arme
    qsS().ch.cdb = Date.now();
    der.plus =
      'Cœur-de-Braise veille ' +
      (qtSans() ? 'près du foyer' : 'au-dessus de l’enclume') +
      ' · l’arme de Braise passe au niveau ' +
      L4_T.comp.nivMax;
    return 'Cœur-de-Braise est reforgée';
  }
  if (k === 5 && typeof lcChapFin === 'function') {
    der.plus = lcChapFin();
    return qtSans() ? 'Le ciel est libre' : 'Le Colisée des boss s’ouvre';
  }
  return '';
}
// pas encore de bateau : le chapitre 3 le donne. Un bateau déjà là (une expédition faite, en cours) n'est jamais enlevé
function qsSansBateau() {
  if (!qsOn() || typeof l5S !== 'function') return false;
  const s = l5S(),
    cine = QS.cine3 && performance.now() - QS.cine3 < QS_T.ch3.vol * 1000;
  if (cine) return true;
  if (qsS().ch.fini[3] || s.voile || s.nb > 0 || s.ex || s.ex2) return false;
  return true;
}
const qsVoile = () => (typeof l5S === 'function' && l5S().voile === 'zephyr' ? 'zephyr' : '');
// pendant son chapitre, le compagnon joue son rôle ailleurs (Zéphyr à l'épave, Braise à la Forge)
function qsCache(e) {
  if (!qsOn()) return false;
  const k = qsS().ch.k;
  return (k === 3 && e === 'vent') || (k === 4 && e === 'feu');
}
// la première expédition, avec Zéphyr, quand le bateau est arrivé au quai
function qsPremiere() {
  const s = l5S();
  if (!s.prem || qsSansBateau() || !l5Bati()) return;
  delete s.prem;
  const T = QS_T.ch3.premiere,
    k = l5Libre();
  if (!k || l5Absent('vent')) return persist();
  const now = Date.now();
  s[k] = {
    i: T.ilot,
    e: 'vent',
    d: T.d,
    dep: now,
    fin: now + l5Duree(T.d),
    b: l5Tirer(T.ilot, 'vent', T.d),
    el: l5Lien(T.ilot, 'vent'),
    vu: 0
  };
  s.nb++;
  toast('⛵ Première expédition : Zéphyr largue les amarres vers ' + l5Ilot(T.ilot).n, { marque: 'rec' });
  toastT = 3.6;
  SND.play('pure');
  L5.sale = 1;
  persist();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES QUÊTES DES COMPAGNONS (A3)
// ---------------------------------------------------------------------------------------------------------------------------------------------
// l'état d'un compagnon : { f: quêtes finies (0 à 4), on: 1 = la quête f est en cours, e, n, o, u, c }
function qsCp(e) {
  const s = qsS().cp;
  let c = s[e];
  if (!c || typeof c !== 'object') c = s[e] = {};
  if (!Number.isInteger(c.f) || c.f < 0) c.f = 0;
  if (!c.o || typeof c.o !== 'object') c.o = {};
  c.c = e;
  c.u = 'c' + e;
  return c;
}
const qsDefC = (e, i) => (QS_COMP[e] || [])[i] || null;
// pourquoi la quête i de e n'est pas ouverte ('' : elle peut s'ouvrir)
function qsCompPourquoi(e, i) {
  const D = qsDefC(e, i);
  if (!D) return 'Toutes ses quêtes sont finies';
  if (typeof l4CompLa !== 'function' || !l4CompLa(e)) return l4CompPourquoi(e) || 'Pas encore là';
  if (l4Palier(e).p < i + 1) return 'Au palier « ' + L4_AMITIE[i + 1].toLowerCase() + ' »';
  for (const k of D.il || []) if (!qsLieuLa(e, k)) return 'Il faut ' + qsLieuNom(e, k);
  if (D.si === 'ch4' && !qsS().ch.fini[4]) return 'Après le chapitre 4 de l’histoire';
  return '';
}
function qsPorteurs() {
  if (!qsOn() || typeof l4On !== 'function' || !l4On()) return [];
  const L = [];
  for (const e of L4_COMPS) {
    const c = qsCp(e),
      D = c.on && qsDefC(e, c.f);
    if (D) L.push(qtLie(c, D));
  }
  return L;
}
// une quête s'ouvre : au palier d'amitié, compagnon là, lieux prêts
function qsOuvrir() {
  for (const e of L4_COMPS) {
    const c = qsCp(e);
    if (c.on || c.f >= 4 || qsCompPourquoi(e, c.f)) continue;
    const D = qsDefC(e, c.f);
    c.on = 1;
    c.e = c.n = 0;
    c.o = {};
    c.t = Date.now();
    qtLie(c, D);
    qtEtapeDebut(c, qtEtape(c));
    qtAnnonce('Quête de ' + l4CompNom(e) + ' · ' + D.n, 'new');
    if (PM.act[e]) pmDire(e, qsTx(D.dit), performance.now());
    persist();
    qtSync();
  }
}
function qsFinir(H) {
  const e = H.c,
    D = H.D,
    c = qsCp(e);
  if (!c.on || c.f >= 4) return; // déjà finie (un porteur gardé d'avant ne la refinit pas)
  c.on = 0;
  c.f++;
  c.e = c.n = 0;
  c.o = {};
  l4AmitiePlus(e, QS_T.comp.amitie);
  let plus = '';
  if (D.tenue) {
    const T = l4TenueAmi(e);
    if (T && !l4S().recu.includes(T.id)) {
      l4S().recu.push(T.id);
      plus = ' · ' + (l4Elle(e) ? 'elle' : 'il') + ' t’offre sa tenue : ' + T.n;
    }
  }
  if (D.souvenir) plus = ' · un souvenir se voit à ' + L4_COMP[e].batN;
  if (PM.act[e]) pmDire(e, qsTx(D.merci), performance.now());
  qtAnnonce('Quête de ' + l4CompNom(e) + ' finie · ' + D.n + ' · +' + QS_T.comp.amitie + ' amitié' + plus, 'rec');
  SND.play('win');
  L4.sale = 1;
  persist();
  if (typeof lobSync === 'function') lobSync();
  qtSync();
}
// les lieux des quêtes de compagnons : { x, z } ou null
function qsLieu(e, k) {
  const site = id => {
    const S = typeof l3Site === 'function' ? l3Site(id) : null;
    if (!S) return null;
    const p = lmMonde(S, 0, Math.min(S.rc * 0.5 + 4, 12));
    return { x: p[0], z: p[1] };
  };
  if (k === 'bat') {
    const b = L4_COMP[e].bat;
    if (b === 'mine') {
      const B = qtBat('mine');
      if (!B) return null;
      const p = yaPorte(B);
      return { x: p[0], z: p[1] };
    }
    if (b === 'port') return qsLieu(e, 'quai');
    return site(b);
  }
  if (k === 'quai') {
    if (typeof l5Poste === 'function' && typeof l5Bati === 'function' && l5Bati()) {
      const p = l5Poste();
      if (p) return { x: p.x, z: p.z };
    }
    return site('port');
  }
  if (k === 'statue') {
    if (typeof PM === 'object' && PM.st) return { x: PM.st.x, z: PM.st.z };
    const B = qtBat('hall');
    return B ? { x: B.x, z: B.z + rOf(B) + 6 } : null;
  }
  if (k === 'toit') {
    const B = qtBat('mairie') || qtBat('hall');
    return B ? { x: B.x, z: B.z, R: rOf(B) + 5 } : null;
  }
  if (k === 'cascade' || k === 'clairiere') {
    const C =
      typeof PLANG_COINS !== 'undefined' && PLANG_COINS.find(c => c[3] === (k === 'cascade' ? 'cascade' : 'arbre'));
    if (C && Math.hypot(C[1], C[2]) < RI) return { x: C[1] * 0.92, z: C[2] * 0.92 };
    const a = k === 'cascade' ? 2.6 : -1.3;
    return { x: Math.sin(a) * (RI - 18), z: Math.cos(a) * (RI - 18) };
  }
  if (k === 'village' || k === 'ile') {
    const P = vieFeteLieu();
    return { x: P.x, z: P.z };
  }
  if (k === 'mine') {
    const B = qtBat('mine');
    return B ? { x: B.x, z: B.z } : null;
  }
  return site(k);
}
const qsLieuLa = (e, k) => {
  if (k === 'port') return typeof l5Bati === 'function' && l5Bati();
  if (k === 'bat') return typeof l4BatNiv === 'function' && l4BatNiv(e) >= 1;
  if (['forge', 'bains', 'biblio', 'serre'].includes(k)) return qsBati(k);
  return !!qsLieu(e, k);
};
const qsLieuNom = (e, k) =>
  k === 'bat'
    ? L4_COMP[e].batN
    : k === 'port'
      ? 'le Port des nuages'
      : (typeof l3Def === 'function' && l3Def(k) && l3Def(k).le + l3Def(k).n) || k;
// les objets à chercher d'une étape « trouver » d'un compagnon : semés autour de leur lieu, sur un sol libre
function qsSemer(H, E) {
  const c = qsLieu(H.c, E.lieu || 'bat') || { x: LB.x, z: LB.z },
    T = QS_T.comp.perdus,
    k = E.lieu === 'ile' ? 3.2 : E.orage ? 0.45 : 1,
    pts = [];
  for (let i = 0; i < E.n; i++) {
    let p = null;
    for (let j = 0; j < 50 && !p; j++) {
      const a = Math.random() * 6.2832,
        r = (T[0] + Math.random() * (T[1] - T[0])) * (j < 30 ? k : k * 0.5),
        x = c.x + Math.sin(a) * r,
        z = c.z + Math.cos(a) * r;
      if (Math.hypot(x, z) < RI - 8 && pnjFree(x, z) && !pts.some(q => Math.hypot(q[0] - x, q[1] - z) < 8))
        p = [Math.round(x * 10) / 10, Math.round(z * 10) / 10, 0];
    }
    pts.push(p || [Math.round((c.x + 5 + i * 3) * 10) / 10, Math.round((c.z + 5) * 10) / 10, 0]);
  }
  return pts;
}
// les étapes qu'on regarde deux fois par seconde (lobby/quetes.js : qtEtapeVue appelle ceci pour ce qu'il ne connaît pas)
function qsEtapeVue(H, E, pas) {
  if (!H.c) return false;
  const e = H.c,
    A = typeof PM === 'object' ? PM.act[e] : null;
  if (E.t === 'lieu') {
    const L = qsLieu(e, E.lieu);
    if (!L || !LB.on || qtDist(L.x, L.z) > (L.R || QS_T.comp.pres)) return false;
    if (E.dit) {
      if (A) pmDire(e, qsTx(E.dit), performance.now());
      else qtAnnonce(l4CompNom(e) + ' : « ' + qsTx(E.dit) + ' »');
    }
    return true;
  }
  if (E.t === 'avec') {
    const L = qsLieu(e, E.lieu);
    if (!L || !LB.on || !l4Equipe().includes(e) || (E.nuit && !qsNuit())) return false;
    if (qtDist(L.x, L.z) < QS_T.comp.pres + 3) {
      H.n = (H.n || 0) + pas;
      if (!H.o.dit && A) {
        H.o.dit = 1;
        pmDire(e, E.nuit ? 'Chut… tu l’entends ?' : 'C’est ici. Reste un peu avec moi.', performance.now());
      }
    }
    return H.n >= E.s;
  }
  if (E.t === 'rendre') return !!A && A.g.visible && qtDist(A.x, A.z) < QS_T.comp.parle;
  return false;
}
// lui parler (lobby/perso-monde.js : l4Act) : apporter ce qu'il demande, lui rendre la quête. Rend true si sa quête a avancé
function qsParler(e) {
  if (!qsOn()) return false;
  const c = qsCp(e);
  if (!c.on) return false;
  const H = qtLie(c, qsDefC(e, c.f)),
    E = qtEtape(H);
  if (!E) return false;
  if (E.t === 'rendre') {
    qtAvance(H);
    return true;
  }
  if (E.t === 'donner') {
    const P = qtPrixEtape(E);
    if (!matPeut(P)) {
      pmDire(e, 'Il me manque encore ' + matPourquoi(P).replace('Il manque ', '') + '.', performance.now());
      return true;
    }
    if (!matPayer(P, l4CompNom(e))) return false;
    SND.play('place');
    pmDire(e, 'Merci, ' + viePseudo() + ' !', performance.now());
    qtAvance(H);
    if (typeof lobSync === 'function') lobSync();
    return true;
  }
  return false;
}
// une partie finie (lobby/perso.js : l4Partie) : les étapes « des parties avec lui »
function qsPartie(win, eq) {
  if (!qsOn()) return;
  for (const H of qsPorteurs()) {
    const E = qtEtape(H);
    if (!E || E.t !== 'partieAvec' || !eq.includes(H.c) || (E.gagne && !win)) continue;
    H.n = (H.n || 0) + 1;
    if (H.n >= (E.n || 1)) qtAvance(H);
    else qtAnnonce(qtTitre(H) + ' · ' + H.n + ' / ' + E.n);
  }
}
// une expédition rentrée (lobby/expe.js : l5Decharger) : la semaine, un morceau de Cœur-de-Braise, une trouvaille de quête
function qsExpe(x, dits) {
  if (!qsOn()) return;
  qsSemFait('expe');
  const C = qtChapPorteur(),
    E = C && qtEtape(C);
  if (C && C.ch === 4 && E && E.t === 'expedition') {
    const m = QS_T.ch4.morceaux[Math.min(2, C.n || 0)];
    C.n = (C.n || 0) + 1;
    qtChapAide(2);
    if (typeof l7Plus === 'function') l7Plus(C);
    dits.push('un morceau de Cœur-de-Braise : ' + m);
    qtAnnonce('Chapitre 4 · ' + l4CompNom(x.e) + ' rapporte ' + m + ' de Cœur-de-Braise · ' + C.n + ' / 3', 'rec');
    if (C.n >= E.n) qtAvance(C);
  }
  if (C && C.ch === 5 && typeof lcExpe === 'function' && lcExpe(x)) dits.push('la grande expédition du crew');
  for (const H of qsPorteurs()) {
    const F = qtEtape(H);
    if (!F || F.t !== 'expedition') continue;
    if (F.d && x.d !== F.d) continue;
    if (F.nuit && x.d !== 'nuit') continue;
    if (F.ilot === 'loin' && x.i < Math.max(0, l5Niv() - 1)) continue;
    H.n = (H.n || 0) + 1;
    if (F.quoi) dits.push(F.quoi + ' pour ' + l4CompNom(H.c));
    if (H.n >= (F.n || 1)) qtAvance(H);
  }
  persist();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LA QUÊTE DE LA SEMAINE (A4) : le lundi à 0 h, heure de Paris. Ici, elle ne compte que moi (le crew : lot D)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function qsSemId(now) {
  const t = (now || Date.now()) + QS.semDev * 7 * 864e5;
  try {
    const P = {};
    for (const q of new Intl.DateTimeFormat('en-US', {
      timeZone: QS_T.sem.tz,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      weekday: 'short'
    }).formatToParts(new Date(t)))
      P[q.type] = q.value;
    const j = Date.UTC(+P.year, +P.month - 1, +P.day) / 864e5,
      wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(P.weekday);
    return Math.round(j - Math.max(0, wd));
  } catch (_) {
    const j = Math.floor(t / 864e5);
    return j - ((j + 3) % 7);
  }
}
// la quête de cette semaine (la même pour tout le crew : elle ne dépend que de la semaine)
const qsSemDef = w => QS_SEM[(((w * 5 + 3) % QS_SEM.length) + QS_SEM.length) % QS_SEM.length];
function qsSem() {
  const s = qsS().sem,
    w = qsSemId();
  if (s.w !== w) {
    s.w = w;
    s.n = 0;
    s.pal = 0;
    s.aide = {};
  }
  if (!s.aide || typeof s.aide !== 'object') s.aide = {};
  return { s, D: qsSemDef(w), w };
}
// les jours qui restent avant lundi 0 h (aujourd'hui compris)
function qsSemJours() {
  const w = qsSemId();
  let j = 0;
  while (j < 8 && qsSemId(Date.now() + (j + 1) * 864e5) === w) j++;
  return j + 1;
}
function qsSemFait(t, n) {
  if (!qsOn()) return;
  const { s, D } = qsSem();
  if (D.quoi !== t) return;
  const moi = viePseudo();
  s.n += n || 1;
  s.aide[moi] = (s.aide[moi] || 0) + (n || 1);
  if (typeof qsSemCrew === 'function') qsSemCrew(n || 1); // (lot D) compte aussi pour le crew
  qsSemPaliers();
  persist();
}
// les paliers atteints : la récompense de chacun, une fois
function qsSemPaliers(total) {
  const { s, D } = qsSem(),
    n = Math.max(s.n, total || 0);
  while (s.pal < 3 && n >= D.p[s.pal]) {
    const g = D.r[s.pal];
    qtPayer(g);
    qtAnnonce('Quête de la semaine · ' + D.n + ' · palier ' + QS_PAL[s.pal] + ' ! ' + qtGainTexte(g), 'rec');
    SND.play('win');
    s.pal++;
  }
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE JOURNAL (lobby/quetes-journal.js) : la semaine en haut, les compagnons en bas ; et la fiche d'un compagnon (lobby/perso-panneaux.js)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function qsLignes(ou) {
  if (!qsOn()) return [];
  if (ou === 'haut') {
    const { s, D } = qsSem(),
      p = s.pal < 3 ? D.p[s.pal] : D.p[2];
    return [
      {
        id: 'semaine',
        nom: 'Semaine',
        titre: D.n + (s.pal ? ' · ' + QS_PAL[s.pal - 1] : ''),
        sous: Math.min(s.n, p) + ' / ' + p + ' · encore ' + qsSemJours() + ' j',
        amel: s.pal < 3
      }
    ];
  }
  const L = qsPorteurs();
  return [
    {
      id: 'compagnons',
      nom: 'Compagnons',
      titre: L.length ? L.length + ' en cours' : 'Rien pour l’instant',
      sous: L.length
        ? qtTitre(L[0]) + ' : ' + qtEtapeTexte(L[0], qtEtape(L[0]))
        : 'une quête s’ouvre à chaque palier d’amitié',
      grise: !L.length
    }
  ];
}
function qsPages() {
  if (!qsOn()) return {};
  return {
    semaine: { titre: 'La quête de la semaine', largeur: 720, corps: qsCorpsSemaine, action: null },
    compagnons: { titre: 'Les quêtes des compagnons', largeur: 720, corps: qsCorpsComp, action: qsActionComp }
  };
}
function qsCorpsSemaine(d) {
  const { s, D } = qsSem(),
    max = D.p[2];
  d.className += ' bp-page qt-page pm-defile';
  let h =
    `<h3 class="qt-h">${qjEsc(D.n)}</h3><p class="pm-info">${qjEsc(D.s)} Elle change lundi à 0 h (heure de Paris) : encore ${qsSemJours()} jour${qsSemJours() > 1 ? 's' : ''}.</p>` +
    `<div class="l4-jauge" style="--c:#e6b030"><i style="width:${Math.min(100, (s.n / max) * 100).toFixed(1)}%"></i>` +
    D.p
      .map((v, i) => `<span style="left:${((v / max) * 100).toFixed(1)}%" class="${s.pal > i ? 'ok' : ''}"></span>`)
      .join('') +
    '</div>' +
    `<p class="l4-sous"><b>${s.n}</b> · ${s.pal < 3 ? 'encore ' + (D.p[s.pal] - s.n) + ' pour le palier ' + QS_PAL[s.pal] : 'les trois paliers sont atteints !'}</p>`;
  h += D.p
    .map((v, i) =>
      vieLigne(
        'Palier ' + QS_PAL[i] + ' · ' + v,
        qjEsc(qtGainTexte(D.r[i])),
        `<b class="qt-etat ${s.pal > i ? 'ok' : ''}">${s.pal > i ? '✓' : '·'}</b>`
      )
    )
    .join('');
  d.innerHTML = h + qjAide(s.aide);
}
function qsCorpsComp(d) {
  d.className += ' bp-page qt-page pm-defile';
  let h = '';
  for (const e of L4_COMPS) {
    const c = qsCp(e),
      D = qsDefC(e, c.f);
    if (c.on && D) {
      const H = qtLie(c, D);
      h +=
        `<h3 class="qt-h" style="color:${hc(e)}">${qjEsc(l4CompNom(e))} · ${qjEsc(D.n)}</h3><p class="pm-info">« ${qjEsc(qsTx(D.dit))} »</p>` +
        qjEtapes(H, false);
    } else
      h += vieLigne(
        qjEsc(l4CompNom(e)) + ' · ' + c.f + ' / 4',
        qjEsc(c.f >= 4 ? 'Toutes ses quêtes sont finies.' : (D ? D.n + ' · ' : '') + qsCompPourquoi(e, c.f)),
        `<b class="qt-etat ${c.f >= 4 ? 'ok' : ''}">${c.f >= 4 ? '✓' : '🔒'}</b>`,
        'qt-ferme'
      );
  }
  d.innerHTML = h;
}
function qsActionComp() {
  const H = qsPorteurs()[0],
    E = H && qtEtape(H),
    c = E && qsCible(H, E);
  return c ? { texte: 'Y ALLER', sous: c.nom ? 'vers ' + c.nom : '', fait: () => qjAller(c) } : null;
}
// dans sa fiche (onglet amitié) : ses quêtes, et les phrases de son histoire
function qsAmiHtml(e) {
  if (!qsOn()) return '';
  const c = qsCp(e);
  return (
    '<div class="qt-chaps">' +
    QS_COMP[e]
      .map((D, i) =>
        vieLigne(
          'Quête ' + (i + 1) + ' · ' + qjEsc(D.n),
          qjEsc(
            i < c.f
              ? D.phrase
              : i === c.f && c.on
                ? 'En cours : ' + qtEtapeTexte(qtLie(c, D), qtEtape(c))
                : 'S’ouvre au palier « ' + L4_AMITIE[i + 1].toLowerCase() + ' »'
          ),
          `<b class="qt-etat ${i < c.f ? 'ok' : i === c.f && c.on ? 'ici' : ''}">${i < c.f ? '✓' : i === c.f && c.on ? 'en cours' : '🔒'}</b>`
        )
      )
      .join('') +
    '</div>'
  );
}
// où aller pour l'étape en cours (« Y aller ») : chapitres 3 et 4, quêtes des compagnons
function qsCible(H, E) {
  const pt = () => {
    const pts = (H.ch ? qtChapPts(H, E) : H.o.pts) || [];
    let best = null;
    pts.forEach((q, i) => {
      if (q[2] || (E.piste && i !== (H.n || 0))) return;
      if (!best || qtDist(q[0], q[1]) < qtDist(best.x, best.z))
        best = { x: q[0], z: q[1], nom: E.quoi || 'ce qu’il faut trouver' };
    });
    return best;
  };
  if (E.t === 'trouver') return pt();
  if (E.t === 'expedition') {
    const q = qsLieu('vent', 'quai');
    return q ? { x: q.x, z: q.z, nom: 'le Port des nuages' } : null;
  }
  if (H.ch) {
    const L = qtChapLieu(qtChapLieuK(H.ch));
    return {
      x: L.x,
      z: L.z,
      nom:
        H.ch === 5
          ? { quai: 'le grand bateau', belvedere: 'le belvédère', colisee: 'le Colisée' }[qtChapLieuK(5)]
          : { 3: 'l’épave', 4: 'la Forge' }[H.ch]
    };
  }
  const e = H.c;
  if (E.t === 'entrer') return qtBat(E.k) ? { t: E.k } : null;
  if (E.t === 'lieu' || E.t === 'avec') {
    const L = qsLieu(e, E.lieu);
    return L ? { x: L.x, z: L.z, nom: E.lieu === 'bat' ? L4_COMP[e].batN : E.lieu } : null;
  }
  if (E.t === 'rendre' || E.t === 'donner') {
    const A = PM.act[e];
    return A ? { x: A.x, z: A.z, nom: l4CompNom(e) } : null;
  }
  return null;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// deux fois par seconde (lobby/quetes-suite-monde.js : qsImage)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function qsTick(now) {
  if (now - QS.t < 500) return;
  QS.t = now;
  if (!qsOn()) return;
  if (typeof l4On === 'function' && l4On()) qsOuvrir();
  if (typeof l5On === 'function' && l5On()) qsPremiere();
  qsSem();
  if (typeof qsSemCrewTick === 'function') qsSemCrewTick(now); // (lot D)
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE DEV DU LOT A (lobby/dev.js : LDEV_LOTS)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function laDevHtml(B) {
  if (!vieIci() || !vieOn()) return '';
  const on = vieOpts().la !== 0;
  let h = B('la:la', 'Lot A · la suite des quêtes : ' + (on ? 'oui' : 'non'), on);
  if (on && qsOn()) {
    const C = qtChapPorteur(),
      { s, D } = qsSem();
    h +=
      B('la:ch3', '· Histoire : (re)vivre le chapitre 3', !!(C && C.ch === 3)) +
      B('la:ch4', '· Histoire : (re)vivre le chapitre 4', !!(C && C.ch === 4)) +
      B('la:chE', '· Histoire : finir l’étape en cours') +
      B('la:ouvrir', '· Compagnons : tous là, amitié au maximum') +
      B('la:etape', '· Compagnons : finir l’étape en cours') +
      B('la:finir', '· Compagnons : finir toutes leurs quêtes') +
      B('la:sem', '· Semaine : +10 (' + D.n + ', ' + s.n + ')') +
      B('la:semS', '· Semaine : passer à la suivante') +
      B('la:nuit', '· La nuit tout le temps : ' + (QS.nuit ? 'oui' : 'non'), !!QS.nuit) +
      B('la:raz', '· Remettre le lot A à zéro');
  }
  return h;
}
function laDev(a) {
  if (typeof a !== 'string' || !a.startsWith('la:')) return false;
  if (a === 'la:la') {
    vieOptPose('la', vieOpts().la !== 0 ? 0 : 1);
    if (typeof L5 === 'object') L5.sale = 1;
    return true;
  }
  if (!qsOn()) return true;
  const s = qsS();
  if (a === 'la:ch3' || a === 'la:ch4') {
    const k = +a[5];
    if (k === 3 && typeof l5S === 'function') {
      delete l5S().voile;
      delete l5S().prem;
    }
    if (k === 4) delete s.ch.cdb;
    qtChapLancer(k, true);
  } else if (a === 'la:chE') {
    const C = qtChapPorteur();
    if (C) qtAvance(C);
    else toast('Aucun chapitre en cours');
  } else if (a === 'la:ouvrir') {
    vieOptPose('l4tous', 1);
    const max = L4_T.comp.amitie.paliers[4];
    for (const e of L4_COMPS) l4C(e).am = Math.max(l4C(e).am, max);
    L4.sale = 1;
    qsOuvrir();
    toast('Tous les compagnons sont des frères d’armes');
  } else if (a === 'la:etape') {
    const L = qsPorteurs();
    for (const H of L) qtAvance(H);
    if (!L.length) toast('Aucune quête de compagnon en cours');
  } else if (a === 'la:finir') {
    for (const e of L4_COMPS) {
      const c = qsCp(e);
      for (let i = 0; i < 6 && c.f < 4; i++) {
        c.on = 1;
        qsFinir(qtLie(c, qsDefC(e, c.f)));
      }
    }
  } else if (a === 'la:sem') {
    const { D } = qsSem();
    qsSemFait(D.quoi, 10);
  } else if (a === 'la:semS') {
    QS.semDev++;
    toast('Semaine suivante : ' + qsSem().D.n);
  } else if (a === 'la:nuit') {
    QS.nuit = QS.nuit ? 0 : 1;
    toast('La nuit tout le temps : ' + (QS.nuit ? 'oui' : 'non'));
  } else if (a === 'la:raz') {
    delete s.cp;
    delete s.sem;
    delete s.ch.cdb;
    for (const k of [3, 4]) delete s.ch.fini[k];
    if (s.ch.k >= 3) s.ch.k = 0;
    if (typeof l5S === 'function') {
      delete l5S().voile;
      delete l5S().prem;
    }
    QS.semDev = 0;
    toast('Lot A remis à zéro');
  }
  if (typeof L5 === 'object') L5.sale = 1;
  persist();
  qtSync();
  return true;
}
