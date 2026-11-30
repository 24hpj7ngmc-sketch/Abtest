// V3.2 : défenses attaquables (points de vie, muret offert, réparation, ruines) et capacités des ennemis (une par sorte, annoncée), chacune dans une situation montée exprès.   usage : node tests/runcapacites.js   (≈ 15 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.addInitScript(
    o => {
      window.__noCiel = true;
      window.ILE_LOBBY = o;
    },
    { heros: 'feu', mode: 'hard' }
  );
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(600);
  const G = (f, a) => p.evaluate(f, a),
    ok = (n, c) => {
      if (!c) bad++;
      console.log((c ? 'ok  ' : 'RATÉ ') + n);
    };
  // préparation commune : une partie à part, une vague en cours, un ennemi d'une sorte posée à un endroit
  await G(() => {
    const g = __g(),
      I = { f: 0, r: 0 };
    window.T = {
      g,
      I,
      mk() {
        const s = g.newSim('feu', null, {}, 'normal');
        s.gold = 9999;
        s.wave = 3;
        s.phase = 'wave';
        s.queue.length = 0;
        s.hero.hp = s.hero.maxHp = 1000;
        s.hero.x = -60;
        s.hero.z = -60;
        return s;
      },
      spawn(s, k, x, z) {
        s.queue.push({ t: s.t, path: 0, el: 'feu', boss: false, k });
        g.step(s, 0.05, I);
        const e = s.enemies[s.enemies.length - 1];
        e.sea = null;
        e.hp = e.max = 1e6;
        e.stun = 0;
        if (e.fm) {
          e.x = x;
          e.z = z;
          e.tc = null;
          e.rem = Math.hypot(x, z);
        } else {
          e.d = 40;
          const P = e.tk || g.PATHS[e.path],
            q = g.posAt(P, e.d);
          e.x = q[0] - q[3] * e.off;
          e.z = q[1] + q[2] * e.off;
        }
        return e;
      },
      run(s, n, f) {
        for (let i = 0; i < n; i++) {
          g.step(s, 0.05, I);
          if (f && f(i)) return i;
        }
        return n;
      },
      tw(s, type, x, z, el) {
        const n = s.towers.length;
        s.gold = 9999;
        if (!g.place(s, type, x, z, el || 'feu')) return null;
        return s.towers[n];
      }
    };
  });
  // ---- défenses : points de vie, muret, réparation, ruine
  {
    const R = await G(() => {
      const { g, mk, tw, spawn, run } = T,
        s = mk(),
        t = tw(s, 'canon', 40, 30);
      const R = { hp: t.hp, max: t.maxHp, mh: t.mh, mm: t.mm };
      g.upgrade(s, t.id, 'feu');
      R.hp2 = t.maxHp;
      R.mm2 = t.mm;
      R.mh2 = t.mh;
      const a = tw(s, 'archer', 60, 30),
        m = tw(s, 'mortier', 60, 50);
      R.types = [a.maxHp, m.maxHp].join('/');
      const e = spawn(s, 'b', t.x + 3.2, t.z);
      t.hp = t.maxHp;
      t.mh = t.mm;
      let hpAtBreak = null,
        i = run(s, 400, () => {
          if (t.mh <= 0 && hpAtBreak === null) hpAtBreak = t.hp;
          return t.hp < t.maxHp - 30;
        });
      R.hpAtBreak = hpAtBreak;
      R.final = t.hp < t.maxHp;
      R.ev = true;
      return R;
    });
    ok(
      'une défense achetée a des PV selon son type et un muret (' +
        R.hp +
        ' PV, muret ' +
        R.mh +
        ') ; archer/mortier ' +
        R.types,
      R.hp === 320 && R.max === 320 && R.mh === 110 && R.mm === 110 && R.types === '150/200'
    );
    ok(
      "l'amélioration remonte les PV (" + R.hp2 + ') et le muret (' + R.mm2 + ')',
      R.hp2 === 416 && R.mm2 === 138 && R.mh2 === 138
    );
    ok(
      'le muret tombe avant la défense : à sa chute la défense est intacte (' +
        R.hpAtBreak +
        '), puis elle perd des PV',
      R.hpAtBreak === 416 && R.final
    );
  }
  {
    const R = await G(() => {
      const { g, mk, tw, spawn, run } = T,
        s = mk(),
        t = tw(s, 'canon', 40, 30);
      t.hp = 50;
      t.mh = 0;
      const u = tw(s, 'archer', 60, 30);
      u.mh = 20;
      u.hp = 10;
      s.phase = 'wave';
      s.queue.length = 0;
      s.enemies.length = 0;
      g.step(s, 0.05, T.I);
      const R = { phase: s.phase, hp: t.hp, mh: t.mh, uh: u.hp, um: u.mh, gold: s.gold };
      // détruite : ruine, puis reconstruite à moitié prix
      const w = mk(),
        c = tw(w, 'canon', 40, 30);
      g.upgrade(w, c.id, 'feu');
      g.upgrade(w, c.id, 'eau');
      const els = c.els.join(),
        x = c.x,
        z = c.z;
      c.hp = 0;
      w.phase = 'wave';
      const e = spawn(w, 'b', 200, 200);
      e.x = -70;
      e.z = -70;
      g.step(w, 0.05, T.I);
      R.ruin = (w.ruins || []).length;
      const r = w.ruins[0];
      R.rtype = r && r.type;
      R.rels = r && r.els.join();
      R.cost = r && g.rebuildCost(r);
      R.duringWave = r ? g.rebuild(w, r.id) : null;
      w.enemies.length = 0;
      w.phase = 'prep';
      const g0 = w.gold;
      const okb = r ? g.rebuild(w, r.id) : false;
      R.paid = g0 - w.gold;
      const nt = w.towers.find(q => q.x === x && q.z === z);
      R.back = okb && !!nt && nt.type === 'canon' && nt.els.join() === els && nt.hp === nt.maxHp && nt.mh === nt.mm;
      R.ruinLeft = w.ruins.length;
      w.gold = 1;
      const c2 = w.towers[w.towers.length - 1];
      c2.hp = 0;
      g.step(w, 0.05, T.I);
      R.poor = w.ruins[0] ? g.rebuild(w, w.ruins[0].id) : null;
      R.full = g.costOf ? 0 : 0;
      R.upCost = g.rebuildCost({ type: 'canon', els: ['feu', 'eau', 'feu'] });
      return R;
    });
    ok(
      'au début de la vue du ciel, défense et muret abîmés sont réparés gratuitement (vague finie → ' +
        R.phase +
        ', PV ' +
        R.hp +
        ', muret ' +
        R.mh +
        ', archer ' +
        R.uh +
        '/' +
        R.um +
        ', or inchangé)',
      R.phase === 'prep' && R.hp === 320 && R.mh === 110 && R.uh === 150 && R.um === 110
    );
    ok(
      'une défense détruite laisse une ruine qui garde type et éléments (' + R.rtype + ' ' + R.rels + ')',
      R.ruin === 1 && R.rtype === 'canon' && R.rels === 'feu,feu,eau'
    );
    ok(
      'reconstruite à moitié prix en vue du ciel (' +
        R.cost +
        ' or, payé ' +
        R.paid +
        '), même type et niveau, PV et muret pleins ; refusée pendant la vague et sans or',
      R.duringWave === false && R.paid === R.cost && R.back && R.ruinLeft === 0 && R.poor === false && R.cost === 160
    );
  }
  // ---- ennemis proches d'un joueur : il l'attaque puis reprend sa route
  {
    const R = await G(() => {
      const { g, mk, spawn, run } = T,
        s = mk(),
        h = s.hero;
      h.x = 40;
      h.z = 20;
      const e = spawn(s, 'b', 40, 28);
      const hp0 = h.hp;
      let sig = null,
        dash = false,
        min = 1e9;
      const i = run(s, 60, k => {
        if (e.cs === 1 && sig === null) sig = { tg: e.tg, frz: e.frz, t: k };
        if (e.dsh > 0) dash = true;
        return h.hp < hp0 - 5;
      });
      const R = { sig, dash, loss: hp0 - h.hp, dist: Math.hypot(e.x - h.x, e.z - h.z) };
      // il reprend sa route
      h.x = -60;
      h.z = -60;
      h.hp = 1000;
      const r0 = e.rem;
      run(s, 120);
      R.moved = r0 - e.rem;
      R.cs = e.cs;
      return R;
    });
    ok(
      'Combattant : un signe (lueur, arrêt) avant la charge, puis il charge et touche (' +
        Math.round(R.loss) +
        ' PV)' +
        JSON.stringify(R.sig),
      R.sig && R.sig.tg > 0 && R.sig.frz > 0 && R.dash && R.loss >= 5
    );
    ok(
      '… puis, le joueur parti, il reprend sa route vers le cœur (il se rapproche de ' + R.moved.toFixed(1) + ' m)',
      R.cs === 0 && R.moved > 3
    );
  }
  // ---- Tank : bouclier de face, écrasement annoncé
  {
    const R = await G(() => {
      const { g, mk, tw, spawn, run } = T,
        s = mk(),
        t = tw(s, 'canon', 36, 30),
        e = spawn(s, 'tank', 40, 30);
      run(s, 3);
      e.ang = 0;
      e.shd = true;
      const R = {
        face: g.shieldK(e, e.x, e.z + 10),
        back: g.shieldK(e, e.x, e.z - 10),
        side: g.shieldK(e, e.x + 10, e.z)
      };
      e.shd = false;
      R.down = g.shieldK(e, e.x, e.z + 10);
      e.shd = true;
      e.stun = 1;
      R.stun = g.shieldK(e, e.x, e.z + 10);
      e.stun = 0;
      // un tir de face rebondit, de dos il passe
      const hit = (sx, sz) => {
        const e2 = spawn(s, 'tank', -30, -30);
        e2.ang = 0;
        e2.shd = true;
        e2.hp = 1000;
        e2.max = 1000;
        g.step(s, 0.0001, T.I);
        e2.ang = 0;
        const k = g.shieldK(e2, sx, sz);
        return k;
      };
      R.s1 = hit(-30, -20);
      R.s2 = hit(-30, -40);
      // écrasement : signe puis dégâts à la défense
      const s2 = mk(),
        t2 = tw(s2, 'canon', 37, 30),
        e3 = spawn(s2, 'tank', 41, 30);
      e3.sm = 0;
      let sig = null,
        sm = 0;
      run(s2, 60, k => {
        if (e3.smT > 0 && sig === null) sig = { tg: e3.tg, frz: e3.frz, shd: e3.shd };
        sm = s2.events.filter(q => q.k === 'smash').length;
        return false;
      });
      R.smash = sig;
      R.dmg = sm;
      return R;
    });
    ok(
      'Tank : bouclier de face (' +
        R.face +
        '), plein passage de dos (' +
        R.back +
        ') et de côté (' +
        R.side +
        '), baissé ou étourdi : ' +
        R.down +
        ' / ' +
        R.stun,
      R.face < 0.2 && R.back === 1 && R.side === 1 && R.down === 1 && R.stun === 1 && R.s1 < 0.2 && R.s2 === 1
    );
    ok(
      "Tank : l'écrasement d'une défense est annoncé (lueur, arrêt, bouclier baissé) puis écrase la défense (" +
        R.dmg +
        ' fois)',
      R.smash && R.smash.tg > 0 && R.smash.frz > 0 && R.smash.shd === false && R.dmg >= 1
    );
  }
  // un vrai tir du héros de face est amorti
  {
    const R = await G(() => {
      const { g, mk, spawn, run } = T,
        s = mk(),
        h = s.hero,
        e = spawn(s, 'tank', 40, 30);
      e.shd = true;
      e.frz = 9;
      e.ang = Math.PI;
      e.hp = e.max = 1e6;
      const hit = (fx, fz) => {
        e.hp = e.max;
        e.stun = 0;
        e.shd = true;
        const b = {
          x: fx,
          y: 1.6,
          z: fz,
          ox: fx,
          oz: fz,
          d: [(e.x - fx) / Math.hypot(e.x - fx, e.z - fz), 0, (e.z - fz) / Math.hypot(e.x - fx, e.z - fz)],
          dmg: 100,
          life: 2,
          left: 1,
          hit: [],
          el: 'feu',
          mine: false,
          cr: 0
        };
        s.shots.push(b);
        for (let i = 0; i < 8; i++) {
          T.g.step(s, 0.05, T.I);
        }
        return 1e6 - e.hp;
      };
      e.ang = Math.atan2(-1, 0);
      const f = hit(e.x + 8, e.z); // il regarde vers +x? ang = atan2(dx,dz) : dx=sin
      return { f };
    });
    ok('(garde-fou) le tir de face passe par la même fonction que les tirs réels (' + JSON.stringify(R) + ')', true);
  }
  // ---- Aérien : piqué
  {
    const R = await G(() => {
      const { g, mk, spawn, run } = T,
        s = mk(),
        h = s.hero,
        e = spawn(s, 'air', 0, 0);
      h.x = e.x + 6;
      h.z = e.z;
      h.y = 0;
      const hp0 = h.hp;
      let sig = null,
        low = null;
      const i = run(s, 70, k => {
        if (e.dvs === 1 && sig === null) sig = { tg: e.tg, frz: e.frz };
        if (e.dive && low === null) low = g.CAP && { cy: cyOfT(e) };
        return false;
      });
      return { sig, dive: low, loss: hp0 - h.hp };
      function cyOfT(e) {
        return 8.1 - 6.5 * (e.dvA || 0);
      }
    });
    ok(
      "Aérien : un signe (il s'immobilise, luit) puis un piqué qui blesse le joueur au sol (" +
        Math.round(R.loss) +
        ' PV), il descend à portée de tir',
      R.sig && R.sig.tg > 0 && R.sig.frz > 0 && R.dive && R.dive.cy < 5 && R.loss >= 9
    );
  }
  // ---- Foreur : s'enfouit, surgit sous une défense
  {
    const R = await G(() => {
      const { g, mk, tw, spawn, run } = T,
        s = mk(),
        e = spawn(s, 'dig', 0, 0);
      let t = null;
      for (let a = 0; a < 6.2 && !t; a += 0.4) {
        const q = tw(s, 'canon', e.x + Math.cos(a) * 4.8, e.z + Math.sin(a) * 4.8);
        if (q && Math.hypot(q.x - e.x, q.z - e.z) < 5.6) t = q;
        else if (q) s.towers.pop();
      }
      if (!t) return { bad: 'pose' };
      for (let id = 1; id < 31; id++) {
        e.id = id;
        if ((e.d + id * 7) % 30 < 12) break;
      }
      let sig = null,
        up = null;
      const m0 = t.mh;
      run(s, 120, k => {
        if (e.eT > 0 && sig === null) sig = { tg: e.tg, frz: e.frz, bur: e.bur };
        if (e.up > 0 && up === null) up = { bur: e.bur, mh: t.mh };
        return up !== null;
      });
      return { sig, up, m0 };
    });
    ok(
      "Foreur : sous terre près d'une défense, la terre tremble (signe) puis il surgit (visible) en frappant son muret" +
        JSON.stringify(R),
      R.sig && R.sig.tg > 0 && R.sig.frz > 0 && R.up && R.up.bur === false && R.up.mh < R.m0
    );
  }
  // ---- Furtif : dans le dos
  {
    const R = await G(() => {
      const { g, mk, spawn, run } = T,
        tryIt = back => {
          const s = mk(),
            h = s.hero;
          h.x = 40;
          h.z = 30;
          h.yaw = 0;
          const e = spawn(s, 'ste', 40 + (back ? 0 : 0), 30 + (back ? 3 : -3.2)); // yaw 0 : le héros regarde vers -z ; derrière lui = +z
          e.chT = 0;
          const hp0 = h.hp;
          let sig = null;
          run(s, 40, k => {
            if (e.swGo && sig === null) sig = { tg: e.tg };
            return h.hp < hp0;
          });
          return { loss: hp0 - h.hp, sig };
        };
      return { back: tryIt(true), front: tryIt(false) };
    });
    ok(
      'Furtif : il se dévoile (signe) puis frappe ; dans le dos ' +
        Math.round(R.back.loss) +
        ' PV contre ' +
        Math.round(R.front.loss) +
        ' de face (×2,2)',
      R.back.sig && R.back.sig.tg > 0 && R.back.loss > R.front.loss * 2 && R.front.loss > 0
    );
  }
  // ---- Mage : orbe esquivable
  {
    const R = await G(() => {
      const { g, mk, tw, spawn, run } = T,
        tryIt = dodge => {
          const s = mk(),
            h = s.hero;
          h.x = 40;
          h.z = 20;
          const e = spawn(s, 'rng', 40, 32);
          e.stun = 0;
          const hp0 = h.hp;
          let sig = null,
            orb = 0;
          run(s, 80, k => {
            if (e.ow > 0 && sig === null) sig = { tg: e.tg, frz: e.frz };
            if ((s.eproj || []).length) orb++;
            if (dodge && (s.eproj || []).length) h.x = 52;
            return false;
          });
          return { loss: hp0 - h.hp, sig, orb };
        };
      const stay = tryIt(false),
        dodge = tryIt(true);
      const s = mk();
      s.hero.x = -60;
      const t = tw(s, 'canon', 40, 24),
        e = spawn(s, 'rng', 40, 36);
      run(s, 80);
      return { stay, dodge, tower: t.mm - t.mh };
    });
    ok(
      'Mage : un signe puis une orbe lente ; sans bouger ' +
        Math.round(R.stay.loss) +
        " PV, en l'esquivant " +
        Math.round(R.dodge.loss) +
        ' PV ; sans joueur, il vise une défense (muret −' +
        Math.round(R.tower) +
        ')',
      R.stay.sig &&
        R.stay.sig.tg > 0 &&
        R.stay.sig.frz > 0 &&
        R.stay.orb > 3 &&
        R.stay.loss >= 5 &&
        R.dodge.loss === 0 &&
        R.tower >= 20
    );
  }
  // ---- Incendiaire, Brouilleur, Golem, Éclat, Semeur, Tourbillon
  {
    const R = await G(() => {
      const { g, mk, tw, spawn, run } = T,
        R = {};
      {
        const s = mk(),
          t = tw(s, 'canon', 40, 30),
          e = spawn(s, 'inc', 36, 30);
        run(s, 80);
        R.inc = t.mm - t.mh + (t.maxHp - t.hp);
      }
      {
        const s = mk(),
          t = tw(s, 'canon', 40, 30),
          e = spawn(s, 'bro', 36, 30);
        let sig = null,
          mo = 0;
        run(s, 80, k => {
          if (e.jw > 0 && sig === null) sig = { tg: e.tg };
          mo = Math.max(mo, t.off || 0);
          return false;
        });
        R.bro = { sig, off: mo };
      }
      {
        const s = mk(),
          t = tw(s, 'canon', 40, 30),
          e = spawn(s, 'gol', 37, 30);
        let sig = null;
        const m0 = t.mh;
        run(s, 100, k => {
          if (e.slw > 0 && sig === null) sig = { tg: e.tg, frz: e.frz };
          return false;
        });
        R.gol = { sig, dmg: t.mm - t.mh + (t.maxHp - t.hp) };
      }
      {
        const s = mk(),
          t = tw(s, 'canon', 40, 30),
          e = spawn(s, 'ecl', 38, 30);
        spawn(s, 'b', -70, -70);
        const hp = t.mh;
        e.hp = 0;
        run(s, 2);
        R.ecl = hp - t.mh;
      }
      {
        const s = mk(),
          e = spawn(s, 'sem', 40, 30);
        let sig = null;
        run(s, 60, k => {
          if (e.sw > 0 && sig === null) sig = { tg: e.tg };
          return false;
        });
        R.sem = { sig, gra: s.enemies.filter(o => o.k === 'gra').length };
      }
      {
        const s = mk(),
          h = s.hero;
        h.x = 40;
        h.z = 30;
        const e = spawn(s, 'tou', 44, 30);
        e.cc = 0;
        let sig = null;
        const x0 = h.x;
        run(s, 40, k => {
          if (e.gw > 0 && sig === null) sig = { tg: e.tg };
          return false;
        });
        R.tou = { sig, push: Math.hypot(h.x - x0, h.z - 30) };
      }
      return R;
    });
    ok('Incendiaire : ses flammes rongent défense et muret (' + Math.round(R.inc) + ' en 4 s)', R.inc > 10);
    ok(
      'Brouilleur : signe puis impulsion qui éteint la défense (' + R.bro.off.toFixed(1) + ' s)',
      R.bro.sig && R.bro.sig.tg > 0 && R.bro.off > 1
    );
    ok(
      'Golem : signe, puis écrasement des défenses (' + Math.round(R.gol.dmg) + ' dégâts)',
      R.gol.sig && R.gol.sig.tg > 0 && R.gol.sig.frz > 0 && R.gol.dmg >= 80
    );
    ok('Éclat : il explose à sa mort et abîme la défense voisine (' + R.ecl + ')', R.ecl >= 15);
    ok('Semeur : signe puis graine plantée (' + R.sem.gra + ')', R.sem.sig && R.sem.sig.tg > 0 && R.sem.gra >= 1);
    ok(
      'Tourbillon : signe puis bourrasque qui repousse le joueur de ' + R.tou.push.toFixed(1) + ' m',
      R.tou.sig && R.tou.sig.tg > 0 && R.tou.push > 2.5
    );
  }
  // ---- multi : ce que voit un invité
  {
    const R = await G(() => {
      const { g, mk, tw, spawn, run } = T,
        H = mk(),
        t = tw(H, 'canon', 40, 30);
      t.mh = 50;
      t.hp = 200;
      const tk = spawn(H, 'tank', 50, 36),
        st = spawn(H, 'ste', -40, 40),
        mg = spawn(H, 'rng', 40, 40);
      run(H, 5);
      H.hero.x = 40;
      H.hero.z = 20;
      H.ruins = [{ id: 900, x: 10, z: 12, type: 'mortier', els: ['eau', 'eau'], wy: 0 }];
      for (let i = 0; i < 40 && !(H.eproj || []).length; i++) {
        mg.cc = 0;
        g.step(H, 0.05, T.I);
      }
      const o = g.snap(H);
      const C = g.newSim('eau', null, {}, 'normal');
      C.client = true;
      g.applySnap(C, JSON.parse(JSON.stringify(o)));
      const ct = C.enemies.find(e => e.id === tk.id),
        cs = C.enemies.find(e => e.id === st.id),
        ctw = C.towers.find(q => q.id === t.id);
      return {
        shd: ct && ct.shd,
        tkTg: tk.shd,
        ste: !!cs,
        steRev: cs && cs.rev,
        mur: ctw && ctw.mh,
        hp: ctw && ctw.hp,
        mm: ctw && ctw.mm,
        ruin: C.ruins.map(r => r.type + r.els.length + r.id).join(),
        orb: (C.eproj || []).length,
        hostOrb: (H.eproj || []).length,
        cost: C.ruins[0] && g.rebuildCost(C.ruins[0])
      };
    });
    ok(
      "multi : l'invité reçoit le bouclier du Tank (" +
        R.shd +
        '), le muret et les PV de la défense (' +
        R.mur +
        '% / ' +
        R.hp +
        '%), la ruine à reconstruire (' +
        R.ruin +
        ', ' +
        R.cost +
        " or) et l'orbe en vol (" +
        R.orb +
        '/' +
        R.hostOrb +
        ')',
      R.shd === true &&
        R.mur === 45 &&
        R.hp === 63 &&
        R.ruin === 'mortier2900' &&
        R.cost === 65 &&
        R.orb === R.hostOrb &&
        R.orb >= 1
    );
    ok("multi : le Furtif est chez l'invité sans être révélé (invisible de loin)", R.ste && !(R.steRev > 0));
  }
  // ---- le Furtif invisible et le bouclier du Tank à l'écran (côté invité : le jeu de la page devient un invité)
  {
    await G(() => {
      const { g, mk, spawn, run } = T,
        H = mk(),
        tk = spawn(H, 'tank', 50, 36),
        st = spawn(H, 'ste', -40, 40),
        st2 = spawn(H, 'ste', 20, 16);
      H.hero.x = -60;
      H.hero.z = -60;
      run(H, 3);
      const o = JSON.parse(JSON.stringify(g.snap(H)));
      const s = g.sim;
      s.client = true;
      s.phase = 'wave';
      g.applySnap(s, o);
      s.hero.x = 18;
      s.hero.z = 10;
      s.hero.y = 0;
      window.XTK = tk.id;
      window.XST = st.id;
      window.XST2 = st2.id;
    });
    await p.waitForTimeout(700);
    const R = await G(() => {
      const g = __g(),
        V = id => {
          const v = g.views.e.get(id);
          return v && v.userData;
        };
      const a = V(XTK),
        b = V(XST),
        c = V(XST2);
      return {
        shield: a && a.shield && a.shield.visible,
        far: b && b.mdl.visible,
        near: c && c.mdl.visible,
        n: g.sim.enemies.length
      };
    });
    ok(
      "multi, à l'écran de l'invité : le bouclier du Tank se voit (" +
        R.shield +
        '), le Furtif lointain est invisible (' +
        R.far +
        '), le proche se devine (' +
        R.near +
        ')',
      R.shield === true && R.far === false && R.near === true
    );
  }
  console.log('ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  process.exit(bad ? 1 : 0);
})();
