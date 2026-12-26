// Les petits outils et les icônes.
const $ = s => document.querySelector(s);
const cree = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
};
const nb = v => (+v).toLocaleString('fr-FR');
function btnAcc(cls, fn, ...enfants) {
  const b = cree('button', cls);
  b.type = 'button';
  for (const e of enfants) if (e) b.appendChild(e);
  if (fn) b.addEventListener('click', fn);
  return b;
}
const ICO = {
  cible: '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',
  direct: '<circle cx="12" cy="12" r="2"/><path d="M8.3 8.3a5.2 5.2 0 0 0 0 7.4M15.7 8.3a5.2 5.2 0 0 1 0 7.4M5.4 5.4a9.3 9.3 0 0 0 0 13.2M18.6 5.4a9.3 9.3 0 0 1 0 13.2"/>',
  gauche: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  lecture: '<path d="M8 5.5v13l10.5-6.5z"/>',
  plein: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  poignee: '<path d="M5 8h14M5 12h14M5 16h14"/>',
  reduire: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
  tourne: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5V9H15"/>',
};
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
