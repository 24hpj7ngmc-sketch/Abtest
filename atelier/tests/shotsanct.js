// captures de contrôle du Sanctuaire (absence, chantier S), rendues par le moteur d'aperçu local ; à comparer aux maquettes /home/claude/maquettes/portail-cs1.png, portail-cs2.png et portail-cj2.png
//   usage : ./mktest.sh puis node tests/shotsanct.js   → shots/sanct-ile.png (le Sanctuaire avec sa bulle), sanct-niveaux.png (niveaux 1, 2, 3 côte à côte : trois captures recollées), sanct-serie.png (la page de la série)
// (844 × 390, deviceScaleFactor 2)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const ctx = await b.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true
  });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nohv = true;
    window.__noguide = true;
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200));
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(2500);
  // l'île d'un nouveau joueur : le Sanctuaire est là, la série au jour 4 (3 jours pris), le coffre prêt ; l'or de la maquette (1 400 or, 620 éclats)
  await p.evaluate(() => {
    const g = __g(),
      s = g.save;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    s.dev = false;
    s.gold = 1400;
    s.sh[g.getHero()] = 620;
    g.GV.aff.or = g.GV.f.or = 1400;
    g.GV.aff.ecl = g.GV.f.ecl = 620;
    delete g.GV.d.or;
    s.coffre = { j: 3, d: '2000-01-01', p: 1 };
    s.hv.t = Date.now();
    for (const k in g.HV) s.hv.s[k] = 0;
    g.pastMaj();
    // le joueur à 10 m du Sanctuaire, face à lui (comme la maquette : le coffre devant l'arche)
    window.__vers = (dist, haut, lat) => {
      const B = s.vil.find(B => B.t === 'sanct'),
        x = B.x + Math.sin(B.r) * dist + Math.cos(B.r) * (lat || 0),
        z = B.z + Math.cos(B.r) * dist - Math.sin(B.r) * (lat || 0);
      clearInterval(window.__hold);
      window.__hold = setInterval(() => {
        g.LB.x = x;
        g.LB.z = z;
        g.LB.y = g.hAt(x, z);
        g.LB.vy = 0;
        g.LB.yaw = Math.atan2(x - B.x, z - B.z);
        g.LB.pitch = haut;
        if (g.GUIDE.g) g.GUIDE.g.visible = false; // le Guide, resté au point de départ, n'est pas dans la vue de la maquette
      }, 8);
    };
    window.__vers(11, 0.18);
  });
  await p.waitForTimeout(1800);
  const sansAnnonces = () => p.evaluate(() => document.querySelectorAll('.ath-alertes > div').forEach(d => d.remove()));
  await sansAnnonces();
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'shots/sanct-ile.png' });
  // les niveaux : 1, 2, 3 (un peu plus près, la bulle et les annonces retirées), recollés
  const W = 844 * 2,
    H = 390 * 2;
  for (const l of [1, 2, 3]) {
    await p.evaluate(l => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'sanct');
      B.l = l;
      g.vilRe(B);
      window.__vers(10, 0.1, -3.5);
      document.getElementById('pastC').style.display = 'none';
      document.querySelector('.ath-alertes') && (document.querySelector('.ath-alertes').style.display = 'none');
    }, l);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: 'shots/sanct-niv' + l + '.png', clip: { x: 844 * 0.2, y: 0, width: 844 * 0.6, height: 390 } });
  }
  require('child_process').execFileSync('python3', [
    '-c',
    `from PIL import Image
ims=[Image.open('shots/sanct-niv%d.png'%i) for i in (1,2,3)]
w,h=ims[0].size
o=Image.new('RGB',(w*3,h))
for i,m in enumerate(ims):o.paste(m,(i*w,0))
o.save('shots/sanct-niveaux.png')`
  ]);
  // la page de la série (portail-cj2) : la bulle ouvre la page (jour 4)
  await p.evaluate(() => {
    const g = __g();
    g.save.vil.find(B => B.t === 'sanct').l = 1;
    g.vilRe(g.save.vil.find(B => B.t === 'sanct'));
    document.getElementById('pastC').style.display = '';
    g.sanctOuvrir();
  });
  await p.waitForTimeout(900);
  await p.screenshot({ path: 'shots/sanct-serie.png' });
  console.log('shots/sanct-ile.png, sanct-niveaux.png, sanct-serie.png', errs.length ? errs : 'sans erreur');
  await b.close();
})();
