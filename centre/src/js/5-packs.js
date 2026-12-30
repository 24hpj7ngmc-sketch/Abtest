// Les packs (27/12) : « En direct » est l'écran principal, ce qui tourne en ce moment ; un pack ne montre que ses chantiers, avec sa couleur, et sa maquette de points à la place du cerveau.
// Un chantier va dans un pack d'après son titre, ou parce qu'il vient de l'Atelier ; un titre inconnu n'est que dans « En direct ».
// 29/12, sa demande : les onglets restent en haut et portent le nom des projets. `titres` : le premier pack qui reconnaît le titre gagne, `sauf` l'écarte.
// « Atelier » (29/12, sa demande) réunit l'Atelier du jeu et l'Atelier des sites.
const PACKS = [
  { cle: 'tout', nom: 'En direct', ac: '#e6eeff' },
  { cle: 'jeu', nom: 'AB Test', ac: '#c58bff', sauf: /\b(atelier|sites?)\b/, titres: /\b(ile|iles|jeu|toit|lobby|hall|dragon|mars|horloge)\b/ },
  { cle: 'livraison', nom: 'CD Test', ac: '#5eeaf5', titres: /\b(cd test|livraison|livreur|hennebont|ville)\b/ },
  { cle: 'boutique', nom: 'EF Test', ac: '#ffb27a', titres: /\b(ef test|purple store|boutique)\b/ },
  { cle: 'atelier', nom: 'Atelier', ac: '#86efac', titres: /\b(atelier|sites?|studio|bibliotheque)\b/ },
  { cle: 'synapse', nom: 'Cerveau', ac: '#93b4ff', titres: /\b(synapse|centre de controle|bulles)\b/ }
];
CC.pack = 0;
// le chantier « Centre de contrôle » est Claude lui-même : Synapse, au cœur du cerveau (6-synapse.js), sans panneau
const MOI = 'Synapse';
function packDe(f) {
  const t = String(f.titre || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
    i = PACKS.findIndex(p => p.titres && p.titres.test(t) && !(p.sauf && p.sauf.test(t)));
  return i > 0 ? i : f.ou === 'atelier' ? 4 : 0;
}
// « En direct » (27/12, sa demande) : seulement ce qui tourne ou l'attend. Un chantier validé y montre sa coche dix minutes, puis n'est plus
// que dans son pack ; un chantier sans nouvelles depuis vingt minutes sort aussi. Tout seul, à chaque seconde ; il revient dès qu'il reprend.
function enDirect(s) {
  const f = champChantier(s, 'fiche');
  return f.titre !== MOI && (f.etat === 'attend' || Date.now() - Date.parse(f.heure) < (FINIS.includes(f.etat) ? 10 : 20) * 6e4);
}
// ce qu'il reste à un chantier validé avant de quitter « En direct » : « 4:32 »
function resteEnDirect(f) {
  const r = Math.ceil((Date.parse(f.heure) + 6e5 - Date.now()) / 1000);
  return CC.pack || !FINIS.includes(f.etat) || r <= 0 ? '' : 'Sort dans ' + Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0');
}
const listeDe = i => (i ? listeChantiers(i) : listeChantiers().filter(enDirect)),
  listePack = () => listeDe(CC.pack);
function construirePacks() {
  const n = cree('nav');
  n.id = 'packs';
  n.setAttribute('aria-label', 'Packs');
  PACKS.forEach((p, i) => {
    const b = btnAcc('', () => choisirPack(i), cree('span', '', p.nom), cree('i', '', ''));
    b.style.setProperty('--c', p.ac);
    n.append(b);
  });
  return n;
}
function majPacks() {
  PACKS.forEach((p, i) => {
    const b = $('#packs').children[i],
      L = listeDe(i),
      a = L.some(s => champChantier(s, 'fiche').etat === 'attend'),
      n = String(L.length);
    if (b.lastChild.textContent !== n) b.lastChild.textContent = n;
    b.hidden = i > 0 && !L.length;
    b.setAttribute('aria-pressed', i === CC.pack);
    b.classList.toggle('attend', a && i > 0);
  });
}
function choisirPack(i) {
  recadrer();
  if (i === CC.pack || CC.prise) return;
  CC.pack = i;
  // la barre se glisse du doigt : l'onglet choisi vient se placer en entier
  const n = $('#packs'),
    b = n.children[i];
  n.scrollTo({ left: b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  $('#dicmur').style.setProperty('--a-ac', PACKS[i].ac);
  majMur(listePack());
  changerForme();
  entreePanneaux();
}
// les panneaux arrivent de leur côté, l'un après l'autre
function entreePanneaux() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [...$('#dicc').children].forEach((el, i) => {
    const d = el.dataset.cote === 'g' ? -1 : 1;
    el.animate([{ opacity: 0, transform: `perspective(1000px) translateX(${d * 90}px) rotateY(${d * -38}deg) scale(.94)` }], { duration: 620, delay: i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  });
}
