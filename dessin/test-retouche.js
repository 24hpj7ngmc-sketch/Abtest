// Test du mode « Retoucher » de l'Atelier (dessin/src/js/12-retouche.js) comme sur un téléphone Android : profil Pixel 7 de Playwright, en portrait puis en paysage,
// avec de vrais gestes tactiles (événements tactiles envoyés au navigateur par CDP). Appelé par dessin/test.js, qui compte les OK et les ratés.
// On y vérifie aussi que la cuisson recopiée (cuire) donne exactement les sommets de K.bake, et que fabriquer.py lit bien dessin/retouches/*.json.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { devices } = require('playwright');

// le serveur : le dossier dessin/, rien d'autre (comme GitHub Pages)
function serveur(dir) {
  const types = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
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

module.exports = async function testRetouche(chromium, args, note) {
  const dir = __dirname;
  const srv = await serveur(dir);
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const lien = /^const LIEN_DESSIN='([^']+)';/m.exec(fs.readFileSync(path.join(dir, 'src', 'js', '12-plus.js'), 'utf8'))[1].replace(/\/images$/, '/retouches');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'retouche-'));
  const captures = process.env.CAPTURES || os.tmpdir();
  const b = await chromium.launch({ args });
  let envoye = null;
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
    p.on('request', r => {
      if (!/^(http:\/\/127\.0\.0\.1:\d+\/|data:|blob:)/.test(r.url())) dehors.push(r.url());
    });
    const v = (nom, cond, detail) => note('Retoucher ' + profil + ' : ' + nom, cond, detail);
    const et = () => p.evaluate(() => window.VIS.retouche.etat());
    const centre = id => p.evaluate(i => window.VIS.retouche.centre(i), id);
    const tape = async sel => {
      await p.locator(sel).first().tap();
      await p.waitForTimeout(150);
    };
    // un doigt qui touche l'écran (pixels de la page)
    const touche = async (x, y) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await p.waitForTimeout(40);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(200);
    };
    // un doigt qui glisse de (x0, y0) à (x1, y1)
    const glisse = async (x0, y0, x1, y1) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
      for (let i = 1; i <= 10; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + ((x1 - x0) * i) / 10, y: y0 + ((y1 - y0) * i) / 10 }] });
        await p.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(250);
    };
    // (une page neuve à chaque fois : changer seulement l'adresse après # ne recharge pas la page)
    const ouvrir = async (page, hash) => {
      await p.goto('about:blank');
      await p.goto(base + page + '#' + hash);
      await p.waitForFunction(() => window.VIS && window.VIS.info);
    };
    // depuis l'étape 4, le ⋯ de la vue est dans l'éditeur : « Ouvrir » d'abord
    const entrerParPlus = async () => {
      if (!(await p.evaluate(() => document.body.classList.contains('editeur')))) await tape('#v3ouvrir');
      await tape('#bplus');
      await tape('#bretouche');
      await p.waitForTimeout(200);
    };
    const pres = (a, b, e = 2e-3) => a && b && a.every((x, i) => Math.abs(x - b[i]) <= e);

    await ouvrir('index.html', 'm=hero.roc');
    await p.evaluate(() => window.VIS.retouche.oublier());
    await entrerParPlus();
    let e = await et();
    v('« Retoucher ce modèle » ouvre le mode Retoucher', e.on && (await p.evaluate(() => document.body.classList.contains('retouche'))));
    v('ses barres remplacent celles de la visionneuse', await p.evaluate(() => getComputedStyle(document.querySelector('#edhaut')).display === 'grid' /* étape 10 : une grille (titre, puis l'interrupteur dessous) */ && getComputedStyle(document.querySelector('#ahaut')).display === 'none' && getComputedStyle(document.querySelector('#bas')).display === 'none' && getComputedStyle(document.querySelector('#p3')).display === 'none'));
    const ck = await p.evaluate(() => window.VIS.retouche.verifCuisson());
    v('la cuisson recopiée donne exactement K.bake (Roc)', ck.ok, JSON.stringify(ck));
    const vis = await p.evaluate(() => window.VIS.retouche.visibles());
    const cible = vis.find(q => q.jumelle && q.jumelle !== q.id);
    v('des pièces visibles, dont une avec sa jumelle de l’autre côté', !!cible, vis.length + ' visibles');
    if (profil === 'Pixel 7' && cible) {
      await touche(cible.x, cible.y);
      e = await et();
      v('toucher une pièce la choisit', e.sel === cible.id, e.sel + ' / ' + cible.id);
      v('le message dit quelle pièce', /Pièce \d+/.test(e.info), e.info);
      const c0 = await centre(cible.id);
      await tape('#edoutils [data-o=bouge]');
      await tape('#edoutils [data-a=y]');
      await glisse(cible.x, cible.y, cible.x, cible.y - 80);
      const c1 = await centre(cible.id);
      e = await et();
      v('Déplacer sur Y : la pièce monte, rien d’autre ne bouge', c1[1] > c0[1] + 0.05 && Math.abs(c1[0] - c0[0]) < 1e-3 && Math.abs(c1[2] - c0[2]) < 1e-3, JSON.stringify([c0, c1]));
      v('le changement est gardé (matrice, historique)', !!(e.v.pieces[cible.id] && e.v.pieces[cible.id].M) && e.hist === 1);
      await tape('#edannule');
      e = await et();
      v('Annuler remet la pièce', Object.keys(e.v.pieces).length === 0 && pres(await centre(cible.id), c0, 1e-4) && e.redo === 1);
      await tape('#edrefait');
      e = await et();
      v('Rétablir la remonte', pres(await centre(cible.id), c1, 1e-4));
      await tape('#edmiroir');
      e = await et();
      v('Miroir : la jumelle est trouvée', e.miroir && e.selM === cible.jumelle, e.selM);
      await tape('#edoutils [data-a=x]');
      await glisse(cible.x, cible.y, cible.x + 60, cible.y);
      const ca = await centre(cible.id),
        cb = await centre(cible.jumelle);
      v('Miroir : la jumelle bouge en miroir exact (X opposé)', pres(ca, [-cb[0], cb[1], cb[2]]), JSON.stringify([ca, cb]));
      await tape('#edoutils [data-o=tourne]');
      await tape('#edoutils [data-a=z]');
      const mAvant = (await et()).v.pieces[cible.id].M.join();
      await glisse(cible.x + 20, cible.y, cible.x + 100, cible.y);
      e = await et();
      v('Tourner sur Z change la pièce et sa jumelle', e.v.pieces[cible.id].M.join() !== mAvant && !!e.v.pieces[cible.jumelle]);
      await tape('#edoutils [data-o=taille]');
      await tape('#edoutils [data-a=y]');
      await glisse(cible.x + 20, cible.y, cible.x + 20, cible.y - 60);
      e = await et();
      v('Taille : glisser vers le haut agrandit', (await centre(cible.id)) && e.hist >= 4);
      const ca2 = await centre(cible.id),
        cb2 = await centre(cible.jumelle);
      v('… et la jumelle reste en miroir', pres(ca2, [-cb2[0], cb2[1], cb2[2]]), JSON.stringify([ca2, cb2]));
      await tape('#edcoul');
      v('Couleur ouvre la palette', (await et()).feuille);
      await tape('#edscorps .nuancier button');
      e = await et();
      v('une couleur de l’élément se garde comme « el:main », sur les deux pièces', e.v.pieces[cible.id].c === 'el:main' && e.v.pieces[cible.jumelle].c === 'el:main' && !e.feuille);
      // le mode Points
      await tape('#edmode [data-m=points]');
      const pts = await p.evaluate(() => window.VIS.retouche.points());
      v('mode Points : les points de la pièce sont montrés', pts.length > 3, pts.length + ' points');
      const haut = pts.sort((a, b) => b.P[1] - a.P[1])[0];
      await touche(haut.x, haut.y);
      e = await et();
      v('toucher un point le choisit', e.pts.length === 1 && e.pts[0] === haut.u, JSON.stringify(e.pts));
      await tape('#edoutils [data-o=bouge]');
      await glisse(haut.x, haut.y, haut.x, haut.y - 40);
      e = await et();
      const pa = e.v.pieces[cible.id].pts,
        pb = e.v.pieces[cible.jumelle].pts;
      v('Déplacer un point le garde (sur la pièce et sa jumelle)', !!(pa && pa[haut.u] && pb && Object.keys(pb).length === 1), JSON.stringify([pa, pb]));
      const apres = await p.evaluate(() => window.VIS.retouche.points());
      const q = apres.find(x => x.u === haut.u);
      v('… et il a bien monté', q && q.P[1] > haut.P[1] + 0.02, JSON.stringify([haut.P, q && q.P]));
      const dessine = await p.evaluate(() => {
        const c = document.querySelector('#edcv'),
          d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
        return n;
      });
      v('le calque dessine les arêtes, les points et les axes', dessine > 200, dessine + ' pixels');
      await p.screenshot({ path: path.join(captures, 'retouche-points.png') });
      await tape('#edaucun');
      v('« Aucun » vide le choix des points', (await et()).pts.length === 0);
      await tape('#edmode [data-m=objet]');
      await tape('#edcopie');
      e = await et();
      v('Copier ajoute une copie, choisie', e.v.ajouts.length === 1 && e.sel === '+0' && e.v.ajouts[0].de === cible.id && e.outil === 'bouge');
      await tape('#edforme');
      await tape('#edscorps button:has-text("Boule")');
      e = await et();
      const nAj = e.v.ajouts.length;
      v('Forme : une boule est ajoutée (et sa jumelle, miroir mis)', nAj >= 2 && e.v.ajouts.some(a => a.forme === 'boule'), nAj + ' ajouts');
      await p.screenshot({ path: path.join(captures, 'retouche-pieces.png') });
      await tape('#edsuppr');
      e = await et();
      v('Suppr. enlève la forme ajoutée', e.v.ajouts.length < nAj && !e.sel, e.v.ajouts.length + ' ajouts');
      // l'œil triangulaire, puis son verre, qui se pose dans le creux de l'œil choisi (même matrice)
      await tape('#edforme');
      await tape('#edscorps button:has-text("Œil")');
      e = await et();
      const oeil = e.v.ajouts.find(a => a.forme === 'oeil' && a.id === e.sel);
      v('Forme : un œil est ajouté, choisi', !!oeil, JSON.stringify(e.v.ajouts.map(a => a.forme)));
      await tape('#edforme');
      await tape('#edscorps button:has-text("Verre")');
      e = await et();
      const verre = e.v.ajouts.find(a => a.forme === 'verre' && a.id === e.sel);
      v('Forme : le verre se pose dans le creux de l’œil choisi', !!verre && !!oeil && verre.m.join() === ((e.v.pieces[oeil.id] || {}).M || oeil.m).join(), JSON.stringify(verre && verre.m));
      const cv = verre && (await p.evaluate(i => window.VIS.retouche.canal(i), verre.id));
      v('le verre est blanc pur, sans ombre', !!cv && cv.ch === 'g' && cv.min > 0.999, JSON.stringify(cv));
      // l'envoi à son Claude
      await tape('#edplus');
      const att = p.waitForEvent('download', { timeout: 10000 }).catch(() => null);
      await tape('#edscorps button:has-text("Envoyer")');
      const dl = await att;
      v('« Envoyer » télécharge le fichier des retouches', !!dl && dl.suggestedFilename() === 'hero.roc.json', dl && dl.suggestedFilename());
      if (dl) {
        const f = path.join(tmp, 'hero.roc.json');
        await dl.saveAs(f);
        envoye = JSON.parse(fs.readFileSync(f, 'utf8'));
        const vr = envoye.variantes && Object.values(envoye.variantes)[0];
        v('le fichier dit quel modèle, et décrit chaque pièce (avant, après)', envoye.cle === 'hero.roc' && vr && vr.empreinte && vr.detail && vr.detail[cible.id] && vr.detail[cible.id].avant && vr.detail[cible.id].apres, JSON.stringify(vr && vr.detail && vr.detail[cible.id]));
      }
      v('puis le lien de la page d’envoi de GitHub (dessin/retouches)', (await p.getAttribute('#edlien', 'href')) === lien);
      await tape('#edsferme');
      await tape('#edfini');
      // étape 4 : Fini ramène dans l'éditeur, « ‹ Terminé » à la page 3D
      v('Fini ramène à l’éditeur', !(await et()).on && (await p.evaluate(() => document.body.classList.contains('editeur'))));
      await tape('#v3termine');
      await p.waitForTimeout(250);
      v('« ‹ Terminé » ramène à la page 3D', await p.evaluate(() => getComputedStyle(document.querySelector('#ahaut')).display !== 'none' && getComputedStyle(document.querySelector('#p3')).display !== 'none'));
      let info = await p.evaluate(() => window.VIS.info);
      v('le modèle est montré retouché (l’icône « Retouché » devant le nom)', info.retouche === 'local' && (await p.locator('#v3ori [data-retouche]').count()) === 1, info.retouche);
      await p.reload();
      await p.waitForFunction(() => window.VIS && window.VIS.info);
      info = await p.evaluate(() => window.VIS.info);
      v('les retouches restent sur le téléphone (après rechargement)', info.retouche === 'local');
      // les retouches du dépôt (dessin/retouches/*.json) : montrées à tous ; plus appliquées si le modèle a changé
      if (envoye) {
        const r = await p.evaluate(d => {
          window.VIS.retouche.oublier();
          window.VIS.retouche.depot({ [d.cle]: { cle: d.cle, variantes: d.variantes } });
          window.VIS.afficher('hero.roc', { recentrer: false });
          const a = window.VIS.info.retouche;
          const vieux = JSON.parse(JSON.stringify(d.variantes));
          for (const k in vieux) vieux[k].empreinte = '00000000';
          window.VIS.retouche.depot({ [d.cle]: { cle: d.cle, variantes: vieux } });
          window.VIS.afficher('hero.roc', { recentrer: false });
          return [a, window.VIS.info.retouche, document.querySelectorAll('#v3ori [data-retouche]').length];
        }, envoye);
        v('celles du dépôt se voient dans l’Atelier', r[0] === 'depot', r[0]);
        v('si le modèle a changé, elles ne s’appliquent plus', r[1] === 'ancien' && r[2] === 0, r.join(' | '));
        await p.evaluate(() => window.VIS.retouche.depot({}));
      }
      // un bâtiment : une retouche vise un niveau
      await ouvrir('index.html', 'm=vil.taverne&lvl=3');
      await p.evaluate(() => window.VIS.retouche.entrer());
      const ckt = await p.evaluate(() => window.VIS.retouche.verifCuisson());
      v('la cuisson recopiée donne exactement K.bake (Taverne niveau 3)', ckt.ok, JSON.stringify(ckt));
      const vt = (await p.evaluate(() => window.VIS.retouche.visibles(40)))[0];
      if (vt) {
        await touche(vt.x, vt.y);
        await tape('#edoutils [data-o=bouge]');
        const t0 = await centre(vt.id);
        await glisse(vt.x, vt.y, vt.x + 50, vt.y - 30);
        const t1 = await centre(vt.id);
        v('Taverne : déplacer une pièce', (await et()).sel === vt.id && !pres(t0, t1, 1e-3), JSON.stringify([t0, t1]));
      } else v('Taverne : une pièce visible', false);
      await tape('#edfini');
      const nv = await p.evaluate(() => {
        const a = window.VIS.info.retouche;
        window.VIS.afficher('vil.taverne', { lvl: 4 });
        return [a, window.VIS.info.retouche, Object.keys((window.VIS.retouche.local()['vil.taverne'] || {}).variantes || {})];
      });
      v('la retouche du niveau 3 ne touche pas le niveau 4', nv[0] === 'local' && !nv[1] && nv[2].join() === 'lvl=3', JSON.stringify(nv));
      // les deux autres jeux : la cuisson recopiée sur leur premier modèle
      for (const page of ['toit.html', 'ile.html']) {
        await p.goto(base + page);
        await p.waitForFunction(() => window.VIS && window.VIS.info);
        const r = await p.evaluate(() => {
          const ok = window.VIS.retouche.entrer();
          const c = window.VIS.retouche.verifCuisson();
          window.VIS.retouche.sortir();
          return [ok, c, window.VIS.etat.it.id];
        });
        v('la cuisson recopiée donne exactement K.bake (' + page + ', ' + r[2] + ')', r[0] && r[1].ok, JSON.stringify(r[1]));
      }
    }
    if (profil === 'Pixel 7 landscape' && cible) {
      v('en paysage, les outils tiennent sur une seule ligne', await p.evaluate(() => {
        const a = document.querySelector('#edoutils').getBoundingClientRect(),
          b = document.querySelector('#edactions').getBoundingClientRect();
        return Math.abs(a.top - b.top) < 2 && b.right <= innerWidth + 1;
      }));
      await touche(cible.x, cible.y);
      await tape('#edoutils [data-o=bouge]');
      const c0 = await centre(cible.id);
      await glisse(cible.x, cible.y, cible.x + 40, cible.y - 40);
      const c1 = await centre(cible.id);
      v('en paysage : choisir et déplacer une pièce', (await et()).sel === cible.id && !pres(c0, c1, 1e-3));
      await p.screenshot({ path: path.join(captures, 'retouche-paysage.png') });
      await tape('#edfini');
      v('en paysage : Fini, modèle retouché', (await p.evaluate(() => window.VIS.info.retouche)) === 'local');
    }
    v('aucune erreur de page', errs.length === 0, errs.join(' | '));
    v('rien chargé sur internet', dehors.length === 0, dehors.join(' '));
    await ctx.close();
  }
  await b.close();
  srv.close();
  // fabriquer.py : lit dessin/retouches/*.json (regroupés par modèle) et saute un fichier illisible sans casser la publication
  if (envoye) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'retouches-depot-'));
    fs.mkdirSync(path.join(d, 'retouches'));
    fs.writeFileSync(path.join(d, 'retouches', 'hero.roc.json'), JSON.stringify(envoye));
    fs.writeFileSync(path.join(d, 'retouches', 'casse.json'), '{ pas du json');
    let out = '';
    try {
      out = execFileSync('python3', ['-c', 'import sys,json;sys.path.insert(0,sys.argv[1]);import fabriquer;fabriquer.ICI=sys.argv[2];print(json.dumps(fabriquer.retouches()))', dir, d], { encoding: 'utf8' });
    } catch (err) {
      out = String(err.stdout || err.message);
    }
    const lignes = out.trim().split('\n'),
      r = JSON.parse(lignes[lignes.length - 1] || '{}');
    note('Retoucher : fabriquer.py lit dessin/retouches/*.json', !!(r['hero.roc'] && Object.keys(r['hero.roc'].variantes).length), out.slice(0, 200));
    note('Retoucher : fabriquer.py saute un fichier illisible', /casse\.json/.test(out) && Object.keys(r).length === 1, out.slice(0, 200));
  } else note('Retoucher : un fichier envoyé pour tester fabriquer.py', false);
};
