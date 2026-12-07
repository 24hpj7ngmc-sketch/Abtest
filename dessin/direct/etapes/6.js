// Fontaine céleste d'essai du Direct (étape 3 sur 4) : marbre blanc, eau, dôme doré, cristal violet
{
  const ETAPE = 3;
  MODELS['essai.fontaine'] = ctx => {
    const b = K.make(11);
    const MARBRE = 0xf1eee6, MARBRED = 0xd6d1c4, OR = 0xffcf5a, ORD = 0xc9952a, EAU = 0x5fb8e8;
    // le socle à trois marches et le bassin
    b.add(K.cyl(3.0, 3.1, 0.2, 16), { p: [0, 0.1, 0], c: MARBRED, ao: 0.2 });
    b.add(K.cyl(2.75, 2.8, 0.2, 16), { p: [0, 0.3, 0], c: MARBRE });
    b.add(K.lathe([[0, 0.4], [2.5, 0.4], [2.6, 0.55], [2.6, 1.0], [2.45, 1.05], [2.35, 0.95], [2.35, 0.55], [0, 0.55]], 18), { c: MARBRE, ao: 0.25 });
    b.add(K.torus(2.52, 0.08, 4, 18), { p: [0, 1.05, 0], r: [Math.PI / 2, 0, 0], c: MARBRED });
    if (ETAPE >= 2) {
      // l'eau du bassin et la colonne cannelée
      b.add(K.cyl(2.34, 2.34, 0.06, 18), { p: [0, 0.85, 0], c: EAU, ch: 's' });
      b.add(K.cyl(0.42, 0.5, 2.4, 12), { p: [0, 2.0, 0], c: MARBRE });
      for (let i = 0; i < 12; i++) { const a = i / 12 * K.TAU; b.add(K.box(0.06, 2.2, 0.06), { p: [Math.cos(a) * 0.46, 2.0, Math.sin(a) * 0.46], r: [0, -a, 0], c: MARBRED }); }
      b.add(K.cyl(0.62, 0.5, 0.18, 12), { p: [0, 3.25, 0], c: OR, ch: 's' });
    }
    if (ETAPE >= 3) {
      // la vasque du haut, ses filets d'eau et le petit dôme doré sur quatre colonnettes
      b.add(K.lathe([[0, 3.34], [1.3, 3.5], [1.45, 3.75], [1.3, 3.78], [0, 3.62]], 16), { c: MARBRE, ao: 0.2 });
      b.add(K.torus(1.4, 0.05, 4, 16), { p: [0, 3.76, 0], r: [Math.PI / 2, 0, 0], c: OR, ch: 's' });
      for (let i = 0; i < 6; i++) { const a = i / 6 * K.TAU; b.add(K.tube([[Math.cos(a) * 1.42, 3.72, Math.sin(a) * 1.42], [Math.cos(a) * 1.75, 2.6, Math.sin(a) * 1.75], [Math.cos(a) * 1.9, 0.9, Math.sin(a) * 1.9]], 0.05, 5), { c: 0x9fdcff, ch: 'x' }); }
      for (let i = 0; i < 4; i++) { const a = i / 4 * K.TAU + Math.PI / 4; b.add(K.cyl(0.07, 0.08, 1.0, 8), { p: [Math.cos(a) * 0.55, 4.25, Math.sin(a) * 0.55], c: MARBRE }); }
      b.add(K.cyl(0.75, 0.75, 0.1, 14), { p: [0, 4.8, 0], c: ORD, ch: 's' });
      b.add(K.dome(0.72, 14, 5), { p: [0, 4.85, 0], c: OR, ch: 's' });
    }
    if (ETAPE >= 4) {
      // le cristal violet qui flotte et brille au-dessus du dôme
      b.add(K.cone(0.08, 0.35, 8), { p: [0, 5.7, 0], c: ORD, ch: 's' });
      b.add(K.oct(0.38, 0), { p: [0, 6.35, 0], s: [1, 1.6, 1], c: 0x8a5cff, ch: 'g' });
      b.add(K.oct(0.6, 0), { p: [0, 6.35, 0], s: [1, 1.6, 1], c: 0x6a3fd0, ch: 'x' });
      b.add(K.oct(0.12, 0), { p: [0, 3.95, 0], c: 0xb9a0ff, ch: 'g' });
    }
    return b;
  };
  MODELS['essai.fontaine'].nom = 'Fontaine céleste d’essai';
}
