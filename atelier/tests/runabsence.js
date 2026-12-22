// test du journal du crew et de la fenêtre « Pendant ton absence » (absence, V17.3, chantier J ; docs/ABSENCE-CONTRAT.md). Trois téléphones simulés sur le faux serveur (tests/fauxnuage.js, comme runcrew) :
// Alice (chef) a son île ; Bob (adjoint) bâtit, améliore, cotise ; Éva rejoint (et visite) ; Alice revient (page rechargée) : les bonnes lignes (regroupées, plus récentes d'abord, 5 au plus, « + N autres »),
// rien la deuxième fois, rien s'il ne s'est rien passé, rien sur une île où l'on est seul, rien au-dessus d'un panneau (elle attend), les lignes de ses propres actes absentes ; une récolte prête : toucher la ligne récupère ;
// hors réseau : seulement les récoltes ; retour au premier plan ; élagage à 7 jours.
// usage : ./mktest.sh puis node tests/runabsence.js   (≈ 2 min ; SHOT=1 : capture dans shots/absence-test.png)
require('./en-http.js'); // le stockage tient au rechargement
const { chromium } = require('playwright');
const path = require('path');
const faux = require('./fauxnuage.js');
(async () => {
  const PORT = 19900 + Math.floor(Math.random() * 90),
    srv = faux(PORT),
    b = await chromium.launch(),
    errs = [];
  await srv.pret;
  let bad = 0,
    n = 0;
  const ok = (nom, c, d) => {
    n++;
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const mk = async (name, ctx0) => {
    const ctx = ctx0 || (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }));
    await ctx.addInitScript(
      ([port, nm]) => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
        if (!localStorage.getItem('ile5-nom')) localStorage.setItem('ile5-nom', nm);
        window.__nuage = { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' };
        window.__nohv = true; // on ne ramasse pas en passant : seules les lignes de la fenêtre récupèrent
        window.__autoPanel = false;
        window.__noabs = false; // les pages de test n'ont pas la fenêtre par défaut
      },
      [PORT, name]
    );
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load|net::|EventSource/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(800);
    p.ctx = ctx;
    p.nom = name;
    return p;
  };
  const G = (p, f, a) => p.evaluate(f, a),
    att = async (f, ms) => {
      for (let t = 0; t < (ms || 8000) / 150; t++) {
        let r = false;
        try {
          r = await f();
        } catch (_) {}
        if (r) return true;
        await new Promise(r => setTimeout(r, 150));
      }
      return false;
    },
    pause = ms => new Promise(r => setTimeout(r, ms)),
    st = p =>
      G(p, () => {
        const g = __g();
        return {
          on: g.CREW.on,
          home: g.CREW.home,
          role: g.CREW.role,
          code: g.CREW.code,
          caisse: g.CREW.caisse,
          nm: Object.keys(g.CREW.membres).length,
          gold: g.save.gold,
          mon: g.save.monCrew,
          uid: g.NUAGE.uid
        };
      }),
    recharge = async p => {
      await G(p, () => __g().persist());
      const dump = await G(p, () => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
      await p.reload();
      await p.waitForTimeout(800);
      if (!(await G(p, () => !!localStorage.getItem('ile5-nuage')))) {
        await G(p, d => Object.entries(JSON.parse(d)).forEach(([k, v]) => localStorage.setItem(k, v)), dump);
        await p.reload();
        await p.waitForTimeout(800);
      }
    },
    // la fenêtre : ouverte ? lignes, titre, « depuis », « + N autres », marques
    ouvert = p => G(p, () => !document.getElementById('absV').hidden),
    fen = p =>
      G(p, () => {
        const e = document.getElementById('absV');
        return {
          vu: !e.hidden,
          titre: (e.querySelector('.pm-titre') || {}).textContent || '',
          depuis: (e.querySelector('.pm-ver') || {}).textContent || '',
          lignes: [...e.querySelectorAll('.ab-l')].map(l => ({
            t: (l.querySelector('.ab-ph') || {}).textContent || '',
            q: (l.querySelector('small') || {}).textContent || '',
            gras: [...l.querySelectorAll('.ab-tx b')].map(x => x.textContent),
            mk: [...l.querySelectorAll('.mk-p')].map(x => x.dataset.mk),
            img: !!l.querySelector('.ab-im')
          })),
          plus: (e.querySelector('.ab-plus') || {}).textContent || '',
          ok: !!e.querySelector('[data-a=jouer]')
        };
      }),
    journal = (p, code) => G(p, c => __g().NUAGE.lire('iles/' + c + '/journal'), code),
    quoi = async (p, code) => Object.values((await journal(p, code)) || {}).map(e => e.quoi);
  // l'appli passe en arrière-plan / revient au premier plan (visibilitychange)
  const vis = (p, v) =>
    G(
      p,
      v => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
        document.dispatchEvent(new Event('visibilitychange'));
      },
      v
    );
  // une pose comme le doigt (V18.1 : l'Atelier des bâtisseurs, la vue du ciel, ✓) : le journal est écrit par ce chemin
  const pose = (p, k) =>
    G(
      p,
      k => {
        const g = __g();
        g.save.az = Math.max(g.save.az || 0, 50000); // un décor se paie en Alzium
        for (let x = 36; x > -40; x -= 4)
          for (let z = 48; z > 20; z -= 4)
            if (!g.vilWhy(k, x, z)) {
              const n0 = g.save.vil.length;
              g.atelDecor(k);
              g.CIEL.x = x;
              g.CIEL.z = z;
              g.CIEL.ry = 0;
              g.cielOk();
              if (g.CIEL.on) g.cielSortir();
              return (
                g.save.vil.length === n0 + 1 || [
                  'échec',
                  g.CIEL.why,
                  x,
                  z,
                  g.save.gold,
                  g.save.az,
                  g.CREW.role,
                  g.CREW.on,
                  g.CREW.home
                ]
              );
            }
        return false;
      },
      k
    );
  const A = await mk('Alice'),
    Bp = await mk('Bob'),
    E = await mk('Eva');
  // ---------- Alice seule : pas de journal ----------
  ok('Alice a un code', await att(async () => (await st(A)).mon, 15000), await st(A));
  await att(async () => (await st(A)).home, 5000);
  const code = (await st(A)).mon;
  await G(A, () => {
    const g = __g();
    g.save.gold = 50000;
    // (qualité) depuis la V18.1, une île neuve n'a pas d'Arsenal : Alice en pose un (Bob l'améliore plus bas)
    if (!g.save.vil.some(B => B.t === 'armes')) {
      const d0 = g.save.dev;
      g.save.dev = true;
      g.vilPlace('armes', ...g.planPlace('armes'));
      g.save.dev = d0;
    }
    g.persist();
  });
  const pz = await pose(A, 'caisses');
  ok('Alice seule pose des caisses', pz === true, pz);
  await pause(600);
  ok('seule, rien n’est écrit dans le journal (personne ne le lirait)', !(await journal(A, code)));
  ok(
    'seule, la fenêtre ne s’ouvre pas (rien de neuf)',
    // (ménage du 09/12) une île neuve a des récoltes prêtes (éclats du Hall, Carrière, coffre du jour) : déjà là au tout premier chargement, elles ne sont pas « manquées » ; seul le journal compte ici
    !(await ouvert(A)) &&
      !(await G(
        A,
        () =>
          __g()
            .absCalc(__g().absSource(), false, false)
            .rows.filter(r => !r.tel).length
      ))
  );
  // ---------- Bob rejoint (et visite), Alice le nomme adjoint ----------
  // (crew céleste) une île commence seule : Alice en fait d'abord un crew céleste, sinon personne ne la rejoint
  await G(A, () => __g().crewDevenir('Crew de Alice'));
  await att(async () => await G(A, () => __g().crewCelChez()), 4000);
  await att(async () => (await st(Bp)).mon, 15000);
  await G(Bp, c => __g().crewRejoindre(c), code);
  ok('Bob rejoint', await att(async () => (await st(Bp)).on));
  await att(async () => (await st(A)).nm === 2);
  await G(A, u => __g().crewRole(u, 'adjoint'), (await st(Bp)).uid);
  ok('Bob est adjoint', await att(async () => (await st(Bp)).role === 'adjoint'));
  ok(
    'le journal a « rejoint » et « visite » de Bob (rejoindre mène sur l’île) et « adjoint » d’Alice, avec nom, héros, heure',
    await att(async () => {
      const q = await quoi(A, code);
      return q.includes('rejoint') && q.includes('visite') && q.includes('adjoint');
    }),
    await journal(A, code)
  );
  {
    const J = Object.values(await journal(A, code)),
      r = J.find(e => e.quoi === 'rejoint');
    ok(
      'une ligne : qui (uid), nom, quoi, t (récent) ; rien d’autre que des petits champs',
      r &&
        r.qui === (await st(Bp)).uid &&
        r.nom === 'Bob' &&
        Math.abs(Date.now() - r.t) < 60000 &&
        Object.keys(r).length <= 6,
      r
    );
  }
  // une seconde visite de Bob (retour chez lui, puis sur l’île d’Alice) : pas de nouvelle ligne avant 3 heures
  const nVis = (await quoi(A, code)).filter(q => q === 'visite').length;
  await G(Bp, () => __g().crewRetour('retour'));
  await pause(300);
  await G(Bp, c => __g().crewAller(c), code);
  await att(async () => (await st(Bp)).on);
  await pause(800);
  ok(
    'une visite de plus dans les 3 heures n’écrit rien de plus',
    (await quoi(A, code)).filter(q => q === 'visite').length === nVis
  );
  // ---------- Alice voyait Bob arriver en direct (rien de manqué) ; puis elle « part » : l'appli passe en arrière-plan ----------
  await pause(1500);
  await G(A, () => {
    __g().persist();
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await pause(500);
  // pendant ce temps, Alice (à la maison, appli cachée : une autre fenêtre du test) a fait elle-même quelque chose : ses lignes ne doivent pas apparaître
  await G(A, () => __g().lobTool('marteau'));
  ok('Alice pose des caisses chez elle (à deux)', await pose(A, 'caisses'));
  await G(A, () => __g().crewCotiser(100));
  await pause(500);
  // Bob : améliore le Hall puis l’Arsenal, cotise trois fois, pose deux caisses
  await G(Bp, () => {
    __g().save.gold = 200000;
    __g().save.az = __g().save.mb = 200000; // (ressources) améliorer coûte aussi de l'Alzium et du Marbrufle
    __g().persist();
  });
  const bobFait = async (nom, f) => {
    await G(Bp, f);
    await pause(60);
  };
  await bobFait('hall', () => {
    const g = __g();
    g.upFaire(g.save.vil.find(B => B.t === 'hall'));
    g.chanToutFinir(); // (ressources) le chantier finit tout de suite : le journal le dit à ce moment-là
  });
  await bobFait('armes', () => {
    const g = __g();
    g.upFaire(g.save.vil.find(B => B.t === 'armes'));
    g.chanToutFinir();
  });
  for (let i = 0; i < 3; i++) await bobFait('don', () => __g().crewCotiser(500));
  ok('Bob pose deux caisses', (await pose(Bp, 'caisses')) && (await pose(Bp, 'caisses')));
  const q1 = await att(async () => (await quoi(A, code)).filter(q => q === 'amel').length === 2, 6000);
  ok(
    'le journal a deux « amel » (Hall, Arsenal), trois « don » de Bob, deux « bati »',
    q1 &&
      (await att(async () => {
        const q = await quoi(A, code);
        return q.filter(x => x === 'don').length === 4 && q.filter(x => x === 'bati').length === 3;
      })),
    await quoi(A, code)
  );
  {
    const J = Object.values(await journal(A, code)),
      am = J.filter(e => e.quoi === 'amel').map(e => [e.k, e.l]),
      d = J.filter(e => e.quoi === 'don' && e.nom === 'Bob').map(e => e.n);
    ok(
      'une amélioration dit le bâtiment et le niveau ; un don dit l’or',
      JSON.stringify(am.sort()) ===
        JSON.stringify([
          ['armes', 2],
          ['hall', 2]
        ]) && d.join() === '500,500,500',
      [am, d]
    );
  }
  // Éva rejoint (la visite part avec) un peu après
  await att(async () => (await st(E)).mon, 15000);
  await G(E, c => __g().crewRejoindre(c), code);
  ok('Éva rejoint', await att(async () => (await st(E)).on));
  await att(
    async () =>
      (await quoi(A, code)).includes('rejoint') && (await quoi(A, code)).filter(q => q === 'rejoint').length === 2
  );
  // ---------- Alice revient : page rechargée ----------
  await recharge(A);
  ok('Alice revient : la fenêtre s’ouvre toute seule', await att(async () => await ouvert(A), 12000));
  let f = await fen(A);
  console.log(JSON.stringify(f));
  if (process.env.SHOT) await A.screenshot({ path: 'shots/absence-test.png' });
  ok(
    'titre « Pendant ton absence », « depuis … », bouton OK, 5 lignes au plus et « + 1 autre » (Bob arrivé en direct n’est pas rejoué)',
    f.titre === 'Pendant ton absence' &&
      /^depuis /.test(f.depuis) &&
      f.ok &&
      f.lignes.length === 5 &&
      f.plus === '+ 1 autre',
    f
  );
  ok(
    'les plus récentes d’abord (la visite d’Éva puis son arrivée, les caisses de Bob, ses dons…)',
    /Eva a visité ton île/.test(f.lignes[0].t) &&
      /Eva a rejoint ton crew/.test(f.lignes[1].t) &&
      /Bob a posé 2 décors/.test(f.lignes[2].t) &&
      /Bob a mis 1 500 or dans la caisse, en 3 fois/.test(f.lignes[3].t) &&
      /Bob a amélioré l’Arsenal au niveau 2/.test(f.lignes[4].t),
    f.lignes.map(l => l.t)
  );
  ok(
    'les noms et les nombres en gras, la marque à droite (NEW, +, ↑)',
    f.lignes[0].gras.includes('Eva') &&
      f.lignes[3].gras.join('|') === 'Bob|1 500 or' &&
      f.lignes[4].gras.join('|') === 'Bob|Arsenal|2' &&
      f.lignes[0].mk[0] === 'new' &&
      f.lignes[3].mk[0] === 'don' &&
      f.lignes[4].mk[0] === 'up',
    f.lignes
  );
  ok(
    'chaque ligne a son heure en mots et une image à gauche',
    f.lignes.every(l => /^(à l’instant|il y a \d+ (min|h|j))$/.test(l.q) && l.img),
    f.lignes
  );
  ok('aucune ligne des actes d’Alice elle-même', !f.lignes.some(l => /Alice/.test(l.t)), f.lignes);
  // OK ferme ; marque posée (gardée dans la sauvegarde)
  await G(A, () => document.querySelector('#absV [data-a=jouer]').click());
  ok('OK ferme la fenêtre', !(await ouvert(A)));
  await recharge(A);
  await pause(4000);
  ok('page rechargée : rien la deuxième fois', !(await ouvert(A)));
  ok(
    'save.abs garde la marque de l’île (un pas par île) et la dernière activité',
    await G(
      A,
      c => {
        const a = JSON.parse(localStorage.getItem('ile5-save')).abs;
        return !!a && typeof a.j[c] === 'number' && a.j[c] > 0;
      },
      code
    ),
    await G(A, () => JSON.parse(localStorage.getItem('ile5-save')).abs)
  );
  // ---------- ✕ ferme aussi ; du neuf : une seule ligne ; retour au premier plan ----------
  await vis(A, 'hidden');
  await G(Bp, () => __g().crewCotiser(100));
  await att(async () => (await quoi(A, code)).filter(q => q === 'don').length === 5);
  await pause(500);
  await vis(A, 'visible');
  ok('retour au premier plan avec du neuf : la fenêtre s’ouvre', await att(async () => await ouvert(A), 8000));
  f = await fen(A);
  ok(
    'une seule ligne, sans « + N autres » : Bob, 100 or, une fois',
    f.lignes.length === 1 &&
      /Bob a mis 100 or dans la caisse/.test(f.lignes[0].t) &&
      !/en \d+ fois/.test(f.lignes[0].t) &&
      f.plus === '',
    f
  );
  await G(A, () => document.querySelector('#absV [data-a=close]').click());
  ok('✕ ferme', !(await ouvert(A)));
  await vis(A, 'hidden');
  await pause(200);
  await vis(A, 'visible');
  await pause(4500);
  ok('retour au premier plan sans rien de neuf : rien', !(await ouvert(A)));
  // ---------- rien au-dessus d'un panneau : elle attend que l'île soit libre ----------
  await vis(A, 'hidden');
  await G(Bp, () => __g().crewCotiser(100));
  await att(async () => (await quoi(A, code)).filter(q => q === 'don').length === 6);
  await pause(500);
  await G(A, () => __g().crewOpen()); // un panneau ouvert
  await vis(A, 'visible');
  await pause(5000);
  ok(
    'un panneau est ouvert : la fenêtre n’apparaît pas (elle attend)',
    !(await ouvert(A)) && (await G(A, () => __g().ABS.pend))
  );
  await G(A, () => (document.getElementById('crewV').hidden = true));
  const o3 = await att(async () => await ouvert(A), 5000);
  ok(
    'le panneau fermé : elle s’ouvre',
    o3,
    await G(A, () => ({
      pend: __g().ABS.pend,
      lit: __g().ABS.lit,
      jr: JSON.stringify(__g().ABS.jr),
      ov: __g().lobOv(),
      etat: __g().NUAGE.etat,
      min: __g().ABS.min - performance.now(),
      max: __g().ABS.max - performance.now()
    }))
  );
  await G(A, () => document.querySelector('#absV [data-a=jouer]').click());
  // ---------- une récolte prête : la fenêtre la montre, toucher la ligne récupère ----------
  await vis(A, 'hidden'); // absente : la récolte devient prête pendant qu'elle n'est pas là
  await G(A, () => (__g().ABS.pend = true)); // (le rechargement du test fait passer la page en arrière-plan une dernière fois : sa photo ne doit pas voir ce qui devient prêt après)
  await G(A, () => {
    const g = __g();
    if (!g.save.vil.some(B => B.t === 'mine')) {
      const d0 = g.save.dev;
      g.save.dev = true; // la Mine (niveau 2 de l'île) est posée sans payer ni écrire dans le journal : ce n'est pas le sujet
      const pl = g.PLOTS.find(q => !g.vilWhy('mine', q.x, q.z));
      if (pl) g.vilPlace('mine', pl.x, pl.z, -pl.a);
      g.save.dev = d0;
    }
    g.save.hv.t = Date.now();
    for (const k in g.HV) g.save.hv.s[k] = 0;
    g.save.hv.s.mine = 200;
    g.persist();
  });
  const or0 = (await st(A)).gold;
  await recharge(A);
  const o4 = await att(async () => await ouvert(A), 12000);
  ok(
    'une récolte prête : la fenêtre s’ouvre',
    o4,
    await G(A, () => ({
      pc: __g()
        .pastCalc()
        .map(p => p.sig),
      p: JSON.stringify(__g().save.abs),
      s: __g().save.hv.s.mine,
      mine: __g().save.vil.filter(B => B.t === 'mine').length,
      pend: __g().ABS.pend,
      jr: !!__g().ABS.jr,
      lit: __g().ABS.lit,
      t1: __g().ABS.t1,
      dep: __g().ABS.dep,
      prem: __g().ABS.premier,
      etat: __g().NUAGE.etat,
      ov: __g().lobOv()
    }))
  );
  f = await fen(A);
  ok(
    '« Ta mine a récolté … or : à récupérer » avec la marque ✓',
    f.lignes.length === 1 &&
      /Ta mine a récolté \d+ or : à récupérer/.test(f.lignes[0].t) &&
      f.lignes[0].mk[0] === 'rec',
    f
  );
  await G(A, () => document.querySelector('#absV .ab-l').click());
  ok(
    'toucher la ligne récupère tout de suite : l’or monte, la ligne est marquée « récupéré »',
    (await att(async () => (await st(A)).gold > or0, 3000)) &&
      (await G(A, () => /récupéré/.test(document.querySelector('#absV .ab-l small').textContent))),
    [or0, (await st(A)).gold]
  );
  await G(A, () => document.querySelector('#absV [data-a=jouer]').click());
  await recharge(A);
  await pause(4000);
  ok('récupérée : plus rien au rechargement', !(await ouvert(A)));
  // une récolte non récupérée n'est montrée qu'une fois
  await vis(A, 'hidden');
  await G(A, () => (__g().ABS.pend = true));
  await G(A, () => {
    __g().save.hv.s.mine = 150;
    __g().persist();
  });
  await recharge(A);
  const ov2 = await att(async () => await ouvert(A), 12000);
  ok(
    'une nouvelle récolte prête : la fenêtre',
    ov2,
    await G(A, () => ({
      pc: __g()
        .pastCalc()
        .map(p => p.sig),
      p: JSON.stringify(__g().save.abs),
      s: __g().save.hv.s.mine,
      pend: __g().ABS.pend,
      ov: __g().lobOv(),
      src: String(__g().absSource() && __g().absSource().code),
      etat: __g().NUAGE.etat,
      vis: [...document.querySelectorAll('.veil')].filter(v => !v.hidden).map(v => v.id)
    }))
  );
  await G(A, () => document.querySelector('#absV [data-a=jouer]').click());
  await recharge(A);
  await pause(4000);
  ok('pas récupérée mais déjà montrée : pas de deuxième fenêtre', !(await ouvert(A)));
  // ---------- hors réseau : seulement ce que le téléphone sait ----------
  await vis(A, 'hidden');
  await G(Bp, () => __g().crewCotiser(100));
  await att(async () => (await quoi(A, code)).filter(q => q === 'don').length === 7);
  await pause(500);
  await G(A, () => (__g().ABS.pend = true));
  await G(A, () => {
    // (ménage du 09/12) une île neuve n'a plus de Marchand (V18.1) : l'affûtage de l'Arsenal (posé par Alice au début) est prêt
    const g = __g();
    if (g.save.prep) delete g.save.prep.aff;
    g.save.hv.s.armes = 1;
    g.persist();
  });
  await A.ctx.setOffline(true);
  await recharge(A);
  ok('hors réseau : la fenêtre s’ouvre avec ce que le téléphone sait', await att(async () => await ouvert(A), 14000));
  f = await fen(A);
  ok(
    'hors réseau : seulement la récolte (ni Bob, ni caisse)',
    f.lignes.length >= 1 && f.lignes.every(l => !/Bob|caisse/.test(l.t)),
    f
  );
  await G(A, () => document.querySelector('#absV [data-a=jouer]').click());
  await A.ctx.setOffline(false);
  // le réseau revient, l'appli repasse au premier plan : la ligne de Bob (jamais montrée) arrive
  await vis(A, 'hidden');
  await pause(300);
  await vis(A, 'visible');
  ok(
    'le réseau est revenu : la ligne de Bob, qu’on n’avait pas pu lire, arrive',
    await att(async () => await ouvert(A), 20000)
  );
  f = await fen(A);
  ok(
    '… et elle dit Bob et la caisse',
    f.lignes.some(l => /Bob a mis 100 or dans la caisse/.test(l.t)),
    f
  );
  await G(A, () => document.querySelector('#absV [data-a=jouer]').click());
  // ---------- élagage : au-delà de 7 jours, le chef efface (une fois par chargement) ----------
  await G(
    A,
    c => {
      const N = __g().NUAGE;
      return Promise.all([
        N.ajouter('iles/' + c + '/journal', { qui: 'x', nom: 'Vieux', quoi: 'don', t: Date.now() - 8 * 864e5, n: 5 }),
        N.ajouter('iles/' + c + '/journal', { qui: 'x', nom: 'Récent', quoi: 'don', t: Date.now() - 6 * 864e5, n: 5 })
      ]);
    },
    code
  );
  await recharge(A);
  {
    const gone = await att(async () => {
      const J = Object.values((await journal(Bp, code)) || {});
      return !J.some(e => e.nom === 'Vieux') && J.some(e => e.nom === 'Récent');
    }, 10000);
    await pause(500);
    const jEl = await G(A, () => __g().CR.jEl);
    ok('le journal de plus de 7 jours est effacé, le récent reste', gone, await journal(Bp, code));
    ok('… une seule fois par chargement (le chef efface, CR.jEl)', jEl === true, jEl);
  }
  // ---------- exclure et quitter : écrits dans le journal ----------
  await G(A, u => __g().crewExclure(u), (await st(E)).uid);
  ok(
    'exclure écrit « parti » (avec la cible)',
    await att(
      async () =>
        Object.values((await journal(Bp, code)) || {}).some(e => e.quoi === 'parti' && e.cn === 'Eva' && e.x === 1),
      5000
    )
  );
  await G(Bp, c => __g().crewQuitter(c), code);
  ok(
    'quitter écrit « parti » de Bob',
    await att(
      async () =>
        Object.values((await journal(A, code)) || {}).some(e => e.quoi === 'parti' && e.nom === 'Bob' && !e.x),
      5000
    )
  );
  ok('aucune erreur de page', errs.length === 0, errs);
  console.log(bad ? bad + ' RATÉ sur ' + n : 'tout est ok (' + n + ')');
  await b.close();
  srv.fermer();
  process.exit(bad ? 1 : 0);
})();
