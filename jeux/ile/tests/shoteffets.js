// captures des effets : le jeu rendu par le moteur d'aperçu, 844 × 390, deviceScaleFactor 2 → shots/effets-choix.png, effets-multi.png, effets-orbe.png, effets-partie.png, effets-fin.png
// usage : node tests/shoteffets.js [dossier=shots/]   (fabriquer d'abord : ./mktest.sh)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const out = process.argv[2] || 'shots/';
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  await p.addInitScript(
    o => {
      window.__keep = true;
      window.__noCiel = true;
      window.__armesAuto = true;
      window.ILE_LOBBY = o;
    },
    { heros: 'feu', arme: 'pistolet', mode: 'normal', dev: true }
  );
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(3000);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  await G(() => {
    const g = __g(),
      s = g.sim,
      h = s.hero;
    g.getArs().length = 0;
    s.god = true;
    s.heroGod = true;
    g.save.dev = true;
    h.x = 20;
    h.z = 10;
    h.yaw = 0;
    h.pitch = 0;
    // un peu de vie à l'île : la vague 5, quelques ennemis qui avancent
    s.wave = 4;
    g.startWave(s);
  });
  await W(2500);
  // 1. le choix : 3 cartes sous le bandeau, en partie (3 effets déjà pris)
  await G(() => {
    const E = __g().EFX;
    for (const k of ['degats', 'cadence', 'multi']) E.prendre(k, true);
    E.proposer(1, '');
  });
  await W(700);
  await p.screenshot({ path: out + 'effets-choix.png' });
  await G(() => __g().EFX.choisir(0));
  await W(300);
  // 2. le multi : Léa (faux coéquipier) ramasse une orbe, mon choix s'ouvre avec son pseudo
  await G(() => {
    __g().FK.on = true;
  });
  await W(1800);
  await G(() => {
    const g = __g(),
      s = g.sim,
      o = g.FK.o;
    s.pups.push({ id: s.nid++, k: 'fx', x: o.x, z: o.z, t: 20 });
  });
  await W(900);
  await p.screenshot({ path: out + 'effets-multi.png' });
  await G(() => {
    __g().EFX.choisir(1);
    __g().FK.on = false;
  });
  await W(300);
  // 3. une orbe au sol, le build au-dessus de la vie (≈ 8 effets)
  await G(() => {
    const g = __g(),
      s = g.sim,
      h = s.hero;
    g.EFX.hasard(8 - g.EFX.pris);
    s.pups.length = 0;
    h.x = 20;
    h.z = 10;
    h.yaw = 0;
    h.pitch = -0.05;
    s.pups.push({ id: s.nid++, k: 'fx', x: 20, z: 1, t: 28 });
  });
  await W(4200);
  await G(() => {
    __g().sim.pups.forEach(q => (q.t = 28));
  });
  await W(400);
  await p.screenshot({ path: out + 'effets-orbe.png' });
  // 4. la page Partie du menu de la carte
  await G(() => document.getElementById('mini').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await W(500);
  await G(() => document.querySelector('#mapOpt [data-onglet=zone]').click());
  await W(500);
  await p.screenshot({ path: out + 'effets-partie.png' });
  await G(() => {
    document.getElementById('mapV').hidden = true;
  });
  await W(300);
  // 5. l'écran de fin, onglet Stats : « effets pris » et « Ton build »
  await G(() => {
    const s = __g().sim;
    s.wave = s.maxW;
    s.kills = 312;
    s.over = 'win';
  });
  await W(1200);
  await G(() => {
    const t = document.querySelector('[data-fin-onglet=stats]');
    if (t) t.click();
  });
  await W(600);
  await p.screenshot({ path: out + 'effets-fin.png' });
  console.log(errs.length ? errs.join('\n') : 'captures faites dans ' + out + ' · aucune erreur');
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
