// test de la Maison : on y entre à pied par la porte (et par le portail du jardin au niveau 5), ses murs et ses meubles arrêtent, chacun des cinq objets du panneau
// (lit, coffre, phonographe, établi, maquette de l'île) a son étiquette et ouvre le panneau de la Maison sur sa ligne, l'état est suivi (son, mode dev, relief,
// portraits des héros), la porte ouvre toujours le panneau, on se réveille devant la porte, l'intérieur n'est pas dessiné de loin, chaque niveau tient à sa place,
// la visite chez un autre joueur.
//   usage : ./mktest.sh puis node tests/runmaison.js (≈ 40 s)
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
    // V14.0 : tous les éléments ouverts (comme une sauvegarde d'avant le Hall des éléments), sans maîtrise
    if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"elAll":1}');
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(800);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ok = (n, c, d) => console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  await G(() => {
    const g = __g();
    // (géants) vilDemo ne place plus que le plan du village : on pose le bâtiment seul, au sud du centre
    for (const B of g.save.vil.slice()) g.vilDel(B);
    const B0 = { t: 'maison', x: 0, z: 70, r: 0, l: 1 };
    g.save.vil.push(B0);
    g.vilAdd(B0);
    g.terrLocks();
    g.vilGround();
    g.save.snd = true;
    g.save.dev = false;
    g.save.devOk = true;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  // se poser à un point du repère de la Maison (la porte côté +Z), regarder vers un autre ; « tenir » rejoue la pose à chaque image
  const pose = (o, c, tenir) =>
    G(
      ([o, c, tenir]) => {
        const g = __g(),
          L = g.LB,
          B = g.save.vil.find(B => B.t === 'maison'),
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
  // pousser le joystick (avant, droite) pendant ms millisecondes, en relevant la position dans le repère de la Maison
  const marche = async (f, r, ms) => {
    await G(
      ([f, r]) => {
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
  const niveau = l =>
    G(l => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison'),
        H = g.save.vil.find(B => B.t === 'hall');
      H.l = Math.max(H.l || 1, l);
      g.vilRe(H);
      B.l = l;
      g.vilRe(B);
      g.vilGround();
    }, l);
  const info = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      v = g.vilV.get(B.id);
    return {
      l: B.l || 1,
      fix: !!g.CAT.maison.fix,
      cols: v.userData.cols.length,
      objets: v.userData.chez.C.map(P => P.k).join(),
      r: g.rOf(B)
    };
  });
  ok(
    'la maison est un bâtiment où l’on entre : murs et meubles en obstacles, cinq objets, emprise de 8,2 m (au plus 8,5)',
    info.fix && info.cols > 60 && info.objets === 'lit,or,flat,snd,dev' && info.r === 8.2,
    info
  );
  const haut = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison');
      return +(g.LB.y - B.y).toFixed(2);
    });

  // ---- on se réveille devant la porte, dehors, et la porte ouvre le panneau comme avant
  let r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      dx = (g.lobSpawn(), g.LB.x - B.x),
      dz = g.LB.z - B.z,
      c = Math.cos(B.r),
      s = Math.sin(B.r),
      q = [dx * c - dz * s, dx * s + dz * c],
      dans = g.lobCercles().filter(o => Math.hypot(g.LB.x - o[0], g.LB.z - o[1]) < o[2]).length;
    return new Promise(f =>
      setTimeout(
        () =>
          f({
            q: q.map(v => +v.toFixed(2)),
            dans,
            k: g.LB.near && g.LB.near.k,
            lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
          }),
        300
      )
    );
  });
  ok(
    'au réveil : devant la porte (6,2 m), dehors, dans aucun obstacle, « Entrer chez toi »',
    Math.abs(r.q[0]) < 0.1 &&
      Math.abs(r.q[1] - 6.2) < 0.1 &&
      r.dans === 0 &&
      r.k === 'maison' &&
      r.lab === 'Entrer chez toi',
    r
  );

  // ---- on monte les deux marches et on entre par la porte, à pied
  await pose([0, 9], [0, 0]);
  const t1 = await marche(1, 0, 1600),
    z1 = t1[t1.length - 1],
    y1 = await haut();
  ok(
    'on monte les marches et on entre à pied (repère de la Maison : ' + z1.map(v => v.toFixed(1)).join(' ; ') + ')',
    z1[1] < 3.0 &&
      Math.abs(z1[0]) < 3.6 &&
      y1 > 0.25 &&
      y1 < 0.35 &&
      // la ligne de la façade (z = 3,4) est franchie entre les deux montants de la porte
      t1.some(
        (q, i) =>
          i &&
          t1[i - 1][1] > 3.4 &&
          q[1] <= 3.4 &&
          Math.abs(q[0] + ((t1[i - 1][0] - q[0]) * (3.4 - q[1])) / (t1[i - 1][1] - q[1] || 1)) < 0.75
      ),
    { z1, y1 }
  );
  // ---- dedans, les murs arrêtent : on pousse dans huit directions, on ne sort que par la porte
  let dehors = [];
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    await pose([0, 2.0], [Math.sin(a) * 10, 2.0 + Math.cos(a) * 10]);
    const T = await marche(1, 0, 1300);
    let sorti = false;
    for (const q of T) {
      const dansSalle = Math.abs(q[0]) < 3.8 && q[1] < 3.2 && q[1] > -3.2,
        porte = Math.abs(q[0]) < 0.75 && q[1] >= 3.2 && q[1] <= 3.7;
      if (porte) sorti = true;
      if (!dansSalle && !porte && !(sorti && q[1] > 3.7)) dehors.push([k, q.map(v => +v.toFixed(2))]);
    }
  }
  ok('dedans, personne ne passe à travers les murs (huit directions)', dehors.length === 0, dehors.slice(0, 4));
  // les meubles arrêtent : la table ronde, le lit, l'établi
  await pose([0, 2.0], [0, -10]);
  let T = await marche(1, 0, 1000);
  ok(
    'la table arrête (on n’entre pas dans son cercle)',
    T.every(q => Math.hypot(q[0], q[1] - 0.7) > 0.65),
    T[T.length - 1]
  );
  await pose([-1.6, -2.0], [-10, -2.0]);
  T = await marche(1, 0, 1000);
  ok(
    'le lit arrête',
    T.every(q => q[0] > -2.45),
    T[T.length - 1]
  );
  await pose([2.0, -2.2], [10, -2.2]);
  T = await marche(1, 0, 1000);
  ok(
    'l’établi arrête',
    T.every(q => q[0] < 3.1),
    T[T.length - 1]
  );
  // de dehors, on ne traverse pas non plus : le mur de gauche
  await pose([-12, -1.0], [0, -1.0]);
  T = await marche(1, 0, 1600);
  ok('de dehors, le mur de la maison arrête', Math.max(...T.map(q => q[0])) < -4.2, T[T.length - 1]);

  // ---- les cinq objets : l'étiquette, « Voir », puis Action ouvre le panneau de la Maison sur leur ligne
  const devant = async k => {
    const o = await G(k => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison'),
        P = g.vilV.get(B.id).userData.chez.C.find(q => q.k === k);
      return { a: P.a[0], x: P.x, z: P.z };
    }, k);
    await pose(o.a, [o.x, o.z], true);
    await W(450);
    return G(() => {
      const g = __g(),
        n = g.LB.near,
        B = g.save.vil.find(B => B.t === 'maison');
      return {
        k: n && n.k,
        ch: n && n.ch,
        lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, ''),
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
    flat: /^La maquette de l'île · son relief, ses bâtiments$/
  };
  for (const k of ['lit', 'or', 'snd', 'dev', 'flat']) {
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
  // ---- l'état suivi : son coupé (le disque s'arrête), mode dev (la lampe de l'établi), le coffre suit le niveau de la Maison
  r = await devant('snd');
  const disque = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison');
      return g.vilV.get(B.id).userData.m.userData.nodes.disque.rotation.y;
    });
  let d0 = await disque();
  await W(300);
  let d1 = await disque();
  await G(() => {
    __g().save.snd = false;
  });
  await W(300);
  const d2 = await disque();
  await W(300);
  const d3 = await disque(),
    l2 = await G(() =>
      document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
    );
  await G(() => {
    __g().save.snd = true;
  });
  ok(
    'le disque tourne quand le son est activé, s’arrête quand il est coupé, l’étiquette suit',
    d1 !== d0 && d3 === d2 && l2 === 'Le phonographe · son coupé',
    { d0, d1, d2, d3, l2 }
  );
  r = await devant('dev');
  const lampe = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison');
      return {
        dl: g.vilV.get(B.id).userData.chez.dl.visible,
        lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
      };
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
    !e0.dl && e1.dl && e1.lab === "L'établi · mode dev activé",
    { e0, e1 }
  );
  await niveau(3);
  r = await devant('or');
  ok('le coffre suit le niveau de la Maison (niveau 3 : +20 %)', r.lab === "Ton coffre · +20 % d'or en partie", r);
  // ---- la maquette suit le relief : une butte sculptée la change, remettre l'île à plat (panneau, deux appuis) la rend plate
  const maq = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison'),
        o = g.vilV.get(B.id).userData.chez;
      // la hauteur (en quarts de mètre) du point de la maquette le plus proche du milieu de la butte (70 ; 20)
      const R = g.getRI(),
        i = Math.round(((70 + R) / (2 * R)) * 24),
        j = Math.round(((20 + R) / (2 * R)) * 24);
      return { h: +o.ik.split('|')[1].split(',')[i + j * 25], tris: o.tris, vis: o.ile.visible };
    });
  await W(1100);
  const m0 = await maq();
  // une butte de 6 m, 30 m de rayon, à l'est du village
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
  r = await devant('flat');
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
    'la maquette suit le relief de l’île : une butte de 6 m s’y voit, remettre l’île à plat (panneau) l’efface',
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
  // V16.2 (Neutre) : un élément se porte seulement s'il a été acheté pour ce héros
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
  // ---- la porte : l'ancien accès ouvre le panneau, sans ligne surlignée
  await pose([0, 7.4], [0, 0], true);
  await W(400);
  r = await G(() => ({
    k: __g().LB.near && __g().LB.near.k,
    lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
  }));
  const o2 = await ouvre();
  ok(
    'devant la porte : « Entrer chez toi », Action ouvre le panneau',
    r.k === 'maison' && r.lab === 'Entrer chez toi' && o2.v && o2.vu === null && o2.row === '',
    Object.assign(r, o2)
  );
  // ---- au niveau 5 : on entre dans le jardin par le portail, la clôture arrête
  await niveau(5);
  await pose([0, 11], [0, 0]);
  T = await marche(1, 0, 1600);
  ok('au niveau 5, on entre par le portail du jardin jusque dans la maison', T[T.length - 1][1] < 3.0, T[T.length - 1]);
  await pose([-9.5, -4], [0, -4]);
  T = await marche(1, 0, 1200);
  ok(
    'la clôture du jardin arrête',
    Math.max(...T.map(q => Math.hypot(q[0], q[1]))) > 7.9 && T.every(q => Math.hypot(q[0], q[1]) > 7.4),
    T[T.length - 1]
  );
  // ---- de loin, l'intérieur n'est pas dessiné
  await pose([0, 75], [0, 0], true);
  await W(300);
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      u = g.vilV.get(B.id).userData,
      o = u.chez;
    return {
      dedans: u.m.userData.nodes.dedans.visible,
      maquette: o.ile.visible,
      portraits: o.tl.visible,
      feu: o.feu.visible
    };
  });
  ok(
    'à 75 m, ni l’intérieur, ni la maquette, ni les portraits, ni le feu ne sont dessinés',
    !r.dedans && !r.maquette && !r.portraits && !r.feu,
    r
  );
  await G(() => clearInterval(window.__hold));

  // ---- les six niveaux : même place ; rien ne déborde sur les autres bâtiments, les chemins, les portails, ni sur les deux voisins de l'anneau supposés à 8,5 m ;
  // toujours sous la cathédrale ; triangles (modèle + maquette) sous 20 000
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      H = g.save.vil.find(B => B.t === 'hall'),
      out = [];
    // les deux parcelles voisines sur l'anneau (60° de part et d'autre)
    const pi = g.PLOTS.map((q, i) => [Math.hypot(q.x - B.x, q.z - B.z), i]).sort((a, b) => a[0] - b[0])[0][1],
      vois = [(pi + 1) % 6, (pi + 5) % 6].map(i => g.PLOTS[i]);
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
        m = v.userData.m,
        o = v.userData.chez;
      g.chezIle(o);
      let haut = 0,
        objets = 0;
      // (sans la fumée de la cheminée)
      const fu = m.userData.nodes.fumee;
      m.traverse(q => {
        const A = q.geometry && q.geometry.attributes && q.geometry.attributes.position;
        if (!A || q.parent === fu) return;
        let p = q,
          dx = 0,
          dy = 0,
          dz = 0;
        while (p && p !== m) {
          dx += p.position.x;
          dy += p.position.y;
          dz += p.position.z;
          p = p.parent;
        }
        for (let i = 0; i < A.array.length; i += 3) {
          const y = A.array[i + 1] + dy;
          if (y < 4) coins.push([A.array[i] + dx, A.array[i + 2] + dz]);
          haut = Math.max(haut, y);
        }
      });
      v.traverse(q => {
        if (q.isMesh || q.isSprite) objets++;
      });
      const bord = Math.max(...v.userData.cols.map(o => Math.hypot(o[0] - B.x, o[1] - B.z) + o[2] * 0.4)),
        autres = g.save.vil.filter(o => o !== B && !g.CAT[o.t].pass && Math.hypot(o.x - B.x, o.z - B.z) < R + g.rOf(o)),
        portails = g.LGAMES.filter(G => Math.hypot(G.x - B.x, G.z - B.z) < R + 11.5),
        voisins = vois.filter(q => Math.hypot(q.x - B.x, q.z - B.z) < R + 8.5),
        chemins = g.ROADS.edges.filter(e => {
          const vx = e.bx - e.ax,
            vz = e.bz - e.az,
            l2 = vx * vx + vz * vz || 1,
            t = Math.max(0, Math.min(1, ((B.x - e.ax) * vx + (B.z - e.az) * vz) / l2));
          return Math.hypot(e.ax + vx * t - B.x, e.az + vz * t - B.z) < R + 1;
        });
      out.push({
        l,
        tris: pr.tris,
        expo: o.tris + 14,
        objets,
        haut: +haut.toFixed(1),
        hall: +hp.max[1].toFixed(1),
        coin: +Math.max(...coins.map(q => Math.hypot(q[0], q[1]))).toFixed(2),
        bord: +bord.toFixed(2),
        autres: autres.map(o => o.t).join(),
        portails: portails.length,
        voisins: voisins.length,
        chemins: chemins.length,
        chez: o.C.length,
        cols: v.userData.cols.length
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
            q.expo +
            ' tri., ' +
            q.objets +
            ' objets, ' +
            q.cols +
            ' cercles, ' +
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
    'à chaque niveau la Maison tient dans son cercle (8,2 m), sans toucher bâtiment, chemin, portail, ni ses deux voisins de l’anneau à 8,5 m',
    r.every(
      q => q.coin <= 8.3 && q.bord <= 8.3 && !q.autres && !q.portails && !q.voisins && !q.chemins && q.chez === 5
    ),
    r
  );
  ok(
    'elle s’embellit avec le niveau, moins haute que la cathédrale du même niveau, moins de 20 000 triangles',
    r[0].haut > 5 &&
      r[5].tris > r[0].tris &&
      r[2].haut > r[1].haut &&
      r[3].haut > r[2].haut &&
      r.every(q => q.haut < q.hall && q.tris + q.expo <= 20000),
    r.map(q => [q.haut, q.hall, q.tris + q.expo])
  );
  // le sol où l'on marche suit la maison posée ailleurs : le plancher, les marches à mi-hauteur
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      a = g.vilMonde(B, 0, 4.55),
      b = g.vilMonde(B, -2, 0);
    return {
      marche: +(g.walkAt(a[0], a[1], 1e9) - B.y).toFixed(2),
      salle: +(g.walkAt(b[0], b[1], 1e9) - B.y).toFixed(2)
    };
  });
  ok(
    'on marche sur les marches (à mi-hauteur) et sur le plancher',
    r.marche > 0.1 && r.marche < 0.25 && r.salle > 0.28 && r.salle < 0.32,
    r
  );

  // ---- en visite chez un autre joueur : sa Maison à son niveau, nos propres réglages dans les étiquettes
  r = await G(() => {
    const g = __g();
    g.save.snd = false;
    g.islVisit(
      'x',
      {
        e: 4,
        v: [
          ['hall', 0, 0, 3.14, 4],
          ['maison', 30, 0, -1.57, 3]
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
        marche: g.LWALK.filter(W => W.q).length,
        lab: g.chezLab('snd')
      };
    g.islHome();
    g.save.snd = true;
    return Object.assign(o, { back: !g.VISIT.on });
  });
  ok(
    'en visite : la Maison de l’hôte (niveau 3), ses cinq objets, ses marches, nos réglages, puis retour',
    r.vis &&
      r.l === 3 &&
      r.chez === 5 &&
      r.cols > 60 &&
      r.marche === 3 &&
      r.lab === 'Le phonographe · son coupé' &&
      r.back,
    r
  );

  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 8).join('\n'));
  await b.close();
})();
