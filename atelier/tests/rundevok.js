// V15.0 : le mode dev est caché. Réglages de la carte : ni « Mode dev » ni « Outils dev » ; 5 touches rapides (moins de 3 s) sur le numéro de version
// les débloquent (toast « Mode dev débloqué », champ save.devOk gardé), 5 autres les recachent ; la Maison (établi) suit ; les jeux reçoivent devOk.
//   usage : ./mktest.sh puis node tests/rundevok.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  await p.addInitScript(() => {
    // première ouverture : une vieille sauvegarde qui avait le mode dev allumé, sans devOk
    if (!localStorage.getItem('ile5-save'))
      localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"elAll":1,"dev":true}');
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
  });
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ok = (n, c, d) => {
      if (!c) bad++;
      console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
    };
  const ouvre = async () => {
    await G(() => document.getElementById('mini').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
    await W(700);
    // V16.1 : le numéro de version est en bas de la page Paramètres du menu de la carte
    await G(() => document.querySelector('#mapOpt [data-onglet=param]').click());
    await W(100);
  };
  const ferme = async () => {
    await G(() => document.querySelector('#mapOpt [data-a=close]').click());
    await W(100);
  };
  // V15.3 : de vrais touchers (écran tactile simulé iPhone), sur le centre de la zone « numéro de version »
  const touche = async n => {
    for (let i = 0; i < n; i++) {
      const r = await G(() => {
        const b = document.getElementById('mapVer').getBoundingClientRect();
        return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      });
      await p.touchscreen.tap(r.x, r.y);
      await W(60);
    }
  };
  const vu = () =>
    G(() => ({
      devm: !!document.querySelector('#mapOpt [data-a=devm]'),
      dev: !!document.querySelector('#mapOpt [data-a=dev]'),
      bdev: !document.getElementById('bDev').hidden,
      ok: __g().save.devOk === true,
      on: __g().save.dev === true,
      ver: /V\d+\.\d+/.test(document.getElementById('mapVer').textContent),
      toast: document.querySelector('.ath-toast, #toast')
        ? document.querySelector('.ath-toast, #toast').textContent
        : ''
    }));
  const sauve = () => G(() => JSON.parse(localStorage.getItem('ile5-save') || '{}'));

  // (V22.4) la page servie en http (adresse inventée), comme runbascule : Chromium vide souvent le stockage des pages file:// au rechargement
  const fs = require('fs');
  await p.route('http://jv.test/**', r => {
    const f = path.resolve('construit', decodeURIComponent(new URL(r.request().url()).pathname).slice(1));
    if (!f.startsWith(path.resolve('construit')) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: f.endsWith('.html') ? 'text/html' : 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
  await p.goto('http://jv.test/test.html');
  await W(900);
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  let r = await G(() => ({ ok: __g().save.devOk === true, on: __g().save.dev === true }));
  ok('une sauvegarde au mode dev allumé mais sans devOk se charge coupée', !r.ok && !r.on, r);
  await ouvre();
  r = await vu();
  ok(
    'réglages de la carte : ni « Mode dev » ni « Outils dev » ; le numéro de version est là',
    !r.devm && !r.dev && r.ver,
    r
  );
  await touche(4);
  await W(4300);
  await touche(1);
  r = await vu();
  ok('4 touches, une pause de plus de 4 s, puis 1 : pas débloqué', !r.ok && !r.bdev, r);
  const zone = await G(() => {
    const b = document.getElementById('mapVer'),
      r = b.getBoundingClientRect();
    return { h: r.height, ta: getComputedStyle(b).touchAction };
  });
  ok(
    'la zone du numéro de version fait au moins 44 px, touch-action: manipulation',
    zone.h >= 44 && zone.ta === 'manipulation',
    zone
  );
  await G(() => {
    window.__toasts = [];
    new MutationObserver(() => window.__toasts.push(document.body.innerText.length)).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  });
  await touche(5);
  await W(150);
  r = await vu();
  ok(
    '5 touches rapides : devOk posé, et toujours ni « Mode dev » ni « Outils dev » dans la carte (V16.1)',
    r.ok && !r.devm && !r.dev,
    r
  );
  ok(
    'aucun message (« débloqué », « encore… ») : le secret reste secret',
    !/débloqué|encore \d|Mode dev caché/.test(await G(() => document.body.innerText))
  );
  ok('le bouton DEV est apparu sous la mini-carte', await G(() => !document.getElementById('bDev').hidden));
  ok('le déverrouillage est gardé dans la sauvegarde', (await sauve()).devOk === true);
  r = await vu();
  ok('débloquer allume aussi le mode dev (le bouton DEV sous la mini-carte ouvre les outils)', r.on && r.bdev, r);
  const co = await G(() => ({ i: __g().ileOpts('feu') }));
  ok('L’Île reçoit dev et devOk', co.i.dev === true && co.i.devOk === true, { dev: co.i.dev, devOk: co.i.devOk });
  await touche(5);
  await W(150);
  r = await vu();
  ok('5 touches de plus : tout est caché de nouveau, le mode dev est coupé', !r.ok && !r.on && !r.bdev, r);
  ok('le recachage est gardé', (await sauve()).devOk === false && (await sauve()).dev === false);
  const co2 = await G(() => __g().ileOpts('feu'));
  ok('L’Île ne reçoit plus dev', co2.dev === false && co2.devOk === false, { dev: co2.dev, devOk: co2.devOk });
  await touche(5);
  await W(150);
  await ferme();

  // la Maison : sans déverrouillage l'établi n'offre rien
  await G(() => {
    __g().save.devOk = false;
    __g().save.dev = false;
  });
  const maison = await G(() => {
    const g = __g();
    g.homeOpen('dev');
    const row = document.querySelector('#batV [data-k=dev]');
    return { btn: !!row.querySelector('button'), t: row.textContent };
  });
  ok('la Maison, établi verrouillé : plus de bouton « Mode dev »', !maison.btn && !/Mode dev/.test(maison.t), maison);
  await G(() => {
    __g().save.devOk = true;
  });
  const maison2 = await G(() => {
    __g().homeOpen('dev');
    const row = document.querySelector('#batV [data-k=dev]');
    return { btn: !!row.querySelector('button'), t: row.textContent };
  });
  ok(
    'la Maison, déverrouillé : le bouton « Mode dev » est de retour',
    maison2.btn && /Mode dev/.test(maison2.t),
    maison2
  );

  // rechargement : le déverrouillage reste
  await G(() => {
    __g().save.devOk = true;
    __g().persist();
  });
  await p.reload();
  await W(900);
  r = await G(() => ({ ok: __g().save.devOk === true }));
  ok('après rechargement : devOk est gardé', r.ok, r);
  await G(() => {
    __g().save.devOk = false;
    __g().save.dev = false;
    __g().persist();
  });
  await p.reload();
  await W(900);
  r = await G(() => ({ ok: __g().save.devOk === true, on: __g().save.dev === true }));
  ok('après rechargement : caché reste caché', !r.ok && !r.on, r);

  console.log('ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  process.exit(bad ? 1 : 0);
})();
