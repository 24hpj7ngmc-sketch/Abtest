// (le livre, lot 1 « la vie du village », lobby/vie-*.js) ≈ 1 min : ./mktest.sh puis node tests/runvie.js
// Le moteur d'aperçu des tests (pas de nouveau rendu : ni jour ni nuit). 1) une vraie île : rien ne change ; 2) l'île d'essai : noms, fiches, envies, humeur, fête, coups.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..');
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d) : ''));
};
(async () => {
  const page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const mk = async (essai, plus) => {
    const ctx = await b.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true
      }),
      p = await ctx.newPage(),
      errs = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/favicon|net::ERR|Failed to load resource/.test(m.text()))
        errs.push(m.text().slice(0, 300));
    });
    await p.route('http://jv.test/**', r => {
      const u = new URL(r.request().url()).pathname;
      if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
      r.fulfill({ status: 404, body: '' });
    });
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    const S = Object.assign({ shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true }, plus || {});
    await p.addInitScript(
      ([init]) => {
        if (!localStorage.getItem('ile5-nom')) {
          localStorage.setItem('ile5-nom', 'Fred');
          for (const [k, v] of Object.entries(init))
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
        window.__nuage = false;
        window.__nosel = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = true;
        window.__nopacks = true;
      },
      [
        essai
          ? {
              'ile5-save': S,
              'ile5-essais': [
                { id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1 · au maximum', cree: Date.now() }
              ],
              'ile5-actif': 'e1',
              'ile5-slot/vraie/ile5-save': S,
              'ile5-apres': { max: 1 }
            }
          : { 'ile5-save': S }
      ]
    );
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    const img = async n => {
      const f0 = await p.evaluate(() => window.__lframes || 0);
      await p.waitForFunction(([f0, n]) => (window.__lframes || 0) > f0 + n, [f0, n], { timeout: 120000 });
    };
    return { p, errs, img };
  };
  const SEUL = process.env.SEUL || '';
  // ---- 1. une vraie île : rien du lot 1
  if (!SEUL || SEUL === 'vraie') {
    const { p, errs, img } = await mk(false);
    await img(5);
    const r = await p.evaluate(() => {
      const g = __g();
      g.ldevDraw();
      return {
        on: g.vieOn(),
        dev:
          ((g.save.devOng = 'av'), g.ldevDraw(), !!document.querySelector('#lDevP [data-a^="vie:"]:not([disabled])')),
        noms: g.PAY.pnj.filter(N => N.P).length,
        vie: g.save.vie === undefined,
        hab: g.metHab(),
        prod: g.vieProd(),
        prix: g.viePrixK(),
        visage: !!document.querySelector('.vie-visage')
      };
    });
    ok(
      'vraie île : pas de vie du village, pas de bouton DEV, pas de visage',
      !r.on && !r.dev && !r.noms && r.vie && r.prod === 1 && r.prix === 1 && !r.visage,
      r
    );
    ok('vraie île : aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  // ---- 2. l'île d'essai
  if (!SEUL || SEUL === 'essai') {
    const { p, errs, img } = await mk(true);
    await img(8);
    // 1.1 les noms
    const n = await p.evaluate(() => {
      const g = __g(),
        L = g.PAY.pnj.filter(N => !N.an),
        noms = L.map(N => N.P && N.P.n);
      g.ldevDraw();
      return {
        on: g.vieOn(),
        nb: L.length,
        nommes: noms.filter(Boolean).length,
        uniques: new Set(noms).size,
        tenues: L.every(N => N.P && N.vv === N.P.t),
        gouts: L.every(N => N.P && g.VIE_T.plats[N.P.g[0]] && g.CAT[N.P.g[1]] && g.VIE_T.fetes[N.P.g[2]]),
        dev:
          ((g.save.devOng = 'av'), g.ldevDraw(), !!document.querySelector('#lDevP [data-a^="vie:"]:not([disabled])')),
        cle: Object.keys(g.save).filter(k => k === 'vie').length
      };
    });
    ok(
      'île d’essai : chaque villageois a un nom à lui, sa tenue, ses goûts',
      n.on && n.nb >= 8 && n.nommes === n.nb && n.uniques === n.nb && n.tenues && n.gouts && n.dev,
      n
    );
    // les noms restent : la Mairie change un poste, un rechargement
    const m = await p.evaluate(() => {
      const g = __g(),
        av = Object.fromEntries(g.PAY.pnj.filter(N => N.P).map(N => [N.P.id, N.P.n + '/' + N.P.j]));
      g.metChanger('mineur', -1);
      g.pnjMake();
      const ap = Object.fromEntries(g.PAY.pnj.filter(N => N.P).map(N => [N.P.id, N.P.n + '/' + N.P.j]));
      let chg = 0,
        nom = 0;
      for (const k in av) {
        if (!ap[k] || ap[k].split('/')[0] !== av[k].split('/')[0]) nom++;
        else if (ap[k] !== av[k]) chg++;
      }
      g.persist();
      return { chg, nom, n: Object.keys(ap).length, sauve: JSON.parse(localStorage.getItem('ile5-save')).vie ? 1 : 0 };
    });
    ok(
      'un poste de moins à la Mairie : une seule personne change de métier, personne ne change de nom',
      m.chg === 1 && m.nom === 0 && m.sauve === 1,
      m
    );
    await p.reload();
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
    await img(5);
    const r2 = await p.evaluate(() => {
      const g = __g();
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      return { n: g.PAY.pnj.filter(N => N.P).length, gens: g.vieGens().length, ess: !!window.ESSAI.essai() };
    });
    ok('après un rechargement : les mêmes personnes', r2.ess && r2.n === m.n && r2.gens === m.n, r2);
    if (process.env.DBG) {
      // débogage : DBG='expression' node tests/runvie.js (lue dans la page, g = __g())
      console.log(
        JSON.stringify(
          await p.evaluate(e => {
            const g = __g();
            try {
              return eval(e);
            } catch (x) {
              return 'ERR ' + x.stack;
            }
          }, process.env.DBG),
          null,
          1
        )
      );
      process.exit(0);
    }
    await p.evaluate(() => {
      // pose l'humeur du village à v (le coup de pouce DEV : save.vie.dev), bornes comprises
      window.__hum = v => {
        const g = __g(),
          s = g.vieS();
        s.dev = v <= 0 ? -300 : v >= 100 ? 300 : 0;
        for (let i = 0; i < 8 && v > 0 && v < 100; i++) {
          g.VV.hu = null;
          s.dev += v - g.vieHumeurCalc().v;
        }
        g.VV.hu = null;
        return g.vieHumeurCalc().v;
      };
    });
    // ---- 1.1 il te salue par ton pseudo ; sa fiche
    const f = await p.evaluate(() => {
      const g = __g(),
        N = g.PAY.pnj.find(N => N.P && !N.fixe && N.P.q === 'h' && N.P.j !== 'libre'),
        t1 = g.viePhrase(N),
        a1 = g.vieMem(N.P).a;
      let t2 = null;
      for (let i = 0; i < 30 && !t2; i++) t2 = g.viePhrase(N);
      g.vieOpts().l2 = 0; // le lot 2 éteint : la fiche s’ouvre sur la personne, pas sur sa quête du jour
      g.vieFiche(N.P);
      const el = document.getElementById('vieV'),
        txt = el.innerText;
      const r = {
        premier: t1,
        apres: t2,
        a1,
        vu: !el.hidden,
        nom: txt.includes(N.P.n),
        metier: txt.includes(g.vieMetier(N.P)),
        lignes: ['Humeur', 'Aime', 'Toi'].filter(k => new RegExp(k, 'i').test(txt)).length,
        haut: el.querySelector('.pm-box, .pm') ? el.firstElementChild.getBoundingClientRect().height : 0,
        txt: txt.replace(/\s+/g, ' ').slice(0, 260)
      };
      g.vieFicheFermer();
      r.ferme = el.hidden;
      return r;
    });
    ok(
      'il te salue par ton pseudo, sa fiche dit son nom, son métier, son humeur, ce qu’il aime, ce qu’il pense de toi',
      /Fred/.test(f.premier) &&
        /Fred/.test(f.apres || '') &&
        f.a1 === 1 &&
        f.vu &&
        f.nom &&
        f.metier &&
        f.lignes === 3 &&
        f.haut <= 390 &&
        f.ferme,
      f
    );
    // toucher un villageois à l'écran ouvre sa fiche
    const tap = await p.evaluate(() => {
      const g = __g(),
        N = g.PAY.pnj.find(N => N.P && !N.fixe && N.P.q === 'h');
      // on se met à 5 m de lui, tourné vers lui
      g.LB.x = N.x;
      g.LB.z = N.z + 5;
      g.LB.y = g.hAt(g.LB.x, g.LB.z);
      g.LB.yaw = 0;
      g.LB.pitch = -0.1;
      N.wait = 30;
      N.tx = N.x;
      N.tz = N.z;
      N.path = null;
      return N.P.id;
    });
    await img(4);
    const pt = await p.evaluate(id => {
      const g = __g(),
        N = g.PAY.pnj.find(N => N.P && N.P.id === id),
        T = g.ath.taille(),
        q = g.lobProj(N.x, N.y + 1, N.z, T.w, T.h),
        S = g.vieSousLeDoigt(q.sx, q.sy);
      return { x: q.sx, y: q.sy, der: !!q.derriere, vis: N.g.visible, sous: S && S.P.id, yaw: g.LB.yaw };
    }, tap);
    let tapOk = false;
    if (!pt.der && pt.x > 0 && pt.x < 844 && pt.y > 0 && pt.y < 390) {
      await p.touchscreen.tap(pt.x, pt.y);
      await p.waitForTimeout(150);
      tapOk = await p.evaluate(id => {
        const g = __g(),
          v = !document.getElementById('vieV').hidden && g.VF.p && g.VF.p.id === id;
        g.vieFicheFermer();
        return v;
      }, tap);
    }
    ok('toucher un villageois à l’écran ouvre sa fiche', pt.sous === tap && tapOk, pt);
    // « Parler » près de lui : le bouton d'action ouvre aussi la fiche
    await img(3);
    const parler = await p.evaluate(id => {
      const g = __g(),
        N = g.PAY.pnj.find(N => N.P && N.P.id === id);
      g.LB.x = N.x;
      g.LB.z = N.z + 1.6;
      return 1;
    }, tap);
    await img(4);
    const par2 = await p.evaluate(id => {
      const g = __g(),
        b = document.getElementById('lAct') || document.querySelector('.ath-action'),
        txt = document.body.innerText;
      return { parler: /Parler/.test(txt), near: g.LB.near && g.LB.near.k };
    }, tap);
    ok('près de lui, le bouton dit « Parler »', par2.parler, par2);
    // ---- 1.2 les plats de la Taverne, le plat préféré, le décor préféré
    const pl = await p.evaluate(() => {
      const g = __g(),
        s = g.vieS(),
        L = g.vieGens('h'),
        a = L[0],
        b = L[1];
      g.save.dev = false;
      g.save.gold = 100;
      const D = g.BATD.taverne(),
        o0 = g.save.gold,
        ach = g.viePlatAcheter(a.g[0]),
        paye = o0 - g.save.gold,
        prix = g.VIE_T.plats[a.g[0]].prix;
      g.save.gold = 0;
      const sansOr = g.viePlatAcheter(a.g[0]);
      g.save.gold = 5000;
      const autre = Object.keys(g.VIE_T.plats).find(k => k !== b.g[0]);
      g.viePlatAcheter(autre);
      const a0 = g.vieMem(a).a || 0,
        b0 = g.vieMem(b).a || 0,
        h0 = g.vieHumeurCalc().v;
      g.vieOffrir(a, a.g[0]);
      g.vieOffrir(b, autre);
      const vide = g.vieOffrir(a, a.g[0]);
      return {
        ligne: D.lignes.some(l => l.id === 'plats') && !!D.pages.plats,
        six: Object.keys(g.VIE_T.plats).length,
        ach,
        paye,
        prix,
        sansOr,
        bon: (g.vieMem(a).a || 0) - a0,
        autre: (g.vieMem(b).a || 0) - b0,
        vide,
        humeur: g.vieHumeurCalc().v - h0,
        reste: s.pl[a.g[0]]
      };
    });
    ok(
      'la Cuisine de la Taverne : six plats payés en or ; le plat préféré fait très plaisir (+15), un autre un peu (+5)',
      pl.ligne &&
        pl.six === 6 &&
        pl.ach &&
        pl.paye === pl.prix &&
        !pl.sansOr &&
        pl.bon === 15 &&
        pl.autre === 5 &&
        !pl.vide &&
        pl.humeur > 0 &&
        !pl.reste,
      pl
    );
    const dc = await p.evaluate(() => {
      const g = __g(),
        N = g.PAY.pnj.find(N => N.P && N.P.q === 'h' && N.g.visible && !g.vieDecorPres(N.P)),
        p = N.P,
        c = g.vieChez(p),
        a0 = g.vieMem(p).a || 0,
        h0 = g.vieHumeurCalc().v;
      g.save.vil.push({ t: p.g[1], x: c.x + 3, z: c.z + 3, r: 0, id: 'vt' + Date.now() });
      g.VV.t = 0;
      g.VV.hu = null;
      g.vieTick(0.5, performance.now() + 1000);
      const r = {
        pres: g.vieDecorPres(p),
        gain: (g.vieMem(p).a || 0) - a0,
        humeur: g.vieHumeurCalc().v - h0,
        chez: c.nom
      };
      g.save.vil.pop();
      return r;
    });
    ok(
      'son décor préféré posé près de chez lui : il le voit et il est ravi (+10)',
      dc.pres && dc.gain >= 10 && dc.humeur >= 0,
      dc
    );
    // ---- 1.3 l'humeur : le visage sur l'encart, le détail, les effets
    const hu = await p.evaluate(() => {
      const g = __g(),
        s = g.vieS(),
        E = () => {
          g.VV.hu = null;
          g.vieEncartTick();
          const v = document.querySelector('.ath-encart .vie-visage');
          return v ? v.dataset.e + '/' + (v.querySelector('svg') ? 1 : 0) : null;
        },
        mine = () => g.metMine(),
        r = {};
      __hum(50);
      r.normal = [g.vieHumeurCalc().v, g.vieHumeurCalc().etat, E(), g.vieProd()];
      const m1 = mine();
      __hum(100);
      r.content = [g.vieHumeurCalc().v, g.vieHumeurCalc().etat, E(), g.vieProd()];
      const m2 = mine();
      __hum(0);
      r.grognon = [g.vieHumeurCalc().v, g.vieHumeurCalc().etat, E(), g.vieProd()];
      const m0 = mine();
      r.mine = [m0, m1, m2];
      r.quetes = [g.vieQuetesK ? 1 : 0];
      // le détail
      g.vieHumeurOuvrir();
      const el = document.getElementById('vieV');
      r.detail = !el.hidden && /monte/i.test(el.innerText) && /baisse/i.test(el.innerText);
      r.txt = el.innerText.replace(/\s+/g, ' ').slice(0, 200);
      r.haut = el.firstElementChild.getBoundingClientRect().height;
      g.vieFicheFermer();
      __hum(50);
      return r;
    });
    ok(
      'l’humeur : trois visages sur l’encart (grognon < 35, content > 65), la production de −15 % à +15 %, le détail dit ce qui monte et ce qui baisse',
      hu.normal[1] === 1 &&
        hu.content[1] === 2 &&
        hu.grognon[1] === 0 &&
        /normal\/1/.test(hu.normal[2]) &&
        /content\/1/.test(hu.content[2]) &&
        /grognon\/1/.test(hu.grognon[2]) &&
        Math.abs(hu.content[3] - 1.15) < 1e-6 &&
        Math.abs(hu.grognon[3] - 0.85) < 1e-6 &&
        hu.normal[3] === 1 &&
        hu.normal[0] === 50 &&
        hu.mine[0] < hu.mine[1] &&
        hu.mine[1] < hu.mine[2] &&
        hu.detail &&
        hu.haut <= 390,
      hu
    );
    // toucher le visage ouvre le détail
    const vb = await p.evaluate(() => {
      const b = document.querySelector('.ath-encart .vie-visage').getBoundingClientRect();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height };
    });
    await p.touchscreen.tap(vb.x, vb.y);
    await p.waitForTimeout(150);
    const vo = await p.evaluate(() => {
      const g = __g(),
        v = !document.getElementById('vieV').hidden && g.VF.quoi === 'humeur';
      g.vieFicheFermer();
      return v;
    });
    ok('toucher le visage de l’encart ouvre le détail', vo && vb.w >= 24, vb);
    // content longtemps : un habitant arrive ; grognon longtemps : un habitant part
    const hb = await p.evaluate(() => {
      const g = __g(),
        s = g.vieS(),
        h0 = g.metHab(),
        n0 = g.vieGens('h').length;
      __hum(100);
      g.vieHabitants();
      s.hu.t -= 3.1 * 3.6e6;
      g.vieHabitants();
      const h1 = g.metHab();
      g.pnjMake();
      const n1 = g.vieGens('h').length;
      __hum(0);
      g.vieHabitants();
      s.hu.t -= 6.1 * 3.6e6;
      g.vieHabitants();
      s.hu.t -= 6.1 * 3.6e6;
      g.vieHabitants();
      const h2 = g.metHab();
      g.pnjMake();
      const n2 = g.vieGens('h').length;
      s.plus = 0;
      __hum(50);
      g.pnjMake();
      return { h0, h1, h2, n0, n1, n2, n3: g.vieGens('h').length, max: g.metHab() };
    });
    ok(
      'un village content attire un habitant, un village grognon en voit partir',
      (hb.h1 === hb.h0 + 1 || hb.h0 >= 12) && hb.h2 < hb.h1 && hb.n2 < hb.n1 && hb.n3 === hb.max,
      hb
    );
    // ---- 1.5 un coup : il sursaute, s'enfuit, boude ; les témoins ; la rumeur ; la marchande vend plus cher
    const cp = await p.evaluate(() => {
      const g = __g(),
        s = g.vieS();
      g.vieDev('vie:paix');
      const L = g.PAY.pnj.filter(N => N.P && N.P.q === 'h' && !N.fixe);
      for (const N of L) N.g.visible = true;
      const N = L.find(N => L.some(M => M !== N && g.vieVoisins(M.P, N.P))),
        C = L.find(M => M !== N && g.vieVoisins(M.P, N.P)),
        M = L.find(M => M !== N && M !== C && !g.vieVoisins(M.P, N.P));
      // un témoin à 5 m, le collègue loin
      M.x = N.x + 5;
      M.z = N.z;
      if (C) {
        C.x = N.x + 60;
        C.z = N.z;
      }
      const a0 = g.vieMem(N.P).a || 0,
        t0 = g.vieMem(M.P).a || 0,
        c0 = C ? g.vieMem(C.P).a || 0 : 0,
        prix0 = g.viePrixK(),
        cib = g.vieCibles().some(c => c.ref === N && c.k === 'pnj'),
        norm = g.cbTargets().some(c => c.k === 'pnj'),
        h0 = g.vieHumeurCalc().v;
      g.cbHurt({ k: 'pnj', ref: N, x: N.x, y: N.y, z: N.z }, 50, 'feu', {});
      g.cbHurt({ k: 'pnj', ref: N, x: N.x, y: N.y, z: N.z }, 50, 'feu', {}); // la même rafale : un seul coup
      const now = performance.now(),
        r = {
          id: N.P.id,
          cib,
          norm,
          boude: g.vieBoude(N.P),
          coups: g.vieMem(N.P).k,
          perte: (g.vieMem(N.P).a || 0) - a0,
          fuit: N.vf > now,
          saut: N.vsaut > now,
          quete: !!g.vieMem(N.P).q,
          temoin: (g.vieMem(M.P).a || 0) - t0,
          rancune: g.vieMem(M.P).rq === N.P.n,
          collegueAvant: C ? (g.vieMem(C.P).a || 0) - c0 : null,
          dit: g.viePhrase(N),
          humeur: g.vieHumeurCalc().v - h0,
          etiq: g.vieEtiquette(N)
        };
      // la rumeur : quelques minutes plus tard, ses collègues savent
      for (const q of s.rum) q.t = Date.now() - 1;
      g.VV.t = 0;
      g.vieTick(0.5, performance.now() + 1000);
      r.collegueApres = C ? (g.vieMem(C.P).a || 0) - c0 : null;
      r.rumVide = !s.rum.length;
      // la fiche : il boude, la quête de pardon
      g.vieFiche(N.P);
      const el = document.getElementById('vieV');
      r.fiche = /boude/i.test(el.innerText) && /pardon/i.test(el.innerText);
      g.vieFicheFermer();
      // la marchande
      const pm = g.vieGens('h').find(p => p.j === 'marchande');
      r.prix0 = prix0;
      if (pm && g.vieN(pm)) {
        g.vieN(pm).g.visible = true;
        g.vieN(pm).vcoupT = 0;
        g.vieCoup(g.vieN(pm), {});
        r.prix1 = g.viePrixK();
      }
      return r;
    });
    ok(
      'un coup : il sursaute, s’enfuit, boude (aucune vie perdue), le témoin t’en veut, les collègues l’apprennent plus tard',
      cp.cib &&
        !cp.norm &&
        cp.boude &&
        cp.coups === 1 &&
        cp.perte === -12 &&
        cp.fuit &&
        cp.saut &&
        cp.quete &&
        cp.temoin === -4 &&
        cp.rancune &&
        (cp.collegueAvant === null || (cp.collegueAvant === 0 && cp.collegueApres === -4)) &&
        cp.rumVide &&
        cp.humeur < 0 &&
        /boude/.test(cp.etiq) &&
        cp.fiche,
      cp
    );
    ok(
      'une marchande qui boude vend plus cher (+25 %)',
      cp.prix0 === 1 && (cp.prix1 === undefined || cp.prix1 === 1.25),
      [cp.prix0, cp.prix1]
    );
    // ---- la quête de pardon : trois façons
    const pd = await p.evaluate(() => {
      const g = __g(),
        s = g.vieS(),
        r = {},
        L = g.PAY.pnj.filter(N => N.P && N.P.q === 'h' && !N.fixe && !g.vieBoude(N.P)),
        A = L[0],
        B = L[1],
        C = g.PAY.pnj.find(N => N.P && N.P.q === 'h' && N !== A && N !== B && N.P.j !== 'libre');
      g.vieDev('vie:paix');
      for (const N of [A, B, C]) N.g.visible = true;
      // 1) son plat préféré
      g.vieCoup(A, {});
      s.pl[A.P.g[0]] = 1;
      const autre = Object.keys(g.VIE_T.plats).find(k => k !== A.P.g[0]);
      s.pl[autre] = 1;
      g.vieOffrir(A.P, autre);
      r.autrePlat = g.vieBoude(A.P);
      g.vieOffrir(A.P, A.P.g[0]);
      r.plat = !g.vieBoude(A.P) && !g.vieMem(A.P).q;
      // 2) réparer sa maison : il faut être devant chez lui
      B.vcoupT = 0;
      g.vieCoup(B, {});
      const c = g.vieChez(B.P);
      g.LB.x = c.x + 400;
      g.vieFiche(B.P, 'pardon');
      const el = document.getElementById('vieV'),
        bt = () => el.querySelector('[data-a=reparer]');
      r.loin = bt() ? bt().disabled || bt().classList.contains('off') || bt().hasAttribute('disabled') : null;
      g.LB.x = c.x + 2;
      g.LB.z = c.z + 2;
      g.vieFicheSync();
      g.vieFiche(B.P, 'pardon');
      const mb0 = g.save.mb | 0,
        or0 = g.save.gold;
      if (bt() && !bt().disabled) bt().onclick(); // (pas .click() : l'île avale le clic qui suit l'ouverture d'un panneau, 450 ms)
      r.maison = !g.vieBoude(B.P);
      r.cout = [mb0 - (g.save.mb | 0), or0 - g.save.gold];
      g.vieFicheFermer();
      // 3) l'aider à son travail : rester à ses côtés pendant qu'il travaille
      C.vcoupT = 0;
      g.vieCoup(C, {});
      C.vf = 0;
      r.metier = C.P.j;
      let now = performance.now() + 5000;
      for (let i = 0; i < 40 && g.vieBoude(C.P); i++) {
        C.vf = 0;
        C.geste = C.geste || 'x';
        C.wait = 5;
        C.etat = 'travail';
        g.LB.x = C.x + 1;
        g.LB.z = C.z;
        now += 600;
        g.vieTick(0.6, now);
        r.tours = i + 1;
      }
      r.aide = !g.vieBoude(C.P);
      C.geste = null;
      r.souvenir = [g.vieMem(A.P).pn, g.vieMem(B.P).pn, g.vieMem(C.P).pn, g.vieMem(A.P).k];
      return r;
    });
    ok(
      'la quête de pardon : son plat préféré, ou réparer sa maison (devant chez lui), ou l’aider à son travail (12 s)',
      pd.autrePlat &&
        pd.plat &&
        pd.loin === true &&
        pd.maison &&
        (pd.cout[0] === 20 || pd.cout[1] === 60) &&
        pd.aide &&
        pd.tours >= 18 &&
        pd.souvenir.join() === '1,1,1,1',
      pd
    );
    // ---- trop de coups : la brute du village
    const br = await p.evaluate(() => {
      const g = __g(),
        s = g.vieS();
      g.vieDev('vie:paix');
      g.VV.hu = null;
      const h0 = g.vieHumeurCalc().v,
        L = g.PAY.pnj.filter(N => N.P && N.P.q === 'h' && !N.fixe),
        r = { avant: g.vieBrute() };
      for (const N of L) N.g.visible = true;
      for (let i = 0; i < 6; i++) {
        L[i % L.length].vcoupT = 0;
        g.vieCoup(L[i % L.length], {});
      }
      r.brute = g.vieBrute();
      r.humeur = g.vieHumeurCalc().v - h0;
      r.moins = g.vieHumeurCalc().moins.some(m => m[2] === 'brute');
      r.prix = g.viePrixK();
      const N = L[L.length - 1];
      N.vf = 0;
      g.LB.x = N.x + 3;
      g.LB.z = N.z;
      g.VV.t = 0;
      g.vieTick(0.5, performance.now() + 9000);
      r.fuit = N.vf > performance.now();
      // le temps passe : la brutalité s'oublie
      s.br.t -= 6 * 20 * 60000;
      r.oublie = !g.vieBrute();
      g.vieDev('vie:paix');
      g.VV.hu = null;
      return r;
    });
    ok(
      'six coups : « la brute du village » (ils te fuient, l’humeur baisse, tout coûte plus cher), puis le village oublie',
      !br.avant && br.brute && br.humeur <= -15 && br.moins && br.prix >= 1.15 && br.fuit && br.oublie,
      br
    );
    // ---- 1.4 la fête : elle se déclenche quand l'humeur est au plus haut, une fois par jour, une heure de bonus
    const ft = await p.evaluate(() => {
      const g = __g(),
        s = g.vieS(),
        r = {};
      delete s.f;
      __hum(80);
      g.VV.t = 0;
      let now = performance.now() + 20000;
      g.vieTick(0.5, now);
      r.pasEncore = !g.vieFeteOn();
      __hum(95);
      now += 600;
      g.vieTick(0.5, now);
      r.on = g.vieFeteOn();
      r.k = g.vieFeteK();
      r.reste = Math.round(g.vieFete().reste);
      r.th = g.vieFete().th;
      now += 600;
      g.vieTick(0.5, now);
      r.decor = !!g.VFE.g && g.VFE.g.parent === g.PAY.root;
      r.danseurs = g.PAY.pnj.filter(N => N.fd !== undefined).length;
      r.musique = g.MUSIQUE.etat().voulu;
      // le bonus en partie
      const o = g.payOut('feu', 100, 1, true, 1, 1);
      s.f.t -= 3601 * 1000;
      const o2 = g.payOut('feu', 100, 1, true, 1, 1);
      r.or = [o.gold, o2.gold];
      r.ecl = [o.sh, o2.sh];
      s.f.t += 3601 * 1000;
      r.visage = document.querySelector('.ath-encart .vie-visage').dataset.s;
      return r;
    });
    await img(6);
    const ft2 = await p.evaluate(() => {
      const g = __g(),
        s = g.vieS(),
        r = {};
      r.danse = g.PAY.pnj.filter(N => N.fd !== undefined && N.fdF).length;
      // l'heure est passée : la fête s'arrête, et ne repart pas le même jour
      s.f.t -= 3601 * 1000;
      g.VV.t = 0;
      g.VV.hu = null;
      let now = performance.now() + 40000;
      g.vieTick(0.5, now);
      r.finie = !g.vieFeteOn() && !g.VFE.g && g.vieFeteK() === 1;
      r.danseurs = g.PAY.pnj.filter(N => N.fd !== undefined).length;
      now += 600;
      g.vieTick(0.5, now);
      r.pasDeux = !g.vieFeteOn() && g.vieFete().faite;
      // le lendemain : elle peut revenir
      s.f.j -= 1;
      now += 600;
      g.VV.hu = null;
      g.vieTick(0.5, now);
      r.lendemain = g.vieFeteOn();
      g.vieFeteFin();
      __hum(50);
      r.musique = g.MUSIQUE.etat().voulu;
      return r;
    });
    ok(
      'la fête : à 90 d’humeur, lanternes, danseurs, +25 % d’or et d’éclats pendant une heure',
      ft.pasEncore &&
        ft.on &&
        ft.k === 1.25 &&
        ft.reste > 3590 &&
        ft.decor &&
        ft.danseurs >= 3 &&
        ft.or[0] > ft.or[1] &&
        ft.ecl[0] > ft.ecl[1] &&
        /f/.test(ft.visage),
      ft
    );
    ok(
      'la fête : elle finit au bout d’une heure, une seule par jour, elle revient le lendemain',
      ft2.finie && !ft2.danseurs && ft2.pasDeux && ft2.lendemain,
      ft2
    );
    // ---- le bouton DEV du lot éteint tout
    const off = await p.evaluate(() => {
      const g = __g();
      g.vieDev('vie:l1');
      g.lobBandeau && g.lobBandeau();
      const r = {
        on: g.vieOn(),
        noms: g.PAY.pnj.filter(N => N.P).length,
        visage: !!document.querySelector('.vie-visage'),
        prod: g.vieProd(),
        k: g.vieFeteK(),
        cib: g.vieCibles().length
      };
      g.vieDev('vie:l1');
      r.retour = g.vieOn() && g.PAY.pnj.filter(N => N.P).length > 0;
      return r;
    });
    ok(
      'le bouton DEV du lot 1 éteint tout, et le rallume',
      !off.on && !off.noms && !off.visage && off.prod === 1 && off.k === 1 && !off.cib && off.retour,
      off
    );
    await img(10);
    ok('île d’essai : aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  await b.close();
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  process.exit(rate ? 1 : 0);
})();
