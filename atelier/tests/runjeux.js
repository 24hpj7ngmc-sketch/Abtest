// La preuve du chantier « jeux » (docs/JEUX-CONTRAT.md §5) : un jeu d'essai (tests/jeu-essai/, fiche + jeu, ajoutés avant le chargement par addInitScript) suffit à tout brancher, sans une ligne de l'île qui le nomme.
// Portail dessiné (objet 3D, étiquette) et sur la grande carte ; menu (titre, version, phrase, page Partie du mode, page « ? » des 3 règles) ; JOUER, écran de chargement, `pret` ; `fin` : or et éclats crédités, lignes reçues par le jeu,
// écran de fin du jeu ; « Retour sur l'île » : le lobby reprend devant le portail, annonce de retour ; un défi commun et le défi propre au jeu avancent ; JeuEssai n'est jamais dans la page publiée ;
// puis les deux fiches réelles (menus de L'Île et de Dernier Toit comme avant, version lue dans les jeux).   usage : node tests/runjeux.js   (≈ 30 s)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const lib = f => fs.readFileSync(path.resolve(f), 'utf8'),
    essai = [
      'window.__ESSAI_LIBS = ' + JSON.stringify({ fin: lib('commun/fin.js'), pont: lib('commun/pont.js') }) + ';',
      lib('tests/jeu-essai/fiche.js'),
      lib('tests/jeu-essai/essai-pour-lobby.js'),
      'window.JeuEssai = JeuEssai;' // (un script d'initialisation de Playwright n'est pas le niveau global : la variable y reste locale)
    ].join('\n');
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
  await p.addInitScript({ content: essai });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(900);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    cadre = () => p.frames().find(f => f !== p.mainFrame() && f.url() === 'about:srcdoc'),
    tap = async (s, w) => {
      await p.locator(s).first().tap();
      await W(w === undefined ? 330 : w);
    };
  await G(() => {
    const g = __g();
    g.vilDemo();
    const d0 = g.save.dev;
    g.save.dev = true;
    g.vilPlace('taverne', ...g.planPlace('taverne')); // (qualité) sa place du plan (géants)
    g.save.dev = d0;
    g.terraPlan();
    g.terrDraw();
    g.vilGround();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });

  // ---------- le portail, sur la place et sur la grande carte
  const A = await G(() => {
    const g = __g(),
      E = g.LGAMES.find(o => o.id === 'essai');
    return {
      ids: g.JEUX.map(J => J.id).join(),
      lg: g.LGAMES.map(o => o.id).join(),
      E: E && {
        n: E.n,
        t: E.t,
        tag: E.tag,
        d: E.d,
        f: !!E.f,
        v: !!E.v,
        objets: E.v && E.v.children.length,
        lab: !!E.lab,
        args: E.lab && E.lab.userData.args && E.lab.userData.args[0],
        open: E.open,
        x: E.x,
        z: E.z
      },
      ver: JeuEssai.version,
      armes: g.WT.pistolet.games.join()
    };
  });
  ok(
    'la fiche du jeu d’essai est lue : quatre jeux, dans l’ordre des fiches',
    A.ids === 'ile,toit,mars,essai' && A.lg === A.ids,
    A
  );
  ok(
    'son portail est sur la place : objet 3D dessiné, étiquette « ESSAI… », ouvert',
    A.E &&
      A.E.v &&
      A.E.objets > 0 &&
      A.E.lab &&
      /^ESSAI/.test(A.E.n) &&
      A.E.args === A.E.n &&
      A.E.open &&
      A.E.tag === 'Essai' &&
      A.E.d === 'Manches de test',
    A.E
  );
  ok('« armes: toutes » : les armes servent aussi dans le jeu d’essai', /essai/.test(A.armes), A.armes);
  const carte = await G(() => {
    const t = [],
      f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (s) {
      t.push(String(s));
      return f.apply(this, arguments);
    };
    const g = __g();
    g.lobMapOpen();
    g.lobMapDraw();
    CanvasRenderingContext2D.prototype.fillText = f;
    document.getElementById('mapV').hidden = true;
    return t;
  });
  ok(
    'la grande carte montre le portail du jeu d’essai et les deux autres',
    carte.includes('ESSAI DES MANCHES') && carte.includes("L'ÎLE DES CINQ") && carte.includes('DERNIER TOIT'),
    carte.slice(0, 12)
  );

  // ---------- le menu du portail
  await G(() => {
    const g = __g(),
      E = g.LGAMES.find(o => o.id === 'essai');
    g.LB.x = E.x;
    g.LB.z = E.z + 6.5;
    g.LB.yaw = 0;
    g.portailOpen('essai');
  });
  await W(500);
  const M = await G(() => {
    const e = document.getElementById('pt-essai');
    return {
      vu: !e.hidden,
      pm: e.classList.contains('pm'),
      ouvert: __g().ptOuvert(),
      titre: e.querySelector('.pm-titre').textContent,
      ver: e.querySelector('.pm-ver').textContent,
      sous: e.querySelector('.pm-sous').textContent,
      lignes: [...e.querySelectorAll('.pm-l')].map(l => l.dataset.p).join(),
      jouer: e.querySelector('#essaiGo') && e.querySelector('#essaiGo').textContent,
      croix: !!e.querySelector('#essaiBack'),
      aide: !!e.querySelector('#essaiAide')
    };
  });
  ok(
    'le menu s’ouvre : titre = nom de la fiche, version lue dans le jeu, phrase, ?, ✕, JOUER',
    M.vu &&
      M.pm &&
      M.ouvert === 'essai' &&
      M.titre === 'Essai des manches' &&
      M.ver === 'E0.1' &&
      M.sous === 'Une manche pour vérifier que tout suit.' &&
      M.croix &&
      M.aide &&
      M.jouer === 'JOUER',
    M
  );
  ok('l’accueil a ses quatre lignes', M.lignes === 'heros,armes,partie,bonus', M);
  await tap('#pt-essai .pm-l[data-p=partie]');
  const P = await G(() => {
    const e = document.getElementById('pt-essai');
    return {
      pg: e.querySelector('.pm-carte').dataset.pm,
      titre: e.querySelector('.pm-titre').textContent,
      cartes: [...e.querySelectorAll('.pm-choix')].map(c => c.textContent),
      cur: e.querySelectorAll('.pm-choix.cur').length
    };
  });
  ok(
    'la page Partie montre le mode de la fiche (carte choisie)',
    P.pg === 'partie' && P.cartes.length === 1 && /Manche unique/.test(P.cartes[0]) && P.cur === 1,
    P
  );
  await tap('#pt-essai .pm-choix');
  ok('toucher le mode le garde dans save.jm', (await G(() => __g().save.jm)).essai === 'unique');
  await tap('#pt-essai .pm-retour, #pt-essai [data-a=retour]');
  await tap('#essaiAide');
  const H = await G(() => {
    const e = document.getElementById('pt-essai');
    return {
      pg: e.querySelector('.pm-carte').dataset.pm,
      regles: [...e.querySelectorAll('.pm-regles > div')].map(d => d.textContent),
      tuto: !!e.querySelector('[data-a=tuto]')
    };
  });
  ok(
    'la page « ? » montre les 3 règles de la fiche, sans tutoriel',
    H.pg === 'aide' && H.regles.length === 3 && /jeu d’essai/.test(H.regles[0]) && !H.tuto,
    H
  );
  await G(() => {
    __g().portailSync();
  });
  await tap('#pt-essai .pm-retour, #pt-essai [data-a=retour]');

  // ---------- JOUER : chargement, prêt, fin, paie, écran de fin, retour
  await G(() => {
    const g = __g();
    g.save.q = [
      { k: 'win', n: 2, g: 120, p: 0 },
      { k: 'tues', n: 150, g: 80, p: 0 },
      { k: 'manche', n: 3, g: 60, p: 0 }
    ];
    window.__avant = { gold: g.save.gold, sh: g.save.sh[g.getHero()], rec: g.save.rec.essai || 0 };
  });
  await tap('#essaiGo', 60);
  const C = await G(() => ({
    charge: !!document.querySelector('.pm-charge, .pm-ch') || __g().PORTAILMENU.charge(),
    ouvert: JeuEssai.ouvert,
    jo: __g().jeuOuvert(),
    menu: document.getElementById('pt-essai').hidden
  }));
  ok(
    'JOUER : l’écran de chargement est là, le jeu s’ouvre dans son cadre',
    C.charge && C.ouvert && C.jo === 'essai',
    C
  );
  await W(900);
  const R = await G(() => ({
    charge: __g().PORTAILMENU.charge(),
    jg: __g().getJG(),
    pause: window.__jeuPause || 0,
    ouvert: __g().jeuOuvert(),
    sos: !!document.getElementById('jeuSos')
  }));
  ok(
    '`pret` : le chargement est fermé, la visite est prête, le lobby est en pause, pas de bouton de secours',
    !R.charge && R.jg && R.jg.pret === true && R.pause > 0 && R.ouvert === 'essai' && !R.sos,
    R
  );
  const F = cadre();
  ok(
    'le cadre du jeu d’essai existe et a reçu les options (héros, arsenal, mode, fiche)',
    !!F,
    p.frames().map(f => f.url())
  );
  const O = await F.evaluate(() => ({
    h: __essai.opts.heros,
    ars: __essai.opts.arsenal.length,
    mode: __essai.opts.mode,
    fiche: __essai.opts.fiche.id,
    unite: __essai.opts.fiche.unite.nom,
    stats: __essai.opts.fiche.stats.length,
    rejouer: __essai.opts.fiche.rejouer,
    boutons: __essai.opts.fiche.boutons.join(),
    dev: __essai.opts.dev,
    regl: Object.keys(__essai.opts.reglages).join()
  }));
  ok(
    'opts : héros, 1 à 3 armes, mode, fiche { id, unite, stats, rejouer, boutons }, réglages sous les deux formes',
    O.h &&
      O.ars >= 1 &&
      O.mode === 'unique' &&
      O.fiche === 'essai' &&
      O.unite === 'manche' &&
      O.stats === 2 &&
      O.rejouer === false &&
      /Retour/.test(O.boutons) &&
      O.dev === false &&
      /snd/.test(O.regl) &&
      /son/.test(O.regl),
    O
  );
  await F.evaluate(() => __terminer(true, 3, 12));
  await W(900);
  const D = await G(() => {
    const g = __g(),
      s = g.save;
    return {
      dOr: s.gold - __avant.gold,
      dSh: s.sh[g.getHero()] - __avant.sh,
      rec: s.rec.essai,
      jg: g.getJG() && { n: g.getJG().n, gold: g.getJG().gold, sh: g.getJG().sh },
      q: s.q.map(q => q.k + ':' + q.p)
    };
  });
  const L = await F.evaluate(() => ({
    lignes: (__essai.gains || []).map(l => ({ cle: l.cle, val: l.val, t: l.t })),
    texte: document.body.innerText
  }));
  const orL = L.lignes.find(l => l.cle === 'or'),
    shL = L.lignes.find(l => l.cle === 'eclats');
  ok(
    '`fin` : l’or et les éclats du héros sont crédités au barème (3 manches + victoire)',
    D.dOr > 0 && D.dSh > 0 && D.jg && D.jg.n === 1,
    D
  );
  ok(
    'le jeu reçoit les lignes de gains (or d’abord, éclats ensuite), au montant payé',
    orL && shL && L.lignes[0].cle === 'or' && L.lignes[1].cle === 'eclats' && orL.val === D.dOr && shL.val === D.dSh,
    L.lignes
  );
  ok('le record du jeu est noté (manches tenues)', D.rec === 3, D);
  ok(
    'l’écran de fin du jeu affiche ces gains (Or, Éclats) et son bouton « Retour sur l’île »',
    /Or/.test(L.texte) && /clats/.test(L.texte) && /Retour sur l.île/i.test(L.texte),
    L.texte.slice(0, 200)
  );
  ok(
    'défis : « Gagne N parties (…) » et « Élimine N ennemis » avancent, et le défi propre au jeu aussi',
    D.q.join() === 'win:1,tues:12,manche:3',
    D.q
  );
  const t0 = await G(() => window.__jeuPause || 0);
  await F.evaluate(() => document.querySelector('[data-fin-bt=lobby]').click());
  await W(700);
  const B = await G(() => {
    const g = __g(),
      E = g.LGAMES.find(o => o.id === 'essai');
    return {
      ouvert: JeuEssai.ouvert,
      cadre: !!document.getElementById('jeuEssai'),
      jo: g.jeuOuvert(),
      jg: g.getJG(),
      on: g.LB.on,
      d: Math.hypot(g.LB.x - E.x, g.LB.z - E.z),
      toast: [...document.querySelectorAll('.ath-alertes > div')]
        .map(d => d.textContent)
        .concat(document.getElementById('toast').textContent)
        .join(' | ')
    };
  });
  await W(300);
  const t1 = await G(() => window.__jeuPause || 0),
    t2 = await G(() => window.__jeuPause || 0);
  ok(
    '« Retour sur l’île » : le cadre est retiré, le lobby reprend devant le portail du jeu d’essai',
    !B.ouvert && !B.cadre && B.jo === '' && B.jg === null && B.on && B.d < 9,
    B
  );
  ok('l’annonce de retour dit ce qui a été gagné', /De retour sur ton île · \+\d+ or/.test(B.toast), B.toast);
  ok('le lobby ne reste plus en pause', t2 === t1 && t0 > 0);
  // mode dev : rien n'est compté
  await G(() => {
    const g = __g();
    g.save.devOk = true;
    g.save.dev = true;
    g.jeuGo('essai', g.getHero());
    window.__a2 = g.save.gold;
  });
  await W(900);
  await cadre().evaluate(() => __terminer(true, 3, 12));
  await W(500);
  ok(
    'mode dev : le jeu l’apprend (opts.dev), rien n’est payé',
    (await cadre().evaluate(() => __essai.opts.dev === true)) && (await G(() => __g().save.gold === window.__a2))
  );
  await G(() => {
    __g().save.devOk = false;
    __g().save.dev = false;
    JeuEssai.fermer();
  });

  // ---------- jamais dans la page publiée
  const pub = ['construit/ile-des-cinq.html', 'construit/publie.html'].map(f =>
    fs.readFileSync(path.resolve(f), 'utf8')
  );
  ok(
    'JeuEssai et sa fiche ne sont jamais dans la page fabriquée',
    pub.every(h => !/JeuEssai|id: 'essai'|essai-pour-lobby/.test(h))
  );
  ok(
    'le lobby n’a pas une ligne qui nomme le jeu d’essai',
    !fs
      .readdirSync('src', { recursive: true })
      .filter(f => /\.js$/.test(f))
      // (ménage du 09/12) le jeu d'essai : JeuEssai, sa fiche (id 'essai') ou son lancement ; « sorte: 'essai' » désigne les îles d'essai (V18.9), pas ce jeu
      .some(f => /JeuEssai|id: ['"]essai['"]|jeuGo\(['"]essai['"]/.test(fs.readFileSync(path.join('src', f), 'utf8')))
  );

  // ---------- les deux fiches réelles, lues : menus comme avant, version lue dans les jeux
  for (const [id, nom, phrase, el, ver] of [
    ['ile', "L'Île des Cinq", "Défends le cœur de l'île pendant 20 vagues.", 'start', () => IleDesCinq.version],
    [
      'toit',
      'Dernier Toit',
      'Tiens dix jours sans laisser les zombies filer vers la ville.',
      'toitV',
      () => DernierToit.version
    ]
  ]) {
    await G(id => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      __g().portailOpen(id);
    }, id);
    await W(400);
    const r = await G(
      ([el, id]) => {
        const e = document.getElementById(el);
        return {
          titre: e.querySelector('.pm-titre').textContent,
          ver: e.querySelector('.pm-ver').textContent,
          sous: e.querySelector('.pm-sous').textContent,
          vu: __g().ptOuvert(),
          v: id === 'ile' ? IleDesCinq.version : DernierToit.version,
          f: __g().jeuF(id).phrase,
          lignes: [...e.querySelectorAll('.pm-l')].map(l => l.dataset.p).join(),
          jouer: e.querySelector('.pm-jouer').id
        };
      },
      [el, id]
    );
    ok(
      'la fiche de ' + nom + ' : titre, phrase et version comme dans le menu d’avant',
      r.titre === nom &&
        r.sous === phrase &&
        r.sous === r.f &&
        r.ver === r.v &&
        /^V\d/.test(r.v) &&
        r.vu === id &&
        r.lignes === 'heros,armes,partie,bonus' &&
        r.jouer === (id === 'ile' ? 'sGo' : 'dtGo'),
      r
    );
  }
  const J = await G(() => {
    const g = __g();
    return {
      ile:
        g.jeuF('ile').menu.el + g.jeuF('ile').etat + g.jeuF('ile').enPartie + g.jeuF('ile').court + g.jeuF('ile').mot,
      toit:
        g.jeuF('toit').menu.el +
        g.jeuF('toit').etat +
        g.jeuF('toit').enPartie +
        g.jeuF('toit').court +
        g.jeuF('toit').mot,
      ptj: Object.keys(g.PTJ).join(),
      codes: Object.keys(g.JC).join(),
      win: g.QT.win.t(2),
      tues: g.QT.tues.t(150),
      manche: g.QT.manche.t(3)
    };
  });
  ok(
    'les fiches réelles : menu, état de présence, « en partie », court et mot comme avant ; codes propres de L’Île et du toit',
    J.ile === 'startplayen partieÎleîle' &&
      J.toit === 'toitVtoitsur le toitToittoit' &&
      J.ptj === 'ile,toit,mars,essai' &&
      J.codes.split(',').sort().join() === 'ile,toit',
    J
  );
  ok(
    'les défis communs citent les mots des fiches',
    /\(île, toit, Mars ou essai\)/.test(J.win) && /ennemis \(île, toit, Mars ou essai\)/.test(J.tues),
    J
  );
  ok('aucune erreur de page', errs.length === 0, errs.slice(0, 4));
  console.log('runjeux : ratés', bad, '· erreurs', errs.length);
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
