// Squelette (contrat §2 et §3) : la paie commune des deux portails. Ce que le lobby fait et envoie quand un jeu dit « fin » : lignes de gains structurées (champs, ordre, textes `t` inchangés),
// caisse du crew en note, `DernierToit.paie` (seulement si le jeu l'annonce dans `accepte`), gains au prorata (`joue`), `joue` absent = paie d'avant, valeurs folles bornées.
// On appelle ileFin / toitFin directement avec des messages fabriqués (les jeux ne sont pas ouverts).   usage : node tests/runpaie.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }),
    p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 300)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 300));
  });
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
    window.__nohv = true;
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nomount = true;
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(700);
  const G = (f, a) => p.evaluate(f, a);
  // les faux jeux : ils notent les lignes reçues (le vrai Dernier Toit d'aujourd'hui ne sait pas encore `paie`)
  const pre = await G(() => {
    window.__lg = [];
    IleDesCinq.paie = l => __lg.push({ jeu: 'ile', l });
    DernierToit.paie = l => __lg.push({ jeu: 'dt', l });
    return { ile: IleDesCinq.accepte.includes('paie'), dtAvant: DernierToit.accepte.includes('paie') };
  });
  ok('L’Île et Dernier Toit (recollés avec le squelette) annoncent tous deux `paie`', pre.ile && pre.dtAvant, pre);

  // ---- outils dans la page : calcul refait ici (barème : 10 or et 20 éclats l'unité, boss 40 / 50, victoire 200 / 150), l'état avant, la paie, les lignes
  const IL = async (fin, avant) =>
    G(
      ([fin, avant]) => {
        const g = __g(),
          s = g.save;
        if (avant) for (const k in avant) s[k] = avant[k];
        g.setIR({ el: 'feu', n: 0, pret: true, gold: 0, sh: 0 });
        __lg.length = 0;
        const a = { gold: s.gold, sh: s.sh[fin.heros || 'feu'], rec: JSON.stringify(s.rec) };
        g.ileFin(fin);
        return {
          gold: s.gold - a.gold,
          sh: s.sh[fin.heros || 'feu'] - a.sh,
          rec: JSON.stringify(s.rec),
          lignes: __lg.map(x => x.l),
          IR: g.getIR(),
          kH: g.kHome(),
          kL: g.kHall()
        };
      },
      [fin, avant]
    );
  const DT = async (fin, accepte, tr) =>
    G(
      ([fin, accepte, tr]) => {
        const g = __g(),
          s = g.save;
        const acc = DernierToit.accepte,
          orig = acc.slice();
        if (accepte && !acc.includes('paie')) acc.push('paie');
        if (!accepte) while (acc.includes('paie')) acc.splice(acc.indexOf('paie'), 1);
        g.setTR(
          Object.assign(
            {
              el: 'feu',
              w: 'pompe',
              r: 1,
              n: 0,
              gold: 0,
              sh: 0,
              loot: [],
              days: 0,
              best: 0,
              tues: 0,
              win: false,
              prime: 0,
              up: 0,
              pret: true
            },
            tr || {}
          )
        );
        __lg.length = 0;
        const h = fin.heros || 'feu',
          a = { gold: s.gold, sh: s.sh[h] };
        g.toitFin(fin);
        const T = g.getTR();
        acc.length = 0;
        acc.push(...orig);
        return {
          gold: s.gold - a.gold,
          sh: s.sh[h] - a.sh,
          lignes: __lg.map(x => x.l),
          appels: __lg.length,
          TR: { days: T.days, paye: !!T.paye, n: T.n, up: T.up, prime: T.prime },
          kH: g.kHome(),
          kL: g.kHall(),
          dayU: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(d => g.dayU(d)),
          dayBoss: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(d => g.dayBoss(d))
        };
      },
      [fin, accepte, tr]
    );
  const r5 = v => Math.round(v / 5) * 5,
    pay = (u, boss, win, k, part, kH, kL) => ({
      gold: r5((u * 10 + boss * 40 + (win ? 200 * part : 0)) * k * kH),
      sh: r5((u * 20 + boss * 50 + (win ? 150 * part : 0)) * k * kL)
    });
  const cles = L => L.map(l => l.cle).join();

  // ================= L'ÎLE, solo =================
  let r = await IL({
    ile: 'fin',
    victoire: false,
    mode: 'hard',
    campagne: null,
    vague: 8,
    vagues: 20,
    passees: 7,
    unites: 7,
    tues: 140,
    boss: 1,
    objectifs: 2,
    butin: [],
    heros: 'feu',
    arme: 'sniper',
    invite: false
  });
  let L = r.lignes[0] || [];
  ok(
    'Île, défaite en Difficile : même paie qu’avant (+165 or, +285 éclats, record 7)',
    r.gold === 165 && r.sh === 285 && r.rec === '{"hard":7}',
    r
  );
  ok(
    'Île : une seule réponse `paie`, lignes dans l’ordre or, éclats, gains ×',
    r.lignes.length === 1 && cles(L) === 'or,eclats,mult',
    r.lignes
  );
  ok(
    'Île : ligne d’or { t, fort } d’avant + cle, lab, val ; pas de note sans crew',
    L[0] &&
      L[0].t === '+165 or céleste' &&
      L[0].fort === true &&
      L[0].cle === 'or' &&
      L[0].lab === 'Or céleste' &&
      L[0].val === 165 &&
      !L[0].note,
    L[0]
  );
  ok(
    'Île : ligne d’éclats avec son libellé et sa note',
    L[1] &&
      L[1].t === '+285 éclats pour Braise' &&
      !L[1].fort &&
      L[1].lab === 'Éclats de Braise' &&
      L[1].val === 285 &&
      L[1].note === 'pour son arbre, au Hall des héros',
    L[1]
  );
  ok(
    'Île : ligne « gains × » d’avant',
    L[2] && L[2].t === 'Gains ×1,5' && L[2].val === '×1,5' && L[2].lab === 'Gains',
    L[2]
  );
  // L'élision du libellé (Éclats d'Ondine)
  r = await IL({
    ile: 'fin',
    victoire: false,
    mode: 'normal',
    campagne: null,
    passees: 4,
    unites: 4,
    tues: 50,
    boss: 0,
    objectifs: 0,
    butin: [],
    heros: 'eau'
  });
  ok(
    'Île : « Éclats d’Ondine » (élision)',
    r.lignes[0] && r.lignes[0][1].lab === "Éclats d'Ondine" && r.lignes[0][1].t === '+' + r.sh + ' éclats pour Ondine',
    r.lignes[0]
  );

  // victoire en campagne Eau niveau 2 (le 1 fini) : 1er passage, débloqué, butin, gains ×
  r = await IL(
    {
      ile: 'fin',
      victoire: true,
      mode: 'normal',
      campagne: { el: 'eau', l: 2 },
      vague: 20,
      vagues: 20,
      passees: 20,
      unites: 35,
      tues: 900,
      boss: 4,
      objectifs: 5,
      butin: [
        ['eau', 1],
        ['relique', 1]
      ],
      heros: 'eau',
      arme: 'sniper',
      invite: false
    },
    { camp: { eau: 1 } }
  );
  L = r.lignes[0] || [];
  let e = pay(35, 4, true, 1.25, 1, r.kH, r.kL);
  ok(
    'Île, campagne gagnée : paie du barème (or ' + r.gold + ' = ' + e.gold + ' + 200 de prime)',
    r.gold === e.gold + 200 && r.sh === e.sh,
    [r.gold, r.sh, e]
  );
  ok(
    'Île, campagne : or, éclats, premier, debloque, butin ×4, mult dans l’ordre du contrat',
    cles(L) === 'or,eclats,premier,debloque,butin,butin,butin,butin,mult',
    cles(L)
  );
  const pr = L.find(l => l.cle === 'premier'),
    db = L.find(l => l.cle === 'debloque');
  ok(
    'Île : 1er passage (+200 or, niveau 2 d’Eau) et débloqué (niveau 3), textes d’avant',
    pr &&
      pr.t === 'Première fois : +200 or céleste' &&
      pr.fort &&
      pr.val === 200 &&
      pr.unite === 'or' &&
      pr.lab === '1er passage du niveau' &&
      pr.note === 'Eau · niveau 2' &&
      db &&
      db.t === 'Débloqué : Eau · niveau 3' &&
      db.fort &&
      db.lab === 'Débloqué' &&
      db.val === 'Eau · niveau 3',
    [pr, db]
  );
  ok(
    'Île : lignes de butin avec t « Butin : … » et lab « Butin »',
    L.filter(l => l.cle === 'butin').every(
      l => /^Butin : /.test(l.t) && l.fort && l.lab === 'Butin' && typeof l.val === 'string'
    ),
    L.filter(l => l.cle === 'butin')
  );
  ok('Île : « Gains ×1,25 »', L.find(l => l.cle === 'mult').t === 'Gains ×1,25');
  // dernier niveau
  r = await IL(
    {
      ile: 'fin',
      victoire: true,
      mode: 'normal',
      campagne: { el: 'eau', l: 4 },
      passees: 20,
      unites: 35,
      tues: 900,
      boss: 4,
      butin: [],
      heros: 'eau'
    },
    { camp: { eau: 4 } }
  );
  L = r.lignes[0] || [];
  ok(
    'Île : niveau déjà fini, dernier niveau : « Tous les niveaux de Eau sont finis », pas de 1er passage',
    !L.some(l => l.cle === 'premier') &&
      L.some(l => l.cle === 'debloque' && /^Tous les niveaux de .* sont finis$/.test(l.t)),
    L.map(l => l.t)
  );

  // ---- la caisse du crew : île à 2 membres
  await G(() => {
    const g = __g();
    g.CREW.on = true;
    g.CREW.code = 'TEST';
    g.CREW.membres = { a: { n: 'A' }, b: { n: 'B' } };
  });
  r = await IL(
    {
      ile: 'fin',
      victoire: false,
      mode: 'normal',
      campagne: null,
      passees: 10,
      unites: 10,
      tues: 300,
      boss: 1,
      butin: [],
      heros: 'feu'
    },
    { gold: 1000 }
  );
  L = r.lignes[0] || [];
  ok(
    'Île, crew à 2 : « dont N pour la caisse du crew » en note de la ligne d’or, texte d’avant intact',
    L[0] &&
      L[0].t === '+' + r.IR.gold + ' or céleste dont ' + r.IR.caisse + ' or pour la caisse du crew' &&
      L[0].note === 'dont ' + r.IR.caisse + ' pour la caisse du crew' &&
      r.IR.caisse === Math.round(r.IR.gold * 0.2) &&
      r.gold === r.IR.gold - r.IR.caisse &&
      r.IR.caisse > 0,
    [L[0], r.IR]
  );
  r = await DT(
    { dt: 'fin', victoire: false, jour: 4, tues: 800, depart: 1, heros: 'terre', arme: 'pompe', fuyards: 9 },
    true
  );
  L = r.lignes[0] || [];
  ok(
    'Dernier Toit, crew à 2 : même note sur la ligne d’or',
    L[0] &&
      L[0].note &&
      /^dont \d+ pour la caisse du crew$/.test(L[0].note) &&
      /or pour la caisse du crew/.test(L[0].t),
    L[0]
  );
  await G(() => {
    const g = __g();
    g.CREW.on = false;
    g.CREW.code = '';
    g.CREW.membres = {};
  });

  // ================= DERNIER TOIT, solo =================
  r = await DT(
    {
      dt: 'fin',
      victoire: false,
      jour: 4,
      tues: 800,
      fuyards: 9,
      argent: 5000,
      sansFin: false,
      raison: 'ville',
      heros: 'terre',
      arme: 'pompe'
    },
    false
  );
  ok(
    'Toit sans `paie` dans accepte : paie d’avant (+55 or, +105 éclats), `DernierToit.paie` pas appelé, écran de retour du lobby gardé',
    r.gold === 55 && r.sh === 105 && r.appels === 0 && !r.TR.paye,
    r
  );
  r = await DT(
    {
      dt: 'fin',
      victoire: false,
      jour: 4,
      tues: 800,
      fuyards: 9,
      argent: 5000,
      sansFin: false,
      raison: 'ville',
      heros: 'terre',
      arme: 'pompe'
    },
    true
  );
  L = r.lignes[0] || [];
  ok(
    'Toit avec `paie` : même paie, appelé une fois, le lobby sait que le jeu a ses gains',
    r.gold === 55 && r.sh === 105 && r.appels === 1 && r.TR.paye,
    r
  );
  ok('Toit : or, éclats, reprise (dans l’ordre)', cles(L) === 'or,eclats,reprise', cles(L));
  ok(
    'Toit : or « +55 or céleste » et éclats « pour Roc » avec leurs champs',
    L[0].t === '+55 or céleste' &&
      L[0].fort &&
      L[0].val === 55 &&
      L[1].t === '+105 éclats pour Roc' &&
      L[1].lab === 'Éclats de Roc' &&
      L[1].note === 'pour son arbre, au Hall des héros',
    L.slice(0, 2)
  );
  ok(
    'Toit : ligne `reprise` « Prochaine partie · reprend au jour 4 », note « tu ne perds pas tes jours tenus »',
    L[2].t === 'Prochaine partie · reprend au jour 4' &&
      L[2].lab === 'Prochaine partie' &&
      L[2].val === 'reprend au jour 4' &&
      L[2].note === 'tu ne perds pas tes jours tenus',
    L[2]
  );
  // victoire
  r = await DT(
    {
      dt: 'fin',
      victoire: true,
      jour: 10,
      tues: 25000,
      fuyards: 3,
      argent: 99999,
      sansFin: false,
      raison: 'secouru',
      heros: 'feu',
      arme: 'pompe'
    },
    true
  );
  L = r.lignes[0] || [];
  let u = 0,
    boss = 0;
  for (let d = 1; d <= 10; d++) {
    u += r.dayU[d];
    boss += r.dayBoss[d];
  }
  e = pay(u, boss, true, 1, 1, r.kH, r.kL);
  ok(
    'Toit, secouru au jour 10 : 10 jours, barème (' + e.gold + ' or + 100 de prime, ' + e.sh + ' éclats)',
    r.TR.days === 10 && r.gold === e.gold + 100 && r.sh === e.sh,
    [r, e]
  );
  ok(
    'Toit, secouru : or, éclats, premier, debloque, butin ×2 (la relique et l’étoile), pas de reprise',
    cles(L) === 'or,eclats,premier,debloque,butin,butin',
    cles(L)
  );
  ok(
    'Toit : 1er passage « Première fois : +100 or céleste » (niveau 1), « Débloqué : niveau 2 »',
    L[2].t === 'Première fois : +100 or céleste' &&
      L[2].val === 100 &&
      L[2].unite === 'or' &&
      L[2].note === 'Niveau 1' &&
      L[3].t === 'Débloqué : niveau 2' &&
      L[3].val === 'niveau 2',
    [L[2], L[3]]
  );
  ok(
    'Toit : butin « Butin : Relique » puis l’étoile du héros',
    /^Butin : /.test(L[4].t) && L[4].fort && /Étoile de Braise/.test(L[5].t),
    [L[4], L[5]]
  );
  // dev et rien tenu : une réponse quand même (le jeu attend « Calcul des gains… »)
  r = await DT({ dt: 'fin', victoire: false, jour: 3, tues: 1, depart: 1, dev: true, heros: 'feu' }, true);
  ok(
    'Toit en mode dev : le jeu reçoit une ligne de texte seul, rien n’est payé',
    r.gold === 0 &&
      r.appels === 1 &&
      r.lignes[0][0].t === "Partie en mode dev : rien n'est compté." &&
      !r.lignes[0][0].lab &&
      !r.lignes[0][0].val,
    r
  );
  r = await DT({ dt: 'fin', victoire: false, jour: 1, tues: 3, depart: 1, heros: 'feu' }, true);
  ok(
    'Toit : aucune journée tenue : une ligne de texte seul',
    r.gold === 0 && r.appels === 1 && r.lignes[0][0].t === 'Aucune journée tenue cette fois : rien à rapporter.',
    r
  );
  // l'écran de retour du lobby : ne s'ouvre pas quand le jeu a eu ses gains
  const back = async paye => {
    await G(p => {
      const g = __g();
      g.setTR({
        el: 'feu',
        n: 1,
        gold: 10,
        sh: 20,
        loot: [],
        days: 2,
        best: 2,
        tues: 5,
        win: false,
        prime: 0,
        up: 0,
        paye: p
      });
      document.getElementById('end').hidden = true;
      g.toitBack();
    }, paye);
    return G(() => !document.getElementById('end').hidden);
  };
  ok('Retour du toit : l’écran du lobby s’ouvre pour un jeu d’avant (sans `paie`) …', (await back(false)) === true);
  await G(() => (document.getElementById('end').hidden = true));
  ok('… et reste fermé quand le jeu a montré ses gains', (await back(true)) === false);

  // ================= PRORATA =================
  // L'Île : arrivé à la vague 9 de 20 : 12 vagues jouées (la 9 ne compte pas, la 10 oui... debut 9 comme dans le contrat)
  const J = { debut: 9, n: 12, total: 20 };
  r = await IL({
    ile: 'fin',
    victoire: true,
    mode: 'normal',
    campagne: null,
    passees: 12,
    unites: 14,
    tues: 400,
    boss: 2,
    butin: [],
    heros: 'feu',
    joue: J
  });
  e = pay(14, 2, true, 1, 12 / 20, r.kH, r.kL);
  ok(
    'Île, prorata : 12 vagues jouées sur 20, victoire : or et éclats de 12 vagues + bonus × 12/20 (+' +
      e.gold +
      ', +' +
      e.sh +
      ')',
    r.gold === e.gold && r.sh === e.sh,
    [r.gold, r.sh, e]
  );
  const plein = pay(14, 2, true, 1, 1, r.kH, r.kL);
  ok('… moins que la partie entière (+' + plein.gold + ')', r.gold < plein.gold && r.sh < plein.sh);
  ok('… et le record compte les 12 vagues jouées', JSON.parse(r.rec).normal >= 12);
  // le jeu se trompe et envoie trop : la paie est bornée aux 12 vagues (unités ≤ 1 + 11 × 2, boss ≤ 12)
  r = await IL({
    ile: 'fin',
    victoire: true,
    mode: 'normal',
    campagne: null,
    passees: 20,
    unites: 35,
    tues: 900,
    boss: 4,
    butin: [],
    heros: 'feu',
    joue: J
  });
  e = pay(23, 4, true, 1, 12 / 20, r.kH, r.kL);
  ok(
    'Île, prorata : passees 20 / unités 35 envoyées par erreur : bornées à 12 vagues (23 unités)',
    r.gold === e.gold && r.sh === e.sh,
    [r.gold, r.sh, e]
  );
  // défaite : pas de bonus, donc pas de part
  r = await IL({
    ile: 'fin',
    victoire: false,
    mode: 'normal',
    campagne: null,
    passees: 5,
    unites: 5,
    tues: 100,
    boss: 0,
    butin: [],
    heros: 'feu',
    joue: { debut: 16, n: 5, total: 20 }
  });
  e = pay(5, 0, false, 1, 0.25, r.kH, r.kL);
  ok('Île, défaite après arrivée tardive : 5 vagues payées, aucun bonus', r.gold === e.gold && r.sh === e.sh, [
    r.gold,
    r.sh,
    e
  ]);
  // joue absent = la paie d'avant ; n = total aussi
  const fin0 = {
    ile: 'fin',
    victoire: true,
    mode: 'normal',
    campagne: null,
    passees: 20,
    unites: 35,
    tues: 900,
    boss: 4,
    butin: [],
    heros: 'feu'
  };
  const sans = await IL(fin0),
    tout = await IL(Object.assign({}, fin0, { joue: { debut: 1, n: 20, total: 20 } }));
  e = pay(35, 4, true, 1, 1, sans.kH, sans.kL);
  ok(
    'Île : `joue` absent = la formule d’aujourd’hui (+' + e.gold + ' or, +' + e.sh + ' éclats), `joue` 20 / 20 pareil',
    sans.gold === e.gold && sans.sh === e.sh && tout.gold === sans.gold && tout.sh === sans.sh,
    [sans.gold, tout.gold, e]
  );
  // valeurs folles
  const folles = [
    { debut: 'x', n: 1e9, total: 1e9 },
    { debut: -4, n: -3, total: 20 },
    { n: 5, total: 3 },
    { n: NaN, total: 20 },
    { n: null, total: 20 },
    { n: 12, total: 0 },
    'texte',
    [1, 2, 3],
    42,
    { n: '12', total: '20', debut: '9' },
    { n: Infinity, total: -Infinity }
  ];
  const max = pay(39, 12, true, 1, 1, sans.kH, sans.kL),
    res = [];
  for (const jf of folles) {
    const x = await IL(Object.assign({}, fin0, { boss: 1e6, unites: 1e9, joue: jf }));
    res.push([x.gold, x.sh]);
  }
  ok(
    'Île : `joue` fou (texte, tableau, NaN, négatifs, infinis, total 0…) : jamais d’erreur, jamais plus que la partie entière (+' +
      max.gold +
      ' or max)',
    res.every(([g, s]) => g >= 0 && s >= 0 && g <= max.gold && s <= max.sh),
    res
  );
  ok(
    '… n = −3 ne paie rien (n = 0) ; total 0 ne paie qu’une vague',
    res[1][0] === 0 && res[1][1] === 0 && res[5][0] <= 250,
    [res[1], res[5]]
  );
  ok(
    '… `joue` illisible (texte, tableau, nombre, null, NaN) = toute la partie',
    [6, 7, 8, 3, 4].every(i => res[i][0] > 0),
    res
  );

  // Dernier Toit : arrivé au jour 4 sur 9 : 6 jours
  const JT = { debut: 4, n: 6, total: 9 };
  await G(() => (__g().save.toit.r = 0)); // le rang 1 pas encore fini : la prime du 1er passage est payée aussi
  r = await DT(
    { dt: 'fin', victoire: true, jour: 10, tues: 25000, depart: 1, heros: 'feu', arme: 'pompe', joue: JT },
    true
  );
  u = 0;
  boss = 0;
  for (let d = 5; d <= 10; d++) {
    u += r.dayU[d];
    boss += r.dayBoss[d];
  }
  e = pay(u, boss, true, 1, 6 / 9, r.kH, r.kL);
  ok(
    'Toit, prorata : 6 jours joués sur 9, secouru : 6 jours au plus, bonus × 6/9 (+' +
      (e.gold + 100) +
      ' avec la prime, +' +
      e.sh +
      ' éclats)',
    r.TR.days === 6 && r.gold === e.gold + 100 && r.sh === e.sh,
    [r, e]
  );
  r = await DT({ dt: 'fin', victoire: true, jour: 10, tues: 25000, depart: 1, heros: 'feu', arme: 'pompe' }, true);
  ok('Toit : `joue` absent : les 10 jours', r.TR.days === 10, r.TR);
  r = await DT(
    {
      dt: 'fin',
      victoire: false,
      jour: 9,
      tues: 25000,
      depart: 1,
      heros: 'feu',
      arme: 'pompe',
      joue: { debut: 7, n: 2, total: 9 }
    },
    true
  );
  ok('Toit, défaite au jour 9 arrivé au jour 7 : 2 jours payés', r.TR.days === 2, r.TR);
  // à plusieurs : le compte des jours payés ne dépasse pas joue.n
  r = await DT(
    {
      dt: 'fin',
      victoire: false,
      jour: 9,
      tues: 30000,
      depart: 1,
      joueurs: 2,
      hote: false,
      duree: 36000,
      heros: 'feu',
      arme: 'pompe',
      joue: { debut: 6, n: 3, total: 8 }
    },
    true
  );
  L = r.lignes[0] || [];
  ok(
    'Toit à 2, jours payés ≤ joue.n (3), ligne « payé au temps joué »',
    r.TR.days === 3 && L.some(l => /^À 2 sur le toit : payé au temps joué/.test(l.t) && l.cle === 'autre'),
    [r.TR, L.map(l => l.t)]
  );
  r = await DT(
    {
      dt: 'fin',
      victoire: false,
      jour: 9,
      tues: 30000,
      depart: 1,
      joueurs: 2,
      hote: false,
      duree: 36000,
      heros: 'feu',
      arme: 'pompe'
    },
    true
  );
  ok('Toit à 2 sans `joue` : plus de 3 jours (comme avant)', r.TR.days > 3, r.TR);
  // n = 0 : rien tenu
  r = await DT(
    { dt: 'fin', victoire: false, jour: 9, tues: 30000, depart: 1, heros: 'feu', joue: { debut: 9, n: 0, total: 9 } },
    true
  );
  ok('Toit : n = 0 : rien payé, une ligne de texte', r.gold === 0 && r.lignes[0][0].t.startsWith('Aucune journée'), r);
  // fou
  const resT = [];
  for (const jf of [
    { n: 1e9, total: 1e9 },
    'x',
    [1],
    { n: -5, total: 3 },
    { n: NaN, total: NaN },
    { n: 5, total: 2 }
  ]) {
    const x = await DT({ dt: 'fin', victoire: true, jour: 10, tues: 25000, depart: 1, heros: 'feu', joue: jf }, true);
    resT.push([x.gold, x.sh, x.TR.days]);
  }
  ok(
    'Toit : `joue` fou : jamais d’erreur, jamais plus de 12 jours ni plus que la partie entière',
    resT.every(([g, s, d]) => d <= 10 && g >= 0 && g <= 1e5),
    resT
  );

  // ================= RÉGLAGES reçus (les deux formes) =================
  const rg = await G(() => {
    const g = __g(),
      s = g.save,
      o = {};
    g.mjRegl({ snd: false, aj: false, cam: 1.35 });
    o.a = [s.snd, s.aj, s.cam];
    g.mjRegl({ son: true, sautAuto: true, camera: 1 });
    o.b = [s.snd, s.aj, s.cam];
    g.mjRegl({ snd: 'pirate', aj: 'oui', son: 1, sautAuto: null, camera: 99 });
    o.c = [s.snd, s.aj, s.cam];
    o.d = [g.mjRegl(null), g.mjRegl('x')];
    g.toitRegl({ son: false, sautAuto: false, camera: 0.7 });
    o.e = [s.snd, s.aj, s.cam];
    g.ileRegl({ snd: true, aj: true, cam: 1.7, tuto: true });
    o.f = [s.snd, s.aj, s.cam, s.tuto];
    return o;
  });
  ok(
    'Réglages : forme { snd, aj, cam } puis { son, sautAuto, camera }',
    rg.a.join() === 'false,false,1.35' && rg.b.join() === 'true,true,1',
    rg
  );
  ok(
    'Réglages : une valeur qui n’est pas un booléen est ignorée, une vitesse inconnue ramenée à une vitesse connue',
    rg.c[0] === true && rg.c[1] === true && [0.7, 1, 1.35, 1.7].includes(rg.c[2]),
    rg.c
  );
  ok(
    'Réglages : message vide ou absurde ignoré ; toitRegl et ileRegl passent par la même règle',
    rg.d.join() === 'false,false' && rg.e.join() === 'false,false,0.7' && rg.f.join() === 'true,true,1.7,1',
    rg
  );

  console.log('runpaie : ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
