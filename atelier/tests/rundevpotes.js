// (V18.6, sa demande « active le mode dev pour tout le monde qui fait la manip, pas juste moi ») : sur l'île d'un autre (ses potes sur son île), les 5 touches
// montrent aussi le bouton DEV ; le panneau n'y a que les outils à soi (pas ceux qui changent l'île de l'autre). usage : ./mktest.sh puis node tests/rundevpotes.js (≈ 10 s)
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
  const r = await p.evaluate(async () => {
    const g = __g(),
      o = {},
      bdev = () => {
        const e = [...document.querySelectorAll('button,div')].find(
          x => x.textContent.trim() === 'DEV' && x.offsetParent
        );
        return !!e;
      };
    document.getElementById('premV').hidden = true;
    // chez un autre : on se met en visite sur une île à lui
    g.VISIT.mine = { vil: g.save.vil, evo: g.save.evo, place: g.save.place };
    g.VISIT.on = true;
    g.devSecret(); // les 5 touches sur le numéro de version
    await new Promise(r => setTimeout(r, 300));
    o.devOk = g.save.devOk && g.save.dev;
    o.bouton = bdev();
    document.getElementById('lDevP').hidden = false;
    await new Promise(r => setTimeout(r, 300));
    o.ouvert = !document.getElementById('lDevP').hidden;
    g.VISIT.on = true; // (la boucle du multi termine une fausse visite sans salon : on la remet le temps de dessiner le panneau)
    // (menu en onglets, 14/12 ; V25.5 : les 7 onglets) les boutons qu'on peut toucher, page par page ; ceux de l'île restent là, désactivés (🔒)
    const actifs = () => {
      const v = new Set();
      for (const k of ['fav', 'va', 'av', 'co', 'hi', 'te', 'tq']) {
        g.save.devOng = k;
        g.ldevDraw();
        for (const x of document.querySelectorAll('#lDevP [data-a]:not([disabled])')) v.add(x.dataset.a);
      }
      return [...v];
    };
    g.ldevDraw();
    const ids = actifs();
    o.ids = ids;
    o.grises = [...document.querySelectorAll('#lDevP [data-a][disabled]')].length;
    // chez soi : tout revient
    g.VISIT.on = false;
    o.idsChezSoi = actifs().length;
    return o;
  });
  ok('chez un autre, les 5 touches allument le mode dev et montrent le bouton DEV', r.devOk && r.bouton, r);
  ok('le panneau dev reste ouvert pendant la visite', r.ouvert);
  ok(
    'chez un autre : les outils à soi (vol, vitesse, or, éclats…) oui ; ceux qui changent son île non',
    ['fly', 'vit:2', 'gold', 'sh', 'wmax', 'off'].every(a => r.ids.includes(a)) &&
      !['evo', 'btout', 'clear', 'flat', 'demo', 'bmax', 'chfin', 'retour:neuf', 'etat:niv6'].some(a =>
        r.ids.includes(a)
      ),
    r.ids
  );
  ok('chez soi : tous les outils', r.idsChezSoi > r.ids.length, [r.idsChezSoi, r.ids.length]);
  for (const e of errs) console.log(e);
  console.log(bad || errs.length ? bad + ' raté(s), ' + errs.length + ' erreur(s)' : 'tout est bon');
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
