// [interface/guide.js] Le panneau commun du Guide (#guideV) : un titre, des onglets, des lignes, un bouton facultatif (guideShow). Les sujets du Guide du lobby sont dans lobby/guide.js.
// ---------- LE GUIDE, PARTOUT : un seul panneau (#guideV) sert au Guide du lobby (ses sujets, lobby/guide.js) et au même personnage en « Règles » dans chaque mini-jeu.
// Une fiche de règles est toujours rangée pareil, cinq onglets dans cet ordre : Le but · Perdre · Commandes · Ce jeu · Ce que ça rapporte.
// guideShow(titre, onglets, page, bouton) : onglets = [[nom, [[titre de ligne, texte], …]], …] ; bouton = [texte, fonction] facultatif (le bouton doré de l'accueil).
// V16.8 : au modèle du menu des portails (PORTAILMENU) : l'accueil = une ligne « › » par onglet, chaque ligne ouvre sa page (les lignes du sujet, qui défilent dans leur partie si elles sont longues), « ‹ Retour » revient,
// le bouton doré (« Refaire la visite ») en bas de l'accueil. page = le numéro de l'onglet à ouvrir tout de suite (sinon l'accueil). Le contenu est le même qu'avant.
function guideShow(title, tabs, page, act) {
  const el = $('guideV'),
    o = {
      ids: { fermer: 'guX', jouer: 'guA' },
      titre: title,
      largeurLab: 104,
      lignes: tabs.map((T, k) => ({ id: 'g' + k, nom: T[0], titre: T[1].map(R => R[0]).join(' · ') })),
      pages: {},
      jouer: act ? { texte: act[0].toUpperCase(), fait: act[1] } : null,
      tic: () => SND.play('tick'),
      son: { go: () => SND.play('tick') },
      fermer: () => {
        el.hidden = true;
      }
    };
  tabs.forEach((T, k) => {
    o.pages['g' + k] = {
      titre: T[0],
      action: null,
      corps: d => {
        d.innerHTML =
          '<div class="pm-defile">' +
          T[1].map(R => `<div class="gu-r"><b>${R[0]}</b><small>${R[1]}</small></div>`).join('') +
          '</div>';
      }
    };
  });
  PORTAILMENU.ouvrir(el, o, typeof page === 'number' && tabs[page] ? 'g' + page : '');
}
