// Le Direct, le photographe (26/12) : lancé par direct_guetteur.py (« --suivre … --page appli/index.html »). Il garde un navigateur ouvert et,
// à chaque ligne reçue, recharge la page au format d'un téléphone et rend sa photo (une ligne : le JPEG en base64, vide si elle a raté).
//   node dessin/direct_photo.js <page.html ou https://…> ["du JavaScript à jouer avant la photo"] [couche]
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  { chromium, devices } = require('playwright');
const [, , page, avant, couche] = process.argv,
  TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
(async () => {
  let url = page;
  if (!/^https?:/.test(page)) {
    // la racine servie : le dépôt de la page, sinon son dossier
    const [f, reste] = [page.replace(/[?#].*$/, ''), (page.match(/[?#].*$/) || [''])[0]];
    let racine = path.dirname(path.resolve(f));
    for (let d = racine; d !== path.dirname(d); d = path.dirname(d)) if (fs.existsSync(path.join(d, '.git'))) racine = d;
    const srv = http.createServer((q, r) => {
      let p = path.join(racine, decodeURIComponent(q.url.split('?')[0]));
      if (p.endsWith(path.sep)) p += 'index.html';
      if (!p.startsWith(racine + path.sep) || p.includes(path.sep + '.git') || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return r.writeHead(404).end();
      r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(p).pipe(r);
    });
    await new Promise(r => srv.listen(0, '127.0.0.1', r));
    url = 'http://127.0.0.1:' + srv.address().port + '/' + path.relative(racine, path.resolve(f)).split(path.sep).map(encodeURIComponent).join('/') + reste;
  }
  const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  // la page de la dernière photo reste ouverte : c'est elle qu'on filme
  let c = null,
    p = null;
  const film = async () => {
    if (!p) return '';
    const cdp = await c.newCDPSession(p),
      L = [];
    cdp.on('Page.screencastFrame', f => {
      L.push([Date.now(), f.data]);
      cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 50, maxWidth: 844, maxHeight: 844 });
    await p.waitForTimeout(3000);
    await cdp.send('Page.stopScreencast');
    if (L.length < 4) return '';
    // 24 images au plus, et 480 Ko en tout (un document Firestore fait 1 Mo au plus)
    const poids = L.reduce((a, x) => a + x[1].length, 0) / L.length,
      n = Math.min(24, L.length, Math.floor(640000 / poids)),
      F = Array.from({ length: n }, (_, i) => L[Math.floor((i * L.length) / n)]);
    return [Math.round((L[L.length - 1][0] - L[0][0]) / n), ...F.map(x => x[1])].join(' ');
  };
  const photo = async () => {
    if (c) await c.close();
    c = await nav.newContext({ ...devices[couche ? 'iPhone 13 landscape' : 'iPhone 13'], deviceScaleFactor: 1.5, serviceWorkers: 'block' });
    p = await c.newPage();
    await p.goto(url, { waitUntil: 'load', timeout: 15000 });
    await p.waitForTimeout(700);
    // un écran introuvable (le bouton de --ecran n'est pas là) : pas de photo, plutôt que celle d'un autre écran
    if (avant) await p.evaluate(avant);
    await p.waitForTimeout(avant ? 1500 : 500);
    return (await p.screenshot({ type: 'jpeg', quality: 68, timeout: 15000 })).toString('base64');
  };
  for await (const _ of require('readline').createInterface({ input: process.stdin })) console.log(await (_ === 'film' ? film() : photo()).catch(e => (console.error(String(e).split('\n')[0]), '')));
  await nav.close();
  process.exit(0);
})();
