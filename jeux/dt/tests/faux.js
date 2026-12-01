// V6.5 : le ping seul, le faux coéquipier du menu dev, le déblocage du mode dev par 5 touches sur le numéro de version (carte et réglages).
//   node tests/faux.js   (après python3 build.py ; ≈ 45 s) ; SHOT=1 : captures dans /home/claude/captures-multi/ (dev-toit.png, dev-toit-reglages.png)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const SHOT = !!process.env.SHOT,
  OUT = '/home/claude/captures-multi/';
(async () => {
  if (SHOT) fs.mkdirSync(OUT, { recursive: true });
  const hote = path.resolve('shots/hote-faux.html');
  fs.mkdirSync(path.dirname(hote), { recursive: true });
  fs.writeFileSync(
    hote,
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#123"><script>' +
      fs.readFileSync('dt-pour-lobby.js', 'utf8') +
      '\nDernierToit.troisJs = ' +
      JSON.stringify('file://' + path.resolve('gfx/three-lite.js')) +
      ';\nwindow.recu = []; window.devOk = false;\n' +
      // le « lobby » : sur dev, il bascule devOk et répond par DernierToit.dev(v)
      'function lance(o){ DernierToit.ouvrir(Object.assign({ devOk: devOk }, o), { pret: m => recu.push(m), fin: m => recu.push(m), retour: () => recu.push({ dt: "retour-lobby" }),' +
      ' dev: () => { devOk = !devOk; recu.push({ dt: "devBascule" }); DernierToit.dev(devOk); } }); }\n</script></body></html>'
  );
  const b = await chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--allow-file-access-from-files'
    ]
  });
  let ok = 0,
    ko = 0;
  const T = (n, c, x) => {
    c ? ok++ : ko++;
    console.log((c ? 'OK  ' : 'RATÉ') + ' ' + n + (c || x === undefined ? '' : ' — ' + JSON.stringify(x)));
  };
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + hote);
  await p.evaluate(() => lance({ heros: 'terre', arme: 'pompe', rang: 1 }));
  await p.waitForTimeout(3000);
  const f = p.frames().find(fr => fr !== p.mainFrame()),
    W = ms => p.waitForTimeout(ms),
    G = (fn, a) => f.evaluate(fn, a);
  T('le jeu tourne, seul', await G(() => running && !MULTI.actif));
  T('seul : le bouton Ping est là', await G(() => !document.getElementById('bPing').hidden));
  await G(() => multiPing('danger'));
  await W(300);
  let r = await G(() => ({ n: MULTI.pgL.length, mk: [...document.querySelectorAll('.ath-mk')].length, pub: MULTI.pg }));
  T('seul : mon ping s’affiche chez moi (il ne part que dans l’état publié, donc à plusieurs)', r.n === 1 && r.mk === 1, r);
  // la carte : numéro de version (V7.0 : en bas de la page Paramètres du menu)
  await G(() => openMap());
  await W(400);
  await G(() => document.querySelector('#mapOpt [data-onglet=param]').click());
  await W(150);
  const z = await G(() => {
    const e = document.getElementById('mapVer'),
      c = e.getBoundingClientRect();
    return {
      h: c.height,
      ta: getComputedStyle(e).touchAction,
      x: c.x + c.width / 2,
      y: c.y + c.height / 2,
      t: e.textContent,
      top: document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2) === e
    };
  });
  T(
    'carte : numéro de version (' + z.t + '), zone d’au moins 44 px, manipulation, rien par-dessus',
    z.h >= 44 && z.ta === 'manipulation' && /^V\d/.test(z.t) && z.top,
    z
  );
  T(
    'sans déblocage : pas de ligne « Mode dev »',
    await G(() => ![...document.querySelectorAll('#mapOpt button')].some(b => /Mode dev/.test(b.textContent)) && !save.dev)
  );
  if (SHOT) await p.screenshot({ path: OUT + 'dev-toit-reglages.png' });
  for (let i = 0; i < 4; i++) {
    await p.touchscreen.tap(z.x, z.y);
    await W(60);
  }
  T('4 touches : rien', (await p.evaluate(() => recu.filter(m => m.dt === 'devBascule').length)) === 0);
  await p.touchscreen.tap(z.x, z.y);
  await W(500);
  T(
    '5e touche : le lobby bascule et répond ; le mode dev est là, sans ligne « Mode dev » (V7.0)',
    (await p.evaluate(() => recu.filter(m => m.dt === 'devBascule').length)) === 1 &&
      (await G(
        () =>
          LOBBY.devOk === true &&
          save.dev === true &&
          ![...document.querySelectorAll('#mapOpt button')].some(b => /Mode dev/.test(b.textContent))
      ))
  );
  T('aucun message affiché', await G(() => !/débloqué|encore/.test(document.body.innerText)));
  await G(() => {
    document.getElementById('mapV').hidden = true;
  });
  await W(300);
  T('le bouton DEV est visible sous la mini-carte', await G(() => !document.getElementById('bDev').hidden));
  // le faux coéquipier
  await G(() => {
    devOpen = true;
    devBuild();
  });
  T(
    'menu dev : « Faux coéquipier : non »',
    await G(() => [...document.querySelectorAll('#devP button')].some(b => /Faux coéquipier : non/.test(b.textContent)))
  );
  await G(() =>
    [...document.querySelectorAll('#devP button')]
      .find(b => /Faux coéquipier/.test(b.textContent))
      .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  );
  await W(1500);
  await G(() => {
    devOpen = false;
    devBuild();
  });
  r = await G(() => {
    const o = joueursDistants()[0];
    return {
      nm: o && o.nom,
      heros: o && o.heros,
      pairs: MULTI.pairs.size,
      nj: S.nJoueurs,
      multi: MULTI.actif,
      ps: [...document.querySelectorAll('.ath-ps')].map(e => e.textContent),
      al: [...document.querySelectorAll('.ath-al')].map(e => e.textContent),
      carte: multiCarte({ p: S.p }).joueurs.some(q => q.id === 'faux'),
      d: o ? Math.hypot(o.x - S.p.x, o.z - S.p.z) : -1
    };
  });
  T('faux coéquipier : « Léa (faux) », héros différent du mien', r.nm === 'Léa (faux)' && r.heros && r.heros !== 'terre', r);
  T('il n’est pas dans la partie (aucun pair, pas de multi, S.nJoueurs inchangé)', r.pairs === 0 && !r.multi && !(r.nj > 1), r);
  T(
    'pseudo à l’écran, flèche sur la mini-carte, dans la liste des alliés',
    r.ps.some(t => /Léa \(faux\)/.test(t)) && r.carte && r.al.some(t => /Léa \(faux\)/.test(t)),
    r
  );
  const ds = [r.d],
    vus = new Set();
  let mkVu = false;
  for (let i = 0; i < 26; i++) {
    await W(1000);
    const s = await G(() => {
      const o = joueursDistants()[0];
      return {
        d: Math.hypot(o.x - S.p.x, o.z - S.p.z),
        pg: MULTI.pgL.filter(q => q.auteur === 'faux').map(q => q.id + ':' + q.type),
        mk: [...document.querySelectorAll('.ath-mk')].map(e => e.textContent).join('|')
      };
    });
    if (/Léa \(faux\)/.test(s.mk)) mkVu = true;
    ds.push(s.d);
    s.pg.forEach(x => vus.add(x));
    if (SHOT && vus.size === 2 && !fs.existsSync(OUT + 'dev-toit.png')) await p.screenshot({ path: OUT + 'dev-toit.png' });
  }
  T(
    'il marche autour de moi (' + Math.min(...ds).toFixed(0) + ' à ' + Math.max(...ds).toFixed(0) + ' m, borné au toit)',
    Math.max(...ds) > 6 && Math.max(...ds) < 60,
    ds
  );
  T('un ping toutes les ~8 s, types à tour de rôle (' + [...vus].join(' ') + ')', vus.size >= 3 && vus.size <= 4, [...vus]);
  T('ses pings s’affichent chez moi', mkVu);
  if (SHOT && !fs.existsSync(OUT + 'dev-toit.png')) await p.screenshot({ path: OUT + 'dev-toit.png' });
  T('aucun pair ajouté (rien à publier, rien dans les règles)', await G(() => !MULTI.actif && MULTI.pairs.size === 0));
  // quitter la partie : le faux coéquipier est coupé
  await G(() => {
    running = false;
  });
  await G(() => joueursDistants());
  T('hors partie, le faux coéquipier est coupé', await G(() => !FAUX.on && joueursDistants().length === 0));
  T('sans erreur de page', errs.length === 0, errs);
  console.log(ok + ' OK ' + ko + ' ratés · erreurs ' + errs.length);
  await b.close();
  process.exit(ko || errs.length ? 1 : 0);
})();
