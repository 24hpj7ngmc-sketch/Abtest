// Chantier « effets » (contrat atelier/docs/EFFETS-CONTRAT.md) : les orbes (chute, ramassage, boss), le choix 1 parmi 3 dans l'ATH, le chrono (au hasard), les effets sur
// les règles (dégâts, tir multiple, santé, seconde chance, Masse lourde, Ville renforcée), les spéciaux à leur limite, E.raz, la page Partie, l'écran de fin, le rattrapage
// au jour N (avant « Lancer le jour »), le faux coéquipier (son ramassage ouvre ton choix avec son pseudo), les champs réseau facultatifs.
//   node tests/effetstest.js   (après python3 build.py ; ≈ 50 s)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const hote = path.resolve('shots/hote-effets.html');
  fs.mkdirSync(path.dirname(hote), { recursive: true });
  fs.writeFileSync(
    hote,
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#123"><script>' +
      fs.readFileSync('dt-pour-lobby.js', 'utf8') +
      '\nDernierToit.troisJs = ' +
      JSON.stringify('file://' + path.resolve('gfx/three-lite.js')) +
      ';\nwindow.recu = [];\n' +
      'function lance(o){ DernierToit.ouvrir(Object.assign({ devOk: true }, o), { pret: m => recu.push(m), fin: m => recu.push(m), retour: () => recu.push({ dt: "retour-lobby" }) }); }\n</script></body></html>'
  );
  const b = await chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--allow-file-access-from-files'
    ]
  });
  let ok = 0,
    ko = 0;
  const T = (n, c, x) => {
    c ? ok++ : ko++;
    console.log((c ? 'OK  ' : 'RATÉ') + ' ' + n + (c || x === undefined ? '' : ' — ' + JSON.stringify(x)));
  };
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + hote);
  await p.evaluate(() => lance({ heros: 'terre', arme: 'fusil', rang: 1 }));
  await p.waitForTimeout(3000);
  const f = p.frames().find(fr => fr !== p.mainFrame()),
    W = ms => p.waitForTimeout(ms),
    G = (fn, a) => f.evaluate(fn, a);

  // ---- au départ
  let r = await G(() => ({ pris: E.pris, d: S.fx.degats, ouvert: E.ouvert(), mode: S.mode, orbes: S.orbes.length }));
  T('au départ : aucun effet, aucun choix, mode fuite', r.pris === 0 && r.d === 0 && !r.ouvert && r.mode === 'out' && r.orbes === 0, r);

  // ---- l'orbe qui tombe (la chance forcée) : sur le toit, 28 s ; seulement le jour
  r = await G(() => {
    const avant = S.orbes.length;
    spawnOne(S);
    killZ(S, S.act[0], 'p'); // phase « prep » : pas d'orbe
    const prep = S.orbes.length - avant;
    startDay(S);
    S.orbCible = 6;
    S.rndO = () => 0;
    spawnOne(S);
    S.t += 10;
    killZ(S, S.act[S.nAct - 1], 'p');
    const o = S.orbes[0];
    return { prep, n: S.orbes.length, o, H, BX, BZ };
  });
  T(
    'une orbe tombe sur le toit (28 s), pas avant le lever du jour',
    r.prep === 0 && r.n === 1 && r.o && r.o.y === r.H && Math.abs(r.o.x) < r.BX && Math.abs(r.o.z) < r.BZ && r.o.t > 27.9 && r.o.t <= 28,
    r
  );
  // le boss en lâche toujours, même quand le lot du jour est épuisé
  r = await G(() => {
    S.orbN = 99;
    S.t += 10;
    const avant = S.orbes.length;
    spawnOne(S);
    const i = S.act[S.nAct - 1];
    S.z.ty[i] = 3;
    killZ(S, i, 'p');
    const apres = S.orbes.length;
    spawnOne(S);
    S.t += 10;
    killZ(S, S.act[S.nAct - 1], 'p'); // un zombie ordinaire, lot épuisé : rien
    return { avant, apres, fin: S.orbes.length };
  });
  T('le boss (mastodonte) lâche toujours une orbe ; lot épuisé : les autres plus', r.apres === r.avant + 1 && r.fin === r.apres, r);
  // le rythme : 300 morts avec le vrai hasard ≈ le lot du jour (5), jamais plus de 8 orbes en même temps
  r = await G(() => {
    startDay(S);
    S.orbes.length = 0;
    S.rndO = mkRng(77);
    S.orbCible = 5;
    S.orbN = 0;
    S.left = 300;
    let n = 0,
      max = 0;
    for (let k = 0; k < 300; k++) {
      spawnOne(S);
      const t0 = S.orbTotal;
      S.t += 5;
      killZ(S, S.act[S.nAct - 1], 'p');
      n += S.orbTotal - t0;
      max = Math.max(max, S.orbes.length);
      S.orbes.length = 0;
    }
    return { n, max };
  });
  T('rythme : 300 morts ≈ le lot du jour (5 orbes)', r.n >= 4 && r.n <= 6, r);

  // ---- ramassage → choix 1 parmi 3 dans l'ATH
  await G(() => {
    S.orbes.length = 0;
    S.orbes.push({ id: ++S.orbId, x: 8, y: H, z: 5, t: 28 });
    Object.assign(S.p, { x: 8, y: H, z: 5 });
  });
  await W(500);
  r = await G(() => ({
    reste: S.orbes.length,
    ouvert: E.ouvert(),
    cartes: document.querySelectorAll('.ath-choix .ca').length,
    titre: (document.querySelector('.ath-choix .ct b') || {}).textContent,
    fxN: S.fxN
  }));
  T(
    'ramasser une orbe : 3 cartes sous le bandeau, « Choisis un effet »',
    r.reste === 0 && r.ouvert && r.cartes === 3 && r.titre === 'Choisis un effet' && r.fxN === 1,
    r
  );
  r = await G(() => {
    const k = E.build().length;
    document.querySelector('.ath-choix .ca').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    return { avant: k, pris: E.pris, ouvert: E.ouvert(), build: document.querySelectorAll('.ath-build span').length };
  });
  T('toucher une carte : l’effet est pris, le choix se ferme, le build s’affiche', r.pris === 1 && !r.ouvert && r.build === 1, r);
  // le chrono : au bout de 8 s, une carte au hasard
  r = await G(() => {
    E.proposer(1, '');
    const a = E.pris;
    for (let k = 0; k < 18; k++) E.tick(0.5);
    return { a, b: E.pris, ouvert: E.ouvert() };
  });
  T('chrono : au bout de 8 s, une carte au hasard est prise', r.b === r.a + 1 && !r.ouvert, r);
  // plusieurs d'un coup : à la suite (« 1 / 3 »)
  r = await G(() => {
    E.proposer(3, '');
    const t = (document.querySelector('.ath-choix .fi') || {}).textContent;
    return { t, att: E.enAttente() };
  });
  T('plusieurs choix à la suite : « 1 / 3 »', r.t === '1 / 3' && r.att === 3, r);
  await G(() => {
    for (let k = 0; k < 3; k++) E.choisir(0);
  });

  // ---- les effets sur les règles (E.raz, puis un joueur et un zombie en face sur le toit)
  await G(() => {
    __dt.newGame(1);
    startDay(S);
    S.god = false;
    S.rnd = () => 0.99; // pas de critique
    S.orbOff = true;
  });
  const mise = () =>
    G(() => {
      spawnOne(S);
      const i = S.act[S.nAct - 1];
      Object.assign(S.z, {});
      S.z.st[i] = 3;
      S.z.lv[i] = NLV;
      S.z.y[i] = H;
      S.z.x[i] = 16;
      S.z.z[i] = 5;
      S.z.hp[i] = S.z.hm[i] = 1e6;
      Object.assign(S.p, { x: 8, y: H, z: 5, yaw: -Math.PI / 2, pitch: 0, hp: S.p.hpMax });
      window.__d = [];
      if (!window.__h) {
        window.__h = hurtZ;
        hurtZ = (S2, i2, d, s) => (window.__d.push(d), window.__h(S2, i2, d, s));
      }
      return i;
    });
  let i0 = await mise();
  const tire = () =>
    G(() => {
      S.ev.length = 0;
      window.__d.length = 0;
      shoot(S);
      return { d: window.__d.slice(), tirs: S.ev.filter(e => e.k === 'shot').length };
    });
  const base = await tire();
  T('tir de base : un tir touche le zombie', base.d.length >= 1 && base.tirs === 1, base);
  await G(() => fxMaj(S, 'degats', 0.5));
  r = await tire();
  T('Dégâts +50 % : les dégâts du tir ×1,5', Math.abs(r.d[0] / base.d[0] - 1.5) < 0.01, [r.d[0], base.d[0]]);
  await G(() => fxMaj(S, 'degats', 0));
  await G(() => fxMaj(S, 'multi', 2));
  r = await tire();
  T('Tir multiple ×2 : 3 balles par tir (3 événements de tir)', r.tirs === 3, r);
  await G(() => fxMaj(S, 'multi', 0));
  r = await G(() => {
    const m = S.p.hpMax;
    S.p.hp = 50;
    fxMaj(S, 'sante', 0.5);
    return { avant: m, apres: S.p.hpMax, hp: S.p.hp };
  });
  T(
    'Santé +50 % : vie max ×1,5 et le gain est soigné',
    Math.abs(r.apres / r.avant - 1.5) < 1e-6 && Math.abs(r.hp - (50 + r.apres - r.avant)) < 1e-6,
    r
  );
  await G(() => fxMaj(S, 'sante', 0));
  r = await G(() => {
    S.fx.chance = 1;
    S.p.hp = 5;
    S.p.inv = 0;
    S.p.hurtT = 9;
    hurtP(S, 50);
    const a = { hp: S.p.hp, max: S.p.hpMax, down: S.p.down, u: S.p.chanceU };
    S.p.inv = 0;
    hurtP(S, 5000);
    return Object.assign(a, { down2: S.p.down, hp2: S.p.hp });
  });
  T('Seconde chance : relevé à mi-vie une seule fois, la 2e fois il tombe', r.hp === r.max / 2 && r.down === 0 && r.u && r.down2 > 0, r);
  await G(() => {
    S.p.down = 0;
    S.p.hp = S.p.hpMax;
    S.p.inv = 0;
    S.fx.chance = 0;
    S.phase = 'day';
  });
  // Masse lourde : +30 % sur la Masse
  i0 = await mise();
  r = await G(() => {
    S.P.masse = { on: 1, dmg: 45, wall: 6, swing: 0.75, reach: 2.3 };
    Object.assign(S.p, { x: 8, z: 5 });
    const i = S.act[S.nAct - 1];
    S.z.x[i] = 9.2;
    const m = () => {
      window.__d.length = 0;
      S.fx.masse = m.v;
      masseHit(S);
      return window.__d[0];
    };
    m.v = 0;
    const a = m();
    m.v = 0.3;
    const b = m();
    return { a, b };
  });
  T('Masse lourde : la Masse +30 % de dégâts', r.a > 0 && Math.abs(r.b / r.a - 1.3) < 0.01, r);
  r = await G(() => {
    S.fx.masse = 0;
    S.city = 100;
    hurtCity(S, 10);
    const a = 100 - S.city;
    S.city = 100;
    S.fx.ville = 0.15;
    hurtCity(S, 10);
    const b = 100 - S.city;
    S.fx.ville = 0;
    return { a, b };
  });
  T('Ville renforcée : un fuyard coûte 15 % de moins', r.a > 0 && Math.abs(r.b / r.a - 0.85) < 1e-6, r);
  // l'onde de choc : tous les 40 / total morts
  r = await G(() => {
    S.fx.onde = 2; // tous les 20 morts
    S.fxOndeN = 0;
    S.ev.length = 0;
    for (let k = 0; k < 20; k++) {
      spawnOne(S);
      killZ(S, S.act[S.nAct - 1], 'p');
    }
    const n = S.ev.filter(e => e.k === 'ondeFx').length;
    S.fx.onde = 0;
    return n;
  });
  T('Onde de choc ×2 : une onde tous les 20 zombies tués', r === 1, r);
  // les spéciaux s'arrêtent à leur limite ; E.raz remet tout à zéro
  r = await G(() => {
    E.raz();
    const n = [E.prendre('multi'), E.prendre('multi'), E.prendre('multi'), E.prendre('multi')];
    return { n, nb: E.nb('multi'), tot: E.total('multi'), pris: E.pris };
  });
  T(
    'Tir multiple : 3 prises au plus (limite), la 4e est refusée',
    r.n.join() === '1,2,3,0' && r.nb === 3 && r.tot === 3 && r.pris === 3,
    r
  );
  r = await G(() => {
    E.raz();
    return { pris: E.pris, build: E.build().length, att: E.enAttente(), fx: S.fx.multi };
  });
  T('E.raz : plus aucun effet ni choix (les totaux des règles repartent avec la partie)', r.pris === 0 && r.build === 0 && r.att === 0, r);

  // ---- la page Partie du menu de la carte, l'écran de fin
  await G(() => {
    __dt.newGame(1);
    startDay(S);
    E.prendre('degats', true);
    E.prendre('degats', true);
    E.prendre('ville', true);
    openMap();
  });
  await W(400);
  await G(() => document.querySelector('#mapOpt [data-onglet=zone]').click());
  await W(200);
  r = await G(() => {
    const e = document.querySelector('#mapOpt .cm-ef');
    return { t: e ? e.textContent : '', rien: /Rien à régler/.test(document.getElementById('mapOpt').textContent) };
  });
  T(
    'page Partie : « Tes effets · 3 pris », une ligne par effet, « jour 1 »',
    /Tes effets · 3 pris/.test(r.t) && /Dégâts ×2/.test(r.t) && /Ville renforcée/.test(r.t) && /jour 1/.test(r.t) && !r.rien,
    r.t
  );
  // chrono en attente quand la carte est ouverte
  r = await G(() => {
    E.proposer(1, '');
    return E.ouvert();
  });
  T('menu de la carte ouvert : pas de nouveau choix', r === false);
  await G(() => ($('mapV').hidden = true));
  await G(() => showEnd(false));
  await W(3500);
  await G(() => FIN.onglet('stats'));
  await W(300);
  r = await G(() => document.getElementById('fin-voile') && document.getElementById('fin-voile').textContent);
  T('écran de fin : « effets pris » et le build', /effets pris/.test(r || '') && /build/i.test(r || ''), (r || '').slice(0, 200));

  // ---- « Repartir plus fort · jour N » : les choix des jours sautés, avant « Lancer le jour »
  await G(() => __dt.newGame(4));
  await W(300);
  r = await G(() => ({
    att: E.enAttente(),
    phase: S.phase,
    titre: (document.querySelector('.ath-choix .ct b') || {}).textContent,
    fi: (document.querySelector('.ath-choix .fi') || {}).textContent
  }));
  T(
    'reprise au jour 4 : 15 choix enchaînés (« 1 / 15 »), avant « Lancer le jour »',
    r.att === 15 && r.phase === 'prep' && r.fi === '1 / 15' && /Rattrapage/.test(r.titre),
    r
  );
  r = await G(() => {
    for (let k = 0; k < 15; k++) E.choisir(0);
    return { pris: E.pris, phase: S.phase, go: !document.getElementById('go').hidden };
  });
  T('… les 15 choix pris, le jour n’est pas lancé, « Lancer le jour » est là', r.pris === 15 && r.phase === 'prep' && r.go, r);

  // ---- le faux coéquipier ramasse une orbe : ton choix s'ouvre avec son pseudo
  await G(() => {
    save.dev = true;
    __dt.newGame(1);
    startDay(S);
    S.orbOff = true;
    FAUX.on = true;
  });
  await W(800);
  await G(() => S.orbes.push({ id: ++S.orbId, x: FAUX.v.x, y: H, z: FAUX.v.z, t: 28 }));
  await W(500);
  r = await G(() => ({ ouvert: E.ouvert(), titre: (document.querySelector('.ath-choix .ct b') || {}).textContent, reste: S.orbes.length }));
  T(
    'faux coéquipier : son ramassage ouvre ton choix avec son pseudo',
    r.ouvert && /^Léa \(faux\) a ramassé un effet · choisis le tien$/.test(r.titre || '') && r.reste === 0,
    r
  );
  await G(() => {
    FAUX.on = false;
    save.dev = false;
    E.raz();
  });

  // ---- le DEV
  r = await G(() => {
    save.dev = true;
    devOpen = true;
    devBuild();
    const bt = [...document.querySelectorAll('#devP button')].map(x => x.textContent);
    save.dev = false;
    devOpen = false;
    return bt.filter(t => /effet/.test(t));
  });
  T('menu DEV : « Ouvrir un choix d’effet » et « Donner 10 effets au hasard »', r.length === 2, r);
  r = await G(() => {
    E.hasard(10);
    return E.pris;
  });
  T('Donner 10 effets au hasard', r === 10, r);

  // ---- le réseau : champs facultatifs
  r = await G(() => {
    const base = { v: 1, p: { n: 'Bob', x: 1, y: 2, z: 3 } };
    const vieux = etatPropre(base),
      neuf = etatPropre({
        v: 1,
        p: { n: 'Bob', x: 1, y: 2, z: 3, fx: 'degats2,multi1,zzz9,x', og: [5, 'a', -3, 7.5, 8] },
        ob: [[5, 1, 2, 20], [0, 1, 2, 3], 'x', [6, 1e9, 2, 70]],
        oe: [[3, 'abc'], [-1, 'x'], 'y'],
        on: 4
      }),
      mauvais = etatPropre({ v: 1, p: { n: 'Bob', fx: 123, og: 'x' }, ob: 'x', oe: 7, on: -2 });
    return {
      vieux: !!vieux && vieux.ob === null && vieux.oe === null && vieux.on === null && vieux.p.og.length === 0,
      neuf: JSON.stringify([neuf.p.fx, neuf.p.og, neuf.ob, neuf.oe, neuf.on]),
      mauvais: !!mauvais && mauvais.ob === null && mauvais.oe === null && mauvais.on === null && mauvais.p.og.length === 0
    };
  });
  T(
    'réseau : un état d’avant (sans effets) passe ; les champs bien formés sont lus, les autres ignorés',
    r.vieux &&
      r.mauvais &&
      r.neuf ===
        JSON.stringify([
          { degats: 2, multi: 1 },
          [5, 8],
          [
            [5, 1, 2, 20],
            [6, 500, 2, 60]
          ],
          [[3, 'abc']],
          4
        ]),
    r
  );
  // l'invité : orbes de l'hôte, rattrapage, annonces
  r = await G(() => {
    E.raz();
    __dt.newGame(1);
    startDay(S);
    MULTI.actif = true;
    MULTI.hote = false;
    S.invite = true;
    S.mVu = true;
    Object.assign(S.p, { x: 8, y: H, z: 5 });
    MULTI.oeVu = undefined;
    MULTI.onHote = 3;
    MULTI.oeHote = [];
    MULTI.obHote = [
      [9, 8.5, 5, 20],
      [10, -15, 5, 20]
    ];
    MULTI.obT = performance.now();
    fxInvite();
    const a = { orbes: S.orbes.length, og: [...MULTI.og.keys()], att: E.enAttente() };
    MULTI.onHote = 4;
    MULTI.oeHote = [[4, 'abc']];
    fxInvite();
    const b = { att: E.enAttente(), titre: (document.querySelector('.ath-choix .ct b') || {}).textContent };
    MULTI.actif = false;
    MULTI.hote = true;
    S.invite = false;
    MULTI.og.clear();
    MULTI.obHote = MULTI.oeHote = MULTI.onHote = null;
    return { a, b };
  });
  T(
    'invité : voit les orbes de l’hôte, annonce la sienne, rattrape 3 choix puis reçoit l’annonce d’un autre',
    r.a.orbes === 2 && r.a.og.join() === '9' && r.a.att === 3 && r.b.att === 4,
    r
  );
  T('aucune erreur dans la page', errs.length === 0, errs.slice(0, 3));
  console.log(ok + ' OK, ' + ko + ' ratés · erreurs ' + errs.length);
  await b.close();
  process.exit(ko || errs.length ? 1 : 0);
})();
