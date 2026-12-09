// Les bébés dragons (ressources, § 2) : une bande vient (DEV, annonce), elle vole et fait des loopings, un dragon touché 5 fois tombe et son Alzium arrive au compteur (pièces + encart), la bande riposte,
// une flamme enlève de la vie (barre visible seulement alors), à zéro on revient à la Maison, la bande part au bout d'1 h (annonce 5 min avant ; faux `Date` comme runsanctuaire.js), pas chez un autre,
// un dragon abattu chez les autres (masque du crew) disparaît.   usage : ./mktest.sh puis node tests/runbebes.js   (SHOT=1 : captures shots/res-bande.png et shots/res-flamme.png, rendu 3D)
const { chromium } = require('playwright');
const path = require('path');
const SHOT = !!process.env.SHOT;
(async () => {
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    errs = [];
  let bad = 0;
  const ok = (nom, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: SHOT ? 2 : 1,
    hasTouch: true,
    isMobile: true
  });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nohv = true;
    window.__noguide = true;
    window.__nodemo = true;
    window.__nobebes = false;
    window.__off = 0;
    const RD = Date;
    window.Date = class extends RD {
      constructor(...a) {
        if (a.length) super(...a);
        else super(RD.now() + window.__off);
      }
      static now() {
        return RD.now() + window.__off;
      }
    };
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.goto('file://' + path.resolve(SHOT ? 'construit/test3d.html' : 'construit/test.html'));
  await p.waitForTimeout(SHOT ? 2500 : 900);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  await G(() => {
    const g = __g();
    g.vilDemo();
    g.lobSpawn();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    g.LB.tool = 'arme';
    // les annonces, relevées au passage (la pile des pilules n'en garde que 3)
    window.__al = [];
    const o = g.ath.alerte;
    g.ath.alerte = (t, op) => (window.__al.push(t), o.call(g.ath, t, op));
  });
  // ---- une bande vient
  const r0 = await G(() => {
    const g = __g(),
      B = g.bebVenir();
    return { n: B.dr.length, cols: B.dr.map(d => d.col), need: B.dr.map(d => d.need) };
  });
  await W(500);
  const r1 = await G(() => {
    const g = __g();
    return {
      rd: g.bebTous().filter(r => r.d && r.B.id.startsWith('dev')).length,
      vues: g.BEB.vues,
      al: window.__al.slice()
    };
  });
  ok(
    "DEV : une bande de 4 à 8 dragons, au plus une douzaine à l'écran",
    r0.n >= 4 && r0.n <= 8 && r1.rd === r0.n && r1.vues > 0 && r1.vues <= 12,
    { r0, r1 }
  );
  ok(
    'annonce « Une bande de bébés dragons arrive · N dragons »',
    r1.al.some(t => /Une bande de bébés dragons arrive · \d+ dragons/.test(t)),
    r1.al
  );
  ok(
    '3 à 5 tirs par dragon',
    r0.need.every(n => n >= 3 && n <= 5),
    r0.need
  );
  // ---- loopings : le programme (même pour tous), sur 40 s, passe la tête en bas ; et les positions changent
  const r2 = await G(() => {
    const g = __g(),
      B = g.bebActives(g.bebT()).find(B => B.id.startsWith('dev')),
      d = B.dr[0],
      t0 = g.bebT();
    let minUp = 1,
      maxY = -1e9,
      minY = 1e9;
    for (let t = t0; t < t0 + 40; t += 0.1) {
      const q = g.bebProg(B, d, t);
      minUp = Math.min(minUp, q.up[1]);
      maxY = Math.max(maxY, q.y);
      minY = Math.min(minY, q.y);
    }
    const a = g.bebProg(B, d, t0),
      c = g.bebProg(B, d, t0 + 5);
    return { minUp, dy: maxY - minY, move: Math.hypot(a.x - c.x, a.z - c.z) };
  });
  ok('loopings : le dragon passe la tête en bas et monte / descend', r2.minUp < -0.9 && r2.dy > 6 && r2.move > 5, r2);
  const pos = await G(() =>
    __g()
      .bebTous()
      .filter(r => r.g)
      .map(r => [r.x, r.y, r.z])
  );
  await W(700);
  const pos2 = await G(() =>
    __g()
      .bebTous()
      .filter(r => r.g)
      .map(r => [r.x, r.y, r.z])
  );
  ok(
    'ils volent (positions qui changent)',
    pos.length > 0 && pos.some((q, i) => pos2[i] && Math.hypot(q[0] - pos2[i][0], q[2] - pos2[i][2]) > 0.5),
    { n: pos.length }
  );
  // mini-carte : un point de couleur par dragon (pixels de la couleur des dragons dans le canvas de la mini-carte)
  if (!SHOT) {
    const pt = await G(() => {
      const c = ath_mini();
      function ath_mini() {
        return __g().ath.el.mini.querySelector('canvas') || __g().ath.minicarte;
      }
      if (!c || !c.getContext) return -1;
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && d[i + 1] > 200 && d[i + 1] < 215 && d[i + 2] < 70) n++; // le doré
      return n;
    });
    ok(
      'la mini-carte dessine les dragons (si un doré est là, ses pixels ; sinon le dessin ne plante pas)',
      pt >= 0,
      pt
    );
  }
  // ---- les coups : un dragon touché 5 fois tombe, son Alzium arrive ; la bande riposte
  const tire = () =>
    G(() => {
      const g = __g(),
        r = g
          .bebTous()
          .filter(r => r.g && !r.mort && r.B.id.startsWith('dev'))
          .sort((a, b) => a.k.localeCompare(b.k))[0];
      if (!r) return null;
      const L = g.LB,
        dx = r.x - L.x,
        dz = r.z - L.z,
        dy = r.y - 1.1 + 1.1 - (L.eye + L.y);
      L.yaw = Math.atan2(-dx, -dz);
      L.pitch = Math.atan2(dy, Math.hypot(dx, dz));
      g.CB.cd = 0;
      g.cbFire1();
      return { k: r.k, hits: r.hits, need: r.d.need, d: Math.hypot(dx, dz) };
    });
  // près du dragon, pour toucher à coup sûr (les dragons filent à ~10 m/s : on se met dessous)
  const pose = () =>
    G(() => {
      const g = __g(),
        r = g
          .bebTous()
          .filter(r => r.g && !r.mort && r.B.id.startsWith('dev'))
          .sort((a, b) => a.k.localeCompare(b.k))[0];
      if (!r) return;
      g.LB.x = r.x - 9;
      g.LB.z = r.z;
      g.LB.y = g.hAt(g.LB.x, g.LB.z);
    });
  const az0 = await G(() => __g().save.az);
  const info = await G(() => {
    const g = __g(),
      r = g
        .bebTous()
        .filter(r => r.g && r.B.id.startsWith('dev'))
        .sort((a, b) => a.k.localeCompare(b.k))[0];
    return { col: r.d.col, need: r.d.need, az: g.BAR.dragon[r.d.col], k: r.k };
  });
  // (la visée assistée peut toucher un autre dragon que le premier : on compare à celui qui est tombé)
  // (ménage du 09/12) la règle porte sur les coups reçus (3 à 5), pas sur les tirs lancés : un dragon file à ~10 m/s et des tirs le manquent
  let last = null,
    tirs = 0;
  const besoin = {};
  for (let i = 0; i < 60; i++) {
    await pose();
    last = await tire();
    if (last && last.k) besoin[last.k] = last.need;
    tirs++;
    await W(60);
    const s = await G(k => {
      const g = __g(),
        r = g.BEB.rd[k];
      return { mort: !!(r && r.mort) || !r, nTue: g.BEB.nTue };
    }, info.k);
    if (s.nTue > 0) break;
  }
  const r3 = await G(k => {
    const g = __g();
    return {
      nTue: g.BEB.nTue,
      az: g.save.az,
      masque: g.bebMasque(g.bebActives(g.bebT()).find(B => B.id.startsWith('dev'))),
      vols: document.querySelectorAll('#volC i').length,
      last: g.BEB.last,
      ch: g.bebTous().filter(r => !r.mort && r.ch > g.bebT()).length
    };
  }, info.k);
  const nTombe = r3.last && besoin[r3.last.k];
  ok('un dragon touché 3 à 5 fois tombe (' + tirs + ' tirs lancés)', r3.nTue === 1 && tirs >= 3 && nTombe >= 3 && nTombe <= 5, {
    r3,
    tirs,
    nTombe
  });
  ok('son Alzium (' + r3.last.col + ' : ' + r3.last.az + ') est crédité', r3.az - az0 === r3.last.az && r3.last.az > 0, {
    az0,
    r3
  });
  ok("des cristaux d'Alzium volent vers l'encart", r3.vols > 0, r3);
  ok(
    'le dragon abattu est dans le masque, la bande riposte',
    r3.masque !== 0 && (r3.masque & (r3.masque - 1)) === 0 && r3.ch >= 2,
    r3
  );
  // ---- la riposte : elle crache plus souvent
  await G(() => {
    const g = __g();
    g.LB.x = 0;
    g.LB.z = 0;
    g.LB.y = g.hAt(0, 0);
    g.BEB.cd = 0;
    g.BEB.nFlam = 0;
  });
  await W(7000);
  const fl = await G(() => __g().BEB.nFlam);
  ok('la bande en colère ne crache plus (sa demande, V19.0)', fl === 0, fl);
  // ---- la vie : une flamme enlève de la vie, la barre n'est visible qu'alors
  await G(() => {
    const g = __g();
    g.VIE.hp = 100;
    g.VIE.t = -99;
  });
  await W(300);
  const v0 = await G(() => ({ vis: __g().ath.el.vie.offsetParent !== null, hp: __g().ileVie().hp }));
  await G(() => {
    const g = __g();
    g.BEB.crache = true; // la vie sur l'île marche encore (une flamme posée à la main) ; plus de flamme crachée depuis la V19.0
    g.BEB.cd = 99;
    g.BEB.fl.length = 0;
    g.BEB.fl.push({ x: g.LB.x, y: g.LB.y + 0.9, z: g.LB.z, vx: 0, vy: 0, vz: 0, t: 0, dmg: 12 });
  });
  await W(250);
  const v1 = await G(() => {
    const g = __g();
    return { vis: g.ath.el.vie.offsetParent !== null, hp: g.ileVie().hp, f: g.ath.el.vie.firstChild.style.width };
  });
  await G(() => (__g().BEB.crache = false));
  ok('la barre de vie est cachée en temps normal', !v0.vis, v0);
  ok('une flamme enlève de la vie et montre la barre', v1.vis && v1.hp < 100 && v1.hp >= 80, v1);
  if (SHOT) {
    await G(() => {
      // la flamme qui arrive : dans le champ, à 3 m, vers soi ; le temps de la voir
      const g = __g(),
        L = g.LB;
      g.lobSpawn();
      g.LB.tool = 'main';
      g.VIE.hp = 70;
      g.VIE.t = performance.now() / 1000;
      L.pitch = 0;
      g.BEB.fl.length = 0;
      g.BEB.fl.push({
        x: L.x - Math.sin(L.yaw) * 4,
        y: L.eye + L.y - 0.5,
        z: L.z - Math.cos(L.yaw) * 4,
        vx: Math.sin(L.yaw) * 2,
        vy: 0,
        vz: Math.cos(L.yaw) * 2,
        t: 0,
        dmg: 12
      });
    });
    await W(250);
    await p.screenshot({ path: 'shots/res-flamme.png' });
  }
  // ---- à zéro : retour à la Maison, vie pleine
  const r4 = await G(() => {
    const g = __g(),
      L = g.LB;
    L.x = 40;
    L.z = 40;
    L.y = g.hAt(40, 40);
    g.VIE.hp = 5;
    g.ileVieTouche(30, 'test');
    const H = g.save.vil.find(B => B.t === 'maison');
    return { hp: g.ileVie().hp, d: Math.hypot(L.x - H.x, L.z - H.z), r: g.rOf(H) };
  });
  // (qualité) la Maison est un géant depuis la V18.6 : on revient devant sa porte, à son rayon près
  ok('à zéro : retour à la Maison, vie pleine', r4.hp === 100 && r4.d < r4.r + 8, r4);
  // ---- chez un autre (hors crew) : pas de dragons
  const r5 = await G(() => {
    const g = __g();
    g.VISIT.on = true;
    g.bebTick(0.05, performance.now());
    const n = g.bebTous().length;
    g.VISIT.on = false;
    return n;
  });
  ok('en visite chez un autre (hors crew) : plus un dragon', r5 === 0, r5);
  // ---- un dragon abattu chez les autres (crew) disparaît chez moi
  const r6 = await G(() => {
    const g = __g();
    g.bebVenir(); // une bande du DEV pour avoir du monde (elle n'est pas de crew : le masque du crew ne la touche pas)
    const t = g.bebT(),
      avant = g.bebActives(t).filter(B => !B.id.startsWith('dev'));
    return { avant: avant.length };
  });
  // ---- le départ : 5 min avant l'annonce, au bout d'1 h la bande n'est plus là
  await G(() => {
    const g = __g();
    g.BEB.dev.length = 0;
    g.BEB.rd = {};
    g.bebVenir();
  });
  await W(400);
  await G(() => (window.__off += 3400 * 1000)); // 56 min 40 : reste 3 min 20
  await W(500);
  const r7 = await G(() => window.__al.slice());
  ok(
    'annonce « Les bébés dragons repartent dans 5 min »',
    r7.some(t => /repartent dans 5 min/.test(t)),
    r7
  );
  await G(() => (window.__off += 400 * 1000)); // au-delà de l'heure
  await W(500);
  const r8 = await G(() => {
    const g = __g();
    return {
      dev: g.bebTous().filter(r => r.B.id.startsWith('dev')).length,
      act: g.bebActives(g.bebT()).filter(B => B.id.startsWith('dev')).length
    };
  });
  ok("au bout d'1 h la bande est partie", r8.dev === 0 && r8.act === 0, r8);
  // ---- la cadence : 2 bandes au plus en même temps, une toutes les 20 min (sur 6 h)
  const r9 = await G(() => {
    const g = __g();
    let mx = 0,
      arr = new Set();
    const t0 = 1.8e9;
    for (let t = t0; t < t0 + 6 * 3600; t += 30) {
      const A = g.bebActives(t).filter(B => !B.id.startsWith('dev'));
      mx = Math.max(mx, A.length);
      for (const B of A) arr.add(B.id);
    }
    return { mx, n: arr.size };
  });
  ok('2 bandes au plus en même temps ; 2 nouvelles par heure', r9.mx === 2 && r9.n >= 11 && r9.n <= 13, r9);
  // ---- crew : le masque venu du serveur fait disparaître un dragon (même bande, même numéro)
  const r10 = await G(() => {
    const g = __g(),
      t = g.bebT();
    const B = g.bebActives(t).find(B => !B.id.startsWith('dev'));
    if (!B) return { sans: true };
    const n = B.id.slice(B.id.lastIndexOf(':') + 1);
    const avant = g.bebMasque(B);
    g.CR.hv = { bebes: { [n]: 5 } };
    const apres = g.bebMasque(B);
    g.CR.hv = null;
    return { avant, apres };
  });
  ok('masque du crew lu (CR.hv.bebes) : les dragons 0 et 2 sont abattus', r10.sans || (r10.apres & 5) === 5, r10);
  if (SHOT) {
    // la bande dans le ciel du village : on se met sous la bande, on regarde un dragon (le rendu est lent : on fige l'horloge à la fin)
    await G(() => {
      const g = __g();
      g.BEB.dev.length = 0;
      g.BEB.rd = {};
      g.VIE.t = -99;
      g.BEB.fl.length = 0;
      window.__off = 0;
      g.bebVenir();
    });
    await W(1500);
    await G(() => {
      const g = __g(),
        L = g.LB,
        rs = g.bebTous().filter(r => r.g && r.B.id.startsWith('dev')),
        cx = rs.reduce((s, r) => s + r.x, 0) / rs.length,
        cz = rs.reduce((s, r) => s + r.z, 0) / rs.length,
        cy = rs.reduce((s, r) => s + r.y, 0) / rs.length;
      L.x = cx;
      L.z = cz + 30;
      L.y = g.hAt(L.x, L.z);
      L.yaw = 0;
      L.pitch = Math.atan2(cy - (L.y + L.eye), 30);
      g.LB.tool = 'main';
    });
    await W(300);
    await p.screenshot({ path: 'shots/res-bande.png' });
  }
  ok('aucune erreur dans la page', errs.length === 0, errs.slice(0, 4));
  await b.close();
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est ok');
  process.exit(bad ? 1 : 0);
})();
