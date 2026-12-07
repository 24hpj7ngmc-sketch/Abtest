// Rabbit head (studio.rabbit-head) : une création du Studio de l’Atelier (carte SQRVK3), la maquette en blocs gris puis le modèle en couleurs, faits par le Claude du dessinateur (07/12).
// La tête suit son dessin de face ; le corps, la cape, la couronne et le sceptre sont improvisés (sa demande). La création est rangée sur la ligne « .studio ».
// À quoi ça sert : Une statue du village : le Lapin roi, debout sur son socle, avec sa cape, sa couronne et son sceptre d’or.
{
  MODELS['studio.rabbit-head'] = ctx => {
    const b = K.make(11),
      D = Math.PI / 180;
    // Socle
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.2, 0], s: [4.2, 0.4, 4.2], c: 0x8b93a1, jit: 0.1 });
    // Socle haut
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.65, 0], s: [3.4, 0.5, 3.4], c: 0xece6da, ch: 's', jit: 0.03 });
    // Pied (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [0.45, 1.08, 0.4], s: [0.55, 0.38, 1.05], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    b.add(K.sph(0.5, 12, 8), { p: [-0.45, 1.08, 0.4], s: [-0.55, 0.38, 1.05], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Cuisse (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [0.55, 1.5, 0], s: [0.8, 0.95, 1], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    b.add(K.sph(0.5, 12, 8), { p: [-0.55, 1.5, 0], s: [-0.8, 0.95, 1], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Ventre
    b.add(K.sph(0.5, 12, 8), { p: [0, 2.15, 0], s: [1.9, 2.1, 1.6], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Bras du sceptre
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.075, 2.485, 0.175], r: [154.38 * D, 0, -38.76 * D], s: [0.32, 1.038, 0.32], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Main du sceptre
    b.add(K.sph(0.5, 12, 8), { p: [1.4, 2.1, 0.35], s: [0.32, 0.32, 0.32], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Bras sur le ventre
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [-0.585, 2.565, 0.36], r: [128.37 * D, 0, -19.77 * D], s: [0.32, 0.976, 0.32], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Main sur le ventre
    b.add(K.sph(0.5, 12, 8), { p: [-0.4, 2.25, 0.78], s: [0.32, 0.3, 0.28], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Cou
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 3.35, -0.05], s: [0.95, 0.8, 0.95], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Arrière de la tête
    b.add(K.sph(0.5, 12, 8), { p: [0, 4.15, -0.3], s: [2, 1.55, 1.25], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Crâne
    b.add(K.sph(0.5, 12, 8), { p: [0, 4.45, 0], s: [1.25, 1.6, 1.3], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Joue (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [0.9, 4.05, 0.15], s: [1.35, 1.2, 1.1], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    b.add(K.sph(0.5, 12, 8), { p: [-0.9, 4.05, 0.15], s: [-1.35, 1.2, 1.1], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Museau
    b.add(K.sph(0.5, 12, 8), { p: [0, 3.55, 0.42], s: [0.7, 0.9, 0.65], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Nez
    b.add(K.sph(0.5, 12, 8), { p: [0, 4, 0.66], s: [0.26, 0.18, 0.16], c: 0xf08aa6, jit: 0, flat: false });
    // Œil (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [0.3, 4.45, 0.5], s: [0.28, 0.66, 0.16], c: 0xfbfbf7, ch: 's', jit: 0.03 });
    b.add(K.sph(0.5, 12, 8), { p: [-0.3, 4.45, 0.5], s: [-0.28, 0.66, 0.16], c: 0xfbfbf7, ch: 's', jit: 0.03 });
    // Pupille (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [0.28, 4.33, 0.57], s: [0.12, 0.36, 0.08], c: 0x22232a, ch: 's', jit: 0.02 });
    b.add(K.sph(0.5, 12, 8), { p: [-0.28, 4.33, 0.57], s: [-0.12, 0.36, 0.08], c: 0x22232a, ch: 's', jit: 0.02 });
    // Oreille (montée) (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [0.685, 5.315, 0], r: [0, 0, -35.98 * D], s: [0.46, 0.902, 0.2], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    b.add(K.sph(0.5, 12, 8), { p: [-0.685, 5.315, 0], r: [0, 0, 35.98 * D], s: [-0.46, 0.902, 0.2], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Oreille (pointe) (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [1.26, 5.43, 0], r: [0, 0, 62.4 * D], s: [0.42, 0.993, 0.18], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    b.add(K.sph(0.5, 12, 8), { p: [-1.26, 5.43, 0], r: [0, 0, -62.4 * D], s: [-0.42, 0.993, 0.18], c: 0xf4ecdc, ch: 's', jit: 0.03 });
    // Oreille (intérieur) (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [0.7, 5.32, 0.07], r: [0, 0, -36.87 * D], s: [0.26, 0.8, 0.12], c: 0xf5a9bf, jit: 0, flat: false });
    b.add(K.sph(0.5, 12, 8), { p: [-0.7, 5.32, 0.07], r: [0, 0, 36.87 * D], s: [-0.26, 0.8, 0.12], c: 0xf5a9bf, jit: 0, flat: false });
    // Oreille (intérieur, pointe) (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [1.23, 5.41, 0.06], r: [0, 0, 62.82 * D], s: [0.24, 0.832, 0.12], c: 0xf5a9bf, jit: 0, flat: false });
    b.add(K.sph(0.5, 12, 8), { p: [-1.23, 5.41, 0.06], r: [0, 0, -62.82 * D], s: [-0.24, 0.832, 0.12], c: 0xf5a9bf, jit: 0, flat: false });
    // Moustache 1 (et sa jumelle, de l’autre côté)
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.111, 4.228, 0.64], r: [-3.49 * D, 0, -67.96 * D], s: [0.05, 1.75, 0.05], c: 0x3a3b42, ch: 's', jit: 0.02 });
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [-1.111, 4.228, 0.64], r: [-3.49 * D, 0, 67.96 * D], s: [-0.05, 1.75, 0.05], c: 0x3a3b42, ch: 's', jit: 0.02 });
    // Moustache 2 (et sa jumelle, de l’autre côté)
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.174, 3.851, 0.64], r: [-33.22 * D, 0, -87.61 * D], s: [0.05, 1.75, 0.05], c: 0x3a3b42, ch: 's', jit: 0.02 });
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [-1.174, 3.851, 0.64], r: [-33.22 * D, 0, 87.61 * D], s: [-0.05, 1.75, 0.05], c: 0x3a3b42, ch: 's', jit: 0.02 });
    // Moustache 3 (et sa jumelle, de l’autre côté)
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.122, 3.441, 0.64], r: [-176.18 * D, 0, -69.96 * D], s: [0.05, 1.75, 0.05], c: 0x3a3b42, ch: 's', jit: 0.02 });
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [-1.122, 3.441, 0.64], r: [-176.18 * D, 0, 69.96 * D], s: [-0.05, 1.75, 0.05], c: 0x3a3b42, ch: 's', jit: 0.02 });
    // Nœud papillon (et sa jumelle, de l’autre côté)
    b.add(K.cyl(0, 0.5, 1, 16), { p: [0.2, 3.12, 0.78], r: [0, 0, 90 * D], s: [0.3, 0.36, 0.14], c: 0xd9503f, jit: 0, flat: false });
    b.add(K.cyl(0, 0.5, 1, 16), { p: [-0.2, 3.12, 0.78], r: [0, 0, -90 * D], s: [-0.3, 0.36, 0.14], c: 0xd9503f, jit: 0, flat: false });
    // Nœud (milieu)
    b.add(K.sph(0.5, 12, 8), { p: [0, 3.12, 0.8], s: [0.16, 0.16, 0.12], c: 0xb93a2c, jit: 0, flat: false });
    // Cape (dos)
    b.add(K.box(1, 1, 1), { p: [0, 2.12, -0.88], r: [8 * D, 0, 0], s: [1.85, 2.45, 0.12], c: 0xb3263a, jit: 0, flat: false });
    // Cape (côté) (et sa jumelle, de l’autre côté)
    b.add(K.box(1, 1, 1), { p: [1.03, 2.12, -0.52], r: [8 * D, -68 * D, 0], s: [0.78, 2.45, 0.12], c: 0xb3263a, jit: 0, flat: false });
    b.add(K.box(1, 1, 1), { p: [-1.03, 2.12, -0.52], r: [8 * D, 68 * D, 0], s: [-0.78, 2.45, 0.12], c: 0xb3263a, jit: 0, flat: false });
    // Col d’hermine
    b.add(K.torus(0.35, 0.15, 8, 16), { p: [0, 3.15, -0.05], r: [90 * D, 0, 0], s: [1.6, 1.6, 0.6], c: 0xfbfbf7, jit: 0, flat: false });
    // Couronne
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 5.32, 0], s: [0.85, 0.32, 0.85], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Couronne : pointe avant
    b.add(K.cyl(0, 0.5, 1, 16), { p: [0, 5.66, 0.36], s: [0.2, 0.36, 0.2], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Couronne : pointe arrière
    b.add(K.cyl(0, 0.5, 1, 16), { p: [0, 5.66, -0.36], s: [0.2, 0.36, 0.2], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Couronne : pointe de côté (et sa jumelle, de l’autre côté)
    b.add(K.cyl(0, 0.5, 1, 16), { p: [0.36, 5.66, 0], s: [0.2, 0.36, 0.2], c: 0xe0b34a, ch: 's', jit: 0.05 });
    b.add(K.cyl(0, 0.5, 1, 16), { p: [-0.36, 5.66, 0], s: [-0.2, 0.36, 0.2], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Sceptre
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.4, 2.5, 0.35], s: [0.11, 3.2, 0.11], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Sceptre : boule
    b.add(K.sph(0.5, 12, 8), { p: [1.4, 4.2, 0.35], s: [0.36, 0.36, 0.36], c: 0xe04a7a, ch: 's', jit: 0.05 });
    // Sceptre : pointe
    b.add(K.cyl(0, 0.5, 1, 16), { p: [1.4, 4.52, 0.35], s: [0.18, 0.32, 0.18], c: 0xe0b34a, ch: 's', jit: 0.05 });
    return b;
  };
  MODELS['studio.rabbit-head'].nom = 'Lapin roi';
  MODELS['studio.rabbit-head'].origine = { de: 'app', dessin: 'divers/studio-SQRVK3-concept-face.png' };
  MODELS['studio.rabbit-head'].categorie = 'Studio';
  MODELS['studio.rabbit-head'].studio = {"id":"SQRVK3","nom":"Rabbit head","etape":4,"qui":"toi","sert":"Une statue du village : le Lapin roi, debout sur son socle, avec sa cape, sa couronne et son sceptre d’or.","taille":6,"element":"","budget":0,"jeu":"lobby","notes":{},"modif":1796669296836,"modele":{"v":1,"pieces":[{"id":"m1","nom":"Socle","f":"cylindre","p":[0,0.2,0],"r":[0,0,0],"s":[4.2,0.4,4.2],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"m2","nom":"Socle haut","f":"cylindre","p":[0,0.65,0],"r":[0,0,0],"s":[3.4,0.5,3.4],"c":"#ece6da","mat":"marbre","niv":1},{"id":"m3","nom":"Pied","f":"boule","p":[0.45,1.08,0.4],"r":[0,0,0],"s":[0.55,0.38,1.05],"c":"#f4ecdc","mat":"marbre","niv":1,"sym":1},{"id":"m4","nom":"Cuisse","f":"boule","p":[0.55,1.5,0.0],"r":[0,0,0],"s":[0.8,0.95,1.0],"c":"#f4ecdc","mat":"marbre","niv":1,"sym":1},{"id":"m5","nom":"Ventre","f":"boule","p":[0,2.15,0],"r":[0,0,0],"s":[1.9,2.1,1.6],"c":"#f4ecdc","mat":"marbre","niv":1},{"id":"m6","nom":"Bras du sceptre","f":"cylindre","p":[1.075,2.485,0.175],"r":[154.38,0,-38.76],"s":[0.32,1.038,0.32],"c":"#f4ecdc","mat":"marbre","niv":1},{"id":"m7","nom":"Main du sceptre","f":"boule","p":[1.4,2.1,0.35],"r":[0,0,0],"s":[0.32,0.32,0.32],"c":"#f4ecdc","mat":"marbre","niv":1},{"id":"m8","nom":"Bras sur le ventre","f":"cylindre","p":[-0.585,2.565,0.36],"r":[128.37,0,-19.77],"s":[0.32,0.976,0.32],"c":"#f4ecdc","mat":"marbre","niv":1},{"id":"m9","nom":"Main sur le ventre","f":"boule","p":[-0.4,2.25,0.78],"r":[0,0,0],"s":[0.32,0.3,0.28],"c":"#f4ecdc","mat":"marbre","niv":1},{"id":"m10","nom":"Cou","f":"cylindre","p":[0,3.35,-0.05],"r":[0,0,0],"s":[0.95,0.8,0.95],"c":"#f4ecdc","mat":"marbre","niv":1},{"id":"m11","nom":"Arrière de la tête","f":"boule","p":[0,4.15,-0.3],"r":[0,0,0],"s":[2.0,1.55,1.25],"c":"#f4ecdc","mat":"marbre","niv":1},{"id":"m12","nom":"Crâne","f":"boule","p":[0,4.45,0],"r":[0,0,0],"s":[1.25,1.6,1.3],"c":"#f4ecdc","mat":"marbre","niv":1},{"id":"m13","nom":"Joue","f":"boule","p":[0.9,4.05,0.15],"r":[0,0,0],"s":[1.35,1.2,1.1],"c":"#f4ecdc","mat":"marbre","niv":1,"sym":1},{"id":"m14","nom":"Museau","f":"boule","p":[0,3.55,0.42],"r":[0,0,0],"s":[0.7,0.9,0.65],"c":"#f4ecdc","mat":"marbre","niv":1},{"id":"m15","nom":"Nez","f":"boule","p":[0,4.0,0.66],"r":[0,0,0],"s":[0.26,0.18,0.16],"c":"#f08aa6","mat":"tissu","niv":1},{"id":"m16","nom":"Œil","f":"boule","p":[0.3,4.45,0.5],"r":[0,0,0],"s":[0.28,0.66,0.16],"c":"#fbfbf7","mat":"marbre","niv":1,"sym":1},{"id":"m17","nom":"Pupille","f":"boule","p":[0.28,4.33,0.57],"r":[0,0,0],"s":[0.12,0.36,0.08],"c":"#22232a","mat":"metal","niv":1,"sym":1},{"id":"m18","nom":"Oreille (montée)","f":"boule","p":[0.685,5.315,0.0],"r":[0.0,0,-35.98],"s":[0.46,0.902,0.2],"c":"#f4ecdc","mat":"marbre","niv":1,"sym":1},{"id":"m19","nom":"Oreille (pointe)","f":"boule","p":[1.26,5.43,0.0],"r":[0.0,0,62.4],"s":[0.42,0.993,0.18],"c":"#f4ecdc","mat":"marbre","niv":1,"sym":1},{"id":"m20","nom":"Oreille (intérieur)","f":"boule","p":[0.7,5.32,0.07],"r":[0.0,0,-36.87],"s":[0.26,0.8,0.12],"c":"#f5a9bf","mat":"tissu","niv":1,"sym":1},{"id":"m21","nom":"Oreille (intérieur, pointe)","f":"boule","p":[1.23,5.41,0.06],"r":[0.0,0,62.82],"s":[0.24,0.832,0.12],"c":"#f5a9bf","mat":"tissu","niv":1,"sym":1},{"id":"m22","nom":"Moustache 1","f":"cylindre","p":[1.111,4.228,0.64],"r":[-3.49,0,-67.96],"s":[0.05,1.75,0.05],"c":"#3a3b42","mat":"metal","niv":1,"sym":1},{"id":"m23","nom":"Moustache 2","f":"cylindre","p":[1.174,3.851,0.64],"r":[-33.22,0,-87.61],"s":[0.05,1.75,0.05],"c":"#3a3b42","mat":"metal","niv":1,"sym":1},{"id":"m24","nom":"Moustache 3","f":"cylindre","p":[1.122,3.441,0.64],"r":[-176.18,0,-69.96],"s":[0.05,1.75,0.05],"c":"#3a3b42","mat":"metal","niv":1,"sym":1},{"id":"m25","nom":"Nœud papillon","f":"cone","p":[0.2,3.12,0.78],"r":[0,0,90],"s":[0.3,0.36,0.14],"c":"#d9503f","mat":"tissu","niv":1,"sym":1},{"id":"m26","nom":"Nœud (milieu)","f":"boule","p":[0,3.12,0.8],"r":[0,0,0],"s":[0.16,0.16,0.12],"c":"#b93a2c","mat":"tissu","niv":1},{"id":"m27","nom":"Cape (dos)","f":"cube","p":[0,2.12,-0.88],"r":[8,0,0],"s":[1.85,2.45,0.12],"c":"#b3263a","mat":"tissu","niv":1},{"id":"m28","nom":"Cape (côté)","f":"cube","p":[1.03,2.12,-0.52],"r":[8,-68,0],"s":[0.78,2.45,0.12],"c":"#b3263a","mat":"tissu","niv":1,"sym":1},{"id":"m29","nom":"Col d’hermine","f":"anneau","p":[0,3.15,-0.05],"r":[90,0,0],"s":[1.6,1.6,0.6],"c":"#fbfbf7","mat":"tissu","niv":1},{"id":"m30","nom":"Couronne","f":"cylindre","p":[0,5.32,0],"r":[0,0,0],"s":[0.85,0.32,0.85],"c":"#e0b34a","mat":"or","niv":1},{"id":"m31","nom":"Couronne : pointe avant","f":"cone","p":[0,5.66,0.36],"r":[0,0,0],"s":[0.2,0.36,0.2],"c":"#e0b34a","mat":"or","niv":1},{"id":"m32","nom":"Couronne : pointe arrière","f":"cone","p":[0,5.66,-0.36],"r":[0,0,0],"s":[0.2,0.36,0.2],"c":"#e0b34a","mat":"or","niv":1},{"id":"m33","nom":"Couronne : pointe de côté","f":"cone","p":[0.36,5.66,0],"r":[0,0,0],"s":[0.2,0.36,0.2],"c":"#e0b34a","mat":"or","niv":1,"sym":1},{"id":"m34","nom":"Sceptre","f":"cylindre","p":[1.4,2.5,0.35],"r":[0,0,0],"s":[0.11,3.2,0.11],"c":"#e0b34a","mat":"or","niv":1},{"id":"m35","nom":"Sceptre : boule","f":"boule","p":[1.4,4.2,0.35],"r":[0,0,0],"s":[0.36,0.36,0.36],"c":"#e04a7a","mat":"or","niv":1},{"id":"m36","nom":"Sceptre : pointe","f":"cone","p":[1.4,4.52,0.35],"r":[0,0,0],"s":[0.18,0.32,0.18],"c":"#e0b34a","mat":"or","niv":1}],"groupes":[]},"maquette":{"v":1,"pieces":[{"id":"m1","nom":"Socle","f":"cylindre","p":[0,0.2,0],"r":[0,0,0],"s":[4.2,0.4,4.2],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m2","nom":"Socle haut","f":"cylindre","p":[0,0.65,0],"r":[0,0,0],"s":[3.4,0.5,3.4],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m3","nom":"Pied","f":"boule","p":[0.45,1.08,0.4],"r":[0,0,0],"s":[0.55,0.38,1.05],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m4","nom":"Cuisse","f":"boule","p":[0.55,1.5,0.0],"r":[0,0,0],"s":[0.8,0.95,1.0],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m5","nom":"Ventre","f":"boule","p":[0,2.15,0],"r":[0,0,0],"s":[1.9,2.1,1.6],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m6","nom":"Bras du sceptre","f":"cylindre","p":[1.075,2.485,0.175],"r":[154.38,0,-38.76],"s":[0.32,1.038,0.32],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m7","nom":"Main du sceptre","f":"boule","p":[1.4,2.1,0.35],"r":[0,0,0],"s":[0.32,0.32,0.32],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m8","nom":"Bras sur le ventre","f":"cylindre","p":[-0.585,2.565,0.36],"r":[128.37,0,-19.77],"s":[0.32,0.976,0.32],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m9","nom":"Main sur le ventre","f":"boule","p":[-0.4,2.25,0.78],"r":[0,0,0],"s":[0.32,0.3,0.28],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m10","nom":"Cou","f":"cylindre","p":[0,3.35,-0.05],"r":[0,0,0],"s":[0.95,0.8,0.95],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m11","nom":"Arrière de la tête","f":"boule","p":[0,4.15,-0.3],"r":[0,0,0],"s":[2.0,1.55,1.25],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m12","nom":"Crâne","f":"boule","p":[0,4.45,0],"r":[0,0,0],"s":[1.25,1.6,1.3],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m13","nom":"Joue","f":"boule","p":[0.9,4.05,0.15],"r":[0,0,0],"s":[1.35,1.2,1.1],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m14","nom":"Museau","f":"boule","p":[0,3.55,0.42],"r":[0,0,0],"s":[0.7,0.9,0.65],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m15","nom":"Nez","f":"boule","p":[0,4.0,0.66],"r":[0,0,0],"s":[0.26,0.18,0.16],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m16","nom":"Œil","f":"boule","p":[0.3,4.45,0.5],"r":[0,0,0],"s":[0.28,0.66,0.16],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m17","nom":"Pupille","f":"boule","p":[0.28,4.33,0.57],"r":[0,0,0],"s":[0.12,0.36,0.08],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m18","nom":"Oreille (montée)","f":"boule","p":[0.685,5.315,0.0],"r":[0.0,0,-35.98],"s":[0.46,0.902,0.2],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m19","nom":"Oreille (pointe)","f":"boule","p":[1.26,5.43,0.0],"r":[0.0,0,62.4],"s":[0.42,0.993,0.18],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m20","nom":"Oreille (intérieur)","f":"boule","p":[0.7,5.32,0.07],"r":[0.0,0,-36.87],"s":[0.26,0.8,0.12],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m21","nom":"Oreille (intérieur, pointe)","f":"boule","p":[1.23,5.41,0.06],"r":[0.0,0,62.82],"s":[0.24,0.832,0.12],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m22","nom":"Moustache 1","f":"cylindre","p":[1.111,4.228,0.64],"r":[-3.49,0,-67.96],"s":[0.05,1.75,0.05],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m23","nom":"Moustache 2","f":"cylindre","p":[1.174,3.851,0.64],"r":[-33.22,0,-87.61],"s":[0.05,1.75,0.05],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m24","nom":"Moustache 3","f":"cylindre","p":[1.122,3.441,0.64],"r":[-176.18,0,-69.96],"s":[0.05,1.75,0.05],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m25","nom":"Nœud papillon","f":"cone","p":[0.2,3.12,0.78],"r":[0,0,90],"s":[0.3,0.36,0.14],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m26","nom":"Nœud (milieu)","f":"boule","p":[0,3.12,0.8],"r":[0,0,0],"s":[0.16,0.16,0.12],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m27","nom":"Cape (dos)","f":"cube","p":[0,2.12,-0.88],"r":[8,0,0],"s":[1.85,2.45,0.12],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m28","nom":"Cape (côté)","f":"cube","p":[1.03,2.12,-0.52],"r":[8,-68,0],"s":[0.78,2.45,0.12],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m29","nom":"Col d’hermine","f":"anneau","p":[0,3.15,-0.05],"r":[90,0,0],"s":[1.6,1.6,0.6],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m30","nom":"Couronne","f":"cylindre","p":[0,5.32,0],"r":[0,0,0],"s":[0.85,0.32,0.85],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m31","nom":"Couronne : pointe avant","f":"cone","p":[0,5.66,0.36],"r":[0,0,0],"s":[0.2,0.36,0.2],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m32","nom":"Couronne : pointe arrière","f":"cone","p":[0,5.66,-0.36],"r":[0,0,0],"s":[0.2,0.36,0.2],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m33","nom":"Couronne : pointe de côté","f":"cone","p":[0.36,5.66,0],"r":[0,0,0],"s":[0.2,0.36,0.2],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m34","nom":"Sceptre","f":"cylindre","p":[1.4,2.5,0.35],"r":[0,0,0],"s":[0.11,3.2,0.11],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m35","nom":"Sceptre : boule","f":"boule","p":[1.4,4.2,0.35],"r":[0,0,0],"s":[0.36,0.36,0.36],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m36","nom":"Sceptre : pointe","f":"cone","p":[1.4,4.52,0.35],"r":[0,0,0],"s":[0.18,0.32,0.18],"c":"#cccccc","mat":"pierre","niv":1}],"groupes":[]}};
}
