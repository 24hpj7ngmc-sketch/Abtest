// [lobby/dev.js] Le mode dev du lobby : raccourcis de test.
// ---- mode dev du lobby : raccourcis de test (le mode dev s'active dans la maison ou dans le panneau du portail ; tout se pose alors gratuitement)
const ldev = { fast: false, clip: false };
// (V18.6) sur l'île d'un autre (visite, île du crew d'un pote) : seulement les outils à soi (vol, vitesse, or, éclats, armes, héros…), pas ceux qui changent son île
const LDEV_ILE = [
  'hv',
  'bmax',
  'evo',
  'btout',
  'chfin',
  'demo',
  'demoniv',
  'rangerG',
  'avantG',
  'inv5',
  'clear',
  'flat',
  'celsim',
  'sim5'
];
// (crew céleste) les cinq faux membres de « Simuler 5 membres dans mon crew » (CREW.simMembres, lus par palaisEtages et par les tests du palais)
const LDEV_SIM = ['Maxou', 'Léa', 'Tom', 'Inès', 'Sacha'];
// ---- (menu DEV en onglets, commande du 14/12 de Grand Dieu tout-puissant, croquis 1 à 8) ----
// Un panneau brun à la charte : les rubriques à gauche, une page à la fois. Les outils des lots (vieDevHtml, qtDevHtml…) ne changent pas :
// on leur passe un B qui note chaque bouton { id, txt, on } au lieu de rendre du HTML, puis on les range par rubrique (LDEV_LOTS).
// Codes : interrupteur vert = oui, contour crème = non ; action = contour crème ; rouge = efface, en bas, second appui « Sûr ? » ;
// désactivé = brun clair à pointillés, 🔒 et la raison. Sauvegarde : save.devOng (dernier onglet), save.devRec (6 derniers boutons), save.devPret (DEV prêté).
const LDEV = { lot: '', sous: '', arm: '', armT: 0, jl: [] };
const LDEV_ONG = [
  ['rec', '★', 'Récents'],
  ['livre', '📖', 'Le livre'],
  ['moi', '🙂', 'Moi'],
  ['res', '◆', 'Ressources'],
  ['vil', '⌂', 'Village'],
  ['crew', '⚑', 'Crew'],
  ['jou', '➜', 'Joueurs'],
  ['rendu', '☀', 'Rendu'],
  ['essai', '⚗', 'Île d’essai']
];
// les cinq lots du livre : leur outil, leur interrupteur, et le rangement de leurs boutons (préfixe → rubrique ; « raz » va dans le rouge)
const LDEV_LOTS = [
  {
    k: 'vie',
    n: 1,
    nom: 'La vie du village',
    f: () => vieDevHtml,
    sw: 'vie:l1',
    rub: [
      ['Humeur', ['vie:hp', 'vie:hm', 'vie:h0']],
      ['Fête', ['vie:fete']],
      ['Villageois', ['vie:plats', 'vie:boude', 'vie:brute', 'vie:paix']],
      ['Temps', ['vie:temps']]
    ]
  },
  {
    k: 'qt',
    n: 2,
    nom: 'Les quêtes',
    f: () => qtDevHtml,
    sw: 'qt:l2',
    rub: [
      ['Habitants', ['qt:jour', 'qt:etape']],
      ['Visiteurs', ['qt:vis', 'qt:fx', 'qt:v:']],
      ['Histoire', ['qt:ch1', 'qt:ch2', 'qt:chE']]
    ]
  },
  {
    k: 'l3',
    n: 3,
    nom: 'Les bâtiments',
    f: () => l3DevHtml,
    sw: 'l3:l3',
    rub: [
      ['Chantiers', ['l3:finir', 'l3:bati']],
      ['Réserves', ['l3:plein']],
      ['Marchand', ['l3:jour']]
    ]
  },
  {
    k: 'l4',
    n: 4,
    nom: 'Mon perso et ses compagnons',
    f: () => l4DevHtml,
    sw: 'l4:l4',
    rub: [
      ['Mon perso', ['l4:creer', 'l4:niv', 'l4:max', 'l4:partie']],
      ['Compagnons', ['l4:ami', 'l4:tous']]
    ]
  },
  {
    k: 'l5',
    n: 5,
    nom: 'Les expéditions',
    f: () => l5DevHtml,
    sw: 'l5:l5',
    rub: [
      ['Le Port', ['l5:bati']],
      ['Sorties', ['l5:eclair', 'l5:rentre']]
    ]
  },
  {
    k: 'la',
    n: 'A',
    nom: 'La suite des quêtes',
    f: () => (typeof laDevHtml === 'function' ? laDevHtml : null),
    sw: 'la:la',
    rub: [
      ['Histoire', ['la:ch3', 'la:ch4', 'la:chE']],
      ['Compagnons', ['la:ouvrir', 'la:etape', 'la:finir']],
      ['Semaine', ['la:sem', 'la:semS']],
      ['Temps', ['la:nuit']]
    ]
  },
  {
    k: 'lb',
    n: 'B',
    nom: 'Les bâtiments qui s’ouvrent',
    f: () => (typeof lbDevHtml === 'function' ? lbDevHtml : null),
    sw: 'lb:lb',
    rub: [
      ['Bâtir', ['lb:ouvrir', 'lb:max', 'lb:finir']],
      ['Temps', ['lb:jour', 'lb:vite']],
      ['Donner', ['lb:oeufs']],
      ['Zéro', ['lb:raz']]
    ]
  },
  {
    k: 'lc',
    n: 'C',
    nom: 'Le gardien des nuages',
    f: () => (typeof lcDevHtml === 'function' ? lcDevHtml : null),
    sw: 'lc:lc',
    rub: [
      ['Histoire', ['lc:ch5', 'lc:boss']],
      ['Combat', ['lc:go', 'lc:phase', 'lc:gagne']],
      ['Colisée', ['lc:sem']],
      ['Zéro', ['lc:raz']]
    ]
  },
  {
    k: 'ld',
    n: 'D',
    nom: 'Tout compte pour le crew',
    f: () => (typeof ldDevHtml === 'function' ? ldDevHtml : null),
    sw: 'ld:ld',
    rub: [['Crew', ['ld:etat', 'ld:vote']]]
  }
];
const ldvEsc = s =>
  String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
const ldvNb = n => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// les boutons qu'une fonction *DevHtml(B) annonce, sans HTML
function ldevCol(f) {
  const L = [];
  try {
    if (typeof f === 'function') f((id, txt, on) => (L.push({ id, txt: String(txt), on: !!on }), ''));
  } catch (e) {}
  return L;
}
// « Sorties éclair (5 s) : oui » → un interrupteur { nom, oui }
function ldvSw(t) {
  const m = /^(.*?)\s:\s(oui|non)\b/.exec(String(t).replace(/^[·\s]+/, ''));
  return m ? { nom: m[1], oui: m[2] === 'oui' } : null;
}
const ldvLab = t =>
  String(t)
    .replace(/^[·\s]+/, '')
    .replace(/^(Visiteur|Histoire)\s:\s/, '');
// ce qui efface : en rouge, en bas, second appui
const ldvRouge = a =>
  /:raz$/.test(a) || ['clear', 'flat', 'zero', 'raz', 'jou:devx'].includes(a) || (a === 'loot' && ldvButinPlein());
const ldvButinPlein = () => LOOT.every(L => save.loot[L[0]] > 0) && HEROS.every(e => save.loot['etoile_' + e]);
// sur l'île d'un autre : désactivé (sauf DEV prêté par le chef : tout, son île comprise)
const ldvAilleurs = a => VISIT.on && !LN.devPrete && LDEV_ILE.includes(a);
// le chef de l'île (l'onglet Joueurs) : chez soi, seul ou chef de son crew
const dvChef = () => !VISIT.on && (!CREW.on || CREW.role === 'chef' || !CREW.role);

// un bouton : action (contour crème), rouge, désactivé (raison), choisi (brille)
function ldvB(a, txt, o) {
  o = o || {};
  const off = o.off || (ldvAilleurs(a) ? 'pas sur l’île d’un autre' : '');
  if (off)
    return `<button class="dv dv-off" data-a="${ldvEsc(a)}" disabled>🔒 ${ldvEsc(txt)}<small>${ldvEsc(off)}</small></button>`;
  const r = ldvRouge(a),
    arm = r && LDEV.arm === a;
  return `<button class="dv${r ? ' dv-rouge' : ''}${o.on ? ' on' : ''}${arm ? ' dv-sur' : ''}${o.cls ? ' ' + o.cls : ''}" data-a="${ldvEsc(a)}">${r ? '↺ ' : ''}${ldvEsc(arm ? 'Sûr ? ' + txt : txt)}</button>`;
}
// un interrupteur : vert = oui, contour crème = non
function ldvI(a, oui, o) {
  o = o || {};
  const off = o.off || (ldvAilleurs(a) ? 'pas sur l’île d’un autre' : '');
  if (off)
    return `<button class="dv dv-sw dv-off" data-a="${ldvEsc(a)}" disabled>🔒<small>${ldvEsc(off)}</small></button>`;
  return `<button class="dv dv-sw${oui ? ' on' : ''}" data-a="${ldvEsc(a)}" aria-label="${oui ? 'oui' : 'non'}"><span>${oui ? 'oui' : 'non'}</span><i></i></button>`;
}
// une ligne : petite étiquette en capitales, titre et phrase, puis ce qu'il y a à droite
const ldvL = (cap, titre, sous, droite, cls) =>
  `<div class="ldv-l${cls ? ' ' + cls : ''}"><b class="ldv-cap">${ldvEsc(cap)}</b><div class="ldv-t">${titre ? `<b>${ldvEsc(titre)}</b>` : ''}${sous ? `<small>${ldvEsc(sous)}</small>` : ''}</div>${droite || ''}</div>`;
// une rangée de boutons sous une étiquette
const ldvR = (cap, html, cls) =>
  html
    ? `<div class="ldv-l ldv-rang${cls ? ' ' + cls : ''}"><b class="ldv-cap">${ldvEsc(cap)}</b><div class="ldv-c">${html}</div></div>`
    : '';
const ldvZone = html => (html ? `<div class="ldv-zr">Zone rouge</div>` + html : '');
const ldvFl = (attr, v) => `<button class="ldv-fl" ${attr}="${ldvEsc(v)}" aria-label="ouvrir">›</button>`;
// un bouton d'un lot (interrupteur ou action, selon son texte)
function ldvItem(it, o) {
  const s = ldvSw(it.txt);
  if (s && !(o && o.chip)) return ldvL('', s.nom, '', ldvI(it.id, s.oui));
  if (/:rien$/.test(it.id)) return ldvB(it.id, ldvLab(it.txt).replace(/^\(|\)$/g, ''), { off: 'pas encore ici' });
  return ldvB(it.id, s ? s.nom + ' : ' + (s.oui ? 'oui' : 'non') : ldvLab(it.txt), { on: it.on, cls: o && o.cls });
}

// ---- les pages
function ldevLotEtat(L) {
  const T = f => {
    try {
      return f();
    } catch (e) {
      return '';
    }
  };
  if (L.k === 'vie') return T(() => (vieOn() ? 'humeur ' + vieHumeur().v + ' · ' + VIE_ETATS[vieHumeur().etat] : ''));
  if (L.k === 'qt')
    return T(() =>
      qtOn()
        ? qtS().h.filter(Q => Q.st === 1).length + ' en cours · ' + (qtS().c.v ? 'un visiteur là' : 'pas de visiteur')
        : ''
    );
  if (L.k === 'l3') return T(() => (l3On() ? 'au plan du village' : 'se voit au plan du village (niveau 6)'));
  if (L.k === 'l4') return T(() => (l4On() ? 'niveau ' + l4Niv() : ''));
  if (L.k === 'l5')
    return T(() =>
      l5On() ? (l5S().port.l ? 'Port niveau ' + l5S().port.l : 'le Port n’est pas bâti') : 'avec les lots 3 et 4'
    );
  return '';
}
// (réponse du 14/12 : « rends ça propre ») les textes courts des croquis ; les fichiers des lots gardent les leurs. Un id inconnu garde son texte.
function ldvCourt(id, txt) {
  const n = (txt.match(/\((\d+)/) || [])[1],
    sw = ldvSw(txt),
    oui = sw ? ' : ' + (sw.oui ? 'oui' : 'non') : '',
    C = {
      'vie:hp': 'Humeur +15' + ((txt.match(/là : (\d+)/) || [])[1] ? ' (là : ' + txt.match(/là : (\d+)/)[1] + ')' : ''),
      'vie:hm': 'Humeur −15',
      'vie:h0': 'Enlever mes coups de pouce',
      'vie:fete': /Arrêter/.test(txt) ? 'Arrêter la fête' : 'Lancer la fête',
      'vie:plats': 'Un plat de chaque',
      'vie:boude': 'Faire bouder le plus proche',
      'vie:brute': 'Devenir la brute',
      'vie:paix': 'Tout le monde me pardonne',
      'vie:temps': 'Avancer de 6 heures',
      'qt:jour': 'Tirer 5 demandes',
      'qt:etape': 'Finir l’étape en cours',
      'qt:vis': /Renvoyer/.test(txt) ? 'Renvoyer le visiteur' : 'Faire venir le suivant',
      'qt:fx': 'Finir leurs suites (' + (n || 0) + ')',
      'qt:ch1': 'Chapitre 1',
      'qt:ch2': 'Chapitre 2',
      'qt:chE': 'Finir l’étape en cours',
      'l3:finir': 'Finir les chantiers du Moulin et de la Serre',
      'l3:bati': 'Bâtir le Moulin et la Serre',
      'l3:plein': 'Remplir leurs réserves',
      'l3:jour': 'Le stock de demain',
      'l4:creer': /Refaire/.test(txt) ? 'Refaire mon perso' : 'Créer mon perso',
      'l4:niv':
        '+1 niveau' + ((txt.match(/niveau (\d+)\)/) || [])[1] ? ' (là : ' + txt.match(/niveau (\d+)\)/)[1] + ')' : ''),
      'l4:max': 'Niveau maximum',
      'l4:partie': 'Finir une partie gagnée',
      'l4:ami': 'Amitié : un palier de plus',
      'l4:tous': 'Les six sans attendre leur bâtiment' + oui,
      'l5:bati': 'Bâtir le Port (niveau 6)',
      'l5:eclair': 'Sorties éclair (' + (n || '?') + ' s)' + oui,
      'l5:rentre': 'Faire rentrer le bateau'
    };
  return C[id] || txt;
}
function ldevLots() {
  return LDEV_LOTS.map(L => {
    const it = ldevCol(L.f()).map(x => Object.assign(x, { txt: ldvCourt(x.id, x.txt) })),
      sw = it.find(x => x.id === L.sw);
    return { L, it, sw, oui: !!(sw && ldvSw(sw.txt) && ldvSw(sw.txt).oui) };
  }).filter(o => o.sw);
}
function ldevPageLivre() {
  const lots = ldevLots();
  if (!lots.length)
    return `<p class="ldv-note">Le livre se joue sur ton île d’essai : ouvre-la depuis l’onglet « Île d’essai ».</p>`;
  return (
    `<p class="ldv-note">Un lot par ligne. L’interrupteur l’allume, la flèche ouvre ses outils.</p>` +
    lots
      .map(({ L, it, oui }) => {
        const n = it.length - 1,
          e = ldevLotEtat(L);
        return ldvL(
          'Lot ' + L.n,
          L.nom,
          (e ? e + ' · ' : '') + n + ' outil' + (n > 1 ? 's' : ''),
          ldvI(L.sw, oui) + ldvFl('data-l', L.k),
          'ldv-lot'
        );
      })
      .join('')
  );
}
function ldevPageLot(k) {
  const o = ldevLots().find(x => x.L.k === k);
  if (!o) return { titre: 'Le livre', corps: `<p class="ldv-note">Ce lot n’est pas sur cette île.</p>` };
  const { L, it } = o,
    reste = it.filter(x => x.id !== L.sw),
    pris = new Set();
  let h = '';
  for (const [cap, ids] of L.rub) {
    const mine = reste.filter(
      x => !pris.has(x.id) && ids.some(p => (p.endsWith(':') ? x.id.startsWith(p) : x.id === p))
    );
    mine.forEach(x => pris.add(x.id));
    if (!mine.length) continue;
    if (L.k === 'qt' && cap === 'Visiteurs') {
      const gros = mine.filter(x => !x.id.startsWith('qt:v:')),
        pas = mine.filter(x => x.id.startsWith('qt:v:'));
      h += ldvR(
        cap,
        `<div class="ldv-c">${gros.map(x => ldvItem(x, { chip: 1 })).join('')}</div><div class="ldv-c ldv-past">${pas.map(x => ldvItem(x, { chip: 1, cls: 'dv-past' })).join('')}</div>`,
        'ldv-vis'
      );
    } else {
      const sws = mine.filter(x => ldvSw(x.txt)),
        act = mine.filter(x => !ldvSw(x.txt));
      h += sws.map(x => ldvL(cap, ldvSw(x.txt).nom, '', ldvI(x.id, ldvSw(x.txt).oui))).join('');
      h += ldvR(sws.length ? '' : cap, act.map(x => ldvItem(x, { chip: 1 })).join(''));
    }
  }
  const autres = reste.filter(x => !pris.has(x.id) && !ldvRouge(x.id));
  h += ldvR('Outils', autres.map(x => ldvItem(x, { chip: 1 })).join(''));
  const rouges = reste.filter(x => !pris.has(x.id) && ldvRouge(x.id));
  h += rouges.length
    ? `<div class="ldv-bas">${rouges.map(x => ldvB(x.id, ldvLab(x.txt).replace(/^Remettre .* à zéro$/, 'Remettre le lot ' + L.n + ' à zéro'))).join('')}</div>`
    : '';
  return { titre: 'Lot ' + L.n + ' · ' + L.nom, retour: 1, sw: ldvI(L.sw, o.oui), corps: h };
}
function ldevPageMoi() {
  return (
    ldvL('Vol libre', 'Voler partout, monter et descendre', '', ldvI('fly', !!dev.fly)) +
    ldvL('Vitesse ×3', 'Courir trois fois plus vite', '', ldvI('fast', !!ldev.fast)) +
    ldvL('Traverser', 'Passer à travers tout', '', ldvI('clip', !!ldev.clip)) +
    ldvR('Aller à', ldvB('home', 'La maison') + ldvB('gate', 'Les portails')) +
    ldvR(
      'Arbres',
      ldvB('wmax', 'Maxer l’arme en main') + ldvB('hmax', 'Maxer ' + EL[tHero].hero) + ldvB('zero', 'Arbres à zéro')
    )
  );
}
function ldevPageRes() {
  const st = m => {
      try {
        return matStock(m);
      } catch (e) {
        return save[m] || 0;
      }
    },
    ren = (() => {
      try {
        return renom().tot;
      } catch (e) {
        return 0;
      }
    })(),
    tuile = (a, c, titre, sous) => {
      const off = ldvAilleurs(a) ? 'pas sur l’île d’un autre' : '';
      return `<button class="dv dv-tuile${off ? ' dv-off' : ''}" data-a="${a}" style="--c:${c}"${off ? ' disabled' : ''}><b>${off ? '🔒 ' : '● '}${ldvEsc(titre)}</b><small>${ldvEsc(off || sous)}</small></button>`;
    },
    C = CHARTE.C,
    plein = ldvButinPlein();
  return (
    `<div class="ldv-tuiles">` +
    tuile('gold', C.jaune, '+1 000 or', 'tu as ' + ldvNb(save.gold) + ' or') +
    tuile('mat:az', C.ardoise, '+500 Alzium', 'tu as ' + ldvNb(st('az'))) +
    tuile('mat:mb', C.ivoire, '+500 Marbrufle', 'tu as ' + ldvNb(st('mb'))) +
    tuile('sh', C.lavande, '+500 éclats', 'pour ' + EL[tHero].hero + ' · ' + ldvNb(save.sh[tHero])) +
    tuile('ren', C.cannelle, '+200 renom', 'tu as ' + ldvNb(ren)) +
    tuile('hv', C.vert, 'Remplir les récoltes', 'Moulin, Serre, Mine…') +
    `</div><div class="ldv-st">Musée et arsenal</div>` +
    ldvL(
      'Butin',
      'Tout le butin au musée',
      'les objets et les étoiles des héros',
      `<div class="ldv-c">${plein ? ldvB('loot:x', 'Tout mettre', { off: 'déjà tout' }) : ldvB('loot', 'Tout mettre')}${
        plein ? ldvB('loot', 'Vider') : ldvB('loot:y', 'Vider', { off: 'rien à vider' })
      }</div>`
    )
  );
}
function ldevPageVil() {
  const ex =
    ldvB('demo', 'Village d’exemple') +
    ldvB('demoniv', 'Au niveau de l’île') +
    ldvB('rangerG', 'Ranger au plan', { off: planGOn() ? '' : 'l’île au niveau 6 seulement' }) +
    ldvB('avantG', 'Remettre comme avant', { off: save.vilG0 ? '' : 'rien à remettre' });
  return (
    ldvR(
      'Bâtiments',
      ldvB('btout', 'Tous +1 niveau') + ldvB('bmax', 'Tout construire au max') + ldvB('chfin', 'Finir les chantiers')
    ) +
    ldvR('Évolution', ldvB('evo', 'Évolution +1 (le village s’écarte)')) +
    ldvR('Exemple', ex) +
    ldvR('Arrivées', ldvB('inv5', '5 décors dans l’inventaire') + ldvB('beb', 'Une bande de bébés dragons')) +
    ldvZone(
      ldvR(
        'Effacer',
        ldvB('clear', 'Tout ranger') +
          ldvB('flat', 'Aplanir le relief') +
          (razPeut()
            ? ldvB('raz', 'Remettre mon île à zéro')
            : ldvB('raz', 'Remettre mon île à zéro', { off: 'ta vraie île, chez toi, chef' })),
        'ldv-rge'
      )
    )
  );
}
function ldevPageCrew() {
  return (
    ldvL('Coéquipier', 'Un faux coéquipier qui me suit', '', ldvI('faux', !!LN.faux)) +
    ldvL(
      'Un pote',
      'Simuler un pote sur l’île',
      'il apparaît aussi dans « qui est dessus »',
      ldvI('pote', !!CREW.simPote)
    ) +
    ldvL('Crew', 'Mon île devient un crew', 'sans réseau', ldvI('celsim', !!CREW.simCel)) +
    ldvL('Membres', '5 membres de plus au palais', LDEV_SIM.join(', '), ldvI('sim5', !!CREW.simMembres)) +
    ldvL('Salon', 'Ouvrir un salon par mot', '', ldvFl('data-a', 'salon'))
  );
}
function ldevPageRendu() {
  const rn = ldevCol(rnDevHtml),
    pal = ldevCol(palDevHtml),
    r = rn.find(x => x.id === 'rn:r'),
    pn = rn.find(x => x.id === 'rn:panne');
  let h = '';
  if (pn) h += ldvR('Nouveau rendu', ldvB('rn:panne', ldvLab(pn.txt), { off: 'à dire à Claude' }));
  if (r)
    h += ldvL(
      'Nouveau rendu',
      ldvSw(r.txt).oui ? 'Allumé' : 'Éteint',
      'soleil, herbe, eau… ' + (rn.length - 1) + ' réglages',
      ldvI('rn:r', ldvSw(r.txt).oui) + (rn.length > 1 ? ldvFl('data-p', 'rn') : '')
    );
  h += ldvL('La roue', 'Monde flou derrière', 'sinon un voile brun (si ça rame)', ldvI('rflou', !!ROUE.flou));
  if (pal.length) h += ldvR('Paliers', pal.map(x => ldvB(x.id, x.txt.replace(/^Palier /, ''), { on: x.on })).join(''));
  h += ldvL('Charte', 'La charte du pivert', 'la planche des couleurs', ldvFl('data-a', 'charte'));
  h +=
    `<div class="ldv-st">Dans l’onglet « Île d’essai »</div>` +
    ldvL('Essais', 'Îles d’essai · mot secret · essai des packs', '', ldvFl('data-o', 'essai'));
  return h;
}
function ldevPageRn() {
  const rn = ldevCol(rnDevHtml).filter(x => x.id !== 'rn:r');
  return {
    titre: 'Nouveau rendu',
    retour: 1,
    corps:
      rn
        .filter(x => ldvSw(x.txt))
        .map(x =>
          ldvL('', ldvSw(x.txt).nom.replace(/^Taille de la 3D$/, 'Taille de la 3D'), '', ldvI(x.id, ldvSw(x.txt).oui))
        )
        .join('') +
      ldvR(
        'Outils',
        rn
          .filter(x => !ldvSw(x.txt))
          .map(x => ldvItem(x, { chip: 1 }))
          .join('')
      )
  };
}
function ldevPageEssai() {
  const pk = ldevCol(packsDevHtml)[0];
  return (
    essaiDevHtml() +
    (pk
      ? ldvL('Packs', 'Essai des packs', 'les arbres et l’herbe des packs, île d’essai', ldvI('pks', ldvSw(pk.txt).oui))
      : '')
  );
}
// ---- l'onglet Joueurs (croquis 8, chef de l'île seulement)
function ldevJoueurs() {
  const L = [],
    f = LN.av || {};
  for (const o of LN.list || []) {
    if (o.me || !o.peer) continue;
    const a = f[o.peer];
    L.push({
      peer: o.peer,
      nm: o.nm || EL[o.el].hero,
      here: !!o.here,
      st: o.st,
      d: a ? Math.hypot(a.x - LB.x, a.z - LB.z) : null,
      faux: o.peer === 'faux'
    });
  }
  return L;
}
function ldevPageJou() {
  if (!dvChef()) return `<p class="ldv-note">Cet onglet est au chef de l’île.</p>`;
  const J = (LDEV.jl = ldevJoueurs()),
    dv = (DVJ && DVJ.dev) || [];
  let h = J.length
    ? J.map((j, i) => {
        const part = typeof jeuEnPartie === 'function' && jeuEnPartie(j.st),
          off = part ? 'en partie' : j.here ? '' : 'arrive…',
          c = CHARTE.CREW[(i + 1) % CHARTE.CREW.length];
        return `<div class="ldv-l ldv-jou"><i class="ldv-pt" style="background:${c}"></i><div class="ldv-t"><b>${ldvEsc(j.nm)}</b><small>${ldvEsc(
          (j.d != null ? Math.round(j.d) + ' m · ' : '') + (part || (j.here ? 'sur l’île' : 'arrive…'))
        )}</small></div><div class="ldv-c">${ldvB('jou:va:' + i, 'Aller vers lui', { off })}${ldvB('jou:viens:' + i, 'Le faire venir', { off })}</div><span class="ldv-dvl">DEV</span>${ldvI(
          'jou:dev:' + i,
          dv.includes(j.peer)
        )}</div>`;
      }).join('')
    : `<p class="ldv-note">Personne d’autre sur l’île. Pour voir : onglet « Crew », « Simuler un pote sur l’île ».</p>`;
  h += ldvR(
    'Me téléporter',
    ldvB('jou:carte', 'Sur la carte') + ldvB('home', 'La maison') + ldvB('gate', 'Les portails')
  );
  h += `<div class="ldv-bas">${ldvB('jou:devx', 'Retirer le DEV à tous', { off: dv.length ? '' : 'personne n’a le DEV' })}</div>`;
  return h;
}
function ldevPageRec() {
  const R = (save.devRec || []).filter(a => typeof a === 'string');
  if (!R.length) return `<p class="ldv-note">Les 6 derniers boutons touchés viendront ici.</p>`;
  // chaque bouton récent, tel qu'il est dans sa page (même texte, même état)
  const tout = ldevToutesPages(),
    m = {};
  for (const h of tout) {
    const re = /<button class="dv[^"]*"[^>]*data-a="([^"]+)"[^>]*>[\s\S]*?<\/button>/g;
    let x;
    while ((x = re.exec(h))) if (!m[x[1]]) m[x[1]] = x[0];
  }
  return `<div class="ldv-c ldv-rec">${R.map(a => m[a] || '').join('')}</div>`;
}
const LDEV_TITRES = {
  rec: ['Récents', ''],
  livre: ['Le livre', 'île d’essai'],
  moi: ['Moi', 'marche aussi chez les autres'],
  res: ['Ressources', ''],
  vil: ['Village', 'chez moi seulement'],
  crew: ['Crew', 'sans réseau, pour voir'],
  jou: ['Joueurs', 'chef de l’île'],
  rendu: ['Rendu', ''],
  essai: ['Île d’essai', '']
};
function ldevPage(o) {
  if (o === 'livre' && LDEV.lot) return ldevPageLot(LDEV.lot);
  if (o === 'rendu' && LDEV.sous === 'rn') return ldevPageRn();
  const f = {
    rec: ldevPageRec,
    livre: ldevPageLivre,
    moi: ldevPageMoi,
    res: ldevPageRes,
    vil: ldevPageVil,
    crew: ldevPageCrew,
    jou: ldevPageJou,
    rendu: ldevPageRendu,
    essai: ldevPageEssai
  }[o];
  return { titre: LDEV_TITRES[o][0], pas: LDEV_TITRES[o][1], corps: f ? f() : '' };
}
// toutes les pages (Récents et la liste des tests) : les onglets, chaque lot et le détail du rendu
function ldevToutesPages() {
  const g = { lot: LDEV.lot, sous: LDEV.sous },
    H = [];
  for (const [o] of LDEV_ONG)
    if (o !== 'rec') {
      LDEV.lot = LDEV.sous = '';
      H.push(ldevPage(o).corps);
    }
  for (const L of LDEV_LOTS) {
    LDEV.lot = L.k;
    const p = ldevPageLot(L.k);
    H.push((p.sw || '') + p.corps);
  }
  LDEV.lot = '';
  LDEV.sous = 'rn';
  H.push(ldevPage('rendu').corps);
  LDEV.lot = g.lot;
  LDEV.sous = g.sous;
  return H;
}
// (tests) tous les data-a du menu, toutes pages comprises
function ldevIds() {
  const s = new Set();
  for (const h of ldevToutesPages())
    for (const m of h.matchAll(/data-a="([^"]+)"/g)) s.add(m[1].replace(/&amp;/g, '&'));
  s.add('off');
  return [...s];
}
function ldevOng() {
  const o = save.devOng;
  return LDEV_ONG.some(x => x[0] === o) && (o !== 'jou' || dvChef()) ? o : 'livre';
}
function ldevDraw() {
  const P = $('lDevP');
  P.classList.add('ldv');
  const o = ldevOng(),
    pg = ldevPage(o),
    lots = ldevLots(),
    nbJ = ldevJoueurs().length;
  const bad = k =>
    k === 'livre' && lots.length
      ? `<em class="ldv-bd">${lots.filter(x => x.oui).length}/${lots.length}</em>`
      : k === 'jou' && nbJ
        ? `<em class="ldv-bd ldv-bdb">${nbJ}</em>`
        : '';
  P.innerHTML =
    `<nav class="ldv-nav"><div class="ldv-mt">Menu <b>DEV</b></div>` +
    LDEV_ONG.filter(([k]) => k !== 'jou' || dvChef())
      .map(
        ([k, ic, nom]) =>
          `<button class="ldv-o${k === o ? ' on' : ''}" data-o="${k}"><i>${ic}</i>${nom}${bad(k)}</button>`
      )
      .join('') +
    `<button class="dv ldv-off" data-a="off">Quitter le mode dev</button></nav>` +
    `<section class="ldv-pg"><header class="ldv-h">${pg.retour ? `<button class="ldv-ret" data-r="1" aria-label="revenir">‹</button>` : ''}<h2>${ldvEsc(pg.titre)}</h2>${
      pg.sw ? `<span class="ldv-hsw">${pg.sw}</span>` : ''
    }${pg.pas ? `<span class="ldv-pas">${ldvEsc(pg.pas)}</span>` : ''}<button class="dv ldv-x" data-a="x" aria-label="fermer">✕</button></header><div class="ldv-corps">${pg.corps}</div></section>`;
  for (const b of P.querySelectorAll('[data-o]'))
    b.onclick = () => {
      save.devOng = b.dataset.o;
      LDEV.lot = LDEV.sous = '';
      LDEV.arm = '';
      persist();
      ldevDraw();
    };
  for (const b of P.querySelectorAll('[data-l]'))
    b.onclick = () => {
      LDEV.lot = b.dataset.l;
      ldevDraw();
    };
  for (const b of P.querySelectorAll('[data-p]'))
    b.onclick = () => {
      LDEV.sous = b.dataset.p;
      ldevDraw();
    };
  for (const b of P.querySelectorAll('[data-r]'))
    b.onclick = () => {
      LDEV.lot = LDEV.sous = '';
      ldevDraw();
    };
  for (const b of P.querySelectorAll('[data-a]')) b.onclick = () => ldevClic(b.dataset.a);
  essaiDevLier();
}
// un appui : le rouge demande un second appui (4 s), puis l'action, puis Récents
function ldevClic(a) {
  if (!a || ldvAilleurs(a)) return;
  if (ldvRouge(a) && LDEV.arm !== a) {
    LDEV.arm = a;
    LDEV.armT = performance.now();
    ldevDraw();
    setTimeout(() => {
      if (LDEV.arm === a && performance.now() - LDEV.armT >= 3900) {
        LDEV.arm = '';
        if (!$('lDevP').hidden && save.dev) ldevDraw();
      }
    }, 4000);
    return;
  }
  LDEV.arm = '';
  if (!['x', 'off'].includes(a) && !/^(jou:|loot:)/.test(a))
    save.devRec = [a].concat((save.devRec || []).filter(r => r !== a)).slice(0, 6);
  ldevAct(a);
}
function ldevAct(a) {
  if (ldvAilleurs(a)) return; // (V18.6) pas sur l'île d'un autre (sauf DEV prêté par le chef)
  if (a === 'raz') return razOuvrir(); // (îles d'essai) la double confirmation, lobby/raz.js
  if (a === 'charte') return charteVoir(); // (V21.3) la planche de la charte du pivert
  if (a === 'x') {
    $('lDevP').hidden = true;
    return;
  }
  if (a === 'fly') {
    dev.fly = !dev.fly;
    devKeep();
  } else if (a === 'fast' || a === 'clip') ldev[a] = !ldev[a];
  else if (a === 'faux') LN.faux = !LN.faux;
  else if (a === 'rflou')
    ROUE.flou = !ROUE.flou; // (V21.4) si le flou rame sur iPhone : le voile brun sans flou
  else if (typeof laDev === 'function' && laDev(a)) {
    /* (lot A) */
  } else if (typeof lbDev === 'function' && lbDev(a)) {
    /* (lot B) */
  } else if (typeof lcDev === 'function' && lcDev(a)) {
    /* (lot C) */
  } else if (typeof ldDev === 'function' && ldDev(a)) {
    /* (lot D) */
  } else if (vieDev(a)) {
    // (le livre, lot 1) lobby/vie-village.js
  } else if (l5Dev(a)) {
    // (le livre, lot 5) lobby/expe.js
  } else if (l4Dev(a)) {
    // (le livre, lot 4) lobby/perso.js
  } else if (l3Dev(a)) {
    // (le livre, lot 3) lobby/bientot.js
  } else if (qtDev(a)) {
    // (le livre, lot 2) lobby/quetes.js
  } else if (rnDev(a)) {
    // (nouveau rendu) lobby/rendu.js
  } else if (palDev(a))
    return; // (V19.20) lobby/paliers.js
  else if (a === 'pks')
    packsBascule(); // (socle des packs) lobby/packs.js
  else if (a === 'pote') {
    CREW.simPote = CREW.simPote ? '' : CREW.on ? CREW.code : VISIT.on ? '' : 'moi';
    LN.faux = !!CREW.simPote;
    toast(CREW.simPote ? 'Un pote (simulé) est sur l’île' : 'Le pote simulé est parti');
  } else if (a === 'celsim') {
    CREW.simCel = !CREW.simCel;
    crewPalais(true);
    toast(CREW.simCel ? 'Ton île est un crew (sans réseau, pour voir)' : 'Ton île est redevenue seule (sans réseau)');
  } else if (a === 'sim5') {
    const t = Date.now();
    CREW.simMembres = CREW.simMembres
      ? null
      : LDEV_SIM.map((nom, i) => ({ u: 'sim' + (i + 1), nom, depuis: t - (LDEV_SIM.length - i) * 864e5 }));
    crewPalais(true);
    toast(CREW.simMembres ? '5 membres simulés : le palais a 6 étages' : 'Plus de membres simulés');
  } else if (a === 'salon') {
    $('lDevP').hidden = true;
    netOpen();
    return;
  } else if (a === 'hv') {
    for (const k in HV) {
      const o = hvB(k);
      if (o) save.hv.s[k] = hvCap(k, lvOf(o));
    }
    toast('Récoltes remplies');
  } else if (a === 'mat') {
    // (ressources) sur une île de crew d'au moins 2 : dans la caisse, comme un vrai gain (matGagner ne regarde pas le mode dev)
    matGagner({ az: 500, mb: 500 });
    toast('+500 Alzium et +500 Marbrufle');
  } else if (a === 'mat:az' || a === 'mat:mb') {
    // (menu en onglets) « +500 Alzium et +500 Marbrufle » coupé en deux tuiles (croquis 4)
    matGagner(a === 'mat:az' ? { az: 500 } : { mb: 500 });
    toast(a === 'mat:az' ? '+500 Alzium' : '+500 Marbrufle');
  } else if (ldevJou(a)) {
    // (menu en onglets) l'onglet Joueurs
  } else if (a === 'gold') {
    save.gold += 1000;
    toast('+1000 or');
  } else if (a === 'beb') {
    // (ressources) une bande de bébés dragons tout de suite (chez soi seulement)
    bebVenir();
    toast('Une bande de bébés dragons arrive');
  } else if (a === 'ren') {
    save.qd += 20;
  } else if (a === 'chfin') {
    // (ressources) tous les chantiers en cours se terminent tout de suite
    const n = chanToutFinir();
    toast(n ? n + ' chantier' + (n > 1 ? 's' : '') + ' fini' + (n > 1 ? 's' : '') : 'Aucun chantier en cours');
  } else if (a === 'bmax') {
    // (V25.4) tout construire : les bâtiments posés et ceux des places, chantiers finis (lobby/essais.js)
    chanToutFinir();
    toutAuMax();
    ilCheck();
    persist();
    toast('Tout est construit au niveau max');
  } else if (a === 'evo') {
    // (géants) le Hall monte d'un niveau, chantier fini : l'évolution suit (ilCheck) et le village s'écarte
    const H = save.vil.find(o => o.t === 'hall' && !o.o);
    if (!H || lvOf(H) >= (CAT.hall.mx || 6)) toast(H ? 'Le Hall est au niveau maximum' : 'Pas de Hall sur l’île');
    else {
      H.l = lvOf(H) + 1;
      delete H.ch;
      vilRe(H);
      toast('Évolution ' + H.l);
    }
  } else if (a === 'btout') {
    // (géants) chaque bâtiment monte d'un niveau sans dépasser celui du Hall ; ceux qui touchent un voisin le font reculer
    const hl = bLv('hall');
    let n = 0;
    for (const o of save.vil)
      if (CAT[o.t].up && !o.o && o.t !== 'hall' && lvOf(o) < Math.min(hl, CAT[o.t].mx || 3)) {
        o.l = lvOf(o) + 1;
        delete o.ch;
        vilRe(o);
        n++;
      }
    const r = vilEcarte(save.evo || 1, save.evo || 1);
    vilMsgInv(r.n);
    toast(
      n
        ? n + ' bâtiment' + (n > 1 ? 's' : '') + ' monté' + (n > 1 ? 's' : '') + ' d’un niveau'
        : 'Tous au niveau du Hall'
    );
  } else if (a === 'demoniv') {
    vilDemo(null, false, true);
    lobSpawn();
    toast("Village d'exemple au niveau de l'île");
  } else if (a === 'rangerG') {
    const r = planGRanger(true);
    vilMsgInv(r.n);
    toast(r.ok ? 'Le village est rangé au plan du village' : 'Seulement sur la grande île au niveau 6');
  } else if (a === 'avantG') {
    const r = planGAvant();
    if (r) vilMsgInv(r.n);
    toast(r ? 'Le village est revenu comme avant' : 'Rien à remettre');
  } else if (a === 'inv5') {
    for (const k of ['lanterne', 'fleurs', 'arbre', 'statue', 'fontaine']) invAjoute(k);
    toast('5 décors dans l’inventaire');
  } else if (a === 'sh') {
    save.sh[tHero] += 500;
    toast('+500 éclats pour ' + EL[tHero].hero);
  } else if (a === 'loot') {
    if (ldvButinPlein()) save.loot = {};
    else {
      for (const L of LOOT) save.loot[L[0]] = save.loot[L[0]] || 1;
      for (const e of HEROS) save.loot['etoile_' + e] = 1;
    }
    toast(!Object.keys(save.loot).length ? 'Musée vidé' : 'Tout le butin est au musée');
  } else if (a === 'wmax') {
    armNodes(tWeap).forEach(n => (save.wl[tWeap][n.id] = n.max));
    ET.nodes.forEach(n => (save.we[n.id] = n.max));
    toast(WT[tWeap].title + ' et élément des balles au maximum');
  } else if (a === 'hmax') {
    HT[tHero].nodes.forEach(n => (save.hl[tHero][n.id] = n.max));
    toast(EL[tHero].hero + ' au maximum');
  } else if (a === 'zero') {
    for (const w in WT) save.wl[w] = {};
    save.we = {};
    for (const e of HEROS) save.hl[e] = {};
    toast('Arbres des héros et des armes remis à zéro');
  } else if (a === 'demo') {
    vilDemo();
    lobSpawn();
    toast("Village d'exemple installé");
  } else if (a === 'clear') {
    vilClear();
    toast('Île vidée');
  } else if (a === 'flat') {
    TH.fill(0);
    terrDraw();
    terrSave();
    vilGround();
    toast('Relief aplani');
  } else if (a === 'home') {
    if (hasB('maison'))
      lobSpawn('maison'); // (V21.6) devant le Palais, même au plan G (sinon on arrive sur la Grand-Place)
    else toast("Pas de maison sur l'île");
  } else if (a === 'gate') lobSpawn('game');
  else if (a === 'off') {
    save.dev = false;
    ldev.fast = ldev.clip = false;
    LN.faux = false;
    CREW.simPote = '';
    $('lDevP').hidden = true;
    if (LN.devPrete) dvRendre(); // un DEV prêté : on le rend
  }
  persist();
  syncHeroes();
  lobSync();
  if (save.dev) ldevDraw();
}
// (V21.3) la page DEV « La charte du pivert » : la planche de commun/charte.js, en plein écran, « ✕ » pour fermer
function charteVoir() {
  $('lDevP').hidden = true;
  let d = $('pvPlanche');
  if (!d) {
    d = document.createElement('div');
    d.id = 'pvPlanche';
    d.style.cssText = 'position:fixed;inset:0;z-index:90;overflow:auto;-webkit-overflow-scrolling:touch';
    document.body.appendChild(d);
  }
  d.innerHTML =
    CHARTE.planche() +
    '<button class="pv-btn neutre" data-a="pvx" style="position:fixed;top:14px;right:16px;min-height:40px;padding:4px 16px">Fermer ✕</button>';
  d.hidden = false;
  d.querySelector('[data-a=pvx]').onclick = () => (d.hidden = true);
}

// ---- (menu en onglets) Joueurs : aller vers un joueur, le faire venir, lui donner le DEV (chef de l'île seulement) ----
// Réseau : un champ de présence NOUVEAU et facultatif `dvj` = { dev: [pairs qui ont le DEV], vi: { n, a: pair, x, z } | null, io: l'île } publié par le chef ;
// un téléphone plus ancien l'ignore. À la réception (dvRecu, appelé par lobNet) rien n'est de confiance : seul le chef de l'île où l'on est, sur cette île, est écouté.
const DVJ = { dev: [], vi: null, n: 0 }; // ce que le chef publie (champ dvj)
function ldevPub() {
  const vus = new Set(ldevJoueurs().map(j => j.peer));
  DVJ.dev = DVJ.dev.filter(p => vus.has(p));
  npub({ dvj: { dev: DVJ.dev.filter(p => p !== 'faux'), vi: DVJ.vi, io: lobIsle() } });
}
function ldevJou(a) {
  if (typeof a !== 'string' || !a.startsWith('jou:')) return false;
  if (!dvChef()) return true;
  if (a === 'jou:carte') {
    ldevCarte();
    return true;
  }
  if (a === 'jou:devx') {
    DVJ.dev = [];
    ldevPub();
    toast('Plus personne n’a le DEV');
    return true;
  }
  const m = /^jou:(va|viens|dev):(\d+)$/.exec(a),
    j = m && LDEV.jl[+m[2]];
  if (!j) return true;
  const o = (LN.av || {})[j.peer];
  if (m[1] === 'dev') {
    const on = !DVJ.dev.includes(j.peer);
    DVJ.dev = on ? DVJ.dev.concat(j.peer) : DVJ.dev.filter(p => p !== j.peer);
    ldevPub();
    toast(on ? j.nm + ' a le DEV' : 'Le DEV est repris à ' + j.nm);
    return true;
  }
  if (!o || !j.here || (typeof jeuEnPartie === 'function' && jeuEnPartie(j.st)))
    return (toast(j.nm + ' est en partie'), true);
  if (m[1] === 'va') {
    ldevPose(o.x + 1.6, o.z + 1.6);
    toast('Te voilà à côté de ' + j.nm);
  } else {
    const x = r1(LB.x + Math.sin(LB.yaw) * -2),
      z = r1(LB.z + Math.cos(LB.yaw) * -2);
    if (j.faux && LN.fauxO) {
      // le pote simulé : il arrive devant moi et reste près
      Object.assign(LN.fauxO, { x, z, r: 3, tR: 12, init: true });
      o.x = x;
      o.z = z;
    } else {
      DVJ.vi = { n: ++DVJ.n, a: j.peer, x, z };
      ldevPub();
    }
    toast(j.nm + ' arrive à côté de toi');
  }
  return true;
}
function ldevPose(x, z) {
  LB.x = x;
  LB.z = z;
  LB.y = walkAt(x, z, 1e9);
}
// « Me téléporter · Sur la carte » : la mini-carte en grand ; je touche un endroit, j'y vais
function ldevCarte() {
  $('lDevP').hidden = true;
  let d = $('ldvCarte');
  if (!d) {
    d = document.createElement('div');
    d.id = 'ldvCarte';
    d.innerHTML =
      '<canvas width="720" height="720"></canvas><p>Touche un endroit de l’île</p><button class="dv" data-a="x">✕</button>';
    document.body.appendChild(d);
  }
  const cv = d.querySelector('canvas');
  lobMini(cv.getContext('2d'), 720, true);
  d.hidden = false;
  d.querySelector('[data-a=x]').onclick = () => (d.hidden = true);
  cv.onpointerdown = e => {
    const r = cv.getBoundingClientRect(),
      k = 104 / lobView(),
      x = (((e.clientX - r.left) * 208) / r.width - 104) / k,
      z = (((e.clientY - r.top) * 208) / r.height - 104) / k,
      q = Math.hypot(x, z) > RI - 2 ? (RI - 2) / Math.hypot(x, z) : 1;
    ldevPose(x * q, z * q);
    d.hidden = true;
    toast('Téléporté');
  };
}
// (lobNet) la présence d'un pair de ma île : rend vrai s'il est le chef et me donne le DEV ; applique « viens » (une fois par ordre)
function dvRecu(p, pr, isle, host, mineFirst) {
  if (mineFirst || !host || p !== host || p.faux || !isle || !LN.me) return false;
  const d = pr && pr.dvj;
  if (!d || typeof d !== 'object' || d.io !== isle) return false;
  const v = d.vi;
  if (
    v &&
    typeof v === 'object' &&
    Number.isInteger(v.n) &&
    v.a === LN.me &&
    [v.x, v.z].every(n => Number.isFinite(n) && Math.abs(n) < 2000)
  ) {
    const k = String(p.peer) + ':' + v.n;
    if (LN.viVu !== k) {
      LN.viVu = k;
      ldevPose(v.x, v.z);
      toast((nmClean(pr.nm) || 'Le chef') + ' t’a fait venir');
      toastT = 4;
    }
  }
  return Array.isArray(d.dev) && d.dev.length <= 40 && d.dev.includes(LN.me);
}
// (lobNet, à chaque tour) le DEV prêté : allumé tant que le chef me le donne, sur son île ; rendu sinon (même après un rechargement : save.devPret)
function dvFin(on) {
  if (on && !LN.devPrete) {
    if (!save.devPret) save.devPret = { d: save.dev === true, o: save.devOk === true };
    LN.devPrete = true;
    save.dev = save.devOk = true;
    persist();
    lobSync();
    toast('Le chef t’a donné le DEV');
  } else if (!on && (LN.devPrete || save.devPret)) dvRendre();
}
function dvRendre() {
  const r = save.devPret;
  LN.devPrete = false;
  if (r) {
    save.dev = r.d === true;
    save.devOk = r.o === true;
    delete save.devPret;
  }
  persist();
  lobSync();
  if (!save.dev) $('lDevP').hidden = true;
}
