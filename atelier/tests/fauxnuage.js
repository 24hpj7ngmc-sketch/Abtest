// faux serveur Firebase pour les tests du module réseau (src/interface/nuage.js) : connexion anonyme, jetons, base en mémoire (GET/PUT/PATCH/POST/DELETE) et flux SSE. Node seul, aucun paquet.
//   node tests/fauxnuage.js <port>            (à la main)
//   const f = require('./fauxnuage')(port, opts)  →  { port, pret, fermer(), donnees, etat }
// opts : expiresIn (secondes de vie des jetons, 3600 par défaut ; réglable ensuite : f.etat.expiresIn = 6), reprendre (un ancien serveur : on garde ses données et ses jetons, comme un vrai serveur relancé),
//   regles (crew céleste : l'objet des règles Firebase, ex. require('../docs/firebase-regles.json') ; jugées par tests/regles.js : 401 si refusé, `cancel` sur un flux qu'on n'a plus le droit de lire).
// adresses : /auth/v1/accounts:signUp, /auth/v1/token, /db/<chemin>.json?auth=<jeton>
const http = require('http');
const crypto = require('crypto');
const rnd = n => crypto.randomBytes(n).toString('hex');

function faux(port, opts) {
  opts = opts || {};
  const J = opts.regles ? require('./regles.js').juge(opts.regles) : null;
  const S = opts.reprendre
    ? opts.reprendre.etat
    : {
        d: null,
        jetons: {},
        refresh: {},
        expiresIn: 3600,
        nb: 0,
        stats: { signUp: 0, token: 0, ecritures: 0, lectures: 0, refus: 0 }
      };
  if (opts.expiresIn) S.expiresIn = opts.expiresIn;
  const ecouteurs = new Set(),
    socks = new Set();
  const segs = p => p.split('/').filter(s => s !== '');
  const prendre = rel => {
    let v = S.d;
    for (const k of rel) {
      if (!v || typeof v !== 'object' || !(k in v)) return null;
      v = v[k];
    }
    return v === undefined ? null : v;
  };
  const elague = o => {
    if (!o || typeof o !== 'object') return o;
    for (const k of Object.keys(o)) {
      if (o[k] && typeof o[k] === 'object') {
        elague(o[k]);
        if (!Object.keys(o[k]).length) delete o[k];
      }
    }
    return Object.keys(o).length ? o : null;
  };
  const poser = (rel, val) => {
    if (!rel.length) {
      S.d = val === undefined ? null : elague(val);
      return;
    }
    if (!S.d || typeof S.d !== 'object') S.d = {};
    let o = S.d;
    for (let i = 0; i < rel.length - 1; i++) {
      if (!o[rel[i]] || typeof o[rel[i]] !== 'object') o[rel[i]] = {};
      o = o[rel[i]];
    }
    if (val === null || val === undefined) delete o[rel[rel.length - 1]];
    else o[rel[rel.length - 1]] = val;
    S.d = elague(S.d);
  };
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,PUT,PATCH,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Max-Age': '600'
  };
  const json = (res, code, o) => {
    res.writeHead(code, Object.assign({ 'Content-Type': 'application/json' }, cors));
    res.end(JSON.stringify(o));
  };
  const envoie = (l, ev, data) => {
    try {
      l.res.write('event: ' + ev + '\ndata: ' + JSON.stringify(data) + '\n\n');
    } catch (e) {}
  };
  // après une écriture en W : chaque flux dont le chemin touche W reçoit un put ou un patch
  const diffuse = (W, patch) => {
    for (const l of ecouteurs) {
      if (J && !J.peutLire(S.d, l.path, l.auth)) {
        // (règles) comme Firebase : un flux qu'on n'a plus le droit de lire reçoit `cancel` et se ferme
        envoie(l, 'cancel', 'Permission denied');
        ecouteurs.delete(l);
        try {
          l.res.end();
        } catch (e) {}
        continue;
      }
      const L = l.path;
      if (W.length >= L.length && L.every((s, i) => s === W[i])) {
        const rel = '/' + W.slice(L.length).join('/');
        if (patch) envoie(l, 'patch', { path: rel, data: patch });
        else envoie(l, 'put', { path: rel, data: prendre(W) });
      } else if (L.length > W.length && W.every((s, i) => s === L[i]))
        envoie(l, 'put', { path: '/', data: prendre(L) });
    }
  };
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors);
      return res.end();
    }
    let corps = '';
    req.on('data', c => (corps += c));
    req.on('end', () => {
      try {
        const p = decodeURIComponent(u.pathname);
        if (p.startsWith('/auth/')) {
          const q = p.slice(5);
          if (q === '/v1/accounts:signUp') {
            S.stats.signUp++;
            // (V17.7) comme un Firebase mal réglé : f.etat.refusConnexion = 'ADMIN_ONLY_OPERATION' (connexion anonyme coupée), 'CONFIGURATION_NOT_FOUND'…
            if (S.refusConnexion)
              return json(res, 400, {
                error: { code: 400, message: S.refusConnexion, errors: [{ message: S.refusConnexion }] }
              });
            const uid = 'u' + rnd(6),
              t = 'jt' + rnd(12),
              r = 'rt' + rnd(12);
            S.jetons[t] = { uid, exp: Date.now() + S.expiresIn * 1000 };
            S.refresh[r] = uid;
            return json(res, 200, { idToken: t, refreshToken: r, localId: uid, expiresIn: String(S.expiresIn) });
          }
          if (q === '/v1/token') {
            S.stats.token++;
            const f = new URLSearchParams(corps),
              r = f.get('refresh_token'),
              uid = S.refresh[r];
            if (f.get('grant_type') !== 'refresh_token' || !uid)
              return json(res, 400, { error: { message: 'INVALID_REFRESH_TOKEN' } });
            const t = 'jt' + rnd(12);
            S.jetons[t] = { uid, exp: Date.now() + S.expiresIn * 1000 };
            return json(res, 200, { id_token: t, refresh_token: r, user_id: uid, expires_in: String(S.expiresIn) });
          }
          return json(res, 404, { error: 'inconnu' });
        }
        if (p.startsWith('/db/')) {
          const jt = S.jetons[u.searchParams.get('auth')];
          if (!jt || jt.exp < Date.now() || (S.refusRegles && req.method !== 'GET')) {
            // (V17.7) f.etat.refusRegles = true : des règles qui refusent toute écriture
            S.stats.refus++;
            return json(res, 401, { error: 'Permission denied' });
          }
          const chemin = segs(p.slice(4).replace(/\.json$/, ''));
          const m = req.method,
            auth = { uid: jt.uid, provider: 'anonymous' },
            refus = () => {
              S.stats.refus++;
              return json(res, 401, { error: 'Permission denied' });
            };
          if (J && m === 'GET' && !J.peutLire(S.d, chemin, auth)) return refus();
          if (m === 'GET' && /event-stream/.test(req.headers.accept || '')) {
            res.writeHead(
              200,
              Object.assign(
                { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' },
                cors
              )
            );
            const l = { res, path: chemin, auth };
            ecouteurs.add(l);
            envoie(l, 'put', { path: '/', data: prendre(chemin) });
            const ka = setInterval(() => res.write('event: keep-alive\ndata: null\n\n'), 15000),
              fin = setTimeout(
                () => {
                  envoie(l, 'auth_revoked', 'jeton expiré');
                  res.end();
                },
                Math.max(0, jt.exp - Date.now())
              );
            res.on('close', () => {
              clearInterval(ka);
              clearTimeout(fin);
              ecouteurs.delete(l);
            });
            return;
          }
          if (m === 'GET') {
            S.stats.lectures++;
            return json(res, 200, prendre(chemin));
          }
          let v = null;
          if (m !== 'DELETE') {
            try {
              v = JSON.parse(corps);
            } catch (e) {
              return json(res, 400, { error: 'JSON invalide' });
            }
          }
          // (règles) l'écriture est faite sur une copie, jugée, puis gardée ou défaite
          const avant = S.d,
            essai = (chemins, faire) => {
              if (!J) return (faire(), true);
              S.d = avant === null ? null : JSON.parse(JSON.stringify(avant));
              faire();
              const apres = S.d;
              if (chemins.every(c => J.peutEcrire(avant, apres, c, auth))) return true;
              S.d = avant;
              return false;
            };
          S.stats.ecritures++;
          if (m === 'PUT' && !essai([chemin], () => poser(chemin, v))) return refus();
          if (m === 'DELETE' && !essai([chemin], () => poser(chemin, null))) return refus();
          if (
            m === 'PATCH' &&
            v &&
            typeof v === 'object' &&
            !essai(
              Object.keys(v).map(k => chemin.concat(segs(k))),
              () => Object.keys(v).forEach(k => poser(chemin.concat(segs(k)), v[k]))
            )
          )
            return refus();
          if (m === 'PUT') {
            diffuse(chemin);
            return json(res, 200, v);
          }
          if (m === 'DELETE') {
            diffuse(chemin);
            return json(res, 200, null);
          }
          if (m === 'PATCH') {
            if (!v || typeof v !== 'object') return json(res, 400, { error: 'objet attendu' });
            diffuse(chemin, v);
            return json(res, 200, v);
          }
          if (m === 'POST') {
            const id = '-N' + Date.now().toString(36) + (++S.nb).toString(36).padStart(4, '0');
            if (!essai([chemin.concat(id)], () => poser(chemin.concat(id), v))) return refus();
            diffuse(chemin.concat(id));
            return json(res, 200, { name: id });
          }
        }
        json(res, 404, { error: 'inconnu' });
      } catch (e) {
        json(res, 500, { error: String(e.message) });
      }
    });
  });
  srv.on('connection', s => {
    socks.add(s);
    s.on('close', () => socks.delete(s));
  });
  const o = {
    port,
    etat: S,
    get donnees() {
      return S.d;
    },
    pret: new Promise(r => srv.listen(port, '127.0.0.1', r)),
    // coupe tout, flux compris (comme un serveur qui tombe) ; rend une promesse
    fermer: () =>
      new Promise(r => {
        srv.close(() => r());
        ecouteurs.clear();
        socks.forEach(s => s.destroy());
      })
  };
  return o;
}
module.exports = faux;
if (require.main === module) {
  const f = faux(+process.argv[2] || 18999);
  f.pret.then(() => console.log('faux nuage sur http://127.0.0.1:' + f.port + ' (auth: /auth, db: /db)'));
}
