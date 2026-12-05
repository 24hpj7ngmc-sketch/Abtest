// V7.0 (lobby V16.1, demande de Frédéric) : le menu commun de la grande carte (CARTEMENU), lignes comme avant qui ouvrent leur page : Paramètres (Son, Saut auto, Caméra, version),
// Partie (Règles en mode fuite, Abandonner), Multi (les joueurs, « le multi se règle au lobby ») ; plus de « Mode dev ».
// Les réglages généraux viennent du lobby (opts.son, opts.sautAuto, opts.camera) et lui reviennent (rappel « reglages »).
//   node tests/cartemenu.js   (après python3 build.py ; ≈ 20 s) ; SHOT=1 : capture shots/toit-carte-*.png
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const hote = path.resolve('shots/hote-cartemenu.html');
  fs.mkdirSync(path.dirname(hote), { recursive: true });
  fs.writeFileSync(
    hote,
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#123"><script>' +
      fs.readFileSync('dt-pour-lobby.js', 'utf8') +
      '\nDernierToit.troisJs = ' +
      JSON.stringify('file://' + path.resolve('gfx/three-lite.js')) +
      ';\nwindow.recu = [];\n' +
      'function lance(o){ DernierToit.ouvrir(o, { pret: m => recu.push(m), fin: m => recu.push(m), retour: () => recu.push({ dt: "retour-lobby" }),' +
      ' reglages: m => recu.push(m) }); }\n</script></body></html>'
  );
  const b = await chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--allow-file-access-from-files'
    ]
  });
  let ok = 0,
    ko = 0;
  const T = (n, c, x) => {
    c ? ok++ : ko++;
    console.log((c ? 'OK  ' : 'RATÉ') + ' ' + n + (c || x === undefined ? '' : ' — ' + JSON.stringify(x)));
  };
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + hote);
  await p.evaluate(() =>
    lance({ heros: 'terre', arme: 'pompe', rang: 1, son: false, sautAuto: false, camera: 1.35, devOk: true, dev: false })
  );
  await p.waitForTimeout(3000);
  const f = p.frames().find(fr => fr !== p.mainFrame()),
    W = ms => p.waitForTimeout(ms),
    G = (fn, a) => f.evaluate(fn, a),
    tape = async s => {
      // dans le cadre, un clic (les vrais touchers sont essayés au lobby : atelier/tests/runcartemenu.js)
      await G(q => document.querySelector(q).click(), s);
      await W(150);
    },
    etat = () =>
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
  T('le jeu tourne', await G(() => running));
  T(
    'les réglages du lobby sont repris : son coupé, saut auto non, caméra rapide ; dev éteint au lobby = éteint ici',
    await G(() => save.snd === false && sautAutoOn === false && save.sens === 1.35 && save.dev === false)
  );
  await G(() => openMap());
  await W(300);
  let r = await etat();
  T(
    'accueil : trois lignes Paramètres, Partie, Multi (comme avant), pas de « Mode dev »',
    r.vue === 'accueil' && r.lignes.join() === 'Paramètres,Partie,Multi' && /Multi seul/.test(r.txt) && !/Mode dev/.test(r.txt) && r.coin,
    r
  );
  if (process.env.SHOT) await p.screenshot({ path: 'shots/toit-carte-accueil.png' });
  await tape('#mapOpt [data-onglet=param]');
  r = await etat();
  T(
    'Paramètres : Son, Musique (V8.1 : dans le cadre du lobby), Saut auto, Caméra et le numéro de version',
    r.vue === 'param' &&
      r.a.join() === 'snd,mus,aj,cam' &&
      r.ver &&
      /Son coupé/.test(r.txt) &&
      /Saut auto non/.test(r.txt) &&
      /Caméra rapide/.test(r.txt),
    r
  );
  if (process.env.SHOT) await p.screenshot({ path: 'shots/toit-carte-parametres.png' });
  await tape('#mapOpt [data-a=snd]');
  await tape('#mapOpt [data-a=aj]');
  await tape('#mapOpt [data-a=cam]');
  const m = await p.evaluate(() => recu.filter(x => x.dt === 'reglages').pop());
  T('renvoyés au lobby : son oui, saut auto oui, caméra très rapide', m && m.son === true && m.sautAuto === true && m.camera === 1.7, m);
  T('appliqués ici', await G(() => save.snd === true && sautAutoOn === true && save.sens === 1.7));
  await tape('#mapOpt [data-a=retour]');
  await tape('#mapOpt [data-onglet=zone]');
  r = await etat();
  T('Partie (mode fuite) : Règles', r.vue === 'zone' && r.a.join() === 'regles' && r.coin, r);
  if (process.env.SHOT) await p.screenshot({ path: 'shots/toit-carte-partie.png' });
  await tape('#mapOpt [data-a=retour]');
  await tape('#mapOpt [data-onglet=multi]');
  r = await etat();
  T('Multi : moi, et « le multi se règle sur l’île »', r.vue === 'multi' && /\(toi\)/.test(r.txt) && /se règle sur l.île/.test(r.txt), r.txt);
  await tape('#mapOpt [data-a=close]');
  T('Reprendre ferme la carte', await G(() => document.getElementById('mapV').hidden));
  await G(() => openMap());
  await W(200);
  T('rouverte sur l’accueil', (await etat()).vue === 'accueil');
  r = await etat();
  T(
    'accueil : « Quitter » à gauche de « Reprendre », dans la même case',
    await G(() => {
      const q = document.querySelector('#mapOpt .cm-bas [data-a=quit]'),
        c = document.querySelector('#mapOpt .cm-bas [data-a=close]');
      return !!(q && c && q.textContent === 'Quitter' && q.getBoundingClientRect().right <= c.getBoundingClientRect().left + 1);
    })
  );
  await tape('#mapOpt [data-a=quit]');
  T(
    'un appui : « Confirmer », la partie continue',
    await G(() => document.querySelector('#mapOpt [data-a=quit]').textContent === 'Confirmer' && !S.abandon)
  );
  await tape('#mapOpt [data-a=quit]');
  await W(400);
  T('deux appuis : la partie est abandonnée', await G(() => !!(S && S.abandon)));
  console.log(errs.length ? errs.join('\n') : 'erreurs 0');
  console.log(ok + ' OK, ' + ko + ' ratés');
  await b.close();
  process.exit(ko || errs.length ? 1 : 0);
})();
