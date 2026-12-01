// V3.6 : le ping seul, le faux coéquipier du menu DEV, le déblocage du mode dev par 5 touches sur le numéro de version (réglages de la carte).
//   usage : node tests/runfaux.js   (≈ 40 s) ; SHOT=1 : captures dans /home/claude/captures-multi/ (dev-ile.png, dev-ile-reglages.png)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const SHOT = !!process.env.SHOT,
  OUT = '/home/claude/captures-multi/';
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  if (SHOT) fs.mkdirSync(OUT, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  await p.addInitScript(() => {
    window.__noCiel = true;
    window.ILE_LOBBY = { heros: 'feu', dev: false, multi: undefined };
  });
  // le « lobby » de ce test : une page qui contient le jeu dans un cadre, reçoit devBascule et répond { ile: 'dev' }
  const wrap = '/tmp/wrap-ile.html';
  fs.writeFileSync(
    wrap,
    '<body style="margin:0"><iframe id="f" style="border:0;width:100vw;height:100vh" src="file://' +
      path.resolve('construit/test.html') +
      '"></iframe><script>window.msgs=[];let dev=false;addEventListener("message",e=>{const m=e.data;if(m&&m.ile==="reglages"&&m.devBascule){window.msgs.push("devBascule");dev=!dev;document.getElementById("f").contentWindow.postMessage({ile:"dev",v:dev},"*");}});</script>'
  );
  await p.goto('file://' + wrap);
  await p.waitForTimeout(2500);
  const F = p.frames().find(f => f !== p.mainFrame());
  const G = (f, a) => F.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  ok('la partie tourne, seul', await G(() => __g().running() && __g().net.n === 1));
  ok('seul : le bouton Ping est là', await G(() => !document.getElementById('bPing').hidden));
  await G(() => __g().pingEnvoi('danger'));
  await W(300);
  let r = await G(() => ({
    n: __g().PG.list.length,
    mk: [...document.querySelectorAll('.ath-mk')].map(e => e.textContent)
  }));
  ok('seul : mon ping s’affiche chez moi', r.n === 1 && r.mk.length === 1, r);
  // 5 touches sur le numéro de version, dans les réglages de la carte
  await G(() => document.getElementById('mini').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await W(500);
  await G(() => document.querySelector('#mapOpt [data-onglet=param]').click()); // V3.12 : la version est en bas de la page Paramètres
  await W(150);
  const z = await G(() => {
    const e = document.getElementById('mapVer'),
      b = e.getBoundingClientRect();
    return {
      h: b.height,
      ta: getComputedStyle(e).touchAction,
      x: b.x + b.width / 2,
      y: b.y + b.height / 2,
      t: e.textContent
    };
  });
  ok(
    'numéro de version dans les réglages : zone d’au moins 44 px, touch-action: manipulation (' + z.t + ')',
    z.h >= 44 && z.ta === 'manipulation' && /^V\d/.test(z.t),
    z
  );
  ok(
    'sans déblocage : pas de « Outils dev »',
    await G(() => !document.querySelector('#mapOpt [data-a=dev]') && !__g().save.dev)
  );
  if (SHOT) await p.screenshot({ path: OUT + 'dev-ile-reglages.png' });
  for (let i = 0; i < 4; i++) {
    await p.touchscreen.tap(z.x, z.y);
    await W(60);
  }
  ok('4 touches : rien', (await G(() => !__g().save.dev)) && (await p.evaluate(() => window.msgs.length)) === 0);
  await p.touchscreen.tap(z.x, z.y);
  await W(400);
  ok(
    '5e touche : le jeu le dit au lobby, qui répond ; le mode dev est là (bouton DEV ; plus d’« Outils dev » dans la carte, V3.12)',
    (await p.evaluate(() => window.msgs.length)) === 1 &&
      (await G(() => __g().save.dev && !document.querySelector('#mapOpt [data-a=dev]')))
  );
  ok('aucun message affiché', await G(() => !/débloqué|encore/.test(document.body.innerText)));
  if (SHOT) await p.screenshot({ path: OUT + 'dev-ile-reglages-dev.png' });
  await G(() => {
    document.getElementById('mapV').hidden = true;
  });
  await W(300);
  ok('le bouton DEV est visible sous la mini-carte', await G(() => !document.getElementById('bDev').hidden));
  // le faux coéquipier
  await G(() => {
    __g().drawDev();
    document.getElementById('devP').hidden = false;
  });
  ok(
    'menu « Outils dev » : « Faux coéquipier : non »',
    await G(() => /Faux coéquipier : non/.test(document.querySelector('#devP [data-a=faux]').textContent))
  );
  await G(() => document.querySelector('#devP [data-a=faux]').click());
  await W(1500);
  await G(() => {
    document.getElementById('devP').hidden = true;
  });
  r = await G(() => {
    const g = __g(),
      o = g.FK.o;
    return {
      nm: o && o.nm,
      el: o && o.el,
      autres: Object.keys(g.sim.others).length,
      n: g.net.n,
      ps: [...document.querySelectorAll('.ath-ps')].map(e => e.textContent),
      al: [...document.querySelectorAll('.ath-al')].map(e => e.textContent),
      carte: g.joueursListe().some(q => q.id === 'faux'),
      d: o ? Math.hypot(o.x - g.sim.hero.x, o.z - g.sim.hero.z) : -1
    };
  });
  ok('le faux coéquipier : « Léa (faux) », un héros différent du mien', r.nm === 'Léa (faux)' && r.el !== 'feu', r);
  ok('il n’est pas dans la partie (sim.others vide, net.n = 1)', r.autres === 0 && r.n === 1, r);
  ok(
    'pseudo à l’écran, flèche sur les cartes, liste des alliés',
    r.ps.some(t => /Léa \(faux\)/.test(t)) && r.carte && r.al.some(t => /Léa \(faux\)/.test(t)),
    r
  );
  const ds = [r.d];
  const vus = new Set();
  let mkVu = false;
  for (let i = 0; i < 26; i++) {
    await W(1000);
    const s = await G(() => {
      const g = __g(),
        o = g.FK.o;
      return {
        d: Math.hypot(o.x - g.sim.hero.x, o.z - g.sim.hero.z),
        pg: g.PG.list.filter(q => q.auteur === 'faux').map(q => q.id + ':' + q.type),
        mk: [...document.querySelectorAll('.ath-mk')].map(e => e.textContent).join('|')
      };
    });
    if (/Léa \(faux\)/.test(s.mk)) mkVu = true;
    ds.push(s.d);
    s.pg.forEach(x => vus.add(x));
    if (SHOT && vus.size === 2 && !fs.existsSync(OUT + 'dev-ile.png'))
      await p.screenshot({ path: OUT + 'dev-ile.png' });
  }
  ok(
    'il marche autour de moi (' + Math.min(...ds).toFixed(0) + ' à ' + Math.max(...ds).toFixed(0) + ' m)',
    Math.max(...ds) > 8 && Math.max(...ds) < 100
  );
  ok('un ping toutes les ~8 s, types à tour de rôle (' + [...vus].join(' ') + ')', vus.size >= 3 && vus.size <= 4, [
    ...vus
  ]);
  ok('ses pings s’affichent chez moi : alerte et marqueur', mkVu);
  if (SHOT && !fs.existsSync(OUT + 'dev-ile.png')) await p.screenshot({ path: OUT + 'dev-ile.png' });
  // désactivé en quittant la partie ; 5 autres touches recachent le dev
  await G(() => __g().quitGame());
  await W(300);
  ok('à la sortie de la partie, le faux coéquipier est coupé', await G(() => !__g().FK.on));
  ok('sans erreur de page', errs.length === 0, errs);
  console.log('ratés ' + bad + ' · erreurs ' + errs.length);
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
