// L'île vivante : la Mairie (là dès le début, posée toute seule dans une île d'avant sans rien écraser), les métiers (postes, répartition, effets), les villageois au travail,
// le Camp et ses troupes, la bulle d'un villageois, la répartition venue du serveur du crew.
// usage : ./mktest.sh puis node tests/runilevivante.js   (SHOT=1 : les 4 captures dans shots/vivante-*.png, avec le moteur d'aperçu)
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
  const ouvre = async (save, page) => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: page ? 2 : 1
    });
    await ctx.addInitScript(s => {
      if (s) localStorage.setItem('ile5-save', s);
      window.__autoPanel = false;
      window.__nohv = true;
      window.__noguide = true;
    }, save || '');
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
  // ---- une île neuve : la Mairie est là, sur sa parcelle ; la répartition de départ
  let p = await ouvre();
  let r = await p.evaluate(() => {
    const g = __g(),
      M = g.save.vil.filter(B => B.t === 'mairie');
    return {
      n: M.length,
      plot: M[0] && Math.hypot(M[0].x - g.planPlace('mairie', 1)[0], M[0].z - g.planPlace('mairie', 1)[1]) < 0.05, // (géants) sa place du plan
      p: g.save.met && g.save.met.p,
      camp: g.save.vil.some(B => B.t === 'camp'),
      rep: (({ carrier, ...r }) => r)(g.metRep()), // (ressources) le métier carrier a son propre test (runcarrieres.js)
      hab: g.metHab(),
      pnj: g.PAY.pnj.filter(N => !N.an).length
    };
  });
  ok(
    'île neuve : une Mairie, sur sa parcelle ; pas encore de Camp (évolution 2)',
    r.n === 1 && r.plot && r.p === 1 && !r.camp,
    r
  );
  ok(
    '5 habitants (4 + évolution 1 ; une île neuve n’a plus de Maison d’office), tous sur l’île en 3D',
    r.hab === 5 && r.pnj === 5,
    r
  );
  ok(
    // (ressources) une île neuve n'a plus que le Hall, une Carrière, l'Atelier, la Mairie et le Sanctuaire : ni Arsenal ni Marchand, donc un garde seulement
    'répartition de départ (île neuve : Hall, Carrière, Atelier, Mairie, Sanctuaire) : un garde',
    JSON.stringify(r.rep) === '{"mineur":0,"forgeron":0,"marchande":0,"porteur":0,"garde":1}',
    r.rep
  );
  await p.context().close();
  // ---- une île d'avant (évolution 3, mine niveau 3, sans Mairie ni Camp) : la Mairie et le Camp sont posés tout seuls, rien d'autre ne bouge
  const vieux = {
    shards: 300,
    lv: {},
    hwAll: 1,
    elAll: 1,
    gold: 1234,
    evo: 3,
    big: 1,
    demo: 1,
    vil: [
      { t: 'hall', x: 0, z: 0, r: 3.14, l: 3 },
      { t: 'maison', x: 0, z: -30, r: 0, l: 2 },
      { t: 'armes', x: 25.98, z: -15, r: -1.05, l: 3 },
      { t: 'marchand', x: 25.98, z: 15, r: -2.09, l: 2 },
      { t: 'mine', x: 0, z: 30, r: -3.14, l: 3 },
      { t: 'musee', x: -25.98, z: 15, r: -4.19, l: 2 },
      { t: 'fontaine', x: -15.5, z: 9.5, r: 0, c: 60 }
    ]
  };
  p = await ouvre(JSON.stringify(vieux));
  const G = f => p.evaluate(f);
  r = await G(() => {
    const g = __g(),
      s = g.save;
    return {
      mairie: s.vil.filter(B => B.t === 'mairie').length,
      camp: s.vil.filter(B => B.t === 'camp').length,
      or: s.gold,
      // (ressources) l'Atelier des bâtisseurs et une première Carrière sont aussi posés tout seuls sur une île d'avant (atelierInstall)
      // (géants) l'île d'avant est écartée autour du Hall une fois (lobby/plan.js, vilGeants) : mêmes bâtiments et mêmes niveaux, les places changent, rien ne se touche
      autres: s.vil
        .filter(B => !['mairie', 'camp', 'sanct', 'elem', 'atelier', 'carriere'].includes(B.t))
        .map(B => [B.t, B.l || 1]),
      touche: g.vilTouche(s.evo),
      geants: s.geants,
      p: s.met.p,
      niv: g.lvOf(s.vil.find(B => B.t === 'mairie'))
    };
  });
  ok(
    "île d'avant : la Mairie et le Camp posés une fois, au niveau 1",
    r.mairie === 1 && r.camp === 1 && r.p === 1 && r.niv === 1,
    r
  );
  ok(
    "île d'avant : rien d'écrasé (mêmes bâtiments et niveaux, même or ; les places s'écartent, rien ne se touche)",
    r.or === 1234 &&
      !r.touche &&
      r.geants === 1 &&
      JSON.stringify(r.autres.slice().sort()) ===
        JSON.stringify(
          vieux.vil
            .filter(B => B.t !== 'fontaine')
            .map(B => [B.t, B.t === 'maison' ? vieux.evo : B.l || 1]) // (crew céleste, V18.7) la Maison devient le palais, à la taille de l'évolution
            .sort()
        ),
    r
  );
  r = await G(() => {
    const g = __g();
    return {
      hab: g.metHab(),
      post: g.METIERS.filter(M => M.k !== 'carrier').map(M => g.metPostes(M.k)),
      rep: g.metRep(),
      lib: g.metLibres(g.metRep())
    };
  });
  ok(
    'évolution 3 : 8 habitants ; postes = moitié du niveau du bâtiment (Mine 3 → 2)',
    r.hab === 8 && r.post.join() === '2,2,1,1,2',
    r
  );
  // ---- changer la répartition (+ / −), les effets
  const per0 = await G(() => __g().HV.mine.per(3));
  r = await G(() => {
    const g = __g(),
      a = g.metChanger('mineur', 1),
      b = g.metChanger('mineur', 1),
      c = g.metChanger('forgeron', 1);
    return {
      a,
      b,
      c,
      rep: g.metRep(),
      lib: g.metLibres(g.metRep()),
      mine: g.metMine(),
      forge: g.metForge(),
      prix: g.metPrix(),
      per: g.HV.mine.per(3),
      sv: JSON.parse(localStorage.getItem('ile5-save')).met
    };
  });
  ok('+ : un 2e mineur ; au-delà des postes, refusé', r.a === true && r.b === false && r.rep.mineur === 2, r);
  ok(
    'effets : 2 mineurs + 1 porteur → récolte ×1,5 ; 2 forgerons → affûtage ×1,5 ; une marchande → prix ×0,95',
    r.mine === 1.5 && r.forge === 1.5 && r.prix === 0.95 && r.per === Math.round((per0 / 1.3) * 1.5),
    { r, per0 }
  );
  ok('la répartition est gardée dans la sauvegarde', r.sv && r.sv.r && r.sv.r.mineur === 2 && r.sv.t > 0, r.sv);
  r = await G(() => {
    const g = __g();
    // plus de libres : + refusé
    g.metChanger('garde', 1);
    const libres = g.metLibres(g.metRep()),
      plus = g.metChanger('marchande', 1);
    return { libres, plus, rep: g.metRep() };
  });
  ok('plus personne de libre : + refusé', r.libres === 0 && r.plus === false, r);
  await p.waitForTimeout(700);
  r = await G(() => {
    const g = __g(),
      c = k => g.PAY.pnj.filter(N => N.job && N.job.k === k).length;
    return {
      mineur: c('mineur'),
      forgeron: c('forgeron'),
      garde: c('garde'),
      porteur: c('porteur'),
      troupe: c('troupe'),
      libres: g.PAY.pnj.filter(N => !N.an && !N.job).length,
      outil: (g.PAY.pnj.find(N => N.job && N.job.k === 'mineur') || {}).job
    };
  });
  ok(
    'les villageois suivent la Mairie (2 mineurs, 2 forgerons, 2 gardes, 1 porteur, plus de libres) et le Camp a 3 troupes',
    r.mineur === 2 && r.forgeron === 2 && r.garde === 2 && r.porteur === 1 && r.libres === 0 && r.troupe === 3,
    r
  );
  // la Mairie monte de niveau : un poste de plus par bâtiment
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mairie');
    B.l = 2;
    return {
      post: g.METIERS.filter(M => M.k !== 'carrier').map(M => g.metPostes(M.k)),
      up: g.UPD.mairie[1](2),
      camp: g.UPD.camp[1](3)
    };
  });
  ok(
    'Mairie niveau 2 : +1 poste partout ; Améliorer dit « +1 », le Camp « 5 » troupes au niveau 3',
    r.post.join() === '3,3,2,2,3' && r.up === '+1' && r.camp === '5',
    r
  );
  // ---- le panneau de la Mairie : la ligne Villageois, la page Répartir (−, 2 / 3, +)
  await G(() => {
    const g = __g();
    g.metChanger('garde', -1);
    g.batOuvrir('mairie', 'postes');
  });
  await p.waitForTimeout(500);
  r = await G(() => ({
    l: [...document.querySelectorAll('#batV .mt-l')].map(e => e.dataset.k + ':' + e.querySelector('.mt-c').textContent),
    img: document.querySelectorAll('#batV .mt-g img').length,
    vide: document.querySelectorAll('#batV .mt-g i').length,
    haut: document.getElementById('batV').innerText.replace(/\s+/g, ' ').slice(0, 160)
  }));
  ok(
    'page Répartir : 5 lignes, les vrais villageois et les places vides en pointillé ; « 8 habitants · 1 libre » en haut',
    // (ressources) + la ligne des carriers (l'île d'avant a reçu une Carrière : 0 / 2, deux places vides de plus)
    r.l.length === 6 && r.img === 7 && r.vide === 8 && /8 habitants · 1 libre/.test(r.haut),
    r
  );
  const tap = async sel => {
    const q = await p.evaluate(s => {
      const e = document.querySelector(s).getBoundingClientRect();
      return [e.x + e.width / 2, e.y + e.height / 2];
    }, sel);
    await p.touchscreen.tap(q[0], q[1]);
    await p.waitForTimeout(250);
  };
  await tap('#batV [data-a=plus][data-m=marchande]');
  r = await G(() => __g().metRep().marchande);
  ok('toucher + sur la ligne du Marchand : une marchande de plus', r === 2, r);
  // ---- la bulle : près d'un villageois, une phrase ; puis elle part et il ne reparle pas tout de suite
  await G(() => __g().batFermer());
  await p.waitForTimeout(300);
  r = await G(() => {
    const g = __g(),
      N = g.PAY.pnj.find(N => N.job && N.job.k === 'forgeron');
    g.LB.x = N.x + 1.5;
    g.LB.z = N.z;
    g.PAR.next = 0;
    return 1;
  });
  await p.waitForTimeout(400);
  r = await G(() => ({
    vis: !document.getElementById('parole').hidden,
    t: document.getElementById('parole').textContent
  }));
  ok('près d’un villageois : une bulle avec une phrase', r.vis && r.t.length > 8, r);
  const t1 = r.t;
  await p.waitForTimeout(5200);
  r = await G(() => ({ vis: !document.getElementById('parole').hidden }));
  ok('elle s’en va après quelques secondes, et ne revient pas aussitôt', !r.vis, r);
  r = await G(() => {
    const g = __g(),
      L = new Set();
    for (let i = 0; i < 60; i++)
      L.add(g.parPhrase(g.PAY.pnj.find(N => N.job && N.job.k === 'mineur')).replace(/^Salut [^!]+! /, ''));
    return { n: L.size, nouv: g.parNouvelles() };
  });
  ok('des phrases variées (nouvelles, blagues du métier, conseils)', r.n >= 8, r);
  // ---- le serveur du crew : une répartition plus récente remplace la sienne ; une plus ancienne non
  await p.waitForTimeout(2600);
  r = await G(() => {
    const g = __g(),
      t = Date.now();
    g.metRecuChez({ metiers: { t: t - 864e5, mineur: 0, forgeron: 0, marchande: 0, porteur: 0, garde: 0 } });
    const a = JSON.stringify(g.metRep());
    g.metRecuChez({ metiers: { t: t + 1000, mineur: 1, forgeron: 1, marchande: 0, porteur: 0, garde: 3 } });
    return { a, b: g.metRep() };
  });
  ok(
    'crew : une répartition plus ancienne est ignorée, une plus récente est appliquée',
    !/"mineur":0,"forgeron":0/.test(r.a) && r.b.garde === 3 && r.b.marchande === 0,
    r
  );
  if (process.env.SHOT) await p.context().close();
  // ---- les captures (moteur d'aperçu) : l'île avec ses travailleurs, une bulle, la Mairie, le Camp
  if (process.env.SHOT) {
    p = await ouvre(
      JSON.stringify(
        Object.assign({}, vieux, { met: { r: { mineur: 2, forgeron: 2, marchande: 1, porteur: 1, garde: 2 }, t: 1 } })
      ),
      'test3d.html'
    );
    await p.evaluate(() => {
      const g = __g();
      for (const B of g.save.vil) if (['mairie', 'camp'].includes(B.t)) B.l = 3;
      g.vilRe && g.save.vil.filter(B => ['mairie', 'camp'].includes(B.t)).forEach(B => g.vilRe(B));
      g.pnjMake();
    });
    await p.waitForTimeout(800);
    const vue = async (f, a) => {
      await p.evaluate(f, a);
      await p.waitForTimeout(1600);
      await p.evaluate(() => document.querySelectorAll('.ath-alertes > *').forEach(e => e.remove()));
      await p.waitForTimeout(100);
    };
    // 1 · les travailleurs devant la Mine (pioches) et le porteur
    await vue(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'mine'),
        a = B.r,
        R = g.rOf(B) + 5.5,
        // on regarde les mineurs (à leur poste), le bâtiment derrière eux
        M = g.PAY.pnj.filter(N => N.job && N.job.k === 'mineur'),
        cx = M.reduce((s, N) => s + N.x, 0) / M.length,
        cz = M.reduce((s, N) => s + N.z, 0) / M.length;
      g.LB.x = B.x + Math.sin(a + 0.22) * R;
      g.LB.z = B.z + Math.cos(a + 0.22) * R;
      g.LB.yaw = Math.atan2(g.LB.x - (cx * 0.6 + B.x * 0.4), g.LB.z - (cz * 0.6 + B.z * 0.4));
      g.LB.pitch = 0.05;
      window.__noparole = true;
    });
    await p.screenshot({ path: 'shots/vivante-ile.png' });
    // 2 · une bulle : devant la marchande
    await vue(() => {
      const g = __g(),
        N = g.PAY.pnj.find(N => N.job && N.job.k === 'marchande');
      window.__noparole = false;
      N.parT = 0;
      g.PAR.next = 0;
      g.PAR.N = null;
      const a = Math.atan2(N.B.x - N.x, N.B.z - N.z) + Math.PI;
      g.LB.x = N.x + Math.sin(a) * 3;
      g.LB.z = N.z + Math.cos(a) * 3;
      g.LB.yaw = Math.atan2(g.LB.x - N.x, g.LB.z - N.z);
      g.LB.pitch = 0.08;
    });
    await p.screenshot({ path: 'shots/vivante-bulle.png' });
    // 3 · la Mairie : la page Répartir
    await vue(() => {
      const g = __g();
      window.__noparole = true;
      g.batOuvrir('mairie', 'postes');
    });
    await p.screenshot({ path: 'shots/vivante-mairie.png' });
    // 4 · le Camp et ses troupes
    await vue(() => {
      const g = __g();
      g.batFermer();
      const B = g.save.vil.find(B => B.t === 'camp'),
        R = 8.5;
      g.LB.x = B.x + Math.sin(B.r + 1.05) * R;
      g.LB.z = B.z + Math.cos(B.r + 1.05) * R;
      g.LB.yaw = Math.atan2(g.LB.x - B.x, g.LB.z - B.z);
      g.LB.pitch = 0.12;
    });
    await p.screenshot({ path: 'shots/vivante-camp.png' });
  }
  ok('aucune erreur de page', errs.length === 0, errs);
  console.log(`\n${n - bad} sur ${n} · ${bad} raté(s)`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
