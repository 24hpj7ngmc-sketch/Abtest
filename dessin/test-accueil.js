// Test (25/12) : l'Accueil avec Dis ton idée, la carte de l'île et le Carnet d'idées, sur un iPhone 13 simulé (≈ 25 s).
// PARTIE=carte et PARTIE=carnet : les deux moitiés, à lancer en même temps ; CAPTURES=<dossier> : des captures.
const { chromium, devices } = require('playwright');
const { serveur } = require('./test-outils.js');
const CAP = process.env.CAPTURES,
  PARTIE = process.env.PARTIE || '';
let rates = 0;
(async () => {
  const srv = await serveur(__dirname),
    base = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const x = await b.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined });
  // le partage du téléphone et son écoute, simulés
  await x.addInitScript(() => {
    window.PARTAGE = [];
    navigator.share = async d => void window.PARTAGE.push({ text: d.text, n: (d.files || []).length });
    navigator.canShare = () => true;
    window.SpeechRecognition = class {
      start() {
        if (window.SOURD) return setTimeout(() => this.onerror({ error: 'service-not-allowed' }), 50);
        setTimeout(() => this.onresult({ results: [[{ transcript: 'un pont en os de dragon' }]] }), 100);
      }
      stop() {}
    };
  });
  x.setDefaultTimeout(8000);
  const p = await x.newPage(),
    E = [];
  p.on('pageerror', e => E.push(e.message));
  const O = (n, ok, d) => (ok || rates++, console.log(ok ? 'OK' : 'RATÉ', n, ok ? '' : JSON.stringify(d)));
  const w = t => p.waitForTimeout(t),
    ev = (f, a) => p.evaluate(f, a),
    S = n => (CAP ? p.screenshot({ path: CAP + '/' + n + '.png' }) : null);
  const cdp = await x.newCDPSession(p);
  const touche = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const glisse = async (de, a) => {
    await touche('touchStart', ...de);
    for (let i = 1; i <= 8; i++) {
      await touche('touchMove', ...de.map((q, k) => [q[0] + ((a[k][0] - q[0]) * i) / 8, q[1] + ((a[k][1] - q[1]) * i) / 8]));
      await w(16);
    }
    await touche('touchEnd');
    await w(150);
  };
  await p.goto(base + 'index.html');
  await p.waitForSelector('#acarte.prete', { timeout: 45000 });
  await w(300);
  const vue = () => ev(() => (({ az, el, d, x, z, plein }) => ({ az, el, d, x, z, plein }))(VIS.carte.CIL));
  O('plus de recherche, tout dans l’ordre', await ev(() => {
    const y = s => document.querySelector(s).getBoundingClientRect().top;
    return !document.querySelector('#arecherche') && y('#aidee') < y('#acarte') && y('#acarte') < y('#acarnet') && y('#acarnet') < y('#aavancees');
  }));
  O('rien ne dépasse en largeur', await ev(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#acorps').scrollWidth <= innerWidth));
  await S('accueil');
  if (PARTIE !== 'carnet') {
    O('13 bâtiments posés', await ev(() => VIS.carte.CIL.bats.filter(b => b.R > 5).length === 13), await ev(() => VIS.erreurs));
    const r = await ev(() => {
      const q = document.querySelector('#acarte').getBoundingClientRect();
      return [q.left, q.top, q.width, q.height];
    });
    const v0 = await vue();
    await glisse([[r[0] + 100, r[1] + 100]], [[r[0] + 200, r[1] + 104]]);
    const v1 = await vue();
    O('un doigt de côté tourne l’île, sans changer d’onglet', Math.abs(v1.az - v0.az) > 20 && (await ev(() => !document.body.classList.contains('studio') && !document.querySelector('#acorps').hidden)), v1);
    await glisse([[r[0] + 150, r[1] + 100], [r[0] + 190, r[1] + 100]], [[r[0] + 80, r[1] + 100], [r[0] + 260, r[1] + 100]]);
    const v2 = await vue();
    O('deux doigts zooment', v2.d < v1.d * 0.6, v2);
    await glisse([[r[0] + 150, r[1] + 150]], [[r[0] + 150, r[1] - 60]]);
    O('un doigt vers le haut fait défiler l’accueil', (await ev(() => document.querySelector('#acorps').scrollTop)) > 40);
    await ev(v => {
      document.querySelector('#acorps').scrollTop = 0;
      Object.assign(VIS.carte.CIL, v);
    }, v0);
    await p.locator('#aplein').tap();
    await w(400);
    O('plein écran', await ev(() => VIS.carte.CIL.plein && document.querySelector('#acarte').clientHeight === innerHeight));
    await S('plein');
    const e0 = (await vue()).el;
    await glisse([[200, 300]], [[200, 400]]);
    O('en plein écran, un doigt vers le bas penche la vue', (await vue()).el > e0 + 10);
    const h = await ev(() => {
      const c = VIS.carte.CIL,
        b = c.bats.find(b => b.m === 'vil.hall');
      return VIS.carte.ecran(b.x, b.y + b.H * 0.4, b.z);
    });
    await p.touchscreen.tap(h[0], h[1]);
    await w(300);
    O('toucher le Hall ouvre sa feuille', (await p.locator('#mmtitre').textContent()) === 'Hall des héros' && (await p.locator('.idvoir').isVisible()), [h, await vue(), await ev(h => [document.elementFromPoint(h[0], h[1]).className, (VIS.carte.viser(h[0], h[1]) || {}).sol, ((VIS.carte.viser(h[0], h[1]) || {}).bat || {}).n], h)]);
    await S('hall');
    await p.locator('#mmferme').tap();
    // un coin vide : le tag s'y pose, puis ouvre une idée avec sa place
    const vide = await ev(() => {
      for (let y = 200; y < innerHeight - 100; y += 12) for (let x = 60; x < innerWidth - 60; x += 12) {
        const q = VIS.carte.viser(x, y);
        if (q && q.sol && document.elementFromPoint(x, y).tagName === 'CANVAS') return [x, y, q.sol];
      }
    });
    await p.touchscreen.tap(vide[0], vide[1]);
    await w(200);
    O('toucher un coin vide y pose « Construire ici »', await ev(s => Math.hypot(VIS.carte.CIL.ici.x - s[0], VIS.carte.CIL.ici.z - s[2]) < 3, vide[2]));
    await p.locator('.ilici').tap();
    await w(400);
    O('« Construire ici » ouvre l’idée avec sa place', /m .* de : .*\(x /.test(await p.locator('.idlieu').textContent()));
    await S('construire');
    await p.locator('#mmferme').tap();
    await p.locator('.ilferme').tap();
    await w(300);
    O('quitter le plein écran remet la carte à sa place', await ev(() => !VIS.carte.CIL.plein && !!document.querySelector('.acol #acarte')));
    // « Voir en 3D »
    await ev(v => Object.assign(VIS.carte.CIL, v), v0);
    const t = await ev(() => {
      const c = VIS.carte.CIL,
        b = c.bats.find(b => b.m === 'vil.hall'),
        q = VIS.carte.ecran(b.x, b.y + b.H * 0.4, b.z),
        r = document.querySelector('#acarte').getBoundingClientRect();
      return [q[0] + r.left, q[1] + r.top];
    });
    await p.touchscreen.tap(t[0], t[1]);
    await w(300);
    if (await p.locator('.idvoir').isVisible()) await p.locator('.idvoir').tap();
    await w(1500);
    O('« Voir en 3D » montre le bâtiment', /vil\.hall/.test(decodeURIComponent(p.url())) && (await ev(() => document.querySelector('#accueil').hidden)), p.url());
  }
  if (PARTIE !== 'carte') {
    await ev(() => document.querySelector('#aaccueil').click());
    await w(300);
    await p.locator('#aidee').tap();
    await w(500);
    O('le micro : ce qui est dit s’écrit', (await p.locator('#idtexte').inputValue()) === 'un pont en os de dragon');
    await S('idee');
    await p.locator('#idgarder').tap();
    await w(200);
    O('garder au carnet', /un pont en os/.test(await p.locator('#acarnet').textContent()) && (await ev(() => JSON.parse(localStorage.getItem('atelier.carnet')).length === 1)));
    await p.locator('.alancer').first().tap();
    await w(300);
    const m = await ev(() => window.PARTAGE[0]);
    O('Lancer envoie le message', m && /un pont en os de dragon/.test(m.text) && /nouvelle création/.test(m.text), m);
    O('l’idée est marquée envoyée', /Envoyée/.test(await p.locator('#acarnet').textContent()));
    // le micro refusé : le clavier
    await ev(() => (window.SOURD = true));
    await p.locator('#aajouter').tap();
    await p.locator('.idmicro').tap();
    await w(300);
    O('micro refusé : on passe au clavier', /clavier/.test(await p.locator('.idmicro').textContent()) && (await ev(() => document.activeElement.id === 'idtexte')));
    // Retoucher un modèle, une photo jointe, et le texte gardé en fermant
    await p.locator('#mmcorps .idmodes button').nth(1).tap();
    await p.locator('.idcible').selectOption('vil.taverne');
    await p.locator('#idtexte').fill('le toit en or');
    await p.locator('#mmcorps input[type=file]').setInputFiles(__dirname + '/icon-512.png');
    await p.waitForSelector('.idphoto:not([hidden])');
    await p.locator('#idenvoyer').tap();
    await w(500);
    const m2 = await ev(() => window.PARTAGE[1]);
    O('Retoucher : le modèle et la photo partent', m2 && /Taverne \(vil\.taverne\)/.test(m2.text) && m2.n === 1, m2);
    await p.locator('#aajouter').tap();
    await p.locator('#idtexte').fill('une troisième');
    await p.locator('#mmferme').tap();
    await w(200);
    O('fermer garde le texte', await ev(() => VIS.carnet.CARNET.L.length === 3));
    await S('carnet');
    await p.reload();
    await p.waitForSelector('#acarnet');
    O('le carnet survit au rechargement', (await p.locator('.aligidee').count()) === 3);
    await p.locator('.aligidee .arow').first().tap();
    await p.locator('.idjeter').tap();
    await w(200);
    O('supprimer une idée', (await p.locator('.aligidee').count()) === 2);
  }
  O('aucune erreur', !E.length && !(await ev(() => VIS.erreurs.length)), [E, await ev(() => VIS.erreurs)]);
  console.log(rates ? rates + ' RATÉ(S)' : 'Accueil ' + PARTIE + ' : tout est bon');
  await b.close();
  srv.close();
  process.exit(rates ? 1 : 0);
})();
