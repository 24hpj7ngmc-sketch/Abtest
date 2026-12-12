// (le livre, lot 3 « les bâtiments “Bientôt” ») les captures du lot, avec le vrai three.js r128 et l'interface, à la taille d'un téléphone (844 × 390, ×2)
//   ./mktest.sh puis THREE_R128=<three.min.js> node tests/bientotshot.js [chantiers,pages,moulin,serre,siege,marchand,dev]   → shots/bientot-<vue>.png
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
  const noms = (process.argv[2] || 'chantiers,pages,moulin,serre,siege,marchand,dev').split(',');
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
    const f = 'shots/bientot-' + n + '.png';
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
  for (const n of noms) {
    const t0 = Date.now();
    if (n === 'chantiers') {
      // un grand chantier, un moyen, un petit, la Place des trophées, et l'île vue du ciel
      for (const [id, D, da, haut, pitch] of [
        ['colisee', 21, 0.35, 3.2, 0.06],
        ['marche', 15, -0.3, 2.4, 0.04],
        ['tfeu', 12, -0.55, 2.2, 0.04],
        ['garde3', 9, -0.25, 2, 0.02],
        ['trophees', 15, 0.5, 3, -0.02]
      ]) {
        await p.evaluate(a => __panneau(...a), [id, D, da, haut, pitch]);
        await img(40);
        await shot('chantier-' + id);
      }
      await p.evaluate(() => __panneau('colisee', 26, 0.2, 3, 0.05, 'nuit'));
      await img(40);
      await shot('chantier-nuit');
      await p.evaluate(() => __vue(0, 330, 330, 0, -0.95, 'jour'));
      await img(60);
      await shot('chantiers-ciel');
      await p.evaluate(() => {
        const S = __g().LM.sites.colisee.S;
        __vue(S.x + 30, __g().hAt(S.x, S.z) + 46, S.z + 62, Math.atan2(30, 62), -0.6, 'dore');
      });
      await img(50);
      await shot('chantier-haut');
    } else if (n === 'pages') {
      // la petite page « Bientôt », la boutique de l'Atelier, la carte
      await p.evaluate(() => {
        __panneau('colisee', 20, 0.3, 3, 0.05);
        __g().l3PageOuvrir('colisee');
      });
      await img(20);
      await shot('page-bientot');
      await p.evaluate(() => {
        __g().l3PageFermer();
        __g().l3PageOuvrir('nid');
      });
      await img(10);
      await shot('page-nid');
      await p.evaluate(() => {
        __g().l3PageFermer();
        __g().batOuvrir('atelier');
      });
      await img(10);
      await shot('atelier');
      await p.evaluate(() => __g().batOuvrir('atelier', 'l3'));
      await img(10);
      await shot('atelier-nouveaux');
      await p.evaluate(() => {
        const el = document.querySelector('#batV .l3-nouv');
        let q = el;
        while (q && q.scrollHeight <= q.clientHeight + 4) q = q.parentElement;
        if (q) q.scrollTop = 420;
      });
      await img(6);
      await shot('atelier-nouveaux-2');
      await p.evaluate(() => {
        __g().batFermer();
        const B = __g().save.vil.find(V => V.t === 'mine');
        __g().save.hv.s.mine = 60;
        __g().batOuvrir('mine', '', { B });
      });
      await img(10);
      await shot('mine');
      await p.evaluate(() => {
        __g().batFermer();
        document.getElementById('mapV').hidden = true;
        __g().lobMapOpen();
      });
      await img(20);
      await shot('carte');
      await p.evaluate(() => {
        for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      });
    } else if (n === 'moulin' || n === 'serre') {
      await p.evaluate(k => __panneau(k, 13, 0.3, 2.2, 0.03), n);
      await img(40);
      await shot(n + '-a-batir');
      await p.evaluate(k => __g().l3PageOuvrir(k), n);
      await img(10);
      await shot(n + '-page-batir');
      await p.evaluate(k => {
        const g = __g();
        g.l3PageFermer();
        g.l3B(k).fin = Date.now() + 14 * 60000;
        g.L3.sale = 1;
      }, n);
      await img(40);
      await shot(n + '-en-chantier');
      await p.evaluate(k => {
        const g = __g();
        g.l3Dev('l3:finir');
        g.l3B(k).t -= 5 * 3.6e6;
        g.L3.sale = 1;
        const S = g.LM.sites[k].S;
        __regarde(
          S.x,
          S.z,
          k === 'moulin' ? 24 : 17,
          (S.ry || 0) + 0.45,
          k === 'moulin' ? 4 : 3,
          k === 'moulin' ? 0.1 : 0
        );
      }, n);
      await img(60);
      await shot(n);
      await p.evaluate(k => {
        const S = __g().LM.sites[k].S;
        __regarde(S.x, S.z, k === 'moulin' ? 30 : 20, (S.ry || 0) - 0.5, 5, 0.04, k === 'moulin' ? 'dore' : 'nuit');
      }, n);
      await img(60);
      await shot(n + (n === 'moulin' ? '-soir' : '-nuit'));
      await p.evaluate(k => {
        __g().l3PageOuvrir(k);
      }, n);
      await img(10);
      await shot(n + '-page');
      await p.evaluate(() => __g().l3PageFermer());
    } else if (n === 'siege') {
      await p.evaluate(() => {
        const g = __g();
        g.l3SiegePose('nom', 'Les Écumeurs du ciel');
        g.l3SiegePose('bl', 2);
        g.l3SiegePose('c1', 0);
        g.l3SiegePose('c2', 4);
        g.batOuvrir('maison');
      });
      await img(20);
      await shot('palais');
      await p.evaluate(() => __g().batOuvrir('maison', 'siege'));
      await img(10);
      await shot('siege');
      await p.evaluate(() => {
        const g = __g();
        g.batFermer();
        const b = g.LM.ban[g.LM.ban.length - 1];
        __regarde(b.x, b.z, 13, b.g.rotation.y + 0.25, 4.5, 0.22);
      });
      await img(50);
      await shot('banniere-place');
      await p.evaluate(() => {
        const g = __g(),
          b = g.LM.ban[0];
        __regarde(b.x, b.z, 22, b.g.rotation.y + 0.5, 5, 0.2);
      });
      await img(50);
      await shot('banniere-palais');
      await p.evaluate(() => {
        const g = __g();
        g.l3SiegePose('bl', 7);
        g.l3SiegePose('c1', 1);
        g.l3SiegePose('c2', 5);
        const b = g.LM.ban[g.LM.ban.length - 1];
        __regarde(b.x, b.z, 9, b.g.rotation.y, 6, 0.3);
      });
      await img(50);
      await shot('banniere-autre');
    } else if (n === 'marchand') {
      await p.evaluate(() => __g().batOuvrir('marchand'));
      await img(15);
      await shot('marchand');
      await p.evaluate(() => {
        const g = __g(),
          O = g.l3Offres();
        g.l3Acheter(O[0].id);
        g.l3Dev('l3:jour');
        g.batSync();
      });
      await img(10);
      await shot('marchand-demain');
      await p.evaluate(() => __g().batFermer());
    } else if (n === 'dev') {
      await p.evaluate(() => {
        const g = __g();
        g.save.dev = true;
        g.ldevDraw();
        const d = document.getElementById('lDevP');
        d.hidden = false;
        const bt = Array.from(d.querySelectorAll('button')).find(x => /lot 3/.test(x.textContent));
        if (bt) bt.scrollIntoView({ block: 'start' });
      });
      await img(6);
      await shot('dev');
      await p.evaluate(() => {
        document.getElementById('lDevP').hidden = true;
        __g().save.dev = false;
      });
    }
    console.log(n, Math.round((Date.now() - t0) / 1000) + ' s');
  }
  console.log(errs.length ? 'ERREURS : ' + errs.slice(0, 5).join(' | ') : 'aucune erreur');
  await b.close();
})();
