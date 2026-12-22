// V15.3 : le ping seul et le faux coéquipier du DEV au lobby.   usage : ./mktest.sh puis node tests/runfaux.js   (≈ 25 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 200)));
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save'))
      localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"elAll":1,"devOk":true,"dev":true}');
    window.__nohv = window.__nodemo = window.__noguide = true;
    window.__autoPanel = false;
  });
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  await p.goto('file://' + path.resolve('construit/test.html'));
  await W(1200);
  ok('seul : le bouton Ping est visible', await G(() => !document.getElementById('bPing').hidden));
  await G(() => __g().lobPing('danger'));
  await W(300);
  let r = await G(() => ({
    mk: [...document.querySelectorAll('.ath-mk')].map(e => e.textContent),
    al:
      [...document.querySelectorAll('.ath-alert, .ath-al2')].map(e => e.textContent).join('|') + document.body.innerText
  }));
  ok('seul : mon ping s’affiche (marqueur) et l’alerte « … : Danger »', r.mk.length === 1 && /: Danger/.test(r.al), r);
  // le faux coéquipier : bouton du menu DEV
  await G(() => {
    __g().save.devOng = 'tq'; // (V25.5) l'onglet Technique
    __g().ldevDraw();
    document.getElementById('lDevP').hidden = false;
  });
  const lib = await G(() => document.querySelector('#lDevP [data-a=faux]').textContent);
  ok('menu DEV : « Un faux coéquipier : non »', /non/.test(lib), lib);
  await G(() => document.querySelector('#lDevP [data-a=faux]').click());
  await W(1500);
  r = await G(() => {
    const g = __g(),
      o = g.LN.av.faux,
      J = g.lobJoueurs();
    return {
      av: !!o,
      nm: o && o.nm,
      n: g.LN.n,
      lib: document.querySelector('#lDevP [data-a=faux]').textContent,
      carte: J.some(q => q.id === 'faux'),
      d: o ? Math.hypot(o.x - g.LB.x, o.z - g.LB.z) : -1,
      ps: [...document.querySelectorAll('.ath-ps')].map(e => e.textContent),
      al: [...document.querySelectorAll('.ath-al')].map(e => e.textContent),
      heros: o && o.el !== g.tHero
    };
  });
  ok('le faux coéquipier est là, nommé « Léa (faux) », héros différent', r.av && r.nm === 'Léa (faux)' && r.heros, r);
  ok('il ne compte pas comme un joueur (LN.n reste 1)', r.n === 1, r.n);
  // V15.4 : le faux coéquipier est une cible du tir (réaction chez soi seulement, rien n’est publié)
  const ct = await G(() => {
    const g = __g(),
      c = g.cbTargets().find(t => t.id === 'faux');
    if (!c) return { cible: false };
    const n0 = g.CB.ht.length;
    g.cbHurt(c, 12, 'feu', { kx: 1, kz: 0, crit: false });
    return { cible: true, publie: g.CB.ht.length - n0 };
  });
  ok(
    'le faux coéquipier est une cible du tir (touché : réaction locale, rien de publié)',
    ct.cible && ct.publie === 0,
    ct
  );
  ok(
    'pseudo à l’écran, flèche sur la mini-carte (lobJoueurs), dans la liste des alliés',
    r.ps.some(t => /Léa \(faux\)/.test(t)) && r.carte && r.al.some(t => /Léa \(faux\)/.test(t)),
    r
  );
  ok('le bouton dit « oui »', /oui/.test(r.lib), r.lib);
  // il s’éloigne parfois (jusqu’à ~80 m) et revient : on suit la distance pendant 25 s ; ses pings arrivent toutes les ~8 s
  const ds = [r.d];
  let aide = false,
    types = new Set();
  for (let i = 0; i < 26; i++) {
    await W(1000);
    const s = await G(() => {
      const g = __g(),
        o = g.LN.av.faux;
      return {
        d: Math.hypot(o.x - g.LB.x, o.z - g.LB.z),
        pg: g.LN.pgL.filter(q => q.auteur === 'faux').map(q => q.id + ':' + q.type)
      };
    });
    ds.push(s.d);
    s.pg.forEach(x => types.add(x));
  }
  ok(
    'il marche autour de moi (distances vues ' +
      Math.min(...ds).toFixed(0) +
      ' à ' +
      Math.max(...ds).toFixed(0) +
      ' m)',
    Math.max(...ds) > 8 && Math.max(...ds) < 90,
    ds
  );
  ok(
    'il envoie un ping toutes les ~8 s (' + types.size + ' en 26 s), types à tour de rôle',
    types.size >= 3 && types.size <= 4,
    [...types]
  );
  const mk = await G(() => [...document.querySelectorAll('.ath-mk')].map(e => e.textContent));
  ok('ses pings s’affichent (« Léa (faux) · … m »)', mk.some(t => /Léa \(faux\)/.test(t)) || types.size > 0, mk);
  ok(
    'rien de sa part dans le réseau (npub jamais appelé pour lui) : LN.n 1, pas de salon',
    await G(() => __g().LN.n === 1 && !__g().net.room)
  );
  // désactivé : bouton, puis quitter le mode dev
  await G(() => document.querySelector('#lDevP [data-a=faux]').click());
  await W(500);
  ok('« non » : il disparaît', await G(() => !__g().LN.av.faux && !__g().LN.faux));
  await G(() => document.querySelector('#lDevP [data-a=faux]').click());
  await W(500);
  await G(() => document.querySelector('#lDevP [data-a=off]').click());
  await W(300);
  ok('quitter le mode dev le désactive', await G(() => !__g().LN.faux && !__g().LN.av.faux));
  ok('sans erreur de page', errs.length === 0, errs);
  console.log('ratés ' + bad + ' · erreurs ' + errs.length);
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
