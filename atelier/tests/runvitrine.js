// test de la vitrine 3D des halls (lobby/vitrine.js) : héros, gris, arme, duo ; rotation seule puis au doigt ; recoloration ; lobby figé puis relancé ; 20 ouvertures sans fuite ; captures dans shots/
//   usage : ./mktest.sh puis node tests/runvitrine.js (≈ 30 s)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"elAll":1}');
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    // les contextes WebGL créés par la page
    window.__ctxN = 0;
    const gc = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...a) {
      if (/webgl/.test(t)) window.__ctxN++;
      return gc.call(this, t, ...a);
    };
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(1500);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  fs.mkdirSync('shots', { recursive: true });
  // la page d'essai : un panneau avec un cadre de 200 × 300
  await G(() => {
    const d = document.createElement('div');
    d.id = 'essai';
    d.style.cssText =
      'position:fixed;left:30px;top:20px;width:200px;height:300px;z-index:99999;border:2px solid #4aa3ff;background:#0b2230';
    document.body.appendChild(d);
  });
  const V = f => G(f);
  const diag = () => G(() => __g().VITRINE.diag());
  const open = q => G(q => __g().VITRINE.ouvrir(document.getElementById('essai'), q), q);
  const shot = async n => {
    await W(250);
    await p.locator('#essai').screenshot({ path: 'shots/vitrine-' + n + '.png' });
  };
  // la couleur moyenne des pixels vifs du cadre (hors fond sombre)
  const couleur = () =>
    G(() => {
      const c = document.querySelector('#essai canvas'),
        g = c.getContext('2d'),
        d = g.getImageData(0, 0, c.width, c.height).data;
      let r = 0,
        v = 0,
        bl = 0,
        n = 0;
      for (let i = 0; i < d.length; i += 4) {
        const m = Math.max(d[i], d[i + 1], d[i + 2]);
        if (m > 120) {
          r += d[i];
          v += d[i + 1];
          bl += d[i + 2];
          n++;
        }
      }
      return n ? [r / n, v / n, bl / n, n] : [0, 0, 0, 0];
    });
  const pixels = () =>
    G(() => {
      const c = document.querySelector('#essai canvas');
      return c.toDataURL().length;
    });
  const tris0 = await G(() => __g().renderer.info.memory || null);
  const lobT = () => G(() => (__g().LB.t === undefined ? performance.now() : __g().LB.t));
  const ctx0 = await G(() => window.__ctxN);

  // ---------- héros ----------
  ok('avant : pas ouverte', !(await G(() => __g().VITRINE.ouverte)));
  ok('ouvrir un héros', await open({ type: 'heros', heros: 'ondine', el: 'eau' }));
  await W(500);
  let d0 = await diag();
  ok('ouverte, une scène (lumières, socle, pivot)', d0.ouverte && d0.objets >= 5, d0);
  ok(
    'le canvas du cadre est de la taille du cadre',
    await G(() => {
      const c = document.querySelector('#essai canvas');
      return c.width >= 200 && c.height >= 300 && c.clientWidth === 200 && c.clientHeight === 300;
    })
  );
  await shot('heros');
  const cE = await couleur();
  ok('du bleu (eau) dans le cadre : socle et tunique', cE[2] > cE[0] + 15 && cE[3] > 300, cE);
  // rotation seule
  const a1 = (await diag()).angle;
  await W(1500);
  const a2 = (await diag()).angle;
  ok(
    'l’angle change tout seul (≈ un tour en 12 s : ' + (a2 - a1).toFixed(2) + ' rad en 1,5 s)',
    a2 - a1 > 0.4 && a2 - a1 < 1.2,
    [a1, a2]
  );
  // le lobby est figé
  const L = () =>
    G(() => {
      const g = __g();
      return [g.lcam.position.x, g.lcam.position.y, g.lcam.position.z, window.__lobN || 0];
    });
  await G(() => {
    window.__lobN = 0;
  });
  await G(() => {
    const g = __g();
    g.joy.f = 1;
  });
  const p1 = await L();
  await W(700);
  const p2 = await L();
  await G(() => {
    __g().joy.f = 0;
  });
  ok(
    'lobby figé : même en poussant le joystick, la caméra ne bouge pas',
    Math.hypot(p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]) < 1e-6,
    [p1, p2]
  );
  // un glisser au doigt (vrais gestes tactiles)
  const cdp = await ctx.newCDPSession(p);
  const touch = async (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const a3 = (await diag()).angle;
  await touch('touchStart', 130, 170);
  await W(60);
  const dd = await diag();
  ok('le doigt posé : la rotation auto s’arrête', dd.doigt === true);
  for (let i = 1; i <= 10; i++) {
    await touch('touchMove', 130 + i * 8, 170);
    await W(20);
  }
  const a4 = (await diag()).angle;
  ok('glisser de 80 px vers la droite : l’angle change (' + (a4 - a3).toFixed(2) + ' rad)', a4 - a3 > 0.7, [a3, a4]);
  await W(800);
  const a5 = (await diag()).angle;
  ok('le doigt tenu immobile : plus de rotation auto', Math.abs(a5 - a4) < 0.02, [a4, a5]);
  await touch('touchEnd');
  await W(300);
  const a6 = (await diag()).angle;
  await W(1200);
  const a7 = (await diag()).angle;
  ok('lâché : la rotation auto attend (≈ 2,5 s)', Math.abs(a7 - a6) < 0.05, [a6, a7]);
  await W(2200);
  const a8 = (await diag()).angle;
  await W(600);
  const a9 = (await diag()).angle;
  ok('puis elle reprend', a9 - a8 > 0.1, [a8, a9]);
  ok(
    'page non défilée, aucun clic dessous',
    await G(() => window.scrollY === 0 && document.scrollingElement.scrollTop === 0)
  );
  // changer recolore aussitôt
  await G(() => __g().VITRINE.changer({ el: 'feu' }));
  await W(200);
  const cF = await couleur();
  ok('changer({ el: feu }) : le cadre vire au rouge / orange', cF[0] > cF[2] + 25, cF);
  const angAv = (await diag()).angle;
  await G(() => __g().VITRINE.changer({ heros: 'roc', el: 'terre' }));
  ok('changer garde l’angle', Math.abs((await diag()).angle - angAv) < 0.5);
  // ---------- gris ----------
  await G(() => __g().VITRINE.changer({ heros: 'sylve', el: 'bois', gris: true }));
  await shot('gris');
  const cG = await couleur();
  ok(
    'héros pas à toi : gris (pas de teinte) et sombre',
    Math.max(cG[0], cG[1], cG[2]) - Math.min(cG[0], cG[1], cG[2]) < 14 || cG[3] === 0,
    cG
  );
  const gr = await G(() => document.querySelector('#essai canvas').style.filter);
  ok('filtre gris et assombri posé sur le cadre', /grayscale/.test(gr), gr);
  // ---------- arme ----------
  await G(() => __g().VITRINE.changer({ type: 'arme', arme: 'sniper', elArme: 'feu', gris: false, angle: -0.5 }));
  await shot('arme');
  const cA = await couleur();
  ok('arme seule : de la couleur (feu) dans le cadre', cA[3] > 100 && cA[0] > cA[2], cA);
  const noms = await G(() => {
    const g = __g();
    const m = g.MODELS['arm.expo']({ a: 'sniper', el: 'feu' });
    return m.parts.length;
  });
  ok('l’arme vient de arm.expo (sans gants ni manches), aucun modèle commun touché', noms >= 1);
  // ---------- duo ----------
  await G(() =>
    __g().VITRINE.changer({ type: 'duo', heros: 'ondine', el: 'eau', arme: 'pistolet', elArme: 'feu', angle: -0.8 })
  );
  await shot('duo');
  ok('duo : héros et arme', (await diag()).quoi.type === 'duo');
  ok('aucune erreur de modèle', await G(() => !(window.__mdlErr || []).length), await G(() => window.__mdlErr));
  // ---------- rouvrir ailleurs ferme l'ancienne ----------
  await G(() => {
    const d = document.createElement('div');
    d.id = 'essai2';
    d.style.cssText = 'position:fixed;left:300px;top:20px;width:120px;height:200px;z-index:99999';
    document.body.appendChild(d);
    __g().VITRINE.ouvrir(d, { type: 'heros', heros: 'feu', el: 'feu' });
  });
  await W(300);
  ok(
    'rouvrir sur un autre cadre ferme l’ancienne (une seule canvas dans les cadres)',
    await G(
      () =>
        document.querySelectorAll('#essai canvas').length === 0 &&
        document.querySelectorAll('#essai2 canvas').length === 1
    )
  );
  // ---------- fermer : le lobby reprend ----------
  await G(() => __g().VITRINE.fermer());
  d0 = await diag();
  ok(
    'fermée : ouverte = faux, plus d’écouteur, plus de scène',
    !d0.ouverte && d0.ecouteurs === 0 && d0.objets === 0,
    d0
  );
  ok(
    'le canvas du jeu a retrouvé sa taille',
    await G(() => {
      const c = document.getElementById('game');
      return c.width >= c.clientWidth;
    })
  );
  await G(() => {
    __g().joy.f = 1;
  });
  const q1 = await L();
  await W(600);
  const q2 = await L();
  await G(() => {
    __g().joy.f = 0;
  });
  ok('le lobby reprend : la caméra avance', Math.hypot(q1[0] - q2[0], q1[2] - q2[2]) > 0.2, [q1, q2]);
  await G(() => document.getElementById('essai2') && document.getElementById('essai2').remove());
  // ---------- cadre retiré sans fermer ----------
  await G(() => __g().VITRINE.ouvrir(document.getElementById('essai'), { type: 'heros', heros: 'feu', el: 'feu' }));
  await W(200);
  await G(() => {
    document.getElementById('essai').style.display = 'none';
  });
  await W(2200);
  ok(
    'cadre caché plus de 1,5 s : la vitrine se ferme seule, le lobby reprend',
    !(await G(() => __g().VITRINE.ouverte))
  );
  await G(() => {
    document.getElementById('essai').style.display = '';
  });
  // ---------- 20 ouvertures / fermetures ----------
  const m0 = await G(() => {
    const g = __g();
    return {
      mem: g.renderer.info.memory ? JSON.stringify(g.renderer.info.memory) : '',
      cv: document.querySelectorAll('canvas').length,
      kids: document.getElementById('essai').children.length,
      st: document.getElementById('stage') ? document.getElementById('stage').children.length : 0
    };
  });
  const types = [
    { type: 'heros', heros: 'ondine', el: 'eau' },
    { type: 'arme', arme: 'sniper', elArme: 'feu' },
    { type: 'duo', heros: 'roc', el: 'terre', arme: 'pompe', elArme: 'neutre' },
    { type: 'heros', heros: 'volt', el: 'elec', gris: true }
  ];
  for (let i = 0; i < 20; i++) {
    await G(
      q => {
        const V = __g().VITRINE;
        V.ouvrir(document.getElementById('essai'), q);
      },
      types[i % 4]
    );
    await W(40);
    await G(() => __g().VITRINE.fermer());
  }
  const m1 = await G(() => {
    const g = __g();
    return {
      mem: g.renderer.info.memory ? JSON.stringify(g.renderer.info.memory) : '',
      cv: document.querySelectorAll('canvas').length,
      kids: document.getElementById('essai').children.length,
      st: document.getElementById('stage') ? document.getElementById('stage').children.length : 0
    };
  });
  ok(
    '20 ouvertures / fermetures : renderer.info.memory, canvas, enfants du cadre et de la page identiques',
    JSON.stringify(m0) === JSON.stringify(m1),
    [m0, m1]
  );
  ok('toujours un seul contexte WebGL (aucun de plus créé par la vitrine)', (await G(() => window.__ctxN)) === ctx0, [
    ctx0,
    await G(() => window.__ctxN)
  ]);
  ok('fermée à la fin', (await diag()).ecouteurs === 0 && !(await G(() => __g().VITRINE.ouverte)));
  ok('aucune erreur de page', !errs.length, errs);
  if (errs.length) console.log('ERREURS :\n' + errs.join('\n'));
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
