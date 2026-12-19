// [lobby/bientot-modeles.js] (le livre, lot 3) Les modèles du lot, fabriqués avec le kit (gfx/kit.js) ; ici et pas dans gfx/models/ : l'Atelier ne bouge pas (comme les lots 1 et 2).
// MODELS['l3.chantier'] : un chantier « Bientôt » fait pour SA place (pas de faux bâtiment) : une palissade ronde qui suit le sol, un échafaudage, des pierres taillées, un treuil,
//   le grand panneau (brun #5a4636, le désactivé de la charte) avec son cadenas, et les piquets à fanion qui marquent la place. ctx = { rc : le rayon de la palissade, gros : 0 | 1 | 2,
//   pal : [hauteur du sol sous chaque planche], piq : [[x, z, hauteur]] les piquets, pan : [x, z, hauteur, angle] le panneau, cad : 1 = le cadenas (0 : chantier ouvert, on bâtit),
//   socles : [[x, z, hauteur, angle]] la Place des trophées (des socles vides en cercle, pas de palissade) }. Le devant est vers +Z, l'origine au sol, au milieu.
// MODELS['l3.moulin'], MODELS['l3.serre'] : le Moulin et la Serre céleste ouverts : refaits le 19/12 dans la famille CEL (lobby/batis-cel.js).
// MODELS['l3.mat'] : le mât de la bannière du crew (le drap est peint à part : lobby/bientot-monde.js).
// l3PanneauDims(gros) : la taille et la place du panneau, pour y poser son écriture.
const L3_BRUN = 0x5a4636,
  L3_CREME = 0xf3e6c8;
function l3PanneauDims(gros) {
  const w = [3.4, 4.6, 6.2][gros],
    h = [2.2, 3.0, 4.0][gros],
    bas = [1.5, 1.9, 2.3][gros];
  return { w, h, bas, y: bas + h / 2 };
}
{
  const PI = Math.PI,
    TAU = PI * 2,
    BOIS = [0x8f6236, 0xa87a48, 0x7a5330, 0xb58652],
    PIERRE = [0xd8dde6, 0xc4cddb, 0xe6e9ee, 0xb9c4d6];
  // le grand panneau et son cadenas, posé en (0, 0, 0), l'écriture vers +Z
  const panneau = (b, gros, cad) => {
    const D = l3PanneauDims(gros),
      s = [1.3, 1.7, 2.2][gros];
    b.sym(sd =>
      b.add(K.cyl(0.11 * s, 0.13 * s, D.bas + D.h + 1.6, 6), {
        p: [sd * (D.w / 2 - 0.2), (D.bas + D.h + 0.4) / 2 - 0.6, -0.12],
        c: 0x6e4f33,
        c2: 0x8f6236
      })
    );
    b.add(K.box(D.w, D.h, 0.14), { p: [0, D.y, 0], c: L3_BRUN, jit: 0.02 });
    // le cadre crème
    b.add(K.box(D.w + 0.16, 0.12, 0.2), { p: [0, D.bas + D.h + 0.02, 0], c: L3_CREME, jit: 0 });
    b.add(K.box(D.w + 0.16, 0.12, 0.2), { p: [0, D.bas - 0.02, 0], c: L3_CREME, jit: 0 });
    b.sym(sd => b.add(K.box(0.12, D.h, 0.2), { p: [sd * (D.w / 2 + 0.02), D.y, 0], c: L3_CREME, jit: 0 }));
    // un petit toit de planches
    b.add(K.box(D.w + 0.7, 0.1, 0.9), { p: [0, D.bas + D.h + 0.42, 0.12], r: [0.22, 0, 0], c: 0x7a5330, c2: 0x8f6236 });
    if (cad) {
      // le cadenas, pendu sous le toit, devant le panneau
      const y = D.bas + D.h - 0.05,
        q = 0.5 * s;
      b.add(K.torus(q * 0.34, q * 0.09, 5, 10, PI), {
        p: [0, y + q * 0.42, 0.2],
        r: [PI / 2, 0, 0],
        c: 0x8a8f96,
        jit: 0
      });
      b.sym(sd =>
        b.add(K.cyl(q * 0.09, q * 0.09, q * 0.3, 5), { p: [sd * q * 0.34, y + q * 0.3, 0.2], c: 0x8a8f96, jit: 0 })
      );
      b.add(K.box(q, q * 0.78, q * 0.34), { p: [0, y - q * 0.2, 0.2], c: 0xd9a55a, c2: 0xb07a3a, jit: 0 });
      b.add(K.cyl(q * 0.09, q * 0.09, q * 0.36, 6), {
        p: [0, y - q * 0.12, 0.2],
        r: [PI / 2, 0, 0],
        c: 0x2a2026,
        jit: 0
      });
      b.add(K.box(q * 0.07, q * 0.26, q * 0.36), { p: [0, y - q * 0.3, 0.2], c: 0x2a2026, jit: 0 });
    }
  };
  // un bloc de pierre taillée
  const bloc = (b, x, y, z, ry, i, w) =>
    b.add(K.box(w || 0.95, 0.5, 0.55), {
      p: [x, y + 0.25, z],
      r: [0, ry, 0],
      c: PIERRE[i % 4],
      c2: PIERRE[(i + 1) % 4],
      jit: 0.03
    });
  MODELS['l3.chantier'] = ctx => {
    const rc = ctx.rc || 4,
      gros = ctx.gros || 0,
      b = K.make(7300 + gros * 13 + Math.round(rc * 10)),
      parts = [{ name: 'body', b }];
    // ---- la Place des trophées : des socles vides, en cercle
    if (ctx.socles) {
      ctx.socles.forEach((S, i) =>
        b.group({ p: [S[0], S[2], S[1]], r: [0, S[3], 0] }, () => {
          b.add(K.box(1.9, 1.4, 1.9), { p: [0, -0.4, 0], c: PIERRE[3], c2: PIERRE[1] });
          b.add(K.box(1.5, 1.0, 1.5, 0.9, 0.9), { p: [0, 0.8, 0], c: PIERRE[0], c2: PIERRE[1] });
          b.add(K.box(1.7, 0.2, 1.7), { p: [0, 1.4, 0], c: PIERRE[2], jit: 0.02 });
          // la plaque, encore vide, et un piquet à fanion : la statue viendra
          b.add(K.box(0.8, 0.34, 0.05), { p: [0, 0.85, 0.74], c: L3_BRUN, jit: 0 });
          b.add(K.cyl(0.04, 0.05, 1.1, 5), { p: [0, 2.05, 0], c: 0x6e4f33 });
          b.add(K.box(0.42, 0.26, 0.02), { p: [0.23, 2.42, 0], c: i % 2 ? L3_CREME : L3_BRUN, jit: 0 });
        })
      );
    } else {
      // ---- la palissade : des planches taillées en pointe, tout autour, qui suivent le sol ; une porte barrée devant
      const pal = ctx.pal || [],
        n = pal.length,
        gap = 2 * Math.asin(Math.min(1, 1.7 / rc));
      for (let i = 0; i < n; i++) {
        const a = gap / 2 + (i / Math.max(1, n - 1)) * (TAU - gap),
          h = 2.2 + ((i * 7) % 5) * 0.09;
        b.add(K.box(0.74, h + 1.2, 0.1, 0.35, 1), {
          p: [Math.sin(a) * rc, pal[i] + (h + 1.2) / 2 - 1.2, Math.cos(a) * rc],
          r: [0, a, 0],
          c: BOIS[i % 4],
          c2: BOIS[(i + 2) % 4],
          jit: 0.05
        });
      }
      const y0 = pal.length ? (pal[0] + pal[n - 1]) / 2 : 0;
      // la porte : deux poteaux, deux planches en croix
      b.sym(sd =>
        b.add(K.cyl(0.13, 0.15, 4.2, 6), {
          p: [sd * 1.62, y0 + 0.9, rc * Math.cos(gap / 2)],
          c: 0x5e3f22,
          c2: 0x6e4f33
        })
      );
      b.sym(sd =>
        b.add(K.box(3.5, 0.16, 0.07), {
          p: [0, y0 + 1.15, rc * Math.cos(gap / 2) + 0.02 * sd],
          r: [0, 0, sd * 0.5],
          c: BOIS[1],
          c2: BOIS[0]
        })
      );
      // ---- l'échafaudage : des perches, deux ou trois planchers, des croisillons, une échelle
      const sx = Math.min(rc * 0.42, [2.4, 3.2, 4.8][gros]),
        sz = sx * 0.72,
        et = 2 + gros,
        H = et * 2.3;
      b.sym(sd =>
        [-1, 1].forEach(sz1 =>
          b.add(K.cyl(0.07, 0.085, H + 3.4, 5), {
            p: [sd * sx, (H + 0.6) / 2 - 1.4, sz1 * sz],
            c: BOIS[0],
            c2: BOIS[2]
          })
        )
      );
      for (let e = 1; e <= et; e++) {
        const y = e * 2.3;
        for (let i = -1; i <= 1; i++)
          b.add(K.box(sx * 2 + 0.5, 0.07, sz * 0.62), {
            p: [0, y, i * sz * 0.66],
            c: BOIS[(e + i + 4) % 4],
            c2: BOIS[(e + 2) % 4],
            jit: 0.04
          });
        b.sym(sd => b.add(K.box(sx * 2 + 0.3, 0.07, 0.07), { p: [0, y + 0.95, sd * sz], c: BOIS[2] }));
        const L = Math.hypot(sx * 2, 2.3);
        b.add(K.box(L, 0.06, 0.06), {
          p: [0, y - 1.15, -sz - 0.05],
          r: [0, 0, (e % 2 ? 1 : -1) * Math.atan2(2.3, sx * 2)],
          c: BOIS[2]
        });
      }
      // l'échelle, appuyée devant
      b.group({ p: [sx * 0.55, 0, sz + 0.75], r: [-0.3, 0, 0] }, () => {
        b.sym(sd => b.add(K.box(0.06, 2.9, 0.06), { p: [sd * 0.24, 1.3, 0], c: BOIS[1] }));
        for (let i = 0; i < 7; i++) b.add(K.box(0.5, 0.045, 0.045), { p: [0, 0.3 + i * 0.36, 0], c: BOIS[3], jit: 0 });
      });
      // ---- le mur commencé : un premier rang de pierres taillées, un deuxième à moitié
      const mx = sx - 0.35,
        mz = sz - 0.3,
        nx = Math.max(2, Math.round((mx * 2) / 1.0)),
        nz = Math.max(1, Math.round((mz * 2) / 1.0));
      let ib = 0;
      for (let r = 0; r < 2 + (gros > 0 ? 1 : 0); r++) {
        for (let i = 0; i < nx; i++) {
          const x = -mx + ((i + 0.5 + (r % 2) * 0.3) / nx) * mx * 2;
          if (r === 0 || (i + r) % 3) bloc(b, x, r * 0.5 - 0.5 * (r === 0), -mz, 0, ib++, (mx * 2) / nx - 0.04);
          if (r === 0 || (i * 2 + r) % 3 === 0)
            bloc(b, x, r * 0.5 - 0.5 * (r === 0), mz, 0, ib++, (mx * 2) / nx - 0.04);
        }
        for (let i = 0; i < nz; i++) {
          const z = -mz + ((i + 0.5) / nz) * mz * 2;
          if (r < 2) bloc(b, -mx, r * 0.5 - 0.5 * (r === 0), z, PI / 2, ib++, (mz * 2) / nz - 0.04);
          if (r === 0) bloc(b, mx, -0.5, z, PI / 2, ib++, (mz * 2) / nz - 0.04);
        }
      }
      // le premier rang est à demi enterré : on en rajoute un au niveau du sol
      for (let i = 0; i < nx; i++) {
        const x = -mx + ((i + 0.5) / nx) * mx * 2;
        bloc(b, x, 0, -mz, 0, ib++, (mx * 2) / nx - 0.04);
        if (i !== Math.floor(nx / 2)) bloc(b, x, 0, mz, 0, ib++, (mx * 2) / nx - 0.04);
      }
      // ---- le tas de pierres taillées et les outils, entre l'échafaudage et la palissade
      const tx = -(sx + (rc - sx) * 0.5),
        tz = rc * 0.12;
      if (rc - sx > 1.5) {
        [
          [0, 0, 0],
          [0, 0, 0.62],
          [0, 0, -0.62],
          [0, 0.5, 0.31],
          [0, 0.5, -0.31],
          [0, 1.0, 0]
        ].forEach((q, i) => bloc(b, tx + q[0], q[1], tz + q[2], PI / 2 + (i % 2) * 0.06, i + 1, 0.9));
        // deux tonneaux, une caisse, des planches
        const ox = sx + (rc - sx) * 0.5;
        b.add(K.cyl(0.36, 0.36, 0.9, 8), { p: [ox, 0.45, -rc * 0.2], c: 0x8f6236, c2: 0x6e4f33 });
        b.add(K.cyl(0.32, 0.32, 0.8, 8), { p: [ox - 0.2, 0.4, -rc * 0.2 + 0.8], c: 0x7a5330, c2: 0x6e4f33 });
        b.add(K.box(0.8, 0.7, 0.8), { p: [ox - 0.1, 0.35, rc * 0.25], r: [0, 0.4, 0], c: 0xb58652, c2: 0x8f6236 });
        for (let i = 0; i < 4; i++)
          b.add(K.box(0.24, 0.06, 2.6), {
            p: [-0.5 + i * 0.3, 0.06 + (i % 2) * 0.07, -(sz + (rc - sz) * 0.55)],
            r: [0, 1.5 + i * 0.03, 0],
            c: BOIS[i]
          });
      }
      // ---- le treuil : une potence en haut de l'échafaudage, une corde, une pierre qui pend et qui tourne doucement
      b.add(K.box(sx * 2 + 2.4, 0.14, 0.14), { p: [0.9, H + 1.5, 0], c: BOIS[2] });
      b.add(K.box(0.1, 1.6, 0.1), { p: [-sx, H + 0.8, 0], c: BOIS[2] });
      b.add(K.box(0.1, 1.6, 0.1), { p: [sx, H + 0.8, 0], c: BOIS[2] });
      const t = K.make(7361 + gros),
        lc = H - 1.2;
      t.group({ p: [sx + 1.6, H + 1.42, 0] }, () => {
        t.add(K.cyl(0.025, 0.025, lc, 4), { p: [0, -lc / 2, 0], c: 0xc9b07a, jit: 0 });
        t.add(K.box(0.9, 0.5, 0.55), { p: [0, -lc - 0.25, 0], c: PIERRE[0], c2: PIERRE[1], jit: 0.02 });
        t.add(K.box(0.96, 0.05, 0.08), { p: [0, -lc - 0.02, 0], c: 0xc9b07a, jit: 0 });
      });
      parts.push({
        name: 'treuil',
        b: t,
        pivot: [sx + 1.6, H + 1.42, 0],
        anim: [
          { k: 'rot', axis: 'z', amp: 0.035, sp: 0.9 },
          { k: 'rot', axis: 'y', amp: 0.5, sp: 0.35 }
        ]
      });
    }
    // ---- le grand panneau
    const P = ctx.pan || [0, rc + 3, 0, 0];
    b.group({ p: [P[0], P[2], P[1]], r: [0, P[3], 0] }, () => panneau(b, gros, ctx.cad !== 0));
    // ---- les piquets à fanion, autour de la place
    (ctx.piq || []).forEach((q, i) => {
      b.add(K.cyl(0.045, 0.06, 1.9, 5), { p: [q[0], q[2] + 0.55, q[1]], c: 0x6e4f33 });
      b.add(K.box(0.5, 0.3, 0.025), { p: [q[0] + 0.27, q[2] + 1.3, q[1]], c: i % 2 ? L3_CREME : L3_BRUN, jit: 0 });
    });
    return { parts, bake: { ground: 0.1, groundH: 0.6 } };
  };
  // le mât de la bannière du crew : un socle de pierre, un haut mât, une vergue dorée ; le drap est posé par lobby/bientot-monde.js
  MODELS['l3.mat'] = () => {
    const b = K.make(7421);
    b.add(K.cyl(0.6, 0.8, 1.8, 8), { p: [0, -0.3, 0], c: 0xc4cddb, c2: 0xd8dde6 });
    b.add(K.cyl(0.08, 0.13, 10.4, 6), { p: [0, 5.2, 0], c: 0x6e4f33, c2: 0x8f6236 });
    b.add(K.oct(0.24), { p: [0, 10.75, 0], s: [1, 1.6, 1], c: 0xffcf5a, jit: 0 });
    b.add(K.cyl(0.045, 0.045, 2.5, 5), { p: [1.15, 9.9, 0], r: [0, 0, PI / 2], c: 0xffcf5a, jit: 0 });
    b.add(K.sph(0.09, 6, 4), { p: [2.42, 9.9, 0], c: 0xffcf5a, jit: 0 });
    return { parts: [{ name: 'body', b }], bake: { ground: 0.1, groundH: 0.6 } };
  };
}
