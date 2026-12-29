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
  if (MEM.vue.f) return void (MEM.sig || ((MEM.sig = 'f'), lireFichier(MEM.el, MEM.vue.f)));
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
// le bout d'un chemin de l'arbre : un fichier du dépôt, son vrai contenu, tel qu'il est en ligne
async function lireFichier(el, f) {
  const c = cree('div', 'feucorps'),
    code = cree('pre', 'feucode', 'Je l’ouvre…');
  el.setAttribute('aria-label', f);
  c.append(retourFeuille('L’arbre', fermerFeuille), cree('h2', '', f.split('/').pop()), cree('p', 'feuchem', f), code);
  el.replaceChildren(c);
  try {
    const r = await fetch('../' + f.split('/').map(encodeURIComponent).join('/'));
    if (!r.ok) throw 0;
    const t = await r.text();
    code.textContent = t.slice(0, 40000) + (t.length > 40000 ? '\n…' : '');
  } catch (_) {
    code.textContent = 'Ce fichier ne s’ouvre pas pour l’instant.';
  }
}
const retourFeuille = (nom, fn) => btnAcc('feuretour', fn, ico('gauche'), cree('span', '', nom));
const pastille = e => {
  const p = cree('em', 'feuetat', ETATS_SUIVI[e]);
  p.dataset.e = e;
  return p;
};
// en haut, au milieu (29/12, « plus discret, on le voit quasiment pas, et quand on clique dessus, on peut le déplier ») : le fil. Replié, une ligne pâle sans
// cadre : un point par chantier qui tourne ou qui attend, et combien. Déplié : ce qui se fait en ce moment sur tous les chantiers, ce qui n'est pas validé,
// ce qui l'est. Toucher une ligne ouvre le direct de son chantier, ou sa fiche
const quandFait = h => {
  const d = new Date(h),
    j = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(h).setHours(0, 0, 0, 0)) / 864e5);
  return j < 1 ? d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0') : j < 2 ? 'hier' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};
function construireSuivi() {
  const el = cree('section', 'suivi'),
    pli = btnAcc('suiplus', () => deplierSuivi(!el.classList.contains('ouvert')), cree('i'), cree('span'));
  el.id = 'suivi';
  el.setAttribute('aria-label', 'Les actus');
  pli.setAttribute('aria-expanded', false);
  el.append(pli, cree('div', 'suiliste'));
  // toucher à côté le replie
  document.addEventListener('pointerdown', e => el.classList.contains('ouvert') && !el.contains(e.target) && deplierSuivi(false), true);
  return el;
}
function deplierSuivi(v) {
  $('#suivi').classList.toggle('ouvert', v);
  $('#suivi .suiplus').setAttribute('aria-expanded', v);
  majSuivi();
}
const depuisQuand = h => ((m = Math.floor((Date.now() - Date.parse(h)) / 6e4)) => (m < 2 ? 'maintenant' : m < 60 ? 'il y a ' + m + ' min' : quandFait(h)))();
// ce que dit un chantier : sa phrase du moment, sinon sa dernière note
const phraseDe = s => champChantier(s, 'fiche').pense || (champChantier(s, 'G').filter(g => g.no).pop() || {}).no || '';
// tout vient des chantiers et de la mémoire, rien n'est inventé
function filActus() {
  const C = chantiersArbre().map(s => ({ s, f: champChantier(s, 'fiche') })),
    un = ({ s, f }) => ({ s, nom: f.titre || 'Chantier', t: phraseDe(s), h: f.heure }),
    cours = C.filter(({ f }) => f.etat !== 'attend' && !FINIS.includes(f.etat) && !ficheVieille(f)).map(un),
    attend = C.filter(({ f }) => f.etat === 'attend').map(un),
    deja = new Set([...cours, ...attend].map(x => simple(x.nom)));
  for (const m of MEM.L) if (m.etat === 'attend' && !deja.has(simple(nomChantier(m)))) attend.push({ m, nom: m.titre, t: m.suite || m.ou || '', h: m.maj });
  return [['En ce moment', 'cours', cours], ['Pas encore validé', 'attend', attend], ['Validé', 'fait', (MEM.faits || []).map(x => ({ c: x.c, nom: x.t, t: '', h: x.h }))]];
}
function majSuivi() {
  const el = $('#suivi'),
    [pli, l] = el.children,
    F = filActus(),
    [[, , cours], [, , attend], [, , faits]] = F,
    ouvert = el.classList.contains('ouvert'),
    sig = JSON.stringify([ouvert, F.map(([, , L]) => L.map(x => [x.nom, x.t, x.s, x.s ? depuisQuand(x.h) : quandFait(x.h)]))]);
  el.hidden = !!CC.pack || !(cours.length + attend.length + faits.length);
  if (sig === MEM.sigP) return;
  MEM.sigP = sig;
  const dit = [cours.length && nb(cours.length) + ' en cours', attend.length && nb(attend.length) + ' à valider'].filter(Boolean).join(' · ') || (faits.length ? 'Fait : ' + faits[0].nom : 'Rien en cours');
  pli.firstChild.replaceChildren(
    ...(ouvert ? [] : [...cours, ...attend.map(x => ({ ...x, ambre: 1 }))]).slice(0, 8).map(x => {
      const o = cree('u');
      o.style.setProperty('--c', x.ambre ? '#fbbf24' : couleurDe(x.nom));
      return o;
    })
  );
  pli.lastChild.textContent = ouvert ? 'Replier' : dit;
  pli.setAttribute('aria-label', ouvert ? 'Replier les actus' : 'Déplier les actus : ' + dit);
  const y = l.scrollTop;
  l.replaceChildren(
    ...(ouvert ? F : []).filter(([, , L]) => L.length).flatMap(([titre, k, L]) => [
      cree('h3', '', titre),
      ...L.map(x => {
        const txt = cree('span', 'suitxt'),
          b = btnAcc('suiligne', () => {
            const nom = simple(x.s ? x.nom : nomChantier({ chantier: x.c, titre: x.nom })),
              s = x.s || (x.c && listeChantiers().find(s => simple(champChantier(s, 'fiche').titre) === nom)),
              m = x.m || memoiresDe(nom)[0];
            deplierSuivi(false);
            if (s) ouvrirDemande(s) || allerChantier(s);
            else if (m) ouvrirFeuille({ m });
          }, cree('i', k, k === 'fait' ? '✓' : k === 'attend' ? '?' : ''), txt, cree('em', '', x.s ? depuisQuand(x.h) : quandFait(x.h)));
        txt.append(cree('b', '', x.nom));
        if (x.t) txt.append(cree('span', '', x.t));
        b.style.setProperty('--c', x.s ? couleurDe(x.nom) : PACKS[packDe({ titre: x.c || x.nom }) || 0].ac);
        return b;
      })
    ])
  );
  l.scrollTop = y;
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
