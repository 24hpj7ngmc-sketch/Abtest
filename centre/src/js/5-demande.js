// Ce qu'un chantier demande ou montre (26/12, « tu devrais me le montrer dans le centre ») : le croquis ou la vidéo en grand, la question,
// les choix et leur explication. Il répond à la voix, dans sa conversation : ici, rien à toucher pour choisir.
// Envoyé par direct_blender.py : --attend "question" --montrer croquis.mp4 --choix "A · Titre : explication" --conseil 1
const DEM = { s: null, cle: '', t: 0, el: null, vus: 'centre.demandes' };
// un groupe porte une demande : sa vidéo est arrivée juste avant, en morceaux
function garderDemande(g, o) {
  const d = (g.dem = { q: String(o.q || ''), choix: Array.isArray(o.choix) ? o.choix : [], conseil: +o.conseil || 0, video: '' });
  if (!o.n) return;
  const M = CH.G.filter(x => x.vm && x.vm.id === o.id).map(x => x.vm).sort((a, b) => a.i - b.i);
  try {
    if (M.length === o.n) d.video = URL.createObjectURL(new Blob(M.map(m => octetsB64(m.d)), { type: 'video/mp4' }));
  } catch (_) {}
  for (const m of M) m.d = '';
}
// ce que ce chantier a à montrer maintenant (null : rien) ; une question répondue s'en va, un croquis reste jusqu'à l'image suivante
function demandeDe(s) {
  const f = champChantier(s, 'fiche'),
    G = champChantier(s, 'G'),
    attend = f.etat === 'attend',
    g = G.filter(x => x.dem).pop(),
    // un croquis montré sans question vaut jusqu'à l'image suivante
    frais = g && !g.dem.q && !G.slice(G.indexOf(g) + 1).some(x => x.img),
    bonne = g && (frais || (attend && g.dem.q === f.pense));
  if (!attend && !bonne) return null;
  const image = bonne ? g.img : G.reduce((x, y) => y.img || x, ''),
    note = G.filter(x => x.no).pop();
  return {
    cle: [s, bonne ? g.t : '', attend ? f.pense : ''].join('|'),
    riche: !!bonne,
    attend,
    titre: f.titre || 'Chantier',
    q: attend ? f.pense : (note && note.no) || '',
    choix: bonne ? g.dem.choix : [],
    conseil: bonne ? g.dem.conseil : 0,
    video: bonne ? g.dem.video : '',
    image
  };
}
// « A · Elle se range. Tu descends : … », pour la voix
const choixDits = d => d.choix.map(c => c.titre.replace(' · ', ', ') + '. ' + c.texte).join(' ');
function demandesVues() {
  try {
    return JSON.parse(localStorage.getItem(DEM.vus)) || [];
  } catch (_) {
    return [];
  }
}
function ouvrirDemande(s) {
  const d = demandeDe(s);
  if (!d) return false;
  fermerDemande();
  const el = (DEM.el = cree('section')),
    v = cree('div', 'demvue'),
    t = cree('div', 'demtexte'),
    h = cree('div', 'demtete');
  el.id = 'demande';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', d.titre);
  h.append(
    btnAcc('', () => fermerDemande(), ico('gauche'), cree('span', '', 'Tout voir')),
    btnAcc('', () => (fermerDemande(), CC.seul !== s && allerChantier(s)), cree('span', '', 'Voir le code'))
  );
  t.append(h, cree('p', 'demtitre', d.titre));
  if (d.q) t.append(cree('h2', '', d.q));
  if (d.choix.length) {
    const l = cree('ul');
    d.choix.forEach((c, i) => {
      const x = cree('li', i + 1 === d.conseil ? 'conseil' : '');
      const b = cree('b', '', c.titre);
      if (i + 1 === d.conseil) b.append(cree('em', '', 'mon conseil'));
      x.append(b);
      if (c.texte) x.append(cree('span', '', c.texte));
      l.append(x);
    });
    t.append(l);
  }
  if (d.attend) t.append(cree('p', 'demvoix', 'Réponds à la voix, dans la conversation.'));
  if (d.video) {
    const m = cree('video');
    // muette et dans la page : l'iPhone la lance alors toute seule
    for (const a of ['muted', 'playsinline', 'loop', 'autoplay']) m.setAttribute(a, '');
    m.muted = true;
    if (d.image) m.poster = d.image;
    m.src = d.video;
    v.append(m);
    m.play().catch(() => {});
  } else if (d.image) v.append(Object.assign(cree('img'), { src: d.image, alt: 'Ce que Claude te montre' }));
  // toucher le croquis : il prend tout l'écran, ou revient (une vidéo arrêtée repart d'abord)
  v.addEventListener('click', () => {
    const m = v.querySelector('video');
    if (m && m.paused) m.play().catch(() => {});
    else el.classList.toggle('grand');
  });
  el.classList.toggle('sansvue', !v.firstChild);
  el.append(v, t);
  $('#direct').append(el);
  DEM.s = s;
  DEM.cle = d.cle;
  try {
    localStorage.setItem(DEM.vus, JSON.stringify([...demandesVues().filter(c => c !== d.cle), d.cle].slice(-20)));
  } catch (_) {}
  return true;
}
function fermerDemande() {
  if (DEM.el) DEM.el.remove();
  DEM.el = DEM.s = null;
  DEM.cle = '';
}
// une nouvelle demande s'ouvre toute seule, une fois ; répondue, elle se ferme
function vivreDemandes(now) {
  if (now - DEM.t < 300) return;
  DEM.t = now;
  if (DEM.s) {
    const d = demandeDe(DEM.s);
    if (!d) fermerDemande();
    else if (d.cle !== DEM.cle) ouvrirDemande(DEM.s);
    return;
  }
  if (!CC.on || CC.prise) return;
  for (const s of listeChantiers()) {
    if (champChantier(s, 'lu') < champChantier(s, 'fiche').n) continue;
    const d = demandeDe(s);
    if (d && d.riche && !demandesVues().includes(d.cle)) return void ouvrirDemande(s);
  }
}
