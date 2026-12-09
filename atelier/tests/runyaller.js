// « Y aller » (absence, V17.3, chantier Y) : le chemin qui évite les bâtiments et l'eau, recalculé quand on s'écarte, fini à l'arrivée ou avec ✕ ; les départs (la bulle de la grande carte,
// l'annonce d'une pastille, le petit bouton yaBouton, le Guide) ; la traînée au sol (un seul maillage, rien de recréé), le point doré des deux cartes ; le réglage « Y aller : non » (plus rien, gardé
// après rechargement : page neuve) ; la durée du calcul du chemin le plus long de l'île.
//   usage : ./mktest.sh puis node tests/runyaller.js   (≈ 1 min)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0,
    n = 0;
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    window.__noguide = true;
  });
  const ouvre = async c => {
    const p = await (c || ctx).newPage();
    p.on('pageerror', e => (console.log('ERREUR ' + e.message.slice(0, 220)), errs.push('ERREUR ' + e.message.slice(0, 220))));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    await p.goto('file://' + path.resolve('construit/test.html'));
    // (ménage du 09/12) machine chargée : on attend que la page soit prête (900 ms ne suffisaient pas toujours)
    await p.waitForFunction(() => typeof __g === 'function', null, { timeout: 30000 });
    await p.waitForTimeout(900);
    return p;
  };
  let p = await ouvre();
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ok = (nom, c, d) => {
      n++;
      if (!c) bad++;
      console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
    },
    tape = async sel => {
      const r = await G(s => {
        const e = document.querySelector(s);
        if (!e) return null;
        const q = e.getBoundingClientRect();
        return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
      }, sel);
      if (!r) return false;
      await p.touchscreen.tap(r.x, r.y);
      await W(200);
      return true;
    },
    // le texte de la pilule « En route… »
    annonces = () =>
      G(() =>
        [...document.querySelectorAll('.ath-alertes div')]
          .filter(e => !e.classList.contains('sort'))
          .map(e => ({ t: e.textContent, act: [...e.querySelectorAll('.ath-act')].map(a => a.textContent).join() }))
      ),
    etat = () =>
      G(() => {
        const g = __g(),
          Y = g.YA;
        return {
          on: Y.on,
          mode: Y.mode,
          n: Y.n,
          L: Y.L,
          nCalc: Y.nCalc,
          k: Y.k,
          d: Y.d,
          but: Y.but,
          art: Y.art,
          vis: !!Y.g && Y.g.grp.visible,
          pts: Y.pts ? [Y.pts[0], Y.pts[1], Y.pts[(Y.n - 1) * 2], Y.pts[(Y.n - 1) * 2 + 1]] : null
        };
      }),
    // se poser sur le chemin à la fraction f
    surChemin = f =>
      G(f => {
        const g = __g(),
          Y = g.YA,
          i = Math.min(Y.n - 1, Math.round((Y.n - 1) * f));
        g.LB.x = Y.pts[i * 2];
        g.LB.z = Y.pts[i * 2 + 1];
        g.LB.y = g.hAt(g.LB.x, g.LB.z);
      }, f),
    poser = (x, z) =>
      G(
        q => {
          const g = __g();
          g.LB.x = q[0];
          g.LB.z = q[1];
          g.LB.y = g.hAt(q[0], q[1]);
        },
        [x, z]
      ),
    // (qualité) un point de départ libre (sol sec, hors des bâtiments) à au moins dmin mètres de la porte du bâtiment t, avec un chemin possible : les géants d'aujourd'hui font que (0, 40) est tout près de leur porte
    depart = (t, dmin) =>
      G(
        q => {
          const g = __g(),
            T = g.yaCible({ t: q[0] }),
            R = g.getRI() - 14,
            C = [];
          for (let x = -R; x <= R; x += 8)
            for (let z = -R; z <= R; z += 8) {
              if (Math.hypot(x, z) > R || g.hAt(x, z) < 0.3) continue;
              if (g.save.vil.some(B => !g.CAT[B.t].pass && Math.hypot(x - B.x, z - B.z) < g.rOf(B) + 4)) continue;
              const d = Math.hypot(x - T.but[0], z - T.but[1]);
              if (d >= q[1]) C.push([d, x, z]);
            }
          C.sort((a, b) => a[0] - b[0]);
          for (const c of C.slice(0, 60)) if (g.yaTrace(c[1], c[2], T.but[0], T.but[1])) return [c[1], c[2]];
          return null;
        },
        [t, dmin]
      ),
    // le chemin en cours : aucun point dans le rayon d'un bâtiment, ni dans l'eau, ni hors de l'île
    valide = () =>
      G(() => {
        const g = __g(),
          Y = g.YA,
          bad = [];
        for (let i = 1; i < Y.n; i++) {
          const x = Y.pts[i * 2],
            z = Y.pts[i * 2 + 1];
          // la dernière marche, devant la porte (la porte est dans le rayon du bâtiment) : exemptée
          if (Math.hypot(x - Y.but[0], z - Y.but[1]) < 3.5) continue;
          for (const B of g.save.vil) {
            if (g.CAT[B.t].pass) continue;
            // (qualité) un géant où l'on entre : ses murs (cols) comptent, pas tout son disque (sa porte est dedans)
            const v = g.vilV.get(B.id),
              cols = g.CAT[B.t].fix && v && v.userData.cols;
            if (cols) {
              // (qualité) un cercle à 5 valeurs a une hauteur [y0, y1] : il ne bloque qu'un corps de 1,8 m qui le croise (comme dans lobby/boucle.js)
              const y = g.hAt(x, z);
              if (
                cols.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] && (o.length < 5 || (y < o[4] && y + 1.8 > o[3])))
              )
                bad.push(['mur', B.t, i]);
            } else if (Math.hypot(x - B.x, z - B.z) < g.rOf(B)) bad.push(['bat', B.t, i]);
          }
          if (g.hAt(x, z) < -0.7) bad.push(['eau', i]);
          if (Math.hypot(x, z) > g.getRI() - 1.6) bad.push(['bord', i]);
        }
        return { n: Y.n, bad: bad.slice(0, 5), nb: bad.length };
      });
  // ---- l'île d'exemple, avec la Taverne et la Mine
  await G(() => {
    const g = __g();
    g.vilDemo();
    // (qualité) les Carrières vides : leur annonce « à récupérer » ne se mêle pas à celles du guidage
    g.save.carr = Object.fromEntries(g.carrBats().map(B => [g.carrCle(B), Date.now()]));
    const d0 = g.save.dev;
    g.save.dev = true;
    for (const [t, i] of [
      ['taverne', 2],
      ['mine', 3]
    ])
      g.vilPlace(t, ...g.planPlace(t)); // (qualité) leur place du plan (géants) : les parcelles d'avant tombent dans les géants
    g.save.dev = d0;
    g.terraPlan();
    g.terrDraw();
    g.vilGround();
    g.save.dev = false;
    g.save.gold = 0;
    g.save.hv.t = Date.now();
    for (const k in g.HV) g.save.hv.s[k] = 0;
    g.save.q = [];
    if (g.sanctDate) g.save.coffre = { j: 1, d: g.sanctDate(), p: 1 }; // (fusion) le coffre du jour du Sanctuaire est déjà pris : pas d'annonce « Coffre du jour prêt »
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  // (qualité) le joueur part d'un point libre à ≥ 70 m de la porte de l'Arsenal (le point d'avant, (0, 40), est tout près de sa porte)
  const S0 = await depart('armes', 70);
  await poser(S0[0], S0[1]);
  await W(400);
  ok('réglage par défaut : oui ; rien en cours', (await G(() => __g().yaOn())) && !(await etat()).on);
  // ---- la grande carte : toucher un bâtiment → la bulle « Arsenal · niv. 2 · 85 m · Y ALLER › »
  await G(() => {
    __g().save.vil.find(B => B.t === 'armes').l = 2;
  });
  await tape('#mini');
  await W(500);
  const pos = t =>
    G(t => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === t),
        r = document.getElementById('mapC').getBoundingClientRect(),
        k = 104 / g.lobView();
      return { x: r.left + ((104 + B.x * k) / 208) * r.width, y: r.top + ((104 + B.z * k) / 208) * r.height };
    }, t);
  let q = await pos('armes');
  await p.touchscreen.tap(q.x, q.y);
  await W(300);
  let bu = await G(() => {
    const e = document.getElementById('yaBulle');
    if (!e || e.hidden) return null;
    const r = e.getBoundingClientRect();
    return {
      t: e.innerText.replace(/\s+/g, ' '),
      btn: e.querySelector('button').textContent,
      x: r.x,
      y: r.y,
      w: r.width
    };
  });
  ok(
    'toucher l’Arsenal sur la grande carte : la bulle « Arsenal · niv. 2 · N m » et le bouton doré « Y ALLER › »',
    !!bu &&
      /^Arsenal niv\. 2 · \d+ m Y ALLER ›$/.test(bu.t) &&
      bu.btn === 'Y ALLER ›' &&
      bu.x >= 0 &&
      bu.x + bu.w <= 844,
    bu
  );
  // toucher ailleurs la ferme
  // (qualité) un endroit de la carte sans bâtiment ni portail (ni la bulle), cherché sur la carte d'aujourd'hui
  const vide = await G(() => {
    const g = __g(),
      r = document.getElementById('mapC').getBoundingClientRect(),
      k = 104 / g.lobView(),
      bu = document.getElementById('yaBulle').getBoundingClientRect(),
      m = 24 / k; // la zone de touche d'un bâtiment (16 px de carte) plus une marge
    for (let R = g.getRI() * 0.5; R < g.getRI() - 20; R += 5)
      for (let a = 0; a < 6.28; a += 0.2) {
        const x = Math.cos(a) * R,
          z = Math.sin(a) * R;
        if (g.save.vil.some(B => g.CAT[B.t].act && Math.hypot(B.x - x, B.z - z) < m)) continue;
        if (g.LGAMES.some(G => Math.hypot(G.x - x, G.z - z) < m)) continue;
        const sx = r.left + ((104 + x * k) / 208) * r.width,
          sy = r.top + ((104 + z * k) / 208) * r.height;
        if (sx > bu.left - 10 && sx < bu.right + 10 && sy > bu.top - 10 && sy < bu.bottom + 10) continue;
        if (sx < r.left + 8 || sx > r.right - 8 || sy < r.top + 8 || sy > r.bottom - 8) continue;
        return { x: sx, y: sy, wx: x, wz: z };
      }
    return null;
  });
  await p.touchscreen.tap(vide.x, vide.y);
  await W(250);
  ok('toucher ailleurs (la ferme) ferme la bulle', await G(() => document.getElementById('yaBulle').hidden));
  await p.touchscreen.tap(q.x, q.y);
  await W(250);
  const bt = await G(() => {
    const r = document.querySelector('#yaBulle button').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await p.touchscreen.tap(bt.x, bt.y);
  await W(600);
  let e = await etat();
  // (qualité) d'autres annonces peuvent être là (une récolte de la Carrière) : on garde celle du guidage
  const lis = (await annonces()).filter(l => /En route/.test(l.t));
  ok(
    'Y ALLER › : la carte se ferme, le guidage part vers l’Arsenal (mode manuel, pas de téléportation)',
    e.on && e.mode === 'manuel' && (await G(() => document.getElementById('mapV').hidden)) && e.art === 'l’Arsenal',
    e
  );
  const lb0 = await G(() => [__g().LB.x, __g().LB.z]);
  ok('on n’est pas téléporté : le joueur est resté où il était', lb0[0] === S0[0] && lb0[1] === S0[1], [lb0, S0]);
  ok(
    'l’annonce « En route vers l’Arsenal · N m » avec ✕',
    lis.length === 1 && /^➜En route vers l’Arsenal · \d+ m✕$/.test(lis[0].t) && lis[0].act === '✕',
    lis
  );
  const d0 = +lis[0].t.match(/· (\d+) m/)[1];
  ok(
    'la distance de l’annonce est celle du chemin (≈ ' + Math.round(e.L) + ' m)',
    Math.abs(d0 - e.L) < 6 && d0 >= Math.round(Math.hypot(e.but[0] - S0[0], e.but[1] - S0[1])) - 2 && d0 >= 60,
    [d0, e.L, S0]
  );
  // ---- le chemin : évite les bâtiments, l'eau
  let v = await valide();
  ok(
    'le chemin évite les bâtiments, l’eau et le bord (aucun de ses ' + v.n + ' points dans un rayon)',
    v.nb === 0 && v.n > 10,
    v
  );
  const but = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'armes'),
      u = g.YA.but,
      pt = g.vilV.get(B.id).userData.porte,
      P = g.vilMonde(B, pt[0], pt[1]); // (qualité) la vraie porte du géant (repère local → monde), plus « le rayon »
    return { d: Math.hypot(u[0] - P[0], u[1] - P[1]), dc: Math.hypot(u[0] - B.x, u[1] - B.z), r: g.rOf(B) };
  });
  ok('le but est la porte du bâtiment (à son pied, pas au milieu)', but.d < 1.5 && but.dc > 3, but);
  // la traînée et les points : un seul maillage, un lot, jamais recréés
  const vis = await G(() => {
    const g = __g(),
      Y = g.YA,
      V = Y.g;
    let ecart = 0;
    const P = V.rub.geometry.getAttribute('position').array;
    for (let r = 0; r < 12; r++)
      ecart = Math.max(ecart, Math.abs(P[r * 6 + 1] - (g.hAt(P[r * 6], P[r * 6 + 2]) + 0.13)));
    window.__nEnf = g.lob.children.length;
    window.__gid = V.grp.id;
    return { vis: V.grp.visible, pts: V.dots.count, ecart, ruban: V.rub.isMesh, lot: V.dots.isInstancedMesh };
  });
  ok(
    'la traînée dorée (un maillage posé sur le relief, écart ' +
      vis.ecart.toFixed(3) +
      ' m) et des points qui avancent (' +
      vis.pts +
      ', un lot)',
    vis.vis && vis.pts > 3 && vis.ecart < 0.02 && vis.ruban && vis.lot,
    vis
  );
  // le point doré : mini-carte et grande carte (un pixel doré à côté du centre du point)
  const pix = (sel, taille) =>
    G(
      q => {
        const g = __g(),
          c = document.getElementById(q[0]),
          k = 104 / g.lobView(),
          u = g.YA.but,
          s = c.width / 208,
          r = q[1] ? 4.6 : 7.5,
          cx = c.getContext('2d'),
          o = [];
        for (let a = 0; a < 8; a++) {
          const x = Math.round((104 + u[0] * k + Math.cos(a * 0.785) * r * 0.62) * s),
            y = Math.round((104 + u[1] * k + Math.sin(a * 0.785) * r * 0.62) * s);
          o.push(Array.from(cx.getImageData(x, y, 1, 1).data));
        }
        return o;
      },
      [sel, taille]
    );
  await W(300);
  let px = await pix('mini', false);
  const dore = L => L.filter(c => c[0] > 235 && c[1] > 185 && c[1] < 225 && c[2] < 130 && c[3] > 200).length >= 3;
  ok('le point doré est sur la mini-carte (le rond doré autour du but)', dore(px), px);
  await tape('#mini');
  await W(400);
  // (qualité) sur la grande carte, la pastille ✓ de l'Arsenal (à 12 m de sa porte, 9 px) recouvre le point ; on vérifie le point doré sur un lieu sans bâtiment, puis on reprend le chemin de l'Arsenal
  await G(v => __g().yAller({ x: v[0], z: v[1], nom: 'le point' }), [vide.wx, vide.wz]);
  await tape('#mini'); // yAller ferme la carte : on la rouvre
  await W(400);
  px = await pix('mapC', true);
  ok('… et sur la grande carte (le rond doré autour du but, ici un point sans bâtiment)', dore(px), px);
  await G(() => __g().yAller({ t: 'armes' }));
  await G(() => {
    document.getElementById('mapV').hidden = true;
  });
  // ---- s'écarter → recalcul ; rester sur le chemin → pas de recalcul
  const c0 = (await etat()).nCalc;
  await surChemin(0.3);
  await W(700);
  let e2 = await etat();
  ok('sur le chemin : pas de recalcul (' + c0 + ' → ' + e2.nCalc + ')', e2.nCalc === c0 && e2.on, e2);
  const ln = (await annonces())[0];
  ok(
    'la distance baisse à mesure qu’on avance (' + d0 + ' → ' + (ln && ln.t.match(/· (\d+) m/)[1]) + ')',
    ln && +ln.t.match(/· (\d+) m/)[1] < d0 - 5,
    ln
  );
  const A = await G(() => {
    const g = __g(),
      Y = g.YA,
      i = Math.round((Y.n - 1) * 0.3);
    return [Y.pts[i * 2], Y.pts[i * 2 + 1]];
  });
  const libre = await G(A => {
    const g = __g();
    const offs = [];
    for (const r of [12, 16, 22]) for (let a = 0; a < 6.28; a += 0.4) offs.push([Math.cos(a) * r, Math.sin(a) * r]);
    for (const o of offs) {
      const x = A[0] + o[0],
        z = A[1] + o[1];
      // (qualité) assez loin de tout le chemin (sinon on reste « sur le chemin » et rien n'est recalculé)
      let dm = 1e9;
      for (let i = 0; i < g.YA.n; i++) dm = Math.min(dm, Math.hypot(x - g.YA.pts[i * 2], z - g.YA.pts[i * 2 + 1]));
      if (
        dm > 8 &&
        Math.hypot(x, z) < g.getRI() - 6 &&
        !g.save.vil.some(B => !g.CAT[B.t].pass && Math.hypot(x - B.x, z - B.z) < g.rOf(B) + 2)
      )
        return [x, z];
    }
    return null;
  }, A);
  await poser(libre[0], libre[1]); // 14 m de côté : bien au-delà de 4 m
  await W(900);
  e2 = await etat();
  const st = await G(() => [__g().LB.x, __g().LB.z]);
  ok(
    's’écarter de plus de 4 m : le chemin est recalculé, et repart de là où l’on est',
    e2.nCalc > c0 && Math.hypot(e2.pts[0] - st[0], e2.pts[1] - st[1]) < 1.5 && e2.on,
    [e2.nCalc, c0, e2.pts, st]
  );
  v = await valide();
  ok('le chemin recalculé évite aussi les bâtiments', v.nb === 0, v);
  // pas plus de quelques recalculs par seconde, même quand on reste loin du chemin
  const cr = (await etat()).nCalc;
  await G(() => {
    const g = __g();
    window.__tr = setInterval(() => {
      g.LB.x += 2; // on s'écarte à chaque image
      g.LB.z += 0;
    }, 16);
  });
  await W(1000);
  await G(() => clearInterval(window.__tr));
  const cr2 = (await etat()).nCalc;
  ok(
    'recalculs limités : au plus 3 en une seconde même en s’écartant sans arrêt (' + (cr2 - cr) + ')',
    cr2 - cr <= 4,
    cr2 - cr
  );
  // ---- arrivée → fin
  await poser(S0[0], S0[1]);
  await W(500);
  await G(() => __g().yAller({ t: 'armes' }));
  await W(300);
  await surChemin(0.995);
  await W(500);
  e = await etat();
  ok(
    'devant la porte (3 m) : le guidage se termine, la traînée et les points s’éteignent',
    !e.on && !e.vis && e.pts === null && (await G(() => __g().YA.g.dots.count)) === 0,
    e
  );
  await W(300);
  const fin = await annonces();
  ok(
    'l’annonce dit qu’on y est, puis part (aucun « En route »)',
    fin.every(x => !/En route/.test(x.t)) && fin.some(x => /Tu y es · l’Arsenal/.test(x.t)),
    fin
  );
  await W(2600);
  ok('… et disparaît toute seule', (await annonces()).length === 0);
  // ---- ✕
  await poser(S0[0], S0[1]);
  await G(() => __g().yAller({ t: 'marchand' }));
  await W(400);
  ok('un nouveau guidage (le Marchand)', (await etat()).on && /Marchand/.test((await annonces())[0].t));
  await tape('.ath-alertes .ath-act');
  await W(500);
  e = await etat();
  ok('✕ : fin tout de suite, annonce partie, traînée éteinte', !e.on && !e.vis && (await annonces()).length === 0, e);
  // fermer l'annonce du doigt (le texte) ne coupe pas le guidage
  await G(() => __g().yAller({ t: 'musee' }));
  await W(300);
  {
    const r = await G(() => {
      const s = document.querySelector('.ath-alertes div > span:not(.mk-p)').getBoundingClientRect();
      return { x: s.x + s.width / 2, y: s.y + s.height / 2 };
    });
    await p.touchscreen.tap(r.x, r.y);
  }
  await W(500);
  await surChemin(0.4);
  await W(600);
  ok(
    'fermer l’annonce du doigt : le guidage continue, l’annonce ne revient pas',
    (await etat()).on && (await annonces()).length === 0
  );
  await G(() => __g().yAllerStop());
  // ---- cibles : un point, introuvable
  ok(
    'cible { x, z, nom } : un point ; une cible introuvable rend false',
    (await G(
      v => {
        const g = __g();
        const a = g.yAller({ x: v[0], z: v[1], nom: 'le point' });
        const nom = g.YA.art;
        g.yAllerStop();
        return (
          a &&
          nom === 'le point' &&
          g.yAller({ t: 'verger-inexistant' }) === false &&
          g.yAller({}) === false &&
          g.yAller(null) === false
        );
      },
      [vide.wx, vide.wz]
    )) === true
  );
  // ---- l'eau : un étang creusé en travers de la route
  // (qualité) le Hall est devenu un géant entouré de décors : on creuse l'étang sur une route de 45 m entre deux points libres de l'île (on cherche une route droite sèche, hors de tout bâtiment, où le sol se creuse)
  const route = await G(() => {
    const g = __g();
    for (let qx = -120; qx <= 120; qx += 12)
      for (let qz = -120; qz <= 120; qz += 12)
        for (let a = 0; a < 6.28; a += 0.8) {
          const u = [Math.cos(a), Math.sin(a)],
            S = [qx, qz],
            D = [qx + u[0] * 45, qz + u[1] * 45],
            C = [qx + u[0] * 22.5, qz + u[1] * 22.5];
          if (Math.hypot(D[0], D[1]) > g.getRI() - 16) continue;
          let libre = true;
          for (let t = -8; t <= 53 && libre; t += 3) {
            const x = qx + u[0] * t,
              z = qz + u[1] * t;
            if (
              g.hAt(x, z) < 0.3 ||
              g.save.vil.some(B => !g.CAT[B.t].pass && Math.hypot(x - B.x, z - B.z) < g.rOf(B) + 8)
            )
              libre = false;
          }
          if (!libre) continue;
          // (ménage du 09/12) la grille du relief lue dans le jeu (VW × VW points de VC m, de -VH à VH : 241 × 241 de 4 m depuis la V19.6 ; avant : 161, puis 121)
          for (let j = 0; j < g.VW; j++)
            for (let i = 0; i < g.VW; i++)
              if (Math.hypot(i * g.VC - g.VH - C[0], j * g.VC - g.VH - C[1]) < 16) g.TH[i + j * g.VW] = -4;
          g.terrDraw();
          // le creux doit barrer la route : sous l'eau (-0,7 m) au centre et à 6 m de chaque côté de la route
          if (
            [
              [0, 0],
              [-u[1] * 6, u[0] * 6],
              [u[1] * 6, -u[0] * 6]
            ].every(o => g.hAt(C[0] + o[0], C[1] + o[1]) < -0.75)
          )
            return { S, C, D };
          g.TH.fill(0); // le sol est verrouillé ici : on essaie ailleurs
          g.terrDraw();
        }
    return null;
  });
  await poser(route.S[0], route.S[1]);
  const eau = await G(r => {
    const g = __g();
    const a = g.yAller({ x: r.D[0], z: r.D[1], nom: 'l’autre rive' });
    return { a, creux: g.hAt(r.C[0], r.C[1]), L: g.YA.L };
  }, route);
  v = await valide();
  ok(
    'un étang entre le joueur et le but : le chemin le contourne (sol à ' +
      eau.creux.toFixed(1) +
      ' m, ' +
      Math.round(eau.L) +
      ' m au lieu de 45)',
    eau.a && eau.creux < -0.75 && eau.L > 45 + 4 && v.nb === 0,
    [eau, v]
  );
  await G(() => __g().yAllerStop());
  await G(() => {
    const g = __g();
    g.TH.fill(0);
    g.terraPlan();
    g.terrDraw();
  });
  // ---- une annonce de pastille : « Y aller › »
  await poser(S0[0], S0[1]);
  await G(() => {
    const g = __g();
    g.pastMaj();
  });
  await W(300);
  await G(() => {
    __g().save.hv.s.mine = 200;
  });
  await W(600);
  let an = await annonces();
  ok(
    'la pastille « à récupérer » de la Mine : son annonce porte le bouton « Y aller › »',
    an.some(x => x.act === 'Y aller ›'),
    an
  );
  await tape('.ath-act');
  await W(500);
  e = await etat();
  ok(
    'toucher « Y aller › » dans l’annonce : le guidage part vers la Mine, la pilule se ferme',
    e.on && (await G(() => __g().YA.cible.B.t)) === 'mine' && (await annonces()).every(x => !/Y aller/.test(x.act)),
    e
  );
  // une annonce sans bâtiment (le crew) : pas de bouton
  await G(() => {
    __g().yAllerStop();
    __g().toast('Pas de lieu ici', { marque: 'new' });
  });
  ok(
    'une annonce qui ne parle d’aucun lieu : pas de bouton',
    (await annonces()).every(x => x.act === '')
  );
  // ---- yaBouton : le petit bouton des lignes de panneaux
  const bout = await G(() => {
    const g = __g(),
      h = g.yaBouton({ t: 'taverne' }),
      d = document.createElement('div');
    d.id = 'testLigne';
    d.style.cssText = 'position:fixed;left:200px;top:150px;z-index:99;background:#123;padding:8px';
    window.__ligne = 0;
    d.onclick = () => window.__ligne++;
    d.innerHTML = '<span>Taverne</span>' + h;
    document.body.appendChild(d);
    return h;
  });
  ok(
    'yaBouton : un bouton « Y aller › » avec data-ya',
    /<button[^>]*class="ya-btn"[^>]*data-ya="\d+"[^>]*>Y aller ›<\/button>/.test(bout),
    bout
  );
  await tape('#testLigne .ya-btn');
  await W(400);
  e = await etat();
  ok(
    'toucher yaBouton : guidage vers la Taverne, et la ligne ne réagit pas',
    e.on && (await G(() => __g().YA.cible.t)) === 'taverne' && (await G(() => window.__ligne)) === 0,
    e
  );
  await G(() => {
    __g().yAllerStop();
    document.getElementById('testLigne').remove();
  });
  // ---- une ligne de panneau qui parle d'un autre endroit : « Fais d'abord évoluer le Hall » → « Y aller › »
  await G(() => {
    const g = __g();
    // (qualité) la Maison (palais) ne s'améliore plus seule : on prend l'Arsenal, qui attend le Hall
    g.save.vil.find(B => B.t === 'armes').l = 1;
    g.save.vil.find(B => B.t === 'hall').l = 1;
    g.batOuvrir('armes', 'amel');
  });
  await W(700);
  const cond = await G(() => {
    const e = document.querySelector('#batV .bp-cond.no');
    return e ? { t: e.textContent, b: !!e.querySelector('.ya-btn') } : null;
  });
  ok(
    'Améliorer l’Arsenal, le Hall d’abord : la condition porte « Y aller › »',
    !!cond && cond.b && /Hall des héros/.test(cond.t),
    cond
  );
  await tape('#batV .bp-cond .ya-btn');
  await W(500);
  e = await etat();
  ok(
    '… le toucher ferme le panneau et lance le chemin vers le Hall',
    e.on && (await G(() => __g().YA.cible.t)) === 'hall' && (await G(() => document.getElementById('batV').hidden)),
    e
  );
  await G(() => __g().yAllerStop());
  // ---- rien en vol libre ni quand le réglage est à non
  const vol = await G(() => {
    const g = __g();
    g.save.dev = true;
    g.dev.fly = true;
    const a = g.yAller({ t: 'hall' });
    g.dev.fly = false;
    g.save.dev = false;
    return a;
  });
  ok('en vol libre : yAller rend false, rien ne part', vol === false && !(await etat()).on);
  await G(() => __g().yAller({ t: 'hall' }));
  await G(() => {
    const g = __g();
    g.save.dev = true;
    g.dev.fly = true;
  });
  await W(400);
  ok('un guidage en cours s’arrête quand on se met à voler', !(await etat()).on);
  await G(() => {
    const g = __g();
    g.dev.fly = false;
    g.save.dev = false;
  });
  // ---- le réglage « Y aller » dans la page Paramètres
  await G(() => __g().yAller({ t: 'armes' }));
  await W(300);
  await tape('#mini');
  await W(500);
  await tape('#mapOpt [data-onglet=param]');
  await W(500);
  let ligne = await G(() => {
    const L = [...document.querySelectorAll('#mapOpt .cm-corps [data-a]')].map(
      b => b.dataset.a + ':' + b.innerText.replace(/\s+/g, ' ').trim()
    );
    return {
      L,
      note: document.querySelector('#mapOpt .cm-note') && document.querySelector('#mapOpt .cm-note').textContent
    };
  });
  const ia = ligne.L.findIndex(x => x.startsWith('past:')),
    iy = ligne.L.findIndex(x => x.startsWith('ya:'));
  ok(
    'la ligne « Y aller · oui » est dans Paramètres, juste après « Pastilles »',
    iy === ia + 1 && /^ya:Y aller\s*oui$/.test(ligne.L[iy]),
    ligne.L
  );
  // (fusion) pas de note sous la ligne : la page Paramètres doit tenir sans défiler en 844 × 390 (runcartemenu le vérifie)
  ok('pas de note sous la ligne (la page tient sans défiler)', !ligne.note, ligne.note);
  await tape('#mapOpt [data-a=ya]');
  await W(400);
  e = await etat();
  const non = await G(() => ({
    save: __g().save.ya,
    on: __g().yaOn(),
    val: document.querySelector('#mapOpt [data-a=ya]').innerText.replace(/\s+/g, ' ').trim(),
    an: [...document.querySelectorAll('.ath-alertes div')].filter(
      x => !x.classList.contains('sort') && /En route/.test(x.textContent)
    ).length
  }));
  ok(
    '« non » : save.ya = false, le guidage en cours s’arrête (annonce partie), la ligne dit « non »',
    non.save === false && !non.on && !e.on && !e.vis && /non$/.test(non.val) && non.an === 0,
    [non, e]
  );
  // la grande carte : plus de bulle
  q = await pos('armes');
  await p.touchscreen.tap(q.x, q.y);
  await W(300);
  ok(
    'sur « non » : toucher un bâtiment de la grande carte n’ouvre plus de bulle',
    await G(() => !document.getElementById('yaBulle') || document.getElementById('yaBulle').hidden)
  );
  const aucun = await G(() => {
    const g = __g();
    return { a: g.yAller({ t: 'armes' }), b: g.yaBouton({ t: 'armes' }), on: g.YA.on };
  });
  ok(
    'sur « non » : yAller rend false, yaBouton rend une chaîne vide, rien ne part',
    aucun.a === false && aucun.b === '' && !aucun.on,
    aucun
  );
  await G(() => {
    document.getElementById('mapV').hidden = true;
  });
  // une annonce de pastille : plus de bouton
  await G(() => {
    const g = __g();
    g.save.hv.s.mine = 0;
    g.pastMaj();
  });
  await W(300);
  await G(() => {
    __g().save.hv.s.mine = 200;
  });
  await W(600);
  an = await annonces();
  ok('sur « non » : l’annonce de pastille n’a plus de bouton', an.length > 0 && an.every(x => x.act === ''), an);
  // gardé après rechargement : une page neuve, même contexte
  await G(() => __g().persist());
  const p2 = await ouvre();
  const rech = await p2.evaluate(() => ({ ya: __g().save.ya, on: __g().yaOn(), b: __g().yaBouton({ t: 'hall' }) }));
  ok(
    'gardé : une page neuve lit « Y aller : non » (save.ya = false), sans bouton',
    rech.ya === false && !rech.on && rech.b === '',
    rech
  );
  await p2.close();
  // remis sur « oui » depuis la ligne : save.ya disparaît
  await tape('#mini');
  await W(500);
  await tape('#mapOpt [data-onglet=param]');
  await W(400);
  await tape('#mapOpt [data-a=ya]');
  await W(300);
  ok(
    '« oui » de nouveau : save.ya est effacé, la ligne dit « oui »',
    await G(
      () =>
        __g().save.ya === undefined &&
        __g().yaOn() &&
        /oui$/.test(document.querySelector('#mapOpt [data-a=ya]').innerText.trim())
    )
  );
  await G(() => {
    document.getElementById('mapV').hidden = true;
    __g().persist();
  });
  // ---- les enfants du lobby ne sont pas recréés à chaque calcul
  await poser(S0[0], S0[1]);
  await G(() => {
    const g = __g();
    g.yAller({ t: 'elem' });
  });
  const base = await G(() => [__g().lob.children.length, __g().YA.g.grp.id]);
  for (let i = 0; i < 4; i++) {
    await poser(-30 + i * 10, 60 - i * 8);
    await W(500);
  }
  const apres = await G(() => [__g().lob.children.length, __g().YA.g.grp.id, __g().YA.nCalc]);
  ok(
    'la traînée et les points ne sont jamais recréés (même groupe, même nombre d’objets dans la scène, ' +
      apres[2] +
      ' calculs)',
    base[0] === apres[0] && base[1] === apres[1] && apres[2] > 3,
    [base, apres]
  );
  await G(() => __g().yAllerStop());
  // ---- performance : le chemin le plus long de l'île (la plus grande : évolution 6, 300 m de rayon)
  const perf = await G(() => {
    const g = __g(),
      out = [];
    for (const R of [200, 300]) {
      g.terrSetR(R);
      let max = 0,
        qui = '';
      const starts = [
        [-R + 6, -R * 0.55],
        [R - 6, R * 0.55],
        [-R * 0.55, R - 8],
        [R * 0.5, -R + 8]
      ];
      for (const s of starts)
        for (const B of g.save.vil) {
          if (!g.CAT[B.t].act) continue;
          const T = g.yaCible({ B });
          if (!T) continue;
          const t = [];
          for (let i = 0; i < 3; i++) {
            g.yaTrace(s[0], s[1], T.but[0], T.but[1]);
            t.push(g.YA.ms);
          }
          t.sort((a, b) => a - b);
          if (t[1] > max) {
            max = t[1];
            qui = B.t + ' depuis ' + s.map(Math.round);
          }
        }
      out.push({ R, max: +max.toFixed(1), qui });
    }
    g.terrSetR(200);
    return out;
  });
  ok(
    'performance : le chemin le plus long (médiane de 3) · ' +
      perf.map(o => 'île de ' + o.R + ' m : ' + o.max + ' ms (' + o.qui + ')').join(' · '),
    perf.every(o => o.max < 120),
    perf
  );
  // ---- le Guide : le chemin apparaît tout seul vers l'étape en cours et suit quand elle change
  const ctxG = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctxG.addInitScript(() => {
    if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
    window.__autoPanel = false;
    window.__guide = true;
    window.__nomount = true;
    window.__flat = true;
  });
  const pg = await ouvre(ctxG);
  const GG = (f, a) => pg.evaluate(f, a),
    guideEt = () =>
      GG(() => {
        const g = __g(),
          D = g.getGD(),
          Y = g.YA;
        return {
          i: D ? D.i : -1,
          p: D && D.p,
          on: Y.on,
          mode: Y.mode,
          but: Y.but,
          an: [...document.querySelectorAll('.ath-alertes div')].filter(e => /En route/.test(e.textContent)).length
        };
      });
  await pg.waitForTimeout(800);
  const g0 = await guideEt();
  ok('le Guide à son premier mot (bienvenue, pas de lieu) : pas de chemin', g0.i === 0 && !g0.on, g0);
  await GG(() => __g().guideNext());
  await pg.waitForTimeout(500);
  const g1 = await guideEt();
  ok(
    'le Guide : à l’étape du Hall, le chemin apparaît tout seul vers la colonne de lumière (mode guide, sans annonce « En route »)',
    g1.i === 1 &&
      g1.on &&
      g1.mode === 'guide' &&
      g1.an === 0 &&
      Math.hypot(g1.but[0] - g1.p[0], g1.but[1] - g1.p[1]) < 0.01,
    g1
  );
  await GG(() => __g().guideNext());
  await pg.waitForTimeout(500);
  const g2 = await guideEt();
  ok(
    'l’étape change (la Salle d’armes) : le chemin suit, nouveau but',
    g2.i === 2 &&
      g2.on &&
      g2.mode === 'guide' &&
      Math.hypot(g2.but[0] - g2.p[0], g2.but[1] - g2.p[1]) < 0.01 &&
      Math.hypot(g2.but[0] - g1.but[0], g2.but[1] - g1.but[1]) > 1,
    [g1.but, g2]
  );
  // le Guide arrive : le chemin finit, il ne revient pas pour la même étape
  const arr = await GG(() => {
    const g = __g(),
      D = g.getGD();
    g.LB.x = D.p[0] + 1;
    g.LB.z = D.p[1];
    g.LB.y = g.hAt(g.LB.x, g.LB.z);
    return D.i;
  });
  await pg.waitForTimeout(600);
  const g3 = await GG(() => ({ on: __g().YA.on, i: __g().getGD() && __g().getGD().i }));
  ok('arrivé à l’étape du Guide : le chemin finit (il ne repart pas pour la même étape)', !g3.on && g3.i === arr, g3);
  // Passer : plus rien du Guide
  await GG(() => {
    __g().yAller({ t: 'armes' }, { mode: 'guide' });
  });
  await GG(() => __g().guideEnd(false));
  await pg.waitForTimeout(400);
  ok('la visite finie ou passée : le chemin du Guide s’éteint', !(await GG(() => __g().YA.on)));
  // « non » : même le Guide ne trace plus rien
  await GG(() => {
    const g = __g();
    g.save.ya = false;
    g.guideStart();
  });
  await pg.waitForTimeout(700);
  const g4 = await GG(() => ({
    gd: !!__g().getGD(),
    on: __g().YA.on,
    vis: __g().YA.g ? __g().YA.g.grp.visible : false
  }));
  ok('sur « non » : la visite parle mais le Guide ne trace aucun chemin', g4.gd && !g4.on && !g4.vis, g4);
  await pg.close();
  await ctxG.close();
  ok('aucune erreur de page : ' + errs.length, errs.length === 0, errs.slice(0, 5));
  console.log('runyaller : ' + (n - bad) + ' bonnes, ' + bad + ' ratée(s)');
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
