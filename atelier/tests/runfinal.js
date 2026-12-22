// (commande LOBBY_FINAL, lots A à D) ≈ 2 min : ./mktest.sh puis node tests/runfinal.js     SEUL=A|B|C|D pour un seul lot.
// Le moteur d'aperçu des tests, sur l'île d'essai au maximum, plus une vraie île où rien ne doit changer.
// B : les 26 bâtiments qui s'ouvrent (bâtir, modèle, action, panneau).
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
    const ctx = await b.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true
      }),
      p = await ctx.newPage(),
      errs = [];
    p.on('pageerror', e => errs.push((e.message + ' @ ' + String(e.stack || '').split('\n')[1]).slice(0, 300)));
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
    await p
      .waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 })
      .catch(e => {
        console.log('chargement raté', errs.slice(0, 5));
        throw e;
      });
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
          } else if (E.t === 'entrer') (g.batOuvrir(E.k), g.batFermer());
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
            for (let i = 0; i < n; i++)
              g.qsExpe({ e: 'vent', i: Math.max(0, g.l5Niv() - 1), d: E.d || (E.nuit ? 'nuit' : 'court') }, []);
          else if (E.t === 'rendre') g.qsParler(H.c);
          return E.t;
        }
      };
    });
    const img = async n => {
      const f0 = await p.evaluate(() => window.__lframes || 0);
      await p
        .waitForFunction(([f0, n]) => (window.__lframes || 0) > f0 + n, [f0, n], { timeout: 120000 })
        .catch(e => ok('les images avancent', false, errs.concat([e.message.slice(0, 120)])));
    };
    return { p, errs, img };
  };
  // ---------------------------------------------------------------- une vraie île : rien des lots A à D
  if (!SEUL || SEUL === 'vraie') {
    const { p, errs, img } = await mk(null);
    await img(4);
    const r = await p.evaluate(() => {
      const g = __g();
      return {
        qs: g.qsOn(),
        l6: g.l6On(),
        qt: g.save.qt === undefined,
        l5: g.save.l5 === undefined,
        l3: g.save.l3 === undefined || !g.save.l3.six
      };
    });
    ok('vraie île : rien des lots A et B, rien dans la sauvegarde', !r.qs && !r.l6 && r.qt && r.l5 && r.l3, r);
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
    ok(
      'lot A · le bateau prend la voile de Zéphyr ; la première expédition part avec lui',
      a1.voile === 'zephyr' && a1.ex === 'vent' && !a1.sans2,
      a1
    );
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
      // leurs bâtiments (la Serre du lot 3 ; la Forge, les Bains, l'Observatoire du lot B) ; Zéphyr rentre de sa première expédition
      g.l3Dev('l3:bati');
      for (const k of ['forge', 'bains', 'biblio']) g.l6DevBatir(k, 6);
      g.l5S().ex = g.l5S().ex2 = null;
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
    const tout = Object.values(a3.faits).every(v => v === '4');
    ok('lot A · les 24 quêtes des compagnons jouées jusqu’au bout (4 par héros)', tout, a3);
    ok(
      'lot A · la 3e donne la tenue, la 4e pose un souvenir qui se voit',
      a3.tenues === 6 && a3.souv >= 5 && a3.html,
      a3
    );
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
    ok(
      'lot A · semaine : change le lundi à 0 h (Paris), les 6 tournent, 3 paliers payés, en haut du journal',
      a4.change && a4.six === 6 && a4.pal === 3 && a4.or > 0 && a4.ligne === 'semaine',
      a4
    );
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
  // ---------------------------------------------------------------- lot B
  if (!SEUL || SEUL === 'B') {
    const { p, errs, img } = await mk('max');
    await img(6);
    // B1 · tout s'ouvre à son niveau, se bâtit, a son modèle à sa place ; les terrains restent des chantiers
    const b1 = await p.evaluate(() => {
      const g = __g(),
        r = {};
      g.lbDev('lb:raz'); // (V25.4) l'île au maximum les a déjà bâtis
      g.save.gold = 999999;
      g.matGagner({ az: 50000, mb: 50000 });
      r.on = g.l6On();
      r.ldev = g.ldevCol(g.lbDevHtml).length;
      r.n = g.L6_IDS.length;
      r.abatir = g.L6_IDS.filter(k => g.l3Etat(k) === 'abatir').length;
      r.terrain = g.l3Etat('terrain1');
      r.batir = g.l3Batir('forge');
      r.chan = g.l3Etat('forge');
      g.lbDev('lb:finir');
      r.bati = g.l3Etat('forge');
      g.lbDev('lb:ouvrir');
      r.tous = g.L6_IDS.filter(k => g.l3Etat(k) === 'bati').length;
      for (let i = 0; i < 12; i++) g.lmObjets();
      r.modeles = g.L6_IDS.filter(k => g.LM.sites[k] && (g.LM.sites[k].m || k === 'trophees')).length;
      r.sansModele = g.L6_IDS.filter(k => !(g.LM.sites[k] && (g.LM.sites[k].m || k === 'trophees')));
      r.obs = g.LM.obs.length;
      return r;
    });
    ok('lot B · le DEV du lot (interrupteur, tout ouvrir, finir, remettre à zéro)', b1.on && b1.ldev >= 6, b1);
    ok(
      'lot B · 26 bâtiments ouverts à leur niveau (île au niveau 6), les 3 terrains restent des chantiers',
      b1.n === 26 && b1.abatir === 26 && b1.terrain === 'bientot',
      b1
    );
    ok('lot B · bâtir : chantier puis bâti', b1.batir && b1.chan === 'chantier' && b1.bati === 'bati', b1);
    ok(
      'lot B · chacun a son modèle à sa place, et ses obstacles',
      b1.tous === 26 && b1.modeles === 26 && b1.obs > 40,
      b1
    );
    // B2 · la vraie action de chacun
    const b2 = await p.evaluate(() => {
      const g = __g(),
        r = {},
        s = g.l6S();
      g.lbDev('lb:max');
      g.lbDev('lb:oeufs');
      g.l3Dev('l3:bati');
      g.laDev('la:ouvrir');
      g.l5S().ex = g.l5S().ex2 = null;
      // la Forge
      g.l4C('terre').a = 1;
      r.forge = g.l6Forger('terre') && g.l4C('terre').a === 2;
      // les Bains : 10 min (finies par le DEV), puis 3 parties avec bonus
      r.bain = g.l6Baigner();
      g.lbDev('lb:finir');
      const k1 = g.l6Partie('eau', false);
      r.bainK = k1.or > 1 && k1.xp > 1 && s.bains.reste === 2;
      r.bainBis = !g.l6Baigner();
      // l'Observatoire : l'îlot du jour, la lunette la nuit
      r.ilot = g.l6Ilot() >= 0 && g.l6ExpeK(g.l6Ilot()) > 1;
      g.QS.nuit = 1;
      const e0 = g.save.sh[g.tHero];
      r.lune = g.l6Lunette() && g.save.sh[g.tHero] > e0 && g.L6.etoiles.length === 5;
      r.phare = g.l6ExpeK(99) > 1;
      // le Théâtre (le soir) : l'humeur
      r.spec = g.l6Spectacle() && g.vieHumeurCalc().plus.some(x => /spectacle/.test(x[0]));
      g.QS.nuit = 0;
      // le Nid : couver, éclore, nourrir, suivre
      r.couv = g.l6Couver();
      g.lbDev('lb:finir');
      r.bebe = s.bebes.length === 1 && s.suit === s.bebes[0].c;
      r.repas = g.l6Nourrir(0) && s.bebes[0].r === 1 && !g.l6Nourrir(0);
      // l'Arène : un duel jusqu'au bout
      r.duel = g.l6DuelDebut('terre');
      let n = 0;
      while (g.L6.duel && !g.L6.duel.fin && n++ < 20) g.l6DuelCoup(['attaque', 'parade', 'feinte'][n % 3]);
      r.duelFin = !!(g.L6.duel && g.L6.duel.fin);
      // l'École : une compétence de plus
      g.l3B('serre').l = 6;
      const c0 = g.l4C('bois').c;
      g.l6Entrainer('bois');
      g.lbDev('lb:finir');
      r.ecole = g.l4C('bois').c === c0 + 1 || c0 >= 6;
      // la Tour des défis : un geste, puis monter
      g.l6Evt(g.l6Tour().n === 0 ? 'partie' : 'x');
      r.tour = g.l6Tour().ok === 1 && g.l6Monter() && g.l6Tour().n === 1;
      // le Grand Marché, le Coffre, un temple, une tour de garde
      r.marche = g.l6Acheter(g.l6Etals()[0].id) && !g.l6Acheter(g.l6Etals()[0].id);
      const or0 = g.save.gold;
      r.coffre =
        g.l6Coffre('or', 1) &&
        g.save.gold === or0 - g.L6_T.coffre.pas.or &&
        g.l6Coffre('or', -1) &&
        g.save.gold === or0;
      r.temple = g.l6Offrande('tfeu') && g.l6Partie('feu', false).ecl > 1 && !g.l6Offrande('tfeu');
      const or1 = g.save.gold;
      r.guet = g.l6Guet('garde1') && g.save.gold > or1 && !g.l6Guet('garde1');
      // l'Auberge : un voyageur
      g.qtS().c.v = null;
      r.aub = g.l6Accueillir() && !!g.qtS().c.v;
      // la Couture : une teinture rare, portée ; un pote d'avant voit une couleur de base
      r.teinte = g.l6Teindre(0) && g.l4Look().c1 >= 10;
      const pub = g.l6LookPub(g.l4Look());
      r.pub = pub.c1 < 10 && pub.r1 === 0 && g.l4LookNet(pub).c1 >= 10;
      // le Jardin, la Place des trophées
      r.souv = g.l6Souvenirs().length;
      r.expl = g.l6Exploits().length;
      // toutes les pages s'ouvrent, avec leurs sous-pages
      const pages = [];
      for (const k of g.L6_IDS) {
        g.l3PageOuvrir(k);
        const d = g.l3PageDesc();
        for (const pg of Object.keys(d.pages || {})) {
          g.PORTAILMENU.aller(document.getElementById('l3V'), pg);
          g.PORTAILMENU.aller(document.getElementById('l3V'), '');
        }
        pages.push(k + ':' + d.lignes.length);
        g.l3PageFermer();
      }
      r.pages = pages.length;
      return r;
    });
    await img(8);
    const b3 = await p.evaluate(() => ({ bebe: !!__g().L6M.bebe }));
    ok('lot B · Forge : Braise améliore une arme (pièces + or)', b2.forge, b2);
    ok(
      'lot B · Bains : repos puis bonus d’XP et d’or pour 3 parties, une fois par jour',
      b2.bain && b2.bainK && b2.bainBis,
      b2
    );
    ok(
      'lot B · Observatoire : îlot du jour, lunette la nuit (étoiles filantes, éclats) ; Phare : expéditions de nuit',
      b2.ilot && b2.lune && b2.phare,
      b2
    );
    ok(
      'lot B · Nid : couver, éclore, nourrir (1 par jour), le bébé suit',
      b2.couv && b2.bebe && b2.repas && b3.bebe,
      Object.assign({}, b2, b3)
    );
    ok(
      'lot B · Arène (duel), École (compétence), Tour des défis (étage)',
      b2.duel && b2.duelFin && b2.ecole && b2.tour,
      b2
    );
    ok(
      'lot B · Théâtre (humeur), Marché, Coffre, temple, tour de garde, Auberge',
      b2.spec && b2.marche && b2.coffre && b2.temple && b2.guet && b2.aub,
      b2
    );
    ok('lot B · Couture : teinture rare portée, un pote d’avant voit une couleur de base', b2.teinte && b2.pub, b2);
    ok('lot B · les 26 panneaux et leurs pages s’ouvrent', b2.pages === 26, b2);
    await p.evaluate(() => __g().lbDev('lb:raz'));
    await img(4);
    ok('lot B · aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  // ---------------------------------------------------------------- lot C : le gardien des nuages
  if (!SEUL || SEUL === 'C') {
    const { p, errs, img } = await mk('max');
    await img(6);
    // C1 · le chapitre 5 : armer le grand bateau, la grande expédition, le combat (3 phases), les portes du Colisée
    const c1 = await p.evaluate(() => {
      const g = __g(),
        r = {};
      g.save.gold = 999999;
      g.matGagner({ az: 50000, mb: 50000 });
      r.ldev = g.ldevCol(g.lcDevHtml).length;
      g.lcDev('lc:ch5');
      let C = g.qtChapPorteur();
      r.e0 = C && C.ch + ':' + g.qtEtape(C).t;
      r.lieu0 = g.qtChapLieuK(5);
      r.verse = g.qtChapVerser();
      C = g.qtChapPorteur();
      r.e1 = g.qtEtape(C).t;
      g.qsExpe({ e: 'vent', i: 0, d: 'court' }, []);
      r.court = g.qtEtape(g.qtChapPorteur()).t;
      g.qsExpe({ e: 'vent', i: 0, d: 'long' }, []);
      r.e2 = g.qtEtape(g.qtChapPorteur()).t;
      r.lieu2 = g.qtChapLieuK(5);
      r.why = g.lcPourquoi('histoire');
      g.l4S().eq = ['feu'];
      if (!g.l4Equipe().length) g.l4Dev('l4:tous');
      r.eq = g.l4Equipe().join();
      r.go = g.lcDebut('histoire');
      const B = g.lcLieu('belvedere');
      r.auBelv = Math.hypot(g.LB.x - B.x, g.LB.z - B.z) < 1;
      r.max1 = g.LC.max;
      r.dps = g.lcDps();
      r.sec = Math.round(g.LC.max / g.LC.dps || 0);
      return r;
    });
    await img(90);
    const c2 = await p.evaluate(() => {
      const g = __g(),
        L = g.LC,
        r = {};
      r.cib = g.lcCibles().length;
      r.model = !!(L.g && L.g.visible);
      r.comp = Math.round(L.comp || 0);
      r.att = L.att.length + (L.moi < 100 ? 1 : 0);
      const v0 = L.vie;
      g.drgHurt(L.cib[0], 50, 'feu', {});
      r.tir = v0 - L.vie;
      g.lcHurt(L.cib[1], L.max * 0.4, 'feu', {});
      r.ph1 = L.phase;
      g.lcHurt(L.cib[1], L.max * 0.3, 'feu', {});
      r.ph2 = L.phase;
      const v1 = L.vie;
      g.lcHurt(L.cib[0], 100, 'feu', {});
      r.masque = Math.round(v1 - L.vie);
      g.lcTouche(200);
      r.ko = L.ko > 0 && L.vie > v1 - 150;
      return r;
    });
    await img(20);
    const c3 = await p.evaluate(() => {
      const g = __g(),
        L = g.LC,
        r = {};
      r.fendu = L.gSig;
      r.hud = !!document.getElementById('lcHud');
      L.ko = 0;
      g.lcHurt(L.cib[1], L.max * 2, 'feu', {});
      r.fini = !L.on && !document.getElementById('lcHud');
      r.e3 = g.qtEtape(g.qtChapPorteur()).t;
      r.lieu3 = g.qtChapLieuK(5);
      const or0 = g.save.gold;
      r.agir = g.qtChapAgir('colisee');
      r.ch5 = !!g.qtS().ch.fini[5];
      r.or = g.save.gold - or0;
      r.colisee = g.l3Etat('colisee');
      r.masque = g.l6Ctx('colisee').masque;
      r.texte = g.lcColiseeTexte();
      r.why = g.lcPourquoi('colisee');
      r.go = g.lcDebut('colisee');
      r.max2 = L.max;
      L.vie = 0;
      g.lcHurt(L.cib[1], 1, 'feu', {});
      r.n = g.lcS().n;
      r.sem = g.lcPourquoi('colisee');
      // à plusieurs : sa vie monte
      g.lcDev('lc:sem');
      g.LN.av = g.LN.av || {};
      g.LN.av.__essai = { g: {} };
      r.j = g.lcJoueurs();
      g.lcDebut('colisee');
      r.max3 = g.LC.max;
      g.lcFin(false);
      delete g.LN.av.__essai;
      return r;
    });
    ok('lot C · le DEV du lot', c1.ldev >= 6, c1);
    ok(
      'lot C · étape 1 : armer le grand bateau au quai (verser)',
      c1.e0 === '5:contribuer' && c1.lieu0 === 'quai' && c1.verse && c1.e1 === 'expedition',
      c1
    );
    ok(
      'lot C · étape 2 : la grande expédition (une longue ; une courte ne compte pas)',
      c1.court === 'expedition' && c1.e2 === 'boss' && c1.lieu2 === 'belvedere',
      c1
    );
    ok('lot C · étape 3 : le combat se lance au belvédère', c1.why === '' && c1.go && c1.auBelv && c1.max1 > 0, c1);
    ok(
      'lot C · le gardien est là, on le touche (tirs du lobby), il attaque, le compagnon tire',
      c2.cib === 4 && c2.model && c2.tir === 50 && c2.att > 0 && c2.comp > 0,
      c2
    );
    ok(
      'lot C · 3 phases ; masque fendu : la tête prend ×1,5 ; à terre il reprend des forces',
      c2.ph1 === 1 && c2.ph2 === 2 && c2.masque === 150 && c2.ko,
      c2
    );
    ok('lot C · le modèle fendu en phase 3, la barre de vie', c3.fendu === 'f' && c3.hud, c3);
    ok(
      'lot C · vaincu : étape 4, ouvrir le Colisée (bâti, le masque en trophée, gros cadeau)',
      c3.fini &&
        c3.e3 === 'agir' &&
        c3.lieu3 === 'colisee' &&
        c3.agir &&
        c3.ch5 &&
        c3.colisee === 'bati' &&
        c3.masque === 1 &&
        c3.or >= 4000,
      c3
    );
    ok(
      'lot C · Colisée : un combat par semaine, plus dur',
      c3.go && c3.max2 > c1.max1 && c3.n === 1 && /semaine/.test(c3.sem),
      c3
    );
    ok('lot C · à 2 joueurs, sa vie monte', c3.j === 2 && c3.max3 > c3.max2 * 1.2, c3);
    await p.evaluate(() => __g().lcDev('lc:raz'));
    await img(4);
    ok('lot C · aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  // ---------------------------------------------------------------- lot D : tout compte pour le crew (un serveur factice dans la page : moi le chef, Bob le pote)
  if (!SEUL || SEUL === 'D') {
    const { p, errs, img } = await mk('max');
    await img(6);
    const d1 = await p.evaluate(() => {
      const g = __g(),
        r = {},
        W = [],
        six = {},
        N = g.NUAGE;
      const pose = (o, k, v) => {
        try {
          Object.defineProperty(o, k, { value: v, configurable: true, writable: true });
        } catch (_) {
          o[k] = v;
        }
      };
      pose(N, 'actif', true);
      pose(N, 'uid', 'moi');
      pose(N, 'etat', 'ok');
      pose(N, 'ecrire', (c, v) => (W.push([c, JSON.parse(JSON.stringify(v))]), Promise.resolve()));
      const recu = () => {
        for (const [c, v] of W.splice(0)) {
          if (!c.includes('/six/')) continue;
          const a = c.split('/six/')[1].split('/');
          if (a.length === 1) six[a[0]] = v;
          else (six[a[0]] = six[a[0]] || {})[a[1]] = v;
        }
        g.l7Recu({ essai: 1, ile: {}, six: JSON.parse(JSON.stringify(six)) });
      };
      g.save.gold = 999999;
      g.matGagner({ az: 50000, mb: 50000 });
      g.save.monCrew = 'ESSAI1';
      g.CREW.home = true;
      g.CREW.membres = { moi: { n: 'Fred' }, pote: { n: 'Bob' } };
      recu();
      r.on = g.l7On();
      r.ldev = g.ldevCol(g.ldDevHtml).length;
      // 1 · l'histoire : qui a aidé ; un pote verse (son geste), l'étape avance chez le chef
      g.lcDev('lc:ch5');
      g.qtChapAide(3);
      r.aideW = !!(six.aide || W.some(w => /six\/aide\/moi$/.test(w[0])));
      recu();
      six.aide.pote = { k: 5, p: 7, nom: 'Bob' };
      six.geste = {
        pote: {
          L: [{ id: 'x1', k: 5, e: 0, quoi: 'verse', o: { or: 1500, az: 300, mb: 300 }, nom: 'Bob' }],
          nom: 'Bob'
        }
      };
      recu();
      r.aides = JSON.stringify(g.l7Aides(5));
      r.geste = g.qtEtape(g.qtChapPorteur()).t;
      recu();
      r.gesteUneFois = g.qtEtape(g.qtChapPorteur()).t;
      // 2 · le vote de la Mairie : moi « a », Bob « b » : égalité, le chef tranche
      g.qtVisVenir(g.QT_CHOIX[0].id, true);
      const v = g.qtS().c.v;
      v.st = 'attend';
      v.t = v.t || Date.now();
      r.voter = g.qtChoisir('a') && v.st === 'attend';
      recu();
      six.vote.pote = { id: v.id, t: v.t, ch: 'b', nom: 'Bob' };
      recu();
      r.votes = JSON.stringify(g.l7Votes());
      g.l7VoteTick();
      r.vote = v.ch === 'a' && v.st !== 'attend';
      // 3 · la quête de la semaine de tous : Bob fait le premier palier, moi un geste : je reçois
      const S = g.qsSem();
      g.qsSemFait(S.D.quoi, 1);
      recu();
      six.sem.pote = { w: S.w, n: S.D.p[0], nom: 'Bob' };
      recu();
      r.pal = g.qsSem().s.pal;
      r.semAide = Object.keys(g.qsSem().s.aide).join();
      // 4 · le coffre du crew
      g.l6DevBatir('coffre', 3);
      const pas = g.L6_T.coffre.pas.or;
      g.l6Coffre('or', 1);
      recu();
      six.coffre.pote = { or: 500, nom: 'Bob' };
      recu();
      r.coffre = g.l7CoffreTotal('or') === pas + 500;
      const or0 = g.save.gold;
      g.l6Coffre('or', -1);
      g.l6Coffre('or', -1);
      recu();
      r.reprendre = g.save.gold - or0 > pas && g.l7CoffreTotal('or') < 500;
      r.coffreVu = [g.save.gold - or0, g.l7CoffreTotal('or'), pas];
      // 5 · l'Arène : un duel contre Bob (il joue « attaque »), le classement
      g.l6DevBatir('arene', 3);
      six.arene = { pote: { w: g.l6Sem(), g: 2, p: 3, c: { attaque: 400 }, nom: 'Bob' } };
      recu();
      r.potes = g.l7Potes().length;
      r.duel = g.l7DuelPote('pote');
      for (let i = 0; i < 5 && g.L6.duel && !g.L6.duel.fin; i++) g.l6DuelCoup('parade', () => 0.5);
      r.duelFin = g.L6.duel && g.L6.duel.fin;
      recu();
      r.classement = g
        .l7Classement()
        .map(x => x.nom + ':' + x.g)
        .join();
      // 6 · le gardien à deux : Bob est dans le combat, ses coups comptent
      g.lcDev('lc:boss');
      g.CREW.membres = { moi: {}, pote: {} };
      six.gard = { pote: { d: 0, t: Date.now(), nom: 'Bob' } };
      recu();
      g.lcDebut('histoire');
      r.n = g.LC.n;
      const vie0 = g.LC.vie;
      six.gard.pote = { d: 1000, t: Date.now(), nom: 'Bob' };
      recu();
      g.l7GardTick(performance.now());
      r.coupBob = Math.round(vie0 - g.LC.vie);
      g.lcFin(false);
      // 7 · chez le pote : il joue les lots sur l'île d'essai rejointe ; l'île (bâtiments, suites) vient du chef ; son versement part au chef
      g.lcDev('lc:ch5');
      const P = g.l7IlePack(),
        ess0 = window.ESSAI.essai;
      Object.assign(g.CREW, { home: false, on: true, role: 'membre', code: 'ESSAI1' });
      g.VISIT.on = true;
      pose(window.ESSAI, 'essai', () => ({ sorte: 'pote' }));
      r.vieIci = g.vieIci();
      r.pote = g.l7Pote() && g.l7PoteIci({ sorte: 'pote' }) && !g.l7PoteIci({ sorte: 'mien' });
      const lc = g.l3B('coffre').l;
      g.l3B('coffre').l = 0;
      g.qtS().fx = [];
      g.l7IleApplique(P);
      r.ileDuChef = lc > 0 && g.l3B('coffre').l === lc;
      const e0 = g.qtEtape(g.qtChapPorteur()).t;
      g.qtChapVerser();
      // il bâtit chez le chef : il paie, le chantier part au chef
      g.l3B('forge').fin = 0;
      g.l3B('forge').l = Math.min(5, g.l3B('forge').l);
      const lf = g.l3B('forge').l;
      r.batirPote = g.l3Batir('forge');
      const gb = W.filter(w => /six\/geste\/moi$/.test(w[0])).pop();
      r.gesteBatir = !!(gb && gb[1].L.some(x => x.quoi === 'batir' && x.o.b === 'forge' && x.o.l === lf + 1));
      r.gestePote =
        e0 === 'contribuer' &&
        g.qtEtape(g.qtChapPorteur()).t === 'contribuer' &&
        W.some(w => /six\/geste\/moi$/.test(w[0]));
      g.VISIT.on = false;
      pose(window.ESSAI, 'essai', ess0);
      Object.assign(g.CREW, { home: true, on: false, role: '' });
      g.l3B('forge').fin = 0;
      g.l3B('forge').l = lf;
      six.geste = { pote: { L: [{ id: 'b1', quoi: 'batir', o: { b: 'forge', l: lf + 1 }, nom: 'Bob' }], nom: 'Bob' } };
      recu();
      r.chefBatit = g.l3B('forge').fin > 0;
      g.l3B('forge').fin = 0;
      recu();
      r.uneFois = !(g.l3B('forge').fin > 0);
      pose(N, 'actif', false);
      r.horsLigne = !g.l7On();
      return r;
    });
    ok('lot D · le DEV du lot ; en ligne sur l’île d’essai, le lot est là', d1.on && d1.ldev >= 2, d1);
    ok(
      'lot D · histoire : qui a aidé (moi et Bob), le versement de Bob fait avancer l’étape chez le chef, une seule fois',
      d1.aideW && /Bob/.test(d1.aides) && d1.geste === 'expedition' && d1.gesteUneFois === 'expedition',
      d1
    );
    ok('lot D · vote de la Mairie : mon vote attend, égalité : le chef tranche', d1.voter && d1.vote, d1);
    ok(
      'lot D · quête de la semaine de tous : le palier de Bob me paie (j’ai aidé)',
      d1.pal >= 1 && /Bob/.test(d1.semAide),
      d1
    );
    ok('lot D · coffre du crew : la somme de tous, on peut reprendre ce que Bob a mis', d1.coffre && d1.reprendre, d1);
    ok(
      'lot D · Arène : duel contre Bob, classement de la semaine',
      d1.potes === 1 &&
        d1.duel &&
        d1.duelFin === 1 &&
        /Fred|Joueur|:1/.test(d1.classement) &&
        /Bob:2/.test(d1.classement),
      d1
    );
    ok(
      'lot D · gardien à deux : sa vie compte 2 joueurs, les coups de Bob comptent',
      d1.n === 2 && d1.coupBob === 1000,
      d1
    );
    ok(
      'lot D · le pote : joue les lots, l’île vient du chef, son versement part au chef',
      d1.pote && d1.vieIci && d1.ileDuChef && d1.gestePote,
      d1
    );
    ok(
      'lot D · le pote bâtit et améliore chez le chef (il paie, le chantier démarre chez le chef, une seule fois)',
      d1.batirPote && d1.gesteBatir && d1.chefBatit && d1.uneFois,
      d1
    );
    ok('lot D · hors ligne : rien ne part', d1.horsLigne, d1);
    await img(4);
    ok('lot D · aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  await b.close();
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  process.exit(rate ? 1 : 0);
})();
