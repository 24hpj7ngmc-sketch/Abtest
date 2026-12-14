// (commande LOBBY_FINAL, lots A à D) ≈ 2 min : ./mktest.sh puis node tests/runfinal.js     SEUL=A|B|C|D pour un seul lot.
// Le moteur d'aperçu des tests, sur l'île d'essai au maximum, plus une vraie île où rien ne doit changer.
// A : chapitres 3 et 4 joués, le bateau (absent, puis la voile de Zéphyr), la première expédition, Cœur-de-Braise, les 24 quêtes des compagnons, la quête de la semaine.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..');
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined && !v ? ' · ' + JSON.stringify(d).slice(0, 900) : ''));
};
const SEUL = process.env.SEUL || '';
(async () => {
  const page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const mk = async (essai, plus) => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }),
      p = await ctx.newPage(),
      errs = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/favicon|net::ERR|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300));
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
          for (const [k, v] of Object.entries(init)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
        window.__nuage = false;
        window.__nosel = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = true;
        window.__nopacks = true;
        window.__novisiteur = true;
        window.__noparole = true;
      },
      [
        essai
          ? {
              'ile5-save': S,
              'ile5-essais': [{ id: 'e1', sorte: 'mien', depart: essai, code: '', nom: 'Essai 1', cree: Date.now() }],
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
      window.T = {
        tic() {
          const g = __g();
          g.QQ.t = 0;
          g.QS.t = 0;
          g.qtTick(performance.now());
          g.qsTick(performance.now());
        },
        va(x, z) {
          const g = __g();
          g.LB.x = x;
          g.LB.z = z;
          g.LB.y = g.hAt(x, z);
        },
        // fait l'étape en cours d'un porteur (chapitre ou compagnon), comme le joueur ; rend sa sorte
        etape(H) {
          const g = __g(),
            E = g.qtEtape(H);
          if (!E) return '';
          const n = E.n > 0 ? E.n : 1;
          if (E.t === 'acteur') g.qtChapParler(E.qui);
          else if (E.t === 'contribuer') {
            const c = g.qtCible(H, E);
            T.va(c.x, c.z);
            g.qtChapVerser();
          } else if (E.t === 'agir') g.qtChapAgir(E.quoi);
          else if (E.t === 'trouver') {
            for (let i = 0; i < n + 2 && g.qtEtape(H) === E; i++) {
              const pts = H.ch ? g.qtChapPts(H, E) : H.o.pts,
                q = pts && pts.find(q => !q[2]);
              if (!q) break;
              T.va(q[0], q[1]);
              T.tic();
            }
          } else if (E.t === 'entrer') g.batOuvrir(E.k), g.batFermer();
          else if (E.t === 'lieu' || E.t === 'avec') {
            const L = g.qsLieu(H.c, E.lieu);
            if (E.t === 'avec') {
              g.l4S().eq = [H.c];
              g.QS.nuit = E.nuit ? 1 : 0;
            }
            T.va(L.x + 0.5, L.z);
            for (let i = 0; i < 20 && g.qtEtape(H) === E; i++) if (g.qtEtapeVue(H, E, 2)) g.qtAvance(H);
            g.QS.nuit = 0;
          } else if (E.t === 'donner') g.qsParler(H.c);
          else if (E.t === 'partieAvec') for (let i = 0; i < n; i++) g.qsPartie(true, [H.c]);
          else if (E.t === 'expedition')
            for (let i = 0; i < n; i++) g.qsExpe({ e: 'vent', i: Math.max(0, g.l5Niv() - 1), d: E.d || (E.nuit ? 'nuit' : 'court') }, []);
          else if (E.t === 'rendre') g.qsParler(H.c);
          return E.t;
        }
      };
    });
    const img = async n => {
      const f0 = await p.evaluate(() => window.__lframes || 0);
      await p.waitForFunction(([f0, n]) => (window.__lframes || 0) > f0 + n, [f0, n], { timeout: 120000 });
    };
    return { p, errs, img };
  };
  // ---------------------------------------------------------------- une vraie île : rien des lots A à D
  if (!SEUL || SEUL === 'vraie') {
    const { p, errs, img } = await mk(null);
    await img(4);
    const r = await p.evaluate(() => {
      const g = __g();
      return { qs: g.qsOn(), qt: g.save.qt === undefined, l5: g.save.l5 === undefined };
    });
    ok('vraie île : rien du lot A, rien dans la sauvegarde', !r.qs && r.qt && r.l5, r);
    ok('vraie île : aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  // ---------------------------------------------------------------- lot A
  if (!SEUL || SEUL === 'A') {
    const { p, errs, img } = await mk('max');
    await img(6);
    // A1 · le chapitre 3, joué de bout en bout ; le bateau
    const a1 = await p.evaluate(async () => {
      const g = __g(),
        r = {};
      g.save.gold = 99999;
      g.matGagner({ az: 5000, mb: 5000 });
      g.l5Dev('l5:bati');
      r.on = g.qsOn() && g.l5On();
      r.ldev = g.ldevCol(g.laDevHtml).length;
      // un bateau neuf, sans expédition : pas de bateau tant que le chapitre 3 n'est pas fini
      g.l5S().nb = 0;
      g.l5S().ex = g.l5S().ex2 = null;
      delete g.l5S().voile;
      r.sans = g.qsSansBateau();
      r.why = g.l5Pourquoi(0, 'vent', 'court');
      g.laDev('la:ch3');
      const C = g.qtChapPorteur();
      r.ch = C && C.ch;
      r.journal = (() => {
        g.qtJournalOuvrir('histoire');
        const t = document.getElementById('qtV').textContent;
        g.qtJournalFermer();
        return /CRAC/.test(t);
      })();
      const et = [];
      for (let i = 0; i < 8 && g.qtS().ch.k === 3; i++) {
        et.push(T.etape(g.qtChapPorteur()));
        T.tic();
      }
      r.et = et.join();
      r.fini = !!g.qtS().ch.fini[3];
      r.voile = g.l5S().voile;
      r.der = g.qtS().ch.der.plus;
      // le vol jusqu'au quai, puis la première expédition part avec Zéphyr
      g.QS.cine3 = performance.now() - 60000;
      T.tic();
      r.ex = g.l5S().ex && g.l5S().ex.e;
      r.sans2 = g.qsSansBateau();
      return r;
    });
    await img(4);
    ok('lot A · le DEV du lot (interrupteur et outils)', a1.on && a1.ldev >= 8, a1);
    ok('lot A · sans bateau : le quai attend, le départ est refusé', a1.sans && /bateau/.test(a1.why), a1);
    ok(
      'lot A · chapitre 3 « La voile perdue » joué : Zéphyr, 5 planches, la coque, la voile ; le texte d’intro',
      a1.ch === 3 && a1.journal && a1.et === 'acteur,trouver,contribuer,agir' && a1.fini,
      a1
    );
    ok('lot A · le bateau prend la voile de Zéphyr ; la première expédition part avec lui', a1.voile === 'zephyr' && a1.ex === 'vent' && !a1.sans2, a1);
    // A2 · chapitre 4
    const a2 = await p.evaluate(() => {
      const g = __g(),
        r = {};
      g.l4C('feu').a = 1;
      g.laDev('la:ch4');
      r.ch = g.qtChapPorteur().ch;
      const et = [];
      for (let i = 0; i < 6 && g.qtS().ch.k === 4; i++) {
        et.push(T.etape(g.qtChapPorteur()));
        T.tic();
      }
      r.et = et.join();
      r.fini = !!g.qtS().ch.fini[4];
      r.arme = g.l4C('feu').a;
      r.epee = !!g.qmVoulus().find(o => o.m === 'epee');
      return r;
    });
    ok(
      'lot A · chapitre 4 « Le secret de la Forge » : 3 morceaux par les expéditions, Cœur-de-Braise accrochée, l’arme de Braise au plus haut',
      a2.ch === 4 && a2.et === 'acteur,expedition,contribuer,agir' && a2.fini && a2.arme === 6 && a2.epee,
      a2
    );
    // A3 · les 24 quêtes des compagnons, jouées
    const a3 = await p.evaluate(() => {
      const g = __g(),
        r = { faits: {}, bloque: [] };
      g.l3Dev && ['forge', 'bains', 'biblio', 'serre'].forEach(k => g.l6Batir && g.l6DevBatir && g.l6DevBatir(k));
      g.laDev('la:ouvrir');
      T.tic();
      r.ouvertes = g.qsPorteurs().length;
      for (let tour = 0; tour < 120; tour++) {
        const L = g.qsPorteurs();
        if (!L.length) {
          T.tic();
          if (!g.qsPorteurs().length) break;
          continue;
        }
        for (const H of L) {
          const t = T.etape(H);
          if (!t) r.bloque.push(H.c);
        }
        T.tic();
      }
      for (const e of g.L4_COMPS) r.faits[e] = g.qsCp(e).f + (g.qsCp(e).on ? '+' : '');
      r.tenues = g.L4_COMPS.filter(e => g.l4S().recu.includes(g.l4TenueAmi(e).id)).length;
      r.souv = g.qmVoulus().filter(o => /^qs-sv-/.test(o.id)).length;
      r.html = /Quête 4/.test(g.qsAmiHtml('terre'));
      return r;
    });
    const tout = Object.values(a3.faits).every(v => v === 4);
    ok('lot A · les 24 quêtes des compagnons jouées jusqu’au bout (4 par héros)', tout, a3);
    ok('lot A · la 3e donne la tenue, la 4e pose un souvenir qui se voit', a3.tenues === 6 && a3.souv >= 5 && a3.html, a3);
    // A4 · la quête de la semaine
    const a4 = await p.evaluate(() => {
      const g = __g(),
        r = {};
      // lundi à 0 h, heure de Paris : dimanche 23 h 30 et lundi 0 h 30 (Paris, en hiver = UTC+1) ne sont pas la même semaine
      const dim = Date.UTC(2026, 11, 20, 22, 30),
        lun = Date.UTC(2026, 11, 20, 23, 30);
      r.change = g.qsSemId(dim) !== g.qsSemId(lun) && g.qsSemId(lun) === g.qsSemId(lun + 6 * 864e5);
      const ids = new Set();
      for (let w = 0; w < 6; w++) ids.add(g.qsSemDef(g.qsSemId(lun) + w * 7).id);
      r.six = ids.size;
      const { D } = g.qsSem(),
        or0 = g.save.gold;
      for (let i = 0; i < D.p[2]; i++) g.qsSemFait(D.quoi);
      r.pal = g.qsSem().s.pal;
      r.or = g.save.gold - or0;
      r.ligne = g.qtJournalDesc().lignes[0].id;
      return r;
    });
    ok('lot A · semaine : change le lundi à 0 h (Paris), les 6 tournent, 3 paliers payés, en haut du journal', a4.change && a4.six === 6 && a4.pal === 3 && a4.or > 0 && a4.ligne === 'semaine', a4);
    // le journal ouvre toutes ses pages sans erreur
    await p.evaluate(() => {
      const g = __g();
      for (const pg of ['semaine', 'compagnons', 'histoire', 'fin']) {
        g.qtJournalOuvrir(pg);
        g.qtJournalFermer();
      }
      g.laDev('la:raz');
    });
    await img(4);
    ok('lot A · aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  await b.close();
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  process.exit(rate ? 1 : 0);
})();
