// Refait la capture shots/effets-choix-toit.png (844 × 390, deviceScaleFactor 2) : en partie, sur le toit, quelques effets dans le build, les 3 cartes du choix sous le bandeau.
//   node tests/shoteffets.js   (après python3 build.py)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const hote = path.resolve('shots/hote-effets.html');
  fs.mkdirSync(path.dirname(hote), { recursive: true });
  fs.writeFileSync(
    hote,
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#123"><script>' +
      fs.readFileSync('dt-pour-lobby.js', 'utf8') +
      '\nDernierToit.troisJs = ' +
      JSON.stringify('file://' + path.resolve('gfx/three-lite.js')) +
      ';\nfunction lance(o){ DernierToit.ouvrir(Object.assign({ devOk: true }, o), { pret: () => {}, fin: () => {}, retour: () => {} }); }\n</script></body></html>'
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
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('file://' + hote);
  await p.evaluate(() => lance({ heros: 'terre', arme: 'fusil', rang: 1 }));
  await p.waitForTimeout(3000);
  const f = p.frames().find(fr => fr !== p.mainFrame());
  await f.evaluate(() => {
    startDay(S);
    S.orbOff = true;
    devSpawn(40, {});
    for (const k of ['degats', 'degats', 'cadence', 'multi', 'multi', 'sante', 'peau', 'vampire', 'chance']) E.prendre(k, true);
    Object.assign(S.p, { yaw: Math.PI, pitch: -0.3 });
    E.proposer(1, '');
  });
  await p.waitForTimeout(1200);
  fs.mkdirSync('shots', { recursive: true });
  await p.screenshot({ path: 'shots/effets-choix-toit.png' });
  console.log('shots/effets-choix-toit.png');
  await b.close();
})();
