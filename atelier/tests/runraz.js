// (îles d'essai, partie C) « Remettre mon île à zéro » (lobby/raz.js, point 9 de la commande claude/prompt-iles-essai.md) : deux téléphones sur le faux serveur (tests/fauxnuage.js).
// Fred (le chef, un crew céleste) et Maxou (membre, sur l'île de Fred) : de l'or, un village, des dons à la caisse, un décor dans l'appart de Maxou. Le bouton du menu DEV : chez Fred, pas chez Maxou
// (en visite), pas sur une île d'essai ; sans réseau, le message et rien ne bouge ; la double confirmation (le nom tapé) ; après : le perso et l'île de Fred neufs (après rechargement), son code, ses crews,
// ses invitations et le mode DEV gardés, sa sauvegarde de Dernier Toit effacée ; sur le serveur le village et la caisse vides, la marque raz, les membres toujours là (rôles), puis l'île neuve publiée ;
// Maxou (connecté) reçoit l'île vide puis l'île neuve et le message, son décor revient dans son Inventaire, son perso n'a pas bougé, son prochain don repart de zéro ; la marque vue survit à un rechargement.
// usage : ./mktest.sh puis node tests/runraz.js (≈ 1 min 30) ; REGLES=1 : avec les règles du serveur (docs/firebase-regles.json)
require('./en-http.js'); // le stockage tient au rechargement
const { chromium } = require('playwright');
const path = require('path');
const faux = require('./fauxnuage.js');
(async () => {
  const PORT = 19300 + Math.floor(Math.random() * 200),
    srv = faux(PORT, process.env.REGLES ? { regles: require('../docs/firebase-regles.json') } : undefined),
    b = await chromium.launch(),
    errs = [];
  await srv.pret;
  let bad = 0,
    n = 0;
  const ok = (nom, c, d) => {
    n++;
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 700)));
  };
  const mk = async (name, demo) => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.ctx = ctx;
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load|net::|EventSource/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    await p.addInitScript(
      ([port, nm, demo]) => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
        if (!localStorage.getItem('ile5-nom')) localStorage.setItem('ile5-nom', nm);
        window.__nuage = { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' };
        window.__nohv = true;
        if (!demo) window.__nodemo = true;
        window.__autoPanel = false;
        window.__noguide = true;
      },
      [PORT, name, !!demo]
    );
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(900);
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
    };
  // le helper du socle (tests/runbascule.js) : la page qui part n'écrit plus ; si Chromium a vidé le stockage (zz-nonce perdu), on le remet et on recharge (3 essais)
  const recharge = async p => {
    const dump = await G(p, () => {
      localStorage.setItem('zz-nonce', String(Math.random()));
      const d = JSON.stringify(Object.fromEntries(Object.entries(localStorage)));
      Storage.prototype.setItem = Storage.prototype.removeItem = () => {};
      return d;
    });
    for (let i = 0; i < 3; i++) {
      await p.reload();
      await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 60000 });
      await p.waitForTimeout(700);
      if (await G(p, d => localStorage.getItem('zz-nonce') === JSON.parse(d)['zz-nonce'], dump)) return;
      await G(
        p,
        d => {
          localStorage.clear();
          for (const [k, v] of Object.entries(JSON.parse(d))) localStorage.setItem(k, v);
          Storage.prototype.setItem = Storage.prototype.removeItem = () => {};
        },
        dump
      );
    }
  };
  const st = p =>
    G(p, () => {
      const g = __g(),
        ls = JSON.parse(localStorage.getItem('ile5-save') || '{}');
      return {
        uid: g.NUAGE.uid,
        etat: g.NUAGE.etat,
        mon: g.save.monCrew,
        on: g.CREW.on,
        home: g.CREW.home,
        role: g.CREW.role,
        vis: g.VISIT.on,
        gold: g.save.gold || 0,
        az: g.save.az || 0,
        evo: g.save.evo || 1,
        nvil: g.save.vil.length,
        inv: Object.assign({}, g.save.inv),
        hl: JSON.stringify(g.save.hl.terre || {}),
        apd: JSON.parse(JSON.stringify(g.save.apd || {})),
        crews: (g.save.crews || []).map(c => c.c),
        invites: (g.save.invites || []).map(c => c.c),
        dev: !!g.save.dev,
        caisse: g.CREW.caisse,
        razVu: Object.assign({}, g.save.razVu),
        lsRazVu: ls.razVu || {},
        monSync: ls.monSync,
        dt: localStorage.getItem('dernier-toit-v1'),
        toast: document.getElementById('toast').textContent
      };
    });
  const ile = code => (srv.donnees && srv.donnees.iles && srv.donnees.iles[code]) || null;
  const nV = I => (I && I.ile && I.ile.v ? Object.values(I.ile.v).length : 0);
  const devBouton = p =>
    G(p, () => {
      const g = __g();
      g.save.dev = g.save.devOk = true;
      g.save.devOng = 'co'; // (V25.5) l'onglet Construire
      g.ldevDraw();
      return !!document.querySelector('#lDevP [data-a="raz"]:not([disabled])'); // (V25.5) ailleurs, il est là mais éteint
    });

  // ---------- Fred (le chef, île neuve avec son village) et Maxou ----------
  const F = await mk('Fred', true),
    M = await mk('Maxou');
  ok('Fred : son code arrive', await att(async () => (await st(F)).mon, 15000));
  ok('Maxou : son code arrive', await att(async () => (await st(M)).mon, 15000));
  let sf = await st(F),
    sm = await st(M);
  const code = sf.mon;
  // Maxou fait de son île un crew céleste, Fred le rejoint (un crew chez un autre, gardé après la remise à zéro), puis rentre chez lui
  await G(M, () => __g().crewDevenir('Crew Maxou'));
  await G(F, c => __g().crewRejoindre(c), sm.mon);
  ok('Fred rejoint le crew de Maxou', await att(async () => (await st(F)).on, 12000));
  await G(F, () => __g().crewRetour());
  await att(async () => (await st(F)).home, 8000);
  // Fred : son crew céleste, de l'or, de l'Alzium, un héros monté, un Inventaire, une invitation, Dernier Toit, un décor dans l'appart de chez Maxou
  await G(F, () => __g().crewDevenir('Les Testeurs'));
  await G(
    F,
    ([mc]) => {
      const g = __g();
      g.save.gold = 5000;
      g.save.az = 400;
      g.save.hl.terre = { t1: 2 };
      g.save.inv = { lanterne: 3 };
      g.save.invites = [{ c: 'ABCDEFGHJK', n: 'Île de Zoé' }];
      g.save.apd[mc] = [{ t: 'lanterne', p: 'gp', u: 0.5, v: 0.5, r: 0 }];
      g.save.dev = g.save.devOk = true;
      g.persist();
      localStorage.setItem('dernier-toit-v1', '{"cash":777}');
      g.crewCotiser(200);
    },
    [sm.mon]
  );
  // Maxou rejoint le crew de Fred, y va, donne 300 or, pose un décor dans son appart
  await G(M, c => __g().crewRejoindre(c), code);
  ok(
    'Maxou rejoint le crew de Fred (membre, sur son île)',
    await att(async () => {
      const q = await st(M);
      return q.on && q.role === 'membre';
    }, 12000)
  );
  await G(
    M,
    c => {
      const g = __g();
      g.save.gold = 1234;
      g.save.inv = { lanterne: 1 };
      g.save.apd[c] = [{ t: 'lanterne', p: 'gp', u: 0.4, v: 0.6, r: 0 }];
      g.persist();
      g.crewCotiser(300);
    },
    code
  );
  ok(
    'sur le serveur avant : un village, les dons de Fred et de Maxou, le décor de Maxou, le décor de Fred chez Maxou',
    await att(async () => {
      const I = ile(code),
        J = ile(sm.mon);
      return (
        nV(I) > 3 &&
        I.dons &&
        I.dons[sf.uid] === 200 &&
        I.dons[sm.uid] === 300 &&
        I.apparts &&
        I.apparts[sm.uid] &&
        J &&
        J.apparts &&
        J.apparts[sf.uid]
      );
    }, 10000),
    ile(code)
  );
  sm = await st(M);
  ok('Maxou voit la caisse (500)', sm.caisse === 500, sm.caisse);

  // ---------- le bouton ----------
  ok('le bouton « Remettre mon île à zéro » est dans le menu DEV de Fred, chez lui', await devBouton(F));
  ok('… pas dans celui de Maxou (sur l’île d’un autre)', !(await devBouton(M)));
  await G(F, () => localStorage.setItem('ile5-actif', 'e1')); // comme une île d'essai chargée (ESSAI.actif())
  ok('… pas sur une île d’essai', !(await devBouton(F)));
  await G(F, () => localStorage.removeItem('ile5-actif'));
  ok('… et revenu sur la vraie île', await devBouton(F));

  // ---------- la double confirmation ----------
  // (V25.5) zone rouge : deux appuis
  await G(F, () => document.querySelector('#lDevP [data-a="raz"]').click());
  await G(F, () => {
    const v = document.getElementById('razV');
    if (!v || v.hidden) document.querySelector('#lDevP [data-a="raz"]').click();
  });
  const t1 = await G(F, () => {
    const el = document.getElementById('razV');
    return el && !el.hidden ? el.textContent : '';
  });
  ok(
    'la fenêtre dit ce qui est perdu pour lui et pour son pote, et ce qui reste',
    /Remettre mon île à zéro/.test(t1) &&
      /Pour toi : tout est perdu/.test(t1) &&
      /Dernier Toit/.test(t1) &&
      /Pour ton pote/.test(t1) &&
      /leurs dons sont perdus/.test(t1) &&
      /ils restent membres/.test(t1) &&
      /Ce qui reste/.test(t1) &&
      /« Les Testeurs »/.test(t1),
    t1
  );
  await G(F, () => document.querySelector('#razV [data-a="suite"]').click());
  const tape = s =>
    G(
      F,
      s => {
        const i = document.getElementById('razNom');
        i.value = s;
        i.dispatchEvent(new Event('input', { bubbles: true }));
        return !document.querySelector('#razV [data-a="valider"]').disabled;
      },
      s
    );
  ok('deuxième étape : le bouton éteint tant que le nom n’est pas le bon', !(await tape('Les Testeur')));
  ok('… allumé avec le nom (sans compter majuscules ni accents)', await tape('  les   TESTEURS '));

  // ---------- sans réseau ----------
  await F.ctx.setOffline(true);
  await G(F, () => document.querySelector('#razV [data-a="valider"]').click());
  ok(
    'sans réseau : « Pas de réseau : la remise à zéro attendra »',
    await att(
      async () =>
        /Pas de réseau : la remise à zéro attendra/.test(
          await G(F, () => document.querySelector('#razV .raz-msg').textContent)
        ),
      12000
    )
  );
  sf = await st(F);
  ok(
    '… et rien n’a bougé (son or, son village, la caisse sur le serveur ; la sauvegarde s’écrit encore)',
    sf.gold === 4800 && sf.nvil > 3 && ile(code).dons[sm.uid] === 300 && !(await G(F, () => !!window.__bascule)),
    sf
  );
  await F.ctx.setOffline(false);
  await G(F, () =>
    __g()
      .NUAGE.lire('joueurs/' + __g().NUAGE.uid + '/nom')
      .catch(() => {})
  );
  ok('le réseau revient', await att(async () => (await st(F)).etat === 'ok', 15000));
  await G(F, () => document.querySelector('#razV [data-a="annuler"]').click());
  ok('Annuler ferme la fenêtre', await G(F, () => document.getElementById('razV').hidden));

  // ---------- la remise à zéro ----------
  // Maxou est sur l'île : on regarde ce qu'il reçoit (le nombre de bâtiments, toutes les 100 ms)
  await G(M, () => {
    window.__razVus = [];
    setInterval(() => window.__razVus.push(__g().save.vil.length), 100);
  });
  const fait = await G(F, () => __g().razFaire({ sansRecharger: true }));
  ok('razFaire (après la double confirmation) : fait', fait === true);
  await F.waitForTimeout(600); // la copie du téléphone (cache du serveur) est écrite
  let I = ile(code);
  ok(
    'sur le serveur : le village vide (évolution 1), la caisse, les dons, l’appart, le journal effacés, la marque raz',
    I &&
      nV(I) === 0 &&
      +I.ile.e === 1 &&
      !I.dons &&
      !I.dmat &&
      !I.depenses &&
      !I.apparts &&
      !I.journal &&
      !I.acc &&
      !I.metiers &&
      !I.rendu &&
      I.raz > 0,
    I
  );
  ok(
    '… le code, le nom, crew céleste et les membres avec leur rôle restent',
    I.nom === 'Les Testeurs' &&
      I.celeste === 1 &&
      I.chef === sf.uid &&
      I.membres[sf.uid].role === 'chef' &&
      I.membres[sm.uid].role === 'membre',
    I
  );
  ok(
    'son décor chez Maxou est effacé du serveur (son perso repart de zéro)',
    !(ile(sm.mon).apparts && ile(sm.mon).apparts[sf.uid])
  );
  ok(
    'Maxou reçoit l’île vide sans planter, et le message',
    await att(async () => /Le chef a remis l’île à zéro/.test((await st(M)).toast), 8000),
    (await st(M)).toast
  );
  sm = await st(M);
  ok(
    '… son décor est revenu dans son Inventaire, son perso n’a pas bougé, il est toujours membre sur l’île',
    sm.inv.lanterne === 2 &&
      !sm.apd[code] &&
      sm.gold === 934 &&
      sm.on &&
      sm.vis &&
      sm.role === 'membre' &&
      /décor de l’appart est revenu/.test(sm.toast),
    sm
  );
  ok('… la caisse est à 0 chez lui', sm.caisse === 0, sm.caisse);

  // Fred : le rechargement (la page se recharge toute seule hors test)
  await recharge(F);
  sf = await st(F);
  ok(
    'Fred après le rechargement : perso neuf (or, Alzium, héros, Inventaire), île neuve à l’évolution 1',
    sf.gold < 1000 && !sf.az && sf.hl === '{}' && !sf.inv.lanterne && sf.evo === 1 && !Object.keys(sf.apd).length,
    sf
  );
  ok(
    '… son code d’île, son crew chez Maxou, son invitation et le mode DEV sont gardés ; sa sauvegarde de Dernier Toit est effacée',
    sf.mon === code &&
      sf.crews.length === 1 &&
      sf.crews[0] === sm.mon &&
      sf.invites[0] === 'ABCDEFGHJK' &&
      sf.dev &&
      sf.dt === null,
    sf
  );
  ok(
    '… le message à l’arrivée',
    await att(async () => /Ton île est remise à zéro/.test((await st(F)).toast), 4000),
    (await st(F)).toast
  );
  ok(
    'son île neuve gagne sur l’île vide et part au serveur (chez lui, chef)',
    await att(async () => {
      const q = await st(F);
      return q.home && nV(ile(code)) > 3 && q.monSync && q.monSync !== '-';
    }, 15000),
    [await st(F), nV(ile(code))]
  );
  ok(
    'Maxou reçoit ensuite l’île neuve',
    (await att(async () => (await st(M)).nvil > 3, 8000)) &&
      (await G(M, () => window.__razVus.includes(0) && window.__razVus[window.__razVus.length - 1] > 3)),
    await G(M, () => window.__razVus.filter((v, i, a) => i === 0 || a[i - 1] !== v))
  );
  sf = await st(F);
  ok('Fred : la caisse est vide chez lui', sf.caisse === 0, sf.caisse);
  // Maxou donne encore : ses dons d'avant ne reviennent pas
  await G(M, () => __g().crewCotiser(100));
  ok(
    'le prochain don de Maxou repart de zéro (dons = 100 sur le serveur, pas 400)',
    await att(async () => ile(code).dons && ile(code).dons[sm.uid] === 100, 6000),
    ile(code).dons
  );
  // la marque vue est gardée : pas de deuxième message après un rechargement
  sm = await st(M);
  ok('Maxou : la marque vue est dans sa sauvegarde', sm.lsRazVu[code] === I.raz, sm.lsRazVu);
  await recharge(M);
  await M.waitForTimeout(3500);
  sm = await st(M);
  ok(
    '… relue après un rechargement, sans deuxième message',
    sm.razVu[code] === I.raz && !/remis l’île à zéro/.test(sm.toast),
    sm
  );
  ok('aucune erreur de console', errs.length === 0, errs);
  console.log(bad ? bad + ' RATÉ(S) sur ' + n : 'runraz : ' + n + '/' + n + ' ok');
  await b.close();
  srv.fermer();
  process.exit(bad ? 1 : 0);
})();
