// Les options d'un modèle du dessinateur (ses nouveaux modèles, groupe « Propositions : nouveaux modèles ») : dans la liste,
// un appui long sur le modèle, ou son bouton ⋯, ouvre une feuille d'options. Pour l'instant : Supprimer (avec confirmation).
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
const OPTIONS_MODELE = [{ nom: '🗑 Supprimer ce modèle', cls: 'danger', fn: it => confirmerSuppr(it) }];

// la feuille qui monte du bas (comme « Plus »), par-dessus la liste
function feuilleM(titre, remplir) {
  $('#mmtitre').textContent = titre;
  const c = $('#mmcorps');
  c.innerHTML = '';
  remplir(c);
  $('#mmenu').hidden = false;
  c.scrollTop = 0;
}
function fermerM() {
  $('#mmenu').hidden = true;
}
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
