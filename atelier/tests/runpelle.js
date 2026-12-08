// (V19.18) La Pelle sur son île d'essai (lobby/pelle.js) : Sculpter / Peindre, la taille du pinceau, Lisser, peindre le sol (sauvegardé dans save.peint et relu),
// peindre en marchant, Annuler ; sur une vraie île, le menu d'avant.
// usage : ./mktest.sh puis node tests/runpelle.js   (≈ 10 s)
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
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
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
  const chips = () => G(() => [...document.querySelectorAll('.ath-sous .ath-chip')].map(b => b.dataset.k));
  // 1. une vraie île : le menu d'avant
  await G(() => {
    document.getElementById('premV').hidden = true;
    __g().lobTool('pelle');
  });
  const c0 = await chips();
  ok('vraie île : le menu d’avant (pas de Peindre)', c0.includes('up') && !c0.includes('p:peindre'), c0);
  // 2. son île d'essai
  await G(() => {
    const g = __g();
    window.ESSAI.essai = () => ({ sorte: 'mien', depart: 'max' });
    g.lobTool('main');
    g.lobTool('pelle');
  });
  const c1 = await chips();
  ok(
    'île d’essai : Sculpter, Peindre, Lisser, Pinceau',
    ['p:sculpter', 'p:peindre', 'lisse', 'p:taille'].every(k => c1.includes(k)),
    c1
  );
  const t = await G(() => {
    const g = __g(),
      o = [g.pelleRayon()];
    g.pelleChoix('p:taille');
    o.push(g.pelleRayon());
    g.pelleChoix('p:taille');
    o.push(g.pelleRayon());
    g.pelleChoix('p:taille');
    o.push(g.pelleRayon());
    return o;
  });
  // (V19.22) après le grand, les géants : ×4, ×5, ×6, ×10, ×15, ×16, ×32 (25,6 à 204,8 m)
  ok('Pinceau : moyen, grand, ×4, ×5', t[0] === 6.4 && t[1] === 12 && t[2] === 25.6 && t[3] === 32, t);
  const tg = await G(() => __g().PELLE_R.slice(3));
  ok('Pinceau : toutes les tailles, jusqu’à ×32', JSON.stringify(tg) === '[25.6,32,38.4,64,96,102.4,204.8]', tg);
  await G(() => {
    const g = __g();
    while (g.PELLE.taille !== 1) g.pelleChoix('p:taille');
  });
  // un point libre de l'île (loin du village)
  const P = [-120, 50];
  // peindre du sable
  const pe = await G(P => {
    const g = __g();
    g.pelleChoix('p:peindre');
    g.pelleChoix('p:c1');
    const ch = g.pelleCoup(P[0], P[1], true);
    let n = 0;
    for (let i = 0; i < g.PEINT.length; i++) if (g.PEINT[i] === 1) n++;
    return {
      ch,
      n,
      sauve: g.save.peint,
      annul: g.PELLE.annul.length,
      chips: [...document.querySelectorAll('.ath-sous .ath-chip')].map(b => b.dataset.k)
    };
  }, P);
  ok('Peindre : du sable autour du point visé', pe.ch && pe.n >= 6 && pe.n < 20, pe.n);
  ok('le sol peint est sauvegardé (court)', typeof pe.sauve === 'string' && pe.sauve.length < 80, pe.sauve);
  ok('Annuler apparaît', pe.chips.includes('p:annul'), pe.chips);
  const rl = await G(() => {
    const g = __g(),
      a = g.peintTexte();
    g.peintLire(a);
    return a === g.peintTexte();
  });
  ok('le sol peint se relit tel quel', rl);
  // peindre en marchant : un chemin de pavés (le même coup tant que le doigt reste posé)
  const ch = await G(P => {
    const g = __g();
    g.pelleChoix('p:c3');
    const n0 = g.PELLE.annul.length;
    g.pelleCoup(P[0], P[1] + 20, true);
    for (let d = 4; d <= 40; d += 4) g.pelleCoup(P[0] + d, P[1] + 20);
    let n = 0;
    for (let i = 0; i < g.PEINT.length; i++) if (g.PEINT[i] === 3) n++;
    return { n, coups: g.PELLE.annul.length - n0 };
  }, P);
  ok('peindre en marchant : un chemin de pavés, un seul coup à annuler', ch.n > 40 && ch.coups === 1, ch);
  const an = await G(() => {
    const g = __g();
    g.pelleChoix('p:annul');
    let n3 = 0,
      n1 = 0;
    for (let i = 0; i < g.PEINT.length; i++) {
      if (g.PEINT[i] === 3) n3++;
      if (g.PEINT[i] === 1) n1++;
    }
    return { n3, n1 };
  });
  ok('Annuler : le chemin s’en va, le sable reste', an.n3 === 0 && an.n1 > 0, an);
  // sculpter : monter puis lisser
  const sc = await G(P => {
    const g = __g(),
      h = () => g.hAt(P[0], P[1]);
    g.pelleChoix('p:sculpter');
    g.LB.mode = 'up';
    while (g.PELLE.taille !== 0) g.pelleChoix('p:taille'); // petit
    const h0 = h();
    g.pelleCoup(P[0], P[1], true);
    g.pelleCoup(P[0], P[1]);
    const h1 = h();
    g.LB.mode = 'lisse';
    g.pelleChoix('p:taille'); // moyen
    for (let k = 0; k < 6; k++) g.pelleCoup(P[0], P[1], k === 0);
    const h2 = h();
    g.pelleChoix('p:annul');
    g.pelleChoix('p:annul');
    return { h0, h1, h2, h3: h() };
  }, P);
  ok('Monter : une bosse', sc.h1 > sc.h0 + 1, sc);
  ok('Lisser : la bosse s’adoucit', sc.h2 < sc.h1 - 0.3, sc);
  ok('Annuler deux fois : le sol d’avant', Math.abs(sc.h3 - sc.h0) < 0.01, sc);
  ok('aucune erreur dans la page', !errs.length, errs);
  console.log(bad ? bad + ' raté(s)' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
