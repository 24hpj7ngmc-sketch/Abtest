// (V26.2) Une île d'essai NEUVE à deux, du début au niveau 2 : le chef crée l'île, un pote la rejoint ; ils font le chapitre 1 ensemble. Ce que fait le pote doit compter chez le chef,
// et rien de ce qu'il paie ne doit se perdre. Deux joueurs simulés et un faux serveur (ce que l'un écrit arrive chez l'autre en JSON).
//   ./mktest.sh puis node tests/rundeux.js   (≈ 15 s)
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..');
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d).slice(0, 700) : ''));
};
(async () => {
  const page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test.html'), 'utf8'),
    b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }),
    errs = [];
  const joueur = async (init, uid) => {
    const p = await (
      await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
    ).newPage();
    p.on('pageerror', e => errs.push(uid + ' ' + e.message.slice(0, 200)));
    p.on(
      'console',
      m =>
        m.type() === 'error' &&
        !/net::ERR|Failed to load|GLB packs/.test(m.text()) &&
        errs.push(uid + ' ' + m.text().slice(0, 200))
    );
    await p.route('http://jv.test/**', r =>
      new URL(r.request().url()).pathname === '/jeu.html'
        ? r.fulfill({ status: 200, contentType: 'text/html', body: page })
        : r.fulfill({ status: 404, body: '' })
    );
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    await p.addInitScript(init => {
      if (!localStorage.getItem('ile5-nom'))
        for (const [k, v] of Object.entries(init))
          localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      for (const k of ['__nosel', '__nohv', '__noabs', '__nobebes', '__nodragon', '__novisiteur']) window[k] = true;
      window.__nuage = false;
    }, init);
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 30000 });
    await p.evaluate(uid => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      const N = __g().NUAGE,
        pose = (k, v) => Object.defineProperty(N, k, { value: v, configurable: true, writable: true });
      window.W = [];
      pose('actif', true);
      pose('uid', uid);
      pose('etat', 'ok');
      pose('ecrire', (c, v) => (W.push([c, JSON.parse(JSON.stringify(v))]), Promise.resolve()));
    }, uid);
    return p;
  };
  const V = { shards: 300, lv: {} };
  const [chef, pote] = await Promise.all([
    joueur(
      {
        'ile5-nom': 'Chef',
        'ile5-save': V,
        'ile5-essais': [{ id: 'e1', sorte: 'mien', depart: 'neuve', code: 'NEUVE1', nom: 'Essai', cree: 1 }],
        'ile5-actif': 'e1',
        'ile5-slot/vraie/ile5-save': V
      },
      'c'
    ),
    joueur(
      {
        'ile5-nom': 'Bob',
        'ile5-save': V,
        'ile5-essais': [{ id: 'p1', sorte: 'pote', code: 'NEUVE1', role: 'membre', nom: 'Essai', cree: 1 }],
        'ile5-actif': 'p1',
        'ile5-slot/vraie/ile5-save': V
      },
      'bob'
    )
  ]);
  const D = {
    chef: 'c',
    essai: 1,
    celeste: 1,
    nom: 'Essai',
    membres: { c: { nom: 'Chef', role: 'chef' }, bob: { nom: 'Bob', role: 'membre' } },
    six: {}
  };
  // le faux serveur : range ce que chacun a écrit sous six/, puis le rend aux deux
  const tour = async () => {
    for (const p of [pote, chef]) {
      const W = await p.evaluate(() => window.W.splice(0));
      for (const [c, v] of W) {
        const a = (c.split('/six/')[1] || '').split('/');
        if (!a[0]) continue;
        if (a.length === 1) D.six[a[0]] = v;
        else (D.six[a[0]] = D.six[a[0]] || {})[a[1]] = v;
      }
    }
    const paq = await chef.evaluate(v => {
      const g = __g(),
        D = JSON.parse(v);
      g.save.monCrew = 'NEUVE1';
      g.CREW.home = true;
      g.CREW.code = 'NEUVE1';
      g.CREW.membres = D.membres;
      g.l7Recu(D); // les gestes du pote
      D.ile = g.islPack();
      D.six = Object.assign(D.six, { sol: g.solPack(), ile: g.l7IlePack() });
      return JSON.stringify(D);
    }, JSON.stringify(D));
    D.six = JSON.parse(paq).six;
    await pote.evaluate(v => {
      const g = __g();
      g.CREW.code = 'NEUVE1';
      g.crewRecu('NEUVE1', JSON.parse(v));
    }, paq);
  };
  const etat = p =>
    p.evaluate(() => {
      const g = __g(),
        C = g.qtChapPorteur(),
        E = C && g.qtEtape(C);
      return {
        ch: C ? C.ch : 0,
        e: C ? C.e : -1,
        n: C ? C.n || 0 : 0,
        t: E ? E.t : '',
        evo: g.save.evo,
        vie: g.vieIci(),
        or: g.save.gold || 0,
        fini: Object.keys(g.qtS().ch.fini).join()
      };
    });
  await chef.waitForTimeout(1200);
  await chef.evaluate(() => {
    __g().QQ.t = 0;
    __g().qtTick(performance.now());
  });
  await tour();
  let c = await etat(chef),
    p = await etat(pote);
  ok(
    'île neuve : le chapitre 1 est là chez les deux',
    c.ch === 1 && c.t === 'acteur' && p.ch === 1 && p.t === 'acteur' && p.vie,
    [c, p]
  );
  const h = await Promise.all(
    [chef, pote].map(q =>
      q.evaluate(() => [
        Array.from(__g().HTT),
        __g().ILG,
        __g().packsVoulu(),
        __g()
          .save.vil.map(B => B.t)
          .join()
      ])
    )
  );
  ok(
    'le même sol, les mêmes bâtiments et le même décor',
    h[0][0].every((v, i) => Math.abs(v - h[1][0][i]) < 0.13) &&
      h[0][1] === h[1][1] &&
      h[0][2] === h[1][2] &&
      h[0][3] === h[1][3],
    [h[0].slice(1), h[1].slice(1)]
  );
  // le pote parle au gardien
  await pote.evaluate(() => __g().qtChapParler('gardien'));
  await tour();
  c = await etat(chef);
  p = await etat(pote);
  ok('le pote parle au gardien : l’histoire avance chez les deux', c.t === 'trouver' && p.t === 'trouver', [c, p]);
  // le chef voit les braises, le pote en ramasse deux, le chef la dernière
  await chef.evaluate(() => __g().qtChapPts(__g().qtChapPorteur(), __g().qtEtape(__g().qtChapPorteur())));
  await tour();
  const ramasse = (q, L) =>
    q.evaluate(L => {
      const g = __g(),
        C = g.qtChapPorteur(),
        E = g.qtEtape(C),
        P = g.qtChapPts(C, E);
      for (const i of L) {
        g.LB.x = P[i][0];
        g.LB.z = P[i][1];
        g.QQ.t = 0;
        g.qtTick(performance.now());
      }
    }, L);
  await ramasse(pote, [0, 1]);
  await tour();
  c = await etat(chef);
  ok('deux braises trouvées par le pote comptent chez le chef', c.t === 'trouver' && c.n === 2, c);
  await ramasse(chef, [2]);
  await tour();
  c = await etat(chef);
  p = await etat(pote);
  ok('le chef trouve la dernière : l’étape suivante chez les deux', c.t === 'contribuer' && p.t === 'contribuer', [
    c,
    p
  ]);
  // le pote verse tout : rien ne se perd
  await pote.evaluate(() => {
    const g = __g();
    g.save.gold = 1000;
    g.matGagner({ mb: 100 });
    g.qtChapVerser();
  });
  await tour();
  c = await etat(chef);
  p = await etat(pote);
  ok('le pote verse : le brasero est payé chez le chef', c.t === 'agir' && p.or < 1000, [c, p]);
  await pote.evaluate(() => __g().qtChapAgir('brasero'));
  await tour();
  c = await etat(chef);
  p = await etat(pote);
  ok('le pote rallume la flamme : chapitre 1 fini chez les deux', c.fini === '1' && p.fini === '1', [c, p]);
  const hall = await chef.evaluate(() => {
    const g = __g(),
      H = g.qtBat('hall'),
      u = g.upEtat(H);
    return {
      cond: u.cond && u.cond.ok,
      why: u.why,
      or: g.save.gold,
      az: g.save.az,
      mb: g.save.mb,
      u: { px: u.px, prix: u.prix, cost: u.cost }
    };
  });
  ok('le Hall peut grandir (reste à payer)', hall.cond, hall);
  ok('aucune erreur', !errs.length, errs.slice(0, 4));
  console.log(rate + ' raté(s)');
  await b.close();
  process.exit(rate ? 1 : 0);
})();
