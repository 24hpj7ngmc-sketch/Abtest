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
// - étape 5 : on arrive sur « Tout » (les modèles des trois îles : les lots des autres îles se chargent ; catégories réunies par nom,
//   nombres additionnés ; un modèle d'une autre île dans la vitrine ; ◀ ▶ d'une île à l'autre) ; chaque page du volet a 2 rangées de 4
//   (au-delà : la page suivante ; un point par page) ; la liste ne bouge pas d'un pixel pendant le glissé ; « ＋ Nouveau modèle » : le nom
//   obligatoire, un monde vierge (Retoucher, un cube, gardé au rechargement), une photo et un dessin de Planche (des fiches en attente),
//   une fiche remplacée par le modèle qui porte son code (« fiche ») ;
// - étape 6 : l'interrupteur [ Projets | Catégories ] au milieu de la ligne du volet (à la place du titre), les points à gauche,
//   « Modifier » à droite ; deux volets séparés : le glissé ne change que la page du volet ouvert ; le bouton change de volet, sans que
//   rien ne bouge dessous (0 px) ; toucher un projet ramène sur Catégories ; « Modifier » agit sur le volet ouvert ; le volet ouvert et sa
//   page reviennent au rechargement ;
// - 44 px partout, rien qui dépasse, aucune erreur.
// Appelé par dessin/test.js (SEUL=volet), qui compte les OK et les ratés.
const { devices } = require('playwright');
const { serveur } = require('./test-outils.js');

module.exports = async function testVolet(chromium, args, note) {
  const srv = await serveur(__dirname);
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch({ args });
  // PROFIL='iPhone 13' : un seul téléphone, à lancer en même temps que les autres
  for (const profil of ['iPhone 13', 'iPhone 13 landscape', 'Pixel 7', 'Pixel 7 landscape']) {
    if (process.env.PROFIL && process.env.PROFIL !== profil) continue;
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
          // une autre page du volet (glissée sur le côté, cachée par le cadre du volet) n'est pas à l'écran
          const pg = e.closest('.p3page[data-t]'),
            rp = pg && pg.getBoundingClientRect(),
            rv = pg && document.querySelector('#p3pages').getBoundingClientRect();
          if (rp && (rp.left >= rv.right - 1 || rp.right <= rv.left + 1)) continue;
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
          vol: V.VOLET.vol,
          page: V.VOLET.page,
          u: Math.round((d.scrollLeft / d.clientWidth) * 100) / 100,
          titre: document.querySelector('#p3bascule .p3seg.actif').getAttribute('aria-label'),
          point: ((document.querySelector('.p3point.actif') || {}).dataset || {}).p,
          y: Math.round(document.querySelector('#p3defile').scrollTop)
        };
      });

    // étape 6 : les pages du volet ouvert ; l'interrupteur mène aux projets ou aux catégories
    const pagesV = () => ev(() => window.VIS.page3.VOLET.pages.map(q => q.t));
    const versProjets = () => tape('#p3vprojets', 600);
    const versCats = () => tape('#p3vcats', 600);
    const nbPoints = () => ev(() => document.querySelectorAll('.p3points .p3point').length);
    // la première ligne de la liste et la bande : leur place (rien ne doit bouger pendant un glissé du volet)
    const placeListe = () =>
      ev(() => {
        const l = document.querySelector('#p3lignes .alig'),
          b = document.querySelector('#p3bande');
        return [l ? l.getBoundingClientRect().top : -1, b.getBoundingClientRect().top];
      });
    // un glissé du volet, mesuré au milieu du geste
    const glisse = async (x0, y0, x1, y1, n = 12) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
      let milieu = null;
      for (let i = 1; i <= n; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n }] });
        await p.waitForTimeout(16);
        if (i === n >> 1) milieu = await placeListe();
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(700);
      return milieu;
    };
    const plein = profil === 'iPhone 13';

    await p.goto(base + 'index.html#m=hero.braise');
    await pret();

    // ---------------------------------------------------------------- étape 5 : « Tout », les modèles des trois îles
    await p.waitForFunction(() => ['toit.html', 'ile.html'].every(q => window.VIS.tout.LOT.etat[q] === 'pret'), null, { timeout: 30000 }).catch(() => null);
    await p.waitForTimeout(400);
    // 26/12 : l'Atelier ouvre le volet sur Projets, écrit en premier
    verifie('le volet s’ouvre sur Projets', (await page()).vol === 'p', '');
    await versCats();
    const tout = await ev(() => {
      const V = window.VIS.page3,
        C = V.categories(),
        brut = {};
      // les nombres du catalogue de chaque île (ses groupes, sans passer par les catégories de la page)
      const compter = (pg, L) => {
        for (const it of L) brut[pg + '|' + it.groupe] = (brut[pg + '|' + it.groupe] || 0) + 1;
      };
      compter('index.html', window.VIS.tous);
      for (const pg in window.VIS.tout.LOT.items) compter(pg, window.VIS.tout.LOT.items[pg]);
      const T = [...document.querySelectorAll('#p3tuiles .p3tuile[data-g]')];
      return {
        ctx: V.P3.ctx,
        titre: document.querySelector('#p3bascule .p3seg.actif').getAttribute('aria-label'),
        lots: window.VIS.tout.LOT.etat,
        brut,
        tuiles: T.map(t => [t.querySelector('b').textContent, +t.querySelector('.p3n').textContent]),
        nb: window.VIS.tout.nb(),
        iles: ['index.html', 'toit.html', 'ile.html'].map(q => window.VIS.accueil.nb(q)),
        // les propositions rangées dans Héros par leur ligne categorie (hors des groupes Héros du catalogue : Braise essai…)
        herosProp: window.VIS.tous.filter(it => !/^Héros/.test(it.groupe) && MODELS[it.id] && MODELS[it.id].categorie === 'Héros').length,
        ilesDe: C.filter(k => k.g !== '@recent').reduce((a, k) => (k.L.forEach(e => a.add(e.page || 'index.html')), a), new Set()).size,
        it: window.VIS.etat.it.id
      };
    });
    const nT = nom => (tout.tuiles.find(t => t[0] === nom) || [0, -1])[1];
    const nB = re => Object.keys(tout.brut).filter(k => re.test(k.split('|')[1])).reduce((a, k) => a + tout.brut[k], 0);
    verifie(
      'en arrivant : le projet « Tout » ; les lots des deux autres îles chargés ; leurs modèles dans les catégories',
      tout.ctx === 'tout' && /^Catégories · Tout$/i.test(tout.titre) && tout.lots['toit.html'] === 'pret' && tout.lots['ile.html'] === 'pret' && tout.ilesDe === 3,
      JSON.stringify({ ctx: tout.ctx, titre: tout.titre, lots: tout.lots, ilesDe: tout.ilesDe })
    );
    verifie(
      'Tout : les catégories réunies par nom, un modèle commun à plusieurs îles compté une fois (11-tri.js)',
      nT('Héros') === 9 &&
        nT('Armes') === 14 &&
        nT('Habitants') === nB(/^Habitants/) / 3 &&
        nT('Tourelles') === -1 &&
        nT('Zombies') === -1 &&
        tout.tuiles.filter(t => t[0] !== 'Récemment').reduce((a, t) => a + t[1], 0) === tout.nb &&
        tout.nb < tout.iles.reduce((a, n) => a + n, 0),
      JSON.stringify({ tuiles: tout.tuiles, nb: tout.nb, iles: tout.iles, herosProp: tout.herosProp })
    );
    // le volet : chaque page a 2 rangées de 4 (des cases invisibles complètent) ; « ＋ Catégorie » au bout de la dernière page des
    // catégories, « ＋ Nouvelle création » puis « Tout » en tête des projets ; un point par page (étape 6 : du volet ouvert)
    const pagesDuVolet = () =>
      ev(() =>
      [...document.querySelectorAll('#p3pages .p3page[data-t]')].map(pg => {
        const r = pg.getBoundingClientRect(),
          T = [...pg.children];
        return {
          t: pg.dataset.t,
          h: Math.round(r.height),
          n: T.length,
          vus: T.filter(x => !x.classList.contains('p3case')).map(x => x.dataset.g || x.dataset.p || x.id),
          rangs: [...new Set(T.map(x => Math.round(x.getBoundingClientRect().top - r.top)))].length,
          tuile: T[0] && Math.round(T[0].getBoundingClientRect().height)
        };
      })
      );
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    const pc = await pagesDuVolet(),
      pointsC = await nbPoints(),
      lC = await placeListe(),
      teteC = await boite('#p3vtete');
    await versProjets();
    const pp = await pagesDuVolet(),
      pointsP = await nbPoints(),
      lP = await placeListe(),
      etatP = await page();
    const pgs = pc.concat(pp);
    verifie(
      'le volet : 2 rangées de 4 sur chaque page, toutes de la même hauteur ; au-delà, une page de plus ; un point par page du volet ouvert (aucun s’il n’en a qu’une)',
      pc.length >= 2 &&
        pc.every(q => q.t === 'c') &&
        pp.length >= 1 &&
        pp.every(q => q.t === 'p') &&
        pgs.every(q => q.n === 8 && q.rangs === 2 && q.h === pgs[0].h && q.tuile === pgs[0].tuile) &&
        pc.length === Math.ceil((tout.tuiles.length + 1) / 8) &&
        pointsC === pc.length &&
        pointsP === (pp.length > 1 ? pp.length : 0) &&
        pc[pc.length - 1].vus[pc[pc.length - 1].vus.length - 1] === 'p3ajoutcat' &&
        pp[0].vus.slice(0, 2).join() === 'p3nouvelle,tout',
      JSON.stringify({ pgs, pointsC, pointsP })
    );
    // étape 6 : l'interrupteur, à la place du titre, au milieu de la ligne ; il bascule ; rien ne bouge dessous (0 px)
    const bascule = await ev(() => {
      const b = document.querySelector('#p3bascule'),
        r = b.getBoundingClientRect(),
        t = document.querySelector('#p3vtete').getBoundingClientRect(),
        segs = [...b.querySelectorAll('.p3seg')].map(x => {
          const q = x.getBoundingClientRect(),
            av = getComputedStyle(x, '::before');
          return { nom: x.textContent, on: x.classList.contains('actif'), h: q.height, w: q.width, vis: q.height - parseFloat(av.top) - parseFloat(av.bottom), fond: av.backgroundColor };
        }),
        m = document.querySelector('#p3modifier').getBoundingClientRect();
      return { milieu: r.left + r.width / 2 - (t.left + t.width / 2), segs, titre: !!document.querySelector('#p3vtitre'), modif: m.right - t.right };
    });
    verifie(
      'étape 6 : [ Projets | Catégories ] à la place du titre, au milieu de la ligne ; segments de 32 px (44 touchables), le choix allumé au fond clair ; « Modifier » à droite',
      !bascule.titre &&
        Math.abs(bascule.milieu) <= 1 &&
        bascule.segs.map(x => x.nom).join() === 'Projets,Catégories' &&
        bascule.segs.every(x => x.h >= 44 && x.w >= 44 && Math.abs(x.vis - 32) <= 0.5) &&
        bascule.segs[0].on &&
        !bascule.segs[1].on &&
        bascule.segs[1].fond !== bascule.segs[0].fond &&
        Math.abs(bascule.modif) <= 1,
      JSON.stringify(bascule)
    );
    verifie(
      'étape 6 : « Projets » ouvre le volet des projets (sa première page) ; la liste dessous ne bouge pas (0 px d’écart)',
      etatP.vol === 'p' && etatP.page === 0 && etatP.u === 0 && /^Projets$/.test(etatP.titre) && Math.abs(lP[0] - lC[0]) < 0.01 && Math.abs(lP[1] - lC[1]) < 0.01,
      JSON.stringify({ lC, lP, etatP })
    );
    await versCats();
    const lC2 = await placeListe(),
      etatC = await page();
    verifie(
      'étape 6 : « Catégories » revient au volet des catégories (sa première page, les points à gauche) ; 0 px d’écart',
      etatC.vol === 'c' &&
        etatC.page === 0 &&
        etatC.point === '0' &&
        /^Catégories · Tout$/.test(etatC.titre) &&
        Math.abs(lC2[0] - lC[0]) < 0.01 &&
        Math.abs((await boite('.p3points')).x - teteC.x) <= 1,
      JSON.stringify({ lC, lC2, etatC })
    );
    // la tuile « Tout » (volet des projets) : le nombre des trois îles, juste après « ＋ Nouvelle création » ; allumée
    await versProjets();
    const tTout = await ev(() => {
      const t = document.querySelector('#p3tout');
      return t && { n: +t.querySelector('.p3n').textContent, on: t.classList.contains('actif'), b: t.querySelector('b').textContent };
    });
    verifie('la tuile « Tout » : allumée, avec le nombre de modèles des trois îles', tTout && tTout.on && tTout.b === 'Tout' && tTout.n === tout.nb, JSON.stringify(tTout));
    await versCats();
    // la liste ne bouge pas d'un pixel avant, pendant et après un glissé du volet
    if (plein) {
      await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
      const pv0 = await boite('#p3pages');
      const yv = pv0.y + Math.min(60, pv0.h / 2);
      const l0 = await placeListe();
      const l1 = await glisse(pv0.x + pv0.w * 0.85, yv, pv0.x + pv0.w * 0.15, yv + 4);
      const l2 = await placeListe();
      const pg1 = await page();
      await glisse(pv0.x + pv0.w * 0.15, yv, pv0.x + pv0.w * 0.85, yv + 4);
      const l3 = await placeListe();
      verifie(
        'pendant un glissé du volet : la première ligne de la liste et la bande ne bougent pas (0 px), avant, pendant et après',
        pg1.vol === 'c' && pg1.page === 1 && pg1.u === 1 && l0[0] > 0 && [l1, l2, l3].every(l => l && l[0] === l0[0] && l[1] === l0[1]),
        JSON.stringify({ l0, l1, l2, l3, pg1 })
      );
      // un modèle d'une autre île dans la vitrine (sa ligne touchée) ; l'adresse le garde
      await tape('.p3tuile[data-g="Défenses"]', 300);
      await tape('#p3lignes .alig[data-r="toit.html|mur"] .amod', 900);
      await p.waitForFunction(() => !window.VIS.rangement.CHG.it && window.VIS.info && window.VIS.etat.it.page === 'toit.html', null, { timeout: 30000 }).catch(() => null);
      const ail = await ev(() => ({
        it: window.VIS.etat.it.page + '|' + window.VIS.etat.it.id,
        tris: window.VIS.info.tris,
        err: window.VIS.info.erreur || '',
        hash: location.hash,
        ligne: (document.querySelector('#p3lignes .alig.courant') || {}).textContent || ''
      }));
      verifie(
        'Tout : un modèle de Dernier Toit s’affiche dans la vitrine (« Défenses · Dernier Toit ») ; l’adresse le garde',
        ail.it === 'toit.html|mur' && ail.tris > 100 && !ail.err && ail.hash.includes('m=toit.html%7Cmur') && /Défenses · Dernier Toit/.test(ail.ligne),
        JSON.stringify(ail)
      );
      // ◀ ▶ passent d'une île à l'autre, sans recharger
      const L = await ev(() => window.VIS.page3.categories().find(k => k.g === 'Défenses').L.map(e => (e.page || 'index.html') + '|' + e.id));
      const i0 = L.indexOf('toit.html|mur');
      await tape('#suiv', 500);
      await p.waitForFunction(() => !window.VIS.rangement.CHG.it && window.VIS.info, null, { timeout: 30000 });
      const s1 = await ev(() => (window.VIS.etat.it.page || 'index.html') + '|' + window.VIS.etat.it.id + '|' + !window.VIS.info.erreur);
      await tape('#prec', 500);
      await tape('#prec', 500);
      await p.waitForFunction(() => !window.VIS.rangement.CHG.it && window.VIS.info, null, { timeout: 30000 });
      const s2 = await ev(() => (window.VIS.etat.it.page || 'index.html') + '|' + window.VIS.etat.it.id + '|' + !window.VIS.info.erreur);
      verifie(
        'Tout : ◀ ▶ passent d’une île à l’autre (Dernier Toit → L’Île des Cinq, ◀ ◀ → Île céleste), sans recharger la page',
        s1 === L[i0 + 1] + '|true' && s2 === L[i0 - 1] + '|true' && L[i0 + 1].split('|')[0] !== 'toit.html' && L[i0 - 1].split('|')[0] !== 'toit.html' && p.url().includes('index.html'),
        JSON.stringify({ s1, s2, L: L.slice(i0 - 1, i0 + 2) })
      );
      await ev(() => window.VIS.afficher('hero.braise', { recentrer: true }));
      await p.waitForTimeout(300);
    }
    // cette île (sa tuile dans les projets) : le reste du test
    await versProjets();
    await tape('.p3prj[data-p="index.html"]', 900);

    // ---------------------------------------------------------------- page 1 : les catégories, Récemment d'abord, plus de Propositions
    const c1 = await ev(() => {
      const C = window.VIS.page3.categories(),
        T = [...document.querySelectorAll('#p3tuiles .p3tuile')];
      const cre = C.find(k => k.g === 'Créatures');
      return {
        titre: document.querySelector('#p3bascule .p3seg.actif').getAttribute('aria-label'),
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
      'plus de « Propositions » : le dragon, les requins, la raie dans « Créatures » ; les vieux essais sortis',
      !c1.noms.some(n => /Proposition/.test(n)) &&
        ['dragon.feu.v2', 'requin.six', 'inspi.raie'].every(id => c1.creatures.includes(id)) &&
        !c1.creatures.includes('dragon.feu'),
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

    // ---------------------------------------------------------------- étape 6 : glisser ne change que la page du volet ouvert
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    const pv = await boite('#p3pages');
    const yG = pv.y + Math.min(60, pv.h / 2);
    const avant = await page();
    const nC = (await pagesV()).length;
    await doigt(pv.x + pv.w * 0.85, yG, pv.x + pv.w * 0.15, yG + 4);
    const apres = await page();
    verifie(
      'glisser vers la gauche : la page suivante des catégories, les points suivent, la liste ne défile pas',
      avant.vol === 'c' &&
        avant.page === 0 &&
        apres.vol === 'c' &&
        (nC > 1 ? apres.page === 1 && apres.u === 1 && apres.point === '1' : apres.page === 0 && apres.u === 0) &&
        /^Catégories/i.test(apres.titre) &&
        apres.y === avant.y,
      JSON.stringify({ avant, apres, nC })
    );
    // au bout des catégories, glisser encore ne mène jamais aux projets
    for (let i = 0; i < nC; i++) await doigt(pv.x + pv.w * 0.85, yG, pv.x + pv.w * 0.15, yG + 4);
    const bout = await page();
    verifie(
      'étape 6 : au bout des catégories, glisser ne mène pas aux projets (on change de volet par le bouton)',
      bout.vol === 'c' && bout.page === nC - 1 && bout.u === nC - 1 && (await ev(() => !document.querySelector('#p3projets .p3tuile'))),
      JSON.stringify({ bout, nC })
    );
    await versProjets();
    const prj = await ev(() => [...document.querySelectorAll('#p3projets .p3tuile')].map(t => t.dataset.p || t.id));
    verifie(
      'le volet des projets : « ＋ Nouvelle création » d’abord, puis « Tout » et les trois îles (Île céleste allumée) ; pas de catégories',
      prj[0] === 'p3nouvelle' &&
        prj.slice(1, 5).join() === 'tout,index.html,ile.html,toit.html' &&
        /^Projets$/i.test((await page()).titre) &&
        (await ev(() => document.querySelector('.p3prj[data-p="index.html"]').classList.contains('actif') && !document.querySelector('#p3tuiles .p3tuile'))),
      JSON.stringify(prj)
    );
    m = await mesure('#p3 button');
    verifie('le volet des projets : 44 px au moins, rien ne dépasse', !m.petits.length && !m.dehors.length, JSON.stringify(m));
    const pv2 = await boite('#p3pages');
    // un doigt qui monte sur le volet fait défiler la liste, pas le volet
    const y0 = (await page()).y;
    await doigt(pv2.x + pv2.w / 2, pv2.y + pv2.h - 10, pv2.x + pv2.w / 2 + 3, pv2.y + pv2.h - 130);
    const haut = await page();
    verifie('un doigt qui monte sur le volet fait défiler la liste, pas le volet', haut.vol === 'p' && haut.page === 0 && haut.u === 0 && haut.y > y0, JSON.stringify({ y0, haut }));
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    await p.waitForTimeout(200);
    const pv3 = await boite('#p3pages');
    await doigt(pv3.x + pv3.w * 0.15, pv3.y + 40, pv3.x + pv3.w * 0.85, pv3.y + 44);
    const retour = await page();
    verifie(
      'étape 6 : glisser vers la droite sur les projets ne ramène pas aux catégories',
      retour.vol === 'p' && retour.page === 0 && retour.u === 0 && /^Projets$/i.test(retour.titre),
      JSON.stringify(retour)
    );
    // toucher un point mène à sa page ; « Catégories » revient sur la première
    await versCats();
    if (nC > 1) {
      await tape('.p3point[data-p="1"]', 900);
      const parPoint = await page();
      await tape('.p3point[data-p="0"]', 900);
      verifie('toucher un point mène à sa page', parPoint.vol === 'c' && parPoint.page === 1 && parPoint.u === 1 && (await page()).u === 0, JSON.stringify(parPoint));
    }

    // ---------------------------------------------------------------- un projet : ses catégories ; puis cette île
    const pid = await ev(() => {
      const R = window.VIS.rangement,
        pr = R.nouveauProjet('Forêt', 1);
      for (const r of ['index.html|nat.pin1', 'index.html|nat.souche', 'index.html|hero.roc', 'toit.html|hero.roc']) R.basculerProjet(pr, r);
      window.VIS.page3.rafraichir();
      return pr.id;
    });
    await versProjets();
    await tape('.p3prj[data-p="p:' + pid + '"]', 900);
    const dansPrj = await ev(() => ({
      ctx: window.VIS.page3.P3.ctx,
      vol: window.VIS.page3.VOLET.vol,
      page: window.VIS.page3.VOLET.page,
      titre: document.querySelector('#p3bascule .p3seg.actif').getAttribute('aria-label'),
      g: window.VIS.page3.categories().map(k => k.g),
      it: window.VIS.etat.it.id
    }));
    verifie(
      'toucher un projet : retour sur « Catégories », ses catégories (Décor, Héros, l’autre île) ; la vitrine sur un de ses modèles',
      dansPrj.ctx === 'p:' + pid &&
        dansPrj.vol === 'c' &&
        dansPrj.page === 0 &&
        /^Catégories · Forêt$/i.test(dansPrj.titre) &&
        ['Décor', 'Héros', 'Dernier Toit'].every(g => dansPrj.g.some(x => x.includes(g))) &&
        ['nat.pin1', 'nat.souche', 'hero.roc'].includes(dansPrj.it),
      JSON.stringify(dansPrj)
    );
    await versProjets();
    await tape('.p3prj[data-p="index.html"]', 900);
    verifie('toucher cette île : retour à ses catégories', (await ev(() => window.VIS.page3.P3.ctx)) === '' && (await page()).page === 0 && (await page()).vol === 'c');

    // ---------------------------------------------------------------- Nouvelle création : le nom obligatoire, puis les trois façons
    const nbP = () => ev(() => window.VIS.rangement.RG.projets.length);
    await versProjets();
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
    await versProjets();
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
    await versProjets();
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
    await versProjets();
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

    // ---------------------------------------------------------------- étape 5 : « ＋ Nouveau modèle » (trois façons de commencer)
    if (plein) {
      await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
      await tape('#p3nouv', 500);
      const fn = await ev(() => ({
        titre: document.querySelector('#mment b').textContent,
        choix: [...document.querySelectorAll('#mmcorps .mmsel')].map(l => l.firstChild.textContent + l.querySelector('.mmval').textContent),
        clavier: document.activeElement && document.activeElement.id === 'mmnom',
        lignes: [...document.querySelectorAll('#mmcorps .mmgros')].map(x => x.id),
        petits: [...document.querySelectorAll('#mmcorps .mmpetit')].map(x => x.id),
        capture: document.querySelector('#mmnpprendref').getAttribute('capture'),
        accept: document.querySelector('#mmnpgalerief').accept
      }));
      m = await mesure('#mmenu button,#mmenu input,#mmenu select,#mmenu label');
      verifie(
        '« ＋ Nouveau modèle » : le titre, « Projet : Île céleste · Catégorie : … », le nom (clavier ouvert), les trois façons, Prendre et Galerie ; 44 px',
        fn.titre === 'Nouveau modèle' &&
          fn.choix[0] === 'Projet : Île céleste' &&
          /^Catégorie : .+/.test(fn.choix[1]) &&
          fn.clavier &&
          fn.lignes.join() === 'mmnvierge,mmnphoto,mmndessin' &&
          fn.petits.join() === 'mmnpprendre,mmnpgalerie' &&
          fn.capture === 'environment' &&
          fn.accept === 'image/*' &&
          !m.petits.length &&
          !m.dehors.length,
        JSON.stringify({ fn, m })
      );
      // Monde 3D vierge : le nom obligatoire ; l'éditeur s'ouvre dans Retoucher, sur un modèle vide ; un cube ; gardé au rechargement
      const nbV = () => ev(() => window.VIS.nouveau.VIERGES.length);
      const v0 = await nbV();
      await tape('#mmnvierge', 300);
      const sansNomV = (await vu('#mmenu')) && /nom/.test(await p.locator('#mmerreur').textContent()) && (await nbV()) === v0;
      await p.locator('#mmnom').fill('Chevalier test');
      await tape('#mmnvierge', 1500);
      const vg = await ev(() => ({
        it: window.VIS.etat.it.id,
        n: window.VIS.etat.it.n,
        vierge: !!window.VIS.etat.it.vierge,
        r: window.VIS.retouche.etat().on,
        nb: window.VIS.nouveau.VIERGES.length
      }));
      await tape('#edforme', 300);
      await tape('#edscorps button:has-text("Cube")', 500);
      await tape('#edfini', 800);
      const tris1 = await ev(() => window.VIS.info && window.VIS.info.tris);
      await p.waitForTimeout(1500);
      await p.reload();
      await pret();
      const vg2 = await ev(() => ({ it: window.VIS.etat.it.id, tris: window.VIS.info && window.VIS.info.tris, ret: window.VIS.info && window.VIS.info.retouche }));
      await ev(() => document.body.classList.contains('editeur') && document.querySelector('#v3termine').click());
      await p.waitForTimeout(500);
      const lv = await ev(r => (document.querySelector('#p3lignes .alig[data-r="' + r + '"]') || {}).textContent || '', 'index.html|' + vg.it);
      verifie(
        'Monde 3D vierge : le nom obligatoire ; Retoucher s’ouvre sur un modèle vide ; un cube ajouté, gardé au rechargement ; sa ligne « Dans l’appli », Idée',
        sansNomV &&
          /^v\./.test(vg.it) &&
          vg.vierge &&
          vg.r &&
          vg.n === 'Chevalier test' &&
          vg.nb === v0 + 1 &&
          tris1 >= 12 &&
          vg2.it === vg.it &&
          vg2.tris === tris1 &&
          vg2.ret === 'local' &&
          /Chevalier test/.test(lv) &&
          /Dans l’appli/.test(lv) &&
          /Idée/.test(lv),
        JSON.stringify({ sansNomV, vg, tris1, vg2, lv })
      );
      // Partir d'une photo (la galerie ; un fichier d'essai) : une fiche en attente, sa vignette, son code
      await tape('#p3nouv', 400);
      await p.locator('#mmnom').fill('Photo test');
      await p.setInputFiles('#mmnpgalerief', {
        name: 'photo.png',
        mimeType: 'image/png',
        buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAGCAIAAABxZ0isAAAAFElEQVR4nGM8UWHDgA0wYRWlkwQA4FYBiDe1dsgAAAAASUVORK5CYII=', 'base64')
      });
      await p.waitForTimeout(1200);
      const fp = await ev(() => ({
        titre: document.querySelector('#mment b').textContent,
        code: (document.querySelector('#mmfcode b') || {}).textContent || '',
        actions: ['#mmfrouvrir', '#mmfenvoyer', '#mmfcode'].every(s => document.querySelector(s)),
        f: window.VIS.nouveau.FICHES.map(f => [f.code, f.de, !!f.vig])
      }));
      await tape('#mmferme', 300);
      const itAvant = await ev(() => window.VIS.etat.it.id);
      const lp = await ev(c => (document.querySelector('#p3lignes .alig[data-r="f:' + c + '"]') || {}).textContent || '', fp.code);
      await tape('#p3lignes .alig[data-r="f:' + fp.code + '"] .amod', 500);
      const ouverte = await ev(() => !document.querySelector('#mmenu').hidden && document.querySelector('#mment b').textContent);
      await tape('#mmferme', 300);
      verifie(
        'Partir d’une photo : une fiche en attente (vignette, « En attente de la 3D », À la main, Idée, son code) ; la toucher ouvre sa fiche, rien dans la vitrine',
        fp.titre === 'Photo test' &&
          /^F[A-Z0-9]{5}$/.test(fp.code) &&
          fp.actions &&
          fp.f.some(f => f[0] === fp.code && f[1] === 'photo' && f[2]) &&
          /Photo test/.test(lp) &&
          /En attente de la 3D/.test(lp) &&
          /À la main/.test(lp) &&
          /Idée/.test(lp) &&
          ouverte === 'Photo test' &&
          (await ev(() => window.VIS.etat.it.id)) === itAvant,
        JSON.stringify({ fp, lp, ouverte })
      );
      // Importer un dessin 2D : la galerie de Planche, puis une fiche liée au dessin choisi
      await tape('#p3nouv', 400);
      await p.locator('#mmnom').fill('Golem test');
      await tape('#mmndessin', 1500);
      await p.waitForSelector('#mmcorps .mmdessin', { timeout: 10000 }).catch(() => null);
      const idD = pl && pl.dessin && pl.dessin.id;
      await tape('#mmcorps .mmdessin[data-d="' + idD + '"]', 800);
      const fd = await ev(() => {
        const f = window.VIS.nouveau.FICHES[window.VIS.nouveau.FICHES.length - 1];
        return { nom: f.nom, de: f.de, d: f.d, titre: document.querySelector('#mment b').textContent };
      });
      await tape('#mmferme', 300);
      verifie(
        'Importer un dessin 2D : la galerie de Planche ; le dessin choisi donne une fiche liée',
        fd.nom === 'Golem test' && fd.de === 'dessin' && fd.d === idD && fd.titre === 'Golem test',
        JSON.stringify({ fd, idD })
      );
      // le modèle 3D fait par son Claude porte « fiche: '<code>' » : la fiche est remplacée par le modèle
      const rempl = await ev(c => {
        MODELS['inspi.raie'].fiche = c;
        const n = window.VIS.nouveau.remplacer();
        window.VIS.page3.rafraichir();
        return {
          n,
          reste: window.VIS.nouveau.FICHES.map(f => f.code),
          ligne: !!document.querySelector('#p3lignes .alig[data-r="f:' + c + '"]'),
          stock: localStorage.getItem('atelier.fiches') || ''
        };
      }, fp.code);
      verifie(
        'un modèle avec « fiche: \'<code>\' » remplace la fiche en attente',
        rempl.n === 1 && !rempl.reste.includes(fp.code) && !rempl.ligne && !rempl.stock.includes(fp.code),
        JSON.stringify(rempl)
      );
    }

    // ---------------------------------------------------------------- en paysage : la vitrine à gauche, le volet et la liste à droite
    if (paysage) {
      const cv = await boite('#cv'),
        vl = await boite('#p3volet');
      verifie('en paysage : la vitrine à gauche (40 % de la largeur), le volet à droite', cv.x === 0 && Math.abs(cv.w - p.viewportSize().width * 0.4) <= 3 && vl.x >= cv.d, JSON.stringify({ cv, vl }));
    }

    // ---------------------------------------------------------------- étape 6 : « Modifier » agit sur le volet ouvert ; le volet ouvert et sa
    // page reviennent au rechargement
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    await versProjets();
    await tape('#p3modifier', 500);
    const modP = await ev(() => ({
      modif: window.VIS.page3.VOLET.modif,
      t: window.VIS.page3.VOLET.modifT,
      lignes: document.querySelectorAll('#p3projets .aorg').length,
      cats: document.querySelectorAll('#p3tuiles .aorg').length,
      bouton: document.querySelector('#p3modifier').textContent
    }));
    await tape('#p3modifier', 500);
    const finP = await page();
    verifie(
      'étape 6 : « Modifier » sur le volet des projets range les projets ; « Terminé » revient au même volet',
      modP.modif && modP.t === 'p' && modP.lignes >= 3 && !modP.cats && modP.bouton === 'Terminé' && finP.vol === 'p' && finP.page === 0,
      JSON.stringify({ modP, finP })
    );
    await p.waitForTimeout(1500);
    await p.reload();
    await pret();
    const reP = await page();
    await versCats();
    const nC2 = (await pagesV()).length;
    if (nC2 > 1) await tape('.p3point[data-p="' + (nC2 - 1) + '"]', 900);
    await p.waitForTimeout(1500);
    await p.reload();
    await pret();
    const reC = await page();
    verifie(
      'étape 6 : au rechargement, le volet ouvert revient (Projets), puis Catégories sur sa page',
      reP.vol === 'p' && /^Projets$/.test(reP.titre) && reC.vol === 'c' && reC.page === nC2 - 1 && reC.u === nC2 - 1,
      JSON.stringify({ reP, reC, nC2 })
    );

    // ---------------------------------------------------------------- une autre île : sa page 3D, volet en page 1
    await versProjets();
    await Promise.all([p.waitForURL(/toit\.html/, { timeout: 15000 }).catch(() => null), p.locator('.p3prj[data-p="toit.html"]').tap()]);
    await pret();
    const toit = await ev(() => ({
      acc: !document.querySelector('#accueil').hidden,
      page: window.VIS.page3.VOLET.page,
      titre: document.querySelector('#p3bascule .p3seg.actif').getAttribute('aria-label'),
      ed: document.body.classList.contains('editeur')
    }));
    verifie(
      'toucher une autre île : elle s’ouvre directement sur sa page 3D, volet en page 1',
      p.url().includes('toit.html') && !toit.acc && toit.page === 0 && /^Catégories · Dernier Toit$/i.test(toit.titre) && !toit.ed,
      JSON.stringify(toit)
    );

    verifie('aucune erreur de page', errs.length === 0, [...new Set(errs)].join(' | '));
    await ctx.close();
  }
  await b.close();
  srv.close();
};
