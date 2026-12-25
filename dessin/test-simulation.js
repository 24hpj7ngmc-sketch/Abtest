// Test (25/12) : un modèle publié joue ses propres mouvements dans le Studio (12-studio6-animation.js) : L'Horloge des Six (Animation : la map ;
// Simulation : la partie enregistrée) et la maison du dragon, sur un iPhone 13 simulé. node dessin/test-simulation.js ; CAPTURES=<dossier>.
const { chromium, devices } = require('playwright');
const { serveur } = require('./test-outils.js');
let rates = 0;
const dit = (n, ok, d) => (ok || rates++, console.log(ok ? 'OK' : 'RATÉ', n, ok ? '' : JSON.stringify(d)));
(async () => {
  const srv = await serveur(__dirname), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }),
    p = await (await b.newContext({ ...devices['iPhone 13 landscape'], defaultBrowserType: undefined })).newPage(), E = [];
  p.on('pageerror', e => E.push(e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => window.VIS && window.VIS.info, null, { timeout: 60000 });
  const ouvre = (id, e) => p.evaluate(([id, e]) => { const S = VIS.studio; S.ouvrir(); S.etape(id, e); const m = S.SM; m.ajoue = false; return { film: !!m.animFilm, d: m.animFilm && m.animFilm.d, tris: m.anim3d && m.anim3d.userData.prep.tris }; }, [id, e]),
    a = t => p.evaluate(t => { const m = VIS.studio.SM, N = m.anim3d.userData.nodes, r = {}; m.at = t; m.dirty = true; m.ajoue = false; return new Promise(f => requestAnimationFrame(() => requestAnimationFrame(() => { for (const k in N) { const g = N[k]; r[k] = [g.position.x, g.position.y, g.position.z, g.rotation.x, g.rotation.y, g.rotation.z].map(v => +v.toFixed(2)); } f(r); }))); }, t),
    photo = n => process.env.CAPTURES && p.screenshot({ path: process.env.CAPTURES + '/' + n + '.png' }),
    bouge = (x, y) => Object.keys(x).filter(k => String(x[k]) !== String(y[k]));
  const carte = await p.evaluate(() => { const S = VIS.studio; S.ouvrir(); const c = S.carte('SHORLG'); return c && { e: c.etape, n: Object.keys(c.notes).join(), v: c.faitpar }; });
  dit('la carte est là, à la dernière étape, à valider', carte && carte.e === 5 && carte.v.jeu.ok === 0, carte);
  await p.waitForTimeout(500);
  await photo('tableau');
  let i = await ouvre('SHORLG', 4), x = await a(0), y = await a(2);
  dit('Animation : la map bouge toute seule', i.film && bouge(x, y).includes('rouageA') && !('j0' in x), [i, bouge(x, y)]);
  await photo('animation');
  i = await ouvre('SHORLG', 5);
  x = await a(20);
  y = await a(24);
  const B = bouge(x, y);
  dit('Simulation : la partie dure 3 min 51 et les six champions jouent', Math.abs(i.d - 231.25) < 0.1 && [0, 1, 2, 3, 4, 5].every(k => 'j' + k in x) && B.filter(k => /^j\d/.test(k)).length >= 4, [i, B]);
  await photo('simulation');
  y = await a(230);
  dit('la fin : la jauge de Lune est pleine', await p.evaluate(() => { const N = VIS.studio.SM.anim3d.userData.nodes; return N.jauge1.scale.y > 0.99 && N.jauge0.scale.y < 0.99; }));
  i = await ouvre('SDRAGN', 4);
  x = await a(1);
  y = await a(2.5);
  dit('la maison du dragon joue ses mouvements', i.film && i.d > 10 && bouge(x, y).length > 0, [i, bouge(x, y)]);
  await photo('dragon');
  i = await ouvre('STMOUL', 4);
  dit('le Moulin (mouvements faits à la main) : rien de changé', !i.film, i);
  dit('aucune erreur dans la page', !E.length, E);
  await b.close();
  srv.close();
  console.log(rates ? rates + ' raté(s)' : 'simulation : OK');
  process.exit(rates ? 1 : 0);
})();
