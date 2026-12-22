// Les pages file:// d'un test servies en http : Chromium vide le stockage des pages file:// au rechargement (rundeco, runcrew, runessai échouaient sans raison, et cachaient un vrai bug, V25.8).
// Usage : require('./en-http.js') avant playwright, en tête du test
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  M = require('module');
let srv, port;
const prep = new Promise(r => {
  srv = http
    .createServer((q, s) => {
      const f = decodeURIComponent(q.url.split(/[?#]/)[0]);
      fs.readFile(f, (e, d) => {
        if (e) {
          s.writeHead(404);
          return s.end();
        }
        s.writeHead(200, {
          'Content-Type':
            { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json' }[
              path.extname(f)
            ] || 'application/octet-stream'
        });
        s.end(d);
      });
    })
    .listen(0, '127.0.0.1', () => {
      port = srv.address().port;
      srv.unref();
      r();
    });
});
const o = M._load;
M._load = function (n, ...a) {
  const m = o.call(this, n, ...a);
  if (/playwright/.test(n) && m.chromium && !m.__h) {
    m.__h = 1;
    const l = m.chromium.launch.bind(m.chromium);
    m.chromium.launch = async (...x) => {
      await prep;
      const b = await l(...x);
      const p = Object.getPrototypeOf(await (await b.newContext()).newPage());
      if (!p.__h) {
        p.__h = 1;
        const g = p.goto;
        p.goto = function (u, ...y) {
          return g.call(this, String(u).replace(/^file:\/\//, 'http://127.0.0.1:' + port), ...y).catch(async e => {
            if (!/DISCONNECTED/.test(e.message)) throw e;
            await new Promise(r => setTimeout(r, 800));
            return g.call(this, u, ...y);
          });
        };
      }
      return b;
    };
  }
  return m;
};
