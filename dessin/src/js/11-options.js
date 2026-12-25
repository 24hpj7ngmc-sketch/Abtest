// Les options d'un modèle : dans la liste, un appui long sur le modèle, ou son bouton ⋯, ouvre une feuille d'options :
// pour tous les modèles, favori, Ajouter au projet (Retirer du projet, dans la liste d'un projet), statut, ajouter à la scène, comparer,
// retoucher (rangement : 11-ranger.js) ; depuis le 03/12 (étape 3), au style pro : des icônes au trait, plus d'émoji ;
// pour les nouveaux modèles du dessinateur (groupe « Propositions : nouveaux modèles ») en plus : Renommer, Supprimer (avec confirmation).
// Renommer change le nom montré (liste, nom sur la vue, recherche) sur ce téléphone seulement (localStorage « atelier.noms »,
// { clé: nom }) ; « Remettre le nom d'origine » l'efface. Pour le changer pour tous : son Claude change MODELS[k].nom.
// Supprimer le retire de la liste sur ce téléphone seulement (localStorage « atelier.supprimes ») ; ⋯ (sur la vue) → « Modèles
// supprimés » le remet. Le fichier reste dans le dépôt : pour l'enlever pour de bon, le dessinateur le dit à son Claude.
// Les options de ses modèles à lui sont dans OPTIONS_MODELE ({ nom, cls, fn(it) }). Ici aussi : les feuilles des projets (ajouter, créer,
// renommer, couleur, supprimer) et celle d'un modèle rangé depuis une autre page.
let SUPPR = new Set();
try {
  SUPPR = new Set(JSON.parse(localStorage.getItem('atelier.supprimes') || '[]'));
} catch (_) {}
function sauverSuppr() {
  try {
    localStorage.setItem('atelier.supprimes', JSON.stringify([...SUPPR]));
  } catch (_) {}
}
const estSupprime = it => SUPPR.has(it.id);
const aOptions = it => it.groupe === 'Propositions : nouveaux modèles';
const estMien = aOptions;
// les noms donnés par le dessinateur : it.n0 garde le nom d'origine, it.n est le nom montré partout
let NOMS = {};
try {
  NOMS = JSON.parse(localStorage.getItem('atelier.noms') || '{}') || {};
} catch (_) {}
for (const it of TOUS) {
  it.n0 = it.n;
  if (aOptions(it) && typeof NOMS[it.id] === 'string' && NOMS[it.id].trim()) it.n = NOMS[it.id];
}
function sauverNoms() {
  try {
    localStorage.setItem('atelier.noms', JSON.stringify(NOMS));
  } catch (_) {}
}
const OPTIONS_MODELE = [
  { nom: 'Renommer ce modèle', ic: 'crayon', fn: it => renommerM(it) },
  { nom: 'Supprimer ce modèle', ic: 'corbeille', cls: 'danger', fn: it => confirmerSuppr(it) }
];

// un bouton de feuille avec son icône au trait (12-icones.js) devant le texte (03/12, étape 3 : plus d'émoji)
function boutonIc(ic, txt, on, fn, cls) {
  const b = bouton('', on, fn, cls);
  b.append(ico(ic), cree('span', 'mmtx', txt));
  return b;
}
// la feuille qui monte du bas (comme « Plus »), par-dessus la liste
function feuilleM(titre, remplir) {
  // une idée ouverte (13-carnet.js) garde son texte
  fermerIdee(true);
  $('#mmtitre').textContent = titre;
  const c = $('#mmcorps');
  c.innerHTML = '';
  remplir(c);
  $('#mmenu').hidden = false;
  c.scrollTop = 0;
  caleClavier();
}
function fermerM() {
  fermerIdee(true);
  const a = document.activeElement;
  if (a && a.blur && $('#mmenu').contains(a)) a.blur();
  $('#mmenu').hidden = true;
  caleClavier();
}
// le clavier du téléphone cache le bas de l'écran : la feuille monte juste au-dessus (visualViewport), et rétrécit s'il le faut
function caleClavier() {
  const v = window.visualViewport,
    f = $('#mmfeuille');
  const bas = v && !$('#mmenu').hidden ? Math.max(0, Math.round(window.innerHeight - v.offsetTop - v.height)) : 0;
  f.style.bottom = bas > 1 ? bas + 'px' : '';
  f.style.maxHeight = bas > 1 ? Math.round(v.height * 0.9) + 'px' : '';
}
if (window.visualViewport) for (const n of ['resize', 'scroll']) window.visualViewport.addEventListener(n, caleClavier);
const texteM = (c, t) => {
  const p = document.createElement('p');
  p.textContent = t;
  c.appendChild(p);
  return p;
};
function ouvrirOptions(it) {
  feuilleM(it.n, c => {
    // d'où il vient : son parcours (12-origine.js)
    c.appendChild(blocParcours(parcoursModele(it), 'mmparcours'));
    const fav = estFav(it);
    c.appendChild(
      boutonIc('etoile', fav ? 'Retirer des favoris' : 'Ajouter aux favoris', fav, () => {
        basculerFav(it);
        apresRangement();
        ouvrirOptions(it);
      })
    );
    boutonRetirer(c, refM(it));
    boutonProjets(c, refM(it), it.n);
    // sa catégorie, sur ce téléphone (étape 4 : 12-volet.js)
    const cat = boutonIc('calques', 'Changer de catégorie…', false, () => changerCategorie(entreeDe(it)));
    cat.id = 'mmcategorie';
    c.appendChild(cat);
    const st = cree('div', 'statuts');
    st.appendChild(cree('span', '', 'Statut'));
    const cur = statutDe(it);
    for (const [s, nom, coul] of STATUTS) {
      const b = bouton(nom, cur === s, () => {
        mettreStatut(it, s);
        apresRangement();
        ouvrirOptions(it);
      });
      b.style.setProperty('--st', coul);
      st.appendChild(b);
    }
    c.appendChild(st);
    c.appendChild(
      boutonIc('calques', 'Ajouter à la scène', false, () => {
        fermerM();
        fermerListe();
        if (accOuvert()) fermerAccueil();
        ajouterAScene(it, { lvl: it.ex ? 1 : it.t === 'bat' || it.t === 'niv' ? 1 : undefined });
      })
    );
    c.appendChild(
      boutonIc('comparer', 'Comparer avant / pendant / après', false, () => {
        fermerM();
        fermerListe();
        if (accOuvert()) fermerAccueil();
        if (S.it !== it) afficher(it, { recentrer: true });
        entrerComparer();
      })
    );
    // Retoucher (03/12 : il était sur la carte « Ton modèle » de l'ancien accueil) : la 3D du modèle, puis le mode Retoucher (comme
    // Comparer et Ajouter à la scène, il ouvre d'abord l'éditeur de la page 3D : 12-page3d.js)
    const re = boutonIc('outil', 'Retoucher ce modèle (pièces et points)', false, () => {
      fermerM();
      fermerListe();
      if (accOuvert()) fermerAccueil();
      if ((CHG.it || S.it) !== it) ouvrirModele(it, { recentrer: true }, () => entrerRetouche());
      else entrerRetouche();
    });
    re.id = 'mmretoucher';
    re.disabled = !renderer;
    c.appendChild(re);
    if (estMien(it)) for (const o of OPTIONS_MODELE) c.appendChild(boutonIc(o.ic, o.nom, false, () => o.fn(it), o.cls));
  });
}
// après un changement de rangement : la liste se refait (si elle est ouverte), et la page de l'accueil ouverte (13-accueil.js)
function apresRangement() {
  if (!$('#liste').hidden) remplirListe($('#chercher').value);
  rafraichirAcc();
  rafraichir3();
}
// un modèle rangé depuis une autre page : l'ouvrir là-bas, ou le retirer du rangement
function optionsAilleurs(e) {
  feuilleM(e.n, c => {
    texteM(c, 'Ce modèle est sur la page « ' + (PAGES_NOM[e.page] || e.page) + ' ».');
    c.appendChild(bouton('Ouvrir « ' + e.n + ' »', false, () => allerA(e.page, 'm=' + encodeURIComponent(e.id))));
    if (RG.fav.includes(e.r))
      c.appendChild(
        boutonIc('etoile', 'Retirer des favoris', false, () => {
          RG.fav = RG.fav.filter(x => x !== e.r);
          sauverRG();
          fermerM();
          apresRangement();
        })
      );
    boutonRetirer(c, e.r);
    boutonProjets(c, e.r, e.n);
    if (RG.statut[e.r])
      c.appendChild(
        bouton('Enlever le statut', false, () => {
          delete RG.statut[e.r];
          sauverRG();
          fermerM();
          apresRangement();
        })
      );
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}
// le projet dont la liste est ouverte dans l'accueil (13-accueil-liste.js) ou sur la page 3D (12-page3d.js), ou null
const projetOuvert = () =>
  accOuvert()
    ? ACC.page === 'liste' && ACC.filtre.startsWith('p:')
      ? projetDe(ACC.filtre.slice(2))
      : null
    : P3.ctx
      ? projetDe(P3.ctx.slice(2))
      : null;
// « Retirer du projet » quand on est dans la liste de ce projet (r : la référence de la chose)
function boutonRetirer(c, r) {
  const p = projetOuvert();
  if (!p || !p.m.includes(r)) return;
  const b = boutonIc('fermer', 'Retirer du projet « ' + p.nom + ' »', false, () => {
    basculerProjet(p, r);
    fermerM();
    apresRangement();
  });
  b.id = 'mmretirer';
  c.appendChild(b);
}
// « Ajouter au projet… » : la liste des projets (✓ = la chose y est ; toucher l'y met ou l'en retire), et « Nouveau projet »
function boutonProjets(c, r, nom) {
  const n = RG.projets.filter(p => p.m.includes(r)).length;
  const b = boutonIc('dossier', 'Ajouter au projet' + (n ? ' (dans ' + n + ')' : '') + '…', false, () => ajouterAuProjet(r, nom));
  b.id = 'mmprojet';
  c.appendChild(b);
}
function ajouterAuProjet(r, nom) {
  feuilleM('Ajouter « ' + nom + ' » à un projet', c => {
    if (!RG.projets.length) texteM(c, 'Pas encore de projet : crée le premier (par exemple « Créatures » ou « À montrer à Grand Dieu tout-puissant »).');
    for (const p of RG.projets) {
      const dedans = p.m.includes(r);
      const b = boutonIc(dedans ? 'coche' : 'dossier', p.nom + ' (' + p.m.length + ')', dedans, () => {
        basculerProjet(p, r, nom);
        apresRangement();
        ajouterAuProjet(r, nom);
      });
      b.classList.add('mmprojet');
      b.style.setProperty('--pc', couleurProjet(p));
      b.dataset.p = p.id;
      c.appendChild(b);
    }
    c.appendChild(
      boutonIc('plus', 'Nouveau projet', false, () =>
        creerProjetPuis(p => {
          basculerProjet(p, r, nom);
          apresRangement();
          ajouterAuProjet(r, nom);
        })
      )
    );
    c.appendChild(boutonIc('coche', 'C’est bon', false, fermerM, 'oui'));
  });
}
// créer un projet (ou, avec p0, le renommer et changer sa couleur) : son nom (le clavier s'ouvre) et une couleur parmi six
function creerProjetPuis(suite, p0) {
  const champ = cree('input');
  let coul = p0 ? p0.coul : RG.projets.length % 6;
  feuilleM(p0 ? 'Renommer le projet' : 'Nouveau projet', c => {
    champ.type = 'text';
    champ.id = 'mmnom';
    champ.value = p0 ? p0.nom : '';
    champ.placeholder = 'Nom du projet';
    champ.maxLength = 40;
    champ.autocomplete = 'off';
    champ.setAttribute('autocapitalize', 'sentences');
    champ.setAttribute('enterkeyhint', 'done');
    champ.setAttribute('aria-label', 'Nom du projet');
    c.appendChild(champ);
    const g = cree('div', 'mmcouleurs');
    g.setAttribute('role', 'radiogroup');
    g.setAttribute('aria-label', 'Couleur du projet');
    COULEURS_PROJET.forEach(([nom, hex], i) => {
      const b = bouton('', i === coul, () => {
        coul = i;
        for (const x of g.children) x.classList.toggle('on', x === b);
      });
      b.style.setProperty('--pc', hex);
      b.setAttribute('aria-label', 'Couleur ' + nom);
      b.dataset.c = i;
      g.appendChild(b);
    });
    c.appendChild(g);
    // la limite de cette étape, dite une fois, à la création
    if (!p0) texteM(c, 'Pour l’instant, un projet reste sur ce téléphone : il ne se partage pas encore avec un autre téléphone.').className = 'mmgris';
    const valider = () => {
      const v = champ.value.replace(/\s+/g, ' ').trim();
      if (!v) return champ.focus();
      let p = p0;
      if (p) {
        p.nom = v;
        p.coul = coul;
        sauverRG();
      } else p = nouveauProjet(v, coul);
      fermerM();
      suite(p);
    };
    champ.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        valider();
      }
    });
    const ok = boutonIc('coche', p0 ? 'Enregistrer' : 'Créer le projet', false, valider, 'oui');
    ok.id = 'mmcreer';
    c.appendChild(ok);
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
  } catch (_) {}
}
// les options d'un projet : renommer et changer sa couleur, le supprimer (avec confirmation)
function optionsProjet(p) {
  if (!p) return;
  feuilleM(p.nom, c => {
    texteM(c, p.m.length + ' élément' + (p.m.length > 1 ? 's' : '') + ' dans ce projet (sur ce téléphone).');
    c.appendChild(bouton('Renommer, changer la couleur', false, () => creerProjetPuis(() => apresRangement(), p)));
    const sup = bouton('Supprimer ce projet', false, () =>
      feuilleM('Supprimer « ' + p.nom + ' » ?', c2 => {
        texteM(c2, 'Le projet disparaît. Ce qu’il contient n’est pas supprimé : les modèles, les dessins et les scènes restent.');
        const oui = bouton('Oui, supprimer le projet', false, () => {
          supprimerProjet(p);
          if (LST.filtre === 'p:' + p.id) LST.filtre = 'tout';
          if (ACC.filtre === 'p:' + p.id) {
            ACC.filtre = 'tout';
            if (accOuvert() && ACC.page === 'liste') ACC.page = 'biblio';
          }
          fermerM();
          apresRangement();
        }, 'danger');
        oui.id = 'mmsupprimer';
        c2.appendChild(oui);
        c2.appendChild(bouton('Annuler', false, fermerM));
      })
    );
    sup.id = 'mmsupprojet';
    c.appendChild(sup);
    c.appendChild(bouton('Fermer', false, fermerM));
  });
}
// Renommer : un champ avec le nom actuel (le clavier s'ouvre), « Enregistrer le nom » ou la touche Entrée du clavier
function renommerM(it) {
  const champ = document.createElement('input');
  feuilleM('Renommer ce modèle', c => {
    champ.type = 'text';
    champ.id = 'mmnom';
    champ.value = it.n;
    champ.maxLength = 60;
    champ.autocomplete = 'off';
    champ.setAttribute('autocapitalize', 'sentences');
    champ.setAttribute('enterkeyhint', 'done');
    champ.setAttribute('aria-label', 'Nouveau nom du modèle');
    c.appendChild(champ);
    const ok = boutonIc('coche', 'Enregistrer le nom', false, () => valider(), 'oui');
    const valider = () => {
      const v = champ.value.replace(/\s+/g, ' ').trim();
      if (v) nommer(it, v);
      else champ.focus();
    };
    champ.addEventListener('input', () => {
      ok.disabled = !champ.value.trim();
    });
    champ.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        valider();
      }
    });
    c.appendChild(ok);
    texteM(c, 'Le nouveau nom se voit sur ce téléphone. Pour le changer aussi pour les autres, dis-le à ton Claude.');
    if (it.n !== it.n0)
      c.appendChild(boutonIc('annuler', 'Remettre le nom d’origine (« ' + it.n0 + ' »)', false, () => nommer(it, it.n0)));
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  // dans le même toucher, pour que le téléphone ouvre son clavier
  try {
    champ.focus();
    champ.select();
  } catch (_) {}
}
function nommer(it, v) {
  const avant = it.n;
  if (v === it.n0) delete NOMS[it.id];
  else NOMS[it.id] = v;
  it.n = v;
  sauverNoms();
  fermerM();
  // le nom sur la vue (page 3D)
  if (S.it === it && $('#nom').textContent === avant) $('#nom').textContent = v;
  apresRangement();
}
function confirmerSuppr(it) {
  feuilleM('Supprimer ce modèle ?', c => {
    texteM(c, '« ' + it.n + ' » va disparaître de ta liste, sur ce téléphone.');
    texteM(
      c,
      'Tu pourras le remettre : ⋯ en bas à gauche de la vue, puis « Modèles supprimés ». Pour l’enlever aussi pour les autres, dis-le à ton Claude.'
    );
    c.appendChild(bouton('Oui, supprimer', false, () => supprimer(it), 'danger'));
    c.appendChild(bouton('Annuler', false, fermerM));
  });
}
function supprimer(it) {
  SUPPR.add(it.id);
  sauverSuppr();
  fermerM();
  // le modèle affiché disparaît : on montre le premier modèle qui reste
  if (S.it === it) {
    const r = TOUS.find(i => !estSupprime(i));
    if (r) afficher(r, { recentrer: true });
  }
  apresRangement();
}
function ouvrirSupprimes() {
  fermerPlus();
  feuilleM('Modèles supprimés', c => {
    const L = TOUS.filter(estSupprime);
    if (!L.length) {
      texteM(c, 'Aucun modèle supprimé.');
      return;
    }
    texteM(c, 'Ils sont cachés sur ce téléphone. Touche un modèle pour le remettre dans la liste.');
    for (const it of L)
      c.appendChild(
        boutonIc('annuler', 'Remettre « ' + it.n + ' »', false, () => {
          SUPPR.delete(it.id);
          sauverSuppr();
          apresRangement();
          if (SUPPR.size) ouvrirSupprimes();
          else fermerM();
        })
      );
  });
}
// un appui long (une demi-seconde sans bouger) sur un bouton : fn() au lieu du toucher normal. Le toucher qui suit
// (au lever du doigt) est avalé, où qu'il tombe : ni le modèle, ni le fond de la feuille, ni un de ses boutons
let avaler = 0;
document.addEventListener(
  'click',
  e => {
    if (avaler && Date.now() - avaler < 1500) {
      avaler = 0;
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  },
  true
);
function appuiLong(el, fn) {
  let t = null,
    x = 0,
    y = 0;
  const stop = () => {
    clearTimeout(t);
    t = null;
  };
  el.addEventListener('pointerdown', e => {
    avaler = 0;
    x = e.clientX;
    y = e.clientY;
    stop();
    t = setTimeout(() => {
      t = null;
      avaler = Date.now();
      try {
        if (navigator.vibrate) navigator.vibrate(15);
      } catch (_) {}
      fn();
    }, 500);
  });
  el.addEventListener('pointermove', e => {
    if (t && Math.hypot(e.clientX - x, e.clientY - y) > 10) stop();
  });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, stop);
  el.addEventListener('contextmenu', e => e.preventDefault());
}
$('#mmferme').addEventListener('click', fermerM);
$('#mmfond').addEventListener('click', fermerM);
