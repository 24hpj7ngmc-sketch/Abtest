// (V19.19) La vue d’en haut et les effets de construction (lobby/archi.js), sur son île d’essai : le bouton dans les menus du Marteau et de la Pelle,
// la caméra au-dessus de soi, le point visé devant soi, glisser monte la caméra, la Main la ferme ; les éclats d’une pose et d’un coup de pelle, qui s’effacent ; sur une vraie île, rien.
// usage : ./mktest.sh puis node tests/runarchi.js   (≈ 10 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0;
  const ok = (nom, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok   ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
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
  const G = (f, a) => p.evaluate(f, a);
  const chips = () => G(() => [...document.querySelectorAll('.ath-sous .ath-chip')].map(b => b.dataset.k));
  const image = () => G(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  // 1. une vraie île : pas de bouton, pas de vue d'en haut
  const vraie = await G(() => {
    const g = __g();
    document.getElementById('premV').hidden = true;
    g.lobTool('pelle');
    g.ARCH.on = true;
    const r = { on: g.archOn() };
    g.ARCH.on = false;
    return r;
  });
  ok('vraie île : pas de vue d’en haut', !vraie.on, vraie);
  // 2. son île d'essai
  await G(() => {
    const g = __g();
    window.ESSAI.essai = () => ({ sorte: 'mien', depart: 'max' });
    g.save.evo = 6;
    g.LB.x = -120;
    g.LB.z = 50;
    g.LB.yaw = 0;
    g.LB.pitch = 0;
    g.lobTool('pelle');
    g.lobBar();
  });
  ok('Pelle : le bouton « Vue d’en haut »', (await chips()).includes('v:archi'), await chips());
  await G(() => __g().lobSousChoix('v:archi'));
  for (let i = 0; i < 40; i++) await image();
  const haut = await G(() => {
    const g = __g();
    return {
      on: g.archOn(),
      camY: g.lcam.position.y - g.hAt(g.LB.x, g.LB.z),
      camZ: g.lcam.position.z - g.LB.z,
      rx: g.lcam.rotation.x,
      tz: g.LB.tz - g.LB.z,
      tx: g.LB.tx - g.LB.x
    };
  });
  ok('la caméra est au-dessus de soi, penchée vers le sol', haut.on && haut.camY > 20 && haut.rx < -0.7, haut);
  ok('le point visé est devant soi', haut.tz < -8 && Math.abs(haut.tx) < 0.01, haut);
  const h = await G(() => {
    const g = __g(),
      h0 = g.ARCH.h;
    g.lobTurn(0, 60);
    return [h0, g.ARCH.h];
  });
  ok('glisser vers le bas : la caméra monte', h[1] > h[0], h);
  // un coup de pelle : de la poussière, qui s'efface
  const fx = await G(() => {
    const g = __g();
    g.pelleChoix('p:peindre');
    g.pelleChoix('p:c1');
    g.pelleCoup(g.LB.tx, g.LB.tz, true);
    return g.FXC.L.filter(o => o.visible).length;
  });
  ok('un coup de pelle soulève de la poussière', fx > 0, fx);
  await G(() => __g().archTick(3));
  ok('elle s’efface', !(await G(() => __g().FXC.L.some(o => o.visible))));
  // le Marteau : le bouton, une pose avec ses éclats et son onde
  const pose = await G(() => {
    const g = __g();
    g.lobTool('marteau');
    g.lobBar();
    const k = [...document.querySelectorAll('.ath-sous .ath-chip')].map(b => b.dataset.k);
    g.consChoix('c:dec');
    return { k, on: g.archOn() };
  });
  ok('Marteau : le bouton, la vue reste d’en haut', pose.k.includes('v:archi') && pose.on, pose);
  await image();
  await image();
  const p2 = await G(() => {
    const g = __g(),
      n = g.save.vil.length;
    g.lobAct(1);
    return {
      pose: g.save.vil.length === n + 1,
      why: g.LB.why,
      eclats: g.FXC.L.filter(o => o.visible).length,
      onde: g.FXC.O.some(o => o.visible)
    };
  });
  ok('poser d’en haut : posé, avec les éclats et l’onde', p2.pose && p2.eclats > 10 && p2.onde, p2);
  // la Main : la vue normale revient
  await G(() => __g().lobTool('main'));
  for (let i = 0; i < 40; i++) await image();
  const bas = await G(() => {
    const g = __g();
    return { on: g.archOn(), camY: g.lcam.position.y - g.LB.y };
  });
  ok('la Main : la vue normale revient', !bas.on && bas.camY < 3, bas);
  ok('aucune erreur dans la page', !errs.length, errs);
  console.log(bad ? bad + ' raté(s)' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
