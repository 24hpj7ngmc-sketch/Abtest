// (nouveau rendu de l'île d'essai, lobby/rendu.js) les captures des huit vues de Grand Dieu tout-puissant, avec le vrai three.js r128
//   ./mktest.sh puis THREE_R128=<three.min.js> node tests/rendushot.js [vues séparées par des virgules]   → shots/rendu-<vue>.png (1266 × 585, sans l'interface)
//   AVANT=1 : le bouton DEV « Nouveau rendu » éteint (le jeu d'avant) ; JS=<code> : lancé dans la page avant les vues ; OPT='{"omb":0}' : des boutons DEV éteints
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
  },
  PI = Math.PI;
// les vues des images : [x, y (null : le sol + h), z, yaw, pitch, h, moment, { réglages de la photo }]
const VUES = {
  // (les images 1 à 5 de Frédéric n'ont ni cristaux ni îlots : féerie éteinte pour ces vues-là ; image 5 : rayons à 0,35, ses réglages ne sont pas dans la recette)
  place: [30, 9, 175, -0.25, -0.05, 0, 'jour', { az: 2.2, fee: 0 }],
  foret: [158, null, 16, -1.715, 0.02, 1.9, 'doree', { az: 0.8, fee: 0 }],
  ciel: [-40, 95, -300, PI, -0.36, 0, 'doree', { az: 1.0, fogD: 0.0008, fee: 0 }],
  // (les réglages de l'image 4 de Frédéric : soleil à 0,14 du regard, haut de 0,42, rayons à 1,0 sur 130 m, brume 0,0012 ; image 7 : 0,36 et 0,85)
  rayons: [
    196,
    null,
    18,
    -1.715,
    0.1,
    1.8,
    'doree',
    { az: 0.14, el: 0.42, rayK: 1.0, rayD: 130, fogD: 0.0012, fee: 0 }
  ],
  lac: [289, null, 169, 2.33, -0.03, 1.8, 'doree', { az: 0.5, rayK: 0.35, fee: 0 }],
  lacfee: [289, null, 169, 2.33, -0.03, 1.8, 'crepuscule', { az: 0.5, pAz: -0.42, pEl: 0.34, pR: 0.15 }],
  foretfee: [196, null, 18, -1.715, 0.1, 1.8, 'crepuscule', { az: 0.14, el: 0.36, rayK: 0.85, rayD: 130 }],
  cielfee: [-40, 95, -300, PI, -0.36, 0, 'crepuscule', { az: 1.0, pAz: -0.42, pEl: 0.1, pR: 0.12 }],
  nuit: [30, 9, 175, -0.25, -0.05, 0, 'nuit', {}],
  aube: [30, 9, 175, -0.25, -0.05, 0, 'aube', {}]
};
(async () => {
  const noms = (process.argv[2] || 'place').split(','),
    AVANT = process.env.AVANT === '1';
  let page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  const lite = '<script>' + fs.readFileSync(path.join(RACINE, 'atelier/gfx/three-lite.js'), 'utf8') + '</script>';
  if (!page.includes(lite)) throw new Error('three-lite introuvable dans test3d.html');
  page = page.replace(lite, '<script src="/three.min.js"></script>');
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  fs.mkdirSync('shots', { recursive: true });
  const ctx = await b.newContext({
    viewport: { width: +(process.env.LARG || 1266), height: +(process.env.HAUT || 585) },
    deviceScaleFactor: 1,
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
  const S = { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true };
  await p.addInitScript(
    ([init, avant, opt]) => {
      if (!localStorage.getItem('ile5-nom')) {
        localStorage.setItem('ile5-nom', 'Fred');
        for (const [k, v] of Object.entries(init))
          localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        localStorage.setItem('ile5-rendu', JSON.stringify(Object.assign({ r: avant ? 0 : 1 }, opt)));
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
      },
      AVANT,
      JSON.parse(process.env.OPT || '{}')
    ]
  );
  await p.goto('http://jv.test/jeu.html');
  await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 120000 });
  await p.evaluate(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  await p.waitForFunction(() => __g().PKS.on && __g().PKS.foret, null, { timeout: 180000 });
  await p.addStyleTag({ content: 'body *{visibility:hidden!important} #game{visibility:visible!important}' });
  // la page de test fabrique l'île d'essai d'un coup : le lac est rempli avant que le relief du plan G ne soit en place, il reste de l'eau posée
  // sur les pentes (les images de la commande ne la dessinaient pas : leur lac était redessiné seul). On l'enlève pour les captures.
  await p.evaluate(() => {
    const g = __g();
    for (let q = 0; q < g.EAU.W.length; q++) if (g.EAU.W[q] > 0 && g.HTT[q] + g.EAU.W[q] > 0.5) g.EAU.W[q] = 0;
    g.EAU.ch = true;
  });
  if (process.env.BAS) await p.evaluate(() => ((window.__bas = 1), __g().rnQualite(true)));
  if (process.env.JS) {
    const r = await p.evaluate(process.env.JS);
    if (process.env.JSF) fs.writeFileSync(process.env.JSF, JSON.stringify(r)); // (V25.3) JSF=<fichier> : le résultat de JS dans un fichier
    else console.log('JS', JSON.stringify(r));
  }
  // (bloc C) les vues des vrais modèles : leurs places sont calculées par le jeu (RNM.sites), la caméra se pose devant
  if (!AVANT && noms.some(n => n.startsWith('mod'))) {
    await p.evaluate(() => (__g().RN.photo = { m: 'doree', mod: 1 }));
    await p.waitForFunction(() => __g().RNM.pret || __g().RNM.panne, null, { timeout: 240000 });
    const S = await p.evaluate(() => {
      const g = __g(),
        S = g.RNM.sites,
        c = o => o && { x: o.x, z: o.z, a: o.a || 0 },
        Q = S.pont;
      return {
        panne: g.RNM.panne,
        tri: g.RNM.tri,
        detail: g.RNM.detail,
        ponts: (g.PGS.L || []).map(Q => [
          Math.round(Q.ax),
          Math.round(Q.az),
          Math.round(Q.Lb),
          g.palNeige(Q.ax, Q.az) ? 1 : 0
        ]),
        arbres: g.RNM.arbres && g.RNM.arbres.L.length,
        hameaux: S.hameaux.map(c),
        mas: c(S.mas),
        rive: c(S.rive),
        cerisiers: c(S.cerisiers),
        erables: c(S.erables),
        pont: Q && { x: Q.ax + (Q.ux * Q.Lb) / 2, z: Q.az + (Q.uz * Q.Lb) / 2, a: Math.atan2(Q.ux, Q.uz) + 1.57 }
      };
    });
    console.log('SITES', JSON.stringify(S).replace(/(\.\d)\d+/g, '$1'));
    // la caméra à D m du lieu, dans la direction a (0 = devant lui), à h m du sol, qui le regarde
    const vers = (c, da, D, h, pitch, mom, ph) => {
      if (!c) return null;
      const x = c.x + Math.sin(c.a + da) * D,
        z = c.z + Math.cos(c.a + da) * D;
      return [x, null, z, Math.atan2(x - c.x, z - c.z), pitch, h, mom, Object.assign({ mod: 1, fee: 0 }, ph)];
    };
    Object.assign(VUES, {
      modhameau: vers(S.hameaux[0], 0.35, 21, 2.2, 0.02, 'doree', { az: 0.9 }),
      modsans: vers(S.hameaux[0], 0.35, 21, 2.2, 0.02, 'doree', { az: 0.9, mod: 0 }),
      modciel: [-40, 95, -300, PI, -0.36, 0, 'doree', { az: 1.0, fogD: 0.0008, fee: 0, mod: 1 }],
      modloin: vers(S.hameaux[0], 0.35, 72, 3, 0, 'doree', { az: 0.9 }),
      modloin2: vers(S.mas, 0.9, 70, 3, 0, 'jour', { az: 1.0 }),
      modhameau2: vers(S.hameaux[1], -0.5, 17, 1.8, 0.05, 'jour', { az: 1.2 }),
      modhameau3: vers(S.hameaux[2], 0.1, 30, 7, -0.12, 'doree', { az: -0.9 }),
      modnuit: vers(S.hameaux[0], 0.35, 21, 2.2, 0.02, 'nuit', { fee: 1 }),
      modmas: vers(S.mas, 0.9, 26, 2.4, 0.02, 'doree', { az: 1.0 }),
      modpilotis: vers(S.rive, 0.55, 24, 2.6, -0.03, 'doree', { az: 0.7 }),
      modpont: vers(S.pont, -1.2, 12, 2.4, -0.1, 'jour', { az: 1.0 }),
      modcerisiers: vers(S.cerisiers, 0.3, 30, 2.4, 0.04, 'jour', { az: 1.1 }),
      modcerisiers2: vers(S.cerisiers, 2.0, 6, 1.8, 0.12, 'jour', { az: 2.4 }),
      modcerisiers0: vers(S.cerisiers, 2.0, 6, 1.8, 0.12, 'jour', { az: 2.4, mod: 0 }),
      moderables: vers(S.erables, 0.3, 32, 2.4, 0.04, 'doree', { az: 0.9 })
    });
  }
  // (bloc D) les vues des biomes : un biome posé sur une pente libre près du centre (BIO=riziere, TAILLE=0|1|2), la caméra autour
  if (!AVANT && noms.some(n => n.startsWith('bio'))) {
    await p.evaluate(() => (__g().RN.photo = { m: 'doree', mod: 0 }));
    await p.waitForFunction(() => window.__lframes > 20 && __g().RN.on, null, { timeout: 120000 });
    const C = await p.evaluate(
      ([k, t, pmin, pmax]) => {
        const g = __g(),
          R = g.BIO_T[k].R * [0.62, 1, 1.5][t];
        let m = null;
        for (let z = -400; z <= 400; z += 8)
          for (let x = -400; x <= 400; x += 8) {
            if (g.bioWhy(k, x, z, R)) continue;
            const p = g.rnmPlat(x, z, R * 0.7),
              p2 = g.rnmPlat(x, z, R * 0.3),
              d = Math.hypot(x, z - 60) + (p < pmin || p > pmax || p2 < pmin * 0.4 || p2 > pmax * 0.5 ? 1e4 : 0);
            if (!m || d < m.d) m = { x, z, d, p };
          }
        if (!m) return null;
        g.BIO.L.length = 0;
        g.BIO.L.push({ k, t, x: m.x, z: m.z, r: 0.4, R });
        g.BIO.n++;
        m.a = Math.atan2(g.hAt(m.x + R, m.z) - g.hAt(m.x - R, m.z), g.hAt(m.x, m.z + R) - g.hAt(m.x, m.z - R));
        m.R = R;
        // (la chute : au bord de l'île ; les vues tournent autour d'elle depuis l'intérieur, à sa hauteur)
        if (g.BIO_T[k].bord) {
          m.a = Math.atan2(-m.x, -m.z);
          m.h = g.hAt(m.x, m.z);
          m.bord = 1;
        }
        return m;
      },
      [process.env.BIO || 'riziere', +(process.env.TAILLE || 1), +(process.env.PMIN || 4), +(process.env.PMAX || 11)]
    );
    console.log('BIOME', JSON.stringify(C));
    await p.waitForFunction(() => __g().BIO.grp && __g().BIO.grp.parent && !__g().BIO.enCours, null, {
      timeout: 120000
    });
    const fb = await p.evaluate(() => window.__lframes);
    await p.waitForFunction(f => window.__lframes > f + 150, fb, { timeout: 240000 }).catch(() => {}); // la nature des packs se retire du biome
    console.log('BIOTRI', await p.evaluate(() => [__g().BIO.tri, __g().BIO.panne || '']));
    const vers = (da, D0, h, pitch, mom, ph) => {
      const D = D0 * +(process.env.DIST || 1), // (DIST : plus loin, pour les bosquets)
        x = C.x + Math.sin(C.a + da) * D,
        z = C.z + Math.cos(C.a + da) * D;
      return [
        x,
        C.bord ? C.h + h : null,
        z,
        Math.atan2(x - C.x, z - C.z),
        pitch,
        h,
        mom,
        Object.assign({ mod: 0, fee: 0 }, ph)
      ];
    };
    Object.assign(VUES, {
      biopres: vers(0.7, C.R * 0.95, 4.5, -0.32, 'doree', { az: 0.6 }),
      bioloin: vers(Math.PI + 0.35, C.R * 1.7, 9, -0.3, 'jour', { az: 2.2 }),
      biosoir: vers(-0.9, C.R * 1.1, 5, -0.3, 'crepuscule', { az: 0.25, el: 0.2, fee: 1 }),
      bionuit: vers(0.7, C.R * 0.95, 4.5, -0.32, 'nuit', { fee: 1 }),
      biohaut: vers(Math.PI, C.R * 1.5, 22, -0.75, 'jour', { az: 2.2 }),
      biosans: vers(0.7, C.R * 0.95, 4.5, -0.32, 'doree', { az: 0.6, bio: 0 })
    });
    if (C.bord)
      Object.assign(VUES, {
        biopres: vers(0.55, C.R * 1.25, 4.5, -0.28, 'jour', { az: 2.2 }),
        bioloin: vers(1.95, C.R * 2.3, 2, -0.22, 'jour', { az: 2.2 }),
        biosoir: vers(-0.6, C.R * 1.3, 5, -0.3, 'crepuscule', { az: 0.25, el: 0.2, fee: 1 }),
        bionuit: vers(0.55, C.R * 1.25, 4.5, -0.28, 'nuit', { fee: 1 }),
        biohaut: vers(2.6, C.R * 3.2, -14, 0.05, 'jour', { az: 2.2 })
      });
  }
  if (noms.some(n => n.startsWith('pres'))) {
    // (V25.3, l'île vue de près) les vues de la commande : la montagne, la cascade et sa grotte, les pavés de lune, la terre battue, les dalles moussues ;
    // les chemins : au milieu d'un grand chemin pavé et d'un sentier ; les dalles : un carré peint (valeur 4) au bout du chemin pavé ouest
    const C = await p.evaluate(() => {
      const g = __g(),
        P = g.ROADS.paths || [],
        sur = (s, f) => {
          const Q = P.filter(q => q.s === s).sort((a, b) => b.pts.length - a.pts.length)[0],
            k = Math.floor(Q.pts.length * f),
            a = Q.pts[k],
            b = Q.pts[k + 2];
          return { x: a[0], z: a[1], yaw: Math.atan2(a[0] - b[0], a[1] - b[1]) };
        },
        I = g.getIPC && g.getIPC(),
        c = I ? { x: I.x, z: I.z, fx: I.fx, fz: I.fz, tx: I.tx, tz: I.tz, h0: I.h0 } : { x: 50.9, z: 201.4, fx: 0.327, fz: 0.945, tx: -0.945, tz: 0.327, h0: 0.45 }; // (sans le site : le même, pour comparer avec la V25.2)
      // les dalles : un carré de 10 m peint à côté du chemin pavé (le sol peint est gardé dans la sauvegarde de l'essai de la capture seulement)
      const d = sur(0, 0.55),
        dx = d.x + Math.cos(d.yaw) * 9,
        dz = d.z - Math.sin(d.yaw) * 9;
      for (let q = 0; q < g.PEINT.length; q++)
        if (Math.hypot(g.VPX[q] - dx, g.VPZ[q] - dz) < 9) g.PEINT[q] = 4;
      g.save.peint = g.peintTexte();
      g.terrDraw();
      // (lot D) une petite cascade posée comme à la Pelle, sur le flanc ouest de la montagne
      let cd = null;
      if (g.ipCascPoser)
        for (let a = -24; a > -70 && !cd; a -= 3)
          for (let b = -6; b < 30 && !cd; b += 3) {
            const x = c.x + c.tx * a + c.fx * b,
              z = c.z + c.tz * a + c.fz * b;
            if (g.ipCascTrace(x, z) && g.ipCascPoser(x, z)) cd = { x, z };
          }
      return { paves: sur(0, 0.3), terre: sur(1, 0.35), dalles: { x: dx, z: dz, yaw: d.yaw }, c, cd };
    });
    console.log('PRES', JSON.stringify(C).replace(/(\.\d)\d+/g, '$1'));
    const c = C.c,
      // un point du site de la cascade : a en travers, b vers la montagne ; regarder vers (a2, b2)
      site = (a, b, h, a2, b2, pitch, mom, ph) => {
        const x = c.x + c.tx * a + c.fx * b,
          z = c.z + c.tz * a + c.fz * b,
          x2 = c.x + c.tx * a2 + c.fx * b2,
          z2 = c.z + c.tz * a2 + c.fz * b2;
        return [x, null, z, Math.atan2(x - x2, z - z2), pitch, h, mom, Object.assign({ fee: 0 }, ph)];
      },
      dev = (o, D, h, pitch, mom, ph, da) => {
        const a = o.yaw + (da || 0);
        return [o.x + Math.sin(a) * D, null, o.z + Math.cos(a) * D, a, pitch, h, mom, Object.assign({ fee: 0 }, ph)];
      };
    Object.assign(VUES, {
      // la montagne vue du village (images 1-2) ; la cascade (3-4) ; la grotte vers dehors (5) et vers le coffre (6) ; pavés (7-8) ; terre et dalles (9-10)
      presmont: site(-30, -95, 22, -10, 40, 0.08, 'jour', { az: 2.2 }),
      prescasc: site(3, -34, 2.2, 0, 4, 0.2, 'jour', { az: 2.0 }),
      prescasc2: site(-15, -14, 1.8, 0, 2, 0.32, 'doree', { az: 0.9 }),
      presgrotte: site(2, 8.5, 1.7, 0, -6, 0.02, 'jour', { az: 2.2 }),
      presgrotte2: site(0.5, 1.5, 1.7, 0, 12, -0.1, 'jour', { az: 2.2 }),
      prespaves: dev(C.paves, 7, 1.7, -0.3, 'jour', { az: 2.2 }),
      prespaves2: dev(C.paves, 2.5, 1.7, -0.75, 'doree', { az: 0.9 }),
      presterre: dev(C.terre, 6, 1.7, -0.3, 'jour', { az: 2.2 }),
      presdalles: dev(C.dalles, 8, 1.7, -0.35, 'jour', { az: 2.2 }),
      presnuit: dev(C.paves, 7, 1.7, -0.3, 'nuit', { fee: 1 })
    });
    // (lot D) la petite cascade, vue d'en bas (vers la montagne)
    if (C.cd) VUES.prescascd = [C.cd.x - c.fx * 14, null, C.cd.z - c.fz * 14, Math.atan2(-c.fx, -c.fz), 0.12, 4.5, 'jour', { fee: 0, az: 2.2 }];
  }
  for (const n of noms) {
    const v = VUES[n];
    if (!v) throw new Error('vue inconnue : ' + n);
    const t0 = Date.now();
    await p.evaluate(
      ([v, avant]) => {
        const g = __g(),
          [x, y, z, yaw, pitch, h, moment, ph] = v;
        clearInterval(window.__camI);
        const pose = () => {
          g.LB.x = x;
          g.LB.z = z;
          g.LB.y = (y === null ? g.hAt(x, z) + h : y) - g.LB.eye;
          g.LB.vy = 0;
          g.LB.yaw = yaw;
          g.LB.pitch = pitch;
        };
        pose();
        window.__camI = setInterval(pose, 16);
        // la photo : le moment de la journée, et le soleil placé par rapport au regard (comme dans la recette)
        if (!avant && g.RN)
          g.RN.photo = Object.assign(
            { m: moment },
            ph,
            window.__bas ? { bas: 1 } : {}, // BAS=1 : la vue en « Qualité : basse »
            ph.az === undefined ? {} : { az: yaw + ph.az },
            ph.pAz === undefined ? {} : { pAz: yaw + ph.pAz }
          );
      },
      [v, AVANT]
    );
    const f0 = await p.evaluate(() => window.__lframes);
    await p
      .waitForFunction(f0 => window.__lframes > f0 + +(window.__nimg || 30), f0, { timeout: 240000 })
      .catch(() => {});
    if (process.env.JS2) console.log('JS2', JSON.stringify(await p.evaluate(process.env.JS2)));
    const I = await p.evaluate(() => {
      const g = __g(),
        R = g.LRI || {};
      return { tri: R.triangles, appels: R.calls, rendu: !!(g.RN && g.RN.on), stat: g.RN && g.RN.stat }; // stat : triangles et appels de l'image aux ombres, puis de l'autre
    });
    const f = 'shots/rendu-' + n + (AVANT ? '-avant' : '') + (process.env.SUF || '') + '.png';
    await p.screenshot({ path: f });
    console.log(n, JSON.stringify(I), f, Date.now() - t0 + ' ms');
  }
  if (process.env.PREUVE) {
    // PREUVE=1 (avec AVANT=1, une seule vue) : « Nouveau rendu : non » redonne l'image du jeu d'avant. Quatre images de la même vue : avant d'allumer (A),
    // 40 images plus tard sans rien toucher (A2 : doit être identique, le temps est figé), nouveau rendu allumé (N), puis éteint (B). tests/preuve.py compare A-A2 et A-B.
    const att = async n => {
      const f0 = await p.evaluate(() => window.__lframes);
      await p.waitForFunction(([f0, n]) => window.__lframes > f0 + n, [f0, n], { timeout: 240000 });
    };
    // le temps du jeu est figé (sinon deux images du jeu d'avant diffèrent déjà : nuages, vent, habitants) : chaque image est calculée à la même heure
    await p.evaluate(() => {
      const r = window.requestAnimationFrame.bind(window),
        t0 = performance.now(),
        d0 = Date.now();
      window.requestAnimationFrame = f => r(() => f(t0));
      performance.now = () => t0;
      Date.now = () => d0;
    });
    await att(20);
    await p.screenshot({ path: 'shots/preuve-A.png' });
    await att(40);
    await p.screenshot({ path: 'shots/preuve-A2.png' });
    await p.evaluate(() => (__g().RN.o.r = 1));
    await att(40);
    const on = await p.evaluate(() => !!__g().RN.on);
    await p.screenshot({ path: 'shots/preuve-N.png' });
    await p.evaluate(() => (__g().RN.o.r = 0));
    await att(40);
    console.log('preuve', JSON.stringify({ allume: on, eteint: !(await p.evaluate(() => !!__g().RN.on)) }));
    await p.screenshot({ path: 'shots/preuve-B.png' });
  }
  if (process.env.CARTE) {
    // CARTE=1 : en plus, l'écran de jeu (mini-carte et petit soleil / petite lune) puis la grande carte avec les noms des lieux
    await p.addStyleTag({ content: 'body *{visibility:visible!important}' });
    await p.evaluate(() => (__g().RN.photo = null));
    await p.waitForTimeout(2500);
    await p.screenshot({ path: 'shots/rendu-ecran.png' });
    await p.evaluate(() => __g().lobMapOpen());
    await p.waitForTimeout(2500);
    await p.screenshot({ path: 'shots/rendu-carte.png' });
    console.log(
      'carte',
      JSON.stringify(
        await p.evaluate(() =>
          __g()
            .rnLieux()
            .map(l => l[0])
        )
      )
    );
  }
  console.log('erreurs', JSON.stringify(errs.slice(0, 8)));
  await b.close();
})();
