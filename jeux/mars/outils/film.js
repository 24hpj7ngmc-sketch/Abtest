// La partie du robot, en mouvement dans le Direct : il joue dans la vraie page, et chaque moment (ramasser, poser, fabriquer, se battre) part en film de six secondes.
//   node jeux/mars/outils/film.js [films, 12] [--garde dossier] [--sans-envoi]
// Ici la 3D se dessine sans carte graphique : un film arrive toutes les 12 s environ, un peu après l'action, pas en continu.
const { chromium } = require('playwright'),
  { execFileSync } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  robot = require('../tests/regles');
const A = process.argv.slice(2),
  N = +A.find(a => /^\d+$/.test(a)) || 12,
  garde = A.includes('--garde') ? A[A.indexOf('--garde') + 1] : fs.mkdtempSync(path.join(os.tmpdir(), 'film-')),
  IMAGES = 45;
(async () => {
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    // l'écran du téléphone couché, en plus petit : tout l'affichage du jeu est dans l'image
    p = await b.newPage({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 0.65,
      hasTouch: true,
      isMobile: true
    });
  let I = [],
    n = 0,
    fini;
  const fin = new Promise(r => (fini = r));
  p.on('pageerror', e => console.log('ERREUR', e.message.slice(0, 300)));
  await p.exposeFunction('__image', async () => {
    I.push(await p.screenshot({ type: 'jpeg', quality: 42, scale: 'device' }));
  });
  await p.exposeFunction('__film', phrase => {
    const d = path.join(garde, String(++n).padStart(2, '0'));
    fs.mkdirSync(d, { recursive: true });
    I.forEach((x, i) => fs.writeFileSync(path.join(d, String(i).padStart(3, '0') + '.jpg'), x));
    I = [];
    if (A.includes('--sans-envoi')) console.log(n, phrase);
    else
      console.log(
        execFileSync(
          'python3',
          [path.join(__dirname, '../../../dessin/direct_film.py'), 'Premier jour sur Mars', d, phrase, '--pas', '133'],
          { encoding: 'utf8' }
        ).trim()
      );
    if (n >= N) fini();
  });
  await p.addInitScript(() => (window.__sansBoucle = window.__sansDessin = true));
  await p.goto('file://' + path.resolve(__dirname, '../construit/test.html'));
  const joue = p.evaluate(
    async ([src, IMAGES]) => {
      const M = __mars,
        G = M.REGLES,
        marche = {
          voulu: (y, f, r, v) => ({
            x: (-Math.sin(y) * f + Math.cos(y) * r) * v,
            z: (-Math.cos(y) * f - Math.sin(y) * r) * v
          })
        },
        vus = {};
      let n = 0,
        reste = 0,
        phrase = '',
        repos = 0,
        yaw = M.S.j.yaw,
        pitch = 0,
        etabli = null;
      // ce qui mérite un film ; chaque sorte revient au plus trois fois, le combat plus souvent
      const moment = (S, c) => {
        const B = S.bats.length,
          but = S.buts[S.but],
          pres = S.betes.filter(e => e.ter < 0.4 && Math.hypot(e.x - S.j.x, e.z - S.j.z) < 14);
        const L = [
          pres.length && [
            'combat' + S.phase,
            G.BETES[pres[0].k].nom ? 'Il affronte le ' + G.BETES[pres[0].k].nom + '.' : 'Il se bat.',
            4
          ],
          S.phase === 'nuit' && ['nuit', 'La nuit est tombée, il défend la base.', 3],
          etabli && ['fait' + etabli.type, 'Il fabrique : ' + G.BATS[etabli.type].nom.toLowerCase() + '.', 2],
          B > (vus.B ?? B) && [
            'pose' + S.bats[B - 1].type,
            'Il pose : ' + G.BATS[S.bats[B - 1].type].nom.toLowerCase() + '.',
            1
          ],
          c.creuse && ['creuse', 'Il creuse la roche à la pioche.', 2],
          ['but' + but.id, 'Son but : ' + but.t(S) + '.', 1]
        ];
        vus.B = B;
        for (const m of L) if (m && (vus[m[0]] || 0) < m[2]) return ((vus[m[0]] = (vus[m[0]] || 0) + 1), m[1]);
      };
      const vraiFabrique = G.fabrique;
      G.fabrique = (S, b, i, k) => {
        const r = vraiFabrique(S, b, i, k);
        if (r && b) etabli = b;
        return r;
      };
      const montre = async (S, dt) => {
        // son regard glisse vers ce qu'il fait, au lieu de sauter
        const vrai = [S.j.yaw, S.j.pitch];
        yaw += Math.atan2(Math.sin(vrai[0] - yaw), Math.cos(vrai[0] - yaw)) * 0.4;
        pitch += (vrai[1] - pitch) * 0.4;
        S.j.yaw = yaw;
        S.j.pitch = pitch;
        window.__sansDessin = false;
        M.montre(dt);
        window.__sansDessin = true;
        [S.j.yaw, S.j.pitch] = vrai;
        await __image();
      };
      const S = await new Function('return ' + src)()(
        G,
        M.SURVIE,
        marche,
        M.S,
        async (S, dt, c) => {
          const combat = S.betes.some(e => e.ter < 0.4 && Math.hypot(e.x - S.j.x, e.z - S.j.z) < 14);
          if (!combat && !c.creuse && (c.x || c.z)) {
            S.j.yaw = Math.atan2(-c.x, -c.z);
            S.j.pitch = -0.06;
          }
          if (c.creuse) S.j.pitch = -0.25;
          if (reste) {
            const o = combat || S.phase === 'nuit' ? null : c.creuse ? 'pioche' : 'main';
            if (o !== M.outil) M.prendOutil(o);
          }
          G.pas(S, dt, c);
          M.EFX.tick(dt);
          repos -= dt;
          if (!reste && repos <= 0 && (phrase = moment(S, c))) reste = IMAGES;
          if (++n % 4) return;
          if (!reste) return void M.montre(dt * 4);
          await montre(S, dt * 4);
          reste--;
          // à l'établi : l'écran s'ouvre une seconde et demie, comme pour un joueur
          if (etabli && reste > 12) {
            M.SAC.ouvre(etabli);
            for (let i = 0; i < 12; i++, reste--) await montre(S, 0.001);
            M.SAC.ferme();
          }
          etabli = null;
          if (reste <= 0) {
            reste = 0;
            repos = 4;
            await __film('Le robot joue, jour ' + S.jour + '. ' + phrase);
          }
        },
        2
      );
      return S.jour;
    },
    [
      robot
        .toString()
        .replace('function robot', 'async function robot')
        .replace(/\n    avance\(/, '\n    await avance('),
      IMAGES
    ]
  );
  await Promise.race([fin, joue]).catch(e => console.log('ERREUR', e.message.slice(0, 300)));
  joue.catch(() => {});
  await b.close();
})();
