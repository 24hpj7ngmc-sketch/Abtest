// (V21.4) LA ROUE sur son île d'essai (commun/roue.js, lobby/roue.js) : le bouton à la place de la barre d'outils et du sélecteur d'armes ; garder, glisser, lâcher ;
// un appui court : l'arme suivante ; chaque part (Main, Bâtiments, Décors, Déplacer, Pelle, Vue d'en haut) ; l'arc qui tourne au bout ; après la roue : Poser, Tourner,
// Annuler, les boutons de combat cachés ; l'arme en main devant une porte : Ouvrir ; une vraie île garde la barre d'avant.
// usage : ./mktest.sh puis node tests/runroue.js   (≈ 15 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0;
  const ok = (nom, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok   ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nohv = true;
    window.__noguide = true;
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(1200);
  const G = (f, a) => p.evaluate(f, a);
  const vu = sel =>
    G(s => {
      const e = document.querySelector(s);
      return !!e && !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
    }, sel);
  // 1. une vraie île : la barre d'avant, pas de roue
  await G(() => {
    document.getElementById('premV').hidden = true;
  });
  await p.waitForTimeout(200);
  const v0 = { barre: await vu('.ath-outils'), roue: await vu('.rr-bouton') };
  ok('vraie île : la barre Main | Marteau | Pelle, pas de roue', v0.barre && !v0.roue, v0);
  // son île d'essai
  await G(() => {
    window.ESSAI.essai = () => ({ sorte: 'mien', depart: 'max' });
    __g().save.wown = { assaut: 1, sniper: 1 }; // trois armes à soi (le pistolet est à tout le monde)
    __g().lobTool('arme');
  });
  await p.waitForTimeout(300);
  const v1 = {
    roue: await vu('.rr-bouton'),
    barre: await vu('.ath-outils'),
    armes: await vu('.ath-armes'),
    sous: await vu('.ath-sous'),
    ult: await vu('#bUlt'),
    dev: await G(() => document.getElementById('bDev').parentNode.className)
  };
  ok(
    'île d’essai : LA ROUE en haut à droite, plus de barre ni de sélecteur d’armes en haut à droite',
    v1.roue && !v1.barre && !v1.armes && !v1.sous && v1.ult,
    v1
  );
  const bt = await G(() => {
    const r = document.querySelector('.rr-bouton').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width };
  });
  ok(
    'le bouton est en haut à droite, sous le bouton du menu',
    bt.x > 844 * 0.8 && bt.y > 60 && bt.y < 390 * 0.4 && bt.w >= 70,
    bt
  );
  // 2. un appui court : l'arme suivante
  const w0 = await G(() => __g().tWeap);
  await p.mouse.move(bt.x, bt.y);
  await p.mouse.down();
  await p.waitForTimeout(60);
  await p.mouse.up();
  const w1 = await G(() => ({ w: __g().tWeap, ouverte: __g().ROUE.R.ouverte(), tool: __g().LB.tool }));
  ok('un appui court : l’arme suivante, la roue ne s’ouvre pas', w1.w !== w0 && !w1.ouverte && w1.tool === 'arme', [
    w0,
    w1
  ]);
  // 3. garder, glisser, lâcher : Bâtiments, la 2e case (Mine d'étoiles)
  const pos = await G(() => {
    const R = __g().ROUE.R;
    return { k: 0.9, bat: R.ou('bat'), mine: R.ou('bat', 0) };
  });
  await p.mouse.move(bt.x, bt.y);
  await p.mouse.down();
  await p.waitForTimeout(320);
  const e0 = await G(() => __g().ROUE.R.etat());
  ok(
    'garder le doigt : la roue s’ouvre au milieu de l’écran, rien de visé',
    e0.ouverte && !e0.part && e0.cx > 250 && e0.cx < 480,
    e0
  );
  // le doigt pour mettre le curseur en q (pixels depuis le centre de la roue, échelle 1) : le curseur va plus vite que le doigt, et plus encore du côté du bord de l'écran
  const dg = (q, e) => [(q[0] * e.k) / (q[0] > 0 ? e.g.d : e.g.gch), (q[1] * e.k) / (q[1] > 0 ? e.g.b : e.g.h)];
  // glisser le curseur de q0 à q1 (repère de la roue) en tournant autour du centre, comme un doigt qui suit les anneaux
  const va = async (q0, q1, e, n = 6) => {
    const a0 = Math.atan2(q0[1], q0[0]),
      r0 = Math.hypot(q0[0], q0[1]),
      r1 = Math.hypot(q1[0], q1[1]);
    let da = Math.atan2(q1[1], q1[0]) - a0;
    if (da > Math.PI) da -= 2 * Math.PI;
    if (da < -Math.PI) da += 2 * Math.PI;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (da * i) / n,
        r = r0 + ((r1 - r0) * i) / n,
        d = dg([r * Math.cos(a), r * Math.sin(a)], e);
      await p.mouse.move(bt.x + d[0], bt.y + d[1]);
    }
  };
  await p.mouse.move(bt.x + dg(pos.bat, e0)[0], bt.y + dg(pos.bat, e0)[1], { steps: 4 });
  const e1 = await G(() => __g().ROUE.R.etat());
  ok(
    'glisser vers Bâtiments : l’arc des bâtiments, Marchand en premier, 5 cases et « +8 › »',
    e1.part === 'bat' && /^Marchand/.test(e1.vis[0]) && e1.vis.length === 5 && /^\+\d+ ›$/.test(e1.puces[0] || ''),
    e1
  );
  const loin = await G(() => __g().ROUE.R.ou('bat', 1));
  await va(pos.bat, loin, e0, 3);
  await va(loin, pos.mine, e0, 4);
  const e2 = await G(() => __g().ROUE.R.etat());
  ok(
    'puis sur la 1re case : le Marchand, sa fiche (Gratuit)',
    e2.item === 'marchand' && /Marchand/.test(e2.fiche) && /\d+ m/.test(e2.fiche) && /Gratuit/.test(e2.fiche),
    e2
  );
  await p.mouse.up();
  const c1 = await G(() => ({
    tool: __g().LB.tool,
    item: __g().LB.item,
    B: !!__g().CONS.B,
    ouverte: __g().ROUE.R.ouverte()
  }));
  ok(
    'lâcher : le Marchand en main, à poser',
    c1.tool === 'marteau' && c1.item === 'marchand' && !c1.B && !c1.ouverte,
    c1
  );
  // 4. après la roue : Poser (vert), Tourner, la roue en petit, Ultime / Compétence / Sneak cachés
  await G(() => {
    __g().LB.sig = '';
  });
  await p.waitForTimeout(250);
  const v2 = await G(() => ({
    tir: document.getElementById('bFire').textContent,
    libre: document.getElementById('bFree').textContent,
    petit: document.querySelector('.rr-bouton').classList.contains('petit'),
    cl: __g().ath.racine.className
  }));
  v2.ult = await vu('#bUlt');
  v2.comp = await vu('#bAb');
  v2.sneak = await vu('#bSneak');
  ok(
    'bâtiment en main : Poser, Tourner, la roue en petit, Ultime, Compétence et Sneak cachés',
    /Poser/.test(v2.tir) && /Tourner/.test(v2.libre) && v2.petit && !v2.ult && !v2.comp && !v2.sneak,
    v2
  );
  // 5. Décors : un décor neuf, posé, puis Annuler
  const d = await G(() => {
    const g = __g();
    g.CONS.B && g.lobTool('arme');
    g.roueChoix('dec', 'caisses');
    const it = g.LB.item;
    g.LB.x = -120;
    g.LB.z = 60;
    g.LB.y = g.hAt(-120, 60);
    g.LB.yaw = 0;
    g.LB.pitch = -0.4;
    return it;
  });
  await p.waitForTimeout(250);
  const pose = await G(() => {
    const g = __g(),
      n0 = g.save.vil.length;
    g.consAct(1);
    const n1 = g.save.vil.length;
    g.roueTick(true);
    return { n0, n1, annul: !document.querySelector('.rr-annul').hidden };
  });
  await p.waitForTimeout(100);
  const an = await G(() => {
    const e = document.querySelector('.rr-annul'),
      r = e.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  });
  await p.mouse.click(an[0], an[1]);
  const pose2 = await G(() => __g().save.vil.length);
  ok(
    'Décors : les caisses se posent, Annuler (neutre, à côté) les retire',
    d === 'caisses' && pose.n1 === pose.n0 + 1 && pose.annul && pose2 === pose.n0,
    [d, pose, pose2]
  );
  // 6. Déplacer : rien de visé, Action ne fait rien (avant : ouvrait les décors)
  const dp = await G(() => {
    const g = __g();
    g.roueChoix('depl', null);
    g.LB.takeB = null;
    g.LB.takeP = false;
    g.consAct(1);
    return { tool: g.LB.tool, item: g.LB.item, act: g.roueActuel() };
  });
  ok(
    'Déplacer : le Marteau sans rien en main, Action ne bâtit rien',
    dp.tool === 'marteau' && !dp.item && dp.act === 'depl',
    dp
  );
  // 7. la Pelle : Verser, puis Creuser ; « Tout à plat » demande deux lâchers
  const pe = await G(() => {
    const g = __g();
    g.roueChoix('pelle', 'verser');
    const a = [g.PELLE.tab, g.PELLE.eau];
    g.roueChoix('pelle', 'down');
    const b = [g.PELLE.tab, g.LB.mode];
    const h0 = g.hAt(-90, 110);
    g.roueChoix('pelle', '!plat');
    const h1 = g.hAt(-90, 110);
    g.roueChoix('pelle', '!plat');
    return { a, b, h0, h1, h2: g.hAt(-90, 110), tool: g.LB.tool };
  });
  ok(
    'Pelle : Verser (l’eau), Creuser',
    pe.a.join() === 'eau,verser' && pe.b.join() === 'sculpter,down' && pe.tool === 'pelle',
    pe
  );
  ok(
    '« Tout à plat » : rien au premier lâcher, l’île à plat au second',
    pe.h1 === pe.h0 && Math.abs(pe.h2) < Math.abs(pe.h0) + 0.01,
    pe
  );
  // remettre le relief (Annuler)
  await G(() => {
    __g().pelleAnnuler && __g().pelleAnnuler();
  });
  // 8. Vue d'en haut : elle s'allume et garde l'outil
  const vh = await G(() => {
    const g = __g(),
      a = g.ARCH.on;
    g.roueChoix('vue', null);
    const r = { a, b: g.ARCH.on, tool: g.LB.tool };
    g.roueChoix('vue', null);
    r.c = g.ARCH.on;
    return r;
  });
  ok('Vue d’en haut : allumée puis éteinte, la Pelle reste en main', !vh.a && vh.b && !vh.c && vh.tool === 'pelle', vh);
  // 9. Main : une arme ; une arme pas à soi ne se prend pas
  const ma = await G(() => {
    const g = __g(),
      L = g.ARMES.filter(g.wOk),
      autre = g.ARMES.find(w => !g.wOk(w));
    g.roueChoix('main', L[0]);
    const r = { tool: g.LB.tool, w: __g().tWeap, w0: L[0] };
    if (autre) {
      g.roueChoix('main', autre);
      r.pasAMoi = __g().tWeap === L[0];
    } else r.pasAMoi = true;
    const A = g.roueArc('main');
    r.photos = A.items.filter(i => i.img).length;
    r.n = A.items.length;
    return r;
  });
  ok(
    'Main : l’arme lâchée est en main (avec les photos des armes)',
    ma.tool === 'arme' && ma.w === ma.w0 && ma.pasAMoi && ma.photos === ma.n,
    ma
  );
  // 10. l'arme en main devant un bâtiment : le petit bouton l'ouvre
  const po = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mairie');
    g.LB.x = B.x + 1;
    g.LB.z = B.z + 1;
    g.LB.y = g.hAt(B.x + 1, B.z + 1);
    g.LB.sig = '';
    return !!B;
  });
  await p.waitForTimeout(300);
  const po2 = await G(() => ({
    fk: __g().LB.fk,
    libre: document.getElementById('bFree').textContent,
    tir: document.getElementById('bFire').textContent
  }));
  ok(
    'l’arme en main près de la Mairie : Viser reste, le petit bouton dit Ouvrir',
    po && po2.fk === 4 && /Ouvrir/.test(po2.libre) && /Viser/.test(po2.tir),
    po2
  );
  // 11. l'arc qui tourne tout seul quand le doigt reste au bout
  await G(() => {
    const g = __g();
    g.LB.x = -120;
    g.LB.z = 60;
    g.LB.y = g.hAt(-120, 60);
  });
  await p.mouse.move(bt.x, bt.y);
  await p.mouse.down();
  await p.waitForTimeout(320);
  const fin = await G(() => __g().ROUE.R.ou('bat', 4.9));
  const eb = await G(() => __g().ROUE.R.etat());
  const fb = await G(() => {
    const r = document.querySelector('.rr-bouton').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  // dans la roue jusqu'à Bâtiments, puis le long de l'arc (comme un doigt) jusqu'au bout
  let qa = await G(() => __g().ROUE.R.ou('bat'));
  await p.mouse.move(bt.x + dg(qa, eb)[0], bt.y + dg(qa, eb)[1], { steps: 3 });
  for (const j of [1, 2, 4]) {
    const q = await G(j => __g().ROUE.R.ou('bat', j), j);
    await va(qa, q, eb, 3);
    qa = q;
  }
  await va(qa, fin, eb, 3);
  const df = dg(fin, eb);
  ok(
    'le bout de l’arc (en bas à droite) reste à portée du pouce, même parti du bord de l’écran',
    bt.x + df[0] < 844 - 4 && bt.y + df[1] < 390 - 4 && eb.g.d > 1.25,
    [bt, df, eb.g]
  );
  const t0 = await G(() => __g().ROUE.R.etat());
  await p.waitForTimeout(900);
  const t1 = await G(() => __g().ROUE.R.etat());
  ok(
    'au bout de l’arc : il tourne tout seul, « ‹ » apparaît de l’autre côté',
    t0.bout === 1 && t1.off >= 2 && t1.puces.some(s => s.startsWith('‹')),
    [t0, t1]
  );
  // lâcher au centre : rien ne change
  const tl = await G(() => __g().LB.tool);
  await p.mouse.move(bt.x, bt.y, { steps: 2 });
  await G(() => __g().ROUE.R.viser(0, 0));
  await p.mouse.up();
  const tl2 = await G(() => ({ tool: __g().LB.tool, ouverte: __g().ROUE.R.ouverte() }));
  ok('lâcher au centre : la roue se ferme, rien ne change', tl2.tool === tl && !tl2.ouverte, [tl, tl2]);
  // 12. lâcher sur « Main » (au milieu de la roue) : la main vide
  await G(() => {
    __g().roueChoix('main', __g().ARMES.filter(__g().wOk)[0]);
  });
  await p.mouse.move(bt.x, bt.y);
  await p.mouse.down();
  await p.waitForTimeout(320);
  const em = await G(() => __g().ROUE.R.etat());
  const qm = await G(() => __g().ROUE.R.ou('main'));
  await p.mouse.move(bt.x + dg(qm, em)[0], bt.y + dg(qm, em)[1], { steps: 4 });
  const em2 = await G(() => __g().ROUE.R.etat());
  await p.mouse.up();
  const mv = await G(() => ({ tool: __g().LB.tool, ouverte: __g().ROUE.R.ouverte() }));
  ok(
    'lâcher sur « Main » : la main vide (plus d’arme en main)',
    em2.part === 'main' && !em2.item && /Main vide/.test(em2.fiche) && mv.tool === 'main' && !mv.ouverte,
    [em2, mv]
  );
  ok('aucune erreur dans la page', !errs.length, errs);
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
