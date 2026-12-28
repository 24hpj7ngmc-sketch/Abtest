// Deux jours entiers dans la vraie page : le robot de regles.js joue du réveil à la fin du jour 2, tout l'affichage suit (sans dessiner la 3D, sauf les photos).   node jeux/mars/tests/entiere.js [dossier de photos]   (≈ 40 s)
const { chromium } = require('playwright'),
  path = require('path'),
  robot = require('./regles');
(async () => {
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    p = await b.newPage({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true
    }),
    err = [];
  p.on('pageerror', e => err.push(e.message.slice(0, 300)));
  await p.addInitScript(() => (window.__sansBoucle = window.__sansDessin = true));
  await p.goto('file://' + path.resolve(__dirname, '../construit/test.html'));
  const R = await p.evaluate(
    ([src, photos]) => {
      const M = __mars,
        marche = {
          voulu: (y, f, r, v) => ({
            x: (-Math.sin(y) * f + Math.cos(y) * r) * v,
            z: (-Math.cos(y) * f - Math.sin(y) * r) * v
          })
        },
        out = [],
        J = [];
      let n = 0,
        ms = 0,
        pire = 0;
      const S = new Function('return ' + src)()(
        M.REGLES,
        M.SURVIE,
        marche,
        M.S,
        (S, dt, c) => {
          M.REGLES.pas(S, dt, c);
          // le module des effets fait ses choix ; on affiche une image sur trois
          M.EFX.tick(dt);
          if (++n % 3) return;
          const t = performance.now();
          M.montre(dt);
          const d = performance.now() - t;
          ms += d;
          pire = Math.max(pire, d);
          if (photos && n % 1500 === 0) {
            window.__sansDessin = false;
            M.montre(0.001);
            window.__sansDessin = true;
            out.push(document.getElementById('game').toDataURL('image/jpeg', 0.8));
          }
        },
        2,
        S => (J.push([S.jour, S.gagne, S.buts[S.but].id]), M.montre(0.03))
      );
      M.montre(0.03);
      return {
        jours: J,
        gagne: S.gagne,
        vague: S.vague,
        min: S.t / 60,
        but: S.but,
        tues: S.st.tues,
        effets: M.EFX.pris,
        moy: ms / n,
        pire,
        vues: M.scene.children.length,
        out
      };
    },
    [robot.toString(), !!process.argv[2]]
  );
  R.out.forEach((d, i) =>
    require('fs').writeFileSync(path.join(process.argv[2], 'p' + i + '.jpg'), Buffer.from(d.split(',')[1], 'base64'))
  );
  delete R.out;
  const bon = R.jours.length === 2 && R.jours[0][2] === 'nuit' && !err.length;
  console.log(
    (bon ? 'ok   ' : 'RATÉ ') + 'deux jours entiers — ' + JSON.stringify(R) + ' ' + err.slice(0, 3).join(' | ')
  );
  await b.close();
  process.exit(bon ? 0 : 1);
})();
