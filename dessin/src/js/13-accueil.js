// La page d'accueil, page principale de l'Atelier (demandée le 02/12 : « une page d'accueil qui se lance à chaque démarrage, pour nous guider
// sans détours vers notre destination », puis le soir même : « la page d'accueil va devenir la page principale de l'app ; la majorité des
// infos et interactions se trouveront ici »). En haut : le nom, les trois îles, « 3D › » ; en bas, quatre onglets :
// - 🏠 Atelier : ton modèle (sa vignette, ses infos, ⭐, statut, dossiers ; Voir en 3D, ◀ ▶, Comparer, Retoucher, Ajouter à une scène),
//   « Créer » (tous les modèles, scène, dessiner, envoyer), les récents, favoris, créations, dossiers, et l'inspiration de son Claude ;
// - 🧊 Modèles : la liste des modèles (recherche, filtres, vignettes) : les éléments de la liste (#lcherche, #lcorps, 11-liste.js)
//   viennent ici le temps de l'onglet, et retournent dans #liste quand la liste plein écran s'ouvre (☰ de la vue 3D) ;
// - 🎬 Scènes : les scènes de cette page (ouvrir, nouvelle), et celles des autres îles ;
// - ⚙︎ Réglages : la vue 3D (animation, repère, cel shading, emprise, fond), l'aide, les modèles supprimés, envoyer un dessin.
// Elle s'ouvre au démarrage de l'appli (une fois par lancement : sessionStorage « atelier.accueil » ; pas après « tirer pour rafraîchir »,
// ni au retour de Planche, ni quand l'adresse vise un modèle : #m=…). Le bouton 🏠 de la barre du haut (ou la touche A) la rouvre,
// sur l'onglet laissé. Changer d'île (les trois boutons du haut) rouvre l'accueil sur la même onglet dans l'autre île (12-adresse.js).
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
// ACC.premier : le modèle qui va s'afficher au démarrage (pas encore fabriqué quand l'accueil s'ouvre) ; ACC.onglet : l'onglet montré
const ACC = { premier: null, onglet: 'atelier' };
const ONGLETS_ACC = [
  ['atelier', '🏠', 'Atelier', '#acorps'],
  ['modeles', '🧊', 'Modèles', '#apm'],
  ['scenes', '🎬', 'Scènes', '#aps'],
  ['reglages', '⚙️', 'Réglages', '#apr']
];
const accOuvert = () => !$('#accueil').hidden;
function ouvrirAccueil(onglet) {
  if (R.on || SC.on || CP.on) return;
  if (typeof onglet === 'string' && ONGLETS_ACC.some(o => o[0] === onglet)) ACC.onglet = onglet;
  fermerListe();
  fermerPlus();
  $('#accueil').hidden = false;
  remplirAccueil();
  if (ACC.onglet === 'atelier') $('#acorps').scrollTop = 0;
}
function fermerAccueil() {
  rendreListe();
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
// les éléments de la liste (recherche, filtres, modèles) : dans l'onglet Modèles de l'accueil, ou dans la liste plein écran
function prendreListe() {
  const p = $('#apm');
  if (!p.contains($('#lcorps'))) {
    p.appendChild($('#lcherche'));
    p.appendChild($('#lcorps'));
  }
}
function rendreListe() {
  const l = $('#liste');
  if (!l.contains($('#lcorps'))) {
    l.appendChild($('#lcherche'));
    l.appendChild($('#lcorps'));
  }
}
function remplirAccueil() {
  remplirHautAcc();
  for (const [o, , , sel] of ONGLETS_ACC) $(sel).hidden = o !== ACC.onglet;
  const t = $('#atabs');
  t.innerHTML = '';
  for (const [o, ic, nom] of ONGLETS_ACC) {
    const b = bouton('', o === ACC.onglet, () => {
      if (ACC.onglet === o) {
        // toucher l'onglet déjà ouvert : revenir en haut
        const sel = ONGLETS_ACC.find(q => q[0] === o)[3];
        const c = o === 'modeles' ? $('#lcorps') : $(sel);
        if (c) c.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      ACC.onglet = o;
      remplirAccueil();
    });
    b.dataset.o = o;
    b.appendChild(cree('span', 'ic', ic));
    b.appendChild(cree('span', 'tx', nom));
    t.appendChild(b);
  }
  if (ACC.onglet === 'modeles') {
    prendreListe();
    remplirListe($('#chercher').value);
  } else rendreListe();
  if (ACC.onglet === 'atelier') remplirAtelier();
  if (ACC.onglet === 'scenes') remplirScenesAcc();
  if (ACC.onglet === 'reglages') remplirReglagesAcc();
}
// l'en-tête : le nom, « 3D › », les trois îles
function remplirHautAcc() {
  const h = $('#ahaut');
  h.innerHTML = '';
  const l1 = cree('div', 'al1');
  const ic = cree('img');
  ic.src = 'icon-192.png';
  ic.alt = '';
  l1.appendChild(ic);
  const tt = cree('div', 'atitre');
  tt.appendChild(cree('b', '', 'Ton Atelier'));
  tt.appendChild(cree('span', '', PAGES_NOM[PAGE] + ' · ' + TOUS.filter(i => !estSupprime(i)).length + ' modèles'));
  l1.appendChild(tt);
  const f = bouton('3D ›', false, fermerAccueil, 'oui');
  f.id = 'aferme';
  f.setAttribute('aria-label', 'Aller à la 3D');
  l1.appendChild(f);
  h.appendChild(l1);
  h.appendChild(barreIles('accueil:' + ACC.onglet));
}
// les trois îles, en segments (accueil et liste) : l'île de la page est allumée ; une autre île s'ouvre au même endroit (ouvrir)
function barreIles(ouvrir) {
  const n = cree('nav', 'mondes');
  n.setAttribute('aria-label', 'Les trois îles');
  for (const p of ['index.html', 'toit.html', 'ile.html']) {
    const b = bouton(PAGES_NOM[p], p === PAGE, () => (p === PAGE ? null : allerA(p, '', ouvrir)));
    b.dataset.p = p;
    n.appendChild(b);
  }
  return n;
}
// ---------------------------------------------------------------- l'onglet Atelier
function remplirAtelier() {
  const c = $('#acorps');
  const st = c.scrollTop;
  c.innerHTML = '';
  const it = CHG.it || S.it || ACC.premier || TOUS.find(i => !estSupprime(i));
  if (it) c.appendChild(carteModele(it));
  // créer
  c.appendChild(cree('h2', '', 'Créer'));
  const g = cree('div', 'tuiles');
  const tuile = (ic2, titre, sous, fn, id) => {
    const b = carte('tuile', ic2 + ' ' + titre, sous, fn);
    if (id) b.id = id;
    g.appendChild(b);
  };
  tuile(
    '🧊',
    'Tous mes modèles',
    TOUS.filter(i => !estSupprime(i)).length + ' sur cette île, rangés',
    () => {
      ACC.onglet = 'modeles';
      remplirAccueil();
    },
    'atmodeles'
  );
  tuile(
    '🎬',
    'Composer une scène',
    'Plusieurs modèles ensemble',
    depuisAccueil(() => entrerScene()),
    'atscene'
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
  // les récents, ses créations, ses favoris, ses dossiers
  const ok = e => !(e.it && estSupprime(e.it));
  const rec = RG.recents
    .map(deRef)
    .filter(ok)
    .filter(e => !(e.ici && e.it === it));
  if (rec.length) rangeeAcc(c, '🕘 Récents', rec.slice(0, 12), '');
  const miens = TOUS.filter(i => i.groupe === MIENS && !estSupprime(i));
  if (miens.length) rangeeAcc(c, '✏️ Mes créations', miens.map(entreeDe), '');
  rangeeAcc(c, '⭐ Mes favoris', RG.fav.map(deRef).filter(ok), 'Touche ☆ sur un modèle pour le retrouver ici.');
  if (RG.dossiers.length) {
    c.appendChild(cree('h2', '', '📁 Mes dossiers'));
    const w = cree('div', 'puces');
    for (const d of RG.dossiers)
      w.appendChild(
        bouton(d.ic + ' ' + d.nom + ' · ' + d.m.length, false, () => {
          LST.filtre = 'd:' + d.id;
          sauverLST();
          ACC.onglet = 'modeles';
          remplirAccueil();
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
  pied.appendChild(cree('p', '', 'L’accueil est ta page principale. Depuis la 3D, 🏠 en haut à gauche y revient.'));
  c.appendChild(pied);
  c.scrollTop = st;
}
// ton modèle : sa vignette, son nom, ses infos, et tout ce qu'on peut en faire
function carteModele(it) {
  const r = refM(it),
    k = cleModele(it),
    w = cree('section', 'tonmod');
  w.id = 'amodele';
  const haut = cree('div', 'tmh');
  const vb = bouton('', false, depuisAccueil(() => null), 'tmvig');
  vb.setAttribute('aria-label', 'Voir ' + it.n + ' en 3D');
  vb.appendChild(imgVignette(r, it.groupe));
  haut.appendChild(vb);
  const tx = cree('div', 'tmtxt');
  tx.appendChild(cree('small', '', 'Ton modèle'));
  tx.appendChild(cree('b', '', (estPropo(it) ? '✏️ ' : '') + it.n));
  tx.appendChild(cree('span', 'grp', it.groupe));
  // les infos : triangles et taille (quand il est fabriqué), retouches
  const inf = cree('span', 'inf');
  const pret = S.it === it && sceneInfo && !sceneInfo.erreur;
  if (pret && sceneInfo.taille)
    inf.textContent =
      nb(sceneInfo.tris) +
      ' triangles · ' +
      fr(sceneInfo.taille[0]) +
      ' × ' +
      fr(sceneInfo.taille[1]) +
      ' × ' +
      fr(sceneInfo.taille[2]) +
      ' m';
  else if (pret) inf.textContent = nb(sceneInfo.tris) + ' triangles';
  else if (S.it === it && sceneInfo && sceneInfo.erreur) inf.textContent = 'Ne s’affiche pas : ' + sceneInfo.erreur;
  else inf.textContent = 'Préparation…';
  tx.appendChild(inf);
  if (pret && sceneInfo.retouche)
    tx.appendChild(
      cree(
        'span',
        'inf',
        '🛠 ' +
          { local: 'Tes retouches (sur ce téléphone)', depot: 'Tes retouches envoyées', ancien: 'Anciennes retouches' }[
            sceneInfo.retouche
          ]
      )
    );
  haut.appendChild(tx);
  w.appendChild(haut);
  // ⭐, statut, dossiers
  const rg = cree('div', 'tmrang');
  const fav = estFav(it);
  const bf = bouton(fav ? '★' : '☆', fav, () => {
    basculerFav(it);
    remplirAtelier();
  });
  bf.id = 'amfav';
  bf.setAttribute('aria-label', fav ? 'Retirer des favoris' : 'Ajouter aux favoris');
  rg.appendChild(bf);
  const cur = statutDe(it);
  for (const [s, nom, coul] of STATUTS) {
    const b = bouton(nom, cur === s, () => {
      mettreStatut(it, s);
      remplirAtelier();
    });
    b.style.setProperty('--st', coul);
    b.dataset.s = s;
    rg.appendChild(b);
  }
  const nd = RG.dossiers.filter(d => dansDossier(d, it)).length;
  rg.appendChild(bouton('📁' + (nd ? ' ' + nd : ''), nd > 0, () => rangerDans(it), 'dos'));
  w.appendChild(rg);
  // les actions
  const ac = cree('div', 'tmact');
  const prec = bouton('◀', false, () => voisinAcc(-1), 'fl');
  prec.setAttribute('aria-label', 'Modèle précédent');
  const voir = bouton('Voir en 3D ›', false, fermerAccueil, 'oui');
  voir.id = 'areprendre';
  const suiv = bouton('▶', false, () => voisinAcc(1), 'fl');
  suiv.setAttribute('aria-label', 'Modèle suivant');
  ac.appendChild(prec);
  ac.appendChild(voir);
  ac.appendChild(suiv);
  w.appendChild(ac);
  const ac2 = cree('div', 'tmact2');
  const a2 = (t, fn, id) => {
    const b = bouton(t, false, fn);
    if (id) b.id = id;
    ac2.appendChild(b);
    return b;
  };
  a2(
    '⇆ Comparer',
    depuisAccueil(() => entrerComparer()),
    'atcomparer'
  );
  const bre = a2(
    '🛠 Retoucher',
    depuisAccueil(() => entrerRetouche()),
    'atretoucher'
  );
  bre.disabled = !renderer || !!(S.it === it && sceneInfo && sceneInfo.erreur);
  a2(
    '🎬 Dans une scène',
    depuisAccueil(() => ajouterAScene(it, { lvl: S.lvl, el: S.el, arme: S.arme, sel: S.sel })),
    'atajout'
  );
  a2('⋯ Plus', () => ouvrirOptions(it), 'atoptions');
  w.appendChild(ac2);
  // un modèle que le dessinateur propose de changer : la version du jeu, en un geste
  if (PROP.has(k) && typeof MODELS_JEU !== 'undefined' && MODELS_JEU[k] && S.it === it) {
    const b = bouton(
      S.jeu ? 'Tu vois la version du jeu (toucher : ta proposition ✏️)' : 'Tu vois ta proposition ✏️ (toucher : la version du jeu)',
      !S.jeu,
      () => {
        S.jeu = !S.jeu;
        afficher(it, { recentrer: false, nohash: true });
        remplirAtelier();
      },
      'tmjeu'
    );
    w.appendChild(b);
  }
  return w;
}
// changer de modèle sans quitter l'accueil (la 3D se prépare derrière)
function voisinAcc(d) {
  const L = TOUS.filter(i => i === S.it || !estSupprime(i)),
    i = L.indexOf(CHG.it || S.it || ACC.premier);
  const it = L[(i + d + L.length) % L.length];
  ouvrirModele(it, { recentrer: true }, () => {
    if (accOuvert() && ACC.onglet === 'atelier') remplirAtelier();
  });
  if (accOuvert() && ACC.onglet === 'atelier') remplirAtelier();
}
// une rangée de petits modèles qui défile de côté
function rangeeAcc(c, titre, L, vide) {
  c.appendChild(cree('h2', '', titre));
  const w = cree('div', 'rangee');
  if (!L.length) w.appendChild(cree('p', 'vide', vide));
  for (const e of L) {
    const b = bouton(
      '',
      false,
      () => {
        if (!e.ici) return allerA(e.page, 'm=' + encodeURIComponent(e.id), 'accueil:atelier');
        ouvrirModele(e.it, { recentrer: true }, () => {
          if (accOuvert() && ACC.onglet === 'atelier') remplirAtelier();
        });
        remplirAtelier();
        $('#acorps').scrollTo({ top: 0, behavior: 'smooth' });
      },
      'mini'
    );
    b.appendChild(imgVignette(e.r, e.it ? e.it.groupe : ''));
    b.appendChild(cree('span', 'nm', e.n));
    if (!e.ici) b.appendChild(cree('span', 'pg', PAGES_NOM[e.page] || e.page));
    w.appendChild(b);
  }
  c.appendChild(w);
}
// ---------------------------------------------------------------- l'onglet Scènes
function remplirScenesAcc() {
  const c = $('#aps');
  c.innerHTML = '';
  c.appendChild(cree('h2', '', '🎬 Mes scènes sur ' + PAGES_NOM[PAGE]));
  const nv = bouton('＋ Nouvelle scène', false, depuisAccueil(() => entrerScene(nouvelleScene().id)), 'large oui');
  nv.id = 'asnouvelle';
  c.appendChild(nv);
  const ici = scenesIci().sort((a, b) => (b.q || 0) - (a.q || 0));
  if (!ici.length) c.appendChild(cree('p', 'vide', 'Pas encore de scène sur cette île. Une scène réunit plusieurs modèles dans la même vue.'));
  const w = cree('div', 'scl');
  for (const s of ici) w.appendChild(carteScene(s, true));
  c.appendChild(w);
  const autres = SCST.l.filter(s => (s.page || 'index.html') !== PAGE);
  if (autres.length) {
    c.appendChild(cree('h2', '', 'Sur les autres îles'));
    const w2 = cree('div', 'scl');
    for (const s of autres) w2.appendChild(carteScene(s, false));
    c.appendChild(w2);
  }
  c.appendChild(
    cree('p', 'note', 'Dans une scène : ⋯ → « Envoyer la scène à mon Claude » pour la partager. Elle reste sur ce téléphone.')
  );
}
function carteScene(s, ici) {
  const b = bouton(
    '',
    ici && s.id === SCST.cur,
    () => (ici ? depuisAccueil(() => entrerScene(s.id))() : allerA(s.page || 'index.html', '', 'scene:' + s.id)),
    'sccarte'
  );
  const v = cree('span', 'scv');
  for (const q of s.items.slice(0, 3)) v.appendChild(imgVignette((s.page || 'index.html') + '|' + q.m, ''));
  if (!s.items.length) v.appendChild(cree('span', 'scvide', '🎬'));
  b.appendChild(v);
  const t = cree('span', 'sct');
  t.appendChild(cree('b', '', s.nom));
  t.appendChild(
    cree(
      'span',
      '',
      s.items.length +
        ' modèle' +
        (s.items.length > 1 ? 's' : '') +
        (ici ? '' : ' · ' + (PAGES_NOM[s.page] || s.page)) +
        (s.partagee ? ' · partagée' : '')
    )
  );
  b.appendChild(t);
  return b;
}
// ---------------------------------------------------------------- l'onglet Réglages
function remplirReglagesAcc() {
  const c = $('#apr'),
    st = c.scrollTop,
    it = S.it;
  c.innerHTML = '';
  const ligne = (t, on, fn, id) => {
    const b = bouton(t, on, () => {
      fn();
      remplirReglagesAcc();
    }, 'ligneR');
    if (id) b.id = id;
    c.appendChild(b);
    return b;
  };
  c.appendChild(cree('h2', '', 'La vue 3D'));
  ligne('Animation : ' + (S.anim ? 'oui' : 'non'), S.anim, () => basculerAnim(), 'aranim');
  if (it) {
    ligne('Repère 1,70 m : ' + (S.ref ? 'oui' : 'non'), S.ref, () => {
      S.ref = !S.ref;
      afficher(it, { recentrer: false, nohash: true });
    });
    if (MODELS[cleModele(it)] && MODELS[cleModele(it)].cel)
      ligne('Cel shading : ' + (S.cel ? 'oui' : 'non'), S.cel, () => {
        S.cel = !S.cel;
        afficher(it, { recentrer: false, nohash: true });
      });
    if (it.r)
      ligne('Emprise au sol : ' + (S.emp ? 'oui' : 'non'), S.emp, () => {
        S.emp = !S.emp;
        afficher(it, { recentrer: false, nohash: true });
      });
  }
  const f = cree('div', 'fonds');
  f.appendChild(cree('span', '', 'Fond :'));
  for (const k in FONDS) {
    const b = bouton(FONDS[k][0], FOND.choix === k, () => {
      changerFond(k);
      remplirReglagesAcc();
    });
    b.dataset.f = k;
    b.style.setProperty('--f', hexc(FONDS[k][1]));
    f.appendChild(b);
  }
  c.appendChild(f);
  ligne('Boutons à droite de la vue : ' + (VUE.replie ? 'repliés' : 'montrés'), !VUE.replie, () => replierRail(!VUE.replie));
  c.appendChild(cree('h2', '', 'Aide'));
  c.appendChild(bouton('⌨ Gestes et raccourcis', false, () => aideRaccourcis(), 'ligneR'));
  const m = cree('div', 'mode');
  m.innerHTML =
    '<b>Comment ça marche</b><ol><li>Dessine sur papier, ou dans Planche (✏︎ : tes dessins restent sur le téléphone).</li><li>Envoie la photo (Envoyer un dessin) ou, dans Planche, « Envoyer à Frédéric », et dis à ton Claude quoi en faire.</li><li>Il fabrique le modèle 3D en code. Tu le vois ici dès qu’il l’a publié. Il n’entre dans le jeu que si Frédéric le décide.</li></ol>';
  c.appendChild(m);
  c.appendChild(cree('h2', '', 'Tes modèles'));
  if (SUPPR.size) c.appendChild(bouton('🗑 Modèles supprimés (' + SUPPR.size + ')', false, () => ouvrirSupprimes(), 'ligneR'));
  const a = cree('a', 'lien');
  a.href = LIEN_DESSIN;
  a.target = '_blank';
  a.rel = 'noopener';
  a.innerHTML = '<span>📤 Envoyer un dessin</span><span>&#8599;</span>';
  c.appendChild(a);
  const nv = TOUS.filter(i => !estSupprime(i)),
    av = nv.filter(i => vignetteDe(refM(i))).length;
  c.appendChild(cree('p', 'note', 'Vignettes prêtes : ' + av + ' sur ' + nv.length + '.'));
  c.scrollTop = st;
}
function ouvrirInspiration(q) {
  if (PAGE !== 'index.html') return allerA('index.html', q.m ? 'm=' + encodeURIComponent(q.m) : '', q.scene ? 'scene:' + q.scene : '');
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
  if (it) ouvrirModele(it, { recentrer: true });
}
$('#baccueil').addEventListener('click', () => ouvrirAccueil());
