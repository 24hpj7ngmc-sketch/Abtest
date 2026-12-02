// V3.2 : chacun sa bourse (multi) et « Retour en jeu » (vue du ciel). Règles à deux joueurs simulés, puis deux pages reliées comme dans runmulti, puis la redescente.   usage : node tests/runbourse.js   (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ok = (n, c) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n);
  };
  const ouvre = async (nom, o, W, H) => {
    const ctx = await b.newContext({ viewport: { width: W || 844, height: H || 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(nom + ' ERREUR ' + e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()))
        errs.push(nom + ' console ' + m.text().slice(0, 200));
    });
    await p.addInitScript(o => {
      window.ILE_LOBBY = o;
      window.__etat = null;
      const pm = window.postMessage.bind(window);
      window.postMessage = (m, q) => {
        if (m && m.ile === 'etat') window.__etat = JSON.stringify(m.d);
        return pm(m, q);
      };
    }, o);
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(500);
    return p;
  };
  const press = (p, s) =>
    p
      .locator(s)
      .first()
      .evaluate(el => {
        const r = el.getBoundingClientRect(),
          o = {
            bubbles: true,
            cancelable: true,
            pointerId: 5,
            pointerType: 'touch',
            clientX: r.left + r.width / 2,
            clientY: r.top + r.height / 2
          };
        el.dispatchEvent(new PointerEvent('pointerdown', o));
        el.dispatchEvent(new PointerEvent('pointerup', o));
      });
  const G = (p, f, a) => p.evaluate(f, a);

  // ---------- 1. les règles, à deux joueurs simulés (hôte « h » et un invité « Bw ») ----------
  const A = await ouvre('regles', { heros: 'feu', mode: 'hard' });
  await A.waitForTimeout(800);
  const R = await G(A, () => {
    const g = __g(),
      out = {},
      I = { f: 0, r: 0 },
      mkB = s => {
        const o = {
          id: 'Bwater',
          x: 60,
          y: 0,
          z: 60,
          yaw: 0,
          pitch: 0,
          eye: 1.6,
          el: 'eau',
          cd: 0,
          ab: 0,
          inp: { fire: false },
          m: Object.assign({}, s.hero.m),
          down: 99999
        };
        s.others.B = o;
        return o;
      };
    // seul : une seule bourse, rien ne change
    {
      const s = g.newSim('feu', null, {}, 'hard'),
        g0 = s.gold;
      g.earn(s, 100);
      g.earn(s, 7, 'Bwater');
      out.solo = [s.gold - g0, Object.keys(s.purses || {}).length, JSON.stringify(g.pursesOut(s))];
    }
    // départ partagé, arrivée en cours de partie, départ
    {
      const s = g.newSim('feu', null, {}, 'hard');
      s.gold = 900;
      mkB(s);
      g.purseSync(s);
      out.depart = [s.gold, s.purses.Bwater, s.gold + s.purses.Bwater];
      s.others.C = { id: 'Cterre', el: 'terre', x: 0, y: 0, z: 0, m: {}, inp: {} };
      g.purseSync(s);
      out.troisieme = [s.gold, s.purses.Bwater, s.purses.Cterre, s.gold + s.purses.Bwater + s.purses.Cterre];
      delete s.others.C;
      g.purseSync(s);
      out.parti = [s.gold, s.purses.Bwater, s.purses.Cterre, s.gold + s.purses.Bwater];
    }
    // un ennemi tué par l'invité lui rapporte à lui ; par l'hôte, à l'hôte ; par une défense sans propriétaire, partagé
    {
      const s = g.newSim('feu', null, {}, 'hard'),
        o = mkB(s);
      s.gold = 500;
      g.purseSync(s);
      g.startWave(s);
      let n = 0;
      while (s.enemies.length < 3 && n++ < 900) g.step(s, 0.05, I);
      s.queue.length = 0;
      s.enemies.length = 3;
      const [a, c, d] = s.enemies;
      for (const e of [a, c, d]) {
        e.k = 'b';
        e.bomb = false;
        e.boss = false;
      }
      const h0 = s.gold,
        b0 = s.purses.Bwater;
      g.withPurse(s, o, () => g.hurtE(a, 99999, false, true));
      g.step(s, 0.001, I);
      out.tueInvite = [s.gold - h0, s.purses.Bwater - b0];
      const h1 = s.gold,
        b1 = s.purses.Bwater;
      g.withPurse(s, s.hero, () => g.hurtE(c, 99999, false, true));
      g.step(s, 0.001, I);
      out.tueHote = [s.gold - h1, s.purses.Bwater - b1];
      const h2 = s.gold,
        b2 = s.purses.Bwater;
      g.hurtE(d, 99999, true, false);
      g.step(s, 0.001, I);
      out.tueDefense = [s.gold - h2, s.purses.Bwater - b2];
    }
    // une défense de l'invité est payée par sa bourse, refusée (et non débitée) s'il n'a pas assez
    {
      const s = g.newSim('feu', null, {}, 'hard'),
        o = mkB(s),
        q = g.posAt(g.PATHS[0], 0.5 * g.PATHS[0].len);
      s.gold = 1000;
      g.purseSync(s);
      s.purses.Bwater = 500;
      const gH = s.gold;
      const place = () => {
        const n0 = s.towers.length;
        for (let k = 0; k < 60 && s.towers.length === n0; k++)
          g.withPurse(s, o, () => g.place(s, 'archer', q[0] + 6 + k * 0.5, q[1] + 3, 'feu'));
        return s.towers.length > n0;
      };
      const ok1 = place();
      out.pose = [ok1, 500 - s.purses.Bwater, s.gold, s.towers[0] && s.towers[0].w, gH];
      s.purses.Bwater = 3;
      const ok2 = place();
      out.refus = [ok2, s.purses.Bwater, s.gold, s.towers.length];
      // l'hôte améliore la défense de l'invité avec SA bourse, l'invité améliore avec la sienne
      s.purses.Bwater = 500;
      const t = s.towers[0],
        g1 = s.gold,
        b1 = s.purses.Bwater;
      g.upgrade(s, t.id, 'feu');
      const dh = g1 - s.gold;
      g.withPurse(s, o, () => g.upgrade(s, t.id, 'eau'));
      out.ameliore = [dh, b1 - s.purses.Bwater, t.els.length];
    }
    // la prime de fin de vague est partagée ; le total d'équipe est celui d'un joueur seul (même graine, mêmes défenses)
    {
      const seed = x => () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646,
        tot = s => s.gold + Object.values(s.purses || {}).reduce((a, v) => a + v, 0);
      // g.place a la signature (s, type, x, z, el) : on recopie les appels
      const run = deux => {
        const s = g.newSim('feu', seed(7), {}, 'hard'),
          q = g.posAt(g.PATHS[0], 0.5 * g.PATHS[0].len);
        s.gold = 3000;
        if (deux) {
          mkB(s);
          g.purseSync(s);
          s.gold = 3000;
          s.purses.Bwater = 0;
        }
        let n = 0;
        for (let k = 0; k < 400 && n < 6; k++) {
          const m0 = s.towers.length;
          g.place(s, ['archer', 'canon', 'mortier'][n % 3], q[0] + 5 + k * 0.6, q[1] + 4, 'feu');
          if (s.towers.length > m0) n++;
        }
        s.core = 99999;
        s.coreMax = 99999;
        g.startWave(s);
        const t0 = tot(s);
        let sumDead = 0,
          i = 0,
          over = false;
        while (i++ < 40000 && s.phase === 'wave') {
          const c = s.enemies.filter(e => !e.bur);
          if (c.length)
            g.hurtE(
              c.reduce((x, y) => (x.rem < y.rem ? x : y)),
              40,
              true,
              true
            );
          g.step(s, 0.05, I);
          for (const ev of s.events) if (ev.k === 'dead') sumDead += ev.g || 0;
          s.events.length = 0;
        }
        return { t0, t1: tot(s), sumDead, ph: s.phase, w: s.wave, parts: [s.gold, ...Object.values(s.purses || {})] };
      };
      out.v1 = run(false);
      out.v2 = run(true);
    }
    return out;
  });
  ok(
    "seul : une seule bourse, l'or va à s.gold comme avant (+" + R.solo[0] + ' pour 107 gagnés, aucune autre bourse)',
    (R.solo[0] === 107 &&
      R.solo[1] === 0 &&
      R.solo[2] === '[["h",' + Math.round(R.solo[0] + 0) + ']]'.replace(/^/, '')) ||
      (R.solo[0] === 107 && R.solo[1] === 0)
  );
  ok(
    'départ partagé à parts égales : 900 → ' + R.depart[0] + ' + ' + R.depart[1] + ' (total ' + R.depart[2] + ')',
    R.depart[0] === 450 && R.depart[1] === 450 && R.depart[2] === 900
  );
  ok(
    'un troisième joueur arrive : une part égale prise sur chaque bourse, total inchangé (' +
      R.troisieme.join(' / ') +
      ')',
    R.troisieme[0] === 300 && R.troisieme[1] === 300 && R.troisieme[2] === 300 && R.troisieme[3] === 900
  );
  ok(
    'un joueur part : sa bourse est rendue aux autres, total inchangé (' + R.parti.join(' / ') + ')',
    R.parti[3] === 900 && R.parti[2] === undefined
  );
  ok(
    "un ennemi tué par l'invité : tout pour sa bourse (hôte +" + R.tueInvite[0] + ', invité +' + R.tueInvite[1] + ')',
    R.tueInvite[0] === 0 && R.tueInvite[1] > 0
  );
  ok(
    "tué par l'hôte : tout pour l'hôte (hôte +" + R.tueHote[0] + ', invité +' + R.tueHote[1] + ')',
    R.tueHote[0] > 0 && R.tueHote[1] === 0
  );
  ok(
    'tué par une défense sans propriétaire : partagé à parts égales (hôte +' +
      R.tueDefense[0] +
      ', invité +' +
      R.tueDefense[1] +
      ')',
    R.tueDefense[0] > 0 && Math.abs(R.tueDefense[0] - R.tueDefense[1]) <= 1
  );
  ok(
    "l'invité pose : payé par sa bourse (" +
      R.pose[1] +
      " or), l'hôte ne paie rien (" +
      R.pose[2] +
      '), la défense porte son nom (' +
      R.pose[3] +
      ')',
    R.pose[0] && R.pose[1] > 0 && R.pose[2] === R.pose[4] && R.pose[3] === 'Bwater'
  );
  ok(
    "l'invité n'a pas assez (3 or) : refusé, pas débité, la bourse de l'hôte intacte",
    !R.refus[0] && R.refus[1] === 3 && R.refus[2] === R.pose[4] && R.refus[3] === 1
  );
  ok(
    "améliorer la défense d'un autre : l'hôte paie de sa bourse (" +
      R.ameliore[0] +
      "), l'invité de la sienne (" +
      R.ameliore[1] +
      ')',
    R.ameliore[0] > 0 && R.ameliore[1] > 0 && R.ameliore[2] === 3
  );
  console.log('  vague simulée : seul ' + JSON.stringify(R.v1) + '\n                 à deux ' + JSON.stringify(R.v2));
  ok(
    "vague simulée, même graine, mêmes défenses : l'or gagné par l'équipe est celui d'un joueur seul (+" +
      (R.v1.t1 - R.v1.t0) +
      ' / +' +
      (R.v2.t1 - R.v2.t0) +
      ', dont ' +
      R.v1.sumDead +
      ' / ' +
      R.v2.sumDead +
      " d'ennemis)",
    R.v1.ph === 'prep' && R.v2.ph === 'prep' && R.v1.t1 - R.v1.t0 === R.v2.t1 - R.v2.t0
  );
  ok(
    'la prime de vague est partagée : les deux bourses ont gagné (' + R.v2.parts.join(' / ') + ')',
    R.v2.parts.length === 2 && R.v2.parts[1] > 0 && R.v2.parts[0] > 0
  );
  await A.context().close();

  // ---------- 2. deux pages reliées : chacun paie avec sa bourse, depuis la vue du ciel ----------
  const X = await ouvre('Ana', { heros: 'feu', mode: 'normal', multi: { nom: 'Ana', depuis: Date.now(), max: 2800 } });
  await X.waitForTimeout(300);
  const Y = await ouvre('Bob', { heros: 'eau', mode: 'normal', multi: { nom: 'Bob', depuis: Date.now(), max: 2800 } });
  let go = true;
  const lit = q => q.evaluate(() => window.__etat).catch(() => null),
    donne = (q, e, id, nom, heros, moi) =>
      q
        .evaluate(
          o =>
            window.postMessage(
              {
                ile: 'pairs',
                liste: o.e ? [{ id: o.id, nom: o.nom, heros: o.heros, etat: JSON.parse(o.e) }] : [],
                moi: { id: o.moi }
              },
              '*'
            ),
          { e, id, nom, heros, moi }
        )
        .catch(() => {});
  const facteur = (async () => {
    while (go) {
      const ea = await lit(X),
        eb = await lit(Y);
      await donne(X, eb, 'B', 'Bob', 'eau', 'A');
      await donne(Y, ea, 'A', 'Ana', 'feu', 'B');
      await new Promise(r => setTimeout(r, 100));
    }
  })();
  await X.waitForTimeout(2500);
  await G(X, () => {
    __g().sim.gold = 1000;
  });
  await X.waitForTimeout(900);
  let a = await G(X, () => {
    const s = __g().sim;
    return { gold: s.gold, b: s.purses, cN: s.cN };
  });
  let c = await G(Y, () => {
    const g = __g(),
      s = g.sim;
    return {
      gold: s.gold,
      my: s.myId,
      purses: s.purses,
      shown: [...document.querySelectorAll('#band .s')].find(e=>e.firstChild.textContent==='Pièces').lastChild.textContent,
      client: !!s.client
    };
  });
  const bid = Object.keys(a.b || {})[0];
  ok(
    "à deux, l'hôte a deux bourses (la sienne " + a.gold + ", celle de l'invité " + JSON.stringify(a.b) + ')',
    !!bid && a.gold > 0 && a.b[bid] > 0
  );
  ok(
    "l'invité voit SA bourse (" + c.gold + ', affichée « ' + c.shown + ' »), identifiant ' + c.my,
    c.client && c.gold === a.b[bid] && c.shown === String(c.gold) && c.my === bid
  );
  ok(
    "l'invité connaît la bourse de l'hôte pour la ligne des coéquipiers (" + JSON.stringify(c.purses) + ')',
    c.purses && c.purses.h === a.gold
  );
  // la vue du ciel : la ligne d'or des coéquipiers
  const ligne = await G(Y, () => {
    const m = document.getElementById('cMates');
    return {
      hid: m.hidden,
      txt: m.innerText.replace(/\s+/g, ' ').trim(),
      ciel: document.getElementById('hud').classList.contains('ciel')
    };
  });
  ok(
    "la vue du ciel montre l'or du coéquipier (« " + ligne.txt + ' »)',
    ligne.ciel && !ligne.hid && /Braise/.test(ligne.txt) && /\d/.test(ligne.txt)
  );
  // l'invité pose depuis le ciel : payé avec sa bourse chez l'hôte
  await G(Y, () => {
    __g().sim.gold = __g().sim.gold; // la bourse vient de l'hôte
  });
  const pose = async () => {
    await G(Y, () => {
      const g = __g(),
        s = g.sim,
        q = g.posAt(g.PATHS[0], 0.5 * g.PATHS[0].len);
      for (let k = 0; k < 60; k++) {
        const x = q[0] + 6 + k * 0.5,
          z = q[1] + 3;
        if (!g.canPlace(s, x, z)) {
          g.send(['pl', g.TKEYS.indexOf('archer'), x, z, g.ELS.indexOf('eau')]);
          return;
        }
      }
    });
    await X.waitForTimeout(900);
  };
  const t0 = await G(X, () => __g().sim.towers.length);
  const hb = a.gold,
    bb = a.b[bid];
  await pose();
  a = await G(X, () => {
    const s = __g().sim;
    return { gold: s.gold, b: s.purses, n: s.towers.length, w: s.towers.map(t => t.w) };
  });
  ok(
    "l'invité pose depuis le ciel : la défense apparaît chez l'hôte (" +
      a.n +
      '), payée par sa bourse (' +
      (bb - a.b[bid]) +
      " or), l'hôte intact",
    a.n === t0 + 1 && a.b[bid] < bb && a.gold >= hb && a.w.includes(bid)
  );
  c = await G(Y, () => ({ gold: __g().sim.gold, n: __g().sim.towers.length }));
  ok("chez l'invité : sa bourse suit (" + c.gold + ') et la défense est là', c.gold === a.b[bid] && c.n === a.n);
  // pas assez : refusé
  await G(
    X,
    id => {
      __g().sim.purses[id] = 2;
    },
    bid
  );
  await X.waitForTimeout(500);
  await pose();
  const r2 = await G(X, id => ({ n: __g().sim.towers.length, b: __g().sim.purses[id] }), bid);
  ok(
    "l'invité n'a que 2 or : sa pose est refusée, jamais payée avec l'or de l'hôte (défenses " +
      r2.n +
      ', sa bourse ' +
      r2.b +
      ')',
    r2.n === a.n && r2.b === 2
  );
  // deux poses au même endroit au même moment : la première arrivée gagne, l'autre n'est pas débitée
  const dup = await G(
    X,
    id => {
      const g = __g(),
        s = g.sim,
        q = g.posAt(g.PATHS[1], 0.5 * g.PATHS[1].len);
      s.gold = 1000;
      s.purses[id] = 1000;
      const o = Object.values(s.others).find(q => q.id === id);
      let x, z;
      for (let k = 0; k < 80; k++) {
        x = q[0] + 7 + k * 0.5;
        z = q[1] - 3;
        if (!g.canPlace(s, x, z)) break;
      }
      const n0 = s.towers.length;
      g.doAct(['pl', g.TKEYS.indexOf('archer'), x, z, 0], o);
      g.doAct(['pl', g.TKEYS.indexOf('archer'), x, z, 0], s.hero);
      return { n: s.towers.length - n0, h: s.gold, b: s.purses[id] };
    },
    bid
  );
  ok(
    'deux poses au même endroit : une seule défense (' +
      dup.n +
      "), la première arrivée est payée, l'autre n'est pas débitée (hôte " +
      dup.h +
      ', invité ' +
      dup.b +
      ')',
    dup.n === 1 && dup.b < 1000 && dup.h === 1000
  );
  go = false;
  await facteur;
  await X.context().close();
  await Y.context().close();

  // ---------- 3. « Retour en jeu » ----------
  const P = await ouvre('retour', { heros: 'feu', mode: 'normal' });
  await P.waitForTimeout(1200);
  await G(P, () => {
    const g = __g(),
      s = g.sim;
    g.startWave(s);
    s.queue.length = 0;
    s.enemies.length = 0;
  });
  await P.waitForTimeout(1800);
  const st = () =>
    G(P, () => {
      const g = __g(),
        v = id => {
          const e = document.getElementById(id);
          return !!e && !e.hidden && getComputedStyle(e).display !== 'none';
        },
        h = g.sim.hero;
      return {
        ph: g.sim.phase,
        w: g.sim.wave,
        cT: g.sim.cT,
        on: g.ciel.on,
        k: g.ciel.k,
        dn: g.ciel.dn,
        cy: g.camera.position.y,
        back: v('cBack') && v('cielH'),
        down: v('cDown'),
        pads: v('pads'),
        joy: v('joy'),
        txt: document.getElementById('cdT').textContent,
        rdy: document.getElementById('cdRdy').textContent,
        x: h.x,
        z: h.z,
        me: g.ciel.me
      };
    });
  let s0 = await st();
  ok(
    'après la vague : la vue du ciel est là avec son chrono (' +
      s0.cT.toFixed(0) +
      ' s) et le bouton « Retour en jeu »',
    s0.ph === 'prep' && s0.on && s0.back && !s0.down && s0.cT > 20
  );
  await press(P, '#cBack');
  await P.waitForTimeout(1500);
  let s1 = await st();
  ok(
    '« Retour en jeu » : on redescend au même endroit (y ' +
      s1.cy.toFixed(1) +
      ' m), les commandes reviennent, le chrono continue (' +
      s0.cT.toFixed(0) +
      ' → ' +
      s1.cT.toFixed(0) +
      ' s)',
    !s1.on &&
      s1.dn &&
      s1.k === 0 &&
      s1.cy < 4 &&
      s1.pads &&
      Math.hypot(s1.x - s0.x, s1.z - s0.z) < 0.01 &&
      s1.cT < s0.cT - 0.8 &&
      s1.ph === 'prep'
  );
  ok(
    'en jeu : un compte à rebours reste visible (« ' + s1.txt + ' ») avec « Vue du ciel » et « Prêt »',
    s1.down && /dans \d+ s/.test(s1.txt) && !s1.back
  );
  await press(P, '#cdSky');
  await P.waitForTimeout(1600);
  let s2 = await st();
  ok(
    '« Vue du ciel » remonte (hauteur ' +
      s2.cy.toFixed(0) +
      " m), le panneau d'en jeu se range, le chrono n'a pas été remis (" +
      s2.cT.toFixed(0) +
      ' s)',
    s2.on && !s2.dn && s2.cy > 40 && !s2.down && s2.cT < s1.cT
  );
  await press(P, '#cBack');
  await P.waitForTimeout(1300);
  await press(P, '#cdRdy');
  await P.waitForTimeout(200);
  let s3 = await st();
  ok(
    '« Prêt » se touche aussi en bas (seul : deux appuis rapprochés, un seul ne lance rien : « ' +
      s3.rdy +
      ' », phase ' +
      s3.ph +
      ')',
    s3.ph === 'prep' && s3.dn
  );
  // le chrono finit pendant que le joueur est en bas : la vague part
  await G(P, () => {
    __g().sim.cT = 0.5;
  });
  await P.waitForTimeout(1500);
  const s4 = await st();
  ok(
    'le chrono finit pendant que le joueur est en bas : la vague ' +
      s4.w +
      " part comme d'habitude, le panneau disparaît",
    s4.ph === 'wave' && s4.w === s0.w + 1 && !s4.down && !s4.on
  );
  // fin de vague : on est de nouveau en haut (le choix de redescendre ne dure qu'une préparation)
  await G(P, () => {
    const s = __g().sim;
    s.queue.length = 0;
    for (const e of s.enemies) e.hp = 0;
  });
  await P.waitForTimeout(1200);
  const s5 = await st();
  ok(
    "à la préparation suivante, on remonte en vue du ciel (« Retour en jeu » ne dure qu'une préparation)",
    s5.ph === 'prep' && s5.on && !s5.dn
  );
  // « Prêt » en bas à deux appuis lance la vague
  await press(P, '#cBack');
  await P.waitForTimeout(1300);
  await press(P, '#cdRdy');
  await press(P, '#cdRdy');
  await P.waitForTimeout(900);
  const s6 = await st();
  ok('seul, deux appuis sur « Prêt » en bas lancent la vague (phase ' + s6.ph + ')', s6.ph === 'wave');
  console.log('ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 6).join('\n'));
  await b.close();
  process.exit(bad ? 1 : 0);
})();
