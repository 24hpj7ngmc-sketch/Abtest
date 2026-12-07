// fabrique une création avec l'éditeur du Studio d'après une description, et écrit son fichier (ou sa carte en JSON)
const { chromium, devices } = require('playwright');
const fs = require('fs');
const [, , racine, specF, sortie, mode] = process.argv;
const spec = JSON.parse(fs.readFileSync(specF, 'utf8'));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(devices['iPhone 13 landscape']);
  await ctx.addInitScript(() => { sessionStorage.setItem('atelier.accueil', 'vu'); localStorage.setItem('atelier.aide', '1'); localStorage.setItem('atelier.studio', '{"v":1,"cartes":[],"oublies":["*"]}'); });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + racine + '/index.html#studio');
  await p.waitForFunction(() => window.VIS && window.VIS.studio);
  const out = await p.evaluate(([spec, mode]) => {
    const S = window.VIS.studio, d = S.lire(), T = 1796630400000;
    const etape = spec.carte.etape;
    d.cartes.push(Object.assign({ refs: [], notes: {}, demandes: [], cree: T, modif: T }, spec.carte, { etape: 3 }));
    S.etape(spec.carte.id, 3);
    for (const [f, nom, pos, s, mat, plus] of spec.pieces) {
      S.ajouter(f);
      const q = S.pieces()[S.pieces().length - 1];
      Object.assign(q, { nom, p: pos, s, mat, c: { marbre: '#ece6da', pierre: '#8b93a1', bois: '#8f6236', or: '#e0b34a', metal: '#aab4bd', tissu: '#d9503f' }[mat] }, plus || {});
    }
    S.SM.sel = []; S.majModele();
    const c = S.carte(spec.carte.id); c.modif = T; c.etape = etape;
    if (mode === 'carte') { const k = JSON.parse(JSON.stringify(c)); delete k.cree; delete k.modif; delete k.refs; delete k.demandes; return JSON.stringify(k); }
    return S.code(c);
  }, [spec, mode || '']);
  fs.writeFileSync(sortie, out);
  await b.close();
})();
