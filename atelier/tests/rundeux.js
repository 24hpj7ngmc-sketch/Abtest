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
  // (V26.4) les chapitres 2 à 5, sur la même île neuve (sans Port, ni Forge, ni Colisée) : le pote fait chaque sorte d'étape, le chef aussi
  const monte = async n => {
    await chef.evaluate(n => {
      const g = __g();
      g.save.evo = n;
      g.qtChapPorteur();
    }, n);
    await tour();
  };
  const dragons = (q, n) =>
    q.evaluate(n => {
      for (let i = 0; i < n; i++) __g().qtFait('dragon');
    }, n);
  // les points se tirent chez le chef, le pote les reçoit
  const seme = async () => {
    await chef.evaluate(() => __g().qtChapPts(__g().qtChapPorteur(), __g().qtEtape(__g().qtChapPorteur())));
    await tour();
  };
  const verse = async (q, nom) => {
    const avant = await q.evaluate(() => {
      const g = __g();
      g.save.gold = 5000;
      g.matGagner({ mb: 900, az: 900 });
      const o = g.save.gold;
      g.qtChapVerser();
      return o - g.save.gold;
    });
    await tour();
    c = await etat(chef);
    p = await etat(pote);
    ok(nom, avant > 0 && c.t !== 'contribuer' && p.t === c.t, [avant, c.t, p.t]);
  };
  const pareil = async (nom, f) => {
    await tour();
    c = await etat(chef);
    p = await etat(pote);
    ok(nom, f(c) && c.ch === p.ch && c.e === p.e && c.n === p.n, [c, p]);
  };
  // chapitre 2
  await monte(2);
  await pareil('chapitre 2 chez les deux', c => c.ch === 2 && c.t === 'dragons');
  await dragons(pote, 3);
  await pareil('trois dragons du pote comptent', c => c.n === 3);
  await dragons(chef, 2);
  await pareil('les deux derniers du chef', c => c.t === 'trouver');
  await seme();
  await ramasse(pote, [0, 1]);
  await pareil('deux écailles du pote, l’une après l’autre', c => c.n === 2);
  await ramasse(chef, [2]);
  await tour();
  await ramasse(pote, [3]);
  await pareil('la piste est finie', c => c.t === 'contribuer');
  await verse(pote, 'chapitre 2 : le pote paie le baume');
  await pote.evaluate(() => __g().qtChapAgir('mere'));
  await pareil('chapitre 2 fini', c => c.fini === '1,2');
  // chapitre 3 : pas de Port ici
  await monte(3);
  await pareil('chapitre 3 commence sans Port', c => c.ch === 3 && c.t === 'acteur');
  await pote.evaluate(() => __g().qtChapParler('zephyr'));
  await tour();
  await seme();
  await ramasse(pote, [0, 2, 4]);
  await pareil('trois planches du pote', c => c.t === 'trouver' && c.n === 3);
  await ramasse(chef, [1, 3]);
  await tour();
  await verse(pote, 'chapitre 3 : le pote paie la coque');
  await pote.evaluate(() => __g().qtChapAgir('voile'));
  await pareil('chapitre 3 fini', c => c.fini === '1,2,3');
  // chapitre 4 : pas de Forge
  await monte(4);
  await pareil('chapitre 4 commence sans Forge', c => c.ch === 4 && c.t === 'acteur');
  await pote.evaluate(() => __g().qtChapParler('braise'));
  await tour();
  await seme();
  await ramasse(pote, [0, 2]);
  await ramasse(chef, [1]);
  await tour();
  await verse(chef, 'chapitre 4 : le chef paie le foyer');
  await pote.evaluate(() => __g().qtChapAgir('enclume'));
  await pareil('chapitre 4 fini', c => c.fini === '1,2,3,4');
  // chapitre 5 : ni bateau ni Colisée
  await monte(5);
  await pareil('chapitre 5 chez les deux', c => c.ch === 5 && c.t === 'contribuer');
  await verse(pote, 'chapitre 5 : le pote arme le crew');
  await dragons(pote, 5);
  await tour();
  await dragons(chef, 3);
  await pareil('l’escorte est abattue : le gardien', c => c.t === 'boss');
  const boss = await pote.evaluate(() => {
    const g = __g(),
      d = g.lcDebut('histoire');
    g.LC.vie = 0;
    g.lcPhase();
    g.lcFin(true);
    return [d, g.lcPourquoi('histoire')];
  });
  await pareil('le pote bat le gardien', c => c.t === 'agir');
  await chef.evaluate(() => __g().qtChapAgir('colisee'));
  await pareil('chapitre 5 fini chez les deux', c => c.fini === '1,2,3,4,5');
  const fin = await chef.evaluate(() => __g().qtHallCond(5, null));
  ok('le Hall peut passer au niveau 6', boss[0] && fin && fin.ok, [boss, fin]);
  ok('aucune erreur', !errs.length, errs.slice(0, 4));
  console.log(rate + ' raté(s)');
  await b.close();
  process.exit(rate ? 1 : 0);
})();
