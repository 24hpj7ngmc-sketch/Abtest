// (îles d'essai, partie C) la capture de la fenêtre de confirmation de « Remettre mon île à zéro » (lobby/raz.js), téléphone couché 844 × 390, deviceScaleFactor 2, page avec le dessin.
//   usage : ./mktest.sh puis node tests/shotraz.js → shots/raz-confirmation.png (la première fenêtre : ce qui est perdu pour lui et ses 2 potes) et shots/raz-nom.png (il tape le nom de l'île)
//   Sans serveur : son île (village d'une île neuve) est « Les Testeurs », un crew céleste à trois (CR.hv posé par le script, comme le serveur l'aurait rendu).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    errs = [];
  fs.mkdirSync('shots', { recursive: true });
  const ctx = await b.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 200)));
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
    localStorage.setItem('ile5-nom', 'Fred');
    window.__nohv = true;
    window.__noguide = true;
    window.__autoPanel = false;
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'), { timeout: 120000 });
  await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 60000 });
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    const g = __g(),
      t = Date.now();
    for (const id of ['premV', 'selV']) {
      const e = document.getElementById(id);
      if (e) e.hidden = true;
    }
    g.save.dev = g.save.devOk = true;
    g.CR.hv = {
      nom: 'Les Testeurs',
      chef: 'fred',
      celeste: 1,
      membres: {
        fred: { nom: 'Fred', role: 'chef', depuis: t - 9e6 },
        maxou: { nom: 'Maxou', role: 'adjoint', depuis: t - 5e6 },
        lea: { nom: 'Léa', role: 'membre', depuis: t - 2e6 }
      }
    };
    g.razOuvrir();
  });
  await p.waitForTimeout(400);
  await p.screenshot({ path: 'shots/raz-confirmation.png' });
  await p.evaluate(() => {
    __g().razAction('suite');
    const i = document.getElementById('razNom');
    i.value = 'Les Testeurs';
    i.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: 'shots/raz-nom.png' });
  console.log('shots/raz-confirmation.png, shots/raz-nom.png' + (errs.length ? ' · ' + errs.join(' | ') : ''));
  await b.close();
})();
