// (le livre, lot 4 « mon perso et ses compagnons ») les captures du lot, avec le vrai three.js r128 et l'interface, à la taille d'un téléphone (844 × 390, ×2)
//   ./mktest.sh puis THREE_R128=<three.min.js> node tests/persoshot.js [galerie,creation,hall,arbre,comps,ile,dev]   → shots/perso-<vue>.png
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
  const noms = (process.argv[2] || 'galerie,creation,hall,arbre,comps,ile,dev').split(',');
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
      window.__nosel = window.__noparole = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = true;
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
    // sous une vitrine 3D l'île est figée (lobby/boucle.js) : on attend juste que la vitrine dessine
    if (await p.evaluate(() => __g().VITRINE.ouverte)) return p.waitForTimeout(900);
    const f0 = await p.evaluate(() => window.__lframes || 0);
    await p
      .waitForFunction(([f0, n]) => (window.__lframes || 0) > f0 + n, [f0, n], { timeout: 400000 })
      .catch(() => {});
  };
  const shot = async (n, clip) => {
    const f = 'shots/perso-' + n + '.png';
    await p.screenshot(clip ? { path: f, clip } : { path: f });
    console.log(n, f);
    return f;
  };
  await p.evaluate(() => {
    const g = __g();
    window.__regarde = (x, z, D, a, haut, pitch, moment, dy) => {
      const cx = x + Math.sin(a) * D,
        cz = z + Math.cos(a) * D;
      __vue(
        cx,
        g.hAt(cx, cz) + (haut || 1.7) + (dy || 0),
        cz,
        Math.atan2(cx - x, cz - z),
        pitch === undefined ? -0.08 : pitch,
        moment || 'jour'
      );
    };
    g.save.gold = 6240;
    g.matGagner({ az: 420, mb: 2600 });
    // un perso déjà bien avancé : créé, niveau 14, maître Gardien, le Paladin trouvé, Roc à ses côtés
    Object.assign(g.l4S().p, { nom: 'Fred', vis: 1, coif: 1, peau: 1, chev: 0, c1: 0, c2: 3, tenue: 'tunique' });
    g.l4Creer();
    window.__base = () => {
      const s = g.l4S();
      s.xp = 0;
      while (g.l4Niv() < 17) s.xp += g.l4XpPour(g.l4Niv());
      s.xp += 90;
      s.arbre = [{ gardien: 6, guerisseur: 3 }, { tireur: 4, illusionniste: 3 }, {}];
      s.pre = 0;
      s.eq = ['terre'];
      g.l4C('terre').am = 40;
      g.l4C('terre').c = 3;
      g.l4C('terre').a = 2;
      g.L4.sale = 1;
    };
    __base();
  });
  await p.waitForFunction(() => __g().l4On() && !!__g().PM.st, null, { timeout: 120000 });
  await img(30);
  await p
    .waitForFunction(() => __g().PKS.sig === __g().pksSig() && !__g().PKS.refaire, null, { timeout: 180000 })
    .catch(() => {});
  await img(20);
  const cadre = async () => {
    // la vitrine tourne : on attend qu'elle ait dessiné
    await p
      .waitForFunction(() => !!document.querySelector('.l4-cadre canvas'), null, { timeout: 20000 })
      .catch(() => {});
    await p.waitForTimeout(700);
  };
  for (const n of noms) {
    const t0 = Date.now();
    if (n === 'galerie') {
      // dix persos côte à côte devant la statue : les visages, les coiffures, les tenues
      await p.evaluate(() => {
        const g = __g(),
          S = g.PM.st,
          L = g.pmStatueLieu(),
          ux = Math.sin(L.ry),
          uz = Math.cos(L.ry),
          T = g.L4_LOOK.tenues,
          G = (window.__gal = new g.PM.root.constructor());
        g.PM.root.add(G);
        for (let r = 0; r < 2; r++)
          for (let i = 0; i < 8; i++) {
            const k = r * 8 + i,
              t = T[k % T.length],
              q = {
                vis: k % 6,
                coif: k % 10,
                peau: k % 6,
                chev: k % 8,
                c1: (k * 3) % 10,
                c2: (k * 3 + 4) % 10,
                coupe: t.coupe,
                pal: t.ami || '',
                titre: k === 4 ? 0xcf9a5c : k === 11 ? 0x3fa9ff : 0
              },
              m = g.mdlOf('l4.perso', q, 'gal' + k, { cast: false }),
              x = S.x + ux * (9 + r * 2.2) - uz * (i - 3.5) * 1.25,
              z = S.z + uz * (9 + r * 2.2) + ux * (i - 3.5) * 1.25;
            m.position.set(x, g.hAt(x, z) + r * 0.5, z);
            m.rotation.y = L.ry + (r ? 0 : Math.PI) + Math.PI;
            m.rotation.y = L.ry + Math.PI;
            G.add(m);
          }
        const cx = S.x + ux * 10,
          cz = S.z + uz * 10;
        window.__galV = (d, dy, pitch, dx) =>
          __vue(cx + ux * d - uz * (dx || 0), g.hAt(cx, cz) + dy, cz + uz * d + ux * (dx || 0), L.ry, pitch, 'jour', {
            az: L.ry + 2.2
          });
        __galV(6.5, 1.9, -0.1);
      });
      await img(40);
      await shot('galerie');
      await p.evaluate(() => __galV(3.3, 1.75, -0.08, -2.6));
      await img(30);
      await shot('galerie-pres');
      await p.evaluate(() => __galV(3.3, 1.75, -0.08, 2.6));
      await img(30);
      await shot('galerie-pres2');
      await p.evaluate(() => {
        window.__gal.parent.remove(window.__gal);
      });
    } else if (n === 'creation') {
      await p.evaluate(() => {
        const g = __g();
        g.l4S().p.cree = 0;
        g.l4CreationOuvrir();
      });
      await cadre();
      await shot('creation');
      for (const og of ['cheveux', 'couleurs', 'tenue']) {
        await p.evaluate(o => {
          const g = __g();
          if (o === 'cheveux') (g.l4Pose('coif', 2), g.l4Pose('chev', 3));
          if (o === 'couleurs') (g.l4Pose('c1', 2), g.l4Pose('c2', 7));
          if (o === 'tenue') g.l4Pose('tenue', 'armure');
          document.querySelector('#l4V button[data-og="' + o + '"]').click();
        }, og);
        await cadre();
        await shot('creation-' + og);
      }
      await p.evaluate(() => {
        const g = __g();
        Object.assign(g.l4S().p, { vis: 1, coif: 1, peau: 1, chev: 0, c1: 0, c2: 3, tenue: 'tunique', cree: 1 });
        g.l4PageFermer();
        g.L4.sale = 1;
      });
    } else if (n === 'hall') {
      await p.evaluate(() => {
        const g = __g(),
          B = g.save.vil.find(b => b.t === 'hall');
        __regarde(B.x, B.z, 46, B.r, 2.2, 0.16);
        g.batOuvrir('hall');
      });
      await img(8);
      await shot('hall');
      await p.evaluate(() => __g().batOuvrir('hall', 'perso'));
      await cadre();
      await shot('hall-perso');
      await p.evaluate(() => {
        __g().l4S().recu.push('a-terre');
        __g().l4Pose('tenue', 'a-terre');
        document.querySelector('#batV button[data-og="tenue"]').click();
      });
      await cadre();
      await shot('hall-tenue');
      await p.evaluate(() => {
        const g = __g();
        g.l4Pose('tenue', 'tunique');
        g.l4S().recu.length = 0;
        g.l4ElAcheter('feu');
        g.l4ElAcheter('eau');
        g.l4ElChoisir('feu');
        g.batOuvrir('elem', 'l4el');
      });
      await img(8);
      await shot('elements');
      await p.evaluate(() => {
        __g().batFermer();
        __g().portailOpen('ile', 'l4');
      });
      await img(8);
      await shot('portail');
      await p.evaluate(() => {
        const g = __g();
        document.querySelectorAll('.veil').forEach(v => (v.hidden = true));
        g.portailOpen('ile');
      });
      await img(8);
      await shot('portail-accueil');
      await p.evaluate(() => document.querySelectorAll('.veil').forEach(v => (v.hidden = true)));
    } else if (n === 'arbre') {
      await p.evaluate(() => {
        __base();
        __g().L4P.br = 'tank';
        __g().batOuvrir('hall', 'arbre12');
      });
      await img(8);
      await shot('arbre');
      await p.evaluate(() => {
        const d = document.querySelector('#batV .l4-arbre');
        d.scrollTop = d.scrollHeight;
        (d.parentElement || d).scrollTop = 9999;
      });
      await img(6);
      await shot('arbre-duos');
      await p.evaluate(() => {
        __g().L4P.br = 'invocateur';
        __g().l4PreChoisir(2);
        __g().batSync();
      });
      await img(6);
      await shot('arbre-invocateur');
      await p.evaluate(() => {
        __g().l4PreChoisir(0);
        __g().batFermer();
      });
    } else if (n === 'comps') {
      await p.evaluate(() => {
        __base();
        __g().batOuvrir('hall', 'comps');
      });
      await img(8);
      await shot('compagnons');
      await p.evaluate(() => {
        __g().batFermer();
        __g().l4FicheOuvrir('terre');
      });
      await img(8);
      await shot('fiche-roc');
      await p.evaluate(() => __g().l4PageOuvrir('terre', 'ami'));
      await img(8);
      await shot('amitie-roc');
      await p.evaluate(() => {
        const g = __g();
        g.l4PageFermer();
        g.l4S().eq = [];
        g.batOuvrir('mine');
      });
      await img(8);
      await shot('mine-boutique');
      await p.evaluate(() => {
        __g().batFermer();
        __base();
      });
    } else if (n === 'ile') {
      // ma statue devant le Hall
      await p.evaluate(() => {
        const g = __g(),
          S = g.PM.st,
          L = g.pmStatueLieu();
        g.l4S().eq = [];
        g.L4.sale = 1;
        __regarde(S.x, S.z, 6.5, L.ry + 0.4, 2.1, 0.06, 'jour');
        g.RN.photo.az = g.LB.yaw + 2.2;
      });
      await img(40);
      await shot('statue');
      // Roc au travail devant la Mine
      await p.evaluate(() => {
        const g = __g(),
          A = g.PM.act.terre,
          P = g.pmPoste('terre');
        const a = Math.atan2(P.x - P.vx, P.z - P.vz) + 0.3,
          cx = P.x + Math.sin(a) * 6,
          cz = P.z + Math.cos(a) * 6,
          py = g.walkAt(P.x, P.z, g.hAt(P.x, P.z) + 60);
        A.x = P.x;
        A.z = P.z;
        A.y = py;
        __vue(cx, Math.max(g.walkAt(cx, cz, py + 2), py - 1) + 1.8, cz, a, -0.06, 'jour');
        window.__noparole = false;
        setTimeout(() => g.pmDire('terre', g.L4_COMP.terre.dit.travail[0], performance.now()), 1500);
      });
      await img(60);
      await shot('roc-mine');
      // Roc part avec moi : il marche à mes côtés et parle
      await p.evaluate(() => {
        const g = __g(),
          B = g.save.vil.find(b => b.t === 'hall'),
          q = g.yaPorte(B),
          a = Math.atan2(q[0] - B.x, q[1] - B.z),
          x = q[0] + Math.sin(a) * 30,
          z = q[1] + Math.cos(a) * 30;
        g.l4S().eq = ['terre'];
        g.PM.next = 1e12;
        g.pmBulleFin && g.pmBulleFin();
        __vue(x, g.hAt(x, z) + 1.7, z, a, -0.04, 'jour');
        setTimeout(() => g.pmDire('terre', g.L4_COMP.terre.dit.suit[1], performance.now()), 2500);
      });
      await img(90);
      await shot('roc-suit');
      // deux compagnons (DEV : les six sans attendre) : ils se chamaillent
      await p.evaluate(() => {
        const g = __g();
        g.vieOptPose('l4tous', 1);
        g.l4S().eq = ['terre', 'vent'];
        g.L4.sale = 1;
        setTimeout(() => g.pmDire('vent', g.L4_COMP.vent.dit.pique[0], performance.now()), 3000);
      });
      await img(110);
      await shot('chamaille');
      await p.evaluate(() => {
        const g = __g();
        g.pmDire('terre', g.L4_COMP.terre.dit.replique[0], performance.now());
      });
      await img(12);
      await shot('chamaille-2');
      await p.evaluate(() => {
        const g = __g();
        g.vieOptPose('l4tous', 0);
        g.l4S().eq = ['terre'];
        window.__noparole = true;
        g.L4.sale = 1;
      });
    } else if (n === 'dev') {
      await p.evaluate(() => {
        const g = __g();
        g.save.dev = true;
        g.ldevDraw();
        const d = document.getElementById('lDevP');
        d.hidden = false;
        const bt = Array.from(d.querySelectorAll('button')).find(x => /lot 4/.test(x.textContent));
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
