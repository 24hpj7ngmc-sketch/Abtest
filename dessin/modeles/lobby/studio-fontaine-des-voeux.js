// Fontaine des vœux (studio.fontaine-des-voeux) : une création du Studio de l’Atelier (carte STFONT), écrite par le Studio (dessin/LISEZMOI.md § 13).
// Fait avec le Studio le 07/12 comme démonstration ; sa ligne « .studio » est retirée (il n’est plus une carte du Studio : l’exemple unique est le Moulin à vent).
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
}
