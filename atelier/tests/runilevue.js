// (V26.1) Un pote en visite sur l'île d'essai du chef voit la même île que lui (lobby/ile-vue.js) : à plat ou non, creusé profond, sol peint, eau, places des chantiers, biomes ;
// puis il rentre chez lui et retrouve son sol. Deux joueurs simulés : le chef publie, son paquet passe tel quel (JSON) chez le pote.
//   ./mktest.sh puis node tests/runilevue.js   (≈ 20 s)
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..');
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d) : ''));
};
(async () => {
  const page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test.html'), 'utf8'),
    b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }),
    errs = [];
  const joueur = async init => {
    const p = await (
      await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
    ).newPage();
    p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
    p.on(
      'console',
      m =>
        m.type() === 'error' && !/net::ERR|Failed to load|GLB packs/.test(m.text()) && errs.push(m.text().slice(0, 200))
    );
    await p.route('http://jv.test/**', r =>
      new URL(r.request().url()).pathname === '/jeu.html'
        ? r.fulfill({ status: 200, contentType: 'text/html', body: page })
        : r.fulfill({ status: 404, body: '' })
    );
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    await p.addInitScript(init => {
      if (!localStorage.getItem('ile5-nom'))
        for (const [k, v] of Object.entries(init))
          localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      for (const k of ['__nosel', '__nohv', '__noabs', '__nobebes', '__nodragon']) window[k] = true;
      window.__nuage = false;
    }, init);
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 30000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    return p;
  };
  const S = { shards: 300, lv: {}, hwAll: 1 };
  const [chef, pote] = await Promise.all([
    joueur({
      'ile5-nom': 'Chef',
      'ile5-save': S,
      'ile5-essais': [{ id: 'e1', sorte: 'mien', depart: 'max', code: 'ESSAI1', nom: 'Essai', cree: 1 }],
      'ile5-actif': 'e1',
      'ile5-slot/vraie/ile5-save': S,
      'ile5-apres': { max: 1 }
    }),
    joueur({
      'ile5-nom': 'Bob',
      'ile5-save': S,
      'ile5-essais': [{ id: 'p1', sorte: 'pote', code: 'ESSAI1', role: 'membre', nom: 'Essai', cree: 1 }],
      'ile5-actif': 'p1',
      'ile5-slot/vraie/ile5-save': S
    })
  ]);
  await chef.waitForTimeout(1500);
  // ce qu'on voit : le relief, le sol peint, l'eau, les chantiers
  const vue = p =>
    p.evaluate(() => {
      const g = __g(),
        r = v => Math.round(v * 100) / 100;
      let max = 0,
        min = 0,
        eau = 0,
        peint = 0;
      for (const h of g.HTT) {
        if (h > max) max = h;
        if (h < min) min = h;
      }
      for (const w of g.EAU.W) eau += w;
      for (const v of g.PEINT) if (v) peint++;
      return {
        plat: g.solPlat(),
        max: r(max),
        min: r(min),
        eau,
        peint,
        evo: g.save.evo,
        ilg: g.ILG,
        h: Array.from(g.HTT),
        pl: g.l3On() ? g.l3Plan().map(S => [S.id, S.x, S.z]) : null,
        bat: g.l3On() ? g.l3B('forge').l : -1
      };
    });
  const paquet = () =>
    chef.evaluate(() => {
      const g = __g();
      g.eauSauve();
      return JSON.stringify({
        chef: 'c',
        essai: 1,
        celeste: 1,
        nom: 'Essai',
        membres: { c: { nom: 'Chef', role: 'chef' }, bob: { nom: 'Bob', role: 'membre' } },
        ile: g.islPack(),
        six: { sol: g.solPack() }
      });
    });
  const arrive = (v, role) =>
    pote.evaluate(
      ([v, role]) => {
        const g = __g(),
          V = JSON.parse(v);
        if (role === 'invite') {
          delete V.membres.bob;
          V.ouverte = true;
          g.CR.inv = true;
        }
        g.NUAGE.uid = 'bob';
        g.CREW.code = 'ESSAI1';
        g.crewRecu('ESSAI1', V);
        return { on: g.VISIT.on, role: g.CREW.role };
      },
      [v, role]
    );
  const ecart = (a, b) => a.h.reduce((m, h, i) => Math.max(m, Math.abs(h - b.h[i])), 0);
  const court = v => Object.assign({}, v, { h: undefined, pl: v.pl && v.pl.length });
  // ---- 1. l'île mise à plat, un trou profond, du sable, de l'eau
  const poteAvant = await vue(pote);
  await chef.evaluate(() => {
    const g = __g();
    g.ileFaire('plat');
    for (let k = 0; k < 6; k++) g.lobLine(60, 60, 60, 60, 'down');
    g.PELLE.peint = 1;
    g.pellePeindre(-60, 60);
    g.eauCoup(60, 60, 'verser', 12);
    g.l3B('forge').l = 3;
  });
  const c1 = await vue(chef),
    a1 = await arrive(await paquet(), 'membre');
  const p1 = await vue(pote);
  ok('le pote est sur l’île du chef', a1.on && a1.role === 'membre', a1);
  ok('à plat chez le chef : à plat chez le pote, au centimètre près', c1.plat && p1.plat && ecart(c1, p1) < 0.13, [
    ecart(c1, p1),
    court(c1),
    court(p1)
  ]);
  ok(
    'le trou profond et le sable y sont',
    c1.min < -3.5 && Math.abs(c1.min - p1.min) < 0.13 && c1.peint > 0 && c1.peint === p1.peint,
    [c1.min, p1.min, c1.peint, p1.peint]
  );
  // (le paquet arrondit l'eau au 1/8, comme la sauvegarde : un film mince se perd)
  ok('l’eau y est', c1.eau > 0 && Math.abs(c1.eau - p1.eau) <= c1.eau * 0.1 + 3, [c1.eau, p1.eau]);
  ok(
    'les chantiers sont aux mêmes places, la Forge au même niveau',
    JSON.stringify(c1.pl) === JSON.stringify(p1.pl) && c1.pl && p1.bat === 3,
    [c1.pl && c1.pl.length, p1.bat]
  );
  // ---- 2. le chef remet les montagnes : le pote, toujours là, les voit
  await chef.evaluate(() => __g().ileFaire('base'));
  await arrive(await paquet(), 'membre');
  const c2 = await vue(chef),
    p2 = await vue(pote);
  ok('les montagnes reviennent chez les deux', !p2.plat && c2.max > 20 && ecart(c2, p2) < 0.13, [
    ecart(c2, p2),
    c2.max,
    p2.max
  ]);
  // ---- 3. un invité voit la même chose
  await arrive(await paquet(), 'invite');
  const p3 = await vue(pote);
  ok('un invité voit aussi l’île et ses bâtiments', ecart(c2, p3) < 0.13 && p3.bat === 3, [ecart(c2, p3), p3.bat]);
  // ---- 4. retour chez soi
  const p4 = await pote.evaluate(() => {
    const g = __g();
    g.CREW.on = false;
    g.islHome();
    return { save: [g.save.peint, g.save.eau, g.save.creux] };
  });
  const v4 = await vue(pote);
  ok(
    'de retour chez lui : son relief, son sol et son eau, rien du chef dans sa sauvegarde',
    ecart(v4, poteAvant) < 0.13 &&
      v4.peint === poteAvant.peint &&
      v4.eau === poteAvant.eau &&
      !p4.save[1] &&
      !p4.save[2],
    [ecart(v4, poteAvant), v4.peint, v4.eau, p4.save]
  );
  ok('aucune erreur', !errs.length, errs.slice(0, 4));
  console.log(rate + ' raté(s)');
  await b.close();
  process.exit(rate ? 1 : 0);
})();
