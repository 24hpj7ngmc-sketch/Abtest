// (îles d'essai) le socle des sauvegardes (src/interface/bascule.js, ESSAI) : chaque île d'essai a sa sauvegarde (lobby et Dernier Toit), rien ne passe de l'une à l'autre,
// et une page coupée au milieu d'un changement d'île ne perd rien (point 5 de la commande) ; une sauvegarde d'avant se charge telle quelle (point 10).
// usage : ./mktest.sh puis node tests/runbascule.js (≈ 30 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let nOk = 0,
    nKo = 0;
  const ok = (n, c, d) => {
    if (c) nOk++;
    else nKo++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 400)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  // une sauvegarde « d'avant » (V18.8) : de l'or, un village, un code d'île, Dernier Toit
  const AVANT = {
    shards: 300,
    lv: {},
    gold: 777,
    vil: [{ t: 'hall', x: 0, z: -1, r: Math.PI, l: 1, id: 1 }],
    monCrew: 'ABCDEFGHJK',
    crews: [{ c: 'KMNPQRSTUV', n: 'Les Dragons' }]
  };
  await p.addInitScript(av => {
    if (!localStorage.getItem('zz-init')) {
      localStorage.setItem('zz-init', '1');
      localStorage.setItem('ile5-save', JSON.stringify(av));
      localStorage.setItem('dernier-toit-v1', '{"dt":"vrai"}');
    }
    window.__nosel = true;
    window.__nohv = true;
    window.__noguide = true;
    window.__nuage = false;
  }, AVANT);
  const G = (f, a) => p.evaluate(f, a);
  // recharger sans se faire avoir par Chromium (il vide parfois le stockage des pages file://) : la page qui part n'écrit plus, et si le stockage revient vide on le remet
  const recharge = async () => {
    const dump = await G(() => {
      localStorage.setItem('zz-nonce', String(Math.random())); // l'initialisation de la page ne le pose jamais : s'il manque, le stockage a été vidé
      const d = JSON.stringify(Object.fromEntries(Object.entries(localStorage)));
      Storage.prototype.setItem = Storage.prototype.removeItem = () => {};
      return d;
    });
    for (let i = 0; i < 3; i++) {
      await p.reload();
      await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 60000 });
      await p.waitForTimeout(700);
      if (await G(d => localStorage.getItem('zz-nonce') === JSON.parse(d)['zz-nonce'], dump)) return;
      await G(d => {
        localStorage.clear();
        for (const [k, v] of Object.entries(JSON.parse(d))) localStorage.setItem(k, v);
        Storage.prototype.setItem = Storage.prototype.removeItem = () => {};
      }, dump);
    }
  };
  const etat = () =>
    G(() => {
      const g = __g();
      return {
        actif: ESSAI.actif(),
        gold: g.save.gold || 0,
        nvil: (g.save.vil || []).length,
        mon: g.save.monCrew,
        crews: (g.save.crews || []).length,
        dt: localStorage.getItem('dernier-toit-v1'),
        dev: !!g.save.dev,
        journal: localStorage.getItem('ile5-bascule')
      };
    });
  // (ménage du 09/12) la page servie en http (une adresse inventée) : Chromium vide souvent le stockage des pages file:// au rechargement, plus souvent depuis
  // que la page de test charge plus vite (sans les polices de Google) ; le stockage d'une page http n'est jamais vidé (recharge() reste, par prudence)
  const fs = require('fs');
  await p.route('http://jv.test/**', r => {
    const f = path.resolve('construit', decodeURIComponent(new URL(r.request().url()).pathname).slice(1));
    if (!f.startsWith(path.resolve('construit')) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: f.endsWith('.html') ? 'text/html' : 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
  await p.goto('http://jv.test/test.html');
  await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 60000 });
  await p.waitForTimeout(700);
  let s = await etat();
  ok(
    '10. une sauvegarde d’avant se charge telle quelle : la vraie île (or, village, code, crews, Dernier Toit)',
    s.actif === '' &&
      s.gold === 777 &&
      s.nvil >= 1 &&
      s.mon === 'ABCDEFGHJK' &&
      s.crews === 1 &&
      s.dt === '{"dt":"vrai"}',
    s
  );
  // le mode DEV allumé sur la vraie île : il suit dans les îles d'essai
  await G(() => {
    __g().save.dev = true;
    __g().save.devOk = true;
    __g().persist();
  });
  // ---------- une île d'essai neuve ----------
  const e1 = await G(() => ESSAI.creer('neuve').id);
  await G(id => ESSAI.aller(id, { test: 1 }, { sansRecharger: true }), e1);
  await recharge();
  s = await etat();
  ok(
    'Y aller sur une île d’essai neuve : sa propre sauvegarde (pas d’or de la vraie, pas de village, pas de code, pas de Dernier Toit), le mode DEV suit',
    s.actif === e1 && s.gold !== 777 && !s.mon && s.crews === 0 && s.dt === null && s.dev,
    s
  );
  // (fusion avec les parties A et B) le lobby prend lui-même ce qu'il y avait à faire en arrivant (lobbyEnter → essaiArrivee) : lu une seule fois, il n'y est plus
  ok(
    'en arrivant : ce qu’il fallait faire a été pris par le jeu, une seule fois (ESSAI.apres)',
    (await G(() => localStorage.getItem('ile5-apres'))) === null && (await G(() => ESSAI.apres())) === null
  );
  ok('la vraie sauvegarde attend dans son tiroir (ESSAI.vraie)', (await G(() => ESSAI.vraie().gold)) === 777);
  // il dépense, il joue à Dernier Toit, sur l'île d'essai
  await G(() => {
    __g().save.gold = 55;
    __g().persist();
    localStorage.setItem('dernier-toit-v1', '{"dt":"essai"}');
  });
  await G(() => ESSAI.aller('', null, { sansRecharger: true }));
  await recharge();
  s = await etat();
  ok(
    '3. retour sur la vraie île : son or, son village, son code et Dernier Toit n’ont pas bougé',
    s.actif === '' && s.gold === 777 && s.nvil >= 1 && s.mon === 'ABCDEFGHJK' && s.dt === '{"dt":"vrai"}',
    s
  );
  await G(id => ESSAI.aller(id, null, { sansRecharger: true }), e1);
  await recharge();
  s = await etat();
  ok(
    '4. l’île d’essai est comme il l’a laissée (or 55, Dernier Toit d’essai)',
    s.actif === e1 && s.gold === 55 && s.dt === '{"dt":"essai"}',
    s
  );
  // fermer l'appli sur l'île d'essai et la rouvrir : la même
  await recharge();
  s = await etat();
  ok('4. l’appli rouverte sur l’île d’essai : la même sauvegarde', s.actif === e1 && s.gold === 55, s);
  await G(() => ESSAI.aller('', null, { sansRecharger: true }));
  await recharge();
  // ---------- une copie de son île ----------
  const e2 = await G(() => ESSAI.creer('copie').id);
  await G(id => ESSAI.aller(id, null, { sansRecharger: true }), e2);
  await recharge();
  s = await etat();
  ok(
    'copie de mon île : son or et son village, sans son code ni ses crews (un nouveau code viendra), Dernier Toit copié',
    s.actif === e2 && s.gold === 777 && s.nvil >= 1 && !s.mon && s.crews === 0 && s.dt === '{"dt":"vrai"}',
    s
  );
  await G(() => {
    __g().save.gold = 1;
    __g().persist();
  });
  await G(() => ESSAI.aller('', null, { sansRecharger: true }));
  await recharge();
  ok('la copie dépensée ne touche pas la vraie île', (await etat()).gold === 777);
  // ---------- 5. une page coupée au milieu d'un changement d'île ----------
  for (const [coupe, attendu] of [
    [1, ''],
    [2, e1],
    [3, e1]
  ]) {
    await G(([id, c]) => ESSAI.aller(id, null, { coupe: c, sansRecharger: true }), [e1, coupe]);
    await recharge();
    s = await etat();
    ok(
      '5. coupée après l’étape ' +
        coupe +
        ' : ' +
        (attendu
          ? 'le changement est terminé au rechargement (île d’essai, or 55)'
          : 'on reste sur la vraie île (or 777)'),
      s.actif === attendu && s.gold === (attendu ? 55 : 777) && !s.journal,
      s
    );
    if (attendu) {
      await G(() => ESSAI.aller('', null, { sansRecharger: true }));
      await recharge();
    }
    s = await etat();
    ok(
      '   … et la vraie île est intacte (or 777, code, Dernier Toit)',
      s.actif === '' && s.gold === 777 && s.mon === 'ABCDEFGHJK' && s.dt === '{"dt":"vrai"}',
      s
    );
  }
  ok(
    'l’île d’essai aussi (or 55)',
    (await G(id => JSON.parse(localStorage.getItem('ile5-slot/' + id + '/ile5-save')).gold, e1)) === 55
  );
  // ---------- jeter ----------
  ok(
    'jeter une île d’essai : sa sauvegarde et son entrée partent ; jamais la vraie',
    (await G(
      id =>
        ESSAI.jeter(id) &&
        !localStorage.getItem('ile5-slot/' + id + '/ile5-save') &&
        !ESSAI.info(id) &&
        !ESSAI.jeter('vraie') &&
        !ESSAI.jeter(''),
      e2
    )) === true
  );
  ok(
    '6 îles d’essai à soi au plus',
    (await G(() => {
      let n = 0;
      while (ESSAI.creer('neuve')) n++;
      return ESSAI.liste().filter(o => o.sorte === 'mien').length;
    })) === 6
  );
  ok('aucune erreur de page', !errs.length, errs);
  console.log(nOk + ' / ' + (nOk + nKo) + ' ok');
  await b.close();
  process.exit(nKo ? 1 : 0);
})();
