// captures du menu des portails (V16.7) : l'accueil et chaque page des deux portails, l'accueil en multi, l'écran de chargement ; à comparer aux maquettes /home/claude/maquettes/portail-*.png
// usage : node tests/shotportail.js [largeur hauteur] [préfixe]   (défaut 844 390 shots/portail-) ; ≈ 15 s ; mktest.sh avant
const { chromium } = require('playwright');
const path = require('path');
const W = +process.argv[2] || 844,
  H = +process.argv[3] || 390,
  pre = process.argv[4] || 'shots/portail-';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save'))
      localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"last":"eau"}');
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(2000);
  const G = (f, a) => p.evaluate(f, a);
  await G(
    tl => {
      IleDesCinq.troisJs = tl;
    },
    'file://' + path.resolve('gfx/three-lite.js')
  );
  // une sauvegarde d'exemple : campagne avancée, un bonus préparé, des éléments achetés
  await G(() => {
    const g = __g(),
      s = g.save;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    s.camp = { eau: 4, feu: 2, elec: 1 };
    s.stage = 'feu3';
    s.mode = 'normal';
    s.prep = { aff: 10, prov: 20 };
    s.hek = { eau: ['eau', 'feu'] };
    s.hel = { eau: 'eau' };
    s.wek = { pistolet: ['eau', 'feu'], sniper: ['feu'] };
    s.wel = { pistolet: 'eau', sniper: 'feu' };
    s.last = 'eau';
    s.toit = { r: 2, sel: 3 };
    s.rec = s.rec || {};
    s.rec.toit = 7;
    s.ma = { eau: 2 };
    s.hl.eau.v4 = 2;
    s.hl.eau.k1 = 1;
    s.wl.pistolet.d1 = 2;
    s.wl.pistolet.c1 = 1;
    s.ars = { ile: ['pistolet', 'assaut', 'sniper'], toit: ['pistolet', 'assaut', 'sniper'] };
    g.persist();
    g.lobSync();
  });
  const sh = async n => {
    await p.waitForTimeout(450);
    await p.screenshot({ path: pre + n + '.png' });
  };
  const page = async (j, pg) => {
    await G(
      ([j, pg]) => {
        __g().PORTAILMENU.aller(document.getElementById(j === 'ile' ? 'start' : 'toitV'), pg);
      },
      [j, pg]
    );
  };
  await G(() => __g().portailOpen('ile'));
  await sh('a1b');
  for (const [n, pg] of [
    ['hp', 'heros'],
    ['a2', 'armes'],
    ['pc', 'partie'],
    ['bo', 'bonus'],
    ['ai', 'aide']
  ]) {
    await page('ile', pg);
    await sh(n);
  }
  await page('ile', 'partie');
  await G(() => {
    document.querySelector('#start .pm-seg button[data-t=libre]').click();
  });
  await sh('pl');
  await G(() => {
    document.getElementById('start').hidden = true;
    __g().toitOpen();
  });
  await sh('t-a1b');
  for (const [n, pg] of [
    ['t-hp', 'heros'],
    ['t-a2', 'armes'],
    ['t-pt', 'partie'],
    ['t-bo', 'bonus'],
    ['t-ai', 'aide']
  ]) {
    await page('toit', pg);
    await sh(n);
  }
  await G(() => {
    document.getElementById('toitV').hidden = true;
  });
  // l'accueil en multi : deux potes dans le salon, ouvert par « Rejoindre »
  await G(() => {
    const g = __g();
    g.PT.join = { jeu: 'ile', hote: { nm: 'Léa', pa: 'Campagne Feu · niveau 3' }, noms: ['Léa', 'Max'] };
    g.LN.up = true;
    g.net.room = g.net.room || { connected: () => true, peers: () => [], presence: () => Promise.resolve() };
    g.LN.list = [
      { me: 1, nm: '', el: 'eau', ee: 'eau', st: 'lob' },
      { nm: 'Léa', el: 'terre', ee: 'terre', st: 'play', ar: ['assaut', 'pompe'] },
      { nm: 'Max', el: 'feu', ee: 'feu', st: 'play', ar: ['sniper'] }
    ];
    g.portailOpen('ile', '', g.PT.join);
  });
  await sh('mu');
  await G(() => {
    const g = __g();
    document.getElementById('start').hidden = true;
    g.PT.join = null;
    g.LN.list = [];
    g.ptCharge('ile', 'eau');
  });
  await sh('ch');
  console.log('erreurs', errs.length);
  console.log(errs.slice(0, 6).join('\n'));
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
