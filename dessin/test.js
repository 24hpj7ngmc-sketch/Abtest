#!/usr/bin/env node
// Test de la visionneuse : charge chaque page, affiche chaque modèle de la liste (bâtiments : niveaux 1 et 6 et les six côte à côte ;
// héros : deux éléments, nus et armés ; armes et créatures élémentaires : deux éléments ; choix supplémentaires : toutes les combinaisons),
// vérifie qu'il n'y a aucune erreur de page ni de shader et que chaque modèle a sa vignette prête d'avance à jour, essaie l'interface comme sur un iPhone 13, puis Planche (dessin/planche.html)
// comme sur un Pixel 7 (dessin/test-planche.js), le mode Retoucher comme sur un Pixel 7 (dessin/test-retouche.js), les outils (accueil, rangement,
// scènes, comparer, barre de la vue : dessin/test-outils.js) comme sur un Pixel 7, et finit par « N OK, M ratés ».
//   export NODE_PATH=/opt/npm-tools/node_modules ; python3 dessin/fabriquer.py ; node dessin/test.js
const { chromium, devices } = require('playwright');
const path = require('path');
const PAGES = ['index.html', 'toit.html', 'ile.html'];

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
  for (const f of PAGES) {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } });
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => {
      if (m.type() === 'error') errs.push(m.text());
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
  for (const profil of ['iPhone 13', 'iPhone 13 landscape']) {
    const ctx = await bi.newContext(devices[profil]);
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
    await p.goto('file://' + path.join(__dirname, 'index.html'));
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    // la page d'accueil s'ouvre au démarrage (13-accueil.js) : « Aller à la 3D » la ferme
    verifie('l\'accueil s\'ouvre au démarrage', await p.locator('#accueil').isVisible());
    await tape('#aferme');
    verifie('« Aller à la 3D » ferme l\'accueil', !(await p.locator('#accueil').isVisible()));
    const vp = p.viewportSize();
    verifie('la page ne défile pas', await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1));
    // les deux barres : boutons d'au moins 44 px de haut et 32 px de large (les niveaux 1 à 6 sont serrés en portrait pour tenir sur 390 px)
    const petits = await p.evaluate(() => [...document.querySelectorAll('#haut button,#bas button')].filter(b => b.offsetParent && (b.getBoundingClientRect().height < 43.5 || b.getBoundingClientRect().width < 32)).map(b => b.id || b.textContent));
    verifie('boutons des barres : 44 px de haut, 32 de large au moins', petits.length === 0, petits.join(','));
    // la liste : s'ouvre, défile jusqu'au dernier groupe
    await tape('#bmod');
    verifie('la liste s\'ouvre', await p.locator('#liste').isVisible());
    const nbG = await p.locator('#lcorps h3').count();
    const r = await p.evaluate(() => {
      const r = document.querySelector('#lcorps').getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, r.height];
    });
    for (let i = 0; i < 60; i++) {
      const avantSt = await p.evaluate(() => document.querySelector('#lcorps').scrollTop);
      await glisse(r[0], r[1], 400, r[2]);
      await p.waitForTimeout(150);
      if (i > 3 && avantSt === (await p.evaluate(() => document.querySelector('#lcorps').scrollTop))) break;
    }
    const bas = await p.evaluate(() => {
      const c = document.querySelector('#lcorps'),h = [...c.querySelectorAll('h3')].pop(),a = h.getBoundingClientRect(),b = c.getBoundingClientRect();
      return { st: c.scrollTop, vu: a.bottom <= b.bottom + 1 && a.top >= b.top - 1 };
    });
    verifie('la liste défile jusqu\'au dernier groupe (' + nbG + ' groupes)', bas.st > 100 && bas.vu, JSON.stringify(bas));
    await p.locator('#chercher').fill('taverne');
    await p.waitForTimeout(100);
    await p.locator('#lcorps button', { hasText: 'Taverne' }).first().tap();
    await p.waitForTimeout(400);
    verifie('on choisit un modèle (Taverne)', !(await p.locator('#liste').isVisible()) && (await p.evaluate(() => window.VIS.etat.it.id)) === 'vil.taverne');
    // les niveaux, « Tous », le modèle suivant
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
    // les options d'un des modèles du dessinateur : le bouton ⋯ (et l'appui long), Supprimer avec confirmation, puis le remettre
    await p.evaluate(() => localStorage.removeItem('atelier.supprimes'));
    await tape('#bmod');
    await p.locator('#chercher').fill('');
    await p.waitForTimeout(100);
    const ligneRequin = '#lcorps .ligne:has(span.nm:text-is("✏️ Requin, type eau (essai)"))';
    verifie('ses modèles ont un bouton ⋯ dans la liste', (await p.locator(ligneRequin + ' button.opt').count()) === 1);
    await tape(ligneRequin + ' button.opt');
    verifie('⋯ ouvre les options du modèle (Supprimer)', (await p.locator('#mmenu').isVisible()) && (await p.locator('#mmcorps button', { hasText: 'Supprimer' }).count()) === 1);
    await tape('#mmcorps button.danger');
    verifie('Supprimer demande confirmation', (await p.locator('#mmcorps button', { hasText: 'Oui, supprimer' }).isVisible()) && (await p.locator('#mmcorps button', { hasText: 'Annuler' }).isVisible()));
    await tape('#mmcorps button:text-is("Annuler")');
    verifie('Annuler ne supprime rien', !(await p.locator('#mmenu').isVisible()) && (await p.locator(ligneRequin).count()) === 1);
    if (cdp) {
      // la ligne bien en vue dans la liste (en paysage, elle peut être cachée sous l'en-tête)
      await p.locator(ligneRequin + ' button').first().evaluate(e => e.scrollIntoView({ block: 'center' }));
      await p.waitForTimeout(150);
      const bx = await p.locator(ligneRequin + ' button').first().boundingBox();
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bx.x + bx.width / 2, y: bx.y + bx.height / 2 }] });
      await p.waitForTimeout(700);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(300);
      verifie('un appui long ouvre aussi les options (sans ouvrir le modèle)', (await p.locator('#mmenu').isVisible()) && (await p.locator('#liste').isVisible()));
    } else {
      await tape(ligneRequin + ' button.opt');
    }
    await tape('#mmcorps button.danger');
    await tape('#mmcorps button:text-is("Oui, supprimer")');
    verifie('le modèle supprimé quitte la liste', (await p.locator(ligneRequin).count()) === 0 && (await p.evaluate(() => localStorage.getItem('atelier.supprimes'))) === '["requin.eau"]');
    await tape('#lferme');
    await tape('#bplus');
    await tape('#pcorps button:has-text("Modèles supprimés")');
    await tape('#mmcorps button:has-text("Remettre")');
    await tape('#bmod');
    verifie('⋯ Plus → Modèles supprimés le remet', (await p.locator(ligneRequin).count()) === 1 && (await p.evaluate(() => localStorage.getItem('atelier.supprimes'))) === '[]');
    // Renommer : le champ s'ouvre avec le nom actuel (et le clavier), Entrée enregistre ; le nom reste au rechargement ; « Remettre le nom d'origine »
    await p.evaluate(() => localStorage.removeItem('atelier.noms'));
    await tape(ligneRequin + ' button.opt');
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
    const ligneBleu = '#lcorps .ligne:has(span.nm:text-is("✏️ Requin bleu du test"))';
    verifie('le nouveau nom est dans la liste (sur ce téléphone)', !(await p.locator('#mmenu').isVisible()) && (await p.locator(ligneBleu).count()) === 1 && (await p.locator(ligneRequin).count()) === 0 && (await p.evaluate(() => localStorage.getItem('atelier.noms'))) === '{"requin.eau":"Requin bleu du test"}');
    await tape('#lferme');
    await p.evaluate(() => window.VIS.afficher('requin.eau', { recentrer: true }));
    await p.reload();
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    verifie('le nouveau nom reste au rechargement (barre du haut)', (await p.locator('#nom').textContent()).endsWith('Requin bleu du test'));
    await tape('#bmod');
    await tape(ligneBleu + ' button.opt');
    await tape('#mmcorps button:has-text("Renommer")');
    await tape('#mmcorps button:has-text("Remettre le nom")');
    verifie('« Remettre le nom d\'origine »', (await p.locator(ligneRequin).count()) === 1 && (await p.evaluate(() => localStorage.getItem('atelier.noms'))) === '{}' && (await p.locator('#nom').textContent()).endsWith('Requin, type eau (essai)'));
    await tape('#lferme');
    await p.evaluate(id => window.VIS.afficher(id, { recentrer: true }), avant);
    // un geste tactile sur la vue : un doigt qui tourne
    const az0 = await p.evaluate(() => window.VIS.vue.az);
    if (cdp) {
      const cx = vp.width / 2,
        cy = vp.height / 2 - 40;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx + 60, y: cy }] });
      for (let i = 1; i <= 8; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + 60 - i * 15, y: cy }] });
        await p.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(300);
      verifie('un doigt sur la vue fait tourner', (await p.evaluate(() => window.VIS.vue.az)) !== az0);
      verifie('la page ne défile toujours pas', await p.evaluate(() => document.documentElement.scrollTop === 0 && document.body.scrollTop === 0));
      // tirer pour rafraîchir (12-rafraichir.js) : depuis la barre du haut ou le haut de la liste, un doigt qui descend loin recharge la page ;
      // un peu : la pastille descend puis remonte ; sur la vue 3D : rien (le doigt tourne la vue)
      const tire = async (x, y0, dy, pendant) => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
        for (let i = 1; i <= 10; i++) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (dy * i) / 10 }] });
          await p.waitForTimeout(16);
        }
        const vu = await p.evaluate(() => {
          const t = document.querySelector('#tirer');
          return { op: +getComputedStyle(t).opacity, pret: t.classList.contains('pret') };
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
        const r = document.querySelector('#nom').getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      });
      const idT = await p.evaluate(() => window.VIS.etat.it.id);
      await p.evaluate(() => (window.__marque = 1));
      let vt = await tire(hb[0], hb[1], 70);
      verifie('tirer un peu la barre du haut : la pastille descend, pas de rafraîchissement, pas de clic', vt.op > 0.5 && !vt.pret && (await p.evaluate(() => window.__marque === 1)) && !(await p.locator('#liste').isVisible()), JSON.stringify(vt));
      vt = await tire(vp.width / 2, vp.height / 2 - 100, Math.min(220, vp.height / 2));
      verifie('tirer vers le bas sur la vue 3D ne rafraîchit pas', vt.op < 0.1 && (await p.evaluate(() => window.__marque === 1)), JSON.stringify(vt));
      vt = await tire(hb[0], hb[1], Math.min(200, vp.height - hb[1] - 20), true);
      verifie('tirer loin la barre du haut rafraîchit la page (même modèle)', vt.pret && (await p.evaluate(() => window.__marque === undefined)) && (await p.evaluate(() => window.VIS.etat.it.id)) === idT, JSON.stringify(vt));
      await tape('#bmod');
      await p.evaluate(() => {
        document.querySelector('#lcorps').scrollTop = 0;
        window.__marque = 1;
      });
      const lb = await p.evaluate(() => {
        const r = document.querySelector('#lcorps').getBoundingClientRect();
        return [r.left + r.width / 2, r.top + 40];
      });
      vt = await tire(lb[0], lb[1], Math.min(200, vp.height - lb[1] - 20), true);
      verifie('tirer loin la liste remontée en haut rafraîchit la page', vt.pret && (await p.evaluate(() => window.__marque === undefined)), JSON.stringify(vt));
      // depuis le 03/12 (étape 2), un rechargement rend le même écran : la liste est rouverte
      verifie('après le rafraîchissement, la liste est rouverte (le même écran)', await p.locator('#liste').isVisible());
      await tape('#lferme');
    }
    // le panneau « Plus » : s'ouvre, défile, a le lien pour envoyer un dessin
    await tape('#bplus');
    verifie('le panneau Plus s\'ouvre', await p.locator('#pfeuille').isVisible());
    const dim = await p.evaluate(() => {
      const f = document.querySelector('#pfeuille').getBoundingClientRect(),c = document.querySelector('#pcorps');
      return { h: f.height, vh: innerHeight, sh: c.scrollHeight, ch: c.clientHeight };
    });
    verifie('le panneau Plus fait 70 % de la hauteur au plus', dim.h <= dim.vh * 0.7 + 2, JSON.stringify(dim));
    const pr = await p.evaluate(() => {
      const r = document.querySelector('#pcorps').getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, r.height];
    });
    for (let i = 0; i < 4; i++) await glisse(pr[0], pr[1], 600, pr[2]);
    const stp = await p.evaluate(() => document.querySelector('#pcorps').scrollTop);
    verifie('le panneau Plus défile', dim.sh > dim.ch && stp > 0, JSON.stringify(Object.assign({ st: stp }, dim)));
    const lien = await p.evaluate(() => {
      const a = document.querySelector('#pcorps a.lien');
      return a && a.href + ' ' + a.target;
    });
    verifie('lien « Envoyer un dessin »', lien === 'https://github.com/24hpj7ngmc-sketch/Abtest/upload/main/dessin/images _blank', lien);
    verifie('« Comment ça marche »', (await p.locator('#pcorps .mode li').count()) === 3);
    await tape('#pferme');
    verifie('le panneau Plus se ferme', !(await p.locator('#plus').isVisible()));
    // la photo : le 📷 ouvre son menu (Dessiner par-dessus, Enregistrer la photo) ; sur iPhone, un nouvel onglet avec l'image ; ailleurs un téléchargement
    await tape('#bphoto');
    verifie('le 📷 ouvre son menu (Dessiner par-dessus, Enregistrer la photo)', (await p.locator('#phmenu').isVisible()) && (await p.locator('#phdessus').isVisible()) && (await p.locator('#phsave').isVisible()));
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
    verifie('le menu du 📷 se ferme', !(await p.locator('#phmenu').isVisible()));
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
  await require('./test-planche.js')(chromium, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], (nom, cond, detail) => {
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
  await require('./test-retouche.js')(chromium, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], (nom, cond, detail) => {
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
  await require('./test-outils.js')(chromium, ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], (nom, cond, detail) => {
    if (cond) ok++;
    else {
      rates++;
      console.log('RATÉ ' + nom + (detail ? ' (' + detail + ')' : ''));
    }
  });
  console.log('Outils : ' + (ok + rates - avantOutils) + ' vérifications');
  await b.close();
  console.log(ok + ' OK, ' + rates + ' ratés (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  process.exit(rates ? 1 : 0);
})();
