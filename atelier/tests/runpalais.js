// (crew céleste, partie B) Le palais du crew : la Maison devenue palais, un étage d'appart par membre, le chef tout en haut.
// Il se construit sans erreur à chaque évolution et pour 1 à 6 étages (CREW.simMembres, comme l'outil DEV, puis palaisMaj), un étage par membre dans le bon ordre ;
// on monte à pied (joystick, collisions et sols du jeu) par l'escalier de la tour jusqu'au dernier arrivé (en bas) et jusqu'à son étage (tout en haut) ; dans son appart,
// le lit, le coffre, le phonographe, la maquette et les portraits sont vus par le jeu et ouvrent leur ligne du panneau ; dans l'appart d'un autre : « Appart de X » ;
// l'appart a 1 pièce à l'évolution 1 et 5 à l'évolution 6 ; le niveau du palais est l'évolution ; l'intérieur n'est dessiné qu'à son étage ; visite chez un autre, Maison de membre d'avant.
//   usage : ./mktest.sh puis node tests/runpalais.js (≈ 2 min) ; TABLE=1 : le tableau évolution × étages (largeur, hauteur, triangles)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0,
    n = 0;
  const ok = (nom, c, d) => {
    n++;
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 600)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
    window.__noguide = true;
    window.__nobebes = true;
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(900);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  // les membres simulés (comme l'outil DEV « Simuler 5 membres dans mon crew ») : Léa arrivée la première, Ninon la dernière
  const SIM = [
    { u: 'a', nom: 'Léa', depuis: 1 },
    { u: 'b', nom: 'Maxou', depuis: 2 },
    { u: 'c', nom: 'Sam', depuis: 3 },
    { u: 'd', nom: 'Jade', depuis: 4 },
    { u: 'e', nom: 'Ninon', depuis: 5 }
  ];
  // le palais seul, au sud du centre ; l'évolution e ; m membres simulés en plus de soi
  const pose = (e, m) =>
    G(
      ([e, m, SIM]) => {
        const g = __g();
        for (const v of document.querySelectorAll('.veil')) v.hidden = true;
        g.batFermer();
        if (g.LB.tool !== 'main') g.lobTool('main');
        g.CREW.simMembres = SIM.slice(0, m);
        g.save.evo = e;
        let B = g.save.vil.find(B => B.t === 'maison');
        if (!B || g.save.vil.length !== 1) {
          for (const o of g.save.vil.slice()) g.vilDel(o);
          B = { t: 'maison', x: 0, z: 70, r: 0, l: 1 };
          g.save.vil.push(B);
          g.vilAdd(B);
          g.terrLocks();
        }
        g.palaisMaj();
        g.vilGround();
        const u = g.vilV.get(B.id).userData,
          pr = u.m.userData.prep;
        return {
          err: window.__mdlErr || null,
          lv: g.lvOf(B),
          tris: pr.tris,
          taille: [pr.max[0] - pr.min[0], pr.max[1] - pr.min[1], pr.max[2] - pr.min[2]].map(x => +x.toFixed(1)),
          E: u.pal.E.map(q => q.u + (q.chef ? '*' : '') + (q.moi ? '!' : '')),
          n: pr.palais.n,
          chez: pr.chez.length,
          toiles: pr.toiles.length,
          pieces: pr.palais.etages.map(q => q.pieces.length),
          nodes: Object.keys(u.m.userData.nodes).filter(k => /^app/.test(k)).length,
          noms: (pr.noms || []).length
        };
      },
      [e, m, SIM]
    );
  // ---- 1. il se construit à chaque évolution, pour 1 à 6 étages ; un étage par membre, le chef (soi) tout en haut, le dernier arrivé en bas
  const tab = [],
    rates = [];
  for (let e = 1; e <= 6; e++)
    for (let m = 0; m <= 5; m++) {
      const r = await pose(e, m);
      const ordre = SIM.slice(0, m)
        .map(q => q.u)
        .reverse()
        .concat(['*!']);
      const bon =
        !r.err &&
        r.tris > 5000 &&
        r.lv === e &&
        r.n === m + 1 &&
        r.nodes === m + 1 &&
        r.chez === 1 + 5 * (m + 1) &&
        r.toiles === 7 * (m + 1) &&
        r.noms === 2 * (m + 1) &&
        r.E.join() === ordre.join() &&
        r.pieces.every(k => k === [0, 1, 2, 3, 4, 5, 5][e]);
      if (!bon) rates.push([e, m + 1, r, ordre]);
      tab.push([e, m + 1, r.taille[0], r.taille[1], r.tris]);
    }
  ok(
    'le palais se construit sans erreur aux 6 évolutions, de 1 à 6 étages : un étage, un appart, deux noms par membre, le chef tout en haut, le dernier arrivé en bas ; 1 à 5 pièces',
    rates.length === 0,
    rates.slice(0, 3)
  );
  if (process.env.TABLE)
    for (const q of tab)
      console.log(
        '   évo ' +
          q[0] +
          ' · ' +
          q[1] +
          ' étage(s) : ' +
          q[2] +
          ' m de large, ' +
          q[3] +
          ' m de haut, ' +
          q[4] +
          ' triangles'
      );
  const t11 = tab.find(q => q[0] === 1 && q[1] === 1),
    t66 = tab.find(q => q[0] === 6 && q[1] === 6);
  console.log(
    '   évo 1 seul : ' +
      t11.slice(2).join(' / ') +
      ' · évo 6 à 6 : ' +
      t66.slice(2).join(' / ') +
      ' (largeur, hauteur, triangles)'
  );
  ok(
    'évo 1 seul ≈ 51 m de large ; évo 6 à 6 membres ≈ 87 m de large et ≈ 98 m de haut (la maquette)',
    Math.abs(t11[2] - 51) < 3 && Math.abs(t66[2] - 87) < 3 && Math.abs(t66[3] - 98) < 5,
    [t11, t66]
  );

  // ---- marcher au joystick d'un point à l'autre (repère du palais), en relevant la hauteur
  const marche = (ch, y0, maxIt) =>
    G(
      async ([ch, y0, maxIt]) => {
        const g = __g(),
          B = g.save.vil.find(B => B.t === 'maison'),
          sleep = ms => new Promise(r => setTimeout(r, ms));
        const a = g.vilMonde(B, ch[0][0], ch[0][1]);
        g.LB.x = a[0];
        g.LB.z = a[1];
        g.LB.y = y0 === null ? g.walkAt(a[0], a[1], 1e9) : B.y + y0;
        g.LB.vy = 0;
        g.LB.pitch = 0;
        let k = 1,
          ymax = -9,
          trace = [];
        for (let i = 0; i < (maxIt || 1400) && k < ch.length; i++) {
          const w = g.vilMonde(B, ch[k][0], ch[k][1]),
            dx = w[0] - g.LB.x,
            dz = w[1] - g.LB.z;
          if (Math.hypot(dx, dz) < 0.7) {
            k++;
            continue;
          }
          g.LB.yaw = Math.atan2(-dx, -dz);
          g.joy.f = 1;
          g.joy.r = 0;
          await sleep(40);
          ymax = Math.max(ymax, g.LB.y - B.y);
          if (i % 25 === 0) {
            const c = Math.cos(B.r),
              s = Math.sin(B.r),
              ddx = g.LB.x - B.x,
              ddz = g.LB.z - B.z;
            trace.push([+(ddx * c - ddz * s).toFixed(1), +(ddx * s + ddz * c).toFixed(1), +(g.LB.y - B.y).toFixed(1)]);
          }
        }
        g.joy.f = 0;
        await sleep(150);
        const c = Math.cos(B.r),
          s = Math.sin(B.r),
          dx = g.LB.x - B.x,
          dz = g.LB.z - B.z;
        return {
          k,
          de: ch.length,
          y: +(g.LB.y - B.y).toFixed(2),
          q: [+(dx * c - dz * s).toFixed(1), +(dx * s + dz * c).toFixed(1)],
          ymax,
          trace: trace.slice(-6)
        };
      },
      [ch, y0, maxIt]
    );
  // le chemin du hall à l'étage i : la porte du fond, la tour, un tour d'escalier par étage, la porte du palier, l'appart
  const chemin = (pal, i) => {
    const T = pal.tour,
      P = pal.portes,
      c = [
        [0, (P.zbi + P.zci) / 2],
        [0, P.zbi + 1.0],
        [0, P.zb - 0.4],
        [0, T.z + T.rm]
      ];
    for (let t = 0; t <= i; t++)
      for (let j = 1; j <= 12; j++)
        c.push([Math.sin((j * Math.PI) / 6) * T.rm, T.z + Math.cos((j * Math.PI) / 6) * T.rm]);
    c.push([0, P.zb - 0.4], [0, P.zbi + 1.6]);
    return c;
  };
  const info = () =>
    G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison'),
        pr = g.vilV.get(B.id).userData.m.userData.prep;
      return { pal: pr.palais, chez: pr.chez, essai: pr.essai };
    });
  // ---- 2. on monte à pied, à l'évolution 3, à 3 étages : jusqu'au dernier arrivé (en bas) puis jusqu'à son étage (en haut)
  await pose(3, 2);
  let I = await info();
  // de la porte du palais jusqu'au hall, par la cour
  let r = await marche(I.essai.entree.concat([[0, (I.pal.portes.zbi + I.pal.portes.zci) / 2]]), null);
  ok('on entre dans le hall à pied par la porte du palais', r.k >= r.de && Math.abs(r.y - I.pal.hall) < 0.2, r);
  r = await marche(chemin(I.pal, 0), I.pal.hall);
  const yb = I.pal.niv[0];
  ok(
    'on monte à pied jusqu’au premier étage (le dernier arrivé) et on entre dans son appart',
    r.k >= r.de && Math.abs(r.y - yb) < 0.2 && r.q[1] > I.pal.portes.zbi,
    r
  );
  let ici = await G(() => [__g().palaisIci(), __g().palaisIciEtage()]);
  ok('palaisIci : dans l’appart du dernier arrivé (Maxou), étage 0', ici[0] === 'b' && ici[1] === 0, ici);
  r = await marche(chemin(I.pal, 2), I.pal.hall);
  ok(
    'on monte à pied jusqu’à son étage, tout en haut (trois tours d’escalier) et on entre dans son appart',
    r.k >= r.de && Math.abs(r.y - I.pal.niv[2]) < 0.2 && r.q[1] > I.pal.portes.zbi,
    r
  );
  ici = await G(() => [__g().palaisIci(), __g().palaisIciEtage()]);
  ok('palaisIciEtage : son appart, tout en haut (étage 2)', ici[1] === 2, ici);
  // les murs de l'appart arrêtent : on pousse dans huit directions depuis la grande pièce ; on n'en sort que par ses portes (le palier de la tour, le balcon), à son étage
  {
    const out = [];
    for (const x0 of [3, -3])
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4,
          A = I.pal.etages[2],
          zm = (A.z0 + A.z1) / 2;
        const t = await marche(
          [
            [x0, zm],
            [x0 + Math.sin(a) * 60, zm + Math.cos(a) * 60]
          ],
          A.y,
          45
        );
        const o = await G(() => {
          const g = __g(),
            q = g.palaisOu(g.palaisB());
          return q && q.zone;
        });
        if (!['appart', 'balcon', 'tour'].includes(o) || Math.abs(t.y - A.y) > 0.3) out.push([x0, k, t.q, t.y, o]);
      }
    ok(
      'dans l’appart, les murs, les cloisons et la balustrade du balcon arrêtent (seize poussées) : on reste à son étage, dans l’appart, sur le balcon ou sur le palier',
      out.length === 0,
      out
    );
  }
  // ---- 3. dans son appart : chaque objet est vu par le jeu (étiquette, « Voir »), et Action ouvre le panneau du palais sur sa ligne
  const devant = (et, k) =>
    G(
      async ([et, k]) => {
        const g = __g(),
          B = g.save.vil.find(B => B.t === 'maison'),
          pr = g.vilV.get(B.id).userData.m.userData.prep,
          O = pr.chez.find(q => q.k === k && q.et === et),
          a = g.vilMonde(B, O.a[0][0], O.a[0][1]),
          d = g.vilMonde(B, O.x, O.z);
        g.batFermer();
        g.LB.x = a[0];
        g.LB.z = a[1];
        g.LB.y = B.y + O.sol;
        g.LB.vy = 0;
        g.LB.yaw = Math.atan2(a[0] - d[0], a[1] - d[1]);
        await new Promise(r => setTimeout(r, 350));
        const n = g.LB.near || {},
          libre = !g
            .lobCercles(true)
            .some(
              o =>
                Math.hypot(a[0] - o[0], a[1] - o[1]) < o[2] &&
                !(o.length > 4 && !(g.LB.y < o[4] && g.LB.y + 1.8 > o[3]))
            );
        const r = {
          k: n.k,
          ch: n.ch,
          et: n.et,
          libre,
          lab: document.querySelector('#wheelL').textContent,
          b: document.querySelector('#bFire').textContent,
          lueur: +g.vilV.get(B.id).userData.chez.k.toFixed(2)
        };
        g.lobAct(1);
        await new Promise(r => setTimeout(r, 300));
        Object.assign(r, {
          v: !document.getElementById('batV').hidden,
          titre: (document.querySelector('#batV .pm-titre') || {}).textContent,
          hl: g.BATO.hl,
          app: g.BATO.app,
          rang: [...document.querySelectorAll('#batV .bp-r.vu')].map(e => e.dataset.k).join(),
          amel: !!document.querySelector('#batV .pm-l[data-p="amel"]')
        });
        document.getElementById('batX').click();
        return r;
      },
      [et, k]
    );
  const ATT = {
    lit: /^Ton lit/,
    or: /^Ton coffre/,
    snd: /^Le phonographe/,
    flat: /^La maquette de l'île/,
    toiles: /^Tes portraits/
  };
  for (const k of ['lit', 'or', 'snd', 'flat', 'toiles']) {
    r = await devant(2, k);
    ok(
      'son appart : « ' + r.lab + ' » est vu (libre, « Voir », la lueur), Action ouvre « Chez toi » sur sa ligne',
      r.k === 'chez' &&
        r.ch === k &&
        r.et === 2 &&
        r.libre &&
        ATT[k].test(r.lab) &&
        /Voir/.test(r.b) &&
        r.lueur > 0.3 &&
        r.v &&
        r.titre === 'Chez toi' &&
        r.hl === k &&
        r.app === 2 &&
        r.rang === k,
      r
    );
  }
  // la maquette et les portraits de son étage sont là (la maquette posée sur sa table), l'intérieur des autres étages n'est pas dessiné
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      u = g.vilV.get(B.id).userData,
      o = u.chez,
      pr = u.m.userData.prep,
      nd = u.m.userData.nodes;
    return {
      mq: o.ile.visible && Math.abs(o.ile.position.y - pr.mqs[2][1]) < 0.01 && o.tris > 300,
      tl: o.tl.visible,
      apps: [0, 1, 2].map(i => nd['app' + i].visible),
      esc: nd.esc.visible
    };
  });
  ok(
    'à son étage : la maquette sur sa table, les portraits ; seul son étage est dessiné dedans (et l’escalier)',
    r.mq && r.tl && r.apps.join() === 'false,false,true' && r.esc,
    r
  );
  // ---- 4. dans l'appart d'un autre (Maxou, en bas) : « Appart de Maxou », on visite sans rien changer
  r = await devant(0, 'lit');
  ok(
    'chez Maxou : « Appart de Maxou · son lit », Action ouvre « Appart de Maxou », sans « Améliorer »',
    r.k === 'chez' &&
      r.et === 0 &&
      /^Appart de Maxou · son lit/.test(r.lab) &&
      r.v &&
      r.titre === 'Appart de Maxou' &&
      r.app === 0 &&
      !r.amel,
    r
  );
  r = await devant(1, 'or');
  ok(
    'chez Léa : son coffre ouvre « Appart de Léa »',
    /^Appart de Léa · son coffre/.test(r.lab) && r.titre === 'Appart de Léa',
    r
  );
  // l'établi est dans le hall commun, pour chacun
  r = await devant(-1, 'dev');
  ok(
    'le hall commun : l’établi est vu et ouvre son panneau (ligne « dev »)',
    r.k === 'chez' && r.ch === 'dev' && r.et === -1 && r.libre && r.v && r.hl === 'dev',
    r
  );
  // ---- 5. la porte du palais, la ligne « Évolution » (rien à payer), le niveau = l'évolution
  r = await G(async () => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      pr = g.vilV.get(B.id).userData.m.userData.prep,
      a = g.vilMonde(B, pr.porte[0], pr.porte[1]);
    g.LB.x = a[0];
    g.LB.z = a[1];
    g.LB.y = g.walkAt(a[0], a[1], 1e9);
    await new Promise(r => setTimeout(r, 300));
    const lab = document.querySelector('#wheelL').textContent;
    g.lobAct(1);
    await new Promise(r => setTimeout(r, 300));
    const o = {
      lab,
      titre: (document.querySelector('#batV .pm-titre') || {}).textContent,
      lignes: [...document.querySelectorAll('#batV .pm-l')].map(e => e.dataset.p).join(),
      up: g.upEtat(B).mx
    };
    document.getElementById('batX').click();
    return o;
  });
  ok(
    'devant la porte : « Palais du crew · 3 apparts », Action ouvre « Palais du crew » (Chez toi, Les apparts, Évolution) ; il ne s’améliore plus',
    /^Palais du crew · 3 apparts/.test(r.lab) &&
      r.titre === 'Palais du crew' &&
      r.lignes === 'chez,apparts,amel' &&
      r.up === true,
    r
  );
  // ---- 6. un membre de plus : un étage de plus (en bas), et qui est dans son appart y reste ; l'évolution change : le palais suit
  await devant(2, 'lit');
  r = await G(async () => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison');
    g.CREW.simMembres = g.CREW.simMembres.concat([{ u: 'f', nom: 'Tom', depuis: 9 }]);
    await new Promise(r => setTimeout(r, 900)); // palaisTick (deux fois par seconde) redessine
    const u = g.vilV.get(B.id).userData;
    return {
      E: u.pal.E.map(q => q.u).join(),
      et: g.palaisIciEtage(),
      y: +(g.LB.y - B.y).toFixed(2),
      niv: u.m.userData.prep.palais.niv.map(v => +v.toFixed(2))
    };
  });
  ok(
    'Tom rejoint : un étage de plus en bas, et on reste dans son appart (monté d’un étage)',
    r.E === 'f,b,a,' && r.et === 3 && Math.abs(r.y - r.niv[3]) < 0.1,
    r
  );
  r = await G(async () => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison');
    g.CREW.simMembres = g.CREW.simMembres.filter(q => q.u !== 'f');
    g.save.evo = 5;
    await new Promise(r => setTimeout(r, 900));
    const u = g.vilV.get(B.id).userData;
    return {
      lv: g.lvOf(B),
      lvl: u.m.userData.prep.palais.lvl,
      n: u.pal.E.length,
      rad: +g.rOf(B).toFixed(1),
      pieces: u.m.userData.prep.palais.etages[0].pieces.length
    };
  });
  ok(
    'Tom part, l’île passe à l’évolution 5 : 3 étages, le palais au niveau 5 (rayon 37,8 m), 5 pièces par appart',
    r.lv === 5 && r.lvl === 5 && r.n === 3 && r.rad === 37.8 && r.pieces === 5,
    r
  );
  // ---- 7. palaisAppart (pour décorer son appart, partie C) : son appart, ses pièces, en coordonnées du monde ; l'évolution 1 : une pièce, l'évolution 6 : cinq
  r = await G(() => {
    const g = __g(),
      o = [];
    for (const e of [1, 6]) {
      g.save.evo = e;
      g.palaisMaj();
      const A = g.palaisAppart(),
        L = g.palaisAppart('a');
      o.push({
        e,
        moi: A && A.pieces.map(q => q.k).join(),
        lea: L && L.nom,
        y: A && +A.y.toFixed(2),
        w: A && +(A.x1 - A.x0).toFixed(1),
        d: A && +(A.z1 - A.z0).toFixed(1)
      });
    }
    return o;
  });
  ok(
    'palaisAppart : évo 1 une pièce (21 × 6 m dedans), évo 6 cinq pièces (43 × 14 m dedans) ; celui de Léa aussi',
    r[0].moi === 'gp' &&
      r[1].moi === 'ch,ba,gp,tr,ja' &&
      r[0].lea === 'Léa' &&
      Math.abs(r[0].w - 20.8) < 0.2 &&
      Math.abs(r[1].w - 42.8) < 0.2 &&
      Math.abs(r[1].d - 13.8) < 0.2,
    r
  );
  // ---- 8. à l'évolution 6, à 6 étages : on monte à pied jusqu'à son étage, tout en haut (six tours d'escalier)
  await pose(6, 5);
  I = await info();
  r = await marche(chemin(I.pal, 5), I.pal.hall);
  ok(
    'évolution 6, six étages : on monte à pied jusqu’à son appart, tout en haut (à ' + I.pal.niv[5].toFixed(0) + ' m)',
    r.k >= r.de && Math.abs(r.y - I.pal.niv[5]) < 0.2 && r.q[1] > I.pal.portes.zbi,
    r
  );
  r = await devant(5, 'flat');
  ok(
    'évolution 6 : la maquette de son appart est vue et ouvre sa ligne',
    r.k === 'chez' && r.ch === 'flat' && r.et === 5 && r.libre && r.hl === 'flat',
    r
  );
  // chaque objet de chaque étage est à un point libre et vu par le jeu (évolutions 1 et 6)
  for (const e of [1, 6]) {
    await pose(e, 5);
    const pts = await G(async () => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'maison'),
        pr = g.vilV.get(B.id).userData.m.userData.prep,
        out = [];
      for (const O of pr.chez) {
        const a = g.vilMonde(B, O.a[0][0], O.a[0][1]);
        g.LB.x = a[0];
        g.LB.z = a[1];
        g.LB.y = B.y + O.sol;
        g.LB.vy = 0;
        await new Promise(r => setTimeout(r, 120));
        const n = g.LB.near || {},
          libre = !g
            .lobCercles(true)
            .some(
              o =>
                Math.hypot(a[0] - o[0], a[1] - o[1]) < o[2] &&
                !(o.length > 4 && !(g.LB.y < o[4] && g.LB.y + 1.8 > o[3]))
            ),
          sol = Math.abs(g.walkAt(a[0], a[1], B.y + O.sol) - B.y - O.sol) < 0.05;
        if (!(n.k === 'chez' && n.ch === O.k && n.et === O.et && libre && sol))
          out.push([O.k, O.et, n.k, n.ch, n.et, libre, sol]);
      }
      return out;
    });
    ok(
      'évolution ' + e + ', six étages : les 31 objets sont vus par le jeu, chacun à un point libre de son plancher',
      pts.length === 0,
      pts.slice(0, 4)
    );
  }
  // ---- 9. de loin, rien de l'intérieur n'est dessiné
  r = await G(async () => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'maison'),
      u = g.vilV.get(B.id).userData,
      nd = u.m.userData.nodes;
    g.LB.x = B.x;
    g.LB.z = B.z + 95;
    g.LB.y = g.walkAt(g.LB.x, g.LB.z, 1e9);
    await new Promise(r => setTimeout(r, 300));
    return {
      d: nd.dedans.visible,
      e: nd.esc.visible,
      a: Object.keys(nd).filter(k => /^app/.test(k) && nd[k].visible).length,
      mq: u.chez.ile.visible,
      tl: u.chez.tl.visible
    };
  });
  ok(
    'à 95 m : ni le hall, ni l’escalier, ni les apparts, ni la maquette, ni les portraits ne sont dessinés',
    !r.d && !r.e && !r.a && !r.mq && !r.tl,
    r
  );
  // ---- 10. en visite sur l'île d'un autre (salon) : son palais à son évolution, un étage, le sien ; une Maison de membre d'avant (B.o) ne casse rien
  r = await G(() => {
    const g = __g();
    g.save.evo = 2;
    g.islVisit(
      'x',
      {
        e: 4,
        v: [
          ['hall', 0, 0, 3.14, 4],
          ['maison', 0, 70, 0, 2],
          ['maison', 90, 40, 0, 3, '', 'uidcleo', 'Cléo']
        ],
        t: 'A99999999'
      },
      'test'
    );
    const Bs = g.save.vil.filter(B => B.t === 'maison'),
      B = Bs.find(q => !q.o),
      u = B && g.vilV.get(B.id).userData,
      o = {
        vis: g.VISIT.on,
        lv: B && g.lvOf(B),
        E: u && u.pal.E.map(q => q.nom + (q.moi ? '!' : '')).join(),
        porte: B && g.palaisPorteLab(B),
        maisons: Bs.length,
        mien: g.lvOf(g.VISIT.mine.vil.find(q => q.t === 'maison')),
        bonus: g.kHome()
      };
    g.islHome();
    o.back = !g.VISIT.on;
    return o;
  });
  ok(
    'en visite : le palais de l’hôte au niveau de son île (4), un étage, le sien ; « Palais · appart de … » ; son propre bonus d’or reste celui de son île (évo 2 : +10 %)',
    r.vis &&
      r.lv === 4 &&
      /!/.test(r.E) === false &&
      r.porte.startsWith('Palais · appart de') &&
      r.mien === 2 &&
      Math.abs(r.bonus - 1.1) < 1e-9 &&
      r.back,
    r
  );
  console.log(errs.length ? errs.join('\n') : 'aucune erreur de console');
  ok('aucune erreur de console', errs.length === 0, errs);
  console.log(`${n - bad} / ${n} ok`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
