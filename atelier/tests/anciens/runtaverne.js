// test de la Taverne : on y entre à pied, ses murs, son comptoir et ses tables arrêtent ; devant une affiche du tableau des défis, l'étiquette dit le défi
// et Action ouvre le panneau des défis sur lui (un défi réussi est coché, il se réclame) ; devant le mur des records, Action ouvre le renom ; les trophées
// suivent les records ; la porte ouvre toujours le panneau ; l'intérieur n'est pas dessiné de loin ; chaque niveau tient à sa place (voisins de l'anneau
// supposés à 8,5 m) et reste sous la cathédrale ; la visite chez un autre joueur.
//   usage : ./mktest.sh puis node tests/runtaverne.js (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.addInitScript(() => {
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(800);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ok = (n, c, d) => console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  // le village d'exemple, et la Taverne posée sur sa parcelle (dans le village de départ, elle n'est pas posée : elle arrive à l'évolution 3)
  await G(() => {
    const g = __g();
    g.vilDemo();
    const d0 = g.save.dev;
    g.save.dev = true;
    g.vilPlace('taverne', ...g.planPlace('taverne')); // (qualité) sa place du plan (géants)
    g.save.dev = d0;
    g.terraPlan();
    g.terrDraw();
    g.vilGround();
    g.save.q = [
      { k: 'kills', n: 150, g: 130, p: 96 },
      { k: 'hero', n: 2, g: 120, p: 1, el: 'eau' },
      { k: 'jours', n: 8, g: 130, p: 3 }
    ];
    g.save.qd = 4;
    g.save.rec = { normal: 14, toit: 5 };
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  // se poser à un point du repère de la Taverne (la porte côté +Z), regarder vers un autre ; « tenir » rejoue la pose à chaque image
  const pose = (o, c, tenir) =>
    G(
      ([o, c, tenir]) => {
        const g = __g(),
          L = g.LB,
          B = g.save.vil.find(B => B.t === 'taverne'),
          a = g.vilMonde(B, o[0], o[1]),
          d = g.vilMonde(B, c[0], c[1]);
        clearInterval(window.__hold);
        const f = () => {
          L.x = a[0];
          L.z = a[1];
          L.y = g.walkAt(a[0], a[1], 1e9);
          L.vy = 0;
          L.yaw = Math.atan2(a[0] - d[0], a[1] - d[1]);
          L.pitch = 0;
        };
        f();
        if (tenir) window.__hold = setInterval(f, 8);
      },
      [o, c, tenir]
    );
  // pousser le joystick (avant, droite) pendant ms millisecondes, en relevant la position dans le repère de la Taverne
  const marche = async (f, r, ms) => {
    await G(
      ([f, r]) => {
        clearInterval(window.__hold);
        window.__trace = [];
        window.__hold = setInterval(() => {
          const g = __g(),
            L = g.LB,
            B = g.save.vil.find(B => B.t === 'taverne'),
            dx = L.x - B.x,
            dz = L.z - B.z,
            c = Math.cos(B.r),
            s = Math.sin(B.r);
          g.joy.f = f;
          g.joy.r = r;
          window.__trace.push([dx * c - dz * s, dx * s + dz * c]);
        }, 16);
      },
      [f, r]
    );
    await W(ms);
    return G(() => {
      clearInterval(window.__hold);
      const g = __g();
      g.joy.f = g.joy.r = 0;
      return window.__trace;
    });
  };
  const haut = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'taverne');
      return +(g.LB.y - B.y).toFixed(2);
    });
  const etat = () =>
    G(() => {
      const g = __g(),
        n = g.LB.near;
      return {
        k: n && n.k,
        i: n && n.i,
        lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, ''),
        b: document.querySelector('#bFire').textContent
      };
    });
  const info = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'taverne'),
      v = g.vilV.get(B.id);
    return {
      fix: !!g.CAT.taverne.fix,
      cols: v.userData.cols.length,
      voir: (v.userData.voir || []).map(V => V.k + (V.i === undefined ? '' : V.i)).join(),
      toiles: !!(v.userData.tav && v.userData.tav.D && v.userData.tav.R),
      r: g.rOf(B)
    };
  });
  ok(
    'la Taverne est un bâtiment où l’on entre : murs en obstacles, trois affiches et le mur des records à regarder, emprise de 8,5 m',
    info.fix && info.cols > 60 && info.voir === 'defi0,defi1,defi2,record' && info.toiles && info.r === 8.5,
    info
  );

  // ---- on entre par la porte, à pied, jusqu'à la longue table (on marche sur le plancher)
  await pose([0, 12], [0, 0]);
  const t1 = await marche(1, 0, 2600),
    z1 = t1[t1.length - 1],
    y1 = await haut();
  ok(
    'on entre à pied par la porte (repère de la Taverne : ' + z1.map(v => v.toFixed(1)).join(' ; ') + ')',
    z1[1] < 3.0 &&
      Math.abs(z1[0]) < 4.2 &&
      y1 > 0.08 &&
      y1 < 0.2 &&
      t1.some(q => Math.abs(q[0]) < 0.85 && q[1] > 3.75 && q[1] < 4.25),
    { z1, y1 }
  );
  // ---- dedans, les murs arrêtent : on pousse dans huit directions, on ne sort que par la porte
  let dehors = [];
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    await pose([0.1, 1.5], [0.1 + Math.sin(a) * 10, 1.5 + Math.cos(a) * 10]);
    const T = await marche(1, 0, 1500);
    let sorti = false;
    for (const q of T) {
      const dansSalle = Math.abs(q[0]) < 4.3 && q[1] < 3.75 && q[1] > -4.35,
        porte = Math.abs(q[0]) < 0.85 && q[1] >= 3.75 && q[1] <= 4.3;
      if (porte) sorti = true;
      if (!dansSalle && !porte && !(sorti && q[1] > 4.3)) dehors.push([k, q.map(v => +v.toFixed(2))]);
    }
  }
  ok('dedans, personne ne passe à travers les murs (huit directions)', dehors.length === 0, dehors.slice(0, 4));
  // le comptoir arrête (on reste devant lui, l'aubergiste derrière)
  await pose([-1.9, 0.9], [-10, 0.9]);
  let T = await marche(1, 0, 1500);
  ok(
    'le comptoir arrête',
    T.every(q => q[0] > -2.5),
    T[T.length - 1]
  );
  // la longue table arrête
  await pose([0.2, 1.4], [0.2, -10]);
  T = await marche(1, 0, 1500);
  ok(
    'la longue table arrête',
    T.every(q => q[1] > 0.3),
    T[T.length - 1]
  );
  // de dehors, on ne traverse pas non plus : le mur de côté
  await pose([12, -1.5], [0, -1.5]);
  T = await marche(1, 0, 1800);
  ok('de dehors, le mur de la Taverne arrête', Math.min(...T.map(q => q[0])) > 4.8, T[T.length - 1]);

  // ---- devant une affiche du tableau des défis : l'étiquette dit le défi et où il en est, le bouton dit « Voir »
  await pose([2.95, -1.03], [4.3, -1.03], true);
  await W(500);
  let r = await etat();
  ok(
    'devant la première affiche : « Élimine 150 ennemis sur l’île · 96 / 150 », le bouton dit « Voir »',
    r.k === 'defi' &&
      r.i === 0 &&
      r.lab === 'Élimine 150 ennemis sur l’île · 96 / 150'.replace('’', "'") &&
      /Voir/.test(r.b),
    r
  );
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({
    v: !document.getElementById('batV').hidden,
    vu: __g().getTavVu(),
    row: (document.querySelector('#batV .bp-r.vu') || {}).textContent || '',
    n: document.querySelectorAll('#batV .vu').length
  }));
  ok(
    'Action ouvre le panneau des défis, ce défi surligné',
    r.v && r.vu === 0 && /^Élimine 150 ennemis/.test(r.row) && r.n === 1,
    r
  );
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- un défi réussi : l'affiche est cochée (la toile est repeinte), l'étiquette le dit ; on le réclame au panneau
  const toile = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'taverne'),
        o = g.vilV.get(B.id).userData.tav;
      return { d: o.D.sig, r: o.R.sig, tk: o.tk };
    });
  await pose([2.95, -0.1], [4.3, -0.1], true);
  await W(400);
  const s1 = await toile();
  await G(() => {
    __g().save.q[1].p = 2;
  });
  await W(400);
  const s2 = await toile();
  r = await etat();
  ok(
    'le défi réussi : sa toile est repeinte (cochée), l’étiquette dit « réussi ! »',
    s2.d !== s1.d && /2\/2/.test(s2.d) && r.k === 'defi' && r.i === 1 && / · réussi !$/.test(r.lab),
    { s1: s1.d, s2: s2.d, r }
  );
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => {
    const g = __g(),
      o0 = g.save.gold,
      qd = g.save.qd,
      bt = document.querySelector('#batV .bp-r.vu button');
    const lab = bt ? bt.textContent : '';
    if (bt) bt.click();
    return { lab, gain: g.save.gold - o0, qd: g.save.qd - qd, n: g.save.q.length, vu: g.getTavVu() };
  });
  ok(
    'Action devant lui ouvre son défi, « Réclamer » paie et un nouveau défi arrive',
    r.lab === 'Réclamer' && r.gain > 0 && r.qd === 1 && r.n === 3 && r.vu === null,
    r
  );
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- le mur des records : l'étiquette, les trophées qui suivent les records, Action ouvre le renom (records et défis surlignés)
  await pose([0.9, -1.6], [0.9, -4.35], true);
  await W(400);
  const k1 = await toile();
  r = await etat();
  ok(
    'devant le mur des records : « Mur des records · 3 / 4 trophées », le bouton dit « Voir »',
    r.k === 'record' && r.lab === 'Mur des records · 3 / 4 trophées' && /Voir/.test(r.b),
    r
  );
  await G(() => {
    __g().save.rec.hard = 6;
  });
  await W(400);
  const k2 = await toile();
  r = await etat();
  ok(
    'un record en Difficile : le trophée apparaît (trophées refaits), le mur est repeint, l’étiquette suit',
    k1.tk === '1011' && k2.tk === '1111' && k2.r !== k1.r && r.lab === 'Mur des records · 4 / 4 trophées',
    { k1, k2, lab: r.lab }
  );
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({
    v: !document.getElementById('renV').hidden,
    vu: [...document.querySelectorAll('#renV .rn-r.vu b')].map(e => e.textContent).join()
  }));
  ok(
    'Action devant le mur ouvre le renom, records et défis surlignés',
    r.v && r.vu === 'Records,Défis de la taverne',
    r
  );
  await G(() => {
    document.getElementById('renV').hidden = true;
  });
  // ---- la porte : l'ancien accès ouvre le panneau des défis, sans rien surligner
  await pose([0, 7.05], [0, 0], true);
  await W(400);
  r = await etat();
  ok(
    'devant la porte : « Taverne · n défi(s) à réclamer »',
    r.k === 'taverne' && /^Taverne · \d+ défi\(s\) à réclamer$/.test(r.lab),
    r
  );
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({
    v: !document.getElementById('batV').hidden,
    vu: __g().getTavVu(),
    n: document.querySelectorAll('#batV .vu').length
  }));
  ok('Action à la porte ouvre le panneau des défis', r.v && r.vu === null && r.n === 0, r);
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- la page Améliorer de la Taverne
  r = await G(() => {
    const g = __g();
    g.upOpen(g.save.vil.find(B => B.t === 'taverne'));
    const c = document.querySelector('#batV .pm-carte');
    const t = c.dataset.pm + ' | ' + c.querySelector('.pm-titre').textContent;
    document.getElementById('batV').hidden = true;
    return t;
  });
  ok('la page Améliorer s’ouvre : « Améliorer la Taverne »', r === 'amel | Améliorer la Taverne', r);
  // ---- de loin, l'intérieur n'est pas dessiné
  await pose([0, 75], [0, 0], true);
  await W(300);
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'taverne'),
      u = g.vilV.get(B.id).userData,
      nd = u.m.userData.nodes;
    return {
      dedans: nd.dedans.visible,
      feu: nd.feu.visible,
      patron: nd.patron.visible,
      toiles: u.tav.D.me.visible || u.tav.R.me.visible,
      trophees: u.tav.tro.visible
    };
  });
  ok(
    'à 75 m, ni la salle, ni le feu, ni l’aubergiste, ni les toiles, ni les trophées ne sont dessinés',
    !r.dedans && !r.feu && !r.patron && !r.toiles && !r.trophees,
    r
  );
  await G(() => clearInterval(window.__hold));

  // ---- les six niveaux : même place ; rien ne déborde sur les autres bâtiments, les chemins, les portails, ni sur les parcelles voisines de l'anneau
  // (leurs bâtiments supposés au plus grand, 8,5 m) ; toujours sous la cathédrale du même niveau
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'taverne'),
      H = g.save.vil.find(B => B.t === 'hall'),
      out = [];
    for (let l = 1; l <= 6; l++) {
      H.l = l;
      g.vilRe(H);
      B.l = l;
      g.vilRe(B);
      g.terraPlan();
      const v = g.vilV.get(B.id),
        pr = v.userData.m.userData.prep,
        hp = g.vilV.get(H.id).userData.m.userData.prep,
        R = g.rOf(B),
        coins = [],
        m = v.userData.m;
      let hautM = 0,
        objets = 0;
      m.traverse(q => {
        const A = q.geometry && q.geometry.attributes && q.geometry.attributes.position;
        if (!A) return;
        let o = q,
          dx = 0,
          dy = 0,
          dz = 0;
        while (o && o !== m) {
          dx += o.position.x;
          dy += o.position.y;
          dz += o.position.z;
          o = o.parent;
        }
        for (let i = 0; i < A.array.length; i += 3) {
          const y = A.array[i + 1] + dy;
          if (y < 4) coins.push([A.array[i] + dx, A.array[i + 2] + dz]);
          hautM = Math.max(hautM, y);
        }
      });
      v.traverse(q => {
        if (q.isMesh || q.isSprite) objets++;
      });
      const coin = Math.max(...coins.map(q => Math.hypot(q[0], q[1]))),
        bord = Math.max(...v.userData.cols.map(o => Math.hypot(o[0] - B.x, o[1] - B.z) + o[2] * 0.4)),
        autres = g.save.vil.filter(o => o !== B && !g.CAT[o.t].pass && Math.hypot(o.x - B.x, o.z - B.z) < R + g.rOf(o)),
        voisines = g.PLOTS.filter(
          P =>
            P.ring === 1 &&
            Math.hypot(P.x - B.x, P.z - B.z) > 1 &&
            Math.hypot(P.x - B.x, P.z - B.z) < Math.max(coin, bord) + 8.5
        ),
        portails = g.LGAMES.filter(G => Math.hypot(G.x - B.x, G.z - B.z) < R + 11.5),
        chemins = g.ROADS.edges.filter(e => {
          const vx = e.bx - e.ax,
            vz = e.bz - e.az,
            l2 = vx * vx + vz * vz || 1,
            t = Math.max(0, Math.min(1, ((B.x - e.ax) * vx + (B.z - e.az) * vz) / l2));
          return Math.hypot(e.ax + vx * t - B.x, e.az + vz * t - B.z) < R + 1;
        }),
        tro = g.prepOf('tav.trophees', { t: [1, 1, 1, 1] }, '1111').tris;
      out.push({
        l,
        tris: pr.tris,
        tro,
        objets,
        haut: +hautM.toFixed(1),
        hall: +hp.max[1].toFixed(1),
        coin: +coin.toFixed(2),
        bord: +bord.toFixed(2),
        autres: autres.map(o => o.t).join(),
        voisines: voisines.length,
        portails: portails.length,
        chemins: chemins.length,
        cols: v.userData.cols.length,
        marche: (pr.marche || []).length
      });
    }
    B.l = 1;
    g.vilRe(B);
    H.l = 1;
    g.vilRe(H);
    return out;
  });
  console.log(
    '   niveaux : ' +
      r
        .map(
          q =>
            'niv. ' +
            q.l +
            ' ' +
            q.tris +
            ' + ' +
            q.tro +
            ' tri., ' +
            q.objets +
            ' objets, ' +
            q.haut +
            ' m (Hall ' +
            q.hall +
            ' m), coin à ' +
            q.coin +
            ' m'
        )
        .join(' · ')
  );
  ok(
    'à chaque niveau la Taverne tient dans son cercle (8,5 m), sans toucher bâtiment, chemin, portail ni parcelle voisine (à 8,5 m)',
    r.every(q => q.coin <= 8.5 && q.bord <= 8.5 && !q.autres && !q.voisines && !q.portails && !q.chemins),
    r
  );
  ok(
    'elle s’embellit avec le niveau, moins haute que la cathédrale du même niveau, au plus ~20 000 triangles avec les trophées',
    r[0].haut > 6 &&
      r[5].tris > r[0].tris &&
      r[2].haut > r[1].haut &&
      r[1].haut > r[0].haut &&
      r[3].cols > r[2].cols &&
      r[4].haut > r[3].haut &&
      r.every(q => q.haut < q.hall && q.tris + q.tro < 20000) &&
      r[3].marche === 2,
    r.map(q => [q.haut, q.hall, q.tris + q.tro])
  );
  // le sol où l'on marche : le plancher de la salle, la terrasse (niveau 4)
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'taverne'),
      a = g.vilMonde(B, 0, 0),
      t = g.vilMonde(B, 3, 5.6),
      salle = +(g.walkAt(a[0], a[1], 1e9) - B.y).toFixed(2);
    B.l = 4;
    g.vilRe(B);
    const terr = +(g.walkAt(t[0], t[1], 1e9) - B.y).toFixed(2);
    B.l = 1;
    g.vilRe(B);
    return { salle, terr };
  });
  ok(
    'on marche sur le plancher de la salle, et sur la terrasse au niveau 4',
    r.salle > 0.1 && r.salle < 0.14 && r.terr > 0.2 && r.terr < 0.24,
    r
  );

  // ---- en visite chez un autre joueur : sa Taverne à son niveau, nos propres défis au tableau
  r = await G(() => {
    const g = __g();
    g.islVisit(
      'x',
      {
        e: 5,
        v: [
          ['hall', 0, 0, 3.14, 5],
          ['taverne', 30, 0, -1.57, 5]
        ],
        t: 'A99999999'
      },
      'test'
    );
    const B = g.save.vil.find(B => B.t === 'taverne'),
      v = B && g.vilV.get(B.id),
      a = B && g.vilMonde(B, 2.95, -1.03),
      L = g.LB;
    if (a) {
      L.x = a[0];
      L.z = a[1];
      L.y = g.walkAt(a[0], a[1], 1e9);
      // (la présence du salon renverrait vite chez soi : le tableau est mis à jour tout de suite, comme à l'image suivante)
      g.tavTick(v.userData, v);
    }
    const o = {
      vis: g.VISIT.on,
      l: B && g.lvOf(B),
      cols: v && v.userData.cols.length,
      sig: v && v.userData.tav.D.sig,
      lab: g.tavLab(0),
      marche: g.LWALK.filter(W => W.q).length
    };
    g.islHome();
    return Object.assign(o, { back: !g.VISIT.on });
  });
  ok(
    'en visite : la Taverne de l’hôte (niveau 5), nos défis à son tableau, son plancher et sa terrasse, puis retour',
    r.vis &&
      r.l === 5 &&
      r.cols > 60 &&
      /kills150\/96/.test(r.sig) &&
      /Élimine 150/.test(r.lab) &&
      r.marche === 2 &&
      r.back,
    r
  );

  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 8).join('\n'));
  await b.close();
})();
