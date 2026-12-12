// (le livre, lot 2 « les quêtes ») les captures du lot, avec le vrai three.js r128 et l'interface, à la taille d'un téléphone (844 × 390, ×2)
//   ./mktest.sh puis THREE_R128=<three.min.js> node tests/queteshot.js [habitants,visiteurs,suites,chap1,chap2,dev]   → shots/quete-<vue>.png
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
  const noms = (process.argv[2] || 'habitants,visiteurs,suites,chap1,chap2,dev').split(',');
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
    const f = 'shots/quete-' + n + '.png';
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
    window.__propre = () => {
      const s = g.qtS();
      if (s.c.v) g.qtVisPartir(true);
      s.fx = [];
      s.c.hab = 0;
      g.QQ.panique = g.QQ.gardes = 0;
      if (g.vieFeteOn()) g.vieDev('vie:fete');
      g.qtJournalFermer();
      g.vieFicheFermer();
      g.QM.sale = 1;
    };
    // un visiteur, tout de suite arrivé sur la place
    window.__visiteur = async id => {
      __propre();
      g.QQ.vis = null;
      g.qtVisVenir(id, true);
      for (let i = 0; i < 80 && !(g.QQ.vis && Number.isFinite(g.qtS().c.v.bx)); i++) await __attente(50);
      const A = g.QQ.vis,
        r = g.qtLieu('place', 'vis');
      A.x = r.x + 1;
      A.z = r.z;
      for (let i = 0; i < 60 && g.qtS().c.v.st !== 'attend'; i++) await __attente(50);
      return A;
    };
    g.save.gold = 1240;
    g.matGagner({ az: 120, mb: 80 });
    __hum(58);
  });
  for (const n of noms) {
    const t0 = Date.now();
    if (n === 'habitants') {
      // le « ! » au-dessus de celui qui demande, sa demande, le journal, l'onglet de la carte
      await p.evaluate(async () => {
        const g = __g(),
          s = g.qtS();
        s.h = [];
        g.qtTirage(true);
        const Q = s.h.find(Q => !g.vieN(g.qtPers(Q.d)).fixe) || s.h[0],
          N = g.vieN(g.qtPers(Q.d));
        window.__Q = Q;
        g.vieMem(N.P).vu = Date.now() - 864e5;
        __devant(N, 3.6, 0.4, 'jour');
      });
      await img(25);
      await shot('marque');
      await p.evaluate(() => __g().vieFiche(__g().qtPers(__Q.d)));
      await img(4);
      await shot('demande');
      await p.evaluate(async () => {
        const g = __g();
        g.qtAccepter(__Q);
        for (const Q of g.qtS().h) if (Q !== __Q && g.qtActives().length < 2) g.qtAccepter(Q);
        g.vieFicheFermer();
        await __attente(2600);
        g.qtJournalOuvrir('');
      });
      await img(4);
      await shot('journal');
      await p.evaluate(() => __g().PORTAILMENU.aller(document.getElementById('qtV'), 'habitants'));
      await p.waitForTimeout(500);
      await shot('journal-habitants');
      await p.evaluate(() => {
        const g = __g();
        g.qtJournalFermer();
        g.lobMapOpen();
        [...document.querySelectorAll('#mapOpt button, #mapOpt [role=button]')]
          .find(e => /Quêtes/.test(e.textContent))
          .click();
      });
      await p.waitForTimeout(500);
      await shot('carte');
      await p.evaluate(() => (document.getElementById('mapV').hidden = true));
    } else if (n === 'visiteurs') {
      // le marchand louche : il attend sur la place, son histoire et les deux choix, l'œuf, les gardes
      await p.evaluate(async () => {
        const A = await __visiteur('oeuf');
        __devant(A, 3.8, 0.3, 'jour');
      });
      await img(25);
      await shot('visiteur');
      await p.evaluate(() => __g().qtVisParler());
      await p.waitForTimeout(600);
      await shot('choix');
      await p.evaluate(() => document.querySelector('#qtV button[data-k="a"]').click());
      await p.waitForTimeout(400);
      await shot('choix-suite');
      await p.evaluate(async () => {
        const g = __g();
        g.qtJournalFermer();
        g.QM.sale = 1;
        await __attente(700);
        const f = g.qtS().fx.find(f => f.m === 'oeuf');
        __regarde(f.x, f.z, 3.4, 0.6, 2.3, -0.42);
      });
      await img(25);
      await shot('oeuf');
      await p.evaluate(async () => {
        const g = __g(),
          A = await __visiteur('oeuf');
        g.qtChoisir('b');
        await __attente(2600);
        const G = g.QM.act.g0;
        __devant(G, 5.5, 0.6, 'jour');
      });
      await img(6);
      await shot('gardes');
    } else if (n === 'suites') {
      // d'autres suites qui se voient : la barde et ceux qui l'écoutent, la tente, la bannière, les champignons, l'arbre et les fleurs, l'eau qui brille
      const un = async (id, ch, nom, cadre, attente) => {
        await p.evaluate(
          async ([id, ch, cadre, attente]) => {
            const g = __g(),
              s = g.qtS();
            await __visiteur(id);
            g.qtChoisir(ch);
            for (const f of s.fx) if (f.k === 'arbre') f.t0 = Date.now() - 20 * 3.6e6;
            g.QM.sale = 1;
            await __attente(attente || 900);
            const A = g.QQ.vis,
              f = s.fx.find(f => Number.isFinite(f.x)),
              c = cadre.qui === 'vis' && A ? A : f || g.vieFeteLieu();
            __regarde(
              c.x,
              c.z,
              cadre.D,
              cadre.a === undefined ? Math.atan2(-c.x, -c.z) + 0.5 + (cadre.tour ? Math.PI : 0) : cadre.a,
              cadre.h,
              cadre.p
            );
          },
          [id, ch, cadre, attente]
        );
        await img(25);
        await shot(nom);
      };
      await un('barde', 'a', 'barde', { qui: 'vis', D: 3.6, h: 2.2, p: -0.2 }, 9000);
      await un('famille', 'b', 'tente', { D: 8, h: 3.6, p: -0.28, tour: 1 }, 2500);
      await un('impot', 'a', 'banniere', { D: 11, h: 2.4, p: 0.12 });
      await un('fiole', 'b', 'champis', { D: 10, h: 2 });
      await un('graine', 'a', 'arbre', { D: 12, h: 2.4, p: 0.1 });
      await un('graine', 'b', 'fleurs', { D: 14, h: 4, p: -0.25 });
      await un('fiole', 'a', 'eau', { D: 20, h: 5, p: -0.2 });
      await un('chasse', 'b', 'mascotte', { D: 14, h: 2.6, p: 0 });
      await p.evaluate(() => __propre());
    } else if (n === 'chap1') {
      await p.evaluate(async () => {
        const g = __g();
        __propre();
        g.qtS().h = [];
        g.save.hown.terre = 0;
        g.qtChapLancer(1, true);
        g.QQ.chapNeuf = 0;
        await __attente(900);
        const L = g.qtChapLieu('brasero'),
          A = g.QM.act.gardien;
        window.__ang = Math.atan2(A.x - L.x, A.z - L.z) - 1.2;
        __regarde((L.x + A.x) / 2, (L.z + A.z) / 2, 10, __ang, 2.2, 0.06);
      });
      await img(25);
      await shot('chap1-gardien');
      await p.evaluate(() => __g().qtJournalOuvrir('histoire'));
      await p.waitForTimeout(600);
      await shot('chap1-journal');
      await p.evaluate(async () => {
        const g = __g(),
          C = g.qtChapPorteur();
        g.qtJournalFermer();
        g.qtChapParler('gardien');
        g.QM.sale = 1;
        await __attente(700);
        const q = g.qtChapPts(C, g.qtEtape(C))[0];
        __regarde(q[0], q[1], 5, 0.4, 1.7, -0.1);
      });
      await img(20);
      await shot('chap1-braise');
      await p.evaluate(async () => {
        const g = __g(),
          C = g.qtChapPorteur(),
          L = g.qtChapLieu('brasero');
        g.qtAvance(C);
        g.save.dev = true;
        g.qtChapVerser();
        g.save.dev = false;
        g.qtChapAgir('brasero');
        g.QM.sale = 1;
        await __attente(14000); // la flamme grandit, Roc arrive
        g.qtJournalFermer();
        __regarde(L.x, L.z, 11, __ang, 2.2, 0.1);
      });
      await img(25);
      await shot('chap1-flamme');
      await p.evaluate(() => __g().qtJournalOuvrir('fin'));
      await p.waitForTimeout(600);
      await shot('chap1-fin');
      await p.evaluate(() => __g().qtJournalFermer());
    } else if (n === 'chap2') {
      await p.evaluate(async () => {
        const g = __g();
        __propre();
        g.qtChapLancer(2, true);
        const C = g.qtChapPorteur();
        g.qtAvance(C);
        g.QM.sale = 1;
        await __attente(900);
        const q = g.qtChapPts(C, g.qtEtape(C))[0];
        __regarde(q[0], q[1], 5.5, 0.4, 1.7, -0.08);
      });
      await img(20);
      await shot('chap2-piste');
      await p.evaluate(async () => {
        const g = __g(),
          C = g.qtChapPorteur(),
          t = g.qtChapLieu('taniere'),
          b = g.qtChapLieu('brasero');
        g.qtAvance(C);
        g.QM.sale = 1;
        await __attente(900);
        window.__ang2 = Math.atan2(t.x, t.z) + 0.4;
        __regarde(t.x, t.z, 13, __ang2, 5, -0.22);
      });
      await img(30);
      await shot('chap2-mere');
      await p.evaluate(() => __g().qtJournalOuvrir('histoire'));
      await p.waitForTimeout(600);
      await shot('chap2-journal');
      await p.evaluate(async () => {
        const g = __g(),
          t = g.qtChapLieu('taniere');
        g.qtJournalFermer();
        g.save.dev = true;
        g.qtChapVerser();
        g.save.dev = false;
        g.qtChapAgir('mere');
        await __attente(2600);
        g.qtJournalFermer();
        __regarde(t.x, t.z, 30, __ang2, 3, 0.42);
      });
      await img(3);
      await shot('chap2-envol');
    } else if (n === 'dev') {
      await p.evaluate(() => {
        const g = __g();
        g.qtJournalFermer();
        g.save.dev = true;
        g.ldevDraw();
        const d = document.getElementById('lDevP');
        d.hidden = false;
        const b = [...d.querySelectorAll('button')].find(b => /lot 2/.test(b.textContent));
        if (b) b.scrollIntoView({ block: 'start' });
      });
      await p.waitForTimeout(300);
      await shot('dev');
      await p.evaluate(() => {
        document.getElementById('lDevP').hidden = true;
        __g().save.dev = false;
      });
    } else throw new Error('vue inconnue : ' + n);
    console.log('  ' + n + ' : ' + Math.round((Date.now() - t0) / 1000) + ' s');
  }
  console.log('erreurs', JSON.stringify(errs));
  await b.close();
})();
