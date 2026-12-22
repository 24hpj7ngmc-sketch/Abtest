// MAQUETTE v3 (master créa, 6/12/2026) : LA MINE D'ÉTOILES CÉLESTE (MODELS['cel.mine']) — une grande butte de roche céleste où l'on creuse les étoiles.
// Sa touche : la roche gris-violet piquée de cristaux d'étoiles, la porte monumentale de marbre taillée dans la falaise (+Z), les rails et le wagonnet d'or
// plein d'étoiles, le chevalement d'or sur le sommet et ses deux grandes roues qui tournent. Dedans : la galerie jusqu'au grand filon.
// Son choix : ≈ 60 m et elle grandit : g = 1 + 0,1 × (niveau − 1), ≈ 44 m au niveau 1, ≈ 66 m de large et de haut au niveau 6.
// On monte : l'escalier taillé (côté +X) mène au belvédère du sommet. ctx.lvl (1 à 6) :
//   1 la butte, la porte à six colonnes, trois gerbes de cristaux géants et leurs veines d'or, les rails, le wagonnet · 2 trois gerbes de plus, deux wagonnets, les lanternes · 3 le chevalement et ses roues qui tournent
//   4 la deuxième galerie et le tapis de wagonnets · 5 les bannières, la grande étoile du fronton, la gerbe du sommet (12 m) · 6 tout l'or, le cristal qui flotte
{
  MODELS['cel.mine'] = ctx => {
    const { PI, TWO, C } = CEL,
      L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      g = +ctx.g || 1 + (L - 1) * 0.1,
      or = L >= 6,
      B0 = K.make(971),
      d = K.make(976),
      parts = [];
    const ROC = 0x8c86a6,
      ROCL = 0xb4aecb,
      ETO = 0x7fe8ff,
      ETOL = 0xe8fbff,
      F = 0.6,
      HB = 17, // hauteur du plateau du sommet (avant l'échelle g)
      ZP = 8.6;
    let topC = HB + 2;
    // toute la butte (roche, cristaux, porte, chevalement) est dessinée à l'échelle 1 puis grossie de g : ce sont des masses, sans détail à taille d'homme
    const blocs = [
      [0, -8, 12.5],
      [-8, -6, 10.5],
      [8, -6, 10.5],
      [-11, 0, 8.5],
      [11, 0, 8.5],
      [-6, 2, 8],
      [6, 2, 8],
      [0, -2, 10.5],
      [-4, -12, 9.5],
      [5, -12, 9.5],
      [-13, -9, 7.5],
      [13, -9, 7.5],
      [-15, -2, 5.5],
      [15.5, 4, 4.5],
      [-14, 6, 4.5],
      [0, -15, 7]
    ];
    B0.group({ s: [g, g, g] }, b => {
      // le sol de la mine (une grande dalle) et la butte : des blocs de roche serrés, plus hauts au fond
      b.add(K.box(44, F, 40), { p: [0, F / 2, 0], c: C.MARD, c2: C.MAR, jit: 0.02 });
      for (const s of [-1, 1]) b.add(K.box(44, 0.1, 0.3), { p: [0, F, s * 19.85], c: C.DOR, ch: 's', jit: 0 });
      blocs.forEach(([x, z, r], i) =>
        b.add(K.rock(r, 30 + i, 1, 0.22), { p: [x, r * 0.55, z], s: [1, 1.05, 0.95], c: ROC, c2: ROCL, jit: 0.04 })
      );
      // le plateau du sommet, plat, où se pose le chevalement
      b.add(K.cyl(7.5, 9.5, 3, 12), { p: [0, HB - 1.5, -6], c: ROC, c2: ROCL, jit: 0.05 });
      b.add(K.cyl(7.6, 7.6, 0.4, 16), { p: [0, HB + 0.2, -6], c: C.MAR, jit: 0 });
      // les cristaux d'étoiles plantés dans la roche
      const crist = (x, y, z, s, rz) => {
        b.add(K.cyl(0.12 * s, 0.2 * s, 0.9 * s, 6), {
          p: [x, y + 0.45 * s, z],
          r: [0, 0, rz || 0],
          c: ETO,
          c2: ETOL,
          ch: 'g',
          jit: 0
        });
        b.add(K.cone(0.12 * s, 0.4 * s, 6), {
          p: [x - Math.sin(rz || 0) * 1.1 * s, y + 1.1 * s, z],
          r: [0, 0, rz || 0],
          c: ETOL,
          ch: 'g',
          jit: 0
        });
      };
      const CR = [
        [-9, 7, 3, 1.6, 0.3],
        [9.5, 6, 2, 1.8, -0.4],
        [-4, 11, -2, 1.4, 0.2],
        [12, 3, -7, 1.5, -0.3],
        [-12, 4, -6, 1.7, 0.4],
        [3, 12.5, -10, 1.3, 0]
      ];
      const CR2 = [
        [-6, 9, 4, 1.2, -0.3],
        [6.5, 9, 3.5, 1.3, 0.3],
        [-14, 2, 1, 1.4, 0.5],
        [14, 2, 1, 1.4, -0.5],
        [0, 14, -1.5, 1.1, 0.1],
        [-7, 12, -9, 1.2, 0.2]
      ];
      for (const q of CR.concat(L >= 2 ? CR2 : [])) crist(...q);
      // les grandes gerbes de cristaux d'étoiles qui jaillissent de la roche (de 5 à 12 m), et les veines d'or qui en partent
      const gerbeB = (bb, x, y, z, h, rz, rx) =>
        bb.group({ p: [x, y, z], r: [rx || 0, 0, rz || 0] }, q => {
          q.add(K.cyl(h * 0.07, h * 0.13, h * 0.8, 6), { p: [0, h * 0.4, 0], c: ETO, c2: ETOL, ch: 'g', jit: 0 });
          q.add(K.cone(h * 0.07, h * 0.2, 6), { p: [0, h * 0.9, 0], c: ETOL, ch: 'g', jit: 0 });
          for (const [dx, dz, k, a] of [
            [0.14, 0.02, 0.55, -0.45],
            [-0.13, 0.05, 0.62, 0.4],
            [0.03, -0.13, 0.45, 0.2],
            [-0.04, 0.14, 0.38, -0.25]
          ]) {
            q.add(K.cyl(h * 0.045 * k * 1.6, h * 0.085 * k * 1.6, h * 0.8 * k, 6), {
              p: [dx * h, h * 0.36 * k, dz * h],
              r: [dz * 3, 0, a],
              c: ETO,
              c2: ETOL,
              ch: 'g',
              jit: 0
            });
            q.add(K.cone(h * 0.045 * k * 1.6, h * 0.2 * k, 6), {
              p: [dx * h - Math.sin(a) * h * 0.5 * k, h * 0.84 * k, dz * h],
              r: [dz * 3, 0, a],
              c: ETOL,
              ch: 'g',
              jit: 0
            });
          }
        });
      const gerbe = (...a) => gerbeB(b, ...a);
      const GE = [
        [-10.5, 8, 4.5, 9, 0.35, 0.2],
        [10.5, 9, 3, 11, -0.3, 0.15],
        [-13.5, 5, -6, 7, 0.55, 0]
      ].concat(
        L >= 2
          ? [
              [13.5, 6, -6, 8, -0.5, 0],
              [-5, 15, -12.5, 6, 0.2, -0.4],
              [6, 15, -12.5, 7, -0.25, -0.4]
            ]
          : [],
        L >= 5
          ? [
              [-3.5, HB, -9.5, 12, 0.12, -0.1],
              [15, 2, 5.5, 6, -0.6, 0.3]
            ]
          : []
      );
      for (const q of GE) gerbe(...q);
      for (const [x0, y0, z0, x1, y1, z1] of [
        [-10, 8.5, 5.4, -5.6, 4, 8.7],
        [10, 9.5, 4, 5.8, 5, 8.7],
        [-10.5, 8.5, 5, -12, 2, 7.5],
        [10.5, 10, 4, 13, 3, 7],
        [-13.5, 5.5, -5, -15, 1.5, 1]
      ])
        b.add(
          K.tube(
            [
              [x0, y0, z0],
              [(x0 + x1) / 2 + 0.6, (y0 + y1) / 2 + 0.8, (z0 + z1) / 2 + 0.5],
              [x1, y1, z1]
            ],
            0.14,
            4
          ),
          { c: C.DOR, c2: C.DORL, ch: 's', jit: 0 }
        );
      // la porte monumentale taillée dans la falaise (+Z)
      // la façade percée : deux massifs de roche, le linteau (la porte fait 6 m de large, 5,6 m de haut avant l'échelle g)
      for (const s of [-1, 1])
        b.add(K.box(6, 14.5, 3.4), { p: [s * 6, F + 7.25, ZP - 1.2], c: ROC, c2: ROCL, jit: 0.03 });
      b.add(K.box(6, 14.5 - 6.2, 3.4), { p: [0, F + 6.2 + (14.5 - 6.2) / 2, ZP - 1.2], c: ROC, c2: ROCL, jit: 0.03 });
      b.add(K.box(14, 0.6, 4), { p: [0, F + 0.3, ZP + 1.4], c: C.MAR, jit: 0 });
      CEL.portique(b, { X: 7, zf: ZP, zp: ZP + 3.4, F: F + 0.6, H: 10.5, n: 6, or, r: 0.6, hf: 3.2, tympan: 0x2a2f5a });
      CEL.mur(b, 'f', -8.5, 8.5, ZP + 0.5, F + 0.6, 12.4, { or, fen: false, n: 4, pil: false });
      for (const s of [-1, 1]) b.add(K.oct(0.5), { p: [s * 3.4, F + 12.6, ZP + 3.6], c: ETO, ch: 'g', jit: 0 });
      CEL.plat(b, CEL.arc(0, 0, 3.0, 0, PI, 10), ZP + 0.72, 0.06, {
        p: [0, F + 6.2, 0],
        c: 0x14162a,
        c2: 0x23264a,
        jit: 0
      });
      for (let k = 0; k < 3; k++)
        b.add(K.torus(3.15 + k * 0.4, 0.2, 4, 18, PI), {
          p: [0, F + 6.2, ZP + 0.8 + k * 0.1],
          c: k % 2 ? C.MAR : C.DOR,
          c2: C.DORL,
          ch: k % 2 ? 'm' : 's',
          jit: 0
        });
      for (let i = 0; i < 4; i++)
        b.add(K.oct(0.3), { p: [-2 + i * 1.33, F + 3.2 + (i % 2) * 0.9, ZP + 0.6], c: ETO, c2: ETOL, ch: 'g', jit: 0 });
      // dedans : la galerie étayée jusqu'au grand filon (un peu de lumière au fond)
      // la galerie (largeur 5,8, hauteur 7) du seuil jusqu'à la salle ronde du grand filon (rayon 8, centre z = −6) : des parois dont la face qui compte regarde dedans
      const YI = F + 0.6,
        TW = 2.9,
        TH = 7,
        ZT1 = ZP + 0.5,
        ZT0 = -6 + 7,
        RC = 8,
        ZC = -6,
        CH = 9,
        PAR = { c: 0x4a4763, c2: 0x67638a, jit: 0.03 };
      for (const s of [-1, 1])
        b.add(K.box(0.6, TH, ZT1 - ZT0), { p: [s * (TW + 0.3), YI + TH / 2, (ZT1 + ZT0) / 2], ...PAR });
      b.add(K.box(2 * TW + 1.2, 0.6, ZT1 - ZT0), { p: [0, YI + TH + 0.3, (ZT1 + ZT0) / 2], ...PAR });
      for (let k = 0; k < 16; k++) {
        if (k === 0 || k === 15) continue;
        const a = ((k + 0.5) * TWO) / 16;
        b.add(K.box((TWO * RC) / 16 + 0.5, CH, 0.6), {
          p: [Math.sin(a) * (RC + 0.3), YI + CH / 2, ZC + Math.cos(a) * (RC + 0.3)],
          r: [0, a, 0],
          ...PAR
        });
      }
      b.add(K.cyl(RC + 0.8, RC + 0.8, 0.8, 18), { p: [0, YI + CH + 0.4, ZC], c: 0x3a3852, jit: 0.03 });
      d.group({ s: [g, g, g] }, q => {
        // la lumière est cuite : des étais dorés tous les 3 m dans la galerie, des cristaux dans les parois, le grand filon au fond de la salle
        for (let z = ZT1 - 2.5; z > ZT0; z -= 3) {
          q.add(K.box(2 * TW, 0.4, 0.4), { p: [0, YI + TH - 0.2, z], c: C.DOR, ch: 's', jit: 0 });
          for (const s of [-1, 1]) {
            q.add(K.box(0.4, TH, 0.4), { p: [s * (TW - 0.2), YI + TH / 2, z], c: C.DOR, ch: 's', jit: 0 });
            q.add(K.oct(0.3), {
              p: [s * (TW - 0.5), YI + 3.2, z + 1.5],
              s: [1, 1.8, 1],
              c: ETO,
              c2: ETOL,
              ch: 'g',
              jit: 0
            });
          }
        }
        for (let k = 0; k < 9; k++) {
          const a = ((k + 1.5) * TWO) / 12;
          q.add(K.oct(0.5), {
            p: [Math.sin(a) * (RC - 0.3), YI + 1.4 + (k % 3) * 1.6, ZC + Math.cos(a) * (RC - 0.3)],
            s: [1, 2.2, 1],
            c: ETO,
            c2: ETOL,
            ch: 'g',
            jit: 0
          });
        }
        q.add(K.cyl(1.6, 1.8, 0.5, 10), { p: [0, YI + 0.25, ZC - RC + 3.5], c: ROC, c2: ROCL, jit: 0.04 });
        gerbeB(q, 0, YI + 0.4, ZC - RC + 3.5, 7, 0, 0);
        for (let k = 0; k < 7; k++)
          q.add(K.ico(0.28, 0), {
            p: [-3 + k, YI + 1 + (k % 3) * 1.8, ZC - RC + 0.3],
            c: C.DOR,
            c2: C.DORL,
            ch: 's',
            jit: 0.1
          });
      });
      // niveau 3 : le chevalement d'or et ses deux roues qui tournent
      if (L >= 3) {
        const cz = -6,
          hy = HB + 11;
        for (const s of [-1, 1]) {
          b.add(
            K.tube(
              [
                [s * 5, HB + 0.4, cz - 3],
                [s * 1.2, hy, cz]
              ],
              0.35,
              6
            ),
            { c: C.MAR, c2: C.BLANC, jit: 0 }
          );
          b.add(
            K.tube(
              [
                [s * 5, HB + 0.4, cz + 3],
                [s * 1.2, hy, cz]
              ],
              0.35,
              6
            ),
            { c: C.MAR, c2: C.BLANC, jit: 0 }
          );
          b.add(
            K.tube(
              [
                [s * 3.6, HB + 4, cz - 2],
                [s * 3.6, HB + 4, cz + 2]
              ],
              0.2,
              5
            ),
            { c: C.DOR, ch: 's', jit: 0 }
          );
        }
        b.add(K.box(3.2, 0.6, 1.2), { p: [0, hy, cz], c: C.DOR, ch: 's', jit: 0 });
        for (const s of [-1, 1]) {
          const p = [s * 1.0, hy + 2.4, cz + s * 0.4];
          CEL.tourne(
            parts,
            972 + (s > 0 ? 1 : 0),
            'roue' + (s > 0 ? 1 : 0),
            p.map(v => v * g),
            'x',
            s * 0.8,
            w =>
              w.group({ s: [g, g, g] }, q => {
                q.add(K.torus(2.4, 0.14, 4, 26), { p, r: [0, PI / 2, 0], c: C.DOR, c2: C.DORL, ch: 's', jit: 0 });
                for (let k = 0; k < 8; k++)
                  q.add(K.box(0.1, 4.6, 0.1), { p, r: [(k * PI) / 8, 0, 0], c: C.DOR, jit: 0 });
                q.add(K.cyl(0.35, 0.35, 0.6, 8), { p, r: [0, 0, PI / 2], c: C.DORL, ch: 's', jit: 0 });
              })
          );
          b.add(
            K.tube(
              [
                [s * 1.0, hy + 2.4 - 2.4, cz + s * 0.4],
                [s * 1.0, HB + 0.6, cz + s * 0.4]
              ],
              0.04,
              3
            ),
            { c: C.DORL, jit: 0 }
          );
        }
        topC = hy + 5.2;
        b.add(K.cone(0.5, 1.6, 6), { p: [0, topC - 0.2, cz], c: C.DOR, ch: 's', jit: 0 });
      }
      // niveau 4 : la deuxième galerie (côté −X) et son tapis de wagonnets
      if (L >= 4) {
        b.group({ p: [-11, 0, 6], r: [0, -0.5, 0] }, q => {
          q.add(K.box(8, 7, 2), { p: [0, F + 3.5, -0.5], c: ROC, c2: ROCL, jit: 0.03 });
          CEL.plat(q, CEL.archP(1.6, 2.8, 8), 0.55, 0.06, { p: [0, F, 0], c: 0x14162a, jit: 0 });
          q.add(K.torus(1.75, 0.15, 4, 14, PI), { p: [0, F + 2.8, 0.65], c: C.DOR, ch: 's', jit: 0 });
        });
        b.add(
          K.tube(
            [
              [-11, F + 2, 7],
              [-6, HB - 1, -2],
              [-3, HB + 0.5, -4]
            ],
            0.25,
            5
          ),
          { c: C.DOR, ch: 's', jit: 0 }
        );
        for (let i = 0; i < 4; i++) {
          const t = (i + 0.5) / 4;
          b.add(K.box(0.9, 0.6, 1.1), {
            p: [-11 + 8 * t, F + 2.6 + (HB - 2) * t, 7 - 11 * t],
            c: C.DOR,
            ch: 's',
            jit: 0
          });
        }
      }
      // niveau 5 : la grande étoile du fronton, les bannières
      if (L >= 5) {
        b.add(K.oct(1.0), { p: [0, F + 13.3, ZP + 2.6], s: [1, 1, 0.4], c: ETO, c2: ETOL, ch: 'g', jit: 0 });
        for (const s of [-1, 1]) CEL.banniere(b, [s * 7.4, F + 11.6, ZP + 0.6], 0, 5, 0x2a6fd0);
      }
    });
    // ---- ce qui reste à taille d'homme, hors de l'échelle : les balustrades du sommet, l'escalier, les rails, les wagonnets, les lanternes ----
    const b = B0,
      Fg = F * g,
      YIg = (F + 0.6) * g,
      ys = (HB + 0.4) * g,
      ZFR = 20 * g - 0.6, // le bout de la voie : le heurtoir et sa plaque
      ZWg = ZFR - 2.4, // le wagonnet de la réserve
      ZCg = -6 * g;
    CEL.balustrade(b, -7 * g, -12 * g, 7 * g, -12 * g, ys, or);
    CEL.balustrade(b, -7.3 * g, -1 * g, -7.3 * g, -11 * g, ys, or);
    CEL.escalier(b, { s: 1, xi: 15.4 * g, xb: 7.3 * g, w: 2.6, z0: 10 * g, z1: -9.5 * g, y0: Fg, y1: ys });
    // un wagonnet à taille d'homme sur ses rails (l'origine est le dessus des rails) ; plein : des cristaux d'étoiles ; la réserve (mine.charge) se pose dedans
    const wagonnet = (x, z, ry, plein) =>
      b.group({ p: [x, Fg, z], r: [0, ry || 0, 0] }, q => {
        q.add(K.box(0.92, 0.08, 1.3), { p: [0, 0.52, 0], c: C.BOISD, jit: 0.05 });
        for (const sd of [1, -1]) {
          q.add(K.box(0.07, 0.56, 1.42), {
            p: [sd * 0.48, 0.8, 0],
            r: [0, 0, -sd * 0.08],
            c: C.BOISD,
            c2: C.BOIS,
            jit: 0.06
          });
          q.add(K.box(1.02, 0.56, 0.07), {
            p: [0, 0.8, sd * 0.69],
            r: [sd * 0.07, 0, 0],
            c: C.BOISD,
            c2: C.BOIS,
            jit: 0.06
          });
          for (const y of [0.62, 1.0]) {
            q.add(K.box(0.05, 0.06, 1.46), {
              p: [sd * (0.5 + (y - 0.6) * 0.08), y, 0],
              c: C.DOR,
              c2: C.DORL,
              ch: 's',
              jit: 0
            });
            q.add(K.box(1.06, 0.06, 0.05), {
              p: [0, y, sd * (0.71 + (y - 0.6) * 0.07)],
              c: C.DOR,
              c2: C.DORL,
              ch: 's',
              jit: 0
            });
          }
        }
        for (const sz of [0.42, -0.42]) {
          q.add(K.cyl(0.035, 0.035, 0.86, 5), { p: [0, 0.33, sz], r: [0, 0, PI / 2], c: C.MARD, jit: 0 });
          for (const sd of [1, -1])
            q.add(K.cyl(0.2, 0.2, 0.07, 10), {
              p: [sd * 0.4, 0.33, sz],
              r: [0, 0, PI / 2],
              c: C.MARD,
              c2: C.MAR,
              jit: 0
            });
        }
        if (plein) {
          q.add(K.box(0.86, 0.3, 1.26), { p: [0, 0.75, 0], c: 0x4a4763, c2: 0x67638a, jit: 0.06 });
          for (let i = 0; i < 5; i++)
            q.add(K.oct(0.14), {
              p: [-0.25 + (i % 3) * 0.25, 1.0, -0.4 + i * 0.2],
              s: [1, 2.2, 1],
              c: ETO,
              c2: ETOL,
              ch: 'g',
              jit: 0
            });
        }
      });
    const zr0 = (ZP + 3.4) * g;
    for (const s of [-1, 1])
      b.add(K.box(0.14, 0.12, ZFR - zr0), { p: [s * 0.7, Fg + 0.06, (zr0 + ZFR) / 2], c: C.DOR, ch: 's', jit: 0 });
    for (let z = zr0 + 0.4; z < ZFR; z += 1.2)
      b.add(K.box(2.0, 0.1, 0.3), { p: [0, Fg + 0.05, z], c: C.BOISD, jit: 0 });
    wagonnet(0, ZWg, 0, false); // la réserve : mine.charge s'y pose (wagon)
    for (let k = 1; k < (L >= 2 ? Math.round(3 * g) : 1); k++) wagonnet(0, ZWg - k * 2.6, 0, true);
    b.add(K.box(1.8, 1.6, 0.4), { p: [0, Fg + 0.8, ZFR - 0.2], c: C.MARD, jit: 0 }); // le heurtoir, avec la plaque de la réserve
    b.add(K.box(2.0, 0.12, 0.5), { p: [0, Fg + 1.66, ZFR - 0.2], c: C.DOR, ch: 's', jit: 0 });
    for (const s of [-1, 1])
      for (let i = 0; i < Math.round(2 * g); i++) CEL.lanterne(b, [s * 4.2, Fg, ZFR - 3 - i * 4.5], or || L >= 2);
    // praticable : le pourtour de la butte, la façade et sa porte, les parois de la galerie et de la salle, le sommet
    const col = [],
      marche = [],
      yb0 = Fg - 0.3,
      RCg = 8 * g;
    AUT.mur(col, -15 * g, -19 * g, 15 * g, -19 * g, 1, yb0, ys);
    AUT.mur(col, -15 * g, -19 * g, -15 * g, 8.5 * g, 1, yb0, ys);
    AUT.mur(col, 15 * g, -19 * g, 15 * g, 8.5 * g, 1, yb0, ys);
    // (22/12) les rochers qui débordent de ce rectangle : on entrait dedans (à l'est, l'escalier passe entre x = 15,4 et 18)
    for (const [x, z, r] of blocs) {
      const R = 0.92 * r * g - 0.9,
        n = Math.ceil((R * TWO) / 1.35);
      for (let i = 0; i < n; i++) {
        const u = x * g + R * Math.sin((i * TWO) / n),
          v = z * g + R * Math.cos((i * TWO) / n);
        if (u < -15 * g || u > 15.4 * g + 4.5 || v < -19 * g || (v > 8.5 * g && u < -9.5 * g))
          col.push([u, v, 0.9, yb0 - 3, (1.4 * r + F) * g]);
      }
    }
    for (const s of [-1, 1]) {
      AUT.mur(col, s * 15 * g, 8.5 * g, s * 9.5 * g, 8.5 * g, 1, yb0, ys);
      AUT.mur(col, s * 9.5 * g, 9.1 * g, s * (3 * g + 0.8), 9.1 * g, 1, yb0, ys);
      AUT.mur(col, s * (2.9 * g + 0.3), 9.1 * g, s * (2.9 * g + 0.3), ZCg + 5.5 * g, 0.8, yb0, ys);
      col.push([s * 5 * g, (ZP + 2.5) * g, 0.9 * g, YIg - 0.3, YIg + 10.5 * g]);
    }
    for (let k = 0; k < 6; k++) col.push([-7 * g + (14 * g * k) / 5, (ZP + 2.5) * g, 0.9, YIg - 0.3, YIg + 10.5 * g]);
    for (let k = 0; k < 44; k++) {
      const a = (k * TWO) / 44;
      if (Math.abs(Math.sin(a)) < (3.4 * g) / RCg && Math.cos(a) > 0) continue;
      col.push([Math.sin(a) * (RCg + 0.3), ZCg + Math.cos(a) * (RCg + 0.3), 0.9, yb0, ys]);
    }
    col.push([0, ZCg - RCg + 3.5 * g, 1.9 * g, YIg - 0.3, YIg + 8 * g]);
    col.push([0, ZFR - 0.2, 1.2, Fg - 0.3, Fg + 2]);
    AUT.mur(col, -7 * g, -12 * g, 7 * g, -12 * g, 0.45, ys - 0.1, ys + 1.1);
    AUT.mur(col, -7.3 * g, -11 * g, -7.3 * g, -1 * g, 0.45, ys - 0.1, ys + 1.1);
    if (L >= 3)
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) col.push([sx * 5 * g, -6 * g + sz * 3 * g, 0.9 * g, ys - 0.1, ys + 25 * g]);
    marche.push([-22 * g, 22 * g, -20 * g, 20 * g, Fg, Fg]);
    marche.push([-7 * g, 7 * g, (ZP - 0.6) * g, (ZP + 3.4) * g, YIg, YIg]);
    marche.push([-2.9 * g, 2.9 * g, ZCg, (ZP + 0.6) * g, YIg, YIg]);
    marche.push(
      [-5.6 * g, 5.6 * g, ZCg - 5.6 * g, ZCg + 5.6 * g, YIg, YIg],
      [-7.5 * g, 7.5 * g, ZCg - 2.4 * g, ZCg + 2.4 * g, YIg, YIg],
      [-2.4 * g, 2.4 * g, ZCg - 7.5 * g, ZCg + 7.5 * g, YIg, YIg]
    );
    marche.push(
      [-5.4 * g, 5.4 * g, ZCg - 5.4 * g, ZCg + 5.4 * g, ys, ys],
      [-7.4 * g, 7.4 * g, ZCg - 2.9 * g, ZCg + 2.9 * g, ys, ys],
      [-2.9 * g, 2.9 * g, ZCg - 7.4 * g, ZCg + 7.4 * g, ys, ys]
    );
    marche.push(...AUT.escalier({ s: 1, xi: 15.4 * g, xb: 7.3 * g, w: 2.6, z0: 10 * g, z1: -9.5 * g, y0: Fg, y1: ys }));
    if (L >= 6) CEL.cristalFl(parts, 975, [0, (topC + 3) * g, -6 * g], 1.2 * g);
    return {
      parts: [
        { name: 'body', b: B0 },
        { name: 'dedans', b: d, parent: 'body' }
      ].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      marche,
      wagon: [0, Fg, ZWg],
      plaque: [0, Fg + 1.22, ZFR - 0.03, 0],
      filon: [0, YIg + 2, (-14 + 3.5) * g + 0.5],
      voir: [
        {
          k: 'wagon',
          a: [
            [1.3, ZWg],
            [-1.3, ZWg]
          ],
          r: 1.25
        },
        {
          k: 'filon',
          a: [
            [2.2, -10.5 * g + 3],
            [-2.2, -10.5 * g + 3],
            [0, -10.5 * g + 3.6]
          ],
          r: 1.3
        }
      ],
      porte: [0, 20 * g + 4],
      lab: [0, (topC + 2) * g, -4 * g],
      rad: 22 * g
    };
  };
  MODELS['vil.mine'] = MODELS['cel.mine'];
}
