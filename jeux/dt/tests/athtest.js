// V6.2 : l'écran de jeu sur le modèle commun ATH (atelier/ath, décision de Frédéric du 30/11). Vérifie : le bandeau « Jour · stats » (la Vie seulement dans « Ils arrivent »,
// les zombies restants pendant le jour), l'alerte rouge « Dedans », la vie en barre fine en bas au centre, le joystick discret au repos, l'étiquette d'action en une ligne
// sous le viseur (orange quand la pose est refusée), le panneau du jour dans la case « panneaux » (sous le bandeau), la Boutique pâlie / dorée.
//                                                                                           node tests/athtest.js   (≈ 15 s)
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
  await p.goto('file://' + path.resolve('test3d.html'));
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    Object.assign(__dt.save, { mode: 'out', hero: 'feu', weap: 'fusil', cash: 0, snd: false });
    __dt.newGame(1);
  });
  await p.waitForTimeout(600);
  const vu = id =>
    p.evaluate(i => {
      const e = document.getElementById(i);
      return !!e && !e.hidden && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0;
    }, id);
  // les stats du bandeau : { nom: valeur } ; l'objectif en tête sous la clé '_obj'
  const bande = () =>
    p.evaluate(() => {
      const r = {},
        o = document.querySelector('#band .o');
      if (o) r._obj = o.textContent;
      for (const s of document.querySelectorAll('#band .s')) {
        const n = s.querySelector('small');
        r[n ? n.textContent : '_' + s.textContent] = s.querySelector('b').textContent;
      }
      return r;
    });
  // préparation : le panneau du jour est là, pas de chiffre « Zombies »
  T('préparation : le panneau du jour et « Lancer le jour »', (await vu('wave')) && (await vu('go')));
  let bd = await bande();
  T(
    'bandeau : « Jour 1/10 » puis Ville, Pièces, Niv.',
    bd._obj === 'Jour 1/10' && bd.Ville === '100' && bd['Pièces'] === '0' && bd['Niv.'] === 'Toit',
    JSON.stringify(bd)
  );
  T('préparation : pas de « Zombies » ; mode fuite : pas de « Vie » (la Ville, si)', bd.Zombies === undefined && bd.Vie === undefined);
  // le panneau du jour est sous le bandeau (case « panneaux »), rien ne le recouvre
  const pos = await p.evaluate(() => {
    const w = document.getElementById('wave').getBoundingClientRect(),
      bn = document.getElementById('band').getBoundingClientRect(),
      m = document.getElementById('mini').getBoundingClientRect(),
      o = document.getElementById('outils').getBoundingClientRect();
    return { w: [w.left, w.top, w.right, w.bottom], bn: [bn.left, bn.top, bn.right, bn.bottom], m: m.right, o: o.left };
  });
  T(
    'panneau du jour : sous le bandeau, entre la mini-carte et la barre d’outils',
    pos.w[1] >= pos.bn[3] - 1 && pos.w[0] >= pos.m - 1 && pos.w[2] <= pos.o + 1,
    JSON.stringify(pos)
  );
  // la vie : barre fine, en bas au centre
  const hp = await p.evaluate(() => {
    const h = document.getElementById('hp').getBoundingClientRect();
    return { h: h.height, bas: h.bottom, milieu: (h.left + h.right) / 2 };
  });
  T('la vie : barre fine en bas au centre, sans chiffres', hp.h <= 8 && hp.bas > 340 && Math.abs(hp.milieu - 422) < 40, JSON.stringify(hp));
  // joystick discret au repos
  const op = await p.evaluate(() => +getComputedStyle(document.getElementById('joy')).opacity);
  T('joystick à peine visible au repos', op < 0.5, String(op));
  // le jour : plus de panneau, les zombies restants dans le bandeau
  await p.evaluate(() => {
    __dt.S.p.invul = 1e9;
    __dt.startDay(__dt.S);
  });
  await p.waitForTimeout(500);
  bd = await bande();
  const left = await p.evaluate(() => Math.max(0, __dt.S.left));
  T('jour en cours : plus de panneau du jour', !(await vu('wave')));
  T(
    'jour en cours : « Zombies » dans le bandeau',
    bd.Zombies !== undefined && Math.abs(+bd.Zombies - left) <= 3,
    JSON.stringify(bd) + ' / ' + left
  );
  // l'étiquette d'action : une ligne sous le viseur ; orange quand il n'y a plus de tourelle libre
  await p.evaluate(() => {
    __dt.setTool('marteau');
    const S = __dt.S,
      P = S.p;
    let vide = null;
    for (const s of SLOTS) if (slotOn(S.P, s, S.mode) && s.k === 'toit' && !__dt.save.layout[SLOTS.indexOf(s)]) vide = vide || s;
    S.P.turrets = Math.min(S.P.turrets, placedCount(__dt.save)); // aucune tourelle libre : la pose est refusée
    P.x = vide.x * 0.55;
    P.z = vide.z * 0.55;
    const oeil = eyeP(P),
      vx = vide.x - oeil[0],
      vy = vide.y + 0.4 - oeil[1],
      vz = vide.z - oeil[2];
    P.yaw = Math.atan2(-vx, -vz);
    P.pitch = Math.atan2(vy, Math.hypot(vx, vz));
  });
  await p.waitForTimeout(300);
  const lab = await p.evaluate(() => {
    const e = document.getElementById('wheelL'),
      r = e.getBoundingClientRect(),
      c = document.getElementById('cross').getBoundingClientRect();
    return {
      vu: !!e.textContent && r.width > 0,
      ligne: r.height < 22,
      sous: r.top >= c.bottom - 2 && r.top < c.bottom + 30 && Math.abs(r.left + r.width / 2 - (c.left + c.width / 2)) < 3,
      couleur: getComputedStyle(e).color,
      texte: e.textContent
    };
  });
  T("étiquette d'action : une ligne centrée sous le viseur", lab.vu && lab.ligne && lab.sous, JSON.stringify(lab));
  T("pose refusée : l'étiquette passe en orange", lab.couleur === 'rgb(255, 184, 90)', lab.couleur);
  // le sous-menu du marteau est sous la barre d'outils, avec le compte des tourelles
  const sm = await p.evaluate(() => {
    const o = document.getElementById('outils').getBoundingClientRect(),
      s = document.getElementById('sous'),
      r = s.getBoundingClientRect();
    return { puces: s.children.length, sel: s.querySelectorAll('.sel').length, sous: r.top >= o.bottom - 1, texte: s.textContent };
  });
  T(
    'marteau : sous-menu des tourelles sous la barre, une puce choisie, le compte',
    sm.puces >= 2 && sm.sel === 1 && sm.sous && /tourelles/.test(sm.texte),
    JSON.stringify(sm)
  );
  // la boutique : pâlie sans argent, dorée quand une case est achetable
  await p.evaluate(() => {
    __dt.setTool('fusil');
    const S = __dt.S,
      s = SHOPS[0];
    Object.assign(S.p, { x: s.x - 1.6, z: s.z, yaw: -Math.PI / 2, pitch: -0.2 });
    __dt.save.cash = 0;
  });
  await p.waitForTimeout(300);
  const pale = await p.evaluate(() => getComputedStyle(document.getElementById('bTree')).opacity);
  await p.evaluate(() => (__dt.save.cash = 100000));
  await p.waitForTimeout(300);
  const dore = await p.evaluate(() => {
    const e = document.getElementById('bTree');
    return [e.classList.contains('on'), getComputedStyle(e).opacity];
  });
  T(
    "Boutique pâlie quand rien n'est achetable, dorée sinon",
    (await vu('bTree')) && +pale < 0.7 && dore[0] && +dore[1] === 1,
    pale + ' → ' + dore
  );
  // jour 6 : des zombies entrent dans l'immeuble : l'alerte rouge « N dedans »
  await p.evaluate(() => {
    __dt.newGame(6);
  });
  await p.waitForTimeout(400);
  await p.evaluate(() => {
    __dt.S.p.invul = 1e9;
    __dt.startDay(__dt.S);
  });
  let dedans = { n: 0 };
  for (let k = 0; k < 40 && !(dedans.n > 0 && dedans.al); k++) {
    await p.waitForTimeout(500);
    dedans = await p.evaluate(() => {
      const S = __dt.S;
      let n = 0;
      for (let k = 0; k < S.nAct; k++) {
        const i = S.act[k],
          e = S.z.st[i];
        if (e === 7 || (e === 3 && S.z.lv[i] < NLV)) n++;
      }
      const al = [...document.querySelectorAll('.ath-alertes div')].find(e => /dedans/.test(e.textContent));
      return { n, al: al ? al.textContent : '', rouge: al ? getComputedStyle(al).color : '' };
    });
  }
  T(
    "jour 6 : l'alerte « Dedans » compte les zombies entrés",
    dedans.n > 0 && /^\d+ dedans$/.test(dedans.al) && dedans.rouge === 'rgb(255, 107, 91)',
    JSON.stringify(dedans)
  );
  // « Ils arrivent » : la Vie dans le bandeau, pas la Ville
  await p.evaluate(() => {
    __dt.save.mode = 'in';
    __dt.newGame(1);
  });
  await p.waitForTimeout(500);
  bd = await bande();
  T('« Ils arrivent » : la Vie dans le bandeau, pas la Ville', bd.Vie !== undefined && bd.Ville === undefined, JSON.stringify(bd));
  console.log(errs.length ? errs.join('\n') : 'erreurs 0');
  console.log(ok + ' OK, ' + ko + ' ratés');
  await b.close();
})();
