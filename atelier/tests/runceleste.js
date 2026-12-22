// test du crew céleste (agent « réseau », commande claude/prompt-crew-celeste.md, contrats docs/CREW-CELESTE-CONTRAT.md et docs/CREW-CONTRAT.md) : des téléphones simulés sur le faux serveur
// (tests/fauxnuage.js) et le faux relais (tests/mqbroker.js), avec le sélecteur d'île allumé (window.__nosel = false) :
//  1. le sélecteur à l'ouverture, ses cartes (rôle, évolution, qui est dessus, caisse, « Depuis »), « Y aller » ; 2. l'encart de l'île le rouvre ;
//  3. plus de mot de salon : deux joueurs sur la même île se voient (salon crew-<code>) et le bouton « Rejoindre » d'une partie apparaît ;
//  4. île fermée : « Venir en invité » refusé ; ouverte : l'invité entre, ne bâtit pas, ne voit pas la caisse, garde l'île dans son sélecteur (INVITÉ), aussi après un rechargement ; fermer l'île le renvoie chez lui ;
//  5. une île seule ne se rejoint pas ; « Devenir un crew céleste » (le nom) ; le membre rejoint ; « Revenir en île seule » renvoie les membres et rend la caisse au prorata des dons ;
//  9. une île d'avant s'ouvre sans rien perdre (crew céleste à 2 membres, son nom gardé ; la Maison d'un membre : son or rendu une fois, plus posée).
// usage : node tests/runceleste.js   (≈ 30 s ; 2 min au plus)   SHOT=1 : captures dans shots/celeste-*.png (pages avec le dessin, plus lentes)
require('./en-http.js'); // le stockage tient au rechargement
const { chromium } = require('playwright');
const path = require('path');
const faux = require('./fauxnuage.js');
const broker = require('./mqbroker.js');
(async () => {
  const PORT = 19300 + Math.floor(Math.random() * 200),
    MQ = 18700 + Math.floor(Math.random() * 100),
    srv = faux(PORT, process.env.REGLES ? { regles: require('../docs/firebase-regles.json') } : undefined), // REGLES=1 : avec les règles du serveur à coller dans Firebase
    B = await broker.start(MQ),
    b = await chromium.launch(),
    errs = [];
  await srv.pret;
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 600)));
  };
  const mk = async (name, ctx0) => {
    const ctx = ctx0 || (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }));
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load|net::|EventSource/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    await p.addInitScript(
      ([port, mq, nm]) => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
        if (!localStorage.getItem('ile5-nom')) localStorage.setItem('ile5-nom', nm);
        window.__nuage = { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' };
        window.__mq = ['ws://127.0.0.1:' + mq + '/mqtt'];
        window.__nosel = false; // le sélecteur d'île s'ouvre comme sur le téléphone
        window.__nohv = true;
      },
      [PORT, MQ, name]
    );
    await p.goto('file://' + path.resolve(process.env.SHOT ? 'construit/test3d.html' : 'construit/test.html')); // les captures : avec le dessin (les petites vues des îles)
    await p.waitForTimeout(700);
    p.ctx = ctx;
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
    shot = (p, n) => (process.env.SHOT ? p.screenshot({ path: 'shots/celeste-' + n + '.png' }) : null),
    sel = p =>
      G(p, () => {
        const el = document.getElementById('selV');
        return {
          vis: !el.hidden,
          cartes: [...el.querySelectorAll('.sel-carte:not(.sel-plus):not(.sel-dev)')].map(c => ({
            k: c.dataset.k,
            txt: c.innerText.replace(/\s+/g, ' ')
          })),
          plus: !!el.querySelector('.sel-plus'),
          msg: (el.querySelector('.sel-msg') || {}).textContent || '',
          haut: (el.querySelector('.sel-haut') || {}).textContent || ''
        };
      }),
    clic = (p, s) =>
      G(
        p,
        s => {
          const e = document.querySelector('#selV ' + s);
          if (!e) return false;
          e.click();
          return true;
        },
        s
      ),
    st = p =>
      G(p, () => {
        const g = __g(),
          ls = JSON.parse(localStorage.getItem('ile5-save') || '{}');
        return {
          on: g.CREW.on,
          home: g.CREW.home,
          role: g.CREW.role,
          code: g.CREW.code,
          caisse: g.CREW.caisse,
          vis: g.VISIT.on,
          mon: g.save.monCrew,
          uid: g.NUAGE.uid,
          gold: g.save.gold || 0,
          az: g.save.az || 0,
          mb: g.save.mb || 0,
          crews: (g.save.crews || []).map(c => c.c),
          invites: (g.save.invites || []).map(c => c.c),
          lsInv: (ls.invites || []).map(c => c.c),
          salon: g.net.room ? g.net.room.code : '',
          n: Object.keys(g.CREW.membres).length,
          av: Object.keys(g.LN.av).length,
          etages: g.palaisEtages().map(e => e.nom + (e.chef ? '*' : '') + (e.moi ? '!' : ''))
        };
      }),
    toast = p => G(p, () => document.getElementById('toast').textContent),
    // un vrai toucher (le menu de la carte écoute les doigts)
    tape = async (p, s) => {
      const r = await G(
        p,
        s => {
          const e = document.querySelector(s);
          if (!e) return null;
          const q = e.getBoundingClientRect();
          return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
        },
        s
      );
      if (r) await p.touchscreen.tap(r.x, r.y);
      return !!r;
    },
    encart = p => G(p, () => document.querySelector('#encart').innerText.replace(/\s+/g, ' ')),
    lire = (p, c) => G(p, c => __g().NUAGE.lire(c), c),
    fermerSel = async p => {
      if ((await sel(p)).vis) await clic(p, '[data-a="go:moi"]');
    };
  // ---------- 1. à l'ouverture de l'appli : le sélecteur ----------
  const A = await mk('Alice'),
    Bp = await mk('Bob'),
    C = await mk('Cleo');
  {
    const s = await sel(A);
    ok(
      '1. à l’ouverture, le sélecteur « Sur quelle île tu vas ? » : sa carte (MON ÎLE · SEULE, son nom, l’évolution), « + Une autre île », son nom en haut à droite',
      s.vis &&
        /Sur quelle île tu vas/.test(s.haut) &&
        /Alice · changer mon nom/.test(s.haut) &&
        s.cartes.length === 1 &&
        /MON ÎLE · SEULE/.test(s.cartes[0].txt) &&
        /Île de Alice/.test(s.cartes[0].txt) &&
        /Évolution 1/.test(s.cartes[0].txt) &&
        /Y aller/.test(s.cartes[0].txt) &&
        s.plus,
      s
    );
    ok('pendant le sélecteur, l’île attend (un panneau est ouvert : lobOv)', await G(A, () => __g().lobOv()));
  }
  for (const p of [A, Bp, C]) await fermerSel(p);
  await G(A, () => {
    __g().save.gold = 5000;
    __g().persist();
  });
  ok(
    '« Y aller » sur sa carte : le sélecteur se ferme, on est chez soi',
    !(await sel(A)).vis && !(await st(A)).vis && !(await G(A, () => __g().lobOv()))
  );
  // changer son nom depuis le sélecteur
  await G(A, () => __g().selOuvrir({ enJeu: true }));
  await clic(A, '[data-a="nom"]');
  await G(A, () => {
    const i = document.getElementById('selNom');
    i.value = 'Alice<b>';
    document.querySelector('#selV [data-a="nomok"]').click();
  });
  ok(
    'le nom se change dans le sélecteur (nettoyé) ; plus dans la page Multi',
    (await G(A, () => __g().LN.nm)) === 'Aliceb' &&
      /Aliceb · changer mon nom/.test((await sel(A)).haut) &&
      (await G(A, () => localStorage.getItem('ile5-nom'))) === 'Aliceb'
  );
  await G(A, () => {
    const g = __g();
    g.LN.nm = 'Alice';
    localStorage.setItem('ile5-nom', 'Alice');
    g.crewNomMaj();
  });
  await clic(A, '[data-a="x"]');
  // les codes arrivent (≈ 5 s après le chargement)
  ok(
    'Alice, Bob et Cléo ont le code de leur île (île seule, fermée aux invités)',
    await att(async () => (await st(A)).mon && (await st(Bp)).mon && (await st(C)).mon, 16000),
    [await st(A), await st(Bp)]
  );
  const code = (await st(A)).mon;
  await att(async () => (await st(A)).home, 5000);
  {
    const v = await lire(A, 'iles/' + code);
    ok(
      'sur le serveur : celeste 0, ouverte false, « Île de Alice », elle seule',
      v && v.celeste === 0 && v.ouverte === false && v.nom === 'Île de Alice' && Object.keys(v.membres).length === 1,
      v
    );
  }
  // ---------- 5. une île seule ne se rejoint pas ----------
  await G(Bp, () => __g().selOuvrir({ enJeu: true }));
  await G(
    Bp,
    c => {
      const i = document.getElementById('selCode');
      i.focus();
      i.value = c;
    },
    code
  );
  await clic(Bp, '[data-a="rejoindre"]');
  await att(async () => /crew céleste/.test((await sel(Bp)).msg), 4000);
  ok(
    '5. Bob tape le code d’Alice, « Rejoindre le crew » : refusé, son île est seule',
    /n'est pas un crew céleste/.test((await sel(Bp)).msg) && !(await st(Bp)).on,
    await sel(Bp)
  );
  // ---------- 4. île fermée : l'invité est refusé ----------
  await G(
    Bp,
    c => {
      const i = document.getElementById('selCode');
      i.focus();
      i.value = c;
    },
    code
  );
  await clic(Bp, '[data-a="invite"]');
  await att(async () => /fermée aux invités/.test((await sel(Bp)).msg), 4000);
  ok(
    '4. île fermée : « Venir en invité » répond « Cette île est fermée aux invités »',
    /Cette île est fermée aux invités/.test((await sel(Bp)).msg) &&
      !(await st(Bp)).on &&
      !(await st(Bp)).invites.length,
    await sel(Bp)
  );
  await clic(Bp, '[data-a="x"]');
  // Alice ouvre son île (l'interrupteur de sa carte)
  await G(A, () => __g().selOuvrir({ enJeu: true }));
  await clic(A, '[data-a="ouvre"]');
  ok(
    'Alice ouvre son île aux invités (l’interrupteur de sa carte) : le serveur le sait, son salon devient celui de l’île',
    (await att(async () => (await lire(A, 'iles/' + code + '/ouverte')) === true, 4000)) &&
      (await att(async () => (await st(A)).salon === 'crew-' + code.toLowerCase(), 4000)) &&
      (await G(A, () => document.querySelector('#selV .sel-tog').classList.contains('on'))),
    await st(A)
  );
  await shot(A, 'ile-seule-ouverte');
  await clic(A, '[data-a="x"]');
  // Cléo vient en invité
  await G(C, () => __g().selOuvrir({ enJeu: true }));
  await G(
    C,
    c => {
      const i = document.getElementById('selCode');
      i.focus();
      i.value = c;
    },
    code
  );
  await clic(C, '[data-a="invite"]');
  ok(
    'île ouverte : Cléo entre en invitée (sur l’île d’Alice, rôle invité), le sélecteur se ferme',
    await att(async () => {
      const s = await st(C);
      return s.on && s.vis && s.role === 'invite' && s.code === code && !(await sel(C)).vis;
    }, 9000),
    await st(C)
  );
  {
    const s = await st(C);
    ok(
      'l’invitée ne compte pas dans les membres, n’a pas d’étage, garde l’île dans sa liste',
      s.n === 1 && s.invites.includes(code) && s.lsInv.includes(code) && !s.etages.some(e => /Cleo/.test(e)),
      s
    );
    await G(C, () => __g().lobTool('marteau'));
    const t = await G(C, () => ({ tool: __g().LB.tool, toast: document.getElementById('toast').textContent }));
    ok('l’invitée ne bâtit pas (marteau refusé)', t.tool === 'main' && !(await G(C, () => __g().crewBatit())), t);
    const e = await encart(C);
    ok(
      'l’invitée ne voit pas la caisse (l’encart : le nom de l’île, pas de caisse)',
      /Île de Alice/.test(e) && !/Caisse/.test(e),
      e
    );
    const po = await G(C, () => {
      const g = __g(),
        g0 = g.save.gold || 0,
        r = g.payOut('feu', 4, 0, false, 1);
      g.crewCotiser(100);
      return { r, g0, g1: g.save.gold };
    });
    ok(
      'ses gains restent à elle (pas de 20 % à la caisse), Cotiser ne fait rien',
      po.r.caisse === 0 && po.g1 === po.g0 + po.r.gold,
      po
    );
  }
  // ---------- 3. plus de mot de salon : sur la même île, on se voit ----------
  ok(
    '3. Alice et Cléo sont dans le salon de l’île (crew-<code>), sans mot de salon, et se voient',
    (await att(async () => (await st(A)).av >= 1 && (await st(C)).av >= 1, 12000)) &&
      (await st(C)).salon === 'crew-' + code.toLowerCase(),
    [await st(A), await st(C)]
  );
  await G(A, () => {
    const g = __g();
    g.LB.on = false; // comme en partie : la boucle du lobby ne republie plus « au lobby »
    g.lobNetSt(g.JEUX[0].etat);
  });
  ok(
    'Alice lance une partie : chez Cléo, le bouton « Rejoindre » apparaît (mini-jeux à plusieurs, comme avant)',
    await att(async () => await G(C, () => !!__g().LN.grpShow && /en partie/.test(__g().LN.grpTxt || '')), 6000),
    await G(C, () => [__g().LN.grpShow, __g().LN.grpTxt])
  );
  await G(A, () => {
    __g().LB.on = true;
  });
  {
    await G(A, () => __g().lobMapOpen());
    await A.waitForTimeout(700);
    await tape(A, '#mapOpt [data-onglet=multi]');
    await A.waitForTimeout(500);
    const m = await G(A, () => {
      const r = {
        a: [...document.querySelectorAll('#mapOpt .cm-corps [data-a]')].map(b => b.dataset.a),
        txt: document.getElementById('mapOpt').innerText.replace(/\s+/g, ' ')
      };
      document.getElementById('mapV').hidden = true;
      return r;
    });
    ok(
      'la page Multi de la carte n’a plus de salon ni de mot de salon : « Changer d’île », « Crew et îles », les joueurs',
      !m.a.includes('net') && m.a.includes('ile') && m.a.includes('crew') && !/mot de salon/i.test(m.txt),
      m
    );
  }
  // ---------- 4 (suite). rechargement : l'île reste dans le sélecteur de l'invitée ----------
  {
    // (Chromium vide parfois le stockage des pages file:// au rechargement, comme dans runcrew : on le remet alors tel qu'il était)
    await G(C, () => __g().persist());
    const dump = await G(C, () => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
    // (crew céleste) jusqu'à 3 essais : la même identité et la même sauvegarde (code, crews, invités) qu'avant ; sinon le stockage a été vidé, on le remet
    for (let essai = 0; essai < 3; essai++) {
      await C.reload();
      await C.waitForTimeout(2500);
      if (
        await G(
          C,
          d => {
            const D = JSON.parse(d),
              a = JSON.parse(localStorage.getItem('ile5-save') || '{}'),
              b = JSON.parse(D['ile5-save'] || '{}'),
              k = o =>
                JSON.stringify([o.monCrew || '', (o.crews || []).map(c => c.c), (o.invites || []).map(c => c.c)]);
            return localStorage.getItem('ile5-nuage') === D['ile5-nuage'] && k(a) === k(b);
          },
          dump
        )
      )
        break;
      await G(
        C,
        d => {
          Object.entries(JSON.parse(d)).forEach(([k, v]) => localStorage.setItem(k, v));
          // la page encore ouverte réécrirait sa sauvegarde en partant : plus d'écriture jusqu'au rechargement
          Storage.prototype.setItem = Storage.prototype.removeItem = () => {};
        },
        dump
      );
    }
    const s = await sel(C);
    ok(
      'Cléo recharge : le sélecteur s’ouvre, l’île d’Alice y est avec INVITÉ (save.invites gardé), sans caisse',
      s.vis &&
        s.cartes.length === 2 &&
        s.cartes[1].k === code &&
        /INVITÉ/.test(s.cartes[1].txt) &&
        !/Alzium/.test(s.cartes[1].txt) &&
        (await G(C, () => (__g().save.invites || []).length)) === 1,
      s
    );
    await att(async () => /Île de Alice/.test((await sel(C)).cartes[1].txt), 6000);
    await shot(C, 'selecteur-invite');
    await clic(C, '[data-a="go:' + code + '"]');
    ok(
      '« Y aller » sur la carte INVITÉ : Cléo revient sur l’île d’Alice, en invitée',
      await att(async () => (await st(C)).on && (await st(C)).role === 'invite' && (await st(C)).code === code, 9000),
      await st(C)
    );
  }
  // Alice ferme son île : Cléo est renvoyée chez elle, l'île reste dans son sélecteur
  await G(A, () => __g().crewOuvrir(false));
  ok(
    'Alice ferme son île : Cléo est renvoyée chez elle avec un message ; l’île reste dans son sélecteur (INVITÉ)',
    (await att(async () => !(await st(C)).on && !(await st(C)).vis, 9000)) &&
      /fermé son île aux invités/.test(await toast(C)) &&
      (await st(C)).invites.includes(code),
    [await st(C), await toast(C)]
  );
  // l'enlever : le petit ✕ de la carte
  await G(C, () => __g().selOuvrir({ enJeu: true }));
  await clic(C, '[data-a="enl:' + code + '"]');
  ok(
    'le petit ✕ enlève l’île du sélecteur de Cléo',
    !(await st(C)).invites.length && (await sel(C)).cartes.length === 1
  );
  await clic(C, '[data-a="x"]');
  // ---------- 5. Devenir un crew céleste ----------
  await G(A, () => __g().selOuvrir({ enJeu: true }));
  await clic(A, '[data-a="devenir"]');
  {
    const t = await G(A, () => document.getElementById('selV').innerText.replace(/\s+/g, ' '));
    ok(
      '5. « Devenir un crew céleste » : la fenêtre (la phrase, le nom du crew, quatre lignes, Plus tard / Créer le crew)',
      /Ton île devient la base de ton crew/.test(t) &&
        /le nom du crew/.test(t) &&
        /6 membres/.test(t) &&
        /caisse commune/.test(t) &&
        /palais du crew/.test(t) &&
        /revenir en île seule/.test(t) &&
        /Plus tard/.test(t) &&
        /Créer le crew/.test(t),
      t
    );
  }
  await shot(A, 'devenir');
  await clic(A, '[data-a="creer"]');
  ok('sans nom : refusé', /nom/.test((await sel(A)).msg) && (await lire(A, 'iles/' + code + '/celeste')) === 0);
  await G(A, () => (document.getElementById('selCrewNom').value = 'Les Dragons'));
  await clic(A, '[data-a="creer"]');
  ok(
    'avec un nom : l’île est un crew céleste « Les Dragons » (serveur), sa carte dit MON ÎLE · CHEF',
    (await att(async () => (await lire(A, 'iles/' + code + '/celeste')) === 1, 4000)) &&
      (await lire(A, 'iles/' + code + '/nom')) === 'Les Dragons' &&
      (await att(async () => /MON ÎLE · CHEF/.test((await sel(A)).cartes[0].txt), 3000)),
    await sel(A)
  );
  await clic(A, '[data-a="x"]');
  ok(
    'le nom du crew remplace « Île de Alice » (l’encart)',
    await att(async () => /Les Dragons/.test(await encart(A)), 3000),
    await encart(A)
  );
  // Bob rejoint maintenant, par le sélecteur
  await G(Bp, () => __g().selOuvrir({ enJeu: true }));
  await G(
    Bp,
    c => {
      const i = document.getElementById('selCode');
      i.focus();
      i.value = c;
    },
    code
  );
  await clic(Bp, '[data-a="rejoindre"]');
  ok(
    'Bob tape le code : il rejoint le crew (membre, sur l’île d’Alice)',
    await att(async () => (await st(Bp)).on && (await st(Bp)).role === 'membre' && (await st(Bp)).code === code, 9000),
    await st(Bp)
  );
  ok(
    'le palais d’Alice : deux étages, Bob en bas, Alice (chef) en haut',
    await att(async () => (await st(A)).etages.join() === 'Bob,Alice*!', 6000),
    await st(A)
  );
  // ---------- 1. les cartes : rôle, évolution, qui est dessus, caisse, depuis ----------
  await G(A, () => __g().crewCotiser(400));
  await G(Bp, () => {
    __g().save.gold = 1000;
    __g().crewCotiser(300);
  });
  await att(async () => (await st(A)).caisse === 700, 6000);
  await G(A, () => {
    const g = __g();
    g.save.selVu.moi = new Date(new Date().setHours(-12, 0, 0, 0)).getTime(); // sa dernière visite : hier à midi (« hier » à toute heure, même juste après minuit)
  });
  await G(A, () => __g().selOuvrir({ enJeu: true }));
  ok(
    '1. la carte d’Alice : MON ÎLE · CHEF, « Évolution 1 · 2 sur 6 », « Bob y est », la caisse (or, Alzium, Marbrufle), « Depuis hier : … Bob … »',
    await att(async () => {
      const t = (await sel(A)).cartes[0].txt;
      return (
        /MON ÎLE · CHEF/.test(t) &&
        /Les Dragons/.test(t) &&
        /Évolution 1 · 2 sur 6/.test(t) &&
        /Bob y est/.test(t) &&
        /700 or/.test(t) &&
        /Alzium/.test(t) &&
        /Marbrufle/.test(t) &&
        /Depuis hier : .*Bob/.test(t)
      );
    }, 8000),
    (await sel(A)).cartes[0]
  );
  await shot(A, 'selecteur-chef');
  await clic(A, '[data-a="x"]');
  // Bob rentre chez lui ; Alice cotise ; la carte de Bob : MEMBRE, Alice y est, la caisse, Depuis …
  await G(Bp, () => __g().crewRetour('Te revoilà sur ton île'));
  await att(async () => !(await st(Bp)).on, 4000);
  await Bp.waitForTimeout(300);
  await G(A, () => __g().crewCotiser(100));
  {
    const ua = (await st(A)).uid;
    await att(async () => (await lire(A, 'iles/' + code + '/dons/' + ua)) === 500, 5000);
  }
  await G(Bp, () => __g().selOuvrir({ enJeu: true }));
  ok(
    'la carte de l’île d’Alice chez Bob : MEMBRE, « Les Dragons », « Alice y est », la caisse (800 or), « Depuis … : Alice a mis … or dans la caisse »',
    await att(async () => {
      const s = await sel(Bp),
        c = s.cartes.find(c => c.k === code);
      return (
        c &&
        /MEMBRE/.test(c.txt) &&
        /Les Dragons/.test(c.txt) &&
        /Alice y est/.test(c.txt) &&
        /800 or/.test(c.txt) &&
        /Depuis .*Alice a mis \d+ or dans la caisse/.test(c.txt)
      );
    }, 8000),
    (await sel(Bp)).cartes
  );
  await shot(Bp, 'selecteur-membre');
  await clic(Bp, '[data-a="go:' + code + '"]');
  ok(
    '« Y aller » mène sur la bonne île (Bob sur l’île d’Alice)',
    await att(async () => (await st(Bp)).on && (await st(Bp)).code === code, 9000),
    await st(Bp)
  );
  // ---------- 2. en jeu, toucher l'encart de l'île rouvre le sélecteur ----------
  await G(Bp, () => __g().ath.el.encart.dispatchEvent(new Event('pointerdown', { bubbles: true })));
  ok(
    '2. en jeu, toucher l’encart de l’île rouvre le sélecteur (avec ✕)',
    (await sel(Bp)).vis && /✕/.test((await sel(Bp)).haut)
  );
  await Bp.waitForTimeout(500); // le « clic » qui suit un toucher est retenu 0,45 s (lGuard)
  await clic(Bp, '[data-a="x"]');
  await Bp.waitForTimeout(500);
  {
    const r = await G(Bp, () => {
      const g = __g(),
        ov =
          g.lobOv() &&
          [...document.querySelectorAll('#stage > [id]')]
            .filter(e => !e.hidden && /V$|tree|end/.test(e.id))
            .map(e => e.id)
            .join();
      g.ath.el.band.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      const r = { ren: !document.getElementById('renV').hidden, sel: !document.getElementById('selV').hidden, ov };
      document.getElementById('renV').hidden = true;
      return r;
    });
    ok('le bandeau garde le renom (pas le sélecteur)', r.ren && !r.sel, r);
  }
  // ---------- 5 (suite). revenir en île seule : la caisse rendue au prorata des dons ----------
  // la caisse : Alice 500 or donnés, Bob 300 ; 200 dépensés → 600 restent ; Alzium : Bob 40, Alice 10
  await G(
    A,
    c => __g().NUAGE.ajouter('iles/' + c + '/depenses', { qui: 'x', m: 200, quoi: 'test', t: Date.now() }),
    code
  );
  await G(Bp, () => __g().crewDonMat('az', 40));
  await G(A, () => __g().crewDonMat('az', 10));
  await att(async () => (await st(A)).caisse === 600 && (await G(A, () => __g().CREW.az)) === 50, 6000);
  const avB = await st(Bp),
    avA = await st(A);
  await G(A, () => __g().crewOpen('mon'));
  await G(A, () => document.querySelector('#crewV [data-a="seul"]').click());
  ok(
    'Revenir en île seule demande une confirmation',
    await G(
      A,
      () =>
        /Revenir en île seule \?/.test(document.getElementById('crewV').innerText) &&
        !!document.querySelector('#crewV [data-a="seulOui"]')
    )
  );
  await shot(A, 'confirmer-seule');
  await G(A, () => document.querySelector('#crewV [data-a="seulOui"]').click());
  ok(
    'confirmé : l’île redevient seule sur le serveur (celeste 0, Alice seule, caisse remise à zéro, « Île de Alice »)',
    await att(async () => {
      const v = await lire(A, 'iles/' + code);
      return (
        v &&
        v.celeste === 0 &&
        Object.keys(v.membres).length === 1 &&
        !v.dons &&
        !v.depenses &&
        v.nom === 'Île de Alice'
      );
    }, 6000),
    await lire(A, 'iles/' + code)
  );
  ok(
    'Bob est renvoyé chez lui avec un message, l’île sort de sa liste',
    (await att(async () => !(await st(Bp)).on && !(await st(Bp)).vis, 9000)) &&
      /île seule/.test(await toast(Bp)) &&
      !(await st(Bp)).crews.includes(code),
    [await st(Bp), await toast(Bp)]
  );
  {
    const sb = await st(Bp),
      sa = await st(A);
    // or : 600 × 300/800 = 225 pour Bob, le reste (375) pour Alice ; Alzium : 50 × 40/50 = 40 pour Bob, 10 pour Alice
    ok(
      'la caisse est rendue au prorata des dons : Bob +225 or et +40 Alzium, Alice +375 or et +10 Alzium',
      sb.gold === avB.gold + 225 && sb.az === avB.az + 40 && sa.gold === avA.gold + 375 && sa.az === avA.az + 10,
      { avB: [avB.gold, avB.az], B: [sb.gold, sb.az], avA: [avA.gold, avA.az], A: [sa.gold, sa.az] }
    );
    ok(
      'la part de Bob est prise une seule fois (rendu/<uid> effacé) ; le palais d’Alice n’a plus qu’un étage',
      (await att(async () => !(await lire(A, 'iles/' + code + '/rendu')), 5000)) && sa.etages.join() === 'Alice*!',
      [await lire(A, 'iles/' + code + '/rendu'), sa.etages]
    );
  }
  // ---------- 9. une île d'avant ----------
  // a) son île à elle, d'avant (pas de « celeste ») avec 2 membres : son chef la marque crew céleste, son nom gardé
  await G(
    A,
    c => {
      const N = __g().NUAGE;
      return N.maj('iles/' + c, {
        celeste: null,
        nom: 'Île de Alice et Zoé',
        'membres/uZoe': { nom: 'Zoe', role: 'membre', depuis: 5 }
      });
    },
    code
  );
  ok(
    '9. une île d’avant à 2 membres : son chef la marque crew céleste (celeste 1), son nom gardé, deux étages',
    (await att(async () => (await lire(A, 'iles/' + code + '/celeste')) === 1, 6000)) &&
      (await lire(A, 'iles/' + code + '/nom')) === 'Île de Alice et Zoé' &&
      (await att(async () => (await st(A)).etages.join() === 'Zoe,Alice*!', 4000)),
    [await lire(A, 'iles/' + code), (await st(A)).etages]
  );
  // b) l'île d'un pote, d'avant : Bob y est membre, avec sa Maison niveau 3
  const vieux = 'VIEUXCREW2',
    ub = (await st(Bp)).uid;
  const vieuxIle = {
    nom: 'Île de Zoé',
    chef: 'uZoe',
    cree: 1,
    v: 1,
    membres: { uZoe: { nom: 'Zoe', role: 'chef', depuis: 1 }, [ub]: { nom: 'Bob', role: 'membre', depuis: 2 } },
    ile: {
      e: 2,
      v: [
        ['hall', 0, 0, 0, 2, ''],
        ['fontaine', 30, 30, 0, 1, '']
      ],
      t: ''
    },
    maisons: { [ub]: { x: 40, z: 40, r: 0, l: 3 } },
    dons: { uZoe: 900, [ub]: 100 },
    depenses: { a: { qui: 'uZoe', m: 250, quoi: 'hall 2', t: 1 } }
  };
  // (REGLES=1) l'île d'un autre chef ne s'écrit pas depuis le téléphone de Bob : posée directement sur le faux serveur
  if (process.env.REGLES) srv.etat.d.iles[vieux] = vieuxIle;
  else await G(Bp, ([c, o]) => __g().NUAGE.ecrire('iles/' + c, o), [vieux, vieuxIle]);
  await G(
    Bp,
    c => {
      __g().save.crews.push({ c, n: 'Île de Zoé' });
      __g().persist();
    },
    vieux
  );
  const gB0 = (await st(Bp)).gold;
  await G(Bp, () => __g().selOuvrir({ enJeu: true }));
  ok(
    'sa carte : MEMBRE, « Île de Zoé », « Évolution 2 · 2 sur 6 », la caisse d’avant (750 or)',
    await att(async () => {
      const c = (await sel(Bp)).cartes.find(c => c.k === vieux);
      return (
        c &&
        /MEMBRE/.test(c.txt) &&
        /Île de Zoé/.test(c.txt) &&
        /Évolution 2 · 2 sur 6/.test(c.txt) &&
        /750 or/.test(c.txt)
      );
    }, 6000),
    (await sel(Bp)).cartes
  );
  ok(
    'sa Maison d’avant : l’or des améliorations (400 + 1 000) lui est rendu une fois, maisons/<uid> effacé',
    (await att(async () => (await st(Bp)).gold === gB0 + 1400, 5000)) &&
      (await att(async () => !(await lire(Bp, 'iles/' + vieux + '/maisons')), 5000)),
    [gB0, await st(Bp)]
  );
  await clic(Bp, '[data-a="go:' + vieux + '"]');
  ok(
    'Bob y va : membre, l’île telle qu’elle était (Hall niveau 2, la fontaine), sans Maison de membre posée ; son étage au palais',
    await att(async () => {
      const s = await st(Bp),
        v = await G(Bp, () => __g().save.vil.map(B => B.t + (B.o ? ':o' : '')));
      return (
        s.on &&
        s.code === vieux &&
        s.role === 'membre' &&
        v.includes('hall') &&
        v.includes('fontaine') &&
        !v.some(x => /:o/.test(x)) &&
        s.etages.join() === 'Bob!,Zoe*'
      );
    }, 9000),
    [await st(Bp), await G(Bp, () => __g().save.vil.map(B => B.t))]
  );
  await G(Bp, () => __g().crewRetour());
  await att(async () => !(await st(Bp)).on, 4000);
  await G(Bp, () => __g().selOuvrir({ enJeu: true }));
  await Bp.waitForTimeout(1500);
  ok('l’or de la Maison n’est pas rendu une deuxième fois', (await st(Bp)).gold === gB0 + 1400, await st(Bp));
  // ---------- les outils DEV ----------
  {
    const r = await G(A, () => {
      const g = __g();
      g.save.dev = g.save.devOk = true;
      g.save.devOng = 'tq'; // (V25.5) l'onglet Technique
      g.ldevDraw();
      const ids = [...document.querySelectorAll('#lDevP .dv')].map(b => b.dataset.a);
      document.querySelector('#lDevP [data-a="sim5"]').click();
      const e6 = g.palaisEtages().length,
        sim = (g.CREW.simMembres || []).length;
      document.querySelector('#lDevP [data-a="sim5"]').click();
      document.querySelector('#lDevP [data-a="pote"]').click();
      const pote = g.CREW.simPote,
        faux = g.LN.faux;
      document.querySelector('#lDevP [data-a="pote"]').click();
      g.save.dev = g.save.devOk = false;
      return { ids, e6, sim, pote, faux, apres: g.palaisEtages().length };
    });
    ok(
      'DEV : « Simuler 5 membres » (CREW.simMembres, 5 étages de plus), « Simuler un pote sur l’île », « crew sans réseau », « Salon par mot »',
      r.ids.includes('sim5') &&
        r.ids.includes('pote') &&
        r.ids.includes('celsim') &&
        r.ids.includes('salon') &&
        r.sim === 5 &&
        r.e6 === r.apres + 5 &&
        r.pote === 'moi' &&
        r.faux,
      r
    );
  }
  console.log('ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  B.close();
  srv.fermer();
  process.exit(bad || errs.length ? 1 : 0);
})();
