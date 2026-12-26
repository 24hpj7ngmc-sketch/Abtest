// (V26.3) Les boutons « Niveau 1 à 6 » du menu DEV changent vraiment l'île d'essai (lobby/paliers.js : palMettre) : monter une île neuve, descendre une île au maximum sans rien laisser dehors,
// retrouver l'île d'avant, et rien sur une vraie île. Les packs de nature s'allument aussi sur une île neuve.
//   ./mktest.sh puis node tests/runniveau.js   (≈ 20 s)
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..');
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d).slice(0, 700) : ''));
};
(async () => {
  const page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test.html'), 'utf8'),
    b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }),
    errs = [];
  const joueur = async depart => {
    const p = await (
      await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
    ).newPage();
    p.on('pageerror', e => errs.push(depart + ' ' + e.message.slice(0, 200)));
    p.on(
      'console',
      m =>
        m.type() === 'error' &&
        !/net::ERR|Failed to load|GLB packs/.test(m.text()) &&
        errs.push(depart + ' ' + m.text().slice(0, 200))
    );
    await p.route('http://jv.test/**', r =>
      new URL(r.request().url()).pathname === '/jeu.html'
        ? r.fulfill({ status: 200, contentType: 'text/html', body: page })
        : r.fulfill({ status: 404, body: '' })
    );
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    const S = { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true };
    await p.addInitScript(
      init => {
        if (!localStorage.getItem('ile5-nom'))
          for (const [k, v] of Object.entries(init))
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        for (const k of ['__nosel', '__nohv', '__noabs', '__nobebes', '__nodragon', '__novisiteur', '__sansRecharger'])
          window[k] = true;
        window.__nuage = false;
      },
      depart
        ? {
            'ile5-nom': 'Fred',
            'ile5-save': S,
            'ile5-essais': [{ id: 'e1', sorte: 'mien', depart, code: '', nom: 'Essai', cree: 1 }],
            'ile5-actif': 'e1',
            'ile5-slot/vraie/ile5-save': S,
            'ile5-apres': depart === 'max' ? { max: 1 } : {}
          }
        : { 'ile5-nom': 'Fred', 'ile5-save': S }
    );
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 30000 });
    await p.waitForTimeout(1200);
    return p;
  };
  const etat = p =>
    p.evaluate(() => {
      const g = __g(),
        up = g.save.vil.filter(B => g.CAT[B.t].up),
        dehors = g.save.vil.filter(B => Math.hypot(B.x, B.z) > g.RI - 4).map(B => B.t),
        touche = [];
      for (let i = 0; i < up.length; i++)
        for (let j = i + 1; j < up.length; j++)
          if (Math.hypot(up[i].x - up[j].x, up[i].z - up[j].z) < g.rOf(up[i]) + g.rOf(up[j]))
            touche.push(up[i].t + '/' + up[j].t);
      const L = JSON.parse(localStorage.getItem('ile5-save'));
      return {
        evo: g.save.evo,
        garde: L.evo,
        RI: g.RI,
        rayon: g.ilR(g.save.evo),
        hall: (up.find(B => B.t === 'hall') || {}).l || 1,
        max: Math.max(...up.map(B => g.lvOf(B))),
        n: up.length,
        tout: g.save.vil.length,
        dehors,
        touche,
        cite: g.PAL_CITE(),
        sol: g.hAt(g.LB.x, g.LB.z) > -2 && Math.hypot(g.LB.x, g.LB.z) < g.RI,
        packs: g.packsVoulu()
      };
    });
  const niveau = (p, n) => p.evaluate(n => __g().ldevClic('pal' + n), n);
  const bien = (e, n) =>
    e.evo === n &&
    e.garde === n &&
    e.hall === n &&
    e.max <= n &&
    Math.abs(e.RI - e.rayon) < 1 &&
    !e.dehors.length &&
    !e.touche.length &&
    e.sol &&
    e.cite[0] <= Math.max(1, e.cite[1]);
  const [neuve, max, vraie] = await Promise.all([joueur('neuve'), joueur('max'), joueur('')]);
  // 1. une île neuve
  const n0 = await etat(neuve);
  ok('île neuve : les packs de nature sont allumés', n0.packs && n0.evo === 1, n0);
  for (const n of [3, 6, 2]) {
    await niveau(neuve, n);
    const e = await etat(neuve);
    ok('île neuve : niveau ' + n, bien(e, n) && e.n === n0.n, e);
  }
  // 2. une île au maximum : descendre, remonter, puis l'île d'avant
  const m0 = await etat(max);
  for (const n of [5, 3, 1, 4]) {
    await niveau(max, n);
    const e = await etat(max);
    ok('île au maximum : niveau ' + n, bien(e, n) && e.n === m0.n, e);
  }
  const av = await max.evaluate(() => {
    const g = __g(),
      C = g.palCopieLire();
    g.ldevClic('palR'); // rouge : un second appui
    g.ldevClic('palR');
    const s = JSON.parse(localStorage.getItem('ile5-save'));
    return {
      e: C && C.e,
      evo: s.evo,
      n: s.vil.length,
      max: Math.max(...s.vil.map(B => B.l || 1)),
      retour: JSON.parse(JSON.parse(localStorage.getItem('ile5-retour')).s).evo
    };
  });
  ok(
    '« Mon île d’avant » rend l’île au maximum, et « Retour » garde celle qu’on quitte',
    av.e === 6 && av.evo === 6 && av.n === m0.tout && av.max === m0.max && av.retour === 4,
    [av, m0.tout, m0.max]
  );
  // 3. une vraie île : rien
  const v = await vraie.evaluate(() => {
    const g = __g(),
      a = g.save.evo || 1;
    g.palMettre(4);
    return [
      a,
      g.save.evo || 1,
      g.packsVoulu(),
      !!g
        .ldevCat()
        .find(e => e.id === 'pal4')
        .off()
    ];
  });
  ok('vraie île : rien ne change, boutons grisés, pas de packs', v[0] === v[1] && !v[2] && v[3], v);
  ok('aucune erreur', !errs.length, errs.slice(0, 4));
  console.log(rate + ' raté(s)');
  await b.close();
  process.exit(rate ? 1 : 0);
})();
