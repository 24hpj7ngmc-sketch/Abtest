// test du retour de touche au lobby (touche, V17.1) : le X du viseur, les chiffres au-dessus du mannequin ou du pote, la tête (× 1,5, × 2 au sniper, pas de tête hors tir), les plombs en un seul chiffre, le critique « ! », le son coupé.
// Au lobby il n'y a ni coup qui tue ni élément fort (voir NOTES.md) : le test le vérifie (aucun X rouge, aucun chiffre jaune).
// usage : ./mktest.sh puis node tests/runtouche.js   (SHOT=1 : construit/test3d.html et captures dans atelier/shots/touche-*.png)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const SHOT = !!process.env.SHOT,
  PAGE = SHOT ? 'construit/test3d.html' : 'construit/test.html',
  OUT = process.env.OUT || path.resolve('shots') + '/';
(async () => {
  const b = await chromium.launch(
    SHOT
      ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }
      : {}
  );
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  if (SHOT) fs.mkdirSync(OUT, { recursive: true });
  const ctx = await b.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: SHOT ? 2 : 1,
    hasTouch: true,
    isMobile: true
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 300)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 300));
  });
  await p.addInitScript(() => {
    localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
    window.__nohv = window.__noguide = true;
    window.__autoPanel = false;
    // les oscillateurs créés (le son de touche en fait 1, ou 2 pour le coup qui tue)
    window.__osc = 0;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      const f = AC.prototype.createOscillator;
      AC.prototype.createOscillator = function () {
        window.__osc++;
        return f.call(this);
      };
    }
  });
  await p.goto('file://' + path.resolve(PAGE));
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  await W(SHOT ? 3000 : 1500);
  // (qualité) depuis la V18.1, une île neuve n'a pas d'Arsenal : on le pose à sa place du plan (les mannequins le suivent)
  await G(() => {
    const g = __g();
    if (g.save.vil.some(B => B.t === 'armes')) return;
    const d0 = g.save.dev;
    g.save.dev = true;
    g.vilPlace('armes', ...g.planPlace('armes'));
    g.save.dev = d0;
  });
  await W(600);
  const shot = async n => {
    if (!SHOT) return;
    // (le X est déjà éteint quand la lecture est finie : on le rallume tel qu'il était, sans toucher aux compteurs du test)
    await G(() => {
      const t = window.__tc.length ? window.__tc[window.__tc.length - 1] : {};
      document.querySelector('.ath-touche').classList.toggle('tue', !!t.tue);
      const n = window.__tc.length;
      __g().ath.touche(t);
      window.__tc.length = n;
    });
    // l'éclair du X dure 0,15 s : on fige les animations à 40 ms pour la capture
    await G(() =>
      document.getAnimations().forEach(a => {
        a.pause();
        a.currentTime = 40;
      })
    );
    await p.screenshot({ path: OUT + n + '.png' });
    await G(() =>
      document.getAnimations().forEach(a => (a.effect.getTiming().iterations === 1 ? a.finish() : a.play()))
    ); // rend la main aux chiffres (ils se défont à la fin de l'animation)
  };
  // espionne ath.touche (ce que le lobby demande au module) ; ne change rien à son effet
  await G(() => {
    const g = __g(),
      orig = g.ath.touche;
    window.__tc = [];
    g.ath.touche = o => {
      window.__tc.push(o);
      return orig(o);
    };
  });
  // me place à d mètres du mannequin 0, face à lui ; vise à la hauteur y (au-dessus des pieds)
  const vise = (d, y) =>
    G(
      ([d, y]) => {
        const g = __g(),
          t = g.cbTargets()[0];
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * 6.283,
            x = t.x + Math.cos(a) * d,
            z = t.z + Math.sin(a) * d;
          g.LB.x = x;
          g.LB.z = z;
          g.LB.y = g.hAt(x, z);
          g.LB.yaw = Math.atan2(-(t.x - x), -(t.z - z));
          const e = [x, g.LB.eye + g.LB.y, z],
            r = g.cbRay(e, [-Math.sin(g.LB.yaw), 0, -Math.cos(g.LB.yaw)], d + 3, [t]);
          g.LB.pitch = 0;
          if (r.hits.length && r.hits[0].g === t) {
            g.LB.pitch = Math.atan2(t.y + y - e[1], d);
            return true;
          }
        }
        return false;
      },
      [d, y]
    );
  const nettoie = async () => {
    await W(750); // les chiffres en vie partent en 0,6 s ; la même cible à moins de 0,25 s s’additionne
    for (let k = 0; k < 40 && (await G(() => __g().ath.degatsListe().length)); k++) await W(100); // (rendu lent des captures : on attend qu'ils soient partis)
    await G(() => {
      __g().CB.cd = 0;
      __g().CB.mans.forEach(m => (m.hist.length = 0));
      window.__tc.length = 0;
      window.__osc = 0;
    });
  };
  // un coup, puis ce qu'on lit : les chiffres de ath, les appels à ath.touche, ce que le mannequin a pris
  const lit = () =>
    G(() => {
      const g = __g(),
        el = document.querySelector('.ath-touche'),
        M = g.CB.mans[0];
      return {
        dg: g.ath.degatsListe(),
        tc: window.__tc.slice(),
        hist: M.hist.map(h => h[1]),
        xTue: el.classList.contains('tue'),
        osc: window.__osc,
        coul: [...document.querySelectorAll('.ath-dg')].filter(e => e.style.opacity === '1').map(e => e.style.color)
      };
    });
  // tire jusqu'à ce que le tir sorte sans critique (les critiques sont au hasard) ; rend la lecture
  const tire = async (arme, y, d, relache) => {
    for (let k = 0; k < 14; k++) {
      await nettoie();
      await G(a => {
        const g = __g();
        g.setWeap(a);
        g.lobTool('arme');
      }, arme);
      await vise(d || 8, y);
      await G(r => __g().cbFire(r), !!relache);
      const r = await lit();
      if (!r.dg.some(q => q.crit)) return r;
    }
    return null;
  };
  await G(() => {
    const g = __g();
    g.save.wel = {};
    g.CB.ab = g.CB.ult = 0;
  });
  ok(
    'le mannequin a une zone de tête (CBMAN.tete) sous son sommet',
    await G(() => __g().CBMAN.tete > 1 && __g().CBMAN.tete < __g().CBMAN.h)
  );

  // ---------- un coup normal : X blanc, chiffre blanc ----------
  const n1 = await tire('pistolet', 1.1);
  ok(
    'mannequin touché au torse : un chiffre blanc, sans « ! »',
    n1 && n1.dg.length === 1 && n1.dg[0].sorte === 'normal' && !n1.dg[0].crit,
    n1
  );
  ok(
    'un seul appel à ath.touche, sans tête ni critique ni tue (X blanc)',
    n1 && n1.tc.length === 1 && !n1.tc[0].tue && !n1.tc[0].tete && !n1.tc[0].crit && !n1.xTue,
    n1 && n1.tc
  );
  ok(
    'le chiffre vaut le coup pris par le mannequin',
    n1 && n1.hist.length === 1 && n1.dg[0].n === Math.round(n1.hist[0]),
    n1
  );
  const base = n1 ? n1.hist[0] : 0;
  // le chiffre est à l'écran, au-dessus de la tête du mannequin
  const pos = await G(() => {
    const g = __g(),
      T = g.ath.taille(),
      M = g.CB.mans[0],
      e = [...document.querySelectorAll('.ath-dg')].find(q => q.style.opacity === '1'),
      pied = g.lobProj(M.x, M.y, M.z, T.w, T.h);
    return e ? { x: parseFloat(e.style.left), y: parseFloat(e.style.top), pied, T } : null;
  });
  ok(
    'le chiffre est dans l’écran, au-dessus du pied du mannequin',
    pos && pos.x > 0 && pos.x < pos.T.w && pos.y > 0 && pos.y < pos.pied.sy,
    pos
  );
  await shot('touche-normal');

  // ---------- la tête : × 1,5 (× 2 au sniper), orange ----------
  const t1 = await tire('pistolet', 1.7);
  ok(
    'tir dans la tête : chiffre orange (sorte tete)',
    t1 && t1.dg.length === 1 && t1.dg[0].sorte === 'tete' && !t1.dg[0].crit,
    t1
  );
  ok(
    '× 1,5 : le coup à la tête vaut 1,5 fois le coup au torse',
    t1 && base && Math.abs(t1.hist[0] / base - 1.5) < 0.01,
    [t1 && t1.hist, base]
  );
  ok(
    'ath.touche est prévenu : tete = vrai (le X reste blanc)',
    t1 && t1.tc.length === 1 && t1.tc[0].tete === true && !t1.xTue,
    t1 && t1.tc
  );
  ok(
    'la couleur du chiffre est l’orange de la tête',
    t1 && /255, 154, 46|#ff9a2e/i.test(t1.coul.join()),
    t1 && t1.coul
  );
  await shot('touche-tete');
  const s0 = await tire('sniper', 1.1, 20, true);
  const s1 = await tire('sniper', 1.7, 20, true);
  ok('sniper : la tête vaut × 2 (contre le torse)', s0 && s1 && Math.abs(s1.hist[0] / s0.hist[0] - 2) < 0.01, [
    s0 && s0.hist,
    s1 && s1.hist
  ]);
  ok('sniper : chiffre orange, une touche', s1 && s1.dg[0].sorte === 'tete' && s1.tc.length === 1 && s1.tc[0].tete, s1);
  // les pieds : pas de tête
  const pd = await tire('pistolet', 0.3);
  ok('tir aux jambes : normal', pd && pd.dg[0].sorte === 'normal' && pd.hist[0] === base, pd);

  // ---------- la mêlée n'a pas de tête : un coup de zone ou de trait (compétences, ultimes) n'en a jamais ----------
  await nettoie();
  const zone = await G(() => {
    const g = __g(),
      M = g.CB.mans[0];
    window.__tc.length = 0;
    const n = g.cbAoe(M.x, M.z, 3, 20, 'feu', {});
    return { n, tc: window.__tc.slice(), dg: g.ath.degatsListe(), tcSeul: window.__tc.length };
  });
  ok(
    'compétence de zone : jamais de tête, un seul X pour toutes les cibles, un chiffre par cible',
    zone.tc.length === 1 && !zone.tc[0].tete && zone.dg.length === zone.n && zone.dg.every(q => q.sorte === 'normal'),
    zone
  );

  // ---------- critique : « ! », la couleur du coup ----------
  await nettoie();
  const cr = await G(() => {
    const g = __g(),
      c = g.cbTargets()[0];
    g.cbHurt(c, 40, 'feu', { crit: true });
    return { dg: g.ath.degatsListe(), tc: window.__tc.slice() };
  });
  ok(
    'critique normal : « 40! », blanc, touche({ crit })',
    cr.dg.length === 1 &&
      cr.dg[0].texte === '40!' &&
      cr.dg[0].sorte === 'normal' &&
      cr.dg[0].crit &&
      cr.tc[0].crit === true,
    cr
  );
  await nettoie();
  const ct = await G(() => {
    const g = __g(),
      c = g.cbTargets()[0];
    g.cbHurt(c, 60, 'feu', { crit: true, tete: true });
    return { dg: g.ath.degatsListe(), tc: window.__tc.slice() };
  });
  ok(
    'critique à la tête : orange, « ! »',
    ct.dg[0].sorte === 'tete' && ct.dg[0].texte === '60!' && ct.tc[0].tete && ct.tc[0].crit,
    ct
  );

  // ---------- les plombs de la pompe : un seul chiffre, un seul X ----------
  let pm = null;
  for (let k = 0; k < 8 && !(pm && pm.hist.length > 1); k++) {
    await nettoie();
    await G(() => {
      __g().setWeap('pompe');
      __g().lobTool('arme');
    });
    await vise(3, 1.1);
    await G(() => __g().cbFire());
    pm = await lit();
  }
  ok('pompe : plusieurs plombs ont touché', pm && pm.hist.length > 1, pm && pm.hist);
  ok('pompe : un seul chiffre (qui additionne les plombs)', pm && pm.dg.length === 1, pm && pm.dg);
  ok(
    'pompe : la somme affichée = la somme prise par le mannequin',
    pm && Math.abs(pm.dg[0].n - Math.round(pm.hist.reduce((a, v) => a + v, 0))) <= 1,
    pm && [pm.dg, pm.hist]
  );
  ok('pompe : un seul appel à ath.touche pour le tir', pm && pm.tc.length === 1, pm && pm.tc);

  // ---------- pas de coup qui tue, pas de jaune au lobby ----------
  await nettoie();
  const mort = await G(() => {
    const g = __g(),
      c = g.cbTargets()[0];
    for (let i = 0; i < 80; i++) g.cbHurt(c, 500, 'feu', {});
    return {
      tue: window.__tc.some(q => q.tue),
      fort: window.__tc.some(q => q.fort),
      tombe: !g.CB.mans[0] || !g.CB.mans[0].g.parent,
      sorte: g.ath.degatsListe().map(q => q.sorte)
    };
  });
  ok(
    '80 gros coups : le mannequin ne tombe pas, jamais de tue ni de fort (rien à régler : il n’a ni vie ni élément)',
    !mort.tue && !mort.fort && !mort.tombe && mort.sorte.every(s => s === 'normal'),
    mort
  );

  // ---------- le son ----------
  await nettoie();
  await G(() => {
    __g().save.snd = true;
    __g().cbHurt(__g().cbTargets()[0], 10, 'feu', {});
  });
  await W(80);
  const sonOui = await G(() => window.__osc);
  await nettoie();
  await G(() => {
    __g().save.snd = false;
    __g().cbHurt(__g().cbTargets()[0], 10, 'feu', {});
  });
  await W(80);
  const sonNon = await G(() => window.__osc);
  ok('son allumé : le clic de touche part (1 oscillateur)', sonOui === 1, sonOui);
  ok(
    'son coupé (réglage Son) : aucun son de touche, mais le X et le chiffre restent',
    sonNon === 0 && (await G(() => window.__tc.length === 1 && __g().ath.degatsListe().length > 0)),
    sonNon
  );
  await G(() => (__g().save.snd = true));

  // ---------- un pote (le faux coéquipier du menu DEV) ----------
  await G(() => {
    __g().save.dev = true;
    __g().save.devOng = 'tq'; // (V25.5) l'onglet Technique
    __g().ldevDraw();
    document.getElementById('lDevP').hidden = false;
    document.querySelector('#lDevP [data-a=faux]').click();
  });
  await W(1500);
  await nettoie();
  const pote = await G(() => {
    const g = __g(),
      c = g.cbTargets().find(t => t.id === 'faux');
    if (!c) return { cible: false };
    const n0 = g.CB.ht.length;
    g.cbHurt(c, 30, 'feu', { crit: false });
    const a = { tc: window.__tc.slice(), dg: g.ath.degatsListe() };
    return { cible: true, publie: g.CB.ht.length - n0, a };
  });
  ok(
    'pote touché : un chiffre blanc et un X, rien de publié pour le faux coéquipier',
    pote.cible &&
      pote.a.dg.length === 1 &&
      pote.a.dg[0].sorte === 'normal' &&
      pote.a.tc.length === 1 &&
      pote.publie === 0,
    pote
  );
  const tetePote = await G(() => {
    const g = __g(),
      c = g.cbTargets().find(t => t.id === 'faux'),
      o = [c.x - 5, c.y + 1.7, c.z],
      d = [1, 0, 0],
      h = { g: c, t: 4.45 },
      bas = [c.x - 5, c.y + 1.0, c.z];
    return { tete: g.cbTete(o, d, h), torse: g.cbTete(bas, d, h), haut: g.cbTete([c.x - 5, c.y + 2.5, c.z], d, h) };
  });
  ok(
    'avatar d’un pote : la tête est en haut (y ≥ 1,5 m), pas au torse, pas au-dessus de lui',
    tetePote.tete && !tetePote.torse && !tetePote.haut,
    tetePote
  );
  await nettoie();
  const poteT = await G(() => {
    const g = __g(),
      c = g.cbTargets().find(t => t.id === 'faux');
    g.cbHurt(c, 45, 'feu', { tete: true });
    return { dg: g.ath.degatsListe(), tc: window.__tc.slice() };
  });
  ok('pote touché à la tête : orange', poteT.dg[0].sorte === 'tete' && poteT.tc[0].tete, poteT);

  console.log(errs.length ? errs.join('\n') : 'aucune erreur de page');
  ok('aucune erreur de page', errs.length === 0, errs);
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
