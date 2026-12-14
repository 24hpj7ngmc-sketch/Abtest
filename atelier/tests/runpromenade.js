// (V22.22, la promenade) mon perso à la première personne (main, manches, outils), l'arme vue par un pote, le deuxième bateau. ≈ 1 min.
//   ./mktest.sh puis node tests/runpromenade.js ; captures : SHOT=<dossier> THREE_R128=<three.min.js> node tests/runpromenade.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..');
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (!v && d !== undefined ? ' · ' + JSON.stringify(d).slice(0, 400) : ''));
};
(async () => {
  const SHOT = process.env.SHOT;
  let page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  if (SHOT && process.env.THREE_R128) {
    const lite = '<script>' + fs.readFileSync(path.join(RACINE, 'atelier/gfx/three-lite.js'), 'utf8') + '</script>';
    if (!page.includes(lite)) throw new Error('three-lite introuvable');
    page = page.replace(lite, '<script src="/three.min.js"></script>');
  }
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: SHOT ? 2 : 1, hasTouch: true, isMobile: true }),
    p = await ctx.newPage(),
    errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 300)));
  await p.route('http://jv.test/**', r => {
    const u = new URL(r.request().url()).pathname;
    if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
    if (u === '/three.min.js') return r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(process.env.THREE_R128) });
    const f = path.join(RACINE, decodeURIComponent(u));
    if (!f.startsWith(RACINE) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f) });
  });
  await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
  const S = { shards: 300, lv: {}, hwAll: 1, dev: false, devOk: true, gold: 1240 };
  await p.addInitScript(
    ([init]) => {
      if (!localStorage.getItem('ile5-nom')) {
        localStorage.setItem('ile5-nom', 'Fred');
        for (const [k, v] of Object.entries(init)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        localStorage.setItem('ile5-rendu', JSON.stringify({ r: 1 }));
      }
      window.__nuage = false;
      window.__nosel = window.__noparole = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = true;
      window.__nocompteur = true;
      window.__novisiteur = true;
      window.__packsURL = '/packs/';
    },
    [
      {
        'ile5-save': S,
        'ile5-essais': [{ id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1', cree: Date.now() }],
        'ile5-actif': 'e1',
        'ile5-slot/vraie/ile5-save': S,
        'ile5-apres': { max: 1 }
      }
    ]
  );
  await p.goto('http://jv.test/jeu.html');
  await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
  await p.evaluate(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    for (const id of ['l4V']) if (document.getElementById(id)) document.getElementById(id).hidden = true;
    const g = __g();
    const P = g.l4S().p;
    Object.assign(P, { peau: 3, c1: 1, c2: 3, tenue: 'tunique' });
    if (!g.l4S().cree) g.l4S().cree = 1;
  });
  const att = ms => p.waitForTimeout(ms);
  const shot = async n => SHOT && (await p.screenshot({ path: path.join(SHOT, n + '.png') }));
  // 1. la main et les manches
  const m1 = await p.evaluate(() => {
    const g = __g(),
      M = g.armeMains('feu'),
      sk = g.L4_LOOK.peaux[g.l4S().p.peau][1],
      B = g.l4Bras(g.l4PersoCtx(null, true).ctx);
    return { glove: M.H.glove, sk, sleeve: M.H.sleeve, man: B.man2 || B.man, k: M.k };
  });
  ok('lot 4 allumé : ma main a la peau de mon perso, mes manches la couleur de sa tenue', m1.glove === m1.sk && m1.sleeve === m1.man && /^l4\./.test(m1.k), m1);
  await p.evaluate(() => {
    const g = __g();
    g.LB.tool = 'arme';
    g.LB.pitch = -0.05;
  });
  await att(900);
  const k1 = await p.evaluate(() => __g().LA.key);
  ok('l’arme en main est faite avec mes mains (clé de l’allure)', /\|l4\./.test(k1), k1);
  await shot('1-arme');
  // de près : la main
  if (SHOT) {
    await p.evaluate(() => {
      const g = __g();
      g.LA.ins = 0.5; // l'inspection : l'arme se lève et montre la main
    });
    await att(120);
    await shot('3-main-de-pres');
  }
  // l'allure change : la main suit tout de suite
  await p.evaluate(() => (__g().l4S().p.peau = 0));
  await att(400);
  const k2 = await p.evaluate(() => __g().LA.key);
  ok('je rechange ma peau : la main change tout de suite', k2 !== k1, [k1, k2]);
  // la tenue armure : un gantelet (proposition, L4_T.fp.gantelets)
  const ga = await p.evaluate(() => {
    const g = __g();
    g.l4S().p.tenue = 'armure';
    const M = g.armeMains('feu'),
      sk = g.L4_LOOK.peaux[g.l4S().p.peau][1];
    g.l4S().p.tenue = 'tunique';
    return M.H.glove !== sk;
  });
  ok('tenue « armure » : un gantelet au lieu de la main nue (réglable)', ga);
  // le Marteau en main
  await p.evaluate(() => (__g().LB.tool = 'marteau'));
  await att(900);
  const mt = await p.evaluate(() => ({ k: __g().LA.key, v: !!(__g().LA.g && __g().LA.g.visible) }));
  ok('le Marteau en main, avec mes mains', /^marteau\|/.test(mt.k) && /\|l4\./.test(mt.k) && mt.v, mt);
  await shot('2-marteau');
  await p.evaluate(() => (__g().LB.tool = 'arme'));
  // 2. ce que voit un pote : mon perso, mon arme en main
  const vu = await p.evaluate(() => {
    const g = __g(),
      o = g.avMake('feu', 'feu', { a: 'pistolet', el: 'feu', k: 'pistolet|feu' }),
      fx = -Math.sin(g.LB.yaw),
      fz = -Math.cos(g.LB.yaw);
    o.x = g.LB.x + fx * 3.2;
    o.z = g.LB.z + fz * 3.2;
    o.y = g.walkAt(o.x, o.z, 1e9);
    o.yaw = g.LB.yaw + Math.PI + 1.1; // il me fait face, un peu de trois quarts
    o.g.position.set(o.x, o.y, o.z);
    o.g.rotation.y = o.yaw;
    g.l4Visite(o, g.l4LvPub(), 0.016, 1);
    window.__pote = o;
    o.g.updateMatrixWorld(true);
    const E = o.lvG.matrixWorld.elements;
    window.__face = -E[8] * (g.LB.x - o.x) - E[10] * (g.LB.z - o.z); // > 0 : il me regarde
    let vis = true;
    for (let q = o.gun; q; q = q.parent) if (!q.visible) vis = false;
    return { perso: !!o.lvG, heros: o.m.visible, arme: vis && o.vis.parent === o.g, face: window.__face };
  });
  ok('vu par un pote : mon perso à la place du héros, mon arme reste visible', vu.perso && !vu.heros && vu.arme, vu);
  ok('vu par un pote : son perso regarde du même côté que lui (pas à reculons)', vu.face > 0, vu);
  if (SHOT) {
    await p.evaluate(() => {
      __g().LB.tool = 'main';
      __g().LB.pitch = -0.12;
    });
    await att(500);
    await shot('4-vu-par-un-pote');
    await p.evaluate(() => {
      __g().lob.remove(window.__pote.g);
    });
  }
  // 3. les deux bateaux
  const bt = await p.evaluate(async () => {
    const g = __g(),
      s = g.l5S();
    s.port.l = Math.max(4, s.port.l || 0);
    s.port.fin = 0;
    s.ex = s.ex2 = null;
    g.L5.sale = 1;
    await new Promise(r => setTimeout(r, 900));
    const o = {};
    o.b2 = !!g.L5M.b2;
    const a = g.l5Bateau(1, 0),
      b = g.l5Bateau(1, 1);
    o.ecart = Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]);
    o.quai = a.quai && b.quai;
    return o;
  });
  ok('Port de niveau 4 : deux bateaux à quai, côte à côte sans se chevaucher', bt.b2 && bt.quai && bt.ecart > 6, bt);
  const vue = async () =>
    p.evaluate(() => {
      const g = __g(),
        q = g.L5M.q,
        mx = (q.dock[0] + q.dock2[0]) / 2,
        mz = (q.dock[2] + q.dock2[2]) / 2,
        ox = q.out[0] / Math.hypot(q.out[0], q.out[1]),
        oz = q.out[1] / Math.hypot(q.out[0], q.out[1]);
      // en l'air au-dessus de l'île, un peu de côté, regard vers les deux amarrages (vol libre du DEV)
      g.dev.fly = true;
      // au large, face à l'île : les deux amarrages côte à côte, le soleil sur le côté
      g.LB.x = mx + ox * 26 + oz * 6;
      g.LB.z = mz + oz * 26 - ox * 6;
      g.LB.y = q.dock[1] + 6;
      g.LB.yaw = Math.atan2(-(mx - g.LB.x), -(mz - g.LB.z));
      g.LB.pitch = -0.2;
      g.LB.tool = 'main';
    });
  if (SHOT) {
    await vue();
    await att(900);
    await shot('5-port-deux-bateaux');
  }
  const loin = await p.evaluate(async () => {
    const g = __g(),
      s = g.l5S(),
      now = Date.now();
    s.ex2 = { i: 0, e: 'vent', d: 'long', dep: now - 600000, fin: now + 3 * 3600000, b: {}, el: 1, vu: 0 };
    g.L5.sale = 1;
    await new Promise(r => setTimeout(r, 600));
    const a = g.l5Bateau(1, 0),
      b = g.l5Bateau(1, 1);
    return { a: a.quai, b: b.quai, d: Math.hypot(b.p[0] - g.L5M.q.dock2[0], b.p[2] - g.L5M.q.dock2[2]), vu: g.L5M.b2.bat.position.distanceTo(g.L5M.bat.position) };
  });
  ok('le deuxième bateau part : le premier reste à quai, l’autre est au large', loin.a && !loin.b && loin.d > 60, loin);
  if (SHOT) {
    // derrière le bateau resté à quai, regard vers l'autre qui s'éloigne
    await p.evaluate(() => {
      const g = __g(),
        a = g.L5M.bat.position,
        b = g.L5M.b2.bat.position,
        d = Math.hypot(b.x - a.x, b.z - a.z),
        ux = (b.x - a.x) / d,
        uz = (b.z - a.z) / d;
      g.LB.x = a.x - ux * 16 - uz * 5;
      g.LB.z = a.z - uz * 16 + ux * 5;
      g.LB.y = a.y + 4;
      const dx = b.x - g.LB.x,
        dz = b.z - g.LB.z;
      g.LB.yaw = Math.atan2(-dx, -dz) + 0.12;
      g.LB.pitch = Math.atan2(b.y - g.LB.y - 1.6, Math.hypot(dx, dz));
    });
    await att(900);
    await shot('6-port-un-au-large');
  }
  await p.evaluate(() => {
    const s = __g().l5S();
    s.ex2 = null;
  });
  ok('aucune erreur dans la page', !errs.length, errs);
  await b.close();
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  process.exit(rate ? 1 : 0);
})();
