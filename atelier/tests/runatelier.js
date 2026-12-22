// L'Atelier des bâtisseurs (ressources, 5/12/2026) : île neuve (Hall, Carrière, Atelier, Mairie, Sanctuaire), île d'avant (l'Atelier une fois), on entre, une maquette ouvre sa carte, le panneau (Bâtiments, Décors, Chantiers, Améliorer),
// bâtir paie les trois prix et pose, un décor coûte de l'Alzium et le rend, le Marteau ne bâtit plus, la vue du ciel (vert / rouge).   usage : ./mktest.sh puis node tests/runatelier.js   (SHOT=1 : captures shots/res-*.png)
const { chromium } = require('playwright');
const path = require('path');
const SHOT = !!process.env.SHOT;
(async () => {
  const b = await chromium.launch(
      SHOT
        ? {
            args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
          }
        : {}
    ),
    errs = [];
  let bad = 0;
  const ok = (nom, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nohv = true;
    window.__noguide = true;
    if (/3d/.test(location.pathname)) window.__keep = true;
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.goto('file://' + path.resolve(SHOT ? 'construit/test3d.html' : 'construit/test.html'));
  await p.waitForTimeout(1200);
  const G = (f, a) => p.evaluate(f, a);
  await G(() => {
    __g().save.hwAll = 1;
    document.getElementById('premV').hidden = true;
  });
  // ---- île neuve
  const t0 = await G(() => {
    const g = __g();
    return { ts: g.save.vil.map(B => B.t).sort(), atel: g.save.atel, n: g.save.vil.length };
  });
  ok(
    'île neuve : Hall, Carrière, Atelier, Mairie, Sanctuaire (et rien d’autre)',
    JSON.stringify(t0.ts) === JSON.stringify(['atelier', 'carriere', 'hall', 'mairie', 'sanct']),
    t0
  );
  // ---- île d'avant : l'Atelier arrive une fois, sans rien perdre
  const t1 = await G(() => {
    const g = __g();
    for (const B of g.save.vil.slice()) if (B.t === 'atelier' || B.t === 'carriere') g.vilTake(B);
    const avant = g.save.vil
      .map(B => B.t + B.x + B.z + (B.l || 1))
      .sort()
      .join();
    g.save.atel = 0;
    g.atelierInstall();
    const A = g.save.vil.filter(B => B.t === 'atelier').length,
      apres = g.save.vil
        .filter(B => B.t !== 'atelier' && B.t !== 'carriere')
        .map(B => B.t + B.x + B.z + (B.l || 1))
        .sort()
        .join();
    g.atelierInstall();
    return { A, A2: g.save.vil.filter(B => B.t === 'atelier').length, pareil: avant === apres, flag: g.save.atel };
  });
  ok('île d’avant : l’Atelier posé une fois, rien perdu', t1.A === 1 && t1.A2 === 1 && t1.pareil && t1.flag === 1, t1);
  // ---- on entre : un point dedans est un sol, les murs arrêtent
  const t2 = await G(() => {
    const g = __g(),
      B = g.save.vil.find(b => b.t === 'atelier'),
      dedans = g.vilMonde(B, 0, 0.3),
      mur = g.vilMonde(B, 3.1, 0),
      porte = g.vilMonde(B, 0, 1.8),
      cer = g.vilV.get(B.id).userData.cols;
    const hit = (x, z) => cer.some(o => Math.hypot(x - o[0], z - o[1]) < o[2]);
    return {
      sol: g.walkAt(dedans[0], dedans[1], 1e9) - B.y,
      mur: hit(mur[0], mur[1]),
      porte: hit(porte[0], porte[1]),
      dedansLibre: hit(dedans[0], dedans[1])
    };
  });
  ok(
    'on entre : le sol de la salle est à 1,1 m, le mur arrête, la porte est libre',
    Math.abs(t2.sol - 1.1) < 0.05 && t2.mur && !t2.porte && !t2.dedansLibre,
    t2
  );
  // ---- (V25.9) les maquettes se font une par une (les 13 d'un coup arrêtaient le jeu en approchant)
  const t2b = await G(async () => {
    const g = __g(),
      B = g.save.vil.find(b => b.t === 'atelier'),
      u = g.vilV.get(B.id).userData.atel,
      n = () => u.ms.filter(M => M.sig).length;
    u.ms.forEach(M => (M.sig = ''));
    u.pret = false;
    u.t = 0;
    let pire = 0,
      av = 0;
    const t0 = performance.now();
    while ((!u.pret || av < u.ms.length) && performance.now() - t0 < 12000) {
      await new Promise(r => requestAnimationFrame(r));
      pire = Math.max(pire, n() - av);
      av = n();
    }
    return { pire, faites: av, tot: u.ms.length };
  });
  ok(
    'les maquettes : une par image au plus, toutes faites',
    t2b.pire === 1 && t2b.tot === 13 && t2b.faites === 13,
    t2b
  );
  // ---- une maquette ouvre sa carte
  await G(() => {
    const g = __g(),
      B = g.save.vil.find(b => b.t === 'atelier'),
      u = g.vilV.get(B.id).userData,
      V = u.voir.find(v => v.k === 'maquette' && v.i === 2),
      q = g.vilMonde(B, V.a[0], V.a[1]);
    g.LB.x = q[0];
    g.LB.z = q[1];
    g.LB.y = g.walkAt(q[0], q[1], 1e9);
    g.LB.vy = 0;
  });
  await p.waitForTimeout(400);
  const t3 = await G(() => {
    const g = __g(),
      N = g.LB.near;
    if (N && N.k === 'maquette') g.lobAct(1);
    return {
      k: N && N.k,
      i: N && N.i,
      ouvert: !document.getElementById('batV').hidden,
      page: g.bpPage(),
      txt: document.getElementById('batV').innerText.slice(0, 200)
    };
  });
  ok(
    'une maquette : Action ouvre sa carte (nom, prix, Construire)',
    t3.k === 'maquette' &&
      t3.ouvert &&
      t3.page === 'carte' &&
      /CONSTRUIRE/i.test(t3.txt) &&
      /Musée|Maison|Hall/.test(t3.txt),
    t3
  );
  // ---- le panneau
  await G(() => {
    const g = __g();
    g.batFermer();
    g.batOuvrir('atelier', '', { B: g.save.vil.find(b => b.t === 'atelier') });
  });
  await p.waitForTimeout(500);
  const t4 = await G(() => {
    const t = document.getElementById('batV').innerText;
    return {
      bat: /bâtiments/i.test(t),
      dec: /décors/i.test(t),
      chan: /chantiers/i.test(t),
      am: /améliorer/i.test(t),
      t: t.slice(0, 80)
    };
  });
  ok('le panneau a Bâtiments / Décors / Chantiers / Améliorer', t4.bat && t4.dec && t4.chan && t4.am, t4);
  const t4b = await G(() => {
    const g = __g();
    g.batOuvrir('atelier', 'bat', { B: g.save.vil.find(b => b.t === 'atelier') });
    const t = document.getElementById('batV').innerText;
    const n = document.querySelectorAll('#batV .at-c').length;
    g.batOuvrir('atelier', 'dec', { B: g.save.vil.find(b => b.t === 'atelier') });
    const d = document.querySelectorAll('#batV .bp-r').length;
    g.batFermer();
    return { n, d, posé: /✓ posé/.test(t) };
  });
  ok('page Bâtiments (13 cartes, ✓ posé) et page Décors', t4b.n === 13 && t4b.d >= 8 && t4b.posé, t4b);
  // ---- bâtir paie les trois prix et pose (vrai paiement)
  const t5 = await G(() => {
    const g = __g(),
      s = g.save;
    s.dev = false;
    s.gold = 5000;
    s.az = 100;
    s.mb = 200;
    // (géants) la vue du ciel s'ouvre sur la place conseillée du plan (planSpot) : on la garde, comme un joueur qui n'y touche pas
    const spot = g.planSpot('maison').slice(0, 2);
    g.atelBatir('maison');
    const on = g.CIEL.on,
      ouvre = Math.hypot(g.CIEL.x - spot[0], g.CIEL.z - spot[1]) < 0.01; // (géants) la vue s'est ouverte sur la place conseillée
    g.CIEL.k = 1;
    g.cielOk();
    return {
      on,
      ouvre,
      spot,
      or: s.gold,
      az: s.az,
      mb: s.mb,
      maison: s.vil.some(B => B.t === 'maison'),
      ciel: g.CIEL.on
    };
  });
  ok(
    'bâtir : la vue du ciel s’ouvre, ✓ paie les trois prix et pose, la vue se ferme',
    t5.on && t5.ouvre && t5.or === 4850 && t5.az === 80 && t5.mb === 150 && t5.maison && !t5.ciel,
    t5
  );
  // pas assez : rien n'est pris
  const t5b = await G(() => {
    const g = __g(),
      s = g.save;
    s.az = 0;
    const r = g.atelEtat('musee');
    return { why: r.why };
  });
  ok('pas assez : « Il manque … »', /Il manque/.test(t5b.why), t5b);
  // ---- un décor : de l'Alzium, rendu quand on le range
  const t6 = await G(() => {
    const g = __g(),
      s = g.save;
    s.az = 100;
    const spot = [];
    for (let a = 0; a < 6.28 && !spot.length; a += 0.3)
      for (let r = 25; r < 70 && !spot.length; r += 3)
        if (!g.vilWhy('lanterne', Math.sin(a) * r, Math.cos(a) * r)) spot.push(Math.sin(a) * r, Math.cos(a) * r);
    g.atelDecor('lanterne');
    g.CIEL.x = spot[0];
    g.CIEL.z = spot[1];
    g.CIEL.k = 1;
    g.cielOk();
    const encore = g.CIEL.on,
      B = s.vil.find(b => b.t === 'lanterne'),
      apres = s.az;
    g.cielSortir();
    g.vilTake(B);
    return { encore, az: B.az, apres, rendu: s.az, or: s.gold };
  });
  ok(
    'un décor coûte de l’Alzium (pas d’or), reste en vue, et ranger le rend',
    t6.apres === 90 && t6.az === 10 && t6.rendu === 100 && t6.or === 4850 && t6.encore,
    t6
  );
  // ---- le Marteau ne bâtit plus
  const t7 = await G(() => {
    const g = __g(),
      n = g.save.vil.length;
    g.lobTool('marteau');
    g.LB.tx = 0;
    g.LB.tz = 40;
    g.lobAct(1);
    const r = { item: g.LB.item, n: g.save.vil.length === n, ciel: g.CIEL.on };
    g.lobTool('main');
    return r;
  });
  ok('le Marteau : plus de sélection, Action ne bâtit pas', t7.item === '' && t7.n && !t7.ciel, t7);
  // le Marteau déplace en vue du ciel
  const t7b = await G(() => {
    const g = __g(),
      B = g.save.vil.find(b => b.t === 'mairie');
    g.atelDeplacer(B);
    const on = g.CIEL.on && g.CIEL.kind === 'mairie',
      x0 = B.x;
    g.CIEL.x = B.x + 0.5;
    g.CIEL.z = B.z + 0.5;
    g.CIEL.k = 1;
    const why = g.vilWhy('mairie', g.CIEL.x, g.CIEL.z, false, B);
    g.cielOk();
    return { on, bouge: Math.abs(B.x - x0 - 0.5) < 0.02, why };
  });
  ok('le Marteau déplace : vue du ciel, le bâtiment change de place', t7b.on && t7b.bouge && !t7b.why, t7b);
  // ---- cielPoser vert / rouge
  await G(() => {
    const g = __g();
    g.cielPoser('musee', {});
    g.CIEL.x = 0;
    g.CIEL.z = 0;
  });
  await p.waitForTimeout(1400);
  const rouge = await G(() => ({ why: __g().CIEL.why, c: __g().lGhostM.color.getHex() }));
  await G(() => {
    const g = __g();
    for (let a = 0; a < 6.28; a += 0.3)
      for (let r = 40; r < 80; r += 4)
        if (!g.vilWhy('musee', Math.sin(a) * r, Math.cos(a) * r)) {
          g.CIEL.x = Math.sin(a) * r;
          g.CIEL.z = Math.cos(a) * r;
          g.CIEL.fx = g.CIEL.x;
          g.CIEL.fz = g.CIEL.z;
          return;
        }
  });
  await p.waitForTimeout(800);
  const vert = await G(() => ({
    why: __g().CIEL.why,
    c: __g().lGhostM.color.getHex(),
    ov: !document.getElementById('cielV').hidden
  }));
  ok(
    'cielPoser : rouge sur un bâtiment, vert sur un endroit libre',
    rouge.why && rouge.c === 0xff6b5a && !vert.why && vert.c === 0x7cf07a && vert.ov,
    { rouge, vert }
  );
  if (SHOT) {
    await p.screenshot({ path: 'shots/res-ciel.png' });
  }
  await G(() => __g().cielSortir());
  await p.waitForTimeout(SHOT ? 4000 : 1000);
  ok('✕ : la vue normale revient', await G(() => !__g().CIEL.on && document.getElementById('cielV').hidden));
  // ---- captures
  if (SHOT) {
    const vue = async (out, dist, h, pitch, ya, pre) => {
      await G(
        ([dist, h, pitch, ya]) => {
          const g = __g(),
            B = g.save.vil.find(b => b.t === 'atelier'),
            s = Math.sin(B.r),
            c = Math.cos(B.r),
            x = B.x + s * dist,
            z = B.z + c * dist,
            L = g.LB;
          g.save.dev = true;
          L.x = x;
          L.z = z;
          L.yaw = Math.atan2(x - B.x, z - B.z) + ya;
          L.pitch = pitch;
          L.y = g.walkAt(x, z, 1e9) + h;
          L.vy = 0;
          window.__hold && clearInterval(window.__hold);
          const y0 = L.y;
          window.__hold = setInterval(() => {
            L.y = y0;
            L.vy = 0;
          }, 8);
        },
        [dist, h, pitch, ya]
      );
      await p.waitForTimeout(2200);
      await p.screenshot({ path: out });
    };
    await vue('shots/res-atelier-dehors.png', 15, 3, -0.1, 0);
    await vue('shots/res-atelier-dedans.png', 1.2, 0, 0.02, 0);
    await G(() => __g().batOuvrir('atelier', 'bat', { B: __g().save.vil.find(b => b.t === 'atelier') }));
    await p.waitForTimeout(500);
    await p.screenshot({ path: 'shots/res-boutique.png' });
  }
  await p.waitForTimeout(300);
  ok('aucune erreur', errs.length === 0, errs.slice(0, 4));
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
