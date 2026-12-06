// =====================================================================================================================
// MAIN EN 3D (main.3d) : la version lissée des Mains de Braise (braise-mains.js), demandée le 06/12 comme un modèle à part ;
// les Mains de Braise restent telles quelles. Faite d'après le croquis de main du dessinateur du 06/12 (divers/braise-main-droite.jpg),
// et sa main gauche, le même croquis en miroir (divers/braise-main-gauche.jpg). C'est la main elle-même, sans l'armure :
// l'armure par-dessus, c'est lui qui la dessinera. Sert à préparer les mains articulées de Braise en armure.
// Le croquis : une paume carrée, quatre jointures rondes, quatre doigts de trois segments au bout arrondi, un pouce de deux.
// Les mesures viennent du dessin (1 pixel = 0,155 mm : 19 cm du poignet au bout du majeur, une main d'un personnage de 1,70 m).
// Lissées le 06/12 (sa demande) : surfaces sans facettes, doigts d'une seule coulée, paume aux bords arrondis.
// En 3D : les deux mains côte à côte, dos de la main vers −Z ; chaque segment est une pièce qui tourne à son articulation
// (pivot), accrochée au segment d'avant : les doigts se ferment en poing puis se rouvrent, en vague, l'un après l'autre.
// =====================================================================================================================
{
  const K_PX = 0.000155,
    PEAU = 0xe6c59b,
    EP = 0.026;
  // un point du dessin (pixels de la main droite) → repère de la main (x vers la droite du dessin, y vers le haut, poignet à y = 0)
  const px = (x, y) => [(x - 870) * K_PX, (1540 - y) * K_PX];
  // (06/12, sa demande : sans les boules à la base des doigts ni les bosses des jointures : le doigt part de la paume)
  // les doigts : x du milieu à la base, puis base, deux articulations et bout (y du dessin), x du bout, largeur (pixels)
  const DOIGTS = [
    { x0: 660, ys: [1010, 825, 595, 365], x1: 655, l: 118 },
    { x0: 858, ys: [1010, 820, 575, 318], x1: 858, l: 116 },
    { x0: 1050, ys: [1010, 830, 600, 432], x1: 1050, l: 112 },
    { x0: 1198, ys: [1040, 850, 680, 555], x1: 1238, l: 104 },
  ];
  // le pouce : base, articulation, bout (x, y du dessin), largeur
  const POUCE = {
    pts: [
      [585, 1330],
      [478, 1120],
      [318, 952],
    ],
    l: 92,
  };
  const parts = [];
  // un segment de doigt (pièce animée) : de a à b (repère de la main), largeur l ; bout arrondi si dernier
  const segment = (b, a, c, l, dernier, premier) => {
    const dx = c[0] - a[0],
      dy = c[1] - a[1],
      L = Math.hypot(dx, dy),
      rz = -Math.atan2(dx, dy),
      r = l / 2,
      lisse = { s: [1, 1, 0.82], c: PEAU, flat: false, jit: 0 };
    // le segment : un cylindre rond, d'une seule couleur (pas de dégradé : pas de couture entre les pièces)
    const bas = premier ? 0.005 : 0;
    b.add(K.cyl(r * 0.96, r, L + bas, 12), {
      ...lisse,
      p: [
        a[0] + ((dx / L) * (L - bas)) / 2,
        a[1] + ((dy / L) * (L - bas)) / 2,
        0,
      ],
      r: [0, 0, rz],
    });
    // l'articulation au pied du segment : une boule de la même largeur (le doigt reste d'une seule coulée quand il plie)
    if (!premier) b.add(K.sph(r, 12, 8), { ...lisse, p: [a[0], a[1], 0] });
    // le bout du doigt, arrondi
    if (dernier)
      b.add(K.sph(r * 0.96, 12, 8), { ...lisse, p: [c[0], c[1], 0] });
  };
  // une main : sd = 1 (droite, comme le dessin) ou −1 (gauche, en miroir), ox = sa place en x ; nm = préfixe des pièces
  const main = (sd, ox, nm, graine) => {
    const P = (x, y) => {
      const q = px(x, y);
      return [ox + sd * q[0], q[1] + 1.1];
    };
    const paume = K.make(graine);
    // la paume carrée, la racine du pouce (les ronds des jointures du croquis étaient des repères : pas de pièce)
    const B = P(870, 1540),
      H = P(870, 1060);
    // la paume : une plaque aux bords nets, comme sur son dessin (06/12 : sans le bourrelet des bords arrondis)
    const PW = 560 * K_PX,
      PH = (1540 - 1060) * K_PX,
      R = EP / 2,
      cy = (B[1] + H[1]) / 2,
      lisse = { c: PEAU, flat: false, jit: 0 };
    // (06/12) côté pouce, la paume s'arrête au ras de l'index (x 600 du dessin) ; côté petit doigt, elle va jusqu'à lui (x 1234)
    const G = P(600, 1060),
      D = P(1234, 1060);
    paume.add(K.box(Math.abs(D[0] - G[0]), PH + EP, EP), {
      ...lisse,
      p: [(G[0] + D[0]) / 2, cy, 0],
    });
    parts.push({ name: nm, b: paume });
    // les quatre doigts : trois pièces chacun, accrochées l'une à l'autre ; elles se plient vers la paume (+Z), en vague
    DOIGTS.forEach((d, i) => {
      let parent = nm;
      for (let s = 0; s < 3; s++) {
        const xa =
            d.x0 + (d.x1 - d.x0) * ((d.ys[0] - d.ys[s]) / (d.ys[0] - d.ys[3])),
          xb =
            d.x0 +
            (d.x1 - d.x0) * ((d.ys[0] - d.ys[s + 1]) / (d.ys[0] - d.ys[3])),
          a = P(xa, d.ys[s]),
          c = P(xb, d.ys[s + 1]),
          b = K.make(graine + 10 + i * 3 + s),
          nom = nm + ".d" + i + "." + s;
        segment(b, a, c, d.l * K_PX, s === 2, s === 0);
        parts.push({
          name: nom,
          b,
          parent,
          pivot: [a[0], a[1], 0],
          anim: [
            {
              k: "rot",
              axis: "x",
              base: 0.5 + 0.08 * s,
              amp: 0.5 + 0.08 * s,
              sp: 1.1,
              ph: -0.35 * i - PI_2,
            },
          ],
        });
        parent = nom;
      }
    });
    // le pouce : deux pièces ; il se replie vers les doigts (dans le plan de la main) et un peu vers la paume
    let parent = nm;
    for (let s = 0; s < 2; s++) {
      const a = P(...POUCE.pts[s]),
        c = P(...POUCE.pts[s + 1]),
        b = K.make(graine + 30 + s),
        nom = nm + ".p." + s;
      segment(b, a, c, POUCE.l * K_PX, s === 1, s === 0);
      // la palmure (06/12, d'après la photo de sa main) : une peau plate entre le pouce et le côté de la paume,
      // à la place de la boule de la racine du pouce ; elle suit le pouce
      if (s === 0) {
        const E = P(592, 1150),
          W = [c, E, a].map((q) => [q[0], q[1]]);
        b.group({ p: [0, 0, EP * 0.38] }, (g) =>
          g.add(K.prism(sd > 0 ? W : W.slice().reverse(), EP * 0.76), {
            r: [-Math.PI / 2, 0, 0],
            c: PEAU,
            ch: "s",
            flat: false,
            jit: 0,
          }),
        );
      }
      parts.push({
        name: nom,
        b,
        parent,
        pivot: [a[0], a[1], 0],
        anim: [
          {
            k: "rot",
            axis: "z",
            base: -sd * 0.35,
            amp: -sd * 0.35,
            sp: 1.1,
            ph: 0.35 - PI_2,
          },
          {
            k: "rot",
            axis: "x",
            base: 0.3,
            amp: 0.3,
            sp: 1.1,
            ph: 0.35 - PI_2,
          },
        ],
      });
      parent = nom;
    }
  };
  const PI_2 = Math.PI / 2;
  MODELS["main.3d"] = () => {
    parts.length = 0;
    main(-1, -0.14, "gauche", 3601);
    main(1, 0.14, "droite", 3651);
    return {
      parts: parts.slice(),
      bake: { ground: 0, map: { s: "m" } },
      scale: 1,
    };
  };
  MODELS["main.3d"].nom = "Main en 3D";
  MODELS["main.3d"].court = "Main en 3D";
  MODELS["main.3d"].ref = 0;
  MODELS["main.3d"].sol = 0;
  MODELS["main.3d"].az = 180;
  MODELS["main.3d"].el = 10;
  MODELS["main.3d"].dessins = [
    "divers/braise-main-droite.jpg",
    "divers/braise-main-gauche.jpg",
  ];
  MODELS["main.3d"].origine = {
    de: "main",
    dessin: "divers/braise-main-droite.jpg",
  };
  MODELS["main.3d"].categorie = "Créatures";
}
