// (géants, 6/12/2026) LES AIDES « PRATICABLE » des géants célestes : de quoi remplir `col` (cercles qui arrêtent) et `marche` (sols, rampes, escaliers, terrasses)
// à partir des mêmes mesures que le dessin. Repère du modèle (origine au sol au centre, la porte vers +Z). Après cel-commun.js.
// col : [x, z, r] (arrête à toute hauteur) ou [x, z, r, ymin, ymax] (arrête seulement qui se tient entre ymin et ymax : repère du modèle, le jeu y ajoute la hauteur du bâtiment) ;
// un mur qu'on longe dehors est un rang de cercles serrés ; un mur sur lequel on marche (terrasse, chemin de ronde) donne ymax = le haut du garde-corps, il arrête sur la terrasse aussi.
// marche : [x0, x1, z0, z1, hauteur en z0, hauteur en z1] (le jeu rampe de l'une à l'autre le long de z) ; [x, z, R, y] un disque ; [x, z, r0, r1, y] une couronne ;
// [x, z, r0, r1, y, a0, da, dy] un secteur de couronne qui monte (l'escalier tournant du palais).
const PRAT = (() => {
  const PI = Math.PI;
  // un rang de cercles de (x0, z0) à (x1, z1), rayon r, tous les 1,5 r ; y = [ymin, ymax] ; sauf(x, z) vrai : pas de cercle ici (une porte, un passage)
  const mur = (col, x0, z0, x1, z1, r, y, sauf) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(1, Math.ceil(L / (r * 1.5)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n,
        z = z0 + ((z1 - z0) * i) / n;
      if (sauf && sauf(x, z)) continue;
      col.push(y ? [x, z, r, y[0], y[1]] : [x, z, r]);
    }
  };
  // le contour d'un rectangle (x0, x1, z0, z1) ; ouvert : les côtés laissés libres ('f' z1, 'a' z0, 'g' x0, 'd' x1)
  const cadre = (col, x0, x1, z0, z1, r, y, sauf, ouvert) => {
    ouvert = ouvert || '';
    if (!ouvert.includes('a')) mur(col, x0, z0, x1, z0, r, y, sauf);
    if (!ouvert.includes('f')) mur(col, x0, z1, x1, z1, r, y, sauf);
    if (!ouvert.includes('g')) mur(col, x0, z0, x0, z1, r, y, sauf);
    if (!ouvert.includes('d')) mur(col, x1, z0, x1, z1, r, y, sauf);
  };
  // un cercle plein (une tour, une colonne, un socle) : un seul cercle
  const rond = (col, x, z, R, y) => col.push(y ? [x, z, R, y[0], y[1]] : [x, z, R]);
  // un anneau de cercles sur le cercle de rayon R (un mur rond), n tous les 1,5 r ; sauf(x, z) : une porte
  const anneau = (col, cx, cz, R, r, y, sauf) => {
    const n = Math.max(6, Math.ceil((2 * PI * R) / (r * 1.5)));
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        x = cx + Math.sin(a) * R,
        z = cz + Math.cos(a) * R;
      if (sauf && sauf(x, z)) continue;
      col.push(y ? [x, z, r, y[0], y[1]] : [x, z, r]);
    }
  };
  // un disque praticable (un socle rond) : des bandes de largeur pas, chacune aussi large que le disque l'autorise à son bord le plus loin
  const disque = (marche, cx, cz, R, y) => marche.push([cx, cz, R, y]);
  // une couronne plate (chemin de ronde rond) : [x, z, r0, r1, y]
  const couronne = (marche, cx, cz, r0, r1, y) => marche.push([cx, cz, r0, r1, y]);
  // une rampe : [x0, x1, z0, z1, yz0, yz1] (z0 < z1)
  const rampe = (marche, x0, x1, za, zb, ya, yb) =>
    za < zb ? marche.push([x0, x1, za, zb, ya, yb]) : marche.push([x0, x1, zb, za, yb, ya]);
  // un sol plat
  const sol = (marche, x0, x1, z0, z1, y) => marche.push([x0, x1, z0, z1, y, y]);
  // le perron du socle (CEL.socle : des marches de 0,75 m de profondeur, de hauteur h = F / n, de plus en plus larges de 0,8 m) à partir de z = zf (le bord du socle) :
  // trois rampes, chacune aussi large que sa marche la plus basse
  const perron = (marche, F, pw, zf) => {
    const n = Math.max(2, Math.ceil(F / 0.35)),
      h = F / n,
      k = 3;
    for (let j = 0; j < k; j++) {
      const i0 = Math.floor((n * j) / k),
        i1 = Math.floor((n * (j + 1)) / k),
        hw = (pw + (i1 - 1) * 0.8) / 2;
      marche.push([-hw, hw, zf + 0.75 * i0, zf + 0.75 * i1, F - i0 * h + h * 0.4, F - i1 * h + h * 0.4]);
    }
    return { n, h, zfin: zf + 0.75 * n, hw: (pw + (n - 1) * 0.8) / 2 };
  };
  // l'escalier dehors de cel-commun (CEL.monte : une volée, ou deux si la pente dépasse 0,8) : les sols qu'on y marche et les cercles qui l'arrêtent sur les côtés (sauf là où on le prend).
  // o : les mêmes champs que CEL.monte ({ s, xi, xb, w, z0, z1, y0, y1 }) ; r : rayon des cercles de côté ; garde : y du garde-corps au bout (y1 + 1,4 par défaut)
  const monte = (col, marche, o) => {
    const { s, xi, xb, w, z0, z1, y0, y1 } = o,
      r = o.r || 0.9,
      dz = Math.sign(z1 - z0),
      deux = (y1 - y0) / Math.abs(z1 - z0) > 0.8,
      ym = (y0 + y1) / 2,
      xs = (x, ww) => (s > 0 ? [x, x + ww] : [x - ww, x]);
    // une volée de (za, ya) à (zb, yb) dans la bande [xa, xb2] ; les cercles de ses deux côtés, plus bas que la volée de 1 m (on la monte sans être arrêté, on ne passe pas à côté)
    const volee = (xa, xb2, za, ya, zb, yb, cote) => {
      rampe(marche, xa, xb2, za, zb, ya, yb);
      const L = Math.abs(zb - za),
        n = Math.max(1, Math.ceil(L / (r * 1.4)));
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          z = za + (zb - za) * t,
          y = ya + (yb - ya) * t;
        for (const x of cote || [xa - r * 0.4, xb2 + r * 0.4]) col.push([x, z, r, -3, y - 1.0]);
      }
    };
    const [a0, a1] = xs(xi, w);
    if (!deux) {
      volee(a0, a1, z0, y0, z1, y1);
      const zl = z1 + dz * 1.1;
      // le palier sur sa pile, puis le pont jusqu'au bâtiment
      const zlo = Math.min(z1, z1 + dz * 2.2),
        zhi = Math.max(z1, z1 + dz * 2.2);
      sol(marche, a0 - 0.2, a1 + 0.2, zlo, zhi, y1);
      if (xb !== undefined) sol(marche, Math.min(xi, xb) - 0.1, Math.max(xi, xb) + 0.1, zlo, zhi, y1);
      rond(col, (a0 + a1) / 2, zl, w * 0.5 + 1.2, [-3, y1 - 0.5]);
      return { zl, xp: (a0 + a1) / 2 };
    }
    // deux volées : l'aller contre le bâtiment (xi), le palier, le retour dehors (xi + s (w + 0,3))
    volee(a0, a1, z0, y0, z1, ym, [s > 0 ? a0 - r * 0.4 : a1 + r * 0.4]);
    const xi2 = xi + s * (w + 0.3),
      [b0, b1] = xs(xi2, w),
      zlo = Math.min(z1, z1 + dz * 2.2),
      zhi = Math.max(z1, z1 + dz * 2.2);
    sol(marche, Math.min(a0, b0) - 0.2, Math.max(a1, b1) + 0.2, zlo, zhi, ym);
    rond(col, (Math.min(a0, b0) + Math.max(a1, b1)) / 2, z1 + dz * 1.1, w + 1.4, [-3, ym - 0.5]);
    volee(b0, b1, z1, ym, z0, y1, [s > 0 ? b1 + r * 0.4 : b0 - r * 0.4]);
    const zlo2 = Math.min(z0, z0 - dz * 2.2),
      zhi2 = Math.max(z0, z0 - dz * 2.2);
    if (xb !== undefined) {
      // le pont part du bout de la 2e volée : de son bord à xb
      sol(marche, Math.min(xi2, xb) - 0.1, Math.max(xi2 + s * w, xb) + 0.1, zlo2, zhi2, y1);
      sol(marche, Math.min(b0, b1) - 0.1, Math.max(b0, b1) + 0.1, zlo2, zhi2, y1);
    }
    return { zl: z0 - dz * 1.1, xp: (b0 + b1) / 2 };
  };
  // (palais) un secteur de couronne qui monte (escalier tournant, palier) : [x, z, r0, r1, y, a0, da, dy] ; l'angle a = atan2(x − cx, z − cz) (de +z vers +x),
  // la hauteur monte de dy entre a0 et a0 + da (dy = 0 : un palier plat)
  const secteur = (marche, cx, cz, r0, r1, y, a0, da, dy) => marche.push([cx, cz, r0, r1, y, a0, da, dy || 0]);
  // la hauteur d'un secteur à (x, z), ou -1e9 hors de lui (le même calcul que walkAt)
  const hautSecteur = (q, x, z) => {
    const dx = x - q[0],
      dz = z - q[1],
      d = Math.hypot(dx, dz);
    if (d < q[2] || d > q[3]) return -1e9;
    let t = Math.atan2(dx, dz) - q[5];
    t = ((t % (2 * PI)) + 2 * PI) % (2 * PI);
    return t <= q[6] ? q[4] + (q[7] * t) / (q[6] || 1) : -1e9;
  };
  // la hauteur du sol d'un modèle à (x, z) selon marche (le même calcul que walkAt, sans le terrain) ; rend -1e9 s'il n'y a rien. Sert aux tests.
  const hautMarche = (marche, x, z, y) => {
    let h = -1e9;
    for (const q of marche) {
      let v = -1e9;
      if (q.length === 8) v = hautSecteur(q, x, z);
      else if (q.length === 4) v = Math.hypot(x - q[0], z - q[1]) < q[2] ? q[3] : -1e9;
      else if (q.length === 5) {
        const dd = Math.hypot(x - q[0], z - q[1]);
        v = dd >= q[2] && dd <= q[3] ? q[4] : -1e9;
      } else if (x > q[0] && x < q[1] && z > q[2] && z < q[3]) v = q[4] + ((q[5] - q[4]) * (z - q[2])) / (q[3] - q[2]);
      if (v - y < 1.4 && v > h) h = v;
    }
    return h;
  };
  return {
    PI,
    mur,
    cadre,
    rond,
    anneau,
    disque,
    couronne,
    rampe,
    sol,
    perron,
    monte,
    secteur,
    hautSecteur,
    hautMarche
  };
})();
