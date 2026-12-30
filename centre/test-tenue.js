// La tenue (29/12, « H24, tout doit marcher constamment ») : timeout 60 node centre/test-tenue.js. Des heures d'affichage en accéléré, des coupures de
// réseau, une longue veille, la carte graphique reprise sans être rendue, un lancement sans base : l'arbre reste là, à jour, sans erreur ni mémoire qui gonfle.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), { execSync } = require('child_process');
module.paths.push(execSync('npm root -g').toString().trim());
const { chromium, devices } = require('playwright');
let ok = 0, rates = 0;
const t0 = Date.now(), ici = () => new Date().toISOString();
const dit = (n, v, d) => (v ? ok++ : (rates++, console.log('RATÉ : ' + n, d === undefined ? '' : JSON.stringify(d))));
async function page(nav, url, avant) {
  const c = await nav.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }), p = await c.newPage(),
    E = { coupe: false, erreurs: [], memoire: [{ titre: 'Premier jour sur Mars', etat: 'fini', ou: 'Ici.', maj: ici() }, { titre: 'EF Test', etat: 'fini', ou: 'Là.', maj: ici() }], fiche: { session: 's', titre: 'Premier jour sur Mars', qui: 'Claude', etat: 'encours', pense: '', n: 1, heure: ici() } };
  p.on('pageerror', e => E.erreurs.push(e.message));
  await c.route('**/essai/**', r => {
    if (E.coupe) return r.abort();
    const u = r.request().url().split('?')[0].split('/essai/')[1],
      j = u === 'memoire.json' ? { heure: ici(), d: JSON.stringify(E.memoire) } : /^(fiche|fiches\/s)\.json$/.test(u) ? E.fiche : u === 'fiches.json' ? ['s'] : u === 's/1.json' ? { n: 1, d: zlib.gzipSync(JSON.stringify([{ t: ici(), a: { m: '', x: 'a', n: 1, s: 'sac.js', d: 'jeux/mars/src' }, o: [] }])).toString('base64') } : null;
    return j ? r.fulfill({ json: j }) : r.fulfill({ status: 404 });
  });
  await p.addInitScript(() => {
    // toutes les branches affichées, sauf quand un essai choisit (6-arbre.js, gardees)
    try { if (!localStorage.getItem('centre.branches')) localStorage.setItem('centre.branches', JSON.stringify(['p:0', 'p:1', 'p:2', 'p:3', 'p:4', 'p:5'])); } catch (e) {}
    // l'horloge peut sauter en avant ; pas(n) dessine n images de suite
    let saut = 0, Q = [];
    const D = Date.now.bind(Date), P = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window);
    Date.now = () => D() + saut;
    performance.now = () => P() + saut;
    window.requestAnimationFrame = f => { Q.push(f); return raf(() => Q.includes(f) && (Q = Q.filter(x => x !== f), f(performance.now()))); };
    window.sauter = ms => (saut += ms);
    window.pas = (n, ms) => { for (let i = 0; i < n; i++) { saut += ms; const L = Q; Q = []; L.forEach(f => f(performance.now())); } };
    window.cacher = v => { Object.defineProperty(document, 'visibilityState', { value: v ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); };
  });
  if (avant) await p.addInitScript(avant);
  await p.goto(url + '#direct=dossier:/essai');
  E.noms = () => p.evaluate(() => [...document.querySelectorAll('.bulnom.arb.vu')].map(e => e.textContent).sort().join());
  E.attend = async (n, t, ms = 15000) => dit(n, await p.waitForFunction(t => [...document.querySelectorAll('.bulnom.arb.vu')].map(e => e.textContent).sort().join() === t, t, { timeout: ms, polling: 100 }).then(() => true, () => false), await E.noms());
  // il y a vraiment des bulles à l'écran, pas seulement des noms
  // (lu sur une vraie photo de l'écran : la toile elle-même se vide entre deux images, et sa lecture directe donnait parfois zéro)
  E.image = async n => {
    const c = await p.locator('#sphere canvas').first().boundingBox(),
      u = (await p.screenshot({ clip: c })).toString('base64'),
      k = await p.evaluate(async u => {
        const i = new Image(), g = document.createElement('canvas'), x = ((g.width = 98), (g.height = 211), g.getContext('2d'));
        i.src = 'data:image/png;base64,' + u;
        await i.decode();
        // sous l'historique, sans compter les noms écrits
        x.drawImage(i, 0, 0, 98, 211);
        const d = x.getImageData(0, 0, 98, 211).data, R = [...document.querySelectorAll('.bulnom,.diccarte,.diccht,#packs')].map(e => e.getBoundingClientRect()), z = innerWidth / 98;
        let k = 0;
        for (let q = 0; q < d.length; q += 4) {
          const X = ((q / 4) % 98) * z, Y = Math.floor(q / 392) * z;
          k += d[q] + d[q + 1] + d[q + 2] > 240 && !R.some(r => X > r.left - 6 && X < r.right + 6 && Y > r.top - 6 && Y < r.bottom + 6);
        }
        return k;
      }, u);
    dit(n, k > 200, k);
  };
  return { p, c, E };
}
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(__dirname, '..', q.url.split(/[?#]/)[0].replace(/\/$/, '/index.html'));
    if (!f.startsWith(__dirname + path.sep) || !fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': f.endsWith('.json') ? 'application/json' : 'text/html' });
    fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + srv.address().port + '/centre/',
    nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--js-flags=--expose-gc'] }),
    // (l'Atelier est toujours là dès qu'un des tests l'est : c'est lui qui les porte)
    deux = 'AB Test,Atelier,EF Test';
  await Promise.all([
    (async () => {
      // le réseau tombe, puis revient avec du neuf
      const { p, c, E } = await page(nav, url);
      await E.attend('l’arbre est là', deux);
      E.coupe = true;
      await p.waitForTimeout(5000);
      await E.attend('réseau coupé : l’arbre reste entier', deux);
      E.memoire.push({ titre: 'La ville de Hennebont', etat: 'fini', ou: 'Neuf.', maj: ici() });
      E.coupe = false;
      await p.evaluate(() => sauter(61000));
      await E.attend('réseau revenu : le nouveau projet arrive seul', 'AB Test,Atelier,CD Test,EF Test');
      E.memoire.splice(1, 1);
      await p.evaluate(() => sauter(61000));
      await E.attend('un projet parti s’en va seul', 'AB Test,Atelier,CD Test');
      dit('coupure : aucune erreur', !E.erreurs.length, E.erreurs);
      await c.close();
    })(),
    (async () => {
      // huit heures de veille ; puis l'iPhone reprend la carte graphique et ne la rend pas
      const { p, c, E } = await page(nav, url);
      await E.attend('avant la veille', deux);
      await p.evaluate(() => cacher(true));
      E.memoire.push({ titre: 'La ville de Hennebont', etat: 'fini', ou: 'Neuf.', maj: ici() });
      await p.waitForTimeout(800);
      await p.evaluate(() => (sauter(8 * 36e5), cacher(false)));
      await E.attend('après huit heures de veille : là, et à jour', 'AB Test,Atelier,CD Test,EF Test');
      await E.image('après la veille, les bulles sont dessinées');
      await p.evaluate(() => {
        const g = document.querySelector('#sphere canvas').getContext('webgl');
        window.vieille = document.querySelector('#sphere canvas');
        g.getExtension('WEBGL_lose_context').loseContext();
      });
      dit('carte graphique perdue : une toile neuve prend sa place', await p.waitForFunction(() => document.querySelector('#sphere canvas') !== vieille, null, { timeout: 9000 }).then(() => true, () => false));
      await p.waitForTimeout(1500);
      await E.image('et les bulles reviennent');
      dit('veille : aucune erreur', !E.erreurs.length, E.erreurs);
      await c.close();
    })(),
    (async () => {
      // trois heures affichées en accéléré, en ouvrant et refermant sans cesse
      const { p, c, E } = await page(nav, url);
      await E.attend('au départ', deux);
      const pese = () => p.evaluate(() => (gc(), gc(), [performance.memory.usedJSHeapSize / 1e6, document.querySelectorAll('*').length])),
        tour = async n => {
          for (let i = 0; i < n; i++) {
            const b = await p.evaluate(() => ((L = [...document.querySelectorAll('.bulnom.arb.vu')], r = L[Math.floor(Math.random() * L.length)].getBoundingClientRect()) => [r.left + r.width / 2, r.top + r.height / 2])());
            await p.touchscreen.tap(...b);
            await p.evaluate(() => (pas(25, 100), document.querySelector('.feuretour') && document.querySelector('.feuretour').click(), document.querySelector('#direct.centre') || document.querySelector('#dictout').click(), pas(5, 5000)));
          }
        };
      await tour(40);
      const a = await pese();
      await tour(110);
      const b = await pese();
      dit('des heures à toucher : la mémoire ne gonfle pas', b[0] < a[0] + 6 && b[1] < a[1] + 40, [a, b]);
      await p.evaluate(() => document.querySelector('#packs button').click());
      await E.attend('puis « En direct » remet tout en place', deux);
      await E.image('les bulles sont toujours dessinées');
      dit('longue durée : aucune erreur', !E.erreurs.length, E.erreurs);
      await c.close();
    })(),
    (async () => {
      // un lancement alors que la base ne répond pas : ce qu'on savait la dernière fois
      const { p, c, E } = await page(nav, url);
      await E.attend('premier lancement', deux);
      E.coupe = true;
      await p.reload();
      await E.attend('relancée sans réponse de la base : l’arbre est là quand même', deux);
      dit('sans base : aucune erreur', !E.erreurs.length, E.erreurs);
      await c.close();
    })()
  ]);
  await nav.close();
  srv.close();
  console.log('Tenue : ' + ok + ' OK, ' + rates + ' ratés, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  process.exit(rates ? 1 : 0);
})();
