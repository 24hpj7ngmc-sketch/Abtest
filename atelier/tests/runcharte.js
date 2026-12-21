// (V21.3) La charte du pivert (commun/charte.js) : une seule source pour les couleurs (CHARTE), les classes communes (.pv-…), la page DEV « La charte du pivert ».
// usage : ./mktest.sh puis node tests/runcharte.js   (≈ 5 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0;
  const ok = (nom, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok   ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 932, height: 430 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nohv = true;
    window.__noguide = true;
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(1200);
  const c = await p.evaluate(() => {
    const C = __g().CHARTE;
    return {
      fond: C.C.fond,
      vert: C.C.vert,
      rouge: C.C.rouge,
      outils: Object.keys(C.OUTILS),
      res: Object.keys(C.RES).map(k => C.RES[k].c),
      crew: C.CREW.length,
      num: C.num('#c0703c')
    };
  });
  ok(
    'les couleurs de la charte (fond brun, vert, rouge)',
    c.fond === '#261a12' && c.vert === '#7da35a' && c.rouge === '#c23f55',
    c
  );
  ok('la roue : sept parts', c.outils.join() === 'main,bat,dec,depl,pelle,vue,ile', c.outils);
  ok(
    'ressources : or jaune, éclats lavande, alzium ardoise, marbrufle ivoire',
    c.res.join() === '#dcc35a,#9a8fd0,#6c90bd,#ece9e2',
    c.res
  );
  ok('crew : 6 couleurs ; en nombre pour three.js', c.crew === 6 && c.num === 0xc0703c, c);
  const pl = await p.evaluate(() => {
    document.getElementById('premV').hidden = true;
    document.getElementById('lDevP').hidden = false;
    __g().save.devOng = 'tq'; // (V25.5) « La charte du pivert » est dans l'onglet Technique
    __g().ldevDraw();
    document.querySelector('#lDevP [data-a=charte]').click();
    const d = document.getElementById('pvPlanche');
    const r = {
      vu: !!d && !d.hidden,
      vars: getComputedStyle(document.documentElement).getPropertyValue('--pv-cannelle').trim(),
      blocs: d ? d.querySelectorAll('.pv-pl-bloc').length : 0
    };
    d.querySelector('[data-a=pvx]').click();
    r.ferme = d.hidden;
    return r;
  });
  ok('page DEV : la planche s’ouvre (8 blocs) et se ferme', pl.vu && pl.blocs === 8 && pl.ferme, pl);
  ok('les variables CSS (--pv-…) sont posées', pl.vars === '#c0703c', pl);
  ok('aucune erreur dans la page', !errs.length, errs);
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
