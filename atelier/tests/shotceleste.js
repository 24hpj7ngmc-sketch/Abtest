// (crew céleste) les captures du sélecteur pour la fiche : trois téléphones sur le faux serveur (tests/fauxnuage.js), pages avec le dessin (les petites vues des îles).
//   usage : ./mktest.sh puis node tests/shotceleste.js → shots/celeste-selecteur-3-iles.png, celeste-carte-ile-seule.png, celeste-fenetre-devenir.png
//   Alice fait de son île le crew céleste « Les Dragons du Ciel » et met de l'or dans la caisse ; Cléo ouvre son île seule aux invités ;
//   Bob rejoint le crew d'Alice (MEMBRE), vient chez Cléo en invité (INVITÉ), rentre chez lui et rouvre le sélecteur : trois îles.
//   Le palais et les apparts : node tests/shotpalais.js seul a3 a6 appart1 appart6
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const faux = require('./fauxnuage.js');
const broker = require('./mqbroker.js');
(async () => {
  const PORT = 19500 + Math.floor(Math.random() * 200),
    MQ = 18800 + Math.floor(Math.random() * 100),
    srv = faux(PORT),
    B = await broker.start(MQ),
    b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    errs = [];
  await srv.pret;
  fs.mkdirSync('shots', { recursive: true });
  const mk = async nm => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(nm + ' ERREUR ' + e.message.slice(0, 200)));
    await p.addInitScript(
      ([port, mq, nm]) => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
        if (!localStorage.getItem('ile5-nom')) localStorage.setItem('ile5-nom', nm);
        window.__nuage = { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' };
        window.__mq = ['ws://127.0.0.1:' + mq + '/mqtt'];
        window.__nosel = false;
        window.__nohv = true;
        window.__noguide = true;
      },
      [PORT, MQ, nm]
    );
    await p.goto('file://' + path.resolve('construit/test3d.html'), { timeout: 120000 });
    await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 60000 });
    await p.waitForTimeout(1500);
    return p;
  };
  const G = (p, f, a) => p.evaluate(f, a),
    att = async (f, ms) => {
      for (let t = 0; t < (ms || 15000) / 200; t++) {
        let r = false;
        try {
          r = await f();
        } catch (_) {}
        if (r) return true;
        await new Promise(r => setTimeout(r, 200));
      }
      return false;
    },
    ferme = p =>
      G(p, () => {
        const e = document.querySelector('#selV [data-a="go:moi"]');
        if (e && !document.getElementById('selV').hidden) e.click();
      }),
    code = p => G(p, () => __g().save.monCrew),
    photo = async (p, n) => {
      await p.waitForTimeout(2500);
      await p.screenshot({ path: 'shots/celeste-' + n + '.png' });
      console.log('shots/celeste-' + n + '.png');
    };
  const A = await mk('Alice'),
    Bo = await mk('Bob'),
    C = await mk('Cleo');
  for (const p of [A, Bo, C]) await ferme(p);
  for (const p of [A, Bo, C]) await att(async () => !!(await code(p)), 20000);
  const cA = await code(A),
    cC = await code(C);
  await G(A, async () => {
    const g = __g();
    g.save.gold = 5000;
    await g.crewDevenir('Les Dragons du Ciel');
  });
  await A.waitForTimeout(800);
  await G(A, () => __g().crewCotiser(1250));
  await G(C, () => __g().crewOuvrir(true));
  await C.waitForTimeout(800);
  await G(Bo, c => __g().crewRejoindre(c), cA);
  await att(() => G(Bo, () => __g().CREW.on), 15000);
  await Bo.waitForTimeout(1500);
  await G(Bo, c => __g().crewInviter(c), cC);
  await att(() => G(Bo, () => __g().CREW.on && __g().CREW.role === 'invite'), 15000);
  await Bo.waitForTimeout(1500);
  await G(Bo, () => __g().crewRetour('Te revoilà sur ton île'));
  await Bo.waitForTimeout(1500);
  await G(Bo, () => __g().selOuvrir({ enJeu: true }));
  await photo(Bo, 'selecteur-3-iles');
  await G(C, () => __g().selOuvrir({ enJeu: true }));
  await photo(C, 'carte-ile-seule');
  await G(C, () => __g().selOuvrir({ enJeu: true, devenir: true }));
  await photo(C, 'fenetre-devenir');
  console.log(errs.length ? 'ERREURS ' + errs.join(' | ') : 'sans erreur');
  await b.close();
  srv.fermer();
  B.close && B.close();
  process.exit(0);
})();
