// (menu DEV clair, V25.5) les cas de tests/rundevmenu.js : 7 onglets, recherche, favoris, rouge, visite, joueurs, réseau
const fs = require('fs');
const path = require('path');
module.exports = async (p, ok, shot) => {
  const ev = f => p.evaluate(f);
  const clic = async sel => {
    await p.evaluate(s => document.querySelector('#lDevP ' + s).click(), sel);
    await p.waitForTimeout(80);
  };
  // un appui long au doigt (vrais événements tactiles, comme sur le téléphone)
  const appuiLong = async sel => {
    const bx = await p.locator('#lDevP ' + sel).boundingBox(),
      c = await p.context().newCDPSession(p);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bx.x + 8, y: bx.y + 8 }] });
    await p.waitForTimeout(700);
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.waitForTimeout(150);
    await c.detach();
  };
  const titre = () => ev(() => document.querySelector('#lDevP .ldv-h h2').textContent);
  await ev(() => {
    document.getElementById('lDevP').hidden = false;
    __g().ldevOuvrir();
  });
  ok('le menu s’ouvre sur les Favoris', (await titre()) === 'Favoris');
  // les onglets
  const noms = {
      fav: 'Favoris',
      va: 'Aller',
      av: 'Avoir',
      co: 'Construire',
      hi: 'Histoire',
      te: 'Temps',
      tq: 'Technique'
    },
    vus = [];
  for (const o of Object.keys(noms)) {
    await clic(`[data-o="${o}"]`);
    vus.push((await titre()) === noms[o]);
  }
  ok('les 7 onglets s’ouvrent, une page à la fois', vus.every(Boolean), vus);
  ok(
    'Technique : « n/7 » lots allumés sur l’onglet',
    await ev(() => /\d\/7/.test(document.querySelector('[data-o=tq]').textContent))
  );
  // la règle d'or : chaque bouton à un seul endroit, avec un nom ; jamais « Lot … »
  const cat = await ev(() => {
    const L = __g().ldevCat(),
      ids = L.map(e => e.id);
    return {
      doubles: ids.filter((a, i) => ids.indexOf(a) !== i),
      lot: [...document.querySelectorAll('#lDevP .ldv-corps')]
        .map(c => c.textContent)
        .join(' ')
        .match(/Lot [0-9A-D]\b/g)
    };
  });
  ok('chaque bouton à un seul endroit (le catalogue n’a pas de doublon)', !cat.doubles.length, cat.doubles);
  ok('plus de « Lot 3 », « Lot C »… dans Technique', !cat.lot, cat.lot);
  // le menu rouvre sur les Favoris (le bouton DEV de l'écran)
  await clic('[data-o="co"]');
  await clic('[data-a="x"]');
  const re = await ev(() => {
    document.getElementById('lDevP').hidden = false;
    __g().ldevOuvrir();
    return document.querySelector('#lDevP .ldv-h h2').textContent;
  });
  ok('fermé puis rouvert : les Favoris', re === 'Favoris', re);
  // la recherche, dans tous les onglets
  await p.fill('#lDevP .ldv-q input', 'chantier');
  await p.waitForTimeout(100);
  const q = await ev(() => ({
    t: document.querySelector('#lDevP .ldv-h h2').textContent,
    ids: [...document.querySelectorAll('#lDevP .ldv-corps [data-a]')].map(b => b.dataset.a),
    onglet: (document.querySelector('#lDevP .ldv-corps [data-a=chfin] small') || {}).textContent
  }));
  ok(
    'recherche « chantier » : Finir les chantiers (Construire), le Moulin et la Serre…',
    q.t === 'Recherche' && q.ids.includes('chfin') && q.ids.includes('l3:bati') && /Construire/.test(q.onglet),
    q
  );
  const qa = await ev(() =>
    __g()
      .ldevTrouve('ÉVOLUTION')
      .map(e => e.id)
      .concat(
        __g()
          .ldevTrouve('grand place')
          .map(e => e.id)
      )
  );
  ok('sans accents ni majuscules', qa.includes('evo') && qa.includes('va:place'), qa);
  if (shot) await p.screenshot({ path: path.join(shot, 'recherche.png') });
  const or0 = await ev(() => __g().save.gold);
  await p.fill('#lDevP .ldv-q input', 'or');
  await p.waitForTimeout(100);
  await clic('.ldv-corps [data-a="gold"]');
  ok('un résultat se touche et marche (+100 000 or)', (await ev(() => __g().save.gold)) === or0 + 100000);
  await p.fill('#lDevP .ldv-q input', '');
  // derniers boutons et favoris (appui long)
  const fav = await ev(() => ({
    rec: __g().save.devRec[0],
    ids: [...document.querySelectorAll('#lDevP .ldv-corps [data-a]')].map(b => b.dataset.a)
  }));
  ok(
    'Favoris : les 8 tuiles de départ, et « Derniers boutons »',
    ['bmax', 'chfin', 'gold', 'mat', 'home', 'gate', 'jour', 'fly'].every(a => fav.ids.includes(a)) &&
      fav.rec === 'gold',
    fav
  );
  await clic('[data-o="av"]');
  const h0 = await ev(() => JSON.stringify(__g().save.hl));
  await appuiLong('[data-a=hmax]');
  const lp = await ev(() => ({
    f: (__g().save.devFav || __g().LDEV_FAV0 || []).length,
    a: (__g().save.devFav || []).includes('hmax')
  }));
  ok(
    'appui long : un 9e favori est refusé (8 au plus), et le bouton ne joue pas',
    !lp.a && (await ev(() => JSON.stringify(__g().save.hl))) === h0,
    lp
  );
  await ev(() => (__g().save.devFav = ['bmax', 'gold']));
  await ev(() => __g().ldevDraw());
  await appuiLong('[data-a=hmax]');
  ok(
    'appui long : ajouté, gardé dans la sauvegarde du téléphone',
    await ev(
      () => __g().save.devFav.includes('hmax') && JSON.parse(localStorage.getItem('ile5-save')).devFav.includes('hmax')
    )
  );
  // un bouton d'un lot éteint : grisé, avec où l'allumer
  const lotOff = await ev(() => {
    const g = __g();
    g.ldevClic('lc:lc');
    g.save.devOng = 'hi';
    g.ldevDraw();
    const b = document.querySelector('#lDevP [data-a="lc:boss"]'),
      o = { off: b.disabled, txt: b.textContent };
    g.ldevClic('lc:lc');
    return o;
  });
  ok(
    'un lot éteint : son bouton grisé « allume « Le gardien des nuages » dans Technique »',
    lotOff.off && /Le gardien des nuages/.test(lotOff.txt),
    lotOff
  );
  // le rouge : deux appuis
  await clic('[data-o="av"]');
  await ev(() => (__g().save.we = { test: 1 }));
  await clic('[data-a="zero"]');
  const r1 = await ev(() => [
    Object.keys(__g().save.we).length,
    document.querySelector('#lDevP [data-a=zero]').textContent
  ]);
  await clic('[data-a="zero"]');
  const r2 = await ev(() => Object.keys(__g().save.we).length);
  ok('un bouton rouge demande deux appuis (« Sûr ? »)', r1[0] === 1 && /Sûr/.test(r1[1]) && r2 === 0, [r1, r2]);
  // chez un autre : désactivé, avec la raison
  const vis = await ev(() => {
    const g = __g();
    g.VISIT.mine = g.VISIT.mine || { vil: g.save.vil, evo: g.save.evo, place: g.save.place };
    g.VISIT.on = true;
    g.save.devOng = 'co';
    g.ldevDraw();
    const b = document.querySelector('#lDevP [data-a=bmax]'),
      ids = g.ldevIds();
    g.ldevClic('bmax');
    const o = {
      off: b.disabled,
      txt: b.textContent,
      tous: g.LDEV_ILE.every(a => ids.includes(a) || ['rangerG', 'avantG'].includes(a)),
      retour: g.ldvAilleurs('retour') && g.ldvAilleurs('etat:niv6')
    };
    g.VISIT.on = false;
    return o;
  });
  ok(
    'chez un autre : les boutons de l’île restent, désactivés, 🔒 « pas sur l’île d’un autre » (Retour et états aussi)',
    vis.off && /🔒/.test(vis.txt) && /pas sur l’île d’un autre/.test(vis.txt) && vis.tous && vis.retour,
    vis
  );
  if (shot) {
    await ev(() => {
      __g().VISIT.mine = __g().VISIT.mine || { vil: __g().save.vil, evo: __g().save.evo, place: __g().save.place };
      __g().VISIT.on = true;
      __g().ldevDraw();
    });
    await p.screenshot({ path: path.join(shot, 'construire-chez-un-autre.png') });
    await ev(() => {
      __g().VISIT.on = false;
      __g().ldevDraw();
    });
  }
  // Joueurs, avec le pote simulé
  await clic('[data-o="tq"]');
  await clic('[data-a="pote"]');
  await p.waitForTimeout(700);
  await ev(() => __g().ldevDraw());
  const j0 = await ev(() => ({ n: document.querySelectorAll('#lDevP .ldv-jou').length, av: !!__g().LN.av.faux }));
  ok('Technique, joueurs : le pote simulé a sa ligne', j0.n === 1 && j0.av, j0);
  if (shot) await p.screenshot({ path: path.join(shot, 'joueurs.png') });
  await clic('[data-a="jou:va:0"]');
  const j1 = await ev(() => {
    const g = __g(),
      a = g.LN.av.faux;
    return Math.hypot(a.x - g.LB.x, a.z - g.LB.z);
  });
  ok('« Aller vers lui » me pose à côté de lui', j1 < 4, j1);
  await ev(() => {
    const g = __g();
    g.LB.x += 40;
    g.LB.z += 10;
    g.ldevDraw();
  });
  await clic('[data-a="jou:viens:0"]');
  await p.waitForTimeout(150);
  const j2 = await ev(() => {
    const g = __g(),
      a = g.LN.av.faux;
    return Math.hypot(a.x - g.LB.x, a.z - g.LB.z);
  });
  ok('« Le faire venir » le pose à côté de moi', j2 < 6, j2);
  await clic('[data-a="jou:dev:0"]');
  const d1 = await ev(() => [__g().DVJ.dev.slice(), !!document.querySelector('#lDevP [data-a="jou:dev:0"].on')]);
  await clic('[data-a="jou:devx"]');
  await clic('[data-a="jou:devx"]');
  const d2 = await ev(() => __g().DVJ.dev.length);
  ok('DEV allumé pour lui, puis « Retirer le DEV à tous » (deux appuis)', d1[0].includes('faux') && d1[1] && d2 === 0, [
    d1,
    d2
  ]);
  // les messages du réseau : seul le chef de cette île est écouté
  const net = await ev(() => {
    const g = __g(),
      isle = 'ile-test',
      host = { peer: 'chef1' },
      autre = { peer: 'pirate' },
      me0 = g.LN.me,
      x0 = g.LB.x,
      dev0 = [g.save.dev, g.save.devOk],
      msg = { nm: 'Grand Dieu tout-puissant', dvj: { dev: ['moi1'], vi: { n: 1, a: 'moi1', x: 5, z: 6 }, io: isle } },
      o = {};
    g.LN.me = 'moi1';
    o.pirate = g.dvRecu(autre, msg, isle, host, false);
    o.pirateBouge = g.LB.x !== x0;
    o.autreIle = g.dvRecu(
      host,
      Object.assign({}, msg, { dvj: Object.assign({}, msg.dvj, { io: 'ailleurs' }) }),
      isle,
      host,
      false
    );
    o.chef = g.dvRecu(host, msg, isle, host, false);
    o.venu = Math.abs(g.LB.x - 5) < 0.01 && Math.abs(g.LB.z - 6) < 0.01;
    o.toast = (document.getElementById('toast') || {}).textContent || '';
    g.save.dev = g.save.devOk = false;
    g.dvFin(true);
    o.prete = g.save.dev && g.save.devOk && g.LN.devPrete;
    g.VISIT.on = true;
    o.toutChezLui = !g.ldvAilleurs('bmax');
    g.VISIT.on = false;
    g.dvFin(false);
    o.rendu = !g.save.dev && !g.save.devOk && !g.save.devPret;
    g.save.dev = dev0[0];
    g.save.devOk = dev0[1];
    g.LN.me = me0;
    return o;
  });
  ok(
    'un message « DEV / viens » qui ne vient pas du chef (ou d’une autre île) est refusé',
    !net.pirate && !net.pirateBouge && !net.autreIle,
    net
  );
  ok(
    'celui du chef : « viens » me pose près de lui, le DEV prêté donne tout, puis il est rendu',
    net.chef && net.venu && net.prete && net.toutChezLui && net.rendu,
    net
  );
  await ev(() => {
    __g().save.dev = __g().save.devOk = true;
    document.getElementById('lDevP').hidden = false;
    __g().ldevDraw();
  });
  await ev(() => {
    __g().save.dev = __g().save.devOk = true;
    document.getElementById('lDevP').hidden = false;
    __g().ldevDraw();
  });
  if (shot) {
    for (const o of ['fav', 'va', 'av', 'co', 'hi', 'te', 'tq']) {
      await clic(`[data-o="${o}"]`);
      await p.screenshot({ path: path.join(shot, o + '.png') });
    }
  }
};
