// test du crew (V16.4, docs/CREW-CONTRAT.md) : « chaque île est une île de crew ». Des téléphones simulés sur le faux serveur (tests/fauxnuage.js) :
// Alice a un code toute seule sans rien faire, son île est publiée (bâtir seule : sa bourse paie, rien dans la caisse, payOut entier) ; Bob rejoint, devient adjoint, bâtit sur l'île d'Alice
// qui, chez elle (pas en visite), le voit dans sa sauvegarde après rechargement ; Alice bâtit chez elle : la caisse d'abord, puis sa bourse ; membre qui ne bâtit pas, 20 % de payOut, maison de membre, quitter, exclure, hors réseau puis retour.
// usage : node tests/runcrew.js   (≈ 2 min)   SHOT=1 : captures dans shots/crew-*.png
const { chromium } = require('playwright');
const path = require('path');
const faux = require('./fauxnuage.js');
(async () => {
  const PORT = 19700 + Math.floor(Math.random() * 200),
    srv = faux(PORT),
    b = await chromium.launch(),
    errs = [],
    reseau = [];
  await srv.pret;
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const mk = async (name, avecNuage = true, ctx0) => {
    const ctx = ctx0 || (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }));
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load|net::|EventSource/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    p.on('request', r => {
      if (!/^(file|data|blob|about):/.test(r.url()) && !r.url().startsWith('http://127.0.0.1:' + PORT))
        reseau.push(name + ' ' + r.url().slice(0, 80));
    });
    // V16.8 : la fenêtre « Crew et îles » est au modèle du menu des portails (accueil + pages) : __crewTxt() rend le texte de l'accueil et de toutes ses pages, puis revient où l'on était
    // (ressources) un décor se paie maintenant en Alzium et le Marteau ne bâtit plus : pour suivre l'or de la caisse, le test pose des caisses payées 10 or (matPayer, puis vilPlace qui ne paie plus ; B.c = l'or rendu au rangement)
    await p.addInitScript(() => {
      window.__poseOr = (k, x, z) => {
        const g = __g();
        if (!g.matPayer({ or: 10 }, 'Caisses')) return false;
        const B = g.vilPlace(k, x, z, 0);
        if (B && !g.save.dev) {
          B.c = 10;
          g.persist();
        }
        return !!B;
      };
    });
    await p.addInitScript(() => {
      window.__crewTxt = () => {
        const el = document.getElementById('crewV'),
          avant = __g().PORTAILMENU.actif(el),
          T = [];
        for (const id of ['', 'mon', 'iles', 'rejoindre']) {
          __g().PORTAILMENU.aller(el, id);
          const c = el.querySelector(':scope > .pm-carte:not(.pm-sort)');
          if (c) T.push(c.textContent);
        }
        __g().PORTAILMENU.aller(el, avant);
        return T.join(' ');
      };
    });
    // avecNuage === 'defaut' : la page de test telle quelle (le serveur doit être coupé tout seul)
    if (avecNuage !== 'defaut')
      await p.addInitScript(
        ([port, nu, nm]) => {
          if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
          if (!localStorage.getItem('ile5-nom')) localStorage.setItem('ile5-nom', nm);
          window.__nuage = nu
            ? { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' }
            : false;
          window.__nohv = true;
        },
        [PORT, avecNuage, name]
      );
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(800);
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
    shot = (p, n) => (process.env.SHOT ? p.screenshot({ path: 'shots/crew-' + n + '.png' }) : null),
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
          n: g.save.vil.length,
          evo: g.save.evo,
          gold: g.save.gold,
          lsN: (ls.vil || []).length,
          lsCaisses: (ls.vil || []).filter(B => B.t === 'caisses').length,
          lsMaisonsM: (ls.vil || []).filter(B => B.o).length,
          caisses: g.save.vil.filter(B => B.t === 'caisses').length,
          mais: g.save.vil.filter(B => B.t === 'maison').map(B => [B.o || '', B.on || '']),
          nm: Object.keys(g.CREW.membres).length,
          tool: g.LB.tool,
          uid: g.NUAGE.uid,
          ici: ls.crewIci,
          mon: g.save.monCrew,
          monLs: ls.monCrew,
          crews: (ls.crews || []).length,
          salon: g.CR.hSalon
        };
      });
  // (Chromium vide parfois le stockage des pages file:// au rechargement, comme dans runmultiok : on le remet alors tel qu'il était)
  const recharge = async p => {
    await G(p, () => __g().persist());
    const dump = await G(p, () => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
    await p.reload();
    await p.waitForTimeout(800);
    if (!(await G(p, () => !!localStorage.getItem('ile5-nuage')))) {
      await G(p, d => Object.entries(JSON.parse(d)).forEach(([k, v]) => localStorage.setItem(k, v)), dump);
      await p.reload();
      await p.waitForTimeout(800);
    }
  };
  const posLibre = (p, k) =>
    G(
      p,
      k => {
        const g = __g();
        // (géants) des bâtiments plus grands : on cherche plus large
        for (let z = 20; z < 90; z += 4)
          for (let x = -100; x < 100; x += 4) if (!g.vilWhy(k, x, z, false)) return [x, z];
        return null;
      },
      k
    );
  const bandeau = p => G(p, () => document.querySelector('#band').textContent);
  // V16.6 : les stats de l'île (nom, évolution, caisse, membres) sont dans l'encart à droite de la mini-carte, le bandeau garde celles du joueur
  const encart = p => G(p, () => document.querySelector('#encart').innerText.replace(/\s+/g, ' '));
  const A = await mk('Alice'),
    Bp = await mk('Bob'),
    C = await mk('Cleo');
  // Éva : le serveur est coupé dès le départ (pas de réseau) ; Pia : la page de test telle quelle, sans rien poser (le serveur doit être coupé tout seul)
  const ctxE = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctxE.setOffline(true);
  const E = await mk('Eva', true, ctxE);
  const Pia = await mk('Pia', 'defaut');
  // sans réglages : la ligne dit « bientôt », et plus de « Créer mon crew »
  {
    const D = await mk('Dan', false);
    const r = await G(D, () => {
      const g = __g();
      g.crewOpen();
      return { actif: g.crewActif(), ligne: g.crewLine(), txt: window.__crewTxt() };
    });
    ok(
      'sans réglages Firebase : « bientôt » et « Le serveur n’est pas encore branché »',
      !r.actif && r.ligne === 'bientôt' && /pas encore branché/.test(r.txt) && !/Créer mon crew/.test(r.txt),
      r
    );
    await G(D, () => __g().crewRejoindre('ABCDEFGHJK'));
    ok(
      'sans réglages : rejoindre ne fait rien et le dit',
      /pas encore branché/.test(await G(D, () => document.getElementById('toast').textContent))
    );
    await G(D, () => {
      const g = __g();
      g.save.gold = 100;
      return g.lobPay ? 0 : 0;
    });
    ok('sans réglages : pas de code, pas de crew', !(await st(D)).mon && !(await st(D)).home);
    await D.ctx.close();
  }
  ok(
    'la page de test telle quelle : serveur coupé (NUAGE.actif faux), aucune requête vers l’extérieur',
    !(await G(Pia, () => __g().NUAGE.actif)) && reseau.length === 0,
    reseau
  );
  // ---------- Alice, toute seule : son île a un code sans rien faire ----------
  const a0 = await G(A, () => {
    const g = __g();
    g.save.gold = 5000;
    g.persist();
    return { n: g.save.vil.length, evo: g.save.evo };
  });
  ok('Alice a un code de 10 caractères toute seule', await att(async () => (await st(A)).mon, 15000), await st(A));
  await att(async () => (await st(A)).home, 5000);
  let sa = await st(A);
  const code = sa.mon;
  ok(
    'son île est restée la sienne : chez elle (pas en visite), chef, sauvegarde intacte, code dans la sauvegarde',
    code.length === 10 &&
      !/[01OIL]/.test(code) &&
      sa.home &&
      !sa.on &&
      !sa.vis &&
      sa.role === 'chef' &&
      sa.code === code &&
      sa.lsN === a0.n &&
      sa.monLs === code,
    sa
  );
  const srvI = await G(A, c => __g().NUAGE.lire('iles/' + c), code);
  ok(
    'le serveur a « Île de Alice », son chef, elle seule en membre, son île publiée',
    srvI &&
      srvI.nom === 'Île de Alice' &&
      srvI.chef === sa.uid &&
      Object.keys(srvI.membres).length === 1 &&
      srvI.membres[sa.uid].role === 'chef' &&
      srvI.ile &&
      srvI.ile.v.length === a0.n + 1, // (géants) + l'entrée « inv » de l'inventaire de l'île
    srvI
  );
  ok(
    'le panneau : Mon île, son code, la phrase « N sur 6 », Copier ; pas de « Créer mon crew »',
    await G(
      A,
      c => {
        __g().crewOpen();
        const t = window.__crewTxt();
        return (
          t.includes('Mon île') &&
          t.includes(c) &&
          /Donne ce code à tes potes pour qu’ils rejoignent ton île \(1 sur 6\)/.test(t) &&
          t.includes('Copier') &&
          !/Créer mon crew/.test(t)
        );
      },
      code
    )
  );
  await shot(A, 'panneau-seule');
  await G(A, () => (document.getElementById('crewV').hidden = true));
  {
    const bd = await encart(A);
    ok(
      'seule : l’encart de l’île dit l’évolution, la caisse de l’île, le salon n’est pas celui du crew',
      /Évolution/i.test(bd) && !(await st(A)).salon,
      bd
    );
  }
  // seule : bâtir se paie avec sa bourse, la caisse n'est pas touchée ; l'île bâtie est publiée
  const g0 = (await st(A)).gold,
    pA = await posLibre(A, 'caisses');
  await G(A, () => __g().lobTool('marteau'));
  await G(A, p => __poseOr('caisses', p[0], p[1]), pA);
  ok(
    'Alice seule pose des caisses : sa bourse paie (−10), la caisse reste à 0',
    (await st(A)).gold === g0 - 10 && (await st(A)).caisse === 0,
    await st(A)
  );
  ok(
    'l’île bâtie est publiée dans iles/<code>/ile (regroupé)',
    await att(async () => (await G(A, c => __g().NUAGE.lire('iles/' + c + '/ile/v'), code)).length === a0.n + 2, 6000) // (géants) + l'entrée « inv »
  );
  ok(
    'seule, rien n’est écrit dans dons ni dépenses',
    await G(
      A,
      async c => {
        const N = __g().NUAGE;
        return !(await N.lire('iles/' + c + '/dons')) && !(await N.lire('iles/' + c + '/depenses'));
      },
      code
    )
  );
  {
    const gv = (await st(A)).gold;
    await G(A, () => {
      const g = __g();
      g.vilTake(g.save.vil.find(B => B.t === 'caisses'));
    });
    ok(
      'ranger est publié aussi',
      await att(
        async () => (await G(A, c => __g().NUAGE.lire('iles/' + c + '/ile/v'), code)).length === a0.n + 1,
        6000
      ),
      await G(
        A,
        c => [__g().CR.dirty, __g().CR.locC.length, __g().CR.rawI.length, __g().CREW.home, __g().NUAGE.etat],
        code
      )
    );
    ok('seule, ranger rend à sa bourse', (await st(A)).gold === gv + 10 && (await st(A)).caisse === 0, await st(A));
  }
  const po0 = await G(A, () => {
    const g = __g(),
      g0 = g.save.gold,
      r = g.payOut('feu', 4, 0, false, 1);
    return { r, g0, g1: g.save.gold };
  });
  ok(
    'seule : le gain d’une partie va en entier dans sa bourse (pas de 20 %)',
    po0.r.caisse === 0 && po0.g1 === po0.g0 + po0.r.gold && po0.r.gold > 0,
    po0
  );
  await G(A, () => {
    __g().save.gold = 5000;
    __g().persist();
  });
  // ---------- refus ----------
  await G(Bp, () => __g().crewRejoindre('ZZZZZZZZZZ'));
  ok(
    'code inconnu : refus clair',
    /Code inconnu/.test(await G(Bp, () => document.getElementById('toast').textContent)) && !(await st(Bp)).on
  );
  await G(Bp, () => __g().crewRejoindre('abc'));
  ok('code trop court : refus', /Code inconnu/.test(await G(Bp, () => document.getElementById('toast').textContent)));
  // ---------- Bob rejoint ----------
  await att(async () => (await st(Bp)).mon, 15000);
  await G(Bp, c => __g().crewRejoindre(c), code);
  ok('Bob rejoint par le code : même île (village, évolution), membre', await att(async () => (await st(Bp)).on));
  await Bp.waitForTimeout(300);
  let sb = await st(Bp);
  sa = await st(A);
  ok(
    'Alice et Bob voient la même île ; la sauvegarde de Bob reste la sienne ; Bob garde son propre code',
    sb.role === 'membre' &&
      sb.n === sa.n &&
      sb.evo === sa.evo &&
      sb.lsN === a0.n &&
      sb.crews === 1 &&
      sb.mon &&
      sb.mon !== code,
    [sa, sb]
  );
  ok(
    'Alice, chez elle, voit son équipe : 2 membres, le salon devient celui du crew, l’encart dit l’île et la caisse',
    (await att(async () => (await st(A)).nm === 2 && (await st(A)).salon)) &&
      (await att(async () => /Île de Alice .*Caisse 0\b/i.test(await encart(A)))) &&
      !(await st(A)).vis,
    [await st(A), await encart(A)]
  );
  // crew complet (6) et 3 îles au plus
  await G(A, () => {
    const nu = __g().NUAGE,
      c = __g().save.monCrew;
    return Promise.all(
      ['x1', 'x2', 'x3', 'x4'].map(u => nu.ecrire('iles/' + c + '/membres/' + u, { nom: u, role: 'membre', depuis: 1 }))
    );
  });
  await G(C, c => __g().crewRejoindre(c), code);
  ok(
    'crew complet à 6 : refus clair',
    /complet/.test(await G(C, () => document.getElementById('toast').textContent)) && !(await st(C)).on
  );
  await G(A, () => {
    const nu = __g().NUAGE,
      c = __g().save.monCrew;
    return Promise.all(['x1', 'x2', 'x3', 'x4'].map(u => nu.effacer('iles/' + c + '/membres/' + u)));
  });
  await G(C, () => {
    const s = __g().save;
    s.crews = [1, 2, 3].map(i => ({ c: 'AAAAAAAAA' + i, n: 'x' }));
  });
  await G(C, c => __g().crewRejoindre(c), code);
  ok(
    'déjà 3 îles de crew : refus clair',
    /3 îles/.test(await G(C, () => document.getElementById('toast').textContent)) && !(await st(C)).on
  );
  await G(C, () => {
    __g().save.crews = [];
  });
  // Cléo rejoint
  await G(C, c => __g().crewRejoindre(c), code);
  ok('Cléo rejoint', await att(async () => (await st(C)).on));
  // rôles : Alice (chez elle) nomme Bob adjoint
  const ub = (await st(Bp)).uid;
  await att(async () => (await st(A)).nm === 3);
  await G(A, u => __g().crewRole(u, 'adjoint'), ub);
  ok('Alice nomme Bob adjoint : il le voit', await att(async () => (await st(Bp)).role === 'adjoint'));
  // caisse : Alice cotise 1000, tous la voient
  await G(A, () => __g().crewCotiser(1000));
  ok(
    'Alice cotise 1000 : or retiré de sa bourse, caisse à 1000 chez les trois',
    (await att(
      async () => (await st(Bp)).caisse === 1000 && (await st(C)).caisse === 1000 && (await st(A)).caisse === 1000
    )) && (await st(A)).gold === 4000,
    [await st(A), await st(Bp), await st(C)]
  );
  ok(
    'l’encart dit l’île et la caisse (chez Bob et chez Alice) : les mêmes chiffres pour tous',
    (await att(async () => /Île de Alice .*Caisse 1 000/i.test(await encart(Bp)))) &&
      (await att(async () => /Île de Alice .*Caisse 1 000/i.test(await encart(A)))),
    [await encart(Bp), await encart(A)]
  );
  // Bob (adjoint) bâtit avec la caisse sur l'île d'Alice
  const gb0 = (await st(Bp)).gold,
    pos = await G(Bp, () => {
      const g = __g();
      g.lobTool('marteau');
      for (let x = 36; x > -40; x -= 4)
        for (let z = 48; z > 20; z -= 4) if (!g.vilWhy('caisses', x, z)) return [x, z, g.LB.tool];
      return null;
    });
  ok('l’adjoint prend le marteau', !!pos && pos[2] === 'marteau', pos);
  await G(Bp, p => __poseOr('caisses', p[0], p[1]), pos);
  ok(
    'Bob pose des caisses : payé par la caisse (990), pas par sa bourse',
    (await att(async () => (await st(Bp)).caisse === 990)) && (await st(Bp)).gold === gb0,
    await st(Bp)
  );
  ok(
    'Alice, chez elle (pas en visite), voit les caisses de Bob et la caisse à 990',
    await att(async () => {
      const s = await st(A);
      return s.caisses === 1 && s.caisse === 990 && !s.vis && s.home;
    }, 9000),
    await st(A)
  );
  ok(
    'les caisses de Bob sont dans la sauvegarde d’Alice (pas chez Bob)',
    (await att(async () => (await st(A)).lsCaisses === 1, 4000)) && (await st(Bp)).lsCaisses === 0,
    [await st(A), await st(Bp)]
  );
  // Alice recharge sa page : elle retrouve sa sauvegarde avec les caisses de Bob, chez elle
  await recharge(A);
  ok(
    'Alice recharge : chez elle, avec les caisses de Bob, même code, jamais en visite',
    await att(async () => {
      const s = await st(A);
      return s.caisses === 1 && s.mon === code && !s.vis && !s.on;
    }, 9000),
    await st(A)
  );
  ok(
    'son crew revient après le rechargement (membres, caisse)',
    await att(async () => {
      const s = await st(A);
      return s.home && s.nm === 3 && s.caisse === 990;
    }, 9000),
    await st(A)
  );
  // l'adjoint range : l'or revient à la caisse
  await G(Bp, () => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'caisses');
    g.vilTake(B);
  });
  ok(
    'Bob range les caisses : l’or revient à la caisse (1000) chez Alice aussi, les caisses disparaissent chez elle',
    await att(
      async () => (await st(A)).caisse === 1000 && (await st(A)).caisses === 0 && (await st(A)).lsCaisses === 0,
      9000
    ),
    [await st(A), await st(Bp)]
  );
  // Alice bâtit chez elle : la caisse d'abord, puis sa bourse
  await G(A, () => __g().lobTool('marteau'));
  const pA2 = await posLibre(A, 'caisses'),
    ga = (await st(A)).gold;
  await G(A, p => __poseOr('caisses', p[0], p[1]), pA2);
  ok(
    'Alice bâtit chez elle : la caisse paie (990), pas sa bourse',
    (await att(async () => (await st(A)).caisse === 990, 3000)) && (await st(A)).gold === ga,
    await st(A)
  );
  ok(
    'Bob voit les caisses d’Alice (publiées) et la caisse à 990',
    await att(async () => (await st(Bp)).caisses === 1 && (await st(Bp)).caisse === 990, 9000),
    await st(Bp)
  );
  // il ne reste que 4 dans la caisse : 10 de caisses = 4 de la caisse + 6 de la bourse (compté comme un don d'Alice)
  await G(
    A,
    async c => {
      await __g().NUAGE.ajouter('iles/' + c + '/depenses', { qui: 'autre', m: 986, quoi: 'test', t: 1 });
    },
    code
  );
  ok(
    'la caisse est ramenée à 4',
    await att(async () => (await st(A)).caisse === 4 && (await st(Bp)).caisse === 4, 9000),
    [await st(A), await st(Bp)]
  );
  {
    const donsAvant = await G(A, c => __g().NUAGE.lire('iles/' + c + '/dons/' + __g().NUAGE.uid), code),
      gv = (await st(A)).gold,
      p3 = await posLibre(A, 'caisses');
    await G(A, p => __poseOr('caisses', p[0], p[1]), p3);
    ok(
      'Alice bâtit avec 4 dans la caisse : la caisse tombe à 0, sa bourse paie les 6 qui manquent',
      (await st(A)).caisse === 0 && (await st(A)).gold === gv - 6,
      await st(A)
    );
    ok(
      'les 6 sont comptés comme un don d’Alice (puis dépensés) : dons +6, caisse à 0 chez Bob',
      (await att(
        async () =>
          (await G(A, c => __g().NUAGE.lire('iles/' + c + '/dons/' + __g().NUAGE.uid), code)) === donsAvant + 6,
        6000
      )) && (await att(async () => (await st(Bp)).caisse === 0, 9000)),
      [donsAvant, await st(Bp)]
    );
    // pas assez entre les deux
    const p4 = await posLibre(A, 'caisses');
    await G(A, () => {
      __g().save.gold = 3;
    });
    const r = await G(A, p => ({ why: __g().matPourquoi({ or: 10 }), pose: __poseOr('caisses', p[0], p[1]) }), p4);
    ok(
      'pas assez entre la caisse et la bourse : « Il manque … or »',
      /^Il manque \d+ or$/.test(r.why) && r.pose === false,
      r
    );
    await G(A, () => {
      __g().save.gold = 4000;
      __g().persist();
    });
  }
  // Cléo (membre) ne bâtit pas
  await G(C, () => __g().lobTool('marteau'));
  const tc = await G(C, () => ({ tool: __g().LB.tool, t: document.getElementById('toast').textContent }));
  ok(
    'Cléo (membre) : marteau refusé, « Seuls le chef et les adjoints bâtissent ici »',
    tc.tool === 'main' && /Seuls le chef et les adjoints bâtissent ici/.test(tc.t),
    tc
  );
  ok(
    'ses outils sont grisés',
    (await G(C, () =>
      [...document.querySelectorAll('#outils .ath-o')].map(e => e.classList.contains('lock')).join()
    )) === 'false,true,true'
  );
  // les 20 % d'un payOut : depuis l'île d'un autre
  const cAv = (await st(A)).caisse;
  const po = await G(C, () => {
    const g = __g(),
      g0 = g.save.gold,
      r = g.payOut('feu', 4, 0, false, 1);
    return { r, g0, g1: g.save.gold };
  });
  ok(
    'payOut lancé depuis l’île d’un autre : 20 % à la caisse, pas dans la bourse',
    po.r.caisse === Math.round(po.r.gold * 0.2) && po.r.caisse > 0 && po.g1 === po.g0 + po.r.gold - po.r.caisse,
    po
  );
  ok(
    'Alice voit le don de Cléo dans la caisse',
    await att(async () => (await st(A)).caisse === cAv + po.r.caisse, 9000),
    await st(A)
  );
  // payOut depuis chez soi quand l'île a plusieurs membres : 20 % aussi
  {
    const pa = await G(A, () => {
      const g = __g(),
        c0 = g.CREW.caisse,
        g0 = g.save.gold,
        r = g.payOut('feu', 4, 0, false, 1);
      return { r, g0, g1: g.save.gold, c0, c1: g.CREW.caisse };
    });
    ok(
      'payOut lancé depuis l’île d’Alice (3 membres) : 20 % à sa caisse',
      pa.r.caisse === Math.round(pa.r.gold * 0.2) &&
        pa.r.caisse > 0 &&
        pa.g1 === pa.g0 + pa.r.gold - pa.r.caisse &&
        pa.c1 === pa.c0 + pa.r.caisse,
      pa
    );
  }
  // Cléo cotise
  await G(C, () => __g().crewCotiser('tout'));
  ok('Cléo cotise « tout » : sa bourse est vide', (await st(C)).gold === 0);
  // maison de Cléo
  // (géants) les bâtiments sont grands : deux places libres pour une maison (libre), à plus de 30 m l'une de l'autre, cherchées au lieu d'être écrites en dur
  const sp = await G(C, () => {
    const g = __g(),
      L = [];
    for (let z = 0; z < 100; z += 6)
      for (let x = -120; x <= 120; x += 6)
        if (!g.vilWhy('maison', x, z, true) && L.every(q => Math.hypot(q[0] - x, q[1] - z) > 30)) L.push([x, z]);
    return L.slice(0, 2);
  });
  const mp = await G(
    C,
    sp => {
      const g = __g();
      g.save.gold = 500;
      g.LB.x = sp[0][0] - 16; // viser 16 m devant : la place libre
      g.LB.z = sp[0][1];
      g.LB.yaw = -Math.PI / 2;
      g.LB.pitch = 0;
      g.crewMaisonPoser();
      return g.save.vil.some(B => B.o) ? 1 : -1;
    },
    sp
  );
  ok('Cléo pose sa maison', mp >= 0, mp);
  ok(
    'la maison de Cléo est chez Alice (chez elle), à son nom ; jamais dans la sauvegarde d’Alice',
    (await att(async () => (await st(A)).mais.some(m => m[1] === 'Cleo'), 9000)) &&
      (await G(A, () => (__g().persist(), true))) &&
      (await st(A)).lsMaisonsM === 0 &&
      !(await st(A)).vis,
    [await st(A)]
  );
  await G(
    C,
    sp => {
      __g().LB.x = sp[1][0] - 16;
      __g().LB.z = sp[1][1];
      __g().crewMaisonPoser();
    },
    sp
  );
  ok('(déplacer) toujours une seule maison de Cléo', (await st(C)).mais.filter(m => m[0]).length === 1, await st(C));
  await G(A, () => {
    const g = __g(),
      B = g.save.vil.find(B => B.o);
    g.crewMaisonOpen(B);
  });
  const pm = await G(A, () => ({
    t: document.getElementById('upT').textContent,
    b: document.getElementById('upB').textContent
  }));
  ok(
    'chez Alice la maison de Cléo ouvre « Maison de Cleo », sans rien à changer',
    /Maison de Cleo/.test(pm.t) && !/Améliorer/.test(pm.b),
    pm
  );
  await shot(A, 'maison');
  await G(A, () => (document.getElementById('upV').hidden = true));
  {
    const r = await G(A, () => {
      const g = __g();
      return {
        n: g.save.vil.filter(B => B.o).length,
        bl: !!g.save.vil.find(B => B.t === 'maison' && !B.o),
        hasB: g.save.vil.filter(B => B.t === 'maison').length
      };
    });
    // (ressources) une île neuve n'a plus de Maison d'office (elle se bâtit à l'Atelier) : seule celle de Cléo est là
    ok(
      'Alice garde la maison de Cléo (une île neuve n’a plus de Maison d’office)',
      r.n === 1 && r.hasB === 1 + (r.bl ? 1 : 0),
      r
    );
  }
  // captures
  if (process.env.SHOT) {
    await G(Bp, () => __g().crewOpen());
    await shot(Bp, 'panneau');
    await G(Bp, () => (document.getElementById('crewV').hidden = true));
    await shot(Bp, 'bandeau');
    await G(A, () => __g().crewOpen());
    await shot(A, 'panneau-chef');
    await G(A, () => (document.getElementById('crewV').hidden = true));
  }
  // rechargement de Bob : retour sur l'île de crew
  await recharge(Bp);
  ok(
    'Bob recharge la page : il revient sur l’île de crew',
    await att(async () => (await st(Bp)).on && (await st(Bp)).code === code, 9000),
    await st(Bp)
  );
  // hors réseau : un don part au retour du réseau
  await Bp.ctx.setOffline(true);
  await G(Bp, () => {
    __g().save.gold = 700;
    __g().crewCotiser(100);
  });
  const cA = (await st(A)).caisse;
  await A.waitForTimeout(1200);
  ok('hors réseau : Bob cotise, Alice ne voit rien encore', (await st(A)).caisse === cA && (await st(Bp)).gold === 600);
  await Bp.ctx.setOffline(false);
  ok('le réseau revient : le don arrive chez Alice', await att(async () => (await st(A)).caisse === cA + 100, 20000), [
    cA,
    await st(A)
  ]);
  // hors réseau, l'adjoint bâtit : la caisse baisse une seule fois (ici et chez Alice au retour)
  {
    const cB = (await st(Bp)).caisse,
      cs0 = (await st(A)).caisses;
    await Bp.ctx.setOffline(true);
    const q = await G(Bp, () => {
      const g = __g();
      g.lobTool('marteau');
      for (let x = -40; x < 40; x += 4)
        for (let z = 20; z < 50; z += 4) if (!g.vilWhy('caisses', x, z)) return __poseOr('caisses', x, z);
      return false;
    });
    await Bp.waitForTimeout(2500);
    const hors = (await st(Bp)).caisse;
    await Bp.ctx.setOffline(false);
    await Bp.waitForTimeout(500);
    ok(
      'hors réseau : bâtir baisse la caisse de 10 une fois ; au retour, Alice (chez elle) voit les caisses et la même caisse',
      q &&
        hors === cB - 10 &&
        (await att(
          async () =>
            (await st(A)).caisses === cs0 + 1 && (await st(A)).caisse === cB - 10 && (await st(Bp)).caisse === cB - 10,
          20000
        )),
      [cB, hors, await st(A), await st(Bp)]
    );
  }
  // Alice hors réseau : elle bâtit chez elle, le réseau revient, Bob voit
  {
    const cs = (await st(Bp)).caisses;
    await A.ctx.setOffline(true);
    await G(A, () => __g().lobTool('marteau'));
    const p5 = await posLibre(A, 'caisses');
    const q = await G(A, p => __poseOr('caisses', p[0], p[1]), p5);
    await A.waitForTimeout(1800);
    ok('Alice hors réseau : elle bâtit chez elle, Bob ne voit rien encore', q && (await st(Bp)).caisses === cs, [
      cs,
      await st(Bp)
    ]);
    await A.ctx.setOffline(false);
    ok(
      'le réseau revient : Bob voit la construction d’Alice',
      await att(async () => (await st(Bp)).caisses === cs + 1, 20000),
      [cs, await st(Bp)]
    );
  }
  // un adjoint bâtit pendant qu'Alice est hors réseau : au retour, c'est appliqué à son île (et sauvé)
  {
    const csA = (await st(A)).caisses;
    await A.ctx.setOffline(true);
    await G(Bp, () => __g().lobTool('marteau'));
    const p6 = await posLibre(Bp, 'caisses');
    await G(Bp, p => __poseOr('caisses', p[0], p[1]), p6);
    await Bp.waitForTimeout(2000);
    await A.ctx.setOffline(false);
    ok(
      'le réseau revient : la construction de Bob est appliquée à l’île d’Alice et sauvée, elle reste chez elle',
      await att(async () => {
        const s = await st(A);
        return s.caisses === csA + 1 && s.lsCaisses === csA + 1 && !s.vis && s.home;
      }, 20000),
      [csA, await st(A)]
    );
  }
  // Cléo quitte
  await G(C, () => __g().crewQuitter());
  ok(
    'Cléo quitte : elle est chez elle, sans la caisse',
    await att(async () => !(await st(C)).on && !(await st(C)).vis),
    await st(C)
  );
  ok(
    'sa maison disparaît de l’île d’Alice, elle n’est plus membre',
    await att(async () => (await st(A)).nm === 2 && !(await st(A)).mais.some(m => m[0]), 9000),
    await st(A)
  );
  // le chef ne quitte pas sa propre île
  await G(A, () => __g().crewQuitter(__g().save.monCrew));
  ok(
    'Alice ne quitte pas son île',
    /tu ne la quittes pas/.test(await G(A, () => document.getElementById('toast').textContent)) && (await st(A)).home
  );
  // Alice exclut Bob
  await G(A, u => __g().crewExclure(u), ub);
  ok(
    'Alice exclut Bob : il revient sur son île avec un message',
    await att(async () => !(await st(Bp)).on && !(await st(Bp)).vis, 9000),
    await st(Bp)
  );
  ok(
    'le message dit pourquoi',
    /ne fais plus partie/.test(await G(Bp, () => document.getElementById('toast').textContent))
  );
  ok(
    'seule de nouveau : Alice repasse sur le salon d’avant, l’encart dit toujours l’évolution',
    (await att(async () => !(await st(A)).salon && (await st(A)).nm === 1)) && /Évolution/i.test(await encart(A)),
    [await st(A), await encart(A)]
  );
  // Alice, seule avec une caisse non vide : la caisse paie d'abord
  {
    const p7 = await posLibre(A, 'caisses'),
      c0 = (await st(A)).caisse,
      gv = (await st(A)).gold;
    ok('(la caisse d’Alice a de l’or)', c0 >= 10, c0);
    await G(A, p => __poseOr('caisses', p[0], p[1]), p7);
    ok(
      'seule mais avec de l’or dans la caisse : la caisse paie d’abord',
      (await st(A)).caisse === c0 - 10 && (await st(A)).gold === gv,
      await st(A)
    );
  }
  // ---------- Éva : sans réseau, le code arrive plus tard, sans bruit ----------
  await E.waitForTimeout(3500);
  {
    const r = await G(E, () => {
      __g().crewOpen();
      return {
        t: window.__crewTxt(),
        toast: document.getElementById('toast').textContent,
        code: __g().save.monCrew
      };
    });
    ok(
      'sans réseau : pas de code, « Ton code arrive dès que le réseau répond », aucun message d’erreur à l’écran',
      !r.code &&
        /Ton code arrive dès que le réseau répond/.test(r.t) &&
        !/réseau|erreur|impossible/i.test(r.toast) &&
        !/Créer/.test(r.t),
      r
    );
    await G(E, () => (document.getElementById('crewV').hidden = true));
    const gE = await G(E, () => {
      const g = __g();
      g.save.gold = 100;
      g.lobTool('marteau');
      return g.save.gold;
    });
    const pE = await posLibre(E, 'caisses');
    await G(E, p => __poseOr('caisses', p[0], p[1]), pE);
    ok('sans code, bâtir marche avec sa bourse', (await st(E)).gold === gE - 10, await st(E));
    await ctxE.setOffline(false);
    await G(E, () => __g().crewHomeBoot());
    ok('le réseau revient : le code arrive', await att(async () => (await st(E)).mon, 15000), await st(E));
    const sE = await st(E);
    ok(
      'le code d’Éva publie l’île telle qu’elle est maintenant (avec ses caisses)',
      await att(async () => {
        const v = await G(E, c => __g().NUAGE.lire('iles/' + c + '/ile/v'), sE.mon);
        return v && v.length === sE.n + 1; // (géants) + l'entrée « inv »
      }, 8000),
      sE
    );
  }
  console.log('ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  srv.fermer();
  process.exit(bad || errs.length ? 1 : 0);
})();
