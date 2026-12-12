// (le livre, lot 1 « la vie du village ») les captures du lot, avec le vrai three.js r128 et l'interface, à la taille d'un téléphone (844 × 390, ×2)
//   ./mktest.sh puis THREE_R128=<three.min.js> node tests/vieshot.js [fiche,visages,detail,boude,fete,fetejour,cuisine]   → shots/vie-<vue>.png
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
  const noms = (process.argv[2] || 'fiche,visages,detail,boude,fete').split(',');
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
    const f = 'shots/vie-' + n + '.png';
    await p.screenshot(clip ? { path: f, clip } : { path: f });
    console.log(n, f);
    return f;
  };
  // le villageois des portraits : un habitant qui a un métier et peut marcher
  const QUI = `(() => { const g = __g(); return g.PAY.pnj.find(N => N.P && N.P.q === 'h' && !N.fixe && N.P.j === 'forgeron') || g.PAY.pnj.find(N => N.P && N.P.q === 'h' && !N.fixe); })()`;
  // celui qui boude sur la photo : un habitant sans métier (près d'un habitant qui travaille, on l'aide, et il pardonne en 12 secondes)
  const QUIB = `__g().PAY.pnj.find(N => N.P && N.P.q === 'h' && !N.fixe && N.P.j === 'libre')`;
  for (const n of noms) {
    const t0 = Date.now();
    if (n === 'fiche') {
      await p.evaluate(q => {
        const g = __g(),
          N = eval(q);
        g.vieFicheFermer();
        // il te connaît un peu : deux plats offerts, quelques bonjours
        const m = g.vieMem(N.P);
        m.vu = Date.now() - 3 * 864e5;
        g.vieS().pl[N.P.g[0]] = 2;
        g.vieOffrir(N.P, N.P.g[0]);
        __devant(N, 3.4, 0.5, 'jour');
      }, QUI);
      await img(25);
      await shot('pres');
      await p.evaluate(q => __g().vieFiche(eval(q).P), QUI);
      await img(4);
      await shot('fiche');
      await p.evaluate(q => __g().vieFiche(eval(q).P, 'aime'), QUI);
      await img(3);
      await shot('fiche-aime');
      await p.evaluate(q => __g().vieFiche(eval(q).P, 'toi'), QUI);
      await img(3);
      await shot('fiche-toi');
      await p.evaluate(() => __g().vieFicheFermer());
    } else if (n === 'visages') {
      await p.evaluate(q => __devant(eval(q), 9, 0.5, 'jour'), QUI);
      const F = [];
      for (const [k, v] of [
        ['content', 86],
        ['normal', 50],
        ['grognon', 18]
      ]) {
        await p.evaluate(v => __hum(v), v);
        await img(6);
        F.push([k, v, await shot('visage-' + k, { x: 0, y: 0, width: 422, height: 110 })]);
      }
      // les trois, l'un sous l'autre, sur une seule image
      const p2 = await (
        await b.newContext({ viewport: { width: 844, height: 3 * 264 }, deviceScaleFactor: 1 })
      ).newPage();
      await p2.setContent(
        '<body style="margin:0;background:#1a1626;font:600 24px system-ui;color:#efe4d0">' +
          F.map(
            ([k, v, f]) =>
              `<div style="height:44px;line-height:44px;padding-left:14px">Humeur ${v} / 100 : ${k}</div><img style="display:block;width:844px;height:220px" src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`
          ).join('') +
          '</body>'
      );
      await p2.screenshot({ path: 'shots/vie-visages.png' });
      await p2.close();
      console.log('visages shots/vie-visages.png');
      await p.evaluate(() => __hum(58));
    } else if (n === 'detail') {
      await p.evaluate(q => {
        const g = __g();
        __devant(eval(q), 9, 0.5, 'jour');
        g.vieS().dev = 0; // (sans coup de pouce DEV : l'humeur vraie de l'île d'essai)
        g.vieS().ev.length = 0;
        g.vieEv('plat', 2);
        g.vieEv('coup');
        g.VV.hu = null;
        g.vieEncartTick();
        g.vieHumeurOuvrir();
      }, QUI);
      await img(4);
      await shot('detail');
      for (const k of ['monte', 'baisse', 'effets', 'fete']) {
        const okk = await p.evaluate(k => {
          const g = __g(),
            D = g.vieHumeurDesc ? null : null;
          try {
            g.PORTAILMENU.aller(document.getElementById('vieV'), k);
            return true;
          } catch (e) {
            return String(e);
          }
        }, k);
        await img(3);
        await shot('detail-' + k);
      }
      await p.evaluate(() => __g().vieFicheFermer());
    } else if (n === 'cuisine') {
      await p.evaluate(() => __g().batOuvrir('taverne', 'plats'));
      await img(4);
      await shot('cuisine');
      await p.evaluate(() => __g().batFermer && __g().batFermer());
      await p.evaluate(() => {
        for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      });
    } else if (n === 'boude') {
      const r = await p.evaluate(q => {
        const g = __g(),
          N = eval(q);
        g.vieFicheFermer();
        __devant(N, 2.4, 0, 'jour');
        N.vcoupT = 0;
        g.vieCoup(N, {});
        N.vf = 0; // (pour la photo : il reste là)
        return { boude: g.vieBoude(N.P), nom: N.P.n };
      }, QUIB);
      await img(30);
      await shot('boude');
      await p.evaluate(q => __g().vieFiche(eval(q).P), QUIB);
      await img(4);
      await shot('boude-fiche');
      await p.evaluate(q => __g().vieFiche(eval(q).P, 'pardon'), QUIB);
      await img(3);
      await shot('boude-pardon');
      await p.evaluate(() => {
        __g().vieFicheFermer();
        __g().vieDev('vie:paix');
      });
      console.log('boude', JSON.stringify(r));
    } else if (n === 'fete' || n === 'fetejour') {
      const nuit = n === 'fete';
      const r = await p.evaluate(nuit => {
        const g = __g();
        g.vieFicheFermer();
        delete g.vieS().f;
        __hum(95);
        g.VV.t = 0;
        g.vieTick(0.5, performance.now() + 1000);
        const L = g.vieFeteLieu(),
          y = g.hAt(L.x, L.z);
        __vue(
          L.x + 9,
          y + 7.5,
          L.z + 33,
          Math.atan2(9, 33),
          -0.2,
          nuit ? 'nuit' : 'doree',
          nuit ? { fee: 1 } : { az: 1.2 }
        );
        return { on: g.vieFeteOn(), lieu: L.nom, th: g.vieFete().th };
      }, nuit);
      await img(8);
      // (pour la photo : les danseurs sont déjà dans la ronde)
      await p.evaluate(() => {
        const g = __g();
        g.VV.t = 0;
        g.vieTick(0.5, performance.now() + 2000);
        for (const N of g.PAY.pnj) if (N.fd !== undefined) N.fdT = -1e6;
      });
      await img(40);
      const r2 = await p.evaluate(() => {
        const g = __g();
        return {
          danseurs: g.PAY.pnj.filter(N => N.fd !== undefined && N.fdF).length,
          nuit: g.RN.A && g.RN.A.nuit,
          feux: g.VFE.feux || 0,
          musique: g.MUSIQUE.etat().voulu
        };
      });
      await shot(n);
      console.log(n, JSON.stringify(r), JSON.stringify(r2));
      if (nuit) {
        // la nuit : un garde qui te voit frapper siffle et te suit
        const gd = await p.evaluate(() => {
          const g = __g(),
            G = g.PAY.pnj.find(N => N.P && (N.P.j === 'garde' || N.P.j === 'veille')),
            N = g.PAY.pnj.find(N => N.P && N.P.q === 'h' && N !== G);
          if (!G || !N) return null;
          N.x = G.x + 6;
          N.z = G.z;
          N.g.visible = G.g.visible = true;
          N.vcoupT = 0;
          g.vieCoup(N, {});
          const now = performance.now(),
            r = { nuit: g.rnVieNuit(), siffle: G.vsiffle > now, suit: G.vsuit > now };
          g.vieDev('vie:paix');
          return r;
        });
        console.log('garde', JSON.stringify(gd));
        // de près, dans la ronde
        await p.evaluate(() => {
          const g = __g(),
            L = g.vieFeteLieu(),
            y = g.hAt(L.x, L.z);
          __vue(L.x + 3, y + 2.6, L.z + 17, Math.atan2(3, 17), -0.02, 'nuit', { fee: 1 });
        });
        await img(25);
        await shot('fete-pres');
      }
      await p.evaluate(() => {
        __g().vieFeteFin();
        __hum(58);
      });
    } else throw new Error('vue inconnue : ' + n);
    console.log('  ' + n + ' : ' + Math.round((Date.now() - t0) / 1000) + ' s');
  }
  console.log('erreurs', JSON.stringify(errs));
  await b.close();
})();
