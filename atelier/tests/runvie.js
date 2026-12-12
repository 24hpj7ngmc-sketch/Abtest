// (le livre, lot 1 « la vie du village », lobby/vie-*.js) ≈ 1 min : ./mktest.sh puis node tests/runvie.js
// Le moteur d'aperçu des tests (pas de nouveau rendu : ni jour ni nuit). 1) une vraie île : rien ne change ; 2) l'île d'essai : noms, fiches, envies, humeur, fête, coups.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..');
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d) : ''));
};
(async () => {
  const page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const mk = async (essai, plus) => {
    const ctx = await b.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true
      }),
      p = await ctx.newPage(),
      errs = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/favicon|net::ERR|Failed to load resource/.test(m.text()))
        errs.push(m.text().slice(0, 300));
    });
    await p.route('http://jv.test/**', r => {
      const u = new URL(r.request().url()).pathname;
      if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
      r.fulfill({ status: 404, body: '' });
    });
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    const S = Object.assign({ shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true }, plus || {});
    await p.addInitScript(
      ([init]) => {
        if (!localStorage.getItem('ile5-nom')) {
          localStorage.setItem('ile5-nom', 'Fred');
          for (const [k, v] of Object.entries(init))
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
        window.__nuage = false;
        window.__nosel = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = true;
        window.__nopacks = true;
      },
      [
        essai
          ? {
              'ile5-save': S,
              'ile5-essais': [
                { id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1 · au maximum', cree: Date.now() }
              ],
              'ile5-actif': 'e1',
              'ile5-slot/vraie/ile5-save': S,
              'ile5-apres': { max: 1 }
            }
          : { 'ile5-save': S }
      ]
    );
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    const img = async n => {
      const f0 = await p.evaluate(() => window.__lframes || 0);
      await p.waitForFunction(([f0, n]) => (window.__lframes || 0) > f0 + n, [f0, n], { timeout: 120000 });
    };
    return { p, errs, img };
  };
  const SEUL = process.env.SEUL || '';
  // ---- 1. une vraie île : rien du lot 1
  if (!SEUL || SEUL === 'vraie') {
    const { p, errs, img } = await mk(false);
    await img(5);
    const r = await p.evaluate(() => {
      const g = __g();
      g.ldevDraw();
      return {
        on: g.vieOn(),
        dev: /vie du village/.test(document.getElementById('lDevP').innerHTML),
        noms: g.PAY.pnj.filter(N => N.P).length,
        vie: g.save.vie === undefined,
        hab: g.metHab(),
        prod: g.vieProd(),
        prix: g.viePrixK(),
        visage: !!document.querySelector('.vie-visage')
      };
    });
    ok(
      'vraie île : pas de vie du village, pas de bouton DEV, pas de visage',
      !r.on && !r.dev && !r.noms && r.vie && r.prod === 1 && r.prix === 1 && !r.visage,
      r
    );
    ok('vraie île : aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  // ---- 2. l'île d'essai
  if (!SEUL || SEUL === 'essai') {
    const { p, errs, img } = await mk(true);
    await img(8);
    // 1.1 les noms
    const n = await p.evaluate(() => {
      const g = __g(),
        L = g.PAY.pnj.filter(N => !N.an),
        noms = L.map(N => N.P && N.P.n);
      g.ldevDraw();
      return {
        on: g.vieOn(),
        nb: L.length,
        nommes: noms.filter(Boolean).length,
        uniques: new Set(noms).size,
        tenues: L.every(N => N.P && N.vv === N.P.t),
        gouts: L.every(N => N.P && g.VIE_T.plats[N.P.g[0]] && g.CAT[N.P.g[1]] && g.VIE_T.fetes[N.P.g[2]]),
        dev: /lot 1 : la vie du village : oui/.test(document.getElementById('lDevP').innerHTML),
        cle: Object.keys(g.save).filter(k => k === 'vie').length
      };
    });
    ok(
      'île d’essai : chaque villageois a un nom à lui, sa tenue, ses goûts',
      n.on && n.nb >= 8 && n.nommes === n.nb && n.uniques === n.nb && n.tenues && n.gouts && n.dev,
      n
    );
    // les noms restent : la Mairie change un poste, un rechargement
    const m = await p.evaluate(() => {
      const g = __g(),
        av = Object.fromEntries(g.PAY.pnj.filter(N => N.P).map(N => [N.P.id, N.P.n + '/' + N.P.j]));
      g.metChanger('mineur', -1);
      g.pnjMake();
      const ap = Object.fromEntries(g.PAY.pnj.filter(N => N.P).map(N => [N.P.id, N.P.n + '/' + N.P.j]));
      let chg = 0,
        nom = 0;
      for (const k in av) {
        if (!ap[k] || ap[k].split('/')[0] !== av[k].split('/')[0]) nom++;
        else if (ap[k] !== av[k]) chg++;
      }
      g.persist();
      return { chg, nom, n: Object.keys(ap).length, sauve: JSON.parse(localStorage.getItem('ile5-save')).vie ? 1 : 0 };
    });
    ok(
      'un poste de moins à la Mairie : une seule personne change de métier, personne ne change de nom',
      m.chg === 1 && m.nom === 0 && m.sauve === 1,
      m
    );
    await p.reload();
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
    await img(5);
    const r2 = await p.evaluate(() => {
      const g = __g();
      return { n: g.PAY.pnj.filter(N => N.P).length, gens: g.vieGens().length, ess: !!window.ESSAI.essai() };
    });
    ok('après un rechargement : les mêmes personnes', r2.ess && r2.n === m.n && r2.gens === m.n, r2);
    if (typeof SUITE === 'function') await SUITE(p, img, ok);
    ok('île d’essai : aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  await b.close();
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  process.exit(rate ? 1 : 0);
})();
