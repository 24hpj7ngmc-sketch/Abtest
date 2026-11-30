// V6.0 : les captures de l'immeuble rectangle (844 × 390, comme un iPhone 13 en paysage) dans shots/ : rect-carte, rect-dessus, rect-toit,
// rect-rue, rect-etage. Même banc que tests/images.js (jeu figé, hasard à graine), dont on reprend les fonctions figer() et outils().
//   node tests/rectshots.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const RACINE = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'images.js'), 'utf8');
const { figer, outils } = new Function(
  src.slice(src.indexOf('function figer()'), src.indexOf('// les situations')) + ';return { figer, outils };'
)();
const SORTIE = path.join(RACINE, 'shots');

(async () => {
  fs.mkdirSync(SORTIE, { recursive: true });
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  await ctx.addInitScript(figer);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 300)));
  await p.goto('file://' + path.join(RACINE, 'test3d.html'));
  await p.waitForTimeout(800);
  await p.evaluate(outils);
  const cap = async nom => {
    const png = await p.evaluate(() => __image());
    fs.writeFileSync(path.join(SORTIE, nom + '.png'), Buffer.from(png.split(',')[1], 'base64'));
    console.log('écrit shots/' + nom + '.png');
  };
  // la partie : « Ils s'échappent », jour 3, arbre au maximum (murs d'avenue, balcons), la horde sort depuis 14 s
  await p.evaluate(() => {
    __partie({ mode: 'out', day: 3, hero: 'feu', max: true, start: true, sec: 14, graine: 606 });
  });
  // la grande carte
  await p.evaluate(() => {
    __adv(2);
    openMap();
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(SORTIE, 'rect-carte.png') });
  console.log('écrit shots/rect-carte.png');
  await p.evaluate(() => {
    document.getElementById('mapV').hidden = true;
    document.getElementById('mapV').style.display = 'none';
  });
  // de très haut : toute la route
  await p.evaluate(() => {
    // (le brouillard du jeu est levé pour cette seule capture : à 135 m de haut, il cacherait tout)
    scene.fog.near = 5000;
    scene.fog.far = 6000;
    window.__cam = { x: 0, y: 140, z: 0, yaw: 0, pitch: -1.5707 };
    __adv(2);
  });
  await cap('rect-dessus');
  await p.evaluate(() => {
    scene.fog.near = 45;
    scene.fog.far = 165;
  });
  // sur le toit, vers le nord
  await p.evaluate(() => {
    const S = __dt.S;
    Object.assign(S.p, { x: -16, y: H, z: -3, yaw: 0.3, pitch: -0.3, vx: 0, vz: 0, vy: 0 });
    window.__cam = null;
    __adv(3);
  });
  await cap('rect-toit');
  // depuis la route, au sud, vers l'immeuble
  await p.evaluate(() => {
    window.__cam = { x: 6, y: 1.7, z: 24, yaw: 0, pitch: 0.12 };
    __adv(2);
  });
  await cap('rect-rue');
  // un étage : le hall, la cage d'escalier et les pièces
  await p.evaluate(() => {
    const S = __dt.S;
    window.__cam = null;
    Object.assign(S.p, { x: -5.3, y: LVY(2), z: 5, yaw: -0.7, pitch: -0.08, vx: 0, vz: 0, vy: 0 });
    __adv(3);
  });
  await cap('rect-etage');
  console.log(errs.length ? errs.join('\n') : 'aucune erreur de page');
  await b.close();
})();
