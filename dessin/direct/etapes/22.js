// Rabbit head (studio.rabbit-head) : une création du Studio de l’Atelier (carte SQRVK3), la maquette en blocs gris faite par le Claude du dessinateur (07/12).
// La tête suit son dessin de face ; le corps, la cape, la couronne et le sceptre sont improvisés (sa demande). La création est rangée sur la ligne « .studio ».
// À quoi ça sert : Une statue du village : le Lapin roi, debout sur son socle, avec sa cape, sa couronne et son sceptre d’or.
{
  MODELS['studio.rabbit-head'] = ctx => {
    const b = K.make(11),
      D = Math.PI / 180;
    // Socle
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.2, 0], s: [4.2, 0.4, 4.2], c: 0x9aa1ad, jit: 0.1 });
    // Socle haut
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.65, 0], s: [3.4, 0.5, 3.4], c: 0x9aa1ad, jit: 0.1 });
    // Pied (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [0.45, 1.08, 0.4], s: [0.55, 0.38, 1.05], c: 0x9aa1ad, jit: 0.1 });
    b.add(K.sph(0.5, 12, 8), { p: [-0.45, 1.08, 0.4], s: [-0.55, 0.38, 1.05], c: 0x9aa1ad, jit: 0.1 });
    // Cuisse (et sa jumelle, de l’autre côté)
    b.add(K.sph(0.5, 12, 8), { p: [0.55, 1.5, 0], s: [0.8, 0.95, 1], c: 0x9aa1ad, jit: 0.1 });
    b.add(K.sph(0.5, 12, 8), { p: [-0.55, 1.5, 0], s: [-0.8, 0.95, 1], c: 0x9aa1ad, jit: 0.1 });
    // Ventre
    b.add(K.sph(0.5, 12, 8), { p: [0, 2.15, 0], s: [1.9, 2.1, 1.6], c: 0x9aa1ad, jit: 0.1 });
    // Queue
    b.add(K.sph(0.5, 12, 8), { p: [0, 1.55, -0.95], s: [0.45, 0.45, 0.45], c: 0x9aa1ad, jit: 0.1 });
    // Bras du sceptre
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.075, 2.485, 0.175], r: [154.38 * D, 0, -38.76 * D], s: [0.32, 1.038, 0.32], c: 0x9aa1ad, jit: 0.1 });
    // Main du sceptre
    b.add(K.sph(0.5, 12, 8), { p: [1.4, 2.1, 0.35], s: [0.32, 0.32, 0.32], c: 0x9aa1ad, jit: 0.1 });
    // Bras sur le ventre
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [-0.585, 2.565, 0.36], r: [128.37 * D, 0, -19.77 * D], s: [0.32, 0.976, 0.32], c: 0x9aa1ad, jit: 0.1 });
    // Main sur le ventre
    b.add(K.sph(0.5, 12, 8), { p: [-0.4, 2.25, 0.78], s: [0.32, 0.3, 0.28], c: 0x9aa1ad, jit: 0.1 });
    return b;
  };
  MODELS['studio.rabbit-head'].nom = 'Lapin roi (maquette)';
  MODELS['studio.rabbit-head'].origine = { de: 'app', dessin: 'divers/studio-SQRVK3-concept-face.png' };
  MODELS['studio.rabbit-head'].categorie = 'Studio';
  MODELS['studio.rabbit-head'].studio = {"id":"SQRVK3","nom":"Rabbit head","etape":3,"qui":"toi","sert":"Une statue du village : le Lapin roi, debout sur son socle, avec sa cape, sa couronne et son sceptre d’or.","taille":6,"element":"","budget":0,"jeu":"lobby","notes":{},"modif":1796669296836,"modele":{"v":1,"pieces":[{"id":"m1","nom":"Socle","f":"cylindre","p":[0,0.2,0],"r":[0,0,0],"s":[4.2,0.4,4.2],"c":"#9aa1ad","mat":"pierre","niv":1},{"id":"m2","nom":"Socle haut","f":"cylindre","p":[0,0.65,0],"r":[0,0,0],"s":[3.4,0.5,3.4],"c":"#9aa1ad","mat":"pierre","niv":1},{"id":"m3","nom":"Pied","f":"boule","p":[0.45,1.08,0.4],"r":[0,0,0],"s":[0.55,0.38,1.05],"c":"#9aa1ad","mat":"pierre","niv":1,"sym":1},{"id":"m4","nom":"Cuisse","f":"boule","p":[0.55,1.5,0.0],"r":[0,0,0],"s":[0.8,0.95,1.0],"c":"#9aa1ad","mat":"pierre","niv":1,"sym":1},{"id":"m5","nom":"Ventre","f":"boule","p":[0,2.15,0],"r":[0,0,0],"s":[1.9,2.1,1.6],"c":"#9aa1ad","mat":"pierre","niv":1},{"id":"m6","nom":"Queue","f":"boule","p":[0,1.55,-0.95],"r":[0,0,0],"s":[0.45,0.45,0.45],"c":"#9aa1ad","mat":"pierre","niv":1},{"id":"m7","nom":"Bras du sceptre","f":"cylindre","p":[1.075,2.485,0.175],"r":[154.38,0,-38.76],"s":[0.32,1.038,0.32],"c":"#9aa1ad","mat":"pierre","niv":1},{"id":"m8","nom":"Main du sceptre","f":"boule","p":[1.4,2.1,0.35],"r":[0,0,0],"s":[0.32,0.32,0.32],"c":"#9aa1ad","mat":"pierre","niv":1},{"id":"m9","nom":"Bras sur le ventre","f":"cylindre","p":[-0.585,2.565,0.36],"r":[128.37,0,-19.77],"s":[0.32,0.976,0.32],"c":"#9aa1ad","mat":"pierre","niv":1},{"id":"m10","nom":"Main sur le ventre","f":"boule","p":[-0.4,2.25,0.78],"r":[0,0,0],"s":[0.32,0.3,0.28],"c":"#9aa1ad","mat":"pierre","niv":1}],"groupes":[]},"maquette":{"v":1,"pieces":[{"id":"m1","nom":"Socle","f":"cylindre","p":[0,0.2,0],"r":[0,0,0],"s":[4.2,0.4,4.2],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m2","nom":"Socle haut","f":"cylindre","p":[0,0.65,0],"r":[0,0,0],"s":[3.4,0.5,3.4],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m3","nom":"Pied","f":"boule","p":[0.45,1.08,0.4],"r":[0,0,0],"s":[0.55,0.38,1.05],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m4","nom":"Cuisse","f":"boule","p":[0.55,1.5,0.0],"r":[0,0,0],"s":[0.8,0.95,1.0],"c":"#cccccc","mat":"pierre","niv":1,"sym":1},{"id":"m5","nom":"Ventre","f":"boule","p":[0,2.15,0],"r":[0,0,0],"s":[1.9,2.1,1.6],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m6","nom":"Queue","f":"boule","p":[0,1.55,-0.95],"r":[0,0,0],"s":[0.45,0.45,0.45],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m7","nom":"Bras du sceptre","f":"cylindre","p":[1.075,2.485,0.175],"r":[154.38,0,-38.76],"s":[0.32,1.038,0.32],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m8","nom":"Main du sceptre","f":"boule","p":[1.4,2.1,0.35],"r":[0,0,0],"s":[0.32,0.32,0.32],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m9","nom":"Bras sur le ventre","f":"cylindre","p":[-0.585,2.565,0.36],"r":[128.37,0,-19.77],"s":[0.32,0.976,0.32],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m10","nom":"Main sur le ventre","f":"boule","p":[-0.4,2.25,0.78],"r":[0,0,0],"s":[0.32,0.3,0.28],"c":"#cccccc","mat":"pierre","niv":1}],"groupes":[]}};
}
