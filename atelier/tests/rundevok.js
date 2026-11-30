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
  };
  const ferme = async () => {
    await G(() => document.querySelector('#mapOpt [data-a=close]').click());
    await W(100);
  };
  const touche = n =>
    G(k => {
      for (let i = 0; i < k; i++) document.getElementById('mapVer').click();
    }, n);
  const vu = () =>
    G(() => ({
      devm: !!document.querySelector('#mapOpt [data-a=devm]'),
      dev: !!document.querySelector('#mapOpt [data-a=dev]'),
      ok: __g().save.devOk === true,
      on: __g().save.dev === true,
      ver: /V15\.0/.test(document.getElementById('mapVer').textContent),
      toast: document.querySelector('.ath-toast, #toast')
        ? document.querySelector('.ath-toast, #toast').textContent
        : ''
    }));
  const sauve = () => G(() => JSON.parse(localStorage.getItem('ile5-save') || '{}'));

  await p.goto('file://' + path.resolve('construit/test.html'));
  await W(900);
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  let r = await G(() => ({ ok: __g().save.devOk === true, on: __g().save.dev === true }));
  ok('une sauvegarde au mode dev allumé mais sans devOk se charge coupée', !r.ok && !r.on, r);
  await ouvre();
  r = await vu();
  ok(
    'réglages de la carte : ni « Mode dev » ni « Outils dev » ; le numéro de version est là (V15.0)',
    !r.devm && !r.dev && r.ver,
    r
  );
  await touche(4);
  await W(3300);
  await touche(1);
  r = await vu();
  ok('4 touches, une pause de plus de 3 s, puis 1 : pas débloqué', !r.ok && !r.devm, r);
  await touche(5);
  await W(150);
  r = await vu();
  ok('5 touches rapides : « Mode dev » apparaît, devOk posé', r.ok && r.devm, r);
  ok('un toast « Mode dev débloqué »', /Mode dev débloqué/.test(await G(() => document.body.innerText)), r.toast);
  ok('le déverrouillage est gardé dans la sauvegarde', (await sauve()).devOk === true);
  await G(() => document.querySelector('#mapOpt [data-a=devm]').click());
  await W(150);
  r = await vu();
  ok('« Mode dev » allume le mode dev, « Outils dev » apparaît', r.on && r.dev, r);
  const co = await G(() => ({ i: __g().ileOpts('feu') }));
  ok('L’Île reçoit dev et devOk', co.i.dev === true && co.i.devOk === true, { dev: co.i.dev, devOk: co.i.devOk });
  await touche(5);
  await W(150);
  r = await vu();
  ok('5 touches de plus : tout est caché de nouveau, le mode dev est coupé', !r.ok && !r.on && !r.devm && !r.dev, r);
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
    g.homeDraw();
    const row = document.querySelector('#homeB [data-k=dev]');
    return { btn: !!row.querySelector('button'), t: row.textContent };
  });
  ok('la Maison, établi verrouillé : plus de bouton « Mode dev »', !maison.btn && !/Mode dev/.test(maison.t), maison);
  await G(() => {
    __g().save.devOk = true;
  });
  const maison2 = await G(() => {
    __g().homeDraw();
    const row = document.querySelector('#homeB [data-k=dev]');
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
