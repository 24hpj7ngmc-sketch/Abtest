// test de la boutique du Marchand (V13.7) : on monte sur le perron et on y entre à pied, ses murs, ses étals et son comptoir arrêtent, chaque marchandise exposée
// a son étiquette et ouvre le panneau du marchand sur elle (les éclats d'un héros : ce sont les siens qu'on achète), la bourse achetée se ferme sur le comptoir,
// les éclats prennent la couleur de l'élément du héros, la porte ouvre toujours le panneau, la bourse se ramasse en passant, l'intérieur n'est pas dessiné de loin,
// chaque niveau tient à sa place (voisins de l'anneau supposés à 8,5 m), la visite chez un autre joueur.
//   usage : ./mktest.sh puis node tests/runmarchand.js (≈ 40 s)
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
    g.save.gold = 2000;
    g.save.boost = 0;
  });
  // se poser à un point du repère du Marchand (la porte côté +Z), regarder vers un autre ; « tenir » rejoue la pose à chaque image
  const pose = (o, c, tenir) =>
    G(
      ([o, c, tenir]) => {
        const g = __g(),
          L = g.LB,
          B = g.save.vil.find(B => B.t === 'marchand'),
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
  // pousser le joystick (avant, droite) pendant ms millisecondes, en relevant la position dans le repère du Marchand
  const marche = async (f, r, ms) => {
    await G(
      ([f, r]) => {
        clearInterval(window.__hold);
        window.__trace = [];
        window.__hold = setInterval(() => {
          const g = __g(),
            L = g.LB,
            B = g.save.vil.find(B => B.t === 'marchand'),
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
        B = g.save.vil.find(B => B.t === 'marchand');
      return +(g.LB.y - B.y).toFixed(2);
    });
  // ce qui est exposé : la clé du modèle (éléments des six héros | bourse), celle des plaques
  const expo = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'marchand'),
        o = g.vilV.get(B.id).userData.mar;
      return { key: o.key, sp: o.sp, m: !!o.m };
    });
  const lab = () =>
    G(() => {
      const n = __g().LB.near;
      return {
        k: n && n.k,
        a: n && n.a,
        lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, ''),
        b: document.querySelector('#bFire').textContent
      };
    });
  const info = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'marchand'),
      v = g.vilV.get(B.id);
    return {
      l: B.l || 1,
      cols: v.userData.cols.length,
      articles: v.userData.articles.map(P => P.k).join(),
      r: g.rOf(B)
    };
  });
  ok(
    'le Marchand est une boutique où l’on entre : murs en obstacles, sept marchandises exposées, emprise de 8,4 m',
    info.cols > 60 &&
      info.articles.split(',').length === 7 &&
      /boost/.test(info.articles) &&
      /sh_vent/.test(info.articles) &&
      info.r === 8.4,
    info
  );

  // ---- on monte sur le perron et on entre par la porte, à pied (jusqu'au comptoir)
  await pose([0, 11], [0, 0]);
  const t1 = await marche(1, 0, 2600),
    z1 = t1[t1.length - 1],
    y1 = await haut();
  ok(
    'on monte sur le perron et on entre à pied, jusqu’au comptoir (repère : ' +
      z1.map(v => v.toFixed(1)).join(' ; ') +
      ')',
    z1[1] < 2.5 &&
      z1[1] > -1.9 &&
      Math.abs(z1[0]) < 4 &&
      y1 > 0.25 &&
      y1 < 0.4 &&
      t1.some(q => Math.abs(q[0]) < 0.95 && q[1] > 3.0 && q[1] < 3.35),
    { z1, y1 }
  );
  // ---- dedans, les murs arrêtent : on pousse dans huit directions, on ne sort que par la porte
  let dehors = [];
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    await pose([0, 0.8], [Math.sin(a) * 10, 0.8 + Math.cos(a) * 10]);
    const T = await marche(1, 0, 1500);
    let sorti = false;
    for (const q of T) {
      const dansSalle = Math.abs(q[0]) < 4.0 && q[1] < 3.0 && q[1] > -3.6,
        porte = Math.abs(q[0]) < 0.95 && q[1] >= 3.0 && q[1] <= 3.5;
      if (porte) sorti = true;
      if (!dansSalle && !porte && !(sorti && q[1] > 3.35)) dehors.push([k, q.map(v => +v.toFixed(2))]);
    }
  }
  ok('dedans, personne ne passe à travers les murs (huit directions)', dehors.length === 0, dehors.slice(0, 4));
  // le comptoir arrête : on ne passe pas derrière, ni de face, ni par les côtés
  await pose([0, -1.0], [0, -10]);
  let T = await marche(1, 0, 1200);
  await pose([2.3, -1.0], [3.4, -5]);
  T = T.concat(await marche(1, 0, 1500));
  await pose([-2.3, -1.0], [-3.4, -5]);
  T = T.concat(await marche(1, 0, 1500));
  ok(
    'le comptoir arrête : on ne passe jamais derrière, chez le Marchand',
    T.every(q => q[1] > -2.0),
    T.reduce((m, q) => (q[1] < m[1] ? q : m), [0, 9])
  );
  // les étals arrêtent
  await pose([0, 1.6], [10, 1.6]);
  T = await marche(1, 0, 1500);
  ok(
    'les étals arrêtent',
    T.every(q => q[0] < 2.8),
    T[T.length - 1]
  );
  // de dehors, le mur arrête
  await pose([14, -1.5], [0, -1.5]);
  T = await marche(1, 0, 1800);
  ok('de dehors, le mur de la boutique arrête', Math.min(...T.map(q => q[0])) > 4.4, T[T.length - 1]);

  // ---- devant les éclats de Braise : l'étiquette (prix, ce qu'il en a), « Voir », puis Action ouvre le panneau sur eux
  const tH = await G(() => __g().getHero());
  await pose([-1.95, 1.6], [-3.3, 1.6], true);
  await W(500);
  let r = await lab();
  ok(
    'devant les éclats de Braise : « Éclats de Braise · 120 or · N éclats », le bouton dit « Voir »',
    r.k === 'article' && r.a === 'sh_feu' && /^Éclats de Braise · 120 or · \d+ éclats$/.test(r.lab) && /Voir/.test(r.b),
    r
  );
  let e1 = await expo();
  ok(
    'les marchandises sont exposées (modèle dès la pose, plaques à la première image)',
    e1.m && e1.key.split('|')[0].split(',').length === 6 && e1.sp.length > 10,
    e1
  );
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({
    v: !document.getElementById('batV').hidden,
    vu: [...document.querySelectorAll('#batV .pm-l.hl')].map(e => e.textContent)
  }));
  ok(
    'Action ouvre le panneau du marchand, la ligne des éclats de Braise surlignée',
    r.v && r.vu.length === 1 && /\+100 éclats pour Braise/.test(r.vu[0]),
    r
  );
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- devant les éclats d'un autre héros que l'incarné : ce sont les siens qu'on achète
  await pose([1.95, 0.05], [3.3, 0.05], true);
  await W(500);
  r = await lab();
  const autre = r.a && r.a.slice(3);
  ok(
    'devant les éclats de Volt (de l’autre côté) : son étiquette',
    r.k === 'article' && r.a === 'sh_elec' && /^Éclats de Volt · /.test(r.lab),
    r
  );
  r = await G(async e => {
    const g = __g(),
      s0 = g.save.sh[e],
      i0 = g.save.sh[g.getHero()],
      o0 = g.save.gold;
    g.lobAct(1);
    await new Promise(f => setTimeout(f, 200));
    const row = document.querySelector('#batV .pm-l.hl'),
      t = row ? row.textContent : '';
    row.querySelector('[data-a=prix]').click();
    document.getElementById('batV').hidden = true;
    await new Promise(f => setTimeout(f, 300));
    return {
      t,
      gain: g.save.sh[e] - s0,
      incarne: g.save.sh[g.getHero()] - i0,
      paye: o0 - g.save.gold,
      lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
    };
  }, autre);
  ok(
    'le panneau s’ouvre sur les éclats de Volt ; acheter les donne à Volt, pas au héros incarné, et l’étiquette suit',
    /\+100 éclats pour Volt/.test(r.t) &&
      r.gain === 100 &&
      r.incarne === 0 &&
      r.paye === 120 &&
      new RegExp('· ' + (await G(() => __g().save.sh.elec)) + ' éclats$').test(r.lab),
    Object.assign(r, { tH })
  );
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- la bourse sur le comptoir : étiquette, panneau sur elle ; achetée, elle se ferme sur le comptoir (modèle refait), plaque et étiquette suivent
  await pose([0, -1.1], [0, -2.2], true);
  await W(500);
  r = await lab();
  ok(
    'devant la bourse, sur le comptoir : « Bourse de départ · 100 or »',
    r.k === 'article' && r.a === 'boost' && r.lab === 'Bourse de départ · 100 or',
    r
  );
  e1 = await expo();
  r = await G(async () => {
    const g = __g();
    g.lobAct(1);
    await new Promise(f => setTimeout(f, 200));
    const row = document.querySelector('#batV .pm-l.hl'),
      t = row ? row.textContent : '';
    row.querySelector('[data-a=prix]').click();
    document.getElementById('batV').hidden = true;
    await new Promise(f => setTimeout(f, 400));
    return {
      t,
      boost: g.save.boost,
      lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, '')
    };
  });
  let e2 = await expo();
  ok(
    'le panneau s’ouvre sur la bourse ; achetée, elle est prête : fermée sur le comptoir, plaque et étiquette suivent',
    /Bourse de départ/.test(r.t) &&
      r.boost === 1 &&
      /\|0$/.test(e1.key) &&
      /\|1$/.test(e2.key) &&
      e2.sp !== e1.sp &&
      r.lab === 'Bourse de départ · prête pour ta partie',
    { r, e1: e1.key, e2: e2.key }
  );
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- les éclats prennent la couleur de l'élément choisi du héros
  r = await G(async () => {
    const g = __g();
    g.setHEl('elec', 'eau');
    await new Promise(f => setTimeout(f, 300));
    const B = g.save.vil.find(B => B.t === 'marchand'),
      k = g.vilV.get(B.id).userData.mar.key;
    delete g.save.hel.elec;
    return k;
  });
  ok(
    'Volt passe en Eau : ses éclats prennent la couleur de l’Eau (modèle refait)',
    r.split('|')[0].split(',')[4] === 'eau',
    r
  );
  // ---- la porte, au pied des marches : l'ancien accès ouvre le panneau, sans ligne surlignée, sur le héros incarné
  await pose([0, 7.6], [0, 0], true);
  await W(400);
  r = await lab();
  ok('devant la porte : « Marchand · N or »', r.k === 'shop' && /^Marchand · \d+ or$/.test(r.lab), r);
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({
    v: !document.getElementById('batV').hidden,
    n: document.querySelectorAll('#batV .pm-l.hl').length,
    t: document.querySelector('#batV .pm-lignes').textContent,
    h: __g().EL[__g().getHero()].hero
  }));
  ok(
    'Action à la porte ouvre le panneau du marchand, comme avant (éclats du héros incarné)',
    r.v && r.n === 0 && r.t.includes('+100 éclats pour ' + r.h),
    r
  );
  await G(() => {
    document.getElementById('batV').hidden = true;
  });
  // ---- la bourse préparée se ramasse toujours en passant devant
  r = await G(async () => {
    const g = __g();
    g.save.boost = 0;
    g.save.hv.s.marchand = 1;
    window.__nohv = false;
    await new Promise(f => setTimeout(f, 700));
    window.__nohv = true;
    return { boost: g.save.boost, s: g.save.hv.s.marchand };
  });
  ok('la bourse de départ se ramasse en passant devant', r.boost === 1 && r.s < 1, r);
  // ---- de loin, l'intérieur n'est pas dessiné
  await pose([0, 75], [0, 0], true);
  await W(300);
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'marchand'),
      u = g.vilV.get(B.id).userData;
    return {
      dedans: u.m.userData.nodes.dedans.visible,
      articles: u.mar.m.visible,
      plaques: u.mar.plm.visible,
      marchand: u.npc.visible
    };
  });
  ok(
    'à 75 m, ni l’intérieur, ni les marchandises, ni les plaques, ni le Marchand ne sont dessinés',
    !r.dedans && !r.articles && !r.plaques && !r.marchand,
    r
  );
  await G(() => clearInterval(window.__hold));

  // ---- les six niveaux : même place ; rien ne déborde sur les autres bâtiments, les chemins, les portails, ni sur ses deux voisins de l'anneau supposés à 8,5 m ;
  // toujours sous la cathédrale ; triangles (avec ce qui est exposé) et objets dessinés
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'marchand'),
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
        ex = g.MODELS['mar.articles']({ st: g.HEROS.map(e => g.elH(e)), bo: l % 2 }),
        etris = ex.parts.reduce((a, q) => a + q.b.tris(), 0);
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
        // ses deux voisins de l'anneau (parcelles à 60° de part et d'autre), supposés grandis jusqu'à 8,5 m
        moi = g.PLOTS.findIndex(q => Math.hypot(q.x - B.x, q.z - B.z) < 0.5),
        voisins = g.PLOTS.filter((q, i) => q.ring === 1 && i !== moi && Math.hypot(q.x - B.x, q.z - B.z) < R + 8.5),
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
        expo: etris,
        objets,
        haut: +haut.toFixed(1),
        hall: +hp.max[1].toFixed(1),
        coin: +Math.max(...coins.map(q => Math.hypot(q[0], q[1]))).toFixed(2),
        bord: +bord.toFixed(2),
        autres: autres.map(o => o.t).join(),
        moi,
        voisins: voisins.length,
        portails: portails.length,
        chemins: chemins.length,
        articles: v.userData.articles.length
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
    'à chaque niveau le Marchand tient dans son cercle (8,4 m), sans toucher bâtiment, chemin, portail, ni ses voisins de l’anneau à 8,5 m',
    r.every(
      q =>
        q.coin <= 8.4 &&
        q.bord <= 8.4 &&
        !q.autres &&
        q.moi >= 0 &&
        !q.voisins &&
        !q.portails &&
        !q.chemins &&
        q.articles === 7
    ),
    r
  );
  ok(
    'il s’embellit avec le niveau, moins haut que la cathédrale du même niveau, au plus 20 000 triangles avec ce qui est exposé',
    r[0].haut > 5 &&
      r[5].tris > r[0].tris &&
      r[2].haut > r[1].haut &&
      r[5].haut > r[4].haut &&
      r.every(q => q.haut < q.hall && q.tris + q.expo <= 20000),
    r.map(q => [q.haut, q.hall, q.tris + q.expo])
  );
  // le sol où l'on marche : les marches (à mi-hauteur), le perron, le plancher de la boutique
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'marchand'),
      h = (x, z) => {
        const a = g.vilMonde(B, x, z);
        return +(g.walkAt(a[0], a[1], 1e9) - B.y).toFixed(2);
      };
    return { marche: h(0, 5.85), perron: h(2.5, 4.6), plancher: h(0, 0) };
  });
  ok(
    'on marche sur les marches (à mi-hauteur), sur le perron et sur le plancher',
    r.marche > 0.08 && r.marche < 0.25 && r.perron > 0.28 && r.perron < 0.34 && r.plancher > 0.28 && r.plancher < 0.34,
    r
  );

  // ---- en visite chez un autre joueur : sa boutique à son niveau, nos propres marchandises dedans (notre bourse, prête), ses marches
  r = await G(() => {
    const g = __g();
    g.save.boost = 1;
    g.islVisit(
      'x',
      {
        e: 4,
        v: [
          ['hall', 0, 0, 3.14, 4],
          ['marchand', 30, 0, -1.57, 3]
        ],
        t: 'A99999999'
      },
      'test'
    );
    const B = g.save.vil.find(B => B.t === 'marchand'),
      v = B && g.vilV.get(B.id),
      o = {
        vis: g.VISIT.on,
        l: B && g.lvOf(B),
        key: v && v.userData.mar.key,
        cols: v && v.userData.cols.length,
        marche: g.LWALK.filter(W => W.q).length
      };
    g.islHome();
    g.save.boost = 0;
    return Object.assign(o, { back: !g.VISIT.on });
  });
  ok(
    'en visite : la boutique de l’hôte (niveau 3), notre bourse dedans, ses marches, puis retour',
    r.vis && r.l === 3 && /\|1$/.test(r.key || '') && r.cols > 60 && r.marche === 2 && r.back,
    r
  );

  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 8).join('\n'));
  await b.close();
})();
