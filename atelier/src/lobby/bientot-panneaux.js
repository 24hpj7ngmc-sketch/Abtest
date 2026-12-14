// [lobby/bientot-panneaux.js] (le livre, lot 3) Les pages : la petite page « Bientôt » d'un chantier (son nom, son rôle en une ligne, le niveau où il s'ouvrira), les panneaux du Moulin
// et de la Serre céleste (bâtir, récolter, améliorer), et ce qui s'ajoute aux panneaux d'avant tant que le lot est allumé : la Mine d'Alzium, le marchand ambulant (4 offres du jour),
// le siège du crew au Palais (nom, blason, couleurs, adjoints, invités), la boutique des nouveaux bâtiments à l'Atelier des bâtisseurs. Même menu que la carte (PORTAILMENU), dans #l3V.
const LP = { id: '', sig: '' };
const lpEl = () => $('l3V'),
  lpVu = () => !!lpEl() && !lpEl().hidden,
  lpEsc = s => PORTAILMENU.esc(s),
  lpMon = m => ({ texte: matSep(matStock(m)) + ' ' + MAT[m].n, couleur: MAT[m].c }),
  // un prix en une phrase : « 900 or + 60 Alzium »
  lpPrix = p =>
    ['or', 'az', 'mb']
      .filter(m => p[m] > 0)
      .map(m => matSep(p[m]) + ' ' + MAT[m].n)
      .join(' + ') || 'gratuit',
  lpDuree = ms => {
    const m = Math.ceil(ms / 60000);
    return ms < 60000 ? 'moins d’une minute' : m >= 90 ? Math.round(m / 60) + ' h' : m + ' min';
  };
function l3PageOuvrir(id) {
  if (l3Port(id) && typeof l5PageOuvrir === 'function') return l5PageOuvrir(); // (le livre, lot 5) la page du Port des nuages
  if (!l3On() || !lpEl() || !l3Def(id)) return;
  if (typeof vieFicheFermer === 'function') vieFicheFermer();
  if (typeof qtJournalFermer === 'function') qtJournalFermer();
  $('mapV').hidden = true;
  if (lobOv() && !lpVu()) return;
  lGuard = performance.now() + 450;
  LP.id = id;
  LP.sig = lpSig();
  PORTAILMENU.ouvrir(lpEl(), l3PageDesc(), '');
  SND.play('tick');
}
function l3PageFermer() {
  if (!lpVu()) return;
  PORTAILMENU.fermer(lpEl());
  LP.id = '';
}
// ce qui change la page ouverte : l'état, le niveau, la réserve, les minutes du chantier
function lpSig() {
  const id = LP.id;
  if (!l3Ouv(id)) return id;
  const b = l3B(id);
  return [id, l3Etat(id), b.l, Math.floor(b.r), b.fin ? Math.ceil((b.fin - Date.now()) / 60000) : 0, save.gold]
    .concat(typeof l6PageSig === 'function' ? [l6PageSig(id)] : []) // (lot B) ce qui change sa page (minuteries, gestes du jour)
    .join('|');
}
function l3PageSync(force) {
  if (!lpVu()) return;
  if (!l3On()) return l3PageFermer();
  const sg = lpSig();
  if (!force && sg === LP.sig) return;
  LP.sig = sg;
  PORTAILMENU.dessiner(lpEl(), l3PageDesc());
}
function l3PageDesc() {
  const id = LP.id,
    D = l3Def(id),
    e = l3Etat(id),
    ile = l3Ile(),
    base = {
      id: 'l3-' + id,
      ids: { fermer: 'l3X' },
      titre: D.n,
      monnaies: [],
      pages: {},
      jouer: null,
      largeur: 640,
      largeurLab: 104,
      tic: bpTic,
      fermer: l3PageFermer
    },
    ouverture = {
      id: 'niv',
      nom: 'Ouverture',
      titre: 'Au niveau ' + D.niv + ' de l’île',
      sous:
        (D.prop ? 'une proposition, pas encore tranchée · ' : '') +
        (ile >= D.niv ? 'ton île a le niveau qu’il faut' : 'ton île est au niveau ' + ile)
    };
  // ---- un chantier fermé : la petite page « Bientôt »
  if (e === 'bientot') {
    const s = l3S(),
      n = D.fam ? L3_BAT.filter(O => O.fam === D.fam).length : /^terrain/.test(id) ? 3 : 1,
      L = [
        {
          id: 'role',
          nom: 'Rôle',
          titre: D.role,
          sous: L3_Q[D.q] + (n > 1 ? ' · il y en aura ' + n + ' sur l’île' : '')
        },
        ouverture
      ];
    if (id === 'nid' && s.oeufs > 0)
      L.push({
        id: 'oeufs',
        nom: 'Œufs',
        titre: s.oeufs + (s.oeufs > 1 ? ' œufs de dragon l’attendent' : ' œuf de dragon l’attend'),
        sous: 'achetés au marchand ambulant, gardés au chaud'
      });
    if (id === 'couture' && s.tenues.length)
      L.push({
        id: 'tenues',
        nom: 'Ta malle',
        titre: s.tenues.join(', '),
        sous: 'des tenues pour ton perso, gardées en attendant'
      });
    return Object.assign(base, {
      niveau: '🔒 Bientôt',
      sous: 'Le chantier est fermé. Il s’ouvrira quand son contenu sera prêt.',
      lignes: L
    });
  }
  // ---- (lot B) les bâtiments qui s'ouvrent : leur page (lobby/batis-panneaux.js)
  if (typeof l6PageDesc === 'function' && l6Ouv(id)) return l6PageDesc(base, id, e, ouverture);
  // ---- le Moulin, la Serre céleste
  const b = l3B(id),
    why = l3Pourquoi(id),
    l1 = b.l + 1,
    mon = [BPOR()].concat(id === 'serre' ? [BPEC(tHero)] : [], [lpMon('az'), lpMon('mb')]),
    pageAmel = {
      titre: (b.l ? 'Améliorer · ' : 'Bâtir · ') + D.n,
      largeur: 560,
      monnaies: mon,
      corps: d => {
        d.className += ' bp-page';
        d.innerHTML =
          bpRow(
            'niv',
            b.l ? 'Niveau ' + l1 : D.n,
            l3TauxTexte(id, l1) +
              (b.l ? ' (aujourd’hui ' + l3TauxTexte(id, b.l) + ')' : '') +
              ' · jusqu’à ' +
              L3_T[id].plafond +
              ' heures gardées'
          ) +
          bpRow('prix', 'Prix', 'chantier : ' + lpDuree(l3Duree(l1)), matPrixHTML(l3Prix(id, l1))) +
          `<p class="pm-info">${lpEsc(D.role)} On ramasse en passant devant.</p>`;
      },
      action: () => ({
        texte: b.l ? 'AMÉLIORER ›' : 'BÂTIR ›',
        desactive: !!why,
        raison: why,
        id: 'l3Go',
        fait: () => {
          if (l3Batir(id)) l3PageFermer();
        }
      })
    };
  if (e === 'abatir')
    return Object.assign(base, {
      niveau: 'à bâtir',
      sous: D.role,
      monnaies: mon,
      lignes: [
        {
          id: 'amel',
          nom: 'Bâtir',
          titre: l3TauxTexte(id, 1),
          sous: lpPrix(l3Prix(id, 1)) + ' · chantier : ' + lpDuree(l3Duree(1)),
          amel: !why
        },
        ouverture
      ],
      pages: { amel: pageAmel }
    });
  if (e === 'chantier')
    return Object.assign(base, {
      niveau: 'en chantier',
      sous: D.role,
      monnaies: mon,
      lignes: [
        {
          id: 'chan',
          nom: 'Chantier',
          titre: 'Les bâtisseurs travaillent',
          sous: 'encore ' + lpDuree(Math.max(0, b.fin - Date.now())) + ' · il produira ' + l3TauxTexte(id, 1)
        }
      ]
    });
  const n = Math.floor(b.r),
    R = Object.assign(base, {
      niveau: 'niv. ' + b.l,
      sous: D.role,
      monnaies: mon,
      lignes: [
        {
          id: 'recolte',
          nom: 'Récolte',
          titre: l3TauxTexte(id),
          sous: 'en réserve : ' + n + ' sur ' + l3Plafond(id) + ' · on ramasse en passant',
          prix: {
            texte: n >= 1 ? 'Ramasser' : 'Vide',
            desactive: n < 1,
            fait: () => {
              l3Recolter(id, true);
              l3PageSync(true);
            }
          }
        },
        b.fin > 0
          ? {
              id: 'chan',
              nom: 'Chantier',
              titre: 'Vers le niveau ' + l1,
              sous: 'encore ' + lpDuree(Math.max(0, b.fin - Date.now()))
            }
          : b.l >= 6
            ? { id: 'max', nom: 'Améliorer', titre: 'Niveau maximum', sous: '', grise: true }
            : {
                id: 'amel',
                nom: 'Améliorer',
                titre: 'Niveau ' + l1 + ' : ' + l3TauxTexte(id, l1),
                sous: why || lpPrix(l3Prix(id, l1)),
                amel: !why
              }
      ],
      pages: b.fin > 0 || b.l >= 6 ? {} : { amel: pageAmel }
    });
  if (typeof l4LigneBat === 'function') l4LigneBat(R, id); // (le livre, lot 4) la boutique du compagnon dont c'est le bâtiment (lobby/perso-panneaux.js)
  return R;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// ce qui s'ajoute aux panneaux d'avant (lobby/batpanneau.js, lobby/atelier.js) tant que le lot est allumé ; éteint : le panneau d'avant, tel quel
// ---------------------------------------------------------------------------------------------------------------------------------------------
{
  // ---- la Mine d'Alzium
  const mine = BATD.mine;
  BATD.mine = () => {
    const D = mine();
    if (!l3On()) return D;
    const B = BATO.B;
    D.sous = 'Elle produit de l’Alzium à chaque partie terminée, et un peu avec le temps. L’or, lui, vient du Moulin.';
    if (B && D.lignes[0]) D.lignes[0].titre = '+' + HV.mine.per(lvOf(B)) + ' Alzium par partie';
    D.mon = [lpMon('az')];
    return D;
  };
  // ---- le marchand ambulant : quatre offres par jour, dont une rare ; chacune s'achète une fois
  const marchand = BATD.marchand;
  BATD.marchand = () => {
    if (!l3On()) return marchand();
    return {
      sous: 'Il passe d’île en île : quatre offres par jour, dont une trouvaille rare. Demain, il aura autre chose.',
      lignes: l3Offres().map(O => {
        const p = l3OffrePrix(O),
          pris = l3OffrePrise(O.id),
          deja = !!(O.don.bourse && save.boost);
        return {
          id: 'o-' + O.id,
          nom: O.rare ? 'Rare ★' : 'Offre',
          titre: O.n,
          sous: O.s,
          grise: pris,
          prix: {
            texte: pris ? 'Acheté' : deja ? 'Déjà prête' : lpPrix(p),
            desactive: pris || deja || !matPeut(p),
            fait: () => {
              l3Acheter(O.id);
              batSync();
            }
          }
        };
      }),
      mon: [lpMon('az'), lpMon('mb')], // (pas d'éclats : aucune offre ne se paie en éclats, et quatre pastilles débordent)
      pages: {}
    };
  };
  // ---- le Palais : le siège du crew
  const maison = BATD.maison;
  BATD.maison = () => {
    const D = maison();
    if (!l3On() || (typeof D.titre === 'string' && D.titre.startsWith('Appart de'))) return D;
    const G = l3Siege();
    D.lignes.unshift({
      id: 'siege',
      nom: 'Siège',
      titre: G.nom,
      sous:
        'blason : ' +
        L3_BLASONS[G.bl].toLowerCase() +
        ' · ' +
        L3_COULEURS[G.c1][0].toLowerCase() +
        ' et ' +
        L3_COULEURS[G.c2][0].toLowerCase() +
        ' · ' +
        (G.adj.length ? G.adj.length + ' adjoint' + (G.adj.length > 1 ? 's' : '') : 'pas d’adjoint')
    });
    D.pages.siege = { titre: 'Le siège du crew', largeur: 720, corps: lpCorpsSiege, action: null };
    return D;
  };
  // ---- l'Atelier des bâtisseurs : c'est là qu'on achète les nouveaux bâtiments
  const atelier = BATD.atelier;
  BATD.atelier = () => {
    const D = atelier();
    if (!l3On()) return D;
    const ouv = L3_OUV.concat(typeof l6Ids === 'function' ? l6Ids().filter(l3Ouv) : []), // (lot B) les bâtiments ouverts à leur niveau
      nb = ouv.filter(k => l3Etat(k) !== 'abatir').length;
    D.lignes.splice(1, 0, {
      id: 'l3',
      nom: 'Nouveaux',
      titre: L3_SORTES.length + ' nouveaux bâtiments',
      sous: nb + ' sur ' + ouv.length + ' à bâtir sont lancés · les autres : bientôt',
      amel: ouv.some(k => l3Etat(k) === 'abatir' && !l3Pourquoi(k))
    });
    D.pages.l3 = { titre: 'Nouveaux bâtiments', largeur: 760, monnaies: D.mon, corps: lpCorpsNouveaux, action: null };
    return D;
  };
}
// la page des nouveaux bâtiments : une ligne par sorte, rangées par niveau d'ouverture
function lpCorpsNouveaux(d) {
  d.className += ' bp-page l3-nouv';
  const L = L3_SORTES.map(ids => ({ D: l3Def(ids[0]), ids })).sort(
    (a, b) => a.D.niv - b.D.niv || (b.D.ouvert || 0) - (a.D.ouvert || 0)
  );
  let h = '',
    niv = 0;
  for (const o of L) {
    const D = o.D,
      k = (typeof l6Choix === 'function' && l6Choix(o.ids)) || D.id, // (lot B) une famille (temples, tours de garde) : le prochain à bâtir
      e = l3Etat(k),
      nivs = Array.from(new Set(o.ids.map(i => l3Def(i).niv))).sort();
    if (D.niv !== niv) {
      niv = D.niv;
      h += `<h4 class="l3-niv">Niveau ${niv} de l’île</h4>`;
    }
    const nom =
        lpEsc(
          D.fam === 'temple'
            ? 'Les six temples'
            : D.fam === 'garde'
              ? 'Tours de garde'
              : /^terrain/.test(k)
                ? 'Terrains de mini-jeux'
                : D.n
        ) + (o.ids.length > 1 ? ' <em>× ' + o.ids.length + '</em>' : ''),
      sous =
        lpEsc(D.fam === 'temple' ? 'Un temple par élément, un par niveau de l’île.' : D.role) +
        (nivs.length > 1 ? ' Niveaux ' + nivs.join(', ') + '.' : '') +
        (D.prop ? ' <i>(niveau : une proposition)</i>' : '');
    let droite = '<em class="l3-bt">🔒 Bientôt</em>';
    if (e === 'abatir') {
      const why = l3Pourquoi(k);
      droite = matPrixHTML(l3Prix(k, 1)) + bpBtn('l3b" data-k="' + k, 'BÂTIR', !!why, 'or');
    } else if (e === 'chantier')
      droite = '<em class="l3-ok">en chantier · ' + lpDuree(Math.max(0, l3B(k).fin - Date.now())) + '</em>';
    else if (e === 'bati')
      droite =
        '<em class="l3-ok">' +
        (o.ids.length > 1
          ? o.ids.filter(l3Bati).length + ' sur ' + o.ids.length + ' bâtis'
          : 'bâti · niv. ' + l3B(k).l) +
        '</em>';
    h += bpRow(k, nom, sous, droite);
  }
  d.innerHTML =
    h +
    '<p class="pm-info">Chaque nouveau bâtiment a déjà sa place sur l’île : un chantier, avec un grand panneau. Sur la carte, un petit cadenas.</p>';
  d.querySelectorAll('button[data-k]').forEach(
    b =>
      (b.onclick = () => {
        l3Batir(b.dataset.k);
        batSync();
      })
  );
}
// la page du siège : le nom, le blason, les couleurs (la bannière se repeint aussitôt sur l'île), les adjoints, les invités
function lpCorpsSiege(d) {
  d.className += ' bp-page l3-siege';
  const G = l3Siege(),
    M = l3Membres(),
    puce = (k, i, sel, dedans, titre) =>
      `<button class="tchip l3-puce${sel ? ' sel' : ''}" type="button" data-s="${k}" data-v="${i}" title="${lpEsc(titre)}">${dedans}</button>`;
  d.innerHTML =
    '<div class="l3-tete"><canvas class="l3-ban" width="128" height="210"></canvas><div>' +
    `<label class="l3-lab">Le nom du crew</label><div class="l3-nom"><input id="l3Nom" type="text" maxlength="${L3_T.siege.nom}" value="${lpEsc(G.nom)}" autocomplete="off">` +
    bpBtn('l3nom', 'OK') +
    '</div>' +
    '<label class="l3-lab">Le blason</label><div class="l3-puces">' +
    L3_BLASONS.map((n, i) =>
      puce('bl', i, i === G.bl, `<canvas width="44" height="44" data-b="${i}"></canvas>`, n)
    ).join('') +
    '</div></div></div>' +
    '<label class="l3-lab">La couleur du drap</label><div class="l3-puces">' +
    L3_COULEURS.map((c, i) => puce('c1', i, i === G.c1, `<i style="background:${c[1]}"></i>`, c[0])).join('') +
    '</div><label class="l3-lab">La couleur du blason</label><div class="l3-puces">' +
    L3_COULEURS.map((c, i) => puce('c2', i, i === G.c2, `<i style="background:${c[1]}"></i>`, c[0])).join('') +
    '</div>' +
    `<label class="l3-lab">Les adjoints du chef (${G.adj.length} sur ${L3_T.siege.adjoints})</label>` +
    (M.length
      ? M.map(n =>
          bpRow(
            'adj-' + n,
            lpEsc(n),
            G.adj.includes(n) ? 'adjoint : il t’aide à mener le crew' : 'membre du crew',
            bpBtn(
              'l3adj" data-n="' + lpEsc(n),
              G.adj.includes(n) ? 'Retirer' : 'Nommer',
              !G.adj.includes(n) && G.adj.length >= L3_T.siege.adjoints
            )
          )
        ).join('')
      : '<p class="pm-info">Ton crew n’a pas encore d’autres membres : invite des amis, puis nomme ici jusqu’à deux adjoints.</p>') +
    bpRow(
      'inv',
      'Les invités',
      G.inv ? 'accueillis : la bannière les salue à leur arrivée sur l’île' : 'le Palais leur est fermé pour l’instant',
      bpBtn('l3inv', G.inv ? 'Accueillis' : 'Fermé', false, G.inv ? 'or' : '')
    ) +
    '<p class="pm-info">La bannière flotte devant le Palais et sur la Grand-Place. Pour l’instant, tes potes ne voient pas encore ces choix : ils restent sur ton téléphone.</p>';
  // l'aperçu de la bannière et les huit blasons
  const c1 = L3_COULEURS[G.c1][1],
    c2 = L3_COULEURS[G.c2][1],
    cb = d.querySelector('.l3-ban');
  if (cb) {
    const g = cb.getContext('2d');
    g.save();
    g.scale(0.5, 0.5);
    lmBanPeindre({ width: 256, height: 420, getContext: () => g });
    g.restore();
  }
  d.querySelectorAll('canvas[data-b]').forEach(c => {
    const g = c.getContext('2d');
    g.fillStyle = c1;
    g.fillRect(0, 0, 44, 44);
    l3BlasonDessin(g, +c.dataset.b, 22, 22, 14, c2, c1);
  });
  const suite = () => {
    L3.sale = 1;
    batSync();
  };
  d.querySelectorAll('button[data-s]').forEach(
    b =>
      (b.onclick = () => {
        l3SiegePose(b.dataset.s, +b.dataset.v);
        suite();
      })
  );
  d.querySelectorAll('button[data-n]').forEach(
    b =>
      (b.onclick = () => {
        l3SiegePose('adj', b.dataset.n);
        suite();
      })
  );
  const nom = d.querySelector('#l3Nom'),
    ok = d.querySelector('button[data-a="l3nom"]'),
    inv = d.querySelector('button[data-a="l3inv"]'),
    poseNom = () => {
      l3SiegePose('nom', nom.value);
      suite();
    };
  if (ok) ok.onclick = poseNom;
  if (nom)
    nom.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Enter') poseNom();
    };
  if (inv)
    inv.onclick = () => {
      l3SiegePose('inv', !G.inv);
      suite();
    };
}
