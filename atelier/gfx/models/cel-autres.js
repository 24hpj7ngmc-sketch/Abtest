// LES AIDES DE PRATICABILITÉ de la Taverne, du Musée, du Marchand et de la Mine d'étoiles célestes (chantier « géants », agent « autres »).
// Ce fichier ne dessine rien : il fabrique ce que rend la recette en plus du dessin, dans le repère du modèle (origine au sol, au centre ; la porte vers +Z).
//   col   : des cercles [x, z, r, y0, y1] : ils ne bloquent le joueur qu'entre les hauteurs y0 et y1 (les murs ne gênent donc pas sur la terrasse, les meubles ne gênent pas au sol d'en haut) ;
//   marche : des rectangles [x0, x1, z0, z1, hauteur en z0, hauteur en z1] : le sol dedans, le perron, chaque volée d'escalier, les paliers, les ponts, la terrasse.
// Les mesures de monte() recopient celles de CEL.escalier / CEL.escalier2 / CEL.monte (cel-commun.js) : si l'un change, l'autre aussi.
const AUT = (() => {
  // une rangée de cercles serrés de (x0, z0) à (x1, z1) : un mur droit (r : le rayon ; y0, y1 : les hauteurs où il bloque)
  const mur = (col, x0, z0, x1, z1, r, y0, y1) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(1, Math.ceil(L / (r * 1.5)));
    for (let i = 0; i <= n; i++) col.push([x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r, y0, y1]);
  };
  // le contour d'un rectangle ; sans : les côtés laissés ouverts ('g' x0, 'd' x1, 'f' z1, 'a' z0)
  const cadre = (col, x0, x1, z0, z1, r, y0, y1, sans) => {
    sans = sans || '';
    if (!sans.includes('a')) mur(col, x0, z0, x1, z0, r, y0, y1);
    if (!sans.includes('f')) mur(col, x0, z1, x1, z1, r, y0, y1);
    if (!sans.includes('g')) mur(col, x0, z0, x0, z1, r, y0, y1);
    if (!sans.includes('d')) mur(col, x1, z0, x1, z1, r, y0, y1);
  };
  // une volée droite : de (z0, y0) à (z1, y1), le long de z, entre x = xa et xb ; le rectangle veut z0 < z1 (la hauteur « en z0 » est celle du petit z)
  const volee = (xa, xb, z0, z1, y0, y1) =>
    z0 <= z1
      ? [Math.min(xa, xb), Math.max(xa, xb), z0, z1, y0, y1]
      : [Math.min(xa, xb), Math.max(xa, xb), z1, z0, y1, y0];
  // un escalier de CEL.escalier : la volée, le palier, le pont jusqu'au bâtiment (o.xb)
  const escalier = o => {
    const { s, xi, xb, w, z0, z1, y0, y1 } = o,
      xc = xi + (s * w) / 2,
      dz = Math.sign(z1 - z0),
      zl = z1 + dz * 1.1,
      R = [volee(xi, xi + s * w, z0, z1, y0, y1)];
    R.push([xc - (w + 0.4) / 2, xc + (w + 0.4) / 2, zl - 1.1, zl + 1.1, y1, y1]);
    if (xb !== undefined) R.push([Math.min(xi, xb) - 0.1, Math.max(xi, xb) + 0.1, zl - 1.2, zl + 1.2, y1, y1]);
    return R;
  };
  // deux volées côte à côte (CEL.escalier2) : aller jusqu'au palier du milieu, retour jusqu'en haut, le pont part du bout de la seconde
  const escalier2 = o => {
    const { s, xi, w, z0, z1, y0, y1 } = o,
      ym = (y0 + y1) / 2,
      dz = Math.sign(z1 - z0),
      x2 = xi + s * (w + 0.3),
      x2c = x2 + (s * w) / 2,
      zl = z1 + dz * 1.1;
    return escalier({ s, xi, w, z0, z1, y0, y1: ym }).concat(
      [[x2c - (w + 0.4) / 2, x2c + (w + 0.4) / 2, zl - 1.1, zl + 1.1, ym, ym]],
      escalier({ s, xi: x2, xb: o.xb, w, z0: z1, z1: z0, y0: ym, y1 })
    );
  };
  // CEL.monte : une volée si la pente reste douce, sinon deux
  const monte = o => ((o.y1 - o.y0) / Math.abs(o.z1 - o.z0) > 0.8 ? escalier2 : escalier)(o);
  // le perron d'un socle (CEL.socle) : les marches devant, de la hauteur F au sol, du côté +Z ; (zf : le bord avant du socle, pw : la largeur du perron)
  const perron = (zf, pw, F) => {
    const n = Math.max(2, Math.ceil(F / 0.35));
    return [-pw / 2 - n * 0.4, pw / 2 + n * 0.4, zf, zf + n * 0.75, F, 0];
  };
  return { mur, cadre, volee, escalier, escalier2, monte, perron };
})();
