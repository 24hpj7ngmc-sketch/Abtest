// test des gains qui volent et des compteurs du bandeau (pastilles, chantier G) : une bulle (or) → des pièces vers [data-k=or], l'affiché ne bouge pas avant l'arrivée,
// puis finit sur le total (« +150 », compteur allumé) ; cinq appels rapides → bon total ; une dépense → « −600 » rouge, sans pièces ; les éclats (cristaux) ;
// un retour de partie simulé (attend la fin des panneaux) ; le changement de héros sans animation ; rien ne bloque (la caméra tourne pendant le vol) ; le garde-fou.
//   usage : ./mktest.sh puis node tests/rungains.js (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.addInitScript(() => {
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
  });
  await p.goto('file://' + path.resolve(process.env.PAGE || 'construit/test.html'));
  await p.waitForTimeout(800);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ok = (n, c, d) => {
      console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
      if (!c) ko++;
    };
  let ko = 0;
  await G(() => {
    const g = __g();
    g.vilDemo();
    g.save.gold = 1000;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    // un enregistreur : à chaque 30 ms, ce que montre le compteur d'or et d'éclats
    window.__rec = [];
    clearInterval(window.__recT);
    window.__recT = setInterval(() => {
      const r = k => {
        const s = document.querySelector('#band [data-k=' + k + ']');
        return s
          ? {
              v: +s.querySelector('b').textContent,
              br: s.classList.contains('brille') ? (s.classList.contains('moins') ? 'moins' : 'plus') : '',
              dl: (s.querySelector('i.dl') || {}).textContent || ''
            }
          : null;
      };
      window.__rec.push({ t: performance.now(), or: r('or'), ecl: r('ecl'), n: document.querySelectorAll('#volC .gv-p').length });
    }, 30);
  });
  const mine = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'mine') || g.save.vil[0],
        L = g.LB;
      L.x = B.x;
      L.z = B.z + 9;
      L.y = g.hAt(L.x, L.z);
      L.yaw = 0;
      L.pitch = -0.1;
      return B.id;
    });
  const rec = () => G(() => (window.__rec.length = 0));
  const R = () => G(() => window.__rec.slice());
  const aff = () => G(() => ({ or: __g().GV.aff.or, ecl: __g().GV.aff.ecl, vrai: __g().save.gold, sh: __g().save.sh[__g().getHero()], ret: __g().GV.retenu, vols: __g().GV.vols.length }));
  await mine();
  await W(1200);
  let a = await aff();
  ok('au chargement : affiché = vrai, rien de retenu', a.or === a.vrai && a.ecl === a.sh && !a.ret.or && !a.ret.ecl, a);
  ok('#volC est le dernier enfant de la racine de l’ATH, sans toucher', await G(() => { const c = document.getElementById('volC'); return c && c === __g().ath.racine.lastElementChild && getComputedStyle(c).pointerEvents === 'none'; }));

  // ---- une bulle : +150 or
  await rec();
  await G(() => { const g = __g(), B = g.save.vil.find(B => B.t === 'mine') || g.save.vil[0]; g.save.gold += 150; g.gainsVol({ de: B, or: 150 }); });
  await W(120);
  a = await aff();
  const n1 = await G(() => document.querySelectorAll('#volC .gv-p').length);
  ok('des pièces dans #volC (5 à 8)', n1 >= 5 && n1 <= 8, n1);
  ok('l’or affiché n’a pas bougé avant l’arrivée', a.or === 1000 && a.ret.or === 150, a);
  await W(1800);
  a = await aff();
  ok('l’or finit sur le total (1150), plus rien de retenu', a.or === 1150 && a.vrai === 1150 && !a.ret.or && !a.vols, a);
  let r = await R();
  const pre = r.filter(x => x.or && x.or.v === 1000),
    mont = r.filter(x => x.or && x.or.v > 1000 && x.or.v < 1150);
  ok('pendant le vol le compteur reste à 1000, puis monte par étapes', pre.length >= 5 && mont.length >= 3, [pre.length, mont.length]);
  ok('« +150 » et compteur allumé (plus) pendant la montée', mont.every(x => x.or.br === 'plus' && x.or.dl === '+150') && r.some(x => x.or && x.or.v === 1150 && x.or.dl === '+150'), mont.slice(0, 2));
  const posPiece = r.some(x => x.n > 0);
  ok('les pièces ont été vues en vol', posPiece);
  await W(1300);
  r = await R();
  const fin = r[r.length - 1];
  ok('le compteur s’éteint, le delta part', fin.or.br === '' && fin.or.dl === '' && fin.or.v === 1150, fin.or);
  ok('plus aucune pièce dans #volC', await G(() => document.querySelectorAll('#volC > *').length === 0));

  // ---- cinq appels rapides
  await G(() => { const g = __g(), B = g.save.vil.find(B => B.t === 'mine') || g.save.vil[0]; for (let i = 0; i < 5; i++) { g.save.gold += 40; g.gainsVol({ de: B, or: 40 }); } });
  await W(2800);
  a = await aff();
  ok('5 appels rapides : bon total (1350)', a.or === 1350 && a.vrai === 1350 && !a.ret.or && !a.vols, a);

  // ---- une dépense
  await rec();
  await G(() => { __g().save.gold -= 600; });
  await W(1200);
  r = await R();
  a = await aff();
  const moins = r.filter(x => x.or && x.or.br === 'moins' && x.or.dl === '\u2212600');
  ok('dépense : « −600 » et compteur rouge', moins.length >= 5, r.map(x => x.or).filter(x => x && x.dl).slice(0, 2));
  ok('dépense : aucune pièce', r.every(x => x.n === 0));
  ok('dépense : l’or finit à 750', a.or === 750 && a.vrai === 750, a);
  await W(1200);
  r = await R();
  ok('dépense : le rouge s’éteint', r[r.length - 1].or.br === '' && r[r.length - 1].or.dl === '');

  // ---- les éclats : cristaux
  await rec();
  const sh0 = (await aff()).sh;
  await G(() => { const g = __g(); g.save.sh[g.getHero()] += 80; g.gainsVol({ de: null, ecl: 80 }); });
  await W(120);
  ok('éclats : des cristaux (pas de pièces)', await G(() => document.querySelectorAll('#volC .gv-e').length >= 5 && !document.querySelector('#volC .gv-p:not(.gv-e)')));
  ok('éclats : l’affiché attend', (await aff()).ecl === sh0);
  await W(2000);
  a = await aff();
  r = await R();
  ok('éclats : finissent sur le total, « +80 » vu', a.ecl === sh0 + 80 && r.some(x => x.ecl && x.ecl.dl === '+80' && x.ecl.br === 'plus'), a);
  await W(1200);

  // ---- un geste de caméra pendant le vol
  const y0 = await G(() => __g().LB.yaw);
  await G(() => { const g = __g(); g.save.gold += 100; g.gainsVol({ de: null, or: 100 }); });
  await W(150);
  await G(() => {
    const c = document.getElementById('game'),
      o = { pointerId: 7, clientX: 600, clientY: 200, bubbles: true };
    c.dispatchEvent(new PointerEvent('pointerdown', o));
    c.dispatchEvent(new PointerEvent('pointermove', Object.assign({}, o, { clientX: 520 })));
  });
  await W(300);
  await G(() => document.getElementById('game').dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, bubbles: true })));
  ok('la caméra tourne pendant le vol', Math.abs((await G(() => __g().LB.yaw)) - y0) > 0.01, y0);
  await W(1800);
  a = await aff();
  ok('… et le total est juste (750 + 100 = 850)', a.or === 850 && a.vrai === 850, a);

  // ---- un retour de partie simulé : le jeu a été ouvert, l'affiché n'a pas bougé, un panneau est encore là
  await rec();
  await G(() => { const g = __g(); g.GV.jeu = 'toit'; g.save.gold += 220; g.save.sh[g.getHero()] += 30; document.getElementById('mapV').hidden = false; });
  await W(700);
  a = await aff();
  ok('retour : tant qu’un panneau est ouvert, l’affiché ne bouge pas et rien ne vole', a.or === 850 && a.vols === 0, a);
  await G(() => { document.getElementById('mapV').hidden = true; });
  await W(150);
  ok('retour : panneau fermé → pièces ET cristaux', await G(() => document.querySelectorAll('#volC .gv-p:not(.gv-e)').length >= 5 && document.querySelectorAll('#volC .gv-e').length >= 5));
  a = await aff();
  ok('retour : l’affiché attend encore l’arrivée', a.or === 850, a);
  await W(2200);
  a = await aff();
  ok('retour : finit sur le vrai total (1070) et les éclats', a.or === 1070 && a.ecl === a.sh && !a.ret.or && !a.ret.ecl, a);
  r = await R();
  ok('retour : « +220 » vu', r.some(x => x.or && x.or.dl === '+220'));
  ok('retour : le drapeau est consommé', (await G(() => __g().GV.jeu)) === null);
  await W(1200);

  // ---- retour avec l'écran de chargement encore là : on attend
  await G(() => { const g = __g(); g.GV.jeu = 'ile'; g.save.gold += 50; g.PORTAILMENU.chargement({ titre: 't', ligne: '', astuce: '' }); });
  await W(500);
  ok('chargement affiché : rien ne bouge', (await aff()).or === 1070 && (await aff()).vols === 0);
  await G(() => __g().PORTAILMENU.chargementFin(true));
  await W(2500);
  a = await aff();
  ok('chargement fini : l’écart part en pièces, total juste (1120)', a.or === 1120 && !a.ret.or, a);

  // ---- changement de héros : les éclats sautent sans animation
  await rec();
  const h = await G(() => { const g = __g(), h = g.getHero(), o = g.HEROS.find(e => e !== h); g.save.hown = g.save.hown || {}; g.save.hown[o] = 1; g.save.hwAll = 1; g.save.sh[o] = 4321; g.lobHero(o); return [h, o, g.getHero()]; });
  await W(200);
  r = await R();
  ok('héros changé', h[2] === h[1], h);
  ok('héros : les éclats sautent à 4321 sans « + » ni allumage', r.some(x => x.ecl && x.ecl.v === 4321) && r.every(x => !x.ecl || (x.ecl.br === '' && x.ecl.dl === '')), r.slice(-1)[0].ecl);

  // ---- garde-fou : les pièces n'arrivent jamais, rien n'est retenu plus de 2,5 s
  await G(() => { const g = __g(); g.GV.duree = 60000; g.save.gold += 300; g.gainsVol({ de: null, or: 300 }); });
  await W(700);
  ok('garde-fou : retenu pendant le vol', (await aff()).ret.or === 300);
  await W(2600);
  a = await aff();
  ok('garde-fou : rendu après 2,5 s, l’affiché rejoint le vrai (1420)', a.or === 1420 && !a.ret.or, a);
  await G(() => { __g().GV.duree = 600; });
  await W(1500);
  ok('aucune erreur de page', errs.length === 0, errs);
  console.log(ko ? ko + ' raté(s)' : 'tout ok');
  await b.close();
  process.exit(ko ? 1 : 0);
})();
