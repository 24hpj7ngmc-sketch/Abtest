// [lobby/quetes-journal.js] (le livre, lot 2) Ce qu'on ouvre : le journal de quêtes (depuis le menu de la carte : l'onglet « Quêtes »), la page « Quête » de la fiche d'un villageois
// (accepter, donner, abandonner), le choix devant un visiteur (deux boutons, deux suites), la page de l'histoire du crew (les étapes, verser, agir, qui a aidé).
// Même cadre que la fiche du lot 1 et les panneaux des bâtiments (PORTAILMENU, commun/portail-menu.js), dans son propre conteneur #qtV. Les annonces passent sous le bandeau (qtAnnonce).
const QJ = { suite: null };
const qjEl = () => $('qtV'),
  qjVu = () => !!qjEl() && !qjEl().hidden,
  qjEsc = s => PORTAILMENU.esc(s),
  // un texte de la table : {moi} = ton pseudo, {e} selon toi (on ne sait pas : rien)
  qjTexte = t => String(t || '').replace(/\{moi\}/g, viePseudo()),
  // le titre d'une quête d'habitant (« Une lettre pour {ami} »)
  qtNom = Q => {
    const D = Q.D || qtDef(Q.id),
      a = Q.a ? qtPers(Q.a) : null,
      d = qtPers(Q.d);
    return D ? D.n.replace(/\{ami\}/g, a ? a.n : 'un ami').replace(/\{nom\}/g, d ? d.n : '') : '';
  };
// ---- où aller pour l'étape en cours (pour « Y aller ») : { t: bâtiment } ou { x, z, nom } ou null
function qtCible(H, E) {
  const pers = id => {
    const p = id ? qtPers(id) : null,
      N = p ? vieN(p) : null;
    return N ? { x: N.x, z: N.z, nom: p.n } : null;
  };
  if (!E) return null;
  if ((H.c || H.ch >= 3) && typeof qsCible === 'function') return qsCible(H, E); // (lot A)
  if (H.ch) {
    if (E.t === 'acteur' || (E.t === 'contribuer' && H.ch === 1) || E.quoi === 'brasero') {
      const L = qtChapLieu('brasero');
      return { x: L.x, z: L.z + 4, nom: E.t === 'acteur' ? 'le vieux gardien' : 'le brasero' };
    }
    if (E.t === 'contribuer' || E.quoi === 'mere') {
      const L = qtChapLieu('taniere'),
        d = Math.hypot(L.x, L.z) || 1;
      return { x: L.x - (L.x / d) * 9, z: L.z - (L.z / d) * 9, nom: 'la mère dragon' };
    }
    if (E.t === 'trouver' && E.piste) {
      const q = qtChapPts(H, E)[H.n || 0];
      return q ? { x: q[0], z: q[1], nom: 'la piste' } : null;
    }
    return null;
  }
  switch (E.t) {
    case 'avoir':
    case 'defi':
      return qtBat('taverne') ? { t: 'taverne' } : null;
    case 'entrer':
    case 'aller':
      return qtBat(E.k) ? { t: E.k } : null;
    case 'mannequin':
      return qtBat('camp') ? { t: 'camp' } : null;
    case 'metier':
      return qtBat('mairie') ? { t: 'mairie' } : null;
    case 'parler':
    case 'offrir':
      return pers(H.a);
    case 'rendre':
    case 'donner':
    case 'suivre':
      return pers(H.d);
    case 'poser': {
      const d = qtPers(H.d),
        c = d ? vieChez(d) : null;
      return c ? { x: c.x, z: c.z, nom: 'la maison de ' + d.n } : null;
    }
  }
  return null;
}
const qjPres = (c, r) => !!c && Number.isFinite(c.x) && qtDist(c.x, c.z) < (r || QT_T.chap.agir);
// les étapes d'un porteur, en lignes : faite (✓), en cours, à venir
function qjEtapes(H, avecDit) {
  const L = qtEtapes(H.D);
  return L.map((E, i) => {
    const fait = i < H.e,
      ici = i === H.e,
      t =
        (E.titre ? '<b>' + qjEsc(E.titre) + '</b> · ' : '') +
        qjEsc(qtEtapeTexte(ici ? H : Object.assign({}, H, { n: 0, D: H.D, ch: H.ch }), E));
    return (
      `<div class="qt-e${fait ? ' fait' : ici ? ' ici' : ''}"><i>${fait ? '✓' : i + 1}</i><span>${t}` +
      (ici && avecDit && E.dit ? `<q>${qjEsc(qjTexte(E.dit))}</q>` : '') +
      '</span></div>'
    );
  }).join('');
}
// ---- le journal
function qtJournalOuvrir(page) {
  if (!qtOn() || !qjEl()) return;
  if (typeof vieFicheFermer === 'function') vieFicheFermer();
  $('mapV').hidden = true;
  if (lobOv() && !qjVu()) return;
  lGuard = performance.now() + 450;
  QJ.suite = null;
  PORTAILMENU.ouvrir(qjEl(), qtJournalDesc(), page || '');
  SND.play('tick');
}
function qtJournalFermer() {
  if (!qjEl() || qjEl().hidden) return;
  PORTAILMENU.fermer(qjEl());
  QJ.suite = null;
}
function qtJournalSync() {
  if (!qjVu()) return;
  if (!qtOn()) return qtJournalFermer();
  PORTAILMENU.dessiner(qjEl(), qtJournalDesc());
}
// en une ligne : l'histoire, le visiteur, les habitants (le journal et l'onglet de la carte disent la même chose)
function qjResume() {
  const s = qtS(),
    C = qtChapPorteur(),
    E = C && qtEtape(C),
    v = s.c.v,
    VD = v && qtVisDef(v.id),
    act = qtActives(),
    prop = s.h.filter(Q => Q.st === 0),
    der = s.ch.der,
    suivant = QT_CHAP.find(D => D.de === qtNiv()),
    fx = qtFxListe();
  for (const Q of act) qtLie(Q, Q.D || qtDef(Q.id));
  return {
    C,
    E,
    v,
    VD,
    act,
    prop,
    fx,
    histoire: C
      ? { t: 'Chapitre ' + C.ch + ' · ' + C.D.n, s: (E.titre ? E.titre + ' : ' : '') + qtEtapeTexte(C, E) }
      : der && s.ch.fini[der.k] && qtNiv() === qtChapDef(der.k).de
        ? { t: 'Chapitre ' + der.k + ' fini !', s: 'le chef du crew peut améliorer le Hall des héros' }
        : suivant
          ? {
              t: 'Chapitre ' + suivant.k + ' · ' + suivant.n,
              s: suivant.ferme ? 'fermé pour l’instant' : 'il va commencer'
            }
          : { t: 'L’histoire est finie', s: 'pour l’instant' },
    visiteur: v
      ? {
          t: VD.nom + ', ' + VD.qui,
          s:
            v.st === 'attend'
              ? 'attend ta réponse'
              : v.st === 'vient'
                ? 'arrive à pied'
                : v.st === 'reste'
                  ? 'reste sur l’île · ' + qtReste(v.fin)
                  : 's’en va'
        }
      : {
          t: 'Personne en ce moment',
          s: fx.length
            ? fx.length + ' suite' + (fx.length > 1 ? 's' : '') + ' en cours'
            : 'un visiteur passe de temps en temps'
        },
    habitants: {
      t: act.length
        ? act.length +
          ' en cours' +
          (prop.length ? ' · ' + prop.length + ' demande' + (prop.length > 1 ? 's' : '') : '')
        : prop.length
          ? prop.length + ' demande' + (prop.length > 1 ? 's' : '') + ' aujourd’hui'
          : 'Rien pour l’instant',
      s: act.length
        ? qtNom(act[0]) + ' : ' + qtEtapeTexte(act[0], qtEtape(act[0]))
        : prop.length
          ? 'cherche le « ! » au-dessus des villageois'
          : 'de nouvelles demandes chaque jour'
    }
  };
}
function qtJournalDesc() {
  const R = qjResume(),
    n = R.act.length + (R.C ? 1 : 0) + (R.v && R.v.st === 'attend' ? 1 : 0);
  return {
    id: 'qt-journal',
    ids: { fermer: 'qtX' },
    titre: 'Journal de quêtes',
    niveau: n ? n + ' en cours' : '',
    sous: 'L’histoire du crew, les visiteurs et les demandes des habitants.',
    monnaies: [BPOR()],
    lignes: [
      ...(typeof qsLignes === 'function' ? qsLignes('haut') : []), // (lot A) la quête de la semaine, en haut
      { id: 'histoire', nom: 'Histoire', titre: R.histoire.t, sous: R.histoire.s, amel: !!R.C },
      {
        id: 'visiteur',
        nom: 'Visiteur',
        titre: R.visiteur.t,
        sous: R.visiteur.s,
        amel: !!(R.v && R.v.st === 'attend'),
        grise: !R.v && !R.fx.length
      },
      {
        id: 'habitants',
        nom: 'Habitants',
        titre: R.habitants.t,
        sous: R.habitants.s,
        grise: !R.act.length && !R.prop.length
      },
      ...(typeof qsLignes === 'function' ? qsLignes('bas') : []) // (lot A) les quêtes des compagnons
    ],
    pages: {
      histoire: {
        titre: R.C ? 'Chapitre ' + R.C.ch + ' · ' + R.C.D.n : 'Histoire du crew',
        largeur: 720,
        corps: qjCorpsHistoire,
        action: qjActionHistoire
      },
      fin: { titre: 'Chapitre fini', largeur: 720, corps: qjCorpsFin, action: qjActionFin },
      visiteur: { titre: R.v ? R.VD.n : 'Visiteurs', largeur: 720, corps: qjCorpsVisiteur, action: null },
      habitants: { titre: 'Demandes des habitants', largeur: 720, corps: qjCorpsHabitants, action: null },
      ...(typeof qsPages === 'function' ? qsPages() : {}) // (lot A)
    },
    jouer: null,
    largeur: 660,
    largeurLab: 104,
    tic: bpTic,
    fermer: qtJournalFermer
  };
}
// ---- l'histoire du crew
const qjAide = aide => {
  const L = Object.entries(aide || {}).sort((a, b) => b[1] - a[1]);
  return L.length
    ? '<div class="qt-aide"><b>Qui a aidé</b>' +
        L.map(q => `<span>${qjEsc(q[0])} <em>${q[1]}</em></span>`).join('') +
        '</div>'
    : '';
};
function qjCorpsHistoire(d) {
  const s = qtS().ch,
    C = qtChapPorteur();
  d.className += ' bp-page qt-page pm-defile';
  let h = '';
  if (C) {
    const D = C.D,
      E = qtEtape(C),
      M = E.t === 'contribuer' ? qtChapManque() : null;
    h +=
      `<p class="pm-info">${qjEsc(qjTexte(C.e === 0 ? qtChapTx(D, 'debut').join(' ') : qtChapTx(D, 'resume')))}</p>` +
      qjEtapes(C, true);
    if (M)
      h += vieLigne(
        'Déjà versé',
        ['or', 'az', 'mb']
          .filter(m => M.besoin[m])
          .map(m => (M.verse[m] || 0) + ' / ' + M.besoin[m] + ' ' + { or: 'or', az: 'Alzium', mb: 'Marbrufle' }[m])
          .join(' · '),
        '',
        'qt-verse'
      );
    h += qjAide(s.aide);
  } else {
    const der = s.der && s.fini[s.der.k] ? s.der : null;
    if (der && qtNiv() === qtChapDef(der.k).de)
      h += `<p class="pm-info qt-ok">Le chapitre ${der.k} « ${qjEsc(qtChapDef(der.k).n)} » est fini : le chef du crew peut améliorer le Hall des héros, et l’île grandira.</p>`;
  }
  // tous les chapitres : finis, en cours, fermés (ceux qui attendent un autre lot sont écrits, fermés)
  h +=
    '<div class="qt-chaps">' +
    QT_CHAP.map(D => {
      const fini = !!s.fini[D.k],
        ici = C && C.ch === D.k;
      return vieLigne(
        'Chapitre ' + D.k + ' · ' + qjEsc(D.n),
        qjEsc(
          fini
            ? 'Terminé.'
            : D.ferme
              ? D.ferme
              : ici
                ? qtChapTx(D, 'resume')
                : 'Niveau ' + D.de + ' de l’île. ' + qtChapTx(D, 'resume')
        ),
        `<b class="qt-etat ${fini ? 'ok' : ici ? 'ici' : ''}">${fini ? '✓' : ici ? 'en cours' : D.ferme ? 'fermé' : 'à venir'}</b>`,
        D.ferme && !fini ? 'qt-ferme' : ''
      );
    }).join('') +
    '</div>';
  d.innerHTML = h;
}
// le bouton doré de l'histoire : parler au gardien, verser, agir (il faut y être), sinon « Y aller »
function qjActionHistoire() {
  const C = qtChapPorteur(),
    E = C && qtEtape(C),
    s = qtS().ch;
  if (!C) {
    const der = s.der && s.fini[s.der.k] ? s.der : null;
    return der && qtNiv() === qtChapDef(der.k).de ? qjActionFin() : null;
  }
  const c = qtCible(C, E),
    pres = qjPres(c, QT_T.chap.agir + 6),
    aller = c ? { texte: 'Y ALLER', sous: c.nom ? 'vers ' + c.nom : '', fait: () => qjAller(c) } : null;
  if (E.t === 'acteur')
    return pres
      ? {
          texte: 'ÉCOUTER ' + ({ zephyr: 'ZÉPHYR', braise: 'BRAISE' }[E.qui] || 'LE GARDIEN'),
          fait: () => qtChapParler(E.qui)
        }
      : aller;
  if (E.t === 'contribuer') {
    const M = qtChapManque();
    if (!pres) return aller;
    return {
      texte: 'VERSER',
      sous: M.don ? qtGainTexte(M.peux).replace(/\+/g, '') : 'tu n’as rien de ce qu’il manque',
      desactive: !M.don,
      raison: matPourquoi(M.manque),
      fait: () => qtChapVerser()
    };
  }
  if (E.t === 'agir')
    return pres
      ? {
          texte: (E.titre || 'Agir').toUpperCase(),
          fait: () => {
            qtJournalFermer();
            qtChapAgir(E.quoi);
          }
        }
      : aller;
  return aller;
}
function qjAller(c) {
  if (typeof yAller !== 'function' || !yAller(c)) {
    toast('Pas de chemin pour y aller');
    return;
  }
  qtJournalFermer();
}
function qjCorpsFin(d) {
  const s = qtS().ch,
    der = s.der;
  d.className += ' bp-page qt-page pm-defile';
  if (!der) {
    d.innerHTML = '<p class="pm-info">Aucun chapitre fini pour l’instant.</p>';
    return;
  }
  const D = qtChapDef(der.k),
    g = der.g || {};
  d.innerHTML =
    `<h3 class="qt-h">Chapitre ${der.k} · ${qjEsc(D.n)}</h3>` +
    qtChapTx(D, 'fin')
      .map(t => `<p class="pm-info">${qjEsc(qjTexte(t))}</p>`)
      .join('') +
    qjAide(der.aide) +
    vieLigne(
      'Petit cadeau',
      qjEsc(
        [
          qtGainTexte(g),
          der.roc
            ? 'Roc rejoint le crew : il est à toi'
            : der.rocEcl
              ? 'Roc rejoint le crew : +' + der.rocEcl + ' éclats pour lui'
              : '',
          der.k === 2 ? 'les dragons laissent le village en paix ' + QT_T.chap.treve + ' h' : '',
          der.plus || '' // (lot A)
        ]
          .filter(Boolean)
          .join(' · ')
      ),
      '',
      'vie-ok'
    );
}
function qjActionFin() {
  const hall = qtBat('hall');
  return hall
    ? { texte: 'AMÉLIORER LE HALL', sous: 'le chef du crew fait grandir l’île', fait: () => qjAller({ t: 'hall' }) }
    : null;
}
// ---- le visiteur : son histoire, les deux choix (il faut être devant lui), la suite
function qjCorpsVisiteur(d) {
  const s = qtS(),
    v = s.c.v,
    D = v && qtVisDef(v.id),
    A = QQ.vis,
    fx = qtFxListe();
  d.className += ' bp-page qt-page pm-defile';
  let h = '';
  if (QJ.suite) h += `<p class="pm-info qt-ok">${qjEsc(qjTexte(QJ.suite))}</p>`;
  else if (D && (v.st === 'attend' || v.st === 'vient')) {
    const pres = v.st === 'attend' && A && qtDist(A.x, A.z) < QT_T.chap.agir + 4;
    h += D.histoire.map(t => `<p class="pm-info">${qjEsc(qjTexte(t))}</p>`).join('');
    if (pres) {
      h += ['a', 'b']
        .map(k => {
          const C = D[k],
            why = qtChoixPourquoi(k);
          return vieLigne(
            qjEsc(C.n),
            qjEsc(why || C.sous),
            bpBtn('ch" data-k="' + k, 'Choisir', !!why, k === 'a' ? 'or' : ''),
            'qt-choix'
          );
        })
        .join('');
      if (QT_T.choix.vote) h += '<p class="pm-info">En crew, le choix se vote à la Mairie.</p>';
    } else
      h += vieLigne(
        v.st === 'vient' ? qjEsc(D.nom) + ' arrive' : 'Va lui parler',
        v.st === 'vient'
          ? 'Laisse-lui le temps d’arriver jusqu’au village.'
          : 'C’est toi qui décides : il attend ta réponse.',
        A && typeof yaBouton === 'function' ? yaBouton({ x: A.x, z: A.z, nom: D.nom }) : ''
      );
  } else if (D && v.st === 'reste')
    h += `<p class="pm-info">${qjEsc(D.nom)} reste sur l’île, ${qjEsc(qtReste(v.fin))}.</p>`;
  else
    h +=
      '<p class="pm-info">Personne en ce moment. De temps en temps, un visiteur arrive à pied par le bord de l’île et demande ton aide : tu décides, et ton choix change l’île.</p>';
  if (fx.length)
    h += '<h3 class="qt-h">En ce moment sur l’île</h3>' + fx.map(f => vieLigne(qjEsc(f.t), qjEsc(f.s))).join('');
  const vus = Object.keys(s.c.vus);
  if (vus.length && !QJ.suite)
    h +=
      '<h3 class="qt-h">Déjà venus</h3>' +
      vus
        .map(id => {
          const V = qtVisDef(id);
          return V ? vieLigne(qjEsc(V.nom) + ', ' + qjEsc(V.qui), 'Ton choix : ' + qjEsc(V[s.c.vus[id]].n)) : '';
        })
        .join('');
  d.innerHTML = h;
  d.querySelectorAll('button[data-k]').forEach(
    b =>
      (b.onclick = () => {
        const C = D[b.dataset.k];
        if (qtChoisir(b.dataset.k)) {
          QJ.suite = C.texte;
          qtJournalSync();
        }
      })
  );
}
// le visiteur te parle (Action devant lui, ou le doigt sur lui) : sa demande s'ouvre
function qtVisParler() {
  const v = qtVis();
  if (!v) return;
  const D = qtVisDef(v.id),
    A = QQ.vis;
  if (v.st !== 'attend') {
    if (A && D) vieBulle(A, qjTexte(v.st === 'reste' ? D.reste || 'Merci de m’accueillir, {moi} !' : D.dit), 3200);
    return;
  }
  qtJournalOuvrir('visiteur');
}
// ---- les demandes des habitants
function qjCorpsHabitants(d) {
  const s = qtS(),
    act = qtActives(),
    prop = s.h.filter(Q => Q.st === 0),
    ya = c => (c && typeof yaBouton === 'function' ? yaBouton(c) : '');
  d.className += ' bp-page qt-page pm-defile';
  let h = '';
  for (const Q of act) {
    qtLie(Q, Q.D || qtDef(Q.id));
    const E = qtEtape(Q),
      p = qtPers(Q.d);
    if (!E || !p) continue;
    h += vieLigne(
      qjEsc(qtNom(Q)) + ' <em>· pour ' + qjEsc(p.n) + '</em>',
      qjEsc(qtEtapeTexte(Q, E)) + ' · ' + qjEsc(qtGainTexte(qtGain(Q.D))),
      ya(qtCible(Q, E)),
      'qt-cours'
    );
  }
  for (const Q of prop) {
    const D = qtDef(Q.id),
      p = qtPers(Q.d),
      N = p ? vieN(p) : null;
    if (!D || !p) continue;
    h += vieLigne(
      qjEsc(p.n) + ' a besoin de toi',
      qjEsc(vieMetier(p)) + ' · « ' + qjEsc(qtNom(Q)) + ' » · ' + qjEsc(qtGainTexte(qtGain(D))),
      N ? ya({ x: N.x, z: N.z, nom: p.n }) : ''
    );
  }
  if (!h) h = '<p class="pm-info">Personne n’a besoin de toi pour l’instant.</p>';
  h += `<p class="pm-info">Chaque jour, des habitants ont une petite demande : cherche le « ! » au-dessus de leur tête et parle-leur. Les aider leur fait plaisir, et le village est de meilleure humeur. ${QT_T.hab.actives} quêtes à la fois au plus.</p>`;
  d.innerHTML = h;
}
// ---- l'onglet « Quêtes » du menu de la carte (lobby/carte.js : lobMapDraw)
function qtOnglet() {
  if (!qtOn()) return [];
  const R = qjResume(),
    n = R.act.length + (R.C ? 1 : 0) + (R.v && R.v.st === 'attend' ? 1 : 0),
    va = page => () => {
      qtJournalOuvrir(page);
      return false;
    };
  return [
    {
      id: 'quetes',
      nom: 'Quêtes',
      resume: n ? n + ' en cours' : 'rien en cours',
      lignes: [
        { id: 'qjournal', nom: 'Journal de quêtes', val: 'ouvrir', fait: va('') },
        { id: 'qhist', nom: 'Histoire', val: R.histoire.t, fait: va('histoire') },
        { id: 'qvis', nom: 'Visiteur', val: R.v ? R.VD.nom : 'personne', fait: va('visiteur') },
        { id: 'qhab', nom: 'Habitants', val: R.habitants.t, fait: va('habitants') }
      ]
    }
  ];
}
// ---- la fiche d'un villageois (lobby/vie-fiche.js) : la ligne et la page « Quête »
// la quête que ce villageois porte pour toi : celle qu'il propose, ou celle que tu fais pour lui
const qtDePers = p => qtS().h.find(Q => Q.d === p.id && Q.st < 2 && qtDef(Q.id)) || null;
// vieFiche l'appelle avant d'ouvrir : parler fait avancer ce qui doit (rendre, la lettre pour l'ami) ; rend la page à ouvrir ('' : l'accueil de la fiche)
function qtFicheOuvre(p) {
  if (!qtOn() || !p) return '';
  const N = vieN(p),
    pres = N && qtDist(N.x, N.z) < QT_T.hab.pres;
  if (pres) qtParler(p);
  const Q = qtDePers(p);
  return Q && Q.st === 0 && !vieBoude(p) ? 'quete' : '';
}
function qtFiche(p, F) {
  if (!qtOn() || !p) return;
  const Q = qtDePers(p);
  if (!Q) return;
  const D = qtLie(Q, Q.D || qtDef(Q.id)).D,
    E = Q.st === 1 ? qtEtape(Q) : null;
  F.lignes.splice(1, 0, {
    id: 'quete',
    nom: 'Quête',
    amel: true,
    or: Q.st === 0,
    titre: qtNom(Q),
    sous:
      Q.st === 0
        ? (p.t === 1 ? 'elle' : 'il') + ' a une demande · ' + qtGainTexte(qtGain(D))
        : E
          ? qtEtapeTexte(Q, E)
          : ''
  });
  F.pages.quete = {
    titre: qtNom(Q),
    largeur: 700,
    corps: d => qtCorpsQuete(d, p, Q),
    action: () => qtActionQuete(p, Q)
  };
}
function qtCorpsQuete(d, p, Q) {
  const D = qtLie(Q, Q.D || qtDef(Q.id)).D,
    a = Q.a ? qtPers(Q.a) : null,
    g = qtGain(D);
  d.className += ' bp-page qt-page pm-defile';
  d.innerHTML =
    `<p class="pm-info qt-dit">« ${qjEsc(vieTexte(D.dit, p, { autre: a ? a.n : '' }).replace(/\{ami\}/g, a ? a.n : 'mon ami'))} »</p>` +
    qjEtapes(Q.st === 1 ? Q : Object.assign({ e: -1, n: 0 }, { D, d: Q.d, a: Q.a }), false) +
    vieLigne(
      'Récompense',
      qjEsc(qtGainTexte(g)) + ' · ' + qjEsc(p.n) + ' s’en souviendra · le village sera de meilleure humeur',
      '',
      'vie-ok'
    ) +
    (Q.st === 1 ? `<p class="pm-info">${bpBtn('abandon', 'Abandonner cette quête')}</p>` : '');
  const b = d.querySelector('[data-a=abandon]');
  if (b) b.onclick = () => qtAbandonner(Q);
}
function qtActionQuete(p, Q) {
  if (Q.st === 0)
    return {
      texte: 'ACCEPTER',
      sous: qtGainTexte(qtGain(qtDef(Q.id))),
      desactive: vieBoude(p),
      raison: p.n + ' boude',
      fait: () => qtAccepter(Q)
    };
  if (Q.st !== 1) return null;
  const E = qtEtape(Q),
    c = qtCible(Q, E),
    N = vieN(p),
    pres = N && qtDist(N.x, N.z) < QT_T.hab.pres;
  if (!E) return null;
  if (E.t === 'donner')
    return pres
      ? {
          texte: 'DONNER',
          sous: qtEtapeTexte(Q, E),
          desactive: !qtPeutDonnerEtape(E),
          raison: E.plat ? 'la Cuisine de la Taverne en vend' : matPourquoi(qtPrixEtape(E)),
          fait: () => qtDonner(Q)
        }
      : c
        ? { texte: 'Y ALLER', sous: c.nom ? 'vers ' + c.nom : '', fait: () => qjAller(c) }
        : null;
  if (E.t === 'rendre' && pres) return { texte: 'TERMINER', sous: qtGainTexte(qtGain(Q.D)), fait: () => qtParler(p) };
  return c && !(pres && (E.t === 'rendre' || E.t === 'suivre'))
    ? {
        texte: 'Y ALLER',
        sous: c.nom ? 'vers ' + c.nom : qtEtapeTexte(Q, E),
        fait: () => {
          if (typeof yAller !== 'function' || !yAller(c)) return toast('Pas de chemin pour y aller');
          if (typeof vieFicheFermer === 'function') vieFicheFermer();
        }
      }
    : null;
}
