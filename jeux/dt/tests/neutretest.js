// V16.2 (Neutre) : Dernier Toit ouvert depuis le lobby avec un héros et des armes neutres (contrat Neutre, §2 et §3).
// Vérifie : elHeros / elementArme / elementsArmes « neutre » lus ; aucun effet d'élément sur un zombie touché, pas de prédilection ;
// le changement d'arme en partie donne l'élément de l'arme prise (pompe : feu), le retour au pistolet redonne neutre ; la Masse ne change pas ;
// un élément inconnu est refusé ; couleurs grises (palette, présence multi) ; aucune erreur dans la page. Capture : shots/neutre.png
//   node tests/neutretest.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const hote = path.resolve('shots/hote-neutre.html');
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
  const ctx = await b.newContext({ viewport: { width: 966, height: 366 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errs.push(m.text());
  });
  await p.goto('file://' + hote);
  T(
    'le pont annonce « neutre » et « elementsArmes »',
    await p.evaluate(() => DernierToit.accepte.includes('neutre') && DernierToit.accepte.includes('elementsArmes'))
  );

  await p.evaluate(() =>
    lance({
      heros: 'feu',
      arme: 'pistolet',
      elHeros: 'neutre',
      elementArme: 'neutre',
      elementsArmes: { pistolet: 'neutre', pompe: 'feu' },
      armes: ['pistolet', 'pompe']
    })
  );
  await p.waitForTimeout(2500);
  const f = p.frames().find(fr => fr !== p.mainFrame());
  T('le jeu est dans une iframe', !!f);

  // 1) l'ouverture
  const a = await f.evaluate(() => ({
    hero: S.hero,
    elHeros: S.elHeros,
    elArme: S.elArme,
    weap: S.weap,
    pred: predilK(S),
    teinte: teinteDe(S, S.hero),
    ligne: heroLigne(),
    guide: JSON.stringify(RULES_TOIT()),
    couleur: elCouleur(elH(S)),
    gris: K.EL.neutre.main === 0x9c9ca6
  }));
  T('héros Braise (clé feu), élément du héros neutre', a.hero === 'feu' && a.elHeros === 'neutre', a.hero + ' ' + a.elHeros);
  T('arme de départ : pistolet, élément neutre', a.weap === 'pistolet' && a.elArme === 'neutre', a.weap + ' ' + a.elArme);
  T('pas de prédilection (neutre = neutre)', a.pred === 1, a.pred);
  T("pas d'ultime teinté", a.teinte === null, a.teinte);
  T('couleur grise : interface #a3a3ad, palette 3D 0x9c9ca6', a.couleur === '#a3a3ad' && a.gris, a.couleur);
  T('écran de fin : « balles neutres », sans (+10 %)', /balles neutres$/.test(a.ligne), a.ligne);
  T('Guide : « Braise, Mage (Neutre) »', /Braise, Mage \(Neutre\)/.test(a.guide));
  const pret = (await p.evaluate(() => recu)).find(m => m.dt === 'pret') || {};
  T('message « pret » : elementArme et elHeros neutres', pret.elementArme === 'neutre' && pret.elHeros === 'neutre', JSON.stringify(pret));

  // 2) aucun effet d'élément sur un zombie touché (et un témoin : feu/feu brûle bien)
  const e = await f.evaluate(() => {
    startDay(S);
    const n = devSpawn(3, {});
    const Z = S.z;
    const etat = i => [Z.burn[i], Z.slow[i], Z.psn[i], Z.root[i]];
    const vivants = [];
    for (let i = 0; i < MAXZ && vivants.length < 3; i++) if (Z.st[i] !== 0) vivants.push(i);
    const i = vivants[0],
      j = vivants[1];
    S.hm = Object.assign({}, S.hm, { eFireR: 3, eBurn: 2, eSlow: 2, ePois: 2, eKnock: 2, eChain: 2, eLift: 2, ePierce: 2, pA: 2 });
    const x0 = Z.x[i],
      z0 = Z.z[i];
    heroOnHit(S, i, 20, Z.x[i], Z.y[i] + 1, Z.z[i]);
    const neutre = etat(i);
    const deplace = Math.hypot(Z.x[i] - x0, Z.z[i] - z0);
    // témoin : héros et arme de feu
    const s0 = [S.elHeros, S.elArme];
    S.elHeros = 'feu';
    S.elArme = 'feu';
    heroOnHit(S, j, 20, Z.x[j], Z.y[j] + 1, Z.z[j]);
    const feu = etat(j),
      predFeu = predilK(S);
    [S.elHeros, S.elArme] = s0;
    return { n, vivants: vivants.length, neutre, deplace, feu, predFeu };
  });
  T('des zombies sont apparus', e.vivants >= 2, e.n + ' ' + e.vivants);
  T(
    'zombie touché par un héros et une arme neutres : ni brûlure, ni ralenti, ni poison, ni entrave, pas de recul',
    e.neutre.every(v => v === 0) && e.deplace === 0,
    JSON.stringify(e.neutre) + ' ' + e.deplace
  );
  T(
    'témoin : feu / feu brûle bien (le test voit les effets) et prédilection ×1,1',
    e.feu[0] > 0 && e.predFeu === 1.1,
    JSON.stringify(e.feu) + ' ' + e.predFeu
  );

  // 3) changement d'arme en partie
  await p.screenshot({ path: 'shots/neutre-lobby.png' }).catch(() => {});
  const c1 = await f.evaluate(() => {
    setWeap('pompe');
    return { weap: S.weap, elArme: S.elArme, pred: predilK(S), teinte: teinteDe(S, S.hero) };
  });
  T('la pompe prise : S.elArme === « feu »', c1.weap === 'pompe' && c1.elArme === 'feu', JSON.stringify(c1));
  T(
    'pompe de feu avec un héros neutre : pas de prédilection, ultime teinté de feu',
    c1.pred === 1 && c1.teinte === 'feu',
    c1.pred + ' ' + c1.teinte
  );
  const c1b = await f.evaluate(() => {
    const Z = S.z;
    let i = -1;
    for (let k = 0; k < MAXZ; k++)
      if (Z.st[k] !== 0 && k !== 0) {
        i = k;
        break;
      }
    Z.burn[i] = 0;
    heroOnHit(S, i, 20, Z.x[i], Z.y[i] + 1, Z.z[i]);
    return Z.burn[i];
  });
  T('les balles de la pompe brûlent', c1b > 0, c1b);
  await f.evaluate(() => {
    S.p.fireT = 0;
  });
  await p.waitForTimeout(400);
  const c2 = await f.evaluate(() => {
    S.p.fireT = 0;
    setWeap('pistolet');
    return { weap: S.weap, elArme: S.elArme, pred: predilK(S) };
  });
  T('retour au pistolet : S.elArme === « neutre »', c2.weap === 'pistolet' && c2.elArme === 'neutre' && c2.pred === 1, JSON.stringify(c2));
  const c3 = await f.evaluate(() => {
    setWeap('sniper');
    return { weap: S.weap, elArme: S.elArme };
  });
  T("une arme non possédée est refusée, l'élément ne bouge pas", c3.weap === 'pistolet' && c3.elArme === 'neutre', JSON.stringify(c3));

  // 4) multi : présence, couleur grise chez les autres
  const m = await f.evaluate(() => {
    const pres = {
      n: 'A',
      h: 'feu',
      w: 'pistolet',
      e: 'neutre',
      eh: 'neutre',
      x: 0,
      y: H,
      z: 0,
      a: 0,
      b: 0,
      f: 0,
      dn: 0,
      hp: 100,
      k: 0,
      V: 0
    };
    const lue = etatPropre({ v: 1, p: pres });
    const L = multiCouleurs();
    return {
      ELOK: ELOK.includes('neutre'),
      ELKEYS: ELKEYS.includes('neutre'),
      couleurs: JSON.stringify(L),
      lue: lue ? [lue.p.e, lue.p.eh] : null,
      inconnu: etatPropre({ v: 1, p: Object.assign({}, pres, { e: 'zzz', eh: 'constructor' }) }).p.e
    };
  });
  T("« neutre » est permis (ELOK) mais n'est pas dans ELKEYS (boucles des héros et menu)", m.ELOK && !m.ELKEYS);
  T('multi : moi en gris dans la liste des couleurs', m.couleurs.includes('#a3a3ad'), m.couleurs);
  T(
    'multi : présence « neutre » lue telle quelle, valeur inconnue vidée',
    m.lue[0] === 'neutre' && m.lue[1] === 'neutre' && m.inconnu === '',
    JSON.stringify(m)
  );

  // 4 bis) les six compétences et ultimes avec un héros neutre, et un autre joueur neutre à l'écran : rien ne plante, aucun effet d'état
  const sorts = await f.evaluate(() => {
    const r = [];
    for (const h of HKEYS) {
      S.hero = h;
      S.elHeros = 'neutre';
      S.elArme = 'neutre';
      S.hab = 0;
      S.ult = 1;
      try {
        useHeroSkill(S);
        S.ult = 1;
        useHeroUlt(S);
        r.push(h);
      } catch (x) {
        r.push(h + ' : ' + x.message);
      }
    }
    const base = { x: 1, y: H, z: -10, yaw: 0, pitch: 0, tire: false, aTerre: false, arme: 'pistolet' };
    window.joueursDistants = () => [Object.assign({ id: 'n', nom: 'Gris', heros: 'eau', elHeros: 'neutre', el: 'neutre' }, base)];
    S.hero = 'feu';
    S.elHeros = 'neutre';
    return r;
  });
  T('six compétences et ultimes neutres sans erreur', sorts.join() === 'feu,eau,bois,terre,elec,vent', sorts.join(' | '));
  await p.waitForTimeout(2500);
  T(
    'joueur distant neutre dessiné (corps gris)',
    await f.evaluate(() => G.joueurs.length === 1 && G.joueurs[0].elH === 'neutre' && G.joueurs[0].elArme === 'neutre')
  );

  // 5) une valeur inconnue : le héros garde sa clé
  await p.evaluate(() => DernierToit.fermer());
  await p.evaluate(() => {
    recu.length = 0;
    lance({ heros: 'terre', arme: 'fusil', elHeros: 'zzz', elementArme: 'zzz', elementsArmes: { fusil: 'zzz' } });
  });
  await p.waitForTimeout(2500);
  const f2 = p.frames().find(fr => fr !== p.mainFrame());
  const u = await f2.evaluate(() => ({ elHeros: S.elHeros, elArme: S.elArme }));
  T('valeurs inconnues : comme avant (la clé du héros)', u.elHeros === 'terre' && u.elArme === 'terre', JSON.stringify(u));
  // sans elementsArmes : toutes les armes gardent elementArme
  await p.evaluate(() => DernierToit.fermer());
  await p.evaluate(() => {
    recu.length = 0;
    lance({ heros: 'terre', arme: 'fusil', elementArme: 'vent', armes: ['fusil', 'pompe'] });
  });
  await p.waitForTimeout(2500);
  const f3 = p.frames().find(fr => fr !== p.mainFrame());
  const w = await f3.evaluate(() => {
    setWeap('pompe');
    return { weap: S.weap, elArme: S.elArme };
  });
  T('sans elementsArmes : comme avant (elementArme pour toutes les armes)', w.weap === 'pompe' && w.elArme === 'vent', JSON.stringify(w));
  await p.evaluate(() => DernierToit.fermer());

  // 6) la capture : héros neutre, arme neutre en main
  await p.evaluate(() => {
    recu.length = 0;
    lance({
      heros: 'feu',
      arme: 'pistolet',
      elHeros: 'neutre',
      elementArme: 'neutre',
      elementsArmes: { pistolet: 'neutre', pompe: 'feu' },
      armes: ['pistolet', 'pompe']
    });
  });
  await p.waitForTimeout(3000);
  await p.screenshot({ path: 'shots/neutre.png' });
  T('capture shots/neutre.png', fs.existsSync('shots/neutre.png'));

  T('aucune erreur', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(ok + ' OK, ' + ko + ' ratés · erreurs ' + errs.length);
  await b.close();
  process.exit(ko ? 1 : 0);
})();
