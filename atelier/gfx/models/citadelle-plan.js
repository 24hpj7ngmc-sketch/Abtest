// LE PLAN DE LA CITADELLE DES PORTAILS (chantier « citadelle », docs/CITADELLE-CONTRAT.md) : les mesures que partagent le modèle (models/citadelle.js) et l'île
// (src/lobby/citadelle.js : portails, obstacles, sol où l'on marche, colonnes de lumière). Pur : ni three.js, ni le lobby. Ne pas changer une mesure d'un seul côté.
// Repère local : origine = centre de la place des portails, au sol ; +Z = l'avant (la porte, côté village) ; angle a compté depuis +Z vers +X : point = (sin a × r, cos a × r).
// Un portail tourné vers le centre a ry = a + π (le modèle set.portail regarde vers +Z quand ry = 0).
// CITPLAN(n, evo) : n = nombre de portails (de jeux), evo = niveau d'évolution de l'île (1 à 6). La place gardée (save.place) est la PORTE : centre = porte − (sin r, cos r) × Rout.
const CITPLAN = (n, evo) => {
  n = Math.max(0, Math.round(+n) || 0);
  evo = Math.max(1, Math.min(6, Math.round(+evo) || 1));
  // le cercle grandit avec l'évolution (Frédéric, 5/12 : « Diamètre x2 », « avec l'évolution ») : × 1 au niveau 1, × 2 au niveau 6 ; la tour ne dépend que du niveau.
  // Elle grandit vers l'arrière : la porte reste au même endroit. Remparts de 9,5 m de haut ; chemin de ronde de 9 m de large (« rends-les praticables » :
  // on passe devant les portails de l'étage), la cour garde sa taille (le rempart s'épaissit vers l'extérieur).
  const PI = Math.PI,
    s = 1 + (evo - 1) / 5,
    Rin = Math.round(19.5 * s * 10) / 10,
    Rout = Math.round((Rin + 9) * 10) / 10,
    cd = Math.round((Rin - 1.7) * 10) / 10, // la distance des colonnes de lumière au centre (dans la cour, contre le rempart)
    ca = Math.min(0.42, 7.3 / cd), // leur angle : ≈ 7,3 m de part et d'autre de l'axe de la porte
    // les deux grands escaliers, dehors contre le rempart, de part et d'autre de la porte : un palier en bas loin de la porte, le haut au bord du chemin de ronde
    // près de la porte (le parapet extérieur s'ouvre là) ; volée droite de ≥ 14 m (≈ 34°), 3,5 m de large, à 2 m du mur
    er = Math.round((Rout + 2) * 10) / 10,
    eh = Math.asin(Math.min(0.9, 9.5 / er)), // le haut : à ≈ 9,5 m de l'axe (dégage l'arc de triomphe de la porte)
    eb = eh + 2 * Math.asin(Math.min(0.9, 7.2 / er)), // le bas : une corde de 14,4 m plus loin
    P = {
      n,
      evo,
      s, // l'échelle du cercle (1 à 2)
      Rc: Math.round(16 * s * 10) / 10, // la cour : le cercle des portails du rez-de-chaussée (centre des portails)
      Rr: Math.round((Rout - 2.5) * 10) / 10, // le chemin de ronde : le cercle des portails de l'étage (côté extérieur : on passe devant eux)
      Rin, // rayon intérieur du rempart (le bord du chemin de ronde côté cour)
      Rout, // rayon extérieur du rempart = la distance du centre à la porte
      H: 9.5, // hauteur du chemin de ronde (le sol de l'étage)
      porte: { a: 0, w: 6, h: 7 }, // la grande porte : dans l'axe avant, 6 m de large, 7 m sous l'arche ; le chemin de ronde passe au-dessus
      tour: { r: 10, h: [48, 56, 64, 72, 80, 88][evo - 1] }, // la tour du milieu : rayon au sol, hauteur du sommet du cristal (Frédéric, 5/12 : « Tour x2 »)
      // les deux colonnes de lumière (monter / descendre) : dans la cour, juste derrière la porte, contre le rempart ; r = rayon de la colonne
      colonnes: [
        { a: -ca, d: cd, r: 1.5 },
        { a: ca, d: cd, r: 1.5 }
      ],
      // les deux grands escaliers extérieurs : d'un point au sol (angle `bas`, rayon `r`) jusqu'au haut (angle `haut`, rayon `r`, à la hauteur H), largeur `l`
      escaliers: [
        { bas: -eb, haut: -eh, r: er, l: 3.5 },
        { bas: eb, haut: eh, r: er, l: 3.5 }
      ],
      sol: Rout + 7.5, // rayon du sol aplani (sous tout le bâtiment, escaliers et pinacles compris)
      emprise: Rout + 8.5 // rayon de l'emprise : rien d'autre ne se bâtit ni ne pousse dedans (+ le rayon de l'autre objet)
    };
  // les places des portails : 8 au rez-de-chaussée (anneau Rc, en évitant l'avant), puis 10 à l'étage (anneau Rr, en évitant la porte et les colonnes).
  // Ils remplissent d'abord le rez-de-chaussée, en partant du fond (a = π) et en restant symétriques.
  const RDC = 8,
    ETG = 10,
    dR = (2 * PI - 2 * 0.86) / (RDC - 1), // 8 places de a = 0,86 à 2π − 0,86 (37,5° entre deux)
    dE = (2 * PI - 2 * 0.72) / (ETG - 1), // 10 places de a = 0,72 à 2π − 0,72 (≈ 30,8° entre deux) : loin des colonnes de lumière
    rang = (k, d) => {
      const o = [];
      for (let i = 0; i < k; i++) o.push(PI + (i - (k - 1) / 2) * d);
      return o;
    };
  const k0 = Math.min(n, RDC),
    k1 = Math.min(Math.max(0, n - RDC), ETG),
    A = rang(k0, dR)
      .map(a => ({ a, r: P.Rc, y: 0, etage: 0 }))
      .concat(rang(k1, dE).map(a => ({ a, r: P.Rr, y: P.H, etage: 1 })));
  // au-delà de 18 jeux : un 3e anneau à l'étage, plus près du bord (rare ; à revoir s'il arrive)
  for (let i = RDC + ETG; i < n; i++)
    A.push({ a: PI + (i - RDC - ETG - (n - RDC - ETG - 1) / 2) * 0.42, r: P.Rout - 1.2, y: P.H, etage: 1 });
  P.portails = A.map(p => ({
    x: Math.sin(p.a) * p.r,
    z: Math.cos(p.a) * p.r,
    y: p.y,
    ry: p.a + PI,
    a: p.a,
    etage: p.etage,
    // où l'on se réveille en revenant de ce jeu : devant le portail (vers le centre), au même étage : 3,5 m dans la cour (la tour fait 10 m de rayon), 1,9 m sur le chemin de ronde
    reveil: {
      x: Math.sin(p.a) * (p.r - (p.etage ? 1.9 : 3.5)),
      z: Math.cos(p.a) * (p.r - (p.etage ? 1.9 : 3.5)),
      y: p.y
    }
  }));
  P.etages = k1 > 0 || n > RDC ? 2 : 1;
  // ---- la mise en place de ce qui est solide (cour, chemin de ronde, tourelles) : calculée ici, une seule fois, pour que le modèle (qui la dessine) et l'île (qui en fait des obstacles) lisent les mêmes positions
  // P.items : les listes à dessiner ; P.tourelles [{ a, d, r, h }] ; P.obstacles [[x, z, rayon, y0, y1], …] ; P.eau { r0, r1, ponts: [{ a, l }] }
  {
    const TWO = 2 * PI,
      Rc = P.Rc,
      Rin = P.Rin,
      Rout = P.Rout,
      H = P.H,
      RIM = Rin - 1.8,
      NB = Math.round(36 * s),
      rngK = seed => {
        let q = (seed | 0) || 1;
        q = (q * 2654435761) >>> 0 || 1;
        return () => {
          q ^= q << 13;
          q >>>= 0;
          q ^= q >>> 17;
          q ^= q << 5;
          q >>>= 0;
          return q / 4294967296;
        };
      },
      rnd = rngK(501), // le même hasard que le constructeur du modèle (graine 501)
      PL = rang(8, dR).map(a => ({ a, x: Math.sin(a) * Rc, z: Math.cos(a) * Rc })),
      PE = rang(10, dE).map(a => ({ a, x: Math.sin(a) * P.Rr, z: Math.cos(a) * P.Rr })),
      cols = P.colonnes.map(c => [Math.sin(c.a) * c.d, Math.cos(c.a) * c.d]),
      I = { cypres: [], bancs: [], braseros: [], fontaines: [], statues: [], obelisques: [], mats: [], gardiens: [], cypresExt: [], rempart: [], balistes: [] },
      O = [],
      ob = (x, z, r, y0, y1) => O.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, r, y0, y1]);
    const ok = (x, z, m) => {
      const r = Math.hypot(x, z);
      if (r < 15.4 || r > RIM) return false;
      if (z > 0 && Math.abs(x) < 4.2 + m) return false;
      for (const c of cols) if (Math.hypot(x - c[0], z - c[1]) < 3.6 + m) return false;
      for (const p of PL) {
        const sa = Math.sin(p.a),
          ca = Math.cos(p.a),
          t = x * sa + z * ca,
          q = Math.abs(x * ca - z * sa);
        for (const rr of [Rc, Rc - 1.5, Rc - 3, Rc - 4.5]) if (Math.hypot(x - sa * rr, z - ca * rr) < (rr === Rc ? 4.2 : 3.4) + m) return false;
        if (t > 13.5 && t < Rc && q < 2.1 + m) return false;
      }
      return true;
    };
    const pair = (m, fn, rs) => {
      for (const r of rs)
        for (let t = 0.3; t < 1.25; t += 0.06) {
          const x = Math.sin(t) * r,
            z = Math.cos(t) * r;
          if (ok(x, z, m) && ok(-x, z, m)) return fn(x, z), fn(-x, z), true;
        }
      return false;
    };
    const step = 4.4;
    for (let r = 16; r < RIM; r += step) {
      const n = Math.floor((TWO * r) / step);
      for (let j = 0; j < n; j++) {
        const t = (j * TWO) / n + (r % 7) * 0.1,
          x = Math.sin(t) * r,
          z = Math.cos(t) * r,
          q = rnd();
        if (q < 0.42 && ok(x, z, 0.9)) {
          const sc = 0.9 + rnd() * 0.5;
          I.cypres.push({ x, z, s: sc });
          ob(x, z, 0.9 * sc, 0, 6);
        } else if (q < 0.5 && ok(x, z, 0.6)) {
          I.bancs.push({ x, z, ry: t + PI / 2 });
          ob(x, z, 1.3, 0, 0.7);
        } else if (q < 0.56 && ok(x, z, 0.5)) {
          I.braseros.push({ x, z });
          ob(x, z, 0.7, 0, 2.8);
        }
      }
    }
    const nf = [0, 2, 2, 2, 4, 4][evo - 1],
      ns2 = [2, 2, 4, 4, 6, 6][evo - 1],
      no = [0, 2, 2, 2, 4, 4][evo - 1],
      st = (x, z, ry) => (I.statues.push({ x, z, ry }), ob(x, z, 1.1, 0, 6.6));
    for (let i = 0; i < nf / 2; i++) pair(2.4, (x, z) => (I.fontaines.push({ x, z }), ob(x, z, 3.8, 0, 7)), [Rin - 4 - i * 6, Rin - 9 - i * 6, 19 + i * 5]);
    st(-6.2, 15.2, 0.2);
    st(6.2, 15.2, -0.2);
    for (let i = 0; i < (ns2 - 2) / 2; i++) pair(1.8, (x, z) => st(x, z, Math.atan2(-x, -z) + PI), [Rin - 3 - i * 4, Rin - 7 - i * 4]);
    for (let i = 0; i < no / 2; i++) pair(1.6, (x, z) => (I.obelisques.push({ x, z }), ob(x, z, 1.2, 0, 12.7)), [Rin - 3.5 - i * 5, Rin - 8 - i * 5]);
    for (let z = 20; z < RIM - 2; z += 14) for (const sd of [1, -1]) (I.mats.push({ x: sd * 4.2, z }), ob(sd * 4.2, z, 0.3, 0, 6.5));
    const D10 = TWO / NB;
    for (let m = 0; m < NB; m++) {
      const am = m * D10 + 0.05;
      if (Math.abs(((am + PI) % TWO) - PI) < 0.45) continue;
      if (m % 2 === 0) {
        const x = Math.sin(am) * (Rout + 2.4),
          z = Math.cos(am) * (Rout + 2.4);
        I.cypresExt.push({ x, z, s: 1.0 });
        ob(x, z, 0.9, 0, 6);
      }
    }
    for (const sd of [1, -1]) (I.gardiens.push({ x: sd * 14.5, z: Rout + 4.8 }), ob(sd * 14.5, Rout + 4.8, 1.1, 0, 6.6));
    // le chemin de ronde meublé, le long du parapet intérieur
    const kinds = ['brasero', 'banc', 'mat', 'garde', 'bac', 'lanterne', 'banc', 'brasero', 'bac', 'mat', 'lanterne', 'garde'],
      hk = { brasero: [0.7, 2.8], banc: [1.3, 0.8], mat: [0.3, 6.2], garde: [0.9, 3.8], bac: [0.9, 2.4] },
      nI = Math.floor((TWO * (Rin + 1.4)) / 4.6);
    for (let i = 0; i < nI; i++) {
      const a = (i * TWO) / nI + 0.12,
        x = Math.sin(a) * (Rin + 1.5),
        z = Math.cos(a) * (Rin + 1.5);
      if (P.colonnes.some(c => Math.abs((((a - c.a + PI) % TWO) + TWO) % TWO - PI) < 3.2 / Rin + 0.1)) continue;
      const kd = kinds[i % kinds.length];
      I.rempart.push({ k: kd, a, x, z });
      if (hk[kd]) ob(x, z, hk[kd][0], H, H + hk[kd][1]);
    }
    for (const a of evo >= 5 ? [PI / 4, -PI / 4, (3 * PI) / 4, (-3 * PI) / 4] : evo >= 3 ? [PI / 4, -PI / 4] : []) {
      const x = Math.sin(a) * (Rin + 2.4),
        z = Math.cos(a) * (Rin + 2.4);
      I.balistes.push({ a, x, z });
      ob(x, z, 1.4, H, H + 2);
    }
    // les tourelles en bastions : en symétrie, loin des portails de l'étage, des escaliers et de la porte
    const NT = [4, 4, 6, 6, 8, 8][evo - 1],
      rT = [3.5, 3.7, 4, 4.3, 4.7, 5][evo - 1],
      hT = [18, 20, 22, 25, 28, 30][evo - 1],
      eb = Math.abs(P.escaliers[0].bas),
      okT = a => {
        const x = Math.sin(a) * (Rout + 1),
          z = Math.cos(a) * (Rout + 1);
        if (Math.abs((((a + PI) % TWO) + TWO) % TWO - PI) < eb + 0.12 + rT / Rout) return false;
        for (const p of PE) if (Math.hypot(x - p.x, z - p.z) < 6 + rT) return false;
        return true;
      },
      tmin = eb + 0.25 + rT / Rout,
      half = NT / 2;
    P.tourelles = [];
    for (let j = 0; j < half; j++) {
      const t0 = tmin + ((j + 0.5) * (PI - tmin)) / half;
      for (let k = 0; k < 30; k++) {
        const t = t0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.02;
        if (t < tmin || t > PI - 0.05) continue;
        if (okT(t) && okT(-t)) {
          P.tourelles.push({ a: t, d: Rout + 1, r: rT, h: hT }, { a: -t, d: Rout + 1, r: rT, h: hT });
          break;
        }
      }
    }
    for (const q of P.tourelles) ob(Math.sin(q.a) * q.d, Math.cos(q.a) * q.d, q.r * 1.2, 0, q.h);
    O.unshift([0, 0, 10.9, 0, P.tour.h]); // la tour avec son socle
    P.items = I;
    P.obstacles = O;
    P.eau = { r0: 12.2, r1: 14.0, ponts: [0, 1, 2, 3].map(j => ({ a: (j * TWO) / 4, l: 2.7 })) };
  }
  return P;
};
