// la page d'essai des fiches des trois halls (lobby/fiches.js), partagée par les tests des halls : ouvre PORTAILMENU sur #batV avec les pages de fiches.js tant que le panneau des bâtiments
// (lobby/batpanneau.js, autre chantier) n'est pas assemblé ; s'il est là (batOuvrir dans __g()), `window.__ouvre(k, page, sel)` passe par lui.
//   usage : const { installeFiches } = require('./fichesshim.js'); await installeFiches(page);  puis  page.evaluate(a => window.__ouvre(...a), ['hall', 'heros', 'eau'])
//   k : 'hall' (page heros), 'armes' (page armes), 'elem' (pages heros et armes) ; l'état regardé : sel
async function installeFiches(p) {
  await p.evaluate(() => {
    const g = __g(),
      PM = g.PORTAILMENU,
      FI = g.FI;
    let el = document.getElementById('batV');
    if (!el) {
      el = document.createElement('div');
      el.id = 'batV';
      el.className = 'veil pm';
      el.hidden = true;
      document.body.appendChild(el);
    }
    // comme batFermer (lobby/batpanneau.js) : le panneau caché ferme la vitrine
    new MutationObserver(() => {
      if (el.hidden) g.VITRINE.fermer();
    }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
    let cur = 'hall';
    const desc = k => {
      const pages = { elem: { titre: 'Élément', corps: d => (d.textContent = 'les éléments') } };
      if (k === 'hall')
        pages.heros = {
          titre: 'Héros',
          largeur: 780,
          monnaies: g.ficheMonnaies('heros'),
          corps: d => g.ficheHeros(d),
          action: () => g.ficheHerosAction()
        };
      if (k === 'armes')
        pages.armes = {
          titre: 'Armes',
          largeur: 780,
          monnaies: g.ficheMonnaies('armes'),
          corps: d => g.ficheArme(d),
          action: () => g.ficheArmeAction()
        };
      if (k === 'elem')
        for (const q of ['heros', 'armes'])
          pages[q] = {
            titre: q === 'heros' ? 'Héros' : 'Armes',
            largeur: 780,
            monnaies: g.ficheMonnaies('elem'),
            haut: s => g.ficheElemOnglets(s),
            corps: d => g.ficheElem(d, q),
            action: () => g.ficheElemAction()
          };
      return {
        ids: {},
        titre: 'Bâtiment',
        niveau: 'niv. 2',
        jouer: null,
        monnaies: [{ texte: '1 or', couleur: '#ffcf5a' }],
        lignes: [{ id: 'heros', nom: 'Héros', titre: 'x' }],
        pages,
        tic() {},
        fermer() {
          el.hidden = true;
        }
      };
    };
    FI.sync = () => PM.dessiner(el, desc(cur));
    FI.aller = pg => PM.aller(el, pg);
    FI.fermer = () => (el.hidden = true);
    window.__ouvre = (k, page, sel) => {
      for (const v of document.querySelectorAll('.veil')) if (v !== el) v.hidden = true;
      if (typeof g.batOuvrir === 'function') return g.batOuvrir(k, page, { sel });
      cur = k;
      FI.b.k = k;
      FI.b.sel = sel || '';
      FI.b.onglet = page === 'armes' ? 'armes' : 'heros';
      PM.ouvrir(el, desc(k), page);
    };
  });
}
module.exports = { installeFiches };
