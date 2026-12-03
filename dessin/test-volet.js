// Test du volet de la page 3D (étape 4 de l'Atelier pro, 03/12 : dessin/src/js/12-volet.js), comme sur un iPhone 13 et un Pixel 7 (profils
// de Playwright, Chromium, de vrais événements tactiles), en portrait puis en paysage :
// - le volet : page 1 « Catégories » (Récemment d'abord, plus de « Propositions », les propositions dans Créatures), glisser au doigt vers
//   la page 2 « Projets » et revenir (les points suivent ; la liste ne défile pas) ; toucher un point ; toucher un projet montre ses
//   catégories ; une autre île s'ouvre sur sa page 3D, volet en page 1 ;
// - Récemment : 12 au plus, avec leur date, du plus récent au plus ancien ; une retouche fait monter le modèle en tête ;
// - Nouvelle création : le nom obligatoire ; Projet vide, Envoyer un croquis, Dessiner en 2D (Planche s'ouvre sur un dessin neuf déjà rangé
//   dans le projet) ; le projet choisi ensuite ;
// - ＋ Catégorie (nom et icône), Changer de catégorie… puis Catégorie d'origine ; Modifier : la poignée au doigt, renommer et changer
//   l'icône, cacher, supprimer une catégorie créée (pas une du catalogue) ; gardé au rechargement ; un modèle avec « categorie » crée sa tuile ;
// - 44 px partout, rien qui dépasse, aucune erreur.
// Appelé par dessin/test.js (SEUL=volet), qui compte les OK et les ratés.
const { devices } = require('playwright');
const { serveur } = require('./test-outils.js');

module.exports = async function testVolet(chromium, args, note) {
  const srv = await serveur(__dirname);
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch({ args });
  for (const profil of ['iPhone 13', 'iPhone 13 landscape', 'Pixel 7', 'Pixel 7 landscape']) {
    const paysage = profil.includes('landscape');
    const ctx = await b.newContext(Object.assign({}, devices[profil]));
    // sans l'accueil ni la bulle d'aide ; la vitrine ne tourne pas toute seule
    await ctx.addInitScript(() => {
      try {
        sessionStorage.setItem('atelier.accueil', 'vu');
        localStorage.setItem('atelier.aide', '1');
        if (!localStorage.getItem('atelier.vitrine')) localStorage.setItem('atelier.vitrine', 'fixe');
      } catch (_) {}
    });
    // la page d'envoi (GitHub) ne s'ouvre pas vraiment
    await ctx.route('https://github.com/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>envoi</p>' }));
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => {
      if (m.type() === 'error') errs.push(m.text());
    });
    const verifie = (nom, cond, detail) => note('volet ' + profil + ' : ' + nom, cond, detail);
    const ev = (fn, a) => p.evaluate(fn, a);
    const tape = async (sel, attente) => {
      await p.locator(sel).first().tap();
      await p.waitForTimeout(attente || 250);
    };
    const vu = sel => p.locator(sel).first().isVisible();
    const pret = async () => {
      await p.waitForFunction(() => window.VIS && window.VIS.info && window.VIS.page3 && window.VIS.page3.P3.pret, null, { timeout: 60000 });
      await p.waitForTimeout(400);
    };
    const boite = sel =>
      ev(s => {
        const e = document.querySelector(s);
        if (!e) return null;
        const r = e.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height, d: r.right, b: r.bottom };
      }, sel);
    const doigt = async (x0, y0, x1, y1, n = 12) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
      for (let i = 1; i <= n; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n }] });
        await p.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(700);
    };
    // 44 px au moins pour ce qui se touche ; rien ne dépasse de l'écran (le volet : ce qui est sur sa page montrée)
    const mesure = zones =>
      ev(z => {
        const petits = [],
          dehors = [];
        for (const e of document.querySelectorAll(z)) {
          const r = e.getBoundingClientRect();
          if (!e.offsetParent || r.width === 0 || getComputedStyle(e).visibility === 'hidden') continue;
          if (r.right < 0 || r.left > innerWidth) continue;
          const nom = e.id || e.getAttribute('aria-label') || e.className || e.textContent.slice(0, 16);
          if (r.height < 43.5 || r.width < 43.5) petits.push(nom + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
          if (r.left < -1 || r.right > innerWidth + 1) dehors.push(nom);
        }
        if (document.documentElement.scrollWidth > innerWidth + 1) dehors.push('la page');
        const d = document.querySelector('#p3defile');
        if (d.scrollWidth > d.clientWidth + 1) dehors.push('la liste (' + d.scrollWidth + ')');
        return { petits, dehors };
      }, zones);
    const page = () =>
      ev(() => {
        const V = window.VIS.page3,
          d = document.querySelector('#p3pages');
        return {
          page: V.VOLET.page,
          u: Math.round((d.scrollLeft / d.clientWidth) * 100) / 100,
          titre: document.querySelector('#p3vtitre').textContent,
          point: (document.querySelector('.p3point.actif') || {}).dataset.p,
          y: Math.round(document.querySelector('#p3defile').scrollTop)
        };
      });

    await p.goto(base + 'index.html#m=hero.braise');
    await pret();

    // ---------------------------------------------------------------- page 1 : les catégories, Récemment d'abord, plus de Propositions
    const c1 = await ev(() => {
      const C = window.VIS.page3.categories(),
        T = [...document.querySelectorAll('#p3tuiles .p3tuile')];
      const cre = C.find(k => k.g === 'Créatures');
      return {
        titre: document.querySelector('#p3vtitre').textContent,
        tuiles: T.map(t => t.dataset.g || t.id),
        g: C.map(k => k.g),
        noms: C.map(k => k.nom),
        creatures: cre ? cre.L.map(e => e.id) : [],
        allumee: T.filter(t => t.classList.contains('actif')).map(t => t.dataset.g)
      };
    });
    verifie(
      'page 1 « Catégories · Île céleste » : Récemment d’abord, les catégories, « ＋ Catégorie » au bout ; la tuile allumée : Héros',
      /^Catégories · Île céleste$/i.test(c1.titre) &&
        c1.tuiles[0] === '@recent' &&
        c1.tuiles[c1.tuiles.length - 1] === 'p3ajoutcat' &&
        c1.tuiles.slice(0, -1).join('|') === c1.g.join('|') &&
        c1.allumee.join() === 'Héros',
      JSON.stringify(c1)
    );
    verifie(
      'plus de « Propositions » : les dragons et les requins dans « Créatures »',
      !c1.noms.some(n => /Proposition/.test(n)) &&
        ['dragon.feu', 'dragon.feu.v2', 'requin.eau', 'requin.eau.lisse', 'requin.six'].every(id => c1.creatures.includes(id)),
      JSON.stringify(c1.creatures)
    );
    let m = await mesure('#p3 button,#v3 button');
    verifie('page 1 : 44 px au moins, rien ne dépasse', !m.petits.length && !m.dehors.length, JSON.stringify(m));

    // ---------------------------------------------------------------- Récemment : 12 au plus, datés, du plus récent au plus ancien
    await tape('.p3tuile[data-g="@recent"]', 300);
    const rec = await ev(() => {
      const k = window.VIS.page3.categories()[0];
      return {
        n: k.L.length,
        q: k.L.map(e => e.q),
        lignes: [...document.querySelectorAll('#p3lignes .alig')].map(l => ({ r: l.dataset.r, date: (l.querySelector('.p3date') || {}).textContent || '' })),
        r: k.L.map(e => e.r)
      };
    });
    verifie(
      'Récemment : 12 au plus, chacun avec sa date, du plus récent au plus ancien',
      rec.n >= 3 &&
        rec.n <= 12 &&
        rec.q.every((q, i) => !i || q <= rec.q[i - 1]) &&
        rec.lignes.length === rec.n &&
        rec.lignes.every(l => /^(à l’instant|il y a \d+ (min|h)|hier|\d{1,2} [a-zéû]+\.?( \d{4})?)$/.test(l.date)) &&
        rec.lignes.map(l => l.r).join() === rec.r.join(),
      JSON.stringify(rec)
    );
    // une retouche sur ce téléphone fait monter le modèle en tête (le Chalet de mine, d'habitude pas dans Récemment)
    const monte = await ev(() => {
      const V = window.VIS.page3;
      V.RET.local['vil.mine'] = {
        cle: 'vil.mine',
        page: 'index.html',
        nom: 'test',
        variantes: { a: { quand: new Date().toISOString(), pieces: {}, ajouts: [] } }
      };
      V.rafraichir();
      const k = V.categories()[0],
        premier = document.querySelector('#p3lignes .alig');
      delete V.RET.local['vil.mine'];
      return { r: k.L[0].r, ligne: premier && premier.dataset.r, date: premier && premier.querySelector('.p3date').textContent };
    });
    await ev(() => window.VIS.page3.rafraichir());
    verifie(
      'une retouche fait monter le modèle en tête de Récemment (« à l’instant »)',
      monte.r === 'index.html|vil.mine' && monte.ligne === monte.r && monte.date === 'à l’instant',
      JSON.stringify(monte)
    );
    // ◀ ▶ dans Récemment : les récents, l'un après l'autre
    await tape('#p3lignes .alig >> nth=1 >> .amod', 500);
    await p.waitForFunction(() => !window.VIS.rangement.CHG.it, null, { timeout: 30000 });
    await tape('#suiv', 500);
    await p.waitForFunction(() => !window.VIS.rangement.CHG.it, null, { timeout: 30000 });
    verifie(
      '▶ dans Récemment : le récent suivant',
      (await ev(() => 'index.html|' + window.VIS.etat.it.id)) === rec.r[2] && (await ev(() => window.VIS.page3.P3.cat)) === '@recent',
      await ev(() => window.VIS.etat.it.id)
    );
    await ev(() => window.VIS.afficher('hero.braise', { recentrer: true }));
    await tape('.p3tuile[data-g="Héros"]', 300);

    // ---------------------------------------------------------------- glisser au doigt vers la page 2, et revenir
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    const pv = await boite('#p3tuiles');
    const yG = pv.y + Math.min(60, pv.h / 2);
    const avant = await page();
    await doigt(pv.x + pv.w * 0.85, yG, pv.x + pv.w * 0.15, yG + 4);
    const apres = await page();
    verifie(
      'glisser vers la gauche : la page 2 « Projets », les points suivent, la liste ne défile pas',
      avant.page === 0 && apres.page === 1 && apres.u === 1 && /^Projets$/i.test(apres.titre) && apres.point === '1' && apres.y === avant.y,
      JSON.stringify({ avant, apres })
    );
    const prj = await ev(() => [...document.querySelectorAll('#p3projets .p3tuile')].map(t => t.id || t.dataset.p));
    verifie(
      'page 2 : « ＋ Nouvelle création » d’abord, puis les trois îles (Île céleste allumée)',
      prj[0] === 'p3nouvelle' &&
        prj.slice(1, 4).join() === 'index.html,ile.html,toit.html' &&
        (await ev(() => document.querySelector('.p3prj[data-p="index.html"]').classList.contains('actif'))),
      JSON.stringify(prj)
    );
    m = await mesure('#p3 button');
    verifie('page 2 : 44 px au moins, rien ne dépasse', !m.petits.length && !m.dehors.length, JSON.stringify(m));
    const pv2 = await boite('#p3projets');
    // un doigt qui monte sur le volet fait défiler la liste, pas le volet
    const y0 = (await page()).y;
    await doigt(pv2.x + pv2.w / 2, pv2.y + pv2.h - 10, pv2.x + pv2.w / 2 + 3, pv2.y + pv2.h - 130);
    const haut = await page();
    verifie('un doigt qui monte sur le volet fait défiler la liste, pas le volet', haut.page === 1 && haut.u === 1 && haut.y > y0, JSON.stringify({ y0, haut }));
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    await p.waitForTimeout(200);
    const pv3 = await boite('#p3projets');
    await doigt(pv3.x + pv3.w * 0.15, pv3.y + 40, pv3.x + pv3.w * 0.85, pv3.y + 44);
    const retour = await page();
    verifie('glisser vers la droite : retour à la page 1', retour.page === 0 && retour.u === 0 && retour.point === '0' && /^Catégories/i.test(retour.titre), JSON.stringify(retour));
    // toucher un point mène à sa page
    await tape('.p3point[data-p="1"]', 900);
    const parPoint = await page();
    await tape('.p3point[data-p="0"]', 900);
    verifie('toucher un point mène à sa page', parPoint.page === 1 && parPoint.u === 1 && (await page()).u === 0, JSON.stringify(parPoint));

    // ---------------------------------------------------------------- un projet : ses catégories ; puis cette île
    const pid = await ev(() => {
      const R = window.VIS.rangement,
        pr = R.nouveauProjet('Forêt', 1);
      for (const r of ['index.html|nat.pin1', 'index.html|nat.souche', 'index.html|hero.roc', 'toit.html|hero.roc']) R.basculerProjet(pr, r);
      window.VIS.page3.rafraichir();
      return pr.id;
    });
    await tape('.p3point[data-p="1"]', 900);
    await tape('.p3prj[data-p="p:' + pid + '"]', 900);
    const dansPrj = await ev(() => ({
      ctx: window.VIS.page3.P3.ctx,
      page: window.VIS.page3.VOLET.page,
      titre: document.querySelector('#p3vtitre').textContent,
      g: window.VIS.page3.categories().map(k => k.g),
      it: window.VIS.etat.it.id
    }));
    verifie(
      'toucher un projet : la page 1 sur ses catégories (Décor, Héros, l’autre île) ; la vitrine sur un de ses modèles',
      dansPrj.ctx === 'p:' + pid &&
        dansPrj.page === 0 &&
        /^Catégories · Forêt$/i.test(dansPrj.titre) &&
        ['Décor', 'Héros', 'Dernier Toit'].every(g => dansPrj.g.some(x => x.includes(g))) &&
        ['nat.pin1', 'nat.souche', 'hero.roc'].includes(dansPrj.it),
      JSON.stringify(dansPrj)
    );
    await tape('.p3point[data-p="1"]', 900);
    await tape('.p3prj[data-p="index.html"]', 900);
    verifie('toucher cette île : retour à ses catégories', (await ev(() => window.VIS.page3.P3.ctx)) === '' && (await page()).page === 0);

    // ---------------------------------------------------------------- Nouvelle création : le nom obligatoire, puis les trois façons
    const nbP = () => ev(() => window.VIS.rangement.RG.projets.length);
    await tape('.p3point[data-p="1"]', 900);
    await tape('#p3nouvelle', 400);
    const feuille = await ev(() => ({
      titre: document.querySelector('#mment b').textContent,
      gris: document.querySelector('#mmcorps p.mmgris').textContent,
      clavier: document.activeElement && document.activeElement.id === 'mmnom',
      couleurs: document.querySelectorAll('#mmcorps .mmcouleurs button').length,
      lignes: [...document.querySelectorAll('#mmcorps .mmgros')].map(x => x.id)
    }));
    m = await mesure('#mmenu button,#mmenu a,#mmenu input');
    verifie(
      'Nouvelle création : le titre, la ligne grise, le nom (clavier ouvert), 6 couleurs, les trois façons de commencer ; 44 px',
      feuille.titre === 'Nouvelle création' &&
        feuille.gris === 'Un nouveau projet, pour ranger tout ce que tu vas faire dedans.' &&
        feuille.clavier &&
        feuille.couleurs === 6 &&
        feuille.lignes.join() === 'mmnv2d,mmnvcroquis,mmnvvide' &&
        !m.petits.length &&
        !m.dehors.length,
      JSON.stringify({ feuille, m })
    );
    const n0 = await nbP();
    await tape('#mmnvvide', 300);
    verifie(
      'sans nom : rien n’est créé, un mot rouge sous le champ',
      (await nbP()) === n0 && (await vu('#mmenu')) && /nom/.test(await p.locator('#mmerreur').textContent()),
      String(await nbP())
    );
    await p.locator('#mmnom').fill('Mon projet test');
    await tape('#mmcorps .mmcouleurs button >> nth=2', 150);
    await tape('#mmnvvide', 600);
    const vide = await ev(() => {
      const R = window.VIS.rangement.RG,
        pr = R.projets[R.projets.length - 1];
      return {
        nom: pr.nom,
        coul: pr.coul,
        ctx: window.VIS.page3.P3.ctx === 'p:' + pr.id,
        page: window.VIS.page3.VOLET.page,
        feuille: !document.querySelector('#mmenu').hidden,
        msg: (document.querySelector('#p3vide') || {}).textContent || ''
      };
    });
    verifie(
      'Projet vide : créé (nom, couleur), choisi, volet en page 1 ; « Ce projet est vide… »',
      vide.nom === 'Mon projet test' &&
        vide.coul === 2 &&
        vide.ctx &&
        vide.page === 0 &&
        !vide.feuille &&
        vide.msg === 'Ce projet est vide. Ajoute des modèles avec ⋯ › Ajouter au projet, ou dessine en 2D.' &&
        (await vu('#p3dessiner')),
      JSON.stringify(vide)
    );
    // Envoyer un croquis : le projet, puis la page d'envoi (un nouvel onglet)
    await tape('.p3point[data-p="1"]', 900);
    await tape('#p3nouvelle', 400);
    await p.locator('#mmnom').fill('Croquis test');
    const [onglet] = await Promise.all([ctx.waitForEvent('page', { timeout: 8000 }).catch(() => null), p.locator('#mmnvcroquis').tap()]);
    const url = onglet ? onglet.url() : '';
    if (onglet) await onglet.close();
    await p.waitForTimeout(400);
    verifie(
      'Envoyer un croquis : le projet créé et choisi, la page d’envoi ouverte',
      url.startsWith('https://github.com/24hpj7ngmc-sketch/Abtest/upload/main/dessin/images') &&
        (await ev(() => {
          const R = window.VIS.rangement.RG,
            pr = R.projets[R.projets.length - 1];
          return pr.nom === 'Croquis test' && window.VIS.page3.P3.ctx === 'p:' + pr.id;
        })),
      url
    );
    // Dessiner en 2D : le projet, puis Planche sur un dessin neuf, déjà rangé dans ce projet
    await tape('.p3point[data-p="1"]', 900);
    await tape('#p3nouvelle', 400);
    await p.locator('#mmnom').fill('Dessin test');
    await Promise.all([p.waitForURL(/planche\.html/, { timeout: 15000 }).catch(() => null), p.locator('#mmnv2d').tap()]);
    await p.waitForFunction(() => window.PLANCHE && window.PLANCHE.pret && window.PLANCHE.etat().dessin, null, { timeout: 30000 }).catch(() => null);
    await p.waitForTimeout(800);
    const pl = await ev(() => (window.PLANCHE ? window.PLANCHE.etat() : null));
    const urlPl = p.url();
    await p.goBack();
    await pret();
    const rangé = await ev(() => {
      const R = window.VIS.rangement.RG,
        pr = R.projets.find(x => x.nom === 'Dessin test');
      return { m: pr ? pr.m : [], ctx: pr && window.VIS.page3.P3.ctx === 'p:' + pr.id };
    });
    verifie(
      'Dessiner en 2D : Planche s’ouvre sur un dessin neuf (titre : le projet), déjà rangé dans le projet ; le projet choisi au retour',
      pl &&
        pl.vue === 'editeur' &&
        pl.dessin.titre === 'Dessin test' &&
        !/neuf=/.test(urlPl) &&
        rangé.m.join() === 'd:' + pl.dessin.id &&
        rangé.ctx,
      JSON.stringify({ pl: pl && pl.dessin, urlPl, rangé })
    );
    await tape('.p3point[data-p="1"]', 900);
    await tape('.p3prj[data-p="index.html"]', 900);

    // ---------------------------------------------------------------- ＋ Catégorie : nom (obligatoire) et icône
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    await tape('#p3ajoutcat', 400);
    const fc = await ev(() => ({
      titre: document.querySelector('#mment b').textContent,
      icones: [...document.querySelectorAll('#mmcorps .mmicones button')].map(b => b.dataset.ic),
      clavier: document.activeElement && document.activeElement.id === 'mmnom'
    }));
    m = await mesure('#mmenu button,#mmenu input');
    await tape('#mmcreer', 200);
    const sansNom = (await vu('#mmenu')) && /nom/.test(await p.locator('#mmerreur').textContent());
    await p.locator('#mmnom').fill('Nouvelle');
    await tape('#mmcorps .mmicones button[data-ic="epee"]', 150);
    await tape('#mmcreer', 500);
    const cree = await ev(() => {
      const t = [...document.querySelectorAll('#p3tuiles .p3tuile')].find(x => x.querySelector('b').textContent === 'Nouvelle');
      const k = window.VIS.page3.categories().find(x => x.nom === 'Nouvelle');
      return t && k ? { g: t.dataset.g, n: t.querySelector('.p3n').textContent, ic: k.ic, L: k.L.length } : null;
    });
    verifie(
      '＋ Catégorie : 16 icônes, le nom obligatoire ; la catégorie apparaît tout de suite, vide, avec son icône ; 44 px',
      fc.titre === 'Nouvelle catégorie' &&
        fc.icones.length === 16 &&
        fc.clavier &&
        sansNom &&
        cree &&
        /^c:\d+$/.test(cree.g) &&
        cree.n === '0' &&
        cree.ic === 'epee' &&
        !m.petits.length,
      JSON.stringify({ fc, cree, m })
    );
    // Changer de catégorie… (⋯ d'une ligne) : le modèle y va ; Catégorie d'origine le ramène
    await tape('#p3lignes .alig[data-r="index.html|hero.braise"] .aopt', 400);
    await tape('#mmcategorie', 400);
    await tape('#mmcorps .mmcat[data-g="' + cree.g + '"]', 500);
    const change = await ev(
      g => window.VIS.page3.categories().map(k => [k.g, k.L.filter(e => e.it).map(e => e.it.id)]).filter(k => k[0] === g || k[0] === 'Héros'),
      cree.g
    );
    await tape('.p3tuile[data-g="' + cree.g + '"]', 300);
    await tape('#p3lignes .alig[data-r="index.html|hero.braise"] .aopt', 400);
    await tape('#mmcategorie', 400);
    await tape('#mmorigine', 500);
    const origine = await ev(() => window.VIS.page3.categories().find(k => k.g === 'Héros').L.some(e => e.id === 'hero.braise'));
    verifie(
      'Changer de catégorie… : Braise passe dans « Nouvelle » ; Catégorie d’origine le remet dans Héros',
      change.find(k => k[0] === cree.g)[1].join() === 'hero.braise' && !change.find(k => k[0] === 'Héros')[1].includes('hero.braise') && origine,
      JSON.stringify(change)
    );

    // ---------------------------------------------------------------- Modifier : ranger au doigt, renommer, l'icône, cacher, supprimer
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    await tape('#p3modifier', 500);
    const mod = await ev(g => {
      const L = [...document.querySelectorAll('#p3tuiles .aorg')];
      const de = x => L.find(l => l.dataset.g === x);
      return {
        lignes: L.map(l => l.dataset.g),
        recentFixe: de('@recent').classList.contains('fixe') && !de('@recent').querySelector('.apoignee'),
        supprCree: !!de(g).querySelector('[data-act="suppr"]'),
        supprCatalogue: L.filter(l => l.dataset.g !== g).some(l => l.querySelector('[data-act="suppr"]')),
        bouton: document.querySelector('#p3modifier').textContent
      };
    }, cree.g);
    m = await mesure('#p3 button,#p3 .apoignee');
    verifie(
      'Modifier : une ligne par catégorie (Récemment en tête, fixe), poignée, crayon, œil ; seule la catégorie créée se supprime ; 44 px',
      mod.lignes[0] === '@recent' && mod.recentFixe && mod.supprCree && !mod.supprCatalogue && mod.bouton === 'Terminé' && !m.petits.length && !m.dehors.length,
      JSON.stringify({ mod, m })
    );
    // la poignée de la 3e ligne (la 2e catégorie après Récemment), glissée au doigt au-dessus de la 2e
    const ordre0 = await ev(() => window.VIS.page3.categories().filter(k => k.g !== '@recent').map(k => k.g));
    const pg = await boite('#p3tuiles .aorg:nth-child(3) .apoignee');
    const l2 = await boite('#p3tuiles .aorg:nth-child(2)');
    await doigt(pg.x + pg.w / 2, pg.y + pg.h / 2, pg.x + pg.w / 2, l2.y + 4, 16);
    const ordre1 = await ev(() => window.VIS.page3.categories().filter(k => k.g !== '@recent').map(k => k.g));
    verifie(
      'la poignée au doigt change l’ordre des tuiles',
      ordre1[0] === ordre0[1] && ordre1[1] === ordre0[0] && ordre1.length === ordre0.length,
      JSON.stringify({ ordre0, ordre1 })
    );
    // renommer Bâtiments en « Maisons », icône arbre
    const gBat = await ev(() => (window.VIS.page3.categories().find(k => k.nom === 'Bâtiments') || {}).g);
    await tape('#p3tuiles .aorg[data-g="' + gBat + '"] [data-act="nom"]', 400);
    await p.locator('#mmnom').fill('Maisons');
    await tape('#mmcorps .mmicones button[data-ic="arbre"]', 150);
    await tape('#mmcreer', 500);
    // cacher Décor (l'œil)
    const gDecor = await ev(() => (window.VIS.page3.categories().find(k => k.nom === 'Décor') || {}).g);
    await tape('#p3tuiles .aorg[data-g="' + gDecor + '"] .aoeil:not([data-act])', 400);
    // supprimer la catégorie créée (avec confirmation) : ses modèles reviennent (elle est vide ici)
    await tape('#p3tuiles .aorg[data-g="' + cree.g + '"] [data-act="suppr"]', 400);
    await tape('#mmsupprimer', 500);
    await tape('#p3modifier', 500);
    const fini = await ev(() => {
      const T = [...document.querySelectorAll('#p3tuiles .p3tuile[data-g]')].map(t => t.querySelector('b').textContent);
      const k = window.VIS.page3.categories().find(x => x.nom === 'Maisons');
      return { T, ic: k && k.ic, modif: window.VIS.page3.VOLET.modif };
    });
    verifie(
      'Terminé : « Maisons » (renommée, icône arbre), Décor cachée, « Nouvelle » supprimée',
      !fini.modif && fini.T.includes('Maisons') && fini.ic === 'arbre' && !fini.T.includes('Décor') && !fini.T.includes('Nouvelle') && !fini.T.includes('Bâtiments'),
      JSON.stringify(fini)
    );
    await p.reload();
    await pret();
    const garde = await ev(() => ({
      T: [...document.querySelectorAll('#p3tuiles .p3tuile[data-g]')].map(t => t.querySelector('b').textContent),
      ordre: window.VIS.page3.categories().filter(k => k.g !== '@recent').map(k => k.g)
    }));
    verifie(
      'gardé au rechargement : l’ordre, le nom, la catégorie cachée',
      garde.T.includes('Maisons') && !garde.T.includes('Décor') && garde.ordre[0] === ordre1[0] && garde.ordre[1] === ordre1[1],
      JSON.stringify(garde)
    );
    // un modèle avec « categorie » (écrit par son Claude) crée sa catégorie : un cube, ou l'icône de « categorieIcone »
    const champ = await ev(() => {
      MODELS['inspi.raie'].categorie = 'Bestioles du ciel';
      MODELS['inspi.tortue'].categorie = 'Bateaux';
      MODELS['inspi.tortue'].categorieIcone = 'bateau';
      window.VIS.page3.oublier();
      window.VIS.page3.rafraichir();
      const C = window.VIS.page3.categories(),
        a = C.find(k => k.g === 'Bestioles du ciel'),
        b = C.find(k => k.g === 'Bateaux');
      return {
        a: a && [a.nom, a.ic, a.L.map(e => e.id).join()],
        b: b && [b.nom, b.ic, b.L.map(e => e.id).join()],
        tuile: !!document.querySelector('#p3tuiles .p3tuile[data-g="Bestioles du ciel"]')
      };
    });
    verifie(
      'un modèle avec « categorie » crée sa tuile (cube, ou l’icône de « categorieIcone »)',
      champ.a && champ.a.join() === 'Bestioles du ciel,cube,inspi.raie' && champ.b && champ.b.join() === 'Bateaux,bateau,inspi.tortue' && champ.tuile,
      JSON.stringify(champ)
    );

    // ---------------------------------------------------------------- en paysage : la vitrine à gauche, le volet et la liste à droite
    if (paysage) {
      const cv = await boite('#cv'),
        vl = await boite('#p3volet');
      verifie('en paysage : la vitrine à gauche (la moitié), le volet à droite', cv.x === 0 && Math.abs(cv.w - p.viewportSize().width / 2) <= 2 && vl.x >= cv.d, JSON.stringify({ cv, vl }));
    }

    // ---------------------------------------------------------------- une autre île : sa page 3D, volet en page 1
    await tape('.p3point[data-p="1"]', 900);
    await Promise.all([p.waitForURL(/toit\.html/, { timeout: 15000 }).catch(() => null), p.locator('.p3prj[data-p="toit.html"]').tap()]);
    await pret();
    const toit = await ev(() => ({
      acc: !document.querySelector('#accueil').hidden,
      page: window.VIS.page3.VOLET.page,
      titre: document.querySelector('#p3vtitre').textContent,
      ed: document.body.classList.contains('editeur')
    }));
    verifie(
      'toucher une autre île : elle s’ouvre directement sur sa page 3D, volet en page 1',
      p.url().includes('toit.html') && !toit.acc && toit.page === 0 && /Dernier Toit/i.test(toit.titre) && !toit.ed,
      JSON.stringify(toit)
    );

    verifie('aucune erreur de page', errs.length === 0, [...new Set(errs)].join(' | '));
    await ctx.close();
  }
  await b.close();
  srv.close();
};
