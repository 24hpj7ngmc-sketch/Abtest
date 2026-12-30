// Les scènes entre Synapse et ses chefs (30/12) : timeout 60 node centre/test-scenes.js. Chaque histoire est jouée en entier, image par image, debout et couché, avec
// tous les chefs, puis avec un seul : aucune erreur, personne ne se perd ni ne se fige, chacun rentre exactement chez lui, un vrai fichier arrive toujours.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), { execSync } = require('child_process');
module.paths.push(execSync('npm root -g').toString().trim());
const { chromium, devices } = require('playwright');
let ok = 0, rates = 0;
const t0 = Date.now(), ici = () => new Date().toISOString(), hier = new Date(Date.now() - 2 * 864e5).toISOString();
const dit = (n, v, d) => (v ? ok++ : (rates++, console.log('RATÉ : ' + n, d === undefined ? '' : JSON.stringify(d).slice(0, 400))));
const T = ['Premier jour sur Mars', 'Ville de Hennebont', 'EF Test', 'Atelier des sites', 'Synapse, le cerveau général'];
async function page(nav, url, couche, branches) {
  const c = await nav.newContext({ ...devices['iPhone 13' + (couche ? ' landscape' : '')], deviceScaleFactor: 1 }), p = await c.newPage(), E = [];
  p.on('pageerror', e => E.push(e.message));
  p.on('console', m => /scène/.test(m.text()) && E.push(m.text()));
  await c.route('**/essai/**', r => {
    const u = r.request().url().split('?')[0].split('/essai/')[1];
    const f = { session: 's', titre: 'Premier jour sur Mars', qui: 'Claude', ou: 'centre', etat: 'enligne', pense: '', n: 1, heure: hier },
      j = u === 'memoire.json' ? { heure: ici(), d: JSON.stringify(T.map(titre => ({ titre, etat: 'fini', ou: 'Ici.', maj: hier }))) } : /^(fiche|fiches\/s)\.json$/.test(u) ? f : u === 'fiches.json' ? ['s'] : u === 's/1.json' ? { n: 1, d: zlib.gzipSync(JSON.stringify([{ t: hier, a: { m: '', x: 'a', n: 1, s: 'sac.js', d: 'jeux/mars/src' }, o: [] }])).toString('base64') } : null;
    return j ? r.fulfill({ json: j }) : r.fulfill({ status: 404 });
  });
  // l'essai entre dans la page : il choisit la scène et fait tourner l'horloge lui-même
  await c.route('**/centre/index.html', async r => {
    const x = await r.fetch(), t = await x.text(), n = t.replace('LUM.eclairs = [];', 'LUM.eclairs = [];Object.assign(window, { LUM, ARB, BON, SCENE, HISTOIRES, jouerScene, finirScene, confierFichier, routeVers, chez, corps, choisirScene, feter });');
    if (n === t) E.push('pas de prise dans la page');
    await r.fulfill({ response: x, body: n });
  });
  await p.addInitScript(B => {
    localStorage.setItem('centre.branches', JSON.stringify(B));
    let t = 0, Q = [];
    performance.now = () => t;
    window.requestAnimationFrame = f => Q.push(f);
    window.pas = (n, ms = 33) => { for (let i = 0; i < n; i++) { t += ms; const L = Q; Q = []; L.forEach(f => f(t)); } };
    // joue la scène en cours jusqu'au bout ; rend ce qui a cloché
    window.jouer = () => {
      const s = SCENE.s, R = { nom: s.nom, max: 0, trop: 0, bouge: 0 }, W = [innerWidth, innerHeight], tous = () => [BON, ...ARB.projets];
      let av = new Map();
      for (let i = 0; i < 700 && SCENE.s === s; i++) {
        SCENE.dans = 1e9;
        pas(1, 50);
        for (const q of tous()) {
          // (mesuré en points de l'écran : un téléphone qui rame change la finesse du dessin)
          const [x, y] = corps(q).map(v => v / LUM.dpr), a = av.get(q);
          if (!isFinite(x + y + (q.vol ? q.vol.ro : 0))) R.perdu = q.nom || 'Synapse';
          if (s.qui.includes(q) && (x < -W[0] * 0.1 || x > W[0] * 1.1 || y < -W[1] * 0.1 || y > W[1] * 1.1)) R.dehors = (q.nom || 'Synapse') + [x, y].map(Math.round) + ' ' + s.a.toFixed(1);
          if (a) R.max = Math.max(R.max, Math.hypot(x - a[0], y - a[1]) / 40);
          if (q.vol) R.bouge = Math.max(R.bouge, q.vol.loin);
          av.set(q, [x, y]);
        }
      }
      R.fini = SCENE.s !== s;
      for (let i = 0; i < 130; i++) (SCENE.dans = 1e9), pas(1);
      R.dehors2 = tous().filter(q => q.vol && (q.vol.x || q.vol.y || q.vol.ro)).map(q => q.nom || 'Synapse');
      return R;
    };
  }, branches);
  await p.goto(url + 'index.html#direct=dossier:/essai');
  for (let k = 0; k < 40 && !(await p.evaluate(n => window.ARB && ARB.projets.filter(q => q.voir > 0.95).length >= n, branches.length ? 2 : 0).catch(() => 0)); k++) {
    await p.waitForTimeout(80);
    await p.evaluate(() => window.pas && (window.SCENE && (SCENE.dans = 1e9), pas(20)));
  }
  await p.evaluate(() => ((SCENE.dans = 1e9), pas(90)));
  return { p, c, E };
}
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(__dirname, '..', q.url.split(/[?#]/)[0]);
    if (!f.startsWith(__dirname + path.sep) || !fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': f.endsWith('.json') ? 'application/json' : 'text/html; charset=utf-8' });
    fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + srv.address().port + '/centre/',
    nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }),
    juger = (ou, R, fixe) => dit(`${ou}, ${R.nom} : jouée en entier, sans saut, chacun rentré chez lui`, R.fini && !R.perdu && !R.dehors && R.max < 1.7 && (fixe || R.bouge > 0.5) && !R.dehors2.length, R);
  await Promise.all([0, 1, 2, 3].map(async k => {
    const couche = k % 2;
    const ou = couche ? 'couché' : 'debout';
    if (k < 2) {
      const { p, c, E } = await page(nav, url, couche, ['p:0', 'p:1', 'p:2', 'p:3', 'p:4', 'p:5']);
      for (const n of ['vol', 'calin', 'berceuse', 'poursuite', 'ronde', 'boucle'])
        juger(ou, await p.evaluate(n => {
          const P = ARB.projets.filter(q => q.voir > 0.9 && !q.sc);
          jouerScene(n, n === 'ronde' ? [BON, ...P] : n === 'poursuite' ? P.slice(0, 2) : n === 'boucle' ? [BON] : [BON, P[P.length - 1]]);
          return jouer();
        }, n));
      for (const n of ['confier', 'porter']) {
        const R = await p.evaluate(n => {
          const P = ARB.projets.filter(q => q.voir > 0.9 && !q.sc && q.enf.some(x => x.niv === 1)), q = P[0], b = q.enf.find(x => x.niv === 1);
          window.arrive = 0;
          jouerScene(n, [BON, q], { e: { route: routeVers(b), dit: 1, fin: () => arrive++ } });
          return jouer();
        }, n);
        juger(ou, R);
        dit(`${ou}, ${n} : le fichier arrive, une seule fois`, (await p.evaluate(() => arrive)) === 1);
      }
      // coupée en plein vol : le fichier arrive quand même, tout le monde rentre
      const C = await p.evaluate(() => {
        const q = ARB.projets.find(q => q.voir > 0.9 && q.enf.some(x => x.niv === 1));
        window.arrive = 0;
        jouerScene('porter', [BON, q], { e: { route: routeVers(q.enf.find(x => x.niv === 1)), dit: 1, fin: () => arrive++ } });
        for (let i = 0; i < 100; i++) (SCENE.dans = 1e9), pas(1);
        finirScene();
        for (let i = 0; i < 130; i++) (SCENE.dans = 1e9), pas(1);
        return [arrive, [BON, ...ARB.projets].filter(q => q.vol && q.vol.loin).length];
      });
      dit(ou + ' : une scène coupée ne perd ni le fichier ni personne', C[0] === 1 && C[1] === 0, C);
      // un chantier validé : la ronde vient d'elle-même
      dit(ou + ' : un chantier validé fait venir tout le monde', await p.evaluate(() => {
        feter({ titre: 'EF Test', etat: 'enligne' }, ARB.projets);
        for (let i = 0; i < 160 && !(SCENE.s && SCENE.s.nom === 'ronde'); i++) (SCENE.dans = 1e9), pas(1);
        const v = !!SCENE.s && SCENE.s.nom === 'ronde';
        finirScene();
        for (let i = 0; i < 130; i++) (SCENE.dans = 1e9), pas(1);
        return v;
      }));
      // toutes seules, et jamais deux fois la même de suite
      const N = await p.evaluate(() => {
        const L = [];
        for (let i = 0; i < 9; i++) {
          choisirScene();
          if (SCENE.s) L.push(SCENE.s.nom + (SCENE.s.qui.includes(BON) ? '' : '-amis'));
          finirScene();
        }
        for (let i = 0; i < 130; i++) (SCENE.dans = 1e9), pas(1);
        return L;
      });
      dit(ou + ' : elles varient, jamais deux fois de suite la même', N.length === 9 && N.every((n, i) => !i || n !== N[i - 1]) && new Set(N).size > 2, N);
      // la caresse : le doigt posé sur un chef ; lâché, il rentre, et rien ne s'ouvre
      const b = await p.evaluate(() => { const q = ARB.projets.find(q => q.nom === 'Atelier'); return [q.px / LUM.dpr, innerHeight - q.py / LUM.dpr]; });
      const doigt = (type, x, y) => p.evaluate(([type, x, y]) => document.querySelector('#sphere').dispatchEvent(new PointerEvent(type, { pointerId: 7, isPrimary: true, clientX: x, clientY: y, bubbles: true })), [type, x, y]);
      await doigt('pointerdown', ...b);
      await p.waitForTimeout(450);
      await p.evaluate(() => pas(10));
      const car = await p.evaluate(() => document.querySelector('#sphere').dataset.caresse);
      await doigt('pointermove', b[0] + 40, b[1] + 30);
      const suit = await p.evaluate(() => (pas(30), ARB.projets.find(q => q.nom === 'Atelier').vol.loin));
      await doigt('pointerup', b[0] + 40, b[1] + 30);
      const apres = await p.evaluate(([x, y]) => (document.querySelector('#sphere').dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y, bubbles: true })), pas(150), [ARB.projets.find(q => q.nom === 'Atelier').vol.loin, ARB.chemin.length, document.querySelector('#sphere').dataset.caresse]), b);
      dit(ou + ' : une caresse, il suit le doigt, puis rentre sans rien ouvrir', car === 'Atelier' && suit > 0.3 && !apres[0] && !apres[1] && !apres[2], [car, suit, apres]);
      dit(ou + ' : aucune erreur', !E.length, E);
      await c.close();
    }
    if (k > 1) {
      // une seule branche : peu de monde, les mêmes histoires
      const { p, c, E } = await page(nav, url, couche, ['p:1']);
      const n = await p.evaluate(() => ARB.projets.filter(q => q.voir > 0.9).length);
      dit(ou + ' : une seule branche affichée, et l’Atelier qui la porte', n === 2, n);
      for (const n of ['vol', 'ronde', 'poursuite'])
        juger(ou + ' à peu', await p.evaluate(n => {
          const P = ARB.projets.filter(q => q.voir > 0.9);
          jouerScene(n, n === 'ronde' ? [BON, ...P] : n === 'poursuite' ? P : [BON, P[0]]);
          return jouer();
        }, n));
      dit(ou + ' à peu : aucune erreur', !E.length, E);
      await c.close();
    }
  }));
  await nav.close();
  srv.close();
  console.log('Scènes : ' + ok + ' OK, ' + rates + ' ratés, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  process.exit(rates ? 1 : 0);
})();
