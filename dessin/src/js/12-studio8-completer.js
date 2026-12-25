// Le Studio, la fin de l'étape 2D/Concept (25/12, demandé par Grand Dieu tout-puissant : « soit de laisser tout le reste vide, soit de tout
// compléter ») : l'artiste fait juste son dessin, puis choisit « Je finirai plus tard » (la carte reste là, le reste vide) ou « Tout
// compléter » : il coche ce que Claude fait (maquette, modèle, animation), et sa demande part par l'envoi du Studio (12-studio.js).
// - c.completer : { t, etapes: ['maquette', 'modele', 'animation'] }, la dernière demande ;
// - la pause : Claude s'arrête après la première étape demandée (la maquette, sinon le modèle) ; « Valider » lui envoie la suite ;
// - c.faitpar : { maquette: { t, ok } }, ce que Claude a fait ; ok vaut 0 tant que ce n'est pas validé (« à valider » sur la carte et dans
//   l'étape). Une étape sans faitpar a été faite à la main ;
// - le retour : un modèle publié avec « .retour = { carte, n, etapes, maquette, modele } » (LISEZMOI § 13). Ce que l'artiste a fait
//   lui-même n'est jamais remplacé.
const COMPLETER_STUDIO = ['maquette', 'modele', 'animation'];
const nomEtapeStudio = k => ETAPES_STUDIO.find(e => e.k === k).n;
const aPiecesStudio = o => !!(o && Array.isArray(o.pieces) && o.pieces.length);
function etapeFaiteStudio(c, k) {
  if (k === 'animation') return !!(c.modele && Array.isArray(c.modele.parties) && c.modele.parties.length);
  return aPiecesStudio(c[k]);
}
const aValiderStudio = (c, k) => !!(c.faitpar && c.faitpar[k] && !c.faitpar[k].ok);
// ce que Claude peut remplir : une étape vide, ou qu'il a déjà faite lui-même
const libreStudio = (c, k) => !etapeFaiteStudio(c, k) || !!(c.faitpar && c.faitpar[k]);
// où Claude s'arrête pour être validé : la première étape demandée, s'il y en a d'autres après
const pauseStudio = E => (E.length > 1 ? E[0] : '');
// ce qui reste à faire de la dernière demande, après l'étape k
function resteStudio(c, k) {
  const E = (c.completer && c.completer.etapes) || [];
  return E.filter(x => COMPLETER_STUDIO.indexOf(x) > COMPLETER_STUDIO.indexOf(k) && libreStudio(c, x) && !(c.faitpar && c.faitpar[x]));
}
function demandeCompleterStudio(E) {
  const p = pauseStudio(E);
  return (
    'Pars de mon dessin et complète : ' + E.map(nomEtapeStudio).join(', ') + '. Ne touche pas au reste. ' +
    (p ? 'Arrête-toi après ' + nomEtapeStudio(p) + ' et attends que je valide avant de continuer. ' : '') +
    'Montre tout dans le Direct au fur et à mesure.'
  );
}
// le bas de l'écran 2D/Concept
function finConceptStudio(w, c) {
  const b = cree('div', 'stfin');
  b.id = 'stfin';
  b.append(cree('b', '', 'Ton dessin est fini ?'));
  const tout = btnAcc('stgros', () => feuilleCompleterStudio(c), ico('etincelle'), cree('span', '', 'Tout compléter'));
  tout.id = 'sttout';
  const tard = btnAcc('stgros contour', () => {
    fermerEtapeStudio();
    direStudio('C’est gardé. Le reste attend, vide.');
  }, ico('horloge'), cree('span', '', 'Je finirai plus tard'));
  tard.id = 'sttard';
  const r = cree('div', 'stfinr');
  r.append(tard, tout);
  b.append(r);
  if (c.completer) b.appendChild(cree('p', 'sttx', 'Demandé à Claude ' + quandStudio(c.completer.t) + ' : ' + c.completer.etapes.map(nomEtapeStudio).join(', ') + '.'));
  w.appendChild(b);
}
// « Tout compléter » : les étapes à cocher
async function feuilleCompleterStudio(c) {
  const D = await dessinsConceptStudio(c).catch(() => ({})),
    dessin = Object.keys(D).some(k => D[k]) || c.refs.length > 0 || aCroquisStudio(c),
    choix = new Set(COMPLETER_STUDIO.filter(k => !etapeFaiteStudio(c, k)));
  feuilleStudio('Tout compléter', f => {
    f.appendChild(cree('p', 'sttx', 'Claude part de ton dessin et fait ce que tu coches. Moins tu coches, moins ça prend sur le forfait.'));
    const L = cree('div', 'stcoches'),
      note = cree('p', 'sttx');
    note.id = 'stpause';
    const lignes = {};
    const ok = btnAcc('stgros', async () => {
      const E = COMPLETER_STUDIO.filter(k => choix.has(k));
      ok.disabled = true;
      await envoyerCompleterStudio(c, demandeCompleterStudio(E), x => (x.completer = { t: Date.now(), etapes: E }));
      maj();
    }, ico('envoi'), cree('span', '', 'Envoyer à mon Claude'));
    ok.id = 'stcompleter';
    // l'animation a besoin d'un modèle
    const maj = () => {
      const E = COMPLETER_STUDIO.filter(k => choix.has(k)),
        p = pauseStudio(E);
      for (const k of COMPLETER_STUDIO) {
        lignes[k].classList.toggle('on', choix.has(k));
        lignes[k].setAttribute('aria-checked', choix.has(k) ? 'true' : 'false');
      }
      note.textContent = !dessin
        ? 'Fais d’abord un dessin, ou ajoute une image à la fiche.'
        : p
          ? 'Pause après ' + nomEtapeStudio(p) + ' : tu valides, puis Claude continue.'
          : E.length ? 'Tu valideras quand c’est fait.' : 'Coche au moins une étape.';
      ok.disabled = !dessin || !E.length;
    };
    for (const k of COMPLETER_STUDIO) {
      const main = !libreStudio(c, k),
        b = btnAcc('stcoche', () => {
          if (choix.has(k)) {
            choix.delete(k);
            if (k === 'modele' && !etapeFaiteStudio(c, 'modele')) choix.delete('animation');
          } else {
            choix.add(k);
            if (k === 'animation' && !etapeFaiteStudio(c, 'modele')) choix.add('modele');
          }
          maj();
        }, cree('i', ''), cree('b', '', nomEtapeStudio(k)), cree('span', '', main ? 'Fait à la main, gardé' : etapeFaiteStudio(c, k) ? 'Déjà fait par Claude' : 'Vide'));
      b.firstChild.appendChild(ico('coche'));
      b.dataset.k = k;
      b.setAttribute('role', 'checkbox');
      b.disabled = main;
      lignes[k] = b;
      L.appendChild(b);
    }
    f.append(L, note, ok);
    maj();
  });
}
// l'envoi (le même que « Claude ») ; fn : ce qui change dans la carte une fois parti
async function envoyerCompleterStudio(c, q, fn) {
  const r = await envoyerClaudeStudio(c, 1, q);
  if (r === 'annule') return false;
  fermerFeuilleStudio();
  changerStudio(c, x => {
    if (fn) fn(x);
    x.demandes.push({ t: Date.now(), q, e: 'concept' });
    if (x.demandes.length > 20) x.demandes.shift();
  });
  direStudio(r === 'partage' ? 'Envoyé. La suite se voit dans le Direct.' : 'Fichier enregistré, message copié : envoie-les à ton Claude.');
  return true;
}
// la bande « À valider », en haut d'une étape
function majValiderStudio(c, k) {
  let b = $('#stvalider');
  if (!b) {
    b = cree('div');
    b.id = 'stvalider';
    $('#stecorps').before(b);
  }
  b.hidden = !aValiderStudio(c, k);
  if (b.hidden) return;
  const suite = resteStudio(c, k);
  const val = btnAcc('stgros', async () => {
    const valider = x => (x.faitpar[k].ok = Date.now());
    if (!suite.length) return changerStudio(c, valider), direStudio('Validé.');
    val.disabled = true;
    await envoyerCompleterStudio(c, 'Je valide ' + nomEtapeStudio(k) + '. Continue : ' + suite.map(nomEtapeStudio).join(', ') + '. Montre tout dans le Direct.', valider);
    val.disabled = false;
  }, cree('span', '', suite.length ? 'Valider et continuer' : 'Valider'));
  val.id = 'stvalok';
  const ref = btnAcc('stgros contour', () => feuilleClaudeStudio(c, ETAPES_STUDIO.findIndex(e => e.k === k)), cree('span', '', 'À revoir'));
  b.replaceChildren(cree('span', 'stvaltx', 'À valider'), ref, val);
}
// le retour de Claude dans la carte (appelé par importerModelesStudio, 12-studio2-modele.js) : une fois par numéro n
function recevoirRetourStudio(d, cle, r) {
  if (!r || typeof r !== 'object' || !r.carte || (d.oublies || []).some(o => o === r.carte || o === '*')) return false;
  const c = d.cartes.find(x => x.id === r.carte),
    marque = cle + '#' + (+r.n || 1);
  if (!c || (Array.isArray(c.recus) && c.recus.includes(marque))) return false;
  const copie = o => JSON.parse(JSON.stringify(o)),
    E = COMPLETER_STUDIO.filter(k => Array.isArray(r.etapes) && r.etapes.includes(k)),
    libre = {};
  for (const k of E) libre[k] = libreStudio(c, k);
  const poses = [];
  if (libre.maquette && aPiecesStudio(r.maquette)) {
    c.maquette = copie(r.maquette);
    poses.push('maquette');
  }
  if (libre.modele && aPiecesStudio(r.modele)) {
    const parties = c.modele && c.modele.parties;
    c.modele = copie(r.modele);
    // (des mouvements faits à la main restent)
    if (!libreStudio(Object.assign({}, c, { modele: { parties } }), 'animation')) c.modele.parties = parties;
    else if (!libre.animation) delete c.modele.parties;
    poses.push('modele');
  }
  if (libre.animation && r.modele && Array.isArray(r.modele.parties) && r.modele.parties.length && aPiecesStudio(c.modele)) {
    c.modele.parties = copie(r.modele.parties);
    poses.push('animation');
  }
  c.recus = (Array.isArray(c.recus) ? c.recus : []).concat(marque);
  if (!poses.length) return true;
  c.faitpar = Object.assign({}, c.faitpar);
  for (const k of poses) c.faitpar[k] = { t: Date.now(), ok: 0 };
  c.etape = Math.max(c.etape, ETAPES_STUDIO.findIndex(e => e.k === poses[poses.length - 1]));
  c.modif = Date.now();
  return true;
}
