// [lobby/batis-panneaux.js] (lot B, V22.24) Le panneau d'un bâtiment qui s'ouvre (lobby/bientot-panneaux.js : l3PageDesc passe la main à l6PageDesc) : à bâtir, en chantier,
// puis bâti : sa vraie action en lignes (un toucher sur le prix doré = le faire), ses pages (duel, étals, coffre, teintures), l'amélioration, et la boutique du compagnon
// dont c'est le bâtiment (Braise à la Forge, Ondine aux Bains, Volt à l'Observatoire : lobby/perso-panneaux.js : l4LigneBat).
const l6Pct = v => '+' + Math.round(v) + ' %';
// ce que vaut le niveau l (la ligne « Améliorer »)
function l6Effet(id, l) {
  l = Math.max(1, Math.min(6, l | 0));
  const f = l6Fam(id);
  if (f === 'temple') return l6Pct(L6_T.temple.ecl[l]) + ' d’éclats pour ' + EL[L6_TEMPLE[id]].hero + ' (24 h)';
  if (f === 'garde') return '+' + L6_T.garde.or[l] + ' or par guet';
  return (
    {
      forge: 'les armes jusqu’au niveau ' + l,
      bains: l6Pct(L6_T.bains.xp[l]) + ' d’XP, ' + l6Pct(L6_T.bains.or[l]) + ' d’or (3 parties)',
      biblio: 'l’îlot du jour : ' + l6Pct(L6_T.biblio.riche[l]) + ' · ' + L6_T.biblio.ecl[l] + ' éclats par étoile',
      nid: 'un œuf éclot en ' + L6_T.nid.eclore[l] + ' h',
      arene: '+' + L6_T.arene.or[l] + ' or par duel gagné',
      colisee: 'le gardien des nuages (chapitre 5)',
      ecole: '+1 niveau de compétence toutes les ' + L6_T.ecole.heures[l] + ' h',
      tourdefis: '6 étages, le trésor du sommet',
      theatre: 'un spectacle chaque soir',
      marche: 'tous les étals, une bonne affaire par jour',
      coffre: 'garde jusqu’à ' + matSep(L6_T.coffre.plafond[l]) + ' or',
      phare: 'expéditions de nuit : ' + l6Pct(L6_T.phare.nuit[l]),
      jardin: 'un souvenir par chapitre',
      auberge: 'un voyageur par semaine',
      couture: l + ' teinture' + (l > 1 ? 's' : '') + ' rare' + (l > 1 ? 's' : '') + ' en vente',
      trophees: 'une statue par exploit'
    }[id] || ''
  );
}
// ce qui change la page ouverte (lobby/bientot-panneaux.js : lpSig)
function l6PageSig(id) {
  if (typeof l6Ouv !== 'function' || !l6Ouv(id)) return '';
  const s = l6S(),
    now = Date.now(),
    m = t => (t > now ? Math.ceil((t - now) / 60000) : 0);
  return [
    l6Jour(),
    l6Nuit() ? 1 : 0,
    m(s.bains.fin),
    s.bains.reste || 0,
    s.couv ? m(s.couv.fin) : -1,
    s.bebes.map(d => d.r + d.c).join(),
    s.suit || '',
    s.ecole ? s.ecole.e + m(l6EcoleFin()) : '',
    JSON.stringify(l6Tour()),
    l6Pieces(),
    l3S().oeufs,
    JSON.stringify(s.coffre),
    s.teintes.join(),
    JSON.stringify(s.j),
    L6.duel ? L6.duel.m.length + '' + L6.duel.fin : ''
  ].join('/');
}
const l6Btn = (texte, why, fait) => ({ texte, desactive: !!why, fait: () => fait() && l3PageSync(true) });
// ---- les lignes de chaque bâtiment, bâti
function l6Lignes(id) {
  const s = l6S(),
    f = l6Fam(id),
    now = Date.now(),
    L = [],
    P = {};
  if (f === 'temple') {
    const el = L6_TEMPLE[id],
      fin = s.temple[el] || 0,
      why = l6OffrandePourquoi(id);
    L.push({
      id: 'off',
      nom: 'Offrande',
      titre:
        fin > now
          ? EL[el].hero + ' : bonus encore ' + lpDuree(fin - now)
          : 'Une offrande de ' + L6_T.temple.offrande + ' or',
      sous: why && why !== 'Une offrande par jour' ? why : l6Effet(id, l6Niv(id)),
      prix: l6Btn(why ? (l6Fait('t' + id) ? 'Faite' : '—') : L6_T.temple.offrande + ' or', why, () => l6Offrande(id))
    });
  } else if (f === 'garde') {
    const why = l6GuetPourquoi(id);
    L.push({
      id: 'guet',
      nom: 'Guet',
      titre: why || 'Monter faire le guet',
      sous: l6Effet(id, l6Niv(id)),
      prix: l6Btn(why ? 'Fait' : 'Guetter', why, () => l6Guet(id))
    });
  } else if (id === 'forge') {
    L.push({
      id: 'pieces',
      nom: 'Pièces',
      titre: l6Pieces() + ' pièce' + (l6Pieces() > 1 ? 's' : '') + ' de la Forge',
      sous: 'les expéditions en rapportent'
    });
    for (const e of L4_COMPS.filter(x => typeof l4CompLa === 'function' && l4CompLa(x))) {
      const why = l6ForgePourquoi(e),
        Pz = l6ForgePrix(e);
      L.push({
        id: 'f-' + e,
        nom: l4CompNom(e),
        image: typeof l4Mini === 'function' ? l4Mini(e) : '',
        titre: 'Son arme · niveau ' + l4C(e).a,
        sous: why || Pz.pieces + ' pièce' + (Pz.pieces > 1 ? 's' : '') + ' + ' + Pz.or + ' or',
        prix: l6Btn(why ? '—' : 'Forger', why, () => l6Forger(e))
      });
    }
  } else if (id === 'bains') {
    const why = l6BainsPourquoi(),
      b = s.bains;
    L.push({
      id: 'bain',
      nom: 'Repos',
      titre:
        b.fin > now
          ? 'Tu te reposes : encore ' + lpDuree(b.fin - now)
          : b.reste > 0
            ? 'Bien reposé : bonus pour ' + b.reste + ' partie' + (b.reste > 1 ? 's' : '')
            : '10 minutes dans l’eau chaude',
      sous: l6Effet(id, l6Niv(id)) + ' · une fois par jour',
      prix: l6Btn(why ? (l6Fait('bains') ? 'Demain' : '—') : 'Se baigner', why, l6Baigner)
    });
  } else if (id === 'biblio') {
    const i = l6Ilot(),
      I = i >= 0 ? L5_ILOTS[i] : null,
      why = l6LunettePourquoi();
    L.push({
      id: 'ilot',
      nom: 'Îlot du jour',
      titre: I ? I.n : '—',
      sous: 'le plus riche aujourd’hui : ' + l6Pct(L6_T.biblio.riche[l6Niv(id)]) + ' en expédition'
    });
    L.push({
      id: 'lun',
      nom: 'Lunette',
      titre: l6Nuit() ? 'Le ciel est clair' : 'La lunette attend la nuit',
      sous:
        L6_T.biblio.etoiles +
        ' étoiles filantes, ' +
        L6_T.biblio.ecl[l6Niv(id)] +
        ' éclats chacune · une fois par nuit',
      prix: l6Btn(why ? (l6Fait('lunette') ? 'Vues' : '—') : 'Regarder', why, l6Lunette)
    });
  } else if (id === 'nid') {
    const why = l6CouverPourquoi();
    L.push({
      id: 'oeuf',
      nom: 'Œufs',
      titre: s.couv
        ? 'Un œuf ' + EL[s.couv.c].n.toLowerCase() + ' couve : encore ' + lpDuree(s.couv.fin - now)
        : l3S().oeufs + ' œuf' + (l3S().oeufs > 1 ? 's' : '') + ' en réserve',
      sous: why || l6Effet(id, l6Niv(id)),
      prix: l6Btn(why ? '—' : 'Couver', why, l6Couver)
    });
    s.bebes.forEach((d, i) => {
      const wn = l6NourrirPourquoi(i),
        grand = d.r >= L6_T.nid.grand,
        suit = s.suit === d.c;
      L.push({
        id: 'b-' + d.c,
        nom: grand ? 'Dragon' : 'Bébé',
        titre:
          EL[d.c].n + (grand ? ' · adulte' : ' · repas ' + d.r + '/' + L6_T.nid.grand) + (suit ? ' · il te suit' : ''),
        sous: grand
          ? 'touche pour qu’il te suive ou reste au Nid'
          : wn === 'Un repas par jour'
            ? 'il a mangé aujourd’hui'
            : 'un repas : ' + L6_T.nid.repas + ' or',
        fait: () => l6Suivre(d.c),
        prix: !wn
          ? l6Btn('Nourrir', '', () => l6Nourrir(i))
          : l6Btn(suit ? 'Il te suit' : 'Me suivre', '', () => l6Suivre(d.c))
      });
    });
  } else if (id === 'arene') {
    const dj = s.duels.j === l6Jour() ? s.duels.n : 0;
    L.push({
      id: 'duel',
      nom: 'Duel',
      titre:
        L6.duel && !L6.duel.fin
          ? 'Duel en cours contre ' + (L6.duel.nom || l4CompNom(L6.duel.e))
          : 'Défier un compagnon',
      sous: dj + ' sur ' + L6_T.arene.parJour + ' duels aujourd’hui · ' + s.duelsG + ' gagnés en tout'
    });
    P.duel = { titre: 'Arène · duel', largeur: 640, corps: l6CorpsDuel, action: null };
  } else if (id === 'colisee') {
    L.push({
      id: 'gardien',
      nom: 'Gardien',
      titre: l6ChapFini(5) ? 'Le gardien des nuages est vaincu' : 'Le gardien des nuages',
      sous: typeof lcColiseeTexte === 'function' ? lcColiseeTexte() : 'le chapitre 5 de l’histoire s’y joue',
      prix: typeof lcColiseeBouton === 'function' ? lcColiseeBouton() : undefined
    });
  } else if (id === 'ecole') {
    for (const e of L4_COMPS.filter(x => typeof l4CompLa === 'function' && l4CompLa(x))) {
      const la = s.ecole && s.ecole.e === e;
      L.push({
        id: 'e-' + e,
        nom: l4CompNom(e),
        image: typeof l4Mini === 'function' ? l4Mini(e) : '',
        titre: la ? 'S’entraîne · encore ' + lpDuree(l6EcoleFin() - now) : KIT[e].skill + ' niveau ' + l4C(e).c,
        sous: la
          ? 'puis ' + (l4C(e).c < l4CompMax(e) ? KIT[e].skill + ' niveau ' + (l4C(e).c + 1) : 'de l’amitié')
          : 'un seul à la fois · ' + l6Effet(id, l6Niv(id)),
        prix: l6Btn(la ? 'Arrêter' : 'Entraîner', '', () => l6Entrainer(e))
      });
    }
  } else if (id === 'tourdefis') {
    const T = l6Tour();
    for (let i = 0; i < 6; i++) {
      const D = L6_DEFIS[i],
        fait = i < T.n,
        cour = i === T.n;
      L.push({
        id: 'et' + i,
        nom: 'Étage ' + (i + 1),
        titre: D.n,
        sous: fait
          ? 'réussi cette semaine'
          : cour
            ? T.ok
              ? 'réussi : monte le réclamer'
              : 'le défi en cours'
            : 'plus haut',
        grise: !fait && !cour,
        prix:
          cour && T.ok ? l6Btn(i === 5 ? 'Le trésor !' : '+' + L6_T.tour.etage.or[i] + ' or', '', l6Monter) : undefined
      });
    }
  } else if (id === 'theatre') {
    const why = l6SpectaclePourquoi();
    L.push({
      id: 'spec',
      nom: 'Ce soir',
      titre: l6Lyra() ? 'Lyra la barde chante' : 'La troupe joue une comédie',
      sous: why || 'l’humeur du village monte' + (l6Lyra() ? ' (deux fois plus avec Lyra)' : ''),
      prix: l6Btn(why ? (l6Fait('theatre') ? 'Vu' : '—') : 'Regarder', why, l6Spectacle)
    });
  } else if (id === 'marche') {
    const A = l6Etals().find(O => O.id === l6Affaire());
    L.push({
      id: 'etals',
      nom: 'Étals',
      titre: l6Etals().length + ' offres, chacune une fois par jour',
      sous: 'bonne affaire du jour : ' + (A ? A.n : '—') + ' à moitié prix'
    });
    P.etals = {
      titre: 'Grand Marché',
      largeur: 720,
      monnaies: [BPOR(), lpMon('az'), lpMon('mb')],
      corps: l6CorpsEtals,
      action: null
    };
  } else if (id === 'coffre') {
    const c = s.coffre;
    L.push({
      id: 'cof',
      nom: 'Réserve',
      titre: ['or', 'az', 'mb'].map(m => matSep(c[m] || 0) + ' ' + MAT[m].n).join(' · '),
      sous: typeof l6CrewCoffreTexte === 'function' ? l6CrewCoffreTexte() : 'ta réserve, à toi seul'
    });
    P.cof = {
      titre: 'Le Coffre du crew',
      largeur: 640,
      monnaies: [BPOR(), lpMon('az'), lpMon('mb')],
      corps: l6CorpsCoffre,
      action: null
    };
  } else if (id === 'phare') {
    L.push({
      id: 'feu',
      nom: 'Feu',
      titre: l6Nuit() ? 'Allumé : la nuit tombe' : 'Éteint : il s’allume la nuit',
      sous: l6Effet(id, l6Niv(id))
    });
  } else if (id === 'jardin') {
    const n = l6Souvenirs();
    if (!n.length)
      L.push({
        id: 'rien',
        nom: 'Souvenirs',
        titre: 'Pas encore de souvenir',
        sous: 'finis un chapitre de l’histoire'
      });
    for (const k of n) {
      const D = QT_CHAP.find(c => c.k === k);
      L.push({
        id: 's' + k,
        nom: 'Chapitre ' + k,
        titre: D ? D.n : '',
        sous: 'touche pour te souvenir',
        fait: () => l6Toast(D && Array.isArray(D.fin) && D.fin.length ? D.fin[0] : 'Un beau souvenir', 'info')
      });
    }
  } else if (id === 'auberge') {
    const why = l6AccueillirPourquoi(),
      dor = l6Dormeurs();
    L.push({
      id: 'voy',
      nom: 'Voyageur',
      titre: why || 'Faire venir un voyageur',
      sous: 'une fois par semaine',
      prix: l6Btn(why ? '—' : 'Accueillir', why, l6Accueillir)
    });
    L.push({
      id: 'dor',
      nom: 'Ils dorment ici',
      titre: dor.length ? dor.length + ' visiteur' + (dor.length > 1 ? 's' : '') : 'Personne encore',
      sous:
        dor
          .map(i => (QT_CHOIX.find(D => D.id === i) || {}).n)
          .filter(Boolean)
          .join(', ') || 'les visiteurs que tu as reçus'
    });
  } else if (id === 'couture') {
    L.push({
      id: 'teint',
      nom: 'Teintures',
      titre: s.teintes.length + ' sur ' + L6_TEINTES.length + ' à toi',
      sous: 'des couleurs rares pour ta tenue'
    });
    P.teint = { titre: 'Teintures rares', largeur: 640, monnaies: [BPOR()], corps: l6CorpsTeintes, action: null };
  } else if (id === 'trophees') {
    const X = l6Exploits();
    L.push({
      id: 'tro',
      nom: 'Statues',
      titre: X.length + ' exploit' + (X.length > 1 ? 's' : '') + ' sur ' + L6_EXPLOITS.length,
      sous: X.map(x => x.n).join(' · ') || 'ton premier exploit aura sa statue'
    });
  }
  return { L, P };
}
// ---- le panneau : à bâtir, en chantier, bâti (base et ouverture viennent de l3PageDesc)
function l6PageDesc(base, id, e, ouverture) {
  const D = l3Def(id),
    b = l3B(id),
    why = l3Pourquoi(id),
    l1 = b.l + 1,
    role = l6Role(id),
    mon = [BPOR(), lpMon('az'), lpMon('mb')],
    pageAmel = {
      titre: (b.l ? 'Améliorer · ' : 'Bâtir · ') + D.n,
      largeur: 560,
      monnaies: mon,
      corps: d => {
        d.className += ' bp-page';
        d.innerHTML =
          bpRow('niv', b.l ? 'Niveau ' + l1 : D.n, lpEsc(l6Effet(id, l1))) +
          bpRow('prix', 'Prix', 'chantier : ' + lpDuree(l3Duree(l1)), matPrixHTML(l3Prix(id, l1))) +
          `<p class="pm-info">${lpEsc(role)}</p>`;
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
      sous: role,
      monnaies: mon,
      lignes: [
        {
          id: 'amel',
          nom: 'Bâtir',
          titre: l6Effet(id, 1),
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
      sous: role,
      monnaies: mon,
      lignes: [
        {
          id: 'chan',
          nom: 'Chantier',
          titre: 'Les bâtisseurs travaillent',
          sous: 'encore ' + lpDuree(Math.max(0, b.fin - Date.now()))
        }
      ]
    });
  const { L, P } = l6Lignes(id),
    R = Object.assign(base, {
      niveau: 'niv. ' + b.l,
      sous: role,
      monnaies: mon,
      lignes: L.concat([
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
                titre: 'Niveau ' + l1 + ' : ' + l6Effet(id, l1),
                sous: why || lpPrix(l3Prix(id, l1)),
                amel: !why
              }
      ]),
      pages: Object.assign(b.fin > 0 || b.l >= 6 ? {} : { amel: pageAmel }, P)
    });
  if (typeof l4LigneBat === 'function') l4LigneBat(R, id); // la boutique du compagnon dont c'est le bâtiment
  return R;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// les pages : le duel, les étals, le coffre, les teintures
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l6Clic(d, f) {
  d.querySelectorAll('button[data-a]').forEach(bt => {
    bt.onclick = () => {
      f(bt.dataset.a);
      l3PageSync(true);
    };
  });
}
function l6CorpsDuel(d) {
  d.className += ' bp-page';
  const D = L6.duel;
  let h = '';
  if (!D || D.fin) {
    if (D && D.fin)
      h += bpRow(
        'res',
        D.fin > 0 ? 'Gagné !' : 'Perdu',
        'contre ' + lpEsc(D.nom || l4CompNom(D.e)) + ' · ' + D.moi + ' à ' + D.lui
      );
    const C = L4_COMPS.filter(x => typeof l4CompLa === 'function' && l4CompLa(x));
    if (!C.length) h += bpRow('rien', 'Personne à défier', 'les compagnons arrivent avec leurs bâtiments');
    for (const e of C) {
      const why = l6DuelPourquoi(e);
      h += bpRow(
        'c' + e,
        lpEsc(l4CompNom(e)),
        lpEsc(why || 'son arme : niveau ' + l4C(e).a),
        bpBtn('d:' + e, 'DÉFIER', !!why, 'or')
      );
    }
    if (typeof l7DuelHtml === 'function') h += l7DuelHtml(); // (lot D) les potes, le classement
    h +=
      '<p class="pm-info">Trois manches, deux gagnées pour l’emporter. Attaque bat Feinte, Feinte bat Parade, Parade bat Attaque.</p>';
  } else {
    h += bpRow(
      'score',
      'Toi ' + D.moi + ' · ' + lpEsc(D.nom || l4CompNom(D.e)) + ' ' + D.lui,
      'manche ' + (D.m.length + 1)
    );
    D.m.forEach(
      (m, i) =>
        (h += bpRow(
          'm' + i,
          'Manche ' + (i + 1),
          L6_COUPN[m[0]] + ' contre ' + L6_COUPN[m[1]] + ' : ' + (m[2] > 0 ? 'gagnée' : m[2] < 0 ? 'perdue' : 'égalité')
        ))
    );
    h +=
      '<div class="l3-puces">' +
      L6_COUPS.map(c => bpBtn('c:' + c, L6_COUPN[c].toUpperCase(), false, 'or')).join(' ') +
      '</div>';
  }
  d.innerHTML = h;
  l6Clic(d, a =>
    a.startsWith('p:') ? l7DuelPote(a.slice(2)) : a.startsWith('d:') ? l6DuelDebut(a.slice(2)) : l6DuelCoup(a.slice(2))
  );
}
function l6CorpsEtals(d) {
  d.className += ' bp-page';
  const m = l6Marche(),
    aff = l6Affaire();
  d.innerHTML = l6Etals()
    .map(O => {
      const p = l6EtalPrix(O),
        pris = m.pris.includes(O.id);
      return bpRow(
        'o' + O.id,
        lpEsc(O.n) + (O.id === aff ? ' <em>· bonne affaire</em>' : O.rare ? ' <em>★</em>' : ''),
        lpEsc(O.s),
        pris ? '<em class="l3-ok">acheté</em>' : matPrixHTML(p) + bpBtn('o:' + O.id, 'ACHETER', !matPeut(p), 'or')
      );
    })
    .join('');
  l6Clic(d, a => l6Acheter(a.slice(2)));
}
function l6CorpsCoffre(d) {
  d.className += ' bp-page';
  const c =
    typeof l7CoffreCrew === 'function' && l7CoffreCrew()
      ? { or: l7CoffreTotal('or'), az: l7CoffreTotal('az'), mb: l7CoffreTotal('mb') }
      : l6S().coffre; // (lot D) le coffre du crew
  d.innerHTML =
    ['or', 'az', 'mb']
      .map(m =>
        bpRow(
          m,
          MAT[m].n + ' · ' + matSep(c[m] || 0),
          'au plus ' + matSep(l6CoffreMax(m)) + ' · par ' + L6_T.coffre.pas[m],
          bpBtn('+:' + m, 'DÉPOSER', !(matStock(m) > 0) || (c[m] || 0) >= l6CoffreMax(m)) +
            ' ' +
            bpBtn('-:' + m, 'REPRENDRE', !(c[m] > 0))
        )
      )
      .join('') +
    '<p class="pm-info">' +
    (typeof l7CoffreCrew === 'function' && l7CoffreCrew()
      ? 'Le coffre du crew : chacun dépose et reprend, tout le monde voit la même somme.'
      : 'Seul, c’est ta réserve. Avec ton crew, le coffre est partagé.') +
    '</p>';
  l6Clic(d, a => l6Coffre(a.slice(2), a[0] === '+' ? 1 : -1));
}
function l6CorpsTeintes(d) {
  d.className += ' bp-page';
  d.innerHTML =
    L6_TEINTES.map((T, i) => {
      const why = l6TeindrePourquoi(i),
        a = l6S().teintes.includes(i);
      return bpRow(
        't' + i,
        `<i class="l6-pastille" style="display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:6px;background:#${T[1].toString(16).padStart(6, '0')}"></i>` +
          lpEsc(T[0]),
        a ? 'à toi : elle se choisit dans Mon perso' : lpEsc(why || L6_T.couture.prix[i] + ' or'),
        a ? bpBtn('p:' + i, 'PORTER', false) : bpBtn('t:' + i, 'TEINDRE', !!why, 'or')
      );
    }).join('') +
    '<p class="pm-info">Une teinture achetée colore ta tenue ; tu changes de couleur quand tu veux dans Mon perso.</p>';
  l6Clic(d, a => (a[0] === 'p' ? l4Pose('c1', L6_C0 + +a.slice(2)) && l6Fin(0) : l6Teindre(+a.slice(2))));
}
