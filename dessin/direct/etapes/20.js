// Fontaine des vœux (studio.fontaine-des-voeux) : une création du Studio de l’Atelier (carte STFONT), écrite par le Studio (dessin/LISEZMOI.md § 13).
// Pour la changer : rouvre-la dans le Studio (la création est rangée sur la ligne « .studio »), ou change ce code et enlève cette ligne.
// À quoi ça sert : Au milieu de la place : on y jette une pièce pour un vœu. Elle s’embellit avec le niveau.
{
  MODELS['studio.fontaine-des-voeux'] = ctx => {
    const b = K.make(11),
      P = ctx.P || K.EL[ctx.el] || K.EL.eau,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 6))),
      D = Math.PI / 180;
    // Bassin
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.3, 0], s: [3.2, 0.6, 3.2], c: 0x8b93a1, jit: 0.1 });
    // Eau du bassin
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.56, 0], s: [2.8, 0.12, 2.8], c: P.main, ch: 's', jit: 0.02 });
    // Colonne
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 1.2, 0], s: [0.5, 1.4, 0.5], c: 0xece6da, ch: 's', jit: 0.03 });
    // Vasque
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 1.95, 0], s: [1.5, 0.26, 1.5], c: 0xece6da, ch: 's', jit: 0.03 });
    // Eau de la vasque
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 2.06, 0], s: [1.2, 0.1, 1.2], c: P.light, ch: 's', jit: 0.02 });
    // Pomme d’or
    if (L >= 2 && !ctx.loin) b.add(K.sph(0.5, 12, 8), { p: [0, 2.4, 0], s: [0.34, 0.34, 0.34], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Margelle d’or
    if (L >= 4) b.add(K.torus(0.35, 0.15, 8, 16), { p: [0, 0.62, 0], r: [90 * D, 0, 0], s: [3.25, 3.25, 0.2], c: 0xe0b34a, ch: 's', jit: 0.05 });
    // Pierre moussue
    if (L >= 3) b.add(K.rock(0.5, 3, 1), { p: [1.9, 0.2, 0.6], s: [0.6, 0.4, 0.6], c: 0x4e9a4e, jit: 0.1 });
    return { parts: [
      { name: 'body', b }
    ],
    // les collisions : des cercles [x, z, rayon] au sol qui arrêtent le joueur ; rad : le rayon d’emprise
    col: [[0, 0, 1.63], [1.9, 0.6, 0.3]],
    rad: 2.4 };
  };
  MODELS['studio.fontaine-des-voeux'].nom = 'Fontaine des vœux';
  MODELS['studio.fontaine-des-voeux'].origine = { de: 'app' };
  MODELS['studio.fontaine-des-voeux'].categorie = 'Studio';
  MODELS['studio.fontaine-des-voeux'].studio = {"id":"STFONT","nom":"Fontaine des vœux","etape":5,"qui":"toi","sert":"Au milieu de la place : on y jette une pièce pour un vœu. Elle s’embellit avec le niveau.","taille":3,"element":"eau","budget":2000,"jeu":"lobby","notes":{"jeu":"Vérifiée dans le Studio : 6 sur 6. Deux cercles de collision (le bassin, la pierre moussue), emprise 2,4 m, une version de loin sans la pomme d’or ni la pierre."},"modif":1796630400000,"modele":{"v":1,"pieces":[{"id":"p1","nom":"Bassin","f":"cylindre","p":[0,0.3,0],"r":[0,0,0],"s":[3.2,0.6,3.2],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"p2","nom":"Eau du bassin","f":"cylindre","p":[0,0.56,0],"r":[0,0,0],"s":[2.8,0.12,2.8],"c":"el:main","mat":"metal","niv":1},{"id":"p3","nom":"Colonne","f":"cylindre","p":[0,1.2,0],"r":[0,0,0],"s":[0.5,1.4,0.5],"c":"#ece6da","mat":"marbre","niv":1},{"id":"p4","nom":"Vasque","f":"cylindre","p":[0,1.95,0],"r":[0,0,0],"s":[1.5,0.26,1.5],"c":"#ece6da","mat":"marbre","niv":1},{"id":"p5","nom":"Eau de la vasque","f":"cylindre","p":[0,2.06,0],"r":[0,0,0],"s":[1.2,0.1,1.2],"c":"el:light","mat":"metal","niv":1},{"id":"p6","nom":"Pomme d’or","f":"boule","p":[0,2.4,0],"r":[0,0,0],"s":[0.34,0.34,0.34],"c":"#e0b34a","mat":"or","niv":2},{"id":"p7","nom":"Margelle d’or","f":"anneau","p":[0,0.62,0],"r":[90,0,0],"s":[3.25,3.25,0.2],"c":"#e0b34a","mat":"or","niv":4},{"id":"p8","nom":"Pierre moussue","f":"rocher","p":[1.9,0.2,0.6],"r":[0,0,0],"s":[0.6,0.4,0.6],"c":"#4e9a4e","mat":"pierre","niv":3}],"groupes":[],"parties":[]}};
}
