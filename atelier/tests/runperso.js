// (le livre, lot 4 « mon perso et ses compagnons », lobby/perso*.js) ≈ 1 min : ./mktest.sh puis node tests/runperso.js
// Le moteur d'aperçu des tests. 1) une vraie île : rien ne change ; 2) l'île d'essai au maximum : la création, l'allure, le niveau et l'XP, l'arbre (points, cases, titres de maître,
// duos cachés, trois préréglages), les éléments, les compagnons (qui a rejoint, qui part avec moi, la boutique, le bonus du travail, l'amitié), une partie finie, les pages, ce qui
// se voit sur l'île, la sauvegarde, le bouton DEV qui éteint tout.   SEUL=vraie|essai pour n'en lancer qu'une partie.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..');
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d) : ''));
};
(async () => {
  const page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const mk = async essai => {
    const ctx = await b.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true
      }),
      p = await ctx.newPage(),
      errs = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/favicon|net::ERR|Failed to load resource/.test(m.text()))
        errs.push(m.text().slice(0, 300));
    });
    await p.route('http://jv.test/**', r => {
      const u = new URL(r.request().url()).pathname;
      if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
      r.fulfill({ status: 404, body: '' });
    });
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    const S = { shards: 300, lv: {}, hwAll: 1, dev: false, devOk: true, gold: 50000, az: 5000, mb: 20000 };
    await p.addInitScript(
      ([init]) => {
        if (!localStorage.getItem('ile5-nom')) {
          localStorage.setItem('ile5-nom', 'Fred');
          for (const [k, v] of Object.entries(init))
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
        window.__nuage = false;
        window.__nosel = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = true;
        window.__nopacks = true;
        window.__novisiteur = true;
      },
      [
        essai
          ? {
              'ile5-save': S,
              'ile5-essais': [{ id: 'e1', sorte: 'mien', depart: essai, code: '', nom: 'Essai 1', cree: Date.now() }],
              'ile5-actif': 'e1',
              'ile5-slot/vraie/ile5-save': S,
              'ile5-apres': essai === 'max' ? { max: 1 } : {}
            }
          : { 'ile5-save': S }
      ]
    );
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    return { p, errs, ctx };
  };
  const seul = process.env.SEUL || '';
  let clesVraie = null;
  // ------------------------------------------------------------------ 1) une vraie île : rien ne change
  if (!seul || seul === 'vraie') {
    const { p, errs, ctx } = await mk('');
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const g = __g();
      g.batOuvrir('hall');
      const hall = document.querySelector('#batV').textContent;
      g.batOuvrir('mine');
      const mine = document.querySelector('#batV').textContent;
      g.batFermer();
      const per = g.HV.mine.per(3),
        x = g.payOut(g.HEROS[0], 10, 0, true, 1);
      return {
        on: g.l4On(),
        root: !!g.PM.root,
        l4: g.save.l4 === undefined,
        hall: /Tes héros/.test(hall) && !/chez/.test(hall) && !/Mon perso/i.test(hall),
        mine: !/boutique/i.test(mine),
        bonus: g.l4Bonus('mine') === 1 && per === g.HV.mine.per(3),
        dev: g.l4Dev('l4:max') && g.save.l4 === undefined,
        partie: g.L4.partie === undefined && x.gold > 0,
        html: g.l4DevHtml(() => 'x') === '',
        cles: Object.keys(g.save)
      };
    });
    ok(
      'vraie île : le lot est éteint, rien à l’écran, rien dans la sauvegarde',
      !r.on && !r.root && r.l4 && r.dev && r.html,
      r
    );
    ok(
      'vraie île : le Hall des héros et la Mine d’avant, pas de bonus, une partie ne donne pas d’XP de perso',
      r.hall && r.mine && r.bonus && r.partie,
      r
    );
    clesVraie = r.cles;
    ok('vraie île : aucune erreur', !errs.length, errs.slice(0, 3));
    await ctx.close();
  }
  // ------------------------------------------------------------------ 2) l'île d'essai au maximum
  if (!seul || seul === 'essai') {
    const { p, errs, ctx } = await mk('max');
    // (V25.4) l'île au maximum a déjà bâti les places (donc tous les compagnons) : on repart sans elles
    await p.evaluate(() => {
      __g().l3Dev('l3:raz');
      __g().lbDev('lb:raz');
      __g().l5Dev('l5:raz'); // (le Port : Vaya)
    });
    await p.waitForTimeout(1200);
    await p.waitForFunction(() => __g().l4On(), null, { timeout: 60000 });
    await p.waitForTimeout(800);
    // ---- la création
    const cr = await p.evaluate(async () => {
      const g = __g(),
        o = {};
      delete g.save.l4; // (la boucle l'a déjà créée) les clés de la sauvegarde sans le lot
      o.cles = Object.keys(g.save).sort().join();
      o.avant = [g.l4Cree(), g.l4Niv(), g.l4Points(), g.l4El(), !!g.PM.st];
      g.batOuvrir('hall');
      o.hall0 = document.querySelector('#batV').textContent;
      g.batFermer();
      o.ouvre = g.l4CreationOuvrir();
      await new Promise(r => setTimeout(r, 300));
      const V = document.querySelector('#l4V');
      o.vu = !V.hidden && /Crée ton perso/.test(V.textContent) && /C’EST MOI/.test(V.textContent);
      o.cadre = !!V.querySelector('.l4-cadre');
      o.onglets = V.querySelectorAll('button[data-og]').length;
      const voir = async sel => {
        for (let i = 0; i < 60 && !document.querySelector(sel); i++) await new Promise(r => setTimeout(r, 50));
        return document.querySelector(sel);
      };
      await new Promise(r => setTimeout(r, 400));
      (await voir('#l4V button[data-og="cheveux"]')).click();
      (await voir('#l4V button[data-k="coif"][data-v="5"]')).click();
      await new Promise(r => setTimeout(r, 300));
      o.coif = g.l4Look().coif;
      g.l4Pose('vis', 99);
      g.l4Pose('c1', -3);
      g.l4Pose('tenue', 'givre');
      g.l4Pose('nom', '  <b>Fredo le Magnifique</b>  ');
      o.look = g.l4Look();
      o.nom = g.l4Nom();
      const cle1 = g.l4PersoCtx().cle;
      g.l4Hasard();
      o.hasard = typeof g.l4PersoCtx().cle === 'string' && g.l4Tenues().some(t => t.id === g.l4Look().tenue);
      g.l4Pose('nom', 'Fred');
      Array.from(document.querySelectorAll('#l4V button'))
        .find(x => /C’EST MOI/.test(x.textContent))
        .click();
      await new Promise(r => setTimeout(r, 900));
      o.apres = [g.l4Cree(), document.querySelector('#l4V').hidden, !!g.PM.st, g.l4Nom()];
      o.tenues = g
        .l4Tenues()
        .map(t => t.id)
        .join();
      o.cle1 = cle1;
      return o;
    });
    ok(
      'au début : pas de perso, niveau 1, 0 point, Neutre, pas de statue',
      !cr.avant[0] && cr.avant[1] === 1 && cr.avant[2] === 0 && cr.avant[3] === 'neutre' && !cr.avant[4],
      cr.avant
    );
    ok('le Hall des héros propose « Crée ton perso »', /chez toi/.test(cr.hall0) && /Crée ton perso/.test(cr.hall0));
    ok(
      'l’écran de création : la vitrine, 4 onglets, le bouton doré',
      cr.ouvre && cr.vu && cr.cadre && cr.onglets === 4,
      cr
    );
    ok('toucher une coiffure la change', cr.coif === 5, cr.coif);
    ok(
      'l’allure reste dans les bornes ; une tenue qu’on n’a pas est refusée',
      cr.look.vis >= 0 && cr.look.vis < 6 && cr.look.c1 >= 0 && cr.look.tenue !== 'givre',
      cr.look
    );
    ok('le nom est nettoyé et coupé à 14 lettres', cr.nom.length <= 14 && !/[<>]/.test(cr.nom), cr.nom);
    ok('« Au hasard » donne un perso valable', cr.hasard);
    ok(
      '« C’est moi ! » : le perso est créé, l’écran se ferme, ma statue se dresse',
      cr.apres[0] && cr.apres[1] && cr.apres[2] && cr.apres[3] === 'Fred',
      cr.apres
    );
    ok('six tenues au début', cr.tenues === 'tunique,toge,cuir,robe,armure,salopette', cr.tenues);
    // ---- le niveau, l'arbre
    const ar = await p.evaluate(() => {
      const g = __g(),
        o = {},
        T = g.L4_T;
      o.xp1 = g.l4XpPour(1);
      o.monte = g.l4XpPlus(g.l4XpPour(1) + g.l4XpPour(2) + 3);
      o.niv = [g.l4Niv(), g.l4Points(), g.l4Niveau().dans];
      o.cher = g.l4CasePrendre('gardien') && g.l4CasePrendre('gardien') && !g.l4CasePrendre('gardien'); // 1 + 1 pris, la troisième coûte 2
      o.pq = g.l4CasePourquoi('gardien');
      g.l4Dev('l4:max');
      o.max = [g.l4Niv(), g.l4Points(), g.l4Niveau().pour];
      g.l4XpPlus(5000);
      o.plafond = g.l4Niv() === T.perso.nivMax;
      for (let i = 0; i < 9; i++) g.l4CasePrendre('gardien');
      o.gardien = [g.l4Cases('gardien'), g.l4PtsDans('gardien'), g.l4Maitres().join(), g.l4Titre() && g.l4Titre().n];
      o.duo0 = g.l4Duos().filter(d => d.ouvert).length;
      for (let i = 0; i < 2; i++) g.l4CasePrendre('guerisseur');
      o.duo1 = g.l4Duos().filter(d => d.ouvert).length;
      g.l4CasePrendre('guerisseur');
      o.duo2 = g
        .l4Duos()
        .filter(d => d.ouvert)
        .map(d => d.n)
        .join();
      // jamais tout : on prend tout ce qu'on peut, partout
      for (let t = 0; t < 80; t++) for (const k of g.L4_SPES) g.l4CasePrendre(k);
      o.tout = [g.l4Depense(), g.l4Libres(), g.L4_SPES.filter(k => g.l4Cases(k) >= 6).length, g.L4_SPES.length * 12];
      // les préréglages sont indépendants
      o.pre = g.l4PreChoisir(1) && g.l4Depense() === 0 && g.l4Libres() === 24;
      for (let i = 0; i < 6; i++) g.l4CasePrendre('conjurateur');
      o.pre2 = [g.l4Titre().n, g.l4PreResume(1), g.l4PreResume(0).slice(0, 9), g.l4PreResume(2)];
      o.repr = g.l4Reprendre() && g.l4Depense() === 0 && !g.l4Titre();
      g.l4PreChoisir(0);
      o.retour = g.l4Titre().n;
      o.textes = g.L4_SPES.every(
        k =>
          g.L4_SPE[k].cases.length === 6 &&
          g.L4_SPE[k].cases.every(c => /\{v\}/.test(c[1]) && Number.isFinite(c[2])) &&
          g.L4_SPE[k].titre
      );
      o.branches =
        g.L4_BRANCHES.length === 6 && g.L4_BRANCHES.every(B => B.spe.length === 2 && B.spe.every(k => g.L4_SPE[k]));
      o.duosOk =
        g.L4_DUOS.every(d => g.L4_SPE[d.a] && g.L4_SPE[d.b] && d.a !== d.b) &&
        g.L4_DUOS.some(d => d.n === 'Paladin' && d.a === 'gardien' && d.b === 'guerisseur');
      o.requin = g.L4_SPE.conjurateur.requin;
      return o;
    });
    ok(
      'l’XP fait monter le perso : niveau 3, 2 points',
      ar.monte === 2 && ar.niv[0] === 3 && ar.niv[1] === 2 && ar.niv[2] === 3,
      ar.niv
    );
    ok(
      'les cases coûtent 1, 1, 2… : la troisième est refusée faute de points',
      ar.cher && /Il faut 2 points/.test(ar.pq),
      ar.pq
    );
    ok(
      'niveau maximum 25 : 24 points, et il ne monte pas plus haut',
      ar.max[0] === 25 && ar.max[1] === 24 && ar.max[2] === 0 && ar.plafond,
      ar.max
    );
    ok(
      'aller au bout du Gardien : 6 cases, 12 points, le titre « Rempart du crew »',
      ar.gardien[0] === 6 && ar.gardien[1] === 12 && ar.gardien[2] === 'gardien' && ar.gardien[3] === 'Rempart du crew',
      ar.gardien
    );
    ok(
      'le duo caché s’ouvre à 4 points dans chacune : Gardien + Guérisseur = Paladin',
      ar.duo0 === 0 && ar.duo1 === 0 && /Paladin/.test(ar.duo2),
      [ar.duo0, ar.duo1, ar.duo2]
    );
    ok(
      'jamais tout : 24 points sur 144, deux maîtrises au plus',
      ar.tout[0] <= 24 && ar.tout[1] >= 0 && ar.tout[2] <= 2 && ar.tout[3] === 144,
      ar.tout
    );
    ok(
      'trois préréglages indépendants ; « Tout reprendre » rend les points',
      ar.pre &&
        ar.pre2[0] === 'Voix des marées' &&
        /Conjurateur 6/.test(ar.pre2[1]) &&
        /Gardien 6/.test(ar.pre2[2]) &&
        ar.pre2[3] === 'rien encore' &&
        ar.repr &&
        ar.retour === 'Rempart du crew',
      ar.pre2
    );
    ok(
      'la table : 6 branches, 12 spécialités de 6 cases, 12 duos, le requin du Conjurateur',
      ar.textes && ar.branches && ar.duosOk && ar.requin === 'requin.eau.lisse'
    );
    // ---- les éléments
    const el = await p.evaluate(() => {
      const g = __g(),
        o = {},
        or0 = g.save.gold;
      o.prix = [g.l4ElPrix().or];
      o.refus = !g.l4ElChoisir('feu');
      o.achat = g.l4ElAcheter('feu') && !g.l4ElAcheter('feu');
      o.paye = or0 - g.save.gold;
      o.prix.push(g.l4ElPrix().or);
      o.choix = g.l4ElChoisir('feu') && g.l4El() === 'feu';
      g.batOuvrir('elem');
      o.ligne = /Mon perso/i.test(document.querySelector('#batV').textContent);
      g.batOuvrir('elem', 'l4el');
      o.page = document.querySelectorAll('#batV .bp-r').length;
      g.batFermer();
      o.heros = Object.keys(g.save.hek || {}).length;
      return o;
    });
    ok(
      'les éléments du perso : refusé avant l’achat, acheté une fois, le prix monte, puis on le choisit',
      el.refus && el.achat && el.paye === el.prix[0] && el.prix[1] > el.prix[0] && el.choix,
      el
    );
    ok('le Hall des éléments a sa ligne « Mon perso » et sa page (Neutre + 6)', el.ligne && el.page === 7, el);
    // ---- les compagnons
    const co = await p.evaluate(async () => {
      const g = __g(),
        o = {},
        T = g.L4_T.comp;
      o.la = g.L4_COMPS.filter(g.l4CompLa).join();
      o.pq = g.l4CompPourquoi('feu');
      o.places = g.l4Places();
      const per0 = g.HV.mine.per(3);
      o.b0 = g.l4Bonus('mine');
      o.emm = g.l4Emmener('terre') && g.l4Equipe().join() === 'terre';
      o.b1 = g.l4Bonus('mine');
      o.per = [per0, g.HV.mine.per(3)];
      o.refus = !g.l4Emmener('feu');
      // sa boutique
      const or0 = g.save.gold,
        az0 = g.matStock('az');
      o.max = g.l4CompMax('terre');
      o.prix = g.l4CompPrix('terre', 'c');
      o.up = g.l4CompUp('terre', 'c');
      o.paye = [or0 - g.save.gold, az0 - g.matStock('az'), g.l4C('terre').c];
      g.l4Emmener('terre');
      o.b2 = g.l4Bonus('mine');
      for (let i = 0; i < 9; i++) (g.l4CompUp('terre', 'c'), g.l4CompUp('terre', 'a'));
      o.plafond = [g.l4C('terre').c, g.l4C('terre').a, g.l4CompUpPourquoi('terre', 'c')];
      // Sylve arrive quand la Serre ouvre
      g.l3Dev('l3:bati');
      o.sylve = g.l4CompLa('bois');
      o.bs = [g.l4Bonus('serre'), g.l4BatNiv('bois')];
      o.capSylve = g.l4CompMax('bois');
      for (let i = 0; i < 3; i++) g.l4CompUp('bois', 'c');
      o.sylveC = [g.l4C('bois').c, g.l4CompUpPourquoi('bois', 'c')];
      g.l4Emmener('terre');
      o.deux = g.l4Emmener('bois') && g.l4Equipe().join() === 'terre,bois';
      // le bouton DEV : les six
      g.l4Dev('l4:tous');
      o.six = g.L4_COMPS.filter(g.l4CompLa).length;
      o.trois = !g.l4Emmener('feu');
      o.ferme = g.l4CompUpPourquoi('feu', 'c');
      g.l4Dev('l4:tous');
      o.retour = g.L4_COMPS.filter(g.l4CompLa).join();
      return o;
    });
    ok(
      'Roc est là dès le début ; les autres attendent leur bâtiment',
      co.la === 'terre' && /Forge ouvrira/.test(co.pq),
      [co.la, co.pq]
    );
    ok('deux places au niveau 6 de l’île', co.places === 2, co.places);
    ok(
      'Roc au travail : +5 % d’Alzium à la Mine ; parti avec moi : plus de bonus',
      co.b0 === 1.05 && co.b1 === 1 && co.per[0] > co.per[1] && co.emm,
      [co.b0, co.b1, co.per]
    );
    ok('un compagnon qui n’a pas rejoint ne part pas', co.refus);
    ok(
      'sa boutique : la compétence monte, on paie l’or et l’Alzium',
      co.up && co.paye[0] === co.prix.or && co.paye[1] === co.prix.az && co.paye[2] === 2,
      co.paye
    );
    ok('le bonus suit sa compétence (+8 % au niveau 2)', co.b2 === 1.08, co.b2);
    ok(
      'jamais plus haut que le niveau de son bâtiment (la Mine est au 6)',
      co.max === 6 && co.plafond[0] === 6 && co.plafond[1] === 6 && /maximum/.test(co.plafond[2]),
      co.plafond
    );
    ok(
      'Sylve arrive quand la Serre céleste est bâtie, et y travaille',
      co.sylve && co.bs[0] === 1.05 && co.bs[1] === 1,
      co.bs
    );
    ok(
      'la Serre au niveau 1 : la compétence de Sylve reste au niveau 1',
      co.capSylve === 1 && co.sylveC[0] === 1 && /Améliore d’abord la Serre/.test(co.sylveC[1]),
      co.sylveC
    );
    ok('deux compagnons partent avec moi, pas trois', co.deux && co.trois);
    ok(
      'DEV « les six sans attendre » : six, boutique fermée tant que le bâtiment l’est ; éteint : deux',
      co.six === 6 && /ouvrira avec la Forge/.test(co.ferme) && co.retour === 'terre,bois',
      [co.six, co.ferme, co.retour]
    );
    // ---- l'amitié, une partie finie
    const am = await p.evaluate(() => {
      const g = __g(),
        o = {},
        A = g.L4_T.comp.amitie;
      g.l4S().eq = ['terre'];
      g.l4S().xp = 0;
      const sh0 = g.save.sh[g.HEROS[0]],
        x = g.payOut(g.HEROS[0], 12, 1, true, 1);
      o.partie = [
        x.sh,
        g.L4.partie && g.L4.partie.xp,
        g.l4S().xp,
        g.l4C('terre').am,
        g.l4C('bois').am,
        g.save.sh[g.HEROS[0]] - sh0
      ];
      g.payOut(g.HEROS[0], 5, 0, false, 1);
      o.perdue = g.l4C('terre').am;
      o.p0 = g.l4Palier('terre').p;
      o.conf0 = g.l4Confidences('terre');
      o.bj = [g.l4Bonjour('terre'), g.l4Bonjour('terre'), g.l4C('terre').am];
      g.l4AmitiePlus('terre', 40);
      o.p2 = [g.l4Palier('terre').p, g.l4Confidences('terre'), g.l4ConfNeuves('terre'), g.l4S().recu.join()];
      g.l4AmitiePlus('terre', 40);
      o.p3 = [
        g.l4Palier('terre').p,
        g.l4S().recu.join(),
        g.l4Tenues().some(t => t.id === 'a-terre'),
        g.l4Pose('tenue', 'a-terre')
      ];
      g.l4AmitiePlus('terre', 400);
      o.p4 = [g.l4Palier('terre').p, g.l4Palier('terre').nom, g.l4Confidences('terre'), g.l4Palier('terre').suivant];
      o.histoires = g.L4_COMPS.every(
        e =>
          g.L4_COMP[e].histoire.length === 3 &&
          [
            'salut',
            'suit',
            'nuit',
            'fete',
            'grognon',
            'content',
            'bravo',
            'moque',
            'travail',
            'pique',
            'replique'
          ].every(k => g.L4_COMP[e].dit[k].length)
      );
      o.force = [g.l4Force(1), g.l4Force(2), g.l4Force(4), g.l4Force(6)];
      g.l4Pose('tenue', 'tunique');
      g.l4Dev('l4:max');
      return o;
    });
    ok(
      'une partie gagnée : l’XP du perso = les éclats de la partie (qui vont toujours au héros), +9 d’amitié pour Roc, rien pour Sylve restée',
      am.partie[0] > 0 &&
        am.partie[1] === am.partie[0] &&
        am.partie[2] === am.partie[0] &&
        am.partie[3] === 9 &&
        am.partie[4] === 0 &&
        am.partie[5] === am.partie[0],
      am.partie
    );
    ok('une partie perdue : +6', am.perdue === 15, am.perdue);
    ok('lui parler : +2, une fois par jour', am.bj[0] && !am.bj[1] && am.bj[2] === 17, am.bj);
    ok(
      'les paliers : un camarade (une confidence), un ami (deux confidences, à lire)',
      am.p0 === 1 && am.conf0 === 1 && am.p2[0] === 2 && am.p2[1] === 2 && am.p2[2] === 2 && am.p2[3] === '',
      [am.p0, am.conf0, am.p2]
    );
    ok(
      'grand ami : sa tenue ne vient plus du palier, mais de sa 3e quête (lot A)',
      am.p3[0] === 3 && am.p3[1] === '' && !am.p3[2] && !am.p3[3],
      am.p3
    );
    ok(
      'frère d’armes : la dernière confidence, plus de palier',
      am.p4[0] === 4 && /frère/.test(am.p4[1]) && am.p4[2] === 3 && am.p4[3] === 0,
      am.p4
    );
    ok('chaque compagnon a ses trois confidences et toutes ses répliques', am.histoires);
    ok(
      'le plan des parties : la moitié en solo, un tiers à deux, un cinquième à quatre et plus',
      am.force[0] === 0.5 && Math.abs(am.force[1] - 1 / 3) < 1e-9 && am.force[2] === 0.2 && am.force[3] === 0.2,
      am.force
    );
    // ---- les pages
    const pg = await p.evaluate(async () => {
      const g = __g(),
        o = {},
        att = ms => new Promise(r => setTimeout(r, ms)),
        txt = id => document.querySelector(id).textContent;
      g.batOuvrir('hall');
      o.hall = Array.from(document.querySelectorAll('#batV .pm-l .pm-lab'))
        .map(x => x.textContent.trim().replace(/\s+.*/, ''))
        .join();
      o.hallT = txt('#batV');
      g.batOuvrir('hall', 'arbre12');
      o.arbre = [
        document.querySelectorAll('#batV .l4-br').length,
        document.querySelectorAll('#batV .l4-spe').length,
        document.querySelectorAll('#batV .l4-case').length,
        document.querySelectorAll('#batV .l4-duo').length,
        document.querySelectorAll('#batV .l4-duo.ok').length
      ];
      o.cache = /\?\?\?/.test(txt('#batV')) && !/Berserker/.test(txt('#batV'));
      // prendre une case en la touchant (préréglage 3, vide)
      g.l4PreChoisir(2);
      g.batSync();
      document.querySelector('#batV button[data-br="mage"]').click();
      await att(120);
      document.querySelector('#batV button[data-prendre="arcaniste"]').click();
      await att(120);
      o.touche = [g.l4Cases('arcaniste'), document.querySelectorAll('#batV .l4-case.pris').length];
      Array.from(document.querySelectorAll('#batV button'))
        .find(x => /TOUT REPRENDRE/.test(x.textContent))
        .click();
      await att(120);
      o.repris = g.l4Depense();
      g.l4PreChoisir(0);
      g.batOuvrir('hall', 'comps');
      o.comps = [
        document.querySelectorAll('#batV .l4-comp').length,
        document.querySelectorAll('#batV .l4-comp.ferme').length
      ];
      g.batOuvrir('hall', 'perso');
      await att(300);
      o.perso = [
        !!document.querySelector('#batV .l4-cadre'),
        !!document.querySelector('#batV .l4-cadre canvas'),
        g.VITRINE.ouverte
      ];
      document.querySelector('#batV button[data-og="tenue"]').click();
      await att(150);
      o.tenues = [
        document.querySelectorAll('#batV button[data-k="tenue"]').length,
        document.querySelectorAll('#batV button[data-ferme]').length,
        document.querySelectorAll('#batV button[data-titre]').length
      ];
      g.batOuvrir('hall', 'heros');
      o.heros = /Braise|Roc|Ondine/.test(txt('#batV'));
      g.batOuvrir('mine');
      o.mine = /Roc/.test(txt('#batV')) && /boutique/i.test(txt('#batV'));
      g.batFermer();
      o.vitrine = g.VITRINE.ouverte;
      o.fiche = g.l4FicheOuvrir('terre');
      o.ficheT = txt('#l4V');
      o.lignes = document.querySelectorAll('#l4V .pm-l').length;
      g.l4PageOuvrir('terre', 'ami');
      await att(200);
      o.ami = [
        document.querySelectorAll('#l4V .l4-ami .bp-r').length,
        /Dix hivers/.test(txt('#l4V')),
        g.l4ConfNeuves('terre')
      ];
      g.l4PageFermer();
      o.pasla = g.l4FicheOuvrir('feu');
      g.l3PageOuvrir('serre');
      o.serre = /Sylve/.test(txt('#l3V'));
      g.l3PageFermer();
      const D = g.ptDesc('ile');
      o.port = D.lignes.map(l => l.id).join();
      g.portailOpen('ile', 'l4');
      await att(700);
      const V = Array.from(document.querySelectorAll('.veil')).find(v => !v.hidden && v.querySelector('.l4-port'));
      o.portP = V
        ? [
            V.querySelectorAll('button[data-a="l4pre"]').length,
            V.querySelectorAll('button[data-el]').length,
            V.querySelectorAll('button[data-lock]').length,
            V.querySelectorAll('button[data-comp]').length
          ]
        : null;
      if (V) {
        V.querySelectorAll('button[data-a="l4pre"]')[1].click();
        await att(300);
      }
      o.pre = g.l4S().pre;
      g.l4PreChoisir(0);
      document.querySelectorAll('.veil').forEach(v => (v.hidden = true));
      return o;
    });
    ok(
      'le Hall des héros est chez moi : Mon perso, Mon arbre, Compagnons, Héros, Améliorer',
      /^Mon,Mon,Compagnons(NEW)?,Héros,Améliorer/.test(pg.hall) && /chez Fred/.test(pg.hallT),
      pg.hall
    );
    ok(
      'la page de l’arbre : 6 branches, 2 spécialités, 12 cases, 12 duos dont 1 ouvert, les autres cachés',
      pg.arbre.join() === '6,2,12,12,1' && pg.cache,
      pg.arbre
    );
    ok(
      'toucher une case la prend ; « Tout reprendre » rend les points',
      pg.touche[0] === 1 && pg.touche[1] === 1 && pg.repris === 0,
      pg.touche
    );
    ok('mes compagnons : six lignes, quatre fermées', pg.comps.join() === '6,4', pg.comps);
    ok(
      'mon perso au Hall : la vitrine 3D tourne ; elle se ferme avec le panneau',
      pg.perso.every(Boolean) && !pg.vitrine,
      pg.perso
    );
    ok(
      'mes tenues : 6 à moi, 9 fermées (marchand, compagnons), 1 titre de maître',
      pg.tenues.join() === '6,9,1',
      pg.tenues
    );
    ok('les héros restent là pour les parties d’aujourd’hui', pg.heros);
    ok('la Mine a la boutique de Roc, la Serre celle de Sylve', pg.mine && pg.serre);
    ok(
      'la fiche de Roc : 5 lignes ; sa page d’amitié : 4 paliers et 4 lignes de quêtes (lot A), ses confidences, lues',
      pg.fiche && pg.lignes === 5 && pg.ami[0] === 8 && pg.ami[1] && pg.ami[2] === 0,
      pg.ami
    );
    ok('pas de fiche pour un compagnon qui n’a pas rejoint', pg.pasla === false);
    ok(
      'le portail a sa ligne « Mon perso » : 3 préréglages, les éléments, les compagnons ; on y change de préréglage',
      /^heros,l4,armes/.test(pg.port) && pg.portP && pg.portP.join() === '3,2,5,2' && pg.pre === 1,
      [pg.port, pg.portP, pg.pre]
    );
    // ---- ce qui se voit sur l'île
    const mo = await p.evaluate(async () => {
      const g = __g(),
        o = {},
        att = ms => new Promise(r => setTimeout(r, ms));
      g.l4S().eq = ['terre'];
      g.L4.sale = 1;
      await att(1500);
      const A = g.PM.act.terre,
        S = g.PM.act.bois;
      o.act = Object.keys(g.PM.act).sort().join();
      o.suit = [A.suit, Math.hypot(A.x - g.LB.x, A.z - g.LB.z) < 6];
      const P = g.pmPoste('bois');
      const Sv = g.l3Site('serre');
      o.poste = [!S.suit, Math.hypot(Sv.x - P.x, Sv.z - P.z) < 25];
      // je m'en vais loin : il me rejoint
      g.LB.x += 60;
      g.LB.y = g.hAt(g.LB.x, g.LB.z);
      await att(1200);
      o.rejoint = Math.hypot(A.x - g.LB.x, A.z - g.LB.z) < 8;
      // les bulles
      window.__noparole = false;
      g.PM.next = 0;
      g.PM.file.length = 0;
      g.pmBulleFin();
      g.l4Evt('moque');
      await att(700);
      const el = document.getElementById('l4parole');
      o.bulle = [
        !!el && !el.hidden,
        el ? el.textContent : '',
        g.L4_COMP.terre.dit.moque.some(t => el && el.textContent.includes(t))
      ];
      window.__noparole = true;
      await att(400);
      o.tait = el.hidden;
      // la statue : devant le Hall, elle suit mon allure et mon titre
      const sig = g.PM.stSig,
        H = g.save.vil.find(b => b.t === 'hall');
      o.statue = [Math.hypot(g.PM.st.x - H.x, g.PM.st.z - H.z) < g.rOf(H) + 22, /Rempart/.test(sig)];
      g.l4Pose('coif', 4);
      for (let i = 0; i < 40 && g.PM.stSig === sig; i++) await att(100);
      o.change = g.PM.stSig !== sig;
      // Roc retourne à la Mine
      g.l4Emmener('terre');
      await att(600);
      o.travail = !g.PM.act.terre.suit;
      o.roc2 = !g.QM.act.roc;
      return o;
    });
    ok(
      'Roc marche à mes côtés, Sylve travaille devant la Serre',
      mo.act === 'bois,terre' && mo.suit.every(Boolean) && mo.poste.every(Boolean),
      mo
    );
    ok('je pars loin : il me rejoint', mo.rejoint);
    ok(
      'je frappe un villageois : Roc se moque dans une bulle ; les bulles se taisent sous un panneau',
      mo.bulle[0] && mo.bulle[2] && mo.tait,
      mo.bulle
    );
    ok('ma statue devant le Hall porte mon titre et suit mon allure', mo.statue.every(Boolean) && mo.change, mo.statue);
    ok('laissé, Roc retourne travailler ; pas de second Roc (celui du lot 2)', mo.travail && mo.roc2);
    // ---- la sauvegarde, le bouton DEV
    const sv = await p.evaluate(() => {
      const g = __g();
      g.persist();
      const brut = JSON.parse(localStorage.getItem('ile5-save'));
      return {
        cles: Object.keys(g.save).sort().join(),
        l4: !!brut.l4,
        niv: g.l4Niv(),
        nom: g.l4Nom(),
        cree: brut.l4 && brut.l4.p.cree
      };
    });
    const neuves = sv.cles.split(',').filter(k => !cr.cles.split(',').includes(k));
    ok(
      'la sauvegarde : une seule clé de plus pour ce lot (l4), gardée sur l’appareil',
      neuves.join() === 'l4' && sv.l4 && sv.cree === 1,
      neuves
    );
    await p.reload();
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    await p.waitForTimeout(1200);
    const fin = await p.evaluate(async () => {
      const g = __g(),
        o = {},
        att = ms => new Promise(r => setTimeout(r, ms));
      o.relu = [
        g.l4Cree(),
        g.l4Niv(),
        g.l4Nom(),
        g.l4Titre() && g.l4Titre().n,
        g.l4C('terre').c,
        g.l4Palier('terre').p,
        g.l4El(),
        g.l4Look().coif
      ];
      g.l4Dev('l4:l4');
      await att(500);
      g.batOuvrir('hall');
      const hall = document.querySelector('#batV').textContent;
      g.batOuvrir('mine');
      const mine = document.querySelector('#batV').textContent;
      g.batFermer();
      o.off = [
        g.l4On(),
        !!g.PM.root,
        /Tes héros/.test(hall) && !/chez/.test(hall),
        !/boutique/i.test(mine),
        g.l4Bonus('mine'),
        g.ptDesc('ile').lignes.some(l => l.id === 'l4'),
        !!g.save.l4
      ];
      g.l4Dev('l4:l4');
      await att(900);
      o.on = [g.l4On(), !!g.PM.root, !!g.PM.st, Object.keys(g.PM.act).length];
      g.l4Dev('l4:raz');
      o.raz = [g.l4Cree(), g.l4Niv()];
      return o;
    });
    ok(
      'après rechargement : mon perso, son niveau, son titre, Roc et l’amitié sont là',
      fin.relu[0] &&
        fin.relu[1] === 25 &&
        fin.relu[2] === 'Fred' &&
        fin.relu[3] === 'Rempart du crew' &&
        fin.relu[4] === 6 &&
        fin.relu[5] === 4 &&
        fin.relu[6] === 'feu' &&
        fin.relu[7] === 4,
      fin.relu
    );
    ok(
      'le bouton DEV éteint tout : plus rien à l’écran, le Hall et la Mine d’avant, plus de bonus ; la sauvegarde reste',
      !fin.off[0] && !fin.off[1] && fin.off[2] && fin.off[3] && fin.off[4] === 1 && !fin.off[5] && fin.off[6],
      fin.off
    );
    ok('rallumé : tout revient', fin.on[0] && fin.on[1] && fin.on[2] && fin.on[3] >= 1, fin.on);
    ok('« Remettre le lot 4 à zéro » : plus de perso', !fin.raz[0] && fin.raz[1] === 1, fin.raz);
    ok('île d’essai : aucune erreur', !errs.length, errs.slice(0, 4));
    await ctx.close();
  }
  await b.close();
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  process.exit(rate ? 1 : 0);
})();
