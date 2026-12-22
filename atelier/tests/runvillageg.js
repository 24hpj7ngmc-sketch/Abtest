// (V21.6) Le village de l'île d'essai au niveau 6, plan G (lobby/planG.js), étape 1 : les bâtiments à leur place, les terrasses en pierre (dallage, muret, ouvertures),
// les places libres nettes, l'outil DEV « Ranger au plan du village » et « Remettre comme avant », le passage du niveau 5 au 6 ; ailleurs, le plan d'avant.
// (V21.7, étape 2) les chemins dessinés (lobby/planG-chemins.js) : les routes, la pente, le sol, les entrées des terrasses, les ponts, les coins à découvrir, la durée du tracé.
// (V21.8, étape 3) les forêts et les clairières (PLANG_FORETS) : des arbres dans chaque forêt, les clairières des hameaux, les chemins et les coins nets, le compte des arbres.
// (V21.9, étape 4) les coins à découvrir (lobby/planG-coins.js) : les décors, la grotte à sa place, le ponton où l'on marche, la découverte (une fois par coin,
// gardée dans save.coinsG), le bandeau, la carte ; ailleurs, rien.
//   ./mktest.sh puis node tests/runvillageg.js   (≈ 10 s)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..'),
  R128 = process.env.R128 === '1',
  SHOT = process.env.SHOT === '1',
  TY = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.glb': 'model/gltf-binary',
    '.jpg': 'image/jpeg',
    '.png': 'image/png'
  };
let rate = 0,
  nb = 0;
const ok = (nom, v, d) => {
  nb++;
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d) : ''));
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const t0 = Date.now();
  let page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  if (R128) {
    const lite = '<script>' + fs.readFileSync(path.join(RACINE, 'atelier/gfx/three-lite.js'), 'utf8') + '</script>';
    if (!page.includes(lite)) throw new Error('three-lite introuvable dans test3d.html');
    page = page.replace(lite, '<script src="/three.min.js"></script>');
  }
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  if (SHOT) fs.mkdirSync('shots', { recursive: true });
  const mk = async (nm, init) => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: SHOT ? 2 : 1,
      hasTouch: true,
      isMobile: true
    });
    const p = await ctx.newPage(),
      errs = [],
      lus = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
    p.on(
      'console',
      m =>
        m.type() === 'error' &&
        !/favicon|net::ERR|Failed to load resource/.test(m.text()) &&
        errs.push(m.text().slice(0, 200))
    );
    await p.route('http://jv.test/**', r => {
      const u = new URL(r.request().url()).pathname;
      if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
      if (u === '/three.min.js')
        return r.fulfill({
          status: 200,
          contentType: 'text/javascript',
          body: fs.readFileSync(process.env.THREE_R128)
        });
      const f = path.join(RACINE, decodeURIComponent(u));
      if (u.startsWith('/packs/')) lus.push(u);
      if (!f.startsWith(RACINE) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({
        status: 200,
        contentType: TY[path.extname(f)] || 'application/octet-stream',
        body: fs.readFileSync(f)
      });
    });
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    await p.addInitScript(
      ([nm, init, kit]) => {
        if (!localStorage.getItem('ile5-nom')) {
          localStorage.setItem('ile5-nom', nm);
          for (const [k, v] of Object.entries(init))
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
        window.__nuage = false;
        window.__nosel = true;
        window.__nohv = true;
        window.__noabs = true;
        window.__nobebes = true;
        window.__nodragon = true;
        window.__packsURL = '/packs/';
        window.__pkKit = kit === 1;
        window.__pkLisse = kit === 2;
      },
      [nm, init, process.env.KIT ? 1 : process.env.LISSE ? 2 : 0]
    );
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 120000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true; // l'écran d'accueil de la page de test (comme les autres tests)
    });
    return { p, errs, lus };
  };
  // ---- une île d'essai « au maximum » à soi (niveau 6)
  const E = await mk('Fred', {
    'ile5-save': { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true },
    'ile5-essais': [
      { id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1 · au maximum', cree: Date.now() }
    ],
    'ile5-actif': 'e1',
    'ile5-slot/vraie/ile5-save': { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true },
    'ile5-apres': { max: 1 }
  });
  const A = E.p;
  await A.waitForFunction(() => __g().PKS.on && __g().PKS.foret, null, { timeout: 120000 });
  const G = (f, a) => A.evaluate(f, a);
  // 1. les bâtiments à leur place du plan G
  const pl = await G(() => {
    const g = __g(),
      faux = [];
    let carr = 0;
    for (const B of g.save.vil) {
      if (!g.CAT[B.t].up || B.o) continue;
      if (B.t === 'carriere') carr++;
      const q = g.planGPlace(B.t);
      if (!q || Math.hypot(q[0] - B.x, q[1] - B.z) > 0.6) faux.push([B.t, B.x, B.z]);
    }
    return { on: g.planGOn(), n: g.save.vil.filter(B => g.CAT[B.t].up).length, faux, carr };
  });
  // (V25.9) planGRonds, la liste dont se sert l'herbe : les mêmes ronds vides que planGVide
  const rv = await G(() => {
    const g = __g();
    let n = 0,
      dif = 0;
    for (let cx = -400; cx <= 400; cx += 32)
      for (let cz = -400; cz <= 400; cz += 32) {
        const L = g.planGRonds(cx, cz, 23.3);
        for (let x = cx - 15.5; x < cx + 16; x += 5)
          for (let z = cz - 15.5; z < cz + 16; z += 5) {
            const a = g.planGVide(x, z, 0.5);
            n += a;
            if (a !== L.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + 0.5)) dif++;
          }
      }
    return { n, dif };
  });
  ok('les ronds vides : planGRonds dit la même chose que planGVide', rv.n > 100 && rv.dif === 0, rv);
  ok(
    'niveau 6 : le plan G, chaque bâtiment à sa place, une seule Carrière',
    pl.on && pl.n >= 13 && !pl.faux.length && pl.carr === 1,
    pl
  );
  // les façades : dans le cœur vers le Hall, loin du cœur vers le chemin qui arrive
  const fa = await G(() => {
    const g = __g(),
      M = g.save.vil.find(B => B.t === 'musee'),
      Ar = g.save.vil.find(B => B.t === 'armes');
    return { musee: M.r, mv: Math.atan2(-135 - M.x, 72 - M.z), ar: Ar.r, av: Math.atan2(0 - Ar.x, 22 - Ar.z) };
  });
  ok(
    'façades : le Musée regarde le Marchand, l’Arsenal regarde le Hall',
    Math.abs(fa.musee - fa.mv) < 0.02 && Math.abs(fa.ar - fa.av) < 0.02,
    fa
  );
  // 2. les terrasses
  const te = await G(() => {
    const g = __g();
    return g.TGS.L.map(T => {
      const a = T.trous.length ? T.trous[0][0] + Math.PI : 0.3,
        x = T.x + Math.sin(a) * (T.R - 1.5),
        z = T.z + Math.cos(a) * (T.R - 1.5),
        xo = T.x + Math.sin(a) * (T.R + 1.5),
        zo = T.z + Math.cos(a) * (T.R + 1.5),
        t = T.trous[0],
        xt = t ? T.x + Math.sin(t[0]) * (T.R + 1.5) : 0,
        zt = t ? T.z + Math.cos(t[0]) * (T.R + 1.5) : 0,
        xi = t ? T.x + Math.sin(t[0]) * (T.R - 1.5) : 0,
        zi = t ? T.z + Math.cos(t[0]) * (T.R - 1.5) : 0;
      // (V22.2) plus de dallage ni de muret : de l'herbe à niveau, on y marche, rien n'arrête, aucun maillage
      return {
        t: T.b.t,
        marche: Math.abs(g.walkAt(x, z, T.h + 0.5) - T.h) < 0.15,
        mur: !g.tgBloque(x, z, xo, zo, T.h + 0.06) && !g.tgBloque(xo, zo, x, z, T.h + 0.06),
        trou: !t || !g.tgBloque(xi, zi, xt, zt, T.h + 0.06),
        rien: !g.TGS.root || g.TGS.root.children.length === 0,
        haut: Math.round(T.h)
      };
    });
  });
  const tk = te.map(o => o.t).sort();
  ok(
    'les terrasses : le Palais, le Camp, le Musée, la Mine et le Sanctuaire (pas le cœur)',
    ['camp', 'maison', 'mine', 'musee', 'sanct'].every(k => tk.includes(k)) &&
      !tk.some(k => ['armes', 'elem', 'marchand', 'taverne', 'mairie', 'atelier', 'hall'].includes(k)),
    tk
  );
  ok(
    'les terrasses sont de l’herbe à niveau (plus de dallage blanc ni de muret) : on y marche, rien n’arrête',
    te.every(o => o.marche && o.mur && o.trou && o.rien),
    te
  );
  // 3. les places libres et la Grand-Place restent nettes : ni arbre, ni rocher
  const vi = await G(() => {
    const g = __g(),
      L = g.PLANG_LIBRES.concat([g.PLANG_PLACE]),
      dans = (x, z) => L.some(p => Math.hypot(x - p[0], z - p[1]) < p[2]);
    let n = 0;
    for (const o of g.PAY.obs) if (dans(o[0], o[1])) n++;
    for (const o of g.PKS.obs || []) if (dans(o[0], o[1])) n++;
    for (const B of g.save.vil) if (dans(B.x, B.z)) n++;
    return n;
  });
  ok('les places libres et la Grand-Place : rien dessus', vi === 0, vi);
  // 4. l'outil DEV : ranger au plan du village, puis remettre comme avant
  const rg = await G(() => {
    const g = __g(),
      M = g.save.vil.find(B => B.t === 'musee'),
      C = g.save.vil.find(B => B.t === 'camp');
    M.x = -250;
    M.z = 180;
    C.x = -150;
    C.z = 220;
    const r = g.planGRanger(true),
      apres = [M.x, M.z, C.x, C.z],
      g0 = !!g.save.vilG0,
      sauve = JSON.parse(localStorage.getItem('ile5-slot/e1/ile5-save') || localStorage.getItem('ile5-save') || '{}')
        .vilG0
        ? 1
        : 0,
      av = g.planGAvant();
    return { ok: r.ok, apres, g0, sauve, av: !!av, retour: [M.x, M.z, C.x, C.z], reste: !!g.save.vilG0 };
  });
  ok(
    'DEV « Ranger au plan du village » : chacun à sa place, les places d’avant gardées ; « Remettre comme avant » les rend',
    rg.ok && rg.apres.join() === '-318,60,-262,-282' && rg.g0 && !rg.reste && rg.retour.join() === '-250,180,-150,220',
    rg
  );
  // 5. le passage du niveau 5 au 6 : tout se range d'un coup
  const pa = await G(() => {
    const g = __g(),
      M = g.save.vil.find(B => B.t === 'musee');
    M.x = -200;
    M.z = 200;
    const r = g.vilEcarte(5, 6);
    return { ok: r.ok, m: [M.x, M.z], g0: !!g.save.vilG0 };
  });
  ok(
    'au passage du niveau 5 au 6 : le village se range au plan G (sans garder d’avant)',
    pa.ok && pa.m.join() === '-318,60' && !pa.g0,
    pa
  );
  // 6. ailleurs : le plan d'avant (une vraie île, ou la grande île à un autre niveau)
  const av = await G(() => {
    const g = __g(),
      a = g.planPlace('musee', 6),
      b = g.planPlace('musee', 5);
    g.setILG(false);
    const c = g.planPlace('musee', 6),
      on = g.planGOn(6);
    g.setILG(true);
    return { a, b, c, on };
  });
  ok(
    'le plan G seulement sur la grande île au niveau 6 (niveau 5 et vraie île : le plan d’avant)',
    av.a[0] === -318 && av.b[0] !== -318 && av.c[0] !== -318 && !av.on,
    av
  );
  // 7. l'arrivée : sur la Grand-Place (le Palais est un hameau à découvrir) ; l'outil DEV « Aller à la maison » mène devant le Palais
  const sp = await G(() => {
    const g = __g();
    g.lobSpawn();
    const a = [Math.round(g.LB.x), Math.round(g.LB.z)];
    g.lobSpawn('maison');
    const P = g.save.vil.find(B => B.t === 'maison');
    return { a, palais: Math.round(Math.hypot(g.LB.x - P.x, g.LB.z - P.z) - g.rOf(P)) };
  });
  ok(
    'on arrive sur la Grand-Place, devant la fontaine (et non dedans : ménage du 09/12) ; « Aller à la maison » : devant le Palais',
    sp.a.join() === '0,91' && sp.palais >= 0 && sp.palais < 6,
    sp
  );
  // 8. (V21.7, étape 2) les chemins dessinés : pavés dans le cœur, sentiers de terre, lacets jusqu'au Sanctuaire
  const ch = await G(() => {
    const g = __g(),
      R = g.ROADS,
      t0 = performance.now();
    g.PGC.cle = '';
    g.terraPlan();
    g.terrDraw();
    g.vilGround();
    const ms = Math.round(performance.now() - t0),
      N = R.nodes,
      nom = i => (N[i].gate ? 'porte' : N[i].place ? 'place' : N[i].b ? N[i].b.t : '?'),
      routes = R.paths.map(P => [nom(P.i), nom(P.j), P.s]),
      pentes = [],
      ecarts = [],
      entrees = [],
      coins = [];
    for (const P of R.paths) {
      let pm = 0,
        em = 0;
      for (let k = 1; k < P.pts.length; k++) {
        if (P.ponts.some(q => k >= q[0] && k <= q[1])) continue;
        const ds = Math.hypot(P.pts[k][0] - P.pts[k - 1][0], P.pts[k][1] - P.pts[k - 1][1]) || 1;
        pm = Math.max(pm, Math.abs(P.h[k] - P.h[k - 1]) / ds);
        em = Math.max(em, Math.abs(g.hAt(P.pts[k][0], P.pts[k][1]) - P.h[k]));
      }
      pentes.push(Math.round(pm * 100) / 100);
      ecarts.push(Math.round(em * 10) / 10);
      for (const [i, p, q] of [
        [P.i, P.pts[0], P.pts[1]],
        [P.j, P.pts[P.pts.length - 1], P.pts[P.pts.length - 2]]
      ]) {
        const T = N[i].b && g.tgDe(N[i].b);
        if (!T) continue;
        // on entre sur la terrasse par le chemin : de 2,5 m dehors à 2 m dedans, sans muret ni marche trop haute (le carreau de la Mine : une marche de 0,9 m)
        const ux = (p[0] - T.x) / T.R,
          uz = (p[1] - T.z) / T.R,
          xo = T.x + ux * (T.R + 2.5),
          zo = T.z + uz * (T.R + 2.5),
          xi = T.x + ux * (T.R - 2),
          zi = T.z + uz * (T.R - 2),
          yo = g.walkAt(xo, zo, T.h + 0.5),
          yi = g.walkAt(xi, zi, yo + 0.5);
        entrees.push({
          t: T.b.t,
          ok: !g.tgBloque(xo, zo, xi, zi, yo) && Math.abs(yo - T.h) < 0.6 && yi >= T.h - 0.05 && yi - yo < 1.2,
          d: [
            Math.round(xo),
            Math.round(zo),
            +(yo - T.h).toFixed(2),
            +(yi - T.h).toFixed(2),
            g.tgBloque(xo, zo, xi, zi, yo)
          ]
        });
      }
      for (const c of g.PLANG_COINS) if (P.pts.some(p => Math.hypot(p[0] - c[1], p[1] - c[2]) < 40)) coins.push(c[0]);
    }
    // les ponts : on marche sur le tablier, au-dessus de la rivière
    const ponts = g.PGS.L.map(Q => {
      const x = Q.ax + Q.ux * Q.Lb * 0.5,
        z = Q.az + Q.uz * Q.Lb * 0.5,
        y = g.walkAt(x, z, Q.hDe(0.5) + 0.5);
      return Math.round((y - g.hAt(x, z)) * 10) / 10;
    });
    return {
      ms,
      routes,
      pentes,
      ecarts,
      entrees,
      coins,
      ponts,
      droit: R.edges.some(e => e.trail && e.p === undefined)
    };
  });
  const rk = ch.routes.map(r => r.slice(0, 2).sort().join('-'));
  ok(
    'les chemins du plan G : pavés dans le cœur, sentiers vers les hameaux, le Musée, la Mine et la Carrière, les lacets jusqu’au Sanctuaire',
    [
      'camp-armes',
      'elem-maison',
      'marchand-musee',
      'mine-taverne',
      'carriere-mine',
      'place-sanct',
      'hall-porte',
      'marchand-place'
    ].every(k => rk.includes(k.split('-').sort().join('-'))) &&
      ch.routes.some(r => r[2] === 2) &&
      !ch.droit,
    { routes: ch.routes, droit: ch.droit }
  );
  ok(
    'la pente des chemins : 16 % au plus (hors ponts)',
    ch.pentes.every(p => p <= 0.16),
    ch.pentes
  );
  ok(
    'le sol suit le chemin (moins de 1 m d’écart)',
    ch.ecarts.every(e => e < 1),
    ch.ecarts
  );
  ok(
    'on entre de plain-pied sur chaque terrasse par son chemin',
    ch.entrees.length >= 5 && ch.entrees.every(o => o.ok),
    ch.entrees
  );
  ok(
    'des ponts de bois : on y marche au-dessus de l’eau',
    ch.ponts.length >= 1 && ch.ponts.every(d => d >= 0.6),
    ch.ponts
  );
  ok('aucun chemin ne mène aux coins à découvrir', !ch.coins.length, ch.coins);
  ok('le tracé est rapide (recherche de chemin comprise)', ch.ms < 1500, ch.ms);
  const ail = await G(() => {
    const g = __g();
    g.setILG(false);
    g.terraPlan();
    const n = g.ROADS.paths.length,
      e = g.ROADS.edges.length,
      p = g.PGS.L.length,
      f = g.pgForetCentres().length + (g.pgForetDans(0, -330) ? 1 : 0);
    g.setILG(true);
    g.terraPlan();
    return { n, e, p, f };
  });
  ok(
    'ailleurs, les chemins d’avant (pas de chemin dessiné, pas de pont) et pas de forêt du plan G',
    ail.n === 0 && ail.e > 0 && ail.p === 0 && ail.f === 0,
    ail
  );
  // 9. (V21.8, étape 3) les forêts et les clairières
  const fo = await G(() => {
    const g = __g(),
      O = g.PKS.obs || [],
      F = g.PLANG_FORETS,
      dans = F.map(
        f =>
          O.filter(o => {
            const d = Math.hypot(o[0] - f[0], o[1] - f[1]);
            return d < f[2] && d > f[3];
          }).length
      ),
      clair = F.filter(f => f[3]).map(f => O.filter(o => Math.hypot(o[0] - f[0], o[1] - f[1]) < f[3] - 8).length),
      coins = g.PLANG_COINS.filter(c =>
        [0, 1, 2, 3].some(k => g.pgForetDans(c[1] + 20 * Math.cos(k * 1.57), c[2] + 20 * Math.sin(k * 1.57), 6))
      ).map(c => c[0]),
      // les chemins dessinés : rien à moins de 1,5 m du bord
      L = g.ROADS.paths;
    let surChemin = 0;
    for (const o of O) {
      if (!g.pgForetDans(o[0], o[1])) continue;
      for (const P of L) {
        const w = g.PG_LARG[P.s] || 2;
        if (P.pts.some(q => Math.hypot(q[0] - o[0], q[1] - o[1]) < w / 2 + 1.5)) {
          surChemin++;
          break;
        }
      }
    }
    return {
      dans,
      clair,
      coins,
      surChemin,
      arbres: g.PKS.info.arbres,
      bosquets: g.PKS.info.bosquets,
      essai: O.filter(o => Math.hypot(o[0] - g.PKS.zone[0], o[1] - g.PKS.zone[1]) < g.PKS.zone[2]).length
    };
  });
  ok(
    'des arbres dans chaque forêt du plan G (nord, est, ouest, autour du Palais et du Camp)',
    fo.dans.every((n, k) => n >= (k === 1 ? 15 : 40)),
    fo.dans
  ); // (celle de l'est, plus claire)
  ok(
    'les clairières du Palais et du Camp restent ouvertes',
    fo.clair.every(n => n <= 6),
    fo.clair
  );
  ok('les coins à découvrir : les forêts s’arrêtent avant (la nature d’avant y reste)', !fo.coins.length, fo.coins);
  ok('rien sur les chemins dessinés dans les forêts', fo.surChemin === 0, fo.surChemin);
  ok(
    'la forêt de l’essai garde ses arbres ; le compte reste raisonnable pour le téléphone',
    fo.essai >= 220 && fo.arbres <= 1400,
    fo
  ); // (283 avant l'étape 3 ; 229 depuis la V25.4 : l'île au maximum a ses bâtiments des places, sans arbres dessous)
  // 10. (V21.9, étape 4) les coins à découvrir
  const dc = await G(() => {
    const g = __g(),
      K = g.PGK,
      A = K.ancre,
      vide = (x, z) => g.PAY.obs.filter(o => Math.hypot(o[0] - x, o[1] - z) < 4).length;
    return {
      pieces: K.root ? K.root.children.length : 0,
      ancres: Object.keys(A).sort().join(),
      grotte: g.PAY.caveAt ? Math.round(Math.hypot(g.PAY.caveAt[0] + 215, g.PAY.caveAt[1] - 300)) : -1,
      ponton: g.LWALK.filter(W => W.q && W.z1 > 9 && Math.hypot(W.q[0] - 300, W.q[1] - 225) < 40).map(
        W => +W.ya.toFixed(2)
      ),
      arbre: g.PKS.obs.filter(q => q[2] > 1.4 && Math.hypot(q[0] - A.arbre[0], q[1] - A.arbre[1]) < 0.5).length,
      cascade: g.PKS.obs.filter(q => Math.hypot(q[0] - A.cascade[0], q[1] - A.cascade[1]) < 30).length,
      gene: vide(A.ruines[0], A.ruines[1]) + vide(A.nord[0], A.nord[1]) + vide(A.est[0], A.est[1]),
      chemin: g.ROADS.paths.some(P => P.pts.some(p => K.vide.some(v => Math.hypot(p[0] - v[0], p[1] - v[1]) < v[2])))
    };
  });
  ok(
    'les décors des 7 coins : belvédères, ruines, ponton et barque ; la grotte près de son coin ; le grand arbre ; la cascade',
    dc.pieces >= 17 &&
      dc.ancres === 'arbre,cascade,est,grotte,nord,ponton,ruines' &&
      dc.grotte < 34 &&
      dc.arbre === 1 &&
      dc.cascade >= 6,
    dc
  );
  ok(
    'le ponton : on y marche, juste au-dessus de l’eau',
    dc.ponton.length === 1 && dc.ponton[0] > -0.6 && dc.ponton[0] < 1.6,
    dc.ponton
  );
  ok('rien de la nature d’avant sur les décors, aucun chemin dessus', dc.gene === 0 && !dc.chemin, dc);
  // la découverte, par la boucle du jeu : on arrive aux ruines
  const va = (x, z) =>
    G(
      ([x, z]) => {
        const g = __g();
        g.LB.x = x;
        g.LB.z = z;
        g.LB.y = g.hAt(x, z);
      },
      [x, z]
    );
  await G(() => {
    const g = __g();
    delete g.save.coinsG;
    g.lobMapOpen();
  });
  await va(400, -140);
  await A.waitForFunction(() => (__g().save.coinsG || []).includes('ruines'), null, { timeout: 8000 }).catch(() => {});
  // (ménage du 09/12) l'annonce apparaît à l'image suivante, en fondu (0,6 s) : on l'attend plutôt qu'une pause fixe
  await A.waitForFunction(
    () => {
      const b = document.getElementById('pgBand');
      return b && +getComputedStyle(b).opacity > 0.5;
    },
    null,
    { timeout: 4000 }
  ).catch(() => {});
  if (SHOT) await A.screenshot({ path: 'shots/villageg-coin-ruines.png' });
  const d1 = await G(() => {
    const g = __g(),
      b = document.getElementById('pgBand'),
      sv = JSON.parse(localStorage.getItem('ile5-slot/e1/ile5-save') || localStorage.getItem('ile5-save') || '{}');
    return { vus: g.pgVus(), band: b ? b.textContent : '', op: b ? +getComputedStyle(b).opacity : 0, sauve: sv.coinsG };
  });
  ok(
    'en arrivant aux ruines : « Les ruines · Découvert ! » en haut de l’écran, gardé dans la sauvegarde (save.coinsG)',
    d1.vus.join() === 'ruines' &&
      d1.band === 'Les ruinesDécouvert !' &&
      d1.op > 0.5 &&
      (d1.sauve || []).join() === 'ruines',
    d1
  );
  // une seule fois par coin : on s'en va, on revient, plus d'annonce ; un autre coin, une autre annonce
  await G(() => (document.getElementById('pgBand').firstChild.textContent = ''));
  await va(0, 100);
  await A.waitForTimeout(700);
  await va(405, -150);
  await A.waitForTimeout(1200);
  const d2 = await G(() => document.getElementById('pgBand').firstChild.textContent);
  await va(-215, 300);
  await A.waitForFunction(() => (__g().save.coinsG || []).length === 2, null, { timeout: 8000 }).catch(() => {});
  const d3 = await G(() => ({ vus: __g().pgVus(), band: document.getElementById('pgBand').firstChild.textContent }));
  ok(
    'une seule annonce par coin ; un autre coin (la grotte), une autre',
    d2 === '' && d3.vus.join() === 'ruines,grotte' && d3.band === 'La grotte',
    [d2, d3]
  );
  await G(() => __g().lobBig());
  if (SHOT) await A.screenshot({ path: 'shots/villageg-coins-carte.png' });
  const d4 = await G(() => {
    const g = __g(),
      o = { vus: g.pgVus().length, sous: (document.querySelector('#mapOpt .cm-sous') || {}).textContent };
    document.getElementById('mapV').hidden = true;
    g.setILG(false);
    o.ail = g.pgCoinsPlan().pieces.length + (g.planGOn() ? 1 : 0);
    g.setILG(true);
    return o;
  });
  ok(
    'la grande carte : les étoiles et « 2 / 7 coins découverts » ; ailleurs, aucun coin',
    d4.vus === 2 && d4.ail === 0,
    d4
  );
  // (V22.1) la vie du village : la fontaine au milieu de la Grand-Place, des bancs tournés vers elle et le long des avenues, des fleurs et des massifs
  const d6 = await A.evaluate(() => {
    const g = __g(),
      P = g.pgViePlan(),
      [px, pz] = g.PLANG_PLACE,
      f = P.pieces.filter(p => p.m === 'vil.fontaine'),
      bancs = P.pieces.filter(p => p.m === 'set.banc'),
      S = g.pgVieSemis(g.pksRnd(13), (x, z, p) => g.pksLibre(x, z, p, true));
    return {
      fontaine: f.length === 1 && Math.hypot(f[0].x - px, f[0].z - pz) < 0.1,
      bancs: bancs.length,
      surChemin: bancs.filter(b => g.pgVieChemin(b.x, b.z) < 0.5).length,
      dansBat: bancs.filter(b => g.save.vil.some(B => Math.hypot(B.x - b.x, B.z - b.z) < g.rOf(B))).length,
      obs: g.PGV.obs.length,
      vu: !!(g.PGV.root && g.PGV.root.children.length === P.pieces.length),
      fleurs: S.filter(s => !/Tree/.test(s[0])).length,
      arbres: S.filter(s => /Tree/.test(s[0])).length
    };
  });
  ok(
    'la vie du village : une fontaine au milieu de la Grand-Place, des bancs (ni sur un chemin ni dans un bâtiment), des fleurs et des massifs',
    d6.fontaine &&
      d6.bancs >= 8 &&
      !d6.surChemin &&
      !d6.dansBat &&
      d6.obs >= 2 * d6.bancs + 1 &&
      d6.vu &&
      d6.fleurs >= 300 &&
      d6.arbres >= 15,
    d6
  );
  // (V22.0) le relief : des collines de base posées pour l'ancien village (au niveau 5, le village serré, sans chemins), puis l'île passe au 6 :
  // le sol des bâtiments est refait, ni pilotis ni plate-forme sur une terrasse, pas de falaise au bord des chemins, plus de chemin de terre des packs
  const d5 = await A.evaluate(() => {
    const g = __g(),
      P = g.save.vil.map(B => [B.x, B.z]),
      R = [g.ROADS.edges, g.ROADS.nodes, g.ROADS.paths];
    g.save.vil.forEach(B => {
      B.x *= 0.55;
      B.z *= 0.55;
    });
    g.ROADS.edges = [];
    g.ROADS.nodes = [];
    g.ROADS.paths = [];
    g.TH.set(g.pksCollines(5));
    g.save.vil.forEach((B, i) => ([B.x, B.z] = P[i]));
    [g.ROADS.edges, g.ROADS.nodes, g.ROADS.paths] = R;
    g.save.relief = 5;
    delete g.save.reliefR;
    g.packsRelief('grandir');
    const o = { plateformes: [], decales: [], falaises: 0, points: 0, ruban: g.PKS.ruban && g.PKS.ruban.visible };
    for (const B of g.save.vil) {
      const v = g.vilV.get(B.id);
      if (!v || !g.CAT[B.t] || !g.CAT[B.t].up) continue;
      if (v.userData.deck || (g.tgDe(B) && v.userData.sup)) o.plateformes.push(B.t);
      if (Math.abs(g.hAt(B.x, B.z) - B.y) > 0.3) o.decales.push(B.t);
    }
    const H = (x, z) => {
      const q = Math.round((x + g.VH) / g.VC) + Math.round((z + g.VH) / g.VC) * g.VW;
      return [g.HTT[q], g.MH0[q]];
    };
    for (const C of g.ROADS.paths)
      for (let k = 0; k < C.pts.length - 1; k += 3) {
        if (C.ponts.some(q => k >= q[0] - 3 && k <= q[1] + 3)) continue;
        const [ax, az] = C.pts[k],
          [bx, bz] = C.pts[k + 1],
          l = Math.hypot(bx - ax, bz - az) || 1;
        for (const s of [1, -1]) {
          const [h, m] = H(ax - (s * 10 * (bz - az)) / l, az + (s * 10 * (bx - ax)) / l);
          o.points++;
          if (h > Math.max(C.h[k] + 0.55 * 6 + 1.5, m + 1)) o.falaises++;
        }
      }
    return o;
  });
  ok(
    'collines posées pour l’ancien village, puis le niveau 6 : chaque bâtiment sur son sol, aucune plate-forme sur pilotis',
    !d5.plateformes.length && !d5.decales.length,
    d5
  );
  ok(
    'pas de falaise au bord des chemins (10 m à côté : au plus un talus d’herbe), plus de chemin de terre des packs',
    d5.points > 300 && d5.falaises <= d5.points * 0.02 && d5.ruban === false,
    { falaises: d5.falaises, points: d5.points, ruban: d5.ruban }
  );
  ok('aucune erreur dans la page', !E.errs.length, E.errs);
  console.log(rate ? rate + ' raté(s) sur ' + nb : 'tout est bon (' + nb + ')');
  console.log('durée', Math.round((Date.now() - t0) / 1000) + ' s');
  await b.close();
  process.exit(rate ? 1 : 0);
})();
