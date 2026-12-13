// (le livre, lot 5 « les expéditions ») les captures du lot, avec le vrai three.js r128 et l'interface, à la taille d'un téléphone (844 × 390, ×2)
//   ./mktest.sh puis THREE_R128=<three.min.js> node tests/expeshot.js [port,pages,vol,retour]   → shots/expe-<vue>.png
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..'),
  TY = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.glb': 'model/gltf-binary',
    '.jpg': 'image/jpeg',
    '.png': 'image/png'
  };
(async () => {
  const noms = (process.argv[2] || 'port,pages,vol,retour').split(',');
  let page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  const lite = '<script>' + fs.readFileSync(path.join(RACINE, 'atelier/gfx/three-lite.js'), 'utf8') + '</script>';
  if (!page.includes(lite)) throw new Error('three-lite introuvable dans test3d.html');
  page = page.replace(lite, '<script src="/three.min.js"></script>');
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  fs.mkdirSync('shots', { recursive: true });
  const ctx = await b.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true
  });
  const p = await ctx.newPage(),
    errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 300)));
  p.on('console', m => {
    if (m.type() === 'error' && !/favicon|net::ERR|Failed to load resource/.test(m.text()))
      errs.push(m.text().slice(0, 300));
  });
  await p.route('http://jv.test/**', r => {
    const u = new URL(r.request().url()).pathname;
    if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
    if (u === '/three.min.js')
      return r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(process.env.THREE_R128) });
    const f = path.join(RACINE, decodeURIComponent(u));
    if (!f.startsWith(RACINE) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({
      status: 200,
      contentType: TY[path.extname(f)] || 'application/octet-stream',
      body: fs.readFileSync(f)
    });
  });
  await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
  const S = { shards: 300, lv: {}, hwAll: 1, dev: false, devOk: true, gold: 1240 };
  await p.addInitScript(
    ([init]) => {
      if (!localStorage.getItem('ile5-nom')) {
        localStorage.setItem('ile5-nom', 'Fred');
        for (const [k, v] of Object.entries(init))
          localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        localStorage.setItem('ile5-rendu', JSON.stringify({ r: 1 }));
      }
      window.__nuage = false;
      window.__nosel = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = true;
      window.__nocompteur = true;
      window.__novisiteur = true;
      window.__packsURL = '/packs/';
    },
    [
      {
        'ile5-save': S,
        'ile5-essais': [
          { id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1 · au maximum', cree: Date.now() }
        ],
        'ile5-actif': 'e1',
        'ile5-slot/vraie/ile5-save': S,
        'ile5-apres': { max: 1 }
      }
    ]
  );
  await p.goto('http://jv.test/jeu.html');
  await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
  await p.evaluate(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  await p.waitForFunction(() => __g().PKS.on && __g().PKS.foret, null, { timeout: 180000 });
  await p.evaluate(() => {
    const g = __g();
    for (let q = 0; q < g.EAU.W.length; q++) if (g.EAU.W[q] > 0 && g.HTT[q] + g.EAU.W[q] > 0.5) g.EAU.W[q] = 0;
    g.EAU.ch = true;
    g.save.dev = false;
    // pose l'humeur du village (le coup de pouce DEV)
    window.__hum = v => {
      const s = g.vieS();
      s.dev = v <= 0 ? -300 : v >= 100 ? 300 : 0;
      for (let i = 0; i < 8 && v > 0 && v < 100; i++) {
        g.VV.hu = null;
        s.dev += v - g.vieHumeurCalc().v;
      }
      g.VV.hu = null;
      g.vieEncartTick();
      return g.vieHumeurCalc().v;
    };
    // la caméra tenue en place : à D m devant le villageois N, à hauteur d'yeux
    window.__devant = (N, D, da, moment, ph) => {
      clearInterval(window.__camI);
      const a = (N.ry || 0) + (da || 0),
        pose = () => {
          const x = N.x + Math.sin(a) * D,
            z = N.z + Math.cos(a) * D;
          g.LB.x = x;
          g.LB.z = z;
          g.LB.y = g.hAt(x, z);
          g.LB.vy = 0;
          g.LB.yaw = Math.atan2(x - N.x, z - N.z);
          g.LB.pitch = -0.06;
          N.wait = 30;
          N.tx = N.x;
          N.tz = N.z;
          N.path = null;
        };
      pose();
      window.__camI = setInterval(pose, 16);
      g.RN.photo = Object.assign({ m: moment || 'jour', mod: 1, az: g.LB.yaw + 2.2 }, ph);
    };
    window.__vue = (x, y, z, yaw, pitch, moment, ph) => {
      clearInterval(window.__camI);
      const pose = () => {
        g.LB.x = x;
        g.LB.z = z;
        g.LB.y = y - g.LB.eye;
        g.LB.vy = 0;
        g.LB.yaw = yaw;
        g.LB.pitch = pitch;
      };
      pose();
      window.__camI = setInterval(pose, 16);
      g.RN.photo = Object.assign({ m: moment || 'jour', mod: 1 }, ph);
    };
    g.vieDev('vie:paix');
    __hum(58);
  });
  const img = async n => {
    const f0 = await p.evaluate(() => window.__lframes || 0);
    await p
      .waitForFunction(([f0, n]) => (window.__lframes || 0) > f0 + n, [f0, n], { timeout: 400000 })
      .catch(() => {});
  };
  const shot = async (n, clip) => {
    const f = 'shots/expe-' + n + '.png';
    await p.screenshot(clip ? { path: f, clip } : { path: f });
    console.log(n, f);
    return f;
  };
  // regarder le point (x, z) de D mètres, sous l'angle a, la caméra à `haut` m du sol
  await p.evaluate(() => {
    const g = __g();
    window.__regarde = (x, z, D, a, haut, pitch, moment) => {
      const cx = x + Math.sin(a) * D,
        cz = z + Math.cos(a) * D;
      __vue(
        cx,
        g.hAt(cx, cz) + (haut || 1.7),
        cz,
        Math.atan2(cx - x, cz - z),
        pitch === undefined ? -0.08 : pitch,
        moment || 'jour'
      );
    };
    window.__attente = ms => new Promise(r => setTimeout(r, ms));
    // devant le panneau d'une place : à D mètres, un peu de côté
    window.__panneau = (id, D, da, haut, pitch, moment) => {
      const G = g.LM.sites[id],
        S = G.S;
      __regarde(G.pan.x, G.pan.z, D, (S.ry || 0) + (S.cercle ? Math.PI : 0) + (da || 0), haut, pitch, moment);
    };
    g.save.gold = 6240;
    g.matGagner({ az: 420, mb: 2600 });
  });
  await p.waitForFunction(() => __g().l3On() && Object.keys(__g().LM.sites).length >= 32, null, { timeout: 120000 });
  // les arbres des packs se retirent des clairières (un nouveau semis) : on attend qu'il soit posé
  await img(30);
  await p
    .waitForFunction(() => __g().PKS.sig === __g().pksSig() && !__g().PKS.refaire, null, { timeout: 180000 })
    .catch(() => {});
  await img(30);
  // le Port bâti au niveau 6 (tous les îlots, la grue, le phare, le drapeau), Zéphyr arrivé
  await p.evaluate(() => {
    const g = __g();
    g.save.dev = true;
    g.l5Dev('l5:bati');
    g.save.dev = false;
    g.L5.sale = 1;
    // regarder le point local (lx, lz) du Port de D mètres, sous l'angle da (0 : du côté du village)
    window.__port = (lx, lz, D, da, haut, pitch, moment) => {
      const S = g.l3Site('port'),
        w = g.lmMonde(S, lx, lz);
      __regarde(w[0], w[1], D, (S.ry || 0) + (da || 0), haut, pitch, moment);
    };
    // la caméra en (cx, cy, cz) tournée vers le bateau
    window.__versBateau = (cx, cy, cz) => {
      const B = g.l5Bateau(0).p;
      __vue(cx, cy, cz, Math.atan2(cx - B[0], cz - B[2]), Math.atan2(B[1] - cy, Math.hypot(B[0] - cx, B[2] - cz)), 'jour');
    };
  });
  await p.waitForFunction(() => !!__g().L5M.q && !!__g().L5M.port, null, { timeout: 60000 });
  await img(20);
  for (const n of noms) {
    const t0 = Date.now();
    if (n === 'port') {
      for (const [nom, a] of [
        ['port', [0, -12, 34, 0.45, 7, -0.14]],
        ['quai', [0, -24, 30, 1.45, 5, -0.08]],
        ['nuit', [0, -12, 34, 0.45, 7, -0.14, 'nuit']]
      ]) {
        await p.evaluate(a => __port(...a), a);
        await img(40);
        await shot(nom);
      }
    } else if (n === 'pages') {
      await p.evaluate(() => {
        __port(0, -12, 34, 0.45, 7, -0.14);
        __g().l5PageOuvrir();
      });
      await img(10);
      await shot('page');
      for (const pg of ['depart', 'ilots']) {
        await p.evaluate(pg => {
          __g().l5PageFermer();
          __g().l5PageOuvrir(pg);
        }, pg);
        await img(10);
        await shot('page-' + pg);
      }
      await p.evaluate(() => __g().l5PageFermer());
    } else if (n === 'vol') {
      // une sortie de 4 heures vers les Récifs du Vent avec Zéphyr : le départ (le bateau à mi-chemin), puis au large près de l'îlot
      await p.evaluate(() => {
        const g = __g();
        g.l5Partir(2, 'vent', 'long');
        const x = g.l5Ex();
        x.dep = Date.now() - 12000;
        const B = g.l5Bateau(0).p,
          D = g.L5M.q.dock;
        __versBateau(B[0] + (D[0] - B[0]) * 0.25 + 10, B[1] + 5, B[2] + (D[2] - B[2]) * 0.25 + 10);
      });
      await img(25);
      await shot('envol');
      await p.evaluate(() => {
        const g = __g(),
          x = g.l5Ex();
        x.dep = Date.now() - 600000;
        const B = g.l5Bateau(0).p,
          D = g.L5M.q.dock;
        let vx = D[0] - B[0],
          vz = D[2] - B[2];
        const n = Math.hypot(vx, vz);
        __versBateau(B[0] + (vx / n) * 30 + (vz / n) * 12, B[1] + 7, B[2] + (vz / n) * 30 - (vx / n) * 12);
      });
      await img(40);
      await shot('large');
    } else if (n === 'retour') {
      // le matin : le bateau est rentré, Zéphyr sur le pont, l'écriteau ; puis la page et le déchargement
      await p.evaluate(() => {
        const g = __g();
        if (!g.l5Ex()) g.l5Partir(2, 'vent', 'nuit');
        g.l5Dev('l5:rentre');
        g.L5.sale = 1;
        const q = g.L5M.q,
          w = g.lmMonde(q.S, -16, q.z1 - 2);
        __versBateau(w[0], q.y0 + g.L5_DECK + 6, w[1]);
        g.RN.photo.m = 'dore';
      });
      await img(40);
      await shot('retour');
      await p.evaluate(() => __g().l5PageOuvrir());
      await img(10);
      await shot('page-butin');
      await p.evaluate(() => {
        __g().l5Decharger();
        __g().l5PageSync(true);
      });
      await img(10);
      await shot('page-decharge');
      await p.evaluate(() => __g().l5PageFermer());
    }
    console.log(n, Math.round((Date.now() - t0) / 1000) + ' s');
  }
  console.log(errs.length ? 'ERREURS : ' + errs.slice(0, 5).join(' | ') : 'aucune erreur');
  await b.close();
})();
