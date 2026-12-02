// V5.9 : la partie reprend au jour perdu (save.reprise, interface/menu.js), par rang du lobby ; le jour 10 tenu remet au jour 1 ;
// au lobby, une victoire ne propose que « Retour sur l’île » ; la case « Raccourci » est retirée et son argent rendu.
//   node tests/reprisetest.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const hote = path.resolve('shots/hote-reprise.html');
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
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']
  });
  let ok = 0,
    ko = 0;
  const T = (n, c, x) => {
    c ? ok++ : ko++;
    console.log((c ? 'OK  ' : 'RATÉ') + ' ' + n + (x !== undefined ? ' — ' + x : ''));
  };
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errs.push(m.text());
  });
  await p.goto('file://' + hote);
  // une vieille sauvegarde : Raccourci niveau 2 (500 + 2 500 $), 100 $
  await p.evaluate(() =>
    localStorage.setItem('dernier-toit-v1', JSON.stringify({ cash: 100, lv: { root: 1, e_day: 1, e_start: 2 }, runs: 5, bestF: 6 }))
  );
  const frame = () => p.frames().find(fr => fr !== p.mainFrame());
  const ouvre = async rang => {
    await p.evaluate(r => lance({ heros: 'feu', arme: 'pistolet', rang: r }), rang);
    await p.waitForTimeout(2200);
    return frame();
  };
  const ferme = async f => {
    await f.evaluate(() => (document.querySelector('#fin-voile [data-fin-bt=lobby]') ? document.querySelector('#fin-voile [data-fin-bt=lobby]').click() : showStart()));
    await p.waitForTimeout(500);
  };
  // un jour de plus, comme à la fin d'une journée (dayEndStep → événement prep)
  const avance = (f, jour) =>
    f.evaluate(j => {
      S.day = j;
      S.phase = 'prep';
      S.ev.push({ k: 'prep', d: j });
      events();
    }, jour);
  const perd = f =>
    f.evaluate(() => {
      S.phase = 'day';
      hurtCity(S, 1e9);
      S.ev.length = 0;
      showEnd(false);
      return {
        titre: document.querySelector('#fin-voile .fin-ft').textContent,
        texte: document.querySelector('#fin-voile .fin-fs').textContent,
        btns: [...document.querySelectorAll('#fin-voile .fin-bt')].map(x => x.textContent)
      };
    });

  // 1. rang 2 : sauvegarde convertie, départ au jour 1
  let f = await ouvre(2);
  let e = await f.evaluate(() => ({ day: S.day, cash: save.cash, lv: save.lv, reprise: save.reprise || null }));
  T('Raccourci retiré de la sauvegarde', !('e_start' in e.lv), JSON.stringify(e.lv));
  T("argent du Raccourci rendu (100 + 500 + 2 500)", e.cash === 3100, e.cash);
  T('plus de case Raccourci dans l’arbre', await f.evaluate(() => !NODES.some(n => n.id === 'e_start')));
  T('rien à reprendre : jour 1', e.day === 1, e.day);
  await p.waitForTimeout(3600);
  T('message du Raccourci rendu', await f.evaluate(() => (document.getElementById('toast') || {}).textContent || '').then(t => /Raccourci retiré/.test(t)));

  // 2. jours 2, 3, 4, puis la ville cède au jour 4 : « Repartir plus fort (jour 4) »
  await avance(f, 2);
  await avance(f, 3);
  await avance(f, 4);
  T('jour 4 noté', await f.evaluate(() => save.reprise && save.reprise.out2 === 4), await f.evaluate(() => JSON.stringify(save.reprise)));
  e = await perd(f);
  T('bouton « Repartir plus fort · jour 4 »', e.btns.includes('Repartir plus fort · jour 4'), JSON.stringify(e.btns));
  T('pas de bouton jour 1', !e.btns.some(x => /jour 1\b/.test(x)) && e.btns.includes('Retour sur l’île'), JSON.stringify(e.btns));
  T('le sous-titre dit « tombé au jour 4 »', /tombé au jour 4/.test(e.texte) && e.titre === 'DÉFAITE', e.titre + ' | ' + e.texte);
  await p.screenshot({ path: 'shots/reprise-fin.png' });
  await f.evaluate(() => [...document.querySelectorAll('#fin-voile .fin-bt')].find(x => /^Repartir/.test(x.textContent)).click());
  await p.waitForTimeout(300);
  T('« Repartir plus fort » relance au jour 4', await f.evaluate(() => S.day === 4 && S.phase === 'prep'), await f.evaluate(() => S.day));
  e = await perd(f);
  await ferme(f);

  // 3. un autre rang a son propre jour ; le rang 2 reprend au jour 4 depuis le portail
  f = await ouvre(1);
  T('rang 1 : jour 1', await f.evaluate(() => S.day === 1), await f.evaluate(() => S.day));
  await perd(f);
  await ferme(f);
  f = await ouvre(2);
  T('rang 2 rouvert : jour 4', await f.evaluate(() => S.day === 4), await f.evaluate(() => S.day));

  // 4. victoire : seulement « Retour sur l’île », et le rang 2 repart du jour 1
  e = await f.evaluate(() => {
    S.day = 10;
    S.phase = 'won';
    S.ev.push({ k: 'won' });
    events();
    showEnd(true);
    return {
      btns: [...document.querySelectorAll('#fin-voile .fin-bt')].map(x => x.textContent),
      texte: document.querySelector('#fin-voile .fin-fs').textContent,
      reprise: JSON.stringify(save.reprise)
    };
  });
  T('victoire : ni « Rejouer » ni « Repartir » ni « sans fin »', !e.btns.some(x => /Rejouer|Repartir|sans fin/.test(x)), JSON.stringify(e.btns));
  T('victoire : « Retour sur l’île » (puis l’arbre)', e.btns[0] === 'Retour sur l’île' && e.btns.length === 2, JSON.stringify(e.btns));
  T('victoire : secouru au jour 10', /secouru au jour 10/.test(e.texte), e.texte);
  T('victoire : le jour du rang 2 est effacé', !/out2/.test(e.reprise), e.reprise);
  await p.screenshot({ path: 'shots/reprise-victoire.png' });
  await ferme(f);
  f = await ouvre(2);
  T('rang 2 après victoire : jour 1', await f.evaluate(() => S.day === 1), await f.evaluate(() => S.day));
  await ferme(f);

  // 5. la page seule (test3d.html, même stockage file://) : le menu dit où l'on reprend
  const p2 = await ctx.newPage();
  p2.on('pageerror', e => errs.push('page seule : ' + e.message));
  await p2.goto('file://' + path.resolve('test3d.html'));
  await p2.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('dernier-toit-v1'));
    s.reprise = { out1: 6 };
    s.mode = 'out';
    localStorage.setItem('dernier-toit-v1', JSON.stringify(s));
  });
  await p2.reload();
  await p2.waitForTimeout(1500);
  const t = await p2.evaluate(() => (document.getElementById('sDays') || {}).textContent || '');
  T('page seule : « Tu reprends au jour 6 »', t.includes('Tu reprends au jour 6'), t);
  await p2.screenshot({ path: 'shots/reprise-menu.png' });
  await p2.evaluate(() => document.getElementById('sGo').click());
  await p2.waitForTimeout(300);
  T('page seule : la partie part au jour 6', await p2.evaluate(() => S.day === 6), await p2.evaluate(() => S.day));

  T('aucune erreur de page', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(ok + ' OK, ' + ko + ' ratés');
  await b.close();
  process.exit(ko ? 1 : 0);
})();
