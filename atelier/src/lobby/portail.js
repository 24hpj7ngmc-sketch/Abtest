// [lobby/portail.js] Le menu des deux portails (V16.7) : le lobby donne à PORTAILMENU (commun/portail-menu.js) le contenu de l'accueil (héros, armes, partie, bonus, JOUER) et dessine le contenu
// de chaque page (Héros, Armes, Partie, Bonus, « ? »). Un seul menu pour L'Île des Cinq (#start) et Dernier Toit (#toitV) ; un futur jeu (Percée Céleste) ajoute son entrée dans PTJ.
// Commande de Frédéric (1er déc. 2026, maquettes validées : /home/claude/maquettes/portail-*.png) : « pas beau, trop chargé, pas assez intuitif » ; « un deuxième menu s'ouvre et ça casse la dynamique ».
// Ce que ce fichier remplace : lobSync (sGrid, sArms, sWel, sPrep, goTxt), toitDraw (dtGrid, dtRang, dtArms, dtWel, dtPrep, dtRec), drawMode (sMode, sCamp, sCampD), cycleDraw, les boutons « Arbres des héros » et « Tutoriel ».
// Rien ne change des règles : les choix gardés sont ceux d'avant (save.last, tWeap, save.stage, save.mode, save.toit.sel, save.wek / wel, save.hek / hel) ; le seul champ nouveau est save.ars (les 3 armes par jeu).
// ---- l'état du menu
const PT = {
  slot: { ile: 0, toit: 0 }, // la place d'arme dont on voit les éléments
  onglet: 'camp', // « camp » ou « libre » : l'onglet de la page Partie de L'Île
  dernier: 'ile', // le dernier portail ouvert (les armes que la présence annonce au salon)
  potesSig: '', // la rangée des potes telle qu'elle est dessinée (pour ne redessiner que si elle change)
  join: null // { jeu, hote: { nm, pa }, noms: [...] } : le menu a été ouvert par « Rejoindre » (Partie verrouillée, JOUER = rejoindre)
};
// les jeux qui ont un portail : leur conteneur, les ids de leurs boutons (les tests s'y tiennent), leur nom
const PTJ = {
  ile: { el: 'start', ids: { jouer: 'sGo', fermer: 'sBack', aide: 'sAide' }, nom: "L'Île des Cinq" },
  toit: { el: 'toitV', ids: { jouer: 'dtGo', fermer: 'dtBack', aide: 'dtAide' }, nom: 'Dernier Toit' }
};
const ptEl = j => $(PTJ[j].el),
  ptTic = () => SND.play('tick'),
  ptOuvert = () => (!$('start').hidden ? 'ile' : !$('toitV').hidden ? 'toit' : ''),
  ptVer = j => (j === 'ile' ? IleDesCinq : DernierToit).version || '';
// « de » devant un nom : « d'Ondine », « de Roc », « du pistolet »
const ptDe = n => (/^[AEIOUYÉÈÊ]/i.test(n) ? "d'" + n : 'de ' + n),
  ptNoms = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]),
  ptHpUrl = (e, ee) =>
    typeof HPHOTO === 'object'
      ? HPHOTO[
          { feu: 'braise', terre: 'roc', bois: 'sylve', elec: 'volt', eau: 'ondine', vent: 'zephyr' }[e] + '_' + ee
        ] || ''
      : '';
// ---- les 3 armes de départ de chaque jeu (contrat du chantier, §4) : save.ars = { ile: [...], toit: [...] }, dans l'ordre des places ; la 1re est l'arme en main au départ
// Lecture prudente : seulement des armes du jeu et possédées, sans doublon, 3 au plus ; vide ou absent : l'arme en main (tWeap) puis les autres armes possédées du jeu.
// La place 1 suit l'arme en main du lobby : si tWeap a changé ailleurs (salle d'armes, sélecteur), elle prend la place 1 (l'ancienne place 1 prend sa place, ou est remplacée).
function arsOf(jeu) {
  const A = armsOk(jeu);
  let L = (save.ars && Array.isArray(save.ars[jeu]) ? save.ars[jeu] : [])
    .filter((w, i, a) => typeof w === 'string' && A.includes(w) && a.indexOf(w) === i)
    .slice(0, 3);
  if (!L.length) L = (A.includes(tWeap) ? [tWeap] : []).concat(A.filter(w => w !== tWeap)).slice(0, 3);
  if (L.length && A.includes(tWeap) && L[0] !== tWeap) {
    const i = L.indexOf(tWeap);
    if (i > 0) [L[0], L[i]] = [L[i], L[0]];
    else L[0] = tWeap;
  }
  return L;
}
function arsSet(jeu, L) {
  if (!save.ars || typeof save.ars !== 'object') save.ars = {};
  save.ars[jeu] = L.slice(0, 3);
  if (L.length && armsOk(jeu).includes(L[0])) setWeap(L[0]);
  persist();
}
// ce que reçoivent les jeux (opts.arsenal) : [{ arme, element }]
const arsenalOf = jeu => arsOf(jeu).map(w => ({ arme: w, element: wEl(w) }));
// ---- Dernier Toit : le jour de reprise d'un niveau (DernierToit.reprise(niveau), contrat §2 : 0 s'il n'y en a pas ; la fonction peut ne pas exister encore)
function toitReprise(l) {
  try {
    if (typeof DernierToit.reprise !== 'function') return 0;
    const j = Math.round(+DernierToit.reprise(l));
    return Number.isFinite(j) && j > 1 ? Math.min(999, j) : 0;
  } catch (_) {
    return 0;
  }
}
// ---- L'Île : le prochain niveau de campagne à faire, choisi à l'ouverture du portail (le niveau choisi qui vient d'être fini passe au suivant ; une partie libre choisie reste)
function campProchain() {
  const c = campOf();
  if (c && (save.camp[c.el] || 0) < c.l) return c;
  if (c && c.l < CAMPN) return { el: c.el, l: c.l + 1 };
  for (const e of CAMPO) if ((save.camp[e] || 0) < CAMPN) return { el: e, l: (save.camp[e] || 0) + 1 };
  return c;
}
function ptIleDefaut() {
  const c = campOf();
  if (c ? (save.camp[c.el] || 0) >= c.l : typeof save.mode !== 'string' || save.stage) {
    const n = campProchain();
    if (n && campOpen(n.el, n.l)) {
      save.stage = n.el + n.l;
      persist();
    }
  }
}
// ---- les textes de la ligne Partie (accueil) et de la phrase du jeu
function ptPartie(jeu) {
  if (jeu === 'toit') {
    const r = toitRang(),
      j = toitReprise(r);
    return {
      titre: 'Niveau ' + r + (j ? ' · tu reprends au jour ' + j : ''),
      sous: j ? '' : 'sois secouru au jour 10'
    };
  }
  const cp = campOf(),
    m = gameMode();
  if (cp) {
    const fait = (save.camp[cp.el] || 0) >= cp.l;
    return {
      titre: 'Campagne ' + campN(cp),
      sous: (fait ? 'déjà fini, à rejouer' : 'la suite de ta campagne') + (m === 'hard' ? ' · Difficile' : '')
    };
  }
  return { titre: 'Partie libre · ' + MODES[m], sous: MODED[m][0] };
}
// ce que le jeu lancé annonce aux autres (présence `pa`, 60 caractères au plus)
const ptTexte = jeu => {
  const p = ptPartie(jeu);
  return (jeu === 'toit' ? p.titre.split(' · ')[0] : p.titre).slice(0, 60);
};
// ---- le salon : les potes en petite rangée en haut du menu (présence : LN.list ; `ar` et `pa` sont facultatifs, un téléphone plus ancien ne les envoie pas)
function ptPotes() {
  if (!net.room || !LN.up || !LN.list || LN.list.length < 2) return [];
  return LN.list
    .filter(o => !o.me)
    .map(o => ({
      nom: o.nm || EL[o.el].hero,
      image: ptHpUrl(o.el, o.ee || o.el),
      couleur: elc(o.ee || o.el),
      info: EL[o.el].hero + (o.ar && o.ar.length ? ' · ' + o.ar.map(w => WT[w].short).join(', ') : '')
    }));
}
// ---- les bonus
// ce que donnent « pour cette partie » : l'affûtage, les provisions, la bourse (utilisés au lancement, comme avant)
function ptPrep() {
  const p = save.prep || {};
  return [
    {
      id: 'aff',
      nom: 'Affûtage',
      ok: !!p.aff,
      val: p.aff ? '+' + p.aff + ' %' : '',
      src: p.aff ? 'dégâts · arsenal' : 'aucun · la arsenal en prépare'
    },
    {
      id: 'prov',
      nom: 'Provisions',
      ok: !!p.prov,
      val: p.prov ? '+' + p.prov + ' PV' : '',
      src: p.prov ? 'vie' : 'aucunes'
    },
    {
      id: 'bourse',
      nom: 'Bourse',
      ok: !!save.boost,
      val: save.boost ? '+' + BOOST_G + ' or' : '',
      src: save.boost ? 'or · marchand' : 'aucune · le marchand en vend'
    }
  ];
}
const ptPc = v => (v > 0 ? '+' : '−') + Math.abs(Math.round(v * 100)) + ' %';
// ce que donnent les arbres, toujours : l'arbre du héros, celui de chaque arme choisie, la maîtrise de l'élément. Lignes { nom, txt, couleur }
function ptActifs(jeu) {
  const el = tHero,
    L = [],
    hm = {};
  for (const n of HT[el].nodes) hm[n.key] = (hm[n.key] || 0) + (save.hl[el][n.id] || 0) * n.inc;
  const h = [];
  if (hm.abDmg) h.push('compétence ' + ptPc(hm.abDmg));
  if (hm.uDmg) h.push('ultime ' + ptPc(hm.uDmg));
  if (hm.abCd) h.push('recharge −' + String(r1(hm.abCd)).replace('.', ',') + ' s');
  if (hm.hHp) h.push('vie +' + Math.round(hm.hHp));
  L.push({ nom: EL[el].hero, txt: h.join(' · '), couleur: hc(el) });
  for (const w of arsOf(jeu)) {
    const m = {};
    for (const n of WT[w].nodes.concat(WT[w].gt && WT[w].gt[jeu] ? WT[w].gt[jeu].nodes : []))
      m[n.key] = (m[n.key] || 0) + (save.wl[w][n.id] || 0) * n.inc;
    const a = [],
      d = (m.hDmg || 0) + (m.tDmg || 0),
      c = (m.hCd || 0) + (m.tCd || 0),
      k = (m.hCrit || 0) + (m.tCrit || 0);
    if (d) a.push('dégâts ' + ptPc(d));
    if (c) a.push('cadence ' + ptPc(c));
    if (k) a.push('critique ' + (k > 0 ? '+' : '−') + Math.abs(Math.round(k * 100)) + ' pts');
    L.push({ nom: WT[w].short, txt: a.join(' · '), couleur: elc(wEl(w)) });
  }
  const vus = [];
  for (const e of [elH(el)].concat(arsOf(jeu).map(w => wEl(w))))
    if (e !== 'neutre' && !vus.includes(e) && maL(e)) {
      vus.push(e);
      L.push({
        nom: 'Maîtrise ' + EL[e].n,
        txt: '+' + Math.round(maK(e) * 100) + ' % (niveau ' + maL(e) + ')',
        couleur: elc(e),
        maitrise: true
      });
    }
  return L;
}
// ---- l'accueil
function ptDesc(jeu) {
  const J = PTJ[jeu],
    el = tHero,
    A = arsOf(jeu),
    P = ptPartie(jeu),
    prep = ptPrep().filter(p => p.ok),
    potes = ptPotes(),
    join = PT.join && PT.join.jeu === jeu ? PT.join : null,
    img = ptHpUrl(el, elH(el));
  const o = {
    id: jeu,
    ids: J.ids,
    titre: J.nom,
    version: ptVer(jeu),
    sous:
      jeu === 'ile'
        ? "Défends le cœur de l'île pendant 20 vagues."
        : 'Tiens dix jours sans laisser les zombies filer vers la ville.',
    potes,
    lignes: [
      {
        id: 'heros',
        nom: 'Héros',
        image: img ? `<img class="pm-mini" style="--c:${hc(el)}" src="${img}" alt="">` : '',
        titre: EL[el].hero,
        sous: ROLE[el] + (elH(el) === 'neutre' ? ' · sans élément' : ' · élément ' + EL[elH(el)].n)
      },
      {
        id: 'armes',
        nom: 'Armes',
        image: `<span class="pm-armes">${A.map(w => (WPHOTO[w] ? `<img class="pm-arme" src="${WPHOTO[w]}" alt="">` : '')).join('')}</span>`,
        titre: A.map(w => WT[w].short).join(' · ')
      },
      join
        ? {
            id: 'partie',
            nom: 'Partie',
            fixe: true,
            titre: join.hote.pa || 'Celle de ' + join.hote.nm,
            sous: '🔒 ' + (join.hote.pa ? 'choisie par ' : 'la même que ') + join.hote.nm
          }
        : { id: 'partie', nom: 'Partie', titre: P.titre, sous: P.sous, pastille: pastLigne(jeu, 'partie') },
      prep.length
        ? {
            id: 'bonus',
            nom: 'Bonus',
            or: true,
            titre: prep
              .map(p => p.nom.toLowerCase() + ' ' + p.val)
              .join(' · ')
              .replace(/^./, c => c.toUpperCase()),
            sous: 'achetés au marchand, utilisés à cette partie'
          }
        : {
            id: 'bonus',
            nom: 'Bonus',
            grise: true,
            titre: 'Aucun',
            sous: "l'arsenal et le marchand en préparent"
          }
    ],
    pages: {
      heros: { titre: 'Ton héros', corps: d => ptHeros(d) },
      armes: { titre: 'Tes ' + A.length + ' arme' + (A.length > 1 ? 's' : ''), corps: d => ptArmes(d, jeu) },
      partie: {
        titre: jeu === 'toit' ? 'Partie · Dernier Toit' : 'Partie',
        corps: d => (jeu === 'toit' ? ptPartieToit(d) : ptPartieIle(d))
      },
      bonus: { titre: 'Bonus', corps: d => ptBonus(d, jeu) },
      aide: { titre: 'Comment jouer', corps: d => ptAide(d, jeu) }
    },
    jouer: {
      texte: 'JOUER',
      sous: join ? 'tu rejoins ' + ptNoms(join.noms) : '',
      fait: () => (jeu === 'toit' ? toitGo(tHero) : ileGo(tHero))
    },
    tic: ptTic,
    // (pastilles) la page Partie ouverte : le nouveau niveau a été vu
    surPage: id => {
      if (id === 'partie') pastVu('camp', jeu);
    },
    son: { go: () => SND.play('go') },
    fermer: () => {
      PT.join = null;
      PORTAILMENU.fermer(ptEl(jeu));
    }
  };
  return o;
}
// redessine les menus ouverts (appelé par lobSync : un choix, un achat, un retour de partie…)
function portailSync() {
  for (const j in PTJ) {
    const e = ptEl(j);
    if (!e.hidden) PORTAILMENU.dessiner(e, ptDesc(j));
  }
}
const syncHeroes = portailSync;
// ouvre le menu du portail de ce jeu (page : l'id d'une page, facultatif ; join : le menu s'ouvre par « Rejoindre »)
function portailOpen(jeu, page, join) {
  PT.join = join || null;
  PT.dernier = jeu;
  PT.slot[jeu] = 0;
  if (jeu === 'ile') {
    ptIleDefaut();
    PT.onglet = campOf() ? 'camp' : 'libre';
  }
  // la place 1 suit l'arme en main : on garde ce que la lecture a rendu
  arsSet(jeu, arsOf(jeu));
  PORTAILMENU.ouvrir(ptEl(jeu), ptDesc(jeu), page);
  if (page === 'partie') pastVu('camp', jeu);
  ptTic();
}
// ---- page Héros
function ptHeros(d) {
  const cur = tHero,
    nom = EL[cur].hero;
  d.innerHTML =
    `<div class="pt-hgrille">${HEROS.map(e => {
      const u = ptHpUrl(e, elH(e)),
        im = u ? `<img src="${u}" alt="">` : '<img alt="">';
      return hOk(e)
        ? `<button class="pt-hc${e === cur ? ' cur' : ''}" type="button" style="--c:${hc(e)}" data-el="${e}">${im}<b>${EL[e].hero}</b><small>${ROLE[e]} · niv. ${hLevel(e)}</small></button>`
        : `<button class="pt-hc lock" type="button" style="--c:${hc(e)}" data-el="${e}">${im}<b>${ico('lock')}${EL[e].hero}</b><small>${ROLE[e]}</small><em>Hall des héros</em></button>`;
    }).join('')}</div>` + ptPuces('Élément ' + ptDe(nom) + ' :', e => elAchH(cur, e), elH(cur), nom);
  d.querySelectorAll('.pt-hc').forEach(
    b =>
      (b.onclick = () => {
        lobHero(b.dataset.el);
        portailSync();
      })
  );
  ptPucesLier(d, e => setHEl(cur, e), nom);
}
// la rangée des éléments : Neutre et les six éléments, ceux achetés se portent d'un toucher, les autres sont grisés avec leur cadenas (Hall des éléments)
function ptPuces(titre, ach, cur) {
  return (
    `<div class="pm-puces"><span>${titre}</span>` +
    ['neutre']
      .concat(HEROS)
      .map(e =>
        ach(e)
          ? `<button class="pm-puce${e === cur ? ' on' : ''}" type="button" style="--c:${elc(e)}" data-e="${e}">${EL[e].n}</button>`
          : `<button class="pm-puce lock" type="button" style="--c:${elc(e)}" data-lock="${e}">${EL[e].n}${ico('lock')}</button>`
      )
      .join('') +
    '</div>'
  );
}
function ptPucesLier(d, choisir, nom) {
  d.querySelectorAll('.pm-puce[data-e]').forEach(
    b =>
      (b.onclick = () => {
        if (choisir(b.dataset.e)) {
          ptTic();
          lobSync();
        }
      })
  );
  d.querySelectorAll('.pm-puce.lock').forEach(
    b =>
      (b.onclick = () => {
        toast(EL[b.dataset.lock].n + ' : pas encore acheté pour ' + nom + '. Hall des éléments');
        toastT = 3.5;
        ptTic();
      })
  );
}
const ptArmeDe = {
  pistolet: 'du pistolet',
  assaut: "de l'assaut",
  sniper: 'du sniper',
  fusil: 'du fusil',
  pompe: 'de la pompe',
  lance: 'du lance-flammes'
};
// ---- page Armes : trois places, la grille des armes (toucher l'ajoute dans la 1re place libre, la retoucher la retire), les éléments de la place choisie
function ptArmes(d, jeu) {
  const L = arsOf(jeu),
    T = armsOf(jeu),
    s = Math.min(PT.slot[jeu] || 0, L.length - 1),
    w0 = L[Math.max(0, s)];
  PT.slot[jeu] = Math.max(0, s);
  d.innerHTML =
    `<div class="pt-slots">${[0, 1, 2]
      .map(i => {
        const w = L[i];
        return w
          ? `<button class="pt-slot${i === s ? ' cur' : ''}" type="button" style="--c:${elc(wEl(w))}" data-i="${i}"><i>${i + 1}</i><span><b>${WT[w].short}</b><small>${EL[wEl(w)].n}</small></span></button>`
          : `<span class="pt-slot vide"><i>${i + 1}</i><span><small>libre</small></span></span>`;
      })
      .join('')}</div>` +
    `<div class="pt-agrille">${T.map(w => {
      const k = L.indexOf(w),
        ph = WPHOTO[w] ? `<img src="${WPHOTO[w]}" alt="">` : '';
      return wOk(w)
        ? `<button class="pt-arme${k >= 0 ? ' on' : ''}" type="button" data-w="${w}">${ph}<b>${WT[w].short}</b><small>niv. ${wLevel(w)}</small>${k >= 0 ? `<i>${k + 1}</i>` : ''}</button>`
        : `<button class="pt-arme lock" type="button" data-w="${w}">${ph}<b>${ico('lock')}${WT[w].short}</b><small>à débloquer</small></button>`;
    }).join('')}</div>` +
    ptPuces('Élément ' + (ptArmeDe[w0] || "de l'arme") + ' :', e => elAchW(w0, e), wEl(w0));
  d.querySelectorAll('.pt-slot[data-i]').forEach(
    b =>
      (b.onclick = () => {
        PT.slot[jeu] = +b.dataset.i;
        ptTic();
        portailSync();
      })
  );
  d.querySelectorAll('.pt-arme').forEach(
    b =>
      (b.onclick = () => {
        const w = b.dataset.w;
        if (!wOk(w)) {
          toast(WT[w].short + " : pas encore à toi. À débloquer à l'arsenal");
          toastT = 3.5;
          ptTic();
          return;
        }
        const N = arsOf(jeu);
        if (N.includes(w)) {
          if (N.length < 2) {
            toast('Garde au moins une arme');
            ptTic();
            return;
          }
          N.splice(N.indexOf(w), 1);
        } else if (N.length >= 3) {
          toast('Tes 3 places sont prises : retouche une arme pour la retirer');
          ptTic();
          return;
        } else {
          N.push(w);
          PT.slot[jeu] = N.length - 1;
        }
        arsSet(jeu, N);
        PT.slot[jeu] = Math.min(PT.slot[jeu], N.length - 1);
        ptTic();
        lobSync();
      })
  );
  ptPucesLier(d, e => setWEl(w0, e), WT[w0].short);
}
// ---- page Partie, L'Île : Campagne (6 éléments × 4 niveaux, le niveau 1 en bas) | Partie libre (Normal, Difficile)
function ptPartieIle(d) {
  const cp = campOf(),
    m = gameMode(),
    camp = PT.onglet === 'camp';
  let h = `<div class="pm-seg"><button type="button" data-t="camp" class="${camp ? 'on' : ''}">Campagne</button><button type="button" data-t="libre" class="${camp ? '' : 'on'}">Partie libre</button></div>`;
  if (camp) {
    const rows = [];
    for (let l = CAMPN; l >= 1; l--)
      for (const e of CAMPO) {
        const fait = (save.camp[e] || 0) >= l,
          ouvert = campOpen(e, l),
          cur = cp && cp.el === e && cp.l === l;
        rows.push(
          `<button class="pt-nv${fait ? ' fait' : ''}${ouvert ? '' : ' lock'}${cur ? ' cur' : ''}" type="button" style="--c:${elc(e)}" data-s="${e + l}" data-l="${l}">${ouvert ? l + (fait ? ' ✓' : '') : ico('lock')}</button>`
        );
      }
    h += `<div class="pt-camp">${rows.join('')}${CAMPO.map(e => `<b style="--c:${elc(e)}">${EL[e].n}</b>`).join('')}</div>`;
    if (cp) {
      const vie = Math.round((CAMPK[cp.l - 1] - 1) * 100),
        fait = (save.camp[cp.el] || 0) >= cp.l;
      h += `<p class="pm-info"><b style="color:${elc(cp.el)}">${campN(cp)}</b> — ${vie > 0 ? 'ennemis +' + vie + ' % de vie' : 'ennemis de base'} · gains ×${payT(PAYK[cp.l - 1])} · ${fait ? 'déjà fini' : '1er passage : +' + 100 * cp.l + ' or'}</p>`;
    } else h += `<p class="pm-info">Six éléments, quatre niveaux : finis le 1 pour ouvrir le 2.</p>`;
  } else
    h += `<div class="pm-cartes" style="grid-template-columns:1fr 1fr">${Object.keys(MODES)
      .map(
        k =>
          `<button class="pm-choix${!cp && k === m ? ' cur' : ''}" type="button" data-k="${k}"><b>${MODES[k]}</b><em>${MODED[k][0]}</em><small>${MODED[k][1]}</small></button>`
      )
      .join('')}</div>`;
  d.innerHTML = h;
  d.querySelectorAll('.pm-seg button').forEach(
    b =>
      (b.onclick = () => {
        PT.onglet = b.dataset.t;
        ptTic();
        portailSync();
      })
  );
  d.querySelectorAll('.pt-nv').forEach(
    b =>
      (b.onclick = () => {
        const e = b.dataset.s.slice(0, -1),
          l = +b.dataset.l;
        if (!campOpen(e, l)) {
          toast("Finis d'abord " + EL[e].n + ' · niveau ' + (l - 1));
          ptTic();
          return;
        }
        save.stage = b.dataset.s;
        save.mode = 'normal';
        persist();
        ptTic();
        lobSync();
      })
  );
  d.querySelectorAll('.pm-choix[data-k]').forEach(
    b =>
      (b.onclick = () => {
        save.mode = b.dataset.k;
        save.stage = '';
        persist();
        ptTic();
        lobSync();
      })
  );
}
// ---- page Partie, Dernier Toit : quatre cartes de niveau (fait, ouvert, cadenas), le but et le record
function ptPartieToit(d) {
  const rs = toitRang(),
    R0 = save.toit.r || 0,
    rec = save.rec.toit || 0;
  d.innerHTML =
    `<div class="pm-cartes" style="grid-template-columns:repeat(${PAYK.length},1fr)">${PAYK.map((_, i) => {
      const l = i + 1,
        ouvert = l <= R0 + 1,
        j = ouvert ? toitReprise(l) : 0;
      return (
        `<button class="pm-choix${R0 >= l ? ' fait' : ''}${rs === l ? ' cur' : ''}${ouvert ? '' : ' lock'}" type="button" data-l="${l}">` +
        `<b>${ouvert ? '' : ico('lock')}Niveau ${l}${R0 >= l ? ' ✓' : ''}</b>` +
        (ouvert
          ? `<small>${l > 1 ? 'zombies +' + Math.round((CAMPK[l - 1] - 1) * 100) + ' % de vie' : 'zombies de base'}</small><small>gains ×${payT(PAYK[l - 1])}</small>${j ? `<em>tu reprends au jour ${j}</em>` : ''}`
          : `<small>sois secouru au niveau ${l - 1}</small>`) +
        '</button>'
      );
    }).join('')}</div>` +
    `<p class="pm-info">Tiens dix jours sans laisser les zombies filer vers la ville. ${
      rec
        ? 'Ton record : ' + rec + ' jour' + (rec > 1 ? 's' : '') + (rec >= 10 ? ' (secouru)' : '') + '.'
        : 'Tu es secouru au dixième jour.'
    }</p>`;
  d.querySelectorAll('.pm-choix').forEach(
    b =>
      (b.onclick = () => {
        const l = +b.dataset.l;
        if (l > R0 + 1) {
          toast("Sois d'abord secouru au niveau " + (l - 1));
          ptTic();
          return;
        }
        save.toit.sel = l;
        persist();
        ptTic();
        lobSync();
      })
  );
}
// ---- page Bonus : « Pour cette partie » (utilisés au lancement) | « Toujours actifs » (arbres et maîtrise)
function ptBonus(d, jeu) {
  const bl = (nom, txt, cl) => `<div class="pm-bl${cl ? ' ' + cl : ''}"><b>${nom}</b><small>${txt}</small></div>`;
  d.innerHTML =
    `<div class="pm-deux"><div class="pm-bloc"><h3>Pour cette partie</h3>${ptPrep()
      .map(p => bl(p.nom + (p.ok ? ' ' + p.val : ''), p.src, p.ok ? 'or' : 'off'))
      .join('')}<p class="pm-note">Utilisés au lancement de la partie.</p></div>` +
    `<div class="pm-bloc"><h3>Toujours actifs</h3>${ptActifs(jeu)
      .map(a => bl(`<span style="color:${a.couleur}">${a.nom}</span>`, a.txt || 'arbre pas encore amélioré'))
      .join('')}<p class="pm-note">Tes arbres et le Hall des éléments.</p></div></div>`;
}
// ---- page « ? » : trois règles, la boucle des faiblesses et le tutoriel (L'Île)
// la boucle des faiblesses telle que le jeu la publie (BEATS) : à six depuis L'Île des Cinq V2.1
function cycleHtml() {
  const L = ['eau'];
  for (let i = 0; i < 7 && BEATS[L[L.length - 1]]; i++) {
    L.push(BEATS[L[L.length - 1]]);
    if (L[L.length - 1] === 'eau') break;
  }
  return L.filter(e => EL[e])
    .map(dot)
    .join('<span>bat</span>');
}
function ptAide(d, jeu) {
  const R =
    jeu === 'toit'
      ? [
          "Tiens <b>dix jours</b> sur ton immeuble : l'hélicoptère vient te chercher.",
          'Les zombies montent de la rue : <b>ne les laisse pas filer</b> vers la ville.',
          'Si tu tombes, <b>tu te relèves</b> : seule la ville peut tomber.',
          // (effets) les effets de la partie (commun/effets.js)
          'Ramasse les <b>effets</b> : choisis-en 1 sur 3, ils durent toute la partie.'
        ]
      : [
          "Les ennemis sortent de la mer, tout autour. <b>Défends le cœur</b> au centre de l'île.",
          'Entre deux vagues, <b>vue du ciel</b> : pose et améliore tes défenses, puis « Prêt ».',
          "Tire avec l'<b>élément qui bat</b> celui de l'ennemi : dégâts en plus.",
          'Ramasse les <b>effets</b> : choisis-en 1 sur 3, ils durent toute la partie.'
        ];
  d.innerHTML =
    `<div class="pm-regles">${R.map((t, i) => `<div><i>${i + 1}</i><span>${t}</span></div>`).join('')}</div>` +
    (jeu === 'ile'
      ? `<div class="pm-cycle">${cycleHtml()}</div><button class="pm-lig" type="button" data-a="tuto"><span><b>Tutoriel guidé</b>3 min, le cœur ne peut pas tomber</span><i>›</i></button>`
      : '');
  const t = d.querySelector('[data-a=tuto]');
  if (t)
    t.onclick = () => {
      ptTic();
      ileTuto();
    };
}
// ---- l'écran de chargement (maquette « ch ») : du toucher sur JOUER au message « prêt » du jeu ; ileSos / toitSos restent au-dessus
const ptArt = { eau: "l'", feu: 'le ', bois: 'la ', terre: 'la ', elec: "l'", vent: 'le ' };
function ptCharge(jeu, el, x) {
  const tuto = !!(x && x.tuto),
    cp = jeu === 'ile' && !tuto ? campOf() : null,
    j = PT.join && PT.join.jeu === jeu ? PT.join : null;
  let ligne = tuto ? 'Tutoriel guidé' : ptPartie(jeu).titre,
    astuce;
  if (cp) {
    const b = Object.keys(BEATS).find(k => BEATS[k] === cp.el);
    astuce = `Astuce : ${ptArt[b]}${dot(b)} bat ${ptArt[cp.el]}${dot(cp.el)}. Ce niveau en est plein.${
      CAMPS[cp.el] ? ' Attaquant spécial : ' + KINDS[CAMPS[cp.el]].n + ' (' + CAMPD[CAMPS[cp.el]] + ').' : ''
    }`;
  } else if (jeu === 'toit') astuce = 'Astuce : si tu tombes, tu te relèves. Seule la ville peut tomber.';
  else astuce = 'Astuce : entre deux vagues, passe en vue du ciel pour poser tes défenses.';
  if (j) {
    ligne = 'Tu rejoins ' + ptNoms(j.noms);
    astuce = '';
  }
  PORTAILMENU.chargement({
    titre: PTJ[jeu].nom,
    image: ptHpUrl(el, elH(el)),
    couleur: hc(el),
    ligne,
    astuce
  });
}
