// Phare d'essai du Direct (étape 1 sur 3) : un petit phare en blocs, pour essayer l'onglet Direct de l'Atelier
{
  const ETAPE = 1;
  MODELS['essai.phare'] = ctx => {
    const b = K.make(7);
    // le rocher et le socle
    b.add(K.rock(2.2, 3, 1, 0.25), { p: [0, 0.4, 0], s: [1, 0.45, 1], c: 0x8a8f96, jit: 0.06 });
    b.add(K.cyl(1.25, 1.45, 0.6, 10), { p: [0, 1.0, 0], c: 0xd8d2c4, ao: 0.2 });
    // la tour, rayée de rouge
    for (let i = 0; i < 5; i++) b.add(K.cyl(1.0 - i * 0.09, 1.08 - i * 0.09, 1.0, 12), { p: [0, 1.8 + i, 0], c: i % 2 ? 0xd94b3d : 0xf2efe8 });
    if (ETAPE >= 2) {
      // la lanterne et sa galerie
      b.add(K.cyl(0.85, 0.85, 0.12, 14), { p: [0, 6.36, 0], c: 0x2f3440, ch: 's' });
      b.add(K.cyl(0.5, 0.5, 0.8, 10), { p: [0, 6.82, 0], c: 0xffe08a, ch: 'g' });
    }
    if (ETAPE >= 3) {
      // le toit et la girouette
      b.add(K.cone(0.7, 0.8, 10), { p: [0, 7.62, 0], c: 0xd94b3d });
      b.add(K.box(0.06, 0.6, 0.06), { p: [0, 8.2, 0], c: 0x2f3440 });
      b.add(K.prism([[0, 0], [0.5, 0.12], [0, 0.24]], 0.03), { p: [0, 8.3, 0], r: [Math.PI / 2, 0, 0], c: 0xf2c14e });
    }
    return b;
  };
  MODELS['essai.phare'].nom = 'Phare d’essai';
}
