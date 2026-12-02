// captures du retour de touche (V3.20) : le jeu rendu par le moteur d'aperçu, 844 × 390, deviceScaleFactor 2.
// usage : node tests/shottouche.js [prefixe=shots/touche-]   (fabriquer d'abord : ./mktest.sh)
const { chromium } = require('playwright');
const path = require('path');
const pre = process.argv[2] || 'shots/touche-';
(async () => {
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
    { heros: 'terre', arme: 'pistolet', mode: 'normal' }
  );
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(3000);
  await p.evaluate(() => {
    __g().getArs().length = 0;
    __g().sim.god = true;
    __g().sim.heroGod = true;
  });
  // une scène : l'ennemi (élément el) à 9 m, le viseur sur le corps (visY 0,8) ou la tête (1,8) ; crit : critique sûr ; hp : vie (1 : le coup tue)
  const scene = async (nom, o) => {
    await p.evaluate(o => {
      document.getAnimations().forEach(a => a.cancel()); // pas de vieux chiffres figés
      document.querySelectorAll('.ath-dg').forEach(e => (e.style.opacity = '0'));
      const g = __g(),
        s = g.sim,
        h = s.hero;
      s.enemies.length = 0;
      s.shots.length = 0;
      h.x = 20;
      h.z = 10;
      h.y = 0;
      h.yaw = 0;
      h.cd = 999;
      h.wEl = 'terre';
      h.m.hCrit = o.crit ? 9 : -9;
      h.pitch = Math.atan2(o.visY - (h.eye - 0.1), 9);
      s.enemies.push({
        id: s.nid++,
        el: o.el,
        path: 0,
        d: 0,
        hp: o.hp || 1e9,
        max: o.hp || 1e9,
        sp: 0,
        k: 'b',
        arm: 0,
        rev: 0,
        atk: 0,
        bur: false,
        ang: 0,
        boss: false,
        bt: 0,
        off: 0,
        slow: 0,
        burn: 0,
        stun: 0,
        x: 20,
        z: 1,
        fm: true,
        tc: null,
        ox: 0,
        oz: 0,
        dx: 0,
        dz: 0,
        gy: 0
      });
    }, o);
    await p.waitForTimeout(700); // l'ennemi prend sa place à l'écran
    await p.evaluate(() => {
      const g = __g(),
        s = g.sim;
      s.hero.cd = 0;
      for (let i = 0; i < 40; i++) {
        g.step(s, 1 / 60, Object.assign({}, g.inp, { fire: i === 0 }));
        s.events.length = 0;
        g.toucheTick(); // comme les images du jeu
      }
      s.hero.cd = 999; // plus d'autre tir (le tir auto du jeu)
    });
    // la capture est plus lente que l'éclair : on fige les animations de l'ATH à un instant du début (X : 40 ms, chiffre : 150 ms)
    await p.evaluate(() => {
      for (const a of document.getAnimations()) {
        const d = a.effect && a.effect.getTiming().duration;
        if (d > 0 && d <= 300) {
          a.pause();
          a.currentTime = 40;
        } else if (d === 600) {
          a.pause();
          a.currentTime = 150;
        }
      }
    });
    await p.screenshot({ path: pre + nom + '.png' });
    await p.waitForTimeout(900);
  };
  await scene('01-normal', { el: 'terre', visY: 0.8 });
  await scene('02-fort', { el: 'elec', visY: 0.8 });
  await scene('03-tete', { el: 'terre', visY: 1.8 });
  await scene('04-critique', { el: 'terre', visY: 0.8, crit: true });
  await scene('05-tue', { el: 'terre', visY: 0.8, hp: 1 });
  console.log(errs.length ? errs.join('\n') : 'aucune erreur de page');
  await b.close();
})();
