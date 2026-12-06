// test de la Maison, devenue le palais du crew (crew céleste, 6/12/2026) : seul sur son île, le grand hall et un appart. On se réveille devant la porte, on entre à pied,
// les murs et les meubles du hall arrêtent, l'établi du hall et les cinq objets de l'appart (lit, coffre, phonographe, maquette de l'île, portraits) ont leur étiquette
// et ouvrent le panneau du palais sur leur ligne, l'état est suivi (son, mode dev, relief, portraits des héros, le coffre suit l'évolution), la porte ouvre le panneau,
// l'intérieur n'est pas dessiné de loin, chaque évolution se construit, on marche sur les marches et les planchers, la visite chez un autre joueur.
// Les étages, l'escalier de la tour et les apparts des autres membres : tests/runpalais.js.
//   usage : ./mktest.sh puis node tests/runmaison.js (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0,
    n = 0;
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.addInitScript(() => {
    // V14.0 : tous les éléments ouverts (comme une sauvegarde d'avant le Hall des éléments), sans maîtrise
    if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"elAll":1}');
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    window.__nobebes = true;
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(800);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ok = (nom, c, d) => {
      n++;
      if (!c) bad++;
      console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 500)));
    },
    lab = () =>
      G(() =>
        document
          .querySelector('#wheelL')
          .textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum|Évolution · niv\. \d+)$/, '')
      );
  await G(() => {
    const g = __g();
    // le palais seul, au sud du centre, à l'évolution 1 ; seul sur son île : le hall et un appart
    for (const B of g.save.vil.slice()) g.vilDel(B);
    g.save.evo = 1;
    g.CREW.simMembres = [];
    const B0 = { t: 'maison', x: 0, z: 70, r: 0, l: 1 };
    g.save.vil.push(B0);
    g.vilAdd(B0);
    g.terrLocks();
    g.vilGround();
    g.save.snd = true;
    g.save.dev = false;
    g.save.devOk = true;
    if (g.LB.tool !== 'main') g.lobTool('main');
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  const R = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      pr = g.vilV.get(B.id).userData.m.userData.prep;
    return { pal: pr.palais, essai: pr.essai, porte: pr.porte, chez: pr.chez };
  });
  const P = R.pal.portes,
    zm = (P.zbi + P.zci) / 2;
  // se poser à un point du repère du palais (à la hauteur y du repère, ou sur le sol le plus haut), regarder vers un autre ; « tenir » rejoue la pose à chaque image
  const pose = (o, c, tenir, y) =>
    G(
      ([o, c, tenir, y]) => {
        const g = __g(),
          L = g.LB,
          B = g.save.vil.find(B => B.t === 'maison'),
          a = g.vilMonde(B, o[0], o[1]),
          d = g.vilMonde(B, c[0], c[1]);
        clearInterval(window.__hold);
        const f = () => {
          L.x = a[0];
          L.z = a[1];
          L.y = y === null || y === undefined ? g.walkAt(a[0], a[1], 1e9) : B.y + y;
          L.vy = 0;
          L.yaw = Math.atan2(a[0] - d[0], a[1] - d[1]);
          L.pitch = 0;
        };
        f();
        if (tenir) window.__hold = setInterval(f, 8);
      },
      [o, c, tenir, y]
    );
  // pousser le joystick vers l'avant pendant ms millisecondes, en relevant la position (repère du palais) et la hauteur
  const marche = async (ms, zStop) => {
    await G(zStop => {
      clearInterval(window.__hold);
      window.__trace = [];
      window.__hold = setInterval(() => {
        const g = __g(),
          L = g.LB,
          B = g.save.vil.find(B => B.t === 'maison'),
          dx = L.x - B.x,
          dz = L.z - B.z,
          c = Math.cos(B.r),
          s = Math.sin(B.r);
        const q = [dx * c - dz * s, dx * s + dz * c, L.y - B.y];
        g.joy.f = zStop !== undefined && zStop !== null && q[1] < zStop ? 0 : 1;
        g.joy.r = 0;
        window.__trace.push(q);
      }, 16);
    }, zStop);
    await W(ms);
    return G(() => {
      clearInterval(window.__hold);
      const g = __g();
      g.joy.f = g.joy.r = 0;
      return window.__trace;
    });
  };
  const info = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      v = g.vilV.get(B.id);
    return {
      fix: !!g.CAT.maison.fix,
      nom: g.CAT.maison.n,
      cols: v.userData.cols.length,
      objets: v.userData.chez.C.map(P => P.k).join(),
      r: g.rOf(B),
      lv: g.lvOf(B)
    };
  });
  ok(
    'le Palais est un bâtiment où l’on entre : murs et meubles en obstacles, l’établi du hall et les cinq objets de l’appart, rayon 21 m à l’évolution 1',
    info.fix &&
      info.nom === 'Palais' &&
      info.cols > 200 &&
      info.objets === 'dev,lit,or,flat,snd,toiles' &&
      info.r === 21 &&
      info.lv === 1,
    info
  );
  // ---- on se réveille devant la porte, dehors, et la porte ouvre le panneau
  let r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison');
    g.lobSpawn();
    const dx = g.LB.x - B.x,
      dz = g.LB.z - B.z,
      dans = g.lobCercles().filter(o => Math.hypot(g.LB.x - o[0], g.LB.z - o[1]) < o[2]).length;
    return new Promise(f => setTimeout(() => f({ q: [+dx.toFixed(2), +dz.toFixed(2)], dans }), 300));
  });
  ok(
    'au réveil : devant la cour (24 m du centre, dehors), dans aucun obstacle',
    Math.abs(r.q[0]) < 0.1 && Math.abs(r.q[1] - 24) < 0.1 && r.dans === 0,
    r
  );
  // ---- on monte le perron et on entre à pied jusqu'au milieu du hall
  await pose([0, R.porte[1] + 2], [0, 0]);
  let T = await marche(2600, zm);
  let fin = T[T.length - 1];
  ok(
    'on monte le perron et on entre à pied dans le hall (repère : ' + fin.map(v => v.toFixed(1)).join(' ; ') + ')',
    fin[1] < P.zci - 1 &&
      Math.abs(fin[0]) < 1.6 &&
      Math.abs(fin[2] - R.pal.hall) < 0.05 &&
      T.some((q, i) => i && T[i - 1][1] > P.zc && q[1] <= P.zc && Math.abs(q[0]) < 2.4),
    fin
  );
  // ---- dans le hall, les murs arrêtent : on pousse dans huit directions ; on n'en sort que par la grande porte ou par celle de la tour
  let dehors = [];
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    await pose([-3, zm], [-3 + Math.sin(a) * 10, zm + Math.cos(a) * 10], false, R.pal.hall);
    T = await marche(1300);
    let sorti = false;
    for (const q of T) {
      const dansHall = Math.abs(q[0]) < 10.5 && q[1] < P.zc && q[1] > P.zb - 0.1,
        porte = Math.abs(q[0]) < 2.1 && q[1] >= P.zci - 0.1 && q[1] <= P.zc + 0.2,
        tour = Math.abs(q[0]) < 1.0 && q[1] <= P.zbi + 0.1 && q[1] >= P.zb - 0.2;
      if (porte || tour) sorti = true;
      if (!dansHall && !porte && !tour && !sorti) dehors.push([k, q.map(v => +v.toFixed(2))]);
    }
  }
  ok('dans le hall, personne ne passe à travers les murs (huit directions)', dehors.length === 0, dehors.slice(0, 4));
  // les meubles du hall arrêtent : la table du crew, la grande cheminée
  await pose([4, zm - 2.0], [4, zm + 10], false, R.pal.hall);
  T = await marche(1000);
  ok(
    'la table du crew arrête',
    T.every(q => q[1] < zm + 0.3 - 1.1),
    T[T.length - 1]
  );
  await pose([-5.5, zm], [-5.5, -40], false, R.pal.hall);
  T = await marche(1200);
  ok(
    'la grande cheminée arrête',
    T.every(q => q[1] > P.zb + 1.6),
    T[T.length - 1]
  );
  // de dehors, on ne traverse pas : l'aile de gauche
  await pose([-24, -4], [0, -4]);
  T = await marche(1600);
  ok('de dehors, l’aile du palais arrête', Math.max(...T.map(q => q[0])) < -18.5, T[T.length - 1]);

  // ---- les objets : l'étiquette, « Voir », la lueur, puis Action ouvre le panneau du palais sur leur ligne
  const devant = async k => {
    const O = R.chez.find(q => q.k === k);
    await pose(O.a[0], [O.x, O.z], true, O.sol);
    await W(450);
    return G(() => {
      const g = __g(),
        n = g.LB.near,
        B = g.save.vil.find(B => B.t === 'maison');
      return {
        k: n && n.k,
        ch: n && n.ch,
        lab: document.querySelector('#wheelL').textContent,
        b: document.querySelector('#bFire').textContent,
        lueur: +g.vilV.get(B.id).userData.chez.k.toFixed(2)
      };
    });
  };
  const ouvre = async () => {
    await G(() => __g().lobAct(1));
    await W(300);
    const q = await G(() => ({
      v: !document.getElementById('batV').hidden,
      vu: __g().getHomeVu(),
      row: [...document.querySelectorAll('#batV .bp-r.vu')].map(e => e.dataset.k).join(),
      snd: !!document.querySelector('#batV [data-a=snd]')
    }));
    await G(() => document.getElementById('batX').click());
    return q;
  };
  const ATT = {
    lit: /^Ton lit · c'est ici que tu te réveilles$/,
    or: /^Ton coffre · l'or de tes parties$/,
    snd: /^Le phonographe · son activé$/,
    dev: /^L'établi · mode dev désactivé$/,
    flat: /^La maquette de l'île · son relief, ses bâtiments$/,
    toiles: /^Tes portraits · tes héros, chacun dans son élément$/
  };
  for (const k of ['dev', 'lit', 'or', 'snd', 'flat', 'toiles']) {
    r = await devant(k);
    const o = await ouvre();
    ok(
      'devant « ' + r.lab + ' » : « Voir », la lueur, puis Action ouvre le panneau sur sa ligne',
      r.k === 'chez' &&
        r.ch === k &&
        ATT[k].test(r.lab) &&
        /Voir/.test(r.b) &&
        r.lueur > 0.5 &&
        o.v &&
        o.vu === k &&
        o.row === k &&
        o.snd,
      Object.assign(r, o)
    );
  }
  // ---- l'état suivi : son coupé (le disque s'arrête), mode dev (la lampe de l'établi), le coffre suit l'évolution de l'île
  await devant('snd');
  const disque = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison');
      return g.vilV.get(B.id).userData.m.userData.nodes.disque.rotation.y;
    });
  const d0 = await disque();
  await W(300);
  const d1 = await disque();
  await G(() => {
    __g().save.snd = false;
  });
  await W(300);
  const d2 = await disque();
  await W(300);
  const d3 = await disque(),
    l2 = await lab();
  await G(() => {
    __g().save.snd = true;
  });
  ok(
    'le disque tourne quand le son est activé, s’arrête quand il est coupé, l’étiquette suit',
    d1 !== d0 && d3 === d2 && l2 === 'Le phonographe · son coupé',
    { d0, d1, d2, d3, l2 }
  );
  await devant('dev');
  const lampe = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison');
      return { dl: g.vilV.get(B.id).userData.chez.dl.visible, lab: document.querySelector('#wheelL').textContent };
    });
  const e0 = await lampe();
  await G(() => {
    __g().save.dev = true;
  });
  await W(300);
  const e1 = await lampe();
  await G(() => {
    __g().save.dev = false;
  });
  ok(
    'la lampe de l’établi s’allume en mode dev, l’étiquette suit',
    !e0.dl && e1.dl && /^L'établi · mode dev activé/.test(e1.lab),
    { e0, e1 }
  );
  await G(() => {
    const g = __g();
    g.save.evo = 3;
    g.palaisMaj();
  });
  await W(200);
  const R3 = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison');
    return g.vilV.get(B.id).userData.m.userData.prep.chez;
  });
  R.chez = R3;
  r = await devant('or');
  ok(
    'le coffre suit l’évolution de l’île (évolution 3 : +20 %), sans rien payer',
    /^Ton coffre · \+20 % d'or en partie$/.test(r.lab),
    r
  );
  await G(() => {
    const g = __g();
    g.save.evo = 1;
    g.palaisMaj();
  });
  R.chez = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison');
    return g.vilV.get(B.id).userData.m.userData.prep.chez;
  });
  // ---- la maquette suit le relief : une butte sculptée la change, remettre l'île à plat (panneau, deux appuis) la rend plate
  const maq = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison'),
        o = g.vilV.get(B.id).userData.chez;
      const R = g.getRI(),
        i = Math.round(((70 + R) / (2 * R)) * 24),
        j = Math.round(((20 + R) / (2 * R)) * 24);
      return { h: +o.ik.split('|')[1].split(',')[i + j * 25], tris: o.tris, vis: o.ile.visible };
    });
  await devant('flat');
  await W(1100);
  const m0 = await maq();
  await G(() => {
    const g = __g(),
      VW = Math.round(Math.sqrt(g.TH.length)),
      VH = ((VW - 1) * 4) / 2;
    for (let i = 0; i < g.TH.length; i++) {
      const x = -VH + (i % VW) * 4,
        z = -VH + Math.floor(i / VW) * 4;
      if (Math.hypot(x - 70, z - 20) < 30) g.TH[i] = 6;
    }
    g.terrDraw();
  });
  await W(1300);
  const m1 = await maq();
  await G(() => __g().lobAct(1));
  await W(200);
  await G(() => {
    document.querySelector('#batV [data-a=flat]').click();
  });
  await W(100);
  await G(() => {
    document.querySelector('#batV [data-a=flat]').click();
    document.getElementById('batX').click();
  });
  await W(1300);
  const m2 = await maq();
  ok(
    'la maquette de l’appart suit le relief de l’île : une butte de 6 m s’y voit, remettre l’île à plat (panneau) l’efface',
    m0.tris > 500 && m0.vis && m1.h >= m0.h + 20 && m2.h <= m1.h - 20,
    { m0, m1, m2 }
  );
  // ---- les portraits suivent le héros incarné et l'élément choisi
  const toile = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison');
      return g.vilV.get(B.id).userData.chez.pk;
    });
  const p0 = await toile();
  await G(() => {
    const g = __g();
    g.save.hek.eau = ['feu'];
    g.setHEl('eau', 'feu');
  });
  await W(300);
  const p1 = await toile();
  await G(() => {
    delete __g().save.hel.eau;
    delete __g().save.hek.eau;
  });
  ok('les portraits suivent l’élément choisi d’un héros', p0 && p1 !== p0 && /ondine_feu/.test(p1), { p0, p1 });
  // ---- la porte : le panneau du palais, sans ligne surlignée ; « Évolution » à la place d'« Améliorer »
  await pose([0, R.porte[1] - 0.6], [0, 0], true);
  await W(400);
  r = await G(() => ({ k: __g().LB.near && __g().LB.near.k, lab: document.querySelector('#wheelL').textContent }));
  const o2 = await ouvre();
  ok(
    'devant la porte : « Entrer chez toi · Évolution · niv. 1 », Action ouvre le panneau du palais',
    r.k === 'maison' && r.lab === 'Entrer chez toi · Évolution · niv. 1' && o2.v && o2.vu === null && o2.row === '',
    Object.assign(r, o2)
  );
  // ---- de loin, l'intérieur n'est pas dessiné
  await pose([0, 95], [0, 0], true);
  await W(300);
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      u = g.vilV.get(B.id).userData,
      o = u.chez,
      nd = u.m.userData.nodes;
    return {
      dedans: nd.dedans.visible,
      app: nd.app0.visible,
      esc: nd.esc.visible,
      maquette: o.ile.visible,
      portraits: o.tl.visible,
      feu: o.feu.visible
    };
  });
  ok(
    'à 95 m, ni le hall, ni l’appart, ni l’escalier, ni la maquette, ni les portraits, ni le feu ne sont dessinés',
    !r.dedans && !r.app && !r.esc && !r.maquette && !r.portraits && !r.feu,
    r
  );
  await G(() => clearInterval(window.__hold));
  // ---- les six évolutions : le modèle, sa taille, ses triangles (seul sur son île)
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      out = [];
    for (let e = 1; e <= 6; e++) {
      g.save.evo = e;
      g.palaisMaj();
      const v = g.vilV.get(B.id),
        pr = v.userData.m.userData.prep;
      out.push({
        e,
        tris: pr.tris,
        haut: +(pr.max[1] - pr.min[1]).toFixed(1),
        large: +(pr.max[0] - pr.min[0]).toFixed(1),
        r: g.rOf(B),
        chez: v.userData.chez.C.length,
        err: !!window.__mdlErr
      });
    }
    g.save.evo = 1;
    g.palaisMaj();
    return out;
  });
  console.log(
    '   évolutions (seul) : ' +
      r.map(q => 'évo ' + q.e + ' ' + q.large + ' × ' + q.haut + ' m, ' + q.tris + ' tri.').join(' · ')
  );
  ok(
    'à chaque évolution il se construit, grandit (rayon 21 → 42 m), garde ses six objets',
    r.every((q, i) => !q.err && q.chez === 6 && (!i || (q.haut > r[i - 1].haut && q.r > r[i - 1].r))) &&
      r[0].r === 21 &&
      r[5].r === 42,
    r
  );
  // le sol où l'on marche : les marches du perron, le plancher du hall, celui de l'appart
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      pr = g.vilV.get(B.id).userData.m.userData.prep,
      P = pr.palais,
      a = g.vilMonde(B, 0, 6 + 4 + 0.75 * 1.5),
      h = g.vilMonde(B, -2, (P.portes.zbi + P.portes.zci) / 2);
    return {
      marche: +(g.walkAt(a[0], a[1], 1e9) - B.y).toFixed(2),
      hall: +(g.walkAt(h[0], h[1], B.y + 1) - B.y).toFixed(2),
      appart: +(g.walkAt(h[0], h[1], 1e9) - B.y).toFixed(2),
      att: [P.hall, P.niv[0]].map(v => +v.toFixed(2))
    };
  });
  ok(
    'on marche sur les marches du perron (à mi-hauteur), le plancher du hall, celui de l’appart',
    r.marche > 0.3 && r.marche < 1.4 && r.hall === r.att[0] && r.appart === r.att[1],
    r
  );
  // ---- en visite chez un autre joueur : son palais au niveau de son île, ses six objets, nos réglages, puis retour
  r = await G(() => {
    const g = __g();
    g.save.snd = false;
    g.islVisit(
      'x',
      {
        e: 4,
        v: [
          ['hall', 0, 0, 3.14, 4],
          ['maison', 30, 60, -1.57, 1]
        ],
        t: 'A99999999'
      },
      'test'
    );
    const B = g.save.vil.find(B => B.t === 'maison'),
      v = B && g.vilV.get(B.id),
      o = {
        vis: g.VISIT.on,
        l: B && g.lvOf(B),
        chez: v && v.userData.chez.C.length,
        cols: v && v.userData.cols.length,
        lab: g.chezLab('snd')
      };
    g.islHome();
    g.save.snd = true;
    return Object.assign(o, { back: !g.VISIT.on });
  });
  ok(
    'en visite : le palais de l’hôte au niveau de son île (4), ses six objets, nos réglages, puis retour',
    r.vis && r.l === 4 && r.chez === 6 && r.cols > 200 && r.lab === 'Le phonographe · son coupé' && r.back,
    r
  );
  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 8).join('\n'));
  ok('aucune erreur de console', errs.length === 0, errs);
  console.log(`${n - bad} / ${n} ok`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
