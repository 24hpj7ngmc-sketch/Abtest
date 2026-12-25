// « Dis ton idée » et le Carnet d'idées de l'Accueil (25/12, croquis retenus par Grand Dieu tout-puissant).
// - Le bloc du haut : le micro ouvre la feuille d'une idée ; Nouveau, Retoucher et Compléter disent ce que Claude fait (Retoucher : un modèle
//   du jeu ; Compléter : une création du Studio), et le choix reste allumé pour la prochaine idée.
// - La feuille : on parle (l'écoute du téléphone quand il la permet, sinon le micro de son clavier), on peut écrire et joindre une photo, puis
//   « Envoyer à Claude » (le partage du téléphone, message aussi copié) ou « Garder au carnet ». Fermer la feuille avec un texte le garde aussi.
// - Le carnet reste sur ce téléphone : localStorage « atelier.carnet » : [{ id, t (le texte), mode, ref (le modèle ou la création), nom (son
//   nom), lieu (sur la carte de l'île : 13-carte.js), vig (la petite image de la photo), q, env }] ; les photos dans IndexedDB (12-nouveau.js),
//   sous « idee-<id> ».
const MODES_IDEE = [
  ['nouveau', 'Nouveau'],
  ['retoucher', 'Retoucher'],
  ['completer', 'Compléter']
];
const CARNET = {
  cle: 'atelier.carnet',
  mode: 'nouveau',
  tout: false,
  L: (() => {
    try {
      const l = JSON.parse(localStorage.getItem('atelier.carnet') || '[]');
      return Array.isArray(l) ? l.filter(o => o && typeof o.id === 'string' && typeof o.t === 'string') : [];
    } catch (_) {
      return [];
    }
  })()
};
function sauverCarnet() {
  try {
    localStorage.setItem(CARNET.cle, JSON.stringify(CARNET.L));
    return true;
  } catch (_) {
    return false;
  }
}
const cleIdee = o => 'idee-' + o.id;
// le titre d'une idée : son début, coupé à un mot
function titreIdee(o) {
  const t = o.t.trim().replace(/\s+/g, ' ');
  if (!t) return o.vig ? 'Une photo' : 'Idée sans texte';
  return t.length <= 60 ? t : t.slice(0, 60).replace(/\s\S*$/, '') + '…';
}
function garderIdee(o) {
  o.q = Date.now();
  const i = CARNET.L.findIndex(x => x.id === o.id);
  if (i < 0) CARNET.L.unshift(o);
  else CARNET.L[i] = o;
  const ok = sauverCarnet();
  rafraichirAcc();
  return ok;
}
function jeterIdee(o) {
  CARNET.L = CARNET.L.filter(x => x.id !== o.id);
  sauverCarnet();
  if (o.vig) baseFiches('readwrite', s => s.delete(cleIdee(o))).catch(() => {});
  rafraichirAcc();
}
// le message pour Claude
function messageIdee(o) {
  return [
    'Idée dictée dans l’Atelier d’Abtest (code ' + o.id + ').',
    '« ' + (o.t.trim() || 'Regarde la photo jointe.') + ' »',
    o.mode === 'retoucher'
      ? 'À retoucher : ' + (o.nom ? o.nom + ' (' + o.ref + ')' : 'le modèle dont je parle') + '.'
      : o.mode === 'completer'
        ? 'À compléter : ' + (o.nom ? o.nom + ' (création ' + o.ref + ' du Studio)' : 'la création dont je parle') + '.'
        : 'C’est une nouvelle création.',
    o.lieu ? 'Sa place sur l’île : ' + o.lieu + '.' : '',
    o.vig ? 'La photo jointe montre ce que je veux.' : '',
    'Dépôt : 24hpj7ngmc-sketch/Abtest. Lis CLAUDE.md, puis dessin/LISEZMOI.md § 3 bis et § 12, et montre chaque étape dans le Direct.',
    'Si une réponse manque, pose-moi tes questions d’abord. Ne publie rien sans mon oui.'
  ]
    .filter(Boolean)
    .join('\n');
}
// l'envoi : 'partage' (le partage du téléphone), 'copie' (pas de partage : le message copié), 'annule' ou 'rate'
async function envoyerIdee(o) {
  const texte = messageIdee(o),
    fichiers = [];
  if (o.vig) {
    const b = await lirePhoto(cleIdee(o)).catch(() => null);
    if (b) fichiers.push(new File([b], 'idee-' + o.id + '.jpg', { type: b.type || 'image/jpeg' }));
  }
  if (navigator.share) {
    try {
      const d = { text: texte, title: 'Idée pour l’Atelier' };
      if (fichiers.length && navigator.canShare && navigator.canShare({ files: fichiers, text: texte })) d.files = fichiers;
      await navigator.share(d);
      return 'partage';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'annule';
    }
  }
  return (await F3.copier(texte)) ? 'copie' : 'rate';
}
async function lancerIdee(o, dire) {
  const r = await envoyerIdee(o);
  if (r === 'partage' || r === 'copie') {
    o.env = Date.now();
    garderIdee(o);
  }
  if (r === 'copie') dire('Message copié : colle-le dans Claude.');
  if (r === 'rate') dire('L’envoi n’a pas marché. Ton idée est gardée au carnet.');
  return r;
}

// ---------------------------------------------------------------- l'écoute du téléphone (quand le navigateur la donne)
const Ecoute = window.SpeechRecognition || window.webkitSpeechRecognition;
const EC_IDEE = { r: null };
function arreterEcoute() {
  const r = EC_IDEE.r;
  EC_IDEE.r = null;
  if (r)
    try {
      r.stop();
    } catch (_) {}
}
// ecouter(ta, etat) : ce qui est dit s'ajoute au texte ; etat('ecoute' | 'fini' | 'clavier')
function ecouter(ta, etat) {
  arreterEcoute();
  if (!Ecoute) return etat('clavier');
  const r = new Ecoute(),
    debut = ta.value.trim();
  r.lang = 'fr-FR';
  r.interimResults = true;
  r.continuous = true;
  r.onresult = e => {
    if (EC_IDEE.r !== r) return;
    ta.value = [debut, [...e.results].map(x => x[0].transcript.trim()).join(' ')].filter(Boolean).join(' ');
    ta.dispatchEvent(new Event('input'));
  };
  r.onerror = e => {
    if (EC_IDEE.r !== r) return;
    EC_IDEE.r = null;
    etat(e.error === 'no-speech' ? 'fini' : 'clavier');
  };
  r.onend = () => {
    if (EC_IDEE.r !== r) return;
    EC_IDEE.r = null;
    etat('fini');
  };
  EC_IDEE.r = r;
  try {
    r.start();
    etat('ecoute');
  } catch (_) {
    EC_IDEE.r = null;
    etat('clavier');
  }
}

// ---------------------------------------------------------------- la feuille d'une idée
// IDEE : l'idée ouverte dans la feuille ; fermer la feuille (✕, à côté, Échap) garde un texte déjà dit
const IDEE = { o: null };
function fermerIdee(garder) {
  const o = IDEE.o;
  if (!o) return;
  IDEE.o = null;
  arreterEcoute();
  const a = CARNET.L.find(x => x.id === o.id);
  if (garder && (o.t.trim() || o.vig) && JSON.stringify(a) !== JSON.stringify(o)) garderIdee(o);
}
// ce que Retoucher et Compléter peuvent viser : [clé, nom]
function cibles(mode) {
  if (mode === 'completer') return lireStudio().cartes.map(c => [c.id, c.nom || 'Sans nom']);
  const page = PAGE === 'index.html' ? '' : PAGE + '|';
  return TOUS.filter(i => !estSupprime(i))
    .map(i => [page + i.id, i.n])
    .sort((a, b) => a[1].localeCompare(b[1], 'fr'));
}
function feuilleIdee(o0, parler) {
  const o = Object.assign({ id: Date.now().toString(36), t: '', mode: CARNET.mode, ref: '', nom: '', lieu: '', vig: '', q: 0, env: 0 }, o0),
    connue = CARNET.L.some(x => x.id === o.id);
  feuilleM(connue ? 'Ton idée' : 'Dis ton idée', c => {
    c.appendChild(rangeeModes(o.mode, m => {
      o.mode = m;
      o.ref = o.nom = '';
      viser();
    }));
    const cible = cree('select', 'idcible');
    cible.setAttribute('aria-label', 'Lequel ?');
    cible.addEventListener('change', () => {
      o.ref = cible.value;
      o.nom = cible.value ? cible.selectedOptions[0].textContent : '';
    });
    c.appendChild(cible);
    function viser() {
      cible.hidden = o.mode === 'nouveau';
      cible.innerHTML = '';
      if (cible.hidden) return;
      const L = cibles(o.mode);
      if (o.ref && !L.some(x => x[0] === o.ref)) L.unshift([o.ref, o.nom]);
      for (const [v, n] of [['', 'Lequel ? (ou dis-le)'], ...L]) {
        const e = cree('option', '', n);
        e.value = v;
        cible.appendChild(e);
      }
      cible.value = o.ref;
    }
    viser();
    if (o.lieu) {
      const l = cree('p', 'idlieu');
      l.append(ico('cible'), cree('span', '', o.lieu));
      c.appendChild(l);
    }
    const ta = cree('textarea', 'idtexte');
    ta.id = 'idtexte';
    ta.rows = 3;
    ta.placeholder = 'Un grand pont en os, avec des torches vertes…';
    ta.setAttribute('aria-label', 'Ton idée');
    ta.value = o.t;
    ta.addEventListener('input', () => {
      o.t = ta.value;
      etatBoutons();
    });
    c.appendChild(ta);
    const mi = btnAcc('idmicro', () => (EC_IDEE.r ? (arreterEcoute(), etat('fini')) : ecouter(ta, etat)), ico('micro'), cree('span', '', ''));
    c.appendChild(mi);
    function etat(e) {
      if (IDEE.o !== o) return;
      mi.classList.toggle('on', e === 'ecoute');
      mi.lastChild.textContent = e === 'ecoute' ? 'Je t’écoute… touche pour finir' : e === 'clavier' ? 'Touche le micro de ton clavier' : 'Parler';
      if (e === 'clavier') ta.focus();
    }
    // la photo
    const im = cree('img', 'mmimage idphoto'),
      inp = cree('input');
    im.alt = 'La photo de ton idée';
    im.hidden = !o.vig;
    if (o.vig) im.src = o.vig;
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.hidden = true;
    inp.addEventListener('change', async () => {
      const f = inp.files[0];
      if (!f) return;
      const vig = await reduire(f);
      if (!vig || !(await garderPhoto(cleIdee(o), f).then(() => true, () => false))) return (dit.textContent = 'Cette photo ne passe pas.');
      o.vig = im.src = vig;
      im.hidden = false;
      etatBoutons();
    });
    c.append(im, inp, btnAcc('', () => inp.click(), ico('image'), cree('span', '', 'Joindre une photo')));
    const dit = cree('p', 'mmgris'),
      env = btnAcc('idenvoyer', async () => {
        arreterEcoute();
        etat('fini');
        const r = await lancerIdee(o, t => (dit.textContent = t));
        if (r === 'partage' && IDEE.o === o) fermerM();
      }, ico('envoi'), cree('span', '', 'Envoyer à Claude')),
      gar = btnAcc('idgarder', () => fermerM(), ico('livres'), cree('span', '', 'Garder au carnet'));
    env.id = 'idenvoyer';
    gar.id = 'idgarder';
    c.append(env, gar, dit);
    if (connue)
      c.appendChild(btnAcc('idjeter', () => {
        IDEE.o = null;
        arreterEcoute();
        jeterIdee(o);
        fermerM();
      }, ico('corbeille'), cree('span', '', 'Supprimer cette idée')));
    function etatBoutons() {
      env.disabled = gar.disabled = !(o.t.trim() || o.vig);
    }
    etatBoutons();
    IDEE.o = o;
    etat('fini');
    if (parler) ecouter(ta, etat);
  });
}
// Nouveau | Retoucher | Compléter
function rangeeModes(mode, fn) {
  const r = cree('div', 'idmodes');
  r.setAttribute('role', 'group');
  for (const [k, n] of MODES_IDEE) {
    const b = btnAcc('agris' + (k === mode ? ' on' : ''), () => {
      for (const x of r.children) {
        x.classList.toggle('on', x === b);
        x.setAttribute('aria-pressed', x === b);
      }
      fn(k);
    }, cree('span', '', n));
    b.setAttribute('aria-pressed', k === mode);
    r.appendChild(b);
  }
  return r;
}

// ---------------------------------------------------------------- sur l'Accueil
function blocIdee() {
  const d = cree('div', 'aidee'),
    m = btnAcc('aidmicro', () => feuilleIdee(null, true), ico('micro'));
  m.id = 'aidee';
  m.setAttribute('aria-label', 'Dis ton idée');
  d.append(m, cree('b', '', 'Dis ton idée'), cree('span', '', 'Tu parles, Claude reçoit la commande'), rangeeModes(CARNET.mode, k => (CARNET.mode = k)));
  return d;
}
const CARNET_MAX = 3;
function blocCarnet(g) {
  const s = sectionAcc(g, 'Carnet d’idées', 'Ajouter', () => feuilleIdee(null, false), 'aajouter');
  if (CARNET.L.length) s.firstChild.appendChild(cree('i', 'anbidee', String(CARNET.L.length)));
  const b = cree('div', 'agroupe');
  b.id = 'acarnet';
  g.appendChild(b);
  if (!CARNET.L.length) return b.appendChild(cree('p', 'avide', 'Tes idées gardées arrivent ici.'));
  for (const o of CARNET.tout ? CARNET.L : CARNET.L.slice(0, CARNET_MAX)) {
    const l = cree('div', 'aligidee'),
      ou = ligneAcc({
        img: o.vig || '',
        ic: 'crayon',
        titre: titreIdee(o),
        sous: [MODES_IDEE.find(m => m[0] === o.mode)[1], o.nom, o.env ? 'Envoyée ' + quandModif(o.env) : quandModif(o.q)].filter(Boolean).join(' · '),
        fn: () => feuilleIdee(o, false)
      }),
      la = btnAcc('alancer', () => lancerIdee(o, direIdee), cree('span', '', o.env ? 'Relancer' : 'Lancer'));
    la.setAttribute('aria-label', 'Lancer : ' + titreIdee(o));
    ou.querySelector('.achev').remove();
    l.append(ou, la);
    b.appendChild(l);
  }
  if (CARNET.L.length > CARNET_MAX)
    b.appendChild(btnAcc('arow ajout atoutidee', () => {
      CARNET.tout = !CARNET.tout;
      rafraichirAcc();
    }, cree('span', '', CARNET.tout ? 'Voir moins' : 'Voir les ' + CARNET.L.length + ' idées')));
}
// un mot en bas de l'accueil, 3 secondes
function direIdee(t) {
  let d = $('#adire');
  if (!d) {
    d = cree('div');
    d.id = 'adire';
    d.setAttribute('role', 'status');
    $('#accueil').appendChild(d);
  }
  d.textContent = t;
  d.hidden = false;
  clearTimeout(direIdee.t);
  direIdee.t = setTimeout(() => (d.hidden = true), 3000);
}
