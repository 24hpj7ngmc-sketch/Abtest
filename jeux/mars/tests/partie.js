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
    // remplir le sac : { pierre: 20, … }, en plus de ce qu'il porte
    plein = o =>
      J(o => {
        for (const k in o) __mars.SURVIE.range(__mars.S.j.sac, 99, k, o[k]);
      }, o),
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
    'la pelle trouve de la glace',
    await J(() => __mars.SURVIE.combien(__mars.S.j.sac, 'glace') > 0),
    await J(() => __mars.S.j.sac)
  );
  await roue('pelle', 1);
  const pioche0 = await J(() => __mars.S.j.sac.find(p => p.k === 'pioche').u);
  await J(() => Object.assign(__mars.S.j, { x: -15, z: -2.2, yaw: 0 }));
  const tir = [770, 364]; // le quart de rond « Viser » (son rectangle déborde sur Saut)
  await T('touchStart', tir);
  await W(1500);
  await T('touchEnd');
  ok(
    'garder « Casser » remplit le sac et use la pioche',
    await J(pioche0 => __mars.S.j.sac.length > 5 && __mars.S.j.sac.find(p => p.k === 'pioche').u < pioche0, pioche0),
    await J(() => __mars.S.j.sac)
  );
  // bâtir un mur
  await J(() =>
    Object.assign(__mars.S.j, {
      x: 1.5,
      z: 3,
      yaw: Math.PI,
      pitch: -0.2
    })
  );
  await plein({ pierre: 40 });
  const avant = await J(() => __mars.SURVIE.combien(__mars.S.j.sac, 'pierre'));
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
    await J(
      ([n, a]) => __mars.S.bats.length === n + 1 && __mars.SURVIE.combien(__mars.S.j.sac, 'pierre') < a,
      [nb, avant]
    ),
    await J(() => [__mars.S.bats.length, __mars.S.j.sac])
  );
  await roue('vue');
  ok('la vue d’en haut s’ouvre', await J(() => !!__mars.vue));
  await J(() => __mars.prendOutil(null));
  // un établi : son bouton ouvre l'écran, on fabrique, on range dans le coffre
  await plein({ pierre: 40, fer: 12, fibre: 12, charbon: 9 });
  const poste = async type => {
    await J(type => {
      const S = __mars.S,
        b = __mars.REGLES.pose(S, type, type === 'coffre' ? 3 : -2, 4, 0).bat || S.bats.find(b => b.type === type);
      Object.assign(S.j, { x: b.x, z: b.z + 1.5, yaw: 0, pitch: 0 });
    }, type);
    await W(250);
    const q = await milieu('#bPoste');
    await T('touchStart', q);
    await W(60);
    await T('touchEnd');
    await W(250);
  };
  await poste('forge');
  ok(
    'le bouton de la forge ouvre son écran',
    await J(() => __mars.SAC.ouvert && /Lingot/.test(document.getElementById('sacV').textContent))
  );
  await J(() => document.querySelector('#sacV [data-a=fait]').click());
  await W(150);
  ok(
    'un toucher lance un lingot',
    await J(
      () =>
        __mars.S.bats.find(b => b.type === 'forge').file?.k !== undefined ||
        !!__mars.S.bats.find(b => b.type === 'forge').file
    )
  );
  await J(() => __mars.SAC.ferme());
  await poste('coffre');
  ok(
    'le coffre s’ouvre avec ses cases',
    await J(() => __mars.SAC.ouvert && document.querySelectorAll('#sacV .case').length > 24)
  );
  await J(() => __mars.SAC.ferme());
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
    __mars.REGLES.blesse(__mars.S, 999, { x: 0, z: 0 });
  });
  await W(5600);
  ok(
    'on se relève à l’abri avec ses outils, le sac est resté au sol',
    await J(
      () =>
        __mars.S.j.mort <= 0 &&
        Math.hypot(__mars.S.j.x + 5, __mars.S.j.z - 1.6) < 1 &&
        __mars.S.j.sac.every(p => __mars.SURVIE.OBJETS[p.k].outil) &&
        __mars.S.sacs.some(s => s.sorte === 'mort')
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
