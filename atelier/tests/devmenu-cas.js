// (menu DEV en onglets) les cas de tests/rundevmenu.js
const fs = require('fs');
const path = require('path');
module.exports = async (p, ok, shot) => {
  const ev = f => p.evaluate(f);
  const clic = async sel => {
    await p.evaluate(s => document.querySelector('#lDevP ' + s).click(), sel);
    await p.waitForTimeout(80);
  };
  const titre = () => ev(() => document.querySelector('#lDevP .ldv-h h2').textContent);
  await ev(() => {
    const g = __g();
    document.getElementById('lDevP').hidden = false;
    g.save.devOng = 'livre';
    g.ldevDraw();
  });
  // les onglets
  const ong = ['rec', 'livre', 'moi', 'res', 'vil', 'crew', 'jou', 'rendu', 'essai'],
    noms = { rec: 'Récents', livre: 'Le livre', moi: 'Moi', res: 'Ressources', vil: 'Village', crew: 'Crew', jou: 'Joueurs', rendu: 'Rendu', essai: 'Île d’essai' },
    vus = [];
  for (const o of ong) {
    await clic(`[data-o="${o}"]`);
    vus.push((await titre()) === noms[o]);
  }
  ok('les 9 onglets s’ouvrent, une page à la fois', vus.every(Boolean), vus);
  ok('Le livre : « 4/5 » ou « 5/5 » sur l’onglet', await ev(() => /\d\/5/.test(document.querySelector('[data-o=livre]').textContent)));
  // le menu rouvre sur le dernier onglet
  await clic('[data-o="vil"]');
  await clic('[data-a="x"]');
  const re = await ev(() => {
    const g = __g();
    document.getElementById('lDevP').hidden = false;
    g.ldevDraw();
    return [g.save.devOng, document.querySelector('#lDevP .ldv-h h2').textContent, JSON.parse(localStorage.getItem('ile5-save') || '{}').devOng];
  });
  ok('le menu rouvre sur le dernier onglet (Village), gardé dans la sauvegarde', re[0] === 'vil' && re[1] === 'Village', re);
  // un lot : « › » ouvre sa page, « ‹ » revient
  await clic('[data-o="livre"]');
  await clic('[data-l="qt"]');
  const lot = await ev(() => ({
    t: document.querySelector('#lDevP .ldv-h h2').textContent,
    sw: !!document.querySelector('#lDevP .ldv-hsw .dv-sw'),
    rub: [...document.querySelectorAll('#lDevP .ldv-cap')].map(x => x.textContent).filter(Boolean),
    past: document.querySelectorAll('#lDevP .dv-past').length,
    rouge: [...document.querySelectorAll('#lDevP .dv-rouge')].map(x => x.textContent)
  }));
  ok('la page du lot 2 : titre, interrupteur, Habitants / Visiteurs / Histoire, 8 pastilles, le rouge en bas', lot.t === 'Lot 2 · Les quêtes' && lot.sw && ['Habitants', 'Visiteurs', 'Histoire'].every(r => lot.rub.includes(r)) && lot.past === 8 && lot.rouge.length === 1, lot);
  if (shot) await p.screenshot({ path: path.join(shot, 'lot2.png') });
  await clic('[data-r]');
  ok('« ‹ » revient au livre', (await titre()) === 'Le livre');
  // Récents
  await clic('[data-o="res"]');
  const or0 = await ev(() => __g().save.gold);
  await clic('[data-a="gold"]');
  await clic('[data-a="mat:az"]');
  await clic('[data-o="rec"]');
  const rec = await ev(() => ({ r: __g().save.devRec, ids: [...document.querySelectorAll('#lDevP .ldv-corps [data-a]')].map(x => x.dataset.a), or: __g().save.gold }));
  ok('Récents se remplit (le dernier touché d’abord) et le bouton y marche pareil', rec.r[0] === 'mat:az' && rec.r[1] === 'gold' && rec.ids.includes('gold') && rec.or === or0 + 1000, rec);
  await clic('.ldv-corps [data-a="gold"]');
  ok('« +1 000 or » touché depuis Récents', (await ev(() => __g().save.gold)) === or0 + 2000);
  // le rouge : deux appuis
  await clic('[data-o="moi"]');
  await ev(() => (__g().save.we = { test: 1 }));
  await clic('[data-a="zero"]');
  const r1 = await ev(() => [Object.keys(__g().save.we).length, document.querySelector('#lDevP [data-a=zero]').textContent]);
  await clic('[data-a="zero"]');
  const r2 = await ev(() => Object.keys(__g().save.we).length);
  ok('un bouton rouge demande deux appuis (« Sûr ? »)', r1[0] === 1 && /Sûr/.test(r1[1]) && r2 === 0, [r1, r2]);
  // chez un autre : désactivé, avec la raison
  const vis = await ev(() => {
    const g = __g();
    g.VISIT.mine = g.VISIT.mine || { vil: g.save.vil, evo: g.save.evo, place: g.save.place };
    g.VISIT.on = true;
    g.save.devOng = 'vil';
    g.ldevDraw();
    const b = document.querySelector('#lDevP [data-a=bmax]'),
      ids = g.ldevIds();
    g.ldevClic('bmax');
    const o = { off: b.disabled, txt: b.textContent, tous: g.LDEV_ILE.every(a => ids.includes(a) || ['rangerG', 'avantG'].includes(a)) };
    g.VISIT.on = false;
    return o;
  });
  ok('chez un autre : les boutons de l’île restent, désactivés, 🔒 « pas sur l’île d’un autre »', vis.off && /🔒/.test(vis.txt) && /pas sur l’île d’un autre/.test(vis.txt) && vis.tous, vis);
  if (shot) {
    await ev(() => {
      __g().VISIT.mine = __g().VISIT.mine || { vil: __g().save.vil, evo: __g().save.evo, place: __g().save.place };
      __g().VISIT.on = true;
      __g().ldevDraw();
    });
    await p.screenshot({ path: path.join(shot, 'village-chez-un-autre.png') });
    await ev(() => {
      __g().VISIT.on = false;
      __g().ldevDraw();
    });
  }
  // Joueurs, avec le pote simulé
  await clic('[data-o="crew"]');
  await clic('[data-a="pote"]');
  await p.waitForTimeout(700);
  await clic('[data-o="jou"]');
  const j0 = await ev(() => ({ n: document.querySelectorAll('#lDevP .ldv-jou').length, av: !!__g().LN.av.faux }));
  ok('Joueurs : le pote simulé a sa ligne', j0.n === 1 && j0.av, j0);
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
  ok('DEV allumé pour lui, puis « Retirer le DEV à tous » (deux appuis)', d1[0].includes('faux') && d1[1] && d2 === 0, [d1, d2]);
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
    o.autreIle = g.dvRecu(host, Object.assign({}, msg, { dvj: Object.assign({}, msg.dvj, { io: 'ailleurs' }) }), isle, host, false);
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
  ok('un message « DEV / viens » qui ne vient pas du chef (ou d’une autre île) est refusé', !net.pirate && !net.pirateBouge && !net.autreIle, net);
  ok('celui du chef : « viens » me pose près de lui, le DEV prêté donne tout, puis il est rendu', net.chef && net.venu && net.prete && net.toutChezLui && net.rendu, net);
  await ev(() => {
    __g().save.dev = __g().save.devOk = true;
    document.getElementById('lDevP').hidden = false;
    __g().ldevDraw();
  });
  if (shot) {
    for (const o of ['livre', 'moi', 'res', 'vil', 'crew', 'rendu', 'essai', 'rec']) {
      await clic(`[data-o="${o}"]`);
      await p.screenshot({ path: path.join(shot, o + '.png') });
    }
  }
};
