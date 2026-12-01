// Portail : opts.arsenal ([{ arme, element }], 1 à 3) limite la barre des armes (+ la Masse), la 1re en main, chaque arme son élément ; sans lui : comme avant ;
// DernierToit.reprise(niveau) lit le jour de reprise sans rien écrire.   node tests/arsenaltest.js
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
      return {
        cache: s.hidden,
        cases: cases.sort().join(),
        armes: armesLobby().join(),
        nb: armesLobby().length,
        main: S.weap,
        el: S.elArme
      };
    });
  const tout = ['fusil', 'pistolet', 'assaut', 'sniper', 'pompe', 'lance'];
  // un arsenal de 2 armes (+ une entrée fausse, un doublon et un élément inconnu : ignorés)
  let [p, f] = await partie({
    heros: 'terre',
    arme: 'pompe',
    armes: tout,
    elementsArmes: { pompe: 'feu', pistolet: 'eau' },
    arsenal: [
      { arme: 'pompe', element: 'feu' },
      { arme: 'zz', element: 'feu' },
      { arme: 'pistolet', element: 'neutre' },
      { arme: 'pompe', element: 'eau' },
      { arme: 'sniper', element: 'zzz' }
    ]
  });
  let r = await barre(f);
  T(
    'arsenal : les 2 armes et la Masse, dans l’ordre',
    !r.cache && r.armes === 'pompe,pistolet' && r.cases === 'masse,pistolet,pompe',
    JSON.stringify(r)
  );
  T('la 1re est en main, avec son élément', r.main === 'pompe' && r.el === 'feu', JSON.stringify(r));
  r = await f.evaluate(() => {
    setWeap('assaut');
    const a = S.weap;
    setWeap('pistolet');
    return { a, b: S.weap, el: S.elArme };
  });
  T(
    'une arme hors arsenal ne passe pas ; l’autre prend son élément (neutre)',
    r.a === 'pompe' && r.b === 'pistolet' && r.el === 'neutre',
    JSON.stringify(r)
  );
  T(
    'accepte contient arsenal et reprise',
    await p.evaluate(() => DernierToit.accepte.includes('arsenal') && DernierToit.accepte.includes('reprise'))
  );
  await p.close();
  // l'arme de départ du lobby n'est pas la 1re : c'est la 1re de l'arsenal qui part
  [p, f] = await partie({
    heros: 'feu',
    arme: 'fusil',
    armes: tout,
    arsenal: [
      { arme: 'lance', element: 'eau' },
      { arme: 'assaut', element: 'bois' }
    ]
  });
  r = await barre(f);
  T(
    '1re de l’arsenal en main même si opts.arme est autre',
    r.main === 'lance' && r.el === 'eau' && r.armes === 'lance,assaut',
    JSON.stringify(r)
  );
  await p.close();
  // arsenal vide ou sans arme valide : comme avant
  [p, f] = await partie({ heros: 'feu', arme: 'fusil', arsenal: [{ arme: 'zz', element: 'feu' }] });
  r = await barre(f);
  T('arsenal sans arme valide : comme avant (les six)', r.nb === 6 && r.main === 'fusil', JSON.stringify(r));
  await p.close();
  // sans arsenal
  [p, f] = await partie({ heros: 'feu', arme: 'fusil', armes: tout });
  r = await barre(f);
  T('sans arsenal : toutes les armes possédées, comme avant', !r.cache && r.nb === 6 && r.cases.split(',').length === 3, JSON.stringify(r));
  await p.close();
  // reprise(niveau) : jeu fermé, sans rien écrire
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  const q = await ctx.newPage();
  await q.goto('file://' + hote);
  r = await q.evaluate(() => {
    const k = 'dernier-toit-v1',
      lis = n => DernierToit.reprise(n),
      o = { vide: lis(1) };
    localStorage.setItem(k, JSON.stringify({ mode: 'out', reprise: { out2: 4, out3: 1, in1: 6 } }));
    const avant = localStorage.getItem(k);
    o.n2 = lis(2);
    o.n3 = lis(3);
    o.n1 = lis(1);
    o.n9 = lis(9);
    o.sansMode = (localStorage.setItem(k, JSON.stringify({ reprise: { in1: 6 } })), lis(1));
    localStorage.setItem(k, '{pas du json');
    o.casse = lis(2);
    localStorage.setItem(k, avant);
    o.intact = localStorage.getItem(k) === avant && (lis(2), localStorage.getItem(k) === avant);
    o.type = typeof DernierToit.reprise;
    return o;
  });
  T('reprise : 0 sans sauvegarde', r.vide === 0, JSON.stringify(r));
  T('reprise : le jour du niveau (clé mode + niveau)', r.n2 === 4 && r.n1 === 0 && r.n9 === 0, JSON.stringify(r));
  T('reprise : jour 1 = 0 ; sans mode : in ; sauvegarde illisible : 0', r.n3 === 0 && r.sansMode === 6 && r.casse === 0, JSON.stringify(r));
  T('reprise : n’écrit rien', r.intact === true && r.type === 'function', JSON.stringify(r));
  await q.close();
  T('aucune erreur', errs.length === 0, errs.join(' | '));
  console.log(ok + ' OK, ' + ko + ' ratés');
  if (ko) process.exitCode = 1;
  await b.close();
})();
