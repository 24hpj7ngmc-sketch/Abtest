// Les icônes au trait de l'accueil et de la liste « Mes modèles » (13-accueil.js, 13-accueil-liste.js), écrites à la main en SVG :
// pas de bibliothèque, pas de réseau, pas d'émoji. Grille de 24 × 24, trait de la couleur du texte (currentColor).
// ico('loupe') rend un <svg class="ico"> ; ICO_PLEIN : celles qui se remplissent au lieu d'un trait.
const ICO = {
  maison: '<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9v11h4.5v-6h4v6h4.5V9"/>',
  // étape 5 (« Nouveau modèle », 12-nouveau.js) : copier le code d'une fiche, enregistrer une image
  copier: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
  telecharger: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  crayon: '<path d="M4 20l1.2-4.4L15.8 5a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.4 18.8z"/><path d="M13.8 7l3.2 3.2"/>',
  loupe: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
  reglages: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  dossier: '<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  etoile: '<path d="M12 3.8l2.5 5.1 5.6.8-4.05 3.95.95 5.6L12 16.6l-5 2.65.95-5.6L3.9 9.7l5.6-.8z"/>',
  horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  calques:
    '<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12l8.5 4.5 8.5-4.5"/><path d="M3.5 16l8.5 4.5 8.5-4.5"/>',
  etincelle:
    '<path d="M11 4c.7 4.3 2.7 6.3 7 7-4.3.7-6.3 2.7-7 7-.7-4.3-2.7-6.3-7-7 4.3-.7 6.3-2.7 7-7z"/><path d="M18.5 3v3.5M16.75 4.75h3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  droite: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  gauche: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  bas: '<path d="M6 9.5l6 6 6-6"/>',
  envoi:
    '<path d="M12 15.5V4M7.5 8.5L12 4l4.5 4.5"/><path d="M4.5 14v4.5a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5V14"/>',
  tri: '<path d="M7.5 4.5v15M4.5 7.5l3-3 3 3"/><path d="M16.5 19.5v-15M13.5 16.5l3 3 3-3"/>',
  grille:
    '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  liste: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" stroke-width="2.6"/>',
  points: '<circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/>',
  image:
    '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.7"/><path d="M20.5 15.5l-4.5-4.5-8.5 8"/>',
  coche: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sortie:
    '<path d="M14 4.5h5.5V10M19.5 4.5l-8.5 8.5"/><path d="M17.5 14v4.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 6 7h4.5"/>',
  aide: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><path d="M12 16.8h.01" stroke-width="2.4"/>',
  corbeille: '<path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 12.5h9l1-12.5"/>',
  poignee: '<path d="M5 8h14M5 12h14M5 16h14"/>',
  oeil: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  oeilbarre:
    '<path d="M9.9 5.8A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.6 3.4M6.3 7.6C3.9 9.3 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3.5 3.5l17 17"/>',
  main:
    '<path d="M8 11.5V6a1.5 1.5 0 0 1 3 0v5M11 10.5V4.8a1.5 1.5 0 0 1 3 0v5.7M14 10.5V6.3a1.5 1.5 0 0 1 3 0v6.2"/><path d="M17 12.5c0-1.2 3-1.6 3 .3 0 1.6-1.6 4.4-3 5.9-1.2 1.3-2.8 1.8-4.6 1.8H11c-2.8 0-5-2.2-5-5v-3.8a1.5 1.5 0 0 1 2-1.4"/>',
  // la page 3D (03/12, étape 3) : les catégories (maquette « Maquette-page-3D-v2 »), les boutons de la vue, le panneau ⋯
  personne: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20.5c.8-3.9 3.6-6 7-6s6.2 2.1 7 6"/>',
  personnes:
    '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.6-3.4 3-5.3 6-5.3s5.4 1.9 6 5.3"/><circle cx="16.5" cy="7.5" r="2.6"/><path d="M16.4 12.4c2.5.1 4.3 1.8 4.8 4.6"/>',
  epee: '<path d="M20 4l-.8 4.2-8.7 8.7-3.4-3.4 8.7-8.7z"/><path d="M5.6 12.4l6 6M8.1 15.9l-3.9 3.9"/>',
  arbre: '<path d="M12 3L7 9.5h3L6 15.5h12l-4-6h3z"/><path d="M12 15.5v5.5"/>',
  bouclier: '<path d="M12 3.5l7 2.6v5.2c0 4.4-2.9 8-7 9.2-4.1-1.2-7-4.8-7-9.2V6.1z"/>',
  immeuble: '<path d="M5.5 20.5v-16h8v16M13.5 9.5h5v11M3.5 20.5h17"/><path d="M8.5 8h2M8.5 11.5h2M8.5 15h2"/>',
  boite: '<path d="M4 8.5h16v11H4z"/><path d="M4 8.5l1.8-4h12.4l1.8 4M10 12.5h4"/>',
  creature:
    '<path d="M5 20.5V11a7 7 0 0 1 14 0v9.5l-2.3-1.7-2.4 1.7-2.3-1.7-2.3 1.7-2.4-1.7z"/><path d="M9.5 10.5v1.5M14.5 10.5v1.5"/>',
  bateau: '<path d="M3 15.5h18l-2.6 4.5H5.6z"/><path d="M12 3.5v12M12 4.5l6 9h-6"/>',
  globe:
    '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.6 3.6 5.4 3.6 8.5s-1.2 5.9-3.6 8.5M12 3.5C9.6 6.1 8.4 8.9 8.4 12s1.2 5.9 3.6 8.5"/>',
  camera:
    '<path d="M4 8.5h3.2l1.6-2.5h6.4l1.6 2.5H20v10.5H4z"/><circle cx="12" cy="13.2" r="3.3"/>',
  // le Direct (12-direct.js) : un point qui émet
  livres: '<path d="M4 4.5h4v15H4zM8 4.5h4v15H8zM13.4 6l3.7-1 3.4 13.6-3.7 1z"/>',
  direct: '<circle cx="12" cy="12" r="2"/><path d="M8.3 8.3a5.2 5.2 0 0 0 0 7.4M15.7 8.3a5.2 5.2 0 0 1 0 7.4M5.4 5.4a9.3 9.3 0 0 0 0 13.2M18.6 5.4a9.3 9.3 0 0 1 0 13.2"/>',
  cible: '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  lecture: '<path d="M8 5.5v13l10.5-6.5z"/>',
  plein: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  reduire: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
  // le Direct (12-direct.js) : relire tout de suite (deux flèches, pour ne pas la confondre avec « tourne »)
  actualiser: '<path d="M4.5 11a7.5 7.5 0 0 1 13-4L20 9.5"/><path d="M20 4.5v5h-5"/><path d="M19.5 13a7.5 7.5 0 0 1-13 4L4 14.5"/><path d="M4 19.5v-5h5"/>',
  vues: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  tourne: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5V9H15"/>',
  outil:
    '<path d="M14.5 4.2a4.5 4.5 0 0 0-5 6.1L4 15.8 8.2 20l5.5-5.5a4.5 4.5 0 0 0 6.1-5l-2.8 2.8-2.9-.6-.6-2.9z"/>',
  comparer: '<path d="M4 8h14M14.5 4.5L18 8l-3.5 3.5M20 16H6M9.5 12.5L6 16l3.5 3.5"/>',
  fermer: '<path d="M6 6l12 12M18 6L6 18"/>',
  annuler: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  // le Studio (12-studio.js) : son onglet (un tableau de cartes), rétablir, et les étapes (fiche, pinceau, sculpture, animation)
  studio: '<rect x="3.5" y="4" width="4.6" height="16" rx="1.4"/><rect x="9.7" y="4" width="4.6" height="10.5" rx="1.4"/><rect x="15.9" y="4" width="4.6" height="13.5" rx="1.4"/>',
  refaire: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  fiche: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  pinceau: '<path d="M14 4l6 6-8 8H6v-6z"/><path d="M11 7l6 6"/>',
  sculpt: '<path d="M4 20c2-6 6-9 10-10l4-6 2 2-6 4c-1 4-4 8-10 10z"/>',
  os: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8 16l8-8"/>',
  // l'éditeur 3D du Studio (12-studio2-modele.js) : ses outils et ses formes
  curseur: '<path d="M5 3l14 7-6 2-2 6z"/>',
  deplacer: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  etirer: '<rect x="4" y="10" width="10" height="10" rx="1.5"/><path d="M14 10l6-6M15 4h5v5"/>',
  pivot: '<circle cx="12" cy="12" r="3"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  aimant: '<path d="M6 4v8a6 6 0 0 0 12 0V4"/><path d="M6 8h4M14 8h4"/>',
  miroir: '<path d="M12 3v18" stroke-dasharray="2 2.5"/><path d="M9 7L4 17h5zM15 7l5 10h-5z"/>',
  boule: '<circle cx="12" cy="12" r="8"/><path d="M4 12c3 2.5 13 2.5 16 0"/>',
  cylindre: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/>',
  cone: '<path d="M12 3L5 18M12 3l7 15"/><ellipse cx="12" cy="18" rx="7" ry="2.5"/>',
  arche: '<path d="M4 20V11a8 8 0 0 1 16 0v9h-4v-9a4 4 0 0 0-8 0v9z"/>',
  escalier: '<path d="M4 20h16V6h-4v4h-4v4H8v4H4z"/>',
  pyramide: '<path d="M12 4L3.5 18h17z"/><path d="M12 4l3 14"/>',
  toit: '<path d="M3 17l5-9h11l2 9z"/><path d="M8 8l3 9"/>',
  anneau: '<ellipse cx="12" cy="12" rx="9" ry="5"/><ellipse cx="12" cy="11.5" rx="3.5" ry="1.6"/>',
  rocher: '<path d="M4 17l2-8 5-4 6 2 3 7-3 5H7z"/><path d="M11 5l1 6 5 3M12 11l-5 3"/>',
  pieces: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 14v6M14 17h6"/>',
  moins: '<path d="M5 12h14"/>',
  plusloupe: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5M10.5 7.5v6M7.5 10.5h6"/>',
  moinsloupe: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5M7.5 10.5h6"/>'
};
// remplies (le reste : un trait)
const ICO_PLEIN = new Set(['points']);
function ico(nom, cls) {
  const t = document.createElement('template');
  const plein = ICO_PLEIN.has(nom);
  t.innerHTML =
    '<svg class="ico' +
    (cls ? ' ' + cls : '') +
    '" viewBox="0 0 24 24" fill="' +
    (plein ? 'currentColor' : 'none') +
    '" stroke="' +
    (plein ? 'none' : 'currentColor') +
    '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (ICO[nom] || '') +
    '</svg>';
  return t.content.firstChild;
}
