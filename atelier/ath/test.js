// Test du modèle commun ATH (atelier/ath/ath.js) sur sa page d'essai (demo.html) : vrais gestes tactiles (protocole Chrome), iPhone 13 et Pixel 7, paysage et portrait.
// usage : NODE_PATH=/opt/npm-tools/node_modules node atelier/ath/test.js   (depuis la racine du dépôt ou d'ici)
const { chromium, devices } = require('playwright');
const path = require('path');
let bad = 0,
  nok = 0;
const ok = (c, t) => {
  if (c) nok++;
  else {
    bad++;
    console.log('RATÉ ' + t);
  }
};
const wait = ms => new Promise(r => setTimeout(r, ms));
async function ouvre(b, ctxOpt) {
  const ctx = await b.newContext(ctxOpt);
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, 'demo.html'));
  await wait(300);
  const cdp = await ctx.newCDPSession(p);
  // un doigt : down(x, y), move(x, y), up()
  let n = 0;
  const doigt = () => {
    const id = ++n;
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
        await wait(30);
      },
      up: async () => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await wait(40);
      }
    };
  };
  const centre = sel =>
    p.evaluate(s => {
      const r = document.querySelector(s).getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    }, sel);
  const tap = async sel => {
    const c = await centre(sel),
      d = doigt();
    await d.down(c.x, c.y);
    await d.up();
  };
  const tapAt = async (x, y) => {
    const d = doigt();
    await d.down(x, y);
    await d.up();
  };
  // Tir est le triangle du bas-gauche du coin, Saut celui du haut-droite : on touche franchement dans l'un ou dans l'autre (jamais sur la diagonale)
  const pointTir = () =>
    p.evaluate(() => {
      const c = ath.coin();
      return window.versEcran(c.x - 85, c.y - 25);
    });
  const pointSaut = () =>
    p.evaluate(() => {
      const c = ath.coin();
      return window.versEcran(c.x - 25, c.y - 85);
    });
  const ev = () => p.evaluate(() => window.EV.slice());
  const raz = () =>
    p.evaluate(() => {
      window.EV.length = 0;
      window.JEU.cam = [0, 0];
      window.JEU.camVisee = [0, 0];
    });
  const lecture = () =>
    p.evaluate(() => ({ f: ath.joy.f, r: ath.joy.r, tir: ath.tir, visee: ath.visee, main: ath.main }));
  const visee = async () => (await lecture()).visee;
  // un point du jeu, à l'écran (le coin de commandes est le coin bas droit du jeu)
  const coin = () =>
    p.evaluate(() => {
      const c = ath.coin();
      return { c, a: window.versEcran(c.x, c.y) };
    });
  const hors = async (dx, dy) => {
    const k = await coin();
    return p.evaluate(([x, y]) => window.versEcran(x, y), [k.c.x + dx, k.c.y + dy]);
  };
  return { ctx, p, errs, doigt, centre, tap, tapAt, pointTir, pointSaut, ev, raz, lecture, visee, coin, hors, cdp };
}
async function essai(b, nom, opt) {
  const t = await ouvre(b, opt);
  const { p } = t;
  const L = m => nom + ' : ' + m;
  const rot = await p.evaluate(() => document.documentElement.classList.contains('rot'));
  // ----- la visée : Tir, glisser hors du coin, revenir, lâcher -----
  {
    await t.raz();
    const f = await t.pointTir(),
      d = t.doigt(),
      k = await t.coin();
    const ray = k.c.ray;
    ok(ray > 160 && ray < 260, L('rayon de l’arc plausible (' + Math.round(ray) + ')'));
    await d.down(f.x, f.y);
    let e = await t.ev();
    ok(
      e.some(x => x[0] === 'tir' && x[1] === true),
      L('Tir appuyé')
    );
    ok((await t.lecture()).tir === true, L('tir tenu lu'));
    const dedans = await t.hors(-ray + 40, -20);
    await d.move(dedans.x, dedans.y);
    ok(!(await t.visee()), L('dans le coin : pas de visée'));
    const dehors = await t.hors(-ray - 40, -20);
    await d.move(dehors.x, dehors.y);
    ok(await t.visee(), L('dehors du coin : visée active'));
    ok((await t.lecture()).tir === true, L('le tir continue pendant la visée'));
    await t.raz();
    const d2 = await t.hors(-ray - 80, -50);
    await d.move(d2.x, d2.y);
    const cv = await p.evaluate(() => window.JEU.camVisee);
    ok(Math.abs(cv[0]) + Math.abs(cv[1]) > 10, L('la caméra tourne pendant la visée (' + cv.map(Math.round) + ')'));
    // hystérésis : juste sous la limite, la visée reste
    const lim = await t.hors(-ray - 10 + 5, -20);
    await d.move(lim.x, lim.y);
    ok(await t.visee(), L('juste en deçà de la limite : la visée reste (hystérésis)'));
    const retour = await t.hors(-ray + 20, -20);
    await d.move(retour.x, retour.y);
    ok(!(await t.visee()), L('retour dans le coin : visée enlevée'));
    ok((await t.lecture()).tir === true, L('le tir tient encore après le retour'));
    await d.move(dehors.x, dehors.y);
    ok(await t.visee(), L('ressorti : visée de nouveau'));
    await d.up();
    ok(!(await t.visee()) && (await t.lecture()).tir === false, L('lâcher : visée et tir enlevés'));
    e = await t.ev();
    const relache = e.filter(x => x[0] === 'tir' && x[1] === false);
    ok(relache.length === 1 && relache[0][2].relache === false, L('une arme normale ne tire pas « au relâcher »'));
  }
  // ----- avec un outil en main : le doigt sur Tir tourne la caméra, jamais de visée -----
  {
    await t.tap('.ath-o[data-o=marteau]');
    ok((await t.lecture()).main === 'outil', L('outil en main'));
    await t.raz();
    const f = await t.pointTir(),
      d = t.doigt(),
      k = await t.coin();
    await d.down(f.x, f.y);
    const dehors = await t.hors(-k.c.ray - 60, -20);
    await d.move(dehors.x, dehors.y);
    ok(!(await t.visee()), L('outil : pas de visée'));
    const c = await p.evaluate(() => window.JEU.cam);
    ok(Math.abs(c[0]) + Math.abs(c[1]) > 10, L('outil : le doigt sur Tir tourne la caméra'));
    await d.up();
    await t.tap('.ath-o[data-o=marteau]'); // retoucher l'outil en main remet l'arme
    ok((await t.lecture()).main === 'arme', L('toucher l’outil en main remet l’arme'));
  }
  // ----- le sniper : le coup part au relâcher, puis la lunette se referme -----
  {
    await p.evaluate(() => {
      window.JEU.arme = 'sniper';
      window.rafraichir();
    });
    await t.raz();
    const f = await t.pointTir(),
      d = t.doigt(),
      k = await t.coin();
    await d.down(f.x, f.y);
    ok(!(await t.visee()), L('sniper : tenir Tir n’ouvre plus la lunette'));
    await d.up();
    let e = await t.ev(),
      r = e.find(x => x[0] === 'tir' && x[1] === false);
    ok(r && r[2].relache === true && r[2].visee === false, L('sniper sans visée : le coup part au relâcher, non visé'));
    await wait(250);
    await t.raz();
    await d.down(f.x, f.y);
    const dehors = await t.hors(-k.c.ray - 50, -20);
    await d.move(dehors.x, dehors.y);
    ok(await t.visee(), L('sniper : glisser dehors ouvre la lunette'));
    await d.up();
    e = await t.ev();
    r = e.find(x => x[0] === 'tir' && x[1] === false);
    ok(r && r[2].relache === true && r[2].visee === true, L('sniper visé : le coup part au relâcher, visé'));
    ok(await t.visee(), L('sniper : la lunette reste ouverte le temps du coup'));
    await wait(300);
    ok(!(await t.visee()), L('sniper : la lunette se referme après le coup'));
    await p.evaluate(() => {
      window.JEU.arme = 'pistolet';
      window.rafraichir();
    });
  }
  // ----- le sélecteur d'armes : glisser, précédente / suivante, outil → arme -----
  {
    const lit = () => p.evaluate(() => document.querySelector('.ath-a.cu b').textContent);
    ok((await lit()) === 'Pistolet', L('sélecteur : arme en main au centre'));
    await t.raz();
    const s = await t.centre('.ath-armes'),
      d = t.doigt();
    await d.down(s.x, s.y);
    const g = await p.evaluate(([x, y]) => window.versEcran(x, y), await p.evaluate(() => [0, 0]));
    // glisser vers la gauche (dans le repère du jeu) = suivante
    const dx = -50;
    const pt = await p.evaluate(
      ([dx]) => {
        const r = document.querySelector('.ath-armes').getBoundingClientRect(),
          rot = document.documentElement.classList.contains('rot');
        return rot
          ? { x: r.left + r.width / 2, y: r.top + r.height / 2 + dx }
          : { x: r.left + r.width / 2 + dx, y: r.top + r.height / 2 };
      },
      [dx]
    );
    await d.move(pt.x, pt.y);
    await d.up();
    ok((await lit()) === 'Fusil', L('glisser à gauche : l’arme suivante vient au centre (' + (await lit()) + ')'));
    ok(
      (await t.ev()).filter(x => x[0] === 'camera').length === 0,
      L('glisser sur le sélecteur ne tourne pas la caméra')
    );
    // toucher la précédente
    await t.tap('.ath-a.ph');
    ok((await lit()) === 'Pistolet', L('toucher la précédente la prend'));
    await t.tap('.ath-a.nx');
    ok((await lit()) === 'Fusil', L('toucher la suivante la prend'));
    // outil → arme
    await t.tap('.ath-o[data-o=pelle]');
    ok(
      (await t.lecture()).main === 'outil' &&
        (await p.evaluate(() => document.querySelector('.ath-armes').classList.contains('outil'))),
      L('outil en main : l’arme est pâlie')
    );
    await t.tap('.ath-a.cu');
    ok((await t.lecture()).main === 'arme', L('toucher l’arme pâlie remet l’arme'));
    await t.tap('.ath-o[data-o=marteau]');
    await t.tap('.ath-a.nx');
    ok((await t.lecture()).main === 'arme', L('choisir une arme avec un outil en main : l’arme est en main'));
    // le verrou
    await t.raz();
    await t.tap('.ath-o[data-o=grappin]');
    ok(
      (await t.lecture()).main === 'arme' && !(await t.ev()).some(x => x[0] === 'outil'),
      L('outil verrouillé : refusé')
    );
    const msg = await p.evaluate(() => document.getElementById('toast').textContent);
    ok(/niveau 5/.test(msg), L('outil verrouillé : le message du jeu'));
  }
  // ----- les petits boutons : deux appuis -----
  {
    await t.raz();
    await t.tap('#bAb');
    ok(!(await t.ev()).some(x => x[0] === 'comp'), L('un seul appui sur Compétence ne fait rien'));
    await wait(600);
    await t.tap('#bAb');
    await t.tap('#bAb');
    ok(
      (await t.ev()).filter(x => x[0] === 'comp').length === 1,
      L('deux appuis rapprochés : Compétence part une fois')
    );
    await t.tap('#bUlt');
    await t.tap('#bUlt');
    await t.tap('#bRenf');
    await t.tap('#bRenf');
    const e = await t.ev();
    ok(e.some(x => x[0] === 'ult') && e.some(x => x[0] === 'extra'), L('Ultime et le bouton en plus : deux appuis'));
    await t.raz();
    await t.tap('#bSneak');
    ok(
      (await t.ev()).some(x => x[0] === 'accroupi' && x[1] === true),
      L('Sneak répond au premier appui')
    );
    await t.raz();
    await t.tapAt((await t.pointSaut()).x, (await t.pointSaut()).y);
    ok((await t.ev()).filter(x => x[0] === 'saut').length === 2, L('Saut : appui et relâche'));
    await t.raz();
    await t.tap('.ath-btn');
    ok(
      (await t.ev()).some(x => x[0] === 'bouton'),
      L('boutons du jeu sous la barre d’outils')
    );
  }
  // ----- joystick et caméra -----
  {
    await t.raz();
    const j = await t.centre('#joy'),
      d = t.doigt();
    await d.down(j.x, j.y);
    const av = await p.evaluate(
      ([x, y]) => window.versEcran(x, y),
      await p.evaluate(() => {
        const c = ath.coin();
        return [0, 0];
      })
    );
    const haut = rot ? { x: j.x + 40, y: j.y } : { x: j.x, y: j.y - 40 };
    await d.move(haut.x, haut.y);
    const l = await t.lecture();
    ok(l.f > 0.8 && Math.abs(l.r) < 0.2, L('joystick : vers l’avant (' + l.f.toFixed(2) + ', ' + l.r.toFixed(2) + ')'));
    await d.up();
    const l2 = await t.lecture();
    ok(l2.f === 0 && l2.r === 0, L('joystick : relâché'));
    // un doigt sur le décor, au milieu : caméra
    await t.raz();
    const m = await p.evaluate(() => window.versEcran(innerWidth * 0.5, 250));
    const mm = await p.evaluate(() => {
      const r = document.documentElement.classList.contains('rot');
      const W = r ? innerHeight : innerWidth,
        H = r ? innerWidth : innerHeight;
      return window.versEcran(W * 0.5, H * 0.7);
    });
    const d3 = t.doigt();
    await d3.down(mm.x, mm.y);
    await d3.move(mm.x + 30, mm.y + 10);
    await d3.up();
    const cam = await p.evaluate(() => window.JEU.cam);
    ok(Math.abs(cam[0]) + Math.abs(cam[1]) > 10, L('un doigt sur la vue tourne la caméra'));
    const mini = await t.centre('#mini');
    await t.raz();
    await t.tapAt(mini.x, mini.y);
    ok(
      (await t.ev()).some(x => x[0] === 'minicarte'),
      L('toucher la mini-carte appelle le jeu')
    );
  }
  ok(t.errs.length === 0, L('aucune erreur de page : ' + t.errs.join(' | ')));
  await t.ctx.close();
}
// aucun recouvrement des cases à 844 × 390 et 667 × 375
async function recouvrement(b, w, h) {
  const t = await ouvre(b, { viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
  const r = await t.p.evaluate(() => {
    const cases = {
      mini: '#mini',
      dev: '#bDev',
      alliés: '.ath-allies',
      bandeau: '#band',
      alertes: '.ath-alertes',
      panneau: '#pan',
      outils: '#outils',
      sous: '#sous',
      boutons: '#btns',
      armes: '.ath-armes',
      joystick: '#joy',
      vie: '#hp',
      coin: '#padMain',
      libre: '#bFree',
      sneak: '#bSneak',
      comp: '#bAb',
      ult: '#bUlt',
      extra: '#bRenf'
    };
    const R = {};
    for (const k in cases) {
      const e = document.querySelector(cases[k]);
      if (!e || e.hidden) continue;
      const q = e.getBoundingClientRect();
      if (q.width && q.height) R[k] = [q.left, q.top, q.right, q.bottom];
    }
    return { R, W: innerWidth, H: innerHeight };
  });
  const RONDS = ['libre', 'sneak', 'comp', 'ult', 'extra'];
  const cercle = a => ({ x: (a[0] + a[2]) / 2, y: (a[1] + a[3]) / 2, r: (a[2] - a[0]) / 2 });
  const K = Object.keys(r.R),
    pb = [];
  for (let i = 0; i < K.length; i++)
    for (let j = i + 1; j < K.length; j++) {
      const a = r.R[K[i]],
        c = r.R[K[j]];
      if (RONDS.includes(K[i]) && RONDS.includes(K[j])) {
        const p1 = cercle(a),
          p2 = cercle(c);
        if (Math.hypot(p1.x - p2.x, p1.y - p2.y) < p1.r + p2.r - 1) pb.push(K[i] + '×' + K[j]);
        continue;
      }
      if (K[i] === 'coin' && RONDS.includes(K[j])) {
        // le coin est un quart de cercle de 124 px (× l'échelle) centré sur le coin bas droit de l'écran
        const p2 = cercle(c),
          q = a[2] - a[0];
        if (Math.hypot(r.W - p2.x, r.H - p2.y) - p2.r < q - 1) pb.push('coin×' + K[j]);
        continue;
      }
      if (a[0] < c[2] - 1 && c[0] < a[2] - 1 && a[1] < c[3] - 1 && c[1] < a[3] - 1) pb.push(K[i] + '×' + K[j]);
    }
  ok(pb.length === 0, w + '×' + h + ' : cases qui se recouvrent (quatre outils) : ' + pb.join(', '));
  // la recharge d'une case d'outil (charge 0,5 et reste « 12 s » dans la démo) : un voile de moitié de hauteur, le petit texte à la place du nom
  const ch = await t.p.evaluate(() => {
    const o = document.querySelector('#outils [data-o="leurre"]');
    return {
      v: o.firstChild.getBoundingClientRect().height / o.getBoundingClientRect().height,
      t: o.lastChild.textContent
    };
  });
  ok(
    Math.abs(ch.v - 0.5) < 0.1 && ch.t === '12 s',
    w + '×' + h + ' : case d’outil en recharge : voile ' + ch.v.toFixed(2) + ', texte ' + ch.t
  );
  // et celle d'une entrée du sélecteur d'armes
  const ca = await t.p.evaluate(() => {
    ath.armes(
      [
        { id: 'a', nom: 'A', charge: 0.6, reste: '3 s' },
        { id: 'b', nom: 'B' }
      ],
      'a'
    );
    const c = document.querySelector('.ath-armes .ath-a.cu'),
      i = c.querySelector('.ath-ch');
    const r = { voile: !!i, h: i ? i.style.height : '', t: c.querySelector('small').textContent };
    ath.armes(
      [
        { id: 'a', nom: 'A' },
        { id: 'b', nom: 'B' }
      ],
      'a'
    );
    r.fin = !document.querySelector('.ath-armes .ath-a.cu .ath-ch');
    return r;
  });
  ok(
    ca.voile && ca.h === '60%' && ca.t === '3 s' && ca.fin,
    w + '×' + h + ' : entrée du sélecteur en recharge : ' + JSON.stringify(ca)
  );
  const a = r.R.armes;
  ok(
    a && a[2] - a[0] <= 215 && a[3] - a[1] <= 75,
    w +
      '×' +
      h +
      ' : sélecteur compact (' +
      (a && Math.round(a[2] - a[0])) +
      ' × ' +
      (a && Math.round(a[3] - a[1])) +
      ')'
  );
  for (const k of K)
    ok(
      r.R[k][0] >= -30 && r.R[k][2] <= r.W + 30 && r.R[k][1] >= 0 && r.R[k][3] <= r.H + 2,
      w + '×' + h + ' : ' + k + ' reste dans l’écran'
    );
  await t.ctx.close();
}
(async () => {
  const b = await chromium.launch();
  for (const [nom, d] of [
    ['iPhone 13 paysage', devices['iPhone 13 landscape']],
    ['Pixel 7 paysage', devices['Pixel 7 landscape']],
    ['iPhone 13 portrait', devices['iPhone 13']],
    ['Pixel 7 portrait', devices['Pixel 7']]
  ])
    await essai(b, nom, d);
  await recouvrement(b, 844, 390);
  await recouvrement(b, 667, 375);
  console.log(nok + ' vérifications bonnes, ' + bad + ' ratée(s)');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
