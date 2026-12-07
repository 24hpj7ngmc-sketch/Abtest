// Moulin à vent (studio.moulin-a-vent) : une création du Studio de l’Atelier (carte STMOUL), écrite par le Studio (dessin/LISEZMOI.md § 13).
// Pour la changer : rouvre-la dans le Studio (la création est rangée sur la ligne « .studio »), ou change ce code et enlève cette ligne.
// À quoi ça sert : Le moulin du village : ses ailes tournent avec le vent. C’est l’exemple du Studio : la même création, suivie de la commande jusqu’au jeu.
{
  // les formes du Studio que le kit n’a pas : un profil (x, y) debout, extrudé de 1 m en profondeur
  const SF = (() => {
    const profil = pts => {
      const v = K.prism(pts.map(q => [q[0], -q[1]]), 1, { y0: -0.5 }).v.slice();
      for (let i = 0; i < v.length; i += 3) [v[i + 1], v[i + 2]] = [-v[i + 2], v[i + 1]];
      return { v, n: null };
    };
    const arc = [];
    for (let i = 0; i <= 8; i++) arc.push([0.3 * Math.cos((i / 8) * Math.PI), 0.1 + 0.3 * Math.sin((i / 8) * Math.PI)]);
    return {
      arche: () => profil([[-0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0.5, -0.5], [0.3, -0.5], ...arc, [-0.3, -0.5]]),
      escalier: () => profil([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [0.25, 0.5], [0.25, 0.25], [0, 0.25], [0, 0], [-0.25, 0], [-0.25, -0.25], [-0.5, -0.25]])
    };
  })();
  MODELS['studio.moulin-a-vent'] = ctx => {
    const b = K.make(11),
      a1 = K.make(12), // Ailes : tourne
      P = ctx.P || K.EL[ctx.el] || K.EL.vent,
      D = Math.PI / 180;
    // Socle
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.25, 0], s: [3.6, 0.5, 3.6], c: 0x8b93a1, jit: 0.1 });
    // Corps
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 2.5, 0], s: [2.4, 4, 2.4], c: 0xece6da, ch: 's', jit: 0.03 });
    // Porte
    b.add(SF.arche(), { p: [0, 1.25, 1.15], s: [1, 1.5, 0.3], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    // Fenêtre
    if (!ctx.loin) b.add(K.box(1, 1, 1), { p: [0, 3.3, 1.16], s: [0.5, 0.6, 0.12], c: 0x2b2d33, ch: 's', jit: 0.02 });
    // Toit
    b.add(K.cyl(0, 0.5, 1, 16), { p: [0, 5.3, 0], s: [3, 1.6, 3], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    // Axe
    if (!ctx.loin) b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 4.3, 1.35], r: [90 * D, 0, 0], s: [0.22, 0.22, 0.6], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    // Moyeu
    if (!ctx.loin) a1.add(K.sph(0.5, 12, 8), { p: [0, 4.3, 1.7], s: [0.45, 0.45, 0.45], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Aile du haut
    a1.add(K.box(1, 1, 1), { p: [0, 5.65, 1.7], s: [0.5, 2.3, 0.06], c: P.light, jit: 0, flat: false });
    // Aile du bas
    a1.add(K.box(1, 1, 1), { p: [0, 2.95, 1.7], s: [0.5, 2.3, 0.06], c: P.light, jit: 0, flat: false });
    // Aile de côté (et sa jumelle, de l’autre côté)
    a1.add(K.box(1, 1, 1), { p: [1.35, 4.3, 1.7], s: [2.3, 0.5, 0.06], c: P.light, jit: 0, flat: false });
    a1.add(K.box(1, 1, 1), { p: [-1.35, 4.3, 1.7], s: [-2.3, 0.5, 0.06], c: P.light, jit: 0, flat: false });
    return { parts: [
      { name: 'body', b },
      { name: 'ailes', b: a1, pivot: [0, 4.3, 1.7], anim: [{ k: 'rot', axis: 'z', spin: true, sp: 0.7854 }] }
    ],
    // les collisions : des cercles [x, z, rayon] au sol qui arrêtent le joueur ; rad : le rayon d’emprise
    col: [[0, 0, 1.8]],
    rad: 3.1 };
  };
  MODELS['studio.moulin-a-vent'].nom = 'Moulin à vent';
  MODELS['studio.moulin-a-vent'].origine = { de: 'app' };
  MODELS['studio.moulin-a-vent'].categorie = 'Studio';
  MODELS['studio.moulin-a-vent'].studio = {"id":"STMOUL","nom":"Moulin à vent","etape":5,"qui":"toi","sert":"Le moulin du village : ses ailes tournent avec le vent. C’est l’exemple du Studio : la même création, suivie de la commande jusqu’au jeu.","taille":7,"element":"vent","budget":3000,"jeu":"lobby","notes":{"commande":"1. La commande : à quoi il sert, sa taille (≈ 7 m), son élément (vent), son budget (3 000 triangles). La fiche est complète.","concept":"2. Le concept : trois croquis sur la feuille guide (face, profil, dos). Ici ils sont tracés d’après le modèle ; touche une feuille pour dessiner par-dessus dans Planche.","maquette":"3. La maquette : cinq blocs gris pour régler les proportions (socle, corps, toit, deux ailes en croix), à côté du joueur de 1,80 m.","modele":"4. Le modèle : dix pièces, leurs matières et leurs couleurs (pierre, marbre, bois, or, toile). Les ailes et le moyeu sont groupés (« Ailes »).","animation":"5. L’animation : le groupe « Ailes » tourne autour du moyeu (le point jaune), un tour en 8 s.","jeu":"6. Au jeu : les six vérifications sont bonnes ; les cercles verts arrêtent le joueur ; « Envoyer au jeu » prépare le fichier et le message."},"modif":1796630400000,"modele":{"v":1,"pieces":[{"id":"p1","nom":"Socle","f":"cylindre","p":[0,0.25,0],"r":[0,0,0],"s":[3.6,0.5,3.6],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"p2","nom":"Corps","f":"cylindre","p":[0,2.5,0],"r":[0,0,0],"s":[2.4,4,2.4],"c":"#ece6da","mat":"marbre","niv":1},{"id":"p3","nom":"Porte","f":"arche","p":[0,1.25,1.15],"r":[0,0,0],"s":[1,1.5,0.3],"c":"#8f6236","mat":"bois","niv":1},{"id":"p4","nom":"Fenêtre","f":"cube","p":[0,3.3,1.16],"r":[0,0,0],"s":[0.5,0.6,0.12],"c":"#2b2d33","mat":"metal","niv":1},{"id":"p5","nom":"Toit","f":"cone","p":[0,5.3,0],"r":[0,0,0],"s":[3,1.6,3],"c":"#8f6236","mat":"bois","niv":1},{"id":"p6","nom":"Axe","f":"cylindre","p":[0,4.3,1.35],"r":[90,0,0],"s":[0.22,0.22,0.6],"c":"#8f6236","mat":"bois","niv":1},{"id":"p7","nom":"Moyeu","f":"boule","p":[0,4.3,1.7],"r":[0,0,0],"s":[0.45,0.45,0.45],"c":"#e0b34a","mat":"or","niv":1,"g":"gA"},{"id":"p8","nom":"Aile du haut","f":"cube","p":[0,5.65,1.7],"r":[0,0,0],"s":[0.5,2.3,0.06],"c":"el:light","mat":"tissu","niv":1,"g":"gA"},{"id":"p9","nom":"Aile du bas","f":"cube","p":[0,2.95,1.7],"r":[0,0,0],"s":[0.5,2.3,0.06],"c":"el:light","mat":"tissu","niv":1,"g":"gA"},{"id":"p10","nom":"Aile de côté","f":"cube","p":[1.35,4.3,1.7],"r":[0,0,0],"s":[2.3,0.5,0.06],"c":"el:light","mat":"tissu","niv":1,"sym":1,"g":"gA"}],"groupes":[{"id":"gA","nom":"Ailes","op":""}],"parties":[{"id":"a1","cible":"g:gA","pivot":[0,4.3,1.7],"mouv":[{"id":"v1","t":"tourne","axe":"z","amp":0,"per":8,"ph":0,"sens":1}]}]},"maquette":{"v":1,"pieces":[{"id":"m1","nom":"Socle","f":"cylindre","p":[0,0.25,0],"r":[0,0,0],"s":[3.6,0.5,3.6],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m2","nom":"Corps","f":"cylindre","p":[0,2.5,0],"r":[0,0,0],"s":[2.4,4,2.4],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m3","nom":"Toit","f":"cone","p":[0,5.3,0],"r":[0,0,0],"s":[3,1.6,3],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m4","nom":"Ailes debout","f":"cube","p":[0,4.3,1.7],"r":[0,0,0],"s":[0.5,5,0.1],"c":"#cccccc","mat":"pierre","niv":1},{"id":"m5","nom":"Ailes couchées","f":"cube","p":[0,4.3,1.7],"r":[0,0,0],"s":[5,0.5,0.1],"c":"#cccccc","mat":"pierre","niv":1}],"groupes":[]},"exemple":true};
}
