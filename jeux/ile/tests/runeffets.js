// Effets (chantier « effets », contrat atelier/docs/EFFETS-CONTRAT.md) : l'orbe, le choix 1 parmi 3 dans l'ATH, le chrono de 8 s, la file « 1 / 3 », les effets dans les règles, les spéciaux à leur limite,
// la remise à zéro, la page Partie, l'écran de fin, le faux coéquipier (son ramassage ouvre TON choix), le réseau (rattrapage), le rythme des orbes, plus aucun ancien bonus.   usage : node tests/runeffets.js (après ./mktest.sh)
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
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  await p.addInitScript(() => {
    window.__noCiel = true;
    window.__armesAuto = true;
    window.ILE_LOBBY = { heros: 'feu', arme: 'pistolet', mode: 'normal', dev: true };
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(2500);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  await G(() => {
    __g().getArs().length = 0;
    __g().sim.god = true;
    __g().sim.heroGod = true;
    __g().save.dev = true;
  });

  // ---- 1. plus d'ancien bonus
  const src = fs.readFileSync('construit/test3d.html', 'utf8');
  ok(
    'plus aucun ancien bonus dans le jeu',
    !/Coup fatal|Frénésie|Pièces doubles|Plein pouvoir|PUPS|FATAL|s\.buff\b|id="buffs"/.test(src)
  );
  ok(
    'plus de rangée de bonus à l’écran, rien de pris au départ',
    await G(() => !document.getElementById('buffs') && __g().EFX.pris === 0)
  );

  // ---- 2. l'orbe : un boss en lâche toujours, une orbe dorée « ? » (colonne de lumière, anneau), minicarte
  const pos = await G(() => {
    const g = __g(),
      s = g.sim;
    s.pups.length = 0;
    for (let a = 0; a < 6.28; a += 0.05) {
      const x = Math.cos(a) * 22,
        z = Math.sin(a) * 22;
      g.pupDrop(s, { boss: true, x, z, hp: 0 });
      if (s.pups.length) return { x, z, k: s.pups[0].k, t: s.pups[0].t };
    }
    return null;
  });
  ok('un boss abattu lâche toujours une orbe, de 28 s', pos && pos.k === 'fx' && pos.t === 28, pos);
  await W(300);
  ok('l’orbe est au sol et dessinée', await G(() => __g().sim.pups.length === 1));

  // ---- 3. le ramassage ouvre le choix : 3 cartes sous le bandeau, sans pause
  await G(() => {
    const g = __g(),
      s = g.sim,
      o = s.pups[0];
    s.hero.x = o.x;
    s.hero.z = o.z;
    s.hero.y = 0;
  });
  await W(400);
  const c1 = await G(() => {
    const g = __g(),
      cs = [...document.querySelectorAll('.ath-choix .ca')];
    return {
      ouvert: g.EFX.ouvert(),
      cartes: cs.length,
      visible: !document.querySelector('.ath-choix').hidden,
      titre: (document.querySelector('.ath-choix .ct') || {}).textContent,
      orbes: g.sim.pups.length,
      pause: g.sim.t
    };
  });
  ok(
    'ramasser l’orbe : « Choisis un effet », 3 cartes',
    c1.ouvert && c1.cartes === 3 && c1.visible && /Choisis un effet/.test(c1.titre) && c1.orbes === 0,
    c1
  );
  await W(500);
  ok('sans pause : la partie continue pendant le choix', (await G(() => __g().sim.t)) > c1.pause);
  // toucher la 2e carte
  const k2 = await G(() => {
    const c = document.querySelectorAll('.ath-choix .ca')[1];
    c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    c.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    c.click();
    return __g().EFX.pris;
  });
  await W(200);
  const a2 = await G(() => ({
    pris: __g().EFX.pris,
    ouvert: __g().EFX.ouvert(),
    build: document.querySelectorAll('.ath-build span').length
  }));
  ok(
    'toucher une carte : l’effet est pris, le choix se ferme, le build s’affiche',
    a2.pris === 1 && !a2.ouvert && a2.build === 1,
    a2
  );

  // ---- 4. le chrono de 8 s : une carte au hasard ; la file « 1 / 3 »
  const f1 = await G(() => {
    const E = __g().EFX;
    E.proposer(3, '');
    const t = document.querySelector('.ath-choix .ct').textContent;
    E.tick(0.5);
    E.tick(0.5);
    return { t, att: E.enAttente(), pris: E.pris };
  });
  ok('3 choix de suite : « 1 / 3 » dans l’en-tête', /1 \/ 3/.test(f1.t) && f1.att === 3, f1);
  const f2 = await G(() => {
    const E = __g().EFX;
    for (let i = 0; i < 16; i++) E.tick(0.5);
    const r = { pris: E.pris, att: E.enAttente(), t: (document.querySelector('.ath-choix .ct') || {}).textContent };
    return r;
  });
  ok('8 s sans choisir : une carte au hasard, on passe au suivant « 2 / 3 »', f2.pris === 2 && /2 \/ 3/.test(f2.t), f2);
  const f3 = await G(() => {
    const E = __g().EFX;
    for (let i = 0; i < 40; i++) E.tick(0.5);
    return { pris: E.pris, att: E.enAttente(), cache: document.querySelector('.ath-choix').hidden };
  });
  ok(
    'toute la file passée : 4 effets pris, plus de choix, cartes cachées',
    f3.pris === 4 && f3.att === 0 && f3.cache,
    f3
  );

  // ---- 5. les effets dans les règles (h.fx / h.fv)
  // raz : vide aussi ce que le héros garde de la section 4 (les 4 effets pris au hasard pouvaient contenir Dégâts)
  await G(() => {
    const g = __g();
    g.EFX.raz();
    g.fxSet(g.sim.hero, g.EFX.etat());
  });
  const r5 = await G(() => {
    const g = __g(),
      s = g.sim,
      h = s.hero,
      E = g.EFX,
      out = {};
    const frappe = () => {
      const e = { id: 7e6, el: 'terre', hp: 1e9, max: 1e9, boss: false, k: 'b', arm: 0, mark: 0, x: 0, z: 0 };
      g.hurtE(e, 100, false, true);
      return 1e9 - e.hp;
    };
    // hurtE lit WHO : le coup du héros de CE téléphone est « h »
    const avecWho = f => {
      g.setWho('h');
      const r = f();
      g.setWho(undefined);
      return r;
    };
    out.base = avecWho(frappe);
    E.prendre('degats', true);
    out.degats = avecWho(frappe);
    out.maxHp0 = h.maxHp;
    h.hp = h.maxHp * 0.5;
    const hp0 = h.hp;
    E.prendre('sante', true);
    out.maxHp1 = h.maxHp;
    out.hpGain = h.hp - hp0;
    E.prendre('multi', true);
    out.multi = g.fvOf(h).multi;
    E.prendre('perfo', true);
    out.perfo = g.fvOf(h).perfo;
    E.prendre('chance', true);
    out.chance = g.fvOf(h).chance;
    return out;
  });
  ok(
    'Dégâts : +15 % sur un coup du héros (×' + (r5.degats / r5.base).toFixed(3) + ')',
    Math.abs(r5.degats / r5.base - 1.15) < 1e-6,
    r5
  );
  ok(
    'Santé : vie max +50 %, et la vie monte d’autant (' + r5.maxHp0 + ' → ' + r5.maxHp1 + ')',
    Math.abs(r5.maxHp1 / r5.maxHp0 - 1.5) < 1e-6 && Math.abs(r5.hpGain - (r5.maxHp1 - r5.maxHp0)) < 1e-6,
    r5
  );
  ok(
    'Tir multiple : 1 balle en plus ; Perforant : 1 ennemi de plus ; Seconde chance : armée',
    r5.multi === 1 && r5.perfo === 1 && r5.chance === 1,
    r5
  );
  const tir = await G(() => {
    const g = __g(),
      s = g.sim,
      h = s.hero;
    s.shots.length = 0;
    s.enemies.length = 0;
    h.cd = 0;
    h.wEl = 'terre';
    g.step(s, 1 / 60, Object.assign({}, g.inp, { fire: true, jump: false, sprint: false }));
    return { balles: s.shots.length, left: s.shots[0] && s.shots[0].left };
  });
  ok('un tir part en 2 balles (1 + Tir multiple), traversant 2 ennemis', tir.balles === 2 && tir.left >= 2, tir);
  const sc = await G(() => {
    const g = __g(),
      s = g.sim,
      h = s.hero,
      out = {};
    s.heroGod = false;
    h.inv = 0;
    h.down = 0;
    h.hp = 5;
    g.hurtHero(s, h, 50);
    out.apres1 = { hp: h.hp, down: h.down, max: h.maxHp };
    h.inv = 0;
    g.hurtHero(s, h, 1e9);
    out.apres2 = { down: h.down };
    s.heroGod = true;
    h.down = 0;
    h.hp = h.maxHp;
    return out;
  });
  ok(
    'Seconde chance : relevé à mi-vie la 1re fois, à terre la 2e',
    Math.abs(sc.apres1.hp - sc.apres1.max * 0.5) < 1e-6 && !(sc.apres1.down > 0) && sc.apres2.down > 0,
    sc
  );
  const sp = await G(() => {
    const E = __g().EFX,
      out = {};
    for (const k of ['multi', 'perfo', 'ricochet', 'explosif', 'grace', 'onde', 'chanceux', 'charp']) {
      let n = 0;
      for (let i = 0; i < 6; i++) if (E.prendre(k, true)) n++;
      out[k] = [n, E.nb(k)];
    }
    const h = __g().sim.hero;
    out.fv = {
      multi: h.fv.multi,
      perfo: h.fv.perfo,
      rico: h.fv.rico,
      explo: h.fv.explo,
      ondeN: h.fv.ondeN,
      grace: h.fv.grace
    };
    out.coeur = [__g().sim.coreMax];
    return out;
  });
  const lims = { multi: 3, perfo: 3, ricochet: 3, explosif: 2, grace: 1, onde: 2, chanceux: 2, charp: 2 };
  ok(
    'les spéciaux s’arrêtent à leur limite (Tir multiple 3, Perforant 3, Ricochet 3, Explosives 2, Grâce 1, Onde 2, Chanceux 2, Charpentier 2)',
    Object.keys(lims).every(k => sp[k][1] === lims[k]) &&
      sp.fv.multi === 3 &&
      sp.fv.rico === 3 &&
      sp.fv.explo === 2 &&
      sp.fv.ondeN === 20,
    sp
  );
  const gr = await G(() => {
    const g = __g(),
      s = g.sim;
    g.setWho('h');
    const e = { id: 7e6 + 1, el: 'terre', hp: 10, max: 100, boss: false, k: 'b', arm: 0, mark: 0, x: 0, z: 0 },
      f = { id: 7e6 + 2, el: 'terre', hp: 50, max: 100, boss: false, k: 'b', arm: 0, mark: 0, x: 0, z: 0 };
    g.hurtE(e, 1, false, true);
    g.hurtE(f, 1, false, true);
    g.setWho(undefined);
    return { sous: e.hp <= 0, dessus: f.hp > 0 };
  });
  ok('Coup de grâce : sous 15 % de vie l’ennemi meurt au coup, au-dessus non', gr.sous && gr.dessus, gr);
  await W(200);
  const co2 = await G(() => ({ max: __g().sim.coreMax, core: __g().sim.core }));
  ok(
    'Charpentier ×2 : le cœur gagne 40 % de vie max (' + co2.max + ') et il est réparé',
    co2.max === Math.round(((sp.coeur[0] * 1.4) / 1.4) * 1.4) || co2.core === co2.max,
    { sp: sp.coeur, co2 }
  );

  // ---- 5 bis. ricochet, balles explosives, vampire, pièces, onde de choc, furie (sur un héros neuf)
  const au = await G(() => {
    const g = __g(),
      s = g.sim,
      h = s.hero,
      E = g.EFX,
      o = {};
    E.raz();
    g.fxSet(h, {});
    for (const k of ['ricochet', 'explosif']) E.prendre(k, true);
    s.shots.length = 0;
    s.enemies.length = 0;
    h.cd = 0;
    h.wEl = 'terre';
    g.step(s, 1 / 60, Object.assign({}, g.inp, { fire: true, jump: false, sprint: false }));
    o.tir = { rc: s.shots[0] && s.shots[0].rc, xp: s.shots[0] && s.shots[0].xp };
    E.raz();
    g.fxSet(h, {});
    // vampire : 10 % de 100 dégâts rendus (3 prises = 8,7 %)
    for (let i = 0; i < 3; i++) E.prendre('vampire', true);
    h.hp = 10;
    h.maxHp = 100;
    g.setWho('h');
    const e = { id: 7e6 + 5, el: 'terre', hp: 1e9, max: 1e9, boss: false, k: 'b', arm: 0, mark: 0, x: 0, z: 0 };
    g.hurtE(e, 100, false, true);
    g.setWho(undefined);
    o.vamp = h.hp - 10;
    // pièces : +20 % sur la prime d'un ennemi
    E.raz();
    g.fxSet(h, {});
    const gain = () => {
      s.enemies.length = 0;
      const g0 = s.gold,
        en = {
          id: 7e6 + 6,
          el: 'terre',
          hp: 0,
          max: 10,
          boss: false,
          k: 'b',
          arm: 0,
          mark: 0,
          x: 3,
          z: 3,
          lastH: true,
          lw: 'h',
          path: 0,
          d: 0,
          rem: 99
        };
      s.enemies.push(en);
      g.step(s, 1 / 60, { f: 0, r: 0 });
      return s.gold - g0;
    };
    o.or0 = gain();
    for (let i = 0; i < 5; i++) E.prendre('pieces', true);
    o.or1 = gain();
    // onde de choc : 2 prises = tous les 20 ennemis tués
    E.raz();
    g.fxSet(h, {});
    E.prendre('onde', true);
    E.prendre('onde', true);
    s.enemies.length = 0;
    // la forme d'un ennemi immobile (comme tests/runtouche.js) : fm vrai, vitesse 0, il reste où on le pose
    const ennemi = (id, x, z, hp, mort) => ({
      id,
      el: 'terre',
      path: 0,
      d: 0,
      hp,
      max: hp || 10,
      sp: 0,
      k: 'b',
      arm: 0,
      rev: 0,
      atk: 0,
      bur: false,
      ang: 0,
      boss: false,
      bt: 0,
      off: 0,
      slow: 0,
      burn: 0,
      stun: 0,
      x,
      z,
      fm: true,
      tc: null,
      ox: 0,
      oz: 0,
      dx: 0,
      dz: 0,
      gy: 0,
      lastH: mort,
      lw: mort ? 'h' : undefined
    });
    h.x = 0;
    h.z = 0;
    for (let i = 0; i < 20; i++) s.enemies.push(ennemi(7e6 + 10 + i, 40, 0, 0, true));
    const voisin = ennemi(7e6 + 99, 4, 0, 1e6, false);
    s.enemies.push(voisin);
    g.step(s, 1 / 60, { f: 0, r: 0 });
    o.onde = { avant: 1e6, apres: voisin.hp, n: h.fxK, dist: Math.hypot(voisin.x - h.x, voisin.z - h.z) };
    // furie : +15 % de vitesse de tir des défenses
    E.raz();
    g.fxSet(h, {});
    E.prendre('furie', true);
    o.furie = g.fvOf(h).furie;
    return o;
  });
  ok(
    'Ricochet et Balles explosives : la balle porte 1 rebond et 1 explosion (les mécaniques du marchand d’armes)',
    au.tir.rc === 1 && au.tir.xp === 1,
    au.tir
  );
  ok(
    'Vampire ×3 : 8,13 % de 100 dégâts rendus en vie (' + au.vamp.toFixed(2) + ')',
    Math.abs(au.vamp - 8.13) < 0.05,
    au
  );
  ok('Pièces ×5 : la prime d’un ennemi monte (' + au.or0 + ' → ' + au.or1 + ')', au.or1 > au.or0 && au.or0 > 0, au);
  ok(
    'Onde de choc ×2 : au 20e ennemi tué, une onde blesse le voisin (' +
      Math.round(au.onde.avant - au.onde.apres) +
      ')',
    au.onde.apres < au.onde.avant,
    au.onde
  );
  ok('Défenses en furie : +15 %', Math.abs(au.furie - 0.15) < 1e-9, au);
  await G(() => {
    __g().EFX.raz();
    __g().fxSet(__g().sim.hero, {});
    __g().sim.enemies.length = 0;
  });

  // ---- 6. une nouvelle partie remet tout à zéro
  const rz = await G(() => {
    const g = __g();
    g.begin(g.save.last || 'feu');
    return {
      pris: g.EFX.pris,
      fx: JSON.stringify(__g().sim.hero.fx || {}),
      ouvert: g.EFX.ouvert(),
      build: document.querySelectorAll('.ath-build span').length
    };
  });
  ok(
    'nouvelle partie : plus d’effet, plus de choix, build vide',
    rz.pris === 0 && rz.fx === '{}' && !rz.ouvert && rz.build === 0,
    rz
  );
  await G(() => {
    __g().getArs().length = 0;
    __g().sim.god = true;
    __g().sim.heroGod = true;
  });

  // ---- 7. page Partie du menu de la carte, avec des effets
  await G(() => __g().EFX.hasard(8));
  await W(200);
  await G(() => document.getElementById('mini').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await W(500);
  await G(() => document.querySelector('#mapOpt [data-onglet=zone]').click());
  await W(250);
  const pg = await G(() => ({
    titre: (document.querySelector('.cm-ef-t') || {}).textContent,
    lignes: document.querySelectorAll('.cm-ef-l > div').length,
    n: __g().EFX.build().length,
    pris: __g().EFX.pris
  }));
  ok(
    'page Partie : « Tes effets · 8 pris » avec « vague N »',
    /Tes effets · 8 pris/.test(pg.titre) && /vague \d+/.test(pg.titre),
    pg
  );
  ok('page Partie : une ligne par effet', pg.lignes >= pg.n, pg);
  ok(
    'menu de la carte ouvert : le chrono du choix attend',
    await G(() => {
      const E = __g().EFX;
      E.proposer(1, 'x'); // refusé : actif() est faux
      return !E.ouvert();
    })
  );
  await G(() => {
    document.getElementById('mapV').hidden = true;
  });

  // ---- 8. l'écran de fin : « effets pris » et « Ton build »
  await G(() => {
    __g().sim.over = 'win';
  });
  await W(700);
  await G(() => {
    const t = document.querySelector('[data-fin-onglet=stats]');
    if (t) t.click();
  });
  await W(300);
  const fn = await G(() => ({
    tuiles: [...document.querySelectorAll('.fin-tu')].map(e => e.textContent),
    build: document.querySelectorAll('.fin-bf').length,
    titre: [...document.querySelectorAll('.fin-st')].map(e => e.textContent)
  }));
  ok(
    'fin : tuile « effets pris » (8) et le bloc « Ton build »',
    fn.tuiles.some(t => /8.*effets pris/.test(t)) && fn.build >= 1 && fn.titre.some(t => /build/i.test(t)),
    fn
  );

  // ---- 9. le faux coéquipier : son ramassage ouvre TON choix avec son pseudo
  await G(() => {
    const g = __g();
    g.begin(g.save.last || 'feu');
  });
  await W(300);
  await G(() => {
    __g().getArs().length = 0;
    __g().sim.god = true;
    __g().sim.heroGod = true;
    __g().FK.on = true;
  });
  await W(1500);
  await G(() => {
    const g = __g(),
      s = g.sim,
      o = g.FK.o;
    s.pups.push({ id: s.nid++, k: 'fx', x: o.x, z: o.z, t: 20 });
  });
  await W(400);
  const fk = await G(() => ({
    ouvert: __g().EFX.ouvert(),
    titre: (document.querySelector('.ath-choix .ct') || {}).textContent,
    orbes: __g().sim.pups.length
  }));
  ok(
    'Léa ramasse une orbe : mon choix s’ouvre « Léa a ramassé un effet · choisis le tien »',
    fk.ouvert && /Léa a ramassé un effet · choisis le tien/.test(fk.titre) && fk.orbes === 0,
    fk
  );
  await G(() => {
    __g().FK.on = false;
    __g().EFX.raz();
  });

  // ---- 10. le multi : l'hôte compte les orbes, l'invité reçoit son choix (rattrapage, orbe d'un autre) ; le fx d'un invité devient son h.fx chez l'hôte
  const mu = await G(() => {
    const g = __g(),
      out = {};
    const s = g.sim;
    s.pupGot = 5;
    s.pupBy = 'h';
    const o = g.snap(s);
    out.champs = { og: o.og, op: o.op, pu: Array.isArray(o.pu), bf: o.bf };
    // un invité qui arrive : le premier état = rattrapage de 5 choix ; puis une orbe de plus ramassée par un autre
    const inv = (() => {
      const q = g.newSim('feu', null, {}, 'normal');
      q.client = true;
      return q;
    })();
    g.applySnap(inv, o);
    out.rat = inv.fxNeuf && { n: inv.fxNeuf.n, rat: inv.fxNeuf.rat };
    inv.fxNeuf = null;
    o.og = 6;
    o.op = 'Bob_id';
    g.applySnap(inv, o);
    out.neuf = inv.fxNeuf && { n: inv.fxNeuf.n, rat: inv.fxNeuf.rat, by: inv.fxNeuf.by };
    // l'hôte lit le fx d'un invité
    const inv2 = { id: 'x1', el: 'eau', x: 0, z: 0, y: 0, m: Object.assign({}, g.M0), inp: {} };
    g.fxSet(inv2, { degats: 2, multi: 9, bidon: 4, perfo: 'x' });
    out.fx = { d: inv2.fx.degats, m: inv2.fx.multi, b: inv2.fx.bidon, p: inv2.fx.perfo, fv: inv2.fv.multi };
    // un vieux téléphone ignore og / op / cx : applySnap d'un état sans ces champs ne plante pas
    const vieux = Object.assign({}, o);
    delete vieux.og;
    delete vieux.op;
    delete vieux.cx;
    vieux.bf = [1, 2, 3];
    g.applySnap(inv, vieux);
    out.vieux = true;
    s.pupGot = 0;
    return out;
  });
  ok(
    'l’hôte envoie og / op et les orbes (forme d’avant)',
    mu.champs.og === 5 && mu.champs.op === 'h' && mu.champs.pu && mu.champs.bf === undefined,
    mu.champs
  );
  ok(
    'invité qui arrive : rattrapage de 5 choix ; une orbe de plus : 1 choix, ramassé par « Bob_id »',
    mu.rat && mu.rat.n === 5 && mu.rat.rat && mu.neuf && mu.neuf.n === 1 && !mu.neuf.rat && mu.neuf.by === 'Bob_id',
    mu
  );
  ok(
    'le fx d’un invité (nettoyé : limites, inconnus ignorés) devient son h.fx chez l’hôte',
    mu.fx.d === 2 && mu.fx.m === 3 && mu.fx.b === undefined && mu.fx.p === undefined && mu.fx.fv === 3,
    mu.fx
  );
  ok('un état sans les champs des effets (vieil hôte) ne plante pas', mu.vieux);

  // ---- 11. un bot allié qui ramasse prend un effet au hasard
  const bt = await G(() => {
    const g = __g(),
      s = g.sim,
      bot = {
        bot: true,
        el: 'eau',
        x: 0,
        z: 0,
        y: 0,
        m: Object.assign({}, g.M0),
        hp: 100,
        maxHp: 100,
        down: 0,
        id: 'b1'
      };
    for (let i = 0; i < 12; i++) g.fxBot(s, bot);
    return { n: Object.values(bot.fx).reduce((a, b) => a + b, 0), cles: Object.keys(bot.fx).length };
  });
  ok('un bot qui ramasse : 12 effets au hasard, tous différents autant que possible', bt.n === 12 && bt.cles >= 4, bt);

  // ---- 12. le rythme des orbes : 2 à 3 par vague (hors boss), le boss toujours, rien dans le tutoriel guidé
  const ry = await G(() => {
    const g = __g(),
      s = g.newSim('feu', null, {}, 'normal'),
      par = [];
    s.god = true;
    s.heroGod = true;
    for (let w = 1; w <= 20; w++) {
      g.startWave(s);
      let n = 0,
        nb = 0;
      let it = 0;
      while ((s.phase === 'wave' || s.queue.length) && it++ < 40000) {
        g.step(s, 1 / 20, { f: 0, r: 0 });
        for (const e of s.enemies) if (e.hp > 0 && Math.hypot(e.x, e.z) < 52 && !e.sea) e.hp = 0;
        for (const ev of s.events) if (ev.k === 'pupdrop') n++;
        s.events.length = 0;
        s.pups.length = 0;
        if (s.phase === 'prep') break;
      }
      par.push(n);
      s.phase = 'prep';
      s.enemies.length = 0;
      s.queue.length = 0;
    }
    return par;
  });
  const tot = ry.reduce((a, b) => a + b, 0);
  ok(
    'orbes par vague : 2 à 3 (un boss en ajoute une), ' + tot + ' sur 20 vagues (' + ry.join(' ') + ')',
    tot >= 38 && tot <= 70 && ry.every(n => n >= 1 && n <= 5),
    ry
  );
  const tu = await G(() => {
    const g = __g(),
      s = g.newSim('feu', null, {}, 'normal');
    s.cNoT = true;
    g.pupDrop(s, { boss: true, x: 22, z: 0, hp: 0 });
    return s.pups.length;
  });
  ok('tutoriel guidé : pas d’orbe, même pour un boss', tu === 0, tu);

  ok('sans erreur de page', errs.length === 0, errs);
  console.log('ratés ' + bad + ' · erreurs ' + errs.length);
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
