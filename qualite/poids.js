// Le poids du jeu, version par version : ce que le téléphone télécharge et ce qu'il dessine à chaque image.
//   node qualite/poids.js          mesure et compare à la dernière ligne de qualite/poids.csv (n'écrit rien)
//   node qualite/poids.js note     pareil, puis ajoute la ligne dans qualite/poids.csv (le master qualité, une fois par version)
// Mesure : index.html (octets, et compressé comme GitHub Pages l'envoie), les deux jeux collés, la page de l'Atelier ;
// puis la page de test 3D de l'île (atelier/construit/test3d.html, moteur d'aperçu, île neuve, dragon compris, écran 844 × 390) :
// triangles et dessins par image depuis la vue de départ (ombres comprises, médiane de 9 images), triangles de toute la scène,
// mémoire JS (après un ramasse-miettes), temps de chargement (il varie d'une mesure à l'autre : pas d'alerte dessus). « ⚠ » quand un chiffre grossit de plus de 10 % depuis la dernière ligne.
// Ce ne sont pas les chiffres d'un iPhone (moteur d'aperçu, processeur du serveur) : ils servent à comparer deux versions entre elles.
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs'),
  path = require('path'),
  zlib = require('zlib');
const R = path.join(__dirname, '..'),
  CSV = path.join(__dirname, 'poids.csv');
const ko = f => Math.round(fs.statSync(path.join(R, f)).size / 1024);
const gz = f => Math.round(zlib.gzipSync(fs.readFileSync(path.join(R, f)), { level: 9 }).length / 1024);
const COL = ['date', 'version', 'commit', 'index_ko', 'index_gzip_ko', 'dt_ko', 'ile5_ko', 'atelier_ko', 'chargement_ms', 'triangles_image', 'dessins_image', 'triangles_scene', 'memoire_mo'];
const NOMS = {
  index_ko: 'index.html',
  index_gzip_ko: 'téléchargé (gzip)',
  dt_ko: 'Dernier Toit collé',
  ile5_ko: "L'Île des Cinq collée",
  atelier_ko: "page de l'Atelier",
  chargement_ms: 'chargement',
  triangles_image: 'triangles par image',
  dessins_image: 'dessins par image',
  triangles_scene: 'triangles de la scène',
  memoire_mo: 'mémoire JS'
};
const UNITE = { chargement_ms: ' ms', memoire_mo: ' Mo' };
const SUIVIS = ['index_ko', 'index_gzip_ko', 'dt_ko', 'ile5_ko', 'atelier_ko', 'triangles_image', 'dessins_image', 'triangles_scene', 'memoire_mo'];

(async () => {
  execSync('./mktest.sh', { cwd: path.join(R, 'atelier'), stdio: 'ignore' });
  const v = {
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    version: 'V' + fs.readFileSync(path.join(R, 'atelier/VERSION'), 'utf8').trim(),
    commit: execSync('git rev-parse --short HEAD', { cwd: R }).toString().trim(),
    index_ko: ko('index.html'),
    index_gzip_ko: gz('index.html'),
    dt_ko: ko('atelier/dt/dt-pour-lobby.js'),
    ile5_ko: ko('atelier/ile/ile-pour-lobby.js'),
    atelier_ko: ko('dessin/index.html')
  };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__noguide = true;
    window.__noabs = true;
    window.__nodragon = false; // le dragon fait partie du vrai jeu (les pages de test le coupent par défaut)
  });
  const p = await ctx.newPage(),
    errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  const t0 = Date.now();
  await p.goto('file://' + path.join(R, 'atelier/construit/test3d.html'));
  await p.waitForFunction(() => typeof __g === 'function' && __g().renderer && __g().renderer.info.render.triangles > 0, null, { timeout: 60000 });
  v.chargement_ms = Date.now() - t0;
  await p.waitForTimeout(4000);
  const ech = [];
  for (let i = 0; i < 9; i++) {
    ech.push(
      await p.evaluate(() => {
        const I = __g().renderer.info,
          s = I.shadow || { calls: 0, triangles: 0 };
        return { t: I.render.triangles + s.triangles, c: I.render.calls + s.calls };
      })
    );
    await p.waitForTimeout(150);
  }
  const med = k => ech.map(e => e[k]).sort((a, b) => a - b)[4];
  v.triangles_image = Math.round(med('t'));
  v.dessins_image = Math.round(med('c'));
  const sc = await p.evaluate(() => {
    let t = 0;
    const vu = o => {
      for (let q = o; q; q = q.parent) if (q.visible === false) return false;
      return true;
    };
    __g().lob.traverse(o => {
      const g = o.geometry;
      if (!o.isMesh || !g || !g.attributes || !g.attributes.position || !vu(o)) return;
      const n = g.index ? g.index.count : g.attributes.position.count;
      t += (n / 3) * (o.isInstancedMesh ? o.count : 1);
    });
    if (window.gc) window.gc(); // la mémoire après un ramasse-miettes : sinon elle varie de ±10 % d'une mesure à l'autre
    return { t: Math.round(t), m: performance.memory ? performance.memory.usedJSHeapSize : 0 };
  });
  v.triangles_scene = sc.t;
  v.memoire_mo = Math.round(sc.m / 1048576);
  await b.close();

  // comparer à la dernière ligne
  let avant = null;
  if (fs.existsSync(CSV)) {
    const L = fs.readFileSync(CSV, 'utf8').trim().split('\n');
    if (L.length > 1) {
      const t = L[L.length - 1].split(';');
      avant = {};
      COL.forEach((c, i) => (avant[c] = t[i]));
    }
  }
  console.log('Poids du jeu · ' + v.version + ' · ' + v.commit + (avant ? ' · comparé à ' + avant.version + ' (' + avant.date + ')' : ' · première mesure'));
  for (const k of Object.keys(NOMS)) {
    let l = '  ' + NOMS[k].padEnd(24) + String(v[k]).padStart(9) + (UNITE[k] || (k.endsWith('_ko') ? ' Ko' : ''));
    if (avant && avant[k] !== undefined && +avant[k] > 0) {
      const d = (v[k] - +avant[k]) / +avant[k];
      l += '   ' + (d >= 0 ? '+' : '') + (d * 100).toFixed(1) + ' %' + (SUIVIS.includes(k) && d > 0.1 ? '  ⚠ plus de 10 %' : '');
    }
    console.log(l);
  }
  if (errs.length) console.log('  erreurs de page : ' + errs.join(' | '));
  if (process.argv.includes('note')) {
    if (!fs.existsSync(CSV)) fs.writeFileSync(CSV, COL.join(';') + '\n');
    fs.appendFileSync(CSV, COL.map(c => v[c]).join(';') + '\n');
    console.log('  noté dans qualite/poids.csv');
  }
})().catch(e => {
  console.log('PLANTÉ poids : ' + e.message.slice(0, 300));
  process.exit(1);
});
