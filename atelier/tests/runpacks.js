// (socle des packs, master prod 7) le test de l'essai des packs (lobby/packs.js, commun/glb.js) : ./mktest.sh puis node tests/runpacks.js
//   R128=1 : avec le vrai three.js r128 (fichier donné par THREE_R128=<chemin de three.min.js>) au lieu de three-lite
//   SHOT=1 : les captures dans shots/packs-*.png (844 × 390, ×2)
// Les pages sont servies depuis le dépôt (http://jv.test/…) : le jeu lit packs/ comme sur GitHub Pages.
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
      ([nm, init]) => {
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
        window.__pkKit = true; // (V19.9) le Marchand en kit n'est plus posé d'office : ce test le garde
      },
      [nm, init]
    );
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 120000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true; // l'écran d'accueil de la page de test (comme les autres tests)
    });
    return { p, errs, lus };
  };
  // ---- 1. une île d'essai « au maximum » à soi : l'essai s'allume tout seul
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
  const t1 = Date.now();
  await A.waitForFunction(() => __g().PKS.on && __g().PKS.foret && __g().PKS.info.marchand, null, {
    timeout: 120000
  }).catch(() => {});
  const OV = await A.evaluate(() =>
    ['cielV', 'batV', 'upV', 'renV', 'guideV', 'netV', 'crewV', 'premV', 'absV', 'tree', 'mapV', 'end', 'selV'].filter(
      id => {
        const e = document.getElementById(id);
        return e && !e.hidden;
      }
    )
  );
  if (OV.length) console.log('fenêtres ouvertes : ' + OV.join(', '));
  const I = await A.evaluate(() => {
    const g = __g(),
      P = g.PKS,
      B = g.save.vil.find(o => o.t === 'marchand'),
      u = B && g.vilV.get(B.id).userData;
    return {
      on: P.on,
      err: P.err,
      info: P.info,
      evo: g.save.evo,
      niv: B ? g.lvOf(B) : 0,
      kit: !!(u && u.pks),
      vieuxCache: !!(u && u.pks && !u.pks.inn.visible),
      essai: window.ESSAI.essai()
    };
  });
  ok('île d’essai au maximum : l’essai est allumé (' + ((Date.now() - t1) / 1000).toFixed(1) + ' s)', I.on && !I.err, {
    err: I.err,
    essai: I.essai
  });
  ok('le Marchand est en pièces du kit, l’ancien caché', I.kit && I.vieuxCache, I.info.marchand);
  ok(
    'il tient dans le rayon du Marchand',
    I.info.marchand && I.info.marchand.rayon <= I.info.marchand.rayonMax,
    I.info.marchand
  );
  ok('la forêt est posée (arbres, bosquets)', I.info.arbres > 40 && I.info.bosquets > 2, I.info);
  // (nature partout) hors de la forêt, les arbres, rochers et plantes du paysage d'avant sont remplacés par ceux des packs ; l'herbe pousse sur toute l'île
  const NP = await A.evaluate(() => {
    const g = __g(),
      K = g.PKS.masque;
    let libres = 0;
    for (let i = 0; i < K.M.length; i++) libres += K.M[i];
    return {
      ile: g.PKS.info.ile,
      anciens: g.PKS.anciens.filter(a => !g.palNeige(a[0], a[1])).length, // (V19.20) rien sur la neige des paliers 5 et 6
      vieux: g.PAY.val.filter(V => !(V[1].kn === 'roc' && V[1].v === 2)).length,
      libres,
      ouest: g.PKS.tuiles.filter(U => U.x < -100).length
    };
  });
  ok(
    'la nature des packs remplace le paysage d’avant sur toute l’île',
    NP.ile > 100 && NP.ile === NP.anciens && NP.vieux === 0 && NP.ouest > 5 && NP.libres > 5000,
    NP
  );
  ok('les collines montent vers 30 m', I.info.collineMax > 20 && I.info.collineMax < 36, I.info.collineMax);
  // (relief de base) les collines sont dans le relief du joueur (TH, sauvegardé) ; la Pelle les aplanit, les remonte jusqu'à 30 m ; « Tout à plat », « Relief de base »
  const C = await A.evaluate(() => {
    const g = __g();
    let q = 0,
      coeur = 0;
    for (let i = 0; i < g.NV; i++) {
      if (g.TH[i] > g.TH[q] && Math.abs(g.HTT[i] - g.MH0[i] - g.TH[i]) < 0.01) q = i; // (V22.0) une colline hors des talus des chemins et des bâtiments du plan G
      if (Math.hypot(g.VPX[i], g.VPZ[i]) < g.coeurR(6) - 46 && !g.TLOCK[i]) coeur = Math.max(coeur, Math.abs(g.TH[i]));
    }
    g.persist();
    const s = JSON.parse(localStorage.getItem('ile5-save') || '{}'),
      out = {
        relief: s.relief,
        haut: g.TH[q],
        htt: g.HTT[q],
        sauve: ((s.terr || '').charCodeAt(q) - 77) / 4,
        coeur,
        tMax: g.tMax()
      };
    // la Pelle : monter au sommet (au-delà de 10 m), aplanir à 2 m
    const x = g.VPX[q],
      z = g.VPZ[q];
    g.TH[q] = 12;
    g.lobLine(x, z, x, z, 'up');
    out.monte = g.TH[q];
    g.lobLine(x, z, x, z, 'flat', 2);
    g.lobLine(x, z, x, z, 'flat', 2);
    out.aplani = g.TH[q];
    // les évolutions : le relief de base de chacune tient dans son île, et l'évolution suivante garde les collines de la précédente loin du bord
    out.evo = [1, 2, 3, 4, 5, 6].map(e => {
      const H = g.pksCollines(e),
        P = e > 1 ? g.pksCollines(e - 1) : null;
      let max = 0,
        dehors = 0,
        change = 0;
      for (let i = 0; i < g.NV; i++) {
        const r = Math.hypot(g.VPX[i], g.VPZ[i]);
        if (H[i] > max) max = H[i];
        if (r > g.ilR(e) && H[i] > 0) dehors++;
        if (P && r > g.coeurR(e) + 6 && r < g.ilR(e - 1) - 32 && Math.abs(H[i] - P[i]) > 0.01) change++;
      }
      return [e, +max.toFixed(1), dehors, change];
    });
    // les deux boutons de la Pelle
    g.LB.tool = 'pelle';
    out.menu = g.packsPelleMenu().map(o => o.id);
    g.lobSousChoix('!plat');
    out.arme = g.LB.arm;
    g.lobSousChoix('!plat');
    let reste = 0;
    for (let i = 0; i < g.NV; i++) if (!g.TLOCK[i] && g.TH[i] !== 0) reste++;
    out.plat = reste;
    g.lobSousChoix('!base');
    g.lobSousChoix('!base');
    let m2 = 0;
    for (let i = 0; i < g.NV; i++) if (g.TH[i] > m2) m2 = g.TH[i];
    out.base = m2;
    g.LB.tool = 'main';
    g.lobBar();
    return out;
  });
  ok(
    'le relief de base est dans le relief du joueur, sauvegardé ; le village reste plat',
    C.relief === 6 && C.haut > 20 && C.htt >= C.haut - 0.01 && Math.abs(C.sauve - C.haut) < 0.2 && C.coeur < 0.01,
    C
  );
  ok(
    'la Pelle monte au-delà de 10 m (30 m au plus) et aplanit une colline',
    C.tMax === 30 && C.monte > 13 && C.aplani < 3,
    [C.monte, C.aplani]
  );
  ok(
    'un relief de base pour chaque évolution (dans son île, jusqu’à 30 m)',
    C.evo.every(o => o[1] > 18 && o[1] <= 30 && o[2] === 0),
    C.evo
  );
  ok(
    'Pelle : « Tout à plat » (deux appuis) remet le terrain à zéro, « Relief de base » le repose',
    C.menu.join() === '!plat,!base' && C.arme === 'plat' && C.plat === 0 && C.base > 20,
    [C.menu, C.arme, C.plat, C.base]
  );
  await sleep(2500); // la nature se repose sur le nouveau relief
  // marcher sur une colline et sur le chemin : le joueur suit le sol
  const M = await A.evaluate(async () => {
    const g = __g(),
      P = g.PKS,
      out = [];
    for (const [x, z] of [
      [235, 55],
      [205, 20],
      [258, 26],
      [270, -20]
    ]) {
      g.LB.x = x;
      g.LB.z = z;
      g.LB.y = g.hAt(x, z) + 3;
      g.LB.vy = 0;
      // la page de test est lente (sans carte graphique) : on attend que le joueur se pose
      for (let k = 0; k < 60 && Math.abs(g.LB.y - g.hAt(g.LB.x, g.LB.z)) > 0.3; k++)
        await new Promise(r => setTimeout(r, 200));
      await new Promise(r => setTimeout(r, 600));
      out.push([x, z, +g.hAt(g.LB.x, g.LB.z).toFixed(2), +g.LB.y.toFixed(2), 0]);
    }
    return out;
  });
  ok(
    'on marche sur les collines et le chemin sans traverser le sol',
    M.every(q => Math.abs(q[3] - q[2]) < 0.6),
    M
  );
  // le panneau du Marchand s'ouvre par sa porte
  const D = await A.evaluate(async () => {
    const g = __g(),
      B = g.save.vil.find(o => o.t === 'marchand'),
      u = g.vilV.get(B.id).userData,
      a = g.vilMonde(B, u.porte[0], u.porte[1]);
    g.LB.x = a[0];
    g.LB.z = a[1];
    g.LB.y = g.walkAt(a[0], a[1], 1e9);
    g.LB.vy = 0;
    g.joy.f = g.joy.r = 0;
    await new Promise(r => setTimeout(r, 400));
    const n = (g.LB.near || {}).k,
      libre = !g.lobCercles(true).some(o => Math.hypot(a[0] - o[0], a[1] - o[1]) < o[2]);
    g.lobAct(1);
    await new Promise(r => setTimeout(r, 600));
    const v = document.querySelector('#batV');
    return {
      near: n,
      libre,
      ouvert: !!(v && !v.hidden && getComputedStyle(v).display !== 'none'),
      titre: v ? v.textContent.slice(0, 40) : ''
    };
  });
  ok('le panneau du Marchand s’ouvre (porte du kit)', D.near === 'shop' && D.libre && D.ouvert, D);
  await A.evaluate(() => typeof __g().batFermer === 'function' && __g().batFermer());
  await A.keyboard.press('Escape');
  // le compteur DEV (V25.5 : allumé par « Compteur à l'écran » du menu DEV)
  await A.evaluate(() => (__g().save.devEcran = { fps: true }));
  await sleep(3000);
  const K = await A.evaluate(() => {
    const e = document.getElementById('pkCpt');
    return { vu: !!(e && !e.hidden), txt: e ? e.textContent : '' };
  });
  ok(
    'le compteur DEV affiche images/s, triangles, appels, textures',
    K.vu && /img\/s .* tri .* appels .* tex/.test(K.txt),
    K.txt
  );
  // les triangles dans la forêt, vue la plus chargée (debout dans la forêt, vers le cœur ; du village vers la forêt)
  const vues = [
    ['foret', [236, 32, 232, -20]],
    ['lisiere', [178, 10, 250, 10]],
    ['chemin', [205, 18, 258, 26]],
    ['village', [138, 28, 230, 15]]
  ];
  const TR = {};
  for (const [n, v] of vues) {
    await A.evaluate(v => {
      const g = __g(),
        [x, z, tx, tz] = v;
      clearInterval(window.__camI);
      window.__camI = setInterval(() => {
        g.LB.x = x;
        g.LB.z = z;
        g.LB.y = g.hAt(x, z);
        g.LB.vy = 0;
        g.LB.yaw = Math.atan2(-(tx - x), -(tz - z));
        g.LB.pitch = -0.04;
      }, 16);
    }, v);
    // la page de test est lente : on laisse passer au moins 12 images à la nouvelle place
    const f0 = await A.evaluate(() => window.__lframes);
    await A.waitForFunction(f0 => window.__lframes > f0 + 12, f0, { timeout: 30000 }).catch(() => {});
    TR[n] = await A.evaluate(() => {
      const R = __g().renderer.info.render;
      return {
        tri: R.triangles,
        appels: R.calls,
        tuiles: __g().PKS.info.tuilesVues,
        foret: __g().PKS.info.triVus,
        touffes: __g().PKS.herbe ? __g().PKS.herbe.n : 0
      };
    });
    if (SHOT) await A.screenshot({ path: 'shots/packs-' + n + (R128 ? '-r128' : '') + '.png' });
  }
  console.log('triangles dessinés', JSON.stringify(TR));
  // (forêt allégée) le budget de la forêt : moins de 520 000 triangles envoyés au dessin dans chaque vue (1,1 à 1,3 million en V19.1)
  const somme = o => (o.foret ? o.foret.loin + o.foret.pres + o.foret.moyen + o.foret.sous : 1e9);
  ok(
    'la forêt allégée tient son budget de triangles dans chaque vue',
    Object.values(TR).every(o => somme(o) < 520000),
    Object.fromEntries(Object.entries(TR).map(([n, o]) => [n, somme(o)]))
  );
  ok(
    'le compte des triangles est lu dans chaque vue',
    Object.values(TR).every(o => o.tri > 0),
    TR
  );
  // le Marchand de biais (devant lui, c'est le Hall des héros), au niveau 6 puis au niveau 1
  if (SHOT)
    for (const L of [6, 1]) {
      await A.evaluate(L => {
        const g = __g(),
          B = g.save.vil.find(o => o.t === 'marchand');
        if (g.lvOf(B) !== L) {
          B.l = L;
          g.vilRe(B);
        }
        const d = g.rOf(B),
          a = g.vilMonde(B, d * 0.9 + 12, d * 0.9 + 12),
          b = g.vilMonde(B, 0, 0);
        clearInterval(window.__camI);
        window.__camI = setInterval(() => {
          g.LB.x = a[0];
          g.LB.z = a[1];
          g.LB.y = g.walkAt(a[0], a[1], 1e9) + (L > 3 ? 7 : 3);
          g.LB.vy = 0;
          g.LB.yaw = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
          g.LB.pitch = 0.02;
        }, 16);
      }, L);
      await A.waitForFunction(
        L => {
          const g = __g(),
            B = g.save.vil.find(o => o.t === 'marchand'),
            u = g.vilV.get(B.id).userData;
          return u.pks && u.pks.L === L;
        },
        L,
        { timeout: 60000 }
      ).catch(() => {});
      const f0 = await A.evaluate(() => window.__lframes);
      await A.waitForFunction(f0 => window.__lframes > f0 + 15, f0, { timeout: 30000 }).catch(() => {});
      await A.screenshot({ path: 'shots/packs-marchand' + L + (R128 ? '-r128' : '') + '.png' });
      console.log('Marchand niveau ' + L + ' : ' + JSON.stringify(await A.evaluate(() => __g().PKS.info.marchand)));
    }
  // ---- 2. éteindre par le bouton DEV (sans recharger), puis rallumer
  await A.evaluate(() => {
    clearInterval(window.__camI);
    localStorage.setItem('ile5-packs', '0');
  });
  await sleep(1200);
  const O = await A.evaluate(() => {
    const g = __g(),
      B = g.save.vil.find(o => o.t === 'marchand'),
      u = g.vilV.get(B.id).userData;
    let maxDiff = 0;
    for (let i = 0; i < g.NV; i += 7) maxDiff = Math.max(maxDiff, Math.abs(g.HTT[i] - (g.TFIX ? 0 : 0)));
    return {
      on: g.PKS.on,
      foret: !!g.PKS.foret,
      kit: !!u.pks,
      vieux: g.vilV.get(B.id).children[0].visible,
      mar: !!u.mar
    };
  });
  ok(
    'éteint par le bouton DEV : forêt et kit retirés, le Marchand d’aujourd’hui revenu',
    !O.on && !O.foret && !O.kit && O.vieux && O.mar,
    O
  );
  await A.evaluate(() => localStorage.setItem('ile5-packs', '1'));
  await A.waitForFunction(() => __g().PKS.on && __g().PKS.foret && __g().PKS.info.marchand, null, {
    timeout: 60000
  }).catch(() => {});
  ok('rallumé', await A.evaluate(() => __g().PKS.on && !!__g().PKS.foret));
  ok('île d’essai : aucune erreur dans la page', !E.errs.length, E.errs.slice(0, 5));
  const poids = E.lus.reduce((a, u) => a + fs.statSync(path.join(RACINE, u)).size, 0);
  console.log('fichiers packs/ lus en arrivant : ' + new Set(E.lus).size + ' · ' + (poids / 1e6).toFixed(2) + ' Mo');
  // ---- 3. la vraie île : l'essai ne s'allume jamais, rien de packs/ n'est lu
  const V = await mk('Fred', { 'ile5-save': { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true } });
  await V.p.evaluate(() => {
    const g = __g();
    g.save.evo = 6;
    g.ilCheck();
    g.vilDemo(null, false, true);
  });
  await sleep(6000);
  const W = await V.p.evaluate(() => ({
    on: __g().PKS.on,
    voulu: __g().packsVoulu(),
    dev: (document.querySelector('#lDevP') || {}).innerHTML || ''
  }));
  ok('vraie île : l’essai reste éteint, rien de packs/ n’est lu', !W.on && !W.voulu && V.lus.length === 0, {
    lus: V.lus.length
  });
  await V.p.evaluate(() => __g().ldevDraw && __g().ldevDraw());
  const Wb = await V.p.evaluate(() => (document.querySelector('#lDevP') || {}).innerHTML || '');
  ok('vraie île : pas de bouton « Essai des packs »', !/Essai des packs/.test(Wb));
  ok('vraie île : aucune erreur dans la page', !V.errs.length, V.errs.slice(0, 5));
  await b.close();
  console.log(
    rate +
      ' raté(s) sur ' +
      nb +
      ' · ' +
      ((Date.now() - t0) / 1000).toFixed(0) +
      ' s' +
      (R128 ? ' · three.js r128' : ' · three-lite')
  );
  process.exit(rate ? 1 : 0);
})().catch(e => {
  console.log('PLANTÉ ' + e.message);
  process.exit(2);
});
