// Squelette : l'écran de fin commun (FIN, interface/fin.js) dans Dernier Toit, par le pont du lobby (comme lobbytest) et à deux joueurs (comme multitest).
// Vérifie : défaite au jour 6 → « Repartir plus fort · jour 6 » (principal) + « Retour au lobby » + « Améliorer l'immeuble » ; jour 10 tenu → « Retour au lobby »
// seul (plus l'arbre) ; la paie du lobby (DernierToit.paie) → les compteurs finissent aux bonnes valeurs, et la paie arrivée avant l'ouverture est gardée ;
// Stats (communes + du jeu, morts compté, argent dépensé) ; À DEUX : l'invité arrive au jour 5 d'une partie commencée au jour 4 → « fin » avec joue juste,
// encadré « Tu as rejoint… », Stats comparées (les siennes et celles de l'hôte) ; tient sans défiler en 844 × 390 et 667 × 375 ; aucune erreur console.
// Captures : shots/fin-defaite.png, fin-secouru.png, fin-stats.png, fin-stats2.png, fin-tard.png.
//   node tests/fintest.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const url = f => JSON.stringify('file://' + path.resolve(f));
  const lobby =
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#123">' +
    '<script src=' +
    url('dt-pour-lobby.js') +
    '></script><script>DernierToit.troisJs = ' +
    url('gfx/three-lite.js') +
    ';\nwindow.recu = []; window.etat = null; window.ouvert = () => DernierToit.ouvert;\n' +
    'function lance(o){ etat = null; DernierToit.ouvrir(o, { pret: m => recu.push(m), fin: m => recu.push(m),' +
    ' retour: () => recu.push({ dt: "retour-lobby" }), etat: d => { etat = d; } }); }\n' +
    'setInterval(() => { if (!DernierToit.ouvert) return; const r = parent.facteur(frameElement.id); if (r) DernierToit.pairs(r.liste, r.moi); }, 100);\n' +
    '</script></body></html>';
  const hote = path.resolve('shots/hote-fin.html');
  fs.mkdirSync(path.dirname(hote), { recursive: true });
  fs.writeFileSync(
    hote,
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#000">' +
      '<iframe id="A" style="position:absolute;left:0;top:0;width:844px;height:390px;border:0"></iframe>' +
      '<iframe id="B" style="position:absolute;left:0;top:400px;width:844px;height:390px;border:0"></iframe><script>\n' +
      'const LOB = ' +
      JSON.stringify(lobby).replace(/</g, '\\u003c') +
      ';\nA.srcdoc = LOB; B.srcdoc = LOB;\n' +
      "window.joueurs = { A: { id: 'a', nom: 'Alice', heros: 'feu', rang: 1, depuis: 1000 }, B: { id: 'b', nom: 'Bob', heros: 'eau', rang: 1, depuis: 2000 } };\n" +
      'window.marche = false;\n' +
      'window.facteur = moi => {\n' +
      '  if (!marche) return null;\n' +
      '  const liste = [];\n' +
      '  for (const k in joueurs) { if (k === moi) continue; const w = document.getElementById(k).contentWindow;\n' +
      '    if (!w.ouvert || !w.ouvert()) continue;\n' +
      '    const j = joueurs[k]; liste.push({ id: j.id, nom: j.nom, heros: j.heros, rang: j.rang, depuis: j.depuis, etat: w.etat }); }\n' +
      '  const j = joueurs[moi];\n' +
      '  return { liste, moi: { id: j.id, nom: j.nom, depuis: j.depuis } };\n' +
      '};\n' +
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
  const ctx = await b.newContext({ viewport: { width: 844, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errs.push(m.text());
  });
  await p.goto('file://' + hote);
  const lob = {};
  for (const k of ['A', 'B']) lob[k] = await (await p.$('#' + k)).contentFrame();
  const attend = async (fn, ms) => {
    const t0 = Date.now();
    for (;;) {
      if (await fn()) return true;
      if (Date.now() - t0 > ms) return false;
      await p.waitForTimeout(100);
    }
  };
  await attend(() => lob.A.evaluate(() => typeof DernierToit === 'object').catch(() => false), 8000);
  // le jeu d'un lobby (le cadre dans le cadre) ; la 3D n'est dessinée qu'à la demande (le test vérifie l'écran de fin, pas l'image du jeu)
  const jeu = async k => {
    let f = null;
    await attend(async () => {
      f = lob[k].childFrames()[0];
      return !!f && (await f.evaluate(() => typeof window.__dt === 'object' && !!S).catch(() => false));
    }, 15000);
    await f.evaluate(() => {
      gfxFrame = () => {};
    });
    return f;
  };
  // ce que montre l'écran de fin (dans le jeu f) et s'il tient dans la fenêtre sans défiler
  const lit = f =>
    f.evaluate(() => {
      const v = document.getElementById('fin-voile');
      if (!v) return null;
      const c = v.querySelector('.fin-carte') || v.firstElementChild,
        r = c.getBoundingClientRect(),
        bts = [...v.querySelectorAll('.fin-bt')];
      return {
        titre: (v.querySelector('.fin-ft') || {}).textContent,
        sous: (v.querySelector('.fin-fs') || {}).textContent,
        btns: bts.map(x => x.textContent),
        princ: bts.filter(x => x.classList.contains('princ')).map(x => x.textContent),
        hMin: Math.min(...bts.map(x => x.getBoundingClientRect().height)),
        attente: !!v.querySelector('[data-fin=attente]'),
        gains: [...v.querySelectorAll('[data-fin=gains] .fin-gl')].map(x => x.textContent.replace(/\s+/g, ' ').trim()),
        fini: !!v.querySelector('[data-fin=gains][data-fini]'),
        tard: (v.querySelector('[data-fin=tard]') || {}).textContent || '',
        stats: v.querySelector('[data-fin=cmp]')
          ? 'tableau'
          : [...v.querySelectorAll('.fin-tu')].map(x => x.textContent.replace(/\s+/g, ' ').trim()),
        cmp: v.querySelector('[data-fin=cmp]') ? v.querySelector('[data-fin=cmp]').innerText.replace(/\s+/g, ' ') : '',
        tient:
          c.scrollHeight <= c.clientHeight + 1 && r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1,
        taille: Math.round(r.width) + '×' + Math.round(r.height) + ' dans ' + innerWidth + '×' + innerHeight
      };
    });
  const tape = (f, sel) => f.locator(sel).tap();
  const cliche = (nom, k) =>
    p.screenshot({ path: 'shots/' + nom + '.png', clip: { x: 0, y: k === 'B' ? 400 : 0, width: 844, height: 390 } });
  const lignes = [
    { t: '+ 480 or', fort: true, cle: 'or', lab: 'Or céleste', val: 480, note: 'dont 95 pour la caisse du crew' },
    { t: '+ 12 éclats', cle: 'eclats', lab: "Éclats d'Ondine", val: 12 },
    { t: '1er passage', cle: 'premier', lab: '1er passage du niveau', val: 'Feu · niveau 4' },
    { t: 'Butin', cle: 'butin', lab: 'Butin', val: 'Sceau' },
    { t: 'Prochaine partie', cle: 'reprise', lab: 'Prochaine partie', val: 'reprend au jour 6', note: 'tu ne perds pas tes jours tenus' }
  ];

  // ================= 1. défaite au jour 6, seul, par le pont du lobby =================
  await lob.A.evaluate(() => lance({ heros: 'feu', arme: 'pistolet', rang: 3 }));
  let f = await jeu('A');
  await p.waitForTimeout(800);
  await f.evaluate(() => {
    S.day = 6;
    S.runKills = 312;
    S.chutes = 2;
    S.escaped = 41;
    S.depense = 1500;
    S.jeuT = 1120;
    noteReprise(); // (comme à chaque nouveau jour : « Repartir plus fort » reprend au jour tombé)
    S.phase = 'day';
    hurtCity(S, 1e9);
    S.ev.length = 0;
    showEnd(false);
  });
  await p.waitForTimeout(300);
  let e = await lit(f);
  T('défaite : l’écran de fin commun est ouvert', !!e && e.titre === 'DÉFAITE', JSON.stringify(e && e.titre));
  T('sous-titre : Dernier Toit · Niveau 3 · tombé au jour 6', e && e.sous === 'Dernier Toit · Niveau 3 · tombé au jour 6', e && e.sous);
  T(
    '« Repartir plus fort · jour 6 » (principal) + « Retour sur l’île » + « Arbre de l’immeuble »',
    e &&
      e.btns.join('|') === "Repartir plus fort · jour 6|Retour sur l’île|Arbre de l'immeuble" &&
      e.princ.join() === 'Repartir plus fort · jour 6',
    e && e.btns.join(' | ') + ' · principal : ' + (e && e.princ.join())
  );
  T('« Calcul des gains… » en attendant le lobby', e && e.attente);
  let recu = await lob.A.evaluate(() => recu);
  const fins = recu.filter(m => m.dt === 'fin');
  T(
    'un seul « fin », sans « joue » (seul, toute la partie)',
    fins.length === 1 &&
      fins[0].jour === 6 &&
      fins[0].depart === 1 &&
      fins[0].chutes === 2 &&
      fins[0].joue === undefined &&
      fins[0].raison === 'ville',
    JSON.stringify(fins[0])
  );
  await lob.A.evaluate(l => DernierToit.paie(l), lignes);
  await attend(async () => (await lit(f)).fini, 6000);
  e = await lit(f);
  T(
    'la paie : cinq lignes, les compteurs finissent aux bonnes valeurs',
    e.gains.length === 5 && /^Or céleste.*\+ 480$/.test(e.gains[0]) && /\+ 12$/.test(e.gains[1]),
    JSON.stringify(e.gains)
  );
  T(
    'la paie : textes et notes',
    /Feu · niveau 4/.test(e.gains[2]) &&
      /Sceau/.test(e.gains[3]) &&
      /reprend au jour 6/.test(e.gains[4]) &&
      /95 pour la caisse/.test(e.gains[0]),
    e.gains.join(' | ')
  );
  T('tient sans défiler en 844 × 390 (5 lignes)', e.tient, e.taille);
  T('boutons de 44 px au moins', e.hMin >= 44, e.hMin);
  await cliche('fin-defaite', 'A');
  await tape(f, '#fin-voile [data-fin-onglet=stats]');
  await p.waitForTimeout(200);
  e = await lit(f);
  const st = Array.isArray(e.stats) ? e.stats.join(' | ') : e.stats;
  T(
    'Stats : tués, durée, morts, puis jour atteint, fuyards, argent dépensé',
    /312.*ennemis tués/.test(st) &&
      /18 min 40.*durée/.test(st) &&
      /2.*morts/.test(st) &&
      /6.*jour atteint/.test(st) &&
      /41.*fuyards/.test(st) &&
      /1[\s\u00a0\u202f]?500pièces dépensées dans l’immeuble/.test(st),
    st
  );
  T('Stats : tient sans défiler', e.tient, e.taille);
  await cliche('fin-stats', 'A');
  // 667 × 375
  await p.evaluate(() => {
    A.style.width = '667px';
    A.style.height = '375px';
  });
  await p.waitForTimeout(500);
  await tape(f, '#fin-voile [data-fin-onglet=gains]');
  await p.waitForTimeout(300);
  e = await lit(f);
  T('tient sans défiler en 667 × 375 (gains puis stats)', e.tient, e.taille);
  await tape(f, '#fin-voile [data-fin-onglet=stats]');
  await p.waitForTimeout(200);
  T('… stats aussi', (await lit(f)).tient);
  await p.evaluate(() => {
    A.style.width = '844px';
    A.style.height = '390px';
  });
  await p.waitForTimeout(400);
  // « Repartir plus fort » relance au jour 6
  await tape(f, '#fin-voile [data-fin-bt=repartir]');
  await p.waitForTimeout(500);
  T(
    '« Repartir plus fort · jour 6 » : une nouvelle partie au jour 6, l’écran de fin se ferme',
    await f.evaluate(() => S.day === 6 && !FIN.ouvert() && running)
  );
  recu = await lob.A.evaluate(() => recu);
  T('… et un deuxième « pret »', recu.filter(m => m.dt === 'pret').length === 2);
  await lob.A.evaluate(() => DernierToit.fermer());

  // ================= 2. jour 10 tenu : « Retour au lobby » seul ; la paie arrive AVANT l'ouverture =================
  await lob.A.evaluate(() => (recu.length = 0));
  await lob.A.evaluate(() => lance({ heros: 'eau', arme: 'fusil', rang: 1 }));
  f = await jeu('A');
  await p.waitForTimeout(600);
  await f.evaluate(() => {
    S.day = 10;
    S.phase = 'won';
    S.runKills = 900;
  });
  await lob.A.evaluate(l => DernierToit.paie(l), lignes);
  await p.waitForTimeout(300);
  await f.evaluate(() => showEnd(true));
  await p.waitForTimeout(300);
  e = await lit(f);
  T(
    'victoire : VICTOIRE, « Retour sur l’île » seul (plus l’arbre)',
    e.titre === 'VICTOIRE' && e.btns.join('|') === "Retour sur l’île|Arbre de l'immeuble" && e.princ.join() === 'Retour sur l’île',
    e.btns.join(' | ')
  );
  T('victoire : sous-titre « secouru au jour 10 »', e.sous === 'Dernier Toit · Niveau 1 · secouru au jour 10', e.sous);
  T('la paie arrivée avant l’ouverture est gardée', !e.attente && e.gains.length === 5, JSON.stringify(e.gains.length));
  await tape(f, '#fin-voile'); // toucher = tout afficher
  await p.waitForTimeout(200);
  e = await lit(f);
  T('toucher l’écran montre tout de suite les gains', e.fini && /\+ 480$/.test(e.gains[0]), e.gains[0]);
  T('victoire : tient sans défiler', e.tient, e.taille);
  await cliche('fin-secouru', 'A');
  await tape(f, '#fin-voile [data-fin-bt=arbre]');
  await p.waitForTimeout(400);
  T(
    '« Arbre de l’immeuble » ouvre l’arbre (l’écran de fin se ferme)',
    await f.evaluate(() => !FIN.ouvert() && !document.getElementById('tree').hidden)
  );
  await f.evaluate(() => document.getElementById('tClose').click());
  await p.waitForTimeout(400);
  T(
    '« Retour » de l’arbre : on retrouve l’écran de fin et sa paie',
    (await f.evaluate(() => FIN.ouvert())) && (await lit(f)).gains.length === 5
  );
  await tape(f, '#fin-voile [data-fin-bt=lobby]');
  await p.waitForTimeout(400);
  recu = await lob.A.evaluate(() => recu);
  T('« Retour au lobby » ferme le jeu', recu.some(m => m.dt === 'retour-lobby') && !(await lob.A.evaluate(() => DernierToit.ouvert)));
  T('un seul « fin » malgré le retour de l’arbre', recu.filter(m => m.dt === 'fin').length === 1);

  // ================= 3. à deux : Alice (hôte) commence au jour 4, Bob arrive pendant le jour 4 =================
  await lob.A.evaluate(() => (recu.length = 0));
  await lob.A.evaluate(() => lance({ heros: 'feu', arme: 'fusil', multi: { nom: 'Alice', depuis: 1000 } }));
  const fa = await jeu('A');
  await p.evaluate(() => (marche = true));
  await p.waitForTimeout(800);
  await fa.evaluate(() => newGame(4)); // la partie d'Alice commence au jour 4
  await p.waitForTimeout(500);
  await fa.evaluate(() => startDay(S)); // (l'événement « dawn » compte le jour 4 chez Alice, comme en vrai)
  await p.waitForTimeout(500);
  await lob.B.evaluate(() => lance({ heros: 'eau', arme: 'assaut', multi: { nom: 'Bob', depuis: 2000 } }));
  const fb = await jeu('B');
  const rejoint = await attend(() => fb.evaluate(() => !MULTI.hote && S.phase === 'day' && !!S.mVu && S.day === 4), 6000);
  T('Bob rejoint la partie d’Alice en cours (jour 4, en plein jour)', rejoint);
  // les jours 5 et 6 : Bob y est dès le début
  for (const j of [5, 6]) {
    await fa.evaluate(j => {
      S.toSpawn = 0;
      S.phase = 'prep';
      S.day = j;
      S.ev.length = 0;
    }, j);
    await attend(() => fb.evaluate(j => S.day === j && S.phase === 'prep', j), 4000);
    await fa.evaluate(() => startDay(S));
    await attend(() => fb.evaluate(j => S.day === j && S.phase === 'day', j), 4000);
  }
  await fa.evaluate(() => {
    S.runKills = 120;
    S.chutes = 1;
  });
  await fb.evaluate(() => {
    S.runKills = 55;
    S.chutes = 3;
    S.depense = 0;
  });
  await fa.evaluate(() => hurtCity(S, 1e9));
  const finie = await attend(
    async () =>
      (await lob.B.evaluate(() => recu.some(m => m.dt === 'fin'))) && (await lob.A.evaluate(() => recu.some(m => m.dt === 'fin'))),
    6000
  );
  T('fin chez les deux', finie);
  const finA = (await lob.A.evaluate(() => recu)).filter(m => m.dt === 'fin')[0] || {},
    finB = (await lob.B.evaluate(() => recu)).filter(m => m.dt === 'fin')[0] || {};
  T('l’hôte : pas de « joue » (il a tout joué)', finA.joue === undefined && finA.depart === 4 && finA.jour === 6, JSON.stringify(finA));
  const dbg = await fb.evaluate(() => ({ dpG: MULTI.dpG, joues: S.joues, dep: S.depart, day: S.day, vu: S.mVu }));
  T(
    'l’invité : joue = { debut: 5, n: 2, total: 3 }, depart 5',
    finB.joue && finB.joue.debut === 5 && finB.joue.n === 2 && finB.joue.total === 3 && finB.depart === 5 && finB.jour === 6,
    JSON.stringify(finB.joue) + ' depart ' + finB.depart + ' ' + JSON.stringify(dbg)
  );
  await attend(async () => !!(await lit(fb)) && !!(await lit(fa)), 6000);
  await p.waitForTimeout(500);
  await lob.B.evaluate(l => DernierToit.paie(l), lignes);
  await attend(async () => (await lit(fb)).fini, 6000);
  e = await lit(fb);
  T(
    'l’invité : l’encadré « Tu as rejoint au jour 5 : 2 jours joués sur 3 »',
    /Tu as rejoint au jour 5/.test(e.tard) && /2 jours joués sur 3/.test(e.tard),
    e.tard
  );
  T('sous-titre : « … · avec Alice »', /avec Alice$/.test(e.sous), e.sous);
  T('l’invité : tient sans défiler (encadré + 5 lignes)', e.tient, e.taille);
  await cliche('fin-tard', 'B');
  await tape(fb, '#fin-voile [data-fin-onglet=stats]');
  await p.waitForTimeout(300);
  e = await lit(fb);
  T(
    'Stats comparées : deux colonnes, les tués de chacun, les morts de chacun',
    e.stats === 'tableau' && /Toi/.test(e.cmp) && /Alice/.test(e.cmp) && /Ennemis tués 55 120/.test(e.cmp) && /Morts 3 1/.test(e.cmp),
    e.cmp
  );
  T(
    '… et les stats du jeu (jour atteint, fuyards, argent dépensé)',
    /Jour atteint 6 6/.test(e.cmp) && /Fuyards/.test(e.cmp) && /Pièces dépensées dans l’immeuble/.test(e.cmp),
    e.cmp
  );
  T('… sans « — » (les stats de l’hôte sont arrivées)', !/—/.test(e.cmp), e.cmp);
  T('Stats comparées : tient sans défiler', e.tient, e.taille);
  await cliche('fin-stats2', 'B');
  await p.evaluate(() => {
    B.style.width = '667px';
    B.style.height = '375px';
  });
  await p.waitForTimeout(500);
  T('Stats comparées : tient sans défiler en 667 × 375', (await lit(fb)).tient, (await lit(fb)).taille);
  await tape(fb, '#fin-voile [data-fin-onglet=gains]');
  await p.waitForTimeout(300);
  T('encadré + gains : tient sans défiler en 667 × 375', (await lit(fb)).tient, (await lit(fb)).taille);
  e = await lit(fa);
  T('l’hôte : « avec Bob », pas d’encadré', /avec Bob$/.test(e.sous) && e.tard === '', e.sous + ' | ' + e.tard);

  T('aucune erreur', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(ok + ' OK, ' + ko + ' ratés · erreurs ' + errs.length);
  await b.close();
  process.exit(ko ? 1 : 0);
})();
