// V6.3 : les retraits choisis par Frédéric. Page seule : plus de « Continuer sans fin » après le jour 10, plus de record « Sans fin »,
// la ligne « Mode dev » de la carte reste. Depuis le lobby : la ligne « Mode dev » n'est là que si le lobby a posé devOk ; sans lui, jamais de mode dev.
//   node tests/retraitstest.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const hote = path.resolve('shots/hote-retraits.html');
  fs.mkdirSync(path.dirname(hote), { recursive: true });
  fs.writeFileSync(
    hote,
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
      '<body style="margin:0;background:#123"><script>' +
      fs.readFileSync('dt-pour-lobby.js', 'utf8') +
      '\nDernierToit.troisJs = ' +
      JSON.stringify('file://' + path.resolve('gfx/three-lite.js')) +
      ';\nwindow.recu = [];\n' +
      'function lance(o){ DernierToit.ouvrir(o, { pret: m => recu.push(m), fin: m => recu.push(m), retour: () => recu.push({ dt: "retour-lobby" }) }); }\n' +
      '</script></body></html>'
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
    console.log((c ? 'OK  ' : 'RATÉ') + ' ' + n + (x !== undefined ? ' — ' + x : ''));
  };
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 966, height: 366 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));

  // ---- page seule
  await p.goto('file://' + path.resolve('test3d.html'));
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    __dt.save.runs = 5;
    __dt.save.mode = 'out';
    __dt.save.bestEnd = 14;
    __dt.save.dev = false;
    __dt.newGame(1);
    document.getElementById('big').style.display = 'none';
  });
  await p.waitForTimeout(300);
  const fin = await p.evaluate(() => {
    const S = __dt.S;
    S.day = 10;
    S.phase = 'won';
    S.ev.push({ k: 'won' });
    events();
    showEnd(true);
    return {
      btns: [...document.querySelectorAll('#fin-voile .fin-bt')].map(x => x.textContent),
      texte: document.querySelector('#fin-voile .fin-fs').textContent
    };
  });
  T('page seule, victoire : pas de « Continuer sans fin »', !fin.btns.some(t => /sans fin/i.test(t)), fin.btns.join(' | '));
  T(
    'page seule, victoire : « Menu » et pas de « Retour sur l’île »',
    fin.btns.includes('Menu') && !fin.btns.includes('Retour sur l’île'),
    fin.btns.join(' | ')
  );
  const kpi = await p.evaluate(() => {
    showStart();
    return document.getElementById('sKpi').textContent;
  });
  T('page seule : plus de record « Sans fin » au menu', !/Sans fin/.test(kpi), kpi);
  const carte = await p.evaluate(() => {
    openMap();
    let t = '';
    for (const id of ['param', 'zone', 'multi']) {
      t += document.getElementById('mapOpt').textContent + ' | ';
      document.querySelector('#mapOpt [data-onglet=' + id + ']').click();
      t += document.getElementById('mapOpt').textContent + ' | ';
      document.querySelector('#mapOpt [data-a=retour]').click();
    } // V7.0 : les trois pages du menu commun, depuis l'accueil
    t += ' | ' + ((document.getElementById('mapVer') || {}).textContent || ''); // le numéro de version, en haut à droite de la carte
    document.getElementById('mapV').hidden = true;
    return t;
  });
  T(
    'page seule : plus de ligne « Mode dev » (V7.0), le numéro de version est là',
    !/Mode dev/.test(carte) && /V\d/.test(carte),
    carte.slice(0, 160)
  );

  // ---- depuis le lobby
  await p.goto('file://' + hote);
  await p.evaluate(() => localStorage.setItem('dernier-toit-v1', JSON.stringify({ cash: 100, lv: { root: 1 }, runs: 5, dev: true })));
  const frame = () => p.frames().find(fr => fr !== p.mainFrame());
  const ouvre = async o => {
    await p.evaluate(x => lance(x), o);
    await p.waitForTimeout(2200);
    const f = frame();
    const r = await f.evaluate(() => {
      openMap();
      let t = '';
      for (const id of ['param', 'zone', 'multi']) {
        t += document.getElementById('mapOpt').textContent + ' | ';
        document.querySelector('#mapOpt [data-onglet=' + id + ']').click();
        t += document.getElementById('mapOpt').textContent + ' | ';
        document.querySelector('#mapOpt [data-a=retour]').click();
      } // V7.0 : les trois pages du menu commun, depuis l'accueil
      t += ' | ' + ((document.getElementById('mapVer') || {}).textContent || ''); // le numéro de version, en haut à droite de la carte
      document.getElementById('mapV').hidden = true;
      return {
        carte: t,
        dev: !!save.dev,
        regles: /Règles/.test(t),
        bdev: !document.getElementById('bDev').hidden,
        rules: !!document.getElementById('bRules')
      };
    });
    await p.evaluate(() => DernierToit.fermer());
    return r;
  };
  let r = await ouvre({ heros: 'feu', arme: 'pistolet', rang: 1 });
  T('lobby sans devOk : pas de ligne « Mode dev » à la carte', !/Mode dev/.test(r.carte), r.carte.slice(0, 120));
  T('lobby sans devOk : même une vieille sauvegarde en mode dev est coupée, pas de bouton DEV', !r.dev && !r.bdev);
  T('lobby : « Règles » reste dans la carte, plus de bouton en haut à droite', r.regles && !r.rules);
  r = await ouvre({ heros: 'feu', arme: 'pistolet', rang: 1, devOk: true });
  T(
    'lobby avec devOk : plus de ligne « Mode dev » (V7.0), le mode dev est allumé',
    !/Mode dev/.test(r.carte) && r.dev,
    r.carte.slice(0, 160)
  );
  console.log(errs.length ? errs.join('\n') : 'erreurs 0');
  console.log(ok + ' OK, ' + ko + ' ratés');
  await b.close();
  process.exit(ko || errs.length ? 1 : 0);
})();
