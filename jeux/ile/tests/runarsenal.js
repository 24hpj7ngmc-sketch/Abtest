// test de la V3.17 (nouveau menu du portail du lobby) : opts.arsenal = les 1 à 3 armes choisies au portail, avec leurs éléments :
// la partie part directement avec elles, sans l'écran « Tes armes », la 1re en main ; « Rejouer » les garde ; une arme pas possédée ou un élément pas acheté sont corrigés ;
// sans arsenal (page seule) ou avec un arsenal inutilisable : l'écran comme avant.
//   usage : node tests/runarsenal.js (≈ 6 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  let raté = 0;
  const ok = (n, c, d) => {
    if (!c) raté++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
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
    await p.waitForTimeout(600);
    return p;
  };
  const etat = p =>
    p.evaluate(() => {
      const g = __g();
      return {
        ars: g
          .getArs()
          .map(o => o.w + ':' + o.el)
          .join(),
        main: g.getWeap(),
        ecran: !document.getElementById('arsV').hidden
      };
    });
  const base = {
    heros: 'feu',
    elHeros: 'feu',
    armes: ['pistolet', 'sniper', 'fusil'],
    elements: { pistolet: 'neutre', sniper: 'feu', fusil: 'neutre' },
    elArmes: { pistolet: ['neutre'], sniper: ['neutre', 'feu'], fusil: ['neutre'] }
  };
  // le portail donne le sniper (feu) puis le pistolet avec un élément pas acheté, et une arme pas possédée
  let p = await page(
    Object.assign({}, base, {
      arme: 'sniper',
      arsenal: [
        { arme: 'sniper', element: 'feu' },
        { arme: 'pistolet', element: 'eau' },
        { arme: 'lance', element: 'feu' },
        { arme: 'sniper', element: 'neutre' }
      ]
    })
  );
  let A = await etat(p);
  ok(
    "arsenal du portail : pas d'écran « Tes armes », le sniper (feu) en main, le pistolet repasse neutre, le lance-flammes pas possédé et le doublon sautés",
    !A.ecran && A.ars === 'sniper:feu,pistolet:neutre' && A.main === 'sniper',
    A
  );
  // « Rejouer » : une nouvelle partie garde les armes, toujours sans écran
  await p.evaluate(() => {
    __g().gameWeap('pistolet');
    // (qualité) depuis l'écran de fin commun (V16.8, Squelette), « Rejouer » de la page seule = begin(save.last || tHero) : le même chemin
    const g = __g();
    g.begin(g.save ? g.save.last : undefined);
  });
  await p.waitForTimeout(300);
  A = await etat(p);
  ok(
    '« Rejouer » garde les deux armes et leurs éléments, sans écran',
    !A.ecran && A.ars === 'sniper:feu,pistolet:neutre',
    A
  );
  await p.close();
  // sans arsenal : l'écran comme avant
  p = await page(Object.assign({}, base, { arme: 'pistolet' }));
  A = await etat(p);
  ok("sans arsenal (page seule, lobby plus ancien) : l'écran « Tes armes » s'ouvre comme avant", A.ecran, A);
  await p.close();
  // arsenal inutilisable (rien de possédé) : l'écran comme avant
  p = await page(
    Object.assign({}, base, { arme: 'pistolet', arsenal: [{ arme: 'lance', element: 'feu' }, 'zz', null] })
  );
  A = await etat(p);
  ok("arsenal sans arme possédée : ignoré, l'écran s'ouvre", A.ecran && A.ars.split(',').length >= 1, A);
  await p.close();
  ok('aucune erreur de page', errs.length === 0, errs);
  await b.close();
  console.log('runarsenal : ' + raté + ' raté(s) · erreurs ' + errs.length);
})();
