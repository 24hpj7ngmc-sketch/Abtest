// La place des portails (chantier « jeux », morceau P ; depuis le chantier « citadelle », la place gardée est la PORTE de la Citadelle des portails : docs/CITADELLE-CONTRAT.md) : une seule place porte tous les portails de LGAMES et se déplace d'un bloc au Marteau, comme un bâtiment.
// vieille sauvegarde (la place (0, −46) d'avant la Citadelle passe à la porte par défaut (0, −44)) ; le geste (viser la Citadelle avec le Marteau prend la place entière, on vise, Poser) ;
// les portails bougent ensemble, à leur place du plan (CITPLAN) ; obstacles, sol aplani, chemins, arbres et « Trop près de la Citadelle des portails » suivent (on ne bâtit plus là où elle arrive, on peut là où elle était) ;
// rien dans save.vil (ni rangée, ni comptée) ; gardée au rechargement ; dans le paquet de l'île (crew, multi) et lue par islParse (une version d'avant l'ignore : type inconnu) ; en visite : l'île visitée a la sienne,
// le Marteau est refusé (visiteur, membre simple), accepté pour le chef et les adjoints ; 3 portails (une entrée de LGAMES ajoutée le temps du test), au plan ; aucune erreur de page.
// Capture : shots/place-deplacee.png (test3d).   usage : ./mktest.sh puis node tests/runplace.js (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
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
  // la page de test avec un jeu de plus : une fiche ajoutée avant le script de l'île (chantier jeux : jeux/<id>.js), sans toucher au code de l'île
  {
    const h = fs.readFileSync('construit/test.html', 'utf8'),
      fiche =
        "<script>(window.JEUX_FICHES = window.JEUX_FICHES || []).push({ id: 'essai', ordre: 3, nom: 'Essai', court: 'Ess', genre: 'Jeu d’essai' });</script>";
    if (h.indexOf('<body>') < 0) throw new Error('test.html sans <body>');
    fs.writeFileSync('construit/test-place3.html', h.replace('<body>', '<body>' + fiche));
  }
  const SAVE = '{"shards":300,"lv":{},"hwAll":1,"elAll":1,"gold":500}';
  const mkctx = async () => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(s => {
      // la sauvegarde de départ n'est posée qu'une fois : les pages neuves relisent ce que la première a gardé
      if (!localStorage.getItem('ile5-save') && !window.__sansSauve) localStorage.setItem('ile5-save', s);
      window.__keep = true;
      window.__autoPanel = false;
      window.__nodemo = true;
      window.__nohv = true;
      window.__noguide = true;
      window.__noabs = true;
    }, SAVE);
    // (ménage du 09/12) les pages servies en http (une adresse inventée) : Chromium vide parfois le stockage des pages file:// (« gardée au rechargement » ratait)
    await ctx.route('http://jv.test/**', r => {
      const f = path.resolve('construit', decodeURIComponent(new URL(r.request().url()).pathname).slice(1));
      if (!f.startsWith(path.resolve('construit')) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, contentType: f.endsWith('.html') ? 'text/html' : 'application/octet-stream', body: fs.readFileSync(f) });
    });
    await ctx.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    return ctx;
  };
  let ctx = await mkctx();
  const ouvre = async fichier => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(fichier + ' ' + e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    await p.goto('http://jv.test/' + fichier);
    await p.waitForTimeout(900);
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    return p;
  };
  // l'état de la place vu de la page
  const etat = p =>
    p.evaluate(() => {
      const g = __g(),
        P = g.getPlace();
      return {
        save: g.save.place && { x: g.save.place.x, z: g.save.place.z, r: g.save.place.r },
        place: { x: P.x, z: P.z, r: P.r },
        centre: g.placeCentre(),
        G: g.LGAMES.map(G => ({
          id: G.id,
          x: G.x,
          z: G.z,
          ry: G.ry,
          vx: G.v.position.x,
          vz: G.v.position.z,
          vry: G.v.rotation.y,
          lx: G.lab.position.x,
          lz: G.lab.position.z
        })),
        lobs: g.LOBS.map(o => o.slice()),
        vil: g.save.vil.length,
        // chaque portail à sa place du plan (centre + repère local tourné de r), modèle et étiquette avec lui
        plan: (() => {
          const C = g.getCIT(),
            Q = g.CITPLAN(g.LGAMES.length, g.getCITE()),
            r = g.getPlace().r,
            s = Math.sin(r),
            c = Math.cos(r);
          return g.LGAMES.every((G, i) => {
            const q = Q.portails[i];
            return (
              Math.abs(G.x - (C.x + q.x * c + q.z * s)) < 0.01 &&
              Math.abs(G.z - (C.z - q.x * s + q.z * c)) < 0.01 &&
              Math.abs(G.ry - (q.ry + r)) < 1e-6 &&
              G.v.position.x === G.x &&
              G.v.position.z === G.z &&
              G.v.rotation.y === G.ry &&
              G.lab.position.x === G.x &&
              G.lab.position.z === G.z
            );
          });
        })()
      };
    });
  const E0 = 0.0001;
  // ---- 1. vieille sauvegarde : la place est posée à l'ancienne place
  let p = await ouvre('test.html');
  let e = await etat(p);
  ok(
    'place par défaut : la porte en (0, −44), face au sud',
    e.save && e.save.x === 0 && e.save.z === -44 && e.save.r === 0 && e.place.x === 0 && e.centre.z === -44,
    e
  );
  ok(
    'les deux portails sont à leur place du plan (au fond de la cour), modèle et étiquette avec eux',
    e.G.length === 2 && e.plan,
    e.G
  );
  ok(
    'cinq obstacles : deux piliers de part et d’autre de chaque portail, et la tour',
    e.lobs.filter(o => o.length === 4).length === 4 && e.lobs.some(o => o[2] > 10),
    e.lobs
  );
  ok('la place n’est pas dans save.vil (ni rangée, ni comptée)', e.vil === 0, e.vil);
  await p.waitForTimeout(300);
  const st1 = await p.evaluate(() => JSON.parse(localStorage.getItem('ile5-save')).place);
  ok('elle est dans la sauvegarde dès le premier enregistrement', st1 && st1.x === 0 && st1.z === -44, st1);
  // la sauvegarde d'une île qui a des bâtiments : rien n'est écrasé
  const sans = await p.evaluate(() => {
    const g = __g();
    g.save.dev = true;
    const a = g.vilPlace('hall', 0, 0, Math.PI),
      b = g.vilPlace('maison', 95, 25, 0), // (géants) des bâtiments plus grands : des places plus loin du Hall
      c = g.vilPlace('fontaine', -50, 40, 0);
    g.save.dev = false;
    return [a, b, c, g.save.vil.length];
  });
  ok('un village peut se poser autour d’elle', sans[0] && sans[1] && sans[2] && sans[3] === 3, sans);
  // ---- 2. le geste : le Marteau touche un portail, il prend la place entière ; on vise ailleurs, Poser
  const geste = await p.evaluate(async () => {
    const g = __g(),
      L = g.LB,
      raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))),
      G0 = g.LGAMES[0];
    g.lobTool('marteau'); // (qualité) depuis la V18.1, le Marteau ne tient plus de bâtiment : il déplace et range
    L.x = g.getCIT().x;
    L.z = g.getCIT().z + 14; // dans la cour, face aux portails du fond
    L.yaw = 0;
    L.y = g.hAt(L.x, L.z);
    let vise = false;
    for (const pitch of [-0.15, -0.25, -0.35, -0.45, -0.55, -0.65, -0.8]) {
      L.pitch = pitch;
      await raf();
      if (L.takeP) {
        vise = true;
        break;
      }
    }
    const takeP = L.takeP,
      libelle = document.querySelector('#wheelL') && document.querySelector('#wheelL').textContent;
    g.lobAct(1); // (V18.1) toucher un portail avec le Marteau = action 1
    const item = L.item;
    return { vise, takeP, item, libelle: libelle || '', n: g.LGAMES.length };
  });
  ok('Marteau visant la Citadelle : « Déplacer la place des portails »', geste.vise && geste.takeP, geste);
  ok('le geste prend la place entière (le Marteau passe sur « Place des portails »)', geste.item === 'place', geste);
  // on se met ailleurs (au nord-est), on vise, on pose
  const pose = await p.evaluate(async () => {
    const g = __g(),
      L = g.LB,
      raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    L.x = 52;
    L.z = -22;
    L.yaw = 0.4;
    L.pitch = -0.5;
    L.y = g.hAt(L.x, L.z);
    for (let i = 0; i < 3; i++) await raf();
    const cible = [L.tx, L.tz],
      why = L.why;
    g.lobAct(1);
    return { cible, why, item: L.item, yaw: L.yaw, rot: L.rot };
  });
  e = await etat(p);
  const cx = e.centre.x,
    cz = e.centre.z;
  ok(
    'Poser : la place est là où on visait',
    pose.why === '' && Math.abs(cx - pose.cible[0]) < 0.011 && Math.abs(cz - pose.cible[1]) < 0.011,
    { pose, centre: e.centre }
  );
  ok('le Marteau reprend un bâtiment à poser (plus la place en main)', pose.item !== 'place', pose);
  ok(
    'les portails ont bougé ensemble : tous à leur place du plan, tournés comme la place',
    e.plan && Math.abs(e.centre.r - (pose.yaw + pose.rot)) < 0.011,
    { G: e.G, r: e.centre.r, pose }
  );
  ok(
    'modèles, étiquettes et obstacles suivent',
    e.G.every(G => G.vx === G.x && G.vz === G.z && G.lx === G.x && G.lz === G.z) &&
      e.lobs.filter(o => o.length === 4).length === 4 &&
      e.G.every(G => e.lobs.filter(o => o.length === 4 && Math.hypot(o[0] - G.x, o[1] - G.z) < 4.2).length === 2),
    { G: e.G, lobs: e.lobs }
  );
  ok('la place n’est toujours pas dans save.vil', e.vil === 3, e.vil);
  // le sol, les chemins, « Trop près des portails », les arbres
  await p.waitForTimeout(800);
  const sol = await p.evaluate(
    ([ox, oz]) => {
      const g = __g(),
        G = g.LGAMES,
        c = g.placeCentre(),
        gate = g.ROADS.nodes.find(n => n.gate),
        C = g.getCIT(),
        arbres = (g.PAY && g.PAY.val ? g.PAY.val : []).filter(
          v => Math.hypot(C.x - v[0][0], C.z - v[0][1]) < C.P.emprise
        ).length;
      return {
        haut: G.map(Q => g.hAt(Q.x, Q.z)),
        gate: gate && [gate.x, gate.z],
        centre: [c.x, c.z],
        porteAv: g.citMonde(0, C.P.Rout + 4),
        reliées: g.ROADS.edges.filter(e => e.i === 0 || e.j === 0).length,
        ici: g.vilWhy('lanterne', C.x, C.z),
        la: g.vilWhy('lanterne', ox, oz),
        ancien: g.vilWhy('caisses', ox - 7.6, oz + 10),
        arbres,
        locks: g.TLOCK.reduce((n, v) => n + v, 0)
      };
    },
    [-22, -50]
  );
  ok(
    'sol aplani sous les portails arrivés',
    sol.haut.every(h => Math.abs(h) < 0.05),
    sol.haut
  );
  ok(
    'le nœud des portails du réseau de chemins est devant la porte (à Rout + 4 du centre), relié',
    sol.gate && Math.hypot(sol.gate[0] - sol.porteAv[0], sol.gate[1] - sol.porteAv[1]) < 0.001 && sol.reliées >= 1,
    sol
  );
  ok(
    'on ne peut plus bâtir là où elle est arrivée : « Trop près de la Citadelle des portails »',
    sol.ici === 'Trop près de la Citadelle des portails',
    sol.ici
  );
  ok('on peut bâtir là où elle était', sol.la === '' && sol.ancien === '', sol);
  ok('aucun arbre ni rocher semé sur la nouvelle place', sol.arbres === 0, sol.arbres);
  const sup = await p.evaluate(() => {
    const g = __g();
    return { demo: g.save.vil.length, why: g.placeWhy(0, 0, 0) }; // la porte au Hall : la Citadelle derrière couvre le village
  });
  ok('une place posée sur le Hall est refusée (« Pas la place »)', sup.why === 'Pas la place', sup);
  // refus : au bord, dans l'eau
  const refus = await p.evaluate(() => {
    const g = __g();
    return { bord: g.placeWhy(0, g.getRI() - 6, 0), eau: g.placeWhy(60, 80, 0), ok: g.placeWhy(0, -44, 0) };
  });
  ok('refus au bord de l’île (la Citadelle entière doit tenir)', refus.bord === 'Trop près du bord', refus);
  ok(
    'refus sur l’eau, ou sinon un endroit libre',
    refus.eau === "Dans l'eau" || refus.eau === 'Pas la place' || refus.eau === '',
    refus
  );
  // « Tout ranger » ne touche pas la place
  const rang = await p.evaluate(() => {
    const g = __g(),
      avant = g.placeCentre();
    g.vilClear();
    return { avant, apres: g.placeCentre(), vil: g.save.vil.length, G: g.LGAMES.length };
  });
  ok(
    '« Tout ranger » ne la range pas',
    rang.vil === 0 && rang.apres.x === rang.avant.x && rang.apres.z === rang.avant.z && rang.G === 2,
    rang
  );
  // ---- 3. dans le paquet de l'île (multi, crew) ; lue par islParse
  const pack = await p.evaluate(() => {
    const g = __g(),
      I = g.islPack(),
      C = g.crewPackNow(),
      q = I.v.find(q => q[0] === 'place'),
      q2 = C.v.find(q => q[0] === 'place'),
      P = g.islParse(I, false),
      c = g.placeCentre(),
      vieux = g.islParse(
        {
          e: 1,
          v: [
            ['hall', 0, 0, 0, 1, ''],
            ['inconnu', 1, 2, 3, 1, '']
          ]
        },
        false
      );
    return {
      q,
      q2,
      c,
      lu: P.place,
      dansV: P.v.some(B => B.t === 'place'),
      vieux: vieux.place,
      vieuxV: vieux.v.length,
      mauvais: g.islParse(
        {
          e: 1,
          v: [
            ['place', 'a', 2, 3, 1, ''],
            ['place', 1e9, 0, 0, 1, '']
          ]
        },
        false
      ).place
    };
  });
  ok(
    'islPack et crewPackNow portent la place (une entrée « place » : x, z, r) ; islParse la lit et ne la prend pas pour un bâtiment',
    pack.q &&
      pack.q2 &&
      Math.abs(pack.q[1] - pack.c.x) < 0.011 &&
      pack.lu &&
      Math.abs(pack.lu.x - pack.c.x) < 0.011 &&
      !pack.dansV,
    pack
  );
  ok(
    'île sans entrée « place » (écrite par une version d’avant) ou entrée abîmée : rien (la place d’origine)',
    pack.vieux === null && pack.vieuxV === 1 && pack.mauvais === null,
    pack
  );
  // ---- 4. gardée au rechargement : une page neuve relit la sauvegarde
  await p.waitForTimeout(300);
  const q = await etat(p);
  await p.close();
  p = await ouvre('test.html');
  e = await etat(p);
  ok(
    'gardée au rechargement : même place, mêmes portails',
    e.save &&
      Math.abs(e.save.x - q.save.x) < E0 &&
      Math.abs(e.save.z - q.save.z) < E0 &&
      Math.abs(e.save.r - q.save.r) < E0 &&
      e.G.every(
        (G, i) => Math.abs(G.x - q.G[i].x) < E0 && Math.abs(G.z - q.G[i].z) < E0 && Math.abs(G.ry - q.G[i].ry) < E0
      ),
    { e: e.save, q: q.save }
  );
  const reld = await p.evaluate(() => {
    const g = __g(),
      G = g.LGAMES;
    return {
      lobs: g.LOBS.filter(o => o.length === 4).every(o => G.some(Q => Math.hypot(o[0] - Q.x, o[1] - Q.z) < 4.2)),
      why: g.vilWhy('lanterne', g.getCIT().x, g.getCIT().z),
      la: g.vilWhy('lanterne', -22, -50)
    };
  });
  ok(
    'et le sol, les obstacles suivent après rechargement (rien bâti où elle est, on peut où elle était)',
    reld.lobs && reld.why === 'Trop près de la Citadelle des portails' && reld.la === '',
    reld
  );
  // ---- 5. en visite : la place de l'île visitée, le Marteau refusé ; au retour, la mienne
  const vis = await p.evaluate(async () => {
    const g = __g(),
      mine = g.placeCentre(),
      raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    g.islVisit('p1', { e: 1, v: [['place', -30, -60, 0.5, 1, '']], t: '' }, 'Léa');
    const v1 = g.placeCentre(),
      G1 = g.LGAMES.map(G => [G.x, G.z]),
      sav = g.save.place && { x: g.save.place.x, z: g.save.place.z };
    g.lobTool('marteau');
    const outil1 = g.LB.tool;
    const fix = JSON.parse(localStorage.getItem('ile5-save')).place;
    g.islVisit('p1', { e: 1, v: [], t: '' }, 'Léa');
    const v2 = g.placeCentre();
    g.islHome();
    return { mine, v1, G1, sav, outil1, v2, home: g.placeCentre(), saveHome: g.save.place, fix };
  });
  ok(
    'en visite : la place est celle de l’île visitée, la mienne reste dans la sauvegarde',
    Math.abs(vis.v1.x + 30) < 0.011 &&
      Math.abs(vis.v1.z + 60) < 0.011 &&
      Math.abs(vis.sav.x - vis.mine.x) < E0 &&
      Math.abs(vis.fix.x - vis.mine.x) < E0,
    vis
  );
  ok('en visite : Marteau refusé (visiteur)', vis.outil1 === 'main', vis);
  ok(
    'visite d’une île sans place : la place par défaut (la porte en (0, −44))',
    vis.v2.x === 0 && vis.v2.z === -44 && vis.v2.r === 0,
    vis.v2
  );
  ok(
    'retour chez soi : ma place est revenue',
    Math.abs(vis.home.x - vis.mine.x) < E0 &&
      Math.abs(vis.home.z - vis.mine.z) < E0 &&
      Math.abs(vis.saveHome.x - vis.mine.x) < E0,
    vis
  );
  // membre simple refusé, chef et adjoints admis sur une île de crew
  const crew = await p.evaluate(async () => {
    const g = __g(),
      raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))),
      out = {};
    g.islVisit('crew:ABC', { e: 1, v: [['place', 20, -50, 0, 1, '']], t: '' }, 'Chef');
    for (const role of ['membre', 'adjoint', 'chef']) {
      g.CREW.on = true;
      g.CREW.role = role;
      g.LB.tool = 'main';
      g.lobTool('marteau');
      out[role] = g.LB.tool;
    }
    // le chef déplace la place de l'île du crew : celle de l'île affichée change, la mienne non
    const av = g.save.place.x,
      ok2 = g.vilPlace('place', 10, -52, 0.2),
      c = g.placeCentre();
    out.pose = ok2 && Math.abs(c.x - 10) < 0.011;
    out.paquet = g.crewPackNow().v.some(q => q[0] === 'place' && Math.abs(q[1] - 10) < 0.011);
    out.miens = Math.abs(g.save.place.x - av) < 1e-9;
    g.CREW.on = false;
    g.CREW.role = '';
    g.islHome();
    return out;
  });
  ok(
    'île de crew : membre simple refusé, adjoint et chef admis',
    crew.membre === 'main' && crew.adjoint === 'marteau' && crew.chef === 'marteau',
    crew
  );
  ok(
    'île de crew : le chef la déplace, elle part dans le paquet du crew, la mienne reste',
    crew.pose && crew.paquet && crew.miens,
    crew
  );
  await p.close();
  // ---- 6. trois portails : 15,2 m l'un de l'autre, centrés sur la place, tournés avec elle (dans un contexte neuf : la sauvegarde de départ)
  ctx = await mkctx();
  p = await ouvre('test-place3.html');
  const t3 = await p.evaluate(async () => {
    const g = __g(),
      raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))),
      lire = () =>
        g.LGAMES.map(G => ({ x: G.x, z: G.z, ry: G.ry, vx: G.v.position.x, vz: G.v.position.z, lx: G.lab.position.x }));
    const plan = () => {
        const C = g.getCIT(),
          Q = g.CITPLAN(g.LGAMES.length, g.getCITE()),
          r = g.getPlace().r,
          s = Math.sin(r),
          c = Math.cos(r);
        return g.LGAMES.every((G, i) => {
          const q = Q.portails[i];
          return (
            Math.abs(G.x - (C.x + q.x * c + q.z * s)) < 0.01 &&
            Math.abs(G.z - (C.z - q.x * s + q.z * c)) < 0.01 &&
            Math.abs(G.ry - (q.ry + r)) < 1e-6
          );
        });
      },
      a = lire(),
      plan0 = plan(),
      ry0 = g.LGAMES[0].ry,
      lobs = g.LOBS.length;
    g.save.dev = true;
    const pose = g.vilPlace('place', -30, -40, 1.1);
    g.save.dev = false;
    await raf();
    return { n: g.LGAMES.length, a, lobs, pose, b: lire(), c: g.placeCentre(), plan0, plan1: plan(), ry0 };
  });
  ok(
    'trois entrées dans LGAMES : trois portails (les trois piliers par deux, et la tour)',
    t3.n === 3 && t3.lobs >= 7,
    t3
  );
  ok(
    'à la place par défaut : trois portails au fond de la cour, à leur place du plan',
    t3.n === 3 && t3.plan0 && t3.a.every(G => G.vx === G.x && G.vz === G.z),
    t3.a
  );
  ok(
    'déplacée et tournée : les trois suivent, à leur place du plan, modèles avec eux',
    t3.pose && t3.plan1 && t3.b.every(G => G.vx === G.x && G.vz === G.z) && Math.abs(t3.b[0].ry - t3.ry0 - 1.1) < E0,
    t3.b
  );
  await p.close();
  // ---- 7. capture : la place déplacée, rendue
  p = await ouvre('test3d.html');
  await p.evaluate(() => {
    const s = document.createElement('style');
    s.textContent = '.ath,#hud{display:none!important}';
    document.head.appendChild(s);
    window.__keep = true;
  });
  await p.evaluate(() => {
    const g = __g();
    g.vilPlace('place', -38, -52, -0.5);
  });
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    // vue d'en haut, en face de la place, avec un peu de l'ancien emplacement derrière
    const g = __g(),
      L = g.LB,
      c = g.placeCentre(),
      x = c.x + Math.sin(c.r) * 30,
      z = c.z + Math.cos(c.r) * 30;
    L.x = x;
    L.z = z;
    L.yaw = Math.atan2(x - c.x, z - c.z);
    L.pitch = -0.7;
    L.vy = 0;
    window.__hold = setInterval(() => {
      L.y = g.hAt(x, z) + 24;
      L.vy = 0;
    }, 8);
  });
  await p.waitForTimeout(1600);
  fs.mkdirSync('shots', { recursive: true });
  await p.screenshot({ path: 'shots/place-deplacee.png' });
  await p.close();
  ok('aucune erreur de page', errs.length === 0, errs.slice(0, 5));
  console.log(bad ? bad + ' RATÉ' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
