// Les jours d'après, dans la vraie page, avec de vrais doigts : réparer et conduire le rover, le labo, le jour 2, la base gardée sur le téléphone.   node jeux/mars/tests/suite.js   (≈ 20 s)
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  D = path.resolve(__dirname, '../construit');
let bad = 0;
const ok = (n, c, d) => {
  if (!c) bad++;
  console.log((c ? 'ok   ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
};
(async () => {
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }),
    err = [];
  p.on('pageerror', e => err.push(e.message.slice(0, 200)));
  await p.addInitScript(() => (window.__sansDessin = true));
  // une vraie adresse : en file://, Chromium vide le stockage au rechargement
  await p.route('http://mars.test/**', r => {
    const f = path.join(D, new URL(r.request().url()).pathname);
    fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' });
  });
  await p.goto('http://mars.test/test.html');
  const cdp = await p.context().newCDPSession(p),
    J = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    // remplir le sac : { pierre: 20, … }, en plus de ce qu'il porte
    plein = o =>
      J(o => {
        for (const k in o) __mars.SURVIE.range(__mars.S.j.sac, 99, k, o[k]);
      }, o),
    T = (type, ...pts) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: i })) }),
    // un appui au milieu du bouton ; rend ce qui est vraiment sous le doigt
    appuie = async id => {
      const q = await J(id => {
        const e = document.getElementById(id);
        if (!e || !e.offsetWidth) return null;
        const r = e.getBoundingClientRect(),
          c = [r.x + r.width / 2, r.y + r.height / 2],
          s = document.elementFromPoint(c[0], c[1]);
        return { c, libre: s === e || e.contains(s), texte: e.textContent };
      }, id);
      if (!q || !q.libre) return q;
      await T('touchStart', q.c);
      await W(40);
      await T('touchEnd');
      await W(700);
      return q;
    };
  await W(500);
  // le rover
  await J(() => {
    const S = __mars.S;
    S.betes = [];
    Object.assign(S.j, { x: S.rover.x + 2.6, z: S.rover.z + 1 });
  });
  await plein({ lingot: 3, clou: 4, cristal: 2 });
  await W(200);
  const r1 = await appuie('bRover');
  ok(
    '« Réparer » se touche, à côté de la roue',
    r1 && r1.libre && (await J(() => __mars.S.rover.ok && !__mars.SURVIE.combien(__mars.S.j.sac, 'lingot'))),
    r1
  );
  const r2 = await appuie('bRover');
  ok('« Monter » assoit au volant', r2 && /Monter/.test(r2.texte) && (await J(() => __mars.S.j.rover)), r2);
  await J(() => Object.assign(__mars.S.rover, { x: 0, z: 30, cap: Math.PI / 2 }));
  const c0 = await J(() => ({ x: __mars.S.rover.x, z: __mars.S.rover.z, cap: __mars.S.rover.cap }));
  await T('touchStart', [90, 310]);
  await T('touchMove', [90, 262]);
  await W(1100);
  await T('touchMove', [118, 272]);
  await W(500);
  await T('touchEnd');
  const c1 = await J(() => ({ x: __mars.S.rover.x, z: __mars.S.rover.z, cap: __mars.S.rover.cap }));
  ok('le joystick le fait rouler', Math.hypot(c0.x - c1.x, c0.z - c1.z) > 4, [c0, c1]);
  ok('et tourner à droite', c1.cap < c0.cap - 0.1, [c0.cap, c1.cap]);
  await T('touchStart', [770, 364]);
  await W(200);
  await T('touchEnd');
  ok('au volant, on ne tire pas', await J(() => !__mars.ath.visee));
  await appuie('bDescend');
  ok('« Descendre » remet à pied', await J(() => !__mars.S.j.rover));
  // la nuit tenue : on continue
  await plein({ plaque: 9, lingot: 12, clou: 12, cristal: 8, fer: 20, pierre: 40 });
  await J(() => {
    const S = __mars.S;
    __mars.REGLES.pose(S, 'tourelle', -2, 4, 0);
    __mars.REGLES.nuit(S);
    S.carte = true;
    Object.assign(S, { geant: true, vt: __mars.REGLES.B.nuit - 0.3, betes: [] });
  });
  await W(2900);
  await J(() => [...document.querySelectorAll('button')].find(q => /Continuer : jour 2/.test(q.textContent)).click());
  await W(300);
  ok(
    '« Continuer » ouvre le jour 2, la base est restée',
    await J(() => __mars.S.jour === 2 && __mars.S.phase === 'jour' && __mars.S.bats.some(b => b.type === 'tourelle'))
  );
  // le labo
  await J(() => {
    const S = __mars.S;
    S.betes = [];
    Object.assign(S.j, { x: S.labo.porte.x, z: S.labo.porte.z });
  });
  await W(200);
  const l = await appuie('bLabo');
  ok('« Entrer » mène au labo', l && l.libre && (await J(() => __mars.REGLES.dedans(__mars.S.j.x))), l);
  await J(() => Object.assign(__mars.S.j, { x: __mars.S.labo.coeur.x, z: __mars.S.labo.coeur.z + 2.6 }));
  await W(200);
  const k = await appuie('bCoeur');
  ok('« Prendre le cœur » donne le plan du mortier', k && k.libre && (await J(() => __mars.S.plans.mortier)), k);
  await T('touchStart', [68, 60]);
  await W(50);
  await T('touchEnd');
  await W(250);
  ok(
    'la carte s’ouvre sur le plan du labo, au jour 2',
    await J(() => /Jour 2/.test(document.getElementById('mapOpt').textContent))
  );
  await J(() => document.querySelector('#mapOpt [data-a=close]').click());
  await J(() => Object.assign(__mars.S.j, { x: __mars.S.labo.sortie.x, z: 7 }));
  await W(200);
  await appuie('bSort');
  ok('« Sortir » ramène dehors', await J(() => !__mars.REGLES.dedans(__mars.S.j.x)));
  // la page rechargée : le jour 2 est gardé
  await p.reload();
  await W(700);
  ok(
    'le lendemain, le jeu reprend au jour 2 avec la base',
    await J(() => __mars.S.jour === 2 && __mars.S.rover.ok && __mars.S.bats.some(b => b.type === 'tourelle'))
  );
  // recommencer au jour 1 : deux touches
  await T('touchStart', [68, 60]);
  await W(50);
  await T('touchEnd');
  await W(250);
  const clic = t =>
    J(t => {
      const e = [...document.querySelectorAll('#mapOpt button')].find(q => q.textContent.includes(t));
      if (e) e.click();
      return !!e;
    }, t);
  await clic('Partie');
  const a1 = await clic('Recommencer au jour 1');
  ok('une touche demande confirmation', a1 && (await J(() => __mars.S.jour === 2)), a1);
  await W(400);
  await clic('Sûr ?');
  await W(300);
  ok(
    'la deuxième repart au jour 1',
    await J(() => __mars.S.jour === 1 && !__mars.lisJour('normal')),
    await J(() => document.getElementById('mapOpt').textContent.slice(0, 200))
  );
  ok('aucune erreur', !err.length, err.slice(0, 3));
  await b.close();
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est ok');
  process.exit(bad ? 1 : 0);
})();
