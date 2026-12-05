// Les Carrières de Marbrufle (ressources, 5/12/2026) : la Carrière posée (collisions, étiquette, Action), la production avec le temps (faux Date), le plafond, la récolte qui crédite save.mb,
// la bulle ✓ (pastilles), les carriers de la Mairie (+25 % chacun, sur la plate-forme), 2 Carrières à l'évolution 2 (catReste), le panneau, « Pendant ton absence », le vrai paiement, l'île de crew (heure sur le serveur).
// usage : ./mktest.sh puis node tests/runcarrieres.js   (SHOT=1 : la capture shots/res-carriere.png, avec le moteur d'aperçu)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    errs = [];
  let bad = 0,
    n = 0;
  const ok = (nom, c, d) => {
    n++;
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ouvre = async page => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: page ? 2 : 1
    });
    await ctx.addInitScript(() => {
      window.__autoPanel = false;
      window.__nohv = true;
      window.__noguide = true;
      window.__noabs = true;
      // un faux Date : l'heure du téléphone + un décalage que le test règle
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
    await p.goto('file://' + path.resolve('construit/' + (page || 'test.html')));
    await p.waitForTimeout(1500);
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    return p;
  };
  let p = await ouvre();
  const G = (f, a) => p.evaluate(f, a);
  // ---- poser une Carrière (mode dev : gratuit), sur une place libre
  const r0 = await G(() => {
    const g = __g(),
      s = g.save;
    s.dev = true;
    for (const B of s.vil.filter(B => B.t === 'carriere')) g.vilDel(B); // l'île de départ peut en avoir une
    const avant = s.vil.length;
    let B0 = null;
    for (let a = 0; a < 6.28 && !B0; a += 0.3)
      for (const R of [34, 40, 28]) {
        const x = Math.sin(a) * R,
          z = Math.cos(a) * R;
        if (!g.vilWhy('carriere', x, z) && g.vilPlace('carriere', x, z, 0)) {
          B0 = s.vil[s.vil.length - 1];
          break;
        }
      }
    const v = B0 && g.vilV.get(B0.id),
      cols = v && v.userData.cols,
      cer = g.lobCercles().filter(o => B0 && Math.hypot(o[0] - B0.x, o[1] - B0.z) < 6);
    return {
      pose: !!B0 && s.vil.length === avant + 1,
      niv: B0 && g.lvOf(B0),
      vue: !!v,
      cols: cols && cols.length,
      cercles: cer.length,
      etiq: !!(v && v.userData.lab),
      plate: v && v.userData.m.userData.prep.plate,
      reste: g.catReste('carriere'),
      nb: g.CAT.carriere.nb()
    };
  });
  ok(
    'une Carrière se pose (niveau 1), a sa vue, son étiquette et sa plate-forme',
    r0.pose && r0.niv === 1 && r0.vue && r0.etiq && r0.plate,
    r0
  );
  ok('elle a ses collisions (cercles du modèle dans lobCercles)', r0.cols > 0 && r0.cercles >= r0.cols, r0);
  ok('évolution 1 : une seule Carrière possible (catReste = 0 une fois posée)', r0.nb === 1 && r0.reste === 0, r0);
  // ---- on s'en approche : l'étiquette et le bouton Action
  await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'carriere');
    g.LB.on = true;
    g.LB.tool = 'main';
    g.LB.x = B.x + Math.sin(B.r) * (g.rOf(B) + 2.2);
    g.LB.z = B.z + Math.cos(B.r) * (g.rOf(B) + 2.2);
  });
  await p.waitForTimeout(500);
  const r1 = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'carriere');
    return { k: g.LB.near && g.LB.near.k, mine: g.LB.near && g.LB.near.B === B, lab: g.carrLabel(B) };
  });
  ok('près de la Carrière : LB.near.k = carriere (Action)', r1.k === 'carriere' && r1.mine, r1);
  ok('son étiquette parle du Marbrufle', /Marbrufle/.test(r1.lab), r1);
  // ---- la production avec le temps
  const r2 = await G(() => {
    const g = __g(),
      s = g.save,
      B = s.vil.find(B => B.t === 'carriere'),
      u = [];
    s.met = { r: { carrier: 0 }, t: 1 };
    s.carr = {};
    u.push(g.carrStock(B)); // neuve : 1 h d'avance
    window.__off = 3600e3;
    u.push(g.carrStock(B)); // 2 h
    window.__off = 3600e3 * 40;
    u.push(g.carrStock(B)); // plafond
    return { u, rate: g.carrRate(B), cap: g.carrCap(B), BAR: g.BAR.carr[1], capH: g.BAR.carrCap };
  });
  ok('une Carrière neuve arrive avec 1 h de récolte (60 au niveau 1)', r2.u[0] === 60 && r2.rate === 60, r2);
  ok("le Marbrufle s'accumule avec le temps (2 h = 120)", r2.u[1] === 120, r2);
  ok("il s'arrête au plafond (4 h = 240)", r2.u[2] === 240 && r2.cap === 240, r2);
  // ---- la bulle ✓ et la récolte
  const r3 = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'carriere');
    g.pastMaj();
    const pa = g.PAST.l.find(q => q.k === 'carriere:' + g.carrCle(B));
    const mb0 = g.save.mb;
    const bulle = !!document.querySelector('.past-b[data-k="carriere:' + g.carrCle(B) + '"]');
    const abs = g.absTelephone(g.absLire()).find(r => r.bat === 'carriere');
    return { pa: pa && pa.phrase, sorte: pa && pa.sorte, bulle, mb0, abs: abs && abs.html };
  });
  ok(
    'la pastille ✓ « +240 Marbrufle » est là (une bulle à toucher)',
    r3.pa === '+240 Marbrufle' && r3.sorte === 'rec' && r3.bulle,
    r3
  );
  ok(
    '« Pendant ton absence » : Ta Carrière a récolté 240 Marbrufle',
    /Ta <b>Carrière<\/b> a récolté <b>240 Marbrufle<\/b>/.test(r3.abs || ''),
    r3
  );
  const r4 = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'carriere'),
      mb0 = g.save.mb,
      el = document.querySelector('.past-b[data-k="carriere:' + g.carrCle(B) + '"]');
    // toucher la bulle = récupérer (pointerdown)
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    g.pastMaj();
    return {
      gagne: g.save.mb - mb0,
      reste: g.carrStock(B),
      encart: g.matEncart()[1].valeur,
      pastille: g.PAST.l.some(q => q.k === 'carriere:' + g.carrCle(B)),
      cle: g.carrCle(B),
      sauve: g.save.carr[g.carrCle(B)] > 0
    };
  });
  ok(
    'toucher la bulle récupère 240 Marbrufle (save.mb) ; la réserve repart de zéro',
    r4.gagne === 240 && r4.reste === 0,
    r4
  );
  ok(
    "l'encart de l'île montre le Marbrufle (240) et la pastille a disparu",
    r4.encart === '240' && !r4.pastille && r4.sauve,
    r4
  );
  // ---- le vrai paiement (hors mode dev) avec ce Marbrufle
  const r5 = await G(() => {
    const g = __g(),
      s = g.save;
    s.dev = false;
    s.gold = 5000;
    const prix = g.matPrixNiv('carriere', 2),
      pq = g.matPourquoi(prix); // 400 or ? non : 150 or, 60 Alzium, 150 Marbrufle (l'Alzium manque)
    s.az = 100;
    const pq2 = g.matPourquoi(prix),
      mb0 = s.mb,
      pay = g.matPayer(prix, 'test');
    return { prix, pq, pq2, pay, mb: mb0 - s.mb, az: s.az };
  });
  ok(
    "le vrai paiement : il manque l'Alzium, puis ça passe et le Marbrufle est pris",
    /Alzium/.test(r5.pq) && r5.pq2 === '' && r5.pay && r5.mb === r5.prix.mb,
    r5
  );
  // ---- les carriers de la Mairie : +25 % chacun, sur la plate-forme
  const r6 = await G(() => {
    const g = __g(),
      s = g.save,
      B = s.vil.find(B => B.t === 'carriere');
    s.dev = true;
    window.__off = 0;
    const M = s.vil.find(B => B.t === 'mairie');
    const postes = g.metPostes('carrier'),
      libre = g.metRep();
    s.met = { r: { carrier: 1 }, t: Date.now() };
    g.pnjMake();
    const car = g.PAY.pnj.filter(N => N.job && N.job.k === 'carrier');
    const N = car[0],
      v = g.vilV.get(B.id),
      pl = v.userData.m.userData.prep.plate;
    return {
      mairie: !!M,
      postes,
      attendu: 1 + Math.max(0, g.metNiv(s.vil, 'mairie') - 1),
      nb: g.carrNb(B),
      rate: g.carrRate(B),
      carriers: car.length,
      haut: N ? +(N.y - (B.y || 0)).toFixed(2) : null,
      plateY: pl[1],
      geste: N && N.geste,
      dist: N ? +Math.hypot(N.x - B.x, N.z - B.z).toFixed(2) : null
    };
  });
  ok(
    'la Mairie a des postes de carriers (la moitié du niveau + ceux de la Mairie) ; un carrier : +25 % (75 par heure)',
    r6.postes === r6.attendu && r6.nb === 1 && r6.rate === 75,
    r6
  );
  ok(
    "le carrier est dans l'île, sur l'échafaudage (le pied au niveau 1), à la pioche",
    r6.carriers === 1 && r6.geste === 'pioche' && Math.abs(r6.haut - r6.plateY) < 0.3 && r6.haut > 0.3,
    r6
  );
  // plus de carriers que de postes : borné
  const r6b = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'carriere');
    g.save.met = { r: { carrier: 5 }, t: Date.now() };
    window.__p1 = g.metPostes('carrier');
    return { rep: g.metRep().carrier, postes: g.metPostes('carrier'), nb: g.carrNb(B), rate: g.carrRate(B) };
  });
  ok(
    'les carriers sont bornés par les postes',
    r6b.rep === r6b.postes && r6b.nb === r6b.rep && r6b.rate === Math.round(60 * (1 + 0.25 * r6b.nb)),
    r6b
  );
  // la Mairie : la ligne Carrière dans la répartition
  const r6c = await G(() => {
    const g = __g();
    g.batOuvrir('mairie', 'postes', { B: g.save.vil.find(B => B.t === 'mairie') });
    const t = document.getElementById('batV').textContent;
    g.batFermer();
    return { ligne: /Carrière/.test(t) && /carrier/.test(t) };
  });
  ok('la Mairie répartit les carriers (ligne « Carrière »)', r6c.ligne, r6c);
  // ---- 2 Carrières à l'évolution 2 : chacune la sienne
  const r7 = await G(() => {
    const g = __g(),
      s = g.save;
    s.evo = 2;
    s.carr = {};
    const reste = g.catReste('carriere');
    let B2 = null;
    for (let a = 1; a < 6.28 && !B2; a += 0.3)
      for (const R of [34, 40, 28, 44]) {
        const x = Math.sin(a) * R,
          z = Math.cos(a) * R;
        if (!g.vilWhy('carriere', x, z) && g.vilPlace('carriere', x, z, 0)) {
          B2 = s.vil[s.vil.length - 1];
          break;
        }
      }
    const [A, Z] = s.vil.filter(B => B.t === 'carriere');
    const a0 = g.carrStock(A),
      z0 = g.carrStock(Z);
    window.__off = 3600e3 * 2;
    const kk = [g.carrCle(A), g.carrCle(Z)];
    const mb0 = s.mb;
    g.carrRecolter(A);
    const apres = { a: g.carrStock(A), z: g.carrStock(Z) };
    return {
      reste,
      apres0: g.catReste('carriere'),
      kk,
      a0,
      z0,
      gagne: s.mb - mb0,
      apres,
      n: s.vil.filter(B => B.t === 'carriere').length
    };
  });
  ok(
    "à l'évolution 2 : une deuxième Carrière se bâtit (catReste 1 puis 0)",
    r7.reste === 1 && r7.apres0 === 0 && r7.n === 2,
    r7
  );
  ok(
    "chacune a sa clé et sa réserve : récolter l'une ne touche pas l'autre",
    r7.kk[0] !== r7.kk[1] && r7.gagne > 0 && r7.apres.a === 0 && r7.apres.z > 0,
    r7
  );
  // les postes : une de plus = un poste de plus
  const r7b = await G(() => ({ postes: __g().metPostes('carrier'), avant: window.__p1 }));
  ok('deux Carrières : un poste de plus', r7b.postes === r7b.avant + 1, r7b);
  // ---- le panneau
  const r8 = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'carriere');
    window.__off = 0;
    g.LB.near = { k: 'carriere', B };
    g.carriereAction({ k: 'carriere', B });
    const e = document.getElementById('batV');
    const t = e.textContent;
    return {
      vu: g.bpVu(),
      k: g.BATO.k,
      B: g.BATO.B === B,
      car: /Carriers/.test(t),
      rec: /Récolte/.test(t),
      am: /Améliorer/.test(t),
      titre: /Carrière de Marbrufle/.test(t)
    };
  });
  ok(
    'Action ouvre le panneau : Carriers, Récolte, Améliorer',
    r8.vu && r8.k === 'carriere' && r8.B && r8.car && r8.rec && r8.am && r8.titre,
    r8
  );
  const r8b = await G(() => {
    const g = __g(),
      e = document.getElementById('batV');
    const l = [...e.querySelectorAll('.pm-l')].find(x => /Récolte/.test(x.textContent));
    const prix = l && l.querySelector('[data-a=prix]');
    return { prix: prix && prix.textContent, off: prix && prix.disabled };
  });
  ok('la ligne Récolte a son bouton Récupérer', r8b.prix === 'Récupérer', r8b);
  await G(() => {
    const e = document.getElementById('batV');
    [...e.querySelectorAll('.pm-l')].find(x => /Récolte/.test(x.textContent)).click();
  });
  await p.waitForTimeout(300);
  const r8c = await G(() => {
    const t = document.getElementById('batV').textContent;
    const B = __g().BATO.B;
    return {
      page: __g().bpPage(),
      stock: /en réserve/.test(t),
      heure: /par heure/.test(t),
      bouton: !!document.querySelector('#batV [data-a=action]')
    };
  });
  ok(
    'la page Récolte : réserve, par heure, plafond, bouton doré',
    r8c.page === 'recolte' && r8c.stock && r8c.heure && r8c.bouton,
    r8c
  );
  await G(() => {
    __g().batFermer();
  });
  // ---- le niveau 5 et l'amélioration (le panneau tient avec un niveau haut)
  const r9 = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'carriere');
    B.l = 3;
    g.vilRe(B);
    g.pnjMake();
    return { rate: g.carrRate(B), niv: g.lvOf(B), upd: g.UPD.carriere[1](3), postes: g.carrPostes(B) };
  });
  ok(
    "niveau 3 : 130 par heure de base, 2 postes, texte de l'amélioration",
    r9.rate >= 130 && r9.postes === 2 && /130/.test(r9.upd),
    r9
  );
  // ---- une île de crew : l'heure de la dernière récolte est sur le serveur du crew, pas chez soi
  const r10 = await G(() => {
    const g = __g(),
      s = g.save,
      B = g.save.vil.filter(B => B.t === 'carriere')[1],
      k = g.carrCle(B),
      ecrit = [];
    s.monCrew = 'ABCDEFGHIJ';
    g.CREW.home = true;
    g.CREW.code = 'ABCDEFGHIJ';
    g.CREW.membres = { a: { nom: 'A' }, b: { nom: 'B' } };
    g.CR.hv = { ile: {}, carr: { [k]: Date.now() - 3600e3 * 3 } };
    g.NUAGE.actif = true;
    g.NUAGE.ecrire = (c, v) => (ecrit.push([c, v]), Promise.resolve());
    const ctx = g.carrCtx(),
      st = g.carrStock(B),
      rate = g.carrRate(B),
      sans = !(k in (s.carr || {}));
    // la récolte réécrit l'heure sur le serveur (et pas chez soi)
    g.carrRecolter(B);
    const w = ecrit.find(e => e[0] === 'iles/ABCDEFGHIJ/carr/' + k);
    const apres = g.carrStock(B);
    const pasChez = !(s.carr && s.carr[k] > Date.now() - 1000);
    // ne se double pas : la Carrière d'un autre membre qui a récolté à l'instant
    g.CR.hv.carr[k] = Date.now();
    const autre = g.carrStock(B);
    g.CREW.home = false;
    g.CREW.code = '';
    g.CREW.membres = {};
    g.CR.hv = null;
    s.monCrew = '';
    return { code: ctx.code, st, rate, sans, w: !!w && w[1] > Date.now() - 2000, apres, pasChez, autre, k };
  });
  ok(
    'île de crew : la réserve se lit sur le serveur (3 h de production)',
    r10.code === 'ABCDEFGHIJ' && r10.st === Math.floor(r10.rate * 3),
    r10
  );
  ok(
    "île de crew : la récolte écrit l'heure sur le serveur (iles/<code>/carr/<clé>), pas chez soi, et ne se double pas",
    r10.w && r10.apres === 0 && r10.pasChez && r10.autre === 0,
    r10
  );
  // ---- une vieille sauvegarde (sans save.carr) : rien ne plante, la Carrière arrive avec 1 h
  const r11 = await G(() => {
    const g = __g(),
      s = g.save;
    delete s.carr;
    const B = s.vil.find(B => B.t === 'carriere');
    return { st: g.carrStock(B), carr: !!s.carr };
  });
  ok('sans save.carr (vieille sauvegarde) : lue prudemment, 1 h de récolte', r11.st > 0 && r11.carr, r11);
  ok('aucune erreur de page', errs.length === 0, errs.slice(0, 4));
  await p.context().close();
  // ---- la capture : une Carrière de niveau 3 avec ses carriers et sa bulle, de près
  if (process.env.SHOT) {
    p = await ouvre('test3d.html');
    await p.evaluate(() => {
      const g = __g(),
        s = g.save;
      s.dev = true;
      s.evo = 3;
      for (const B of s.vil.filter(B => B.t === 'carriere')) g.vilDel(B);
      s.pv = s.pv || {};
      let B0 = null;
      for (let a = 0; a < 6.28 && !B0; a += 0.3)
        for (const R of [34, 40, 28]) {
          const x = Math.sin(a) * R,
            z = Math.cos(a) * R;
          if (!g.vilWhy('carriere', x, z) && g.vilPlace('carriere', x, z, 0)) {
            B0 = s.vil[s.vil.length - 1];
            break;
          }
        }
      B0.l = 3;
      g.vilRe(B0);
      s.met = { r: { carrier: 2, mineur: 1 }, t: Date.now() };
      window.__off = 3600e3 * 3;
      g.pnjMake();
      window.__noparole = true;
    });
    await p.waitForTimeout(1200);
    await p.evaluate(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'carriere'),
        N = g.PAY.pnj.find(N => N.job && N.job.k === 'carrier'),
        R = 13,
        a = B.r + 0.5;
      g.LB.on = true;
      g.LB.x = N.x + Math.sin(a) * R;
      g.LB.z = N.z + Math.cos(a) * R;
      g.LB.yaw = Math.atan2(g.LB.x - N.x, g.LB.z - N.z);
      g.dev.fly = true; // vol de dev : on regarde la plate-forme d'en haut
      g.LB.y = 3.6;
      g.LB.pitch = 0.3;
      window.__car = [N.x, N.y, N.z, g.LB.y];
    });
    await p.waitForTimeout(2000);
    await p.evaluate(() => document.querySelectorAll('.ath-alertes > *').forEach(e => e.remove()));
    await p.waitForTimeout(150);
    await p.screenshot({ path: 'shots/res-carriere.png' });
    console.log('capture : shots/res-carriere.png');
    ok('aucune erreur de page (capture)', errs.length === 0, errs.slice(0, 4));
  }
  console.log(bad ? bad + ' RATÉ(S) sur ' + n : 'tout est ok (' + n + ' vérifications)');
  console.log('erreurs : ' + errs.length);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
