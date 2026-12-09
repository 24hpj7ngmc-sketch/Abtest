// test de la règle des places (V14.1) : une sauvegarde neuve choisit son premier héros (un héros, le pistolet), les places suivent l'évolution (héros et armes : 1 + évolution,
// éléments : l'évolution), les achats dans les trois bâtiments (or retiré, place prise, refus sans place ou sans or), les choix verrouillés partout (Hall, arbre, salle d'armes, portails,
// ce qui part dans les deux jeux), une vieille sauvegarde possède tout, le Hall des éléments arrive au niveau du village, « Voir » sur un héros et une arme verrouillés (cathédrale, Arsenal), le Guide.
//   usage : ./mktest.sh puis node tests/rundeblocage.js (≈ 60 s)
const { chromium } = require('playwright');
const path = require('path'),
  fs = require('fs');
const { installeFiches } = require('./fichesshim.js');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ok = (n, c, d) => console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  // une page : init = ce qui est posé avant le chargement ; flags = les drapeaux du banc d'essai
  const page = async (init, flags, arg) => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    if (init) await p.addInitScript(init, arg);
    await p.addInitScript(f => {
      window.__autoPanel = false;
      window.__nohv = true;
      for (const k in f) window[k] = f[k];
    }, Object.assign({ __nodemo: true }, flags || {}));
    // (V22.4) la page servie en http (adresse inventée), comme runbascule : Chromium vide souvent le stockage des pages file:// au rechargement
    await p.route('http://jv.test/**', r => {
      const f = path.resolve('construit', decodeURIComponent(new URL(r.request().url()).pathname).slice(1));
      if (!f.startsWith(path.resolve('construit')) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, contentType: f.endsWith('.html') ? 'text/html' : 'application/octet-stream', body: fs.readFileSync(f) });
    });
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    await p.goto('http://jv.test/test.html');
    await p.waitForTimeout(800);
    return p;
  };
  // ---------------------------------------------------------------- une sauvegarde neuve : le choix du premier héros
  const p = await page();
  await installeFiches(p);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  let r = await G(() => {
    const g = __g();
    return {
      hw: g.save.hwAll,
      persiste: JSON.parse(localStorage.getItem('ile5-save')).hwAll,
      hown: Object.keys(g.save.hown).length,
      prem: g.premNeeded(),
      vis: !document.getElementById('premV').hidden,
      titre: document.querySelector('#premV .pm-titre').textContent,
      sansX: !document.querySelector('#premV [data-a=close]') || getComputedStyle(document.querySelector('#premV [data-a=close]')).display === 'none',
      bouton: document.getElementById('premGo').textContent + (document.getElementById('premGo').disabled ? '×' : ''),
      // les six cartes sont sur la page « Les six héros » (ligne « Héros › » de l'accueil)
      allee: g.PORTAILMENU.aller(document.getElementById('premV'), 'heros'),
      cartes: document.querySelectorAll('#premV .pick').length,
      photos: document.querySelectorAll('#premV .pick img.hpic').length,
      txt: [...document.querySelectorAll('#premV .pick')].map(c => c.textContent).join('|'),
      hH: g.HEROS.filter(g.hOk).length,
      wW: Object.keys(g.WT || {}).length
    };
  });
  ok(
    'sauvegarde neuve : save.hwAll = 0 (posé et gardé), aucun héros, « Choisis ton premier héros » ouvert avec les six cartes, bouton grisé',
    r.hw === 0 && r.persiste === 0 && r.hown === 0 && r.prem && r.vis && r.titre === 'Choisis ton premier héros' && r.sansX && r.cartes === 6 && r.bouton === 'TOUCHE UN HÉROS×' && r.hH === 0,
    r
  );
  ok(
    'chaque carte : portrait, nom, rôle, compétence, ultime',
    r.photos === 6 &&
      ['Braise', 'Ondine', 'Sylve', 'Roc', 'Volt', 'Zéphyr'].every(n => r.txt.includes(n)) &&
      ['Mage', 'Support', 'Combattant', 'Tank', 'Assassin', 'Tireur'].every(n => r.txt.includes(n)) &&
      ['Rempart', 'Onde de choc', 'Orbe', 'Météores', 'Fulgurance', 'Tir perçant'].every(k => r.txt.includes(k)),
    r.txt.slice(0, 300)
  );
  // tant que le choix n'est pas fait, aucun portail ne s'ouvre
  r = await G(() => {
    const g = __g();
    let n = 0;
    IleDesCinq.ouvrir = () => n++;
    DernierToit.ouvrir = () => n++;
    document.getElementById('premV').hidden = true;
    g.ileGo('feu');
    const a = !document.getElementById('premV').hidden;
    document.getElementById('premV').hidden = true;
    g.toitGo('feu');
    return { a, b: !document.getElementById('premV').hidden, n };
  });
  ok('avant le choix, passer un portail rouvre le choix du premier héros au lieu de lancer une partie', r.a && r.b && r.n === 0, r);
  await G(() => {
    __g().premOpen();
    __g().PORTAILMENU.aller(document.getElementById('premV'), 'heros');
  });
  await G(() => document.querySelector('#premV .pick[data-el=eau]').click());
  r = await G(() => ({
    cur: [...document.querySelectorAll('#premV .pick.cur')].map(c => c.dataset.el).join(),
    bouton: document.getElementById('premGo').textContent + (document.getElementById('premGo').disabled ? '×' : '')
  }));
  ok('toucher une carte la choisit, le bouton porte son nom', r.cur === 'eau' && r.bouton === 'CHOISIR ONDINE', r);
  await G(() => document.getElementById('premGo').click());
  r = await G(() => {
    const g = __g(),
      s = JSON.parse(localStorage.getItem('ile5-save'));
    return {
      vis: !document.getElementById('premV').hidden,
      hown: Object.keys(g.save.hown).join(),
      hero: g.getHero(),
      last: g.save.last,
      weap: g.getWeap(),
      sw: g.save.weap,
      heroes: g.HEROS.filter(g.hOk).join(),
      arms: Object.keys(g.WT).filter(g.wOk).join(),
      persiste: Object.keys(s.hown).join() + '/' + s.last + '/' + s.weap,
      prem: g.premNeeded(),
      gold: g.save.gold
    };
  });
  ok(
    'le héros choisi (Ondine) est à toi et incarné, le pistolet est l’arme en main, rien d’autre n’est donné (300 or comme avant) ; gardé dans la sauvegarde',
    !r.vis && r.hown === 'eau' && r.hero === 'eau' && r.last === 'eau' && r.weap === 'pistolet' && r.sw === 'pistolet' && r.heroes === 'eau' && r.arms === 'pistolet' && r.persiste === 'eau/eau/pistolet' && !r.prem && r.gold === 300,
    r
  );
  // rechargée : un seul héros, plus de choix à faire
  await p.reload();
  await W(800);
  r = await G(() => ({ hw: __g().save.hwAll, h: __g().HEROS.filter(__g().hOk).join(), vis: !document.getElementById('premV').hidden }));
  ok('rechargée : toujours Ondine seule, save.hwAll toujours 0, pas de nouveau choix', r.hw === 0 && r.h === 'eau' && !r.vis, r);

  // ---------------------------------------------------------------- les places suivent l'évolution
  r = await G(() => {
    const g = __g(),
      T = [];
    for (let evo = 1; evo <= 6; evo++) {
      g.save.evo = evo;
      const h = g.dbEtat('h'),
        w = g.dbEtat('w'),
        e = g.dbEtat('e');
      T.push([evo, h.pl, h.evoNext, w.pl, w.evoNext, e.pl, e.evoNext].join(':'));
    }
    g.save.evo = 1;
    return T.join(' ');
  });
  ok(
    'places selon l’évolution : héros et armes 1 + évolution (2, 3, 4, 5, 6, 6 ; la suivante s’ouvre à l’évolution 2, 3, 4, 5, plus), éléments l’évolution (1 à 6 ; la suivante à 2 à 6, plus)',
    r === '1:2:2:2:2:1:2 2:3:3:3:3:2:3 3:4:4:4:4:3:4 4:5:5:5:5:4:5 5:6:0:6:0:5:6 6:6:0:6:0:6:0',
    r
  );
  r = await G(() => {
    const g = __g();
    return [g.dbLigne('h'), g.dbLigne('w'), g.dbLigne('e')];
  });
  ok(
    'la même ligne dans chaque bâtiment : « Places : 1 / 2 · la prochaine s’ouvre à l’évolution 2 » (éléments : « Places : 0 / 1 · … évolution 2 »)',
    r[0] === 'Places : 1 / 2 · la prochaine s’ouvre à l’évolution 2' && r[1] === 'Places : 1 / 2 · la prochaine s’ouvre à l’évolution 2' && r[2] === 'Places : 0 / 1 · la prochaine s’ouvre à l’évolution 2',
    r
  );

  // ---------------------------------------------------------------- les achats : héros
  r = await G(() => {
    const g = __g(),
      o = [],
      T = () => document.getElementById('toast').textContent;
    g.save.gold = 20000;
    g.save.evo = 1;
    const prix = [];
    let o1 = g.hBuy('feu'); // évolution 1 : deux places, une seule libre
    prix.push(20000 - g.save.gold);
    const g1 = g.save.gold,
      refus = g.hBuy('terre'),
      t1 = T();
    // plus de place : or et héros inchangés
    const sans = { refus, or: g.save.gold === g1, h: g.HEROS.filter(g.hOk).join(), t: t1 };
    g.save.evo = 2;
    const o2 = g.hBuy('terre');
    prix.push(g1 - g.save.gold);
    g.save.evo = 3;
    let g3 = g.save.gold;
    const o3 = g.hBuy('bois');
    prix.push(g3 - g.save.gold);
    g.save.evo = 4;
    g3 = g.save.gold;
    const o4 = g.hBuy('elec');
    prix.push(g3 - g.save.gold);
    g.save.evo = 5;
    g3 = g.save.gold;
    const o5 = g.hBuy('vent');
    prix.push(g3 - g.save.gold);
    return {
      o1,
      o2,
      o3,
      o4,
      o5,
      prix: prix.join(),
      sans,
      six: g.HEROS.filter(g.hOk).length,
      deja: g.hBuy('vent'),
      inconnu: g.hBuy('zz'),
      persiste: Object.keys(JSON.parse(localStorage.getItem('ile5-save')).hown).length
    };
  });
  ok(
    'achats de héros : 400, 900, 1 600, 2 500, 3 600 or (selon le nombre déjà possédé) ; l’évolution 5 donne les six ; un héros déjà à soi ou inconnu ne s’achète pas ; gardé',
    r.o1 && r.o2 && r.o3 && r.o4 && r.o5 && r.prix === '400,900,1600,2500,3600' && r.six === 6 && !r.deja && !r.inconnu && r.persiste === 6,
    r
  );
  ok(
    'sans place (évolution 1, deux places pour un héros possédé et un acheté) : refus, or et héros inchangés, un message dit l’évolution qui ouvre la place',
    !r.sans.refus && r.sans.or && r.sans.h === 'feu,eau' && /Pas de place.*évolution 2/.test(r.sans.t),
    r.sans
  );
  r = await G(() => {
    const g = __g();
    // sans or : on peut (place libre) mais il manque 300
    g.save.hown = { eau: 1 };
    g.save.evo = 2;
    g.save.gold = 399;
    const a = g.hBuy('terre'),
      t = document.getElementById('toast').textContent,
      orA = g.save.gold;
    g.save.gold = 400;
    const b = g.hBuy('terre');
    return { a, t, orA, b, or: g.save.gold };
  });
  ok('sans assez d’or (399 pour 400) : refus, rien retiré, « Il te manque 1 or » ; avec 400 : acheté, or à 0', !r.a && r.orA === 399 && /Il te manque 1 or/.test(r.t) && r.b && r.or === 0, r);

  // ---------------------------------------------------------------- les achats : armes
  r = await G(() => {
    const g = __g(),
      T = () => document.getElementById('toast').textContent,
      prix = [];
    g.save.gold = 20000;
    g.save.evo = 1;
    const one = g.wBuy('sniper');
    prix.push(20000 - g.save.gold);
    const g1 = g.save.gold,
      refus = g.wBuy('fusil'),
      t1 = T();
    const sans = { refus, or: g.save.gold === g1, w: Object.keys(g.WT).filter(g.wOk).join(), t: t1 };
    const seq = [['fusil', 2], ['assaut', 3], ['pompe', 4], ['lance', 5]],
      oks = [one];
    for (const [w, e] of seq) {
      g.save.evo = e;
      const g0 = g.save.gold;
      oks.push(g.wBuy(w));
      prix.push(g0 - g.save.gold);
    }
    return {
      oks: oks.join(),
      prix: prix.join(),
      sans,
      six: Object.keys(g.WT).filter(g.wOk).length,
      deja: g.wBuy('lance'),
      inconnu: g.wBuy('zz'),
      persiste: Object.keys(JSON.parse(localStorage.getItem('ile5-save')).wown).length
    };
  });
  ok(
    'achats d’armes : 300, 700, 1 200, 1 900, 2 800 or ; les six à l’évolution 5 ; le pistolet est gratuit ; sans place : refus, or et armes inchangés ; gardé',
    r.oks === 'true,true,true,true,true' && r.prix === '300,700,1200,1900,2800' && r.six === 6 && !r.deja && !r.inconnu && r.persiste === 5 && !r.sans.refus && r.sans.or && r.sans.w === 'pistolet,sniper' && /Pas de place.*évolution 2/.test(r.sans.t),
    r
  );
  r = await G(() => {
    const g = __g();
    g.save.wown = {};
    g.save.evo = 2;
    g.save.gold = 299;
    const a = g.wBuy('pompe'),
      t = document.getElementById('toast').textContent;
    g.save.gold = 300;
    const b = g.wBuy('pompe');
    return { a, t, b, or: g.save.gold };
  });
  ok('une arme sans assez d’or : « Il te manque 1 or », rien retiré ; avec 300 : achetée', !r.a && /Il te manque 1 or/.test(r.t) && r.b && r.or === 0, r);

  // ---------------------------------------------------------------- les achats : éléments (V16.2 Neutre : plus de place ; un élément s'achète pour UN héros ou UNE arme, la maîtrise ne débloque rien)
  r = await G(() => {
    const g = __g(),
      T = () => document.getElementById('toast').textContent;
    g.save.ma = { feu: 0, eau: 0, bois: 0, terre: 0, elec: 0, vent: 0 };
    g.save.hek = {};
    g.save.wek = {};
    g.save.hel = {};
    g.save.wel = {};
    g.save.gold = 5000;
    g.save.evo = 1; // aucune place demandée, même à l'évolution 1
    const hw0 = g.save.hwAll;
    g.save.hwAll = 1; // héros et armes à soi (ce n'est pas l'objet ici)
    const a = g.elBuyH('feu', 'feu'),
      g1 = g.save.gold,
      b = g.elBuyH('feu', 'eau'), // un second élément pour le même héros : pas de place à attendre
      g2 = g.save.gold,
      c = g.elBuyW('pistolet', 'bois'),
      m1 = g.elemBuy('eau'), // la maîtrise niveau 1 coûte le même prix et ne débloque rien
      g3 = g.save.gold,
      m2 = g.elemBuy('eau');
    g.save.hwAll = hw0;
    return { a, g1, b, g2, c, m1, g3, m2, g4: g.save.gold, ma: g.save.ma.eau, porte: g.elH('feu'), wporte: g.wEl('pistolet'), autre: g.elH('terre'), t: T() };
  });
  ok(
    'éléments à l’évolution 1 : plus de place demandée, 300 or chacun (Feu puis Eau pour Braise, Bois pour le pistolet), l’élément acheté est porté',
    r.a && r.g1 === 4700 && r.b && r.g2 === 4400 && r.c && r.porte === 'eau' && r.wporte === 'bois' && r.autre === 'neutre',
    r
  );
  ok('la maîtrise ne débloque rien et ne demande pas de place : niveau 1 à 300 or, niveau 2 à 150 or', r.m1 && r.g3 === 3800 && r.m2 && r.g4 === 3650 && r.ma === 2, r);

  // ---------------------------------------------------------------- les panneaux : Hall des héros
  await installeFiches(p); // la page a pu se recharger depuis le début
  r = await G(() => {
    const g = __g();
    g.save.hown = { eau: 1 };
    g.save.wown = {};
    g.save.ma = { feu: 0, eau: 0, bois: 0, terre: 0, elec: 0, vent: 0 };
    g.save.evo = 1;
    g.save.gold = 1000;
    g.lobHero('eau');
    const a = g.lobHero('terre'); // refusé
    window.__ouvre('hall', 'heros', 'terre'); // la fiche du Hall des héros (lobby/fiches.js) sur Roc
    const V = document.getElementById('batV'),
      B = document.querySelector('#batV [data-a=action]');
    return {
      hero: g.getHero(),
      vis: !V.hidden,
      cartes: V.querySelectorAll('.fi-it').length,
      lock: V.querySelectorAll('.fi-it.lock').length,
      cad: V.querySelectorAll('.fi-it.lock svg').length,
      vu: [...V.querySelectorAll('.fi-it.sel')].map(c => c.dataset.fi).join(),
      ligne: g.dbLigne('h'),
      buy: /^DÉBLOQUER/.test(B.textContent),
      by: B.firstChild.textContent + (B.disabled ? '×' : ''),
      inc: !/INCARNER/.test(B.textContent),
      el: V.querySelectorAll('.fi-st').length === 0,
      voie: /deux voies/.test(V.querySelector('.fi-voie').textContent),
      arbre: !/ARBRE/.test(B.textContent)
    };
  });
  ok(
    'fiche du Hall des héros sur Roc (pas à toi) : cinq vignettes grisées au cadenas, Ondine incarnée, règle « Places : 1 / 2 », bouton « DÉBLOQUER ROC · 400 OR », ni Incarner, ni stats, ni arbre',
    r.hero === 'eau' &&
      r.vis &&
      r.cartes === 6 &&
      r.lock === 5 &&
      r.cad === 5 &&
      r.vu === 'terre' &&
      r.ligne === 'Places : 1 / 2 · la prochaine s’ouvre à l’évolution 2' &&
      r.buy &&
      r.by === 'DÉBLOQUER ROC · 400 OR' &&
      r.inc &&
      r.el &&
      r.voie &&
      r.arbre,
    r.voie && r.arbre && r.prix === 'À débloquer · 400 or',
    r
  );
  r = await G(() => {
    const g = __g();
    document.querySelector('#batV .fi-it.lock[data-fi=feu]').click();
    const vu = [...document.querySelectorAll('#batV .fi-it.sel')].map(c => c.dataset.fi).join(),
      hero = g.getHero();
    document.querySelector('#batV [data-a=action]').click();
    return {
      vu,
      hero,
      gold: g.save.gold,
      h: g.HEROS.filter(g.hOk).join(),
      buy: /^DÉBLOQUER/.test(document.querySelector('#batV [data-a=action]').textContent),
      inc: !/^INCARNER BRAISE/.test(document.querySelector('#batV [data-a=action]').textContent),
      lock: document.querySelectorAll('#batV .fi-it.lock').length,
      ligne: g.dbLigne('h')
    };
  });
  ok(
    'toucher une carte grisée la montre (Ondine reste incarnée) ; « Débloquer » l’achète : or 600, Braise à toi, sa fiche montre « INCARNER BRAISE », quatre cartes encore grisées',
    r.vu === 'feu' &&
      r.hero === 'eau' &&
      r.gold === 600 &&
      r.h === 'feu,eau' &&
      !r.buy &&
      !r.inc &&
      r.lock === 4 &&
      /^Places : 2 \/ 2/.test(r.ligne),
    r
  );
  r = await G(() => {
    const g = __g();
    document.querySelector('#batV .fi-it.lock[data-fi=terre]').click();
    const B = document.querySelector('#batV [data-a=action]'),
      o = {
        by: B.firstChild.textContent + (B.disabled ? '×' : ''),
        why: (B.querySelector('small') || {}).textContent,
        t: g.dbRegle().slice(0, 200)
      };
    B.click();
    o.h = g.HEROS.filter(g.hOk).length;
    o.gold = g.save.gold;
    return o;
  });
  ok(
    'sans place : le bouton est grisé et dit pourquoi (« Pas de place : la prochaine s’ouvre à l’évolution 2 ») ; la phrase commune de la règle reste celle de dbRegle',
    r.by === 'DÉBLOQUER ROC · 900 OR×' &&
      /Pas de place.*évolution 2/.test(r.why) &&
      r.h === 2 &&
      r.gold === 600 &&
      /Chaque évolution de l’île ouvre une place de plus/.test(r.t),
    r
  );
  // incarner un héros à soi depuis sa carte
  r = await G(() => {
    const g = __g();
    const inc = e => {
      document.querySelector('#batV .fi-it:not(.lock)[data-fi=' + e + ']').click();
      document.querySelector('#batV [data-a=action]').click();
      return g.getHero();
    };
    return { a: inc('feu'), b: inc('eau') };
  });
  ok('une vignette à soi se regarde puis « INCARNER » (Braise puis Ondine)', r.a === 'feu' && r.b === 'eau', r);
  await G(() => (document.getElementById('batV').hidden = true));
  // l'arbre des héros : les héros pas à soi sont au cadenas, désactivés
  r = await G(() => {
    const g = __g();
    g.openTree('hero');
    const ch = [...document.querySelectorAll('#tHeroes .tchip')];
    const o = {
      n: ch.length,
      lock: ch.filter(c => c.classList.contains('lock') && c.disabled).length,
      libres: ch.filter(c => !c.classList.contains('lock')).map(c => c.dataset.e).join()
    };
    document.getElementById('tClose').click();
    return o;
  });
  ok('arbre des héros : six onglets, quatre grisés au cadenas et désactivés, Braise et Ondine libres', r.n === 6 && r.lock === 4 && r.libres === 'feu,eau', r);

  // ---------------------------------------------------------------- la salle d'armes
  r = await G(() => {
    const g = __g();
    g.save.gold = 2000;
    g.save.evo = 1;
    g.save.wown = {};
    g.setWeap('sniper'); // refusé
    const refus = g.getWeap();
    g.openTree('arme');
    const T = document.getElementById('tArms'),
      o = {
        refus,
        chips: T.querySelectorAll('.tchip[data-w]').length,
        lock: [...T.querySelectorAll('.tchip.lock[data-w]')].length,
        cur: [...T.querySelectorAll('.tchip.sel[data-w]')].map(c => c.dataset.w).join(),
        ligne: T.querySelector('.ray.dbr').textContent,
        unlock: !!document.getElementById('tUnlock')
      };
    T.querySelector('.tchip[data-w=sniper]').click();
    const I = document.getElementById('tInfo');
    o.apres = {
      hand: g.getWeap(),
      vu: g.getWv(),
      sel: [...T.querySelectorAll('.tchip.sel[data-w]')].map(c => c.dataset.w).join(),
      voile: document.getElementById('tMap').classList.contains('lockd'),
      bt: document.getElementById('tUnlock').textContent,
      titre: I.querySelector('.ti-n').textContent
    };
    // une case de l'arbre se regarde mais ne s'achète pas
    document.querySelector('#tMap button.tn[data-id=d1]').click();
    o.case = { buy: !!document.getElementById('tBuy'), h: document.querySelector('#tInfo .ti-d + .ti-n, #tInfo .ti-d ~ .ti-h') ? document.querySelector('#tInfo').textContent.includes("Débloque d'abord cette arme") : false };
    return o;
  });
  ok(
    'salle d’armes : le pistolet libre, cinq armes au cadenas ; toucher le sniper le montre sans le prendre en main, panneau voilé, bloc « Débloquer · 300 or » ; une case se voit mais ne s’achète pas',
    r.refus === 'pistolet' && r.chips === 6 && r.lock === 5 && r.cur === 'pistolet' && r.ligne === 'Places : 1 / 2 · la prochaine s’ouvre à l’évolution 2' && !r.unlock && r.apres.hand === 'pistolet' && r.apres.vu === 'sniper' && r.apres.sel === 'sniper' && r.apres.voile && r.apres.bt === 'Débloquer · 300 or' && /Fusil de sniper · pas encore à toi/.test(r.apres.titre) && !r.case.buy && r.case.h,
    r
  );
  r = await G(() => {
    const g = __g();
    document.getElementById('tUnlock').click();
    const o = {
      gold: g.save.gold,
      w: Object.keys(g.WT).filter(g.wOk).join(),
      hand: g.getWeap(),
      vu: g.getWv(),
      voile: document.getElementById('tMap').classList.contains('lockd'),
      unlock: !!document.getElementById('tUnlock'),
      ligne: document.querySelector('#tArms .ray.dbr').textContent
    };
    // sans place : le bouton est grisé
    document.querySelector('#tArms .tchip[data-w=lance]').click();
    o.sans = { dis: document.getElementById('tUnlock').disabled, why: document.getElementById('tInfo').textContent.includes('Pas de place : la prochaine s’ouvre à l’évolution 2') };
    document.getElementById('tUnlock').click();
    o.nb = Object.keys(g.WT).filter(g.wOk).length;
    document.getElementById('tClose').click();
    return o;
  });
  ok(
    '« Débloquer » à la salle d’armes : or 1 700, le sniper est à toi et passe en main, panneau plus voilé ; l’arme suivante, sans place, a un bouton grisé qui dit pourquoi et n’achète rien',
    r.gold === 1700 && r.w === 'pistolet,sniper' && r.hand === 'sniper' && r.vu === '' && !r.voile && !r.unlock && /^Places : 2 \/ 2/.test(r.ligne) && r.sans.dis && r.sans.why && r.nb === 2,
    r
  );

  // ---------------------------------------------------------------- les portails : seulement ce qui est à soi, aussi dans ce qui part vers les jeux
  r = await G(() => {
    const g = __g();
    g.save.hown = { eau: 1, feu: 1 };
    g.save.wown = { sniper: 1 };
    g.save.evo = 2;
    g.setWeap('sniper');
    g.save.wel = {};
    g.lobSync();
    const q = s => [...document.querySelectorAll(s)];
    const o = {};
    g.portailOpen('ile', 'armes');
    o.sArms = q('#start .pt-arme:not(.lock)').map(c => c.dataset.w).join();
    g.portailOpen('ile', 'heros');
    o.sGrid = q('#start .pt-hc').length;
    o.sLock = q('#start .pt-hc.lock').length;
    o.sTxt = q('#start .pt-hc.lock em')[0].textContent;
    g.PORTAILMENU.fermer(document.getElementById('start'));
    g.portailOpen('toit', 'armes');
    o.dtArms = q('#toitV .pt-arme:not(.lock)').map(c => c.dataset.w).join();
    g.portailOpen('toit', 'heros');
    o.dtLock = q('#toitV .pt-hc.lock').length;
    o.dtLibres = q('#toitV .pt-hc:not(.lock)').map(c => c.dataset.el).join();
    g.PORTAILMENU.fermer(document.getElementById('toitV'));
    return o;
  });
  ok(
    'portails : seules les armes à soi (pistolet, sniper) et cinq… quatre héros grisés et désactivés (Ondine, Braise libres), aux deux portails',
    r.sArms === 'pistolet,sniper' && r.sGrid === 6 && r.sLock === 4 && r.sTxt === 'Hall des héros' && r.dtArms === 'pistolet,sniper' && r.dtLock === 4 && r.dtLibres === 'feu,eau',
    r
  );
  // ce qui part dans L'Île des Cinq et Dernier Toit
  r = await G(() => {
    const g = __g();
    window.__op = null;
    window.__ot = null;
    window.__ra = null;
    IleDesCinq.ouvrir = (o, rap) => {
      window.__op = o;
      window.__ra = rap;
    };
    DernierToit.ouvrir = o => {
      window.__ot = o;
    };
    g.ileGo('terre'); // Roc n'est pas à soi : le héros incarné prend sa place
    const O = window.__op,
      o = {
        heros: O.heros,
        arme: O.arme,
        armes: O.armes.join(),
        mods: Object.keys(O.bonus.mods.eau).join(),
        mods6: Object.keys(O.bonus.mods).length,
        elements: Object.keys(O.elements).join()
      };
    // le jeu dit « arme : lance » (pas à soi) : le lobby ne la prend pas en main
    window.__ra.arme({ arme: 'lance' });
    o.apres = g.getWeap();
    window.__ra.arme({ arme: 'pistolet' });
    o.apres2 = g.getWeap();
    return o;
  });
  ok(
    'L’Île des Cinq reçoit un héros à soi (Roc refusé : Ondine, la même qu’incarnée), les armes possédées (opts.armes), des réglages pour elles seules ; une arme pas à soi dite par le jeu n’est pas prise en main',
    r.heros === 'eau' && r.armes === 'pistolet,sniper' && r.arme === 'sniper' && r.mods === 'pistolet,sniper' && r.mods6 === 6 && r.elements === 'pistolet,sniper' && r.apres === 'sniper' && r.apres2 === 'pistolet',
    r
  );
  await p.reload();
  await W(800);
  r = await G(() => {
    const g = __g();
    // les mêmes réglages après un rechargement
    g.save.hown = { eau: 1, feu: 1 };
    g.save.wown = { sniper: 1 };
    g.save.evo = 2;
    window.__ot = null;
    DernierToit.ouvrir = o => {
      window.__ot = o;
    };
    g.setWeap('sniper');
    g.toitGo('vent'); // Zéphyr n'est pas à soi
    const O = window.__ot;
    return { heros: O.heros, arme: O.arme, armes: O.armes.join(), el: O.elHeros };
  });
  ok('Dernier Toit reçoit un héros à soi (Zéphyr refusé : le héros incarné), l’arme en main et la liste des armes possédées (opts.armes)', r.heros === r.heros && r.armes === 'pistolet,sniper' && r.arme === 'sniper' && ['eau', 'feu'].includes(r.heros), r);

  // ---------------------------------------------------------------- la règle écrite une fois : le Guide
  r = await G(() => {
    const g = __g(),
      T = g.guideTopics(),
      L = T.find(t => t[0] === 'L’île' || t[0] === "L'île"),
      D = L && L[1].find(s => s[0] === 'Débloquer'),
      B = T.find(t => t[0] === 'Bâtiments'),
      H = T.find(t => t[0] === 'Héros'),
      A = T.find(t => t[0] === 'Armes');
    return {
      d: D ? D[1] : '',
      egal: D ? D[1] === g.dbRegle() : false,
      hall: B[1][0][1].slice(0, 120),
      six: H[1][0][1].includes('Tu en possèdes 2 sur 6'),
      armes: A[1][0][1].includes('tu en possèdes 2 sur 6')
    };
  });
  ok(
    'le Guide : un sujet « Débloquer » avec la règle en une phrase (400 à 3 600 or, 300 à 2 800 or, 300 or par élément acheté pour un héros ou une arme), « Tu en possèdes 2 sur 6 » aux sujets Héros et Armes',
    /Chaque évolution de l’île ouvre une place de plus de héros et d’armes/.test(r.d) && r.egal && /400, 900, 1600, 2500, 3600/.test(r.d) && /300, 700, 1200, 1900, 2800/.test(r.d) && r.six && r.armes,
    r
  );
  await p.close();

  // ---------------------------------------------------------------- une vieille sauvegarde possède tout
  // la sauvegarde posée avant le chargement, une seule fois (un rechargement garde celle de la page)
  const graine = s => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('ile5-save', JSON.stringify(s));
    }
  };
  for (const [nom, seed, att] of [
    ['avec le repère des éléments (elAll = 1)', { shards: 300, lv: {}, elAll: 1 }, {}],
    ['reconnue à son or et son village', { shards: 300, lv: {}, gold: 500, demo: 1, big: 1, evo: 3 }, {}]
  ]) {
    const q = await page(graine, {}, seed);
    await installeFiches(q);
    const v = await q.evaluate(() => {
      const g = __g(),
        qs = s => [...document.querySelectorAll(s)];
      window.__ouvre('hall', 'heros', '');
      const o = {
        hw: g.save.hwAll,
        persiste: JSON.parse(localStorage.getItem('ile5-save')).hwAll,
        h: g.HEROS.filter(g.hOk).length,
        w: Object.keys(g.WT).filter(g.wOk).length,
        prem: g.premNeeded(),
        premVis: !document.getElementById('premV').hidden,
        hown: Object.keys(g.save.hown).length,
        wown: Object.keys(g.save.wown).length,
        gold: g.save.gold,
        ligne: [g.dbLigne('h'), g.dbLigne('w')].join('|'),
        lock: qs('#batV .fi-it.lock').length,
        achat: g.hBuy('terre') || g.wBuy('sniper'),
        tout: g.dbEtat('h').tout && g.dbEtat('w').tout
      };
      document.getElementById('batV').hidden = true;
      g.openTree('arme');
      o.armLock = qs('#tArms .tchip.lock').length;
      o.armChips = qs('#tArms .tchip[data-w]').length;
      document.getElementById('tClose').click();
      g.openTree('hero');
      o.heroLock = qs('#tHeroes .tchip.lock').length;
      document.getElementById('tClose').click();
      g.portailOpen('ile', 'armes');
      o.sArms = qs('#start .pt-arme:not(.lock)').length;
      g.portailOpen('ile', 'heros');
      o.sLock = qs('#start .pt-hc.lock').length;
      g.PORTAILMENU.fermer(document.getElementById('start'));
      o.armes = g.ileOpts('feu').armes.length;
      return o;
    });
    ok(
      'vieille sauvegarde ' + nom + ' : tous les héros et toutes les armes, drapeau posé et gardé, rien donné d’autre (hown et wown vides), aucun choix de premier héros, aucune carte grisée, rien à acheter, six armes envoyées au jeu',
      v.hw === 1 && v.persiste === 1 && v.h === 6 && v.w === 6 && !v.prem && !v.premVis && v.hown === 0 && v.wown === 0 && /tout est déjà à toi/.test(v.ligne) && v.lock === 0 && !v.achat && v.tout && v.armLock === 0 && v.armChips === 6 && v.heroLock === 0 && v.sArms === 6 && v.sLock === 0 && v.armes === 6,
      v
    );
    await q.close();
  }

  // ---------------------------------------------------------------- le Hall des éléments arrive au niveau du village
  const villages = {
    // évolution 4, le Hall des éléments posé au niveau 1 en V14.0 : il monte une fois au niveau 4, sans or retiré ni rendu
    v14: { shards: 300, lv: {}, gold: 777, demo: 1, big: 1, ve: 1, evo: 4, elAll: 1, vil: [{ t: 'hall', x: 0, z: 0, r: 3.14, l: 4 }, { t: 'elem', x: 34, z: 0, r: 0 }] },
    // déjà au niveau du village, ou au-dessus : rien ne change
    haut: { shards: 300, lv: {}, gold: 777, demo: 1, big: 1, ve: 1, evo: 3, elAll: 1, vil: [{ t: 'hall', x: 0, z: 0, r: 3.14, l: 3 }, { t: 'elem', x: 34, z: 0, r: 0, l: 5 }] }
  };
  for (const k in villages) {
    const q = await page(graine, { __nodemo: false }, villages[k]);
    const v = await q.evaluate(() => {
      const g = __g(),
        E = g.save.vil.find(B => B.t === 'elem');
      return { l: E && g.lvOf(E), gold: g.save.gold, ve2: g.save.ve2, persiste: JSON.parse(localStorage.getItem('ile5-save')).ve2, n: g.save.vil.filter(B => B.t === 'elem').length, vue: !!g.vilV.get(E.id).userData.m };
    });
    ok(
      k === 'v14' ? 'île existante à l’évolution 4, Hall des éléments au niveau 1 : il monte au niveau 4, une fois (drapeau), or inchangé' : 'Hall des éléments déjà au niveau du village ou au-dessus (5 pour 3) : rien ne change',
      v.l === (k === 'v14' ? 4 : 5) && v.gold === 777 && v.ve2 === 1 && v.persiste === 1 && v.n === 1 && v.vue,
      v
    );
    if (k === 'v14') {
      // une deuxième fois : le drapeau empêche de le remonter (le joueur l'a rangé et reposé plus bas ? on simule un niveau choisi)
      await q.evaluate(() => {
        const g = __g(),
          E = g.save.vil.find(B => B.t === 'elem');
        E.l = 2;
        g.persist();
      });
      await q.reload();
      await q.waitForTimeout(900);
      const w = await q.evaluate(() => __g().lvOf(__g().save.vil.find(B => B.t === 'elem')));
      ok('rechargée : le drapeau est posé, le Hall des éléments n’est pas remonté une seconde fois', w === 2, w);
    }
    await q.close();
  }
  // posé pour la première fois dans une île évoluée : il arrive directement au niveau du village (migration V14.0 d'une île sans Hall des éléments, puis pose au Marteau)
  {
    const q = await page(graine, { __nodemo: false }, { shards: 300, lv: {}, gold: 100, demo: 1, big: 1, evo: 3, elAll: 1, vil: [{ t: 'hall', x: 0, z: 0, r: 3.14, l: 3 }, { t: 'maison', x: 15, z: -26, r: 0.5 }] });
    await q.waitForTimeout(400);
    let v = await q.evaluate(() => {
      const g = __g(),
        E = g.save.vil.find(B => B.t === 'elem');
      return { posee: !!E, l: E && g.lvOf(E), or: g.save.gold, ve: g.save.ve };
    });
    ok('île évoluée sans Hall des éléments (avant la V14.0) : il est posé tout seul, au niveau 3 (celui du village), sans or retiré', v.posee && v.l === 3 && v.or === 100 && v.ve === 1, v);
    v = await q.evaluate(() => {
      const g = __g(),
        E = g.save.vil.find(B => B.t === 'elem'),
        p = g.planPlace('elem', g.save.evo || 1); // (géants) sa place du plan (les parcelles d'avant tombent sous les géants)
      g.vilDel(E);
      g.save.dev = true;
      const ok1 = g.vilPlace('elem', p[0], p[1], p[2] || 0),
        B = g.save.vil.find(B => B.t === 'elem');
      g.save.dev = false;
      return { ok1, l: B && g.lvOf(B), n: g.save.vil.filter(B => B.t === 'elem').length };
    });
    ok('posé au Marteau (rangé puis reposé) dans une île évoluée : il arrive au niveau 3 directement', v.ok1 && v.l === 3 && v.n === 1, v);
    await q.close();
  }
  {
    // un village de départ (évolution 1) : depuis la V18.1, pas de Hall des éléments au départ
    const q = await page(null, { __nodemo: false });
    const v = await q.evaluate(() => {
      const g = __g(),
        E = g.save.vil.find(B => B.t === 'elem');
      return { posee: !!E, l: E && g.lvOf(E), evo: g.save.evo };
    });
    // (qualité) depuis la V18.1, l'île neuve n'a que le Hall, la Mairie, le Sanctuaire, l'Atelier et une Carrière : le Hall des éléments se bâtit à l'Atelier
    ok('village de départ neuf (V18.1) : évolution 1, pas encore de Hall des éléments', !v.posee && v.evo === 1, v);
    await q.close();
  }

  // ---------------------------------------------------------------- dans les bâtiments 3D : cathédrale et Arsenal
  {
    const q = await page(
      () => {
        if (!localStorage.getItem('ile5-save'))
          localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hown":{"eau":1}}');
      },
      { __nodemo: true }
    );
    await installeFiches(q);
    const Gq = (f, a) => q.evaluate(f, a),
      Wq = ms => q.waitForTimeout(ms);
    await Gq(() => {
      const g = __g();
      g.vilDemo();
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      g.save.hown = { eau: 1 };
      g.save.wown = {};
      g.save.hwAll = 0;
      g.save.gold = 2000;
      g.save.evo = 1;
      g.setWeap('pistolet');
      g.lobHero('eau');
    });
    // se poser devant un héros exposé (repère du Hall), regarder le socle
    const devant = (type, key) =>
      Gq(
        ([type, key]) => {
          const g = __g(),
            L = g.LB,
            B = g.save.vil.find(B => B.t === type),
            u = g.vilV.get(B.id).userData,
            H = type === 'hall' ? u.heroes.find(h => h.el === key) : u.expo.find(a => a.w === key),
            a = type === 'hall' ? g.vilMonde(B, H.x - Math.sign(H.x) * 1.6, H.z) : g.vilMonde(B, H.x - H.sd * 1.55, H.z),
            d = g.vilMonde(B, H.x, H.z);
          clearInterval(window.__hold);
          const f = () => {
            L.x = a[0];
            L.z = a[1];
            L.y = g.walkAt(a[0], a[1], 1e9);
            L.vy = 0;
            L.yaw = Math.atan2(a[0] - d[0], a[1] - d[1]);
            L.pitch = 0;
          };
          f();
          window.__hold = setInterval(f, 8);
        },
        [type, key]
      );
    await devant('hall', 'terre');
    await Wq(500);
    let v = await Gq(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'hall'),
        u = g.vilV.get(B.id).userData,
        o = { near: g.LB.near && g.LB.near.k + ':' + g.LB.near.e, lab: document.querySelector('#wheelL') ? document.querySelector('#wheelL').textContent : '' };
      o.heros = u.heroes.map(h => h.el + (h.av.visible ? 'A' : '') + (h.vo.visible ? 'V' : '') + (h.beam.visible ? 'L' : '')).join(' ');
      o.plaques = u.heroes.map(h => h.pl.userData.sg).join(' || ');
      return o;
    });
    ok(
      'cathédrale : Ondine (à toi) est exposée, les cinq autres sont sous un drap, sans lumière (V sans L), la plaque dit « À débloquer · 400 or »',
      v.heros.split(' ').every(s => (s.startsWith('eau') ? s === 'eauAL' : /^(feu|bois|terre|elec|vent)V$/.test(s))) && /À débloquer · 400 or/.test(v.plaques) && !/true\|À débloquer/.test(v.plaques),
      v
    );
    ok('devant le héros sous son drap : « Roc · Tank · à débloquer · 400 or », bouton Voir', v.near === 'heros:terre' && /Roc · Tank · à débloquer · 400 or/.test(v.lab), v);
    v = await Gq(() => {
      const g = __g(),
        e = g.LB.near.e;
      g.lobAct(1); // « Voir » ouvre le panneau des bâtiments sur ce héros (à la fusion avec batpanneau.js, lobAct s'en charge seul ; en attendant, la page d'essai)
      window.__ouvre('hall', 'heros', e);
      return {
        vis: !document.getElementById('batV').hidden,
        vu: [...document.querySelectorAll('#batV .fi-it.sel')].map(c => c.dataset.fi).join(),
        by: document.querySelector('#batV [data-a=action]').firstChild.textContent,
        hero: g.getHero()
      };
    });
    ok(
      '« Voir » devant le héros voilé : la fiche s’ouvre sur lui avec « DÉBLOQUER ROC · 400 OR » ; Ondine reste incarnée',
      v.vis && v.vu === 'terre' && v.by === 'DÉBLOQUER ROC · 400 OR' && v.hero === 'eau',
      v
    );
    await Gq(() => document.querySelector('#batV [data-a=action]').click());
    await Gq(() => (document.getElementById('batV').hidden = true));
    await Wq(400);
    v = await Gq(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'hall'),
        u = g.vilV.get(B.id).userData,
        H = u.heroes.find(h => h.el === 'terre');
      return { av: H.av.visible, vo: H.vo.visible, sg: H.pl.userData.sg, or: g.save.gold, lab: document.querySelector('#wheelL').textContent };
    });
    ok('acheté : le drap tombe (Roc exposé, éclairé), sa plaque redit son rôle, or 1 600', v.av && !v.vo && v.sg === 'true|Tank' && v.or === 1600, v);
    // l'Arsenal
    await devant('armes', 'sniper');
    await Wq(500);
    v = await Gq(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'armes'),
        u = g.vilV.get(B.id).userData,
        o = { near: g.LB.near && g.LB.near.k + ':' + g.LB.near.w, lab: document.querySelector('#wheelL') ? document.querySelector('#wheelL').textContent : '' };
      o.armes = u.expo.map(a => a.w + (a.piv.visible ? 'A' : '') + (a.vo.visible ? 'V' : '') + (a.beam.visible ? 'L' : '')).join(' ');
      o.plaques = u.expo.map(a => a.sg).join(' ');
      return o;
    });
    ok(
      'Arsenal : le pistolet (à toi) est exposé et éclairé, les cinq autres armes sont sous une housse, sans lumière ; l’étiquette dit « à débloquer · 300 or »',
      v.armes.split(' ').every(s => (s.startsWith('pistolet') ? s === 'pistoletAL' : /^(assaut|sniper|fusil|pompe|lance)V$/.test(s))) && v.near === 'vitrine:sniper' && /Fusil de sniper · à débloquer · 300 or/.test(v.lab),
      v
    );
    v = await Gq(() => {
      const g = __g();
      g.lobAct(1);
      // V16.9 (bâtiments) : la page Armes du panneau de la salle d'armes, sur l'arme regardée (fiche 3D)
      const bt = document.querySelector('#batV [data-a=action]');
      return {
        vis: !document.getElementById('batV').hidden,
        vu: g.BATO.sel,
        hand: g.getWeap(),
        bt: bt && bt.textContent,
        arme: g.PORTAILMENU.actif(document.getElementById('batV')) === 'armes'
      };
    });
    ok('« Voir » devant l’arme sous sa housse : le panneau de la salle d’armes s’ouvre sur elle avec « Débloquer · 300 or » ; le pistolet reste en main', v.vis && v.vu === 'sniper' && v.hand === 'pistolet' && /^DÉBLOQUER SNIPER · 300 OR/.test(v.bt) && v.arme, v);
    await Gq(() => document.querySelector('#batV [data-a=action]').click());
    await Gq(() => __g().batFermer());
    await Wq(400);
    v = await Gq(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'armes'),
        A = g.vilV.get(B.id).userData.expo.find(a => a.w === 'sniper');
      return { piv: A.piv.visible, vo: A.vo.visible, sg: A.sg, hand: g.getWeap(), or: g.save.gold };
    });
    ok('acheté : la housse tombe (le sniper exposé), sa plaque suit, il est en main, or 1 300', v.piv && !v.vo && /^o/.test(v.sg) && v.hand === 'sniper' && v.or === 1300, v);
    // de loin : rien n'est dessiné (comme avant)
    await Gq(() => {
      clearInterval(window.__hold);
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'hall');
      g.LB.x = B.x + 90;
      g.LB.z = B.z;
    });
    await Wq(300);
    v = await Gq(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'hall'),
        u = g.vilV.get(B.id).userData;
      return u.heroes.some(h => h.av.visible || h.vo.visible || h.pl.visible);
    });
    ok('à 90 m, ni héros, ni drap, ni plaque ne sont dessinés', v === false, v);
    await q.close();
  }

  // ---------------------------------------------------------------- le Guide attend le choix du premier héros
  {
    const q = await page(null, { __nodemo: false, __guide: true });
    await q.waitForTimeout(1500);
    let v = await q.evaluate(() => ({ gd: !!__g().getGD(), prem: !document.getElementById('premV').hidden }));
    ok('page neuve avec village : le choix du premier héros est ouvert, le Guide n’a pas pris la parole', v.prem && !v.gd, v);
    await q.evaluate(() => {
      __g().PORTAILMENU.aller(document.getElementById('premV'), 'heros');
      document.querySelector('#premV .pick[data-el=terre]').click();
      document.getElementById('premGo').click();
    });
    await q.waitForTimeout(1500);
    v = await q.evaluate(() => ({ gd: !!__g().getGD(), prem: !document.getElementById('premV').hidden, hero: __g().getHero() }));
    ok('le choix fait, le Guide prend la parole', v.gd && !v.prem && v.hero === 'terre', v);
    await q.close();
  }

  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 8).join('\n'));
  await b.close();
})();
