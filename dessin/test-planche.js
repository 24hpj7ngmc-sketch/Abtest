// Test de Planche (dessin/planche.html) comme sur un téléphone Android : profil Pixel 7 de Playwright, en portrait puis en paysage,
// avec de vrais gestes tactiles (événements tactiles envoyés au navigateur par CDP). Appelé par dessin/test.js, qui compte les OK et les ratés.
// Les pages sont servies par un petit serveur local (comme GitHub Pages) : IndexedDB, téléchargements et retour à l'Atelier s'y comportent comme en ligne.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { devices } = require('playwright');

// le serveur : le dossier dessin/, rien d'autre
function serveur(dir) {
  const types = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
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

module.exports = async function testPlanche(chromium, args, note) {
  const dir = __dirname;
  const srv = await serveur(dir);
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const lien = /^const LIEN_DESSIN='([^']+)';/m.exec(fs.readFileSync(path.join(dir, 'src', 'js', '12-plus.js'), 'utf8'))[1];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'planche-'));
  const b = await chromium.launch({ args });
  for (const profil of ['Pixel 7', 'Pixel 7 landscape']) {
    const ctx = await b.newContext(Object.assign({}, devices[profil], { acceptDownloads: true }));
    // la page d'accueil (13-accueil.js) est vérifiée par test-outils.js : ici, on va droit à la 3D
    await ctx.addInitScript(() => {
      try {
        sessionStorage.setItem('atelier.accueil', 'vu');
        // la vitrine de la page 3D ne tourne pas toute seule pendant les tests (étape 4)
        localStorage.setItem('atelier.vitrine', 'fixe');
      } catch (_) {}
    });
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const errs = [],
      dehors = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => {
      if (m.type() === 'error') errs.push(m.text());
    });
    // Planche et l'Atelier ne doivent rien charger sur internet
    p.on('request', r => {
      if (!/^(http:\/\/127\.0\.0\.1:\d+\/|data:|blob:)/.test(r.url())) dehors.push(r.url());
    });
    const v = (nom, cond, detail) => note('Planche ' + profil + ' : ' + nom, cond, detail);
    const etat = () => p.evaluate(() => window.PLANCHE.etat());
    const attendre = (fn, arg) => p.waitForFunction(fn, arg, { timeout: 15000 }).then(() => true, () => false);
    const tape = async sel => {
      await p.locator(sel).first().tap();
      await p.waitForTimeout(250);
    };
    // un doigt qui trace, de (x0, y0) à (x1, y1), en coordonnées de la feuille à l'écran (fractions de la zone de dessin)
    const trace = async (x0, y0, x1, y1) => {
      const r = await p.evaluate(() => {
        const b = document.querySelector('#stage').getBoundingClientRect();
        return [b.left, b.top, b.width, b.height];
      });
      const pt = (fx, fy) => ({ x: r[0] + r[2] * fx, y: r[1] + r[3] * fy });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(x0, y0)] });
      for (let i = 1; i <= 14; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(x0 + ((x1 - x0) * i) / 14, y0 + ((y1 - y0) * i) / 14)] });
        await p.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(250);
    };
    // une tape à deux doigts (annuler)
    const deuxDoigts = async () => {
      const r = await p.evaluate(() => {
        const b = document.querySelector('#stage').getBoundingClientRect();
        return [b.left + b.width / 2, b.top + b.height / 2];
      });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0] - 40, y: r[1] }, { x: r[0] + 40, y: r[1] }] });
      await p.waitForTimeout(80);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(300);
    };
    // un téléchargement : ce que l'on touche doit donner un vrai fichier (lien <a download>), on rend son nom et ses octets
    const telecharge = async sel => {
      const [d] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(() => null), p.locator(sel).first().tap()]);
      if (!d) return { nom: '', octets: Buffer.alloc(0) };
      const f = path.join(tmp, profil.replace(/ /g, '-') + '-' + d.suggestedFilename());
      await d.saveAs(f);
      await p.waitForTimeout(250);
      return { nom: d.suggestedFilename(), octets: fs.readFileSync(f), fichier: f };
    };
    // une image PNG : largeur, hauteur, pixels transparents et pixels dessinés (décodée dans la page)
    const lirePng = o =>
      p.evaluate(async b64 => {
        const bl = await (await fetch('data:image/png;base64,' + b64)).blob(),
          bm = await createImageBitmap(bl),
          c = document.createElement('canvas');
        c.width = bm.width;
        c.height = bm.height;
        const g = c.getContext('2d');
        g.drawImage(bm, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        let vides = 0,
          pleins = 0;
        for (let i = 3; i < d.length; i += 4) d[i] ? pleins++ : vides++;
        return { w: bm.width, h: bm.height, vides, pleins };
      }, o.octets.toString('base64'));
    const menu = async k => {
      await tape('#bMore');
      await tape('.pop button[data-k="' + k + '"]');
    };
    // (ménage du 09/12) le panneau s'ouvre et se ferme en glissant : on attend qu'il soit posé avant de le lire (sur une machine chargée, on le lisait encore ouvert pendant qu'il se fermait)
    const panneau = async ouvert => {
      for (let i = 0; i < 3; i++) {
        await p.waitForTimeout(400);
        if ((await p.locator('#panel').isVisible()) === ouvert) return;
        await tape('#bPanel');
        await p.locator('#panel').waitFor({ state: ouvert ? 'visible' : 'hidden', timeout: 5000 }).catch(() => {});
      }
    };

    // 1. l'Atelier : le segment « 2D » de l'en-tête (le même que celui de l'accueil depuis l'étape 3 du 03/12) ouvre Planche
    await p.goto(base + 'index.html');
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    if (!(await p.locator('#accueil').isVisible())) await tape('#aaccueil');
    await tape('#abiblio');
    const bd = await p.locator('#abib2d').boundingBox();
    v('tuile « Dessins 2D » de l’accueil', bd && bd.height >= 43.5 && bd.width >= 44, JSON.stringify(bd));
    await tape('#abiblio');
    await tape('#abib2d');
    const ouvert = await attendre(() => window.PLANCHE && window.PLANCHE.pret);
    v('« Dessiner » ouvre Planche', ouvert && /\/planche\.html\?de=index\.html$/.test(p.url()), p.url());
    if (!ouvert) {
      await ctx.close();
      continue;
    }
    // 2. la page 2D (étape 9 du 04/12 : faite comme la page 3D) : les dessins restent sur le téléphone, stockage persistant demandé,
    // l'en-tête de l'Atelier avec « 2D » allumé
    v('le texte dit que les dessins restent sur le téléphone', /restent sur ce téléphone tant que tu ne les envoies pas/.test(await p.locator('#v2stock').innerText()));
    v('stockage persistant demandé (navigator.storage.persist)', (await etat()).persistDemande === true);
    v('l’en-tête de l’Atelier, Bibliothèque allumé', (await p.locator('#abiblio').getAttribute('aria-current')) === 'page' && (await p.locator('#astudio').isVisible()) && (await p.locator('#aaccueil').isVisible()));
    v('Planche ne défile pas sur le côté', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    // 3. un nouveau dessin : « ＋ Nouveau dessin », un nom « dossier · posture », puis « Toile blanche »
    await tape('#p3nouv');
    await p.locator('#mmnom').fill('Roc · Attaque');
    await tape('#mmntoile');
    v('nouveau dessin ouvert', await attendre(() => window.PLANCHE.etat().vue === 'editeur' && !window.PLANCHE.etat().nonEnregistre));
    // 4. tracer au doigt, annuler en tapant à deux doigts
    await trace(0.3, 0.4, 0.7, 0.55);
    let e = await etat();
    v('un doigt trace un trait', e.dessin.calques[0].remplis > 0 && e.annulables === 1, JSON.stringify(e.dessin.calques));
    await deuxDoigts();
    e = await etat();
    v('une tape à deux doigts annule le trait', e.dessin.calques[0].remplis === 0 && e.annulables === 0, JSON.stringify([e.annulables, e.dessin.calques]));
    await trace(0.3, 0.35, 0.6, 0.6);
    // 5. les calques : en ajouter un, dessiner dessus, masquer et réafficher le premier
    await panneau(true);
    await tape('.tabs button[data-tab="calques"]');
    await tape('[data-lt="add"]');
    e = await etat();
    v('nouveau calque (actif, au-dessus)', e.dessin.calques.length === 2 && e.dessin.calques[1].actif);
    await panneau(false);
    await trace(0.45, 0.3, 0.55, 0.7);
    await panneau(true);
    await tape('.ly >> nth=1 >> [data-a="vis"]');
    const masque = (await etat()).dessin.calques[0].visible === false;
    await tape('.ly >> nth=1 >> [data-a="vis"]');
    e = await etat();
    v('calques : dessiner sur le 2e, masquer puis réafficher le 1er', masque && e.dessin.calques[0].visible && e.dessin.calques[1].remplis > 0 && e.dessin.calques[0].remplis > 0, JSON.stringify(e.dessin.calques));
    await panneau(false);
    // 6. enregistrer sur le téléphone, puis recharger la page : Planche rouvre le même dessin (étape 2 du 03/12), sans passer par la galerie
    await tape('#bSave');
    v('enregistrer', await attendre(() => !window.PLANCHE.etat().nonEnregistre));
    const avant = (await etat()).dessin.calques.map(c => c.remplis);
    const id0 = (await etat()).dessin.id;
    await p.reload();
    await attendre(() => window.PLANCHE && window.PLANCHE.pret && window.PLANCHE.etat().dessins === 1);
    await attendre(() => window.PLANCHE.etat().vue === 'editeur' && window.PLANCHE.etat().dessin && window.PLANCHE.etat().dessin.calques.length === 2);
    e = await etat();
    v('rechargement : le même dessin se rouvre, calque par calque', e.dessin && e.dessin.id === id0 && JSON.stringify(e.dessin.calques.map(c => c.remplis)) === JSON.stringify(avant), JSON.stringify([avant, e.dessin && e.dessin.calques]));
    // 7. exporter : PNG, JPEG et ZIP des calques, par de vrais téléchargements (pas d'aperçu « appui long »)
    await menu('export');
    let f = await telecharge('.modal .mfoot .primary');
    v('export PNG téléchargé (roc_attaque.png)', f.nom === 'roc_attaque.png' && f.octets.slice(1, 4).toString() === 'PNG', f.nom);
    v('pas d’aperçu « appui long »', (await p.locator('.prev-img').count()) === 0);
    await menu('export');
    await tape('[data-seg="xf"] button[data-v="jpg"]');
    f = await telecharge('.modal .mfoot .primary');
    v('export JPEG téléchargé', f.nom === 'roc_attaque.jpg' && f.octets[0] === 0xff && f.octets[1] === 0xd8, f.nom);
    await menu('export');
    await tape('[data-seg="xw"] button[data-v="layers"]');
    f = await telecharge('.modal .mfoot .primary');
    let zip = '';
    try {
      zip = execFileSync('python3', ['-I', '-c', 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(" ".join(z.namelist()))', f.fichier || '']).toString().trim();
    } catch (_) {}
    v('export ZIP des calques (2 PNG, ZIP valide)', f.nom === 'roc_attaque_calques.zip' && zip.split(' ').length === 2 && /\.png .*\.png$/.test(zip), f.nom + ' : ' + zip);
    // 8. « Envoyer à Frédéric » : PNG transparent recadré, rangé dans heros/, puis le lien de la page d'envoi de GitHub
    await menu('send');
    v('envoi : dossier « Héros » proposé pour Roc', (await p.locator('[data-seg="edos"] button.on').getAttribute('data-v')) === 'heros');
    f = await telecharge('.modal .mfoot .primary');
    let img = f.octets.length ? await lirePng(f) : {};
    v('envoi : roc_attaque.png, transparent, recadré au plus près', f.nom === 'roc_attaque.png' && img.w < 2048 && img.h < 2048 && img.vides > 0 && img.pleins > 0, f.nom + ' ' + JSON.stringify(img));
    const le = await p.evaluate(() => {
      const a = document.querySelector('#lienEnvoi');
      return a && [a.href, a.target];
    });
    v('envoi : lien vers la page d’envoi, dossier heros', le && le[0] === lien + '/heros' && le[1] === '_blank', JSON.stringify(le));
    e = await etat();
    v('envoi : le dessin passe « À valider », enregistré', e.dessin.statut === 'avalider' && !e.nonEnregistre);
    await tape('.modal .mfoot .primary');
    // 9. « ‹ Terminé » : retour à la page 2D, puis le segment « 3D » ramène à l'Atelier
    await tape('#bBack');
    v('page 2D : le dessin est « À valider »', await attendre(() => [...document.querySelectorAll('.acst .apill')].some(x => /valider/i.test(x.textContent))));
    await tape('#aaccueil');
    await tape('#abiblio');
    await tape('#abib3d');
    v('retour à l’Atelier', await attendre(() => window.VIS && window.VIS.info) && /\/index\.html(#.*)?$/.test(p.url()), p.url());
    // 10. le 📷 de l'Atelier : enregistrer la photo, ou « Dessiner par-dessus » (depuis l'étape 4, Photo est dans l'éditeur : « Ouvrir »)
    if (!(await p.evaluate(() => document.body.classList.contains('editeur')))) await tape('#v3ouvrir', 400);
    v('« Ouvrir » : l’éditeur, avec Photo', await p.locator('#bphoto').isVisible());
    await tape('#bphoto');
    v('le 📷 ouvre son menu', await p.locator('#phmenu').isVisible());
    f = await telecharge('#phsave');
    v('📷 : « Enregistrer la photo » télécharge un PNG', /\.png$/.test(f.nom) && f.octets.slice(1, 4).toString() === 'PNG', f.nom);
    await tape('#bphoto');
    await tape('#phdessus');
    const pd = await attendre(() => window.PLANCHE && window.PLANCHE.pret && window.PLANCHE.etat().transforme);
    e = pd ? await etat() : {};
    const cq = e.dessin ? e.dessin.calques : [];
    v('« Dessiner par-dessus » : Planche s’ouvre en mode Transformer', pd && e.outil === 'transform' && !/calque/.test(p.url()), p.url() + ' ' + e.outil);
    v('« Dessiner par-dessus » : la capture est un calque de référence actif', cq.length === 2 && cq[0].ref && cq[0].actif && /^Par-dessus : /.test(e.dessin.titre), JSON.stringify(cq));
    await tape('#cbar [data-cb="tok"]');
    e = await etat();
    v('après « Valider » : la capture est posée, on dessine sur « Calque 1 »', e.outil === 'brush' && !e.transforme && e.dessin.calques[0].remplis > 0 && e.dessin.calques[1].actif, JSON.stringify(e.dessin.calques));
    await trace(0.4, 0.45, 0.6, 0.5);
    e = await etat();
    v('le trait va sur « Calque 1 »', e.dessin.calques[1].remplis > 0);
    await menu('send');
    f = await telecharge('.modal .mfoot .primary');
    img = f.octets.length ? await lirePng(f) : {};
    v('envoi par-dessus : sans la capture (seulement le trait), nommé modèle_par-dessus.png ou bâtiment_niveauN.png', /^[a-z0-9-]+_(par-dessus|niveau[1-6]|6-niveaux)\.png$/.test(f.nom) && img.w > 0 && img.w < e.dessin.W * 0.8 && img.h < e.dessin.H * 0.5, f.nom + ' ' + JSON.stringify([img, e.dessin.W, e.dessin.H]));
    await tape('.modal .mfoot .primary');
    await p.screenshot({ path: path.join(process.env.CAPTURES || '/tmp', 'planche-' + profil.replace(/ /g, '-') + '.png') });
    v('aucune erreur de page', errs.length === 0, errs.join(' | '));
    v('rien n’est chargé sur internet', dehors.length === 0, dehors.join(' '));
    await ctx.close();
  }
  await b.close();
  srv.close();
  fs.rmSync(tmp, { recursive: true, force: true });
};
