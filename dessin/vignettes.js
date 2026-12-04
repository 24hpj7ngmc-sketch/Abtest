#!/usr/bin/env node
// Les vignettes prêtes d'avance (demandées par le dessinateur le 02/12 : « précharge tous les modèles ») : une petite image de chaque modèle
// des trois pages, faite ici une fois pour toutes, pour que la liste et l'accueil les montrent tout de suite sur son téléphone.
// Pour chaque modèle (réglages de départ, angle de départ, au plus près, sans le repère ni l'animation) : dessin/vignettes/<index|toit|ile>/<clé>.jpg (320 × 240) ;
// et la liste dessin/vignettes/liste.json : { "page|clé": { t: triangles, e: empreinte du modèle, ms: temps de fabrication, q: date } }.
// Seuls les modèles nouveaux ou changés (empreinte différente) sont refaits ; « --tout » les refait tous. Les vignettes des modèles qui
// n'existent plus sont enlevées. fabriquer.py met ensuite cette liste dans les pages (11-ranger.js s'en sert).
// À lancer quand un modèle change (le sien ou ceux du jeu), avant de publier :
//   export NODE_PATH=/opt/node-tools/node_modules ; python3 dessin/fabriquer.py ; node dessin/vignettes.js ; python3 dessin/fabriquer.py
// « --versions » (étape 7 de l'Atelier pro, 03/12) : à la place, l'image de la première version de chaque modèle de dessin/modeles/ (la plus
// ancienne que « Comparer » connaît : l'historique git que fabriquer.py met dans la page), pas tout l'historique :
// dessin/vignettes/versions/<index|toit|ile>/<clé>.jpg et dessin/vignettes/versions/liste.json : { "page|clé": { n: nombre de versions (avec
// celle d'aujourd'hui), d: date de la première, d0: date où le modèle apparaît dans l'historique, e: empreinte de son image, q: date } } ;
// un modèle à une seule version : { n: 1, d0 }, sans image.
// C'est la case PENDANT des « Dernières avancées » de l'accueil (src/js/12-avancees.js). À lancer quand un modèle de dessin/modeles/ change :
//   python3 dessin/fabriquer.py ; node dessin/vignettes.js --versions ; python3 dessin/fabriquer.py
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const PAGES = ['index.html', 'toit.html', 'ile.html'];
const DOSSIER = path.join(__dirname, 'vignettes');
const LISTE = path.join(DOSSIER, 'liste.json');
// le nom de fichier d'une clé (le même calcul que fichierVig dans 11-ranger.js)
const fichier = id => id.replace(/[^A-Za-z0-9._-]/g, '_') + '.jpg';
const tout = process.argv.includes('--tout');
const versions = process.argv.includes('--versions');
const DOSSIER_V = path.join(DOSSIER, 'versions');
const LISTE_V = path.join(DOSSIER_V, 'liste.json');
// une page prête pour les photos : pas d'accueil ni d'aide, et rien autour de la 3D
async function ouvrirPage(b, f) {
  const p = await b.newPage({ viewport: { width: 640, height: 480 } });
  // pas d'accueil ni d'aide, et rien autour de la 3D : la vue fait juste 4 × 3 ; le fond Studio (03/12 : fond et sol #2c3139, sans
  // horizon, comme le fond de départ de l'Atelier). Depuis l'étape 3 de l'Atelier pro (03/12), la page 3D a l'en-tête de l'accueil
  // (#ahaut), des boutons sur la vue (#v3), une poignée (#v3poignee) et la liste dessous (#p3) ; depuis l'étape 4, le haut et les outils de
  // l'éditeur (#v3ed, #v3outils) : tout est caché, la vue prend toute la page.
  await p.addInitScript(() => {
    try {
      sessionStorage.setItem('atelier.accueil', 'vu');
      localStorage.setItem('atelier.aide', '1');
      localStorage.setItem('atelier.fond', 'studio');
      // étape 4 (03/12) : la vitrine de la page 3D ne tourne pas toute seule pendant les photos
      localStorage.setItem('atelier.vitrine', 'fixe');
    } catch (_) {}
  });
  await p.goto('file://' + path.join(__dirname, f));
  await p.waitForFunction(() => window.VIS && window.VIS.tous && window.VIS.info !== undefined);
  await p.addStyleTag({
    content: '#ahaut,#v3,#v3ed,#v3outils,#v3poignee,#p3,#bas,#rail,#rpop,#aide,#etiqs,#msg,#accueil,#liste{display:none!important}' +
      '#app{grid-template-rows:minmax(0,1fr)!important;grid-template-columns:minmax(0,1fr)!important}#scene{grid-row:1!important;grid-column:1!important}'
  });
  await p.setViewportSize({ width: 640, height: 481 });
  await p.setViewportSize({ width: 640, height: 480 });
  return p;
}
// montrer un modèle comme pour sa vignette (réglages de départ, sans le repère, au plus près) : { t, e, ms } ou { err }
const montrer = (p, id) =>
  p.evaluate(id => {
    const V = window.VIS;
    V.etat.anim = false;
    V.etat.t = 0;
    const t = performance.now();
    try {
      V.afficher(id, { recentrer: true, nohash: true });
    } catch (e) {
      return { err: String(e.message) };
    }
    const ms = performance.now() - t;
    if (!V.info || V.info.erreur) return { err: V.info ? V.info.erreur : 'pas affiché' };
    // sans le repère de 1,70 m (le modèle prend toute la place), au plus près
    V.etat.ref = false;
    V.afficher(id, { recentrer: true, nohash: true });
    V.poser(0);
    V.serrer(0.92);
    return { t: V.info.tris, e: V.empreinte(), ms: Math.round(ms) };
  }, id);
// la photo de la vue, réduite à 320 × 240 (JPEG)
const photo = p =>
  p.evaluate(() => {
    const src = document.querySelector('#cv'),
      img = window.VIS.photo(),
      c = document.createElement('canvas');
    c.width = 320;
    c.height = 240;
    return new Promise(ok => {
      const im = new Image();
      im.onload = () => {
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(im, 0, 0, src.width, src.height, 0, 0, 320, 240);
        ok(c.toDataURL('image/jpeg', 0.8));
      };
      im.src = img;
    });
  });
// --versions : la première version de chaque modèle de dessin/modeles/, page par page
async function faireVersions(b) {
  let ancien = {};
  try {
    ancien = JSON.parse(fs.readFileSync(LISTE_V, 'utf8'));
  } catch (_) {}
  const liste = {},
    ratees = [];
  let faites = 0,
    gardees = 0;
  for (const f of PAGES) {
    const dos = path.join(DOSSIER_V, f.replace('.html', ''));
    fs.mkdirSync(dos, { recursive: true });
    const p = await ouvrirPage(b, f);
    const prem = await p.evaluate(() => window.VIS.avancees.premieres());
    const vus = new Set();
    for (const k of Object.keys(prem).sort()) {
      const r = f + '|' + k,
        v = prem[k];
      if (!v.d) {
        liste[r] = { n: v.n, d0: v.d0 };
        continue;
      }
      await p.evaluate(k => window.VIS.avancees.montrer(k), k);
      const res = await montrer(p, k);
      if (res.err) {
        await p.evaluate(k => window.VIS.avancees.remettre(k), k);
        // une version qui ne s'affiche pas : la case PENDANT dira « 1 seule version »
        ratees.push(r + ' : ' + res.err);
        liste[r] = { n: v.n, d0: v.d0 };
        continue;
      }
      const a = ancien[r],
        chemin = path.join(dos, fichier(k));
      vus.add(fichier(k));
      if (a && a.e === res.e && a.d === v.d && fs.existsSync(chemin)) gardees++;
      else {
        const d = await photo(p);
        fs.writeFileSync(chemin, Buffer.from(d.split(',')[1], 'base64'));
        faites++;
      }
      await p.evaluate(k => window.VIS.avancees.remettre(k), k);
      liste[r] = { n: v.n, d: v.d, d0: v.d0, e: res.e, q: a && a.e === res.e && a.q ? a.q : Math.round(Date.now() / 1000) };
    }
    for (const x of fs.readdirSync(dos)) if (x.endsWith('.jpg') && !vus.has(x)) fs.unlinkSync(path.join(dos, x));
    await p.close();
  }
  const cles = Object.keys(liste).sort();
  fs.writeFileSync(LISTE_V, '{\n' + cles.map(k => JSON.stringify(k) + ': ' + JSON.stringify(liste[k])).join(',\n') + '\n}\n');
  console.log('premières versions : ' + faites + ' faites, ' + gardees + ' déjà à jour, ' + cles.length + ' modèles');
  if (ratees.length) console.log('sans image (la version ne s’affiche pas) : ' + ratees.join(' · '));
}

(async () => {
  const t0 = Date.now();
  let ancien = {};
  try {
    ancien = JSON.parse(fs.readFileSync(LISTE, 'utf8'));
  } catch (_) {}
  const liste = {};
  let faites = 0,
    gardees = 0,
    ratees = [];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  if (versions) {
    await faireVersions(b);
    await b.close();
    return;
  }
  for (const f of PAGES) {
    const dos = path.join(DOSSIER, f.replace('.html', ''));
    fs.mkdirSync(dos, { recursive: true });
    const p = await ouvrirPage(b, f);
    const ids = await p.evaluate(() => window.VIS.tous.map(i => i.id));
    const vus = new Set();
    for (const id of ids) {
      const r = f + '|' + id;
      vus.add(fichier(id));
      const res = await montrer(p, id);
      if (res.err) {
        ratees.push(r + ' : ' + res.err);
        continue;
      }
      const a = ancien[r],
        chemin = path.join(dos, fichier(id));
      if (!tout && a && a.e === res.e && fs.existsSync(chemin)) {
        liste[r] = Object.assign({}, a, { ms: a.ms || res.ms });
        gardees++;
        continue;
      }
      const d = await photo(p);
      fs.writeFileSync(chemin, Buffer.from(d.split(',')[1], 'base64'));
      liste[r] = { t: res.t, e: res.e, ms: res.ms, q: Math.round(Date.now() / 1000) };
      faites++;
    }
    // les vignettes des modèles qui ne sont plus sur la page
    for (const x of fs.readdirSync(dos)) if (x.endsWith('.jpg') && !vus.has(x)) fs.unlinkSync(path.join(dos, x));
    await p.close();
  }
  await b.close();
  // une ligne par modèle, dans l'ordre : le fichier change peu d'une fois sur l'autre
  const cles = Object.keys(liste).sort();
  fs.writeFileSync(LISTE, '{\n' + cles.map(k => JSON.stringify(k) + ': ' + JSON.stringify(liste[k])).join(',\n') + '\n}\n');
  console.log('vignettes : ' + faites + ' faites, ' + gardees + ' déjà à jour, ' + cles.length + ' en tout (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  if (ratees.length) console.log('sans vignette (le modèle ne s’affiche pas) : ' + ratees.join(' · '));
})();
