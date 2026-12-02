// V3.12 (lobby V16.1, demande de Frédéric) : le menu commun de la grande carte (CARTEMENU), lignes comme avant qui ouvrent leur page : Paramètres (Son, Saut auto, Caméra, version),
// Partie (défenses auto en mode normal, Abandonner), Multi (les joueurs, « le multi se règle sur l’île ») ; plus d'« Outils dev ».
//   usage : ./mktest.sh puis node tests/runcartemenu.js   (SHOT=1 : captures dans shots/)
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ctx = await b.newContext(Object.assign({}, devices['iPhone 13 landscape']));
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  await p.addInitScript(
    o => {
      window.__noCiel = true;
      window.ILE_LOBBY = o;
      window.__msgs = [];
      const pm = window.postMessage.bind(window);
      window.postMessage = (m, q) => {
        if (m && m.ile) window.__msgs.push(m);
        return pm(m, q);
      };
    },
    { heros: 'terre', mode: 'normal', dev: true, devOk: true, reglages: { snd: false, aj: true, cam: 1.7 } }
  );
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(900);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ok = (n, c, d) => {
      if (!c) bad++;
      console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
    },
    tap = async s => {
      await p.locator(s).tap({ timeout: 4000 });
      await W(250);
    };
  const etat = () =>
    G(() => ({
      vue: (document.querySelector('#mapOpt [data-onglet-ouvert]') || { dataset: {} }).dataset.ongletOuvert,
      lignes: [...document.querySelectorAll('#mapOpt [data-onglet]')].map(b => b.querySelector('span').textContent),
      a: [...document.querySelectorAll('#mapOpt .cm-corps [data-a]')].map(b => b.dataset.a),
      ver: !!document.getElementById('mapVer'),
      coin: (() => {
        const v = document.getElementById('mapVer');
        if (!v) return false;
        const q = v.getBoundingClientRect();
        return q.right > innerWidth - 70 && q.top < 60 && q.width > 0 && /^V\d+\.\d+/.test(v.textContent);
      })(),
      txt: document.getElementById('mapOpt').innerText.replace(/\s+/g, ' ')
    }));
  ok(
    'les réglages du lobby sont repris : son coupé, caméra très rapide',
    await G(() => __g().save.snd === false && __g().save.cam === 1.7)
  );
  const tourne = await G(() => {
    const h = __g().sim.hero,
      y0 = h.yaw;
    __g().turn(100, 0);
    const d = y0 - h.yaw;
    h.yaw = y0;
    return d;
  });
  ok('la caméra tourne 1,7 fois plus vite', Math.abs(tourne - 0.55 * 1.7) < 1e-6, tourne);
  const dessus = () =>
    G(() =>
      [...document.querySelectorAll('#mapOpt [data-onglet], #mapOpt [data-a]')].every(e => {
        const r = e.getBoundingClientRect(),
          x = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return x === e || e.contains(x);
      })
    );
  await tap('#mini');
  let r = await etat();
  ok(
    'accueil : trois lignes Paramètres, Partie, Multi (comme avant)',
    r.vue === 'accueil' && r.lignes.join() === 'Paramètres,Partie,Multi' && /Multi seul/.test(r.txt) && r.coin,
    r
  );
  ok('rien de l’écran de jeu (mini-carte, DEV, joystick) par-dessus les lignes de l’accueil', await dessus());
  if (process.env.SHOT) await p.screenshot({ path: 'shots/ile-carte-accueil.png' });
  await tap('#mapOpt [data-onglet=param]');
  r = await etat();
  ok(
    'Paramètres : Son, Saut auto, Caméra et le numéro de version',
    r.vue === 'param' &&
      r.a.join() === 'snd,aj,cam' &&
      r.ver &&
      /Son coupé/.test(r.txt) &&
      /Caméra très rapide/.test(r.txt),
    r
  );
  ok('mode dev allumé : pas d’« Outils dev » dans la carte', !/Outils dev|Mode dev/.test(r.txt));
  ok('rien par-dessus « ‹ Retour », « Reprendre » et les lignes', await dessus());
  if (process.env.SHOT) await p.screenshot({ path: 'shots/ile-carte-parametres.png' });
  await tap('#mapOpt [data-a=snd]');
  await tap('#mapOpt [data-a=cam]');
  const m = await G(() => window.__msgs.filter(x => x.ile === 'reglages').pop());
  ok('Son activé et Caméra lente renvoyés au lobby', m && m.snd === true && m.cam === 0.7, m);
  await tap('#mapOpt [data-a=retour]');
  await tap('#mapOpt [data-onglet=zone]');
  r = await etat();
  ok('Partie (mode normal) : défenses auto', r.vue === 'zone' && r.a.join() === 'an,a1,a0' && r.coin, r);
  if (process.env.SHOT) await p.screenshot({ path: 'shots/ile-carte-partie.png' });
  await tap('#mapOpt [data-a=retour]');
  await tap('#mapOpt [data-onglet=multi]');
  r = await etat();
  ok(
    'Multi : moi, et « le multi se règle sur l’île »',
    r.vue === 'multi' && /\(toi\)/.test(r.txt) && /se règle sur l’île/.test(r.txt),
    r.txt
  );
  await tap('#mapOpt [data-a=retour]');
  // « Quitter | Reprendre » : la même case en bas de l'accueil (sa capture du 1/12)
  const bas = await G(() => {
    const q = document.querySelector('#mapOpt .cm-bas [data-a=quit]'),
      c = document.querySelector('#mapOpt .cm-bas [data-a=close]');
    return {
      q: q && q.textContent,
      c: c && c.textContent,
      gauche: !!(q && c && q.getBoundingClientRect().right <= c.getBoundingClientRect().left + 1)
    };
  });
  ok(
    'accueil : « Quitter » à gauche de « Reprendre », dans la même case',
    bas.q === 'Quitter' && bas.c === 'Reprendre' && bas.gauche,
    bas
  );
  if (process.env.SHOT) await p.screenshot({ path: 'shots/ile-carte-accueil.png' });
  await tap('#mapOpt [data-a=quit]');
  ok(
    'un appui sur Quitter : « Confirmer », la partie continue',
    (await etat()).txt.includes('Confirmer') && (await G(() => __g().running()))
  );
  await tap('#mapOpt [data-onglet=param]');
  await tap('#mapOpt [data-a=retour]');
  ok(
    'passer par une page désarme Quitter',
    /Quitter/.test((await etat()).txt) && !/Confirmer/.test((await etat()).txt)
  );
  await tap('#mapOpt [data-a=close]');
  ok('Reprendre ferme la carte', await G(() => document.getElementById('mapV').hidden));
  await tap('#mini');
  ok('rouverte sur l’accueil', (await etat()).vue === 'accueil');
  await tap('#mapOpt [data-a=quit]');
  await tap('#mapOpt [data-a=quit]');
  ok(
    'deux appuis sur Quitter : la partie s’arrête et le jeu dit « retour » au lobby',
    !(await G(() => __g().running())) && (await G(() => window.__msgs.some(m => m.ile === 'retour')))
  );
  ok('aucune erreur de page', !errs.length, errs);
  console.log(bad ? bad + ' RATÉ(S)' : 'runcartemenu : 0 raté');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
