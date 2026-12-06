// [interface/nuage.js] Le module réseau des îles communes (NUAGE) : connexion anonyme, lecture, écriture, écoute en direct, file d’attente hors réseau. Sans SDK : API REST de Firebase (fetch) et flux EventSource. Contrat : docs/CREW-CONTRAT.md.
const NUAGE = (() => {
  const W = window,
    T = W.__nuage || null,
    CF = typeof NUAGE_CFG === 'object' && NUAGE_CFG ? NUAGE_CFG : {},
    sans = s => String(s || '').replace(/\/+$/, ''),
    cle = T ? 'test' : CF.apiKey || '',
    base = T ? sans(T.db) : sans(CF.databaseURL),
    authS = T ? sans(T.auth) : 'https://identitytoolkit.googleapis.com',
    authT = T ? sans(T.auth) : 'https://securetoken.googleapis.com',
    KS = 'ile5-nuage',
    KC = 'ile5-nuage-c',
    KF = 'ile5-nuage-f',
    CACHE_MAX = 300000,
    FILE_MAX = 200;
  const N = { actif: W.__nuage === false ? false : !!(T || (CF.apiKey && CF.databaseURL)), uid: '', etat: 'off' }; // __nuage = false : comme sans réglages (tests)
  const lsGet = (k, d) => {
    try {
      const s = W.localStorage.getItem(k);
      return s ? JSON.parse(s) : d;
    } catch (e) {
      return d;
    }
  };
  const lsSet = (k, v) => {
    try {
      W.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      return true;
    } catch (e) {
      return false;
    }
  };
  const clone = v => (v === null || typeof v !== 'object' ? v : JSON.parse(JSON.stringify(v)));
  // (V17.7) le dernier refus du serveur, pour le dire au joueur au lieu d'attendre en silence : { ou : 'connexion' (la connexion anonyme) | 'base' (lecture, écriture),
  // statut (0 = pas de réponse), raison (le texte de Firebase, jamais l'adresse ni le jeton), t } ; null après une réponse acceptée
  const note = (adresse, statut, raison) => {
    N.refus = {
      ou: String(adresse).indexOf(base) === 0 ? 'base' : 'connexion',
      statut,
      raison: String(raison || '').slice(0, 120),
      t: Date.now()
    };
  };
  // une erreur sans jamais l’adresse ni le jeton ; reseau = on peut réessayer plus tard
  const erreur = (msg, reseau, statut) => {
    const e = new Error(msg);
    e.reseau = !!reseau;
    e.statut = statut || 0;
    return e;
  };
  const segs = p =>
    String(p == null ? '' : p)
      .replace(/\.json$/, '')
      .split('/')
      .filter(s => s !== '');
  const norm = p => segs(p).join('/');

  // ---------- l’état ----------
  let etat = 'off';
  const ecout = [];
  function setEtat(e) {
    if (e === etat) return;
    etat = N.etat = e;
    ecout.slice().forEach(f => {
      try {
        f(e);
      } catch (x) {}
    });
  }
  const hors = () => {
    if (N.actif) setEtat('hors');
  };
  function ok() {
    setEtat('ok');
    vide();
  }

  // ---------- la copie (valeur d’un chemin) ----------
  // pose data à la clé rel (liste) de val ; rend la nouvelle valeur (null si vide)
  function pose(val, rel, data) {
    if (!rel.length) return data === undefined ? null : data;
    if (!val || typeof val !== 'object') val = {};
    let o = val;
    for (let i = 0; i < rel.length - 1; i++) {
      let n = o[rel[i]];
      if (!n || typeof n !== 'object') {
        if (data === null || data === undefined) return elague(val);
        n = {};
        o[rel[i]] = n;
      }
      o = n;
    }
    const k = rel[rel.length - 1];
    if (data === null || data === undefined) delete o[k];
    else o[k] = data;
    return elague(val);
  }
  function elague(o) {
    if (!o || typeof o !== 'object') return o === undefined ? null : o;
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (v && typeof v === 'object') {
        elague(v);
        if (!Object.keys(v).length) delete o[k];
      }
    }
    return Object.keys(o).length ? o : null;
  }
  const sous = (val, rel) => {
    for (const k of rel) {
      if (!val || typeof val !== 'object' || !(k in val)) return null;
      val = val[k];
    }
    return val === undefined ? null : val;
  };

  // ---------- le cache : la dernière valeur de chaque chemin écouté ou lu ----------
  let cache = lsGet(KC, {});
  if (!cache || typeof cache !== 'object' || Array.isArray(cache)) cache = {};
  let cacheTm = 0;
  function sauveCache() {
    cacheTm = 0;
    const ks = Object.keys(cache).sort((a, b) => (cache[a].t || 0) - (cache[b].t || 0));
    let s = JSON.stringify(cache);
    while (s.length > CACHE_MAX && ks.length) {
      delete cache[ks.shift()];
      s = JSON.stringify(cache);
    }
    if (!lsSet(KC, s)) {
      for (let i = Math.ceil(ks.length / 2); i > 0; i--) delete cache[ks.shift()];
      lsSet(KC, cache);
    }
  }
  function cacheSet(k, v) {
    cache[k] = { v: v === undefined ? null : v, t: Date.now() };
    if (!cacheTm) cacheTm = setTimeout(sauveCache, 300);
  }
  W.addEventListener('pagehide', () => {
    if (cacheTm) {
      clearTimeout(cacheTm);
      sauveCache();
    }
  });
  // la valeur d’un chemin d’après le cache (exact, ou prise dans le cache d’un chemin parent) ; undefined si rien
  function depuisCache(k) {
    if (cache[k]) return clone(cache[k].v);
    const r = segs(k);
    for (let n = r.length - 1; n >= 0; n--) {
      const c = cache[r.slice(0, n).join('/')];
      if (c) return clone(sous(c.v, r.slice(n)));
    }
    return undefined;
  }

  // ---------- la connexion ----------
  let tok = '',
    exp = 0,
    refresh = (lsGet(KS, {}) || {}).refresh || '',
    renTm = 0,
    connP = null;
  N.uid = (lsGet(KS, {}) || {}).uid || '';
  const valide = () => !!tok && Date.now() < exp - 1000;
  const url = p => base + '/' + segs(p).map(encodeURIComponent).join('/') + '.json?auth=' + encodeURIComponent(tok);
  async function http(methode, adresse, corps, type) {
    let r,
      ctl = null,
      tm = 0;
    try {
      if (typeof AbortController === 'function') {
        ctl = new AbortController();
        tm = setTimeout(() => ctl.abort(), 12000);
      }
      r = await fetch(adresse, {
        method: methode,
        headers: type ? { 'Content-Type': type } : undefined,
        body: corps,
        signal: ctl ? ctl.signal : undefined
      });
    } catch (e) {
      note(adresse, 0, 'reseau');
      throw erreur('Pas de réseau', true);
    } finally {
      clearTimeout(tm);
    }
    let j = null;
    try {
      j = await r.json();
    } catch (e) {}
    if (!r.ok) {
      // (V17.7) la raison donnée par Firebase (« ADMIN_ONLY_OPERATION », « Permission denied »…), gardée pour la dire au joueur (crew.js, crewPourquoi)
      const ra = j && j.error ? (typeof j.error === 'string' ? j.error : j.error.message || '') : '';
      note(adresse, r.status, ra);
      const e = erreur(
        'Le serveur a refusé (' + r.status + ')',
        r.status >= 500 || r.status === 408 || r.status === 429,
        r.status
      );
      e.raison = ra;
      throw e;
    }
    N.refus = null;
    return j;
  }
  function prends(t, ref, id, sec) {
    sec = +sec > 0 ? +sec : 3600;
    tok = t;
    exp = Date.now() + sec * 1000;
    if (ref) refresh = ref;
    if (id) N.uid = id;
    lsSet(KS, { uid: N.uid, refresh });
    // renouveler 5 min avant la fin (un jeton très court : aux 60 % de sa vie)
    clearTimeout(renTm);
    renTm = setTimeout(renouvelle, Math.max(500, sec * 1000 - Math.min(300000, sec * 400)));
  }
  function connecter() {
    if (connP) return connP;
    if (etat === 'off') setEtat('connexion');
    connP = (async () => {
      try {
        let fait = false;
        if (refresh) {
          try {
            const j = await http(
              'POST',
              authT + '/v1/token?key=' + encodeURIComponent(cle),
              'grant_type=refresh_token&refresh_token=' + encodeURIComponent(refresh),
              'application/x-www-form-urlencoded'
            );
            if (!j || !j.id_token) throw erreur('Réponse inattendue', true);
            prends(j.id_token, j.refresh_token, j.user_id, j.expires_in);
            fait = true;
          } catch (e) {
            // seul un vrai refus du jeton (400 : jeton invalide, compte supprimé) fait repartir d’une inscription neuve,
            // qui change d’identité (le joueur perdrait ses crews) ; tout le reste se réessaie plus tard
            if (e.statut !== 400) throw e.reseau ? e : erreur(e.message, true, e.statut);
            refresh = '';
          }
        }
        if (!fait) {
          const j = await http(
            'POST',
            authS + '/v1/accounts:signUp?key=' + encodeURIComponent(cle),
            JSON.stringify({ returnSecureToken: true }),
            'application/json'
          );
          if (!j || !j.idToken) throw erreur('Réponse inattendue', false);
          prends(j.idToken, j.refreshToken, j.localId, j.expiresIn);
        }
        ok();
      } catch (e) {
        if (e.reseau) hors();
        throw e;
      } finally {
        connP = null;
      }
    })();
    return connP;
  }
  // jeton bientôt fini : en prendre un neuf, et rouvrir les flux avec lui
  function renouvelle() {
    tok = '';
    connecter().then(
      () =>
        ecoutes.forEach(L => {
          ferme(L);
          ouvrir(L);
        }),
      () => {
        hors();
        planEssai();
      }
    );
  }
  function pret() {
    if (!N.actif) return Promise.reject(erreur('Le serveur n’est pas branché', false));
    if (valide()) return Promise.resolve();
    return connecter().then(() => {});
  }

  // ---------- les requêtes et la file d’attente ----------
  async function req(m, p, v, deuxieme) {
    try {
      await pret();
      const j = await http(m, url(p), v === undefined ? undefined : JSON.stringify(v));
      if (etat !== 'ok') ok();
      return j;
    } catch (e) {
      if (e.statut === 401 && !deuxieme) {
        tok = '';
        exp = 0;
        return req(m, p, v, true);
      }
      if (e.reseau) hors();
      throw e;
    }
  }
  let file = lsGet(KF, []);
  if (!Array.isArray(file)) file = [];
  const sauveFile = () => lsSet(KF, file);
  function enfile(m, p, v) {
    file.push({ m, p, v: v === undefined ? null : v });
    while (file.length > FILE_MAX) file.shift();
    sauveFile();
    local(m, p, v);
    planEssai();
  }
  let vidant = false;
  async function vide() {
    if (vidant) return;
    vidant = true;
    try {
      while (file.length) {
        const o = file[0];
        try {
          await req(o.m, o.p, o.v);
        } catch (e) {
          if (e.reseau) break; // on reprendra au retour du réseau
        }
        file.shift(); // fait, ou refusé pour de bon (on ne bloque pas la file)
        sauveFile();
      }
    } finally {
      vidant = false;
    }
  }
  // ce que la file change est montré tout de suite dans les copies locales (écoutes et cache)
  function local(m, p, v) {
    if (m === 'POST') return;
    const r = segs(p);
    const poseSur = (val, rel) => {
      if (m === 'PATCH') {
        if (v && typeof v === 'object') Object.keys(v).forEach(k => (val = pose(val, rel.concat(k.split('/')), v[k])));
        return val;
      }
      return pose(val, rel, m === 'DELETE' ? null : v);
    };
    Object.keys(cache).forEach(k => {
      const kr = segs(k);
      if (kr.length <= r.length && kr.every((s, i) => s === r[i]))
        cacheSet(k, poseSur(clone(cache[k].v), r.slice(kr.length)));
    });
    ecoutes.forEach(L => {
      if (L.chemin.length <= r.length && L.chemin.every((s, i) => s === r[i])) {
        L.val = poseSur(clone(L.val), r.slice(L.chemin.length));
        cacheSet(L.cle, L.val);
        notifie(L);
      }
    });
  }
  async function op(m, p, v) {
    if (!N.actif) throw erreur('Le serveur n’est pas branché', false);
    if (v === undefined && m !== 'DELETE') v = null;
    if (file.length || etat === 'hors') {
      enfile(m, p, v);
      return { file: true };
    }
    try {
      const j = await req(m, p, m === 'DELETE' ? undefined : v);
      return j;
    } catch (e) {
      if (e.reseau) {
        enfile(m, p, v);
        return { file: true };
      }
      throw e;
    }
  }
  // un essai de reprise (jeton, puis file et flux) ; les appels se regroupent
  let essaiP = null,
    essaiTm = 0;
  function planEssai() {
    if (essaiTm || !N.actif) return;
    essaiTm = setTimeout(() => {
      essaiTm = 0;
      if (etat === 'hors' || file.length) essai();
    }, 3000);
  }
  async function sonde() {
    // une réponse du serveur, même un refus, prouve que le réseau est là
    try {
      await fetch(base + '/_sonde.json?auth=' + encodeURIComponent(tok), { method: 'GET' });
    } catch (e) {
      throw erreur('Pas de réseau', true);
    }
    if (etat !== 'ok') ok();
  }
  function essai() {
    if (!N.actif) return Promise.resolve();
    if (essaiP) return essaiP;
    essaiP = (async () => {
      try {
        if (!valide()) await connecter();
        else await sonde();
        ecoutes.forEach(L => {
          if (!L.es) {
            clearTimeout(L.tm);
            ouvrir(L);
          }
        });
        await vide();
      } catch (e) {
        if (e.reseau) hors();
      } finally {
        essaiP = null;
      }
    })();
    return essaiP;
  }

  // ---------- l’écoute en direct ----------
  const ecoutes = [];
  function notifie(L) {
    const s = JSON.stringify(L.val === undefined ? null : L.val);
    if (L.last === s) return;
    L.last = s;
    try {
      L.f(clone(L.val === undefined ? null : L.val));
    } catch (e) {}
  }
  function ferme(L) {
    clearTimeout(L.tm);
    if (L.es) {
      const es = L.es;
      L.es = null;
      try {
        es.close();
      } catch (e) {}
    }
  }
  function replanifie(L) {
    if (L.fin) return;
    clearTimeout(L.tm);
    L.tm = setTimeout(() => ouvrir(L), L.d);
    L.d = Math.min(30000, L.d * 2);
  }
  function recu(L, ev, patch) {
    if (L.fin) return;
    let d;
    try {
      d = JSON.parse(ev.data);
    } catch (e) {
      return;
    }
    if (!d || typeof d !== 'object') return;
    const rel = segs(d.path);
    if (patch) {
      if (d.data && typeof d.data === 'object')
        Object.keys(d.data).forEach(k => (L.val = pose(L.val, rel.concat(k.split('/')), d.data[k])));
    } else L.val = pose(L.val, rel, d.data);
    L.d = 2000;
    cacheSet(L.cle, L.val);
    if (etat !== 'ok') ok();
    notifie(L);
  }
  // (crew céleste) prévient une fois celui qui écoute que les règles lui refusent ce chemin (`ecouter(chemin, f, refus)`)
  function refuse(L) {
    if (!L.refus || L.fin) return;
    try {
      L.refus();
    } catch (e) {}
  }
  function ouvrir(L) {
    if (L.fin || L.es || L.ouvre) return;
    L.ouvre = true;
    pret().then(
      () => {
        L.ouvre = false;
        if (L.fin || L.es) return;
        let es;
        try {
          es = new EventSource(url(L.chemin.join('/')));
        } catch (e) {
          return replanifie(L);
        }
        L.es = es;
        es.addEventListener('put', ev => recu(L, ev, false));
        es.addEventListener('patch', ev => recu(L, ev, true));
        es.addEventListener('cancel', () => {
          if (L.es !== es) return;
          ferme(L);
          refuse(L); // (crew céleste) les règles ne nous laissent plus lire ce chemin (île fermée aux invités, plus membre)
          replanifie(L);
        });
        es.addEventListener('auth_revoked', () => {
          if (L.es !== es) return;
          ferme(L);
          tok = '';
          exp = 0;
          ouvrir(L);
        });
        es.onerror = () => {
          if (L.es !== es) return;
          ferme(L);
          sonde()
            .then(() => {
              // (crew céleste) le réseau est là : un flux refusé dès l'ouverture (règles) ne se voit que par une lecture simple
              if (L.refus && !L.fin)
                req('GET', L.chemin.join('/')).catch(e => {
                  if (e && (e.statut === 401 || e.statut === 403)) refuse(L);
                });
            })
            .catch(hors);
          replanifie(L);
        };
      },
      e => {
        L.ouvre = false;
        if (e.reseau) hors();
        replanifie(L);
      }
    );
  }

  // ---------- l’API ----------
  N.surEtat = f => {
    ecout.push(f);
    return () => {
      const i = ecout.indexOf(f);
      if (i >= 0) ecout.splice(i, 1);
    };
  };
  N.pret = pret;
  N.lire = async p => {
    const k = norm(p);
    if (!N.actif) throw erreur('Le serveur n’est pas branché', false);
    if (etat === 'hors') {
      const c = depuisCache(k);
      if (c !== undefined) {
        planEssai();
        return c;
      }
    }
    try {
      const v = await req('GET', p);
      cacheSet(k, v);
      return v === undefined ? null : v;
    } catch (e) {
      if (e.reseau) {
        const c = depuisCache(k);
        if (c !== undefined) return c;
      }
      throw e;
    }
  };
  N.ecrire = (p, v) => op('PUT', p, v);
  N.maj = (p, o) => op('PATCH', p, o);
  N.effacer = p => op('DELETE', p);
  N.ajouter = async (p, v) => {
    const j = await op('POST', p, v);
    return j && j.file ? j : j && j.name;
  };
  N.ecouter = (p, f, refus) => {
    if (!N.actif || typeof f !== 'function') return () => {};
    const k = norm(p),
      L = {
        chemin: segs(p),
        cle: k,
        f,
        es: null,
        tm: 0,
        d: 2000,
        fin: false,
        ouvre: false,
        val: null,
        last: undefined,
        refus: typeof refus === 'function' ? refus : null
      };
    const c = depuisCache(k);
    if (c !== undefined) {
      L.val = c;
      Promise.resolve().then(() => {
        if (!L.fin) notifie(L);
      });
    }
    ecoutes.push(L);
    ouvrir(L);
    return () => {
      L.fin = true;
      ferme(L);
      const i = ecoutes.indexOf(L);
      if (i >= 0) ecoutes.splice(i, 1);
    };
  };

  if (N.actif) {
    W.addEventListener('online', () => essai());
    W.addEventListener('focus', () => {
      if (etat === 'hors') essai();
    });
    setInterval(() => {
      if (etat === 'hors') essai();
    }, 15000);
    if (file.length) setTimeout(essai, 1500);
  }
  return N;
})();
