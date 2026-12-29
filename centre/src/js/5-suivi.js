// Le suivi (28/12) : un petit panneau de « En direct », tous les chantiers d'un coup d'œil, leur état et le prochain pas ; et les fiches de la mémoire du projet, lisibles.
// Les deux viennent de dessin/memoire.py, par la base du Direct. L'état est celui du direct quand il tourne ; un prochain pas inconnu reste vide.
const MEM = { L: [], t: -1e9, el: null, vue: null, sig: '' };
async function lireMemoire() {
  if (!CH.src || !CH.src.memoire || document.visibilityState !== 'visible' || performance.now() - MEM.t < 60000) return;
  MEM.t = performance.now();
  try {
    const m = await CH.src.memoire();
    if (!m || m.heure === MEM.heure) return;
    rangerMemoire(m);
    // gardée sur l'appareil : sans réseau, l'arbre est là quand même
    localStorage.setItem('centre.memoire', JSON.stringify(m));
  } catch (_) {
    // pas de réponse : on redemande dans dix secondes, pas dans une minute
    MEM.t = performance.now() - 50000;
  }
}
function rangerMemoire(m) {
  const L = JSON.parse(m.d);
  MEM.heure = m.heure;
  MEM.faits = (L.find(x => x.faits) || { faits: [] }).faits;
  MEM.L = L.filter(x => !x.faits);
  majSuivi();
}
const simple = t => String(t || '').trim().toLowerCase();
const nomChantier = m => (simple(m.chantier) === 'centre de contrôle' ? MOI : m.chantier || m.titre);
// sans chantier ici, la couleur de Synapse
const teinteSuivi = t => (listeChantiers().some(s => simple(champChantier(s, 'fiche').titre) === simple(t)) ? couleurDe(t) : '#dbe6ff');
const memoiresDe = titre => MEM.L.filter(m => simple(nomChantier(m)) === simple(titre));
const ETATS_SUIVI = { attend: 'Attend ta décision', encours: 'En cours', pause: 'En pause', fini: 'Fini' };
function lignesSuivi() {
  const S = listeChantiers(),
    L = S.map(s => {
      const f = champChantier(s, 'fiche'),
        m = memoiresDe(f.titre)[0],
        vif = !FINIS.includes(f.etat) && !ficheVieille(f);
      return { s, m, titre: f.titre || 'Chantier', etat: f.etat === 'attend' ? 'attend' : vif ? 'encours' : m ? (m.etat === 'encours' ? 'pause' : m.etat) : FINIS.includes(f.etat) ? 'fini' : 'pause', q: f.etat === 'attend' ? f.pense : '', heure: f.heure };
    });
  for (const m of MEM.L) if (!L.some(l => l.m === m)) L.push({ m, titre: m.titre, etat: m.etat === 'encours' ? 'pause' : m.etat, heure: m.maj });
  const O = Object.keys(ETATS_SUIVI);
  return L.sort((a, b) => O.indexOf(a.etat) - O.indexOf(b.etat) || (a.heure < b.heure ? 1 : -1));
}
const jourDit = h => new Date(h).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function ouvrirFeuille(vue) {
  fermerFeuille();
  const el = (MEM.el = cree('section'));
  el.id = 'feuille';
  el.setAttribute('role', 'dialog');
  $('#direct').append(el);
  MEM.vue = vue;
  MEM.sig = '';
  remplirFeuille();
}
function fermerFeuille() {
  if (MEM.el) MEM.el.remove();
  MEM.el = MEM.vue = null;
}
// refaite seulement quand quelque chose a changé
function remplirFeuille() {
  if (!MEM.el) return;
  const m = MEM.L.find(x => x.titre === MEM.vue.m.titre) || MEM.vue.m,
    sig = JSON.stringify(m);
  if (sig === MEM.sig) return;
  MEM.sig = sig;
  const c = cree('div', 'feucorps');
  corpsFiche(c, m);
  const y = MEM.el.scrollTop;
  MEM.el.setAttribute('aria-label', m.titre);
  MEM.el.replaceChildren(c);
  MEM.el.scrollTop = y;
}
const retourFeuille = (nom, fn) => btnAcc('feuretour', fn, ico('gauche'), cree('span', '', nom));
const pastille = e => {
  const p = cree('em', 'feuetat', ETATS_SUIVI[e]);
  p.dataset.e = e;
  return p;
};
// en haut, au milieu (28/12) : l'historique, « que ce qu'on vient de faire » ; ni « T'attend », ni liste de chantiers. Le plus récent d'abord ; « + 6 »
// déplie le reste ; toucher une ligne ouvre le direct de son chantier, ou sa fiche
const quandFait = h => {
  const d = new Date(h),
    j = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(h).setHours(0, 0, 0, 0)) / 864e5);
  return j < 1 ? d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0') : j < 2 ? 'hier' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};
function construireSuivi() {
  const el = cree('section', 'suivi'),
    plus = btnAcc('suiplus', () => {
      plus.setAttribute('aria-expanded', el.classList.toggle('ouvert'));
      majSuivi();
    });
  el.id = 'suivi';
  el.setAttribute('aria-label', 'Ce qu’on vient de faire');
  el.append(cree('div', 'suiliste'), plus);
  return el;
}
function majSuivi() {
  const el = $('#suivi'),
    [l, plus] = el.children,
    L = MEM.faits || [],
    ouvert = el.classList.contains('ouvert'),
    n = ouvert ? L.length : innerHeight > innerWidth ? 3 : 2,
    sig = JSON.stringify([n, L.map(x => [x.t, quandFait(x.h)])]);
  el.hidden = !!CC.pack || !L.length;
  if (sig === MEM.sigP) return;
  MEM.sigP = sig;
  l.replaceChildren(
    ...L.slice(0, n).map(x =>
      btnAcc('suiligne', () => {
        const nom = simple(nomChantier({ chantier: x.c })),
          s = listeChantiers().find(s => simple(champChantier(s, 'fiche').titre) === nom),
          m = memoiresDe(nom)[0];
        if (s) allerChantier(s);
        else if (m) ouvrirFeuille({ m });
      }, cree('b', '', x.t), cree('span', '', quandFait(x.h)))
    )
  );
  plus.hidden = !ouvert && L.length <= n;
  plus.textContent = ouvert ? 'Replier' : '+ ' + (L.length - n);
  plus.setAttribute('aria-label', ouvert ? 'Replier' : 'Voir les ' + L.length + ' dernières choses faites');
}
function corpsFiche(c, m) {
  const s = listeChantiers().find(s => simple(champChantier(s, 'fiche').titre) === simple(nomChantier(m))),
    h = cree('div', 'feubarre');
  h.append(retourFeuille('Retour', fermerFeuille));
  if (s) h.append(btnAcc('feudirect', () => (fermerFeuille(), ouvrirDemande(s) || allerChantier(s)), cree('span', '', 'Voir le direct')));
  const l = lignesSuivi().find(l => l.m === m),
    t = cree('h2', '', m.titre);
  c.style.setProperty('--c', teinteSuivi(nomChantier(m)));
  c.append(h, t, pastille(l ? l.etat : m.etat));
  for (const [nom, v] of [['But', m.but], ['Où on en est', m.ou], ['Prochain pas', m.suite], ['Décidé', m.decide], ['Reste à faire', m.reste], ['Refusé', m.refuse], ['Pas vérifié', m.verifie]]) {
    if (!v || !v.length) continue;
    c.append(cree('h3', '', nom));
    if (!Array.isArray(v)) c.append(cree('p', '', v));
    else {
      const u = cree('ul', 'feupoints');
      for (const x of v) u.append(cree('li', '', x));
      c.append(u);
    }
  }
  c.append(cree('p', 'feudate', 'Mémoire mise à jour le ' + jourDit(m.maj)));
}
