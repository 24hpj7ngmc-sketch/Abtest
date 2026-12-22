// (V21.4) LA ROUE sur son île d'essai (commun/roue.js, lobby/roue.js) : le bouton à la place de la barre d'outils et du sélecteur d'armes ; garder, glisser, lâcher ;
// un appui court : l'arme suivante ; chaque part (Main, Bâtiments, Décors, Déplacer, Pelle, Vue d'en haut) ; l'arc qui tourne au bout ; après la roue : Poser, Tourner,
// Annuler, les boutons de combat cachés ; l'arme en main devant une porte : Ouvrir ; une vraie île garde la barre d'avant.
// (V25.6) le centre = la main vide ; « Armes » = la dernière arme ; « L'île » (lobby/ile-zero.js) : rester 1 seconde sur la case, les cinq actions puis Annuler, l'île à
// plat après un rechargement (2e partie : l'île d'essai au maximum, avec les packs).
// usage : ./mktest.sh puis node tests/runroue.js   (≈ 1 min ; SEUL=geste : 10 s, SEUL=ile : 50 s)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const seul = process.env.SEUL || '';
async function gestes() {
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
  // 7. la Pelle : Verser, puis Creuser ; ce qui défait toute l'île n'y est plus (V25.6 : la part « L'île »)
  const pe = await G(() => {
    const g = __g();
    g.roueChoix('pelle', 'verser');
    const a = [g.PELLE.tab, g.PELLE.eau];
    g.roueChoix('pelle', 'down');
    const b = [g.PELLE.tab, g.LB.mode];
    return {
      a,
      b,
      tool: g.LB.tool,
      pelle: g.roueArc('pelle').items.map(i => i.id),
      ile: g.roueArc('ile').items.map(i => i.id + ':' + i.tenir)
    };
  });
  ok(
    'Pelle : Verser (l’eau), Creuser',
    pe.a.join() === 'eau,verser' && pe.b.join() === 'sculpter,down' && pe.tool === 'pelle',
    pe
  );
  ok(
    'l’arc de la Pelle n’a plus que ses 8 gestes ; « L’île » a les cinq cases, 1 seconde chacune',
    pe.pelle.join() === 'up,down,flat,lisse,peindre,verser,eponger,source' &&
      pe.ile.join() === 'sans:1000,plat:1000,zero:1000,eau:1000,base:1000',
    pe
  );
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
    'Armes : l’arme lâchée est en main (avec les photos des armes)',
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
  // 12. (V25.6) lâcher au centre : la main vide ; le centre et la fiche le disent
  const ouvre = async () => {
    await p.mouse.move(bt.x, bt.y);
    await p.mouse.down();
    await p.waitForTimeout(320);
    return G(() => __g().ROUE.R.etat());
  };
  const vers = async (id, j, e) => {
    // de la part à la case, en suivant l'arc comme un doigt
    const q = await G(id => __g().ROUE.R.ou(id), id);
    await p.mouse.move(bt.x + dg(q, e)[0], bt.y + dg(q, e)[1], { steps: 4 });
    if (j === undefined) return;
    let a = q;
    for (const k of [2, j]) {
      const c = await G(([id, k]) => __g().ROUE.R.ou(id, k), [id, k]);
      await va(a, c, e, 4);
      a = c;
    }
    const d = dg(a, e);
    return [bt.x + d[0], bt.y + d[1]];
  };
  await p.mouse.up();
  await G(() => __g().lobTool('arme'));
  const ec = await ouvre();
  await p.mouse.up();
  const mc = await G(() => ({ tool: __g().LB.tool, ouverte: __g().ROUE.R.ouverte() }));
  ok(
    'lâcher au centre : la main vide ; le centre dit « Main », la fiche « Main vide »',
    !ec.part && ec.centre === 'Main' && /Main vide/.test(ec.fiche) && mc.tool === 'main' && !mc.ouverte,
    [ec, mc]
  );
  // un geste coupé (pointercancel) ne choisit rien
  await G(() => __g().lobTool('arme'));
  await ouvre();
  const cc = await G(() => {
    const b = document.querySelector('.rr-bouton');
    for (let i = 0; i < 9; i++) b.dispatchEvent(new PointerEvent('pointercancel', { pointerId: i }));
    return { tool: __g().LB.tool, ouverte: __g().ROUE.R.ouverte() };
  });
  await p.mouse.up();
  ok('un geste coupé ne choisit rien', cc.tool === 'arme' && !cc.ouverte, cc);
  // 13. lâcher sur « Armes » : la dernière arme tenue
  await G(() => {
    __g().roueChoix('main', 'sniper');
    __g().lobTool('main');
  });
  const ea = await ouvre();
  await vers('main', undefined, ea);
  const ea2 = await G(() => __g().ROUE.R.etat());
  await p.mouse.up();
  const ma2 = await G(() => ({ tool: __g().LB.tool, w: __g().tWeap }));
  ok(
    'lâcher sur « Armes » : la dernière arme tenue',
    ea2.part === 'main' && !ea2.item && ma2.tool === 'arme' && ma2.w === 'sniper',
    [ea2, ma2]
  );
  // 14. « L'île » : chaque case à portée du pouce et dans l'écran ; 0,5 seconde : rien ; 1 seconde : fait, et le relâcher ne choisit rien d'autre
  const ei = await ouvre();
  const pts = [];
  for (let j = 0; j < 5; j++) {
    const q = await vers('ile', j, ei);
    const e = await G(() => __g().ROUE.R.etat().item);
    const c = await G(() => {
      const r = document.querySelector('.rr-it.sel').getBoundingClientRect();
      return [r.left, r.top, r.right, r.bottom];
    });
    pts.push([e, ...q.map(Math.round), ...c.map(Math.round)]);
  }
  ok(
    'les cinq cases de « L’île » : atteintes par le pouce, dans l’écran (844 × 390)',
    pts.map(q => q[0]).join() === 'sans,plat,zero,eau,base' &&
      pts.every(q => q[1] > 4 && q[1] < 840 && q[2] > 4 && q[2] < 386 && q[3] >= 0 && q[4] >= 0 && q[6] <= 390),
    pts
  );
  // (de retour au centre : le rond repart de zéro)
  await p.mouse.move(bt.x, bt.y);
  await vers('ile', 2, ei);
  await p.waitForTimeout(450);
  const e5 = await G(() => __g().ROUE.R.etat());
  const nv = await G(() => __g().save.vil.length);
  const barre = await G(() => (document.getElementById('ldvBarre') || { className: '' }).className);
  await p.mouse.up();
  const l5 = await G(() => ({
    n: __g().save.vil.length,
    sol0: !!__g().save.sol0,
    ouverte: __g().ROUE.R.ouverte(),
    annul: __g().ILEZ.annul.length,
    tool: __g().LB.tool,
    msg: document.querySelector('.ath').textContent.includes('Reste dessus 1 seconde')
  }));
  ok(
    'lâcher à 0,5 seconde : rien, « Reste dessus 1 seconde » ; la barre DEV est cachée pendant la roue',
    e5.item === 'zero' &&
      e5.tenu > 0.2 &&
      e5.tenu < 0.95 &&
      l5.n === nv &&
      !l5.sol0 &&
      !l5.ouverte &&
      !l5.annul &&
      l5.msg &&
      !/vu/.test(barre),
    [e5, nv, l5, barre]
  );
  const ej = await ouvre();
  await vers('ile', 2, ej);
  await p.waitForTimeout(1400);
  const f1 = await G(() => ({ ouverte: __g().ROUE.R.ouverte(), n: __g().save.vil.length, sol0: !!__g().save.sol0 }));
  await p.mouse.up();
  await p.waitForTimeout(200);
  const f2 = await G(() => ({ tool: __g().LB.tool, annul: __g().ILEZ.annul.length }));
  ok(
    'rester 1 seconde : fait tout de suite, la roue fermée ; relâcher ensuite ne choisit rien (l’arme reste en main)',
    !f1.ouverte && f1.n < nv && f1.sol0 && f2.tool === 'arme' && f2.annul === 1,
    [nv, f1, f2]
  );
  const ab = await G(() => {
    const e = document.querySelector('.rr-annul'),
      r = e.getBoundingClientRect(),
      x = r.x + r.width / 2,
      y = r.y + r.height / 2;
    const croise = [...document.querySelectorAll('.ath-pads .pad')].filter(o => {
      const q = o.getBoundingClientRect();
      if (o === e || !q.width || getComputedStyle(o).visibility === 'hidden' || o.closest('#padMain')) return false;
      return Math.hypot(q.x + q.width / 2 - x, q.y + q.height / 2 - y) < (q.width + r.width) / 2 - 1;
    });
    return {
      croise: croise.map(o => o.id || o.className),
      hidden: e.hidden,
      x,
      y,
      dessus: e.contains(document.elementFromPoint(x, y)),
      t: e.textContent
    };
  });
  await p.mouse.click(ab.x, ab.y);
  const f3 = await G(() => ({
    n: __g().save.vil.length,
    sol0: !!__g().save.sol0,
    cache: document.querySelector('.rr-annul').hidden
  }));
  ok(
    'Annuler se voit avec l’arme en main, sans toucher un autre bouton, et rend tout d’un appui',
    !ab.hidden && ab.dessus && !ab.croise.length && f3.n === nv && !f3.sol0 && f3.cache,
    [ab, f3]
  );
  // 15. les mêmes actions au menu DEV (Construire, « L'île ») : le rouge demande deux appuis ; Annuler rend tout ; grisé sans rien à annuler
  await p.waitForTimeout(500); // (lGuard : 450 ms sans clic après un bouton de l'écran)
  const dv = await G(() => {
    const g = __g(),
      P = document.getElementById('lDevP'),
      b = k => P.querySelector('[data-a="il:' + k + '"]'),
      n = () => g.save.vil.length;
    g.save.dev = true;
    g.save.devOng = 'co';
    P.hidden = false;
    g.ldevDraw();
    const r = {
      ids: ['sans', 'plat', 'zero', 'eau', 'base', 'annul'].map(k => !!b(k)),
      gris0: b('annul').disabled,
      n0: n()
    };
    b('zero').click();
    r.n1 = n();
    r.sur = b('zero').textContent;
    b('zero').click();
    r.n2 = n();
    r.plat = !!g.save.sol0;
    r.gris1 = b('annul').disabled;
    b('annul').click();
    r.n3 = n();
    r.plat2 = !!g.save.sol0;
    r.gris2 = b('annul').disabled;
    P.hidden = true;
    return r;
  });
  ok(
    'menu DEV, « L’île » : cinq actions et Annuler ; Île à zéro au second appui, Annuler rend tout',
    dv.ids.every(Boolean) &&
      dv.gris0 &&
      dv.n1 === dv.n0 &&
      /Sûr/.test(dv.sur) &&
      dv.n2 < dv.n0 &&
      dv.plat &&
      !dv.gris1 &&
      dv.n3 === dv.n0 &&
      !dv.plat2 &&
      dv.gris2,
    dv
  );
  ok('aucune erreur dans la page', !errs.length, errs);
  await b.close();
  return bad;
}
// ------------------------------------------------------------------ 2) l'île d'essai au maximum : les cinq cases, Annuler, le rechargement
async function ile() {
  const RACINE = path.resolve(__dirname, '..', '..'),
    page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8'),
    b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    p = await (await b.newContext({ viewport: { width: 420, height: 200 }, hasTouch: true, isMobile: true })).newPage(),
    errs = [];
  let bad = 0;
  const ok = (nom, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok   ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  p.on('pageerror', e => errs.push(e.message.slice(0, 300)));
  await p.route('http://jv.test/**', r => {
    const u = decodeURIComponent(new URL(r.request().url()).pathname),
      f = path.join(RACINE, u);
    if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
    if (!f.startsWith(path.join(RACINE, 'packs')) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
  const S = { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true, gold: 1000, az: 500, mb: 500 };
  await p.addInitScript(
    init => {
      if (!localStorage.getItem('ile5-nom')) {
        localStorage.setItem('ile5-nom', 'Fred');
        for (const k in init) localStorage.setItem(k, typeof init[k] === 'string' ? init[k] : JSON.stringify(init[k]));
      }
      window.__nuage = false;
      window.__nosel = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = window.__noguide = true;
      window.__novisiteur = window.__nocompteur = true;
      window.__packsURL = '/packs/';
    },
    {
      'ile5-save': S,
      'ile5-essais': [{ id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1', cree: Date.now() }],
      'ile5-actif': 'e1',
      'ile5-slot/vraie/ile5-save': S,
      'ile5-apres': { max: 1 }
    }
  );
  const pret = async () => {
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
    await p.waitForFunction(() => __g().PKS.on && __g().PKS.foret && __g().L3.plan, null, { timeout: 120000 });
    await p.waitForTimeout(1500);
  };
  await p.goto('http://jv.test/jeu.html');
  await pret();
  // un décor payant, un coup de pinceau, une source, un creux : de quoi voir si tout revient
  const prep = await p.evaluate(() => {
    const g = __g();
    g.toutAuMax();
    g.save.vil.find(B => B.t === 'taverne').c = 700; // un bâtiment payé : son or est rendu par le rangement
    g.PELLE.tab = 'peindre';
    g.PELLE.peint = 2;
    g.pelleCoup(-90, 110, true);
    g.EAU.src.push([-90, 110]);
    g.EAU.dort = false;
    g.persist();
    // l'empreinte de l'île : bâtiments, places, relief, eau, peinture, or
    window.__emp = () => {
      const g = __g(),
        h = A => {
          let s = 0;
          for (let i = 0; i < A.length; i++) s = (s * 31 + Math.round(A[i] * 50)) | 0;
          return s;
        },
        s = g.save;
      return {
        vil: h(
          [...JSON.stringify(s.vil.map(B => [B.t, B.x, B.z, B.r, B.l, B.ch, B.c, B.el]))].map(c => c.charCodeAt(0))
        ),
        vues: g.vilV.size,
        b: JSON.stringify(Object.keys(s.l3.b).map(k => [k, s.l3.b[k].l, s.l3.b[k].fin])),
        port: s.l5 && s.l5.port && s.l5.port.l,
        places: g.L3.plan.map(S => S.id + Math.round(S.x) + ',' + Math.round(S.z)).join(),
        TH: h(g.TH),
        HTT: h(g.HTT),
        W: h(g.EAU.W),
        src: JSON.stringify(g.EAU.src),
        PEINT: h(g.PEINT),
        divers: JSON.stringify([
          s.sol0 || 0,
          s.cascP || 0,
          s.relief,
          s.reliefR,
          s.eauLac,
          (s.l3 && s.l3.cache) || 0,
          s.gold,
          s.az
        ])
      };
    };
    window.__vu = () => {
      const g = __g();
      let th = 0,
        eau = 0;
      for (const v of g.HTT) th = Math.max(th, Math.abs(v));
      for (const v of g.EAU.W) if (v > 0) eau++;
      return {
        haut: Math.round(th * 100) / 100,
        eau,
        src: g.EAU.src.length,
        vil: g.save.vil.map(B => B.t),
        bati: g.L3.plan.filter(S => g.l3B(S.id).l > 0).length,
        sites: Object.keys(g.LM.sites).length,
        sol0: !!g.save.sol0,
        gold: g.save.gold
      };
    };
    return window.__vu();
  });
  await p.waitForTimeout(2500);
  const v0 = await p.evaluate(() => window.__vu());
  ok(
    'l’île de départ : montagne, eau, bâtiments et places bâtis',
    v0.haut > 40 && v0.eau > 20 && v0.bati > 20 && v0.sites > 20,
    [prep, v0]
  );
  // chaque case : ce qu'elle fait, puis Annuler dans le même souffle (l'eau coule d'elle-même entre deux images)
  const fait = {};
  for (const k of ['sans', 'plat', 'zero', 'eau', 'base']) {
    const r = await p.evaluate(k => {
      const g = __g(),
        a = window.__emp();
      g.roueChoix('ile', k);
      const v = window.__vu();
      g.ileAnnuler();
      const z = window.__emp(),
        dif = Object.keys(a).filter(c => a[c] !== z[c]);
      return { v, dif, d: dif.map(c => [String(a[c]).slice(0, 200), String(z[c]).slice(0, 200)]) };
    }, k);
    fait[k] = r.v;
    ok('« ' + k + ' » puis Annuler : l’île est identique', !r.dif.length, r);
  }
  const reste = v => v.vil.filter(t => t !== 'atelier' && t !== 'carriere').length;
  ok(
    'Sans bâtiments : restent l’Atelier et une Carrière, places vidées, or rendu, le relief reste',
    !reste(fait.sans) &&
      fait.sans.vil.length === 2 &&
      !fait.sans.bati &&
      fait.sans.gold === v0.gold + 700 &&
      fait.sans.haut > 40,
    fait.sans
  );
  ok(
    'Île à plat : tout le sol à zéro (moins de 1 m sous les bâtiments), les bâtiments et les places restent, la source aussi',
    fait.plat.haut < 1 && fait.plat.vil.length === v0.vil.length && fait.plat.bati === v0.bati && fait.plat.src === 1,
    fait.plat
  );
  ok(
    'Île à zéro : plate, vide, sans eau',
    fait.zero.haut < 1 && !reste(fait.zero) && !fait.zero.bati && !fait.zero.eau && !fait.zero.src,
    fait.zero
  );
  ok(
    'Vider l’eau : plus d’eau ni de source, le reste ne bouge pas',
    !fait.eau.eau && !fait.eau.src && fait.eau.bati === v0.bati,
    fait.eau
  );
  ok('Relief de base : la montagne est là', fait.base.haut > 40, fait.base);
  // l'île à plat après un rechargement : toujours plate, sans lac, les places au même endroit ; pas de chantier après « Île à zéro »
  const pl = await p.evaluate(() => {
    __g().roueChoix('ile', 'plat');
    return window.__emp().places;
  });
  const emp = await p.evaluate(() => [window.__emp.toString(), window.__vu.toString()]);
  await p.waitForTimeout(1200);
  await p.reload();
  await pret();
  await p.evaluate(([a, b]) => {
    window.__emp = eval('(' + a + ')');
    window.__vu = eval('(' + b + ')');
  }, emp);
  const r1 = await p.evaluate(() => ({
    v: window.__vu(),
    places: window.__emp().places,
    peint: (__g().save.peint || '').length
  }));
  ok(
    'après un rechargement : toujours à plat, les bâtiments des places au même endroit, la peinture et la source gardées',
    r1.v.haut < 1 && r1.v.sol0 && r1.places === pl && r1.v.bati === v0.bati && r1.peint > 0 && r1.v.src === 1,
    [r1, pl]
  );
  await p.evaluate(() => __g().roueChoix('ile', 'zero'));
  await p.waitForTimeout(1500);
  const z1 = await p.evaluate(() => window.__vu());
  ok('Île à zéro : plus aucun chantier sur les places', !z1.sites && z1.haut < 1, z1);
  // « Relief de base » : tout revient ; après un rechargement, les collines ne s'ajoutent pas une deuxième fois
  await p.evaluate(() => __g().roueChoix('ile', 'base'));
  await p.waitForTimeout(1500);
  // la somme du relief du joueur (la sauvegarde l'arrondit au quart de mètre)
  const som = () => p.evaluate(() => __g().TH.reduce((s, v) => s + Math.abs(v), 0));
  const b1 = { v: await p.evaluate(() => window.__vu()), TH: await som() };
  await p.reload();
  await pret();
  await p.evaluate(b => (window.__vu = eval('(' + b + ')')), emp[1]);
  const b2 = { v: await p.evaluate(() => window.__vu()), TH: await som() };
  ok(
    '« Relief de base » : montagne et lac revenus, champ effacé ; le relief ne change plus au rechargement',
    b1.v.haut > 40 &&
      b1.v.eau > 20 &&
      !b1.v.sol0 &&
      !b2.v.sol0 &&
      Math.abs(b1.TH - b2.TH) < b1.TH * 0.02 &&
      !b2.v.sites,
    [b1, b2]
  );
  ok('aucune erreur dans la page (île d’essai)', !errs.length, errs);
  await b.close();
  return bad;
}
(async () => {
  const R = await Promise.all([seul === 'ile' ? 0 : gestes(), seul === 'geste' ? 0 : ile()]),
    bad = R[0] + R[1];
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est bon');
  process.exit(bad ? 1 : 0);
})();
