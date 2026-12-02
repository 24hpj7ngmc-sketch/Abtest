// La page d'accueil (demandée par le dessinateur le 02/12 : « une page d'accueil qui se lance à chaque démarrage de l'app, pour nous guider
// sans détours vers notre destination ») : reprendre le dernier modèle, les grandes actions (modèles, scène, comparer, retoucher, dessiner,
// envoyer), ses créations, ses dossiers, les trois mondes et l'inspiration (des créatures et une scène faites par son Claude).
// Elle s'ouvre au démarrage de l'appli (une fois par lancement : sessionStorage « atelier.accueil » ; pas après « tirer pour rafraîchir »,
// ni au retour de Planche, ni quand l'adresse vise un modèle : #m=…). Le bouton 🏠 de la barre du haut (ou la touche A) la rouvre.
// INSPIRATION : les visuels faits par son Claude (images dans dessin/inspiration/, modèles dans dessin/modeles/lobby/inspi-*.js,
// scène partagée dans dessin/scenes/).
const INSPIRATION = [
  {
    titre: 'Raie d’orage',
    texte: 'Type élec. Une raie géante qui nage dans le ciel : ailes en vague, éclairs sur le dos, queue fouet.',
    img: 'inspiration/raie-orage.jpg',
    m: 'inspi.raie'
  },
  {
    titre: 'Tortue-bosquet',
    texte: 'Type bois. Une très vieille tortue qui porte un petit bois et un sanctuaire sur sa carapace.',
    img: 'inspiration/tortue-bosquet.jpg',
    m: 'inspi.tortue'
  },
  {
    titre: 'La rencontre',
    texte: 'Une scène : ton dragon, ton requin et les deux créatures réunis. Ouvre-la et déplace-les.',
    img: 'inspiration/la-rencontre.jpg',
    scene: 'depot-la-rencontre'
  }
];
// ACC.premier : le modèle qui va s'afficher au démarrage (pas encore fabriqué quand l'accueil s'ouvre)
const ACC = { premier: null };
function ouvrirAccueil() {
  if (R.on || SC.on || CP.on) return;
  remplirAccueil();
  $('#accueil').hidden = false;
  $('#acorps').scrollTop = 0;
}
function fermerAccueil() {
  $('#accueil').hidden = true;
  taille();
  markDirty();
}
// aller quelque part depuis l'accueil (l'accueil se ferme d'abord)
const depuisAccueil = fn => () => {
  fermerAccueil();
  fn();
};
function carte(cls, titre, sous, fn) {
  const b = bouton('', false, fn, cls);
  b.appendChild(cree('b', '', titre));
  if (sous) b.appendChild(cree('span', '', sous));
  return b;
}
function remplirAccueil() {
  const c = $('#acorps');
  c.innerHTML = '';
  // l'en-tête : le nom, les trois mondes, « Aller à la 3D »
  const t = cree('header', 'ahaut');
  const ic = cree('img');
  ic.src = 'icon-192.png';
  ic.alt = '';
  t.appendChild(ic);
  const tt = cree('div', 'atitre');
  tt.appendChild(cree('b', '', 'Ton Atelier'));
  tt.appendChild(cree('span', '', 'Où veux-tu aller ?'));
  t.appendChild(tt);
  const f = bouton('Aller à la 3D ›', false, fermerAccueil, 'oui');
  f.id = 'aferme';
  t.appendChild(f);
  c.appendChild(t);
  const mondes = cree('nav', 'mondes');
  for (const p of ['index.html', 'toit.html', 'ile.html']) {
    const b = bouton(PAGES_NOM[p], p === PAGE, () => (p === PAGE ? null : allerA(p)));
    mondes.appendChild(b);
  }
  c.appendChild(mondes);
  // reprendre : le modèle affiché (le dernier vu)
  const it = S.it || ACC.premier || TOUS.find(i => !estSupprime(i));
  if (it) {
    const r = bouton('', false, fermerAccueil, 'reprendre');
    r.id = 'areprendre';
    r.appendChild(imgVignette(refM(it), it.groupe));
    const d = cree('span', 'rtxt');
    d.appendChild(cree('small', '', 'Reprendre'));
    d.appendChild(cree('b', '', (estPropo(it) ? '✏️ ' : '') + it.n));
    d.appendChild(cree('span', 'go', 'Continuer ›'));
    r.appendChild(d);
    c.appendChild(r);
  }
  // les grandes actions
  c.appendChild(cree('h2', '', 'Que veux-tu faire ?'));
  const g = cree('div', 'tuiles');
  const tuile = (ic2, titre, sous, fn, id) => {
    const b = carte('tuile', ic2 + ' ' + titre, sous, fn);
    if (id) b.id = id;
    g.appendChild(b);
  };
  tuile(
    '🧊',
    'Mes modèles',
    TOUS.length + ' sur cette page, rangés',
    depuisAccueil(() => ouvrirListe()),
    'atmodeles'
  );
  tuile(
    '🎬',
    'Composer une scène',
    'Plusieurs modèles ensemble',
    depuisAccueil(() => entrerScene()),
    'atscene'
  );
  tuile(
    '⇆',
    'Comparer',
    'Avant · pendant · après',
    depuisAccueil(() => entrerComparer()),
    'atcomparer'
  );
  tuile(
    '🛠',
    'Retoucher',
    'Pièces et points, à la main',
    depuisAccueil(() => entrerRetouche()),
    'atretoucher'
  );
  tuile('✏︎', 'Dessiner', 'Planche, tes dessins 2D', () => versPlanche(), 'atdessiner');
  const env = cree('a', 'tuile');
  env.href = LIEN_DESSIN;
  env.target = '_blank';
  env.rel = 'noopener';
  env.appendChild(cree('b', '', '📤 Envoyer un dessin'));
  env.appendChild(cree('span', '', 'Une photo pour ton Claude'));
  g.appendChild(env);
  c.appendChild(g);
  // ses créations (cette page) et ses favoris
  const miens = TOUS.filter(i => i.groupe === MIENS && !estSupprime(i));
  const favs = RG.fav.map(deRef).filter(e => !(e.it && estSupprime(e.it)));
  const rangee = (titre, L, vide) => {
    c.appendChild(cree('h2', '', titre));
    const w = cree('div', 'rangee');
    if (!L.length) w.appendChild(cree('p', 'vide', vide));
    for (const e of L) {
      const b = bouton(
        '',
        false,
        () => {
          fermerAccueil();
          if (!e.ici) return allerA(e.page, 'm=' + encodeURIComponent(e.id));
          afficher(e.it, { recentrer: true });
        },
        'mini'
      );
      b.appendChild(imgVignette(e.r, e.it ? e.it.groupe : ''));
      b.appendChild(cree('span', 'nm', e.n));
      if (!e.ici) b.appendChild(cree('span', 'pg', PAGES_NOM[e.page] || e.page));
      w.appendChild(b);
    }
    c.appendChild(w);
  };
  if (miens.length) rangee('✏️ Mes créations', miens.map(entreeDe), '');
  rangee('⭐ Mes favoris', favs, 'Touche ⋯ à côté d’un modèle dans la liste, puis ⭐, pour le retrouver ici.');
  if (RG.dossiers.length) {
    c.appendChild(cree('h2', '', '📁 Mes dossiers'));
    const w = cree('div', 'puces');
    for (const d of RG.dossiers)
      w.appendChild(
        bouton(d.ic + ' ' + d.nom + ' · ' + d.m.length, false, () => {
          fermerAccueil();
          LST.filtre = 'd:' + d.id;
          sauverLST();
          ouvrirListe();
        })
      );
    c.appendChild(w);
  }
  // l'inspiration (créée par son Claude)
  c.appendChild(cree('h2', '', '✨ Inspiration, par ton Claude'));
  const ins = cree('div', 'inspi');
  for (const q of INSPIRATION) {
    const b = bouton('', false, () => ouvrirInspiration(q), 'icarte');
    const im = cree('img');
    im.src = q.img;
    im.alt = q.titre;
    im.loading = 'lazy';
    im.onerror = () => im.remove();
    b.appendChild(im);
    b.appendChild(cree('b', '', q.titre));
    b.appendChild(cree('span', '', q.texte));
    b.appendChild(cree('span', 'go', q.scene ? 'Ouvrir la scène ›' : 'Voir en 3D ›'));
    ins.appendChild(b);
  }
  c.appendChild(ins);
  const pied = cree('div', 'apied');
  pied.appendChild(
    bouton('⌨ Gestes et raccourcis', false, () => {
      aideRaccourcis();
    })
  );
  pied.appendChild(cree('p', '', 'Cet accueil s’ouvre à chaque démarrage. Pour y revenir : 🏠 en haut à gauche.'));
  c.appendChild(pied);
}
function ouvrirInspiration(q) {
  if (PAGE !== 'index.html') return allerA('index.html', q.m ? 'm=' + encodeURIComponent(q.m) : '');
  fermerAccueil();
  if (q.scene) {
    if (!SCST.l.some(s => s.id === q.scene) && SCENES_DEPOT[q.scene]) {
      const s = JSON.parse(JSON.stringify(SCENES_DEPOT[q.scene]));
      SCST.l.push({ id: q.scene, nom: s.nom, page: 'index.html', items: s.items, q: Date.now(), partagee: true });
      sauverScenes();
    }
    return entrerScene(SCST.l.some(s => s.id === q.scene) ? q.scene : undefined);
  }
  const it = parCle(q.m);
  if (it) afficher(it, { recentrer: true });
}
$('#baccueil').addEventListener('click', ouvrirAccueil);
