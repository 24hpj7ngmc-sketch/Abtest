// test de l'écran de jeu commun (ATH) au lobby (phase 2 du chantier « ATH global ») : barre d'outils Main / Marteau / Pelle, sélecteur des armes possédées, sous-menus, bandeau, alliés, bouton du groupe, visée glissée et sniper au relâcher, ids en double.   usage : node tests/runath.js   (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 300)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 300));
  });
  await p.addInitScript(() => {
    window.__nohv = true;
    window.__autoPanel = false;
    window.__noguide = true;
    window.__nodemo = true;
    localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"elAll":1}');
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(900);
  const G = f => p.evaluate(f),
    W = ms => p.waitForTimeout(ms),
    cdp = await ctx.newCDPSession(p);
  let nd = 0;
  const doigt = () => {
    const id = ++nd;
    let pos = null;
    const pt = () => [{ x: pos.x, y: pos.y, id, radiusX: 1, radiusY: 1 }];
    return {
      down: async (x, y) => {
        pos = { x, y };
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt() });
      },
      move: async (x, y) => {
        pos = { x, y };
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt() });
        await W(40);
      },
      up: async () => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await W(60);
      }
    };
  };
  const ctr = sel =>
    p.evaluate(s => {
      const r = document.querySelector(s).getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, sel);
  const tap = async sel => {
    const c = await ctr(sel),
      d = doigt();
    await d.down(c.x, c.y);
    await d.up();
    await W(150);
  };
  const tool = () => G(() => __g().LB.tool),
    txt = s => p.locator(s).innerText(),
    lec = () => G(() => ({ tir: __g().ath.tir, visee: __g().ath.visee, main: __g().ath.main }));
  const front = async () => {
    await G(() => {
      const L = __g().LB;
      L.x = 0;
      L.z = -30;
      L.y = __g().hAt(0, -30);
      L.yaw = 0;
      L.pitch = 0;
    });
    await W(250);
  };
  await front();
  // ---------- les cases ----------
  ok(
    "un seul exemplaire de chaque id du module, aucun reste de l'ancien écran",
    await G(
      () =>
        [
          'mini',
          'joy',
          'knob',
          'toast',
          'pads',
          'padMain',
          'bFire',
          'bJump',
          'bFree',
          'bSneak',
          'bAb',
          'bUlt',
          'band',
          'outils',
          'sous',
          'btns',
          'armes',
          'hp',
          'cross',
          'wheelL'
        ].every(i => document.querySelectorAll('#' + i).length === 1) &&
        ['lTop', 'lHot', 'lSub', 'aLab', 'lBar', 'lobH', 'lGrp'].every(i => !document.getElementById(i) || i === 'lGrp')
    )
  );
  ok(
    'trois outils : Main, Marteau, Pelle ; Main en main au départ',
    (await p.locator('#outils small').allInnerTexts()).join('|') === 'Main|Marteau|Pelle' &&
      (await tool()) === 'main' &&
      (await lec()).main === 'outil'
  );
  ok(
    'plus de bouton Viser, ni barre de vie (Compétence et Ultime servent au lobby depuis la V15.4)',
    await G(
      () =>
        !document.getElementById('bAim') &&
        ['hp'].every(
          i =>
            getComputedStyle(document.getElementById(i)).visibility === 'hidden' ||
            document.getElementById(i).hidden ||
            document.getElementById(i).classList.contains('vh')
        )
    )
  );
  // ---------- le bandeau ----------
  let bd = await txt('#band');
  const enc = (await txt('#encart')).replace(/\s+/g, ' ');
  ok(
    'bandeau : les stats du joueur, héros, or, éclats («' + bd.replace(/\n/g, ' ') + '»), sans l’évolution de l’île',
    /Braise/.test(bd) && /300/.test(bd) && /Or/i.test(bd) && !/Évolution/i.test(bd)
  );
  ok(
    'encart à droite de la mini-carte : les stats de l’île («' + enc + '»)',
    /Évolution 1 \/ 6/i.test(enc) &&
      (await G(() => {
        const m = document.getElementById('mini').getBoundingClientRect(),
          e = document.getElementById('encart').getBoundingClientRect(),
          b = document.getElementById('band').getBoundingClientRect();
        return e.left >= m.right && e.left - m.right < 20 && Math.abs(e.top - m.top) < 6 && b.left >= e.right;
      }))
  );
  await G(() => {
    __g().save.gold = 777;
  });
  await W(1000); // (pastilles) le compteur compte jusqu'au vrai total en ≈ 0,5 s
  ok("le bandeau suit l'or", (await txt('#band')).includes('777'));
  ok(
    "le bandeau, touché, ouvre le renom de l'île",
    await (async () => {
      await tap('#band');
      const v = await p.locator('#renV').isVisible();
      await W(600);
      if (v) await tap('#renX');
      await W(300);
      return v && !(await p.locator('#renV').isVisible());
    })()
  );
  // ---------- le sélecteur d'armes ----------
  await G(() => {
    const s = __g().save;
    s.hwAll = 0;
    s.hown = { feu: 1 };
    s.wown = { pistolet: 1, assaut: 1, sniper: 1 };
    s.weap = 'pistolet';
  });
  await G(() => __g().setWeap('pistolet'));
  await W(300);
  let ar = await G(() =>
    [...document.querySelectorAll('#armes .ath-a')].filter(e => !e.classList.contains('vide')).map(e => e.dataset.w)
  );
  ok(
    'sélecteur : seulement les armes possédées (« ' + ar.join(', ') + ' »)',
    ar.length === 3 &&
      ar.includes('pistolet') &&
      ar.includes('assaut') &&
      ar.includes('sniper') &&
      !ar.includes('lance')
  );
  ok(
    "l'arme au centre est celle de la sauvegarde, à la couleur de son élément",
    await G(() => {
      const c = document.querySelector('#armes .cu');
      return (
        c.dataset.w === __g().getWeap() && /Pistolet/.test(c.textContent) && c.style.getPropertyValue('--c') !== ''
      );
    })
  );
  // choisir l'arme suivante : elle est tenue en main au lobby et gardée pour les portails
  await tap('#armes .nx');
  ok(
    "toucher l'arme suivante la prend en main (tool arme, même champ de sauvegarde que la salle d'armes)",
    await G(() => {
      const g = __g();
      return (
        g.LB.tool === 'arme' &&
        g.save.weap !== 'pistolet' &&
        g.save.weap === g.getWeap() &&
        g.save.weap === document.querySelector('#armes .cu').dataset.w
      );
    })
  );
  ok(
    "l'arme est devant la caméra",
    (await G(() => {
      const L = __g().LA;
      return !!L.g && L.g.visible;
    })) && (await txt('#wheelL')).length > 0
  );
  ok(
    'une arme non possédée ne peut pas être prise',
    await G(() => {
      const g = __g(),
        av = g.getWeap();
      g.setWeap('pompe');
      return g.getWeap() === av && !g.wOk('pompe');
    })
  );
  await G(() => {
    __g().lobTool('main');
  });
  await W(200);
  // ---------- Marteau : sous-menu en un cran, ◀ ▶ ----------
  await tap('#outils [data-o=marteau]');
  ok('Marteau en main', (await tool()) === 'marteau' && (await lec()).main === 'outil');
  let ch = await p.locator('#sous .ath-chip').allInnerTexts();
  ok(
    'sous-menu du marteau : ◀ le bâtiment ▶ («' + ch.join('|').replace(/\n/g, ' ') + '»)',
    ch.length === 3 && ch[0] === '◀' && ch[2] === '▶'
  );
  const it0 = await G(() => __g().LB.item);
  await tap('#sous [data-k=">"]');
  const it1 = await G(() => __g().LB.item);
  await tap('#sous [data-k="<"]');
  await tap('#sous [data-k="<"]');
  const it2 = await G(() => __g().LB.item);
  ok(
    '▶ passe au bâtiment suivant, ◀ revient puis recule (' + it0 + ' → ' + it1 + ' → ' + it2 + ')',
    it1 !== it0 && it2 !== it0 && it2 !== it1
  );
  ok(
    "le bâtiment du sous-menu est celui qu'on pose (action Poser, étiquette)",
    (await txt('#bFire')).startsWith('Poser') && (await txt('#wheelL')).length > 0
  );
  // retoucher le marteau remet l'arme en main
  await tap('#outils [data-o=marteau]');
  ok(
    "toucher le marteau en main remet l'arme",
    (await tool()) === 'arme' && (await lec()).main === 'arme' && (await p.locator('#sous .ath-chip').count()) === 0
  );
  await tap('#outils [data-o=pelle]');
  ok(
    'Pelle : trois modes Monter / Creuser / Aplanir',
    (await tool()) === 'pelle' &&
      (await p.locator('#sous .ath-chip').allInnerTexts()).join('|') === 'Monter|Creuser|Aplanir'
  );
  await tap('#sous [data-k=down]');
  ok('choisir Creuser', (await G(() => __g().LB.mode)) === 'down');
  await tap('#outils [data-o=main]');
  ok('Main prise depuis la pelle', (await tool()) === 'main' && (await p.locator('#sous .ath-chip').count()) === 0);
  // toucher l'arme du centre avec un outil en main la remet aussi
  await G(() => __g().lobTool('marteau'));
  await W(200);
  await tap('#armes .cu');
  ok("l'arme du centre, touchée avec un outil en main, la remet", (await tool()) === 'arme');
  // ---------- la visée : Viser (appui = visée tout de suite, glisser = la caméra, lâcher = fin) ----------
  await G(() => {
    __g().setWeap('assaut');
    __g().lobTool('arme');
    __g().CB.nf = 0;
  });
  await W(300);
  const fov0 = await G(() => __g().lcam.fov),
    coin = await G(() => __g().ath.coin()),
    F = await ctr('#bFire');
  ok('arme en main : le bouton dit Viser', (await txt('#bFire b')) === 'Viser');
  {
    const d = doigt();
    await d.down(F.x - 10, F.y + 8);
    await W(500);
    const l = await lec();
    const fov1 = await G(() => __g().lcam.fov);
    ok(
      'Viser appuyé : visée tout de suite, sans bouger, le champ de vision se resserre (' +
        fov0.toFixed(0) +
        ' → ' +
        fov1.toFixed(0) +
        ')',
      l.visee && l.tir && fov1 < fov0 - 5
    );
    ok("rien sous le viseur : l'arme ne tire pas toute seule", await G(() => __g().CB.nf === 0));
    const yaw0 = await G(() => __g().LB.yaw);
    await d.move(F.x - 30, F.y + 8);
    await W(80);
    const yaw1 = await G(() => __g().LB.yaw);
    ok(
      "glisser dans le coin : la caméra tourne, plus fin qu'à l'ordinaire",
      Math.abs(yaw1 - yaw0) > 0 && Math.abs(yaw1 - yaw0) < 20 * 0.0055
    );
    await d.move(coin.x - coin.ray - 75, coin.y - 20);
    await W(80);
    ok('hors du coin : la visée reste', (await lec()).visee);
    await d.up();
    await W(500);
    ok(
      "lâcher : la visée s'enlève, le champ de vision revient",
      !(await lec()).visee && Math.abs((await G(() => __g().lcam.fov)) - fov0) < 4
    );
  }
  // avec un outil en main : jamais de visée, le bouton dit Action
  await G(() => __g().lobTool('marteau'));
  await W(200);
  {
    const d = doigt();
    await d.down(F.x - 10, F.y + 8);
    await d.move(coin.x - coin.ray - 45, coin.y - 20);
    await W(300);
    ok('avec le marteau, le bouton ne vise pas', !(await lec()).visee);
    await d.up();
    await W(200);
  }
  // ---------- le sniper : garder = lunette et caméra ; le coup part au relâcher ----------
  await G(() => {
    __g().setWeap('sniper');
    __g().lobTool('arme');
    __g().CB.nf = 0;
  });
  await W(300);
  {
    const d = doigt();
    await d.down(F.x - 10, F.y + 8);
    await W(450);
    const z = await G(() => __g().lcam.fov);
    ok('sniper : garder Viser, zoom ×4 (fov ' + z.toFixed(0) + ')', (await lec()).visee && z < 30);
    ok("sniper : tant qu'on garde, rien ne part", await G(() => __g().CB.nf === 0));
    await d.up();
    await W(300);
    ok(
      'sniper visé : au relâcher le coup part et la visée se referme',
      (await G(() => __g().CB.nf === 1)) && !(await lec()).visee
    );
    await W(1800);
  }
  // ---------- les alliés (joueurs du salon au lobby) ----------
  ok(
    "sans salon : pas d'allié",
    (await p.locator('#armes').count()) === 1 &&
      (await G(() => document.querySelectorAll('.ath-allies .ath-al').length === 0))
  );
  await G(() => {
    const g = __g();
    Object.defineProperty(g.LN, 'list', {
      configurable: true,
      get: () => [
        { me: 1, nm: 'Moi', el: 'feu', ee: 'feu', st: 'lob', here: 1, host: true },
        { nm: 'Léa', el: 'eau', ee: 'eau', st: 'lob', here: 1 },
        { nm: 'Max', el: 'terre', ee: 'terre', st: 'play', here: 0 }
      ],
      set: () => {}
    });
  });
  await W(400);
  const al = await G(() => [...document.querySelectorAll('.ath-allies .ath-al')].map(e => e.textContent));
  ok(
    'alliés : seuls les joueurs du lobby, sous la mini-carte («' + al.join('|') + '»)',
    al.length === 1 && /Léa/.test(al[0])
  );
  ok(
    'allié : portrait du héros (image) et barre pleine',
    await G(() => {
      const e = document.querySelector('.ath-allies .ath-al i'),
        u = document.querySelector('.ath-allies .ath-al u');
      return /url\(/.test(e.style.backgroundImage) && u.style.width === '100%';
    })
  );
  await G(() => {
    const g = __g();
    delete g.LN.list;
    g.LN.list = [];
  });
  // ---------- le bouton du groupe et la visite ----------
  await G(() => {
    const g = __g();
    Object.defineProperty(g.LN, 'grpShow', { configurable: true, get: () => true, set: () => {} });
    Object.defineProperty(g.LN, 'grpTxt', {
      configurable: true,
      get: () => 'Fred est en partie · Rejoindre avec Braise',
      set: () => {}
    });
  });
  await W(300);
  ok(
    "bouton « Rejoindre » rangé sous la barre d'outils (case des boutons du jeu)",
    await G(() => {
      const b = document.getElementById('lGrp');
      return !b.hidden && b.parentElement.id === 'btns' && /Fred est en partie/.test(b.textContent);
    })
  );
  await G(() => {
    const g = __g();
    delete g.LN.grpShow;
    g.LN.grpShow = false;
  });
  await W(300);
  ok('il disparaît', await G(() => document.getElementById('lGrp').hidden));
  // ---------- le Guide : sa bulle dans la case des panneaux, son étape dans le bandeau ----------
  ok(
    'la bulle du Guide est rangée dans la case des panneaux (rien ne la superpose aux cases)',
    await G(() => document.getElementById('gBub').parentElement.classList.contains('ath-panneaux'))
  );
  // ---------- pas d'écran de jeu hors du lobby ----------
  await G(() => {
    document.documentElement.classList.remove('lobby');
  });
  ok(
    "hors du lobby (un mini-jeu ouvert), l'écran de jeu du lobby est caché",
    await G(() => getComputedStyle(document.querySelector('.ath')).display === 'none')
  );
  console.log('erreurs', errs.length);
  if (errs.length) console.log(errs.slice(0, 6).join('\n'));
  console.log('ratés', bad);
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
