// D'où vient chaque chose (demandé par Frédéric le 03/12 : « des moyens de différencier : ce qui est fait à la main puis envoyé à l'app,
// fait dans l'app, généré par Claude »). Trois origines, chacune avec une icône au trait, un mot et une couleur (pas celles des statuts) :
// À la main (sable : dessiné sur papier ou ailleurs, puis envoyé), Dans l'appli (cyan : dessiné dans Planche, retouché, scène composée),
// Claude (violet : écrit en code par un Claude : les modèles du jeu, les propositions de dessin/modeles/, les Suggestions de Claude).
// Une chose a un parcours, dans l'ordre : « À la main → Claude → Retouché », « Dans l'appli (Planche) → Claude »…
// Pour un modèle : le champ MODELS['clé'].origine = { de: 'main' | 'app' | 'claude', dessin: 'divers/….jpg' } (le dessin d'origine, chemin
// dans dessin/images/ comme .dessins), sur une seule ligne, écrit par le Claude qui fait le modèle (LISEZMOI § 2) ; sinon, déduit : une
// proposition liée à un dessin (MODELS['clé'].dessins) = À la main → Claude ; un modèle du jeu, une Suggestion, une proposition sans dessin
// = Claude. Une retouche enregistrée (sur ce téléphone ou envoyée) ajoute « → Retouché ».
// Un dessin de Planche, une scène = Dans l'appli ; un dessin envoyé (dessin/images/) = À la main.
const ORIGINES = {
  main: { nom: 'À la main', coul: '#e0a96d', ic: 'main' },
  app: { nom: 'Dans l’appli', coul: '#38bdf8', ic: 'crayon' },
  claude: { nom: 'Claude', coul: '#a78bfa', ic: 'etincelle' }
};
// un pas du parcours : { o (l'origine), t (le texte montré) }
const pas = (o, t) => ({ o, t: t || ORIGINES[o].nom });
// le parcours d'un modèle de cette île
function parcoursModele(it) {
  let k = '';
  try {
    k = cleModele(it, { sel: {} });
  } catch (_) {}
  const f = (k && MODELS[k]) || {};
  const o = f.origine && ORIGINES[f.origine.de] ? f.origine.de : '';
  const L = [];
  if (o === 'main') L.push(pas('main'), pas('claude'));
  else if (o === 'app') L.push(pas('app', 'Dans l’appli (Planche)'), pas('claude'));
  else if (o === 'claude') L.push(pas('claude'));
  else if (estPropo(it) && Array.isArray(f.dessins) && f.dessins.length) L.push(pas('main'), pas('claude'));
  else L.push(pas('claude'));
  if (k && estRetouche(k)) L.push(pas('app', 'Retouché'));
  return L;
}
// une retouche enregistrée de ce modèle (sur ce téléphone, ou envoyée et publiée)
function estRetouche(k) {
  const vide = t => !t || !Object.values(t.variantes || {}).some(v => !videR(v));
  return !vide(RET.local[k]) || !vide(RET.depot[k]);
}
// le parcours d'une chose de la liste ou de « Reprendre » : un modèle (de cette île ; d'une autre île : Claude), un dessin de Planche,
// une scène (faite dans l'appli ; une scène partagée, comme « La rencontre », a été composée par Claude, puis peut-être modifiée ici),
// un dessin envoyé
function parcoursDe(e) {
  if (e.d !== undefined) return [pas('app', 'Dans l’appli (Planche)')];
  if (e.s && e.s.partagee)
    return e.s.mq
      ? [pas('claude', 'Claude (scène)'), pas('app', 'Modifiée dans l’appli')]
      : [pas('claude', 'Claude (scène)')];
  if (e.s) return [pas('app', 'Dans l’appli (scène)')];
  if (e.p) return [pas('main')];
  if (e.it) return parcoursModele(e.it);
  return [pas('claude')];
}
// l'origine d'une chose : le premier pas de son parcours
const origineDe = e => parcoursDe(e)[0].o;
// une origine en petit : son icône (et son mot, si mot) de sa couleur
function marqueOrigine(o, mot, cls) {
  const d = ORIGINES[o],
    s = cree('span', 'aori ' + (cls || ''));
  s.style.setProperty('--ori', d.coul);
  s.dataset.o = o;
  s.appendChild(ico(d.ic));
  if (mot) s.appendChild(cree('span', 'aorimot', d.nom));
  s.title = d.nom;
  return s;
}
// le parcours en entier : chaque pas avec son icône et son texte, séparés par →
function blocParcours(L, cls) {
  const b = cree('div', 'aparcours ' + (cls || ''));
  b.setAttribute('aria-label', 'Parcours : ' + L.map(x => x.t).join(', puis '));
  L.forEach((x, i) => {
    if (i) b.appendChild(cree('span', 'afl', '→'));
    const s = cree('span', 'apas');
    s.style.setProperty('--ori', ORIGINES[x.o].coul);
    s.dataset.o = x.o;
    s.appendChild(ico(ORIGINES[x.o].ic));
    s.appendChild(cree('span', '', x.t));
    b.appendChild(s);
  });
  return b;
}
// le parcours en icônes seules (les cartes de « Reprendre »)
function iconesParcours(L) {
  const b = cree('span', 'aparcico');
  b.setAttribute('aria-label', 'Parcours : ' + L.map(x => x.t).join(' → '));
  L.forEach((x, i) => {
    if (i) b.appendChild(cree('span', 'afl', '›'));
    const s = cree('span', 'apas');
    s.style.setProperty('--ori', ORIGINES[x.o].coul);
    s.dataset.o = x.o;
    s.appendChild(ico(ORIGINES[x.o].ic));
    s.title = x.t;
    b.appendChild(s);
  });
  return b;
}
