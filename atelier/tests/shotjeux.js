// (chantier « jeux ») captures pour comparer avant / après : les deux écrans de fin ouverts depuis l'île (le jeu dans son cadre, la paie du lobby),
// et la place des portails (rendu 3D). Le menu des portails et le chargement : tests/shotportail.js.
//   usage : ./mktest.sh puis node tests/shotjeux.js [préfixe]   (défaut shots/jeux-) ; ≈ 40 s
const { chromium } = require('playwright');
const path = require('path');
const pre = process.argv[2] || 'shots/jeux-';
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ouvre = async (fichier, init) => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(fichier + ' ' + e.message.slice(0, 200)));
    await p.addInitScript(init || (() => {}));
    await p.goto('file://' + path.resolve('construit/' + fichier));
    await p.waitForTimeout(1500);
    return p;
  };
  const attend = async (p, fn, ms) => {
    const t0 = Date.now();
    for (;;) {
      if (await fn().catch(() => false)) return true;
      if (Date.now() - t0 > ms) return false;
      await p.waitForTimeout(150);
    }
  };
  const tl = 'file://' + path.resolve('gfx/three-lite.js');
  const base = () => {
    if (!localStorage.getItem('ile5-save'))
      localStorage.setItem(
        'ile5-save',
        '{"shards":300,"lv":{},"hwAll":1,"last":"eau","gold":500,"camp":{"eau":2},"stage":"eau3","mode":"normal","toit":{"r":2,"sel":3}}'
      );
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    window.__noabs = true;
    window.__nodragon = true;
  };
  // ---- 1. L'Île des Cinq : une victoire, payée par le lobby. Pour finir la partie, il faut le `__g` de la page de test du jeu :
  // construit/test-fin.html = la page de test du lobby où le jeu collé montre la page de test de L'Île (../jeux/ile : ./mktest.sh avant), comme jeux/ile/tests/runfin.js
  {
    const fs = require('fs');
    let src = fs.readFileSync('ile/ile-pour-lobby.js', 'utf8');
    const i0 = src.indexOf('const PAGE = '),
      i1 = src.indexOf('\n', i0);
    src =
      src.slice(0, i0) +
      'const PAGE = ' +
      JSON.stringify(fs.readFileSync('../jeux/ile/construit/test.html', 'utf8')).replace(/</g, '\\u003c') +
      ';' +
      src.slice(i1);
    const h = fs.readFileSync('construit/test.html', 'utf8'),
      a = h.indexOf('<script id="ile">'),
      z = h.indexOf('</script>', a);
    fs.writeFileSync('construit/test-fin.html', h.slice(0, a) + '<script id="ile">\n' + src + '\n' + h.slice(z));
  }
  let p = await ouvre('test-fin.html', base);
  await p.evaluate(tl => {
    IleDesCinq.troisJs = tl;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __g().ileGo('eau');
  }, tl);
  let f = null;
  await attend(
    p,
    async () => {
      f = p.frames().find(x => x !== p.mainFrame());
      return !!f && (await f.evaluate(() => typeof __g === 'function' && !!__g().sim));
    },
    20000
  );
  await attend(p, () => p.evaluate(() => !!(__g().getIR() && __g().getIR().pret)), 20000);
  await p.waitForTimeout(600);
  await f.evaluate(() => {
    const s = __g().sim;
    s.wave = s.maxW;
    s.kills = 312;
    s.over = 'win';
  });
  await attend(p, () => f.evaluate(() => !!document.querySelector('[data-fin=gains][data-fini]')), 15000);
  await p.waitForTimeout(400);
  await p.screenshot({ path: pre + 'fin-ile.png' });
  await p.context().close();
  // ---- 2. Dernier Toit : une défaite au jour 6, payée par le lobby
  p = await ouvre('test.html', base);
  await p.evaluate(tl => {
    DernierToit.troisJs = tl;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __g().toitGo('eau');
  }, tl);
  await attend(
    p,
    async () => {
      f = p.frames().find(x => x !== p.mainFrame());
      return !!f && (await f.evaluate(() => typeof window.__dt === 'object' && typeof S === 'object' && !!S));
    },
    20000
  );
  await attend(p, () => p.evaluate(() => !!(__g().getTR() && __g().getTR().pret)), 20000);
  await p.waitForTimeout(800);
  await f.evaluate(() => {
    gfxFrame = () => {};
    S.day = 6;
    S.runKills = 2500;
    S.chutes = 2;
    S.escaped = 41;
    S.depense = 1500;
    S.jeuT = 1120;
    noteReprise();
    S.phase = 'day';
    hurtCity(S, 1e9);
    S.ev.length = 0;
    showEnd(false);
  });
  await attend(p, () => f.evaluate(() => !!document.querySelector('[data-fin=gains][data-fini]')), 15000);
  await p.waitForTimeout(400);
  await p.screenshot({ path: pre + 'fin-toit.png' });
  await p.context().close();
  // ---- 3. la place des portails, rendue (depuis le sud, puis d'en haut)
  p = await ouvre('test3d.html', () => {
    if (!localStorage.getItem('ile5-save'))
      localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"last":"eau","gold":500}');
    window.__keep = true;
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__noabs = true;
    window.__nodragon = true;
  });
  await p.evaluate(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    const s = document.createElement('style');
    s.textContent = '.ath,#hud{display:none!important}';
    document.head.appendChild(s);
  });
  await p.waitForTimeout(1200);
  const vue = async (nom, x, z, tx, tz, pitch, y) => {
    await p.evaluate(
      ([x, z, yaw, pitch, y]) => {
        const g = __g(),
          L = g.LB;
        L.x = x;
        L.z = z;
        L.yaw = yaw;
        L.pitch = pitch;
        L.y = g.hAt(x, z) + (y || 0);
        L.vy = 0;
        window.__hold && clearInterval(window.__hold);
        if (y)
          window.__hold = setInterval(() => {
            L.y = g.hAt(L.x, L.z) + y;
            L.vy = 0;
          }, 8);
      },
      [x, z, Math.atan2(x - tx, z - tz), pitch || 0, y || 0]
    );
    await p.waitForTimeout(1400);
    await p.screenshot({ path: pre + nom + '.png' });
  };
  // le centre de la place : là où sont les portails (moyenne de leurs positions)
  const c = await p.evaluate(() => {
    const L = __g().LGAMES;
    return [L.reduce((s, G) => s + G.x, 0) / L.length, L.reduce((s, G) => s + G.z, 0) / L.length];
  });
  await vue('place', c[0], c[1] + 32, c[0], c[1], 0.12);
  await vue('place-haut', c[0], c[1] + 26, c[0], c[1], -0.75, 26);
  await p.context().close();
  // ---- 4. (après le chantier « jeux ») le jeu d'essai des tests : sa fiche ajoute un 3e portail sur la place ; son menu ; son écran de fin payé par l'île.
  // Ce jeu n'existe que dans les tests (tests/jeu-essai/) : jamais dans la page publiée.
  const fs = require('fs');
  if (fs.existsSync('tests/jeu-essai/fiche.js')) {
    const lib = f => fs.readFileSync(f, 'utf8'),
      essai = [
        'window.__ESSAI_LIBS = ' + JSON.stringify({ fin: lib('commun/fin.js'), pont: lib('commun/pont.js') }) + ';',
        lib('tests/jeu-essai/fiche.js'),
        lib('tests/jeu-essai/essai-pour-lobby.js'),
        'window.JeuEssai = JeuEssai;'
      ].join('\n');
    const avec = async (fichier, init) => {
      const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
      const q = await ctx.newPage();
      q.on('pageerror', e => errs.push('essai ' + e.message.slice(0, 200)));
      await q.addInitScript(init);
      await q.addInitScript({ content: essai });
      await q.goto('file://' + path.resolve('construit/' + fichier));
      await q.waitForTimeout(1500);
      return q;
    };
    p = await avec('test3d.html', () => {
      if (!localStorage.getItem('ile5-save'))
        localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"last":"eau","gold":500}');
      window.__keep = true;
      window.__autoPanel = false;
      window.__nodemo = true;
      window.__noabs = true;
      window.__nodragon = true;
    });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      const s = document.createElement('style');
      s.textContent = '.ath,#hud{display:none!important}';
      document.head.appendChild(s);
    });
    await p.waitForTimeout(800);
    await vue('essai-place', 0, -46 + 30, 0, -46, -0.62, 24);
    await p.context().close();
    p = await avec('test.html', base);
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      __g().portailOpen('essai');
    });
    await p.waitForTimeout(600);
    await p.screenshot({ path: pre + 'essai-menu.png' });
    await p.locator('#essaiGo').first().tap();
    await attend(p, () => p.evaluate(() => !!document.getElementById('jeuEssai')), 8000);
    await p.waitForTimeout(800);
    f = p.frames().find(x => x !== p.mainFrame() && x.url() === 'about:srcdoc');
    await f.evaluate(() => window.__terminer(true, 3, 12));
    await attend(p, () => f.evaluate(() => !!document.querySelector('[data-fin=gains][data-fini]')), 15000);
    await p.waitForTimeout(400);
    await p.screenshot({ path: pre + 'essai-fin.png' });
  }
  console.log('erreurs', errs.length);
  if (errs.length) console.log(errs.slice(0, 6).join('\n'));
  await b.close();
})();
