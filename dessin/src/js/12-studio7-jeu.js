// Le Studio, étapes Test et Final (étape 7 du chantier, 07/12 ; une seule étape « Au jeu » jusqu'au 25/12) : Test vérifie la création et
// demande un essai dans le Direct, Final l'envoie.
// L'écran est l'éditeur en mode « jeu » : la vue 3D (le modèle joué par le kit, comme à l'étape Animation), et à droite (en portrait :
// dessous) les vérifications, les collisions, la version de loin, « Sur l'île » et « Envoyer au jeu ».
//
// Ce que cette étape ajoute au fichier du modèle (seulement quand la carte est à l'étape Test ou Final), au format du lobby :
// - col : les cercles [x, z, rayon] qui arrêtent le joueur au sol (comme les bâtiments du lobby, lus par lobCercles()) ; calculés
//   d'après les pièces à hauteur de joueur ; m.traverse = [ids] : les pièces qu'on traverse (une porte) ;
// - rad : le rayon d'emprise (tout le modèle tient dans ce disque autour de l'origine) ;
// - ctx.loin : la version de loin, sans les petites pièces (« if (!ctx.loin) » devant elles).
// Le modèle n'entre pas dans le jeu tout seul : « Envoyer au jeu » prépare le fichier et un message pour Claude ; c'est
// Grand Dieu tout-puissant qui décide (CLAUDE.md).
Object.assign(SM, { jeu: false, loin: false, jcol: true, jd: null, jcercles: [], jrad: 0 });
const ecritJeuStudio = c => (c.etape || 0) >= 5;
// la boîte d'une pièce seule (un côté à la fois)
function boitesPieceStudio(p) {
  return (p.sym ? [0, 1] : [0]).map(j => {
    const m = matricePieceStudio(p, !!j),
      mn = [1e9, 1e9, 1e9],
      mx = [-1e9, -1e9, -1e9];
    for (let k = 0; k < 8; k++) {
      const q = appliquerStudio(m, coinPieceStudio(p, k), 1);
      for (let a = 0; a < 3; a++) {
        mn[a] = Math.min(mn[a], q[a]);
        mx[a] = Math.max(mx[a], q[a]);
      }
    }
    return { mn, mx };
  });
}
// les petites pièces, enlevées de loin : moins de 12 % de la plus grande dimension du modèle (jamais une pièce d'un groupe assemblé)
function detailsStudio(m) {
  const D = new Set(),
    L = m.pieces.filter(p => !p.cache),
    b = L.length >= 4 ? boiteModeleStudio(L) : null;
  if (!b) return D;
  const gros = Math.max(b.mx[0] - b.mn[0], b.mx[1] - b.mn[1], b.mx[2] - b.mn[2]),
    dans = dansOpStudio(m);
  for (const p of L) {
    if (dans.has(p.id)) continue;
    const q = boitesPieceStudio(p)[0];
    if (Math.max(q.mx[0] - q.mn[0], q.mx[1] - q.mn[1], q.mx[2] - q.mn[2]) < 0.12 * gros) D.add(p.id);
  }
  // (il doit rester quelque chose)
  return D.size < L.length ? D : new Set();
}
// les cercles de collision [x, z, rayon] : une pièce à hauteur de joueur (entre 0,3 m et 1,9 m) arrête le joueur
function collisionsStudio(m) {
  const C = [],
    libres = new Set(m.traverse || []),
    r2 = x => Math.round(x * 100) / 100;
  // (une pièce qui bouge, 12-studio6-animation.js, n'arrête pas le joueur)
  const V = partiesValidesStudio(m);
  for (const p of m.pieces) {
    if (p.cache || libres.has(p.id) || partieDePieceStudio(V, p)) continue;
    for (const q of boitesPieceStudio(p)) {
      if (q.mn[1] > 1.9 || q.mx[1] < 0.3) continue;
      const w = q.mx[0] - q.mn[0],
        d = q.mx[2] - q.mn[2],
        court = Math.min(w, d),
        long = Math.max(w, d),
        cx = (q.mn[0] + q.mx[0]) / 2,
        cz = (q.mn[2] + q.mx[2]) / 2;
      if (long < 0.08) continue;
      // une forme ronde ou presque carrée : un cercle ; une forme longue (un mur) : une rangée de cercles
      const n = Math.min(10, Math.max(1, Math.round(long / Math.max(0.3, court)))),
        r = n === 1 ? long / 2 : Math.max(0.15, court / 2),
        pas = n === 1 ? 0 : (long - 2 * r) / (n - 1);
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0 : -long / 2 + r + i * pas;
        C.push([r2(w >= d ? cx + t : cx), r2(w >= d ? cz : cz + t), r2(r)]);
      }
    }
  }
  // (un cercle tout entier dans un autre ne sert à rien)
  return C.filter((a, i) => !C.some((b, j) => j !== i && Math.hypot(a[0] - b[0], a[1] - b[1]) + a[2] <= b[2] + 0.005 && (a[2] < b[2] - 0.005 || j < i || Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.005)));
}
// le rayon d'emprise : tout le modèle tient dans ce disque autour de l'origine
function empriseStudio(m) {
  let r = 0;
  for (const p of m.pieces) {
    if (p.cache) continue;
    for (const q of boitesPieceStudio(p)) for (const x of [q.mn[0], q.mx[0]]) for (const z of [q.mn[2], q.mx[2]]) r = Math.max(r, Math.hypot(x, z));
  }
  return Math.ceil(r * 10) / 10;
}
// les triangles de la version de loin
function trianglesLoinStudio(c) {
  try {
    return K.prep(recetteStudio(c, 6, true)).tris;
  } catch (e) {
    return trianglesStudio2(c, 6);
  }
}
// les vérifications : [ { k, nom, ok, v } ]
function verificationsStudio(c) {
  const m = modeleStudio(c, 'modele'),
    L = m.pieces.filter(p => !p.cache),
    nb = n => n.toLocaleString('fr-FR').replace(/[  ]/g, ' '),
    mt = x => String(Math.round(x * 100) / 100).replace('.', ',') + ' m',
    V = [];
  if (!L.length) return [{ k: 'modele', nom: 'Modèle', ok: false, v: 'vide : fais d’abord l’étape 3D/Modèle' }];
  const t = trianglesStudio2(c, 6),
    b = boiteModeleStudio(L),
    T = [0, 1, 2].map(a => b.mx[a] - b.mn[a]),
    gros = Math.max(T[0], T[1], T[2]);
  V.push({ k: 'triangles', nom: 'Triangles', ok: !c.budget || t <= c.budget, v: nb(t) + (c.budget ? ' / ' + nb(c.budget) : ' (pas de budget)') });
  V.push({
    k: 'taille',
    nom: 'Taille',
    ok: !c.taille || (gros <= c.taille * 1.35 && gros >= c.taille * 0.5),
    v: T.map(n => String(Math.round(n * 10) / 10).replace('.', ',')).join(' × ') + ' m' + (c.taille ? ' (fiche : ≈ ' + String(c.taille).replace('.', ',') + ' m)' : '')
  });
  V.push({ k: 'sol', nom: 'Posé au sol', ok: Math.abs(b.mn[1]) <= 0.05, v: Math.abs(b.mn[1]) <= 0.05 ? 'oui' : b.mn[1] > 0 ? 'flotte à ' + mt(b.mn[1]) : 's’enfonce de ' + mt(-b.mn[1]) });
  const C = collisionsStudio(m),
    libres = (m.traverse || []).filter(id => m.pieces.some(p => p.id === id)).length;
  V.push({ k: 'collisions', nom: 'Collisions', ok: C.length <= 120, v: (C.length ? C.length + ' cercle' + (C.length > 1 ? 's' : '') : 'aucune') + (libres ? ' · ' + libres + ' traversée' + (libres > 1 ? 's' : '') : '') + ' · emprise ' + mt(empriseStudio(m)) });
  const t1 = trianglesStudio2(c, 1),
    niveaux = m.pieces.some(p => (p.niv || 1) > 1);
  V.push({ k: 'niveaux', nom: 'Niveaux 1 à 6', ok: t1 > 0, v: !niveaux ? 'le même aux six niveaux' : t1 > 0 ? nb(t1) + ' → ' + nb(t) + ' triangles' : 'rien au niveau 1' });
  const tl = trianglesLoinStudio(c),
    moins = t ? Math.round((1 - tl / t) * 100) : 0;
  V.push({ k: 'loin', nom: 'Version de loin', ok: tl > 0, v: moins > 0 ? '−' + moins + ' % (' + nb(tl) + ' triangles)' : 'la même (rien de petit à enlever)' });
  return V;
}
// par-dessus la 3D : les cercles de collision (vert) et l'emprise (orange), au sol
function calqueJeuStudio(x) {
  if (!SM.jcol) return;
  const rond = (cx, cz, r, coul, tirets) => {
    x.beginPath();
    let debut = true;
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * Math.PI * 2,
        q = projeterStudio([cx + Math.cos(a) * r, 0.03, cz + Math.sin(a) * r]);
      if (!q) {
        debut = true;
        continue;
      }
      if (debut) x.moveTo(q[0], q[1]);
      else x.lineTo(q[0], q[1]);
      debut = false;
    }
    x.strokeStyle = coul;
    x.setLineDash(tirets);
    x.stroke();
  };
  x.save();
  x.lineWidth = 1.5;
  for (const k of SM.jcercles) rond(k[0], k[1], k[2], '#3ecf8e', [5, 4]);
  if (SM.jrad) rond(0, 0, SM.jrad, 'rgba(255,138,30,.8)', [2, 5]);
  x.restore();
}
// ---------------------------------------------------------------- l'envoi
function messageJeuStudio(c) {
  const jeu = JEUX_STUDIO.find(j => j[0] === c.jeu) || JEUX_STUDIO[0],
    V = verificationsStudio(c);
  return [
    'Studio de l’Atelier · création ' + c.id + ' « ' + c.nom + ' » · étape 6 sur 6 : Final.',
    'Ma demande : cette création est prête. Fais-la entrer dans ' + jeu[1] + '.',
    'Les vérifications du Studio (' + V.filter(v => v.ok).length + ' sur ' + V.length + ') :',
    ...V.map(v => '– ' + v.nom + ' : ' + v.v + (v.ok ? '' : ' (À REVOIR)') + ' ;'),
    'Le fichier joint ' + nomFichierModeleStudio(c) + ' est le modèle (clé « ' + cleModeleStudio(c) + ' ») : une recette du kit K avec ses collisions',
    '(col : des cercles [x, z, rayon] au sol), son emprise (rad), ses niveaux (ctx.lvl), sa version de loin (ctx.loin) et ses pièces animées.',
    'Le fichier joint studio-' + c.id + '-' + slugStudio(c.nom) + '.json est la création telle qu’elle est sur mon téléphone.',
    'Comment faire : dessin/LISEZMOI.md § 13 (« Les étapes Test et Final »). D’abord range-le en proposition dans dessin/modeles/' + jeu[0] + '/ et montre-le',
    'dans le Direct. Il n’entre dans le jeu que si Grand Dieu tout-puissant le décide (CLAUDE.md) : demande-le-lui si ce n’est pas lui qui t’écrit.'
  ].join('\n');
}
// 'partage', 'enregistre' (pas de partage : le fichier du modèle téléchargé, le message copié) ou 'annule'
async function envoyerJeuStudio(c) {
  const texte = messageJeuStudio(c),
    fichiers = [fichierModeleStudio(c), fichierStudio(c)];
  await F3.copier(texte);
  try {
    if (navigator.canShare && navigator.share) {
      for (const d of [{ files: fichiers, text: texte, title: 'Studio · ' + c.nom }, { files: fichiers.slice(0, 1), text: texte, title: 'Studio · ' + c.nom }]) {
        if (navigator.canShare(d)) {
          await navigator.share(d);
          return 'partage';
        }
      }
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'annule';
  }
  const a = document.createElement('a'),
    u = URL.createObjectURL(fichiers[0]);
  a.href = u;
  a.download = fichiers[0].name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
  return 'enregistre';
}
function feuilleJeuStudio(c) {
  const V = verificationsStudio(c),
    rates = V.filter(v => !v.ok);
  feuilleStudio('Envoyer au jeu', f => {
    f.appendChild(
      cree(
        'p',
        'sttx',
        'Le Studio prépare le fichier du modèle (' + nomFichierModeleStudio(c) + ', avec ses collisions) et un message tout prêt pour Claude. La création entre dans le jeu quand Grand Dieu tout-puissant le décide. Son Claude la recopie alors dans le jeu.'
      )
    );
    if (rates.length) f.appendChild(cree('p', 'sttx stalerte', 'À revoir avant : ' + rates.map(v => v.nom.toLowerCase() + ' (' + v.v + ')').join(' ; ') + '.'));
    const ok = btnAcc('stgros', async () => {
      const r = await envoyerJeuStudio(c);
      if (r === 'annule') return;
      fermerFeuilleStudio();
      changerStudio(c, x => (x.envoye = Date.now()));
      direStudio(r === 'partage' ? 'Envoyé. Le message est aussi copié.' : 'Fichier enregistré, message copié : colle-le à Claude avec le fichier.');
    }, ico('envoi'), cree('span', '', rates.length ? 'Envoyer quand même' : 'Envoyer'));
    ok.id = 'sjenvoi';
    f.appendChild(ok);
  });
}
// ---------------------------------------------------------------- le panneau
function majJeuStudio(c) {
  if (!SM.jd) {
    const d = cree('aside', 'sjd');
    d.id = 'sjd';
    SM.racine.appendChild(d);
    SM.jd = d;
  }
  SM.outil = 'choisir';
  SM.multi = false;
  const m = modeleStudio(c, 'modele'),
    d = SM.jd,
    test = ETAPES_STUDIO[STU.etape].k === 'test',
    y = d.scrollTop;
  synchroniserAnimationStudio(c);
  $('#smvide').hidden = m.pieces.length > 0;
  if (!m.pieces.length) $('#smvide').textContent = 'Rien à vérifier : fais d’abord le modèle (étape 3D/Modèle).';
  SM.jcercles = collisionsStudio(m);
  SM.jrad = m.pieces.length ? empriseStudio(m) : 0;
  const V = verificationsStudio(c),
    bons = V.filter(v => v.ok).length;
  d.replaceChildren();
  const h = cree('div', 'sjh');
  h.id = 'sjpret';
  h.dataset.ok = bons === V.length ? '1' : '0';
  h.append(ico(bons === V.length ? 'coche' : 'aide'), cree('b', '', bons === V.length ? 'Prêt pour le jeu' : 'Pas encore prêt'), cree('span', '', bons + ' / ' + V.length));
  d.appendChild(h);
  const l = cree('div', 'sjverifs');
  l.id = 'sjverifs';
  // (Final ne montre que ce qui reste à revoir)
  for (const v of V.filter(v => test || !v.ok)) {
    const r = cree('div', 'sjverif');
    r.dataset.k = v.k;
    r.dataset.ok = v.ok ? '1' : '0';
    const tx = cree('div');
    tx.append(cree('b', '', v.nom), cree('span', '', v.v));
    r.append(ico(v.ok ? 'coche' : 'fermer'), tx);
    l.appendChild(r);
  }
  d.appendChild(l);
  if (!test && bons < V.length) {
    const rv = btnAcc('stgros contour', () => ((STU.etape = 5), remplirEtapeStudio(), noterEcranBientot()), ico('gauche'), cree('span', '', 'Revenir au Test'));
    rv.id = 'sjretest';
    d.appendChild(rv);
  }
  if (m.pieces.length && test) {
    // la pièce choisie : arrête-t-elle le joueur ?
    const L = m.pieces.filter(p => SM.sel.includes(p.id));
    if (L.length) {
      const libres = L.every(p => (m.traverse || []).includes(p.id)),
        nom = L.length === 1 ? '« ' + L[0].nom + ' »' : L.length + ' pièces',
        b = btnAcc('stgros contour', () =>
          changerStudio(c, x => {
            const mm = modeleStudio(x, 'modele'),
              ids = L.map(p => p.id);
            mm.traverse = (mm.traverse || []).filter(id => !ids.includes(id));
            if (!libres) mm.traverse.push(...ids);
          }), ico(libres ? 'oeilbarre' : 'oeil'), cree('span', '', libres ? nom + ' : on passe à travers' : nom + ' : arrête le joueur'));
      b.id = 'sjtraverse';
      b.setAttribute('aria-label', (libres ? 'On passe à travers ' : 'Le joueur est arrêté par ') + nom + ' (toucher pour changer)');
      d.appendChild(b);
    } else d.appendChild(cree('p', 'sjaide', 'Les cercles verts arrêtent le joueur. Touche une pièce (une porte…) pour qu’on passe à travers.'));
    const deux = cree('div', 'sjdeux');
    const col = btnAcc('stgros contour', () => {
      SM.jcol = !SM.jcol;
      majModeleStudio();
    }, ico('cible'), cree('span', '', SM.jcol ? 'Cercles' : 'Sans cercles'));
    col.id = 'sjcol';
    col.setAttribute('aria-label', SM.jcol ? 'Cacher les cercles de collision et l’emprise' : 'Montrer les cercles de collision et l’emprise');
    col.classList.toggle('on', SM.jcol);
    const loin = btnAcc('stgros contour', () => {
      SM.loin = !SM.loin;
      majModeleStudio();
    }, ico('moinsloupe'), cree('span', '', SM.loin ? 'Vu de loin' : 'Vu de près'));
    loin.id = 'sjloin';
    loin.classList.toggle('on', SM.loin);
    loin.setAttribute('aria-label', SM.loin ? 'La version de loin est montrée (toucher pour revenir à la version de près)' : 'Montrer la version de loin, sans les petites pièces');
    deux.append(col, loin);
    d.appendChild(deux);
  }
  if (m.pieces.length) {
    const bas = cree('div', 'sjdeux');
    const ile = btnAcc('stgros contour', () => {
      SM.ile = !SM.ile;
      majModeleStudio();
      cadrerModeleStudio();
    }, ico('globe'), cree('span', '', SM.ile ? 'Sans l’île' : 'Sur l’île'));
    ile.id = 'sjile';
    ile.classList.toggle('on', SM.ile);
    // Test : un essai fait par Claude, à regarder dans le Direct (la demande part par l'envoi du Studio) ; Final : l'envoi au jeu
    const env = test
      ? btnAcc('stgros', () => feuilleClaudeStudio(c, 5, IDEES_STUDIO.test[0] + '.'), ico('direct'), cree('span', '', 'Essai en direct'))
      : btnAcc('stgros', () => feuilleJeuStudio(c), ico('envoi'), cree('span', '', 'Envoyer au jeu'));
    env.id = test ? 'sjessai' : 'sjenvoyer';
    bas.append(ile, env);
    d.appendChild(bas);
    if (test && c.etape === 5) {
      const fin = btnAcc('stgros contour', () => {
        STU.etape = 6;
        changerStudio(c, x => (x.etape = 6));
      }, cree('span', '', 'Test fini : Final'), ico('droite'));
      fin.id = 'sjfini';
      d.appendChild(fin);
    }
    if (!test && c.envoye) d.appendChild(cree('p', 'sjaide', 'Envoyé ' + quandStudio(c.envoye) + '. Suis la suite dans l’onglet Direct.')).id = 'sjenvoye';
  }
  d.scrollTop = y;
}
