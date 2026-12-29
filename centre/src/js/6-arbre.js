// L'arbre (29/12, son choix « l'éclatement », comme son dessin) : Synapse au milieu, les projets autour (les onglets), puis leurs sujets, puis les dossiers,
// étapes et fichiers. Les bulles, leurs mouvements et Synapse n'ont pas changé : seule leur place est décidée ici.
// Rien n'est inventé : un projet n'existe que s'il a un sujet ; un sujet est une fiche de mémoire ou un chantier. Toucher un étage l'ouvre, toucher une
// feuille ouvre son vrai contenu ; toucher Synapse referme. ARB.chemin : les étages ouverts, par leur clé.
const ARB = { chemin: [], N: [], projets: [], x: 0, y: 0, sx: 0, sy: 0, zone: null, t: 0 };
const nomSujet = m => (simple(nomChantier(m)) === simple(MOI) ? 'Centre de contrôle' : m.titre);
const projetMemoire = m => packDe({ titre: m.titre }) || packDe({ titre: m.chantier });
// une bulle hors chantier (un projet, une fiche seule) : une grappe d'une seule bulle
function grappeSeule(k, nom, c, o) {
  let g = LUM.groupes.get(k);
  if (!g) {
    g = { s: null, titre: nom, seule: true, P: [], h: auHasard(grainDe(k) + 3), infos: new Map(), vu: 0, vise: 1, but: [0, 0, 0] };
    g.P.push(pointCerveau({ dx: 0, dy: 0, dz: 0, t: 1.2, c, g, cle: k }, g.h));
    LUM.groupes.set(k, g);
  }
  Object.assign(g.P[0], { nom, c }, o);
  return g.P[0];
}
// les six derniers chantiers, et ceux de chaque onglet : un sujet plus ancien garde son direct
const chantiersArbre = () => [...new Set([...listeChantiers(), ...PACKS.slice(1).flatMap((_, i) => listeChantiers(i + 1))])];
const ordreNoms = (a, b) => a.nom.localeCompare(b.nom, 'fr') || (a.cle < b.cle ? -1 : 1);
// qui tient à qui, d'après les chantiers et les fiches d'aujourd'hui
function planter(T) {
  const vues = new Set(),
    projets = new Map(),
    sujets = [];
  // un projet : le nom et la couleur de son onglet ; un titre qu'aucun onglet ne connaît va dans « Autres »
  const projet = i => {
    const k = 'p:' + i;
    if (!projets.has(i)) {
      projets.set(i, grappeSeule(k, i ? PACKS[i].nom : 'Autres', i ? rvb(PACKS[i].ac) : [0.72, 0.78, 0.9], { niv: 0, rang: i || 99, enf: [] }));
      vues.add(k);
    }
    return projets.get(i);
  };
  for (const s of T) {
    const g = LUM.groupes.get(s);
    if (!g) continue;
    vues.add(s);
    const p = g.P[0],
      m = memoiresDe(g.titre)[0],
      f = champChantier(s, 'fiche');
    // le nom clair de sa fiche ; à défaut, celui du chantier (une tâche : la sienne)
    Object.assign(p, { nom: m ? nomSujet(m) : g.moi ? 'Centre de contrôle' : projetDe(g.titre) ? g.titre.slice(projetDe(g.titre).length + 3) : g.titre, cle: 's:' + simple(g.titre), niv: 1, enf: [], mere: projetDe(g.titre), pr: g.moi ? PACKS.length - 1 : (m && projetMemoire(m)) || packDe(f) });
    sujets.push(p);
  }
  for (const m of MEM.L) {
    // celle d'un chantier présent est déjà une feuille chez lui
    if (sujets.some(p => p.g.s && memoiresDe(p.g.titre)[0] === m)) continue;
    const k = 'm:' + simple(m.titre),
      i = projetMemoire(m);
    vues.add(k);
    sujets.push(grappeSeule(k, nomSujet(m), projet(i).c, { niv: 1, enf: [], mem: m, pr: i, mere: '' }));
  }
  for (const p of sujets) {
    // une tâche tient à son chantier, quand il est là
    const mere = p.mere && sujets.find(q => q !== p && q.g.s && simple(q.g.titre) === simple(p.mere));
    p.par = mere || projet(p.pr);
    p.c = projet(p.pr).c;
    p.par.enf.push(p);
    // une réponse est attendue : sa bulle est ambre, comme Synapse
    p.ambre = !!p.g.s && champChantier(p.g.s, 'fiche').etat === 'attend';
    if (p.ambre) p.c = [0.98, 0.75, 0.14];
  }
  for (const p of sujets) {
    for (const q of p.g.P.slice(1)) {
      Object.assign(q, { par: q.D || p, c: p.ambre ? projet(p.pr).c : p.c, niv: q.D ? 3 : 2, enf: [] });
      q.rang = q.mem ? 0 : q.dir ? 1 : q.dos ? 2 : 3;
    }
    for (const q of p.g.P.slice(1)) q.par.enf.push(q);
  }
  for (const [k, g] of LUM.groupes) if (!vues.has(k)) oublierGrappe(k, g);
  ARB.projets = [...projets.values()].sort((a, b) => a.rang - b.rang);
  ARB.N = [];
  const descendre = p => {
    ARB.N.push(p);
    p.enf.sort((a, b) => (a.rang || 0) - (b.rang || 0) || ordreNoms(a, b));
    p.enf.forEach(descendre);
  };
  ARB.projets.forEach(descendre);
  // sa place se calcule avant la prochaine image
  ARB.t = 0;
  // une branche par bulle, vers son étage du dessus
  LUM.fils = ARB.N.map(p => Object.assign((p.fil = p.fil || { l: 0, base: 0, gros: 1 }), { a: p.par || LUM.noyaux[0], b: p }));
}
// les étages ouverts, du projet à la bulle au milieu ; un étage disparu referme jusqu'au précédent
function cheminArbre() {
  const C = [];
  let L = ARB.projets;
  for (const k of ARB.chemin) {
    const p = L.find(p => p.cle === k);
    if (!p || !p.enf.length) break;
    C.push(p);
    L = p.enf;
  }
  ARB.chemin.length = C.length;
  return C;
}
const nette = (v, a, b) => Math.max(a, Math.min(b, v));
// où va chaque bulle, en points de l'écran ; d : son diamètre ; et : son nom se lit ; voir : ce qu'on en voit
function ranger() {
  const W = innerWidth,
    H = innerHeight,
    debout = H > W,
    C = cheminArbre(),
    ouvert = C.length > 0,
    mur = $('#dicmur');
  mur.classList.toggle('ouvre', ouvert && !CC.pack);
  // la place libre : sous l'historique, au-dessus ou entre les panneaux
  const packs = $('#packs'),
    Z = { x0: 8, x1: W - 8, y0: (ouvert && !debout ? packs.offsetTop + packs.offsetHeight : SPH.haut || 160) + 6, y1: H - (debout ? 16 : 8) };
  if (!ouvert) {
    const P = [...$('#dicc').children].filter(e => !e.classList.contains('libre'));
    if (debout) for (const e of P) Z.y1 = Math.min(Z.y1, e.offsetTop - 6);
    else if (P.length) {
      const l = largeurLibre();
      (Z.x0 = (W - l) / 2 + 4), (Z.x1 = (W + l) / 2 - 4);
    }
    Z.y1 = Math.max(Z.y1, Z.y0 + 180);
  }
  ARB.zone = Z;
  const w = Z.x1 - Z.x0,
    h = Z.y1 - Z.y0,
    mx = (Z.x0 + Z.x1) / 2,
    my = (Z.y0 + Z.y1) / 2,
    // petite place, petites bulles
    ech = nette(Math.min(w / 374, h / 500), 0.6, 1),
    met = (p, x, y, d, o) => Object.assign(p, { X: nette(x, Z.x0 + 9, Z.x1 - 9), Y: nette(y, Z.y0 + 9, Z.y1 - 9), d: d * (p.niv ? ech : Math.max(0.85, ech)), et: 0, voir1: 1, ...o }),
    cacher = (L, a) => L.forEach(p => (met(p, a.X, a.Y, 6, { voir1: 0 }), cacher(p.enf, a))),
    // ses enfants en petites feuilles, tournées vers dehors
    feuilles = (p, an, r, ec, max = 6) => {
      const L = p.enf.slice(0, max);
      L.forEach((q, k) => {
        const a = an + (k - (L.length - 1) / 2) * ec,
          rr = r * ech * (k % 2 ? 1.25 : 1);
        met(q, p.X + Math.cos(a) * rr, p.Y + Math.sin(a) * rr, 10.5);
        cacher(q.enf, q);
      });
      cacher(p.enf.slice(max), p);
    };
  if (!ouvert) {
    ARB.sx = mx;
    ARB.sy = my;
    const P = ARB.projets,
      poids = P.map(p => Math.max(1.7, Math.min(8, p.enf.length))),
      tot = poids.reduce((a, b) => a + b, 0) || 1,
      A = [];
    if (w < h) {
      // debout : le premier en haut, les autres à la suite
      let a = -Math.PI / 2 - (poids[0] / tot) * Math.PI;
      poids.forEach(q => (A.push([a + (q / tot) * Math.PI, (q / tot) * 2 * Math.PI]), (a += (q / tot) * 2 * Math.PI)));
    } else {
      // couché : le plus fourni à gauche, les autres à droite ; ni au-dessus ni au-dessous, la place manque
      const n = P.length - 1;
      P.forEach((_, i) => A.push(i ? [n > 1 ? -1.12 + ((i - 1) / (n - 1)) * 2.24 : 0, 2.6 / n] : [Math.PI, 1.9]));
    }
    P.forEach((p, i) => {
      const [a, large] = A[i],
        rx = w / 2 - 30,
        ry = h / 2 - 30;
      met(p, mx + Math.cos(a) * rx * 0.63, my + Math.sin(a) * ry * 0.5, 46, { et: 1 });
      const L = p.enf,
        pas = (large / Math.max(1, L.length)) * (L.length > 1 ? 0.92 : 1);
      L.forEach((q, j) => {
        const b = a + (j - (L.length - 1) / 2) * pas,
          r = L.length > 3 && j % 2 ? 1.12 : 0.93;
        met(q, mx + Math.cos(b) * rx * Math.min(1, r), my + Math.sin(b) * ry * 0.9 * r, 20);
        // jamais collé à son chef : on doit voir le vaisseau
        const ex = q.X - p.X,
          ey = q.Y - p.Y,
          l = Math.hypot(ex, ey) || 1;
        if (l < 60 * ech) met(q, p.X + (ex / l) * 60 * ech, p.Y + (ey / l) * 60 * ech, 20);
        feuilles(q, Math.atan2(q.Y - p.Y, q.X - p.X), 23, 0.95, 5);
      });
    });
  } else {
    const ici = C[C.length - 1],
      anc = C.slice(0, -1),
      na = anc.length;
    let bx, by, a, b, vers;
    if (debout) {
      ARB.sx = mx;
      ARB.sy = Z.y0 + 64;
      const haut = ARB.sy + 74 + na * 76;
      bx = mx;
      by = (haut + Z.y1) / 2 + 6;
      a = nette(w / 2 - 66, 90, 210);
      b = nette((Z.y1 - haut) / 2 - 58, 70, 190);
      vers = -Math.PI / 2;
    } else {
      ARB.sx = Z.x0 + 100;
      ARB.sy = my;
      const g = ARB.sx + 80 + na * 96;
      bx = (g + Z.x1) / 2;
      by = my - 6;
      a = nette((Z.x1 - g) / 2 - 78, 100, 250);
      b = nette(h / 2 - 34, 60, 160);
      vers = Math.PI;
    }
    // les autres projets restent à portée, autour de Synapse
    ARB.projets.filter(p => p !== C[0]).forEach((p, i) => {
      const c = i % 2 ? 1 : -1,
        r = i >> 1;
      if (debout) met(p, mx + c * (w / 2 - 38), ARB.sy - 34 + r * 82, 31, { et: 1, voir1: 0.75 });
      else met(p, ARB.sx + (r ? 52 : -52), c < 0 ? Z.y0 + 18 : Z.y1 - 40, 31, { et: 1, voir1: 0.75 });
      cacher(p.enf, p);
    });
    const autour = (p, garde) => {
      // les voisins de l'étage ouvert : petits, sans nom, autour de leur parent
      const L = p.enf.filter(q => q !== garde);
      L.forEach((q, j) => {
        const c = j % 2 ? 1 : -1,
          k = 44 + (j >> 1) * 15,
          v = ((j >> 1) % 3 - 1) * 17;
        if (debout) met(q, p.X + c * k, p.Y + v, 11, { voir1: 0.45 });
        else met(q, p.X + v, p.Y + c * (k + 6), 11, { voir1: 0.45 });
        cacher(q.enf, q);
      });
    };
    met(ici, bx, by, ici.niv ? 37 : 54, { et: 1 });
    anc.forEach((p, i) => {
      const k = (i + 1) / (na + 1);
      if (debout) met(p, bx, ARB.sy + (by - b * 0.62 - ARB.sy) * (0.12 + k * 0.86), p.niv ? 26 : 38, { et: 1 });
      else met(p, ARB.sx + (bx - a * 0.72 - ARB.sx) * (0.12 + k * 0.86), by, p.niv ? 26 : 38, { et: 1 });
    });
    anc.forEach((p, i) => autour(p, C[i + 1]));
    const L = ici.enf,
      n = L.length,
      gap = n > 4 ? 1.24 : 2.5;
    L.forEach((q, j) => {
      const an = n > 1 ? vers + gap / 2 + (j / (n - 1)) * (2 * Math.PI - gap) : vers + Math.PI,
        // trop pour un seul cercle : un sur deux passe dedans
        r = n > 8 && j % 2 ? 0.62 : 1,
        X = bx + Math.cos(an) * a * r,
        Y = by + Math.sin(an) * b * r;
      met(q, X, Y, q.enf.length || q.mem || q.dir ? 28 : 20, { et: 1 });
      feuilles(q, Math.atan2(Math.sin(an), Math.cos(an)), 30, 0.7, 6);
    });
  }
  placerEtiquettes(Z);
}
// chaque nom d'un étage ouvert a son côté, choisi une fois : dessous, dessus, à droite ou à gauche, là où il ne couvre rien
function placerEtiquettes(Z) {
  const m = $('#dicmur'),
    pris = [[ARB.sx - 36, ARB.sy - 44, 72, 92]],
    V = ARB.N.filter(p => p.voir1 > 0.3);
  for (const p of V) {
    // les bulles flottent : on leur garde une marge ; un chef est plus haut que large
    const l = p.d * (p.niv ? 0.5 : 0.36) + (p.niv && p.voir1 > 0.9 ? 5 : 0),
      h = p.d / 2 + (p.niv && p.voir1 > 0.9 ? 5 : 0);
    pris.push([p.X - l, p.Y - h, l * 2, h * 2, p]);
  }
  for (const p of ARB.N) {
    if (!p.et) continue;
    if (!p.el) {
      p.el = m.appendChild(cree('span', 'bulnom arb'));
      p.el.append(cree('b', '', ''));
    }
    const etage = (p.niv === 0 ? 'projet' : '') + (p.mem && p.niv > 1 ? ' memoire' : ''),
      sig = p.nom + etage;
    if (p.sig !== sig) {
      p.sig = sig;
      p.el.className = 'bulnom arb ' + etage;
      // un long chemin : la fin suffit, le début est l'étage du dessus
      p.el.firstChild.textContent = p.dos && p.nom.length > 18 ? p.nom.split('/').slice(-2).join('/') : p.nom;
      p.l = 0;
    }
    if (!p.l) (p.l = p.el.offsetWidth), (p.h = p.el.offsetHeight);
    const { l, h } = p,
      r = p.d / 2 + 4,
      choix = [[-l / 2, r], [-l / 2, -r - h], [r, -h / 2], [-r - l, -h / 2], [r * 0.6, r * 0.7], [-r * 0.6 - l, r * 0.7], [r * 0.6, -r * 0.7 - h], [-r * 0.6 - l, -r * 0.7 - h], [-l * 0.25, r], [-l * 0.75, r]].map(([x, y], i) => {
        const X = nette(p.X + x, Z.x0 - 4, Z.x1 + 4 - l),
          Y = nette(p.Y + y, Z.y0 - 4, Z.y1 + 6 - h),
          // couvrir un nom est pire que couvrir une petite feuille
          cout = pris.reduce((s, [a, b, c, d, q]) => s + (q === p ? 0 : 1) * Math.max(0, Math.min(X + l, a + c) - Math.max(X, a)) * Math.max(0, Math.min(Y + h, b + d) - Math.max(Y, b)) * (q ? (q.enf.length || q.et ? 4 : 1) : 6), 0) + (Math.abs(X - p.X - x) + Math.abs(Y - p.Y - y)) * 4 + i * 3;
        return [cout, X, Y];
      }).sort((a, b) => a[0] - b[0])[0];
    p.ex = choix[1] - p.X;
    p.ey = choix[2] - p.Y;
    pris.push([choix[1], choix[2], l, h]);
  }
}
// à chaque image : la place voulue passe des points de l'écran à la boule du cerveau (dessinerLumiere y amène les bulles)
function suivreArbre(dt, rx, ry, R, dpr) {
  if (!ARB.zone || performance.now() - ARB.t > 400 || ARB.W !== innerWidth + 'x' + innerHeight) {
    ARB.t = performance.now();
    ARB.W = innerWidth + 'x' + innerHeight;
    if (!CC.pack) ranger();
  }
  if (!ARB.zone) return;
  const k = 1 - Math.exp(-dt * 4.5),
    T = R * 0.105;
  if (!ARB.x) (ARB.x = ARB.sx), (ARB.y = ARB.sy);
  ARB.x += (ARB.sx - ARB.x) * k;
  ARB.y += (ARB.sy - ARB.y) * k;
  for (const p of ARB.N) {
    p.dx = ((p.X - ARB.x) * dpr) / rx;
    p.dy = (-(p.Y - ARB.y) * dpr) / ry;
    p.dz = p.et ? 0 : Math.sin(p.ph) * 0.12;
    p.t += ((p.d * dpr) / T - p.t) * k;
    p.voir = (p.voir || 0) + (p.voir1 - (p.voir || 0)) * k;
    const f = p.fil;
    f.base += ([0.75, 0.55, 0.42, 0.36][p.niv] - f.base) * k;
    f.gros = [2, 1.5, 1.2, 1][p.niv];
  }
}
// les noms suivent leur bulle
function poserArbre(c, dpr) {
  const T = LUM.rayon * 0.105,
    z = VUE.z;
  for (const p of ARB.N) {
    if (!p.el) continue;
    const vu = !!p.et && !CC.pack && LUM.intro > 0.7 && p.voir > 0.35;
    if (vu !== p.elVu) p.el.classList.toggle('vu', (p.elVu = vu));
    if (!vu) continue;
    // de près, la bulle grossit : le nom s'écarte d'autant
    const g = Math.max(0, (T * p.t * 0.51) / dpr - p.d / 2),
      x = p.px / dpr + p.ex + (p.ex + p.l < 0 ? -g : p.ex > 0 ? g : 0),
      y = (c.height - p.py) / dpr + p.ey + (p.ey + p.h < 0 ? -g : p.ey > 0 ? g : 0);
    p.bx0 = z > 1.05 ? x : nette(x, 2, innerWidth - p.l - 2);
    p.by0 = y;
    p.el.style.transform = `translate(${p.bx0.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
}
// ---------------------------------------------------------------- le doigt
const refermerArbre = () => ARB.chemin.length > 0 && ((ARB.chemin = []), (ARB.t = 0), (SPH.energie = 1), true);
// ouvert, un sujet plus ancien va chercher ses fichiers. Sans page (une création 3D), il faudrait relire toutes ses pièces : ce sera à l'ouverture de son direct
function lireSujet(p) {
  const q = p.niv === 0 && p.enf.length === 1 ? p.enf[0] : p,
    s = q.g.s;
  if (s && CC.tous.has(s) && champChantier(s, 'fiche').page && !champChantier(s, 'G').length) lireLots(s).catch(() => {});
}
function toucherBulle(p) {
  const C = cheminArbre(),
    s = p.g.s;
  SPH.energie = 1;
  if (p.enf.length && p !== C[C.length - 1]) {
    const L = [];
    for (let q = p; q; q = q.par) L.unshift(q.cle);
    // un projet qui n'a qu'un sujet s'ouvre tout de suite dessus
    if (p.niv === 0 && p.enf.length === 1 && p.enf[0].enf.length) L.push(p.enf[0].cle);
    ARB.chemin = L;
    ARB.t = 0;
    lireSujet(p);
    recentrer();
    return;
  }
  // l'étage ouvert, touché encore : un projet se referme, un sujet montre sa fiche ou son direct
  if (p.niv === 0) return void refermerArbre();
  const m = p.mem || (p.niv === 1 && memoiresDe(p.g.titre)[0]);
  if (m) return ouvrirFeuille({ m });
  if (!s || !CC.tous.has(s)) return;
  if (ouvrirDemande(s)) return;
  allerChantier(s);
  // un fichier, une étape : le direct s'ouvre là où il a été écrit
  if (p.k && CC.seul === s && p.k < CH.G.length) {
    CH.k = p.k;
    CH.mode = 'pause';
    montrerChantier(p.k, true);
    majChantier();
  }
}
