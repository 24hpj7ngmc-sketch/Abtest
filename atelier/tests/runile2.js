// L'île de 200 à 300 m (chantier « géants », agent « île », commande claude/prompt-geants.md § 3, docs/GEANTS-CONTRAT.md (a)) :
// rayon 200 m à l'évolution 1, 300 m à la 6 ; un relief sculpté de l'ancienne grille (121 × 121 lettres) est recentré à la même place et réécrit au nouveau format ; le cœur plat (hauteur ≈ 0 jusqu'à coeurR),
// la montagne au-delà, rien de sauvage dans le cœur ; le bord refuse une pose ; les triangles du terrain ; aucune erreur de page.
// SHOT=1 : les deux vues du ciel (l'île toute entière) dans shots/geants-ile-e1.png et shots/geants-ile-e6.png (page 3D construit/test3d.html).
//   usage : ./mktest.sh puis node tests/runile2.js   (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
const SHOT = !!process.env.SHOT;
// une vieille sauvegarde : la grille de 121 × 121 lettres ('M' = plat, 4 lettres par mètre), avec des bosses à (i, j) de l'ancienne grille
const vieux = bos => {
  const a = new Array(121 * 121).fill('M');
  for (const [i, j, h] of bos) a[i + j * 121] = String.fromCharCode(77 + Math.round(h * 4));
  return a.join('');
};
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ouvre = async (save, page3d) => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: page3d ? 1 : 1
    });
    await ctx.addInitScript(
      s => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', s);
        window.__keep = true;
        window.__autoPanel = false;
        window.__nodemo = true;
        window.__nohv = true;
        window.__noguide = true;
        window.__noabs = true;
      },
      JSON.stringify(Object.assign({ shards: 300, lv: {}, hwAll: 1, elAll: 1, gold: 500 }, save))
    );
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    await p.goto('file://' + path.resolve(page3d ? 'construit/test3d.html' : 'construit/test.html'));
    await p.waitForTimeout(page3d ? 2500 : 1000);
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    return p;
  };
  const mesure = p =>
    p.evaluate(() => {
      const g = __g(),
        RI = g.getRI(),
        core = g.coeurR(g.save.evo),
        h = (r, a) => g.hAt(Math.sin(a) * r, -Math.cos(a) * r);
      let maxCore = 0,
        maxOut = 0,
        nOut = 0;
      for (let a = 0; a < 6.2832; a += 0.1)
        for (let r = 0; r <= core - 1; r += 6) maxCore = Math.max(maxCore, Math.abs(h(r, a)));
      let minOut = 0;
      for (let a = 0; a < 6.2832; a += 0.05)
        for (let r = core + 2; r < RI - 10; r += 3) {
          const v = h(r, a);
          maxOut = Math.max(maxOut, v);
          minOut = Math.min(minOut, v);
          if (Math.abs(v) > 0.5) nOut++;
        }
      // le bord : une pose (la Maison, rayon ≈ 21) à 2 m du bord est refusée, au milieu du cœur elle ne l'est pas pour le bord
      const bord = g.vilWhy('maison', RI - 2, 0, true),
        bord2 = g.vilWhy('hall', 0, RI - 3, true),
        dedans = g.vilWhy('maison', 0, 100, true);
      return {
        e: g.save.evo,
        RI,
        core,
        maxCore,
        maxOut,
        minOut,
        nOut,
        bord,
        bord2,
        dedans,
        tri: g.getTIDX().length / 3,
        mass: [g.MASS.x, g.MASS.z, g.MASS.r, g.MASS.h],
        terrLen: g.save.terr && g.save.terr.length,
        NV: g.NV
      };
    });
  const nom = {};
  // ---- 1 · évolution 1, un vieux relief sculpté (grille 121 × 121)
  // (i, j) de l'ancienne grille → monde : x = -240 + 4i, z = -240 + 4j
  {
    const p = await ouvre({
      evo: 1,
      terr: vieux([
        [70, 60, 5], // (40, 0) +5 m
        [35, 50, -2], // (-100, -40) -2 m
        [60, 100, 3] // (0, 160) +3 m
      ])
    });
    const m = await mesure(p);
    nom.e1 = m;
    ok('évolution 1 : l’île fait 200 m de rayon', m.RI === 200, m.RI);
    ok('le cœur plat de l’évolution 1 : coeurR = 136 m', Math.abs(m.core - 136) < 0.2, m.core);
    ok('la couronne est travaillée au-delà du cœur (colline > 8 m)', m.maxOut > 8, m.maxOut);
    ok(
      'un massif de plus de 8 m de haut, tout entier au-delà du cœur',
      m.mass[3] > 8 && m.mass[1] - m.mass[2] >= m.core - 6,
      m.mass
    );
    ok('la grille grandit : 241 × 241 sommets (960 m : grande île)', m.NV === 241 * 241, m.NV);
    ok('le relief est réécrit au nouveau format (25 921 lettres)', m.terrLen === 161 * 161, m.terrLen);
    const r = await p.evaluate(() => {
      const g = __g(),
        t = (x, z) => g.TH[Math.round((x + 480) / 4) + Math.round((z + 480) / 4) * 241];
      return { a: t(40, 0), b: t(-100, -40), c: t(0, 160), d: t(60, 0), e: t(-300, 0) };
    });
    ok(
      'le relief sculpté est resté à la même place (40, 0) +5 m ; (-100, -40) −2 m ; (0, 160) +3 m, rien ailleurs',
      Math.abs(r.a - 5) < 0.01 && Math.abs(r.b + 2) < 0.01 && Math.abs(r.c - 3) < 0.01 && r.d === 0 && r.e === 0,
      r
    );
    await p.evaluate(() => __g().persist());
    const ls = await p.evaluate(() => JSON.parse(localStorage.getItem('ile5-save')).terr.length);
    ok('la sauvegarde écrite est au nouveau format', ls === 161 * 161, ls);
    ok(
      'le bord refuse une pose (Trop près du bord)',
      m.bord === 'Trop près du bord' && m.bord2 === 'Trop près du bord',
      [m.bord, m.bord2]
    );
    ok('une pose au milieu n’est pas refusée pour le bord', m.dedans !== 'Trop près du bord', m.dedans);
    // l'évolution monte : 6 → 300 m
    await p.evaluate(() => {
      __g().save.evo = 6;
      __g().ilCheck();
    });
    const m6 = await mesure(p);
    ok(
      'l’évolution 6 (en cours de partie) : l’île fait 300 m, cœur 210 m',
      m6.RI === 300 && Math.abs(m6.core - 210) < 0.01,
      [m6.RI, m6.core]
    );
    const r6 = await p.evaluate(() => {
      const g = __g();
      return g.TH[Math.round((40 + 480) / 4) + Math.round((0 + 480) / 4) * 241];
    });
    ok('… et le relief sculpté n’a pas bougé', Math.abs(r6 - 5) < 0.01, r6);
    // une île de crew d'une version d'avant (relief sur l'ancienne grille) arrive recentrée
    const q = await p.evaluate(
      v => {
        const g = __g();
        g.islApply([], v, 1, null);
        const t = (x, z) => g.TH[Math.round((x + 480) / 4) + Math.round((z + 480) / 4) * 241];
        return { a: t(40, 0), tl: g.save.terr && g.save.terr.length };
      },
      vieux([[70, 60, 4]])
    );
    ok('une île de crew à l’ancien format (121 × 121) est recentrée aussi', Math.abs(q.a - 4) < 0.01, q);
    await p.context().close();
  }
  // ---- 1 bis · évolution 1 sans relief sculpté : le cœur est plat
  {
    const p = await ouvre({ evo: 1 });
    const m = await mesure(p);
    ok(
      'évolution 1 : le cœur est plat (≤ 0,5 m partout jusqu’à coeurR : seules les plates-formes)',
      m.maxCore < 0.5,
      m.maxCore
    );
    await p.context().close();
  }
  // ---- 2 · évolution 6
  {
    const p = await ouvre({ evo: 6 });
    const m = await mesure(p);
    nom.e6 = m;
    ok('évolution 6 : l’île fait 300 m de rayon', m.RI === 300, m.RI);
    ok(
      'le cœur plat de l’évolution 6 : 210 m, plat (seules les plates-formes de 0,45 m)',
      Math.abs(m.core - 210) < 0.01 && m.maxCore < 0.5,
      [m.core, m.maxCore]
    );
    ok(
      'la montagne et le massif sont dans la couronne (> 20 m de haut, au-delà du cœur)',
      m.maxOut > 20 && m.mass[3] > 20 && m.mass[1] - m.mass[2] >= m.core - 6,
      [m.maxOut, m.mass]
    );
    ok('le bord refuse une pose', m.bord === 'Trop près du bord', m.bord);
    ok('l’eau (lac) reste dans la couronne : rien sous -0,5 m dans le cœur', m.minOut < -0.5, m.minOut);
    await p.context().close();
  }
  // ---- 3 · les six évolutions : rayon et triangles
  {
    const p = await ouvre({ evo: 1 });
    const T = await p.evaluate(() => {
      const g = __g(),
        o = [];
      for (let e = 1; e <= 6; e++) {
        g.save.evo = e;
        g.ilCheck();
        o.push([e, g.getRI(), Math.round(g.coeurR(e)), g.getTIDX().length / 3, Math.round(g.getMH())]);
      }
      return o;
    });
    console.log('évolution · rayon · cœur · triangles du terrain · montagne :', JSON.stringify(T));
    ok(
      'rayons 200, 220, 240, 260, 280, 300',
      T.map(t => t[1]).join() === '200,220,240,260,280,300',
      T.map(t => t[1])
    );
    await p.context().close();
  }
  // ---- 4 · captures
  if (SHOT)
    for (const e of [1, 6]) {
      const p = await ouvre({ evo: e }, true);
      await p.evaluate(() => {
        const s = document.createElement('style');
        s.textContent = '.ath,#hud{display:none!important}';
        document.head.appendChild(s);
      });
      await p.evaluate(() => {
        // la vue du ciel, toute l'île : le joueur tenu très haut, la tête vers le bas
        const g = __g(),
          L = g.LB,
          R = g.getRI(),
          h = R * 1.75,
          z0 = 0;
        g.lob.fog.near = 5000; // pas de brume : l'île se lit d'en haut
        g.lob.fog.far = 6000;
        window.__hold && clearInterval(window.__hold);
        window.__hold = setInterval(() => {
          L.x = 0;
          L.z = z0;
          L.yaw = 0;
          L.pitch = -1.5707;
          L.y = h;
          L.vy = 0;
        }, 5);
      });
      await p.waitForTimeout(2500);
      await p.screenshot({ path: `shots/geants-ile-e${e}.png` });
      await p.context().close();
    }
  console.log(errs.length ? 'ERREURS\n' + [...new Set(errs)].join('\n') : 'aucune erreur de page');
  if (errs.length) bad++;
  console.log(bad ? bad + ' RATÉ' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
