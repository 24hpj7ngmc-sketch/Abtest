// Le suivi (28/12) : un petit panneau de « En direct », tous les chantiers d'un coup d'œil, leur état et le prochain pas ; et les fiches de la mémoire du projet, lisibles.
// Les deux viennent de dessin/memoire.py, par la base du Direct. L'état est celui du direct quand il tourne ; un prochain pas inconnu reste vide.
const MEM = { L: [], t: -1e9, el: null, vue: null, sig: '' };
async function lireMemoire() {
  if (!CH.src || !CH.src.memoire || document.visibilityState !== 'visible' || performance.now() - MEM.t < 60000) return;
  MEM.t = performance.now();
  try {
    const m = await CH.src.memoire();
    if (!m || m.heure === MEM.heure) return;
    MEM.heure = m.heure;
    MEM.L = JSON.parse(m.d);
  } catch (_) {}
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
// le petit panneau : il se déplace et se règle comme les autres ; plus il est grand, plus il en dit ; toucher une ligne ouvre son direct, ou sa fiche
function panneauSuivi() {
  if (MEM.p) return MEM.p;
  const el = (MEM.p = cree('section', 'diccarte suivi')),
    l = cree('div', 'suiliste'),
    coin = cree('span', 'dicccoin');
  el.style.setProperty('--c', '#dbe6ff');
  el.setAttribute('aria-label', 'Suivi des chantiers');
  el.append(cree('div', 'diccfond'), l, coin);
  glisserCarteChantier(l, el);
  taillerPanneau(coin, el);
  return el;
}
function majSuivi() {
  const el = panneauSuivi(),
    l = el.children[1],
    L = lignesSuivi(),
    sig = JSON.stringify([el.offsetWidth, el.offsetHeight, L.map(x => [x.titre, x.etat, x.q, x.m && x.m.suite])]);
  if (sig === MEM.sigP) return;
  MEM.sigP = sig;
  const B = L.map(x => {
    const suite = x.q || (x.m && x.m.suite) || '',
      p = cree('span'),
      b = btnAcc('suiligne', () => {
        if (performance.now() - (+el.dataset.glisse || -1e9) < 300) return;
        if (x.s) ouvrirDemande(x.s) || allerChantier(x.s);
        else ouvrirFeuille({ m: x.m });
      }, cree('b', '', x.titre), p);
    p.append(cree('em', '', ETATS_SUIVI[x.etat]), suite ? ' · ' + suite : '');
    b.dataset.e = x.etat;
    return b;
  });
  const reste = cree('i', 'suireste', '');
  l.replaceChildren(cree('h2', '', 'Suivi'), ...B, reste);
  // ce qui ne tient pas en entier se compte
  const bas = l.clientHeight - 20;
  let n = 0;
  for (const b of B) if ((b.hidden = b.offsetTop + b.offsetHeight > bas)) n++;
  reste.textContent = n ? '+ ' + n + (n > 1 ? ' autres' : ' autre') : '';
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
