// test du Hall des éléments (V14.0, réécrit pour la règle « Neutre » de la V16.2) : une sauvegarde neuve est neutre (choix verrouillés au Hall des héros et à la salle d'armes),
// la maîtrise (or retiré, ne débloque rien : l'achat d'un élément pour un héros ou une arme a son test, runneutre.js), améliorer (prix, maximum, réduction du bâtiment), ce qui part dans les deux jeux avec et sans maîtrise,
// une vieille sauvegarde garde tout ouvert sans maîtrise offerte, le bâtiment (entrer, collisions, autel → « Voir » → panneau, autels qui suivent la maîtrise,
// intérieur caché de loin, six niveaux à leur place, la visite chez un autre joueur avec ses propres maîtrises).
//   usage : ./mktest.sh puis node tests/runelem.js (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
const { installeFiches } = require('./fichesshim.js');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ok = (n, c, d) => console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  const page = async (init, demo) => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    // V14.1 : la page neuve possède tous les héros et toutes les armes (la règle des places a son propre test : rundeblocage.js), mais pas tous les éléments
    await p.addInitScript(() => {
      if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
    });
    await p.addInitScript(init || (() => {}));
    await p.addInitScript(demo => {
      window.__autoPanel = false;
      window.__nodemo = !demo;
      window.__nohv = true;
    }, !!demo);
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(800);
    return p;
  };
  const p = await page();
  await installeFiches(p);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);

  // ---- une sauvegarde neuve : les origines seules, aucune maîtrise
  let r = await G(() => {
    const g = __g();
    return {
      elAll: g.save.elAll,
      ma: g.HEROS.map(e => g.save.ma[e]).join(),
      ouverts: g.elOuverts('feu').join(),
      persiste: JSON.parse(localStorage.getItem('ile5-save') || '{}').elAll
    };
  });
  ok('sauvegarde neuve : save.elAll = 0, aucune maîtrise, seul le neutre est ouvert (chaque héros est neutre)', r.elAll === 0 && r.ma === '0,0,0,0,0,0' && r.ouverts === 'neutre' && r.persiste === 0, r);
  r = await G(() => {
    const g = __g();
    g.setHEl('feu', 'eau');
    const a = g.elH('feu');
    g.save.hel.terre = 'vent';
    const b = g.elH('terre');
    delete g.save.hel.terre;
    g.setWEl('pistolet', 'eau');
    const c = g.wEl('pistolet', 'feu');
    g.save.wel.sniper = 'elec';
    const d = g.wEl('sniper', 'feu');
    delete g.save.wel.sniper;
    return { a, b, c, d, hel: JSON.stringify(g.save.hel), wel: g.save.wel.pistolet || '' };
  });
  ok(
    'choix verrouillés : Braise ne prend pas l’Eau (pas achetée), une arme non plus ; un choix déjà fait mais pas acheté retombe neutre',
    r.a === 'neutre' && r.b === 'neutre' && r.c === 'neutre' && r.d === 'neutre' && r.hel === '{}' && !r.wel,
    r
  );
  // le Hall des éléments, page Héros (lobby/fiches.js) : la bulle d'éléments de Roc montre Neutre porté et les six éléments pas achetés (pointillés) ; en toucher un ne fait qu'un aperçu
  r = await G(async () => {
    const g = __g();
    window.__ouvre('elem', 'heros', 'terre');
    const V = document.getElementById('batV'),
      o = {
        libres: [...V.querySelectorAll('.fi-ch:not(.lock)')].map(b => b.dataset.ap).join(),
        lock: V.querySelectorAll('.fi-ch.lock').length,
        titre: V.querySelector('.fi-els h3').textContent
      };
    V.querySelector('.fi-ch.lock[data-ap="eau"]').click();
    await new Promise(f => setTimeout(f, 100));
    o.ap = V.querySelector('.fi-ch.ap').dataset.ap;
    o.bouton = V.querySelector('[data-a=action]').firstChild.textContent;
    o.el = g.elH('terre');
    V.hidden = true;
    return o;
  });
  ok(
    'Hall des éléments (Roc) : seul Neutre est choisi, six pastilles pas achetées ; toucher Eau n’en fait qu’un aperçu (« ACHETER EAU POUR ROC »), rien n’est porté',
    r.libres === 'neutre' &&
      r.lock === 6 &&
      /Roc/.test(r.titre) &&
      r.ap === 'eau' &&
      /^ACHETER EAU POUR ROC · \d+ OR$/.test(r.bouton) &&
      r.el === 'neutre',
    r
  );
  // la salle d'armes : l'arbre d'élément, sa rangée « Son élément » : seul Neutre (rien d'acheté pour cette arme)
  r = await G(async () => {
    const g = __g();
    g.lobHero ? 0 : 0;
    g.setWeap('assaut');
    g.openTree('arme');
    const t = document.querySelector('#tArms .tchip[data-tab="el"]');
    if (t) t.click();
    await new Promise(f => setTimeout(f, 150));
    const row = document.getElementById('tWel'),
      o = row
        ? {
            libres: [...row.querySelectorAll('.tchip[data-wel]')].map(b => b.dataset.wel).join(),
            lock: row.querySelectorAll('.tchip.lock').length,
            info: document.getElementById('tInfo').textContent
          }
        : { manque: 1 };
    document.getElementById('tree').hidden = true;
    return o;
  });
  ok(
    'salle d’armes : l’arme est neutre, les six éléments au cadenas ; le texte parle du Hall des éléments',
    r.libres === 'neutre' && r.lock === 6 && /Hall des éléments/.test(r.info),
    r
  );

  // ---- la maîtrise niveau 1 : 300 or, elle ne débloque rien (ni pour les héros, ni pour les armes)
  r = await G(() => {
    const g = __g();
    g.save.gold = 1000;
    const p1 = g.maPrix(1),
      ach = g.elemBuy('eau'),
      o = {
        p1,
        ach,
        gold: g.save.gold,
        ma: g.save.ma.eau,
        persiste: JSON.parse(localStorage.getItem('ile5-save')).ma.eau,
        toast: document.getElementById('toast').textContent
      };
    g.setHEl('feu', 'eau');
    g.setHEl('terre', 'eau');
    g.setWEl('pistolet', 'eau'); // refusés : rien n'est acheté pour eux
    o.hf = g.elH('feu');
    o.ht = g.elH('terre');
    o.wp = g.wEl('pistolet', 'vent');
    window.__ouvre('elem', 'heros', 'bois');
    o.hall = [...document.querySelectorAll('#batV .fi-ch:not(.lock)')].map(b => b.dataset.ap).join();
    document.getElementById('batV').hidden = true;
    o.ouv = g.elOuverts('vent').join();
    return o;
  });
  ok(
    'maîtrise de l’Eau niveau 1 : 300 or retirés, gardée ; elle ne débloque rien : Braise, Roc et le pistolet restent neutres, le Hall de Sylve ne propose que Neutre',
    r.p1 === 300 && r.ach && r.gold === 700 && r.ma === 1 && r.persiste === 1 && /Maîtrise Eau : niveau 1/.test(r.toast) && r.hf === 'neutre' && r.ht === 'neutre' && r.wp === 'neutre' && r.hall === 'neutre' && r.ouv === 'neutre',
    r
  );
  // ---- améliorer : 150 or pour le niveau 2, la réduction du bâtiment, le maximum
  r = await G(() => {
    const g = __g(),
      o = {};
    g.vilDemo();
    const B = g.save.vil.find(B => B.t === 'elem');
    o.pose = !!B;
    g.save.gold = 1000;
    o.ach = g.elemBuy('eau');
    o.gold = g.save.gold;
    o.ma = g.save.ma.eau;
    B.l = 3;
    o.p3 = g.maPrix(3);
    o.p1 = g.maPrix(1);
    B.l = 1;
    g.save.ma.eau = 10;
    g.save.gold = 99999;
    g.save.evo = 6;
    o.max = g.elemBuy('eau');
    window.__ouvre('elem', 'heros', 'eau'); // la maîtrise se lit dans la ligne de l'élément regardé (aperçu), un seul toucher sur son prix
    const V = document.getElementById('batV');
    o.vis = !V.hidden;
    V.querySelector('.fi-ch[data-ap="eau"]').click();
    o.rows = V.querySelectorAll('.fi-mai').length;
    o.vu = V.querySelector('.fi-ch.ap').dataset.ap;
    o.btn = V.querySelector('.fi-mai button').textContent + (V.querySelector('.fi-mai button').disabled ? '×' : '');
    V.querySelector('.fi-ch[data-ap="feu"]').click();
    o.btn +=
      '|' + V.querySelector('.fi-mai button').textContent + (V.querySelector('.fi-mai button').disabled ? '×' : '');
    V.querySelector('.fi-mai button').click();
    o.feu = g.save.ma.feu;
    o.gold2 = 99999 - g.save.gold;
    V.hidden = true;
    o.ferme = V.hidden;
    g.save.ma.eau = 2;
    g.save.ma.feu = 0;
    return o;
  });
  ok(
    'améliorer : 150 or pour le niveau 2 ; Hall niveau 3 : −20 % (200 au lieu de 250, 240 au lieu de 300) ; au niveau 10, plus rien',
    r.pose && r.ach && r.gold === 850 && r.ma === 2 && r.p3 === 200 && r.p1 === 240 && !r.max,
    r
  );
  ok(
    'fiche : la maîtrise de l’élément regardé en une ligne, « Maximum » grisé à 10 et « 300 or › » pour Feu ; le prix monte la maîtrise en un toucher',
    r.vis &&
      r.rows === 1 &&
      r.vu === 'eau' &&
      /^Maximum×\|300 or ›$/.test(r.btn) &&
      r.feu === 1 &&
      r.gold2 === 300 &&
      r.ferme,
    r
  );

  // ---- ce qui part dans les deux jeux : la maîtrise de l'élément de l'arme (balles), celle de l'élément du héros (compétence, ultime)
  r = await G(() => {
    const g = __g(),
      lire = () => {
        const o = g.ileOpts('feu'),
          t = g.toitBonus('feu', 'pistolet');
        return {
          ab: o.bonus.mods.feu.pistolet.abDmg || 0,
          u: o.bonus.mods.feu.pistolet.uDmg || 0,
          abE: o.bonus.mods.eau.pistolet.abDmg || 0,
          h: o.bonus.mods.feu.pistolet.hDmg || 0,
          mai: JSON.stringify(o.maitrise),
          ouv: o.ouverts.join(),
          el: o.elements.pistolet,
          deg: t.degats,
          hd: t.heroDegats
        };
      };
    g.save.ma = { feu: 0, eau: 0, bois: 0, terre: 0, elec: 0, vent: 0 };
    g.save.hek = { feu: ['feu'] }; // V16.2 : Braise porte le Feu (acheté), sinon sa maîtrise n'agit pas sur ses sorts
    g.save.hel = { feu: 'feu' };
    g.save.wek = {};
    g.save.wel = {};
    const a = lire();
    g.save.ma.feu = 5;
    const b = lire();
    g.save.ma.eau = 2;
    g.save.wek = { pistolet: ['eau'] };
    g.setWEl('pistolet', 'eau');
    const c = lire();
    g.save.wel = {};
    g.save.wek = {};
    g.save.hek = {};
    g.save.hel = {};
    return { a, b, c };
  });
  const near = (x, y) => Math.abs(x - y) < 1e-6;
  ok(
    'sans maîtrise : rien de plus (abDmg, uDmg, maitrise {}), seul le neutre ouvert pour les armes (le Feu de Braise ne touche pas ses armes)',
    r.a.mai === '{}' && r.a.ouv === 'neutre' && r.a.el === 'neutre' && r.a.u === 0,
    r.a
  );
  ok(
    'Feu niveau 5 : L’Île des Cinq reçoit +15 % sur la compétence et l’ultime de Braise (pas sur un autre héros), maitrise.feu = 0,15 ; Dernier Toit +0,15 aux sorts (le pistolet est neutre : rien aux balles)',
    near(r.b.ab - r.a.ab, 0.15) && near(r.b.u - r.a.u, 0.15) && near(r.b.abE, r.a.abE) && near(r.b.h, r.a.h) && r.b.mai === '{"feu":0.15}' && near(r.b.deg - r.a.deg, 0) && near(r.b.hd - r.a.hd, 0.15),
    [r.a, r.b]
  );
  ok(
    'pistolet en Eau (niveau 2) : les balles prennent la maîtrise de l’Eau (+0,06 sur le toit), les sorts celle du Feu ; l’île reçoit les deux dans maitrise',
    r.c.el === 'eau' && r.c.ouv === 'neutre,eau' && near(r.c.deg - r.a.deg, 0.06) && near(r.c.hd - r.a.hd, 0.15) && r.c.mai === '{"feu":0.15,"eau":0.06}',
    r.c
  );
  // le renom compte la maîtrise
  r = await G(() => {
    const g = __g(),
      a = g.renom();
    g.save.ma.terre = 4;
    const b = g.renom();
    g.save.ma.terre = 0;
    return { a: a.ma, b: b.ma, tot: b.tot - a.tot };
  });
  ok('le renom compte la maîtrise (5 par niveau)', r.b - r.a === 20 && r.tot === 20, r);

  // ---- le bâtiment, dans le village de départ : sur la parcelle de l'ancien Verger, où l'on entre
  const info = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'elem'),
      v = B && g.vilV.get(B.id),
      q = g.PLOTS[7];
    return {
      l: B && (B.l || 1),
      parcelle: B && Math.hypot(B.x - q.x, B.z - q.z) < 0.1,
      cols: v && v.userData.cols.length,
      voir: v && v.userData.voir.map(V => V.i).join(),
      r: B && g.rOf(B),
      fix: !!g.CAT.elem.fix,
      up: !!g.CAT.elem.up,
      u: !!g.CAT.elem.u,
      c: g.CAT.elem.c || 0,
      mx: g.CAT.elem.mx
    };
  });
  ok(
    'CAT.elem : unique, gratuit, améliorable jusqu’au 6, où l’on entre, 8,5 m, posé sur la parcelle 7 (anneau 2), six autels à regarder',
    info.parcelle && info.cols > 60 && info.voir === 'eau,feu,bois,vent,terre,elec' && info.r === 8.5 && info.fix && info.up && info.u && !info.c && info.mx === 6,
    info
  );
  for (const v of await p.$$('.veil')) await v.evaluate(e => (e.hidden = true));
  const pose = (o, c, tenir) =>
    G(
      ([o, c, tenir]) => {
        const g = __g(),
          L = g.LB,
          B = g.save.vil.find(B => B.t === 'elem'),
          a = g.vilMonde(B, o[0], o[1]),
          d = g.vilMonde(B, c[0], c[1]);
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
        if (tenir) window.__hold = setInterval(f, 8);
      },
      [o, c, tenir]
    );
  const marche = async (f, rr, ms) => {
    await G(
      ([f, rr]) => {
        clearInterval(window.__hold);
        window.__trace = [];
        window.__hold = setInterval(() => {
          const g = __g(),
            L = g.LB,
            B = g.save.vil.find(B => B.t === 'elem'),
            dx = L.x - B.x,
            dz = L.z - B.z,
            c = Math.cos(B.r),
            s = Math.sin(B.r);
          g.joy.f = f;
          g.joy.r = rr;
          window.__trace.push([dx * c - dz * s, dx * s + dz * c, +(L.y - B.y).toFixed(2)]);
        }, 16);
      },
      [f, rr]
    );
    await W(ms);
    return G(() => {
      clearInterval(window.__hold);
      const g = __g();
      g.joy.f = g.joy.r = 0;
      return window.__trace;
    });
  };
  const etiq = () =>
    G(() => {
      const n = __g().LB.near;
      return { k: n && n.k, i: n && n.i, lab: document.querySelector('#wheelL').textContent.replace(/ · (Améliorer · niv\. \d+|Niveau maximum)$/, ''), b: document.querySelector('#bFire').textContent };
    });
  // à chaque niveau, on entre par la porte jusqu'au bassin du cœur ; dedans, on ne sort pas entre les colonnes (huit directions, de l'allée extérieure)
  const entrer = [],
    dehors = [];
  for (const lv of [1, 2, 6]) {
    await G(lv => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'elem');
      B.l = lv;
      g.vilRe(B);
    }, lv);
    await W(200);
    await pose([0, 12], [0, 0]);
    const T = await marche(1, 0, 2400),
      z = T.find(q => Math.abs(q[0]) < 0.6 && q[1] > 1.3 && q[1] < 2.3) || T[T.length - 1];
    entrer.push([lv, z.map(v => +v.toFixed(2)), Math.max(...T.map(q => q[2]))]);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4,
        c = [0, -5.1];
      await pose(c, [c[0] + Math.sin(a) * 10, c[1] + Math.cos(a) * 10]);
      const T2 = await marche(1, 0, 900);
      for (const q of T2) if (Math.hypot(q[0], q[1]) > 6.0 && !(Math.abs(q[0]) < 1.7 && q[1] > 5)) dehors.push([lv, k, q.map(v => +v.toFixed(2))]);
    }
  }
  ok(
    'on entre à pied par la porte jusqu’au bassin du cœur, aux niveaux 1, 2 et 6 (on monte la rampe : sol à 0,12 puis 0,42 m)',
    entrer.every(q => Math.abs(q[1][0]) < 0.6 && q[1][1] > 1.3 && q[1][1] < 2.3 && Math.abs(q[2] - (q[0] === 1 ? 0.12 : 0.42)) < 0.01),
    entrer
  );
  ok('dedans, personne ne sort entre les pierres ni entre les colonnes (huit directions, trois niveaux)', dehors.length === 0, dehors.slice(0, 4));
  // de dehors, la colonnade arrête aussi ; on ne traverse ni un autel ni le bassin
  await pose([-11, 0], [0, 0]);
  let T = await marche(1, 0, 1500);
  ok('de dehors, sur le côté, la colonnade arrête', Math.min(...T.map(q => q[0])) < -5.9 && Math.min(...T.map(q => Math.hypot(q[0], q[1]))) > 5.8, T[T.length - 1]);
  await pose([3.7 * Math.sin(Math.PI / 2) - 1.6, 0.0], [3.7, 0]);
  T = await marche(1, 0, 900);
  ok('un autel arrête : on le contourne sans jamais le traverser (le Feu, à droite du cœur)', T.every(q => Math.hypot(q[0] - 3.7, q[1]) > 0.7) && T.length > 20, T[T.length - 1]);

  // ---- devant un autel : son étiquette, « Voir », le panneau sur son élément, la lueur à sa couleur
  await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'elem');
    B.l = 1;
    g.vilRe(B);
    g.save.ma = { feu: 0, eau: 2, bois: 3, terre: 0, elec: 0, vent: 0 };
  });
  const vers = (i, d) => {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    return [Math.sin(a) * d, Math.cos(a) * d];
  };
  await pose(vers(2, 2.3), vers(2, 3.7), true);
  await W(500);
  r = await etiq();
  ok('devant l’autel de la Nature : « Nature · maîtrise 3 / 10 · +9 % », le bouton dit « Voir »', r.k === 'autel' && r.i === 'bois' && r.lab === 'Nature · maîtrise 3 / 10 · +9 %' && /Voir/.test(r.b), r);
  r = await G(async () => {
    const g = __g();
    g.lobAct(1);
    await new Promise(f => setTimeout(f, 300));
    const B = g.save.vil.find(B => B.t === 'elem'),
      u = g.vilV.get(B.id).userData.elem;
    return { vis: !document.getElementById('batV').hidden, vu: g.getElemVu(), row: (document.querySelector('#batV .bp-r.vu') || {dataset:{}}).dataset.k, page: g.PORTAILMENU.actif(document.getElementById('batV')), glow: u.glow.visible, vuG: u.vu };
  });
  ok('Action devant l’autel ouvre le panneau du Hall des éléments à la page Maîtrise, sur la Nature (ligne surlignée), lueur sur l’autel', r.vis && r.page === 'maitrise' && r.vu === 'bois' && r.row === 'bois' && r.glow && r.vuG === 'bois', r);
  await G(() => __g().batFermer());
  await pose(vers(4, 2.3), vers(4, 3.7), true);
  await W(500);
  r = await etiq();
  ok('devant l’autel de la Terre (plus de « scellé », V16.2) : « Terre · maîtrise 0 / 10 · +0 % »', r.k === 'autel' && r.i === 'terre' && r.lab === 'Terre · maîtrise 0 / 10 · +0 %', r);
  // la porte ouvre aussi le panneau
  await pose([0, 10.6], [0, 0], true);
  await W(400);
  r = await etiq();
  const porte = r;
  await G(() => __g().lobAct(1));
  await W(300);
  r = await G(() => ({ vis: !document.getElementById('batV').hidden, vu: __g().getElemVu(), page: __g().PORTAILMENU.actif(document.getElementById('batV')) }));
  ok('à la porte : « Hall des éléments · 0 élément acheté », Action ouvre l’accueil du panneau (rien de surligné)', porte.k === 'elem' && /^Hall des éléments · 0 élément acheté$/.test(porte.lab) && r.vis && r.vu === null && r.page === '', [porte, r]);
  await G(() => __g().batFermer());

  // ---- les autels suivent la maîtrise : le modèle exposé est refait quand un niveau change (et seulement alors)
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'elem'),
      o = g.vilV.get(B.id).userData.elem;
    g.elemExpo(o);
    const m0 = o.m,
      k0 = o.key,
      s0 = JSON.stringify(o.m.userData.prep.ma);
    g.elemExpo(o);
    const m1 = o.m;
    g.save.ma.terre = 7;
    g.elemExpo(o);
    return { meme: m0 === m1, k0, k1: o.key, change: m1 !== o.m, s0, s1: JSON.stringify(o.m.userData.prep.ma), tris: o.m.userData.prep.tris };
  });
  ok(
    'les autels suivent la maîtrise : Terre au niveau 0 puis au niveau 7, modèle refait seulement quand un niveau change',
    r.meme && r.change && /"terre":0/.test(r.s0) && /"terre":7/.test(r.s1),
    r
  );
  // ---- de loin, l'intérieur, les autels, les plaques et les lueurs ne sont pas dessinés
  await pose([0, 75], [0, 0], true);
  await W(300);
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'elem'),
      u = g.vilV.get(B.id).userData;
    return { dedans: u.m.userData.nodes.dedans.visible, autels: u.elem.m.visible, plaques: u.elem.plm.visible, coeur: u.elem.hg.visible };
  });
  ok('à 75 m, ni l’intérieur, ni les autels, ni les plaques, ni le halo du cœur ne sont dessinés', !r.dedans && !r.autels && !r.plaques && !r.coeur, r);
  await G(() => clearInterval(window.__hold));

  // ---- les six niveaux : même place ; rien ne déborde sur les autres bâtiments, les chemins, les portails ; sous la cathédrale du même niveau ; triangles
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'elem'),
      H = g.save.vil.find(B => B.t === 'hall'),
      out = [];
    for (const e of g.HEROS) g.save.ma[e] = 10;
    for (let l = 1; l <= 6; l++) {
      H.l = l;
      g.vilRe(H);
      B.l = l;
      g.vilRe(B);
      g.terraPlan();
      const v = g.vilV.get(B.id),
        o = v.userData.elem;
      g.elemExpo(o);
      const pr = v.userData.m.userData.prep,
        hp = g.vilV.get(H.id).userData.m.userData.prep,
        R = g.rOf(B),
        m = v.userData.m;
      let coin = 0,
        haut = 0,
        objets = 0;
      m.traverse(q => {
        const A = q.geometry && q.geometry.attributes && q.geometry.attributes.position;
        if (!A) return;
        let p = q,
          dx = 0,
          dy = 0,
          dz = 0;
        while (p && p !== m) {
          dx += p.position.x;
          dy += p.position.y;
          dz += p.position.z;
          p = p.parent;
        }
        for (let i = 0; i < A.array.length; i += 3) {
          coin = Math.max(coin, Math.hypot(A.array[i] + dx, A.array[i + 2] + dz));
          haut = Math.max(haut, A.array[i + 1] + dy);
        }
      });
      v.traverse(q => {
        if (q.isMesh || q.isSprite) objets++;
      });
      const bord = Math.max(...v.userData.cols.map(o => Math.hypot(o[0] - B.x, o[1] - B.z) + o[2] * 0.4)),
        autres = g.save.vil.filter(o => o !== B && !g.CAT[o.t].pass && Math.hypot(o.x - B.x, o.z - B.z) < R + g.rOf(o)),
        portails = g.LGAMES.filter(G => Math.hypot(G.x - B.x, G.z - B.z) < R + 11.5),
        chemins = g.ROADS.edges.filter(e => {
          const vx = e.bx - e.ax,
            vz = e.bz - e.az,
            l2 = vx * vx + vz * vz || 1,
            t = Math.max(0, Math.min(1, ((B.x - e.ax) * vx + (B.z - e.az) * vz) / l2));
          return Math.hypot(e.ax + vx * t - B.x, e.az + vz * t - B.z) < R + 1;
        });
      out.push({
        l,
        tris: pr.tris,
        autels: o.m.userData.prep.tris,
        objets,
        haut: +haut.toFixed(1),
        hall: +hp.max[1].toFixed(1),
        coin: +coin.toFixed(2),
        bord: +bord.toFixed(2),
        autres: autres.map(o => o.t).join(),
        portails: portails.length,
        chemins: chemins.length,
        cols: v.userData.cols.length
      });
    }
    for (const e of g.HEROS) g.save.ma[e] = 0;
    B.l = 1;
    g.vilRe(B);
    H.l = 1;
    g.vilRe(H);
    return out;
  });
  console.log(
    '   niveaux : ' +
      r.map(q => 'niv. ' + q.l + ' ' + q.tris + ' + ' + q.autels + ' tri., ' + q.objets + ' objets, ' + q.haut + ' m (Hall ' + q.hall + ' m), coin à ' + q.coin + ' m').join(' · ')
  );
  ok(
    'à chaque niveau le Hall des éléments tient dans ses 8,5 m, sans toucher bâtiment, chemin ni portail',
    r.every(q => q.coin <= 8.5 && q.bord <= 8.6 && !q.autres && !q.portails && !q.chemins),
    r
  );
  ok(
    'il s’embellit avec le niveau, moins haut que la cathédrale du même niveau, au plus 20 000 triangles (autels à 10 compris), peu d’objets',
    r[0].haut > 3 && r[5].tris > r[0].tris && r[2].haut > r[1].haut + 4 && r.every(q => q.haut < q.hall && q.tris + q.autels <= 20000 && q.objets <= 30),
    r.map(q => [q.haut, q.hall, q.tris + q.autels, q.objets])
  );
  // le sol où l'on marche : le disque du sanctuaire, la rampe
  r = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'elem');
    B.l = 3;
    g.vilRe(B);
    const f = (x, z) => {
      const a = g.vilMonde(B, x, z);
      return +(g.walkAt(a[0], a[1], B.y + 0.5) - B.y).toFixed(2);
    };
    const o = { centre: f(0, 2.5), bord: f(-5.6, -1.2), rampe: f(0, 7.4) };
    B.l = 1;
    g.vilRe(B);
    return o;
  });
  ok('on marche sur le sol du sanctuaire (0,42 m) et sur la rampe de la porte', r.centre === 0.42 && r.bord === 0.42 && r.rampe > 0.05 && r.rampe < 0.42, r);

  // ---- en visite : le Hall des éléments de l'hôte à son niveau, nos propres maîtrises sur ses autels, son panneau pour nous
  r = await G(() => {
    const g = __g();
    g.save.ma.vent = 6;
    g.islVisit(
      'x',
      {
        e: 4,
        v: [
          ['hall', 0, 0, 3.14, 4],
          ['elem', 30, 0, -1.57, 4]
        ],
        t: 'A99999999'
      },
      'test'
    );
    const B = g.save.vil.find(B => B.t === 'elem'),
      v = B && g.vilV.get(B.id);
    if (v) g.elemExpo(v.userData.elem);
    const o = {
      vis: g.VISIT.on,
      l: B && g.lvOf(B),
      cols: v && v.userData.cols.length,
      vent: v && v.userData.elem.m.userData.prep.ma.vent,
      lab: g.elemLab('vent'),
      prix: g.maPrix(2)
    };
    g.islHome();
    o.back = !g.VISIT.on;
    g.save.ma.vent = 0;
    return o;
  });
  ok(
    'en visite : le sanctuaire de l’hôte (niveau 4), ses autels montrent NOS maîtrises (Vent 6), nos prix (bâtiment de chez nous), puis retour',
    r.vis && r.l === 4 && r.cols > 60 && r.vent === 6 && r.lab === 'Vent · maîtrise 6 / 10 · +18 %' && r.prix === 150 && r.back,
    r
  );

  // ---- une vieille sauvegarde : tout reste ouvert (save.elAll = 1), sans maîtrise offerte ; son Hall des éléments arrive sur la parcelle de l'ancien Verger
  const p2 = await page(() => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem(
        'ile5-save',
        JSON.stringify({
          shards: 300,
          lv: {},
          gold: 500,
          demo: 1,
          big: 1,
          hel: { feu: 'eau' },
          wel: { sniper: 'vent' },
          vil: [
            { t: 'hall', x: 0, z: 0, r: 3.14, l: 2 },
            { t: 'maison', x: 30 * Math.sin(Math.PI / 6), z: -30 * Math.cos(Math.PI / 6), r: -Math.PI / 6 }
          ]
        })
      );
    }
  }, true);
  await p2.waitForTimeout(300);
  r = await p2.evaluate(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'elem'),
      q = g.PLOTS[7];
    return {
      elAll: g.save.elAll,
      ma: g.HEROS.map(e => g.save.ma[e]).join(),
      ouverts: g.elOuverts('feu').join(),
      hf: g.elH('feu'),
      ws: g.wEl('sniper', 'terre'),
      gold: g.save.gold,
      elem: !!B && Math.hypot(B.x - q.x, B.z - q.z) < 0.1,
      ve: g.save.ve,
      persiste: JSON.parse(localStorage.getItem('ile5-save')).elAll
    };
  });
  ok(
    'vieille sauvegarde (V16.2) : tout repasse neutre (Braise et le sniper), aucune maîtrise offerte, or inchangé ; le Hall des éléments posé sur la parcelle 7',
    r.elAll === 1 && r.ma === '0,0,0,0,0,0' && r.ouverts === 'neutre' && r.hf === 'neutre' && r.ws === 'neutre' && r.gold === 500 && r.elem && r.ve === 1 && r.persiste === 1,
    r
  );
  await p2.reload();
  await p2.waitForTimeout(800);
  r = await p2.evaluate(() => ({ elAll: __g().save.elAll, n: __g().save.vil.filter(B => B.t === 'elem').length }));
  ok('rechargée : toujours le repère « île d’avant », un seul Hall des éléments', r.elAll === 1 && r.n === 1, r);

  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 8).join('\n'));
  await b.close();
})();
