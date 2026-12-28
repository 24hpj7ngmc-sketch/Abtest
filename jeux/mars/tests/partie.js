// La vraie page, avec de vrais doigts (iPhone simulé, sans dessiner la 3D) : marcher, regarder, creuser, bâtir, viser, la carte, la mort, la fin.   python3 jeux/mars/build.py && node jeux/mars/tests/partie.js   (≈ 20 s)
// Il faut construit/three.min.js (three 0.128.0) : npm pack three@0.128.0, ou la copie d'un autre dossier.
const { chromium } = require('playwright'),
  path = require('path');
let bad = 0;
const ok = (n, c, d) => {
  if (!c) bad++;
  console.log((c ? 'ok   ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
};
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
  p.on('pageerror', e => err.push(e.message.slice(0, 200)));
  await p.addInitScript(() => (window.__sansDessin = true));
  await p.goto('file://' + path.resolve(__dirname, '../construit/test.html'));
  const cdp = await p.context().newCDPSession(p),
    J = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    T = (type, ...pts) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: pts.map((q, i) => ({
          x: q[0],
          y: q[1],
          id: q[2] === undefined ? i : q[2]
        }))
      }),
    milieu = s =>
      J(s => {
        const r = document.querySelector(s).getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      }, s),
    roue = async (k, i) => {
      const c = await milieu('.rr-bouton');
      await T('touchStart', c);
      await W(420);
      const vise = async a => {
        const o = await J(([k, i]) => __mars.R.ou(k, i), a);
        await J(q => __mars.R.viser(q[0], q[1]), o);
        await W(180);
      };
      await vise([k]);
      if (i !== undefined) await vise([k, i]);
      await T('touchEnd');
      await W(160);
    };
  await W(500);
  await J(() => (__mars.S.betes = []));
  // marcher et regarder
  const a = await J(() => ({
    x: __mars.S.j.x,
    z: __mars.S.j.z,
    yaw: __mars.S.j.yaw
  }));
  await T('touchStart', [90, 310]);
  await T('touchMove', [90, 262]);
  await W(700);
  await T('touchEnd');
  const c = await J(() => ({ x: __mars.S.j.x, z: __mars.S.j.z }));
  ok('le joystick fait marcher', Math.hypot(a.x - c.x, a.z - c.z) > 2, [a, c]);
  await T('touchStart', [500, 200]);
  await T('touchMove', [420, 200]);
  await T('touchMove', [380, 200]);
  await T('touchEnd');
  ok('le doigt tourne le regard', Math.abs((await J(() => __mars.S.j.yaw)) - a.yaw) > 0.1);
  // les trois outils, par la roue ; la main vide, en lâchant au centre
  const barres = () => J(() => [...document.querySelectorAll('.jauge i')].map(i => parseInt(i.style.width)));
  ok(
    'oxygène, eau et faim ont leur barre',
    (await barres()).length === 3 && (await barres()).every(v => v > 50),
    await barres()
  );
  for (const [i, o] of ['pelle', 'pioche', 'repare'].entries()) {
    await roue('pelle', i);
    ok('la roue met en main : ' + o, (await J(() => __mars.outil)) === o, await J(() => __mars.outil));
  }
  const cb = await milieu('.rr-bouton');
  await T('touchStart', cb);
  await W(420);
  await T('touchEnd');
  await W(120);
  ok(
    'lâcher sur la main, au centre, vide les mains',
    (await J(() => __mars.outil)) === 'main',
    await J(() => __mars.outil)
  );
  await roue('pelle', 0);
  await J(() => Object.assign(__mars.S.j, { x: 0, z: 30, yaw: 0, eau: 40 }));
  await T('touchStart', [770, 364]);
  await W(2300);
  await T('touchEnd');
  ok(
    'la pelle trouve de la glace et donne à boire',
    (await J(() => __mars.S.j.eau)) > 50,
    await J(() => __mars.S.j.eau)
  );
  await roue('pelle', 1);
  await J(() => Object.assign(__mars.S.j, { x: -15, z: -2.2, yaw: 0, minerai: 0 }));
  const tir = [770, 364]; // le quart de rond « Viser » (son rectangle déborde sur Saut)
  await T('touchStart', tir);
  await W(1500);
  await T('touchEnd');
  ok(
    'garder « Casser » donne des minerais',
    (await J(() => __mars.S.j.minerai)) >= 3,
    await J(() => __mars.S.j.minerai)
  );
  // bâtir un mur
  await J(() =>
    Object.assign(__mars.S.j, {
      x: 1.5,
      z: 3,
      yaw: Math.PI,
      pitch: -0.2,
      minerai: 100
    })
  );
  await roue('bat', 1);
  ok('la roue choisit le mur', (await J(() => __mars.outil)) === 'mur', await J(() => __mars.outil));
  await W(200);
  const nb = await J(() => __mars.S.bats.length);
  await T('touchStart', tir);
  await W(80);
  await T('touchEnd');
  await W(150);
  ok(
    '« Poser » bâtit le mur dans le trou',
    (await J(() => [__mars.S.bats.length, __mars.S.j.minerai])).join() === [nb + 1, 94].join(),
    await J(() => [__mars.S.bats.length, __mars.S.j.minerai])
  );
  await roue('vue');
  ok('la vue d’en haut s’ouvre', await J(() => !!__mars.vue));
  await J(() => __mars.prendOutil(null));
  // viser : tir auto sur la bête
  await J(() => {
    const S = __mars.S;
    Object.assign(S.j, { x: 0, z: 24, y: 0, yaw: 0, pitch: 0 });
    window.B = __mars.REGLES.bete(S, 'tank', 0, 14, false);
    B.fige = 99;
  });
  await W(150);
  await J(() => (__mars.S.j.pitch = Math.atan2(B.y + 1.2 - __mars.S.j.y - 1.7, 10)));
  await T('touchStart', tir);
  await W(1300);
  await T('touchEnd');
  ok('garder « Viser » tire sur la bête', await J(() => B.vie < B.max - 30), await J(() => [B.vie, B.max]));
  // compétence (deux appuis)
  const cp = await milieu('#bAb');
  for (let i = 0; i < 2; i++) {
    await T('touchStart', cp);
    await W(40);
    await T('touchEnd');
    await W(60);
  }
  ok('deux appuis lancent la Compétence', (await J(() => __mars.S.j.comp)) > 0);
  // la carte et son menu, la partie est en pause
  await T('touchStart', [68, 60]);
  await W(50);
  await T('touchEnd');
  await W(250);
  const t1 = await J(() => __mars.S.t);
  await W(300);
  ok(
    'la mini-carte ouvre la carte, tout est en pause',
    (await J(() => !document.getElementById('mapV').hidden)) && (await J(() => __mars.S.t)) === t1
  );
  ok(
    'le menu a Paramètres, Partie, Multi, Quitter',
    await J(() =>
      ['Paramètres', 'Partie', 'Multi', 'Quitter', 'Reprendre'].every(t =>
        document.getElementById('mapOpt').textContent.includes(t)
      )
    )
  );
  await J(() => document.querySelector('#mapOpt [data-a=close]').click());
  await W(200);
  ok('« Reprendre » relance la partie', (await J(() => __mars.S.t)) > t1);
  // tomber, se relever à l'abri
  await J(() => {
    __mars.S.betes = [];
    __mars.S.j.minerai = 40;
    __mars.REGLES.blesse(__mars.S, 999, { x: 0, z: 0 });
  });
  await W(5600);
  ok(
    'on se relève à l’abri, la moitié des minerais reste au sol',
    await J(
      () =>
        __mars.S.j.mort <= 0 &&
        Math.hypot(__mars.S.j.x + 5, __mars.S.j.z - 1.6) < 1 &&
        __mars.S.j.minerai === 20 &&
        __mars.S.sacs.length === 1
    ),
    await J(() => __mars.S.j)
  );
  // la fin
  await J(() => {
    const S = __mars.S;
    __mars.REGLES.nuit(S);
    Object.assign(S, { geant: true, vt: __mars.REGLES.B.nuit - 0.3, betes: [] });
  });
  await W(2900);
  ok(
    'la nuit tenue ouvre l’écran de fin',
    await J(() => /victoire/i.test(document.querySelector('[class^=fin-]').textContent))
  );
  ok(
    'elle propose le jour 2',
    await J(() => [...document.querySelectorAll('button')].some(q => /Continuer : jour 2/.test(q.textContent)))
  );
  ok('aucune erreur', !err.length, err.slice(0, 3));
  await b.close();
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est ok');
  process.exit(bad ? 1 : 0);
})();
