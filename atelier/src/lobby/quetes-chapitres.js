// [lobby/quetes-chapitres.js] (le livre, lot 2) L'histoire du crew : pour monter de niveau, le crew finit UN CHAPITRE, en 3 ou 4 petites étapes où tout le monde peut aider.
// Chapitre fini : le chef améliore le Hall (lobby/recoltes.js : upEtat demande qtHallCond), l'île grandit, on voit qui a aidé, petit cadeau.
// Les chapitres sont des données (QT_CHAP, lobby/quetes-table.js). Dans ce lot : le chapitre 1 « Le premier feu » (1 → 2) et le chapitre 2 « Les ombres du ciel » (2 → 3) en entier ;
// les suivants sont écrits et fermés (ils attendent le Port, la Forge, les expéditions). Le même moteur d'étapes que les quêtes d'habitants (lobby/quetes.js).
// Gardé dans save.qt.ch = { k: le chapitre en cours (0 : aucun), e: l'étape, n: son compte, o: ses notes (les objets à trouver, ce qui a été versé), aide: { pseudo: points },
// fini: { k: quand }, der: le dernier fini { k, aide, t }, treve: jusqu'à quand les dragons laissent le village tranquille, rej: on le revit par le DEV }.
// Sur l'île d'essai on est seul : « tout le monde peut aider » et « qui a aidé » ne comptent que toi (le crew : plus tard, par le serveur, avec l'accord de Grand Dieu tout-puissant).
const qtChapDef = k => QT_CHAP.find(D => D.k === k) || null;
// (les définitions ne sont jamais écrites dans la sauvegarde : D et ch sont posés « invisibles » sur l'objet gardé)
function qtLie(H, D, ch) {
  if (H.D !== D) Object.defineProperty(H, 'D', { value: D, enumerable: false, writable: true, configurable: true });
  if (ch && H.ch !== ch)
    Object.defineProperty(H, 'ch', { value: ch, enumerable: false, writable: true, configurable: true });
  return H;
}
// le chapitre en cours, comme porteur d'étapes ; il commence tout seul quand l'île est au niveau de son début
function qtChapPorteur() {
  if (!qtOn()) return null;
  const s = qtS().ch;
  if (!s.k) {
    const D = QT_CHAP.find(
      D => D.de === qtNiv() && !D.ferme && !s.fini[D.k] && (!D.si || (typeof qsChapSi === 'function' && qsChapSi(D.si)))
    );
    if (!D) return null;
    qtChapLancer(D.k);
  }
  const D = qtChapDef(s.k);
  if (!D || D.ferme) return null;
  if (!Number.isFinite(s.e)) s.e = 0;
  if (!Number.isFinite(s.n)) s.n = 0;
  return qtLie(s, D, D.k);
}
function qtChapLancer(k, rejoue) {
  const s = qtS().ch,
    D = qtChapDef(k);
  if (!D || D.ferme) return false;
  s.k = k;
  s.e = 0;
  s.n = 0;
  s.o = {};
  s.aide = {};
  s.t = Date.now();
  if (rejoue) {
    delete s.fini[k];
    s.rej = 1;
    if (k === 2) delete s.treve;
  } else delete s.rej;
  qtLie(s, D, k);
  qtEtapeDebutChap(s, qtEtapes(D)[0]);
  QQ.chapNeuf = performance.now(); // (lobby/quetes-monde.js) le gardien sort de terre
  setTimeout(
    () => {
      if (qtOn() && qtS().ch.k === k) qtAnnonce('Histoire du crew · chapitre ' + k + ' : ' + D.n, 'new');
    },
    rejoue ? 300 : 6000
  );
  persist();
  qtSync();
  return true;
}
// qui a aidé : des points par geste (une braise, un dragon, ce qu'on verse)
function qtChapAide(n) {
  const s = qtS().ch,
    moi = viePseudo();
  s.aide[moi] = (s.aide[moi] || 0) + n;
  if (typeof l7Aide === 'function') l7Aide(s.k, n); // (lot D) pour le crew
}
// une étape commence : ce qu'elle prépare, et son annonce
function qtEtapeDebutChap(H, E) {
  H.o = H.o && typeof H.o === 'object' ? H.o : {};
  if (E.t === 'contribuer') H.o.c = { or: 0, az: 0, mb: 0 };
  if (E.t === 'trouver') delete H.o.pts;
  if (E.t === 'dragons') H.o.bt = 0;
}
function qtChapEtape(H, E) {
  qtEtapeDebutChap(H, E);
  qtAnnonce(
    'Chapitre ' + H.ch + ' · ' + E.titre + ' : ' + qtEtapeTexte(H, E).replace(/^./, c => c.toLowerCase()),
    'new'
  );
}
// ---- où se passe l'histoire : le brasero devant le Hall, la tanière de la mère dragon loin du village
function qtChapLieu(k) {
  const s = qtS().ch,
    hall = qtBat('hall'),
    sig = (hall ? Math.round(hall.x) + ',' + Math.round(hall.z) + ',' + lvOf(hall) : '') + '|' + Math.round(RI);
  if (!s.lx || s.lx.sig !== sig) s.lx = { sig };
  const Lx = s.lx;
  if (Lx[k]) return { x: Lx[k][0], z: Lx[k][1] };
  let p = null;
  if (k === 'brasero') {
    // devant la porte du Hall, un peu de côté (on ne barre pas l'entrée)
    const B = hall || save.vil.find(B => CAT[B.t].up),
      R = B ? rOf(B) + 7 : 8,
      a0 = B ? B.r : 0;
    for (const da of [0.55, -0.55, 0.85, -0.85, 1.2, -1.2, 0.3])
      for (const dr of [0, 3, 6]) {
        const x = (B ? B.x : 0) + Math.sin(a0 + da) * (R + dr),
          z = (B ? B.z : 0) + Math.cos(a0 + da) * (R + dr);
        if (!p && qtLibre(x, z, 3.2)) p = [x, z];
      }
    p = p || [(B ? B.x : 0) + Math.sin(a0 + 0.55) * R, (B ? B.z : 0) + Math.cos(a0 + 0.55) * R];
  } else if (typeof qsLieuChap === 'function' && qsLieuChap(k)) {
    // (lot A) l'épave de Zéphyr, la Forge
    const q = qsLieuChap(k);
    p = [q.x, q.z];
  } else if (k === 'taniere') {
    // à une bonne marche du brasero (QT_T.chap.piste), sur un sol libre et à peu près plat, loin des bâtiments, pas trop près du bord
    const c = qtChapLieu('brasero'),
      T = QT_T.chap.piste;
    let best = -1e9;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * 6.2832 + 0.4,
        r = T[0] + ((i * 7) % 5) * 0.25 * (T[1] - T[0]),
        x = c.x + Math.sin(a) * r,
        z = c.z + Math.cos(a) * r;
      if (!qtLibre(x, z, 9)) continue;
      const h = hAt(x, z),
        pente = Math.max(Math.abs(hAt(x + 5, z) - h), Math.abs(hAt(x, z + 5) - h), Math.abs(hAt(x - 5, z) - h)),
        loin = Math.min(...save.vil.filter(B => !CAT[B.t].pass).map(B => Math.hypot(B.x - x, B.z - z) - rOf(B)), 60),
        note = loin - pente * 30;
      if (note > best) {
        best = note;
        p = [x, z];
      }
    }
    p = p || [0, Math.min(RI - 16, 50)];
  }
  Lx[k] = [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
  return { x: Lx[k][0], z: Lx[k][1] };
}
// un rond libre : sur l'île, hors de l'eau, loin des bâtiments et des obstacles
function qtLibre(x, z, r) {
  if (Math.hypot(x, z) > RI - 6 - r || hAt(x, z) < -0.3) return false;
  for (const B of save.vil) if (!CAT[B.t].pass && Math.hypot(x - B.x, z - B.z) < rOf(B) + r) return false;
  for (const o of LOBS) if (Math.hypot(x - o[0], z - o[1]) < o[2] + r) return false;
  if (typeof citProche === 'function' && citProche(x, z, -4 - r)) return false;
  for (const o of PAY.obs) if (Math.hypot(x - o[0], z - o[1]) < o[2] + r * 0.5) return false;
  return true;
}
// les objets à trouver d'une étape du chapitre : les braises (semées autour du brasero), la piste des écailles (du village jusqu'à la tanière, l'une après l'autre)
function qtChapPts(H, E) {
  if (H.o.pts && H.o.pts.length === E.n) return H.o.pts;
  const pts = [],
    libre = (x, z) => {
      for (let k = 0; k < 14; k++) {
        const a = k * 2.4,
          r = k * 1.6,
          px = x + Math.sin(a) * r,
          pz = z + Math.cos(a) * r;
        if (qtLibre(px, pz, 1.2)) return [Math.round(px * 10) / 10, Math.round(pz * 10) / 10, 0];
      }
      return [Math.round(x * 10) / 10, Math.round(z * 10) / 10, 0];
    };
  if (E.piste) {
    const a = qtChapLieu('brasero'),
      b = qtChapLieu('taniere'),
      dx = b.x - a.x,
      dz = b.z - a.z,
      L = Math.hypot(dx, dz) || 1;
    for (let i = 0; i < E.n; i++) {
      const u = 0.16 + (0.72 * i) / Math.max(1, E.n - 1),
        cote = (i % 2 ? 1 : -1) * Math.min(9, L * 0.07);
      pts.push(libre(a.x + dx * u + (-dz / L) * cote, a.z + dz * u + (dx / L) * cote));
    }
  } else {
    // (lot A) au chapitre 3, les planches tombent autour de l'épave
    const c = qtChapLieu(H.ch === 3 ? 'epave' : 'brasero'),
      a0 = Math.random() * 6.2832,
      T3 = H.ch === 3 && typeof QS_T === 'object' ? QS_T.ch3.planches : null;
    for (let i = 0; i < E.n; i++) {
      const a = a0 + (i / E.n) * 6.2832 + (Math.random() - 0.5) * 0.7,
        r = T3 ? T3[0] + Math.random() * (T3[1] - T3[0]) : Math.min(RI - 14, 26 + Math.random() * 30);
      let x = c.x + Math.sin(a) * r,
        z = c.z + Math.cos(a) * r;
      const d = Math.hypot(x, z);
      if (d > RI - 12) {
        x *= (RI - 12) / d;
        z *= (RI - 12) / d;
      }
      pts.push(libre(x, z));
    }
  }
  H.o.pts = pts;
  persist();
  return pts;
}
// ---- parler à un personnage de l'histoire, verser, agir (appelés par le journal et par lobby/quetes-monde.js)
// l'étape « acteur » : lui parler la fait
function qtChapParler(qui) {
  const H = qtChapPorteur(),
    E = H && qtEtape(H);
  if (H && E && E.t === 'acteur' && E.qui === qui) {
    qtChapAide(1);
    if (typeof l7Geste === 'function' && l7Geste('parle')) return true; // (V26.2) chez un pote : le chef avance l'étape
    qtAvance(H);
    return true;
  }
  return false;
}
// l'étape « contribuer » : ce qu'il manque encore, ce que tu peux verser maintenant
function qtChapManque() {
  const H = qtChapPorteur(),
    E = H && qtEtape(H);
  if (!E || E.t !== 'contribuer') return null;
  const c = H.o.c || (H.o.c = { or: 0, az: 0, mb: 0 }),
    besoin = qtPrixEtape(E),
    manque = {},
    peux = {};
  let tot = 0,
    don = 0;
  for (const m of ['or', 'az', 'mb']) {
    manque[m] = Math.max(0, besoin[m] - (c[m] || 0));
    peux[m] = save.dev ? manque[m] : Math.min(manque[m], matStock(m));
    tot += manque[m];
    don += peux[m];
  }
  return { H, E, besoin, verse: c, manque, peux, tot, don };
}
function qtChapVerser() {
  const M = qtChapManque();
  if (!M) return false;
  if (!M.don) {
    toast('Tu n’as rien de ce qu’il manque : ' + matPourquoi(M.manque).replace('Il manque ', ''));
    SND.play('tick');
    return false;
  }
  if (!matPayer(M.peux, 'histoire')) return false;
  if (typeof l7Geste === 'function' && l7Geste('verse', M.peux)) {
    qtChapAide(Math.max(1, Math.round(M.don / 25)));
    persist();
    return true;
  }
  for (const m of ['or', 'az', 'mb']) M.verse[m] = (M.verse[m] || 0) + M.peux[m];
  qtChapAide(Math.max(1, Math.round(M.don / 25)));
  SND.play('place');
  QQ.verse = performance.now();
  if (M.don >= M.tot) qtAvance(M.H);
  else {
    const r = qtChapManque();
    qtAnnonce('Versé ! Il manque encore ' + matPourquoi(r.manque).replace('Il manque ', ''));
  }
  persist();
  lobSync();
  qtSync();
  return true;
}
// l'étape « agir » : rallumer la flamme, soigner la mère dragon
function qtChapAgir(quoi) {
  const H = qtChapPorteur(),
    E = H && qtEtape(H);
  if (!E || E.t !== 'agir' || E.quoi !== quoi) return false;
  if (typeof l7Geste === 'function' && l7Geste('agir')) return (qtChapAide(2), true); // (lot D) chez un pote : le chef le fait
  qtChapAide(2);
  QQ.cine = { quoi, t: performance.now(), k: H.ch }; // (lobby/quetes-monde.js) la flamme jaillit, la mère s'envole
  qtAvance(H);
  return true;
}
// ---- le chapitre est fini : on voit qui a aidé, petit cadeau ; le chef peut améliorer le Hall
function qtChapFini(H) {
  const s = qtS().ch,
    k = H.ch,
    D = H.D,
    g = Object.assign({}, QT_T.chap.cadeau[k] || {});
  s.fini[k] = Date.now();
  s.der = { k, aide: Object.assign({}, typeof l7Aides === 'function' ? l7Aides(k) : {}, s.aide), t: Date.now(), g }; // (lot D) avec ceux du crew
  s.k = 0;
  s.e = s.n = 0;
  s.o = {};
  let plus = '';
  if (k === 1) {
    // Roc rejoint le crew : il est à toi (s'il l'était déjà : ses éclats)
    const roc = 'terre'; // Roc, le héros de la Terre
    if (roc && !hOk(roc)) {
      save.hown[roc] = 1;
      plus = 'Roc rejoint le crew : il est à toi';
      s.der.roc = 1;
    } else if (roc) {
      save.sh[roc] = (save.sh[roc] || 0) + (g.ecl || 0);
      plus = 'Roc rejoint le crew';
      delete g.ecl;
      s.der.rocEcl = QT_T.chap.cadeau[1].ecl;
    }
    s.roc = Date.now();
  } else if (k === 2) {
    s.treve = Date.now() + QT_T.chap.treve * 3.6e6;
    plus = 'Les dragons laissent le village en paix pendant ' + QT_T.chap.treve + ' h';
  } else if (typeof qsChapFin === 'function') plus = qsChapFin(k, s.der, g) || ''; // (lot A) le bateau, Cœur-de-Braise
  qtPayer(g, LB.x, LB.z);
  vieEv('fier');
  qtAnnonce('Chapitre ' + k + ' fini · ' + D.n + (plus ? ' · ' + plus : ''), 'rec');
  SND.play('win');
  QQ.chapFini = { k, t: performance.now() };
  VV.hu = null;
  persist();
  lobSync();
  // la page de fin s'ouvre quand la scène a joué (la flamme, l'envol)
  setTimeout(() => {
    if (qtOn() && typeof qtJournalOuvrir === 'function' && !lobOv() && LB.on) qtJournalOuvrir('fin');
  }, 5200);
}
const qtTreve = () => qtOn() && (qtS().ch.treve || 0) > Date.now();
// ---- le Hall des héros : pour passer du niveau l au suivant, il faut avoir fini le chapitre de ce niveau (lobby/recoltes.js : upEtat)
// rend la condition à montrer (la sienne, ou celle d'avant si le chapitre de ce niveau n'existe pas encore)
function qtHallCond(l, cond) {
  if (!qtOn()) return cond;
  const D = QT_CHAP.find(D => D.de === l);
  if (!D || D.ferme) return cond;
  const fini = !!qtS().ch.fini[D.k],
    c = fini
      ? { ok: true, texte: 'Chapitre ' + D.k + ' « ' + D.n + ' » terminé' }
      : {
          ok: false,
          texte: 'Finis d’abord le chapitre ' + D.k + ' de l’histoire du crew : « ' + D.n + ' »',
          chap: D.k
        };
  if (QT_T.chap.remplace) return c;
  return cond && !cond.ok ? cond : c;
}
// ---- deux fois par seconde (qtTick) : la bande du chapitre 2 arrive (et revient tant qu'il en faut)
function qtChapTick(now) {
  const H = qtChapPorteur(),
    E = H && qtEtape(H);
  if (!E) return;
  if (E.t === 'dragons' && typeof bebOn === 'function' && bebOn() && LB.on) {
    // la bande du chapitre : elle revient tant qu'il reste des dragons à abattre
    const t = bebT(),
      la = BEB.dev.some(B => B.qt === 'chap' && t < B.t0 + BEB.vie && !qtBandeMorte(B));
    if (!la && now > (H.o.bt || 0)) {
      bebVenir().qt = 'chap';
      H.o.bt = now + 20000;
    }
  }
}
