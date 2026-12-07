// Tour de guet (studio.tour-de-guet) : une création du Studio de l’Atelier (carte STGUET), écrite par le Studio (dessin/LISEZMOI.md § 13).
// Pour la changer : rouvre-la dans le Studio (la création est rangée sur la ligne « .studio »), ou change ce code et enlève cette ligne.
// À quoi ça sert : Un poste de garde au bord de l’île : on y voit loin, elle grandit avec le niveau.
{
  MODELS['studio.tour-de-guet'] = ctx => {
    const b = K.make(11),
      P = ctx.P || K.EL.neutre,
      D = Math.PI / 180;
    // Socle
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 0.2, 0], s: [4, 0.4, 4], c: 0x8b93a1, jit: 0.1 });
    // Fût
    b.add(K.cyl(0.5, 0.5, 1, 16), { p: [0, 1.9, 0], s: [2.2, 3, 2.2], c: 0xece6da, ch: 's', jit: 0.03 });
    return b;
  };
  MODELS['studio.tour-de-guet'].nom = 'Tour de guet';
  MODELS['studio.tour-de-guet'].origine = { de: 'app' };
  MODELS['studio.tour-de-guet'].categorie = 'Studio';
  MODELS['studio.tour-de-guet'].studio = {"id":"STGUET","nom":"Tour de guet","etape":3,"qui":"claude","sert":"Un poste de garde au bord de l’île : on y voit loin, elle grandit avec le niveau.","taille":7,"element":"eau","budget":3000,"jeu":"lobby","modif":1796630400000,"modele":{"v":1,"pieces":[{"id":"p1","nom":"Socle","f":"cylindre","p":[0,0.2,0],"r":[0,0,0],"s":[4,0.4,4],"c":"#8b93a1","mat":"pierre","niv":1},{"id":"p2","nom":"Fût","f":"cylindre","p":[0,1.9,0],"r":[0,0,0],"s":[2.2,3,2.2],"c":"#ece6da","mat":"marbre","niv":1}],"groupes":[]}};
}
