// captures de la V3.2 (paysage 844 × 390) : défense et muret, muret abîmé, bouclier du Tank, Foreur qui ressort, orbe du Mage.   usage : node tests/shoten.js [dossier=/home/claude/captures-ile]   (≈ 40 s ; après ./mktest.sh)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || '/home/claude/captures-ile';
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const SC = {
    'en-defense-muret': g => {
      g.place(g.sim, 'canon', 40, 30, 'feu');
      return { look: [40, 30], at: [40, 44], pitch: -0.2 };
    },
    'en-muret-abime': g => {
      g.place(g.sim, 'archer', 40, 30, 'eau');
      const t = g.sim.towers[g.sim.towers.length - 1];
      t.mh = 28;
      t.hp = t.maxHp * 0.6;
      return { look: [40, 30], at: [40, 44], pitch: -0.2 };
    },
    'en-tank-bouclier': g => {
      const e = g.T.spawn('tank', 54, 30);
      e.dx = 0;
      e.dz = 1;
      e.ang = 0;
      e.sm = 999;
      e.shd = true;
      e.frz = 999;
      return {
        look: [54, 30],
        at: [54, 36.5],
        pitch: -0.1,
        keep: e => ((e.dx = 0), (e.dz = 1), (e.ang = 0), (e.frz = 999), (e.sm = 999), (e.shd = true), (e.stun = 0)),
        e
      };
    },
    'en-foreur-surgit': g => {
      const e = g.T.spawn('dig', 0, 0);
      g.place(g.sim, 'mortier', e.x + 4.5, e.z, 'terre');
      return {
        look: [e.x, e.z],
        at: [e.x - (e.x / Math.hypot(e.x, e.z)) * 9, e.z - (e.z / Math.hypot(e.x, e.z)) * 9],
        pitch: -0.12,
        keep: e => ((e.frz = 999), (e.up = 3), (e.tg = 0.8), (e.bur = false)),
        e
      };
    },
    'en-mage-orbe': g => {
      const e = g.T.spawn('rng', 40, 22);
      g.place(g.sim, 'canon', 46, 38, 'feu');
      e.frz = 999;
      g.sim.eproj = [{ id: 7, sx: 40, sz: 22, tx: 40, tz: 40, x: 40, z: 31, t: 0.9, T: 1.8, el: 'feu' }];
      return {
        look: [40, 31],
        at: [40, 41],
        pitch: -0.05,
        keep: e => ((e.frz = 999), (e.tg = 0.5), g.sim.eproj[0] && (g.sim.eproj[0].t = 0.9)),
        e
      };
    }
  };
  for (const name of Object.keys(SC).filter(k => !process.env.SEUL || k.includes(process.env.SEUL))) {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ' + e.message.slice(0, 200)));
    await p.addInitScript(o => ((window.__noCiel = true), (window.__digd = o.digd), (window.ILE_LOBBY = o.lobby)), {
      lobby: { heros: 'feu', mode: 'hard' },
      digd: process.env.DIGD
    });
    await p.goto('file://' + path.resolve('construit/test3d.html'));
    await p.waitForTimeout(2500);
    await p.evaluate(
      ([fnSrc]) => {
        const g = __g(),
          s = g.sim,
          h = s.hero;
        s.heroGod = true;
        s.gold = 9999;
        s.phase = 'wave';
        s.wave = 3;
        g.T = {
          spawn(k, x, z) {
            s.queue.push({ t: s.t, path: 0, el: 'feu', boss: false, k });
            g.step(s, 0.05, { f: 0, r: 0 });
            const e = s.enemies[s.enemies.length - 1];
            e.sea = null;
            e.hp = e.max = 1e6;
            if (e.fm) {
              e.x = x;
              e.z = z;
              e.tc = null;
            } else {
              e.d = k === 'dig' ? +(window.__digd || 45) : 40;
              const q = g.posAt(e.tk || g.PATHS[e.path], e.d);
              e.x = q[0] - q[3] * e.off;
              e.z = q[1] + q[2] * e.off;
            }
            e.gy = 0;
            return e;
          }
        };
        s.queue.push({ t: s.t, path: 0, el: 'feu', boss: false, k: 'b' }); // un ennemi qui retient la vague : sans lui, les défenses seraient réparées
        g.step(s, 0.05, { f: 0, r: 0 });
        const dm = s.enemies[s.enemies.length - 1];
        dm.sea = null;
        dm.hp = dm.max = 1e9;
        dm.x = -70;
        dm.z = -70;
        dm.frz = 1e9;
        const sc = new Function('g', 'return (' + fnSrc + ')(g)')(g);
        window.__sc = sc;
        const L = sc.look,
          A = sc.at;
        window.__hold = setInterval(() => {
          h.x = A[0];
          h.z = A[1];
          h.y = 0;
          h.cd = 99;
          h.pitch = sc.pitch || -0.2;
          h.yaw = Math.atan2(-(L[0] - A[0]), -(L[1] - A[1]));
          if (sc.keep && sc.e) sc.keep(sc.e);
          s.queue.length = 0;
        }, 8);
      },
      [SC[name].toString()]
    );
    await p.waitForTimeout(900);
    await p.screenshot({ path: dir + '/' + name + '.png' });
    console.log('capture', name);
    await ctx.close();
  }
  console.log('erreurs', errs.length, errs.join('\n'));
  await b.close();
})();
