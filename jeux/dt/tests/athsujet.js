// V6.2 : le sélecteur d'armes (toutes les armes du joueur + la Masse), la barre d'outils, la visée glissée hors du coin et le sniper au relâcher, sur de vrais gestes tactiles.
//                                                                                    node tests/athsujet.js   (≈ 25 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let ok = 0,
    ko = 0;
  const T = (n, c, x) => {
    c ? ok++ : ko++;
    console.log((c ? 'OK  ' : 'RATÉ') + ' ' + n + (x !== undefined ? ' — ' + x : ''));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, x, y, id = 7) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id }] });
  const centre = async sel => {
    const r = await p.locator(sel).first().boundingBox();
    return [r.x + r.width / 2, r.y + r.height / 2];
  };
  const tap = async sel => {
    const [x, y] = await centre(sel);
    await p.touchscreen.tap(x, y);
    await p.waitForTimeout(250);
  };
  const etat = () =>
    p.evaluate(() => ({
      tool: __dt.ui.tool,
      weap: __dt.S.weap,
      save: __dt.save.weap,
      ads,
      centre: (document.querySelector('.ath-armes .ath-a.cu') || {}).dataset
        ? document.querySelector('.ath-armes .ath-a.cu').dataset.w
        : '',
      visee: ath.visee
    }));
  await p.goto('file://' + path.resolve('test3d.html'));
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    Object.assign(__dt.save, { mode: 'out', hero: 'feu', weap: 'fusil', cash: 0, snd: false });
    delete __dt.save.lv.w_masse;
    __dt.newGame(1);
    __dt.S.p.invul = 1e9;
  });
  await p.waitForTimeout(600);
  // --- sélecteur : les six armes et la Masse
  const ids = await p.evaluate(() => {
    const r = [];
    const L = document.querySelectorAll('.ath-armes .ath-a');
    return [...L].map(e => e.dataset.w);
  });
  T(
    'sélecteur : arme en main au centre, voisines de chaque côté',
    ids.filter(Boolean).length === 3 && (await etat()).centre === 'fusil',
    ids.join()
  );
  await tap('.ath-armes .ath-a.nx');
  let s = await etat();
  T(
    'toucher la suivante la prend (Pistolet), sauvegardée',
    s.weap === 'pistolet' && s.save === 'pistolet' && s.centre === 'pistolet' && s.tool === 'fusil',
    JSON.stringify(s)
  );
  const [cx, cy] = await centre('.ath-armes .ath-a.cu');
  await touch('touchStart', cx, cy);
  await touch('touchMove', cx - 40, cy);
  await touch('touchMove', cx - 80, cy);
  await touch('touchEnd');
  await p.waitForTimeout(250);
  s = await etat();
  T('glisser fait défiler (une arme de plus)', s.weap !== 'pistolet' && s.weap === s.save, JSON.stringify(s));
  // --- la Masse : verrouillée
  await p.evaluate(() => __dt.setTool('fusil'));
  const aMasse = async () => {
    for (let k = 0; k < 7; k++) {
      const e = await p.$('.ath-armes .ath-a[data-w="masse"]');
      if (e) return true;
      await tap('.ath-armes .ath-a.nx');
    }
    return false;
  };
  T('la Masse est dans le sélecteur (mode fuite)', await aMasse());
  await tap('.ath-armes .ath-a[data-w="masse"]');
  s = await etat();
  T('Masse verrouillée : refusée, le sélecteur revient sur l’arme', s.tool === 'fusil' && s.centre === s.weap, JSON.stringify(s));
  await p.evaluate(() => {
    __dt.save.lv.w_masse = 1;
    __dt.newGame(1);
    __dt.S.p.invul = 1e9;
  });
  await p.waitForTimeout(400);
  await aMasse();
  await tap('.ath-armes .ath-a[data-w="masse"]');
  s = await etat();
  T('Masse achetée : prise, au centre du sélecteur', s.tool === 'masse' && s.centre === 'masse', JSON.stringify(s));
  // une arme reprise depuis la Masse
  await tap('.ath-armes .ath-a.nx');
  s = await etat();
  T('arme choisie depuis la Masse : le fusil est en main', s.tool === 'fusil' && s.centre === s.weap, JSON.stringify(s));
  // --- barre d'outils
  const outils = await p.evaluate(() =>
    [...document.querySelectorAll('#outils button')].map(e => e.dataset.o + (e.classList.contains('lock') ? '*' : '')).join()
  );
  T(
    'barre d’outils : Marteau, Leurre, Frappe, Grappin (verrouillés grisés)',
    /^marteau,leurre\*?,frappe\*?,grappin\*?$/.test(outils),
    outils
  );
  await tap('#outils button[data-o="leurre"]');
  T('Leurre verrouillé : pas pris', (await etat()).tool === 'fusil');
  await tap('#outils button[data-o="marteau"]');
  T('Marteau pris au toucher, puces des tourelles', (await etat()).tool === 'marteau' && (await p.locator('#sous button').count()) >= 2);
  await tap('#outils button[data-o="marteau"]');
  T('retoucher le Marteau remet l’arme', (await etat()).tool === 'fusil');
  // --- visée glissée hors du coin
  await p.evaluate(() => {
    __dt.setWeap && 0;
    __dt.S.weap = 'pistolet';
    __dt.save.weap = 'pistolet';
    __dt.setTool('fusil');
  });
  const bf = await p.locator('#padMain').boundingBox();
  const fx = bf.x + bf.width * 0.3,
    fy = bf.y + bf.height * 0.85;
  T(
    'plus de bouton « Viser » : le bouton libre est caché au fusil',
    await p.evaluate(() => getComputedStyle(document.getElementById('bFree')).visibility === 'hidden')
  );
  await touch('touchStart', fx, fy);
  await p.waitForTimeout(200);
  T('Tir tenu dans le coin : pas de visée', !(await etat()).visee);
  for (const [x, y] of [
    [fx - 150, fy - 40],
    [500, 240]
  ]) {
    await touch('touchMove', x, y);
    await p.waitForTimeout(60);
  }
  s = await etat();
  T('doigt glissé hors du coin : visée active (ads)', s.visee && s.ads, JSON.stringify(s));
  await touch('touchEnd');
  await p.waitForTimeout(200);
  s = await etat();
  T('doigt levé : la visée s’enlève', !s.visee && !s.ads);
  // --- sniper au relâcher
  await p.evaluate(() => {
    __dt.S.weap = 'sniper';
    __dt.save.weap = 'sniper';
    __dt.S.p.fireT = 0;
  });
  await p.waitForTimeout(300);
  const tirs = () => p.evaluate(() => __dt.S.ev.filter(e => e.k === 'shot').length + (window.__tirs = window.__tirs || 0));
  await p.evaluate(() => {
    window.__nt = 0;
    const o = window.events;
  });
  const f0 = await p.evaluate(() => __dt.S.runShots || 0);
  const shotCount = () => p.evaluate(() => (__dt.S.shots !== undefined ? __dt.S.shots : (__dt.S.stats && __dt.S.stats.shots) || 0));
  await p.evaluate(() => {
    window.__sh = 0;
    const f = SND.play;
    SND.play = function (k, w) {
      if (k === 'shot') window.__sh++;
      return f.apply(this, arguments);
    };
  });
  await touch('touchStart', fx, fy);
  await p.waitForTimeout(900);
  T('sniper : tenir Tir ne tire pas et n’ouvre pas la lunette', (await p.evaluate(() => window.__sh)) === 0 && !(await etat()).ads);
  await touch('touchEnd');
  await p.waitForTimeout(700);
  T('sniper : le coup part au relâcher', (await p.evaluate(() => window.__sh)) >= 1, String(await p.evaluate(() => window.__sh)));
  await p.evaluate(() => {
    window.__sh = 0;
  });
  await p.waitForTimeout(1200);
  await touch('touchStart', fx, fy);
  await touch('touchMove', fx - 150, fy - 40);
  await touch('touchMove', 500, 240);
  await p.waitForTimeout(250);
  const vis = await etat();
  const lun = await p.evaluate(() => document.getElementById('scope').classList.contains('on'));
  T('sniper visé : lunette ouverte, rien tiré encore', vis.ads && lun && (await p.evaluate(() => window.__sh)) === 0, JSON.stringify(vis));
  await touch('touchEnd');
  await p.waitForTimeout(900);
  s = await etat();
  T(
    'sniper visé : le coup part au relâcher puis la lunette se referme',
    (await p.evaluate(() => window.__sh)) >= 1 && !s.ads && !s.visee,
    JSON.stringify(s) + ' tirs ' + (await p.evaluate(() => window.__sh))
  );
  console.log(errs.length ? errs.join('\n') : 'erreurs 0');
  console.log(ok + ' OK, ' + ko + ' ratés');
  await b.close();
})();
