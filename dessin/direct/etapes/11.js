// Tour de guet (studio.tour-de-guet) : une création du Studio de l’Atelier (carte STGUET), écrite par le Studio (dessin/LISEZMOI.md § 13).
// Pour la changer : rouvre-la dans le Studio (la création est rangée sur la ligne « .studio »), ou change ce code et enlève cette ligne.
// À quoi ça sert : Un poste de garde au bord de l’île : on y voit loin, elle grandit avec le niveau.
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
  MODELS['studio.tour-de-guet'] = ctx => {
    const b = K.make(11),
      P = ctx.P || K.EL.neutre,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 6))),
      D = Math.PI / 180;
    // Socle
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.2, 0], s: [4, 0.4, 4], c: 0x8b93a1, jit: 0.1 });
    // Fût
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 1.9, 0], s: [2.2, 3, 2.2], c: 0xece6da, ch: 's', jit: 0.03 });
    // Porte
    b.add(SF.arche(), { p: [0, 1.1, 1.05], s: [1.1, 1.5, 0.35], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    // Marches
    b.add(SF.escalier(), { p: [0, 0.35, 2], r: [0, 180 * D, 0], s: [1.4, 0.7, 1.4], c: 0x8b93a1, jit: 0.1 });
    // Plateforme
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 3.55, 0], s: [3.2, 0.3, 3.2], c: 0x8b93a1, jit: 0.1 });
    // Créneau avant (et sa jumelle, de l’autre côté)
    b.add(K.box(1, 1, 1), { p: [1.1, 3.95, 1.1], s: [0.5, 0.5, 0.5], c: 0xece6da, ch: 's', jit: 0.03 });
    b.add(K.box(1, 1, 1), { p: [-1.1, 3.95, 1.1], s: [-0.5, 0.5, 0.5], c: 0xece6da, ch: 's', jit: 0.03 });
    // Créneau arrière (et sa jumelle, de l’autre côté)
    b.add(K.box(1, 1, 1), { p: [1.1, 3.95, -1.1], s: [0.5, 0.5, 0.5], c: 0xece6da, ch: 's', jit: 0.03 });
    b.add(K.box(1, 1, 1), { p: [-1.1, 3.95, -1.1], s: [-0.5, 0.5, 0.5], c: 0xece6da, ch: 's', jit: 0.03 });
    // Poteau avant (et sa jumelle, de l’autre côté)
    if (L >= 2) b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.1, 4.7, 1.1], s: [0.18, 1.1, 0.18], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    if (L >= 2) b.add(K.cyl(0.5, 0.5, 1, 16), { p: [-1.1, 4.7, 1.1], s: [-0.18, 1.1, 0.18], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    // Poteau arrière (et sa jumelle, de l’autre côté)
    if (L >= 2) b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.1, 4.7, -1.1], s: [0.18, 1.1, 0.18], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    if (L >= 2) b.add(K.cyl(0.5, 0.5, 1, 16), { p: [-1.1, 4.7, -1.1], s: [-0.18, 1.1, 0.18], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    // Toit
    if (L >= 2) b.add(K.cyl(0, 0.5, 1, 16), { p: [0, 5.9, 0], s: [3.6, 1.4, 3.6], c: P.main, jit: 0, flat: false });
    // Pomme d’or
    if (L >= 3) b.add(K.sph(0.5, 12, 8), { p: [0, 6.7, 0], s: [0.35, 0.35, 0.35], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Couronne
    if (L >= 4) b.add(K.torus(0.35, 0.15, 8, 16), { p: [0, 3.2, 0], r: [90 * D, 0, 0], s: [2.5, 2.5, 0.25], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Socle
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.2, 0], s: [4, 0.4, 4], c: 0x8b93a1, jit: 0.1 });
    // Fût
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 1.9, 0], s: [2.2, 3, 2.2], c: 0xece6da, ch: 's', jit: 0.03 });
    // Porte
    b.add(SF.arche(), { p: [0, 1.1, 1.05], s: [1.1, 1.5, 0.35], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    // Marches
    b.add(SF.escalier(), { p: [0, 0.35, 2], r: [0, 180 * D, 0], s: [1.4, 0.7, 1.4], c: 0x8b93a1, jit: 0.1 });
    // Plateforme
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 3.55, 0], s: [3.2, 0.3, 3.2], c: 0x8b93a1, jit: 0.1 });
    // Créneau avant (et sa jumelle, de l’autre côté)
    b.add(K.box(1, 1, 1), { p: [1.1, 3.95, 1.1], s: [0.5, 0.5, 0.5], c: 0xece6da, ch: 's', jit: 0.03 });
    b.add(K.box(1, 1, 1), { p: [-1.1, 3.95, 1.1], s: [-0.5, 0.5, 0.5], c: 0xece6da, ch: 's', jit: 0.03 });
    // Créneau arrière (et sa jumelle, de l’autre côté)
    b.add(K.box(1, 1, 1), { p: [1.1, 3.95, -1.1], s: [0.5, 0.5, 0.5], c: 0xece6da, ch: 's', jit: 0.03 });
    b.add(K.box(1, 1, 1), { p: [-1.1, 3.95, -1.1], s: [-0.5, 0.5, 0.5], c: 0xece6da, ch: 's', jit: 0.03 });
    // Poteau avant (et sa jumelle, de l’autre côté)
    if (L >= 2) b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.1, 4.7, 1.1], s: [0.18, 1.1, 0.18], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    if (L >= 2) b.add(K.cyl(0.5, 0.5, 1, 16), { p: [-1.1, 4.7, 1.1], s: [-0.18, 1.1, 0.18], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    // Poteau arrière (et sa jumelle, de l’autre côté)
    if (L >= 2) b.add(K.cyl(0.5, 0.5, 1, 16), { p: [1.1, 4.7, -1.1], s: [0.18, 1.1, 0.18], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    if (L >= 2) b.add(K.cyl(0.5, 0.5, 1, 16), { p: [-1.1, 4.7, -1.1], s: [-0.18, 1.1, 0.18], c: 0x8f6236, c2: K.hex(K.shade(0x8f6236, 1.14)), jit: 0.07 });
    // Toit
    if (L >= 2) b.add(K.cyl(0, 0.5, 1, 16), { p: [0, 5.9, 0], s: [3.6, 1.4, 3.6], c: P.main, jit: 0, flat: false });
    // Pomme d’or
    if (L >= 3) b.add(K.sph(0.5, 12, 8), { p: [0, 6.7, 0], s: [0.35, 0.35, 0.35], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Couronne
    if (L >= 4) b.add(K.torus(0.35, 0.15, 8, 16), { p: [0, 3.2, 0], r: [90 * D, 0, 0], s: [2.5, 2.5, 0.25], c: 0xe0b34a, ch: 's', jit: 0.05 });
    return b;
  };
  MODELS['studio.tour-de-guet'].nom = 'Tour de guet';
  MODELS['studio.tour-de-guet'].origine = { de: 'app' };
  MODELS['studio.tour-de-guet'].categorie = 'Studio';
  MODELS['studio.tour-de-guet'].studio = {"id":"STGUET","nom":"Tour de guet","etape":3,"qui":"claude","sert":"Un poste de garde au bord de l’île : on y voit loin, elle grandit avec le niveau.","taille":7,"element":"eau","budget":3000,"jeu":"lobby","modif":1796630400000,"modele":{"v":1,"pieces":[{"id":"p1","nom":"Socle","f":"cylindre","p":[0,0.2,0],"r":[0,0,0],"s":[4,0.4,4],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"p2","nom":"Fût","f":"cylindre","p":[0,1.9,0],"r":[0,0,0],"s":[2.2,3,2.2],"c":"#ece6da","mat":"marbre","niv":1},{"id":"p3","nom":"Porte","f":"arche","p":[0,1.1,1.05],"r":[0,0,0],"s":[1.1,1.5,0.35],"c":"#8f6236","mat":"bois","niv":1},{"id":"p4","nom":"Marches","f":"escalier","p":[0,0.35,2],"r":[0,180,0],"s":[1.4,0.7,1.4],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"p5","nom":"Plateforme","f":"cylindre","p":[0,3.55,0],"r":[0,0,0],"s":[3.2,0.3,3.2],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"p6","nom":"Créneau avant","f":"cube","p":[1.1,3.95,1.1],"r":[0,0,0],"s":[0.5,0.5,0.5],"c":"#ece6da","mat":"marbre","niv":1,"sym":1},{"id":"p7","nom":"Créneau arrière","f":"cube","p":[1.1,3.95,-1.1],"r":[0,0,0],"s":[0.5,0.5,0.5],"c":"#ece6da","mat":"marbre","niv":1,"sym":1},{"id":"p8","nom":"Poteau avant","f":"cylindre","p":[1.1,4.7,1.1],"r":[0,0,0],"s":[0.18,1.1,0.18],"c":"#8f6236","mat":"bois","niv":2,"sym":1},{"id":"p9","nom":"Poteau arrière","f":"cylindre","p":[1.1,4.7,-1.1],"r":[0,0,0],"s":[0.18,1.1,0.18],"c":"#8f6236","mat":"bois","niv":2,"sym":1},{"id":"p10","nom":"Toit","f":"cone","p":[0,5.9,0],"r":[0,0,0],"s":[3.6,1.4,3.6],"c":"el:main","mat":"tissu","niv":2},{"id":"p11","nom":"Pomme d’or","f":"boule","p":[0,6.7,0],"r":[0,0,0],"s":[0.35,0.35,0.35],"c":"#e0b34a","mat":"or","niv":3},{"id":"p12","nom":"Couronne","f":"anneau","p":[0,3.2,0],"r":[90,0,0],"s":[2.5,2.5,0.25],"c":"#e0b34a","mat":"or","niv":4},{"id":"p13","nom":"Socle","f":"cylindre","p":[0,0.2,0],"r":[0,0,0],"s":[4,0.4,4],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"p14","nom":"Fût","f":"cylindre","p":[0,1.9,0],"r":[0,0,0],"s":[2.2,3,2.2],"c":"#ece6da","mat":"marbre","niv":1},{"id":"p15","nom":"Porte","f":"arche","p":[0,1.1,1.05],"r":[0,0,0],"s":[1.1,1.5,0.35],"c":"#8f6236","mat":"bois","niv":1},{"id":"p16","nom":"Marches","f":"escalier","p":[0,0.35,2],"r":[0,180,0],"s":[1.4,0.7,1.4],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"p17","nom":"Plateforme","f":"cylindre","p":[0,3.55,0],"r":[0,0,0],"s":[3.2,0.3,3.2],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"p18","nom":"Créneau avant","f":"cube","p":[1.1,3.95,1.1],"r":[0,0,0],"s":[0.5,0.5,0.5],"c":"#ece6da","mat":"marbre","niv":1,"sym":1},{"id":"p19","nom":"Créneau arrière","f":"cube","p":[1.1,3.95,-1.1],"r":[0,0,0],"s":[0.5,0.5,0.5],"c":"#ece6da","mat":"marbre","niv":1,"sym":1},{"id":"p20","nom":"Poteau avant","f":"cylindre","p":[1.1,4.7,1.1],"r":[0,0,0],"s":[0.18,1.1,0.18],"c":"#8f6236","mat":"bois","niv":2,"sym":1},{"id":"p21","nom":"Poteau arrière","f":"cylindre","p":[1.1,4.7,-1.1],"r":[0,0,0],"s":[0.18,1.1,0.18],"c":"#8f6236","mat":"bois","niv":2,"sym":1},{"id":"p22","nom":"Toit","f":"cone","p":[0,5.9,0],"r":[0,0,0],"s":[3.6,1.4,3.6],"c":"el:main","mat":"tissu","niv":2},{"id":"p23","nom":"Pomme d’or","f":"boule","p":[0,6.7,0],"r":[0,0,0],"s":[0.35,0.35,0.35],"c":"#e0b34a","mat":"or","niv":3},{"id":"p24","nom":"Couronne","f":"anneau","p":[0,3.2,0],"r":[90,0,0],"s":[2.5,2.5,0.25],"c":"#e0b34a","mat":"or","niv":4}],"groupes":[]}};
}
