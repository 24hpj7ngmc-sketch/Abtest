// Le panneau « Plus » : le bouton ⋯ en bas à gauche de la vue de l'éditeur (page 3D, 12-page3d.js ; depuis l'étape 4, la vitrine n'a plus
// que « Ouvrir »). Depuis le 03/12 (étape 3 de l'Atelier pro), au style pro, sans émoji. Il monte du bas : en haut, les gestes rapides
// (Photo, Recentrer, Animation : aussi sur la vue ; l'ancien Plein écran est devenu l'éditeur) ; d'où vient le modèle ; Outils (Retoucher, Comparer, Ajouter à une scène, Mes scènes, Dessiner) ; Ce modèle
// (statut, projet, favori, ses options, proposition ou version du jeu) ; Vue (les vues toutes faites, le zoom, tourner tout seul, repère,
// emprise, cel shading, fond : ce qui était dans la colonne de boutons à droite de la vue) ; Infos ; Aide (gestes et raccourcis, envoyer
// un dessin, modèles supprimés, comment ça marche).
// LIEN_DESSIN est aussi recopié dans Planche (bouton « Envoyer à Frédéric ») par fabriquer.py : garder cette ligne telle quelle.
const LIEN_DESSIN='https://github.com/24hpj7ngmc-sketch/Abtest/upload/main/dessin/images';
function ouvrirPlus() {
  $('#plus').hidden = false;
  $('#pcorps').scrollTop = 0;
  majPlus();
}
function fermerPlus() {
  $('#plus').hidden = true;
}
// le sens du modèle : de quel côté est sa façade ou son avant
function sens(it) {
  return it.t === 'bat'
    ? 'porte et façade côté +Z'
    : it.az === 205 || it.az === 60
      ? 'l’avant regarde vers −Z'
      : 'l’avant regarde vers +Z';
}
// une ligne avec un interrupteur (comme les réglages de l'accueil)
function interPlus(g, titre, on, fn, id) {
  const b = btnAcc(
    'arow ainter' + (on ? ' actif' : ''),
    () => {
      fn();
      majPlus();
    },
    cree('span', 'atx', titre),
    cree('span', 'aswitch')
  );
  b.setAttribute('role', 'switch');
  b.setAttribute('aria-checked', on ? 'true' : 'false');
  if (id) b.id = id;
  g.appendChild(b);
  return b;
}
function majPlus() {
  const c = $('#pcorps');
  if (!c || $('#plus').hidden || !S.it) return;
  const st = c.scrollTop;
  c.innerHTML = '';
  const it = S.it;
  $('#ptitre').textContent = it.n;
  let g = null;
  const bloc = (titre, id) => {
    sectionAcc(c, titre);
    g = cree('div', 'agroupe');
    if (id) g.id = id;
    c.appendChild(g);
    return g;
  };
  // les gestes rapides
  const rap = cree('div', 'prapide');
  const rapide = (ic, t, fn, id, on) => {
    const b = btnAcc(on ? 'actif' : '', fn, ico(ic), cree('span', '', t));
    b.id = id;
    rap.appendChild(b);
  };
  rapide(
    'camera',
    'Photo',
    () => {
      fermerPlus();
      ouvrirPhoto();
    },
    'pphoto'
  );
  rapide(
    'cible',
    'Recentrer',
    () => {
      recentrerIci();
      fermerPlus();
    },
    'pcentre'
  );
  rapide(S.anim ? 'pause' : 'lecture', S.anim ? 'Pause' : 'Lecture', () => basculerAnim(), 'panim');
  c.appendChild(rap);
  // d'où vient ce modèle : son parcours (12-origine.js)
  c.appendChild(blocParcours(parcoursModele(it), 'mmparcours'));
  // étape 11 : le dessin d'où il vient (12-nouveau.js)
  const vd = ligneVoirDessin(it);
  if (vd) {
    const g = cree('div', 'agroupe f3groupe');
    g.appendChild(vd);
    c.appendChild(g);
  }
  // les outils
  bloc('Outils');
  const re = ligneAcc({
    ic: 'outil',
    titre: 'Retoucher',
    sous: 'Pièces et points',
    id: 'bretouche',
    fn: () => entrerRetouche()
  });
  re.disabled = !renderer || !!(sceneInfo && sceneInfo.erreur);
  g.appendChild(re);
  g.appendChild(
    ligneAcc({ ic: 'comparer', titre: 'Comparer', sous: 'Avant · pendant · après', id: 'pcomparer', fn: () => entrerComparer() })
  );
  g.appendChild(
    ligneAcc({
      ic: 'plus',
      titre: 'Ajouter à une scène',
      sous: 'Avec ses réglages',
      id: 'pajscene',
      fn: () => {
        fermerPlus();
        ajouterAScene(it, { lvl: S.lvl, el: S.el, arme: S.arme, sel: S.sel });
      }
    })
  );
  g.appendChild(
    ligneAcc({ ic: 'calques', titre: 'Scènes', sous: 'Plusieurs modèles ensemble', id: 'pscene', fn: () => entrerScene() })
  );
  g.appendChild(ligneAcc({ ic: 'crayon', titre: 'Dessiner', sous: 'Planche, dessin 2D', id: 'pdessin', fn: () => versPlanche() }));
  // ce modèle : statut, projet, favori, ses options
  sectionAcc(c, 'Ce modèle');
  const sts = cree('div', 'pstatuts');
  sts.id = 'pstatut';
  sts.setAttribute('role', 'group');
  sts.setAttribute('aria-label', 'Statut');
  const cur = statutDe(it);
  for (const [s, nom, coul] of STATUTS) {
    const b = btnAcc(
      cur === s ? 'actif' : '',
      () => {
        mettreStatut(it, s);
        apresRangement();
        majPlus();
      },
      cree('i'),
      cree('span', '', nom)
    );
    b.style.setProperty('--st', coul);
    b.dataset.s = s;
    b.setAttribute('aria-pressed', cur === s ? 'true' : 'false');
    sts.appendChild(b);
  }
  c.appendChild(sts);
  g = cree('div', 'agroupe');
  c.appendChild(g);
  const n = RG.projets.filter(p => p.m.includes(refM(it))).length;
  g.appendChild(
    ligneAcc({
      ic: 'dossier',
      titre: 'Ajouter au projet…',
      sous: n ? 'Dans ' + n + ' projet' + (n > 1 ? 's' : '') : '',
      id: 'pprojet',
      fn: () => {
        fermerPlus();
        ajouterAuProjet(refM(it), it.n);
      }
    })
  );
  // sa catégorie sur ce téléphone (étape 4 : 12-volet.js)
  const e = entreeDe(it);
  g.appendChild(
    ligneAcc({
      ic: 'calques',
      titre: 'Changer de catégorie…',
      sous: nomCategorie(categorieDe(e, ctx3()), ctx3()),
      id: 'pcategorie',
      fn: () => {
        fermerPlus();
        changerCategorie(e);
      }
    })
  );
  const fav = estFav(it);
  interPlus(
    g,
    'Favori',
    fav,
    () => {
      basculerFav(it);
      apresRangement();
    },
    'pfav'
  );
  g.appendChild(
    ligneAcc({
      ic: 'points',
      titre: 'Toutes ses options',
      sous: estMien(it) ? 'Renommer, supprimer…' : 'Favori, projet, statut…',
      id: 'poptions',
      fn: () => {
        fermerPlus();
        ouvrirOptions(it);
      }
    })
  );
  // un modèle que le dessinateur propose de changer : comparer avec la version du jeu
  let kp = null;
  try {
    kp = cleModele(it);
  } catch (e) {}
  if (kp && PROP.has(kp) && typeof MODELS_JEU !== 'undefined' && MODELS_JEU[kp])
    interPlus(
      g,
      'Voir la proposition (sinon : la version du jeu)',
      !S.jeu,
      () => {
        S.jeu = !S.jeu;
        afficher(it, { recentrer: false, nohash: true });
      },
      'pjeu'
    );
  // la vue : les vues toutes faites, le zoom, puis les interrupteurs et le fond
  sectionAcc(c, 'Vue');
  const gv = cree('div', 'pvues');
  for (const [v, t] of [
    ['face', 'Face'],
    ['dos', 'Dos'],
    ['gauche', 'Gauche'],
    ['droite', 'Droite'],
    ['dessus', 'Dessus'],
    ['trois', '3/4']
  ]) {
    const b = btnAcc('', () => {
      allerVue(v);
      fermerPlus();
    });
    b.textContent = t;
    b.dataset.v = v;
    gv.appendChild(b);
  }
  const zp = btnAcc('', () => zoomer(0.75), ico('plusloupe'), cree('span', '', 'Zoom'));
  zp.id = 'pzoomp';
  zp.setAttribute('aria-label', 'Zoom avant');
  const zm = btnAcc('', () => zoomer(1.33), ico('moinsloupe'), cree('span', '', 'Zoom'));
  zm.id = 'pzoomm';
  zm.setAttribute('aria-label', 'Zoom arrière');
  gv.append(zp, zm);
  c.appendChild(gv);
  g = cree('div', 'agroupe');
  c.appendChild(g);
  interPlus(g, 'Tourner tout seul', VUE.tourne, () => basculerTourne(), 'ptourne');
  interPlus(
    g,
    'Repère de 1,70 m',
    S.ref,
    () => {
      S.ref = !S.ref;
      afficher(it, { recentrer: false, nohash: true });
    },
    'pref'
  );
  if (it.r)
    interPlus(
      g,
      'Emprise au sol',
      S.emp,
      () => {
        S.emp = !S.emp;
        afficher(it, { recentrer: false, nohash: true });
      },
      'pemp'
    );
  if (MODELS[cleModele(it)] && MODELS[cleModele(it)].cel)
    interPlus(
      g,
      'Cel shading',
      S.cel,
      () => {
        S.cel = !S.cel;
        afficher(it, { recentrer: false, nohash: true });
      },
      'pcel'
    );
  const f = cree('div', 'afonds');
  f.id = 'pfonds';
  f.setAttribute('role', 'group');
  f.setAttribute('aria-label', 'Fond de la vue 3D');
  for (const k in FONDS) {
    const pf = cree('i');
    pf.style.background = hexc(FONDS[k][1]);
    const b = btnAcc(
      FOND.choix === k ? 'actif' : '',
      () => {
        changerFond(k);
        majPlus();
      },
      pf,
      cree('span', '', FONDS[k][0])
    );
    b.dataset.f = k;
    b.setAttribute('aria-pressed', FOND.choix === k ? 'true' : 'false');
    f.appendChild(b);
  }
  c.appendChild(f);
  // les infos
  sectionAcc(c, 'Infos');
  const inf = cree('div', 'pinfos');
  inf.textContent =
    (S.stats || '') +
    (it.info ? '\n' + it.info : '') +
    '\nSens : ' +
    sens(it) +
    '\nGroupe : ' +
    it.groupe +
    (typeof PROPOS_ERR !== 'undefined' && PROPOS_ERR.length ? '\nPropositions en erreur : ' + PROPOS_ERR.join(' · ') : '') +
    (sceneInfo && sceneInfo.retouche
      ? '\nRetouches : ' +
        {
          local: 'les tiennes, gardées sur ce téléphone',
          depot: 'celles que tu as envoyées',
          ancien: 'anciennes, plus appliquées (le modèle a changé)'
        }[sceneInfo.retouche]
      : '');
  c.appendChild(inf);
  // l'aide
  bloc('Aide');
  g.appendChild(ligneAcc({ ic: 'aide', titre: 'Gestes et raccourcis', id: 'paide', fn: () => aideRaccourcis() }));
  g.appendChild(
    ligneAcc({ ic: 'envoi', titre: 'Envoyer un dessin', sous: 'La page d’envoi, dossier des dessins', lien: LIEN_DESSIN })
  );
  if (SUPPR.size)
    g.appendChild(
      ligneAcc({ ic: 'corbeille', titre: 'Modèles supprimés', n: SUPPR.size, id: 'psuppr', fn: () => ouvrirSupprimes() })
    );
  const m = cree('div', 'amode');
  m.innerHTML =
    '<b>Comment ça marche</b><ol><li>Dessine sur papier, ou dans Planche (2D) : tes dessins restent sur le téléphone.</li><li>Envoie la photo (Envoyer un dessin) ou, dans Planche, « Envoyer à Grand Dieu tout-puissant », et dis à ton Claude quoi en faire.</li><li>Il fabrique le modèle 3D en code. Tu le vois ici dès qu’il l’a publié. Il n’entre dans le jeu que si Grand Dieu tout-puissant le décide.</li></ol>';
  c.appendChild(m);
  c.scrollTop = st;
}
$('#bplus').addEventListener('click', ouvrirPlus);
$('#pferme').addEventListener('click', fermerPlus);
$('#pfond').addEventListener('click', fermerPlus);
