// (V18.2) L'Atelier des bâtisseurs ne peut pas disparaître : c'est la seule façon de bâtir. « Tout ranger » le garde ; le Marteau refuse de le ranger ;
// s'il manque sur ton île (pas de parcelle libre à son arrivée…), il revient au chargement, sur une parcelle ou à la première place libre autour du village.
// usage : ./mktest.sh puis node tests/runatelierreste.js   (≈ 10 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0;
  const ok = (nom, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nohv = true;
    window.__noguide = true;
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(1200);
  const G = (f, a) => p.evaluate(f, a);
  const r = await G(() => {
    const g = __g(),
      o = {};
    document.getElementById('premV').hidden = true;
    o.depart = g.hasB('atelier');
    // « Tout ranger »
    g.vilClear();
    o.rangerTout = g.hasB('atelier');
    o.resteSeul = g.save.vil.filter(B => !B.o).map(B => B.t);
    // le Marteau : ranger l'Atelier
    const A = g.save.vil.find(B => B.t === 'atelier');
    g.LB.takeB = A;
    g.lobAct(3);
    o.marteau = g.hasB('atelier');
    // il manque (une vieille version l'a retiré) : il revient au chargement
    g.vilDel(A);
    o.parti = !g.hasB('atelier');
    g.atelierInstall();
    o.revenu = g.hasB('atelier');
    // plus aucune parcelle : il trouve une place autour du village
    g.vilDel(g.save.vil.find(B => B.t === 'atelier'));
    const P = g.PLOTS.splice(0);
    g.atelierInstall();
    g.PLOTS.push(...P);
    const B = g.save.vil.find(B => B.t === 'atelier');
    o.horsParcelle = !!B && !P.some(q => Math.hypot(q.x - B.x, q.z - B.z) < 0.5);
    o.place = B ? [Math.round(B.x), Math.round(B.z)] : null;
    o.unSeul = g.save.vil.filter(B => B.t === 'atelier').length;
    // (V18.5) plus aucune Carrière : une revient ; la dernière ne se range pas
    for (const C of g.save.vil.filter(B => B.t === 'carriere')) g.vilDel(C);
    g.atelierInstall();
    o.carriere = g.save.vil.filter(B => B.t === 'carriere').length;
    g.LB.takeB = g.save.vil.find(B => B.t === 'carriere');
    g.lobAct(3);
    o.carriereReste = g.save.vil.filter(B => B.t === 'carriere').length;
    return o;
  });
  ok('au départ, l’Atelier est sur l’île', r.depart, r);
  ok(
    '« Tout ranger » garde l’Atelier et une Carrière (et seulement eux)',
    r.rangerTout && r.resteSeul.sort().join() === 'atelier,carriere',
    r.resteSeul
  );
  ok('le Marteau ne range pas l’Atelier', r.marteau);
  ok('s’il manque, il revient au chargement', r.parti && r.revenu, r);
  ok('plus de parcelle libre : posé ailleurs, une seule fois', r.horsParcelle && r.unSeul === 1, r);
  ok('plus aucune Carrière : une revient ; la dernière ne se range pas', r.carriere === 1 && r.carriereReste === 1, r);
  for (const e of errs) console.log(e);
  console.log(bad || errs.length ? bad + ' raté(s), ' + errs.length + ' erreur(s)' : 'tout est bon');
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
