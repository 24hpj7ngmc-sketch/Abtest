// test de la Mine d'étoiles (V13.7) : on entre à pied dans la galerie jusqu'à la salle du grand filon, la roche arrête (dedans comme dehors),
// le wagonnet de la réserve se remplit selon l'or qui attend et « Voir » le ramasse (sinon ouvre la fiche), le grand filon ouvre la fiche de la mine,
// la porte l'ouvre toujours, l'or se ramasse en passant, l'intérieur n'est pas dessiné de loin, chaque niveau tient à sa place, la visite chez un autre joueur.
//   usage : ./mktest.sh puis node tests/runmine.js (≈ 40 s)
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
  // le village d'exemple, et la mine posée sur sa parcelle (dans le village de départ, elle n'est pas encore là)
  await G(() => {
    const g = __g(),
      q = g.PLOTS[3];
    g.vilDemo();
    const d0 = g.save.dev;
    g.save.dev = true;
    g.vilPlace('mine', q.x, q.z, -q.a);
    g.save.dev = d0;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  // se poser à un point du repère de la Mine (la porte côté +Z), regarder vers un autre ; « tenir » rejoue la pose à chaque image
  const pose = (o, c, tenir) =>
    G(
      ([o, c, tenir]) => {
        const g = __g(),
          L = g.LB,
          B = g.save.vil.find(B => B.t === 'mine'),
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
  // pousser le joystick (avant, droite) pendant ms millisecondes, en relevant la position dans le repère de la Mine
  const marche = async (f, r, ms) => {
    await G(
      ([f, r]) => {
        clearInterval(window.__hold);
        window.__trace = [];
        window.__hold = setInterval(() => {
          const g = __g(),
            L = g.LB,
            B = g.save.vil.find(B => B.t === 'mine'),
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
  const etiq = () =>
    G(() => {
      const n = __g().LB.near;
      return {
        k: n && n.k,
        lab: document.querySelector('#wheelL').textContent,
        b: document.querySelector('#bFire').textContent
      };
    });
  const info = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mine'),
      v = B && g.vilV.get(B.id);
    return {
      l: B && (B.l || 1),
      cols: v && v.userData.cols.length,
      voir: v && v.userData.mineV.map(V => V.k).join(),
      r: B && g.rOf(B),
      fix: !!g.CAT.mine.fix
    };
  });
  ok(
    'la mine est un bâtiment où l’on entre : parois en obstacles, wagonnet et grand filon à regarder, emprise de 8,5 m',
    info.cols > 60 && info.voir === 'wagon,filon' && info.r === 8.5 && info.fix,
    info
  );
  const haut = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'mine');
      return +(g.LB.y - B.y).toFixed(2);
    });

  // ---- on entre à pied : du carreau, à côté du wagonnet, par la bouche, jusqu'à la salle du grand filon
  await pose([0.9, 11], [0.9, 0]);
  const t1 = await marche(1, 0, 3200),
    z1 = t1[t1.length - 1],
    y1 = await haut();
  ok(
    'on entre à pied jusqu’à la salle du grand filon (repère de la Mine : ' +
      z1.map(v => v.toFixed(1)).join(' ; ') +
      ')',
    Math.hypot(z1[0], z1[1] + 4.4) < 2.7 &&
      y1 > 0.1 &&
      y1 < 0.2 &&
      t1.some(q => Math.abs(q[0]) < 1.2 && q[1] > 0 && q[1] < 1.5),
    { z1, y1 }
  );
  // ---- dedans, la roche arrête : on pousse dans huit directions depuis le milieu de la salle, puis de la galerie ; on ne sort que par la bouche
  let dehors = [];
  const dans = q => Math.hypot(q[0], q[1] + 4.4) < 2.75 || (Math.abs(q[0]) < 1.45 && q[1] > -2.4 && q[1] < 2.7);
  for (const c of [
    [0, -4.0],
    [0, 0.5]
  ])
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      await pose(c, [c[0] + Math.sin(a) * 10, c[1] + Math.cos(a) * 10]);
      const T = await marche(1, 0, 1300);
      let sorti = false;
      for (const q of T) {
        if (Math.abs(q[0]) < 1.45 && q[1] > 2.2) sorti = true;
        if (!dans(q) && !(sorti && q[1] > 2.2)) dehors.push([c[1], k, q.map(v => +v.toFixed(2))]);
      }
    }
  ok(
    'dedans, personne ne passe à travers la roche (huit directions, salle et galerie)',
    dehors.length === 0,
    dehors.slice(0, 4)
  );
  // de dehors, on ne traverse pas non plus la butte, ni la falaise
  await pose([12, -3], [0, -3]);
  let T = await marche(1, 0, 1800);
  ok('de dehors, la butte arrête', Math.min(...T.map(q => q[0])) > 5.8, T[T.length - 1]);
  await pose([4, 6], [4, -5]);
  T = await marche(1, 0, 1500);
  ok('la falaise arrête', Math.min(...T.map(q => q[1])) > 2.2, T[T.length - 1]);

  // ---- le wagonnet de la réserve : il se remplit avec l'or qui attend, son étiquette le dit, « Voir » ramasse
  const charge = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'mine'),
        o = g.vilV.get(B.id).userData.mineW;
      return { n: o.n, sig: o.sig, m: o.m && o.m.userData.prep.n, cap: g.hvCap('mine', g.lvOf(B)) };
    });
  await G(() => {
    __g().save.hv.s.mine = 0;
  });
  await W(250);
  const c0 = await charge();
  await G(() => {
    __g().save.hv.s.mine = 50;
  });
  await W(250);
  const c1 = await charge();
  await G(() => {
    const g = __g();
    g.save.hv.s.mine = g.hvCap('mine', 1);
  });
  await W(250);
  const c2 = await charge();
  ok(
    'le wagonnet suit la réserve : vide, aux cinq sixièmes, plein (et la plaque du heurtoir)',
    c0.n === 0 && c0.m === 0 && c1.n === 5 && c1.m === 5 && c2.n === 6 && c0.sig !== c1.sig && /^50\|1$/.test(c1.sig),
    { c0, c1, c2 }
  );
  await G(() => {
    __g().save.hv.s.mine = 50;
  });
  await pose([1.3, 5.9], [0, 5.9], true);
  await W(500);
  let r = await etiq();
  ok(
    'devant le wagonnet : « Wagonnet · +50 or à ramasser », le bouton dit « Voir »',
    r.k === 'wagon' && r.lab === 'Wagonnet · +50 or à ramasser' && /Voir/.test(r.b),
    r
  );
  r = await G(async () => {
    const g = __g(),
      o0 = g.save.gold;
    g.lobAct(1);
    await new Promise(f => setTimeout(f, 300));
    return { gain: g.save.gold - o0, s: g.save.hv.s.mine, up: !document.getElementById('batV').hidden };
  });
  ok('Action devant le wagonnet ramasse l’or (+50), sans ouvrir de panneau', r.gain === 50 && r.s === 0 && !r.up, r);
  r = await etiq();
  ok(
    'vide, son étiquette dit qu’il se remplit à chaque partie',
    /^Wagonnet · 0 or · se remplit à chaque partie$/.test(r.lab),
    r
  );
  await G(() => {
    __g().save.hv.s.mine = 7;
  });
  await W(300);
  r = await G(async () => {
    const g = __g();
    g.lobAct(1);
    await new Promise(f => setTimeout(f, 300));
    return {
      up: !document.getElementById('batV').hidden,
      t:
        document.querySelector('#batV .pm-titre').textContent +
        ' ' +
        document.querySelector('#batV .pm-niv').textContent,
      s: g.save.hv.s.mine
    };
  });
  ok(
    'pas assez pour ramasser : Action ouvre la fiche de la mine',
    r.up && /^Mine d’étoiles niv\. 1$/.test(r.t) && r.s === 7,
    r
  );
  await G(() => {
    document.getElementById('batV').hidden = true;
  });

  // ---- le grand filon, au fond de la salle : son étiquette, « Voir » ouvre la fiche de la mine
  await pose([1.25, -5.55], [0, -6.8], true);
  await W(500);
  r = await etiq();
  ok(
    'devant le grand filon : « Grand filon · niv. 1 · +20 or par partie », « Voir »',
    r.k === 'filon' && r.lab === 'Grand filon · niv. 1 · +20 or par partie' && /Voir/.test(r.b),
    r
  );
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({
    up: !document.getElementById('batV').hidden,
    t: document.querySelector('#batV .pm-titre').textContent + ' ' + document.querySelector('#batV .pm-niv').textContent
  }));
  ok('Action devant le grand filon ouvre la fiche de la mine', r.up && /^Mine d’étoiles niv\. 1$/.test(r.t), r);
  await G(() => {
    document.getElementById('batV').hidden = true;
  });

  // ---- la porte, à l'entrée du carreau : l'ancien accès ouvre la fiche, comme avant
  await pose([0, 9.6], [0, 0], true);
  await W(400);
  r = await etiq();
  ok(
    'à l’entrée du carreau : « Mine d’étoiles · +20 or par partie »',
    r.k === 'mine' && r.lab === "Mine d'étoiles · +20 or par partie",
    r
  );
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => !document.getElementById('batV').hidden);
  ok('Action à la porte ouvre la fiche de la mine', r, r);
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- l'or se ramasse toujours en passant devant
  r = await G(async () => {
    const g = __g(),
      o0 = g.save.gold;
    g.save.hv.s.mine = 30;
    window.__nohv = false;
    await new Promise(f => setTimeout(f, 700));
    window.__nohv = true;
    return { gain: g.save.gold - o0, s: g.save.hv.s.mine };
  });
  ok('l’or de la mine se ramasse en passant devant', r.gain === 30 && r.s < 5, r);
  // ---- de loin, la galerie, la salle et la lueur du filon ne sont pas dessinées
  await pose([0, 75], [0, 0], true);
  await W(300);
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mine'),
      u = g.vilV.get(B.id).userData;
    return { dedans: u.m.userData.nodes.dedans.visible, filon: u.mineW.f.visible, wagon: !!u.mineW.m.parent };
  });
  ok(
    'à 75 m, ni la galerie ni la lueur du filon ne sont dessinées (le wagonnet, dehors, l’est)',
    !r.dedans && !r.filon && r.wagon,
    r
  );
  await G(() => clearInterval(window.__hold));

  // ---- les six niveaux : même place ; rien ne déborde sur les autres bâtiments (les deux voisins de l'anneau supposés à 8,5 m), les chemins,
  // les portails ; toujours sous la cathédrale du même niveau ; triangles et objets dessinés
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mine'),
      H = g.save.vil.find(B => B.t === 'hall'),
      out = [];
    for (let l = 1; l <= 6; l++) {
      H.l = l;
      g.vilRe(H);
      B.l = l;
      g.vilRe(B);
      g.terraPlan();
      g.save.hv.s.mine = g.hvCap('mine', l);
      const v = g.vilV.get(B.id),
        o = v.userData.mineW;
      g.mineCharge(o);
      const pr = v.userData.m.userData.prep,
        hp = g.vilV.get(H.id).userData.m.userData.prep,
        R = g.rOf(B),
        m = v.userData.m;
      let coin = 0,
        haut = 0,
        objets = 0;
      m.traverse(q => {
        const A = q.geometry && q.geometry.attributes && q.geometry.attributes.position;
        if (!A) return;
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
          coin = Math.max(coin, Math.hypot(A.array[i] + dx, A.array[i + 2] + dz));
          haut = Math.max(haut, A.array[i + 1] + dy);
        }
      });
      v.traverse(q => {
        if (q.isMesh || q.isSprite) objets++;
      });
      const bord = Math.max(...v.userData.cols.map(o => Math.hypot(o[0] - B.x, o[1] - B.z) + o[2] * 0.4)),
        voisins = [g.PLOTS[2], g.PLOTS[4]].filter(q => Math.hypot(q.x - B.x, q.z - B.z) < Math.max(coin, R) + 8.5),
        autres = g.save.vil.filter(o => o !== B && !g.CAT[o.t].pass && Math.hypot(o.x - B.x, o.z - B.z) < R + g.rOf(o)),
        portails = g.LGAMES.filter(G => Math.hypot(G.x - B.x, G.z - B.z) < R + 11.5),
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
        charge: o.m.userData.prep.tris,
        objets,
        haut: +haut.toFixed(1),
        hall: +hp.max[1].toFixed(1),
        coin: +coin.toFixed(2),
        bord: +bord.toFixed(2),
        voisins: voisins.length,
        autres: autres.map(o => o.t).join(),
        portails: portails.length,
        chemins: chemins.length,
        cols: v.userData.cols.length
      });
    }
    B.l = 1;
    g.vilRe(B);
    H.l = 1;
    g.vilRe(H);
    g.save.hv.s.mine = 0;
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
            q.charge +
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
    'à chaque niveau la Mine tient dans son cercle (8,5 m), sans toucher bâtiment, voisin à 8,5 m, chemin ni portail',
    r.every(q => q.coin <= 8.5 && q.bord <= 8.6 && !q.voisins && !q.autres && !q.portails && !q.chemins),
    r
  );
  ok(
    'elle s’embellit avec le niveau, moins haute que la cathédrale du même niveau, moins de 20 000 triangles',
    r[0].haut > 7 &&
      r[5].tris > r[0].tris &&
      r[1].haut > r[0].haut + 3 &&
      r.every(q => q.haut < q.hall && q.tris + q.charge < 20000),
    r.map(q => [q.haut, q.hall, q.tris + q.charge])
  );
  // le sol où l'on marche : le carreau, la galerie, la salle (au-dessus du dallage que le village pose autour de chaque bâtiment)
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mine'),
      f = (x, z) => {
        const a = g.vilMonde(B, x, z);
        return +(g.walkAt(a[0], a[1], B.y + 0.2) - B.y).toFixed(2);
      };
    const a = g.vilMonde(B, 0, 12);
    return {
      carreau: f(0, 5),
      galerie: f(0, 0),
      salle: f(1, -4.4),
      dehors: +(g.walkAt(a[0], a[1], B.y + 0.2) - g.hAt(a[0], a[1])).toFixed(2)
    };
  });
  ok(
    'on marche sur le sol du carreau, de la galerie et de la salle',
    r.carreau === 0.14 && r.galerie === 0.14 && r.salle === 0.14 && r.dehors === 0,
    r
  );
  // au niveau 5, la seconde galerie s'ouvre : on y entre depuis la salle
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mine');
    B.l = 5;
    g.vilRe(B);
    return g.vilV.get(B.id).userData.cols.length;
  });
  await pose([-1.0, -4.0], [-4.0, -2.8]);
  T = await marche(1, 0, 1600);
  const z5 = T[T.length - 1];
  ok('au niveau 5, on entre dans la seconde galerie (les cristaux géants au bout)', z5[0] < -3.2 && z5[0] > -5.2, {
    cols: r,
    z5
  });
  await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mine');
    B.l = 1;
    g.vilRe(B);
  });

  // ---- en visite chez un autre joueur : sa Mine à son niveau, notre propre réserve dans le wagonnet ; « Voir » ramasse ce qui est à nous
  r = await G(() => {
    const g = __g();
    g.save.hv.s.mine = 40;
    g.islVisit(
      'x',
      {
        e: 4,
        v: [
          ['hall', 0, 0, 3.14, 4],
          ['mine', 30, 0, -1.57, 3]
        ],
        t: 'A99999999'
      },
      'test'
    );
    const B = g.save.vil.find(B => B.t === 'mine'),
      v = B && g.vilV.get(B.id);
    if (v) g.mineCharge(v.userData.mineW);
    const o = {
        vis: g.VISIT.on,
        l: B && g.lvOf(B),
        n: v && v.userData.mineW.n,
        cols: v && v.userData.cols.length,
        marche: g.LWALK.filter(W => W.q).length,
        lab: B && g.mineLab({ k: 'wagon', B }),
        fil: B && g.mineLab({ k: 'filon', B })
      },
      o0 = g.save.gold;
    g.mineVoir({ k: 'wagon', B });
    o.gain = g.save.gold - o0;
    g.islHome();
    return Object.assign(o, { back: !g.VISIT.on });
  });
  ok(
    'en visite : la Mine de l’hôte (niveau 3), notre réserve dans le wagonnet, « Voir » la ramasse, puis retour',
    r.vis &&
      r.l === 3 &&
      r.n === 4 &&
      r.cols > 60 &&
      r.marche >= 2 &&
      r.lab === 'Wagonnet · +40 or à ramasser' &&
      /^Grand filon · niv. 3 · \+70 or/.test(r.fil) &&
      r.gain === 40 &&
      r.back,
    r
  );

  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 8).join('\n'));
  await b.close();
})();
