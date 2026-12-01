// test du crew (V16.0, docs/CREW-CONTRAT.md) : trois téléphones simulés sur le faux serveur (tests/fauxnuage.js) : créer, rejoindre, refus, même île, adjoint qui bâtit, membre qui ne bâtit pas, caisse, 20 % de payOut, maison de membre, quitter, exclure, rechargement, hors réseau.   usage : node tests/runcrew.js   (≈ 90 s)   SHOT=1 : captures dans shots/crew-*.png
const { chromium } = require('playwright');
const path = require('path');
const faux = require('./fauxnuage.js');
(async () => {
  const PORT = 19700 + Math.floor(Math.random() * 200),
    srv = faux(PORT),
    b = await chromium.launch(),
    errs = [];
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
          role: g.CREW.role,
          code: g.CREW.code,
          caisse: g.CREW.caisse,
          vis: g.VISIT.on,
          n: g.save.vil.length,
          evo: g.save.evo,
          gold: g.save.gold,
          lsN: (ls.vil || []).length,
          lsCaisses: (ls.vil || []).filter(B => B.t === 'caisses').length,
          caisses: g.save.vil.filter(B => B.t === 'caisses').length,
          mais: g.save.vil.filter(B => B.t === 'maison').map(B => [B.o || '', B.on || '']),
          nm: Object.keys(g.CREW.membres).length,
          tool: g.LB.tool,
          uid: g.NUAGE.uid,
          ici: ls.crewIci,
          mon: ls.monCrew,
          crews: (ls.crews || []).length
        };
      });
  const A = await mk('Alice'),
    Bp = await mk('Bob'),
    C = await mk('Cleo');
  // sans réglages : la ligne dit « bientôt »
  {
    const D = await mk('Dan', false);
    const r = await G(D, () => {
      const g = __g();
      g.crewOpen();
      return { actif: g.crewActif(), ligne: g.crewLine(), txt: document.getElementById('crewB').textContent };
    });
    ok(
      'sans réglages Firebase : « bientôt » et « Le serveur n’est pas encore branché »',
      !r.actif && r.ligne === 'bientôt' && /pas encore branché/.test(r.txt),
      r
    );
    await G(D, () => __g().crewCreer());
    ok(
      'sans réglages : créer ne fait rien et le dit',
      /pas encore branché/.test(await G(D, () => document.getElementById('toast').textContent))
    );
    await D.ctx.close();
  }
  // Alice : son île, puis son crew
  const a0 = await G(A, () => {
    const g = __g();
    g.save.gold = 5000;
    g.persist();
    return { n: g.save.vil.length, evo: g.save.evo };
  });
  await G(A, () => __g().crewCreer());
  ok(
    'Alice crée son crew : elle est sur l’île de crew, chef, code de 10 caractères, sauvegarde intacte',
    await att(async () => (await st(A)).on),
    await st(A)
  );
  let sa = await st(A);
  ok(
    'son île à elle est gardée (village et sauvegarde), le code est dans la sauvegarde',
    sa.role === 'chef' &&
      sa.code.length === 10 &&
      !/[01OIL]/.test(sa.code) &&
      sa.vis &&
      sa.lsN === a0.n &&
      sa.mon === sa.code &&
      sa.ici === sa.code,
    sa
  );
  const code = sa.code;
  // refus : code inconnu, mauvais code
  await G(Bp, () => __g().crewRejoindre('ZZZZZZZZZZ'));
  ok(
    'code inconnu : refus clair',
    /Code inconnu/.test(await G(Bp, () => document.getElementById('toast').textContent)) && !(await st(Bp)).on
  );
  await G(Bp, () => __g().crewRejoindre('abc'));
  ok('code trop court : refus', /Code inconnu/.test(await G(Bp, () => document.getElementById('toast').textContent)));
  // Bob rejoint
  await G(Bp, c => __g().crewRejoindre(c), code);
  ok(
    'Bob rejoint par le code : même île (village, évolution), membre, sa sauvegarde garde son village',
    await att(async () => (await st(Bp)).on)
  );
  let sb = await st(Bp);
  await Bp.waitForTimeout(300);
  sb = await st(Bp);
  sa = await st(A);
  ok(
    'Alice et Bob voient la même île ; la sauvegarde de Bob reste la sienne',
    sb.role === 'membre' && sb.n === sa.n && sb.evo === sa.evo && sb.lsN === a0.n && sb.crews === 1,
    [sa, sb]
  );
  // crew complet (6) et 3 îles au plus
  await G(A, () => {
    const nu = __g().NUAGE,
      c = __g().CREW.code;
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
      c = __g().CREW.code;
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
  // rôles : Alice nomme Bob adjoint
  const ub = (await st(Bp)).uid,
    uc = (await st(C)).uid;
  await att(async () => (await st(A)).nm === 3);
  await G(A, u => __g().crewRole(u, 'adjoint'), ub);
  ok('Alice nomme Bob adjoint : il le voit', await att(async () => (await st(Bp)).role === 'adjoint'));
  // caisse : Alice cotise 1000, tous la voient
  await G(A, () => __g().crewCotiser(1000));
  ok(
    'Alice cotise 1000 : or retiré de sa bourse, caisse à 1000 chez les trois',
    (await att(
      async () => (await st(Bp)).caisse === 1000 && (await st(C)).caisse === 1000 && (await st(A)).caisse === 1000
    )) && (await st(A)).gold === 4000
  );
  const bandeau = p => G(p, () => document.querySelector('#band').textContent);
  ok(
    'le bandeau dit l’île et la caisse',
    await att(async () => /Île de Alice · Caisse 1 000/.test(await bandeau(Bp))),
    await bandeau(Bp)
  );
  // Bob (adjoint) bâtit avec la caisse
  const b0 = await st(Bp),
    gb0 = b0.gold;
  const pos = await G(Bp, () => {
    const g = __g();
    g.lobTool('marteau');
    for (let x = -40; x < 40; x += 4)
      for (let z = 20; z < 50; z += 4) if (!g.vilWhy('caisses', x, z)) return [x, z, g.LB.tool];
    return null;
  });
  ok('l’adjoint prend le marteau', !!pos && pos[2] === 'marteau', pos);
  await G(Bp, p => __g().vilPlace('caisses', p[0], p[1], 0), pos);
  ok(
    'Bob pose des caisses : payé par la caisse (990), pas par sa bourse',
    (await att(async () => (await st(Bp)).caisse === 990)) && (await st(Bp)).gold === gb0,
    await st(Bp)
  );
  ok(
    'Alice voit les caisses de Bob et la caisse à 990 ; chez Bob la sauvegarde ne les contient pas',
    (await att(async () => (await st(A)).caisses === 1 && (await st(A)).caisse === 990, 9000)) &&
      (await G(Bp, () => (__g().persist(), true))) &&
      (await st(Bp)).lsCaisses === 0,
    [await st(A), await st(Bp)]
  );
  // l'adjoint range : l'or revient à la caisse
  await G(Bp, () => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'caisses');
    g.vilTake(B);
  });
  ok(
    'Bob range les caisses : l’or revient à la caisse (1000) chez Alice aussi',
    await att(async () => (await st(A)).caisse === 1000 && (await st(A)).caisses === 0, 9000),
    [await st(A), await st(Bp)]
  );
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
  // les 20 % d'un payOut
  const po = await G(C, () => {
    const g = __g(),
      g0 = g.save.gold,
      r = g.payOut('feu', 4, 0, false, 1);
    return { r, g0, g1: g.save.gold };
  });
  ok(
    'payOut sur île de crew : 20 % à la caisse, pas dans la bourse',
    po.r.caisse === Math.round(po.r.gold * 0.2) && po.r.caisse > 0 && po.g1 === po.g0 + po.r.gold - po.r.caisse,
    po
  );
  ok(
    'Alice voit le don de Cléo dans la caisse',
    await att(async () => (await st(A)).caisse === 1000 + po.r.caisse, 9000),
    await st(A)
  );
  // Cléo cotise
  await G(C, () => __g().crewCotiser('tout'));
  ok('Cléo cotise « tout » : sa bourse est vide', (await st(C)).gold === 0);
  // maison de Cléo
  const mp = await G(C, () => {
    const g = __g();
    g.save.gold = 500;
    g.LB.x = -80;
    g.LB.z = 10;
    g.LB.yaw = -Math.PI / 2;
    g.LB.pitch = 0;
    g.crewMaisonPoser();
    return g.save.vil.some(B => B.o) ? 1 : -1;
  });
  ok('Cléo pose sa maison', mp >= 0, mp);
  ok(
    'la maison de Cléo est chez Alice, à son nom ; une seule maison par membre',
    await att(async () => (await st(A)).mais.some(m => m[1] === 'Cleo'), 9000),
    [await st(A)]
  );
  await G(C, () => {
    __g().LB.z = 40;
    __g().crewMaisonPoser();
  });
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
  // captures
  if (process.env.SHOT) {
    await G(Bp, () => __g().crewOpen());
    await shot(Bp, 'panneau');
    await G(Bp, () => (document.getElementById('crewV').hidden = true));
    await shot(Bp, 'bandeau');
  }
  // rechargement : retour sur la dernière île
  // (Chromium vide parfois le stockage des pages file:// au rechargement, comme dans runmultiok : on le remet alors tel qu'il était)
  {
    await G(Bp, () => __g().persist());
    const dump = await G(Bp, () => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
    await Bp.reload();
    await Bp.waitForTimeout(800);
    if (!(await G(Bp, () => !!localStorage.getItem('ile5-nuage')))) {
      await G(Bp, d => Object.entries(JSON.parse(d)).forEach(([k, v]) => localStorage.setItem(k, v)), dump);
      await Bp.reload();
      await Bp.waitForTimeout(800);
    }
  }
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
    const cB = (await st(Bp)).caisse;
    await Bp.ctx.setOffline(true);
    const q = await G(Bp, () => {
      const g = __g();
      g.lobTool('marteau');
      for (let x = -40; x < 40; x += 4)
        for (let z = 20; z < 50; z += 4) if (!g.vilWhy('caisses', x, z)) return g.vilPlace('caisses', x, z, 0);
      return false;
    });
    await Bp.waitForTimeout(2500);
    const hors = (await st(Bp)).caisse;
    await Bp.ctx.setOffline(false);
    await Bp.waitForTimeout(500);
    ok(
      'hors réseau : bâtir baisse la caisse de 10 une fois ; au retour, Alice voit les caisses et la même caisse',
      q &&
        hors === cB - 10 &&
        (await att(
          async () =>
            (await st(A)).caisses === 1 && (await st(A)).caisse === cB - 10 && (await st(Bp)).caisse === cB - 10,
          20000
        )),
      [cB, hors, await st(A), await st(Bp)]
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
    'sa maison disparaît de l’île, elle n’est plus membre',
    await att(async () => (await st(A)).nm === 2 && !(await st(A)).mais.some(m => m[0]), 9000),
    await st(A)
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
  // Alice n'a pas de nouvelle copie de son île à elle : son village est intact
  const fin = await st(A);
  ok('l’île personnelle d’Alice est intacte', fin.lsN === a0.n, fin);
  console.log('ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  srv.fermer();
  process.exit(bad || errs.length ? 1 : 0);
})();
