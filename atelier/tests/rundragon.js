// test du dragon du ciel de l'île (V17.5 ; V17.6 : un colosse de 720 m, lobby/dragon.js) : il est là, son circuit est fermé et lisse, il fait le tour de l'île puis passe au-dessus du village sans rien toucher, sa place ne dépend
// que de l'heure, son corps suit sa trace ; on peut le toucher (le X, le chiffre, la tête), il n'a pas de vie, les zones au sol ne le touchent pas ; __nodragon le retire.
// usage : ./mktest.sh puis node tests/rundragon.js   (SHOT=1 : captures dans atelier/shots/dragon-*.png)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const SHOT = !!process.env.SHOT,
  OUT = process.env.OUT || path.resolve('shots') + '/';
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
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
  await p.addInitScript(() => {
    localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
    window.__nohv = window.__noguide = true;
    window.__autoPanel = false;
    window.__nodragon = false; // les pages de test le coupent par défaut
    window.__drgT = 0;
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  await W(2500);
  await G(() => {
    const g = __g(),
      orig = g.ath.touche;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    window.__tc = [];
    g.ath.touche = o => {
      window.__tc.push(o);
      return orig(o);
    };
    g.save.wel = {};
    g.CB.ab = g.CB.ult = 0;
    g.drgTick();
  });

  // ---------- il est là ----------
  const la = await G(() => {
    const g = __g(),
      D = g.DRG;
    return {
      g: !!D.g,
      dansIle: !!D.g && D.g.parent === g.lob,
      visible: !!D.g && D.g.visible,
      pieces: D.g ? Object.keys(D.g.userData.nodes).length : 0,
      anneaux: D.g ? [1, 8, 16].every(k => !!D.g.userData.nodes['anneau' + k]) : false,
      ombre: D.g ? D.g.castShadow : null,
      err: window.__mdlErr || null
    };
  });
  ok(
    'le dragon est dans la scène de l’île, visible, avec sa chaîne de 16 anneaux',
    la.g && la.dansIle && la.visible && la.anneaux && la.pieces > 20 && !la.err,
    la
  );

  // ---------- son circuit ----------
  const c = await G(() => {
    const g = __g(),
      D = g.DRG,
      o = {
        n: D.n,
        per: D.per,
        ds: D.ds,
        sc: D.sc,
        ri: g.DRG.ri,
        cI: 1e9,
        cL: 1e9,
        rmax: 0,
        rmin: 1e9,
        vir: 0,
        saut: 0,
        ymin: 1e9,
        ymax: -1e9
      };
    for (let i = 0; i < D.n; i++) {
      const x = D.P[i * 3],
        y = D.P[i * 3 + 1],
        z = D.P[i * 3 + 2],
        j = ((i + 1) % D.n) * 3,
        r = Math.hypot(x, z),
        A = g.drgRep(i * D.ds),
        B = g.drgRep((i + 1) * D.ds);
      let d = Math.abs(B.la - A.la);
      if (d > Math.PI) d = 2 * Math.PI - d;
      o.vir = Math.max(o.vir, d / D.ds);
      o.saut = Math.max(o.saut, Math.hypot(D.P[j] - x, D.P[j + 1] - y, D.P[j + 2] - z));
      o.rmax = Math.max(o.rmax, r);
      o.rmin = Math.min(o.rmin, r);
      o.ymin = Math.min(o.ymin, y);
      o.ymax = Math.max(o.ymax, y);
      if (r < D.ri) o.cI = Math.min(o.cI, y - g.hAt(x, z));
      else o.cL = Math.min(o.cL, y);
    }
    o.long = 0.95 * D.sc * 16 + 2.2 * D.sc;
    return o;
  });
  ok(
    'le circuit est fermé, en points réguliers (pas de saut, même entre le dernier et le premier)',
    c.n > 300 && c.saut < c.ds * 1.3,
    c
  );
  ok('c’est un colosse : environ 700 m de long (20 fois les 36 m de la V17.5)', c.long > 650 && c.long < 760, c.long);
  ok('un tour dure entre 30 s et 70 s', c.per > 30 && c.per < 70, c.per);
  ok(
    'le grand tour passe au large de la plus grande île (à plus de 236 m du centre) et la boucle passe au-dessus du milieu',
    c.rmax > 250 && c.rmax < 340 && c.rmin < 6,
    [c.rmax, c.rmin]
  );
  ok(
    'au-dessus de l’île : jamais à moins de 88 m du sol (ses pattes pendent 58 m sous lui ; au-dessus des bâtiments, plus haut : voir plus bas)',
    c.cI >= 88,
    c.cI
  );
  ok('au large : jamais sous 65 m (la mer de nuages est à −34 m)', c.cL >= 65, c.cL);
  ok('il monte et il descend : plus de 100 m entre son point le plus bas et le plus haut', c.ymax - c.ymin > 100, c);
  ok('aucun virage serré : moins de 0,4 rad d’un anneau au suivant', c.vir * 0.95 * c.sc < 0.4, c.vir * 0.95 * c.sc);
  // (ménage du 09/12) les géants montent jusqu'à 83 m (le Hall des héros au niveau 6) : au-dessus de chaque bâtiment, ses pattes (58 m sous la trace) passent au-dessus du toit
  const hall = await G(() => {
    const g = __g();
    let h = 0;
    for (const k of Object.keys(g.CAT)) {
      const C = g.CAT[k];
      for (let l = 1; l <= 6; l++) {
        try {
          const pr = g.K.prep(g.MODELS[C.mdl || 'vil.' + k]({ lvl: l, l, niv: l }), k + l);
          h = Math.max(h, pr.max[1]);
        } catch (e) {}
      }
    }
    return h;
  }).catch(() => 0);
  ok('le plus haut bâtiment qui existe est lu (les géants : plus de 60 m)', hall > 60, hall);
  const toits = await G(h => {
    const g = __g(),
      D = g.DRG,
      T = g.drgToits(),
      // un géant de la plus grande hauteur posé au milieu : la trace au-dessus de lui
      bas = g.drgBas(0, 0, [[0, 0, 20, g.hAt(0, 0) + h]]) - (g.hAt(0, 0) + h);
    let pire = 1e9,
      n = 0;
    for (const q of T)
      for (let i = 0; i < D.n; i++) {
        const x = D.P[i * 3],
          y = D.P[i * 3 + 1],
          z = D.P[i * 3 + 2];
        if (Math.hypot(x - q[0], z - q[1]) < q[2]) {
          n++;
          pire = Math.min(pire, y - 58 - q[3]);
        }
      }
    return { toits: T.length, n, pire: n ? +pire.toFixed(1) : null, bas: +bas.toFixed(1) };
  }, hall);
  ok(
    'au-dessus du plus haut géant posé au milieu, la trace passe à plus de 58 m de son toit (ses pattes au-dessus)',
    toits.bas > 58,
    toits
  );
  ok(
    'au-dessus de chaque bâtiment de l’île, ses pattes passent au-dessus du toit (le lissage de la trace laisse 2 m au moins)',
    toits.toits > 0 && toits.n > 0 && toits.pire > 2,
    toits
  );

  // ---------- sa place ne dépend que de l'heure ----------
  const h = await G(() => {
    const g = __g(),
      D = g.DRG,
      lit = t => {
        window.__drgT = t;
        g.drgTick();
        return [D.g.position.x, D.g.position.y, D.g.position.z];
      },
      a = lit(1000),
      b = lit(1005),
      a2 = lit(1000),
      a3 = lit(1000 + D.per * 3);
    return {
      av: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      meme: Math.hypot(a2[0] - a[0], a2[1] - a[1], a2[2] - a[2]),
      tour: Math.hypot(a3[0] - a[0], a3[1] - a[1], a3[2] - a[2])
    };
  });
  ok('en 5 s il a avancé de 150 à 480 m (il file à 60 m/s à plat)', h.av > 150 && h.av < 480, h.av);
  ok('à la même heure il est au même endroit ; trois tours plus tard aussi', h.meme < 0.01 && h.tour < 3, h);

  // ---------- le corps suit la trace de la tête ----------
  const ecarts = async vague => {
    await G(v => {
      const g = __g();
      g.DRG.vagueT = g.DRG.vague;
      if (v !== null) g.DRG.vague = v;
      window.__drgT = 1012;
      g.drgTick();
    }, vague);
    await W(400); // une image : les matrices du monde sont à jour
    return G(() => {
      const g = __g(),
        D = g.DRG,
        l = 0.95 * D.sc,
        o = [];
      D.vague = D.vagueT;
      for (const k of [4, 8, 12, 16]) {
        const q = D.g.userData.nodes['anneau' + k],
          e = q.matrixWorld && q.matrixWorld.elements;
        if (!e) return null;
        const w = g.drgPt(D.s - (k - 1) * l); // le pivot de l'anneau k = la fin de l'anneau k − 1
        o.push(+Math.hypot(e[12] - w[0], e[13] - w[1], e[14] - w[2]).toFixed(2));
      }
      return o;
    });
  };
  const droit = await ecarts(0),
    ondule = await ecarts(null);
  if (droit && ondule) {
    ok(
      'sans ondulation, les anneaux 4, 8, 12 et 16 suivent la trace de la tête (à moins de 40 m, sur 720 m de long)',
      droit.every(d => d < 40),
      droit
    );
    ok(
      'avec son ondulation (adoucie), ils restent à moins de 90 m de la trace',
      ondule.every(d => d < 90),
      ondule
    );
  } else console.log('(matrices du monde non lues dans cette page : le suivi du corps n’est vu que sur les captures)');

  // ---------- on peut le toucher ----------
  // une place libre du village (hors des cercles des bâtiments : un tir qui traverse un bâtiment est arrêté), puis l'heure où son corps passe au plus près
  const dessous = await G(() => {
    const g = __g(),
      D = g.DRG,
      cer = g.lobCercles(true);
    let P = null;
    for (let r = 14; r < 26 && !P; r += 2)
      for (let a = 0; a < 6.28 && !P; a += 0.3) {
        const x = Math.sin(a) * r,
          z = Math.cos(a) * r;
        if (cer.every(c => Math.hypot(x - c[0], z - c[1]) > c[2] + 6)) P = [x, z];
      }
    P = P || [0, 20];
    g.LB.x = P[0];
    g.LB.z = P[1];
    g.LB.y = g.hAt(P[0], P[1]);
    // l'heure où le morceau du corps à « decal » mètres de la nuque passe au plus près du joueur
    window.__approche = decal => {
      let bt = 0,
        bd = 1e9;
      for (let t = 0; t < D.per; t += 0.1) {
        const q = g.drgPt(g.drgArc(t) + decal),
          d = Math.hypot(q[0] - g.LB.x, q[1] - g.LB.y, q[2] - g.LB.z);
        if (d < bd) {
          bd = d;
          bt = t;
        }
      }
      window.__drgT = bt;
      g.drgTick();
      return bd;
    };
    const bd = window.__approche(-7 * 0.95 * D.sc), // l'anneau 8 (la boule n° 4)
      bt = window.__drgT;
    g.setWeap('pistolet');
    g.lobTool('arme');
    const C = g.drgCibles();
    return { t: bt, d: bd, n: C.length, tete: C[0].tete > 0, sol: g.cbTargets().filter(q => q.k === 'dra').length };
  });
  await W(400); // une image : les cylindres se posent sur le corps tel qu'il est
  await G(() => __g().drgTick());
  ok('neuf boules de touche (la tête puis huit sur le corps)', dessous.n === 9 && dessous.tete, dessous);
  ok(
    'il n’est pas dans les cibles au sol (les zones et les passifs ne le touchent pas)',
    dessous.sol === 0,
    dessous.sol
  );
  // vise le cylindre i et tire ; rend ce qui s'est passé
  const tire = (i, arme) =>
    G(
      ([i, arme]) => {
        const g = __g(),
          D = g.DRG;
        if (arme) g.setWeap(arme);
        g.CB.cd = 0;
        window.__tc.length = 0;
        const C = g.drgCibles()[i],
          e = [g.LB.x, g.LB.eye + g.LB.y, g.LB.z],
          v = [C.x - e[0], C.y + C.h * 0.5 - e[1], C.z - e[2]],
          l = Math.hypot(v[0], v[1], v[2]),
          nb = D.nb;
        g.LB.yaw = Math.atan2(-v[0], -v[2]);
        g.LB.pitch = Math.asin(v[1] / l);
        g.cbFire(false);
        return { d: +l.toFixed(1), coups: D.nb - nb, tc: window.__tc.slice(), dg: g.ath.degatsListe() };
      },
      [i, arme]
    );
  const purge = async () => {
    await W(800);
    for (let k = 0; k < 40 && (await G(() => __g().ath.degatsListe().length)); k++) await W(100);
  };
  const t1 = await tire(4);
  ok(
    'un tir dans le corps, à ' +
      t1.d +
      ' m (les tirs portent à 153 m contre lui) : il est touché, un X (pas rouge), un chiffre',
    t1.coups >= 1 && t1.tc.length === 1 && !t1.tc[0].tue && !t1.tc[0].tete && t1.dg.length === 1 && t1.dg[0].n > 0,
    t1
  );
  if (SHOT) {
    await G(() =>
      document.getAnimations().forEach(a => {
        a.pause();
        a.currentTime = 40;
      })
    );
    await p.screenshot({ path: OUT + 'dragon-touche.png' });
    await G(() =>
      document.getAnimations().forEach(a => (a.effect.getTiming().iterations === 1 ? a.finish() : a.play()))
    );
  }
  await purge();
  await G(() => window.__approche(1.7 * __g().DRG.sc)); // la tête au plus près
  await W(400);
  await G(() => __g().drgTick());
  const t2 = await tire(0);
  ok(
    'un tir dans la tête, à ' + t2.d + ' m : compté comme un tir dans la tête (chiffre orange, plus fort)',
    t2.coups >= 1 &&
      t2.tc.length === 1 &&
      !!t2.tc[0].tete &&
      t2.dg.length === 1 &&
      t2.dg[0].sorte === 'tete' &&
      t2.dg[0].n > t1.dg[0].n,
    t2
  );
  await purge();
  // il n'a pas de vie : vingt coups, il est toujours là, et aucun X rouge
  const vie = await G(() => {
    const g = __g(),
      D = g.DRG;
    let tue = 0;
    for (let k = 0; k < 20; k++) {
      g.CB.cd = 0;
      window.__tc.length = 0;
      g.cbFire(false);
      tue += window.__tc.filter(q => q.tue).length;
    }
    g.drgTick();
    return { nb: D.nb, visible: D.g.visible, tue, cib: g.drgCibles().length, hp: 'hp' in D || 'vie' in D };
  });
  ok(
    'vingt coups de plus : toujours là, jamais de X rouge, pas de vie',
    vie.visible && vie.tue === 0 && vie.cib === 9 && !vie.hp,
    vie
  );
  await purge();
  // hors de portée (il est reparti au large) : rien
  const loin = await G(() => {
    const g = __g(),
      D = g.DRG;
    let bt = 0,
      bd = 0;
    for (let t = 0; t < D.per; t += 0.5) {
      const q = g.drgPt(g.drgArc(t)),
        d = Math.hypot(q[0] - g.LB.x, q[2] - g.LB.z);
      if (d > bd) {
        bd = d;
        bt = t;
      }
    }
    window.__drgT = bt;
    g.drgTick();
    return bd;
  });
  const t3 = await tire(4);
  ok(
    'au large (' + Math.round(loin) + ' m) : hors de portée, le tir ne le touche pas',
    t3.coups === 0 && t3.tc.length === 0,
    t3
  );

  // ---------- __nodragon le retire ----------
  const sans = await G(() => {
    const g = __g();
    window.__nodragon = true;
    g.drgTick();
    const r = { visible: g.DRG.g.visible, cib: g.drgCibles().length };
    window.__nodragon = false;
    g.drgTick();
    r.retour = g.DRG.g.visible && g.drgCibles().length === 9;
    return r;
  });
  ok(
    '__nodragon : plus de dragon ni de cible ; il revient quand on le remet',
    !sans.visible && sans.cib === 0 && sans.retour,
    sans
  );

  if (SHOT) {
    // trois vues depuis le village : sa tête au-dessus du milieu, au plus haut (le départ de la boucle), au plus bas (de l'autre côté de l'île)
    for (const [n, cherche] of [
      ['milieu', q => Math.hypot(q[0], q[2])],
      ['haut', q => -q[1]],
      ['large', q => q[1]]
    ]) {
      await G(src => {
        const g = __g(),
          D = g.DRG,
          f = eval(src);
        let bt = 0,
          bd = 1e9;
        for (let t = 0; t < D.per; t += 0.25) {
          const d = f(g.drgPt(g.drgArc(t)));
          if (d < bd) {
            bd = d;
            bt = t;
          }
        }
        window.__drgT = bt;
        g.drgTick();
        g.LB.x = 20;
        g.LB.z = 14;
        g.LB.y = g.hAt(20, 14);
        const c = g.drgPt(D.s - 3 * D.sc),
          v = [c[0] - g.LB.x, c[1] - g.LB.eye - g.LB.y, c[2] - g.LB.z],
          l = Math.hypot(v[0], v[1], v[2]);
        g.LB.yaw = Math.atan2(-v[0], -v[2]);
        g.LB.pitch = Math.asin(v[1] / l);
      }, cherche.toString());
      await W(500);
      await p.screenshot({ path: OUT + 'dragon-' + n + '.png' });
    }
  }
  for (const e of errs) console.log(e);
  console.log(bad || errs.length ? bad + ' raté(s), ' + errs.length + ' erreur(s)' : 'tout est bon');
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
