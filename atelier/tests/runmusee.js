// test du Musée (V13.6) : on monte ses marches et on y entre à pied, ses murs arrêtent, chaque pièce exposée a son étiquette et ouvre le panneau du musée sur elle,
// une pièce trouvée apparaît (une pas encore trouvée reste voilée), l'étoile d'un héros prend la couleur de son élément, la porte ouvre toujours le panneau,
// l'or se ramasse, l'intérieur n'est pas dessiné de loin, chaque niveau tient à sa place, la visite chez un autre joueur.
//   usage : ./mktest.sh puis node tests/runmusee.js (≈ 40 s)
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
    g.vilDemo();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  // se poser à un point du repère du Musée (la porte côté +Z), regarder vers un autre ; « tenir » rejoue la pose à chaque image
  const pose = (o, c, tenir) =>
    G(
      ([o, c, tenir]) => {
        const g = __g(),
          L = g.LB,
          B = g.save.vil.find(B => B.t === 'musee'),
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
  // où est le joueur, dans le repère du Musée
  const ici = () =>
    G(() => {
      const g = __g(),
        L = g.LB,
        B = g.save.vil.find(B => B.t === 'musee'),
        dx = L.x - B.x,
        dz = L.z - B.z,
        c = Math.cos(B.r),
        s = Math.sin(B.r);
      return [+(dx * c - dz * s).toFixed(2), +(dx * s + dz * c).toFixed(2)];
    });
  // pousser le joystick (avant, droite) pendant ms millisecondes, en relevant la position
  const marche = async (f, r, ms) => {
    await G(
      ([f, r]) => {
        clearInterval(window.__hold);
        window.__trace = [];
        window.__hold = setInterval(() => {
          const g = __g(),
            L = g.LB,
            B = g.save.vil.find(B => B.t === 'musee'),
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
  const info = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'musee'),
      v = g.vilV.get(B.id);
    return {
      l: B.l || 1,
      cols: v.userData.cols.length,
      pieces: v.userData.pieces.map(P => P.k).join(),
      r: g.rOf(B),
      x: B.x,
      z: B.z
    };
  });
  ok(
    'le musée est un bâtiment où l’on entre : murs en obstacles, quinze pièces exposées, emprise de 9,4 m',
    info.cols > 60 &&
      info.pieces.split(',').length === 15 &&
      /couronne/.test(info.pieces) &&
      /etoile_vent/.test(info.pieces) &&
      info.r === 9.4,
    info
  );
  // la hauteur du joueur au-dessus du pied du musée (le soubassement est à 0,75 m)
  const haut = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'musee');
      return +(g.LB.y - B.y).toFixed(2);
    });

  // ---- on monte les grandes marches et on entre par la porte, à pied
  // (l'estrade de la Couronne est ronde : on glisse autour, on reste dans la galerie)
  await pose([0, 14], [0, 0]);
  const t1 = await marche(1, 0, 2600),
    z1 = t1[t1.length - 1],
    y1 = await haut();
  ok(
    'on monte les marches et on entre à pied (repère du Musée : ' + z1.map(v => v.toFixed(1)).join(' ; ') + ')',
    z1[1] < 3.5 &&
      Math.abs(z1[0]) < 4.6 &&
      y1 > 0.7 &&
      y1 < 0.85 &&
      t1.some(q => Math.abs(q[0]) < 1.3 && q[1] > 4.3 && q[1] < 4.9),
    { z1, y1 }
  );
  // ---- dedans, les murs arrêtent : on pousse dans huit directions, on ne sort que par la porte
  let dehors = [];
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    await pose([0, 1.6], [Math.sin(a) * 10, 1.6 + Math.cos(a) * 10]);
    const T = await marche(1, 0, 1500);
    // dans l'épaisseur du mur de façade, seulement par la porte ; au-delà, on est sorti par elle (sous la charge, les pas sont longs)
    let sorti = false;
    for (const q of T) {
      const dansSalle = Math.abs(q[0]) < 4.6 && q[1] < 4.3 && q[1] > -5.7,
        porte = Math.abs(q[0]) < 1.3 && q[1] >= 4.3 && q[1] <= 5.0;
      if (porte) sorti = true;
      if (!dansSalle && !porte && !(sorti && q[1] > 5.0)) dehors.push([k, q.map(v => +v.toFixed(2))]);
    }
  }
  ok('dedans, personne ne passe à travers les murs (huit directions)', dehors.length === 0, dehors.slice(0, 4));
  // les vitrines arrêtent (on n'entre jamais dans leur cercle)
  await pose([0, 1.3], [10, 1.3]);
  let T = await marche(1, 0, 1500);
  // (au niveau 1, sans cordons, on peut se glisser entre deux vitrines : on n'entre jamais dans la leur)
  ok(
    'les vitrines arrêtent',
    T.every(q => Math.hypot(q[0] - 3.6, q[1] - 1.3) > 0.6 && Math.hypot(q[0] - 3.6, q[1] + 0.5) > 0.6),
    T[T.length - 1]
  );
  // l'estrade de la Couronne arrête (on peut en faire le tour)
  await pose([0, 2.4], [0, -10]);
  T = await marche(1, 0, 1500);
  ok(
    'l’estrade de la Couronne arrête',
    T.every(q => Math.hypot(q[0], q[1] + 1) > 1.1),
    T[T.length - 1]
  );
  // de dehors, on ne traverse pas non plus : un long mur
  await pose([14, -4.5], [0, -4.5]);
  T = await marche(1, 0, 1800);
  ok('de dehors, le mur du musée arrête', Math.min(...T.map(q => q[0])) > 5.2, T[T.length - 1]);

  // ---- devant une pièce trouvée : l'étiquette « × N », puis Action ouvre le panneau du musée sur elle
  await G(() => {
    const g = __g();
    g.save.loot.feu = 2;
    delete g.save.loot.eau;
    g.save.loot.etoile_volt = 0;
  });
  await pose([-2.15, 3.1], [-3.6, 3.1], true);
  await W(500);
  let r = await G(() => {
    const g = __g();
    return {
      k: g.LB.near && g.LB.near.k,
      p: g.LB.near && g.LB.near.p,
      lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, ''),
      b: document.querySelector('#bFire').textContent
    };
  });
  ok(
    'devant la Corne de braise : « Corne de braise · × 2 », le bouton dit « Voir »',
    r.k === 'piece' && r.p === 'feu' && r.lab === 'Corne de braise · × 2' && /Voir/.test(r.b),
    r
  );
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({
    v: !document.getElementById('batV').hidden,
    vu: __g().getLootVu(),
    cell: (document.querySelector('#batV .lcell.vu') || {}).textContent || '',
    n: document.querySelectorAll('#batV .vu').length
  }));
  ok(
    'Action ouvre le panneau du musée, sa case surlignée',
    r.v && r.vu === 'feu' && /^Corne de braise/.test(r.cell) && /× 2/.test(r.cell) && r.n === 1,
    r
  );
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- une pièce pas encore trouvée : voilée, plaque « ? », étiquette ; elle apparaît quand on la trouve
  const expo = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'musee'),
        o = g.vilV.get(B.id).userData.mus;
      return { key: o.key, vus: o.m.userData.prep.vus.join(), sp: o.sp };
    });
  await pose([2.15, 3.1], [3.6, 3.1], true);
  await W(500);
  r = await G(() => ({
    p: __g().LB.near && __g().LB.near.p,
    lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
  }));
  let e1 = await expo();
  ok(
    'devant l’Écaille des marées, pas encore trouvée : « pas encore trouvé », voilée',
    r.p === 'eau' && /pas encore trouvé$/.test(r.lab) && !/eau/.test(e1.vus) && /feu/.test(e1.vus),
    Object.assign(r, e1)
  );
  await G(() => {
    __g().save.loot.eau = 1;
  });
  await W(400);
  const e2 = await expo();
  r = await G(() =>
    document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
  );
  ok(
    'trouvée, elle est exposée (modèle refait), sa plaque et l’étiquette suivent',
    /eau/.test(e2.vus) && e2.key !== e1.key && e2.sp !== e1.sp && r === 'Écaille des marées · × 1',
    { e2, r }
  );
  // ---- une étoile : la couleur de l'élément choisi du héros, éteinte tant qu'elle n'est pas gagnée
  await pose([0.8, -3.85], [0.8, -5.05], true);
  await W(500);
  r = await G(() => {
    const g = __g(),
      n = g.LB.near;
    return {
      k: n && n.k,
      p: n && n.p,
      lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
    };
  });
  const etoile = r.p;
  ok(
    'devant une étoile : « Étoile de … · pas encore gagnée »',
    r.k === 'piece' && /^etoile_/.test(etoile) && / · (pas encore gagnée|gagnée)$/.test(r.lab),
    r
  );
  r = await G(e => {
    const g = __g();
    g.save.loot[e] = 1;
    g.setHEl(e.slice(7), 'eau');
    return new Promise(f =>
      setTimeout(() => {
        const B = g.save.vil.find(B => B.t === 'musee'),
          o = g.vilV.get(B.id).userData.mus;
        f({
          key: o.key,
          lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
        });
      }, 400)
    );
  }, etoile);
  ok(
    'gagnée, elle s’allume à la couleur de l’élément choisi (Eau)',
    /eau,1/.test(r.key) && / · gagnée$/.test(r.lab),
    r
  );
  await G(e => {
    const g = __g();
    delete g.save.hel[e.slice(7)];
  }, etoile);
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({
    v: !document.getElementById('batV').hidden,
    chip: (document.querySelector('#batV .tchip.vu') || {}).textContent || ''
  }));
  ok('Action devant l’étoile ouvre le panneau, son étoile surlignée', r.v && /^Étoile de /.test(r.chip), r);
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- la porte, au pied des marches : l'ancien accès ouvre le panneau, sans case surlignée
  await pose([0, 9.6], [0, 0], true);
  await W(400);
  r = await G(() => ({
    k: __g().LB.near && __g().LB.near.k,
    lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
  }));
  ok('devant les marches : « Musée · n / 9 »', r.k === 'musee' && /^Musée · \d+ \/ 9$/.test(r.lab), r);
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({
    v: !document.getElementById('batV').hidden,
    vu: __g().getLootVu(),
    n: document.querySelectorAll('#batV .vu').length
  }));
  ok('Action à la porte ouvre le panneau du musée', r.v && r.vu === null && r.n === 0, r);
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- la récolte d'or se ramasse toujours en passant devant
  r = await G(async () => {
    const g = __g(),
      o0 = g.save.gold;
    g.save.hv.s.musee = 30;
    window.__nohv = false;
    await new Promise(f => setTimeout(f, 700));
    window.__nohv = true;
    return { gain: g.save.gold - o0, s: g.save.hv.s.musee };
  });
  ok('l’or du musée se ramasse en passant devant les marches', r.gain > 0 && r.s < 30, r);
  // ---- de loin, l'intérieur n'est pas dessiné
  await pose([0, 75], [0, 0], true);
  await W(300);
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'musee'),
      u = g.vilV.get(B.id).userData;
    return { dedans: u.m.userData.nodes.dedans.visible, pieces: u.mus.m.visible, plaques: u.mus.plm.visible };
  });
  ok('à 75 m, ni l’intérieur, ni les pièces, ni les plaques ne sont dessinés', !r.dedans && !r.pieces && !r.plaques, r);
  await G(() => clearInterval(window.__hold));

  // ---- les six niveaux : même place ; rien ne déborde sur les autres bâtiments, les chemins, les portails ; toujours sous la cathédrale
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'musee'),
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
        m = v.userData.m,
        o = v.userData.mus;
      let haut = 0,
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
        expo: o.m.userData.prep.tris,
        objets,
        haut: +haut.toFixed(1),
        hall: +hp.max[1].toFixed(1),
        coin: +Math.max(...coins.map(q => Math.hypot(q[0], q[1]))).toFixed(2),
        bord: +bord.toFixed(2),
        autres: autres.map(o => o.t).join(),
        portails: portails.length,
        chemins: chemins.length,
        pieces: v.userData.pieces.length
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
    'à chaque niveau le Musée tient dans son cercle (9,4 m), sans toucher bâtiment, chemin ni portail',
    r.every(q => q.coin <= 9.5 && q.bord <= 9.5 && !q.autres && !q.portails && !q.chemins && q.pieces === 15),
    r
  );
  ok(
    'il s’embellit avec le niveau, moins haut que la cathédrale du même niveau',
    r[0].haut > 8 && r[5].tris > r[0].tris && r[3].haut > r[2].haut && r.every(q => q.haut < q.hall),
    r.map(q => [q.haut, q.hall])
  );
  // le sol où l'on marche suit le musée posé ailleurs : sur les marches, à mi-hauteur
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'musee'),
      a = g.vilMonde(B, 0, 7.7),
      b = g.vilMonde(B, 0, -2);
    return {
      marche: +(g.walkAt(a[0], a[1], 1e9) - B.y).toFixed(2),
      salle: +(g.walkAt(b[0], b[1], 1e9) - B.y).toFixed(2)
    };
  });
  ok(
    'on marche sur les marches (à mi-hauteur) et sur le sol de la galerie',
    r.marche > 0.25 && r.marche < 0.5 && r.salle > 0.7 && r.salle < 0.8,
    r
  );

  // ---- en visite chez un autre joueur : son Musée à son niveau, notre propre butin dedans
  r = await G(() => {
    const g = __g();
    g.save.loot.sceau = 4;
    g.islVisit(
      'x',
      {
        e: 4,
        v: [
          ['hall', 0, 0, 3.14, 4],
          ['musee', 30, 0, -1.57, 3]
        ],
        t: 'A99999999'
      },
      'test'
    );
    const B = g.save.vil.find(B => B.t === 'musee'),
      v = B && g.vilV.get(B.id),
      o = {
        vis: g.VISIT.on,
        l: B && g.lvOf(B),
        vus: v && v.userData.mus.m.userData.prep.vus.join(),
        cols: v && v.userData.cols.length,
        marche: g.LWALK.filter(W => W.q).length
      };
    g.islHome();
    delete g.save.loot.sceau;
    return Object.assign(o, { back: !g.VISIT.on });
  });
  ok(
    'en visite : le Musée de l’hôte (niveau 3), notre butin dedans, ses marches, puis retour',
    r.vis && r.l === 3 && /sceau/.test(r.vus) && r.cols > 60 && r.marche === 2 && r.back,
    r
  );

  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 8).join('\n'));
  await b.close();
})();
