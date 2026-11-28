// test de la V3.0 (Hall des éléments du lobby) : opts.ouverts limite les éléments de l'écran du choix des armes, opts.maitrise s'ajoute aux dégâts des balles
// selon l'élément de l'arme en main, et tous les ultimes lisent uDmg (la maîtrise de l'élément du héros, que le lobby y ajoute).   usage : node tests/runmaitrise.js (≈ 6 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const ok = (n, c, d) =>
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  const page = async o => {
    const p = await (
      await b.newContext({ viewport: { width: 840, height: 333 }, hasTouch: true, isMobile: true })
    ).newPage();
    p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
    await p.addInitScript(o => {
      window.ILE_LOBBY = o;
      window.__armesAuto = false;
    }, o);
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(500);
    return p;
  };
  const p = await page({
    heros: 'feu',
    elHeros: 'feu',
    arme: 'sniper',
    mode: 'hard',
    ouverts: ['eau', 'feu', 'zz'],
    maitrise: { feu: 0.15, eau: 0.06, vent: 9 },
    elements: { sniper: 'feu', pompe: 'vent' }
  });
  let A = await p.evaluate(() => {
    const g = __g();
    return {
      ok: g.ELOK.join(),
      ars: g
        .getArs()
        .map(o => o.w + ':' + o.el)
        .join(),
      lock: [...document.querySelectorAll('#arsE .erow')].map(r => r.querySelectorAll('.ech.lock').length).join(),
      mv: g.maiOf('vent'),
      pompe: g.lobbyEl('pompe')
    };
  });
  ok(
    'ouverts = Feu, Eau : les trois armes ne prennent que ces deux éléments, quatre boutons grisés par arme ; maîtrise bornée à 0,3 ; un élément du lobby scellé est ignoré',
    A.ok === 'feu,eau' &&
      /^sniper:feu,\w+:eau,\w+:feu$/.test(A.ars) &&
      A.lock === '4,4,4' &&
      A.mv === 0.3 &&
      A.pompe === null,
    A
  );
  await p.locator('#arsE .ech[data-i="1"][data-e=terre]').evaluate(e => e.click());
  A = await p.evaluate(() => ({ el: __g().getArs()[1].el, m: document.getElementById('arsM').textContent }));
  ok(
    'toucher un élément scellé : rien ne change, un mot le dit',
    A.el === 'eau' && /scellé.*Hall des éléments/.test(A.m),
    A
  );
  await p.locator('#arsGo').evaluate(e => e.click());
  await p.waitForTimeout(150);
  A = await p.evaluate(() => {
    const g = __g(),
      w2 = g.getArs()[1].w,
      a = { h: g.sim.m.hDmg, base: g.heroMods('feu').hDmg, el: g.sim.hero.wEl };
    g.gameWeap(w2);
    a.h2 = g.sim.m.hDmg;
    a.base2 = g.heroMods('feu').hDmg;
    a.el2 = g.sim.hero.wEl;
    g.gameWeap('sniper');
    a.h3 = g.sim.m.hDmg;
    return a;
  });
  const near = (x, y) => Math.abs(x - y) < 1e-9;
  ok(
    'les balles : sniper de Feu +0,15, l’arme d’Eau +0,06, retour au sniper +0,15 (rien ne s’accumule)',
    A.el === 'feu' &&
      near(A.h - A.base, 0.15) &&
      A.el2 === 'eau' &&
      near(A.h2 - A.base2, 0.06) &&
      near(A.h3 - A.base, 0.15),
    A
  );
  // les ultimes lisent uDmg (0 sans maîtrise ni arbre : rien ne change)
  A = await p.evaluate(() => {
    const g = __g(),
      I = { f: 0, r: 0 },
      mk = (el, u) => {
        const s = g.newSim(el, null, { uDmg: u }, 'hard');
        g.startWave(s);
        let n = 0;
        while (s.enemies.length < 3 && n++ < 3000) g.step(s, 0.05, I);
        for (const e of s.enemies) {
          e.sea = null;
          e.hp = e.max = 5000;
          e.x = s.hero.x + 1;
          e.z = s.hero.z;
          e.k = 'b';
          e.boss = false;
          e.arm = 0;
          e.el = 'feu';
          e.stun = 0;
          e.imm = 0;
        }
        return s;
      },
      q0 = mk('terre', 0),
      q1 = mk('terre', 0.3);
    g.quake(q0, q0.hero);
    g.quake(q1, q1.hero);
    const d0 = 5000 - q0.enemies[0].hp,
      d1 = 5000 - q1.enemies[0].hp,
      f = mk('feu', 0.3),
      e = mk('elec', 0.3),
      o = mk('eau', 0.3),
      s = mk('bois', 0.3);
    g.ULT.feu(f, f.hero);
    g.ULT.elec(e, e.hero);
    g.ULT.eau(o, o.hero);
    g.ULT.bois(s, s.hero);
    return {
      r: d1 / d0,
      met: f.rain[0] && f.rain[0].uk,
      orage: e.storms[0] && e.storms[0].uk,
      deluge: o.floodK,
      gardiens: s.towers
        .filter(t => t.tmpT !== undefined)
        .map(t => t.uk)
        .join()
    };
  });
  ok(
    'uDmg renforce tous les ultimes : Onde de choc ×' +
      (A.r || 0).toFixed(2) +
      ', Météores, Déchaînement, Sanctuaire, flèches des Gardiens ×1,3',
    Math.abs(A.r - 1.3) < 1e-6 &&
      near(A.met, 1.3) &&
      near(A.orage, 1.3) &&
      near(A.deluge, 1.3) &&
      /^1.3(,1.3)*$/.test(A.gardiens),
    A
  );
  // sans ouverts ni maîtrise (page seule, vieux lobby) : rien ne change
  const p2 = await page({ heros: 'feu', arme: 'sniper', mode: 'hard' });
  A = await p2.evaluate(() => {
    const g = __g();
    return {
      ok: g.ELOK.join(),
      ars: g
        .getArs()
        .map(o => o.el)
        .join(),
      lock: document.querySelectorAll('#arsE .ech.lock').length,
      m: g.maiOf('feu')
    };
  });
  ok(
    'sans opts.ouverts ni opts.maitrise : les six éléments, trois différents, rien de grisé, aucune maîtrise',
    A.ok === 'feu,eau,bois,terre,elec,vent' && new Set(A.ars.split(',')).size === 3 && A.lock === 0 && A.m === 0,
    A
  );
  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 6).join('\n'));
  await b.close();
})();
