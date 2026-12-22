// Les pages file:// d'un test servies en http (127.0.0.1) : Chromium vide le stockage des pages file:// au rechargement
// (rundeco, runcrew, runessai échouaient sans raison, et cachaient un vrai bug, V25.8). Réseau coupé (setOffline) : la page est rendue quand même.
// Usage : require('./en-http.js') avant playwright, en tête du test
const http = require('http'),
  fs = require('fs'),
  M = require('module');
let origine = '';
const lire = u => {
    const f = decodeURIComponent(new URL(u, 'http://x').pathname);
    return fs.existsSync(f) && fs.statSync(f).isFile() ? f : '';
  },
  TY = { html: 'text/html', js: 'text/javascript', json: 'application/json', png: 'image/png', jpg: 'image/jpeg' };
const pret = new Promise(r => {
  const srv = http
    .createServer((q, s) => {
      const f = lire(q.url);
      s.writeHead(f ? 200 : 404, { 'Content-Type': TY[f.split('.').pop()] || 'application/octet-stream' });
      s.end(f ? fs.readFileSync(f) : '');
    })
    .listen(0, '127.0.0.1', () => {
      origine = 'http://127.0.0.1:' + srv.address().port;
      srv.unref();
      r();
    });
});
const charge = M._load;
M._load = function (n, ...a) {
  const m = charge.call(this, n, ...a);
  if (!/playwright/.test(n) || !m.chromium || m.__h) return m;
  m.__h = 1;
  const lance = m.chromium.launch.bind(m.chromium);
  m.chromium.launch = async o => {
    await pret;
    // (une page rendue sans réseau doit pouvoir rejoindre le faux serveur ensuite)
    const args = ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'],
      b = await lance({ ...o, args: [...((o || {}).args || []), ...args] }),
      c = await b.newContext(),
      P = Object.getPrototypeOf(await c.newPage()),
      C = Object.getPrototypeOf(c);
    await c.close();
    if (!P.__h) {
      P.__h = 1;
      const va = P.goto,
        coupe = C.setOffline;
      P.goto = function (u, ...y) {
        // (ouverte sans réseau, elle reste en file:// : sinon elle ne rejoindrait plus le faux serveur au retour du réseau)
        return va.call(this, this.context().__coupe ? u : String(u).replace(/^file:\/\//, origine), ...y);
      };
      C.setOffline = async function (v) {
        this.__coupe = v;
        await this.unroute(origine + '/**');
        if (v)
          await this.route(origine + '/**', r => {
            const f = lire(r.request().url());
            return f ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' });
          });
        return coupe.call(this, v);
      };
    }
    return b;
  };
  return m;
};
