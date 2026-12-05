// « ＋ Nouveau modèle » (étape 5 de l'Atelier pro, commande de Frédéric du 03/12, 21 h 14 à 21 h 23 ; croquis « Croquis-nouveau-modele ») :
// le bouton en haut de la page 3D ouvre une feuille : le nom (obligatoire), le projet (celui de la page ; « Tout », une île ou un projet
// au choix), la catégorie (celle de la tuile allumée), puis trois façons de commencer :
// 1. Monde 3D vierge : un modèle sans aucune pièce, ouvert tout de suite dans l'éditeur en mode Retoucher (12-retouche.js), où l'on ajoute
//    des formes (« +0 », « +1 »… : toutes ses pièces sont des ajouts). Il reste sur ce téléphone (localStorage « atelier.vierges » ; ses
//    pièces dans « atelier.retouches », comme une retouche), origine « Dans l'appli » ; « Envoyer » (le ⋯ de Retoucher) le dépose dans
//    dessin/retouches/ comme une retouche, marqué « vierge » : son Claude en fait une proposition (LISEZMOI § 11).
// 2. Partir d'une photo (Prendre : l'appareil photo ; Galerie) : la photo est gardée sur le téléphone (IndexedDB « atelier-fiches ») et devient
//    la vignette d'une fiche en attente.
// 3. Importer un dessin 2D : la galerie des dessins de Planche ; le dessin choisi devient la vignette d'une fiche en attente, liée à lui.
// Une fiche en attente (localStorage « atelier.fiches ») : dans la liste, sa vignette, son nom, « En attente de la 3D », le statut Idée et
// son origine (À la main pour une photo, Dans l'appli pour un dessin de Planche). La toucher ouvre sa fiche (rien dans la vitrine) :
// rouvrir la photo ou le dessin dans Planche, l'envoyer à ton Claude (l'image à enregistrer ou partager, puis la page d'envoi), son code.
// Quand son Claude fabrique le modèle 3D, il écrit dans le modèle MODELS['clé'].fiche = '<code>' (LISEZMOI § 2) : la fiche disparaît, le
// modèle prend sa place (dans ses projets aussi).

// ---------------------------------------------------------------- les mondes vierges (des modèles de cette île, sur ce téléphone)
const VIERGES = (() => {
  try {
    const l = JSON.parse(localStorage.getItem('atelier.vierges') || '[]');
    return Array.isArray(l) ? l.filter(v => v && typeof v.k === 'string' && v.k.startsWith('v.')) : [];
  } catch (_) {
    return [];
  }
})();
function sauverVierges() {
  try {
    localStorage.setItem('atelier.vierges', JSON.stringify(VIERGES));
  } catch (_) {}
}
// la fonction d'un monde vierge : un constructeur K sans aucune pièce (Retoucher y ajoute les siennes), origine « Dans l'appli »
function modeleVierge() {
  const f = () => K.make(1);
  f.vierge = true;
  f.origine = { de: 'app' };
  return f;
}
// son entrée de catalogue (dans « Mes créations ») ; sa catégorie de départ : le groupe de l'île du même nom court, sinon ce nom
function itemVierge(v, groupes) {
  const it = { k: v.k, id: v.k, n: v.nom, t: 'obj', groupe: MIENS, vierge: true, q0: v.q || 0 };
  const g = (groupes || []).find(x => categorieCourte(x).nom === v.cat);
  it.cat0 = g || v.cat || 'Créatures';
  if (!g && v.cat) it.catChamp = v.cat;
  return it;
}
function enregistrerVierge(v) {
  MODELS[v.k] = modeleVierge();
  const it = itemVierge(v, groupesCatalogue());
  TOUS.push(it);
  return it;
}
// ceux de cette île, dès le chargement (avant que l'adresse ou le dernier modèle vu ne soient lus : 13-demarrage.js)
for (const v of VIERGES) if ((v.page || 'index.html') === PAGE && !MODELS[v.k]) enregistrerVierge(v);
// ceux d'une autre île, avec son lot (« Tout », 12-lots.js : preparerLot)
function viergesDuLot(page, L, items) {
  for (const v of VIERGES) {
    if ((v.page || 'index.html') !== page || L.MODELS[v.k]) continue;
    L.MODELS[v.k] = modeleVierge();
    items.unshift(itemVierge(v, L.groupes));
  }
}

// ---------------------------------------------------------------- les fiches en attente (sur ce téléphone)
const FICHES = (() => {
  try {
    const l = JSON.parse(localStorage.getItem('atelier.fiches') || '[]');
    return Array.isArray(l) ? l.filter(f => f && typeof f.code === 'string') : [];
  } catch (_) {
    return [];
  }
})();
function sauverFiches() {
  try {
    localStorage.setItem('atelier.fiches', JSON.stringify(FICHES));
    return true;
  } catch (_) {
    return false;
  }
}
// un code facile à dicter (sans 0/O ni 1/I/L)
function codeFiche() {
  return F3.code(FICHES);
}
// les fiches que son Claude a faites en 3D : un modèle (de cette île, ou d'un lot chargé) porte leur code dans son champ « fiche »
function fichesFaites() {
  const out = new Map();
  const voir = (M, it, page) => {
    const f = it.k && M[it.k];
    if (f && typeof f.fiche === 'string') out.set(f.fiche.trim(), page + '|' + it.id);
  };
  for (const it of TOUS) voir(MODELS, it, PAGE);
  for (const p in LOT.items) for (const it of LOT.items[p]) voir(it.lot.MODELS, it, p);
  return out;
}
// une fiche faite en 3D est remplacée par le vrai modèle (dans ses projets aussi), puis oubliée
function remplacerFichesFaites() {
  const faites = fichesFaites();
  let n = 0;
  for (let i = FICHES.length - 1; i >= 0; i--) {
    const r = faites.get(FICHES[i].code);
    if (!r) continue;
    F3.noterFaite(FICHES[i], r);
    const fr = 'f:' + FICHES[i].code;
    for (const p of RG.projets) {
      const j = p.m.indexOf(fr);
      if (j < 0) continue;
      if (p.m.includes(r)) p.m.splice(j, 1);
      else p.m[j] = r;
    }
    FICHES.splice(i, 1);
    n++;
  }
  if (n) {
    sauverFiches();
    sauverRG();
  }
  return n;
}
remplacerFichesFaites();
const ficheDe = code => FICHES.find(f => f.code === code) || null;
const entreeFiche = f => ({ r: 'f:' + f.code, id: f.code, n: f.nom, f, page: f.page || PAGE });
// les fiches d'une île (ou toutes, pour « Tout »)
const fichesDe = page => FICHES.filter(f => !page || (f.page || PAGE) === page).map(entreeFiche);
// la catégorie d'une fiche dans une île, un projet ou « Tout » : celle choisie à sa création (son nom court, ou la catégorie créée sur
// ce téléphone dans la même île ou le même projet)
function categorieFiche(f, ctx) {
  if (f.g && f.ctx === ctx) return f.g;
  if (ctx === TOUT) return f.cat || 'Créatures';
  return groupesCatalogue().find(g => categorieCourte(g).nom === f.cat) || f.cat || 'Créatures';
}
// sa ligne : vignette, nom, « En attente de la 3D », origine, statut Idée ; la toucher ouvre sa fiche (rien dans la vitrine)
function ligneFiche(e) {
  const f = e.f,
    l = cree('div', 'alig afiche');
  l.dataset.r = e.r;
  const b = btnAcc('amod', () => ouvrirFiche(f));
  const w = cree('span', 'vigw');
  if (f.vig) {
    const i = cree('img', 'vig');
    i.alt = '';
    i.src = f.vig;
    w.appendChild(i);
  } else if (f.de === 'dessin' && dessinPlanche(f.d)) {
    b.appendChild(imgPlanche(dessinPlanche(f.d)));
  } else w.appendChild(ico(f.de === 'photo' ? 'camera' : 'image', 'avigic'));
  if (!b.firstChild) b.appendChild(w);
  const tx = cree('span', 'atx');
  const nm = cree('span', 'anm');
  nm.appendChild(cree('b', '', f.nom));
  // étape 11 : une fiche envoyée à son Claude le dit (en bleu), avec quand
  const mt = cree('span', 'ameta');
  if (f.env) mt.append(cree('span', 'f3bleu', 'Envoyée à ton Claude'), ' · ' + quandModif(f.env));
  else mt.textContent = 'En attente de la 3D';
  tx.append(nm, mt);
  const c = cree('span', 'acor');
  c.appendChild(marqueOrigine(f.de === 'photo' ? 'main' : 'app', true));
  const st = cree('span', 'acst');
  st.appendChild(pastille('idee'));
  b.append(tx, c, st);
  const o = btnAcc('aopt', () => ouvrirFiche(f), ico('points'));
  o.setAttribute('aria-label', 'La fiche de ' + f.nom);
  l.append(b, o);
  return l;
}

// ---------------------------------------------------------------- les images : la photo (IndexedDB), une vignette réduite
const FBASE = { db: 'atelier-fiches', st: 'photos' };
function baseFiches(mode, fn) {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open(FBASE.db, 1);
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains(FBASE.st)) r.result.createObjectStore(FBASE.st);
      };
      r.onerror = () => rej(r.error);
      r.onsuccess = () => {
        const d = r.result;
        try {
          const tx = d.transaction(FBASE.st, mode),
            q = fn(tx.objectStore(FBASE.st));
          tx.oncomplete = () => {
            d.close();
            res(q && q.result);
          };
          tx.onerror = tx.onabort = () => {
            d.close();
            rej(tx.error);
          };
        } catch (e) {
          d.close();
          rej(e);
        }
      };
    } catch (e) {
      rej(e);
    }
  });
}
const garderPhoto = (code, blob) => baseFiches('readwrite', s => s.put(blob, code));
const lirePhoto = code => baseFiches('readonly', s => s.get(code));
// une petite image (JPEG, 240 px au plus) pour la liste
function reduire(blob, max = 240) {
  return new Promise(res => {
    const u = URL.createObjectURL(blob),
      im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)),
        c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * s));
      c.height = Math.max(1, Math.round(im.naturalHeight * s));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      try {
        res(c.toDataURL('image/jpeg', 0.8));
      } catch (_) {
        res('');
      }
    };
    im.onerror = () => {
      URL.revokeObjectURL(u);
      res('');
    };
    im.src = u;
  });
}
// l'image d'une fiche : la photo, ou l'image entière du dessin de Planche
async function imageFiche(f) {
  if (f.de === 'photo') return lirePhoto(f.code);
  const d = dessinPlanche(f.d);
  return d && d.image ? lireBase('blobs', d.image) : null;
}
// l'enregistrer ou la partager (le menu de partage du téléphone ; sinon un téléchargement)
async function partagerImage(blob, nom) {
  if (!blob) return false;
  const fichier = new File([blob], nom, { type: blob.type || 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [fichier] })) {
      await navigator.share({ files: [fichier], title: nom });
      return true;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return false;
  }
  const a = document.createElement('a'),
    u = URL.createObjectURL(blob);
  a.href = u;
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
  return true;
}
const nomImageFiche = (f, blob) =>
  'fiche-' + f.code + '-' + (slug(f.nom) || 'modele') + (blob && /jpe?g/.test(blob.type || '') ? '.jpg' : '.png');

// ---------------------------------------------------------------- la fiche d'une chose en attente
function ouvrirFiche(f) {
  if (f.de === 'dessin') chargerPlanche();
  feuilleM(f.nom, c => {
    c.classList.add('mmfiche');
    if (f.vig) {
      const i = cree('img', 'mmfvig');
      i.alt = '';
      i.src = f.vig;
      c.appendChild(i);
    } else if (f.de === 'dessin' && dessinPlanche(f.d)) {
      const w = imgPlanche(dessinPlanche(f.d));
      w.classList.add('mmfvig');
      c.appendChild(w);
    }
    texteM(c, 'En attente de la 3D · ' + (f.de === 'photo' ? 'une photo' : 'un dessin de Planche')).className = 'mmgris';
    // étape 11 : où elle en est (Fiche prête → Envoyée à ton Claude → Modèle 3D prêt) ; l'image est préparée pour l'envoi en un geste
    c.appendChild(F3.suivi(f.env ? 'envoyee' : 'prete', f, quandModif));
    imageFiche(f).then(b => b && IMG_FICHES.set(f.code, b), () => {});
    const b1 = boutonIc(f.de === 'photo' ? 'crayon' : 'image', f.de === 'photo' ? 'Dessiner par-dessus en 2D' : 'Rouvrir le dessin dans Planche', false, () =>
      rouvrirFiche(f)
    );
    b1.id = 'mmfrouvrir';
    c.appendChild(b1);
    const b2 = boutonIc('envoi', f.env ? 'Renvoyer à mon Claude' : 'Envoyer à mon Claude', false, () => envoyerFiche(f), 'oui');
    b2.id = 'mmfenvoyer';
    c.appendChild(b2);
    c.appendChild(codeFicheBloc(f));
    const s = boutonIc('corbeille', 'Supprimer la fiche', false, () => supprimerFiche(f), 'danger');
    s.id = 'mmfsuppr';
    c.appendChild(s);
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}
// « Donne ce code à ton Claude : F7K2QX » (et le copier)
function codeFicheBloc(f) {
  const d = cree('div', 'mmcode');
  const t = cree('span', 'mmcodet');
  t.append('Donne ce code à ton Claude : ', cree('b', '', f.code));
  d.appendChild(t);
  const cp = btnAcc('mmcopie', () => {
    try {
      navigator.clipboard.writeText(f.code).then(() => (cp.lastChild.textContent = 'Copié'), () => {});
    } catch (_) {}
  }, ico('copier'), cree('span', '', 'Copier'));
  cp.setAttribute('aria-label', 'Copier le code ' + f.code);
  d.appendChild(cp);
  d.id = 'mmfcode';
  return d;
}
// la photo : dans Planche, en calque de référence (comme « Dessiner par-dessus », 10-photo.js) ; un dessin : rouvert dans Planche
async function rouvrirFiche(f) {
  noterEcran();
  if (f.de === 'dessin') return versPlanche('&d=' + encodeURIComponent(f.d));
  try {
    const blob = await lirePhoto(f.code);
    if (!blob) throw new Error('photo introuvable sur ce téléphone');
    await passageDeposer({ blob, nom: f.nom, dossier: f.nom, posture: 'photo', cle: 'fiche-' + f.code, quand: Date.now() });
  } catch (e) {
    erreurs.push('fiche ' + f.code + ' : ' + (e && e.message));
    return messageFiche('La photo n’est pas sur ce téléphone.');
  }
  versPlanche('&calque=1');
}
function messageFiche(t) {
  const p = $('#mmcorps .mmerreur') || $('#mmcorps').appendChild(cree('p', 'mmerreur'));
  p.textContent = t;
}
// étape 11 : « Envoyer à mon Claude » en un geste : le partage du téléphone, avec l'image et un message tout prêt (12-fiche3d.js) ; sans
// partage, l'image est enregistrée et le message copié, puis les étapes d'avant (la page d'envoi)
const IMG_FICHES = new Map();
async function envoyerFiche(f) {
  let blob = IMG_FICHES.get(f.code) || null;
  if (!blob)
    try {
      blob = await imageFiche(f);
    } catch (_) {}
  if (!blob) return messageFiche('L’image n’est pas sur ce téléphone.');
  const p = f.projet && projetDe(f.projet);
  const r = await F3.partager(blob, f, F3.message(f, blob.type, p ? p.nom : ''));
  if (r === 'annule') return;
  f.env = Date.now();
  sauverFiches();
  rafraichir3();
  rafraichirAcc();
  if (r === 'partage') {
    ouvrirFiche(f);
    messageFiche('Envoyé. Le message est aussi copié, au cas où ton Claude ne le verrait pas.');
  } else envoyerFicheEtapes(f, true);
}
// « Envoyer à ton Claude » d'avant (sans partage) : 1. l'image (enregistrer ou partager ; son nom porte le code), 2. la page d'envoi
function envoyerFicheEtapes(f, deja) {
  feuilleM('Envoyer à ton Claude', c => {
    texteM(
      c,
      (deja ? 'L’image est enregistrée et le message pour ton Claude est copié : colle-les dans ta conversation avec lui. Ou bien : ' : '') +
        '1. Enregistre l’image (son nom porte le code ' + f.code + '). 2. Ouvre la page d’envoi et dépose-la. 3. Dis à ton Claude le code de la fiche.'
    ).className = 'mmgris';
    const b = boutonIc('telecharger', 'Enregistrer ou partager l’image', false, async () => {
      let blob = null;
      try {
        blob = await imageFiche(f);
      } catch (_) {}
      if (!blob) return messageFiche('L’image n’est pas sur ce téléphone.');
      partagerImage(blob, nomImageFiche(f, blob));
    });
    b.id = 'mmfimage';
    c.appendChild(b);
    const tx = cree('span', 'mmtx');
    tx.append(cree('b', '', 'Ouvrir la page d’envoi'), cree('span', '', 'Le dossier des dessins, sur GitHub'));
    const a = lienAcc('mmgros', LIEN_DESSIN, ico('envoi'), tx, ico('sortie', 'mmfin'));
    a.id = 'mmflien';
    c.appendChild(a);
    c.appendChild(codeFicheBloc(f));
    c.appendChild(cree('p', 'mmerreur', ''));
    c.appendChild(bouton('Retour à la fiche', false, () => ouvrirFiche(f)));
  });
}
function supprimerFiche(f) {
  feuilleM('Supprimer « ' + f.nom + ' » ?', c => {
    texteM(c, 'La fiche et sa photo quittent ce téléphone. Un dessin de Planche reste dans Planche.');
    const oui = bouton(
      'Oui, supprimer la fiche',
      false,
      () => {
        const i = FICHES.indexOf(f);
        if (i >= 0) FICHES.splice(i, 1);
        sauverFiches();
        for (const p of RG.projets) p.m = p.m.filter(r => r !== 'f:' + f.code);
        sauverRG();
        if (f.de === 'photo') baseFiches('readwrite', s => s.delete(f.code)).catch(() => {});
        fermerM();
        rafraichir3();
        rafraichirAcc();
      },
      'danger'
    );
    oui.id = 'mmsupprimer';
    c.appendChild(oui);
    c.appendChild(bouton('Annuler', false, () => ouvrirFiche(f)));
  });
}

// étape 11 : « Voir le dessin » dans le ⋯ du modèle (12-plus.js), sous son parcours : le dessin de Planche d'où vient sa fiche (rouvert dans
// Planche) ; sinon le croquis que le modèle nomme (origine.dessin, .dessins : Comparer le montre en AVANT) ; sinon rien
function ligneVoirDessin(it) {
  if (!it) return null;
  const page = it.lot ? it.page : PAGE,
    ff = F3.pourModele(page + '|' + it.id);
  if (ff && ff.de === 'dessin' && ff.d) {
    chargerPlanche();
    const d = dessinPlanche(ff.d);
    return ligneAcc({
      titre: 'Voir le dessin',
      sous: (d ? d.titre : ff.nom) + ' · fiche ' + ff.code,
      tuile: imgPlanche(d),
      id: 'pvoirdessin',
      cls: 'f3voir',
      fn: () => {
        noterEcran();
        versPlanche('&d=' + encodeURIComponent(ff.d));
      }
    });
  }
  const L = croquisNommes(fonctionAv(page, cleModele(it)));
  if (!L.length) return null;
  return ligneAcc({
    titre: 'Voir le dessin',
    sous: nomCroquis(L[0]) + ' · AVANT dans Comparer',
    img: L[0],
    id: 'pvoirdessin',
    cls: 'f3voir',
    fn: () => {
      fermerPlus();
      entrerComparer();
    }
  });
}

// ---------------------------------------------------------------- la feuille « Nouveau modèle »
// les projets qu'on peut choisir : « Tout » (dans Tout seulement), les trois îles, ses projets ; celui de la page d'abord
function choixProjets() {
  const L = [];
  if (enTout()) L.push({ v: TOUT, nom: 'Tout' });
  for (const p of Object.keys(PAGES_NOM)) L.push({ v: p, nom: PAGES_NOM[p] });
  for (const p of RG.projets) L.push({ v: 'p:' + p.id, nom: p.nom });
  return L;
}
function feuilleNouveauModele() {
  if (accOuvert() || R.on || SC.on || CP.on) return;
  if (VOLET.modif) sortirModif3();
  const C = (P3.C || categories3()).filter(k => k.g !== RECENT);
  let projet = enTout() ? TOUT : P3.ctx || PAGE,
    cat = P3.cat !== RECENT && C.some(k => k.g === P3.cat) ? P3.cat : catDuModele3(C, courant3()) || (C[0] || { g: '' }).g;
  let champ = null;
  feuilleM('Nouveau modèle', c => {
    c.classList.add('mmnouveau');
    // le projet et la catégorie : « Projet : Tout · Catégorie : Héros » (on peut les changer)
    const ligne = cree('div', 'mmchoix');
    const choix = (id, titre, L, val, fn) => {
      // le texte se lit sur la ligne grise ; la liste du téléphone (le vrai <select>, invisible) couvre toute la zone à toucher
      const l = cree('label', 'mmsel');
      const v = cree('b', 'mmval');
      l.append(cree('span', '', titre + ' : '), v, ico('bas'));
      const s = cree('select');
      s.id = id;
      s.setAttribute('aria-label', titre);
      for (const o of L) {
        const x = cree('option', '', o.nom);
        x.value = o.v;
        if (o.v === val) x.selected = true;
        s.appendChild(x);
      }
      const voir = () => (v.textContent = (s.selectedOptions[0] || { textContent: '' }).textContent);
      s.addEventListener('change', () => {
        voir();
        fn(s.value);
      });
      voir();
      l.appendChild(s);
      return l;
    };
    const cats = C.map(k => ({ v: k.g, nom: k.nom }));
    ligne.append(
      choix('mmnprojet', 'Projet', choixProjets(), projet, v => (projet = v)),
      choix('mmncat', 'Catégorie', cats.length ? cats : [{ v: 'Créatures', nom: 'Créatures' }], cat, v => (cat = v))
    );
    c.appendChild(ligne);
    titreSection(c, 'Nom');
    champ = champNom(c, '', 'Nom du modèle', 'Nom du modèle');
    titreSection(c, 'Pour commencer');
    const grosse = (ic, titre, sous, id, fn) => {
      const tx = cree('span', 'mmtx');
      tx.append(cree('b', '', titre), cree('span', '', sous));
      const b = btnAcc('mmgros', null, ico(ic), tx);
      b.id = id;
      if (fn) b.addEventListener('click', fn);
      c.appendChild(b);
      return b;
    };
    // ce qu'il faut pour créer : le nom (sinon le champ se signale), le projet, la catégorie
    const lire = () => {
      const nom = champ.lire();
      if (!nom) return null;
      const k = C.find(x => x.g === cat);
      return { nom, projet, g: cat, cat: k ? k.nom : cat, ctx: ctx3() };
    };
    grosse('cube', 'Monde 3D vierge', 'L’éditeur s’ouvre vide : ajoute cubes, boules…', 'mmnvierge', () => {
      const o = lire();
      if (o) creerVierge(o);
    });
    // la photo : deux boutons sous sa ligne (l'appareil photo, la galerie)
    const ph = grosse('camera', 'Partir d’une photo', 'Ton Claude en fera un modèle 3D', 'mmnphoto', null);
    ph.classList.add('mmtete');
    ph.addEventListener('click', () => {
      if (lire()) $('#mmnpgalerie').click();
    });
    const deux = cree('div', 'mmdeux');
    for (const [id, ic, t, cap] of [
      ['mmnpprendre', 'camera', 'Prendre', true],
      ['mmnpgalerie', 'image', 'Galerie', false]
    ]) {
      const inp = cree('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      if (cap) inp.setAttribute('capture', 'environment');
      inp.hidden = true;
      inp.id = id + 'f';
      inp.addEventListener('change', () => {
        const fi = inp.files && inp.files[0],
          o = lire();
        inp.value = '';
        if (fi && o) creerFichePhoto(o, fi);
      });
      const b = btnAcc('mmpetit', () => {
        if (lire()) inp.click();
      }, ico(ic), cree('span', '', t));
      b.id = id;
      deux.append(b, inp);
    }
    c.appendChild(deux);
    grosse('crayon', 'Importer un dessin 2D', 'Un dessin déjà fait dans Planche', 'mmndessin', () => {
      const o = lire();
      if (o) choisirDessin(o);
    });
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
  } catch (_) {}
}
// le projet choisi : l'île où la chose vit, et le projet où la ranger (« Tout » : cette île, aucun projet)
function lieuDe(o) {
  if (o.projet.startsWith('p:')) return { page: PAGE, p: projetDe(o.projet.slice(2)) };
  return { page: PAGES_NOM[o.projet] ? o.projet : PAGE, p: null };
}
// 1. un monde vierge : le modèle, puis l'éditeur en mode Retoucher (sur sa page, si c'est une autre île)
function creerVierge(o) {
  const { page, p } = lieuDe(o),
    v = { k: 'v.' + idPlanche(), nom: o.nom, page, cat: o.cat, q: Date.now() };
  VIERGES.push(v);
  sauverVierges();
  const r = page + '|' + v.k;
  if (p) basculerProjet(p, r, v.nom);
  // une catégorie créée sur ce téléphone : il y est rangé
  if (o.g && o.g.startsWith('c:') && page === PAGE) {
    (TU.m[o.ctx] = TU.m[o.ctx] || {})[r] = o.g;
    sauverTU();
  }
  fermerM();
  if (page !== PAGE) return allerA(page, 'm=' + encodeURIComponent(v.k), 'retouche');
  const it = enregistrerVierge(v);
  RG.statut[r] = 'idee';
  sauverRG();
  P3.C = null;
  P3.cat = '';
  afficher(it, { recentrer: true });
  rafraichir3();
  suivre3(it);
  if (!entrerRetouche()) ouvrirEditeur();
}
// 2. une photo : la fiche en attente (la photo gardée sur le téléphone), puis sa fiche
async function creerFichePhoto(o, fichier) {
  const f = nouvelleFiche(o, 'photo');
  try {
    await garderPhoto(f.code, fichier);
  } catch (e) {
    erreurs.push('photo : ' + (e && e.message));
  }
  f.vig = await reduire(fichier);
  finirFiche(f);
}
// 3. un dessin de Planche : la galerie de ses dessins, puis la fiche liée au dessin choisi
function choisirDessin(o) {
  chargerPlanche(true);
  const remplir = () =>
    feuilleM('Importer un dessin 2D', c => {
      c.classList.add('mmdessins');
      const L = PL.items;
      if (!L) {
        texteM(c, 'Ouverture de Planche…').className = 'mmgris';
        setTimeout(() => !$('#mmenu').hidden && $('#mmdessins-attente') && remplir(), 300);
        c.appendChild(cree('span', '', '')).id = 'mmdessins-attente';
        return;
      }
      if (!L.length) texteM(c, 'Aucun dessin dans Planche sur ce téléphone pour l’instant.').className = 'mmgris';
      const g = cree('div', 'mmgalerie');
      for (const d of L.slice().sort((a, b) => b.q - a.q)) {
        const b = btnAcc('mmdessin', () => {
          const f = nouvelleFiche(o, 'dessin');
          f.d = d.id;
          finirFiche(f);
        }, imgPlanche(d), cree('span', '', d.titre));
        b.dataset.d = d.id;
        b.setAttribute('aria-label', 'Importer « ' + d.titre + ' »');
        g.appendChild(b);
      }
      c.appendChild(g);
      c.appendChild(bouton('Retour', false, feuilleNouveauModele));
    });
  remplir();
}
function nouvelleFiche(o, de) {
  const { page, p } = lieuDe(o);
  return { code: codeFiche(), nom: o.nom, de, page, projet: p ? p.id : '', cat: o.cat, g: o.g, ctx: o.ctx, q: Date.now(), p };
}
function finirFiche(f) {
  const p = f.p;
  delete f.p;
  FICHES.push(f);
  if (!sauverFiches()) {
    f.vig = '';
    sauverFiches();
  }
  if (p) basculerProjet(p, 'f:' + f.code, f.nom);
  P3.C = null;
  P3.cat = '';
  rafraichir3();
  // la liste montre la catégorie de la fiche (sa ligne y est)
  const k = categories3().find(x => x.g !== RECENT && x.L.some(e => e.f === f));
  if (k && P3.cat !== k.g) {
    P3.cat = k.g;
    rafraichir3();
  }
  rafraichirAcc();
  ouvrirFiche(f);
}
