// V5.7 : la règle des places du lobby : opts.armes (les armes que le joueur possède) limite la barre des armes en partie (une arme refusée ne passe pas en main),
// une seule arme possédée : pas de barre ; absent : les six, comme avant.   node tests/armesposs.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const hote = path.resolve('shots/hote-lobby.html');
  fs.mkdirSync(path.dirname(hote), { recursive: true });
  fs.writeFileSync(
    hote,
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
      '<body style="margin:0;background:#123"><h1 id="lob">LOBBY</h1><script>' +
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
  const partie = async o => {
    const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + hote);
    await p.evaluate(o => lance(o), o);
    await p.waitForTimeout(2500);
    return [p, p.frames().find(fr => fr !== p.mainFrame())];
  };
  const barre = f =>
    f.evaluate(() => {
      // V6.2 : le sélecteur d'armes du module ATH : les armes possédées plus la Masse ; trois cases visibles au plus (armesLobby() donne la liste entière)
      athArmes();
      const s = document.getElementById('armes'),
        cases = [...s.querySelectorAll('.ath-a')].map(x => x.dataset.w).filter(Boolean);
      return { cache: s.hidden, cases: cases.sort().join(), armes: armesLobby().join(), nb: armesLobby().length };
    });
  // deux armes possédées
  let [p, f] = await partie({ heros: 'terre', arme: 'pompe', armes: ['pompe', 'pistolet', 'zz'] });
  T('la partie démarre avec l’arme du lobby', await f.evaluate(() => S.weap === 'pompe' && S.mode === 'out'));
  let r = await barre(f);
  T(
    'sélecteur : les deux possédées et la Masse, rien d’autre',
    !r.cache && r.armes === 'pistolet,pompe' && r.cases === 'masse,pistolet,pompe',
    JSON.stringify(r)
  );
  r = await f.evaluate(() => {
    setWeap('sniper');
    const a = S.weap;
    setWeap('pistolet');
    return { a, b: S.weap };
  });
  T('une arme pas encore à toi ne passe pas en main, une possédée oui', r.a === 'pompe' && r.b === 'pistolet', JSON.stringify(r));
  await p.close();
  // une seule arme
  [p, f] = await partie({ heros: 'feu', arme: 'fusil', armes: ['fusil'] });
  r = await barre(f);
  T('une seule arme : seulement elle et la Masse', !r.cache && r.armes === 'fusil' && r.cases === 'fusil,masse', JSON.stringify(r));
  r = await f.evaluate(() => {
    setWeap('lance');
    return S.weap;
  });
  T('et aucune autre ne se prend', r === 'fusil', r);
  await p.close();
  // un arme demandée qui n'est pas dans la liste : la première possédée
  [p, f] = await partie({ heros: 'feu', arme: 'sniper', armes: ['assaut', 'fusil'] });
  T('arme du lobby hors liste : la première de la liste', await f.evaluate(() => S.weap === 'fusil'), await f.evaluate(() => S.weap));
  await p.close();
  // sans opts.armes
  [p, f] = await partie({ heros: 'feu', arme: 'fusil' });
  r = await barre(f);
  T('sans opts.armes : les six armes, comme avant', !r.cache && r.nb === 6 && r.cases.split(',').length === 3, JSON.stringify(r));
  T('DernierToit.accepte contient armes', await p.evaluate(() => DernierToit.accepte.includes('armes')));
  await p.close();
  T('aucune erreur', errs.length === 0, errs.join(' | '));
  console.log(ok + ' ok, ' + ko + ' ratés');
  await b.close();
})();
