#!/usr/bin/env node
// Test de la visionneuse : charge chaque page, affiche chaque modèle de la liste (bâtiments : niveaux 1 et 6 et les six côte à côte ;
// héros : deux éléments, nus et armés ; armes et créatures élémentaires : deux éléments ; choix supplémentaires : toutes les combinaisons),
// vérifie qu'il n'y a aucune erreur de page ni de shader, et finit par « N OK, M ratés ».
//   export NODE_PATH=/opt/npm-tools/node_modules ; python3 dessin/fabriquer.py ; node dessin/test.js
const { chromium } = require('playwright');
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
      base.push({ lvl: 1, sel: s }, { lvl: 6, sel: s });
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
    console.log(f + ' : ' + tous.length + ' entrées, ' + nPage + ' OK, ' + rPage + ' ratés');
    if (errs.length) console.log('ERREURS de ' + f + ' :\n' + [...new Set(errs)].join('\n'));
    await p.close();
  }
  await b.close();
  console.log(ok + ' OK, ' + rates + ' ratés (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  process.exit(rates ? 1 : 0);
})();
