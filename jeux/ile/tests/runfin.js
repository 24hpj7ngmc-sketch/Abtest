// Squelette : l'écran de fin commun (FIN), les stats, les vagues jouées, rejoindre en cours de partie.   usage : node tests/runfin.js
// Le jeu (page de test, sans dessin) est ouvert par le vrai pont du lobby (construit/ile-pour-lobby.js) dans une page qui joue le lobby : « fin » → « paie », « retour ».
// Deux pages (hôte Ana et invité Bob) pour le multi : le test joue le facteur (rappel « etat » de l'un → IleDesCinq.pairs de l'autre).
// Captures : shots/fin-victoire.png, fin-defaite.png, fin-stats.png, fin-stats2.png (à plusieurs), fin-tard.png
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--allow-file-access-from-files'
    ]
  });
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  fs.mkdirSync('shots', { recursive: true });
  // le fichier à coller, avec la page de test (sans dessin, avec __g) à la place de la page livrée
  let src = fs.readFileSync('construit/ile-pour-lobby.js', 'utf8');
  const i0 = src.indexOf('const PAGE = '),
    i1 = src.indexOf('\n', i0);
  src =
    src.slice(0, i0) +
    'const PAGE = ' +
    JSON.stringify(fs.readFileSync('construit/test.html', 'utf8')).replace(/</g, '\\u003c') +
    ';' +
    src.slice(i1);
  fs.writeFileSync('construit/pont-fin.js', src);
  fs.writeFileSync(
    'construit/pont-fin.html',
    '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body style="margin:0;background:#234"><script src="pont-fin.js"></script></body></html>'
  );
  const LIGNES = [
    {
      t: '+480 or céleste',
      fort: true,
      cle: 'or',
      lab: 'Or céleste',
      val: 480,
      note: 'dont 95 pour la caisse du crew'
    },
    {
      t: '+620 éclats',
      fort: true,
      cle: 'eclats',
      lab: "Éclats d'Ondine",
      val: 620,
      note: 'pour son arbre, au Hall des héros'
    },
    { t: '1er passage', cle: 'premier', lab: '1er passage du niveau', val: 300, unite: 'or' },
    { t: 'Débloqué', cle: 'debloque', lab: 'Débloqué', val: 'Feu · niveau 4' },
    { t: 'Butin', cle: 'butin', lab: 'Butin', val: 'couronne', note: 'rangé dans ton coffre' }
  ];
  const ouvre = async (nom, opts, vp) => {
    const ctx = await b.newContext({ viewport: vp || { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(nom + ' ERREUR ' + e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load|fonts/.test(m.text()))
        errs.push(nom + ' console ' + m.text().slice(0, 200));
    });
    await p.goto('file://' + path.resolve('construit/pont-fin.html'));
    await p.evaluate(
      ([o, lg]) => {
        window.__m = [];
        window.__etat = null;
        window.__lignes = lg;
        window.__paieOn = true;
        const r = {};
        for (const k of ['pret', 'reglages', 'arme']) r[k] = m => window.__m.push([k, m]);
        r.fin = m => {
          window.__m.push(['fin', m]);
          if (window.__paieOn) setTimeout(() => IleDesCinq.paie(window.__lignes), 80);
        };
        r.retour = () => window.__m.push(['retour']);
        r.etat = d => {
          window.__etat = JSON.stringify(d);
        };
        IleDesCinq.ouvrir(o, r);
      },
      [Object.assign({ encoche: { haut: 0, bas: 0, gauche: 0, droite: 0 } }, opts), LIGNES]
    );
    for (let k = 0; k < 60 && !(await p.evaluate(() => window.__m.some(x => x[0] === 'pret'))); k++)
      await p.waitForTimeout(200);
    await p.waitForTimeout(300);
    return p;
  };
  const fr = p => p.frames().find(x => x !== p.mainFrame());
  const msgs = (p, k) => p.evaluate(k => window.__m.filter(x => x[0] === k).map(x => x[1]), k);
  const rect = f =>
    f.evaluate(() => {
      const c = document.querySelector('.fin-carte'),
        r = c.getBoundingClientRect();
      return {
        h: r.height,
        top: r.top,
        bottom: r.bottom,
        vh: innerHeight,
        sh: c.scrollHeight,
        ch: c.clientHeight,
        w: r.width,
        vw: innerWidth,
        right: r.right
      };
    });
  const tient = r => r.sh <= r.ch + 1 && r.top >= -1 && r.bottom <= r.vh + 1 && r.right <= r.vw + 1;
  const txt = (f, s) => f.evaluate(s => (document.querySelector(s) || { textContent: '' }).textContent, s);
  const tapFin = async (p, sel) => {
    await fr(p).locator(sel).tap({ timeout: 4000 });
    await p.waitForTimeout(300);
  };

  // ---------- 1. seul : une victoire, puis une défaite ----------
  let p = await ouvre('solo', { heros: 'feu', records: { normal: 2 }, campagne: { el: 'feu', l: 3 } });
  let f = fr(p);
  await f.evaluate(() => {
    const g = __g(),
      s = g.sim;
    s.wave = s.maxW;
    s.kills = 312;
    s.over = 'win';
  });
  await p.waitForTimeout(160);
  let s1 = await f.evaluate(() => ({
    ouvert: !!document.querySelector('.fin-voile'),
    titre: document.querySelector('[data-fin=titre]').textContent,
    sous: document.querySelector('[data-fin=sous]').textContent,
    rec: !!document.querySelector('.fin-rec'),
    bts: [...document.querySelectorAll('.fin-bt')].map(x => x.textContent),
    attente: !!document.querySelector('[data-fin=attente]'),
    ancien: !!document.getElementById('end')
  }));
  ok(
    "victoire : la fin commune s'ouvre (VICTOIRE, « Calcul des gains… »), sous-titre « " + s1.sous + ' », record battu',
    s1.ouvert &&
      s1.titre === 'VICTOIRE' &&
      s1.sous === "L'Île des Cinq · Campagne Feu · niveau 3" &&
      s1.rec &&
      !s1.ancien,
    s1
  );
  ok('« Retour au lobby » seul, en gros bouton principal', s1.bts.join() === 'Retour au lobby');
  let fin = (await msgs(p, 'fin'))[0];
  ok(
    'message « fin » inchangé en solo (passees ' + (fin && fin.passees) + ', pas de champ joue)',
    fin &&
      fin.victoire === true &&
      fin.passees === 20 &&
      fin.vagues === 20 &&
      fin.tues === 312 &&
      fin.joue === undefined &&
      fin.unites > 0
  );
  await p.waitForTimeout(600);
  await f.evaluate(() =>
    document.querySelector('.fin-voile').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  );
  await p.waitForTimeout(250);
  let g1 = await f.evaluate(() => ({
    v: [...document.querySelectorAll('[data-fin=val]')].map(x => x.textContent.trim()),
    lab: [...document.querySelectorAll('.fin-gl .fin-lab')].map(x => x.textContent),
    cache: document.querySelectorAll('.fin-gl.cache').length
  }));
  ok(
    'la paie du lobby (lignes structurées) : les compteurs finissent aux bonnes valeurs (' + g1.v.join(' | ') + ')',
    g1.v.join('|') === '+ 480|+ 620|+ 300 or|Feu · niveau 4|couronne' && g1.cache === 0 && /Or céleste/.test(g1.lab[0])
  );
  let r = await rect(f);
  ok('844 × 390 : la fin tient sans défiler avec 5 lignes (' + Math.round(r.h) + ' px sur ' + r.vh + ')', tient(r), r);
  await p.screenshot({ path: 'shots/fin-victoire.png' });
  await tapFin(p, '.fin-bt.princ');
  ok(
    '« Retour au lobby » appelle « retour »',
    (await msgs(p, 'retour')).length === 1 && !(await p.evaluate(() => IleDesCinq.ouvert))
  );
  await p.context().close();

  // la défaite, avec des stats comptées : un mort, une défense posée, de l'or dépensé
  p = await ouvre('defaite', { heros: 'eau', mode: 'hard' });
  f = fr(p);
  await f.evaluate(() => {
    const g = __g(),
      s = g.sim;
    s.gold = 5000;
    const q = g.posAt(g.PATHS[0], 0.5 * g.PATHS[0].len);
    for (let k = 0; k < 60 && !s.towers.length; k++) g.send(['pl', 1, q[0] + 6 + k * 0.5, q[1] + 3, 0]);
    s.hero.down = 5;
  });
  await p.waitForTimeout(250);
  await f.evaluate(() => {
    const s = __g().sim;
    s.hero.down = 0;
    s.wave = 4;
    s.kills = 37;
    s.bossKills = 1;
    s.core = 0;
  });
  await p.waitForTimeout(500);
  s1 = await f.evaluate(() => ({
    titre: document.querySelector('[data-fin=titre]').textContent,
    sous: document.querySelector('[data-fin=sous]').textContent,
    rouge: document.querySelector('[data-fin=titre]').classList.contains('def'),
    rec: !!document.querySelector('.fin-rec'),
    bts: [...document.querySelectorAll('.fin-bt')].map(x => x.textContent)
  }));
  ok(
    'défaite : DÉFAITE en rouge, « ' + s1.sous + ' », pas de record, « Retour au lobby » seul',
    s1.titre === 'DÉFAITE' &&
      s1.rouge &&
      s1.sous === "L'Île des Cinq · Partie libre · Difficile" &&
      !s1.rec &&
      s1.bts.join() === 'Retour au lobby',
    s1
  );
  fin = (await msgs(p, 'fin'))[0];
  ok(
    '« fin » : défaite à la vague 4, 3 vagues passées, 1 boss, tués ' + (fin && fin.tues),
    fin &&
      fin.victoire === false &&
      fin.passees === 3 &&
      fin.boss === 1 &&
      fin.tues === 37 &&
      fin.unites > 0 &&
      fin.joue === undefined
  );
  await f.evaluate(() =>
    document.querySelector('.fin-voile').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  );
  await p.screenshot({ path: 'shots/fin-defaite.png' });
  await tapFin(p, '[data-fin-onglet=stats]');
  const st = await f.evaluate(() =>
    [...document.querySelectorAll('.fin-tu')].map(
      x => x.querySelector('small').textContent + '=' + x.querySelector('b').textContent
    )
  );
  const sg = await f.evaluate(() => __g().stat);
  ok(
    'Stats : tués, durée, morts (1), vagues tenues (3 / 10 en Difficile), défenses posées (1), or dépensé (' +
      st.join(' ; ') +
      ')',
    /ennemis tués=37/.test(st.join()) &&
      /morts=1/.test(st.join()) &&
      /vagues tenues=3 \/ 10/.test(st.join()) &&
      /défenses posées=1/.test(st.join()) &&
      /or de partie dépensé=[1-9]/.test(st.join()) &&
      /durée=/.test(st.join()),
    { st, sg }
  );
  r = await rect(f);
  ok('Stats : tient sans défiler (844 × 390)', tient(r), r);
  await p.screenshot({ path: 'shots/fin-stats.png' });
  // 667 × 375 (iPhone SE en paysage) : on redessine en changeant d'onglet
  await p.setViewportSize({ width: 667, height: 375 });
  await p.waitForTimeout(400);
  await tapFin(p, '[data-fin-onglet=gains]');
  r = await rect(f);
  ok('667 × 375 : les gains (5 lignes) tiennent sans défiler', tient(r), r);
  await tapFin(p, '[data-fin-onglet=stats]');
  r = await rect(f);
  ok('667 × 375 : les stats tiennent sans défiler', tient(r), r);
  const tailleBt = await f.evaluate(() =>
    [...document.querySelectorAll('.fin-bt, [data-fin-onglet]')].map(x => Math.round(x.getBoundingClientRect().height))
  );
  ok(
    "boutons : cibles tactiles d'au moins 44 px (boutons de bas ; onglets : zone élargie)",
    tailleBt.slice(-1)[0] >= 44,
    tailleBt
  );
  await p.context().close();

  // ---------- outils de test : le vol libre du mode dev (deux appuis rapides sur Saut) ----------
  p = await ouvre('dev', { heros: 'feu', dev: true });
  f = fr(p);
  const pd = ev =>
    f.evaluate(
      ev => document.getElementById('bJump').dispatchEvent(new PointerEvent(ev, { bubbles: true, pointerId: 7 })),
      ev
    );
  await pd('pointerdown');
  await pd('pointerup');
  await p.waitForTimeout(120);
  await pd('pointerdown');
  await pd('pointerup');
  await p.waitForTimeout(150);
  ok(
    'mode dev : deux appuis rapides sur Saut = vol libre',
    await f.evaluate(() => __g().dev.fly === true && __g().flying())
  );
  const y0 = await f.evaluate(() => __g().sim.hero.y);
  await pd('pointerdown');
  await p.waitForTimeout(700);
  const y1 = await f.evaluate(() => __g().sim.hero.y);
  await pd('pointerup');
  ok('vol libre : Saut tenu fait monter le héros (' + y0.toFixed(1) + ' → ' + y1.toFixed(1) + ' m)', y1 > y0 + 1);
  await pd('pointerdown');
  await pd('pointerup');
  await pd('pointerdown');
  await pd('pointerup');
  await p.waitForTimeout(150);
  ok('deux autres appuis : le vol est coupé', await f.evaluate(() => __g().dev.fly === false));
  await p.context().close();

  // ---------- 2. à deux : Ana (hôte) et Bob, qui rejoint pendant la vague 4 ----------
  const MAXE = 2800;
  const A = await ouvre('Ana', { heros: 'feu', multi: { nom: 'Ana', depuis: 1, max: MAXE } });
  const fa = fr(A);
  const gae = (pg, fn, a) => fr(pg).evaluate(fn, a);
  // trois vagues vite jouées : on lance, on vide la vague, on attend la préparation
  const vague = async clear => {
    await gae(A, () => __g().send(['go']));
    await A.waitForTimeout(300);
    if (clear) {
      await gae(A, () => {
        const s = __g().sim;
        s.queue.length = 0;
        s.enemies.length = 0;
      });
      await A.waitForTimeout(300);
    }
  };
  await A.waitForTimeout(500);
  for (let k = 0; k < 3; k++) await vague(true);
  await vague(false); // la vague 4 est en cours
  const wA = await gae(A, () => ({ w: __g().sim.wave, ph: __g().sim.phase }));
  ok('Ana : la vague 4 est en cours (vague ' + wA.w + ', ' + wA.ph + ')', wA.w === 4 && wA.ph === 'wave', wA);
  const Bp = await ouvre('Bob', { heros: 'terre', multi: { nom: 'Bob', depuis: 2, max: MAXE } });
  let go = true;
  const lit = pg => pg.evaluate(() => window.__etat).catch(() => null);
  const donne = (pg, e, id, nom, heros, moi) =>
    pg
      .evaluate(
        o =>
          IleDesCinq.pairs(o.e ? [{ id: o.id, nom: o.nom, heros: o.heros, etat: JSON.parse(o.e) }] : [], {
            id: o.moi,
            nom: 'x',
            depuis: 1
          }),
        { e, id, nom, heros, moi }
      )
      .catch(() => {});
  const facteur = (async () => {
    while (go) {
      const ea = await lit(A),
        eb = await lit(Bp);
      await donne(A, eb, 'B', 'Bob', 'terre', 'A');
      await donne(Bp, ea, 'A', 'Ana', 'feu', 'B');
      await new Promise(r => setTimeout(r, 100));
    }
  })();
  await Bp.waitForTimeout(2500);
  let sb = await gae(Bp, () => {
    const g = __g(),
      s = g.sim;
    return { client: !!s.client, wave: s.wave, ph: s.phase, n: g.net.n, jou: g.jou };
  });
  ok(
    "« Rejoindre » : Bob entre dans la partie d'Ana déjà lancée (invité, vague " +
      sb.wave +
      ', ' +
      sb.ph +
      ', ' +
      sb.n +
      ' joueurs)',
    sb.client && sb.wave === 4 && sb.ph === 'wave' && sb.n === 2,
    sb
  );
  ok(
    'Bob était là après le début de la vague 4 : elle ne compte pas pour lui',
    sb.jou.w.length === 0 && sb.jou.v0 && sb.jou.v0.wave === 4
  );
  // la vague 4 finit, la 5 démarre (Bob la voit commencer), la 6 aussi ; Ana perd pendant la 6
  await gae(A, () => {
    const s = __g().sim;
    s.queue.length = 0;
    s.enemies.length = 0;
  });
  await A.waitForTimeout(700);
  await vague(true);
  await vague(false);
  await A.waitForTimeout(400);
  const wB = await gae(Bp, () => ({ w: __g().sim.wave, jou: __g().jou.w.join() }));
  ok(
    "Bob compte les vagues qu'il a vues démarrer (vague " + wB.w + ', comptées : ' + wB.jou + ')',
    wB.w === 6 && wB.jou === '5,6',
    wB
  );
  // des ennemis tués : deux par Ana (« h »), un par Bob (son identifiant chez l'hôte)
  let nEn = 0;
  for (let k = 0; k < 40 && nEn < 3; k++) {
    await A.waitForTimeout(200);
    nEn = await gae(A, () => __g().sim.enemies.length);
  }
  await gae(A, () => {
    const E = __g().sim.enemies;
    E.slice(0, 3).forEach((e, i) => {
      e.hp = 0;
      e.lw = i === 0 ? 'Bterre' : 'h';
    });
  });
  await A.waitForTimeout(300);
  const kBy = await gae(A, () => __g().sim.kBy);
  ok(
    "l'hôte compte les ennemis tués par joueur (" + JSON.stringify(kBy) + ')',
    kBy && kBy.Bterre === 1 && kBy.h === 2,
    kBy
  );
  await gae(A, () => {
    __g().sim.core = 0;
  });
  await A.waitForTimeout(1500);
  const finA = (await msgs(A, 'fin'))[0],
    finB = (await msgs(Bp, 'fin'))[0];
  ok(
    'Ana (hôte, arrivée au début) : « fin » sans champ joue, ' + (finA && finA.passees) + ' vagues passées',
    finA && finA.passees === 5 && finA.joue === undefined && finA.boss === 0
  );
  ok(
    'Bob (arrivé pendant la vague 4) : « fin » avec joue = ' +
      JSON.stringify(finB && finB.joue) +
      ', passees ' +
      (finB && finB.passees) +
      ' (la vague 5 seule), unités ' +
      (finB && finB.unites) +
      ', invité',
    finB &&
      finB.joue &&
      finB.joue.debut === 5 &&
      finB.joue.n === 2 &&
      finB.joue.total === 6 &&
      finB.passees === 1 &&
      finB.unites >= 1 &&
      finB.unites <= 2 &&
      finB.invite === true
  );
  const tard = await txt(fr(Bp), '.fin-tard');
  ok(
    "l'écran de Bob dit l'encadré « " + tard.slice(0, 80) + ' »',
    /Tu as rejoint à la vague 4 /.test(tard) && /2 vagues jouées sur 6/.test(tard) && /ces 2 vagues/.test(tard),
    tard
  );
  ok(
    "l'écran d'Ana n'a pas d'encadré",
    (await txt(fa, '.fin-tard')) === '' && /avec Bob/.test(await txt(fa, '[data-fin=sous]')),
    await txt(fa, '[data-fin=sous]')
  );
  await Bp.waitForTimeout(1200);
  await fr(Bp).evaluate(() =>
    document.querySelector('.fin-voile').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  );
  await Bp.waitForTimeout(300);
  await Bp.screenshot({ path: 'shots/fin-tard.png' });
  r = await rect(fr(Bp));
  ok("l'encadré « tard » et 5 lignes de gains tiennent sans défiler (844 × 390)", tient(r), r);
  // les stats : chacun voit les deux colonnes
  for (const [nom, pg] of [
    ['Ana', A],
    ['Bob', Bp]
  ]) {
    await tapFin(pg, '[data-fin-onglet=stats]');
    await pg.waitForTimeout(1200); // le temps que les stats de l'autre arrivent
    await fr(pg).evaluate(() => {
      const o = document.querySelector('[data-fin-onglet=gains]');
      o.click();
    });
    await pg.waitForTimeout(100);
    await tapFin(pg, '[data-fin-onglet=stats]');
    const T = await fr(pg).evaluate(() => {
      const t = document.querySelector('[data-fin=cmp]');
      return t ? [...t.rows].map(r => [...r.cells].map(c => c.textContent.trim())) : null;
    });
    const tt = T ? T.map(r => r.join(' / ')).join(' || ') : '';
    const lig = n => (T || []).find(r => r[0] === n) || [];
    ok(
      nom + " : l'onglet Stats compare les deux joueurs (" + tt.slice(0, 200) + ')',
      !!T &&
        T[0].length === 3 &&
        /Toi/.test(T[0][1]) &&
        /Ana|Bob/.test(T[0][2]) &&
        lig('Morts')
          .slice(1)
          .every(v => /^\d+$/.test(v)) &&
        lig('Vagues tenues')
          .slice(1)
          .every(v => /\d+ \/ 20/.test(v)),
      T
    );
    r = await rect(fr(pg));
    ok(nom + ' : le tableau tient sans défiler', tient(r), r);
    if (nom === 'Bob') await pg.screenshot({ path: 'shots/fin-stats2.png' });
  }
  const tA = await fr(A).evaluate(() =>
    [...document.querySelector('[data-fin=cmp]').rows].map(r => [...r.cells].map(c => c.textContent.trim()))
  );
  ok(
    'chez Ana : la ligne « Vagues tenues » donne 5 / 20 pour elle et 1 / 20 pour Bob',
    tA
      .find(x => x[0] === 'Vagues tenues')
      .slice(1)
      .join() === '5 / 20,1 / 20',
    tA
  );
  const col = (T, nom) => (T.find(x => x[0] === nom) || []).slice(1).join();
  ok('chez Ana : « Ennemis tués » = 2 pour elle, 1 pour Bob', col(tA, 'Ennemis tués') === '2,1', tA);
  const tB = await fr(Bp).evaluate(() =>
    [...document.querySelector('[data-fin=cmp]').rows].map(r => [...r.cells].map(c => c.textContent.trim()))
  );
  ok(
    "chez Bob : « Ennemis tués » = 1 pour lui, 2 pour Ana (lus dans le message de l'hôte)",
    col(tB, 'Ennemis tués') === '1,2',
    tB
  );
  // 667 × 375 à deux
  await Bp.setViewportSize({ width: 667, height: 375 });
  await Bp.waitForTimeout(300);
  await tapFin(Bp, '[data-fin-onglet=gains]');
  r = await rect(fr(Bp));
  ok('667 × 375 : gains + encadré « tard » tiennent', tient(r), r);
  await tapFin(Bp, '[data-fin-onglet=stats]');
  r = await rect(fr(Bp));
  ok('667 × 375 : le tableau à deux joueurs tient', tient(r), r);
  go = false;
  await facteur;
  console.log('ratés', bad, '· erreurs', errs.length);
  console.log(errs.join('\n'));
  await b.close();
  process.exit(bad ? 1 : 0);
})();
