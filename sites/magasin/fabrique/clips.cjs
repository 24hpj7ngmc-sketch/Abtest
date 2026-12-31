// Les petites vidéos des morceaux : node clips.cjs ouverture-1 rayons-3 … (serveur un dossier au-dessus du dépôt, port 8125 ; ffmpeg)
const { chromium } = require('playwright'), { execFileSync: x } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const U = process.env.U || 'http://localhost:8125/Abtest/sites/magasin/', D = path.join(__dirname, '../clips/'), attend = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const nom of process.argv.slice(2)) {
    const [l, v] = nom.split('-'), n = +v, mix = { ouverture: `${n}-${Math.min(n, 8)}-${Math.min(n, 8)}`, rayons: `1-${n}-1`, retrait: `1-1-${n}` }[l], T = fs.mkdtempSync(path.join(os.tmpdir(), 'clip-'));
    const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1 }); await p.goto(U + '?apercu&mix=' + mix); await attend(3500);
    const N = 44; let k = 0; const prend = async () => p.screenshot({ path: `${T}/${String(k++).padStart(3, '0')}.png` });
    if (l === 'ouverture') for (let i = 0; i < N; i++) { await p.evaluate(v => { const f = document.querySelector('#film'); scrollTo(0, (f.offsetHeight - innerHeight) * v) }, i / (N - 1) * .985); await attend(n > 4 ? 180 : 60); await prend() }
    if (nom === 'rayons-6') { await p.evaluate(() => document.querySelector('#rayons').scrollIntoView({ behavior: 'instant' })); await attend(700); for (let i = 0; i < N; i++) { if (i % 11 === 5) await p.evaluate(i => document.querySelector(i === 16 ? '#passe' : '#garde').click(), i); await attend(30); await prend() } }
    else if (l === 'rayons') { const y = await p.evaluate(() => { document.querySelector('#rayons').scrollIntoView({ behavior: 'instant' }); return scrollY }); for (let i = 0; i < N; i++) { const t = i / (N - 1), e = t * t * (3 - 2 * t); await p.evaluate(y => scrollTo(0, y), y + 1150 * e); if (i === 0) await attend(700); if (i === 14 || i === 24) await p.evaluate(() => [...document.querySelectorAll('#rayons [data-plus]')].find(b => { const r = b.getBoundingClientRect(); return r.top > 200 && r.bottom < 540 && r.left >= 0 && r.right <= innerWidth })?.click()); await attend(40); await prend() } }
    if (l === 'retrait') { await p.evaluate(() => { for (const id of ['tomates', 'baguette', 'citronnade']) M.ajoute(id); caisse.showModal(); va('retrait'); jour = 1; va('retrait') }); for (let i = 0; i < N; i++) { const t = i / (N - 1); await p.evaluate(h => regle(h), 9 + 10 * (.5 - .5 * Math.cos(t * Math.PI * 2))); await attend(60); await prend() } }
    x('ffmpeg', ['-y', '-v', 'error', '-framerate', '10', '-i', `${T}/%03d.png`, '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', D + nom + '.mp4']);
    const im = { ouverture: [0, 3, 4, 30, 0, 0, 12, 14, 14, 24, 24, 16, 22, 2, 24, 12, 20, 9, 12, 26, 20, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10][n], rayons: 6, retrait: 30 }[l]; x('ffmpeg', ['-y', '-v', 'error', '-i', `${T}/${String(im).padStart(3, '0')}.png`, '-q:v', '5', D + nom + '.jpg']);
    fs.rmSync(T, { recursive: true }); await p.close(); console.log(nom)
  }
  await b.close()
})();
