// capture de contrôle de la fenêtre « Pendant ton absence » (absence, V17.3, chantier J) : quatre lignes comme la maquette, rendues par le moteur d'aperçu local ;
// à comparer à /home/claude/maquettes/portail-pa1.png.   usage : ./mktest.sh puis node tests/shotabsence.js   → shots/absence-fenetre.png (844 × 390, deviceScaleFactor 2)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const ctx = await b.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true
  });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    window.__noguide = true;
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200));
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    const g = __g(),
      s = g.save,
      h = 36e5;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    g.vilDemo();
    const d0 = s.dev;
    s.dev = true;
    for (const [t, i] of [
      ['taverne', 2],
      ['mine', 3]
    ])
      g.vilPlace(t, ...g.planPlace(t)); // (qualité) leur place du plan (géants) : les parcelles d'avant tombent dans les géants
    s.dev = d0;
    g.terraPlan();
    g.terrDraw();
    g.vilGround();
    // la dernière visite : hier à 23 h (les heures de la maquette)
    const d = new Date();
    d.setDate(d.getDate() - 1);
    d.setHours(23, 0, 0, 0);
    g.ABS.dep = d.getTime();
    const t = Date.now();
    g.absOuvrir([
      {
        html: '<b>Léa</b> a amélioré l’<b>Arsenal</b> au niveau <b>3</b>',
        marque: 'up',
        bat: 'armes',
        t: t - 5 * h,
        h: 'roc_neutre'
      },
      { html: '<b>Max</b> a mis <b>500 or</b> dans la caisse', marque: 'don', t: t - 3 * h, h: 'braise_neutre' },
      {
        html: 'Ta <b>mine</b> a récolté <b>200 or</b> : à récupérer',
        marque: 'rec',
        bat: 'mine',
        tel: 1,
        sous: 'prête à récupérer'
      },
      { html: '<b>Zoé</b> a rejoint ton crew', marque: 'new', t: t - 1 * h, h: 'zephyr_neutre' }
    ]);
  });
  await p.waitForTimeout(600);
  await p.screenshot({ path: 'shots/absence-fenetre.png' });
  // le plein : 5 lignes et « + 1 autre » doivent tenir dans l'écran (le bouton OK visible en bas)
  const fit = await p.evaluate(() => {
    const t = Date.now(),
      L = [];
    for (let i = 0; i < 6; i++)
      L.push({
        html: '<b>Max</b> a mis <b>' + (100 + i) + ' or</b> dans la caisse',
        marque: 'don',
        t: t - (i + 1) * 36e5,
        h: 'braise_neutre'
      });
    document.getElementById('absV').hidden = true;
    __g().ABS.ouv = false;
    __g().absOuvrir(L);
    const r = document.querySelector('#absV .pm-carte').getBoundingClientRect(),
      o = document.querySelector('#absV [data-a=jouer]').getBoundingClientRect();
    return {
      bas: Math.round(r.bottom),
      ok: Math.round(o.bottom),
      haut: Math.round(r.top),
      lignes: document.querySelectorAll('#absV .ab-l').length,
      plus: (document.querySelector('#absV .ab-plus') || {}).textContent
    };
  });
  console.log('plein : ' + JSON.stringify(fit));
  await p.waitForTimeout(300);
  await p.screenshot({ path: 'shots/absence-fenetre-5.png' });
  console.log(errs.length ? 'ERREURS ' + JSON.stringify(errs) : 'capture faite : shots/absence-fenetre.png');
  await b.close();
})();
