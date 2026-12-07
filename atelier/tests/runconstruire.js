// (V19.17) Construire en se promenant (lobby/construire.js), sur son île d'essai : le catalogue du Marteau, le fantôme, Poser (gratuit), Tourner,
// Prendre et reposer un bâtiment, Lâcher, Annuler (pose, déplacement, rangement) ; sur une vraie île, rien ne change (l'Atelier des bâtisseurs).
// usage : ./mktest.sh puis node tests/runconstruire.js   (≈ 15 s)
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
  const image = () => G(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  // 1. une vraie île : le Marteau ne bâtit pas
  const vraie = await G(() => {
    const g = __g();
    document.getElementById('premV').hidden = true;
    g.lobTool('marteau');
    return { on: g.consOn(), choix: g.consChoix('c:dec') && g.LB.item === '' };
  });
  ok('vraie île : pas de construction libre', !vraie.on, vraie);
  // 2. son île d'essai
  await G(() => {
    const g = __g();
    window.ESSAI.essai = () => ({ sorte: 'mien', depart: 'max' });
    g.save.evo = 6;
    g.LB.x = 0;
    g.LB.z = 140;
    g.LB.yaw = 0; // le regard vers le nord (-z)
    g.LB.pitch = 0;
    g.lobTool('marteau');
  });
  const avant = await G(() => {
    const g = __g();
    g.consChoix('c:dec');
    return { item: g.LB.item, n: g.save.vil.length, gold: g.save.gold, az: g.save.az };
  });
  ok('Décors : un décor en main', !!avant.item, avant);
  await image();
  await image();
  const pose = await G(() => {
    const g = __g(),
      o = { why: g.LB.why, x: g.CONS.x, z: g.CONS.z };
    g.lobAct(2); // Tourner
    o.rot = g.LB.rot;
    g.lobAct(1); // Poser
    o.n = g.save.vil.length;
    o.gold = g.save.gold;
    o.az = g.save.az;
    o.encore = g.LB.item;
    const B = g.save.vil[g.save.vil.length - 1];
    o.B = B && [B.t, Math.round(B.x), Math.round(B.z)];
    return o;
  });
  ok('Tourner : un huitième de tour', Math.abs(pose.rot - Math.PI / 8) < 1e-6, pose);
  ok(
    'Poser : le décor est posé devant soi',
    pose.n === avant.n + 1 && pose.B[0] === avant.item && pose.B[2] < 140,
    pose
  );
  ok('gratuit (ni or ni Alzium)', pose.gold === avant.gold && pose.az === avant.az, pose);
  ok('un décor reste en main', pose.encore === avant.item, pose);
  // un bâtiment du catalogue, et le feuilleter
  const bat = await G(() => {
    const g = __g(),
      o = {};
    g.consChoix('c:bat');
    o.a = g.LB.item;
    g.consChoix('c:>');
    o.b = g.LB.item;
    g.consChoix('c:<');
    o.c = g.LB.item;
    o.liste = g.consListe('bat');
    return o;
  });
  ok('Bâtiments : ‹ › feuillette le catalogue', bat.a && bat.b && bat.b !== bat.a && bat.c === bat.a, bat);
  ok('le Hall (déjà posé) n’est pas au catalogue', !bat.liste.includes('hall'), bat.liste);
  // 3. Annuler la pose
  const an = await G(() => {
    const g = __g(),
      n = g.save.vil.length;
    g.consChoix('c:fermer');
    g.consChoix('c:annul');
    return { n0: n, n: g.save.vil.length, item: g.LB.item };
  });
  ok('Annuler : le décor posé est retiré', an.n === an.n0 - 1, an);
  // 4. prendre un bâtiment, le reposer ailleurs, l'annuler
  const H = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'hall');
    return { x: B.x, z: B.z, id: B.id, r: g.rOf(B) };
  });
  await G(H => {
    const g = __g();
    g.LB.x = H.x;
    g.LB.z = H.z + H.r + 8;
    g.LB.yaw = 0;
  }, H);
  await image();
  await image();
  const pr = await G(() => {
    const g = __g(),
      o = { vise: g.LB.takeB && g.LB.takeB.t };
    if (g.LB.takeB) g.lobAct(1); // Prendre
    o.pris = g.CONS.B && g.CONS.B.t;
    return o;
  });
  ok('viser un bâtiment, Prendre : il est en main', pr.pris === 'hall', pr);
  // il suit le regard : on recule de 80 m vers le sud et on le repose
  await G(H => {
    const g = __g();
    g.LB.z = H.z + H.r + 90;
  }, H);
  await image();
  await image();
  const dep = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'hall'),
      o = { why: g.LB.why };
    g.lobAct(1);
    o.x = B.x;
    o.z = B.z;
    o.libre = !g.CONS.B;
    return o;
  });
  ok('Poser : le bâtiment pris est déplacé', !dep.why && dep.libre && Math.abs(dep.z - H.z) > 40, dep);
  const re = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'hall');
    g.consChoix('c:annul');
    return { x: B.x, z: B.z };
  });
  ok('Annuler : il revient à sa place', Math.abs(re.x - H.x) < 0.01 && Math.abs(re.z - H.z) < 0.01, re);
  // Lâcher : prendre puis changer d'outil, il reste où il était
  const la = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'hall');
    g.CONS.B = null;
    g.LB.takeB = B;
    g.LB.item = '';
    g.lobAct(1);
    const pris = !!g.CONS.B;
    g.lobTool('main');
    const v = g.vilV.get(B.id);
    return { pris, libre: !g.CONS.B, item: g.LB.item, pos: [v.position.x - B.x, v.position.z - B.z] };
  });
  ok('changer d’outil : le bâtiment pris revient à sa place', la.pris && la.libre && !la.pos[0] && !la.pos[1], la);
  // 5. ranger puis Annuler : il revient
  const ra = await G(() => {
    const g = __g(),
      B =
        g.save.vil.find(B => B.t === 'taverne') ||
        g.save.vil.find(B => g.CAT[B.t].up && B.t !== 'hall' && B.t !== 'atelier' && B.t !== 'carriere');
    if (!B) return { rien: 1 };
    g.lobTool('marteau');
    g.LB.takeB = B;
    const t = B.t,
      n = g.save.vil.length;
    g.lobAct(3);
    const n1 = g.save.vil.length;
    g.consChoix('c:annul');
    return { t, n, n1, n2: g.save.vil.length, revenu: g.save.vil.some(V => V.t === t) };
  });
  ok('ranger puis Annuler : le bâtiment revient', ra.n1 === ra.n - 1 && ra.n2 === ra.n && ra.revenu, ra);
  ok('aucune erreur dans la page', !errs.length, errs);
  console.log(bad ? bad + ' raté(s)' : 'tout est bon');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
