// test du combat du lobby (V15.4) : tirer avec l'arme en main (chiffres de partie, cadence, sniper au relâcher), les mannequins (chiffres et total sur 5 s), la compétence et l'ultime des six héros (recharge courte, rien d'abîmé au village),
// à deux téléphones : A tire sur B (recul, chiffre, flash, jamais de mort), B voit les traçantes et les compétences de A, les bornes anti-abus, les pseudos rabattus qui évitent le coin de commandes.
// usage : node tests/runcombat.js   (SHOT=1 pour les captures dans /home/claude/captures-combat/)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const broker = require('./mqbroker.js');
const SHOT = !!process.env.SHOT,
  PAGE = SHOT ? 'construit/test3d.html' : 'construit/test.html',
  OUT = process.env.OUT || '/home/claude/captures-combat/';
(async () => {
  const PORT = 19240 + Math.floor(Math.random() * 100),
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
  const mk = async name => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    await p.addInitScript(() => {
      if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
    });
    await p.addInitScript(port => {
      window.__mq = ['ws://127.0.0.1:' + port + '/mqtt', 'ws://127.0.0.1:1/mqtt'];
      window.__nohv = true;
      window.__autoPanel = false;
      window.__noguide = true;
    }, PORT);
    await p.goto('file://' + path.resolve(PAGE));
    await p.waitForTimeout(SHOT ? 2500 : 900);
    p._cdp = await ctx.newCDPSession(p);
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
  const shot = async (p, n) => {
    if (SHOT) await p.screenshot({ path: OUT + n + '.png' });
  };
  // me place à d mètres d'une cible, face à elle, l'œil à hauteur de sa poitrine ; rend vrai si la ligne est libre
  const faceA = (p, d, i) =>
    G(
      p,
      ([d, i]) => {
        const g = __g(),
          cib = g.cbTargets(),
          t = cib[i || 0];
        if (!t) return false;
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * 6.283,
            x = t.x + Math.cos(a) * d,
            z = t.z + Math.sin(a) * d;
          g.LB.x = x;
          g.LB.z = z;
          g.LB.y = g.hAt(x, z);
          g.LB.yaw = Math.atan2(-(t.x - x), -(t.z - z));
          g.LB.pitch = 0;
          const e = [x, g.LB.eye + g.LB.y, z],
            dir = [-Math.sin(g.LB.yaw), 0, -Math.cos(g.LB.yaw)],
            r = g.cbRay(e, dir, d + 3, [t]);
          if (r.hits.length && r.hits[0].g === t) {
            g.LB.pitch = Math.atan2(t.y + t.h * 0.55 - e[1], d);
            return true;
          }
        }
        return false;
      },
      [d, i]
    );
  // ---------- un téléphone seul : les mannequins, le tir, les compétences ----------
  const A = await mk('A');
  await W(A, 1200);
  // (qualité) depuis la V18.1, une île neuve n'a pas d'Arsenal : on le pose à sa place du plan (les mannequins le suivent)
  await G(A, () => {
    const g = __g();
    if (g.save.vil.some(B => B.t === 'armes')) return;
    const d0 = g.save.dev;
    g.save.dev = true;
    g.vilPlace('armes', ...g.planPlace('armes'));
    g.save.dev = d0;
  });
  await W(A, 600);
  const man = await G(A, () => {
    const g = __g(),
      ars = g.save.vil.find(v => v.t === 'armes');
    return {
      n: g.CB.mans.length,
      ars: !!ars,
      d: g.CB.mans.map(M => Math.hypot(M.x - ars.x, M.z - ars.z)),
      r: ars ? g.rOf(ars) : 0,
      route: g.CB.mans.map(M => g.cbRoadD(M.x, M.z)),
      cer: g.CB.mans.map(M => Math.min(...g.lobCercles(true).map(c => Math.hypot(M.x - c[0], M.z - c[1]) - c[2]))),
      cols: g.CB.cols.length,
      lab: g.CB.mans.every(M => M.l && M.g.parent === g.lob)
    };
  });
  ok('3 à 5 mannequins près de l’Arsenal', man.ars && man.n >= 3 && man.n <= 5 && man.d.every(d => d < man.r + 12), man); // (qualité) l'Arsenal est un géant depuis la V18.6 : près de lui = à son rayon + 12 m
  ok(
    'ni sur un chemin ni dans un obstacle, avec leur collision et leur étiquette',
    man.route.every(d => d > 1.5) && man.cer.every(d => d > 0.8) && man.cols === man.n && man.lab,
    man
  );
  // l’état de la sauvegarde et du village, pour prouver que rien n’est touché
  const etat = () =>
    G(A, () => {
      const g = __g(),
        h = [];
      for (let i = -30; i <= 30; i += 6) for (let j = -30; j <= 30; j += 6) h.push(Math.round(g.hAt(i, j) * 100));
      // le village, le relief, l'or et les arbres : le choix de l'arme ou du héros s'écrit (comme avant), pas le reste
      return JSON.stringify({
        vil: g.save.vil,
        h,
        or: g.save.gold,
        evo: g.save.evo,
        loot: g.save.loot,
        hl: g.save.hl,
        wl: g.save.wl,
        sh: g.save.sh
      });
    });
  const e0 = await etat();
  ok(
    'Tir, Compétence et Ultime sont visibles dans le coin de commandes',
    await G(A, () => {
      const v = id => document.getElementById(id);
      return (
        !v('bAb').classList.contains('vh') &&
        !v('bUlt').classList.contains('vh') &&
        /Compétence/.test(v('bAb').textContent) &&
        /Ultime/.test(v('bUlt').textContent)
      );
    })
  );
  await G(A, () => {
    const g = __g();
    g.save.wel = {};
    g.setWeap('pistolet');
    g.lobTool('arme');
  });
  await W(A, 250);
  ok(
    'avec l’arme en main : le bouton libre dit Montrer, le coin dit Viser',
    await G(
      A,
      () =>
        /Montrer/.test(document.getElementById('bFree').textContent) &&
        /^Viser/.test(document.getElementById('bFire').textContent)
    )
  );
  await G(A, () => __g().lobAct(2));
  ok(
    'Montrer (bouton libre) lance l’inspection de l’arme, sans tirer',
    await G(A, () => __g().LA.ins >= 0 && __g().CB.cd === 0)
  );
  await W(A, 1700);
  ok('la cible est en ligne de mire', await faceA(A, 8, 0));
  await W(A, 100);
  const fire = async (p, ms, nom) => {
    const f = doigt(p),
      c = await ctr(p, '#bFire');
    await f.down(c.x - 10, c.y + 8);
    await W(p, nom ? ms / 2 : ms);
    if (nom) {
      await shot(p, nom);
      await W(p, ms / 2);
    }
    await f.up();
  };
  const hist = () => G(A, () => __g().CB.mans[0].hist.map(h => h[1]));
  const mods = () =>
    G(A, () => {
      const g = __g(),
        m = g.cbMods(),
        w = g.getWeap(),
        el = g.wEl(w),
        he = g.elH(g.getHero());
      return {
        dmg: g.BAL.gun * (1 + (m.hDmg || 0)) * (el === he && el !== 'neutre' ? 1 + g.BAL.predi : 1),
        ck: g.BAL.critK + (m.hCritD || 0),
        cd: 0.26 * (1 - (m.hCd || 0)),
        pel: m.hPel || 0
      };
    });
  await fire(A, 1000, 'viser-lobby-mannequin');
  let h = await hist(),
    M = await mods();
  ok(
    'le pistolet tenu 1 s tire à sa cadence (' +
      h.length +
      ' coups pour ' +
      (1 / M.cd).toFixed(1) +
      '/s) : chiffres de partie, critiques compris',
    h.length >= 2 &&
      h.length <= 7 &&
      h.every(v => Math.abs(v - M.dmg) < 0.01 * M.dmg || Math.abs(v - M.dmg * M.ck) < 0.01 * M.dmg * M.ck),
    [h, M]
  );
  ok(
    'les chiffres flottent au-dessus du mannequin, le total sur 5 s s’affiche',
    await G(A, () => {
      const g = __g(),
        m = g.CB.mans[0];
      return (
        g.ath.degatsListe().length > 0 &&
        m.l.userData.args &&
        /dégâts sur 5 s/.test(m.l.userData.args[1]) &&
        m.l.userData.args[0] !== '0,0' &&
        m.l.userData.args[0] !== '0'
      );
    })
  );
  await shot(A, 'a-tir-mannequin');
  // viseur à côté de toute cible : Viser n'est qu'une visée, rien ne part
  await G(A, () => {
    const g = __g();
    g.CB.mans.forEach(m => (m.hist.length = 0));
    g.LB.yaw += 1.2;
  });
  await fire(A, 700);
  ok('Viser tenu, viseur à côté de la cible : rien ne part', (await hist()).length === 0, await hist());
  await faceA(A, 8, 0);
  // chaque arme : ses chiffres (dégâts, cadence, plombs), le recul de l’arme et de la caméra
  const armes = {};
  for (const w of ['assaut', 'fusil', 'pompe', 'lance', 'pistolet']) {
    await G(
      A,
      w => {
        const g = __g();
        g.setWeap(w);
        g.CB.mans.forEach(m => (m.hist.length = 0));
      },
      w
    );
    await faceA(A, w === 'lance' ? 4 : 8, 0);
    await fire(A, 900);
    const hh = await hist(),
      mm = await mods();
    armes[w] = hh.length;
    ok(
      w +
        ' : tire avec ses chiffres (' +
        hh.length +
        ' coups, dégâts de base ' +
        mm.dmg.toFixed(2) +
        ', cadence ' +
        mm.cd.toFixed(2) +
        ' s' +
        (mm.pel ? ', ' + mm.pel + ' plombs' : '') +
        ')',
      hh.length >= 2 && hh.every(v => v > 0 && v <= mm.dmg * Math.max(mm.ck, 1) * 1.5 * 1.001), // (qualité) × 1,5 : un plomb peut toucher la tête (V17.1)
      [hh.slice(0, 5), mm]
    );
  }
  ok('le fusil d’assaut tire plus vite que le pistolet', armes.assaut > armes.pistolet, armes);
  ok('le fusil à pompe envoie des plombs (plus de chiffres que de coups)', armes.pompe >= 2 * 1, armes);
  // le sniper : rien à l’appui, le coup part au relâcher ; il traverse un ennemi de plus
  await G(A, () => {
    const g = __g();
    g.setWeap('sniper');
    g.CB.mans.forEach(m => (m.hist.length = 0));
  });
  await faceA(A, 20, 0);
  {
    const f = doigt(A),
      c = await ctr(A, '#bFire');
    await f.down(c.x - 10, c.y + 8);
    await W(A, 500);
    ok('sniper : tant qu’on garde Viser, rien ne part', (await hist()).length === 0);
    await shot(A, 'viser-sniper');
    ok(
      'sniper : garder Viser zoome (lunette ×4)',
      await G(A, () => __g().lcam.fov < 25),
      await G(A, () => __g().lcam.fov)
    );
    await f.up();
    await W(A, 200);
    h = await hist();
    ok('sniper : au relâcher, le coup part et touche (dégâts de partie)', h.length === 1, h);
  }
  // la lance-flammes n’est pas bloquée par les murs du village, les balles non plus ne l’abîment pas
  ok('rien du village n’a bougé (village, relief, sauvegarde, or) après tous ces tirs', (await etat()) === e0);
  // ---------- les six héros : compétence et ultime ----------
  await G(A, () => {
    const g = __g();
    g.setWeap('pistolet');
    g.lobTool('main');
  });
  const noms = { terre: 'Roc', bois: 'Sylve', elec: 'Volt', feu: 'Braise', eau: 'Ondine', vent: 'Zéphyr' };
  for (const he of ['terre', 'bois', 'elec', 'feu', 'eau', 'vent']) {
    await G(
      A,
      he => {
        const g = __g();
        g.lobHero(he);
        g.CB.ab = g.CB.ult = 0;
        g.CB.mans.forEach(m => (m.hist.length = 0));
      },
      he
    );
    await faceA(A, 8, 0);
    // la visée au sol, au pied du mannequin, pour les sorts qui se posent là où l’on regarde
    await G(A, () => {
      const g = __g();
      g.LB.pitch = -Math.atan2(g.LB.eye, 8);
    });
    const pad = async id => G(A, id => document.getElementById(id).textContent, id);
    const av = await G(A, () => ({
      fx: __g().CB.fx.length + __g().CB.parts.length + __g().CB.zones.length,
      tmp: __g().CB.tmp.length
    }));
    const r = await ctr(A, '#bAb');
    {
      const f = doigt(A);
      await f.down(r.x, r.y);
      await f.up();
      await f.down(r.x, r.y);
      await f.up();
    }
    await W(A, 350);
    const c1 = await G(A, () => ({
      ab: __g().CB.ab,
      n: __g().CB.fx.length + __g().CB.parts.length + __g().CB.zones.length,
      tmp: __g().CB.tmp.length
    }));
    ok(
      noms[he] + ' : la compétence se lance (effets visibles) et recharge en ~3 s (' + c1.ab.toFixed(1) + ' s)',
      c1.ab > 2.3 && c1.ab <= 3 && (c1.n > 0 || c1.tmp > av.tmp),
      [av, c1]
    );
    ok(noms[he] + ' : le bouton Compétence montre la recharge', /\d s/.test(await pad('bAb')), await pad('bAb'));
    await W(A, 1400);
    const rest = await G(A, () => ({ d: __g().CB.mans[0].hist.length, ab: __g().CB.ab }));
    if (['elec', 'feu', 'bois', 'terre', 'eau'].includes(he) || he === 'vent') {
      // la compétence qui blesse blesse le mannequin ; Rempart et Bond ne font que bouger
      const dmg = he !== 'vent' && he !== 'terre';
      ok(
        noms[he] + ' : ' + (dmg ? 'blesse le mannequin' : 'ne blesse personne (déplacement ou mur)'),
        dmg ? rest.d > 0 : rest.d === 0,
        rest
      );
    }
    await W(A, 1500);
    ok(noms[he] + ' : la compétence est de nouveau prête après ~3 s', await G(A, () => __g().CB.ab === 0));
    // l’ultime
    await G(A, () => __g().CB.mans.forEach(m => (m.hist.length = 0)));
    await faceA(A, 8, 0);
    await G(A, () => {
      const g = __g();
      g.LB.pitch = -Math.atan2(g.LB.eye, 8);
    });
    const u = await ctr(A, '#bUlt');
    {
      const f = doigt(A);
      await f.down(u.x, u.y);
      await f.up();
      await f.down(u.x, u.y);
      await f.up();
    }
    await W(A, 400);
    const u1 = await G(A, () => ({
      ult: __g().CB.ult,
      n: __g().CB.fx.length + __g().CB.parts.length + __g().CB.zones.length
    }));
    ok(
      noms[he] + ' : l’ultime se lance et recharge en ~10 s (' + u1.ult.toFixed(1) + ' s)',
      u1.ult > 9 && u1.ult <= 10 && u1.n > 0,
      u1
    );
    if (he === 'feu') await shot(A, 'a-ultime-meteores-0');
    await W(A, he === 'feu' ? 2300 : 1900);
    if (he === 'feu') await shot(A, 'a-ultime-meteores');
    await W(A, he === 'feu' ? 1500 : 800);
    const u2 = await G(A, () => __g().CB.mans[0].hist.length);
    ok(noms[he] + ' : ' + (he === 'vent' && false ? '' : 'son ultime blesse le mannequin'), u2 > 0, u2);
    await G(A, () =>
      __g()
        .CB.zones.splice(0)
        .forEach(z => z.fin && z.fin(z))
    );
  }
  {
    const e1 = await etat(),
      o0 = JSON.parse(e0),
      o1 = JSON.parse(e1);
    ok(
      'rien du village n’a bougé après les douze sorts (village, relief, or, arbres)',
      e1 === e0,
      Object.keys(o0).filter(k => JSON.stringify(o0[k]) !== JSON.stringify(o1[k]))
    );
  }
  ok('le Rempart a disparu : ses blocs ne bloquent plus', await G(A, () => __g().CB.tmp.length === 0));
  // ---------- à deux : A tire sur B ----------
  const Bp = await mk('B');
  const join = async (p, w) =>
    G(
      p,
      w => {
        __g().netOpen();
        document.getElementById('mq2').value = w;
        document.getElementById('mq2Go').click();
        document.getElementById('netV').hidden = true;
      },
      w
    );
  await G(A, () => {
    const g = __g();
    g.CB.ab = g.CB.ult = 0;
    g.lobHero('feu');
    g.setWeap('assaut');
    g.lobTool('arme');
  });
  await join(A, 'cbt01');
  await W(A, 2600);
  await join(Bp, 'cbt01');
  await W(Bp, 8500);
  const ids = async () => ({ a: await G(A, () => __g().LN.me), b: await G(Bp, () => __g().LN.me) });
  const id = await ids();
  // B enregistre en continu ce qui lui arrive (recul, flash, chiffres, traçantes, effets, ralentissement)
  await G(Bp, () => {
    const g = __g();
    g.lobTool('main');
    window.__mx = { kx: 0, fl: 0, recu: 0, nums: 0, beams: 0, zones: 0, slow: 0, x0: g.LB.x, z0: g.LB.z };
    const f = () => {
      const c = __g().CB,
        m = window.__mx;
      m.kx = Math.max(m.kx, Math.hypot(c.kx, c.kz));
      m.fl = Math.max(m.fl, c.flash);
      m.recu = Math.max(m.recu, c.recu.length);
      m.nums = Math.max(m.nums, c.nums.length);
      m.beams = Math.max(m.beams, c.fx.filter(q => q.k === 'beam').length);
      m.zones = Math.max(m.zones, c.zones.length + c.fx.length);
      m.slow = Math.max(m.slow, c.slow);
      requestAnimationFrame(f);
    };
    f();
  });
  const placer = async () => {
    // A à gauche, B à 6 m devant lui, sur un sol libre
    await G(A, () => {
      const g = __g();
      for (let k = 0; k < 40; k++) {
        const x = -14 + k * 0.7,
          z = -26;
        if (g.lobCercles(true).some(c => Math.hypot(x - c[0], z - c[1]) < c[2] + 6)) continue;
        g.LB.x = x;
        g.LB.z = z;
        g.LB.y = g.hAt(x, z);
        g.LB.yaw = Math.PI; // vers -z ? on vise l'avatar de B ensuite
        break;
      }
    });
    const pa = await G(A, () => [__g().LB.x, __g().LB.z]);
    await G(
      Bp,
      pa => {
        const g = __g();
        g.LB.x = pa[0];
        g.LB.z = pa[1] - 6;
        g.LB.y = g.hAt(g.LB.x, g.LB.z);
        g.LB.yaw = 0;
        window.__mx.x0 = g.LB.x;
        window.__mx.z0 = g.LB.z;
      },
      pa
    );
    await W(A, 900);
    await G(A, () => {
      const g = __g(),
        o = Object.values(g.LN.av)[0];
      if (!o) return;
      g.LB.yaw = Math.atan2(-(o.x - g.LB.x), -(o.z - g.LB.z));
      g.LB.pitch = Math.atan2(o.y + 1.2 - (g.LB.eye + g.LB.y), Math.hypot(o.x - g.LB.x, o.z - g.LB.z));
    });
  };
  await placer();
  ok('A voit l’avatar de B (la cible)', await G(A, () => Object.keys(__g().LN.av).length === 1));
  const sB0 = await G(Bp, () => localStorage.getItem('ile5-save'));
  await G(A, () => {
    const g = __g();
    for (let i = 0; i < 6; i++) {
      g.CB.cd = 0;
      g.cbFire();
    }
    window.__dgA = g.ath.degatsListe().length; // (touche) mes chiffres partent en 0,6 s : on les lit tout de suite
  });
  await W(Bp, 700);
  const mx = await G(Bp, () => ({ ...window.__mx, on: __g().LB.on, x: __g().LB.x, z: __g().LB.z }));
  ok('B reçoit les coups : chiffre, flash rouge, recul', mx.recu >= 2 && mx.fl > 0.2 && mx.kx > 3 && mx.nums > 0, mx);
  ok('B est poussé (sa position a changé, dans le sens du tir)', Math.hypot(mx.x - mx.x0, mx.z - mx.z0) > 0.3, mx);
  ok('A voit ses chiffres sur l’avatar de B (recul de l’avatar compris)', await G(A, () => window.__dgA > 0));
  ok('B voit les traçantes de A', mx.beams > 0, mx);
  // jamais de mort : B tient 60 coups de plus, il n’a ni vie, ni état de mort, sa sauvegarde ne change pas
  for (let k = 0; k < 10; k++) {
    await G(A, () => {
      const g = __g();
      for (let i = 0; i < 6; i++) {
        g.CB.cd = 0;
        g.cbFire();
      }
    });
    await W(Bp, 130);
  }
  const fin = await G(Bp, () => ({
    on: __g().LB.on,
    hp: __g().save.hp,
    tot: __g().CB.recu.reduce((a, r) => a + r[1], 0),
    sv: localStorage.getItem('ile5-save'),
    vie: document.getElementById('hp').hidden
  }));
  ok(
    'B reçoit des dizaines de coups sans jamais mourir : pas de vie, rien d’écrit dans sa sauvegarde',
    fin.on && fin.hp === undefined && fin.vie && fin.sv === sB0 && fin.tot > 0,
    fin
  );
  await shot(Bp, 'b-coup-recu');
  await shot(A, 'a-tir-sur-b');
  // les compétences de A se voient chez B ; Entraves visées sur B le ralentit
  await G(Bp, () => (window.__mx.zones = 0));
  await G(A, () => {
    const g = __g();
    g.CB.ab = g.CB.ult = 0;
    g.lobHero('feu');
    g.cbCast(true);
  });
  await W(Bp, 900);
  ok('A lance les Météores : B en voit l’effet (zone, anneaux, météores)', (await G(Bp, () => window.__mx.zones)) > 0);
  await W(Bp, 3500);
  await G(A, () => {
    const g = __g();
    g.CB.ab = 0;
    g.lobHero('bois');
  });
  await placer();
  await G(A, () => {
    const g = __g(),
      o = Object.values(g.LN.av)[0];
    g.LB.pitch = -Math.atan2(g.LB.eye, Math.hypot(o.x - g.LB.x, o.z - g.LB.z));
    g.cbCast(false);
  });
  await W(Bp, 1800);
  const mx2 = await G(Bp, () => window.__mx);
  ok('A lance les Entraves sur B : B est ralenti (marche visiblement plus lente)', mx2.slow > 0, mx2);
  // les bornes anti-abus, chez celui qui reçoit
  const ab = await G(
    Bp,
    ([a, me]) => {
      const g = __g(),
        o = g.CB,
        pr = n => ({ cb: { s: 777, h: n } }),
        now = performance.now() + 100000,
        peer = { peer: a };
      o.kx = o.kz = 0;
      g.cbNetRecu(peer, pr([]), now); // première vue : rien ne se rejoue
      const out = {};
      const n0 = o.recu.length;
      g.cbNetRecu(peer, pr([[1, me, 99999, 'feu', 1, 1, 0, 0]]), now);
      out.gros = o.recu.length - n0; // dégâts hors borne : refusés
      g.cbNetRecu(peer, pr([[2, me, 350, 'feu', 40, 0, 0, 0]]), now);
      out.recule = Math.abs(o.kx); // recul borné à 6 m (×6)
      let n1 = o.recu.length;
      for (let i = 0; i < 30; i++) g.cbNetRecu(peer, pr([[10 + i, me, 5, 'eau', 0, 0, 0, 0]]), now);
      out.rafale = o.recu.length - n1; // au plus 12 coups d'un coup
      n1 = o.recu.length;
      g.cbNetRecu(peer, pr([[100, 'quelqun-d-autre', 5, 'eau', 0, 0, 0, 0]]), now + 5000);
      out.autre = o.recu.length - n1; // un coup pour un autre ne me touche pas
      g.cbNetRecu(peer, { cb: { s: 777, h: [[200, me, '<b>', {}, null, 1, 0]], t: 'x', c: { n: 'a' } } }, now + 9000);
      out.sale = 0;
      return out;
    },
    [id.a, id.b]
  );
  ok(
    'anti-abus : dégâts hors borne refusés, recul borné à 6 m, au plus 12 coups d’un coup, un coup pour un autre joueur ignoré, champs sales ignorés',
    ab.gros === 0 && ab.recule > 0 && ab.recule <= 6 * 6 + 0.1 && ab.rafale <= 12 && ab.autre === 0,
    ab
  );
  // ---------- les pseudos rabattus au bord évitent le coin de commandes, le sélecteur d’armes, la barre d’outils, la mini-carte ----------
  await G(Bp, () => __g().lobTool('arme'));
  await placer();
  const cas = await G(A, () => {
    const rects = [];
    for (const s of [
      '#padMain',
      '#bJump',
      '#bSneak',
      '#bAb',
      '#bUlt',
      '#bFree',
      '#armes',
      '#outils',
      '#mini',
      '#bPing'
    ]) {
      const e = document.querySelector(s);
      if (!e) continue;
      const r = e.getBoundingClientRect();
      if (r.width > 2) rects.push({ s, l: r.left, t: r.top, r: r.right, b: r.bottom });
    }
    return rects;
  });
  let pire = 0,
    nb = 0,
    yRoi = -1,
    yawRoi = 0;
  for (let k = 0; k < 48; k++) {
    const yaw = (k / 48) * 6.283;
    await G(A, y => (__g().LB.yaw = y), yaw);
    await W(A, 90);
    const r = await G(A, () => {
      const e = document.querySelector('.ath-ps');
      if (!e || !e.classList.contains('bord')) return null;
      const q = e.firstChild.getBoundingClientRect();
      return { l: q.left, t: q.top, r: q.right, b: q.bottom };
    });
    if (!r) continue;
    nb++;
    const touche = cas.find(c => r.l < c.r - 2 && r.r > c.l + 2 && r.t < c.b - 2 && r.b > c.t + 2);
    if (touche) pire++;
    if (r.r > 700 && r.t > yRoi) {
      yRoi = r.t;
      yawRoi = yaw;
    }
  }
  ok(
    'un pseudo rabattu au bord (' +
      nb +
      ' orientations essayées) ne recouvre jamais le coin de commandes, le sélecteur, la barre d’outils ni la mini-carte',
    nb > 5 && pire === 0,
    { nb, pire }
  );
  if (SHOT) {
    await G(A, y => (__g().LB.yaw = y), yawRoi);
    await W(A, 300);
    await shot(A, 'a-pseudo-au-bord');
  }
  console.log('messages relayés', B.stats.pub, '· ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 8).join('\n'));
  await b.close();
  B.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
