// Le Studio, étape 4 du chantier (07/12) : l'étape Maquette. C'est l'éditeur de l'étape Modèle (12-studio2-modele.js) réglé pour
// dégrossir : les mêmes formes, toutes en gris (ni matière, ni couleur, ni usure, ni pièces de l'Atelier), les cotes en mètres sur
// la pièce choisie, la taille du tout comparée à la fiche, le joueur de 1,80 m, et « île » : la maquette posée sur un bout d'île
// (de l'herbe, une maisonnette, deux arbres, un rocher, une lanterne, en formes simples) pour juger sa taille. La maquette est rangée à part du modèle
// (c.maquette, même format que c.modele) ; l'étape Modèle peut repartir de ses blocs.
const GRIS_MAQUETTE_STUDIO = 0x9aa1ad;
// la taille du tout (largeur X, hauteur Y, profondeur Z), en mètres, ou null
function tailleModeleStudio() {
  const L = piecesStudio().filter(p => !p.cache),
    b = L.length ? boiteModeleStudio(L) : null;
  return b ? [0, 1, 2].map(a => arrondiStudio(b.mx[a] - b.mn[a], 2)) : null;
}
const cotesTexteStudio = n => String(Math.round(n * 100) / 100).replace('.', ',') + ' m';
// les cotes de la pièce choisie : une étiquette par axe, au milieu d'une arête de sa boîte
function cotesMaquetteStudio(x, L) {
  if (SM.champ !== 'maquette' || L.length !== 1 || L[0].f === 'modele') return;
  const p = L[0],
    m = matricePieceStudio(p, false);
  x.font = '600 11px Inter, system-ui, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  [[0, -0.5, 0.5], [0.5, 0, 0.5], [0.5, -0.5, 0]].forEach((q, a) => {
    const c = projeterStudio(appliquerStudio(m, q, 1));
    if (!c) return;
    const t = cotesTexteStudio(Math.abs(p.s[a])),
      w = x.measureText(t).width + 12;
    x.globalAlpha = 1;
    x.fillStyle = 'rgba(14,16,20,.88)';
    x.beginPath();
    if (x.roundRect) x.roundRect(c[0] - w / 2, c[1] - 9, w, 18, 9);
    else x.rect(c[0] - w / 2, c[1] - 9, w, 18);
    x.fill();
    x.fillStyle = COUL_AXES_STUDIO[a];
    x.fillText(t, c[0], c[1] + 0.5);
  });
}
// le bout d'île (fabriqué une fois)
function ileModeleStudio() {
  if (SM.ile3d) return SM.ile3d;
  const g = new THREE.Group(),
    b = K.make(5);
  // l'herbe, puis une maisonnette, deux arbres, un rocher et une lanterne, à leur taille dans le jeu
  b.add(K.cyl(0.5, 0.5, 1, 28), { p: [0, -0.02, 0], s: [36, 0.1, 36], c: 0x4f8f4a, jit: 0.04 });
  b.add(K.box(1, 1, 1), { p: [-8, 1.5, -6], r: [0, 0.5, 0], s: [4.5, 3, 4], c: 0xd9cdb8, jit: 0.04 });
  b.add(K.cyl(0, 0.5, 1, 4), { p: [-8, 4, -6], r: [0, 0.5 + Math.PI / 4, 0], s: [7, 2, 7], c: 0xa8523a, jit: 0.06 });
  b.add(K.box(1, 1, 1), { p: [-6.95, 1, -4.1], r: [0, 0.5, 0], s: [1, 2, 0.12], c: 0x6b4a2c });
  for (const [x, z, h] of [[6.5, -5, 1], [-6, 6.5, 0.8]]) {
    b.add(K.cyl(0.4, 0.5, 1, 7), { p: [x, 1.1 * h, z], s: [0.6, 2.2 * h, 0.6], c: 0x7a5533, jit: 0.06 });
    b.add(K.sph(0.5, 8, 6), { p: [x, 3.3 * h, z], s: [3.2 * h, 3 * h, 3.2 * h], c: 0x3f8a48, jit: 0.1 });
  }
  b.add(K.rock(0.5, 3), { p: [6, 0.45, 5.5], s: [1.8, 1.1, 1.5], c: 0x8b93a1, jit: 0.1 });
  b.add(K.cyl(0.5, 0.5, 1, 6), { p: [4.4, 1.1, -3.4], s: [0.14, 2.2, 0.14], c: 0x3a3f4a });
  b.add(K.box(1, 1, 1), { p: [4.4, 2.4, -3.4], s: [0.42, 0.5, 0.42], c: 0xffd98a, ch: 'g' });
  g.add(K.obj(K.geos(b.bake({})), { cast: false, recv: false }));
  g.visible = false;
  SM.scene.add(g);
  return (SM.ile3d = g);
}
// l'étape Modèle repart des blocs de la maquette (chaque bloc devient une pièce de pierre, à régler ensuite)
function reprendreMaquetteStudio() {
  const c = carteModeleStudio();
  if (!c || !c.maquette || !c.maquette.pieces || !c.maquette.pieces.length) return;
  changerStudio(c, x => {
    x.modele = JSON.parse(JSON.stringify(x.maquette));
    for (const p of x.modele.pieces) {
      p.mat = 'pierre';
      p.c = MATIERES_STUDIO.pierre.c;
    }
  });
  SM.sel = [];
  SM.ops.clear();
  majModeleStudio();
  cadrerModeleStudio();
  direStudio('Les blocs de la maquette sont là : donne-leur une matière, une couleur, des détails.');
}
