// [lobby/perso-panneaux.js] (le livre, lot 4) Les pages : l'écran « Crée ton perso » et la fiche d'un compagnon (dans #l4V, même menu que la carte : PORTAILMENU), et ce qui change dans
// les panneaux d'avant tant que le lot est allumé : le Hall des héros devient « chez moi » (mon perso, mon arbre aux 12 spécialités, mes compagnons, mon élément), la Mine et la Serre
// ont la boutique de leur compagnon, le Hall des éléments vend les éléments de mon perso, le portail a sa ligne « Mon perso » (préréglage, élément, compagnons).
const L4P = { id: '', sig: '', cadre: null, q: null, plan: false, onglet: 'visage', br: 'tank', auto: 0 };
const l4PEl = () => $('l4V'),
  l4PVu = () => !!l4PEl() && !l4PEl().hidden,
  l4Esc = s => PORTAILMENU.esc(s),
  l4Hex = c => '#' + ('00000' + K.hex(c).toString(16)).slice(-6),
  // la vignette d'un compagnon (sa photo de héros), celle de mon perso (une pastille à ses couleurs, son initiale)
  l4Mini = e => {
    const u = ptHpUrl(e, e);
    return u ? `<img class="pm-mini" style="--c:${hc(e)}" src="${u}" alt="">` : '';
  },
  l4MiniMoi = () => {
    const Lk = l4Look(),
      T = l4Titre();
    return `<span class="pm-mini l4-moi" style="--c:${T ? T.c : '#dcc35a'};background:${l4Hex(L4_LOOK.couleurs[Lk.c1][1])}">${l4Esc(l4Nom().slice(0, 1).toUpperCase())}</span>`;
  },
  l4PrixTxt = p =>
    ['or', 'az', 'mb']
      .filter(m => p[m] > 0)
      .map(m => matSep(p[m]) + ' ' + MAT[m].n)
      .join(' + ') || 'gratuit';
// ---- la vitrine 3D de mon perso : un seul cadre, repris à chaque dessin de la page (comme lobby/fiches.js)
function l4Cadre(d, sansTitre) {
  const p = d.querySelector('.l4-place');
  if (!p) return;
  const c = L4P.cadre || (L4P.cadre = document.createElement('div')),
    ti = sansTitre ? null : l4Titre(),
    q = l4PersoCtx(null, sansTitre);
  c.className = 'fi-cadre l4-cadre';
  c.style.setProperty('--c', ti ? ti.c : '#dcc35a');
  L4P.q = {
    type: 'libre',
    cle: q.cle,
    coul: ti ? parseInt(ti.c.slice(1), 16) : 0xdcc35a,
    haut: ti ? 2.3 : 1.95,
    fab: () => {
      const m = mdlOf('l4.perso', q.ctx, q.cle, { cast: false, recv: false });
      m.rotation.y = Math.PI;
      return m;
    }
  };
  p.replaceWith(c);
  if (L4P.plan) return;
  L4P.plan = true;
  Promise.resolve().then(() => {
    L4P.plan = false;
    const k = L4P.cadre;
    if (!k || !k.isConnected || !L4P.q || typeof VITRINE !== 'object') return;
    const mom = $('rnMom'); // l'île se fige sous une vitrine : le petit soleil de la mini-carte n'aurait pas le temps de s'effacer (lobby/rendu-fee.js le remet après)
    if (mom) mom.hidden = true;
    if (VITRINE.ouverte && k.querySelector('canvas')) VITRINE.changer(L4P.q);
    else VITRINE.ouvrir(k, L4P.q);
  });
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'ALLURE : la même page pour l'écran de création et pour « Mon perso » au Hall des héros. sync : ce qui redessine la page
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l4CorpsAllure(d, sync, creation) {
  d.className += ' bp-page l4-allure';
  const Lk = l4Look(),
    K4 = L4_LOOK,
    og = L4P.onglet,
    coul = (k, T, cur) =>
      '<div class="l3-puces">' +
      T.map((c, i) =>
        c[2] === 'rare' && !(typeof l6Teinte === 'function' && l6Teinte(i)) // (lot B) une teinture rare : seulement achetée à l'Atelier de couture
          ? ''
          : `<button class="tchip l3-puce${i === cur ? ' sel' : ''}" type="button" data-k="${k}" data-v="${i}" title="${l4Esc(c[0])}"><i style="background:${l4Hex(c[1])}"></i></button>`
      ).join('') +
      '</div>',
    mots = (k, T, cur) =>
      '<div class="l3-puces">' +
      T.map(
        (n, i) =>
          `<button class="tchip l4-mot${i === cur ? ' sel' : ''}" type="button" data-k="${k}" data-v="${i}">${l4Esc(n)}</button>`
      ).join('') +
      '</div>',
    lab = t => `<label class="l3-lab">${t}</label>`;
  let h = '';
  if (og === 'cheveux')
    h =
      lab('La coiffure') +
      mots('coif', K4.coiffures, Lk.coif) +
      lab('La couleur des cheveux') +
      coul('chev', K4.cheveux, Lk.chev);
  else if (og === 'couleurs')
    h =
      lab('La couleur principale') +
      coul('c1', K4.couleurs, Lk.c1) +
      lab('La deuxième couleur') +
      coul('c2', K4.couleurs, Lk.c2);
  else if (og === 'tenue') {
    const A = l4Tenues();
    h =
      lab('Tes tenues') +
      '<div class="l3-puces">' +
      K4.tenues
        .map(t => {
          const ok = A.includes(t);
          return ok
            ? `<button class="tchip l4-mot${t.id === Lk.tenue ? ' sel' : ''}" type="button" data-k="tenue" data-v="${t.id}">${l4Esc(t.n)}</button>`
            : `<button class="tchip l4-mot l4-ferme" type="button" data-ferme="${l4Esc(t.de === 'marchand' ? 'Chez le marchand ambulant, certains jours' : 'Le cadeau de ' + l4CompNom(t.ami) + ', quand vous serez de grands amis')}">🔒 ${l4Esc(t.n)}</button>`;
        })
        .join('') +
      '</div>';
    const M = l4Maitres();
    if (!creation && M.length)
      h +=
        lab('Ton titre de maître') +
        '<div class="l3-puces">' +
        M.map(
          k =>
            `<button class="tchip l4-mot${l4Titre().k === k ? ' sel' : ''}" type="button" data-titre="${k}" style="--c:${l4Branche(k).c}">« ${l4Esc(L4_SPE[k].titre)} »</button>`
        ).join('') +
        '</div>';
  } else h = lab('Le visage') + mots('vis', K4.visages, Lk.vis) + lab('La peau') + coul('peau', K4.peaux, Lk.peau);
  const ti = l4Titre();
  d.innerHTML =
    '<div class="l4-g"><div class="l4-place"></div>' +
    `<div class="l3-nom"><input id="l4Nom" type="text" maxlength="${L4_T.perso.nom}" value="${l4Esc(l4Nom())}" autocomplete="off" aria-label="Le nom de ton perso"></div>` +
    (creation
      ? ''
      : `<p class="l4-sous">niveau ${l4Niv()}${ti ? ` · <b style="color:${ti.c}">« ${l4Esc(ti.n)} »</b>` : ''}</p>`) +
    '</div><div class="l4-d">' +
    '<div class="pm-seg">' +
    [
      ['visage', 'Visage'],
      ['cheveux', 'Cheveux'],
      ['couleurs', 'Couleurs'],
      ['tenue', 'Tenue']
    ]
      .map(o => `<button type="button" class="${o[0] === og ? 'on' : ''}" data-og="${o[0]}">${o[1]}</button>`)
      .join('') +
    '</div>' +
    h +
    (creation
      ? '<p class="pm-info">Fais tourner ton perso du doigt. Tu pourras tout changer plus tard, au Hall des héros.</p>'
      : '') +
    '</div>';
  l4Cadre(d, creation);
  d.querySelectorAll('button[data-og]').forEach(
    b =>
      (b.onclick = () => {
        L4P.onglet = b.dataset.og;
        bpTic();
        sync();
      })
  );
  d.querySelectorAll('button[data-k]').forEach(
    b =>
      (b.onclick = () => {
        l4Pose(b.dataset.k, b.dataset.k === 'tenue' ? b.dataset.v : +b.dataset.v);
        bpTic();
        sync();
      })
  );
  d.querySelectorAll('button[data-ferme]').forEach(b => (b.onclick = () => toast(b.dataset.ferme)));
  d.querySelectorAll('button[data-titre]').forEach(
    b =>
      (b.onclick = () => {
        l4TitrePorter(b.dataset.titre);
        sync();
      })
  );
  const nom = d.querySelector('#l4Nom');
  if (nom) {
    nom.onkeydown = e => e.stopPropagation();
    nom.onchange = () => {
      l4Pose('nom', nom.value);
      sync();
    };
  }
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// #l4V : l'écran de création ('creation') et la fiche d'un compagnon (sa clé)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l4PageOuvrir(id, page) {
  if (!l4On() || !l4PEl()) return false;
  if (typeof vieFicheFermer === 'function') vieFicheFermer();
  if (typeof qtJournalFermer === 'function') qtJournalFermer();
  if (typeof l3PageFermer === 'function') l3PageFermer();
  $('mapV').hidden = true;
  if (lobOv() && !l4PVu()) return false;
  lGuard = performance.now() + 450;
  L4P.id = id;
  L4P.sig = l4PSig();
  PORTAILMENU.ouvrir(l4PEl(), l4PageDesc(), page || '');
  SND.play('tick');
  return true;
}
function l4PageFermer() {
  if (!l4PVu()) return;
  if (typeof VITRINE === 'object' && VITRINE.fermer) VITRINE.fermer();
  PORTAILMENU.fermer(l4PEl());
  L4P.id = '';
}
const l4CreationOuvrir = () => {
    L4P.onglet = 'visage';
    return l4PageOuvrir('creation', 'allure');
  },
  l4FicheOuvrir = e => (L4_COMP[e] && l4CompLa(e) ? l4PageOuvrir(e) : false);
function l4PSig() {
  const e = L4P.id;
  if (!L4_COMP[e]) return e + '|' + l4PersoCtx().cle + '|' + L4P.onglet;
  const c = l4C(e);
  return [e, c.c, c.a, Math.floor(c.am), c.lu, l4Equipe().join(), l4BatNiv(e), save.gold, save.az, save.mb].join('|');
}
function l4PageSync(force) {
  if (!l4PVu()) return;
  if (!l4On()) return l4PageFermer();
  const sg = l4PSig();
  if (!force && sg === L4P.sig) return;
  L4P.sig = sg;
  PORTAILMENU.dessiner(l4PEl(), l4PageDesc());
}
// au début : l'écran de création s'ouvre tout seul, une fois, quand on est tranquille sur l'île (pas dans les tests des autres lots : window.__nosel)
function l4CreationTick(now) {
  if (l4Cree() || L4P.auto || window.__nosel || !LB.on || lobOv()) return;
  if (!L4P.vu) L4P.vu = now;
  if (now - L4P.vu < 2500) return;
  L4P.auto = 1;
  l4CreationOuvrir();
}
function l4PageDesc() {
  const id = L4P.id,
    base = {
      id: 'l4-' + id,
      ids: { fermer: 'l4X' },
      monnaies: [],
      pages: {},
      jouer: null,
      largeur: 640,
      largeurLab: 116,
      tic: bpTic,
      fermer: l4PageFermer
    };
  if (id === 'creation')
    return Object.assign(base, {
      titre: 'Crée ton perso',
      sous: 'C’est toi qui joues. Les six héros deviennent tes compagnons.',
      lignes: [{ id: 'allure', nom: 'Allure', titre: l4Nom(), sous: 'visage, coiffure, couleurs, tenue' }],
      pages: {
        allure: {
          titre: 'Crée ton perso',
          largeur: 760,
          corps: d => l4CorpsAllure(d, () => l4PageSync(true), true),
          action: () => ({
            texte: l4Cree() ? 'C’EST BIEN MOI' : 'C’EST MOI !',
            sous: 'il part Neutre : ses éléments s’achètent au Hall des éléments',
            fait: () => {
              const nom = l4PEl().querySelector('#l4Nom');
              if (nom) l4Pose('nom', nom.value);
              if (!l4Cree()) l4Creer();
              l4PageFermer();
            },
            second: {
              texte: '🎲 Au hasard',
              fait: () => {
                l4Hasard();
                l4PageSync(true);
              }
            }
          })
        }
      }
    });
  // ---- la fiche d'un compagnon
  const e = id,
    D = L4_COMP[e],
    c = l4C(e),
    P = l4Palier(e),
    suit = l4Equipe().includes(e),
    bn = l4BatNiv(e),
    il = l4Elle(e) ? 'elle' : 'il',
    neuf = l4ConfNeuves(e),
    boutique = (q, nom, titre) => {
      const why = l4CompUpPourquoi(e, q),
        max = c[q] >= L4_T.comp.nivMax;
      return {
        id: q === 'c' ? 'comp' : 'arme',
        nom,
        titre: titre + ' · niv. ' + c[q],
        sous: max ? 'au maximum' : why || 'niveau ' + l4CompMax(e) + ' au plus : celui de son bâtiment',
        prix: max
          ? undefined
          : {
              texte: l4PrixTxt(l4CompPrix(e, q)),
              desactive: !!why,
              fait: () => {
                l4CompUp(e, q);
                l4PageSync(true);
              }
            }
      };
    };
  return Object.assign(base, {
    titre: l4CompNom(e),
    niveau: P.nom,
    sous: ROLE[e] + ' · ' + D.travail + '.',
    monnaies: [
      BPOR(),
      { texte: matSep(matStock('az')) + ' ' + MAT.az.n, couleur: MAT.az.c },
      { texte: matSep(matStock('mb')) + ' ' + MAT.mb.n, couleur: MAT.mb.c }
    ],
    lignes: [
      {
        id: 'ami',
        nom: 'Amitié',
        image: l4Mini(e),
        titre: P.nom + (P.suivant ? ' · ' + Math.floor(P.am) + ' sur ' + P.suivant : ' · au plus haut'),
        sous: neuf
          ? il.replace(/^./, x => x.toUpperCase()) + ' a quelque chose à te confier'
          : 'plus tu joues avec ' + (l4Elle(e) ? 'elle' : 'lui') + ', plus ' + il + ' se confie',
        pastille: neuf ? 'new' : ''
      },
      boutique('c', 'Compétence', KIT[e].skill),
      boutique('a', 'Son arme', 'Son arme'),
      {
        id: 'travail',
        nom: 'Travail',
        titre:
          bn < 1
            ? 'En attendant ' + D.batN
            : l4BonusBranche(e)
              ? '+' + L4_T.comp.bonus[c.c] + ' % ' + D.bonusN
              : D.travail,
        sous:
          bn < 1
            ? 'sa boutique et son travail ouvriront avec son bâtiment'
            : suit
              ? il + ' ne travaille pas : ' + il + ' part avec toi'
              : il + ' y travaille en ce moment'
      },
      {
        id: 'suit',
        nom: 'Avec toi',
        titre: suit
          ? il.replace(/^./, x => x.toUpperCase()) + ' part avec toi'
          : il.replace(/^./, x => x.toUpperCase()) + ' reste sur l’île',
        sous:
          l4Places() +
          (l4Places() > 1 ? ' places' : ' place') +
          ' · ' +
          (l4Places() < L4_T.comp.places.length
            ? 'la deuxième au niveau ' + L4_T.comp.places[1] + ' de l’île'
            : 'deux compagnons au plus'),
        prix: {
          texte: suit ? 'Laisser' : 'Emmener',
          fait: () => {
            l4Emmener(e);
            l4PageSync(true);
          }
        }
      }
    ],
    pages: { ami: { titre: l4CompNom(e) + ' et toi', largeur: 660, corps: d => l4CorpsAmi(d, e) } }
  });
}
// la page de l'amitié : la jauge, les cinq paliers, ce qu'il a confié
function l4CorpsAmi(d, e) {
  d.className += ' bp-page l4-ami';
  const P = l4Palier(e),
    D = L4_COMP[e],
    T = L4_T.comp.amitie.paliers,
    max = T[T.length - 1],
    te = l4TenueAmi(e),
    conf = [1, 2, 4];
  let h =
    `<div class="l4-jauge" style="--c:${hc(e)}"><i style="width:${Math.min(100, (P.am / max) * 100).toFixed(1)}%"></i>` +
    T.map(
      (v, i) =>
        `<span style="left:${((v / max) * 100).toFixed(1)}%" class="${P.p >= i ? 'ok' : ''}" title="${l4Esc(L4_AMITIE[i])}"></span>`
    ).join('') +
    '</div>' +
    `<p class="l4-sous"><b>${l4Esc(P.nom)}</b> · ${Math.floor(P.am)} points${P.suivant ? ' · encore ' + Math.ceil(P.suivant - P.am) + ' pour « ' + l4Esc(L4_AMITIE[P.p + 1].toLowerCase()) + ' »' : ''}</p>`;
  for (let p = 1; p < T.length; p++) {
    const ok = P.p >= p,
      k = conf.indexOf(p);
    h += bpRow(
      'p' + p,
      (ok ? '' : '🔒 ') + l4Esc(L4_AMITIE[p]),
      k >= 0
        ? ok
          ? '« ' + l4Esc(D.histoire[k]) + ' »'
          : 'une confidence'
        : ok
          ? 'Sa tenue pour toi : ' + l4Esc(te.n) + ' (dans tes tenues)'
          : 'un cadeau : une tenue'
    );
  }
  d.innerHTML =
    h +
    (typeof qsAmiHtml === 'function' ? qsAmiHtml(e) : '') + // (lot A) ses quêtes et son histoire
    `<p class="pm-info">Une partie finie avec ${l4Esc(l4CompNom(e))} : +${L4_T.comp.amitie.partie} (gagnée : +${L4_T.comp.amitie.partie + L4_T.comp.amitie.victoire}). Lui parler, une fois par jour : +${L4_T.comp.amitie.bonjour}.</p>`;
  l4ConfLues(e); // ses confidences sont sous les yeux : lues
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// MON ARBRE AUX 12 SPÉCIALITÉS (Hall des héros)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l4CorpsArbre(d) {
  d.className += ' bp-page l4-arbre';
  const s = l4S(),
    N = l4Niveau(),
    C = L4_T.arbre.couts,
    Br = L4_BRANCHES.find(b => b.id === L4P.br) || L4_BRANCHES[0],
    pips = k =>
      '<span class="l4-pips">' + C.map((_, j) => `<i class="${j < l4Cases(k) ? 'on' : ''}"></i>`).join('') + '</span>';
  let h =
    '<div class="l4-haut"><div class="pm-seg l4-pre">' +
    s.arbre
      .map(
        (_, i) =>
          `<button type="button" class="${i === s.pre ? 'on' : ''}" data-pre="${i}">Préréglage ${i + 1}</button>`
      )
      .join('') +
    '</div>' +
    `<p class="l4-pts"><b>${l4Libres()}</b> ${l4Libres() > 1 ? 'points libres' : 'point libre'} sur ${l4Points()} · niveau ${N.niv}` +
    (N.pour
      ? ` <span class="l4-xp"><i style="width:${((N.dans / N.pour) * 100).toFixed(0)}%"></i></span> ${N.dans} / ${N.pour} XP`
      : ' (maximum)') +
    '</p></div>' +
    '<div class="l4-brs">' +
    L4_BRANCHES.map(
      B =>
        `<button type="button" class="l4-br${B.id === Br.id ? ' sel' : ''}" style="--c:${B.c}" data-br="${B.id}"><b>${B.n}</b>${B.spe.map(k => `<small>${l4Esc(L4_SPE[k].n)} ${pips(k)}</small>`).join('')}</button>`
    ).join('') +
    '</div><div class="l4-spes">';
  for (const k of Br.spe) {
    const S = L4_SPE[k],
      n = l4Cases(k),
      why = l4CasePourquoi(k);
    h +=
      `<div class="l4-spe${n >= C.length ? ' maitre' : ''}" style="--c:${Br.c}"><h4>${l4Esc(S.n)} <em>${n} / ${C.length}</em></h4><p class="l4-role">${l4Esc(S.role)}</p>` +
      S.cases
        .map((c, j) => {
          const pris = j < n,
            prochaine = j === n;
          return (
            `<div class="l4-case${pris ? ' pris' : prochaine ? ' next' : ''}" data-case="${k}-${j}"><span><b>${pris ? '✓ ' : ''}${l4Esc(c[0])}</b><small>${l4Esc(l4CaseTexte(k, j))}</small></span>` +
            (prochaine
              ? `<button class="bp-b or" type="button" data-prendre="${k}"${why ? ' disabled' : ''} title="${l4Esc(why)}">${C[j]} pt${C[j] > 1 ? 's' : ''}</button>`
              : pris
                ? ''
                : `<em>${C[j]} pt${C[j] > 1 ? 's' : ''}</em>`) +
            '</div>'
          );
        })
        .join('') +
      `<p class="l4-titre">${n >= C.length ? '★ Maîtrisée : tu portes le titre' : 'Au bout : le titre'} « ${l4Esc(S.titre)} »</p></div>`;
  }
  h += '</div><h4 class="l3-niv">Les duos cachés</h4><div class="l4-duos">';
  const duos = l4Duos();
  // d'abord ceux de la branche regardée, puis les ouverts
  duos
    .slice()
    .sort(
      (a, b) =>
        b.ouvert - a.ouvert ||
        Br.spe.includes(b.a) + Br.spe.includes(b.b) - (Br.spe.includes(a.a) + Br.spe.includes(a.b))
    )
    .forEach(D => {
      h += D.ouvert
        ? `<div class="l4-duo ok"><b>★ ${l4Esc(D.n)}</b><small>${l4Esc(L4_SPE[D.a].n)} + ${l4Esc(L4_SPE[D.b].n)} · ${l4Esc(D.t)}</small></div>`
        : `<div class="l4-duo"><b>???</b><small>${l4Esc(D.indice)}</small></div>`;
    });
  h +=
    '</div>' +
    `<p class="pm-info">${L4_T.arbre.duo} points dans deux spécialités qui vont bien ensemble ouvrent un talent caché : ${duos.filter(D => D.ouvert).length} sur ${duos.length} déjà trouvé${duos.filter(D => D.ouvert).length > 1 ? 's' : ''}. Ton arbre servira dans les parties quand ton perso y entrera.</p>`;
  d.innerHTML = h;
  d.querySelectorAll('button[data-pre]').forEach(
    b =>
      (b.onclick = () => {
        l4PreChoisir(+b.dataset.pre);
        batSync();
      })
  );
  d.querySelectorAll('button[data-br]').forEach(
    b =>
      (b.onclick = () => {
        L4P.br = b.dataset.br;
        bpTic();
        batSync();
      })
  );
  d.querySelectorAll('button[data-prendre]').forEach(
    b =>
      (b.onclick = () => {
        l4CasePrendre(b.dataset.prendre);
        batSync();
      })
  );
}
// ---- mes compagnons (Hall des héros) : qui part avec moi
function l4CorpsComps(d) {
  d.className += ' bp-page l4-comps';
  const eq = l4Equipe();
  d.innerHTML =
    `<p class="l4-sous">Avec toi : <b>${eq.length} sur ${l4Places()}</b>` +
    (l4Places() < L4_T.comp.places.length
      ? ' · la deuxième place au niveau ' + L4_T.comp.places[1] + ' de l’île'
      : '') +
    '</p>' +
    L4_COMPS.map(e => {
      const D = L4_COMP[e],
        why = l4CompPourquoi(e),
        suit = eq.includes(e),
        c = l4C(e);
      return (
        `<div class="bp-r l4-comp${why ? ' ferme' : ''}" data-k="${e}">${l4Mini(e)}<span><b style="color:${hc(e)}">${l4Esc(l4CompNom(e))} <em>${ROLE[e]}</em></b><small>` +
        l4Esc(
          why ||
            (suit
              ? 'part avec toi'
              : l4BatNiv(e) < 1
                ? 'attend devant le chantier : ' + D.batN
                : D.travail + (l4BonusBranche(e) ? ' · +' + L4_T.comp.bonus[c.c] + ' % ' + D.bonusN : '')) +
              ' · ' +
              l4Palier(e).nom.toLowerCase()
        ) +
        '</small></span>' +
        (why
          ? '<em class="l3-bt">' + (typeof l5Absent === 'function' && l5Absent(e) ? '⛵' : '🔒') + '</em>'
          : bpBtn('l4fiche" data-e="' + e, 'Fiche') +
            bpBtn('l4emm" data-e="' + e, suit ? 'Laisser' : 'Emmener', false, suit ? '' : 'or')) +
        '</div>'
      );
    }).join('') +
    '<p class="pm-info">Chaque compagnon a son bâtiment, qui est sa boutique : il y travaille quand il ne part pas avec toi. Celui qui part avec toi marche à tes côtés sur l’île.</p>';
  d.querySelectorAll('button[data-a="l4emm"]').forEach(
    b =>
      (b.onclick = () => {
        l4Emmener(b.dataset.e);
        batSync();
      })
  );
  d.querySelectorAll('button[data-a="l4fiche"]').forEach(
    b =>
      (b.onclick = () => {
        const e = b.dataset.e;
        batFermer();
        l4FicheOuvrir(e);
      })
  );
}
// ---- les éléments de mon perso : acheter (Hall des éléments), choisir (Hall des héros, portail). sync : ce qui redessine ; achat : on peut acheter ici
function l4ElemHtml(achat) {
  const cur = l4El(),
    prix = l4ElPrix(),
    why = matPourquoi(prix);
  return ['neutre']
    .concat(HEROS)
    .map(e => {
      const a = e === 'neutre' || l4ElA(e);
      return bpRow(
        'el-' + e,
        `<span style="color:${EL[e].c}">${EL[e].n}</span>`,
        e === 'neutre'
          ? 'ton perso part sans élément'
          : a
            ? 'à ton perso'
            : achat
              ? 'à acheter une fois'
              : 'à acheter au Hall des éléments',
        a
          ? bpBtn('l4el" data-e="' + e, e === cur ? 'Choisi ✓' : 'Choisir', e === cur, e === cur ? '' : 'or')
          : achat
            ? bpBtn('l4ela" data-e="' + e, l4PrixTxt(prix), !!why, 'or')
            : '<em class="l3-bt">🔒</em>'
      );
    })
    .join('');
}
function l4ElemLier(d, sync) {
  d.querySelectorAll('button[data-a="l4el"]').forEach(
    b =>
      (b.onclick = () => {
        l4ElChoisir(b.dataset.e);
        sync();
      })
  );
  d.querySelectorAll('button[data-a="l4ela"]').forEach(
    b =>
      (b.onclick = () => {
        l4ElAcheter(b.dataset.e);
        sync();
      })
  );
}
const l4PageElem = achat => ({
  titre: 'Les éléments de ' + l4Nom(),
  largeur: 600,
  monnaies: [BPOR()],
  corps: d => {
    d.className += ' bp-page l4-elems';
    d.innerHTML =
      l4ElemHtml(achat) +
      '<p class="pm-info">Ton perso n’a pas d’élément à lui : il part Neutre, et prend avant chaque partie un des éléments achetés ici.</p>';
    l4ElemLier(d, batSync);
  }
});
// ---------------------------------------------------------------------------------------------------------------------------------------------
// ce qui change dans les panneaux d'avant tant que le lot est allumé ; éteint : le panneau d'avant, tel quel
// ---------------------------------------------------------------------------------------------------------------------------------------------
{
  // ---- le Hall des héros devient chez moi
  const hall = BATD.hall;
  BATD.hall = () => {
    const D = hall();
    if (!l4On()) return D;
    const N = l4Niveau(),
      ti = l4Titre(),
      eq = l4Equipe(),
      la = L4_COMPS.filter(l4CompLa),
      cree = l4Cree(),
      neuf = la.some(e => l4ConfNeuves(e));
    return {
      titre: 'Hall des héros · chez ' + (cree ? l4Nom() : 'toi'),
      sous: 'Chez toi : ton perso, son arbre, ses tenues, tes compagnons.',
      mon: [],
      lignes: [
        cree
          ? {
              id: 'perso',
              nom: 'Mon perso',
              image: l4MiniMoi(),
              titre: l4Nom() + ' · niveau ' + N.niv + (ti ? ' · « ' + ti.n + ' »' : ''),
              sous:
                l4TenueD(l4Look().tenue).n +
                ' · ' +
                EL[l4El()].n +
                ' · ' +
                l4Tenues().length +
                ' tenues sur ' +
                L4_LOOK.tenues.length
            }
          : {
              id: 'creer',
              nom: 'Mon perso',
              or: true,
              titre: 'Crée ton perso',
              sous: 'visage, coiffure, couleurs, tenue',
              fait: () => {
                batFermer();
                l4CreationOuvrir();
              }
            },
        {
          id: 'arbre12',
          nom: 'Mon arbre',
          grise: !cree,
          titre: l4Libres() + (l4Libres() > 1 ? ' points libres' : ' point libre') + ' sur ' + l4Points(),
          sous: 'préréglage ' + (l4S().pre + 1) + ' : ' + l4PreResume(),
          pastille: cree && l4Libres() > 0 ? 'up' : ''
        },
        {
          id: 'comps',
          nom: 'Compagnons',
          image: eq.length ? l4Mini(eq[0]) : '',
          titre: eq.length
            ? eq.map(l4CompNom).join(' et ') + (eq.length > 1 ? ' partent' : ' part') + ' avec toi'
            : 'Personne ne part avec toi',
          sous: la.length + ' sur ' + L4_COMPS.length + ' ont rejoint le crew',
          pastille: neuf ? 'new' : ''
        },
        {
          id: 'heros',
          nom: 'Héros',
          image: D.lignes[0].image,
          titre: D.lignes[0].titre,
          sous: 'pour les parties d’aujourd’hui, en attendant ton perso'
        }
      ],
      pages: {
        perso: {
          titre: 'Mon perso',
          largeur: 760,
          corps: d => l4CorpsAllure(d, batSync, false)
        },
        arbre12: {
          titre: 'Mon arbre · 12 spécialités',
          largeur: 800,
          corps: l4CorpsArbre,
          action: () => ({
            texte: 'TOUT REPRENDRE',
            sous: L4_T.arbre.reprendre
              ? L4_T.arbre.reprendre + ' or'
              : 'gratuit · les points du préréglage ' + (l4S().pre + 1) + ' reviennent',
            desactive: !l4Depense(),
            raison: 'Aucun point dépensé dans ce préréglage',
            fait: () => l4Reprendre() && batSync()
          })
        },
        comps: { titre: 'Mes compagnons', largeur: 720, corps: l4CorpsComps },
        heros: D.pages.heros,
        elem: D.pages.elem
      }
    };
  };
  // ---- la Mine d'Alzium : la boutique de Roc
  const ligneComp = e => ({
    id: 'l4c',
    nom: l4CompNom(e),
    image: l4Mini(e),
    titre: 'Sa boutique · ' + KIT[e].skill + ' niv. ' + l4C(e).c,
    sous: l4Travaille(e)
      ? 'il y travaille : +' + L4_T.comp.bonus[l4C(e).c] + ' % ' + L4_COMP[e].bonusN
      : (l4Elle(e) ? 'elle' : 'il') + ' part avec toi',
    fait: () => {
      batFermer();
      if (typeof l3PageFermer === 'function') l3PageFermer();
      l4FicheOuvrir(e);
    }
  });
  const mine = BATD.mine;
  BATD.mine = () => {
    const D = mine();
    if (l4On() && l4CompLa('terre')) D.lignes = D.lignes.concat([ligneComp('terre')]);
    return D;
  };
  // (lobby/bientot-panneaux.js) le Moulin, la Serre céleste bâtis : la ligne du compagnon dont c'est le bâtiment
  window.l4LigneBat = (R, id) => {
    if (!l4On()) return;
    const e = L4_COMPS.find(x => L4_COMP[x].bat === id);
    if (e && l4CompLa(e))
      R.lignes = R.lignes.concat([
        Object.assign(ligneComp(e), {
          // (lot B) Braise, Ondine, Volt : il ou elle ; leur travail n'a pas de bonus de production
          sous: l4Travaille(e)
            ? (l4Elle(e) ? 'elle' : 'il') +
              ' y travaille' +
              (l4BonusBranche(e) ? ' : +' + L4_T.comp.bonus[l4C(e).c] + ' % ' + L4_COMP[e].bonusN : '')
            : (l4Elle(e) ? 'elle' : 'il') + ' part avec toi'
        })
      ]);
  };
  // ---- le Hall des éléments : les éléments de mon perso s'y achètent
  const elem = BATD.elem;
  BATD.elem = () => {
    const D = elem();
    if (!l4On() || !l4Cree()) return D;
    D.lignes = [
      {
        id: 'l4el',
        nom: 'Mon perso',
        image: l4MiniMoi(),
        titre: l4S().els.length + ' éléments sur ' + HEROS.length + ' · il porte : ' + EL[l4El()].n,
        sous: l4S().els.length < HEROS.length ? 'le prochain : ' + l4PrixTxt(l4ElPrix()) : 'il les a tous'
      }
    ].concat(D.lignes);
    D.pages = Object.assign({}, D.pages, { l4el: l4PageElem(true) });
    return D;
  };
}
// ---- le portail (lobby/portail.js : ptDesc) : la ligne « Mon perso » : le préréglage (gratuit), l'élément, les compagnons
function l4Portail(o, jeu) {
  if (!l4On() || !l4Cree()) return;
  const eq = l4Equipe(),
    sync = () => {
      portailSync();
    };
  o.lignes.splice(1, 0, {
    id: 'l4',
    nom: 'Mon perso',
    image: l4MiniMoi(),
    titre: l4Nom() + ' · niv. ' + l4Niv() + ' · ' + EL[l4El()].n,
    sous:
      'préréglage ' +
      (l4S().pre + 1) +
      ' : ' +
      l4PreResume() +
      (eq.length ? ' · avec ' + eq.map(l4CompNom).join(' et ') : '')
  });
  o.pages.l4 = {
    titre: 'Mon perso',
    corps: d => {
      d.className += ' bp-page l4-port';
      const s = l4S();
      d.innerHTML =
        '<label class="l3-lab">Le préréglage de ton arbre (on en change gratuitement ici)</label>' +
        s.arbre
          .map((_, i) =>
            bpRow(
              'pre' + i,
              'Préréglage ' + (i + 1),
              l4Esc(l4PreResume(i)),
              bpBtn('l4pre" data-i="' + i, i === s.pre ? 'Choisi ✓' : 'Choisir', i === s.pre, i === s.pre ? '' : 'or')
            )
          )
          .join('') +
        '<label class="l3-lab">Son élément pour cette partie</label><div class="pm-puces">' +
        ['neutre']
          .concat(HEROS)
          .map(e =>
            e === 'neutre' || l4ElA(e)
              ? `<button class="pm-puce${e === l4El() ? ' on' : ''}" type="button" style="--c:${EL[e].c}" data-el="${e}">${EL[e].n}</button>`
              : `<button class="pm-puce lock" type="button" style="--c:${EL[e].c}" data-lock="${e}">${EL[e].n}</button>`
          )
          .join('') +
        '</div><label class="l3-lab">Tes compagnons (' +
        eq.length +
        ' sur ' +
        l4Places() +
        ')</label><div class="pm-puces">' +
        L4_COMPS.filter(l4CompLa)
          .map(
            e =>
              `<button class="pm-puce${eq.includes(e) ? ' on' : ''}" type="button" style="--c:${hc(e)}" data-comp="${e}">${l4Esc(l4CompNom(e))}</button>`
          )
          .join('') +
        '</div><p class="pm-info">Pour l’instant, la partie se joue encore avec ton héros : ton perso, son arbre et ses compagnons y entreront plus tard. L’XP de la partie va déjà à ton perso, et l’amitié à tes compagnons.</p>';
      d.querySelectorAll('button[data-a="l4pre"]').forEach(
        b =>
          (b.onclick = () => {
            l4PreChoisir(+b.dataset.i);
            sync();
          })
      );
      d.querySelectorAll('button[data-el]').forEach(
        b =>
          (b.onclick = () => {
            l4ElChoisir(b.dataset.el);
            sync();
          })
      );
      d.querySelectorAll('button[data-lock]').forEach(
        b =>
          (b.onclick = () =>
            toast('Élément ' + EL[b.dataset.lock].n + ' : il s’achète pour ton perso au Hall des éléments'))
      );
      d.querySelectorAll('button[data-comp]').forEach(
        b =>
          (b.onclick = () => {
            l4Emmener(b.dataset.comp);
            sync();
          })
      );
    }
  };
}
