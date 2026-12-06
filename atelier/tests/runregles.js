// (crew céleste) les règles du serveur à coller dans Firebase (docs/firebase-regles.json), jugées par le faux serveur (tests/fauxnuage.js + tests/regles.js) :
// ce qu'elles refusent vraiment (lire une île fermée, la rejoindre seule, changer son rôle, écrire l'île en invité…) et ce que le jeu fait quand elles refusent
// (un invité renvoyé chez lui quand l'île ferme, un membre exclu renvoyé, la carte INVITÉ qui dit « fermée »). Le reste du crew sous ces règles :
//   REGLES=1 node tests/runceleste.js ; REGLES=1 node tests/runcrew.js ; REGLES=1 node tests/rundeco.js
const { chromium } = require('playwright');
const path = require('path');
const faux = require('./fauxnuage.js');
const broker = require('./mqbroker.js');
(async () => {
  const PORT = 19700 + Math.floor(Math.random() * 200),
    MQ = 18900 + Math.floor(Math.random() * 90),
    srv = faux(PORT, { regles: require('../docs/firebase-regles.json') }),
    B = await broker.start(MQ),
    b = await chromium.launch(),
    errs = [];
  await srv.pret;
  let nOk = 0,
    nKo = 0;
  const ok = (nom, c, info) => {
    if (c) nOk++;
    else nKo++;
    console.log(
      (c ? 'ok  ' : 'RATÉ ') + nom + (c ? '' : ' — ' + JSON.stringify(info === undefined ? '' : info).slice(0, 400))
    );
  };
  const mk = async nm => {
    const p = await (
      await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
    ).newPage();
    p.on('pageerror', e => errs.push(nm + ' ' + e.message.slice(0, 200)));
    await p.addInitScript(
      ([port, mq, nm]) => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
        if (!localStorage.getItem('ile5-nom')) localStorage.setItem('ile5-nom', nm);
        window.__nuage = { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' };
        window.__mq = ['ws://127.0.0.1:' + mq + '/mqtt'];
        window.__nosel = true;
        window.__nohv = true;
        window.__noguide = true;
      },
      [PORT, MQ, nm]
    );
    await p.goto('file://' + path.resolve('construit/test.html'), { timeout: 120000 });
    await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 60000 });
    await p.waitForTimeout(800);
    return p;
  };
  const G = (p, f, a) => p.evaluate(f, a),
    att = async (f, ms) => {
      for (let t = 0; t < (ms || 15000) / 200; t++) {
        let r = false;
        try {
          r = await f();
        } catch (_) {}
        if (r) return true;
        await new Promise(r => setTimeout(r, 200));
      }
      return false;
    },
    code = p => G(p, () => __g().save.monCrew),
    // une opération du réseau depuis le téléphone : 'ok' ou le statut du refus (401)
    op = (p, f, a) =>
      G(
        p,
        async ([f, a]) => {
          const N = __g().NUAGE;
          try {
            await new Function('N', 'a', 'return (' + f + ')(N, a)')(N, a);
            return 'ok';
          } catch (e) {
            return e.statut || e.message;
          }
        },
        [f.toString(), a]
      ),
    st = p =>
      G(p, () => {
        const g = __g();
        return {
          on: g.CREW.on,
          role: g.CREW.role,
          code: g.CREW.code,
          uid: g.NUAGE.uid,
          msg: (g.CR.msg || '') + ' | ' + ((document.querySelector('.ath-alertes') || {}).textContent || '')
        };
      });
  const A = await mk('Alice'),
    Bo = await mk('Bob');
  ok(
    'Alice et Bob ont créé leur île (les règles laissent créer son île, chef = soi)',
    (await att(async () => !!(await code(A)) && !!(await code(Bo)), 20000)) &&
      srv.donnees.iles[await code(A)].chef === (await st(A)).uid,
    srv.donnees && Object.keys(srv.donnees.iles || {})
  );
  const cA = await code(A),
    uB = (await st(Bo)).uid,
    uA = (await st(A)).uid;
  // ---------- une île seule et fermée ----------
  ok('Bob ne lit pas l’île fermée d’Alice en entier (401)', (await op(Bo, (N, c) => N.lire('iles/' + c), cA)) === 401);
  ok(
    'Bob lit son nom, son chef, crew céleste ou non, ouverte ou non, ses membres',
    (await op(
      Bo,
      (N, c) => Promise.all(['nom', 'chef', 'celeste', 'ouverte', 'membres'].map(k => N.lire('iles/' + c + '/' + k))),
      cA
    )) === 'ok'
  );
  ok(
    'Bob ne se met pas membre d’une île seule (401)',
    (await op(Bo, (N, a) => N.ecrire('iles/' + a.c + '/membres/' + a.u, { nom: 'Bob', role: 'membre', depuis: 1 }), {
      c: cA,
      u: uB
    })) === 401
  );
  ok(
    'Bob n’ouvre pas l’île d’Alice à sa place (401)',
    (await op(Bo, (N, c) => N.ecrire('iles/' + c + '/ouverte', true), cA)) === 401
  );
  await G(Bo, c => __g().crewRejoindre(c), cA);
  ok(
    'le jeu : « Rejoindre » une île seule le dit (sans lire toute l’île)',
    await att(async () => /pas un crew céleste/.test((await st(Bo)).msg), 5000),
    await st(Bo)
  );
  await G(Bo, c => __g().crewInviter(c), cA);
  ok(
    'le jeu : « Venir en invité » dit « Cette île est fermée aux invités »',
    (await att(async () => /fermée aux invités/.test((await st(Bo)).msg), 5000)) && !(await st(Bo)).on,
    await st(Bo)
  );
  // ---------- ouverte : l'invité ----------
  await G(A, () => __g().crewOuvrir(true));
  await A.waitForTimeout(600);
  ok('Alice ouvre son île : Bob la lit en entier', (await op(Bo, (N, c) => N.lire('iles/' + c), cA)) === 'ok');
  await G(Bo, c => __g().crewInviter(c), cA);
  ok(
    'Bob vient en invité',
    await att(async () => (await st(Bo)).on && (await st(Bo)).role === 'invite', 10000),
    await st(Bo)
  );
  ok(
    'l’invité n’écrit pas l’île (le village) : 401',
    (await op(Bo, (N, c) => N.ecrire('iles/' + c + '/ile', { e: 9, v: [], t: '' }), cA)) === 401
  );
  ok(
    'l’invité n’écrit pas dans la caisse : 401',
    (await op(Bo, (N, a) => N.ecrire('iles/' + a.c + '/dons/' + a.u, 50), { c: cA, u: uB })) === 401
  );
  ok(
    'l’invité écrit sa présence (ici) et sa visite au journal',
    (await op(Bo, (N, a) => N.ecrire('iles/' + a.c + '/ici/' + a.u, { nom: 'Bob', t: Date.now(), r: 'invite' }), {
      c: cA,
      u: uB
    })) === 'ok' &&
      (await op(
        Bo,
        (N, a) => N.ajouter('iles/' + a.c + '/journal', { qui: a.u, nom: 'Bob', quoi: 'visite', t: Date.now() }),
        { c: cA, u: uB }
      )) === 'ok'
  );
  ok(
    'mais pas une ligne de journal au nom d’Alice : 401',
    (await op(
      Bo,
      (N, a) => N.ajouter('iles/' + a.c + '/journal', { qui: a.u, nom: 'Alice', quoi: 'don', t: Date.now() }),
      { c: cA, u: uA }
    )) === 401
  );
  // ---------- le chef ferme : l'invité rentre chez lui ----------
  await G(A, () => __g().crewOuvrir(false));
  ok(
    'Alice ferme son île : Bob est renvoyé chez lui avec un message (son flux refusé par les règles)',
    await att(async () => !(await st(Bo)).on && /fermé/.test((await st(Bo)).msg), 15000),
    await st(Bo)
  );
  await G(Bo, () => __g().selOuvrir({ enJeu: true }));
  ok(
    'la carte INVITÉ de Bob dit que l’île est fermée',
    await att(
      async () =>
        /[Ff]ermée aux invités/.test(
          await G(
            Bo,
            c =>
              (document.querySelector('#selV [data-k="' + c + '"]') || document.querySelector('#selV') || {})
                .textContent || '',
            cA
          )
        ),
      8000
    ),
    await G(Bo, () => (document.querySelector('#selV') || {}).textContent)
  );
  await G(Bo, () => __g().selFermer && __g().selFermer());
  // ---------- crew céleste : membre ----------
  await G(A, async () => {
    __g().save.gold = 3000;
    await __g().crewDevenir('Les Dragons');
  });
  await A.waitForTimeout(600);
  await G(Bo, c => __g().crewRejoindre(c), cA);
  ok(
    'Alice devient un crew céleste : Bob le rejoint comme membre',
    await att(async () => (await st(Bo)).on && (await st(Bo)).role === 'membre', 12000),
    await st(Bo)
  );
  ok(
    'le membre ne se nomme pas adjoint lui-même : 401',
    (await op(Bo, (N, a) => N.ecrire('iles/' + a.c + '/membres/' + a.u + '/role', 'adjoint'), { c: cA, u: uB })) === 401
  );
  ok(
    'le membre donne à la caisse (dons/<lui>) mais pas au nom d’Alice : 401',
    (await op(Bo, (N, a) => N.ecrire('iles/' + a.c + '/dons/' + a.u, 10), { c: cA, u: uB })) === 'ok' &&
      (await op(Bo, (N, a) => N.ecrire('iles/' + a.c + '/dons/' + a.u, 10), { c: cA, u: uA })) === 401
  );
  ok(
    'le membre (pas adjoint) n’écrit pas le village : 401',
    (await op(Bo, (N, c) => N.ecrire('iles/' + c + '/ile', { e: 9, v: [], t: '' }), cA)) === 401
  );
  await G(A, u => __g().crewRole(u, 'adjoint'), uB);
  await A.waitForTimeout(600);
  ok(
    'nommé adjoint par le chef, il écrit le village',
    await att(
      async () =>
        (await op(Bo, (N, c) => N.lire('iles/' + c + '/ile').then(I => N.ecrire('iles/' + c + '/ile', I)), cA)) ===
        'ok',
      5000
    )
  );
  await G(A, u => __g().crewExclure(u), uB);
  ok(
    'exclu par le chef : Bob est renvoyé chez lui avec un message',
    await att(async () => !(await st(Bo)).on && /plus partie/.test((await st(Bo)).msg), 15000),
    await st(Bo)
  );
  ok('aucune erreur de page', !errs.length, errs);
  console.log(nOk + ' / ' + (nOk + nKo) + ' ok · refus du serveur ' + srv.etat.stats.refus);
  await b.close();
  await srv.fermer();
  if (B.close) B.close();
  process.exit(nKo ? 1 : 0);
})();
