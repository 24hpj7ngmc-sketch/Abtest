// test de « touche » (V3.20) : le retour quand ON touche un ennemi (X du viseur, chiffres de dégâts, son) et le tir dans la tête.
// Les tirs sont joués pour de vrai par les règles (step), puis l'interface vide les coups du joueur (toucheTick) : tout dans une seule évaluation, sans image entre les deux.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  await p.addInitScript(
    o => {
      window.__noCiel = true;
      window.__armesAuto = true;
      window.ILE_LOBBY = o;
    },
    { heros: 'terre', arme: 'pistolet' }
  );
  await p.goto('file://' + path.resolve('construit/test.html'));
  const G = (f, a) => p.evaluate(f, a),
    ok = (n, c, d) => {
      if (!c) bad++;
      console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
    };
  await p.waitForTimeout(500);
  // compte les oscillateurs (le clic de touche en crée un ou deux) : le son de l'ATH, pas celui du jeu
  await G(() => {
    window.__osc = 0;
    const AC = window.AudioContext || window.webkitAudioContext;
    const f = AC.prototype.createOscillator;
    AC.prototype.createOscillator = function () {
      window.__osc++;
      return f.call(this);
    };
  });
  await G(() => __g().getArs().length === 0 || (__g().getArs().length = 0));
  // un tir : l'ennemi (sorte k, élément el) à dist mètres, on vise la hauteur visY (m au-dessus de son sol), l'arme w, critique oui / non, vie hp.
  // Tout le tir se joue d'un coup (60 pas de 1/60 s, toucheTick après chaque pas comme les images du jeu) ; rend ce que l'interface a montré.
  const tire = opts =>
    G(o => {
      const g = __g(),
        s = g.sim,
        h = s.hero;
      g.gameWeap(o.w || 'pistolet');
      document.querySelectorAll('.ath-dg').forEach(e => (e.style.opacity = '0')); // les vieux chiffres ne comptent plus
      s.enemies.length = 0;
      s.shots.length = 0;
      g.MYH.length = 0;
      s.events.length = 0;
      h.x = 20;
      h.z = 10;
      h.y = 0;
      h.yaw = 0;
      h.cd = 0;
      h.down = 0;
      h.wEl = o.wEl || 'terre';
      h.m.hCrit = o.crit ? 9 : -9;
      const ey = h.y + h.eye - 0.1;
      h.pitch = Math.atan2(o.visY - ey, o.dist || 12);
      const ids = [];
      for (let i = 0; i < (o.n || 1); i++) {
        const id = s.nid++;
        ids.push(id);
        s.enemies.push({
          id,
          el: o.el || 'terre',
          path: 0,
          d: 0,
          hp: o.hp || 1e9,
          max: o.hp || 1e9,
          sp: 0,
          k: o.k || 'b',
          arm: 0,
          rev: 0,
          atk: 0,
          bur: false,
          up: o.k === 'dig' ? 99 : 0, // le foreur ne s'enfouit pas (son enfouissement dépend de l'identifiant : le test ne doit pas en dépendre)
          ang: 0,
          boss: !!o.boss,
          bt: o.boss ? 1 : 0,
          off: 0,
          slow: 0,
          burn: 0,
          stun: 0,
          x: 20 + (o.dx || 0) + (o.n > 1 ? ((i % 10) - 4.5) * 0.9 : 0),
          z: h.z - (o.dist || 12) - Math.floor(i / 10) * 1.2,
          fm: true,
          tc: null,
          ox: 0,
          oz: 0,
          dx: 0,
          dz: 0,
          gy: 0
        });
      }
      const e0 = s.enemies[0],
        hp0 = e0.hp;
      let touches = 0,
        tue = 0,
        osc0 = window.__osc;
      const ath = g.ath,
        t0 = ath.touche;
      ath.touche = x => {
        touches++;
        if (x && x.tue) tue++;
        t0.call(ath, x);
      };
      let ms = 0,
        msMax = 0;
      for (let i = 0; i < (o.pas || 60); i++) {
        g.step(s, 1 / 60, Object.assign({}, g.inp, { fire: i === 0, jump: false, sprint: false }));
        s.events.length = 0;
        const a = performance.now();
        g.toucheTick();
        const d = performance.now() - a;
        ms += d;
        msMax = Math.max(msMax, d);
      }
      ath.touche = t0;
      const marque = (() => {
        const e = document.querySelector('.ath-touche'),
          i = e.querySelector('i');
        return {
          op: +getComputedStyle(e).opacity,
          tue: e.classList.contains('tue'),
          coul: getComputedStyle(i).backgroundColor
        };
      })();
      const liste = ath.degatsListe().filter(q => ids.includes(q.cle)),
        coul = [...document.querySelectorAll('.ath-dg')]
          .filter(e => e.style.opacity === '1' && liste.some(q => q.texte === e.textContent))
          .map(e => e.style.color),
        crits = [...document.querySelectorAll('.ath-dg.crit')].filter(
          e => e.style.opacity === '1' && liste.some(q => q.texte === e.textContent)
        ).length;
      return {
        crits,
        dmg: hp0 - e0.hp,
        mort: e0.hp <= 0,
        liste,
        coul,
        touches,
        tue,
        osc: window.__osc - osc0,
        marque,
        ms,
        msMax,
        vivants: ath.degatsListe().length,
        els: document.querySelectorAll('.ath-dg').length,
        hpTous: s.enemies.reduce((t, e) => t + e.max - e.hp, 0)
      };
    }, opts);
  const attends = () => p.waitForTimeout(900); // les chiffres s'effacent, rien ne se cumule d'un scénario à l'autre
  await G(() => {
    __g().save.snd = true;
  });

  // ---- le tir dans la tête : un lutin « b » (tête à partir de 1,3 m), pistolet, sans critique
  const corps = await tire({ visY: 0.7 });
  await attends();
  const D0 = corps.dmg;
  ok(
    'coup normal : un chiffre blanc égal aux dégâts (' + D0.toFixed(2) + ')',
    corps.liste.length === 1 &&
      corps.liste[0].sorte === 'normal' &&
      corps.liste[0].n === Math.round(D0) &&
      corps.coul[0] === 'rgb(255, 255, 255)' &&
      !corps.liste[0].crit,
    corps
  );
  ok(
    'coup normal : le X blanc, pas de rouge',
    corps.marque.op > 0 &&
      !corps.marque.tue &&
      corps.marque.coul === 'rgb(255, 255, 255)' &&
      corps.touches === 1 &&
      corps.tue === 0,
    corps.marque
  );
  const tete = await tire({ visY: 1.8 });
  await attends();
  ok('tir dans la tête : × 1,5 exactement (' + (tete.dmg / D0).toFixed(4) + ')', Math.abs(tete.dmg / D0 - 1.5) < 1e-6, {
    D0,
    t: tete.dmg
  });
  ok(
    'tir dans la tête : chiffre orange',
    tete.liste[0] &&
      tete.liste[0].sorte === 'tete' &&
      tete.coul[0] === 'rgb(255, 154, 46)' &&
      tete.liste[0].n === Math.round(tete.dmg),
    tete
  );
  const fort = await tire({ visY: 0.7, el: 'elec' });
  await attends();
  ok(
    'élément fort (Terre bat Élec) : × 1,5 et chiffre jaune',
    Math.abs(fort.dmg / D0 - 1.5) < 1e-6 && fort.liste[0].sorte === 'fort' && fort.coul[0] === 'rgb(255, 225, 74)',
    fort
  );
  const tf = await tire({ visY: 1.8, el: 'elec' });
  await attends();
  ok(
    'tête ET élément fort : × 2,25 et l’orange l’emporte',
    Math.abs(tf.dmg / D0 - 2.25) < 1e-6 && tf.liste[0].sorte === 'tete' && tf.coul[0] === 'rgb(255, 154, 46)',
    tf
  );
  const faible = await tire({ visY: 0.7, el: 'vent', wEl: 'terre' });
  await attends();
  ok(
    'élément qui perd : Vent bat Terre : × 0,75, pas de jaune (chiffre blanc)',
    faible.liste[0].sorte === 'normal' && Math.abs(faible.dmg / D0 - 0.75) < 1e-6,
    faible.liste
  );
  const crit = await tire({ visY: 0.7, crit: true });
  await attends();
  ok(
    'critique au hasard : « N! » plus gros, couleur du coup (blanc), dégâts × 2',
    Math.abs(crit.dmg / D0 - 2) < 1e-6 &&
      crit.liste[0].crit &&
      crit.liste[0].texte === Math.round(crit.dmg) + '!' &&
      crit.coul[0] === 'rgb(255, 255, 255)',
    crit
  );
  ok('critique : le chiffre a la classe « crit »', crit.crits === 1);
  await attends();
  const ct = await tire({ visY: 1.8, crit: true });
  await attends();
  ok(
    'critique dans la tête : × 3 et orange avec « ! »',
    Math.abs(ct.dmg / D0 - 3) < 1e-6 && ct.liste[0].sorte === 'tete' && ct.liste[0].crit,
    ct
  );
  const tue = await tire({ visY: 0.7, hp: 1 });
  await attends();
  ok(
    'coup qui tue : le X rouge, un seul',
    tue.mort && tue.tue === 1 && tue.marque.tue && tue.marque.coul === 'rgb(255, 59, 48)',
    { tue: tue.tue, m: tue.marque }
  );
  ok('coup qui tue : le chiffre est là aussi', tue.liste.length === 1);

  // ---- le sniper : × 2 dans la tête
  const s0 = await tire({ visY: 0.7, w: 'sniper' });
  await attends();
  const s1 = await tire({ visY: 1.8, w: 'sniper' });
  await attends();
  ok(
    'sniper dans la tête : × 2 exactement (' + (s1.dmg / s0.dmg).toFixed(4) + ')',
    Math.abs(s1.dmg / s0.dmg - 2) < 1e-6 && s1.liste[0].sorte === 'tete',
    { s0: s0.dmg, s1: s1.dmg }
  );
  const a0 = await tire({ visY: 1.8, w: 'assaut' });
  const a1 = await tire({ visY: 0.7, w: 'assaut' });
  await attends();
  ok('fusil d’assaut dans la tête : × 1,5 (pas × 2)', Math.abs(a0.dmg / a1.dmg - 1.5) < 1e-6, {
    a0: a0.dmg,
    a1: a1.dmg
  });

  // ---- les sortes sans tête nette : même tir haut, pas de zone
  const sans = [];
  for (const k of ['tank', 'air', 'dig', 'gol', 'gra', 'tou']) {
    const r = await tire({ visY: k === 'air' ? 8.2 : 1.8, k, dist: k === 'air' ? 12 : 12 });
    sans.push([k, r.liste[0] && r.liste[0].sorte, r.liste.length]);
    await attends();
  }
  ok(
    'sans tête nette (Bélier, Raie, Foreur, Golem, Graine, Tourbillon) : jamais de chiffre orange',
    sans.every(x => x[1] === 'normal'),
    sans
  );
  const avec = await G(() => {
    const g = __g();
    const o = {};
    for (const k of ['b', 'tank', 'air', 'dig', 'ste', 'rng', 'inc', 'soi', 'bro', 'gol', 'ecl', 'sem', 'gra', 'tou'])
      o[k] = g.TETE_Y[k] === undefined ? null : g.TETE_Y[k];
    return o;
  });
  console.log('hauteurs de tête (m au-dessus du sol) : ' + JSON.stringify(avec));
  const boss = await tire({ visY: 4.6, boss: true });
  await attends();
  ok(
    'boss : sa tête est le quart haut de sa boule de touche (orange à 4,6 m)',
    boss.liste[0] && boss.liste[0].sorte === 'tete',
    boss.liste
  );

  // ---- la pompe : tous les plombs d'un tir = un seul chiffre, un seul X
  const pm = await tire({ visY: 0.7, w: 'pompe', dist: 8 });
  await attends();
  ok(
    'pompe : un seul chiffre pour l’ennemi (' + pm.liste.length + '), somme = vie perdue',
    pm.liste.length === 1 && pm.liste[0].n === Math.round(pm.dmg),
    { liste: pm.liste, dmg: pm.dmg }
  );
  ok('pompe : un seul X par tir (' + pm.touches + ' appel d’ath.touche)', pm.touches === 1, pm.touches);

  // ---- ce qui ne compte pas : défenses, coéquipiers, bots (hurtE sans « WHO = moi »)
  const rien = await G(() => {
    const g = __g(),
      s = g.sim;
    s.enemies.length = 0;
    const id = s.nid++;
    s.enemies.push({
      id,
      el: 'terre',
      path: 0,
      d: 0,
      hp: 1e9,
      max: 1e9,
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
      x: 20,
      z: -2,
      fm: true,
      tc: null,
      ox: 0,
      oz: 0,
      dx: 0,
      dz: 0,
      gy: 0
    });
    g.MYH.length = 0;
    g.hurtE(s.enemies[0], 5); // une défense
    g.hurtE(s.enemies[0], 5, false, true); // un coup de héros hors de mon tour (coéquipier, bot, esclave : WHO ≠ « h »)
    return g.MYH.length;
  });
  ok('défenses, coéquipiers et bots : rien dans la liste de mes coups', rien === 0, rien);

  // ---- une ultime (hors tir) : le chiffre vient aussi, jamais dans la tête
  const ult = await G(() => {
    const g = __g(),
      ath = g.ath,
      s = g.sim,
      h = s.hero;
    s.enemies.length = 0;
    h.x = 20;
    h.z = 10;
    h.ult = 100;
    const ids = [];
    for (let i = 0; i < 3; i++) {
      const id = s.nid++;
      ids.push(id);
      s.enemies.push({
        id,
        el: 'elec',
        path: 0,
        d: 0,
        hp: 1e9,
        max: 1e9,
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
        x: 20 + i * 2,
        z: 4,
        fm: true,
        tc: null,
        ox: 0,
        oz: 0,
        dx: 0,
        dz: 0,
        gy: 0
      });
    }
    g.MYH.length = 0;
    g.send(['ul']);
    const n = g.MYH.length,
      th = g.MYH.some(q => q.tete);
    g.toucheTick();
    return { n, th, liste: ath.degatsListe().filter(q => ids.includes(q.cle)) };
  });
  await attends();
  ok(
    'ultime (Onde de choc) : un chiffre par ennemi touché, aucun « tête », jaune (Terre bat Élec)',
    ult.n === 3 && !ult.th && ult.liste.length === 3 && ult.liste.every(q => q.sorte === 'fort'),
    ult
  );

  // ---- le son : coupé = aucun oscillateur ; allumé = un clic (deux pour le coup qui tue)
  await G(() => {
    __g().save.snd = false;
  });
  await attends();
  const muet = await tire({ visY: 0.7, hp: 1 });
  await G(() => {
    __g().save.snd = true;
  });
  await attends();
  const sonne = await tire({ visY: 0.7 });
  await attends();
  const sonneTue = await tire({ visY: 0.7, hp: 1 });
  await attends();
  ok('son coupé : aucun son (même pour le coup qui tue)', muet.osc === 0 && muet.marque.tue, { osc: muet.osc });
  ok('son allumé : un clic (1 voix), le coup qui tue (2 voix)', sonne.osc === 1 && sonneTue.osc === 2, {
    clic: sonne.osc,
    tue: sonneTue.osc
  });

  // ---- la performance : une vague pleine (150 ennemis en rangs devant le joueur), tir à la pompe en rafale, puis une ultime sur tous
  const perf = await G(() => {
    const g = __g(),
      ath = g.ath,
      s = g.sim,
      h = s.hero;
    g.gameWeap('pompe');
    s.enemies.length = 0;
    s.shots.length = 0;
    g.MYH.length = 0;
    h.x = 20;
    h.z = 10;
    h.yaw = 0;
    h.pitch = 0;
    h.wEl = 'terre';
    h.m.hCrit = 0;
    for (let i = 0; i < 150; i++)
      s.enemies.push({
        id: s.nid++,
        el: ['elec', 'terre', 'feu'][i % 3],
        path: 0,
        d: 0,
        hp: 1e9,
        max: 1e9,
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
        x: 20 + (i % 15) * 0.8 - 5.6,
        z: 5 - 4 - Math.floor(i / 15) * 1.5,
        fm: true,
        tc: null,
        ox: 0,
        oz: 0,
        dx: 0,
        dz: 0,
        gy: 0
      });
    let ms = 0,
      msMax = 0,
      n = 0,
      stepMs = 0,
      vivMax = 0,
      elMax = 0,
      entrees = 0;
    for (let i = 0; i < 180; i++) {
      h.pitch = Math.atan2(0.9 - (h.y + h.eye - 0.1), 6);
      const a0 = performance.now();
      g.step(s, 1 / 60, Object.assign({}, g.inp, { fire: true, jump: false, sprint: false }));
      s.events.length = 0;
      stepMs += performance.now() - a0;
      entrees += g.MYH.length;
      const a = performance.now();
      g.toucheTick();
      const d = performance.now() - a;
      ms += d;
      msMax = Math.max(msMax, d);
      n++;
      vivMax = Math.max(vivMax, ath.degatsListe().length);
      elMax = Math.max(elMax, document.querySelectorAll('.ath-dg').length);
    }
    // l'ultime sur tout le monde (rayon 12 m)
    g.MYH.length = 0;
    h.ult = 100;
    for (const e of s.enemies) {
      e.x = 20 + (Math.random() - 0.5) * 16;
      e.z = 10 + (Math.random() - 0.5) * 16;
    }
    g.send(['ul']);
    const nUlt = g.MYH.length,
      a1 = performance.now();
    g.toucheTick();
    const msUlt = performance.now() - a1;
    return {
      msImage: ms / n,
      msMax,
      stepMs: stepMs / n,
      vivMax,
      elMax,
      entrees,
      nUlt,
      msUlt,
      vivApres: ath.degatsListe().length,
      elApres: document.querySelectorAll('.ath-dg').length
    };
  });
  console.log('performance : ' + JSON.stringify(perf));
  ok(
    'performance : toucheTick < 1 ms par image en moyenne, 28 chiffres au plus, éléments repris',
    perf.msImage < 1 && perf.vivMax <= 28 && perf.elMax <= 30 && perf.vivApres <= 28,
    perf
  );
  ok(
    'performance : l’ultime qui touche ' +
      perf.nUlt +
      ' ennemis d’un coup tient dans une image (' +
      perf.msUlt.toFixed(2) +
      ' ms)',
    perf.msUlt < 8,
    perf
  );

  console.log(errs.length ? errs.join('\n') : 'aucune erreur de page');
  console.log('ratés ' + bad + ' · erreurs ' + errs.length);
  if (errs.length) bad++;
  await b.close();
  console.log(bad ? 'RATÉS : ' + bad : 'tout ok');
  process.exit(bad ? 1 : 0);
})();
