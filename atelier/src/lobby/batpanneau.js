// [lobby/batpanneau.js] Le panneau commun des bâtiments (V16.9 « bâtiments »), un seul conteneur #batV pour les huit bâtiments où l'on entre : Hall des héros, Salle d'armes,
// Hall des éléments, Marchand, Taverne, Musée, Mine, Maison. Même module que les portails (PORTAILMENU, commun/portail-menu.js) : en haut le nom, le niveau, l'or, ✕ ; des lignes « › » qui ouvrent leur page ;
// « Améliorer » toujours en dernier (une page commune : Maintenant / Après, la condition, le bouton doré). Acheter = 1 toucher sur le prix doré d'une ligne. Contrat : docs/BATIMENTS-CONTRAT.md.
// Les pages des halls (Héros, Armes) viennent de lobby/fiches.js (chantier H) : tant que ses fonctions n'existent pas, des pages de secours simples tiennent leur place.
// Les anciens noms (hallOpen, shopOpen, elemOpen, lootOpen, homeOpen, tavOpen, upOpen, armesVoir) restent, dans batiments.js et les fichiers de chaque bâtiment, et appellent batOuvrir.
// BATO : l'état lu par les pages de H { k (clé du bâtiment), B (le bâtiment), sel (le héros ou l'arme regardé), onglet (Hall des éléments : 'heros' | 'armes'), hl (ce qui brille) }.
const BATO = { k: '', B: null, sel: '', onglet: 'heros', hl: '', app: null }, // app : (palais) l'étage de l'appart regardé, ou null
  bpEl = () => $('batV'),
  bpVu = () => !bpEl().hidden,
  bpPage = () => (bpVu() ? PORTAILMENU.actif(bpEl()) : ''),
  bpTic = () => SND.play('tick'),
  bpEsc = s => PORTAILMENU.esc(s);
const BPN = {
    hall: ['Hall des héros', 'le Hall des héros'],
    armes: ['Arsenal', 'l’Arsenal'],
    elem: ['Hall des éléments', 'le Hall des éléments'],
    marchand: ['Marchand', 'le Marchand'],
    taverne: ['Taverne', 'la Taverne'],
    musee: ['Musée', 'le Musée'],
    mine: ['Mine d’étoiles', 'la Mine d’étoiles'],
    maison: ['Palais', 'le Palais'], // (crew céleste) la Maison est devenue le palais du crew (lobby/palais.js)
    sanct: ['Sanctuaire', 'le Sanctuaire'],
    mairie: ['Mairie', 'la Mairie'],
    camp: ['Camp', 'le Camp'],
    atelier: ['Atelier des bâtisseurs', 'l’Atelier des bâtisseurs'], // (ressources) BATD.atelier : lobby/atelier.js
    carriere: ['Carrière de Marbrufle', 'la Carrière de Marbrufle'] // (ressources) BATD.carriere : lobby/carrieres.js
  },
  BPOR = () => ({ texte: String(save.gold) + ' or', couleur: MAT.or.c }),
  BPEC = e => ({ texte: save.sh[e] + ' éclats', couleur: pvC(CHARTE.RES.eclats.c, '#3fa9ff') });
let bpElSel = { heros: '', armes: '' };
// le Guide demande si un panneau a été ouvert puis refermé (page : celle qu'il faut avoir vue)
function batSeen(k, page) {
  const id = 'bat:' + k + (page || ''),
    ici = bpVu() && BATO.k === k;
  if (ici && (!page || bpPage() === page)) GD.op = id;
  return GD.op === id && !ici;
}
// ---- ouvrir, redessiner, fermer
function batOuvrir(k, page, o) {
  o = o || {};
  if (!BATD[k]) return;
  BATO.k = k;
  qtFait('entrer', k); // (le livre, lot 2) « entre à la Mine, au Musée… »
  // le bâtiment de l'île où l'on est : celui qu'on donne, sinon celui devant lequel on se tient, sinon (chez soi) le sien
  const nb = o.B || (LB.near && LB.near.B);
  BATO.B = nb && nb.t === k ? nb : VISIT.on ? null : myVil().find(B => B.t === k) || null;
  BATO.sel = o.sel || '';
  BATO.hl = o.hl === undefined || o.hl === null ? '' : String(o.hl);
  BATO.app = o.app === undefined || o.app === null ? null : o.app;
  BATO.onglet = k === 'elem' && page === 'armes' ? 'armes' : 'heros';
  if (page === 'amel' && BATO.B) pastVu('up', BATO.B); // (pastilles) ouverte tout de suite sur Améliorer : vue avant de dessiner (pas de flèche au retour à l'accueil)
  PORTAILMENU.ouvrir(bpEl(), batDesc(), page || '');
  bpTic();
  bpApres(true);
}
function batSync() {
  if (!BATO.k || !bpVu()) return;
  PORTAILMENU.dessiner(bpEl(), batDesc());
  bpApres(false);
}
function batFermer() {
  if (typeof VITRINE === 'object' && VITRINE.fermer) VITRINE.fermer();
  PORTAILMENU.fermer(bpEl());
  LB.flatArm = false;
  BATO.k = '';
  BATO.B = null;
  BATO.sel = '';
  BATO.hl = '';
  BATO.app = null;
}
const batAller = id => {
  BATO.onglet = id === 'armes' ? 'armes' : 'heros';
  PORTAILMENU.aller(bpEl(), id);
};
// la ligne qui brille : sur l'accueil la ligne ; sur une page, la rangée (data-k) ; amenée sous les yeux à l'ouverture
function bpApres(ouvre) {
  if (!BATO.hl) return;
  const e = bpEl(),
    L = e.querySelector('.pm-l[data-p="' + BATO.hl + '"]'),
    R = e.querySelector('[data-k="' + BATO.hl + '"]');
  if (L) L.classList.add('hl');
  if (R && ouvre && R.scrollIntoView) R.scrollIntoView({ block: 'center' });
}
// ---- le descripteur envoyé au module : le même pour tous, le contenu vient de BATD[k]
function batDesc() {
  const k = BATO.k,
    B = BATO.B,
    D = BATD[k](),
    l = B ? lvOf(B) : bLv(k) || 1,
    LA = bpLigneAmel(B);
  return {
    id: 'bat-' + k,
    ids: { fermer: 'batX' },
    titre: D.titre || BPN[k][0], // (palais) « Ton appart », « Appart de Léa », « Palais du crew »
    niveau: 'niv. ' + l,
    sous: D.sous,
    monnaies: [BPOR()].concat(D.mon || []),
    lignes: D.lignes.concat(D.sansAmel ? [] : [LA]),
    pages: Object.assign({}, D.pages, { amel: bpPageAmel(B), acc: chanPageAcc(B) }), // (ressources) acc : Accélérer (lobby/chantiers.js)
    jouer: null,
    largeur: 700,
    largeurLab: 150,
    tic: bpTic,
    fermer: batFermer,
    surPage: id => {
      BATO.hl = '';
      // (pastilles) la page Améliorer ouverte : la flèche verte a été vue (jusqu'à un nouveau niveau payable)
      if (id === 'amel' && B) {
        pastVu('up', B);
        LA.pastille = ''; // le retour à l'accueil redessine ce même descripteur : sans la flèche
      }
      if (k === 'elem' && (id === 'heros' || id === 'armes')) BATO.onglet = id;
    }
  };
}
// ---- Améliorer : la ligne (dernière de chaque accueil) et la page commune (règles : upEtat / upFaire dans lobby/recoltes.js)
const bpPeut = B => !!B && (!VISIT.on || (crewBatit() && !B.o)),
  bpAmelRaison = B => (!B ? 'Ce bâtiment n’est pas sur cette île' : CREW.on ? CREWNO : VISITNO);
function bpLigneAmel(B) {
  if (BATO.k === 'maison') return palaisLigneEvo(B);
  const k = BATO.k,
    l = B ? lvOf(B) : bLv(k) || 1,
    D = UPD[k],
    mx = l >= (CAT[k].mx || 3),
    E = B && bpPeut(B) ? upEtat(B) : null;
  return {
    id: 'amel',
    nom: 'Améliorer',
    amel: true,
    // (pastilles) la flèche verte quand on peut améliorer maintenant, jusqu'à ce que la page ait été ouverte
    pastille: B ? pastLigne(pastCle(B), 'amel') : '',
    titre: mx ? 'Niveau maximum' : 'Niveau ' + l + ' → ' + (l + 1),
    sous: D[0].replace(/^./, c => c.toLowerCase()) + ' ' + D[1](l) + (mx ? '' : ' → ' + D[1](l + 1)),
    prix: mx
      ? undefined
      : {
          texte: save.dev ? 'dev' : E ? E.p.or + ' or · ⏱ ' + chanDuree(E.chrono) : UPC[l + 1] + ' or',
          fait: () => PORTAILMENU.aller(bpEl(), 'amel')
        }
  };
}
function bpPageAmel(B) {
  if (BATO.k === 'maison') return palaisPageEvo(B);
  const k = BATO.k;
  return {
    titre: 'Améliorer ' + BPN[k][1],
    largeur: 700,
    monnaies: [{ texte: (B ? upOr(B) : save.gold) + ' or', couleur: MAT.or.c }].concat(
      B
        ? [
            { texte: matSep(matStock('az')) + ' Alzium', couleur: MAT.az.c },
            { texte: matSep(matStock('mb')) + ' Marbrufle', couleur: MAT.mb.c }
          ]
        : []
    ),
    corps: d => bpCorpsAmel(d, B),
    action: () => {
      if (!B || !bpPeut(B)) return { texte: 'AMÉLIORER', desactive: true, raison: bpAmelRaison(B) };
      const E = upEtat(B);
      if (E.mx) return { texte: 'NIVEAU MAXIMUM', desactive: true, raison: 'Ce bâtiment est au maximum' };
      return {
        texte: 'AMÉLIORER',
        // (V21.5, la charte) le prix sous le bouton, comme le croquis « charte-ameliorer »
        sous:
          save.dev || !pvOn()
            ? ''
            : [
                E.p.or && matSep(E.p.or) + ' or',
                E.p.az && matSep(E.p.az) + ' Alzium',
                E.p.mb && matSep(E.p.mb) + ' Marbrufle',
                E.chrono && chanDuree(E.chrono)
              ]
                .filter(Boolean)
                .join(' · '),
        desactive: !!E.why,
        raison: E.why,
        id: 'batGo',
        fait: () => upFaire(B)
      };
    }
  };
}
function bpCorpsAmel(d, B) {
  const k = BATO.k,
    D = UPD[k];
  if (!B) {
    d.innerHTML = `<p class="pm-info">${bpEsc(bpAmelRaison(B))}.</p>`;
    return;
  }
  const E = upEtat(B),
    l = E.l,
    carte = (cl, quand, niv) =>
      `<div class="bp-carte${cl}"><small>${quand}</small><b>Niveau ${niv}</b><span>${bpEsc(D[0])}</span><strong>${bpEsc(D[1](niv))}</strong></div>`,
    r = upRecolte(B);
  d.innerHTML =
    `<div class="bp-cartes${E.mx || E.why ? '' : ' ok'}">${carte('', 'Maintenant', l)}${E.mx ? '' : '<i>→</i>' + carte(' apres', 'Après', l + 1)}</div>` +
    // (ressources) les trois prix, le chrono et les bâtisseurs libres
    (E.mx
      ? ''
      : `<div class="ch-prix">${matPrixHTML(E.p)}${
          E.chrono ? `<span class="ch-tps">⏱ ${chanDuree(E.chrono)}</span>` : ''
        }${B.o ? '' : `<span class="ch-lib">${chanLibres()} / ${chanTotal()} bâtisseur${chanTotal() > 1 ? 's' : ''} libre${chanLibres() > 1 ? 's' : ''}</span>`}</div>`) +
    (E.mx
      ? `<div class="bp-cond ok">✓ Ce bâtiment est à son niveau maximum</div>`
      : E.cond
        ? `<div class="bp-cond ${E.cond.ok ? 'ok' : 'no'}">${E.cond.ok ? '✓ ' : ''}${bpEsc(E.cond.texte)}${
            // (Y aller) la condition parle du Hall des héros, ailleurs sur l'île : le petit bouton
            !E.cond.ok && B.t !== 'hall' && typeof yaBouton === 'function' ? yaBouton({ t: 'hall' }) : ''
          }</div>`
        : '') +
    `<p class="pm-info">${
      crewIci() && !B.o
        ? 'Payé avec la caisse du crew d’abord, puis ton or. Un bâtisseur s’en occupe, le niveau monte à la fin du chantier.'
        : B.o
          ? 'Payée avec ton or, pas avec la caisse. Elle monte tout de suite.'
          : 'Payé avec ton or, ton Alzium et ton Marbrufle. Un bâtisseur s’en occupe, le niveau monte à la fin du chantier.'
    }${r ? ' ' + bpEsc(r.t) : ''}</p>` +
    (chanEnCours(B)
      ? `<button class="bp-b ch-acc-go" type="button" data-a="accpage">Accélérer le chantier ›</button>`
      : '');
  const ag = d.querySelector('[data-a=accpage]');
  if (ag) ag.onclick = () => PORTAILMENU.aller(bpEl(), 'acc');
}
// ---- les petites briques des pages simples
const bpRow = (k, t, s, b) =>
    `<div class="bp-r${BATO.hl === String(k) ? ' vu' : ''}" data-k="${bpEsc(k)}"><span><b>${t}</b><small>${s}</small></span>${b || ''}</div>`,
  bpBtn = (a, t, off, cl) =>
    `<button class="bp-b${cl ? ' ' + cl : ''}" type="button" data-a="${a}"${off ? ' disabled' : ''}>${t}</button>`;
// ---- les descripteurs : { sous, mon (monnaies en plus), lignes (sans Améliorer), pages }
const BATD = {};
const bpMini = e => {
  const u = ptHpUrl(e, elH(e));
  return u ? `<img class="pm-mini" style="--c:${hc(e)}" src="${u}" alt="">` : '';
};
const bpHeroSel = () => (HEROS.includes(BATO.sel) ? BATO.sel : tHero),
  bpArmeSel = () => (WT[BATO.sel] ? BATO.sel : tWeap),
  bpElems = (ach, id) =>
    ['neutre']
      .concat(HEROS)
      .filter(e => ach(id, e))
      .map(e => EL[e].n)
      .join(', ');
// ---- Hall des héros : Héros · Arbre du héros · Élément
BATD.hall = () => {
  const e = bpHeroSel(),
    nom = EL[e].hero,
    own = hOk(e);
  return {
    sous: 'Tes héros : les incarner, les débloquer, faire monter leur arbre.',
    mon: [BPEC(e)],
    lignes: [
      {
        id: 'heros',
        nom: 'Héros',
        image: bpMini(e),
        titre: nom,
        sous:
          (e === tHero ? 'incarné' : own ? 'à toi' : 'pas encore à toi') +
          ' · ' +
          HEROS.filter(hOk).length +
          ' héros sur ' +
          HEROS.length
      },
      {
        id: 'arbre',
        nom: 'Arbre de ' + nom,
        grise: !own,
        titre: own ? save.sh[e] + ' éclats à dépenser' : 'pas encore à toi',
        sous: 'compétence, ultime, vie…',
        fait: () => {
          if (!own) return toast(nom + ' : pas encore à toi. Débloque-le d’abord');
          if (e !== tHero) lobHero(e);
          batFermer();
          openTree('hero');
        }
      },
      {
        id: 'elem',
        nom: 'Élément',
        titre: EL[elH(e)].n,
        sous: own ? bpElems(elAchH, e) + ' · d’autres au Hall des éléments' : 'à toi d’abord'
      }
    ],
    pages: {
      heros:
        typeof ficheHeros === 'function'
          ? {
              titre: 'Héros',
              largeur: 780,
              monnaies: ficheMonnaies('heros'),
              corps: d => ficheHeros(d),
              action: () => ficheHerosAction()
            }
          : bpPageHeros(),
      elem: bpPageElement('heros')
    }
  };
};
// le héros regardé : la page de secours (la grille d'aujourd'hui) et son bouton doré
function bpPageHeros() {
  return {
    titre: 'Héros',
    largeur: 780,
    monnaies: [BPOR(), BPEC(bpHeroSel())],
    corps: d => {
      const e = bpHeroSel();
      d.className += ' bp-page';
      d.innerHTML =
        `<div class="pt-hgrille">${HEROS.map(h => {
          const u = ptHpUrl(h, elH(h)),
            im = u ? `<img src="${u}" alt="">` : '<img alt="">';
          return hOk(h)
            ? `<button class="pt-hc${h === e ? ' cur' : ''}" type="button" style="--c:${hc(h)}" data-el="${h}">${im}<b>${EL[h].hero}</b><small>${ROLE[h]} · niv. ${hLevel(h)}</small></button>`
            : `<button class="pt-hc lock${h === e ? ' cur' : ''}" type="button" style="--c:${hc(h)}" data-el="${h}">${im}<b>${ico('lock')}${EL[h].hero}</b><small>${ROLE[h]}</small></button>`;
        }).join('')}</div>` +
        `<p class="pm-info"><b style="color:${hc(e)}">${EL[e].hero}</b> · ${ROLE[e]} : ${bpEsc(PASSIF[e])}. ${bpEsc(heroTag(e))}.</p>`;
      d.querySelectorAll('.pt-hc').forEach(
        b =>
          (b.onclick = () => {
            BATO.sel = b.dataset.el;
            bpTic();
            batSync();
          })
      );
    },
    action: () => {
      const e = bpHeroSel(),
        nom = EL[e].hero.toUpperCase();
      if (!hOk(e)) {
        const E = dbEtat('h'),
          why = dbWhy(E);
        return {
          texte: 'DÉBLOQUER ' + nom + ' · ' + E.prix + ' OR',
          desactive: !!why,
          raison: why,
          fait: () => hBuy(e) && batSync()
        };
      }
      return e === tHero
        ? {
            texte: 'ARBRE DE ' + nom + ' · ' + save.sh[e] + ' ÉCLATS',
            fait: () => {
              batFermer();
              openTree('hero');
            },
            second: { texte: 'Incarné ✓', desactive: true }
          }
        : { texte: 'INCARNER ' + nom, fait: () => lobHero(e) };
    }
  };
}
// la page « Élément » d'un héros (Hall des héros) ou d'une arme (Salle d'armes) : les puces, comme au portail
function bpPageElement(qui) {
  const H = qui === 'heros';
  return {
    titre: 'Élément',
    largeur: 700,
    corps: d => {
      const id = H ? bpHeroSel() : bpArmeSel(),
        nom = H ? EL[id].hero : WT[id].short,
        ok = H ? hOk(id) : wOk(id);
      d.innerHTML =
        ptPuces(
          'Élément ' + (H ? ptDe(nom) : ptArmeDe[id] || 'de l’arme') + ' :',
          e => (H ? elAchH(id, e) : elAchW(id, e)),
          H ? elH(id) : wEl(id)
        ) +
        `<p class="pm-info">${
          ok
            ? 'Un élément se porte d’un toucher une fois acheté. Les autres s’achètent au Hall des éléments (' +
              maPrix(1) +
              ' or chacun).'
            : nom + ' n’est pas encore à toi.'
        }</p>`;
      ptPucesLier(d, e => (H ? setHEl : setWEl)(id, e), nom);
    },
    action: null
  };
}
// ---- Salle d'armes : Armes · Arbre de l'arme · Élément · Affûtage
const bpPrepTxt = B => {
  const H = HV[B.t],
    s = save.hv.s[B.t] || 0,
    l = lvOf(B);
  return {
    titre: H.t(H.v(l)) + ' à ta prochaine partie',
    sous:
      s >= 1
        ? hvHeld(B.t)
          ? 'prête, mais tu en emportes déjà une'
          : 'prête : passe devant le bâtiment'
        : 'en préparation : ' + Math.round(s * 100) + ' %'
  };
};
BATD.armes = () => {
  const w = bpArmeSel(),
    own = wOk(w),
    B = BATO.B,
    P = B ? bpPrepTxt(B) : { titre: 'pas sur ton île', sous: '' };
  return {
    sous: 'Tes armes : les débloquer, les prendre en main, faire monter leur arbre.',
    lignes: [
      {
        id: 'armes',
        nom: 'Armes',
        image: WPHOTO[w] ? `<img class="pm-arme" src="${WPHOTO[w]}" alt="">` : '',
        titre: WT[w].short,
        sous:
          (w === tWeap ? 'en main' : own ? 'à toi' : 'pas encore à toi') +
          ' · ' +
          Object.keys(WT).filter(wOk).length +
          ' armes sur ' +
          Object.keys(WT).length
      },
      {
        id: 'arbre',
        nom: 'Arbre de l’arme',
        grise: !own,
        titre: own ? 'niveau ' + wLevel(w) : 'pas encore à toi',
        sous: WT[w].short + ' · dégâts, cadence, critique…',
        fait: () => {
          if (!own) return toast(WT[w].short + ' : pas encore à toi. Débloque-la d’abord');
          setWeap(w);
          batFermer();
          openTree('arme', w);
        }
      },
      {
        id: 'elem',
        nom: 'Élément',
        titre: EL[wEl(w)].n,
        sous: own ? bpElems(elAchW, w) + ' · d’autres au Hall des éléments' : 'à toi d’abord'
      },
      { id: 'aff', nom: 'Affûtage', pastille: pastLigne('armes', 'recolte'), titre: P.titre, sous: P.sous } // (pastilles) ✓ quand l'affûtage est prêt
    ],
    pages: {
      armes:
        typeof ficheArme === 'function'
          ? {
              titre: 'Armes',
              largeur: 780,
              monnaies: ficheMonnaies('armes'),
              corps: d => ficheArme(d),
              action: () => ficheArmeAction()
            }
          : bpPageArmes(),
      elem: bpPageElement('armes')
    }
  };
};
function bpPageArmes() {
  return {
    titre: 'Armes',
    largeur: 780,
    corps: d => {
      const w = bpArmeSel();
      d.className += ' bp-page';
      d.innerHTML =
        `<div class="pt-agrille">${Object.keys(WT)
          .map(a => {
            const ph = WPHOTO[a] ? `<img src="${WPHOTO[a]}" alt="">` : '';
            return wOk(a)
              ? `<button class="pt-arme${a === w ? ' on' : ''}" type="button" data-w="${a}">${ph}<b>${WT[a].short}</b><small>niv. ${wLevel(a)}</small></button>`
              : `<button class="pt-arme lock${a === w ? ' on' : ''}" type="button" data-w="${a}">${ph}<b>${ico('lock')}${WT[a].short}</b><small>à débloquer</small></button>`;
          })
          .join('')}</div>` + `<p class="pm-info"><b>${WT[w].title}</b> · ${EL[wEl(w)].n}.</p>`;
      d.querySelectorAll('.pt-arme').forEach(
        b =>
          (b.onclick = () => {
            BATO.sel = b.dataset.w;
            bpTic();
            batSync();
          })
      );
    },
    action: () => {
      const w = bpArmeSel(),
        nom = WT[w].short.toUpperCase();
      if (!wOk(w)) {
        const E = dbEtat('w'),
          why = dbWhy(E);
        return {
          texte: 'DÉBLOQUER ' + nom + ' · ' + E.prix + ' OR',
          desactive: !!why,
          raison: why,
          fait: () => wBuy(w) && batSync()
        };
      }
      return {
        texte: 'ARBRE DU ' + nom + ' ›',
        fait: () => {
          setWeap(w);
          batFermer();
          openTree('arme', w);
        },
        second: {
          texte: w === tWeap ? 'En main ✓' : 'Prendre en main',
          desactive: w === tWeap,
          fait: () => (setWeap(w), lobSync())
        }
      };
    }
  };
}
// ---- Hall des éléments : Héros · Armes (pages de H, onglets Héros | Armes) · Maîtrise
BATD.elem = () => {
  const nh = HEROS.filter(hOk).length,
    nw = Object.keys(WT).filter(wOk).length,
    pg = quoi => {
      const H = quoi === 'heros';
      return typeof ficheElem === 'function'
        ? {
            titre: H ? 'Héros' : 'Armes',
            largeur: 780,
            haut: s => ficheElemOnglets(s),
            corps: d => ficheElem(d, quoi),
            action: () => ficheElemAction()
          }
        : {
            titre: H ? 'Héros' : 'Armes',
            largeur: 780,
            haut: s => bpOnglets(s, quoi),
            corps: d => bpCorpsElem(d, H),
            action: null
          };
    };
  return {
    sous: 'Un élément s’achète pour un héros ou pour une arme ; la maîtrise rend chaque élément plus fort.',
    lignes: [
      { id: 'heros', nom: 'Héros', titre: nh + ' héros à toi', sous: 'choisir ou acheter leur élément' },
      { id: 'armes', nom: 'Armes', titre: nw + ' armes à toi', sous: 'choisir ou acheter leur élément' },
      {
        id: 'maitrise',
        nom: 'Maîtrise',
        titre: HEROS.reduce((a, e) => a + maL(e), 0) + ' niveaux au total',
        sous: '+' + Math.round(MAK * 100) + ' % de dégâts par niveau, pour chaque élément'
      }
    ],
    pages: { heros: pg('heros'), armes: pg('armes'), maitrise: bpPageMaitrise() }
  };
};
function bpOnglets(s, quoi) {
  s.innerHTML = `<span class="pm-seg"><button type="button" data-t="heros" class="${quoi === 'heros' ? 'on' : ''}">Héros</button><button type="button" data-t="armes" class="${quoi === 'armes' ? 'on' : ''}">Armes</button></span>`;
  s.querySelectorAll('button').forEach(b => (b.onclick = () => batAller(b.dataset.t)));
}
// secours : qui (puces) puis les éléments de ce héros ou de cette arme (le cadenas achète)
function bpCorpsElem(d, H) {
  const kk = H ? 'heros' : 'armes',
    liste = H ? HEROS.filter(hOk) : Object.keys(WT).filter(wOk);
  if (!liste.includes(bpElSel[kk]))
    bpElSel[kk] = liste.includes(H ? tHero : tWeap) ? (H ? tHero : tWeap) : liste[0] || '';
  const id = bpElSel[kk],
    ach = e => (H ? elAchH(id, e) : elAchW(id, e)),
    cur = !id ? 'neutre' : H ? elH(id) : wEl(id),
    PX = maPrix(1);
  d.className += ' bp-page';
  d.innerHTML =
    `<div class="pm-puces">${liste.map(k => `<button class="pm-puce${k === id ? ' on' : ''}" type="button" style="--c:${elc(H ? elH(k) : wEl(k))}" data-who="${k}">${H ? EL[k].hero : WT[k].short}</button>`).join('')}</div>` +
    (id
      ? ptPuces('Élément ' + ptDe(H ? EL[id].hero : WT[id].short) + ' :', ach, cur) +
        `<p class="pm-info">Touche un élément acheté pour le porter. Un cadenas s’achète ${PX} or${(save.gold || 0) < PX ? ' (il te manque ' + (PX - (save.gold || 0)) + ' or)' : ''}.</p>`
      : '');
  d.querySelectorAll('[data-who]').forEach(
    b =>
      (b.onclick = () => {
        bpElSel[kk] = b.dataset.who;
        bpTic();
        batSync();
      })
  );
  d.querySelectorAll('.pm-puce[data-e]').forEach(
    b =>
      (b.onclick = () => {
        (H ? setHEl : setWEl)(id, b.dataset.e);
        bpTic();
        lobSync();
      })
  );
  d.querySelectorAll('.pm-puce.lock').forEach(
    b =>
      (b.onclick = () => {
        if ((H ? elBuyH : elBuyW)(id, b.dataset.lock)) batSync();
      })
  );
}
// la maîtrise des six éléments (le niveau suivant : 1 toucher sur le prix)
function bpPageMaitrise() {
  return {
    titre: 'Maîtrise',
    largeur: 700,
    corps: d => {
      d.className += ' bp-page';
      d.innerHTML =
        `<div class="bp-grille">${ELORD.map(e => {
          const L = maL(e),
            c = L < MAMAX ? maPrix(L + 1) : 0,
            dots = Array.from({ length: MAMAX }, (_, k) => `<i${k < L ? ' class="on"' : ''}></i>`).join('');
          return bpRow(
            e,
            `<span style="color:${elc(e)}">${EL[e].n}</span> <em>${L} / ${MAMAX}</em>`,
            `<span class="mdots" style="--c:${elc(e)}">${dots}</span>+${Math.round(L * MAK * 100)} % aux dégâts`,
            bpBtn('buy" data-e="' + e, L >= MAMAX ? 'Maximum' : c + ' or', L >= MAMAX || (save.gold || 0) < c, 'or')
          );
        }).join('')}</div>` +
        `<p class="pm-note">Elle ne débloque rien, elle rend plus fort : les balles, la compétence et l’ultime de cet élément, sur L’Île des Cinq comme sur Dernier Toit.</p>`;
      d.querySelectorAll('button[data-e]').forEach(
        b =>
          (b.onclick = () => {
            if (elemBuy(b.dataset.e)) batSync();
          })
      );
    },
    action: null
  };
}
// ---- Marchand : Bourse de départ · Éclats (le prix doré achète tout de suite)
BATD.marchand = () => {
  const h = HEROS.includes(BATO.sel) ? BATO.sel : tHero,
    cb = shopP(BOOST_C),
    ce = shopP(SHARD_C);
  return {
    sous: 'L’or rapporté des parties se dépense ici.',
    lignes: [
      {
        id: 'boost',
        nom: 'Bourse de départ',
        pastille: pastLigne('marchand', 'recolte'), // (pastilles) ✓ quand la bourse préparée est à prendre
        titre: '+' + BOOST_G + ' or à ta prochaine partie',
        sous: save.boost ? 'prête, une seule d’avance' : 'une seule d’avance',
        prix: {
          texte: save.boost ? 'Prête' : cb + ' or',
          desactive: !!save.boost || save.gold < cb,
          fait: () => shopBuy('boost')
        }
      },
      {
        id: 'eclats',
        nom: 'Éclats',
        titre: '+100 éclats pour ' + EL[h].hero,
        sous: 'pour son arbre · il en a ' + save.sh[h],
        prix: { texte: ce + ' or', desactive: save.gold < ce, fait: () => shopBuy('shard') }
      }
    ],
    mon: [BPEC(h)],
    pages: {}
  };
};
// ---- Taverne : Défis
BATD.taverne = () => {
  const fin = save.q.filter(q => q && q.p >= q.n).length;
  return {
    sous: 'Les défis avancent à chaque partie, quel que soit le mini-jeu.',
    lignes: [
      {
        id: 'defis',
        nom: 'Défis',
        pastille: pastLigne('taverne', 'defis'), // (pastilles) ✓ quand un défi est réussi
        titre: save.q.length + ' défis en cours',
        sous: fin ? fin + ' à réclamer' : 'récompense en or et en renom'
      }
    ],
    pages: {
      defis: {
        titre: 'Défis',
        largeur: 700,
        corps: d => {
          d.className += ' bp-page';
          d.innerHTML = save.q
            .map((q, i) => {
              const done = q.p >= q.n,
                g = Math.round((q.g * tavK()) / 5) * 5;
              return bpRow(
                i,
                bpEsc(QT[q.k].t(q.n, q.el)),
                q.p + ' / ' + q.n + ' · récompense : ' + g + ' or et 10 renom',
                bpBtn('def" data-i="' + i, done ? 'Réclamer' : 'En cours', !done, done ? 'or' : '')
              );
            })
            .join('');
          // (pastilles) une marque ✓ sur chaque défi réussi, tant que les pastilles sont à oui
          {
            const mk = pastLigne('taverne', 'defis');
            d.querySelectorAll('.bp-r').forEach((r, i) => {
              const q = save.q[i];
              if (q && q.p >= q.n) pastSur(r.querySelector('b'), mk);
            });
          }
          // « Réclamer » : tavReclamer (lobby/taverne.js) fait le son, les pièces qui volent, l'annonce et redessine
          d.querySelectorAll('button[data-i]').forEach(b => (b.onclick = () => tavReclamer(+b.dataset.i)));
        },
        action: null
      }
    }
  };
};
// ---- Musée : Artefacts · Étoiles
BATD.musee = () => ({
  sous: 'Le butin rapporté des parties, exposé comme dans un vrai musée.',
  lignes: [
    {
      id: 'artefacts',
      nom: 'Artefacts',
      titre: artN() + ' / ' + LOOT.length + ' trouvés',
      sous: 'plus il y en a, plus le musée rapporte d’or'
    },
    {
      id: 'etoiles',
      nom: 'Étoiles',
      titre: HEROS.filter(e => save.loot['etoile_' + e]).length + ' / ' + HEROS.length + ' étoiles',
      sous: 'la première victoire d’un héros lui vaut la sienne'
    }
  ],
  pages: {
    artefacts: {
      titre: 'Artefacts',
      largeur: 700,
      corps: d => {
        d.className += ' bp-page';
        d.innerHTML = `<div class="bp-cells">${LOOT.map(L => {
          const n = save.loot[L[0]] || 0;
          return `<div class="lcell${n ? ' has' : ''}${L[0] === BATO.hl ? ' vu' : ''}" data-k="${L[0]}"><b>${L[1]}</b><small>${L[2]}</small><em>${n ? '× ' + n : 'pas encore trouvé'}</em></div>`;
        }).join('')}</div>`;
      },
      action: null
    },
    etoiles: {
      titre: 'Étoiles de victoire',
      largeur: 700,
      corps: d => {
        d.className += ' bp-page';
        d.innerHTML = `<p class="pm-info">La première victoire d’un héros lui vaut son étoile : elle brille dans sa niche, au fond du musée, à la couleur de son élément.</p><div class="bp-etoiles">${HEROS.map(
          e => {
            const k = 'etoile_' + e,
              n = save.loot[k];
            return `<span class="tchip${n ? ' sel' : ''}${k === BATO.hl ? ' vu' : ''}" data-k="${k}" style="${n ? 'border-color:' + hc(e) + ';color:' + hc(e) : ''}">Étoile ${ptDe(EL[e].hero)}</span>`;
          }
        ).join('')}</div>`;
      },
      action: null
    }
  }
});
// ---- Mine : Récolte (la réserve se ramasse en passant devant)
BATD.mine = () => {
  const B = BATO.B,
    r = B ? upRecolte(B) : null;
  return {
    sous: 'Elle produit de l’or à chaque partie terminée.',
    lignes: [
      {
        id: 'recolte',
        nom: 'Récolte',
        pastille: pastLigne('mine', 'recolte'), // (pastilles) ✓ quand la récolte est prête
        titre: B ? '+' + HV.mine.per(lvOf(B)) + ' or par partie' : 'pas sur ton île', // (île vivante) avec les mineurs et les porteurs
        sous: r ? r.s : ''
      }
    ],
    pages: {}
  };
};
// ---- Sanctuaire : Coffre du jour (la page de la série, lobby/sanctuaire.js) ; Améliorer ensuite, comme les autres
BATD.sanct = () => sanctDesc();
// ---- (crew céleste) le Palais : Chez toi (le lit, le coffre, le son, l'établi, la maquette, les portraits), Les apparts, Évolution (il suit l'île, rien à payer).
// Ouvert depuis l'appart d'un autre membre (BATO.app) : « Appart de Léa », on visite sans rien changer.
BATD.maison = () => {
  const B = BATO.B || (typeof palaisB === 'function' ? palaisB() : null),
    P = B && typeof palaisVue === 'function' ? palaisVue(B) : null,
    E = P ? P.E : [],
    ap = P && BATO.app !== null && P.E[BATO.app] ? P.E[BATO.app] : null,
    et = ap ? P.et[BATO.app] : null,
    pcs = et ? et.pieces.map(q => q.nom) : [];
  // l'appart d'un autre : sa place dans le palais, ses pièces
  if (ap && !ap.moi)
    return {
      titre: 'Appart de ' + ap.nom,
      sous: 'On visite : ici, rien ne change.',
      sansAmel: true,
      lignes: [
        {
          id: 'app',
          nom: 'Son appart',
          titre:
            (ap.chef ? 'Tout en haut, le chef' : 'Étage ' + (BATO.app + 1) + ' sur ' + E.length) +
            ' · ' +
            pcs.length +
            (pcs.length > 1 ? ' pièces' : ' pièce'),
          sous: pcs.join(', ')
        }
      ],
      pages: {
        app: {
          titre: 'Appart de ' + ap.nom,
          largeur: 700,
          corps: d => {
            d.className += ' bp-page';
            d.innerHTML =
              pcs
                .map(n => bpRow(n, bpEsc(n), 'L’appart grandit avec l’île : une pièce de plus à chaque évolution.'))
                .join('') +
              `<p class="pm-info">Son lit, son coffre et ses réglages sont à lui. Chez toi, ce sont les tiens.</p>`;
          },
          action: null
        }
      }
    };
  const moi = E.findIndex(e => e.moi),
    pcsMoi = P && moi >= 0 ? P.et[moi].pieces.map(q => q.nom) : [];
  return {
    titre: ap ? 'Ton appart' : E.length > 1 ? 'Palais du crew' : BPN.maison[0],
    sous:
      E.length > 1
        ? 'Un étage par membre, le chef tout en haut. Ton appart grandit avec l’île.'
        : 'Chez toi. Le lit, le coffre, le phonographe, l’établi, la maquette de l’île, tes portraits.',
    lignes: [
      { id: 'chez', nom: 'Chez toi', titre: 'Lit, coffre, son, établi, maquette', sous: 'réglages et point de réveil' }
    ].concat(
      E.length > 1
        ? [
            {
              id: 'apparts',
              nom: 'Les apparts',
              titre:
                E.length + ' apparts · ' + pcsMoi.length + (pcsMoi.length > 1 ? ' pièces chacun' : ' pièce chacun'),
              sous: E.slice()
                .reverse()
                .map(e => e.nom)
                .join(', ')
            }
          ]
        : []
    ),
    pages: {
      chez: {
        titre: 'Chez toi',
        largeur: 700,
        corps: d => {
          d.className += ' bp-page';
          d.innerHTML =
            bpRow('lit', 'Ton lit', 'C’est ici que tu te réveilles quand tu reviens sur ton île.') +
            bpRow('or', 'Ton coffre', 'Or gagné en partie : ' + UPD.maison[1](bLv('maison') || 1) + '.') +
            bpRow(
              'snd',
              'Son',
              'Bruitages du jeu et disque du phonographe.',
              bpBtn('snd', save.snd === false ? 'Coupé' : 'Activé')
            ) +
            (save.devOk
              ? bpRow(
                  'dev',
                  'Mode dev',
                  'L’établi, dans le hall. Raccourcis de test ; ici tout se pose gratuitement.',
                  bpBtn('dev', save.dev ? 'Activé' : 'Désactivé')
                )
              : bpRow('dev', 'L’établi', 'Un établi de bois, dans le hall : rien à y régler.')) +
            (VISIT.on
              ? bpRow('flat', 'La maquette de l’île', 'Le relief et les bâtiments de l’île où tu es.')
              : bpRow(
                  'flat',
                  'Remettre l’île à plat',
                  'Efface le relief. Les bâtiments restent en place.',
                  bpBtn('flat', LB.flatArm ? 'Confirmer' : 'Aplanir tout')
                )) +
            bpRow('toiles', 'Tes portraits', 'Tes héros, chacun dans son élément.', bpBtn('heros', 'Héros ›'));
          d.querySelectorAll('button[data-a]').forEach(
            b =>
              (b.onclick = () => {
                const a = b.dataset.a;
                if (a === 'snd') sndToggle();
                else if (a === 'dev' && save.devOk) devToggle();
                else if (a === 'heros') {
                  batFermer();
                  hallOpen();
                  return;
                } else if (a === 'flat' && !VISIT.on) {
                  if (!LB.flatArm) LB.flatArm = true;
                  else {
                    LB.flatArm = false;
                    TH.fill(0);
                    terrDraw();
                    terrSave();
                    vilGround();
                    persist();
                    toast('Île remise à plat');
                  }
                }
                lobSync();
              })
          );
        },
        action: null
      },
      apparts: {
        titre: 'Les apparts',
        largeur: 700,
        corps: d => {
          d.className += ' bp-page';
          d.innerHTML =
            E.map((e, i) => ({ e, i }))
              .reverse()
              .map(({ e, i }) =>
                bpRow(
                  'app' + i,
                  bpEsc((e.moi ? 'Toi · ' : '') + e.nom) + (e.chef ? ' <em>chef</em>' : ''),
                  (i === E.length - 1 ? 'Tout en haut' : 'Étage ' + (i + 1)) + ' · ' + pcsMoi.join(', ')
                )
              )
              .join('') +
            `<p class="pm-info">Un pote qui rejoint le crew ajoute un étage, en bas. On monte à pied par l’escalier de la tour, au fond du hall.</p>`;
        },
        action: null
      }
    }
  };
};
// ---- (palais) la ligne « Évolution » à la place d'« Améliorer » : le palais prend le niveau de l'évolution de l'île, rien à payer
function palaisLigneEvo(B) {
  const l = B ? lvOf(B) : Math.max(1, save.evo || 1);
  return {
    id: 'amel',
    nom: 'Évolution',
    titre: 'Niveau ' + l + ', celui de l’île',
    sous: 'or gagné en partie ' + UPD.maison[1](l) + ' · il grandit avec l’île'
  };
}
function palaisPageEvo(B) {
  const l = B ? lvOf(B) : Math.max(1, save.evo || 1),
    carte = (cl, quand, niv) =>
      `<div class="bp-carte${cl}"><small>${quand}</small><b>Niveau ${niv}</b><span>Or gagné en partie</span><strong>${bpEsc(UPD.maison[1](niv))}</strong></div>`;
  return {
    titre: 'Le palais grandit avec l’île',
    largeur: 700,
    corps: d => {
      d.innerHTML =
        `<div class="bp-cartes">${carte('', 'Maintenant', l)}${l < 6 ? '<i>→</i>' + carte(' apres', 'Évolution ' + (l + 1), l + 1) : ''}</div>` +
        `<p class="pm-info">Rien à payer : le palais prend le niveau de l’évolution de l’île. À chaque évolution, il grandit et chaque appart gagne une pièce. Pour le faire grandir, fais évoluer le Hall des héros.</p>`;
    },
    action: null
  };
}
