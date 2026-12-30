// L'envoi (29/12, « l'animation de Synapse quand il envoie les fichiers est très bas de gamme ») : un seul geste, lisible, de la préparation au vaisseau. Le fichier est
// une bulle de verre à la couleur du projet. Trois gestes, et il varie (sa demande : « un petit peu de tout, en fonction du nombre de chantiers ») :
// C, sa lumière bourgeonne et se détache ; B, il inspire et souffle ; A, il arme le bras et lance. Pour chacun, le temps avant le départ, en secondes.
const GESTE = { A: 0.56, B: 0.7, C: 0.86 };
// peu de chantiers : il prend son temps ; beaucoup, ou une file de fichiers : il enchaîne les lancers. Jamais trois fois de suite le même
function choisirGeste() {
  const n = [...LUM.groupes.values()].filter(g => g.actif && !g.moi).length,
    file = LUM.eclairs.filter(e => !e.retour && e.attente > 0).length,
    sac = n > 3 || file > 2 ? 'AAAB' : n === 3 ? 'AABC' : n === 2 ? 'ABBC' : 'BCC',
    [x, y] = BON.gestes,
    L = [...sac].filter(v => !(x === v && y === v));
  const v = tirer1(L.length ? L : [...'ABC'].filter(v => v !== x));
  BON.gestes = [v, x];
  // pour les tests : ce qu'il a choisi
  $('#sphere').dataset.gestes = (($('#sphere').dataset.gestes || '') + v).slice(-40);
  // et le même n'est jamais tout à fait pareil (« histoire que ce soit jamais redondant ») : plus vif ou plus lent, plus ample, de l'autre bras, par un autre
  // chemin, une bulle plus ou moins grosse, et parfois une petite réaction une fois la bulle partie (6-vie.js)
  const vif = 0.86 + Math.random() * 0.32;
  return {
    v,
    vif,
    elan: GESTE[v] / vif,
    amp: 0.82 + Math.random() * 0.36,
    bras: Math.random() < 0.5 ? 1 : -1,
    arc: Math.random() * 2 - 1,
    gros: 0.88 + Math.random() * 0.26,
    fin: Math.random() < 0.4 ? tirer1(['hoche', 'saute', 'tourne', 'rit', 'etire', 'salue'].filter(f => f !== BON.fin)) : null
  };
}
Object.assign(BON, { feu: 0, res: 0, vres: 0, devant: [], envoi: null, gestes: [], go: [0, 0, 0, 0], gc: [1, 1, 1], souffle: [] });
const calme = matchMedia('(prefers-reduced-motion: reduce)');
// de a à b, sans à-coup ; et avec un petit dépassement, comme un vrai bras
const doucement = (t, a, b) => ((t = nette((t - a) / (b - a), 0, 1)), t * t * (3 - 2 * t)),
  vite = (t, a, b) => ((t = nette((t - a) / (b - a), 0, 1)), t * t * t),
  freine = (t, a, b) => 1 - Math.pow(1 - nette((t - a) / (b - a), 0, 1), 3),
  mele = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
// un fichier va partir vers ce projet : un geste, une fois pour ceux qui partent ensemble
function prendreElan(e) {
  const E = BON.envoi,
    p = e.route[0];
  if (calme.matches || !p || (E && E.t < E.elan)) return;
  BON.envoi = { ...e.geste, elan: GESTE[e.geste.v], t: 0, p, c: p.c, dx: 0, dy: 1, parti: 0 };
}
function animerSpectacle(dt) {
  const B = BON,
    E = B.envoi;
  B.go = [0, 0, 0, 0];
  B.charge = 0;
  let but = 0;
  if (E) {
    E.t += dt * E.vif;
    const l = Math.hypot(E.p.px - B.cx, E.p.py - B.cy) || 1;
    E.dx = (E.p.px - B.cx) / l;
    E.dy = (E.p.py - B.cy) / l;
    // du côté du vaisseau ; en haut ou en bas : l'un ou l'autre bras
    E.cote = E.cote || (Math.abs(E.dx) < 0.45 ? E.bras : E.dx < 0 ? -1 : 1);
    B.gc = E.c;
    if (!E.parti && E.t >= E.elan) (E.parti = 1), (B.vres += E.v === 'C' ? -2.6 : E.v === 'A' ? 1.2 : -1.4);
    but = E.parti ? 0 : E.v === 'A' ? -0.12 : E.v === 'B' ? 0.16 * doucement(E.t, 0, 0.42) : 0.05;
    if (E.t > E.elan + 0.95) {
      B.envoi = null;
      if (E.fin && !LUM.eclairs.some(e => !e.retour && e.attente > 0)) gester(B, (B.fin = E.fin));
    }
  }
  // un ressort : son corps a du poids, il dépasse un peu puis se pose
  const pas = Math.min(dt, 0.05) / 4;
  for (let i = 0; i < 4; i++) {
    B.vres += ((but - B.res) * 150 - B.vres * 13) * pas;
    B.res += B.vres * pas;
  }
  B.charge = Math.max(B.charge, B.plein || 0);
  B.res = nette(B.res, -0.24, 0.26);
  // il s'avance vers nous le temps du geste
  B.grand = (B.grand || 0) + ((E && E.t < E.elan + 0.5 ? 1 : 0) - (B.grand || 0)) * (1 - Math.exp(-dt * (E ? 9 : 4)));
  const f = B.etat === 'code' && !E ? 0.22 : 0;
  B.feu += (f - B.feu) * (1 - Math.exp(-dt * 2));
}
// la pose du geste, instant par instant ; E.dx, E.dy : la direction du vaisseau
function poseEnvoi(P) {
  const E = BON.envoi,
    ELAN = E.elan,
    ENVOI = E.v,
    t = E.t,
    { dx, dy, cote: s } = E,
    va = [dx, dy],
    loin = r => va.map(v => v * r);
  P.baton = 0;
  if (ENVOI === 'A') {
    // il arme loin derrière, tient, fouette ; le bras passe et retombe
    const arme = [(s * 0.86 - dx * 0.22) * E.amp, (-dy * 0.52 + 0.04) * E.amp + E.arc * 0.16],
      haut = [s * 1.02 * E.amp, 0.1 + dy * 0.25 + E.arc * 0.34],
      a = freine(t, 0, 0.3),
      f = vite(t, 0.34, ELAN),
      r = doucement(t, ELAN + 0.12, ELAN + 0.85);
    let m = mele([s * 0.4, -0.36], arme, a);
    // le fouet passe par le haut : une courbe, pas une ligne
    if (f > 0) m = mele(mele(arme, haut, f), mele(haut, loin(0.92), f), f);
    if (t > ELAN) m = mele(loin(0.92), [dx * 0.5 - s * 0.2, dy * 0.6 - 0.25], freine(t, ELAN, ELAN + 0.4));
    m = mele(m, [s * 0.4, -0.36], r);
    const autre = mele([-s * 0.4, -0.36], mele(loin(0.75).map((v, i) => v + (i ? 0.1 : -s * 0.25)), [-s * 0.62, 0.05], f), a * (1 - r));
    (P.d = s > 0 ? m : autre), (P.g = s > 0 ? autre : m);
    const pen = (-0.13 * a * (1 - f) + 0.2 * f) * (1 - r) * E.amp;
    P.tete = [dx * pen + s * 0.02 * f, 0.44 + dy * pen * 0.5 - 0.05 * a * (1 - f), -(dx || s * 0.4) * pen * 1.5];
    P.yeux = [dx * 0.12, dy * 0.09, 1 + 0.25 * f * (1 - r)];
    P.y = (-0.1 * a * (1 - f) + 0.09 * f) * (1 - r);
    const g = freine(t, 0.06, 0.34);
    if (t < ELAN) BON.go = [m[0], m[1] + 0.05, 0.18 * g * E.gros, 0.08];
  } else if (ENVOI === 'B') {
    // il inspire, la tête en arrière ; retient ; puis souffle longtemps, tout le corps derrière
    const a = doucement(t, 0, 0.42),
      f = doucement(t, 0.5, 0.68),
      r = doucement(t, ELAN + 0.45, ELAN + 0.95),
      pen = (-0.12 * a * (1 - f) + 0.15 * f) * (1 - r) * E.amp;
    P.d = mele([0.4, -0.36], mele([0.5 * E.amp, 0.12 + E.arc * 0.2], [0.3 - Math.max(0, -dx) * 0.2, -0.5], f), a * (1 - r));
    P.g = mele([-0.4, -0.36], mele([-0.5 * E.amp, 0.12 - E.arc * 0.2], [-0.3 + Math.max(0, dx) * 0.2, -0.5], f), a * (1 - r));
    P.tete = [dx * pen, 0.44 + (0.07 * a * (1 - f) + Math.min(0, dy) * 0.08 * f) * (1 - r), -dx * pen * 2];
    P.yeux = [dx * 0.13 * f, 0.04 * a + dy * 0.08 * f, 1 - 0.9 * a * (1 - f) - 0.45 * f * (1 - r)];
    P.y = (0.07 * a - 0.1 * f) * (1 - r);
    P.bouche = f * (1 - r);
    // la bulle se gonfle à sa bouche, comme une bulle de savon, puis le souffle l'emporte
    const q = doucement(t, 0.4, 0.62),
      l = vite(t, 0.6, ELAN + 0.02),
      b = 0.34 + Math.abs(dy) * 0.12 + 0.6 * l;
    if (t < ELAN) BON.go = [P.tete[0] + dx * b, P.tete[1] - 0.16 * (1 - l) * (1 - Math.max(0, dy)) + dy * b, 0.2 * q * E.gros, 0.06];
  } else {
    // sa lumière se rassemble au cœur, un bourgeon pousse, s'étire, se détache
    const a = doucement(t, 0, 0.34),
      f = doucement(t, 0.3, 0.74),
      l = vite(t, 0.7, ELAN),
      r = doucement(t, ELAN + 0.25, ELAN + 0.95),
      pen = -0.12 * f * (1 - r) * E.amp,
      d = 0.1 + 0.52 * f + 0.42 * l,
      n = [-dy, dx],
      // le bourgeon sort par un léger détour, d'un côté ou de l'autre
      c0 = Math.sin(Math.PI * f) * E.arc * 0.22,
      x = dx * d + n[0] * c0,
      y = -0.2 * (1 - f) + dy * d + n[1] * c0;
    BON.go = t < ELAN ? [x, y, 0.19 * a * E.gros, 0.26 - 0.18 * l] : [0, 0, 0, 0];
    BON.charge = 0.35 * a * (1 - f);
    // les mains l'accompagnent, puis s'ouvrent
    const ou = c => mele(mele([c * 0.4, -0.36], [c * 0.26, -0.2], a), [x * 0.62 + n[0] * c * -0.3 * (dy < 0 ? -1 : 1) + c * 0.05, y * 0.62 + n[1] * c * -0.3 * (dy < 0 ? -1 : 1)], f),
      ouvre = freine(t, ELAN - 0.04, ELAN + 0.25) * (1 - r);
    P.d = mele(mele(ou(1), [0.66 * E.amp, 0.16 + E.arc * 0.3], ouvre), [0.4, -0.36], r);
    P.g = mele(mele(ou(-1), [-0.66 * E.amp, 0.16 - E.arc * 0.3], ouvre), [-0.4, -0.36], r);
    P.tete = [dx * pen, 0.44 - 0.05 * a * (1 - f) + dy * pen * 0.4, -dx * pen * 1.2];
    P.yeux = [dx * 0.13 * f, -0.07 * a * (1 - f) + dy * 0.1 * f, 0.55 + 0.45 * f + 0.2 * ouvre];
    P.y = (-0.05 * a * (1 - f) - dy * 0.06 * f) * (1 - r);
  }
  if (BON.go[2]) E.bout = Math.max(0, BON.go[0] * dx + BON.go[1] * dy + P.y * dy);
}
// S : la scène ; som : poser un point de lumière. BON.devant est dessiné après lui
function dessinerSpectacle(S, som) {
  const B = BON,
    E = B.envoi,
    H = B.H;
  B.devant.length = 0;
  if (!E) return;
  const pos = (x, y) => [B.cx + x * H, B.cy + y * H];
  if (E.v === 'A') {
    // la traînée du bras : un voile continu, large à la goutte, qui s'effile derrière elle
    const R = (E.fil = E.fil || []);
    if (E.t < E.elan) R.push([...pos(B.go[0], B.go[1]), E.t]);
    for (let i = 1; i < R.length; i++) {
      const age = (E.t - R[i][2]) / 0.26;
      if (age > 1) continue;
      const [x, y] = R[i],
        [X, Y] = R[i - 1],
        n = Math.min(14, Math.ceil(Math.hypot(x - X, y - Y) / (3 * S.dp)));
      for (let j = 0; j < n; j++) som(X + ((x - X) * j) / n, Y + ((y - Y) * j) / n, H * 0.36 * (1 - age * 0.8), 3, E.c, Math.pow(1 - age, 2) * 0.22 * S.vu);
    }
  }
  if (E.v === 'B') {
    // le ruban de souffle, de sa bouche à l'entrée du vaisseau : large et enroulé, puis pris par le vaisseau
    const f = doucement(E.t, 0.52, 0.72),
      z = doucement(E.t, E.elan + 0.3, E.elan + 0.75),
      [x0, y0] = pos(B.v.tete[0] + E.dx * 0.5, B.v.tete[1] + E.dy * 0.44),
      x1 = B.cx + E.dx * H * 1.9,
      y1 = B.cy + E.dy * H * 1.9,
      nx = -(y1 - y0),
      ny = x1 - x0;
    for (let v = 0; v < 3; v++)
      for (let i = 0; i < 46; i++) {
        const k = i / 45;
        if (k > f || k < z) continue;
        // du bord de sa tête, il rejoint le vaisseau et le suit
        const w = doucement(k, 0, 0.45),
          V = E.p.fil && E.p.fil.pts ? surVaisseau(E.p.fil, k * 0.62) : [x1, y1],
          bx = x0 + (V[0] - x0) * w,
          by = y0 + (V[1] - y0) * w,
          e = Math.sin(Math.PI * Math.pow(k, 0.75)) * 0.1 * Math.sin(k * (7 + E.arc * 2) - E.t * 13 + v * 2.1);
        B.devant.push([bx + nx * e, by + ny * e, H * (0.13 + 0.3 * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.08))) * (v ? 0.8 : 1.15), 3, mele([0.55, 0.74, 1], E.c, Math.min(1, k * 1.6)), (v ? 0.1 : 0.14) * Math.min(1, (f - k) * 6 + 0.15) * Math.min(1, (k - z) * 6 + 0.1) * S.vu]);
      }
    // l'air qu'il prend : trois longs filets qui glissent vers lui
    const a = E.t / 0.46;
    if (a < 1)
      for (let v = 0; v < 5; v++)
        for (let j = 0; j < 16; j++) {
          const q = Math.min(1, a * 1.3 - j * 0.013 - v * 0.05);
          if (q <= 0) continue;
          const an = Math.atan2(E.dy, E.dx) + (v - 2) * 0.42 + (1 - q) * 0.5 * (v % 2 ? 1 : -1),
            r = (1 - q * q) * 2 + 0.12;
          som(B.cx + Math.cos(an) * r * H, B.cy + (Math.sin(an) * r + 0.3 * q) * H, H * 0.17 * (1 - j / 18), 3, [0.7, 0.84, 1], Math.sin(Math.PI * q) * (1 - j / 16) * 0.3 * S.vu);
        }
  }
}
