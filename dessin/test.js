#!/usr/bin/env node
// Test de la visionneuse : charge chaque page, affiche chaque modèle de la liste (bâtiments : niveaux 1 et 6 et les six côte à côte ;
// héros : deux éléments, nus et armés ; armes et créatures élémentaires : deux éléments ; choix supplémentaires : toutes les combinaisons),
// vérifie qu'il n'y a aucune erreur de page ni de shader et que chaque modèle a sa vignette prête d'avance à jour, essaie l'interface comme sur un iPhone 13, puis Planche (dessin/planche.html)
// comme sur un Pixel 7 (dessin/test-planche.js), le mode Retoucher comme sur un Pixel 7 (dessin/test-retouche.js), les outils (accueil, rangement,
// scènes, comparer, barre de la vue : dessin/test-outils.js) comme sur un Pixel 7, la page 3D (étape 3 du 03/12 : dessin/test-page3d.js) comme
// sur un iPhone 13 et un Pixel 7, son volet (étape 4 : dessin/test-volet.js) aussi, et finit par « N OK, M ratés ».
//   export NODE_PATH=/opt/npm-tools/node_modules ; python3 dessin/fabriquer.py ; node dessin/test.js
// Pour ne refaire qu'une partie : SEUL=modeles,interface,planche,retoucher,outils,page3d,volet,studio (séparées par des virgules) node dessin/test.js
const { chromium, devices } = require('playwright');
const path = require('path');
const PAGES = ['index.html', 'toit.html', 'ile.html'];
const SEUL = (process.env.SEUL || '').split(',').filter(Boolean);
const partie = nom => !SEUL.length || SEUL.includes(nom);

// les réglages à essayer pour une entrée du catalogue
function cas(it) {
  const base = [];
  const combos = [{}];
  let c = [{}];
  for (const s of it.sel || []) {
    const n = [];
    for (const o of c) for (const v of s.vals) n.push(Object.assign({}, o, { [s.id]: v[0] }));
    c = n;
  }
  const sels = c;
  if (it.t === 'bat') {
    for (const s of sels) {
      base.push({ lvl: 1, sel: s }, { lvl: it.nmax || 6, sel: s });
    }
    base.push({ cote: true, lvl: 1, sel: sels[0] });
  } else if (it.t === 'niv') {
    for (const s of sels) for (let l = 1; l <= (it.nmax || 6); l++) base.push({ lvl: l, sel: s });
  } else if (it.t === 'hero') {
    base.push({ el: it.el0, arme: false }, { el: 'eau', arme: false }, { el: 'feu', arme: true }, { el: 'eau', arme: true });
  } else if (it.t === 'arme' || it.t === 'el') {
    for (const s of sels) base.push({ el: it.el0 || 'feu', sel: s }, { el: 'eau', sel: s });
  } else {
    for (const s of sels) base.push({ sel: s });
  }
  return base.map(o => Object.assign({ cote: false }, o));
}

(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let ok = 0,
    rates = 0;
  for (const f of partie('modeles') ? PAGES : []) {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } });
    // la vitrine de la page 3D ne tourne pas toute seule pendant les tests (étape 4 : elle tournerait sans fin, et le moteur logiciel du test dessinerait sans arrêt)
    await p.addInitScript(() => localStorage.setItem('atelier.vitrine', 'fixe'));
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => {
      // (30/12) a-jour.json se lit par fetch, refusé en file:// : normal ici, la mise à jour toute seule a son test (test-a-jour.js)
      if (m.type() === 'error' && !/a-jour\.json/.test(m.text())) errs.push(m.text());
    });
    await p.goto('file://' + path.join(__dirname, f));
    await p.waitForFunction(() => window.VIS && window.VIS.tous);
    // les propositions du dessinateur (dessin/modeles/) se chargent sans erreur
    const perr = await p.evaluate(() => (typeof PROPOS_ERR !== 'undefined' ? PROPOS_ERR : ['PROPOS_ERR absent']));
    if (perr.length || errs.length) {
      rates++;
      console.log('RATÉ ' + f + ' : propositions ou page en erreur : ' + perr.concat(errs).join(' · '));
    } else ok++;
    const tous = await p.evaluate(() => window.VIS.tous.map(i => JSON.parse(JSON.stringify(i))));
    let nPage = 0,
      rPage = 0;
    for (const it of tous) {
      for (const c of cas(it)) {
        const etiq = it.id + ' ' + JSON.stringify(c);
        const avant = errs.length;
        const res = await p.evaluate(async ([id, c]) => {
          const info = window.VIS.afficher(id, Object.assign({ recentrer: true, nohash: true }, c));
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const sh = window.__shaderErrors || [];
          return { info, sh: sh.length, erreurs: window.VIS.erreurs.slice() };
        }, [it.id, c]);
        let pb = '';
        if (!res.info || res.info.erreur) pb = 'pas affiché : ' + (res.info && res.info.erreur);
        else if (!(res.info.tris > 0)) pb = '0 triangle';
        else if (res.info.taille && !res.info.taille.every(v => isFinite(v))) pb = 'taille invalide';
        if (res.sh) pb = pb || 'erreur de shader';
        if (errs.length > avant) pb = pb || 'erreur de page : ' + errs[errs.length - 1];
        if (res.erreurs.length) pb = pb || 'erreur : ' + res.erreurs[res.erreurs.length - 1];
        if (pb) {
          rates++;
          rPage++;
          console.log('RATÉ ' + f + ' ' + etiq + ' : ' + pb);
        } else {
          ok++;
          nPage++;
        }
      }
    }
    // les vignettes prêtes d'avance (dessin/vignettes.js) : une par modèle, faite avec le modèle d'aujourd'hui (même nombre de triangles)
    const vg = await p.evaluate(f => {
      const V = window.VIS,
        manque = [],
        vieilles = [];
      for (const it of V.tous) {
        const d = V.rangement.vigDepot(f + '|' + it.id);
        if (!d) {
          manque.push(it.id);
          continue;
        }
        if (V.etat.it === it) V.afficher(V.tous.find(i => i !== it), { nohash: true });
        try {
          V.afficher(it, { recentrer: true, nohash: true });
        } catch (_) {}
        if (V.info && !V.info.erreur && V.info.tris !== d.t) vieilles.push(it.id + ' (' + V.info.tris + ' / ' + d.t + ')');
      }
      return { manque, vieilles };
    }, f);
    if (vg.manque.length || vg.vieilles.length) {
      rates++;
      rPage++;
      console.log(
        'RATÉ ' + f + ' vignettes prêtes d’avance à refaire (node dessin/vignettes.js, puis python3 dessin/fabriquer.py) : ' +
          (vg.manque.length ? 'sans vignette : ' + vg.manque.join(', ') + ' ; ' : '') +
          (vg.vieilles.length ? 'modèle changé : ' + vg.vieilles.join(', ') : '')
      );
    } else {
      ok++;
      nPage++;
    }
    console.log(f + ' : ' + tous.length + ' entrées, ' + nPage + ' OK, ' + rPage + ' ratés');
    if (errs.length) console.log('ERREURS de ' + f + ' :\n' + [...new Set(errs)].join('\n'));
    await p.close();
  }
  // l'interface comme sur un iPhone 13 (WebKit s'il est installé, sinon Chromium avec le profil iPhone), en portrait puis en paysage
  let moteur = chromium,
    nomMoteur = 'Chromium';
  try {
    const w = await require('playwright').webkit.launch();
    await w.close();
    moteur = require('playwright').webkit;
    nomMoteur = 'WebKit';
  } catch (_) {}
  console.log('interface : ' + nomMoteur + ' avec le profil iPhone 13');
  const bi = await moteur.launch(nomMoteur === 'Chromium' ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {});
  for (const profil of partie('interface') ? ['iPhone 13', 'iPhone 13 landscape'] : []) {
    const ctx = await bi.newContext(devices[profil]);
    // la vitrine de la page 3D ne tourne pas toute seule pendant les tests (étape 4 : elle tournerait sans fin, et le moteur logiciel du test dessinerait sans arrêt)
    await ctx.addInitScript(() => localStorage.setItem('atelier.vitrine', 'fixe'));
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    const verifie = (nom, cond, detail) => {
      if (cond) ok++;
      else {
        rates++;
        console.log('RATÉ interface ' + profil + ' : ' + nom + (detail ? ' (' + detail + ')' : ''));
      }
    };
    const cdp = nomMoteur === 'Chromium' ? await ctx.newCDPSession(p) : null;
    // un vrai geste tactile : le doigt glisse vers le haut (événements tactiles envoyés au navigateur) ; sans CDP (WebKit), la molette
    const glisse = async (x, y, dy, h) => {
      dy = Math.min(dy, 220, (h || 400) * 0.6);
      if (cdp) {
        const y0 = y + dy / 2,
          y1 = y - dy / 2;
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
        for (let i = 1; i <= 8; i++) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + ((y1 - y0) * i) / 8 }] });
          await p.waitForTimeout(16);
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else {
        await p.mouse.move(x, y);
        await p.mouse.wheel(0, dy);
      }
      await p.waitForTimeout(120);
    };
    const tape = async sel => {
      const e = p.locator(sel).first();
      await e.tap();
      await p.waitForTimeout(250);
    };
    // (06/12) servie par le petit serveur local, comme en ligne et comme les autres tests : ouverte en fichier (file://), Chromium
    // remettait parfois localStorage dans un état ancien au rechargement (le test « renommer puis recharger » ratait au hasard)
    const srv = await require('./test-outils.js').serveur(__dirname);
    srv.unref();
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    // la page d'accueil s'ouvre au démarrage (13-accueil.js) : le segment « 3D » de l'en-tête la ferme ; depuis l'étape 3 du 03/12, la page
    // 3D a le même en-tête, la vue en haut et la liste des modèles dessous (12-page3d.js ; ses propres tests : dessin/test-page3d.js)
    verifie('l\'accueil s\'ouvre au démarrage', await p.locator('#accueil').isVisible());
    await tape('#abiblio');
    await tape('#abib3d');
    verifie('« 3D » ferme l\'accueil : la page 3D', !(await p.locator('#accueil').isVisible()) && (await p.locator('#p3').isVisible()));
    const vp = p.viewportSize();
    verifie('la page ne défile pas', await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1));
    // l'en-tête, les boutons de la vue, la rangée des réglages, la liste : 44 px au moins
    const petits = await p.evaluate(() => [...document.querySelectorAll('#ahaut button,#v3 button,#bas button,#p3 button')].filter(b => b.offsetParent && (b.getBoundingClientRect().height < 43.5 || b.getBoundingClientRect().width < 43.5)).map(b => b.id || b.textContent));
    verifie('boutons de la page 3D : 44 px au moins', petits.length === 0, petits.join(','));
    // la liste sous la vue : elle défile jusqu'à la dernière ligne de la plus grande catégorie
    const grande = await p.evaluate(() => {
      const C = window.VIS.page3.categories();
      return C.reduce((a, k, i) => (k.L.length > C[a].L.length ? i : a), 0);
    });
    await tape('#p3tuiles .p3tuile[data-g] >> nth=' + grande);
    const r = await p.evaluate(() => {
      const r = document.querySelector('#p3defile').getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, r.height];
    });
    for (let i = 0; i < 40; i++) {
      const avantSt = await p.evaluate(() => document.querySelector('#p3defile').scrollTop);
      await glisse(r[0], r[1], 400, r[2]);
      await p.waitForTimeout(150);
      if (i > 2 && avantSt === (await p.evaluate(() => document.querySelector('#p3defile').scrollTop))) break;
    }
    const bas = await p.evaluate(() => {
      const c = document.querySelector('#p3defile'),l = [...c.querySelectorAll('.alig')].pop(),a = l.getBoundingClientRect(),b = c.getBoundingClientRect();
      return { st: c.scrollTop, vu: a.bottom <= b.bottom + 1 && a.top >= b.top - 1, n: c.querySelectorAll('.alig').length };
    });
    verifie('la liste défile jusqu\'à la dernière ligne', bas.st > 50 && bas.vu, JSON.stringify(bas));
    // la loupe cherche dans toute l'île ; toucher une ligne charge le modèle sans quitter la page
    await tape('#p3loupe');
    await p.locator('#p3chercher').fill('taverne');
    await p.waitForTimeout(150);
    await p.locator('#p3lignes .alig .amod', { hasText: 'Taverne' }).first().tap();
    await p.waitForFunction(() => window.VIS.etat.it.id === 'vil.taverne' && !window.VIS.rangement.CHG.it, null, { timeout: 30000 }).catch(() => null);
    verifie('on choisit un modèle (Taverne), sans quitter la page', (await p.evaluate(() => window.VIS.etat.it.id)) === 'vil.taverne' && !(await p.locator('#accueil').isVisible()) && (await p.locator('#p3').isVisible()));
    await tape('#p3fermerq');
    // les niveaux, « Tous », le modèle suivant : dans l'éditeur (étape 4 : « Ouvrir » sur la vitrine ; la rangée des réglages n'est que là)
    verifie('la vitrine n\'a pas la rangée des réglages', !(await p.locator('#bas').isVisible()));
    await tape('#v3ouvrir');
    await tape('#opts button.pas >> text="3"');
    verifie('on change de niveau', (await p.evaluate(() => window.VIS.etat.lvl)) === 3);
    await tape('#opts button >> text="Tous"');
    verifie('« Tous » : six niveaux côte à côte', await p.evaluate(() => window.VIS.etat.cote && window.VIS.info.trisNiveaux.length === 6));
    const avant = await p.evaluate(() => window.VIS.etat.it.id);
    await tape('#suiv');
    verifie('modèle suivant', (await p.evaluate(() => window.VIS.etat.it.id)) !== avant);
    await tape('#prec');
    verifie('modèle précédent', (await p.evaluate(() => window.VIS.etat.it.id)) === avant);
    // une proposition en plusieurs exemplaires (MODELS[k].exemplaires) s'ouvre avec tous ses exemplaires côte à côte
    const six = await p.evaluate(id => {
      const i = window.VIS.afficher('requin.six', { nohash: true }),
        r = { cote: window.VIS.etat.cote, n: i && i.trisNiveaux && i.trisNiveaux.length, etq: (window.__etq || []).map(e => e.t).slice(0, 6) };
      window.VIS.afficher(id, { recentrer: true, nohash: true });
      return r;
    }, avant);
    verifie('six exemplaires du requin, côte à côte à l\'ouverture (N° 1 à 6)', six.cote && six.n === 6 && six.etq[0] === 'N° 1' && six.etq[5] === 'N° 6', JSON.stringify(six));
    // le rendu cel shading (MODELS[k].cel, 05-cel.js) : sur le requin lissé et les six, pas sur le requin d'origine ; S.cel le coupe
    const cel = await p.evaluate(id => {
      const r = {};
      for (const k of ['requin.eau.lisse', 'requin.six', 'requin.eau']) {
        window.VIS.afficher(k, { nohash: true });
        r[k] = window.VIS.info.cel;
      }
      window.VIS.etat.cel = false;
      window.VIS.afficher('requin.eau.lisse', { nohash: true });
      r.coupe = window.VIS.info.cel;
      window.VIS.etat.cel = true;
      window.VIS.afficher(id, { recentrer: true, nohash: true });
      return r;
    }, avant);
    verifie('cel shading : requin lissé et six oui, requin d\'origine non, coupé si demandé', cel['requin.eau.lisse'] === true && cel['requin.six'] === true && cel['requin.eau'] === false && cel.coupe === false, JSON.stringify(cel));
    // les six requins ont six couleurs (requin-six.js, teintes) : le N° 1 celles du requin lissé ; les congés suivent leur forme
    const coul = await p.evaluate(() => {
      const c = rec => {
        const it = rec.parts[0].b.items;
        return JSON.stringify([it[0].o.c, it[1].o.c2, it[it.length - 1].o.c]);
      };
      return { six: [1, 2, 3, 4, 5, 6].map(n => c(MODELS['requin.six']({ lvl: n }))), lisse: c(MODELS['requin.eau.lisse']({})) };
    });
    verifie('six requins de six couleurs (le N° 1 garde les siennes)', new Set(coul.six).size === 6 && coul.six[0] === coul.lisse, JSON.stringify(coul));
    // « ‹ Terminé » : retour à la page 3D (la vitrine)
    await tape('#v3termine');
    verifie('« Terminé » : la vitrine et la liste reviennent', (await p.locator('#p3').isVisible()) && !(await p.locator('#bas').isVisible()));
    // les options d'un des modèles du dessinateur : le bouton ⋯ de sa ligne (et l'appui long), Supprimer avec confirmation, puis le remettre
    await p.evaluate(() => localStorage.removeItem('atelier.supprimes'));
    const voirCat = async id => {
      const i = await p.evaluate(id => window.VIS.page3.categories().findIndex(k => k.g !== '@recent' && k.L.some(e => e.it && e.it.id === id)), id);
      await tape('#p3tuiles .p3tuile[data-g] >> nth=' + i);
    };
    await voirCat('requin.eau');
    const ligneRequin = '#p3lignes .alig:has(.anm b:text-is("Requin, type eau (essai)"))';
    verifie('ses modèles ont un bouton ⋯ dans la liste', (await p.locator(ligneRequin + ' .aopt').count()) === 1);
    await tape(ligneRequin + ' .aopt');
    verifie('⋯ ouvre les options du modèle (Supprimer)', (await p.locator('#mmenu').isVisible()) && (await p.locator('#mmcorps button', { hasText: 'Supprimer' }).count()) === 1);
    await tape('#mmcorps button.danger');
    verifie('Supprimer demande confirmation', (await p.locator('#mmcorps button', { hasText: 'Oui, supprimer' }).isVisible()) && (await p.locator('#mmcorps button', { hasText: 'Annuler' }).isVisible()));
    await tape('#mmcorps button:text-is("Annuler")');
    verifie('Annuler ne supprime rien', !(await p.locator('#mmenu').isVisible()) && (await p.locator(ligneRequin).count()) === 1);
    if (cdp) {
      // la ligne bien en vue dans la liste
      await p.locator(ligneRequin + ' .amod').evaluate(e => e.scrollIntoView({ block: 'center' }));
      await p.waitForTimeout(150);
      const bx = await p.locator(ligneRequin + ' .amod').boundingBox();
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bx.x + bx.width / 2, y: bx.y + bx.height / 2 }] });
      await p.waitForTimeout(700);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(300);
      verifie('un appui long ouvre aussi les options (sans ouvrir le modèle)', (await p.locator('#mmenu').isVisible()) && (await p.evaluate(() => window.VIS.etat.it.id)) === 'vil.taverne');
    } else {
      await tape(ligneRequin + ' .aopt');
    }
    await tape('#mmcorps button.danger');
    await tape('#mmcorps button:text-is("Oui, supprimer")');
    verifie('le modèle supprimé quitte la liste', (await p.locator(ligneRequin).count()) === 0 && (await p.evaluate(() => localStorage.getItem('atelier.supprimes'))) === '["requin.eau"]');
    if (await p.locator('#mmenu').isVisible()) await tape('#mmferme');
    await tape('#v3ouvrir');
    await tape('#bplus');
    await tape('#psuppr');
    await tape('#mmcorps button:has-text("Remettre")');
    if (await p.locator('#mmenu').isVisible()) await tape('#mmferme');
    await tape('#v3termine');
    verifie('⋯ → Modèles supprimés le remet', (await p.locator(ligneRequin).count()) === 1 && (await p.evaluate(() => localStorage.getItem('atelier.supprimes'))) === '[]');
    // Renommer : le champ s'ouvre avec le nom actuel (et le clavier), Entrée enregistre ; le nom reste au rechargement ; « Remettre le nom d'origine »
    await p.evaluate(() => localStorage.removeItem('atelier.noms'));
    await tape(ligneRequin + ' .aopt');
    await tape('#mmcorps button:has-text("Renommer")');
    verifie('Renommer : un champ avec le nom actuel, prêt à écrire', await p.evaluate(() => { const c = document.querySelector('#mmnom'); return !!c && c.value === 'Requin, type eau (essai)' && document.activeElement === c; }));
    const cale = await p.evaluate(() => {
      const vrai = window.visualViewport, h = window.innerHeight;
      Object.defineProperty(window, 'visualViewport', { configurable: true, value: { height: h - 300, offsetTop: 0 } });
      vrai.dispatchEvent(new Event('resize'));
      const r = document.querySelector('#mmfeuille').getBoundingClientRect();
      delete window.visualViewport;
      vrai.dispatchEvent(new Event('resize'));
      return { bas: Math.round(r.bottom), visible: h - 300, apres: document.querySelector('#mmfeuille').style.bottom };
    });
    verifie('la feuille monte au-dessus du clavier (puis redescend)', Math.abs(cale.bas - cale.visible) <= 1 && cale.apres === '', JSON.stringify(cale));
    await p.locator('#mmnom').fill('');
    verifie('un nom vide ne s\'enregistre pas', await p.locator('#mmcorps button:has-text("Enregistrer")').isDisabled());
    await p.locator('#mmnom').fill('  Requin   bleu du test ');
    await p.locator('#mmnom').press('Enter');
    await p.waitForTimeout(250);
    const ligneBleu = '#p3lignes .alig:has(.anm b:text-is("Requin bleu du test"))';
    verifie('le nouveau nom est dans la liste (sur ce téléphone)', !(await p.locator('#mmenu').isVisible()) && (await p.locator(ligneBleu).count()) === 1 && (await p.locator(ligneRequin).count()) === 0 && (await p.evaluate(() => localStorage.getItem('atelier.noms'))) === '{"requin.eau":"Requin bleu du test"}');
    await p.evaluate(() => window.VIS.afficher('requin.eau', { recentrer: true }));
    // (Chromium recopie localStorage sur le disque en différé, jusqu'à 5 s après l'écriture : un rechargement avant peut le perdre.
    // 06/12 : 1,5 s ratait souvent quand la machine est chargée (après le rechargement, localStorage était vide) : on attend que le nom
    // soit enregistré et le modèle affiché, puis 6 s, au-delà de ce délai ; après le rechargement, on attend que la vue montre le nom)
    await p.waitForFunction(() => /Requin bleu du test/.test(localStorage.getItem('atelier.noms') || ''), null, { timeout: 20000 }).catch(() => null);
    await p.waitForFunction(() => window.VIS.etat.it && window.VIS.etat.it.id === 'requin.eau', null, { timeout: 20000 }).catch(() => null);
    await p.waitForTimeout(6000);
    await p.reload();
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForFunction(() => (document.querySelector('#nom') || {}).textContent === 'Requin bleu du test', null, { timeout: 20000 }).catch(() => null);
    verifie('le nouveau nom reste au rechargement (sur la vue)', (await p.locator('#nom').textContent()) === 'Requin bleu du test', JSON.stringify(await p.evaluate(() => ({ nom: document.querySelector('#nom').textContent, noms: localStorage.getItem('atelier.noms') }))));
    await p.locator(ligneBleu).first().waitFor({ timeout: 20000 }).catch(() => null);
    await tape(ligneBleu + ' .aopt');
    await tape('#mmcorps button:has-text("Renommer")');
    await tape('#mmcorps button:has-text("Remettre le nom")');
    verifie('« Remettre le nom d\'origine »', (await p.locator(ligneRequin).count()) === 1 && (await p.evaluate(() => localStorage.getItem('atelier.noms'))) === '{}' && (await p.locator('#nom').textContent()) === 'Requin, type eau (essai)');
    await p.evaluate(id => window.VIS.afficher(id, { recentrer: true }), avant);
    // un geste tactile sur la vue : un doigt qui tourne (au milieu de la vue, loin de ses boutons)
    const az0 = await p.evaluate(() => window.VIS.vue.az);
    const vb = await p.evaluate(() => {
      const r = document.querySelector('#cv').getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    });
    if (cdp) {
      const cx = vb.x + vb.w / 2,
        cy = vb.y + vb.h / 2 - 10;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx + 60, y: cy }] });
      for (let i = 1; i <= 8; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + 60 - i * 15, y: cy }] });
        await p.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(300);
      verifie('un doigt sur la vue fait tourner', (await p.evaluate(() => window.VIS.vue.az)) !== az0);
      verifie('la page ne défile toujours pas', await p.evaluate(() => document.documentElement.scrollTop === 0 && document.body.scrollTop === 0));
      // tirer pour rafraîchir (12-rafraichir.js) : depuis l'en-tête ou le haut de la liste, un doigt qui descend loin recharge la page ;
      // un peu : la pastille descend puis remonte ; sur la vue 3D : rien (le doigt tourne la vue)
      const tire = async (x, y0, dy, pendant) => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
        for (let i = 1; i <= 10; i++) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (dy * i) / 10 }] });
          await p.waitForTimeout(16);
        }
        const vu = await p.evaluate(() => {
          // (étape 8 : l'indicateur refait, 12-rafraichir.js ; il descend dans .tglis)
          const t = document.querySelector('#tirer');
          return { op: +getComputedStyle(t.querySelector('.tglis') || t).opacity, pret: t.classList.contains('pret') };
        });
        const nav = pendant ? p.waitForNavigation({ timeout: 8000 }).catch(() => null) : null;
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        if (nav) {
          await nav;
          await p.waitForFunction(() => window.VIS && window.VIS.info);
        } else await p.waitForTimeout(400);
        return vu;
      };
      const hb = await p.evaluate(() => {
        const r = document.querySelector('#ahaut .anom').getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      });
      const idT = await p.evaluate(() => window.VIS.etat.it.id);
      // (étape 8 : on ne tire que depuis le haut de la page ; la liste a pu défiler plus haut dans ce test)
      await p.evaluate(() => {
        document.querySelector('#p3defile').scrollTop = 0;
        window.__marque = 1;
      });
      await p.waitForTimeout(150);
      let vt = await tire(hb[0], hb[1], 70);
      verifie('tirer un peu l\'en-tête : la pastille descend, pas de rafraîchissement, pas de clic', vt.op > 0.5 && !vt.pret && (await p.evaluate(() => window.__marque === 1)) && !(await p.locator('#accueil').isVisible()), JSON.stringify(vt));
      // (la vue, mesurée à nouveau : la page est remontée tout en haut, la vue est sous « ＋ Nouveau modèle »)
      const vb2 = await p.evaluate(() => {
        const r = document.querySelector('#cv').getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height };
      });
      vt = await tire(vb2.x + vb2.w / 2, vb2.y + 40, Math.max(60, vb2.h - 70));
      verifie('tirer vers le bas sur la vue 3D ne rafraîchit pas', vt.op < 0.1 && (await p.evaluate(() => window.__marque === 1)), JSON.stringify(vt));
      await p.evaluate(() => (document.querySelector('#p3defile').scrollTop = 0));
      vt = await tire(hb[0], hb[1], Math.min(200, vp.height - hb[1] - 20), true);
      verifie('tirer loin l\'en-tête rafraîchit la page (même modèle)', vt.pret && (await p.evaluate(() => window.__marque === undefined)) && (await p.evaluate(() => window.VIS.etat.it.id)) === idT, JSON.stringify(vt));
      const cat = await p.evaluate(() => {
        document.querySelector('#p3defile').scrollTop = 0;
        window.__marque = 1;
        return window.VIS.page3.P3.cat;
      });
      const lb = await p.evaluate(() => {
        const r = document.querySelector('#p3defile').getBoundingClientRect();
        return [r.left + r.width / 2, r.top + 30];
      });
      vt = await tire(lb[0], lb[1], Math.min(200, vp.height - lb[1] - 20), true);
      verifie('tirer loin la liste remontée en haut rafraîchit la page', vt.pret && (await p.evaluate(() => window.__marque === undefined)), JSON.stringify(vt));
      // depuis le 03/12 (étape 2), un rechargement rend le même écran : la page 3D, sur la même catégorie
      verifie('après le rafraîchissement, la page 3D revient (le même écran)', !(await p.locator('#accueil').isVisible()) && (await p.locator('#p3').isVisible()) && (await p.evaluate(() => window.VIS.page3.P3.cat)) === cat);
    }
    // le panneau « Plus » (dans l'éditeur) : s'ouvre, défile, a le lien pour envoyer un dessin
    await tape('#v3ouvrir');
    await tape('#bplus');
    verifie('le panneau Plus s\'ouvre', await p.locator('#pfeuille').isVisible());
    const dim = await p.evaluate(() => {
      const f = document.querySelector('#pfeuille').getBoundingClientRect(),c = document.querySelector('#pcorps');
      return { h: f.height, vh: innerHeight, sh: c.scrollHeight, ch: c.clientHeight };
    });
    verifie('le panneau Plus fait 80 % de la hauteur au plus', dim.h <= dim.vh * 0.8 + 2, JSON.stringify(dim));
    const pr = await p.evaluate(() => {
      const r = document.querySelector('#pcorps').getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, r.height];
    });
    for (let i = 0; i < 4; i++) await glisse(pr[0], pr[1], 600, pr[2]);
    const stp = await p.evaluate(() => document.querySelector('#pcorps').scrollTop);
    verifie('le panneau Plus défile', dim.sh > dim.ch && stp > 0, JSON.stringify(Object.assign({ st: stp }, dim)));
    const lien = await p.evaluate(() => {
      const a = document.querySelector('#pcorps a[href]');
      return a && a.href + ' ' + a.target;
    });
    verifie('lien « Envoyer un dessin »', lien === 'https://github.com/24hpj7ngmc-sketch/Abtest/upload/main/dessin/images _blank', lien);
    verifie('« Comment ça marche »', (await p.locator('#pcorps .amode li').count()) === 3);
    await tape('#pferme');
    verifie('le panneau Plus se ferme', !(await p.locator('#plus').isVisible()));
    // la photo : le bouton Photo de la vue ouvre son menu (Dessiner par-dessus, Enregistrer la photo) ; sur iPhone, un nouvel onglet avec l'image ; ailleurs un téléchargement
    await tape('#bphoto');
    verifie('Photo ouvre son menu (Dessiner par-dessus, Enregistrer la photo)', (await p.locator('#phmenu').isVisible()) && (await p.locator('#phdessus').isVisible()) && (await p.locator('#phsave').isVisible()));
    const ios = await p.evaluate(() => /iP(hone|ad|od)/.test(navigator.userAgent));
    if (ios) {
      const [pop] = await Promise.all([ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null), p.locator('#phsave').tap()]);
      let okPhoto = false;
      if (pop) {
        await pop.waitForTimeout(300);
        okPhoto = await pop.evaluate(() => !!document.querySelector('img') && document.querySelector('img').src.startsWith('data:image/png'));
        await pop.close();
      }
      verifie('Photo : nouvel onglet avec l\'image PNG', okPhoto);
    } else await tape('#phferme');
    verifie('le menu Photo se ferme', !(await p.locator('#phmenu').isVisible()));
    // le dernier modèle vu est retenu
    await p.reload();
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    verifie('on rouvre sur le dernier modèle vu', (await p.evaluate(() => window.VIS.etat.it.id)) === avant);
    verifie('aucune erreur de page (interface)', errs.length === 0, errs.join('|'));
    await p.screenshot({ path: path.join(process.env.CAPTURES || '/tmp', 'ui-' + profil.replace(/ /g, '-') + '.png') });
    await ctx.close();
  }
  await bi.close();
  // Planche (dessin 2D) comme sur un téléphone Android : dessin/test-planche.js
  console.log('Planche : Chromium avec le profil Pixel 7 (portrait et paysage)');
  const avantPlanche = ok + rates;
  if (partie('planche')) await require('./test-planche.js')(chromium, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], (nom, cond, detail) => {
    if (cond) ok++;
    else {
      rates++;
      console.log('RATÉ ' + nom + (detail ? ' (' + detail + ')' : ''));
    }
  });
  console.log('Planche : ' + (ok + rates - avantPlanche) + ' vérifications');
  // le mode Retoucher de l'Atelier (pièces, points, miroir, envoi) comme sur un téléphone Android : dessin/test-retouche.js
  console.log('Retoucher : Chromium avec le profil Pixel 7 (portrait et paysage)');
  const avantRetouche = ok + rates;
  if (partie('retoucher')) await require('./test-retouche.js')(chromium, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], (nom, cond, detail) => {
    if (cond) ok++;
    else {
      rates++;
      console.log('RATÉ ' + nom + (detail ? ' (' + detail + ')' : ''));
    }
  });
  console.log('Retoucher : ' + (ok + rates - avantRetouche) + ' vérifications');
  // les outils (accueil, rangement, scènes, comparer, barre de la vue, inspiration) comme sur un téléphone Android : dessin/test-outils.js
  console.log('Outils : Chromium avec le profil Pixel 7 (portrait et paysage)');
  const avantOutils = ok + rates;
  if (partie('outils')) await require('./test-outils.js')(chromium, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], (nom, cond, detail) => {
    if (cond) ok++;
    else {
      rates++;
      console.log('RATÉ ' + nom + (detail ? ' (' + detail + ')' : ''));
    }
  });
  console.log('Outils : ' + (ok + rates - avantOutils) + ' vérifications');
  // la page 3D (étape 3 de l'Atelier pro) comme sur un iPhone 13 et un Pixel 7, en portrait et en paysage : dessin/test-page3d.js
  console.log('Page 3D : Chromium avec les profils iPhone 13 et Pixel 7 (portrait et paysage)');
  const avantPage3d = ok + rates;
  if (partie('page3d'))
    await require('./test-page3d.js')(chromium, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], (nom, cond, detail) => {
      if (cond) ok++;
      else {
        rates++;
        console.log('RATÉ ' + nom + (detail ? ' (' + detail + ')' : ''));
      }
    });
  console.log('Page 3D : ' + (ok + rates - avantPage3d) + ' vérifications');
  // le volet de la page 3D (étape 4 de l'Atelier pro) comme sur un iPhone 13 et un Pixel 7, en portrait et en paysage : dessin/test-volet.js
  console.log('Volet : Chromium avec les profils iPhone 13 et Pixel 7 (portrait et paysage)');
  const avantVolet = ok + rates;
  if (partie('volet'))
    await require('./test-volet.js')(chromium, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], (nom, cond, detail) => {
      if (cond) ok++;
      else {
        rates++;
        console.log('RATÉ ' + nom + (detail ? ' (' + detail + ')' : ''));
      }
    });
  console.log('Volet : ' + (ok + rates - avantVolet) + ' vérifications');
  // le Studio (07/12 : dessin/src/js/12-studio.js) comme sur un iPhone 13, en portrait et en paysage : dessin/test-studio.js
  const avantStudio = ok + rates;
  if (partie('studio'))
    await require('./test-studio.js')(chromium, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], (nom, cond, detail) => {
      if (cond) ok++;
      else {
        rates++;
        console.log('RATÉ ' + nom + (detail ? ' (' + detail + ')' : ''));
      }
    });
  console.log('Studio : ' + (ok + rates - avantStudio) + ' vérifications');
  await b.close();
  console.log(ok + ' OK, ' + rates + ' ratés (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  process.exit(rates ? 1 : 0);
})();
