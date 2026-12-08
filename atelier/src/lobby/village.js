// [lobby/village.js] Le village : catalogue des bâtiments (CAT), poser, ranger, améliorer, recaler sur le sol, village de départ ; les pièces exposées au Musée (musExpo, musPlaques) ; chez toi, à la Maison (chezLab, chezIle : la maquette de l'île, chezToiles : les portraits, chezTick) ; les marchandises du Marchand (marExpo, marPlaques) ; le wagonnet de la Mine d'étoiles (mineCharge).
// ---- le village : tout ce que le joueur pose sur son île. Les cinq bâtiments à rôle sont uniques et gratuits ; les décors coûtent de l'or (rendu si on les range).
const LOOT = [
  ['feu', 'Corne de braise', 'Sur un boss de Feu.'],
  ['eau', 'Écaille des marées', "Sur un boss d'Eau."],
  ['bois', 'Ramure ancienne', 'Sur un boss de Nature.'],
  ['terre', 'Cœur de roche', 'Sur un boss de Terre.'],
  ['elec', "Bobine d'orage", "Sur un boss d'Élec."],
  ['vent', 'Plume des rafales', 'Sur un boss de Vent.'],
  ['relique', 'Relique oubliée', 'Parfois sur un objectif de vague ; à chaque secours sur le toit.'],
  ['couronne', 'Couronne des 20 vagues', 'Gagner une partie en mode Normal.'],
  ['sceau', "Sceau de l'île", 'Gagner une partie en mode Difficile.']
];
const CAT = {
  hall: {
    n: 'Hall des héros',
    m: 'vil.hall',
    r: 10.6,
    u: 1,
    up: 1,
    mx: 6,
    fix: 1,
    act: 'hall',
    ly: 11.6,
    col: '#ffcf5a',
    d: 'Choisir son héros'
  },
  // (crew céleste) la Maison est devenue le palais du crew : un étage d'appart par membre, son niveau est l'évolution de l'île (lvOf ; lobby/palais.js)
  maison: {
    n: 'Palais',
    m: 'vil.maison',
    r: 8.2,
    u: 1,
    up: 1,
    mx: 6,
    fix: 1,
    act: 'maison',
    ly: 7.6,
    col: '#ffd9a0',
    d: 'Chez toi'
  },
  musee: {
    n: 'Musée',
    m: 'vil.musee',
    r: 9.4,
    u: 1,
    up: 1,
    mx: 6,
    fix: 1,
    act: 'musee',
    ly: 8.4,
    col: '#ffcf5a',
    d: 'Tes artefacts'
  },
  armes: {
    n: 'Arsenal',
    m: 'vil.armes',
    r: 8.7,
    u: 1,
    up: 1,
    mx: 6,
    fix: 1,
    act: 'armes',
    ly: 8.9,
    col: '#ff9d5c',
    d: 'Améliorer ses armes'
  },
  marchand: {
    n: 'Marchand',
    m: 'vil.marchand',
    r: 8.4,
    u: 1,
    up: 1,
    mx: 6,
    fix: 1,
    act: 'shop',
    ly: 4.7,
    col: '#ffcf5a',
    d: 'Or'
  },
  mine: {
    n: "Mine d'étoiles",
    m: 'vil.mine',
    r: 8.5,
    u: 1,
    up: 1,
    mx: 6,
    fix: 1,
    par: 8.4,
    lv: 2,
    act: 'mine',
    ly: 6.6,
    col: '#8fd6ff',
    d: 'Or à chaque partie'
  },
  taverne: {
    n: 'Taverne',
    m: 'vil.taverne',
    r: 8.5,
    u: 1,
    up: 1,
    mx: 6,
    fix: 1,
    lv: 3,
    act: 'taverne',
    ly: 10.6,
    col: '#ffb14a',
    d: 'Défis'
  },
  // V14.0 : le Hall des éléments, un sanctuaire rond où l'on entre ; on y débloque et on y maîtrise les six éléments (lobby/elements.js)
  elem: {
    n: 'Hall des éléments',
    m: 'vil.elem',
    r: 8.5,
    u: 1,
    up: 1,
    mx: 6,
    fix: 1,
    par: 8.45,
    act: 'elem',
    ly: 6,
    col: '#f0a8ff',
    d: 'Maîtrise des éléments'
  },
  // (absence, V17.3) le Sanctuaire : l'arche à runes, un socle rond et le coffre du jour (lobby/sanctuaire.js) ; là dès le début (pas d'évolution requise), gratuit, unique, déplaçable au marteau
  sanct: {
    n: 'Sanctuaire',
    m: 'vil.sanct',
    r: 3.6,
    u: 1,
    up: 1,
    mx: 5,
    fix: 1,
    act: 'sanct',
    ly: 5.6,
    col: '#ffd25a',
    d: ''
  },
  // (île vivante) la Mairie : on y répartit les villageois entre les métiers (lobby/metiers.js) ; là dès le début, gratuite, unique, déplaçable ; un poste de plus par bâtiment à chaque niveau
  mairie: {
    n: 'Mairie',
    m: 'vil.mairie',
    r: 4.7,
    u: 1,
    up: 1,
    mx: 5,
    fix: 1,
    act: 'mairie',
    ly: 9,
    col: '#7fb2ff',
    d: 'Villageois'
  },
  // (île vivante) le Camp : des troupes s'entraînent devant les mannequins (du décor pour l'instant ; plus tard, le raid) ; débloqué à l'évolution 2 ; plus de troupes à chaque niveau
  camp: {
    n: 'Camp',
    m: 'vil.camp',
    r: 5.1,
    u: 1,
    up: 1,
    mx: 5,
    fix: 1,
    lv: 2,
    act: 'camp',
    ly: 6,
    col: '#ff8a7a',
    d: 'Troupes'
  },
  // (ressources) l'Atelier des bâtisseurs : la boutique de construction, un vrai bâtiment où l'on entre (lobby/atelier.js) ; unique, là dès le début (île neuve et îles d'avant)
  atelier: {
    n: 'Atelier des bâtisseurs',
    m: 'vil.atelier',
    r: 6.2,
    u: 1,
    up: 1,
    mx: 5,
    fix: 1,
    act: 'atelier',
    ly: 11,
    col: '#ffcf5a',
    d: 'Bâtir'
  },
  // (ressources) la Carrière de Marbrufle : un nuage d'orage captif que les carriers taillent (lobby/carrieres.js) ; une de plus à chaque évolution (nb), pas unique
  carriere: {
    n: 'Carrière de Marbrufle',
    m: 'vil.carriere',
    r: 5.2,
    up: 1,
    mx: 5,
    fix: 1,
    act: 'carriere',
    ly: 12.5,
    col: '#cfe0ff',
    d: 'Marbrufle',
    nb: () => Math.max(1, Math.min(6, save.evo || 1))
  },
  fontaine: { n: 'Fontaine', lv: 2, m: 'vil.fontaine', r: 2.4, c: 60 },
  astre: { n: 'Astrolabe', lv: 4, m: 'lob.astre', r: 3.7, c: 120 },
  statue: { n: 'Statue', lv: 3, m: 'set.statue', r: 1, c: 40 },
  arche: { n: 'Arche', lv: 3, m: 'set.arche', r: 0.6, c: 40, pass: 1 },
  colonne: { n: 'Colonne', lv: 2, m: 'set.colonne', r: 0.65, c: 15 },
  lanterne: { n: 'Lanterne', m: 'set.lanterne', r: 0.3, c: 10, pass: 1 },
  banniere: { n: 'Bannière', lv: 2, m: 'lob.banniere', r: 0.3, c: 15, pass: 1, el: 1 },
  barriere: { n: 'Barrière', m: 'set.barriere', r: 0.4, c: 5, pass: 1 },
  caisses: { n: 'Caisses', m: 'set.caisses', r: 0.9, c: 10 },
  arbre: { n: 'Arbre', m: ['nat.arbre1', 'nat.arbre2', 'nat.arbre3'], r: 0.45, c: 10 },
  pin: { n: 'Pin', m: ['nat.pin1', 'nat.pin2', 'nat.pin3'], r: 0.4, c: 10 },
  palmier: { n: 'Palmier', lv: 2, m: 'nat.palmier', r: 0.35, c: 10 },
  rocher: { n: 'Rocher', m: ['nat.rocher1', 'nat.rocher2', 'nat.rocher3'], r: 0.9, c: 5 },
  buisson: { n: 'Buisson', m: ['nat.buisson1', 'nat.buisson2'], r: 0.3, c: 5, pass: 1 },
  fleurs: { n: 'Fleurs', m: ['nat.fleur1', 'nat.fleur2', 'nat.fleur3'], r: 0.2, c: 5, pass: 1 },
  champi: { n: 'Champignons', m: 'nat.champi', r: 0.2, c: 5, pass: 1 }
};
for (const k in CAT) {
  const C = CAT[k];
  C.k = k;
  C.ms = (Array.isArray(C.m) ? C.m : [C.m]).filter(m => MODELS[m]);
  if (!C.ms.length) delete CAT[k];
}
// la place des portails : pas un bâtiment (elle n'est pas dans save.vil : elle vit dans save.place, voir lobby/portails.js), seulement un cran de plus du Marteau pour la déplacer d'un bloc avec ses portails
CAT.place = { k: 'place', n: 'Place des portails', ms: [], r: PADR, place: 1 };
const CATK = Object.keys(CAT),
  VMAX = 140,
  HVK = ['mine', 'musee', 'hall', 'marchand', 'armes', 'taverne']; // HVK : les bâtiments qui peuvent avoir quelque chose pour le joueur (voir « LES RÉCOLTES »)
if (!Array.isArray(save.vil)) save.vil = [];
// V13.7 : le Verger céleste est retiré du jeu (« je comprends pas le principe du verger, enlève-le »). L'or payé pour ses niveaux est rendu (UPC, cumulé)
{
  let vgOr = 0;
  for (const B of save.vil)
    if (B && B.t === 'verger') vgOr += [0, 0, 400, 1400, 3900, 8900, 18900][Math.max(1, Math.min(6, B.l || 1))];
  if (save.hv && save.hv.s) delete save.hv.s.verger;
  if (vgOr && !save.dev) {
    save.gold = (save.gold || 0) + vgOr;
    setTimeout(() => {
      toast('Le Verger céleste a été retiré : ' + vgOr + ' or rendu');
      toastT = 6;
    }, 1500);
  }
}
save.vil = save.vil.filter(B => B && CAT[B.t] && Number.isFinite(B.x + B.z + B.r)).slice(0, VMAX);
const vilV = new Map();
let vilId = 1,
  hallV = null,
  museeV = null;
const mdlFor = (C, B) => C.ms[Math.abs(Math.round(B.x * 7 + B.z * 13)) % C.ms.length];
// un bâtiment améliorable monte jusqu'au niveau `mx` (6) : chaque niveau l'agrandit de 6 % et augmente son bonus
// fix : le Hall (la cathédrale), la salle d'armes (l'Arsenal), le Musée, la Maison, la Taverne, le Marchand, la Mine d'étoiles et le Hall des éléments gardent leur taille, à l'échelle du joueur qui y entre ; leur modèle s'embellit avec le niveau (ctx.lvl)
// (crew céleste) le palais (la Maison) n'a plus de niveau à lui : c'est l'évolution de son île (la mienne quand je suis ailleurs : VISIT.mine)
const evoDe = B =>
    Math.max(1, Math.min(6, (VISIT.on && VISIT.mine && VISIT.mine.vil.includes(B) ? VISIT.mine.evo : save.evo) || 1)),
  lvOf = B => (B.t === 'maison' ? evoDe(B) : Math.max(1, Math.min(CAT[B.t].mx || 3, B.l || 1))),
  kOf = B => (!CAT[B.t].up || CAT[B.t].fix ? 1 : 1 + 0.06 * (lvOf(B) - 1)),
  rOf = B => (RADS[B.t] ? RADS[B.t](lvOf(B)) : CAT[B.t].r * kOf(B)), // (géants) le rayon suit le modèle à son niveau : lobby/plan.js
  // les Maisons des membres du crew (B.o) ne sont pas à moi : elles ne comptent ni pour mes bonus ni pour mes récoltes
  mesB = a => (a.some(B => B.o) ? a.filter(B => !B.o) : a),
  myVil = () => mesB(VISIT.on ? VISIT.mine.vil : save.vil),
  myB = B => (VISIT.on ? VISIT.mine.vil.find(o => o.t === B.t && !o.o) : B),
  bLv = t => {
    const B = myVil().find(B => B.t === t);
    return B ? lvOf(B) : 0;
  };
// au Hall, chaque héros exposé a son cône de lumière qui tombe de la voûte et sa plaque (une seule géométrie pour tous)
const hallConeG = new THREE.ConeGeometry(1.05, 6.2, 16, 1, true),
  hallPlG = new THREE.PlaneGeometry(0.56, 0.21),
  minePlG = new THREE.PlaneGeometry(0.92, 0.46);
// la plaque au pied d'un héros exposé : son nom et son rôle, gravés en or sur le bronze ; pas encore à toi : « À débloquer » et son prix, ou l'évolution qui lui ouvre une place (V14.1)
function hallPlaque(e) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const pl = new THREE.Mesh(hallPlG, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
  pl.userData.cv = c;
  pl.userData.sg = '';
  hallPlPaint(pl, e, dbEtat('h'));
  return pl;
}
// repeinte seulement quand ce qu'elle dit change (E : l'état des places du Hall, calculé une fois par image)
function hallPlPaint(pl, e, E) {
  const own = hOk(e),
    t2 = own ? ROLE[e] : 'À débloquer · ' + (E.nb < E.pl ? E.prix + ' or' : 'évolution ' + E.evoNext),
    sg = own + '|' + t2;
  if (pl.userData.sg === sg) return;
  pl.userData.sg = sg;
  const g = pl.userData.cv.getContext('2d');
  g.fillStyle = own ? '#3b2a16' : '#2a2630';
  g.fillRect(0, 0, 256, 96);
  g.strokeStyle = own ? '#ffcf5a' : '#7a7484';
  g.lineWidth = 6;
  g.strokeRect(5, 5, 246, 86);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = own ? '#ffe6a6' : '#d8d0e4';
  g.font = "700 40px 'Chakra Petch',sans-serif";
  g.fillText(EL[e].hero.toUpperCase(), 128, 38, 228);
  g.fillStyle = own ? '#e8d6b0' : '#b8b0c4';
  g.font = "600 25px 'Barlow',sans-serif";
  g.fillText(t2, 128, 72, 228);
  pl.material.map.needsUpdate = true;
}
// à l'Arsenal, chaque arme exposée a sa plaque : son nom, son niveau et son élément, gravés en or sur le bronze (redessinée quand ils changent)
function armPlaque(o, E) {
  const g = o.cv.getContext('2d'),
    el = wEl(o.w),
    own = wOk(o.w);
  E = E || dbEtat('w');
  g.fillStyle = own ? '#3b2a16' : '#2a2630';
  g.fillRect(0, 0, 256, 96);
  g.strokeStyle = own ? elc(el) : '#7a7484';
  g.lineWidth = 6;
  g.strokeRect(5, 5, 246, 86);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = own ? '#ffe6a6' : '#d8d0e4';
  g.font = "700 34px 'Chakra Petch',sans-serif";
  g.fillText(WT[o.w].short.toUpperCase(), 128, 36, 228);
  g.fillStyle = own ? '#e8d6b0' : '#b8b0c4';
  g.font = "600 25px 'Barlow',sans-serif";
  // V14.1 : une arme pas encore à toi dit son prix, ou l'évolution qui lui ouvre une place
  g.fillText(
    own
      ? 'niv. ' + wLevel(o.w) + ' · ' + EL[el].n
      : 'À débloquer · ' + (E.nb < E.pl ? E.prix + ' or' : 'évolution ' + E.evoNext),
    128,
    71,
    228
  );
  o.tex.needsUpdate = true;
  o.sg = armSig(o.w, E);
  o.lv = wLevel(o.w);
}
// ce que la plaque d'une arme dit : à elle (niveau, élément) ou pas (prix, évolution)
const armSig = (w, E) => (wOk(w) ? 'o' + wLevel(w) + wEl(w) : 'l' + (E.nb < E.pl ? E.prix : 'e' + E.evoNext));
// l'arme d'un présentoir, dans l'élément choisi pour elle : un exemplaire neuf, centré sur l'axe du présentoir (elle y tourne), à une taille qui tient dans la vitrine
function armExpo(o) {
  const el = wEl(o.w),
    p = prepOf('arm.expo', { a: o.w, el }, o.w + '|' + el),
    it = K.inst(p, { cast: false, recv: false }),
    len = Math.max(0.2, p.max[2] - p.min[2]),
    s = Math.min(1.8, 1.16 / len),
    col = new THREE.Color(elc(el)).getHex();
  it.scale.setScalar(s);
  it.position.set(((p.min[0] + p.max[0]) / -2) * s, ((p.min[1] + p.max[1]) / -2) * s, ((p.min[2] + p.max[2]) / -2) * s);
  if (o.it) o.tilt.remove(o.it);
  o.tilt.add(it);
  o.it = it;
  o.el = el;
  o.beam.material.color.setHex(col);
  o.glow.material = glowM(col, 0.5);
  armPlaque(o);
}
// ---- le Musée : le butin du joueur exposé (artefacts dans leurs vitrines, Couronne au centre, étoiles des héros au fond), dans le musée de l'hôte en visite.
// Ce qui est exposé est un seul modèle (mus.pieces), refait quand le butin ou l'élément d'un héros change ; les quinze plaques sont peintes sur une seule toile
// (le butin peut manquer dans une vieille sauvegarde : le village est posé avant que l'état du lobby ne le crée)
const musLo = () => save.loot || {},
  musK = k => (k.startsWith('etoile_') ? k.slice(7) : ''),
  musCol = k => (musK(k) ? hc(musK(k)) : EL[k] ? elc(k) : k === 'sceau' ? '#ff9d5c' : '#ffcf5a'),
  musNom = k => (musK(k) ? 'Étoile de ' + EL[musK(k)].hero : (LOOT.find(q => q[0] === k) || ['', ''])[1]);
// le nom de la pièce et ce qu'on en sait : « × 2 », sa provenance, ou comment la trouver
function musLab(k) {
  const n = musLo()[k] || 0,
    e = musK(k);
  return musNom(k) + ' · ' + (e ? (n ? 'gagnée' : 'pas encore gagnée') : n ? '× ' + n : 'pas encore trouvé');
}
// une ligne trop longue pour la plaque est coupée entre deux mots
function musLignes(g, t, w) {
  const L = [''];
  for (const m of t.split(' ')) {
    const s = (L[L.length - 1] + ' ' + m).trim();
    if (g.measureText(s).width > w && L[L.length - 1]) L.push(m);
    else L[L.length - 1] = s;
  }
  return L;
}
function musPlaques(o) {
  const g = o.cv.getContext('2d');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  o.P.forEach((P, i) => {
    const x = (i % 4) * 256,
      y = Math.floor(i / 4) * 128,
      n = musLo()[P.k] || 0,
      e = musK(P.k),
      L = LOOT.find(q => q[0] === P.k);
    g.fillStyle = n ? '#3b2a16' : '#2a2630';
    g.fillRect(x, y, 256, 128);
    g.strokeStyle = n ? musCol(P.k) : '#7a7484';
    g.lineWidth = 7;
    g.strokeRect(x + 6, y + 6, 244, 116);
    g.fillStyle = n ? '#ffe6a6' : '#d8d0e4';
    g.font = n ? "700 30px 'Chakra Petch',sans-serif" : "700 46px 'Chakra Petch',sans-serif";
    g.fillText(n ? musNom(P.k).toUpperCase() : '?', x + 128, y + (n ? 44 : 42), 228);
    g.fillStyle = n ? '#e8d6b0' : '#b8b0c4';
    g.font = n && !e ? "700 30px 'Barlow',sans-serif" : "600 21px 'Barlow',sans-serif";
    const t = e
        ? n
          ? 'Première victoire · ' + EL[elH(e)].n
          : 'Première victoire de ' + EL[e].hero
        : n
          ? '× ' + n
          : L
            ? L[2]
            : '',
      ls = musLignes(g, t, 228).slice(0, 2);
    ls.forEach((l, j) => g.fillText(l, x + 128, y + (ls.length > 1 ? 80 + j * 24 : 90), 232));
  });
  o.tex.needsUpdate = true;
}
// les quinze plaques en un seul maillage : chacune prend sa case de la toile, à sa place (repère du Musée), inclinée vers celui qui regarde
function musPlaqueG(P) {
  const pos = [],
    nor = [],
    uv = [],
    ix = [];
  P.forEach((S, i) => {
    const [px, py, pz, ry, t] = S.plaque,
      c = Math.cos(ry),
      s = Math.sin(ry),
      ct = Math.cos(t),
      st = Math.sin(t),
      u0 = (i % 4) / 4,
      v1 = 1 - Math.floor(i / 4) / 4;
    for (const [qx, qy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ]) {
      const x = qx * 0.26,
        y = qy * 0.13,
        z = -y * st;
      pos.push(px + x * c + z * s, py + y * ct, pz - x * s + z * c);
      nor.push(s * ct, st, c * ct);
      uv.push(u0 + (qx > 0 ? 0.25 : 0), v1 - (qy > 0 ? 0 : 0.25));
    }
    ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  return g;
}
// ce qui est exposé dépend du butin et de l'élément de chaque héros : refait seulement quand cela change (la plaque aussi suit le nombre trouvé)
function musExpo(o) {
  const f = o.P.filter(P => !musK(P.k) && musLo()[P.k] > 0).map(P => P.k),
    st = HEROS.map(e => [elH(e), musLo()['etoile_' + e] ? 1 : 0]),
    h = lvOf(o.B) >= 4 ? 1 : 0,
    l = lvOf(o.B),
    key = f.join() + '|' + st.join(';') + '|' + h + '|' + l,
    sp = o.P.map(P => musLo()[P.k] || 0).join() + st.join(';');
  if (key !== o.key) {
    if (o.m) o.inn.remove(o.m);
    o.m = mdlOf('mus.pieces', { f, st, h, l }, key, { cast: false });
    o.inn.add(o.m);
    o.key = key;
  }
  if (sp !== o.sp) {
    o.sp = sp;
    musPlaques(o);
  }
}
// ---- la Maison, chez toi : les cinq objets du panneau (le lit, le coffre, le phonographe, l'établi, la maquette de l'île) se regardent et ouvrent le panneau
// sur leur ligne ; le feu crépite, le disque tourne quand le son est activé, la lampe de l'établi s'allume en mode dev, la maquette suit le relief de l'île
// et ses bâtiments, les portraits suivent tes héros (celui que tu incarnes au-dessus de la cheminée). En visite, chacun voit ses réglages et ses héros.
const CHEZN = {
    lit: 'Ton lit',
    or: 'Ton coffre',
    snd: 'Le phonographe',
    dev: "L'établi",
    flat: "La maquette de l'île",
    toiles: 'Tes portraits'
  },
  chezM = new THREE.MeshLambertMaterial({ vertexColors: true }),
  chezImg = new Map();
function chezLab(k) {
  const b = bonus('maison');
  return (
    CHEZN[k] +
    ' · ' +
    (k === 'lit'
      ? "c'est ici que tu te réveilles"
      : k === 'or'
        ? b
          ? '+' + 10 * b + " % d'or en partie"
          : "l'or de tes parties"
        : k === 'snd'
          ? save.snd === false
            ? 'son coupé'
            : 'son activé'
          : k === 'dev'
            ? save.devOk
              ? save.dev
                ? 'mode dev activé'
                : 'mode dev désactivé'
              : 'rien à y régler'
            : k === 'toiles'
              ? 'tes héros, chacun dans son élément'
              : 'son relief, ses bâtiments')
  );
}
// la maquette : toute l'île sur une grille de 24 × 24, en couleurs (eau, herbe, roche, neige), la montagne comprise,
// et un petit bloc à la couleur de chaque bâtiment (la flèche du Hall au milieu) et des portails ;
// refaite seulement quand le relief, le rayon de l'île ou les bâtiments changent (regardé une fois par seconde)
function chezIle(o) {
  const N = 24,
    R = RI,
    s = o.mq[3] / R,
    H = [],
    pt = (i, j) => {
      let x = -R + (2 * R * i) / N,
        z = -R + (2 * R * j) / N;
      const r = Math.hypot(x, z);
      if (r > R) {
        x *= R / r;
        z *= R / r;
      }
      return [x, z];
    };
  let hm = 0;
  for (let j = 0; j <= N; j++)
    for (let i = 0; i <= N; i++) {
      const [x, z] = pt(i, j),
        h = hAt(x, z) * Math.min(1, (R - Math.hypot(x, z)) / (0.06 * R));
      H.push(h);
      hm = Math.max(hm, h);
    }
  const Bs = save.vil.filter(B => CAT[B.t].up),
    key =
      R +
      '|' +
      H.map(h => Math.round(h * 4)).join() +
      '|' +
      Bs.map(B => B.t + Math.round(B.x) + ',' + Math.round(B.z)).join();
  if (key === o.ik) return;
  o.ik = key;
  const vs = Math.min(s * 1.6, 0.3 / Math.max(1, hm)),
    pos = [],
    nor = [],
    cl = [],
    c = new THREE.Color(),
    tri = (A, B, C, col) => {
      const ux = B[0] - A[0],
        uy = B[1] - A[1],
        uz = B[2] - A[2],
        vx = C[0] - A[0],
        vy = C[1] - A[1],
        vz = C[2] - A[2];
      let nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1,
        Q = ny < 0 ? [A, C, B] : [A, B, C],
        k = ny < 0 ? -1 / l : 1 / l;
      for (const P of Q) {
        pos.push(P[0], P[1], P[2]);
        nor.push(nx * k, ny * k, nz * k);
        cl.push(col.r, col.g, col.b);
      }
    },
    teinte = h =>
      c.setHex(
        h < -0.4 ? 0x3f8fd0 : h < 3 ? 0x6fb257 : h < 9 ? 0x4f8f45 : h < 17 ? 0x8a7a5a : h < 24 ? 0xa59d8a : 0xf4f4f8
      ),
    V = (i, j) => {
      const [x, z] = pt(i, j);
      return [x * s, H[i + j * (N + 1)] * vs, z * s];
    },
    bloc = (x, y, z, w, h, col) => {
      c.set(col);
      const C = { r: c.r, g: c.g, b: c.b },
        q = [
          [x - w, z - w],
          [x + w, z - w],
          [x + w, z + w],
          [x - w, z + w]
        ];
      tri([q[0][0], y + h, q[0][1]], [q[2][0], y + h, q[2][1]], [q[1][0], y + h, q[1][1]], C);
      tri([q[0][0], y + h, q[0][1]], [q[3][0], y + h, q[3][1]], [q[2][0], y + h, q[2][1]], C);
      for (let k = 0; k < 4; k++) {
        const a = q[k],
          b = q[(k + 1) % 4],
          A = [a[0], y, a[1]],
          B = [b[0], y, b[1]],
          Bt = [b[0], y + h, b[1]],
          At = [a[0], y + h, a[1]];
        // les faces de côté regardent dehors
        pos.push(...A, ...Bt, ...B, ...A, ...At, ...Bt);
        const nx = b[1] - a[1],
          nz = a[0] - b[0],
          l = Math.hypot(nx, nz) || 1;
        for (let m = 0; m < 6; m++) {
          nor.push(nx / l, 0, nz / l);
          cl.push(C.r * 0.8, C.g * 0.8, C.b * 0.8);
        }
      }
    };
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const cx = -R + (2 * R * (i + 0.5)) / N,
        cz = -R + (2 * R * (j + 0.5)) / N;
      if (Math.hypot(cx, cz) > R) continue;
      const a = V(i, j),
        b = V(i + 1, j),
        e = V(i + 1, j + 1),
        f = V(i, j + 1),
        col = teinte((a[1] + b[1] + e[1] + f[1]) / 4 / vs);
      tri(a, b, e, col);
      tri(a, e, f, col);
    }
  for (const B of Bs)
    bloc(
      B.x * s,
      hAt(B.x, B.z) * vs,
      B.z * s,
      Math.max(0.026, rOf(B) * s * 0.6),
      B.t === 'hall' ? 0.12 : 0.04,
      B.t === 'maison' ? '#ffcf5a' : CAT[B.t].col || '#ffffff'
    );
  for (const G of LGAMES) bloc(G.x * s, 0, G.z * s, 0.022, 0.07, '#8a5cff');
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  if (o.ile.geometry) o.ile.geometry.dispose();
  o.ile.geometry = g;
  o.tris = pos.length / 9;
}
// les portraits : une seule toile (sept cases : ton héros, puis les six), repeinte quand le héros incarné ou l'élément d'un héros change,
// ou quand un portrait finit de se charger
function chezToiles(o) {
  const hs = [tHero].concat(HEROS),
    key = hs.map(e => hPicK(e)).join() + '|' + o.ok;
  if (key === o.pk) return;
  o.pk = key;
  const g = o.cv.getContext('2d');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  hs.forEach((e, i) => {
    const x = i * 128,
      k = hPicK(e),
      src = typeof HPHOTO === 'object' ? HPHOTO[k] : '';
    let im = chezImg.get(k);
    if (!im && src) {
      im = new Image();
      im.onload = () => o.ok++;
      im.src = src;
      chezImg.set(k, im);
    }
    g.fillStyle = '#2a1e14';
    g.fillRect(x, 0, 128, 160);
    g.fillStyle = hc(e);
    g.globalAlpha = 0.35;
    g.fillRect(x + 4, 4, 120, 120);
    g.globalAlpha = 1;
    if (im && im.complete && im.naturalWidth) g.drawImage(im, x + 4, 4, 120, 120);
    g.fillStyle = '#3b2a16';
    g.fillRect(x, 126, 128, 34);
    g.fillStyle = i ? '#ffe6a6' : hc(e);
    g.font = "700 22px 'Chakra Petch',sans-serif";
    g.fillText(EL[e].hero, x + 64, 144, 120);
  });
  o.tex.needsUpdate = true;
}
// les sept portraits en un seul maillage : chacun prend sa case de la toile, à sa place (repère de la Maison)
function chezToileG(L) {
  const pos = [],
    nor = [],
    uv = [],
    ix = [];
  L.forEach((S, i) => {
    const [px, py, pz, ry, w, h] = S,
      cs = S[6] === undefined ? i : S[6], // (palais) la case de la toile : chaque appart a ses sept portraits, les mêmes cases
      c = Math.cos(ry),
      s = Math.sin(ry);
    for (const [qx, qy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ]) {
      pos.push(px + ((qx * w) / 2) * c, py + (qy * h) / 2, pz - ((qx * w) / 2) * s);
      nor.push(s, 0, c);
      uv.push((cs + (qx > 0 ? 1 : 0)) / 8, qy > 0 ? 1 : 0);
    }
    ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  return g;
}
// à chaque image : de loin (plus de 60 m) l'intérieur n'est pas dessiné ; près, le feu palpite, le disque tourne, la lampe de l'établi suit le mode dev,
// la maquette et les portraits suivent l'île et les héros, l'objet regardé prend une lueur
function chezTick(u, t, dt) {
  const o = u.chez,
    g = vilV.get(o.B.id),
    vu = !!g && Math.hypot(LB.x - g.position.x, LB.z - g.position.z) < 60,
    nd = u.m.userData.nodes;
  nd.dedans.visible = nd.feu.visible = nd.disque.visible = o.ile.visible = o.tl.visible = o.feu.visible = vu;
  // (palais) l'escalier de la tour ; l'intérieur de chaque appart seulement quand on est à son étage (ou dans l'escalier tout près) ;
  // la maquette et la lueur du foyer suivent l'étage où l'on est (le hall : le grand foyer, pas de maquette)
  const P = u.pal;
  if (P) {
    const yl = LB.y - g.position.y;
    let ici = -1;
    if (nd.esc) nd.esc.visible = vu;
    for (let i = 0; i < P.et.length; i++) {
      const y = P.et[i].y,
        n = nd['app' + i];
      if (n) n.visible = vu && yl > y - 4 && yl < y + P.de - 1;
      if (Math.abs(yl - y) < P.de / 2) ici = i;
    }
    if (ici !== o.et) {
      o.et = ici;
      const q = ici >= 0 ? o.mqs[ici] : null,
        f = ici >= 0 ? o.feux[ici] : o.feuH;
      if (q) o.ile.position.set(q[0], q[1], q[2]);
      o.feu.position.set(f[0], f[1], f[2]);
      o.feu.scale.setScalar(ici >= 0 ? 1.6 : 2.5);
    }
    if (ici < 0) o.ile.visible = false;
  }
  if (!vu) {
    o.glow.visible = o.dl.visible = false;
    return;
  }
  o.feu.material.opacity = 0.5 + 0.14 * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 13.1);
  o.feu.scale.setScalar((P && o.et >= 0 ? 1.6 : 2.5) + 0.25 * Math.sin(t * 5.3));
  if (save.snd !== false) nd.disque.rotation.y -= dt * 3.4;
  o.dl.visible = !!save.dev;
  if (!(t - o.tq < 1)) {
    o.tq = t;
    chezIle(o);
  }
  chezToiles(o);
  // l'objet regardé (au palais : celui de son étage)
  const N = LB.near,
    Q =
      N &&
      N.k === 'chez' &&
      N.B === o.B &&
      o.C.find(q => q.k === N.ch && (q.et === undefined || N.et === undefined || N.et === null || q.et === N.et));
  if (Q && o.vu !== Q.k + Q.et) {
    o.vu = Q.k + Q.et;
    o.glow.position.set(Q.x, Q.y, Q.z);
  }
  o.k += ((Q ? 1 : 0) - o.k) * Math.min(1, dt * 5);
  o.glow.visible = o.k > 0.02;
  o.glow.scale.setScalar(1.3 + 0.5 * o.k + Math.sin(t * 2.2) * 0.08);
  o.glow.material.opacity = 0.42 * o.k;
}
// ---- le Marchand : ses marchandises exposées dans sa boutique (les éclats de chaque héros sur leur étal, à la couleur de son élément ; la bourse de départ sur le comptoir),
// chacune avec sa plaque (nom, prix, ce qu'on en a). Ce qui est exposé est un seul modèle (mar.articles), refait quand l'élément d'un héros ou la bourse change ;
// les plaques (sur une seule toile, comme au Musée) suivent aussi les prix et les éclats de chacun
const marE = k => (k.startsWith('sh_') ? k.slice(3) : ''),
  marNom = k => (marE(k) ? 'Éclats de ' + EL[marE(k)].hero : 'Bourse de départ');
// l'étiquette d'une marchandise : son nom, son prix, ce qu'on en a
function marLab(k) {
  const e = marE(k);
  return e
    ? marNom(k) + ' · ' + shopP(SHARD_C) + ' or · ' + save.sh[e] + ' éclats'
    : marNom(k) + ' · ' + (save.boost ? 'prête pour ta partie' : shopP(BOOST_C) + ' or');
}
function marPlaques(o) {
  const g = o.cv.getContext('2d');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  o.P.forEach((P, i) => {
    const x = (i % 4) * 256,
      y = Math.floor(i / 4) * 128,
      e = marE(P.k);
    g.fillStyle = '#3b2a16';
    g.fillRect(x, y, 256, 128);
    g.strokeStyle = e ? hc(e) : '#ffcf5a';
    g.lineWidth = 7;
    g.strokeRect(x + 6, y + 6, 244, 116);
    g.fillStyle = '#ffe6a6';
    g.font = "700 27px 'Chakra Petch',sans-serif";
    g.fillText(marNom(P.k).toUpperCase(), x + 128, y + 40, 228);
    g.fillStyle = '#ffcf5a';
    g.font = "700 30px 'Barlow',sans-serif";
    g.fillText(e ? shopP(SHARD_C) + ' or' : save.boost ? 'PRÊTE' : shopP(BOOST_C) + ' or', x + 128, y + 76, 228);
    g.fillStyle = '#e8d6b0';
    g.font = "600 19px 'Barlow',sans-serif";
    g.fillText(
      e
        ? '+100 éclats · ' + EL[e].hero + ' en a ' + save.sh[e]
        : save.boost
          ? "tu l'emportes à ta partie"
          : '+' + BOOST_G + ' or au départ de ta partie',
      x + 128,
      y + 106,
      232
    );
  });
  o.tex.needsUpdate = true;
}
// le modèle exposé (dès la pose) ; les plaques, qui disent les prix, à chaque image où la boutique est assez près (marExpo)
function marModele(o) {
  const st = HEROS.map(e => elH(e)),
    l = lvOf(o.B),
    key = st.join() + '|' + (save.boost ? 1 : 0) + '|' + l;
  if (key !== o.key) {
    if (o.m) o.inn.remove(o.m);
    o.m = mdlOf('mar.articles', { st, bo: save.boost ? 1 : 0, l }, key, { cast: false });
    o.inn.add(o.m);
    o.key = key;
  }
  return key;
}
function marExpo(o) {
  const sp = marModele(o) + '|' + shopP(SHARD_C) + ',' + shopP(BOOST_C) + '|' + HEROS.map(e => save.sh[e]).join();
  if (sp !== o.sp) {
    o.sp = sp;
    marPlaques(o);
  }
}
// ---- la Mine d'étoiles : le wagonnet de la réserve, devant la galerie, se remplit de l'or qui attend d'être ramassé (en visite : celui de sa propre mine).
// Sa charge (mine.charge, sept crans) n'est refaite que quand le cran change ; la plaque du heurtoir dit la réserve et ce que rapporte une partie.
// (appelé à chaque image par la boucle : les récoltes et le barème de la mine sont déclarés après le village)
function mineCharge(o) {
  const Bm = myB(o.B),
    l = Bm ? lvOf(Bm) : 0,
    s = l ? save.hv.s.mine || 0 : 0,
    cap = l ? hvCap('mine', l) : 1,
    n = Math.max(0, Math.min(6, Math.ceil((6 * s) / cap - 0.05))),
    sig = Math.floor(s) + '|' + l;
  if (n !== o.n) {
    if (o.m) o.inn.remove(o.m);
    o.m = mdlOf('mine.charge', { n }, n, { cast: false });
    o.m.position.set(o.w[0], o.w[1], o.w[2]);
    o.inn.add(o.m);
    o.n = n;
  }
  if (sig === o.sig) return;
  o.sig = sig;
  const g = o.cv.getContext('2d');
  g.fillStyle = '#3b2a16';
  g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#8fd6ff';
  g.lineWidth = 7;
  g.strokeRect(6, 6, 244, 116);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#ffe6a6';
  g.font = "700 28px 'Chakra Petch',sans-serif";
  g.fillText('RÉSERVE', 128, 30, 228);
  g.font = "700 34px 'Barlow',sans-serif";
  g.fillText(l ? Math.floor(s) + ' / ' + cap + ' or' : '—', 128, 66, 228);
  g.fillStyle = '#e8d6b0';
  g.font = "600 21px 'Barlow',sans-serif";
  g.fillText(l ? '+' + MINEG[l] + ' or par partie' : 'pas de mine sur ton île', 128, 100, 228);
  o.tex.needsUpdate = true;
}
// un point du repère d'un bâtiment (x, z) dans le monde (sans échelle : sert au Hall, à l'Arsenal, au Musée, au Marchand et à la Mine, qui ne grandissent pas)
function vilMonde(B, x, z) {
  const c = Math.cos(B.r),
    s = Math.sin(B.r);
  return [B.x + x * c + z * s, B.z - x * s + z * c];
}
function vilView(B) {
  const C = CAT[B.t],
    g = new THREE.Group(),
    inn = new THREE.Group(),
    lv = lvOf(B),
    // (crew céleste) le palais : son niveau (l'évolution), un étage par membre, leurs couleurs (lobby/palais.js)
    pal = B.t === 'maison' ? palaisCtx(B, lv) : null,
    m = mdlOf(
      mdlFor(C, B),
      pal ? pal.ctx : C.fix ? { lvl: lv } : C.el ? elCtx(B.el || 'feu') : undefined,
      pal ? 'p' + pal.cle : C.fix ? 'n' + lv : C.el ? B.el : undefined,
      { cast: false }
    );
  inn.add(m);
  g.add(inn);
  if (C.up) inn.scale.setScalar(kOf(B));
  g.userData = { B, C, m, live: m.userData.prep.parts.some(q => q.anim) };
  if (C.ly) {
    const l = lobLabel(5, undefined, true);
    {
      const pr = m.userData.prep;
      l.position.y = C.up && pr.max ? pr.max[1] * (pr.scale || 1) * kOf(B) + 1.7 : C.ly;
      if (pr.lab) l.position.set(pr.lab[0], pr.lab[1], pr.lab[2]);
    }
    g.add(l);
    const tt = pal ? palaisTitre(pal) : null;
    lobText(
      l,
      tt ? tt[0] : C.n.toUpperCase(),
      [tt ? tt[1] : C.d, C.up ? 'niv. ' + lv : ''].filter(Boolean).join(' · '),
      C.col
    );
    g.userData.lab = l;
    // (absence) la lueur dorée du Sanctuaire quand le coffre du jour est prêt : un halo posé sur le coffre, allumé par sanctTick (lobby/sanctuaire.js)
    if (B.t === 'sanct' && m.userData.prep.lueur) {
      const q = m.userData.prep.lueur,
        gl = new THREE.Sprite(glowM(0xffcf5a, 0.85));
      gl.position.set(q[0], q[1], q[2]);
      gl.scale.setScalar(3.3 * (q[3] || 1)); // q[3] : la taille du halo selon le coffre (géants : le coffre grossit avec le Sanctuaire)
      gl.visible = false;
      inn.add(gl);
      g.userData.sanct = { glow: gl, k: q[3] || 1 };
    }
    if (HVK.includes(B.t)) {
      const h = lobLabel(4.2);
      h.visible = false;
      g.userData.hvY = l.position.y + 1.75;
      h.position.set(l.position.x, g.userData.hvY, l.position.z);
      g.add(h);
      g.userData.hv = h;
    }
  }
  // le Hall, une cathédrale : ses murs arrêtent le joueur (cercles du modèle, mis dans le monde), et les six héros y sont exposés comme des figures de cire,
  // chacun sur son socle, dans l'élément choisi par le joueur : pose figée, cône de lumière de sa couleur, halo, plaque à son nom
  if (C.fix && m.userData.prep.col) {
    const pr = m.userData.prep;
    // un cercle [x, z, r] barre tout ; [x, z, r, y0, y1] (hauteurs du repère du modèle) ne barre que le joueur dont la hauteur y rencontre [y0, y1] (un mur du rez-de-chaussée ne barre pas la terrasse au-dessus) ; vilGround les remet à la hauteur du bâtiment
    g.userData.cols = pr.col.map(o => {
      const c = vilMonde(B, o[0], o[1]).concat(o[2]);
      if (o.length > 4) {
        c.push(B.y + o[3], B.y + o[4]);
        c.dy = [o[3], o[4]];
      }
      return c;
    });
    g.userData.porte = pr.porte || [0, rOf(B)];
    g.userData.marche = pr.marche || null;
    // voir : les places d'où l'on regarde quelque chose dedans (à la Taverne : chaque affiche du tableau des défis, le mur des records)
    g.userData.voir = pr.voir || null;
  }
  // la Taverne : ses deux toiles peintes (le tableau des défis, le mur des records) et les trophées du manteau (lobby/taverne.js)
  if (B.t === 'taverne') g.userData.tav = tavVue(B, inn, m.userData.prep);
  // l'Atelier des bâtisseurs : les maquettes sur les tables et le bâtisseur, faits à l'approche (lobby/atelier.js)
  if (B.t === 'atelier' && typeof atelVue === 'function') g.userData.atel = atelVue(B, inn, m.userData.prep);
  // l'Arsenal : les six armes du joueur exposées comme des pièces de collection, chacune sur son présentoir, dans l'élément choisi pour elle :
  // elle tourne lentement sous un cône de lumière de sa couleur, avec son halo et sa plaque ; la forge du fond rougeoie (halo qui palpite)
  if (B.t === 'armes') {
    const pr = m.userData.prep;
    g.userData.expo = (pr.spots || [])
      .filter(S => WT[S.w])
      .map(S => {
        const piv = new THREE.Group(),
          tilt = new THREE.Group(),
          beam = new THREE.Mesh(
            hallConeG,
            new THREE.MeshBasicMaterial({
              transparent: true,
              opacity: 0.1,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              side: THREE.DoubleSide,
              fog: false
            })
          ),
          glow = new THREE.Sprite(glowM(0xffffff, 0.4)),
          cv = document.createElement('canvas');
        cv.width = 256;
        cv.height = 96;
        const tex = new THREE.CanvasTexture(cv),
          pl = new THREE.Mesh(hallPlG, new THREE.MeshBasicMaterial({ map: tex }));
        piv.position.set(S.x, S.y, S.z);
        tilt.rotation.x = -0.12;
        piv.add(tilt);
        inn.add(piv);
        beam.scale.set(0.72, 0.78, 0.72);
        beam.position.set(S.x, S.y + 1.95, S.z);
        inn.add(beam);
        glow.position.set(S.x, S.y, S.z);
        glow.scale.setScalar(2);
        inn.add(glow);
        pl.rotation.order = 'YXZ';
        pl.rotation.set(-(S.plaque[4] || 0.16), S.plaque[3], 0);
        pl.position.set(S.plaque[0], S.plaque[1], S.plaque[2]);
        inn.add(pl);
        // V14.1 : une arme pas encore à toi est sous une housse de drap, sans lumière
        const vo = mdlOf('arm.housse', {}, 'h', { cast: false });
        vo.position.set(S.x, S.y, S.z);
        vo.rotation.y = S.sd * 0.35;
        inn.add(vo);
        const o = {
          w: S.w,
          sd: S.sd,
          x: S.x,
          y: S.y,
          z: S.z,
          piv,
          tilt,
          it: null,
          el: '',
          beam,
          glow,
          pl,
          vo,
          cv,
          tex,
          sg: '',
          lv: -1,
          k: 0
        };
        armExpo(o);
        piv.rotation.y = S.x + S.z;
        return o;
      });
    if (pr.forge) {
      const f = new THREE.Sprite(glowM(0xff8a3c, 0.6));
      f.position.set(pr.forge[0], pr.forge[1], pr.forge[2]);
      f.scale.setScalar(3.2);
      inn.add(f);
      g.userData.forge = f;
    }
  }
  if (B.t === 'hall') {
    const pr = m.userData.prep,
      sp = pr.spots || [];
    g.userData.heroes = sp.map(S => {
      const ee = elH(S.el),
        av = mdlOf('hero.avatar', avCtx(S.el, ee), avKey(S.el, ee), { cast: false });
      av.position.set(S.x, S.y, S.z);
      av.rotation.y = S.ry;
      inn.add(av);
      const col = new THREE.Color(elc(ee)).getHex(),
        beam = new THREE.Mesh(
          hallConeG,
          new THREE.MeshBasicMaterial({
            color: col,
            transparent: true,
            opacity: 0.1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
            fog: false
          })
        );
      beam.position.set(S.x, S.y + 3.1, S.z);
      inn.add(beam);
      const glow = new THREE.Sprite(glowM(col, 0.4));
      glow.position.set(S.x, S.y + 1.05, S.z);
      glow.scale.setScalar(2.4);
      inn.add(glow);
      const pl = hallPlaque(S.el);
      pl.rotation.order = 'YXZ';
      pl.rotation.set(-0.19, S.plaque[3], 0);
      pl.position.set(S.plaque[0], S.plaque[1], S.plaque[2]);
      inn.add(pl);
      // V14.1 : un héros pas encore à toi est une silhouette de drap sur son socle, sans lumière
      const vo = mdlOf('hall.voile', {}, 'v', { cast: false });
      vo.position.set(S.x, S.y, S.z);
      vo.rotation.y = S.ry;
      inn.add(vo);
      return { el: S.el, ee, av, beam, glow, pl, vo, x: S.x, y: S.y, z: S.z, w: 0 };
    });
  }
  // le Musée : les quinze places de sa recette reçoivent le butin du joueur (une clé de LOOT, ou l'étoile du n-ième héros), les plaques, la lueur de la pièce regardée
  if (B.t === 'musee') {
    const P = (m.userData.prep.pieces || [])
        .map(S => Object.assign({}, S, { k: S.et !== undefined ? 'etoile_' + HEROS[S.et] : S.k }))
        .filter(S => musNom(S.k)),
      cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 512;
    const tex = new THREE.CanvasTexture(cv),
      plm = new THREE.Mesh(musPlaqueG(P), new THREE.MeshBasicMaterial({ map: tex })),
      glow = new THREE.Sprite(glowM(0xffffff, 0.5));
    inn.add(plm);
    glow.visible = false;
    inn.add(glow);
    const o = { B, inn, P, cv, tex, plm, glow, m: null, key: '', sp: '', k: 0, vu: '' };
    musExpo(o);
    g.userData.mus = o;
    g.userData.pieces = P;
  }
  // la Mine d'étoiles : le wagonnet de la réserve (sa charge suit l'or qui attend : mineCharge), la plaque du heurtoir, la lueur du grand filon ; ce qu'on y regarde (voir)
  if (B.t === 'mine' && m.userData.prep.wagon) {
    const pr = m.userData.prep,
      cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 128;
    const tex = new THREE.CanvasTexture(cv),
      pl = new THREE.Mesh(minePlG, new THREE.MeshBasicMaterial({ map: tex })),
      f = new THREE.Sprite(glowM(0x8fd6ff, 0.5));
    pl.position.set(pr.plaque[0], pr.plaque[1], pr.plaque[2]);
    pl.rotation.y = pr.plaque[3];
    inn.add(pl);
    f.position.set(pr.filon[0], pr.filon[1], pr.filon[2]);
    f.scale.setScalar(3.4);
    inn.add(f);
    g.userData.mineW = { B, inn, w: pr.wagon, m: null, n: -1, sig: '', cv, tex, pl, f };
    g.userData.mineV = pr.voir || [];
  }
  // le Hall des éléments : les six autels suivent l'état de chaque élément (elem.autels), leurs plaques, la lueur de l'autel regardé, le halo du cœur (lobby/elements.js)
  if (B.t === 'elem' && m.userData.prep.autels) g.userData.elem = elemVue(B, inn, m.userData.prep);
  // la Maison : la maquette de l'île sur la table, les portraits, le halo du foyer, la lampe de l'établi, la lueur de l'objet regardé
  if (B.t === 'maison' && m.userData.prep.chez) {
    const pr = m.userData.prep,
      cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 160;
    const tex = new THREE.CanvasTexture(cv),
      tl = new THREE.Mesh(chezToileG(pr.toiles), new THREE.MeshBasicMaterial({ map: tex })),
      ile = new THREE.Mesh(new THREE.BufferGeometry(), chezM),
      feu = new THREE.Sprite(glowM(0xff8a3c, 0.6)),
      dl = new THREE.Sprite(glowM(0xffd27a, 0.7)),
      glow = new THREE.Sprite(glowM(0xffd27a, 0.45));
    ile.position.set(pr.mq[0], pr.mq[1], pr.mq[2]);
    // la maquette garde le nord de l'île, quelle que soit l'orientation de la maison
    ile.rotation.y = -B.r;
    feu.position.set(pr.feu[0], pr.feu[1], pr.feu[2]);
    dl.position.set(pr.devl[0], pr.devl[1], pr.devl[2]);
    dl.scale.setScalar(1.1);
    glow.visible = dl.visible = false;
    for (const q of [tl, ile, feu, dl, glow]) inn.add(q);
    const o = {
      B,
      C: pr.chez,
      mq: pr.mq,
      cv,
      tex,
      tl,
      ile,
      feu,
      dl,
      glow,
      ik: '',
      pk: '',
      ok: 0,
      tq: -9,
      k: 0,
      vu: '',
      tris: 0
    };
    g.userData.chez = o;
    // (palais) les étages : leurs planchers et leurs pièces, la tour ; la maquette et le foyer de chaque appart ; les noms aux portes (une toile, un rang par étage)
    if (pal && pr.palais) {
      const cvn = document.createElement('canvas');
      cvn.width = 512;
      cvn.height = 1024;
      const texn = new THREE.CanvasTexture(cvn),
        P = {
          E: pal.E,
          cle: pal.cle,
          nc: palaisNomsCle(pal.E),
          et: pr.palais.etages,
          niv: pr.palais.niv,
          de: pr.palais.de,
          tour: pr.palais.tour,
          cv: cvn,
          tex: texn
        };
      palNomsPeint(P);
      inn.add(new THREE.Mesh(palNomsG(pr.noms || []), new THREE.MeshBasicMaterial({ map: texn })));
      Object.assign(o, { mqs: pr.mqs || [pr.mq], feux: pr.feux || [pr.feu], feuH: pr.feu, et: -2 });
      g.userData.pal = P;
    }
  }
  // le Marchand derrière son comptoir (q[2] : la hauteur de son plancher) ; ses marchandises exposées (sept places de la recette : les éclats de chaque héros, la bourse),
  // leurs plaques, la lueur de celle qu'on regarde. Les plaques sont peintes à la première image (marExpo : les prix ne sont connus qu'après le chargement)
  if (B.t === 'marchand') {
    const pr = m.userData.prep,
      q = pr.npc || [0, -0.3],
      n = mdlOf('set.marchand', undefined, undefined, { cast: false });
    n.position.set(q[0], q[2] || 0, q[1]);
    inn.add(n);
    g.userData.npc = n;
    if (pr.articles) {
      const P = pr.articles.map(S => Object.assign({}, S, { k: S.k || 'sh_' + HEROS[S.h] })),
        cv = document.createElement('canvas');
      cv.width = 1024;
      cv.height = 512;
      const tex = new THREE.CanvasTexture(cv),
        plm = new THREE.Mesh(musPlaqueG(P), new THREE.MeshBasicMaterial({ map: tex })),
        glow = new THREE.Sprite(glowM(0xffffff, 0.5));
      inn.add(plm);
      glow.visible = false;
      inn.add(glow);
      g.userData.mar = { B, inn, P, cv, tex, plm, glow, m: null, key: '', sp: '', k: 0, vu: '' };
      g.userData.articles = P;
      marModele(g.userData.mar);
    }
  }
  if (B.t === 'lanterne' || B.t === 'maison') {
    const lp = m.userData.prep.lamp;
    if (lp) {
      const s = new THREE.Sprite(glowM(0xffd27a, 0.8)),
        k = m.scale.x || 1;
      s.position.set(lp[0] * k, lp[1] * k, lp[2] * k);
      s.scale.setScalar(2.2);
      inn.add(s);
    }
  }
  g.position.set(B.x, B.y || 0, B.z);
  g.rotation.y = B.r;
  lob.add(g);
  packsBatiment(B, g); // (V19.15) sur une île d'essai « au maximum » : le marbre bleuté aux veines d'or, sol et socle en moellons (lobby/packs.js)
  return g;
}
// Sur une pente, un bâtiment reste de niveau : il se cale sur le point le plus haut de son emprise, et le vide dessous est comblé selon la hauteur —
// un socle plein si c'est peu, sinon une plateforme sur pilotis, avec une passerelle qui redescend jusqu'au sol du côté de la porte. On peut marcher sur les plateformes et les passerelles.
const SUPM = [new THREE.MeshLambertMaterial({ color: 0xcfc8ba }), new THREE.MeshLambertMaterial({ color: 0xa59d8a })];
const supCyl = new THREE.CylinderGeometry(1, 1, 1, 10),
  supBox = new THREE.BoxGeometry(1, 1, 1),
  LWALK = [];
function baseY(B) {
  const R = rOf(B);
  let y = hAt(B.x, B.z);
  if (R > 1)
    for (let k = 0; k < 10; k++) {
      const a = k * 0.6283;
      y = Math.max(y, hAt(B.x + Math.sin(a) * R * 0.85, B.z + Math.cos(a) * R * 0.85));
    }
  return y;
}
function vilSup(B, g) {
  const u = g.userData;
  if (u.sup) {
    g.remove(u.sup);
    u.sup = null;
  }
  u.deck = null;
  u.ramp = null;
  const C = CAT[B.t],
    R = rOf(B);
  if (R <= 1) return;
  if (typeof tgDe === 'function' && planGOn() && tgDe(B)) return; // (V22.0) posé sur sa terrasse du plan G : le dallage le porte, ni socle ni pilotis
  let gap = 0;
  const P = [];
  for (let k = 0; k < 10; k++) {
    const a = k * 0.6283,
      x = B.x + Math.sin(a) * R * 0.95,
      z = B.z + Math.cos(a) * R * 0.95,
      d = B.y - hAt(x, z);
    P.push([Math.sin(a) * R * 0.95, Math.cos(a) * R * 0.95, d]);
    gap = Math.max(gap, d);
  }
  if (gap < 0.25) return;
  const sup = new THREE.Group(),
    M = SUPM,
    add = (geo, m, x, y, z, sx, sy, sz) => {
      const me = new THREE.Mesh(geo, m);
      me.position.set(x, y, z);
      me.scale.set(sx, sy, sz);
      sup.add(me);
      return me;
    };
  sup.rotation.y = -B.r; // les appuis sont calculés dans le repère du monde
  if (gap < 1.6) {
    add(supCyl, M[1], 0, -gap / 2 - 0.05, 0, R * 1.02, gap + 0.3, R * 1.02);
  } else {
    const DR = R * 1.22;
    add(supCyl, M[0], 0, -0.22, 0, DR, 0.44, DR);
    add(supCyl, M[1], 0, -0.5, 0, DR * 0.96, 0.16, DR * 0.96);
    u.deck = { x: B.x, z: B.z, R: DR, y: B.y };
    for (let k = 0; k < 10; k++) {
      const a = k * 0.6283,
        lx = Math.sin(a) * DR * 0.88,
        lz = Math.cos(a) * DR * 0.88,
        d = B.y - hAt(B.x + lx, B.z + lz);
      if (d > 0.5) {
        add(supCyl, M[1], lx, -d / 2 - 0.3, lz, 0.3, d + 0.4, 0.3);
        if (d > 3.2) add(supBox, M[1], lx * 0.93, -d * 0.5, lz * 0.93, 0.16, 0.16, DR * 0.55).rotation.set(0.9, a, 0);
      }
    }
    {
      const d = B.y - hAt(B.x, B.z);
      if (d > 0.5) add(supCyl, M[1], 0, -d / 2 - 0.3, 0, 0.45, d + 0.4, 0.45);
    }
    // passerelle : part du bord de la plateforme, côté porte, et descend jusqu'au sol
    if (C.act) {
      let best = null;
      for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.14]) {
        const a = B.r + da,
          dx = Math.sin(a),
          dz = Math.cos(a),
          ax = B.x + dx * DR * 0.96,
          az = B.z + dz * DR * 0.96;
        for (let L = 4; L <= 26; L += 2) {
          const bx = ax + dx * L,
            bz = az + dz * L;
          if (Math.hypot(bx, bz) > RI - 3) break;
          const yb = hAt(bx, bz),
            dy = B.y - yb;
          if (dy < -0.3) break;
          if (dy / L < 0.62) {
            best = { a, ax, az, bx, bz, yb, L, dy };
            break;
          }
        }
        if (best) break;
      }
      if (best && best.dy > 0.4) {
        const q = best,
          len = Math.hypot(q.L, q.dy),
          mx = (q.ax + q.bx) / 2 - B.x,
          mz = (q.az + q.bz) / 2 - B.z,
          r = add(supBox, M[0], mx, -q.dy / 2 - 0.08, mz, 2.4, 0.2, len + 0.4);
        r.rotation.set(Math.atan2(q.dy, q.L), q.a, 0);
        r.rotation.order = 'YXZ';
        for (const sd of [1, -1]) {
          const rl = add(
            supBox,
            M[1],
            mx + Math.cos(q.a) * sd * 1.15,
            -q.dy / 2 + 0.42,
            mz - Math.sin(q.a) * sd * 1.15,
            0.1,
            0.1,
            len + 0.4
          );
          rl.rotation.order = 'YXZ';
          rl.rotation.set(Math.atan2(q.dy, q.L), q.a, 0);
        }
        for (let t = 0.25; t < 1; t += 0.25) {
          const px = q.ax + (q.bx - q.ax) * t,
            pz = q.az + (q.bz - q.az) * t,
            py = B.y - q.dy * t,
            d = py - hAt(px, pz);
          if (d > 0.8)
            for (const sd of [1, -1])
              add(
                supCyl,
                M[1],
                px - B.x + Math.cos(q.a) * sd * 1.05,
                py - B.y - d / 2 - 0.2,
                pz - B.z - Math.sin(q.a) * sd * 1.05,
                0.16,
                d + 0.2,
                0.16
              );
        }
        u.ramp = { ax: q.ax, az: q.az, bx: q.bx, bz: q.bz, ya: B.y, yb: q.yb };
      }
    }
  }
  g.add(sup);
  u.sup = sup;
}
// recale tous les bâtiments sur le sol (après un changement de relief, de niveau d'île ou de skin) et refait leurs appuis
function vilGround() {
  LWALK.length = 0;
  for (const B of save.vil) {
    const g = vilV.get(B.id);
    B.y = baseY(B);
    if (!g) continue;
    g.position.y = B.y;
    vilSup(B, g);
    if (g.userData.deck) LWALK.push(g.userData.deck);
    if (g.userData.ramp) LWALK.push(g.userData.ramp);
    // le Musée est posé sur un soubassement : on marche sur son sol et on monte ses marches (rectangles de son repère, hauteur de z0 à z1) ; la Mine, sur le sol de sa galerie
    // (géants) une entrée de 4 valeurs [x, z, R, y] est un disque plat (le socle rond), de 5 valeurs [x, z, r0, r1, y] une couronne plate (le chemin de ronde)
    if (g.userData.cols) for (const o of g.userData.cols) if (o.dy) o.splice(3, 2, B.y + o.dy[0], B.y + o.dy[1]);
    if (g.userData.marche)
      for (const q of g.userData.marche) {
        // (palais) 8 valeurs [x, z, r0, r1, y, a0, da, dy] : un secteur de couronne qui monte (l'escalier tournant de la tour) ; qv : la place et le sens du bâtiment
        if (q.length === 8) {
          LWALK.push({
            vis: 1,
            qv: [B.x, B.z, Math.cos(B.r), Math.sin(B.r)],
            cx: q[0],
            cz: q[1],
            r0: q[2],
            r1: q[3],
            y: B.y + q[4],
            a0: q[5],
            da: q[6],
            dy: q[7]
          });
          continue;
        }
        if (q.length < 6) {
          const w = vilMonde(B, q[0], q[1]);
          LWALK.push(
            q.length === 4
              ? { x: w[0], z: w[1], R: q[2], y: B.y + q[3] }
              : { ring: 1, x: w[0], z: w[1], r0: q[2], r1: q[3], y: B.y + q[4] }
          );
          continue;
        }
        LWALK.push({
          q: [B.x, B.z, Math.cos(B.r), Math.sin(B.r)],
          x0: q[0],
          x1: q[1],
          z0: q[2],
          z1: q[3],
          ya: B.y + q[4],
          yb: B.y + q[5]
        });
      }
  }
  LWALK.push(...citWalk()); // le chemin de ronde de la Citadelle et ses escaliers
  if (typeof tgMarche === 'function') tgMarche(); // (V21.6) les terrasses du plan G (lobby/planG.js)
  payMark();
}
// hauteur où l'on marche : le sol, ou une plateforme / une passerelle si l'on peut y monter d'un pas
function walkAt(x, z, y) {
  let g = hAt(x, z);
  for (const W of LWALK) {
    let h = -1e9;
    if (W.vis) {
      // (palais) l'escalier tournant : la hauteur suit l'angle autour du noyau
      const dx = x - W.qv[0],
        dz = z - W.qv[1],
        lx = dx * W.qv[2] - dz * W.qv[3] - W.cx,
        lz = dx * W.qv[3] + dz * W.qv[2] - W.cz,
        d = Math.hypot(lx, lz);
      if (d >= W.r0 && d <= W.r1) {
        let t = Math.atan2(lx, lz) - W.a0;
        t = ((t % 6.283185307179586) + 6.283185307179586) % 6.283185307179586;
        if (t <= W.da) h = W.y + (W.dy * t) / (W.da || 1);
      }
    } else if (W.ring) {
      const d = Math.hypot(x - W.x, z - W.z);
      if (d >= W.r0 && d <= W.r1) h = W.y; // le chemin de ronde de la Citadelle des portails
    } else if (W.R) {
      if (Math.hypot(x - W.x, z - W.z) < W.R) h = W.y;
    } else if (W.q) {
      const dx = x - W.q[0],
        dz = z - W.q[1],
        lx = dx * W.q[2] - dz * W.q[3],
        lz = dx * W.q[3] + dz * W.q[2];
      if (lx > W.x0 && lx < W.x1 && lz > W.z0 && lz < W.z1) h = W.ya + ((W.yb - W.ya) * (lz - W.z0)) / (W.z1 - W.z0);
    } else {
      const vx = W.bx - W.ax,
        vz = W.bz - W.az,
        l2 = vx * vx + vz * vz;
      let t = ((x - W.ax) * vx + (z - W.az) * vz) / l2;
      if (t > -0.05 && t < 1.05) {
        t = Math.max(0, Math.min(1, t));
        if (Math.hypot(x - W.ax - vx * t, z - W.az - vz * t) < 1.3) h = W.ya + (W.yb - W.ya) * t;
      }
    }
    if (h > g && h - y < 1.4) g = h;
  }
  return g;
}
function vilAdd(B) {
  B.id = vilId++;
  B.y = baseY(B);
  const g = vilView(B);
  vilV.set(B.id, g);
  if (B.t === 'hall') hallV = g;
  if (B.t === 'musee') museeV = g;
  if (VILOK) TERQ = 0.15;
  payMark();
  return g;
}
function vilDel(B) {
  const g = vilV.get(B.id);
  if (g) {
    lob.remove(g);
    vilV.delete(B.id);
  }
  if (B.t === 'hall') hallV = null;
  if (B.t === 'musee') museeV = null;
  save.vil = save.vil.filter(o => o !== B);
  if (VILOK) TERQ = 0.15;
  payMark();
}
function terrLocks() {
  for (let i = 0; i < TLOCK.length; i++) TLOCK[i] = TFIX[i];
  for (const B of save.vil) {
    const R = rOf(B) + 0.6;
    if (R < 1.2) continue;
    const i0 = Math.max(0, Math.floor((B.x - R + VH) / VC)),
      i1 = Math.min(VN, Math.ceil((B.x + R + VH) / VC)),
      j0 = Math.max(0, Math.floor((B.z - R + VH) / VC)),
      j1 = Math.min(VN, Math.ceil((B.z + R + VH) / VC));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) if (Math.hypot(-VH + i * VC - B.x, -VH + j * VC - B.z) < R) TLOCK[i + j * VW] = 1;
  }
}
// le Hall est devenu une cathédrale (V13.4), plus grande que l'ancienne rotonde : un décor resté dans son emprise est rangé, et son or rendu
{
  const H = save.vil.find(B => B.t === 'hall');
  if (H) {
    const c = Math.cos(H.r),
      s = Math.sin(H.r),
      dedans = B => {
        const dx = B.x - H.x,
          dz = B.z - H.z,
          x = dx * c - dz * s,
          z = dx * s + dz * c;
        return Math.abs(x) < 7.8 && z > -10.4 && z < 9.6;
      },
      hors = save.vil.filter(B => B !== H && !CAT[B.t].up && dedans(B));
    if (hors.length) {
      save.gold = (save.gold || 0) + hors.reduce((a, B) => a + (B.c || 0), 0);
      save.vil = save.vil.filter(B => !hors.includes(B));
      persist();
    }
  }
}
// la salle d'armes est devenue l'Arsenal (V13.5), le Musée un grand musée (V13.6), la Maison un chez-soi, la Taverne une auberge, le Marchand une boutique, la Mine d'étoiles une galerie sous sa butte, plus grands qu'avant ; le Hall des éléments arrive (V14.0) : un décor resté dans leur emprise est rangé aussi, et son or rendu
for (const t of ['armes', 'musee', 'maison', 'taverne', 'marchand', 'mine', 'elem', 'sanct', 'mairie', 'camp']) {
  const A = save.vil.find(B => B.t === t);
  if (A) {
    const R = CAT[t].r + 0.4,
      hors = save.vil.filter(
        B => B !== A && !CAT[B.t].up && Math.hypot(B.x - A.x, B.z - A.z) < R + (CAT[B.t].r || 0) * 0.5
      );
    if (hors.length) {
      save.gold = (save.gold || 0) + hors.reduce((a, B) => a + (B.c || 0), 0);
      save.vil = save.vil.filter(B => !hors.includes(B));
      persist();
    }
  }
}
for (const B of save.vil) vilAdd(B);
VILOK = true;
citInit(); // la Citadelle des portails : son niveau, et une porte libre si besoin (lobby/citadelle.js)
terraPlan();
terrDraw();
for (const B of save.vil) {
  B.y = baseY(B);
  const g = vilV.get(B.id);
  if (g) g.position.y = B.y;
}
terrLocks();
// poser : le terrain s'aplanit sous les grands bâtiments ; ranger : le prix est rendu
// libre : la Maison d'un membre du crew (pas d'unicité ni d'évolution requise) ; sauf : le bâtiment qu'on déplace
function vilWhy(k, x, z, libre, sauf) {
  const C = CAT[k],
    r = Math.hypot(x, z),
    // (géants) le rayon du bâtiment qu'on pose : celui de son modèle à son niveau (celui qu'on déplace garde le sien ; un neuf est au niveau 1, le Hall des éléments à celui du Hall)
    R0 = sauf
      ? rOf(sauf)
      : C.up
        ? radAt(k, k === 'elem' ? Math.max(1, bLv('hall')) : k === 'maison' ? save.evo || 1 : 1) // (palais) le palais arrive à la taille de l'évolution
        : C.r;
  if (!libre && C.lv && !save.dev && C.lv > (save.evo || 1)) return 'Évolution ' + C.lv + ' requise';
  if (r > RI - 4 - R0 * 0.6) return 'Trop près du bord';
  if (citProche(x, z, R0)) return 'Trop près de la Citadelle des portails';
  if (hAt(x, z) < -0.6 && R0 > 0.5) return "Dans l'eau";
  for (const B of save.vil) {
    if (B === sauf) continue;
    const D = CAT[B.t];
    if (Math.hypot(B.x - x, B.z - z) < Math.max(0.5, (C.pass ? R0 : R0 + 0.3) + (D.pass ? D.r : rOf(B))))
      return 'Pas la place';
  }
  if (!libre && C.u && save.vil.some(B => B !== sauf && B.t === k && !B.o)) return 'Déjà posé';
  if (save.vil.length >= VMAX) return 'Île pleine';
  return '';
}

// le héros du Hall change d'élément : son avatar est refait (même place) et son cône de lumière et son halo prennent la couleur de l'élément choisi
function hallAv(H) {
  const ee = elH(H.el),
    p = H.av.parent,
    ps = H.av.position.clone(),
    ry = H.av.rotation.y,
    av = mdlOf('hero.avatar', avCtx(H.el, ee), avKey(H.el, ee), { cast: false }),
    col = new THREE.Color(elc(ee)).getHex();
  if (p) p.remove(H.av);
  av.position.copy(ps);
  av.rotation.y = ry;
  if (p) p.add(av);
  H.av = av;
  H.ee = ee;
  H.beam.material.color.setHex(col);
  H.glow.material = glowM(col, 0.5);
}
function vilPlace(k, x, z, ry) {
  if (k === 'place') return placeBouger(x, z, ry);
  if (vilWhy(k, x, z)) return false;
  const C = CAT[k];
  // (ressources) vilPlace ne fait plus rien payer : c'est l'appelant (l'Atelier : lobby/atelier.js) qui paie les trois prix ou l'Alzium du décor
  const B = { t: k, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, r: Math.round(ry * 100) / 100 };
  if (C.el) B.el = elH(tHero);
  // V14.1 : le Hall des éléments arrive au niveau du Hall des héros (l'évolution de l'île), dans une île évoluée comme sur un village de départ (niveau 1)
  if (k === 'elem' && bLv('hall') > 1) B.l = Math.min(C.mx || 3, bLv('hall'));
  save.vil.push(B);
  const g = vilAdd(B);
  g.userData.pop = 0;
  terrLocks();
  if (!lQuiet) {
    vilGround();
    persist();
    lobSync();
    SND.play('place');
  }
  return B; // le bâtiment posé (vrai) : l'Atelier lui ajoute son Alzium (décor) ou lance son chantier
}
// village d'exemple : un relief (colline à l'est, mare à l'ouest, butte au sud) et tous les bâtiments posés, pour voir ce que donne une île aménagée
let lQuiet = false;
// (géants) les parcelles d'avant (TPLOT, PLOTS) ne servent plus à poser : le village suit le plan (lobby/plan.js, planPlace) au rapport de l'évolution de l'île.
// TPLOT et PLOTS ne sont plus lus que par le dessin du terrain (parcelles vides) et par les anciens tests : les installateurs d'îles d'avant (Hall des éléments, Sanctuaire, Mairie, Atelier) posent par planSpot.
const TPLOT = {
  maison: 0,
  armes: 1,
  taverne: 2,
  mine: 3,
  marchand: 4,
  musee: 5,
  elem: 7,
  sanct: 6,
  mairie: 10,
  camp: 11,
  atelier: 8,
  carriere: 9
};
// neuve : une île neuve (le Hall, une Carrière, l'Atelier, la Mairie et le Sanctuaire sur leurs places du plan, sans l'avenue du village d'exemple)
const NEUVE = ['carriere', 'atelier', 'mairie', 'sanct'],
  DEMO = ['maison', 'armes', 'musee', 'marchand', 'elem', 'sanct', 'mairie', 'atelier', 'carriere'];
// niv : « au niveau de l'île » = tous les bâtiments que l'évolution permet, chacun au niveau de l'évolution (au plus son maximum)
function vilDemo(keep, neuve, niv) {
  for (const B of save.vil.slice()) vilDel(B); // les Maisons des membres du crew aussi : crewMaisonsRestore les remet à la fin
  TH.fill(0);
  terraPlan();
  terrLocks();
  terrDraw();
  const d0 = save.dev,
    e = planE(save.evo || 1),
    P = (k, x, z, r) => {
      if (CAT[k]) vilPlace(k, x, z, r || 0);
    };
  save.dev = true;
  lQuiet = true;
  for (const k of Object.keys(PLAN))
    if (
      CAT[k] &&
      CAT[k].up &&
      (k === 'hall' ||
        (keep ? keep[k] : neuve ? NEUVE.includes(k) : niv ? !CAT[k].lv || CAT[k].lv <= e : DEMO.includes(k)))
    ) {
      const q = planPlace(k, e);
      P(k, q[0], q[1], q[2]);
    }
  if (!neuve) {
    // l'avenue des portails : entre le perron du Hall (z −24) et l'emprise de la Citadelle (z −35,5 au plus près) : lanternes, bannières, statues, fleurs, buisson ; fontaine et astrolabe de chaque côté
    for (const sd of [1, -1]) {
      for (const z of [-28, -32]) P('lanterne', sd * 3.6, z, sd * 1.57);
      P('banniere', sd * 4.4, -34);
      P('statue', sd * 8, -29.5, Math.PI);
      P('fleurs', sd * 5.5, -26.5, sd);
      P('fleurs', sd * 5.5, -30.5, sd * 2);
      P('buisson', sd * 6.4, -33, sd);
    }
    P('fontaine', -15.5, -30);
    P('astre', 15.5, -30);
  }
  if (keep)
    for (const B of save.vil) {
      const o = keep[B.t];
      if (o && CAT[B.t].up) {
        if (o.l) B.l = o.l;
        if (o.el) B.el = o.el;
      }
    }
  if (niv)
    for (const B of save.vil)
      if (CAT[B.t].up) {
        B.l = Math.min(CAT[B.t].mx || 3, e);
        if (CAT[B.t].el) B.el = B.el || elH(tHero);
      }
  save.dev = d0;
  lQuiet = false;
  if (keep || niv)
    for (const B of save.vil.slice())
      if ((niv || keep[B.t]) && CAT[B.t].up) {
        const old = vilV.get(B.id);
        if (old) lob.remove(old);
        const g = vilView(B);
        vilV.set(B.id, g);
        if (B.t === 'hall') hallV = g;
        if (B.t === 'musee') museeV = g;
      }
  terraPlan();
  terrDraw();
  terrLocks();
  for (const g of vilV.values()) {
    g.userData.pop = undefined;
    g.scale.setScalar(1);
  }
  vilGround();
  if (typeof crewMaisonsRestore === 'function') crewMaisonsRestore();
  terrSave();
  persist();
  lobSync();
}
// passage à la grande île : les bâtiments à rôle gardent niveau et skin et vont sur leur parcelle du nouveau plan ; les décors sont rendus (leur or revient)
function vilMigrate() {
  const keep = {};
  let back = 0;
  for (const B of save.vil) {
    const C = CAT[B.t];
    if (!C || B.o) continue;
    if (C.up) keep[B.t] = { l: B.l, el: B.el };
    else if (B.c) back += B.c;
  }
  save.gold = (save.gold || 0) + back;
  vilDemo(keep);
  return back;
}
function vilClear() {
  for (const B of save.vil.slice()) {
    if (B.o) continue; // la Maison d'un membre reste : elle est à lui
    if (B.t === 'atelier') continue; // (V18.2) l'Atelier des bâtisseurs reste : sans lui, plus rien ne se bâtit
    if (B.t === 'carriere' && B === save.vil.find(V => V.t === 'carriere')) continue; // (V18.5) et une Carrière : sans Marbrufle, plus rien ne se bâtit
    if (B.c) save.gold += B.c;
    if (B.az) save.az = (save.az || 0) + B.az; // (ressources) l'Alzium d'un décor
    vilDel(B);
  }
  terrLocks();
  vilGround();
  persist();
  lobSync();
}
function vilTake(B) {
  if (B.c) lobPay(B.c, 'rangé ' + CAT[B.t].n);
  if (B.az && typeof matRendre === 'function') matRendre({ az: B.az }, 'rangé ' + CAT[B.t].n); // (ressources) ranger un décor rend son Alzium
  vilDel(B);
  terrLocks();
  vilGround();
  persist();
  lobSync();
  SND.play('tick');
}
