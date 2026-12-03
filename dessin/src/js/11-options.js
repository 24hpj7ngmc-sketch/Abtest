// Les options d'un modèle : dans la liste, un appui long sur le modèle, ou son bouton ⋯, ouvre une feuille d'options :
// pour tous les modèles, ⭐ favori, 📁 ranger dans un dossier, statut, 🎬 ajouter à la scène, ⇆ comparer, 🛠 retoucher (rangement : 11-ranger.js) ;
// pour les nouveaux modèles du dessinateur (groupe « Propositions : nouveaux modèles ») en plus : Renommer, Supprimer (avec confirmation).
// Renommer change le nom montré (liste, barre du haut, recherche) sur ce téléphone seulement (localStorage « atelier.noms »,
// { clé: nom }) ; « Remettre le nom d'origine » l'efface. Pour le changer pour tous : son Claude change MODELS[k].nom.
// Supprimer le retire de la liste sur ce téléphone seulement (localStorage « atelier.supprimes ») ; ⋯ Plus → « Modèles
// supprimés » le remet. Le fichier reste dans le dépôt : pour l'enlever pour de bon, le dessinateur le dit à son Claude.
// Les options de ses modèles à lui sont dans OPTIONS_MODELE ({ nom, cls, fn(it) }). Ici aussi : les feuilles des dossiers (créer, renommer,
// icône, supprimer) et celle d'un modèle rangé depuis une autre page.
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
  { nom: '🏷 Renommer ce modèle', fn: it => renommerM(it) },
  { nom: '🗑 Supprimer ce modèle', cls: 'danger', fn: it => confirmerSuppr(it) }
];

// la feuille qui monte du bas (comme « Plus »), par-dessus la liste
function feuilleM(titre, remplir) {
  $('#mmtitre').textContent = titre;
  const c = $('#mmcorps');
  c.innerHTML = '';
  remplir(c);
  $('#mmenu').hidden = false;
  c.scrollTop = 0;
  caleClavier();
}
function fermerM() {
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
    const fav = estFav(it);
    c.appendChild(
      bouton(fav ? '★ Retirer des favoris' : '⭐ Ajouter aux favoris', fav, () => {
        basculerFav(it);
        apresRangement();
        ouvrirOptions(it);
      })
    );
    const nd = RG.dossiers.filter(d => dansDossier(d, it)).length;
    c.appendChild(bouton('📁 Ranger dans un dossier' + (nd ? ' (' + nd + ')' : '') + '…', false, () => rangerDans(it)));
    const st = cree('div', 'statuts');
    st.appendChild(cree('span', '', 'Statut :'));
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
      bouton('🎬 Ajouter à la scène', false, () => {
        fermerM();
        fermerListe();
        if (accOuvert()) fermerAccueil();
        ajouterAScene(it, { lvl: it.ex ? 1 : it.t === 'bat' || it.t === 'niv' ? 1 : undefined });
      })
    );
    c.appendChild(
      bouton('⇆ Comparer avant / pendant / après', false, () => {
        fermerM();
        fermerListe();
        if (accOuvert()) fermerAccueil();
        if (S.it !== it) afficher(it, { recentrer: true });
        entrerComparer();
      })
    );
    // Retoucher (03/12 : il était sur la carte « Ton modèle » de l'ancien accueil) : la 3D du modèle, puis le mode Retoucher
    const re = bouton('🛠 Retoucher ce modèle (pièces et points)', false, () => {
      fermerM();
      fermerListe();
      if (accOuvert()) fermerAccueil();
      if ((CHG.it || S.it) !== it) ouvrirModele(it, { recentrer: true }, () => entrerRetouche());
      else entrerRetouche();
    });
    re.id = 'mmretoucher';
    re.disabled = !renderer;
    c.appendChild(re);
    if (estMien(it)) for (const o of OPTIONS_MODELE) c.appendChild(bouton(o.nom, false, () => o.fn(it), o.cls));
  });
}
// après un changement de rangement : la liste se refait (si elle est ouverte), et la page de l'accueil ouverte (13-accueil.js)
function apresRangement() {
  if (!$('#liste').hidden) remplirListe($('#chercher').value);
  rafraichirAcc();
}
// un modèle rangé depuis une autre page : l'ouvrir là-bas, ou le retirer du rangement
function optionsAilleurs(e) {
  feuilleM(e.n, c => {
    texteM(c, 'Ce modèle est sur la page « ' + (PAGES_NOM[e.page] || e.page) + ' ».');
    c.appendChild(bouton('Ouvrir « ' + e.n + ' »', false, () => allerA(e.page, 'm=' + encodeURIComponent(e.id))));
    if (RG.fav.includes(e.r))
      c.appendChild(
        bouton('★ Retirer des favoris', false, () => {
          RG.fav = RG.fav.filter(x => x !== e.r);
          sauverRG();
          fermerM();
          apresRangement();
        })
      );
    for (const d of RG.dossiers.filter(d => d.m.includes(e.r)))
      c.appendChild(
        bouton('Retirer du dossier ' + d.ic + ' ' + d.nom, false, () => {
          d.m = d.m.filter(x => x !== e.r);
          sauverRG();
          fermerM();
          apresRangement();
        })
      );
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
// ranger un modèle : la liste des dossiers (✓ = il y est), et « Nouveau dossier »
function rangerDans(it) {
  feuilleM('Ranger « ' + it.n + ' »', c => {
    if (!RG.dossiers.length)
      texteM(c, 'Pas encore de dossier : crée le premier (par exemple « Créatures » ou « À montrer à Frédéric »).');
    for (const d of RG.dossiers) {
      const dedans = dansDossier(d, it);
      c.appendChild(
        bouton((dedans ? '✓ ' : '') + d.ic + ' ' + d.nom + ' (' + d.m.length + ')', dedans, () => {
          basculerDossier(d, it);
          apresRangement();
          rangerDans(it);
        })
      );
    }
    c.appendChild(
      bouton('＋ Nouveau dossier', false, () =>
        creerDossierPuis(d => {
          basculerDossier(d, it);
          apresRangement();
          rangerDans(it);
        })
      )
    );
    c.appendChild(bouton('✓ C’est bon', false, fermerM, 'oui'));
  });
}
// une icône au choix pour un dossier
function grilleIcones(choisie, fn) {
  const g = cree('div', 'icones');
  for (const ic of ICONES_DOSSIER) {
    const b = bouton(ic, ic === choisie, () => fn(ic));
    b.setAttribute('aria-label', 'Icône ' + ic);
    g.appendChild(b);
  }
  return g;
}
// créer un dossier : son nom (le clavier s'ouvre) et son icône
function creerDossierPuis(suite, d0) {
  const champ = cree('input');
  let ic = d0 ? d0.ic : '📁';
  feuilleM(d0 ? 'Renommer le dossier' : 'Nouveau dossier', c => {
    champ.type = 'text';
    champ.id = 'mmnom';
    champ.value = d0 ? d0.nom : '';
    champ.placeholder = 'Nom du dossier';
    champ.maxLength = 40;
    champ.autocomplete = 'off';
    champ.setAttribute('enterkeyhint', 'done');
    champ.setAttribute('aria-label', 'Nom du dossier');
    c.appendChild(champ);
    const g = grilleIcones(ic, v => {
      ic = v;
      for (const b of g.children) b.classList.toggle('on', b.textContent === v);
    });
    c.appendChild(g);
    const valider = () => {
      const v = champ.value.replace(/\s+/g, ' ').trim();
      if (!v) return champ.focus();
      let d = d0;
      if (d) {
        d.nom = v;
        d.ic = ic;
        sauverRG();
      } else d = nouveauDossier(v, ic);
      fermerM();
      suite(d);
    };
    champ.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        valider();
      }
    });
    c.appendChild(bouton(d0 ? '✓ Enregistrer' : '✓ Créer le dossier', false, valider, 'oui'));
    c.appendChild(bouton('Annuler', false, fermerM));
  });
  try {
    champ.focus();
  } catch (_) {}
}
function optionsDossier(d) {
  if (!d) return;
  feuilleM(d.ic + ' ' + d.nom, c => {
    texteM(c, d.m.length + ' modèle' + (d.m.length > 1 ? 's' : '') + ' dans ce dossier (sur ce téléphone).');
    c.appendChild(bouton('🏷 Renommer, changer l’icône', false, () => creerDossierPuis(() => apresRangement(), d)));
    c.appendChild(
      bouton('Effacer ce dossier', false, () =>
        feuilleM('Effacer « ' + d.nom + ' » ?', c2 => {
          texteM(c2, 'Le dossier disparaît ; ses modèles restent dans la liste.');
          c2.appendChild(
            bouton('Oui, effacer le dossier', false, () => {
              RG.dossiers = RG.dossiers.filter(x => x !== d);
              sauverRG();
              if (LST.filtre === 'd:' + d.id) LST.filtre = 'tout';
              fermerM();
              apresRangement();
            })
          );
          c2.appendChild(bouton('Annuler', false, fermerM));
        })
      )
    );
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
    const ok = bouton('✓ Enregistrer le nom', false, () => valider(), 'oui');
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
      c.appendChild(bouton('↩ Remettre le nom d’origine (« ' + it.n0 + ' »)', false, () => nommer(it, it.n0)));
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
  // la barre du haut : même préfixes (✏️, 🛠), nouveau nom
  const t = $('#nom').textContent;
  if (S.it === it && t.endsWith(avant)) $('#nom').textContent = t.slice(0, t.length - avant.length) + v;
  apresRangement();
}
function confirmerSuppr(it) {
  feuilleM('Supprimer ce modèle ?', c => {
    texteM(c, '« ' + it.n + ' » va disparaître de ta liste, sur ce téléphone.');
    texteM(
      c,
      'Tu pourras le remettre : ⋯ Plus → « Modèles supprimés ». Pour l’enlever aussi pour les autres, dis-le à ton Claude.'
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
        bouton('↩ Remettre « ' + it.n + ' »', false, () => {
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
