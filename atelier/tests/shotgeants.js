// (géants) les captures de la commande, rendues par le moteur d'aperçu local : un seul bâtiment par image, en grand, à hauteur d'homme (la caméra du joueur, 1,7 m).
//   usage : ./mktest.sh puis node tests/shotgeants.js [nom…]   (sans nom : toutes) → shots/geants-<nom>.png
//   inventaire : l'onglet Inventaire de l'Atelier des bâtisseurs (5 décors rentrés) ; village-jour1, village-fin : le village vu du ciel (île neuve ; village d'exemple au niveau de l'île, évolution 6)
//   hall-1, hall-3, hall-6 : le Hall des héros du même endroit, 8 m devant la porte de la Citadelle des portails, à sa place du plan (perron à 20 m de la porte)
//   les bâtiments seuls (posés au centre, la Citadelle cachée) : hall-face, elem, maison, arsenal (niveau 6), taverne, musee (niveau 6) ; dedans : la grande salle de la Taverne ; terrasse : celle de son toit
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const TOUT = [
  'inventaire',
  'village-jour1',
  'village-fin',
  'hall-1',
  'hall-3',
  'hall-6',
  'hall-face',
  'elem',
  'maison',
  'arsenal',
  'taverne',
  'musee',
  'dedans',
  'terrasse'
];
(async () => {
  const noms = process.argv.slice(2).length ? process.argv.slice(2) : TOUT;
  fs.mkdirSync('shots', { recursive: true });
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
  const p = await ctx.newPage(),
    errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForFunction(
    () => typeof __g === 'function' && __g().renderer && __g().renderer.info.render.triangles > 0,
    null,
    { timeout: 60000 }
  );
  await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const g = __g();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    // l'évolution de l'île (rayon, montagne)
    window.__evo = e => {
      g.save.evo = e;
      g.terrSetR(g.ILR[e - 1]);
    };
    // pose seule : le bâtiment t au niveau L en (x, z), tourné de r ; la Citadelle cachée ou non
    window.__pose = (t, L, x, z, r, cit) => {
      for (const B of g.save.vil.slice()) g.vilDel(B);
      const B = { t, x, z, r, l: L };
      g.save.vil.push(B);
      g.vilAdd(B);
      g.terrLocks();
      g.vilGround();
      if (g.getCITV()) g.getCITV().visible = !!cit;
      return B;
    };
    // le joueur en (x, z), regard yaw, tangage pitch, à hauteur d'homme sur ce qui le porte le plus haut (y = 'bas' : le sol d'en bas ; un nombre : cette hauteur) ; tenu à chaque image
    window.__vue = (x, z, yaw, pitch, y) => {
      clearInterval(window.__hold);
      const f = () => {
        g.LB.x = x;
        g.LB.z = z;
        g.LB.y = y === 'bas' ? g.walkAt(x, z, g.hAt(x, z) + 3) : y !== undefined ? y : g.walkAt(x, z, 1e9);
        g.LB.vy = 0;
        g.LB.yaw = yaw;
        g.LB.pitch = pitch;
        if (g.GUIDE.g) g.GUIDE.g.visible = false;
      };
      f();
      window.__hold = setInterval(f, 8);
    };
  });
  const photo = async nom => {
    await p.waitForTimeout(2200);
    await p.evaluate(() => {
      document.querySelectorAll('.ath-alertes > div').forEach(d => d.remove());
      const c = document.getElementById('pastC');
      if (c) c.style.display = 'none';
    });
    await p.waitForTimeout(400);
    await p.screenshot({ path: 'shots/geants-' + nom + '.png' });
    console.log('shots/geants-' + nom + '.png');
  };
  const SEUL = {
    'hall-face': ['hall', 6, 92, 0.4],
    elem: ['elem', 6, 60, 0.5],
    maison: ['maison', 6, 75, 0.4],
    arsenal: ['armes', 6, 70, 0.4],
    taverne: ['taverne', 6, 62, 0.32],
    musee: ['musee', 6, 62, 0.3]
  };
  for (const n of noms) {
    if (n === 'inventaire') {
      await p.evaluate(() => {
        const g = __g();
        for (const k of ['lanterne', 'fleurs', 'arbre', 'statue', 'fontaine']) g.invAjoute(k);
        g.batOuvrir('atelier', 'inv', { B: g.save.vil.find(B => B.t === 'atelier') });
      });
      await p.waitForTimeout(900);
      await p.screenshot({ path: 'shots/geants-inventaire.png' });
      console.log('shots/geants-inventaire.png');
      await p.evaluate(() => __g().batFermer());
    } else if (n === 'village-jour1' || n === 'village-fin') {
      // vu d'en haut, du sud de l'île, le regard à 63° sous l'horizon vers le village
      await p.evaluate(fin => {
        const g = __g();
        if (fin) {
          window.__evo(6);
          g.save.dev = true;
          g.vilDemo(null, false, true);
          g.save.dev = false;
          g.citGrandit();
        }
        if (g.getCITV()) g.getCITV().visible = true;
        const h = fin ? 330 : 190,
          zc = fin ? 30 : 25;
        window.__vue(0, zc - h / Math.tan(1.1), Math.PI, -1.1, h);
      }, n === 'village-fin');
      await photo(n);
    } else if (/^hall-[136]$/.test(n)) {
      // à sa place du plan (perron à 20 m de la porte de la Citadelle), tourné vers elle ; le joueur 8 m devant la porte (z −36), le regard vers le Hall
      const L = +n.slice(5);
      await p.evaluate(L => {
        const g = __g();
        window.__evo(L);
        window.__pose('hall', L, 0, g.planPlace('hall', L)[1], Math.PI, true);
        window.__vue(0, -36, Math.PI, { 1: 0.16, 3: 0.3, 6: 0.48 }[L]);
      }, L);
      await photo(n);
    } else if (SEUL[n]) {
      await p.evaluate(([t, L, d, pitch]) => {
        window.__evo(6);
        window.__pose(t, L, 0, 0, 0, false);
        window.__vue(0, d, 0, pitch);
      }, SEUL[n]);
      await photo(n);
    } else if (n === 'dedans') {
      // la grande salle de la Taverne (niveau 6) : de l'entrée, vers la cheminée du fond
      await p.evaluate(() => {
        const g = __g();
        window.__evo(6);
        window.__pose('taverne', 6, 0, 0, 0, false);
        window.__vue(0, 3 * (8 / 7) * g.GEANT_G.taverne(6), 0, 0.02, 'bas');
      });
      await photo(n);
    } else if (n === 'terrasse') {
      // la terrasse du toit de la Taverne (niveau 6) : la tonnelle et les lampions, la vue sur l'île
      await p.evaluate(() => {
        const g = __g();
        window.__evo(6);
        window.__pose('taverne', 6, 0, 0, 0, false);
        window.__vue(0, 3 * (8 / 7) * g.GEANT_G.taverne(6), 0.45, 0.02);
      });
      await photo(n);
    }
  }
  console.log(errs.length ? 'ERREURS ' + errs.join(' | ') : 'sans erreur');
  await b.close();
})();
