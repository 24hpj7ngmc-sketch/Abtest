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
  const libelle = () => p.evaluate(() => document.querySelector('#bFire b').textContent);
  // ----- la visée : appuyer sur Viser = visée tout de suite ; garder le doigt et glisser = la caméra tourne ; lâcher = fin -----
  {
    await t.raz();
    ok((await libelle()) === 'Viser', L('arme en main : le bouton dit « Viser » (' + (await libelle()) + ')'));
    const f = await t.pointTir(),
      d = t.doigt(),
      k = await t.coin();
    ok(k.c.ray > 160 && k.c.ray < 260, L('rayon de l’arc plausible (' + Math.round(k.c.ray) + ')'));
    await d.down(f.x, f.y);
    let e = await t.ev();
    ok(await t.visee(), L('appui : la visée est active tout de suite, sans bouger'));
    ok(!e.some(x => x[0] === 'tir'), L('arme qui vise : pas de sur.tir à l’appui'));
    ok(
      e.some(x => x[0] === 'visee' && x[1] === true),
      L('le jeu est prévenu : sur.visee(true)')
    );
    ok((await t.lecture()).tir === true, L('doigt posé lu'));
    // le doigt glisse sans sortir du coin : la caméra tourne, sensibilité de visée
    await t.raz();
    const a1 = await t.hors(-85 + 20, -25 + 10);
    await d.move(a1.x, a1.y);
    const cv = await p.evaluate(() => window.JEU.camVisee);
    ok(
      Math.abs(cv[0]) + Math.abs(cv[1]) > 5,
      L('glisser dans le coin : la caméra tourne (' + cv.map(Math.round) + ')')
    );
    ok(await t.visee(), L('la visée reste pendant le glissé'));
    // et hors du coin : pareil, sans rien changer
    await t.raz();
    const d2 = await t.hors(-k.c.ray - 80, -50);
    await d.move(d2.x, d2.y);
    const cv2 = await p.evaluate(() => window.JEU.camVisee);
    ok(Math.abs(cv2[0]) + Math.abs(cv2[1]) > 10, L('glisser hors du coin : la caméra tourne aussi'));
    ok(await t.visee(), L('hors du coin : la visée reste (plus de geste de sortie)'));
    const rev = await t.hors(-k.c.ray + 20, -20);
    await d.move(rev.x, rev.y);
    ok(await t.visee(), L('retour dans le coin : la visée reste (plus d’hystérésis)'));
    ok(
      await p.evaluate(() => window.EV.filter(x => x[0] === 'camera').every(x => x[3] === true)),
      L('toute la caméra de la visée est à la sensibilité fine')
    );
    await d.up();
    ok(!(await t.visee()) && (await t.lecture()).tir === false, L('lâcher : visée et doigt enlevés'));
    e = await t.ev();
    const relache = e.filter(x => x[0] === 'tir' && x[1] === false);
    ok(relache.length === 0, L('une arme normale ne tire pas « au relâcher » (plus de sur.tir)'));
    ok(
      e.some(x => x[0] === 'visee' && x[1] === false),
      L('lâcher : sur.visee(false)')
    );
  }
  // ----- la Masse (mêlée) : le bouton frappe, au toucher, sans visée -----
  {
    await p.evaluate(() => {
      window.JEU.arme = 'masse';
      window.rafraichir();
    });
    await t.raz();
    ok((await libelle()) === 'Frapper', L('Masse : le bouton dit « Frapper » (' + (await libelle()) + ')'));
    const f = await t.pointTir(),
      d = t.doigt();
    await d.down(f.x, f.y);
    const e = await t.ev();
    ok(!(await t.visee()), L('Masse : pas de visée'));
    ok(
      e.some(x => x[0] === 'tir' && x[1] === true && x[2].vise === false),
      L('Masse : le coup est demandé dès le toucher')
    );
    await d.up();
    await p.evaluate(() => {
      window.JEU.arme = 'pistolet';
      window.rafraichir();
    });
    ok((await libelle()) === 'Viser', L('retour au pistolet : « Viser »'));
  }
  // ----- avec un outil en main : le bouton reste « Action », le doigt sur lui tourne la caméra, jamais de visée -----
  {
    await t.tap('.ath-o[data-o=marteau]');
    ok((await t.lecture()).main === 'outil', L('outil en main'));
    ok((await libelle()) === 'Action', L('outil : le bouton dit « Action » (' + (await libelle()) + ')'));
    await t.raz();
    const f = await t.pointTir(),
      d = t.doigt(),
      k = await t.coin();
    await d.down(f.x, f.y);
    const dehors = await t.hors(-k.c.ray - 60, -20);
    await d.move(dehors.x, dehors.y);
    ok(!(await t.visee()), L('outil : pas de visée'));
    const c = await p.evaluate(() => window.JEU.cam);
    ok(Math.abs(c[0]) + Math.abs(c[1]) > 10, L('outil : le doigt sur Action tourne la caméra'));
    await d.up();
    await t.tap('.ath-o[data-o=marteau]'); // retoucher l'outil en main remet l'arme
    ok((await t.lecture()).main === 'arme', L('toucher l’outil en main remet l’arme'));
    ok((await libelle()) === 'Viser', L('l’arme revient : « Viser »'));
  }
  // ----- le sniper : garder = lunette ouverte et caméra libre ; le coup part au relâcher, puis la lunette se referme -----
  {
    await p.evaluate(() => {
      window.JEU.arme = 'sniper';
      window.rafraichir();
    });
    await t.raz();
    const f = await t.pointTir(),
      d = t.doigt();
    await d.down(f.x, f.y);
    let e = await t.ev();
    ok(await t.visee(), L('sniper : garder Viser ouvre la lunette'));
    ok(!e.some(x => x[0] === 'tir' && x[1] === false), L('sniper : rien ne part tant qu’on garde'));
    const m = await t.hors(-60, -10);
    await d.move(m.x, m.y);
    const cv = await p.evaluate(() => window.JEU.camVisee);
    ok(Math.abs(cv[0]) + Math.abs(cv[1]) > 5, L('sniper : la caméra tourne en gardant'));
    await d.up();
    e = await t.ev();
    const r = e.find(x => x[0] === 'tir' && x[1] === false);
    ok(r && r[2].relache === true && r[2].visee === true, L('sniper : le coup part au relâcher, visé'));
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
      ping: '#bPing',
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

// ----- le multi agréable (V15.1) : pings, roue, pseudos au bord, mini-carte, anti-spam -----
async function multi(b, nom, opt) {
  const t = await ouvre(b, opt);
  const { p } = t;
  const L = m => nom + ' : ' + m;
  await p.evaluate(() => (window.ANIM = false));
  const W = await p.evaluate(() => ath.taille());
  const ecran = r => r.left >= -1 && r.top >= -1 && r.right <= (W.w || 0) + 1 && r.bottom <= (W.h || 0) + 1;
  // le bouton est là, visible, et seulement si le jeu dit « à plusieurs »
  const vis = () => p.evaluate(() => !document.getElementById('bPing').hidden);
  ok(await vis(), L('bouton Ping visible à plusieurs'));
  await p.evaluate(() => ath.multi(false));
  ok(!(await vis()), L('bouton Ping caché en solo'));
  await p.evaluate(() => ath.multi(true));
  // toucher : « Ici »
  await t.raz();
  await t.tap('#bPing');
  let e = (await t.ev()).filter(x => x[0] === 'ping');
  ok(e.length === 1 && e[0][1] === 'ici', L('toucher le bouton : Ping « Ici » (' + JSON.stringify(e) + ')'));
  ok(
    (await p.evaluate(() => document.querySelectorAll('.ath-roue').length)) === 0,
    L('pas de roue après un simple toucher')
  );
  await wait(4300); // la fenêtre anti-spam se vide
  // garder et glisser vers une case, puis lâcher : la roue
  const roue = async (cible, retour) => {
    await t.raz();
    const c = await t.centre('#bPing'),
      d = t.doigt();
    await d.down(c.x, c.y);
    await wait(420);
    const ouverte = await p.evaluate(() => document.querySelectorAll('.ath-roue .ath-rc').length);
    let q = null;
    if (cible) {
      q = await t.centre('.ath-rc[data-p="' + cible + '"]');
      await d.move(q.x, q.y);
    }
    const sel = await p.evaluate(() => {
      const s = document.querySelector('.ath-rc.sel');
      return s ? s.dataset.p : null;
    });
    if (retour) {
      const r = await p.evaluate(() => {
        const q = document.querySelector('.ath-roue').getBoundingClientRect();
        return { x: q.left, y: q.top };
      });
      // le centre de la roue : la pastille « annuler »
      const m = await p.evaluate(() => {
        const rs = [...document.querySelectorAll('.ath-rc')].map(e => e.getBoundingClientRect());
        return {
          x: rs.reduce((a, c) => a + c.left + c.width / 2, 0) / rs.length,
          y: rs.reduce((a, c) => a + c.top + c.height / 2, 0) / rs.length
        };
      });
      await d.move(m.x, m.y);
    }
    const r = await p.evaluate(() => {
      const rs = [...document.querySelectorAll('.ath-rc')].map(e => e.getBoundingClientRect());
      return rs.map(q => [q.left, q.top, q.right, q.bottom]);
    });
    await d.up();
    const evs = (await t.ev()).filter(x => x[0] === 'ping');
    const reste = await p.evaluate(() => document.querySelectorAll('.ath-roue').length);
    return { ouverte, sel, evs, reste, rects: r };
  };
  let r1 = await roue('danger', false);
  ok(r1.ouverte === 5, L('garder le doigt ouvre la roue à cinq cases (' + r1.ouverte + ')'));
  ok(r1.sel === 'danger', L('glisser vers Danger le met en avant'));
  ok(
    r1.evs.length === 1 && r1.evs[0][1] === 'danger',
    L('lâcher sur Danger envoie Danger (' + JSON.stringify(r1.evs) + ')')
  );
  ok(r1.reste === 0, L('la roue se referme'));
  const iw = await p.evaluate(() => [innerWidth, innerHeight]);
  ok(
    r1.rects.every(q => q[0] >= -1 && q[2] <= iw[0] + 1 && q[1] >= -1 && q[3] <= iw[1] + 1),
    L('la roue reste dans l’écran : ' + JSON.stringify(r1.rects.map(q => q.map(Math.round))))
  );
  await wait(4300);
  let r2 = await roue('aide', true);
  ok(r2.evs.length === 0, L('revenir au centre annule : rien envoyé (' + JSON.stringify(r2.evs) + ')'));
  ok(r2.reste === 0, L('la roue se referme après annulation'));
  await wait(4300);
  for (const cible of ['arrive', 'attaque', 'repli']) {
    const r = await roue(cible, false);
    ok(r.evs.length === 1 && r.evs[0][1] === cible, L('roue : ' + cible + ' (' + JSON.stringify(r.evs) + ')'));
    await wait(1400);
  }
  await wait(4300);
  // anti-spam à l'envoi : 3 pings au plus par 4 s
  await t.raz();
  for (let i = 0; i < 5; i++) await t.tap('#bPing');
  e = (await t.ev()).filter(x => x[0] === 'ping');
  ok(e.length === 3, L('anti-spam : 3 pings partis sur 5 touchers (' + e.length + ')'));
  // le ping envoyé s'affiche, avec son auteur et sa distance, et une ligne d'alerte
  const mk = await p.evaluate(() => [...document.querySelectorAll('.ath-mk')].map(e => e.textContent));
  ok(mk.length >= 1 && /Moi · 40 m/.test(mk[0]), L('le ping envoyé s’affiche avec auteur et distance (' + mk[0] + ')'));
  const al = await p.evaluate(() => [...document.querySelectorAll('.ath-alertes div')].map(e => e.textContent));
  ok(
    al.some(x => /Moi : Ici/.test(x)),
    L('une ligne d’alerte « Moi : Ici » (' + al.join(' | ') + ')')
  );
  // pseudos : Léa est devant (au bon endroit), Tom hors champ à gauche (rabattu au bord, flèche), Noa derrière (rabattue aussi)
  const ps = await p.evaluate(() =>
    [...document.querySelectorAll('.ath-ps')].map(e => {
      const n = e.querySelector('.nm').getBoundingClientRect(),
        f = e.querySelector('.fl');
      return {
        txt: e.querySelector('.nm').textContent,
        bord: e.classList.contains('bord'),
        n: [n.left, n.top, n.right, n.bottom],
        fl: !!f && !f.hidden
      };
    })
  );
  const pl = ps.find(x => /Léa/.test(x.txt)),
    pt = ps.find(x => /Tom/.test(x.txt)),
    pn = ps.find(x => /Noa/.test(x.txt));
  ok(
    pl && !pl.bord && /34 m/.test(pl.txt),
    L('pseudo de Léa au-dessus d’elle avec la distance (' + (pl && pl.txt) + ')')
  );
  ok(pt && pt.bord && pt.fl, L('Tom hors champ : rabattu au bord avec une flèche'));
  ok(pn && pn.bord && pn.fl, L('Noa derrière la caméra : rabattue au bord avec une flèche'));
  ok(
    pt && ecran({ left: pt.n[0], top: pt.n[1], right: pt.n[2], bottom: pt.n[3] }),
    L('l’étiquette de Tom reste dans l’écran')
  );
  // Tom est à gauche de l'écran (dans le repère du jeu) : l'étiquette est collée au bord gauche, et pas au bord opposé
  const pos = await p.evaluate(() => {
    const T = ath.taille();
    const q = [...document.querySelectorAll('.ath-ps')].map(e => [
      e.querySelector('.nm').textContent,
      e.style.transform
    ]);
    return { T, q };
  });
  const tx = pos.q.find(x => /Tom/.test(x[0]));
  const m = tx && /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(tx[1]);
  ok(m && +m[1] < pos.T.w * 0.2, L('Tom (à gauche) est au bord gauche (x = ' + (m && m[1]) + ')'));
  const noa = pos.q.find(x => /Noa/.test(x[0])),
    mn = noa && /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(noa[1]);
  ok(
    mn && +mn[1] < pos.T.w * 0.5 && +mn[2] > pos.T.h * 0.5,
    L(
      'Noa (derrière : projection en miroir remise à l’endroit) : en bas à gauche (' + (mn && mn[1] + ',' + mn[2]) + ')'
    )
  );
  // V15.4 : à droite, de haut en bas : barre d'outils, sélecteur d'armes (le bouton Ping collé à son bout droit), puis sous-menu et boutons du jeu ; rien ne se chevauche avec 2, 3 et 4 outils et un sous-menu ouvert
  const dispo = await p.evaluate(async () => {
    const out = [],
      ic = () => {},
      mkO = n => Array.from({ length: n }, (_, i) => ({ id: 'o' + i, nom: 'Outil' + i, icone: ic })),
      inter = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1,
      rot = document.documentElement.classList.contains('rot'),
      R = s => {
        const e = document.querySelector(s),
          q = e && e.getBoundingClientRect();
        if (!q || q.width < 2 || q.height < 2) return null;
        // dans le repère du jeu (écran tourné d'un quart de tour quand le téléphone est tenu droit)
        return rot
          ? { left: q.top, right: q.bottom, top: innerWidth - q.right, bottom: innerWidth - q.left }
          : { left: q.left, right: q.right, top: q.top, bottom: q.bottom };
      },
      oO = ath.outils,
      oS = ath.sousMenu;
    ath.multi(true);
    for (const n of [2, 3, 4])
      for (const sm of [false, true]) {
        ath.outils = () => oO(mkO(n));
        ath.sousMenu = (l, c) =>
          oS(
            sm
              ? [
                  { id: 'a', nom: 'Type A', valeur: '10' },
                  { id: 'b', nom: 'Type B' },
                  { id: 'c', nom: 'Type C' }
                ]
              : [],
            c
          );
        await new Promise(r => setTimeout(r, 200));
        const b = R('#outils'),
          a = R('#armes'),
          g = R('#bPing'),
          so = R('#sous'),
          bt = R('#btns'),
          mini = R('#mini'),
          pads = ['#padMain', '#bSneak', '#bAb', '#bUlt', '#bFree', '#bJump'].map(R).filter(Boolean),
          hdG = [b, a, g, so, bt, mini].filter(Boolean);
        let x = 0;
        for (let i = 0; i < hdG.length; i++) {
          for (let j = i + 1; j < hdG.length; j++) if (inter(hdG[i], hdG[j])) x++;
          for (const q of pads) if (inter(hdG[i], q)) x++;
        }
        out.push({
          n,
          sm,
          x,
          ordre: !!(b && a && a.top >= b.bottom - 1 && (!so || so.top >= a.bottom - 1)),
          ping: !!(
            a &&
            g &&
            g.left >= a.right - 1 &&
            Math.abs(g.top - a.top) < 14 &&
            g.right <= (rot ? innerHeight : innerWidth) + 1
          )
        });
      }
    ath.outils = oO;
    ath.sousMenu = oS;
    return out;
  });
  ok(
    dispo.every(d => d.x === 0 && d.ordre && d.ping),
    L(
      'disposition à droite (barre, armes + Ping, sous-menu ; 2, 3, 4 outils, avec et sans sous-menu) : ' +
        JSON.stringify(dispo.filter(d => d.x || !d.ordre || !d.ping))
    )
  );
  // V15.4 : un pseudo ou un ping rabattu au bord se décale le long du bord : il ne recouvre jamais le coin de commandes, le sélecteur d'armes, la barre d'outils, la mini-carte, Ping ni DEV
  const evi = await p.evaluate(async () => {
    const T = ath.taille(),
      oP = ath.pseudos,
      oG = ath.pings,
      pts = [];
    for (let k = 0; k <= 12; k++) {
      const y = (T.h * k) / 12;
      pts.push([T.w + 800, y], [-800, y]);
    }
    for (let k = 0; k <= 12; k++) pts.push([(T.w * k) / 12, T.h + 800], [(T.w * k) / 12, -800]);
    const L = pts.map((q, i) => ({
        id: 'f' + i,
        nom: 'Zed' + i,
        couleur: '#fff',
        sx: q[0],
        sy: q[1],
        dist: 50,
        derriere: false
      })),
      G = pts.map((q, i) => ({
        id: 'g' + i,
        auteur: 'g' + i,
        nom: 'Zed',
        type: 'ici',
        sx: q[0],
        sy: q[1],
        dist: 50,
        derriere: false
      }));
    ath.pseudos = () => oP(L);
    ath.pings = () => oG(G);
    await new Promise(r => setTimeout(r, 250));
    const zones = [
        '#padMain',
        '#bJump',
        '#bSneak',
        '#bAb',
        '#bUlt',
        '#bFree',
        '#armes',
        '#outils',
        '#sous',
        '#mini',
        '#bPing',
        '#bDev'
      ]
        .map(s => document.querySelector(s))
        .filter(e => e && e.getBoundingClientRect().width > 2)
        .map(e => e.getBoundingClientRect()),
      cut = r =>
        zones.some(z => r.left < z.right - 2 && r.right > z.left + 2 && r.top < z.bottom - 2 && r.bottom > z.top + 2),
      noms = [...document.querySelectorAll('.ath-ps')].map(e => e.querySelector('.nm').getBoundingClientRect()),
      marques = [...document.querySelectorAll('.ath-mk')].map(e => e.querySelector('.ic').getBoundingClientRect());
    ath.pseudos = oP;
    ath.pings = oG;
    return { n: noms.length, m: marques.length, pn: noms.filter(cut).length, pm: marques.filter(cut).length };
  });
  ok(
    evi.n >= 20 && evi.pn === 0,
    L('pseudos rabattus (' + evi.n + ' sur tous les bords) : aucun ne recouvre les commandes (' + evi.pn + ' en trop)')
  );
  ok(
    evi.m >= 20 && evi.pm === 0,
    L('pings rabattus (' + evi.m + ' sur tous les bords) : aucun ne recouvre les commandes (' + evi.pm + ' en trop)')
  );
  // la mini-carte : moi en blanc, Léa en rouge-orangé, Tom (hors carte) collé au bord, bleu
  const px = await p.evaluate(() => {
    const g = ath.minicarte.getContext('2d'),
      c = (x, y) => [...g.getImageData(x, y, 1, 1).data];
    return { moi: c(104, 104), lea: c(150, 62), tom: c(197, 104) };
  });
  ok(px.moi[0] > 230 && px.moi[1] > 230 && px.moi[2] > 230, L('mini-carte : moi en flèche blanche (' + px.moi + ')'));
  ok(px.lea[0] > 200 && px.lea[1] < 160 && px.lea[2] < 120, L('mini-carte : Léa à sa couleur (' + px.lea + ')'));
  ok(px.tom[2] > 200 && px.tom[0] < 120, L('mini-carte : Tom hors carte, collé au bord, bleu (' + px.tom + ')'));
  // les pings reçus : Danger de Tom, hors champ : marqueur au bord avec flèche, ligne d'alerte ; anti-spam à la réception
  await p.evaluate(() => {
    window.PGL.length = 0;
    const T = ath.taille();
    window.PGL.push({
      id: 'r1',
      auteur: 'tom',
      nom: 'Tom',
      type: 'danger',
      sx: -400,
      sy: T.h * 0.5,
      dist: 55,
      derriere: false
    });
  });
  await wait(200);
  const rc = await p.evaluate(() => {
    const e = document.querySelector('.ath-mk'),
      q = e.querySelector('.ic').getBoundingClientRect(),
      T = ath.taille();
    return {
      bord: e.classList.contains('bord'),
      fl: !e.querySelector('.fl').hidden,
      x: q.left,
      w: q.width,
      txt: e.textContent,
      T,
      al: [...document.querySelectorAll('.ath-alertes div')].map(x => x.textContent)
    };
  });
  ok(rc.bord && rc.fl, L('ping Danger hors champ : rabattu au bord avec une flèche'));
  ok(/Tom · 55 m/.test(rc.txt), L('ping reçu : nom de l’auteur et distance (' + rc.txt + ')'));
  ok(
    rc.al.some(x => /Tom : Danger/.test(x)),
    L('ping reçu : ligne « Tom : Danger » (' + rc.al.join(' | ') + ')')
  );
  ok(rc.x >= -1 && rc.x + rc.w <= iw[0] + 1, L('le marqueur de bord reste dans l’écran'));
  await p.evaluate(() => {
    const T = ath.taille();
    for (let i = 2; i <= 5; i++)
      window.PGL.push({
        id: 'r' + i,
        auteur: 'tom',
        nom: 'Tom',
        type: 'aide',
        sx: T.w * 0.3,
        sy: T.h * 0.4,
        dist: 20,
        derriere: false
      });
  });
  await wait(200);
  const nbr = await p.evaluate(() => document.querySelectorAll('.ath-mk').length);
  ok(nbr === 3, L('anti-spam à la réception : 3 marqueurs au plus pour un joueur (' + nbr + ')'));
  // un ping dure ~6 s
  await wait(6300);
  ok((await p.evaluate(() => document.querySelectorAll('.ath-mk').length)) === 0, L('le ping s’efface après ~6 s'));
  ok(t.errs.length === 0, L('aucune erreur de page : ' + t.errs.join(' ; ')));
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
  await multi(b, 'iPhone 13 paysage', devices['iPhone 13 landscape']);
  await multi(b, 'Pixel 7 portrait', devices['Pixel 7']);
  await recouvrement(b, 844, 390);
  await recouvrement(b, 667, 375);
  // V15.3 : le faux coéquipier du DEV (ATH.fauxCoeq) : 10 à 40 m autour de moi (parfois ~80), un ping toutes les ~8 s, types à tour de rôle, « Aide » sur lui
  {
    const t = await ouvre(b, devices['iPhone 13 landscape']);
    const r = await t.p.evaluate(() => {
      const f = ATH.fauxCoeq(11),
        ds = [],
        types = [],
        pos = [];
      let tt = 0;
      for (let i = 0; i < 6000; i++) {
        const q = f.pas(0.05, 100, 200);
        ds.push(Math.hypot(q.x - 100, q.z - 200));
        const g = f.ping(0.05);
        tt += 0.05;
        if (g) {
          types.push(g.t);
          pos.push([tt, g.aide, Math.hypot(g.x - q.x, g.z - q.z)]);
        }
      }
      return {
        nom: f.nom,
        max: Math.max(...ds.slice(400)),
        min: Math.min(...ds.slice(400)),
        types,
        pos,
        near: ds.filter(d => d > 60).length
      };
    });
    ok(
      r.nom === 'Léa (faux)' && r.min > 5 && r.max > 60 && r.max < 95,
      'faux coéquipier : autour de moi (' +
        r.min.toFixed(0) +
        ' à ' +
        r.max.toFixed(0) +
        ' m), parfois ~80 m, nom « Léa (faux) »'
    );
    ok(
      r.types.length >= 36 &&
        r.types.slice(0, 6).join() === 'danger,aide,attaque,ici,repli,arrive' &&
        r.pos.every(x => x[1] === x[2] < 0.01),
      'faux coéquipier : un ping toutes les ~8 s (' +
        r.types.length +
        ' en 300 s), types à tour de rôle, « Aide » sur lui, les autres à 20 m devant'
    );
    await t.p.context().close();
  }
  // Annonce commune (V17.1 (pastilles)) : alerte et toast = la même pilule sous le bandeau
  {
    const t = await ouvre(b, devices['iPhone 13 landscape']);
    const p = t.p,
      L = x => 'annonces : ' + x;
    const lis = () =>
      p.evaluate(() =>
        [...document.querySelectorAll('.ath-alertes div')]
          .filter(e => !e.classList.contains('sort'))
          .map(e => ({
            t: e.textContent,
            mk: e.querySelector('[data-mk]') && e.querySelector('[data-mk]').dataset.mk,
            bord: getComputedStyle(e).borderTopColor
          }))
      );
    await p.evaluate(() => {
      document.querySelectorAll('.ath-alertes div').forEach(e => e.remove());
      ath.toast('Marque seule');
      ath.toast('Récolte de la mine · +150 or', { marque: 'rec' });
    });
    let l = await lis();
    ok(
      l.length === 2 && l[0].t === 'Marque seule' && l[0].mk === null,
      L('sans marque : le textContent est le texte seul')
    );
    ok(
      l[1].mk === 'rec' && /Récolte de la mine/.test(l[1].t) && l[1].bord === 'rgba(255, 207, 90, 0.6)',
      L('marque ✓ : bord doré (' + l[1].bord + ')')
    );
    ok(l[0].bord === 'rgb(79, 179, 255)', L('sans marque : bord de la couleur du jeu (' + l[0].bord + ')'));
    const vis = await p.evaluate(() => {
      const z = document.getElementById('toast'),
        r = z.getBoundingClientRect(),
        c = getComputedStyle(z);
      return {
        txt: z.textContent,
        w: r.width,
        h: r.height,
        live: z.getAttribute('aria-live'),
        clip: c.clip + c.clipPath,
        dn: c.display
      };
    });
    ok(
      vis.txt === 'Récolte de la mine · +150 or' &&
        vis.w <= 1 &&
        vis.h <= 1 &&
        vis.live === 'polite' &&
        vis.dn !== 'none',
      L('#toast invisible (1 px, clip) mais rempli, aria-live')
    );
    await p.evaluate(() => {
      ath.toast('Marque seule', { marque: 'up' });
    });
    l = await lis();
    ok(
      l.length === 2 && l.filter(x => x.t === 'Marque seule' || /^.*Marque seule/.test(x.t)).length === 1,
      L('même texte : remplace au lieu d’empiler')
    );
    await p.evaluate(() => {
      ath.alerte('A', { cle: 'k', niveau: 'rouge' });
      ath.alerte('B', { cle: 'k', niveau: 'rouge' });
    });
    l = await lis();
    ok(
      l.length === 3 && l.filter(x => x.t === 'B').length === 1 && !l.some(x => x.t === 'A'),
      L('même clé : remplace')
    );
    await p.evaluate(() => {
      ath.toast('C1');
      ath.toast('C2');
      ath.toast('C3');
    });
    l = await lis();
    ok(
      l.length === 3 &&
        !l.some(x => /Récolte|Marque/.test(x.t)) &&
        l.some(x => x.t === 'C3') &&
        !l.some(x => x.t === 'C1' && l.length > 3),
      L('3 au plus, la plus vieille part (' + l.map(x => x.t).join(' | ') + ')')
    );
    // toucher ferme, et ne touche pas ce qui est derrière
    await p.evaluate(() => {
      window.__pd = 0;
      document.getElementById('game').addEventListener('pointerdown', () => window.__pd++);
    });
    const c = await t.centre('.ath-alertes div:last-child');
    await t.tapAt(c.x, c.y);
    await wait(500);
    l = await lis();
    const pd = await p.evaluate(() => window.__pd),
      rest = await p.evaluate(() => document.querySelectorAll('.ath-alertes div').length);
    ok(
      !l.some(x => x.t === 'C3') && rest === 2 && pd === 0,
      L('toucher une pilule la ferme (' + rest + ' restent), rien derrière (pointerdown dessous : ' + pd + ')')
    );
    // elles partent seules (durée en secondes)
    await p.evaluate(() => {
      document.querySelectorAll('.ath-alertes div').forEach(e => e.remove());
      ath.toast('Courte', { duree: 0.4 });
    });
    await wait(900);
    ok(
      (await p.evaluate(() => document.querySelectorAll('.ath-alertes div').length)) === 0,
      L('la pilule part seule après sa durée')
    );
    // l'action d'une annonce (absence, « Y aller ») : un petit bouton dans la pilule
    await p.evaluate(() => {
      document.querySelectorAll('.ath-alertes div').forEach(e => e.remove());
      window.__ac = 0;
      ath.toast('Le Marchand peut passer au niveau 3', {
        marque: 'up',
        cle: 'ac',
        action: { nom: 'Y aller ›', f: () => window.__ac++ }
      });
    });
    ok(
      (await p.evaluate(() => document.querySelectorAll('.ath-alertes div .ath-act').length)) === 1 &&
        (await p.evaluate(() => document.querySelector('.ath-act').textContent)) === 'Y aller ›',
      L('l’action : un bouton « Y aller › » dans la pilule')
    );
    // même clé, même action : le texte change, le bouton reste le même élément
    await p.evaluate(() => {
      window.__bt = document.querySelector('.ath-act');
      ath.toast('Le Marchand peut passer au niveau 4', {
        marque: 'up',
        cle: 'ac',
        action: { nom: 'Y aller ›', f: () => window.__ac++ }
      });
    });
    ok(
      await p.evaluate(
        () =>
          window.__bt === document.querySelector('.ath-act') &&
          /niveau 4/.test(document.querySelector('.ath-alertes div:last-child').textContent) &&
          document.querySelectorAll('.ath-alertes div').length === 1
      ),
      L('même clé : le texte change, le bouton reste en place')
    );
    // toucher le bouton : lance f une fois, ferme la pilule, rien derrière
    await p.evaluate(() => (window.__pd = 0));
    let cb = await t.centre('.ath-act');
    await t.tapAt(cb.x, cb.y);
    await wait(500);
    ok(
      (await p.evaluate(() => window.__ac)) === 1 &&
        (await p.evaluate(() => document.querySelectorAll('.ath-alertes div').length)) === 0 &&
        (await p.evaluate(() => window.__pd)) === 0,
      L('toucher l’action : f lancée une fois, la pilule se ferme, rien derrière')
    );
    // toucher le reste de la pilule : ferme sans lancer f
    await p.evaluate(() => {
      ath.toast('Une action', { cle: 'ac2', action: { nom: 'Y aller ›', f: () => window.__ac++ } });
    });
    const ct = await p.evaluate(() => {
      const r = document.querySelector('.ath-alertes div span').getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    await t.tapAt(ct.x, ct.y);
    await wait(500);
    ok(
      (await p.evaluate(() => window.__ac)) === 1 &&
        (await p.evaluate(() => document.querySelectorAll('.ath-alertes div').length)) === 0,
      L('toucher le texte : la pilule se ferme, f n’est pas lancée')
    );
    // une action qui rend false laisse la pilule (✕ ou essai raté)
    await p.evaluate(() => {
      ath.toast('Reste', { cle: 'ac3', action: { nom: '✕', f: () => false } });
    });
    cb = await t.centre('.ath-act');
    await t.tapAt(cb.x, cb.y);
    await wait(400);
    ok(
      (await p.evaluate(() => document.querySelectorAll('.ath-alertes div:not(.sort)').length)) === 1,
      L('une action qui rend false laisse la pilule')
    );
    // annonceVive / annonceFerme : par clé
    await p.evaluate(() => {
      document.querySelectorAll('.ath-alertes div').forEach(e => e.remove());
      ath.toast('Clé', { cle: 'kk' });
    });
    const v1 = await p.evaluate(() => ath.annonceVive('kk') && !ath.annonceVive('autre'));
    await p.evaluate(() => ath.annonceFerme('kk'));
    await wait(450);
    ok(
      v1 && !(await p.evaluate(() => ath.annonceVive('kk'))),
      L('annonceVive / annonceFerme : la clé est vue, puis fermée')
    );
    ok(t.errs.length === 0, L('aucune erreur de page : ' + t.errs.join(' ; ')));
    await t.ctx.close();
  }
  // Retour de touche (V17.1 (touche)) : le X autour du viseur, le son, les chiffres de dégâts qui s'additionnent
  {
    const t = await ouvre(b, devices['iPhone 13 landscape']);
    const p = t.p,
      L = x => 'touche : ' + x;
    // le son : compter les oscillateurs créés (sans o.son : aucun son ; avec o.son vrai : un son ; faux : aucun)
    await p.evaluate(() => {
      window.__osc = 0;
      const AC = window.AudioContext || window.webkitAudioContext;
      const f = AC.prototype.createOscillator;
      AC.prototype.createOscillator = function () {
        window.__osc++;
        return f.call(this);
      };
    });
    const touche = () =>
      p.evaluate(() => {
        const e = document.querySelector('.ath-touche'),
          i = e.querySelector('i');
        return {
          op: +getComputedStyle(e).opacity,
          tue: e.classList.contains('tue'),
          coul: getComputedStyle(i).backgroundColor
        };
      });
    await p.evaluate(() => ath.touche({}));
    await wait(40);
    let k = await touche();
    ok(
      k.op > 0.5 && !k.tue && k.coul === 'rgb(255, 255, 255)',
      L('une touche : le X blanc apparaît (' + JSON.stringify(k) + ')')
    );
    await wait(300);
    ok((await touche()).op < 0.05, L('il s’efface en ≈ 0,15 s'));
    ok((await p.evaluate(() => window.__osc)) === 0, L('sans o.son : aucun son'));
    await p.evaluate(() => {
      window.__son = true;
      ath.son(() => window.__son);
      ath.touche({ tue: true });
    });
    await wait(60);
    k = await touche();
    ok(
      k.op > 0.5 && k.tue && k.coul === 'rgb(255, 59, 48)',
      L('le coup qui tue : le X rouge (' + JSON.stringify(k) + ')')
    );
    ok((await p.evaluate(() => window.__osc)) === 2, L('le coup qui tue : le son sec (2 voix)'));
    await p.evaluate(() => {
      window.__osc = 0;
      window.__son = false;
      ath.touche({});
    });
    ok((await p.evaluate(() => window.__osc)) === 0, L('son coupé : aucun son'));
    // les chiffres : couleurs, critique, plombs additionnés, deux ennemis = deux chiffres
    const liste = () => p.evaluate(() => ath.degatsListe());
    await p.evaluate(() => {
      const { w, h } = ath.taille();
      ath.degats(w * 0.3, h * 0.4, 12, { cle: 'a' });
      ath.degats(w * 0.5, h * 0.4, 20, { cle: 'b', sorte: 'fort' });
      ath.degats(w * 0.7, h * 0.4, 30, { cle: 'c', sorte: 'tete' });
      ath.degats(w * 0.5, h * 0.6, 40, { cle: 'd', crit: true });
      for (let i = 0; i < 8; i++) ath.degats(w * 0.3, h * 0.4, 5, { cle: 'a' }); // les plombs de la pompe
    });
    let l = await liste();
    const coul = await p.evaluate(() =>
      [...document.querySelectorAll('.ath-dg')].filter(e => e.style.opacity === '1').map(e => e.style.color)
    );
    ok(
      l.length === 4 && l[0].n === 52 && l[0].texte === '52',
      L(
        'les plombs sur le même ennemi font un seul chiffre (12 + 8 × 5 = ' +
          (l[0] && l[0].texte) +
          ', ' +
          l.length +
          ' chiffres)'
      )
    );
    ok(
      coul.join() === 'rgb(255, 255, 255),rgb(255, 225, 74),rgb(255, 154, 46),rgb(255, 255, 255)',
      L('couleurs : blanc, jaune (élément fort), orange (tête) (' + coul.join(' ; ') + ')')
    );
    ok(
      l[3].texte === '40!' && (await p.evaluate(() => document.querySelectorAll('.ath-dg.crit').length)) === 1,
      L('critique : « 40! », plus gros')
    );
    await p.evaluate(() => {
      const { w, h } = ath.taille();
      ath.degats(w * 0.3, h * 0.4, 10, { cle: 'a', sorte: 'tete' });
    });
    l = await liste();
    ok(
      l[0].sorte === 'tete' && l[0].n === 62,
      L('un coup à la tête dans la série : le chiffre passe en orange (tête > élément > normal)')
    );
    await wait(1100);
    ok((await liste()).length === 0, L('les chiffres s’effacent seuls (≈ 0,6 s)'));
    // beaucoup d'ennemis touchés en même temps : 28 chiffres au plus, éléments repris
    const n = await p.evaluate(() => {
      const { w, h } = ath.taille(),
        t0 = performance.now();
      for (let i = 0; i < 300; i++) ath.degats((w * (i % 30)) / 30, h * 0.5, 7, { cle: 'z' + i });
      return {
        vivants: ath.degatsListe().length,
        el: document.querySelectorAll('.ath-dg').length,
        ms: performance.now() - t0
      };
    });
    ok(
      n.vivants === 28 && n.el <= 30,
      L('300 ennemis touchés d’un coup : 28 chiffres au plus, ' + n.el + ' éléments (' + Math.round(n.ms) + ' ms)')
    );
    ok(t.errs.length === 0, L('aucune erreur de page : ' + t.errs.join(' ; ')));
    await t.ctx.close();
  }
  console.log(nok + ' vérifications bonnes, ' + bad + ' ratée(s)');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
