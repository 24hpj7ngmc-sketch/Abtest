// test du multi agréable (V15.1) : pseudos toujours affichés, joueurs sur la mini-carte, pings (envoi, réception, hors champ), saut auto (réglage par défaut, gardé, saut contre une marche).   usage : node tests/runmultiok.js   (≈ 60 s) ; SHOT=1 : le moteur d'aperçu et des captures dans /home/claude/captures-multi/
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const broker = require('./mqbroker.js');
const SHOT = !!process.env.SHOT,
  PAGE = SHOT ? 'construit/test3d.html' : 'construit/test.html',
  OUT = '/home/claude/captures-multi/';
(async () => {
  const PORT = 19140 + Math.floor(Math.random() * 100),
    B = await broker.start(PORT),
    b = await chromium.launch(
      SHOT
        ? {
            args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
          }
        : {}
    );
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  if (SHOT) fs.mkdirSync(OUT, { recursive: true });
  const mk = async (name, init) => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    await p.addInitScript(i => {
      if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', i);
    }, init || '{"shards":300,"lv":{},"hwAll":1}');
    await p.addInitScript(port => {
      window.__mq = ['ws://127.0.0.1:' + port + '/mqtt', 'ws://127.0.0.1:1/mqtt'];
      window.__nohv = true;
      window.__autoPanel = false;
      window.__noguide = true;
      window.__nodemo = true;
    }, PORT);
    await p.goto('file://' + path.resolve(PAGE));
    await p.waitForTimeout(SHOT ? 2500 : 900);
    const cdp = await ctx.newCDPSession(p);
    p._cdp = cdp;
    return p;
  };
  const G = (p, f, a) => p.evaluate(f, a),
    W = (p, ms) => p.waitForTimeout(ms);
  let nd = 0;
  const doigt = p => {
    const id = ++nd;
    let pos = null;
    const pt = () => [{ x: pos.x, y: pos.y, id, radiusX: 1, radiusY: 1 }];
    return {
      down: async (x, y) => {
        pos = { x, y };
        await p._cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt() });
      },
      move: async (x, y) => {
        pos = { x, y };
        await p._cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt() });
        await W(p, 30);
      },
      up: async () => {
        await p._cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await W(p, 60);
      }
    };
  };
  const ctr = (p, sel) =>
    G(
      p,
      s => {
        const r = document.querySelector(s).getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      },
      sel
    );
  const join = async (p, w) => {
    await G(
      p,
      w => {
        __g().netOpen();
        document.getElementById('mq2').value = w;
        document.getElementById('mq2Go').click();
        document.getElementById('netV').hidden = true;
      },
      w
    );
  };
  const shot = async (p, n) => {
    if (SHOT) {
      await p.screenshot({ path: OUT + n + '.png' });
    }
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const proche = (a, c, t) => a.slice(0, 3).every((v, i) => Math.abs(v - c[i]) <= t);
  // ---------- le saut auto : réglage par défaut, ancien joueur, gardé ----------
  {
    const S = await mk('S', '{"shards":300,"lv":{},"hwAll":1}');
    ok('joueur neuf : saut auto activé par défaut', await G(S, () => __g().save.aj === true));
    ok(
      "solo (V15.3) : le bouton Ping est là, le ping s'affiche chez moi sans rien envoyer",
      await G(S, () => {
        const g = __g();
        g.lobPing('danger');
        return !document.getElementById('bPing').hidden && g.LN.pgL.length === 1 && g.LN.pgL[0].type === 'danger';
      })
    );
    // la carte propose « Saut auto : oui » ; un toucher le coupe ; rechargé, il reste coupé (la décision « oui » n'est prise qu'une fois)
    await G(S, () => {
      document.getElementById('mapV').hidden = false;
      __g().lobMapDraw && 0;
    });
    // (ménage du 09/12) Chromium vide parfois le stockage d'une page file:// au rechargement (même piège que runnuage) : un témoin le montre, on remet et on recharge
    for (let essai = 0; essai < 3; essai++) {
      await G(S, () => {
        const g = __g();
        g.save.aj = false;
        g.persist();
        localStorage.setItem('__temoin', '1');
      });
      await W(S, 500);
      await S.reload();
      await S.waitForFunction(() => window.__g && __g().save && document.getElementById('mini'));
      await W(S, 2500); // (géants) la page met plus longtemps à se poser après le rechargement
      if (await G(S, () => localStorage.getItem('__temoin'))) break;
      console.log('(stockage vidé par Chromium au rechargement : on remet le réglage et on recharge)');
    }
    ok(
      'réglage coupé, gardé au rechargement (aj2 dit que la décision est prise)',
      await G(S, () => {
        const r = JSON.parse(localStorage.getItem('ile5-save'));
        return __g().save.aj === false && r.aj === false && r.aj2 === 1;
      })
    );
    await S.close();
    const V = await mk('V', '{"shards":300,"lv":{},"hwAll":1,"aj":false}');
    ok(
      'ancienne sauvegarde (aj coupé, sans aj2) : passe à oui, une seule fois',
      await G(V, () => __g().save.aj === true)
    );
    await G(V, () => {
      const g = __g();
      g.save.aj = false;
      g.persist();
    });
    await W(V, 500); // (qualité) laisser Chromium écrire le stockage avant de recharger (ratés « après rechargement » sur file://)
    await V.reload();
    await V.waitForFunction(() => window.__g && __g().save && document.getElementById('mini'));
    await W(V, 600);
    ok('… puis le « non » du joueur est respecté', await G(V, () => __g().save.aj === false));
    await G(V, () => {
      const g = __g();
      g.save.aj = true;
      g.persist();
    });
    await V.reload();
    await V.waitForFunction(() => window.__g && __g().save && document.getElementById('mini'));
    await W(V, 600);
    // une marche de 0,9 m à 4 m devant, joystick poussé : avec le saut auto le joueur décolle avant la marche, sans lui il ne décolle pas
    const marche = async aj =>
      G(
        V,
        async aj => {
          const g = __g(),
            L = g.LB;
          g.save.aj = aj;
          g.LWALK.length = 0;
          g.LWALK.push({ R: 4, x: 0, z: -38, y: 0.9 });
          L.x = 0;
          L.z = -26;
          L.yaw = 0;
          L.pitch = 0;
          L.y = g.hAt(0, -26);
          L.vy = 0;
          g.joy.f = 1;
          g.joy.r = 0;
          let vmax = 0,
            ymax = 0;
          const t0 = performance.now();
          while (performance.now() - t0 < 1500) {
            await new Promise(r => setTimeout(r, 16));
            vmax = Math.max(vmax, L.vy);
            ymax = Math.max(ymax, L.y);
          }
          g.joy.f = 0;
          g.LWALK.length = 0;
          return { vmax, ymax, z: L.z };
        },
        aj
      );
    const m1 = await marche(true),
      m0 = await marche(false);
    ok(
      'saut auto : contre la marche le joueur saute tout seul (vitesse verticale ' + m1.vmax.toFixed(1) + ')',
      m1.vmax > 5 && m1.z < -34,
      m1
    );
    ok('sans saut auto : pas de saut (vitesse verticale ' + m0.vmax.toFixed(1) + ')', m0.vmax < 0.5, m0);
    const op = await G(V, () => {
      const g = __g();
      return { a: g.ileOpts('feu').sautAuto, b: g.toitBonus && 1 };
    });
    ok('le saut auto est passé aux jeux dans opts (sautAuto)', typeof op.a === 'boolean', op);
    await V.close();
  }
  // ---------- à deux ----------
  const A = await mk('A'),
    Bp = await mk('B');
  await G(A, () => {
    __g().netOpen();
    const i = document.getElementById('netName');
    i.value = 'Fred';
    i.dispatchEvent(new Event('input'));
    document.getElementById('netV').hidden = true;
  });
  await G(Bp, () => {
    __g().netOpen();
    const i = document.getElementById('netName');
    i.value = 'Lea';
    i.dispatchEvent(new Event('input'));
    document.getElementById('netV').hidden = true;
  });
  await join(A, 'ami77');
  await W(A, 2600);
  ok(
    'seul dans le salon : le bouton Ping est là aussi (V15.3)',
    await G(A, () => !document.getElementById('bPing').hidden)
  );
  await join(Bp, 'ami77');
  await W(Bp, 8500);
  ok(
    'à deux : le bouton Ping apparaît chez les deux, à côté de la mini-carte',
    (await G(A, () => !document.getElementById('bPing').hidden)) &&
      (await G(Bp, () => !document.getElementById('bPing').hidden))
  );
  // B s'éloigne de 20 m et regarde A
  const vers = async () =>
    G(Bp, () => {
      const g = __g(),
        o = Object.values(g.LN.av)[0],
        L = g.LB;
      L.x = o.x + 14;
      L.z = o.z + 14;
      L.y = g.hAt(L.x, L.z);
      L.pitch = 0;
      L.yaw = Math.atan2(-(o.x - L.x), -(o.z - L.z));
      return [o.x, o.z];
    });
  const pa = await vers();
  await W(Bp, 700);
  const ps = await G(Bp, () =>
    [...document.querySelectorAll('.ath-ps')].map(e => ({
      t: e.querySelector('.nm').textContent,
      bord: e.classList.contains('bord'),
      tr: e.style.transform
    }))
  );
  ok(
    'B voit le pseudo de A (« ' + (ps[0] && ps[0].t) + " »), avec la distance, au bon endroit de l'écran",
    ps.length === 1 && /Fred/.test(ps[0].t) && /\d+ m/.test(ps[0].t) && !ps[0].bord,
    ps
  );
  {
    const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec((ps[0] && ps[0].tr) || ''),
      T = await G(Bp, () => __g().ath.taille());
    ok("l'étiquette est près du centre de l'écran (A est en face)", !!m && Math.abs(+m[1] - T.w / 2) < T.w * 0.15, [
      m && m[1],
      T
    ]);
  }
  // la mini-carte de B : sa flèche blanche à sa place, A à sa couleur
  const mp = await G(Bp, () => {
    const g = __g(),
      k = 104 / g.lobView(),
      J = g.lobJoueurs(),
      me = J.find(q => q.moi),
      a = J.find(q => !q.moi),
      c = document.getElementById('mini'),
      x = c.getContext('2d'),
      f = c.width / 208,
      px = (X, Z) => [...x.getImageData(Math.round((104 + X * k) * f), Math.round((104 + Z * k) * f), 1, 1).data];
    return { moi: px(me.x, me.z), a: px(a.x - 0, a.z - (7 / f) * 0), col: a.couleur, aXY: [a.x, a.z], lv: g.lobView() };
  });
  ok('mini-carte de B : sa flèche blanche', mp.moi[0] > 225 && mp.moi[1] > 225 && mp.moi[2] > 225, mp.moi);
  // A : sur la carte, un rond à sa couleur (on échantillonne le bord gauche du rond, loin de l'initiale)
  const mp2 = await G(Bp, () => {
    const g = __g(),
      k = 104 / g.lobView(),
      a = g.lobJoueurs().find(q => !q.moi),
      c = document.getElementById('mini'),
      x = c.getContext('2d'),
      f = c.width / 208;
    const pts = [];
    for (const [dx, dz] of [
      [-7, 0],
      [7, 0],
      [0, -7],
      [0, 7]
    ])
      pts.push([
        ...x.getImageData(Math.round((104 + a.x * k + dx) * f), Math.round((104 + a.z * k + dz) * f), 1, 1).data
      ]);
    return { pts, col: a.couleur };
  });
  ok(
    'mini-carte de B : A à la couleur de son héros (' + mp2.col + ')',
    mp2.pts.some(p => proche(p, rgb(mp2.col), 45)),
    mp2
  );
  await shot(Bp, '1-lobby-a-deux-pseudo-minicarte');
  // B regarde ailleurs : le pseudo est rabattu au bord avec une flèche
  await G(Bp, () => {
    __g().LB.yaw += Math.PI * 0.75;
  });
  await W(Bp, 500);
  const pb = await G(Bp, () => {
    const e = document.querySelector('.ath-ps'),
      r = e.querySelector('.nm').getBoundingClientRect();
    return {
      bord: e.classList.contains('bord'),
      fl: !e.querySelector('.fl').hidden,
      r: [r.left, r.top, r.right, r.bottom],
      iw: [innerWidth, innerHeight]
    };
  });
  ok(
    "A hors champ : son pseudo est rabattu au bord de l'écran, avec une flèche",
    pb.bord && pb.fl && pb.r[0] >= -1 && pb.r[2] <= pb.iw[0] + 1 && pb.r[1] >= -1 && pb.r[3] <= pb.iw[1] + 1,
    pb
  );
  await vers();
  await W(Bp, 300);
  // la roue des pings chez A : garder le doigt, la roue s'ouvre
  {
    const c = await ctr(A, '#bPing'),
      d = doigt(A);
    await d.down(c.x, c.y);
    await W(A, 500);
    const n = await G(A, () => document.querySelectorAll('.ath-roue .ath-rc').length);
    ok("A garde le doigt sur Ping : la roue s'ouvre (5 cases)", n === 5, n);
    await shot(A, '2-roue-des-pings');
    const q = await ctr(A, '.ath-rc[data-p=aide]');
    await d.move(q.x, q.y);
    const ctrR = await G(A, () => {
      const rs = [...document.querySelectorAll('.ath-rc')].map(e => e.getBoundingClientRect());
      return {
        x: rs.reduce((s, r) => s + r.left + r.width / 2, 0) / rs.length,
        y: rs.reduce((s, r) => s + r.top + r.height / 2, 0) / rs.length
      };
    });
    await d.move(ctrR.x, ctrR.y);
    await d.up();
    ok('revenir au centre de la roue : aucun ping envoyé', await G(A, () => __g().LN.pgN === 0));
  }
  // toucher le bouton : « Ici » part (visé : le sol devant A)
  await G(A, () => {
    const g = __g(),
      L = g.LB;
    L.pitch = -0.35;
    L.yaw = 0.5;
  });
  await W(A, 200);
  {
    const c = await ctr(A, '#bPing'),
      d = doigt(A);
    await d.down(c.x, c.y);
    await d.up();
  }
  const ici = await G(A, () => {
    const g = __g();
    return { n: g.LN.pgN, l: g.LN.pgL.map(o => [o.type, o.x, o.y, o.z]), L: [g.LB.x, g.LB.y, g.LB.z] };
  });
  ok(
    'toucher Ping chez A : un ping « Ici » part, au sol devant lui',
    ici.n === 1 &&
      ici.l[0][0] === 'ici' &&
      Math.hypot(ici.l[0][1] - ici.L[0], ici.l[0][3] - ici.L[2]) > 2 &&
      Math.abs(ici.l[0][2] - ici.L[1]) < 3,
    ici
  );
  // Danger : visé au sol, B le reçoit à peu près au même endroit
  await G(A, () => {
    __g().lobPing('danger');
  });
  await W(Bp, 900);
  const rcv = await G(Bp, () => {
    const g = __g();
    return {
      l: g.LN.pgL.map(o => [o.type, o.x, o.y, o.z, o.nom]),
      mk: [...document.querySelectorAll('.ath-mk')].map(e => e.textContent),
      al: [...document.querySelectorAll('.ath-alertes div')].map(e => e.textContent)
    };
  });
  const ptA = await G(A, () => {
    const g = __g();
    return g.LN.pgL.filter(o => o.type === 'danger').map(o => [o.x, o.y, o.z])[0];
  });
  const rd = rcv.l.find(o => o[0] === 'danger');
  ok(
    'B reçoit le ping Danger de A, au même endroit (à 1 m près)',
    !!rd && !!ptA && Math.hypot(rd[1] - ptA[0], rd[2] - ptA[1], rd[3] - ptA[2]) < 1,
    [rd, ptA]
  );
  ok(
    "chez B : marqueur « Fred · … m » et une ligne d'alerte « Fred : Danger »",
    rcv.mk.some(t => /Fred · \d+ m/.test(t)) && rcv.al.some(t => /Fred : Danger/.test(t)),
    rcv
  );
  // « Aide » = la position de A
  ok(
    '« Aide » = la position de celui qui ping',
    await G(A, () => {
      const g = __g(),
        p = g.lobPingPoint('aide');
      return p[0] === g.LB.x && p[1] === g.LB.y && p[2] === g.LB.z;
    })
  );
  // B tourne le dos au ping : le marqueur est rabattu au bord avec une flèche
  await G(Bp, () => {
    const g = __g(),
      o = g.LN.pgL.find(o => o.type === 'danger'),
      L = g.LB;
    L.yaw = Math.atan2(-(o.x - L.x), -(o.z - L.z)) + Math.PI * 0.7;
  });
  await W(Bp, 400);
  const hc = await G(Bp, () => {
    const es = [...document.querySelectorAll('.ath-mk')],
      e = es.find(x => /Fred/.test(x.textContent) && x.classList.contains('bord')) || es[0],
      r = e.querySelector('.ic').getBoundingClientRect();
    return {
      bord: e.classList.contains('bord'),
      fl: !e.querySelector('.fl').hidden,
      r: [r.left, r.top, r.right, r.bottom],
      iw: [innerWidth, innerHeight]
    };
  });
  ok(
    "ping Danger hors champ : marqueur au bord de l'écran avec une flèche",
    hc.bord && hc.fl && hc.r[0] >= -1 && hc.r[2] <= hc.iw[0] + 1 && hc.r[1] >= -1 && hc.r[3] <= hc.iw[1] + 1,
    hc
  );
  await shot(Bp, '3-ping-danger-hors-champ');
  // sur la mini-carte de B : le ping actif est dessiné
  ok(
    'mini-carte de B : une icône de ping à la couleur de Danger',
    await G(Bp, () => {
      const g = __g(),
        k = 104 / g.lobView(),
        o = g.LN.pgL.find(o => o.type === 'danger'),
        c = document.getElementById('mini'),
        x = c.getContext('2d'),
        f = c.width / 208;
      let n = 0;
      for (let dx = -9; dx <= 9; dx++)
        for (let dz = -9; dz <= 9; dz++) {
          const d = x.getImageData(
            Math.round((104 + o.x * k + dx) * f),
            Math.round((104 + o.z * k + dz) * f),
            1,
            1
          ).data;
          if (d[0] > 230 && d[1] > 60 && d[1] < 120 && d[2] < 100) n++;
        }
      return n > 3;
    })
  );
  // le ping s'efface au bout de ~7 s de la présence de A
  await W(Bp, 7500);
  ok(
    "le ping s'efface (marqueur et présence)",
    (await G(Bp, () => document.querySelectorAll('.ath-mk').length === 0)) && (await G(A, () => __g().LN.pgOut === 0))
  );
  await shot(Bp, '4-apres');
  // A quitte : le bouton Ping et le pseudo disparaissent chez B
  await G(A, () => {
    __g().netOpen();
    document.getElementById('mq2Out').click();
    document.getElementById('netV').hidden = true;
  });
  await W(Bp, 7500);
  ok(
    'A quitte le salon : plus de pseudo chez B (le bouton Ping reste, V15.3)',
    await G(Bp, () => document.querySelectorAll('.ath-ps').length === 0 && !document.getElementById('bPing').hidden)
  );
  console.log('messages relayés', B.stats.pub, '· ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  B.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
