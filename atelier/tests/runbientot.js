// (le livre, lot 3 « les bâtiments “Bientôt” et la nouvelle économie », lobby/bientot*.js) ≈ 1 min : ./mktest.sh puis node tests/runbientot.js
// Le moteur d'aperçu des tests. 1) une vraie île : rien ne change ; 2) l'île d'essai au maximum : le plan (les 32 chantiers des 22 sortes, recalés, sans rien gêner), les pages
// « Bientôt », les noms et les niveaux, la Mine d'Alzium, le Moulin et la Serre (bâtir, produire, ramasser, améliorer), le marchand ambulant, le siège du crew, la boutique de
// l'Atelier, le butin, le bouton DEV qui éteint tout.   SEUL=vraie|essai pour n'en lancer qu'une partie ; PLAN=1 affiche la table des places.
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
  const mk = async essai => {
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
    const S = { shards: 300, lv: {}, hwAll: 1, dev: false, devOk: true, gold: 50000, az: 5000, mb: 20000 };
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
    });
    return { p, errs, ctx };
  };
  const seul = process.env.SEUL || '';
  // ------------------------------------------------------------------ 1) une vraie île : rien ne change
  if (!seul || seul === 'vraie') {
    const { p, errs, ctx } = await mk('');
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const g = __g();
      g.batOuvrir('marchand');
      const lignes = Array.from(document.querySelectorAll('#batV .pm-l')).length,
        txt = document.querySelector('#batV').textContent;
      g.batFermer();
      return {
        on: g.l3On(),
        root: !!g.LM.root,
        mine: g.CAT.mine.n,
        lvMine: g.CAT.mine.lv,
        lvTav: g.CAT.taverne.lv,
        l3: g.save.l3 === undefined,
        u: g.HV.mine.u,
        bourse: /Bourse de départ/.test(txt) && /Éclats/.test(txt) && !/ambulant/.test(txt),
        lignes,
        dev: g.l3Dev('l3:bati') && g.save.l3 === undefined
      };
    });
    ok('vraie île : le lot est éteint, rien à l’écran, rien dans la sauvegarde', !r.on && !r.root && r.l3 && r.dev, r);
    ok(
      'vraie île : Mine d’étoiles, en or, aux niveaux d’avant',
      /toiles/.test(r.mine) && r.u === 'or' && r.lvMine === 2 && r.lvTav === 3,
      r
    );
    ok('vraie île : le Marchand d’avant', r.bourse, r.lignes);
    ok('vraie île : aucune erreur', !errs.length, errs.slice(0, 3));
    await ctx.close();
  }
  // ------------------------------------------------------------------ 2) l'île d'essai au maximum
  if (!seul || seul === 'essai') {
    const { p, errs, ctx } = await mk('max');
    await p
      .waitForFunction(() => __g().l3On() && Object.keys(__g().LM.sites).length >= 31, null, { timeout: 60000 })
      .catch(() => {});
    // (V25.4) l'île au maximum a déjà bâti les places : on repart des chantiers
    await p.evaluate(() => {
      __g().l3Dev('l3:raz');
      __g().lbDev('lb:raz');
    });
    await p.waitForTimeout(500);
    await p.waitForFunction(() => Object.keys(__g().LM.sites).length >= 31, null, { timeout: 60000 }).catch(() => {});
    const plan = await p.evaluate(() => {
      const g = __g(),
        P = g.l3Plan(),
        gene = [];
      for (const S of P) {
        if (S.cercle) continue;
        for (const B of g.save.vil) {
          const C = g.CAT[B.t];
          if (C && C.up && Math.hypot(S.x - B.x, S.z - B.z) < g.rOf(B) + S.rc + 5) gene.push(S.id + '/' + B.t);
        }
        for (const O of P)
          if (O !== S && !O.cercle && Math.hypot(S.x - O.x, S.z - O.z) < S.rc + O.rc + 5) gene.push(S.id + '/' + O.id);
        // (V20) son propre chemin arrive jusqu'à la porte : on regarde seulement s'il entre dans les obstacles
        if (((g.LM.sites[S.id] || {}).obs || []).some(o => o[3] === undefined && g.payNearRoad(o[0], o[1], o[2] - 3.2)))
          gene.push(S.id + '/chemin');
        if (g.hAt(S.x, S.z) < -0.3) gene.push(S.id + '/eau');
        if (Math.hypot(S.x, S.z) > g.RI - S.rc - 5) gene.push(S.id + '/bord');
      }
      return {
        n: P.length,
        sortes: g.L3_SORTES.length,
        tous:
          g.L3_SORTES.flat().sort().join() ===
          g.L3_BAT.map(D => D.id)
            .sort()
            .join(),
        force: P.filter(S => S.force).map(S => S.id),
        gene,
        dep: P.map(S => [S.id, Math.round(S.x), Math.round(S.z), Math.round(S.dep || 0)]),
        max: Math.max(...P.map(S => S.dep || 0)),
        sites: Object.keys(g.LM.sites).length,
        obs: g.LM.obs.length,
        RI: Math.round(g.RI),
        vil: g.save.vil.filter(B => g.CAT[B.t].up).map(B => [B.t, Math.round(B.x), Math.round(B.z)])
      };
    });
    if (process.env.PLAN) console.log(JSON.stringify(plan.dep), 'RI', plan.RI);
    ok(
      'le plan : 32 chantiers pour 22 sortes, tous dans la boutique',
      plan.n === 32 && plan.sortes === 22 && plan.tous,
      [plan.n, plan.sortes]
    );
    ok('le plan : chacun a trouvé une place libre', !plan.force.length, plan.force);
    ok(
      'le plan : ni bâtiment, ni chemin, ni eau, ni bord, ni autre chantier',
      !plan.gene.length,
      plan.gene.slice(0, 8)
    );
    ok(
      'le plan : personne ne s’est décalé de plus de 150 m (19/12 : 150 m pour un bâtiment refait au dernier essai)',
      plan.max <= 150,
      Math.round(plan.max)
    );
    ok(
      'sur l’île : les 31 chantiers sont posés (le Port est au lot 5), avec leurs ronds de collision',
      plan.sites === 31 && plan.obs >= 32,
      [plan.sites, plan.obs]
    );
    const avant = JSON.stringify(plan.vil);
    // les pages « Bientôt »
    const pg = await p.evaluate(() => {
      const g = __g(),
        o = {};
      g.l3PageOuvrir('colisee');
      const el = document.querySelector('#l3V');
      o.vu = !el.hidden;
      o.txt = el.textContent;
      o.etq = g.l3Etiquette({ q: 'colisee' });
      g.l3PageFermer();
      o.ferme = el.hidden;
      o.pan = g.LM.sites.colisee.pl.userData.sg;
      o.etats = g.L3_BAT.map(D => g.l3Etat(D.id)).filter(e => e === 'bientot').length;
      return o;
    });
    ok(
      'la page du Colisée, à bâtir (lot B) : le nom, le rôle, le prix',
      pg.vu &&
        /Colisée des boss/.test(pg.txt) &&
        /à bâtir/.test(pg.txt) &&
        /gardien des nuages/.test(pg.txt) &&
        /Alzium/.test(pg.txt) &&
        pg.ferme,
      pg.txt.slice(0, 160)
    );
    ok(
      'le panneau : À BÂTIR, le nom, sans cadenas ; seuls les 3 terrains sont encore « Bientôt »',
      /^À BÂTIR\|Colisée des boss\|.*\|0$/.test(pg.pan) && pg.etats === 3 && /^Colisée des boss/.test(pg.etq[1]),
      [pg.pan, pg.etats, pg.etq]
    );
    // les noms, les niveaux, la Mine d'Alzium
    const nm = await p.evaluate(() => {
      const g = __g(),
        B = g.save.vil.find(V => V.t === 'mine'),
        az0 = g.save.az,
        or0 = g.save.gold;
      g.save.hv.s.mine = 500;
      const per = g.HV.mine.per(g.lvOf(B)),
        pris = g.hvTake(B);
      g.batOuvrir('mine', '', { B });
      const txt = document.querySelector('#batV').textContent;
      g.batFermer();
      return {
        mine: g.CAT.mine.n,
        mar: g.CAT.marchand.n,
        pal: g.CAT.maison.n,
        lv: [g.CAT.mine.lv, g.CAT.armes.lv, g.CAT.elem.lv, g.CAT.camp.lv, g.CAT.taverne.lv, g.CAT.musee.lv],
        u: g.HV.mine.u,
        per,
        pris,
        az: g.save.az - az0,
        or: g.save.gold - or0,
        txt
      };
    });
    ok(
      'les noms : Mine d’Alzium, Marchand ambulant, Palais du crew',
      nm.mine === 'Mine d’Alzium' && nm.mar === 'Marchand ambulant' && nm.pal === 'Palais du crew',
      nm
    );
    ok(
      'les niveaux d’ouverture : Mine 1, Arsenal, Hall des éléments et Camp 2, Taverne 3, Musée 4',
      JSON.stringify(nm.lv) === '[null,2,2,2,3,4]' ||
        JSON.stringify(nm.lv) === '[undefined,2,2,2,3,4]'.replace('undefined', 'null'),
      nm.lv
    );
    ok(
      'la Mine d’Alzium : sa récolte donne de l’Alzium, plus d’or',
      nm.u === 'Alzium' && nm.pris && nm.az > 0 && nm.or === 0 && /Alzium par partie/.test(nm.txt),
      [nm.per, nm.az, nm.or]
    );
    // le Moulin et la Serre
    const ml = await p.evaluate(async () => {
      const g = __g(),
        o = {},
        att = ms => new Promise(r => setTimeout(r, ms));
      o.e0 = [g.l3Etat('moulin'), g.l3Etat('serre')];
      o.prix = g.l3Prix('moulin', 1);
      const or0 = g.save.gold;
      o.batir = g.l3Batir('moulin') && g.l3Batir('serre');
      o.paye = or0 - g.save.gold;
      o.e1 = [g.l3Etat('moulin'), g.l3Etat('serre')];
      o.deux = g.l3Batir('moulin'); // pas deux chantiers à la fois
      await att(900);
      o.pan = g.LM.sites.moulin.pl ? g.LM.sites.moulin.pl.userData.sg : '';
      g.l3Dev('l3:finir');
      await att(900);
      o.e2 = [g.l3Etat('moulin'), g.l3Etat('serre')];
      o.modele = !g.LM.sites.moulin.pl && !!g.LM.sites.moulin.lab;
      // trois heures passent
      for (const k of ['moulin', 'serre']) g.l3B(k).t -= 3 * 3.6e6;
      g.l3Pousse();
      o.res = [Math.floor(g.l3B('moulin').r), Math.floor(g.l3B('serre').r)];
      o.taux = [g.l3Taux('moulin'), g.l3Taux('serre')];
      // cent heures : le plafond
      for (const k of ['moulin', 'serre']) g.l3B(k).t -= 100 * 3.6e6;
      g.l3Pousse();
      o.plein = [
        Math.floor(g.l3B('moulin').r),
        g.l3Plafond('moulin'),
        Math.floor(g.l3B('serre').r),
        g.l3Plafond('serre')
      ];
      const or1 = g.save.gold,
        e1 = g.save.sh[g.tHero];
      o.rec = [g.l3Recolter('moulin'), g.l3Recolter('serre')];
      o.gain = [g.save.gold - or1, g.save.sh[g.tHero] - e1];
      g.l3PageOuvrir('moulin');
      o.page = document.querySelector('#l3V').textContent;
      g.l3PageFermer();
      // améliorer
      o.amel = g.l3Batir('moulin');
      g.l3Dev('l3:finir');
      o.l = g.l3B('moulin').l;
      o.taux2 = g.l3Taux('moulin');
      o.etq = g.l3Etiquette({ q: 'moulin' });
      return o;
    });
    ok(
      'le Moulin et la Serre : à bâtir, puis en chantier (payé), un seul chantier à la fois',
      ml.e0.join() === 'abatir,abatir' &&
        ml.batir &&
        ml.paye === 2 * ml.prix.or &&
        ml.e1.join() === 'chantier,chantier' &&
        !ml.deux,
      [ml.e0, ml.paye, ml.e1]
    );
    ok('le panneau du chantier : EN CHANTIER, sans cadenas', /^EN CHANTIER\|Moulin\|.*\|0$/.test(ml.pan), ml.pan);
    ok('chantier fini : le bâtiment remplace le chantier', ml.e2.join() === 'bati,bati' && ml.modele, ml.e2);
    ok(
      'ils produisent avec le temps (3 heures)',
      ml.res[0] === ml.taux[0] * 3 && ml.res[1] === ml.taux[1] * 3 && ml.taux[0] > 0,
      [ml.res, ml.taux]
    );
    ok('la réserve plafonne à 8 heures', ml.plein[0] === ml.plein[1] && ml.plein[2] === ml.plein[3], ml.plein);
    ok(
      'ramasser : le Moulin donne de l’or, la Serre des éclats',
      ml.rec[0] === ml.gain[0] && ml.rec[1] === ml.gain[1] && ml.gain[0] > 0 && ml.gain[1] > 0,
      ml.gain
    );
    ok(
      'le panneau du Moulin : Récolte, Améliorer',
      /Récolte/.test(ml.page) && /Améliorer/.test(ml.page) && /or par heure/.test(ml.page),
      ml.page.slice(0, 120)
    );
    ok(
      'améliorer : niveau 2, il produit plus',
      ml.amel && ml.l === 2 && ml.taux2 > ml.taux[0] && /niv\. 2/.test(ml.etq[1]),
      [ml.l, ml.taux2]
    );
    // le marchand ambulant
    const ma = await p.evaluate(() => {
      const g = __g(),
        o = {},
        O = g.l3Offres();
      o.n = O.length;
      o.rares = O.filter(x => x.rare).length;
      o.memes = JSON.stringify(g.l3Offres().map(x => x.id)) === JSON.stringify(O.map(x => x.id));
      g.batOuvrir('marchand');
      o.txt = document.querySelector('#batV').textContent;
      g.batFermer();
      const c = O.find(x => !x.rare && !x.don.bourse),
        r = O.find(x => x.rare),
        inv0 = JSON.stringify(g.save.inv || {}),
        st0 = [
          g.save.gold,
          g.save.az,
          g.save.mb,
          g.save.sh[g.tHero],
          JSON.stringify(g.save.vie && g.save.vie.pl),
          JSON.stringify(g.l3S())
        ];
      o.a1 = g.l3Acheter(c.id);
      o.a2 = g.l3Acheter(c.id); // une fois par jour
      o.aR = g.l3Acheter(r.id);
      o.change =
        JSON.stringify([
          g.save.gold,
          g.save.az,
          g.save.mb,
          g.save.sh[g.tHero],
          JSON.stringify(g.save.vie && g.save.vie.pl),
          JSON.stringify(g.l3S())
        ]) !== JSON.stringify(st0);
      const s = g.l3S();
      o.rare = [r.id, s.oeufs, s.tenues.length, inv0 !== JSON.stringify(g.save.inv || {})];
      o.pris = [g.l3OffrePrise(c.id), g.l3OffrePrise(r.id)];
      // toutes les offres de la table se donnent sans erreur
      o.toutes = 0;
      for (let j = 0; j < 40; j++) {
        g.l3Dev('l3:jour');
        for (const x of g.l3Offres()) {
          if (x.don.bourse) g.save.boost = 0;
          if (g.l3Acheter(x.id)) o.toutes++;
        }
      }
      o.vues = new Set();
      for (let j = 0; j < 60; j++) {
        g.l3Dev('l3:jour');
        for (const x of g.l3Offres()) o.vues.add(x.id);
      }
      o.vues = o.vues.size;
      o.total = g.L3_OFFRES.communes.length + g.L3_OFFRES.rares.length;
      g.l3Dev('l3:jour');
      o.demain =
        JSON.stringify(g.l3Offres().map(x => x.id)) !== JSON.stringify(O.map(x => x.id)) &&
        !g.l3OffrePrise(g.l3Offres()[0].id);
      return o;
    });
    ok(
      'le marchand ambulant : 4 offres dont une rare, les mêmes toute la journée',
      ma.n === 4 && ma.rares === 1 && ma.memes && /ambulant/.test(ma.txt) && /Rare/.test(ma.txt),
      [ma.n, ma.rares]
    );
    ok(
      'acheter : payé, donné, une seule fois par jour',
      ma.a1 && !ma.a2 && ma.aR && ma.change && ma.pris.join() === 'true,true',
      ma.rare
    );
    ok(
      'la trouvaille rare est gardée (œuf, tenue ou décor dans l’Inventaire)',
      ma.rare[1] + ma.rare[2] > 0 || ma.rare[3],
      ma.rare
    );
    ok(
      'demain : un autre stock ; en 60 jours, toutes les offres de la table passent',
      ma.demain && ma.vues === ma.total && ma.toutes >= 150,
      [ma.vues, ma.total, ma.toutes]
    );
    // le siège du crew
    const si = await p.evaluate(async () => {
      const g = __g(),
        o = {};
      o.d = g.l3Siege();
      g.l3SiegePose('nom', 'Les Écumeurs <b>');
      g.l3SiegePose('bl', 2);
      g.l3SiegePose('c1', 1);
      g.l3SiegePose('c2', 5);
      g.l3SiegePose('adj', 'Léa');
      g.l3SiegePose('adj', 'Tom');
      g.l3SiegePose('adj', 'Zoé'); // deux au plus
      o.s = g.l3Siege();
      await new Promise(r => setTimeout(r, 800));
      o.ban = g.LM.ban.length;
      o.sig = g.LM.banSig;
      g.batOuvrir('maison', 'siege');
      const el = document.querySelector('#batV');
      o.txt = el.textContent;
      o.puces = el.querySelectorAll('.l3-puce').length;
      o.nom = (el.querySelector('#l3Nom') || {}).value;
      const pc = el.querySelector('.l3-puce[data-s="bl"][data-v="6"]');
      if (pc) pc.click();
      o.bl = g.l3Siege().bl;
      g.batFermer();
      o.etq = g.l3Etiquette({ q: 'ban' });
      return o;
    });
    ok(
      'le siège : un nom par défaut, puis le sien (nettoyé)',
      /^Crew de /.test(si.d.nom) && si.s.nom === 'Les Écumeurs b',
      [si.d.nom, si.s.nom]
    );
    ok(
      'le siège : blason, couleurs, deux adjoints au plus',
      si.s.bl === 2 && si.s.c1 === 1 && si.s.c2 === 5 && si.s.adj.join() === 'Léa,Tom',
      si.s
    );
    ok(
      'la bannière flotte : au Palais et sur la Grand-Place, à ses couleurs',
      si.ban === 2 && si.sig.startsWith('2|1|5'),
      [si.ban, si.sig]
    );
    ok(
      'la page du siège : 8 blasons, 16 couleurs, le nom, les invités ; toucher un blason le change',
      si.puces === 24 &&
        si.nom === 'Les Écumeurs b' &&
        /invités/.test(si.txt) &&
        si.bl === 6 &&
        /Écumeurs/.test(si.etq[1]),
      [si.puces, si.bl]
    );
    // l'Atelier des bâtisseurs, le butin, la carte
    const at = await p.evaluate(() => {
      const g = __g(),
        o = {};
      g.batOuvrir('atelier', 'l3');
      const el = document.querySelector('#batV');
      o.rangs = el.querySelectorAll('.l3-nouv .bp-r').length;
      o.bt = el.querySelectorAll('.l3-bt').length;
      o.ok = el.querySelectorAll('.l3-ok').length;
      o.niv = el.querySelectorAll('.l3-niv').length;
      g.batFermer();
      let n = 0,
        mb0 = g.save.mb;
      for (let i = 0; i < 400; i++) if (g.l3Butin(false) > 0) n++;
      o.butin = [n, g.save.mb - mb0];
      const c = document.createElement('canvas');
      c.width = c.height = 200;
      const x = c.getContext('2d');
      g.planGCarte(
        x,
        v => 100 + v * 0.2,
        v => 100 + v * 0.2,
        0.2,
        true
      );
      o.carte = x.getImageData(0, 0, 200, 200).data.some(v => v > 0);
      o.cle = Object.keys(g.save.l3).sort().join();
      return o;
    });
    ok(
      'l’Atelier : 22 nouveaux bâtiments, 3 bâtis (Moulin, Serre, Port), 1 « Bientôt » (le Terrain), rangés par niveau',
      at.rangs === 22 && at.bt === 1 && at.ok === 3 && at.niv === 6,
      at
    );
    ok(
      'le butin : du Marbrufle une partie sur trois environ',
      at.butin[0] > 80 && at.butin[0] < 170 && at.butin[1] > 0,
      at.butin
    );
    ok(
      'la carte : les chantiers y sont ; la sauvegarde : une seule clé, l3',
      at.carte && at.cle === 'az,b,mar,oeufs,siege,six,tenues',
      at.cle
    );
    // rien n'a bougé ; le bouton DEV éteint tout et rallume tout
    const fin = await p.evaluate(async () => {
      const g = __g(),
        o = {},
        att = ms => new Promise(r => setTimeout(r, ms));
      o.vil = JSON.stringify(g.save.vil.filter(B => g.CAT[B.t].up).map(B => [B.t, Math.round(B.x), Math.round(B.z)]));
      const res = g.save.hv.s.mine;
      g.l3Dev('l3:l3');
      await att(700);
      o.off = [
        g.l3On(),
        !!g.LM.root,
        g.LM.obs.length,
        g.CAT.mine.n,
        g.CAT.mine.lv,
        g.CAT.taverne.lv,
        g.HV.mine.u,
        g.BPN.mine[0]
      ];
      o.res = [res, g.save.hv.s.mine];
      g.batOuvrir('marchand');
      o.mar = /Bourse de départ/.test(document.querySelector('#batV').textContent);
      g.batFermer();
      g.l3Dev('l3:l3');
      await att(4500);
      o.on = [g.l3On(), Object.keys(g.LM.sites).length, g.CAT.mine.n, g.l3Etat('moulin'), g.l3B('moulin').l];
      return o;
    });
    ok('les 14 bâtiments en jeu n’ont pas bougé', fin.vil === avant);
    ok(
      'le bouton DEV éteint tout : plus rien à l’écran, les noms et les niveaux d’avant',
      !fin.off[0] &&
        !fin.off[1] &&
        fin.off[2] === 0 &&
        /toiles/.test(fin.off[3]) &&
        fin.off[4] === 2 &&
        fin.off[5] === 3 &&
        fin.off[6] === 'or' &&
        /toiles/.test(fin.off[7]) &&
        fin.mar,
      fin.off
    );
    ok('… et la réserve de la Mine repasse en or', Math.abs(fin.res[1] - fin.res[0] * 4) < 0.01, fin.res);
    ok(
      'rallumé : tout revient, le Moulin est toujours au niveau 2',
      fin.on[0] && fin.on[1] === 31 && fin.on[2] === 'Mine d’Alzium' && fin.on[3] === 'bati' && fin.on[4] === 2,
      fin.on
    );
    ok('île d’essai : aucune erreur', !errs.length, errs.slice(0, 4));
    await ctx.close();
  }
  await b.close();
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  process.exit(rate ? 1 : 0);
})();
