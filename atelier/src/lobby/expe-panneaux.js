// [lobby/expe-panneaux.js] (le livre, lot 5) La page du Port des nuages (dans #l5V, même menu que la carte : PORTAILMENU) : le bâtir (comme le Moulin), le bateau (à quai,
// parti, rentré avec son butin à décharger), préparer un départ (un îlot, un compagnon, une durée, ce qu'il peut rapporter), les six îlots, la réserve, le carnet de bord, l'améliorer.
const L5P = { sig: '', sel: { i: -1, e: '', d: 'court' } };
const l5PEl = () => $('l5V'),
  l5PVu = () => !!l5PEl() && !l5PEl().hidden,
  l5Esc = s => PORTAILMENU.esc(s),
  l5Mon = m => ({ texte: matSep(matStock(m)) + ' ' + MAT[m].n, couleur: MAT[m].c }),
  l5ElTag = el => `<em class="l5-el" style="--c:${elc(el)}">${l5Esc(l5ElN(el))}</em>`,
  // l'heure du retour : « vers 7 h 40 », « demain vers 6 h 10 »
  l5Heure = fin => {
    const d = new Date(fin),
      demain = d.getDate() !== new Date().getDate();
    return (demain ? 'demain ' : '') + 'vers ' + d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0');
  };
function l5PageOuvrir(page) {
  if (!l5On() || !l5PEl()) return false;
  if (typeof vieFicheFermer === 'function') vieFicheFermer();
  if (typeof qtJournalFermer === 'function') qtJournalFermer();
  if (typeof l3PageFermer === 'function') l3PageFermer();
  if (typeof l4PageFermer === 'function') l4PageFermer();
  $('mapV').hidden = true;
  if (lobOv() && !l5PVu()) return false;
  lGuard = performance.now() + 450;
  L5P.sig = l5PSig();
  PORTAILMENU.ouvrir(l5PEl(), l5PageDesc(), page || '');
  SND.play('tick');
  return true;
}
function l5PageFermer() {
  if (!l5PVu()) return;
  PORTAILMENU.fermer(l5PEl());
}
function l5PSig() {
  const x = l5Ex(),
    P = l5P(),
    q = L5P.sel;
  return [
    P.l,
    P.fin ? Math.ceil((P.fin - Date.now()) / 60000) : 0,
    l5Xs()
      .map(y => y.i + y.e + (Date.now() >= y.fin ? 'r' : Math.ceil((y.fin - Date.now()) / 60000)))
      .join() || '-',
    q.i,
    q.e,
    q.d,
    save.gold,
    l4Equipe().join()
  ].join('|');
}
function l5PageSync(force) {
  if (!l5PVu()) return;
  if (!l5On()) return l5PageFermer();
  const sg = l5PSig();
  if (!force && sg === L5P.sig) return;
  L5P.sig = sg;
  PORTAILMENU.dessiner(l5PEl(), l5PageDesc());
}
// le choix du départ : un îlot ouvert (le plus lointain au début), un compagnon libre (celui de l'élément de l'îlot s'il est là), une durée
function l5Sel() {
  const q = L5P.sel,
    n = l5Niv();
  if (!(q.i >= 0 && q.i < n)) q.i = Math.max(0, n - 1);
  const libres = l5Comps().filter(e => !l5CompPourquoi(e));
  if (!libres.includes(q.e)) q.e = libres.find(e => l5Lien(q.i, e) === 'meme') || libres[0] || '';
  if (!L5_T.durees[q.d]) q.d = 'court';
  return q;
}
function l5PageDesc() {
  const D = l3Def('port'),
    P = l5P(),
    base = {
      id: 'l5-port',
      ids: { fermer: 'l5X' },
      titre: D.n,
      monnaies: [BPOR(), l5Mon('az'), l5Mon('mb')],
      pages: {},
      jouer: null,
      largeur: 660,
      largeurLab: 104,
      tic: bpTic,
      fermer: l5PageFermer
    };
  // ---- pas encore bâti : on le bâtit ici, ou à l'Atelier des bâtisseurs
  if (P.l < 1) {
    const why = l3Pourquoi('port'),
      L = [
        { id: 'role', nom: 'Rôle', titre: D.role, sous: 'six îlots à découvrir, un de plus à chaque niveau du Port' },
        {
          id: 'qui',
          nom: 'Équipage',
          titre: 'Un compagnon qui ne part pas en partie avec toi',
          sous: 'Zéphyr, le marin du crew, arrive quand le Port ouvre'
        }
      ];
    if (P.fin > 0)
      return Object.assign(base, {
        niveau: 'En chantier',
        sous: 'Les bâtisseurs posent le quai au-dessus du vide.',
        lignes: [
          {
            id: 'chantier',
            nom: 'Chantier',
            titre: 'Encore ' + lpDuree(Math.max(0, P.fin - Date.now())),
            sous: 'le Port ouvrira tout seul'
          }
        ].concat(L)
      });
    return Object.assign(base, {
      niveau: '⚓ À bâtir',
      sous: 'Un quai, une capitainerie et un bateau volant, au bord de l’île.',
      lignes: L.concat([
        {
          id: 'prix',
          nom: 'Prix',
          titre: lpPrix(l3Prix('port', 1)),
          sous: 'chantier : ' + lpDuree(l3Duree(1)) + (why ? ' · ' + why : ''),
          prix: {
            texte: 'BÂTIR',
            desactive: !!why,
            fait: () => {
              l3Batir('port');
              l5PageSync(true);
            }
          }
        }
      ])
    });
  }
  // ---- bâti
  const x = l5Ex(),
    s = l5S(),
    lignes = [];
  // chaque bateau parti (deux à partir du Port de niveau L5_T.bateau.deux), puis le bateau à quai s'il y en a un
  for (const y of l5Xs()) {
    const yr = Date.now() >= y.fin;
    if (yr)
      lignes.push({
        id: 'butin' + y.e,
        nom: 'Retour',
        image: l4Mini(y.e),
        titre: 'Butin à décharger : ' + l5Ilot(y.i).n,
        sous: l5Resume(y.b),
        pastille: 'new',
        prix: {
          texte: 'DÉCHARGER',
          fait: () => {
            l5Decharger();
            l5PageSync(true);
          }
        }
      });
    else
      lignes.push({
        id: 'route' + y.e,
        nom: 'En route',
        image: l4Mini(y.e),
        titre: l4CompNom(y.e) + ' file vers ' + l5Ilot(y.i).n,
        sous: 'retour dans ' + l5Reste(y.fin) + ' (' + l5Heure(y.fin) + ') · ' + L5_T.durees[y.d].n.toLowerCase()
      });
  }
  if (l5Libre())
    lignes.push({
      id: 'depart',
      nom: 'Bateau',
      titre: x ? 'Le deuxième bateau est à quai' : 'Le bateau est à quai',
      sous: 'choisis un îlot, un compagnon et une durée',
      amel: !!l5Comps().filter(e => !l5CompPourquoi(e)).length
    });
  if (L5.dit && !x) {
    // ce que le compagnon a dit en déchargeant
    lignes.push({
      id: 'dit',
      nom: 'Au retour',
      image: l4Mini(L5.dit.e),
      titre: '« ' + L5.dit.mot + ' »',
      sous: [L5.dit.txt].concat(L5.dit.autres).join(' · ')
    });
  }
  const n = P.l;
  lignes.push({
    id: 'ilots',
    nom: 'Îlots',
    titre: n + ' îlot' + (n > 1 ? 's' : '') + ' sur ' + L5_ILOTS.length,
    sous:
      n < L5_ILOTS.length
        ? 'le suivant au niveau ' + (n + 1) + ' du Port : ' + l5Ilot(n).n
        : 'tous les îlots sont ouverts'
  });
  const why = P.l >= 6 ? '' : l3Pourquoi('port');
  lignes.push({
    id: 'amel',
    nom: 'Améliorer',
    titre: P.l >= 6 ? 'Niveau maximum' : 'Niveau ' + (P.l + 1) + ' : ' + l5Ilot(P.l).n,
    sous:
      P.l >= 6
        ? 'le butin est le plus riche possible'
        : P.fin > 0
          ? 'en chantier · encore ' + lpDuree(Math.max(0, P.fin - Date.now()))
          : lpPrix(l3Prix('port', P.l + 1)) +
            ' · chantier : ' +
            lpDuree(l3Duree(P.l + 1)) +
            ' · butin ×' +
            L5_T.port.riche[P.l + 1],
    prix:
      P.l >= 6 || P.fin > 0
        ? undefined
        : {
            texte: 'AMÉLIORER',
            desactive: !!why,
            fait: () => {
              l3Batir('port');
              l5PageSync(true);
            }
          }
  });
  const oe = l3S().oeufs;
  lignes.push({
    id: 'reserve',
    nom: 'Réserve',
    titre:
      s.pieces +
      (s.pieces > 1 ? ' pièces' : ' pièce') +
      ' pour la Forge · ' +
      oe +
      (oe > 1 ? ' œufs' : ' œuf') +
      ' pour le Nid',
    sous:
      (s.graines
        ? s.graines + ' graines attendent la Serre · '
        : s.semis.length
          ? s.semis.reduce((a, g) => a + g.n, 0) + ' graines poussent à la Serre · '
          : 'les graines sont plantées à la Serre · ') + 'la Forge et le Nid les attendent (bientôt)'
  });
  if (s.jr.length)
    lignes.push({
      id: 'carnet',
      nom: 'Carnet',
      titre: s.jr.length + ' sortie' + (s.jr.length > 1 ? 's' : '') + ' au carnet',
      sous: 'la dernière : ' + s.jr[0].txt
    });
  return Object.assign(base, {
    niveau: 'niv. ' + P.l,
    sous: 'Le bateau volant part vers un îlot avec un compagnon. Il rapporte des ressources rares, des pièces pour la Forge, des œufs, des graines et des plans.',
    lignes,
    pages: {
      depart: {
        titre: 'Préparer le départ',
        largeur: 780,
        corps: l5CorpsDepart,
        action: () => {
          const q = l5Sel(),
            why = l5Pourquoi(q.i, q.e, q.d);
          return {
            texte: 'LARGUER LES AMARRES ›',
            sous: why ? '' : 'retour ' + l5Heure(Date.now() + l5Duree(q.d)),
            desactive: !!why,
            raison: why,
            id: 'l5Go',
            fait: () => {
              if (l5Partir(q.i, q.e, q.d)) l5PageFermer();
            }
          };
        }
      },
      ilots: { titre: 'Les îlots du large', largeur: 720, corps: l5CorpsIlots, action: null },
      carnet: { titre: 'Le carnet de bord', largeur: 680, corps: l5CorpsCarnet, action: null }
    }
  });
}
// la page du départ : trois rangées de choix, puis ce qu'il peut rapporter
function l5CorpsDepart(d) {
  d.className += ' bp-page l5-dep';
  const q = l5Sel(),
    n = l5Niv(),
    choix = (a, v, html, on, off, titre) =>
      `<button type="button" class="l5-c${on ? ' on' : ''}" data-a="${a}" data-v="${v}"${off ? ' disabled' : ''}${titre ? ' title="' + l5Esc(titre) + '"' : ''}>${html}</button>`;
  let h = '<h4>Où ?</h4><div class="l5-ch">';
  L5_ILOTS.forEach((I, i) => {
    h += choix(
      'i',
      i,
      `<b>${l5Esc(I.n.replace(/^(les |le |la |l’)/, '').replace(/^./, c => c.toUpperCase()))}</b>${i < n ? l5ElTag(I.el) : '<small>🔒 Port niv. ' + (i + 1) + '</small>'}`,
      q.i === i,
      i >= n
    );
  });
  h += '</div><h4>Qui part ?</h4><div class="l5-ch">';
  for (const e of L4_COMPS) {
    const why = l5CompPourquoi(e),
      lien = l5Lien(q.i, e);
    h += choix(
      'e',
      e,
      `${l4Mini(e)}<b style="color:${hc(e)}">${l5Esc(l4CompNom(e))}</b><small>${
        why
          ? l4Equipe().includes(e)
            ? 'part avec toi'
            : '🔒'
          : lien === 'meme'
            ? '★ son élément'
            : lien === 'contraire'
              ? '▼ pas son élément'
              : 'niv. ' + l4C(e).c
      }</small>`,
      q.e === e,
      !!why,
      why
    );
  }
  h += '</div><h4>Combien de temps ?</h4><div class="l5-ch">';
  for (const k in L5_T.durees)
    h += choix(
      'd',
      k,
      `<b>${l5Esc(L5_T.durees[k].n)}</b><small>${l5Esc(l5Heure(Date.now() + l5Duree(k)).replace('vers ', ''))}</small>`,
      q.d === k,
      false
    );
  h += '</div>';
  if (q.e && q.i >= 0) {
    const A = l5Attendu(q.i, q.e, q.d),
      I = l5Ilot(q.i),
      res = Object.keys(A.r)
        .map(k => A.r[k][0] + '–' + A.r[k][1] + ' ' + (k === 'ecl' ? 'éclats' : MAT[k].n))
        .join(', '),
      tr = A.t.map(k => L5_MOTS[k][1]).join(', '),
      lien = l5Lien(q.i, q.e);
    h += `<p class="l5-att"><b>Il peut rapporter :</b> ${l5Esc(res)}${tr ? ' · <b>et peut-être :</b> ' + l5Esc(tr) : ''}.</p><p class="pm-info">${l5Esc(I.s)}${
      lien === 'meme'
        ? ' ' + l5Esc(l4CompNom(q.e)) + ' est de l’élément de l’îlot : butin ×' + L5_T.comp.meme + '.'
        : lien === 'contraire'
          ? ' L’élément contraire : butin ×' + L5_T.comp.contraire + '.'
          : ''
    }${typeof l4Bonus === 'function' && l4Bonus('port') > 1 ? ' Zéphyr a réparé les voiles : le voyage est plus court.' : ''}</p>`;
  } else
    h +=
      '<p class="pm-info">Aucun compagnon n’est libre : laisse-en un au Hall des héros (celui qui part en partie avec toi ne part pas en expédition).</p>';
  d.innerHTML = h;
  d.querySelectorAll('button.l5-c').forEach(
    b =>
      (b.onclick = () => {
        const a = b.dataset.a,
          v = b.dataset.v;
        if (a === 'i') q.i = +v;
        else if (a === 'e') q.e = v;
        else q.d = v;
        SND.play('tick');
        l5PageSync(true);
      })
  );
}
// les six îlots : ce que chacun rapporte, son élément, s'il est ouvert
function l5CorpsIlots(d) {
  d.className += ' bp-page';
  const n = l5Niv();
  d.innerHTML =
    L5_ILOTS.map((I, i) => {
      const tr = Object.keys(I.t)
          .map(k => L5_MOTS[k][1])
          .join(', '),
        res = Object.keys(I.r)
          .map(k => (k === 'ecl' ? 'éclats' : MAT[k].n))
          .join(', ');
      return bpRow(
        'i' + i,
        (i < n ? '' : '🔒 ') + l5Esc(I.n.replace(/^./, c => c.toUpperCase())) + ' ' + l5ElTag(I.el),
        l5Esc(I.s + ' ' + res.replace(/^./, c => c.toUpperCase()) + (tr ? ' ; parfois des ' + tr : '') + '.'),
        i < n ? '<em class="l3-ok">ouvert</em>' : '<em class="l3-bt">Port niv. ' + (i + 1) + '</em>'
      );
    }).join('') +
    '<p class="pm-info">Le compagnon de l’élément de l’îlot y trouve plus (★) ; celui de l’élément contraire, moins (▼).</p>';
}
function l5CorpsCarnet(d) {
  d.className += ' bp-page';
  d.innerHTML = l5S()
    .jr.map((J, k) =>
      bpRow(
        'j' + k,
        l5Esc(l4CompNom(J.e)) + ' · ' + l5Esc(l5Ilot(J.i).n),
        l5Esc(L5_T.durees[J.d] ? L5_T.durees[J.d].n.toLowerCase() : '') + ' · ' + l5Esc(J.txt),
        l4Mini(J.e)
      )
    )
    .join('');
}
