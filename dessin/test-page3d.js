// Test de la page 3D de l'Atelier (étape 3 de l'Atelier pro, 03/12 : dessin/src/js/12-page3d.js), comme sur un iPhone 13 et un Pixel 7
// (profils de Playwright, avec Chromium et de vrais événements tactiles), en portrait puis en paysage : le même en-tête que l'accueil,
// 3D allumé ; la vue (sa taille, ses boutons) ; les nombres des tuiles et la tuile allumée ; 44 px partout et rien qui dépasse ; toucher
// une ligne charge le modèle ; les flèches suivent la liste et passent d'une catégorie à l'autre ; la liste défile, pas la vue ; la bande
// collée et la remontée ; un geste sur la vue ne fait pas défiler la page ; le plein écran ; la poignée change la taille de la vue, gardée
// au rechargement ; le panneau ⋯ ; Retoucher et Comparer s'ouvrent et reviennent ; choisir un modèle pour une scène ; aucune erreur.
// Appelé par dessin/test.js, qui compte les OK et les ratés.
const os = require('os');
const path = require('path');
const { devices } = require('playwright');
const { serveur } = require('./test-outils.js');

module.exports = async function testPage3d(chromium, args, note) {
  const srv = await serveur(__dirname);
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const captures = process.env.CAPTURES || os.tmpdir();
  const b = await chromium.launch({ args });
  for (const profil of ['iPhone 13', 'iPhone 13 landscape', 'Pixel 7', 'Pixel 7 landscape']) {
    const paysage = profil.includes('landscape');
    const ctx = await b.newContext(Object.assign({}, devices[profil]));
    // sans la bulle d'aide des gestes (elle se ferme au premier geste)
    await ctx.addInitScript(() => {
      try {
        localStorage.setItem('atelier.aide', '1');
      } catch (_) {}
    });
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => {
      if (m.type() === 'error') errs.push(m.text());
    });
    const verifie = (nom, cond, detail) => note('page 3D ' + profil + ' : ' + nom, cond, detail);
    const ev = (fn, a) => p.evaluate(fn, a);
    const tape = async (sel, attente) => {
      await p.locator(sel).first().tap();
      await p.waitForTimeout(attente || 250);
    };
    const vu = sel => p.locator(sel).first().isVisible();
    const pret = async () => {
      await p.waitForFunction(() => window.VIS && window.VIS.info && window.VIS.page3 && window.VIS.page3.P3.pret, null, {
        timeout: 60000
      });
      await p.waitForTimeout(400);
    };
    const boite = sel =>
      ev(s => {
        const e = document.querySelector(s);
        if (!e) return null;
        const r = e.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height, d: r.right, b: r.bottom };
      }, sel);
    // un doigt qui glisse de (x0, y0) à (x1, y1)
    const doigt = async (x0, y0, x1, y1, n = 10) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
      for (let i = 1; i <= n; i++) {
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n }]
        });
        await p.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(350);
    };
    const modele = () => ev(() => window.VIS.etat.it.id);
    const charge = () =>
      p.waitForFunction(() => !window.VIS.rangement.CHG.it && window.VIS.info && !window.VIS.info.erreur, null, { timeout: 30000 });
    // les tuiles telles qu'affichées, et ce qu'elles devraient montrer
    const tuiles = () =>
      ev(() => {
        const V = window.VIS.page3,
          C = V.categories(),
          T = [...document.querySelectorAll('#p3tuiles .p3tuile')];
        return {
          g: T.map(t => t.dataset.g),
          n: T.map(t => +t.querySelector('.p3n').textContent),
          gv: C.map(k => k.g),
          nv: C.map(k => k.L.length),
          on: T.filter(t => t.classList.contains('actif') && t.getAttribute('aria-selected') === 'true').map(t => t.dataset.g),
          cat: V.P3.cat,
          duModele: (C.find(k => k.L.some(e => e.it === window.VIS.etat.it)) || {}).g
        };
      });
    // le défilement de la liste, et celui de la page (qui doit rester à 0)
    const defil = () =>
      ev(() => ({
        liste: Math.round(document.querySelector('#p3defile').scrollTop),
        page: Math.round(document.documentElement.scrollTop + document.body.scrollTop + window.scrollY)
      }));
    // tout ce qui se touche fait 44 px au moins ; rien ne dépasse de l'écran (sauf la rangée des réglages, qui défile en largeur)
    const mesure = zones =>
      ev(z => {
        const petits = [],
          dehors = [];
        for (const e of document.querySelectorAll(z)) {
          const r = e.getBoundingClientRect();
          if (!e.offsetParent || r.width === 0 || getComputedStyle(e).visibility === 'hidden') continue;
          const nom = e.id || e.getAttribute('aria-label') || e.className || e.textContent.slice(0, 16);
          if (r.height < 43.5 || r.width < 43.5) petits.push(nom + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
          if (!e.closest('#opts') && (r.left < -1 || r.right > innerWidth + 1)) dehors.push(nom);
        }
        const de = document.documentElement,
          d = document.querySelector('#p3defile');
        if (de.scrollWidth > innerWidth + 1) dehors.push('la page (' + de.scrollWidth + ')');
        if (d.scrollWidth > d.clientWidth + 1) dehors.push('la liste (' + d.scrollWidth + ')');
        const coupes = [...document.querySelectorAll('#p3tuiles .p3tuile b')]
          .filter(b => b.scrollWidth > b.clientWidth + 1)
          .map(b => b.textContent);
        return { petits, dehors, coupes };
      }, zones);

    // ---------------------------------------------------------------- l'en-tête : le même que celui de l'accueil, 3D allumé
    await p.goto(base + 'index.html');
    await pret();
    verifie("l'accueil s'ouvre au démarrage", await vu('#accueil'));
    const enteteAcc = await ev(() => {
      const h = document.querySelector('#ahaut');
      return {
        dans: h.parentNode.id,
        h: Math.round(h.getBoundingClientRect().height),
        segs: [...h.querySelectorAll('.asegs button')].map(x => x.id + ':' + Math.round(x.getBoundingClientRect().left))
      };
    });
    await tape('#aferme', 400);
    const entete3 = await ev(() => {
      const h = document.querySelector('#ahaut');
      return {
        dans: h.parentNode.id,
        h: Math.round(h.getBoundingClientRect().height),
        segs: [...h.querySelectorAll('.asegs button')].map(x => x.id + ':' + Math.round(x.getBoundingClientRect().left)),
        d3: document.querySelector('#aferme').classList.contains('actif') && document.querySelector('#aferme').getAttribute('aria-current') === 'page',
        acc: document.querySelector('#aaccueil').classList.contains('actif')
      };
    });
    verifie(
      "la page 3D a l'en-tête de l'accueil (le même), 3D allumé",
      !(await vu('#accueil')) &&
        enteteAcc.dans === 'accueil' &&
        entete3.dans === 'app' &&
        entete3.h === enteteAcc.h &&
        entete3.segs.join() === enteteAcc.segs.join() &&
        entete3.d3 &&
        !entete3.acc,
      JSON.stringify([enteteAcc, entete3])
    );
    if (paysage) verifie("en paysage, l'en-tête tient sur une ligne", entete3.h <= 70, String(entete3.h));

    // ---------------------------------------------------------------- la vue : sa place, sa taille, ce qui est dessus
    const vp = p.viewportSize();
    const cv = await boite('#cv'),
      haut = await boite('#ahaut'),
      liste = await boite('#p3');
    if (paysage)
      verifie(
        'en paysage : la vue à gauche (la moitié de la largeur), la liste à droite',
        cv.x === 0 && Math.abs(cv.w - vp.width / 2) <= 2 && Math.abs(cv.y - haut.b) <= 1 && liste.x >= cv.d,
        JSON.stringify({ cv, liste })
      );
    else
      verifie(
        'en portrait : la vue sous l’en-tête, 190 px de haut, la liste dessous',
        cv.x === 0 && cv.w === vp.width && Math.abs(cv.y - haut.b) <= 1 && Math.abs(cv.h - 190) <= 2 && liste.y >= cv.b,
        JSON.stringify({ cv, liste })
      );
    const sur = await ev(() => ({
      sur: document.querySelector('#v3sur').textContent,
      nom: document.querySelector('#nom').textContent,
      n: window.VIS.etat.it.n,
      ori: document.querySelectorAll('#v3ori .ico').length
    }));
    verifie(
      'sur la vue : « catégorie · place / nombre · triangles », puis le nom et son origine',
      /^[^·]+ · \d+ \/ \d+ · [\d\s  ]+ triangles$/.test(sur.sur) && sur.nom === sur.n && sur.ori >= 1,
      JSON.stringify(sur)
    );
    const fl = await ev(() =>
      ['#prec', '#suiv', '#cv'].map(s => {
        const r = document.querySelector(s).getBoundingClientRect();
        return [r.left, r.right, r.top + r.height / 2, r.width, r.height].map(Math.round);
      })
    );
    verifie(
      '◀ ▶ ronds de 44 px, au milieu des bords de la vue',
      fl[0][3] >= 44 &&
        fl[0][4] >= 44 &&
        Math.abs(fl[0][2] - fl[2][2]) <= 2 &&
        Math.abs(fl[1][2] - fl[2][2]) <= 2 &&
        fl[0][0] - fl[2][0] < 24 &&
        fl[2][1] - fl[1][1] < 40,
      JSON.stringify(fl)
    );
    const boutons = await ev(() =>
      ['#bphoto', '#bplus', '#vcentre', '#vanim', '#vplein'].map(s => {
        const e = document.querySelector(s),
          r = e.getBoundingClientRect(),
          c = document.querySelector('#cv').getBoundingClientRect();
        return { s, vu: !!e.offsetParent, gauche: r.left < c.left + c.width / 2, bas: r.bottom > c.top + c.height / 2 };
      })
    );
    verifie(
      'Photo et ⋯ en bas à gauche ; Recentrer, Lecture, Plein écran en bas à droite',
      boutons.every(x => x.vu && x.bas && x.gauche === (x.s === '#bphoto' || x.s === '#bplus')),
      JSON.stringify(boutons)
    );

    // ---------------------------------------------------------------- les tuiles : leurs nombres, la tuile allumée, 4 par rangée
    let t = await tuiles();
    verifie(
      'les tuiles : une par catégorie, dans l’ordre, avec le bon nombre',
      t.g.length > 3 && t.g.join('|') === t.gv.join('|') && t.n.join() === t.nv.join(),
      JSON.stringify(t)
    );
    verifie(
      'la tuile allumée est la catégorie du modèle (une seule)',
      t.on.length === 1 && t.on[0] === t.duModele && t.cat === t.duModele,
      JSON.stringify(t.on) + ' ' + t.duModele
    );
    const rang = await ev(() =>
      [...document.querySelectorAll('#p3tuiles .p3tuile')].slice(0, 5).map(x => {
        const r = x.getBoundingClientRect();
        return [Math.round(r.top), Math.round(r.height)];
      })
    );
    verifie(
      '4 tuiles par rangée, d’environ 66 px',
      rang.slice(0, 4).every(r => r[0] === rang[0][0] && r[1] >= 60) && (rang.length < 5 || rang[4][0] > rang[0][0]),
      JSON.stringify(rang)
    );
    let m = await mesure('#ahaut button,#v3 button,#v3poignee,#bas button,#bas select,#p3 button,#p3 input');
    verifie('page 3D : 44 px au moins pour tout ce qui se touche', m.petits.length === 0, m.petits.join(', '));
    verifie('page 3D : rien ne dépasse, aucun nom de tuile coupé', !m.dehors.length && !m.coupes.length, JSON.stringify(m));

    // ---------------------------------------------------------------- toucher une ligne charge le modèle, sans quitter la page
    const autre = await ev(() => {
      const l = [...document.querySelectorAll('#p3lignes .alig')].find(x => !x.classList.contains('courant'));
      return l ? l.dataset.r : '';
    });
    await tape('#p3lignes .alig[data-r="' + autre + '"] .amod', 400);
    await charge();
    t = await tuiles();
    verifie(
      'toucher une ligne charge le modèle (on reste sur la page)',
      autre &&
        'index.html|' + (await modele()) === autre &&
        !(await vu('#accueil')) &&
        !(await vu('#liste')) &&
        (await vu('#p3')) &&
        (await p.locator('#p3lignes .alig.courant[data-r="' + autre + '"]').count()) === 1,
      autre + ' → ' + (await modele())
    );

    // ---------------------------------------------------------------- ◀ ▶ : ils suivent la liste et passent à la catégorie voisine
    const cats = await ev(() =>
      window.VIS.page3
        .categories()
        .map(k => ({ g: k.g, ids: k.L.filter(e => e.ici && e.it).map(e => e.it.id) }))
        .filter(k => k.ids.length)
    );
    const k0 = cats[0],
      k1 = cats[1];
    await ev(id => window.VIS.afficher(id, { recentrer: true }), k0.ids[k0.ids.length - 1]);
    await p.waitForTimeout(300);
    await tape('#suiv', 400);
    await charge();
    const apres = await tuiles();
    const vue = await ev(() => {
      const l = document.querySelector('#p3lignes .alig.courant'),
        d = document.querySelector('#p3defile').getBoundingClientRect(),
        bd = document.querySelector('#p3bande').getBoundingClientRect();
      if (!l) return null;
      const r = l.getBoundingClientRect();
      return { r: l.dataset.r, vu: r.top >= Math.min(bd.bottom, d.top + bd.height + 2) - 2 && r.bottom <= d.bottom + 2 };
    });
    verifie(
      '▶ au bout d’une catégorie : le premier modèle de la suivante, sa tuile allumée, sa ligne en vue',
      (await modele()) === k1.ids[0] && apres.on.join() === k1.g && vue && vue.vu && vue.r === 'index.html|' + k1.ids[0],
      JSON.stringify({ m: await modele(), att: k1.ids[0], on: apres.on, vue })
    );
    await tape('#prec', 400);
    await charge();
    verifie(
      '◀ revient au dernier modèle de la catégorie d’avant',
      (await modele()) === k0.ids[k0.ids.length - 1] && (await tuiles()).on.join() === k0.g,
      await modele()
    );
    await p.keyboard.press('PageDown');
    await p.waitForTimeout(400);
    await charge();
    verifie('Page ↓ : le modèle suivant', (await modele()) === k1.ids[0], await modele());
    // une autre tuile : ses modèles dessous, le modèle de la vue ne change pas
    const avantTuile = await modele();
    const idx = await ev(() => window.VIS.page3.categories().length - 1);
    await tape('#p3tuiles .p3tuile >> nth=' + idx, 300);
    t = await tuiles();
    verifie(
      'toucher une autre tuile montre ses modèles sans changer le modèle',
      (await modele()) === avantTuile && t.cat === t.g[idx] && t.on.join() === t.g[idx],
      JSON.stringify(t.on) + ' ' + (await modele())
    );

    // ---------------------------------------------------------------- la liste défile, pas la vue
    const grande = await ev(() => {
      const C = window.VIS.page3.categories();
      return C.reduce((a, k, i) => (k.L.length > C[a].L.length ? i : a), 0);
    });
    await tape('#p3tuiles .p3tuile >> nth=' + grande, 300);
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    const zd = await boite('#p3defile'),
      cv0 = await boite('#cv');
    const dy = Math.min(200, zd.h * 0.6);
    await doigt(zd.x + zd.w / 2, zd.y + zd.h / 2 + dy / 2, zd.x + zd.w / 2, zd.y + zd.h / 2 - dy / 2);
    let df = await defil();
    const cv1 = await boite('#cv');
    verifie(
      'la liste défile sous le doigt ; la vue et la page restent en place',
      df.liste > 20 && df.page === 0 && JSON.stringify(cv0) === JSON.stringify(cv1),
      JSON.stringify({ df, cv0, cv1 })
    );

    // ---------------------------------------------------------------- la bande collée sous la vue, et la remontée
    await ev(() => {
      const d = document.querySelector('#p3defile'),
        t = document.querySelector('#p3tuiles');
      d.scrollTop = Math.min(d.scrollHeight - d.clientHeight, t.offsetTop + t.offsetHeight + 120);
    });
    await p.waitForTimeout(200);
    const colle = await ev(() => {
      const b = document.querySelector('#p3bande'),
        d = document.querySelector('#p3defile').getBoundingClientRect();
      return { colle: b.classList.contains('colle'), haut: Math.round(b.getBoundingClientRect().top - d.top) };
    });
    verifie('les tuiles sorties : la bande reste collée sous la vue', colle.colle && Math.abs(colle.haut) <= 1, JSON.stringify(colle));
    await tape('#p3remonter', 900);
    df = await defil();
    verifie(
      'toucher la bande remonte aux tuiles',
      df.liste <= 1 && !(await ev(() => document.querySelector('#p3bande').classList.contains('colle'))),
      JSON.stringify(df)
    );
    await tape('#p3loupe', 300);
    verifie(
      'la loupe ouvre la recherche, le clavier prêt',
      await ev(() => document.activeElement && document.activeElement.id === 'p3chercher')
    );
    await p.locator('#p3chercher').fill('taverne');
    await p.waitForTimeout(200);
    const trouve = await p.locator('#p3lignes .alig:has(.anm b:text-is("Taverne"))').count();
    await tape('#p3fermerq', 300);
    verifie(
      'la recherche trouve dans toute l’île ; ✕ la ferme',
      trouve === 1 && !(await ev(() => window.VIS.page3.P3.cherche)) && !(await vu('#p3chercher')),
      String(trouve)
    );

    // ---------------------------------------------------------------- un geste sur la vue fait tourner le modèle, pas défiler la page
    await ev(() => (document.querySelector('#p3defile').scrollTop = 30));
    const d0 = await defil(),
      a0 = await ev(() => [window.VIS.vue.az, window.VIS.vue.el]);
    const c = await boite('#cv');
    // (au milieu de la vue, loin des boutons du bas : un doigt posé tout près d'un bouton le touche)
    await doigt(c.x + c.w / 2 + 40, c.y + c.h / 2 + 10, c.x + c.w / 2 - 40, c.y + c.h / 2 - 40);
    const d1 = await defil(),
      a1 = await ev(() => [window.VIS.vue.az, window.VIS.vue.el]);
    verifie(
      'un doigt sur la vue la fait tourner ; ni la liste ni la page ne défilent',
      (a1[0] !== a0[0] || a1[1] !== a0[1]) && d1.liste === d0.liste && d1.page === 0,
      JSON.stringify({ d0, d1, a0, a1 })
    );

    // ---------------------------------------------------------------- le plein écran
    await tape('#vplein', 400);
    const pl = await ev(() => {
      const r = document.querySelector('#cv').getBoundingClientRect(),
        b = document.querySelector('#vplein');
      return {
        on: document.body.classList.contains('plein'),
        cv: [r.left, r.top, r.width, r.height].map(Math.round),
        bouton: !!b.offsetParent && /Réduire/.test(b.getAttribute('aria-label'))
      };
    });
    verifie(
      'Plein écran : la vue prend tout l’écran, un bouton pour réduire',
      pl.on && pl.cv.join() === [0, 0, vp.width, vp.height].join() && pl.bouton && !(await vu('#ahaut')) && !(await vu('#p3')),
      JSON.stringify(pl)
    );
    await tape('#vplein', 400);
    const cv2 = await boite('#cv');
    verifie(
      'Réduire : la page revient comme avant',
      !(await ev(() => document.body.classList.contains('plein'))) &&
        (await vu('#ahaut')) &&
        (await vu('#p3')) &&
        Math.abs(cv2.w - cv0.w) <= 1 &&
        Math.abs(cv2.h - cv0.h) <= 1,
      JSON.stringify({ cv0, cv2 })
    );

    // ---------------------------------------------------------------- la poignée : agrandir la vue, gardé au rechargement
    const pg = await boite('#v3poignee');
    const px = pg.x + pg.w / 2 + (paysage ? 6 : 0),
      py = pg.y + pg.h / 2;
    await doigt(px, py, px + (paysage ? 80 : 0), py + (paysage ? 0 : 100));
    await p.waitForTimeout(200);
    const cv3 = await boite('#cv'),
      cle = await ev(() => JSON.parse(localStorage.getItem('atelier.vue3d') || 'null'));
    verifie(
      'glisser la poignée agrandit la vue (gardé sur le téléphone)',
      paysage
        ? Math.abs(cv3.w - cv0.w - 80) <= 8 && cle && cle.l > 0.5
        : Math.abs(cv3.h - cv0.h - 100) <= 8 && cle && cle.h > 0.22,
      JSON.stringify({ cv0, cv3, cle })
    );
    const catAvant = await ev(() => window.VIS.page3.P3.cat);
    await p.reload();
    await pret();
    const cv4 = await boite('#cv');
    verifie(
      'au rechargement : la même taille de vue, la même page',
      Math.abs(cv4.w - cv3.w) <= 1 &&
        Math.abs(cv4.h - cv3.h) <= 1 &&
        !(await vu('#accueil')) &&
        (await ev(() => window.VIS.page3.P3.cat)) === catAvant,
      JSON.stringify({ cv3, cv4 })
    );
    // tirée très loin : 60 % au plus (70 % de la largeur en paysage)
    const pg2 = await boite('#v3poignee');
    await doigt(pg2.x + pg2.w / 2 + (paysage ? 6 : 0), pg2.y + pg2.h / 2, pg2.x + pg2.w / 2 + (paysage ? 600 : 0), pg2.y + pg2.h / 2 + (paysage ? 0 : 600));
    const lim = await ev(() => {
      const a = document.querySelector('#app').getBoundingClientRect(),
        s = document.querySelector('#scene').getBoundingClientRect();
      return { h: s.height / a.height, l: s.width / a.width, liste: document.querySelector('#p3').getBoundingClientRect().height };
    });
    verifie(
      'la vue ne dépasse pas 60 % (70 % de la largeur en paysage) : la liste reste là',
      (paysage ? lim.l <= 0.701 : lim.h <= 0.601) && lim.liste > 100,
      JSON.stringify(lim)
    );
    await p.locator('#v3poignee').dblclick();
    await p.waitForTimeout(300);
    const cv5 = await boite('#cv');
    verifie(
      'deux touches sur la poignée : la taille de départ',
      Math.abs(cv5.w - cv0.w) <= 1 && Math.abs(cv5.h - cv0.h) <= 1,
      JSON.stringify({ cv0, cv5 })
    );

    // ---------------------------------------------------------------- le panneau ⋯ : au style pro, 44 px
    await tape('#bplus', 400);
    m = await mesure('#plus button,#plus a');
    verifie(
      '⋯ : Outils, Ce modèle, Vue, Infos, Aide ; 44 px au moins',
      (await vu('#bretouche')) && (await p.locator('#pcorps .pvues button').count()) >= 6 && m.petits.length === 0,
      m.petits.join(', ')
    );
    await tape('#pferme');

    // ---------------------------------------------------------------- Retoucher et Comparer prennent l'écran, puis on revient ici
    const page3 = async () =>
      (await vu('#p3')) &&
      (await vu('#app > #ahaut')) &&
      (await ev(() => document.querySelector('#aferme').classList.contains('actif')));
    await tape('#bplus', 300);
    await tape('#bretouche', 800);
    await p.waitForFunction(() => window.VIS.retouche.etat().on, null, { timeout: 20000 }).catch(() => null);
    verifie('Retoucher prend l’écran', (await ev(() => window.VIS.retouche.etat().on)) && !(await vu('#p3')));
    await tape('#edfini', 600);
    verifie('Fini : retour à la page 3D', !(await ev(() => window.VIS.retouche.etat().on)) && (await page3()));
    await tape('#bplus', 300);
    await tape('#pcomparer', 800);
    await p.waitForFunction(() => window.VIS.comparer.CP.on, null, { timeout: 20000 }).catch(() => null);
    verifie('Comparer prend l’écran', (await ev(() => window.VIS.comparer.CP.on)) && !(await vu('#p3')));
    await p.waitForFunction(() => !window.VIS.comparer.CP.cherche, null, { timeout: 30000 }).catch(() => null);
    await tape('#cpfini', 600);
    verifie('Fini : retour à la page 3D', !(await ev(() => window.VIS.comparer.CP.on)) && (await page3()));

    // ---------------------------------------------------------------- choisir un modèle pour une scène (la liste plein écran sert à ça)
    await tape('#bplus', 300);
    await tape('#pscene', 900);
    await p.waitForFunction(() => window.VIS.scene.SC.on, null, { timeout: 20000 }).catch(() => null);
    const n0 = await ev(() => window.VIS.scene.courante().items.length);
    await tape('#scitems button.ajout', 400);
    const choisir = (await vu('#liste')) && (await ev(() => document.querySelector('#liste').classList.contains('choisir')));
    await p.locator('#chercher').fill('Tortue');
    await p.waitForTimeout(200);
    await tape('#lcorps button.mod:has-text("Tortue-bosquet")', 900);
    const n1 = await ev(() => window.VIS.scene.courante().items.length);
    verifie('une scène : « Ajouter » ouvre la liste pour choisir, le modèle choisi y entre', choisir && n1 === n0 + 1 && !(await vu('#liste')), n0 + ' → ' + n1);
    await tape('#scfini', 600);
    verifie('Fini : retour à la page 3D', !(await ev(() => window.VIS.scene.SC.on)) && (await page3()));

    verifie('aucune erreur de page', errs.length === 0, [...new Set(errs)].join(' | '));
    await p.screenshot({ path: path.join(captures, 'page3d-' + profil.replace(/ /g, '-') + '.png') });
    await ctx.close();
  }
  await b.close();
  srv.close();
};
