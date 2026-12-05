// MAQUETTE v3 (master créa, 6/12/2026) : LE SANCTUAIRE CÉLESTE (MODELS['cel.sanct']) — le coffre du jour, sous une grande arche à runes.
// Sa touche : l'arche monumentale à runes violettes qui brillent, le coffre d'or au milieu sur son autel, l'anneau de runes qui tourne autour de l'arche.
// Son choix : ≈ 60 m et il grandit : g = 1,45 × (1 + 0,125 × (niveau − 1)) ; ≈ 39 m de large et de haut au niveau 1, ≈ 59 m au niveau 5.
// On monte : un haut socle rond et son grand escalier de face mènent à l'autel, sous l'arche. ctx.lvl (1 à 5) :
//   1 le haut socle rond, l'arche, la couronne de dix colonnes, le coffre sur l'autel · 2 les lanternes de chemin, les vasques · 3 un cristal sur chaque colonne
//   4 l'anneau de runes qui tourne · 5 tout l'or, le cristal qui flotte au-dessus de l'arche
// (géants) Praticable : col = cercles [x, z, r, y0, y1] (hauteurs du repère), marche = [x, z, R, y] (le disque du haut du socle) et les marches du grand escalier de face (rampe qui passe au milieu des marches).
//   porte [0, au pied de l'escalier] ; voir : devant l'autel (k 'sanct') : Action sur le coffre ouvre la page du coffre du jour ; lueur [x, y, z, taille] : le coffre prêt, que le village allume.
{
  MODELS['cel.sanct'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1.45 * (1 + (L - 1) * 0.125),
      or = L >= 5,
      B0 = K.make(991),
      parts = [];
    const F = 4.2,
      RS = 12,
      XP = 6.2,
      HP = 13,
      RA = XP;
    CEL.socleRond(B0, RS * g, F * g, 9 * Math.sqrt(g)); // un haut socle : on monte le grand escalier (marches à taille d'homme) jusqu'à l'autel, sous l'arche
    // l'arche, la couronne et l'autel sont dessinés à l'échelle 1 puis grossis de g : ce sont des masses
    B0.group({ s: [g, g, g] }, b => {
      // les deux piliers de l'arche, leurs runes
      for (const s of [-1, 1]) {
        b.add(K.box(3.4, 1.2, 4), { p: [s * XP, F + 0.6, 0], c: C.MARD, jit: 0 });
        b.add(K.box(2.8, HP - 1.2, 3.4), { p: [s * XP, F + 1.2 + (HP - 1.2) / 2, 0], c: C.MARD, c2: C.MAR, jit: 0.02 });
        for (let i = 0; i < 5; i++) {
          b.add(K.box(0.9, 0.5, 0.06), {
            p: [s * XP, F + 2.5 + i * 2.0, 1.73],
            r: [0, 0, (i % 2 ? 0.3 : -0.3) * s],
            c: C.VIT,
            c2: C.VITL,
            ch: 'g',
            jit: 0
          });
          b.add(K.box(0.15, 0.7, 0.06), { p: [s * XP + 0.25, F + 2.8 + i * 2.0, 1.73], c: C.VITL, ch: 'g', jit: 0 });
        }
        b.add(K.box(3.2, 0.3, 3.8), { p: [s * XP, F + 1.25, 0], c: C.DOR, ch: 's', jit: 0 });
      }
      // l'arc (en plein cintre) et sa clé de voûte au cristal
      const arcPts = [];
      for (let i = 0; i <= 14; i++) {
        const t = (i / 14) * PI;
        arcPts.push([Math.cos(t) * RA, F + HP + Math.sin(t) * RA * 0.75, 0]);
      }
      b.add(K.tube(arcPts, 1.5, 6), { c: C.MAR, c2: C.BLANC, jit: 0 });
      b.add(
        K.tube(
          arcPts.map(q => [q[0] * 1.0, q[1], 1.55]),
          0.18,
          4
        ),
        { c: C.DOR, ch: 's', jit: 0 }
      );
      const yk = F + HP + RA * 0.75;
      b.add(K.box(2.2, 2.6, 3.2), { p: [0, yk, 0], c: C.MAR, jit: 0 });
      b.add(K.oct(0.9), { p: [0, yk, 1.7], s: [1, 1.4, 0.5], c: C.VIT, c2: C.VITL, ch: 'g', jit: 0 });
      // la couronne : dix colonnes autour de l'arche (ouverte vers le grand escalier), leur anneau de marbre et d'or, un cristal sur chacune au niveau 3
      {
        const RK = RS - 2.1,
          hk = 9.5;
        for (let k = 0; k < 10; k++) {
          const a = ((k + 0.5) * TWO) / 10;
          CEL.colonne(b, [Math.sin(a) * RK, F, Math.cos(a) * RK], hk, 0.55, or);
          if (L >= 3)
            b.add(K.oct(0.5), {
              p: [Math.sin(a) * RK, F + hk + 2.0, Math.cos(a) * RK],
              s: [1, 1.6, 1],
              c: C.VIT,
              c2: C.VITL,
              ch: 'g',
              jit: 0
            });
        }
        b.add(K.torus(RK, 0.7, 4, 40, TWO * 0.9), {
          p: [0, F + hk + 0.5, 0],
          r: [PI / 2, 0, PI / 2 + TWO * 0.05],
          c: C.MAR,
          c2: C.BLANC,
          jit: 0
        });
        for (const dy of [0.05, 1.0])
          b.add(K.torus(RK + 0.55, 0.1, 4, 40, TWO * 0.9), {
            p: [0, F + hk + dy, 0],
            r: [PI / 2, 0, PI / 2 + TWO * 0.05],
            c: C.DOR,
            c2: C.DORL,
            ch: 's',
            jit: 0
          });
      }
      // l'autel et le coffre d'or
      b.add(K.cyl(2.4, 2.8, 0.8, 16), { p: [0, F + 0.4, 0], c: C.MARD, c2: C.MAR, jit: 0 });
      b.add(K.cyl(1.8, 2.0, 0.6, 16), { p: [0, F + 1.1, 0], c: C.MAR, jit: 0 });
      b.add(K.torus(2.0, 0.08, 4, 20), { p: [0, F + 1.4, 0], r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
      b.add(K.box(2.4, 1.3, 1.6), { p: [0, F + 2.05, 0], c: 0x8a5a3a, c2: 0xb98450, jit: 0 });
      b.add(K.cyl(0.8, 0.8, 2.4, 12, { arc: PI }), {
        p: [0, F + 2.7, 0],
        r: [0, 0, PI / 2],
        s: [1, 1, 1],
        c: 0x8a5a3a,
        c2: 0xb98450,
        jit: 0
      });
      for (const dx of [-0.9, 0, 0.9]) b.add(K.box(0.18, 1.4, 1.7), { p: [dx, F + 2.1, 0], c: C.DOR, ch: 's', jit: 0 });
      b.add(K.oct(0.3), { p: [0, F + 2.2, 0.85], c: C.VIT, ch: 'g', jit: 0 });
      // niveau 2 : lanternes de chemin, vasques
      if (L >= 2)
        for (const s of [-1, 1]) {
          CEL.lanterne(b, [s * 6.2, F, RS - 1.6], or);
          b.add(K.cyl(0.9, 0.5, 0.7, 10), { p: [s * 3.4, F + 0.6, 6.2], c: C.DOR, ch: 's', jit: 0 });
          b.add(K.cyl(0.25, 0.3, 0.6, 6), { p: [s * 3.4, F + 0.3, 6.2], c: C.MAR, jit: 0 });
          b.add(K.ico(0.45, 1), { p: [s * 3.4, F + 1.2, 6.2], s: [1, 1.4, 1], c: C.VIT, ch: 'g', jit: 0.1 });
        }
      // niveau 4 : l'anneau de runes qui tourne autour de l'arche
      if (L >= 4) {
        const p = [0, F + HP * 0.62, 0];
        CEL.tourne(
          parts,
          992,
          'runes',
          p.map(v => v * g),
          'y',
          0.4,
          w =>
            w.group({ s: [g, g, g] }, q => {
              q.add(K.torus(7.6, 0.08, 4, 40), { p, r: [PI / 2, 0, 0], c: C.DOR, ch: 's', jit: 0 });
              for (let k = 0; k < 12; k++) {
                const a = (k * TWO) / 12;
                q.add(K.box(0.8, 1.0, 0.1), {
                  p: [p[0] + Math.sin(a) * 7.6, p[1] + 0.2, p[2] + Math.cos(a) * 7.6],
                  r: [0, a, 0],
                  c: C.VIT,
                  c2: C.VITL,
                  ch: 'g',
                  jit: 0
                });
              }
            })
        );
      }
    });
    // ---- (géants) praticable
    const col = [],
      marche = [],
      rd = v => +v.toFixed(2),
      cer = (x, z, r, y0, y1) => col.push([rd(x), rd(z), r, rd(y0), rd(y1)]);
    const Fg = F * g,
      R = RS * g,
      pw = 9 * Math.sqrt(g),
      nP = Math.max(2, Math.ceil(Fg / 0.35)),
      hP = Fg / nP,
      zT = R + 0.755; // le haut de l'escalier
    marche.push([0, 0, rd(R - 0.2), rd(Fg)]);
    marche.push([rd(-pw / 2 - 0.2), rd(pw / 2 + 0.2), rd(R - 0.5), rd(zT), rd(Fg), rd(Fg)]); // le haut de l'escalier, qui rejoint le disque
    marche.push([rd(-pw / 2 - 0.2), rd(pw / 2 + 0.2), rd(zT), rd(zT + 0.75 * nP), rd(Fg), rd(hP / 2)]);
    // le haut socle : trop haut pour y monter ailleurs que par l'escalier (un anneau de cercles, sauf devant l'escalier)
    {
      const N = Math.ceil((TWO * (R + 0.8)) / 2.8);
      for (let k = 0; k < N; k++) {
        const a = (k * TWO) / N,
          x = Math.sin(a) * (R + 0.8),
          z = Math.cos(a) * (R + 0.8);
        if (!(z > 0 && Math.abs(x) < pw / 2 + 1.2)) cer(x, z, 2.2, 0, Fg - 0.8);
      }
      // les flancs de l'escalier (qui s'élargit d'une marche à l'autre)
      for (let i = 1; i < nP; i += 2)
        for (const s of [-1, 1])
          if (Fg - i * hP - 0.3 > 0.01)
            cer(s * (pw / 2 + 0.4 * i + 1.0), zT + 0.75 * (i - 0.5), 1.1, 0, Fg - i * hP - 0.3);
    }
    // sur le socle : les deux piliers de l'arche, la couronne de colonnes (ouverte vers l'escalier), l'autel et le coffre ; au niveau 2 les lanternes et les vasques
    for (const s of [-1, 1]) cer(s * XP * g, 0, 2.0 * g, Fg - 0.5, Fg + 30 * g);
    for (let k = 0; k < 10; k++) {
      const a = ((k + 0.5) * TWO) / 10;
      cer(Math.sin(a) * (RS - 2.1) * g, Math.cos(a) * (RS - 2.1) * g, 0.9 * g, Fg - 0.5, Fg + 13 * g);
    }
    cer(0, 0, 2.9 * g, Fg - 0.5, Fg + 8 * g);
    if (L >= 2)
      for (const s of [-1, 1]) {
        cer(s * 6.2 * g, (RS - 1.6) * g, 0.5 * g, Fg - 0.5, Fg + 4 * g);
        cer(s * 3.4 * g, 6.2 * g, 0.9 * g, Fg - 0.5, Fg + 3 * g);
      }
    if (L >= 5) CEL.cristalFl(parts, 995, [0, (F + HP + RA * 0.75 + 4) * g, 0], g);
    return {
      parts: [{ name: 'body', b: B0 }].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      marche,
      porte: [0, zT + 0.75 * nP + 2.5],
      voir: [{ k: 'sanct', a: [0, 2.9 * g + 1.8], r: 3.4 }],
      lueur: [0, (F + 2.2) * g, 0.9 * g, 1.8 * g],
      lab: [0, (F + HP + RA * 0.75 + 6.5) * g, 0],
      rad: (RS + 2) * g
    };
  };
}
MODELS['vil.sanct'] = MODELS['cel.sanct'];
