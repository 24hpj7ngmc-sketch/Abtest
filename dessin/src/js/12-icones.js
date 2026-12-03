// Les icônes au trait de l'accueil et de la liste « Mes modèles » (13-accueil.js, 13-accueil-liste.js), écrites à la main en SVG :
// pas de bibliothèque, pas de réseau, pas d'émoji. Grille de 24 × 24, trait de la couleur du texte (currentColor).
// ico('loupe') rend un <svg class="ico"> ; ICO_PLEIN : celles qui se remplissent au lieu d'un trait.
const ICO = {
  maison: '<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9v11h4.5v-6h4v6h4.5V9"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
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
    '<path d="M8 11.5V6a1.5 1.5 0 0 1 3 0v5M11 10.5V4.8a1.5 1.5 0 0 1 3 0v5.7M14 10.5V6.3a1.5 1.5 0 0 1 3 0v6.2"/><path d="M17 12.5c0-1.2 3-1.6 3 .3 0 1.6-1.6 4.4-3 5.9-1.2 1.3-2.8 1.8-4.6 1.8H11c-2.8 0-5-2.2-5-5v-3.8a1.5 1.5 0 0 1 2-1.4"/>'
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
