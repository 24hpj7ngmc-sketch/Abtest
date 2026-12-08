// (V19.22) Sur son île d'essai : le point visé suit le milieu de l'écran, même loin (en vol aussi) ; creuser bien plus profond et dans la montagne, sans percer
// le dessous de l'île (save.creux, relu) ; l'eau (lobby/eau.js) : plus de nappe sous -0,75 m, on la verse, elle remplit un creux à plat, descend les pentes,
// tombe par le bord, une source coule, la sauvegarde se relit.
// usage : ./mktest.sh puis node tests/runeau.js   (≈ 10 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0;
  const ok = (nom, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok   ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nohv = true;
    window.__noguide = true;
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(1200);
  const G = (f, a) => p.evaluate(f, a);
  // 1. une vraie île : la nappe d'avant
  const v0 = await G(() => {
    document.getElementById('premV').hidden = true;
    const g = __g();
    g.eauTick(0.016);
    return { lw: g.EAU && g.EAUM.m.visible };
  });
  ok('vraie île : pas d’eau qui coule (la nappe d’avant)', v0.lw === false, v0);
  // son île d'essai
  await G(() => {
    window.ESSAI.essai = () => ({ sorte: 'mien', depart: 'max' });
    const g = __g();
    g.lobTool('main');
    g.lobTool('pelle');
    g.eauTick(0.016);
  });
  const v1 = await G(() => {
    const g = __g();
    return {
      eau: g.EAUM.m.visible,
      chips: [...document.querySelectorAll('.ath-sous .ath-chip')].map(b => b.dataset.k)
    };
  });
  ok('île d’essai : la nappe d’avant s’en va, l’onglet Eau est là', v1.eau && v1.chips.includes('p:eau'), v1);
  // 2. la visée : en vol, à 40 m au-dessus du sol, regard un peu penché : le point visé est loin, là où le regard touche le sol
  const vi = await G(() => {
    const g = __g(),
      L = g.LB;
    L.x = -120;
    L.z = 60;
    L.y = g.hAt(L.x, L.z) + 40;
    L.yaw = 0.4;
    L.pitch = -0.35;
    g.lobAim();
    const d = Math.hypot(L.tx - L.x, L.tz - L.z),
      ey = L.y + L.eye,
      dv = d / Math.cos(L.pitch),
      yr = ey + Math.sin(L.pitch) * dv;
    return { d, ecart: Math.abs(yr - g.hAt(L.tx, L.tz)) };
  });
  ok('visée : le milieu de l’écran, loin (plus de 16 m), sur le sol', vi.d > 60 && vi.ecart < 0.3, vi);
  // 3. creuser profond (au milieu de la prairie)
  const P = [-120, 60];
  const cr = await G(P => {
    const g = __g();
    g.pelleChoix('p:sculpter');
    g.LB.mode = 'down';
    const h0 = g.hAt(P[0], P[1]);
    for (let k = 0; k < 30; k++) g.pelleCoup(P[0], P[1], k === 0);
    const h1 = g.hAt(P[0], P[1]);
    g.terrSave();
    const i = Math.round((P[0] + 480) / 4),
      j = Math.round((P[1] + 480) / 4),
      q = i + j * 241,
      th = g.TH[q],
      T = g.terrMigre(g.save.terr),
      terr = T.charCodeAt(q),
      creux = g.save.creux || '';
    // relire : save.terr (−3 m au plus bas) puis save.creux
    const A = Float32Array.from(g.TH);
    for (let k = 0; k < g.TH.length; k++) g.TH[k] = Math.max(-3, (T.charCodeAt(k) - 77) / 4);
    g.creuxLire(g.save.creux);
    let diff = 0;
    for (let k = 0; k < A.length; k++) diff = Math.max(diff, Math.abs(A[k] - g.TH[k]));
    g.terrDraw();
    return { h0, h1, th, terr, lc: creux.length, diff };
  }, P);
  ok('creuser : bien plus bas que −3 m (une petite île est mince à 134 m du centre : −29 m)', cr.h1 < cr.h0 - 25, cr);
  ok(
    'sauvegarde : save.terr garde −3 m (une version d’avant le relit), save.creux le reste',
    cr.terr === 65 && cr.lc > 0,
    cr
  );
  ok('save.creux se relit tel quel', cr.diff < 0.13, cr);
  // 4. jamais à travers le dessous de l'île : près du bord, le fond s'arrête au-dessus de la roche
  const bo = await G(() => {
    const g = __g(),
      r = g.RI - 9,
      x = r * 0.6,
      z = r * 0.8;
    g.pelleChoix('p:taille'); // grand
    for (let k = 0; k < 120; k++) g.pelleCoup(x, z, k === 0);
    const h = g.hAt(x, z);
    g.pelleChoix('p:annul');
    while (g.PELLE.taille !== 1) g.pelleChoix('p:taille');
    return { h, roche: g.sousIle(r) };
  });
  ok('près du bord : le trou s’arrête au-dessus de la roche sous l’île', bo.h > bo.roche + 2.5 && bo.h < -3, bo);
  // 5. dans la montagne : plus seulement 3 m
  const mo = await G(() => {
    const g = __g();
    let q = 0;
    for (let k = 0; k < g.MH.length; k++) if (g.MH[k] > g.MH[q] && !g.TLOCK[k]) q = k;
    const x = g.VPX[q],
      z = g.VPZ[q],
      h0 = g.hAt(x, z);
    for (let k = 0; k < 20; k++) g.pelleCoup(x, z, k === 0);
    const h1 = g.hAt(x, z);
    g.pelleChoix('p:annul');
    return { mh: g.MH[q], h0, h1 };
  });
  ok('creuser dans la montagne : plus de 10 m', mo.mh > 10 && mo.h1 < mo.h0 - 10, mo);
  // 5 bis. monter une montagne : bien plus haut que 32 m, sauvegardée et relue
  const ha = await G(() => {
    const g = __g(),
      x = -90,
      z = 110;
    g.LB.mode = 'up';
    const h0 = g.hAt(x, z);
    for (let k = 0; k < 60; k++) g.pelleCoup(x, z, k === 0);
    const h1 = g.hAt(x, z);
    g.terrSave();
    const A = Float32Array.from(g.TH),
      T = g.terrMigre(g.save.terr);
    for (let k = 0; k < g.TH.length; k++) g.TH[k] = Math.max(-3, Math.min(32, (T.charCodeAt(k) - 77) / 4));
    g.creuxLire(g.save.creux);
    let diff = 0;
    for (let k = 0; k < A.length; k++) diff = Math.max(diff, Math.abs(A[k] - g.TH[k]));
    g.terrDraw();
    g.pelleChoix('p:annul');
    g.LB.mode = 'down';
    return { h0, h1, diff };
  });
  ok('monter : plus de 50 m d’un seul endroit (avant : 30 m au plus)', ha.h1 > ha.h0 + 50, ha);
  ok('la montagne se relit telle quelle (save.creux)', ha.diff < 0.13, ha);
  // 6. l'eau : verser dans le trou du 3, elle se pose à plat
  const la = await G(P => {
    const g = __g();
    g.pelleChoix('p:eau');
    g.pelleChoix('p:everser');
    for (let k = 0; k < 6; k++) g.pelleCoup(P[0], P[1], k === 0);
    const vol = () => {
      let v = 0;
      for (let k = 0; k < g.EAU.W.length; k++) v += g.EAU.W[k];
      return v;
    };
    const v0 = vol();
    for (let k = 0; k < 400; k++) g.eauPas();
    g.eauDessin();
    let lo = 1e9,
      hi = -1e9,
      n = 0;
    for (let k = 0; k < g.EAU.W.length; k++)
      if (g.EAU.W[k] > 0.2 && Math.hypot(g.VPX[k] - P[0], g.VPZ[k] - P[1]) < 14) {
        const s = g.HTT[k] + g.EAU.W[k];
        lo = Math.min(lo, s);
        hi = Math.max(hi, s);
        n++;
      }
    // le lac du palier 4 (rempli une fois, à −0,75 m)
    let lac = 0;
    for (let k = 0; k < g.EAU.W.length; k++) if (g.MH[k] < -0.5 && g.EAU.W[k] > 0.5) lac++;
    return { v0, v1: vol(), n, plat: hi - lo, dessin: g.EAUM.n, lac, eauLac: g.save.eauLac };
  }, P);
  ok('verser : l’eau remplit le trou, toute plate', la.n > 3 && la.plat < 0.15, la);
  ok('l’eau ne se perd pas dans un trou', la.v1 > la.v0 * 0.9, la);
  ok('la nappe est dessinée', la.dessin > 0, la);
  ok('le lac du palier 4 est rempli (une fois)', la.lac > 20 && la.eauLac === 1, la);
  // 7. elle descend les pentes (sur la montagne)
  const pe = await G(() => {
    const g = __g();
    g.eauVider();
    let q = 0;
    for (let k = 0; k < g.MH.length; k++) if (g.MH[k] > g.MH[q] && !g.TLOCK[k]) q = k;
    const x = g.VPX[q] + 30,
      z = g.VPZ[q];
    g.eauCoup(x, z, 'verser', 6.4);
    const moy = () => {
      let s = 0,
        v = 0;
      for (let k = 0; k < g.EAU.W.length; k++)
        if (g.EAU.W[k] > 0) {
          s += g.HTT[k] * g.EAU.W[k];
          v += g.EAU.W[k];
        }
      return v ? s / v : 0;
    };
    const h0 = moy();
    for (let k = 0; k < 60; k++) g.eauPas();
    return { h0, h1: moy() };
  });
  ok('l’eau descend la pente', pe.h1 < pe.h0 - 2, pe);
  // 8. au bord de l'île, elle tombe dans le vide
  const vd = await G(() => {
    const g = __g();
    g.eauVider();
    const r = g.RI - 10;
    g.eauCoup(r, 0, 'verser', 12);
    let v0 = 0,
      v1 = 0;
    for (const w of g.EAU.W) v0 += w;
    for (let k = 0; k < 300; k++) g.eauPas();
    for (const w of g.EAU.W) v1 += w;
    return { v0, v1 };
  });
  ok('au bord : l’eau s’en va par-dessus bord', vd.v1 < vd.v0 * 0.7, vd);
  // 9. une source coule, puis s'enlève ; la sauvegarde se relit
  const so = await G(P => {
    const g = __g();
    g.eauVider();
    g.pelleChoix('p:esource');
    g.pelleCoup(P[0], P[1], true);
    const n1 = g.EAU.src.length;
    for (let k = 0; k < 40; k++) g.eauPas();
    let v = 0;
    for (const w of g.EAU.W) v += w;
    g.eauSauve();
    const t = g.save.eau,
      s = JSON.stringify(g.save.sources);
    const A = Float32Array.from(g.EAU.W);
    g.eauLire(t);
    let diff = 0;
    for (let k = 0; k < A.length; k++) diff = Math.max(diff, Math.abs(A[k] - g.EAU.W[k]));
    g.pelleCoup(P[0] + 1, P[1], true);
    return { n1, v, s, diff, n2: g.EAU.src.length, lt: t.length };
  }, P);
  ok('Source : elle coule', so.n1 === 1 && so.v > 5, so);
  ok('sauvegarde de l’eau : relue (au huitième de mètre)', so.diff <= 0.07 && so.s.length > 4, so);
  ok('un appui sur la source l’enlève', so.n2 === 0, so);
  ok('aucune erreur dans la page', !errs.length, errs);
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
