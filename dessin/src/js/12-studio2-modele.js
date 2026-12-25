// Le Studio, étape « Modèle » : l'éditeur 3D (étape 2 du chantier, 07/12 ; maquette : maquettes/studio/studio-modele.png).
// On y fabrique un modèle à la main, pièce par pièce : des formes (cube, boule, cylindre, cône, arche, escalier, pyramide, toit, anneau,
// rocher) qu'on choisit, déplace, tourne et étire au doigt avec les flèches de couleur (X rouge, Y vert, Z bleu) ; pivot, aimant, symétrie
// X, dupliquer, grouper, calques (voir / cacher), propriétés (nom, position, rotation, taille), matières (marbre, pierre, bois, or, métal,
// tissu), palette de l'île, « Apparaît au niveau 1 à 6 », compteur de triangles / budget.
// LE PLUS IMPORTANT : ce qu'on fabrique est un vrai modèle du projet. La création est rangée dans la carte (c.modele = { v: 1, pieces,
// groupes }) et codeModeleStudio(c) en écrit le fichier .js, dans le format des modèles en code de l'Atelier (recette du kit K, comme
// dessin/modeles/) : MODELS['studio.<nom>'] = ctx => { const b = K.make(…); b.add(K.box(1,1,1), { p, r, s, c }); … return b; }, avec
// son nom, son origine, sa catégorie, et la création elle-même sur la ligne « .studio » (pour la rouvrir dans le Studio sur n'importe
// quel téléphone : importerModelesStudio). L'éditeur montre chaque pièce avec les mêmes formes et les mêmes options que ce fichier
// (optionsPieceStudio sert aux deux) : ce qu'on voit est ce qui est écrit.
// Une pièce : { id, nom, f (forme), p: [x, y, z] (son centre, mètres), r: [x, y, z] (degrés), s: [x, y, z] (sa taille, mètres),
//   c: '#rrggbb' ou 'el:main' (couleur de l'élément), mat (matière), niv (1 à 6 : elle apparaît à ce niveau), sym (1 : sa jumelle de
//   l'autre côté de l'axe X), g (son groupe), pv: [x, y, z] (son pivot, depuis son centre), cache (1 : cachée dans l'éditeur) }.
// La 3D : une scène à lui, dessinée avec la 3D commune puis recopiée dans sa toile (comme le Direct) ; les flèches, le cadre de la
// pièce choisie et le pivot sont dessinés par-dessus, en 2D.
// les formes : nom, icône, et l'expression du kit K qui la fabrique (toutes tiennent dans un cube de 1 m, centré)
const FORMES_STUDIO = {
  cube: { n: 'Cube', i: 'cube', k: 'K.box(1, 1, 1)' },
  boule: { n: 'Boule', i: 'boule', k: 'K.sph(0.5, 12, 8)' },
  cylindre: { n: 'Cylindre', i: 'cylindre', k: 'K.cyl(0.5, 0.5, 1, 16)' },
  cone: { n: 'Cône', i: 'cone', k: 'K.cyl(0, 0.5, 1, 16)' },
  arche: { n: 'Arche', i: 'arche', k: 'SF.arche()' },
  escalier: { n: 'Escalier', i: 'escalier', k: 'SF.escalier()' },
  pyramide: { n: 'Pyramide', i: 'pyramide', k: 'K.box(1, 1, 1, 0, 0)' },
  toit: { n: 'Toit', i: 'toit', k: 'K.box(1, 1, 1, 1, 0)' },
  anneau: { n: 'Anneau', i: 'anneau', k: 'K.torus(0.35, 0.15, 8, 16)' },
  rocher: { n: 'Rocher', i: 'rocher', k: 'K.rock(0.5, 3, 1)' }
};
// les deux formes que le kit n'a pas : un profil (x, y) extrudé en profondeur. Ce texte est exécuté ici ET recopié dans le fichier du
// modèle quand il s'en sert (le fichier tourne seul, avec K).
const SF_STUDIO_SRC = [
  '  // les formes du Studio que le kit n’a pas : un profil (x, y) debout, extrudé de 1 m en profondeur',
  '  const SF = (() => {',
  '    const profil = pts => {',
  '      const v = K.prism(pts.map(q => [q[0], -q[1]]), 1, { y0: -0.5 }).v.slice();',
  '      for (let i = 0; i < v.length; i += 3) [v[i + 1], v[i + 2]] = [-v[i + 2], v[i + 1]];',
  '      return { v, n: null };',
  '    };',
  '    const arc = [];',
  '    for (let i = 0; i <= 8; i++) arc.push([0.3 * Math.cos((i / 8) * Math.PI), 0.1 + 0.3 * Math.sin((i / 8) * Math.PI)]);',
  '    return {',
  '      arche: () => profil([[-0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0.5, -0.5], [0.3, -0.5], ...arc, [-0.3, -0.5]]),',
  '      escalier: () => profil([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [0.25, 0.5], [0.25, 0.25], [0, 0.25], [0, 0], [-0.25, 0], [-0.25, -0.25], [-0.5, -0.25]])',
  '    };',
  '  })();'
].join('\n');
// les matières : nom, couleur de départ, et la finition (options de b.add : canal brillant, facettes plus ou moins marquées, dégradé)
const MATIERES_STUDIO = {
  marbre: { n: 'Marbre', c: '#ece6da', o: { ch: 's', jit: 0.03 } },
  pierre: { n: 'Pierre', c: '#8b93a1', o: { jit: 0.1 } },
  bois: { n: 'Bois', c: '#8f6236', o: { jit: 0.07 }, haut: 1.14 },
  or: { n: 'Or', c: '#e0b34a', o: { ch: 's', jit: 0.05 } },
  metal: { n: 'Métal', c: '#aab4bd', o: { ch: 's', jit: 0.02 } },
  tissu: { n: 'Tissu', c: '#d9503f', o: { jit: 0, flat: false } }
};
// la palette de l'île : les couleurs communes du kit (K.PAL) les plus utiles, puis celles de l'élément de la fiche
const PALETTE_STUDIO = ['white', 'cream', 'bone', 'steel', 'iron', 'black', 'wood', 'woodD', 'plank', 'bronze', 'gold', 'cloth', 'purple', 'leaf', 'pine', 'crystal', 'ice', 'lava'];
const ELTEINTES_STUDIO = [
  ['main', 'Élément'],
  ['light', 'Clair'],
  ['dark', 'Sombre'],
  ['deep', 'Profond'],
  ['glow', 'Lueur']
];
const SM = {
  on: false,
  id: '',
  sel: [],
  outil: 'choisir',
  aimant: 0.25,
  niveau: 6,
  joueur: true,
  multi: false,
  onglet: 'forme',
  vue: { az: 35, el: 24, d: 12, tx: 0, ty: 1.2, tz: 0 },
  scene: null,
  cam: null,
  objets: new Map(),
  geos: new Map(),
  formes: new Map(),
  dirty: true,
  geste: null,
  doigts: new Map(),
  sf: null,
  racine: null,
  groupesFermes: new Set(),
  // (12-studio3-plus.js) les résultats des groupes assemblés, la gomme du pinceau d'usure, la profondeur des pièces de l'Atelier
  // (12-studio4-maquette.js) ce que l'éditeur travaille : 'modele' ou 'maquette' (tout en gris), et le bout d'île autour
  champ: 'modele',
  gris: false,
  ile: false,
  ile3d: null,
  ops: new Map(),
  gomme: false,
  pile: 0
};
const AXES_STUDIO = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1]
];
const COUL_AXES_STUDIO = ['#ef5b5b', '#5fd38a', '#5b8cfa'];
// ---------------------------------------------------------------- les données
function modeleStudio(c, champ) {
  const k = champ || SM.champ || 'modele';
  if (!c[k] || typeof c[k] !== 'object' || !Array.isArray(c[k].pieces)) c[k] = { v: 1, pieces: [], groupes: [] };
  if (!Array.isArray(c[k].groupes)) c[k].groupes = [];
  return c[k];
}
const carteModeleStudio = () => carteStudio(SM.id);
const piecesStudio = () => {
  const c = carteModeleStudio();
  return c ? modeleStudio(c).pieces : [];
};
const pieceStudio = id => piecesStudio().find(p => p.id === id) || null;
const choisiesStudio = () => piecesStudio().filter(p => SM.sel.includes(p.id));
const arrondiStudio = (x, n = 3) => {
  const k = Math.pow(10, n);
  return Math.round(x * k) / k || 0;
};
function idPieceStudio(m) {
  let n = m.pieces.length + 1;
  while (m.pieces.some(p => p.id === 'p' + n) || m.groupes.some(g => g.id === 'p' + n)) n++;
  return 'p' + n;
}
// la forme d'une pièce (fabriquée une fois) : { v, n }
function formeStudio(f) {
  if (!SM.formes.has(f)) {
    if (!SM.sf) SM.sf = new Function('K', SF_STUDIO_SRC + '\n  return SF;')(K);
    SM.formes.set(f, new Function('K', 'SF', 'return ' + (FORMES_STUDIO[f] || FORMES_STUDIO.cube).k + ';')(K, SM.sf));
  }
  return SM.formes.get(f);
}
// la couleur d'une pièce, en nombre (P : les couleurs de l'élément)
function couleurStudio(p, P) {
  if (SM.gris) return GRIS_MAQUETTE_STUDIO;
  const c = String(p.c || '#cccccc');
  if (c.startsWith('el:')) return P[c.slice(3)] === undefined ? P.main : P[c.slice(3)];
  return parseInt(c.slice(1), 16) || 0;
}
// les options de b.add pour une pièce (jumelle : l'autre côté de l'axe X) : les mêmes dans l'éditeur et dans le fichier écrit
function optionsPieceStudio(p, P, jumelle) {
  const m = SM.gris ? MATIERES_STUDIO.pierre : MATIERES_STUDIO[p.mat] || MATIERES_STUDIO.pierre,
    c = couleurStudio(p, P),
    d = Math.PI / 180,
    o = {
      p: jumelle ? [-p.p[0], p.p[1], p.p[2]] : p.p.slice(),
      r: jumelle ? [p.r[0] * d, -p.r[1] * d, -p.r[2] * d] : p.r.map(x => x * d),
      s: jumelle ? [-p.s[0], p.s[1], p.s[2]] : p.s.slice(),
      c
    };
  if (m.haut) o.c2 = K.hex(K.shade(c, m.haut));
  Object.assign(o, m.o);
  // l'usure (0 à 1) : le bas plus sombre, les faces plus inégales
  if (p.u && !SM.gris) {
    o.ao = arrondiStudio(0.5 * p.u);
    o.jit = arrondiStudio((o.jit === undefined ? 0.05 : o.jit) + 0.22 * p.u);
  }
  return o;
}
// le nombre de triangles du modèle, au niveau donné
function trianglesStudio2(c, niveau) {
  let t = 0;
  const m = modeleStudio(c),
    ops = groupesOpStudio(m),
    dans = dansOpStudio(m);
  for (const p of m.pieces) if (!dans.has(p.id) && (p.niv || 1) <= niveau) t += (formePieceStudio(p).v.length / 9) * (p.sym ? 2 : 1);
  // (un groupe assemblé : les triangles de son résultat)
  for (const x of ops) if ((x.base.niv || 1) <= niveau) for (const v of resultatOpStudio(x).values()) t += v.length / 9;
  return t;
}
// ---------------------------------------------------------------- le fichier du modèle (recette du kit K)
const cleModeleStudio = c => 'studio.' + slugStudio(c.nom);
const nomFichierModeleStudio = c => 'studio-' + slugStudio(c.nom) + '.js';
function codeModeleStudio(c) {
  // (toujours le modèle, à ses couleurs, même si l'éditeur est sur la maquette)
  const gris = SM.gris,
    champ = SM.champ;
  SM.gris = false;
  SM.champ = 'modele';
  try {
    return codeModele2Studio(c);
  } finally {
    SM.gris = gris;
    SM.champ = champ;
  }
}
function codeModele2Studio(c) {
  const m = modeleStudio(c, 'modele'),
    cle = cleModeleStudio(c),
    nb = x => String(arrondiStudio(x)),
    tri = a => '[' + a.map(nb).join(', ') + ']',
    hex = n => '0x' + n.toString(16).padStart(6, '0'),
    q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/[\r\n]+/g, ' ') + "'",
    niveaux = m.pieces.some(p => (p.niv || 1) > 1),
    ops = groupesOpStudio(m),
    dans = dansOpStudio(m),
    sf = m.pieces.some(p => !dans.has(p.id) && p.f !== 'modele' && /^SF\./.test((FORMES_STUDIO[p.f] || FORMES_STUDIO.cube).k)),
    // (12-studio6-animation.js) les parties qui bougent : chacune a son constructeur (a1, a2…), le reste va dans b (« body »)
    V = partiesValidesStudio(m),
    // (12-studio7-jeu.js) à l'étape Au jeu : les collisions, l'emprise, les petites pièces enlevées de loin
    auJeu = ecritJeuStudio(c),
    petites = auJeu ? detailsStudio(m) : new Set(),
    cercles = auJeu ? collisionsStudio(m) : [],
    cons = p => {
      const x = partieDePieceStudio(V, p);
      return x ? 'a' + (V.indexOf(x) + 1) : 'b';
    };
  // la fin des options d'une pièce : sa matière et son usure (comme optionsPieceStudio)
  const matiere = (p, mat) => {
    let o = '';
    const mo = Object.assign({}, mat.o);
    if (p.u) {
      mo.ao = arrondiStudio(0.5 * p.u);
      mo.jit = arrondiStudio((mo.jit === undefined ? 0.05 : mo.jit) + 0.22 * p.u);
    }
    for (const k of Object.keys(mo)) o += ', ' + k + ': ' + (typeof mo[k] === 'string' ? q(mo[k]) : mo[k]);
    return o;
  };
  const ligne = (p, jumelle) => {
    const mat = MATIERES_STUDIO[p.mat] || MATIERES_STUDIO.pierre,
      s = jumelle ? [-p.s[0], p.s[1], p.s[2]] : p.s,
      pos = jumelle ? [-p.p[0], p.p[1], p.p[2]] : p.p,
      r = jumelle ? [p.r[0], -p.r[1], -p.r[2]] : p.r,
      el = String(p.c).startsWith('el:'),
      coul = el ? 'P.' + String(p.c).slice(3) : hex(couleurStudio(p, K.EL.neutre));
    let o = 'p: ' + tri(pos);
    if (r.some(x => x)) o += ', r: [' + r.map(x => (x ? nb(x) + ' * D' : '0')).join(', ') + ']';
    o += ', s: ' + tri(s);
    const conds = ((p.niv || 1) > 1 ? ['L >= ' + p.niv] : []).concat(petites.has(p.id) ? ['!ctx.loin'] : []),
      si = conds.length ? 'if (' + conds.join(' && ') + ') ' : '';
    // une pièce de l'Atelier : son modèle recopié (b.use), à sa place
    if (p.f === 'modele') {
      const it = TOUS.find(i => i.k === p.k),
        cx = it && it.ctx && Object.keys(it.ctx).length ? 'Object.assign(' + JSON.stringify(it.ctx) + ', ctx)' : 'ctx';
      return '    ' + si + '{ const o = MODELS[' + q(p.k) + '] && MODELS[' + q(p.k) + '](' + cx + '); for (const x of !o ? [] : o.items ? [o] : (o.parts || []).map(k => k.b)) ' + cons(p) + '.use(x, { ' + o + ' }); }';
    }
    o += ', c: ' + coul;
    if (mat.haut) o += ', c2: K.hex(K.shade(' + coul + ', ' + mat.haut + '))';
    o += matiere(p, mat);
    return '    ' + si + cons(p) + '.add(' + (FORMES_STUDIO[p.f] || FORMES_STUDIO.cube).k + ', { ' + o + ' });';
  };
  const L = [
    '// ' + c.nom + ' (' + cle + ') : une création du Studio de l’Atelier (carte ' + c.id + '), écrite par le Studio (dessin/LISEZMOI.md § 13).',
    '// Pour la changer : rouvre-la dans le Studio (la création est rangée sur la ligne « .studio »), ou change ce code et enlève cette ligne.',
    c.sert ? '// À quoi ça sert : ' + c.sert.replace(/[\r\n]+/g, ' ') : '',
    '{',
    sf ? SF_STUDIO_SRC : '',
    '  MODELS[' + q(cle) + '] = ctx => {',
    '    const b = K.make(11),',
    ...V.map((x, i) => '      a' + (i + 1) + ' = K.make(' + (12 + i) + '), // ' + x.titre + ' : ' + x.pt.mouv.map(v => (TYPES_ANIM_STUDIO.find(k => k[0] === v.t) || TYPES_ANIM_STUDIO[0])[1].toLowerCase()).join(', ')),
    // (les couleurs de l'élément : celui qu'on lui donne, sinon celui de la fiche)
    '      P = ctx.P || K.EL[ctx.el] || K.EL.' + (K.EL[c.element] ? c.element : 'neutre') + ',',
    niveaux ? '      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 6))),' : '',
    '      D = Math.PI / 180;'
  ];
  const faits = new Set();
  for (const p of m.pieces) {
    if (dans.has(p.id)) {
      // un groupe assemblé (souder, creuser, garder le commun) : son résultat, triangle par triangle, à la place de sa première pièce
      const x = ops.find(k => k.membres.includes(p));
      if (faits.has(x.g.id)) continue;
      faits.add(x.g.id);
      const R = resultatOpStudio(x),
        nomOp = (OPS_STUDIO.find(k => k[0] === x.g.op) || OPS_STUDIO[0])[1].toLowerCase();
      L.push('    // ' + x.g.nom + ' (' + nomOp + ') : ' + x.membres.map(k => k.nom).join(', ') + '. Le résultat calculé par le Studio ; pour le changer : rouvre la création dans le Studio.');
      for (const k of x.membres) {
        const v = R.get(k.id);
        if (!v || !v.length) continue;
        const mat = MATIERES_STUDIO[k.mat] || MATIERES_STUDIO.pierre,
          el = String(k.c).startsWith('el:'),
          coul = el ? 'P.' + String(k.c).slice(3) : hex(couleurStudio(k, K.EL.neutre));
        let o = 'c: ' + coul;
        if (mat.haut) o += ', c2: K.hex(K.shade(' + coul + ', ' + mat.haut + '))';
        o += matiere(k, mat);
        L.push('    ' + ((x.base.niv || 1) > 1 ? 'if (L >= ' + x.base.niv + ') ' : '') + cons(x.base) + '.add({ v: [' + v.map(nb).join(',') + '], n: null }, { ' + o + ' });');
      }
      continue;
    }
    L.push('    // ' + p.nom + (p.sym ? ' (et sa jumelle, de l’autre côté)' : ''));
    L.push(ligne(p, false));
    if (p.sym) L.push(ligne(p, true));
  }
  // la création, pour la rouvrir dans le Studio (sans les images, les notes ni les demandes)
  const garde = { ve: 2, id: c.id, nom: c.nom, etape: c.etape, qui: c.qui, sert: c.sert, taille: c.taille, element: c.element, budget: c.budget, jeu: c.jeu, notes: c.notes, modif: c.modif, modele: m };
  // (sa maquette, si elle en a une, et la marque de l'exemple : pour retrouver la création entière sur un autre téléphone)
  if (c.maquette && c.maquette.pieces && c.maquette.pieces.length) garde.maquette = c.maquette;
  // (ce que Claude a fait, et ce qui est validé)
  if (c.faitpar) garde.faitpar = c.faitpar;
  if (c.exemple) garde.exemple = true;
  // (des parties qui bougent : une recette à pièces, que le kit anime avec K.pose ; sinon un simple constructeur)
  const obj = o => '{ ' + Object.keys(o).map(k => k + ': ' + (typeof o[k] === 'string' ? q(o[k]) : o[k])).join(', ') + ' }';
  if (V.length || auJeu) {
    L.push("    return { parts: [", "      { name: 'body', b }" + (V.length ? ',' : ''));
    V.forEach((x, i) => L.push('      { name: ' + q(x.nom) + ', b: a' + (i + 1) + ', pivot: ' + tri((x.pt.pivot || [0, 0, 0]).map(n => +n || 0)) + ', anim: [' + animKStudio(x.pt).map(obj).join(', ') + '] }' + (i < V.length - 1 ? ',' : '')));
    if (auJeu) {
      L.push('    ],');
      L.push('    // les collisions : des cercles [x, z, rayon] au sol qui arrêtent le joueur ; rad : le rayon d’emprise');
      L.push('    col: [' + cercles.map(k => '[' + k.map(nb).join(', ') + ']').join(', ') + '],');
      L.push('    rad: ' + nb(empriseStudio(m)) + ' };');
    } else L.push('    ] };');
  }
  L.push(
    V.length || auJeu ? '' : '    return b;',
    '  };',
    '  MODELS[' + q(cle) + '].nom = ' + q(c.nom) + ';',
    '  MODELS[' + q(cle) + "].origine = { de: 'app' };",
    '  MODELS[' + q(cle) + "].categorie = 'Studio';",
    '  MODELS[' + q(cle) + '].studio = ' + JSON.stringify(garde) + ';',
    '}',
    ''
  );
  return L.filter(x => x !== '').join('\n') + '\n';
}
// les créations du Studio publiées (un modèle de la page avec sa ligne « .studio ») deviennent des cartes, si ce téléphone ne les a pas
function importerModelesStudio(d) {
  if (typeof MODELS === 'undefined') return false;
  let recu = false;
  for (const k of Object.keys(MODELS)) {
    // des étapes complétées par Claude, à partir du dessin (12-studio8-completer.js)
    if (MODELS[k] && MODELS[k].retour) {
      if (recevoirRetourStudio(d, k, MODELS[k].retour)) recu = true;
      continue;
    }
    const s = MODELS[k] && MODELS[k].studio,
      pour = MODELS[k] && MODELS[k].pourCarte;
    // le retour de Claude (07/12, « il devrait apparaître ici, à la suite, pour continuer le travail ») : un modèle publié qui dit
    // « .pourCarte = 'SQRVK3' » est le travail rendu pour cette carte. Il y entre une seule fois (c.recus), posé d'un bloc comme une
    // pièce de l'Atelier ; la carte arrive à l'étape Modèle. Sur un téléphone qui n'a pas la carte, elle est créée.
    if (typeof pour === 'string' && pour && !(d.oublies || []).some(o => o === pour || o === '*')) {
      let c = d.cartes.find(x => x.id === pour);
      if (!c) {
        c = carteSaineStudio({ id: pour, nom: MODELS[k].nom || k, etape: 3, qui: 'claude', sert: '', cree: Date.now(), modif: Date.now() });
        d.cartes.push(c);
      }
      if (!(Array.isArray(c.recus) && c.recus.includes(k))) {
        c.recus = (Array.isArray(c.recus) ? c.recus : []).concat(k);
        c.rendu = c.publie = k;
        if (!(c.modele && Array.isArray(c.modele.pieces) && c.modele.pieces.length))
          c.modele = { v: 1, pieces: [{ id: 'p1', nom: String(MODELS[k].nom || k).slice(0, 40), f: 'modele', k, p: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1], c: '#cccccc', mat: 'pierre', niv: 1 }], groupes: [] };
        if (c.etape < 3) c.etape = 3;
        c.notes.modele = ('Rendu par Claude : « ' + (MODELS[k].nom || k) + ' », posé ici d’un bloc. ' + (c.notes.modele || '')).trim();
        c.faitpar = Object.assign({}, c.faitpar, { modele: { t: Date.now(), ok: 0 } });
        c.modif = Date.now();
        recu = true;
      }
      continue;
    }
    // (une carte publiée que ce téléphone a supprimée ne revient pas : d.oublies ; « * » : aucune, pour les tests)
    if (!s || typeof s !== 'object' || !s.id || d.cartes.some(c => c.id === s.id) || (d.oublies || []).some(o => o === s.id || o === '*')) continue;
    try {
      d.cartes.push(carteSaineStudio(Object.assign(JSON.parse(JSON.stringify(s)), { publie: k })));
    } catch (_) {}
  }
  return recu;
}
// ---------------------------------------------------------------- la scène
function sceneModeleStudio() {
  if (SM.scene) return;
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x12151c);
  s.add(new THREE.HemisphereLight(0xe6eeff, 0x6b7280, 0.74));
  const so = new THREE.DirectionalLight(0xfff0d2, 0.95);
  so.position.set(-6, 10, 7);
  s.add(so);
  s.add(so.target);
  // le sol : une grille d'un mètre, et les axes X (rouge) et Z (bleu)
  const tc = document.createElement('canvas');
  tc.width = tc.height = 64;
  const x = tc.getContext('2d');
  x.fillStyle = '#151922';
  x.fillRect(0, 0, 64, 64);
  x.strokeStyle = 'rgba(160,175,210,.34)';
  x.lineWidth = 2;
  x.strokeRect(0, 0, 64, 64);
  const tx = new THREE.CanvasTexture(tc);
  tx.wrapS = tx.wrapT = 1000;
  tx.repeat.set(40, 40);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: tx }));
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = -0.002;
  s.add(sol);
  const ax = new THREE.Mesh(new THREE.BoxGeometry(40, 0.004, 0.035), new THREE.MeshBasicMaterial({ color: 0xb94a4a }));
  const az = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.004, 40), new THREE.MeshBasicMaterial({ color: 0x4a6fc9 }));
  s.add(ax, az);
  // le joueur de 1,80 m, pour l'échelle
  const jo = new THREE.Group();
  const gris = new THREE.MeshLambertMaterial({ color: 0xaeb4c0 });
  const corps = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.5, 0.26), gris);
  corps.position.y = 0.75;
  const tete = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), gris);
  tete.position.y = 1.66;
  jo.add(corps, tete);
  s.add(jo);
  const pieces = new THREE.Group();
  s.add(pieces);
  Object.assign(SM, { scene: s, cam: new THREE.PerspectiveCamera(45, 1, 0.05, 400), joueur3d: jo, groupe3d: pieces });
}
// la géométrie d'une pièce (forme, couleur, matière ; jumelle : en miroir), gardée
function geoPieceStudio(p, P, jumelle) {
  const c = couleurStudio(p, P),
    x = p.f === 'modele' ? ctxPieceStudio() : null,
    cle = [p.f, c, p.mat, jumelle ? 1 : 0, p.u || 0, x ? p.k + '/' + x.lvl + '/' + x.el : ''].join('|');
  if (!SM.geos.has(cle)) {
    const o = optionsPieceStudio(p, P, false),
      b = K.make(11);
    if (x) {
      const L = constructeursModeleStudio(p.k, x);
      for (const k of L) b.use(k, { s: jumelle ? [-1, 1, 1] : [1, 1, 1] });
      if (!L.length) b.add(formeStudio('cube'), { c: 0x8b93a1 });
    } else b.add(formeStudio(p.f), Object.assign(o, { p: [0, 0, 0], r: [0, 0, 0], s: jumelle ? [-1, 1, 1] : [1, 1, 1] }));
    SM.geos.set(cle, K.geos(b.bake({})));
  }
  return { cle, gs: SM.geos.get(cle) };
}
// met la scène d'accord avec la création : un objet par pièce (et par jumelle), à sa place
function synchroniserModeleStudio() {
  const c = carteModeleStudio();
  if (!c || !SM.scene) return;
  const P = K.EL[c.element || 'neutre'] || K.EL.neutre,
    d = Math.PI / 180,
    vus = new Set(),
    mod = modeleStudio(c),
    dans = dansOpStudio(mod);
  // les groupes assemblés : un objet pour le résultat (ses pièces d'origine ne sont pas montrées)
  for (const x of groupesOpStudio(mod)) {
    const k = 'G' + x.g.id;
    resultatOpStudio(x);
    const cle2 = SM.ops.get(x.g.id + '!cle') + JSON.stringify(x.membres.map(p => [p.c, p.mat, p.u || 0])) + (c.element || '');
    vus.add(k);
    let o = SM.objets.get(k);
    if (!o || o.userData.cle !== cle2) {
      if (o) SM.groupe3d.remove(o);
      o = K.obj(K.geos(constructeurOpStudio(x, P, K.make(11)).bake({})), { cast: false, recv: false });
      o.userData.cle = cle2;
      SM.groupe3d.add(o);
      SM.objets.set(k, o);
    }
    o.visible = !x.base.cache && (x.base.niv || 1) <= SM.niveau;
  }
  for (const p of mod.pieces) {
    if (dans.has(p.id)) continue;
    for (const j of p.sym ? [0, 1] : [0]) {
      const k = p.id + (j ? '~' : ''),
        g = geoPieceStudio(p, P, !!j);
      vus.add(k);
      let o = SM.objets.get(k);
      if (!o || o.userData.cle !== g.cle) {
        if (o) SM.groupe3d.remove(o);
        o = K.obj(g.gs, { cast: false, recv: false });
        o.userData.cle = g.cle;
        SM.groupe3d.add(o);
        SM.objets.set(k, o);
      }
      o.position.set(j ? -p.p[0] : p.p[0], p.p[1], p.p[2]);
      o.rotation.set(p.r[0] * d, (j ? -1 : 1) * p.r[1] * d, (j ? -1 : 1) * p.r[2] * d);
      o.scale.set(p.s[0], p.s[1], p.s[2]);
      o.visible = !p.cache && (p.niv || 1) <= SM.niveau;
    }
  }
  for (const [k, o] of SM.objets) {
    if (vus.has(k)) continue;
    SM.groupe3d.remove(o);
    SM.objets.delete(k);
  }
  SM.joueur3d.visible = SM.joueur;
  // le joueur se tient à droite du modèle
  const b = boiteModeleStudio();
  SM.joueur3d.position.set(b ? b.mx[0] + 0.7 : 1.2, 0, b ? Math.min(b.mx[2], 1.5) : 0);
  SM.dirty = true;
}
// ---------------------------------------------------------------- un peu de géométrie
// la matrice 3 × 4 d'une pièce (comme K.trs), et son inverse
function matricePieceStudio(p, jumelle) {
  const o = optionsPieceStudio(p, K.EL.neutre, jumelle);
  return K.trs(o.p, o.r, o.s);
}
function inverseStudio(m) {
  const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
  const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C || 1e-12;
  const r = [A / det, (c * h - b * i) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, (c * d - a * f) / det, C / det, (b * g - a * h) / det, (a * e - b * d) / det];
  return [r[0], r[1], r[2], -(r[0] * m[3] + r[1] * m[7] + r[2] * m[11]), r[3], r[4], r[5], -(r[3] * m[3] + r[4] * m[7] + r[5] * m[11]), r[6], r[7], r[8], -(r[6] * m[3] + r[7] * m[7] + r[8] * m[11])];
}
const appliquerStudio = (m, v, w) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2] + m[3] * w, m[4] * v[0] + m[5] * v[1] + m[6] * v[2] + m[7] * w, m[8] * v[0] + m[9] * v[1] + m[10] * v[2] + m[11] * w];
// la boîte de tout le modèle (les pièces visibles) : { mn, mx } ou null
function boiteModeleStudio(liste) {
  const mn = [1e9, 1e9, 1e9],
    mx = [-1e9, -1e9, -1e9];
  let n = 0;
  for (const p of liste || piecesStudio()) {
    if (!liste && (p.cache || (p.niv || 1) > SM.niveau)) continue;
    for (const j of p.sym ? [false, true] : [false]) {
      const m = matricePieceStudio(p, j);
      for (let k = 0; k < 8; k++) {
        const q = appliquerStudio(m, coinPieceStudio(p, k), 1);
        for (let a = 0; a < 3; a++) {
          mn[a] = Math.min(mn[a], q[a]);
          mx[a] = Math.max(mx[a], q[a]);
        }
      }
      n++;
    }
  }
  return n ? { mn, mx } : null;
}
// la caméra : sa place, ses trois directions, et de quoi passer du monde à l'écran et retour
function camModeleStudio(w, h) {
  const v = SM.vue,
    az = (v.az * Math.PI) / 180,
    el = (v.el * Math.PI) / 180,
    pos = [v.tx + Math.sin(az) * Math.cos(el) * v.d, v.ty + Math.sin(el) * v.d, v.tz + Math.cos(az) * Math.cos(el) * v.d],
    nz = a => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    av = nz([v.tx - pos[0], v.ty - pos[1], v.tz - pos[2]]),
    dr = nz(cr(av, [0, 1, 0])),
    ht = cr(dr, av);
  return (SM.camera = { pos, av, dr, ht, w, h, f: 1 / Math.tan((45 * Math.PI) / 360) });
}
function projeterStudio(q) {
  const C = SM.camera,
    v = [q[0] - C.pos[0], q[1] - C.pos[1], q[2] - C.pos[2]],
    z = v[0] * C.av[0] + v[1] * C.av[1] + v[2] * C.av[2];
  if (z < 0.02) return null;
  const x = ((v[0] * C.dr[0] + v[1] * C.dr[1] + v[2] * C.dr[2]) / z) * C.f * (C.h / C.w),
    y = ((v[0] * C.ht[0] + v[1] * C.ht[1] + v[2] * C.ht[2]) / z) * C.f;
  return [(x * 0.5 + 0.5) * C.w, (0.5 - y * 0.5) * C.h, z];
}
function rayonStudio(sx, sy) {
  const C = SM.camera,
    nx = ((sx / C.w) * 2 - 1) * (C.w / C.h) / C.f,
    ny = (1 - (sy / C.h) * 2) / C.f,
    d = [C.av[0] + C.dr[0] * nx + C.ht[0] * ny, C.av[1] + C.dr[1] * nx + C.ht[1] * ny, C.av[2] + C.dr[2] * nx + C.ht[2] * ny],
    l = Math.hypot(d[0], d[1], d[2]);
  return { o: C.pos, d: [d[0] / l, d[1] / l, d[2] / l] };
}
// la pièce sous le doigt (la plus proche) : son id, ou ''
function viserStudio(sx, sy) {
  const R = rayonStudio(sx, sy);
  let mieux = 1e9,
    qui = '';
  for (const p of piecesStudio()) {
    if (p.cache || (p.niv || 1) > SM.niveau) continue;
    for (const j of p.sym ? [false, true] : [false]) {
      const inv = inverseStudio(matricePieceStudio(p, j)),
        o = appliquerStudio(inv, R.o, 1),
        d = appliquerStudio(inv, R.d, 0),
        v = formePieceStudio(p).v;
      for (let i = 0; i < v.length; i += 9) {
        // Möller-Trumbore, des deux côtés (une jumelle est retournée)
        const e1 = [v[i + 3] - v[i], v[i + 4] - v[i + 1], v[i + 5] - v[i + 2]],
          e2 = [v[i + 6] - v[i], v[i + 7] - v[i + 1], v[i + 8] - v[i + 2]],
          pv = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]],
          det = e1[0] * pv[0] + e1[1] * pv[1] + e1[2] * pv[2];
        if (Math.abs(det) < 1e-10) continue;
        const tv = [o[0] - v[i], o[1] - v[i + 1], o[2] - v[i + 2]],
          u = (tv[0] * pv[0] + tv[1] * pv[1] + tv[2] * pv[2]) / det;
        if (u < 0 || u > 1) continue;
        const qv = [tv[1] * e1[2] - tv[2] * e1[1], tv[2] * e1[0] - tv[0] * e1[2], tv[0] * e1[1] - tv[1] * e1[0]],
          w = (d[0] * qv[0] + d[1] * qv[1] + d[2] * qv[2]) / det;
        if (w < 0 || u + w > 1) continue;
        const t = (e2[0] * qv[0] + e2[1] * qv[1] + e2[2] * qv[2]) / det;
        if (t > 1e-5 && t < mieux) {
          mieux = t;
          qui = p.id;
        }
      }
    }
  }
  return qui;
}
// le point où agissent les flèches : le pivot de la pièce choisie, ou le milieu de plusieurs
function pointActionStudio() {
  const L = choisiesStudio();
  if (!L.length) return null;
  if (L.length === 1) {
    const p = L[0],
      pv = p.pv || [0, 0, 0];
    return [p.p[0] + pv[0], p.p[1] + pv[1], p.p[2] + pv[2]];
  }
  const b = boiteModeleStudio(L.map(p => Object.assign({}, p, { sym: 0 })));
  return [0, 1, 2].map(a => (b.mn[a] + b.mx[a]) / 2);
}
// les axes des flèches : ceux du monde, ou ceux de la pièce pour l'étirer (une seule pièce)
function axesActionStudio() {
  const L = choisiesStudio();
  if (SM.outil !== 'etirer' || L.length !== 1) return AXES_STUDIO;
  const m = K.trs([0, 0, 0], L[0].r.map(x => (x * Math.PI) / 180), [1, 1, 1]);
  return [0, 1, 2].map(a => [m[a], m[4 + a], m[8 + a]]);
}
// ---------------------------------------------------------------- le dessin
function dessinerModeleStudio() {
  if (SM.on) tictacAnimationStudio();
  if (!SM.on || !renderer || !SM.scene || !SM.dirty) return;
  const c = $('#smcv'),
    w = c.clientWidth,
    h = c.clientHeight;
  if (!w || !h) return;
  SM.dirty = false;
  if (renderer._cw !== w || renderer._ch !== h) renderer.setSize(w, h, false);
  if (c.width !== cv.width || c.height !== cv.height) {
    c.width = cv.width;
    c.height = cv.height;
  }
  const C = camModeleStudio(w, h),
    cm = SM.cam;
  cm.aspect = w / h;
  cm.position.set(C.pos[0], C.pos[1], C.pos[2]);
  cm.near = Math.max(0.02, SM.vue.d * 0.01);
  cm.far = Math.max(200, SM.vue.d * 30);
  cm.updateProjectionMatrix();
  cm.lookAt(SM.vue.tx, SM.vue.ty, SM.vue.tz);
  if (cm.updateMatrixWorld) cm.updateMatrixWorld(true);
  if (cm.matrixWorldInverse && cm.matrixWorldInverse.copy) cm.matrixWorldInverse.copy(cm.matrixWorld).invert();
  renderer.render(SM.scene, cm);
  const x = c.getContext('2d'),
    k = c.width / w;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.drawImage(cv, 0, 0);
  x.setTransform(k, 0, 0, k, 0, 0);
  if (SM.animation) return calqueAnimationStudio(x);
  calqueModeleStudio(x);
  cotesMaquetteStudio(x, choisiesStudio());
}
// par-dessus la 3D : le cadre des pièces choisies, les flèches de l'outil, le pivot, la cote pendant un geste
function calqueModeleStudio(x) {
  const L = choisiesStudio();
  x.lineJoin = x.lineCap = 'round';
  for (const p of L) {
    for (const j of p.sym ? [false, true] : [false]) {
      const m = matricePieceStudio(p, j),
        P = [];
      for (let k = 0; k < 8; k++) P.push(projeterStudio(appliquerStudio(m, coinPieceStudio(p, k), 1)));
      if (P.some(q => !q)) continue;
      x.strokeStyle = j ? 'rgba(142,164,255,.45)' : '#8ea4ff';
      x.lineWidth = j ? 1 : 1.6;
      x.beginPath();
      for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) {
        x.moveTo(P[a][0], P[a][1]);
        x.lineTo(P[b][0], P[b][1]);
      }
      x.stroke();
    }
  }
  SM.poignees = [];
  const o = pointActionStudio();
  if (!o || SM.outil === 'choisir') return;
  const c = projeterStudio(o);
  if (!c) return;
  // les flèches gardent la même taille à l'écran
  const long = (c[2] / SM.camera.f) * (150 / SM.camera.h),
    axes = axesActionStudio();
  axes.forEach((ax, a) => {
    const b = projeterStudio([o[0] + ax[0] * long, o[1] + ax[1] * long, o[2] + ax[2] * long]);
    if (!b) return;
    // une flèche qui sortirait de la vue est raccourcie : sa poignée reste sous le doigt
    {
      const cvs = $('#smcv'),
        W = cvs.clientWidth,
        H = cvs.clientHeight;
      let t = 1;
      for (const [v, d, mx] of [[c[0], b[0] - c[0], W], [c[1], b[1] - c[1], H]]) {
        if (d > 0 && v + d > mx - 14) t = Math.min(t, (mx - 14 - v) / d);
        if (d < 0 && v + d < 14) t = Math.min(t, (14 - v) / d);
      }
      t = Math.max(0.3, t);
      b[0] = c[0] + (b[0] - c[0]) * t;
      b[1] = c[1] + (b[1] - c[1]) * t;
    }
    const ang = Math.atan2(b[1] - c[1], b[0] - c[0]),
      actif = SM.geste && SM.geste.axe === a;
    x.strokeStyle = x.fillStyle = COUL_AXES_STUDIO[a];
    x.globalAlpha = SM.geste && SM.geste.axe !== undefined && !actif ? 0.3 : 1;
    x.lineWidth = actif ? 4 : 3;
    x.beginPath();
    x.moveTo(c[0], c[1]);
    x.lineTo(b[0], b[1]);
    x.stroke();
    x.beginPath();
    if (SM.outil === 'tourner') x.arc(b[0], b[1], 6.5, 0, 7);
    else if (SM.outil === 'etirer') x.rect(b[0] - 6, b[1] - 6, 12, 12);
    else {
      x.moveTo(b[0] + 9 * Math.cos(ang), b[1] + 9 * Math.sin(ang));
      x.lineTo(b[0] - 7 * Math.cos(ang - 0.55), b[1] - 7 * Math.sin(ang - 0.55));
      x.lineTo(b[0] - 7 * Math.cos(ang + 0.55), b[1] - 7 * Math.sin(ang + 0.55));
    }
    x.fill();
    x.globalAlpha = 1;
    SM.poignees.push({ axe: a, x: b[0], y: b[1], cx: c[0], cy: c[1] });
  });
  // le centre : un rond blanc (le pivot : une cible orange)
  x.beginPath();
  x.arc(c[0], c[1], SM.outil === 'pivot' ? 6 : 5, 0, 7);
  x.fillStyle = SM.outil === 'pivot' ? '#e0b34a' : '#fff';
  x.fill();
  x.lineWidth = 1.5;
  x.strokeStyle = '#0e1014';
  x.stroke();
  SM.poignees.push({ axe: -1, x: c[0], y: c[1] });
  // la cote du geste en cours (« Y +0,25 m », « 30° »)
  if (SM.geste && SM.geste.cote) {
    x.font = '700 12px Inter,system-ui,sans-serif';
    const t = SM.geste.cote,
      l = x.measureText(t).width + 16;
    x.fillStyle = 'rgba(14,16,20,.92)';
    x.strokeStyle = '#2f3540';
    x.lineWidth = 1;
    x.beginPath();
    x.rect(c[0] + 14, c[1] - 44, l, 24);
    x.fill();
    x.stroke();
    x.fillStyle = SM.geste.axe >= 0 ? COUL_AXES_STUDIO[SM.geste.axe] : '#e7e9ec';
    x.fillText(t, c[0] + 22, c[1] - 27);
  }
}
// cadrer tout le modèle (ou la grille vide)
function cadrerModeleStudio() {
  const b = boiteModeleStudio(),
    v = SM.vue;
  if (!b) Object.assign(v, { tx: 0, ty: 1, tz: 0, d: 9 });
  else {
    const t = Math.max(b.mx[0] - b.mn[0], b.mx[1] - b.mn[1], b.mx[2] - b.mn[2], 1.9);
    Object.assign(v, { tx: (b.mn[0] + b.mx[0]) / 2, ty: (b.mn[1] + b.mx[1]) / 2, tz: (b.mn[2] + b.mx[2]) / 2, d: t * 2.1 + 1.5 });
  }
  SM.dirty = true;
}
// ---------------------------------------------------------------- les gestes sur la vue
const aimanterStudio = (x, pas) => (pas ? Math.round(x / pas) * pas : x);
const metresTxtStudio = x => (x >= 0 ? '+' : '−') + Math.abs(arrondiStudio(x, 2)).toFixed(2).replace('.', ',') + ' m';
function gestesModeleStudio(cvs) {
  const lieu = e => {
    const r = cvs.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  cvs.addEventListener('pointerdown', e => {
    cvs.setPointerCapture && cvs.setPointerCapture(e.pointerId);
    const [x, y] = lieu(e);
    SM.doigts.set(e.pointerId, [x, y]);
    if (SM.doigts.size === 2) {
      // deux doigts : zoom et déplacement de la vue, toujours (un geste sur une pièce est abandonné)
      if (SM.geste && SM.geste.avant) annulerGesteStudio();
      const [a, b] = [...SM.doigts.values()];
      SM.geste = { type: 'deux', d0: Math.hypot(a[0] - b[0], a[1] - b[1]), m0: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], vue: Object.assign({}, SM.vue) };
      return;
    }
    if (SM.doigts.size > 2) return;
    // une poignée de l'outil ?
    let g = null;
    if (SM.outil !== 'choisir' && SM.sel.length) {
      let dm = 26;
      for (const p of SM.poignees || []) {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < dm) {
          dm = d;
          g = { type: 'outil', axe: p.axe };
        }
      }
      // (le corps d'une pièce choisie, avec Déplacer : elle glisse sur le sol)
      if (!g && SM.outil === 'deplacer' && SM.sel.includes(viserStudio(x, y))) g = { type: 'outil', axe: -1 };
    }
    // le pinceau d'usure : sur une pièce, il la marque (dans le vide, le doigt tourne la vue)
    if (!g && SM.outil === 'usure' && viserStudio(x, y)) {
      g = { type: 'usure', vus: new Set(), avant: JSON.stringify(carteModeleStudio()) };
      SM.geste = g;
      userPieceStudio(g, viserStudio(x, y));
      return;
    }
    if (g) debuterGesteStudio(g, x, y);
    else SM.geste = { type: 'vue', x0: x, y0: y, bouge: false, vue: Object.assign({}, SM.vue) };
  });
  cvs.addEventListener('pointermove', e => {
    if (!SM.doigts.has(e.pointerId) || !SM.geste) return;
    const [x, y] = lieu(e);
    SM.doigts.set(e.pointerId, [x, y]);
    const g = SM.geste;
    if (g.type === 'deux' && SM.doigts.size >= 2) {
      const [a, b] = [...SM.doigts.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]),
        m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        C = SM.camera,
        k = (g.vue.d / C.f) * (2 / C.h),
        dx = -(m[0] - g.m0[0]) * k,
        dy = (m[1] - g.m0[1]) * k;
      SM.vue.d = Math.max(1.2, Math.min(80, (g.vue.d * g.d0) / Math.max(20, d)));
      SM.vue.tx = g.vue.tx + C.dr[0] * dx + C.ht[0] * dy;
      SM.vue.ty = Math.max(0, g.vue.ty + C.dr[1] * dx + C.ht[1] * dy);
      SM.vue.tz = g.vue.tz + C.dr[2] * dx + C.ht[2] * dy;
      SM.dirty = true;
    } else if (g.type === 'vue') {
      if (!g.bouge && Math.hypot(x - g.x0, y - g.y0) < 7) return;
      g.bouge = true;
      SM.vue.az = g.vue.az - (x - g.x0) * 0.45;
      SM.vue.el = Math.max(-5, Math.min(88, g.vue.el + (y - g.y0) * 0.35));
      SM.dirty = true;
    } else if (g.type === 'usure') userPieceStudio(g, viserStudio(x, y));
    else if (g.type === 'outil') suivreGesteStudio(g, x, y);
  });
  const fin = e => {
    if (!SM.doigts.has(e.pointerId)) return;
    const [x, y] = lieu(e);
    SM.doigts.delete(e.pointerId);
    const g = SM.geste;
    if (!g) return;
    if (g.type === 'deux') {
      if (SM.doigts.size < 2) SM.geste = SM.doigts.size ? { type: 'rien' } : null;
      return;
    }
    SM.geste = null;
    if (g.type === 'vue' && !g.bouge && e.type === 'pointerup') toucherVueStudio(x, y);
    else if (g.type === 'outil' || g.type === 'usure') finirGesteStudio(g);
    SM.dirty = true;
  };
  cvs.addEventListener('pointerup', fin);
  cvs.addEventListener('pointercancel', fin);
  cvs.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      SM.vue.d = Math.max(1.2, Math.min(80, SM.vue.d * Math.exp(e.deltaY * 0.0012)));
      SM.dirty = true;
    },
    { passive: false }
  );
}
// un toucher sur la vue : choisir la pièce (ou rien)
function toucherVueStudio(x, y) {
  const id = viserStudio(x, y);
  choisirPieceStudio(id, SM.multi);
}
function choisirPieceStudio(id, ajouter) {
  if (!id) SM.sel = ajouter ? SM.sel : [];
  else if (ajouter) SM.sel = SM.sel.includes(id) ? SM.sel.filter(k => k !== id) : SM.sel.concat(id);
  else {
    // une pièce d'un groupe : tout le groupe (un second toucher : elle seule)
    const p = pieceStudio(id),
      membres = p && p.g ? piecesStudio().filter(q => q.g === p.g).map(q => q.id) : [id];
    SM.sel = membres.length > 1 && !(SM.sel.length === membres.length && membres.every(k => SM.sel.includes(k))) ? membres : [id];
  }
  majModeleStudio();
}
// un geste d'outil : l'état d'avant est gardé (un seul « annuler » pour tout le geste)
function debuterGesteStudio(g, x, y) {
  const c = carteModeleStudio();
  Object.assign(g, { x0: x, y0: y, avant: JSON.stringify(c), o: pointActionStudio(), axes: axesActionStudio(), dep: choisiesStudio().map(p => JSON.parse(JSON.stringify(p))) });
  if (g.axe < 0) {
    // le rond du centre : glisser sur le sol (à la hauteur du point)
    const R = rayonStudio(x, y),
      t = (g.o[1] - R.o[1]) / (R.d[1] || 1e-9);
    g.sol0 = [R.o[0] + R.d[0] * t, R.o[2] + R.d[2] * t];
  }
  SM.geste = g;
  SM.dirty = true;
}
function suivreGesteStudio(g, x, y) {
  const L = choisiesStudio(),
    o = g.o,
    pasM = SM.aimant,
    un = L.length === 1;
  let delta = 0;
  if (g.axe >= 0) {
    // le déplacement du doigt, mesuré le long de l'axe (en mètres)
    const ax = g.axes[g.axe],
      a = projeterStudio(o),
      b = projeterStudio([o[0] + ax[0], o[1] + ax[1], o[2] + ax[2]]);
    if (!a || !b) return;
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      l2 = ux * ux + uy * uy || 1;
    if (SM.outil === 'tourner') {
      // tourner : le doigt glisse en travers de l'axe
      const l = Math.sqrt(l2);
      delta = aimanterStudio((((x - g.x0) * -uy + (y - g.y0) * ux) / l) * 0.6, pasM ? 15 : 0);
    } else delta = aimanterStudio(((x - g.x0) * ux + (y - g.y0) * uy) / l2, pasM);
  }
  L.forEach((p, i) => {
    const d = g.dep[i];
    if (SM.outil === 'deplacer' || SM.outil === 'pivot') {
      let v = [0, 0, 0];
      if (g.axe >= 0) v = AXES_STUDIO[g.axe].map(k => k * delta);
      else {
        const R = rayonStudio(x, y),
          t = (o[1] - R.o[1]) / (R.d[1] || 1e-9);
        if (t > 0 && t < 400) v = [aimanterStudio(R.o[0] + R.d[0] * t - g.sol0[0], pasM), 0, aimanterStudio(R.o[2] + R.d[2] * t - g.sol0[1], pasM)];
      }
      if (SM.outil === 'pivot' && un) p.pv = (d.pv || [0, 0, 0]).map((k, a) => arrondiStudio(k + v[a]));
      else p.p = d.p.map((k, a) => arrondiStudio(k + v[a]));
      g.cote = g.axe >= 0 ? 'XYZ'[g.axe] + ' ' + metresTxtStudio(delta) : metresTxtStudio(v[0]) + ' · ' + metresTxtStudio(v[2]);
    } else if (SM.outil === 'tourner' && g.axe >= 0) {
      // autour de l'axe du monde, au point d'action : la pièce tourne sur elle-même et autour du point
      const ang = (delta * Math.PI) / 180,
        r3 = [0, 0, 0];
      r3[g.axe] = ang;
      const Rm = K.trs([0, 0, 0], r3, [1, 1, 1]),
        rel = [d.p[0] - o[0], d.p[1] - o[1], d.p[2] - o[2]],
        q = appliquerStudio(Rm, rel, 0);
      p.p = [o[0] + q[0], o[1] + q[1], o[2] + q[2]].map(k => arrondiStudio(k));
      p.r = anglesStudio(K.mul(Rm, K.trs([0, 0, 0], d.r.map(k => (k * Math.PI) / 180), [1, 1, 1])));
      if (un && d.pv) p.pv = appliquerStudio(Rm, d.pv, 0).map(k => arrondiStudio(k));
      g.cote = 'XYZ'[g.axe] + ' ' + (delta >= 0 ? '+' : '−') + Math.abs(Math.round(delta)) + '°';
    } else if (SM.outil === 'etirer') {
      if (g.axe >= 0 && un) {
        // une face avance, la face d'en face reste où elle est
        const s = Math.max(0.05, arrondiStudio(d.s[g.axe] + delta)),
          dd = s - d.s[g.axe],
          ax = g.axes[g.axe];
        p.s = d.s.slice();
        p.s[g.axe] = s;
        p.p = d.p.map((k, a) => arrondiStudio(k + (ax[a] * dd) / 2));
        g.cote = 'XYZ'[g.axe] + ' ' + String(s.toFixed(2)).replace('.', ',') + ' m';
      } else {
        // le rond du centre (ou plusieurs pièces) : tout grandit ensemble, autour du point
        const k = Math.max(0.1, 1 + (g.axe >= 0 ? delta : ((x - g.x0) - (y - g.y0)) / 160));
        p.s = d.s.map(v => Math.max(0.05, arrondiStudio(v * k)));
        p.p = d.p.map((v, a) => arrondiStudio(o[a] + (v - o[a]) * k));
        g.cote = '× ' + k.toFixed(2).replace('.', ',');
      }
    }
  });
  synchroniserModeleStudio();
  majProprietesStudio(true);
}
// les angles (degrés, ordre X Y Z comme K.trs) d'une matrice de rotation
function anglesStudio(m) {
  const sy = Math.max(-1, Math.min(1, m[2]));
  let x, y = Math.asin(sy), z;
  if (Math.abs(sy) < 0.99999) {
    x = Math.atan2(-m[6], m[10]);
    z = Math.atan2(-m[1], m[0]);
  } else {
    x = Math.atan2(m[9], m[5]);
    z = 0;
  }
  return [x, y, z].map(a => arrondiStudio((a * 180) / Math.PI, 2));
}
function annulerGesteStudio() {
  const g = SM.geste,
    c = carteModeleStudio();
  if (!g || !g.avant || !c) return;
  const avant = JSON.parse(g.avant);
  c[SM.champ] = avant[SM.champ];
  SM.geste = null;
  synchroniserModeleStudio();
}
function finirGesteStudio(g) {
  const c = carteModeleStudio();
  if (!c || !g.avant) return;
  const k = SM.champ,
    apres = JSON.stringify(c[k]);
  if (apres === JSON.stringify(JSON.parse(g.avant)[k])) return majModeleStudio();
  // l'état d'avant le geste entre dans l'historique, comme un changement ordinaire
  const m = c[k];
  c[k] = JSON.parse(g.avant)[k];
  changerStudio(c, x => (x[k] = m));
}
// ---------------------------------------------------------------- les actions
function ajouterPieceStudio(f) {
  const c = carteModeleStudio();
  if (!c || !FORMES_STUDIO[f]) return;
  let id = '';
  changerStudio(c, x => {
    const m = modeleStudio(x),
      n = m.pieces.filter(p => p.f === f).length;
    id = idPieceStudio(m);
    // posée sur le sol, au milieu de la vue (sur la grille de l'aimant)
    const pas = SM.aimant || 0.25,
      t = f === 'anneau' ? [1, 1, 0.3] : [1, 1, 1];
    m.pieces.push({
      id,
      nom: FORMES_STUDIO[f].n + (n ? ' ' + (n + 1) : ''),
      f,
      p: [aimanterStudio(SM.vue.tx, pas), t[1] / 2, aimanterStudio(SM.vue.tz, pas)].map(k => arrondiStudio(k)),
      r: [0, 0, 0],
      s: t,
      c: MATIERES_STUDIO.pierre.c,
      mat: 'pierre',
      niv: 1
    });
    SM.sel = [id];
  });
  if (SM.outil === 'choisir') SM.outil = 'deplacer';
  majModeleStudio();
}
function dupliquerStudio() {
  const c = carteModeleStudio(),
    L = choisiesStudio();
  if (!c || !L.length) return;
  changerStudio(c, x => {
    const m = modeleStudio(x),
      neuves = [];
    // (un groupe entier dupliqué : un nouveau groupe)
    const gs = new Map();
    for (const p of L) {
      const q = JSON.parse(JSON.stringify(p));
      q.id = idPieceStudio(m);
      q.nom = p.nom.replace(/ copie$/, '') + ' copie';
      q.p = [p.p[0] + (SM.aimant || 0.25) * 2, p.p[1], p.p[2]].map(k => arrondiStudio(k));
      if (q.g) {
        if (!gs.has(q.g)) {
          const g0 = m.groupes.find(g => g.id === q.g),
            g1 = { id: 'g' + Date.now().toString(36) + gs.size, nom: (g0 ? g0.nom : 'Groupe') + ' copie' };
          m.groupes.push(g1);
          gs.set(q.g, g1.id);
        }
        q.g = gs.get(q.g);
      }
      m.pieces.push(q);
      neuves.push(q.id);
    }
    SM.sel = neuves;
  });
}
function supprimerPiecesStudio() {
  const c = carteModeleStudio();
  if (!c || !SM.sel.length) return;
  const ids = SM.sel.slice();
  SM.sel = [];
  changerStudio(c, x => {
    const m = modeleStudio(x);
    m.pieces = m.pieces.filter(p => !ids.includes(p.id));
    m.groupes = m.groupes.filter(g => m.pieces.some(p => p.g === g.id));
  });
}
function grouperStudio() {
  const c = carteModeleStudio(),
    L = choisiesStudio();
  if (!c || !L.length) return;
  const ids = L.map(p => p.id),
    deja = L[0].g && L.every(p => p.g === L[0].g);
  changerStudio(c, x => {
    const m = modeleStudio(x);
    if (deja) {
      for (const p of m.pieces) if (ids.includes(p.id)) delete p.g;
    } else {
      const g = { id: 'g' + Date.now().toString(36), nom: 'Groupe ' + (m.groupes.length + 1) };
      m.groupes.push(g);
      for (const p of m.pieces) if (ids.includes(p.id)) p.g = g.id;
    }
    m.groupes = m.groupes.filter(g => m.pieces.some(p => p.g === g.id));
  });
}
// change un champ de toutes les pièces choisies
function reglerPiecesStudio(fn) {
  const c = carteModeleStudio();
  if (!c || !SM.sel.length) return;
  const ids = SM.sel.slice();
  changerStudio(c, x => {
    for (const p of modeleStudio(x).pieces) if (ids.includes(p.id)) fn(p);
  });
}
function outilStudio(o) {
  SM.outil = o;
  majModeleStudio();
}
// ---------------------------------------------------------------- l'écran
function construireModeleStudio() {
  if (SM.racine) return SM.racine;
  const r = cree('div', 'sm');
  r.id = 'smracine';
  // le rail des outils
  const rail = cree('nav', 'smrail');
  rail.setAttribute('aria-label', 'Outils');
  const outil = (o, ic, nom, touche) => {
    const b = btnAcc('', () => outilStudio(o), ico(ic));
    b.dataset.o = o;
    b.setAttribute('aria-label', nom);
    if (touche) b.appendChild(cree('i', '', touche));
    rail.appendChild(b);
  };
  outil('choisir', 'curseur', 'Choisir, et tourner la vue', 'V');
  outil('deplacer', 'deplacer', 'Déplacer', 'G');
  outil('tourner', 'tourne', 'Tourner', 'R');
  outil('etirer', 'etirer', 'Étirer', 'S');
  outil('pivot', 'pivot', 'Pivot : le point autour duquel la pièce tourne', 'P');
  outil('usure', 'pinceau', 'Pinceau d’usure : passe sur une pièce pour la vieillir', 'U');
  rail.appendChild(cree('span', 'smsep'));
  const action = (id, ic, nom, fn) => {
    const b = btnAcc('', fn, ico(ic));
    b.id = id;
    b.setAttribute('aria-label', nom);
    rail.appendChild(b);
  };
  action('smplus', 'plus', 'Ajouter une forme', () => feuilleFormesStudio());
  action('smdup', 'copier', 'Dupliquer', dupliquerStudio);
  action('smsym', 'miroir', 'Symétrie X : une jumelle de l’autre côté', () => reglerPiecesStudio(p => (p.sym = p.sym ? 0 : 1)));
  action('smsup', 'corbeille', 'Supprimer', supprimerPiecesStudio);
  // les calques
  const g = cree('aside', 'smg');
  const gh = cree('div', 'smph');
  const plusieurs = btnAcc('smmulti', () => ((SM.multi = !SM.multi), majModeleStudio()), cree('span', '', 'Plusieurs'));
  plusieurs.id = 'smmulti';
  plusieurs.setAttribute('aria-label', 'Choisir plusieurs pièces');
  gh.append(cree('b', '', 'Calques'), plusieurs);
  const liste = cree('div', 'smcalques');
  liste.id = 'smcalques';
  g.append(gh, liste);
  // la vue
  const v = cree('div', 'smvue');
  const c = cree('canvas');
  c.id = 'smcv';
  const hg = cree('div', 'smchips');
  const chip = (id, ic, fn) => {
    const b = btnAcc('smchip', fn, ico(ic), cree('span', '', ''));
    b.id = id;
    hg.appendChild(b);
    return b;
  };
  chip('smaimant', 'aimant', () => {
    SM.aimant = SM.aimant === 0.25 ? 0.5 : SM.aimant === 0.5 ? 0 : 0.25;
    majModeleStudio();
  });
  chip('smjoueur', 'personne', () => {
    SM.joueur = !SM.joueur;
    majModeleStudio();
  });
  chip('smcadre', 'cible', () => cadrerModeleStudio()).setAttribute('aria-label', 'Recentrer la vue');
  // le niveau montré (1 à 6) : un toucher passe au suivant
  const hd = btnAcc('smchip', () => {
    SM.niveau = (SM.niveau % 6) + 1;
    majModeleStudio();
  }, cree('b', '', ''), cree('span', '', ''));
  hd.id = 'smniv';
  hg.appendChild(hd);
  // la création posée sur un bout d'île, pour juger sa taille
  chip('smile', 'globe', () => {
    SM.ile = !SM.ile;
    majModeleStudio();
    if (SM.ile) cadrerModeleStudio();
  });
  // (avec le pinceau d'usure) user ou gommer
  const go = btnAcc('smchip', () => {
    SM.gomme = !SM.gomme;
    majModeleStudio();
  }, ico('pinceau'), cree('span', '', ''));
  go.id = 'smgomme';
  hg.appendChild(go);
  const tri = cree('div', 'smtri');
  tri.id = 'smtri';
  tri.append(cree('div', 'l'), cree('div', 'b'));
  tri.lastChild.appendChild(cree('i'));
  const formes = cree('div', 'smformes');
  formes.id = 'smformes';
  for (const f of ['cube', 'boule', 'cylindre', 'cone', 'arche', 'escalier']) {
    const b = btnAcc('', () => ajouterPieceStudio(f), ico(FORMES_STUDIO[f].i), cree('span', '', FORMES_STUDIO[f].n));
    b.dataset.f = f;
    formes.appendChild(b);
  }
  const bp = btnAcc('', () => feuillePiecesStudio(), ico('pieces'), cree('span', '', 'Pièces'));
  bp.dataset.f = 'pieces';
  formes.appendChild(bp);
  const vide = cree('div', 'smvide', 'Touche une forme pour commencer.');
  vide.dataset.t = vide.textContent;
  vide.id = 'smvide';
  v.append(c, hg, tri, vide, formes);
  // les propriétés : Calques (portrait seulement) | Forme | Matière
  const tabs = cree('div', 'smtabs');
  tabs.setAttribute('role', 'tablist');
  for (const [k, t] of [['calques', 'Calques'], ['forme', 'Forme'], ['matiere', 'Matière']]) {
    const b = btnAcc('', () => ((SM.onglet = k), majModeleStudio()), cree('span', '', t));
    b.dataset.t = k;
    b.setAttribute('role', 'tab');
    tabs.appendChild(b);
  }
  const d = cree('aside', 'smd');
  d.id = 'smd';
  r.append(rail, g, v, tabs, d);
  gestesModeleStudio(c);
  window.addEventListener('resize', () => SM.on && requestAnimationFrame(majModeleStudio));
  return (SM.racine = r);
}
// l'étape Modèle s'ouvre (appelé par remplirEtapeStudio, 12-studio.js)
function montrerModeleStudio(c, corps, champ) {
  const r = construireModeleStudio();
  sceneModeleStudio();
  if (r.parentNode !== corps) {
    corps.innerHTML = '';
    corps.appendChild(r);
  }
  // (l'étape Animation, 12-studio6-animation.js : le modèle, joué par le kit, avec sa frise)
  // (les étapes Test et Final, 12-studio7-jeu.js : le même modèle joué, avec ses vérifications, puis l'envoi)
  const jeu = champ === 'jeu' || champ === 'test',
    animation = champ === 'animation' || jeu;
  champ = champ === 'maquette' ? 'maquette' : 'modele';
  const neuf = !SM.on || SM.id !== c.id || SM.champ !== champ || SM.animation !== animation || SM.jeu !== jeu;
  if (!animation) quitterAnimationStudio();
  else if (!SM.animation) Object.assign(SM, { animation: true, at: 0, ajoue: true, aquand: 0, animCle: '' });
  if (animation && SM.jeu !== jeu) Object.assign(SM, { jeu, loin: false, ajoue: true });
  if (SM.on && neuf) photoModeleStudio();
  SM.on = true;
  SM.id = c.id;
  SM.champ = champ;
  SM.gris = champ === 'maquette';
  r.dataset.mode = jeu ? 'jeu' : animation ? 'animation' : champ;
  modeleStudio(c);
  if (neuf) {
    SM.ops.clear();
    if (SM.gris && (SM.onglet === 'matiere' || SM.outil === 'usure')) {
      SM.onglet = 'forme';
      SM.outil = 'choisir';
    }
    SM.sel = [];
    SM.niveau = 6;
    for (const o of SM.objets.values()) SM.groupe3d.remove(o);
    SM.objets.clear();
    synchroniserModeleStudio();
    cadrerModeleStudio();
  }
  majModeleStudio();
}
// la photo de la création pour sa carte du tableau (c.vig, un petit JPEG), prise sans les flèches de l'outil
function photoModeleStudio() {
  try {
    const c = carteStudio(SM.id),
      src = $('#smcv');
    if (!c || !src || !src.width || !modeleStudio(c).pieces.length) return;
    const sel = SM.sel;
    SM.sel = [];
    SM.dirty = true;
    dessinerModeleStudio();
    const k = document.createElement('canvas');
    k.width = 240;
    k.height = 160;
    const e = Math.min(src.width / 3, src.height / 2);
    k.getContext('2d').drawImage(src, (src.width - e * 3) / 2, (src.height - e * 2) / 2, e * 3, e * 2, 0, 0, 240, 160);
    c.vig = k.toDataURL('image/jpeg', 0.72);
    SM.sel = sel;
    SM.dirty = true;
    ecrireStudio();
  } catch (_) {}
}
function quitterModeleStudio() {
  if (!SM.on) return;
  photoModeleStudio();
  quitterAnimationStudio();
  SM.on = false;
  SM.geste = null;
  SM.doigts.clear();
}
// tout mettre d'accord avec la création : la scène, le rail, les calques, les propriétés, les compteurs
function majModeleStudio() {
  const c = carteModeleStudio();
  if (!SM.on || !c || !SM.racine) return;
  const m = modeleStudio(c);
  SM.sel = SM.sel.filter(id => m.pieces.some(p => p.id === id));
  const large = window.matchMedia('(min-width:700px)').matches;
  if (large && SM.onglet === 'calques') SM.onglet = 'forme';
  SM.racine.dataset.o = SM.onglet;
  synchroniserModeleStudio();
  const L = choisiesStudio();
  for (const b of SM.racine.querySelectorAll('.smrail [data-o]')) {
    b.classList.toggle('on', b.dataset.o === SM.outil);
    b.setAttribute('aria-pressed', b.dataset.o === SM.outil ? 'true' : 'false');
  }
  $('#smdup').disabled = $('#smsup').disabled = $('#smsym').disabled = !L.length;
  $('#smsym').classList.toggle('on', L.length > 0 && L.every(p => p.sym));
  $('#smmulti').classList.toggle('on', SM.multi);
  for (const b of SM.racine.querySelectorAll('.smtabs button')) b.classList.toggle('on', b.dataset.t === SM.onglet);
  // les puces de la vue
  const ai = $('#smaimant');
  ai.classList.toggle('on', !!SM.aimant);
  ai.lastChild.textContent = SM.aimant ? String(SM.aimant).replace('.', ',') : 'non';
  ai.setAttribute('aria-label', SM.aimant ? 'Aimant : ' + String(SM.aimant).replace('.', ',') + ' m (toucher pour changer)' : 'Aimant coupé (toucher pour le remettre)');
  const jo = $('#smjoueur');
  jo.classList.toggle('on', SM.joueur);
  jo.lastChild.textContent = '1,80';
  jo.setAttribute('aria-label', (SM.joueur ? 'Cacher' : 'Montrer') + ' le joueur de 1,80 m');
  $('#smcadre').lastChild.textContent = '';
  const il = $('#smile');
  il.classList.toggle('on', SM.ile);
  il.lastChild.textContent = 'île';
  il.setAttribute('aria-label', SM.ile ? 'Enlever le bout d’île' : 'Tester dans l’île : poser la création sur un bout d’île');
  if (SM.ile || SM.ile3d) ileModeleStudio().visible = SM.ile;
  const go = $('#smgomme');
  go.hidden = SM.outil !== 'usure';
  go.classList.toggle('on', !SM.gomme);
  go.lastChild.textContent = SM.gomme ? 'gomme' : 'user';
  go.setAttribute('aria-label', SM.gomme ? 'Le pinceau enlève l’usure (toucher pour user)' : 'Le pinceau use (toucher pour gommer)');
  $('#smvide').hidden = m.pieces.length > 0;
  // le niveau montré (seulement si des pièces attendent un niveau)
  const nv = $('#smniv');
  nv.hidden = !m.pieces.some(p => (p.niv || 1) > 1);
  if (nv.hidden) SM.niveau = 6;
  nv.classList.add('on');
  nv.firstChild.textContent = 'N' + SM.niveau;
  nv.lastChild.textContent = 'niveau';
  nv.setAttribute('aria-label', 'Niveau montré : ' + SM.niveau + ' (toucher pour passer au suivant)');
  // les triangles et le budget
  const t = trianglesStudio2(c, SM.niveau),
    tri = $('#smtri'),
    part = c.budget ? t / c.budget : 0;
  tri.firstChild.innerHTML = '';
  tri.firstChild.append(cree('b', '', t.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')), cree('span', '', c.budget ? '/ ' + trianglesStudio(c.budget) : 'triangles'));
  tri.lastChild.firstChild.style.width = Math.min(100, Math.max(part ? 3 : 0, part * 100)) + '%';
  tri.dataset.e = part > 1 ? 'trop' : part > 0.8 ? 'juste' : 'ok';
  if (SM.champ === 'maquette') {
    // (la maquette : la taille du tout, comparée à la taille de la fiche)
    const T = tailleModeleStudio(),
      gros = T ? Math.max(T[0], T[1], T[2]) : 0,
      pt = c.taille ? gros / c.taille : 0;
    tri.firstChild.innerHTML = '';
    tri.firstChild.append(cree('b', '', T ? T.map(n => String(Math.round(n * 10) / 10).replace('.', ',')).join(' × ') + ' m' : 'vide'), cree('span', '', c.taille ? '/ ≈ ' + String(c.taille).replace('.', ',') + ' m' : ''));
    tri.lastChild.firstChild.style.width = Math.min(100, Math.max(pt ? 3 : 0, pt * 100)) + '%';
    tri.dataset.e = pt > 1.25 ? 'trop' : pt > 1.05 ? 'juste' : 'ok';
    tri.setAttribute('aria-label', T ? 'Largeur ' + cotesTexteStudio(T[0]) + ', hauteur ' + cotesTexteStudio(T[1]) + ', profondeur ' + cotesTexteStudio(T[2]) : 'Maquette vide');
  } else tri.removeAttribute('aria-label');
  remplirCalquesStudio(m);
  majProprietesStudio(false);
  if (SM.animation) (SM.jeu ? majJeuStudio : majAnimationStudio)(c);
  else if ($('#smvide').dataset.t) $('#smvide').textContent = $('#smvide').dataset.t;
  SM.dirty = true;
}
function remplirCalquesStudio(m) {
  const l = $('#smcalques'),
    y = l.scrollTop;
  l.innerHTML = '';
  if (!m.pieces.length) l.appendChild(cree('p', 'smaide', 'Les pièces du modèle apparaîtront ici.'));
  const ligne = (p, dans) => {
    const r = cree('div', 'smligne' + (SM.sel.includes(p.id) ? ' on' : '') + (dans ? ' dans' : '') + (p.cache ? ' cache' : ''));
    r.dataset.id = p.id;
    const b = btnAcc('smnom', () => {
      if (SM.multi) choisirPieceStudio(p.id, true);
      else {
        SM.sel = [p.id];
        majModeleStudio();
      }
    });
    const pt = cree('i', 'smpt');
    pt.style.background = '#' + couleurStudio(p, K.EL[carteModeleStudio().element || 'neutre'] || K.EL.neutre).toString(16).padStart(6, '0');
    b.append(pt, cree('span', '', p.nom));
    if (p.sym) b.appendChild(cree('em', '', '×2'));
    if (p.u) b.appendChild(cree('em', '', 'usé ' + Math.round(p.u * 100) + ' %'));
    if ((p.niv || 1) > 1) b.appendChild(cree('em', '', 'N' + p.niv));
    const oe = btnAcc('smoeil', () => {
      const c = carteModeleStudio();
      changerStudio(c, x => {
        const q = modeleStudio(x).pieces.find(k => k.id === p.id);
        if (q.cache) delete q.cache;
        else q.cache = 1;
      });
    }, ico(p.cache ? 'oeilbarre' : 'oeil'));
    oe.setAttribute('aria-label', (p.cache ? 'Montrer ' : 'Cacher ') + p.nom);
    r.append(b, oe);
    l.appendChild(r);
  };
  // les groupes d'abord (dans l'ordre de leur première pièce), puis les pièces seules, dans l'ordre où elles ont été ajoutées
  const faits = new Set();
  for (const p of m.pieces) {
    if (!p.g) {
      ligne(p, false);
      continue;
    }
    if (faits.has(p.g)) continue;
    faits.add(p.g);
    const g = m.groupes.find(k => k.id === p.g) || { id: p.g, nom: 'Groupe' },
      membres = m.pieces.filter(k => k.g === p.g),
      ferme = SM.groupesFermes.has(g.id),
      tous = membres.every(k => SM.sel.includes(k.id));
    const r = cree('div', 'smligne smgroupe' + (tous ? ' on' : ''));
    const fl = btnAcc('smfl', () => {
      if (ferme) SM.groupesFermes.delete(g.id);
      else SM.groupesFermes.add(g.id);
      majModeleStudio();
    }, ico(ferme ? 'droite' : 'bas'));
    fl.setAttribute('aria-label', (ferme ? 'Ouvrir ' : 'Fermer ') + g.nom);
    const b = btnAcc('smnom', () => {
      SM.sel = membres.map(k => k.id);
      majModeleStudio();
    }, ico('dossier'), cree('span', '', g.nom), cree('em', '', g.op ? (OPS_STUDIO.find(k => k[0] === g.op) || OPS_STUDIO[0])[1].toLowerCase() : '×' + membres.length));
    r.append(fl, b);
    l.appendChild(r);
    if (!ferme) for (const k of membres) ligne(k, true);
  }
  l.scrollTop = y;
}
// un champ de nombre (X, Y ou Z) : la valeur, et ce qu'on en fait quand elle change
function champNombreStudio(axe, valeur, pas, fn, nom) {
  const w = cree('label', 'smnb'),
    i = cree('input');
  w.appendChild(cree('i', 'a' + axe, 'XYZ'[axe]));
  i.type = 'number';
  i.inputMode = 'decimal';
  i.step = String(pas);
  i.value = String(arrondiStudio(valeur, 2));
  i.dataset.k = nom + axe;
  i.setAttribute('aria-label', nom + ' ' + 'XYZ'[axe]);
  i.addEventListener('change', () => {
    const v = parseFloat(String(i.value).replace(',', '.'));
    if (Number.isFinite(v)) fn(v);
    else i.value = String(arrondiStudio(valeur, 2));
  });
  w.appendChild(i);
  return w;
}
// le panneau de droite. enGeste : pendant un geste, seuls les nombres changent (les champs ne sont pas refaits)
function majProprietesStudio(enGeste) {
  const d = $('#smd'),
    c = carteModeleStudio(),
    L = choisiesStudio();
  if (!d || !c) return;
  if (enGeste) {
    if (L.length !== 1) return;
    for (const [nom, a] of [['Position', L[0].p], ['Rotation', L[0].r], ['Taille', L[0].s]])
      for (let k = 0; k < 3; k++) {
        const i = d.querySelector('input[data-k="' + nom + k + '"]');
        if (i) i.value = String(arrondiStudio(a[k], 2));
      }
    return;
  }
  const y = d.scrollTop;
  d.innerHTML = '';
  if (SM.onglet === 'calques') return;
  const titre = (t, em) => {
    const h = cree('h4', 'smh', t);
    if (em) h.appendChild(cree('em', '', em));
    d.appendChild(h);
  };
  if (SM.onglet === 'matiere') {
    if (!L.length) d.appendChild(cree('p', 'smaide', 'Choisis une pièce pour lui donner une matière et une couleur.'));
    else {
      const P = K.EL[c.element || 'neutre'] || K.EL.neutre,
        hx = n => '#' + n.toString(16).padStart(6, '0'),
        coulSel = L.every(p => p.c === L[0].c) ? L[0].c : '',
        matSel = L.every(p => p.mat === L[0].mat) ? L[0].mat : '';
      titre('Matières', L.length === 1 ? L[0].nom : L.length + ' pièces');
      const tu = cree('div', 'smmats');
      for (const k of Object.keys(MATIERES_STUDIO)) {
        const m = MATIERES_STUDIO[k],
          b = btnAcc(k === matSel ? 'on' : '', () => reglerPiecesStudio(p => ((p.mat = k), (p.c = m.c))), cree('span', '', m.n));
        b.dataset.m = k;
        b.style.background = 'linear-gradient(135deg,' + m.c + ',' + hx(K.hex(K.shade(parseInt(m.c.slice(1), 16), 0.62))) + ')';
        tu.appendChild(b);
      }
      d.appendChild(tu);
      titre('Palette de l’île');
      const pal = cree('div', 'smpal');
      const pastille = (val, coul, nom) => {
        const b = btnAcc(val === coulSel ? 'on' : '', () => reglerPiecesStudio(p => (p.c = val)));
        b.style.setProperty('--c', coul);
        b.setAttribute('aria-label', nom);
        b.dataset.c = val;
        pal.appendChild(b);
      };
      for (const [k, n] of ELTEINTES_STUDIO) pastille('el:' + k, hx(P[k]), n + ' (suit l’élément de la fiche)');
      for (const k of PALETTE_STUDIO) pastille(hx(K.PAL[k]), hx(K.PAL[k]), k);
      d.appendChild(pal);
      const autre = cree('label', 'smautre');
      const ic = cree('input');
      ic.type = 'color';
      ic.value = /^#[0-9a-f]{6}$/i.test(coulSel) ? coulSel : '#cccccc';
      ic.setAttribute('aria-label', 'Une autre couleur');
      ic.addEventListener('change', () => reglerPiecesStudio(p => (p.c = ic.value)));
      autre.append(cree('span', '', 'Une autre couleur'), ic);
      d.appendChild(autre);
      // l'usure : la réglette (le pinceau du rail fait la même chose, pièce par pièce)
      const uSel = Math.round((L[0].u || 0) * 100);
      titre('Usure', uSel + ' %');
      const ru = cree('input', 'smusure');
      ru.type = 'range';
      ru.min = 0;
      ru.max = 100;
      ru.step = 10;
      ru.value = uSel;
      ru.id = 'smusure';
      ru.setAttribute('aria-label', 'Usure, en pour cent');
      ru.addEventListener('change', () => reglerPiecesStudio(p => (+ru.value ? (p.u = +ru.value / 100) : delete p.u)));
      d.appendChild(ru);
    }
    d.scrollTop = y;
    return;
  }
  // Forme
  if (!L.length) {
    titre('La création', c.nom);
    d.appendChild(cree('p', 'smaide', modeleStudio(c).pieces.length ? 'Touche une pièce pour la choisir, puis un outil : les flèches de couleur la déplacent, la tournent, l’étirent.' : 'Ajoute une première forme, puis déplace-la avec les flèches de couleur.'));
    const maq = SM.champ === 'maquette',
      ici = maq ? 2 : 3;
    if (maq) d.appendChild(cree('p', 'smaide', 'La maquette : des blocs gris pour trouver les volumes et la taille. Les cotes s’affichent sur la pièce choisie ; « île » la pose sur un bout d’île.'));
    else {
      // (un modèle encore vide, une maquette faite : repartir de ses blocs)
      if (!modeleStudio(c).pieces.length && c.maquette && c.maquette.pieces && c.maquette.pieces.length) {
        const dm = btnAcc('stgros', reprendreMaquetteStudio, ico('cube'), cree('span', '', 'Partir des blocs de la maquette'));
        dm.id = 'smdepuismaquette';
        d.appendChild(dm);
      }
      // (l'étape Maquette est retirée depuis le 25/12 ; ses blocs, s'il y en a, se revoient ici)
      if (aPiecesStudio(c.maquette)) {
        const vm = btnAcc('stgros contour', () => ((STU.etape = 2), remplirEtapeStudio(), noterEcranBientot()), ico('cube'), cree('span', '', 'Voir l’ancienne maquette'));
        vm.id = 'smvoirmaquette';
        d.appendChild(vm);
      }
      const env = btnAcc('stgros' + (modeleStudio(c).pieces.length ? '' : ' contour'), () => feuilleFichierModeleStudio(c), ico('envoi'), cree('span', '', 'Enregistrer le modèle'));
      env.id = 'smenregistrer';
      env.disabled = !modeleStudio(c).pieces.length;
      d.appendChild(env);
    }
    if (maq) {
      const rv = btnAcc('stgros contour', () => ((STU.etape = 3), remplirEtapeStudio(), noterEcranBientot()), ico('gauche'), cree('span', '', 'Revenir au 3D/Modèle'));
      rv.id = 'smrevenir';
      d.appendChild(rv);
    } else if (c.etape === ici) {
      const fin = btnAcc('stgros contour', () => {
        STU.etape = ici + 1;
        changerStudio(c, x => (x.etape = ici + 1));
      }, cree('span', '', 'Étape finie : ' + ETAPES_STUDIO[ici + 1].n), ico('droite'));
      fin.id = 'smfinie';
      d.appendChild(fin);
    } else {
      const am = btnAcc('stgros contour', () => changerStudio(c, x => (x.etape = ici)), cree('span', '', 'Amener la carte ici'));
      am.id = 'smamener';
      d.appendChild(am);
    }
    d.scrollTop = y;
    return;
  }
  if (L.length === 1) {
    const p = L[0];
    titre('Pièce', FORMES_STUDIO[p.f] ? FORMES_STUDIO[p.f].n : '');
    const nom = cree('input', 'stchamp');
    nom.type = 'text';
    nom.maxLength = 30;
    nom.value = p.nom;
    nom.setAttribute('aria-label', 'Nom de la pièce');
    nom.addEventListener('change', () => nom.value.trim() && nom.value.trim() !== p.nom && reglerPiecesStudio(q => (q.nom = nom.value.trim())));
    d.appendChild(nom);
    for (const [t, cle, pas, min] of [['Position', 'p', 0.05, -1e9], ['Rotation', 'r', 5, -1e9], ['Taille', 's', 0.05, 0.05]]) {
      titre(t, cle === 'r' ? 'degrés' : 'mètres');
      const tr = cree('div', 'smtrio');
      for (let a = 0; a < 3; a++) tr.appendChild(champNombreStudio(a, p[cle][a], pas, v => reglerPiecesStudio(q => (q[cle][a] = arrondiStudio(Math.max(min, v)))), t));
      d.appendChild(tr);
    }
  } else titre(L.length + ' pièces choisies');
  titre('Apparaît au niveau', 'du bâtiment');
  const nivSel = L.every(p => (p.niv || 1) === (L[0].niv || 1)) ? L[0].niv || 1 : 0;
  d.appendChild(choixStudio([1, 2, 3, 4, 5, 6].map(n => [n, String(n)]), nivSel, n => reglerPiecesStudio(p => (p.niv = n)), 'smnivs'));
  const act = cree('div', 'smactions');
  const deja = L[0].g && L.every(p => p.g === L[0].g);
  if (deja && L.length >= 2) {
    const g = modeleStudio(c).groupes.find(k => k.id === L[0].g);
    titre('Assembler le groupe', L[0].nom + ' d’abord');
    d.appendChild(choixStudio(OPS_STUDIO.map(k => [k[0], k[1]]), (g && g.op) || '', reglerOpStudio, 'smops'));
  }
  const gr = btnAcc('', grouperStudio, ico('dossier'), cree('span', '', deja ? 'Dégrouper' : 'Grouper'));
  gr.id = 'smgrouper';
  const sy = btnAcc(L.every(p => p.sym) ? 'on' : '', () => reglerPiecesStudio(p => (p.sym = p.sym ? 0 : 1)), ico('miroir'), cree('span', '', 'Symétrie X'));
  sy.id = 'smsymx';
  act.append(sy, gr, btnAcc('', dupliquerStudio, ico('copier'), cree('span', '', 'Dupliquer')), btnAcc('danger', supprimerPiecesStudio, ico('corbeille'), cree('span', '', 'Supprimer')));
  d.appendChild(act);
  d.scrollTop = y;
}
// toutes les formes
function feuilleFormesStudio() {
  feuilleStudio('Ajouter une forme', f => {
    const g = cree('div', 'stformes');
    for (const k of Object.keys(FORMES_STUDIO)) {
      const b = btnAcc('', () => {
        fermerFeuilleStudio();
        ajouterPieceStudio(k);
      }, ico(FORMES_STUDIO[k].i), cree('span', '', FORMES_STUDIO[k].n));
      b.dataset.f = k;
      g.appendChild(b);
    }
    const bp = btnAcc('', () => {
      fermerFeuilleStudio();
      feuillePiecesStudio();
    }, ico('pieces'), cree('span', '', 'Pièces'));
    bp.dataset.f = 'pieces';
    g.appendChild(bp);
    f.appendChild(g);
  });
}
// « Enregistrer le modèle » : le fichier .js du modèle, à envoyer dans dessin/modeles/<jeu>/
function fichierModeleStudio(c) {
  return new File([codeModeleStudio(c)], nomFichierModeleStudio(c), { type: 'text/javascript' });
}
function feuilleFichierModeleStudio(c) {
  const jeu = JEUX_STUDIO.find(j => j[0] === c.jeu) || JEUX_STUDIO[0];
  feuilleStudio('Enregistrer le modèle', f => {
    f.appendChild(
      cree(
        'p',
        'sttx',
        'Le Studio écrit le fichier ' + nomFichierModeleStudio(c) + ' : un vrai modèle de l’Atelier (' + trianglesStudio2(c, 6).toLocaleString('fr-FR') + ' triangles). Une fois dans dessin/modeles/' + jeu[0] + '/, il apparaît dans la page 3D de tous, catégorie « Studio ».'
      )
    );
    const ok = btnAcc('stgros', async () => {
      const fichier = fichierModeleStudio(c);
      try {
        if (navigator.canShare && navigator.share && navigator.canShare({ files: [fichier] })) {
          await navigator.share({ files: [fichier], title: c.nom });
          return direStudio('Fichier partagé.');
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
      const a = document.createElement('a'),
        u = URL.createObjectURL(fichier);
      a.href = u;
      a.download = fichier.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 4000);
      direStudio('Fichier enregistré sur le téléphone.');
    }, ico('telecharger'), cree('span', '', 'Enregistrer le fichier'));
    ok.id = 'smfichier';
    const lien = cree('a', 'stgros contour');
    lien.id = 'smlien';
    lien.href = LIEN_DESSIN.replace(/\/images$/, '/modeles/' + jeu[0]);
    lien.target = '_blank';
    lien.rel = 'noopener';
    lien.append(ico('envoi'), cree('span', '', 'Ouvrir la page d’envoi'));
    f.append(ok, lien, cree('p', 'sttx', 'Sur la page d’envoi (GitHub), dépose le fichier puis valide. Ou envoie-le à ton Claude avec le bouton « Claude » : il le range et le publie pour toi.'));
  });
}
// les touches du clavier (sur un ordinateur) : V G R S P, Suppr, Ctrl+D
document.addEventListener('keydown', e => {
  if (!SM.on || !STU.ouverte || STU.etape !== 3 || !$('#stfeuille').hidden) return;
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'd') {
    e.preventDefault();
    return dupliquerStudio();
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const o = { v: 'choisir', g: 'deplacer', r: 'tourner', s: 'etirer', p: 'pivot', u: 'usure' }[k];
  if (o) outilStudio(o);
  else if (k === 'delete' || k === 'backspace') supprimerPiecesStudio();
});
