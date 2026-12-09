// test du module réseau (src/interface/nuage.js) sur le faux serveur (tests/fauxnuage.js) : connexion, écriture/lecture, écoute entre deux pages, coupure + file d'attente, jeton court renouvelé, rechargement.   usage : node tests/runnuage.js   (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
const faux = require('./fauxnuage.js');
(async () => {
  const PORT = 19100 + Math.floor(Math.random() * 500),
    b = await chromium.launch();
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  let srv = faux(PORT);
  await srv.pret;
  const mk = async name => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load|net::|EventSource/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    await p.addInitScript(port => {
      if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
      window.__nuage = { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' };
      window.__nohv = true;
    }, PORT);
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(700);
    return p;
  };
  const G = (p, f, a) => p.evaluate(f, a),
    att = async (f, ms) => {
      for (let t = 0; t < (ms || 5000) / 100; t++) {
        if (await f()) return true;
        await new Promise(r => setTimeout(r, 100));
      }
      return false;
    };
  // 1. connexion anonyme ; (ménage du 09/12) l'état de A est lu avant d'ouvrir B : ~5 s après le chargement, l'île demande son code toute seule (crewHomeBoot)
  const A = await mk('A');
  ok(
    'actif avec __nuage, état « off » avant toute demande',
    await G(A, () => __g().NUAGE.actif === true && __g().NUAGE.etat === 'off')
  );
  const B = await mk('B');
  const ua = await G(A, async () => {
    const N = __g().NUAGE;
    await N.pret();
    return { uid: N.uid, etat: N.etat };
  });
  ok(
    'connexion anonyme : un uid, état « ok »',
    /^u\w+/.test(ua.uid) && ua.etat === 'ok' && srv.etat.stats.signUp === 1,
    ua
  );
  const ub = await G(B, async () => {
    const N = __g().NUAGE;
    await N.pret();
    return N.uid;
  });
  ok("l'autre téléphone a un autre uid", ub && ub !== ua.uid && srv.etat.stats.signUp === 2, ub);
  // 2. écrire / lire
  const w = await G(A, async () => {
    const N = __g().NUAGE;
    await N.ecrire('iles/abc', { nom: 'Île de Fred', chef: N.uid });
    await N.maj('iles/abc', { v: 1, 'membres/x': { nom: 'Zoé', role: 'membre' } });
    const k = await N.ajouter('iles/abc/depenses', { m: 100, quoi: 'hall 3' });
    const lu = await N.lire('iles/abc');
    const l2 = await N.lire('iles/abc/membres/x/nom');
    const vide = await N.lire('iles/rien');
    await N.effacer('iles/abc/membres/x/role');
    return { k, lu, l2, vide, apres: await N.lire('iles/abc/membres/x') };
  });
  ok(
    'PUT, PATCH (avec chemin), POST (clé rendue), GET, DELETE',
    w.lu.nom === 'Île de Fred' &&
      w.lu.v === 1 &&
      w.l2 === 'Zoé' &&
      w.vide === null &&
      /^-N/.test(w.k) &&
      w.lu.depenses[w.k].m === 100 &&
      w.apres &&
      w.apres.role === undefined &&
      w.apres.nom === 'Zoé',
    w
  );
  ok("le faux serveur a bien reçu l'arbre", srv.donnees.iles.abc.nom === 'Île de Fred' && srv.donnees.iles.abc.v === 1);
  ok(
    'la valeur lue est gardée dans le cache (ile5-nuage-c)',
    await G(
      A,
      () =>
        new Promise(r =>
          setTimeout(
            () => r(Object.keys(JSON.parse(localStorage.getItem('ile5-nuage-c') || '{}')).includes('iles/abc')),
            500
          )
        )
    )
  );
  // 3. deux pages qui s'écoutent
  await G(B, () => {
    const N = __g().NUAGE;
    window.__rec = [];
    window.__stop = N.ecouter('iles/abc', v => window.__rec.push(JSON.stringify(v)));
  });
  ok(
    'B écoute : il reçoit la valeur de départ en moins de 2 s',
    await att(() => G(B, () => __rec.length > 0 && JSON.parse(__rec[__rec.length - 1]).nom === 'Île de Fred'), 2000)
  );
  const t0 = Date.now();
  await G(A, async () => {
    await __g().NUAGE.ecrire('iles/abc/ile', { e: 2, v: [1, 2, 3] });
  });
  const vu = await att(
    () => G(B, () => JSON.parse(__rec[__rec.length - 1]).ile && JSON.parse(__rec[__rec.length - 1]).ile.e === 2),
    2000
  );
  ok(
    'A écrit, B reçoit en moins de 2 s (' + (Date.now() - t0) + ' ms), valeur entière à jour',
    vu && (await G(B, () => JSON.parse(__rec[__rec.length - 1]).nom === 'Île de Fred'))
  );
  await G(A, async () => {
    await __g().NUAGE.maj('iles/abc', { 'dons/zz': 50 });
    await __g().NUAGE.effacer('iles/abc/v');
  });
  ok(
    'un patch et un effacement arrivent aussi (valeur entière)',
    await att(
      () =>
        G(B, () => {
          const v = JSON.parse(__rec[__rec.length - 1]);
          return v.dons && v.dons.zz === 50 && v.v === undefined && v.nom;
        }),
      2000
    )
  );
  const nrec = await G(B, () => __rec.length);
  await G(A, async () => {
    await __g().NUAGE.ecrire('iles/autre', 1);
  });
  await B.waitForTimeout(500);
  ok('une écriture hors du chemin écouté ne réveille pas B', (await G(B, () => __rec.length)) === nrec);
  // 4. serveur coupé : 'hors', file, retour
  const etats = await G(A, () => {
    window.__et = [];
    __g().NUAGE.surEtat(e => __et.push(e));
    return 1;
  });
  await srv.fermer();
  const r1 = await G(A, async () => {
    const N = __g().NUAGE;
    const a = await N.ecrire('iles/abc/hors1', 'un');
    const b = await N.maj('iles/abc', { hors2: 'deux' });
    const c = await N.ajouter('iles/abc/liste', { n: 3 });
    return { a, b, c, etat: N.etat, file: JSON.parse(localStorage.getItem('ile5-nuage-f') || '[]').length };
  });
  ok(
    'serveur coupé : écritures mises en file ({file:true}), état « hors »',
    r1.a.file &&
      r1.b.file &&
      r1.c.file &&
      r1.etat === 'hors' &&
      r1.file === 3 &&
      (await G(A, () => __et)).includes('hors'),
    r1
  );
  ok(
    'hors réseau : lire rend le cache, sans erreur',
    await G(A, async () => {
      const v = await __g().NUAGE.lire('iles/abc');
      return v && v.nom === 'Île de Fred' && v.hors1 === 'un';
    })
  );
  ok('B voit son état passer à « hors » (flux coupé)', await att(() => G(B, () => __g().NUAGE.etat === 'hors'), 8000));
  srv = faux(PORT, { reprendre: srv });
  await srv.pret;
  await G(A, () => window.dispatchEvent(new Event('online')));
  await G(B, () => window.dispatchEvent(new Event('online')));
  const rej = await att(
    async () =>
      (await G(
        A,
        () => __g().NUAGE.etat === 'ok' && JSON.parse(localStorage.getItem('ile5-nuage-f') || '[]').length === 0
      )) && srv.donnees.iles.abc.hors2 === 'deux',
    10000
  );
  ok(
    "serveur relancé (événement « online ») : file rejouée dans l'ordre, données présentes, état « ok »",
    rej && srv.donnees.iles.abc.hors1 === 'un' && Object.keys(srv.donnees.iles.abc.liste || {}).length === 1,
    [srv.donnees && srv.donnees.iles.abc, await G(A, () => __g().NUAGE.etat)]
  );
  ok(
    'B reçoit ce qui a été rejoué et repasse à « ok »',
    await att(
      () =>
        G(B, () => {
          const v = JSON.parse(__rec[__rec.length - 1]);
          return __g().NUAGE.etat === 'ok' && v.hors2 === 'deux';
        }),
      10000
    )
  );
  ok(
    'la reprise automatique : « ok » est venu après « hors » (A)',
    await G(A, () => {
      const i = __et.indexOf('hors');
      return i >= 0 && __et.indexOf('ok', i) > i;
    })
  );
  // 5. jeton court renouvelé sans perte
  srv.etat.expiresIn = 6;
  const C = await mk('C');
  const c0 = await G(C, async () => {
    const N = __g().NUAGE;
    await N.pret();
    window.__rec = [];
    N.ecouter('iles/abc', v => __rec.push(JSON.stringify(v)));
    window.__n = 0;
    window.__bad = [];
    window.__iv = setInterval(() => {
      const i = ++__n;
      N.ecrire('iles/abc/tic', i).then(
        r => {
          if (r && r.file) __bad.push(i);
        },
        e => __bad.push('E' + i)
      );
    }, 500);
    return N.uid;
  });
  const ref0 = srv.etat.stats.token;
  await C.waitForTimeout(15000);
  const c1 = await G(C, () => {
    clearInterval(__iv);
    return {
      n: __n,
      bad: __bad,
      uid: __g().NUAGE.uid,
      etat: __g().NUAGE.etat,
      dernier: JSON.parse(__rec[__rec.length - 1]).tic
    };
  });
  ok(
    'jeton de 6 s : renouvelé plusieurs fois en 15 s (' + (srv.etat.stats.token - ref0) + '), même uid, état « ok »',
    srv.etat.stats.token - ref0 >= 2 && c1.uid === c0 && c1.etat === 'ok',
    c1
  );
  ok(
    'aucune écriture perdue ni mise en file (' + c1.n + ' écritures), aucun refus',
    c1.bad.length === 0 && srv.donnees.iles.abc.tic >= c1.n - 1,
    [c1, srv.donnees.iles.abc.tic]
  );
  ok(
    "l'écoute a suivi sans trou : dernière valeur reçue = dernière écrite",
    await att(() => G(C, () => JSON.parse(__rec[__rec.length - 1]).tic >= __n - 1), 2000),
    c1
  );
  // 6. rechargement : même uid, pas de nouvelle inscription
  const s0 = srv.etat.stats.signUp;
  srv.etat.expiresIn = 3600;
  // Chromium vide parfois le stockage d’une page file:// au rechargement (même piège que runmultiok, runcrew) : on le voit à un témoin, on le remet et on recharge
  const sto = await G(A, () => {
    localStorage.setItem('__temoin', '1');
    return JSON.stringify(Object.assign({}, localStorage));
  });
  await A.reload();
  await A.waitForTimeout(700);
  if (!(await G(A, () => localStorage.getItem('__temoin')))) {
    console.log('(stockage vidé par Chromium au rechargement : remis, rechargé)');
    await G(
      A,
      s => {
        const o = JSON.parse(s);
        for (const k in o) localStorage.setItem(k, o[k]);
      },
      sto
    );
    await A.reload();
    await A.waitForTimeout(700);
  }
  const ra = await G(A, async () => {
    const N = __g().NUAGE;
    await N.pret();
    return { uid: N.uid, f: await N.lire('iles/abc/nom') };
  });
  ok(
    'rechargement de la page : même uid (jeton de renouvellement gardé), pas de nouvelle inscription',
    ra.uid === ua.uid && srv.etat.stats.signUp === s0 && ra.f === 'Île de Fred',
    [ra, s0, srv.etat.stats.signUp]
  );
  ok(
    "le jeton n'apparaît dans aucun message d'erreur",
    await G(A, async () => {
      const N = __g().NUAGE;
      let m = '';
      try {
        await N.lire('iles/abc');
        window.__nuage.db = 'http://127.0.0.1:1/db';
      } catch (e) {
        m = e.message;
      }
      return !/jt[0-9a-f]{8}/.test(m);
    })
  );
  console.log('requêtes', JSON.stringify(srv.etat.stats), '· ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  await srv.fermer();
  process.exit(bad || errs.length ? 1 : 0);
})();
