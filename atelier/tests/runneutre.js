// test « Neutre » (V16.2) : héros et armes sans élément, l'élément s'achète pour UN héros ou UNE arme (contrat : docs/CONTRAT-NEUTRE.md).
// sauvegarde neuve → tout neutre (gris) ; vieille sauvegarde (hel, wel, ma, elAll) → tout neutre, maîtrise gardée, conversion une seule fois ;
// achats (or retiré, élément porté), changer entre Neutre et un élément acheté au Hall des héros, un élément pas acheté refusé ; le panneau du Hall des éléments (onglets, pastilles) ;
// ce que le lobby envoie à L'Île (elHeros, elements, elArmes, ouverts, maîtrise) et à Dernier Toit (elHeros, elementArme, elementsArmes) ; le multi tolère « neutre » ; aucune erreur console.
// Captures : shots/neutre-*.png (SHOT=0 pour les couper).   usage : ./mktest.sh puis node tests/runneutre.js (≈ 40 s)
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let nOk = 0,
    nKo = 0;
  const ok = (n, c, d) => {
    c ? nOk++ : nKo++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const SHOT = process.env.SHOT !== '0';
  if (SHOT) fs.mkdirSync('shots', { recursive: true });
  // une page iPhone 13 en paysage ; save = la sauvegarde posée au premier chargement (sinon une neuve qui possède tout) ; page = test.html (rapide) ou test3d.html (dessin)
  const page = async (save, opt) => {
    opt = opt || {};
    const ctx = await b.newContext(Object.assign({}, devices['iPhone 13 landscape']));
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    await p.addInitScript(
      ([save, keep]) => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', save);
        window.__autoPanel = false;
        window.__nodemo = true;
        window.__nohv = true;
        if (keep) window.__keep = true;
      },
      [save || '{"shards":300,"lv":{},"hwAll":1}', !!opt.d3]
    );
    await p.goto('file://' + path.resolve(opt.d3 ? 'construit/test3d.html' : 'construit/test.html'));
    await p.waitForTimeout(opt.d3 ? 1500 : 800);
    return { p, ctx };
  };
  const shot = async (p, nom) => {
    if (SHOT) await p.screenshot({ path: 'shots/neutre-' + nom + '.png' });
  };

  // ---- 1. une sauvegarde neuve : tout est neutre, en gris
  let { p, ctx } = await page();
  const G = f => p.evaluate(f);
  let r = await G(() => {
    const g = __g(),
      s = g.save;
    return {
      heros: g.HEROS.map(e => g.elH(e)).join(),
      armes: Object.keys(g.WT)
        .map(w => g.wEl(w))
        .join(),
      neu: s.neu,
      hek: JSON.stringify(s.hek),
      wek: JSON.stringify(s.wek),
      hel: JSON.stringify(s.hel),
      wel: JSON.stringify(s.wel),
      gris: g.EL.neutre.c,
      nom: g.EL.neutre.n,
      hero: g.EL.neutre.hero,
      persiste: JSON.parse(localStorage.getItem('ile5-save')).neu,
      lab: g.elemLab('feu'),
      herosDansHEROS: g.HEROS.includes('neutre')
    };
  });
  ok('sauvegarde neuve : six héros neutres', r.heros === 'neutre,neutre,neutre,neutre,neutre,neutre', r);
  ok('sauvegarde neuve : six armes neutres', r.armes === 'neutre,neutre,neutre,neutre,neutre,neutre', r);
  ok(
    'neu = 1 (écrit), hek / wek / hel / wel vides',
    r.neu === 1 && r.persiste === 1 && r.hek === '{}' && r.wek === '{}' && r.hel === '{}' && r.wel === '{}',
    r
  );
  ok(
    'la clé « neutre » : nom Neutre, couleur #a3a3ad, jamais une clé de héros, pas de champ hero',
    r.nom === 'Neutre' && r.gris === '#a3a3ad' && !r.herosDansHEROS && r.hero === undefined,
    r
  );
  ok(
    'autel : « maîtrise 0 / 10 » pour tous (plus de « scellé »)',
    /maîtrise 0 \/ 10/.test(r.lab) && !/scell/i.test(r.lab),
    r
  );
  // la palette 3D : le modèle d'un héros neutre est gris (K.EL.neutre)
  r = await G(() => {
    const E = __g().K.EL.neutre;
    return E ? [E.main, E.dark, E.deep, E.light, E.glow].join() : '';
  });
  ok(
    'palette 3D K.EL.neutre aux valeurs du contrat',
    r === [0x9c9ca6, 0x5c5c66, 0x2c2c33, 0xcfcfd6, 0xf0f0f4].join(),
    r
  );
  // le neutre ne fait rien : aucune branche d'élément, aucune maîtrise
  r = await G(() => {
    const g = __g();
    g.save.ma.feu = 4;
    const o = { a: g.elMods('neutre', {}), k: g.maK('neutre'), t: g.maTable(), f: g.maK('feu') };
    g.save.ma.feu = 0;
    return { a: JSON.stringify(o.a), k: o.k, t: JSON.stringify(o.t), f: o.f };
  });
  ok(
    'neutre : aucune branche « Élément des balles », aucune maîtrise (la table envoyée ne le porte pas)',
    r.a === '{}' && r.k === 0 && r.t === '{"feu":0.12}' && r.f === 0.12,
    r
  );
  // les tirs du lobby : les réglages d'une arme neutre n'ont ni branche d'élément ni bonus de maîtrise
  r = await G(() => {
    const g = __g(),
      m = g.cbMods();
    return { eau: m.eBurn, ch: m.eChain, hd: m.hDmg };
  });
  ok('réglages de tir d’un héros et d’une arme neutres : rien d’élémentaire', !r.eau && !r.ch, r);
  await ctx.close();

  // ---- 2. une vieille sauvegarde : tout repasse neutre, la maîtrise, l'or, les héros et armes possédés restent ; une seule fois
  const VIEILLE = JSON.stringify({
    shards: 300,
    lv: {},
    gold: 2000,
    hwAll: 1,
    elAll: 1,
    ma: { feu: 3, eau: 1 },
    hel: { feu: 'eau', terre: 'vent' },
    wel: { pistolet: 'elec', sniper: 'bois' },
    hown: { feu: 1 },
    wown: { sniper: 1 }
  });
  ({ p, ctx } = await page(VIEILLE));
  r = await p.evaluate(() => {
    const g = __g(),
      s = g.save;
    return {
      heros: g.HEROS.map(e => g.elH(e)).join(),
      armes: Object.keys(g.WT)
        .map(w => g.wEl(w))
        .join(),
      neu: s.neu,
      ma: s.ma.feu + ',' + s.ma.eau,
      or: s.gold,
      hel: JSON.stringify(s.hel),
      wel: JSON.stringify(s.wel),
      hwAll: s.hwAll,
      hown: JSON.stringify(s.hown),
      wown: JSON.stringify(s.wown),
      persiste: JSON.parse(localStorage.getItem('ile5-save'))
    };
  });
  ok(
    'vieille sauvegarde : tout neutre',
    /^(neutre,?){6}$/.test(r.heros) && /^(neutre,?){6}$/.test(r.armes) && r.hel === '{}' && r.wel === '{}',
    r
  );
  ok(
    'vieille sauvegarde : neu = 1, maîtrise 3 et 1 gardée, or 2000 gardé, héros et armes possédés gardés',
    r.neu === 1 &&
      r.ma === '3,1' &&
      r.or === 2000 &&
      r.hwAll === 1 &&
      r.hown === '{"feu":1}' &&
      r.wown === '{"sniper":1}',
    r
  );
  ok(
    'vieille sauvegarde : écrite convertie (neu = 1, hel / wel vides)',
    r.persiste.neu === 1 && !Object.keys(r.persiste.hel || {}).length && !Object.keys(r.persiste.wel || {}).length,
    r.persiste
  );
  // un achat, puis rechargement : la conversion ne se refait pas (l'achat reste).
  // La sauvegarde écrite est rechargée dans une page neuve : un p.reload() sur file:// perd parfois tout localStorage dans Chromium (même raté que runmultiok)
  const avant = await p.evaluate(() => {
    const g = __g(),
      a = g.elBuyH('feu', 'feu');
    g.persist();
    return { a, or: g.save.gold, stock: localStorage.getItem('ile5-save') };
  });
  await ctx.close();
  ({ p, ctx } = await page(avant.stock));
  r = await p.evaluate(() => {
    const g = __g();
    return { h: g.elH('feu'), hek: JSON.stringify(g.save.hek), or: g.save.gold, ma: g.save.ma.feu };
  });
  ok(
    'rechargée : la conversion ne se refait pas (achat gardé : Braise porte le Feu, maîtrise 3)',
    avant.a && r.h === 'feu' && r.hek === '{"feu":["feu"]}' && r.ma === 3 && r.or === avant.or,
    [r, avant.a, avant.or]
  );
  await ctx.close();

  // nettoyage au chargement : clés inconnues, doublons, élément porté non acheté
  ({ p, ctx } = await page(
    JSON.stringify({
      shards: 300,
      lv: {},
      hwAll: 1,
      neu: 1,
      hek: { feu: ['feu', 'feu', 'poisson', 'eau'], zzz: ['feu'], terre: 'oups' },
      wek: { pistolet: ['bois', 'neutre'], inconnue: ['feu'] },
      hel: { feu: 'eau', terre: 'vent' },
      wel: { pistolet: 'elec' }
    })
  ));
  r = await p.evaluate(() => {
    const g = __g(),
      s = g.save;
    return {
      hek: JSON.stringify(s.hek),
      wek: JSON.stringify(s.wek),
      hel: JSON.stringify(s.hel),
      wel: JSON.stringify(s.wel),
      f: g.elH('feu'),
      t: g.elH('terre'),
      w: g.wEl('pistolet')
    };
  });
  ok(
    'nettoyage : clés inconnues et doublons retirés, un élément porté mais pas acheté retombe neutre',
    r.hek === '{"feu":["feu","eau"]}' &&
      r.wek === '{"pistolet":["bois"]}' &&
      r.hel === '{"feu":"eau"}' &&
      r.wel === '{}' &&
      r.f === 'eau' &&
      r.t === 'neutre' &&
      r.w === 'neutre',
    r
  );
  await ctx.close();

  // ---- 3. acheter et porter (Hall des héros, salle d'armes)
  ({ p, ctx } = await page('{"shards":300,"lv":{},"hwAll":1,"gold":1000}'));
  r = await p.evaluate(() => {
    const g = __g(),
      px = g.maPrix(1),
      o0 = g.save.gold;
    const a = g.elBuyH('feu', 'feu'),
      h1 = g.elH('feu'),
      or1 = o0 - g.save.gold;
    const b2 = g.elBuyW('pistolet', 'eau'),
      w1 = g.wEl('pistolet'),
      or2 = o0 - or1 - g.save.gold;
    const dbl = g.elBuyH('feu', 'feu'), // déjà acheté : refusé, rien de payé
      or3 = g.save.gold;
    return {
      px,
      a,
      h1,
      or1,
      b2,
      w1,
      or2,
      dbl,
      or3,
      autreH: g.elH('terre'),
      autreW: g.wEl('sniper'),
      heroDuPistolet: g.elH('feu'),
      hek: JSON.stringify(g.save.hek),
      wek: JSON.stringify(g.save.wek)
    };
  });
  ok(
    'acheter le Feu pour Braise : or retiré = prix (' + r.px + '), porté tout de suite',
    r.a === true && r.h1 === 'feu' && r.or1 === r.px,
    r
  );
  ok(
    'acheter l’Eau pour le pistolet : or retiré = prix, porté ; les autres héros et armes restent neutres',
    r.b2 === true && r.w1 === 'eau' && r.or2 === r.px && r.autreH === 'neutre' && r.autreW === 'neutre',
    r
  );
  ok(
    'l’arme ne prend plus l’élément du héros (Braise est Feu, le sniper reste neutre) ; racheter : refusé',
    r.autreW === 'neutre' && r.dbl === false && r.or3 === 1000 - 2 * r.px,
    r
  );
  // plusieurs éléments pour un même héros, choisir lequel porter
  r = await p.evaluate(() => {
    const g = __g(),
      o = {};
    o.b = g.elBuyH('feu', 'vent');
    o.porte = g.elH('feu');
    o.l = JSON.stringify(g.save.hek.feu);
    o.s1 = g.setHEl('feu', 'feu') && g.elH('feu');
    o.s2 = g.setHEl('feu', 'neutre') && g.elH('feu');
    o.s3 = g.setHEl('feu', 'vent') && g.elH('feu');
    o.refus = g.setHEl('feu', 'eau');
    o.apres = g.elH('feu');
    o.refusW = g.setWEl('pistolet', 'feu');
    o.apresW = g.wEl('pistolet');
    o.sw = g.setWEl('pistolet', 'neutre') && g.wEl('pistolet');
    return o;
  });
  ok(
    'plusieurs éléments pour Braise (Feu, Vent) : on choisit lequel porter, et Neutre',
    r.b === true && r.l === '["feu","vent"]' && r.s1 === 'feu' && r.s2 === 'neutre' && r.s3 === 'vent',
    r
  );
  ok(
    'un élément pas acheté est refusé (héros comme arme) : rien ne change',
    r.refus === false && r.apres === 'vent' && r.refusW === false && r.apresW === 'eau' && r.sw === 'neutre',
    r
  );
  // pas assez d'or : refusé, toast « Il te manque »
  r = await p.evaluate(() => {
    const g = __g();
    g.save.gold = 100;
    const a = g.elBuyH('terre', 'feu'),
      t = document.getElementById('toast').textContent;
    return { a, t, hek: JSON.stringify(g.save.hek.terre || []), or: g.save.gold };
  });
  ok(
    'pas assez d’or : achat refusé, « Il te manque … or céleste », or intact',
    r.a === false && /Il te manque \d+ or/.test(r.t) && r.hek === '[]' && r.or === 100,
    r
  );
  // le Hall des héros : Neutre + éléments achetés pour CE héros, les autres au cadenas
  r = await p.evaluate(() => {
    const g = __g();
    g.save.gold = 1000;
    g.hallOpen('feu');
    g.batAller('elem');
    const row = document.querySelector('#batV .pm-puces'),
      libres = [...row.querySelectorAll('.pm-puce[data-e]')].map(x => x.dataset.e).join(),
      lock = [...row.querySelectorAll('.pm-puce.lock')].map(x => x.dataset.lock).join(),
      cad = row.querySelectorAll('.pm-puce.lock svg').length,
      etoile = row.textContent.includes('★');
    row.querySelector('.pm-puce.lock[data-lock="eau"]').click();
    const t = document.getElementById('toast').textContent;
    document.querySelector('#batV .pm-puce[data-e="neutre"]').click();
    const n = g.elH('feu');
    document.querySelector('#batV .pm-puce[data-e="vent"]').click();
    const v = g.elH('feu');
    return {
      libres,
      lock,
      cad,
      etoile,
      t,
      n,
      v,
      titre: document.querySelector('#batV .pm-puce.on').textContent
    };
  });
  ok(
    'Hall des héros : Neutre, Feu et Vent (achetés) se portent ; Eau, Nature, Terre, Élec au cadenas',
    r.libres === 'neutre,feu,vent' && r.lock === 'eau,bois,terre,elec' && r.cad === 4,
    r
  );
  ok(
    'Hall des héros : toucher un cadenas dit « pas encore acheté pour Braise. Hall des éléments »',
    /Eau : pas encore acheté pour Braise\. Hall des éléments/.test(r.t),
    r
  );
  ok(
    'Hall des héros : changer entre Neutre et un élément acheté, la pastille choisie est marquée',
    r.n === 'neutre' && r.v === 'vent' && r.titre === 'Vent',
    r
  );
  await shot(p, 'hall-des-heros-carte');
  // la salle d'armes : Neutre et les éléments achetés pour CETTE arme ; une étoile seulement si le héros n'est pas neutre
  r = await p.evaluate(() => {
    const g = __g();
    g.setHEl('feu', 'neutre');
    const d = document.createElement('div');
    d.id = '__wr';
    document.body.appendChild(d);
    g.welRow('__wr', 'pistolet', () => {});
    const e0 = d.textContent.includes('★');
    g.setHEl('feu', 'feu');
    g.save.last = 'feu';
    g.welRow('__wr', 'pistolet', () => {});
    const libres = [...d.querySelectorAll('.tchip[data-wel]')].map(x => x.dataset.wel).join(),
      lock = [...d.querySelectorAll('.tchip.lock')].length;
    d.querySelector('.tchip.lock[data-lock="bois"]').click();
    return { e0, libres, lock, t: document.getElementById('toast').textContent };
  });
  ok(
    'salle d’armes : Neutre et Eau (acheté pour le pistolet), les cinq autres au cadenas, toast « pas encore acheté pour Pistolet »',
    r.libres === 'neutre,eau' && r.lock === 5 && /Nature : pas encore acheté pour Pistolet/.test(r.t),
    r
  );
  ok('salle d’armes : pas d’étoile si le héros est neutre', r.e0 === false, r);

  // ---- 4. le panneau du Hall des éléments (fiches de lobby/fiches.js : liste .fi-it, pastilles .fi-ch, aperçu puis bouton doré)
  r = await p.evaluate(() => {
    const g = __g();
    g.save.gold = 1000;
    g.save.hek = {};
    g.save.wek = {};
    g.save.hel = {};
    g.save.wel = {};
    g.elemOpen();
    g.batAller('heros');
    const V = document.getElementById('batV'),
      tabs = [...document.querySelectorAll('#batV .pm-seg button')].map(x => x.textContent).join(),
      who = [...document.querySelectorAll('#batV .fi-it:not(.lock)')].map(x => x.dataset.fi).join(),
      sel = (document.querySelector('#batV .fi-it.sel') || {}).dataset,
      achetes = [...document.querySelectorAll('#batV .fi-ch:not(.lock)')].map(x => x.dataset.ap).join(),
      achats = [...document.querySelectorAll('#batV .fi-ch.lock')].map(x => x.dataset.ap).join('|');
    return {
      visible: !V.hidden,
      tabs,
      who,
      sel: sel && sel.fi,
      inc: g.getHero(),
      chips: achetes.split(',').length + achats.split('|').length,
      achetes,
      achats
    };
  });
  ok(
    'panneau : onglets Héros / Armes, six héros possédés, le héros incarné choisi',
    r.visible && r.tabs === 'Héros,Armes' && r.who.split(',').length === 6 && r.sel === r.inc,
    r
  );
  ok(
    'panneau : sept pastilles (Neutre porté, six à acheter)',
    r.chips === 7 && r.achetes === 'neutre' && r.achats.split('|').length === 6,
    r
  );
  // acheter le Feu pour le héros incarné : toucher la pastille (aperçu), puis le bouton « ACHETER »
  r = await p.evaluate(() => {
    const g = __g(),
      h = document.querySelector('#batV .fi-it.sel').dataset.fi,
      o0 = g.save.gold;
    document.querySelector('#batV .fi-ch.lock[data-ap="feu"]').click();
    const peu = { pris: o0 - g.save.gold, porte: g.elH(h), bt: document.querySelector('#batV [data-a=action]').firstChild.textContent };
    document.querySelector('#batV [data-a=action]').click();
    return {
      h,
      peu,
      pris: o0 - g.save.gold,
      px: g.maPrix(1),
      porte: g.elH(h),
      sel: (document.querySelector('#batV .fi-ch.on[data-ap]') || { dataset: {} }).dataset.ap
    };
  });
  ok(
    'panneau : toucher Feu ne paie rien (aperçu, « ACHETER FEU POUR … »), le bouton paie : or retiré, Feu porté et marqué',
    r.peu.pris === 0 && r.peu.porte === 'neutre' && /^ACHETER FEU POUR /.test(r.peu.bt) && r.pris === r.px && r.porte === 'feu' && r.sel === 'feu',
    r
  );
  await shot(p, 'hall-des-elements-heros');
  // l'onglet Armes : le pistolet en main, acheter l'Eau ; puis un or insuffisant : le bouton ne paie pas
  r = await p.evaluate(() => {
    const g = __g();
    g.batAller('armes');
    const who = [...document.querySelectorAll('#batV .fi-it:not(.lock)')].map(x => x.dataset.fi).join(),
      sel = document.querySelector('#batV .fi-it.sel').dataset.fi;
    document.querySelector('#batV .fi-ch.lock[data-ap="eau"]').click();
    document.querySelector('#batV [data-a=action]').click();
    const porte = g.wEl(sel);
    g.save.gold = 10;
    g.batSync();
    const o0 = g.save.gold;
    document.querySelector('#batV .fi-ch.lock[data-ap="vent"]').click();
    const bt = document.querySelector('#batV [data-a=action]');
    const off = bt.disabled,
      raison = (bt.querySelector('small') || {}).textContent;
    if (!off) bt.click();
    return {
      who,
      sel,
      porte,
      gratuit: o0 === g.save.gold,
      manque: raison + '|' + document.getElementById('toast').textContent,
      hek: JSON.stringify(g.save.hek),
      wek: JSON.stringify(g.save.wek)
    };
  });
  ok(
    'onglet Armes : les six armes, le pistolet (en main) choisi, Eau acheté et porté',
    r.who.split(',').length === 6 && r.sel === 'pistolet' && r.porte === 'eau' && r.wek === '{"pistolet":["eau"]}',
    r
  );
  ok('or insuffisant : rien n’est payé, « Il te manque N or »', r.gratuit && /Il te manque \d+ or/.test(r.manque), r);
  await shot(p, 'hall-des-elements-armes');
  // la maîtrise : monter un niveau (mêmes prix), le neutre n'a pas de ligne
  r = await p.evaluate(() => {
    const g = __g();
    g.save.gold = 1000;
    g.batAller('');
    g.batAller('maitrise');
    const o0 = g.save.gold,
      m0 = g.save.ma.eau;
    document.querySelector('#batV .bp-r[data-k="eau"] button').click();
    return {
      pris: o0 - g.save.gold,
      px: g.maPrix(1),
      niv: g.save.ma.eau - m0,
      lignes: [...document.querySelectorAll('#batV .bp-r')].map(x => x.dataset.k).join()
    };
  });
  ok(
    'maîtrise : le niveau 1 coûte le même prix, +1 niveau ; six lignes sans le neutre',
    r.pris === r.px && r.niv === 1 && r.lignes === 'eau,feu,bois,vent,terre,elec',
    r
  );
  await ctx.close();

  // ---- 5. ce qui part aux deux jeux
  ({ p, ctx } = await page('{"shards":300,"lv":{},"hwAll":1,"gold":3000,"ma":{"feu":2,"eau":1}}'));
  r = await p.evaluate(() => {
    const g = __g(),
      o = g.ileOpts('feu');
    return {
      elHeros: o.elHeros,
      elements: JSON.stringify(o.elements),
      elArmes: JSON.stringify(o.elArmes),
      ouverts: o.ouverts.join(),
      maitrise: JSON.stringify(o.maitrise),
      armes: o.armes.join()
    };
  });
  ok(
    'L’Île, tout neutre : elHeros neutre, elements neutres, elArmes { arme: [neutre] }, ouverts [neutre]',
    r.elHeros === 'neutre' &&
      !/(feu|eau|bois|vent|terre|elec)/.test(r.elements) &&
      Object.values(JSON.parse(r.elArmes)).every(l => l.join() === 'neutre') &&
      r.armes.split(',').every(a => a in JSON.parse(r.elArmes)) &&
      r.ouverts === 'neutre',
    r
  );
  ok(
    'L’Île : la maîtrise envoyée n’a rien pour neutre (feu et eau seulement)',
    r.maitrise === '{"eau":0.03,"feu":0.06}' || r.maitrise === '{"feu":0.06,"eau":0.03}',
    r.maitrise
  );
  r = await p.evaluate(() => {
    const g = __g();
    g.elBuyH('feu', 'feu');
    g.elBuyW('pistolet', 'eau');
    g.elBuyW('pistolet', 'bois');
    g.setWEl('pistolet', 'bois');
    g.elBuyW('assaut', 'bois');
    g.setWEl('assaut', 'bois');
    g.elBuyW('sniper', 'feu');
    g.setWEl('sniper', 'neutre');
    const o = g.ileOpts('feu');
    return {
      elHeros: o.elHeros,
      elements: o.elements,
      elArmes: o.elArmes,
      ouverts: o.ouverts,
      maitrise: Object.keys(o.maitrise).join()
    };
  });
  ok('L’Île : elHeros = élément porté (feu)', r.elHeros === 'feu', r);
  ok(
    'L’Île : elements = l’élément porté par chaque arme (deux armes peuvent avoir le même)',
    r.elements.pistolet === 'bois' && r.elements.assaut === 'bois' && r.elements.sniper === 'neutre',
    r.elements
  );
  ok(
    'L’Île : elArmes = neutre + achetés pour CETTE arme (pistolet : eau, bois ; assaut : bois ; sniper : feu ; les autres : neutre seul)',
    JSON.stringify(r.elArmes.pistolet) === '["neutre","eau","bois"]' &&
      JSON.stringify(r.elArmes.assaut) === '["neutre","bois"]' &&
      JSON.stringify(r.elArmes.sniper) === '["neutre","feu"]' &&
      JSON.stringify(r.elArmes.fusil) === '["neutre"]',
    r.elArmes
  );
  ok(
    'L’Île : ouverts = neutre et l’union des éléments achetés pour les armes (eau, feu, bois)',
    r.ouverts[0] === 'neutre' && ['eau', 'feu', 'bois'].every(e => r.ouverts.includes(e)) && r.ouverts.length === 4,
    r.ouverts
  );
  // Dernier Toit : on capte ce que reçoit DernierToit.ouvrir
  r = await p.evaluate(() => {
    const g = __g(),
      vrai = DernierToit.ouvrir;
    let got = null;
    DernierToit.ouvrir = (o, c) => {
      got = JSON.parse(JSON.stringify(o));
    };
    g.setWeap('pistolet');
    g.toitGo('feu');
    DernierToit.ouvrir = vrai;
    return (
      got && {
        elHeros: got.elHeros,
        elementArme: got.elementArme,
        elementsArmes: got.elementsArmes,
        armes: got.armes,
        heros: got.heros,
        balles: got.bonus.balles
      }
    );
  });
  ok(
    'Dernier Toit : elHeros feu, elementArme bois (le pistolet en main)',
    r && r.elHeros === 'feu' && r.elementArme === 'bois',
    r
  );
  ok(
    'Dernier Toit : elementsArmes = l’élément porté de chaque arme possédée (neutre possible)',
    r &&
      r.elementsArmes &&
      r.elementsArmes.pistolet === 'bois' &&
      r.elementsArmes.assaut === 'bois' &&
      r.elementsArmes.sniper === 'neutre' &&
      r.armes.every(a => a in r.elementsArmes),
    r
  );
  await ctx.close();

  // un héros neutre avec une arme neutre : tout neutre, la branche d'élément envoyée est vide
  ({ p, ctx } = await page());
  r = await p.evaluate(() => {
    const g = __g(),
      vrai = DernierToit.ouvrir;
    let got = null;
    DernierToit.ouvrir = (o, c) => {
      got = JSON.parse(JSON.stringify(o));
    };
    g.toitGo('terre');
    DernierToit.ouvrir = vrai;
    return (
      got && {
        elHeros: got.elHeros,
        elementArme: got.elementArme,
        ea: Object.values(got.elementsArmes).join(),
        balles: JSON.stringify(got.bonus.balles),
        heroDegats: got.bonus.heroDegats
      }
    );
  });
  ok(
    'Dernier Toit, tout neutre : elHeros et elementArme neutres, balles sans branche, aucun bonus de maîtrise',
    r &&
      r.elHeros === 'neutre' &&
      r.elementArme === 'neutre' &&
      /^(neutre,?)+$/.test(r.ea) &&
      r.balles === '{}' &&
      r.heroDegats === 1,
    r
  );
  // le multi tolère « neutre »
  r = await p.evaluate(() => {
    const g = __g();
    return {
      a: g.armeNet('pistolet|neutre'),
      b: g.armeNet('pistolet|zzz'),
      c: g.armeNet('pistolet|feu'),
      n: g.elNetOk('neutre'),
      f: g.elNetOk('feu'),
      x: g.elNetOk('zzz')
    };
  });
  ok(
    'multi : « arme|neutre » est reçu (gris), une valeur inconnue est refusée, les six éléments passent',
    r.a && r.a.el === 'neutre' && r.b === null && r.c && r.c.el === 'feu' && r.n && r.f && !r.x,
    r
  );
  // le Hall des éléments depuis le monde : l'étiquette de l'autel et du bâtiment (plus de « scellé »)
  r = await p.evaluate(() => {
    const g = __g();
    return { l: g.ELORD.map(e => g.elemLab(e)).join(' / ') };
  });
  ok(
    'les six étiquettes d’autel : « maîtrise L / 10 · +x % » pour tous',
    !/scell/i.test(r.l) &&
      (r.l.match(/maîtrise \d+ \/ 10 · \+\d+ %/g) || []).length === 6 &&
      /Eau · maîtrise 0 \/ 10 · \+0 %/.test(r.l),
    r.l
  );
  await ctx.close();

  // ---- 6. le texte : plus d'« origine », d'« ouvert à tous » ni de « scellé » dans les panneaux
  ({ p, ctx } = await page('{"shards":300,"lv":{},"hwAll":1,"gold":500}'));
  r = await p.evaluate(() => {
    const g = __g();
    g.elemOpen('feu');
    const t1 = document.getElementById('batV').innerText;
    g.batFermer();
    g.hallOpen('feu');
    const t2 = document.getElementById('batV').innerText;
    return { t1, t2 };
  });
  const mots = /origine|ouvert à tous|scellé|ouverts à tous/i;
  ok(
    'textes : le Hall des éléments et le Hall des héros n’emploient plus « origine », « ouvert à tous », « scellé »',
    !mots.test(r.t1) && !mots.test(r.t2),
    [r.t1.match(mots), r.t2.match(mots)]
  );
  await ctx.close();

  // ---- 7. captures : le panneau sur iPhone paysage (déjà prises), le héros gris en jeu (le Hall des héros, rendu par le moteur d'aperçu)
  if (SHOT) {
    ({ p, ctx } = await page('{"shards":300,"lv":{},"hwAll":1,"gold":500,"demo":1,"big":1}', { d3: true }));
    await p.evaluate(() => {
      const g = __g(),
        s = g.save,
        L = g.LB;
      s.dev = true;
      L.tx = 0;
      L.tz = 2;
      g.vilPlace('hall', 0, 2, Math.PI);
      g.lobSync();
    });
    await p.waitForTimeout(1200);
    await p.evaluate(() => {
      const g = __g(),
        L = g.LB;
      L.x = 0;
      L.z = -7.5;
      L.yaw = Math.atan2(0 - 0, -7.5 - 2);
      L.pitch = 0.2;
      L.y = g.hAt(0, -7.5);
    });
    await p.waitForTimeout(1500);
    await shot(p, 'heros-gris-en-jeu');
    await ctx.close();
  }

  ok('aucune erreur console ni de page', errs.length === 0, [...new Set(errs)].slice(0, 6));
  console.log(nKo ? nKo + ' RATÉS' : 'tout est ok', '·', nOk + ' réussis, ' + nKo + ' raté');
  await b.close();
  process.exit(nKo ? 1 : 0);
})();
