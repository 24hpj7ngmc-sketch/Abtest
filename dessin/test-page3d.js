// Test de la page 3D de l'Atelier (étape 3 de l'Atelier pro, 03/12 : dessin/src/js/12-page3d.js ; étape 4 : la vitrine et l'éditeur), comme
// sur un iPhone 13 et un Pixel 7 (profils de Playwright, avec Chromium et de vrais événements tactiles), en portrait puis en paysage : le même
// en-tête que l'accueil, 3D allumé ; la vitrine (sa taille ; seulement le titre, ◀ ▶ et « Ouvrir » ; pas de réglages ni de repère ; elle
// tourne toute seule et s'arrête sous le doigt) ; les nombres des tuiles et la tuile allumée ; 44 px partout et rien qui dépasse ; toucher
// une ligne charge le modèle ; les flèches suivent la liste et passent d'une catégorie à l'autre ; la liste défile, pas la vue ; la bande
// collée et la remontée ; un geste sur la vue la fait tourner sans défiler la page ; l'éditeur (« Ouvrir » : tous les outils ; « ‹ Terminé » ;
// un élément choisi dans l'éditeur reste sur la vitrine ; rouvert au rechargement) ; étape 6 : plus de poignée, la vitrine a une hauteur fixe (120 px), même
// avec une vieille taille gardée, et le modèle la remplit ; le panneau ⋯ ; Retoucher et Comparer s'ouvrent depuis l'éditeur et y reviennent ; choisir un modèle pour une scène ;
// aucune erreur. Le volet (catégories, projets, Récemment, Nouvelle création, Modifier) : dessin/test-volet.js.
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
  // PROFIL='iPhone 13' : un seul téléphone, à lancer en même temps que les autres
  for (const profil of ['iPhone 13', 'iPhone 13 landscape', 'Pixel 7', 'Pixel 7 landscape']) {
    if (process.env.PROFIL && process.env.PROFIL !== profil) continue;
    const paysage = profil.includes('landscape');
    const ctx = await b.newContext(Object.assign({}, devices[profil]));
    // sans la bulle d'aide des gestes (elle se ferme au premier geste)
    await ctx.addInitScript(() => {
      try {
        localStorage.setItem('atelier.aide', '1');
        // la vitrine ne tourne pas toute seule (le test l'essaie à part)
        if (!localStorage.getItem('atelier.vitrine')) localStorage.setItem('atelier.vitrine', 'fixe');
        // étape 6 : une vieille taille de la poignée (étapes 3 à 5), mise exprès avant chaque chargement : elle doit être ignorée et effacée
        localStorage.setItem('atelier.vue3d', JSON.stringify({ h: 0.34, l: 0.62 }));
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
          T = [...document.querySelectorAll('#p3tuiles .p3tuile[data-g]')];
        return {
          g: T.map(t => t.dataset.g),
          n: T.map(t => +t.querySelector('.p3n').textContent),
          gv: C.map(k => k.g),
          nv: C.map(k => k.L.length),
          on: T.filter(t => t.classList.contains('actif') && t.getAttribute('aria-selected') === 'true').map(t => t.dataset.g),
          cat: V.P3.cat,
          duModele: (C.find(k => k.g !== '@recent' && k.L.some(e => e.it === window.VIS.etat.it)) || {}).g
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
          // l'autre page du volet (glissée sur le côté) n'est pas à l'écran : on ne la mesure pas
          const pg = e.closest('.p3page'),
            rp = pg && pg.getBoundingClientRect();
          if (rp && (rp.left >= innerWidth - 1 || rp.right <= 1)) continue;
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
    await tape('#abiblio');
    await tape('#abib3d', 400);
    // (le volet s'ouvre sur Projets depuis le 26/12 : ce test suit les catégories)
    await tape('#p3vcats', 600);
    const entete3 = await ev(() => {
      const h = document.querySelector('#ahaut');
      return {
        dans: h.parentNode.id,
        h: Math.round(h.getBoundingClientRect().height),
        segs: [...h.querySelectorAll('.asegs button')].map(x => x.id + ':' + Math.round(x.getBoundingClientRect().left)),
        d3: document.querySelector('#abiblio').classList.contains('actif') && document.querySelector('#abiblio').getAttribute('aria-current') === 'page'
      };
    });
    verifie(
      "la page 3D a l'en-tête de l'accueil (le même), Accueil allumé",
      !(await vu('#accueil')) &&
        enteteAcc.dans === 'accueil' &&
        entete3.dans === 'app' &&
        entete3.h === enteteAcc.h &&
        entete3.segs.join() === enteteAcc.segs.join() &&
        entete3.d3,
      JSON.stringify([enteteAcc, entete3])
    );
    if (paysage) verifie("en paysage, l'en-tête tient sur une ligne", entete3.h <= 70, String(entete3.h));

    // ---------------------------------------------------------------- la vue : sa place, sa taille, ce qui est dessus
    // étape 5 : on arrive sur « Tout » (les modèles des trois îles)
    verifie(
      'en arrivant sur la page 3D : le projet « Tout »',
      (await ev(() => window.VIS.page3.P3.ctx)) === 'tout' &&
        (await ev(() => document.querySelector('#p3vcats').getAttribute('aria-label'))) === 'Catégories · Tout' &&
        (await ev(() => document.querySelector('#p3bande .p3bprj').textContent)) === '· Tout',
      await ev(() => window.VIS.page3.P3.ctx + ' · ' + document.querySelector('#p3vcats').getAttribute('aria-label'))
    );
    const vp = p.viewportSize();
    const cv = await boite('#cv'),
      haut = await boite('#ahaut'),
      nouv = await boite('#p3nouv'),
      volet = await boite('#p3volet'),
      liste = await boite('#p3');
    // étape 5 : « ＋ Nouveau modèle » (bleu, 44 px, toute la largeur) sous l'en-tête, 10 px au-dessus de la vitrine, jamais dessus
    const bleu = await ev(() => {
      const b = document.querySelector('#p3nouv'),
        st = getComputedStyle(b);
      return { bg: st.backgroundColor, tx: b.textContent, ico: !!b.querySelector('.ico') };
    });
    verifie(
      '« ＋ Nouveau modèle » : bouton bleu plein, icône + texte, 44 px de haut, sous l’en-tête',
      bleu.bg === 'rgb(91, 124, 250)' && bleu.tx === 'Nouveau modèle' && bleu.ico && Math.abs(nouv.h - 44) <= 0.5 && Math.abs(nouv.y - haut.b) <= 1 && nouv.b + 9 <= cv.y,
      JSON.stringify({ bleu, nouv, haut, cv })
    );
    if (paysage)
      verifie(
        'en paysage : le bouton en haut de la colonne de gauche, la vue dessous (40 % de la largeur), le volet et la liste à droite',
        Math.abs(nouv.x - 16) <= 1 &&
          nouv.d <= cv.d &&
          Math.abs(cv.y - nouv.b - 10) <= 1 &&
          cv.x === 0 &&
          Math.abs(cv.w - vp.width * 0.4) <= 3 &&
          liste.x >= cv.d &&
          volet.x >= cv.d,
        JSON.stringify({ nouv, cv, liste })
      );
    else
      verifie(
        'en portrait : le bouton sur toute la largeur (16 px de marge), la vue 10 px dessous, alignée sur le bouton (04/12 : coins arrondis), 155 px de haut (étape 8) (malgré une vieille taille gardée), le volet dessous',
        Math.abs(nouv.x - 16) <= 1 &&
          Math.abs(nouv.d - (vp.width - 16)) <= 1 &&
          Math.abs(cv.x - nouv.x) <= 1 &&
          Math.abs(cv.d - nouv.d) <= 1 &&
          Math.abs(cv.y - nouv.b - 10) <= 1 &&
          Math.abs(cv.h - 155) <= 0.5 &&
          volet.y >= cv.b,
        JSON.stringify({ nouv, cv, volet })
      );
    // étape 6 : la vieille taille de la poignée est effacée au chargement ; plus de poignée
    verifie(
      'étape 6 : plus de poignée, la vieille taille « atelier.vue3d » effacée au chargement',
      (await ev(() => localStorage.getItem('atelier.vue3d'))) === null && !(await ev(() => document.querySelector('#v3poignee'))),
      String(await ev(() => localStorage.getItem('atelier.vue3d')))
    );
    const sur = await ev(() => ({
      sur: document.querySelector('#v3sur').textContent,
      nom: document.querySelector('#nom').textContent,
      n: window.VIS.etat.it.n,
      ori: document.querySelectorAll('#v3ori .ico').length
    }));
    verifie(
      'sur la vitrine : « catégorie · place / nombre », puis le nom et son origine',
      /^[^·]+ · \d+ \/ \d+$/.test(sur.sur) && sur.nom === sur.n && sur.ori >= 1,
      JSON.stringify(sur)
    );
    const fl = await ev(() =>
      ['#prec', '#suiv', '#cv'].map(s => {
        const r = document.querySelector(s).getBoundingClientRect();
        return [r.left, r.right, r.top + r.height / 2, r.width, r.height].map(Math.round);
      })
    );
    // étape 6 : en portrait, ▶ un peu plus bas (sous « Ouvrir », sans le toucher)
    verifie(
      '◀ ▶ ronds de 44 px, au milieu des bords de la vue (▶ un peu plus bas en portrait)',
      fl[0][3] >= 44 &&
        fl[0][4] >= 44 &&
        Math.abs(fl[0][2] - fl[2][2]) <= 2 &&
        (paysage ? Math.abs(fl[1][2] - fl[2][2]) <= 2 : fl[1][2] - fl[2][2] >= 0 && fl[1][2] - fl[2][2] <= 16) &&
        fl[0][0] - fl[2][0] < 24 &&
        fl[2][1] - fl[1][1] < 40,
      JSON.stringify(fl)
    );
    // la vitrine : seulement ◀ ▶ et « Ouvrir » (étape 6 : en haut à droite, 36 px visibles, 44 touchables) ; rien dans son bas ; rien
    // qui se chevauche ; rien qui modifie, pas de rangée de réglages ni de repère
    const vitrine = await ev(() => {
      const c = document.querySelector('#cv').getBoundingClientRect(),
        o = document.querySelector('#v3ouvrir'),
        r = o.getBoundingClientRect(),
        st = getComputedStyle(o),
        B = [...document.querySelectorAll('#scene button,#scene [role=separator]')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()),
        dessus = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return {
        boutons: [...document.querySelectorAll('#v3 button')].filter(b => b.offsetParent).map(b => b.id),
        ouvrir: {
          texte: o.textContent,
          droite: r.right >= c.right - 12,
          haut: r.top <= c.top + 8,
          visible: Math.round(r.height - parseFloat(st.borderTopWidth) - parseFloat(st.borderBottomWidth)),
          touche: Math.round(r.height)
        },
        // le bas de la vitrine (son dernier cinquième, la bande barrée en rouge par Frédéric) : vide
        enBas: B.filter(b => b.bottom > c.bottom - c.height / 5).map(b => Math.round(c.bottom - b.bottom)),
        chevauche: B.some((a, i) => B.some((b, j) => i < j && dessus(a, b))),
        bas: !!document.querySelector('#bas').offsetParent,
        repere: window.VIS.page3.repere(),
        etiquettes: (window.__etq || []).map(e => e.t)
      };
    });
    verifie(
      'la vitrine : ◀ ▶ et « Ouvrir » en haut à droite (36 px visibles, 44 touchables) ; rien dans son bas, rien ne se chevauche ; pas de réglages, pas de repère',
      vitrine.boutons.join() === 'prec,suiv,v3ouvrir' &&
        vitrine.ouvrir.texte === 'Ouvrir' &&
        vitrine.ouvrir.droite &&
        vitrine.ouvrir.haut &&
        vitrine.ouvrir.visible === 36 &&
        vitrine.ouvrir.touche === 44 &&
        !vitrine.enBas.length &&
        !vitrine.chevauche &&
        !vitrine.bas &&
        !vitrine.repere &&
        !vitrine.etiquettes.includes('1,70 m'),
      JSON.stringify(vitrine)
    );
    // étape 6 : le modèle remplit la vitrine : sa boîte à l'écran (celle de tout son mouvement s'il bouge) prend au moins 70 % de la hauteur
    // en portrait (en paysage, la vitrine est haute : 70 % de la hauteur ou de la largeur), sans sortir de la vitrine
    const cadre = await ev(() => window.VIS.boiteEcran());
    verifie(
      'étape 6 : le modèle remplit la vitrine (sa boîte à l’écran : 70 % de la hauteur au moins), sans en sortir',
      cadre &&
        cadre.x >= -0.5 &&
        cadre.y >= -0.5 &&
        cadre.x + cadre.w <= cadre.W + 0.5 &&
        cadre.y + cadre.h <= cadre.H + 0.5 &&
        (paysage ? Math.max(cadre.h / cadre.H, cadre.w / cadre.W) >= 0.7 : cadre.h / cadre.H >= 0.7),
      JSON.stringify(cadre) + ' ' + (await modele())
    );
    // elle tourne lentement toute seule ; un doigt l'arrête (elle reprend quelques secondes plus tard)
    const tour = await ev(async () => {
      const V = window.VIS.page3.VITRINE,
        az0 = window.VIS.vue.az;
      V.tourne = true;
      V.repos = 0;
      await new Promise(r => setTimeout(r, 700));
      return { az0, az1: window.VIS.vue.az };
    });
    const cvT = await boite('#cv');
    await doigt(cvT.x + cvT.w / 2 + 30, cvT.y + cvT.h / 2, cvT.x + cvT.w / 2 - 10, cvT.y + cvT.h / 2);
    const tour2 = await ev(async () => {
      const a = window.VIS.vue.az;
      await new Promise(r => setTimeout(r, 600));
      const b = window.VIS.vue.az;
      window.VIS.page3.VITRINE.tourne = false;
      return { a, b };
    });
    verifie(
      'la vitrine tourne lentement toute seule ; un doigt l’arrête',
      tour.az1 < tour.az0 - 1 && tour.az1 > tour.az0 - 15 && Math.abs(tour2.b - tour2.a) < 0.01,
      JSON.stringify({ tour, tour2 })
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
    let m = await mesure('#ahaut button,#v3 button,#bas button,#bas select,#p3 button,#p3 input');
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
        .filter(k => k.g !== '@recent')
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
    await tape('#p3tuiles .p3tuile[data-g] >> nth=' + idx, 300);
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
    await tape('#p3tuiles .p3tuile[data-g] >> nth=' + grande, 300);
    await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
    const zd = await boite('#p3defile'),
      cv0 = await boite('#cv');
    const dy = Math.min(200, zd.h * 0.6);
    await doigt(zd.x + zd.w / 2, zd.y + zd.h / 2 + dy / 2, zd.x + zd.w / 2, zd.y + zd.h / 2 - dy / 2);
    let df = await defil();
    const cv1 = await boite('#cv'),
      nouv1 = await boite('#p3nouv');
    // en portrait (étape 5), le bouton + sort par le haut et la vitrine se colle sous l'en-tête, entière ; en paysage, elle ne bouge pas
    verifie(
      paysage
        ? 'la liste défile sous le doigt ; la vue, le bouton et la page restent en place'
        : 'la liste défile sous le doigt ; le bouton + sort par le haut, la vue se colle sous l’en-tête, entière ; la page reste en place',
      df.liste > 20 &&
        df.page === 0 &&
        (paysage
          ? JSON.stringify(cv0) === JSON.stringify(cv1) && JSON.stringify(nouv1) === JSON.stringify(nouv)
          : Math.abs(cv1.y - haut.b) <= 1 && cv1.h === cv0.h && cv1.w === cv0.w && nouv1.b <= haut.b + 1),
      JSON.stringify({ df, cv0, cv1, nouv1 })
    );
    if (!paysage) {
      // jusqu'au bas de la liste, la vitrine reste collée, entière ; tout en haut, le bouton revient au-dessus d'elle
      await ev(() => {
        const d = document.querySelector('#p3defile');
        d.scrollTop = d.scrollHeight;
      });
      await p.waitForTimeout(200);
      const cvBas = await boite('#cv');
      await ev(() => (document.querySelector('#p3defile').scrollTop = 0));
      await p.waitForTimeout(200);
      const nouvHaut = await boite('#p3nouv'),
        cvHaut = await boite('#cv');
      verifie(
        'au bas de la liste, la vitrine est toujours collée sous l’en-tête ; remontée tout en haut, le bouton + réapparaît au-dessus',
        Math.abs(cvBas.y - haut.b) <= 1 && cvBas.h === cv0.h && JSON.stringify(nouvHaut) === JSON.stringify(nouv) && JSON.stringify(cvHaut) === JSON.stringify(cv0),
        JSON.stringify({ cvBas, nouvHaut, cvHaut })
      );
    }

    // ---------------------------------------------------------------- la bande collée sous la vue, et la remontée
    await ev(() => {
      const d = document.querySelector('#p3defile'),
        t = document.querySelector('#p3volet');
      d.scrollTop = Math.min(d.scrollHeight - d.clientHeight, t.offsetTop + t.offsetHeight + 120);
    });
    await p.waitForTimeout(200);
    // la bande : collée sous la vitrine (en paysage : en haut de la liste) ; si la ligne du modèle n'est pas à l'écran, son nom en petit
    const colle = await ev(paysage => {
      const b = document.querySelector('#p3bande'),
        d = document.querySelector(paysage ? '#p3defile' : '#scene').getBoundingClientRect(),
        n = document.querySelector('#p3bnom'),
        l = document.querySelector('#p3lignes .alig.courant'),
        rl = l && l.getBoundingClientRect(),
        rb = b.getBoundingClientRect();
      return {
        colle: b.classList.contains('colle'),
        haut: Math.round(rb.top - (paysage ? d.top : d.bottom)),
        ligneVue: !!rl && rl.bottom > rb.bottom && rl.top < innerHeight,
        nom: n && !n.hidden && n.offsetParent ? n.textContent : '',
        n: window.VIS.etat.it.n
      };
    }, paysage);
    verifie(
      'le volet sorti : la bande reste collée sous la vue ; la ligne du modèle hors de l’écran : son nom dans la bande',
      colle.colle && Math.abs(colle.haut) <= 1 && (colle.ligneVue ? !colle.nom : colle.nom === colle.n),
      JSON.stringify(colle)
    );
    await tape('#p3remonter', 900);
    df = await defil();
    verifie(
      'toucher la bande remonte au volet',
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

    // ---------------------------------------------------------------- l'éditeur : « Ouvrir » donne tous les outils, « ‹ Terminé » revient
    // (un autre modèle d'abord : si Braise est déjà affiché, la page ne change pas de catégorie et sa ligne n'est pas dans la liste)
    await ev(() => window.VIS.afficher('hero.roc', { recentrer: true }));
    await p.waitForTimeout(300);
    await ev(() => window.VIS.afficher('hero.braise', { recentrer: true }));
    await p.waitForTimeout(300);
    await tape('#v3ouvrir', 600);
    const ed = await ev(() => {
      const r = document.querySelector('#cv').getBoundingClientRect(),
        h = document.querySelector('#v3ed').getBoundingClientRect(),
        o = document.querySelector('#v3outils').getBoundingClientRect(),
        vu = s => !!document.querySelector(s).offsetParent;
      return {
        on: document.body.classList.contains('editeur'),
        cv: [r.left, r.top, r.right, r.bottom].map(Math.round),
        haut: Math.round(h.bottom),
        outils: [o.left, o.top, o.right, o.bottom].map(Math.round),
        vus: ['#v3termine', '#bphoto', '#bplus', '#vcentre', '#vanim', '#prec', '#suiv', '#v3retoucher', '#v3comparer', '#v3scene', '#bas'].filter(vu),
        caches: ['#ahaut', '#p3', '#v3ouvrir', '#v3titre'].filter(s => !vu(s)),
        titre: document.querySelector('#v3edsur').textContent,
        nom: document.querySelector('#v3ednom').textContent,
        n: window.VIS.etat.it.n,
        repere: window.VIS.page3.repere() === window.VIS.etat.ref
      };
    });
    verifie(
      '« Ouvrir » : l’éditeur prend l’écran avec tous les outils (‹ Terminé, Photo, ⋯, Recentrer, Pause, ◀ ▶, réglages, Retoucher, Comparer, Ajouter à une scène)',
      ed.on &&
        ed.vus.length === 11 &&
        ed.caches.length === 4 &&
        ed.cv[0] === 0 &&
        ed.cv[2] === vp.width &&
        Math.abs(ed.cv[1] - ed.haut) <= 1 &&
        (paysage ? ed.outils[3] <= ed.cv[1] + 1 : ed.outils[1] >= ed.cv[3] - 1 && ed.outils[3] <= vp.height + 1) &&
        /^[^·]+ · \d+ \/ \d+ · [\d\s\u00a0\u202f]+ triangles$/.test(ed.titre) &&
        ed.nom === ed.n &&
        ed.repere,
      JSON.stringify(ed)
    );
    m = await mesure('#v3ed button,#v3 button,#bas button,#bas select,#v3outils button');
    verifie('l’éditeur : 44 px au moins, rien ne dépasse', m.petits.length === 0 && !m.dehors.length, JSON.stringify(m));
    // un élément choisi dans l'éditeur reste sur la vitrine (rien ne se remet à zéro)
    const el0 = await ev(() => window.VIS.etat.el);
    await tape('#opts button.dot:not(.on)', 400);
    const el1 = await ev(() => window.VIS.etat.el);
    // rouvert au rechargement
    await p.reload();
    await pret();
    const edRe = await ev(() => document.body.classList.contains('editeur') && window.VIS.etat.el);
    await tape('#v3termine', 500);
    const cv2 = await boite('#cv');
    verifie(
      'un élément choisi dans l’éditeur : l’éditeur rouvert au rechargement, puis « ‹ Terminé » : la vitrine le garde, à sa taille',
      el1 !== el0 &&
        edRe === el1 &&
        (await ev(() => !document.body.classList.contains('editeur') && window.VIS.etat.el)) === el1 &&
        (await vu('#ahaut')) &&
        (await vu('#p3')) &&
        !(await vu('#bas')) &&
        Math.abs(cv2.w - cv0.w) <= 1 &&
        Math.abs(cv2.h - cv0.h) <= 1,
      JSON.stringify({ el0, el1, edRe, cv0, cv2 })
    );
    // la touche P (l'ancien plein écran) ouvre et ferme l'éditeur ; Échap le ferme
    await p.keyboard.press('p');
    await p.waitForTimeout(300);
    const parP = await ev(() => document.body.classList.contains('editeur'));
    await p.keyboard.press('Escape');
    await p.waitForTimeout(300);
    verifie('P ouvre l’éditeur, Échap le ferme', parP && !(await ev(() => document.body.classList.contains('editeur'))));

    // ---------------------------------------------------------------- étape 6 : plus de poignée ; au rechargement, la même vitrine (sa hauteur
    // fixe, malgré la vieille taille remise avant le chargement), la même page
    const catAvant = await ev(() => window.VIS.page3.P3.cat);
    await p.reload();
    await pret();
    const cv4 = await boite('#cv');
    verifie(
      'au rechargement : la même taille de vitrine (la vieille taille ignorée et effacée), la même page',
      Math.abs(cv4.w - cv0.w) <= 1 &&
        Math.abs(cv4.h - cv0.h) <= 1 &&
        (paysage || Math.abs(cv4.h - 155) <= 0.5) &&
        (await ev(() => localStorage.getItem('atelier.vue3d'))) === null &&
        !(await vu('#accueil')) &&
        (await ev(() => window.VIS.page3.P3.cat)) === catAvant,
      JSON.stringify({ cv0, cv4 })
    );

    // ---------------------------------------------------------------- le panneau ⋯ (dans l'éditeur) : au style pro, 44 px
    await tape('#v3ouvrir', 500);
    await tape('#bplus', 400);
    m = await mesure('#plus button,#plus a');
    verifie(
      '⋯ : Outils, Ce modèle, Vue, Infos, Aide ; 44 px au moins',
      (await vu('#bretouche')) && (await p.locator('#pcorps .pvues button').count()) >= 6 && m.petits.length === 0,
      m.petits.join(', ')
    );
    await tape('#pferme');

    // ---------------------------------------------------------------- Retoucher et Comparer (dans l'éditeur) prennent l'écran, puis on revient
    // à l'éditeur ; « ‹ Terminé » ramène à la page 3D
    const editeur = async () =>
      (await vu('#v3ed')) && (await vu('#v3outils')) && !(await vu('#p3')) && (await ev(() => document.body.classList.contains('editeur')));
    const page3 = async () =>
      (await vu('#p3')) &&
      (await vu('#app > #ahaut')) &&
      (await ev(() => document.querySelector('#abiblio').classList.contains('actif')));
    await tape('#v3retoucher', 800);
    await p.waitForFunction(() => window.VIS.retouche.etat().on, null, { timeout: 20000 }).catch(() => null);
    verifie('Retoucher (de l’éditeur) prend l’écran', (await ev(() => window.VIS.retouche.etat().on)) && !(await vu('#p3')) && !(await vu('#v3ed')));
    await tape('#edfini', 600);
    verifie('Fini : retour à l’éditeur', !(await ev(() => window.VIS.retouche.etat().on)) && (await editeur()));
    await tape('#v3comparer', 800);
    await p.waitForFunction(() => window.VIS.comparer.CP.on, null, { timeout: 20000 }).catch(() => null);
    verifie('Comparer (de l’éditeur) prend l’écran', (await ev(() => window.VIS.comparer.CP.on)) && !(await vu('#p3')));
    await p.waitForFunction(() => !window.VIS.comparer.CP.cherche, null, { timeout: 30000 }).catch(() => null);
    await tape('#cpfini', 600);
    verifie('Fini : retour à l’éditeur', !(await ev(() => window.VIS.comparer.CP.on)) && (await editeur()));
    await tape('#v3termine', 500);
    verifie('« ‹ Terminé » : retour à la page 3D', await page3());
    // depuis la vitrine, ⋯ d'une ligne › Retoucher ouvre d'abord l'éditeur (on y revient en sortant)
    await tape('#p3lignes .alig.courant .aopt', 400);
    await tape('#mmretoucher', 800);
    await p.waitForFunction(() => window.VIS.retouche.etat().on, null, { timeout: 20000 }).catch(() => null);
    const viaLigne = await ev(() => window.VIS.retouche.etat().on);
    await tape('#edfini', 600);
    verifie('⋯ d’une ligne › Retoucher : par l’éditeur (on y revient)', viaLigne && (await editeur()));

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
    verifie('Fini : retour à l’éditeur', !(await ev(() => window.VIS.scene.SC.on)) && (await editeur()));
    await tape('#v3termine', 500);
    verifie('« ‹ Terminé » : retour à la page 3D (après une scène)', await page3());

    verifie('aucune erreur de page', errs.length === 0, [...new Set(errs)].join(' | '));
    await p.screenshot({ path: path.join(captures, 'page3d-' + profil.replace(/ /g, '-') + '.png') });
    await ctx.close();
  }
  await b.close();
  srv.close();
};
