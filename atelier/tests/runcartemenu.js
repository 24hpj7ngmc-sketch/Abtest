// V16.1 (1/12, demande de Frédéric) : le menu de la carte du lobby est le menu commun (CARTEMENU), présenté comme avant : trois lignes qui ouvrent
// chacune sa page : Paramètres (Son, Saut auto, Caméra, numéro de version), Lobby (Tout ranger, Village d'exemple), Multi (changer d'île, crew, joueurs ; crew céleste : plus de salon) ; jamais de « Mode dev » ni d'« Outils dev ».
//   usage : ./mktest.sh puis node tests/runcartemenu.js   (SHOT=1 : captures dans shots/)
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0;
  const ctx = await b.newContext(Object.assign({}, devices['iPhone 13 landscape']));
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save'))
      localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"elAll":1,"devOk":true,"dev":true}');
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
  });
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ok = (n, c, d) => {
      if (!c) bad++;
      console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
    };
  const tape = async sel => {
    const r = await G(s => {
      const e = document.querySelector(s);
      if (!e) return null;
      const q = e.getBoundingClientRect();
      return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
    }, sel);
    if (!r) return false;
    await p.touchscreen.tap(r.x, r.y);
    await W(120);
    return true;
  };
  const etat = () =>
    G(() => ({
      vue: (document.querySelector('#mapOpt [data-onglet-ouvert]') || { dataset: {} }).dataset.ongletOuvert,
      lignes: [...document.querySelectorAll('#mapOpt [data-onglet]')].map(b => b.querySelector('span').textContent),
      titre: (document.querySelector('#mapOpt .cm-titre') || {}).textContent,
      a: [...document.querySelectorAll('#mapOpt .cm-corps [data-a]')].map(b => b.dataset.a),
      ver: !!document.getElementById('mapVer'),
      coin: (() => {
        const v = document.getElementById('mapVer');
        if (!v) return false;
        const q = v.getBoundingClientRect();
        return q.right > innerWidth - 70 && q.top < 60 && q.width > 0 && /^V\d+\.\d+/.test(v.textContent);
      })(),
      close: !!document.querySelector('#mapOpt [data-a=close]'),
      txt: document.getElementById('mapOpt').innerText.replace(/\s+/g, ' '),
      dev: /Mode dev|Outils dev/.test(document.getElementById('mapOpt').innerText)
    }));
  await p.goto('file://' + path.resolve('construit/test.html'));
  await W(900);
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  await tape('#mini');
  await W(500);
  let r = await etat();
  ok(
    'la carte s’ouvre sur l’accueil : trois lignes Paramètres, Île, Multi (comme avant ; « Île » s’appelait « Lobby » avant la V17.4), Reprendre, et le numéro de version en haut à droite',
    r.vue === 'accueil' && r.lignes.join() === 'Paramètres,Île,Multi' && r.close && r.coin,
    r
  );
  ok(
    'la ligne Multi dit qui est sur l’île (crew céleste : plus de mot de salon)',
    /Multi seul sur l’île|Multi indisponible ici/.test(r.txt),
    r.txt
  );
  ok('mode dev débloqué : ni « Mode dev » ni « Outils dev » dans le menu', !r.dev, r.txt);
  ok('le bouton DEV sous la mini-carte est là', await G(() => !document.getElementById('bDev').hidden));
  if (process.env.SHOT) await p.screenshot({ path: 'shots/carte-accueil.png' });
  await tape('#mapOpt [data-onglet=param]');
  const gl1 = await G(() => ({
    entre: document.querySelectorAll('#mapOpt .cm-entre').length,
    retours: document.querySelectorAll('#mapOpt [data-a=retour]').length
  }));
  ok(
    'glissement : la page Paramètres arrive par la droite (classe cm-entre), son contenu est déjà dans le DOM, un seul « ‹ Retour »',
    gl1.entre > 0 && gl1.retours === 1,
    gl1
  );
  r = await etat();
  ok(
    'Paramètres : « ‹ Retour », Son, Musique (île vivante), Saut auto, Caméra, Pastilles, Y aller (absence) ; le numéro de version reste en haut à droite',
    r.vue === 'param' &&
      r.titre === 'Paramètres' &&
      r.a.join() === 'snd,mus,aj,cam,past,ya' &&
      r.coin &&
      /‹ Retour/.test(r.txt),
    r
  );
  if (process.env.SHOT) await p.screenshot({ path: 'shots/carte-parametres.png' });
  // les réglages généraux
  const s0 = await G(() => ({ snd: __g().save.snd, aj: __g().save.aj, cam: __g().save.cam }));
  await tape('#mapOpt [data-a=snd]');
  await tape('#mapOpt [data-a=aj]');
  await tape('#mapOpt [data-a=cam]');
  r = await etat();
  const s1 = await G(() => ({ snd: __g().save.snd, aj: __g().save.aj, cam: __g().save.cam }));
  ok('Son coupé, Saut auto non, Caméra rapide', s1.snd === false && s1.aj === false && s1.cam === 1.35, { s0, s1 });
  ok(
    'les valeurs affichées suivent, on reste sur la page',
    r.vue === 'param' && /Son coupé/.test(r.txt) && /Saut auto non/.test(r.txt) && /Caméra rapide/.test(r.txt),
    r.txt
  );
  const sv = await G(() => JSON.parse(localStorage.getItem('ile5-save')));
  ok('gardés dans la sauvegarde', sv.snd === false && sv.aj === false && sv.cam === 1.35, {
    snd: sv.snd,
    aj: sv.aj,
    cam: sv.cam
  });
  const tourne = await G(() => {
    const g = __g(),
      y0 = g.LB.yaw;
    g.lobTurn(100, 0);
    const d = y0 - g.LB.yaw;
    g.LB.yaw = y0;
    return d;
  });
  ok('la caméra tourne 1,35 fois plus vite', Math.abs(tourne - 0.55 * 1.35) < 1e-6, tourne);
  const opts = await G(() => {
    const g = __g(),
      o = g.ileOpts('feu');
    return { cam: o.reglages.cam, snd: o.reglages.snd, aj: o.sautAuto };
  });
  ok('L’Île reçoit la caméra avec les réglages', opts.cam === 1.35 && opts.snd === false && opts.aj === false, opts);
  for (const k of ['cam', 'cam', 'cam']) await tape('#mapOpt [data-a=' + k + ']');
  ok(
    'Caméra : lente → normale → rapide → très rapide → lente…',
    (await G(() => __g().save.cam)) === 1,
    await G(() => __g().save.cam)
  );
  await tape('#mapOpt [data-a=snd]');
  await tape('#mapOpt [data-a=aj]');
  // le portrait (téléphone tenu droit) : la page tient dans la colonne
  const tient = await G(() => {
    const o = document.getElementById('mapOpt');
    return { h: o.scrollHeight <= o.clientHeight + 1, sur: o.scrollHeight - o.clientHeight };
  });
  ok('rien à faire défiler sur la page Paramètres (avec la ligne « Y aller »)', tient.h, tient);
  await tape('#mapOpt [data-a=retour]');
  const gl2 = await G(() => ({
    sort: document.querySelectorAll('#mapOpt .cm-sort').length,
    lignes: document.querySelectorAll('#mapOpt [data-onglet]').length,
    ids: document.querySelectorAll('#mapOpt .cm-sort [data-a], #mapOpt .cm-sort [data-onglet]').length
  }));
  await W(450);
  const gl3 = await G(() => ({
    sort: document.querySelectorAll('#mapOpt .cm-sort').length,
    lignes: document.querySelectorAll('#mapOpt [data-onglet]').length
  }));
  ok(
    'glissement : au retour, l’ancienne page repart à droite (cm-sort, sans attributs de test), puis disparaît ; l’accueil n’est jamais en double',
    gl2.sort === 1 && gl2.ids === 0 && gl2.lignes === 3 && gl3.sort === 0 && gl3.lignes === 3,
    [gl2, gl3]
  );
  r = await etat();
  ok('« ‹ Retour » ramène à l’accueil', r.vue === 'accueil', r.vue);
  // la page Lobby
  await tape('#mapOpt [data-onglet=zone]');
  r = await etat();
  ok(
    'page Île : Tout ranger, Village d’exemple',
    r.vue === 'zone' && r.titre === 'Île' && r.a.join() === '!clear,!demo' && r.coin,
    r
  );
  if (process.env.SHOT) await p.screenshot({ path: 'shots/carte-lobby.png' });
  await tape('#mapOpt [data-a="!clear"]');
  r = await etat();
  ok('Tout ranger demande confirmation', /Confirmer : tout ranger/.test(r.txt), r.txt);
  await tape('#mapOpt [data-a=retour]');
  ok('revenir à l’accueil annule la confirmation', (await G(() => __g().LB.arm)) === '');
  await tape('#mapOpt [data-onglet=multi]');
  r = await etat();
  ok(
    'page Multi : changer d’île (le sélecteur), le crew (V16.4) et moi dans la liste des joueurs ; plus de salon',
    r.vue === 'multi' && r.a.join() === 'ile,crew' && /\(toi\)/.test(r.txt),
    r
  );
  if (process.env.SHOT) await p.screenshot({ path: 'shots/carte-multi.png' });
  // Reprendre depuis une page puis rouvrir : de nouveau l'accueil
  await tape('#mapOpt [data-a=close]');
  ok('Reprendre (en haut de la page) ferme la carte', await G(() => document.getElementById('mapV').hidden));
  await tape('#mini');
  await W(400);
  r = await etat();
  ok('rouverte : de nouveau l’accueil', r.vue === 'accueil', r.vue);
  await tape('#mapOpt [data-a=close]');
  ok('Reprendre de l’accueil ferme la carte', await G(() => document.getElementById('mapV').hidden));
  ok('aucune erreur de page', !errs.length, errs);
  console.log(bad ? bad + ' RATÉ(S)' : 'runcartemenu : 0 raté');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
