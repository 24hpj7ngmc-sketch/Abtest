// V6.2 : le sélecteur d’armes, la barre d’outils ; V6.7 : Viser (tir auto sur cible en visant, sniper au relâcher, Masse), sur de vrais gestes tactiles ou la visée forcée.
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
  // --- V6.7 : Viser tenu = tir auto sur cible ; sniper au relâcher ; hors visée l'appui seul ne tire pas ; la Masse frappe
  // (la visée est forcée par ath.viser : le module actuel ne la donne qu'en glissant hors du coin, le nouveau, à l'appui)
  await p.evaluate(() => {
    __dt.S.weap = 'pistolet';
    __dt.save.weap = 'pistolet';
    __dt.setTool('fusil');
    window.__sh = 0;
    const f = SND.play;
    SND.play = function (k, w) {
      if (k === 'shot') window.__sh++;
      return f.apply(this, arguments);
    };
    window.__ms = 0;
    const m = window.useMasse;
    window.useMasse = function () {
      window.__ms++;
      return m.apply(this, arguments);
    };
    // un zombie posé à 14 m devant le joueur (cap fixé vers le nord), ou 14 m à sa gauche (hors du viseur)
    window.__zom = dx => {
      const S = __dt.S,
        Z = S.z;
      S.p.yaw = 0;
      S.p.pitch = 0;
      spawnOne(S);
      const i = S.act[S.nAct - 1],
        e = eyeP(S.p);
      Z.x[i] = e[0] + (dx ? -14 : 0);
      Z.z[i] = e[2] + (dx ? 0 : -14);
      Z.y[i] = e[1] - 1.05;
      Z.st[i] = 1;
      return i;
    };
    window.__tue = () => {
      const S = __dt.S;
      for (let k = 0; k < S.nAct; k++) S.z.st[S.act[k]] = 0;
    };
  });
  const tirs2 = () => p.evaluate(() => window.__sh);
  const raz = () =>
    p.evaluate(() => {
      window.__sh = 0;
      window.__ms = 0;
      __dt.S.p.fireT = 0;
    });
  await raz();
  await p.evaluate(() => (window.__tue(), window.__zom(1), (__dt.S.p.yaw = 0)));
  await p.evaluate(() => ath.viser(true));
  await p.waitForTimeout(900);
  T('en visant, viseur à côté de l’ennemi : pas de tir', (await tirs2()) === 0 && (await etat()).ads, String(await tirs2()));
  // le zombie est reposé toutes les 150 ms (il meurt au premier coup) : on compte les tirs de la cadence normale
  await p.evaluate(() => {
    window.__tue();
    window.__zom(0);
    window.__iv = setInterval(() => (window.__tue(), window.__zom(0)), 150);
    ath.viser(true);
  });
  await p.waitForTimeout(1000);
  await p.evaluate(() => clearInterval(window.__iv));
  const n1 = await tirs2();
  T('en visant, viseur sur l’ennemi : l’arme tire seule', n1 >= 3, String(n1));
  await p.evaluate(() => ath.viser(false));
  await p.evaluate(() => {
    window.__tue();
    window.__zom(0);
  });
  await raz();
  await p.waitForTimeout(800);
  T(
    'visée relâchée : le viseur sur l’ennemi tire quand même (tir auto sans visée, V6.8)',
    (await tirs2()) > 0 && !(await etat()).ads,
    String(await tirs2())
  );
  // l’ennemi à côté du viseur : l’appui seul ne doit pas tirer
  await p.evaluate(() => (window.__tue(), window.__zom(1)));
  await raz();
  await p.evaluate(() => {
    athTir(true);
  });
  await p.waitForTimeout(800);
  await p.evaluate(() => athTir(false, { relache: false, visee: false }));
  T('hors visée, sur.tir(true) d’une arme qui vise ne tire pas', (await tirs2()) === 0, String(await tirs2()));
  // lance-flammes : la cible hors de portée (14 m) n’est pas tirée
  await p.evaluate(() => {
    __dt.S.weap = 'lance';
    __dt.save.weap = 'lance';
    window.__tue();
    window.__zom(0);
    ath.viser(true);
  });
  const armeLF = await p.evaluate(() => weapOf(__dt.S));
  await raz();
  await p.waitForTimeout(700);
  T(
    'lance-flammes : cible au-delà de sa portée, rien',
    armeLF.range >= 14 || (await tirs2()) === 0,
    'portée ' + armeLF.range + ', tirs ' + (await tirs2())
  );
  await p.evaluate(() => ath.viser(false));
  // sniper : rien en gardant Viser, un coup au relâcher visé, puis la lunette se referme
  await p.evaluate(() => {
    __dt.S.weap = 'sniper';
    __dt.save.weap = 'sniper';
    window.__tue();
    window.__zom(0);
    ath.viser(true);
  });
  await raz();
  await p.waitForTimeout(1000);
  T('sniper : Viser gardé sur l’ennemi, rien ne part', (await tirs2()) === 0 && (await etat()).ads, String(await tirs2()));
  await p.evaluate(() => athTir(false, { relache: true, visee: true }));
  await p.waitForTimeout(900);
  s = await etat();
  T(
    'sniper : le coup part au relâcher, la lunette se referme',
    (await tirs2()) >= 1 && !s.ads && !s.visee,
    JSON.stringify(s) + ' tirs ' + (await tirs2())
  );
  // la Masse frappe toujours au toucher
  await p.evaluate(() => {
    __dt.save.lv.w_masse = 1;
    __dt.newGame(1);
    __dt.S.p.invul = 1e9;
    __dt.setTool('masse');
  });
  await p.waitForTimeout(300);
  await raz();
  await p.evaluate(() => athTir(true));
  await p.waitForTimeout(400);
  await p.evaluate(() => athTir(false, {}));
  T('la Masse frappe au toucher', (await p.evaluate(() => window.__ms)) >= 1, String(await p.evaluate(() => window.__ms)));
  // l'étiquette du sniper et l'ancien réglage
  await p.evaluate(() => {
    __dt.setTool('fusil');
    __dt.S.weap = 'sniper';
  });
  await p.waitForTimeout(400);
  const et = await p.evaluate(() => document.querySelector('.ath-etiq').textContent);
  T('étiquette du sniper : « garde Viser, lâche pour tirer »', /garde Viser, lâche pour tirer/.test(et), et);
  const vieux = await p.evaluate(() => {
    const t = [...document.querySelectorAll('#map button, button')].map(b => b.textContent).join('|');
    return /Tir auto|Mode de tir/.test(t) || 'auto' in __dt.save;
  });
  T('plus de réglage « tir auto » (ni dans la sauvegarde)', !vieux);
  console.log(errs.length ? errs.join('\n') : 'erreurs 0');
  console.log(ok + ' OK, ' + ko + ' ratés');
  await b.close();
})();
