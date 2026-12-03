// Test des outils de l'Atelier : l'accueil au style pro (03/12 : en-tête, Nouveau, Reprendre, Projets, Collections, la liste « Mes modèles »,
// Suggestions de Claude, Scènes, Réglages), le rangement, les vignettes prêtes d'avance, les scènes, comparer, la barre d'outils de la vue,
// le passage d'une île à l'autre ; et l'étape 2 du 03/12 (etape2) : les dossiers de l'étape 1 devenus projets, Reprendre vide puis rempli,
// Récents, les origines et leur filtre, un projet créé, rempli, renommé, supprimé, Organiser au doigt (événements tactiles), le
// rechargement de chaque écran
// comme sur un téléphone Android : profil Pixel 7 de Playwright, en portrait puis en paysage. Appelé par dessin/test.js, qui compte les OK
// et les ratés. Les pages sont servies par un petit serveur (le dossier dessin/, comme GitHub Pages) pour que les images se chargent.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { devices } = require('playwright');

function serveur(dir) {
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.webmanifest': 'application/manifest+json',
    '.json': 'application/json'
  };
  const s = http.createServer((q, r) => {
    const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const f = path.join(dir, u.endsWith('/') ? u + 'index.html' : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      r.writeHead(404);
      r.end();
      return;
    }
    r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  });
  return new Promise(res => s.listen(0, '127.0.0.1', () => res(s)));
}

module.exports = async function testOutils(chromium, args, note) {
  const dir = __dirname;
  const srv = await serveur(dir);
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const captures = process.env.CAPTURES || os.tmpdir();
  const b = await chromium.launch({ args });
  // ================================================================ l'étape 2 du 03/12 (retours de Frédéric) : un téléphone qui avait la
  // sauvegarde de l'étape 1 (dossiers) ; Reprendre vide puis rempli ; les origines ; un projet ; Organiser au doigt ; le rechargement
  async function etape2(profil) {
    const portrait = !profil.includes('landscape');
    const ctx = await b.newContext(Object.assign({}, devices[profil]));
    // la sauvegarde d'un téléphone à l'étape 1 (avant les projets) : favoris, deux dossiers (avec leurs émojis d'alors), statuts, un nom
    // gardé, des récents, le fond, la vue de la liste
    const ETAPE1 = {
      fav: ['index.html|dragon.feu.v2', 'toit.html|hero.roc'],
      dossiers: [
        {
          id: 'd1',
          nom: 'Créatures',
          ic: '🐉',
          m: ['index.html|dragon.feu.v2', 'index.html|requin.eau.lisse', 'toit.html|hero.roc']
        },
        { id: 'd3', nom: 'À montrer à Frédéric', ic: '⭐', m: ['index.html|inspi.raie'] }
      ],
      statut: { 'index.html|dragon.feu.v2': 'cours', 'index.html|requin.eau': 'valide' },
      recents: ['index.html|requin.eau', 'toit.html|hero.roc'],
      noms: { 'toit.html|hero.roc': 'Roc' }
    };
    await ctx.addInitScript(e1 => {
      // la vitrine de la page 3D ne tourne pas toute seule pendant les tests (étape 4 : l'angle de la vue gardé, les captures)
      if (!localStorage.getItem('atelier.vitrine')) localStorage.setItem('atelier.vitrine', 'fixe');
      if (localStorage.getItem('test.etape1')) return;
      localStorage.setItem('test.etape1', '1');
      localStorage.setItem('atelier.rangement', JSON.stringify(e1));
      localStorage.setItem('atelier.fond', 'studio');
      localStorage.setItem('atelier.liste', JSON.stringify({ vueA: 'liste' }));
    }, ETAPE1);
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => {
      if (m.type() === 'error') errs.push(m.text());
    });
    const verifie = (nom, cond, detail) => note('outils ' + profil + ' : ' + nom, cond, detail);
    const ev = (fn, a) => p.evaluate(fn, a);
    const tape = async (sel, attente) => {
      await p.locator(sel).first().tap();
      await p.waitForTimeout(attente || 250);
    };
    const vu = sel => p.locator(sel).first().isVisible();
    // l'accueil depuis la page 3D : si l'éditeur est ouvert (étape 4 : on y revient après un mode), « ‹ Terminé » d'abord
    const versAccueil = async attente => {
      if (await p.evaluate(() => document.body.classList.contains('editeur'))) await tape('#v3termine', 400);
      await tape('#aaccueil', attente);
    };
    const pret = async () => {
      await p.waitForFunction(() => window.VIS && window.VIS.info, null, { timeout: 60000 });
      await p.waitForTimeout(600);
    };
    const recharger = async () => {
      await p.reload();
      await pret();
    };
    // Reprendre sans ce qui vient du dépôt (les dates de git : ce que Claude a modifié, les dessins envoyés), pour voir ce que fait l'appli
    const sansDepot = () =>
      ev(() => {
        const D = window.VIS.modifs.DATES;
        for (const k of ['m', 'i']) for (const x in D[k] || {}) delete D[k][x];
        if (!document.querySelector('#accueil').hidden) window.VIS.accueil.page(window.VIS.accueil.ACC.page);
      });
    const taille44 = async quoi => {
      const m = await ev(() => {
        const A = document.querySelector('#accueil');
        const petits = [...A.querySelectorAll('button,a,input,.apoignee')]
          .filter(e => {
            const r = e.getBoundingClientRect();
            return e.offsetParent && r.width > 0 && r.height < 43.5;
          })
          .map(e => e.id || e.className || e.textContent.slice(0, 20));
        const pg = [...A.querySelectorAll('.apanneau')].find(x => !x.hidden);
        const large =
          pg.scrollWidth <= pg.clientWidth + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1 &&
          A.querySelector('#ahaut').scrollWidth <= innerWidth + 1;
        return { petits, large, page: pg.id };
      });
      verifie(quoi + ' : 44 px de haut au moins, rien ne dépasse', !m.petits.length && m.large, JSON.stringify(m));
    };
    // la feuille du bas (⋯, projets) : 44 px pour tout ce qui se touche, rien ne dépasse
    const taille44M = async quoi => {
      const m = await ev(() => {
        const c = document.querySelector('#mmcorps');
        const petits = [...document.querySelectorAll('#mmenu button,#mmenu input')]
          .filter(e => {
            const r = e.getBoundingClientRect();
            return e.offsetParent && r.width > 0 && (r.height < 43.5 || r.width < 43.5);
          })
          .map(e => e.id || e.className || e.textContent.slice(0, 20));
        return {
          petits,
          large: c.scrollWidth <= c.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1
        };
      });
      verifie(quoi + ' : 44 px au moins, rien ne dépasse', !m.petits.length && m.large, JSON.stringify(m));
    };
    // le doigt (événements tactiles de Chromium, qui en fait des Pointer Events « touch », comme sur un téléphone)
    const centre = async sel => {
      const r = await p.locator(sel).first().boundingBox();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    };
    // glisser de « de » à « vers », puis tenir le doigt un moment (près du bord, la page défile pendant ce temps, comme on le ferait :
    // en paysage, la ligne de départ et celle d'arrivée sont toutes deux près d'un bord)
    const doigt = async (de, vers, pas = 16, tenir = 700) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: de.x, y: de.y }] });
      for (let i = 1; i <= pas; i++) {
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: de.x + ((vers.x - de.x) * i) / pas, y: de.y + ((vers.y - de.y) * i) / pas }]
        });
        await p.waitForTimeout(16);
      }
      await p.waitForTimeout(tenir);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(300);
    };
    const appuiLong = async sel => {
      const c = await centre(sel);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [c] });
      await p.waitForTimeout(750);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(300);
    };
    // amener un élément vers le haut de sa page (sous l'en-tête), pour le toucher
    const amener = sel =>
      ev(s => {
        const e = document.querySelector(s),
          pg = e.closest('.apanneau');
        pg.scrollTop += e.getBoundingClientRect().top - pg.getBoundingClientRect().top - 40;
      }, sel);

    // ---------------------------------------------------------------- une nouvelle ouverture : l'accueil ; les dossiers devenus projets
    await p.goto(base + 'index.html');
    await pret();
    verifie(
      'étape 2 : une nouvelle ouverture de l’appli montre l’accueil',
      (await vu('#accueil')) && (await ev(() => window.VIS.accueil.ACC.page)) === 'accueil'
    );
    const cv = await ev(() => {
      const R = window.VIS.rangement.RG,
        brut = JSON.parse(localStorage.getItem('atelier.rangement'));
      return {
        projets: R.projets.map(p => [p.id, p.nom, p.coul, p.m.join('+')].join(':')),
        dossiers: JSON.stringify(brut.dossiers),
        fav: brut.fav.join(),
        statut: JSON.stringify(brut.statut),
        noms: JSON.stringify(brut.noms),
        recents: brut.recents.slice(-2).join(),
        cles: Object.keys(localStorage)
          .filter(k => k.startsWith('atelier.'))
          .sort()
          .join(),
        lignes: [...document.querySelectorAll('#aprojets .arow[data-p^="p:"]')].map(
          l => l.dataset.p + ':' + l.querySelector('b').textContent
        ),
        mesDossiers:
          document.querySelectorAll('#adossiers,[data-c^="d:"]').length +
          (/Mes dossiers/.test(document.querySelector('#accueil').innerText) ? 1 : 0)
      };
    });
    verifie(
      'les dossiers de l’étape 1 deviennent des projets (mêmes noms, même contenu, d1 → p1, d3 → p3), une seule fois',
      cv.projets.join(' / ') ===
        'p1:Créatures:0:index.html|dragon.feu.v2+index.html|requin.eau.lisse+toit.html|hero.roc / p3:À montrer à Frédéric:1:index.html|inspi.raie' &&
        cv.lignes.join() === 'p:p1:Créatures,p:p3:À montrer à Frédéric' &&
        cv.mesDossiers === 0,
      JSON.stringify(cv)
    );
    verifie(
      'rien de perdu : les dossiers restent tels quels dans « atelier.rangement », favoris, statuts, noms, récents, fond, vue de la liste',
      cv.dossiers === JSON.stringify(ETAPE1.dossiers) &&
        cv.fav === ETAPE1.fav.join() &&
        cv.statut === JSON.stringify(ETAPE1.statut) &&
        cv.noms.includes('"toit.html|hero.roc":"Roc"') &&
        cv.recents === ETAPE1.recents.join() &&
        ['atelier.fond', 'atelier.liste', 'atelier.rangement'].every(k => cv.cles.split(',').includes(k)),
      JSON.stringify(cv)
    );
    await recharger();
    verifie(
      'la conversion ne se refait pas au rechargement (toujours deux projets)',
      (await ev(() => window.VIS.rangement.RG.projets.map(p => p.id).join())) === 'p1,p3'
    );

    // ---------------------------------------------------------------- Reprendre : vide, puis rempli par une retouche, un dessin, une scène
    await sansDepot();
    const vide = await ev(() => ({
      t: (document.querySelector('#areprendre.arepvide') || {}).textContent,
      n: document.querySelectorAll('#areprendre .acarte').length
    }));
    verifie(
      'Reprendre vide : « Ce que tu modifies apparaîtra ici. »',
      vide.t === 'Ce que tu modifies apparaîtra ici.' && vide.n === 0,
      JSON.stringify(vide)
    );
    // voir des modèles ne les met pas dans Reprendre, mais dans Récents (l'historique reste)
    for (const k of ['inspi.tortue', 'inspi.raie']) {
      await ev(k => window.VIS.rangement.ouvrir(k), k);
      await p.waitForFunction(k => window.VIS.etat.it.id === k && !window.VIS.rangement.CHG.it, k, { timeout: 30000 });
    }
    await ev(() => window.VIS.accueil.ouvrir());
    await p.waitForTimeout(300);
    await sansDepot();
    const rec = await ev(() => ({
      reprendre: document.querySelectorAll('#areprendre .acarte').length,
      recents: window.VIS.rangement.RG.recents.slice(0, 4).join(),
      tous: window.VIS.rangement.RG.recents.join(),
      n: (document.querySelector('#acollections [data-c="recents"] .anb') || {}).textContent
    }));
    verifie(
      'voir deux modèles : Reprendre reste vide, Récents garde l’historique (les deux, puis ceux d’avant)',
      rec.reprendre === 0 &&
        rec.recents.startsWith('index.html|inspi.raie,index.html|inspi.tortue,') &&
        rec.tous.includes('index.html|requin.eau') &&
        rec.tous.includes('toit.html|hero.roc') &&
        /^\d+$/.test(rec.n || '') &&
        +rec.n >= 4,
      JSON.stringify(rec)
    );
    await tape('#acollections [data-c="recents"]');
    verifie(
      'Récents : la liste des modèles vus',
      (await p.locator('#alignes .alig[data-r="index.html|inspi.raie"]').count()) === 1 &&
        (await p.locator('#alignes .alig[data-r="index.html|inspi.tortue"]').count()) === 1
    );
    await tape('#apm .aretour');
    // une retouche enregistrée il y a 25 min (la Taverne), un dessin de Planche modifié il y a 2 h : comme sur le téléphone
    await ev(async () => {
      localStorage.setItem(
        'atelier.retouches',
        JSON.stringify({
          'vil.taverne': {
            cle: 'vil.taverne',
            nom: 'Taverne',
            page: 'index.html',
            variantes: {
              'lvl=1': {
                quand: new Date(Date.now() - 25 * 60e3).toISOString(),
                pieces: { 'body:1': { c: '#c7776a' } },
                ajouts: []
              }
            }
          }
        })
      );
      const d = await new Promise((ok, ko) => {
        const r = indexedDB.open('planche', 1);
        r.onupgradeneeded = () => {
          for (const n of ['dessins', 'blobs', 'brouillons'])
            if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n);
        };
        r.onsuccess = () => ok(r.result);
        r.onerror = () => ko(r.error);
      });
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 120;
      const g = c.getContext('2d');
      g.fillStyle = '#e9e2d0';
      g.fillRect(0, 0, 160, 120);
      g.strokeStyle = '#333';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(80, 60, 35, 0, 6.3);
      g.stroke();
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      await new Promise((ok, ko) => {
        const tx = d.transaction(['dessins', 'blobs'], 'readwrite');
        tx.objectStore('blobs').put(blob, 'tv1');
        tx.objectStore('dessins').put(
          {
            id: 'tx1',
            titre: 'Croquis du golem',
            vignette: 'tv1',
            creeLe: Date.now() - 3 * 3600e3,
            modifieLe: Date.now() - 2 * 3600e3 - 60e3,
            w: 160,
            h: 120
          },
          'tx1'
        );
        tx.oncomplete = ok;
        tx.onerror = () => ko(tx.error);
      });
    });
    await recharger();
    await sansDepot();
    await p.waitForTimeout(300);
    // une scène faite maintenant : Nouveau → Scène 3D, un modèle ajouté, Fini
    await tape('#anouveau');
    await tape('#anvscene', 600);
    await ev(() =>
      window.VIS.scene.ajouter(
        window.VIS.tous.find(i => i.id === 'inspi.tortue'),
        {}
      )
    );
    await p.waitForTimeout(800);
    const sid = await ev(() => window.VIS.scene.courante().id);
    await tape('#scfini', 400);
    await versAccueil(400);
    await sansDepot();
    await p.waitForTimeout(300);
    const plein = await ev(() =>
      [...document.querySelectorAll('#areprendre .acarte')].map(c => ({
        m: c.dataset.m,
        n: c.querySelector('b').textContent,
        quoi: c.querySelector('.ail').textContent,
        quand: c.querySelector('.aqd>span:last-child').textContent,
        parcours: (c.querySelector('.aparcico') || { getAttribute: () => '' }).getAttribute('aria-label'),
        img: !!c.querySelector('img,.avigic')
      }))
    );
    verifie(
      'Reprendre rempli : la scène (à l’instant), la retouche (il y a 25 min), le dessin de Planche (il y a 2 h), avec leurs étiquettes',
      plein.map(c => [c.m, c.quoi, c.quand].join(' ')).join(' / ') ===
        [
          's:' + sid + ' Scène à l’instant',
          'm:index.html|vil.taverne Retouché dans l’app il y a 25 min',
          'd:tx1 Dessin 2D il y a 2 h'
        ].join(' / ') && plein.every(c => c.img),
      JSON.stringify(plein)
    );
    verifie(
      'Reprendre : le parcours en icônes sur chaque carte',
      plein.map(c => c.parcours).join(' / ') ===
        'Parcours : Dans l’appli (scène) / Parcours : Claude → Retouché / Parcours : Dans l’appli (Planche)',
      plein.map(c => c.parcours).join(' / ')
    );
    verifie(
      "Reprendre rempli : pas d'émoji",
      await ev(() => !/\p{Extended_Pictographic}/u.test(document.querySelector('#areprendre').innerText))
    );
    await taille44('accueil, Reprendre rempli');
    if (portrait) await p.screenshot({ path: path.join(captures, 'outils2-reprendre.png') });
    // « Tout voir » : tout ce qui a été modifié, du plus récent au plus ancien
    await tape('#atoutvoir');
    const tv = await ev(() => ({
      page: window.VIS.accueil.ACC.page,
      l: [...document.querySelectorAll('#amodifs .alig')].map(l => l.dataset.m)
    }));
    verifie(
      '« Tout voir » : la page Modifiés, les trois choses dans l’ordre',
      tv.page === 'modifs' && tv.l.join() === ['s:' + sid, 'm:index.html|vil.taverne', 'd:tx1'].join(),
      JSON.stringify(tv)
    );
    await taille44('Modifiés');

    // ---------------------------------------------------------------- d'où vient chaque chose : la colonne, le parcours, le filtre
    const par = await ev(() => {
      const P = window.VIS.origine.parcoursModele,
        t = k =>
          P(window.VIS.tous.find(i => i.id === k))
            .map(x => x.o + ':' + x.t)
            .join(' → ');
      return {
        dragon: t('dragon.feu.v2'),
        requin: t('requin.six'),
        raie: t('inspi.raie'),
        taverne: t('vil.taverne'),
        arbre: t(window.VIS.tous.find(i => /^Arbre/.test(i.n)).id)
      };
    });
    verifie(
      'origines : le dragon tête 2 et le requin (champ origine) À la main → Claude ; la raie (Suggestion) Claude ; la taverne retouchée Claude → Retouché',
      par.dragon === 'main:À la main → claude:Claude' &&
        par.requin === 'main:À la main → claude:Claude' &&
        par.raie === 'claude:Claude' &&
        par.arbre === 'claude:Claude' &&
        par.taverne === 'claude:Claude → app:Retouché',
      JSON.stringify(par)
    );
    await ev(() => window.VIS.accueil.liste('tout'));
    await p.waitForTimeout(300);
    const col = await ev(() => {
      const o = r => {
        const l = document.querySelector('#alignes .alig[data-r="' + r + '"]');
        const m = l && l.querySelector('.acor .aori');
        if (!m) return null;
        const mot = m.querySelector('.aorimot'),
          ic = m.querySelector('.ico');
        return m.dataset.o + (mot && mot.offsetParent ? ':' + mot.textContent : '') + ':' + getComputedStyle(ic).color;
      };
      const tete = [...document.querySelectorAll('#apm .atable span')].map(s => s.textContent);
      // la colonne est entre le nom et le statut
      const l = document.querySelector('#alignes .alig[data-r="index.html|dragon.feu.v2"]');
      const x = s => l.querySelector(s).getBoundingClientRect().left;
      return {
        dragon: o('index.html|dragon.feu.v2'),
        raie: o('index.html|inspi.raie'),
        tete,
        ordre: x('.atx') < x('.acor') && x('.acor') < x('.acst')
      };
    });
    verifie(
      'la colonne ORIGINE, entre le nom et le statut : ' +
        (portrait ? "l'icône seule en portrait" : "l'icône et le mot en paysage") +
        ', de sa couleur',
      col.tete.join() === 'Nom,Origine,Statut' &&
        col.ordre &&
        col.dragon === (portrait ? 'main' : 'main:À la main') + ':rgb(224, 169, 109)' &&
        col.raie === (portrait ? 'claude' : 'claude:Claude') + ':rgb(167, 139, 250)',
      JSON.stringify(col)
    );
    await taille44('la liste avec la colonne ORIGINE');
    if (portrait) await p.screenshot({ path: path.join(captures, 'outils2-origine.png') });
    await tape('#alignes .alig[data-r="index.html|dragon.feu.v2"] .aopt');
    const fiche = await ev(() => {
      const a = document.querySelector('#mmcorps .aparcours');
      return {
        l: a && a.getAttribute('aria-label'),
        premier: a === document.querySelector('#mmcorps').firstElementChild,
        pas: a ? [...a.querySelectorAll('.apas')].map(x => x.dataset.o).join() : ''
      };
    });
    verifie(
      'la fiche ⋯ commence par le parcours : À la main → Claude',
      fiche.l === 'Parcours : À la main, puis Claude' && fiche.premier && fiche.pas === 'main,claude',
      JSON.stringify(fiche)
    );
    await tape('#mmferme');
    await tape('#alignes .alig[data-r="index.html|vil.taverne"] .aopt');
    verifie(
      'la fiche de la taverne retouchée : Claude → Retouché',
      (await ev(() => document.querySelector('#mmcorps .aparcours').getAttribute('aria-label'))) ===
        'Parcours : Claude, puis Retouché'
    );
    await tape('#mmferme');
    // le filtre par origine
    const filtre = async f => {
      await tape('#afiltres button[data-f="' + f + '"]', 350);
      return ev(() => ({
        r: [...document.querySelectorAll('#alignes .alig')].map(l => l.dataset.r || ''),
        o: [...new Set([...document.querySelectorAll('#alignes .alig .aori')].map(x => x.dataset.o))].join(),
        envoyes: [...document.querySelectorAll('#alignes .alig .ameta')].filter(x =>
          /^Dessin envoyé/.test(x.textContent)
        ).length
      }));
    };
    const fm = await filtre('o:main');
    verifie(
      'filtre « À la main » : le dragon et les requins (dessinés d’abord), et les dessins envoyés',
      ['dragon.feu', 'dragon.feu.v2', 'dragon.feu.vol', 'requin.eau', 'requin.eau.lisse', 'requin.six'].every(k =>
        fm.r.includes('index.html|' + k)
      ) &&
        fm.envoyes >= 1 &&
        fm.o === 'main',
      JSON.stringify(fm)
    );
    const fa = await filtre('o:app');
    verifie(
      'filtre « Dans l’appli » : la taverne retouchée, le dessin de Planche, la scène',
      fa.r.sort().join() === ['d:tx1', 'index.html|vil.taverne', 's:' + sid].sort().join(),
      JSON.stringify(fa)
    );
    await taille44('la liste filtrée « Dans l’appli »');
    const fc = await filtre('o:claude');
    verifie(
      'filtre « Claude » : les modèles du jeu et les Suggestions, pas les dessins',
      fc.r.length > 50 &&
        fc.r.includes('index.html|inspi.raie') &&
        fc.r.includes('index.html|dragon.feu.v2') &&
        fc.envoyes === 0 &&
        !fc.r.includes('d:tx1'),
      JSON.stringify({ n: fc.r.length, o: fc.o })
    );
    await tape('#afiltres button[data-f="tout"]');

    // ---------------------------------------------------------------- un projet : créé, rempli (modèle, dessin, scène), renommé, supprimé
    await tape('#apm .aretour');
    await amener('#anvprojet');
    await tape('#anvprojet');
    const nv = await ev(() => ({
      titre: document.querySelector('#mmtitre').textContent,
      couleurs: document.querySelectorAll('#mmcorps .mmcouleurs button').length,
      gris: (document.querySelector('#mmcorps .mmgris') || {}).textContent,
      champ: !!document.querySelector('#mmnom')
    }));
    verifie(
      '« Nouveau projet » : un nom, six couleurs, la phrase grise (le projet reste sur ce téléphone)',
      nv.titre === 'Nouveau projet' && nv.couleurs === 6 && /reste sur ce téléphone/.test(nv.gris || '') && nv.champ,
      JSON.stringify(nv)
    );
    await taille44M('« Nouveau projet »');
    await p.locator('#mmnom').fill('Golems');
    await tape('#mmcorps .mmcouleurs button[data-c="2"]');
    if (portrait) await p.screenshot({ path: path.join(captures, 'outils2-nouveau-projet.png') });
    await tape('#mmcreer', 400);
    const pg = await ev(() => {
      const P = window.VIS.rangement.RG.projets.find(p => p.nom === 'Golems');
      return {
        p: P,
        f: window.VIS.accueil.ACC.filtre,
        page: window.VIS.accueil.ACC.page,
        fil: document.querySelector('#afil b').textContent
      };
    });
    verifie(
      'le projet « Golems » (ocre) est créé, sa liste s’ouvre',
      pg.p &&
        pg.p.coul === 2 &&
        pg.p.m.length === 0 &&
        pg.page === 'liste' &&
        pg.f === 'p:' + pg.p.id &&
        pg.fil === 'Golems',
      JSON.stringify(pg)
    );
    const pid = pg.p ? pg.p.id : 'x';
    const ranger = async () => {
      await tape('#mmprojet');
      await tape('#mmcorps button.mmprojet[data-p="' + pid + '"]');
      await tape('#mmcorps button:has-text("C’est bon")');
    };
    await ev(() => window.VIS.accueil.liste('tout'));
    await p.waitForTimeout(250);
    await tape('#alignes .alig[data-r="index.html|dragon.feu.v2"] .aopt');
    await ranger();
    await ev(() => window.VIS.accueil.page('modifs'));
    await p.waitForTimeout(250);
    for (const m of ['d:tx1', 's:' + sid]) {
      await tape('#amodifs .alig[data-m="' + m + '"] .aopt');
      await ranger();
    }
    await ev(() => window.VIS.accueil.page('accueil'));
    await p.waitForTimeout(250);
    await amener('#aprojets [data-p="p:' + pid + '"]');
    await tape('#aprojets [data-p="p:' + pid + '"]');
    const dedans = await ev(() => [...document.querySelectorAll('#alignes .alig')].map(l => l.dataset.r));
    verifie(
      'le projet contient un modèle, un dessin de Planche et une scène (ajoutés par ⋯ → Ajouter au projet…)',
      dedans.sort().join() === ['d:tx1', 'index.html|dragon.feu.v2', 's:' + sid].sort().join(),
      dedans.join()
    );
    await taille44('la liste d’un projet');
    await tape('#alignes .alig[data-r="d:tx1"] .aopt');
    await tape('#mmretirer');
    verifie(
      '« Retirer du projet » : le dessin sort du projet (il reste dans Planche)',
      (await ev(() =>
        [...document.querySelectorAll('#alignes .alig')]
          .map(l => l.dataset.r)
          .sort()
          .join()
      )) === ['index.html|dragon.feu.v2', 's:' + sid].sort().join() &&
        (await ev(() => window.VIS.modifs.PL.items.some(d => d.id === 'tx1')))
    );
    // renommer et changer la couleur : l'appui long sur la ligne du projet, dans l'accueil
    await tape('#apm .aretour');
    await amener('#aprojets [data-p="p:' + pid + '"]');
    await appuiLong('#aprojets [data-p="p:' + pid + '"]');
    verifie(
      'l’appui long sur un projet ouvre ses options',
      (await vu('#mmenu')) && (await ev(() => document.querySelector('#mmtitre').textContent)) === 'Golems'
    );
    await tape('#mmcorps button:has-text("Renommer")');
    await p.locator('#mmnom').fill('Golems de pierre');
    await tape('#mmcorps .mmcouleurs button[data-c="4"]');
    await tape('#mmcreer', 400);
    const rn = await ev(id => {
      const P = window.VIS.rangement.RG.projets.find(p => p.id === id);
      const l = document.querySelector('#aprojets [data-p="p:' + id + '"]');
      return {
        nom: P && P.nom,
        coul: P && P.coul,
        ligne: l && l.querySelector('b').textContent,
        pc: l && getComputedStyle(l.querySelector('.aprj')).getPropertyValue('--pc').trim()
      };
    }, pid);
    verifie(
      'renommé « Golems de pierre », couleur prune',
      rn.nom === 'Golems de pierre' && rn.coul === 4 && rn.ligne === 'Golems de pierre' && rn.pc === '#a27aa8',
      JSON.stringify(rn)
    );
    // supprimer, avec confirmation : le projet disparaît, son contenu reste
    await tape('#aprojets [data-p="p:' + pid + '"]');
    await tape('#aprojetopt');
    await tape('#mmsupprojet');
    verifie(
      'supprimer demande confirmation',
      (await vu('#mmsupprimer')) &&
        (await ev(id => window.VIS.rangement.RG.projets.some(p => p.id === id), pid)) === true
    );
    await tape('#mmsupprimer', 400);
    const sp = await ev(
      id => ({
        projets: window.VIS.rangement.RG.projets.map(p => p.id).join(),
        ligne: !!document.querySelector('#aprojets [data-p="p:' + id + '"]'),
        page: window.VIS.accueil.ACC.page,
        dragon: window.VIS.tous.some(i => i.id === 'dragon.feu.v2')
      }),
      pid
    );
    verifie(
      'le projet supprimé disparaît (retour à l’accueil), le modèle et la scène restent',
      sp.projets === 'p1,p3' &&
        !sp.ligne &&
        sp.page === 'accueil' &&
        sp.dragon &&
        (await ev(s => window.VIS.scene.SCST.l.some(x => x.id === s), sid)),
      JSON.stringify(sp)
    );

    // ---------------------------------------------------------------- Organiser : glisser au doigt, cacher une collection, l'ordre gardé
    await amener('#aprojets');
    await tape('[data-org="projets"]');
    const org = await ev(() => ({
      lignes: [...document.querySelectorAll('#aprojets .aorg')].map(l => l.dataset.o),
      poignees: document.querySelectorAll('#aprojets .aorg .apoignee').length,
      bouton: document.querySelector('[data-org="projets"]').textContent,
      nouveau: !!document.querySelector('#anvprojet'),
      ta: getComputedStyle(document.querySelector('#aprojets .apoignee')).touchAction
    }));
    verifie(
      'Organiser (Projets) : une poignée ≡ par ligne (touch-action: none), « Terminé »',
      org.lignes.join() === 'index.html,toit.html,ile.html,p:p1,p:p3' &&
        org.poignees === 5 &&
        org.bouton === 'Terminé' &&
        !org.nouveau &&
        org.ta === 'none',
      JSON.stringify(org)
    );
    await taille44('Organiser (Projets)');
    if (portrait) await p.screenshot({ path: path.join(captures, 'outils2-organiser.png') });
    await amener('#aprojets');
    await doigt(await centre('#aprojets [data-o="p:p3"] .apoignee'), {
      x: (await centre('#aprojets [data-o="p:p3"] .apoignee')).x,
      y: (await centre('#aprojets [data-o="index.html"]')).y - 18
    });
    const apres = await ev(() => [...document.querySelectorAll('#aprojets .aorg')].map(l => l.dataset.o).join());
    await tape('[data-org="projets"]');
    verifie(
      'au doigt : « À montrer à Frédéric » glissé en premier',
      apres === 'p:p3,index.html,toit.html,ile.html,p:p1',
      apres
    );
    // cacher une collection (l'œil)
    await amener('#acollections');
    await tape('[data-org="collections"]');
    await tape('#acollections [data-o="recents"] .aoeil');
    verifie(
      'l’œil cache « Récents » (la ligne grisée tant qu’on range)',
      await ev(() => document.querySelector('#acollections [data-o="recents"]').classList.contains('cachee'))
    );
    await taille44('Organiser (Collections)');
    await tape('[data-org="collections"]');
    await recharger();
    const garde = await ev(() => ({
      p: [...document.querySelectorAll('#aprojets .arow[data-p]')].map(l => l.dataset.p).join(),
      c: [...document.querySelectorAll('#acollections .arow[data-c]')].map(l => l.dataset.c).join(),
      cle: JSON.parse(localStorage.getItem('atelier.ordre') || '{}').p
    }));
    verifie(
      'après rechargement : l’ordre des Projets gardé, « Récents » caché',
      garde.p === 'p:p3,index.html,toit.html,ile.html,p:p1' &&
        garde.c === 'fav,miens,scenes,suggestions' &&
        Array.isArray(garde.cle),
      JSON.stringify(garde)
    );
    // la liste : « Organiser » range les catégories (tri « Mon ordre »), qui se replient
    await ev(() => window.VIS.accueil.liste('tout'));
    await p.waitForTimeout(250);
    await tape('#aorganiser');
    const cats0 = await ev(() => [...document.querySelectorAll('#alignes .aorg')].map(l => l.dataset.o));
    verifie(
      'la liste, Organiser : les catégories seules, avec leur poignée ; le tri passe à « Mon ordre »',
      cats0.length >= 4 &&
        (await ev(() => window.VIS.accueil.ACC.tri)) === 'ordre' &&
        (await p.locator('#alignes .aorg .apoignee').count()) === cats0.length,
      cats0.join(' / ')
    );
    await taille44('la liste, Organiser');
    await amener('#alignes');
    const q = '#alignes [data-o="' + cats0[3] + '"]';
    await doigt(await centre(q + ' .apoignee'), {
      x: (await centre(q + ' .apoignee')).x,
      y: (await centre('#alignes [data-o="' + cats0[0] + '"]')).y - 18
    });
    await tape('#aorganiser');
    const cats1 = await ev(() => [...document.querySelectorAll('#alignes .acat')].map(l => l.dataset.g));
    verifie(
      'au doigt : la 4e catégorie glissée en premier',
      cats1[0] === cats0[3] && cats1[1] === cats0[0] && cats1.length === cats0.length,
      cats1.join(' / ')
    );
    await tape('#alignes .acat[data-g="' + cats0[0] + '"]');
    const plie = await ev(g => {
      const h = document.querySelector('#alignes .acat[data-g="' + g + '"]');
      return (
        h.classList.contains('plie') &&
        h.getAttribute('aria-expanded') === 'false' &&
        (!h.nextElementSibling || h.nextElementSibling.classList.contains('acat'))
      );
    }, cats0[0]);
    verifie('une catégorie se replie', plie);
    await recharger();
    const cats2 = await ev(
      g => ({
        page: window.VIS.accueil.ACC.page,
        tri: window.VIS.accueil.ACC.tri,
        l: [...document.querySelectorAll('#alignes .acat')].map(l => l.dataset.g),
        plie: (
          document.querySelector('#alignes .acat[data-g="' + g + '"]') || { classList: { contains: () => false } }
        ).classList.contains('plie')
      }),
      cats0[0]
    );
    verifie(
      'après rechargement : la liste, en « Mon ordre », les catégories dans l’ordre rangé, la repliée toujours repliée',
      cats2.page === 'liste' && cats2.tri === 'ordre' && cats2.l.join() === cats1.join() && cats2.plie,
      JSON.stringify(cats2)
    );
    await tape('#alignes .acat[data-g="' + cats0[0] + '"]');
    await tape('#atri');
    await tape('#atrimenu button[data-t="nom"]');

    // ---------------------------------------------------------------- recharger rend le même écran (en portrait)
    if (portrait) {
      // l'accueil : la liste, sa recherche et son défilement
      await p.locator('#achercher').fill('ar');
      await p.waitForTimeout(300);
      await ev(() => (document.querySelector('#apm').scrollTop = 150));
      await p.waitForTimeout(500);
      const av = await ev(() => ({
        page: window.VIS.accueil.ACC.page,
        q: window.VIS.accueil.ACC.q,
        y: document.querySelector('#apm').scrollTop
      }));
      await recharger();
      const ap = await ev(() => ({
        acc: !document.querySelector('#accueil').hidden,
        page: window.VIS.accueil.ACC.page,
        q: window.VIS.accueil.ACC.q,
        champ: document.querySelector('#achercher').value,
        y: document.querySelector('#apm').scrollTop
      }));
      verifie(
        'recharger la liste de l’accueil : la même page, la recherche, le défilement',
        av.y > 100 && ap.acc && ap.page === 'liste' && ap.q === 'ar' && ap.champ === 'ar' && Math.abs(ap.y - av.y) <= 2,
        JSON.stringify([av, ap])
      );
      await p.locator('#achercher').fill('');
      await tape('#apm .aretour');
      // la 3D : le même modèle, le même angle
      await ev(() => window.VIS.rangement.ouvrir('inspi.raie'));
      await p.waitForFunction(() => window.VIS.etat.it.id === 'inspi.raie' && !window.VIS.rangement.CHG.it, null, {
        timeout: 30000
      });
      await tape('#aferme');
      await ev(() => {
        window.VIS.vue.az = 123.5;
        window.VIS.vue.el = 21.25;
      });
      await recharger();
      const v3 = await ev(() => ({
        acc: !document.querySelector('#accueil').hidden,
        it: window.VIS.etat.it.id,
        az: window.VIS.vue.az,
        el: window.VIS.vue.el
      }));
      verifie(
        'recharger la 3D : le même modèle, le même angle',
        !v3.acc && v3.it === 'inspi.raie' && Math.abs(v3.az - 123.5) < 0.01 && Math.abs(v3.el - 21.25) < 0.01,
        JSON.stringify(v3)
      );
      // la page 3D (étape 3 du 03/12 : la liste est sous la vue) : la catégorie choisie et la liste défilée restent au rechargement
      const [i3, g3] = await ev(() => {
        const T = [...document.querySelectorAll('#p3tuiles .p3tuile')],
          i = T.findIndex(b => b.getAttribute('aria-selected') !== 'true');
        return [i, i < 0 ? '' : T[i].dataset.g];
      });
      await p.locator('#p3tuiles .p3tuile').nth(Math.max(0, i3)).tap();
      await p.waitForTimeout(250);
      const y3 = await ev(() => {
        const d = document.querySelector('#p3defile');
        d.scrollTop = Math.min(40, d.scrollHeight - d.clientHeight);
        return Math.round(d.scrollTop);
      });
      await recharger();
      const e3 = await ev(() => ({
        acc: !document.querySelector('#accueil').hidden,
        cat: window.VIS.page3.P3.cat,
        y: Math.round(document.querySelector('#p3defile').scrollTop)
      }));
      verifie(
        'recharger la page 3D : la même catégorie, la liste au même endroit',
        g3 && !e3.acc && e3.cat === g3 && Math.abs(e3.y - y3) <= 1,
        JSON.stringify([g3, y3, e3])
      );
      // la scène
      await ev(s => window.VIS.scene.entrer(s), sid);
      await p.waitForTimeout(600);
      await recharger();
      await p.waitForFunction(() => window.VIS.scene.SC.on, null, { timeout: 30000 }).catch(() => null);
      verifie(
        'recharger une scène : la même scène',
        (await ev(() => window.VIS.scene.SC.on && window.VIS.scene.courante().id)) === sid
      );
      await tape('#scfini', 400);
      // Comparer (le dragon tête 2)
      await ev(() => window.VIS.rangement.ouvrir('dragon.feu.v2'));
      await p.waitForFunction(() => window.VIS.etat.it.id === 'dragon.feu.v2' && !window.VIS.rangement.CHG.it, null, {
        timeout: 30000
      });
      await ev(() => window.VIS.comparer.entrer());
      await p.waitForFunction(() => window.VIS.comparer.CP.on, null, { timeout: 30000 });
      await recharger();
      await p
        .waitForFunction(() => window.VIS.comparer.CP.on && !window.VIS.comparer.CP.cherche, null, { timeout: 60000 })
        .catch(() => null);
      verifie(
        'recharger Comparer : Comparer, sur le même modèle',
        await ev(() => window.VIS.comparer.CP.on && window.VIS.etat.it.id === 'dragon.feu.v2')
      );
      await tape('#cpfini', 500);
      // Retoucher (la raie)
      await ev(() => window.VIS.rangement.ouvrir('inspi.raie'));
      await p.waitForFunction(() => window.VIS.etat.it.id === 'inspi.raie' && !window.VIS.rangement.CHG.it, null, {
        timeout: 30000
      });
      await ev(() => window.VIS.retouche.entrer());
      await p.waitForFunction(() => window.VIS.retouche.etat().on, null, { timeout: 20000 });
      await recharger();
      await p.waitForFunction(() => window.VIS.retouche.etat().on, null, { timeout: 20000 }).catch(() => null);
      verifie(
        'recharger Retoucher : la 3D du même modèle, en mode Retoucher',
        await ev(() => window.VIS.retouche.etat().on && window.VIS.etat.it.id === 'inspi.raie')
      );
      await tape('#edfini', 500);
      // une nouvelle ouverture (un nouvel onglet) : l'accueil ; une adresse #m=… : la 3D
      const p2 = await ctx.newPage();
      await p2.goto(base + 'index.html');
      await p2.waitForFunction(() => window.VIS && window.VIS.info);
      verifie(
        'une nouvelle ouverture (nouvel onglet) : l’accueil, pas l’écran d’avant',
        (await p2.locator('#accueil').isVisible()) &&
          (await p2.evaluate(() => window.VIS.accueil.ACC.page)) === 'accueil'
      );
      await p2.close();
      const p3 = await ctx.newPage();
      await p3.goto(base + 'index.html#m=inspi.tortue');
      await p3.waitForFunction(() => window.VIS && window.VIS.info);
      verifie(
        'une adresse #m=… (nouvel onglet) : la 3D de ce modèle',
        !(await p3.locator('#accueil').isVisible()) &&
          (await p3.evaluate(() => window.VIS.etat.it.id)) === 'inspi.tortue'
      );
      await p3.close();
    }
    verifie('aucune erreur de page (étape 2)', errs.length === 0, [...new Set(errs)].join(' | '));
    await ctx.close();
  }

  for (const profil of ['Pixel 7', 'Pixel 7 landscape']) {
    const ctx = await b.newContext(Object.assign({}, devices[profil], { acceptDownloads: true }));
    // la vitrine de la page 3D ne tourne pas toute seule pendant les tests (étape 4)
    await ctx.addInitScript(() => {
      if (!localStorage.getItem('atelier.vitrine')) localStorage.setItem('atelier.vitrine', 'fixe');
    });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => {
      if (m.type() === 'error') errs.push(m.text());
    });
    const verifie = (nom, cond, detail) => note('outils ' + profil + ' : ' + nom, cond, detail);
    const tape = async (sel, attente) => {
      await p.locator(sel).first().tap();
      await p.waitForTimeout(attente || 250);
    };
    const vu = sel => p.locator(sel).first().isVisible();
    // l'accueil depuis la page 3D : si l'éditeur est ouvert (étape 4 : on y revient après un mode), « ‹ Terminé » d'abord
    const versAccueil = async attente => {
      if (await p.evaluate(() => document.body.classList.contains('editeur'))) await tape('#v3termine', 400);
      await tape('#aaccueil', attente);
    };
    const ev = (fn, a) => p.evaluate(fn, a);
    // tout ce qui se touche dans l'accueil fait 44 px de haut au moins ; rien ne dépasse en largeur (la page ouverte, ni l'écran)
    const mesure = () =>
      ev(() => {
        const A = document.querySelector('#accueil');
        const petits = [...A.querySelectorAll('button,a,input')]
          .filter(e => {
            const r = e.getBoundingClientRect();
            return e.offsetParent && r.width > 0 && r.height < 43.5;
          })
          .map(e => e.id || e.className || e.textContent.slice(0, 20));
        const pg = [...A.querySelectorAll('.apanneau')].find(x => !x.hidden);
        const large =
          pg.scrollWidth <= pg.clientWidth + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1 &&
          A.querySelector('#ahaut').scrollWidth <= innerWidth + 1;
        return { petits, large, page: pg.id };
      });
    const taille44 = async quoi => {
      const m = await mesure();
      verifie(quoi + ' : 44 px de haut au moins, rien ne dépasse', !m.petits.length && m.large, JSON.stringify(m));
    };
    // pas d'émoji dans l'accueil (des icônes au trait)
    const sansEmoji = () => ev(() => !/\p{Extended_Pictographic}/u.test(document.querySelector('#accueil').innerText));
    const page = () => ev(() => window.VIS.accueil.ACC.page);

    // ---------------------------------------------------------------- l'accueil s'ouvre au démarrage
    await p.goto(base + 'index.html');
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForTimeout(300);
    verifie("l'accueil s'ouvre au démarrage", await vu('#accueil'));
    // l'en-tête : le logo, « Atelier », l'étiquette « Abtest » (pas un bouton), Réglages ; Accueil, 3D, 2D dans cet ordre
    const haut = await ev(() => ({
      segs: [...document.querySelectorAll('#ahaut .asegs button')].map(b => b.id + ':' + b.textContent.trim()).join(),
      actif: (document.querySelector('#ahaut .asegs button.actif') || {}).id,
      projet:
        (document.querySelector('#ahaut .aprojet') || {}).tagName +
        ':' +
        (document.querySelector('#ahaut .aprojet') || {}).textContent,
      nom: (document.querySelector('#ahaut .anom') || {}).textContent,
      reglages: !!document.querySelector('#areglages'),
      tabs: !!document.querySelector('#atabs')
    }));
    verifie(
      'en-tête : Atelier, « Abtest » en simple étiquette, Réglages ; 3 segments Accueil · 3D · 2D (Accueil allumé) ; plus d’onglets en bas',
      haut.segs === 'aaccueil:Accueil,aferme:3D,a2d:2D' &&
        haut.actif === 'aaccueil' &&
        haut.projet === 'SPAN:Abtest' &&
        haut.nom === 'Atelier' &&
        haut.reglages &&
        !haut.tabs,
      JSON.stringify(haut)
    );
    // la page d'accueil, dans l'ordre : recherche, Nouveau / Importer, Reprendre, Projets, Collections ; plus de carte « Ton modèle » ni de
    // grosses cartes d'inspiration
    const ordre = await ev(() => ({
      blocs: [...document.querySelectorAll('#acorps .arech,#acorps .anv,#acorps .asec h2')].map(e =>
        e.tagName === 'H2' ? e.textContent : e.className.split(' ')[0]
      ),
      importer: (document.querySelector('#aimporter') || {}).href || '',
      anciens: document.querySelectorAll('#amodele,.inspi,.tuile,.tonmod').length
    }));
    verifie(
      'accueil : recherche, Nouveau et Importer, Reprendre, Projets, Collections (sans « Ton modèle » ni inspiration en grand)',
      ordre.blocs.join() === 'arech,anv,Reprendre,Projets,Collections' &&
        /github\.com\/.*\/upload\/main\/dessin\/images$/.test(ordre.importer) &&
        ordre.anciens === 0,
      JSON.stringify(ordre)
    );
    verifie("accueil : pas d'émoji", await sansEmoji());
    // Reprendre (étape 2 du 03/12) : seulement ce qui a été modifié ; sur un téléphone neuf, ce que Claude a changé dans dessin/modeles/ et
    // les dessins envoyés (dates de git, 8 cartes au plus) ; plus de carte « Ouvert »
    const rep = await ev(() => ({
      depot: Object.keys(window.VIS.modifs.DATES.m || {}).length + Object.keys(window.VIS.modifs.DATES.i || {}).length,
      types: [...document.querySelectorAll('#areprendre .acarte .ail')].map(x => x.textContent),
      quand: [...document.querySelectorAll('#areprendre .acarte .aqd>span:last-child')].map(x => x.textContent),
      ouvert: document.querySelectorAll('#areprendre .ouvert,#areprendre .abadge').length,
      vide: (document.querySelector('#areprendre.arepvide') || {}).textContent || '',
      n: document.querySelectorAll('#areprendre .acarte').length
    }));
    verifie(
      'Reprendre : ce que Claude a modifié et les dessins envoyés, avec quand ; pas de carte « Ouvert »',
      rep.ouvert === 0 &&
        (rep.depot
          ? rep.n >= 1 &&
            rep.n <= 8 &&
            rep.types.every(t => t === 'Modifié par Claude' || t === 'Dessin envoyé') &&
            rep.quand.length === rep.n &&
            rep.quand.every(q => /^(à l’instant|il y a \d+ (min|h)|hier|\d+ \S+\.?)$/.test(q))
          : rep.vide === 'Ce que tu modifies apparaîtra ici.'),
      JSON.stringify(rep)
    );
    // Projets : les trois îles et leurs nombres de modèles
    const pj = await ev(() =>
      [...document.querySelectorAll('#aprojets .arow[data-p]')].map(b => ({
        p: b.dataset.p,
        n: (b.querySelector('.anb') || {}).textContent,
        attendu: window.VIS.accueil.nb(b.dataset.p)
      }))
    );
    verifie(
      'Projets : Île céleste, Dernier Toit, L’Île des Cinq, avec leurs nombres',
      pj.map(x => x.p).join() === 'index.html,toit.html,ile.html' &&
        pj.every(x => x.attendu > 20 && x.n === x.attendu + ' modèles'),
      JSON.stringify(pj)
    );
    const colls = await ev(() => [...document.querySelectorAll('#acollections .arow')].map(b => b.dataset.c).join());
    verifie(
      'Collections : Favoris, Récents, Mes créations, Scènes, Suggestions de Claude ; « Nouveau projet » sous les Projets',
      colls === 'fav,recents,miens,scenes,suggestions' && (await vu('#anvprojet')) && !(await vu('#adossiers')),
      colls
    );
    await taille44('accueil');
    // deux colonnes en paysage : à gauche la recherche, Nouveau, Reprendre ; à droite Projets et Collections
    const cols = await ev(() => {
      const c = [...document.querySelectorAll('#acorps .acol')].map(x => x.getBoundingClientRect());
      return {
        cote: c.length === 2 && c[1].left > c[0].right - 1,
        dessous: c.length === 2 && c[1].top >= c[0].bottom - 1
      };
    });
    verifie(
      profil.includes('landscape') ? 'paysage : deux colonnes' : 'portrait : une colonne',
      profil.includes('landscape') ? cols.cote : cols.dessous,
      JSON.stringify(cols)
    );
    if (profil === 'Pixel 7') await p.screenshot({ path: path.join(captures, 'outils-accueil.png') });
    // Nouveau : trois lignes juste dessous (Dessin 2D, Scène 3D, Modèle 3D qui ouvre la page d'envoi)
    await tape('#anouveau');
    const nv = await ev(() => ({
      l: [...document.querySelectorAll('#anvmenu .arow b')].map(b => b.textContent).join(),
      lien: (document.querySelector('#anvmodele') || {}).href || '',
      ouvert: document.querySelector('#anouveau').getAttribute('aria-expanded')
    }));
    verifie(
      'Nouveau : Dessin 2D, Scène 3D, Modèle 3D (la page d’envoi)',
      nv.l === 'Dessin 2D,Scène 3D,Modèle 3D' && /upload\/main\/dessin\/images$/.test(nv.lien) && nv.ouvert === 'true',
      JSON.stringify(nv)
    );
    await taille44('accueil, Nouveau ouvert');
    await tape('#anouveau');
    verifie('Nouveau se replie', !(await vu('#anvmenu')));
    // les collections ouvrent la liste au bon filtre ; « ‹ Accueil » revient
    for (const [c, f, fil] of [
      ['fav', 'fav', 'Favoris'],
      ['recents', 'recents', 'Récents'],
      ['miens', 'miens', 'Mes créations']
    ]) {
      await tape('#acollections [data-c="' + c + '"]');
      const l = await ev(() => ({
        page: window.VIS.accueil.ACC.page,
        f: window.VIS.accueil.ACC.filtre,
        chip: (document.querySelector('#afiltres button.actif') || { dataset: {} }).dataset.f,
        fil: (document.querySelector('#afil b') || {}).textContent
      }));
      verifie(
        'Collections → ' + fil + ' : la liste filtrée',
        l.page === 'liste' && l.f === f && l.chip === f && l.fil === fil,
        JSON.stringify(l)
      );
      await tape('#apm .aretour');
      verifie('« ‹ Accueil » revient à l’accueil (' + fil + ')', (await page()) === 'accueil' && (await vu('#acorps')));
    }
    // Suggestions de Claude : les trois idées de son Claude, en liste (petite image, titre, une ligne)
    await tape('#acollections [data-c="suggestions"]');
    await p.waitForTimeout(500);
    const sg = await ev(() => ({
      t: [...document.querySelectorAll('#asuggestions .arow b')].map(b => b.textContent).join(),
      img: [...document.querySelectorAll('#asuggestions img')].map(i => i.complete && i.naturalWidth > 0)
    }));
    verifie(
      'Suggestions de Claude : Raie d’orage, Tortue-bosquet, La rencontre, avec leurs images',
      sg.t === 'Raie d’orage,Tortue-bosquet,La rencontre' && sg.img.length === 3 && sg.img.every(Boolean),
      JSON.stringify(sg)
    );
    verifie("Suggestions : pas d'émoji", await sansEmoji());
    await taille44('Suggestions');
    if (profil === 'Pixel 7') await p.screenshot({ path: path.join(captures, 'outils-suggestions.png') });
    await tape('#apg .aretour');
    // Scènes : « Nouvelle scène » et la scène partagée « La rencontre »
    await tape('#acollections [data-c="scenes"]');
    verifie(
      'Scènes : « Nouvelle scène » et la scène partagée « La rencontre »',
      (await vu('#asnouvelle')) && (await p.locator('#aps .sccarte:has-text("La rencontre")').count()) === 1
    );
    await taille44('Scènes');
    await tape('#aps .aretour');
    verifie('Scènes → « ‹ Accueil »', (await page()) === 'accueil');
    // Réglages (le bouton de l'en-tête) : Animation coupe et relance ; le fond de départ est Studio
    await tape('#areglages');
    const an0 = await ev(() => window.VIS.etat.anim);
    await tape('#aranim');
    const an1 = await ev(() => window.VIS.etat.anim);
    await tape('#aranim');
    verifie(
      'Réglages : « Animation » coupe et relance',
      (await page()) === 'reglages' && an0 !== an1 && (await ev(() => window.VIS.etat.anim)) === an0
    );
    verifie(
      'Réglages : le fond Studio, choisi au départ, avec Ciel, Blanc, Gris, Nuit',
      (await ev(() =>
        [...document.querySelectorAll('#apr .afonds button')]
          .map(b => b.dataset.f + (b.classList.contains('actif') ? '*' : ''))
          .join()
      )) === 'ciel,blanc,gris,nuit,studio*'
    );
    await taille44('Réglages');
    await tape('#apr .aretour');
    verifie('Réglages → « ‹ Accueil »', (await page()) === 'accueil');
    // Échap : d'une page à l'accueil, puis ferme l'accueil
    await tape('#areglages');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
    const e1 = await page();
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
    verifie("Échap : d'une page à l'accueil, puis la 3D", e1 === 'accueil' && !(await vu('#accueil')));
    await versAccueil();
    // la recherche : la liste de l'île, le clavier prêt
    await tape('#arecherche');
    const rc = await ev(() => ({
      page: window.VIS.accueil.ACC.page,
      f: window.VIS.accueil.ACC.filtre,
      focus: document.activeElement && document.activeElement.id,
      fil: document.querySelector('#afil').textContent
    }));
    verifie(
      'la recherche ouvre la liste de l’île (Abtest › Île céleste), prête à écrire',
      rc.page === 'liste' &&
        rc.f === 'tout' &&
        rc.focus === 'achercher' &&
        /^Abtest›Île céleste\d+ éléments$/.test(rc.fil),
      JSON.stringify(rc)
    );
    // la liste : en-tête NOM / ORIGINE / STATUT, une ligne par modèle (vignette, nom, type et triangles), en liste au départ, sans émoji
    const ls = await ev(() => {
      const l = document.querySelector('#alignes .alig');
      return {
        tete: document.querySelector('#apm .atable').innerText.replace(/\s+/g, ' ').trim(),
        grille: document.querySelector('#alignes').classList.contains('grille'),
        vig: (l.querySelector('.vigw') || {}).offsetWidth + 'x' + (l.querySelector('.vigw') || {}).offsetHeight,
        meta: l.querySelector('.ameta').textContent,
        n: document.querySelectorAll('#alignes .alig').length,
        tous: window.VIS.tous.length,
        modifie: /modifi/i.test(document.querySelector('#apm').innerText)
      };
    });
    verifie(
      'la liste : NOM / ORIGINE / STATUT, vignettes 52 × 39, type et triangles, en liste au départ, pas de colonne « Modifié »',
      /^nom origine statut$/i.test(ls.tete) &&
        !ls.grille &&
        ls.vig === '52x39' &&
        /^.+ · [\d  ]+ triangles$/.test(ls.meta) &&
        ls.n > 20 &&
        ls.n <= ls.tous &&
        !ls.modifie,
      JSON.stringify(ls)
    );
    verifie("la liste : pas d'émoji", await sansEmoji());
    await p.locator('#achercher').fill('tortue');
    await p.waitForTimeout(200);
    const tr = await ev(() => [...document.querySelectorAll('#alignes .alig .anm b')].map(b => b.textContent));
    verifie(
      'chercher « tortue » : la tortue-bosquet',
      tr.some(t => /Tortue-bosquet/.test(t)),
      tr.join(' | ')
    );
    await p.locator('#achercher').fill('rencontre');
    await p.waitForTimeout(200);
    verifie(
      'chercher « rencontre » : la scène aussi',
      (await p.locator('#alignes .alig:has-text("La rencontre") .ameta:has-text("Scène")').count()) === 1
    );
    await p.locator('#achercher').fill('');
    await p.waitForTimeout(150);
    await taille44('la liste');
    // les vignettes prêtes d'avance (dessin/vignettes.js) : tous les modèles en ont une, et elles se chargent
    await p.waitForTimeout(800);
    const vg = await ev(() => {
      const R = window.VIS.rangement,
        sans = window.VIS.tous.filter(i => !R.vigDepot('index.html|' + i.id)).map(i => i.id);
      const imgs = [...document.querySelectorAll('#alignes img.vig')].slice(0, 4);
      return {
        sans,
        n: imgs.length,
        src: imgs.filter(i => /^vignettes\//.test(i.getAttribute('src') || '')).length,
        ok: imgs.every(i => i.complete && i.naturalWidth === 320)
      };
    });
    verifie(
      "vignettes prêtes d'avance : tous les modèles en ont une, elles s'affichent dans la liste",
      vg.sans.length === 0 && vg.n === 4 && vg.src === 4 && vg.ok,
      JSON.stringify(vg)
    );
    // un autre projet s'ouvre sur sa page, directement sur la liste ; et l'on revient par le projet de l'Île céleste
    await tape('#apm .aretour');
    await ev(() =>
      window.addEventListener('pagehide', () =>
        sessionStorage.setItem(
          'test.voyage',
          document.querySelector('#voyage').hidden ? '' : document.querySelector('#voyage b').textContent
        )
      )
    );
    await p.locator('#aprojets [data-p="toit.html"]').tap();
    await p.waitForURL(/toit\.html/);
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForTimeout(300);
    const toit = await ev(() => ({
      voyage: sessionStorage.getItem('test.voyage'),
      acc: !document.querySelector('#accueil').hidden,
      page: window.VIS.accueil.ACC.page,
      fil: document.querySelector('#afil b').textContent,
      n: document.querySelectorAll('#alignes .alig').length
    }));
    verifie(
      'Projets → Dernier Toit : un voile, puis sa liste ouverte (Abtest › Dernier Toit)',
      toit.voyage === 'Dernier Toit' && toit.acc && toit.page === 'liste' && toit.fil === 'Dernier Toit' && toit.n > 20,
      JSON.stringify(toit)
    );
    await tape('#apm .aretour');
    const pt = await ev(() => document.querySelector('#aprojets .arow.ici').dataset.p);
    verifie('sur Dernier Toit, son projet est marqué « Ouvert »', pt === 'toit.html', pt);
    await p.locator('#aprojets [data-p="index.html"]').tap();
    await p.waitForURL(/index\.html/);
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForTimeout(300);
    verifie(
      'Projets → Île céleste : sa liste ouverte',
      (await vu('#apm')) &&
        (await page()) === 'liste' &&
        (await ev(() => document.querySelector('#afil b').textContent)) === 'Île céleste'
    );
    await tape('#apm .aretour');
    // 3D ferme l'accueil ; il ne revient pas au rechargement ; le segment Accueil de l'en-tête (le même sur la page 3D depuis l'étape 3)
    // le rouvre ; 2D ouvre Planche
    await tape('#aferme');
    verifie('3D : la vue 3D du modèle en cours', !(await vu('#accueil')) && (await vu('#cv')));
    await p.reload();
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    verifie('rechargé sur la 3D : la 3D revient (le même écran), pas l’accueil', !(await vu('#accueil')));
    await versAccueil();
    verifie("le segment Accueil rouvre l'accueil", (await vu('#accueil')) && (await page()) === 'accueil');
    await p.locator('#a2d').tap();
    await p.waitForURL(/planche\.html\?de=index\.html/);
    verifie('2D : Planche', /planche\.html/.test(p.url()));
    await p.goto(base + 'index.html');
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForTimeout(200);
    if (await vu('#accueil')) await tape('#aferme');

    if (profil === 'Pixel 7') {
      // ---------------------------------------------------------------- le rangement, depuis la liste « Mes modèles »
      await ev(() => {
        localStorage.removeItem('atelier.rangement');
        const R = window.VIS.rangement.RG;
        R.fav = [];
        R.projets = [];
        R.statut = {};
      });
      await ev(() => window.VIS.accueil.liste('tout'));
      await p.waitForTimeout(250);
      const ligne = '#alignes .alig:has(.anm b:text-is("Raie d’orage, type élec (inspiration)"))';
      verifie(
        "la raie d'orage est dans la liste (type « Suggestion »)",
        (await p.locator(ligne).count()) === 1 &&
          (await p.locator(ligne + ' .ameta').textContent()).startsWith('Suggestion · ')
      );
      await tape(ligne + ' .aopt');
      // Retoucher est dans les options
      verifie(
        'les options du modèle : Favori, projet, statut, scène, Comparer, Retoucher',
        (await vu('#mmenu')) &&
          (await p.locator('#mmcorps button:has-text("Comparer")').count()) === 1 &&
          (await p.locator('#mmretoucher').count()) === 1 &&
          (await p.locator('#mmcorps .statuts button').allTextContents()).join() === 'Idée,En cours,À retoucher,Validé'
      );
      await tape('#mmcorps button:has-text("Ajouter aux favoris")');
      verifie(
        '« Ajouter aux favoris » (et le bouton devient « Retirer »)',
        (await ev(() => window.VIS.rangement.RG.fav.length)) === 1 &&
          (await p.locator('#mmcorps button:has-text("Retirer des favoris")').count()) === 1
      );
      await tape('#mmcorps button:has-text("En cours")');
      verifie(
        'statut « En cours »',
        (await ev(() => Object.values(window.VIS.rangement.RG.statut))).join() === 'cours'
      );
      await tape('#mmprojet');
      await tape('#mmcorps button:has-text("Nouveau projet")');
      await p.locator('#mmnom').fill('Créatures du test');
      await p.locator('#mmnom').press('Enter');
      await p.waitForTimeout(250);
      const d = await ev(() => window.VIS.rangement.RG.projets.map(d => d.nom + ':' + d.m.length));
      verifie(
        'nouveau projet (depuis ⋯ → Ajouter au projet…), le modèle y est rangé',
        d.join() === 'Créatures du test:1' &&
          (await p.locator('#mmcorps button.mmprojet.on').count()) === 1,
        d.join()
      );
      await tape('#mmcorps button:has-text("C’est bon")');
      const pill = await ev(s => {
        const l = [...document.querySelectorAll('#alignes .alig')].find(
          x => x.querySelector('.anm b').textContent === s
        );
        return l
          ? [l.querySelector('.apill') && l.querySelector('.apill').textContent, !!l.querySelector('.afav')]
          : null;
      }, 'Raie d’orage, type élec (inspiration)');
      verifie(
        'la ligne montre sa pastille « En cours » et son étoile',
        pill && pill[0] === 'En cours' && pill[1],
        JSON.stringify(pill)
      );
      const chips = await ev(() => [...document.querySelectorAll('#afiltres button')].map(b => b.dataset.f || b.id));
      verifie(
        'filtres : Favoris, Récents, statut, les trois origines ; plus de dossiers',
        ['fav', 'recents', 's:cours', 'o:main', 'o:app', 'o:claude'].every(f => chips.includes(f)) &&
          !chips.some(f => /^d:/.test(f)) &&
          !chips.includes('achipdossier'),
        chips.join(',')
      );
      await tape('#afiltres button[data-f="fav"]');
      verifie(
        'filtre Favoris : la raie seule',
        (await p.locator('#alignes .alig').count()) === 1 && (await p.locator(ligne).count()) === 1
      );
      await tape('#afiltres button[data-f="s:cours"]');
      verifie(
        'filtre du statut : la raie',
        (await p.locator('#alignes .alig').count()) === 1 && (await p.locator(ligne + ' .apill').count()) === 1
      );
      // le projet est dans les Projets de l'accueil : il ouvre la liste sur lui (sans les filtres : le projet est le filtre)
      await tape('#apm .aretour');
      await tape('#aprojets .arow[data-p^="p:"]');
      const lp = await ev(() => ({
        f: window.VIS.accueil.ACC.filtre,
        n: document.querySelectorAll('#alignes .alig').length,
        fil: document.querySelector('#afil b').textContent,
        opt: !!document.querySelector('#aprojetopt'),
        filtres: !!(document.querySelector('#afiltres') || {}).offsetParent
      }));
      verifie(
        "le projet dans les Projets de l'accueil ouvre la liste sur lui, le fil à son nom",
        lp.f.startsWith('p:') && lp.n === 1 && lp.fil === 'Créatures du test' && lp.opt && !lp.filtres,
        JSON.stringify(lp)
      );
      await ev(() => window.VIS.accueil.liste('tout'));
      await p.waitForTimeout(200);
      // le tri : Nom, Récents, Statut, Mon ordre (la raie, seule avec un statut, en tête)
      await tape('#atri');
      verifie(
        'le tri : Nom, Récents, Statut, Mon ordre',
        (await p.locator('#atrimenu button').allTextContents()).join() === 'Nom,Récents,Statut,Mon ordre'
      );
      await tape('#atrimenu button[data-t="statut"]');
      verifie(
        'trié par statut : la raie (En cours) en tête',
        (await ev(() => document.querySelector('#alignes .alig .anm b').textContent)) ===
          'Raie d’orage, type élec (inspiration)' && (await p.locator('#atri').textContent()).includes('Statut')
      );
      const g0 = await ev(() => document.querySelector('#alignes').classList.contains('grille'));
      await tape('#avue');
      const g1 = await ev(() => document.querySelector('#alignes').classList.contains('grille'));
      verifie('liste / vignettes : la bascule', !g0 && g1);
      await taille44('la liste en vignettes');
      await tape('#avue');
      await p.screenshot({ path: path.join(captures, 'outils-liste.png') });
      // Retoucher, depuis les options : la 3D du modèle, puis le mode Retoucher
      await tape(ligne + ' .aopt');
      await tape('#mmretoucher', 1500);
      await p.waitForFunction(() => window.VIS.retouche.etat().on, null, { timeout: 20000 }).catch(() => null);
      verifie(
        'options → Retoucher : la raie en mode Retoucher',
        !(await vu('#accueil')) &&
          (await ev(() => window.VIS.etat.it.id)) === 'inspi.raie' &&
          (await ev(() => !!window.VIS.retouche.etat().on))
      );
      await tape('#edfini', 500);
      verifie(
        "on sort de Retoucher, la raie s'affiche sans erreur",
        !(await ev(() => window.VIS.retouche.etat().on)) && !(await ev(() => window.VIS.info.erreur))
      );

      // la vue, par le panneau ⋯ de l'éditeur (depuis l'étape 3, ce qui était dans la colonne de boutons à droite de la vue ; depuis
      // l'étape 4, Retoucher ramène à l'éditeur) : vues, fond ; puis « ‹ Terminé »
      await tape('#bplus');
      verifie('⋯ : les vues toutes faites', await vu('#pcorps .pvues button[data-v="dessus"]'));
      await tape('#pcorps .pvues button[data-v="dessus"]', 900);
      verifie(
        'vue de dessus (le panneau se ferme)',
        (await ev(() => window.VIS.vue.el)) > 80 && !(await vu('#plus')),
        String(await ev(() => window.VIS.vue.el))
      );
      await p.keyboard.press('1');
      await p.waitForTimeout(900);
      verifie('touche 1 : vue de face', Math.abs((await ev(() => window.VIS.vue.el)) - 8) < 1);
      await tape('#bplus');
      verifie(
        '⋯ : cinq fonds, Studio compris',
        (await p.locator('#pfonds button').count()) === 5 && (await vu('#pfonds button[data-f="studio"].actif'))
      );
      await tape('#pfonds button[data-f="nuit"]');
      verifie(
        'fond de nuit (retenu)',
        (await ev(() => localStorage.getItem('atelier.fond'))) === 'nuit' && (await vu('#pfonds button[data-f="nuit"].actif'))
      );
      await tape('#pfonds button[data-f="studio"]');
      await tape('#pferme');
      // le sol éclairé a la couleur du fond : un point du sol (en bas à gauche) et un point du fond (en haut) à moins de 4 près
      await p.waitForTimeout(300);
      const horizon = await ev(
        () =>
          new Promise(ok => {
            const im = new Image();
            im.onload = () => {
              const c = document.createElement('canvas');
              c.width = im.width;
              c.height = im.height;
              const g = c.getContext('2d');
              g.drawImage(im, 0, 0);
              const px = (x, y) => [...g.getImageData(x, y, 1, 1).data].slice(0, 3);
              ok({ fond: px(Math.round(im.width / 2), 2), sol: px(4, im.height - 4) });
            };
            im.src = window.VIS.photo();
          })
      );
      verifie(
        'fond Studio : le sol a la couleur du fond, pas d’horizon',
        (await ev(() => localStorage.getItem('atelier.fond'))) === 'studio' &&
          horizon.fond.every((v, i) => Math.abs(v - horizon.sol[i]) <= 4) &&
          Math.abs(horizon.fond[0] - 0x2c) <= 2,
        JSON.stringify(horizon)
      );
      verifie(
        'l’éditeur (l’ancien plein écran) : l’en-tête et la liste sont cachés',
        (await ev(() => document.body.classList.contains('editeur'))) && !(await vu('#ahaut')) && !(await vu('#p3'))
      );
      await tape('#v3termine');
      verifie(
        '« ‹ Terminé » : la page 3D revient',
        !(await ev(() => document.body.classList.contains('editeur'))) && (await vu('#ahaut')) && (await vu('#p3'))
      );

      // comparer, par les options : le dragon tête 2 (ses dessins, les versions de son Claude, maintenant)
      await versAccueil();
      await tape('#arecherche');
      await p.locator('#achercher').fill('tête 2');
      await p.waitForTimeout(200);
      await tape('#alignes .alig:has(.anm b:text-is("Dragon, type feu, tête 2 (essai)")) .aopt');
      await tape('#mmcorps button:has-text("Comparer")');
      await p.waitForFunction(
        () => window.VIS.comparer.CP.on && !window.VIS.comparer.CP.cherche && window.VIS.comparer.CP.etats.length > 1,
        null,
        { timeout: 60000 }
      );
      await p.waitForTimeout(1500);
      const cp = await ev(() => {
        const C = window.VIS.comparer.CP;
        return {
          types: [...new Set(C.etats.map(e => e.type))],
          choix: C.choix.slice(),
          places: C.choix.map(i => (C.etats[i] ? C.etats[i].type + ':' + (C.etats[i].k || '') : '')),
          puces: [...document.querySelectorAll('#cpchoix .place button:first-child span')].map(b => b.textContent)
        };
      });
      verifie(
        'options → Comparer : dessins, versions de ton Claude et maintenant',
        ['dessin', 'version', 'maintenant'].every(t => cp.types.includes(t)) && cp.choix[0] >= 0 && cp.choix[2] >= 0,
        JSON.stringify(cp)
      );
      verifie(
        'comparer, la famille du dragon : Avant son dessin, Pendant la tête 1, Après la tête 2',
        cp.places.join() === 'dessin:,maintenant:dragon.feu,maintenant:dragon.feu.v2' &&
          cp.puces.join() === '✍️ Ton dessin,🤖 Tête 1,🤖 Tête 2',
        JSON.stringify(cp)
      );
      await p.screenshot({ path: path.join(captures, 'outils-comparer.png') });
      await tape('#cpmode [data-m="rideau"]', 800);
      verifie(
        'comparer : rideau',
        (await ev(() => window.VIS.comparer.CP.mode)) === 'rideau' && (await vu('#cprideau'))
      );
      await tape('#cpmode [data-m="un"]', 800);
      verifie('comparer : une à la fois', (await ev(() => window.VIS.comparer.CP.mode)) === 'un');
      await tape('#cpmode [data-m="cote"]', 800);
      await tape('#cpfini', 500);
      verifie(
        'on sort de Comparer (le modèle revient)',
        !(await ev(() => window.VIS.comparer.CP.on)) && (await ev(() => window.VIS.info.tris)) > 0
      );

      // une scène, par Nouveau → Scène 3D (une scène vide) : ＋ Ajouter (la liste sert à choisir), annuler / refaire, Fini
      const avant = await ev(() => window.VIS.scene.SCST.l.length);
      await versAccueil();
      await tape('#anouveau');
      await tape('#anvscene', 600);
      verifie('Nouveau → Scène 3D : le mode Scène', await ev(() => window.VIS.scene.SC.on));
      const scenes = await ev(() => window.VIS.scene.SCST.l.map(s => s.id + ':' + s.items.length));
      verifie(
        'la scène partagée « La rencontre » est arrivée (11 modèles)',
        scenes.includes('depot-la-rencontre:11'),
        scenes.join(',')
      );
      const n0 = await ev(() => window.VIS.scene.courante().items.length);
      verifie('une nouvelle scène, vide', n0 === 0 && scenes.length === avant + 1, scenes.length + ' / ' + avant);
      for (const q of ['Tortue-bosquet', 'Raie d’orage']) {
        await tape('#scitems button.ajout');
        verifie(
          '＋ Ajouter : la liste sert à choisir',
          (await vu('#liste')) && (await ev(() => document.querySelector('#liste').classList.contains('choisir')))
        );
        await p.locator('#chercher').fill(q.slice(0, 6));
        await p.waitForTimeout(150);
        await tape('#lcorps button.mod:has-text("' + q + '")', 900);
      }
      const sc = await ev(() => ({
        n: window.VIS.scene.courante().items.length,
        objs: window.VIS.scene.SC.objs.length
      }));
      verifie('deux modèles ajoutés à la scène', sc.n === n0 + 2 && sc.objs === sc.n, JSON.stringify(sc));
      await tape('#scannule', 500);
      verifie('↶ annule le dernier ajout', (await ev(() => window.VIS.scene.courante().items.length)) === n0 + 1);
      await tape('#screfait', 500);
      verifie('↷ le refait', (await ev(() => window.VIS.scene.courante().items.length)) === n0 + 2);
      await tape('#scoutils [data-o="bouge"]');
      verifie('outil Déplacer choisi', (await ev(() => window.VIS.scene.SC.outil)) === 'bouge');
      await p.screenshot({ path: path.join(captures, 'outils-scene.png') });
      await tape('#scfini', 500);
      // étape 4 : une scène s'ouvre dans l'éditeur et y revient ; « ‹ Terminé » ramène à la page 3D
      const finSc = await ev(() => ({ sc: window.VIS.scene.SC.on, ed: document.body.classList.contains('editeur') }));
      if (finSc.ed) await tape('#v3termine', 400);
      verifie('Fini : on sort de la scène (dans l’éditeur), « ‹ Terminé » : la page 3D', !finSc.sc && finSc.ed && (await vu('#p3')), JSON.stringify(finSc));

      // Suggestions de Claude : « La rencontre » s'ouvre en scène
      await versAccueil();
      await tape('#acollections [data-c="suggestions"]');
      await tape('#asuggestions .arow:has-text("La rencontre")', 600);
      await p
        .waitForFunction(
          () =>
            window.VIS.scene.SC.on &&
            window.VIS.scene.SC.objs.length === 11 &&
            window.VIS.scene.SC.objs.every(o => o && o.h),
          null,
          { timeout: 60000 }
        )
        .catch(() => null);
      verifie(
        "Suggestions : « La rencontre » s'ouvre en scène",
        (await ev(() => window.VIS.scene.SC.on && window.VIS.scene.courante().id)) === 'depot-la-rencontre'
      );
      await tape('#scfini', 500);
      // Reprendre : la scène qu'on vient de faire est en tête ; toucher la carte d'un modèle l'ouvre en 3D (s'il y en a une : il faut les
      // dates de git)
      await versAccueil();
      const cartes = await ev(() =>
        [...document.querySelectorAll('#areprendre .acarte')].map(
          x => x.dataset.m + ':' + x.querySelector('.ail').textContent
        )
      );
      verifie(
        'Reprendre : la scène faite à l’instant, en tête',
        /^s:s\d+:Scène$/.test(cartes[0] || ''),
        cartes.join(' | ')
      );
      const carte = (cartes.find(c => c.startsWith('m:index.html|')) || '').replace(/:[^:|]*$/, '');
      if (carte) {
        await tape('#areprendre .acarte[data-m="' + carte + '"] .acmain', 600);
        await p
          .waitForFunction(r => 'm:index.html|' + window.VIS.etat.it.id === r && !window.VIS.rangement.CHG.it, carte, {
            timeout: 30000
          })
          .catch(() => null);
      }
      verifie(
        'Reprendre : toucher la carte d’un modèle l’ouvre en 3D',
        !carte || (!(await vu('#accueil')) && (await ev(() => 'm:index.html|' + window.VIS.etat.it.id)) === carte),
        String(carte)
      );
      if (!carte) await tape('#aferme');
      // les raccourcis : A rouvre l'accueil, Entrée le ferme
      await p.keyboard.press('a');
      await p.waitForTimeout(200);
      const aOuvre = await vu('#accueil');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(200);
      verifie("touche A : l'accueil ; Entrée : la 3D", aOuvre && !(await vu('#accueil')));
      // un gros modèle (le dragon tête 2) : sa vignette et « Préparation… » s'affichent d'abord, puis il est prêt
      await ev(() => window.VIS.afficher('inspi.raie', { recentrer: true }));
      const voile = await ev(() => {
        window.VIS.rangement.CHG.faits.clear();
        window.VIS.rangement.ouvrir('dragon.feu.v2');
        const c = document.querySelector('#charge');
        return (
          !c.hidden && /tête 2/.test(c.textContent) && /^vignettes\//.test(c.querySelector('img').getAttribute('src'))
        );
      });
      await p.waitForFunction(
        () => document.querySelector('#charge').hidden && window.VIS.etat.it.id === 'dragon.feu.v2',
        null,
        {
          timeout: 30000
        }
      );
      verifie('un gros modèle : sa vignette et « Préparation… » le temps de le fabriquer', voile);
      // changer d'île depuis l'accueil (Projets → Dernier Toit ; depuis l'étape 3, la liste plein écran ne sert plus qu'à choisir pour
      // une scène) : un voile, puis la liste de l'accueil sur l'autre île
      await versAccueil();
      await ev(() =>
        window.addEventListener('pagehide', () =>
          sessionStorage.setItem(
            'test.voyage',
            document.querySelector('#voyage').hidden ? '' : document.querySelector('#voyage b').textContent
          )
        )
      );
      await p.locator('#aprojets [data-p="toit.html"]').tap();
      await p.waitForURL(/toit\.html/);
      await p.waitForFunction(() => window.VIS && window.VIS.info);
      await p.waitForTimeout(300);
      const voyage = await ev(() => sessionStorage.getItem('test.voyage'));
      verifie(
        "changer d'île depuis l'accueil : un voile, puis la liste de l'accueil sur Dernier Toit",
        voyage === 'Dernier Toit' && (await vu('#accueil')) && (await page()) === 'liste',
        voyage + ' ' + (await page())
      );
      await versAccueil();
      await p.locator('#aprojets [data-p="index.html"]').tap();
      await p.waitForURL(/index\.html/);
      await p.waitForFunction(() => window.VIS && window.VIS.info);
      await p.waitForTimeout(300);
      verifie(
        "de retour sur l'Île céleste : au dernier modèle vu là",
        (await vu('#accueil')) && (await ev(() => window.VIS.etat.it.id)) === 'dragon.feu.v2'
      );
      await tape('#aferme');
    } else {
      // en paysage : la liste en vignettes aussi
      await versAccueil();
      await tape('#arecherche');
      await tape('#avue');
      await taille44('paysage, la liste en vignettes');
      await tape('#avue');
      await tape('#aferme');
      await p.screenshot({ path: path.join(captures, 'outils-paysage.png') });
    }
    // une adresse qui vise un modèle ne passe pas par l'accueil
    const p2 = await ctx.newPage();
    await p2.goto(base + 'index.html#m=inspi.tortue');
    await p2.waitForFunction(() => window.VIS && window.VIS.info);
    verifie(
      'une adresse #m=… ouvre la 3D directement (la tortue-bosquet)',
      !(await p2.locator('#accueil').isVisible()) && (await p2.evaluate(() => window.VIS.etat.it.id)) === 'inspi.tortue'
    );
    await p2.close();
    verifie('aucune erreur de page (outils)', errs.length === 0, [...new Set(errs)].join(' | '));
    await ctx.close();
    await etape2(profil);
  }
  await b.close();
  srv.close();
};
// le petit serveur sert aussi à dessin/test-page3d.js
module.exports.serveur = serveur;
