// (crew céleste, partie B) les captures du palais du crew, rendues par le moteur d'aperçu local, à hauteur d'homme (la caméra du joueur, 1,7 m).
//   usage : ./mktest.sh puis node tests/shotpalais.js [nom…]   (sans nom : toutes) → shots/palais-<nom>.png
//   seul, a3, a6 : le palais à l'évolution 6, seul, à 3 membres, à 6 membres (CREW.simMembres, comme l'outil DEV), du même endroit, devant la cour
//   appart1, appart6 : son appart, à l'évolution 1 puis 6 (de la porte du palier, vers la façade) ; enfilade6 : les cinq pièces en enfilade (évolution 6, de la chambre)
//   hall : le grand hall commun (évolution 3) ; tour : l'escalier de la tour (évolution 3, 3 étages) ; noms : les noms sur les balcons (évolution 3, 3 étages, de la cour) ;
//   palier : la porte d'un appart et son nom, sur le palier de la tour
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const TOUT = ['seul', 'a3', 'a6', 'appart1', 'appart6', 'enfilade6', 'hall', 'tour', 'noms', 'palier'];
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
    window.__nobebes = true;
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
    const SIM = [
      { u: 'a', nom: 'Léa', depuis: 1 },
      { u: 'b', nom: 'Maxou', depuis: 2 },
      { u: 'c', nom: 'Sam', depuis: 3 },
      { u: 'd', nom: 'Jade', depuis: 4 },
      { u: 'e', nom: 'Ninon', depuis: 5 }
    ];
    // le palais seul au centre (la Citadelle cachée), à l'évolution e, avec m membres de plus que soi
    window.__palais = (e, m) => {
      g.save.evo = e;
      g.terrSetR(g.ILR[e - 1]);
      g.CREW.simMembres = SIM.slice(0, m);
      for (const B of g.save.vil.slice()) g.vilDel(B);
      const B = { t: 'maison', x: 0, z: 0, r: 0, l: e };
      g.save.vil.push(B);
      g.vilAdd(B);
      g.terrLocks();
      g.vilGround();
      if (g.getCITV()) g.getCITV().visible = false;
      if (g.PAY && g.PAY.root) g.PAY.root.visible = false; // (sans les arbres du paysage, qui cachent le palais)
      return g.vilV.get(B.id).userData.m.userData.prep.palais;
    };
    // le joueur en (x, z) du palais, à la hauteur y du palais (ou sur le sol), regard yaw, tangage pitch ; tenu à chaque image
    window.__vue = (x, z, yaw, pitch, y) => {
      clearInterval(window.__hold);
      const f = () => {
        g.LB.x = x;
        g.LB.z = z;
        g.LB.y = y === undefined ? g.walkAt(x, z, g.hAt(x, z) + 3) : y;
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
    await p.waitForTimeout(2400);
    await p.evaluate(() => {
      document.querySelectorAll('.ath-alertes > div').forEach(d => d.remove());
      const c = document.getElementById('pastC');
      if (c) c.style.display = 'none';
    });
    await p.waitForTimeout(400);
    await p.screenshot({ path: 'shots/palais-' + nom + '.png' });
    console.log('shots/palais-' + nom + '.png');
  };
  for (const n of noms) {
    if (n === 'seul' || n === 'a3' || n === 'a6') {
      await p.evaluate(m => {
        window.__palais(6, m);
        window.__vue(0, 96, 0, 0.42);
      }, { seul: 0, a3: 2, a6: 5 }[n]);
      await photo(n);
    } else if (n === 'appart1' || n === 'appart6') {
      // de la porte du palier, dans son appart (tout en haut), vers la façade et le balcon, un peu de côté
      await p.evaluate(
        e => {
          const P = window.__palais(e, 2),
            A = P.etages[P.n - 1];
          window.__vue(-1.2, A.z0 + 0.8, 2.7, -0.05, A.y);
        },
        n === 'appart1' ? 1 : 6
      );
      await photo(n);
    } else if (n === 'enfilade6') {
      await p.evaluate(() => {
        const P = window.__palais(6, 2),
          A = P.etages[P.n - 1];
        window.__vue(A.x0 + 1.0, A.z1 - 2.1, -Math.PI / 2 + 0.06, -0.02, A.y);
      });
      await photo(n);
    } else if (n === 'hall') {
      await p.evaluate(() => {
        const P = window.__palais(3, 2);
        window.__vue(0, P.portes.zci - 0.8, 0.35, 0.05, P.hall);
      });
      await photo(n);
    } else if (n === 'noms') {
      await p.evaluate(() => {
        const P = window.__palais(3, 2);
        window.__vue(0, P.portes.zc + 30, 0, 0.5);
      });
      await photo(n);
    } else if (n === 'palier') {
      await p.evaluate(() => {
        const P = window.__palais(3, 2),
          T = P.tour;
        window.__vue(0.4, T.z + T.r0 + 0.6, Math.PI + 0.1, 0.3, P.niv[1]);
      });
      await photo(n);
    } else if (n === 'tour') {
      await p.evaluate(() => {
        const P = window.__palais(3, 2),
          T = P.tour;
        window.__vue(
          Math.sin(2.4) * (T.r1 - 0.4),
          T.z + Math.cos(2.4) * (T.r1 - 0.4),
          2.4 + Math.PI / 2 + 0.25,
          0.3,
          P.niv[0] + 3.5
        );
      });
      await photo(n);
    }
  }
  console.log(errs.length ? 'ERREURS ' + errs.join(' | ') : 'sans erreur');
  await b.close();
})();
