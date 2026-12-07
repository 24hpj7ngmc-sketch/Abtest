// fabrique « Tour de guet » avec l'éditeur du Studio, jusqu'à l'étape n (1 à 4), et écrit son fichier
const { chromium, devices } = require('playwright');
const fs = require('fs');
const [, , racine, n, sortie, photo] = process.argv;
const ETAPES = [
  [['cylindre', 'Socle', [0, 0.2, 0], [4, 0.4, 4], 'pierre'], ['cylindre', 'Fût', [0, 1.9, 0], [2.2, 3, 2.2], 'marbre']],
  [['arche', 'Porte', [0, 1.1, 1.05], [1.1, 1.5, 0.35], 'bois'], ['escalier', 'Marches', [0, 0.35, 2], [1.4, 0.7, 1.4], 'pierre', { r: [0, 180, 0] }], ['cylindre', 'Plateforme', [0, 3.55, 0], [3.2, 0.3, 3.2], 'pierre']],
  [['cube', 'Créneau avant', [1.1, 3.95, 1.1], [0.5, 0.5, 0.5], 'marbre', { sym: 1 }], ['cube', 'Créneau arrière', [1.1, 3.95, -1.1], [0.5, 0.5, 0.5], 'marbre', { sym: 1 }], ['cylindre', 'Poteau avant', [1.1, 4.7, 1.1], [0.18, 1.1, 0.18], 'bois', { sym: 1, niv: 2 }], ['cylindre', 'Poteau arrière', [1.1, 4.7, -1.1], [0.18, 1.1, 0.18], 'bois', { sym: 1, niv: 2 }]],
  [['cone', 'Toit', [0, 5.9, 0], [3.6, 1.4, 3.6], 'tissu', { c: 'el:main', niv: 2 }], ['boule', 'Pomme d’or', [0, 6.7, 0], [0.35, 0.35, 0.35], 'or', { niv: 3 }], ['anneau', 'Couronne', [0, 3.2, 0], [2.5, 2.5, 0.25], 'or', { r: [90, 0, 0], niv: 4 }]]
];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(devices['iPhone 13 landscape']);
  await ctx.addInitScript(() => { sessionStorage.setItem('atelier.accueil', 'vu'); localStorage.setItem('atelier.aide', '1'); });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + racine + '/index.html#studio');
  await p.waitForFunction(() => window.VIS && window.VIS.studio);
  const code = await p.evaluate(([E, n]) => {
    const S = window.VIS.studio, d = S.lire();
    d.cartes = d.cartes.filter(x => x.id !== 'STGUET'); d.cartes.push({ id: 'STGUET', nom: 'Tour de guet', etape: 3, qui: 'claude', budget: 3000, taille: 7, sert: 'Un poste de garde au bord de l’île : on y voit loin, elle grandit avec le niveau.', jeu: 'lobby', element: 'eau', refs: [], notes: {}, demandes: [], cree: 1796630400000, modif: 1796630400000 });
    S.etape('STGUET', 3);
    for (const et of E.slice(0, n)) for (const [f, nom, pos, s, mat, plus] of et) {
      S.ajouter(f);
      const q = S.pieces()[S.pieces().length - 1];
      Object.assign(q, { nom, p: pos, s, mat, c: { marbre: '#ece6da', pierre: '#8b93a1', bois: '#8f6236', or: '#e0b34a', tissu: '#d9503f' }[mat] }, plus || {});
    }
    S.SM.sel = []; S.majModele();
    const c = S.carte('STGUET'); c.modif = 1796630400000;
    return S.code(c);
  }, [ETAPES, +n]);
  fs.writeFileSync(sortie, code);
  if (photo) { await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('#smcadre').click()); await p.waitForTimeout(500); await p.screenshot({ path: photo }); }
  await b.close();
})();
