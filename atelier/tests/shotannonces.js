// captures de contrôle de l'annonce commune (prochaine version (pastilles)) : les trois annonces ✓ ↑ NEW au lobby, une alerte dans L'Île des Cinq, une dans Dernier Toit.
//   usage (depuis atelier/, après ./mktest.sh et python3 build.py dans les deux jeux) : node tests/shotannonces.js [lobby|ile|toit ...]   (sans argument : les trois)
//   sorties : shots/annonces-lobby.png, shots/annonce-ile.png, shots/annonce-toit.png (844 × 390, deviceScaleFactor 2)
const { chromium } = require('playwright');
const path = require('path');
const racine = path.resolve(__dirname, '..');
const quoi = process.argv.slice(2).length ? process.argv.slice(2) : ['lobby', 'ile', 'toit'];
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const ouvre = async (fichier, init) => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => console.log('ERREUR ' + e.message.slice(0, 200)));
    if (init) await p.addInitScript(init);
    await p.goto('file://' + fichier);
    await p.waitForTimeout(2500);
    return p;
  };
  if (quoi.includes('lobby')) {
    const p = await ouvre(path.join(racine, 'construit/test3d.html'), () => {
      window.__keep = true;
      window.__autoPanel = false;
      window.__nodemo = true;
    });
    await p.evaluate(() => {
      __g().hStart('feu'); // choisir un premier héros : ferme le panneau « Choisis ton premier héros »
    });
    await p.waitForTimeout(500);
    await p.evaluate(() => {
      // toast() du lobby n'est pas dans __g() (mk3d.py) : on appelle l'ATH, que toast(t, opt) appelle tel quel
      const t = __g().ath.toast;
      t('Récolte de la mine · +150 or', { marque: 'rec' });
      t('Le Marchand peut passer au niveau 3', { marque: 'up' });
      t('Léa a rejoint ton crew', { marque: 'new' });
    });
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(racine, 'shots/annonces-lobby.png') });
  }
  if (quoi.includes('ile')) {
    const p = await ouvre(path.join(racine, '../jeux/ile/construit/test.html'), () => {
      window.__noCiel = true;
      window.ILE_LOBBY = { heros: 'feu', arme: 'pistolet' };
    });
    await p.evaluate(() => {
      const g = __g();
      g.begin('feu');
    });
    await p.waitForTimeout(800);
    await p.evaluate(() => {
      __g().sim.core = 5; // le HUD pose lui-même l'alerte « Le cœur est en danger » (cœur ≤ 6)
      __g().ath.toast('Défenses et murets réparés');
    });
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(racine, 'shots/annonce-ile.png') });
  }
  if (quoi.includes('toit')) {
    const p = await ouvre(path.join(racine, '../jeux/dt/test3d.html'));
    await p.evaluate(() => {
      Object.assign(__dt.save, { mode: 'out', hero: 'feu', weap: 'fusil', cash: 0, snd: false });
      __dt.newGame(1);
    });
    await p.waitForTimeout(600);
    await p.evaluate(() => {
      ath.alerte('2 dedans', { niveau: 'rouge', cle: 'dedans', duree: 30 });
      toast('Frappe aérienne en approche !', 30000);
    });
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(racine, 'shots/annonce-toit.png') });
  }
  await b.close();
})();
