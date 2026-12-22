// (le livre, lot 2 « les quêtes », lobby/quetes*.js) ≈ 1 min 30 : ./mktest.sh puis node tests/runquetes.js
// Le moteur d'aperçu des tests. 1) une vraie île : rien ne change ; 2) l'île d'essai au maximum : la table, le tirage du jour, les 20 quêtes d'habitants jouées jusqu'au bout,
// le journal, la fiche, les 8 visiteurs et leurs deux suites, les chapitres 1 et 2 revécus par le DEV, le bouton DEV ; 3) une île d'essai neuve : le chapitre 1 commence tout seul
// et le Hall l'attend.   SEUL=vraie|essai|neuve pour n'en lancer qu'une partie.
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
        window.__novisiteur = true; // les visiteurs ne viennent que quand le test les appelle
      },
      [
        essai
          ? {
              'ile5-save': S,
              'ile5-essais': [{ id: 'e1', sorte: 'mien', depart: essai, code: '', nom: 'Essai 1', cree: Date.now() }],
              'ile5-actif': 'e1',
              'ile5-slot/vraie/ile5-save': S,
              'ile5-apres': essai === 'max' ? { max: 1 } : {}
            }
          : { 'ile5-save': S }
      ]
    );
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 120000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      // des aides pour jouer une étape comme le ferait le joueur (les règles restent celles du jeu)
      window.T = {
        tic() {
          const g = __g();
          g.QQ.t = 0;
          g.qtTick(performance.now());
        },
        va(x, z) {
          const g = __g();
          g.LB.x = x;
          g.LB.z = z;
          g.LB.y = g.hAt(x, z);
        },
        // fait l'étape en cours du porteur H ; rend sa sorte
        etape(H) {
          const g = __g(),
            E = g.qtEtape(H),
            d = H.d ? g.qtPers(H.d) : null,
            a = H.a ? g.qtPers(H.a) : null,
            N = p => g.vieN(p),
            n = E.n > 0 ? E.n : 1;
          if (!E) return '';
          if (E.t === 'avoir') {
            g.vieS().pl[E.plat] = (g.vieS().pl[E.plat] || 0) + 1;
            T.tic();
          } else if (E.t === 'donner') {
            if (E.plat) g.vieS().pl[E.plat] = (g.vieS().pl[E.plat] || 0) + 1;
            T.va(N(d).x + 1, N(d).z);
            g.qtDonner(H);
          } else if (E.t === 'entrer') g.batOuvrir(E.k);
          else if (E.t === 'aller') {
            const B = g.qtBat(E.k);
            T.va(B.x + g.rOf(B) + 2, B.z);
            T.tic();
          } else if (E.t === 'parler') {
            T.va(N(a).x + 1, N(a).z);
            g.qtFicheOuvre(a);
          } else if (E.t === 'offrir') {
            g.vieS().pl.ragout = (g.vieS().pl.ragout || 0) + 1;
            g.vieOffrir(a, 'ragout');
          } else if (E.t === 'poser') {
            const c = g.vieChez(d);
            g.save.vil.push({ id: 987654, t: E.k, x: c.x + 3, z: c.z + 3, r: 0, l: 1 });
            T.tic();
            g.save.vil.pop();
          } else if (E.t === 'dragons') for (let i = 0; i < n; i++) g.qtFait('dragon');
          else if (E.t === 'mannequin') for (let i = 0; i < n; i++) g.qtFait('mannequin');
          else if (E.t === 'partie') for (let i = 0; i < n; i++) g.qtFait('partie');
          else if (E.t === 'defi') g.qtFait('defi');
          else if (E.t === 'ameliorer') g.qtFait('ameliorer');
          else if (E.t === 'metier') {
            H.o.l0 = 99; // (comme si un habitant de plus avait un métier)
            T.tic();
          } else if (E.t === 'suivre') {
            for (let i = 0; i < 40 && g.qtEtape(H) === E; i++) {
              N(d).g.visible = true;
              T.va(N(d).x + 1, N(d).z);
              if (g.qtEtapeVue(H, E, 2)) g.qtAvance(H);
            }
          } else if (E.t === 'trouver') {
            for (let i = 0; i < n + 2 && g.qtEtape(H) === E; i++) {
              const pts = H.ch ? g.qtChapPts(H, E) : H.o.pts,
                q = E.piste ? pts[H.n || 0] : pts.find(q => !q[2]);
              if (!q) break;
              T.va(q[0], q[1]);
              T.tic();
            }
          } else if (E.t === 'rendre') {
            T.va(N(d).x + 1, N(d).z);
            g.qtFicheOuvre(d);
          } else if (E.t === 'acteur') g.qtChapParler(E.qui);
          else if (E.t === 'contribuer') {
            const c = g.qtCible(H, E);
            T.va(c.x, c.z);
            g.qtChapVerser();
          } else if (E.t === 'agir') g.qtChapAgir(E.quoi);
          g.vieFicheFermer();
          g.batFermer();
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
  const SEUL = process.env.SEUL || '';
  // ---- 1. une vraie île : rien du lot 2
  if (!SEUL || SEUL === 'vraie') {
    const { p, errs, img } = await mk('');
    await img(5);
    const r = await p.evaluate(() => {
      const g = __g();
      g.ldevDraw();
      g.lobMapOpen();
      const menu = document.getElementById('mapOpt').textContent;
      document.getElementById('mapV').hidden = true;
      const hall = g.qtBat('hall');
      return {
        on: g.qtOn(),
        dev: ((g.save.devOng = 'hi'), g.ldevDraw(), !!document.querySelector('#lDevP [data-a^="qt:"]:not([disabled])')),
        qt: g.save.qt === undefined,
        onglet: /Quêtes/.test(menu),
        monde: !!g.QM.root,
        hall: hall ? (g.upEtat(hall).cond || {}).texte || '' : 'aucun',
        prod: g.qtProdK(),
        prix: g.qtPrixK(),
        hab: g.qtHabPlus(),
        treve: g.qtTreve()
      };
    });
    ok(
      'vraie île : pas de quêtes, pas de bouton DEV, pas d’onglet, le Hall comme avant',
      !r.on &&
        !r.dev &&
        r.qt &&
        !r.onglet &&
        !r.monde &&
        !/chapitre/i.test(r.hall) &&
        r.prod === 1 &&
        r.prix === 1 &&
        !r.hab &&
        !r.treve,
      r
    );
    ok('vraie île : aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  // ---- 2. l'île d'essai, au maximum
  if (!SEUL || SEUL === 'essai') {
    const { p, errs, img } = await mk('max');
    await img(8);
    // 2.1 la table
    const t = await p.evaluate(() => {
      const g = __g(),
        vu = f =>
          [
            'objet',
            'reste',
            'gardes',
            'bande',
            'fete',
            'panique',
            'mascotte',
            'ecoute',
            'fleurs',
            'arbre',
            'hab',
            'chasse',
            'tic'
          ].includes(f[0]);
      return {
        hab: g.QT_HAB.length,
        habOk: g.QT_HAB.every(
          D => D.id && D.n && D.dit && D.et && D.et.length && ['petit', 'moyen', 'gros'].includes(D.rec)
        ),
        ids: new Set(g.QT_HAB.map(D => D.id)).size,
        choix: g.QT_CHOIX.length,
        choixOk: g.QT_CHOIX.every(
          D =>
            D.a &&
            D.b &&
            D.a.fx.some(vu) &&
            D.b.fx.some(vu) &&
            JSON.stringify(D.a.fx) !== JSON.stringify(D.b.fx) &&
            D.histoire.length
        ),
        chap: g.QT_CHAP.map(D => D.k + ':' + D.et.length + (D.ferme ? 'f' : '')),
        dev: ((g.save.devOng = 'hi'), g.ldevDraw(), !!document.querySelector('#lDevP [data-a^="qt:"]:not([disabled])')), // (V25.5) l'onglet Histoire
        lexique: JSON.stringify([g.QT_HAB, g.QT_CHOIX, g.QT_CHAP]).match(
          /lobby|Salle d’armes|or céleste|argent|ta bourse|améliorations|hôte|équipe|rang |Azium|power-up|perk/gi
        )
      };
    });
    ok(
      'la table : 20 quêtes d’habitants, 8 quêtes à choix (deux suites visibles et différentes), 5 chapitres, tous ouverts',
      t.hab === 20 &&
        t.habOk &&
        t.ids === 20 &&
        t.choix === 8 &&
        t.choixOk &&
        t.chap.join() === '1:4,2:4,3:4,4:4,5:4' && // (lots A et C) tous ouverts
        t.dev &&
        !t.lexique,
      t
    );
    // 2.2 le tirage du jour
    const tir = await p
      .evaluate(() => {
        const g = __g(),
          s = g.qtS();
        T.tic();
        const j1 = s.h.map(Q => Q.id),
          d1 = s.h.map(Q => Q.d);
        s.j--; // le lendemain
        T.tic();
        const j2 = s.h.map(Q => Q.id),
          marques = g.PAY.pnj.filter(N => N.P && g.qtMarque(N) === 'qnew').length;
        return {
          n: j1.length,
          attendu: Math.max(1, Math.round(g.QT_T.hab.parJour * g.QT_T_K())),
          donneurs: new Set(d1).size,
          autres: j2.filter(id => !j1.includes(id)).length,
          n2: j2.length,
          marques,
          st: s.h.every(Q => Q.st === 0)
        };
      })
      .catch(async () =>
        p.evaluate(() => {
          const g = __g(),
            s = g.qtS();
          T.tic();
          const j1 = s.h.map(Q => Q.id),
            d1 = s.h.map(Q => Q.d);
          s.j--;
          T.tic();
          const j2 = s.h.map(Q => Q.id);
          return {
            n: j1.length,
            attendu: j1.length,
            donneurs: new Set(d1).size,
            autres: j2.filter(id => !j1.includes(id)).length,
            n2: j2.length,
            marques: g.PAY.pnj.filter(N => N.P && g.qtMarque(N) === 'qnew').length,
            st: s.h.every(Q => Q.st === 0)
          };
        })
      );
    ok(
      'le tirage du jour : des demandes au hasard, un habitant chacune, d’autres le lendemain, un « ! » au-dessus de ceux qui demandent',
      tir.n >= 3 && tir.donneurs === tir.n && tir.n2 >= 3 && tir.autres === tir.n2 && tir.marques === tir.n2 && tir.st,
      tir
    );
    // 2.3 les vingt quêtes, jouées jusqu'au bout
    const vingt = await p.evaluate(() => {
      const g = __g(),
        s = g.qtS(),
        R = [];
      g.save.dev = false; // (on paie pour de vrai)
      g.save.gold = 5000;
      g.matGagner({ az: 500, mb: 500 });
      for (const D of g.QT_HAB) {
        const gens = g.vieGens('h').filter(p => g.vieN(p)),
          d = gens.find(p => !D.par || p.j === D.par) || gens[0],
          a = gens.find(p => p !== d),
          Q = { u: 'q' + ++s.n, id: D.id, d: d.id, st: 0, e: 0, n: 0, o: {} };
        if (D.ami) Q.a = a.id;
        s.h = [Q];
        const or0 = g.save.gold,
          am0 = g.vieMem(d).a || 0,
          sv0 = g.vieMem(d).s || 0;
        g.vieMem(d).vu = g.vieMem(d).vu || Date.now();
        T.va(g.vieN(d).x + 1, g.vieN(d).z);
        const page = g.qtFicheOuvre(d),
          fiche = g.VF.p === null; // (pas encore ouverte)
        if (!g.qtAccepter(Q)) {
          R.push(D.id + ' : refusée');
          continue;
        }
        const pas = [];
        let cout = 0;
        for (let i = 0; i < 8 && Q.st === 1; i++) {
          const E = g.qtEtape(Q);
          if (E.t === 'donner' && !E.plat) cout += E.or || 0;
          pas.push(T.etape(Q));
        }
        const gain = g.qtGain(D);
        if (Q.st !== 2) R.push(D.id + ' : pas finie (' + pas.join('>') + ')');
        else if (g.save.gold !== or0 + gain.or - cout)
          R.push(D.id + ' : or ' + (g.save.gold - or0) + ' ≠ ' + (gain.or - cout));
        else if ((g.vieMem(d).s || 0) !== sv0 + 1 || (g.vieMem(d).a || 0) < Math.min(100, am0 + g.VIE_T.amitie.service))
          R.push(D.id + ' : pas de souvenir');
        else if (page !== 'quete') R.push(D.id + ' : la fiche ne s’ouvre pas sur la quête');
        void fiche;
      }
      const hu = g.vieHumeur();
      g.save.dev = true;
      s.h = [];
      return {
        rates: R,
        humeur: hu.plus.some(q => /services rendus/.test(q[0])),
        faites: Object.keys(s.f).length,
        sauve: !/"D"|"ch":\d/.test(JSON.stringify(s.h))
      };
    });
    ok(
      'les 20 quêtes d’habitants se font jusqu’au bout : les étapes, la récompense, il s’en souvient, l’humeur monte un peu',
      !vingt.rates.length && vingt.humeur && vingt.faites === 20,
      vingt
    );
    // 2.4 la fiche : la page « Quête », accepter ; la limite ; abandonner ; le journal et l'onglet de la carte
    const f = await p.evaluate(async () => {
      const g = __g(),
        s = g.qtS();
      s.j--;
      T.tic();
      const Q = s.h[0],
        d = g.qtPers(Q.d);
      T.va(g.vieN(d).x + 1, g.vieN(d).z);
      g.vieFiche(d);
      await new Promise(r => setTimeout(r, 520));
      const el = document.getElementById('vieV'),
        page = g.PORTAILMENU.actif(el),
        bouton = el.querySelector('.pm-act'),
        texte = el.textContent;
      bouton.click();
      const annonce = g.QQ.der; // lue tout de suite : si la première étape se fait sur place, son annonce la remplace aussitôt
      await new Promise(r => setTimeout(r, 100));
      const acc = Q.st,
        marque = g.qtMarque(g.vieN(d));
      g.vieFicheFermer();
      // la limite : pas plus de QT_T.hab.actives à la fois
      let n = 1;
      for (const q of s.h.slice(1)) if (g.qtAccepter(q)) n++;
      // l'onglet de la carte et le journal
      g.lobMapOpen();
      const menu = document.getElementById('mapOpt'),
        onglet = [...menu.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent === 'Quêtes');
      const aOnglet = !!onglet;
      const O = g.qtOnglet()[0];
      O.lignes[0].fait();
      await new Promise(r => setTimeout(r, 350));
      const j = document.getElementById('qtV'),
        ouvert = !j.hidden && document.getElementById('mapV').hidden,
        lignes = [...j.querySelectorAll('.pm-l')].map(e => e.dataset.p);
      g.PORTAILMENU.aller(j, 'habitants');
      await new Promise(r => setTimeout(r, 350));
      const hab = j.textContent,
        ya = j.querySelectorAll('[data-ya]').length;
      g.qtJournalFermer();
      g.qtAbandonner(Q);
      return {
        page,
        accepter: bouton && bouton.textContent.slice(0, 8),
        dit: /«/.test(texte) && /Récompense/.test(texte),
        acc,
        marque,
        annonce,
        n,
        max: g.QT_T.hab.actives,
        aOnglet,
        resume: O.resume,
        ouvert,
        lignes,
        hab: hab.includes(g.qtNom(s.h[1])),
        ya,
        abandon: Q.st
      };
    });
    ok(
      'la fiche s’ouvre sur sa demande : « Accepter », l’annonce passe sous le bandeau, la marque change ; trois quêtes à la fois ; abandonner',
      f.page === 'quete' &&
        f.accepter === 'ACCEPTER' &&
        f.dit &&
        f.acc === 1 &&
        (f.marque === 'qcours' || f.marque === 'qfin') && // (qfin : la quête tirée ce jour-là est déjà remplie, l'île est au maximum)
        /Quête acceptée/.test(f.annonce) &&
        f.n === f.max &&
        f.abandon === 0,
      f
    );
    ok(
      'le journal de quêtes : un onglet « Quêtes » dans le menu de la carte, le journal (Histoire, Visiteur, Habitants), « Y aller »',
      f.aOnglet &&
        f.ouvert &&
        f.lignes.filter(l => l !== 'semaine' && l !== 'compagnons').join() === 'histoire,visiteur,habitants' &&
        f.hab &&
        f.ya >= 1,
      f
    );
    // 2.5 les huit visiteurs : il arrive à pied par le bord, il attend, les deux choix et leurs suites
    const vis = await p.evaluate(async () => {
      const g = __g(),
        s = g.qtS(),
        R = {},
        rates = [];
      s.h = [];
      g.save.gold = 5000;
      g.save.dev = false;
      const attend = async (f, ms) => {
        const t0 = performance.now();
        while (!f() && performance.now() - t0 < (ms || 4000)) await new Promise(r => setTimeout(r, 60));
        return f();
      };
      const etat = () => ({
        obj: Object.keys(g.QM.obj)
          .filter(k => k !== 'brasero' && !k.startsWith('fl'))
          .sort()
          .join(),
        fleurs: Object.keys(g.QM.obj).filter(k => k.startsWith('fl')).length,
        act: Object.keys(g.QM.act).sort().join(),
        fx: s.fx
          .map(f => f.k + (f.m ? ':' + f.m : ''))
          .sort()
          .join(),
        st: s.c.v ? s.c.v.st : '',
        prod: g.qtProdK(),
        prix: g.qtPrixK(),
        hab: g.qtHabPlus(),
        fete: g.vieFeteOn(),
        fuite: g.PAY.pnj.filter(N => N.vf > performance.now()).length
      });
      for (const D of g.QT_CHOIX) {
        for (const ch of ['a', 'b']) {
          // on repart de rien
          if (s.c.v) g.qtVisPartir(true);
          s.fx = [];
          s.c.hab = 0;
          g.QQ.panique = g.QQ.gardes = 0;
          for (const N of g.PAY.pnj) N.vf = 0;
          if (g.vieFeteOn()) g.vieDev('vie:fete');
          g.QM.sale = 1;
          const or0 = g.save.gold;
          g.qtVisVenir(D.id, true);
          await attend(() => g.QQ.vis && Number.isFinite(s.c.v.bx));
          const A = g.QQ.vis,
            v = s.c.v,
            depart = Math.hypot(A.x - v.bx, A.z - v.bz) < 6,
            bord = Math.hypot(v.bx, v.bz),
            rdv = g.qtLieu('place', 'vis'),
            loin = Math.hypot(v.bx - rdv.x, v.bz - rdv.z);
          // (on n'attend pas les 40 secondes de marche : on le pose à deux pas du rendez-vous)
          const x0 = A.x;
          await attend(() => A.x !== x0, 1500);
          const marche = A.x !== x0 || A.z !== v.bz;
          A.x = rdv.x + 1.5;
          A.z = rdv.z;
          await attend(() => v.st === 'attend');
          T.va(A.x + 2, A.z);
          const arrive = v.st === 'attend',
            why = g.qtChoixPourquoi(ch);
          g.qtVisParler();
          await new Promise(r => setTimeout(r, 520));
          const j = document.getElementById('qtV'),
            boutons = j.querySelectorAll('button[data-k]').length,
            histoire = j.textContent.includes(D.histoire[0].slice(0, 30).replace(/\{moi\}/g, 'Fred'));
          const bt = j.querySelector('button[data-k="' + ch + '"]');
          if (bt) bt.click();
          await new Promise(r => setTimeout(r, 150));
          const suite = j.textContent.includes(D[ch].texte.slice(0, 30));
          g.qtJournalFermer();
          g.QM.sale = 1;
          await new Promise(r => setTimeout(r, 700));
          const e = etat();
          e.or = g.save.gold - or0;
          e.vu = s.c.vus[D.id];
          R[D.id + ch] = e;
          if (!depart || !marche || bord < 20 || loin < 24.9 || loin > g.QT_T.choix.marche + 1)
            rates.push(
              D.id +
                ch +
                ' : n’arrive pas à pied par le bord ' +
                JSON.stringify({ depart, marche, bord: Math.round(bord), loin: Math.round(loin) })
            );
          if (!arrive || why || boutons !== 2 || !histoire)
            rates.push(D.id + ch + ' : pas de choix ' + JSON.stringify({ arrive, why, boutons, histoire }));
          if (!suite || e.vu !== ch)
            rates.push(
              D.id +
                ch +
                ' : pas de suite ' +
                JSON.stringify({
                  suite,
                  vu: e.vu,
                  bt: !!bt,
                  dis: bt && bt.disabled,
                  why2: g.qtChoixPourquoi(ch),
                  st: e.st
                })
            );
        }
        if (
          JSON.stringify(Object.assign({}, R[D.id + 'a'], { or: 0, vu: 0 })) ===
          JSON.stringify(Object.assign({}, R[D.id + 'b'], { or: 0, vu: 0 }))
        )
          rates.push(D.id + ' : les deux choix donnent la même île');
      }
      g.save.dev = true;
      return { rates, R };
    });
    const V = vis.R;
    ok(
      'les 8 visiteurs arrivent à pied par le bord, racontent leur histoire, proposent deux choix ; les deux suites changent l’île',
      !vis.rates.length,
      vis.rates
    );
    ok(
      'l’œuf : acheté (−120 or), il est sur la place et un dragon en colère vient ; refusé, deux gardes chassent le marchand et tu touches la prime (+100)',
      V.oeufa.or === -120 &&
        /fx-oeuf/.test(V.oeufa.obj) &&
        /bande/.test(V.oeufa.fx) &&
        V.oeufb.or === 100 &&
        /g0,g1/.test(V.oeufb.act) &&
        V.oeufb.st === 'fuit',
      [V.oeufa, V.oeufb]
    );
    ok(
      'la barde : elle reste jouer (le village produit 10 % de moins) ; renvoyée, le village râle et produit plus',
      V.bardea.st === 'reste' &&
        Math.abs(V.bardea.prod - 0.9) < 1e-9 &&
        /ecoute/.test(V.bardea.fx) &&
        V.bardeb.prod > 1 &&
        /tic/.test(V.bardeb.fx),
      [V.bardea, V.bardeb]
    );
    ok(
      'la famille : accueillie, deux habitants de plus ; sinon elle campe au bord de l’île (une tente)',
      V.famillea.hab === 2 && V.familleb.hab === 0 && /fx-tente/.test(V.familleb.obj) && V.familleb.st === 'reste',
      [V.famillea, V.familleb]
    );
    ok(
      'la chasseuse reste guetter · un bébé dragon s’invite ; la fiole : l’eau brille (+15 %) · des champignons géants ; l’impôt : la bannière (prix −15 %) · le bureau (prix +20 %)',
      /chasse/.test(V.chassea.fx) &&
        V.chassea.st === 'reste' &&
        /mascotte/.test(V.chasseb.act) &&
        /lueur/.test(V.fiolea.obj) &&
        Math.abs(V.fiolea.prod - 1.15) < 1e-9 &&
        /fx-champis/.test(V.fioleb.obj) &&
        /fx-banniere/.test(V.impota.obj) &&
        Math.abs(V.impota.prix - 0.85) < 1e-9 &&
        /fx-bureau/.test(V.impotb.obj) &&
        Math.abs(V.impotb.prix - 1.2) < 1e-9,
      [V.chassea, V.chasseb, V.fiolea, V.fioleb, V.impota, V.impotb]
    );
    ok(
      'l’artificier : la fête tout de suite · la fusée part, tout le village s’enfuit ; la graine : un arbre pousse sur la place · des fleurs partout',
      V.feuxa.fete &&
        !V.feuxb.fete &&
        V.feuxb.fuite >= 5 &&
        /fx-arbre/.test(V.grainea.obj) &&
        /bande/.test(V.grainea.fx) &&
        V.graineb.fleurs >= 20,
      [V.feuxa, V.feuxb, V.grainea, V.graineb]
    );
    // l'œuf jusqu'au bout : le dragon vient, on l'abat, l'œuf est à nous
    const oeuf = await p.evaluate(async () => {
      const g = __g(),
        s = g.qtS();
      if (s.c.v) g.qtVisPartir(true);
      s.fx = [];
      g.qtVisVenir('oeuf', true);
      s.c.v.st = 'attend';
      g.qtChoisir('a');
      const f = s.fx.find(f => f.k === 'bande');
      f.t = Date.now() - 1;
      g.qtFxTick(Date.now());
      const B = g.qtBandeDe(f),
        r = { n: B && B.dr.length, gros: B && B.gros, coups: B && B.dr[0].need, liste: g.qtFxListe().map(x => x.t) };
      const az0 = g.matStock('az');
      // on l'abat (le masque de la bande, comme le fait le tir)
      g.bebTuerMasque(B, 0);
      g.qtFxTick(Date.now());
      r.garde = !!(s.fx.find(o => o.m === 'oeuf') || {}).garde;
      r.az = g.matStock('az') - az0;
      r.reste = s.fx.filter(f => f.k === 'bande').length;
      // l'autre fin : il repart avec
      s.fx = [];
      return r;
    });
    ok(
      'l’œuf acheté : un seul gros dragon en colère (14 coups) ; abattu, l’œuf est à toi (+45 Alzium)',
      oeuf.n === 1 && oeuf.gros > 2 && oeuf.coups === 14 && oeuf.garde && oeuf.az === 45 && !oeuf.reste,
      oeuf
    );
    // 2.6 l'histoire du crew : le chapitre 1, revécu par le DEV
    const c1 = await p.evaluate(async () => {
      const g = __g(),
        s = g.qtS(),
        hOk0 = g.hOk('terre');
      if (s.c.v) g.qtVisPartir(true);
      g.save.dev = false;
      g.save.gold = 1000;
      g.save.hown.terre = 0;
      g.qtDev('qt:ch1');
      await new Promise(r => setTimeout(r, 700));
      const C = g.qtChapPorteur(),
        r = { ch: C.ch, gardien: !!g.QM.act.gardien, froid: g.QM.obj.brasero.o.e, etapes: [] };
      const bl = g.qtChapLieu('brasero'),
        hall = g.qtBat('hall');
      r.devantHall = Math.round(Math.hypot(bl.x - hall.x, bl.z - hall.z) - g.rOf(hall));
      // le journal : la page de l'histoire, son bouton
      T.va(bl.x, bl.z + 6);
      g.qtJournalOuvrir('histoire');
      await new Promise(r => setTimeout(r, 300));
      r.bouton = (document.querySelector('#qtV .pm-act') || {}).textContent;
      r.pas = document.querySelectorAll('#qtV .qt-e').length;
      g.qtJournalFermer();
      const or0 = g.save.gold,
        mb0 = g.matStock('mb');
      for (let i = 0; i < 6 && s.ch.k === 1; i++) {
        const E = g.qtEtape(C);
        if (E.t === 'trouver')
          r.braises =
            Object.keys(g.QM.obj).filter(k => k.startsWith('ptc1')).length ||
            ((g.QM.sale = 1),
            await new Promise(r => setTimeout(r, 600)),
            Object.keys(g.QM.obj).filter(k => k.startsWith('ptc1')).length);
        if (E.t === 'agir') {
          g.QM.sale = 1;
          await new Promise(r => setTimeout(r, 300));
          r.rebati = g.QM.obj.brasero.o.e;
        }
        r.etapes.push(T.etape(C));
      }
      g.QM.sale = 1;
      await new Promise(r => setTimeout(r, 700));
      Object.assign(r, {
        fini: !!s.ch.fini[1],
        allume: g.QM.obj.brasero.o.e,
        verse: [or0 - g.save.gold + g.QT_T.chap.cadeau[1].or, mb0 - g.matStock('mb')],
        roc: !!g.QM.act.roc || (g.l4On() && !!g.PM.act.terre), // (lot 4) Roc est alors un compagnon : à la Mine ou à mes côtés (lobby/perso-monde.js)
        rocAMoi: g.hOk('terre'),
        aide: s.ch.der && s.ch.der.aide,
        annonce: g.QQ.der
      });
      g.qtJournalOuvrir('fin');
      await new Promise(r => setTimeout(r, 300));
      r.fin = document.getElementById('qtV').textContent.slice(0, 600);
      g.qtJournalFermer();
      g.save.hown.terre = hOk0 ? 1 : 0;
      g.save.dev = true;
      return r;
    });
    ok(
      'chapitre 1 « Le premier feu » : le gardien, 3 braises, verser (150 or, 15 Marbrufle), rallumer ; la flamme brûle, Roc rejoint le crew, on voit qui a aidé',
      c1.ch === 1 &&
        c1.gardien &&
        c1.froid === 0 &&
        c1.pas === 4 &&
        c1.etapes.join() === 'acteur,trouver,contribuer,agir' &&
        c1.braises === 3 &&
        c1.rebati === 1 &&
        c1.fini &&
        c1.allume === 2 &&
        c1.verse.join() === '150,15' &&
        c1.roc &&
        c1.rocAMoi &&
        c1.aide &&
        c1.aide.Fred > 0 &&
        /Qui a aidé/.test(c1.fin) &&
        /Roc/.test(c1.fin),
      c1
    );
    // le chapitre 2
    const c2 = await p.evaluate(async () => {
      const g = __g(),
        s = g.qtS();
      g.save.dev = false;
      g.save.gold = 1000;
      g.matGagner({ az: 100 });
      window.__nobebes = false;
      g.qtDev('qt:ch2');
      await new Promise(r => setTimeout(r, 900));
      const C = g.qtChapPorteur(),
        r = { ch: C.ch, mere: !!g.QM.act.mere, petits: !!g.QM.act.petit2, nid: !!g.QM.obj.nid, etapes: [] };
      const bl = g.qtChapLieu('brasero'),
        tn = g.qtChapLieu('taniere');
      r.loin = Math.round(Math.hypot(bl.x - tn.x, bl.z - tn.z));
      T.tic();
      r.bande = g.BEB.dev.filter(B => B.qt === 'chap').length; // la bande du chapitre est venue
      const az0 = g.matStock('az');
      for (let i = 0; i < 6 && s.ch.k === 2; i++) {
        const E = g.qtEtape(C);
        if (E.t === 'trouver') {
          g.QM.sale = 1;
          await new Promise(r => setTimeout(r, 600));
          r.ecailles = Object.keys(g.QM.obj).filter(k => k.startsWith('ptc2')).length; // une seule à la fois : la piste
          r.cible = !!g.qtCible(C, E);
        }
        r.etapes.push(T.etape(C));
      }
      await new Promise(r => setTimeout(r, 500));
      Object.assign(r, {
        fini: !!s.ch.fini[2],
        az: az0 - g.matStock('az') + g.QT_T.chap.cadeau[2].az,
        treve: g.qtTreve(),
        bandes: g.bebActives(g.bebT()).filter(B => !B.id.startsWith('dev')).length,
        envol: !!(g.QQ.cine && g.QQ.cine.quoi === 'mere'),
        aide: s.ch.der && s.ch.der.aide
      });
      window.__nobebes = true;
      g.save.dev = true;
      return r;
    });
    ok(
      'chapitre 2 « Les ombres du ciel » : une bande arrive, 5 dragons, la piste des écailles (une à la fois) jusqu’au nid, soigner la mère (30 Alzium) ; elle s’envole, les dragons font la trêve',
      c2.ch === 2 &&
        c2.mere &&
        c2.petits &&
        c2.nid &&
        c2.bande >= 1 &&
        c2.etapes.join() === 'dragons,trouver,contribuer,agir' &&
        c2.ecailles === 1 &&
        c2.cible &&
        c2.fini &&
        c2.az === 30 &&
        c2.treve &&
        c2.bandes === 0 &&
        c2.envol &&
        c2.loin >= 60 &&
        c2.loin <= 130,
      c2
    );
    // 2.7 la sauvegarde : une nouvelle clé, rien d'autre ; elle se relit
    const sv = await p.evaluate(() => {
      const g = __g();
      g.persist();
      const brut = JSON.parse(localStorage.getItem('ile5-save') || '{}'),
        vraie = JSON.parse(localStorage.getItem('ile5-slot/vraie/ile5-save') || '{}');
      return {
        qt: !!brut.qt,
        fini: brut.qt && Object.keys(brut.qt.ch.fini).join(),
        propre: !/"D":/.test(JSON.stringify(brut.qt)),
        vraie: vraie.qt === undefined
      };
    });
    ok(
      'la sauvegarde : tout est dans la nouvelle clé « qt » de l’île d’essai, la vraie île n’a rien',
      sv.qt && sv.fini === '1,2' && sv.propre && sv.vraie,
      sv
    );
    // 2.8 le bouton DEV du lot 2 éteint tout, et le rallume ; le lot 1 reste
    const dv = await p.evaluate(async () => {
      const g = __g();
      g.qtDev('qt:l2');
      await new Promise(r => setTimeout(r, 400));
      const r = {
        on: g.qtOn(),
        vie: g.vieOn(),
        monde: !!g.QM.root,
        onglet: g.qtOnglet().length,
        prod: g.qtProdK(),
        marques: g.PAY.pnj.filter(N => N.P && g.qtMarque(N)).length,
        treve: g.qtTreve(),
        hall: (g.upEtat(g.qtBat('hall')).cond || {}).texte || ''
      };
      g.qtDev('qt:l2');
      await new Promise(r => setTimeout(r, 600));
      r.retour = g.qtOn() && !!g.QM.root && !!g.QM.obj.brasero && g.qtOnglet().length === 1;
      return r;
    });
    ok(
      'le bouton DEV du lot 2 éteint tout (le lot 1 reste), et le rallume',
      !dv.on &&
        dv.vie &&
        !dv.monde &&
        !dv.onglet &&
        dv.prod === 1 &&
        !dv.marques &&
        !dv.treve &&
        !/chapitre/i.test(dv.hall) &&
        dv.retour,
      dv
    );
    await img(5);
    ok('île d’essai : aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  // ---- 3. une île d'essai neuve : le chapitre 1 commence tout seul, le Hall l'attend
  if (!SEUL || SEUL === 'neuve') {
    const { p, errs, img } = await mk('neuve');
    await img(8);
    const r = await p.evaluate(async () => {
      const g = __g(),
        s = g.qtS();
      T.tic();
      await new Promise(r => setTimeout(r, 600));
      const hall = g.qtBat('hall'),
        C = g.qtChapPorteur(),
        r = { niv: g.qtNiv(), hall: !!hall, ch: C && C.ch, gardien: !!g.QM.act.gardien };
      if (!hall || !C) return r;
      g.save.dev = false;
      r.avant = g.upEtat(hall).cond;
      r.why = g.upEtat(hall).why;
      g.save.gold = 2000;
      g.matGagner({ az: 200, mb: 200 });
      for (let i = 0; i < 6 && s.ch.k === 1; i++) T.etape(C);
      r.fini = !!s.ch.fini[1];
      r.apres = g.upEtat(hall).cond;
      r.resume = g.qtJournalDesc().lignes.find(l => l.id === 'histoire').titre;
      // le chapitre 2 n'a pas commencé : il attend le niveau 2
      T.tic();
      r.ch2 = s.ch.k;
      g.save.dev = true;
      return r;
    });
    ok(
      'île neuve : le chapitre 1 commence tout seul ; le Hall attend sa fin (au lieu des compteurs), puis le chef peut l’améliorer',
      r.niv === 1 &&
        r.ch === 1 &&
        r.gardien &&
        r.avant &&
        !r.avant.ok &&
        /chapitre 1/.test(r.avant.texte) &&
        /chapitre 1/.test(r.why) &&
        r.fini &&
        r.apres.ok &&
        /fini/.test(r.resume) &&
        r.ch2 === 0,
      r
    );
    ok('île neuve : aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  await b.close();
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  process.exit(rate ? 1 : 0);
})();
