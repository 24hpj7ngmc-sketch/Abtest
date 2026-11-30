// Les options d'un modèle du dessinateur (ses nouveaux modèles, groupe « Propositions : nouveaux modèles ») : dans la liste,
// un appui long sur le modèle, ou son bouton ⋯, ouvre une feuille d'options : Renommer, Supprimer (avec confirmation).
// Renommer change le nom montré (liste, barre du haut, recherche) sur ce téléphone seulement (localStorage « atelier.noms »,
// { clé: nom }) ; « Remettre le nom d'origine » l'efface. Pour le changer pour tous : son Claude change MODELS[k].nom.
// Supprimer le retire de la liste sur ce téléphone seulement (localStorage « atelier.supprimes ») ; ⋯ Plus → « Modèles
// supprimés » le remet. Le fichier reste dans le dépôt : pour l'enlever pour de bon, le dessinateur le dit à son Claude.
// D'autres options viendront : les ajouter dans OPTIONS_MODELE ({ nom, cls, fn(it) }).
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
    for (const o of OPTIONS_MODELE) c.appendChild(bouton(o.nom, false, () => o.fn(it), o.cls));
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
    if (it.n !== it.n0) c.appendChild(bouton('↩ Remettre le nom d’origine (« ' + it.n0 + ' »)', false, () => nommer(it, it.n0)));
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
  if (!$('#liste').hidden) remplirListe($('#chercher').value);
}
function confirmerSuppr(it) {
  feuilleM('Supprimer ce modèle ?', c => {
    texteM(c, '« ' + it.n + ' » va disparaître de ta liste, sur ce téléphone.');
    texteM(c, 'Tu pourras le remettre : ⋯ Plus → « Modèles supprimés ». Pour l’enlever aussi pour les autres, dis-le à ton Claude.');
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
  if (!$('#liste').hidden) remplirListe($('#chercher').value);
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
