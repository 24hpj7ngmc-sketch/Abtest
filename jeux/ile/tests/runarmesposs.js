// test de la V3.1 (la règle des places du lobby) : opts.armes limite les armes de l'écran du choix du début de partie (les autres sont grisées, les toucher le dit),
// les armes par défaut (tutoriel) ne sortent que de la liste, une seule arme possédée donne une partie jouable (barre d'armes sans choix), sans opts.armes les six comme avant.
//   usage : node tests/runarmesposs.js (≈ 6 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const ok = (n, c, d) =>
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  const page = async o => {
    const p = await (
      await b.newContext({ viewport: { width: 840, height: 333 }, hasTouch: true, isMobile: true })
    ).newPage();
    p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
    await p.addInitScript(o => {
      window.ILE_LOBBY = o;
      window.__armesAuto = false;
    }, o);
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(500);
    return p;
  };
  // deux armes possédées : le pistolet et le fusil
  let p = await page({ heros: 'feu', elHeros: 'feu', arme: 'pistolet', armes: ['pistolet', 'fusil', 'zz'] });
  let A = await p.evaluate(() => {
    const g = __g();
    return {
      wok: g.WOK.join(),
      ars: g.getArs().map(o => o.w).join(),
      lock: [...document.querySelectorAll('#arsW .wcard.lock')].map(c => c.dataset.w).join(),
      cartes: document.querySelectorAll('#arsW .wcard').length,
      ouvert: !document.getElementById('arsV').hidden
    };
  });
  ok(
    'armes = pistolet, fusil : la liste ignore une clé inconnue, le choix par défaut ne prend que les deux, quatre cartes grisées',
    A.wok === 'pistolet,fusil' && /^pistolet,fusil$|^fusil,pistolet$/.test(A.ars) && A.lock === 'assaut,sniper,pompe,lance' && A.cartes === 6 && A.ouvert,
    A
  );
  await p.locator('#arsW .wcard[data-w=sniper]').evaluate(e => e.click());
  A = await p.evaluate(() => ({ ars: __g().getArs().map(o => o.w).join(), m: document.getElementById('arsM').textContent }));
  ok('toucher une arme pas encore à toi : rien ne change, un mot le dit', /^pistolet,fusil$|^fusil,pistolet$/.test(A.ars) && /pas encore à toi.*Arsenal/.test(A.m), A);
  await p.locator('#arsW .wcard[data-w=fusil]').evaluate(e => e.click());
  A = await p.evaluate(() => ({ ars: __g().getArs().map(o => o.w).join() }));
  ok('retirer une arme possédée marche toujours', A.ars === 'pistolet', A);
  await p.close();
  // une seule arme possédée : l'écran du choix se joue, la partie aussi
  p = await page({ heros: 'terre', elHeros: 'terre', arme: 'pistolet', armes: ['pistolet'] });
  A = await p.evaluate(() => {
    const g = __g();
    return {
      ars: g.getArs().map(o => o.w).join(),
      lock: document.querySelectorAll('#arsW .wcard.lock').length,
      go: !document.getElementById('arsGo').disabled
    };
  });
  ok('une seule arme possédée : le pistolet seul, cinq cartes grisées, « Partir » permis', A.ars === 'pistolet' && A.lock === 5 && A.go, A);
  await p.locator('#arsW .wcard[data-w=pistolet]').evaluate(e => e.click());
  A = await p.evaluate(() => ({ ars: __g().getArs().map(o => o.w).join(), m: document.getElementById('arsM').textContent }));
  ok('on ne retire pas la dernière arme', A.ars === 'pistolet' && /au moins une arme/.test(A.m), A);
  await p.locator('#arsGo').evaluate(e => e.click());
  await p.waitForTimeout(400);
  A = await p.evaluate(() => {
    const g = __g();
    return { sub: !document.getElementById('sub') /* (qualité) #sub n'existe plus (ATH commun) */, tw: g.sim && g.sim.hero.wk, vis: document.getElementById('arsV').hidden };
  });
  ok('la partie démarre avec le pistolet, sans barre de choix d’armes', A.vis && A.tw === 'pistolet' && A.sub, A);
  await p.close();
  // une arme possédée qui n'est pas le pistolet (le lobby dit arme: fusil) : c'est elle, et elle seule
  p = await page({ heros: 'bois', elHeros: 'bois', arme: 'fusil', armes: ['fusil'] });
  A = await p.evaluate(() => ({ ars: __g().getArs().map(o => o.w).join(), wok: __g().WOK.join() }));
  ok('seul le fusil est possédé : il est choisi, le pistolet ne l’est pas', A.ars === 'fusil' && A.wok === 'fusil', A);
  await p.close();
  // sans opts.armes : les six, rien de grisé
  p = await page({ heros: 'feu', elHeros: 'feu', arme: 'pistolet' });
  A = await p.evaluate(() => ({ wok: __g().WOK.length, lock: document.querySelectorAll('#arsW .wcard.lock').length }));
  ok('sans opts.armes (page seule, vieux lobby) : les six armes, aucune grisée', A.wok === 6 && A.lock === 0, A);
  await p.close();
  ok('aucune erreur', errs.length === 0, errs);
  await b.close();
})();
