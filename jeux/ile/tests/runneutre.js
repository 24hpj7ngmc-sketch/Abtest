// test de la V16.2 « Neutre » : héros et armes sans élément (opts.elHeros / opts.elements = 'neutre', opts.elArmes = les éléments achetés POUR CHAQUE ARME).
// usage : node tests/runneutre.js (≈ 30 s ; après ./mktest.sh)  — écrit shots/neutre.png (héros neutre en partie, arme en main)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const page = async (o, f = 'test.html', arm = false) => {
    const p = await (
      await b.newContext({
        viewport: { width: 840, height: 333 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 2
      })
    ).newPage();
    p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 200));
    });
    await p.addInitScript(
      ([o, arm]) => {
        window.ILE_LOBBY = o;
        window.__armesAuto = arm ? false : true;
      },
      [o, arm]
    );
    await p.goto('file://' + path.resolve('construit/' + f));
    await p.waitForTimeout(700);
    return p;
  };
  const OPTS = {
    heros: 'feu',
    elHeros: 'neutre',
    arme: 'pistolet',
    mode: 'hard',
    elements: { pistolet: 'neutre' },
    elArmes: { pistolet: ['neutre'], pompe: ['neutre', 'feu'] },
    maitrise: { neutre: 0.2, feu: 0.1 }
  };
  // ---- 1. l'écran du choix des armes : chacune ne propose que sa liste
  const p = await page(OPTS, 'test.html', true);
  let A = await p.evaluate(() => {
    const g = __g();
    return {
      el: g.elOf(g.sim.hero),
      ars: g
        .getArs()
        .map(o => o.w + ':' + o.el)
        .join(),
      pastilles: [...document.querySelectorAll('#arsE .erow')].map(r => r.querySelectorAll('.ech').length).join(),
      lock: [...document.querySelectorAll('#arsE .erow')].map(r => r.querySelectorAll('.ech.lock').length).join(),
      etoile: document.querySelectorAll('#arsE .ech').length && /★/.test(document.getElementById('arsE').textContent)
    };
  });
  ok('le héros porte l’élément neutre', A.el === 'neutre', A);
  ok(
    'écran du choix : sept pastilles par arme (Neutre + six), l’arme du lobby est neutre, six cadenas, aucune étoile de prédilection',
    A.pastilles.split(',')[0] === '7' && /^pistolet:neutre/.test(A.ars) && A.lock.split(',')[0] === '6' && !A.etoile,
    A
  );
  // ajouter le fusil à pompe : neutre par défaut (liste : neutre, feu) ; toucher Eau est refusé avec le mot du contrat ; Feu passe
  await p.locator('#arsW .wcard[data-w=assaut]').evaluate(e => e.click()); // trois armes au plus : on en retire une
  await p.locator('#arsW .wcard[data-w=pompe]').evaluate(e => e.click());
  A = await p.evaluate(() => {
    const g = __g(),
      i = g.getArs().findIndex(o => o.w === 'pompe');
    return {
      i,
      el: g.getArs()[i].el,
      lock: document.querySelectorAll('#arsE .erow')[i].querySelectorAll('.ech.lock').length
    };
  });
  ok(
    'le fusil à pompe : neutre par défaut, cinq cadenas (Neutre et Feu achetés)',
    A.el === 'neutre' && A.lock === 5,
    A
  );
  await p.locator(`#arsE .ech[data-i="${A.i}"][data-e=eau]`).evaluate(e => e.click());
  let B = await p.evaluate(i => ({ el: __g().getArs()[i].el, m: document.getElementById('arsM').textContent }), A.i);
  ok(
    'toucher Eau (pas acheté pour cette arme) : rien ne change, le message du contrat',
    B.el === 'neutre' &&
      B.m === 'Eau : pas encore acheté pour cette arme. Achète-le au Hall des éléments, sur ton île.',
    B
  );
  await p.locator(`#arsE .ech[data-i="${A.i}"][data-e=feu]`).evaluate(e => e.click());
  B = await p.evaluate(i => __g().getArs()[i].el, A.i);
  ok('toucher Feu (acheté pour cette arme) : le fusil à pompe passe en Feu', B === 'feu', B);
  // le pistolet reste limité à Neutre
  await p.locator('#arsE .ech[data-i="0"][data-e=vent]').evaluate(e => e.click());
  B = await p.evaluate(() => __g().getArs()[0].el);
  ok('le pistolet ne peut prendre que Neutre (Vent refusé)', B === 'neutre', B);
  // les deux armes peuvent avoir le même élément : le pompe en Feu, puis le pistolet reste neutre ; on remet le pompe en neutre
  await p.locator(`#arsE .ech[data-i="${A.i}"][data-e=neutre]`).evaluate(e => e.click());
  B = await p.evaluate(() =>
    __g()
      .getArs()
      .map(o => o.el)
      .join()
  );
  ok('deux armes peuvent porter le même élément (Neutre et Neutre)', /^neutre,neutre/.test(B), B);
  await p.locator('#arsGo').evaluate(e => e.click());
  await p.waitForTimeout(200);
  A = await p.evaluate(() => {
    const g = __g(),
      h = g.sim.hero;
    return {
      wEl: h.wEl,
      hd: g.sim.m.hDmg,
      base: g.heroMods('feu').hDmg || 0,
      predi: g.predOf(h),
      mult: [...g.ELS, 'neutre'].map(e => [
        g.mult('neutre', e, false, 1.5),
        g.mult(e, 'neutre', false, 1.5),
        g.mult(e, 'neutre', true, 1.5)
      ])
    };
  });
  ok('l’arme en main est neutre', A.wEl === 'neutre', A);
  ok(
    'mult : ×1 de neutre contre tout, et de tout contre neutre (boss compris)',
    A.mult.flat().every(v => v === 1),
    A.mult
  );
  ok('aucune maîtrise en neutre (même si le lobby en envoie une)', Math.abs(A.hd - A.base) < 1e-12, A);
  ok('aucune prédilection (arme neutre sur héros neutre)', A.predi === 1, A);
  // ---- 2. le tableau des éléments ne casse rien
  A = await p.evaluate(() => {
    const g = __g();
    return {
      EL: g.EL.neutre,
      ELS: g.ELS.join(),
      ELV: g.ELV.join(),
      kit: g.K.EL.neutre,
      hero: Object.keys(g.EL)
        .filter(k => g.EL[k].hero)
        .join()
    };
  });
  ok(
    'EL.neutre = « Neutre » #a3a3ad sans hero ni role ; ELS inchangé ; K.EL.neutre = palette du contrat',
    A.EL.n === 'Neutre' &&
      A.EL.c === '#a3a3ad' &&
      A.EL.hero === undefined &&
      A.EL.role === undefined &&
      A.ELS === 'feu,eau,bois,terre,elec,vent' &&
      A.ELV.endsWith(',neutre') &&
      A.kit.main === 0x9c9ca6 &&
      A.kit.dark === 0x5c5c66 &&
      A.kit.deep === 0x2c2c33 &&
      A.kit.light === 0xcfcfd6 &&
      A.kit.glow === 0xf0f0f4,
    A
  );
  // ---- 3. aucun effet d'état : balles, compétences et ultimes des six héros, héros neutre + arme neutre
  const R = await p.evaluate(() => {
    const g = __g(),
      I = { f: 0, r: 0 },
      out = { bal: {}, ctl: null, comp: {}, ult: {} };
    const mk = (key, ce, wEl) => {
      const s = g.newSim(key, null, {}, 'normal');
      g.startWave(s);
      let n = 0;
      while (!s.enemies.length && n++ < 3000) g.step(s, 0.05, I);
      const e = s.enemies[0],
        h = s.hero;
      s.queue.length = 0;
      s.enemies.length = 1;
      h.ce = ce;
      h.wEl = wEl;
      h.x = 0;
      h.z = 0;
      h.yaw = 0;
      h.pitch = 0;
      h.ab = 0;
      h.ult = 100;
      h.hp = h.maxHp;
      e.sea = null;
      e.el = 'feu';
      e.k = 'b';
      e.boss = false;
      e.hp = e.max = 1e6;
      e.x = 0;
      e.z = -8;
      e.stun = 0;
      e.imm = 0;
      e.shield = 0;
      e.burn = 0;
      e.slow = 0;
      e.poi = 0;
      e.lift = 0;
      return { s, e, h };
    };
    const etat = e => ({ burn: e.burn, slow: e.slow, poi: e.poi || 0, stun: e.stun, lift: e.lift || 0 });
    const aucun = (e, sauf = []) => Object.entries(etat(e)).every(([k, v]) => v === 0 || sauf.includes(k));
    // les balles : tous les champs d'effet des tirs sont nuls
    const champs = ['fire', 'chain', 'pois', 'wet', 'kn', 'lift'];
    for (const key of g.ELS) {
      const { s, e, h } = mk(key, 'neutre', 'neutre');
      s.shots.length = 0;
      h.cd = 0;
      h.wu = {};
      g.heroStep(s, h, { fire: true }, 0.016, false);
      const sh = s.shots[0] || {};
      out.bal[key] = {
        n: s.shots.length,
        left: sh.left,
        ...Object.fromEntries(champs.map(c => [c, sh[c]])),
        dmg: sh.dmg
      };
      // les balles arrivent
      let n = 0;
      while (s.shots.length && n++ < 60) g.step(s, 0.05, I);
      out.bal[key].hit = e.hp < e.max;
      out.bal[key].aucun = aucun(e);
    }
    // contrôle : Braise sans choix, arme de Feu : les champs d'effet sont là (le test est sensible)
    {
      const { s, h } = mk('feu', undefined, 'feu');
      s.shots.length = 0;
      h.cd = 0;
      h.wu = {};
      g.heroStep(s, h, { fire: true }, 0.016, false);
      out.ctl = { fire: s.shots[0] && s.shots[0].fire, dmg: s.shots[0] && s.shots[0].dmg };
    }
    // compétences et ultimes : on regarde les états posés sur l'ennemi à 8 m devant (Roc étourdit par son kit, le Sanctuaire ralentit par son kit)
    for (const key of g.ELS) {
      const a = mk(key, 'neutre', 'neutre');
      g.ability(a.s, a.h, null);
      for (let i = 0; i < 6; i++) g.step(a.s, 0.05, I);
      out.comp[key] = {
        aucun: aucun(a.e, key === 'terre' ? ['stun'] : []),
        hp: a.e.hp < a.e.max || key === 'bois' || key === 'vent',
        ...etat(a.e)
      };
      const u = mk(key, 'neutre', 'neutre');
      g.ULT[key](u.s, u.h);
      for (let i = 0; i < 40; i++) g.step(u.s, 0.05, I);
      out.ult[key] = { aucun: aucun(u.e, key === 'terre' ? ['stun'] : key === 'eau' ? ['slow'] : []), ...etat(u.e) };
    }
    return out;
  });
  ok(
    'balles d’une arme neutre, héros neutre (les six héros) : aucun champ d’effet (brûlure, chaîne, poison, ralenti, recul, soulèvement), une seule balle qui ne traverse pas',
    g6(R.bal, b => b.n === 1 && b.left === 1 && champs0(b)),
    R.bal
  );
  ok(
    '… elles blessent quand même et ne posent aucun état sur l’ennemi touché',
    g6(R.bal, b => b.hit && b.aucun),
    R.bal
  );
  ok('contrôle : Braise d’origine, arme de Feu, la balle éclabousse (le test voit les effets)', R.ctl.fire > 0, R.ctl);
  ok(
    'balle neutre : dégâts de l’arme seuls, sans prédilection (×1)',
    Math.abs(R.bal.feu.dmg / (R.ctl.dmg / 1.1) - 1) < 1e-9,
    [R.bal.feu.dmg, R.ctl.dmg]
  );
  ok(
    'compétences des six héros en neutre : aucun état posé (brûlure, ralenti, poison, soulèvement ; Roc étourdit par son kit)',
    g6(R.comp, c => c.aucun),
    R.comp
  );
  ok(
    'ultimes des six héros en neutre : aucun état posé (Roc étourdit et le Sanctuaire ralentit par leur kit)',
    g6(R.ult, c => c.aucun),
    R.ult
  );
  // ---- 4. un héros neutre avec une arme d'un élément : la prédilection ne joue pas, l'arme garde son effet ; arme neutre sur héros d'élément : prédilection non plus
  A = await p.evaluate(() => {
    const g = __g(),
      h = { el: 'feu', ce: 'feu', wEl: 'feu' },
      n = { el: 'feu', ce: 'neutre', wEl: 'neutre' },
      m = { el: 'feu', ce: 'neutre', wEl: 'feu' },
      k = { el: 'feu', ce: 'feu', wEl: 'neutre' };
    return [h, n, m, k].map(o => g.predOf(o));
  });
  ok(
    'prédilection : +10 % seulement si l’arme a l’élément du héros et que ce n’est pas neutre',
    Math.abs(A[0] - 1.1) < 1e-9 && A[1] === 1 && A[2] === 1 && A[3] === 1,
    A
  );
  // ---- 5. le réseau : neutre = rang 6 ; zone, orage, défense de Renfort et arme d'un autre téléphone
  A = await p.evaluate(() => {
    const g = __g(),
      I = { f: 0, r: 0 },
      s = g.newSim('feu', null, {}, 'normal'),
      c = g.newSim('feu', null, {}, 'normal');
    s.zones.push({ id: 900, x: 3, z: 4, r: 3, el: 'neutre', t: 5, T: 5, zap: 0, hero: 1, pw: 1 });
    s.storms.push({ x: 1, z: 2, r: 5, t: 5, zap: 0, el: 'neutre' });
    s.towers.push({
      id: 901,
      type: 'archer',
      x: 5,
      z: 5,
      els: ['neutre', 'neutre'],
      cd: 0,
      aim: 0,
      wy: 0,
      hp: 50,
      maxHp: 50,
      sum: 1
    });
    const o = JSON.parse(JSON.stringify(g.snap(s)));
    g.applySnap(c, o);
    // une balle d'impact sur une défense neutre de niveau 3 : pas de zone sans durée
    const pa = {};
    g.sim.hero.wEl = 'neutre';
    g.armPres(pa);
    const peer = { id: 'x', el: 'feu' };
    g.armPeer(peer, pa, 'x');
    return {
      hz: o.hz[0][3],
      sm: o.sm[0][3],
      zone: c.zones[0] && c.zones[0].el,
      orage: c.storms[0] && c.storms[0].el,
      tour: c.towers.find(t => t.id === 901) && c.towers.find(t => t.id === 901).els.join(),
      aw: pa.aw,
      wEl: peer.wEl,
      aL: pa.aL
    };
  });
  ok(
    'réseau : neutre prend le rang 6 ; zone, orage, défense de Renfort et arme d’un coéquipier reviennent neutres',
    A.hz === 6 &&
      A.sm === 6 &&
      A.zone === 'neutre' &&
      A.orage === 'neutre' &&
      A.tour === 'neutre,neutre' &&
      A.aw[1] === 6 &&
      A.wEl === 'neutre' &&
      /6/.test(A.aL),
    A
  );
  // Renfort neutre : les défenses tirent sans erreur (pas de zone de durée indéfinie)
  A = await p.evaluate(() => {
    const g = __g(),
      I = { f: 0, r: 0 },
      s = g.newSim('feu', null, {}, 'normal');
    s.hero.ce = 'neutre';
    g.startWave(s);
    s.hero.sm = 0;
    g.renfort(s, s.hero);
    for (const t of s.towers) t.els = ['neutre', 'neutre', 'neutre'];
    for (let i = 0; i < 900; i++) g.step(s, 0.05, I);
    return { zones: s.zones.map(z => z.el + ':' + z.t).filter(x => /NaN|neutre/.test(x)), tours: s.towers.length };
  });
  ok('Renfort neutre de niveau 3 : aucune zone, aucun NaN', A.zones.length === 0 && A.tours > 0, A);
  // ---- 6. le fichier à coller accepte les deux nouveaux mots
  const q = await b.newPage();
  await q.setContent('<html><body></body></html>');
  await q.addScriptTag({ path: path.resolve('construit/ile-pour-lobby.js') });
  A = await q.evaluate(() => IleDesCinq.accepte);
  ok('IleDesCinq.accepte contient « neutre » et « elArmes »', A.includes('neutre') && A.includes('elArmes'), A);
  // ---- 7. la même chose, sans elArmes (page seule, ancien lobby) : rien ne change
  const p2 = await page({ heros: 'feu', arme: 'sniper', mode: 'hard' }, 'test.html', true);
  A = await p2.evaluate(() => {
    const g = __g();
    return {
      ars: g
        .getArs()
        .map(o => o.el)
        .join(),
      pastilles: document.querySelectorAll('#arsE .erow')[0].querySelectorAll('.ech').length,
      lock: document.querySelectorAll('#arsE .ech.lock').length,
      etoile: /★/.test(document.getElementById('arsE').textContent),
      el: g.elOf(g.sim.hero)
    };
  });
  ok(
    'sans elArmes ni elHeros : six pastilles, trois éléments différents, rien de grisé, étoile de prédilection, héros d’origine',
    A.pastilles === 6 && new Set(A.ars.split(',')).size === 3 && A.lock === 0 && A.etoile && A.el === 'feu',
    A
  );
  // ---- 8. la capture : un héros neutre en partie, arme en main (rendu 3D)
  fs.mkdirSync('shots', { recursive: true });
  const p3 = await page(
    {
      heros: 'terre',
      elHeros: 'neutre',
      arme: 'assaut',
      mode: 'normal',
      elements: { assaut: 'neutre' },
      elArmes: { assaut: ['neutre'] }
    },
    'test3d.html'
  );
  await p3.waitForTimeout(2500);
  await p3.evaluate(() => {
    const g = __g(),
      s = g.sim;
    s.heroGod = true;
    g.startWave(s);
    s.hero.yaw = 0.3;
  });
  await p3.waitForTimeout(2500);
  await p3.screenshot({ path: 'shots/neutre.png' });
  A = await p3.evaluate(() => {
    const g = __g();
    return { el: g.elOf(g.sim.hero), wEl: g.sim.hero.wEl };
  });
  ok('capture shots/neutre.png : Roc neutre, assaut neutre en main', A.el === 'neutre' && A.wEl === 'neutre', A);
  console.log('erreurs', errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 6).join('\n'));
  if (errs.length) bad++;
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est bon');
  await b.close();
  function g6(o, f) {
    return Object.values(o).length === 6 && Object.values(o).every(f);
  }
  function champs0(x) {
    return ['fire', 'chain', 'pois', 'wet', 'kn', 'lift'].every(c => !x[c]);
  }
})();
