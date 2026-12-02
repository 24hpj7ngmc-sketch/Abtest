// Les trois chantiers « absence » ensemble (vérifié à la fusion) : la fenêtre « Pendant ton absence » (J) montre le coffre du jour du Sanctuaire (S)
// et le petit « Y aller › » (Y) ; toucher la ligne du coffre ouvre la page de la série ; toucher « Y aller › » ferme la fenêtre et lance le chemin ;
// toucher une ligne « à récupérer » récupère (l'or monte) ; la bulle du Sanctuaire ouvre la page ; avec « Y aller : non », plus de bouton dans la fenêtre.
//   usage (depuis atelier/, après ./mktest.sh) : node tests/runabsence3.js
const { chromium } = require('playwright');
const path = require('path');
let n = 0,
  bad = 0;
const ok = (nom, c, info) => {
  n++;
  if (!c) bad++;
  console.log((c ? 'ok    ' : 'RATÉ  ') + nom + (c ? '' : ' · ' + JSON.stringify(info)));
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__noguide = true;
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../construit/test.html'));
  await p.waitForTimeout(900);
  const G = (f, a) => p.evaluate(f, a);
  const W = ms => p.waitForTimeout(ms);
  await G(() => {
    const g = __g();
    g.vilDemo();
    g.terraPlan();
    g.terrDraw();
    g.vilGround();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    delete g.save.coffre; // le coffre du jour est prêt
    g.save.coffre = { p: 1 };
    for (const k in g.HV) g.save.hv.s[k] = 0; // rien d'autre de prêt
    g.save.hv.t = Date.now();
    g.save.q = [];
    g.save.hv.s.musee = 200; // le Musée a récolté (le village d'exemple n'a pas de mine)
    g.save.gold = 100;
    g.LB.x = 0;
    g.LB.z = 40;
  });
  await W(400);
  const centre = sel =>
    G(s => {
      const e = document.querySelector(s);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, sel);
  const lignes = () =>
    G(() =>
      [...document.querySelectorAll('#absV [data-i]')].map(e => ({
        t: e.textContent.replace(/\s+/g, ' ').trim(),
        ya: !!e.querySelector('[data-ya]')
      }))
    );
  // 1. la fenêtre : le coffre du jour (S) et une récolte avec « Y aller › » (Y)
  ok('absOuvrir() ouvre la fenêtre', await G(() => __g().absOuvrir()), null);
  await W(500);
  let L = await lignes();
  const iCoffre = L.findIndex(l => /coffre du jour/i.test(l.t)),
    iMine = L.findIndex(l => /musée/i.test(l.t));
  ok('la ligne du coffre du jour (Sanctuaire) est dans la fenêtre', iCoffre >= 0, L);
  ok(
    'la ligne du Musée a son « Y aller › », pas celle du coffre',
    iMine >= 0 && L[iMine].ya && iCoffre >= 0 && !L[iCoffre].ya,
    L
  );
  // 2. toucher « Y aller › » : la fenêtre se ferme, le chemin part
  const by = await G(i => {
    const e = [...document.querySelectorAll('#absV [data-i]')][i].querySelector('[data-ya]');
    const r = e.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, iMine);
  await p.touchscreen.tap(by.x, by.y);
  await W(700);
  let e = await G(() => ({
    ferme: document.getElementById('absV').hidden,
    on: !!(__g().YA && __g().YA.on),
    or: __g().save.gold
  }));
  ok('« Y aller › » ferme la fenêtre et lance le chemin, sans récupérer', e.ferme && e.on && e.or === 100, e);
  await G(() => __g().yAllerStop());
  // 3. toucher la ligne du coffre : la page de la série (S) s'ouvre
  await G(() => __g().absOuvrir());
  await W(500);
  L = await lignes();
  const pc = await G(
    i => {
      const e = [...document.querySelectorAll('#absV [data-i]')][i];
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width * 0.4, y: r.y + r.height / 2 };
    },
    L.findIndex(l => /coffre du jour/i.test(l.t))
  );
  await p.touchscreen.tap(pc.x, pc.y);
  await W(800);
  e = await G(() => ({
    abs: document.getElementById('absV').hidden,
    bat: !document.getElementById('batV').hidden,
    txt: document.getElementById('batV').textContent
  }));
  ok(
    'la ligne du coffre ouvre la page de la série du Sanctuaire',
    e.abs && e.bat && /Coffre du jour/.test(e.txt) && /OUVRIR/i.test(e.txt),
    { abs: e.abs, bat: e.bat, txt: e.txt.slice(0, 120) }
  );
  await G(() => (document.getElementById('batV').hidden = true));
  // 4. toucher la ligne de la mine : elle récupère (l'or monte)
  await G(() => __g().absOuvrir());
  await W(500);
  L = await lignes();
  const pm = await G(
    i => {
      const e = [...document.querySelectorAll('#absV [data-i]')][i];
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width * 0.35, y: r.y + r.height / 2 };
    },
    L.findIndex(l => /musée/i.test(l.t))
  );
  await p.touchscreen.tap(pm.x, pm.y);
  await W(2500);
  e = await G(() => ({ or: __g().save.gold, mine: __g().save.hv.s.musee }));
  ok('toucher la ligne du Musée récupère (l’or monte)', e.or > 100 && !e.mine, e);
  // 5. « Y aller : non » : plus de bouton dans la fenêtre
  await G(() => {
    const g = __g();
    g.save.ya = false;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    g.save.hv.s.musee = 200;
    g.absOuvrir();
  });
  await W(500);
  L = await lignes();
  ok('« Y aller : non » : aucun « Y aller › » dans la fenêtre', L.length && !L.some(l => l.ya), L);
  ok('aucune erreur de page', errs.length === 0, errs);
  console.log(bad ? bad + ' RATÉ sur ' + n : 'tout est ok (' + n + ')');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
