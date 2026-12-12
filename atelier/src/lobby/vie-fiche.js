// [lobby/vie-fiche.js] (le livre, lot 1) Ce qu'on ouvre : la fiche d'un villageois (son nom, son métier, son humeur, ce qu'il aime, ce qu'il pense de toi, lui offrir un plat,
// se faire pardonner), le détail de l'humeur du village (ce qui fait monter, ce qui fait baisser, en ce moment), le petit visage de l'encart de l'île, et la Cuisine de la Taverne
// (six plats payés en or). Même cadre que les panneaux des bâtiments et le menu de la carte (PORTAILMENU, commun/portail-menu.js), dans son propre conteneur #vieV.
// On ouvre la fiche en touchant le villageois à l'écran, ou avec « Parler » quand on est près de lui (lobby/boucle.js : vieVoir, vieEtiquette ; lobby/outils.js : lobAct).
const VF = { p: null, quoi: '' }; // ce qui est ouvert : la fiche de p, ou « humeur »
const vfEl = () => $('vieV'),
  vfVu = () => !vfEl().hidden,
  vfEsc = s => PORTAILMENU.esc(s);
// ---- le visage : content, normal, grognon (dessiné, aux couleurs de la charte)
function vieVisage(etat, px, fete) {
  const C = CHARTE.C,
    col = [C.rouge, C.ivoire, C.vert][etat],
    bouche = ['M10 22 Q16 15.5 22 22', 'M10.5 20.5 L21.5 20.5', 'M9.5 18.5 Q16 26 22.5 18.5'][etat],
    yeux =
      etat === 0
        ? '<path d="M8 9.5 L14 12.5 M24 9.5 L18 12.5" stroke-width="2.2"/><circle cx="11.6" cy="14.6" r="1.9" fill="' +
          C.encre +
          '" stroke="none"/><circle cx="20.4" cy="14.6" r="1.9" fill="' +
          C.encre +
          '" stroke="none"/>'
        : etat === 2
          ? '<path d="M8.5 13.5 Q11.5 9.5 14.5 13.5 M17.5 13.5 Q20.5 9.5 23.5 13.5" stroke-width="2.2"/>'
          : '<circle cx="11.6" cy="13" r="2" fill="' +
            C.encre +
            '" stroke="none"/><circle cx="20.4" cy="13" r="2" fill="' +
            C.encre +
            '" stroke="none"/>';
  return (
    `<svg class="vie-v" width="${px}" height="${px}" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="${col}" stroke="${C.encre}" stroke-width="1.6"/>` +
    `<g fill="none" stroke="${C.encre}" stroke-linecap="round" stroke-width="2.4">${yeux}<path d="${bouche}"/></g>` +
    (fete
      ? `<path d="M22 1.5 l1.6 3.6 3.9.4 -2.9 2.7.8 3.9 -3.4-2 -3.4 2 .8-3.9 -2.9-2.7 3.9-.4z" fill="${C.jaune}" stroke="${C.encre}" stroke-width="1"/>`
      : '') +
    '</svg>'
  );
}
// l'humeur de CE villageois : celle du village, et ce qui le touche lui
function vieHumeurDe(p) {
  const hu = vieHumeur(),
    m = vieMem(p),
    H = VIE_T.humeur,
    il = p.t === 1 ? 'Elle' : 'Il';
  if (vieBoude(p))
    return { etat: 0, mot: 'Boude', sous: il + ' refuse de te parler depuis que tu l’as frappé' + vieE(p) + '.' };
  const pres = vieDecorPres(p),
    fete = typeof vieFeteOn === 'function' && vieFeteOn(),
    v = hu.v + (m.a || 0) / 10 + (pres ? 8 : 0) + (fete ? (vieFete().th === p.g[2] ? 20 : 8) : 0),
    etat = v < H.grognon ? 0 : v > H.content ? 2 : 1,
    mot = ['Grognon' + (p.t === 1 ? 'ne' : ''), 'Normal' + vieE(p), 'Content' + vieE(p)][etat];
  let sous;
  if (fete) sous = vieFete().th === p.g[2] ? 'C’est sa fête préférée !' : il + ' profite de la fête.';
  else if (etat === 0) sous = hu.moins.length ? hu.moins[0][0] + '.' : 'Le village ne va pas fort.';
  else if (etat === 2)
    sous = pres
      ? il + ' a son décor préféré près de chez ' + (p.t === 1 ? 'elle' : 'lui') + '.'
      : hu.plus.length
        ? hu.plus[0][0] + '.'
        : 'Tout va bien.';
  else
    sous =
      'Ni bien ni mal. ' +
      (pres
        ? ''
        : vieUnDecor(p.g[1]).replace(/^./, c => c.toUpperCase()) +
          ' près de chez ' +
          (p.t === 1 ? 'elle' : 'lui') +
          ' lui ferait plaisir.');
  return { etat, mot, sous };
}
const viePense = p => p.n + ' ' + VIE_T.amitie.paliers[Math.max(0, viePalier(vieMem(p).a || 0))][1];
function vieQuand(t) {
  const h = (Date.now() - t) / 3.6e6;
  return h < 1 ? 'à l’instant' : h < 20 ? 'aujourd’hui' : h < 44 ? 'hier' : 'il y a ' + Math.round(h / 24) + ' jours';
}
// ---- la fiche d'un villageois
function vieFiche(p, page) {
  if (!p || !vieOn() || (typeof lobOv === 'function' && lobOv() && !vfVu())) return;
  VF.p = p;
  VF.quoi = 'fiche';
  lGuard = performance.now() + 450;
  const q = page ? '' : qtFicheOuvre(p); // (le livre, lot 2) parler fait avancer ses quêtes ; s'il a une demande, elle s'ouvre (lobby/quetes-journal.js)
  PORTAILMENU.ouvrir(vfEl(), vieFicheDesc(), page || q);
  SND.play('tick');
}
function vieFicheFermer() {
  if (!vfEl() || vfEl().hidden) return;
  PORTAILMENU.fermer(vfEl());
  VF.p = null;
  VF.quoi = '';
}
function vieFicheSync() {
  if (!vfVu()) return;
  PORTAILMENU.dessiner(vfEl(), VF.quoi === 'humeur' ? vieHumeurDesc() : vieFicheDesc());
}
function vieFicheDesc() {
  const p = VF.p,
    m = vieMem(p),
    N = vieN(p),
    hd = vieHumeurDe(p),
    boude = vieBoude(p),
    il = p.t === 1 ? 'elle' : 'il',
    lui = p.t === 1 ? 'elle' : 'lui',
    besace = VIE_PLATS.reduce((a, k) => a + (vieS().pl[k] || 0), 0),
    chez = vieChez(p),
    P = VIE_T.plats,
    photo = `<img class="pm-mini vie-ph" style="--c:${[CHARTE.C.rouge, CHARTE.C.doux, CHARTE.C.vert][hd.etat]}" src="${PNJPHOTO[(N && N.job && (N.veille ? 'garde' : N.job.o)) || 'libre'] || PNJPHOTO.libre}" alt="">`,
    lignes = [
      { id: 'humeur', nom: 'Humeur', image: photo + vieVisage(hd.etat, 30), titre: hd.mot, sous: hd.sous, fixe: true },
      {
        id: 'aime',
        nom: (p.t === 1 ? 'Elle' : 'Il') + ' aime',
        titre: P[p.g[0]].n + ' · ' + CAT[p.g[1]].n + ' · ' + VIE_T.fetes[p.g[2]].n,
        sous: 'son plat, son décor, sa fête'
      },
      {
        id: 'toi',
        nom: 'Toi et ' + lui,
        titre: viePense(p),
        sous:
          [
            m.c ? m.c + ' cadeau' + (m.c > 1 ? 'x' : '') : '',
            m.s ? m.s + ' service' + (m.s > 1 ? 's' : '') : '',
            m.k ? m.k + ' coup' + (m.k > 1 ? 's' : '') : ''
          ]
            .filter(Boolean)
            .join(' · ') || (m.vu ? 'pas encore de souvenir' : 'vous ne vous êtes jamais parlé')
      },
      {
        id: 'offrir',
        nom: 'Offrir',
        titre: 'Lui offrir un plat',
        sous: besace
          ? besace + ' plat' + (besace > 1 ? 's' : '') + ' dans ta besace'
          : 'ta besace est vide : la Taverne en vend',
        grise: !besace
      }
    ];
  if (boude)
    lignes.push({
      id: 'pardon',
      nom: 'Pardon',
      amel: true,
      titre: 'Te faire pardonner',
      sous: 'trois façons : son plat préféré, sa maison, son travail'
    });
  const F = {
    id: 'vie-fiche',
    ids: { fermer: 'vieX' },
    titre: p.n,
    niveau: vieMetier(p),
    sous: boude
      ? p.n +
        ' boude : ' +
        il +
        ' ne te parle plus' +
        (p.j === 'marchande' ? ', et le Marchand te vend plus cher.' : '.')
      : (chez ? p.n + ' habite ' + chez.nom + '. ' : '') + viePense(p) + '.',
    monnaies: [BPOR()],
    lignes,
    pages: {
      aime: { titre: 'Ce qu’' + il + ' aime', largeur: 700, corps: d => vieCorpsAime(d, p), action: null },
      toi: { titre: 'Toi et ' + p.n, largeur: 700, corps: d => vieCorpsToi(d, p), action: null },
      offrir: { titre: 'Offrir un plat à ' + p.n, largeur: 700, corps: d => vieCorpsOffrir(d, p), action: null },
      pardon: { titre: 'Te faire pardonner de ' + p.n, largeur: 700, corps: d => vieCorpsPardon(d, p), action: null }
    },
    jouer: null,
    largeur: 660,
    largeurLab: 104,
    tic: bpTic,
    fermer: vieFicheFermer
  };
  qtFiche(p, F); // (le livre, lot 2) la ligne et la page « Quête »
  return F;
}
const vieLigne = (t, s, droite, cl) =>
  `<div class="bp-r${cl ? ' ' + cl : ''}"><span><b>${t}</b><small>${s}</small></span>${droite || ''}</div>`;
function vieCorpsAime(d, p) {
  const P = VIE_T.plats[p.g[0]],
    n = vieS().pl[p.g[0]] || 0,
    chez = vieChez(p),
    pres = vieDecorPres(p),
    F = VIE_T.fetes[p.g[2]],
    lui = p.t === 1 ? 'elle' : 'lui',
    f = typeof vieFete === 'function' ? vieFete() : null;
  d.className += ' bp-page';
  d.innerHTML =
    vieLigne(
      'Son plat : ' + vfEsc(P.n),
      n
        ? 'Tu en as ' + n + ' dans ta besace : offre-le-lui.'
        : 'À la Cuisine de la Taverne : ' + P.prix + ' or. Le bon plat lui fait très plaisir, un autre un peu.',
      n ? bpBtn('offrir', 'Offrir', false, 'or') : ''
    ) +
    vieLigne(
      'Son décor : ' + vfEsc(CAT[p.g[1]].n),
      pres
        ? '✓ Il y en a près de chez ' + lui + ' : ça lui fait plaisir.'
        : 'Pose-en près de chez ' +
            lui +
            (chez
              ? ' (' + vfEsc(chez.nom) + ', à ' + Math.round(Math.hypot(LB.x - chez.x, LB.z - chez.z)) + ' m de toi)'
              : '') +
            '.',
      '',
      pres ? 'vie-ok' : ''
    ) +
    vieLigne(
      'Sa fête : ' + vfEsc(F.n),
      f && f.on && f.th === p.g[2]
        ? '✓ C’est la fête d’aujourd’hui !'
        : 'Quand le village est au plus haut, il fait la fête. Celle d’aujourd’hui : ' +
            vfEsc(VIE_T.fetes[vieFeteTheme()].n) +
            '.'
    );
  const b = d.querySelector('[data-a=offrir]');
  if (b)
    b.onclick = () => {
      vieOffrir(p, p.g[0]);
    };
}
function vieCorpsToi(d, p) {
  const m = vieMem(p),
    A = VIE_T.amitie,
    a = m.a || 0,
    pct = Math.round(((a - A.min) / (A.max - A.min)) * 100),
    il = p.t === 1 ? 'Elle' : 'Il',
    L = [];
  if (m.vu) L.push(['Première rencontre', vieQuand(m.vu)]);
  if (m.c)
    L.push([
      m.c + ' cadeau' + (m.c > 1 ? 'x' : '') + ' reçu' + (m.c > 1 ? 's' : '') + ' de toi',
      m.d && m.d[0] === 'plat' ? 'le dernier : ' + vieQuand(m.d[1]) : ''
    ]);
  if (m.s) L.push([m.s + ' service' + (m.s > 1 ? 's' : '') + ' rendu' + (m.s > 1 ? 's' : ''), '']);
  if (m.dec) L.push(['Tu as posé son décor préféré près de chez ' + (p.t === 1 ? 'elle' : 'lui'), '']);
  if (m.k)
    L.push([
      m.k + ' coup' + (m.k > 1 ? 's' : '') + ' reçu' + (m.k > 1 ? 's' : '') + ' de toi',
      m.kt ? 'le dernier : ' + vieQuand(m.kt) : ''
    ]);
  if (m.pn) L.push([il + ' t’a pardonné ' + m.pn + ' fois', '']);
  if ((m.r || 0) > Date.now() && m.rq) L.push([il + ' sait que tu as frappé ' + vfEsc(m.rq), 'la rancune se répand']);
  if (vieBrute()) L.push(['Pour ' + (p.t === 1 ? 'elle' : 'lui') + ', tu es la brute du village', il + ' te fuit']);
  d.className += ' bp-page';
  d.innerHTML =
    `<div class="vie-jauge"><i style="left:${pct}%"></i></div><div class="vie-jl"><span>ne veut plus te voir</span><b>${vfEsc(viePense(p))}</b><span>de la famille</span></div>` +
    (L.length
      ? L.map(l => vieLigne(l[0], l[1])).join('')
      : `<p class="pm-info">${vfEsc(p.n)} ne te connaît pas encore. Passe près de ${p.t === 1 ? 'elle' : 'lui'} : ${il.toLowerCase()} te saluera.</p>`) +
    `<p class="pm-info">${il} se souvient de tout : des services rendus, des cadeaux, des coups reçus.</p>`;
}
function vieCorpsOffrir(d, p) {
  const s = vieS(),
    L = VIE_PLATS.filter(k => s.pl[k] > 0);
  d.className += ' bp-page';
  d.innerHTML = L.length
    ? L.map(k =>
        vieLigne(
          vfEsc(VIE_T.plats[k].n) + (k === p.g[0] ? ' <em>· son plat préféré</em>' : ''),
          'dans ta besace : ' + s.pl[k],
          bpBtn('don" data-k="' + k, 'Offrir', false, k === p.g[0] ? 'or' : '')
        )
      ).join('')
    : `<p class="pm-info">Ta besace est vide. La Cuisine de la Taverne vend six plats, payés en or : le plat préféré d’un villageois lui fait très plaisir, un autre un peu.</p>`;
  d.querySelectorAll('button[data-k]').forEach(b => (b.onclick = () => vieOffrir(p, b.dataset.k)));
}
// offrir un plat : le bon lui fait très plaisir (et il pardonne), un autre un peu
function vieOffrir(p, k) {
  const s = vieS(),
    A = VIE_T.amitie,
    N = vieN(p),
    bon = k === p.g[0];
  if (!(s.pl[k] > 0) || !VIE_T.plats[k]) return false;
  s.pl[k]--;
  const m = vieMem(p),
    boudait = vieBoude(p);
  m.c = (m.c || 0) + 1;
  vieAmitie(p, bon ? A.platAime : A.platAutre, 'plat');
  vieEv('plat', bon ? 2 : 1);
  qtFait('offrir', p.id); // (le livre, lot 2) « offre un plat à son ami »
  if (N) {
    N.vmerci = performance.now() + 2400;
    if (!boudait || bon)
      vieBulle(N, vieTexte(vieTire(bon ? VIE_DIT.platAime : VIE_DIT.platAutre), p, { plat: k }), 3600);
  }
  SND.play('coin');
  if (boudait && bon) viePardon(p, 'plat');
  else if (boudait) {
    toast(
      p.n + ' prend le plat sans un mot. Avec son plat préféré, ' + (p.t === 1 ? 'elle' : 'il') + ' te pardonnerait'
    );
    toastT = 4.5;
  } else {
    toast(p.n + (bon ? ' adore : c’est son plat préféré !' : ' te remercie'), { marque: 'rec' });
    toastT = 3.5;
  }
  persist();
  vieFicheSync();
  return true;
}
// ---- la quête de pardon : trois façons (son plat préféré, réparer sa maison, l'aider à son travail)
function vieCorpsPardon(d, p) {
  const C = VIE_T.coups,
    m = vieMem(p),
    s = vieS(),
    chez = vieChez(p),
    dist = chez ? Math.hypot(LB.x - chez.x, LB.z - chez.z) : 1e9,
    pres = dist < VIE_T.decorRayon,
    mb = matPeut({ mb: C.reparerMb }),
    or = matPeut({ or: C.reparerOr }),
    lui = p.t === 1 ? 'elle' : 'lui',
    aide = Math.min(C.aider, Math.round((m.q && m.q.aide) || 0)),
    plat = VIE_T.plats[p.g[0]];
  d.className += ' bp-page';
  d.innerHTML =
    `<p class="pm-info">${vfEsc(p.n)} boude. Une seule de ces trois façons suffit.</p>` +
    vieLigne(
      '1 · Lui offrir son plat préféré',
      vfEsc(plat.n) +
        (s.pl[p.g[0]]
          ? ' : tu en as ' + s.pl[p.g[0]] + '.'
          : ' : la Cuisine de la Taverne le vend ' + plat.prix + ' or.'),
      bpBtn('plat', 'Offrir', !s.pl[p.g[0]], 'or')
    ) +
    vieLigne(
      '2 · Réparer sa maison',
      (pres
        ? 'Tu es devant chez ' + lui + '. '
        : 'Va chez ' + lui + ' : ' + (chez ? vfEsc(chez.nom) + ', à ' + Math.round(dist) + ' m. ' : 'sa maison. ')) +
        'Coût : ' +
        (mb || !or ? C.reparerMb + ' Marbrufle' : C.reparerOr + ' or') +
        '.',
      bpBtn('reparer', 'Réparer', !pres || !(mb || or), 'or')
    ) +
    vieLigne(
      p.j === 'libre' ? '3 · Lui trouver un travail' : '3 · L’aider à son travail',
      p.j === 'libre'
        ? 'À la Mairie, donne-lui un poste : ' + vfEsc(p.n) + ' n’a pas de métier.'
        : 'Reste à ses côtés pendant qu’' +
            (p.t === 1 ? 'elle' : 'il') +
            ' travaille : ' +
            aide +
            ' / ' +
            C.aider +
            ' secondes.',
      `<b class="vie-pct">${p.j === 'libre' ? '' : Math.round((aide / C.aider) * 100) + ' %'}</b>`
    );
  const q = a => d.querySelector('[data-a=' + a + ']');
  if (q('plat')) q('plat').onclick = () => vieOffrir(p, p.g[0]);
  if (q('reparer'))
    q('reparer').onclick = () => {
      if (!matPayer(mb ? { mb: C.reparerMb } : { or: C.reparerOr }, 'pardon')) return;
      SND.play('place');
      viePardon(p, 'maison');
    };
}
function viePardon(p, comment) {
  const m = vieMem(p),
    s = vieS(),
    N = vieN(p);
  if (!vieBoude(p) && !m.q) return;
  m.b = 0;
  delete m.q;
  m.pn = (m.pn || 0) + 1;
  if (m.a < -5) m.a = -5;
  vieAmitie(p, VIE_T.amitie.pardon, 'pardon');
  vieBrutalite();
  s.br.n = Math.max(0, s.br.n - VIE_T.coups.pardonOubli);
  vieBrutalite();
  if (N) {
    N.vmerci = performance.now() + 2200;
    vieBulle(N, vieTexte(vieTire(comment === 'metier' ? VIE_DIT.metier : VIE_DIT.pardon), p), 3800);
  }
  vieDire(
    p.n +
      ' t’a pardonné' +
      (comment === 'maison'
        ? ' : sa maison est réparée'
        : comment === 'aide'
          ? ' : tu l’as bien aidé' + vieE(p)
          : comment === 'metier'
            ? ' : ' + (p.t === 1 ? 'elle' : 'il') + ' a un métier'
            : ''),
    'rec'
  );
  SND.play('coin');
  VV.hu = null;
  persist();
  vieFicheSync();
  lobSync();
}
// ---- le détail de l'humeur du village (on touche le visage de l'encart)
function vieHumeurOuvrir() {
  if (!vieOn() || (lobOv() && !vfVu())) return;
  VF.p = null;
  VF.quoi = 'humeur';
  VV.hu = null;
  lGuard = performance.now() + 450;
  PORTAILMENU.ouvrir(vfEl(), vieHumeurDesc(), '');
  SND.play('tick');
}
function vieHumeurDesc() {
  const hu = vieHumeur(),
    H = VIE_T.humeur,
    s = vieS(),
    som = L => L.reduce((a, q) => a + q[1], 0),
    pr = Math.round((vieProd() - 1) * 100),
    f = typeof vieFete === 'function' ? vieFete() : { on: false },
    brute = vieBrute(),
    reste =
      s.hu && hu.etat !== 1
        ? Math.max(0, (hu.etat === 2 ? H.heuresArrive : H.heuresPart) * 3.6e6 - (Date.now() - s.hu.t))
        : 0,
    dans = reste
      ? reste > 5.4e6
        ? 'dans ' + Math.round(reste / 3.6e6) + ' h'
        : 'dans ' + Math.max(1, Math.round(reste / 60000)) + ' min'
      : '',
    page = (L, vide) => d => {
      d.className += ' bp-page';
      d.innerHTML = L.length
        ? L.map(q =>
            vieLigne(
              vfEsc(q[0]),
              '',
              `<b class="vie-pts ${q[1] > 0 ? 'p' : 'm'}">${q[1] > 0 ? '+' : '−'}${Math.abs(q[1])}</b>`
            )
          ).join('')
        : `<p class="pm-info">${vide}</p>`;
    };
  return {
    id: 'vie-humeur',
    ids: { fermer: 'vieX' },
    titre: 'Humeur du village',
    niveau: hu.v + ' / 100',
    sous: 'Prends soin d’eux : de bons repas, de belles maisons, des décors, des loisirs et des fêtes.',
    lignes: [
      {
        id: 'etat',
        nom: 'En ce moment',
        image: vieVisage(hu.etat, 38, f.on),
        titre: ['Grognon', 'Normal', 'Content'][hu.etat] + (brute ? ' · tu es la brute du village' : ''),
        sous: brute
          ? 'Ils te fuient. Fais-toi pardonner de ceux qui boudent.'
          : 'grognon sous ' + H.grognon + ' · content au-dessus de ' + H.content,
        fixe: true
      },
      {
        id: 'monte',
        nom: 'Ça monte',
        titre: hu.plus.length ? hu.plus[0][0] : 'Rien pour l’instant',
        sous: hu.plus.length
          ? '+' + som(hu.plus) + ' points · ' + hu.plus.length + ' raison' + (hu.plus.length > 1 ? 's' : '')
          : 'repas, maisons, décors, loisirs, fêtes',
        grise: !hu.plus.length
      },
      {
        id: 'baisse',
        nom: 'Ça baisse',
        titre: hu.moins.length ? hu.moins[0][0] : 'Rien : bravo',
        sous: hu.moins.length
          ? '−' +
            Math.abs(som(hu.moins)) +
            ' points · ' +
            hu.moins.length +
            ' raison' +
            (hu.moins.length > 1 ? 's' : '')
          : 'maisons moches ou serrées, trop de travail, bébés dragons',
        grise: !hu.moins.length
      },
      {
        id: 'effets',
        nom: 'Ce que ça change',
        titre: 'Le village produit ' + (pr > 0 ? pr + ' % plus vite' : pr < 0 ? -pr + ' % moins vite' : 'à son rythme'),
        sous:
          hu.etat === 2
            ? s.plus < H.plusMax && metHab() < METHAB
              ? 'plus de quêtes et de visiteurs · un habitant de plus ' + dans
              : 'plus de quêtes et de visiteurs'
            : hu.etat === 0
              ? s.plus > -H.plusMax
                ? 'moins de quêtes · un habitant s’en va ' + dans
                : 'moins de quêtes et de visiteurs'
              : 'content : il produit plus, attire des habitants · grognon : certains partent',
        fixe: true
      },
      {
        id: 'fete',
        nom: 'Fête',
        titre: f.on
          ? VIE_T.fetes[f.th].n + ' : encore ' + Math.max(1, Math.round(f.reste / 60)) + ' min'
          : f.faite
            ? 'La fête d’aujourd’hui a eu lieu'
            : hu.v >= VIE_T.fete.seuil
              ? 'La fête va commencer'
              : 'Encore ' + (VIE_T.fete.seuil - hu.v) + ' points pour la fête',
        sous: f.on
          ? '+' + Math.round(VIE_T.fete.bonus * 100) + ' % d’or et d’éclats en partie tant qu’elle dure'
          : 'à ' + VIE_T.fete.seuil + ' : lanternes, musique, danse, et 1 heure de bonus d’or et d’éclats',
        fixe: true
      }
    ],
    pages: {
      monte: {
        titre: 'Ce qui fait monter l’humeur',
        largeur: 700,
        corps: page(hu.plus, 'Rien ne fait monter l’humeur en ce moment.'),
        action: null
      },
      baisse: {
        titre: 'Ce qui fait baisser l’humeur',
        largeur: 700,
        corps: page(hu.moins, 'Rien ne fait baisser l’humeur en ce moment.'),
        action: null
      }
    },
    jouer: null,
    largeur: 660,
    largeurLab: 128,
    tic: bpTic,
    fermer: vieFicheFermer
  };
}
// ---- le petit visage sur l'encart de l'île (à droite de la mini-carte) ; le toucher ouvre le détail
function vieEncartTick() {
  const E = typeof ath === 'object' && ath.el && ath.el.encart;
  if (!E) return;
  let v = E.querySelector('.vie-visage');
  if (!vieOn() || E.hidden) {
    if (v) v.remove();
    E.classList.remove('vie-enc');
    return;
  }
  const hu = vieHumeur(),
    fete = typeof vieFeteOn === 'function' && vieFeteOn(),
    sig = hu.etat + (fete ? 'f' : '') + (vieBrute() ? 'b' : '');
  if (!v) {
    v = document.createElement('span');
    v.className = 'vie-visage';
    v.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      vieHumeurOuvrir();
    });
    E.appendChild(v);
    E.classList.add('vie-enc');
  }
  if (v.dataset.s !== sig) {
    v.dataset.s = sig;
    v.dataset.e = VIE_ETATS[hu.etat];
    v.innerHTML = vieVisage(hu.etat, 30, fete);
    v.title = 'Humeur du village : ' + VIE_ETATS[hu.etat];
  }
}
// ---- près d'un villageois : « Parler » (lobby/boucle.js) ; toucher un villageois à l'écran ouvre sa fiche
function vieVoir(see) {
  if (!vieOn()) return;
  const now = performance.now();
  for (const N of PAY.pnj)
    if (N.P && N.g.visible && !(N.vf > now))
      see({ k: 'pnj', N, id: 'pnj' + N.P.id + (vieBoude(N.P) ? 'b' : '') }, N.x, N.z, 2.5);
}
const vieEtiquette = N => N.P.n + ' · ' + vieMetier(N.P) + (vieBoude(N.P) ? ' · boude' : '');
{
  // le doigt posé puis levé sans glisser sur le dessin : le villageois sous le doigt (à 46 px près, jusqu'à 45 m)
  const cv = typeof canvas !== 'undefined' ? canvas : null,
    rot = () => document.documentElement.classList.contains('rot'),
    gx = e => (rot() ? e.clientY : e.clientX),
    gy = e => (rot() ? innerWidth - e.clientX : e.clientY);
  let d0 = null;
  if (cv) {
    cv.addEventListener('pointerdown', e => {
      d0 = { id: e.pointerId, x: gx(e), y: gy(e), t: performance.now() };
    });
    cv.addEventListener('pointerup', e => {
      const d = d0;
      d0 = null;
      if (!d || d.id !== e.pointerId || !vieOn() || !LB.on || lobOv()) return;
      if (performance.now() - d.t > 380 || Math.hypot(gx(e) - d.x, gy(e) - d.y) > 12) return;
      const N = vieSousLeDoigt(gx(e), gy(e));
      if (N) vieFiche(N.P);
    });
  }
}
function vieSousLeDoigt(x, y) {
  const T = ath.taille();
  let b = null,
    bd = 46;
  for (const N of PAY.pnj) {
    if (!N.P || !N.g.visible) continue;
    const dist = Math.hypot(LB.x - N.x, LB.z - N.z);
    if (dist > 45) continue;
    const q = lobProj(N.x, N.y + 1.0, N.z, T.w, T.h);
    if (q.derriere) continue;
    const h = lobProj(N.x, N.y + 1.9, N.z, T.w, T.h),
      ry = Math.max(14, Math.abs(q.sy - h.sy)), // la moitié de sa hauteur à l'écran
      dx = Math.abs(x - q.sx),
      dy = Math.max(0, Math.abs(y - q.sy) - ry),
      d = Math.hypot(dx, dy);
    if (d < bd) {
      bd = d;
      b = N;
    }
  }
  return b;
}
// ---- la Cuisine de la Taverne : six plats, payés en or, à offrir aux villageois (Proposition : VIE_T.plats)
function viePlatAcheter(k) {
  const P = VIE_T.plats[k],
    s = vieS();
  if (!P || !vieOn()) return false;
  if ((s.pl[k] || 0) >= VIE_T.platsMax) {
    toast('Ta besace est pleine de ce plat');
    return false;
  }
  if (!save.dev && save.gold < P.prix) {
    toast('Il te manque ' + (P.prix - save.gold) + ' or');
    SND.play('tick');
    return false;
  }
  if (!save.dev) save.gold -= P.prix;
  s.pl[k] = (s.pl[k] || 0) + 1;
  SND.play('coin');
  persist();
  lobSync();
  batSync();
  return true;
}
{
  const avant = BATD.taverne;
  BATD.taverne = () => {
    const D = avant();
    if (!vieOn()) return D;
    const s = vieS(),
      n = VIE_PLATS.reduce((a, k) => a + (s.pl[k] || 0), 0);
    D.lignes.push({
      id: 'plats',
      nom: 'Cuisine',
      titre: 'Six plats à offrir aux villageois',
      sous: n ? n + ' dans ta besace' : 'le bon plat fait très plaisir, un autre un peu'
    });
    D.pages.plats = {
      titre: 'Cuisine',
      largeur: 700,
      corps: d => {
        d.className += ' bp-page vie-plats';
        d.innerHTML = VIE_PLATS.map(k => {
          const P = VIE_T.plats[k],
            fans = vieGens()
              .filter(p => p.g[0] === k && vieMem(p).vu)
              .map(p => p.n);
          return bpRow(
            k,
            vfEsc(P.n) + (s.pl[k] ? ' <em>· tu en as ' + s.pl[k] + '</em>' : ''),
            fans.length
              ? 'le préféré de ' + vfEsc(fans.slice(0, 4).join(', ')) + (fans.length > 4 ? '…' : '')
              : 'le préféré de quelqu’un ? Leur fiche le dit',
            bpBtn('plat" data-k="' + k, save.dev ? 'dev' : P.prix + ' or', !save.dev && save.gold < P.prix, 'or')
          );
        }).join('');
        d.querySelectorAll('button[data-k]').forEach(b => (b.onclick = () => viePlatAcheter(b.dataset.k)));
      },
      action: null
    };
    return D;
  };
}
