// Les chefs se parlent (29/12, « les chefs qui parlent, qui communiquent entre eux aussi, ça met une petite ambiance ») : de temps en temps, l'un demande des
// nouvelles à un autre, qui répond. Les politesses sont de l'ambiance ; tout ce qui raconte le travail est vrai : la phrase du chantier, sa question, ou la
// dernière chose faite (la mémoire). Une phrase nouvelle passe tout de suite. Aucun éclair ne part pour une parole : ils restent aux vraies lectures et écritures.
const PAROLE = { t: 0, a: 0, pause: 2.5, file: [], els: [], dits: new Map(), dernier: null, tour: 0, recents: [] };
const tirer1 = L => L[Math.floor(Math.random() * L.length)];
const raccourcir = (t, n = 84) => ((t = String(t).trim()), t.length <= n ? t : t.slice(0, n).replace(/[\s,;:.]+\S*$/, '') + '…');
// ce qu'un chef peut dire de vrai
function nouvellesDe(p) {
  const G = [],
    voir = q => (q.g.s && q.niv === 1 && G.push(q.g.s), q.enf.forEach(voir));
  voir(p);
  const f = G.map(s => ({ s, f: champChantier(s, 'fiche') })),
    a = f.find(x => x.f.etat === 'attend' && x.f.pense),
    v = f.filter(x => !FINIS.includes(x.f.etat) && x.f.etat !== 'attend' && !ficheVieille(x.f) && phraseDe(x.s)).sort((a, b) => (a.f.heure < b.f.heure ? 1 : -1))[0],
    d = (MEM.faits || []).find(x => (packDe({ titre: x.c }) || packDe({ titre: x.t }) || 99) === p.rang);
  if (a) return { k: 'attend', t: 'J’attends une réponse : ' + raccourcir(a.f.pense) };
  if (v) return { k: 'cours', t: raccourcir(phraseDe(v.s)) };
  if (d) {
    const q = quandFait(d.h);
    return { k: 'fait', t: 'J’ai fini : ' + raccourcir(d.t.replace(/[.\s]+$/, ''), 64) + (q === 'hier' ? ', hier.' : / h /.test(q) ? ', à ' + q + '.' : ', le ' + q + '.') };
  }
  return { k: 'rien', t: 'Rien de neuf, je me repose.' };
}
// une petite conversation : [qui parle, à qui, quoi, ambre, son geste] ; qui = null : Synapse, au milieu
// Chacun a sa façon de parler ; rien ne se redit tant que les dernières phrases sont fraîches
const PARLER = {
  jeu: { oui: ['Trop bien !', 'Allez, on y va !'], calme: ['J’ai envie de jouer, moi.', 'Je saute sur place, là.'] },
  livraison: { oui: ['Bien reçu.', 'C’est noté, je file.'], calme: ['Je surveille la route.', 'Rien à livrer, je me promène.'] },
  boutique: { oui: ['Ravissant.', 'J’adore.'], calme: ['Je range la vitrine.', 'Je soigne les détails.'] },
  atelier: { oui: ['Propre.', 'Ça, c’est du bon travail.'], calme: ['J’affûte mes outils.', 'Je réfléchis à une forme.'] },
  synapse: { oui: ['Je m’en souviendrai.', 'C’est gardé en mémoire.'], calme: ['Je relis nos souvenirs.', 'J’écoute tout le monde.'] },
  autres: { oui: ['Ah, chouette.', 'D’accord !'], calme: ['Je flotte.', 'Tout est calme par ici.'] }
};
const inedit = L => {
  const N = L.filter(t => !PAROLE.recents.includes(t)),
    t = tirer1(N.length ? N : L);
  PAROLE.recents = [...PAROLE.recents, t].slice(-24);
  return t;
};
const parlerDe = p => PARLER[(PACKS[p.rang] || {}).cle] || PARLER.autres;
// des échanges sur ce qui est vrai en ce moment : l'heure, ce qui est fini aujourd'hui, le temps passé, l'avancement ; null si rien à dire
const SUJETS = [
  (P, a, b) => {
    const h = new Date().getHours();
    if (h < 22 && h > 5) return h < 10 ? [[a, b, inedit(['Bien dormi, ' + b.nom + ' ?', 'Bonjour ' + b.nom + ' !']), 0, 'salue'], [b, a, inedit(['Comme un nuage.', 'Bonjour ! En forme.']), 0, 'etire']] : null;
    return [[a, b, inedit(['Il se fait tard, ' + b.nom + '…', 'Déjà ' + h + ' h, ' + b.nom + ' !']), 0, 'baille'], [b, a, inedit(['Encore un petit effort.', 'Chut, je tiens le coup.', 'La nuit, je suis plus brillant.']), 0, 'rit']];
  },
  (P, a, b) => {
    const n = (MEM.faits || []).filter(x => new Date(x.h).toDateString() === new Date().toDateString()).length;
    return n > 1 ? [[a, b, inedit(['Tu as compté ? ' + nb(n) + ' choses finies aujourd’hui.', nb(n) + ' choses finies aujourd’hui, quand même !']), 0, 'songe'], [b, a, inedit(parlerDe(b).oui), 0, 'applaudit'], [null, b, inedit(['Je suis fier de vous.', 'Belle équipe.', 'On continue.']), 0, 'hoche']] : null;
  },
  (P, a, b) => {
    const f = chantiersDe(b).map(s => champChantier(s, 'fiche')).sort((x, y) => travailDe(y) - travailDe(x))[0],
      t = f ? travailDe(f) : 0;
    return t > 3600 ? [[a, b, inedit(['Tu passes tes journées sur « ' + raccourcir(f.titre, 34) + ' », non ?', 'Dis, « ' + raccourcir(f.titre, 34) + ' », ça fait longtemps ?']), 0, 'songe'], [b, a, dureeTravail(t) + ' de travail, mine de rien.', 0, 'hausse'], [a, b, inedit(['Respect.', 'Ah oui, quand même !', 'Et ça se voit.']), 0, 'hoche']] : null;
  },
  (P, a, b) => {
    const f = chantiersDe(b).map(s => champChantier(s, 'fiche')).find(f => f.avance > 0 && !FINIS.includes(f.etat) && !ficheVieille(f));
    return f ? [[a, b, inedit(['C’est bientôt fini, ' + b.nom + ' ?', 'Tu en es à combien, ' + b.nom + ' ?'])], [b, a, f.avance + ' % sur « ' + raccourcir(f.titre, 34) + ' ».', 0, 'hoche'], [a, b, f.avance > 70 ? inedit(['La fin est proche !', 'Plus qu’un petit bout.']) : inedit(['Prends ton temps.', 'On est avec toi.']), 0, 'salue']] : null;
  },
  (P, a, b) => ([a, b].some(p => p.etat !== 'calme') ? null : [[a, b, inedit(['Tu fais quoi, ' + b.nom + ' ?', 'Tout va bien, ' + b.nom + ' ?'])], [b, a, inedit(parlerDe(b).calme), 0, 'hausse'], [a, b, inedit(parlerDe(a).calme), 0, 'rit']]),
  (P, a, b) => (P.length > 2 ? [[null, a, inedit(['Tout le monde est là ?', 'On m’entend, là-bas ?']), 0, 'salue'], [a, null, inedit(['Présent !', 'Toujours là.']), 0, 'saute'], [b, null, inedit(['Ici aussi !', 'Fidèle au poste.']), 0, 'salue']] : null)
];
function chantiersDe(p) {
  const G = [],
    voir = q => (q.g.s && q.niv === 1 && G.push(q.g.s), q.niv < 1 && q.enf.forEach(voir));
  voir(p);
  return G;
}
function conversation() {
  const P = ARB.projets.filter(p => p.voir > 0.6 && p.et);
  if (!P.length) return [];
  const N = P.map(p => [p, nouvellesDe(p)]),
    neuf = N.find(([p, n]) => (n.k === 'cours' || n.k === 'attend') && PAROLE.dits.get(p.cle) !== n.t);
  // rien de neuf : deux fois sur trois, ils parlent d'autre chose
  if (!neuf && P.length > 1 && Math.random() < 0.66) {
    const b = tirer1(P),
      a = tirer1(P.filter(p => p !== b));
    for (const S of [...SUJETS].sort(() => Math.random() - 0.5)) {
      const C = S(P, a, b);
      if (C) return C;
    }
  }
  // sinon chacun son tour
  const [b, n] = neuf || N[PAROLE.tour++ % N.length],
    autres = P.filter(p => p !== b),
    a = autres.length && Math.random() < 0.65 ? tirer1(autres) : null;
  PAROLE.dits.set(b.cle, n.t);
  const demande = inedit(n.k === 'rien' ? [b.nom + ', tu dors ?', 'Ça va, ' + b.nom + ' ?'] : ['Et toi, ' + b.nom + ', tu en es où ?', b.nom + ', quoi de neuf ?', 'Ça avance, ' + b.nom + ' ?', 'Raconte, ' + b.nom + ' ?']),
    fin = { attend: ['Grand Dieu tout-puissant, c’est pour toi !'], cours: ['Bon courage !', 'Continue comme ça.', 'Montre-moi quand c’est fini !', ...(a ? parlerDe(a).oui : [])], fait: ['Joli !', 'Bravo !', 'Beau travail.', ...(a ? parlerDe(a).oui : [])], rien: ['Repose-toi bien.', 'Profite.'] }[n.k];
  return [[a, b, demande, 0, 'salue'], [b, a, n.t, n.k === 'attend', { fait: 'saute', rien: 'baille', cours: 'hoche' }[n.k]], [a, b, n.k === 'attend' ? fin[0] : inedit(fin), 0, { fait: 'applaudit', rien: 'rit', cours: 'hoche', attend: 'salue' }[n.k]]];
}
// où se tient celui qui parle, en points de l'écran
function placeDe(p, c, dpr) {
  return p ? [p.px / dpr, (c.height - p.py) / dpr, p.d] : [BON.cx / dpr, (c.height - BON.cy) / dpr, (BON.H / dpr) * 1.9];
}
// la place de sa bulle : au-dessus ou au-dessous, là où elle couvre le moins de noms, de chefs et de bulles
function poserParole(e, c, dpr) {
  const [X, Y, d] = placeDe(e.p, c, dpr),
    l = e.el.offsetWidth,
    h = e.el.offsetHeight,
    Z = ARB.zone,
    pris = [];
  for (const q of ARB.N) {
    if (q.voir1 < 0.3) continue;
    const [x, y] = placeDe(q, c, dpr);
    if (q !== e.p) pris.push([x - q.d / 2, y - q.d / 2, q.d, q.d, q.niv === 0 ? 5 : 1.5]);
    if (q.elVu) pris.push([q.bx0, q.by0, q.l, q.h, q.niv === 0 ? 6 : 3]);
  }
  const [sx, sy, sd] = placeDe(null, c, dpr);
  if (e.p) pris.push([sx - sd * 0.4, sy - sd / 2, sd * 0.8, sd, 6]);
  for (const o of PAROLE.els) if (o !== e && o.vu) pris.push([o.x, o.y, o.el.offsetWidth, o.el.offsetHeight, 9]);
  let mieux = null;
  for (const haut of [1, 0])
    for (const loin of [0, 24, 48])
      for (const k of [0.16, 0.5, 0.84]) {
        const x0 = X - l * k,
          y0 = haut ? Y - d / 2 - 20 - loin - h : Y + d / 2 + 20 + loin,
          x = nette(x0, Z.x0, Math.max(Z.x0, Z.x1 - l)),
          y = nette(y0, Z.y0, Math.max(Z.y0, Z.y1 - h)),
          prix = pris.reduce((s, [a, b, w, v, m]) => s + Math.max(0, Math.min(x + l, a + w) - Math.max(x, a)) * Math.max(0, Math.min(y + h, b + v) - Math.max(y, b)) * m, 0) + Math.abs(y - y0) * 60 + Math.max(0, Math.abs(x - x0) - l * 0.3) * 60 + loin * 9;
        if (!mieux || prix < mieux[0]) mieux = [prix, x, y, haut];
      }
  const [, x, y, haut] = mieux,
    px = nette(X - x, 16, l - 16);
  e.dx = x - X;
  e.dy = y - Y;
  e.el.classList.toggle('haut', !!haut);
  e.el.style.setProperty('--px', px.toFixed(0) + 'px');
  // le petit rond part vers lui
  e.el.style.setProperty('--pq', (nette((X - x - px) * 0.5, -10, 10) - 2).toFixed(0) + 'px');
}
function faireParler(c, dpr) {
  const now = performance.now(),
    dt = Math.min(0.1, (now - PAROLE.a) / 1000),
    la = !CC.pack && !ARB.chemin.length && ARB.zone && VUE.z < 1.2 && VUE.z > 0.7 && LUM.intro > 0.95 && !$('#suivi').classList.contains('ouvert');
  PAROLE.a = now;
  if (!PAROLE.els.length) PAROLE.els = [0, 1].map(() => {
    const el = $('#dicmur').appendChild(cree('div', 'parole'));
    el.setAttribute('aria-hidden', true);
    return { el, p: null, vu: false, x: 0, y: 0, dx: 0, dy: 0 };
  });
  const taire = e => e.vu && ((e.vu = false), e.el.classList.remove('vu'));
  if (!la) {
    PAROLE.els.forEach(taire);
    PAROLE.file = [];
    PAROLE.qui = PAROLE.aQui = undefined;
    PAROLE.pause = 1.5;
    return;
  }
  if ((PAROLE.pause -= dt) <= 0) {
    const suite = PAROLE.file.shift();
    if (suite && (!suite[0] || ARB.N.includes(suite[0]))) {
      const [p, a, t, ambre, geste] = suite,
        e = PAROLE.els[(PAROLE.t = 1 - PAROLE.t)];
      // celui qui a parlé juste avant reste lisible le temps de la réponse ; le même ne parle pas deux fois à la fois
      for (const o of PAROLE.els) if (o !== e && o.p === p) taire(o);
      e.p = p;
      e.vu = true;
      e.el.replaceChildren(document.createTextNode(t.replace(/ ([:?!])/g, '\u00a0$1')), cree('i'), cree('i'));
      e.el.style.setProperty('--c', ambre ? '#fbbf24' : p ? `rgb(${p.c.map(v => Math.round(v * 255))})` : '#93b4ff');
      poserParole(e, c, dpr);
      e.el.classList.add('vu');
      // il cherche ses mots, un instant, avant de répondre
      e.el.classList.remove('cherche');
      if (PAROLE.qui !== undefined) (e.el.offsetWidth, e.el.classList.add('cherche'));
      if (geste) gester(p || BON, geste);
      PAROLE.qui = p;
      PAROLE.aQui = a;
      PAROLE.pause = nette(1.5 + t.length * 0.055, 2.2, 6);
    } else {
      // le silence, un moment ; puis une autre conversation
      PAROLE.els.forEach(taire);
      PAROLE.qui = PAROLE.aQui = undefined;
      PAROLE.file = suite || PAROLE.repos ? conversation() : [];
      PAROLE.repos = !PAROLE.file.length;
      PAROLE.pause = PAROLE.repos ? 3.5 + Math.random() * 5 : 0.2;
    }
  }
  for (const e of PAROLE.els) {
    const [X, Y] = placeDe(e.p, c, dpr);
    e.x = nette(X + e.dx, 4, innerWidth - e.el.offsetWidth - 4);
    e.y = Y + e.dy;
    e.el.style.transform = `translate(${e.x.toFixed(1)}px,${e.y.toFixed(1)}px)`;
  }
}
