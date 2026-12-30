// (commande LOBBY_FINAL, lots A à D) les captures, avec le vrai three.js r128 et l'interface, à la taille d'un téléphone (844 × 390, ×2)
//   ./mktest.sh puis THREE_R128=<three.min.js> node tests/finalshot.js [A,B]   → shots/lobby-final/<lot>/<vue>.png (non suivi par git)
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
  const noms = (process.argv[2] || 'A,B').split(',');
  let page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  const lite = '<script>' + fs.readFileSync(path.join(RACINE, 'atelier/gfx/three-lite.js'), 'utf8') + '</script>';
  if (!page.includes(lite)) throw new Error('three-lite introuvable dans test3d.html');
  page = page.replace(lite, '<script src="/three.min.js"></script>');
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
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
  let LOT = 'A';
  const shot = async (n, clip) => {
    const dir = path.join(RACINE, 'atelier/shots/lobby-final', LOT);
    fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, n + '.png');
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
  // ---- l'aide : finir l'étape en cours d'un chapitre (le DEV du lot A)
  await p.evaluate(() => {
    const g = __g();
    g.save.gold = 99999;
    g.matGagner({ az: 5000, mb: 5000 });
    window.__dev = (lot, tire) => {
      g.save.dev = true;
      g.LDEV.lot = lot;
      g.LDEV.sous = '';
      g.ldevDraw();
      const d = document.getElementById('lDevP');
      d.hidden = false;
      void tire;
    };
    window.__devFin = () => {
      document.getElementById('lDevP').hidden = true;
      g.save.dev = false;
    };
    window.__quai = (D, da, haut, pitch, moment) => {
      const q = g.l5Quai();
      __regarde(q.x, q.z, D, Math.atan2(q.x, q.z) + Math.PI + (da || 0), haut, pitch, moment);
    };
  });
  for (const n of noms) {
    const t0 = Date.now();
    LOT = n;
    if (n === 'A') {
      // A1 · sans bateau : le quai attend (« Il manque un bateau… »)
      await p.evaluate(() => {
        const g = __g();
        g.l5Dev('l5:bati');
        g.l5S().nb = 0;
        g.l5S().ex = g.l5S().ex2 = null;
        delete g.l5S().voile;
        g.L5.sale = 1;
      });
      await img(20);
      await p.evaluate(() => __quai(14, 0.5, 3, -0.06));
      await img(40);
      await shot('1-quai-sans-bateau');
      // A2 · chapitre 3 : Zéphyr devant l'épave
      await p.evaluate(() => {
        const g = __g();
        g.laDev('la:ch3');
      });
      await img(30);
      await p.evaluate(() => {
        const g = __g(),
          L = g.qsLieuChap('epave');
        __regarde(L.x, L.z, 13, Math.atan2(-L.x, -L.z), 3.2, -0.08);
      });
      await img(40);
      await shot('2-epave-zephyr');
      // A3 · le chapitre 3 fini : le bateau au quai, voile bleu ciel à l'emblème du vent
      await p.evaluate(() => {
        const g = __g();
        for (let i = 0; i < 8 && !g.qtS().ch.fini[3]; i++) g.laDev('la:chE');
        g.QS.cine3 = performance.now() - 60000;
        g.l5S().ex = g.l5S().ex2 = null;
        g.L5.sale = 1;
      });
      await img(30);
      await p.evaluate(() => __quai(16, 0.7, 4, -0.1));
      await img(40);
      await shot('3-bateau-voile-zephyr');
      // A4 · chapitre 4 : Braise à la Forge ; puis Cœur-de-Braise accrochée au-dessus de l'enclume
      await p.evaluate(() => {
        const g = __g();
        g.l6DevBatir('forge', 4);
        g.laDev('la:ch4');
      });
      await img(40);
      await p.evaluate(() => __panneau('forge', 13, 0.25, 2.6, -0.04));
      await img(40);
      await shot('4-forge-braise');
      await p.evaluate(() => {
        const g = __g();
        for (let i = 0; i < 8 && !g.qtS().ch.fini[4]; i++) g.laDev('la:chE');
      });
      await img(40);
      await p.evaluate(() => __panneau('forge', 7.5, 0.15, 2.4, 0.02));
      await img(40);
      await shot('5-forge-coeur-de-braise');
      // A5 · le journal : la semaine en haut, les compagnons
      await p.evaluate(() => {
        const g = __g();
        g.laDev('la:ouvrir');
        g.qtJournalOuvrir();
      });
      await img(10);
      await shot('6-journal');
      for (const pg of ['semaine', 'compagnons']) {
        await p.evaluate(pg => {
          __g().qtJournalFermer();
          __g().qtJournalOuvrir(pg);
        }, pg);
        await img(10);
        await shot('7-journal-' + pg);
      }
      await p.evaluate(() => {
        __g().qtJournalFermer();
        __dev('la');
      });
      await img(6);
      await shot('8-dev');
      await p.evaluate(() => __devFin());
    } else if (n === 'B') {
      await p.evaluate(() => {
        const g = __g();
        g.lbDev('lb:ouvrir');
        g.lbDev('lb:oeufs');
        g.l6Couver();
        g.L3.sale = 1;
      });
      await img(60);
      // chaque bâtiment, devant son entrée
      const V = [
        ['colisee', 30, 0.3, 7, 0.02],
        ['arene', 28, 0.35, 8, -0.12],
        ['nid', 24, 0.3, 5, 0.02],
        ['biblio', 22, 0.35, 4, 0.08],
        ['marche', 20, 0.3, 6, -0.12],
        ['tourdefis', 20, 0.3, 4, 0.1],
        ['theatre', 18, 0.4, 6, -0.1],
        ['ecole', 16, 0.35, 4, -0.04],
        ['bains', 16, 0.35, 4, 0],
        ['auberge', 16, 0.35, 3.5, 0.02],
        ['jardin', 16, 0.3, 5, -0.14],
        ['forge', 14, 0.3, 3, -0.02],
        ['coffre', 12, 0.3, 3, -0.02],
        ['phare', 14, 0.3, 3, 0.16],
        ['couture', 9, 0.3, 2.4, 0],
        ['tfeu', 10, 0.3, 2.6, 0.04],
        ['teau', 10, 0.3, 2.6, 0.04],
        ['garde1', 10, 0.3, 2.6, 0.1],
        ['trophees', 16, 0.5, 3.4, -0.04]
      ];
      let i = 1;
      for (const [id, , da] of V) {
        // le centre de la place, vu du côté de son panneau, d'une distance faite pour sa taille
        await p.evaluate(
          ([id, da]) => {
            const g = __g(),
              G = g.LM.sites[id],
              S = G.S,
              a = Math.atan2(G.pan.x - S.x, G.pan.z - S.z) + da;
            __regarde(S.x, S.z, S.rc * 2.3 + 7, a, S.rc * 0.75 + 2.5, -0.13);
          },
          [id, da]
        );
        await img(36);
        await shot(String(i++).padStart(2, '0') + '-' + id);
      }
      // la nuit : le Phare allumé, l'Observatoire et ses étoiles filantes
      await p.evaluate(() => {
        __g().QS.nuit = 1;
        __panneau('phare', 18, 0.3, 3, 0.2, 'nuit');
      });
      await img(40);
      await shot('20-phare-nuit');
      await p.evaluate(() => {
        __panneau('biblio', 26, 0.3, 4, 0.32, 'nuit');
        __g().l6Lunette();
      });
      await img(24);
      await shot('21-lunette-etoiles');
      // la Forge qui vient de forger : les étincelles
      await p.evaluate(() => {
        const g = __g();
        g.QS.nuit = 0;
        g.L6.fx = { k: 'forge', t: performance.now() + 4000 };
        __panneau('forge', 9, 0.4, 2.4, 0.02);
      });
      await img(40);
      await shot('22-forge-etincelles');
      // le bébé dragon (devant toi, pour la photo)
      await p.evaluate(() => {
        const g = __g();
        g.lbDev('lb:finir');
        g.L6_T.fx.bebe.d = -3.2;
        g.L6_T.fx.bebe.cote = 0.7;
        __panneau('nid', 20, 0.6, 1.7, -0.12);
      });
      await img(60);
      await shot('23-bebe-dragon');
      await p.evaluate(() => {
        const g = __g();
        g.L6_T.fx.bebe.d = 2.2;
        g.L6_T.fx.bebe.cote = -1.6;
      });
      // les panneaux : la Forge, le Nid, un duel, la Tour, l'Atelier des bâtisseurs
      const P = [
        ['forge', ''],
        ['nid', ''],
        ['arene', 'duel'],
        ['tourdefis', ''],
        ['marche', 'etals'],
        ['tfeu', '']
      ];
      for (const [id, pg] of P) {
        await p.evaluate(
          ([id, pg]) => {
            const g = __g();
            g.l3PageFermer();
            __panneau(id, 12, 0.3, 3, 0);
            if (id === 'arene') {
              g.L6.duel = null;
              g.l6DuelDebut('terre');
              g.l6DuelCoup('attaque');
            }
            g.l3PageOuvrir(id);
            if (pg) g.PORTAILMENU.aller(document.getElementById('l3V'), pg);
          },
          [id, pg]
        );
        await img(14);
        await shot('3' + P.findIndex(x => x[0] === id) + '-page-' + id + (pg ? '-' + pg : ''));
      }
      await p.evaluate(() => {
        __g().l3PageFermer();
        __g().batOuvrir('atelier', 'l3');
      });
      await img(10);
      await shot('40-atelier-nouveaux');
      await p.evaluate(() => {
        __g().batFermer();
        __dev('lb');
      });
      await img(6);
      await shot('41-dev');
      await p.evaluate(() => {
        __devFin();
        __vue(0, 330, 330, 0, -0.95, 'jour');
      });
      await img(60);
      await shot('42-ile-du-ciel');
    }
    if (n === 'C') {
      // C · le gardien des nuages : le combat vu du belvédère (3 phases), de loin, le Colisée et son masque, le DEV
      const devant = async (nom, recul, haut, pitch, att) => {
        await p.evaluate(
          ([recul, haut, pitch, att]) => {
            const g = __g(),
              B = g.lcLieu('belvedere'),
              P = g.LC.P,
              a = Math.atan2(B.x - P.x, B.z - P.z),
              x = B.x + Math.sin(a) * recul,
              z = B.z + Math.cos(a) * recul;
            g.LC.prochain = att ? 0 : 99;
            __vue(x, g.hAt(x, z) + haut, z, a, pitch, 'jour');
          },
          [recul, haut, pitch, att]
        );
        await img(30);
        await shot(nom);
      };
      await p.evaluate(() => {
        const g = __g();
        g.lbDev('lb:ouvrir');
        g.lcDev('lc:boss');
        g.lcDebut('histoire');
      });
      await img(40);
      await devant('1-gardien-du-belvedere', 0, 1.7, 0.32, 0);
      await devant('2-gardien-de-loin', 60, 30, 0.02, 0);
      await p.evaluate(() => __g().lcDev('lc:phase'));
      await devant('3-orage-eclairs', 0, 1.7, 0.1, 1);
      await p.evaluate(() => __g().lcDev('lc:phase'));
      await devant('4-masque-fendu', 0, 1.7, 0.32, 0);
      await p.evaluate(() => {
        const g = __g();
        g.lcDev('lc:gagne');
        g.qtChapAgir('colisee');
        g.L3.sale = 1;
      });
      await img(40);
      await p.evaluate(() => __panneau('colisee', 30, 0.3, 7, 0.02));
      await img(40);
      await shot('5-colisee-masque');
      await p.evaluate(() => {
        __g().l3PageOuvrir('colisee');
      });
      await img(10);
      await shot('6-page-colisee');
      await p.evaluate(() => {
        __g().l3PageFermer();
        __dev('lc');
      });
      await img(6);
      await shot('7-dev');
      await p.evaluate(() => __devFin());
    }
    if (n === 'D') {
      // D · le crew (serveur factice, comme tests/runfinal.js) : l'Arène contre un pote et le classement, le coffre du crew, le DEV
      await p.evaluate(() => {
        const g = __g(),
          N = g.NUAGE,
          pose = (o, k, v) => {
            try {
              Object.defineProperty(o, k, { value: v, configurable: true, writable: true });
            } catch (_) {
              o[k] = v;
            }
          };
        pose(N, 'actif', true);
        pose(N, 'uid', 'moi');
        pose(N, 'ecrire', () => Promise.resolve());
        g.save.monCrew = 'ESSAI1';
        g.CREW.home = true;
        g.CREW.membres = { moi: {}, bob: {}, lea: {} };
        const w = g.l6Sem();
        g.l7Recu({
          essai: 1,
          ile: {},
          six: {
            arene: { bob: { w, g: 4, p: 5, c: { attaque: 9 }, nom: 'Bob' }, lea: { w, g: 2, p: 4, c: { feinte: 5 }, nom: 'Léa' } },
            coffre: { bob: { or: 1200, az: 80, nom: 'Bob' }, lea: { or: 400, mb: 60, nom: 'Léa' } }
          }
        });
        g.lbDev('lb:ouvrir');
        g.L6.duel = null;
        g.l3PageFermer();
        __panneau('arene', 12, 0.3, 3, 0);
        g.l3PageOuvrir('arene');
        g.PORTAILMENU.aller(document.getElementById('l3V'), 'duel');
      });
      await img(14);
      await shot('1-arene-potes-classement');
      await p.evaluate(() => {
        const g = __g();
        g.l7DuelPote('bob');
        g.l6DuelCoup('parade');
        g.l3PageOuvrir('arene');
        g.PORTAILMENU.aller(document.getElementById('l3V'), 'duel');
      });
      await img(10);
      await shot('2-duel-contre-bob');
      await p.evaluate(() => {
        const g = __g();
        g.l3PageFermer();
        __panneau('coffre', 12, 0.3, 3, 0);
        g.l3PageOuvrir('coffre');
        g.PORTAILMENU.aller(document.getElementById('l3V'), 'cof');
      });
      await img(10);
      await shot('3-coffre-du-crew');
      await p.evaluate(() => {
        __g().l3PageFermer();
        __dev('ld');
      });
      await img(6);
      await shot('4-dev');
      await p.evaluate(() => __devFin());
    }
    console.log(n, Math.round((Date.now() - t0) / 1000) + ' s');
  }
  console.log(errs.length ? 'ERREURS : ' + errs.slice(0, 5).join(' | ') : 'aucune erreur');
  await b.close();
})();
